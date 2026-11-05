/**
 * Screenshot + sanity pass.
 *
 *   node scripts/qa-shots.mjs [baseUrl]
 *
 * For every viewport it captures the envelope, the opening as a sequence of
 * frames, and the cover — then asserts the things that are easy to break:
 * console errors, horizontal overflow, anything wider than the screen,
 * content hidden under the top bar, and a cover taller than one screen.
 */
import { chromium, devices } from '@playwright/test'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const BASE = process.argv[2] ?? 'http://localhost:5199'
const OUT = path.resolve(import.meta.dirname, '../qa-shots')

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568, mobile: true },
  { name: '390x844', width: 390, height: 844, mobile: true },
  { name: '740x360', width: 740, height: 360, mobile: true }, // sideways phone
  { name: '1280x800', width: 1280, height: 800, mobile: false },
]

/** Frames through the ~5.5s opening. */
const OPEN_FRAMES = [250, 900, 1600, 2300, 3000, 3700, 4400, 5100, 5700]

const problems = []
const note = (vp, msg) => problems.push(`[${vp}] ${msg}`)

/** Anything that sticks out past the viewport, or sits under the top bar. */
const AUDIT = `(() => {
  const vw = document.documentElement.clientWidth
  const out = { overflow: [], docScrollW: document.documentElement.scrollWidth, vw, clipped: [] }
  // An element that sticks out is only a problem if nothing clips it.
  const isClipped = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p)
      if (/hidden|clip/.test(cs.overflowX)) return true
    }
    return false
  }
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    if (r.right > vw + 1 || r.left < -1) {
      const cs = getComputedStyle(el)
      if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.opacity === '0') continue
      if (isClipped(el)) continue
      out.overflow.push({
        sel: el.tagName.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className.split(' ')[0] : ''),
        left: Math.round(r.left), right: Math.round(r.right),
      })
    }
  }
  // Khmer text whose box is shorter than its line-height implies clipped marks.
  for (const el of document.querySelectorAll('.kh, .ceremony, .foil')) {
    const cs = getComputedStyle(el)
    const lh = parseFloat(cs.lineHeight)
    const r = el.getBoundingClientRect()
    if (!Number.isNaN(lh) && r.height > 0 && r.height + 0.5 < lh) {
      out.clipped.push({ sel: el.className, h: Math.round(r.height), lh: Math.round(lh) })
    }
  }
  return out
})()`

async function run() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })

  const browser = await chromium.launch()

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      userAgent: vp.mobile ? devices['iPhone 13'].userAgent : undefined,
      reducedMotion: 'no-preference',
    })
    const page = await ctx.newPage()

    const errors = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))

    const dir = path.join(OUT, vp.name)
    await mkdir(dir, { recursive: true })

    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900) // let fonts settle

    // ---- envelope ----
    await page.screenshot({ path: path.join(dir, '00-envelope.png') })

    let audit = await page.evaluate(AUDIT)
    if (audit.docScrollW > audit.vw + 1) note(vp.name, `envelope scrolls sideways: ${audit.docScrollW} > ${audit.vw}`)
    for (const o of audit.overflow) note(vp.name, `envelope overflow ${o.sel} ${o.left}..${o.right} (vw ${audit.vw})`)
    for (const c of audit.clipped) note(vp.name, `envelope clipped Khmer .${c.sel} h=${c.h} lh=${c.lh}`)

    // ---- the opening, frame by frame ----
    const start = Date.now()
    await page.locator('.env-body').click({ force: true })
    for (const [i, at] of OPEN_FRAMES.entries()) {
      const wait = at - (Date.now() - start)
      if (wait > 0) await page.waitForTimeout(wait)
      await page.screenshot({ path: path.join(dir, `01-open-${String(i + 1).padStart(2, '0')}-${at}ms.png`) })
    }

    // ---- cover ----
    await page.waitForSelector('.cover', { timeout: 8000 }).catch(() => note(vp.name, 'cover never appeared'))
    await page.waitForTimeout(2200) // let the cover reveal finish
    await page.screenshot({ path: path.join(dir, '02-cover.png') })
    const coverAudit = await page.evaluate(AUDIT)
    for (const o of coverAudit.overflow) note(vp.name, `cover overflow ${o.sel} ${o.left}..${o.right}`)

    audit = await page.evaluate(AUDIT)
    if (audit.docScrollW > audit.vw + 1) note(vp.name, `cover scrolls sideways: ${audit.docScrollW} > ${audit.vw}`)
    for (const o of audit.overflow) note(vp.name, `cover overflow ${o.sel} ${o.left}..${o.right} (vw ${audit.vw})`)
    for (const c of audit.clipped) note(vp.name, `cover clipped Khmer .${c.sel} h=${c.h} lh=${c.lh}`)

    // the cover must fit one screen
    const fit = await page.evaluate(() => {
      const c = document.querySelector('.cover')
      const inner = document.querySelector('.cover__inner')
      const cue = document.querySelector('.cover__cue')
      if (!c || !inner || !cue) return null
      return {
        coverH: Math.round(c.getBoundingClientRect().height),
        vh: window.innerHeight,
        innerBottom: Math.round(inner.getBoundingClientRect().bottom),
        cueBottom: Math.round(cue.getBoundingClientRect().bottom),
      }
    })
    if (fit) {
      if (fit.coverH > fit.vh + 1) note(vp.name, `cover taller than screen: ${fit.coverH} > ${fit.vh}`)
      if (fit.cueBottom > fit.vh + 1) note(vp.name, `scroll cue below the fold: ${fit.cueBottom} > ${fit.vh}`)
      if (fit.innerBottom > fit.cueBottom + 1) note(vp.name, `cover content overlaps the cue`)
    }

    // nothing may sit under the top bar
    const underBar = await page.evaluate(() => {
      const bar = document.querySelector('.topbar')
      if (!bar) return null
      const b = bar.getBoundingClientRect()
      const hits = []
      for (const sel of ['.cover__title', '.cover__crest', '.cover__corner--tl', '.cover__corner--tr']) {
        const el = document.querySelector(sel)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top < b.bottom && r.bottom > b.top) hits.push(`${sel} top=${Math.round(r.top)} barBottom=${Math.round(b.bottom)}`)
      }
      return hits
    })
    for (const h of underBar ?? []) note(vp.name, `under the top bar: ${h}`)

    // ---- every section below the cover ----
    const SECTIONS = [
      ['formal', '.formal'],
      ['couple', '.couple'],
      ['countdown', '.countdown'],
      ['programme', '.prog'],
      ['story', '.story'],
      ['candlelight', '.candle'],
      ['gallery', '.gallery'],
      ['venue', '.venue'],
      ['gift', '.gift'],
      ['thanks', '.thanks'],
    ]

    for (const [i, [name, sel]] of SECTIONS.entries()) {
      const el = page.locator(sel).first()
      if ((await el.count()) === 0) {
        note(vp.name, `section missing: ${name}`)
        continue
      }
      await el.scrollIntoViewIfNeeded()
      // let the section's own ScrollTrigger animation play out
      await page.waitForTimeout(1500)
      await page.screenshot({ path: path.join(dir, `03-${String(i + 1).padStart(2, '0')}-${name}.png`) })

      const a = await page.evaluate(AUDIT)
      if (a.docScrollW > a.vw + 1) note(vp.name, `${name} scrolls sideways: ${a.docScrollW} > ${a.vw}`)
      for (const o of a.overflow) note(vp.name, `${name} overflow ${o.sel} ${o.left}..${o.right}`)
      for (const c of a.clipped) note(vp.name, `${name} clipped Khmer .${c.sel} h=${c.h} lh=${c.lh}`)
    }

    // the candlelight canvas must actually fill its section
    const canvasFit = await page.evaluate(() => {
      const c = document.querySelector('.candle__canvas')
      const host = document.querySelector('.candle')
      if (!c || !host) return null
      const a = c.getBoundingClientRect()
      const b = host.getBoundingClientRect()
      return { cw: Math.round(a.width), ch: Math.round(a.height), hw: Math.round(b.width), hh: Math.round(b.height) }
    })
    if (canvasFit && (Math.abs(canvasFit.cw - canvasFit.hw) > 2 || Math.abs(canvasFit.ch - canvasFit.hh) > 2)) {
      note(vp.name, `candle canvas ${canvasFit.cw}x${canvasFit.ch} does not fill section ${canvasFit.hw}x${canvasFit.hh}`)
    }

    // the full-screen gallery viewer
    const tile = page.locator('.gallery__tile').first()
    if (await tile.count()) {
      await tile.scrollIntoViewIfNeeded()
      await tile.click()
      await page.waitForTimeout(700)
      await page.screenshot({ path: path.join(dir, '04-lightbox.png') })
      const lbAudit = await page.evaluate(AUDIT)
      for (const o of lbAudit.overflow) note(vp.name, `lightbox overflow ${o.sel} ${o.left}..${o.right}`)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(300)
    }

    for (const e of errors) note(vp.name, `console: ${e}`)

    await ctx.close()
    console.log(`  ${vp.name} captured`)
  }

  await browser.close()

  const report = problems.length
    ? `${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n')
    : 'No problems found.'
  await writeFile(path.join(OUT, 'report.txt'), report)
  console.log(`\n${report}\n\nshots -> ${OUT}`)
  if (problems.length) process.exitCode = 1
}

await run()
