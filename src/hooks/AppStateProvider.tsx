import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { strings, type Lang } from '../i18n/strings'
import { music } from '../data/wedding'
import { AppCtx } from './appContext'

export function AppStateProvider({ children }: { children: ReactNode }) {
  // Khmer first, always.
  const [lang, setLang] = useState<Lang>('kh')
  const [opened, setOpened] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang === 'kh' ? 'km' : 'en'
  }, [lang])

  // Build the audio element lazily — no decoder stays open on a phone that
  // has not opened the envelope yet.
  const ensureAudio = useCallback(() => {
    if (audio.current) return audio.current
    const a = new Audio(music.file)
    a.loop = true
    a.volume = 0.45
    a.preload = 'none'
    audio.current = a
    return a
  }, [])

  const open = useCallback(() => {
    setOpened(true)
    // Autoplay only ever works inside the gesture that opened the envelope.
    ensureAudio()
      .play()
      .then(() => setMusicOn(true))
      .catch(() => setMusicOn(false)) // browser refused; the toggle still works
  }, [ensureAudio])

  const toggleMusic = useCallback(() => {
    const a = ensureAudio()
    if (a.paused) {
      a.play()
        .then(() => setMusicOn(true))
        .catch(() => setMusicOn(false))
    } else {
      a.pause()
      setMusicOn(false)
    }
  }, [ensureAudio])

  const t = useCallback((k: keyof typeof strings) => strings[k][lang], [lang])

  const value = useMemo(
    () => ({ lang, setLang, t, opened, open, musicOn, toggleMusic }),
    [lang, t, opened, open, musicOn, toggleMusic],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
