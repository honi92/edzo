// Süti-hozzájárulás tárolása. Jelenleg az oldal csak a működéshez szükséges tárolást használ;
// ha később látogatottságmérés (pl. Google Analytics) vagy Facebook-pixel kerül fel, azt csak
// akkor szabad betölteni, ha hasConsent('statistics') / hasConsent('marketing') igaz.
import { useSyncExternalStore } from 'react'

const KEY = 'hn-cookie-consent'
const EVENT = 'hn-consent-change'

export function getConsent() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function setConsent(value) {
  localStorage.setItem(KEY, JSON.stringify({ ...value, date: new Date().toISOString() }))
  window.dispatchEvent(new Event(EVENT))
}

export function resetConsent() {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVENT))
}

export const hasConsent = (category) => !!getConsent()?.[category]

const subscribe = (cb) => {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

// A banner akkor látszik, ha még nem döntött a látogató.
export const useConsentDecided = () =>
  useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) !== null, () => true)
