/**
 * Scallop path generators, in objectBoundingBox units (0..1) so one clipPath
 * works at any element size.
 *
 * Quadratic bumps rather than arcs: an SVG arc in objectBoundingBox space is
 * distorted by the element's aspect ratio, a quadratic is not. For a bump
 * from (x0, base) to (x1, base), the curve's peak sits at
 * 0.5*base + 0.5*control, so the control point is `2*peak - base`.
 */

const ctrl = (base: number, peak: number) => 2 * peak - base

/** Bottom edge scalloped downward — the envelope flap. */
export function scallopEdge(count = 11, base = 0.84, depth = 0.09) {
  const peak = base + depth
  let d = `M 0 0 L 1 0 L 1 ${base}`
  for (let i = 0; i < count; i++) {
    const x0 = 1 - i / count
    const x1 = 1 - (i + 1) / count
    d += ` Q ${(x0 + x1) / 2} ${ctrl(base, peak)} ${x1} ${base}`
  }
  return `${d} L 0 0 Z`
}

/**
 * All four edges scalloped outward — the photo frames. `nx`/`ny` are the
 * number of bumps across and down; `dx`/`dy` how far they reach, as a
 * fraction of width and height.
 */
export function scallopRect(nx = 7, ny = 9, dx = 0.035, dy = 0.028) {
  const L = dx
  const R = 1 - dx
  const T = dy
  const B = 1 - dy
  const sx = (R - L) / nx
  const sy = (B - T) / ny

  let d = `M ${L} ${T}`

  // top, left to right, bumping up to y = 0
  for (let i = 0; i < nx; i++) {
    const x0 = L + i * sx
    const x1 = x0 + sx
    d += ` Q ${(x0 + x1) / 2} ${ctrl(T, 0)} ${x1} ${T}`
  }
  // right, top to bottom, bumping out to x = 1
  for (let i = 0; i < ny; i++) {
    const y0 = T + i * sy
    const y1 = y0 + sy
    d += ` Q ${ctrl(R, 1)} ${(y0 + y1) / 2} ${R} ${y1}`
  }
  // bottom, right to left, bumping down to y = 1
  for (let i = 0; i < nx; i++) {
    const x0 = R - i * sx
    const x1 = x0 - sx
    d += ` Q ${(x0 + x1) / 2} ${ctrl(B, 1)} ${x1} ${B}`
  }
  // left, bottom to top, bumping out to x = 0
  for (let i = 0; i < ny; i++) {
    const y0 = B - i * sy
    const y1 = y0 - sy
    d += ` Q ${ctrl(L, 0)} ${(y0 + y1) / 2} ${L} ${y1}`
  }

  return `${d} Z`
}

/** Arched top, square bottom. */
export function archPath(rise = 0.42) {
  return `M 0 ${rise} Q 0 0 0.5 0 Q 1 0 1 ${rise} L 1 1 L 0 1 Z`
}
