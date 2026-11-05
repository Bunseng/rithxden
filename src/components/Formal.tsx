import { useRef } from 'react'
import gsap from 'gsap'
import { Parents } from './Parents'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { couple } from '../data/wedding'
import { strings } from '../i18n/strings'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import './Formal.css'

/**
 * The formal words. Signature moment: the arch unmasks from the bottom up,
 * as if the photo were being lifted into a frame.
 */
export function Formal() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)

  useReveal(root, {
    build: ({ root: el }) => {
      const arch = el.querySelector('.formal__arch')
      if (!arch) return
      gsap.fromTo(
        arch,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.6,
          ease: 'power3.out',
          scrollTrigger: { trigger: arch, start: 'top 82%' },
          onComplete: () => gsap.set(arch, { clipPath: 'none' }),
        },
      )
    },
  })

  const photo = photos[5] ?? photos[0]

  return (
    <section ref={root} className="sec sec--cream formal">
      <div className="sec__inner">
        <div className="formal__arch frame-arch" data-rise>
          <div className="frame-arch__clip">
            {photo && <img src={photoSrc(photo, 1280)} srcSet={srcSet(photo)} sizes="(max-width: 640px) 76vw, 340px" alt="" />}
          </div>
        </div>

        <p className="formal__words kh" data-rise>
          {strings.formalWords[lang]}
        </p>

        <div className="formal__parents">
          <Parents
            heading={t('groomParentsHeading')}
            father={couple.groom.parents.father}
            mother={couple.groom.parents.mother}
          />
          <span className="formal__divider" aria-hidden="true" />
          <Parents
            heading={t('brideParentsHeading')}
            father={couple.bride.parents.father}
            mother={couple.bride.parents.mother}
          />
        </div>
      </div>
    </section>
  )
}
