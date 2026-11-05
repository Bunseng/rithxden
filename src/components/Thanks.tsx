import { useRef, useState } from 'react'
import gsap from 'gsap'
import { NameLogo } from './NameLogo'
import { useApp } from '../hooks/useAppState'
import { useReveal } from '../hooks/useReveal'
import { site } from '../data/wedding'
import './Thanks.css'

const CANDLES = 7

/** Each platform's own mark, so the row reads at a glance. */
const ICONS = {
  telegram: 'M21.9 4.3 2.9 11.6c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.9 5.7c.2.6.4.8.8.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.5c.3-1.3-.5-1.8-1-1.2ZM18 7.4l-8.3 7.5-.3 3.5-1.6-4.9L18 7.4Z',
  messenger:
    'M12 2C6.4 2 2 6.1 2 11.7c0 3.1 1.4 5.9 3.7 7.7v3.8l3.4-1.9c.9.3 1.9.4 2.9.4 5.6 0 10-4.1 10-9.7S17.6 2 12 2Zm1 13.1-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.4 5.8Z',
  facebook:
    'M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.79 8.43-4.94 8.43-9.94Z',
}

export function Thanks() {
  const { t, lang } = useApp()
  const root = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)

  useReveal(root, {
    build: ({ root: el }) => {
      // candles light one by one
      gsap.fromTo(
        el.querySelectorAll('.thanks__flame'),
        { opacity: 0, scaleY: 0.3 },
        {
          opacity: 1,
          scaleY: 1,
          duration: 0.5,
          stagger: 0.26,
          ease: 'power2.out',
          scrollTrigger: { trigger: el.querySelector('.thanks__candles'), start: 'top 85%' },
        },
      )
      gsap.fromTo(
        el.querySelectorAll('.thanks__glow'),
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.1,
          stagger: 0.26,
          ease: 'power2.out',
          scrollTrigger: { trigger: el.querySelector('.thanks__candles'), start: 'top 85%' },
        },
      )
    },
  })

  const url = site.url
  const text = lang === 'kh' ? 'សិរីសួស្តីអាពាហ៍ពិពាហ៍' : 'The Wedding Invitation'

  const share = [
    {
      key: 'telegram' as const,
      label: t('shareTelegram'),
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    },
    {
      key: 'messenger' as const,
      label: t('shareMessenger'),
      href: `https://www.facebook.com/dialog/send?link=${encodeURIComponent(url)}&app_id=291494419107518&redirect_uri=${encodeURIComponent(url)}`,
    },
    {
      key: 'facebook' as const,
      label: t('shareFacebook'),
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // clipboard is blocked in some in-app browsers — show the state anyway
      // so the guest knows to copy from the address bar
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <section ref={root} className="sec sec--deep thanks">
      <div className="thanks__candles" aria-hidden="true">
        {Array.from({ length: CANDLES }, (_, i) => (
          <span className="thanks__candle" key={i} style={{ '--i': i } as React.CSSProperties}>
            <span className="thanks__glow" />
            <span className="thanks__flame" />
            <span className="thanks__stick" />
          </span>
        ))}
      </div>

      <div className="sec__inner thanks__inner">
        <h2 className="sec__title sec__title--foil thanks__title" data-rise>
          {t('thanksHeading')}
        </h2>
        <p className="thanks__body kh" data-rise>
          {t('thanksBody')}
        </p>

        <ul className="thanks__share" data-rise>
          {share.map((s) => (
            <li key={s.key}>
              <a className={`thanks__btn thanks__btn--${s.key}`} href={s.href} target="_blank" rel="noreferrer noopener">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                  <path d={ICONS[s.key]} />
                </svg>
                <span className="kh">{s.label}</span>
              </a>
            </li>
          ))}
          <li>
            <button className="thanks__btn thanks__btn--copy" onClick={copy}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
                <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
              </svg>
              <span className="kh">{copied ? t('copied') : t('copyLink')}</span>
            </button>
          </li>
        </ul>

        <NameLogo variant="full" className="thanks__logo nl--on-dark" data-rise />
      </div>
    </section>
  )
}
