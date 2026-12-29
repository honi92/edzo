import { Link } from 'react-router-dom'
import LegalPage, { Todo } from '../components/LegalPage'
import { CONTACT } from '../data/services'
import { COMPANY, HOSTING, LEGAL_UPDATED } from '../data/legal'

export default function Privacy() {
  return (
    <LegalPage eyebrow="GDPR" title="Adatkezelési tájékoztató" updated={LEGAL_UPDATED}>
      <p>
        Ez a tájékoztató az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR) és az információs
        önrendelkezési jogról és az információszabadságról szóló 2011. évi CXII. törvény (Infotv.) alapján ismerteti,
        hogyan kezelem a személyes adataidat a honiedzo.hu weboldal és a szolgáltatásaim igénybevétele során.
      </p>

      <h2>1. Az adatkezelő</h2>
      <ul>
        <li><strong>Név:</strong> {COMPANY.name} ({COMPANY.brand})</li>
        <li><strong>Székhely:</strong> {COMPANY.seat || <Todo />}</li>
        <li><strong>Adószám:</strong> {COMPANY.taxNumber || <Todo />}</li>
        <li><strong>E-mail:</strong> <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
        <li><strong>Telefon:</strong> {CONTACT.phone || <Todo />}</li>
      </ul>
      <p>Adatvédelmi tisztviselő kijelölésére nem vagyok köteles.</p>

      <h2>2. Kapcsolatfelvétel és időpontfoglalás</h2>
      <ul>
        <li><strong>Kezelt adatok:</strong> név, e-mail cím, telefonszám (nem kötelező), választott szolgáltatás, üzenet tartalma.</li>
        <li><strong>Cél:</strong> kapcsolatfelvétel, ajánlatadás, időpont egyeztetése.</li>
        <li><strong>Jogalap:</strong> a szerződés megkötését megelőző lépések megtétele (GDPR 6. cikk (1) b) pont), illetve hozzájárulásod (6. cikk (1) a) pont).</li>
        <li><strong>Időtartam:</strong> a kapcsolatfelvétel lezárását követő 1 évig; szerződés létrejötte esetén a szerződés megszűnését követő 5 évig (Ptk. elévülési idő).</li>
        <li><strong>Visszaigazolás:</strong> az üzenet beküldése után automatikus visszaigazoló e-mailt kapsz a megadott címre.</li>
      </ul>

      <h2>2/A. Bejelentkezés és online foglalás</h2>
      <ul>
        <li><strong>Kezelt adatok:</strong> a Google-fiókod neve, e-mail címe, profilképe és azonosítója (Google-bejelentkezéskor), illetve e-mailes regisztrációnál a neved, e-mail címed és a jelszavad titkosított lenyomata; a foglaláskor megadott név, telefonszám és megjegyzés; a lefoglalt és lemondott órák adatai és időpontjai; a bérleteid adatai (típus, alkalmak, érvényesség, fizetés állapota); várólistás feliratkozásaid.</li>
        <li><strong>Cél:</strong> az online időpontfoglalás, lemondás és bérletnyilvántartás biztosítása, a résztvevők nyilvántartása, visszaigazoló és emlékeztető e-mailek küldése, kapcsolattartás az óra változása esetén.</li>
        <li><strong>Jogalap:</strong> a szerződés teljesítése, illetve megkötését megelőző lépések (GDPR 6. cikk (1) b) pont).</li>
        <li><strong>Időtartam:</strong> az óra időpontját követő 1 évig; a fiókhoz tartozó adatokat kérésre korábban is törlöm.</li>
      </ul>

      <h2>3. Ingyenes anyagok letöltése és hírlevél</h2>
      <ul>
        <li><strong>Kezelt adatok:</strong> keresztnév, e-mail cím, a feliratkozás időpontja, a hírlevélhez adott hozzájárulás, kupon kérése esetén a kiadott kupon sorszáma, kódja, érvényessége és beváltásának ténye.</li>
        <li><strong>Cél:</strong> az ingyenes anyagok elérhetővé tétele; hozzájárulás esetén hírlevél, kedvezménykupon és akciós ajánlatok (pl. ajándékutalvány-akció) küldése.</li>
        <li><strong>Jogalap:</strong> hozzájárulásod (GDPR 6. cikk (1) a) pont; a gazdasági reklámtevékenységről szóló 2008. évi XLVIII. törvény 6. §).</li>
        <li><strong>Időtartam:</strong> a hozzájárulás visszavonásáig (leiratkozásig). Leiratkozni bármikor lehet e-mailben: elég válaszolni bármelyik levelemre „Leiratkozom” szöveggel, vagy írni az {CONTACT.email} címre. A kiadott kupon adatait a beváltás nyilvántartása miatt a kupon lejártát követő 1 évig őrzöm.</li>
      </ul>

      <h2>4. Egészségügyi kérdőív</h2>
      <p>
        Az első edzés előtt egészségügyi kérdőívet kell kitölteni, hogy a terhelést biztonságosan, az egészségi
        állapotodhoz igazítva állíthassam be.
      </p>
      <ul>
        <li><strong>Kezelt adatok:</strong> egészségi állapotra vonatkozó adatok (pl. betegségek, sérülések, műtétek, szedett gyógyszerek, várandósság, panaszok), testméretek és felmérési eredmények. Ezek a GDPR 9. cikke szerinti <strong>különleges adatok</strong>.</li>
        <li><strong>Cél:</strong> a biztonságos, személyre szabott edzés és a sérülésmegelőzés.</li>
        <li><strong>Jogalap:</strong> kifejezett hozzájárulásod (GDPR 9. cikk (2) a) pont és 6. cikk (1) a) pont), amelyet a kérdőív aláírásával adsz meg.</li>
        <li><strong>Időtartam:</strong> az edzői együttműködés megszűnését követő 1 évig, illetve a hozzájárulás korábbi visszavonásáig.</li>
        <li><strong>Biztonság:</strong> a kérdőíveket bizalmasan, illetéktelenek számára hozzáférhetetlen módon tárolom, harmadik félnek nem adom át. Céges edzés esetén a megrendelő cég kizárólag összesített részvételi adatot kap, a résztvevők hozzájárulásával – egészségügyi adatot soha.</li>
      </ul>

      <h2>5. Számlázás</h2>
      <ul>
        <li><strong>Kezelt adatok:</strong> név, számlázási cím, adószám (cég esetén), a szolgáltatás és az ellenérték adatai.</li>
        <li><strong>Jogalap:</strong> jogi kötelezettség teljesítése (GDPR 6. cikk (1) c) pont; a számvitelről szóló 2000. évi C. törvény 169. §).</li>
        <li><strong>Időtartam:</strong> a számla kiállításától számított 8 év.</li>
      </ul>

      <h2>6. A weboldal technikai adatai és sütik</h2>
      <p>
        A tárhelyszolgáltató a weboldal biztonságos működése érdekében technikai naplóadatokat (pl. IP-cím,
        böngésző típusa, időpont) rögzíthet. A sütikről és a böngészőben tárolt adatokról a{' '}
        <Link to="/sutik">Süti tájékoztatóban</Link> olvashatsz.
      </p>
      <p>
        Az űrlapok robotok és tömeges beküldés elleni védelméhez a beküldő IP-címéből egy visszafejthetetlen kódot
        képzek (az IP-címet magát nem tárolom), és ezt legfeljebb 1 óráig őrzöm. Jogalap: jogos érdek (GDPR 6. cikk (1)
        f) pont) – a weboldal és a postafiók védelme.
      </p>

      <h2>7. Adatfeldolgozók és címzettek</h2>
      <ul>
        <li><strong>Tárhely:</strong> {HOSTING.name}, {HOSTING.address} – a weboldal kiszolgálása.</li>
        <li><strong>E-mail:</strong> Google Ireland Ltd. (Gmail / Google Workspace), Gordon House, Barrow Street, Dublin 4, Írország – az e-mailek (űrlap-értesítők, visszaigazolások, kupon e-mailek) küldése és fogadása.</li>
        <li>
          <strong>Bejelentkezés és online foglalási rendszer:</strong> Google Ireland Ltd. (Firebase Authentication és
          Cloud Firestore, Cloud Functions), Gordon House, Barrow Street, Dublin 4, Írország – a bejelentkezés, a foglalási
          adatok, a beküldött űrlapok és a kiadott kedvezménykuponok tárolása (adatközpont: Frankfurt, Németország).
        </li>
        <li>
          <strong>Hírlevélküldő:</strong> bevezetése esetén a szolgáltató neve itt kerül feltüntetésre{' '}
          <Todo>bevezetéskor kitöltendő</Todo>.
        </li>
      </ul>
      <p>
        Az Európai Gazdasági Térségen kívüli (USA) adattovábbítás az Európai Bizottság EU–USA adatvédelmi keretrendszerről
        szóló megfelelőségi határozata, illetve általános szerződési feltételek alapján történik. Személyes adatot nem
        értékesítek, és marketing célra harmadik félnek nem adok át.
      </p>

      <h2>8. Jogaid</h2>
      <ul>
        <li><strong>Hozzáférés:</strong> tájékoztatást kérhetsz a rólad kezelt adatokról.</li>
        <li><strong>Helyesbítés:</strong> kérheted a pontatlan adatok javítását.</li>
        <li><strong>Törlés:</strong> kérheted az adataid törlését, ha azok kezelésére már nincs jogalap.</li>
        <li><strong>Korlátozás és tiltakozás:</strong> kérheted az adatkezelés korlátozását, illetve tiltakozhatsz ellene.</li>
        <li><strong>Adathordozhatóság:</strong> kérheted az adataidat géppel olvasható formában.</li>
        <li><strong>Hozzájárulás visszavonása:</strong> bármikor, a visszavonás előtti adatkezelés jogszerűségét nem érintve.</li>
      </ul>
      <p>
        Kérelmedet a <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> címre küldheted; legkésőbb 1 hónapon belül
        válaszolok.
      </p>

      <h2>9. Jogorvoslat</h2>
      <p>
        Ha úgy érzed, hogy az adataid kezelése jogsértő, panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság
        Hatóságnál (NAIH): 1055 Budapest, Falk Miksa utca 9–11.; postacím: 1363 Budapest, Pf. 9.; telefon: +36 1 391
        1400; e-mail: ugyfelszolgalat@naih.hu; web: <a href="https://www.naih.hu" target="_blank" rel="noreferrer">www.naih.hu</a>.
        Jogaid megsértése esetén bírósághoz is fordulhatsz; a pert a lakóhelyed vagy tartózkodási helyed szerinti
        törvényszék előtt is megindíthatod.
      </p>
    </LegalPage>
  )
}
