# hexera

The FIRN ski-shell hero, built from the PrettySites kit and branded for **Altraware Technology**. The design, copy and motion are FIRN; the maker and the contact details are Altraware's real ones. Look 01 is a real photograph of the model (see `ASSETS-NOTES.md`); look 02 and the scenery are still stand-in artwork.

```sh
npm run assets   # verify/download the 12 managed files against assets.json
npm run build    # build dist/, the whole site
```

## Site furniture

| File | What it is |
| --- | --- |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | the FIRN peak mark on navy |
| `og.jpg` | 1200×630 share card (WhatsApp, X, LinkedIn) |
| `manifest.webmanifest` | installable, `lang: sw`, navy theme |
| `robots.txt`, `sitemap.xml` | crawl rules for the single page |

Deep links: `?look=2` opens the second outfit, and the pager keeps the URL in step
(`replaceState`, so it does not add back-button steps). `?reduced` and `?nogl` still work.

Without JavaScript the hero is still fully visible: a `<noscript>` block removes the
reveal states, and a CSS animation drops the loader after six seconds even if `app.js`
never runs.

## Where Altraware appears

| Slot | Content |
| --- | --- |
| Top-left logo pill | ALTRAWARE, links to https://altra.tanzaniareach.com/ |
| Nav | Studio · Services · Work · Contact (the studio's real pages) |
| Maker strip under the nav | +255 792 867 427 · altrawaretechnology@gmail.com · WhatsApp · Dar es Salaam |
| Copy card | "Made by Altraware Technology" credit under the look title |
| `<title>` / description / alt labels | name Altraware Technology as the maker |

The FIRN collection, model looks, kit tags, specs, route and unmask interaction are unchanged. The nine
photographic plates are stand-ins (see `ASSETS-NOTES.md`); the three fonts are the originals.
