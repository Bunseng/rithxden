import { useEffect, useState } from 'react'
import { NameLogo } from './NameLogo'
import { useApp } from '../hooks/useAppState'
import './TopBar.css'

export function TopBar() {
  const { lang, setLang, t, musicOn, toggleMusic } = useApp()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
      {/* The gradient is a child, not a background on the bar itself, so it
          can fade in without the buttons inheriting any opacity. */}
      <div className="topbar__scrim" aria-hidden="true" />

      <a className="topbar__logo" href="#cover" aria-label="Rith & Den">
        <NameLogo variant="mark" className="nl--on-dark" />
      </a>

      <div className="topbar__actions">
        <button className="topbar__btn" onClick={() => setLang(lang === 'kh' ? 'en' : 'kh')}>
          {t('switchLang')}
        </button>
        <button
          className="topbar__btn topbar__btn--icon"
          onClick={toggleMusic}
          aria-label={musicOn ? t('musicOn') : t('musicOff')}
          aria-pressed={musicOn}
        >
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M9 17V5l10-2v12" />
            <circle cx="6.5" cy="17" r="2.5" />
            <circle cx="16.5" cy="15" r="2.5" />
            {!musicOn && <path d="M3 3l18 18" strokeWidth="1.4" />}
          </svg>
        </button>
      </div>
    </header>
  )
}
