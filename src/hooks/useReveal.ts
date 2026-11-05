import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useAppState'

gsap.registerPlugin(ScrollTrigger)

type Options = {
  /** Elements to reveal, as a selector inside the root. */
  selector?: string
  y?: number
  stagger?: number
  duration?: number
  start?: string
  /** Runs inside the gsap.context, for the section's own signature moment. */
  build?: (ctx: { q: (s: string) => Element[]; root: HTMLElement }) => void
}

/**
 * The house reveal. Every section gets the same quiet rise for its body copy
 * so the *signature* moment of each section is the thing that stands out —
 * the point is explicitly not to fade-up everything everywhere.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, opts: Options = {}) {
  const reduced = useReducedMotion()
  const { selector = '[data-rise]', y = 24, stagger = 0.1, duration = 1, start = 'top 78%', build } = opts

  useEffect(() => {
    const root = ref.current
    if (!root) return

    if (reduced) {
      gsap.set(root.querySelectorAll(selector), { opacity: 1, y: 0 })
      build?.({ q: (s) => [...root.querySelectorAll(s)], root })
      ScrollTrigger.refresh()
      return
    }

    const ctx = gsap.context(() => {
      const items = root.querySelectorAll(selector)
      if (items.length) {
        gsap.fromTo(
          items,
          { opacity: 0, y },
          {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            ease: 'power3.out',
            scrollTrigger: { trigger: root, start },
          },
        )
      }
      build?.({ q: (s) => [...root.querySelectorAll(s)], root })
    }, root)

    return () => ctx.revert()
    // `build` is intentionally not a dependency — sections pass a fresh
    // closure each render and re-running would restart every ScrollTrigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, reduced, selector, y, stagger, duration, start])
}

export { ScrollTrigger }
