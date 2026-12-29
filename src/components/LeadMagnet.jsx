import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Download, Flower2, Percent, FileText, CheckCircle2 } from 'lucide-react'
import Reveal from './Reveal'
import SectionTitle from './SectionTitle'
import NeonButton from './NeonButton'
import { freeDownloads, img, file, PERSONAL_USE_NOTE, COUPON_TERMS } from '../data/services'
import { submitLead } from '../lib/leads'

const UNLOCK_KEY = 'hn-downloads-unlocked'

const perks = [
  { icon: FileText, t: 'Ingyenes PDF-ek', d: `„Reset 10” – 10 perces otthoni / irodai mozgásprogram + ${freeDownloads.length - 1} további anyag.` },
  { icon: Percent, t: '10% kupon', d: 'Iratkozz fel, és 10% kedvezményt kapsz az első bérletedből vagy 1 hónapos csomagodból.' },
  {
    icon: Flower2,
    t: 'Nőnapi akció',
    d: 'Elsőként értesülsz a nőnapi ajándékutalvány-akcióról: február 14. és március 8. között minden 5 és 10 alkalmas bérletre szóló utalvány mellé +1 ajándék edzés jár.',
  },
]

export function DownloadButton({ d, unlocked }) {
  if (!unlocked) return null
  return (
    <a className="dl-btn" href={file(d.file)} download target="_blank" rel="noreferrer">
      <Download size={18} />
      <span>
        Letöltés
        <small>({PERSONAL_USE_NOTE})</small>
      </span>
    </a>
  )
}

// E-mail cím gyűjtés: feliratkozás után nyílnak meg a letöltések.
export default function LeadMagnet({ full = false }) {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(UNLOCK_KEY) === '1')
  const [code, setCode] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', gdpr: false, news: false, website: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await submitLead({
        type: 'subscribe',
        name: form.name,
        email: form.email,
        news: form.news,
        consent: form.gdpr,
        website: form.website,
      })
      setCode(res?.code || null)
      localStorage.setItem(UNLOCK_KEY, '1')
      setUnlocked(true)
    } catch (err) {
      setError(err.message || 'Valami hiba történt. Kérlek, próbáld újra!')
    } finally {
      setBusy(false)
    }
  }

  const list = full ? freeDownloads : freeDownloads.slice(0, 3)

  return (
    <section className="lead section">
      <div className="lead-glow" aria-hidden />
      <div className="container">
        <SectionTitle
          eyebrow="Ingyenes anyagok"
          title="Töltsd le ingyen, és kezdd el még ma!"
          sub="Add meg a neved és az e-mail címed, és azonnal letöltheted az anyagokat – ráadásul ajándékokat is kapsz."
          center
        />
        <div className="perks">
          {perks.map((p, i) => (
            <Reveal key={p.t} from="zoom" delay={i * 0.1} className="perk">
              <motion.div className="perk-icon" whileHover={{ rotate: [0, -12, 12, 0], scale: 1.15 }}>
                <p.icon size={28} />
              </motion.div>
              <h4>{p.t}</h4>
              <p>{p.d}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="coupon-terms">
          <Percent size={16} /> {COUPON_TERMS}
        </Reveal>

        <div className="lead-grid">
          <div className="dl-list">
            {list.map((d, i) => (
              <Reveal key={d.file} from="left" delay={i * 0.08} className={`dl-card ${d.featured ? 'featured' : ''}`}>
                <img src={img(`letoltes/${d.file.replace('.pdf', '.jpg')}`)} alt="" loading="lazy" />
                <div className="dl-body">
                  {d.featured && <span className="dl-tag">Legnépszerűbb</span>}
                  <h4>{d.title}</h4>
                  <p>{d.sub}</p>
                  {unlocked ? (
                    <DownloadButton d={d} unlocked />
                  ) : (
                    <span className="dl-locked">Feliratkozás után letölthető</span>
                  )}
                </div>
              </Reveal>
            ))}
            {!full && (
              <Link to="/ingyenes-anyagok" className="dl-more">
                + további {freeDownloads.length - list.length} ingyenes anyag az Ingyenes anyagok oldalon →
              </Link>
            )}
          </div>

          <Reveal from="right" className="lead-form-wrap">
            <AnimatePresence mode="wait">
              {unlocked ? (
                <motion.div key="ok" className="lead-ok" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <CheckCircle2 size={64} />
                  <h3>Köszönöm a feliratkozást!</h3>
                  <p>A letöltés gombok aktívak.</p>
                  {code ? (
                    <p className="lead-code">
                      A 10%-os kuponkódod: <strong>{code}</strong>
                      <small>A kupont e-mailben is elküldtem.</small>
                    </p>
                  ) : (
                    <p>Jó letöltést és jó edzést!</p>
                  )}
                  <p className="muted small">({PERSONAL_USE_NOTE}.)</p>
                </motion.div>
              ) : (
                <motion.form key="f" className="lead-form" onSubmit={submit} exit={{ opacity: 0 }}>
                  <h3>Kérem az ingyenes anyagokat</h3>
                  <label className="field">
                    <input required value={form.name} onChange={set('name')} placeholder=" " />
                    <span>Keresztnév</span>
                  </label>
                  <label className="field">
                    <input required type="email" value={form.email} onChange={set('email')} placeholder=" " />
                    <span>E-mail cím</span>
                  </label>
                  <label className="check">
                    <input type="checkbox" checked={form.news} onChange={set('news')} />
                    <span>Kérem a 10%-os kupont, és elsőként szeretnék értesülni az akciókról (hírlevél).</span>
                  </label>
                  <label className="check">
                    <input type="checkbox" required checked={form.gdpr} onChange={set('gdpr')} />
                    <span>
                      Elolvastam és elfogadom az <Link to="/aszf">ÁSZF-et</Link> és az{' '}
                      <Link to="/adatkezeles">Adatkezelési tájékoztatót</Link>.
                    </span>
                  </label>
                  <input
                    className="hp-field"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={form.website}
                    onChange={set('website')}
                    name="website"
                  />
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <NeonButton type="submit" size="lg" disabled={busy}>{busy ? 'Küldés…' : 'Letöltöm ingyen'}</NeonButton>
                  <p className="muted small">({PERSONAL_USE_NOTE}.) Bármikor leiratkozhatsz.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
