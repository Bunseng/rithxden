import { useRef } from 'react'
import Crest from '../assets/elements/crest.svg?react'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { venue, embedMapSrc } from '../data/wedding'
import { downloadICS } from '../lib/ics'
import './Venue.css'

export function Venue() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)

  useReveal(root)

  return (
    <section ref={root} className="sec sec--cream venue">
      <div className="sec__inner">
        <div className="sec__head">
          <Crest className="venue__crest" aria-hidden="true" data-rise />
          <h2 className="sec__title venue__title" data-rise>
            {t('venueHeading')}
          </h2>
        </div>

        <p className="venue__name kh" data-rise>
          {venue.name[lang]}
        </p>
        <p className="venue__addr kh" data-rise>
          {venue.address[lang]}
        </p>

        <div className="venue__map" data-rise>
          <iframe
            src={embedMapSrc}
            title={venue.name[lang]}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="venue__actions" data-rise>
          <a className="btn btn--solid" href={venue.mapsUrl} target="_blank" rel="noreferrer noopener">
            {t('openMaps')}
          </a>
          <button className="btn" onClick={() => downloadICS(lang)}>
            {t('saveCalendar')}
          </button>
        </div>
      </div>
    </section>
  )
}
