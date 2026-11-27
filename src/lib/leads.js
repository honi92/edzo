// Űrlapadatok továbbítása.
// LEAD_ENDPOINT: a kupon/Code.gs Google Apps Script webalkalmazás URL-je (…/exec). Ha be van állítva,
// a feliratkozó automatikusan egyedi sorszámú 10%-os kupont kap e-mailben, és bekerül a nyilvántartó
// táblázatba. Amíg üres, a látogató levelezője nyílik meg előre kitöltött üzenettel.
import { CONTACT } from '../data/services'

export const LEAD_ENDPOINT = ''

// Visszatérés: { mode: 'sent' | 'mailto', code?: 'HN10-0001' }
export async function submitLead({ subject, fields }) {
  if (LEAD_ENDPOINT) {
    try {
      return await postLead(subject, fields)
    } catch {
      // Ha a szkript nem elérhető, ne vesszen el az üzenet: levelezős tartalék.
    }
  }
  const body = Object.entries(fields)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
  window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return { mode: 'mailto' }
}

async function postLead(subject, fields) {
  // text/plain: így a böngésző nem küld CORS előkérést, amit az Apps Script nem tud kezelni.
  const res = await fetch(LEAD_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ subject, ...fields }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json().catch(() => ({}))
  if (data.ok === false) throw new Error(data.error || 'hiba')
  return { mode: 'sent', code: data.code || null }
}
