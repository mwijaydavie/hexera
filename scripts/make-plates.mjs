// Service-plate artwork for the Altraware site. Flat vector stands-ins, generated here
// so nothing is hotlinked. Regenerate with:  node scripts/make-plates.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/img');
mkdirSync(OUT, { recursive: true });
const clamp = (lo, v, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a, b, x) => { const t = clamp(0, (x - a) / (b - a), 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const hash2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
const fbm = (x, y, o = 4) => { let a = .5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= .5; } return s; };

class Plate {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Float32Array(w * h * 4); }
  fill(fn) {
    const { w, h, d } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = fn(x + .5, y + .5), i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] ?? 1;
    }
  }
  over(sdf, shade, aa = 1.1) {
    const { w, h, d } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dist = sdf(x + .5, y + .5);
      if (dist > aa * 2.2) continue;
      const cov = 1 - smooth(-aa, aa, dist);
      if (cov <= .002) continue;
      const col = shade(x + .5, y + .5, dist);
      const sa = (col[3] ?? 1) * cov, i = (y * w + x) * 4, da = d[i + 3], oa = sa + da * (1 - sa);
      if (oa <= 0) continue;
      d[i] = (col[0] * sa + d[i] * da * (1 - sa)) / oa;
      d[i + 1] = (col[1] * sa + d[i + 1] * da * (1 - sa)) / oa;
      d[i + 2] = (col[2] * sa + d[i + 2] * da * (1 - sa)) / oa;
      d[i + 3] = oa;
    }
  }
  save(file, q = 90) {
    const raw = resolve(OUT, '.p.rgba'), out = new Uint8Array(this.w * this.h * 4);
    for (let i = 0; i < this.d.length; i += 4) {
      const a = clamp(0, this.d[i + 3], 1);
      out[i] = Math.round(clamp(0, this.d[i], 1) * 255);
      out[i + 1] = Math.round(clamp(0, this.d[i + 1], 1) * 255);
      out[i + 2] = Math.round(clamp(0, this.d[i + 2], 1) * 255);
      out[i + 3] = Math.round(a * 255);
    }
    writeFileSync(raw, out);
    execFileSync('convert', ['-size', `${this.w}x${this.h}`, '-depth', '8', `rgba:${raw}`, '-quality', String(q), resolve(OUT, file)], { stdio: 'inherit' });
    rmSync(raw);
    console.log('wrote assets/img/' + file);
  }
}
const rbox = (cx, cy, hx, hy, r = 0) => (x, y) => {
  const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const VIOLET = [0x5b / 255, 0x2c / 255, 0xcc / 255];
const NIGHT = [0.07, 0.06, 0.10];
const PAPER = [0.957, 0.945, 0.918];

// ── websites: a browser frame over a blueprint grid ───────────────────────
function websites() {
  const W = 1600, H = 1000, P = new Plate(W, H);
  P.fill((x, y) => {
    let c = mix(NIGHT, [0.12, 0.10, 0.19], y / H);
    c = mix(c, VIOLET, Math.exp(-(((x - 1250) / 620) ** 2 + ((y - 120) / 460) ** 2)) * 0.40);
    const grid = (x % 64 < 1.2 || y % 64 < 1.2) ? 0.05 : 0;
    return [c[0] + grid, c[1] + grid, c[2] + grid + 0.01];
  });
  P.over(rbox(760, 520, 560, 360, 26), (x, y) => [...mix([0.99, 0.985, 0.97], [0.93, 0.92, 0.90], (y - 160) / 720), 1]);
  P.over(rbox(760, 226, 560, 38, 26), () => [0.10, 0.09, 0.13, 1]);
  for (let i = 0; i < 3; i++) P.over(rbox(236 + i * 26, 226, 6, 6, 3), () => [1, 1, 1, 0.4]);
  P.over(rbox(760, 300, 520, 8, 4), () => [0.82, 0.80, 0.77, 1]);
  // big hero type block, left-aligned on the window's 60px inner margin
  for (const [w, y, col] of [[196, 412, [0.10, 0.09, 0.13, 1]], [148, 474, [0.10, 0.09, 0.13, 1]], [172, 536, [...VIOLET, 1]]]) {
    P.over(rbox(260 + w, y, w, 26, 9), () => col);
  }
  P.over(rbox(316, 604, 56, 9, 4), () => [0.52, 0.50, 0.50, 1]);
  P.over(rbox(302, 628, 42, 9, 4), () => [0.72, 0.71, 0.70, 1]);
  P.over(rbox(318, 692, 58, 22, 11), () => [0.09, 0.08, 0.12, 1]);
  // right-hand media card
  P.over(rbox(1000, 460, 200, 150, 18), (x, y) => [...mix([0.30, 0.20, 0.55], [0.15, 0.13, 0.28], (y - 310) / 300), 1]);
  for (let i = 0; i < 3; i++) P.over(rbox(300 + i * 190, 810, 80, 26, 13), () => [0.86, 0.85, 0.84, 1]);
  return P;
}

// ── apps: phone with offline-first sync ───────────────────────────────────
function apps() {
  const W = 1600, H = 1000, P = new Plate(W, H);
  P.fill((x, y) => {
    let c = mix([0.93, 0.92, 0.90], [0.85, 0.84, 0.83], y / H);
    c = mix(c, [0.86, 0.85, 0.96], Math.exp(-(((x - 1180) / 520) ** 2 + ((y - 180) / 420) ** 2)) * 0.7);
    return c;
  });
  // phone body
  P.over(rbox(700, 520, 210, 400, 52), (x, y) => [...mix([0.07, 0.06, 0.10], [0.14, 0.12, 0.20], (y - 120) / 800), 1]);
  // screen
  P.over(rbox(700, 520, 186, 372, 40), (x, y) => [...mix([1, 0.997, 0.98], [0.95, 0.94, 0.93], (y - 150) / 740), 1]);
  P.over(rbox(700, 200, 58, 12, 6), () => [0.08, 0.07, 0.11, 1]); // notch
  // app header
  P.over(rbox(700, 290, 160, 46, 14), () => [...VIOLET, 1]);
  P.over(rbox(640, 288, 70, 8, 4), () => [1, 1, 1, 0.85]);
  P.over(rbox(690, 306, 46, 6, 3), () => [1, 1, 1, 0.45]);
  // list rows
  for (let i = 0; i < 5; i++) {
    P.over(rbox(700, 380 + i * 62, 160, 25, 12), () => [0.97, 0.96, 0.95, 1]);
    P.over(rbox(576, 380 + i * 62, 20, 20, 10), () => [...mix(VIOLET, [1, 1, 1], 0.35 + i * 0.1), 1]);
    P.over(rbox(676, 376 + i * 62, 56, 6, 3), () => [0.2, 0.19, 0.24, 0.75]);
    P.over(rbox(680, 392 + i * 62, 40, 5, 2.5), () => [0.2, 0.19, 0.24, 0.3]);
  }
  P.over(rbox(700, 780, 160, 30, 15), () => [0.10, 0.09, 0.14, 1]);
  // sync arcs, top-right
  for (let k = 1; k <= 3; k++) {
    P.over((x, y) => { const d = Math.hypot(x - 1120, y - 420); return Math.abs(d - 60 * k) - 3; }, (x, y) => { const a = Math.atan2(y - 420, x - 1120); return a > -1.9 && a < 0.9 ? [...VIOLET, 0.55 - k * 0.12] : [0, 0, 0, 0]; });
  }
  P.over(rbox(1120, 420, 18, 18, 9), () => [...VIOLET, 1]);
  // floating cards left
  P.over(rbox(340, 640, 150, 54, 16), (x, y) => [...mix([1, 1, 1], [0.93, 0.93, 0.92], (y - 590) / 100), 0.95]);
  P.over(rbox(300, 632, 60, 7, 3), () => [0.2, 0.19, 0.24, 0.7]);
  P.over(rbox(322, 650, 40, 6, 3), () => [...VIOLET, 0.9]);
  return P;
}

// ── systems: operations dashboard ────────────────────────────────────────
function systems() {
  const W = 1600, H = 1000, P = new Plate(W, H);
  P.fill((x, y) => {
    let c = mix([0.08, 0.07, 0.12], [0.05, 0.045, 0.09], y / H);
    c = mix(c, [0.20, 0.10, 0.42], Math.exp(-(((x - 300) / 520) ** 2 + ((y - 860) / 380) ** 2)) * 0.75);
    return c;
  });
  // window
  P.over(rbox(800, 510, 620, 380, 24), () => [0.99, 0.985, 0.97, 1]);
  // rail
  P.over(rbox(360, 510, 100, 380, 24), () => [0.10, 0.09, 0.14, 1]);
  for (let i = 0; i < 5; i++) P.over(rbox(360, 300 + i * 62, 46, 8, 4), () => [1, 1, 1, i === 1 ? 0.85 : 0.28]);
  P.over(rbox(360, 280, 14, 14, 4), () => [...VIOLET, 1]);
  // KPI cards
  for (let i = 0; i < 3; i++) {
    P.over(rbox(600 + i * 214, 270, 96, 70, 16), (x, y) => [...mix([1, 1, 1], [0.95, 0.95, 0.94], (y - 200) / 140), 1]);
    P.over(rbox(560 + i * 214, 252, 32, 7, 3), () => [0.25, 0.24, 0.28, 0.45]);
    P.over(rbox(568 + i * 214, 282, 44, 13, 6), () => [0.1, 0.09, 0.13, 0.9]);
    P.over(rbox(548 + i * 214, 304, 22, 6, 3), () => [...VIOLET, 0.75]);
  }
  // chart card
  P.over(rbox(700, 560, 260, 190, 18), () => [1, 1, 1, 1]);
  const pts = [];
  for (let i = 0; i < 9; i++) pts.push([520 + i * 45, 640 - (30 + hash2(i, 8.1) * 150)]);
  P.over((x, y) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const t = clamp(0, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2 || 1), 1);
      d = Math.min(d, Math.hypot(x - (x1 + (x2 - x1) * t), y - (y1 + (y2 - y1) * t)));
    }
    return d - 4;
  }, () => [...VIOLET, 1]);
  // table rows right
  for (let i = 0; i < 6; i++) {
    P.over(rbox(1150, 430 + i * 52, 190, 20, 8), () => (i % 2 ? [0.965, 0.96, 0.955, 1] : [0.915, 0.91, 0.905, 1]));
    P.over(rbox(1040, 430 + i * 52, 40, 6, 3), () => [0.25, 0.24, 0.28, 0.5]);
    P.over(rbox(1260, 430 + i * 52, 40, 6, 3), () => (i % 3 === 0 ? [...VIOLET, 0.85] : [0.55, 0.54, 0.56, 0.5]));
  }
  P.over(rbox(1150, 760, 190, 26, 10), () => [0.12, 0.11, 0.16, 1]);
  return P;
}

// ── work index plates: one motif each, tied together by the brand ribbon ──
function workPlate(seed) {
  const W = 800, H = 560, P = new Plate(W, H);
  const dark = seed % 3 !== 0;
  const ground = dark ? [0.07, 0.06, 0.11] : [0.955, 0.945, 0.925];
  P.fill((x, y) => {
    let c = mix(ground, mix(ground, VIOLET, 0.22), y / H);
    c = mix(c, VIOLET, Math.exp(-(((x - 620) / 340) ** 2 + ((y - 80) / 260) ** 2)) * (dark ? 0.42 : 0.13));
    return c;
  });
  const ink = dark ? [1, 1, 1] : [0.10, 0.09, 0.14];
  const panel = dark ? [1, 1, 1] : [0.10, 0.09, 0.14];
  // brand ribbon: a thick S-curve, the same gesture as the mark
  P.over((x, y) => {
    const t = clamp(0, (x - 40) / (W - 80), 1);
    const cy = 300 + Math.sin(t * Math.PI * 1.35 + seed) * 120;
    return Math.abs(y - cy) - (10 + 6 * Math.sin(t * Math.PI));
  }, () => [...VIOLET, dark ? 0.85 : 0.7]);
  const motif = seed % 4;
  if (motif === 0) {           // stacked cards
    for (let i = 0; i < 3; i++) P.over(rbox(150 + i * 18, 200 + i * 30, 120, 62, 14), () => [...panel, 0.10 + i * 0.05]);
    P.over(rbox(180, 170, 70, 8, 4), () => [...ink, 0.75]);
  } else if (motif === 1) {    // bars
    for (let i = 0; i < 7; i++) {
      const h = 24 + hash2(i, seed) * 120;
      P.over(rbox(120 + i * 34, 400 - h, 10, h, 5), () => (i === 4 ? [...VIOLET, 1] : [...ink, 0.22 + i * 0.03]));
    }
    P.over(rbox(560, 210, 150, 90, 16), () => [...panel, 0.07]);
    P.over(rbox(560, 330, 110, 8, 4), () => [...ink, 0.35]);
  } else if (motif === 2) {    // dot grid + header
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      P.over(rbox(120 + c * 30, 180 + r * 30, 5, 5, 5), () => (hash2(r * 3, c * 5 + seed) > 0.78 ? [...VIOLET, 0.95] : [...ink, 0.18]));
    }
    P.over(rbox(120, 400, 110, 12, 6), () => [...ink, 0.55]);
    P.over(rbox(120, 430, 70, 9, 4), () => [...ink, 0.25]);
  } else {                     // type block + button
    P.over(rbox(130, 200, 120, 16, 8), () => [...ink, 0.8]);
    P.over(rbox(130, 236, 86, 16, 8), () => [...ink, 0.8]);
    P.over(rbox(130, 272, 104, 16, 8), () => [...VIOLET, 1]);
    P.over(rbox(140, 330, 52, 18, 9), () => [...panel, 0.85]);
    P.over(rbox(600, 190, 110, 130, 18), () => [...panel, 0.08]);
  }
  return P;
}

// ── audio: waveform artwork for Audenic ──────────────────────────────────
function audenic() {
  const W = 800, H = 560, P = new Plate(W, H);
  P.fill((x, y) => {
    let c = mix([0.06, 0.06, 0.09], [0.12, 0.10, 0.16], y / H);
    c = mix(c, [0.55, 0.25, 0.65], Math.exp(-(((x - 620) / 300) ** 2 + ((y - 100) / 220) ** 2)) * 0.45);
    return c;
  });
  for (let i = 0; i < 44; i++) {
    const h = 20 + Math.abs(Math.sin(i * 0.55) + fbm(i * 0.3, 1.2, 3)) * 120;
    P.over(rbox(90 + i * 14.2, 300, 4.4, h, 2.2), () => [...mix([0.85, 0.55, 1], [0.55, 0.30, 0.95], i / 44), 0.95]);
  }
  P.over(rbox(96, 470, 70, 9, 4.5), () => [1, 1, 1, 0.4]);
  P.over(rbox(96, 494, 44, 7, 3.5), () => [1, 1, 1, 0.2]);
  return P;
}

const jobs = [
  ['plate-websites.webp', websites, 88],
  ['plate-apps.webp', apps, 88],
  ['plate-systems.webp', systems, 88],
  ['plate-audenic.webp', audenic, 88],
  ...Array.from({ length: 8 }, (_, i) => [`work-${i + 1}.webp`, () => workPlate(i + 1), 86]),
];
for (const [f, fn, q] of jobs) fn().save(f, q);
