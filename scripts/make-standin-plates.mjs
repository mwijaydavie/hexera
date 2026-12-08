// Stand-in plates for the FIRN scene.
// media.prettysites.io (the reference asset host) is not reachable from this sandbox, so the nine
// photographic plates are generated here as flat, print-like artwork with the same filenames,
// aspect ratios, crop geometry and alpha the reference source expects. `npm run assets:restore`
// (see download-assets.mjs) replaces them with the original bytes once the host is reachable.
//
//   node scripts/make-standin-plates.mjs
//
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/img');
mkdirSync(OUT, { recursive: true });

const clamp = (a, v, b) => (v < a ? a : (v > b ? b : v));   // explicit bounds; do not rely on Math.min/Math.max here
const smooth = (a, b, x) => { const t = clamp(0, (x - a) / (b - a), 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hash2(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
function fbm(x, y, oct = 5) { let a = 0.5, f = 1, s = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }
// 2-D value noise that wraps horizontally with period px (period in noise units)
function tileNoise(x, y, period, oct = 5) {
  let amp = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    const p = period * f;
    const fx = x * f / p, fy = y * f;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const u = fx - ix, v = fy - iy;
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const h0 = hash2(((ix % p) + p) % p, iy), h1 = hash2((((ix + 1) % p) + p) % p, iy);
    const h2 = hash2(((ix % p) + p) % p, iy + 1), h3 = hash2((((ix + 1) % p) + p) % p, iy + 1);
    sum += amp * lerp(lerp(h0, h1, su), lerp(h2, h3, su), sv);
    norm += amp; f *= 2; amp *= 0.5;
  }
  return sum / norm;
}

class Plate {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Float32Array(w * h * 4); }
  over(sdf, shade, aa = 1.15) {
    const { w, h, d } = this; const lim = aa * 2.4;
    for (let y = 0; y < h; y++) {
      const cy = y + 0.5;
      for (let x = 0; x < w; x++) {
        const cx = x + 0.5, dist = sdf(cx, cy);
        if (dist > lim) continue;
        const cov = 1 - smooth(-aa, aa, dist);
        if (cov <= 0.0005) continue;
        const col = shade(cx, cy, dist);
        const sa = (col[3] === undefined ? 1 : col[3]) * cov;
        if (sa <= 0.002) continue;
        const i = (y * w + x) * 4, da = d[i + 3], oa = sa + da * (1 - sa);
        if (oa <= 0) continue;
        d[i] = (col[0] * sa + d[i] * da * (1 - sa)) / oa;
        d[i + 1] = (col[1] * sa + d[i + 1] * da * (1 - sa)) / oa;
        d[i + 2] = (col[2] * sa + d[i + 2] * da * (1 - sa)) / oa;
        d[i + 3] = oa;
      }
    }
  }
  raw() {
    const out = new Uint8Array(this.w * this.h * 4);
    for (let i = 0; i < this.d.length; i += 4) {
      const a = this.d[i + 3];
      out[i] = Math.round(clamp(0, this.d[i], 1) * 255);
      out[i + 1] = Math.round(clamp(0, this.d[i + 1], 1) * 255);
      out[i + 2] = Math.round(clamp(0, this.d[i + 2], 1) * 255);
      out[i + 3] = Math.round(a * 255);
    }
    return out;
  }
  save(file, quality = 90) {
    const rawPath = resolve(OUT, '.tmp.rgba');
    writeFileSync(rawPath, this.raw());
    const target = resolve(OUT, file);
    execFileSync('convert', ['-size', `${this.w}x${this.h}`, '-depth', '8', `rgba:${rawPath}`, '-quality', String(quality), target], { stdio: 'inherit' });
    rmSync(rawPath);
    console.log('wrote assets/img/' + file, `${this.w}x${this.h}`);
  }
}

// ---------- shapes ----------
const ellipse = (cx, cy, rx, ry) => (x, y) => {
  const dx = (x - cx) / rx, dy = (y - cy) / ry, k = Math.sqrt(dx * dx + dy * dy);
  return (k - 1) * Math.min(rx, ry);
};
const rbox = (cx, cy, hx, hy, r = 0) => (x, y) => {
  const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const capsule = (x1, y1, x2, y2, r) => (x, y) => {
  const pax = x - x1, pay = y - y1, bax = x2 - x1, bay = y2 - y1;
  const h = clamp(0, (pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 1);
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
};
const smin = (a, b, k = 26) => { const h = clamp(0, 0.5 + 0.5 * (b - a) / k, 1); return lerp(b, a, h) - k * h * (1 - h); };
const unionS = (f1, f2, k = 26) => (x, y) => smin(f1(x, y), f2(x, y), k);
const sub = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));
const xor = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));
const union = (...fs) => (x, y) => Math.min(...fs.map(f => f(x, y)));

// rim light + inner shading shared by the garment shaders
function shellShade(x, y, base, hi, lo, opts = {}) {
  const { cx = 720, cy = 700, rimX = 0, rimY = 0.35, rimAmt = 0.12, glow = [1, 0.35, 0.12] } = opts;
  const t = clamp(0, (y - 300) / 700, 1);
  let c = mix(hi, base, smooth(0, 0.55, t));
  c = mix(c, lo, smooth(0.55, 1, t) * 0.75);
  // broad specular sweep, top-left of each form
  const sx = (x - cx) / 620, sy = (y - cy) / 700;
  c = mix(c, hi, Math.exp(-((sx + 0.35) ** 2 * 3 + (sy + 0.55) ** 2 * 5)) * (opts.spec ?? 0.55));
  // vertical glossy bands (subtle; only where asked)
  const bands = opts.bands ?? 0.10;
  if (bands > 0) {
    const g = 0.5 + 0.5 * Math.sin(x * 0.016 + Math.sin(y * 0.004) * 1.1);
    c = mix(c, hi, Math.pow(g, 4) * bands);
  }
  // accent rim, limited band around the form's edge
  const rr = Math.hypot(sx * 0.92 - rimX, sy * 0.8 - rimY);
  const rim = Math.exp(-((rr - 0.62) ** 2) / 0.010) + Math.exp(-((rr - 0.62) ** 2) / 0.06) * 0.35;
  c = mix(c, glow, clamp(0, rim * rimAmt, 1));
  return c;
}

// ---------- look plates ----------
// Plate space is 1440×960 and is aligned with the hit boxes app.js measures on the reference
// cut-outs (image px × 0.9375, y + 32): goggles 600–840 × 165–280, balaclava 635–805 × 280–372,
// hood ellipse (718,232) r(215,205), shell from y 372 to 900 inside r(500,640) around (694,960).
// The figure is drawn as a narrow human silhouette so the wordmark, peaks and pines stay visible.
function drawLook({ male = false, kind = 'a' } = {}) {
  const P = new Plate(1440, 960);
  const S = male
    ? { shell: [0.27, 0.46, 0.31], hi: [0.70, 0.86, 0.62], lo: [0.05, 0.12, 0.08],
        knit: [0.24, 0.27, 0.31], knitHi: [0.40, 0.44, 0.49],
        goggle: [0.72, 0.84, 0.93], goggleHi: [0.97, 1.0, 1.0], frame: [0.05, 0.06, 0.08],
        skin: [0.80, 0.58, 0.44], skinLo: [0.60, 0.40, 0.29], hair: [0.09, 0.07, 0.06],
        bag: [0.16, 0.20, 0.18], strap: [0.12, 0.15, 0.14], mitt: [0.09, 0.12, 0.16],
        headC: [716, 232], headR: [96, 112], hoodC: [716, 224], hoodR: [172, 176],
        gog: { cx: 722, cy: 200, hx: 100, hy: 46 }, neck: 352,
        shoulderY: 486, hem: 912, wTop: 206, wHem: 286, armX: 330, armY: 838 }
    : { shell: [0.15, 0.18, 0.24], hi: [0.62, 0.68, 0.77], lo: [0.03, 0.04, 0.06],
        knit: [0.78, 0.78, 0.77], knitHi: [0.95, 0.95, 0.93],
        goggle: [1.0, 0.40, 0.12], goggleHi: [1.0, 0.90, 0.72], frame: [0.04, 0.05, 0.07],
        skin: [0.91, 0.73, 0.61], skinLo: [0.72, 0.53, 0.42], hair: [0.15, 0.10, 0.08],
        bag: [0.06, 0.08, 0.11], strap: [0.05, 0.06, 0.09], mitt: [0.06, 0.08, 0.11],
        headC: [718, 252], headR: [94, 116], hoodC: [718, 244], hoodR: [166, 170],
        gog: { cx: 718, cy: 222, hx: 104, hy: 48 }, neck: 372,
        shoulderY: 500, hem: 912, wTop: 196, wHem: 268, armX: 322, armY: 830 }

  const [hx, hy] = S.headC, [hrx, hry] = S.headR;
  const masked = kind === 'a';
  const halfW = y => {   // shell half width, widening toward the hem
    const t = clamp(0, (y - S.shoulderY) / (S.hem - S.shoulderY), 1);
    return S.wTop + (S.wHem - S.wTop) * Math.pow(t, 0.85);
  };
  // soft glossy shading for the shell: top light, deep sides, accent rim on the right edge
  const shellShade = (x, y, edgeT) => {
    const t = clamp(0, (y - S.shoulderY) / (S.hem - S.shoulderY), 1);
    let c = mix(S.shell, S.lo, Math.pow(t, 1.5) * 0.55);
    c = mix(c, S.hi, Math.exp(-(((x - hx) / 210) ** 2 + ((y - S.shoulderY - 40) / 260) ** 2)) * 0.55);
    c = mix(c, S.lo, Math.pow(1 - Math.abs(edgeT), 2) * 0.35);      // round the form at the edge
    c = mix(c, [1, 0.42, 0.14], Math.pow(clamp(0, edgeT, 1), 3) * 0.35);   // accent rim, right side
    return c;
  };

  // ---- hood: one filled puffy shape behind the head, with a padded rim in front ----
  P.over(ellipse(S.hoodC[0], S.hoodC[1] - 10, S.hoodR[0], S.hoodR[1]),
    (x, y) => {
      const ex = clamp(-1, (x - S.hoodC[0]) / S.hoodR[0], 1);
      const ey = clamp(-1, (y - (S.hoodC[1] - 10)) / S.hoodR[1], 1);
      let c = mix(S.shell, S.hi, 0.5 - 0.35 * Math.abs(ex) - 0.15 * ey);
      c = mix(c, S.lo, Math.pow(Math.abs(ex), 2.2) * 0.7);
      c = mix(c, [1, 0.42, 0.14], smooth(0.6, 1, ex) * 0.30);
      // quilt seams across the crown
      const seam = Math.sin(ey * 5.2 + 0.4);
      c = mix(c, S.lo, Math.pow(smooth(0.6, 1, Math.abs(seam)), 2) * 0.16);
      return [...c, 1];
    });

  // ---- head ----
  if (masked) {
    P.over(unionS(ellipse(hx, hy, hrx, hry), rbox(hx, hy + hry + 34, 66, 62, 34), 22), (x, y) => {
      const ribs = 0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(y * 0.02) * 1.1);
      let c = mix(S.knit, S.knitHi, ribs * 0.5);
      const sh = 1 - Math.pow(Math.abs(x - hx) / (hrx + 22), 2) * 0.5;
      c = c.map(v => v * (0.74 + 0.26 * sh));
      // orange knit band under the goggles
      const band = smooth(0.55, 0.25, Math.abs(y - (hy + 44)) / 12);
      c = mix(c, [1, 0.36, 0.12], band * 0.6);
      return [...c, 1];
    });
    const { cx, cy, hx: gx, hy: gy } = S.gog;
    P.over(rbox(cx, cy, gx + 11, gy + 9, 26), (x, y) => {
      const t = clamp(0, (y - (cy - gy)) / (gy * 2), 1);
      return [...mix([0.12, 0.14, 0.18], [0.30, 0.35, 0.42], t * 0.8), 1];
    });
    P.over(rbox(cx, cy, gx, gy, 30), (x, y) => {
      const t = clamp(0, (y - (cy - gy)) / (gy * 2), 1), u = clamp(0, (x - (cx - gx)) / (gx * 2), 1);
      let c = mix(S.goggle, S.goggleHi, smooth(0.02, 0.7, 1 - t));
      c = mix(c, S.frame, smooth(0.6, 1, t) * 0.45);
      c = mix(c, [1, 1, 1], Math.exp(-(((u - 0.3) * 2.4) ** 2 + ((t - 0.32) * 2.2) ** 2) * 3.4) * 0.6);
      c = mix(c, [1, 0.97, 0.92], Math.exp(-(((u - 0.74) * 4.6) ** 2 + ((t - 0.74) * 5.2) ** 2) * 4.4) * 0.55);
      c = mix(c, S.frame, smooth(5, 2, Math.abs(x - cx)) * 0.8);
      return [...c, 1];
    });
    // strap ends hugging the hood
    P.over(capsule(cx - gx - 12, cy + 4, cx - gx - 46, cy + 30, 9), () => [0.12, 0.14, 0.18, 1]);
    P.over(capsule(cx + gx + 12, cy + 4, cx + gx + 46, cy + 30, 9), () => [0.12, 0.14, 0.18, 1]);
  } else {
    P.over(ellipse(hx, hy - 4, hrx + 6, hry + 4), (x, y) => {      // hair
      const t = clamp(0, (y - (hy - hry)) / (hry * 2), 1);
      const u = clamp(0, (x - (hx - hrx)) / (hrx * 2), 1);
      let c = mix(S.hair, [0.03, 0.02, 0.02], smooth(0.4, 1, 1 - t) * 0.6);
      c = mix(c, [0.36, 0.30, 0.26], Math.exp(-(((u - 0.32) * 2.4) ** 2 + ((t - 0.22) * 2.8) ** 2) * 3.2) * 0.45);
      return [...c, 1];
    });
    P.over(ellipse(hx, hy + 10, hrx - 6, hry - 8), (x, y) => {      // face
      const t = clamp(0, (y - (hy + 2)) / ((hry - 8) * 2), 1);
      const u = clamp(0, (x - (hx - hrx + 6)) / ((hrx - 6) * 2), 1);
      let c = mix(S.skin, S.skinLo, smooth(0.4, 1, t) * 0.65);
      c = mix(c, [0.96, 0.64, 0.56], Math.exp(-(((u - 0.26) * 3.6) ** 2 + ((t - 0.6) * 4.4) ** 2) * 2.6) * 0.2);
      return [...c, 1];
    });
    for (const side of [-1, 1]) {                                   // brows + eyes
      P.over(capsule(hx + side * 34, hy + 4, hx + side * 62, hy - 2, 6), () => [...mix(S.hair, S.skinLo, 0.3), 1]);
      P.over(ellipse(hx + side * 44, hy + 24, 19, 10), () => [0.97, 0.96, 0.94, 1]);
      P.over(ellipse(hx + side * 44, hy + 24, 8, 8), () => [...mix([0.15, 0.18, 0.22], S.hair, 0.35), 1]);
      P.over(ellipse(hx + side * 44 + 3, hy + 21, 3, 3), () => [1, 1, 1, 1]);
    }
    P.over(ellipse(hx, hy + 56, 10, 15), () => [...mix(S.skinLo, S.skin, 0.4), 1]);
    P.over(capsule(hx - 22, hy + 84, hx + 22, hy + 84, 7), (x, y) => [...mix([0.60, 0.34, 0.32], S.skinLo, smooth(0.35, 0.95, (y - hy - 76) / 16) * 0.5), 1]);
    P.over(rbox(hx, hy + hry + 26, 62, 52, 34), (x, y) => {          // knit gaiter
      const ribs = 0.5 + 0.5 * Math.sin(x * 0.4);
      return [...mix([0.20, 0.23, 0.27], [0.42, 0.45, 0.49], ribs * 0.55), 1];
    });
  }

  // ---- neck + collar ----
  P.over(rbox(hx, S.neck + 34, 44, 34, 20), () => [...mix(S.knit, S.lo, 0.35), 1]);
  P.over(ellipse(hx, S.shoulderY + 6, halfW(S.shoulderY + 40) * 0.94, 62), (x, y) => {
    let c = mix(S.shell, S.hi, 0.2 + 0.2 * smooth(S.shoulderY + 40, S.shoulderY - 20, y));
    c = mix(c, S.lo, smooth(S.shoulderY + 20, S.shoulderY + 70, y) * 0.45);
    return [...c, 1];
  });

  // ---- hood rim, in front of the head, rounding the face opening ----
  P.over(sub(sub(ellipse(S.hoodC[0], S.hoodC[1] - 10, S.hoodR[0] - 4, S.hoodR[1] - 4), ellipse(hx, hy - 2, hrx + 18, hry + 16)),
          rbox(hx, hy + hry + 92, 150, 70, 40)),
    (x, y) => {
      const ex = clamp(-1, (x - S.hoodC[0]) / S.hoodR[0], 1);
      const ey = clamp(-1, (y - (S.hoodC[1] - 10)) / S.hoodR[1], 1);
      let c = mix(S.shell, S.hi, 0.55 - 0.3 * Math.abs(ex) - 0.2 * ey);
      c = mix(c, S.lo, smooth(0.4, 1.05, Math.abs(ex)) * 0.65);
      c = mix(c, [1, 0.42, 0.14], smooth(0.62, 1.02, ex) * 0.4);
      return [...c, 1];
    });

  // ---- torso ----
  const body = (x, y) => {
    const y0 = S.shoulderY - 24, y1 = S.hem + 60;
    const shoulders = unionS(ellipse(hx - halfW(y0 + 40) * 0.62, y0 + 34, halfW(y0 + 60) * 0.52, 96),
                             ellipse(hx + halfW(y0 + 40) * 0.62, y0 + 34, halfW(y0 + 60) * 0.52, 96), 54)(x, y);
    const chest = rbox(hx, S.shoulderY + (S.hem - S.shoulderY) * 0.62, halfW(S.hem) * 0.9, (S.hem - S.shoulderY) * 0.55, 90)(x, y);
    return Math.max(smin(shoulders, chest, 76), y - y1);
  };
  P.over(body, (x, y) => {
    const hw = halfW(y);
    const edgeT = (x - hx) / Math.max(1, hw);
    let c = shellShade(x, y, edgeT);
    // vertical quilt channels, following the body
    const ch = Math.sin((x - hx) / hw * 3.4 + Math.sin(y * 0.006) * 0.25);
    c = mix(c, S.lo, Math.pow(smooth(0.55, 1, Math.abs(ch)), 2) * 0.18);
    c = mix(c, S.hi, Math.pow(smooth(0.75, 0.1, Math.abs(ch)), 2) * 0.10);
    // centre zip
    c = mix(c, S.frame, smooth(2.2, 0.9, Math.abs(x - hx - 2)) * 0.8);
    return [...c, 1];
  });

  // ---- arms, hanging at the sides ----
  for (const side of [-1, 1]) {
    const ax = hx + side * S.armX, ay = S.armY;
    P.over(capsule(hx + side * (halfW(S.shoulderY + 50) - 30), S.shoulderY + 44, ax, ay, 58), (x, y) => {
      const edgeT = (x - hx) / (S.armX + 60);
      let c = shellShade(x, y, edgeT);
      const ch = Math.sin((y - S.shoulderY) * 0.045);
      c = mix(c, S.lo, Math.pow(smooth(0.5, 1, Math.abs(ch)), 2) * 0.12);
      return [...c, 1];
    });
    // mitten
    P.over(rbox(ax + side * 4, ay + 52, 40, 44, 22), (x, y) => {
      let c = mix(S.mitt, [0.30, 0.36, 0.44], Math.exp(-(((x - ax) / 44) ** 2 + ((y - ay - 34) / 44) ** 2)) * 0.45);
      c = mix(c, [1, 0.42, 0.14], smooth(0.4, 1, (x - hx) / (S.armX + 60)) * 0.3);
      return [...c, 1];
    });
  }

  // ---- sling strap + chest bag ----
  const bagX = hx + 116, bagY = S.shoulderY + 236;
  P.over(capsule(hx + 18, S.shoulderY - 4, bagX - 46, bagY - 58, 21), () => [...S.strap, 1]);
  P.over(rbox(bagX, bagY, 86, 92, 24), (x, y) => {
    let c = mix(S.bag, [0.30, 0.36, 0.44], Math.exp(-(((x - bagX + 46) / 60) ** 2 + ((y - bagY - 56) / 58) ** 2)) * 0.30);
    c = mix(c, [0.02, 0.02, 0.03], smooth(2.6, 1, Math.abs(y - bagY - 18)) * 0.6);   // flap seam
    c = mix(c, [1, 0.42, 0.14], smooth(2.4, -1, Math.abs(Math.abs(x - bagX) - 18) - 4) * smooth(14, 6, Math.abs(y - bagY - 22)) * 0.85);
    return [...c, 1];
  });

  return P;
}

// ---------- board ----------
function drawBoard(variant = 1) {
  const W = 544, H = 2048, P = new Plate(W, H);
  const cx = W / 2;
  const R = rng(variant);
  const shell = variant === 1 ? [0.07, 0.10, 0.15] : [0.10, 0.14, 0.20];
  P.over(variant === 1 ? rbox(cx, H / 2, 246, 992, 245) : (x, y) => {
    // board 2: swallowtail tip, built from a rounded bar plus a wedge cut
    const bar = rbox(cx, H / 2 - 40, 240, 960, 238)(x, y);
    const wedge = Math.min(Math.max((y - (H - 330)) * 0.9 - Math.abs(x - cx) * 0.75, -200), 0);
    return Math.max(bar, -wedge) * (y > H - 340 ? 1 : (bar < 0 ? -1 : 1));
  }, (x, y) => {
    const t = clamp(0, y / H, 1);
    let c = mix(shell, [0.02, 0.03, 0.05], smooth(0.4, 1, t) * 0.7);
    // print window: sun over a ridgeline, printed on the middle third of the board
    const inPrint = smooth(360, 420, y) * (1 - smooth(1060, 1120, y));
    const d = Math.hypot(x - cx + 4, y - 560);
    if (inPrint > 0 && d < 118) c = mix(c, mix([1, 0.24, 0.04], [1, 0.58, 0.22], smooth(0, 118, d) * 0.85), inPrint);
    if (inPrint > 0 && y > 380 && y < 1120) {
      const ridge = 900 + Math.sin((x / W) * Math.PI * 1.7 + 0.6) * 70 + Math.sin(x * 0.041) * 34 + fbm(x * 0.02, 3.1, 4) * 70;
      if (y > ridge) {
        const ink = mix([0.86, 0.91, 0.97], [0.55, 0.62, 0.72], smooth(ridge, ridge + 220, y) * 0.75);
        c = mix(c, ink, inPrint * 0.9);
        const snow = fbm(x * 0.03, y * 0.03, 3);
        c = mix(c, [0.97, 0.98, 1.0], smooth(0.5, 0.75, snow) * inPrint * 0.5);
      } else {
        // snowfield below the ridge line, printed light
        const field = mix([0.88, 0.93, 0.99], [0.60, 0.68, 0.78], smooth(300, ridge, y) * 0.5);
        c = mix(c, field, inPrint * 0.85);
      }
    }
    // pinstripes
    const stripe = smooth(3, 1, Math.abs(((y + 40) % 84) - 42));
    c = mix(c, [0.75, 0.80, 0.86], stripe * 0.10);
    // side bevel highlight
    const edge = clamp(0, (Math.abs(x - cx) - 190) / 56, 1);
    c = mix(c, [0.78, 0.84, 0.92], Math.pow(edge, 3.0) * 0.5);
    c = mix(c, [0.01, 0.02, 0.03], smooth(0.9, 1, edge) * 0.6);
    return [...c, 1];
  });
  // binding shadow at both ends
  for (const y of [120, H - 130]) P.over(rbox(cx, y, 210, 16, 14), () => [0.02, 0.03, 0.04, 0.85]);
  return P;
}

// ---------- cloud band 2304×768, tiles horizontally ----------
function drawClouds() {
  const W = 2304, H = 768, P = new Plate(W, H);
  // several overlapping cloud banks with soft, low-contrast edges; the band tiles because
  // the noise period is the full width and the vertical profile fades at both edges
  const banks = [
    { y: 0.34, h: 0.30, scale: 2.6, seed: 0.0, a: 0.55 },
    { y: 0.52, h: 0.34, scale: 4.1, seed: 3.7, a: 0.45 },
    { y: 0.70, h: 0.30, scale: 6.2, seed: 7.1, a: 0.35 },
  ];
  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      let a = 0, lum = 0;
      for (const b of banks) {
        const period = Math.max(2, Math.round(W / b.scale / 90));
        const n = tileNoise(x / 90 + b.seed * period, y / 130 + b.seed, period, 5);
        const profile = Math.exp(-(((ny - b.y) / b.h) ** 2) * 2.2);
        const shape = smooth(0.48, 0.78, n) * profile;
        if (shape > a) { a = shape; lum = 0.72 + 0.3 * smooth(0.5, 0.9, n); }
      }
      a = clamp(0, a * 0.8, 0.85);
      if (a <= 0.004) continue;
      const i = (y * W + x) * 4;
      P.d[i] = 0.82 * lum + 0.12; P.d[i + 1] = 0.86 * lum + 0.10; P.d[i + 2] = 0.92 * lum + 0.06;
      P.d[i + 3] = a;
    }
  }
  return P;
}

// ---------- mountain range 1536×1024 ----------
// A poster-like alpine range: triangular peaks with straight flanks, snow-lit faces and
// shadow faces, a hazy far range and darker foothills. The two summits the route visits sit
// exactly where app.js places its peak labels (image px 390,320 and 1420,308).
function drawRange(W, H, S) {
  const peaks = S.peaks, R = rng(S.seed);
  const ridge = (x) => {
    let y = H + 10;
    for (const p of peaks) {
      const t = Math.abs(x - p.x) / p.slope;
      const flank = p.y + t * (1 + 0.05 * Math.sin(x * 0.004 + p.x));
      y = Math.min(y, flank);
    }
    // soft saddles + ridge noise
    return y + (fbm(x * 0.006, 2.7, 4) - 0.5) * S.rough;
  };
  const P = new Plate(W, H);
  const lightX = -0.55, lightY = -0.8;
  for (let x = 0; x < W; x++) {
    const ry = ridge(x);
    for (let y = Math.max(0, Math.floor(ry)); y < H; y++) {
      const t = clamp(0, (y - ry) / Math.max(40, H - ry), 1);
      // face orientation from the ridge gradient, lit from the upper left
      const gx = ridge(x + 3) - ridge(x - 3);
      const nx = -gx, ny = 6;
      const nl = Math.hypot(nx, ny) || 1;
      const lit = clamp(0, (nx / nl) * lightX + (ny / nl) * lightY * -1 * -1, 1);
      const shade = 0.5 + 0.5 * clamp(0, (nx / nl) * 0.9 + 0.1, 1);
      // snow with rocky streaks
      const rock = fbm(x * 0.020 + S.seed, y * 0.006, 5) * 0.7 + fbm(x * 0.05, y * 0.02 + S.seed, 3) * 0.3;
      let c = mix(S.snow, S.rock, smooth(0.46, 0.8, rock) * S.rockAmt);
      c = mix(c, S.snow, Math.pow(1 - t, 2) * 0.65);      // bright near the crest
      c = mix(c, S.shade, (1 - shade) * S.faceAmt);        // shadowed faces
      const rib = Math.sin(x * 0.09 + fbm(x * 0.01, y * 0.01, 3) * 3.2);
      c = mix(c, S.snow, Math.pow(smooth(0.3, 1, rib), 3) * 0.35 * (1 - t * 0.4));
      c = mix(c, S.shade, Math.pow(smooth(0.2, -1, rib), 2) * 0.18 * (1 - t * 0.5));
      // haze toward the valley
      c = mix(c, S.haze, smooth(0.35, 1, t) * S.hazeAmt);
      c = c.map(v => v + (hash2(x * 0.7, y * 0.7) - 0.5) * 0.015);
      const i = (y * W + x) * 4;
      P.d[i] = c[0]; P.d[i + 1] = c[1]; P.d[i + 2] = c[2]; P.d[i + 3] = 1;
    }
  }
  return P;
}

function drawMountains() {
  const W = 1536, H = 1024, P = new Plate(W, H);
  const far = drawRange(W, H, {
    seed: 3, rough: 26, rockAmt: 0.18, faceAmt: 0.10, hazeAmt: 0.55,
    snow: [0.90, 0.93, 0.96], rock: [0.74, 0.79, 0.85], shade: [0.72, 0.78, 0.85], haze: [0.97, 0.98, 1.0],
    peaks: [{ x: 120, y: 470, slope: 2.0 }, { x: 620, y: 430, slope: 2.3 }, { x: 1080, y: 455, slope: 2.1 }, { x: 1500, y: 430, slope: 2.4 }],
  });
  P.d.set(far.d);
  const main = drawRange(W, H, {
    seed: 11, rough: 30, rockAmt: 0.42, faceAmt: 0.55, hazeAmt: 0.30,
    snow: [0.99, 1.0, 1.0], rock: [0.24, 0.31, 0.40], shade: [0.34, 0.42, 0.52], haze: [0.94, 0.96, 0.99],
    peaks: [{ x: 390, y: 320, slope: 1.55 }, { x: 1420, y: 308, slope: 1.5 }, { x: 880, y: 470, slope: 2.0 }],
  });
  for (let i = 0; i < main.d.length; i += 4) {
    const sa = main.d[i + 3];
    if (!sa) continue;
    const da = P.d[i + 3], oa = sa + da * (1 - sa);
    for (let ch = 0; ch < 3; ch++) P.d[i + ch] = (main.d[i + ch] * sa + P.d[i + ch] * da * (1 - sa)) / oa;
    P.d[i + 3] = oa;
  }
  // darker foothills along the bottom, where the mist and pines take over
  const foot = drawRange(W, H, {
    seed: 27, rough: 22, rockAmt: 0.7, faceAmt: 0.45, hazeAmt: 0.22,
    snow: [0.62, 0.69, 0.77], rock: [0.30, 0.37, 0.46], shade: [0.25, 0.32, 0.41], haze: [0.88, 0.91, 0.95],
    peaks: [{ x: 240, y: 760, slope: 2.6 }, { x: 700, y: 700, slope: 2.2 }, { x: 1200, y: 740, slope: 2.7 }],
  });
  for (let i = 0; i < foot.d.length; i += 4) {
    const sa = foot.d[i + 3] * 0.9;
    if (!sa) continue;
    const da = P.d[i + 3], oa = sa + da * (1 - sa);
    for (let ch = 0; ch < 3; ch++) P.d[i + ch] = (foot.d[i + ch] * sa + P.d[i + ch] * da * (1 - sa)) / oa;
    P.d[i + 3] = oa;
  }
  return P;
}

// ---------- pine band 1536×1024 ----------
function drawPines() {
  const W = 1536, H = 1024, P = new Plate(W, H);
  // subtle far treeline haze
  for (let x = 0; x < W; x++) {
    const top = 700 + 26 * Math.sin(x * 0.013) + 18 * fbm(x * 0.01, 8.1, 3);
    for (let y = Math.floor(top); y < H; y++) {
      const a = smooth(top, top + 160, y) * 0.55;
      const g = 0.80 - smooth(top, H, y) * 0.12;
      const i = (y * W + x) * 4;
      const oa = a, da = P.d[i + 3], out = oa + da * (1 - oa);
      P.d[i] = (g * oa + P.d[i] * da * (1 - oa)) / (out || 1);
      P.d[i + 1] = ((g + 0.02) * oa + P.d[i + 1] * da * (1 - oa)) / (out || 1);
      P.d[i + 2] = ((g + 0.05) * oa + P.d[i + 2] * da * (1 - oa)) / (out || 1);
      P.d[i + 3] = out;
    }
  }
  // a dense pine band: many overlapping conifers, base edges irregular
  const R = rng(9);
  const trees = [];
  for (let i = 0; i < 320; i++) {
    const x = R() * (W + 160) - 80;
    const baseY = 820 + R() * 210;
    const h = 60 + Math.pow(R(), 1.6) * 230;
    trees.push({ x, baseY, h, w: h * (0.26 + R() * 0.12), tone: 0.10 + R() * 0.16, snow: R() });
  }
  trees.sort((a, b) => a.baseY - b.baseY);
  for (const t of trees) {
    const pine = (x, y) => {
      const dy = (t.baseY - y) / t.h;
      if (dy < -0.02 || dy > 1.02) return 99;
      const halfW = t.w * (1 - clamp(0, dy, 1)) * (0.85 + 0.15 * Math.sin(y * 0.22));
      return Math.abs(x - t.x) - halfW;
    };
    P.over(pine, (x, y) => {
      const dy = clamp(0, (t.baseY - y) / t.h, 1);
      let c = mix([t.tone, t.tone + 0.05, t.tone + 0.10], [0.03, 0.06, 0.09], dy * 0.9);
      c = mix(c, [0.55, 0.62, 0.70], Math.exp(-(((x - t.x + t.w * 0.3) / (t.w * 0.5)) ** 2)) * 0.10);
      // snow on the branches
      const s2 = smooth(0.62, 0.9, fbm(x * 0.045, y * 0.045, 3)) * 0.5 * (1 - dy * 0.6);
      c = mix(c, [0.93, 0.95, 0.98], s2);
      return [...c, 1];
    });
  }
  return P;
}

const jobs = [
  ['a.webp', () => drawLook({ kind: 'a' }), 92],
  ['b.webp', () => drawLook({ kind: 'b' }), 92],
  ['m-a.webp', () => drawLook({ male: true, kind: 'a' }), 92],
  ['m-b.webp', () => drawLook({ male: true, kind: 'b' }), 92],
  ['board.webp', () => drawBoard(1), 90],
  ['board2.webp', () => drawBoard(2), 90],
  ['clouds.webp', drawClouds, 88],
  ['mountains.webp', drawMountains, 88],
  ['mtn-front.webp', drawPines, 90],
];
for (const [file, fn, q] of jobs) fn().save(file, q);
