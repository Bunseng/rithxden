import { Butterflies, type ButterflySpec } from './Butterfly'
import { Sparkles, type SparkSpec } from './Sparkle'
import { Lines, PictureSlot, TitleBanner } from './bits'
import { contact, gift, words } from '../data/wedding'
import paper from '../assets/site/paper.webp'
import coupleTemple from '../assets/site/couple_temple.webp'
import divider from '../assets/site/divider.webp'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 50, dy: -60, left: '8%', top: '500px', w: 28, h: 25, a: '#e0b400', b: '#e8774f', stroke: '#5a4a00' },
  { dx: -40, dy: -40, left: '82%', top: '700px', w: 22, h: 19, a: '#e8774f', b: '#e0b400', stroke: '#5a4a00' },
]

/** The gold glints that catch the eye as this section scrolls past. */
const SPARKS: SparkSpec[] = [
  { left: '6%', top: '10%', size: 25, delay: 1000 },
  { left: '86%', top: '15%', size: 21, delay: 2800, dur: 5200 },
  { left: '5%', top: '48%', size: 19, delay: 2100, dur: 3800 },
  { left: '86%', top: '55%', size: 27, delay: 400, dur: 5000 },
  { left: '18%', top: '90%', size: 23, delay: 3300 },
  { left: '82%', top: '90%', size: 17, delay: 1600, dur: 4400 },
]

export function GiftQr() {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 830,
        boxSizing: 'border-box',
        padding: '58px 0 84px',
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
      <Sparkles specs={SPARKS} tone="dark" />

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <TitleBanner frame="dkgold" color="#a07f00" fontWeight={600}>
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
          ratio={gift.qrRatio}
          fit="contain"
          background="#ffffff"
          color="#2f4a66"
          fontSize={14}
          style={{ width: '62%', marginTop: 15, borderRadius: 10 }}
        />

        {/* the couple, at the temple */}
        <img
          data-reveal="up"
          src={coupleTemple}
          alt="គូស្វាមីភរិយា នៅមុខប្រាសាទ"
          style={{ width: '88%', maxWidth: 420, height: 'auto', marginTop: 54, borderRadius: 6 }}
        />

        {/* who to ring. tel: links so a tap dials straight out. */}
        <div data-reveal="up" style={{ marginTop: 40, textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 17, fontWeight: 500, lineHeight: 1.9, color: '#556907' }}>
            {contact.heading}
          </p>
          {contact.numbers.map((n) => (
            <p key={n} style={{ margin: 0, lineHeight: 1.7 }}>
              <a
                href={`tel:${n.replace(/\s+/g, '')}`}
                style={{ fontSize: 20, fontWeight: 700, color: '#a07f00', textDecoration: 'none' }}
              >
                {n}
              </a>
            </p>
          ))}
        </div>

        {/* the sage rule that closes the card off, under the numbers */}
        <img
          data-reveal="fade"
          src={divider}
          alt=""
          aria-hidden="true"
          style={{ width: '82%', maxWidth: 400, height: 'auto', marginTop: 30 }}
        />
      </div>
    </section>
  )
}
