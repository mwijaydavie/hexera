# HEXERA — asset status

The original reference build downloaded its media from `media.prettysites.io`, a host this sandbox
cannot reach. Everything in `assets/img` is now **generated here**, recorded under a `generated` key
in `assets.json`; `build.mjs` verifies every byte before it builds, so a half-written plate fails
the build instead of shipping.

## The photography

| File | Size | What it is |
| --- | --- | --- |
| `a.webp` | 1440×960 | look 01, indigo trouser suit, blazer **on** |
| `b.webp` | 1440×960 | look 01, the same woman with the blazer **off** |
| `m-a.webp` | 1440×960 | look 02, terracotta kitenge midi dress |
| `m-b.webp` | 1440×960 | look 02, the same woman with an indigo blazer **added** |
| `board.webp`, `board2.webp` | 544×2048 | the bolt of cloth standing beside her |
| `mountains.webp` | 1536×1024 | the Dar es Salaam skyline across the harbour |
| `mtn-front.webp` | 1536×1024 | dhows, palms and shop awnings in the near band |
| `clouds.webp` | 2304×768 | the tropical sky band |

The four model plates come from two studio frames per look, shot on chroma-key green. They are cut
out with a chroma matte (a green-excess axis, median + Gaussian cleaned, tightened with a levels
curve), despiiled, and colour-unmixed against the sampled background so the edges do not carry a
green fringe onto the white sky. Each is composed onto the 1440×960 plate with her crown at image
y 118 — deliberately *below* the wordmark's cap line at y 239, so the caps never cut across her
face — and her feet at y 939.

The paired frames matter: the unmask trail switches `a`→`b` under the pointer. It has to be the
same woman in the same pose in a different state of dress (blazer off, blazer on), not a different
model and not a zoom.

## The hotspots

`pieces[]` in `app.js` holds the clickable boxes, measured on these plates in plate pixels (the
layout converts a click back through the model transform, so they survive every tier scale):

| Look | Pieces |
| --- | --- |
| 01 | Blauzi ya hariri · Viatu vya block · Suruali ya ofisi · Kansuli ya indigo · Boti ya kitambaa |
| 02 | Mikono ya gauni · Viatu vya kisigino · Blaza ya indigo · Gauni la kitenge · Boti ya kitambaa |

`PIECES.find()` takes the **first** match, so the list is ordered small-to-large: the blouse is
tested before the blazer that covers it, the shoes before the trousers that end above them.

## Fonts

`anybody.woff2`, `bricolage-grotesque.woff2` and `instrument-sans.woff2` are the originals, recovered
byte-for-byte from the Fontsource packages and verified against the SHA-256 in `assets.json`. The
wordmark geometry is measured from the real Anybody 900 / 150 % outlines at runtime, so the six-letter
HEXERA still fills the 1360 px ink line the layout assumes.

## What was verified here

- `node --check app.js` and `npm run build` pass; every asset is served from `dist/`.
- All 11 hotspots open their own spec card in both looks (jsdom, real plate coordinates).
- The copy, tier P/S scaling, `?look=` deep links, the no-JS path and the Phase 1 head/meta
  assertions all pass.
- Headless screenshots are still **not** possible: the Chromium builds reachable here are missing
  shared libraries (`libnss3`, `libgbm`, …) and the package mirrors that carry them are blocked. The
  composites in `docs/` and the checks above are geometry-accurate, but live WebGL, the swipe
  transition and hover tips have not been seen in a browser.
