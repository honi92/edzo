import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Info, Check } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import PriceTable from '../components/PriceTable'
import NeonButton from '../components/NeonButton'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import CtaBand from '../components/CtaBand'
import { priceCategories, generalTerms } from '../data/prices'
import { PRICE_NOTE } from '../data/services'

export default function Prices() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const initial = priceCategories.findIndex((c) => `#${c.key}` === hash)
  const [active, setActive] = useState(initial >= 0 ? initial : 0)
  const cat = priceCategories[active]

  const select = (i) => {
    setActive(i)
    navigate(`#${priceCategories[i].key}`, { replace: true })
  }

  return (
    <Page>
      <PageHero
        eyebrow="Árak"
        title="Árlista"
        script="átláthatóan"
        sub="Ingyenes konzultáció, személyi edzés, 1 és 3 hónapos csomagok, páros, csoportos és céges edzés – minden ár egy helyen."
      />

      <section className="section prices-section">
        <div className="container">
          <div className="price-tabs" role="tablist">
            {priceCategories.map((c, i) => (
              <button
                key={c.key}
                role="tab"
                aria-selected={active === i}
                className={active === i ? 'active' : ''}
                onClick={() => select(i)}
              >
                {active === i && <motion.span layoutId="price-tab" className="plan-pill" />}
                <span className="plan-switch-label">{c.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35 }}
            >
              <div className="price-cat-head">
                <h2>{cat.title}</h2>
                <p>{cat.sub}</p>
              </div>
              <div className="price-tables">
                {cat.tables.map((t) => (
                  <PriceTable key={t.title} {...t} />
                ))}
              </div>
              {cat.notes && (
                <ul className="price-notes">
                  {cat.notes.map((n) => (
                    <li key={n}><Info size={16} /> {n}</li>
                  ))}
                </ul>
              )}
              <div className="center-row">
                {cat.link && <NeonButton to={cat.link.to} variant="ghost">{cat.link.label}</NeonButton>}
                <NeonButton to="/kapcsolat?csomag=konzultacio">Ingyenes konzultáció</NeonButton>
              </div>
            </motion.div>
          </AnimatePresence>
          <p className="price-note">{cat.priceNote || PRICE_NOTE}</p>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionTitle eyebrow="Feltételek" title="Jó tudni" />
          <ul className="check-list big terms-list">
            {generalTerms.map((t, i) => (
              <Reveal as="li" key={t} delay={i * 0.06}>
                <Check size={20} strokeWidth={3} /> {t}
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </Page>
  )
}
