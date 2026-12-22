/**
 * A scatter of gold glints over a section — the bling that catches the
 * eye as you scroll down past it.
 *
 * Positions are written out rather than random, so a re-render never
 * reshuffles them and two people opening the same link see the same
 * card. Each glint twinkles on its own clock through `data-twinkle`,
 * driven by useMotion alongside the butterflies and the garlands, which
 * is what makes reduced motion silence them with everything else: the
 * glints are opacity 0 until an animation is attached, so when useMotion
 * declines to attach one they simply never appear.
 *
 * Rendered before a section's content, the way Butterflies is, so the
 * text always paints over the top of them.
 */
export type SparkSpec = {
  /**
   * Both are the glint's top-left corner, not its middle — the twinkle
   * owns `transform`, so it cannot be centred with a translate. Keep
   * `left` at 86% or below: a glint is up to 28px across, and at 90% of
   * a 320px phone the spikes would hang over the edge.
   */
  left: string
  top: string
  /** px across */
  size: number
  /** ms before its first twinkle, so they do not all flash together */
  delay: number
  /** ms for one twinkle; the slower ones read as a slow shimmer */
  dur?: number
}

const TONES = {
  /** on the olive field: a near-white core, so it reads as light */
  light: { fill: '#fffbe3', glow: 'rgba(255, 215, 15, 0.9)' },
  /** on the cream paper, where a pale gold would simply vanish */
  dark: { fill: '#c98f14', glow: 'rgba(201, 143, 20, 0.75)' },
}

/**
 * A four-point star: long spikes, waisted, the way a glint reads. Drawn
 * at 12 units across in a 24 box, so the surrounding air gives the blur
 * somewhere to fall without the shape itself being clipped.
 */
const STAR = 'M12 0C13.4 8 16 10.6 24 12 16 13.4 13.4 16 12 24 10.6 16 8 13.4 0 12 8 10.6 10.6 8 12 0Z'

export function Sparkles({ specs, tone = 'light' }: { specs: SparkSpec[]; tone?: keyof typeof TONES }) {
  const { fill, glow } = TONES[tone]
  return (
    <>
      {specs.map((s, i) => (
        <svg
          key={i}
          data-twinkle=""
          data-tw-delay={s.delay}
          data-tw-dur={s.dur ?? 4200}
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            // until useMotion attaches the twinkle; see the note above
            opacity: 0,
            pointerEvents: 'none',
            // two passes: a tight halo on the spikes, then a wider bloom
            filter: `drop-shadow(0 0 ${Math.round(s.size / 6)}px ${glow}) drop-shadow(0 0 ${Math.round(s.size / 2)}px ${glow})`,
          }}
        >
          <path d={STAR} fill={fill} />
        </svg>
      ))}
    </>
  )
}
