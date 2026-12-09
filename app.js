// HEXERA — unmask-trail hero for a Dar es Salaam cloth shop (rebuilt from the MONS prompt, rebranded)
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const q = location.search;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || q.includes("reduced");
  const stage = $("#stage"), wm = $("#wm"), band = wm.querySelector(".band"), card = $(".card"), hint = $(".hint");
  const imgA = $("#imgA"), canvas = $("#gl"), modelBox = $("#model"), tip = $("#tip"), spec = $("#spec");
  const MT = 32, MW = 1440, MH = 960;            // original plate geometry in frame px
  const modelAnchor = { x: MW / 2, y: 900 };    // keep the base of both outfits against the bottom of the scene
  const TW = 360, TH = 240;                       // trail buffer, same aspect as the model box
  const CROWN = 40;                               // plate y of the top of her head, in both looks
  const clamp = (a, v, b) => Math.max(a, Math.min(b, v));
  let s = 1, fx = 0, fy = 0, k = 1, tier = "L", modelScale = .87, tagOffset = 0;
  const scaleModelPoint = (x, y, factor) => [modelAnchor.x + (x - modelAnchor.x) * factor, modelAnchor.y + (y - modelAnchor.y) * factor];
  if (reduced) root.classList.add("done");

  // ---- valley layers: image px (1536×1024) → layer px (×0.96875), layer sits at frame (-24, 56) ----
  const LS = 1488 / 1536, LX = -24, LY = 200;
  const toLayer = ([x, y]) => [x * LS, y * LS];
  const imgToFrame = ([x, y]) => [x * LS + LX, y * LS + LY];
  // two real landmarks behind the collection: the harbour side and the city side
  // labels ride on the skyline the back plate actually draws (image px, 1536x1024)
  const PEAKS = [{ at: [366, 390], name: "Kariakoo", m: "Soko kuu", side: "left" }, { at: [1252, 358], name: "Bahari", m: "Indiani" }];
  // climb from the valley up the left face to Kibo, along the ridge behind the model and the board, up to Mawenzi
  // (the climb stays left of the kit tags: x < 262 below y 400)
  const ROUTE = [[96, 470], [150, 438], [205, 405], [250, 372], [300, 345], [348, 330], [390, 322], [520, 330], [620, 390], [780, 418], [950, 430], [1120, 420], [1260, 380], [1350, 336], [1420, 308]];
  function buildRoute() {
    const p = ROUTE.map(toLayer);
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {           // Catmull-Rom → cubic Bézier
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      d += ` C${c1.map(n => n.toFixed(1)).join(" ")} ${c2.map(n => n.toFixed(1)).join(" ")} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    for (const id of ["rtPath", "rtDraw", "rtTrail"]) document.getElementById(id).setAttribute("d", d);
    $("#walker").style.offsetPath = `path("${d}")`;
    $("#peaks").innerHTML = PEAKS.map(pk => { const [x, y] = imgToFrame(pk.at);
      return `<div class="peak rv${pk.side ? " lt" : ""}" data-x="${x}" data-y="${y}"><span><small class="lbl">${pk.name}</small><b>${pk.m}</b></span><i></i></div>`; }).join("");
    placePeaks();
  }
  function placePeaks() {   // dot on the summit, label above it (or to its left: .lt); left/top so the intro transform stays free
    document.querySelectorAll(".peak").forEach(el => {
      const lt = el.classList.contains("lt");
      el.style.left = el.dataset.x - (lt ? el.offsetWidth - 6 : el.offsetWidth / 2) + "px";
      el.style.top = el.dataset.y - el.offsetHeight + (lt ? 4 : 6) + "px";   // .lt: label above-left, so the incoming route passes under it
    });
  }
  function drawRoute() {
    const draw = $("#rtDraw"), len = draw.getTotalLength();
    draw.style.strokeDasharray = len; draw.style.strokeDashoffset = reduced ? 0 : len;
    if (reduced) { $("#rtTrail").style.display = "none"; return; }
    draw.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 2400, delay: 700, easing: "cubic-bezier(.45,0,.2,1)", fill: "both" });
    // the dot walks the dotted route and paints an orange trail behind it; at the summit it rests, the trail fades, repeat
    const trail = $("#rtTrail"), w = $("#walker"), loop = { duration: 10000, delay: 3000, iterations: Infinity, fill: "both" };
    trail.style.strokeDasharray = len;
    const go = { easing: "cubic-bezier(.45,.05,.4,1)" };
    trail.animate([{ strokeDashoffset: len, opacity: 1, ...go }, { strokeDashoffset: 0, opacity: 1, offset: .78 }, { strokeDashoffset: 0, opacity: 1, offset: .9 }, { strokeDashoffset: 0, opacity: 0 }], loop);
    w.animate([{ offsetDistance: "0%", opacity: 1, ...go }, { offsetDistance: "100%", opacity: 1, offset: .78 }, { offsetDistance: "100%", opacity: 1, offset: .9 }, { offsetDistance: "100%", opacity: 0 }], loop);
  }

  // ---- wordmark: tall HEXERA across the frame (ink x 40–1400, caps tall from TOP), measured for the font ----
  // ink spans x 40–1400: the same left edge as the logo and hint, the same right edge as the copy card
  const TOP = 96, INKL = 40, INKW = 1360, WORD = "HEXERA";
  const F0 = { fs: 560, l: 70, t: 60 };
  let ink = { l: 0, w: INKW / 560, top: .1, cap: .675 };
  function measureInk() {
    const c = document.createElement("canvas").getContext("2d");
    c.font = '900 100px "Anybody"'; c.fontStretch = "extra-expanded";   // Anybody 150 % width, 900 (owner: wide and heavy)
    let m = c.measureText(WORD);
    const ls = -.01, fs = INKW / ((m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 100 + (WORD.length - 1) * ls);   // the face itself fills the width
    wm.style.letterSpacing = ls + "em"; c.letterSpacing = ls * 100 + "px";
    m = c.measureText(WORD);
    const base = (100 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    ink = { l: -m.actualBoundingBoxLeft / 100, w: INKW / fs, top: (base - m.actualBoundingBoxAscent) / 100, cap: m.actualBoundingBoxAscent / 100 };
    F0.fs = fs; F0.l = INKL - ink.l * F0.fs; F0.t = TOP - ink.top * F0.fs;
    // glass tokens: one level (56 % down the caps), the label inset from F's left edge, the pass inset from N's right edge
    const capH = m.actualBoundingBoxAscent / 100, x = t => c.measureText(t).width / 100;
    const glyph = (pre, ch) => { const g = c.measureText(ch); return { l: x(pre) - g.actualBoundingBoxLeft / 100, w: (g.actualBoundingBoxRight + g.actualBoundingBoxLeft) / 100 }; };
    const f = glyph("", WORD[0]), n = glyph(WORD.slice(0, -1), WORD.slice(-1)), st = $("#wmGlass").style;
    st.setProperty("--gt", ink.top + capH * .56 + "em");
    st.setProperty("--g1l", f.l + .05 + "em"); st.setProperty("--g2l", n.l + n.w - .05 - .55 + "em");
  }
  // leader lines from each kit pill's real edge to its target point (pill width depends on the font and on s)
  function drawLeaders() {
    // a right-side pill never runs past the visible right edge (wide crops in L, S); it slides left over the board instead
    const visR = (innerWidth - fx) / s - 16 / s - tagOffset;
    document.querySelectorAll('.tag[data-side="left"]').forEach(t => { t.dataset.x ??= parseFloat(t.style.left); t.style.left = Math.min(+t.dataset.x, visR - t.offsetWidth) + "px"; });
    $("#leaders").innerHTML = [...document.querySelectorAll(".tag")].map(t => {
      const target = t.dataset.to.split(",").map(Number), left = t.dataset.side === "left";
      const [targetX, ty] = left ? target : scaleModelPoint(...target, modelScale);
      const tx = targetX - tagOffset;
      const x0 = left ? t.offsetLeft - 2 : t.offsetLeft + t.offsetWidth + 2, y = t.offsetTop + t.offsetHeight / 2, x1 = x0 + (left ? -26 : 26);
      return `<path d="M${x0} ${y} H${x1} L${tx} ${ty}"/><circle cx="${tx}" cy="${ty}" r="4" fill="var(--acc)" stroke="none"/>`;
    }).join("");
  }

  // ---- three-tier scaling ----
  function layout() {
    const vw = innerWidth, vh = innerHeight, ar = vw / vh;
    tier = ar < 1.05 ? "P" : vh < 560 ? "S" : "L";
    root.classList.remove("tier-L", "tier-S", "tier-P"); root.classList.add("tier-" + tier);
    let colR = 0, colw = 0, pTop = TOP;
    if (tier === "L") {
      // deviation from the prompt (owner: no empty sky band on taller screens): below 16:10 the scene scales up to the height
      // (up to 1.25× the width fit), crops the sides evenly and the wordmark refits into the visible width
      s = ar >= 1.6 ? vw / 1440 : Math.min(vh / 900, vw / 1440 * 1.25);
      fx = Math.min(0, (vw - 1440 * s) / 2); fy = Math.max(0, vh - 900 * s); k = Math.min(vw / 1440, vh / 900);
    }
    else if (tier === "S") { s = vh / 900; fx = .64 * vw - 700 * s; fy = 0; k = s; colw = clamp(190, fx + 300 * s - 32, 330); colR = 16 + colw; }
    else {
      k = Math.min(1, vw / 900); root.style.setProperty("--k", k);
      const cardH = card.offsetHeight, hintH = hint.offsetHeight, stackBottom = 64 + cardH + 10 + hintH + 12;
      root.style.setProperty("--hintTop", 64 + cardH + 10);
      s = Math.min(vw / 420, (vh - stackBottom) / 780, vw / 900 * 1.9); fx = vw / 2 - 705 * s; fy = vh - 900 * s;
      pTop = Math.max(TOP, (stackBottom - fy) / s + 6);   // tall caps start below the card stack
    }
    let wmFs = F0.fs, wmL = F0.l, wmT = F0.t, clx = 0, crx = 0;
    if (tier !== "L" || fx < 0) {
      const pad = tier === "L" ? 40 * k : 20;   // L keeps the 40 px margin line
      const wL = (colR - fx + pad) / s, wR = (vw - fx - pad) / s, avail = wR - wL;
      wmFs = F0.fs * Math.min(1, avail / INKW);
      wmL = wL + (avail - ink.w * wmFs) / 2 - ink.l * wmFs; wmT = pTop - ink.top * wmFs;
      clx = -fx / s; crx = (vw - fx) / s - 1440;
    }
    tagOffset = Math.max(0, (colR - fx) / s + 16 / s - 255);
    modelScale = tier === "P" ? .90 : .87;
    let [modelLeft, modelTop] = scaleModelPoint(0, MT, modelScale);
    // On a phone the copy card, the hint and the wordmark all stack above her, and the caps
    // used to land across her face. Reserve the caps a clean band and move the figure down
    // until her crown clears it — she is then cropped at the ankle, which reads as a
    // foreground figure instead of a collision. Only ever moves her down, never up.
    if (tier === "P") {
      const crown = modelTop + CROWN * modelScale;
      const clear = wmT + ink.cap * wmFs + 14;
      if (crown < clear) modelTop += clear - crown;
    }
    root.classList.toggle("narrow", (tier === "P" && vw < 640) || (tier === "S" && vw < 700));
    const v = { "--s": s, "--fx": fx, "--fy": fy, "--k": k, "--colw": colw, "--clx": clx, "--crx": crx, "--tagx": tagOffset, "--wmfs": wmFs, "--wml": wmL, "--wmt": wmT,
      "--model-left": modelLeft + "px", "--model-top": modelTop + "px", "--model-width": MW * modelScale + "px", "--model-height": MH * modelScale + "px" };
    for (const n in v) root.style.setProperty(n, v[n]);
    placePeaks(); drawLeaders();   // label and pill sizes depend on s
    if (gl) sizeGL();
  }

  // ---- WebGL unmask ----
  let gl = null, uTime, uTx, texA, texB, texT, t0 = performance.now();
  const trail = document.createElement("canvas"); trail.width = TW; trail.height = TH;
  const tctx = trail.getContext("2d");
  tctx.fillStyle = "#000"; tctx.fillRect(0, 0, TW, TH);
  const VS = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const FS = `precision mediump float;varying vec2 vUv;uniform sampler2D uA,uB,uT;uniform float uTime;uniform vec2 uTx;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float T(vec2 uv){return texture2D(uT,uv).r;}
void main(){
  vec2 uv=vUv;vec4 A=texture2D(uA,uv),B=texture2D(uB,uv);
  float nz=vn(uv*vec2(14.,9.3)+uTime*vec2(.35,-.2))*.55+vn(uv*vec2(34.,22.)-uTime*.5)*.45;
  float tr=T(uv)+(nz-.5)*.16;
  float m=smoothstep(.40,.47,tr);
  vec4 c=mix(A,B,m);
  vec2 d=uTx*1.6;
  float gx=T(uv+vec2(d.x,0.))-T(uv-vec2(d.x,0.)),gy=T(uv+vec2(0.,d.y))-T(uv-vec2(0.,d.y));
  float edge=smoothstep(.012,.07,length(vec2(gx,gy)));
  float glow=edge*(1.-smoothstep(0.,.2,abs(tr-.43)));
  float line=edge*smoothstep(.405,.43,tr)*(1.-smoothstep(.43,.455,tr));
  vec3 acc=vec3(1.,.353,.122);
  vec3 rgb=mix(c.rgb,acc,glow*.78);
  rgb=mix(rgb,vec3(1.,.9,.82),line*.9);
  rgb+=acc*glow*glow*.25;
  gl_FragColor=vec4(rgb*c.a,c.a);
}`;
  function initGL(a, b) {
    if (q.includes("nogl")) return false;
    const g = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!g) return false;
    const sh = (type, src) => { const o = g.createShader(type); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    const tex = (unit, src, name) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t);
      for (const [p, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, p, v);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.uniform1i(g.getUniformLocation(pr, name), unit); return t; };
    texA = tex(0, a, "uA"); texB = tex(1, b, "uB"); texT = tex(2, trail, "uT");
    uTime = g.getUniformLocation(pr, "uTime"); uTx = g.getUniformLocation(pr, "uTx");
    g.uniform2f(uTx, 1 / TW, 1 / TH);
    g.clearColor(0, 0, 0, 0);
    gl = g; sizeGL();
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; modelBox.classList.remove("gl"); });
    return true;
  }
  function setTextures(a, b) {
    for (const [unit, t, src] of [[0, texA, a], [1, texB, b]]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  }
  function sizeGL() {
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(Math.min(2048, MW * modelScale * s * dpr));
    canvas.width = w; canvas.height = Math.round(w * MH / MW);
    gl.viewport(0, 0, canvas.width, canvas.height); draw();
  }
  function draw() {
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail);
    gl.uniform1f(uTime, (performance.now() - t0) / 1000);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // trail stamping and decay
  let energy = 0, last = 0, raf = 0, prev = null;
  function stamp(x, y) {
    if (prev && Math.hypot(x - prev.x, y - prev.y) > 70) prev = null;   // a jump starts a new trail instead of streaking
    const p0 = prev || { x, y }, d = Math.hypot(x - p0.x, y - p0.y), r = 24 + 10 * Math.min(1, d / 18), n = Math.max(1, Math.ceil(d / (r * .25)));
    tctx.globalCompositeOperation = "lighter";
    for (let i = 1; i <= n; i++) {
      const px = p0.x + (x - p0.x) * i / n, py = p0.y + (y - p0.y) * i / n, g = tctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.6, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
      tctx.fillStyle = g; tctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
    prev = { x, y }; energy = 1;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    raf = 0; const dt = Math.min(64, now - last); last = now;
    tctx.globalCompositeOperation = "source-over";
    tctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(.05, dt / 850)})`; tctx.fillRect(0, 0, TW, TH);
    energy *= Math.pow(.05, dt / 900);
    if (energy > .004) raf = requestAnimationFrame(tick);
    else { tctx.fillStyle = "#000"; tctx.fillRect(0, 0, TW, TH); prev = null; }
    draw();
  }

  // ---- magnetic repel parallax ----
  const L = (sel, d, unit) => [...document.querySelectorAll(sel)].map(el => ({ el, d, unit }));
  const layers = [...L("#front", 22), ...L("#back, #peaks", 6), /* peak labels ride with their mountains; kit tags stay still so their dots stay on the hood and shell */ ...L("#deco", 18), ...L("#wm, #wmGlass", 14), ...L("#g1, #g2", 9), ...L("#tex", 8, "k"), ...L(".card, .hint", 7, "k")];
  let tx = 0, ty = 0, cx = 0, cy = 0, praf = 0, plast = 0;
  function setTarget(x, y) { if (reduced) return; tx = x; ty = y; if (!praf) { plast = performance.now(); praf = requestAnimationFrame(ptick); } }
  function ptick(now) {
    const a = 1 - Math.exp(-(now - plast) / 220); plast = now;
    cx += (tx - cx) * a; cy += (ty - cy) * a;
    for (const { el, d, unit } of layers) { const m = unit ? d * k : d; el.style.translate = `${(-cx * m).toFixed(2)}px ${(-cy * m * .7).toFixed(2)}px`; }
    praf = Math.abs(tx - cx) + Math.abs(ty - cy) > .0005 ? requestAnimationFrame(ptick) : 0;
  }

  // ---- kit pieces (frame px, first match wins), measured on the shop plates ----
  const inEl = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const inR = (x, y, x0, x1, y0, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  // ---- looks: swipe / drag / arrow keys / the pager switch the whole outfit, its board, copy, tags and specs ----
  const BOARD_HIT = (x, y) => inR(x, y, 955, 1215, 345, 850);   // the bolt of cloth beside her arm
  const LOOKS = [
    // hit boxes measured on the cut-out plates, in plate pixels (1440x960, head top 40, feet 940)
    { a: "assets/img/a.webp", b: "assets/img/b.webp", board: "assets/img/board.webp", thumb: "50% 22%", eb: "Mkusanyiko wa kanga", h1: "Kanga halisi<br>Za Kariakoo",
      tags: ["HEX 01 · Kilemba", "HEX 02 · Kanga", "HEX 03 · Boti"], to: ["745,120", "700,430", "1120,700"],
      pieces: [
        // measured on the indigo plate: kilemba 695-786 x 0-120, vito 698-774 x 140-190,
        // kanga 580-860 x 225-600, mkono wa bega 596-660 x 290-440, mikono 580-605 / 835-860 x 380-600
        { name: "KILEMBA", hit: (x, y) => inEl(x, y, 740, 78, 62, 60), specs: ["Kitambaa cha kitenge, kimefungwa kwa mkono", "Rangi ya indigo isiyofifia kwa kufuliwa", "Kimo kimoja, kinatoshea kichwa chochote"] },
        { name: "VITO VYA DHABABU", hit: (x, y) => inEl(x, y, 736, 165, 46, 26), specs: ["Dhababu halisi, si mchongo", "Pete ndogo ya kuzungushia sikio", "Jozi moja kwenye sanduku dogo"] },
        { name: "MKOBALI WA BEGA", hit: (x, y) => inR(x, y, 596, 664, 290, 440), specs: ["Ngozi laini ya mbuzi", "Inatoshea simu, pasi na pochi", "Kamba inayorekebishwa"] },
        { name: "MKANO WA KANGA", hit: (x, y) => inR(x, y, 690, 770, 232, 470), specs: ["Kifundo cha mkono, hakihitaji pini", "Hufungwa mara moja na kubaki imara", "Unaweza kuifungua kwa mkono mmoja"] },
        { name: "KANGA YA INDIGO", hit: (x, y) => inR(x, y, 580, 860, 225, 600), specs: ["Kanga ya pamba, urefu wa mita mbili", "Rangi ya indigo na pindo la cream", "Inakuja na ujumbe wake uliopigwa"] },
        { name: "BOTI YA KITAMBAA", hit: BOARD_HIT, specs: ["Kitenge kilichokunjwa, tayari kukatwa", "Mita sita kwa shuka moja", "Pindo lililoshonwa kwa mkono"] },
      ] },
    { a: "assets/img/m-a.webp", b: "assets/img/m-b.webp", board: "assets/img/board2.webp", thumb: "50% 20%", eb: "Mkusanyiko wa kitenge", h1: "Kitenge cha kushonwa<br>Kwa mkono",
      tags: ["HEX 04 · Kilemba", "HEX 05 · Shuka", "HEX 06 · Boti"], to: ["722,110", "700,340", "1120,700"],
      pieces: [
        // kilemba 665-777 x 0-130, shuka 567-872 x 200-690, vito 660-786 x 140-190,
        // mikono 567-600 and 850-872 x 330-690, viatu 674-763 x 870-940
        { name: "KILEMBA", hit: (x, y) => inEl(x, y, 720, 84, 64, 62), specs: ["Kitenge kikubwa cha rangi ya mchanga", "Kimefungwa kwa mkono, hakihitaji pini", "Kinaenda na shuka"] },
        { name: "VITO VYA DHABABU", hit: (x, y) => inEl(x, y, 722, 170, 52, 26), specs: ["Dhababu halisi", "Pete ndogo ya kuzungushia sikio", "Jozi moja kwenye sanduku dogo"] },
        { name: "SHUKA YA KITENGE", hit: (x, y) => inR(x, y, 590, 850, 210, 690), specs: ["Kitenge cha pamba, kilichoshonwa kwa mkono", "Kifua kilichobana, sketi yenye mikunjo", "Rangi ya mchanga na kahawia"] },
        { name: "MIKONO YA SHUKA", hit: (x, y) => inR(x, y, 567, 620, 240, 330) || inR(x, y, 820, 872, 240, 330), specs: ["Mikono mifupi ya kifua", "Mshono wa ndani usioonekana", "Haishiki jasho"] },
        { name: "VIATU VYA NGOZI", hit: (x, y) => inR(x, y, 660, 790, 860, 945), specs: ["Ngozi laini ya ng'ombe", "Nyayo laini ya mpira", "Saizi 36 hadi 42"] },
        { name: "BOTI YA KITAMBAA", hit: BOARD_HIT, specs: ["Kitenge kilichokunjwa, tayari kukatwa", "Mita sita kwa shuka moja", "Pindo lililoshonwa kwa mkono"] },
      ] },
  ];
  // ?look=2 opens the second outfit, so a shared URL can point at it
  const wantLook = Math.min(LOOKS.length - 1, Math.max(0, (parseInt(new URLSearchParams(location.search).get("look"), 10) || 1) - 1));
  let look = 0, PIECES = LOOKS[0].pieces;
  const toFrame = e => [(e.clientX - fx) / s, (e.clientY - fy) / s];
  const pieceAt = e => {
    const [x, y] = toFrame(e);
    // the plate is painted at scaleModelPoint(0, MT, modelScale) and scaled by modelScale, so a
    // click maps to plate pixels through the opposite transform. The boxes are measured on the
    // 1440x960 plates, which keeps them independent of the tier (.87 / .90).
    const ml = 720 * (1 - modelScale), mt = 900 - (900 - MT) * modelScale;
    const plateX = (x - ml) / modelScale, plateY = (y - mt) / modelScale;
    return PIECES.find(piece => piece.hit === BOARD_HIT ? piece.hit(x, y) : piece.hit(plateX, plateY));
  };
  const overHud = e => e.target.closest && e.target.closest(".card, .hint, nav, .logo");

  let hovered = null;
  function showTip(e, p) {
    if (p !== hovered) { hovered = p; tip.firstElementChild.textContent = p ? p.name : ""; tip.classList.toggle("on", !!p); stage.classList.toggle("hot", !!p); }
    if (!p) return;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + 18, y = e.clientY + 16;
    if (x + w > innerWidth - 8) x = e.clientX - 18 - w;
    if (y + h > innerHeight - 8) y = e.clientY - 16 - h;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }
  function openSpec(e, p) {
    spec.querySelector("h2").textContent = p.name;
    spec.querySelector("ul").innerHTML = p.specs.map(t => `<li>${t}</li>`).join("");
    const w = 260, h = spec.offsetHeight;
    let x, y;
    if (innerWidth < 640) { x = (innerWidth - w) / 2; y = innerHeight - h - 16; }
    else { x = clamp(8, e.clientX + 20, innerWidth - w - 8); y = clamp(8, e.clientY - h / 2, innerHeight - h - 8); if (e.clientX + 20 + w > innerWidth - 8) x = clamp(8, e.clientX - 20 - w, innerWidth - w - 8); }
    spec.style.left = x + "px"; spec.style.top = y + "px";
    spec.classList.add("on"); tip.classList.remove("on"); hovered = null;
  }
  const closeSpec = () => spec.classList.remove("on");
  spec.querySelector("button").addEventListener("click", closeSpec);
  addEventListener("keydown", e => { if (e.key === "Escape") closeSpec(); });

  let down = false;
  stage.addEventListener("pointerdown", e => { down = true; if (e.pointerType !== "mouse") prev = null; onMove(e); });
  addEventListener("pointerup", e => { down = false; prev = null; if (e.pointerType !== "mouse") setTarget(0, 0); });
  stage.addEventListener("pointerleave", () => { setTarget(0, 0); showTip(null, null); prev = null; });
  stage.addEventListener("pointermove", onMove);
  function onMove(e) {
    setTarget(clamp(-1, e.clientX / innerWidth * 2 - 1, 1), clamp(-1, e.clientY / innerHeight * 2 - 1, 1));
    if (e.pointerType === "mouse") showTip(e, overHud(e) ? null : pieceAt(e));
    if (!gl || reduced || (e.pointerType !== "mouse" && !down)) return;
    const [x, y] = scaleModelPoint(...toFrame(e), 1 / modelScale);
    stamp(x / MW * TW, (y - MT) / MH * TH);
  }
  stage.addEventListener("click", e => {
    if (swiped) { swiped = false; return; }   // the end of a swipe is not a click on a piece
    if (overHud(e)) return;
    const p = pieceAt(e);
    p ? openSpec(e, p) : closeSpec();
  });

  // look switching: the outgoing look slides away, the next one slides in from the other side (board travels further)
  const lookImgs = LOOKS.map(L => { const a = new Image(), b = new Image(); a.src = L.a; b.src = L.b; return { a, b }; });
  let switching = false, swiped = false;
  function applyLook(i) {
    const L = LOOKS[i]; look = i; PIECES = L.pieces;
    imgA.src = L.a; $("#board img").src = L.board;
    card.querySelector(".ebt").textContent = L.eb; card.querySelector("h1").innerHTML = L.h1;
    // the model is a woman in both looks, so the Kiswahili hint does not need to change with the look
    $("#hintT").textContent = "Pitisha kidole usoni kufichua";
    document.querySelectorAll(".tag").forEach((t, j) => { t.textContent = L.tags[j]; t.dataset.to = L.to[j]; });
    const demo = $(".hint .demo"); demo.style.setProperty("--ta", `url(${L.a})`); demo.style.setProperty("--tb", `url(${L.b})`); demo.style.setProperty("--tp", L.thumb);
    $("#pagerN").textContent = String(i + 1).padStart(2, "0");
    try { const u = new URL(location.href); if (i) u.searchParams.set("look", String(i + 1)); else u.searchParams.delete("look");
      history.replaceState(null, "", u); } catch {}
    if (gl) setTextures(lookImgs[i].a, lookImgs[i].b);
    tctx.globalCompositeOperation = "source-over"; tctx.fillStyle = "#000"; tctx.fillRect(0, 0, TW, TH); prev = null; draw();
    drawLeaders(); closeSpec();
  }
  async function go(dir, want) {
    if (switching) return;
    const n = want ?? (look + dir + LOOKS.length) % LOOKS.length;
    if (n === look) return;
    switching = true;
    await Promise.all([lookImgs[n].a.decode(), lookImgs[n].b.decode()]).catch(() => {});
    if (reduced) { applyLook(n); switching = false; return; }
    const parts = [[modelBox, 90], [$("#board"), 160], [card.querySelector("h1"), 30], [card.querySelector(".ebt"), 30], [$("#tags"), 50]];
    const outs = parts.map(([el, d]) => el.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * d}px)`, opacity: 0 }], { duration: 300, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }));
    await Promise.all(outs.map(a => a.finished));
    applyLook(n);
    const ins = parts.map(([el, d], k) => el.animate([{ transform: `translateX(${dir * d}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: k * 40, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
    outs.forEach(a => a.cancel());
    await Promise.all(ins.map(a => a.finished));
    switching = false;
  }
  document.querySelectorAll(".pager button").forEach(b => b.addEventListener("click", () => go(+b.dataset.dir)));
  // nav: Mlima / Njia jump to a look (same transition as the pager)
  document.querySelectorAll("nav a[data-look]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(0, +a.dataset.look); }));
  addEventListener("keydown", e => { if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); });
  // swipe (touch) or drag (mouse): a quick, mostly horizontal stroke; slow strokes keep unmasking
  let sx0 = 0, sy0 = 0, st0 = 0;
  stage.addEventListener("pointerdown", e => { sx0 = e.clientX; sy0 = e.clientY; st0 = performance.now(); }, true);
  addEventListener("pointerup", e => {
    const dx = e.clientX - sx0, dy = e.clientY - sy0, quick = performance.now() - st0 < 700;
    if (st0 && quick && Math.abs(dx) > 70 && Math.abs(dx) > 1.6 * Math.abs(dy)) { swiped = true; go(dx < 0 ? 1 : -1); }
    st0 = 0;
  });
  // trackpad: a horizontal two-finger swipe; vertical wheel is never taken
  let wx = 0, wt = 0;
  addEventListener("wheel", e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    wx += e.deltaX; clearTimeout(wt); wt = setTimeout(() => (wx = 0), 220);
    if (Math.abs(wx) > 60) { go(wx > 0 ? 1 : -1); wx = 0; }
  }, { passive: true });

  // ---- opening ----
  const anim = (el, kf, o) => el && el.animate(kf, { fill: "both", ...o });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ld = $("#ld"), word = ld.querySelector(".w"), bar = ld.querySelector(".bar");
  let strips = [];
  if (!reduced) {
    for (let i = 0; i < 10; i++) { const d = document.createElement("div"); d.className = "st"; d.style.top = i * 10 + "%"; ld.prepend(d); strips.push(d); }
    word.innerHTML = [...WORD].map((c, i) => `<span>${i ? "" : `<span class="gh">${c}</span>`}${c}</span>`).join("");
    [...word.children].forEach((sp, i) => anim(sp, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .2, offset: .5 }, { opacity: 1 }], { duration: 200, delay: 40 + i * 70, easing: "steps(4)" }));
    word.firstElementChild.animate([{ transform: "translate(-6px,-4px)" }, { transform: "translate(-6px,-4px)" }], { duration: 120, delay: 300 });
    anim(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(.8)" }], { duration: 420, easing: "cubic-bezier(.3,.6,.3,1)" });
  } else ld.remove();

  const failsafe = setTimeout(() => { root.classList.add("done"); ld.remove(); }, 5000);
  const imgB = new Image(); imgB.src = "assets/img/b.webp";
  Promise.all([imgA.decode(), imgB.decode(), document.fonts.load('800 100px "Bricolage"'), document.fonts.load('600 12px "Instrument"'), document.fonts.ready, wait(reduced ? 0 : 420)])
    .catch(() => {})
    .then(async () => {
      if (wantLook) applyLook(wantLook);
      measureInk(); layout(); buildRoute();
      if (reduced) drawRoute();
      try { if (!reduced && initGL(imgA, imgB)) modelBox.classList.add("gl"); } catch (err) { console.warn(err); }
      if (reduced) { clearTimeout(failsafe); return; }
      await anim(bar, [{ transform: "scaleX(.8)" }, { transform: "scaleX(1)" }], { duration: 90 }).finished;
      intro();
    });

  function intro() {
    anim(word, [{ opacity: 1 }, { opacity: 0 }], { duration: 60 });
    anim(bar, [{ opacity: 1 }, { opacity: 0 }], { duration: 80 });
    strips.forEach((st, i) => anim(st, [{ transform: "none" }, { transform: `translateX(${i % 2 ? 104 : -104}%)` }], { duration: 260, delay: Math.random() * 170, easing: "cubic-bezier(.7,0,.3,1)" }));
    // wordmark slice glitch
    const slices = [];
    for (let j = 0; j < 6; j++) {
      const sl = band.cloneNode(true); sl.className = "slice";
      sl.style.clipPath = `inset(${(j / 6 * 100).toFixed(2)}% 0 ${((5 - j) / 6 * 100).toFixed(2)}% 0)`;
      wm.insertBefore(sl, band); slices.push(sl);
      const off = (40 + Math.random() * 90) * (Math.random() < .5 ? -1 : 1);
      anim(sl, [{ opacity: 0, transform: `translateX(${off}px)` }, { opacity: 1, transform: `translateX(${-off * .25}px)`, offset: .6 }, { opacity: 1, transform: "none" }], { duration: 360, delay: 60, easing: "steps(5)" });
    }
    setTimeout(() => anim(band, [{ opacity: 1 }, { opacity: 1 }], { duration: 1 }), 440);
    setTimeout(() => slices.forEach(sl => sl.remove()), 520);
    anim(modelBox, [{ opacity: 0, filter: "brightness(1.9) contrast(.6)" }, { opacity: 1, filter: "none" }], { duration: 420, delay: 120, easing: "cubic-bezier(.2,.7,.2,1)" });
    // the two orange discs rise and swell into place
    // valley: back plate settles from slightly larger, the pine band rises a little, then the route draws itself
    anim($("#back"), [{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], { duration: 1100, delay: 40, easing: "cubic-bezier(.2,.8,.2,1)" });
    anim($("#front"), [{ opacity: 0, transform: "translateY(60px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 160, easing: "cubic-bezier(.2,.8,.2,1)" });
    anim($("#board"), [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
    drawRoute();
    const hud = [".logo", "nav", ".maker", "#deco", "#g1", "#g2", ".tag:nth-of-type(1)", ".tag:nth-of-type(2)", ".tag:nth-of-type(3)", "#tags svg", ".peak", ".card", ".hint"];
    hud.forEach((sel, i) => document.querySelectorAll(sel).forEach(el => {
      const dy = el.matches(".card, .hint") ? 14 : 8, fade = el.matches("nav");
      anim(el, fade ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: 360 + i * 55, easing: "cubic-bezier(.16,.84,.24,1)" });
    }));
    anim($("#tex"), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 60 });
    setTimeout(() => { ld.remove(); clearTimeout(failsafe); root.classList.add("done"); }, 700);
  }

  // the maker strip is centred under the nav pill; hide it when the viewport is too narrow to hold it
  // (JS clamp is (min, value, max) — the CSS centring is left alone)
  function fitMaker() {
    const m = document.querySelector(".maker"); if (!m) return;
    const w = m.getBoundingClientRect().width || m.scrollWidth;
    m.style.display = w > innerWidth - 24 ? "none" : "";
  }

  addEventListener("resize", layout);
  addEventListener("resize", fitMaker);
  layout();
  fitMaker();
})();
