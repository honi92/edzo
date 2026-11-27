import {
  Dumbbell, PersonStanding, Scale, HeartPulse, Move, Heart, Timer, Zap, BarChart3, Target, Armchair, Backpack,
  TriangleAlert, Sparkle,
} from 'lucide-react'
import Reveal from './Reveal'
import SectionTitle from './SectionTitle'
import { img } from '../data/services'

// A csoportos edzések oldalán: mi az a GymStick (a „Weboldal – Gymstick aloldal” anyag alapján).

export function GymStickNotice() {
  return (
    <div className="gs-notice" role="note">
      <TriangleAlert size={30} />
      <p>
        <strong>Fontos:</strong> időben jelentkezz az órára, mert eszköz szükséges hozzá, ezért a helyek korlátozottak!
      </p>
    </div>
  )
}

const stats = [
  { v: '130 cm', d: 'bothossz, szétszedve 75 cm – könnyen hordozható' },
  { v: '2 kötél', d: 'gumikötél lábhurokkal a bot két végén' },
  { v: '5 fokozat', d: 'a terápiástól a nagyon erősig' },
  { v: '1–30 kg', d: 'ellenállás, fokozattól függően' },
]

const history = [
  { y: '2003', d: 'Megalakul a Gymstick International Finnországban.' },
  { y: '2004', d: 'Finnország leginnovatívabb fitneszterméke díj.' },
  { y: '2005–06', d: 'ISPO Brand New Award döntős Münchenben; Ausztráliában az év otthoni edzőeszköze.' },
  { y: 'Ma', d: 'Több mint 45 országban használják – edzőtermekben, gyógytornán és otthon.' },
]

const reasons = [
  { i: Dumbbell, t: 'Erő és izomtónus', d: 'A gumikötelek ellenállása a teljes mozgástartományban dolgoztatja az izmokat – súlyzó nélkül. A kar, a váll, a hát, a mell, a fenék és a láb is feszesebb, formásabb lesz.' },
  { i: PersonStanding, t: 'Erős törzs, jobb tartás', d: 'Minden gyakorlatnál stabilizálni kell, ezért a has- és hátizmok végig dolgoznak. Az erősebb törzs egyenesebb tartást és stabilabb gerincet ad a hétköznapokban is.' },
  { i: Scale, t: 'Egyensúly és koordináció', d: 'Az ellenállás több irányból érkezik, így a test folyamatosan egyensúlyoz. Javul a mozgások összehangolása és a testtudat – ez esések megelőzésében is segít.' },
  { i: HeartPulse, t: 'Állóképesség', d: 'Dinamikus, zenés tempóban a szív- és érrendszert is edzi. Kevesebbet fáradsz a lépcsőn, a munkában és a sportban.' },
  { i: Move, t: 'Mozgékonyság', d: 'A bottal végzett nyújtó és forgató gyakorlatok átmozgatják a vállat, a csípőt és a gerincet. A merev, „beállt” testrészek újra szabadabban mozognak.' },
  { i: Heart, t: 'Ízületkímélő', d: 'Nincs ugrálás és ütésszerű terhelés, a kötél ereje egyenletes és kontrollált. A térdnek, a csípőnek és a deréknak is barátságos.' },
  { i: Timer, t: 'Hatékony időkihasználás', d: 'Egy gyakorlatban egyszerre több izomcsoport dolgozik, így 60 perc alatt valóban teljes testes edzést kapsz – nem kell gépről gépre járni.' },
  { i: Zap, t: 'Kalóriaégetés, testformálás', d: 'Az erő- és a kardióedzés egy órában találkozik, így sok izom dolgozik egyszerre. Ez jó alap a fogyáshoz és a feszesebb alakhoz, megfelelő étkezéssel kiegészítve.' },
  { i: BarChart3, t: 'Fokozatosan növelhető', d: 'Öt ellenállási fokozat (1–30 kg) és a fogás szélessége is szabályozza a terhelést. Ugyanazzal a gyakorlattal kezdő és haladó is a saját szintjén edz.' },
  { i: Target, t: 'Mélyizmok és apró stabilizálók', d: 'A rugalmas ellenállás miatt a nagy izmok mellett a kis, támasztó izmok is dolgoznak. Ezek védik az ízületeket, és stabilabbá teszik a mozgást.' },
  { i: Armchair, t: 'Ülőmunka ellensúlyozása', d: 'Az evező- és nyitó gyakorlatok a hát felső részét és a vállat erősítik, amit a sok ülés és képernyőzés elgyengít. Kevesebb feszülés a nyakban és a vállban.' },
  { i: Backpack, t: 'Bárhol használható', d: 'A bot szétszedve 75 cm, a táskában elfér. Teremben, otthon, irodában vagy a szabadban is ugyanúgy működik – egyedül vagy csoportban.' },
]

const forWhom = [
  ['Kezdőknek', ', akik biztonságosan, könnyű ellenállással szeretnének elindulni.'],
  ['Haladóknak és sportolóknak', ' – jégkorongban, fociban és teniszben is használják kiegészítő edzésre.'],
  ['Idősebbeknek', ', akik az erő és az egyensúly megtartásán dolgoznak.'],
  ['Sérülés után visszatérőknek', ' – a legkönnyebb fokozat gyógytornán is használatos; ilyenkor előbb egyeztess orvosoddal vagy gyógytornászoddal.'],
  ['Ülőmunkát végzőknek', ', akiknek a hát, a váll és a tartás a leggyengébb pontja.'],
]

const sticks = [
  { c: '#3fa34d', t: 'Zöld – könnyű', d: '1–10 kg · kezdők, terápia' },
  { c: '#2f6fd6', t: 'Kék – közepes', d: '1–15 kg' },
  { c: '#000', t: 'Fekete – erős', d: '1–20 kg' },
  { c: '#a8adb3', t: 'Ezüst – extra erős', d: '1–25 kg' },
  { c: '#d4a52a', t: 'Arany – szuper erős', d: '1–30 kg' },
]

export default function GymStickSection() {
  return (
    <>
      <section className="section section-alt" id="gymstick">
        <div className="container">
          <div className="gs-script">GymStick edzés</div>
          <SectionTitle eyebrow="Egy eszköz, ezer mozdulat" title="Mi az a GymStick?" />
          <Reveal>
            <p className="gs-lead">
              Erő, egyensúly, jó tartás és állóképesség – egyetlen könnyű eszközzel, ízületkímélő módon. 60 perc,
              legfeljebb 12 fővel, kezdőknek és haladóknak is.
            </p>
          </Reveal>
          <div className="gs-pills">
            {['Erő', 'Egyensúly', 'Tartás', 'Állóképesség', 'Ízületkímélő'].map((p) => (
              <span key={p}><Sparkle size={14} /> {p}</span>
            ))}
          </div>
          <div className="gs-what">
            <Reveal from="left">
              <h3 className="gs-h3">Egyszerű eszköz, sokoldalú edzés</h3>
              <p>
                A GymStick egy üvegszálas edzőbot, amelynek mindkét végén egy-egy gumikötél fut, a kötelek végén
                lábhurokkal. A lábaddal rögzíted a köteleket, a botot a kezedben tartod – így szinte bármilyen irányban
                és testhelyzetben ellenállással dolgozol.
              </p>
              <p>
                Guggolás, kitörés, evezés, nyomás, törzsforgatás: a klasszikus súlyzós gyakorlatok mind elvégezhetők
                vele, közben pedig a mélyizmoknak folyamatosan stabilizálniuk kell. Ettől lesz igazi teljes testes edzés.
              </p>
              <img className="gs-logo" src={img('gymstick-logo.png')} alt="GymStick – Horváth Nikoletta Zsuzsanna hivatalos GymStick edző" loading="lazy" />
            </Reveal>
            <div className="gs-stats">
              {stats.map((s, i) => (
                <Reveal key={s.v} delay={i * 0.08} className="gs-stat">
                  <strong>{s.v}</strong>
                  <span>{s.d}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Honnan jön?" title="Finn sportszakemberek ötlete" />
          <Reveal>
            <p className="gs-lead">
              A GymSticket két finn sportszakember, Risto Kasurinen és Miika Vesalainen alkotta meg. Mindketten
              sportolóként és oktatóként dolgoztak a Finn Sportintézetben; Kasurinen a nordic walking egyik elindítója,
              Vesalainen pedig személyi edző és erőnléti edző volt. A céljuk egyszerű volt: olyan eszközt és programot
              adni, amivel többen és többet mozognak.
            </p>
          </Reveal>
          <div className="gs-history">
            {history.map((h, i) => (
              <Reveal key={h.y} delay={i * 0.1} className="gs-year">
                <strong>{h.y}</strong>
                <p>{h.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionTitle
            eyebrow="Mire jó?"
            title="12 ok, amiért megéri"
            sub="Egyetlen eszköz, mégis szinte minden, amire a testednek szüksége van: erő, kitartás, egyensúly és jó közérzet."
          />
          <div className="benefits-grid cols-3">
            {reasons.map(({ i: I, t, d }, n) => (
              <Reveal key={t} delay={(n % 3) * 0.08} className="benefit">
                <div className="benefit-icon"><I size={30} /></div>
                <h4>{t}</h4>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container gs-two">
          <div>
            <SectionTitle eyebrow="Kinek való?" title="Szinte mindenkinek – a fokozat a lényeg" />
            <ul className="gs-list">
              {forWhom.map(([b, r]) => (
                <li key={b}><Sparkle size={14} /><span><strong>{b}</strong>{r}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <SectionTitle eyebrow="Ellenállási fokozatok" title="Melyik bot a tiéd?" sub="Az első órán segítek kiválasztani a neked megfelelő erősséget." />
            <div className="gs-sticks">
              {sticks.map((s) => (
                <div key={s.t} className="gs-stick">
                  <span className="gs-dot" style={{ background: s.c }} />
                  <div>
                    <strong>{s.t}</strong>
                    <span>{s.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="container">
          <GymStickNotice />
          <p className="gs-small">
            A GymStick a Gymstick International Oy védjegye. Egészségügyi panasz esetén edzés előtt kérd ki orvosod véleményét.
          </p>
        </div>
      </section>
    </>
  )
}
