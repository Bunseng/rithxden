import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { NameLogoMark } from './NameLogoMark'
import Crest from '../assets/elements/crest.svg?react'
import Butterfly from '../assets/elements/butterfly.svg?react'
import { useReducedMotion } from '../hooks/useAppState'
import './NameLogo.css'

type Props = {
  /** 'mark' is the bare monogram for the top bar; 'full' adds crest + butterfly. */
  variant?: 'mark' | 'full'
  /** Play the reveal when mounted. */
  animate?: boolean
  delay?: number
  className?: string
  title?: string
}

/**
 * The couple's name logo. This is their real hand-lettered monogram from the
 * printed card, not type set in Moulpali — reused on the envelope flap, the
 * inner card, the cover, the top bar and the thank-you section.
 */
export function NameLogo({ variant = 'full', animate = false, delay = 0, className = '', title }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!animate || !root.current) return
    const el = root.current
    const mark = el.querySelector<SVGSVGElement>('.nl__mark')
    const crest = el.querySelector<SVGSVGElement>('.nl__crest')
    const fly = el.querySelector<SVGSVGElement>('.nl__butterfly')

    if (reduced) {
      gsap.set([mark, crest, fly], { opacity: 1, clipPath: 'none', x: 0, y: 0, scale: 1 })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay })

      if (crest) {
        tl.fromTo(crest, { opacity: 0, y: -10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' })
      }

      // Left-to-right reveal. Negative insets on top/bottom so the tall
      // calligraphy strokes are never shaved by the clip box.
      if (mark) {
        tl.fromTo(
          mark,
          { clipPath: 'inset(-40% 110% -40% -10%)', opacity: 1 },
          {
            clipPath: 'inset(-40% -10% -40% -10%)',
            duration: 1.5,
            ease: 'power2.inOut',
            // A lingering clip-path keeps a compositing layer alive for the
            // life of the page — drop it once the sweep has finished.
            onComplete: () => gsap.set(mark, { clipPath: 'none' }),
          },
          crest ? '-=0.35' : 0,
        )
      }

      if (fly) {
        tl.fromTo(
          fly,
          { opacity: 0, x: -26, y: 16, rotate: -14, scale: 0.7 },
          { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'back.out(1.6)' },
          '-=0.6',
        )
      }
    }, el)

    return () => ctx.revert()
  }, [animate, delay, reduced])

  return (
    <div ref={root} className={`nl nl--${variant} ${className}`}>
      {variant === 'full' && <Crest className="nl__crest" aria-hidden="true" />}
      <div className="nl__markwrap">
        <NameLogoMark className="nl__mark" title={title} />
        {variant === 'full' && <Butterfly className="nl__butterfly" aria-hidden="true" />}
      </div>
    </div>
  )
}
