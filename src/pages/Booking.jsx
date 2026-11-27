import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { CalendarCheck, Clock, MapPin, Users, User, LogIn, X, CheckCircle2, Wallet, CalendarX } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import NeonButton from '../components/NeonButton'
import { useAuth } from '../lib/auth'
import {
  KINDS, CANCEL_HOURS, BookingError, watchPublicSlots, watchMyBookings, loadProfile, bookSlot, cancelMyBooking,
  groupByDay, timeOf, dayOf, dateTimeOf, spotsLeft, canCancel, addDays,
} from '../lib/booking'

const WEEKS_AHEAD = 6
const FILTERS = [
  { v: 'all', l: 'Összes' },
  { v: 'group', l: 'Csoportos órák' },
  { v: 'personal', l: 'Személyi edzés' },
]

export default function Booking() {
  const { user, ready, login } = useAuth()
  const [slots, setSlots] = useState(null)
  const [error, setError] = useState('')
  const [mine, setMine] = useState([])
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [pendingSlot, setPendingSlot] = useState(null)
  const [toast, setToast] = useState(null)

  const range = useMemo(() => {
    const from = new Date()
    return { from, to: addDays(from, WEEKS_AHEAD * 7) }
  }, [])

  useEffect(
    () =>
      watchPublicSlots(range.from, range.to, setSlots, (e) => {
        console.error(e)
        setError('Az időpontokat most nem sikerült betölteni. Kérlek, frissítsd az oldalt!')
        setSlots([])
      }),
    [range],
  )

  useEffect(() => {
    if (!user) {
      setMine([])
      return
    }
    return watchMyBookings(user.uid, setMine, (e) => console.error(e))
  }, [user])

  // Ha bejelentkezés előtt kattintott egy órára, belépés után nyissuk meg a foglalást.
  useEffect(() => {
    if (user && pendingSlot) {
      setSelected(pendingSlot)
      setPendingSlot(null)
    }
  }, [user, pendingSlot])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(t)
  }, [toast])

  const mySlotIds = useMemo(() => new Set(mine.map((b) => b.slotId)), [mine])
  const upcomingMine = mine.filter((b) => b.slotStart && b.slotStart.getTime() > Date.now() - 2 * 3600 * 1000)
  const visible = (slots || []).filter((s) => filter === 'all' || s.kind === filter)
  const days = groupByDay(visible)

  const choose = async (slot) => {
    if (user) return setSelected(slot)
    setPendingSlot(slot)
    const ok = await login()
    if (!ok) setPendingSlot(null)
  }

  const cancel = async (b) => {
    if (!confirm(`Biztosan lemondod? ${b.slotTitle} – ${dateTimeOf(b.slotStart)}`)) return
    try {
      await cancelMyBooking(b.slotId, user.uid)
      setToast({ ok: true, text: 'A foglalásodat lemondtad.' })
    } catch (e) {
      setToast({ ok: false, text: e instanceof BookingError ? e.message : 'A lemondás nem sikerült. Kérlek, írj nekem!' })
    }
  }

  return (
    <Page>
      <PageHero
        eyebrow="Online foglalás"
        title="Foglalj"
        script="időpontot!"
        sub="Válaszd ki az órát, foglald le a helyed pár kattintással Google-fiókkal – és már csak a cipőt kell felvenned."
      />

      <section className="section bk-section">
        <div className="container">
          <div className="bk-info">
            <div>
              <Wallet size={22} />
              <span>
                <strong>Fizetés:</strong> személyesen az órán vagy előre átutalással. Árak:{' '}
                <Link to="/arak">Árak oldal</Link>.
              </span>
            </div>
            <div>
              <CalendarX size={22} />
              <span>
                <strong>Lemondás:</strong> legkésőbb {CANCEL_HOURS} órával az óra előtt, itt az oldalon. Utána telefonon
                vagy Viberen – részletek az <Link to="/aszf">ÁSZF-ben</Link>.
              </span>
            </div>
          </div>

          {user && upcomingMine.length > 0 && (
            <div className="bk-mine">
              <h2 className="bk-h2">Foglalásaim</h2>
              <ul>
                {upcomingMine.map((b) => (
                  <li key={b.id} className="bk-mine-item">
                    <CalendarCheck size={20} />
                    <span className="bk-mine-text">
                      <strong>{b.slotTitle}</strong>
                      <span>{dayOf(b.slotStart)}, {timeOf(b.slotStart)}</span>
                    </span>
                    {canCancel(b.slotStart) ? (
                      <button className="bk-link-btn" onClick={() => cancel(b)}>Lemondás</button>
                    ) : (
                      <span className="bk-muted-sm">{CANCEL_HOURS} órán belül: telefonon mondd le</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bk-toolbar">
            <div className="bk-filters" role="tablist">
              {FILTERS.map((f) => (
                <button
                  key={f.v}
                  role="tab"
                  aria-selected={filter === f.v}
                  className={filter === f.v ? 'active' : ''}
                  onClick={() => setFilter(f.v)}
                >
                  {f.l}
                </button>
              ))}
            </div>
            {ready && !user && (
              <button className="bk-login" onClick={login}>
                <LogIn size={18} /> Belépés Google-fiókkal
              </button>
            )}
          </div>

          {error && <p className="bk-error">{error}</p>}

          {slots === null ? (
            <p className="bk-empty">Időpontok betöltése…</p>
          ) : days.length === 0 ? (
            <div className="bk-empty">
              <p>Jelenleg nincs meghirdetett szabad időpont{filter !== 'all' ? ' ebben a kategóriában' : ''}.</p>
              <p>
                Írj nekem, és egyeztetünk: <Link to="/kapcsolat">Kapcsolat</Link>
              </p>
            </div>
          ) : (
            <div className="bk-days">
              {days.map((d) => (
                <div key={d.key} className="bk-day">
                  <h3 className="bk-day-title">{dayOf(d.date)}</h3>
                  <div className="bk-slots">
                    {d.items.map((s) => (
                      <SlotCard key={s.id} slot={s} booked={mySlotIds.has(s.id)} onBook={() => choose(s)} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selected && user && (
          <BookingDialog
            slot={selected}
            user={user}
            onClose={() => setSelected(null)}
            onDone={(text) => {
              setSelected(null)
              setToast({ ok: true, text })
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className={`bk-toast ${toast.ok ? 'ok' : 'err'}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            role="status"
          >
            {toast.ok ? <CheckCircle2 size={22} /> : <X size={22} />}
            <span>{toast.text}</span>
            <button aria-label="Bezárás" onClick={() => setToast(null)}><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  )
}

function SlotCard({ slot, booked, onBook }) {
  const left = spotsLeft(slot)
  const full = left === 0
  return (
    <div className={`bk-slot ${booked ? 'is-mine' : ''} ${full && !booked ? 'is-full' : ''}`}>
      <div className="bk-slot-time">
        <Clock size={16} />
        {timeOf(slot.start)}–{timeOf(slot.end)}
      </div>
      <div className="bk-slot-body">
        <strong>{slot.title}</strong>
        <span className="bk-slot-meta">
          <span className={`bk-kind ${slot.kind}`}>
            {slot.kind === 'group' ? <Users size={13} /> : <User size={13} />} {KINDS[slot.kind] || slot.kind}
          </span>
          {slot.location && (
            <span>
              <MapPin size={13} /> {slot.location}
            </span>
          )}
        </span>
        {slot.note && <span className="bk-slot-note">{slot.note}</span>}
      </div>
      <div className="bk-slot-action">
        {slot.kind === 'group' && !booked && (
          <span className={`bk-spots ${left <= 2 ? 'low' : ''}`}>{full ? 'Betelt' : `${left} szabad hely`}</span>
        )}
        {booked ? (
          <span className="bk-booked">
            <CheckCircle2 size={16} /> Lefoglalva
          </span>
        ) : full ? (
          slot.kind !== 'group' && <span className="bk-spots">Foglalt</span>
        ) : (
          <button className="bk-book-btn" onClick={onBook}>Foglalok</button>
        )}
      </div>
    </div>
  )
}

function BookingDialog({ slot, user, onClose, onDone }) {
  const [form, setForm] = useState({ name: user.displayName || '', phone: '', note: '', terms: false })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  useEffect(() => {
    loadProfile(user.uid)
      .then((p) => p && setForm((f) => ({ ...f, name: f.name || p.name || '', phone: f.phone || p.phone || '' })))
      .catch(() => {})
  }, [user.uid])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (form.phone.replace(/\D/g, '').length < 6) return setErr('Kérlek, adj meg egy telefonszámot, hogy elérjelek, ha változik az óra.')
    setBusy(true)
    try {
      await bookSlot(slot.id, user, form)
      onDone(`Sikeres foglalás: ${slot.title}, ${dayOf(slot.start)} ${timeOf(slot.start)}. Várlak!`)
    } catch (e2) {
      console.error(e2)
      setErr(e2 instanceof BookingError ? e2.message : 'A foglalás nem sikerült. Lehet, hogy közben betelt – frissítsd az oldalt, és próbáld újra!')
      setBusy(false)
    }
  }

  return (
    <motion.div className="bk-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.form
        className="bk-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bk-dialog-title"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <button type="button" className="bk-close" aria-label="Bezárás" onClick={onClose}><X /></button>
        <h3 id="bk-dialog-title">Foglalás</h3>
        <div className="bk-dialog-slot">
          <strong>{slot.title}</strong>
          <span>{dayOf(slot.start)}, {timeOf(slot.start)}–{timeOf(slot.end)}</span>
          {slot.location && <span><MapPin size={14} /> {slot.location}</span>}
        </div>
        <label className="field">
          <input required maxLength={100} value={form.name} onChange={set('name')} placeholder=" " />
          <span>Név</span>
        </label>
        <label className="field">
          <input required type="tel" maxLength={30} value={form.phone} onChange={set('phone')} placeholder=" " />
          <span>Telefonszám</span>
        </label>
        <label className="field">
          <textarea rows={2} maxLength={500} value={form.note} onChange={set('note')} placeholder=" " />
          <span>Megjegyzés (nem kötelező)</span>
        </label>
        <p className="bk-muted-sm">
          Bejelentkezve: {user.email}. Fizetés személyesen vagy átutalással.
        </p>
        <label className="check">
          <input type="checkbox" required checked={form.terms} onChange={set('terms')} />
          <span>
            Elfogadom az <Link to="/aszf" target="_blank">ÁSZF-et</Link> és az{' '}
            <Link to="/adatkezeles" target="_blank">Adatkezelési tájékoztatót</Link>.
          </span>
        </label>
        {err && <p className="bk-error">{err}</p>}
        <NeonButton type="submit" size="lg" disabled={busy}>
          {busy ? 'Foglalás…' : 'Foglalás véglegesítése'}
        </NeonButton>
      </motion.form>
    </motion.div>
  )
}
