// Oldalankénti SEO adatok. A böngészőben a <Seo> komponens használja, build után pedig a
// scripts/prerender.mjs ebből készít minden útvonalhoz statikus HTML-t (link előnézethez).
import { services } from './services.js'

export const SITE_URL = 'https://honiedzo.hu'
export const SITE_NAME = 'HN Personal Training'
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`

export const routes = [
  {
    path: '/',
    title: 'HN Personal Training – Személyre szabott edzés & támogatás | Horváth Nikoletta',
    description:
      'Személyi edző Budapesten: ingyenes konzultáció, személyi edzés, 3 hónapos Alap, Prémium és VIP csomagok, céges személyi edzés – csoportos órák hamarosan.',
  },
  {
    path: '/foglalas',
    title: 'Online időpontfoglalás – személyi edzés és konzultáció | HN Personal Training',
    description:
      'Nézd meg a szabad időpontokat, és foglald le a helyed Google-fiókkal pár kattintással: személyi edzés, ingyenes konzultáció – a csoportos órák hamarosan indulnak.',
  },
  {
    path: '/admin',
    title: 'Admin | HN Personal Training',
    description: 'Foglalások kezelése.',
    noindex: true,
  },
  {
    path: '/szolgaltatasok',
    title: 'Szolgáltatások – Konzultáció, személyi edzés, 3 hónapos programok | HN',
    description:
      'Ingyenes konzultáció, személyi edzés, 3 hónapos Alap, Prémium és VIP csomagok, csoportos köredzés és GymStick, céges edzés, kineziológiai tapaszolás – árakkal.',
  },
  ...services.map((s) => ({
    path: `/szolgaltatasok/${s.slug}`,
    title: `${s.title} – ${s.tagline} | HN Personal Training`,
    description: s.short,
  })),
  {
    path: '/cegeknek',
    title: 'Céges személyi edzés 1, 3 és 6 hónapra | HN Personal Training',
    description:
      'Egészségesebb munkatársak = hatékonyabb vállalat. Céges edzés az irodátokban 1, 3 és 6 hónapos csomagokkal, Power Péntek csapatedzés – árakkal.',
  },
  {
    path: '/rolam',
    title: 'Rólam – Horváth Nikoletta személyi edző | HN Personal Training',
    description:
      'Testnevelési Főiskolán végzett edző és államilag elismert fitness instruktor: torna, akrobatikus rock and roll és testépítés háttérrel.',
  },
  {
    path: '/kapcsolat',
    title: 'Kapcsolat & időpontfoglalás | HN Personal Training',
    description: 'Foglalj ingyenes konzultációt vagy személyi edzést – 24 órán belül válaszolok.',
  },
  {
    path: '/arak',
    title: 'Árak – személyi edzés, csomagok, csoportos és céges edzés | HN Personal Training',
    description: 'Teljes árlista: ingyenes konzultáció, 10 000 Ft-os személyi edzés, bérletek, 1 és 3 hónapos Alap, Prémium, VIP csomagok, páros, csoportos és céges árak, kineziológiai tapaszolás 3 000 Ft-tól.',
  },
  {
    path: '/ajandekutalvany',
    title: 'Ajándékutalvány – ajándékozz egészséget! | HN Personal Training',
    description: 'Névre szóló ajándékutalvány bármelyik bérlethez és csomaghoz – személyi edzés, páros edzés, 1 és 3 hónapos csomagok.',
  },
  {
    path: '/ingyenes-anyagok',
    title: 'Ingyenes letölthető anyagok – Reset 10 mozgásprogram | HN Personal Training',
    description: 'Töltsd le ingyen a 10 perces otthoni / irodai mozgásprogramot és további útmutatókat, és kapj 10% kupont az első bérletedből.',
  },
  { path: '/aszf', title: 'Általános Szerződési Feltételek (ÁSZF) | HN Personal Training', description: 'Bérletek érvényessége, lemondás és Joker, szüneteltetés, fizetés, ajándékutalvány és panaszkezelés.' },
  { path: '/impresszum', title: 'Impresszum | HN Personal Training', description: 'A honiedzo.hu weboldal üzemeltetőjének és tárhelyszolgáltatójának adatai.' },
  { path: '/adatkezeles', title: 'Adatkezelési tájékoztató | HN Personal Training', description: 'Hogyan kezelem a személyes és egészségügyi adataidat (GDPR).' },
  { path: '/sutik', title: 'Süti tájékoztató | HN Personal Training', description: 'Milyen sütiket és helyi tárolást használ a honiedzo.hu.' },
]

export const findRoute = (path) => routes.find((r) => r.path === path.replace(/\/$/, '') || (path === '/' && r.path === '/'))

export const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HealthAndBeautyBusiness',
  name: SITE_NAME,
  alternateName: ['HoniEdző', 'Honi Edző', 'honiedzo.hu'],
  url: `${SITE_URL}/`,
  image: OG_IMAGE,
  logo: `${SITE_URL}/img/logo.png`,
  description: routes[0].description,
  founder: { '@type': 'Person', name: 'Horváth Nikoletta', jobTitle: 'Személyi edző, fitness instruktor' },
  email: 'info@honiedzo.hu',
  telephone: '+36 70 625 0303',
  priceRange: '3 000 Ft – 666 000 Ft',
  sameAs: ['https://www.instagram.com/honiedzo/', 'https://www.facebook.com/share/1EDjnNRDXd/'],
  areaServed: { '@type': 'City', name: 'Budapest' },
  knowsLanguage: 'hu',
  address: { '@type': 'PostalAddress', addressLocality: 'Budapest', addressCountry: 'HU' },
  makesOffer: services.map((s) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: s.title, description: s.short, url: `${SITE_URL}/szolgaltatasok/${s.slug}` },
  })),
}
