import { useCallback, useEffect, useRef } from 'react'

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
 * The paging controls sit in a bar across the top: along the sides they ate
 * into the photo's width, which on a phone left very little for it.
 */
export function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: string[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const startX = useRef<number | null>(null)
  const panel = useRef<HTMLDivElement>(null)

  const go = useCallback(
    (delta: number) => onIndex((index + delta + photos.length) % photos.length),
    [index, onIndex, photos.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)

    // the page behind must not scroll while the viewer is up
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.focus()

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [go, onClose])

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
        if (e.target === e.currentTarget) onClose()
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
        background: 'rgba(43, 52, 6, 0.96)',
        backdropFilter: 'blur(6px)',
        touchAction: 'pan-y',
        animation: 'lb-in 240ms ease',
      }}
    >
      <style>{`
        @keyframes lb-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes lb-photo { from { opacity: 0; transform: scale(.985) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) {
          [data-lb-photo] { animation: none !important }
        }
      `}</style>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', minHeight: 40 }}>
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

        <button type="button" onClick={onClose} aria-label="បិទ" style={{ ...BTN, position: 'absolute', right: 0 }}>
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
          key={photos[index]}
          data-lb-photo=""
          src={photos[index]}
          alt=""
          style={{
            // width+height 100% with object-fit:contain is the one sizing
            // that always fits the box; max-height:100% silently fails when
            // an ancestor track is content-sized.
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            animation: 'lb-photo 320ms cubic-bezier(.2,.8,.2,1)',
          }}
        />
      </figure>
    </div>
  )
}
