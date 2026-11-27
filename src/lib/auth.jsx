// Bejelentkezési állapot az egész oldalnak.
// A Firebase csak akkor töltődik be, ha kell: a foglalási/admin oldalakon, belépéskor, vagy ha a látogató
// korábban már bejelentkezett ezen a gépen (hn-auth jelző). Így a tartalmi oldalak könnyűek maradnak.
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'

const AuthDialog = lazy(() => import('../components/AuthDialog'))

const FLAG = 'hn-auth'
const readFlag = () => {
  try {
    return localStorage.getItem(FLAG) === '1'
  } catch {
    return false
  }
}
const writeFlag = (on) => {
  try {
    if (on) localStorage.setItem(FLAG, '1')
    else localStorage.removeItem(FLAG)
  } catch {
    /* privát mód: nem baj */
  }
}

let fbPromise
export const loadFirebase = () => (fbPromise ??= import('./firebase'))

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const { pathname } = useLocation()
  const [active, setActive] = useState(readFlag)
  const [state, setState] = useState({ user: null, isAdmin: false, ready: false, rev: 0 })
  const [dialogOpen, setDialogOpen] = useState(false)
  const waiter = useRef(null)

  const needsAuth = active || pathname.startsWith('/foglalas') || pathname.startsWith('/admin')
  useEffect(() => {
    if (needsAuth && !active) setActive(true)
  }, [needsAuth, active])

  useEffect(() => {
    if (!active) return
    let cancelled = false
    let unsub
    loadFirebase().then((fb) => {
      if (cancelled) return
      unsub = fb.watchAuth(async (user) => {
        if (!user) {
          writeFlag(false)
          setState((s) => ({ user: null, isAdmin: false, ready: true, rev: s.rev + 1 }))
          return
        }
        writeFlag(true)
        fb.ensureProfile(user).catch(() => {})
        const isAdmin = await fb.checkAdmin(user).catch(() => false)
        setState((s) => ({ user, isAdmin, ready: true, rev: s.rev + 1 }))
        if (waiter.current) {
          waiter.current(true)
          waiter.current = null
          setDialogOpen(false)
        }
      })
    })
    return () => {
      cancelled = true
      unsub?.()
    }
  }, [active])

  // Megnyitja a belépő ablakot; true-val tér vissza, ha belépett, false-szal, ha bezárta.
  const login = useCallback(() => {
    setActive(true)
    loadFirebase()
    setDialogOpen(true)
    return new Promise((resolve) => {
      waiter.current?.(false)
      waiter.current = resolve
    })
  }, [])

  const closeDialog = useCallback(() => {
    setDialogOpen(false)
    waiter.current?.(false)
    waiter.current = null
  }, [])

  const logout = useCallback(async () => {
    const fb = await loadFirebase()
    await fb.logout()
  }, [])

  // E-mail megerősítés után: friss felhasználói adat és token.
  const refresh = useCallback(async () => {
    const fb = await loadFirebase()
    const user = await fb.refreshUser()
    const isAdmin = await fb.checkAdmin(user).catch(() => false)
    setState((s) => ({ ...s, user, isAdmin, rev: s.rev + 1 }))
    return user
  }, [])

  // Ha a Firebase még nem töltött be (sima oldalon, sosem lépett be), a látogató kijelentkezettnek számít.
  const ready = active ? state.ready : true
  return (
    <AuthCtx.Provider value={{ ...state, ready, login, logout, refresh }}>
      {children}
      <Suspense fallback={null}>
        <AnimatePresence>{dialogOpen && <AuthDialog key="auth" onClose={closeDialog} />}</AnimatePresence>
      </Suspense>
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
