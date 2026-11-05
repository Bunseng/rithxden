import { useContext, useEffect, useMemo, useState } from 'react'
import { AppCtx } from './appContext'

export function useApp() {
  const v = useContext(AppCtx)
  if (!v) throw new Error('useApp must be used inside <AppStateProvider>')
  return v
}

/** True when the visitor asked for less motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/**
 * Coarse device tier. WebGL and the heavier continuous animations are
 * desktop-only; phones get the lighter path.
 */
export function useDeviceTier() {
  return useMemo(() => {
    if (typeof navigator === 'undefined') return 'full' as const
    const coarse = matchMedia('(pointer: coarse)').matches
    const cores = navigator.hardwareConcurrency ?? 4
    const narrow = matchMedia('(max-width: 820px)').matches
    if (coarse || narrow || cores <= 4) return 'lite' as const
    return 'full' as const
  }, [])
}
