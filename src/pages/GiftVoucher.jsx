import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { Gift, Ticket, Heart, CalendarCheck } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import TiltCard from '../components/TiltCard'
import NeonButton from '../components/NeonButton'
import CtaBand from '../components/CtaBand'
import { img, services } from '../data/services'

const groupSoon = !!services.find((s) => s.slug === 'csoportos-edzesek')?.comingSoon

// TODO: a „HN AJÁNDÉKUTALVÁNY WEBOLDALRA” png-re cserélni (public/img/ mappába másolva)
const GIFT_HERO = 'p9771.jpg'

const options = [
  { t: 'Próbaedzés', d: 'Felmérés + teljes edzés – tökéletes első lépés.', p: '8 000 Ft' },
  { t: '5 alkalmas bérlet', d: '5 × 60 perc személyi edzés, 4 hétig érvényes.', p: '44 500 Ft' },
  { t: '10 alkalmas bérlet', d: '10 × 60 perc személyi edzés, 6 hétig érvényes.', p: '85 000 Ft' },
  // A csoportos bérlet csak az órák indulása után kerül vissza (lásd services.js → comingSoon).
  ...(groupSoon ? [] : [{ t: 'Csoportos bérlet', d: 'Köredzés és GymStick, 4 / 8 / 12 alkalom.', p: '14 000 Ft-tól' }]),
  { t: '1 hónapos csomag', d: 'Alap, Prémium vagy VIP – 12 edzés.', p: '99 000 Ft-tól' },
  { t: '3 hónapos csomag', d: 'A nagy változás ajándéka – 36 edzés.', p: '279 000 Ft-tól' },
]

const steps = [
  { icon: Ticket, t: 'Válassz', d: 'Bármelyik bérletet vagy csomagot választhatod.' },
  { icon: Heart, t: 'Névre szóló utalvány', d: 'A megajándékozott nevére állítom ki, szép, nyomtatható formában.' },
  { icon: CalendarCheck, t: 'Beváltás', d: 'Ajándékutalvánnyal vásárolt bérlet esetén az első edzést a vásárlástól számított 2 hónapon belül kell elkezdeni (csoportos bérletnél 30 napon belül); a bérlet érvényessége az első alkalomtól számít.' },
]

function Voucher() {
  const ref = useRef(null)
  const mx = useMotionValue(0.5)
  const shine = useTransform(mx, [0, 1], ['-30%', '130%'])
  const rot = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 150, damping: 15 })
  return (
    <motion.div
      ref={ref}
      className="voucher"
      style={{ rotateY: rot, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
      }}
      onMouseLeave={() => mx.set(0.5)}
      initial={{ rotateX: 70, opacity: 0, y: 60 }}
      animate={{ rotateX: 0, opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span className="voucher-shine" style={{ left: shine }} />
      <img src={img('logo.png')} alt="" className="voucher-logo" />
      <div className="voucher-body">
        <span className="voucher-eyebrow">HN Personal Training</span>
        <strong>Ajándékutalvány</strong>
        <span className="voucher-script">Egészséget ajándékba!</span>
        <span className="voucher-line">Neked szól: ____________________</span>
      </div>
      <motion.span
        className="voucher-ribbon"
        animate={{ rotate: [0, 6, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <Gift size={34} />
      </motion.span>
    </motion.div>
  )
}

// Hulló ajándékcsomagok és masnik.
function Bow({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M12 12 4 7v10l8-5Z" />
      <path d="M12 12l8-5v10l-8-5Z" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <path d="M11 14l-3 7M13 14l3 7" />
    </svg>
  )
}

function FallingGifts() {
  return (
    <div className="snow" aria-hidden>
      {Array.from({ length: 20 }).map((_, i) => {
        const size = 14 + (i % 4) * 6
        return (
          <span
            key={i}
            className={i % 2 ? 'fall-bow' : 'fall-gift'}
            style={{ left: `${(i * 53) % 100}%`, animationDelay: `${-i * 0.9}s`, animationDuration: `${9 + (i % 5) * 2}s` }}
          >
            {i % 2 ? <Bow size={size} /> : <Gift size={size} />}
          </span>
        )
      })}
    </div>
  )
}

export default function GiftVoucher() {
  return (
    <Page>
      <PageHero
        eyebrow="Ajándékutalvány"
        title="Ajándékozz"
        script="egészséget!"
        sub="Névre szóló ajándékutalvány bármelyik bérlethez és csomaghoz – a legjobb ajándék nőnapra, születésnapra, bármikor."
        image={img(GIFT_HERO)}
        pos="center top"
        lower
      />

      <section className="section gift-section">
        <FallingGifts />
        <div className="container gift-grid">
          <Voucher />
          <div>
            <SectionTitle eyebrow="Nőnapra" title="Az ajándék, ami tényleg megváltoztat valamit" />
            <Reveal>
              <p className="detail-desc">
                Egy ajándékutalvány nem a fiókban végzi: erőt, energiát és önbizalmat ad. Válaszd ki a bérletet vagy
                csomagot, én pedig a megajándékozott nevére kiállítom az utalványt.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="detail-desc">
                <strong>Nőnapi akció:</strong> február 14. és március 8. között az 5 és 10 alkalmas bérletre szóló
                utalvány mellé +1 ajándék edzés jár.
              </p>
            </Reveal>
            <div className="hero-actions">
              <NeonButton to="/kapcsolat?csomag=ajandekutalvany" size="lg">Utalványt kérek</NeonButton>
              <NeonButton to="/ingyenes-anyagok" variant="ghost" size="lg">Értesítést kérek</NeonButton>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionTitle eyebrow="Miből választhatsz?" title="Bármelyik bérlethez és csomaghoz" center />
          <div className="cards-grid cards-3">
            {options.map((o, i) => (
              <Reveal key={o.t} from="flip" delay={(i % 3) * 0.1}>
                <TiltCard className="tier-card gift-card">
                  <Gift className="gift-card-icon" size={28} />
                  <h3>{o.t}</h3>
                  <p>{o.d}</p>
                  <p className="tier-price"><strong>{o.p}</strong></p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Hogyan működik?" title="Három egyszerű lépés" center />
          <div className="benefits-grid cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.t} from="zoom" delay={i * 0.12} className="benefit">
                <motion.div className="benefit-icon" whileHover={{ rotate: 360 }} transition={{ duration: 0.7 }}>
                  <s.icon size={34} />
                </motion.div>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </Reveal>
            ))}
          </div>
          <p className="price-note">Az utalvány névre szóló, nem átruházható. Árak: 2027. március 1-től visszavonásig érvényesek.</p>
        </div>
      </section>
      <CtaBand />
    </Page>
  )
}
