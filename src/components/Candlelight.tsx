import { useCallback, useEffect, useRef } from 'react'
import { useApp, useReducedMotion } from '../hooks/useAppState'
import { photos, src as photoSrc, srcSet } from '../data/gallery'
import Lotus from '../assets/elements/lotus.svg?react'
import './Candlelight.css'

type Ripple = { x: number; y: number; t: number }
type Lantern = { x: number; y: number; vy: number; drift: number; born: number; id: number }

const RIPPLE_MS = 2600
const LANTERN_MS = 9000

/**
 * Candlelight. Touching the water sends out rings and floats a small lotus
 * lantern up through them.
 *
 * The canvas sizes to its parent, re-measures only when the parent actually
 * changes size, and skips painting entirely while off screen — a canvas that
 * resizes itself from inside its own frame loop will oscillate forever.
 */
export function Candlelight() {
  const { t } = useApp()
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ripples = useRef<Ripple[]>([])
  const lanterns = useRef<Lantern[]>([])
  const nextId = useRef(0)
  const visible = useRef(false)

  useEffect(() => {
    const cv = canvas.current
    const host = root.current
    if (!cv || !host || reduced) return

    const ctx = cv.getContext('2d')
    if (!ctx) return

    let raf = 0
    /** One mutable box rather than loose variables, so the frame loop and
     *  the ResizeObserver always read the same measurement. */
    const size = { w: 0, h: 0 }
    /** Capped at 2 — a 3x phone would quadruple the fill cost for no gain. */
    const dprOf = () => Math.min(window.devicePixelRatio || 1, 2)

    // Size from the parent box, never from the canvas's own measurements.
    const resize = () => {
      const r = host.getBoundingClientRect()
      const dpr = dprOf()
      const nw = Math.round(r.width)
      const nh = Math.round(r.height)
      if (nw === size.w && nh === size.h) return
      size.w = nw
      size.h = nh
      cv.width = Math.round(nw * dpr)
      cv.height = Math.round(nh * dpr)
      cv.style.width = `${nw}px`
      cv.style.height = `${nh}px`
    }

    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0 })
    io.observe(host)

    const draw = (now: number) => {
      // Standard rAF loop: the handle has to be reassigned each frame so the
      // cleanup can cancel the pending one. Not render state.
      // oxlint-disable-next-line react/immutability
      raf = requestAnimationFrame(draw)
      // Off screen: keep the loop alive but do no work at all.
      const { w, h } = size
      if (!visible.current || !w || !h) return

      const dpr = dprOf()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      ripples.current = ripples.current.filter((r) => now - r.t < RIPPLE_MS)
      for (const r of ripples.current) {
        const p = (now - r.t) / RIPPLE_MS
        const radius = 12 + p * Math.max(w, h) * 0.42
        const alpha = (1 - p) * 0.42
        ctx.beginPath()
        ctx.ellipse(r.x, r.y, radius, radius * 0.32, 0, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(247, 227, 180, ${alpha})`
        ctx.lineWidth = 1.4
        ctx.stroke()
        // a second, trailing ring
        ctx.beginPath()
        ctx.ellipse(r.x, r.y, radius * 0.62, radius * 0.2, 0, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(247, 227, 180, ${alpha * 0.6})`
        ctx.stroke()
      }

      lanterns.current = lanterns.current.filter((l) => now - l.born < LANTERN_MS)
      for (const l of lanterns.current) {
        const age = (now - l.born) / LANTERN_MS
        l.y -= l.vy
        const x = l.x + Math.sin(age * Math.PI * 2.4) * l.drift
        const alpha = Math.sin(Math.min(1, age * 3) * Math.PI * 0.5) * (1 - age) * 0.95
        const flicker = 0.86 + Math.sin(now / 90 + l.id) * 0.14

        const glow = ctx.createRadialGradient(x, l.y, 0, x, l.y, 26 * flicker)
        glow.addColorStop(0, `rgba(255, 226, 150, ${alpha})`)
        glow.addColorStop(0.45, `rgba(244, 190, 110, ${alpha * 0.34})`)
        glow.addColorStop(1, 'rgba(244, 190, 110, 0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, l.y, 26 * flicker, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(255, 243, 207, ${alpha})`
        ctx.beginPath()
        ctx.ellipse(x, l.y, 2.6, 3.6 * flicker, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduced])

  const touch = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduced) return
      const r = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const now = performance.now()
      ripples.current.push({ x, y, t: now })
      if (ripples.current.length > 14) ripples.current.shift()
      lanterns.current.push({
        x,
        y,
        vy: 0.22 + Math.random() * 0.16,
        drift: 6 + Math.random() * 10,
        born: now,
        id: nextId.current++,
      })
      if (lanterns.current.length > 10) lanterns.current.shift()
    },
    [reduced],
  )

  const photo = photos[7] ?? photos[0]

  return (
    <section ref={root} className="candle">
      <div className="candle__bg" aria-hidden="true">
        {photo && <img src={photoSrc(photo, 2000)} srcSet={srcSet(photo)} sizes="100vw" alt="" loading="lazy" />}
      </div>
      <div className="candle__wash" aria-hidden="true" />

      <div className="candle__water" onPointerDown={touch} role="presentation">
        <canvas ref={canvas} className="candle__canvas" aria-hidden="true" />
      </div>

      <div className="candle__words">
        <h2 className="candle__title ceremony">{t('candleHeading')}</h2>
        <p className="candle__hint kh">
          <Lotus className="candle__lotus" aria-hidden="true" />
          {t('candleHint')}
        </p>
      </div>
    </section>
  )
}
