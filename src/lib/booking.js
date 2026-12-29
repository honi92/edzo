// Foglalási rendszer – adatbázis műveletek (Firestore + szerverfüggvények).
//
// Adatszerkezet:
//   slots/{slotId}        idősáv: title, kind ('group' | 'personal'), passScope ('group' | 'personal' | 'pair' | 'none'),
//                         start, end, capacity, minParticipants, booked, published, status ('active' | 'cancelled'),
//                         location, note, series, createdAt
//   bookings/{slotId_uid} foglalás: slotId, uid, name, email, phone, note, slotStart, slotTitle, createdAt,
//                         status ('active' | 'cancelled' | 'late-cancelled'), payment ('pass' | 'onsite' | 'free'),
//                         passId, passName, paid, … (admin által felvett: slotId_m…, manual: true)
//   passes/{id}           bérlet: email, holderName, name, scope, total, used, jokers, jokersUsed, validUnit, validN,
//                         purchasedAt, mustStartBy, startedAt, expiresAt, price, paid, active, note
//   waitlist/{slotId_uid} várólista
//   users/{uid}           profil; clientNotes/{email} admin jegyzet; admins/{email} admin jogosultság
//
// Foglalás, lemondás, bérletlevonás: functions/index.js (szerver). Jogosultságok: firestore.rules.
import {
  collection, doc, query, where, orderBy, onSnapshot, serverTimestamp, Timestamp, writeBatch,
  getDoc, getDocs, setDoc, updateDoc, deleteDoc,
} from 'firebase/firestore'
import { db, call } from './firebase'

export const CANCEL_HOURS = 24
export const TZ = 'Europe/Budapest'
export const START_WITHIN_DAYS = 30

// (A kineziológiai tapaszolás nem foglalható naptárból – jelentkezés e-mailben / Instagramon.)
export const KINDS = { group: 'Csoportos óra', personal: 'Személyi edzés' }
export const SCOPES = {
  group: 'Csoportos bérlet',
  personal: 'Egyéni személyi bérlet',
  pair: 'Páros bérlet',
  onsite: 'Nem kell bérlet (fizetés a helyszínen)',
  none: 'Nem kell bérlet (ingyenes)',
}
export const PAYMENTS = { pass: 'Bérlet', onsite: 'Helyszínen', free: 'Ingyenes' }
export const STATUS = { active: 'Aktív', cancelled: 'Lemondva', 'late-cancelled': 'Késői lemondás' }

// Gyorsválasztó az admin felületen.
export const PRESETS = [
  { title: 'Köredzés', kind: 'group', passScope: 'group', capacity: 12, min: 3, duration: 60 },
  { title: 'GymStick edzés', kind: 'group', passScope: 'group', capacity: 12, min: 3, duration: 60 },
  { title: 'Személyi edzés', kind: 'personal', passScope: 'personal', capacity: 1, min: 0, duration: 60 },
  { title: 'Páros személyi edzés', kind: 'personal', passScope: 'pair', capacity: 2, min: 0, duration: 60 },
  { title: 'Ingyenes konzultáció', kind: 'personal', passScope: 'none', capacity: 1, min: 0, duration: 45 },
]

// Bérlettípusok az árlista és az ÁSZF alapján (érvényesség az első alkalomtól; 30 napon belül meg kell kezdeni).
export const PASS_TYPES = [
  { key: 'p5', name: 'Személyi edzés – 5 alkalmas', scope: 'personal', total: 5, validUnit: 'week', validN: 4, jokers: 1, price: 44500 },
  { key: 'p10', name: 'Személyi edzés – 10 alkalmas', scope: 'personal', total: 10, validUnit: 'week', validN: 6, jokers: 1, price: 85000 },
  { key: 'm1', name: '1 hónapos csomag (12 edzés)', scope: 'personal', total: 12, validUnit: 'week', validN: 6, jokers: 1, price: 99000 },
  { key: 'm3', name: '3 hónapos csomag (36 edzés)', scope: 'personal', total: 36, validUnit: 'month', validN: 4, jokers: 2, price: 279000 },
  { key: 'pp5', name: 'Páros edzés – 5 alkalmas', scope: 'pair', total: 5, validUnit: 'week', validN: 4, jokers: 1, price: 67000 },
  { key: 'pp10', name: 'Páros edzés – 10 alkalmas', scope: 'pair', total: 10, validUnit: 'week', validN: 6, jokers: 1, price: 128000 },
  { key: 'pm1', name: 'Páros 1 hónapos csomag (12 edzés)', scope: 'pair', total: 12, validUnit: 'week', validN: 6, jokers: 1, price: 148000 },
  { key: 'pm3', name: 'Páros 3 hónapos csomag (36 edzés)', scope: 'pair', total: 36, validUnit: 'month', validN: 4, jokers: 2, price: 420000 },
  { key: 'g4', name: 'Csoportos bérlet – 4 alkalmas', scope: 'group', total: 4, validUnit: 'week', validN: 4, jokers: 0, price: 14000 },
  { key: 'g8', name: 'Csoportos bérlet – 8 alkalmas', scope: 'group', total: 8, validUnit: 'week', validN: 6, jokers: 0, price: 24000 },
  { key: 'g12', name: 'Csoportos bérlet – 12 alkalmas', scope: 'group', total: 12, validUnit: 'week', validN: 8, jokers: 0, price: 34000 },
]

const slotsCol = collection(db, 'slots')
const bookingsCol = collection(db, 'bookings')
const passesCol = collection(db, 'passes')
const waitCol = collection(db, 'waitlist')
export const bookingId = (slotId, uid) => `${slotId}_${uid}`

const toDate = (v) => (v instanceof Timestamp ? v.toDate() : v || null)
const mapSlot = (d) => {
  const x = d.data()
  return { id: d.id, ...x, start: toDate(x.start), end: toDate(x.end), createdAt: toDate(x.createdAt) }
}
const mapBooking = (d) => {
  const x = d.data()
  return { id: d.id, status: 'active', ...x, slotStart: toDate(x.slotStart), createdAt: toDate(x.createdAt), cancelledAt: toDate(x.cancelledAt) }
}
const mapPass = (d) => {
  const x = d.data()
  return {
    id: d.id, ...x,
    purchasedAt: toDate(x.purchasedAt), mustStartBy: toDate(x.mustStartBy), startedAt: toDate(x.startedAt), expiresAt: toDate(x.expiresAt),
  }
}

export const passScopeOf = (slot) => slot.passScope || (slot.kind === 'group' ? 'group' : 'personal')
export const minOf = (slot) => (typeof slot.minParticipants === 'number' ? slot.minParticipants : slot.kind === 'group' ? 3 : 0)
export const isActive = (b) => (b.status || 'active') === 'active'
export const canCancelFree = (start) => start && start.getTime() - Date.now() > CANCEL_HOURS * 3600 * 1000
export const spotsLeft = (s) => Math.max(0, (s.capacity || 0) - (s.booked || 0))
export const passLeft = (p) => (p.total || 0) - (p.used || 0)
export const jokersLeft = (p) => (p.jokers || 0) - (p.jokersUsed || 0)
export const passExpired = (p) => (p.expiresAt && p.expiresAt < new Date()) || (!p.startedAt && p.mustStartBy && p.mustStartBy < new Date())
export const passValid = (p) => p.active && passLeft(p) > 0 && !passExpired(p)

// A foglaláskor használható bérlet (ugyanazzal a logikával, mint a szerver).
export function pickPass(passes, slot) {
  const scope = passScopeOf(slot)
  if (scope === 'none') return null
  const t = slot.start.getTime()
  return (
    passes
      .filter((p) => p.active && passLeft(p) > 0 && p.scope === scope)
      .filter((p) => (p.expiresAt ? t <= p.expiresAt.getTime() : !p.mustStartBy || t <= p.mustStartBy.getTime()))
      .sort((a, b) => (a.expiresAt || a.mustStartBy || Infinity) - (b.expiresAt || b.mustStartBy || Infinity))[0] || null
  )
}

// ---------- Látogatók ----------

export function watchPublicSlots(from, to, cb, onErr) {
  const q = query(
    slotsCol,
    where('published', '==', true),
    where('start', '>=', Timestamp.fromDate(from)),
    where('start', '<', Timestamp.fromDate(to)),
    orderBy('start'),
  )
  return onSnapshot(q, (s) => cb(s.docs.map(mapSlot)), onErr)
}

export function watchMyBookings(uid, cb, onErr) {
  return onSnapshot(
    query(bookingsCol, where('uid', '==', uid)),
    (s) => cb(s.docs.map(mapBooking).sort((a, b) => (a.slotStart?.getTime() || 0) - (b.slotStart?.getTime() || 0))),
    onErr,
  )
}

export function watchMyPasses(email, cb, onErr) {
  return onSnapshot(query(passesCol, where('email', '==', email.toLowerCase())), (s) => cb(s.docs.map(mapPass)), onErr)
}

export function watchMyWaitlist(uid, cb, onErr) {
  return onSnapshot(query(waitCol, where('uid', '==', uid)), (s) => cb(new Set(s.docs.map((d) => d.data().slotId))), onErr)
}

export const joinWaitlist = (slot, user) =>
  setDoc(doc(waitCol, bookingId(slot.id, user.uid)), {
    slotId: slot.id,
    uid: user.uid,
    name: user.displayName || '',
    email: user.email,
    createdAt: serverTimestamp(),
  })
export const leaveWaitlist = (slotId, uid) => deleteDoc(doc(waitCol, bookingId(slotId, uid)))

export async function loadProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

export const bookSlot = (slotId, { name, phone, note, usePass }) => call('book', { slotId, name, phone, note, usePass })
export const cancelMyBooking = (slotId, useJoker = false) => call('cancelBooking', { slotId, useJoker })

// Naptár link egy foglaláshoz.
export function googleCalendarUrl({ title, start, end, location }) {
  const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const u = new URL('https://calendar.google.com/calendar/render')
  u.searchParams.set('action', 'TEMPLATE')
  u.searchParams.set('text', `${title} – HN Personal Training`)
  u.searchParams.set('dates', `${f(start)}/${f(end || new Date(start.getTime() + 3600000))}`)
  if (location) u.searchParams.set('location', location)
  u.searchParams.set('details', 'Foglalásaid: https://honiedzo.hu/foglalas')
  return u.toString()
}

// ---------- Admin ----------

export function watchSlots(from, to, cb, onErr) {
  const q = query(slotsCol, where('start', '>=', Timestamp.fromDate(from)), where('start', '<', Timestamp.fromDate(to)), orderBy('start'))
  return onSnapshot(q, (s) => cb(s.docs.map(mapSlot)), onErr)
}

export function watchBookings(from, to, cb, onErr) {
  const q = query(bookingsCol, where('slotStart', '>=', Timestamp.fromDate(from)), where('slotStart', '<', Timestamp.fromDate(to)), orderBy('slotStart'))
  return onSnapshot(q, (s) => cb(s.docs.map(mapBooking)), onErr)
}

export function watchWaitlist(cb, onErr) {
  return onSnapshot(waitCol, (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onErr)
}

export const watchAllPasses = (cb, onErr) => onSnapshot(passesCol, (s) => cb(s.docs.map(mapPass)), onErr)
export const watchUsers = (cb, onErr) => onSnapshot(collection(db, 'users'), (s) => cb(s.docs.map((d) => ({ uid: d.id, ...d.data() }))), onErr)
export const watchNotes = (cb, onErr) =>
  onSnapshot(collection(db, 'clientNotes'), (s) => cb(Object.fromEntries(s.docs.map((d) => [d.id, d.data().text || '']))), onErr)
export const saveNote = (email, text) => setDoc(doc(db, 'clientNotes', email.toLowerCase()), { text, updatedAt: serverTimestamp() })

// Űrlapok (Kapcsolat, feliratkozás) és a kiadott 10%-os kuponok – a szerver (submitLead) írja őket.
export const watchLeads = (cb, onErr) =>
  onSnapshot(query(collection(db, 'leads'), orderBy('createdAt', 'desc')), (s) =>
    cb(s.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }))), onErr)
export const watchCoupons = (cb, onErr) =>
  onSnapshot(query(collection(db, 'coupons'), orderBy('serial', 'desc')), (s) =>
    cb(s.docs.map((d) => {
      const x = d.data()
      return { id: d.id, ...x, issuedAt: toDate(x.issuedAt), validUntil: toDate(x.validUntil), redeemedAt: toDate(x.redeemedAt) }
    })), onErr)
export const setCouponRedeemed = (id, redeemed) =>
  updateDoc(doc(db, 'coupons', id), { redeemed, redeemedAt: redeemed ? Timestamp.now() : null })

export async function bookingsForEmail(email) {
  const s = await getDocs(query(bookingsCol, where('email', '==', email.toLowerCase())))
  return s.docs.map(mapBooking).sort((a, b) => (b.slotStart?.getTime() || 0) - (a.slotStart?.getTime() || 0))
}

// list: [{ title, kind, passScope, start: Date, end: Date, capacity, minParticipants, location, note, published, series }]
export async function createSlots(list) {
  for (let i = 0; i < list.length; i += 400) {
    const batch = writeBatch(db)
    for (const s of list.slice(i, i + 400)) {
      batch.set(doc(slotsCol), {
        title: s.title.trim(),
        kind: s.kind,
        passScope: s.passScope,
        start: Timestamp.fromDate(s.start),
        end: Timestamp.fromDate(s.end),
        capacity: Number(s.capacity),
        minParticipants: Number(s.minParticipants) || 0,
        booked: 0,
        published: !!s.published,
        status: 'active',
        location: (s.location || '').trim(),
        note: (s.note || '').trim(),
        series: s.series || null,
        createdAt: serverTimestamp(),
      })
    }
    await batch.commit()
  }
}

export async function setPublished(ids, value) {
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(db)
    ids.slice(i, i + 400).forEach((id) => batch.update(doc(slotsCol, id), { published: value }))
    await batch.commit()
  }
}

export const updateSlot = (id, patch) => updateDoc(doc(slotsCol, id), patch)
// Csak olyan idősáv törölhető, amelyen nincs aktív foglalás (különben „Óra lemondása”).
export const deleteSlot = (id) => deleteDoc(doc(slotsCol, id))

export const adminCancelSlot = (slotId, reason) => call('adminCancelSlot', { slotId, reason })
export const adminAddBooking = (slot, { name, email, phone, note, passId }) =>
  call('adminAddBooking', { slotId: slot.id, name, email, phone, note, passId: passId || null })
export const adminBookingAction = (bookingId, action) => call('adminBookingAction', { bookingId, action })
export const adminPaymentReminder = (bookingId) => call('adminPaymentReminder', { bookingId })
export const adminSendMessage = (data) => call('adminSendMessage', data)
export const setPaid = (bookingId, paid) => updateDoc(doc(bookingsCol, bookingId), { paid })

// ÁSZF 7.: ajándékutalvánnyal vett bérletet 2 hónapon belül kell elkezdeni (csoportos bérletet 30 napon belül).
export const voucherStartNote = (scope) => (scope === 'group' ? '30 napon belül' : '2 hónapon belül')

export async function createPass({ email, holderName, type, price, paid, note, purchasedAt, voucher = false }) {
  const bought = purchasedAt || new Date()
  const mustStartBy = new Date(bought)
  if (voucher && type.scope !== 'group') mustStartBy.setMonth(mustStartBy.getMonth() + 2)
  else mustStartBy.setDate(mustStartBy.getDate() + START_WITHIN_DAYS)
  await setDoc(doc(passesCol), {
    email: email.trim().toLowerCase(),
    holderName: (holderName || '').trim(),
    name: type.name.trim(),
    typeKey: type.key || 'custom',
    scope: type.scope,
    total: Number(type.total),
    used: 0,
    jokers: Number(type.jokers) || 0,
    jokersUsed: 0,
    validUnit: type.validUnit,
    validN: Number(type.validN),
    purchasedAt: Timestamp.fromDate(bought),
    mustStartBy: Timestamp.fromDate(mustStartBy),
    startedAt: null,
    expiresAt: null,
    price: price === '' || price == null ? null : Number(price),
    paid: !!paid,
    note: (note || '').trim(),
    voucher: !!voucher,
    active: true,
    createdAt: serverTimestamp(),
  })
}
export const updatePass = (id, patch) => {
  const p = { ...patch }
  for (const k of ['expiresAt', 'startedAt', 'mustStartBy']) if (p[k] instanceof Date) p[k] = Timestamp.fromDate(p[k])
  return updateDoc(doc(passesCol, id), p)
}

// ---------- Dátum segédek ----------

const fmt = (opts) => new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, ...opts })
const fTime = fmt({ hour: '2-digit', minute: '2-digit' })
const fDay = fmt({ month: 'long', day: 'numeric', weekday: 'long' })
const fDayShort = fmt({ month: 'short', day: 'numeric', weekday: 'short' })
const fDateTime = fmt({ month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const fDate = fmt({ year: 'numeric', month: 'short', day: 'numeric' })
const fKey = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' })

export const timeOf = (d) => (d ? fTime.format(d) : '')
export const dayOf = (d) => (d ? fDay.format(d) : '')
export const dayShortOf = (d) => (d ? fDayShort.format(d) : '')
export const dateTimeOf = (d) => (d ? fDateTime.format(d) : '')
export const dateOf = (d) => (d ? fDate.format(d) : '')
export const dayKey = (d) => fKey.format(d)
export const ft = (n) => (n == null ? '' : `${new Intl.NumberFormat('hu-HU').format(n)} Ft`)

export function groupByDay(items, get = (x) => x.start) {
  const map = new Map()
  for (const it of items) {
    const d = get(it)
    if (!d) continue
    const k = dayKey(d)
    if (!map.has(k)) map.set(k, { key: k, date: d, items: [] })
    map.get(k).items.push(it)
  }
  return [...map.values()]
}

export function startOfWeek(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x
}
export const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
