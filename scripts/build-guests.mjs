/**
 * Turns the guest spreadsheet into the bundled list the cover reads.
 *
 *   node scripts/build-guests.mjs [path/to/guests.xlsx]
 *   node scripts/build-guests.mjs "https://docs.google.com/spreadsheets/d/..."
 *
 * A Google Sheet is read through its CSV export, so it has to be shared as
 * "Anyone with the link — Viewer" (or published to the web). Nothing can be
 * written back into it; the links are printed, and also saved next to the
 * sheet as guest-links.csv to paste into a link column. Easier still, let
 * the sheet build them itself with a formula in the link column:
 *
 *   =IF(A2="","","https://rithxden.vercel.app/?to="&C2)
 *
 * The sheet needs one column of names. These headers are all recognised,
 * in any letter case:
 *
 *   name · guest · ឈ្មោះ · ភ្ញៀវ      the guest's name          (required)
 *   title · honorific · បុព្វបទ        លោក / លោកស្រី / អ្នកនាង …  (optional)
 *   id · code · លេខ                   the link's code           (optional)
 *   link · តំណ                        written back, not read    (optional)
 *
 * Without an id column each row gets `g1`, `g2`, … in sheet order, so
 * adding rows later never changes anyone's existing link.
 *
 * Writes src/data/guests.ts, writes each guest's link back into the
 * spreadsheet's `link` column, and prints them all.
 *
 * The site address comes from SITE_URL, else src/data/wedding.ts.
 */
import ExcelJS from 'exceljs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = process.argv[2] ?? process.env.GUESTS_URL ?? path.join(ROOT, 'assets-src/guests.xlsx')
const isUrl = /^https?:\/\//i.test(SRC)
const OUT = path.join(ROOT, 'src/data/guests.ts')

const NAME_KEYS = ['name', 'guest', 'fullname', 'ឈ្មោះ', 'ភ្ញៀវ', 'ឈ្មោះភ្ញៀវ']
const TITLE_KEYS = ['title', 'honorific', 'prefix', 'បុព្វបទ', 'ងារ']
const ID_KEYS = ['id', 'code', 'slug', 'លេខ', 'កូដ']
const LINK_KEYS = ['link', 'url', 'តំណ', 'តំណភ្ជាប់']

/** Where the invitation lives, for the links written into the sheet. */
async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '')
  const src = await readFile(path.join(ROOT, 'src/data/wedding.ts'), 'utf8')
  const m = src.match(/url:\s*'([^']+)'/)
  return (m?.[1] ?? 'https://rithxden.vercel.app').replace(/\/+$/, '')
}

const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, '')

/** ExcelJS gives rich text and formula cells as objects, not strings. */
function cellText(v) {
  if (v == null) return ''
  if (typeof v === 'object') {
    if (Array.isArray(v.richText)) return v.richText.map((r) => r.text).join('')
    if ('result' in v) return String(v.result ?? '')
    if ('text' in v) return String(v.text ?? '')
    return ''
  }
  return String(v)
}

/** docs.google.com/spreadsheets/d/<id>/edit#gid=<gid> -> its CSV export. */
function sheetCsvUrl(url) {
  const id = url.match(/\/spreadsheets\/d\/([\w-]+)/)?.[1]
  if (!id) throw new Error(`that does not look like a Google Sheet URL:\n  ${url}`)
  // No gid means the first tab, which is NOT always gid 0 — a sheet
  // imported from .xlsx gets an arbitrary one, and asking for 0 is a 400.
  const gid = url.match(/[#&?]gid=(\d+)/)?.[1]
  const base = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`
  return gid ? `${base}&gid=${gid}` : base
}

/** Enough CSV for a spreadsheet export: quotes, doubled quotes, newlines. */
function parseCsv(text) {
  const rows = [[]]
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') { rows.at(-1).push(field); field = '' }
    else if (c === '\n') { rows.at(-1).push(field); field = ''; rows.push([]) }
    else if (c !== '\r') field += c
  }
  rows.at(-1).push(field)
  if (rows.at(-1).every((f) => f === '')) rows.pop()
  return rows
}

async function fetchSheet(url) {
  const csv = sheetCsvUrl(url)
  const res = await fetch(csv, { redirect: 'follow' })
  const body = await res.text()
  if (!res.ok || /^\s*<(!doctype|html)/i.test(body)) {
    throw new Error(
      `could not read that Google Sheet (HTTP ${res.status}).\n` +
        `  In the sheet: Share -> General access -> "Anyone with the link" -> Viewer.`,
    )
  }
  return parseCsv(body)
}

async function main() {
  // Both sources end up as the same thing: a list of rows of plain strings,
  // 1-based so the row numbers match what the spreadsheet shows.
  let rows = []
  let wb = null
  let sheet = null

  if (isUrl) {
    const csv = await fetchSheet(SRC)
    rows = csv.map((r) => r.map((c) => c.trim()))
  } else {
    wb = new ExcelJS.Workbook()
    await wb.xlsx.readFile(SRC)
    sheet = wb.worksheets[0]
    if (!sheet) throw new Error(`no sheets in ${SRC}`)
    sheet.eachRow((row, n) => {
      const cells = []
      row.eachCell({ includeEmpty: true }, (cell, c) => (cells[c - 1] = cellText(cell.value).trim()))
      rows[n - 1] = cells
    })
  }

  // find the header row — the first row that names a guest column
  let headerRow = 0
  const col = {}
  rows.forEach((cells, i) => {
    if (headerRow || !cells) return
    const at = cells.map(norm)
    const nameCol = at.findIndex((v) => NAME_KEYS.includes(v))
    if (nameCol < 0) return
    headerRow = i + 1
    col.name = nameCol
    at.forEach((v, c) => {
      if (TITLE_KEYS.includes(v)) col.title = c
      if (ID_KEYS.includes(v)) col.id = c
      if (LINK_KEYS.includes(v)) col.link = c
    })
  })

  if (!headerRow) {
    throw new Error(
      `could not find a name column in ${SRC}.\n` +
        `  Add a header cell reading one of: ${NAME_KEYS.join(', ')}`,
    )
  }

  const guests = []
  const seen = new Set()
  rows.forEach((cells, i) => {
    const n = i + 1
    if (n <= headerRow || !cells) return
    const name = (cells[col.name] ?? '').trim()
    if (!name) return
    const title = col.title == null ? '' : (cells[col.title] ?? '').trim()
    let id = col.id == null ? '' : (cells[col.id] ?? '').trim()
    if (!id) id = `g${guests.length + 1}`
    if (seen.has(id)) throw new Error(`duplicate id "${id}" on row ${n}`)
    seen.add(id)
    guests.push({ id, name, ...(title ? { title } : {}), row: n })
  })

  if (!guests.length) throw new Error(`no guest rows found below the header in ${SRC}`)

  const base = await siteUrl()
  const link = (g) => `${base}/?to=${g.id}`

  // An .xlsx is ours to write to, so each link goes straight back into the
  // sheet's link column: the spreadsheet itself is then what you send from.
  if (!isUrl && col.link != null) {
    for (const g of guests) {
      const cell = sheet.getRow(g.row).getCell(col.link + 1)
      cell.value = { text: link(g), hyperlink: link(g) }
      cell.font = { color: { argb: 'FF0563C1' }, underline: true }
    }
    await wb.xlsx.writeFile(SRC)
  }

  // A Google Sheet is read-only to us, so the links are left in a CSV to
  // paste into its link column instead.
  let csvOut = ''
  if (isUrl) {
    csvOut = path.join(ROOT, 'assets-src/guest-links.csv')
    await writeFile(
      csvOut,
      ['name,title,id,link', ...guests.map((g) => [g.name, g.title ?? '', g.id, link(g)].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n') + '\n',
    )
  }

  const ts = `// GENERATED by scripts/build-guests.mjs — do not edit by hand.
//
// Each guest opens the invitation at /?to=<id> and sees their own name on
// the cover. Without ?to= the cover simply omits the name line.
export type Guest = {
  id: string
  name: string
  /** លោក / លោកស្រី / អ្នកនាង … shown before the name. */
  title?: string
}

export const guests: Guest[] = ${JSON.stringify(
    guests.map(({ row: _row, ...g }) => g),
    null,
    2,
  )}
`
  await writeFile(OUT, ts)

  console.log(`  ${guests.length} guests -> src/data/guests.ts`)
  if (isUrl) console.log(`  links -> ${path.relative(ROOT, csvOut)} (the sheet itself cannot be written to)\n`)
  else console.log(col.link != null ? `  links written back into ${path.basename(SRC)}\n` : `  (no link column in the sheet)\n`)
  for (const g of guests) {
    const who = [g.title, g.name].filter(Boolean).join(' ')
    console.log(`  ${who.padEnd(26)} ${link(g)}`)
  }
}

await main()
