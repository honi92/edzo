import { motion } from 'motion/react'
import { Check, Crown } from 'lucide-react'
import Reveal from './Reveal'
import TiltCard from './TiltCard'
import NeonButton from './NeonButton'
import { threeMonthPackages } from '../data/services'

// Az Alap / Komplex / Prémium / VIP 3 hónapos csomagok kártyái.
export default function PackagesGrid({ compact = false }) {
  return (
    <div className={`pkg-grid ${compact ? 'compact' : ''}`}>
      {threeMonthPackages.map((p, i) => (
        <Reveal key={p.key} from="flip" delay={i * 0.12}>
          <TiltCard className={`pkg-card pkg-${p.key} ${p.popular ? 'popular' : ''}`} max={8}>
            {p.popular && <span className="plan-badge">Legnépszerűbb</span>}
            {p.key === 'vip' && (
              <motion.span
                className="pkg-crown"
                animate={{ rotate: [-8, 8, -8], y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Crown size={28} />
              </motion.span>
            )}
            <span className="pkg-level">0{i}</span>
            <h3>{p.name}</h3>
            <p className="pkg-tagline">{p.tagline}</p>
            <div className="pkg-price">
              <strong>{p.price}</strong>
              <span>
                <s>{p.full}</s> · −15%
              </span>
              <em>vagy 3 × {p.monthly.replace('/hó', '')} · {p.perSession}</em>
            </div>
            {!compact && (
              <ul className="check-list">
                {p.features.map((f) => (
                  <li key={f}><Check size={18} strokeWidth={3} /> {f}</li>
                ))}
              </ul>
            )}
            <NeonButton
              to={compact ? '/szolgaltatasok/3-honapos-csomagok' : `/kapcsolat?csomag=3-honap-${p.key}`} variant={p.popular || p.key === 'vip' ? 'solid' : 'ghost'}>
              {compact ? 'Részletek' : 'Ezt választom'}
            </NeonButton>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  )
}
