import { couple, words } from '../data/wedding'
import { photos, src } from '../data/gallery'
import andSvg from '../assets/site/and.svg'

/**
 * The link-preview thumbnail, at exactly 1200x630.
 *
 * It is a real page rather than a drawn image because Khmer cannot be set
 * inside SVG <text> — the vowel signs and subscripts land in the wrong
 * place. `npm run og` screenshots this and writes public/og.jpg.
 *
 * The photo is gallery slot 2, the couple before Angkor Wat, with the words
 * on an olive shade over its emptier left side. The placement below is made
 * for that photo: change one and the other needs another look.
 *
 * Reached at /?og=1; nothing links to it.
 */
const PHOTO = photos[1]
const GOLD: React.CSSProperties = { margin: 0, fontWeight: 600, lineHeight: 1.5, color: '#f6c400' }
const NAME: React.CSSProperties = { margin: 0, fontSize: 62, fontWeight: 600, lineHeight: 1.4, color: '#fdffca' }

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
      }}
    >
      <img
        src={src(PHOTO, 2000)}
        alt=""
        style={{ position: 'absolute', left: -10, top: -168, width: 1320, maxWidth: 'none', height: 'auto' }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(58,71,6,.96) 0%, rgba(66,80,8,.9) 32%, rgba(74,90,10,.45) 46%, rgba(74,90,10,0) 58%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 0,
          width: 500,
          height: 630,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <p style={{ ...GOLD, fontSize: 33 }}>{words.title}</p>
        <p style={{ ...NAME, marginTop: 16 }}>{couple.groom.name}</p>
        <img src={andSvg} alt="" style={{ width: 250, height: 'auto', margin: '-8px 0' }} />
        <p style={NAME}>{couple.bride.name}</p>
        <p style={{ ...GOLD, marginTop: 22, fontSize: 27 }}>ព្រហស្បតិ៍ ទី២១ ខែមករា ឆ្នាំ២០២៧</p>
      </div>
    </div>
  )
}
