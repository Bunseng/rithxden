import { useCallback, useEffect, useRef } from 'react'

/**
 * Full-screen photo viewer. Swipe or drag sideways, arrow keys, Escape.
 * Styled to the invitation rather than the usual black overlay.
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

  const btn: React.CSSProperties = {
    display: 'grid',
    placeItems: 'center',
    width: 44,
    height: 44,
    borderRadius: '50%',
    border: '1px solid rgba(253, 255, 202, 0.3)',
    background: 'rgba(59, 71, 8, 0.6)',
    color: '#fdffca',
    cursor: 'pointer',
  }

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
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        // An implicit row is content-sized, so the figure's height:100% would
        // resolve against nothing and the photo would overflow the screen.
        gridTemplateRows: 'minmax(0, 1fr)',
        alignItems: 'stretch',
        gap: 8,
        padding: '68px 12px calc(52px + env(safe-area-inset-bottom))',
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
        /* On a phone the arrows would crowd the photo off the screen —
           swipe instead. */
        @media (max-width: 520px) {
          [data-lb-nav] { display: none }
          [data-lb-root] { grid-template-columns: minmax(0, 1fr) !important }
        }
      `}</style>

      <button type="button" onClick={onClose} aria-label="បិទ" style={{ ...btn, position: 'absolute', top: 16, right: 14 }}>
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="មុន"
        data-lb-nav=""
        style={{ ...btn, gridColumn: 1, alignSelf: 'center', visibility: photos.length > 1 ? 'visible' : 'hidden' }}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <figure
        style={{
          gridColumn: 2,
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

      <button
        type="button"
        onClick={() => go(1)}
        aria-label="បន្ទាប់"
        data-lb-nav=""
        style={{ ...btn, gridColumn: 3, alignSelf: 'center', visibility: photos.length > 1 ? 'visible' : 'hidden' }}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <p
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          bottom: 'max(14px, env(safe-area-inset-bottom))',
          margin: 0,
          fontFamily: "'Inria Serif', serif",
          fontSize: 14,
          letterSpacing: '0.16em',
          color: '#fdffca',
          opacity: 0.75,
        }}
      >
        {index + 1} / {photos.length}
      </p>
    </div>
  )
}
