export type ButterflySpec = {
  dx: number
  dy: number
  left: string
  top: string
  w: number
  h: number
  /** left wing, right wing */
  a: string
  b: string
  stroke: string
}

/**
 * A drifting butterfly. `data-drift` moves the wrapper along a wandering
 * path; `data-flutter` beats the wings by squashing them on the x axis.
 * Both are driven from useMotion.
 */
export function Butterfly({ spec }: { spec: ButterflySpec }) {
  const { dx, dy, left, top, w, h, a, b, stroke } = spec
  return (
    <div
      data-drift=""
      data-dx={dx}
      data-dy={dy}
      aria-hidden="true"
      style={{ position: 'absolute', left, top, width: w, height: h, zIndex: 3, pointerEvents: 'none' }}
    >
      <svg data-flutter="" width={w} height={h} viewBox="0 0 34 30" style={{ display: 'block', overflow: 'visible' }}>
        <path
          d="M17 15C13 6 6 .5 2.5 3.5c-3.5 3.6 1 10.2 7.5 11.3-5 1.2-8 6-5 8.9 3.2 3 9.2-1.6 12-8.7z"
          fill={a}
        />
        <path
          d="M17 15c4-9 11-14.5 14.5-11.5 3.5 3.6-1 10.2-7.5 11.3 5 1.2 8 6 5 8.9-3.2 3-9.2-1.6-12-8.7z"
          fill={b}
        />
        <circle cx="9" cy="9" r="2" fill="#ffffff" opacity="0.55" />
        <circle cx="25" cy="9" r="2" fill="#ffffff" opacity="0.55" />
        <path d="M17 9.5v12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M17 9.5c-.6-2-1.6-3.4-3-4.4M17 9.5c.6-2 1.6-3.4 3-4.4"
          fill="none"
          stroke={stroke}
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export function Butterflies({ specs }: { specs: ButterflySpec[] }) {
  return (
    <>
      {specs.map((s, i) => (
        <Butterfly key={i} spec={s} />
      ))}
    </>
  )
}
