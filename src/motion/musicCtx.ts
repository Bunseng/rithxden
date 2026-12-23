import { createContext } from 'react'

export type Music = {
  /** Every track in the playlist, in order. */
  titles: string[]
  /** Which one is loaded. */
  index: number
  select: (i: number) => void
  ready: boolean
  playing: boolean
  time: string
  /** How far through the track, 0–1. 0 while the duration is unknown. */
  progress: number
  /** Jump to a fraction of the track, 0–1. Ignored before it has loaded. */
  seek: (frac: number) => void
  toggle: () => void
  next: () => void
  play: () => void
  hasNext: boolean
}

export const MusicCtx = createContext<Music | null>(null)
