import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import BrandIcon from './BrandIcon'
import { CONTACT, viberLink } from '../data/services'

export const YOUTUBE_SOON = 'Hamarosan elérhetőek online edzésvideók egyedi hozzáféréssel.'

// Facebook, Instagram, Viber és YouTube ikonok. A Viber telefonszám nélkül a kapcsolat oldalra visz,
// a YouTube amíg nincs csatorna, egy „hamarosan” buborékot mutat.
export default function SocialLinks({ className = '' }) {
  const viber = viberLink()
  const [soon, setSoon] = useState(false)

  useEffect(() => {
    if (!soon) return
    const t = setTimeout(() => setSoon(false), 4500)
    return () => clearTimeout(t)
  }, [soon])

  const items = [
    { key: 'facebook', label: 'Facebook', href: CONTACT.facebook },
    { key: 'instagram', label: 'Instagram', href: CONTACT.instagram },
    { key: 'viber', label: 'Viber', href: viber, to: viber ? null : '/kapcsolat' },
    { key: 'youtube', label: 'YouTube – online edzésvideók hamarosan', href: CONTACT.youtube, soon: !CONTACT.youtube },
  ]
  return (
    <div className={`social-links ${className}`}>
      {items.map((it, i) => {
        const inner = <BrandIcon name={it.key} size={17} />
        const motionProps = {
          initial: { opacity: 0, scale: 0 },
          animate: { opacity: 1, scale: 1 },
          transition: { delay: 0.9 + i * 0.1, type: 'spring' },
          whileHover: { y: -3, scale: 1.12 },
          className: `social-btn social-${it.key}`,
          'aria-label': it.label,
          title: it.label,
        }
        if (it.soon) {
          return (
            <motion.button key={it.key} type="button" onClick={() => setSoon((v) => !v)} aria-expanded={soon} {...motionProps}>
              {inner}
            </motion.button>
          )
        }
        return it.to ? (
          <motion.span key={it.key} {...motionProps}>
            <Link to={it.to}>{inner}</Link>
          </motion.span>
        ) : (
          <motion.a key={it.key} href={it.href} target="_blank" rel="noreferrer" {...motionProps}>
            {inner}
          </motion.a>
        )
      })}
      <AnimatePresence>
        {soon && (
          <motion.div
            className="social-soon"
            role="status"
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            onClick={() => setSoon(false)}
          >
            <BrandIcon name="youtube" size={18} />
            <span>{YOUTUBE_SOON}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
