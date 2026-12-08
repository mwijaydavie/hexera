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

These seven files are procedurally generated artwork in the same dimensions the source expects
(look 01's two plates are photographs — see the next section):

| File | Size | Slot |
| --- | --- | --- |
| `assets/img/a.webp` | 1440×960 | look 01 — **real photograph** (see below) |
| `assets/img/b.webp` | 1440×960 | look 01 unmask state — **real photograph** (see below) |
| `assets/img/m-a.webp` | 1440×960 | look 02, masked |
| `assets/img/m-b.webp` | 1440×960 | look 02, unmasked |
| `assets/img/board.webp` | 544×2048 | board behind the model (alpha) |
| `assets/img/board2.webp` | 544×2048 | board for look 02 |
| `assets/img/clouds.webp` | 2304×768 | cloud band (tiles horizontally, alpha) |
| `assets/img/mountains.webp` | 1536×1024 | valley back plate |
| `assets/img/mtn-front.webp` | 1536×1024 | pine band in front (alpha) |

They keep the crop geometry, anchoring and hit-test boxes the reference uses, so every interaction
(unmask trail, part tips, spec cards, look pager) works. They are clearly flat vector-style artwork,
not photography. The wordmark, peaks, route, pines, board, glass tokens and all HUD stay exactly
where the source places them.

## Look 01 is a real photograph

`a.webp` and `b.webp` are no longer vector stand-ins. They are AI-generated studio photographs
(one model, two outfits: navy shell with amber goggles → high-gloss puffer with silver-blue goggles
and a chest sling), cut out from the generated backdrop, given a transparent alpha channel and
composed onto the 1440×960 plate so the figure sits where the layout expects it: hood top y 40,
model centred at x 720, base at y ≈ 940.

Each is recorded under a `generated` key in `assets.json` (bytes + SHA-256), and `build.mjs`
verifies it exactly like the originals, so a half-written or wrong plate still fails the build.
Look 02 (`m-a.webp`, `m-b.webp`) and the scenery stay as vector stand-ins for now.

Because the model plates changed, the spec-card hit boxes were re-measured on the new plates
(goggles, balaclava, hood, sling, puffer) and the kit leader-line targets moved to the real
garment positions. `pieceAt()` converts a click through the model transform into plate pixels,
so the boxes are written in plate coordinates once and stay correct at every tier scale.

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
- Every click hotspot was exercised in jsdom against the real plates: goggles, balaclava, hood,
  sling and puffer open their own spec card in look 01; silver goggles, balaclava, hood, chest bag
  and puffer do the same in look 02 (5/5 each).
- Headless-browser screenshots were **not possible** in this sandbox: the Chromium builds reachable
  here lack system libraries (`libnspr4`, `libnss3`, `libxkbcommon`, `libGL`) and the package mirrors
  that carry them are blocked. The composites above were produced with ImageMagick + the exact geometry
  from `app.js`, so live WebGL, the swipe/pager transitions and hover tips are untested in a browser.

`docs/preview-desktop.webp` and `docs/preview-mobile.webp` are geometry-accurate composites of the
scene layers (wordmark outlines rendered from the real font, all plates, the model and board at the
boxes `app.js` computes). They are not screenshots: HUD pills, the route animation and the WebGL
trail are not part of them.
