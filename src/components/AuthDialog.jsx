import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { X, Mail } from 'lucide-react'
import NeonButton from './NeonButton'
import { loadFirebase } from '../lib/auth'

const ERRORS = {
  'auth/invalid-credential': 'Hibás e-mail-cím vagy jelszó.',
  'auth/wrong-password': 'Hibás e-mail-cím vagy jelszó.',
  'auth/user-not-found': 'Ezzel az e-mail-címmel még nincs fiók – regisztrálj!',
  'auth/email-already-in-use': 'Ezzel az e-mail-címmel már van fiók. Lépj be, vagy kérj új jelszót.',
  'auth/weak-password': 'A jelszó legalább 6 karakter legyen.',
  'auth/invalid-email': 'Érvénytelen e-mail-cím.',
  'auth/too-many-requests': 'Túl sok próbálkozás. Kérlek, próbáld újra pár perc múlva.',
  'auth/popup-blocked': 'A böngésző letiltotta a felugró ablakot. Engedélyezd ennél az oldalnál, és próbáld újra.',
  'auth/account-exists-with-different-credential': 'Ezzel az e-mail-címmel más módon regisztráltál – próbáld a másik belépési módot.',
  'auth/network-request-failed': 'Nincs internetkapcsolat. Próbáld újra!',
}
const SILENT = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']
const msgOf = (e) => ERRORS[e?.code] || 'Nem sikerült. Kérlek, próbáld újra!'

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export default function AuthDialog({ onClose }) {
  const [mode, setMode] = useState('login') // login | register | reset
  const [f, setF] = useState({ name: '', email: '', password: '', terms: false })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const run = async (fn) => {
    setErr('')
    setInfo('')
    setBusy(true)
    try {
      await fn(await loadFirebase())
    } catch (e) {
      if (!SILENT.includes(e?.code)) setErr(msgOf(e))
      if (!ERRORS[e?.code] && !SILENT.includes(e?.code)) console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const google = () => run((fb) => fb.loginWithGoogle())
  const submit = (e) => {
    e.preventDefault()
    if (mode === 'login') return run((fb) => fb.loginWithEmail(f.email, f.password))
    if (mode === 'register') {
      if (f.name.trim().length < 2) return setErr('Add meg a neved.')
      return run((fb) => fb.registerWithEmail(f.name, f.email, f.password))
    }
    return run(async (fb) => {
      await fb.resetPassword(f.email)
      setInfo('Ha van fiók ezzel a címmel, elküldtük a jelszó-visszaállító levelet. Nézd meg a postafiókod (a Spam mappát is)!')
    })
  }

  const switchTo = (m) => {
    setMode(m)
    setErr('')
    setInfo('')
  }

  return (
    <motion.div className="bk-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="bk-dialog auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="bk-close" aria-label="Bezárás" onClick={onClose}><X /></button>
        <h3 id="auth-title">{mode === 'register' ? 'Regisztráció' : mode === 'reset' ? 'Új jelszó' : 'Belépés'}</h3>

        {mode !== 'reset' && (
          <>
            <button type="button" className="auth-google" onClick={google} disabled={busy}>
              <GoogleLogo /> Folytatás Google-fiókkal
            </button>
            <div className="auth-or"><span>vagy e-mail-címmel</span></div>
          </>
        )}

        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label className="field">
              <input required maxLength={100} value={f.name} onChange={set('name')} placeholder=" " autoComplete="name" />
              <span>Teljes név</span>
            </label>
          )}
          <label className="field">
            <input required type="email" value={f.email} onChange={set('email')} placeholder=" " autoComplete="email" />
            <span>E-mail-cím</span>
          </label>
          {mode !== 'reset' && (
            <label className="field">
              <input
                required
                type="password"
                minLength={6}
                value={f.password}
                onChange={set('password')}
                placeholder=" "
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
              <span>Jelszó{mode === 'register' ? ' (min. 6 karakter)' : ''}</span>
            </label>
          )}
          {mode === 'register' && (
            <label className="check">
              <input type="checkbox" required checked={f.terms} onChange={set('terms')} />
              <span>
                Elfogadom az <Link to="/aszf" target="_blank">ÁSZF-et</Link> és az{' '}
                <Link to="/adatkezeles" target="_blank">Adatkezelési tájékoztatót</Link>.
              </span>
            </label>
          )}
          {err && <p className="bk-error">{err}</p>}
          {info && <p className="auth-info"><Mail size={16} /> {info}</p>}
          <NeonButton type="submit" disabled={busy}>
            {busy ? 'Egy pillanat…' : mode === 'register' ? 'Regisztrálok' : mode === 'reset' ? 'Levél küldése' : 'Belépés'}
          </NeonButton>
        </form>

        <div className="auth-switch">
          {mode === 'login' && (
            <>
              <button type="button" onClick={() => switchTo('register')}>Még nincs fiókod? <strong>Regisztrálj</strong></button>
              <button type="button" onClick={() => switchTo('reset')}>Elfelejtetted a jelszavad?</button>
            </>
          )}
          {mode !== 'login' && (
            <button type="button" onClick={() => switchTo('login')}>← Vissza a belépéshez</button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
