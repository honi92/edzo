// Foglalási rendszer – adatbázis műveletek (Firestore).
//
// Adatszerkezet:
//   slots/{slotId}      idősáv: title, kind ('group' | 'personal'), start, end (Timestamp), capacity, booked,
//                       published, location, note, series, createdAt
//   bookings/{slotId_uid}  foglalás: slotId, uid, name, email, phone, note, slotStart, slotTitle, createdAt
//                       (admin által kézzel felvett foglalásnál az azonosító: slotId_m…, uid: null)
//   users/{uid}         profil a következő foglalás kitöltéséhez: name, email, phone, updatedAt
//   admins/{email}      admin jogosultság (csak a Firebase konzolból / parancssorból írható)
//
// A szabályokat (ki mit olvashat/írhat, betelt óra, 24 órás lemondás) a firestore.rules kényszeríti ki.
import {
  collection, doc, query, where, orderBy, onSnapshot, runTransaction, serverTimestamp,
  Timestamp, writeBatch, getDoc, getDocs, setDoc, updateDoc, increment,
} from 'firebase/firestore'
import { db } from './firebase'

export const CANCEL_HOURS = 24
export const TZ = 'Europe/Budapest'

export const KINDS = {
  group: 'Csoportos óra',
  personal: 'Személyi edzés',
}

// Gyorsválasztó az admin felületen (cím, típus, alap létszám, hossz percben).
export const PRESETS = [
  { title: 'Köredzés', kind: 'group', capacity: 12, duration: 60 },
  { title: 'GymStick edzés', kind: 'group', capacity: 12, duration: 60 },
  { title: 'Személyi edzés', kind: 'personal', capacity: 1, duration: 60 },
  { title: 'Páros személyi edzés', kind: 'personal', capacity: 2, duration: 60 },
  { title: 'Ingyenes konzultáció', kind: 'personal', capacity: 1, duration: 45 },
]

const slotsCol = collection(db, 'slots')
const bookingsCol = collection(db, 'bookings')
export const bookingId = (slotId, uid) => `${slotId}_${uid}`

const toDate = (v) => (v instanceof Timestamp ? v.toDate() : v || null)
const mapSlot = (d) => {
  const x = d.data()
  return { id: d.id, ...x, start: toDate(x.start), end: toDate(x.end), createdAt: toDate(x.createdAt) }
}
const mapBooking = (d) => {
  const x = d.data()
  return { id: d.id, ...x, slotStart: toDate(x.slotStart), createdAt: toDate(x.createdAt) }
}

export const canCancel = (start) => start && start.getTime() - Date.now() > CANCEL_HOURS * 3600 * 1000
export const spotsLeft = (s) => Math.max(0, (s.capacity || 0) - (s.booked || 0))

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
  const q = query(bookingsCol, where('uid', '==', uid))
  return onSnapshot(
    q,
    (s) => cb(s.docs.map(mapBooking).sort((a, b) => (a.slotStart?.getTime() || 0) - (b.slotStart?.getTime() || 0))),
    onErr,
  )
}

export async function loadProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

export class BookingError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

export async function bookSlot(slotId, user, { name, phone, note }) {
  const slotRef = doc(slotsCol, slotId)
  const bRef = doc(bookingsCol, bookingId(slotId, user.uid))
  await runTransaction(db, async (tx) => {
    const s = await tx.get(slotRef)
    const b = await tx.get(bRef)
    if (b.exists()) throw new BookingError('already', 'Erre az órára már van foglalásod.')
    if (!s.exists() || !s.data().published) throw new BookingError('gone', 'Ez az időpont már nem foglalható.')
    const slot = s.data()
    if (toDate(slot.start).getTime() <= Date.now()) throw new BookingError('past', 'Ez az időpont már elmúlt.')
    if ((slot.booked || 0) >= slot.capacity) throw new BookingError('full', 'Sajnos ez az óra közben betelt.')
    tx.update(slotRef, { booked: (slot.booked || 0) + 1 })
    tx.set(bRef, {
      slotId,
      uid: user.uid,
      name: name.trim(),
      email: user.email,
      phone: phone.trim(),
      note: (note || '').trim(),
      slotStart: slot.start,
      slotTitle: slot.title,
      createdAt: serverTimestamp(),
    })
  })
  // A profil csak kényelmi funkció (következő foglalás előtöltése) – ha nem sikerül, a foglalás attól még él.
  await setDoc(doc(db, 'users', user.uid), {
    name: name.trim(),
    email: user.email,
    phone: phone.trim(),
    updatedAt: serverTimestamp(),
  }).catch(() => {})
}

export async function cancelMyBooking(slotId, uid) {
  const slotRef = doc(slotsCol, slotId)
  const bRef = doc(bookingsCol, bookingId(slotId, uid))
  await runTransaction(db, async (tx) => {
    const s = await tx.get(slotRef)
    const b = await tx.get(bRef)
    if (!b.exists()) return
    if (!s.exists()) throw new BookingError('gone', 'Az óra már nem elérhető – kérlek, írj nekem a lemondáshoz.')
    if (!canCancel(toDate(s.data().start))) {
      throw new BookingError('late', `Az óra előtt ${CANCEL_HOURS} órán belül online már nem mondható le – kérlek, jelezd telefonon vagy Viberen.`)
    }
    tx.delete(bRef)
    tx.update(slotRef, { booked: Math.max(0, (s.data().booked || 0) - 1) })
  })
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

// list: [{ title, kind, start: Date, end: Date, capacity, location, note, published, series }]
export async function createSlots(list) {
  for (let i = 0; i < list.length; i += 400) {
    const batch = writeBatch(db)
    for (const s of list.slice(i, i + 400)) {
      batch.set(doc(slotsCol), {
        title: s.title.trim(),
        kind: s.kind,
        start: Timestamp.fromDate(s.start),
        end: Timestamp.fromDate(s.end),
        capacity: Number(s.capacity),
        booked: 0,
        published: !!s.published,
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

// Az idősávot a hozzá tartozó foglalásokkal együtt törli.
export async function deleteSlot(id) {
  const bookings = await getDocs(query(bookingsCol, where('slotId', '==', id)))
  const batch = writeBatch(db)
  bookings.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(doc(slotsCol, id))
  await batch.commit()
}

// Telefonon / Viberen érkezett foglalás felvétele kézzel.
export async function adminAddBooking(slot, { name, email, phone, note }) {
  const batch = writeBatch(db)
  batch.set(doc(bookingsCol, `${slot.id}_m${Date.now().toString(36)}`), {
    slotId: slot.id,
    uid: null,
    name: name.trim(),
    email: (email || '').trim(),
    phone: (phone || '').trim(),
    note: (note || '').trim(),
    slotStart: Timestamp.fromDate(slot.start),
    slotTitle: slot.title,
    createdAt: serverTimestamp(),
    manual: true,
  })
  batch.update(doc(slotsCol, slot.id), { booked: increment(1) })
  await batch.commit()
}

export async function adminCancelBooking(b) {
  const batch = writeBatch(db)
  batch.delete(doc(bookingsCol, b.id))
  const slotRef = doc(slotsCol, b.slotId)
  if ((await getDoc(slotRef)).exists()) batch.update(slotRef, { booked: increment(-1) })
  await batch.commit()
}

// ---------- Dátum segédek ----------

const fmt = (opts) => new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, ...opts })
const fTime = fmt({ hour: '2-digit', minute: '2-digit' })
const fDay = fmt({ month: 'long', day: 'numeric', weekday: 'long' })
const fDayShort = fmt({ month: 'short', day: 'numeric', weekday: 'short' })
const fDateTime = fmt({ month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const fKey = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' })

export const timeOf = (d) => (d ? fTime.format(d) : '')
export const dayOf = (d) => (d ? fDay.format(d) : '')
export const dayShortOf = (d) => (d ? fDayShort.format(d) : '')
export const dateTimeOf = (d) => (d ? fDateTime.format(d) : '')
export const dayKey = (d) => fKey.format(d)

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

// Hétfő 00:00 (helyi idő) – az admin heti nézetéhez.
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
