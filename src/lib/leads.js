// Űrlapadatok továbbítása a szerverre (functions/index.js → submitLead).
// A szerver e-mailt küld az info@honiedzo.hu címre, a feliratkozónak pedig kiküldi a 10%-os kupont.
// A Firebase-t csak beküldéskor töltjük be, így a tartalmi oldalak gyorsak maradnak.
//
// data: { type: 'contact' | 'subscribe', name, email, phone?, pkg?, message?, news?, consent: true, website? (csapda) }
// Visszatérés: { ok: true, code: 'HN10-0001' | null } – hiba esetén kivételt dob, magyar üzenettel.
export async function submitLead(data) {
  const { call } = await import('./firebase')
  return call('submitLead', data)
}
