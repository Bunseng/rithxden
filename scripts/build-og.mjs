/**
 * Makes the link-preview thumbnail, public/og.jpg, from the couple's own
 * design in assets-src/thumbnail.jpg.
 *
 *   npm run og
 *
 * The design must be 1.91:1 (1200x630, or the same shape larger): chat apps
 * crop anything else, and so would this, so it refuses instead.
 */
import { stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const IN = path.join(ROOT, 'assets-src/thumbnail.jpg')
const OUT = path.join(ROOT, 'public/og.jpg')
const W = 1200
const H = 630

const { width, height } = await sharp(IN).metadata()
if (width < W || Math.abs(width / height - W / H) > 0.01) {
  throw new Error(`thumbnail.jpg is ${width}x${height}; it should be ${W}x${H} or the same shape larger`)
}
await sharp(IN).resize(W, H).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(OUT)
console.log(`  og.jpg  ${W}x${H}  ${((await stat(OUT)).size / 1024).toFixed(0)}KB`)
