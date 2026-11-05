import { useRef } from 'react'
import gsap from 'gsap'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { couple } from '../data/wedding'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import './Couple.css'

/**
 * Groom and bride. Signature moment: the two scalloped frames slide in from
 * opposite edges and settle, with their names rising a beat later.
 */
export function Couple() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)

  useReveal(root, {
    build: ({ root: el }) => {
      const cards = el.querySelectorAll('.couple__card')
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, x: i === 0 ? -46 : 46, rotateZ: i === 0 ? -3 : 3 },
          {
            opacity: 1,
            x: 0,
            rotateZ: 0,
            duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 74%' },
          },
        )
      })
    },
  })

  const people = [
    { who: couple.groom, label: t('groomLabel'), photo: photos[3] ?? photos[0] },
    { who: couple.bride, label: t('brideLabel'), photo: photos[6] ?? photos[1] },
  ]

  return (
    <section ref={root} className="sec sec--deep couple">
      <div className="sec__inner">
        <div className="sec__head">
          <h2 className="sec__title sec__title--foil" data-rise>
            {t('coupleHeading')}
          </h2>
          <span className="sec__rule" data-rise />
        </div>

        <div className="couple__grid">
          {people.map(({ who, label, photo }) => (
            <article className="couple__card" key={who.name.en}>
              <div className="couple__frame frame-scallop">
                <div className="frame-scallop__clip">
                  {photo && (
                    <img
                      src={photoSrc(photo, 1280)}
                      srcSet={srcSet(photo)}
                      sizes="(max-width: 640px) 64vw, 260px"
                      alt={who.name[lang]}
                    />
                  )}
                </div>
              </div>
              <p className="couple__label kh">{label}</p>
              <h3 className="couple__name kh">{who.name[lang]}</h3>
              <p className="couple__parents kh">
                {who.parents.father && (
                  <>
                    <span>
                      {t('mr')} {who.parents.father[lang]}
                    </span>
                    <span>
                      {t('andMrs')} {who.parents.mother[lang]}
                    </span>
                  </>
                )}
                {!who.parents.father && (
                  <span>
                    {t('mrs')} {who.parents.mother[lang]}
                  </span>
                )}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
