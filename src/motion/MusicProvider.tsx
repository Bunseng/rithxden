import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { tracks } from '../data/wedding'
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
 *
 * The playlist loops. A track whose file is missing is skipped rather than
 * stalling — but only until every track has been tried, so a playlist with
 * no playable file at all cannot spin.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const failures = useRef(0)
  const [cur, setCur] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [time, setTime] = useState('0:00 / --:--')

  const track = tracks[cur] ?? tracks[0]

  const advance = useCallback((wasPlaying: boolean) => {
    setCur((c) => (c + 1) % tracks.length)
    setReady(false)
    setTime('0:00 / --:--')
    if (wasPlaying) {
      // the new src lands after this render
      queueMicrotask(() => audio.current?.play().catch(() => setPlaying(false)))
    }
  }, [])

  /** The skip button: a deliberate move, so the failure count resets. */
  const next = useCallback(() => {
    failures.current = 0
    advance(!(audio.current?.paused ?? true))
  }, [advance])

  /** Picking a title straight from the list. */
  const select = useCallback((i: number) => {
    failures.current = 0
    const wasPlaying = !(audio.current?.paused ?? true)
    setCur(i)
    setReady(false)
    setTime('0:00 / --:--')
    if (wasPlaying) queueMicrotask(() => audio.current?.play().catch(() => setPlaying(false)))
  }, [])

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
    () => ({
      titles: tracks.map((t) => t.title),
      index: cur,
      select,
      ready,
      playing,
      time,
      toggle,
      next,
      play,
      hasNext: tracks.length > 1,
    }),
    [cur, select, ready, playing, time, toggle, next, play],
  )

  return (
    <MusicCtx.Provider value={value}>
      {children}
      <audio
        ref={audio}
        src={track.src}
        preload="none"
        onPlay={() => {
          failures.current = 0
          setPlaying(true)
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={showTime}
        onLoadedMetadata={() => {
          setReady(true)
          showTime()
        }}
        onCanPlay={() => setReady(true)}
        onEnded={() => advance(true)}
        onError={() => {
          setReady(false)
          failures.current += 1
          // stop once every track has failed, rather than cycling forever
          if (failures.current < tracks.length) advance(true)
          else setPlaying(false)
        }}
      />
    </MusicCtx.Provider>
  )
}
