import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { NameLogo } from './NameLogo'
import { CornerElement } from './CornerElement'
import { useApp, useReducedMotion } from '../hooks/useAppState'
import { couple, dateTime, venue } from '../data/wedding'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import './Cover.css'

/**
 * Cover and hero in one screen — not a cover followed by a duplicate hero.
 * Everything must fit inside 100svh at every size, including desktop.
 */
export function Cover() {
  const { t, lang } = useApp()
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!root.current) return
    const el = root.current

    if (reduced) {
      gsap.set(el.querySelectorAll('[data-rise]'), { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 })
      tl.fromTo(
        '.cover__corner',
        { opacity: 0, scale: 0.82 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out', stagger: 0.09 },
        0,
      )
        .fromTo(
          '[data-rise]',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.12 },
          0.35,
        )
    }, el)

    return () => ctx.revert()
  }, [reduced])

  const hero = photos[2] ?? photos[0]
  const row = dateTime.row

  return (
    <section ref={root} className="cover" id="cover">
      <div className="cover__bg" aria-hidden="true">
        {hero && (
          <img src={photoSrc(hero, 1280)} srcSet={srcSet(hero)} sizes="100vw" alt="" fetchPriority="high" />
        )}
      </div>
      <div className="cover__wash" aria-hidden="true" />

      <CornerElement corner="tl" className="cover__corner cover__corner--tl" />
      <CornerElement corner="tr" className="cover__corner cover__corner--tr" />
      <CornerElement corner="bl" className="cover__corner cover__corner--bl" />
      <CornerElement corner="br" className="cover__corner cover__corner--br" />

      <div className="cover__inner">
        {/* No separate crest here — NameLogo already carries one above the
            monogram, and two stacked crests overflow the one-screen budget. */}
        <h1 className="cover__title ceremony foil foil--shimmer" data-rise>
          {t('coverTitle')}
        </h1>

        <NameLogo variant="full" animate delay={0.8} className="cover__logo nl--on-dark" title={`${couple.groom.name[lang]} & ${couple.bride.name[lang]}`} />

        {/* Grouped so a sideways phone can put all of this in one column
            beside the logo. `display: contents` in portrait, so the stack
            behaves exactly as if the wrapper were not there. */}
        <div className="cover__info">
          <p className="cover__names en-serif" data-rise>
            {couple.groom.name.en} <span className="cover__amp script">&amp;</span> {couple.bride.name.en}
          </p>

          <p className="cover__invite kh" data-rise>
            {t('coverInvite')}
          </p>

          {/* ថ្ងៃ | ទី | ខែ | ឆ្នាំ */}
          <div className="cover__daterow" data-rise>
            <span className="cover__date-cell kh">{row.weekday[lang]}</span>
            <span className="cover__date-sep" aria-hidden="true" />
            <span className="cover__date-cell kh">{row.day[lang]}</span>
            <span className="cover__date-sep" aria-hidden="true" />
            <span className="cover__date-cell kh">{row.month[lang]}</span>
            <span className="cover__date-sep" aria-hidden="true" />
            <span className="cover__date-cell kh">{row.year[lang]}</span>
          </div>

          <p className="cover__lunar kh" data-rise>
            {dateTime.lunar[lang]}
          </p>

          <p className="cover__venue kh" data-rise>
            {venue.name[lang]}
            <span className="cover__venue-addr">{venue.address[lang]}</span>
          </p>
        </div>
      </div>

      <div className="cover__cue" data-rise>
        <span className="kh">{t('scrollCue')}</span>
        <span className="cover__cue-line" aria-hidden="true" />
      </div>
    </section>
  )
}
