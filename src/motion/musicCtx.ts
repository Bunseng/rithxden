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
  toggle: () => void
  next: () => void
  play: () => void
  hasNext: boolean
}

export const MusicCtx = createContext<Music | null>(null)
