import { useState } from 'react'
import { Butterflies, type ButterflySpec } from './Butterfly'
import { Lightbox } from './Lightbox'
import { PictureSlot, TitleBanner } from './bits'
import { gallerySlots, words } from '../data/wedding'
import { photos, src as photoSrc } from '../data/gallery'
import paper from '../assets/site/paper.webp'

const BUTTERFLIES: ButterflySpec[] = [
  { dx: 40, dy: 20, left: '6%', top: '14px', w: 26, h: 23, a: '#e0b400', b: '#f29b1d', stroke: '#5a4a00' },
  { dx: -40, dy: 24, left: '86%', top: '30px', w: 22, h: 19, a: '#f29b1d', b: '#e0b400', stroke: '#5a4a00' },
]

/**
 * Twelve slots, as designed. We only have eight photographs, so they cycle —
 * every slot is filled rather than leaving grey placeholders. Drop more files
 * into assets-src/photos and re-run `npm run photos` and this fills out.
 */
const photoFor = (i: number) => (photos.length ? photoSrc(photos[i % photos.length], 1280) : undefined)
/** The viewer gets the largest rendition, not the grid-sized one. */
const fullFor = (i: number) => photoSrc(photos[i % photos.length], 2000)

/**
 * Which way each slot comes in: the left column from the left, the right
 * column from the right, so the grid closes towards the middle as you
 * scroll. The two full-width slots alternate rather than both entering the
 * same way. Worked out once, here, rather than counted during a render.
 */
const REVEAL = (() => {
  let wide = 0
  return gallerySlots.map((s) =>
    s.group.startsWith('full') ? (wide++ % 2 === 0 ? 'left' : 'right') : s.col === 0 ? 'left' : 'right',
  )
})()

const COL: React.CSSProperties = { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null)

  // Every slot in reading order, so the viewer pages through the grid the
  // way it is laid out rather than the order the photos happen to be in.
  const full = gallerySlots.map((_, i) => fullFor(i))

  const slot = (i: number) => {
    const s = gallerySlots[i]
    return (
      <PictureSlot
        key={i}
        caption={s.caption}
        ratio={s.ratio}
        src={photoFor(i)}
        reveal={REVEAL[i]}
        onOpen={() => setOpen(i)}
      />
    )
  }

  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        padding: '58px 0 78px',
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
        <TitleBanner frame="dkgold" color="#a07f00" fontWeight={600}>
          {words.galleryHeading}
        </TitleBanner>

        <div style={{ width: '83.2%', marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* row A — two columns */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ ...COL, gap: 6 }}>
              {slot(0)}
              {slot(1)}
            </div>
            <div style={{ ...COL, gap: 9 }}>
              {slot(2)}
              {slot(3)}
            </div>
          </div>

          {slot(4)}

          {/* row B — two columns of three */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ ...COL, gap: 9 }}>
              {slot(5)}
              {slot(6)}
              {slot(7)}
            </div>
            <div style={{ ...COL, gap: 8 }}>
              {slot(8)}
              {slot(9)}
              {slot(10)}
            </div>
          </div>

          {slot(11)}
        </div>
      </div>

      {open !== null && photos.length > 0 && (
        <Lightbox photos={full} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  )
}
