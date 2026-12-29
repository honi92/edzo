// HN Personal Training – foglalási rendszer szerveroldala (Firebase Cloud Functions, 2nd gen).
//
// Hívható függvények (a weboldal hívja):
//   book, cancelBooking                         – látogatók: foglalás / lemondás (bérletlevonással)
//   adminAddBooking, adminBookingAction,
//   adminCancelSlot, adminSendMessage,
//   adminPaymentReminder                        – admin műveletek
//   submitLead                                  – Kapcsolat űrlap és feliratkozás (10%-os kupon), bejelentkezés nélkül
// Ütemezett:
//   maintenance (15 percenként)                 – 3 fő alatti csoportos óra lemondása 3 órával előtte,
//                                                 emlékeztető e-mail ~1 nappal az óra előtt, bérletlejárat-figyelmeztetés
//
// E-mail: Google SMTP az info@honiedzo.hu fiókból; a jelszó a Secret Managerben (SMTP_PASSWORD) – soha ne kerüljön a kódba.
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { defineSecret } from 'firebase-functions/params'
import { logger } from 'firebase-functions'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore'
import nodemailer from 'nodemailer'
import { createHash } from 'node:crypto'

initializeApp()
const db = getFirestore()

const SMTP_PASSWORD = defineSecret('SMTP_PASSWORD')
const MAILBOX = 'info@honiedzo.hu'
const FROM = `HN Personal Training <${MAILBOX}>`
const SITE = 'https://honiedzo.hu'
const TZ = 'Europe/Budapest'
const REGION = 'europe-west3'

const CANCEL_HOURS = 24
const AUTO_CANCEL_HOURS = 3
const START_WITHIN_DAYS = 30 // ÁSZF: a bérletet a vásárlástól számított 30 napon belül meg kell kezdeni
const REMINDER_FROM_H = 24 // emlékeztető: az óra előtt 24–27 órával (így még ingyen lemondható)
const REMINDER_TO_H = 27
const EXPIRY_WARN_DAYS = 7
const HOUR = 3600 * 1000

const callOpts = { region: REGION, secrets: [SMTP_PASSWORD], memory: '256MiB', timeoutSeconds: 60 }

// ---------------------------------------------------------------- segédek

const fail = (code, msg) => {
  throw new HttpsError(code, msg)
}
const str = (v, max, { required = false, min = 0 } = {}) => {
  const s = typeof v === 'string' ? v.trim() : ''
  if (required && s.length < Math.max(1, min)) return null
  return s.slice(0, max)
}
const toMs = (ts) => (ts ? ts.toMillis() : null)
const lower = (e) => (e || '').trim().toLowerCase()

async function requireAdmin(req) {
  const t = req.auth?.token
  if (!t?.email || !t.email_verified) fail('permission-denied', 'Ehhez admin jogosultság kell.')
  const ok = (await db.doc(`admins/${t.email}`).get()).exists
  if (!ok) fail('permission-denied', 'Ehhez admin jogosultság kell.')
}

// Az idősáv melyik bérlettípusból vonhat: 'group' | 'personal' | 'pair' | 'none'
const passScopeOf = (slot) => slot.passScope || (slot.kind === 'group' ? 'group' : 'personal')
const minOf = (slot) => (typeof slot.minParticipants === 'number' ? slot.minParticipants : slot.kind === 'group' ? 3 : 0)
const isCancelled = (slot) => slot.status === 'cancelled'

function addValidity(ms, p) {
  const d = new Date(ms)
  if (p.validUnit === 'month') d.setMonth(d.getMonth() + (p.validN || 1))
  else d.setDate(d.getDate() + 7 * (p.validN || 4))
  return d.getTime()
}
const passLeft = (p) => (p.total || 0) - (p.used || 0)
const jokersLeft = (p) => (p.jokers || 0) - (p.jokersUsed || 0)

function passUsableFor(p, scope, startMs) {
  if (!p.active || passLeft(p) <= 0 || p.scope !== scope) return false
  if (p.expiresAt) return startMs <= toMs(p.expiresAt)
  return !p.mustStartBy || startMs <= toMs(p.mustStartBy)
}

function pickPass(docs, scope, startMs) {
  return docs
    .filter((d) => passUsableFor(d.data(), scope, startMs))
    .sort((a, b) => (toMs(a.data().expiresAt) ?? toMs(a.data().mustStartBy) ?? Infinity) - (toMs(b.data().expiresAt) ?? toMs(b.data().mustStartBy) ?? Infinity))[0]
}

// Levonás: az érvényesség az első (legkorábbi) alkalomtól számít.
function deductPatch(p, startMs) {
  const patch = { used: (p.used || 0) + 1 }
  if (!p.startedAt || startMs < toMs(p.startedAt)) {
    patch.startedAt = Timestamp.fromMillis(startMs)
    patch.expiresAt = Timestamp.fromMillis(addValidity(startMs, p))
  }
  return patch
}
function refundPatch(p, { joker = false } = {}) {
  const used = Math.max(0, (p.used || 0) - 1)
  const patch = { used }
  if (used === 0) {
    patch.startedAt = null
    patch.expiresAt = null
  }
  if (joker) patch.jokersUsed = (p.jokersUsed || 0) + 1
  return patch
}

// ---------------------------------------------------------------- e-mail

let transport
const mailer = () =>
  (transport ??= nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    pool: true,
    maxConnections: 1,
    auth: { user: MAILBOX, pass: SMTP_PASSWORD.value() },
  }))

const fmt = (opts) => new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, ...opts })
const fWhen = fmt({ year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' })
const fDate = fmt({ year: 'numeric', month: 'long', day: 'numeric' })
const when = (ts) => (ts ? fWhen.format(ts.toDate ? ts.toDate() : new Date(ts)) : '')
const dateOnly = (ts) => (ts ? fDate.format(ts.toDate ? ts.toDate() : new Date(ts)) : '')

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const link = (href, label) => `<a href="${href}" style="color:#ff1f8f">${esc(label)}</a>`

function layout(title, rows, outro = '') {
  const table = rows
    .filter(([, v]) => v || v === 0)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 14px 6px 0;color:#888;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#111"><strong>${esc(v)}</strong></td></tr>`,
    )
    .join('')
  return `<!doctype html><html><body style="margin:0;background:#f4f1f5;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#07060a;color:#fff;border-radius:16px 16px 0 0;padding:20px 24px;border-bottom:3px solid #ff1f8f">
<div style="font-size:12px;letter-spacing:3px;color:#ff1f8f;font-weight:bold">HN PERSONAL TRAINING</div>
<div style="font-size:22px;font-weight:bold;margin-top:6px">${esc(title)}</div></div>
<div style="background:#fff;border-radius:0 0 16px 16px;padding:22px 24px;font-size:15px;line-height:1.55;color:#222">
${table ? `<table style="border-collapse:collapse;margin-bottom:14px">${table}</table>` : ''}${outro}
<p style="margin-top:22px;color:#888;font-size:12px">HN Personal Training · ${link(SITE, 'honiedzo.hu')} · ${MAILBOX}</p>
</div></div></body></html>`
}
const toText = (title, rows, outro) =>
  [title, '', ...rows.filter(([, v]) => v || v === 0).map(([k, v]) => `${k}: ${v}`), '', outro.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').trim(), '', SITE].join('\n')

async function send({ to, subject, title, rows = [], outro = '', replyTo, attachments }) {
  if (!to) return
  await mailer().sendMail({ from: FROM, to, replyTo, subject, html: layout(title, rows, outro), text: toText(title, rows, outro), attachments })
}
// Az e-mail hibája soha ne buktassa el a foglalást.
async function sendAll(tasks, label) {
  const res = await Promise.allSettled(tasks)
  res.filter((r) => r.status === 'rejected').forEach((r) => logger.error(`E-mail hiba (${label})`, r.reason))
}

// Naptár: .ics melléklet + Google Naptár link
const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')
function calendar(b, slot) {
  const start = toMs(b.slotStart)
  const end = toMs(slot?.end) || start + HOUR
  const title = `${b.slotTitle} – HN Personal Training`
  const loc = slot?.location || ''
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HN Personal Training//honiedzo.hu//HU', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${b.slotId}-${b.uid || 'm'}@honiedzo.hu`, `DTSTAMP:${icsDate(Date.now())}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEsc(title)}`, `LOCATION:${icsEsc(loc)}`, `DESCRIPTION:${icsEsc(`Foglalásaid: ${SITE}/foglalas`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const g = new URL('https://calendar.google.com/calendar/render')
  g.searchParams.set('action', 'TEMPLATE')
  g.searchParams.set('text', title)
  g.searchParams.set('dates', `${icsDate(start)}/${icsDate(end)}`)
  g.searchParams.set('location', loc)
  g.searchParams.set('details', `Foglalásaid: ${SITE}/foglalas`)
  return { attachment: { filename: 'hn-edzes.ics', content: ics, contentType: 'text/calendar; charset=utf-8' }, googleUrl: g.toString() }
}

const PAYMENT_TEXT = {
  pass: 'Bérletből',
  onsite: 'Fizetés a helyszínen / átutalással',
  free: 'Ingyenes',
}

async function mailBooked(b, slot, pass) {
  const cal = calendar(b, slot)
  const rows = [
    ['Óra', b.slotTitle],
    ['Időpont', when(b.slotStart)],
    ['Helyszín', slot?.location],
    ['Fizetés', b.payment === 'pass' && pass ? `${pass.name} (maradt: ${passLeft(pass)} alkalom)` : PAYMENT_TEXT[b.payment]],
  ]
  const tasks = []
  if (b.email) {
    tasks.push(
      send({
        to: b.email,
        replyTo: MAILBOX,
        subject: `Foglalás visszaigazolás – ${b.slotTitle}, ${when(b.slotStart)}`,
        title: 'Sikeres foglalás!',
        rows: [['Név', b.name], ...rows],
        attachments: [cal.attachment],
        outro: `<p>Várlak szeretettel! 💪</p>
<p>${link(cal.googleUrl, '➕ Mentés a Google Naptárba')} (vagy nyisd meg a mellékelt naptárfájlt)</p>
<p><strong>Lemondás:</strong> legkésőbb ${CANCEL_HOURS} órával az óra előtt a ${link(`${SITE}/foglalas`, 'Foglalás oldalon')}; később lemondva az alkalom elvész (kivéve Joker). Részletek az ${link(`${SITE}/aszf`, 'ÁSZF-ben')}.</p>
<p>Kérdésed van? Válaszolj erre a levélre.</p>`,
      }),
    )
  }
  if (!b.manual) {
    tasks.push(
      send({
        to: MAILBOX,
        replyTo: b.email || undefined,
        subject: `Új foglalás: ${b.name} – ${b.slotTitle}, ${when(b.slotStart)}`,
        title: 'Új foglalás érkezett',
        rows: [...rows, ['Név', b.name], ['Telefon', b.phone], ['E-mail', b.email], ['Megjegyzés', b.note], ['Létszám', slot ? `${slot.booked} / ${slot.capacity}` : '']],
        outro: `<p>${link(`${SITE}/admin`, 'Megnyitás az admin felületen →')}</p>`,
      }),
    )
  }
  await sendAll(tasks, 'foglalás')
}

async function mailCancelled(b, slot, { late, joker, refunded, byAdmin }) {
  let guestText
  if (byAdmin) guestText = 'A foglalásodat töröltem. Ha kérdésed van, válaszolj erre a levélre.'
  else if (!late) guestText = refunded ? 'Időben lemondtad, a bérletalkalmat visszakaptad.' : 'Időben lemondtad, nincs további teendőd.'
  else if (joker) guestText = 'Jokert használtál, így a későn lemondott alkalom sem veszett el.'
  else guestText = `Mivel ${CANCEL_HOURS} órán belül mondtad le, az ÁSZF szerint az alkalom elvész.`
  const rows = [['Óra', b.slotTitle], ['Időpont', when(b.slotStart)]]
  const tasks = []
  if (b.email) {
    tasks.push(
      send({
        to: b.email,
        replyTo: MAILBOX,
        subject: `Foglalás lemondva – ${b.slotTitle}, ${when(b.slotStart)}`,
        title: 'A foglalásod lemondva',
        rows: [['Név', b.name], ...rows],
        outro: `<p>${esc(guestText)}</p><p>Új időpontot itt foglalhatsz: ${link(`${SITE}/foglalas`, 'honiedzo.hu/foglalas')}</p>`,
      }),
    )
  }
  if (!byAdmin) {
    tasks.push(
      send({
        to: MAILBOX,
        replyTo: b.email || undefined,
        subject: `Lemondás${late ? ' (késői)' : ''}: ${b.name} – ${b.slotTitle}, ${when(b.slotStart)}`,
        title: late ? 'Késői lemondás' : 'Foglalás lemondva',
        rows: [
          ...rows,
          ['Név', b.name],
          ['Telefon', b.phone],
          ['E-mail', b.email],
          ['Fizetés', PAYMENT_TEXT[b.payment]],
          ['Bérlet', b.payment === 'pass' ? (refunded ? (joker ? 'visszaadva (Joker)' : 'visszaadva') : 'az alkalom elveszett') : ''],
          ['Létszám most', slot ? `${slot.booked} / ${slot.capacity}` : ''],
        ],
      }),
    )
  }
  await sendAll(tasks, 'lemondás')
}

// ---------------------------------------------------------------- várólista

async function notifyWaitlist(slotId) {
  const slotSnap = await db.doc(`slots/${slotId}`).get()
  if (!slotSnap.exists) return
  const slot = slotSnap.data()
  if (!slot.published || isCancelled(slot) || toMs(slot.start) <= Date.now() || (slot.booked || 0) >= slot.capacity) return
  const wl = await db.collection('waitlist').where('slotId', '==', slotId).get()
  if (wl.empty) return
  const url = `${SITE}/foglalas?ora=${encodeURIComponent(slotId)}`
  await sendAll(
    wl.docs.map((d) =>
      send({
        to: d.data().email,
        replyTo: MAILBOX,
        subject: `Felszabadult egy hely – ${slot.title}, ${when(slot.start)}`,
        title: 'Felszabadult egy hely!',
        rows: [['Óra', slot.title], ['Időpont', when(slot.start)], ['Helyszín', slot.location]],
        outro: `<p>Várólistán voltál erre az órára, és most felszabadult egy hely. Aki előbb foglal, azé!</p>
<p style="margin:20px 0"><a href="${url}" style="background:#ff1f8f;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Foglalok most</a></p>`,
      }),
    ),
    'várólista',
  )
  await Promise.all(wl.docs.map((d) => d.ref.update({ notifiedAt: FieldValue.serverTimestamp() })))
}

// ---------------------------------------------------------------- foglalás (látogató)

export const book = onCall(callOpts, async (req) => {
  const a = req.auth
  if (!a) fail('unauthenticated', 'A foglaláshoz jelentkezz be.')
  if (!a.token.email || !a.token.email_verified) fail('failed-precondition', 'Előbb erősítsd meg az e-mail-címed – a megerősítő levelet elküldtük.')
  const d = req.data || {}
  const slotId = str(d.slotId, 100, { required: true })
  const name = str(d.name, 100, { required: true })
  const phone = str(d.phone, 30, { required: true, min: 6 })
  const note = str(d.note, 500)
  const usePass = d.usePass !== false
  if (!slotId || !name) fail('invalid-argument', 'Hiányzó adatok.')
  if (!phone || phone.replace(/\D/g, '').length < 6) fail('invalid-argument', 'Adj meg egy érvényes telefonszámot.')
  const email = lower(a.token.email)

  const slotRef = db.doc(`slots/${slotId}`)
  const bRef = db.doc(`bookings/${slotId}_${a.uid}`)
  const wRef = db.doc(`waitlist/${slotId}_${a.uid}`)

  const out = await db.runTransaction(async (tx) => {
    const [s, b] = await Promise.all([tx.get(slotRef), tx.get(bRef)])
    if (!s.exists || !s.data().published || isCancelled(s.data())) fail('not-found', 'Ez az időpont már nem foglalható.')
    const slot = s.data()
    const startMs = toMs(slot.start)
    if (startMs <= Date.now()) fail('failed-precondition', 'Ez az időpont már elmúlt.')
    if (b.exists && b.data().status !== 'cancelled' && b.data().status !== 'late-cancelled') fail('already-exists', 'Erre az órára már van foglalásod.')
    if ((slot.booked || 0) >= slot.capacity) fail('resource-exhausted', 'Sajnos ez az óra közben betelt – feliratkozhatsz a várólistára.')

    const scope = passScopeOf(slot)
    let passDoc = null
    if (scope !== 'none' && usePass) {
      const ps = await tx.get(db.collection('passes').where('email', '==', email).where('active', '==', true))
      passDoc = pickPass(ps.docs, scope, startMs) || null
    }
    const payment = scope === 'none' ? 'free' : passDoc ? 'pass' : 'onsite'
    const booking = {
      slotId,
      uid: a.uid,
      name,
      email,
      phone,
      note,
      slotStart: slot.start,
      slotTitle: slot.title,
      createdAt: FieldValue.serverTimestamp(),
      status: 'active',
      payment,
      passId: passDoc?.id || null,
      passName: passDoc?.data().name || null,
      paid: payment !== 'onsite',
      reminderSent: false,
    }
    tx.set(bRef, booking)
    tx.update(slotRef, { booked: (slot.booked || 0) + 1 })
    let passAfter = null
    if (passDoc) {
      const patch = deductPatch(passDoc.data(), startMs)
      tx.update(passDoc.ref, patch)
      passAfter = { ...passDoc.data(), ...patch }
    }
    tx.delete(wRef)
    tx.set(db.doc(`users/${a.uid}`), { name, email, phone, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
    return { booking: { ...booking, slotStart: slot.start }, slot: { ...slot, booked: (slot.booked || 0) + 1 }, pass: passAfter }
  })

  await mailBooked(out.booking, out.slot, out.pass)
  return { payment: out.booking.payment, passName: out.booking.passName, passLeft: out.pass ? passLeft(out.pass) : null }
})

// ---------------------------------------------------------------- lemondás (látogató)

export const cancelBooking = onCall(callOpts, async (req) => {
  const a = req.auth
  if (!a) fail('unauthenticated', 'Jelentkezz be.')
  const slotId = str(req.data?.slotId, 100, { required: true })
  const useJoker = req.data?.useJoker === true
  if (!slotId) fail('invalid-argument', 'Hiányzó adat.')
  const bRef = db.doc(`bookings/${slotId}_${a.uid}`)
  const slotRef = db.doc(`slots/${slotId}`)

  const out = await db.runTransaction(async (tx) => {
    const b = await tx.get(bRef)
    if (!b.exists || b.data().status !== 'active') fail('not-found', 'Erre az órára nincs aktív foglalásod.')
    const bk = b.data()
    const s = await tx.get(slotRef)
    const p = bk.passId ? await tx.get(db.doc(`passes/${bk.passId}`)) : null
    const startMs = toMs(s.exists ? s.data().start : bk.slotStart)
    if (startMs <= Date.now()) fail('failed-precondition', 'Az óra már elkezdődött, nem mondható le.')
    const late = startMs - Date.now() < CANCEL_HOURS * HOUR

    let refunded = false
    let joker = false
    if (bk.payment === 'pass' && p?.exists) {
      if (!late) refunded = true
      else if (useJoker && jokersLeft(p.data()) > 0) {
        refunded = true
        joker = true
      }
    }
    const status = late && !joker ? 'late-cancelled' : 'cancelled'
    tx.update(bRef, { status, cancelledAt: FieldValue.serverTimestamp(), cancelledBy: 'guest', late, jokerUsed: joker, refunded })
    let slotAfter = null
    if (s.exists) {
      slotAfter = { ...s.data(), booked: Math.max(0, (s.data().booked || 0) - 1) }
      tx.update(slotRef, { booked: slotAfter.booked })
    }
    if (refunded) tx.update(p.ref, refundPatch(p.data(), { joker }))
    return { bk, slotAfter, late, joker, refunded }
  })

  await mailCancelled(out.bk, out.slotAfter, out)
  await notifyWaitlist(slotId).catch((e) => logger.error('várólista', e))
  return { late: out.late, joker: out.joker, refunded: out.refunded }
})

// ---------------------------------------------------------------- admin

export const adminAddBooking = onCall(callOpts, async (req) => {
  await requireAdmin(req)
  const d = req.data || {}
  const slotId = str(d.slotId, 100, { required: true })
  const name = str(d.name, 100, { required: true })
  if (!slotId || !name) fail('invalid-argument', 'A név kötelező.')
  const email = lower(str(d.email, 200))
  const phone = str(d.phone, 30)
  const note = str(d.note, 500)
  const passId = str(d.passId, 100) || null
  const slotRef = db.doc(`slots/${slotId}`)
  const bRef = db.doc(`bookings/${slotId}_m${Date.now().toString(36)}`)

  const out = await db.runTransaction(async (tx) => {
    const s = await tx.get(slotRef)
    if (!s.exists) fail('not-found', 'Az óra nem található.')
    const slot = s.data()
    const p = passId ? await tx.get(db.doc(`passes/${passId}`)) : null
    if (passId && (!p.exists || passLeft(p.data()) <= 0)) fail('failed-precondition', 'A kiválasztott bérletben nincs több alkalom.')
    const scope = passScopeOf(slot)
    const payment = p ? 'pass' : scope === 'none' ? 'free' : 'onsite'
    const booking = {
      slotId, uid: null, name, email, phone, note, slotStart: slot.start, slotTitle: slot.title,
      createdAt: FieldValue.serverTimestamp(), status: 'active', payment, passId: p?.id || null, passName: p?.data().name || null,
      paid: payment !== 'onsite', reminderSent: false, manual: true,
    }
    tx.set(bRef, booking)
    tx.update(slotRef, { booked: (slot.booked || 0) + 1 })
    let passAfter = null
    if (p) {
      const patch = deductPatch(p.data(), toMs(slot.start))
      tx.update(p.ref, patch)
      passAfter = { ...p.data(), ...patch }
    }
    return { booking, slot: { ...slot, booked: (slot.booked || 0) + 1 }, pass: passAfter }
  })
  if (out.booking.email) await mailBooked(out.booking, out.slot, out.pass)
  return { ok: true }
})

// action: 'cancel' (alkalom elvész), 'cancel-refund' (lemondás + bérlet vissza), 'refund' (késői lemondás utólagos visszaadása, pl. orvosi igazolás)
export const adminBookingAction = onCall(callOpts, async (req) => {
  await requireAdmin(req)
  const bookingId = str(req.data?.bookingId, 200, { required: true })
  const action = req.data?.action
  if (!bookingId || !['cancel', 'cancel-refund', 'refund'].includes(action)) fail('invalid-argument', 'Érvénytelen művelet.')
  const bRef = db.doc(`bookings/${bookingId}`)

  const out = await db.runTransaction(async (tx) => {
    const b = await tx.get(bRef)
    if (!b.exists) fail('not-found', 'A foglalás nem található.')
    const bk = b.data()
    const s = await tx.get(db.doc(`slots/${bk.slotId}`))
    const p = bk.passId ? await tx.get(db.doc(`passes/${bk.passId}`)) : null
    const status = bk.status || 'active'
    if (action === 'refund') {
      if (status !== 'late-cancelled' || bk.refunded) fail('failed-precondition', 'Csak késői lemondásnál adható vissza utólag az alkalom.')
      if (p?.exists) tx.update(p.ref, refundPatch(p.data()))
      tx.update(bRef, { status: 'cancelled', refunded: true, refundedByAdmin: true })
      return { bk, kind: 'refund' }
    }
    if (status !== 'active') fail('failed-precondition', 'Ez a foglalás már nem aktív.')
    const refund = action === 'cancel-refund' && bk.payment === 'pass' && p?.exists
    tx.update(bRef, { status: refund || bk.payment !== 'pass' ? 'cancelled' : 'late-cancelled', cancelledAt: FieldValue.serverTimestamp(), cancelledBy: 'admin', refunded: !!refund })
    if (s.exists) tx.update(s.ref, { booked: Math.max(0, (s.data().booked || 0) - 1) })
    if (refund) tx.update(p.ref, refundPatch(p.data()))
    return { bk, kind: 'cancel', slot: s.exists ? s.data() : null }
  })
  if (out.kind === 'cancel') {
    await mailCancelled(out.bk, null, { byAdmin: true })
    await notifyWaitlist(out.bk.slotId).catch((e) => logger.error('várólista', e))
  }
  return { ok: true }
})

async function cancelSlotInternal(slotId, reason) {
  const slotRef = db.doc(`slots/${slotId}`)
  const result = await db.runTransaction(async (tx) => {
    const s = await tx.get(slotRef)
    if (!s.exists || isCancelled(s.data())) return null
    const bs = await tx.get(db.collection('bookings').where('slotId', '==', slotId))
    const active = bs.docs.filter((d) => (d.data().status || 'active') === 'active')
    const passIds = [...new Set(active.map((d) => d.data().passId).filter(Boolean))]
    const passes = await Promise.all(passIds.map((id) => tx.get(db.doc(`passes/${id}`))))
    // Ugyanabból a bérletből több foglalás is lehet: göngyölítve adjuk vissza.
    const state = new Map(passes.filter((p) => p.exists).map((p) => [p.id, { ref: p.ref, data: p.data() }]))
    for (const d of active) {
      const pid = d.data().passId
      if (pid && state.has(pid)) {
        const st = state.get(pid)
        st.data = { ...st.data, ...refundPatch(st.data) }
      }
      tx.update(d.ref, { status: 'cancelled', cancelledAt: FieldValue.serverTimestamp(), cancelledBy: 'class-cancelled', refunded: !!pid })
    }
    for (const st of state.values()) tx.update(st.ref, { used: st.data.used, startedAt: st.data.startedAt ?? null, expiresAt: st.data.expiresAt ?? null })
    tx.update(slotRef, { status: 'cancelled', cancelReason: reason, cancelledAt: FieldValue.serverTimestamp(), booked: 0 })
    return { slot: s.data(), bookings: active.map((d) => d.data()) }
  })
  if (!result) return 0
  const { slot, bookings } = result
  const why = reason === 'minimum' ? `Sajnos nem gyűlt össze a minimum ${minOf(slot)} fő, ezért az óra elmarad.` : reason ? esc(reason) : 'Sajnos az óra elmarad.'
  await sendAll(
    bookings
      .filter((b) => b.email)
      .map((b) =>
        send({
          to: b.email,
          replyTo: MAILBOX,
          subject: `Elmarad: ${slot.title}, ${when(slot.start)}`,
          title: 'Az óra elmarad',
          rows: [['Óra', slot.title], ['Időpont', when(slot.start)]],
          outro: `<p>${why}</p><p>${b.payment === 'pass' ? 'A bérletalkalmad nem veszett el, visszakaptad. ' : ''}Bocsánat a kellemetlenségért!</p><p>Új időpontot itt foglalhatsz: ${link(`${SITE}/foglalas`, 'honiedzo.hu/foglalas')}</p>`,
        }),
      ),
    'óra elmarad',
  )
  if (reason === 'minimum' && bookings.length) {
    await sendAll(
      [
        send({
          to: MAILBOX,
          subject: `Automatikusan lemondva (kevés jelentkező): ${slot.title}, ${when(slot.start)}`,
          title: 'Óra automatikusan lemondva',
          rows: [['Óra', slot.title], ['Időpont', when(slot.start)], ['Jelentkezők', `${bookings.length} fő (minimum: ${minOf(slot)})`], ['Értesítve', bookings.map((b) => b.name).join(', ')]],
        }),
      ],
      'óra elmarad admin',
    )
  }
  return bookings.length
}

export const adminCancelSlot = onCall(callOpts, async (req) => {
  await requireAdmin(req)
  const slotId = str(req.data?.slotId, 100, { required: true })
  if (!slotId) fail('invalid-argument', 'Hiányzó adat.')
  const n = await cancelSlotInternal(slotId, str(req.data?.reason, 300) || 'admin')
  return { notified: n }
})

export const adminPaymentReminder = onCall(callOpts, async (req) => {
  await requireAdmin(req)
  const b = await db.doc(`bookings/${str(req.data?.bookingId, 200)}`).get()
  if (!b.exists || !b.data().email) fail('not-found', 'A foglaláshoz nincs e-mail-cím.')
  const bk = b.data()
  await send({
    to: bk.email,
    replyTo: MAILBOX,
    subject: `Fizetési emlékeztető – ${bk.slotTitle}, ${dateOnly(bk.slotStart)}`,
    title: 'Fizetési emlékeztető',
    rows: [['Óra', bk.slotTitle], ['Időpont', when(bk.slotStart)]],
    outro: '<p>Kedves Vendégem! A fenti alkalom díja még nincs rendezve. Kérlek, utald át, vagy fizesd ki a következő edzésen. Ha már rendezted, tekintsd tárgytalannak ezt a levelet. Köszönöm!</p>',
  })
  await b.ref.update({ paymentReminderAt: FieldValue.serverTimestamp() })
  return { ok: true }
})

// target: 'slot' (egy óra résztvevői), 'passholders' (érvényes bérletesek), 'recent' (az elmúlt 90 napban foglalók)
export const adminSendMessage = onCall({ ...callOpts, timeoutSeconds: 300 }, async (req) => {
  await requireAdmin(req)
  const d = req.data || {}
  const subject = str(d.subject, 200, { required: true })
  const body = str(d.body, 10000, { required: true })
  if (!subject || !body) fail('invalid-argument', 'A tárgy és az üzenet kötelező.')
  const emails = new Map()
  const add = (e, n) => e && !emails.has(lower(e)) && emails.set(lower(e), n || '')
  if (d.target === 'slot') {
    const bs = await db.collection('bookings').where('slotId', '==', str(d.slotId, 100)).get()
    bs.docs.filter((x) => (x.data().status || 'active') === 'active').forEach((x) => add(x.data().email, x.data().name))
  } else if (d.target === 'passholders') {
    const ps = await db.collection('passes').where('active', '==', true).get()
    ps.docs
      .map((x) => x.data())
      .filter((p) => passLeft(p) > 0 && (!p.expiresAt || toMs(p.expiresAt) > Date.now()))
      .forEach((p) => add(p.email, p.holderName))
  } else if (d.target === 'recent') {
    const bs = await db.collection('bookings').where('slotStart', '>=', Timestamp.fromMillis(Date.now() - 90 * 24 * HOUR)).get()
    bs.docs.forEach((x) => add(x.data().email, x.data().name))
  } else fail('invalid-argument', 'Ismeretlen címzettlista.')
  if (d.dryRun) return { count: emails.size }
  if (emails.size > 300) fail('resource-exhausted', 'Egyszerre legfeljebb 300 címzettnek küldhető levél.')
  const html = `<div>${esc(body).replace(/\n/g, '<br>')}</div>`
  let sent = 0
  for (const [to] of emails) {
    try {
      await send({ to, replyTo: MAILBOX, subject, title: subject, outro: html })
      sent++
    } catch (e) {
      logger.error('csoportos levél', to, e)
    }
  }
  await db.collection('messages').add({ subject, body, target: d.target, slotId: d.slotId || null, sent, createdAt: FieldValue.serverTimestamp() })
  return { sent, total: emails.size }
})

// ---------------------------------------------------------------- ütemezett karbantartás

export const maintenance = onSchedule(
  { schedule: 'every 15 minutes', timeZone: TZ, region: REGION, secrets: [SMTP_PASSWORD], memory: '256MiB', timeoutSeconds: 300 },
  async () => {
    const now = Date.now()

    // 0) Űrlap-védelem: a lejárt (előző órai) visszaélés-számlálók törlése.
    try {
      const old = await db.collection('leadRate').where('hour', '<', Math.floor(now / HOUR)).limit(400).get()
      if (!old.empty) {
        const batch = db.batch()
        old.docs.forEach((d) => batch.delete(d.ref))
        await batch.commit()
      }
    } catch (e) {
      logger.error('leadRate takarítás', e)
    }

    // 1) Csoportos óra minimumlétszám alatt: lemondás 3 órával előtte (ÁSZF).
    const soon = await db
      .collection('slots')
      .where('start', '>', Timestamp.fromMillis(now))
      .where('start', '<=', Timestamp.fromMillis(now + AUTO_CANCEL_HOURS * HOUR))
      .get()
    for (const s of soon.docs) {
      const slot = s.data()
      if (!slot.published || isCancelled(slot) || slot.minChecked) continue
      const min = minOf(slot)
      if (min > 0 && (slot.booked || 0) < min) {
        await cancelSlotInternal(s.id, 'minimum').catch((e) => logger.error('automata lemondás', s.id, e))
      } else {
        await s.ref.update({ minChecked: true })
      }
    }

    // 2) Emlékeztető ~1 nappal az óra előtt.
    const rem = await db
      .collection('bookings')
      .where('slotStart', '>=', Timestamp.fromMillis(now + REMINDER_FROM_H * HOUR))
      .where('slotStart', '<', Timestamp.fromMillis(now + REMINDER_TO_H * HOUR))
      .get()
    for (const b of rem.docs) {
      const bk = b.data()
      if ((bk.status || 'active') !== 'active' || bk.reminderSent || !bk.email) continue
      if (toMs(bk.createdAt) > now - 2 * HOUR) {
        await b.ref.update({ reminderSent: true })
        continue // épp most foglalt, felesleges emlékeztetni
      }
      const slot = (await db.doc(`slots/${bk.slotId}`).get()).data()
      if (!slot || isCancelled(slot)) continue
      const cal = calendar(bk, slot)
      await send({
        to: bk.email,
        replyTo: MAILBOX,
        subject: `Emlékeztető: ${bk.slotTitle} – ${when(bk.slotStart)}`,
        title: 'Holnap találkozunk!',
        rows: [['Óra', bk.slotTitle], ['Időpont', when(bk.slotStart)], ['Helyszín', slot.location]],
        attachments: [cal.attachment],
        outro: `<p>Hozz magaddal sportruhát, váltócipőt és egy kulacs vizet. 💧</p>
<p>Ha mégsem tudsz jönni, <strong>${CANCEL_HOURS} órával az óra előttig</strong> még ingyen lemondhatod a ${link(`${SITE}/foglalas`, 'Foglalás oldalon')}.</p>
<p>${link(cal.googleUrl, '➕ Mentés a Google Naptárba')}</p>`,
      }).then(
        () => b.ref.update({ reminderSent: true }),
        (e) => logger.error('emlékeztető', b.id, e),
      )
    }

    // 3) Bérlet hamarosan lejár, és még van benne alkalom.
    const exp = await db
      .collection('passes')
      .where('expiresAt', '>', Timestamp.fromMillis(now))
      .where('expiresAt', '<=', Timestamp.fromMillis(now + EXPIRY_WARN_DAYS * 24 * HOUR))
      .get()
    for (const p of exp.docs) {
      const ps = p.data()
      if (!ps.active || ps.expiryWarned || passLeft(ps) <= 0 || !ps.email) continue
      await send({
        to: ps.email,
        replyTo: MAILBOX,
        subject: `Hamarosan lejár a bérleted (${ps.name})`,
        title: 'Hamarosan lejár a bérleted',
        rows: [['Bérlet', ps.name], ['Lejárat', dateOnly(ps.expiresAt)], ['Fennmaradó alkalmak', passLeft(ps)]],
        outro: `<p>Még ${passLeft(ps)} alkalmad van – foglald le őket, mielőtt lejár a bérlet: ${link(`${SITE}/foglalas`, 'honiedzo.hu/foglalas')}</p>`,
      }).then(
        () => p.ref.update({ expiryWarned: true }),
        (e) => logger.error('lejárat', p.id, e),
      )
    }
  },
)

// ---------------------------------------------------------------- űrlapok (kapcsolat, feliratkozás + 10%-os kupon)
//
// submitLead: a Kapcsolat oldal és az ingyenes anyagok feliratkozó űrlapja hívja (bejelentkezés nélkül).
//   - leads/{id}            minden beküldött űrlap (biztonsági másolat; az admin látja)
//   - coupons/{email}       kiadott kupon: serial, code, name, email, issuedAt, validUntil, redeemed, redeemedAt, note
//   - meta/coupons          { last } – a következő sorszám (tranzakcióval, így nincs két egyforma)
//   - leadRate/{hash}       egyszerű visszaélés-védelem: óránként max. LEAD_PER_HOUR beküldés IP-címenként
//                           (az IP helyett óránként változó SHA-256 kód; a maintenance 1 órán belül törli)
// Ugyanarra az e-mail címre nem ad ki új kupont, hanem a korábbit küldi el újra.

const COUPON_PREFIX = 'HN10-'
const COUPON_VALID_DAYS = 60
const COUPON_TERMS =
  'A 10%-os kupon az első vásárolt bérletre vagy 1 hónapos csomagra érvényes, a feliratkozástól számított 60 napig. Más kedvezménnyel nem vonható össze, és a 3 hónapos csomagokra nem vonatkozik.'
const LEAD_PER_HOUR = 8
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const pad4 = (n) => String(n).padStart(4, '0')
const couponDocId = (email) => email.replace(/\//g, '_')

// Az IP-címet nem tároljuk: csak egy óránként változó, visszafejthetetlen kódot (SHA-256), amit a
// maintenance 1 órán belül töröl (Adatkezelési tájékoztató 6. pont).
async function rateLimit(ip) {
  if (!ip) return
  const key = createHash('sha256').update(`hn-lead|${Math.floor(Date.now() / HOUR)}|${ip}`).digest('hex').slice(0, 32)
  const ref = db.doc(`leadRate/${key}`)
  const hour = Math.floor(Date.now() / HOUR)
  const ok = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref)
    const d = s.exists && s.data().hour === hour ? s.data() : { hour, n: 0 }
    if (d.n >= LEAD_PER_HOUR) return false
    tx.set(ref, { hour, n: d.n + 1 })
    return true
  })
  if (!ok) fail('resource-exhausted', 'Túl sok üzenet érkezett innen rövid idő alatt. Kérlek, próbáld újra később, vagy írj az info@honiedzo.hu címre.')
}

async function issueCoupon(name, email) {
  const ref = db.doc(`coupons/${couponDocId(email)}`)
  const counter = db.doc('meta/coupons')
  return db.runTransaction(async (tx) => {
    const [c, m] = await Promise.all([tx.get(ref), tx.get(counter)])
    if (c.exists) return { ...c.data(), reissued: true }
    const serial = ((m.exists && m.data().last) || 0) + 1
    const now = Date.now()
    const coupon = {
      serial,
      code: COUPON_PREFIX + pad4(serial),
      name,
      email,
      issuedAt: Timestamp.fromMillis(now),
      validUntil: Timestamp.fromMillis(now + COUPON_VALID_DAYS * 24 * HOUR),
      redeemed: false,
      redeemedAt: null,
      note: '',
    }
    tx.set(counter, { last: serial }, { merge: true })
    tx.set(ref, coupon)
    return { ...coupon, reissued: false }
  })
}

function mailCoupon(c) {
  const first = (c.name || '').split(' ')[0]
  return send({
    to: c.email,
    replyTo: MAILBOX,
    subject: `A 10%-os kuponod – ${c.code}`,
    title: `Szia${first ? ' ' + first : ''}! Itt a 10%-os kuponod`,
    outro: `<p>Köszönöm a feliratkozást! Az ingyenes anyagokat a weboldalon már le is töltheted.</p>
<div style="margin:22px 0;padding:22px;border:3px solid #ff1f8f;border-radius:16px;background:#140812;color:#fff;text-align:center">
<div style="font-size:12px;letter-spacing:3px;color:#ff1f8f;font-weight:bold">KEDVEZMÉNY KUPON · № ${pad4(c.serial)}</div>
<div style="font-size:64px;font-weight:bold;color:#ff1f8f;line-height:1.1;margin:8px 0">10%</div>
<div style="display:inline-block;border:2px dashed #ff1f8f;border-radius:10px;padding:10px 22px;font-size:24px;font-weight:bold;letter-spacing:3px;background:#2a0618">${esc(c.code)}</div>
<div style="color:#d9c9d8;font-size:13px;margin-top:12px">Érvényes: ${dateOnly(c.validUntil)}-ig</div>
</div>
<p style="color:#555;font-size:13px">${esc(COUPON_TERMS)} Beváltáskor mondd be vagy mutasd meg a kuponkódot.</p>
<p>Foglalj 30 perces ingyenes konzultációt: ${link(`${SITE}/kapcsolat?csomag=konzultacio`, 'honiedzo.hu/kapcsolat')}</p>
<p>Ha kérdésed van, csak válaszolj erre a levélre.</p>
<p>Sportos üdvözlettel:<br><strong>Horváth Nikoletta</strong><br>HN Personal Training</p>
<p style="color:#888;font-size:12px">Ha nem szeretnél tőlem több levelet (akciók, hírek), válaszolj erre a levélre „Leiratkozom” szöveggel, és törlöm a címed.</p>`,
  })
}

export const submitLead = onCall({ ...callOpts, maxInstances: 5 }, async (req) => {
  const d = req.data || {}
  // Csapda mező: ember nem tölti ki (rejtett), a robotok igen – ilyenkor csendben „sikert” mondunk.
  if (d.website) return { ok: true, code: null }

  const type = d.type === 'subscribe' ? 'subscribe' : 'contact'
  const name = str(d.name, 100, { required: true })
  const email = lower(str(d.email, 120))
  if (!name) fail('invalid-argument', 'Kérlek, add meg a neved.')
  if (!EMAIL_RE.test(email)) fail('invalid-argument', 'Kérlek, adj meg egy érvényes e-mail címet.')
  if (d.consent !== true) fail('invalid-argument', 'Az ÁSZF és az adatkezelési tájékoztató elfogadása szükséges.')
  const phone = str(d.phone, 30)
  const pkg = str(d.pkg, 120)
  const message = str(d.message, 3000)
  const news = type === 'subscribe' && d.news === true

  await rateLimit(req.rawRequest?.ip)

  const lead = {
    type, name, email, phone, pkg, message, news,
    consent: true,
    createdAt: FieldValue.serverTimestamp(),
  }
  const leadRef = await db.collection('leads').add(lead)

  let coupon = null
  if (news) {
    coupon = await issueCoupon(name, email)
    await leadRef.update({ couponCode: coupon.code })
  }

  const tasks = []
  if (coupon) tasks.push(mailCoupon(coupon))
  if (type === 'contact') {
    tasks.push(
      send({
        to: email,
        replyTo: MAILBOX,
        subject: 'Megkaptam az üzeneted – HN Personal Training',
        title: 'Köszönöm, megkaptam az üzeneted!',
        rows: [['Név', name], ['Csomag', pkg], ['Telefon', phone], ['Üzenet', message]],
        outro: '<p>24 órán belül jelentkezem. Ha addig bármi eszedbe jut, csak válaszolj erre a levélre.</p><p>Sportos üdvözlettel:<br><strong>Horváth Nikoletta</strong></p>',
      }),
    )
  }
  tasks.push(
    send({
      to: MAILBOX,
      replyTo: email,
      subject: type === 'contact' ? `Új érdeklődő: ${name} – ${pkg || 'kapcsolat'}` : `Új feliratkozó: ${name}`,
      title: type === 'contact' ? 'Új üzenet a Kapcsolat oldalról' : 'Új feliratkozó (ingyenes anyagok)',
      rows: [
        ['Név', name],
        ['E-mail', email],
        ['Telefon', phone],
        ['Csomag', pkg],
        ['Üzenet', message],
        ['Hírlevél / kupon', type === 'subscribe' ? (news ? 'igen' : 'nem') : ''],
        ['Kupon', coupon ? `${coupon.code}${coupon.reissued ? ' (korábban már kiadva, újraküldve)' : ''}` : ''],
      ],
      outro: `<p>Válaszhoz csak nyomj a Válasz gombra. ${link(`${SITE}/admin`, 'Admin felület →')}</p>`,
    }),
  )
  const res = await Promise.allSettled(tasks)
  const failed = res.filter((r) => r.status === 'rejected')
  failed.forEach((r) => logger.error('E-mail hiba (űrlap)', r.reason))
  // Ha a neked szóló értesítő sem ment ki, az üzenet akkor is megvan az adatbázisban (admin → Érdeklődők).
  if (failed.length) await leadRef.update({ mailError: true })

  return { ok: true, code: coupon ? coupon.code : null }
})
