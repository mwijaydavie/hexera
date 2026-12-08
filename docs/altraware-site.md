# Altraware Technology — multi-page site

Seven real pages plus the original FIRN hero, built from this repo with no external
requests at runtime. Copy and facts come from `content/site.mjs`; every entry there was
read from <https://altra.tanzaniareach.com/> (home, services, impact, platforms, pricing,
process, contact) — no price, client, number or testimonial is invented.

```
node build.mjs          # writes dist/ (site + firn.html)
node tools/lint-pages.mjs   # link/asset/heading/copy checks, no browser needed
node scripts/make-plates.mjs  # regenerates the stand-in illustrations in assets/img
```

| page | purpose |
| --- | --- |
| `index.html` | Home — studio front door, services, selected work carousel, voices, platforms |
| `services.html` | Websites / Apps / Business systems, what each includes, engineering stack |
| `work.html` | All 11 projects with category filters and live links |
| `platforms.html` | Faida POS and CareTrack, with the APK caveat |
| `pricing.html` | Three packages, the estimator, support plans, FAQ |
| `process.html` | Five written phases with deliverables |
| `contact.html` | Real contacts + four-step brief that only leaves the page when you tap send |
| `firn.html` | The FIRN ski-shell study, unchanged |

## What is real and what is stand-in

Real: every word of copy, contact detail, price, project name/link, testimonial and people
name, plus the official Altraware mark (`assets/img/altraware-mark.webp`, keyed from the
studio's own PNG and cropped tight).

Stand-in: the project and service images. The live studio uses client screenshots and
stock photography; this build ships generated vector plates instead (`scripts/make-plates.mjs`)
and labels them on the page (“Plate · stand-in”, “Illustration · stand-in”). The FIRN hero
keeps its own stand-in plates and `ASSETS-NOTES.md` disclosure.

## Design notes

- House defaults: tinted paper ground, one accent (`#5b2ccc`), 28px cards, pill actions,
  entrance curve `cubic-bezier(.16,1,.3,1)`, measured display type.
- Type: Bricolage Grotesque (variable) for display, Instrument Sans for text,
  IBM Plex Mono for labels and numbers, Instrument Serif italic for emphasis.
- Motion: one delegated scroll listener plus CSS; carousel 6.5s; reveals through a single
  IntersectionObserver; everything visible with JS disabled; `prefers-reduced-motion`
  turns off the marquee, float and hover zooms.
- Night bands adapt the nav bar automatically (a scroll check compares section bounds).
- Contrast checked: `#5b2ccc` on paper 6.95:1, muted `#aaa4b8` on night 8.33:1,
  ink 17.4:1 on paper.
- Text measured with the actual font files at 390 / 768 / 1440 px; display lines wrap
  (break-word) instead of overflowing, and the nav collapses to the brand + CTA under 980px.

## QA done here / not possible here

Done: build, `node --check js/site.js`, `tools/lint-pages.mjs` (links, assets, duplicate ids,
heading order, labels, balanced tags, recorded facts present), `jsdom` interaction tests
(carousel, estimator arithmetic, four-step brief and the generated wa.me link), HTTP 200 for
every page/asset from the served build, contrast maths, font-metric text fitting.

Not possible in this sandbox: a real browser screenshot (Chromium download is blocked).
Before publishing, open the preview at 390px and 1440px and click through the carousel,
estimator and brief once.
