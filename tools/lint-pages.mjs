// Post-build checks for the Altraware pages, no browser needed.
//   node tools/lint-pages.mjs
// Catches: broken internal links/assets, duplicate ids, unlabelled controls, headings that
// skip a level, unbalanced tags, external asset hosts, and copy that must not drift from
// content/site.mjs (the recorded source of every fact).
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PAGES = ['index.html', 'services.html', 'work.html', 'platforms.html', 'pricing.html', 'process.html', 'contact.html'];
const problems = [];
const notes = [];

const exists = async (p) => { try { await stat(p); return true; } catch { return false; } };
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ');

for (const page of PAGES) {
  const file = join(DIST, page);
  const html = await readFile(file, 'utf8');
  const body = html.slice(html.indexOf('<body'), html.lastIndexOf('</html>'));

  // links and assets resolve
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(mailto:|tel:|data:|#|javascript:)/.test(href)) continue;
    if (/^https?:\/\//.test(href)) continue;
    const target = href.split('#')[0].split('?')[0];
    if (!target) continue;
    if (!await exists(join(DIST, target))) problems.push(`${page}: broken link → ${href}`);
  }
  // no external stylesheet/font/media hosts
  for (const [, url] of html.matchAll(/<(?:link|script|img)[^>]+(?:href|src)="(https?:\/\/[^"]+)"/g)) {
    problems.push(`${page}: external asset ${url}`);
  }
  // ids unique
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) problems.push(`${page}: duplicate ids ${[...new Set(dupes)].join(', ')}`);
  // every anchor target exists in-page
  for (const [, frag] of html.matchAll(/href="#([^"]+)"/g)) {
    if (!ids.includes(frag)) problems.push(`${page}: dead in-page anchor #${frag}`);
  }
  // one h1, no skipped heading levels
  const levels = [...html.matchAll(/<h([1-3])[ >]/g)].map(m => Number(m[1]));
  if (levels.filter(l => l === 1).length !== 1) problems.push(`${page}: expected exactly one h1, found ${levels.filter(l => l === 1).length}`);
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) problems.push(`${page}: heading jumps h${levels[i - 1]} → h${levels[i]} near #${i}`);
  }
  // inputs have a label, aria-label or preceding span inside label
  for (const [tag] of html.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)) {
    if (!/id="[^"]+"/.test(tag)) continue;
    const id = tag.match(/id="([^"]+)"/)[1];
    const labelled = html.includes(`for="${id}"`) || html.includes(`aria-label`) && tag.includes('aria-label');
    if (!labelled) {
      // labels wrap the control in this build; check the control sits inside a label
      const at = html.indexOf(tag);
      const before = html.lastIndexOf('<label', at);
      const close = html.indexOf('</label>', at);
      if (before === -1 || close === -1 || before < html.lastIndexOf('</label>', at)) problems.push(`${page}: control #${id} has no label`);
    }
  }
  // buttons without text or aria-label
  for (const [, attrs, inner] of html.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)) {
    if (!text(inner).trim() && !/aria-label="[^"]+"/.test(attrs)) problems.push(`${page}: unnamed button ${attrs.slice(0, 60)}`);
  }
  // tags balanced for div/section/article (cheap guard against template slips)
  for (const tag of ['div', 'section', 'article', 'form', 'fieldset']) {
    const open = (body.match(new RegExp(`<${tag}[\\s>]`, 'g')) || []).length;
    const close = (body.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (open !== close) problems.push(`${page}: unbalanced <${tag}> open ${open} close ${close}`);
  }
  // no stray template output
  if (/undefined|\[object Object\]|NaN/.test(body)) problems.push(`${page}: undefined/NaN in markup`);
  notes.push(`${page.padEnd(16)} ${String(text(html).split(' ').filter(Boolean).length).padStart(5)} words`);
}

// copy must not drift from the content module
const site = await readFile(join(ROOT, 'content/site.mjs'), 'utf8');
const contactHtml = await readFile(join(DIST, 'contact.html'), 'utf8');
for (const fact of ['altrawaretechnology@gmail.com', '+255 792 867 427', '+255 790 942 616', 'Mon–Sat · 8:00–18:00 EAT']) {
  if (!contactHtml.includes(fact)) problems.push(`contact.html: missing recorded fact “${fact}”`);
}
const pricing = await readFile(join(DIST, 'pricing.html'), 'utf8');
for (const fact of ['TSh 350,000', 'TSh 550,000', 'TSh 750,000', 'TSh 99K/mo', 'TSh 249K/mo']) {
  if (!pricing.includes(fact)) problems.push(`pricing.html: missing recorded price “${fact}”`);
}
if (!site.includes('TSh 1,200,000')) problems.push('content/site.mjs: system price drifted');

console.log(notes.join('\n'));
if (problems.length) { console.error('\nFAIL\n' + problems.join('\n')); process.exit(1); }
console.log('\nAll page checks passed.');
