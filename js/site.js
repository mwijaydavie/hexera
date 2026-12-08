// Altraware site behaviour. One rAF loop for scroll work; everything degrades without it.
// No dependencies, no network calls — a brief never leaves the page until the visitor
// chooses to open WhatsApp.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (lo, v, hi) => (v < lo ? lo : v > hi ? hi : v);

  const year = document.getElementById('yr');
  if (year) year.textContent = new Date().getFullYear();

  /* ── nav theme: keep the bar legible over night sections ─────────────── */
  const navEl = document.querySelector('.nav');
  const nightSections = [...document.querySelectorAll('.on-night')];
  if (navEl && nightSections.length) {
    const barMid = () => (navEl.querySelector('.nav-inner')?.getBoundingClientRect() || { top: 0, height: 48 }).height / 2 + (navEl.getBoundingClientRect().top || 0);
    const sync = () => {
      const mid = barMid();
      const over = nightSections.some(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
      navEl.dataset.theme = over ? 'night' : 'paper';
    };
    addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }

  /* ── pointer glow on hover cards ─────────────────────────────────────── */
  if (fine.matches) {
    for (const card of document.querySelectorAll('.card--hover')) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    }
  }

  /* ── home carousel ───────────────────────────────────────────────────── */
  const carousel = document.querySelector('.home-carousel');
  if (carousel) {
    const slides = [...carousel.querySelectorAll('.carousel-slide')];
    const tabs = [...carousel.querySelectorAll('[data-tab]')];
    const counter = document.getElementById('slideN');
    let at = 0, timer = 0;
    const show = (i) => {
      at = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        const on = k === at;
        s.classList.toggle('is-on', on);
        s.setAttribute('aria-hidden', String(!on));
      });
      tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === at)));
      if (counter) counter.textContent = String(at + 1).padStart(2, '0');
    };
    const play = () => {
      if (reduced.matches) return;
      clearInterval(timer);
      timer = setInterval(() => show(at + 1), 6500);
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); play(); }));
    carousel.addEventListener('pointerenter', () => clearInterval(timer));
    carousel.addEventListener('pointerleave', play);
    play();
  }

  /* ── work filters ────────────────────────────────────────────────────── */
  const grid = document.getElementById('workGrid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.work-card')];
    const count = document.getElementById('workCount');
    for (const btn of document.querySelectorAll('.filter')) {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        for (const b of document.querySelectorAll('.filter')) {
          const on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        }
        let shown = 0;
        for (const c of cards) {
          const on = cat === 'All' || c.dataset.cat === cat;
          c.hidden = !on;
          if (on) shown++;
        }
        if (count) count.textContent = shown;
        grid.classList.remove('is-filtering');
        void grid.offsetWidth;
        grid.classList.add('is-filtering');
      });
    }
  }

  /* ── pricing estimator (same arithmetic the studio publishes) ────────── */
  const form = document.getElementById('estimator');
  if (form) {
    const fmt = (n) => 'TSh ' + Math.round(n).toLocaleString('en-US');
    const baseInputs = [...form.querySelectorAll('input[name="base"]')];
    const addons = [...form.querySelectorAll('input[name="addon"]')];
    const vat = document.getElementById('calcVat');
    const out = {
      range: document.getElementById('calcRange'), time: document.getElementById('calcTime'),
      base: document.getElementById('calcBase'), addons: document.getElementById('calcAddons'),
      count: document.getElementById('calcCount'), sub: document.getElementById('calcSub'),
      buf: document.getElementById('calcBuf'), top: document.getElementById('calcTop'),
      vat: document.getElementById('calcVatOut'), cta: document.getElementById('calcCta'),
    };
    const bases = {
      website: { base: 350000, weeks: '1–2 weeks', label: 'Website' },
      app: { base: 800000, weeks: '3–6 weeks', label: 'Web / Mobile app' },
      system: { base: 1200000, weeks: '6–10 weeks', label: 'Business system' },
    };
    const calc = () => {
      const picked = baseInputs.find(i => i.checked)?.value || 'website';
      const b = bases[picked];
      const pickedAddons = addons.filter(a => a.checked);
      const add = pickedAddons.reduce((s, a) => s + Number(a.dataset.price), 0);
      const sub = b.base + add;
      const buffer = Math.round(sub * 0.18);
      const top = sub + buffer;
      const withVat = vat?.checked ? 1.18 : 1;
      out.base.textContent = fmt(b.base);
      out.addons.textContent = fmt(add);
      out.count.textContent = pickedAddons.length;
      out.sub.textContent = fmt(sub);
      out.buf.textContent = fmt(buffer);
      out.top.textContent = fmt(top);
      out.range.textContent = `${fmt(sub * withVat)} – ${fmt(top * withVat)}`;
      out.time.textContent = `~${b.weeks} · indicative timeline`;
      out.vat.textContent = vat?.checked ? fmt(top * 0.18) + ' added' : 'not included';
      const summary = `I'm interested in a ${b.label.toLowerCase()} project (${fmt(sub * withVat)} – ${fmt(top * withVat)}). Features: ${pickedAddons.length ? pickedAddons.map(a => a.closest('label').querySelector('b').textContent.toLowerCase()).join(', ') : 'standard'}; VAT ${vat?.checked ? 'included' : 'not included'}.`;
      out.cta.href = 'contact.html?package=' + picked + '&estimate=' + encodeURIComponent(summary);
    };
    form.addEventListener('change', calc);
    form.addEventListener('input', calc);
    calc();
  }

  /* ── process rail fills as you scroll ────────────────────────────────── */
  const phases = document.getElementById('phases');
  if (phases) {
    const bar = document.getElementById('phaseProgress');
    const items = [...phases.querySelectorAll('.phase')];
    const draw = () => {
      const r = phases.getBoundingClientRect();
      const vh = innerHeight;
      const p = clamp(0, (vh * 0.62 - r.top) / (r.height - vh * 0.1), 1);
      if (bar) bar.style.transform = `scaleY(${p.toFixed(4)})`;
      items.forEach((el, i) => {
        const t = el.getBoundingClientRect();
        el.classList.toggle('is-on', t.top < vh * 0.72);
        el.style.setProperty('--i', i);
      });
    };
    addEventListener('scroll', draw, { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  /* ── scroll reveals, shared IntersectionObserver ─────────────────────── */
  const revealEls = [...document.querySelectorAll('.rv')];
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (const el of revealEls) io.observe(el);
    // anything already in view on load shows immediately
    requestAnimationFrame(() => {
      for (const el of revealEls) if (el.getBoundingClientRect().top < innerHeight * 0.95) el.classList.add('in');
    });
  } else {
    for (const el of revealEls) el.classList.add('in');
  }

  /* ── contact brief: four steps, message built locally, WhatsApp only on send ── */
  const brief = document.getElementById('brief');
  if (brief) {
    const panels = [...brief.querySelectorAll('.brief-panel')];
    const steps = [...brief.querySelectorAll('.brief-steps li')];
    const stepN = document.getElementById('stepN');
    const barEl = document.getElementById('briefBar');
    const back = document.getElementById('briefBack');
    const next = document.getElementById('briefNext');
    const hint = document.getElementById('briefHint');
    const send = document.getElementById('briefSend');
    const review = document.getElementById('briefReview');
    const val = (id) => (document.getElementById(id)?.value || '').trim();
    const checked = (id) => !!document.getElementById(id)?.checked;
    let step = 0;

    // pre-select a package from ?package=
    const wanted = new URLSearchParams(location.search).get('package');
    const map = {
      websites: 'Website', apps: 'Web / Mobile app', systems: 'Business system',
      website: 'Website', app: 'Web / Mobile app', system: 'Business system',
      'web-starter': 'Website', 'growth-business': 'Website', 'pro-portal': 'Website',
      caretrack: 'Faida POS / CareTrack', 'faida': 'Faida POS / CareTrack',
      'support-essential': 'Support plan', 'support-growth': 'Support plan', 'support-partner': 'Support plan',
    };
    const pkgSel = document.getElementById('fPackage');
    if (wanted) {
      const pretty = { 'web-starter': 'Web Starter', 'growth-business': 'Growth Business', 'pro-portal': 'Pro Portal', 'support-essential': 'Essential Support', 'support-growth': 'Growth Support', 'support-partner': 'Partner SLA' }[wanted];
      if (pretty && pkgSel) pkgSel.value = pretty;
      const type = document.getElementById('fType');
      if (type && map[wanted]) type.value = map[wanted];
    }
    // carry an estimator range into the brief
    const est = new URLSearchParams(location.search).get('estimate');
    const about = document.getElementById('fAbout');
    if (est && about && !about.value) about.value = est;

    const message = () => {
      const addons = [...brief.querySelectorAll('input[name="addon"]:checked')].map(a => a.value);
      const lines = [
        'Habari Altraware — here is my project brief.',
        '',
        `Name: ${val('fName')}`,
        `Phone (WhatsApp): ${val('fPhone')}`,
        val('fEmail') && `Email: ${val('fEmail')}`,
        val('fOrg') && `Company / Org: ${val('fOrg')}`,
        '',
        `Project: ${val('fType')}${val('fPackage') ? ' · ' + val('fPackage') : ''}`,
        val('fAbout') && `About: ${val('fAbout')}`,
        'Languages: ' + (checked('fBilingual') ? 'Kiswahili & English' : 'English'),
        `Budget: ${val('fBudget')}`,
        `Timeline: ${val('fWhen')}`,
        addons.length ? `Features: ${addons.join(', ')}` : '',
        '',
        'Sent from the Altraware website brief builder.',
      ];
      return lines.filter(l => l !== '').join('\n');
    };

    const valid = () => {
      if (step === 0) {
        const ok = val('fName').length > 1 && val('fPhone').replace(/\D/g, '').length >= 9;
        hint.textContent = ok ? 'Looks good — continue to the project.' : 'Step 1 of 4 · name and WhatsApp number are required.';
        return ok;
      }
      if (step === 3) {
        review.textContent = message();
        send.href = 'https://wa.me/255792867427?text=' + encodeURIComponent(message());
      }
      return true;
    };

    const paint = () => {
      panels.forEach((p, i) => p.classList.toggle('is-on', i === step));
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === step); s.classList.toggle('is-done', i < step); });
      stepN.textContent = String(step + 1);
      barEl.style.width = ((step + 1) / 4 * 100) + '%';
      back.disabled = step === 0;
      next.textContent = step === 3 ? 'Review shown ✓' : 'Continue';
      next.style.display = step === 3 ? 'none' : '';
      valid();
    };
    next.addEventListener('click', () => { if (valid() && step < 3) { step++; paint(); if (step === 3) valid(); } });
    back.addEventListener('click', () => { if (step > 0) { step--; paint(); } });
    brief.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (step < 3) next.click(); } });
    // prefill from the estimator link on first paint
    if (est) about.value = est;
    paint();
  }
})();
