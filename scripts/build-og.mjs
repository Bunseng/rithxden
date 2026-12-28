/**
 * Renders the link-preview thumbnail.
 *
 *   node scripts/build-og.mjs [baseUrl]
 *
 * The card is a real page (src/components/OgCard.tsx) screenshotted by a
 * headless browser, rather than text drawn into an image: Khmer set inside
 * SVG <text> puts its vowel signs and subscripts in the wrong place, and
 * only a real text layout engine gets them right.
 *
 * Starts its own Vite dev server unless a base URL is passed.
 */
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'public/og.jpg')
const PORT = 5233

function startVite() {
  const proc = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('vite did not start in 60s')), 60_000)
    proc.stdout.on('data', (b) => {
      if (/Local:\s+http/.test(String(b))) {
        clearTimeout(timer)
        resolve(proc)
      }
    })
    proc.on('error', reject)
  })
}

async function main() {
  const given = process.argv[2]
  const server = given ? null : await startVite()
  const base = given ?? `http://localhost:${PORT}`

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({
      // roomier than the card: the page keeps a strip free for a scrollbar
      viewport: { width: 1240, height: 660 },
      deviceScaleFactor: 2, // render at 2x, then downsample for crisp type
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto(`${base}/?og=1`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[data-og-card]', { timeout: 10_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)

    if (errors.length) throw new Error(`page errors: ${errors.join('; ')}`)

    const png = await page.locator('[data-og-card]').screenshot({ type: 'png' })

    // sharp is already a dependency for the photo pipeline
    const { default: sharp } = await import('sharp')
    const buf = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 88 }).toBuffer()
    await writeFile(OUT, buf)

    const { width, height, size } = await sharp(buf).metadata()
    console.log(`  og.jpg  ${width}x${height}  ${(size / 1024).toFixed(0)}KB`)
    if (width !== 1200 || height !== 630) throw new Error(`expected 1200x630, produced ${width}x${height}`)
  } finally {
    await browser.close()
    server?.kill()
  }
}

await main()
