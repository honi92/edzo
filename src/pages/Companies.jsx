import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, Battery, Brain, TrendingUp, ShieldCheck } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import TiltCard from '../components/TiltCard'
import NeonButton from '../components/NeonButton'
import CtaBand from '../components/CtaBand'
import Marquee from '../components/Marquee'
import PriceTable from '../components/PriceTable'
import { corporatePlans, powerFriday, img, CORPORATE_PRICE_NOTE } from '../data/services'

const benefits = [
  { icon: Battery, t: 'Több energia', d: 'Fittebb munkatársak, kevesebb délutáni holtpont.' },
  { icon: Brain, t: 'Kevesebb stressz', d: 'A rendszeres mozgás bizonyítottan csökkenti a kiégés kockázatát.' },
  { icon: ShieldCheck, t: 'Kevesebb betegszabadság', d: 'Erősebb immunrendszer, kevesebb hiányzás.' },
  { icon: TrendingUp, t: 'Jobb teljesítmény', d: 'Összetartóbb csapat, magasabb motiváció.' },
]

function Plans() {
  const [active, setActive] = useState(1)
  const plan = corporatePlans[active]
  return (
    <div className="plans">
      <div className="plan-switch">
        {corporatePlans.map((p, i) => (
          <button key={p.months} onClick={() => setActive(i)} className={active === i ? 'active' : ''}>
            {active === i && <motion.span layoutId="plan-pill" className="plan-pill" />}
            <span className="plan-switch-label">{p.months} hónap</span>
          </button>
        ))}
      </div>

      <div className="plans-grid">
        {corporatePlans.map((p, i) => (
          <Reveal key={p.months} from="flip" delay={i * 0.12}>
            <TiltCard className={`plan-card ${active === i ? 'active' : ''} ${p.popular ? 'popular' : ''}`}>
              <div onMouseEnter={() => setActive(i)}>
                {p.popular && <span className="plan-badge">Legnépszerűbb</span>}
                <div className="plan-months">
                  <strong>{p.months}</strong>
                  <span>hónap</span>
                </div>
                <h3>{p.name}</h3>
                <p className="muted">{p.d}</p>
                <div className="plan-prices">
                  <span>heti 1 alkalom <strong>{p.weekly1}</strong></span>
                  <span>heti 2 alkalom <strong>{p.weekly2}</strong></span>
                </div>
                <ul className="check-list">
                  {p.features.map((f) => (
                    <li key={f}><Check size={18} strokeWidth={3} /> {f}</li>
                  ))}
                </ul>
                <NeonButton to={`/kapcsolat?csomag=ceges-${p.months}-honap`} variant={p.popular ? 'solid' : 'ghost'}>
                  Ajánlatot kérek
                </NeonButton>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={plan.months}
          className="plan-summary"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <strong>{plan.months} hónapos elköteleződés:</strong> {plan.d}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export default function Companies() {
  return (
    <Page>
      <PageHero
        eyebrow="Cégeknek"
        title="Egészségesebb munkatársak ="
        script="hatékonyabb vállalat"
        sub="Vállalati személyi edzés programok 1, 3 és 6 hónapos elköteleződéssel – az irodátokban."
        image={img('p9581-iroda.jpg')}
        pos="center 30%"
      />
      <Marquee items={['Csapatépítés', 'Energia', 'Stresszkezelés', 'Egészség', 'Hatékonyság']} />

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Miért éri meg?" title="Befektetés a csapatodba" />
          <div className="benefits-grid">
            {benefits.map((b, i) => (
              <Reveal key={b.t} from="zoom" delay={i * 0.1} className="benefit">
                <motion.div
                  className="benefit-icon"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.7 }}
                >
                  <b.icon size={34} />
                </motion.div>
                <h4>{b.t}</h4>
                <p>{b.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionTitle
            eyebrow="Csomagok"
            title="Válassz elköteleződést"
            sub="Egy csoportra (max. 10 fő), hétköznap (hétfő–csütörtök), 60 percben. 10 fős csoportnál fejenként mindössze 4 300–5 300 Ft alkalmanként."
            center
          />
          <Plans />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Péntek délután" title={powerFriday.title} sub={powerFriday.d} />
          <div className="price-tables">
            <PriceTable
              title="Power Péntek árak"
              sub="egy csoportra, az irodátokban"
              cols={['Csomag', 'Ár', 'Fejenként']}
              rows={powerFriday.rows}
            />
            <PriceTable
              title="Kiegészítő szolgáltatások"
              sub="igény szerint"
              cols={['Szolgáltatás', 'Ár', 'Megjegyzés']}
              rows={[
                ['Próbaalkalom (60 perc, 10 főig)', '35 000 Ft', 'levonható, ha 2 héten belül szerződünk'],
                ['Előadás / workshop (45 perc)', '78 000 Ft', 'táplálkozás, stresszkezelés, tartás'],
                ['Frissítő csomag (10 főig)', '15 000 Ft', 'edzés utáni turmix mindenkinek'],
                ['Második csoport ugyanazon a napon', '−20%', 'a csomagárból'],
                ['Kiszállás Budapesten belül', 'az árban', 'az irodátokba'],
              ]}
            />
          </div>
          <p className="price-note">{CORPORATE_PRICE_NOTE} Több csoport, más létszám vagy vidéki helyszín esetén egyedi ajánlatot készítek.</p>
        </div>
      </section>
      <CtaBand />
    </Page>
  )
}
