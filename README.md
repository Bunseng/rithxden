# Rith x Den — Khmer wedding e-invitation

ធៀបការឌីជីថល for សួន ធារិទ្ធ & សេង ស្រីដែន · 3 January 2027 · The Terrace TK, Phnom Penh

Vite 8 · React 19 · TypeScript · GSAP · Lenis · Oxlint

## Scripts

| command | what it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | production build |
| `npm run photos` | re-encode `assets-src/photos/` to WebP (640/1280/2000), strip GPS/EXIF, regenerate `src/data/gallery.ts` |
| `npm run qa` | Playwright screenshots at 320×568, 390×844, 740×360, 1280×800 + layout assertions → `qa-shots/` |
| `npm run lint` / `npm run typecheck` | oxlint / tsc |

## Where things live

- `src/data/wedding.ts` — every wedding fact, in one place
- `src/i18n/strings.ts` — all UI copy, Khmer first
- `src/styles/tokens.css` — palette, foil gradient, the Khmer-safe `.foil` and `.reveal-*` helpers
- `src/assets/elements/` — decorative elements (starter kit, recoloured) + the couple's own monogram
- `assets-src/` — originals; not served

## Khmer typesetting rules this codebase follows

- Khmer is never set inside SVG `<text>` — vowel signs and subscripts land wrong. HTML text is layered over SVG instead.
- `background-clip: text` only paints inside the box, so every foil element carries ~.3em top / .2em bottom padding with matching negative margin (`.foil`).
- Reveal masks pad .4em top and bottom; `clip-path` reveals use negative insets and clear the clip afterwards.
- Khmer line-height ≥ 1.8, never letter-spaced, Khmer numerals in Khmer mode.
- Parents are written "លោក X" / "និងលោកស្រី Y" on separate lines.

## 3D notes (the envelope)

- `transform-style: preserve-3d` on the stage; **no CSS filter on any 3D parent** — it flattens the subtree. The blurred background photo is a sibling, not an ancestor.
- Inside `preserve-3d` the browser depth-sorts by `translateZ` and largely ignores `z-index`, so every layer has both: back(0) < card(0.5) < pocket(1) < flap shadow(1.5) < flap(2) < seal(3).
- Past 90° the flap's `z-index` flips so it stops painting over the card.
- The pocket's three panels meet at 36%, above the flap's shallowest scallop point (82% of a 46%-tall flap), or the cream card shows through the throat.

Credit: Rith x Den
