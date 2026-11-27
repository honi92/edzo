// Teljes árlista a HN Personal Training 2027-es árlistái alapján (egyéni, páros, csoportos, céges).
import { services, powerFriday, CORPORATE_PRICE_NOTE } from './services.js'

const svc = (slug) => services.find((s) => s.slug === slug)

const pkgCols = ['Csomag', 'Tartalom', 'Teljes ár', 'Bérletár', 'Edzésenként']

export const priceCategories = [
  {
    key: 'alkalmi',
    label: 'Alkalmi & bérlet',
    title: 'Alkalmi és bérletes személyi edzés',
    sub: 'Rugalmas lehetőség, ha még nem szeretnél havi csomagot választani.',
    tables: [svc('konzultacio').priceTable, ...svc('szemelyre-szabott-edzes').priceTables],
    notes: [
      'Az 5 alkalmas bérlet 4 hétig, a 10 alkalmas 6 hétig érvényes az első alkalomtól számítva; a megvásárlástól számított 30 napon belül meg kell kezdeni.',
      'Joker: bérletenként egyszer a későn lemondott alkalom sem vész el.',
      'Partnerkedvezmény az 5 és 10 alkalmas bérletekre nem jár.',
    ],
  },
  {
    key: '1-honap',
    label: '1 hónapos csomagok',
    title: '1 hónapos csomagok',
    sub: 'Személyi edzés · 60 perc · heti 3 alkalom · 1 hónap = 12 edzés · 10% bérletkedvezmény',
    tables: [
      {
        title: '1 hónapos ajánlat',
        cols: pkgCols,
        rows: [
          ['Alap', '12 személyi edzés', '110 000 Ft', '99 000 Ft', '≈ 8 250 Ft'],
          ['Komplex', '12 edzés + vitamin-kisokos + táplálkozási iránymutatás', '130 000 Ft', '117 000 Ft', '≈ 9 750 Ft'],
          ['Prémium', 'Komplex + személyre szabott étrend 1 hónapra', '170 000 Ft', '153 000 Ft', '≈ 12 750 Ft'],
          ['VIP', 'Prémium + vitaminok, edzés előtti ital és fehérjeturmix', '224 000 Ft', '202 000 Ft', '≈ 16 800 Ft'],
        ],
      },
    ],
    notes: [
      'Személyre szabott étrend: kalóriaszükséglet, makrók, napi menük, bevásárlólista, étkezési napló átnézése.',
      'VIP: teljes vitamincsomag 1 hónapra, 12 adag edzés előtti ital és 12 adag fehérjeturmix prémium márkából.',
      'A bérlet az első alkalomtól számítva 6 hétig érvényes.',
    ],
  },
  {
    key: '3-honap',
    label: '3 hónapos csomagok',
    title: '3 hónapos csomagok',
    sub: 'Személyi edzés · 60 perc · heti 3 alkalom · 3 hónap = 36 edzés · 15% bérletkedvezmény',
    tables: [
      {
        title: '3 hónapos ajánlat',
        cols: [...pkgCols, 'Havonta'],
        rows: [
          ['Alap', '36 személyi edzés', '330 000 Ft', '279 000 Ft', '≈ 7 750 Ft', '93 000 Ft'],
          ['Komplex', '36 edzés + táplálkozási iránymutatás + havi felmérés', '377 000 Ft', '321 000 Ft', '≈ 8 900 Ft', '107 000 Ft'],
          ['Prémium', 'Komplex + profi étrend 3 hónapra + kiegészítő kisokos + HN kulacs', '467 000 Ft', '396 000 Ft', '≈ 11 000 Ft', '132 000 Ft'],
          ['VIP', 'Prémium + vitamincsomag, energizáló, fehérjeturmix + ajándék edzéscucc', '623 000 Ft', '531 000 Ft', '≈ 14 800 Ft', '177 000 Ft'],
        ],
      },
    ],
    notes: [
      'Havi részletfizetés: az első részlet az első edzésig, a további részletek a 4. és a 8. héten esedékesek.',
      'A bérlet az első alkalomtól számítva 4 hónapig érvényes; betegség (max. 3 hét) vagy nyaralás (max. 2 hét) esetén szüneteltethető.',
      'Joker: 2 alkalommal a későn lemondott alkalom sem vész el.',
    ],
    link: { to: '/szolgaltatasok/3-honapos-csomagok', label: 'A csomagok részletesen' },
  },
  {
    key: 'paros',
    label: 'Páros csomagok',
    title: 'Páros személyi edzés csomagok',
    sub: 'Két fő · 60 perc · heti 3 alkalom · az árak a párra együtt értendők',
    tables: [
      {
        title: '1 hónap – 12 közös edzés',
        sub: '10% bérletkedvezmény',
        cols: ['Csomag', 'Teljes ár (2 fő)', 'Bérletár', 'Fejenként'],
        rows: [
          ['Páros Alap', '165 000 Ft', '148 000 Ft', '74 000 Ft'],
          ['Páros Komplex', '205 000 Ft', '184 000 Ft', '92 000 Ft'],
          ['Páros Prémium', '285 000 Ft', '256 000 Ft', '128 000 Ft'],
          ['Páros VIP', '393 000 Ft', '354 000 Ft', '177 000 Ft'],
        ],
      },
      {
        title: '3 hónap – 36 közös edzés',
        sub: '15% bérletkedvezmény',
        cols: ['Csomag', 'Teljes ár (2 fő)', 'Bérletár', 'Fejenként', 'Havonta'],
        rows: [
          ['Páros Alap', '495 000 Ft', '420 000 Ft', '210 000 Ft', '140 000 Ft'],
          ['Páros Komplex', '589 000 Ft', '498 000 Ft', '249 000 Ft', '166 000 Ft'],
          ['Páros Prémium', '769 000 Ft', '654 000 Ft', '327 000 Ft', '218 000 Ft'],
          ['Páros VIP', '1 081 000 Ft', '918 000 Ft', '459 000 Ft', '306 000 Ft'],
        ],
      },
    ],
    notes: [
      'A táplálkozási szolgáltatások és a kiegészítők mindkét főnek személyre szabottan járnak.',
      'Ha az egyik fő nem tud jönni, az alkalom egyéni edzésként megtartható.',
    ],
  },
  {
    key: 'csoportos',
    label: 'Csoportos órák',
    title: 'Csoportos edzések – köredzés és GymStick',
    sub: '60 perc · legfeljebb 12 fő · kezdőknek és haladóknak',
    tables: [svc('csoportos-edzesek').priceTable],
    notes: [
      'Első óra új vendégeknek: 2 000 Ft (vendégenként egyszer).',
      'Hozd el a barátod! Ha új vendéget hozol, aki bérletet vásárol, egy ingyenes alkalmat kapsz.',
      'Személyi edzéses vendégeimnek érvényes bérlettel 10% kedvezmény a csoportos bérletekből.',
      'A bérletek a köredzésen és a GymStick edzésen is felhasználhatók. Helyet a Foglalás oldalon foglalhatsz online.',
    ],
  },
  {
    key: 'tapaszolas',
    label: 'Tapaszolás',
    title: 'Kineziológiai tapaszolás',
    sub: 'Felhelyezés területenként · több terület egyszerre kedvezménnyel',
    tables: svc('kineziologiai-tapaszolas').priceTables,
    notes: ['A második és minden további terület 1 000 Ft-tal olcsóbb.'],
    priceNote: svc('kineziologiai-tapaszolas').priceNote,
    link: { to: '/szolgaltatasok/kineziologiai-tapaszolas', label: 'Mi az a kineziológiai tapasz?' },
  },
  {
    key: 'ceges',
    label: 'Céges',
    title: 'Céges személyi edzés',
    sub: '60 perc · hétköznap (hétfő–csütörtök) · max. 10 fő · az irodátokban',
    tables: [
      {
        title: 'Heti 1 alkalom',
        sub: 'egy csoportra',
        cols: ['Csomag', 'Ár / alkalom', 'Összesen', 'Havonta'],
        rows: [
          ['1 hónap (4 alkalom)', '53 000 Ft', '212 000 Ft', '212 000 Ft'],
          ['3 hónap (12 alkalom)', '50 000 Ft', '600 000 Ft', '200 000 Ft'],
          ['6 hónap (24 alkalom)', '47 000 Ft', '1 128 000 Ft', '188 000 Ft'],
        ],
      },
      {
        title: 'Heti 2 alkalom',
        sub: 'egy csoportra',
        cols: ['Csomag', 'Ár / alkalom', 'Összesen', 'Havonta'],
        rows: [
          ['1 hónap (8 alkalom)', '50 000 Ft', '400 000 Ft', '400 000 Ft'],
          ['3 hónap (24 alkalom)', '47 000 Ft', '1 128 000 Ft', '376 000 Ft'],
          ['6 hónap (48 alkalom)', '43 000 Ft', '2 064 000 Ft', '344 000 Ft'],
        ],
      },
      {
        title: 'Power Péntek',
        sub: 'csapatedzés péntek délután, szerződés nélkül is',
        cols: ['Csomag', 'Ár', 'Fejenként'],
        rows: powerFriday.rows,
      },
    ],
    notes: [
      '10 fős csoportnál fejenként 4 300–5 300 Ft alkalmanként.',
      'Próbaalkalom: 35 000 Ft (levonható, ha 2 héten belül szerződünk). Előadás / workshop: 78 000 Ft. Frissítő csomag: 15 000 Ft alkalmanként.',
      'Az edzés az irodátokban zajlik; kiszállás Budapesten belül az árban. A hétköznapi csomagokra írásos szerződést kötünk, 30 napos felmondási idővel.',
      'Partnerkedvezmény: mindhárom céges csomagnál a munkatársak a havi magáncsomagok bérletárából 10% kedvezményt kapnak.',
    ],
    priceNote: CORPORATE_PRICE_NOTE,
    link: { to: '/cegeknek', label: 'Céges csomagok részletesen' },
  },
]

export const generalTerms = [
  'Lemondás legkésőbb 24 órával az edzés előtt online a Foglalás oldalon, telefonon, SMS-ben vagy Viberen; ennél később lemondva az alkalom elvész.',
  'Hirtelen betegség esetén orvosi igazolással a 24 órán belüli lemondás sem számít késői lemondásnak.',
  'Ha az edző mondja le az edzést, az alkalom nem vész el, és a bérlet érvényessége meghosszabbodik.',
  'A bérletek névre szólnak, nem átruházhatók. Az első edzés előtt egészségügyi kérdőívet kell kitölteni.',
  'Fizetés számla ellenében átutalással vagy készpénzzel; hamarosan bankkártyával és SZÉP-kártyával is.',
  'Céges partnereim munkatársainak (1, 3 és 6 hónapos céges csomag) a havi magáncsomagok bérletárából 10% kedvezmény jár.',
  'Ajándékutalvánnyal vásárolt bérlet esetén az első edzést a vásárlástól számított 2 hónapon belül kell elkezdeni (csoportos bérletnél 30 napon belül); a bérlet érvényessége az első alkalomtól számít.',
]
