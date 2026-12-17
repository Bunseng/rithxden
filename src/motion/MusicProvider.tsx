import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useYouTube } from './useYouTube'
import { MusicCtx, PLAYABLE } from './musicCtx'

/**
 * Owns the YouTube player for the whole page.
 *
 * It lives this high up so the iframe is already built and ready while the
 * cover is still on screen: playVideo() only counts as user-initiated if it
 * is called from inside the tap itself, and the player cannot be made ready
 * and played within one gesture if it is created after the tap.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const [cur, setCur] = useState(0)

  const next = useCallback(() => setCur((c) => (c + 1) % Math.max(PLAYABLE.length, 1)), [])

  const track = PLAYABLE[cur] ?? null
  const { host, ready, playing, time, toggle, play } = useYouTube(track?.id ?? null, next)

  const value = useMemo(
    () => ({
      title: track?.title ?? null,
      ready,
      playing,
      time,
      toggle,
      next,
      play,
      hasNext: PLAYABLE.length > 1,
      host,
    }),
    [track, ready, playing, time, toggle, next, play, host],
  )

  return (
    <MusicCtx.Provider value={value}>
      {children}
      {/* The iframe has to be in the document to play at all, and mounted
          from the first paint so it is ready when the cover is tapped. The
          cream bar in the save-the-date section is what drives it. */}
      <div
        aria-hidden="true"
        style={{ position: 'fixed', width: 1, height: 1, bottom: 0, left: 0, opacity: 0, pointerEvents: 'none', overflow: 'hidden' }}
      >
        <div ref={host} />
      </div>
    </MusicCtx.Provider>
  )
}

