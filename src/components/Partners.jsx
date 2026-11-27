import { motion } from 'motion/react'
import { Handshake } from 'lucide-react'
import Icon from './Icon'
import Reveal from './Reveal'
import { partners } from '../data/services'

export default function Partners() {
  return (
    <section className="partners">
      <div className="container">
        <Reveal className="partners-head">
          <Handshake size={26} />
          <span>Együttműködő partnereim</span>
        </Reveal>
        <div className="partners-grid">
          {partners.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.1} from="up">
              <motion.div className="partner" whileHover={{ y: -6 }}>
                <span className="partner-icon"><Icon name={p.icon} size={24} /></span>
                <div>
                  <strong>{p.title}</strong>
                  <small>{p.d}</small>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
