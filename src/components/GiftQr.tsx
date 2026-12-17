import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lines, PictureSlot, TitleBanner } from './bits'
import { gift, words } from '../data/wedding'
import paper from '../assets/site/paper.webp'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 50, dy: -60, left: '8%', top: '500px', w: 28, h: 25, a: '#e0b400', b: '#e8774f', stroke: '#5a4a00' },
  { dx: -40, dy: -40, left: '82%', top: '700px', w: 22, h: 19, a: '#e8774f', b: '#e0b400', stroke: '#5a4a00' },
]

export function GiftQr() {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 830,
        boxSizing: 'border-box',
        padding: '29px 0 40px',
        background: '#f4f3ef',
      }}
    >
      <Butterflies specs={BUTTERFLIES} />
      <img
        src={paper}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <TitleBanner frame="dkgold" color="#b39800" fontWeight={600}>
          {words.giftHeading}
          <span style={{ fontSize: 18 }}>{words.giftHeadingSmall}</span>
        </TitleBanner>

        <p
          data-reveal="up"
          style={{
            margin: '20px 12px 0',
            fontSize: 'clamp(17px, 4.4vw, 20px)',
            fontWeight: 500,
            lineHeight: '32px',
            color: '#556907',
          }}
        >
          <Lines lines={words.giftNote} />
        </p>

        <PictureSlot
          caption="QR CODE"
          src={gift.qr}
          ratio="307 / 330"
          fit="contain"
          background="#bbddff"
          color="#2f4a66"
          fontSize={14}
          style={{ width: '62%', marginTop: 15 }}
        />
      </div>
    </section>
  )
}
