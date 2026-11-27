import { motion } from 'motion/react'
import { Mail, MapPin, Phone } from 'lucide-react'
import NeonButton from './NeonButton'
import { CONTACT, telLink } from '../data/services'

export default function CtaBand() {
  return (
    <section className="cta-band">
      <div className="cta-stripes" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
      </div>
      <div className="container cta-inner">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
        >
          <motion.div
            className="cta-brush"
            variants={{
              hidden: { clipPath: 'inset(0 100% 0 0)', rotate: -8 },
              show: { clipPath: 'inset(0 0% 0 0)', rotate: -4 },
            }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          >
          <div className="cta-brush-shape">
          <span className="cta-small">Ne csak álmodj róla,</span>
          <motion.span
            className="cta-big"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            éld meg!
          </motion.span>
          </div>
          </motion.div>
        </motion.div>
        <div className="cta-side">
          <NeonButton to="/kapcsolat" size="lg">Időpontfoglalás</NeonButton>
          <div className="cta-contacts">
            <a href={`mailto:${CONTACT.email}`}><Mail size={18} /> {CONTACT.email}</a>
            {CONTACT.phone && <a href={telLink()}><Phone size={18} /> {CONTACT.phone}</a>}
            <span><MapPin size={18} /> {CONTACT.city}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
