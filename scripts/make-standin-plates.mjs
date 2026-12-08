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
// noise that tiles horizontally with period px
function tileNoise(x, y, px, oct = 5) {
  let a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) {
    const p = px * f;
    const x0 = Math.floor(x * f / p) * p, t = (x * f - x0) / p;
    const xi = x0 / p;
    const top = lerp(vnoise(xi, y * f), vnoise(xi + 1, y * f), smooth(0, 1, t));
    s += a * top; f *= 2; a *= 0.5;
  }
  return s;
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
// plate space is 1440×960: the reference hit boxes are drawn against it (x = image×0.9375, y = image×0.9375+32)
function drawLook({ male = false, kind = 'a' } = {}) {
  const P = new Plate(1440, 960);
  const R = rng(male ? 77 : 21);
  const S = male
    ? { shell: [0.33, 0.55, 0.32], hi: [0.74, 0.90, 0.62], lo: [0.10, 0.22, 0.12], knit: [0.27, 0.30, 0.34], knitHi: [0.42, 0.46, 0.51],
        goggle: [0.80, 0.88, 0.95], goggleHi: [0.99, 1.0, 1.0], frame: [0.06, 0.08, 0.11], skin: [0.79, 0.58, 0.45], skinLo: [0.62, 0.42, 0.31],
        hair: [0.10, 0.08, 0.07], bag: [0.20, 0.24, 0.22], strap: [0.16, 0.20, 0.19], mitt: [0.12, 0.16, 0.20],
        headC: [716, 240], headR: [112, 124], hoodC: [714, 236], hoodR: [250, 206],
        gog: { cx: 722, cy: 196, hx: 106, hy: 51 }, bal: { cx: 723, cy: 300, hx: 86, hy: 52 },
        shoulder: 452, hem: 900, wTop: 306, wHem: 404 }
    : { shell: [0.17, 0.20, 0.26], hi: [0.56, 0.62, 0.72], lo: [0.04, 0.05, 0.08], knit: [0.80, 0.80, 0.79], knitHi: [0.95, 0.95, 0.93],
        goggle: [1.0, 0.40, 0.12], goggleHi: [1.0, 0.88, 0.70], frame: [0.05, 0.06, 0.08], skin: [0.90, 0.72, 0.60], skinLo: [0.74, 0.55, 0.45],
        hair: [0.16, 0.11, 0.09], bag: [0.09, 0.11, 0.15], strap: [0.07, 0.09, 0.13], mitt: [0.08, 0.10, 0.14],
        headC: [718, 262], headR: [108, 128], hoodC: [718, 246], hoodR: [218, 202],
        gog: { cx: 718, cy: 222, hx: 118, hy: 54 }, bal: { cx: 720, cy: 330, hx: 92, hy: 50 },
        shoulder: 470, hem: 896, wTop: 268, wHem: 372 };

  const [hx, hy] = S.headC, [hrx, hry] = S.headR;
  const masked = kind === 'a';
  const orm = male ? 1.04 : 1;
  const shoulder = (y) => { // half width of the shell silhouette at a given height
    const t = clamp(0, (y - S.shoulder) / (S.hem - S.shoulder), 1);
    return (S.wTop + (S.wHem - S.wTop) * Math.pow(t, 0.8)) * orm;
  };

  // ---- puffy hood behind the head
  P.over(ellipse(S.hoodC[0], S.hoodC[1], S.hoodR[0], S.hoodR[1]),
    (x, y) => {
      const c = shellShade(x, y, S.shell, S.hi, S.lo, { cx: S.hoodC[0], cy: S.hoodC[1], rimAmt: 0.08, bands: 0.06 });
      const q = Math.sin((y - S.hoodC[1]) * 0.055) * 0.5 + 0.5;
      return [...mix(c, S.lo, q * 0.10), 1];
    });

  // ---- torso / shell
  const body = (x, y) => {
    const y0 = S.shoulder - 30, y1 = S.hem + 40;
    const sh = unionS(ellipse(720 - S.wTop * 0.66, S.shoulder + 34, S.wTop * 0.5, 112), ellipse(720 + S.wTop * 0.66, S.shoulder + 34, S.wTop * 0.5, 112), 60)(x, y);
    const chest = rbox(720, S.shoulder + (S.hem - S.shoulder) * 0.66, shoulder(S.hem) * 0.78, (S.hem - S.shoulder) * 0.5, 120)(x, y);
    const d = smin(sh, chest, 90);
    return Math.max(d, y - y1);
  };
  P.over(body, (x, y) => {
    let c = shellShade(x, y, S.shell, S.hi, S.lo, { cx: 720, cy: S.shoulder + 200, rimAmt: 0.06 });
    // quilt channels: soft horizontal seams that follow the silhouette
    const band = (y - S.shoulder) / 66 + Math.abs(x - 720) / 1600;
    const f = band - Math.floor(band);
    const near = Math.abs(f - 0.5) * 2;
    c = mix(c, S.lo, 0.20 * smooth(0.78, 1, near));
    c = mix(c, S.hi, 0.09 * Math.pow(1 - near, 5));
    c = mix(c, S.hi, 0.04 * Math.sin(f * Math.PI));
    // centre zip
    const zx = Math.abs(x - 720 - Math.sin(y * 0.006) * 4);
    c = mix(c, S.frame, smooth(2.6, 1.2, zx) * 0.75);
    // side shading
    const edge = Math.abs(x - 720) / Math.max(1, shoulder(y));
    c = mix(c, S.lo, Math.pow(smooth(0.55, 1, edge), 2) * 0.5);
    return [...c, 1];
  });

  // ---- sleeves
  const sleeves = male
    ? [[[486, 566], [378, 838], 86], [[954, 558], [1062, 830], 86]]
    : [[[492, 572], [372, 836], 78], [[948, 564], [1068, 828], 78]];
  for (const [[x1, y1], [x2, y2], r] of sleeves) {
    P.over(unionS(capsule(x1, y1, x2, y2, r), ellipse((x1 + 720) / 2 - Math.sign(720 - x1) * 60, S.shoulder + 26, 96, 84), 46), (x, y) => {
      let c = shellShade(x, y, S.shell, S.hi, S.lo, { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, rimAmt: 0.05 });
      const band = (y - y1) / 46;
      const f = band - Math.floor(band);
      c = mix(c, S.lo, 0.4 * smooth(0.7, 1, Math.abs(f - 0.5) * 2));
      c = mix(c, S.hi, 0.16 * Math.pow(1 - Math.abs(f - 0.5) * 2, 5));
      return [...c, 1];
    });
  }

  // ---- mittens
  for (const [, [x2, y2]] of sleeves) {
    P.over(rbox(x2 + Math.sign(x2 - 720) * 8, y2 + 40, 46, 44, 24), (x, y) => {
      const c = mix(S.mitt, [0.34, 0.40, 0.48], Math.exp(-(((x - x2) / 46) ** 2 + ((y - y2 - 30) / 46) ** 2)) * 0.5);
      return [...c, 1];
    });
  }

  // ---- neck / collar
  P.over(rbox(720, S.shoulder - 12, 96, 54, 34), (x, y) => {
    const c = mix(S.shell, S.lo, 0.45);
    return [...c, 1];
  });

  if (masked) {
    // ---- knit balaclava over the whole head
    P.over(unionS(ellipse(hx, hy, hrx + 12, hry + 8), rbox(720, hy + hry + 50, 92, 74, 40), 20), (x, y) => {
      const ribs = 0.5 + 0.5 * Math.sin(x * 0.28 + Math.sin(y * 0.02) * 1.2);
      let c = mix(S.knit, S.knitHi, ribs * 0.55);
      const shade = 1 - Math.pow(Math.abs(x - hx) / (hrx + 30), 2) * 0.55;
      c = c.map(v => v * (0.72 + 0.28 * shade));
      // orange accent knit line
      const acc = smooth(0.55, 0.4, Math.abs((y - hy - 6) / 26) - 0.2);
      c = mix(c, [1, 0.35, 0.12], clamp(0, acc * 0.55, 1));
      return [...c, 1];
    });
    // goggles
    const { cx, cy, hx: gx, hy: gy } = S.gog;
    P.over(rbox(cx, cy, gx + 9, gy + 8, 32), (x, y) => {
      const t = clamp(0, (y - (cy - gy)) / (gy * 2), 1);
      return [...mix([0.14, 0.17, 0.22], [0.34, 0.39, 0.46], t * 0.7), 1];
    }); // frame
    const lens = rbox(cx, cy, gx, gy, 34);
    P.over(lens, (x, y) => {
      const t = clamp(0, (y - (cy - gy)) / (gy * 2), 1), u = clamp(0, (x - (cx - gx)) / (gx * 2), 1);
      let c = mix(S.goggle, S.goggleHi, smooth(0.05, 0.75, 1 - t));
      c = mix(c, S.frame, smooth(0.55, 1, t) * 0.5);
      // mirror sheen + reflection flash
      const sheen = Math.exp(-(((u - 0.34) * 2.6) ** 2 + ((t - 0.36) * 2.4) ** 2) * 3.2);
      c = mix(c, [1, 1, 1], sheen * (male ? 0.5 : 0.62));
      const flash = Math.exp(-(((u - 0.72) * 4.4) ** 2 + ((t - 0.72) * 5.6) ** 2) * 4.0);
      c = mix(c, [1, 0.96, 0.9], flash * 0.55);
      // centre bridge
      c = mix(c, S.frame, smooth(7, 3, Math.abs(x - cx)) * 0.85);
      return [...c, 1];
    });
    // goggle strap hugging the hood rim
    P.over(capsule(cx - gx - 14, cy + 2, cx - gx - 54, cy + 34, 10), () => [0.14, 0.17, 0.22, 1]);
    P.over(capsule(cx + gx + 14, cy + 2, cx + gx + 54, cy + 34, 10), () => [0.14, 0.17, 0.22, 1]);
  } else {
    // ---- bare head: hair, face, brows, eyes, nose, mouth
    P.over(ellipse(hx, hy - 6, hrx + 10, hry + 6),
      (x, y) => {
        const t = clamp(0, (y - (hy - hry)) / (hry * 2), 1);
        const u = clamp(0, (x - (hx - hrx)) / (hrx * 2), 1);
        let c = mix(S.hair, [0.05, 0.04, 0.03], smooth(0.3, 1, 1 - t) * 0.7);
        const sheen = Math.exp(-(((u - 0.3) * 2.2) ** 2 + ((t - 0.2) * 2.6) ** 2) * 3.0);
        c = mix(c, [0.42, 0.36, 0.32], sheen * 0.5);
        return [...c, 1];
      });
    P.over(ellipse(hx, hy + 12, hrx - 4, hry - 6), (x, y) => {
      const t = clamp(0, (y - (hy + 12 - hry + 6)) / ((hry - 6) * 2), 1);
      const u = clamp(0, (x - (hx - hrx + 4)) / ((hrx - 4) * 2), 1);
      let c = mix(S.skin, S.skinLo, smooth(0.35, 1, t) * 0.7);
      const cheek = Math.exp(-(((u - 0.28) * 3.4) ** 2 + ((t - 0.55) * 4.2) ** 2) * 2.4);
      c = mix(c, [0.95, 0.62, 0.55], cheek * 0.24);
      // brow ridge shadow
      c = mix(c, S.skinLo, smooth(0.55, 0.3, Math.abs(t - 0.36) * 6) * 0.22);
      return [...c, 1];
    });
    // brows + eyes
    for (const side of [-1, 1]) {
      P.over(capsule(hx + side * 40, hy - 6, hx + side * 74, hy - 12, 7), () => [...mix(S.hair, S.skinLo, 0.25), 1]);
      P.over(ellipse(hx + side * 52, hy + 14, 22, 11), () => [0.97, 0.96, 0.94, 1]);
      P.over(ellipse(hx + side * 52, hy + 14, 9, 9), () => [...mix([0.16, 0.19, 0.22], S.hair, 0.4), 1]);
      P.over(ellipse(hx + side * 52 + 3, hy + 11, 3.2, 3.2), () => [1, 1, 1, 1]);
    }
    // nose shadow and mouth
    P.over(ellipse(hx, hy + 46, 12, 18), () => [...mix(S.skinLo, S.skin, 0.35), 1]);
    P.over(capsule(hx - 26, hy + 76, hx + 26, hy + 76, 9), (x, y) => [...mix([0.62, 0.36, 0.34], S.skinLo, smooth(0.3, 0.9, (y - hy - 66) / 20) * 0.5), 1]);
    // neck gaiter (keeps the "balaclava" part interactive)
    P.over(rbox(720, hy + hry + 26, 84, 60, 40), (x, y) => {
      const ribs = 0.5 + 0.5 * Math.sin(x * 0.26);
      const c = mix([0.24, 0.27, 0.31], [0.44, 0.47, 0.51], ribs * 0.6);
      return [...c, 1];
    });
    // goggle strap resting on the hood rim above the head
    P.over(capsule(hx - hrx - 14, hy - hry + 46, hx - hrx - 52, hy - hry + 72, 9), () => [0.14, 0.17, 0.22, 1]);
    P.over(capsule(hx + hrx + 14, hy - hry + 46, hx + hrx + 52, hy - hry + 72, 9), () => [0.14, 0.17, 0.22, 1]);
  }

  // ---- collar roll behind the neck ----
  P.over(ellipse(720, S.shoulder + 14, shoulder(S.hem) * 0.62, 74), (x, y) => {
    let c = shellShade(x, y, S.shell, S.hi, S.lo, { cx: 720, cy: S.shoulder + 14, rimAmt: 0.05, bands: 0.05 });
    c = mix(c, S.lo, smooth(S.shoulder - 40, S.shoulder + 80, y) * 0.35);
    return [...c, 1];
  });

  // ---- hood front rim (in front of the head) ----
  P.over(xor(ellipse(S.hoodC[0], S.hoodC[1] - 10, S.hoodR[0] - 8, S.hoodR[1] - 6), ellipse(S.hoodC[0], S.hoodC[1] + 6, S.hoodR[0] - 62, S.hoodR[1] - 56)),
    (x, y) => {
      const t = clamp(0, (y - (S.hoodC[1] - S.hoodR[1])) / (S.hoodR[1] * 2), 1);
      let c = shellShade(x, y, S.shell, S.hi, S.lo, { cx: S.hoodC[0], cy: S.hoodC[1], rimAmt: 0.06, bands: 0.05 });
      c = mix(c, S.hi, 0.18 * smooth(0.2, 0.6, 1 - t));
      return [...c, 1];
    });

  // ---- sling / chest bag ----
  const bagY = male ? 666 : 748, bagX = male ? 862 : 856;
  // wide sling band from the right shoulder across the chest
  P.over(capsule(640, S.shoulder - 6, bagX - 30, bagY - 62, 30), (x, y) => {
    const c = mix(S.strap, [0.24, 0.29, 0.36], Math.exp(-(((x - 700) / 60) ** 2 + ((y - S.shoulder - 80) / 70) ** 2)) * 0.35);
    return [...c, 1];
  });
  P.over(rbox(bagX, bagY, male ? 134 : 102, male ? 96 : 108, 30), (x, y) => {
    let c = mix(S.bag, [0.02, 0.03, 0.05], smooth(bagY, bagY + 110, y) * 0.45);
    c = mix(c, [0.62, 0.68, 0.76], Math.exp(-(((x - bagX + 58) / 74) ** 2 + ((y - bagY - 50) / 64) ** 2)) * 0.30);
    // flap seam
    c = mix(c, [0.01, 0.02, 0.03], smooth(3, 1.2, Math.abs(y - bagY + 38)) * 0.75);
    // webbing pull tab
    const tab = rbox(bagX, bagY + 2, 15, 24, 7)(x, y);
    c = mix(c, [0.86, 0.91, 0.96], smooth(1.2, -1, tab) * 0.55);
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
    const inPrint = smooth(300, 360, y) * (1 - smooth(1180, 1240, y));
    const d = Math.hypot(x - cx + 6, y - 520);
    if (inPrint > 0 && d < 150) c = mix(c, mix([1, 0.26, 0.05], [1, 0.62, 0.28], smooth(0, 150, d) * 0.9), inPrint);
    if (inPrint > 0 && y > 300 && y < 1240) {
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
    c = mix(c, [0.85, 0.90, 0.96], Math.pow(edge, 2.4) * 0.55);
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
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const nx = x / W, ny = y / H;
      const n = tileNoise(x * 0.9, y * 0.9, W * 0.9, 5) * 0.62 + tileNoise(x * 2.6, y * 2.6, W * 2.6, 4) * 0.38;
      const shape = smooth(0.46, 0.74, n) * smooth(0, 0.18, ny) * (1 - smooth(0.55, 1, ny));
      const a = clamp(0, shape * 0.85, 0.9);
      if (a <= 0.004) continue;
      const i = (y * W + x) * 4;
      const shade = 0.72 + 0.28 * smooth(0.3, 0.9, n);
      P.d[i] = 0.82 * shade + 0.18; P.d[i + 1] = 0.86 * shade + 0.14; P.d[i + 2] = 0.91 * shade + 0.09;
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
