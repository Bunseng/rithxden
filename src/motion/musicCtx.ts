import { createContext } from 'react'
import { tracks } from '../data/wedding'
import { toVideoId } from './useYouTube'

/** Only tracks with a usable YouTube link can be played. */
export const PLAYABLE = tracks
  .map((t) => ({ title: t.title, id: toVideoId(t.youtube) }))
  .filter((t): t is { title: string; id: string } => !!t.id)

export type Music = {
  title: string | null
  ready: boolean
  playing: boolean
  time: string
  toggle: () => void
  next: () => void
  play: () => void
  hasNext: boolean
  host: React.RefObject<HTMLDivElement | null>
}

export const MusicCtx = createContext<Music | null>(null)
