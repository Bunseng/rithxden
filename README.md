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
| `npm run photos` | re-encode `assets-src/photos/` to WebP (640/1280/2000, or the photo's own width if smaller; photo n fills gallery slot n), strip GPS/EXIF, regenerate `src/data/gallery.ts` |
| `npm run guests:template` | write a blank `assets-src/guests.xlsx` to fill in |
| `npm run guests` | rebuild `src/data/guests.ts` from that sheet (or from a Google Sheet URL), write each link back into it, and print them |
| `npm run og` | re-render the link-preview thumbnail (`public/og.jpg`) from `OgCard` |
| `npm run qa` | Playwright screenshots at 320×568, 390×844, 740×360, 1280×800 + layout assertions → `qa-shots/` |
| `npm run lint` / `npm run typecheck` | oxlint / tsc |

## Where things live

- `src/data/wedding.ts` — every wedding fact, in one place
- `src/motion/useMotion.ts` — the Web Animations motion system (reveal / drift / flutter / float / sway / pulse / glow)
- `src/components/bits.tsx` — TitleBanner, PictureSlot, MapButton, Lines
- `src/assets/site/` — the original's artwork: shield logos, garlands, banner frames, ritual icons, paper textures
- `assets-src/` — photo originals; not served

## Music

A looping playlist — see `tracks` in `src/data/wedding.ts`. A track whose
file is missing is skipped rather than stalling, but only until every track
has been tried, so a playlist with no playable file cannot spin. The `<audio>` element is owned by `MusicProvider` at
the top of the tree so it exists while the cover is still up: `play()` only
counts as user-initiated when called from inside the tap itself, and an
element created after the tap is blocked by the autoplay policy.

## Still needed before this goes live

1. **Four more photos.** The gallery has twelve slots by design; eight
   photographs exist, so they cycle. Add more to `assets-src/photos/` and run
   `npm run photos`.
2. **`public/music/its-you.mp3`** — "It's You - HENRY" is in the playlist
   but has no file yet, so the player skips straight past it.

## Personalised guest links

Each guest opens `/?to=<id>` and sees their own name on the cover, in the
box the printed card leaves for it. Without `?to=` the cover simply omits
that line, so the plain link still works for anyone.

Run `npm run guests:template` for a blank `assets-src/guests.xlsx`, fill in
the names, then run `npm run guests`. Each guest's link is written back
into the sheet's `link` column as a clickable hyperlink, so the spreadsheet
itself is what you copy from when sending invitations.
It needs one column of names, headed any of `name` / `guest` / `ឈ្មោះ` /
`ភ្ញៀវ`; optional `title` (លោក / លោកស្រី …) and `id` columns are picked up
too. Without an `id` column each row gets `g1`, `g2`, … in sheet order, so
adding rows later never changes an existing guest's link. The script prints
every link when it finishes. The address comes from `site.url` in
`src/data/wedding.ts`, or set `SITE_URL` to override it.

### Keeping the list in Google Sheets

`npm run guests` also reads a Google Sheet, which is easier to edit from a
phone and to share with the family:

```
npm run guests -- "https://docs.google.com/spreadsheets/d/<id>/edit#gid=0"
```

The sheet has to be shared as **Anyone with the link → Viewer** (the script
reads its CSV export; it never signs in to your account). The same headers
apply. Nothing can be written back into a Google Sheet, so the links are
saved to `assets-src/guest-links.csv` to paste in — or let the sheet build
them itself, with this in the `link` column:

```
=IF(A2="","","https://rithxden.vercel.app/?to="&C2)
```

The name is only ever looked up by id in the bundled list — never read out
of the URL — so a hand-edited link cannot put arbitrary text on the cover.

### Names update by themselves

The live site asks the Google Sheet who a link belongs to (`api/guest.js`,
a Vercel function), so a name added or corrected there shows within about a
minute, with no deploy. The guest is sent their own name and nothing else.

It needs the sheet's address in an environment variable called `GUESTS_URL`:
in Vercel under Settings → Environment Variables, and locally in `.env.local`,
which also lets `npm run guests` run without the URL. It is not in the code
because this repository is public.

A row keeps the code written in its `link` (or `id`) column wherever it is
moved to; a row with neither is numbered by its place in the list. So give
each new guest a link with the next number, and never reuse one.

`src/data/guests.ts` is the fallback for when Google cannot be reached. Run
`npm run guests` and deploy now and then to keep it current.

**One thing to weigh:** the list ships inside the JavaScript bundle, so a
guest who looks could read every name in it. That is normal for a static
invitation and usually fine, but if the list should stay private, say so
and the names can be moved behind a lookup instead.

## Link preview

`public/og.jpg` is a screenshot of `src/components/OgCard.tsx` taken at
1200x630 — a real page rather than text drawn into an image, because Khmer
set inside SVG `<text>` puts its vowel signs and subscripts in the wrong
place. Run `npm run og` after changing the names or the card, and raise the
`?v=` on `og:image` in `index.html`: chat apps keep a picture by its address.

`og:image` **must** be an absolute URL or Telegram and Messenger drop the
thumbnail without saying why. `%OG_ORIGIN%` in `index.html` is filled in at
build time from `VITE_SITE_URL`, else Vercel's own `VERCEL_URL`, so the
preview works on whatever domain the deployment lands on. Set
`VITE_SITE_URL` to pin a custom domain.

## Fonts

- **Khmer and body text:** Google Sans, which has carried a Khmer subset
  since its OFL release in November 2025. Kantumruy Pro stays in the CSS
  stack as a local fallback but is no longer downloaded.
- **English:** Inria Serif for display lines and the countdown numerals,
  Julius Sans One for body copy.
- Two faces are used for single elements: Grape Nuts (the signature) and
  Gotu (the calendar days).
- **One gold, from the logo:** `#f6c400` on the olive ground. On the pale
  paper ground it drops to `#a07f00` — the same hue darkened, because
  `#f6c400` on `#f4f3ef` is about 1.5:1 and unreadable.

## Khmer typesetting rules this codebase follows

- Khmer is never letter-spaced — it breaks cluster shaping.
- Khmer is never set inside SVG `<text>`; HTML text is layered over SVG instead.
- Line-height stays at the original's values (1.55–2) so the vowel marks clear.
- Parents are written "លោក X" / "លោកស្រី Y" on separate lines.
- `@fontsource` ships Khmer in a separate subset file: import
  `@fontsource/kantumruy-pro/khmer-400.css`, not `.../400.css`.

Credit: Rith x Den
