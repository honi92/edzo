import { Link } from 'react-router-dom'
import LegalPage, { Todo } from '../components/LegalPage'
import { CONTACT, LAUNCH, COUPON_TERMS, WOMENS_DAY_TERMS } from '../data/services'
import { COMPANY, LEGAL_UPDATED } from '../data/legal'

export default function Terms() {
  return (
    <LegalPage eyebrow="Jogi információk" title="Általános Szerződési Feltételek" updated={LEGAL_UPDATED}>
      <p>
        Ez az ÁSZF a {COMPANY.brand} szolgáltatásainak (személyi edzés, páros edzés, 1 és 3 hónapos csomagok,
        csoportos órák, céges edzés, ajándékutalvány) igénybevételére vonatkozik. Jelentkezéssel, bérlet vagy csomag
        vásárlásával az ügyfél elfogadja az itt leírt feltételeket.
      </p>

      <h2>1. A szolgáltató adatai</h2>
      <ul>
        <li><strong>Név:</strong> {COMPANY.name} ({COMPANY.brand})</li>
        <li><strong>Székhely:</strong> {COMPANY.seat || <Todo />}</li>
        <li><strong>Adószám:</strong> {COMPANY.taxNumber || <Todo />}</li>
        <li><strong>Nyilvántartási szám:</strong> {COMPANY.registryNumber || <Todo />}</li>
        <li><strong>E-mail:</strong> <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
        <li><strong>Telefon / Viber:</strong> {CONTACT.phone || <Todo />}</li>
      </ul>

      <h2>2. Szolgáltatások és árak</h2>
      <ul>
        <li>Az aktuális szolgáltatásokat és árakat az <Link to="/arak">Árak</Link> oldal tartalmazza.</li>
        <li>
          Az árak 2027. március 1-től visszavonásig érvényesek. Az edzések és programok {LAUNCH.trainings} indulnak, a
          konzultációk {LAUNCH.consultationsFrom} vehetők igénybe. A kineziológiai tapaszolás {LAUNCH.tapingFrom} érhető
          el, árai ettől a naptól visszavonásig érvényesek.
        </li>
        <li>Alanyi adómentes vállalkozóként ÁFÁ-t nem számítok fel, a feltüntetett árak végösszegek.</li>
        <li>
          Edzőtermi edzésnél az árak a terem belépőjét nem tartalmazzák, a terembérletet vagy napijegyet az ügyfél
          külön váltja meg. Irodai céges edzésnél nincs belépődíj.
        </li>
        <li>Az első próbaedzés és a csoportos első óra kedvezményes ára vendégenként egyszer vehető igénybe.</li>
      </ul>

      <h2>3. Bérletek és csomagok érvényessége</h2>
      <ul>
        <li>A bérletet a megvásárlástól számított 30 napon belül meg kell kezdeni; az érvényesség az első alkalomtól számít.</li>
        <li>Egyéni és páros bérlet: az 5 alkalmas 4 hétig, a 10 alkalmas 6 hétig érvényes.</li>
        <li>1 hónapos csomag (12 edzés): 6 hétig érvényes. 3 hónapos csomag (36 edzés): 4 hónapig érvényes.</li>
        <li>Csoportos bérlet: a 4 alkalmas 4 hétig, a 8 alkalmas 6 hétig, a 12 alkalmas 8 hétig érvényes; köredzésen és GymStick edzésen is felhasználható.</li>
        <li>A bérletek névre szólnak, nem átruházhatók.</li>
        <li>Páros edzés két fővel együtt vehető igénybe; ha az egyik fő nem tud jönni, az alkalom egyéni edzésként megtartható.</li>
      </ul>

      <h2>4. Lemondás és Joker</h2>
      <ul>
        <li>Az edzést legkésőbb 24 órával előtte lehet lemondani online a <Link to="/foglalas">Foglalás oldalon</Link>, telefonon, SMS-ben vagy Viberen. Ennél később lemondva az alkalom elvész.</li>
        <li>Online foglaláskor érvényes bérlet esetén az alkalmat a rendszer a foglaláskor vonja le, időben történő lemondáskor visszaadja. A Joker a késői online lemondásnál választható.</li>
        <li>Hirtelen betegség esetén orvosi igazolással a 24 órán belüli lemondás sem számít késői lemondásnak.</li>
        <li>Az egyéni bérletekben 1, a 3 hónapos csomagokban 2 Joker alkalom van: ilyenkor a későn lemondott edzés sem vész el. A csoportos bérletekre a Joker nem vonatkozik.</li>
        <li>Ha az edző mondja le az edzést (betegség, szabadság), az alkalom nem vész el, és a bérlet érvényessége ennyivel meghosszabbodik.</li>
        <li>Késés esetén az edzés a megbeszélt időpontban ér véget.</li>
        <li>Csoportos óra 3 fő alatt elmarad; erről legkésőbb 3 órával előtte értesítést küldök, a bérletes alkalom ilyenkor nem vész el.</li>
      </ul>

      <h2>5. Szüneteltetés</h2>
      <ul>
        <li>A 3 hónapos csomagok betegség esetén orvosi igazolással legfeljebb 3 hétre, nyaralás esetén előre jelezve egyszer, legfeljebb 2 hétre szüneteltethetők; az érvényesség ennyivel meghosszabbodik.</li>
        <li>A többi bérlet és a céges csomagok nem szüneteltethetők.</li>
      </ul>

      <h2>6. Fizetés és részletfizetés</h2>
      <ul>
        <li>Minden vásárlásról számlát állítok ki. Fizetés átutalással vagy készpénzzel; hamarosan bankkártyával és SZÉP-kártyával is.</li>
        <li>A 3 hónapos csomagok 3 havi részletben is fizethetők: az első részlet az első edzésig, a további részletek az első edzéstől számítva a 4. és a 8. héten esedékesek.</li>
        <li>Céges csomagoknál a havidíjat havonta előre számlázom, 8 napos fizetési határidővel. A céges szerződés 30 napos felmondási idővel mondható fel.</li>
        <li>Kedvezmények: {COUPON_TERMS} A kedvezmények egymással nem vonhatók össze, kivéve, ha az adott ajánlat ezt kifejezetten jelzi.</li>
      </ul>

      <h2>7. Ajándékutalvány</h2>
      <ul>
        <li>Az ajándékutalvány bármelyik bérlethez és csomaghoz megvásárolható, és a megajándékozott nevére szól.</li>
        <li>Ajándékutalvánnyal vásárolt bérlet esetén az első edzést a vásárlástól számított 2 hónapon belül kell elkezdeni (csoportos bérletnél 30 napon belül); a bérlet érvényessége az első alkalomtól számít.</li>
        <li>Az utalvány készpénzre nem váltható.</li>
        <li>{WOMENS_DAY_TERMS}</li>
      </ul>

      <h2>8. Egészségügyi kérdőív és felelősség</h2>
      <ul>
        <li>Az első edzés előtt egészségügyi kérdőívet kell kitölteni. Valótlan vagy hiányos adatközlésből eredő következményekért a szolgáltató nem felel.</li>
        <li>Szív- és érrendszeri, anyagcsere- vagy ízületi betegség, várandósság, illetve gyógyszerszedés esetén az edzés megkezdése előtt orvosi engedély szükséges.</li>
        <li>Az ügyfél köteles jelezni, ha edzés közben rosszullétet, fájdalmat tapasztal, vagy az egészségi állapota megváltozik.</li>
        <li>A táplálkozási iránymutatás és a táplálékkiegészítő-javaslatok nem helyettesítik az orvosi vagy dietetikai kezelést.</li>
        <li>Az egészségügyi adatok kezeléséről az <Link to="/adatkezeles">Adatkezelési tájékoztató</Link> rendelkezik.</li>
      </ul>

      <h2>9. Panaszkezelés</h2>
      <ul>
        <li>Panaszt a <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> címen lehet tenni; írásban, legkésőbb 30 napon belül válaszolok.</li>
        <li>
          Fogyasztói jogvita esetén a lakóhely szerint illetékes békéltető testülethez lehet fordulni (Budapesten:
          Budapesti Békéltető Testület, 1016 Budapest, Krisztina krt. 99. III. em. 310., bekelteto.testulet@bkik.hu),
          illetve a fogyasztóvédelmi hatósághoz (a lakóhely szerinti kormányhivatal).
        </li>
      </ul>
    </LegalPage>
  )
}
