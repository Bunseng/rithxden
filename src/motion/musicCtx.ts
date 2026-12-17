import { createContext } from 'react'

export type Music = {
  title: string
  ready: boolean
  playing: boolean
  time: string
  toggle: () => void
  play: () => void
  audio: React.RefObject<HTMLAudioElement | null>
}

export const MusicCtx = createContext<Music | null>(null)
