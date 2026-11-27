import { motion } from 'motion/react'
import { Check, GraduationCap, Music, Dumbbell, Sparkles } from 'lucide-react'
import Page from '../components/Page'
import PageHero from '../components/PageHero'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import CtaBand from '../components/CtaBand'
import RotatingBadge from '../components/RotatingBadge'
import { img } from '../data/services'

const journey = [
  {
    icon: Sparkles,
    t: 'Ahol minden kezdődött',
    d: 'Gyerekként a művészi torna világában nőttem fel. Itt raktam le azokat az alapokat, amelyekre ma is építek: a hajlékonyságot, az egyensúlyt, a tökéletes testtartást és azt a precizitást, ahol minden mozdulatnak célja és helye van.',
  },
  {
    icon: Music,
    t: 'A színpad és a verseny',
    d: 'Innen vezetett az utam az akrobatikus rock and rollhoz, amelyet versenyszerűen táncoltam lány formációban. Itt tanultam meg igazán, mit jelent a fegyelem, a csapatszellem és a teljesítmény nyomás alatt.',
  },
  {
    icon: Dumbbell,
    t: 'Az erő világa',
    d: 'Később a testépítés és a konditerem ragadott magával. Megtanultam, hogy a valódi eredmény nem szerencse kérdése, hanem következetességé, pontos tervezésé és kitartásé.',
  },
  {
    icon: GraduationCap,
    t: 'Szakmai alapok',
    d: 'A Testnevelési Főiskolán végeztem, mint Fitness instruktor, ahol az edzéselmélet, a mozgástan és a sport élettani hátterének ismereteit sajátítottam el. Így minden edzéstervem mögött szakmailag megalapozott tudás is áll.',
    extra: [
      'GymStick personal trainer és muscle trainer',
      'Okleveles Kinesiology-taping terapeuta',
    ],
    logo: { src: 'gymstick-logo.png', alt: 'GymStick – Horváth Nikoletta Zsuzsanna, Budapest – Czégel Erika hivatalos edzője' },
  },
]

const helpWith = [
  'Személyi edzés',
  'Edzéstervezés',
  'Formába hozás és alakformálás',
  'Izomépítés és erőfejlesztés',
  'Erőnlét és állóképesség',
  'Hajlékonyság és mobilitás',
  'Testtartásjavítás',
  'Koordináció és egyensúly fejlesztése',
  'Kezdő program',
  'Kiegészítő edzés sportolóknak és táncosoknak',
  'Csoportos fitness órák',
  'Motiváció és életmódváltás',
]

export default function About() {
  return (
    <Page>
      <PageHero
        eyebrow="Rólam"
        title="Horváth Nikoletta"
        script="edző & fitness instruktor"
        scriptSmall
        sub={
          <>
            A Testnevelési Főiskolán végzett edző és államilag elismert fitness instruktor.
            <span className="hero-sub-list">
              <span><Check size={18} strokeWidth={3} /> GymStick personal trainer és muscle trainer</span>
              <span><Check size={18} strokeWidth={3} /> Okleveles Kinesiology-taping terapeuta</span>
            </span>
          </>
        }
      />

      <section className="section">
        <div className="container about-grid">
          <Reveal from="left" className="about-img about-img-full">
            <img src={img('p9629.jpg')} alt="Horváth Nikoletta személyi edző" />
            <div className="about-badge"><RotatingBadge size={130} /></div>
          </Reveal>
          <div>
            <SectionTitle eyebrow="Szia, Niki vagyok!" title="Nálam a mozgás életforma" />
            <Reveal delay={0.1}>
              <p className="detail-desc">
                Horváth Nikoletta vagyok, a Testnevelési Főiskolán végzett edző és államilag elismert fitness
                instruktor. Nálam a mozgás nem egy rövid kitérő az életemben: ez az, ami mindig is meghatározott.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="detail-desc">
                Nálam nincsenek sablonedzések. Felmérem, honnan indulsz, megismerem a céljaidat, és olyan tervet állítok
                össze, amely valóban hozzád szól. Végig melletted leszek, motiválok, figyelek a helyes technikára, és
                akkor is továbblendítelek, amikor épp elfogyna a lendület.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionTitle eyebrow="Az utam" title="Torna, rock and roll, testépítés" center />
          <div className="journey">
            <motion.div
              className="journey-line"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
            />
            {journey.map((j, i) => (
              <Reveal key={j.t} from={i % 2 ? 'right' : 'left'} delay={0.1} className={`journey-item ${i % 2 ? 'right' : 'left'}`}>
                <motion.span className="journey-dot" whileHover={{ scale: 1.2, rotate: 15 }}>
                  <j.icon size={26} />
                </motion.span>
                <div className="journey-card">
                  <h4>{j.t}</h4>
                  <p>{j.d}</p>
                  {j.extra && (
                    <ul className="journey-extra">
                      {j.extra.map((x) => (
                        <li key={x}><Check size={16} strokeWidth={3} /> {x}</li>
                      ))}
                    </ul>
                  )}
                  {j.logo && <img className="journey-logo" src={img(j.logo.src)} alt={j.logo.alt} loading="lazy" />}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid reverse">
          <div>
            <SectionTitle eyebrow="Amit ma adok neked" title="Amiben segíthetek" />
            <Reveal>
              <p className="detail-desc">
                Kevés edző mondhatja el magáról, hogy ilyen sokoldalú mozgásos háttérrel és szakmai felkészültséggel
                rendelkezik. Nálam nemcsak erősebb és formásabb leszel, hanem jobban is mozogsz: javul a koordinációd, a
                hajlékonyságod, a testtartásod és az állóképességed.
              </p>
            </Reveal>
            <ul className="help-list">
              {helpWith.map((h, i) => (
                <motion.li
                  key={h}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Check size={16} strokeWidth={3} /> {h}
                </motion.li>
              ))}
            </ul>
          </div>
          <Reveal from="right" className="about-img">
            <img src={img('p9705.jpg')} alt="" />
          </Reveal>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container philosophy">
          <Reveal from="zoom">
            <span className="eyebrow center-eyebrow">A filozófiám</span>
            <blockquote>
              „Hiszem, hogy az edzésnek egyszerre kell kihívásnak és örömnek lennie. Nem az a cél, hogy néhány hétig
              kínlódj, hanem hogy megszeresd a mozgást, és tartós változást érj el.”
            </blockquote>
            <p className="philosophy-script">A többit csináljuk együtt!</p>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </Page>
  )
}
