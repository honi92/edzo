// Firebase kapcsolat (bejelentkezés + adatbázis). Ezt a modult mindig dinamikusan töltjük be
// (import('./firebase')), így a sima tartalmi oldalak nem töltik le a Firebase-t.
// A webes konfiguráció nem titkos: a hozzáférést a firestore.rules szabályai védik.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCVEAGMdaxcTC_5-UtBwTJyVfHaf6nDXII',
  authDomain: 'edzo-b2e30.firebaseapp.com',
  projectId: 'edzo-b2e30',
  storageBucket: 'edzo-b2e30.firebasestorage.app',
  messagingSenderId: '1056674234042',
  appId: '1:1056674234042:web:cabf4586eadd03d0984c83',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
auth.languageCode = 'hu'

export const db = getFirestore(app)

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export const watchAuth = (cb) => onAuthStateChanged(auth, cb)
export const loginWithGoogle = () => signInWithPopup(auth, provider)
export const logout = () => signOut(auth)

// Admin az, akinek az e-mail címével létezik dokumentum az admins gyűjteményben (a címet nem tároljuk a kódban).
// A tényleges jogosultságot a firestore.rules ellenőrzi; ez csak azt dönti el, mutassuk-e az admin felületet.
export async function checkAdmin(user) {
  if (!user?.email || !user.emailVerified) return false
  const snap = await getDoc(doc(db, 'admins', user.email))
  return snap.exists()
}
