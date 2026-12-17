import { useContext } from 'react'
import { MusicCtx } from './musicCtx'

export function useMusic() {
  const v = useContext(MusicCtx)
  if (!v) throw new Error('useMusic must be used inside <MusicProvider>')
  return v
}
