import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import Partners from './Partners'
import SocialLinks from './SocialLinks'
import { CONTACT, img, services, telLink } from '../data/services'
import { resetConsent } from '../lib/consent'

export default function Footer() {
  return (
    <>
    <Partners />
    <footer className="footer">
      <div className="footer-glow" aria-hidden />
      <div className="container footer-grid">
        <div>
          <img src={img('logo.png')} alt="HN logó" className="footer-logo" />
          <p className="muted">
            Személyre szabott edzés és támogatás – erősebb test, magabiztosabb én.
          </p>
          <SocialLinks className="footer-social" />
        </div>
        <div>
          <h4>Szolgáltatások</h4>
          {services.map((s) => (
            <Link key={s.slug} to={`/szolgaltatasok/${s.slug}`}>{s.title}</Link>
          ))}
        </div>
        <div>
          <h4>Oldalak</h4>
          <Link to="/arak">Árak</Link>
          <Link to="/cegeknek">Cégeknek</Link>
          <Link to="/ajandekutalvany">Ajándékutalvány</Link>
          <Link to="/ingyenes-anyagok">Ingyenes anyagok</Link>
          <Link to="/rolam">Rólam</Link>
          <Link to="/kapcsolat">Kapcsolat</Link>
        </div>
        <div>
          <h4>Kapcsolat</h4>
          <a href={`mailto:${CONTACT.email}`}><Mail size={16} /> {CONTACT.email}</a>
          {CONTACT.phone && <a href={telLink()}><Phone size={16} /> {CONTACT.phone}</a>}
          <span><MapPin size={16} /> {CONTACT.city}</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} HN Personal Training – Horváth Nikoletta. Minden jog fenntartva.</span>
        <nav className="footer-legal">
          <Link to="/impresszum">Impresszum</Link>
          <Link to="/aszf">ÁSZF</Link>
          <Link to="/adatkezeles">Adatkezelési tájékoztató</Link>
          <Link to="/sutik">Süti tájékoztató</Link>
          <button onClick={resetConsent}>Süti beállítások</button>
        </nav>
      </div>
    </footer>
    </>
  )
}
