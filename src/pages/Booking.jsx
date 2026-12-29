import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  CalendarCheck, CalendarPlus, Clock, MapPin, Users, User, LogIn, X, CheckCircle2, Wallet, CalendarX, Ticket,
  BellRing, BellOff, MailWarning, Ban, PlayCircle, Check, Bandage,
} from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import NeonButton from '../components/NeonButton'
import HeroCalendar from '../components/HeroCalendar'
import { useAuth } from '../lib/auth'
import {
  KINDS, CANCEL_HOURS, watchPublicSlots, watchMyBookings, watchMyPasses, watchMyWaitlist, joinWaitlist, leaveWaitlist,
  loadProfile, bookSlot, cancelMyBooking, groupByDay, timeOf, dayOf, dateOf, spotsLeft, canCancelFree, addDays, isActive,
  passLeft, jokersLeft, passValid, pickPass, passScopeOf, googleCalendarUrl,
} from '../lib/booking'

const WEEKS_AHEAD = 6
const FILTERS = [
  { v: 'all', l: 'Összes' },
  { v: 'group', l: 'Csoportos órák' },
  { v: 'personal', l: 'Személyi edzés' },
]

export default function Booking() {
  const { user, ready, login, refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const [slots, setSlots] = useState(null)
  const [error, setError] = useState('')
  const [mine, setMine] = useState([])
  const [passes, setPasses] = useState([])
  const [waiting, setWaiting] = useState(new Set())
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [pendingSlot, setPendingSlot] = useState(null)
  const [toast, setToast] = useState(null)
  const verified = !!user?.emailVerified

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
      setWaiting(new Set())
      return
    }
    const u1 = watchMyBookings(user.uid, setMine, (e) => console.error(e))
    const u2 = watchMyWaitlist(user.uid, setWaiting, (e) => console.error(e))
    return () => {
      u1()
      u2()
    }
  }, [user])

  useEffect(() => {
    if (!user?.email || !verified) {
      setPasses([])
      return
    }
    return watchMyPasses(user.email, setPasses, (e) => console.error(e))
  }, [user, verified])

  // Bejelentkezés előtt választott óra, vagy ?ora= link (várólista e-mailből): nyissuk meg a foglalást.
  useEffect(() => {
    const target = pendingSlot || (params.get('ora') && slots?.find((s) => s.id === params.get('ora')))
    if (!user || !verified || !target) return
    setSelected(target)
    setPendingSlot(null)
    if (params.get('ora')) setParams({}, { replace: true })
  }, [user, verified, pendingSlot, params, slots, setParams])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(t)
  }, [toast])

  const activeMine = mine.filter(isActive)
  const mySlotIds = useMemo(() => new Set(activeMine.map((b) => b.slotId)), [activeMine])
  const upcomingMine = activeMine.filter((b) => b.slotStart && b.slotStart.getTime() > Date.now() - 2 * 3600 * 1000)
  const myPasses = passes.filter(passValid)
  const visible = (slots || []).filter((s) => filter === 'all' || s.kind === filter)
  const days = groupByDay(visible)

  const needLogin = async (slot) => {
    setPendingSlot(slot)
    const ok = await login()
    if (!ok) setPendingSlot(null)
  }

  const choose = (slot) => {
    if (!user) return needLogin(slot)
    if (!verified) return setToast({ ok: false, text: 'Előbb erősítsd meg az e-mail-címed (lásd fent).' })
    setSelected(slot)
  }

  const toggleWait = async (slot) => {
    if (!user) return needLogin(null)
    try {
      if (waiting.has(slot.id)) {
        await leaveWaitlist(slot.id, user.uid)
        setToast({ ok: true, text: 'Leiratkoztál a várólistáról.' })
      } else {
        await joinWaitlist(slot, user)
        setToast({ ok: true, text: 'Feliratkoztál a várólistára – e-mailt küldök, ha felszabadul egy hely.' })
      }
    } catch (e) {
      console.error(e)
      setToast({ ok: false, text: 'Nem sikerült. Kérlek, próbáld újra!' })
    }
  }

  return (
    <Page>
      <PageHero
        eyebrow="Online foglalás"
        title="Foglalj"
        script="időpontot!"
        sub={
          <>
            Válaszd ki az órát, és foglald le a helyed pár kattintással:
            <br />– Google-fiókkal, vagy
            <br />– e-mail-címmel
          </>
        }
        aside={<HeroCalendar />}
      />

      <section className="section bk-section">
        <div className="container">
          <div className="bk-info">
            <div>
              <Wallet size={22} />
              <span>
                <strong>Fizetés:</strong> bérletből, vagy személyesen az órán / előre átutalással. Árak:{' '}
                <Link to="/arak">Árak oldal</Link>.
              </span>
            </div>
            <div>
              <CalendarX size={22} />
              <span>
                <strong>Lemondás:</strong> {CANCEL_HOURS} órával az óra előttig ingyenes. Később lemondva az alkalom elvész –
                kivéve, ha Jokert használsz. Részletek az <Link to="/aszf">ÁSZF-ben</Link>.
              </span>
            </div>
          </div>

          <HowToVideo />

          {user && !verified && <VerifyBanner user={user} refresh={refresh} onToast={setToast} />}

          {user && (myPasses.length > 0 || upcomingMine.length > 0) && (
            <div className="bk-mine">
              {myPasses.length > 0 && (
                <>
                  <h2 className="bk-h2">Bérleteim</h2>
                  <ul className="bk-passes">
                    {myPasses.map((p) => (
                      <li key={p.id} className="bk-pass">
                        <Ticket size={20} />
                        <span className="bk-mine-text">
                          <strong>{p.name}</strong>
                          <span>
                            Még <b>{passLeft(p)}</b> / {p.total} alkalom
                            {p.jokers > 0 && ` · Joker: ${jokersLeft(p)}`}
                            {' · '}
                            {p.expiresAt ? `érvényes: ${dateOf(p.expiresAt)}-ig` : `első alkalom legkésőbb: ${dateOf(p.mustStartBy)}`}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {upcomingMine.length > 0 && (
                <>
                  <h2 className="bk-h2">Foglalásaim</h2>
                  <ul>
                    {upcomingMine.map((b) => {
                      const slot = slots?.find((s) => s.id === b.slotId)
                      return (
                        <li key={b.id} className="bk-mine-item">
                          <CalendarCheck size={20} />
                          <span className="bk-mine-text">
                            <strong>{b.slotTitle}</strong>
                            <span>
                              {dayOf(b.slotStart)}, {timeOf(b.slotStart)}
                              {' · '}
                              {b.payment === 'pass' ? `bérlet: ${b.passName}` : b.payment === 'free' ? 'ingyenes' : 'fizetés a helyszínen'}
                            </span>
                          </span>
                          <a
                            className="bk-link-btn"
                            href={googleCalendarUrl({ title: b.slotTitle, start: b.slotStart, end: slot?.end, location: slot?.location })}
                            target="_blank"
                            rel="noreferrer"
                            title="Mentés a Google Naptárba"
                          >
                            <CalendarPlus size={16} /> Naptár
                          </a>
                          <button className="bk-link-btn" onClick={() => setCancelling(b)}>Lemondás</button>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </div>
          )}

          <div className="bk-toolbar">
            <div className="bk-filters" role="tablist">
              {FILTERS.map((f) => (
                <button key={f.v} role="tab" aria-selected={filter === f.v} className={filter === f.v ? 'active' : ''} onClick={() => setFilter(f.v)}>
                  {f.l}
                </button>
              ))}
            </div>
            {ready && !user && (
              <button className="bk-login" onClick={() => login()}>
                <LogIn size={18} /> Belépés / regisztráció
              </button>
            )}
          </div>

          {error && <p className="bk-error">{error}</p>}

          {slots === null ? (
            <p className="bk-empty">Időpontok betöltése…</p>
          ) : days.length === 0 ? (
            <div className="bk-empty">
              <p>
                {filter === 'group'
                  ? 'A csoportos órák hamarosan indulnak! Amint meghirdetem az időpontokat, itt tudod lefoglalni a helyed.'
                  : `Jelenleg nincs meghirdetett szabad időpont${filter !== 'all' ? ' ebben a kategóriában' : ''}.`}
              </p>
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
                      <SlotCard
                        key={s.id}
                        slot={s}
                        booked={mySlotIds.has(s.id)}
                        waiting={waiting.has(s.id)}
                        onBook={() => choose(s)}
                        onWait={() => toggleWait(s)}
                      />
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
            passes={passes}
            onClose={() => setSelected(null)}
            onDone={(text) => {
              setSelected(null)
              setToast({ ok: true, text })
            }}
          />
        )}
        {cancelling && (
          <CancelDialog
            booking={cancelling}
            pass={passes.find((p) => p.id === cancelling.passId)}
            onClose={() => setCancelling(null)}
            onDone={(t) => {
              setCancelling(null)
              setToast(t)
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

// A videó lépései: t = hányadik másodpercnél kezdődik a lépés a videóban (public/video/igy-foglalj-idopontot-v2.mp4).
// Az időpontok a felvételkor automatikusan feljegyzett lépésjelölőkből (result.json → markers) származnak;
// ha a videó újra készül, ezeket is frissíteni kell.
const VIDEO_STEPS = [
  { t: 12.9, text: <>Nyisd meg a <b>honiedzo.hu</b> oldalt.</> },
  { t: 16, text: <>Telefonon koppints a jobb felső <b>☰ menüre</b>. (Számítógépen ez kimarad.)</> },
  { t: 24.9, text: <>Kattints a <b>FOGLALÁS</b> menüpontra.</> },
  { t: 36.5, text: <>Lent, napokra bontva látod az órákat és a <b>szabad helyeket</b>.</> },
  { t: 46.1, text: <>Válaszd ki az órát, és kattints a <b>„Foglalok”</b> gombra.</> },
  { t: 55.4, text: <>Lépj be: <b>„Folytatás Google-fiókkal”</b> – vagy kattints a <b>„Regisztrálj”</b> feliratra.</> },
  { t: 72, text: <>Regisztrációnál írd be a <b>neved, e-mail-címed, jelszavad</b>, pipáld be a feltételeket → <b>„Regisztrálok”</b>.</> },
  { t: 113.8, text: <>Nyisd meg a kapott <b>megerősítő levelet</b>, és kattints a benne lévő linkre.</> },
  { t: 132.3, text: <>Gyere vissza az oldalra → <b>„Megerősítettem”</b>.</> },
  { t: 142.9, text: <>A foglalásnál írd be a <b>telefonszámod</b> (a neved már ott van).</> },
  { t: 157.8, badge: 'i', text: <><b>Fizetés:</b> bérletből, vagy az órán / átutalással.</> },
  { t: 165.6, text: <>Pipáld be a feltételeket → <b>„Foglalás véglegesítése”</b>.</> },
  { t: 178.4, badge: '✓', text: <><b>Kész!</b> A visszaigazolást e-mailben is megkapod.</> },
  { t: 187.3, text: <>Fent, a <b>„Foglalásaim”</b> alatt látod az időpontod. A <b>„Naptár”</b> gombbal elmentheted.</> },
  { t: 196, text: <>Lemondás: <b>„Lemondás”</b> gomb – legkésőbb <b>24 órával</b> az óra előtt ingyenes.</> },
]
// Sorszámok úgy, mint a videó feliratain (a jelvényes – ℹ, ✓ – lépések nem kapnak számot).
{
  let n = 0
  for (const s of VIDEO_STEPS) s.num = s.badge ? s.badge : String(++n)
}

// Oktatóvideó első foglalóknak. Csak lejátszáskor töltődik le (saját tárhelyről, süti nélkül).
// Mellette (telefonon alatta) a lépések a videóval együtt, egyesével jelennek meg.
function HowToVideo() {
  const [open, setOpen] = useState(false)
  const [time, setTime] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const videoRef = useRef(null)
  const listRef = useRef(null)
  const current = VIDEO_STEPS.reduce((acc, s, i) => (time >= s.t ? i : acc), -1)

  // Az aktuális lépés maradjon látható a listában (csak a listát görgetjük, az oldalt nem).
  useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector('.active')
    if (!list || !el) return
    const top = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2
    list.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }, [current])

  const seek = (t) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = t + 0.2
    v.play().catch(() => {})
  }

  return (
    <div className={`bk-howto ${open ? 'open' : ''}`}>
      <div className="bk-howto-head">
        <PlayCircle size={34} />
        <div>
          <strong>Először foglalsz?</strong>
          <p>Nézd meg a rövid videót: lépésről lépésre megmutatom, hogyan foglalj telefonon vagy számítógépen.</p>
          <button className="bk-login" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? <><X size={18} /> Bezárás</> : <><PlayCircle size={18} /> Videó lejátszása</>}
          </button>
        </div>
      </div>
      {open && (
        <div className="bk-howto-body">
          <div className="bk-howto-video">
            <video
              ref={videoRef}
              src="/video/igy-foglalj-idopontot-v2.mp4"
              poster="/video/igy-foglalj-idopontot-v2-borito.jpg"
              controls
              autoPlay
              playsInline
              preload="metadata"
              aria-label="Oktatóvideó: így foglalj időpontot"
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onSeeked={(e) => setTime(e.currentTarget.currentTime)}
            />
          </div>
          <div className="bk-howto-side">
            <div className="bk-howto-side-head">
              <strong>Lépésről lépésre</strong>
              <button className="bk-link-btn" onClick={() => setShowAll((s) => !s)}>
                {showAll ? 'Csak az eddigi lépések' : 'Összes lépés mutatása'}
              </button>
            </div>
            {current < 0 && !showAll && (
              <p className="bk-howto-hint">A videó elindulása után itt jelennek meg egymás alatt a lépések – mit hova kell kattintanod.</p>
            )}
            <ol className="bk-howto-steps" ref={listRef}>
              <AnimatePresence initial={false}>
                {VIDEO_STEPS.map((s, i) =>
                  showAll || i <= current ? (
                    <motion.li
                      key={i}
                      layout
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className={i === current ? 'active' : i < current ? 'done' : ''}
                    >
                      <button onClick={() => seek(s.t)} title="Ugrás erre a részre a videóban">
                        <span className="n">{i < current ? <Check size={14} /> : s.num}</span>
                        <span className="txt">{s.text}</span>
                      </button>
                    </motion.li>
                  ) : null,
                )}
              </AnimatePresence>
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}

function VerifyBanner({ user, refresh, onToast }) {
  const [busy, setBusy] = useState(false)
  const resend = async () => {
    setBusy(true)
    try {
      const fb = await import('../lib/firebase')
      await fb.resendVerification()
      onToast({ ok: true, text: `Újraküldtük a megerősítő levelet: ${user.email}` })
    } catch {
      onToast({ ok: false, text: 'Most nem sikerült elküldeni. Próbáld újra pár perc múlva!' })
    } finally {
      setBusy(false)
    }
  }
  const check = async () => {
    setBusy(true)
    try {
      const u = await refresh()
      onToast(u.emailVerified ? { ok: true, text: 'Köszönöm, megerősítve! Most már foglalhatsz.' } : { ok: false, text: 'Még nem látjuk a megerősítést – kattints a levélben lévő linkre.' })
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="bk-verify">
      <MailWarning size={24} />
      <div>
        <strong>Erősítsd meg az e-mail-címed!</strong>
        <p>
          Küldtünk egy levelet ide: <b>{user.email}</b>. Kattints a benne lévő linkre (nézd meg a Spam mappát is), utána
          foglalhatsz.
        </p>
        <div className="bk-verify-actions">
          <button className="bk-login" onClick={check} disabled={busy}>Megerősítettem</button>
          <button className="bk-link-btn" onClick={resend} disabled={busy}>Levél újraküldése</button>
        </div>
      </div>
    </div>
  )
}

function SlotCard({ slot, booked, waiting, onBook, onWait }) {
  const left = spotsLeft(slot)
  const cancelled = slot.status === 'cancelled'
  const full = left === 0
  return (
    <div className={`bk-slot ${booked ? 'is-mine' : ''} ${(full || cancelled) && !booked ? 'is-full' : ''}`}>
      <div className="bk-slot-time">
        <Clock size={16} />
        {timeOf(slot.start)}–{timeOf(slot.end)}
      </div>
      <div className="bk-slot-body">
        <strong>{slot.title}</strong>
        <span className="bk-slot-meta">
          <span className={`bk-kind ${slot.kind}`}>
            {slot.kind === 'group' ? <Users size={13} /> : slot.kind === 'tape' ? <Bandage size={13} /> : <User size={13} />}{' '}
            {KINDS[slot.kind] || slot.kind}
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
        {cancelled ? (
          <span className="bk-cancelled"><Ban size={15} /> Elmarad</span>
        ) : booked ? (
          <span className="bk-booked"><CheckCircle2 size={16} /> Lefoglalva</span>
        ) : full ? (
          slot.kind === 'group' ? (
            <>
              <span className="bk-spots">Betelt</span>
              <button className={`bk-wait-btn ${waiting ? 'on' : ''}`} onClick={onWait}>
                {waiting ? <><BellOff size={15} /> Leiratkozás</> : <><BellRing size={15} /> Várólista</>}
              </button>
            </>
          ) : (
            <span className="bk-spots">Foglalt</span>
          )
        ) : (
          <>
            {slot.kind === 'group' && <span className={`bk-spots ${left <= 2 ? 'low' : ''}`}>{left} szabad hely</span>}
            <button className="bk-book-btn" onClick={onBook}>Foglalok</button>
          </>
        )}
      </div>
    </div>
  )
}

function BookingDialog({ slot, user, passes, onClose, onDone }) {
  const pass = pickPass(passes, slot)
  const scope = passScopeOf(slot)
  const [form, setForm] = useState({ name: user.displayName || '', phone: '', note: '', terms: false, usePass: true })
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
      const r = await bookSlot(slot.id, { ...form, usePass: !!pass && form.usePass })
      const payText = r.payment === 'pass' ? ` Bérletből (maradt: ${r.passLeft} alkalom).` : r.payment === 'onsite' ? ' Fizetés a helyszínen vagy átutalással.' : ''
      onDone(`Sikeres foglalás: ${slot.title}, ${dayOf(slot.start)} ${timeOf(slot.start)}.${payText} A visszaigazolást elküldtem e-mailben.`)
    } catch (e2) {
      setErr(e2.message)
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

        <div className="bk-pay">
          <strong>Fizetés</strong>
          {scope === 'none' ? (
            <p>Ez az alkalom ingyenes.</p>
          ) : scope === 'onsite' ? (
            <p>
              Helyszínen vagy átutalással. Az ár a felhelyezett területektől függ (3 000 Ft-tól, több terület egyszerre
              kedvezménnyel) – <Link to="/arak#tapaszolas" target="_blank">árak</Link>.
            </p>
          ) : pass ? (
            <>
              <label className="bk-radio">
                <input type="radio" name="pay" checked={form.usePass} onChange={() => setForm((f) => ({ ...f, usePass: true }))} />
                <span>
                  <b>Bérletből:</b> {pass.name} – még {passLeft(pass)} alkalom
                  {pass.expiresAt ? `, ${dateOf(pass.expiresAt)}-ig` : ''}
                </span>
              </label>
              <label className="bk-radio">
                <input type="radio" name="pay" checked={!form.usePass} onChange={() => setForm((f) => ({ ...f, usePass: false }))} />
                <span>Most a helyszínen / átutalással fizetek</span>
              </label>
            </>
          ) : (
            <p>Személyesen az órán vagy előre átutalással. (Ha bérletet vásárolsz, a következő foglalásoktól automatikusan abból vonom le.)</p>
          )}
        </div>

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

function CancelDialog({ booking, pass, onClose, onDone }) {
  const free = canCancelFree(booking.slotStart)
  const canJoker = !free && booking.payment === 'pass' && pass && jokersLeft(pass) > 0
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const go = async (useJoker) => {
    setBusy(true)
    setErr('')
    try {
      const r = await cancelMyBooking(booking.slotId, useJoker)
      onDone({
        ok: true,
        text: r.joker
          ? 'Lemondva, Jokert használtál – az alkalom nem veszett el.'
          : r.late
            ? 'Lemondva. Mivel 24 órán belül volt, az alkalom elveszett.'
            : r.refunded
              ? 'Lemondva, a bérletalkalmat visszakaptad.'
              : 'A foglalásodat lemondtad.',
      })
    } catch (e) {
      setErr(e.message)
      setBusy(false)
    }
  }

  return (
    <motion.div className="bk-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="bk-dialog"
        role="dialog"
        aria-modal="true"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="bk-close" aria-label="Bezárás" onClick={onClose}><X /></button>
        <h3>Lemondás</h3>
        <div className="bk-dialog-slot">
          <strong>{booking.slotTitle}</strong>
          <span>{dayOf(booking.slotStart)}, {timeOf(booking.slotStart)}</span>
        </div>
        {free ? (
          <p>{booking.payment === 'pass' ? 'Időben mondod le, a bérletalkalmat visszakapod.' : 'Időben mondod le, ez ingyenes.'}</p>
        ) : (
          <p className="bk-warn">
            Az óra {CANCEL_HOURS} órán belül kezdődik: az ÁSZF szerint a későn lemondott alkalom <b>elvész</b>.
            {canJoker && ` Használhatsz Jokert, így az alkalom megmarad (még ${jokersLeft(pass)} Jokered van).`}
            {' '}Hirtelen betegség esetén orvosi igazolással keress meg, és visszaadom.
          </p>
        )}
        {err && <p className="bk-error">{err}</p>}
        <div className="bk-dialog-actions">
          {canJoker && (
            <NeonButton onClick={() => go(true)} disabled={busy}>Lemondás Jokerrel</NeonButton>
          )}
          <NeonButton variant={canJoker ? 'ghost' : 'solid'} onClick={() => go(false)} disabled={busy}>
            {free ? 'Lemondom' : 'Lemondom, az alkalom elvész'}
          </NeonButton>
          <button className="bk-link-btn" onClick={onClose} disabled={busy}>Mégsem</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
