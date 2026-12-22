import { Butterflies, type ButterflySpec } from './Butterfly'
import { Sparkles, type SparkSpec } from './Sparkle'
import { Lines, TitleBanner } from './bits'
import { words } from '../data/wedding'
import pkaGold from '../assets/site/pka_gold.svg'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 60, dy: -40, left: '7%', top: '150px', w: 28, h: 25, a: '#fdffca', b: '#ffd70f', stroke: '#3b4708' },
  { dx: -50, dy: -30, left: '84%', top: '420px', w: 24, h: 21, a: '#ffd70f', b: '#fdffca', stroke: '#3b4708' },
]

/** The gold glints that catch the eye as this section scrolls past. */
const SPARKS: SparkSpec[] = [
  { left: '12%', top: '14%', size: 27, delay: 200, dur: 5200 },
  { left: '86%', top: '19%', size: 21, delay: 2600 },
  { left: '8%', top: '66%', size: 23, delay: 1500, dur: 4600 },
  { left: '86%', top: '72%', size: 25, delay: 3100 },
  { left: '48%', top: '90%', size: 19, delay: 2000, dur: 5600 },
]

export function ThankYou() {
  return (
    <section
      style={{
        position: 'relative',
        minHeight: 646,
        boxSizing: 'border-box',
        padding: '62px 16px 78px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#fdffca',
      }}
    >
      <Butterflies specs={BUTTERFLIES} />
      <Sparkles specs={SPARKS} tone="light" />

      <TitleBanner
        frame="tall"
        color="#f6c400"
        width={430}
        // 478.09 / 102.64 — the frame artwork's own ratio, so the end
        // caps keep their shape on a narrow phone
        aspect={4.658}
        fontSize="clamp(16px, 4.9vw, 23px)"
        fontWeight={700}
        padding="0 11%"
      >
        <Lines lines={words.thanksHeading} />
      </TitleBanner>

      <p data-reveal="up" style={{ margin: '52px 0 0', maxWidth: 320, fontSize: 18, lineHeight: '32px' }}>
        <Lines lines={words.thanks[0]} />
      </p>
      <p data-reveal="up" style={{ margin: '29px 0 0', maxWidth: 320, fontSize: 18, lineHeight: '32px' }}>
        <Lines lines={words.thanks[1]} />
      </p>

      <img
        data-reveal="fade"
        data-sway=""
        src={pkaGold}
        alt=""
        aria-hidden="true"
        style={{ width: '82%', height: 'auto', marginTop: 64 }}
      />
    </section>
  )
}
