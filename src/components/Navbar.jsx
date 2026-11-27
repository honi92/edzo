import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Menu, X } from 'lucide-react'
import SocialLinks from './SocialLinks'
import AuthButton from './AuthButton'
import { img } from '../data/services'

const links = [
  { to: '/foglalas', label: 'Foglalás' },
  { to: '/szolgaltatasok', label: 'Szolgáltatások' },
  { to: '/arak', label: 'Árak' },
  { to: '/cegeknek', label: 'Cégeknek' },
  { to: '/ajandekutalvany', label: 'Ajándékutalvány' },
  { to: '/ingyenes-anyagok', label: 'Ingyenes anyagok' },
  { to: '/rolam', label: 'Rólam' },
  { to: '/kapcsolat', label: 'Kapcsolat' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  // Nyitott menünél az oldal nem görgethető, így a menü nem csúszik össze.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-lock', open)
    return () => document.documentElement.classList.remove('menu-lock')
  }, [open])

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <motion.header
      className={`nav ${scrolled ? 'scrolled' : ''} ${open ? 'menu-open' : ''}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container nav-inner">
        <Link to="/" className="nav-logo" aria-label="Kezdőlap">
          <motion.img
            src={img('logo.png')}
            alt="HN logó"
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.8 }}
          />
        </Link>

        <nav className="nav-links">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={isActive(l.to) ? 'active' : ''}>
              {l.label}
              {isActive(l.to) && <motion.span layoutId="nav-underline" className="nav-underline" />}
            </NavLink>
          ))}
        </nav>

        <div className="nav-cta">
          <SocialLinks />
          <AuthButton />
        </div>
        <SocialLinks className="nav-social-mobile" />
        <AuthButton className="nav-auth-mobile" />

        <button className="nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Menü">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="mobile-menu"
                initial={{ clipPath: 'circle(0% at 100% 0%)' }}
                animate={{ clipPath: 'circle(150% at 100% 0%)' }}
                exit={{ clipPath: 'circle(0% at 100% 0%)' }}
                transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
              >
                {links.map((l, i) => (
                  <motion.div
                    key={l.to}
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.07 }}
                  >
                    <NavLink to={l.to} className={isActive(l.to) ? 'active' : ''} onClick={() => setOpen(false)}>
                      {l.label}
                    </NavLink>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </motion.header>
  )
}
