import Page from '../components/Page'
import PageHero from '../components/PageHero'
import LeadMagnet from '../components/LeadMagnet'
import { img } from '../data/services'

export default function Downloads() {
  return (
    <Page>
      <PageHero
        eyebrow="Ingyenes anyagok"
        title="Ingyenes"
        script="letölthető anyagok"
        scriptSmall
        sub="Mozgásprogramok és útmutatók otthonra, irodába és az edzőterembe – plusz 10% kupon az első bérletedből."
        image={img('p9757.jpg')}
        pos="center"
      />
      <LeadMagnet full />
    </Page>
  )
}
