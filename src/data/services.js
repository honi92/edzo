// Az összes tartalom egy helyen: elérhetőségek, szolgáltatások, csomagok, árak.
// Az árak a HN Personal Training 2027-es árlistáiból származnak.

export const img = (name) => `${import.meta.env.BASE_URL}img/${name}`
export const file = (name) => `${import.meta.env.BASE_URL}letoltes/${name}`

export const CONTACT = {
  name: 'Horváth Nikoletta',
  fullName: 'Horváth Nikoletta Zsuzsanna',
  brand: 'HN Personal Training',
  email: 'info@honiedzo.hu',
  // Telefonszám nemzetközi formában, pl. '+36 30 123 4567'. Amíg üres, a telefon sor nem jelenik meg.
  phone: '+36 70 625 0303',
  city: 'Budapest',
  facebook: 'https://www.facebook.com/share/1EDjnNRDXd/',
  instagram: 'https://www.instagram.com/honiedzo/',
  // YouTube csatorna linkje; amíg üres, az ikon „hamarosan” üzenetet mutat.
  youtube: '',
}

const digits = (p) => p.replace(/[^\d+]/g, '')
export const telLink = () => (CONTACT.phone ? `tel:${digits(CONTACT.phone)}` : null)

export const LAUNCH = {
  consultations: '2027. január 4.',
  consultationsFrom: '2027. január 4-től',
  trainings: '2027. március 1.',
  tapingFrom: '2026. december 1-től',
  text: 'Az edzések és programok 2027. március 1-jén indulnak – a konzultációkra már 2027. január 4-től jelentkezhetsz! Kineziológiai tapaszolás már 2026. december 1-től.',
}

// A 10%-os feliratkozási kupon feltételei.
export const COUPON_TERMS =
  'A 10%-os kupon az első vásárolt bérletre vagy 1 hónapos csomagra érvényes, a feliratkozástól számított 60 napig. Más kedvezménnyel nem vonható össze, és a 3 hónapos csomagokra nem vonatkozik.'

// Nőnapi ajándékutalvány-akció feltétele (ÁSZF).
export const WOMENS_DAY_TERMS =
  'Nőnapi akció: 2027. február 14. és március 8. között vásárolt, 5 vagy 10 alkalmas bérletre szóló ajándékutalvány mellé 1 ajándék személyi edzés jár, amely a bérlettel együtt, annak érvényességi idején belül használható fel. Más kedvezménnyel, így a 10%-os kuponnal sem vonható össze.'

export const CORPORATE_PRICE_NOTE =
  'Az árak 2027. március 1-től visszavonásig érvényesek. Alanyi adómentes vállalkozóként ÁFÁ-t nem számítok fel, a feltüntetett árak végösszegek. Irodai edzésnél nincs belépődíj.'

export const PRICE_NOTE =
  'Az árak 2027. március 1-től visszavonásig érvényesek. Alanyi adómentes vállalkozóként ÁFÁ-t nem számítok fel, a feltüntetett árak végösszegek. Az árak az edzőterem belépőjét nem tartalmazzák.'

export const services = [
  {
    slug: 'konzultacio',
    icon: 'MessageCircle',
    title: 'Ingyenes konzultáció',
    tagline: 'Az első lépés a célod felé',
    short:
      '30 perc személyesen vagy online: átbeszéljük a céljaidat, felmérjük, honnan indulsz, és segítek kiválasztani a hozzád illő csomagot. Nem jár elköteleződéssel.',
    image: 'p9578.jpg',
    heroPos: 'center top',
    price: 'Ingyenes',
    priceSub: '30 perc · nem jár elköteleződéssel',
    duration: '30 perc · személyesen vagy online',
    description:
      'A konzultáció az alapja mindennek. Átbeszéljük, honnan indulsz, hová szeretnél eljutni, és mi az, ami eddig visszatartott. Kérdezhetsz edzésről, táplálkozásról és regenerációról – a végén egy világos, megvalósítható irányt kapsz, és együtt kiválasztjuk a hozzád illő csomagot.',
    includes: [
      'Célok és kiinduló állapot átbeszélése',
      'Életmód, alvás és stressz áttekintése',
      'Edzési és táplálkozási iránymutatás',
      'Javaslat a számodra ideális csomagra',
      'Utána választható: első próbaedzés felméréssel (8 000 Ft)',
    ],
    priceTable: {
      title: 'Konzultáció és próbaedzés',
      cols: ['Csomag', 'Ár', 'Megjegyzés'],
      rows: [
        ['Konzultáció (30 perc)', 'INGYENES', 'nem jár elköteleződéssel'],
        ['Első próbaedzés: felmérés + teljes edzés', '8 000 Ft', 'új vendégeknek, egyszer'],
      ],
    },
    steps: [
      { t: 'Időpontfoglalás', d: 'Írj nekem az űrlapon vagy e-mailben.' },
      { t: 'Beszélgetés', d: '30 percben átbeszéljük a céljaidat és a jelenlegi állapotodat.' },
      { t: 'Irány', d: 'Konkrét javaslatot kapsz, és együtt eldöntjük a következő lépést.' },
    ],
  },
  {
    slug: 'szemelyre-szabott-edzes',
    icon: 'Dumbbell',
    title: 'Személyre szabott edzés',
    tagline: 'Edzés, ami rólad szól',
    short:
      'Egyéni vagy páros személyi edzés 60 percben, folyamatos szakmai figyelemmel, technikai korrekcióval és motivációval.',
    image: 'p9591.jpg',
    // Részletoldalon a teljes fotó látszik (cipőorr és haj se vágódjon le).
    detailImage: { src: 'p9591.jpg', ratio: '1600 / 1089' },
    heroPos: 'center 40%',
    heroMobile: 'p9698.jpg',
    heroPosMobile: 'center top',
    price: '10 000 Ft-tól',
    priceSub: '60 perc · alkalmi vagy bérletes',
    duration: '60 perc · egyéni vagy páros',
    description:
      'Nincs két egyforma test és nincs két egyforma cél. A személyre szabott edzés során a te szintedhez, időbeosztásodhoz és céljaidhoz igazítom a munkát – a konditeremben, teljes figyelemmel rád. Ha még nem szeretnél havi csomagot, alkalmi és bérletes edzéssel is indulhatsz, párban pedig fejenként kedvezőbb.',
    includes: [
      'Felmérés és célkitűzés',
      'Szintedhez igazított, progresszív edzés',
      'Technikai korrekció, sérülésmegelőzés',
      'Mobilizáció és hajlékonyság a torna tapasztalataira építve',
      'Páros edzés: barátnővel, párral, családtaggal vagy kollégával',
    ],
    tiers: [
      { name: 'Kezdő', d: 'Ha még sosem edzettél, vagy hosszú kihagyás után térsz vissza: biztonságos, lépésről lépésre.' },
      { name: 'Középhaladó', d: 'Progresszív terhelés, alakformálás és erőfejlesztés.' },
      { name: 'Haladó', d: 'Specifikus célok, periodizáció, kiegészítő edzés sportolóknak és táncosoknak.' },
    ],
    priceTables: [
      {
        title: 'Egyéni személyi edzés',
        sub: '60 perc, csak edzés',
        cols: ['Csomag', 'Ár', 'Edzésenként', 'Érvényesség'],
        rows: [
          ['1 alkalom', '10 000 Ft', '10 000 Ft', '–'],
          ['5 alkalmas bérlet', '44 500 Ft', '8 900 Ft', '4 hét'],
          ['10 alkalmas bérlet', '85 000 Ft', '8 500 Ft', '6 hét'],
        ],
      },
      {
        title: 'Páros személyi edzés',
        sub: '60 perc, két fő egyszerre, az árak a párra együtt értendők',
        cols: ['Csomag', 'Ár (2 fő)', 'Fejenként / alkalom', 'Érvényesség'],
        rows: [
          ['1 alkalom', '15 000 Ft', '7 500 Ft', '–'],
          ['5 alkalmas bérlet', '67 000 Ft', '6 700 Ft', '4 hét'],
          ['10 alkalmas bérlet', '128 000 Ft', '6 400 Ft', '6 hét'],
        ],
      },
    ],
    steps: [
      { t: 'Felmérés', d: 'Egészségügyi kérdőív, mozgásminta és erőnléti felmérés.' },
      { t: 'Terv', d: 'Elkészül a személyre szabott edzésterved.' },
      { t: 'Edzés & követés', d: 'Közös edzések, korrekció és folyamatos finomhangolás.' },
    ],
  },
  {
    slug: '3-honapos-csomagok',
    icon: 'Flame',
    featured: true,
    title: '3 hónapos csomagok',
    tagline: 'A legjobb változás 3 hónap alatt',
    short:
      'Alap, Prémium és VIP: 36 személyi edzés 3 hónap alatt, 15% bérletkedvezménnyel – a táplálkozástól a vitaminokig annyi támogatással, amennyire szükséged van.',
    image: 'p9705.jpg',
    // Szolgáltatás-kártyán: arc és vállak középen.
    cardImage: 'p9705-kartya.jpg',
    cardPos: 'center 30%',
    // 'Ez is érdekelhet' kártyán: a kép a fej tetejénél kezdődik, arc középen.
    miniImage: 'p9705-mini.jpg',
    // Részletoldalon: középre vágott, 4:3-as kép (fej tetejétől a súlyzóig).
    detailImage: { src: 'p9705-reszlet.jpg' },
    heroImage: 'p9581-kivagott.webp',
    heroPos: 'center bottom',
    heroFit: 'contain',
    heroPosMobile: 'right 10% top',
    price: '279 000 Ft-tól',
    priceSub: '3 havi részletben is: 93 000 Ft/hó-tól',
    duration: '12 hét · heti 3 × 60 perc · 36 edzés',
    description:
      'A 3 hónapos csomagok azoknak szólnak, akik nem félmegoldást keresnek. 12 hét alatt felépítjük az edzésrutinodat, rendbe tesszük a táplálkozásodat, és végig ott vagyok melletted, hogy a változás ne csak látványos, hanem tartós is legyen. Válaszd ki, mennyi támogatást szeretnél!',
    includes: [
      '36 személyi edzés (heti 3 × 60 perc)',
      '15% bérletkedvezmény a teljes árból',
      '3 havi részletben is fizethető',
      'Joker: 2 későn lemondott alkalom sem vész el',
      'Szüneteltethető betegség vagy nyaralás esetén',
    ],
    steps: [
      { t: '1. hónap – Alapozás', d: 'Felmérés, technika, rutin kialakítása, táplálkozási alapok.' },
      { t: '2. hónap – Építés', d: 'Progresszív terhelés, finomhangolt étrend, első látványos eredmények.' },
      { t: '3. hónap – Csúcsforma', d: 'Intenzitás, célspecifikus munka és a tartós szokások rögzítése.' },
    ],
  },
  {
    slug: 'ceges-szemelyi-edzes',
    icon: 'Users',
    title: 'Céges személyi edzés',
    tagline: 'Egészségesebb munkatársak = hatékonyabb vállalat',
    short:
      'Csoportos edzés az irodátokban, max. 10 fővel, 1, 3 és 6 hónapos elköteleződéssel. Kiszámítható havidíj, szerződés, számla – az eszközöket én viszem.',
    image: 'p9581-iroda.jpg',
    heroPos: 'center 30%',
    price: '188 000 Ft/hó-tól',
    priceSub: 'egy csoportra, max. 10 fő',
    duration: '60 perc · hétfő–csütörtök · max. 10 fő',
    description:
      'Egy fitt, energikus csapat jobban teljesít, és szívesebben marad. A rendszeres, szakszerűen vezetett mozgás segít ellensúlyozni az ülőmunka hatásait, oldja a stresszt, és olyan közös élményt ad, amely összekovácsolja a kollégákat. Nektek szinte semmi dolgotok vele: a szervezést, az eszközöket és az edzésterveket én hozom – elég egy üres tárgyaló.',
    includes: [
      'Bemelegítés, funkcionális köredzés, törzsstabilitás, mobilitás, nyújtás',
      'Kis eszközök (gumiszalag, kettlebell, kézisúlyzó, step-pad, matrac) – én viszem',
      'Kezdőknek és haladóknak is, mindenki a saját szintjén',
      'Kiszállás Budapesten belül az árban',
      'Partnerkedvezmény a munkatársaknak: −10% a havi magáncsomagokból',
    ],
    faqs: [
      { q: 'Mekkora hely kell az edzéshez?', a: 'Elég egy üres tárgyaló; az eszközöket én viszem.' },
      { q: 'Mi van, ha valaki kimarad?', a: 'Az edzés a csoportnak szól, a létszám alkalmanként változhat (max. 10 fő).' },
      { q: 'Hogyan számlázol?', a: 'Havonta számlát állítok ki, fizetés átutalással.' },
      { q: 'Felmondható a szerződés?', a: 'Igen, 30 napos felmondási idővel.' },
      { q: 'Hová jössz ki?', a: 'Budapesten belül a kiszállás benne van az árban; vidéki helyszínre egyedi ajánlatot adok.' },
    ],
    steps: [
      { t: 'Ingyenes egyeztetés', d: '30 perc személyesen vagy online: létszám, célok, helyszín, időpont.' },
      { t: 'Kipróbálás', d: 'Próbaalkalom 35 000 Ft-ért (levonható a csomag árából, ha 2 héten belül szerződünk), vagy egy Power Péntek csapatedzés 65 000 Ft-ért.' },
      { t: 'Indulás', d: 'A kiválasztott csomaggal, írásos szerződéssel – akár a következő héten.' },
    ],
  },
  {
    slug: 'csoportos-edzesek',
    icon: 'Activity',
    title: 'Csoportos edzések',
    tagline: 'Köredzés és GymStick jó társaságban',
    short:
      'Pörgős köredzés kis eszközökkel és ízületkímélő GymStick edzés, 60 percben, legfeljebb 12 fővel. Kezdőknek és haladóknak is.',
    image: 'p9629.jpg',
    heroPos: 'center top',
    price: '4 000 Ft/alkalom',
    priceSub: 'bérlettel már 2 850 Ft-tól',
    duration: '60 perc · max. 12 fő',
    // Amíg nincs meghirdetett óra: „Hamarosan indul” jelzés a kártyán, az aloldalon, az árlistán és az ajándékutalványnál.
    comingSoon: 'Hamarosan indul',
    availableFrom: 'Hamarosan indul',
    bookingText: 'A csoportos órák hamarosan indulnak! Amint meghirdetem az időpontokat, itt tudod lefoglalni a helyed. Ha szeretnél értesítést kapni az indulásról, írj nekem.',
    description:
      'Közös lendület, személyre igazított terhelés: mindenki a saját szintjén dolgozik, én figyelek a helyes technikára. A köredzésen lüktető zene diktálja a tempót, a GymStick edzés pedig ízületkímélő, mégis hatékony teljes testes erősítés – kezdőknek, ülőmunkát végzőknek és az érett korosztálynak is ideális.',
    includes: [
      'Köredzés: kettlebell, kézisúlyzó, gumiszalag, fitball, step-pad – mindent én biztosítok',
      'GymStick: teljes test, törzsstabilitás, tartásjavítás',
      'A bérletek mindkét órán felhasználhatók',
      'Első óra új vendégeknek: 2 000 Ft',
      'Hozd el a barátod! Ha új vendéget hozol, aki bérletet vásárol, egy ingyenes alkalmat kapsz.',
    ],
    priceTable: {
      title: 'Árak fejenként, mindkét órára',
      cols: ['Csomag', 'Ár', 'Alkalmanként', 'Érvényesség'],
      rows: [
        ['1 alkalom', '4 000 Ft', '4 000 Ft', '–'],
        ['4 alkalmas bérlet', '14 000 Ft', '3 500 Ft', '4 hét'],
        ['8 alkalmas bérlet', '24 000 Ft', '3 000 Ft', '6 hét'],
        ['12 alkalmas bérlet', '34 000 Ft', '≈ 2 850 Ft', '8 hét'],
      ],
    },
    booking: true,
    steps: [
      { t: 'Jelentkezés', d: 'Az órák hamarosan indulnak: írj nekem, és szólok, amint lehet foglalni. Utána a Foglalás oldalon foglalhatsz helyet online.' },
      { t: 'Egészségügyi kérdőív', d: 'Az első óra előtt kitöltöd, hogy biztonságosan terhelhesselek.' },
      { t: 'Edzés', d: 'Gyere sportruhában, vizes palackkal – az eszközöket én hozom.' },
    ],
  },
  {
    slug: 'kineziologiai-tapaszolas',
    icon: 'Bandage',
    title: 'Kineziológiai tapaszolás',
    tagline: 'Támogatás izmoknak és ízületeknek',
    short:
      'Kinesiology-tape felhelyezés okleveles terapeutától: rugalmas tapasz, amely mozgás közben is támogatja az izmokat és az ízületeket – edzés, sport vagy a mindennapok mellé.',
    image: 'kinezio-kartya.jpg',
    // A részletes oldalon az árkártya alatti kép: saját kollázs (igazolás, tapaszok, felhelyezés) – négyzetes, nem vágjuk.
    gallery: [
      { src: 'kinezio-tapaszolas-1.jpg', alt: 'Kineziológiai tapasz a vállon: zöld és rózsaszín tapaszok' },
      { src: 'kinezio-tapaszolas-2.jpg', alt: 'Tapaszolás közben: tapasz felhelyezése a lábra' },
    ],
    detailImage: {
      src: 'kinezio-sajat.jpg',
      alt: 'Kineziológiai tapaszolással bővült a tudás: Kinesiology-taping/Sporttaping igazolás, színes tapaszok és tapaszolás közben',
      square: true,
    },
    heroImage: 'p9698.jpg',
    heroPos: 'center 4%',
    heroPosMobile: 'center top',
    infographic: {
      src: 'kinezio-tapaszok.jpg',
      alt: 'Kineziológiai tapaszok színei és jelentésük: fekete, testszínű, kék, rózsaszín, piros, zöld',
      title: 'Mit jelentenek a színek?',
      text: [
        'A tapaszokat többféle színben gyártják, és a színekhez sokan hagyományos jelentést kapcsolnak: a kéket hűsítőnek és nyugtatónak, a pirosat melegítőnek és élénkítőnek tartják, a fekete és a testszínű pedig a semleges, diszkrét választás. Ez a színterápiás szokás tapasztalaton alapul, a tapasz tartását és anyagát a szín nem befolyásolja.',
        'A választás így lehet ízlés, megjelenés vagy hangulat kérdése is. Erről szól az alábbi színes tapaszos kép is.',
      ],
    },
    price: '3 000 Ft-tól',
    priceSub: 'területtől függően · több terület egyszerre kedvezménnyel',
    availableFrom: 'Már elérhető',
    // Nem foglalható naptárból: jelentkezés e-mailben vagy Instagramon.
    applyVia: {
      subject: 'Kineziológiai tapaszolás – jelentkezés',
      text: 'Írd meg, melyik területre (pl. térd, váll, derék) szeretnéd a tapaszt, és mikor lenne jó neked – hamarosan válaszolok, és egyeztetünk egy időpontot.',
    },
    duration: 'felmérés + felhelyezés · személyesen',
    descTitle: 'Mi az a kineziológiai tapasz?',
    description: [
      'A kineziológiai tapasz (más néven kinesio tape vagy rugalmas sporttapasz) egy vékony, rugalmas, ragasztós textilszalag, amelyet közvetlenül a bőrre ragasztanak. Pamutalapú, hosszirányban jól nyúlik, és úgy tervezték, hogy a bőrhöz hasonlóan kövesse a mozgást.',
      'A hagyományos, merev sporttapasszal ellentétben nem rögzíti az ízületet, hanem szabadon hagyja a mozgást. Vízálló kivitelben is kapható, ezért zuhanyzás és edzés közben is viselhető, többnyire több napig.',
    ],
    articles: [
      {
        title: 'Honnan ered?',
        icon: 'Globe',
        text: [
          'A kineziológiai tapaszt Kenzo Kase japán kiropraktikus és akupunktőr fejlesztette ki, mert nem szerette az akkori merev sporttapaszokat, és olyan megoldást akart, amely támogatja a sérült izmot, de nem köti meg a mozgást.',
          'A tapasz a sportolókon keresztül vált ismertté. A gyártó közlése szerint 1988 óta használják olimpiai versenyeken. Ma profi csapatok és egyéni sportolók világszerte használják.',
        ],
      },
      {
        title: 'Hogyan működik?',
        icon: 'Activity',
        text: [
          'A bőrre ragasztott, rugalmas szalag a bőrön keresztül ingerli az érzékelőket, ezzel segítheti a testérzetet és csökkentheti a kellemetlen feszülés érzését.',
          'Összefoglalva: a kineziológiai tapasz nem csodaszer, de sokaknak kényelmes kiegészítő az edzés és a regeneráció mellett. Sérülés vagy tartós panasz esetén mindig érdemes szakemberrel egyeztetni.',
        ],
      },
      {
        title: 'Mire használják?',
        icon: 'Bandage',
        text: ['A kineziológiai tapaszt leggyakrabban kiegészítő eszközként használják, nem önálló kezelésként. Tipikus felhasználási területei:'],
        list: [
          { b: 'Sport és edzés', t: 'térd, váll, boka, derék vagy vádli területén a mozgás közbeni biztonságérzet és a testérzet támogatására.' },
          { b: 'Regeneráció', t: 'edzés utáni feszes, fáradt izmokra, kisebb terhelési panaszok idején.' },
          { b: 'Rehabilitáció', t: 'fizioterapeuták és gyógytornászok a terápia részeként, kiegészítésként alkalmazzák.' },
          { b: 'Mindennapok', t: 'ülőmunka okozta nyak- és hátfeszülésre, hosszú állás vagy fizikai munka mellett.' },
        ],
        after: 'A tapasz tehát inkább segítség, mint megoldás: a mozgás, az erősítés és a megfelelő terhelés nem helyettesíthető vele.',
      },
      {
        title: 'Kik használják?',
        icon: 'Users',
        text: ['A tapasz a profi sportolóktól a hétköznapi mozgásig sokféle embernél megjelenik.'],
        list: [
          { b: 'Élsportolók és amatőrök', t: 'futók, kerékpárosok, labdajátékosok, súlyemelők, crossfitesek és mások, akik sokat terhelik a testüket.' },
          { b: 'Edzők és sportszakemberek', t: 'a felkészülés és a regeneráció kiegészítéseként.' },
          { b: 'Fizioterapeuták, gyógytornászok, kiropraktikusok', t: 'a kezelés mellett, a mozgás közbeni támogatásra.' },
          { b: 'Irodai és fizikai dolgozók', t: 'a napi feszülésre, hosszú ülés vagy állás után.' },
        ],
        highlight: 'A felhelyezés technikája számít! Keress bizalommal!',
      },
    ],
    priceTables: [
      {
        title: '🩹 Kineziológiai tapasz felhelyezése',
        sub: 'egy terület',
        cols: ['Terület', 'Például', 'Ár'],
        rows: [
          ['Kis terület', 'csukló, ujj, boka, könyök, nyaki szakasz', '3 000 Ft'],
          ['Közepes terület', 'térd, váll, vádli, alkar', '4 000 Ft'],
          ['Nagy terület', 'derék, teljes hát, comb', '5 000 Ft'],
        ],
      },
      {
        title: '✨ Több terület egyszerre?',
        sub: 'a második és minden további terület 1 000 Ft-tal olcsóbb',
        cols: ['További terület', 'Kedvezményes ár'],
        rows: [
          ['Kis terület', '2 000 Ft'],
          ['Közepes terület', '3 000 Ft'],
          ['Nagy terület', '4 000 Ft'],
        ],
      },
      {
        title: 'Példák',
        sub: 'egy alkalommal felhelyezett tapaszokra',
        cols: ['Területek', 'Számítás', 'Összesen'],
        rows: [
          ['Térd + boka', '4 000 + 2 000', '6 000 Ft'],
          ['Két térd', '4 000 + 3 000', '7 000 Ft'],
          ['Derék + váll', '5 000 + 3 000', '8 000 Ft'],
          ['Két boka', '3 000 + 2 000', '5 000 Ft'],
        ],
      },
    ],
    priceNote:
      'A kedvezmény egy alkalommal felhelyezett tapaszokra érvényes. Az árak 2026. december 1-től visszavonásig érvényesek. Alanyi adómentes vállalkozóként ÁFÁ-t nem számítok fel, a feltüntetett árak végösszegek.',
    includes: [
      'Rövid felmérés: panasz, mozgás, terhelés',
      'Személyre szabott felhelyezési technika',
      'Izmok és ízületek támogatása edzés és sport közben',
      'Tartásjavítás, ülőmunka okozta feszülések enyhítése',
      'Tanácsok a viseléshez és a levételhez',
      'Személyi edzés mellé is kérhető',
    ],
    faqs: [
      { q: 'Mennyi ideig viselhető?', a: 'Általában 3–5 napig, a termék leírása szerint.' },
      { q: 'Fürödhetek vele?', a: 'Igen, a legtöbb tapasz vízálló. Zuhany után csak itasd le, ne dörzsöld, és ne használj hajszárítót közvetlenül rá.' },
      { q: 'Fájhat a levétele?', a: 'Ha lassan, a szőrnövekedés irányában húzod, és előtte megnedvesíted, többnyire nem. Sűrű szőrzetnél a lenyírás segít.' },
      { q: 'Gyereknek is lehet ragasztani?', a: 'Gyermeknél érdemes előbb orvossal vagy gyógytornásszal egyeztetni.' },
      { q: 'Biztosan működik?', a: 'Személyes tapasztalatom szerint a vendégeim jobb közérzetet és biztonságérzetet tapasztalnak használata közben. Tekintsd kiegészítőnek, ne csodaszernek.' },
      { q: 'Honnan tudom, hová ragasszam?', a: 'Szakmai végzettséggel és személyes tapasztalattal rendelkezem, tehát nálam jó kezekben leszel.' },
    ],
    steps: [
      { t: 'Jelentkezés', d: 'Írj nekem e-mailben (info@honiedzo.hu) vagy Instagramon (@honiedzo), és írd meg, hol érzed a panaszt.' },
      { t: 'Felmérés', d: 'Átbeszéljük a panaszt, megnézem a mozgást, és kiválasztjuk a technikát.' },
      { t: 'Felhelyezés', d: 'Felhelyezem a tapaszt, és elmondom, hogyan viseld és mikor vedd le.' },
    ],
  },
]

// A 3 hónapos csomagok (36 edzés, 15% bérletkedvezmény).
export const threeMonthPackages = [
  {
    key: 'alap',
    name: 'Alap',
    tagline: 'csak személyi edzés',
    full: '330 000 Ft',
    price: '279 000 Ft',
    monthly: '93 000 Ft/hó',
    perSession: '≈ 7 750 Ft / edzés',
    features: ['36 személyi edzés (heti 3 × 60 perc)', 'Felmérés és célkitűzés', 'Technikai korrekció minden edzésen'],
  },
  {
    key: 'premium',
    name: 'Prémium',
    tagline: 'személyi edzés + profi étrend',
    popular: true,
    full: '390 000 Ft',
    price: '330 000 Ft',
    monthly: '110 000 Ft/hó',
    perSession: '≈ 9 200 Ft / edzés',
    features: [
      'Minden, ami az Alap csomagban',
      'Egyéni konzultáció és kiinduló felmérés',
      'Személyre szabott edzésterv, havonta frissítve',
      'Havi állapotfelmérés (mérés, fotó, teljesítmény)',
      'Folyamatos online támogatás és motiváció',
      'Személyre szabott profi étrend 3 hónapra (havonta frissítve)',
      'Kalóriaszükséglet, makrók, napi menük, bevásárlólista',
      'Étkezési napló átnézése és visszajelzés',
      'Ajándék: saját HN logós kulacs',
    ],
  },
  {
    key: 'vip',
    name: 'VIP',
    tagline: 'Prémium + vitaminok + turmixok',
    full: '450 000 Ft',
    price: '381 000 Ft',
    monthly: '127 000 Ft/hó',
    perSession: '≈ 10 600 Ft / edzés',
    features: [
      'Minden, ami a Prémium csomagban',
      'Teljes, személyre szabott vitamincsomag 3 hónapra',
      'Edzés előtti energizáló ital minden edzés előtt (36 adag)',
      'Edzés utáni fehérjeturmix minden edzés után (36 adag)',
      'Ajándék edzéscucc a csomag elején: HN logós törölköző, kulacs és shaker',
    ],
  },
]

export const oneMonthPrices = 'Alap 99 000 Ft · Prémium 117 000 Ft · VIP 135 000 Ft'
export const couplePrices = 'Páros 3 hónapos csomagok (a párnak együtt): Alap 420 000 Ft · Prémium 546 000 Ft · VIP 666 000 Ft'

export const corporatePlans = [
  {
    months: 1,
    name: 'Kipróbálás',
    d: 'Ideális első lépés a csapat számára.',
    weekly1: '212 000 Ft/hó',
    weekly2: '400 000 Ft/hó',
    features: [
      'Heti 1 vagy 2 csoportos edzés (max. 10 fő)',
      'Induló állapotfelmérés minden résztvevőnek',
      'Egészségügyi kérdőív minden résztvevőnek',
      'Az eszközöket én viszem',
      'Partnerkedvezmény: −10% a munkatársak havi magáncsomagjaiból',
    ],
  },
  {
    months: 3,
    name: 'Lendület',
    popular: true,
    d: 'Mérhető változás, beépülő szokások.',
    weekly1: '200 000 Ft/hó',
    weekly2: '376 000 Ft/hó',
    features: [
      'Minden, ami az 1 hónapos csomagban',
      'Havi részvételi összesítő a cégnek',
      '45 perces előadás (pl. „Egészséges táplálkozás irodai munka mellett”)',
      'Frissítő csomag mellé: HN logós kulacs minden résztvevőnek',
      'Partnerkedvezmény: −10% a munkatársak havi magáncsomagjaiból',
    ],
  },
  {
    months: 6,
    name: 'Átalakulás',
    d: 'Hosszú távú egészségkultúra a cégnél.',
    weekly1: '188 000 Ft/hó',
    weekly2: '344 000 Ft/hó',
    features: [
      'Minden, ami a 3 hónapos csomagban',
      'Félidős újramérés',
      'Egy egészségnap vagy csapatépítő edzés',
      'Partnerkedvezmény: −10% a munkatársak havi magáncsomagjaiból',
    ],
  },
]

export const powerFriday = {
  title: 'Power Péntek',
  d: 'Csapatedzés a hét zárásaként, péntek délután, 60 percben, legfeljebb 10 fővel – szerződés nélkül is kipróbálható.',
  rows: [
    ['1 alkalom (kipróbálás, csapatprogram)', '65 000 Ft', '6 500 Ft / fő'],
    ['Havi bérlet (4 péntek)', '232 000 Ft', '5 800 Ft / fő'],
    ['Dupla Power Péntek (2 csoport, max. 20 fő)', '117 000 Ft', '5 850 Ft / fő'],
  ],
}

export const freeDownloads = [
  {
    file: 'hn-reset-10-mozgasprogram.pdf',
    title: 'Reset 10',
    sub: '10 perces otthoni / irodai mozgásprogram ülőmunka mellé',
    featured: true,
  },
  { file: 'hn-start-20-kezdo-kardio.pdf', title: 'Start 20', sub: 'Kezdő kardió: a nulláról 2 hét alatt 20 percig' },
  { file: 'hn-etkezes-alapelvei.pdf', title: 'Étkezés alapelvei', sub: 'Egyszerű, tartható szabályok fogyáshoz és több energiához' },
  { file: 'hn-izomepites-alapelvei.pdf', title: 'Izomépítés alapelvei', sub: 'A hatékony izomépítés legfontosabb szabályai' },
  { file: 'hn-vitaminok-alapjai.pdf', title: 'Vitaminok alapjai', sub: 'Mire van szükséged, és honnan kapod meg' },
  { file: 'hn-otthoni-edzes-eszkoz-nelkul.pdf', title: 'Otthoni edzés eszköz nélkül', sub: '20 perc a nappaliban – akkor is, ha nem jutsz el a terembe' },
  { file: 'hn-elso-het-az-edzoteremben.pdf', title: 'Első hét az edzőteremben', sub: 'Magabiztos kezdés – hogy ne elveszve állj a gépek között' },
  { file: 'hn-bemelegites-edzes-elott.pdf', title: 'Bemelegítés edzés előtt', sub: 'Egyszerű rutin erősebb, biztonságosabb edzésekhez' },
  { file: 'hn-nyujtas-edzes-utan.pdf', title: 'Nyújtás edzés után', sub: 'Levezető rutin lazább izmokhoz és könnyebb regenerációhoz' },
  { file: 'hn-regeneracio-es-alvas.pdf', title: 'Regeneráció és alvás', sub: 'Mert nem az edzésen, hanem a pihenés alatt fejlődsz' },
  { file: 'hn-inzulinrezisztencia-es-edzes.pdf', title: 'Inzulinrezisztencia és edzés', sub: 'Mozgással az izmaid lesznek a vércukrod szövetségesei' },
  { file: 'hn-noi-hormonok-es-edzes.pdf', title: 'Női hormonok és edzés', sub: 'Ciklus, endometriózis, mióma – edzés a tested ritmusához igazítva' },
  { file: 'hn-menopauza-es-edzes.pdf', title: 'Menopauza és edzés', sub: 'Erősebben, energikusabban a változókorban – és utána' },
  { file: 'hn-unnepek-formaban.pdf', title: 'Ünnepek formában', sub: 'Karácsony és húsvét bűntudat és visszaesés nélkül' },
]

export const PERSONAL_USE_NOTE = 'A letöltött anyagok kizárólag saját, személyes használatra engedélyezettek'

export const partners = [
  { icon: 'Pill', title: 'Táplálékkiegészítő partner', d: 'Prémium minőségű vitaminok és kiegészítők – hamarosan.' },
  { icon: 'Dumbbell', title: 'Edzőtermi partner', d: 'Edzőtermi együttműködés – hamarosan.' },
  { icon: 'ShieldCheck', title: 'Biztosítói partner', d: 'Biztosítói együttműködés – hamarosan.' },
]

export const faqs = [
  {
    q: 'Kezdőként is jelentkezhetek?',
    a: 'Abszolút! A programok a te szintedhez igazodnak, kezdőknél a helyes technika és a biztonságos alapok a legfontosabbak.',
  },
  {
    q: 'Hol tartod az edzéseket?',
    a: 'Budapesten. A személyi edzések budapesti edzőteremben zajlanak, a céges edzéseket az irodátokban tartom Budapesten belül. A 30 perces ingyenes konzultáció személyesen és online is elérhető.',
  },
  {
    q: 'Online is lehet konzultálni?',
    a: 'Igen, a 30 perces ingyenes konzultáció személyesen és online is elérhető, és nem jár elköteleződéssel.',
  },
  {
    q: 'Benne van az árban a terembelépő?',
    a: 'Nem, a terembérletet vagy napijegyet a vendég külön, saját maga váltja meg az edzőteremben.',
  },
  {
    q: 'Mi történik, ha le kell mondanom egy edzést?',
    a: 'Legkésőbb 24 órával előtte lemondhatod online a Foglalás oldalon, telefonon vagy SMS-ben. Hirtelen betegség esetén orvosi igazolással az alkalom nem vész el. Az egyéni bérletekben 1, a 3 hónapos csomagokban 2 Joker alkalom van: ilyenkor a későn lemondott edzés sem vész el. A csoportos bérletekre a Joker nem vonatkozik.',
  },
  {
    q: 'Hogyan fizethetek?',
    a: 'Számlát állítok ki, fizetés átutalással vagy készpénzzel; hamarosan bankkártyával és SZÉP-kártyával is. A 3 hónapos csomagok 3 havi részletben is fizethetők.',
  },
]
