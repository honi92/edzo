import Page from '../components/Page'
import PageHero from '../components/PageHero'
import CtaBand from '../components/CtaBand'
import SectionTitle from '../components/SectionTitle'
import PackagesGrid from '../components/PackagesGrid'
import Marquee from '../components/Marquee'
import { ServiceCard } from './Home'
import { services, img } from '../data/services'

export default function Services() {
  return (
    <Page>
      <PageHero
        eyebrow="Szolgáltatások"
        title="Válaszd ki a"
        script="saját utad!"
        sub="Konzultációtól a teljes körű, kiegészítőkkel támogatott programig – minden csomag rád szabva."
        image={img('p9698.jpg')}
        pos="center 4%"
      />
      <Marquee items={['Ingyenes konzultáció', 'Személyi edzés', 'Alap · Komplex · Prémium · VIP', 'Csoportos edzés', 'Céges edzés', 'Kineziológiai tapaszolás']} reverse />
      <section className="section">
        <div className="container cards-grid cards-3">
          {services.map((s, i) => (
            <ServiceCard key={s.slug} s={s} i={i % 3} />
          ))}
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <SectionTitle eyebrow="3 hónapos csomagok" title="Alap · Komplex · Prémium · VIP" center />
          <PackagesGrid compact />
        </div>
      </section>
      <CtaBand />
    </Page>
  )
}
