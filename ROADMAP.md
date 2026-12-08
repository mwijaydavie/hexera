# FIRN — roadmap to "best in class"

Written as a plan of ten phases. Each phase is shippable on its own, has a hard exit
criterion, and leaves the site working if the next one never happens.

Current state (measured, not guessed):

| Thing | Now |
| --- | --- |
| Page weight | 760 KB in `dist`, app.js 32 KB, index.html 25 KB |
| Model | **real photo** (look 01) |
| Scenery, look 02, boards | still vector stand-ins |
| Favicon / OG image / manifest | **none** |
| `lang` attribute | `en` (wrong — the copy is Kiswahili) |
| Loader without JS | **site stays hidden** if app.js fails |
| Fonts | 241 KB, Bricolage preloaded, the other two not |
| Share card | nothing — a WhatsApp link shows a blank preview |
| Analytics | Vercel Analytics enabled in the project, not wired in code |

---

## Phase 1 — Foundations that are missing, not visible

Nothing a visitor admires, everything they notice when absent.

- `lang="sw"` on `<html>` (the page is Kiswahili; `en` breaks screen readers and search).
- The `.js-anim` + `#ld` trap: if `app.js` never runs the hero stays at `opacity: 0` under a
  full-screen loader. Add a `<noscript>` reset and a CSS-only 6 s failsafe.
- Favicon (SVG + `.ico` + `apple-touch-icon`), `theme-color`, `manifest.webmanifest`.
- `robots.txt`, `sitemap.xml`, canonical URL.
- A 1200×630 share card (`og:image`) — the first thing anyone sees when the link is shared
  on WhatsApp, which is how this site will actually travel.
- `loading="eager"` + `fetchpriority` on the hero plate; `decoding="async"` elsewhere.

**Done when:** Lighthouse Best Practices + SEO are 100, the share preview shows the hero,
and the page still renders with JavaScript disabled.

## Phase 2 — Weight and speed on a Tanzanian connection

The audience is on mobile data, often 3G. 760 KB is not terrible; it can be ~300 KB.

- Re-encode the scenery and the board plates at their display size (they are 1536×1024 for a
  1440-wide scene; 2× is wasted on most phones).
- Subset the fonts to Latin + the Kiswahili-safe set; preload only the wordmark face.
- Inline the critical CSS, defer the rest.
- Serve look 02 lazily — it is 62 KB nobody needs until they press the arrow.
- Measure on a throttled profile (Fast 3G, Moto G4) and publish the numbers in the README.

**Done when:** LCP < 2.5 s on throttled 3G, total transfer < 350 KB on first paint.

## Phase 3 — Finish the photography

The model is real; everything behind her is still drawn.

- Real Kilimanjaro back plate and pine band, shot or generated, graded to the existing palette.
- Real look 02 model plates (puffer outfit, warm tone) — the same two-state setup as look 01.
- Real boards, or drop the board to a photographic prop.
- Regenerate `assets.json` hashes; keep `build.mjs` verifying them.

**Done when:** no stand-in artwork remains in `dist/`, and the composite still sits on the
same anchors (hood y 40, base y 940) so nothing in the layout moves.

## Phase 4 — Story and Tanzanian depth

Right now the site is one beautiful screen that says Kilimanjaro but does not prove it.

- A Kilimanjaro altitude strip: Kibo 5,895 m, Mawenzi 5,149 m, Shira, the routes
  (Marangu, Machame, Lemosho) — real facts, no invented claims.
- Fabric and climate context that belongs on the mountain: wind, −20 °C nights, the
  glacier line. Or a short "why this kit" note in Kiswahili and English.
- Keep it inside the existing HUD language: kit tags, glass tokens, leader lines —
  no new page, no marketing section.

**Done when:** a Tanzanian visitor recognises the mountain without reading the alt text,
and nothing on screen is a fact we cannot stand behind.

## Phase 5 — Order path

`Agiza` currently opens WhatsApp with a generic message. Make it a real, tiny order flow.

- A kit picker inside the spec card (size, colourway, look 01/02) that builds the WhatsApp
  message with the exact SKU and look.
- A `mailto` fallback with the same payload.
- Nothing stored, nothing sent to a server — same privacy promise the studio makes on its
  contact page.

**Done when:** a visitor can go from "I like the puffer" to a pre-filled WhatsApp message in
two taps, and the message names the right piece.

## Phase 6 — Accessibility as a feature

The interaction is pointer-first; it needs a keyboard and screen-reader path that is just as good.

- Keyboard: arrows already switch looks; add tab order to the kit tags, Enter to open a spec,
  Escape to close (exists), and a visible focus ring on the model hotspots.
- Announce look changes with `aria-live`, and mark the pager state.
- Honour `prefers-reduced-motion` fully (it already does, verify), and `prefers-contrast`.
- Audit with axe, fix everything it finds, record the run.

**Done when:** the whole experience works with the mouse unplugged, and axe reports zero
serious issues.

## Phase 7 — Motion and polish

The good kind of showing off, done within the existing design language.

- A better intro: the strip-wipe is nice; give it a reason (the strips become the mountain
  layers as they lift).
- Micro-states on the kit tags, the pager and the order button.
- A subtle altitude/temperature readout that reacts to the pointer's vertical position —
  and turns off under reduced motion.
- Check every animation on a 60 Hz phone, not just desktop.

**Done when:** a first-time visitor watches the intro twice, and the motion never fights
the product.

## Phase 8 — Robustness

The site should survive bad conditions, not just good ones.

- Offline: a service worker that keeps the hero usable after one visit (a real gift on
  unreliable networks).
- WebGL fallback is already there — add a visible "static" mode when the trail is unavailable.
- Guard against font failure: a `font-display` and metric fallback that does not shift the wordmark.
- Error boundary: if a texture fails, the page degrades to the stand-in, never to a blank screen.
- Cross-device matrix run: iOS Safari, Android Chrome, Firefox, reduced motion, `?nogl`.

**Done when:** the page is usable after a hard reload with the network cut.

## Phase 9 — Share, discover, measure

- Open Graph + Twitter cards verified by fetching the deployed URL's HTML.
- A `?look=2` deep link so a shared URL opens the exact outfit.
- Structured data: `Product` with name, brand (Altraware Technology), image — no price,
  no invented availability.
- Wire the already-enabled Vercel Analytics, plus a privacy-light event on "Agiza" taps.
- Write the Swahili + English README sections so the next person inherits it properly.

**Done when:** a WhatsApp share of `hexera.vercel.app` shows the right image and title, and
the event fires on a real tap.

## Phase 10 — Release hygiene

- A tiny CI workflow: `node --check`, `npm run build`, the jsdom acceptance suite, asset hash check.
- A `QA.md` with the exact viewport matrix and what was verified in each phase.
- Version the site (`v1.0`, `v1.1` …) in the page metadata and in the README.
- Final pass: every claim on the page traced to a source, every link fetched and confirmed.

**Done when:** the repo can be cloned, built and verified by someone who has never seen it,
using only the README.

---

## Order of work and why

Phases 1–2 are invisible but decisive: they are the difference between a demo and a product
in a market where data costs money. Phase 3 is the biggest visible jump. Phases 4–5 turn the
page from a poster into something a customer can act on. 6–8 make it hold up on real phones.
9–10 are how it stays good after we stop looking at it.

## Not in scope

- Any Altraware marketing page. This repository is FIRN only.
- Prices, stock claims or delivery promises — none of that has been supplied, and we do not
  invent it. When the owner gives real figures, Phase 5 gains a price line.
