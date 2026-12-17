import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lines, PictureSlot, TitleBanner } from './bits'
import { gift, venue, words } from '../data/wedding'
import paper from '../assets/site/paper.webp'
import mapDrawing from '../assets/site/map_drawing.webp'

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
          ratio={gift.qrRatio}
          fit="contain"
          background="#ffffff"
          color="#2f4a66"
          fontSize={14}
          style={{ width: '62%', marginTop: 15, borderRadius: 10 }}
        />

        {/* the hand-drawn directions, tilting slowly in 3D */}
        <a
          data-reveal="zoom"
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={words.mapButton}
          style={{
            display: 'block',
            width: '78%',
            maxWidth: 300,
            marginTop: 30,
            // the perspective lives on the link; the tilt is on the image
            perspective: 700,
            textDecoration: 'none',
          }}
        >
          <img
            data-tilt=""
            src={mapDrawing}
            alt="ផែនទីគូរដោយដៃ ទៅកាន់ភោជនីយដ្ឋាន សមភាពថ្មី"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 4,
              boxShadow: '0 10px 24px rgba(85, 105, 7, 0.26)',
              willChange: 'transform',
            }}
          />
        </a>
      </div>
    </section>
  )
}
