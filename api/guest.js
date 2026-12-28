/**
 * GET /api/guest?to=<id>  ->  { guest: { id, name, title? } | null }
 *
 * Looks one guest up in the Google Sheet, so a name added or corrected there
 * is on the site without a deploy. It runs on the server because the sheet
 * holds more than a guest should see: they get their own name and nothing
 * else, and never the sheet's address.
 *
 * That address is the GUESTS_URL environment variable, not a constant: this
 * repository is public. Unset, or with Google unreachable, the answer is
 * null and the cover uses the bundled list, as it did before this existed.
 */
import { fetchSheet, readGuests } from '../scripts/lib/guest-sheet.mjs'

/** How long a copy of the sheet is good for. */
const FRESH_MS = 20_000

let copy = { at: 0, guests: null }
let loading = null

async function load() {
  if (copy.guests && Date.now() - copy.at < FRESH_MS) return copy.guests
  // however many guests arrive together, the sheet is read once
  loading ??= fetchSheet(process.env.GUESTS_URL, { signal: AbortSignal.timeout(6000) })
    .then((rows) => {
      copy = { at: Date.now(), guests: readGuests(rows).guests }
    })
    .finally(() => {
      loading = null
    })
  try {
    await loading
  } catch (e) {
    console.error('guest sheet:', e.message)
    // an old copy beats none
  }
  return copy.guests
}

export async function GET(request) {
  const id = new URL(request.url, 'http://localhost').searchParams.get('to')?.trim().toLowerCase()
  const guests = id && process.env.GUESTS_URL ? await load() : null
  const g = guests?.find((x) => x.id.toLowerCase() === id)
  return Response.json(
    { guest: g ? { id: g.id, name: g.name, ...(g.title ? { title: g.title } : {}) } : null },
    {
      headers: {
        // Held at the edge briefly, so a busy evening does not hammer Google.
        // Not finding someone is held for less: they may be being typed in.
        'Cache-Control': `public, max-age=0, s-maxage=${g ? 30 : 5}`,
        'X-Robots-Tag': 'noindex',
      },
    },
  )
}
