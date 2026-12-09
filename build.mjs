import { mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

// Copies index.html, app.js, the font licences and every asset into dist/.
// Assets are verified against assets.json (original reference bytes, the stand-in bytes
// recorded when the host was unreachable, or the generated plate recorded in the same
// file), so a half-written file fails the build.
const assets = JSON.parse(await readFile(new URL('./assets.json', import.meta.url), 'utf8'));
for (const asset of assets) {
  assert.match(asset.file, /^assets\/[a-z0-9/._-]+$/);
  const data = await readFile(new URL(asset.file, import.meta.url)).catch(() => null);
  assert.ok(data && data.length > 0, 'Missing asset — run npm run assets or npm run plates: ' + asset.file);
  const sha = createHash('sha256').update(data).digest('hex');
  const original = data.length === asset.bytes && sha === asset.sha256;
  const standin = asset.standin && data.length === asset.standin.bytes && sha === asset.standin.sha256;
  const generated = asset.generated && data.length === asset.generated.bytes && sha === asset.generated.sha256;
  assert.ok(original || standin || generated, 'Asset does not match assets.json (re-run npm run assets or npm run plates): ' + asset.file);
  if (generated) console.log('generated plate in use: ' + asset.file);
  else if (!original) console.warn('stand-in asset in use: ' + asset.file);
}

await rm(new URL('dist/', import.meta.url), { recursive: true, force: true });
// Site furniture: icons, the share card, the manifest and the crawler files.
const site = ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og.jpg', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml'];
for (const file of ['index.html', 'app.js', 'OFL-anybody.txt', 'OFL-bricolagegrotesque.txt', 'OFL-instrumentsans.txt', ...site]) {
  const destination = new URL('dist/' + file, import.meta.url);
  await mkdir(dirname(fileURLToPath(destination)), { recursive: true });
  await copyFile(new URL(file, import.meta.url), destination);
}

// Media gets a content hash in its filename. /assets/ is served immutable for a year, so a
// stable URL for mutable bytes means a returning visitor keeps the old picture forever
// (this happened: new plates, a year-old browser cache, a green vector man on a 2026 page).
// A hash in the name makes every change a new URL; the old one can be cached and forgotten.
const fingerprints = new Map();
for (const asset of assets) {
  const data = await readFile(new URL(asset.file, import.meta.url));
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 8);
  const hashed = asset.file.replace(/(\.[a-z0-9]+)$/, '.' + hash + '$1');
  const destination = new URL('dist/' + hashed, import.meta.url);
  await mkdir(dirname(fileURLToPath(destination)), { recursive: true });
  await writeFile(destination, data);
  fingerprints.set(asset.file, hashed);
}

// Open Graph consumers (WhatsApp, Facebook) want an absolute image URL. Keep the source
// relative so the repo is host-agnostic, and inject the real one at build time.
const siteUrl = (process.env.SITE_URL || 'https://hexera.vercel.app').replace(/\/$/, '');
const indexPath = fileURLToPath(new URL('dist/index.html', import.meta.url));
let html = await readFile(indexPath, 'utf8');

const absolutise = (prop, path) => {
  html = html.replace(new RegExp(`(<meta (?:property|name)="${prop}" content=")${path}(")`), `$1${siteUrl}/${path}$2`);
};
absolutise('og:image', 'og.jpg');   // the share card keeps its stable name: crawlers expect /og.jpg
html = html.replace('</head>', `<link rel="canonical" href="${siteUrl}/">\n</head>`);

// Rewrite every reference to hashed media in index.html and app.js (string literals in LOOKS).
// Longest path first, so a.webp is never replaced inside m-a.webp.
for (const file of [indexPath, fileURLToPath(new URL('dist/app.js', import.meta.url))]) {
  let text = file === indexPath ? html : await readFile(file, 'utf8');
  for (const source of [...fingerprints.keys()].sort((a, b) => b.length - a.length)) {
    text = text.split(source).join(fingerprints.get(source));
  }
  await writeFile(file, text);
}

console.log('Built HEXERA in dist (' + siteUrl + ')');
