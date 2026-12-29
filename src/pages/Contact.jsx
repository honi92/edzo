import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import NeonButton from '../components/NeonButton'
import BrandIcon from '../components/BrandIcon'
import { CONTACT, services, corporatePlans, threeMonthPackages, img, telLink } from '../data/services'
import { submitLead } from '../lib/leads'

const options = [
  ...services.filter((s) => !s.featured).map((s) => ({ v: s.slug, l: s.title })),
  { v: 'berlet-5', l: '5 alkalmas bérlet' },
  { v: 'berlet-10', l: '10 alkalmas bérlet' },
  ...threeMonthPackages.map((p) => ({ v: `1-honap-${p.key}`, l: `1 hónapos ${p.name} csomag` })),
  ...threeMonthPackages.map((p) => ({ v: `3-honap-${p.key}`, l: `3 hónapos ${p.name} csomag` })),
  { v: '3-honapos-csomagok', l: '3 hónapos csomag (még nem döntöttem)' },
  { v: 'paros-edzes', l: 'Páros személyi edzés (alkalom / bérlet)' },
  { v: 'paros-1-honap', l: 'Páros 1 hónapos csomag' },
  { v: 'paros-3-honap', l: 'Páros 3 hónapos csomag' },
  ...corporatePlans.map((p) => ({ v: `ceges-${p.months}-honap`, l: `Céges edzés – ${p.months} hónap` })),
  { v: 'power-pentek', l: 'Céges Power Péntek' },
  { v: 'ajandekutalvany', l: 'Ajándékutalvány' },
]

export default function Contact() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    pkg: params.get('csomag') || services[0].slug,
    msg: '',
    gdpr: false,
    website: '',
  })
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await submitLead({
        type: 'contact',
        name: form.name,
        email: form.email,
        phone: form.phone,
        pkg: options.find((o) => o.v === form.pkg)?.l || form.pkg,
        message: form.msg,
        consent: form.gdpr,
        website: form.website,
      })
      setSent(true)
      setForm((f) => ({ ...f, msg: '' }))
    } catch (err) {
      setError(`${err.message || 'Valami hiba történt.'} Ha nem sikerül, írj közvetlenül: ${CONTACT.email}`)
    } finally {
      setBusy(false)
    }
  }

  const contacts = [
    { icon: Mail, l: 'Email', v: CONTACT.email, href: `mailto:${CONTACT.email}` },
    CONTACT.phone && { icon: Phone, l: 'Telefon', v: CONTACT.phone, href: telLink() },
    { icon: MapPin, l: 'Helyszín', v: `${CONTACT.city} · online` },
  ].filter(Boolean)

  return (
    <Page>
      <PageHero
        eyebrow="Kapcsolat"
        title="Kezdjük el"
        script="még ma!"
        sub="Írj nekem, és 24 órán belül felveszem veled a kapcsolatot."
        image={img('p9690.jpg')}
        pos="center top"
      />
      <section className="section">
        <div className="container contact-grid">
          <div className="contact-info">
            {contacts.map((c, i) => (
              <Reveal key={c.l} from="left" delay={i * 0.12}>
                <a className="contact-item" href={c.href} {...(c.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <motion.span className="contact-icon" whileHover={{ rotate: 20, scale: 1.15 }}>
                    {c.brand ? <BrandIcon name={c.brand} size={24} /> : <c.icon size={26} />}
                  </motion.span>
                  <span>
                    <small>{c.l}</small>
                    <strong>{c.v}</strong>
                  </span>
                </a>
              </Reveal>
            ))}
            <Reveal from="left" delay={0.4}>
              <img src={img('logo.png')} alt="HN Personal Training logó" className="contact-photo contact-logo" />
            </Reveal>
          </div>

          <Reveal from="right" className="contact-form-wrap">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="ok"
                  className="contact-success"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring' }}
                >
                  <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 0.8 }}>
                    <CheckCircle2 size={80} />
                  </motion.div>
                  <h3>Köszönöm!</h3>
                  <p>Megkaptam az üzeneted, 24 órán belül jelentkezem! Visszaigazolást is küldtem e-mailben.</p>
                  <NeonButton onClick={() => setSent(false)} variant="ghost">Új üzenet</NeonButton>
                </motion.div>
              ) : (
                <motion.form key="form" className="contact-form" onSubmit={submit} exit={{ opacity: 0, y: -20 }}>
                  <h3>Írj nekem!</h3>
                  <div className="field-row">
                    <label className="field">
                      <input required value={form.name} onChange={set('name')} placeholder=" " />
                      <span>Név</span>
                    </label>
                    <label className="field">
                      <input required type="email" value={form.email} onChange={set('email')} placeholder=" " />
                      <span>Email</span>
                    </label>
                  </div>
                  <label className="field">
                    <input value={form.phone} onChange={set('phone')} placeholder=" " />
                    <span>Telefon</span>
                  </label>
                  <label className="field select">
                    <select value={form.pkg} onChange={set('pkg')}>
                      {options.map((o) => (
                        <option key={o.v} value={o.v}>{o.l}</option>
                      ))}
                    </select>
                    <span>Csomag</span>
                  </label>
                  <label className="field">
                    <textarea rows={5} value={form.msg} onChange={set('msg')} placeholder=" " />
                    <span>Üzenet (célok, kérdések)</span>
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
                  <NeonButton type="submit" size="lg" disabled={busy}>
                    <Send size={16} /> {busy ? 'Küldés…' : 'Küldés'}
                  </NeonButton>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>
    </Page>
  )
}
