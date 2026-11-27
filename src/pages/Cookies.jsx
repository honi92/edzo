import { Link } from 'react-router-dom'
import LegalPage from '../components/LegalPage'
import NeonButton from '../components/NeonButton'
import { resetConsent, getConsent } from '../lib/consent'
import { LEGAL_UPDATED } from '../data/legal'

const rows = [
  ['hn-cookie-consent', 'Szükséges', 'A süti-beállításaid megjegyzése.', 'amíg nem törlöd'],
  ['hn-downloads-unlocked', 'Szükséges', 'Megjegyzi, hogy feliratkoztál, így újra letöltheted az ingyenes anyagokat.', 'amíg nem törlöd'],
  ['hn-auth', 'Szükséges', 'Megjegyzi, hogy bejelentkeztél, így a bejelentkezés oldalbetöltéskor helyreáll.', 'kijelentkezésig'],
  ['firebase:authUser… (IndexedDB)', 'Szükséges', 'A Google-bejelentkezés munkamenete (Firebase Authentication) – csak ha bejelentkezel.', 'kijelentkezésig'],
]

export default function Cookies() {
  const c = getConsent()
  return (
    <LegalPage eyebrow="Sütik" title="Süti tájékoztató" updated={LEGAL_UPDATED}>
      <p>
        A sütik (cookie-k) és a böngésző helyi tárhelye (localStorage) kis adatfájlok, amelyeket a weboldal a
        készülékeden tárol. A honiedzo.hu jelenleg <strong>csak a működéshez szükséges</strong> tárolást használ,
        látogatottságmérő (pl. Google Analytics) vagy marketing (pl. Facebook-pixel) süti nincs az oldalon. A
        betűtípusokat is saját tárhelyről töltjük, így a látogatásodról harmadik fél nem kap adatot.
      </p>

      <h2>Az oldalon használt tárolás</h2>
      <div className="price-table-scroll">
        <table className="legal-table wide">
          <thead>
            <tr><th>Név</th><th>Típus</th><th>Cél</th><th>Időtartam</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>{r.map((c, i) => <td key={i}>{i === 0 ? <code>{c}</code> : c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Statisztikai és marketing sütik</h2>
      <p>
        Ha a jövőben látogatottságmérést vagy hirdetéskövetést vezetünk be, azok csak akkor töltődnek be, ha a
        süti-ablakban a „Statisztika” vagy „Marketing” kategóriához hozzájárultál. Az itt szereplő listát ilyenkor
        frissítjük.
      </p>

      <h2>Külső oldalak</h2>
      <p>
        A Facebook, Instagram és Viber gombok külső oldalakra visznek; ezek saját sütiket használhatnak,
        amelyekre az adott szolgáltató adatkezelési tájékoztatója vonatkozik.
      </p>

      <h2>A beállításaid</h2>
      <p>
        Jelenlegi beállítás:{' '}
        <strong>
          {c ? `szükséges${c.statistics ? ', statisztika' : ''}${c.marketing ? ', marketing' : ''}` : 'még nem döntöttél'}
        </strong>
        . A sütiket a böngésződ beállításaiban is törölheted.
      </p>
      <NeonButton onClick={resetConsent} variant="ghost">Süti beállítások módosítása</NeonButton>
      <p className="muted">
        Részletek az adatkezelésről: <Link to="/adatkezeles">Adatkezelési tájékoztató</Link>.
      </p>
    </LegalPage>
  )
}
