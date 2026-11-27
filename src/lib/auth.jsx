// Bejelentkezési állapot az egész oldalnak.
// A Firebase csak akkor töltődik be, ha kell: a foglalási/admin oldalakon, belépéskor, vagy ha a látogató
// korábban már bejelentkezett ezen a gépen (hn-auth jelző). Így a tartalmi oldalak könnyűek maradnak.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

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
  const [state, setState] = useState({ user: null, isAdmin: false, ready: false })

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
          setState({ user: null, isAdmin: false, ready: true })
          return
        }
        writeFlag(true)
        const isAdmin = await fb.checkAdmin(user).catch(() => false)
        setState({ user, isAdmin, ready: true })
      })
    })
    return () => {
      cancelled = true
      unsub?.()
    }
  }, [active])

  const login = useCallback(async () => {
    setActive(true)
    const fb = await loadFirebase()
    try {
      await fb.loginWithGoogle()
      return true
    } catch (e) {
      if (e?.code === 'auth/popup-blocked') {
        alert('A böngésző letiltotta a bejelentkező ablakot. Engedélyezd a felugró ablakokat ehhez az oldalhoz, és próbáld újra.')
      } else if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request') {
        alert('Nem sikerült a bejelentkezés. Kérlek, próbáld újra!')
        console.error(e)
      }
      return false
    }
  }, [])

  const logout = useCallback(async () => {
    const fb = await loadFirebase()
    await fb.logout()
  }, [])

  // Ha a Firebase még nem töltött be (sima oldalon, sosem lépett be), a látogató kijelentkezettnek számít.
  const ready = active ? state.ready : true
  return <AuthCtx.Provider value={{ ...state, ready, login, logout }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
