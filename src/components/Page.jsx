import { motion } from 'motion/react'
import { img } from '../data/services'

const ease = [0.76, 0, 0.24, 1]

// Minden oldal ebbe kerül: belépéskor/kilépéskor egy neon pink függöny söpör végig.
export default function Page({ children, className = '' }) {
  return (
    <>
      <motion.div
        className="curtain"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.7, ease } }}
        exit={{ scaleY: 0 }}
        style={{ originY: 0 }}
      >
        <motion.img
          className="curtain-logo"
          src={img('logo.png')}
          alt=""
          initial={{ scale: 0.85, opacity: 1 }}
          animate={{ scale: 1.1, opacity: 0, transition: { duration: 0.5 } }}
        />
      </motion.div>
      <motion.div
        className="curtain curtain-dark"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.45, ease } }}
        style={{ originY: 1 }}
      />
      <motion.main
        className={`page ${className}`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        {children}
      </motion.main>
    </>
  )
}
