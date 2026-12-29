import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, CalendarPlus, CalendarDays, ListChecks, Eye, EyeOff, Trash2, Pencil, Users, UserPlus,
  LogIn, LogOut, Download, Check, X, Ban, Contact, BarChart3, Send, Ticket, Undo2, BellRing, Search, Plus,
} from 'lucide-react'
import Page from '../components/Page'
import NeonButton from '../components/NeonButton'
import { useAuth } from '../lib/auth'
import {
  KINDS, SCOPES, PAYMENTS, STATUS, PRESETS, PASS_TYPES, watchSlots, watchBookings, watchWaitlist, watchAllPasses, watchUsers,
  watchNotes, saveNote, bookingsForEmail, createSlots, setPublished, updateSlot, deleteSlot, adminCancelSlot, adminAddBooking,
  adminBookingAction, adminPaymentReminder, adminSendMessage, setPaid, createPass, updatePass, passScopeOf, minOf, isActive,
  passLeft, jokersLeft, passValid, startOfWeek, addDays, dayKey, dayShortOf, dayOf, timeOf, dateTimeOf, dateOf, ft,
  watchLeads, watchCoupons, setCouponRedeemed, voucherStartNote,
} from '../lib/booking'

const TABS = [
  { v: 'week', l: 'Heti naptár', icon: CalendarDays },
  { v: 'new', l: 'Új idősáv / órarend', icon: CalendarPlus },
  { v: 'bookings', l: 'Foglalások', icon: ListChecks },
  { v: 'clients', l: 'Vendégek & bérletek', icon: Contact },
  { v: 'reports', l: 'Kimutatás', icon: BarChart3 },
  { v: 'message', l: 'Üzenet', icon: Send },
  { v: 'leads', l: 'Érdeklődők & kuponok', icon: Ticket },
]

const errAlert = (e) => alert(`Hiba: ${e.message}`)
const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function Shell({ children }) {
  return (
    <Page>
      <section className="section adm-page">
        <div className="container">{children}</div>
      </section>
    </Page>
  )
}

export default function Admin() {
  const { user, isAdmin, ready, login, logout } = useAuth()

  if (!ready) return <Shell><p className="adm-muted">Betöltés…</p></Shell>
  if (!user) {
    return (
      <Shell>
        <div className="adm-gate">
          <h1 className="adm-h1">Admin</h1>
          <p>Az admin felülethez jelentkezz be.</p>
          <NeonButton onClick={() => login()}><LogIn size={16} /> Belépés</NeonButton>
        </div>
      </Shell>
    )
  }
  if (!isAdmin) {
    return (
      <Shell>
        <div className="adm-gate">
          <h1 className="adm-h1">Admin</h1>
          <p>Ez az oldal csak az oldal tulajdonosának érhető el. Bejelentkezve: {user.email}</p>
          <div className="adm-row">
            <NeonButton to="/foglalas">Foglalás</NeonButton>
            <NeonButton variant="ghost" onClick={logout}><LogOut size={16} /> Kijelentkezés</NeonButton>
          </div>
        </div>
      </Shell>
    )
  }
  return <AdminPanel />
}

function AdminPanel() {
  const [tab, setTab] = useState('week')
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()))
  const [passes, setPasses] = useState([])
  const [users, setUsers] = useState([])

  useEffect(() => watchAllPasses(setPasses, (e) => console.error(e)), [])
  useEffect(() => watchUsers(setUsers, (e) => console.error(e)), [])

  return (
    <Shell>
      <div className="adm-head">
        <h1 className="adm-h1">Admin</h1>
        <Link to="/foglalas" className="adm-link">Nyilvános foglalási oldal →</Link>
      </div>
      <div className="adm-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.v} role="tab" aria-selected={tab === t.v} className={tab === t.v ? 'active' : ''} onClick={() => setTab(t.v)}>
            <t.icon size={17} /> {t.l}
          </button>
        ))}
      </div>
      {tab === 'week' && <WeekView weekStart={weekStart} setWeekStart={setWeekStart} passes={passes} />}
      {tab === 'new' && (
        <NewSlots
          onCreated={(firstStart) => {
            setWeekStart(startOfWeek(firstStart))
            setTab('week')
          }}
        />
      )}
      {tab === 'bookings' && <BookingList />}
      {tab === 'clients' && <Clients passes={passes} users={users} />}
      {tab === 'reports' && <Reports passes={passes} />}
      {tab === 'message' && <Message />}
      {tab === 'leads' && <Leads />}
    </Shell>
  )
}

// ---------------------------------------------------------------- Heti naptár

function WeekView({ weekStart, setWeekStart, passes }) {
  const weekEnd = useMemo(() => addDays(weekStart, 7), [weekStart])
  const [slots, setSlots] = useState(null)
  const [bookings, setBookings] = useState([])
  const [waitlist, setWaitlist] = useState([])
  const [err, setErr] = useState('')

  useEffect(() => {
    setSlots(null)
    return watchSlots(weekStart, weekEnd, setSlots, (e) => {
      console.error(e)
      setErr('Nem sikerült betölteni az idősávokat.')
      setSlots([])
    })
  }, [weekStart, weekEnd])
  useEffect(() => watchBookings(weekStart, weekEnd, setBookings, (e) => console.error(e)), [weekStart, weekEnd])
  useEffect(() => watchWaitlist(setWaitlist, (e) => console.error(e)), [])

  const bySlot = useMemo(() => {
    const m = new Map()
    bookings.forEach((b) => m.set(b.slotId, [...(m.get(b.slotId) || []), b]))
    return m
  }, [bookings])
  const waitBySlot = useMemo(() => {
    const m = new Map()
    waitlist.forEach((w) => m.set(w.slotId, [...(m.get(w.slotId) || []), w]))
    return m
  }, [waitlist])

  const now = new Date()
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const drafts = (slots || []).filter((s) => !s.published && s.start > now && s.status !== 'cancelled')
  const totalBooked = bookings.filter(isActive).length

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-weeknav">
          <button aria-label="Előző hét" onClick={() => setWeekStart(addDays(weekStart, -7))}><ChevronLeft /></button>
          <strong>{dayShortOf(weekStart)} – {dayShortOf(addDays(weekStart, 6))}</strong>
          <button aria-label="Következő hét" onClick={() => setWeekStart(addDays(weekStart, 7))}><ChevronRight /></button>
          <button className="adm-chip" onClick={() => setWeekStart(startOfWeek(new Date()))}>Ma</button>
        </div>
        <div className="adm-row">
          <span className="adm-muted">{(slots || []).length} idősáv · {totalBooked} foglalás</span>
          {drafts.length > 0 && (
            <button className="adm-btn primary" onClick={() => setPublished(drafts.map((s) => s.id), true).catch(errAlert)}>
              <Eye size={16} /> {drafts.length} vázlat publikálása
            </button>
          )}
        </div>
      </div>
      {err && <p className="bk-error">{err}</p>}
      {slots === null ? (
        <p className="adm-muted">Betöltés…</p>
      ) : (
        <div className="adm-week">
          {days.map((d) => {
            const k = dayKey(d)
            const list = slots.filter((s) => dayKey(s.start) === k)
            return (
              <div key={k} className={`adm-day ${dayKey(now) === k ? 'today' : ''}`}>
                <h3>{dayShortOf(d)}</h3>
                {list.length === 0 ? (
                  <p className="adm-muted adm-none">—</p>
                ) : (
                  list.map((s) => (
                    <SlotRow key={s.id} slot={s} bookings={bySlot.get(s.id) || []} waiting={waitBySlot.get(s.id) || []} passes={passes} />
                  ))
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SlotRow({ slot, bookings, waiting, passes }) {
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const past = slot.start < new Date()
  const cancelled = slot.status === 'cancelled'
  const active = bookings.filter(isActive)
  const full = (slot.booked || 0) >= slot.capacity
  const min = minOf(slot)

  const remove = async () => {
    if (active.length) return alert('Ezen az órán aktív foglalások vannak. Használd az „Óra lemondása” gombot – így mindenki értesítést kap, és a bérletalkalmakat visszakapják.')
    if (confirm('Biztosan törlöd ezt az idősávot?')) await deleteSlot(slot.id).catch(errAlert)
  }
  const cancelClass = async () => {
    const reason = prompt(
      `Az óra lemondása: ${active.length} résztvevő e-mailt kap, a bérletalkalmakat visszakapják.\n\nIndoklás a résztvevőknek (nem kötelező):`,
      '',
    )
    if (reason === null) return
    await adminCancelSlot(slot.id, reason.trim() || 'Sajnos az óra elmarad.').catch(errAlert)
  }

  return (
    <div className={`adm-slot ${slot.published ? 'pub' : 'draft'} ${past ? 'past' : ''} ${cancelled ? 'cancelled' : ''}`}>
      <div className="adm-slot-main">
        <span className="adm-slot-time">{timeOf(slot.start)}–{timeOf(slot.end)}</span>
        <span className="adm-slot-title">
          <strong>{slot.title}</strong>
          <small>
            {KINDS[slot.kind]} · {SCOPES[passScopeOf(slot)]}
            {min > 0 ? ` · min. ${min} fő` : ''}
            {slot.location ? ` · ${slot.location}` : ''}
          </small>
        </span>
        <button className={`adm-count ${full ? 'full' : ''}`} onClick={() => setOpen((o) => !o)} title="Résztvevők">
          <Users size={14} /> {slot.booked || 0}/{slot.capacity}
          {waiting.length > 0 && <span className="adm-wait">+{waiting.length} várólista</span>}
        </button>
        {cancelled ? (
          <span className="adm-badge cancelled">Elmarad</span>
        ) : (
          <span className={`adm-badge ${slot.published ? 'pub' : 'draft'}`}>{slot.published ? 'Publikált' : 'Vázlat'}</span>
        )}
      </div>
      <div className="adm-slot-actions">
        {!cancelled && (
          <button onClick={() => setPublished([slot.id], !slot.published).catch(errAlert)}>
            {slot.published ? <EyeOff size={16} /> : <Eye size={16} />}
            <span>{slot.published ? 'Elrejt' : 'Publikál'}</span>
          </button>
        )}
        <button onClick={() => setEdit((e) => !e)}><Pencil size={16} /><span>Szerkeszt</span></button>
        <button onClick={() => setOpen((o) => !o)}><Users size={16} /><span>Résztvevők</span></button>
        {!cancelled && !past && (
          <button className="danger" onClick={cancelClass}><Ban size={16} /><span>Óra lemondása</span></button>
        )}
        <button className="danger" onClick={remove}><Trash2 size={16} /><span>Töröl</span></button>
      </div>
      {edit && <EditSlot slot={slot} onClose={() => setEdit(false)} />}
      {open && <Attendees slot={slot} bookings={bookings} waiting={waiting} passes={passes} />}
    </div>
  )
}

function EditSlot({ slot, onClose }) {
  const [f, setF] = useState({
    title: slot.title, capacity: slot.capacity, min: minOf(slot), location: slot.location || '', note: slot.note || '', passScope: passScopeOf(slot),
  })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault()
    await updateSlot(slot.id, {
      title: f.title.trim(),
      capacity: Math.max(1, Number(f.capacity) || 1),
      minParticipants: Math.max(0, Number(f.min) || 0),
      location: f.location.trim(),
      note: f.note.trim(),
      passScope: f.passScope,
    })
      .then(onClose)
      .catch(errAlert)
  }
  return (
    <form className="adm-inline-form" onSubmit={save}>
      <input value={f.title} onChange={set('title')} placeholder="Megnevezés" required />
      <label className="adm-mini">Létszám<input type="number" min={1} max={200} value={f.capacity} onChange={set('capacity')} /></label>
      <label className="adm-mini">Min. fő<input type="number" min={0} max={200} value={f.min} onChange={set('min')} /></label>
      <select value={f.passScope} onChange={set('passScope')}>
        {Object.entries(SCOPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <input value={f.location} onChange={set('location')} placeholder="Helyszín" />
      <input value={f.note} onChange={set('note')} placeholder="Megjegyzés a látogatóknak" />
      <button className="adm-btn primary" type="submit"><Check size={16} /> Mentés</button>
      <button className="adm-btn" type="button" onClick={onClose}><X size={16} /></button>
    </form>
  )
}

function PayBadge({ b }) {
  if (b.payment === 'pass') return <small className="adm-tag pass">Bérlet</small>
  if (b.payment === 'free') return <small className="adm-tag">Ingyenes</small>
  return <small className={`adm-tag ${b.paid ? 'paid' : 'unpaid'}`}>{b.paid ? 'Fizetve' : 'Helyszínen – nincs fizetve'}</small>
}

function BookingActions({ b, compact = false }) {
  const act = async (action, text) => {
    if (confirm(text)) await adminBookingAction(b.id, action).catch(errAlert)
  }
  const status = b.status || 'active'
  return (
    <span className="adm-actions">
      {b.payment === 'onsite' && status === 'active' && (
        <button className="adm-icon-btn" title={b.paid ? 'Fizetés visszavonása' : 'Fizetve'} onClick={() => setPaid(b.id, !b.paid).catch(errAlert)}>
          {b.paid ? <Undo2 size={15} /> : <Check size={15} />}
          {!compact && <span>{b.paid ? 'Nincs fizetve' : 'Fizetve'}</span>}
        </button>
      )}
      {b.payment === 'onsite' && !b.paid && b.email && status === 'active' && b.slotStart < new Date() && (
        <button className="adm-icon-btn" title="Fizetési emlékeztető e-mail" onClick={() => confirm(`Fizetési emlékeztetőt küldesz ${b.name} részére?`) && adminPaymentReminder(b.id).then(() => alert('Elküldve.'), errAlert)}>
          <BellRing size={15} />
        </button>
      )}
      {status === 'active' && (
        <>
          {b.payment === 'pass' && (
            <button className="adm-icon-btn" title="Lemondás, bérletalkalom vissza" onClick={() => act('cancel-refund', `${b.name} foglalását lemondod, és visszaadod a bérletalkalmat?`)}>
              <Undo2 size={15} />
            </button>
          )}
          <button
            className="adm-icon-btn danger"
            title={b.payment === 'pass' ? 'Lemondás (az alkalom elvész)' : 'Foglalás lemondása'}
            onClick={() => act('cancel', b.payment === 'pass' ? `${b.name} foglalását lemondod úgy, hogy az alkalom ELVÉSZ?` : `${b.name} foglalását lemondod?`)}
          >
            <Trash2 size={15} />
          </button>
        </>
      )}
      {status === 'late-cancelled' && b.payment === 'pass' && !b.refunded && (
        <button className="adm-icon-btn" title="Alkalom visszaadása (pl. orvosi igazolás)" onClick={() => act('refund', `Visszaadod ${b.name} elveszett alkalmát?`)}>
          <Undo2 size={15} />{!compact && <span>Alkalom vissza</span>}
        </button>
      )}
    </span>
  )
}

function Attendees({ slot, bookings, waiting, passes }) {
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: '', phone: '', email: '', note: '', passId: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const active = bookings.filter(isActive)
  const inactive = bookings.filter((b) => !isActive(b))
  const scope = passScopeOf(slot)
  const passOptions = passes.filter((p) => passValid(p) && p.scope === scope)
  const matching = f.email
    ? passOptions.filter((p) => p.email.includes(f.email.trim().toLowerCase()))
    : f.name
      ? passOptions.filter((p) => (p.holderName || '').toLowerCase().includes(f.name.trim().toLowerCase()))
      : passOptions

  const add = async (e) => {
    e.preventDefault()
    if ((slot.booked || 0) >= slot.capacity && !confirm('Az óra betelt. Mégis felveszed (létszám fölé)?')) return
    await adminAddBooking(slot, f)
      .then(() => {
        setF({ name: '', phone: '', email: '', note: '', passId: '' })
        setAdding(false)
      })
      .catch(errAlert)
  }
  const pickPassHolder = (id) => {
    const p = passes.find((x) => x.id === id)
    setF((x) => ({ ...x, passId: id, email: p ? p.email : x.email, name: x.name || p?.holderName || '' }))
  }

  return (
    <div className="adm-attendees">
      {active.length === 0 ? (
        <p className="adm-muted">Nincs aktív foglalás.</p>
      ) : (
        <ul>
          {active.map((b) => (
            <li key={b.id}>
              <span>
                <strong>{b.name}</strong> <PayBadge b={b} />
                {b.manual && <small className="adm-tag">kézi</small>}
                <small>{[b.phone, b.email].filter(Boolean).join(' · ')}</small>
                {b.passName && <small>Bérlet: {b.passName}</small>}
                {b.note && <small className="adm-note">„{b.note}”</small>}
              </span>
              <small className="adm-muted">Foglalva: {b.createdAt ? dateTimeOf(b.createdAt) : '…'}</small>
              <BookingActions b={b} />
            </li>
          ))}
        </ul>
      )}
      {inactive.length > 0 && (
        <details className="adm-details">
          <summary>Lemondott foglalások ({inactive.length})</summary>
          <ul>
            {inactive.map((b) => (
              <li key={b.id} className="inactive">
                <span>
                  <strong>{b.name}</strong> <small className={`adm-tag ${b.status === 'late-cancelled' ? 'unpaid' : ''}`}>{STATUS[b.status]}</small>
                  {b.jokerUsed && <small className="adm-tag pass">Joker</small>}
                  {b.refunded && <small className="adm-tag">alkalom vissza</small>}
                  <small>{[b.phone, b.email].filter(Boolean).join(' · ')}</small>
                </span>
                <small className="adm-muted">Lemondva: {b.cancelledAt ? dateTimeOf(b.cancelledAt) : '–'}</small>
                <BookingActions b={b} />
              </li>
            ))}
          </ul>
        </details>
      )}
      {waiting.length > 0 && (
        <p className="adm-muted">Várólista: {waiting.map((w) => w.name || w.email).join(', ')}</p>
      )}
      {adding ? (
        <form className="adm-inline-form" onSubmit={add}>
          <input value={f.name} onChange={set('name')} placeholder="Név" required />
          <input value={f.phone} onChange={set('phone')} placeholder="Telefon" />
          <input type="email" value={f.email} onChange={set('email')} placeholder="E-mail (visszaigazoláshoz)" />
          <input value={f.note} onChange={set('note')} placeholder="Megjegyzés" />
          {scope !== 'none' && (
            <select value={f.passId} onChange={(e) => pickPassHolder(e.target.value)}>
              <option value="">Fizetés a helyszínen (nem bérletből)</option>
              {matching.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.holderName || p.email} – {p.name} (még {passLeft(p)})
                </option>
              ))}
            </select>
          )}
          <button className="adm-btn primary" type="submit"><Check size={16} /> Hozzáad</button>
          <button className="adm-btn" type="button" onClick={() => setAdding(false)}><X size={16} /></button>
        </form>
      ) : (
        slot.status !== 'cancelled' && (
          <button className="adm-btn" onClick={() => setAdding(true)}><UserPlus size={16} /> Résztvevő felvétele kézzel</button>
        )
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Új idősáv / órarend

const WEEKDAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V']
const parseTimes = (s) =>
  s
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((t) => {
      const m = t.match(/^(\d{1,2})[:.](\d{2})$/)
      if (!m) return null
      const h = Number(m[1])
      const min = Number(m[2])
      return h < 24 && min < 60 ? [h, min] : null
    })

function NewSlots({ onCreated }) {
  const [f, setF] = useState(() => {
    const p = PRESETS[0]
    return {
      title: p.title, kind: p.kind, passScope: p.passScope, capacity: p.capacity, min: p.min, duration: p.duration, location: '', note: '',
      date: todayStr(), times: '18:00', repeat: true, weekdays: [(new Date().getDay() + 6) % 7], weeks: 8, published: true,
    }
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const applyPreset = (p) =>
    setF({ ...f, title: p.title, kind: p.kind, passScope: p.passScope, capacity: p.capacity, min: p.min, duration: p.duration })
  const toggleDay = (i) =>
    setF({ ...f, weekdays: f.weekdays.includes(i) ? f.weekdays.filter((x) => x !== i) : [...f.weekdays, i].sort() })

  const times = parseTimes(f.times)
  const badTime = times.some((t) => !t) || times.length === 0

  const list = useMemo(() => {
    if (badTime || !f.date) return []
    const first = parseDate(f.date)
    let dates = [first]
    if (f.repeat) {
      const base = startOfWeek(first)
      dates = []
      for (let w = 0; w < Math.min(Number(f.weeks) || 1, 52); w++) {
        for (const wd of f.weekdays) {
          const d = addDays(base, w * 7 + wd)
          if (d >= first) dates.push(d)
        }
      }
    }
    const now = new Date()
    const dur = Math.max(5, Number(f.duration) || 60)
    const out = []
    for (const d of dates) {
      for (const [h, m] of times) {
        const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
        if (start <= now) continue
        out.push({ start, end: new Date(start.getTime() + dur * 60000) })
      }
    }
    return out.sort((a, b) => a.start - b.start)
  }, [f.date, f.repeat, f.weeks, f.weekdays, f.duration, times, badTime])

  const submit = async (e) => {
    e.preventDefault()
    if (!list.length) return
    setBusy(true)
    setMsg('')
    try {
      const series = f.repeat ? `s${Date.now().toString(36)}` : null
      await createSlots(
        list.map((x) => ({
          ...x, title: f.title, kind: f.kind, passScope: f.passScope, capacity: Math.max(1, Number(f.capacity) || 1),
          minParticipants: Math.max(0, Number(f.min) || 0), location: f.location, note: f.note, published: f.published, series,
        })),
      )
      onCreated(list[0].start)
    } catch (er) {
      setMsg(`Hiba: ${er.message}`)
      setBusy(false)
    }
  }

  return (
    <form className="adm-form" onSubmit={submit}>
      <div className="adm-presets">
        {PRESETS.map((p) => (
          <button type="button" key={p.title} className={`adm-chip ${f.title === p.title ? 'active' : ''}`} onClick={() => applyPreset(p)}>
            {p.title}
          </button>
        ))}
      </div>

      <div className="adm-grid">
        <label className="field"><input required value={f.title} onChange={set('title')} placeholder=" " /><span>Megnevezés</span></label>
        <label className="field select">
          <select value={f.kind} onChange={set('kind')}>
            {Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <span>Típus</span>
        </label>
        <label className="field"><input type="number" min={1} max={200} required value={f.capacity} onChange={set('capacity')} placeholder=" " /><span>Létszám (fő)</span></label>
        <label className="field">
          <input type="number" min={0} max={200} value={f.min} onChange={set('min')} placeholder=" " />
          <span>Minimum létszám (alatta 3 órával előtte elmarad; 0 = nincs)</span>
        </label>
        <label className="field select">
          <select value={f.passScope} onChange={set('passScope')}>
            {Object.entries(SCOPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <span>Melyik bérletből vonja le</span>
        </label>
        <label className="field"><input type="number" min={5} max={600} step={5} required value={f.duration} onChange={set('duration')} placeholder=" " /><span>Időtartam (perc)</span></label>
        <label className="field"><input value={f.location} onChange={set('location')} placeholder=" " /><span>Helyszín</span></label>
        <label className="field"><input value={f.note} onChange={set('note')} placeholder=" " /><span>Megjegyzés a látogatóknak</span></label>
      </div>

      <div className="adm-grid">
        <label className="field"><input type="date" required value={f.date} onChange={set('date')} placeholder=" " /><span>{f.repeat ? 'Kezdő dátum' : 'Dátum'}</span></label>
        <label className="field">
          <input required value={f.times} onChange={set('times')} placeholder=" " />
          <span>Kezdés (több is: 08:00, 09:00)</span>
        </label>
      </div>
      {badTime && f.times && <p className="bk-error">Az időpontot óó:pp formában add meg, pl. 18:00 – többet vesszővel elválasztva.</p>}

      <label className="check">
        <input type="checkbox" checked={f.repeat} onChange={set('repeat')} />
        <span>Heti ismétlés (órarend)</span>
      </label>
      {f.repeat && (
        <div className="adm-repeat">
          <div className="adm-weekdays">
            {WEEKDAYS.map((d, i) => (
              <button type="button" key={d} className={`adm-chip ${f.weekdays.includes(i) ? 'active' : ''}`} onClick={() => toggleDay(i)}>
                {d}
              </button>
            ))}
          </div>
          <label className="field adm-weeks">
            <input type="number" min={1} max={52} value={f.weeks} onChange={set('weeks')} placeholder=" " />
            <span>Hány hétre</span>
          </label>
        </div>
      )}

      <label className="check">
        <input type="checkbox" checked={f.published} onChange={set('published')} />
        <span>Azonnal publikálva (látogatók láthatják és foglalhatnak). Kikapcsolva vázlatként mentődik.</span>
      </label>

      <div className="adm-preview">
        <strong>{list.length} idősáv jön létre</strong>
        {list.length > 0 && (
          <ul>
            {list.slice(0, 8).map((x) => (
              <li key={x.start.toISOString()}>{dayOf(x.start)}, {timeOf(x.start)}–{timeOf(x.end)}</li>
            ))}
            {list.length > 8 && <li>… és még {list.length - 8}</li>}
          </ul>
        )}
      </div>
      {msg && <p className="bk-error">{msg}</p>}
      <NeonButton type="submit" disabled={busy || !list.length}>{busy ? 'Mentés…' : 'Idősávok létrehozása'}</NeonButton>
    </form>
  )
}

// ---------------------------------------------------------------- Foglalások listája

function csvDownload(name, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const blob = new Blob(['﻿' + rows.map((l) => l.map(esc).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

function BookingList() {
  const range = useMemo(() => {
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return { from: addDays(t, -30), to: addDays(t, 120) }
  }, [])
  const [items, setItems] = useState(null)
  const [q, setQ] = useState('')
  const [showPast, setShowPast] = useState(false)
  const [showCancelled, setShowCancelled] = useState(false)

  useEffect(() => watchBookings(range.from, range.to, setItems, (e) => {
    console.error(e)
    setItems([])
  }), [range])

  const now = new Date()
  const needle = q.trim().toLowerCase()
  const rows = (items || [])
    .filter((b) => showPast || b.slotStart >= now)
    .filter((b) => showCancelled || isActive(b))
    .filter((b) => !needle || [b.name, b.email, b.phone, b.slotTitle].some((v) => (v || '').toLowerCase().includes(needle)))

  const exportCsv = () =>
    csvDownload(`foglalasok-${todayStr()}.csv`, [
      ['Óra időpontja', 'Óra', 'Név', 'Telefon', 'E-mail', 'Állapot', 'Fizetés', 'Fizetve', 'Bérlet', 'Megjegyzés', 'Foglalva'],
      ...rows.map((b) => [
        dateTimeOf(b.slotStart), b.slotTitle, b.name, b.phone, b.email, STATUS[b.status || 'active'], PAYMENTS[b.payment] || '',
        b.payment === 'onsite' ? (b.paid ? 'igen' : 'nem') : '', b.passName || '', b.note, b.createdAt ? dateTimeOf(b.createdAt) : '',
      ]),
    ])

  return (
    <div>
      <div className="adm-toolbar">
        <input className="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés név, e-mail, telefon, óra szerint…" />
        <div className="adm-row">
          <label className="check"><input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /><span>Elmúlt 30 nap is</span></label>
          <label className="check"><input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} /><span>Lemondottak is</span></label>
          <button className="adm-btn" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> Excel (CSV)</button>
        </div>
      </div>
      {items === null ? (
        <p className="adm-muted">Betöltés…</p>
      ) : rows.length === 0 ? (
        <p className="adm-muted">Nincs foglalás.</p>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th>Óra</th><th>Név</th><th>Elérhetőség</th><th>Fizetés</th><th>Foglalva</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className={b.slotStart < now || !isActive(b) ? 'past' : ''}>
                  <td data-label="Óra"><strong>{dateTimeOf(b.slotStart)}</strong><br /><small>{b.slotTitle}</small></td>
                  <td data-label="Név">
                    {b.name}
                    {b.manual && <small className="adm-tag">kézi</small>}
                    {!isActive(b) && <small className="adm-tag unpaid">{STATUS[b.status]}</small>}
                    {b.note && <><br /><small className="adm-note">„{b.note}”</small></>}
                  </td>
                  <td data-label="Elérhetőség">
                    {b.phone && <a href={`tel:${b.phone.replace(/\s/g, '')}`}>{b.phone}</a>}
                    {b.phone && b.email && <br />}
                    {b.email && <a href={`mailto:${b.email}`}>{b.email}</a>}
                  </td>
                  <td data-label="Fizetés"><PayBadge b={b} />{b.passName && <><br /><small>{b.passName}</small></>}</td>
                  <td data-label="Foglalva">{b.createdAt ? dateTimeOf(b.createdAt) : '…'}</td>
                  <td><BookingActions b={b} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Érdeklődők & kuponok

const LEAD_TYPES = { contact: 'Kapcsolat űrlap', subscribe: 'Feliratkozás' }

function Leads() {
  const [leads, setLeads] = useState(null)
  const [coupons, setCoupons] = useState(null)
  const [q, setQ] = useState('')

  useEffect(() => watchLeads(setLeads, (e) => { console.error(e); setLeads([]) }), [])
  useEffect(() => watchCoupons(setCoupons, (e) => { console.error(e); setCoupons([]) }), [])

  const now = new Date()
  const needle = q.trim().toLowerCase()
  const match = (...vals) => !needle || vals.some((v) => (v || '').toLowerCase().includes(needle))
  const cList = (coupons || []).filter((c) => match(c.code, c.name, c.email))
  const lList = (leads || []).filter((l) => match(l.name, l.email, l.phone, l.pkg, l.message, l.couponCode))
  const redeemed = (coupons || []).filter((c) => c.redeemed).length

  const exportCsv = () =>
    csvDownload(`erdeklodok-${todayStr()}.csv`, [
      ['Beérkezett', 'Típus', 'Név', 'E-mail', 'Telefon', 'Csomag', 'Üzenet', 'Hírlevél', 'Kupon'],
      ...lList.map((l) => [
        l.createdAt ? dateTimeOf(l.createdAt) : '', LEAD_TYPES[l.type] || l.type, l.name, l.email, l.phone, l.pkg, l.message,
        l.type === 'subscribe' ? (l.news ? 'igen' : 'nem') : '', l.couponCode || '',
      ]),
    ])

  return (
    <div>
      <div className="adm-toolbar">
        <input className="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés név, e-mail, kuponkód szerint…" />
        <div className="adm-row">
          <button className="adm-btn" onClick={exportCsv} disabled={!lList.length}><Download size={16} /> Excel (CSV)</button>
        </div>
      </div>

      <h2 className="adm-h2">Kuponok</h2>
      <p className="adm-muted">
        Kiadva: <strong>{coupons?.length ?? '…'}</strong> · Beváltva: <strong>{redeemed}</strong>
        {coupons?.length ? ` (${Math.round((redeemed / coupons.length) * 100)}%)` : ''}
        {' '}· Beváltáskor keresd meg a kódot, és pipáld be.
      </p>
      {coupons === null ? (
        <p className="adm-muted">Betöltés…</p>
      ) : cList.length === 0 ? (
        <p className="adm-muted">Még nincs kiadott kupon.</p>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Kód</th><th>Név</th><th>E-mail</th><th>Kiadva</th><th>Érvényes</th><th>Beváltva</th></tr></thead>
            <tbody>
              {cList.map((c) => {
                const expired = c.validUntil && c.validUntil < now
                return (
                  <tr key={c.id} className={c.redeemed || expired ? 'past' : ''}>
                    <td data-label="Kód"><strong>{c.code}</strong></td>
                    <td data-label="Név">{c.name}</td>
                    <td data-label="E-mail"><a href={`mailto:${c.email}`}>{c.email}</a></td>
                    <td data-label="Kiadva">{c.issuedAt ? dateOf(c.issuedAt) : ''}</td>
                    <td data-label="Érvényes">
                      {c.validUntil ? dateOf(c.validUntil) : ''}
                      {expired && !c.redeemed && <small className="adm-tag unpaid">lejárt</small>}
                    </td>
                    <td data-label="Beváltva">
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={!!c.redeemed}
                          onChange={(e) => setCouponRedeemed(c.id, e.target.checked).catch(errAlert)}
                        />
                        <span>{c.redeemed ? (c.redeemedAt ? dateOf(c.redeemedAt) : 'igen') : 'nem'}</span>
                      </label>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="adm-h2">Beérkezett űrlapok</h2>
      <p className="adm-muted">Minden üzenet e-mailben is megérkezik az info@honiedzo.hu címre; itt biztonsági másolatként is megvan.</p>
      {leads === null ? (
        <p className="adm-muted">Betöltés…</p>
      ) : lList.length === 0 ? (
        <p className="adm-muted">Még nem érkezett űrlap.</p>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Beérkezett</th><th>Név</th><th>Elérhetőség</th><th>Tartalom</th></tr></thead>
            <tbody>
              {lList.map((l) => (
                <tr key={l.id}>
                  <td data-label="Beérkezett">
                    <strong>{l.createdAt ? dateTimeOf(l.createdAt) : '…'}</strong><br /><small>{LEAD_TYPES[l.type] || l.type}</small>
                  </td>
                  <td data-label="Név">
                    {l.name}
                    {l.couponCode && <small className="adm-tag">{l.couponCode}</small>}
                    {l.mailError && <small className="adm-tag unpaid">e-mail hiba</small>}
                  </td>
                  <td data-label="Elérhetőség">
                    {l.phone && <><a href={`tel:${l.phone.replace(/\s/g, '')}`}>{l.phone}</a><br /></>}
                    <a href={`mailto:${l.email}`}>{l.email}</a>
                  </td>
                  <td data-label="Tartalom">
                    {l.pkg && <strong>{l.pkg}</strong>}
                    {l.message && <><br /><small className="adm-note">„{l.message}”</small></>}
                    {l.type === 'subscribe' && <small>Hírlevél: {l.news ? 'igen' : 'nem'}</small>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Vendégek & bérletek

function Clients({ passes, users }) {
  const [notes, setNotes] = useState({})
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  const [newPassFor, setNewPassFor] = useState(null)

  useEffect(() => watchNotes(setNotes, (e) => console.error(e)), [])

  const clients = useMemo(() => {
    const m = new Map()
    for (const u of users) {
      if (!u.email) continue
      const e = u.email.toLowerCase()
      m.set(e, { email: e, name: u.name || '', phone: u.phone || '', registered: true })
    }
    for (const p of passes) {
      const c = m.get(p.email) || { email: p.email, name: p.holderName || '', phone: '', registered: false }
      if (!c.name && p.holderName) c.name = p.holderName
      m.set(p.email, c)
    }
    return [...m.values()]
      .map((c) => ({ ...c, passes: passes.filter((p) => p.email === c.email) }))
      .sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email, 'hu'))
  }, [users, passes])

  const needle = q.trim().toLowerCase()
  const list = clients.filter((c) => !needle || [c.name, c.email, c.phone].some((v) => (v || '').toLowerCase().includes(needle)))
  const selected = sel && clients.find((c) => c.email === sel)

  return (
    <div className="adm-clients">
      <div className="adm-toolbar">
        <div className="adm-searchbox">
          <Search size={16} />
          <input className="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Vendég keresése…" />
        </div>
        <div className="adm-row">
          <span className="adm-muted">{clients.length} vendég · {passes.filter(passValid).length} érvényes bérlet</span>
          <button className="adm-btn primary" onClick={() => setNewPassFor({ email: '', name: '' })}><Plus size={16} /> Bérlet rögzítése</button>
        </div>
      </div>

      {newPassFor && <NewPass initial={newPassFor} onClose={() => setNewPassFor(null)} />}

      <div className="adm-client-grid">
        <ul className="adm-client-list">
          {list.length === 0 && <li className="adm-muted">Nincs találat.</li>}
          {list.map((c) => {
            const valid = c.passes.filter(passValid)
            return (
              <li key={c.email}>
                <button className={sel === c.email ? 'active' : ''} onClick={() => setSel(c.email)}>
                  <strong>{c.name || c.email}</strong>
                  <small>{c.email}{!c.registered && ' · nincs fiókja'}</small>
                  {valid.length > 0 && (
                    <small className="adm-tag pass"><Ticket size={11} /> {valid.map((p) => `${passLeft(p)} alk.`).join(', ')}</small>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="adm-client-detail">
          {selected ? (
            <ClientDetail client={selected} note={notes[selected.email] || ''} onNewPass={() => setNewPassFor({ email: selected.email, name: selected.name })} />
          ) : (
            <p className="adm-muted">Válassz egy vendéget a listából.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function ClientDetail({ client, note, onNewPass }) {
  const [history, setHistory] = useState(null)
  const [text, setText] = useState(note)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setText(note)
  }, [note, client.email])
  useEffect(() => {
    setHistory(null)
    bookingsForEmail(client.email).then(setHistory, (e) => {
      console.error(e)
      setHistory([])
    })
  }, [client.email])

  const visits = (history || []).filter((b) => isActive(b) && b.slotStart < new Date()).length
  const late = (history || []).filter((b) => b.status === 'late-cancelled').length
  const unpaid = (history || []).filter((b) => isActive(b) && b.payment === 'onsite' && !b.paid && b.slotStart < new Date())

  return (
    <div className="adm-card">
      <h3>{client.name || client.email}</h3>
      <p className="adm-muted">
        <a href={`mailto:${client.email}`}>{client.email}</a>
        {client.phone && <> · <a href={`tel:${client.phone.replace(/\s/g, '')}`}>{client.phone}</a></>}
      </p>
      <div className="adm-stats mini">
        <div><strong>{visits}</strong><span>alkalom</span></div>
        <div><strong>{late}</strong><span>késői lemondás</span></div>
        <div><strong>{unpaid.length}</strong><span>nincs fizetve</span></div>
      </div>

      <h4>Bérletek</h4>
      {client.passes.length === 0 && <p className="adm-muted">Nincs bérlete.</p>}
      {client.passes
        .slice()
        .sort((a, b) => (b.purchasedAt || 0) - (a.purchasedAt || 0))
        .map((p) => <PassRow key={p.id} p={p} />)}
      <button className="adm-btn" onClick={onNewPass}><Plus size={16} /> Új bérlet ennek a vendégnek</button>

      <h4>Jegyzet (csak te látod)</h4>
      <textarea
        className="adm-textarea"
        rows={3}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setSaved(false)
        }}
        placeholder="Pl. sérülés, cél, preferált időpontok…"
      />
      <button className="adm-btn" onClick={() => saveNote(client.email, text).then(() => setSaved(true), errAlert)}>
        <Check size={16} /> {saved ? 'Elmentve' : 'Jegyzet mentése'}
      </button>

      <h4>Foglalások</h4>
      {history === null ? (
        <p className="adm-muted">Betöltés…</p>
      ) : history.length === 0 ? (
        <p className="adm-muted">Még nem foglalt.</p>
      ) : (
        <ul className="adm-history">
          {history.slice(0, 40).map((b) => (
            <li key={b.id} className={isActive(b) ? '' : 'inactive'}>
              <span>{dateTimeOf(b.slotStart)} · {b.slotTitle}</span>
              <span>
                {!isActive(b) && <small className="adm-tag unpaid">{STATUS[b.status]}</small>}
                <PayBadge b={b} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function PassRow({ p }) {
  const [edit, setEdit] = useState(false)
  const valid = passValid(p)
  const [f, setF] = useState(() => ({
    used: p.used, jokersUsed: p.jokersUsed || 0, expiresAt: p.expiresAt ? todayStr(p.expiresAt) : '', paid: !!p.paid, note: p.note || '',
  }))
  const save = async (e) => {
    e.preventDefault()
    const patch = {
      used: Math.max(0, Math.min(p.total, Number(f.used) || 0)),
      jokersUsed: Math.max(0, Math.min(p.jokers || 0, Number(f.jokersUsed) || 0)),
      paid: f.paid,
      note: f.note.trim(),
    }
    if (f.expiresAt) {
      const d = parseDate(f.expiresAt)
      d.setHours(23, 59, 59)
      patch.expiresAt = d
      if (!p.startedAt) patch.startedAt = new Date()
    }
    await updatePass(p.id, patch).then(() => setEdit(false), errAlert)
  }
  return (
    <div className={`adm-pass ${valid ? '' : 'inactive'}`}>
      <div className="adm-pass-main">
        <Ticket size={18} />
        <span>
          <strong>{p.name}</strong>
          <small>
            {passLeft(p)} / {p.total} alkalom maradt
            {p.jokers > 0 && ` · Joker: ${jokersLeft(p)}/${p.jokers}`}
            {' · '}
            {p.expiresAt ? `lejár: ${dateOf(p.expiresAt)}` : `kezdés legkésőbb: ${dateOf(p.mustStartBy)}`}
            {' · '}vásárolva: {dateOf(p.purchasedAt)}
            {p.price != null && ` · ${ft(p.price)}`}
            {!p.paid && ' · NINCS FIZETVE'}
            {!p.active && ' · lezárva'}
          </small>
          {p.note && <small className="adm-note">„{p.note}”</small>}
        </span>
        <span className="adm-actions">
          <button className="adm-icon-btn" title="Szerkesztés" onClick={() => setEdit((x) => !x)}><Pencil size={15} /></button>
          <button
            className="adm-icon-btn"
            title={p.active ? 'Bérlet lezárása' : 'Újra aktív'}
            onClick={() => confirm(p.active ? 'Lezárod ezt a bérletet? (Nem vonható le belőle több alkalom.)' : 'Újra aktiválod?') && updatePass(p.id, { active: !p.active }).catch(errAlert)}
          >
            {p.active ? <Ban size={15} /> : <Undo2 size={15} />}
          </button>
        </span>
      </div>
      {edit && (
        <form className="adm-inline-form" onSubmit={save}>
          <label className="adm-mini">Felhasznált<input type="number" min={0} max={p.total} value={f.used} onChange={(e) => setF({ ...f, used: e.target.value })} /></label>
          {p.jokers > 0 && (
            <label className="adm-mini">Joker felh.<input type="number" min={0} max={p.jokers} value={f.jokersUsed} onChange={(e) => setF({ ...f, jokersUsed: e.target.value })} /></label>
          )}
          <label className="adm-mini">Lejárat (hosszabbítás, szüneteltetés)<input type="date" value={f.expiresAt} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} /><span>Fizetve</span></label>
          <input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Megjegyzés" />
          <button className="adm-btn primary" type="submit"><Check size={16} /> Mentés</button>
          <button className="adm-btn" type="button" onClick={() => setEdit(false)}><X size={16} /></button>
        </form>
      )}
    </div>
  )
}

const CUSTOM_TYPE = { key: 'custom', name: '', scope: 'personal', total: 10, jokers: 0, validUnit: 'week', validN: 6, price: null }

function NewPass({ initial, onClose }) {
  // A vendég adatai és a bérlettípus külön állapotban, hogy a típus neve ne írja felül a vendég nevét.
  const [guest, setGuest] = useState({ email: initial.email || '', name: initial.name || '' })
  const [type, setType] = useState({ ...PASS_TYPES[0] })
  const [extra, setExtra] = useState({ price: PASS_TYPES[0].price, paid: true, note: '', date: todayStr(), voucher: false })
  const [busy, setBusy] = useState(false)
  const custom = type.key === 'custom'
  const setT = (k) => (e) => setType({ ...type, [k]: e.target.value })
  const setX = (k) => (e) => setExtra({ ...extra, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const pickType = (key) => {
    const t = PASS_TYPES.find((x) => x.key === key) || CUSTOM_TYPE
    setType({ ...t })
    setExtra((x) => ({ ...x, price: t.price ?? '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await createPass({
        email: guest.email,
        holderName: guest.name,
        type,
        price: extra.price,
        paid: extra.paid,
        note: extra.note,
        purchasedAt: parseDate(extra.date),
        voucher: extra.voucher,
      })
      onClose()
    } catch (er) {
      errAlert(er)
      setBusy(false)
    }
  }

  return (
    <form className="adm-card adm-newpass" onSubmit={submit}>
      <div className="adm-head">
        <h3>Bérlet rögzítése</h3>
        <button type="button" className="adm-icon-btn" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="adm-grid">
        <label className="field">
          <input required type="email" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} placeholder=" " />
          <span>A vendég e-mail-címe (ezzel lép be)</span>
        </label>
        <label className="field">
          <input required value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} placeholder=" " />
          <span>A vendég neve</span>
        </label>
        <label className="field select">
          <select value={type.key} onChange={(e) => pickType(e.target.value)}>
            {PASS_TYPES.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
            <option value="custom">Egyedi bérlet…</option>
          </select>
          <span>Bérlet típusa</span>
        </label>
        <label className="field"><input type="number" min={0} value={extra.price ?? ''} onChange={setX('price')} placeholder=" " /><span>Ár (Ft)</span></label>
        {custom && (
          <>
            <label className="field"><input required value={type.name} onChange={setT('name')} placeholder=" " /><span>Bérlet megnevezése</span></label>
            <label className="field select">
              <select value={type.scope} onChange={setT('scope')}>
                {Object.entries(SCOPES).filter(([k]) => k !== 'none').map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <span>Mire érvényes</span>
            </label>
            <label className="field"><input type="number" min={1} required value={type.total} onChange={setT('total')} placeholder=" " /><span>Alkalmak száma</span></label>
            <label className="field"><input type="number" min={0} value={type.jokers} onChange={setT('jokers')} placeholder=" " /><span>Joker alkalmak</span></label>
            <label className="field"><input type="number" min={1} required value={type.validN} onChange={setT('validN')} placeholder=" " /><span>Érvényesség</span></label>
            <label className="field select">
              <select value={type.validUnit} onChange={setT('validUnit')}>
                <option value="week">hét</option>
                <option value="month">hónap</option>
              </select>
              <span>Egység</span>
            </label>
          </>
        )}
        <label className="field"><input type="date" required value={extra.date} onChange={setX('date')} placeholder=" " /><span>Vásárlás napja</span></label>
        <label className="field"><input value={extra.note} onChange={setX('note')} placeholder=" " /><span>Megjegyzés (pl. 3 részletben fizet)</span></label>
      </div>
      {!custom && (
        <p className="adm-muted">
          {SCOPES[type.scope]} · {type.total} alkalom · érvényes {type.validN} {type.validUnit === 'month' ? 'hónapig' : 'hétig'} az első alkalomtól
          {type.jokers > 0 ? ` · ${type.jokers} Joker` : ''} · {extra.voucher ? voucherStartNote(type.scope) : '30 napon belül'} meg kell kezdeni
        </p>
      )}
      <label className="check"><input type="checkbox" checked={extra.paid} onChange={setX('paid')} /><span>Kifizetve</span></label>
      <label className="check">
        <input type="checkbox" checked={extra.voucher} onChange={setX('voucher')} />
        <span>Ajándékutalványból (a kezdési határidő {voucherStartNote(type.scope)}, az ÁSZF szerint)</span>
      </label>
      <NeonButton type="submit" disabled={busy}>{busy ? 'Mentés…' : 'Bérlet mentése'}</NeonButton>
    </form>
  )
}

// ---------------------------------------------------------------- Kimutatás

function Reports({ passes }) {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const range = useMemo(() => {
    const [y, m] = month.split('-').map(Number)
    return { from: new Date(y, m - 1, 1), to: new Date(y, m, 1) }
  }, [month])
  const [slots, setSlots] = useState([])
  const [bookings, setBookings] = useState([])
  const debtRange = useMemo(() => ({ from: addDays(new Date(), -120), to: new Date() }), [])
  const [debts, setDebts] = useState([])

  useEffect(() => watchSlots(range.from, range.to, setSlots, (e) => console.error(e)), [range])
  useEffect(() => watchBookings(range.from, range.to, setBookings, (e) => console.error(e)), [range])
  useEffect(
    () => watchBookings(debtRange.from, debtRange.to, (b) => setDebts(b.filter((x) => isActive(x) && x.payment === 'onsite' && !x.paid)), (e) => console.error(e)),
    [debtRange],
  )

  const held = slots.filter((s) => s.status !== 'cancelled')
  const cancelledSlots = slots.filter((s) => s.status === 'cancelled')
  const active = bookings.filter(isActive)
  const lateC = bookings.filter((b) => b.status === 'late-cancelled')
  const onTime = bookings.filter((b) => b.status === 'cancelled')
  const group = held.filter((s) => s.kind === 'group')
  const fill = group.length ? Math.round((100 * group.reduce((n, s) => n + Math.min(s.booked || 0, s.capacity), 0)) / group.reduce((n, s) => n + s.capacity, 0)) : null
  const soldPasses = passes.filter((p) => p.purchasedAt >= range.from && p.purchasedAt < range.to)
  const revenue = soldPasses.reduce((n, p) => n + (p.price || 0), 0)
  const onsitePaid = active.filter((b) => b.payment === 'onsite' && b.paid).length
  const top = Object.entries(
    active.reduce((m, b) => {
      const k = b.email || b.name
      m[k] = m[k] || { name: b.name, n: 0 }
      m[k].n++
      return m
    }, {}),
  )
    .map(([, v]) => v)
    .sort((a, b) => b.n - a.n)
    .slice(0, 8)
  const byTitle = Object.entries(
    held.reduce((m, s) => {
      m[s.title] = m[s.title] || { n: 0, booked: 0, cap: 0 }
      m[s.title].n++
      m[s.title].booked += Math.min(s.booked || 0, s.capacity)
      m[s.title].cap += s.capacity
      return m
    }, {}),
  )

  return (
    <div>
      <div className="adm-toolbar">
        <label className="adm-mini">Hónap<input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></label>
        <button
          className="adm-btn"
          onClick={() =>
            csvDownload(`kimutatas-${month}.csv`, [
              ['Mutató', 'Érték'],
              ['Megtartott / meghirdetett idősávok', held.length], ['Elmaradt órák', cancelledSlots.length], ['Aktív foglalások', active.length],
              ['Időben lemondva', onTime.length], ['Későn lemondva', lateC.length], ['Csoportos telítettség %', fill ?? ''],
              ['Eladott bérletek', soldPasses.length], ['Bérletbevétel (Ft)', revenue], ['Helyszínen fizetett alkalmak', onsitePaid],
            ])
          }
        >
          <Download size={16} /> Excel (CSV)
        </button>
      </div>

      <div className="adm-stats">
        <div><strong>{held.length}</strong><span>idősáv</span></div>
        <div><strong>{active.length}</strong><span>foglalás</span></div>
        <div><strong>{fill == null ? '–' : `${fill}%`}</strong><span>csoportos telítettség</span></div>
        <div><strong>{cancelledSlots.length}</strong><span>elmaradt óra</span></div>
        <div><strong>{onTime.length}</strong><span>időben lemondva</span></div>
        <div><strong>{lateC.length}</strong><span>későn lemondva</span></div>
        <div><strong>{soldPasses.length}</strong><span>eladott bérlet</span></div>
        <div><strong>{ft(revenue) || '0 Ft'}</strong><span>bérletbevétel</span></div>
      </div>

      <div className="adm-two">
        <div className="adm-card">
          <h4>Órák kihasználtsága</h4>
          {byTitle.length === 0 ? <p className="adm-muted">Nincs adat.</p> : (
            <ul className="adm-bars">
              {byTitle.map(([t, v]) => {
                const pct = v.cap ? Math.round((100 * v.booked) / v.cap) : 0
                return (
                  <li key={t}>
                    <span>{t} <small>({v.n} alkalom)</small></span>
                    <span className="adm-bar"><i style={{ width: `${pct}%` }} /></span>
                    <b>{pct}%</b>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div className="adm-card">
          <h4>Legaktívabb vendégek</h4>
          {top.length === 0 ? <p className="adm-muted">Nincs adat.</p> : (
            <ol className="adm-top">{top.map((t) => <li key={t.name}><span>{t.name}</span><b>{t.n}</b></li>)}</ol>
          )}
        </div>
      </div>

      <div className="adm-card">
        <h4>Tartozások – helyszíni fizetés, még nincs rendezve (elmúlt 120 nap)</h4>
        {debts.length === 0 ? (
          <p className="adm-muted">Nincs tartozás. 🎉</p>
        ) : (
          <ul className="adm-history">
            {debts.map((b) => (
              <li key={b.id}>
                <span><strong>{b.name}</strong> · {dateTimeOf(b.slotStart)} · {b.slotTitle}</span>
                <BookingActions b={b} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Csoportos üzenet

function Message() {
  const range = useMemo(() => ({ from: new Date(), to: addDays(new Date(), 30) }), [])
  const [slots, setSlots] = useState([])
  const [f, setF] = useState({ target: 'slot', slotId: '', subject: '', body: '' })
  const [count, setCount] = useState(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value })
    setResult('')
  }

  useEffect(() => watchSlots(range.from, range.to, (s) => setSlots(s.filter((x) => (x.booked || 0) > 0)), (e) => console.error(e)), [range])

  useEffect(() => {
    if (f.target === 'slot' && !f.slotId) {
      setCount(null)
      return
    }
    let off = false
    setCount(null)
    adminSendMessage({ target: f.target, slotId: f.slotId, subject: 'x', body: 'x', dryRun: true }).then(
      (r) => !off && setCount(r.count),
      () => !off && setCount(null),
    )
    return () => {
      off = true
    }
  }, [f.target, f.slotId])

  const send = async (e) => {
    e.preventDefault()
    if (!confirm(`Elküldöd a levelet ${count ?? '?'} címzettnek? (Mindenki külön levelet kap.)`)) return
    setBusy(true)
    try {
      const r = await adminSendMessage(f)
      setResult(`Elküldve: ${r.sent} / ${r.total} címzett.`)
      setF({ ...f, subject: '', body: '' })
    } catch (er) {
      errAlert(er)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="adm-form" onSubmit={send}>
      <div className="adm-grid">
        <label className="field select">
          <select value={f.target} onChange={set('target')}>
            <option value="slot">Egy óra résztvevői</option>
            <option value="passholders">Érvényes bérlettel rendelkezők</option>
            <option value="recent">Az elmúlt 90 napban foglalók</option>
          </select>
          <span>Címzettek</span>
        </label>
        {f.target === 'slot' && (
          <label className="field select">
            <select value={f.slotId} onChange={set('slotId')} required>
              <option value="">Válassz órát…</option>
              {slots.map((s) => (
                <option key={s.id} value={s.id}>{dateTimeOf(s.start)} – {s.title} ({s.booked} fő)</option>
              ))}
            </select>
            <span>Óra (következő 30 nap)</span>
          </label>
        )}
      </div>
      <p className="adm-muted">{count == null ? 'Címzettek száma: –' : `Címzettek száma: ${count}`}</p>
      <label className="field"><input required maxLength={200} value={f.subject} onChange={set('subject')} placeholder=" " /><span>Tárgy</span></label>
      <label className="field"><textarea required rows={8} value={f.body} onChange={set('body')} placeholder=" " /><span>Üzenet</span></label>
      <p className="adm-muted">
        Szolgáltatással kapcsolatos tájékoztatásra (órarend-változás, szünet, fontos info). Reklámlevelet csak annak küldj, aki
        feliratkozott a hírlevélre.
      </p>
      {result && <p className="auth-info"><Check size={16} /> {result}</p>}
      <NeonButton type="submit" disabled={busy || !count}>{busy ? 'Küldés…' : 'Levél küldése'}</NeonButton>
    </form>
  )
}
