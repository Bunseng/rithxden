# Rith x Den — Khmer wedding e-invitation

សិរីមង្គលអាពាហ៍ពិពាហ៍ · សួន ធារិទ្ធ & សេង ស្រីដែន
ថ្ងៃព្រហស្បតិ៍ ទី២១ ខែមករា ឆ្នាំ២០២៧ · ផ្ទះមង្គល ២, ក្រុងសៀមរាប

Vite 8 · React 19 · TypeScript · Oxlint

A React port of the couple's own static site (`~/Downloads/site`), matching it
section for section: the same layout values, assets, palette and motion.

## Scripts

| command | what it does |
| --- | --- |
| `npm run dev` | dev server on :5199 |
| `npm run build` | production build |
| `npm run photos` | re-encode `assets-src/photos/` to WebP (640/1280/2000), strip GPS/EXIF, regenerate `src/data/gallery.ts` |
| `npm run qa` | Playwright screenshots at 320×568, 390×844, 740×360, 1280×800 + layout assertions → `qa-shots/` |
| `npm run lint` / `npm run typecheck` | oxlint / tsc |

## Where things live

- `src/data/wedding.ts` — every wedding fact, in one place
- `src/motion/useMotion.ts` — the Web Animations motion system (reveal / drift / flutter / float / sway / pulse / glow)
- `src/components/bits.tsx` — TitleBanner, PictureSlot, MapButton, Lines
- `src/assets/site/` — the original's artwork: shield logos, garlands, banner frames, ritual icons, paper textures
- `assets-src/` — photo originals; not served

## Music

Played from YouTube, not local files — see `src/data/wedding.ts`'s `tracks`.
Each entry's `youtube` field takes a watch URL, a youtu.be link or a bare
11-character id. A track with `youtube: null` is skipped entirely, and the
"next" button only appears once two tracks are playable.

The player is built on the YouTube IFrame API and mounted in `MusicProvider`
at the top of the tree, so the iframe is ready while the cover is still up:
`playVideo()` only counts as user-initiated when it is called from inside the
tap itself. Two things to know: Telegram's and Messenger's in-app browsers
sometimes refuse to start a YouTube iframe at all (the controls stay usable),
and YouTube's API terms expect a visible player rather than a hidden one.

## Still needed before this goes live

1. **A link for "It's You - HENRY"** if you want a second track; only
   "Soulmate - OLICA x NICK IT" has one today.
2. **Photos.** The gallery has twelve slots by design; only eight photographs
   exist, so they cycle. Add more to `assets-src/photos/` and run `npm run photos`.
3. **`public/photos/icon-1000.png`** — the 10:00 ceremony row's own picture.
   Until it exists the row shows the bordered "រូប" slot, as the original did.
4. **A real map pin.** `venue.mapsUrl` is a generic Siem Reap search.
5. **Confirm the QR** is still the right account (`public/gift/khqr-aba.png`).

## Khmer typesetting rules this codebase follows

- Khmer is never letter-spaced — it breaks cluster shaping.
- Khmer is never set inside SVG `<text>`; HTML text is layered over SVG instead.
- Line-height stays at the original's values (1.55–2) so the vowel marks clear.
- Parents are written "លោក X" / "លោកស្រី Y" on separate lines.
- `@fontsource` ships Khmer in a separate subset file: import
  `@fontsource/kantumruy-pro/khmer-400.css`, not `.../400.css`.

Credit: Rith x Den
