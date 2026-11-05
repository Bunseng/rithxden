import { useRef } from 'react'
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { RiteIcon } from './RiteIcon'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { programme } from '../data/wedding'
import './Programme.css'

gsap.registerPlugin(DrawSVGPlugin)

/**
 * The programme. Signature moment: a gold thread draws itself down the page
 * as you scroll, and each rite's icon draws on and lights up as the thread
 * reaches it.
 */
export function Programme() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)

  useReveal(root, {
    selector: '.sec__head [data-rise]',
    build: ({ root: el }) => {
      // the thread, scrubbed to scroll position
      const thread = el.querySelector('.prog__thread-line')
      if (thread) {
        gsap.fromTo(
          thread,
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: el.querySelector('.prog__list'),
              start: 'top 72%',
              end: 'bottom 85%',
              scrub: 0.6,
            },
          },
        )
      }

      // each rite draws on as the thread reaches it
      el.querySelectorAll('.prog__item').forEach((item) => {
        const paths = item.querySelectorAll('.rite-icon__path')
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: 'top 80%' } })
          .fromTo(paths, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8, stagger: 0.09, ease: 'power2.inOut' }, 0)
          .to(item.querySelector('.prog__node'), { backgroundColor: 'var(--sand)', scale: 1.25, duration: 0.5, ease: 'back.out(2)' }, 0.25)
          .to(item.querySelector('.prog__icon'), { color: 'var(--sand)', duration: 0.6 }, 0.25)
          .fromTo(
            item.querySelectorAll('.prog__time, .prog__title'),
            { opacity: 0, x: 16 },
            { opacity: 1, x: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' },
            0.1,
          )
      })
    },
  })

  return (
    <section ref={root} className="sec sec--deep prog">
      <div className="sec__inner">
        <div className="sec__head">
          <h2 className="sec__title sec__title--foil" data-rise>
            {t('programmeHeading')}
          </h2>
          <span className="sec__rule" data-rise />
        </div>

        <ol className="prog__list">
          {/* the thread lives behind the list, spanning its full height */}
          <svg className="prog__thread" preserveAspectRatio="none" viewBox="0 0 2 100" aria-hidden="true">
            <line className="prog__thread-line" x1="1" y1="0" x2="1" y2="100" />
          </svg>

          {programme.map((rite) => (
            <li className="prog__item" key={rite.time.en}>
              <span className="prog__node" aria-hidden="true" />
              <span className="prog__icon">
                <RiteIcon icon={rite.icon} />
              </span>
              <div className="prog__text">
                <p className="prog__time kh">{rite.time[lang]}</p>
                <p className="prog__title kh">{rite.title[lang]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
