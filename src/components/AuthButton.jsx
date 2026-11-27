import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarCheck, LayoutDashboard, LogIn, LogOut, UserRound } from 'lucide-react'
import { useAuth } from '../lib/auth'

// Belépés gomb / profil menü a menüsorban.
export default function AuthButton({ className = '' }) {
  const { user, isAdmin, ready, login, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  if (!ready) return <span className={`auth-btn ${className}`} aria-hidden />

  if (!user) {
    return (
      <button className={`auth-btn ${className}`} onClick={login} aria-label="Belépés" title="Belépés Google-fiókkal">
        <LogIn size={17} />
      </button>
    )
  }

  const initial = (user.displayName || user.email || '?').trim()[0].toUpperCase()
  return (
    <div className={`auth-menu-wrap ${className}`} ref={ref}>
      <button className="auth-btn auth-avatar" onClick={() => setOpen((o) => !o)} aria-label="Fiók" aria-expanded={open}>
        {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span>{initial}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="auth-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <div className="auth-menu-head">
              <UserRound size={16} />
              <span>
                <strong>{user.displayName || 'Fiókom'}</strong>
                <small>{user.email}</small>
              </span>
            </div>
            <Link to="/foglalas"><CalendarCheck size={16} /> Foglalás és foglalásaim</Link>
            {isAdmin && <Link to="/admin"><LayoutDashboard size={16} /> Admin felület</Link>}
            <button onClick={logout}><LogOut size={16} /> Kijelentkezés</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
