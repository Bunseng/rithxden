import { createContext } from 'react'

export type Music = {
  title: string
  ready: boolean
  playing: boolean
  time: string
  toggle: () => void
  next: () => void
  play: () => void
  hasNext: boolean
}

export const MusicCtx = createContext<Music | null>(null)
