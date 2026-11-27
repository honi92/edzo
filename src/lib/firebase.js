// Firebase kapcsolat (bejelentkezés + adatbázis + szerverfüggvények). Ezt a modult mindig dinamikusan töltjük be
// (import('./firebase')), így a sima tartalmi oldalak nem töltik le a Firebase-t.
// A webes konfiguráció nem titkos: a hozzáférést a firestore.rules és a szerverfüggvények védik.
import { initializeApp } from 'firebase/app'
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendEmailVerification,
  sendPasswordResetEmail, reload,
} from 'firebase/auth'
import { doc, getDoc, getFirestore, setDoc, serverTimestamp } from 'firebase/firestore'
import { getFunctions, httpsCallable } from 'firebase/functions'

const firebaseConfig = {
  apiKey: 'AIzaSyCVEAGMdaxcTC_5-UtBwTJyVfHaf6nDXII',
  // Saját bejelentkező cím: így a Google-ablakban „Tovább ide: belepes.honiedzo.hu” látszik.
  // (Firebase Hosting egyéni domain, CNAME → edzo-b2e30.web.app; Google Cloudban engedélyezett redirect URI.)
  authDomain: 'belepes.honiedzo.hu',
  projectId: 'edzo-b2e30',
  storageBucket: 'edzo-b2e30.firebasestorage.app',
  messagingSenderId: '1056674234042',
  appId: '1:1056674234042:web:cabf4586eadd03d0984c83',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
auth.languageCode = 'hu'
export const db = getFirestore(app)
const functions = getFunctions(app, 'europe-west3')

// Szerverfüggvény hívása; a hibaüzenet (magyarul) a szerverről jön.
export async function call(name, data) {
  try {
    const res = await httpsCallable(functions, name)(data)
    return res.data
  } catch (e) {
    const msg = e?.message && !/^internal$/i.test(e.message) ? e.message : 'Valami hiba történt. Kérlek, próbáld újra!'
    throw Object.assign(new Error(msg), { code: e?.code })
  }
}

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export const watchAuth = (cb) => onAuthStateChanged(auth, cb)
export const loginWithGoogle = () => signInWithPopup(auth, provider)
export const logout = () => signOut(auth)

const continueUrl = () => ({ url: `${window.location.origin}/foglalas` })

export const loginWithEmail = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password)
export async function registerWithEmail(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(cred.user, { displayName: name.trim() })
  await sendEmailVerification(cred.user, continueUrl()).catch(() => sendEmailVerification(cred.user))
  return cred.user
}
export const resendVerification = () =>
  sendEmailVerification(auth.currentUser, continueUrl()).catch(() => sendEmailVerification(auth.currentUser))
export const resetPassword = (email) =>
  sendPasswordResetEmail(auth, email.trim(), continueUrl()).catch(() => sendPasswordResetEmail(auth, email.trim()))
// Megerősítés után frissíteni kell a felhasználót és a tokent, hogy a szerver is lássa.
export async function refreshUser() {
  await reload(auth.currentUser)
  await auth.currentUser.getIdToken(true)
  return auth.currentUser
}

// Profil létrehozása / frissítése belépéskor, hogy a vendéglistában megjelenjen.
export async function ensureProfile(user) {
  if (!user?.email) return
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  if (snap.exists() && snap.data().name) return
  await setDoc(ref, { name: user.displayName || '', email: user.email, updatedAt: serverTimestamp() }, { merge: true })
}

// Admin az, akinek az e-mail címével létezik dokumentum az admins gyűjteményben (a címet nem tároljuk a kódban).
// A tényleges jogosultságot a firestore.rules és a szerverfüggvények ellenőrzik.
export async function checkAdmin(user) {
  if (!user?.email || !user.emailVerified) return false
  const snap = await getDoc(doc(db, 'admins', user.email))
  return snap.exists()
}
