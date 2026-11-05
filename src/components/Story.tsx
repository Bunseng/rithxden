import { useRef } from 'react'
import gsap from 'gsap'
import { useApp, useDeviceTier } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { storyCaptions } from '../i18n/strings'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import './Story.css'

/**
 * Love story. Signature moment: the section pins and the photo strip tracks
 * sideways while the ground shifts from daylight to dusk.
 */
export function Story() {
  const { t, lang } = useApp()
  const tier = useDeviceTier()
  const root = useRef<HTMLElement>(null)

  const frames = storyCaptions.map((caption, i) => ({
    caption,
    photo: photos[i % photos.length],
  }))

  useReveal(root, {
    selector: '.story__head [data-rise]',
    build: ({ root: el }) => {
      // On a phone the strip is a plain swipeable row (see .story--lite);
      // pinning it as well would fight the native scroll.
      if (tier !== 'full') return

      const track = el.querySelector<HTMLElement>('.story__track')
      const pin = el.querySelector<HTMLElement>('.story__pin')
      if (!track || !pin) return

      // How far the track has to travel for its last frame to reach the
      // right edge. Read in a function so a resize re-measures it.
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth)

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.5}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      // day -> dusk, driven by the same scroll
      gsap.fromTo(
        el.querySelector('.story__sky'),
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance() + window.innerHeight * 0.5}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        },
      )
    },
  })

  return (
    <section ref={root} className={`sec story ${tier === 'lite' ? 'story--lite' : ''}`}>
      <div className="story__head sec__head">
        <h2 className="sec__title sec__title--foil" data-rise>
          {t('storyHeading')}
        </h2>
        <p className="sec__kicker" data-rise>
          {t('storyKicker')}
        </p>
      </div>

      <div className="story__pin">
        <div className="story__sky" aria-hidden="true" />
        <div className="story__track">
          {frames.map(({ caption, photo }, i) => (
            <figure className="story__frame" key={caption.en}>
              <div className="story__photo">
                {photo && (
                  <img
                    src={photoSrc(photo, 1280)}
                    srcSet={srcSet(photo)}
                    sizes="(max-width: 640px) 72vw, 380px"
                    alt=""
                    loading={i > 1 ? 'lazy' : undefined}
                  />
                )}
              </div>
              <figcaption className="story__caption kh">{caption[lang]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
