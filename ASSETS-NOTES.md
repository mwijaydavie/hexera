# FIRN — asset status

The reference build downloads its media from `media.prettysites.io`. That host is **not reachable from the
sandbox this project was assembled in** (connections to `media.prettysites.io:443` are reset), so the nine
photographic plates were generated locally as stand-ins. Everything else is the original source.

## What is original

| File | Verification |
| --- | --- |
| `assets/fonts/anybody.woff2` | SHA-256 matches `assets.json` (`041c67…2354`, 56,888 bytes) |
| `assets/fonts/bricolage-grotesque.woff2` | SHA-256 matches `assets.json` (`a75688…3f8e`, 131,548 bytes) |
| `assets/fonts/instrument-sans.woff2` | SHA-256 matches `assets.json` (`8b74e9…caf2`, 57,332 bytes) |
| `index.html`, `app.js` | verbatim reference source |
| `OFL-*.txt` | SIL Open Font License texts shipped with the fonts |

The three fonts were recovered byte-for-byte from the official Fontsource packages
(`@fontsource-variable/anybody@5.3.1`, `…/bricolage-grotesque@5.3.1`, `…/instrument-sans@5.3.1`,
file `*-latin-standard-normal.woff2`). They hash identically to the reference manifest, so the
wordmark measurement, glass tokens and type sizes are exact.

## What is a stand-in

These nine files are procedurally generated artwork in the same dimensions the source expects:

| File | Size | Slot |
| --- | --- | --- |
| `assets/img/a.webp` | 1440×960 | look 01, masked (model plate, alpha) |
| `assets/img/b.webp` | 1440×960 | look 01, unmasked |
| `assets/img/m-a.webp` | 1440×960 | look 02, masked |
| `assets/img/m-b.webp` | 1440×960 | look 02, unmasked |
| `assets/img/board.webp` | 544×2048 | board behind the model (alpha) |
| `assets/img/board2.webp` | 544×2048 | board for look 02 |
| `assets/img/clouds.webp` | 2304×768 | cloud band (tiles horizontally, alpha) |
| `assets/img/mountains.webp` | 1536×1024 | valley back plate |
| `assets/img/mtn-front.webp` | 1536×1024 | pine band in front (alpha) |

They keep the crop geometry, anchoring and hit-test boxes the reference uses, so every interaction
(unmask trail, part tips, spec cards, look pager) works. They are clearly flat vector-style artwork,
not photography, and are drawn against the same landmarks the reference plates were measured on:
the goggles, balaclava, hood, shell, sling and board hit boxes all sit on the drawn pieces.

The 1440×960 look plates put the figure at walking-out scale rather than the reference's
full-bleed close-up, because a procedural shape only reads at that size. The wordmark, peaks,
route, pines, board, glass tokens and all HUD stay exactly where the source places them.

## Restoring the originals

From a network where `media.prettysites.io` resolves:

```sh
npm run assets    # downloads + verifies every file in assets.json, replacing the stand-ins
npm run build
```

`assets.json` keeps the original URL, byte count and SHA-256 for every file; `build.mjs` accepts either
the original bytes or the recorded stand-in bytes, and prints which ones are in use.

## What was verified here

- `node --check app.js` and `npm run build` pass; every asset is served with HTTP 200 from a static
  server on port 4173 and `dist/` is byte-identical to the verified sources.
- The wordmark geometry was recomputed from the real Anybody 900/150% outlines (fontTools): the glyphs
  land at x 59–1419 px, caps 96–355 px at 1440×900, matching the 40 px margin line the layout assumes.
- The copy card (x 965–1400, y 676–845), the hint pill and the nav pill sit clear of the wordmark and
  of the figure at 1440×900, 390×844 and 1024×768 (tier P/S maths reproduced from `app.js`).
- Headless-browser screenshots were **not possible** in this sandbox: the Chromium builds reachable
  here lack system libraries (`libnspr4`, `libnss3`, `libxkbcommon`, `libGL`) and the package mirrors
  that carry them are blocked. The composites above were produced with ImageMagick + the exact geometry
  from `app.js`, so live WebGL, the swipe/pager transitions and hover tips are untested in a browser.

`docs/preview-desktop.webp` and `docs/preview-mobile.webp` are geometry-accurate composites of the
scene layers (wordmark outlines rendered from the real font, all plates, the model and board at the
boxes `app.js` computes). They are not screenshots: HUD pills, the route animation and the WebGL
trail are not part of them.
