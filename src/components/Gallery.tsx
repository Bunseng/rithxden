import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import './Gallery.css'

/**
 * Every photo, in a masonry grid, with a swipeable full-screen viewer.
 * Signature moment: tiles rise in a loose, uneven stagger rather than a
 * uniform wave.
 */
export function Gallery() {
  const { t } = useApp()
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  useReveal(root, {
    selector: '.sec__head [data-rise]',
    build: ({ root: el }) => {
      gsap.fromTo(
        el.querySelectorAll('.gallery__tile'),
        { opacity: 0, y: 34, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.1,
          ease: 'power3.out',
          stagger: { each: 0.08, from: 'start', grid: 'auto' },
          scrollTrigger: { trigger: el.querySelector('.gallery__grid'), start: 'top 82%' },
        },
      )
    },
  })

  return (
    <section ref={root} className="sec sec--deep gallery">
      <div className="sec__inner">
        <div className="sec__head">
          <h2 className="sec__title sec__title--foil" data-rise>
            {t('galleryHeading')}
          </h2>
          <span className="sec__rule" data-rise />
        </div>

        <div className="gallery__grid">
          {photos.map((p, i) => (
            <button
              className="gallery__tile"
              key={p.slug}
              onClick={() => setOpen(i)}
              aria-label={`${t('galleryHeading')} ${i + 1}`}
              style={{ aspectRatio: String(p.aspect) }}
            >
              <img
                src={photoSrc(p, 640)}
                srcSet={srcSet(p)}
                sizes="(max-width: 640px) 46vw, 230px"
                alt=""
                loading="lazy"
                style={{ backgroundImage: `url(${p.lqip})` }}
              />
            </button>
          ))}
        </div>
      </div>

      {open !== null && <Lightbox index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </section>
  )
}

/** Full-screen viewer: swipe, arrow keys, escape. */
function Lightbox({
  index,
  onClose,
  onIndex,
}: {
  index: number
  onClose: () => void
  onIndex: (i: number) => void
}) {
  const { t } = useApp()
  const startX = useRef<number | null>(null)
  const dialog = useRef<HTMLDivElement>(null)

  const go = useCallback(
    (delta: number) => onIndex((index + delta + photos.length) % photos.length),
    [index, onIndex],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    // the page behind must not scroll while the viewer is up
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [go, onClose])

  const photo = photos[index]

  return (
    <div
      className="lb"
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t('galleryHeading')}
      tabIndex={-1}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        startX.current = null
        if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1)
      }}
    >
      <button className="lb__close" onClick={onClose} aria-label={t('galleryClose')}>
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <button className="lb__nav lb__nav--prev" onClick={() => go(-1)} aria-label={t('galleryPrev')}>
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <figure className="lb__stage">
        <img key={photo.slug} src={photoSrc(photo, 2000)} srcSet={srcSet(photo)} sizes="100vw" alt="" />
      </figure>

      <button className="lb__nav lb__nav--next" onClick={() => go(1)} aria-label={t('galleryNext')}>
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <p className="lb__count">
        {index + 1} / {photos.length}
      </p>
    </div>
  )
}
