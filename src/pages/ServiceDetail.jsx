import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Check, Plus, Clock, CalendarClock, Mail } from 'lucide-react'
import BrandIcon from '../components/BrandIcon'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import NeonButton from '../components/NeonButton'
import TiltCard from '../components/TiltCard'
import CtaBand from '../components/CtaBand'
import PriceTable from '../components/PriceTable'
import PackagesGrid from '../components/PackagesGrid'
import Icon from '../components/Icon'
import GymStickSection, { GymStickNotice } from '../components/GymStickSection'
import NotFound from './NotFound'
import {
  services,
  faqs,
  corporatePlans,
  img,
  PRICE_NOTE,
  oneMonthPrices,
  couplePrices,
  CONTACT,
} from '../data/services'

// E-mail link előre kitöltött tárggyal (pl. tapaszolás jelentkezéshez).
const mailtoFor = (s) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(s.applyVia?.subject || s.title)}`

// Régi, megosztott linkek átirányítása az új csomagoldalra.
const legacy = { 'komplex-3-honapos-program': '3-honapos-csomagok', 'extra-3-honapos-csomag': '3-honapos-csomagok' }

function Faq({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="faq">
      {items.map((f, i) => (
        <Reveal key={f.q} delay={i * 0.08} className={`faq-item ${open === i ? 'open' : ''}`}>
          <button onClick={() => setOpen(open === i ? -1 : i)}>
            {f.q}
            <motion.span animate={{ rotate: open === i ? 135 : 0 }}>
              <Plus />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="faq-answer"
              >
                <p>{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      ))}
    </div>
  )
}

export default function ServiceDetail() {
  const { slug } = useParams()
  if (legacy[slug]) return <Navigate to={`/szolgaltatasok/${legacy[slug]}`} replace />
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound />
  const others = services.filter((x) => x.slug !== slug).slice(0, 3)
  const tables = s.priceTables || (s.priceTable ? [s.priceTable] : [])

  return (
    <Page>
      <PageHero
        eyebrow="Szolgáltatások"
        title={s.title}
        script={s.tagline}
        scriptSmall
        sub={s.short}
        image={img(s.heroImage || s.image)}
        imageMobile={s.heroMobile && img(s.heroMobile)}
        pos={s.heroPos}
        posMobile={s.heroPosMobile}
        fit={s.heroFit}
      />

      <section className="section">
        <div className="container detail-grid">
          <div>
            <Reveal className="detail-meta">
              <Clock size={18} /> {s.duration}
            </Reveal>
            {s.availableFrom && (
              <Reveal delay={0.05} className="detail-available">
                <CalendarClock size={18} /> {s.availableFrom}
              </Reveal>
            )}
            {s.descTitle && (
              <Reveal delay={0.05}>
                <h2 className="detail-title">{s.descTitle}</h2>
              </Reveal>
            )}
            <Reveal delay={0.1}>
              {(Array.isArray(s.description) ? s.description : [s.description]).map((p) => (
                <p key={p.slice(0, 30)} className="detail-desc">{p}</p>
              ))}
            </Reveal>
            <Reveal delay={0.15}>
              <h3 className="h3-neon">{s.featured ? 'Minden csomagban' : 'Mit tartalmaz?'}</h3>
            </Reveal>
            <ul className="check-list big">
              {s.includes.map((t, i) => (
                <motion.li
                  key={t}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                >
                  <Check size={20} strokeWidth={3} /> {t}
                </motion.li>
              ))}
            </ul>
            {s.gallery && (
              <div className="detail-gallery">
                {s.gallery.map((g, i) => (
                  <Reveal key={g.src} delay={0.1 + i * 0.1}>
                    <motion.img src={img(g.src)} alt={g.alt} loading="lazy" whileHover={{ scale: 1.03 }} />
                  </Reveal>
                ))}
              </div>
            )}
            {s.slug === 'csoportos-edzesek' && <div className="detail-notice"><GymStickNotice /></div>}
          </div>
          <Reveal from="right" className="detail-side">
            <TiltCard className="price-card" max={8}>
              <div className="price-icon">
                <Icon name={s.icon} size={40} />
              </div>
              <h3>{s.title}</h3>
              <div className="price">{s.price}</div>
              <p className="muted">{s.priceSub}</p>
              {s.availableFrom && <p className="price-available">{s.availableFrom}</p>}
              {s.applyVia ? (
                <div className="apply-buttons">
                  <NeonButton href={mailtoFor(s)} size="lg">
                    <Mail size={16} /> Jelentkezés e-mailben
                  </NeonButton>
                  <NeonButton href={CONTACT.instagram} variant="ghost" external>
                    <BrandIcon name="instagram" size={16} /> Írj Instagramon
                  </NeonButton>
                </div>
              ) : (
                <NeonButton to={`/kapcsolat?csomag=${s.slug}`} size="lg">
                  {s.slug === 'konzultacio' ? 'Időpontot kérek' : s.comingSoon ? 'Értesíts az indulásról' : 'Jelentkezem'}
                </NeonButton>
              )}
            </TiltCard>
            <motion.img
              className="detail-photo"
              src={img(s.detailImage?.src || s.image)}
              alt={s.detailImage?.alt || ''}
              style={{
                ...(s.detailImage?.pos ? { objectPosition: s.detailImage.pos } : {}),
                ...(s.detailImage?.ratio ? { aspectRatio: s.detailImage.ratio } : {}),
                ...(s.detailImage?.square ? { aspectRatio: '1 / 1', objectFit: 'contain' } : {}),
              }}
              whileHover={{ scale: 1.03, rotate: 1 }}
            />
          </Reveal>
        </div>
      </section>

      {s.featured && (
        <section className="section section-alt">
          <div className="container">
            <SectionTitle
              eyebrow="Alap · Prémium · VIP"
              title="Válaszd ki a csomagod"
              sub="3 hónap = 36 személyi edzés, 15% bérletkedvezménnyel. Mindegyik 3 havi részletben is fizethető."
              center
            />
            <PackagesGrid />
            <Reveal className="pkg-notes">
              <p><strong>1 hónapos változatban is:</strong> {oneMonthPrices}.</p>
              <p><strong>Párban kedvezőbb:</strong> {couplePrices}.</p>
            </Reveal>
          </div>
        </section>
      )}

      {s.slug === 'csoportos-edzesek' && <GymStickSection />}

      {s.articles && (
        <section className="section">
          <div className="container">
            <SectionTitle eyebrow="Tudnivalók" title="Amit érdemes tudni" />
            <div className="info-articles">
              {s.articles.map((a, i) => (
                <Reveal key={a.title} delay={i * 0.08} className="info-card">
                  <h3>
                    <span className="info-icon"><Icon name={a.icon} size={22} /></span>
                    {a.title}
                  </h3>
                  {a.text?.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
                  {a.list && (
                    <ul className="info-list">
                      {a.list.map((l) => (
                        <li key={l.b}>
                          <Check size={18} strokeWidth={3} />
                          <span><strong>{l.b}:</strong> {l.t}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {a.after && <p className="info-after">{a.after}</p>}
                  {a.highlight && (
                    <p className="info-highlight">
                      {a.highlight}{' '}
                      {s.applyVia ? <a href={mailtoFor(s)}>Írj nekem →</a> : <Link to={`/kapcsolat?csomag=${s.slug}`}>Írj nekem →</Link>}
                    </p>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.infographic && (
        <section className="section section-alt">
          <div className="container">
            <SectionTitle eyebrow="Tapaszszínek" title={s.infographic.title || 'Melyik színt mire szokás használni?'} />
            {s.infographic.text && (
              <Reveal className="info-colors">
                {s.infographic.text.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
              </Reveal>
            )}
            <Reveal>
              <img className="infographic" src={img(s.infographic.src)} alt={s.infographic.alt} loading="lazy" />
            </Reveal>
          </div>
        </section>
      )}

      {s.tiers && (
        <section className="section section-alt">
          <div className="container">
            <SectionTitle eyebrow="Szintek" title="Minden szintre van megoldás" />
            <div className="cards-grid cards-3">
              {s.tiers.map((t, i) => (
                <Reveal key={t.name} from="flip" delay={i * 0.12}>
                  <TiltCard className="tier-card">
                    <span className="tier-num">0{i + 1}</span>
                    <h3>{t.name}</h3>
                    <p>{t.d}</p>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === 'ceges-szemelyi-edzes' && (
        <section className="section section-alt">
          <div className="container">
            <SectionTitle eyebrow="Elköteleződés" title="1, 3 vagy 6 hónap" />
            <div className="cards-grid cards-3">
              {corporatePlans.map((p, i) => (
                <Reveal key={p.months} from="flip" delay={i * 0.12}>
                  <TiltCard className="tier-card">
                    <span className="tier-num">{p.months}</span>
                    <h3>{p.months} hónap – {p.name}</h3>
                    <p>{p.d}</p>
                    <p className="tier-price">heti 1 alkalom: <strong>{p.weekly1}</strong></p>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
            <div className="center-row">
              <NeonButton to="/cegeknek">Céges csomagok részletesen</NeonButton>
            </div>
          </div>
        </section>
      )}

      {tables.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionTitle eyebrow="Árak" title="Árlista" />
            <div className="price-tables">
              {tables.map((t) => (
                <PriceTable key={t.title} {...t} />
              ))}
            </div>
            <p className="price-note">{s.priceNote || PRICE_NOTE}</p>
          </div>
        </section>
      )}

      {s.applyVia && (
        <section className="section section-alt">
          <div className="container">
            <Reveal className="booking-soon apply-box">
              <motion.span
                className="booking-icon"
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1 }}
              >
                <Mail size={44} />
              </motion.span>
              <div>
                {s.availableFrom && <span className="soon-badge">{s.availableFrom}</span>}
                <h3>Jelentkezés e-mailben vagy Instagramon</h3>
                <p>{s.applyVia.text}</p>
                <p className="apply-contacts">
                  <a href={mailtoFor(s)}><Mail size={15} /> {CONTACT.email}</a>
                  <a href={CONTACT.instagram} target="_blank" rel="noreferrer"><BrandIcon name="instagram" size={15} /> @honiedzo</a>
                </p>
              </div>
              <div className="apply-buttons">
                <NeonButton href={mailtoFor(s)}>E-mail</NeonButton>
                <NeonButton href={CONTACT.instagram} variant="ghost" external>Instagram</NeonButton>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {s.booking && (
        <section className="section section-alt">
          <div className="container">
            <Reveal className="booking-soon">
              <motion.span
                className="booking-icon"
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1 }}
              >
                <CalendarClock size={44} />
              </motion.span>
              <div>
                <span className="soon-badge">{s.comingSoon || 'Új'}</span>
                <h3>Online időpontfoglalás</h3>
                <p>
                  {s.bookingText ||
                    'Válassz időpontot a csoportos órákra (köredzés, GymStick), nézd meg, van-e még szabad hely, és foglald le a helyed Google-fiókkal pár kattintással.'}
                </p>
              </div>
              {s.comingSoon ? (
                <NeonButton to={`/kapcsolat?csomag=${s.slug}`}>Értesíts az indulásról</NeonButton>
              ) : (
                <NeonButton to="/foglalas">Foglalok</NeonButton>
              )}
            </Reveal>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Folyamat" title="Így működik" center />
          <div className="timeline">
            <motion.div
              className="timeline-line"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            />
            {s.steps.map((st, i) => (
              <Reveal key={st.t} delay={0.3 + i * 0.25} className="timeline-step">
                <motion.span
                  className="timeline-dot"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', delay: 0.3 + i * 0.25 }}
                >
                  {i + 1}
                </motion.span>
                <h4>{st.t}</h4>
                <p>{st.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container faq-wrap">
          <SectionTitle eyebrow="GYIK" title="Gyakori kérdések" />
          <Faq items={s.faqs || faqs} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="További szolgáltatások" title="Ez is érdekelhet" />
          <div className="mini-grid">
            {others.map((o, i) => (
              <Reveal key={o.slug} delay={i * 0.1}>
                <Link to={`/szolgaltatasok/${o.slug}`} className="mini-card">
                  <img src={img(o.miniImage || o.image)} alt="" loading="lazy" />
                  <span><Icon name={o.icon} size={20} /> {o.title}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </Page>
  )
}
