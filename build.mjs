// Site builder for hexera.
//
//   node build.mjs
//
// dist/ is one static site:
//   index.html            Altraware Technology — home
//   services.html         what we build (websites, apps, systems)
//   work.html             11 projects with filters
//   platforms.html        Faida POS & CareTrack
//   pricing.html          packages, estimator, support, FAQ
//   process.html          five written phases
//   contact.html          contacts + four-step brief builder (WhatsApp on send)
//   firn.html             the original FIRN hero, unchanged in behaviour
//
// Everything is copied from this repo; no page reaches another host for fonts, images,
// CSS or JS. Copy comes from content/site.mjs, which records the source of each fact.
import { mkdir, copyFile, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import * as C from './content/site.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => 'TSh ' + n.toLocaleString('en-US');
const arrow = '<span class="arw" aria-hidden="true">↗</span>';

/* ── shell ────────────────────────────────────────────────────────────── */

function navBar(active) {
  const links = C.nav.filter(([href]) => href !== 'firn.html').map(([href, label]) =>
    `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `
<nav class="nav" aria-label="Primary">
  <div class="nav-inner">
    <a class="brand" href="index.html" aria-label="Altraware home">
      <img src="assets/img/altraware-mark.webp" alt="" width="26" height="26">
      <span>altraware</span>
    </a>
    <div class="nav-links">${links}</div>
    <details class="nav-more">
      <summary>Menu</summary>
      <div class="nav-more-panel">
        ${C.nav.map(([href, label, sub]) => `<a href="${href}"${href === active ? ' aria-current="page"' : ''}><span>${label}</span><small>${sub}</small></a>`).join('')}
      </div>
    </details>
    <a class="btn btn-solid btn-sm cta" href="contact.html">Start a project ${arrow}</a>
  </div>
</nav>`;
}

function footer() {
  const s = C.site;
  return `
<footer class="footer on-night" id="footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="brand" href="index.html" aria-label="Altraware home">
          <img src="assets/img/altraware-mark.webp" alt="" width="30" height="30">
          <span>altraware</span>
        </a>
        <p class="small muted mt-m" style="max-width:34ch">${s.tagline} Rooted in ${s.city}, thoughtfully designed for the people who use them.</p>
        <p class="small muted mt-s">${s.city} · ${s.coords}</p>
      </div>
      <div>
        <h4>Pages</h4>
        <ul>${C.nav.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h4>Get in touch</h4>
        <ul>
          <li><a href="mailto:${s.email}">${s.email}</a></li>
          <li><a href="${s.phoneHref}">${s.phone}</a></li>
          <li><a href="${s.phone2Href}">${s.phone2}</a></li>
          <li><a href="${s.whatsapp}" rel="noopener">WhatsApp</a></li>
        </ul>
      </div>
      <div>
        <h4>Studio</h4>
        <ul>
          <li>${s.hours}</li>
          <li><a href="${s.maps}" rel="noopener">Open in Google Maps</a></li>
          <li><a href="${s.source}" rel="noopener">Original site ↗</a></li>
          <li><a href="mailto:${s.email}?subject=Project%20brief">Email a brief</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-base">
      <span>© <span id="yr">2026</span> ${s.name} · ${s.city}, Tanzania</span>
      <span>Kiswahili &amp; English · ${s.hours}</span>
      <span>Design &amp; build · ${s.name}</span>
    </div>
  </div>
</footer>`;
}

function layout({ title, desc, active, body, pageClass = '', scripts = ['js/site.js'] }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f4f1ea">
<link rel="icon" href="assets/img/favicon.png" type="image/png">
<meta name="author" content="Altraware Technology">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Altraware Technology',
    description: 'Websites, mobile apps and business systems built in Dar es Salaam, Tanzania.',
    email: C.site.email,
    telephone: C.site.phone,
    address: { '@type': 'PostalAddress', addressLocality: 'Dar es Salaam', addressCountry: 'TZ' },
    areaServed: 'Tanzania',
    openingHours: 'Mo-Sa 08:00-18:00',
    sameAs: [C.site.source],
  })}</script>
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="preload" href="assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/plex-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/pages.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="page ${pageClass}">
<a class="skip-link" href="#main">Skip to content</a>
${navBar(active)}
<main id="main">
${body}
</main>
${footer()}
${scripts.map(s => `<script src="${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}

/* ── shared blocks ────────────────────────────────────────────────────── */

const eyebrow = (t) => `<p class="eyebrow">${t}</p>`;

function sectionHead(kicker, title, aside = '') {
  return `<div class="row-between rv">
    <div>${eyebrow(kicker)}<h2 class="display sec-title">${title}</h2></div>
    ${aside}
  </div>`;
}

function marquee() {
  const items = ['Websites', 'Apps', 'Business systems', 'Faida POS', 'CareTrack', 'ShuleDirect Pro', 'Dar es Salaam', 'Kiswahili & English'];
  const row = items.map(t => `<span>${t}</span>`).join('');
  return `<div class="marquee" aria-hidden="true"><div class="marquee-track">${row}${row}</div></div>`;
}

function pageHero({ kicker, title, lead, ctas = [] }) {
  return `
<header class="page-hero rv">
  <div class="wrap">
    ${eyebrow(kicker)}
    <h1 class="display">${title}</h1>
    <p class="lead mt-l">${lead}</p>
    ${ctas.length ? `<div class="row mt-l">${ctas.join('')}</div>` : ''}
  </div>
  <div class="page-hero-rule" aria-hidden="true"></div>
</header>`;
}

const ctaStart = '<a class="btn btn-solid" href="contact.html">Start a project ' + arrow + '</a>';
const ctaWhats = `<a class="btn btn-ghost" href="${C.site.whatsapp}" rel="noopener">WhatsApp us ${arrow}</a>`;

function contactBand() {
  const s = C.site;
  return `
<section class="on-night contact-band">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        ${eyebrow('Kazi pamoja · Work with us')}
        <h2 class="display mt-m">A good idea deserves<br>a <span class="serif">clear plan</span>.</h2>
        <p class="lead mt-m">Tell us what you need. We’ll discuss the scope, the next steps and a written quote together — in Kiswahili or English.</p>
        <div class="row mt-l">
          <a class="btn btn-acc" href="contact.html">Start a project ${arrow}</a>
          <a class="btn btn-ghost" href="${s.whatsapp}" rel="noopener">WhatsApp ${s.phone} ${arrow}</a>
        </div>
        <p class="small muted mt-m">Replies within one working day · ${s.hours}</p>
      </div>
      <div class="contact-facts rv">
        <div class="fact"><span class="eyebrow">01–05</span><b>Clear delivery phases</b><p class="small muted">Written scope, weekly demos, phase billing.</p></div>
        <div class="fact"><span class="eyebrow">SW / EN</span><b>Kiswahili &amp; English</b><p class="small muted">Every conversation, every document.</p></div>
        <div class="fact"><span class="eyebrow">From</span><b>TSh 350K</b><p class="small muted">Websites, apps and business systems.</p></div>
        <div class="fact"><span class="eyebrow">Where</span><b>${s.city}, Tanzania</b><p class="small muted">${s.coords} · ${s.hours}</p></div>
      </div>
    </div>
  </div>
</section>`;
}

/* ── home ─────────────────────────────────────────────────────────────── */

function homePage() {
  const s = C.site;
  const body = `
<section class="hero">
  <div class="wrap hero-inner">
    <div class="hero-copy rv">
      <p class="chip"><span class="dot"></span>${s.city} · ${s.coords} · Tanzania</p>
      <h1 class="display">your vision,<br><span class="serif">brought to life.</span></h1>
      <p class="lead mt-l">Websites, apps and business systems shaped around the people who use them. ${s.tagline}</p>
      <div class="row mt-l">${ctaStart}${ctaWhats}</div>
      <div class="hero-meta">${['Websites from TSh 350K', 'Apps from TSh 800K', 'Systems from TSh 1.2M'].map(t => `<span>${t}</span>`).join('')}</div>
    </div>
    <div class="hero-art rv" aria-hidden="true">
      <div class="hero-orb"></div>
      <div class="hero-mark"><img src="assets/img/altraware-mark.webp" alt="" width="512" height="512"></div>
      <div class="hero-plate hero-plate-a"><img src="assets/img/faida.webp" alt=""></div>
      <div class="hero-plate hero-plate-b"><img src="assets/img/caretrack.webp" alt=""></div>
    </div>
  </div>
  <a class="hero-door rv" href="firn.html">
    <span class="eyebrow">FIRN · Studio study 01</span>
    <span class="hero-door-line">Enter the snow system <span aria-hidden="true">↓</span></span>
  </a>
</section>
${marquee()}
<section class="band">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        ${eyebrow('01 / From idea to everyday')}
        <h2 class="display mt-m">Built around<br><span class="serif">real life.</span></h2>
      </div>
      <div class="rv">
        <p class="lead">Good software starts with understanding the work, the people and the places it needs to serve.</p>
        <div class="approach mt-l">
          ${C.approach.map(([n, t, d]) => `<div class="approach-row"><span class="card-num">${n}</span><div><h3 class="display">${t}</h3><p class="small muted">${d}</p></div></div>`).join('')}
        </div>
        <a class="link-arrow mt-m" href="process.html">Our approach</a>
      </div>
    </div>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    <div class="row-between rv">
      ${eyebrow('What we build · Tunachojenga')}
      <a class="link-arrow" href="services.html">All services</a>
    </div>
    <div class="grid cols-3 mt-l">
      ${C.services.map(sv => `
      <a class="card card--hover service-card rv" href="services.html#${sv.id}">
        <div class="fx-glow" aria-hidden="true"></div>
        <span class="card-num">${sv.n} · ${sv.timeline}</span>
        <h3 class="display">${sv.title}</h3>
        <p>${sv.kicker}</p>
        <span class="price">From ${sv.price}</span>
        <span class="shot service-shot"><img src="${sv.image}" alt="" loading="lazy" width="1600" height="1000"></span>
      </a>`).join('')}
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        ${eyebrow('02 / The details that matter')}
        <h2 class="display mt-m">Small details.<br><span class="serif">Real-world impact.</span></h2>
        <p class="lead mt-m">Technology should fit the way people work. Here are a few of the ideas we bring into the build.</p>
      </div>
      <div class="rv">
        ${C.pillars.map(([k, t, d]) => `
        <div class="pillar">
          <span class="card-num">${k}</span>
          <h3 class="display">${t}</h3>
          <p class="small muted">${d}</p>
        </div>`).join('')}
      </div>
    </div>
  </div>
</section>
<section class="band tight home-work">
  <div class="wrap">
    <div class="row-between rv">
      ${eyebrow('Kazi zetu · Selected work')}
      <a class="link-arrow" href="work.html">See all 11 projects</a>
    </div>
    <div class="home-carousel mt-l rv">
      ${C.projects.slice(0, 4).map((p, i) => `
      <article class="carousel-slide${i === 0 ? ' is-on' : ''}" data-slide="${i}" aria-hidden="${i === 0 ? 'false' : 'true'}">
        <a class="shot" href="${esc(p.url)}" target="_blank" rel="noopener">
          <img src="${p.img}" alt="${esc(p.alt)}" loading="${i === 0 ? 'eager' : 'lazy'}" width="1600" height="1000">
          <span class="shot-tag">Plate · stand-in</span>
        </a>
        <div class="carousel-cap">
          <div>
            <span class="card-num">${p.n} / ${p.cat} · ${p.year}</span>
            <h3 class="display">${p.title}</h3>
            <p class="small muted">${esc(p.client)}</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="${esc(p.url)}" target="_blank" rel="noopener">Visit live demo ${arrow}</a>
        </div>
      </article>`).join('')}
      <div class="carousel-ui">
        <div class="carousel-tabs" role="tablist" aria-label="Featured projects">
          ${C.projects.slice(0, 4).map((p, i) => `<button role="tab" type="button" data-tab="${i}" aria-selected="${i === 0 ? 'true' : 'false'}">${p.title}</button>`).join('')}
        </div>
        <span class="carousel-count"><b id="slideN">01</b> / 04</span>
      </div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        ${eyebrow('Sauti za wateja · Client voices')}
        <h2 class="display mt-m">In their <span class="serif">words</span>.</h2>
        <p class="lead mt-m">Three clients, three everyday problems — bookings, attendance, fees.</p>
      </div>
      <div class="rv">
        ${C.testimonials.map(t => `
        <blockquote class="card quote-card">
          <p class="quote-text">“${esc(t.quote)}”</p>
          <footer class="quote-who"><span class="avatar" aria-hidden="true">${t.initial}</span><span><b>${t.name}</b><br><span class="small muted">${t.role}</span></span></footer>
        </blockquote>`).join('')}
      </div>
    </div>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    <div class="row-between rv">${eyebrow('Our platforms · Faida POS / CareTrack')}<a class="link-arrow" href="platforms.html">Explore the platforms</a></div>
    <div class="grid cols-2 mt-l">
      ${C.platforms.map(pl => `
      <article class="card platform-teaser rv">
        <span class="shot"><img src="${pl.img}" alt="${esc(pl.alt)}" loading="lazy" width="1600" height="1000"><span class="shot-tag">Plate · stand-in</span></span>
        <div class="mt-m">
          <span class="card-num">${pl.kicker}</span>
          <h3 class="display mt-s">${pl.name}</h3>
          <p>${pl.lead}</p>
          <a class="link-arrow mt-s" href="platforms.html#${pl.id}">See how it works</a>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Altraware Technology — Websites, apps & business systems in Dar es Salaam',
    desc: 'Altraware Technology is a software studio in Dar es Salaam. Websites from TSh 350,000, apps from TSh 800,000 and business systems from TSh 1,200,000 — built in Tanzania, for how Tanzania really works.',
    active: 'index.html',
    body,
    pageClass: 'page-home',
  });
}

/* ── services ─────────────────────────────────────────────────────────── */

function servicesPage() {
  const body = `
${pageHero({
    kicker: 'What we build · Tunachojenga',
    title: 'Websites, apps.<br><span class="serif">And systems that work.</span>',
    lead: 'From high-impact business sites to platforms that run your entire operation. Prices are starting points; scope and timelines are agreed for each project.',
    ctas: ['<a class="btn btn-solid" href="#websites">Explore our services ↓</a>', '<a class="btn btn-ghost" href="pricing.html#estimator">Estimate project cost</a>'],
  })}
<section class="band tight">
  <div class="wrap">
    <nav class="anchor-tabs rv" aria-label="Services">
      ${C.services.map(sv => `<a href="#${sv.id}">${sv.n} · ${sv.title}</a>`).join('')}
    </nav>
  </div>
</section>
${C.services.map((sv, i) => `
<section class="band service" id="${sv.id}">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        <span class="card-num">${sv.n} · ${sv.timeline}</span>
        <h2 class="display mt-s">${sv.title}</h2>
        <p class="lead mt-m">${sv.blurb}</p>
        <p class="price-big mt-l">Starting from <b>${sv.price}</b></p>
        <div class="row mt-m">
          <a class="btn btn-solid" href="contact.html?package=${sv.id}">Start a ${sv.title.toLowerCase()} brief ${arrow}</a>
          <a class="btn btn-ghost" href="pricing.html#packages">See pricing</a>
        </div>
        <div class="includes mt-xl">
          <p class="eyebrow">What we can include</p>
          ${sv.includes.map(([label, sub, d]) => `
          <div class="include">
            <span class="include-dot" aria-hidden="true"></span>
            <div><span class="card-num">${label}</span><h3 class="display">${sub}</h3><p class="small muted">${d}</p></div>
          </div>`).join('')}
        </div>
      </div>
      <div class="service-media rv">
        <span class="shot"><img src="${sv.image}" alt="${esc(sv.alt)}" loading="lazy" width="1600" height="1000"><span class="shot-tag">Illustration · stand-in</span></span>
        <p class="plate-note mt-s">Stand-in illustration, not a client screenshot.</p>
      </div>
    </div>
  </div>
  <div class="wrap">${i < C.services.length - 1 ? '<hr class="rule svc-rule">' : ''}</div>
</section>`).join('')}
<section class="band tight stack-band on-night">
  <div class="wrap">
    <div class="rv">
      ${eyebrow('Craft · Modern engineering')}
      <h2 class="display mt-m">Built for the way<br><span class="serif">you work.</span></h2>
      <p class="lead mt-m">We choose dependable tools for each project, with attention to the devices, connections and payment methods your customers use.</p>
    </div>
    <div class="grid cols-3 mt-xl">
      ${C.stack.map(([name, d, meta]) => `
      <div class="card stack-card rv">
        <h3 class="display">${name}</h3>
        <p>${d}</p>
        <span class="stack-meta">${meta}</span>
      </div>`).join('')}
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Services — websites, apps and business systems · Altraware Technology',
    desc: 'Websites from TSh 350,000, apps from TSh 800,000 and business systems from TSh 1,200,000. Built in Dar es Salaam in Kiswahili and English.',
    active: 'services.html',
    body,
  });
}

/* ── work ─────────────────────────────────────────────────────────────── */

function workPage() {
  const body = `
${pageHero({
    kicker: 'Our work · Kazi zetu',
    title: 'Work made for<br><span class="serif">the people who use it.</span>',
    lead: 'A selection of websites, applications and systems built for different organisations and the people they serve. Explore each project for its story and selected features.',
  })}
<section class="band tight">
  <div class="wrap">
    ${sectionHead('The portfolio', 'A closer look at our work.', '<a class="link-arrow" href="pricing.html">Start a project</a>')}
    <div class="row-between rv mt-l">
      <div class="filters" role="group" aria-label="Filter projects by category">
        ${C.categories.map((c, i) => `<button type="button" class="filter${i === 0 ? ' is-on' : ''}" data-cat="${esc(c)}" aria-pressed="${i === 0}">${c}</button>`).join('')}
      </div>
      <p class="small muted">Showing <b id="workCount">${C.projects.length}</b> projects</p>
    </div>
    <div class="grid cols-2 work-grid mt-l" id="workGrid">
      ${C.projects.map(p => `
      <article class="card card--hover work-card rv" data-cat="${esc(p.cat)}">
        <div class="fx-glow" aria-hidden="true"></div>
        <a class="shot" href="${esc(p.url)}" target="_blank" rel="noopener">
          <img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" width="1600" height="1000">
          <span class="shot-tag">Plate · stand-in</span>
        </a>
        <div class="work-body">
          <span class="card-num">${p.n} / ${p.cat} · ${p.year}</span>
          <h3 class="display mt-s">${p.title}</h3>
          <p class="small muted">${esc(p.client)}</p>
          <p class="mt-s">${esc(p.desc)}</p>
          <div class="tag-row">${p.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
          <a class="link-arrow mt-m" href="${esc(p.url)}" target="_blank" rel="noopener">Visit site ${arrow}</a>
        </div>
      </article>`).join('')}
    </div>
    <p class="small muted mt-l">Project images are stand-in plates for this build; each card links to the live project.</p>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('Who we serve · Tunawahudumia')}<h2 class="display mt-m">Sectors we <span class="serif">serve</span>.</h2>
      <p class="lead mt-m">Small and medium businesses, schools, clinics, care centres, NGOs and contractors in Tanzania — with growing work for clients elsewhere in East Africa and internationally.</p></div>
      <div class="rv">
        ${C.sectors.map(([t, d]) => `<div class="card sector"><h3 class="display">${t}</h3><p class="small muted">${d}</p></div>`).join('')}
      </div>
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Work — selected projects · Altraware Technology',
    desc: 'Eleven websites, apps and business systems built by Altraware Technology in Dar es Salaam — Faida POS, CareTrack, ShuleAltra Pro, UAUT Connect and more.',
    active: 'work.html',
    body,
  });
}

/* ── platforms ────────────────────────────────────────────────────────── */

function platformsPage() {
  const body = `
${pageHero({
    kicker: '01 / Platforms built for real work',
    title: 'Good tools make<br><span class="serif">room for more.</span>',
    lead: 'From a busy shop counter to a care centre, our platforms help people spend less time on paperwork and more time on what matters.',
    ctas: ['<a class="btn btn-solid" href="#faida">Explore the platforms ↓</a>', '<a class="btn btn-ghost" href="contact.html?package=caretrack">Ask about a rollout</a>'],
  })}
<section class="band tight">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('The collection / 02')}<h2 class="display mt-m">Made to be<br><span class="serif">useful.</span></h2></div>
      <p class="lead rv">Two different places of work. One shared idea: technology should make the everyday simpler.</p>
    </div>
  </div>
</section>
${C.platforms.map((pl, i) => `
<section class="band platform" id="${pl.id}">
  <div class="wrap">
    <div class="split platform-split${i % 2 ? ' flip' : ''}">
      <div class="rv">
        <span class="card-num">${pl.kicker}</span>
        <h2 class="display mt-s">${pl.name}</h2>
        <p class="platform-lead mt-s">${pl.lead}</p>
        <p class="lead mt-m">${pl.blurb}</p>
        <ul class="check-list mt-m">${pl.points.map(p => `<li>${p}</li>`).join('')}</ul>
        <div class="row mt-l">
          <a class="btn btn-solid" href="${esc(pl.primary[1])}"${pl.primary[1].startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${pl.primary[0]} ${arrow}</a>
          <a class="btn btn-ghost" href="${esc(pl.secondary[1])}"${pl.secondary[1].startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${pl.secondary[0]}</a>
        </div>
        <p class="small muted mt-s">${pl.note}</p>
      </div>
      <div class="rv">
        <span class="shot"><img src="${pl.img}" alt="${esc(pl.alt)}" loading="lazy" width="1600" height="1000"><span class="shot-tag">Plate · stand-in</span></span>
        <p class="plate-note mt-s">Stand-in illustration, not a client screenshot.</p>
      </div>
    </div>
  </div>
</section>`).join('')}
<section class="band tight on-night">
  <div class="wrap">
    <div class="rv">
      ${eyebrow('Built with purpose')}
      <h2 class="display mt-m">Useful where it <span class="serif">matters</span>.</h2>
      <p class="lead mt-m">Every team works differently. We discuss the right setup and support for your organisation.</p>
    </div>
    <div class="grid cols-3 mt-xl">
      <div class="card rv"><h3 class="display">Made for people</h3><p>Interfaces designed for the devices and routines your team uses.</p></div>
      <div class="card rv"><h3 class="display">Connectivity in mind</h3><p>We consider network conditions when discussing how a system will work.</p></div>
      <div class="card rv"><h3 class="display">Care with information</h3><p>We discuss access and data needs as part of each implementation.</p></div>
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Platforms — Faida POS and CareTrack · Altraware Technology',
    desc: 'Faida POS keeps sales and stock together for shops; CareTrack gives care centres attendance, daily records and guardian communication.',
    active: 'platforms.html',
    body,
  });
}

/* ── pricing ──────────────────────────────────────────────────────────── */

function pricingPage() {
  const body = `
${pageHero({
    kicker: 'Transparent pricing',
    title: 'Tell us your vision.<br><span class="serif">We’ll cost it honestly.</span>',
    lead: 'Fixed packages, written quotes and honest estimates. Support is priced separately.',
    ctas: ['<a class="btn btn-solid" href="#packages">Explore packages ↓</a>', '<a class="btn btn-ghost" href="#estimator">Build an estimate</a>'],
  })}
<section class="band tight" id="packages">
  <div class="wrap">
    ${sectionHead('Clear packages for every stage', 'Pick a starting point.', '<span class="small muted">Prices in TSh · VAT 18% added on top</span>')}
    <div class="grid cols-3 mt-l">
      ${C.packages.map(p => `
      <article class="card package rv${p.popular ? ' is-popular' : ''}">
        ${p.popular ? '<span class="popular-tag">Most popular</span>' : ''}
        <span class="card-num">${p.audience}</span>
        <h3 class="display mt-s">${p.name}</h3>
        <p class="small mt-s">${p.desc}</p>
        <p class="package-price">${p.from ? 'From ' : ''}<b>${p.price}</b></p>
        <p class="small muted">${p.cadence}</p>
        <ul class="check-list mt-m">${p.includes.map(i => `<li>${i}</li>`).join('')}</ul>
        <a class="btn ${p.popular ? 'btn-acc' : 'btn-ghost'}" href="contact.html?package=${p.id}">${p.cta} ${arrow}</a>
      </article>`).join('')}
    </div>
    <div class="row mt-l package-notes rv">${C.packageNotes.map(n => `<span class="chip"><span class="dot"></span>${n}</span>`).join('')}</div>
    <p class="small muted mt-m">Delivery estimates depend on the agreed scope. Hosting renewals, payment-provider fees and ongoing support are confirmed in your quote.</p>
  </div>
</section>
<section class="band tight" id="estimator">
  <div class="wrap">
    <div class="split">
      <div class="rv">
        ${eyebrow('Instant estimator · TZS')}
        <h2 class="display mt-m">Build your own<br><span class="serif">estimate.</span></h2>
        <p class="lead mt-m">Choose a starting point and optional features. The range is indicative, not a quote; tax and ongoing support depend on your agreement.</p>
        <div class="calc-steps mt-l">
          <fieldset class="calc-set">
            <legend class="eyebrow">1 · What do you need?</legend>
            ${C.estimatorBase.map((b, i) => `<label class="opt"><input type="radio" name="base" value="${b.id}"${i === 0 ? ' checked' : ''}><span><b>${b.name}</b><small>from ${money(b.base)}</small></span></label>`).join('')}
          </fieldset>
          <fieldset class="calc-set">
            <legend class="eyebrow">2 · Select features</legend>
            ${C.estimatorAddons.map(([id, label, price]) => `<label class="opt"><input type="checkbox" name="addon" value="${id}" data-price="${price}"><span><b>${label}</b><small>+ ${money(price)}</small></span></label>`).join('')}
          </fieldset>
          <fieldset class="calc-set">
            <legend class="eyebrow">3 · Project options</legend>
            <label class="opt"><input type="checkbox" name="vat" id="calcVat"><span><b>Include VAT (18%)</b><small>added on top</small></span></label>
          </fieldset>
        </div>
      </div>
      <aside class="calc-out rv" aria-live="polite">
        <p class="eyebrow">Estimated investment range</p>
        <p class="calc-range" id="calcRange">TSh 350,000 – TSh 413,000</p>
        <p class="small muted" id="calcTime">~1–2 weeks · indicative timeline</p>
        <dl class="calc-lines">
          <div><dt>Base</dt><dd id="calcBase">TSh 350,000</dd></div>
          <div><dt>Features (<span id="calcCount">0</span>)</dt><dd id="calcAddons">TSh 0</dd></div>
          <div><dt>Subtotal</dt><dd id="calcSub">TSh 350,000</dd></div>
          <div><dt>Scope flexibility buffer</dt><dd id="calcBuf">TSh 63,000</dd></div>
          <div class="tot"><dt>Upper bound total</dt><dd id="calcTop">TSh 413,000</dd></div>
          <div><dt>VAT (18%)</dt><dd id="calcVatOut">not included</dd></div>
        </dl>
        <p class="small muted mt-s">The buffer is the same 18% scope-flexibility allowance the studio’s own estimator shows. Estimates are indicative — every real quote is fixed &amp; written.</p>
        <a class="btn btn-solid mt-m" id="calcCta" href="contact.html?package=website">Use this estimate in your brief ${arrow}</a>
      </aside>
    </div>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    ${sectionHead('Maintenance & support plans — after launch', 'Support that stays.', '<a class="link-arrow" href="#faq">Read the FAQ</a>')}
    <div class="grid cols-3 mt-l">
      ${C.support.map(sp => `
      <article class="card package rv${sp.popular ? ' is-popular' : ''}">
        ${sp.popular ? '<span class="popular-tag">Popular</span>' : ''}
        <h3 class="display">${sp.name}</h3>
        <p class="package-price mt-s"><b>${sp.price}</b></p>
        <ul class="check-list mt-m">${sp.points.map(p => `<li>${p}</li>`).join('')}</ul>
        <a class="btn btn-ghost" href="contact.html?package=${sp.id}">${sp.cta} ${arrow}</a>
      </article>`).join('')}
    </div>
    <div class="card careful mt-xl rv">
      <div><span class="card-num">Payment</span><h3 class="display mt-s">50% to start · 50% on launch</h3><p class="small muted">Payment milestones are agreed in writing for each project and may vary with the scope.</p></div>
      <a class="btn btn-ghost" href="contact.html">Talk numbers ${arrow}</a>
    </div>
  </div>
</section>
<section class="band tight" id="faq">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('FAQ')}<h2 class="display mt-m">Honest answers,<br><span class="serif">no jargon.</span></h2>
      <p class="small muted mt-m" style="max-width:32ch">Privacy promise: your data is yours. Encrypted storage, role-based access, written data agreements.</p></div>
      <div class="faq rv">
        ${C.faq.map((f, i) => `
        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary><span>${esc(f.q)}</span><span class="faq-plus" aria-hidden="true"></span></summary>
          <p class="small">${esc(f.a)}</p>
        </details>`).join('')}
      </div>
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Pricing and estimator · Altraware Technology',
    desc: 'Web Starter TSh 350,000 · Growth Business TSh 550,000 · Pro Portal from TSh 750,000. Support from TSh 99K/mo. Build an indicative estimate.',
    active: 'pricing.html',
    body,
  });
}

/* ── process ──────────────────────────────────────────────────────────── */

function processPage() {
  const body = `
${pageHero({
    kicker: 'How we work · Njia yetu',
    title: 'No surprises.<br><span class="serif">Just a clear path.</span>',
    lead: 'Every project follows five written phases. You approve each step before we bill the next.',
    ctas: ['<a class="btn btn-solid" href="#the-journey">Explore the five phases ↓</a>'],
  })}
<section class="band tight" id="the-journey">
  <div class="wrap">
    <div class="row-between rv">${eyebrow('The roadmap · Njia yetu')}<span class="small muted">01 — 05 · From idea to launch</span></div>
    <h2 class="display rv">Five phases.<br><span class="serif">One shared direction.</span></h2>
    <p class="lead mt-m rv">From an idea to something real: here is what happens at each step, from the first conversation to support after launch. Timelines vary with the project and the agreed scope.</p>
    <div class="phases mt-xl" id="phases">
      <div class="phase-rail" aria-hidden="true"><span class="phase-progress" id="phaseProgress"></span></div>
      ${C.phases.map((ph, i) => `
      <article class="phase" data-phase="${i}">
        <div class="phase-head">
          <span class="phase-num">${ph.n}</span>
          <div>
            <span class="eyebrow">${ph.when}</span>
            <h3 class="display">${ph.name}</h3>
          </div>
        </div>
        <div class="phase-body">
          <p class="phase-lead">${ph.lead}</p>
          <p class="small muted">${ph.desc}</p>
          <div class="deliverables">
            <span class="eyebrow">Deliverables</span>
            <div class="row">${ph.deliverables.map(d => `<span class="chip"><span class="dot"></span>${d}</span>`).join('')}</div>
          </div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>
<section class="band on-night">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('From idea to impact / 02')}<h2 class="display mt-m">A good idea.<br>A clear plan.<br><span class="serif">A better outcome.</span></h2></div>
      <div class="rv">
        <p class="lead">Every phase has a purpose, a set of deliverables and a moment for you to review what comes next.</p>
        <div class="grid mt-l">
          ${C.commitments.map(([n, t, d]) => `<div class="card commit"><span class="card-num">${n}</span><h3 class="display">${t}</h3><p class="small muted">${d}</p></div>`).join('')}
        </div>
      </div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('Your next chapter · 01 / 05')}<h2 class="display mt-m">Ready to walk<br>the path <span class="serif">with us?</span></h2></div>
      <div class="rv">
        <p class="lead">Phase one costs you a conversation. Everything after that is written down.</p>
        <div class="row mt-l"><a class="btn btn-solid" href="contact.html">Begin phase 01 — Discovery ${arrow}</a><a class="btn btn-ghost" href="pricing.html">See pricing</a></div>
        <div class="row mt-m small muted"><span>${C.site.hours}</span><span>·</span><span>Replies within one working day</span></div>
      </div>
    </div>
  </div>
</section>
${contactBand()}`;
  return layout({
    title: 'Process — five written phases · Altraware Technology',
    desc: 'Discovery & scope, UI/UX prototyping, agile engineering, launch & training, then care & support — five phases with deliverables at every step.',
    active: 'process.html',
    body,
  });
}

/* ── contact ──────────────────────────────────────────────────────────── */

function contactPage() {
  const s = C.site;
  const body = `
${pageHero({
    kicker: 'Start a project · Anzisha mradi',
    title: 'Tell us your vision.<br><span class="serif">We’ll cost it honestly.</span>',
    lead: 'Prepare your brief in four simple steps, then send it on WhatsApp. We aim to reply within one business day, in English or Kiswahili.',
  })}
<section class="band tight">
  <div class="wrap">
    <div class="contact-split">
      <div class="contact-direct rv">
        <p class="eyebrow">Get in touch · Wasiliana</p>
        <a class="contact-line" href="mailto:${s.email}"><span class="eyebrow">Email</span><b>${s.email}</b></a>
        <a class="contact-line" href="${s.phoneHref}"><span class="eyebrow">Phone</span><b>${s.phone}</b></a>
        <a class="contact-line" href="${s.phone2Href}"><span class="eyebrow">Second line</span><b>${s.phone2}</b></a>
        <a class="contact-line" href="${s.whatsapp}" rel="noopener"><span class="eyebrow">WhatsApp</span><b>Chat on WhatsApp now ${arrow}</b></a>
        <div class="contact-line"><span class="eyebrow">Studio</span><b>${s.city}, Tanzania</b><span class="small muted">${s.coords} · ${s.hours}</span></div>
        <div class="row mt-m"><a class="btn btn-ghost btn-sm" href="${s.maps}" rel="noopener">Open in Google Maps ${arrow}</a></div>
      </div>
      <form class="brief rv" id="brief" novalidate>
        <div class="brief-head">
          <span class="eyebrow">Your project brief · Hatua <span id="stepN">1</span> / 4</span>
          <div class="brief-progress" aria-hidden="true"><span id="briefBar"></span></div>
        </div>
        <ol class="brief-steps" aria-hidden="true">
          <li class="is-on" data-step="0">1 · About you</li>
          <li data-step="1">2 · The project</li>
          <li data-step="2">3 · Budget &amp; time</li>
          <li data-step="3">4 · Review &amp; send</li>
        </ol>
        <fieldset class="brief-panel is-on" data-panel="0">
          <legend class="display">About you</legend>
          <p class="small muted mt-s">Enter your contact information so we can get back to you. Fields marked * are required.</p>
          <div class="field-2">
            <label class="field"><span>Your name · Jina lako *</span><input id="fName" name="name" autocomplete="name" required></label>
            <label class="field"><span>Phone (WhatsApp) · Namba ya simu *</span><input id="fPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+255 7…" required></label>
          </div>
          <div class="field-2">
            <label class="field"><span>Email · Barua pepe</span><input id="fEmail" name="email" type="email" autocomplete="email" inputmode="email"></label>
            <label class="field"><span>Company / Org · Kampuni au taasisi</span><input id="fOrg" name="org" autocomplete="organization"></label>
          </div>
        </fieldset>
        <fieldset class="brief-panel" data-panel="1">
          <legend class="display">The project</legend>
          <p class="small muted mt-s">What do you need built? Choose the closest fit — we will agree the details together.</p>
          <div class="field-2">
            <label class="field"><span>Project type</span>
              <select id="fType" name="type">
                <option>Website</option><option>Web / Mobile app</option><option>Business system</option><option>Faida POS / CareTrack</option><option>Support plan</option><option>Something else</option>
              </select>
            </label>
            <label class="field"><span>Package interest</span>
              <select id="fPackage" name="package">
                <option value="">Not sure yet</option><option>Web Starter</option><option>Growth Business</option><option>Pro Portal</option><option>Essential Support</option><option>Growth Support</option><option>Partner SLA</option>
              </select>
            </label>
          </div>
          <label class="field"><span>Tell us about it</span><textarea id="fAbout" name="about" rows="4" placeholder="What should it do? Who will use it?"></textarea></label>
          <label class="check"><input type="checkbox" id="fBilingual"><span>I would like the project in Kiswahili and English</span></label>
        </fieldset>
        <fieldset class="brief-panel" data-panel="2">
          <legend class="display">Budget &amp; time</legend>
          <p class="small muted mt-s">A range is enough — it helps us recommend an honest scope.</p>
          <div class="field-2">
            <label class="field"><span>Budget range</span>
              <select id="fBudget" name="budget">
                <option>Not sure yet</option><option>Under TSh 500,000</option><option>TSh 500,000 – 1,200,000</option><option>TSh 1,200,000 – 3,000,000</option><option>Over TSh 3,000,000</option>
              </select>
            </label>
            <label class="field"><span>Preferred timeline</span>
              <select id="fWhen" name="when">
                <option>As soon as possible</option><option>Within a month</option><option>1–3 months</option><option>Just exploring</option>
              </select>
            </label>
          </div>
          <div class="field">
            <span style="font-family:var(--mono);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)">Optional features</span>
            <div class="addon-row">
              ${C.estimatorAddons.map(([id, label]) => `<label class="check"><input type="checkbox" name="addon" value="${label}"><span>${label}</span></label>`).join('')}
            </div>
          </div>
        </fieldset>
        <fieldset class="brief-panel" data-panel="3">
          <legend class="display">Review &amp; send</legend>
          <p class="small muted mt-s">Check the message below, then continue in WhatsApp.</p>
          <pre class="brief-review" id="briefReview"></pre>
          <p class="small muted">Privacy &amp; data promise: your brief stays on this page until you choose to open WhatsApp. Review the message before sending and avoid including passwords or other sensitive information.</p>
          <a class="btn btn-acc" id="briefSend" href="${s.whatsapp}" target="_blank" rel="noopener">Send on WhatsApp ${arrow}</a>
        </fieldset>
        <div class="brief-nav">
          <button type="button" class="btn btn-ghost btn-sm" id="briefBack" disabled>← Back</button>
          <button type="button" class="btn btn-solid btn-sm" id="briefNext">Continue</button>
        </div>
        <p class="small muted" id="briefHint">Step 1 of 4 · name and WhatsApp number are required.</p>
      </form>
    </div>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    <div class="split">
      <div class="rv">${eyebrow('From brief to conversation')}<h2 class="display mt-m">What happens<br><span class="serif">next?</span></h2></div>
      <div class="rv">
        ${[['01', 'Prepare your brief', 'Tell us what you need, your budget and your preferred timeline.'], ['02', 'Send it on WhatsApp', 'Review the prepared message and tap send in WhatsApp.'], ['03', 'Let’s talk it through', 'Our team will discuss your idea and the right next step with you.']].map(([n, t, d]) => `<div class="approach-row"><span class="card-num">${n}</span><div><h3 class="display">${t}</h3><p class="small muted">${d}</p></div></div>`).join('')}
      </div>
    </div>
  </div>
</section>
<section class="band tight">
  <div class="wrap">
    <div class="card talk-card rv">
      <div>
        ${eyebrow('Ushauri wa bure · Free advice')}
        <h3 class="display mt-s">Need something custom?</h3>
        <p class="small mt-s">Wasiliana na wahandisi wetu Clemence &amp; David kwa ushauri wa bure wa kiufundi. Engineering line: <a href="tel:+255760224853">${s.engineeringPhone}</a>.</p>
      </div>
      <a class="btn btn-ghost" href="${s.whatsappEngineering}" rel="noopener">Ongea nasi WhatsApp ${arrow}</a>
    </div>
  </div>
</section>`;
  return layout({
    title: 'Contact — start a project · Altraware Technology',
    desc: 'Email altrawaretechnology@gmail.com, call +255 792 867 427 or send a prepared brief on WhatsApp. Dar es Salaam, Mon–Sat 8:00–18:00 EAT.',
    active: 'contact.html',
    body,
  });
}

/* ── build ────────────────────────────────────────────────────────────── */

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

// The FIRN hero keeps its exact build rules: every asset it references is verified against
// assets.json (original bytes, or the stand-in bytes recorded when the host was unreachable).
const assets = JSON.parse(await readFile(join(ROOT, 'assets.json'), 'utf8'));
for (const asset of assets) {
  assert.match(asset.file, /^assets\/[a-z0-9/._-]+$/);
  const data = await readFile(join(ROOT, asset.file)).catch(() => null);
  assert.ok(data && data.length > 0, 'Missing asset — run npm run assets or npm run plates: ' + asset.file);
  const sha = createHash('sha256').update(data).digest('hex');
  const original = data.length === asset.bytes && sha === asset.sha256;
  const standin = asset.standin && data.length === asset.standin.bytes && sha === asset.standin.sha256;
  assert.ok(original || standin, 'Asset does not match assets.json (re-run npm run assets or npm run plates): ' + asset.file);
  if (!original) console.warn('stand-in asset in use: ' + asset.file);
}

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });

const pages = {
  'index.html': homePage(),
  'services.html': servicesPage(),
  'work.html': workPage(),
  'platforms.html': platformsPage(),
  'pricing.html': pricingPage(),
  'process.html': processPage(),
  'contact.html': contactPage(),
};
for (const [file, html] of Object.entries(pages)) await writeFile(join(DIST, file), html);
console.log('pages: ' + Object.keys(pages).join(', '));

// FIRN hero: copied through byte-for-byte; it is a separate full-screen experience.
const firn = await readFile(join(ROOT, 'index.html'), 'utf8');
await writeFile(join(DIST, 'firn.html'), firn);

// serve the site files and the FIRN files from one tree
for (const f of ['app.js', 'css/base.css', 'css/pages.css', 'js/site.js',
  'OFL-anybody.txt', 'OFL-bricolagegrotesque.txt', 'OFL-instrumentsans.txt']) {
  const dest = join(DIST, f);
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(join(ROOT, f), dest);
}
for (const dir of ['assets']) {
  for (const f of await walk(join(ROOT, dir))) {
    const dest = join(DIST, relative(ROOT, f));
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(f, dest);
  }
}

const bytes = (await walk(DIST)).length;
console.log(`Built ${bytes} files in dist/ — open dist/index.html or serve the folder.`);
