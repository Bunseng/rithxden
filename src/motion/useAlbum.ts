import { useEffect, useRef, type RefObject } from 'react'
import { reducedMotion } from './hero'

/**
 * The gallery's own motion, in two layers that never touch the same element:
 *
 *  - each photo is uncovered once, as it arrives: the tile's clip opens while
 *    the picture inside settles from slightly too close;
 *  - each tile's wrapper follows the scroll: the two columns swing open from
 *    their outer edges like the pages of an album, the full-width photos grow
 *    into place, and all of them sink back a little on the way out.
 *
 * Wrappers are marked `data-page="left | right | wide"`.
 *
 * Only transforms and clips change, and positions are measured on resize
 * rather than on scroll, so a frame costs no layout.
 */

const UNCOVER_MS = 1500
const SETTLE_MS = 2000
const EASE = 'cubic-bezier(.22,.8,.2,1)'
/** The right column follows the left, so a pair does not land as one. */
const LAG_MS = 160

const CLOSED: Record<string, string> = {
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  wide: 'inset(0% 50% 0% 50%)',
}
const ORIGIN: Record<string, string> = { left: '0% 50%', right: '100% 50%', wide: '50% 50%' }

/** Share of the remaining distance covered every 60th of a second. It takes
 *  the steps out of a mouse wheel; under a finger it is barely behind. */
const FOLLOW = 0.2

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (n: number) => n * n * (3 - 2 * n)

/** `c`: the tile's centre, 0 at the top of the screen and 1 at the bottom.
 *  `amount`: how much of the effect to show. */
function pose(kind: string, c: number, amount: number) {
  const coming = smooth(clamp01((c - 0.62) / 0.5)) * amount
  const going = smooth(clamp01((0.2 - c) / 0.5)) * amount
  if (!coming && !going) return 'none'
  const scale = 1 - going * 0.07 - (kind === 'wide' ? coming * 0.2 : 0)
  const turn = kind === 'left' ? 38 * coming : kind === 'right' ? -38 * coming : 0
  return `perspective(900px) translateY(${(coming * 36).toFixed(2)}px) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`
}

/** Returns a switch that holds every photo uncovered and at rest: the
 *  full-screen view zooms out of and back into the tiles, and needs them
 *  where they belong. */
export function useAlbum(grid: RefObject<HTMLElement | null>) {
  const rest = useRef<((on: boolean) => void) | null>(null)

  useEffect(() => {
    const root = grid.current
    if (!root || !root.animate || !('IntersectionObserver' in window) || reducedMotion()) return

    const pages = [...root.querySelectorAll<HTMLElement>('[data-page]')].map((el) => {
      const kind = el.dataset.page ?? 'wide'
      const timing = { easing: EASE, fill: 'backwards', delay: kind === 'right' ? LAG_MS : 0 } as const
      const tile = el.firstElementChild
      const img = el.querySelector('img')
      const uncover = [
        tile?.animate([{ clipPath: CLOSED[kind] }, { clipPath: 'inset(0% 0% 0% 0%)' }], {
          ...timing,
          duration: UNCOVER_MS,
        }),
        img?.animate([{ transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { ...timing, duration: SETTLE_MS }),
      ].filter((a) => a !== undefined)
      uncover.forEach((a) => a.pause()) // covered until it arrives
      el.style.transformOrigin = ORIGIN[kind]
      return { el, kind, uncover, mid: 0 }
    })

    const arrive = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          arrive.unobserve(e.target)
          pages.find((p) => p.el === e.target)?.uncover.forEach((a) => a.play())
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    pages.forEach((p) => arrive.observe(p.el))

    /** What the frames share. `at` is the scroll position being drawn, which
     *  trails the real one; `amount` how much of the effect is showing. */
    const now = { frame: 0, last: 0, near: false, held: false, amount: 1, at: window.scrollY }

    const draw = () => {
      const h = window.innerHeight
      for (const p of pages) {
        const t = pose(p.kind, (p.mid - now.at) / h, now.amount)
        if (p.el.style.transform !== t) p.el.style.transform = t
      }
    }
    const tick = (time: number) => {
      const steps = Math.min(4, (time - now.last) / (1000 / 60))
      now.last = time
      const to = window.scrollY
      const share = 1 - (1 - FOLLOW) ** steps
      now.at += (to - now.at) * share
      if (!now.held) now.amount = now.amount > 0.995 ? 1 : now.amount + (1 - now.amount) * share * 0.5
      if (Math.abs(to - now.at) < 0.3) now.at = to
      draw()
      now.frame = now.near && (now.at !== to || (!now.held && now.amount < 1)) ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!now.near || now.frame) return
      now.last = performance.now()
      now.frame = requestAnimationFrame(tick)
    }

    /** Where each tile sits on the page, without its own transform: offsets
     *  ignore those, and the grid itself has none. */
    const measure = () => {
      const top = root.getBoundingClientRect().top + window.scrollY - root.offsetTop
      for (const p of pages) p.mid = top + p.el.offsetTop + p.el.offsetHeight / 2
      draw()
    }

    const nearby = new IntersectionObserver(
      ([e]) => {
        now.near = e.isIntersecting
        pages.forEach((p) => (p.el.style.willChange = now.near ? 'transform' : ''))
        if (!now.near) return
        now.at = window.scrollY
        measure()
      },
      { rootMargin: '40% 0px' },
    )
    nearby.observe(root)
    const resized = new ResizeObserver(measure)
    resized.observe(root)
    resized.observe(document.body)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', measure)

    rest.current = (on) => {
      now.held = on
      if (!on) return wake() // eases back in
      now.amount = 0
      pages.forEach((p) => p.uncover.forEach((a) => a.finish()))
      draw()
    }

    return () => {
      rest.current = null
      cancelAnimationFrame(now.frame)
      arrive.disconnect()
      nearby.disconnect()
      resized.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', measure)
      pages.forEach((p) => {
        p.uncover.forEach((a) => a.cancel())
        p.el.style.transform = p.el.style.transformOrigin = p.el.style.willChange = ''
      })
    }
  }, [grid])

  return rest
}
