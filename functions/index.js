// HN Personal Training – e-mail értesítések a foglalásokról.
//
// - Új foglalás: visszaigazolás a vendégnek + értesítés az info@ címre.
// - Törölt foglalás (lemondás vagy admin törlés): értesítés a vendégnek; ha az óra megmaradt
//   (tehát nem az egész időpontot törölte az admin), az info@ cím is kap értesítést.
//
// A levelek az info@honiedzo.hu fiókból mennek (Google SMTP). A jelszó a Firebase Secret Managerben van
// (SMTP_PASSWORD) – soha ne kerüljön a kódba.
import { onDocumentCreated, onDocumentDeleted } from 'firebase-functions/v2/firestore'
import { defineSecret } from 'firebase-functions/params'
import { logger } from 'firebase-functions'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import nodemailer from 'nodemailer'

initializeApp()
const db = getFirestore()

const SMTP_PASSWORD = defineSecret('SMTP_PASSWORD')
const MAILBOX = 'info@honiedzo.hu'
const FROM = `HN Personal Training <${MAILBOX}>`
const SITE = 'https://honiedzo.hu'
const TZ = 'Europe/Budapest'
const CANCEL_HOURS = 24

const opts = { region: 'europe-west3', secrets: [SMTP_PASSWORD], retry: false, memory: '256MiB' }

let transport
const mailer = () =>
  (transport ??= nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: MAILBOX, pass: SMTP_PASSWORD.value() },
  }))

const fmtWhen = (ts) =>
  ts
    ? new Intl.DateTimeFormat('hu-HU', {
        timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit',
      }).format(ts.toDate())
    : ''

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Egyszerű, levelezőkben is jól megjelenő HTML keret.
function layout(title, rows, outro = '') {
  const table = rows
    .filter(([, v]) => v)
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
<table style="border-collapse:collapse;margin-bottom:14px">${table}</table>${outro}
<p style="margin-top:22px;color:#888;font-size:12px">HN Personal Training · <a href="${SITE}" style="color:#ff1f8f">honiedzo.hu</a> · ${MAILBOX}</p>
</div></div></body></html>`
}

const toText = (title, rows, outro) =>
  [title, '', ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', outro.replace(/<[^>]+>/g, '').trim(), '', SITE].join('\n')

async function send({ to, subject, title, rows, outro = '', replyTo }) {
  if (!to) return
  await mailer().sendMail({
    from: FROM,
    to,
    replyTo,
    subject,
    html: layout(title, rows, outro),
    text: toText(title, rows, outro),
  })
}

async function slotOf(slotId) {
  const s = await db.doc(`slots/${slotId}`).get()
  return s.exists ? s.data() : null
}

export const onBookingCreated = onDocumentCreated({ ...opts, document: 'bookings/{bookingId}' }, async (event) => {
  const b = event.data?.data()
  if (!b) return
  const slot = await slotOf(b.slotId)
  const when = fmtWhen(b.slotStart)
  const rows = [
    ['Óra', b.slotTitle],
    ['Időpont', when],
    ['Helyszín', slot?.location],
  ]

  const tasks = []
  if (b.email) {
    tasks.push(
      send({
        to: b.email,
        replyTo: MAILBOX,
        subject: `Foglalás visszaigazolás – ${b.slotTitle}, ${when}`,
        title: 'Sikeres foglalás!',
        rows: [['Név', b.name], ...rows],
        outro: `<p>Várlak szeretettel! 💪</p>
<p><strong>Fizetés:</strong> személyesen az órán vagy előre átutalással.</p>
<p><strong>Lemondás:</strong> legkésőbb ${CANCEL_HOURS} órával az óra előtt a <a href="${SITE}/foglalas" style="color:#ff1f8f">Foglalás oldalon</a>, utána telefonon vagy Viberen. Részletek az <a href="${SITE}/aszf" style="color:#ff1f8f">ÁSZF-ben</a>.</p>
<p>Kérdésed van? Válaszolj erre a levélre.</p>`,
      }),
    )
  }
  // Az admin által kézzel felvett foglalásról nem kell értesíteni az admint.
  if (!b.manual) {
    tasks.push(
      send({
        to: MAILBOX,
        replyTo: b.email || undefined,
        subject: `Új foglalás: ${b.name} – ${b.slotTitle}, ${when}`,
        title: 'Új foglalás érkezett',
        rows: [
          ...rows,
          ['Név', b.name],
          ['Telefon', b.phone],
          ['E-mail', b.email],
          ['Megjegyzés', b.note],
          ['Létszám', slot ? `${slot.booked ?? '?'} / ${slot.capacity}` : ''],
        ],
        outro: `<p><a href="${SITE}/admin" style="color:#ff1f8f">Megnyitás az admin felületen →</a></p>`,
      }),
    )
  }
  const res = await Promise.allSettled(tasks)
  res.filter((r) => r.status === 'rejected').forEach((r) => logger.error('E-mail küldési hiba (foglalás)', r.reason))
})

export const onBookingDeleted = onDocumentDeleted({ ...opts, document: 'bookings/{bookingId}' }, async (event) => {
  const b = event.data?.data()
  if (!b) return
  // Elmúlt órák foglalásainak takarításáról ne menjen levél.
  if (b.slotStart && b.slotStart.toMillis() < Date.now()) return
  const slot = await slotOf(b.slotId)
  const when = fmtWhen(b.slotStart)
  const rows = [
    ['Óra', b.slotTitle],
    ['Időpont', when],
  ]

  const tasks = []
  if (b.email) {
    tasks.push(
      send({
        to: b.email,
        replyTo: MAILBOX,
        subject: `Foglalás törölve – ${b.slotTitle}, ${when}`,
        title: 'A foglalásod törlésre került',
        rows: [['Név', b.name], ...rows],
        outro: `<p>Ha te mondtad le, nincs további teendőd. Ha nem te kérted, keress bátran – lehet, hogy az óra módosult vagy elmarad.</p>
<p>Új időpontot itt foglalhatsz: <a href="${SITE}/foglalas" style="color:#ff1f8f">honiedzo.hu/foglalas</a></p>`,
      }),
    )
  }
  // Ha az egész időpont törlődött, azt az admin tette – neki nem kell levél.
  if (slot && !b.manual) {
    tasks.push(
      send({
        to: MAILBOX,
        replyTo: b.email || undefined,
        subject: `Lemondás: ${b.name} – ${b.slotTitle}, ${when}`,
        title: 'Foglalás lemondva / törölve',
        rows: [...rows, ['Név', b.name], ['Telefon', b.phone], ['E-mail', b.email], ['Létszám most', `${slot.booked ?? '?'} / ${slot.capacity}`]],
      }),
    )
  }
  const res = await Promise.allSettled(tasks)
  res.filter((r) => r.status === 'rejected').forEach((r) => logger.error('E-mail küldési hiba (lemondás)', r.reason))
})
