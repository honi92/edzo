/**
 * HN Personal Training – automatikus 10%-os kupon + nyilvántartás
 *
 * Google Apps Script, egy Google Táblázathoz kötve (Bővítmények → Apps Script).
 * A weboldal feliratkozó űrlapja ide küldi az adatokat. A szkript:
 *   1. kiosztja a következő sorszámot (№ 0001, 0002, …) – zárolással, így két egyszerre
 *      érkező feliratkozó sem kaphatja ugyanazt;
 *   2. beírja a „Kuponok” lapra (sorszám, kód, név, e-mail, dátumok, beváltva igen/nem);
 *   3. elkészíti a kupont PDF-ben (HN10-0001 kóddal) és mellékletként elküldi a feliratkozónak;
 *   4. értesítést küld neked az új feliratkozóról.
 * Ugyanarra az e-mail címre nem ad ki új kupont, hanem a korábbit küldi el újra.
 *
 * Telepítés: lásd kupon/README.md
 */

const CONFIG = {
  // Ide jön az értesítő e-mail az új feliratkozókról.
  OWNER_EMAIL: 'info@honiedzo.hu',
  // Feladó neve a kupon e-mailben.
  SENDER_NAME: 'HN Personal Training',
  // Ha a szkriptet futtató Google fiókban az info@honiedzo.hu „Küldés másként” címként be van állítva,
  // írd ide, és a kupon erről a címről megy ki. Üresen a fiók saját címéről megy, a válaszcím ekkor is ez.
  FROM_ALIAS: '',
  REPLY_TO: 'info@honiedzo.hu',
  CODE_PREFIX: 'HN10-',
  VALID_DAYS: 60,
  // Saját kupondizájn: egy Google Diák (Slides) fájl azonosítója, amelyben a {{SORSZAM}}, {{KOD}},
  // {{NEV}} és {{ERVENYES}} helyőrzők szerepelnek. Üresen a beépített neon dizájn készül.
  SLIDES_TEMPLATE_ID: '',
  SHEET_NAME: 'Kuponok',
  WEBSITE: 'https://honiedzo.hu',
}

const HEADERS = [
  'Sorszám', 'Kuponkód', 'Név', 'E-mail', 'Kiadás dátuma', 'Érvényes eddig',
  'Hírlevél', 'Beváltva', 'Beváltás dátuma', 'Megjegyzés',
]

// ---------- Web app belépési pontok ----------

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}')
    const name = String(data['Név'] || data.name || '').trim().slice(0, 80)
    const email = String(data['Email'] || data.email || '').trim().toLowerCase().slice(0, 120)
    const wantsCoupon = String(data['Hírlevél (kupon, akciók)'] || data.news || '') === 'igen' || data.news === true
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'invalid-email' })

    let coupon = null
    if (wantsCoupon) coupon = issueCoupon(name, email)

    notifyOwner(data, coupon)
    return json({ ok: true, code: coupon ? coupon.code : null, serial: coupon ? coupon.serialText : null })
  } catch (err) {
    console.error(err)
    return json({ ok: false, error: String(err) })
  }
}

function doGet() {
  return json({ ok: true, service: 'hn-kupon' })
}

// ---------- Kupon kiadás ----------

function issueCoupon(name, email) {
  const sheet = getSheet()
  const lock = LockService.getScriptLock()
  lock.waitLock(30000)
  let row
  let reissued = false
  try {
    const values = sheet.getDataRange().getValues()
    const existing = values.slice(1).find((r) => String(r[3]).toLowerCase() === email)
    if (existing) {
      row = existing
      reissued = true
    } else {
      const last = values.slice(1).reduce((m, r) => Math.max(m, Number(r[0]) || 0), 0)
      const serial = last + 1
      const now = new Date()
      const until = new Date(now.getTime() + CONFIG.VALID_DAYS * 86400000)
      row = [serial, codeFor(serial), name, email, now, until, 'igen', 'nem', '', '']
      sheet.appendRow(row)
      const r = sheet.getLastRow()
      sheet.getRange(r, 5, 1, 2).setNumberFormat('yyyy.mm.dd.')
      sheet.getRange(r, 8).setDataValidation(yesNoRule())
      sheet.getRange(r, 9).setNumberFormat('yyyy.mm.dd.')
    }
    SpreadsheetApp.flush()
  } finally {
    lock.releaseLock()
  }

  const coupon = {
    serial: Number(row[0]),
    serialText: '№ ' + pad(row[0]),
    code: String(row[1]),
    name: String(row[2] || name),
    email,
    until: new Date(row[5]),
    reissued,
  }
  sendCoupon(coupon)
  return coupon
}

function codeFor(serial) {
  return CONFIG.CODE_PREFIX + pad(serial)
}

function pad(n) {
  return String(n).padStart(4, '0')
}

function fmtDate(d) {
  return Utilities.formatDate(d, 'Europe/Budapest', 'yyyy. MM. dd.')
}

// ---------- E-mailek ----------

function sendCoupon(c) {
  const pdf = buildCouponPdf(c)
  const first = c.name ? c.name.split(' ')[0] : ''
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#222;line-height:1.55">
      <p>Szia${first ? ' ' + escapeHtml(first) : ''}!</p>
      <p>Köszönöm a feliratkozást! Mellékletben küldöm a <b>10%-os kuponodat</b>.</p>
      <p style="font-size:18px">Kuponkód: <b style="color:#ff1f8f">${c.code}</b><br>
      <span style="color:#666;font-size:13px">Sorszám: ${c.serialText} · Érvényes: ${fmtDate(c.until)}-ig</span></p>
      <p style="color:#555;font-size:13px">A kupon az első vásárolt bérletre vagy 1 hónapos csomagra érvényes, a feliratkozástól
      számított ${CONFIG.VALID_DAYS} napig. Más kedvezménnyel nem vonható össze, és a 3 hónapos csomagokra nem vonatkozik.
      Beváltáskor kérlek, mondd be vagy mutasd meg a kuponkódot.</p>
      <p>Ha kérdésed van, csak válaszolj erre a levélre.</p>
      <p>Sportos üdvözlettel:<br><b>Horváth Nikoletta</b><br>HN Personal Training<br>
      <a href="${CONFIG.WEBSITE}">${CONFIG.WEBSITE.replace('https://', '')}</a></p>
    </div>`
  const opts = {
    name: CONFIG.SENDER_NAME,
    replyTo: CONFIG.REPLY_TO,
    htmlBody: html,
    attachments: [pdf],
  }
  const subject = `A 10%-os kuponod – ${c.code}`
  const plain = `Kuponkód: ${c.code} (${c.serialText}), érvényes: ${fmtDate(c.until)}-ig.`
  if (CONFIG.FROM_ALIAS) {
    GmailApp.sendEmail(c.email, subject, plain, Object.assign({ from: CONFIG.FROM_ALIAS }, opts))
  } else {
    MailApp.sendEmail(c.email, subject, plain, opts)
  }
}

function notifyOwner(data, coupon) {
  if (!CONFIG.OWNER_EMAIL) return
  const lines = Object.keys(data).filter((k) => k !== 'subject').map((k) => `${k}: ${data[k]}`)
  if (coupon) lines.push('', `Kupon: ${coupon.code} (${coupon.serialText})${coupon.reissued ? ' – újraküldve, már korábban kiadva' : ''}`)
  const subject = (data.subject || 'Új feliratkozó') + ' – ' + (data['Név'] || data['Email'] || '')
  MailApp.sendEmail(CONFIG.OWNER_EMAIL, subject, lines.join('\n'), { replyTo: data['Email'] || CONFIG.REPLY_TO })
}

// ---------- Kupon PDF ----------

function buildCouponPdf(c) {
  if (CONFIG.SLIDES_TEMPLATE_ID) return buildFromSlides(c)
  const html = couponHtml(c)
  return Utilities.newBlob(html, 'text/html', 'kupon.html').getAs('application/pdf').setName(`HN-kupon-${c.code}.pdf`)
}

function buildFromSlides(c) {
  const copy = DriveApp.getFileById(CONFIG.SLIDES_TEMPLATE_ID).makeCopy(`kupon-${c.code}`)
  try {
    const deck = SlidesApp.openById(copy.getId())
    deck.replaceAllText('{{SORSZAM}}', c.serialText)
    deck.replaceAllText('{{KOD}}', c.code)
    deck.replaceAllText('{{NEV}}', c.name || '')
    deck.replaceAllText('{{ERVENYES}}', fmtDate(c.until))
    deck.saveAndClose()
    return copy.getAs('application/pdf').setName(`HN-kupon-${c.code}.pdf`)
  } finally {
    copy.setTrashed(true)
  }
}

function couponHtml(c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: A5 landscape; margin: 0; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #0b0710; color: #fff; }
    .wrap { padding: 28px; }
    .card { border: 3px solid #ff1f8f; border-radius: 18px; padding: 26px 32px; background: #140812; }
    .top { width: 100%; border-collapse: collapse; }
    .brand { color: #ff1f8f; font-size: 13px; letter-spacing: 4px; font-weight: bold; }
    .serial { text-align: right; color: #ffb3d6; font-size: 14px; font-weight: bold; }
    .big { font-size: 92px; font-weight: bold; color: #ff1f8f; margin: 10px 0 0; line-height: 1; }
    .title { font-size: 26px; font-weight: bold; letter-spacing: 2px; margin: 4px 0 14px; }
    .code { display: inline-block; border: 2px dashed #ff1f8f; border-radius: 10px; padding: 10px 22px; font-size: 26px;
            font-weight: bold; letter-spacing: 3px; color: #fff; background: #2a0618; }
    .meta { color: #d9c9d8; font-size: 12px; margin-top: 14px; line-height: 1.5; }
    .name { color: #fff; font-size: 15px; margin-top: 12px; }
  </style></head><body><div class="wrap"><div class="card">
    <table class="top"><tr>
      <td class="brand">HN PERSONAL TRAINING</td>
      <td class="serial">Sorszám: ${c.serialText}</td>
    </tr></table>
    <div class="big">10%</div>
    <div class="title">KEDVEZMÉNY KUPON</div>
    <div class="code">${c.code}</div>
    ${c.name ? `<div class="name">Név: <b>${escapeHtml(c.name)}</b></div>` : ''}
    <div class="meta">
      Érvényes: ${fmtDate(c.until)}-ig · az első vásárolt bérletre vagy 1 hónapos csomagra.<br>
      Más kedvezménnyel nem vonható össze, a 3 hónapos csomagokra nem vonatkozik. Egy személy egyszer válthatja be.<br>
      ${CONFIG.WEBSITE.replace('https://', '')} · ${CONFIG.REPLY_TO}
    </div>
  </div></div></body></html>`
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch])
}

// ---------- Táblázat ----------

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME)
  if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME)
  if (sheet.getLastRow() === 0) setupSheet(sheet)
  return sheet
}

function setupSheet(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#ff1f8f').setFontColor('#ffffff')
  sheet.setFrozenRows(1)
  sheet.setColumnWidths(1, HEADERS.length, 130)
  sheet.setColumnWidth(4, 220)
  sheet.setColumnWidth(10, 260)
  const yes = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('igen').setBackground('#c8f7d4')
    .setRanges([sheet.getRange('H2:H')]).build()
  sheet.setConditionalFormatRules([yes])
  buildSummary(sheet.getParent())
}

function yesNoRule() {
  return SpreadsheetApp.newDataValidation().requireValueInList(['nem', 'igen'], true).build()
}

// Összesítő lap: kiadott és beváltott kuponok száma, beváltási arány.
function buildSummary(ss) {
  let s = ss.getSheetByName('Összesítő')
  if (!s) s = ss.insertSheet('Összesítő')
  const k = CONFIG.SHEET_NAME
  s.getRange('A1:B5').setValues([
    ['Kiadott kuponok', `=COUNTA('${k}'!A2:A)`],
    ['Beváltott kuponok', `=COUNTIF('${k}'!H2:H,"igen")`],
    ['Beváltási arány', `=IFERROR(B2/B1,0)`],
    ['Utoljára kiadott sorszám', `=IFERROR(MAX('${k}'!A2:A),0)`],
    ['Lejárt, be nem váltott', `=COUNTIFS('${k}'!F2:F,"<"&TODAY(),'${k}'!H2:H,"nem")`],
  ])
  s.getRange('A1:A5').setFontWeight('bold')
  s.getRange('B3').setNumberFormat('0%')
  s.setColumnWidth(1, 220)
}

// Egyszer futtasd kézzel a szerkesztőből: létrehozza a lapokat és engedélyt kér a levélküldéshez.
function setup() {
  getSheet()
  buildSummary(SpreadsheetApp.getActiveSpreadsheet())
}

// Próba: küld egy kupont magadnak (a táblázatba is bekerül, utána törölheted a sort).
function testCoupon() {
  issueCoupon('Teszt Elek', CONFIG.OWNER_EMAIL)
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
