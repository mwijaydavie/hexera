# HEXERA

A cloth shop in Dar es Salaam: **kitenge, kanga and hand-sewn pieces**. The site is one
full-screen scene — the shop's wordmark, a model wearing the collection, the pieces she
has on, and a hover/press trail that unmasks a second outfit. Kiswahili throughout.

```sh
npm run assets   # verify/download the 12 managed files against assets.json
npm run build    # build dist/, the whole site
```

## The two looks

| Look | Outfit | Piece tags |
| --- | --- | --- |
| 01 | kanga + kilemba (head wrap) | HEX 01 · Kilemba · HEX 02 · Kanga · HEX 03 · Boti |
| 02 | kitenge shuka, sewn by hand | HEX 04 · Kilemba · HEX 05 · Shuka · HEX 06 · Boti |

Look 01 is a real photograph, cut out on a transparent plate and composited for the
layout (see `ASSETS-NOTES.md`). Look 02 and the scenery plates are still stand-ins, so the
second outfit still shows the old vector model — that is the biggest open item in
`ROADMAP.md`.

## Site furniture

| File | What it is |
| --- | --- |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | the HEXERA "H" mark on navy |
| `og.jpg` | 1200×630 share card (WhatsApp, X, LinkedIn) |
| `manifest.webmanifest` | installable, `lang: sw`, navy theme |
| `robots.txt`, `sitemap.xml` | crawl rules for the single page |

Deep links: `?look=2` opens the second outfit, and the pager keeps the URL in step
(`replaceState`, so it does not add back-button steps). `?reduced` and `?nogl` still work.

Without JavaScript the hero is still fully visible: a `<noscript>` block removes the
reveal states, and a CSS animation drops the loader after six seconds even if `app.js`
never runs.

## Content that is real, and content that is not

| Slot | Content | Status |
| --- | --- | --- |
| Logo pill | HEXERA | shop brand |
| Nav | Kanga · Shuka · Agiza · Wasiliana | links to the two looks, WhatsApp, email |
| Contacts strip | phone · email · WhatsApp · Kariakoo, Dar | **placeholder** — swap in the shop's own |
| Peaks behind the model | Kariakoo (soko kuu) · Bahari (Indiani) | labels only |
| Copy card | "Kanga halisi za Kariakoo" + WhatsApp order pill | shop copy |

The phone number, the email and the WhatsApp link are placeholders (`+255 700 000 000`,
`habari@hexera.co.tz`) — they must be replaced with the shop's real details before the
site is handed over. No prices, no stock counts and no delivery promises are made
anywhere on the page.

The stage geometry, the unmask trail, the kit tags, the spec cards, the look pager and
the tier scaling are unchanged from the original build. The three fonts are the
originals; the scenery plates are stand-ins (see `ASSETS-NOTES.md`).
