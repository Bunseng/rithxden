import { couple, words } from '../data/wedding'
import olive from '../assets/site/olive.webp'
import pka from '../assets/site/pka.svg'
import andSvg from '../assets/site/and.svg'

/**
 * The link-preview thumbnail, at exactly 1200x630.
 *
 * It is a real page rather than a drawn image because Khmer cannot be set
 * inside SVG <text> — the vowel signs and subscripts land in the wrong
 * place. `npm run og` screenshots this and writes public/og.jpg.
 *
 * Reached at /?og=1; nothing links to it.
 */
export function OgCard() {
  return (
    <div
      data-og-card=""
      style={{
        position: 'relative',
        width: 1200,
        height: 630,
        overflow: 'hidden',
        background: '#5f720c',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <img
        src={olive}
        alt=""
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <img
        src={pka}
        alt=""
        style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', width: 1320, height: 'auto' }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 56, // the garland weights the top; this re-centres optically
        }}
      >
        <p style={{ margin: 0, fontSize: 34, fontWeight: 500, lineHeight: 1.4, color: '#ffda24' }}>{words.title}</p>

        <p style={{ margin: '26px 0 0', fontSize: 76, fontWeight: 500, lineHeight: 1.35, color: '#fdffca' }}>
          {couple.groom.name}
        </p>
        <img src={andSvg} alt="" style={{ width: 330, height: 'auto', margin: '-10px 0' }} />
        <p style={{ margin: 0, fontSize: 76, fontWeight: 500, lineHeight: 1.35, color: '#fdffca' }}>
          {couple.bride.name}
        </p>
      </div>
    </div>
  )
}
