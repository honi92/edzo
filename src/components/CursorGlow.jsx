import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

// Lágy neon fényfolt a háttérben, ami követi az egeret (csak egérrel használt eszközön).
export default function CursorGlow() {
  const [enabled] = useState(() => window.matchMedia('(pointer: fine)').matches)
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const bx = useSpring(x, { stiffness: 80, damping: 20 })
  const by = useSpring(y, { stiffness: 80, damping: 20 })

  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [enabled, x, y])

  if (!enabled) return null
  return <motion.div className="cursor-blob" style={{ x: bx, y: by }} />
}
