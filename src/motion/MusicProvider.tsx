import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
 * no playable file at all cannot spin. With one track the <audio> element
 * loops it itself, which is gapless and cannot miss.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const failures = useRef(0)
  const [cur, setCur] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [time, setTime] = useState('0:00 / --:--')
  const [progress, setProgress] = useState(0)

  /**
   * Set when a track change should carry on playing. The play() cannot go
   * in the handler that changes the track: the new src is only on the
   * element after React commits, so playing from inside the handler — or
   * from a microtask after it — replays the track that just ended.
   */
  const resume = useRef(false)

  const track = tracks[cur] ?? tracks[0]

  const advance = useCallback((wasPlaying: boolean) => {
    resume.current = wasPlaying
    setCur((c) => (c + 1) % tracks.length)
    setReady(false)
    setTime('0:00 / --:--')
    setProgress(0)
  }, [])

  /** The skip button: a deliberate move, so the failure count resets. */
  const next = useCallback(() => {
    failures.current = 0
    advance(!(audio.current?.paused ?? true))
  }, [advance])

  /** Picking a title straight from the list. */
  const select = useCallback((i: number) => {
    failures.current = 0
    resume.current = !(audio.current?.paused ?? true)
    setCur(i)
    setReady(false)
    setTime('0:00 / --:--')
    setProgress(0)
  }, [])

  // After the commit that put the new src on the element — see `resume`.
  useEffect(() => {
    if (!resume.current) return
    resume.current = false
    audio.current?.play().catch(() => setPlaying(false))
  }, [cur])

  const showTime = useCallback(() => {
    const a = audio.current
    if (!a) return
    setTime(`${fmt(a.currentTime)} / ${a.duration ? fmt(a.duration) : '--:--'}`)
    setProgress(a.duration ? a.currentTime / a.duration : 0)
  }, [])

  /** The seek line. */
  const seek = useCallback((frac: number) => {
    const a = audio.current
    if (!a?.duration) return
    a.currentTime = Math.min(Math.max(frac, 0), 1) * a.duration
    setProgress(frac)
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
      progress,
      seek,
      toggle,
      next,
      play,
      hasNext: tracks.length > 1,
    }),
    [cur, select, ready, playing, time, progress, seek, toggle, next, play],
  )

  return (
    <MusicCtx.Provider value={value}>
      {children}
      <audio
        ref={audio}
        src={track.src}
        preload="none"
        // one track: let the element loop it, gapless. Several: onEnded
        // has to fire so the next one can be loaded.
        loop={tracks.length === 1}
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
