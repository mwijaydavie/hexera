# hexera

Two experiences, one static build:

- **Altraware Technology site** — seven pages (`index.html`, `services.html`, `work.html`, `platforms.html`, `pricing.html`, `process.html`, `contact.html`) built from `content/site.mjs`.
- **FIRN** — the ski-shell hero study, kept unchanged at `firn.html` (`index.html` in the repo root).

```sh
node build.mjs            # build dist/ (site + firn.html)
node tools/lint-pages.mjs # links, assets, headings, recorded facts
npm run plates:services   # regenerate the service/project illustrations
```

See `docs/altraware-site.md` for what is real, what is a stand-in, and what was tested.
