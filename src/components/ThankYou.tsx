import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lines, TitleBanner } from './bits'
import { words } from '../data/wedding'
import pkaGold from '../assets/site/pka_gold.svg'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 60, dy: -40, left: '7%', top: '150px', w: 28, h: 25, a: '#fdffca', b: '#ffd70f', stroke: '#3b4708' },
  { dx: -50, dy: -30, left: '84%', top: '420px', w: 24, h: 21, a: '#ffd70f', b: '#fdffca', stroke: '#3b4708' },
]

export function ThankYou() {
  return (
    <section
      style={{
        position: 'relative',
        minHeight: 646,
        boxSizing: 'border-box',
        padding: '41px 16px 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#fdffca',
      }}
    >
      <Butterflies specs={BUTTERFLIES} />

      <TitleBanner frame="plain" color="#ffd70f" width={400} height={112} fontSize={18} fontWeight={400} padding="0 16%">
        <Lines lines={words.thanksHeading} />
      </TitleBanner>

      <p data-reveal="up" style={{ margin: '52px 0 0', maxWidth: 320, fontSize: 16, lineHeight: '29px' }}>
        <Lines lines={words.thanks[0]} />
      </p>
      <p data-reveal="up" style={{ margin: '29px 0 0', maxWidth: 320, fontSize: 16, lineHeight: '29px' }}>
        <Lines lines={words.thanks[1]} />
      </p>

      <img
        data-reveal="fade"
        data-sway=""
        src={pkaGold}
        alt=""
        aria-hidden="true"
        style={{ width: '82%', height: 'auto', marginTop: 28 }}
      />
    </section>
  )
}
