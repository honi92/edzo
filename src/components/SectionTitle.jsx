import { motion } from 'motion/react'
import SplitText from './SplitText'

export default function SectionTitle({ eyebrow, title, sub, center = false }) {
  return (
    <div className={`section-title ${center ? 'center' : ''}`}>
      <motion.div
        className="eyebrow"
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <motion.span
          className="eyebrow-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        {eyebrow}
      </motion.div>
      <h2>
        <SplitText text={title} inView />
      </h2>
      {sub && (
        <motion.p
          className="lead"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          {sub}
        </motion.p>
      )}
    </div>
  )
}
