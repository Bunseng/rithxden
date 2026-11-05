import { useRef } from 'react'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { gift } from '../data/wedding'
import './Gift.css'

/** Saves the QR straight to the visitor's photos / downloads. */
async function saveQr(src: string, name: string) {
  try {
    const res = await fetch(src)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${name}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch {
    // Some in-app browsers block blob downloads; opening the image lets the
    // visitor long-press and save it the usual way.
    window.open(src, '_blank', 'noopener')
  }
}

export function Gift() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)

  useReveal(root)

  return (
    <section ref={root} className="sec sec--paper gift">
      <div className="sec__inner">
        <div className="sec__head">
          <h2 className="sec__title sec__title--foil" data-rise>
            {t('giftHeading')}
          </h2>
          <span className="sec__rule" data-rise />
        </div>

        <p className="gift__note kh" data-rise>
          {t('giftNote')}
        </p>

        {/* Always visible — no toggle to find, no tap before a guest can pay. */}
        <div className="gift__cards">
          {gift.qr.map((q) => (
            <figure className="gift__card" key={q.src} data-rise>
              <div className="gift__qr">
                <img src={q.src} alt={q.label[lang]} loading="lazy" />
              </div>
              <figcaption className="gift__label">{q.label[lang]}</figcaption>
              <button className="btn gift__save" onClick={() => saveQr(q.src, 'rith-den-khqr')}>
                {t('saveQr')}
              </button>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
