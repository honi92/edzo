import { motion } from 'motion/react'
import SplitText from './SplitText'
import Particles from './Particles'

// A fejlécfotó asztalon a jobb oldalon, mobilon a szöveg fölött látszik.
// pos: a kivágás kiindulópontja (pl. 'center top'), imageMobile: külön kép mobilra,
// fit: 'contain' a háttér nélküli (kivágott) képekhez. lower: asztalon a menüsor alatt kezdődik a kép,
// hogy a fej teteje ne takarodjon le.
export default function PageHero({
  eyebrow, title, script, scriptSmall, sub, image, imageMobile, pos = 'center top', posMobile, fit = 'cover', lower = false, aside,
}) {
  return (
    <section className={`page-hero ${image ? 'has-img' : 'no-img'} ${aside ? 'has-aside' : ''}`}>
      {/* aside: kép helyett díszítő elem a jobb oldalon (pl. a Foglalás oldal naptára) */}
      {aside && <div className="page-hero-aside">{aside}</div>}
      {image && (
        <motion.div
          className={`page-hero-img fit-${fit} ${lower ? 'lower' : ''}`}
          style={{
            '--hero-img': `url(${image})`,
            '--hero-img-m': `url(${imageMobile || image})`,
            '--hero-pos': pos,
            '--hero-pos-m': posMobile || pos,
          }}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      <Particles count={20} />
      <div className="container page-hero-inner">
        <motion.div
          className="eyebrow"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <span className="eyebrow-line" />
          {eyebrow}
        </motion.div>
        <h1>
          <SplitText text={title} className="h1-white" delay={0.6} />
          {script && (
            <span className={`h1-brush ${scriptSmall ? 'small' : ''}`}>
              <SplitText text={script} delay={0.9} />
            </span>
          )}
        </h1>
        {sub && (
          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            {sub}
          </motion.p>
        )}
      </div>
    </section>
  )
}
