import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { heroFrames, reducedMotion } from '../motion/hero'

/** Unhurried on the way up, brisker on the way back. */
const OPEN_MS = 1200
const CLOSE_MS = 850
const PAGE_MS = 320
const EASE = 'cubic-bezier(.2,.8,.2,1)'
/** Eases in as well as out, so the slow zoom glides instead of darting off. */
const GLIDE = 'cubic-bezier(.45,.05,.15,1)'

const BTN: React.CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  width: 40,
  height: 40,
  borderRadius: '50%',
  border: '1px solid rgba(253, 255, 202, 0.3)',
  background: 'rgba(59, 71, 8, 0.6)',
  color: '#fdffca',
  cursor: 'pointer',
  flex: '0 0 auto',
}

/**
 * Full-screen photo viewer. Swipe or drag sideways, arrow keys, Escape.
 * Styled to the invitation rather than the usual black overlay.
 *
 * The photo grows out of the tile that was tapped and shrinks back into the
 * tile of whichever photo is showing when it is closed. That tile is hidden
 * meanwhile, so there is only ever one of the photo on screen.
 *
 * The paging controls sit in a bar across the top: along the sides they ate
 * into the photo's width, which on a phone left very little for it.
 */
export function Lightbox({
  photos,
  index,
  tileOf,
  onIndex,
  onClose,
}: {
  /** `thumb` is the rendition already on the page: it stands in until `src` loads. */
  photos: { src: string; thumb?: string; aspect: number }[]
  index: number
  /** The grid tile showing photo i. */
  tileOf: (i: number) => HTMLElement | null
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const startX = useRef<number | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const shown = useRef<number | null>(null)
  const closing = useRef(false)
  const { aspect } = photos[index]

  const go = useCallback(
    (delta: number) => {
      if (!closing.current) onIndex((index + delta + photos.length) % photos.length)
    },
    [index, onIndex, photos.length],
  )

  /** Zoom back into the tile, then let go. */
  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true

    const img = photo.current
    const tile = tileOf(index)
    const tileImg = tile?.querySelector('img')

    // Closed mid-zoom, it turns round from wherever it has got to.
    const now = img && getComputedStyle(img)
    const from = now && now.transform !== 'none' ? { transform: now.transform, clipPath: now.clipPath } : null
    const dim = backdrop.current ? getComputedStyle(backdrop.current).opacity : '1'
    img?.getAnimations().forEach((a) => a.cancel())

    // The scrollbar comes back first, so the tile is measured where it will be.
    document.body.style.overflow = ''
    // A tile scrolled to while paging may still be sliding in.
    tile?.getAnimations().forEach((a) => a.finish())

    const opts: KeyframeAnimationOptions = { duration: reducedMotion() ? PAGE_MS : CLOSE_MS, easing: GLIDE, fill: 'forwards' }
    const frames = img && tileImg && !reducedMotion() ? heroFrames(tileImg, img, aspect) : null
    if (frames) img?.animate([from ?? frames.atRest, frames.atTile], opts)
    else img?.animate([{ opacity: 1 }, { opacity: 0 }], opts)
    bar.current?.animate([{ opacity: dim }, { opacity: 0 }], { ...opts, duration: Number(opts.duration) / 2 })
    const fade = backdrop.current?.animate([{ opacity: dim }, { opacity: 0 }], opts)
    if (fade) fade.finished.then(onClose, () => {})
    else onClose()
  }, [aspect, index, onClose, tileOf])

  // the page behind must not scroll while the viewer is up
  useLayoutEffect(() => {
    const prev = document.body.style.overflow
    // measured before the lock: taking the scrollbar away can shift the grid
    const img = photo.current
    const tileImg = tileOf(index)?.querySelector('img')
    const at = tileImg?.getBoundingClientRect()
    document.body.style.overflow = 'hidden'
    panel.current?.focus({ preventScroll: true })

    const opts: KeyframeAnimationOptions = { duration: reducedMotion() ? PAGE_MS : OPEN_MS, easing: GLIDE }
    const frames = img && tileImg && !reducedMotion() ? heroFrames(tileImg, img, aspect, at) : null
    const anims = [
      backdrop.current?.animate([{ opacity: 0 }, { opacity: 1 }], opts),
      bar.current?.animate([{ opacity: 0 }, { opacity: 1 }], opts),
      frames
        ? img?.animate([frames.atTile, frames.atRest], opts)
        : img?.animate([{ opacity: 0 }, { opacity: 1 }], opts),
    ]
    return () => {
      anims.forEach((a) => a?.cancel())
      document.body.style.overflow = prev
    }
    // once, for the photo it was opened on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The page follows the photo, so there is always a tile to go back to.
  useLayoutEffect(() => {
    const tile = tileOf(index)
    if (shown.current !== null && shown.current !== index) {
      const r = tile?.getBoundingClientRect()
      if (r && (r.top < 0 || r.bottom > window.innerHeight)) tile?.scrollIntoView({ block: 'center' })
      photo.current?.animate(
        reducedMotion()
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }],
        { duration: PAGE_MS, easing: EASE },
      )
    }
    shown.current = index
    if (tile) tile.style.visibility = 'hidden'
    return () => {
      if (tile) tile.style.visibility = ''
    }
  }, [index, tileOf])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, close])

  const many = photos.length > 1

  return (
    <div
      ref={panel}
      data-lb-root=""
      role="dialog"
      aria-modal="true"
      aria-label="រូបភាព"
      tabIndex={-1}
      onClick={(e) => {
        // clicking the backdrop closes; clicking the photo does not
        if (e.target === e.currentTarget) close()
      }}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        startX.current = null
        if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1)
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'grid',
        // a content-sized bar, then everything left over for the photo
        gridTemplateRows: 'auto minmax(0, 1fr)',
        gap: 10,
        padding: 'max(12px, env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom))',
        touchAction: 'pan-y',
      }}
    >
      {/* its own layer, so it can fade without taking the photo with it */}
      <div
        ref={backdrop}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          background: 'rgba(43, 52, 6, 0.96)',
          backdropFilter: 'blur(6px)',
        }}
      />

      <div ref={bar} style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', minHeight: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 auto' }}>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="មុន"
            style={{ ...BTN, visibility: many ? 'visible' : 'hidden' }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

          <p
            style={{
              margin: 0,
              minWidth: '5.5ch',
              textAlign: 'center',
              fontFamily: "'Inria Serif', serif",
              fontSize: 15,
              letterSpacing: '0.14em',
              color: '#fdffca',
              opacity: 0.85,
            }}
          >
            {index + 1} / {photos.length}
          </p>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="បន្ទាប់"
            style={{ ...BTN, visibility: many ? 'visible' : 'hidden' }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <button type="button" onClick={close} aria-label="បិទ" style={{ ...BTN, position: 'absolute', right: 0 }}>
          <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <figure
        style={{
          margin: 0,
          minWidth: 0,
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          key={index}
          ref={photo}
          data-lb-photo=""
          src={photos[index].src}
          alt=""
          style={{
            // width+height 100% with object-fit:contain is the one sizing
            // that always fits the box; max-height:100% silently fails when
            // an ancestor track is content-sized.
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            // the frames in motion/hero.ts are worked out from the corner
            transformOrigin: '0 0',
            background: photos[index].thumb && `url("${photos[index].thumb}") center / contain no-repeat`,
          }}
        />
      </figure>
    </div>
  )
}
