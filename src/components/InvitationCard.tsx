import { Lines } from './bits'
import { Sparkles, type SparkSpec } from './Sparkle'
import { couple, words } from '../data/wedding'
import paper from '../assets/site/paper.webp'
import pka from '../assets/site/pka.svg'
import logoKh from '../assets/site/logo_kh.png'

const PARENT_NAME = { fontWeight: 700 } as const

/** The gold glints that catch the eye as this section scrolls past. */
const SPARKS: SparkSpec[] = [
  { left: '7%', top: '13%', size: 28, delay: 300 },
  { left: '86%', top: '9%', size: 21, delay: 1400 },
  { left: '14%', top: '46%', size: 19, delay: 2600, dur: 5200 },
  { left: '86%', top: '52%', size: 27, delay: 900, dur: 5000 },
  { left: '22%', top: '83%', size: 23, delay: 3400 },
  { left: '80%', top: '88%', size: 17, delay: 2000, dur: 3600 },
]

export function InvitationCard() {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 743,
        boxSizing: 'border-box',
        padding: '66px 0 74px',
        background: '#f4f3ef',
      }}
    >
      <img
        src={paper}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <Sparkles specs={SPARKS} tone="dark" />
      <img
        src={pka}
        alt=""
        aria-hidden="true"
        data-sway=""
        style={{ position: 'absolute', top: 1, left: 0, width: '100%', height: 'auto' }}
      />

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h1
          data-reveal="up"
          style={{ margin: 0, fontSize: 'clamp(30px, 8vw, 36px)', fontWeight: 700, lineHeight: 1.2, color: '#556907' }}
        >
          {words.title}
        </h1>

        <div data-reveal="up" data-delay="150" style={{ display: 'flex', width: '100%', marginTop: 16 }}>
          {[couple.groom, couple.bride].map((p) => (
            <div key={p.name} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: '#a07f00' }}>{p.label}</span>
              <span style={{ fontSize: 'clamp(24px, 6vw, 28px)', fontWeight: 700, color: '#a07f00' }}>{p.name}</span>
            </div>
          ))}
        </div>

        <img
          data-reveal="zoom"
          data-delay="250"
          data-float=""
          src={logoKh}
          alt="ឡូហ្គោ"
          style={{ width: 117, height: 117, objectFit: 'contain', marginTop: 6 }}
        />

        <div
          data-reveal="up"
          style={{
            display: 'flex',
            width: '100%',
            marginTop: 24,
            textAlign: 'left',
            fontSize: 'clamp(16px, 4.2vw, 19px)',
            color: '#556907',
            lineHeight: 1.55,
          }}
        >
          <div style={{ flex: 1, paddingLeft: '13.7%' }}>
            <div>
              លោក <b style={PARENT_NAME}>{couple.groom.father}</b>
            </div>
            <div>
              លោកស្រី <b style={PARENT_NAME}>{couple.groom.mother}</b>
            </div>
          </div>
          <div style={{ flex: 1, paddingLeft: '6%' }}>
            <div>
              លោក <b style={PARENT_NAME}>{couple.bride.father}</b>
            </div>
            <div>
              លោកស្រី <b style={PARENT_NAME}>{couple.bride.mother}</b>
            </div>
          </div>
        </div>

        <p data-reveal="up" style={{ margin: '36px 0 0', fontSize: 22, fontWeight: 700, color: '#556907' }}>
          {words.honour}
        </p>

        <p
          data-reveal="up"
          style={{ margin: '14px 12px 0', fontSize: 'clamp(14px, 3.6vw, 16px)', lineHeight: 1.6, color: '#556907' }}
        >
          <Lines lines={words.formal} />
        </p>

        <p
          data-reveal="up"
          style={{ margin: '22px 12px 0', fontSize: 'clamp(14px, 3.6vw, 16px)', lineHeight: 1.6, color: '#556907' }}
        >
          <Lines lines={words.heldOn} />
        </p>

        <p
          data-reveal="up"
          style={{ margin: '4px 12px 0', fontSize: 'clamp(16px, 4vw, 18px)', fontWeight: 600, color: '#556907' }}
        >
          {words.gregorian}
        </p>
      </div>
    </section>
  )
}
