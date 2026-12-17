import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { music } from '../data/wedding'
import { MusicCtx } from './musicCtx'

const p2 = (n: number) => String(n).padStart(2, '0')
const fmt = (s: number) => `${Math.floor((s || 0) / 60)}:${p2(Math.floor(s || 0) % 60)}`

/**
 * Owns the background music for the whole page.
 *
 * It lives this high up so the <audio> element exists while the cover is
 * still on screen: play() only counts as user-initiated when it is called
 * from inside the tap itself, and an element created after the tap is
 * blocked by the autoplay policy.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [time, setTime] = useState('0:00 / --:--')

  const showTime = useCallback(() => {
    const a = audio.current
    if (!a) return
    setTime(`${fmt(a.currentTime)} / ${a.duration ? fmt(a.duration) : '--:--'}`)
  }, [])

  /** Called from inside the tap that opened the cover. */
  const play = useCallback(() => {
    audio.current?.play().catch(() => setPlaying(false))
  }, [])

  const toggle = useCallback(() => {
    const a = audio.current
    if (!a) return
    if (a.paused) a.play().catch(() => setPlaying(false))
    else a.pause()
  }, [])

  const value = useMemo(
    () => ({ title: music.title, ready, playing, time, toggle, play, audio }),
    [ready, playing, time, toggle, play],
  )

  return (
    <MusicCtx.Provider value={value}>
      {children}
      <audio
        ref={audio}
        src={music.src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={showTime}
        onLoadedMetadata={() => {
          setReady(true)
          showTime()
        }}
        onCanPlay={() => setReady(true)}
        // a missing or unplayable file must not leave the UI stuck "playing"
        onError={() => {
          setPlaying(false)
          setReady(false)
        }}
      />
    </MusicCtx.Provider>
  )
}
