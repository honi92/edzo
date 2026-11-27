import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Cookie } from 'lucide-react'
import { setConsent, useConsentDecided } from '../lib/consent'

export default function CookieBanner() {
  const decided = useConsentDecided()
  const [details, setDetails] = useState(false)
  const [stats, setStats] = useState(false)
  const [marketing, setMarketing] = useState(false)

  const save = (all) =>
    setConsent({ necessary: true, statistics: all ?? stats, marketing: all ?? marketing })

  return (
    <AnimatePresence>
      {!decided && (
        <motion.div
          className="cookie"
          role="dialog"
          aria-label="Süti beállítások"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ delay: 1, type: 'spring', stiffness: 140, damping: 20 }}
        >
          <div className="cookie-head">
            <Cookie size={26} />
            <strong>Sütik</strong>
          </div>
          <p>
            Az oldal a működéshez szükséges tárolást használja. Látogatottságmérő vagy marketing sütit csak a
            hozzájárulásoddal használnánk. Részletek: <Link to="/sutik">Süti tájékoztató</Link>,{' '}
            <Link to="/adatkezeles">Adatkezelési tájékoztató</Link>.
          </p>
          <AnimatePresence>
            {details && (
              <motion.div
                className="cookie-details"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <label><input type="checkbox" checked disabled /> Szükséges (mindig aktív)</label>
                <label><input type="checkbox" checked={stats} onChange={(e) => setStats(e.target.checked)} /> Statisztika</label>
                <label><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Marketing</label>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="cookie-actions">
            <button className="cookie-btn ghost" onClick={() => (details ? save() : setDetails(true))}>
              {details ? 'Kiválasztottak mentése' : 'Beállítások'}
            </button>
            <button className="cookie-btn ghost" onClick={() => save(false)}>Csak szükséges</button>
            <button className="cookie-btn solid" onClick={() => save(true)}>Elfogadom</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
