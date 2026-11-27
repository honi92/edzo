import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import { Target, UserRound, HeartPulse, Zap, Building2, Gift, BellRing } from 'lucide-react'
import Page from '../components/Page'
import SplitText from '../components/SplitText'
import NeonButton from '../components/NeonButton'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import TiltCard from '../components/TiltCard'
import Marquee from '../components/Marquee'
import Particles from '../components/Particles'
import RotatingBadge from '../components/RotatingBadge'
import Counter from '../components/Counter'
import CtaBand from '../components/CtaBand'
import Icon from '../components/Icon'
import LeadMagnet from '../components/LeadMagnet'
import { services, img, threeMonthPackages, LAUNCH } from '../data/services'

const features = [
  { icon: Target, label: 'Célorientált programok' },
  { icon: UserRound, label: 'Személyre szabott támogatás' },
  { icon: HeartPulse, label: 'Egészségesebb életmód' },
  { icon: Zap, label: 'Tartós eredmények' },
]

// Mobilon nincs parallax: a szöveg és a gombok fixen a fotó felett maradnak görgetéskor.
function useIsMobile(query = '(max-width: 900px)') {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return mobile
}

function Hero() {
  const ref = useRef(null)
  const mobile = useIsMobile()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '60%'])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section className="hero" ref={ref}>
      <div className="hero-bg" aria-hidden>
        <span className="neon-floor" />
      </div>
      <Particles count={26} icons />

      <motion.div className="hero-img" style={mobile ? undefined : { y: imgY }}>
        <motion.div
          className="hero-ring"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        />
        <motion.img
          src={img('p9698.jpg')}
          alt="Személyi edző"
          initial={{ opacity: 0, scale: 1.15, x: 80 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>

      <motion.div className="container hero-content" style={mobile ? undefined : { y: textY, opacity: fade }}>
        <motion.div
          className="eyebrow"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <span className="eyebrow-line" />
          <span>Erősebb test<br />magabiztosabb én</span>
        </motion.div>
        <h1>
          <SplitText text="Személyre szabott" className="h1-white" delay={0.7} />
          <span className="h1-brush">
            <SplitText text="Edzés & Támogatás" delay={1.0} stagger={0.12} />
          </span>
        </h1>
        <motion.p
          className="hero-lead"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          Konzultációval, személyre szabott edzéstervvel és teljes körű támogatással segítek, hogy elérd a
          céljaidat – legyen szó fogyásról, izomépítésről, energikusabb mindennapokról vagy jobb közérzetről.
        </motion.p>
        <motion.div
          className="launch"
          role="status"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.65, type: 'spring', stiffness: 160 }}
        >
          <motion.span
            className="launch-icon"
            animate={{ rotate: [0, -18, 18, -12, 12, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.8 }}
          >
            <BellRing size={22} />
          </motion.span>
          <span className="launch-text">
            <span>
              Kineziológiai tapaszolás: <strong>{LAUNCH.tapingFrom}</strong>
            </span>
            <span>
              Konzultációk: <strong>{LAUNCH.consultationsFrom}</strong>
            </span>
            <span>
              Edzések és programok indulása: <strong>{LAUNCH.trainings}</strong>
            </span>
          </span>
        </motion.div>
        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <NeonButton to="/kapcsolat" size="lg">Kezdd el most</NeonButton>
          <NeonButton to="/szolgaltatasok" variant="ghost" size="lg">Szolgáltatások</NeonButton>
        </motion.div>
      </motion.div>

      <motion.div
        className="hero-script"
        initial={{ opacity: 0, rotate: -20, scale: 0.6 }}
        animate={{ opacity: 1, rotate: -8, scale: 1 }}
        transition={{ delay: 2, type: 'spring', stiffness: 120 }}
      >
        <span className="flicker">Stronger<br />than<br />yesterday</span>
      </motion.div>

      <motion.div
        className="hero-badge"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2.3, type: 'spring' }}
      >
        <RotatingBadge />
      </motion.div>

      <motion.div
        className="scroll-hint"
        animate={{ y: [0, 12, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span />
      </motion.div>
    </section>
  )
}

function Features() {
  return (
    <section className="features">
      <div className="container features-grid">
        {features.map((f, i) => (
          <Reveal key={f.label} from="zoom" delay={i * 0.12} className="feature">
            <motion.div
              className="feature-icon"
              whileHover={{ rotate: [0, -15, 15, -10, 0], scale: 1.2 }}
              transition={{ duration: 0.6 }}
            >
              <f.icon size={42} strokeWidth={1.6} />
            </motion.div>
            <span>{f.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function ServiceCard({ s, i }) {
  return (
    <Reveal from="flip" delay={i * 0.12}>
      <TiltCard className="service-card">
        <Link to={`/szolgaltatasok/${s.slug}`} className="service-link">
          <div className="service-img">
            <img src={img(s.cardImage || s.image)} alt={s.title} loading="lazy" style={s.cardPos ? { objectPosition: s.cardPos } : undefined} />
            <div className="service-img-overlay" />
          </div>
          <div className="service-body">
            <motion.div className="service-icon" whileHover={{ scale: 1.2, rotate: 10 }}>
              <Icon name={s.icon} size={30} />
            </motion.div>
            <h3>{s.title}</h3>
            <p>{s.short}</p>
            <span className="pill-link">Részletek →</span>
          </div>
        </Link>
      </TiltCard>
    </Reveal>
  )
}

function ServicesPreview() {
  const list = services.filter((s) => !s.featured)
  return (
    <section className="section">
      <div className="container">
        <SectionTitle
          eyebrow="Szolgáltatások"
          title="Válaszd ki a számodra legjobb megoldást!"
          sub="Minden program személyre szabott, hogy a céljaidhoz, életmódodhoz és igényeidhez igazodjon."
        />
        <div className={`cards-grid ${list.length === 5 ? 'cards-5' : ''}`}>
          {list.map((s, i) => (
            <ServiceCard key={s.slug} s={s} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Featured() {
  const s = services.find((x) => x.featured)
  return (
    <section className="featured">
      <div className="featured-glow" aria-hidden />
      <div className="container featured-grid">
        <Reveal from="left" className="featured-img">
          <motion.img
            src={img(s.image)}
            alt="3 hónapos csomagok"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.6 }}
          />
        </Reveal>
        <div className="featured-body">
          <Reveal className="featured-tag">
            <Icon name="Dumbbell" size={34} /> Kiemelt csomagok
          </Reveal>
          <h2>
            <SplitText text={s.title} inView />
          </h2>
          <Reveal delay={0.2}>
            <p className="lead">36 személyi edzés 12 hét alatt, 15% bérletkedvezménnyel. Válaszd ki, mennyi támogatást szeretnél!</p>
          </Reveal>
          <ul className="tier-pills">
            {threeMonthPackages.map((p, i) => (
              <motion.li
                key={p.key}
                className={`tier-pill tier-pill-${p.key}`}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.12 }}
                whileHover={{ x: 8 }}
              >
                <Link to={`/szolgaltatasok/${s.slug}`}>
                  <strong>{p.name}</strong>
                  <span>{p.tagline}</span>
                  <em>{p.monthly}</em>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
        <Reveal from="right" delay={0.3} className="featured-callout">
          <motion.div
            className="callout-box"
            animate={{ rotate: [-3, -1, -3] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="callout-script">A legjobb változás 3 hónap alatt!</span>
            <NeonButton to={`/szolgaltatasok/${s.slug}`}>Csomagok</NeonButton>
          </motion.div>
        </Reveal>
      </div>
    </section>
  )
}

function GiftTeaser() {
  return (
    <section className="gift-teaser">
      <div className="container gift-teaser-inner">
        <Reveal from="left" className="gift-teaser-text">
          <motion.span
            className="gift-teaser-icon"
            animate={{ rotate: [0, -10, 10, -6, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.5 }}
          >
            <Gift size={44} />
          </motion.span>
          <div>
            <div className="eyebrow">Nőnapra</div>
            <h3>Ajándékozz egészséget!</h3>
            <p>Ajándékutalvány bármelyik bérlethez és csomaghoz – a legjobb ajándék nőnapra. Február 14. és március 8. között az 5 és 10 alkalmas bérletre szóló utalvány mellé +1 ajándék edzés jár.</p>
          </div>
        </Reveal>
        <Reveal from="right">
          <NeonButton to="/ajandekutalvany" size="lg">Ajándékutalvány</NeonButton>
        </Reveal>
      </div>
    </section>
  )
}

function Stats() {
  const stats = [
    { n: 100, suf: '%', l: 'személyre szabott program' },
    { n: 12, suf: ' hét', l: 'a látványos változásig' },
    { n: 6, suf: ' hónap', l: 'céges elköteleződésig' },
    { n: 24, suf: ' óra', l: 'válaszidő' },
  ]
  return (
    <section className="stats">
      <div className="container stats-grid">
        {stats.map((s, i) => (
          <Reveal key={s.l} from="up" delay={i * 0.1} className="stat">
            <strong><Counter to={s.n} suffix={s.suf} /></strong>
            <span>{s.l}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function CompaniesPreview() {
  return (
    <section className="companies-preview">
      <div className="companies-bg" style={{ backgroundImage: `url(${img('p9769.jpg')})` }} aria-hidden />
      <div className="container companies-grid">
        <Reveal from="left" className="companies-title">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="companies-icon"
          >
            <Building2 size={56} strokeWidth={1.5} />
          </motion.div>
          <div>
            <div className="eyebrow">Cégeknek</div>
            <h3>Egészségesebb munkatársak = hatékonyabb vállalat</h3>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p>
              Vállalati személyi edzés programokkal segítek a munkatársak egészségének megőrzésében,
              energikusabbá tételében és a stressz csökkentésében.
            </p>
          </Reveal>
          <div className="month-bubbles">
            {[1, 3, 6].map((m, i) => (
              <motion.div
                key={m}
                className="month-bubble"
                initial={{ scale: 0, rotate: -90 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 + i * 0.15 }}
                whileHover={{ scale: 1.15, boxShadow: '0 0 40px #ff1f8f' }}
              >
                <strong>{m}</strong>
                <span>hónap</span>
              </motion.div>
            ))}
            <NeonButton to="/cegeknek" variant="ghost">Érdeklődöm</NeonButton>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <Page>
      <Hero />
      <Features />
      <Marquee items={['Erő', 'Kitartás', 'Energia', 'Egészség', 'Önbizalom', 'Eredmény', 'Motiváció']} />
      <ServicesPreview />
      <Featured />
      <Stats />
      <CompaniesPreview />
      <LeadMagnet />
      <GiftTeaser />
      <CtaBand />
    </Page>
  )
}
