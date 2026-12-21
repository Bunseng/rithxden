import { guests, type Guest } from '../data/guests'

/**
 * Which guest this link is for, from `?to=<id>`.
 *
 * The id is only ever looked up in the bundled list — the name is never
 * taken from the URL itself, so a hand-edited link cannot put arbitrary
 * text on the cover. An unknown id simply falls back to no name.
 */
export function guestFromUrl(search = typeof location === 'undefined' ? '' : location.search): Guest | null {
  const id = new URLSearchParams(search).get('to')?.trim()
  if (!id) return null
  return guests.find((g) => g.id.toLowerCase() === id.toLowerCase()) ?? null
}
