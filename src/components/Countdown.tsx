import { useEffect, useRef, useState } from 'react'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { dateTime } from '../data/wedding'
import { num, strings } from '../i18n/strings'
import './Countdown.css'

const TARGET = new Date(dateTime.startsAt).getTime()

function remaining(now: number) {
  const ms = Math.max(0, TARGET - now)
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
    done: ms === 0,
  }
}

/**
 * Countdown in Khmer numerals, with the blessing drifting slowly behind it.
 * Signature moment: the marquee, not a fade.
 */
export function Countdown() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)
  const [left, setLeft] = useState(() => remaining(Date.now()))

  useReveal(root)

  useEffect(() => {
    const id = setInterval(() => setLeft(remaining(Date.now())), 1000)
    return () => clearInterval(id)
  }, [])

  const cells = [
    { v: left.days, label: t('days') },
    { v: left.hours, label: t('hours') },
    { v: left.minutes, label: t('minutes') },
    { v: left.seconds, label: t('seconds') },
  ]

  const blessing = strings.blessingMarquee[lang]

  return (
    <section ref={root} className="sec sec--paper countdown">
      {/* The blessing drifts behind the numbers. aria-hidden because it is
          repeated for the loop and would be read three times over. */}
      <div className="countdown__marquee" aria-hidden="true">
        <div className="countdown__track">
          {[0, 1, 2].map((i) => (
            <span className="countdown__blessing kh" key={i}>
              {blessing}
              <span className="countdown__dot">·</span>
            </span>
          ))}
        </div>
      </div>

      <div className="sec__inner countdown__inner">
        <div className="sec__head">
          <h2 className="sec__title sec__title--foil" data-rise>
            {t('countdownHeading')}
          </h2>
          <span className="sec__rule" data-rise />
        </div>

        <div className="countdown__cells" data-rise role="timer" aria-live="off">
          {cells.map(({ v, label }) => (
            <div className="countdown__cell" key={label}>
              <span className="countdown__num kh">{num(v, lang, 2)}</span>
              <span className="countdown__unit kh">{label}</span>
            </div>
          ))}
        </div>

        {/* a screen reader gets one plain sentence rather than ticking digits */}
        <p className="visually-hidden" aria-live="polite">
          {`${left.days} ${t('days')}`}
        </p>
      </div>
    </section>
  )
}
