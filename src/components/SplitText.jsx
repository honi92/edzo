import { motion } from 'motion/react'

// Szavanként, alulról felcsúszó szöveg.
export default function SplitText({ text, className = '', delay = 0, stagger = 0.08, inView = false }) {
  const words = text.split(' ')
  const trigger = inView
    ? { whileInView: 'show', viewport: { once: true, amount: 0.5 } }
    : { animate: 'show' }
  return (
    <motion.span
      className={`split ${className}`}
      initial="hidden"
      {...trigger}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span className="split-mask" key={i} aria-hidden>
          <motion.span
            className="split-word"
            variants={{
              hidden: { y: '110%', rotate: 8, opacity: 0 },
              show: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  )
}
