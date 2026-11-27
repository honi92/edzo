import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import NeonButton from '../components/NeonButton'
import BrandIcon from '../components/BrandIcon'
import { CONTACT, services, corporatePlans, threeMonthPackages, img, telLink, viberLink } from '../data/services'
import { submitLead } from '../lib/leads'

const options = [
  ...services.filter((s) => !s.featured).map((s) => ({ v: s.slug, l: s.title })),
  ...threeMonthPackages.map((p) => ({ v: `3-honap-${p.key}`, l: `3 hónapos ${p.name} csomag` })),
  { v: '3-honapos-csomagok', l: '3 hónapos csomag (még nem döntöttem)' },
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
  })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const pkg = options.find((o) => o.v === form.pkg)?.l || form.pkg
    await submitLead({
      subject: `Időpontfoglalás – ${pkg}`,
      fields: { Név: form.name, Email: form.email, Telefon: form.phone, Csomag: pkg, Üzenet: form.msg },
    }).catch(() => {})
    setSent(true)
  }

  const contacts = [
    { icon: Mail, l: 'Email', v: CONTACT.email, href: `mailto:${CONTACT.email}` },
    CONTACT.phone && { icon: Phone, l: 'Telefon', v: CONTACT.phone, href: telLink() },
    viberLink() && { brand: 'viber', l: 'Viber', v: 'Írj Viberen', href: viberLink() },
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
                  <p>Megnyílt a leveleződ az előre kitöltött üzenettel – küldd el, és 24 órán belül jelentkezem!</p>
                  <NeonButton onClick={() => setSent(false)} variant="ghost">Új üzenet</NeonButton>
                </motion.div>
              ) : (
                <motion.form key="form" className="contact-form" onSubmit={submit} exit={{ opacity: 0, y: -20 }}>
                  <h3>Időpontfoglalás</h3>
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
                  <NeonButton type="submit" size="lg">
                    <Send size={16} /> Küldés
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
