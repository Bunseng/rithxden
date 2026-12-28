/**
 * Screenshot + sanity pass.
 *
 *   node scripts/qa-shots.mjs [baseUrl] [--all]
 *
 * Captures the cover and every section of the invitation at four viewports
 * (ten with --all),
 * then asserts the things that are easy to break: console errors, horizontal
 * overflow, and Khmer whose box is shorter than its own line-height (which
 * means the vowel marks are being clipped).
 */
import { chromium, devices } from '@playwright/test'
import { spawn } from 'node:child_process'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'qa-shots')
const PORT = 5234

/** Test the nameplate with the longest name on the list, not the first:
 *  that is the one that wraps, and the one that can push the title off a
 *  short screen. */
async function widestGuest() {
  const src = await readFile(path.join(ROOT, 'src/data/guests.ts'), 'utf8')
  const marker = 'export const guests: Guest[] = '
  const list = JSON.parse(src.slice(src.indexOf(marker) + marker.length))
  let worst = list[0]
  for (const g of list) {
    const len = (x) => [x.title, x.name].filter(Boolean).join(' ').length
    if (len(g) > len(worst)) worst = g
  }
  return worst
}

/** Starts its own dev server unless a base URL is passed, so a run never
 *  depends on one already being up. */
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

/** The four that catch most things, run every time. */
const CORE = [
  { name: '320x568', width: 320, height: 568, mobile: true },
  { name: '390x844', width: 390, height: 844, mobile: true },
  { name: '740x360', width: 740, height: 360, mobile: true }, // sideways phone
  { name: '1280x800', width: 1280, height: 800, mobile: false },
]

/** `--all` adds the rest of the real-world spread: the narrowest Android
 *  still in use, the big phones, a tablet both ways, and a wide desktop. */
const EXTRA = [
  { name: '360x640', width: 360, height: 640, mobile: true },
  { name: '412x915', width: 412, height: 915, mobile: true },
  { name: '430x932', width: 430, height: 932, mobile: true },
  { name: '768x1024', width: 768, height: 1024, mobile: true },
  { name: '1024x768', width: 1024, height: 768, mobile: true },
  { name: '1440x900', width: 1440, height: 900, mobile: false },
]

const all = process.argv.includes('--all')
const VIEWPORTS = all ? [...CORE, ...EXTRA] : CORE

const problems = []
const note = (vp, msg) => problems.push(`[${vp}] ${msg}`)

const AUDIT = `(() => {
  const vw = document.documentElement.clientWidth
  const out = { overflow: [], docScrollW: document.documentElement.scrollWidth, vw, clipped: [] }
  const isClipped = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (/hidden|clip/.test(getComputedStyle(p).overflowX)) return true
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
        sel: el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''),
        left: Math.round(r.left), right: Math.round(r.right),
      })
    }
  }
  // Text cut off by its own box — an ellipsis, or a hidden overflow that
  // simply swallows the end of a line. Only leaf elements that hold text,
  // so a section clipping its butterflies does not count.
  out.truncated = []
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length) continue
    const t = (el.textContent || '').trim()
    if (!t) continue
    const cs = getComputedStyle(el)
    if (!/hidden|clip/.test(cs.overflowX) && !/hidden|clip/.test(cs.overflowY)) continue
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
      out.truncated.push({
        text: t.slice(0, 24),
        w: el.clientWidth, sw: el.scrollWidth, h: el.clientHeight, sh: el.scrollHeight,
      })
    }
  }

  // Khmer whose box is shorter than one line implies the marks are shaved.
  const KH = /[\\u1780-\\u17FF]/
  for (const el of document.querySelectorAll('h1, h2, h3, p, div')) {
    if (!KH.test(el.textContent || '')) continue
    const cs = getComputedStyle(el)
    // Block boxes only. An inline <span> reports its font's content height,
    // not the line box, so it false-positives on literally every Khmer line.
    if (!/^(block|flex|grid|list-item)$/.test(cs.display)) continue
    const lh = parseFloat(cs.lineHeight)
    const r = el.getBoundingClientRect()
    if (!Number.isNaN(lh) && r.height > 0 && r.height + 2 < lh) {
      out.clipped.push({ text: (el.textContent || '').slice(0, 18), h: Math.round(r.height), lh: Math.round(lh) })
    }
    // letter-spacing on Khmer breaks cluster shaping
    if (cs.letterSpacing !== 'normal' && parseFloat(cs.letterSpacing) > 0.6) {
      out.clipped.push({ text: 'LETTER-SPACED: ' + (el.textContent || '').slice(0, 18), h: 0, lh: 0 })
    }
  }
  return out
})()`

const SECTIONS = ['invitation', 'save-the-date', 'gallery', 'colours-venue', 'programme', 'thanks', 'gift']

async function run() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })

  const given = process.argv.slice(2).find((a) => !a.startsWith('--'))
  const server = given ? null : await startVite()
  const BASE = given ?? `http://localhost:${PORT}`

  const who = await widestGuest()
  const browser = await chromium.launch()

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      userAgent: vp.mobile ? devices['iPhone 13'].userAgent : undefined,
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))

    const dir = path.join(OUT, vp.name)
    await mkdir(dir, { recursive: true })

    // ---- the personalised cover ----
    await page.goto(`${BASE}/?to=${who.id}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(3400) // the cover's own delays run to 1200ms + 1550ms
    await page.screenshot({ path: path.join(dir, '00a-cover-guest.png') })
    const plate = await page.evaluate(() => {
      const el = document.querySelector('#cover [data-delay="1000"]')
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { text: el.textContent?.trim(), w: Math.round(r.width), vw: window.innerWidth, op: getComputedStyle(el).opacity }
    })
    // the cover must fit without the title sliding off the top
    const fits = await page.evaluate(() => {
      const h1 = document.querySelector('#cover h1')
      const btn = document.getElementById('btn-open')
      if (!h1 || !btn) return null
      return {
        top: Math.round(h1.getBoundingClientRect().top),
        bottom: Math.round(btn.getBoundingClientRect().bottom),
        vh: window.innerHeight,
      }
    })
    if (fits) {
      // The title must never be cut off, at any size — that is the bug a
      // centred flex child causes when it outgrows its box.
      if (fits.top < 0) note(vp.name, `guest cover: title clipped above the viewport (top ${fits.top})`)
      // A sideways phone has ~360px of height; this much content cannot fit
      // at a readable size, so there the cover scrolls on purpose.
      if (fits.vh > 500 && fits.bottom > fits.vh + 1) {
        note(vp.name, `guest cover: button below the fold (${fits.bottom} > ${fits.vh})`)
      }
      if (fits.vh <= 500) {
        const scrollable = await page.evaluate(() => {
          const c = document.getElementById('cover')
          return c ? c.scrollHeight > c.clientHeight + 1 && getComputedStyle(c).overflowY !== 'hidden' : false
        })
        if (!scrollable) note(vp.name, 'guest cover overflows but cannot be scrolled')
      }
    }

    if (!plate) note(vp.name, `guest nameplate missing on /?to=${who.id}`)
    else {
      if (!plate.text) note(vp.name, 'guest nameplate is empty')
      if (plate.w > plate.vw + 1) note(vp.name, `guest nameplate wider than the screen: ${plate.w} > ${plate.vw}`)
      if (+plate.op < 0.99) note(vp.name, `guest nameplate never finished revealing (opacity ${plate.op})`)
    }

    // ---- the plain cover ----
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.waitForTimeout(3400)

    await page.screenshot({ path: path.join(dir, '00-cover.png') })
    if (await page.locator('#cover [data-delay="1000"]').count()) {
      note(vp.name, 'the plain link should show no guest name')
    }
    let a = await page.evaluate(AUDIT)
    if (a.docScrollW > a.vw + 1) note(vp.name, `cover scrolls sideways: ${a.docScrollW} > ${a.vw}`)
    for (const o of a.overflow) note(vp.name, `cover overflow ${o.sel} ${o.left}..${o.right}`)
    for (const c of a.clipped) note(vp.name, `cover Khmer "${c.text}" h=${c.h} lh=${c.lh}`)
    for (const t of a.truncated) note(vp.name, `cover text cut off "${t.text}" ${t.sw}x${t.sh} in ${t.w}x${t.h}`)

    // open the invitation
    await page.locator('#btn-open').click()
    await page.waitForTimeout(3300) // the iris runs 3000ms
    await page.waitForSelector('#invite', { timeout: 5000 }).catch(() => note(vp.name, 'invitation never appeared'))

    // walk every section in document order
    const count = await page.locator('#invite section').count()
    if (count !== SECTIONS.length) note(vp.name, `expected ${SECTIONS.length} sections, found ${count}`)

    for (let i = 0; i < count; i++) {
      const sec = page.locator('#invite section').nth(i)
      await sec.scrollIntoViewIfNeeded()
      await page.waitForTimeout(2500) // reveals run 1550ms plus up to 750ms of stagger
      await page.screenshot({ path: path.join(dir, `0${i + 1}-${SECTIONS[i] ?? i}.png`) })

      if ((await page.evaluate('document.documentElement.scrollWidth')) > vp.width + 1) {
        note(vp.name, `${SECTIONS[i]} scrolls sideways`)
      }
    }

    // One whole-document audit at the end — every section is mounted by now,
    // so auditing per section would just repeat the same findings each pass.
    a = await page.evaluate(AUDIT)
    const seen = new Set()
    for (const o of a.overflow) {
      const k = `${o.sel}${o.left}${o.right}`
      if (!seen.has(k)) { seen.add(k); note(vp.name, `overflow ${o.sel} ${o.left}..${o.right}`) }
    }
    for (const c of a.clipped) {
      if (!seen.has(c.text)) { seen.add(c.text); note(vp.name, `clipped Khmer "${c.text}" h=${c.h} lh=${c.lh}`) }
    }
    for (const t of a.truncated) {
      if (!seen.has(t.text)) {
        seen.add(t.text)
        note(vp.name, `text cut off "${t.text}" ${t.sw}x${t.sh} in ${t.w}x${t.h}`)
      }
    }

    // ---- the full-screen photo viewer ----
    const tile = page.locator('#invite [role="button"][aria-label^="រូបភាព"]').first()
    if ((await tile.count()) === 0) {
      note(vp.name, 'gallery photos are not clickable')
    } else {
      await tile.scrollIntoViewIfNeeded()
      await tile.click()
      await page.waitForTimeout(1500)
      await page.screenshot({ path: path.join(dir, '08-lightbox.png') })

      const fit = await page.evaluate(() => {
        const img = document.querySelector('[data-lb-photo]')
        if (!img) return null
        const r = img.getBoundingClientRect()
        return {
          w: Math.round(r.width), h: Math.round(r.height),
          top: Math.round(r.top), bottom: Math.round(r.bottom),
          vh: window.innerHeight, vw: window.innerWidth,
        }
      })
      if (!fit) note(vp.name, 'lightbox opened but shows no photo')
      else {
        if (fit.bottom > fit.vh + 1 || fit.top < -1) {
          note(vp.name, `lightbox photo overflows vertically: ${fit.top}..${fit.bottom} of ${fit.vh}`)
        }
        if (fit.w < 40 || fit.h < 40) note(vp.name, `lightbox photo collapsed to ${fit.w}x${fit.h}`)
      }

      // paging and dismissal
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(500)
      const counter = await page.evaluate(() => {
        const el = [...document.querySelectorAll('[role="dialog"] p')].pop()
        return el?.textContent?.trim() ?? null
      })
      // the test opens the FIRST tile, so one press forward is slot 2
      if (counter !== '2 / 12') note(vp.name, `arrow key did not advance: counter is ${counter}`)

      await page.keyboard.press('Escape')
      await page.waitForTimeout(1200)
      if (await page.locator('[role="dialog"]').count()) note(vp.name, 'Escape did not close the viewer')
      const locked = await page.evaluate(() => document.body.style.overflow)
      if (locked === 'hidden') note(vp.name, 'page scroll left locked after closing the viewer')
    }

    // every photo slot should have resolved to a real image
    const empty = await page.evaluate(() => {
      const out = []
      for (const el of document.querySelectorAll('[data-reveal="zoom"]')) {
        const img = el.querySelector('img')
        if (!img) continue
        if (!img.complete || img.naturalWidth === 0) out.push(img.getAttribute('src'))
      }
      return out
    })
    for (const src of empty) note(vp.name, `image failed to load: ${src}`)

    for (const e of errors) note(vp.name, `console: ${e}`)

    await ctx.close()
    console.log(`  ${vp.name} captured`)
  }

  await browser.close()
  server?.kill()

  const report = problems.length
    ? `${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n')
    : 'No problems found.'
  await writeFile(path.join(OUT, 'report.txt'), report)
  console.log(`\n${report}\n\nshots -> ${OUT}`)
  if (problems.length) process.exitCode = 1
}

await run()
