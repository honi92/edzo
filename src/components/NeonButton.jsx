import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { ChevronRight } from 'lucide-react'

// Mágneses gomb: a kurzor felé húzódik, hover-re fényes csík fut át rajta.
export default function NeonButton({ to, href, children, variant = 'solid', size = 'md', onClick, type, disabled, external = false }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 15 })
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 15 })

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.3)
    y.set((e.clientY - r.top - r.height / 2) * 0.4)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  const inner = (
    <>
      <span className="btn-shine" />
      <span className="btn-label">{children}</span>
      <ChevronRight className="btn-icon" size={18} strokeWidth={3} />
    </>
  )
  const props = {
    className: `btn btn-${variant} btn-${size}`,
    onMouseMove: move,
    onMouseLeave: leave,
    onClick,
  }

  return (
    <motion.span ref={ref} style={{ x, y, display: 'inline-block' }} whileTap={{ scale: 0.94 }}>
      {to ? (
        <Link to={to} {...props}>{inner}</Link>
      ) : href ? (
        <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>
      ) : (
        <button type={type || 'button'} disabled={disabled} {...props}>{inner}</button>
      )}
    </motion.span>
  )
}
