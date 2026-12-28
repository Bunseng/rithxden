import { useEffect } from 'react'

/**
 * The site's motion system, ported from its inline script.
 *
 * Everything runs on the Web Animations API rather than a library: the
 * reveals are one-shot and driven by an IntersectionObserver, the ambient
 * loops (butterflies, floating logos, swaying garlands) run forever.
 *
 * `deps` re-runs the whole pass — needed because the invitation only mounts
 * after the cover is opened, and an IntersectionObserver never fires for
 * elements that did not exist when it was created.
 */

/**
 * Everything rises from below, the way the front page does — except the
 * gallery, where each photograph slides in from the side of the grid it
 * sits on, so the two columns meet in the middle as you scroll.
 */
const RISE = 'translateY(34px)'
const SLIDE = 54
const OFFSETS: Record<string, string> = {
  up: RISE,
  zoom: RISE,
  fade: RISE,
  left: `translateX(-${SLIDE}px)`,
  right: `translateX(${SLIDE}px)`,
}

/** Slower than the original 900ms — the rise should be unhurried. */
const REVEAL_MS = 1550

/**
 * Each section's items come in one after another, the way the cover's do
 * with its hand-written delays, rather than all at once. Capped so that
 * scrolling fast never leaves an item waiting a noticeable age.
 */
const STEP_MS = 150
const MAX_STEP = 5

export function useMotion(deps: unknown[] = []) {
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let io: IntersectionObserver | null = null
    let anims: Animation[] = []

    const base = (el: HTMLElement) => (el.dataset.base ? el.dataset.base + ' ' : '')

    const loop = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      anims.push(el.animate(frames, { iterations: Infinity, easing: 'ease-in-out', ...opts }))
    }

    /** Everything this pass should start: not the invitation while it waits
     *  behind the cover, nor the cover once it is on its way out. */
    const all = (sel: string) =>
      [...document.querySelectorAll<HTMLElement>(sel)].filter((el) => !el.closest('.is-waiting, .is-leaving'))

    const start = () => {
      if (!document.body.animate) return
      anims = []

      const reveal = (el: HTMLElement) => {
        const b = base(el)
        const a = el.animate(
          [
            { opacity: 0, transform: b + (OFFSETS[el.dataset.reveal ?? 'up'] || OFFSETS.up), filter: 'blur(4px)' },
            { opacity: 1, transform: b + 'none', filter: 'blur(0)' },
          ],
          {
            duration: REVEAL_MS,
            // an element's own delay wins; otherwise it waits its turn
            delay: +(el.dataset.delay || 0) + +(el.dataset.seq || 0) * STEP_MS,
            easing: 'cubic-bezier(.2,.7,.2,1)',
            fill: 'backwards',
          },
        )
        anims.push(a)
        return a
      }
      // reveals already in place but waiting on their first frame
      const held = new Map<Element, Animation>()

      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver(
          (entries) => {
            for (const en of entries) {
              if (!en.isIntersecting) continue
              const el = en.target as HTMLElement
              io?.unobserve(el)
              ;(held.get(el) ?? reveal(el)).play()
            }
          },
          { threshold: 0 },
        )
        // number the items within each section so they can come in in order
        for (const sec of all('#cover, #invite section')) {
          const items = sec.querySelectorAll<HTMLElement>('[data-reveal]')
          items.forEach((el, i) => {
            if (!el.dataset.delay) el.dataset.seq = String(Math.min(i, MAX_STEP))
          })
        }
        // The iris uncovers the first screen gradually, and the observer only
        // speaks up once an item is uncovered: too late, it has been seen. So
        // those are held at their first frame from the start.
        all('.is-opening [data-reveal]').forEach((el) => {
          if (el.getBoundingClientRect().top > window.innerHeight * 1.2) return
          const a = reveal(el)
          a.pause()
          held.set(el, a)
        })
        all('[data-reveal]').forEach((el) => io?.observe(el))
      }

      // butterfly wings
      all('[data-flutter]').forEach((el, i) =>
        loop(el, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.3)' }, { transform: 'scaleX(1)' }], {
          duration: 340 + (i % 3) * 70,
        }),
      )

      // butterflies wandering across the section
      all('[data-drift]').forEach((el, i) => {
        const dx = +(el.dataset.dx || 60)
        const dy = +(el.dataset.dy || -40)
        loop(
          el,
          [
            { transform: 'translate(0px, 0px) rotate(-10deg)' },
            { transform: `translate(${dx * 0.5}px, ${dy}px) rotate(8deg)` },
            { transform: `translate(${dx}px, ${dy * 0.3}px) rotate(-6deg)` },
            { transform: `translate(${dx * 0.4}px, ${-dy * 0.6}px) rotate(10deg)` },
            { transform: 'translate(0px, 0px) rotate(-10deg)' },
          ],
          { duration: 9000 + i * 1700 },
        )
      })

      all('[data-float]').forEach((el) =>
        loop(
          el,
          [
            { transform: base(el) + 'translateY(0)' },
            { transform: base(el) + 'translateY(-7px)' },
            { transform: base(el) + 'translateY(0)' },
          ],
          { duration: 4200 },
        ),
      )

      all('[data-sway]').forEach((el) => {
        el.style.transformOrigin = '50% 0'
        loop(
          el,
          [
            { transform: base(el) + 'rotate(-0.8deg)' },
            { transform: base(el) + 'rotate(0.8deg)' },
            { transform: base(el) + 'rotate(-0.8deg)' },
          ],
          { duration: 6500 },
        )
      })

      all('[data-pulse]').forEach((el) =>
        loop(
          el,
          [
            { transform: base(el) + 'scale(1)' },
            { transform: base(el) + 'scale(1.14)', offset: 0.15 },
            { transform: base(el) + 'scale(1)', offset: 0.3 },
            { transform: base(el) + 'scale(1.08)', offset: 0.45 },
            { transform: base(el) + 'scale(1)', offset: 0.6 },
            { transform: base(el) + 'scale(1)' },
          ],
          { duration: 2600 },
        ),
      )

      // a slow 3D sway — the parent supplies the perspective
      all('[data-tilt]').forEach((el) =>
        loop(
          el,
          [
            { transform: 'rotateX(6deg) rotateY(-11deg) translateZ(0px)' },
            { transform: 'rotateX(-2deg) rotateY(0deg) translateZ(14px)', offset: 0.5 },
            { transform: 'rotateX(6deg) rotateY(11deg) translateZ(0px)' },
          ],
          { duration: 7600, direction: 'alternate' },
        ),
      )

      // gold glints: a quick flare, a dip, a smaller second flare, out —
      // then dark for the rest of the cycle, so they blink rather than
      // pulse. Each keeps its own delay and duration, so the scatter
      // never falls into step with itself.
      all('[data-twinkle]').forEach((el) =>
        loop(
          el,
          [
            { opacity: 0, transform: 'scale(0.2) rotate(0deg)' },
            { opacity: 1, transform: 'scale(1) rotate(40deg)', offset: 0.09 },
            { opacity: 0.16, transform: 'scale(0.5) rotate(62deg)', offset: 0.19 },
            { opacity: 0.8, transform: 'scale(0.8) rotate(88deg)', offset: 0.27 },
            { opacity: 0, transform: 'scale(0.2) rotate(130deg)', offset: 0.42 },
            { opacity: 0, transform: 'scale(0.2) rotate(130deg)' },
          ],
          {
            duration: +(el.dataset.twDur || 4200),
            delay: +(el.dataset.twDelay || 0),
            // linear, not the shared ease-in-out: that is an iteration
            // easing, so it remaps the offsets above and squashes the
            // flare into the first few percent of the cycle. The shape
            // of a twinkle lives in the offsets themselves.
            easing: 'linear',
          },
        ),
      )

      all('[data-glow]').forEach((el) =>
        loop(
          el,
          [
            { boxShadow: '0 0 0 0 rgba(253, 255, 202, 0.55)' },
            { boxShadow: '0 0 0 10px rgba(253, 255, 202, 0)' },
          ],
          { duration: 3200, easing: 'ease-out' },
        ),
      )
    }

    const stop = () => {
      io?.disconnect()
      io = null
      // Only what this hook started. document.getAnimations() would also
      // cancel CSS animations belonging to components (the walking couple,
      // the lightbox), which never restart once cancelled.
      // The cover on its way out keeps what it has: cancelled and started
      // again, its words would vanish and rise a second time on the tap.
      anims.forEach((a) => {
        const el = (a.effect as KeyframeEffect | null)?.target
        if (!el?.closest('.is-leaving')) a.cancel()
      })
      anims = []
    }

    const apply = () => {
      stop()
      if (!mq?.matches) start()
    }

    apply()
    mq?.addEventListener('change', apply)
    return () => {
      mq?.removeEventListener('change', apply)
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
