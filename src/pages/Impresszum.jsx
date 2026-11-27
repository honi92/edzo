import LegalPage, { Todo } from '../components/LegalPage'
import { CONTACT } from '../data/services'
import { COMPANY, HOSTING, LEGAL_UPDATED } from '../data/legal'

const Row = ({ k, children }) => (
  <tr>
    <th>{k}</th>
    <td>{children}</td>
  </tr>
)

export default function Impresszum() {
  return (
    <LegalPage eyebrow="Jogi információk" title="Impresszum" updated={LEGAL_UPDATED}>
      <h2>A weboldal üzemeltetője</h2>
      <table className="legal-table">
        <tbody>
          <Row k="Név">{COMPANY.name}</Row>
          <Row k="Márkanév">{COMPANY.brand}</Row>
          <Row k="Székhely">{COMPANY.seat || <Todo />}</Row>
          <Row k="Adószám">{COMPANY.taxNumber || <Todo />}</Row>
          <Row k="Nyilvántartási szám">{COMPANY.registryNumber || <Todo />}</Row>
          <Row k="Nyilvántartó hatóság">{COMPANY.registry}</Row>
          <Row k="ÁFA">{COMPANY.vat}</Row>
          <Row k="E-mail"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></Row>
          <Row k="Telefon">{CONTACT.phone || <Todo />}</Row>
          <Row k="Weboldal">https://honiedzo.hu</Row>
        </tbody>
      </table>

      <h2>Tárhelyszolgáltató</h2>
      <table className="legal-table">
        <tbody>
          <Row k="Név">{HOSTING.name}</Row>
          <Row k="Cím">{HOSTING.address}</Row>
          <Row k="Elérhetőség"><a href={HOSTING.web} target="_blank" rel="noreferrer">{HOSTING.web}</a></Row>
        </tbody>
      </table>

      <h2>Szerzői jog</h2>
      <p>
        A weboldalon található szövegek, fotók, logó és letölthető anyagok a {COMPANY.brand} szellemi tulajdonát
        képezik. A letöltött anyagok kizárólag saját, személyes használatra engedélyezettek; azok másolása, továbbadása
        vagy kereskedelmi felhasználása előzetes írásbeli engedély nélkül tilos.
      </p>

      <h2>Egészségügyi figyelmeztetés</h2>
      <p>
        A weboldalon és a letölthető anyagokban található információk általános ismeretek, nem helyettesítik az orvosi
        vagy dietetikai tanácsot. Szív- és érrendszeri, anyagcsere- vagy ízületi betegség, várandósság, illetve
        gyógyszerszedés esetén az edzés megkezdése és táplálékkiegészítők használata előtt egyeztess orvosoddal.
      </p>
    </LegalPage>
  )
}
