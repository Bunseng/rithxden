import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * A YouTube-backed music player.
 *
 * The IFrame Player API is the only supported way to play a YouTube track
 * from a page — there is no audio-only endpoint — so the player is a real
 * iframe that we drive with our own controls.
 *
 * Two things worth knowing about this approach:
 *  - Telegram's and Messenger's in-app browsers often refuse to start a
 *    YouTube iframe at all, and that is where most guests will open the link.
 *    The UI stays usable when playback never starts.
 *  - YouTube's API terms expect the player to be visible rather than hidden.
 */

type Player = {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (id: string) => void
  cueVideoById: (id: string) => void
  getCurrentTime: () => number
  getDuration: () => number
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement, opts: Record<string, unknown>) => Player
      PlayerState: { ENDED: number; PLAYING: number; PAUSED: number }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

/** Accepts a bare id, a watch URL, a youtu.be link or an embed URL. */
export function toVideoId(input: string | null): string | null {
  if (!input) return null
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  const m =
    s.match(/[?&]v=([\w-]{11})/) ||
    s.match(/youtu\.be\/([\w-]{11})/) ||
    s.match(/\/embed\/([\w-]{11})/) ||
    s.match(/\/shorts\/([\w-]{11})/)
  return m ? m[1] : null
}

let apiPromise: Promise<void> | null = null

function loadApi() {
  if (apiPromise) return apiPromise
  apiPromise = new Promise<void>((resolve) => {
    if (window.YT?.Player) return resolve()
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve()
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    document.head.appendChild(s)
  })
  return apiPromise
}

const fmt = (s: number) => `${Math.floor((s || 0) / 60)}:${String(Math.floor(s || 0) % 60).padStart(2, '0')}`

export function useYouTube(videoId: string | null, onEnded: () => void) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<Player | null>(null)
  const ended = useRef(onEnded)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState('0:00 / --:--')

  ended.current = onEnded

  // build the player once
  useEffect(() => {
    if (!videoId || !host.current) return
    let cancelled = false

    loadApi().then(() => {
      if (cancelled || !host.current || !window.YT) return
      player.current = new window.YT.Player(host.current, {
        videoId,
        playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, origin: window.location.origin },
        events: {
          onReady: () => !cancelled && setReady(true),
          onStateChange: (e: { data: number }) => {
            const S = window.YT!.PlayerState
            if (e.data === S.PLAYING) setPlaying(true)
            if (e.data === S.PAUSED) setPlaying(false)
            if (e.data === S.ENDED) {
              setPlaying(false)
              ended.current()
            }
          },
          // a blocked or unavailable video must not leave the UI stuck "playing"
          onError: () => !cancelled && setPlaying(false),
        },
      })
    })

    return () => {
      cancelled = true
      player.current?.destroy()
      player.current = null
      setReady(false)
      setPlaying(false)
    }
    // built once; track changes go through loadVideoById below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // swap the track without tearing the iframe down
  useEffect(() => {
    if (!ready || !player.current || !videoId) return
    if (playing) player.current.loadVideoById(videoId)
    else player.current.cueVideoById(videoId)
    setTime('0:00 / --:--')
    // `playing` is read, not depended on — re-running on it would restart
    // the track every time playback pauses
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, ready])

  // the readout: the API has no timeupdate event, so it has to be polled
  useEffect(() => {
    if (!ready || !playing) return
    const id = setInterval(() => {
      const p = player.current
      if (!p) return
      const d = p.getDuration()
      setTime(`${fmt(p.getCurrentTime())} / ${d ? fmt(d) : '--:--'}`)
    }, 500)
    return () => clearInterval(id)
  }, [ready, playing])

  const toggle = useCallback(() => {
    const p = player.current
    if (!p) return
    if (playing) p.pauseVideo()
    else p.playVideo()
  }, [playing])

  /** Called from inside the tap that opened the cover. */
  const play = useCallback(() => player.current?.playVideo(), [])

  return { host, ready, playing, time, toggle, play, available: !!videoId }
}
