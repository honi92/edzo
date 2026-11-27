import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { CalendarHeart } from 'lucide-react'
import { useConsentDecided } from '../lib/consent'

// Mindig látható neon „Ingyenes konzultáció” gomb a sarokban.
export default function FloatingActions() {
  const decided = useConsentDecided()
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.div
      className={`fab ${decided ? '' : 'cookie-open'}`}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, type: 'spring', stiffness: 160, damping: 18 }}
    >
      <Link to="/kapcsolat?csomag=konzultacio" className={`fab-main ${compact ? 'compact' : ''}`}>
        <span className="fab-pulse" aria-hidden />
        <CalendarHeart size={20} />
        <span className="fab-label">Ingyenes konzultáció</span>
      </Link>
    </motion.div>
  )
}
