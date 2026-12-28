/**
 * The geometry behind the gallery's hero zoom: where the full-screen photo
 * has to be drawn so that it sits exactly over its tile in the grid.
 *
 * The tile crops the photo (object-fit: cover) and the viewer shows all of it
 * (contain). So the photo is scaled to the size the tile draws it at and
 * clipped to the tile's edges; animating from there to the viewer's own frame
 * opens the crop up as the photo grows, with nothing stretched on the way.
 */

type Frame = { transform: string; clipPath: string }

/** A photo of this aspect drawn inside a box, by cover or by contain. */
function drawn(box: DOMRect, aspect: number, fit: 'cover' | 'contain', px = 0.5, py = 0.5) {
  const byWidth = fit === 'cover' ? box.width / box.height > aspect : box.width / box.height < aspect
  const w = byWidth ? box.width : box.height * aspect
  const h = w / aspect
  return { x: box.left + (box.width - w) * px, y: box.top + (box.height - h) * py, w, h }
}

const inset = (t: number, r: number, b: number, l: number) => `inset(${t}px ${r}px ${b}px ${l}px)`

/**
 * `img` must be untransformed when this is called: it is measured in place.
 * Returns the frame that covers the tile, and the frame at rest.
 */
export function heroFrames(tile: HTMLImageElement, img: HTMLElement, aspect: number, from = tile.getBoundingClientRect()) {
  const box = img.getBoundingClientRect()
  if (!from.width || !from.height || !box.width || !box.height) return null

  const [px, py] = getComputedStyle(tile).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
  const small = drawn(from, aspect, 'cover', px, py)
  const big = drawn(box, aspect, 'contain')

  const s = small.w / big.w
  const tx = small.x - box.left - s * (big.x - box.left)
  const ty = small.y - box.top - s * (big.y - box.top)

  // the tile's edges, in the photo's own unscaled coordinates
  const l = (from.left - box.left - tx) / s
  const t = (from.top - box.top - ty) / s

  const atTile: Frame = {
    transform: `translate(${tx}px, ${ty}px) scale(${s})`,
    clipPath: inset(t, box.width - l - from.width / s, box.height - t - from.height / s, l),
  }
  const atRest: Frame = {
    transform: 'translate(0px, 0px) scale(1)',
    clipPath: inset(
      big.y - box.top,
      box.right - big.x - big.w,
      box.bottom - big.y - big.h,
      big.x - box.left,
    ),
  }
  return { atTile, atRest }
}

export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
