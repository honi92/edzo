import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, CalendarPlus, CalendarDays, ListChecks, Eye, EyeOff, Trash2, Pencil, Users,
  UserPlus, LogIn, LogOut, Download, Check, X,
} from 'lucide-react'
import Page from '../components/Page'
import NeonButton from '../components/NeonButton'
import { useAuth } from '../lib/auth'
import {
  KINDS, PRESETS, watchSlots, watchBookings, createSlots, setPublished, updateSlot, deleteSlot,
  adminAddBooking, adminCancelBooking, startOfWeek, addDays, dayKey, dayShortOf, dayOf, timeOf, dateTimeOf,
} from '../lib/booking'

const TABS = [
  { v: 'week', l: 'Heti naptár', icon: CalendarDays },
  { v: 'new', l: 'Új idősáv / órarend', icon: CalendarPlus },
  { v: 'bookings', l: 'Foglalások', icon: ListChecks },
]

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
          <NeonButton onClick={login}><LogIn size={16} /> Belépés Google-fiókkal</NeonButton>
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
      {tab === 'week' && <WeekView weekStart={weekStart} setWeekStart={setWeekStart} />}
      {tab === 'new' && (
        <NewSlots
          onCreated={(firstStart) => {
            setWeekStart(startOfWeek(firstStart))
            setTab('week')
          }}
        />
      )}
      {tab === 'bookings' && <BookingList />}
    </Shell>
  )
}

// ---------- Heti naptár ----------

function WeekView({ weekStart, setWeekStart }) {
  const weekEnd = useMemo(() => addDays(weekStart, 7), [weekStart])
  const [slots, setSlots] = useState(null)
  const [bookings, setBookings] = useState([])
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

  const bySlot = useMemo(() => {
    const m = new Map()
    bookings.forEach((b) => m.set(b.slotId, [...(m.get(b.slotId) || []), b]))
    return m
  }, [bookings])

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const drafts = (slots || []).filter((s) => !s.published && s.start > new Date())
  const totalBooked = (slots || []).reduce((n, s) => n + (s.booked || 0), 0)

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
            <button className="adm-btn primary" onClick={() => setPublished(drafts.map((s) => s.id), true)}>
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
              <div key={k} className={`adm-day ${dayKey(new Date()) === k ? 'today' : ''}`}>
                <h3>{dayShortOf(d)}</h3>
                {list.length === 0 ? (
                  <p className="adm-muted adm-none">—</p>
                ) : (
                  list.map((s) => <SlotRow key={s.id} slot={s} bookings={bySlot.get(s.id) || []} />)
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SlotRow({ slot, bookings }) {
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const past = slot.start < new Date()
  const full = (slot.booked || 0) >= slot.capacity

  const remove = async () => {
    const msg = bookings.length
      ? `Ehhez az órához ${bookings.length} foglalás tartozik – azok is törlődnek. Biztosan törlöd?`
      : 'Biztosan törlöd ezt az idősávot?'
    if (confirm(msg)) await deleteSlot(slot.id).catch((e) => alert(`Hiba: ${e.message}`))
  }

  return (
    <div className={`adm-slot ${slot.published ? 'pub' : 'draft'} ${past ? 'past' : ''}`}>
      <div className="adm-slot-main">
        <span className="adm-slot-time">{timeOf(slot.start)}–{timeOf(slot.end)}</span>
        <span className="adm-slot-title">
          <strong>{slot.title}</strong>
          <small>{KINDS[slot.kind]}{slot.location ? ` · ${slot.location}` : ''}</small>
        </span>
        <button className={`adm-count ${full ? 'full' : ''}`} onClick={() => setOpen((o) => !o)} title="Résztvevők">
          <Users size={14} /> {slot.booked || 0}/{slot.capacity}
        </button>
        <span className={`adm-badge ${slot.published ? 'pub' : 'draft'}`}>{slot.published ? 'Publikált' : 'Vázlat'}</span>
      </div>
      <div className="adm-slot-actions">
        <button onClick={() => setPublished([slot.id], !slot.published)} title={slot.published ? 'Visszavonás' : 'Publikálás'}>
          {slot.published ? <EyeOff size={16} /> : <Eye size={16} />}
          <span>{slot.published ? 'Elrejt' : 'Publikál'}</span>
        </button>
        <button onClick={() => setEdit((e) => !e)}><Pencil size={16} /><span>Szerkeszt</span></button>
        <button onClick={() => setOpen((o) => !o)}><Users size={16} /><span>Résztvevők</span></button>
        <button className="danger" onClick={remove}><Trash2 size={16} /><span>Töröl</span></button>
      </div>
      {edit && <EditSlot slot={slot} onClose={() => setEdit(false)} />}
      {open && <Attendees slot={slot} bookings={bookings} />}
    </div>
  )
}

function EditSlot({ slot, onClose }) {
  const [f, setF] = useState({ title: slot.title, capacity: slot.capacity, location: slot.location || '', note: slot.note || '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault()
    const capacity = Math.max(1, Number(f.capacity) || 1)
    await updateSlot(slot.id, { title: f.title.trim(), capacity, location: f.location.trim(), note: f.note.trim() })
      .then(onClose)
      .catch((er) => alert(`Hiba: ${er.message}`))
  }
  return (
    <form className="adm-inline-form" onSubmit={save}>
      <input value={f.title} onChange={set('title')} placeholder="Megnevezés" required />
      <input type="number" min={1} max={200} value={f.capacity} onChange={set('capacity')} title="Létszám" />
      <input value={f.location} onChange={set('location')} placeholder="Helyszín" />
      <input value={f.note} onChange={set('note')} placeholder="Megjegyzés a látogatóknak" />
      <button className="adm-btn primary" type="submit"><Check size={16} /> Mentés</button>
      <button className="adm-btn" type="button" onClick={onClose}><X size={16} /></button>
    </form>
  )
}

function Attendees({ slot, bookings }) {
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: '', phone: '', email: '', note: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const add = async (e) => {
    e.preventDefault()
    if ((slot.booked || 0) >= slot.capacity && !confirm('Az óra betelt. Mégis felveszed (létszám fölé)?')) return
    await adminAddBooking(slot, f)
      .then(() => {
        setF({ name: '', phone: '', email: '', note: '' })
        setAdding(false)
      })
      .catch((er) => alert(`Hiba: ${er.message}`))
  }
  const cancel = async (b) => {
    if (confirm(`${b.name} foglalását törlöd?`)) await adminCancelBooking(b).catch((er) => alert(`Hiba: ${er.message}`))
  }

  return (
    <div className="adm-attendees">
      {bookings.length === 0 ? (
        <p className="adm-muted">Még nincs foglalás.</p>
      ) : (
        <ul>
          {bookings.map((b) => (
            <li key={b.id}>
              <span>
                <strong>{b.name}</strong>
                {b.manual && <small className="adm-tag">kézi</small>}
                <small>
                  {[b.phone, b.email].filter(Boolean).join(' · ')}
                </small>
                {b.note && <small className="adm-note">„{b.note}”</small>}
              </span>
              <small className="adm-muted">Foglalva: {b.createdAt ? dateTimeOf(b.createdAt) : '…'}</small>
              <button className="adm-icon-btn danger" title="Foglalás törlése" onClick={() => cancel(b)}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <form className="adm-inline-form" onSubmit={add}>
          <input value={f.name} onChange={set('name')} placeholder="Név" required />
          <input value={f.phone} onChange={set('phone')} placeholder="Telefon" />
          <input type="email" value={f.email} onChange={set('email')} placeholder="E-mail" />
          <input value={f.note} onChange={set('note')} placeholder="Megjegyzés" />
          <button className="adm-btn primary" type="submit"><Check size={16} /> Hozzáad</button>
          <button className="adm-btn" type="button" onClick={() => setAdding(false)}><X size={16} /></button>
        </form>
      ) : (
        <button className="adm-btn" onClick={() => setAdding(true)}><UserPlus size={16} /> Résztvevő felvétele kézzel</button>
      )}
    </div>
  )
}

// ---------- Új idősáv / órarend ----------

const WEEKDAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V']
const pad = (n) => String(n).padStart(2, '0')
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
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
      title: p.title, kind: p.kind, capacity: p.capacity, duration: p.duration, location: '', note: '',
      date: todayStr(), times: '18:00', repeat: true, weekdays: [(new Date().getDay() + 6) % 7], weeks: 8, published: true,
    }
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const applyPreset = (p) => setF({ ...f, title: p.title, kind: p.kind, capacity: p.capacity, duration: p.duration })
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
          ...x, title: f.title, kind: f.kind, capacity: Math.max(1, Number(f.capacity) || 1),
          location: f.location, note: f.note, published: f.published, series,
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

// ---------- Foglalások listája ----------

function BookingList() {
  const range = useMemo(() => {
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return { from: addDays(t, -30), to: addDays(t, 120) }
  }, [])
  const [items, setItems] = useState(null)
  const [q, setQ] = useState('')
  const [showPast, setShowPast] = useState(false)

  useEffect(() => watchBookings(range.from, range.to, setItems, (e) => {
    console.error(e)
    setItems([])
  }), [range])

  const now = new Date()
  const needle = q.trim().toLowerCase()
  const rows = (items || [])
    .filter((b) => showPast || b.slotStart >= now)
    .filter((b) => !needle || [b.name, b.email, b.phone, b.slotTitle].some((v) => (v || '').toLowerCase().includes(needle)))

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [
      ['Óra időpontja', 'Óra', 'Név', 'Telefon', 'E-mail', 'Megjegyzés', 'Foglalva'],
      ...rows.map((b) => [dateTimeOf(b.slotStart), b.slotTitle, b.name, b.phone, b.email, b.note, b.createdAt ? dateTimeOf(b.createdAt) : '']),
    ]
    const blob = new Blob(['﻿' + lines.map((l) => l.map(esc).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `foglalasok-${todayStr()}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div>
      <div className="adm-toolbar">
        <input className="adm-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés név, e-mail, telefon, óra szerint…" />
        <div className="adm-row">
          <label className="check"><input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /><span>Elmúlt 30 nap is</span></label>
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
              <tr><th>Óra</th><th>Név</th><th>Elérhetőség</th><th>Foglalva</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className={b.slotStart < now ? 'past' : ''}>
                  <td data-label="Óra"><strong>{dateTimeOf(b.slotStart)}</strong><br /><small>{b.slotTitle}</small></td>
                  <td data-label="Név">{b.name}{b.manual && <small className="adm-tag">kézi</small>}{b.note && <><br /><small className="adm-note">„{b.note}”</small></>}</td>
                  <td data-label="Elérhetőség">
                    {b.phone && <a href={`tel:${b.phone.replace(/\s/g, '')}`}>{b.phone}</a>}
                    {b.phone && b.email && <br />}
                    {b.email && <a href={`mailto:${b.email}`}>{b.email}</a>}
                  </td>
                  <td data-label="Foglalva">{b.createdAt ? dateTimeOf(b.createdAt) : '…'}</td>
                  <td>
                    <button className="adm-icon-btn danger" title="Foglalás törlése" onClick={() => confirm(`${b.name} foglalását törlöd?`) && adminCancelBooking(b).catch((e) => alert(`Hiba: ${e.message}`))}>
                      <Trash2 size={15} />
                    </button>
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
