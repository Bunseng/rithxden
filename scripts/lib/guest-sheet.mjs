/**
 * Reading the guest list: shared by scripts/build-guests.mjs, which bundles
 * it, and api/guest.js, which looks one guest up while the site is live. One
 * reader, so a link can never mean two different people.
 */
const NAME_KEYS = ['name', 'guest', 'fullname', 'ឈ្មោះ', 'ភ្ញៀវ', 'ឈ្មោះភ្ញៀវ']
const TITLE_KEYS = ['title', 'honorific', 'prefix', 'បុព្វបទ', 'ងារ']
const ID_KEYS = ['id', 'code', 'slug', 'លេខ', 'កូដ']
const LINK_KEYS = ['link', 'url', 'តំណ', 'តំណភ្ជាប់']

const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, '')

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

/** The sheet as rows of trimmed strings. */
export async function fetchSheet(url, init = {}) {
  const csv = sheetCsvUrl(url)
  const res = await fetch(csv, { redirect: 'follow', ...init })
  const body = await res.text()
  if (!res.ok || /^\s*<(!doctype|html)/i.test(body)) {
    throw new Error(
      `could not read that Google Sheet (HTTP ${res.status}).\n` +
        `  In the sheet: Share -> General access -> "Anyone with the link" -> Viewer.`,
    )
  }
  return parseCsv(body).map((r) => r.map((c) => c.trim()))
}

/**
 * Rows of plain strings -> the guests in them.
 *
 * A guest's id is, in order: the id column; the code in the link column, so
 * that a row whose link is written out keeps it wherever the row is moved;
 * else its place in the list, g1, g2, …
 *
 * Returns the columns found and any ids claimed twice (the first row keeps it).
 */
export function readGuests(rows) {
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
  if (!headerRow) throw new Error(`could not find a name column.\n  Add a header cell reading one of: ${NAME_KEYS.join(', ')}`)

  const at = (cells, c) => (c == null ? '' : (cells[c] ?? '').trim())
  const guests = []
  const duplicates = []
  const taken = new Set()
  rows.forEach((cells, i) => {
    if (i < headerRow || !cells) return
    const name = at(cells, col.name)
    if (!name) return
    const title = at(cells, col.title)
    const id = at(cells, col.id) || at(cells, col.link).match(/[?&]to=([\w-]+)/)?.[1] || ''
    const g = { id, name, ...(title ? { title } : {}), row: i + 1 }
    if (id && taken.has(id.toLowerCase())) duplicates.push(g)
    else {
      if (id) taken.add(id.toLowerCase())
      guests.push(g)
    }
  })
  // The unnumbered ones last, so they cannot take a code already in use.
  guests.forEach((g, i) => {
    if (g.id) return
    let n = i + 1
    while (taken.has(`g${n}`)) n++
    g.id = `g${n}`
    taken.add(g.id)
  })
  return { guests, duplicates, col }
}
