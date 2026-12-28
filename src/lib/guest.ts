import { guests, type Guest } from '../data/guests'

/** The `?to=<id>` this link was opened with, if it could be one of ours. */
const id = (() => {
  const to = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('to')?.trim()
  return to && /^[\w-]{1,40}$/.test(to) ? to.toLowerCase() : null
})()

/**
 * Which guest this link is for, from the list bundled with the site.
 *
 * The id is only ever looked up — the name is never taken from the URL
 * itself, so a hand-edited link cannot put arbitrary text on the cover. An
 * unknown id simply falls back to no name.
 */
export const bundledGuest: Guest | null = guests.find((g) => g.id.toLowerCase() === id) ?? null

/**
 * The same guest as the Google Sheet has them now (see api/guest.js), or
 * null if there is no answer to be had. Asked for as the page loads: from
 * the edge it is back before the nameplate has risen into view.
 */
export const liveGuest: Promise<Guest | null> = id
  ? fetch(`/api/guest?to=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout?.(8000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { guest?: Guest | null } | null) => (d?.guest?.name ? d.guest : null))
      .catch(() => null)
  : Promise.resolve(null)

/** A code we do not know, but which the sheet may: worth keeping a place for. */
export const mayBeNew = !!id && !bundledGuest
