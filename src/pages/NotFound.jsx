import { motion } from 'motion/react'
import Page from '../components/Page'
import NeonButton from '../components/NeonButton'

export default function NotFound() {
  return (
    <Page className="notfound">
      <motion.h1
        className="flicker"
        animate={{ rotate: [-2, 2, -2] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        404
      </motion.h1>
      <p>Ez az oldal kihagyta az edzést…</p>
      <NeonButton to="/">Vissza a kezdőlapra</NeonButton>
    </Page>
  )
}
