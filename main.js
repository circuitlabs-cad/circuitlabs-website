(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // a placeholder shimmers until its picture has arrived
  const watch = (ph) => {
    const img = $('img', ph), done = () => ph.classList.add('ok');
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  };
  $$('.ph').forEach(watch);

  // sections ease in once
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // the story: one screen, and the scroll position decides what is on it (times are in screen heights)
  const root = document.documentElement, story = $('.story'), stage = $('.stage'), hero = $('.hero-text'), heroShot = $('.hero-shot'), views = $('.views');
  const steps = $$('.step'), shots = $$('.view'), scenes = $$('.scene'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const V0 = 1, V = .75, S0 = 4.7, S = .85; // first view, time per view, first scene, time per scene
  const clamp = (x) => Math.min(1, Math.max(0, x)), part = (p, a, b) => clamp((p - a) / (b - a)), soft = (x) => x * x * (3 - 2 * x);
  const put = (el, o, t) => { el.style.opacity = o; if (t !== undefined) el.style.transform = t; el.classList.toggle('idle', o < .5); };
  let live = false, now = -1, chosen = 0;
  const choose = (i) => { if (i === chosen) return; chosen = i; steps.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); shots.forEach((v, k) => v.classList.toggle('on', k === i)); };
  const draw = (p) => {
    const a = soft(part(p, .08, .95)), out = soft(part(p, S0 - .7, S0 - .15));
    put(hero, clamp(1 - a * 3.2), `translateY(${-a * 90}px)`);
    put(heroShot, 1 - soft(part(p, .25, .95)), `scale(${1 + a * .14})`);
    put(views, clamp((a - .34) * 2.6) * (1 - out), `translateY(${(1 - a) * 78 - out * 10}vh) scale(${.88 + a * .12 - out * .05})`);
    choose(Math.min(3, Math.max(0, Math.floor((p - V0) / V))));
    steps.forEach((b, i) => b.style.setProperty('--fill', part(p, V0 + i * V, V0 + (i + 1) * V)));
    scenes.forEach((el, i) => {
      const d = (p - S0) / S - i, last = i === scenes.length - 1 && d > 0, x = last ? 0 : d;
      put(el, soft(clamp(1 - (Math.abs(x) - .28) / .44)));
      el.children[0].style.transform = `scale(${1.03 + x * .06})`;
      const words = clamp(1 - (Math.abs(x) - .2) / .26);
      el.children[1].style.opacity = el.children[2].style.opacity = words; el.children[1].style.transform = `translateY(${-x * 90}px)`;
    });
  };
  const goal = () => Math.max(0, -story.getBoundingClientRect().top / stage.clientHeight);
  let ticking = false;
  const tick = () => { // follow the scroll with a little glide
    const to = goal(); now = now < 0 || Math.abs(to - now) > 2.5 ? to : now + (to - now) * .16;
    if (Math.abs(to - now) < .0008) now = to; draw(now);
    if (now !== to) requestAnimationFrame(tick); else ticking = false;
  };
  const kick = () => { if (live && !ticking) { ticking = true; requestAnimationFrame(tick); } };
  const setup = () => {
    const want = !calm.matches && innerHeight >= 560; if (want === live) return kick();
    live = want; root.classList.toggle('live', live); now = -1;
    if (live) kick(); else [hero, heroShot, views, ...scenes, ...scenes.flatMap((x) => [...x.children])].forEach((el) => { el.style.opacity = el.style.transform = ''; el.classList.remove('idle'); });
  };
  const goTo = (p) => scrollTo({ top: story.offsetTop + p * stage.clientHeight });
  steps.forEach((b, i) => { b.addEventListener('click', () => live ? goTo(V0 + (i + .4) * V) : choose(i)); b.addEventListener('focus', () => { if (live && b.matches(':focus-visible')) goTo(V0 + (i + .4) * V); }); });
  hero.addEventListener('focusin', (e) => { if (live && e.target.matches(':focus-visible')) goTo(0); });
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', setup); calm.addEventListener('change', setup); setup();

  // behind everything: faint copper traces with a few slow signals on them
  (() => {
    const cv = $('#traces'), g = cv.getContext('2d'); let paths = [], base, w, h, raf = 0, last = 0;
    const build = () => {
      const k = Math.min(devicePixelRatio, 1.5); w = innerWidth; h = innerHeight; cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, u = 44; paths = [];
      for (let i = 0; i < Math.round(w * h / 52000); i++) {
        let x = Math.round(rnd() * w / u) * u, y = Math.round(rnd() * h / u) * u, dir = Math.floor(rnd() * 8); const pts = [[x, y]]; let len = 0;
        for (let s = 0; s < 4; s++) { const n = 2 + Math.floor(rnd() * 5), a = dir * Math.PI / 4, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)); x += dx * n * u; y += dy * n * u; pts.push([x, y]); len += Math.hypot(dx, dy) * n * u; dir = (dir + (rnd() < .5 ? 1 : 7)) % 8; }
        paths.push({ pts, len, at: rnd(), signal: i % 3 === 0 });
      }
      base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; const b = base.getContext('2d'); b.setTransform(k, 0, 0, k, 0, 0); b.strokeStyle = b.fillStyle = 'rgba(138,160,200,.075)'; b.lineWidth = 1.5; b.lineJoin = 'round';
      for (const { pts } of paths) { b.beginPath(); pts.forEach(([x, y], i) => i ? b.lineTo(x, y) : b.moveTo(x, y)); b.stroke(); for (const [x, y] of [pts[0], pts.at(-1)]) { b.beginPath(); b.arc(x, y, 3.5, 0, 7); b.fill(); } }
    };
    const paint = () => {
      g.clearRect(0, 0, w, h); g.drawImage(base, 0, 0, w, h); g.strokeStyle = 'rgba(76,141,255,.5)'; g.lineWidth = 1.5; g.lineJoin = 'round';
      for (const q of paths) if (q.signal) { const run = q.len + 90; g.setLineDash([70, run * 2]); g.lineDashOffset = 80 - (q.at % 1) * run; g.beginPath(); q.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.setLineDash([]);
    };
    const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 33) return; const dt = Math.min(100, t - last); last = t; paths.forEach((q) => { q.at += dt * .055 / (q.len + 90); }); paint(); };
    const start = () => { cancelAnimationFrame(raf); build(); if (calm.matches) g.drawImage(base, 0, 0, w, h); else raf = requestAnimationFrame(loop); };
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(start, 150); }); calm.addEventListener('change', start); start();
  })();

  const site = window.SITE;
  if (!site) return;

  // every part, in four rows that slide in alternating directions
  const card = (p) => {
    const el = document.createElement('div'); el.className = 'part'; el.title = p.name;
    const ph = document.createElement('div'); ph.className = 'ph';
    const img = new Image(420, 420); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.draggable = false; img.src = 'img/parts/' + p.file;
    const name = document.createElement('span'); name.className = 'name'; name.textContent = p.name;
    ph.append(img); el.append(ph, name); watch(ph); return el;
  };
  $('#count').textContent = site.shown;
  const belts = $('#belts'), rows = [[], [], [], []], pause = $('#pause');
  site.parts.forEach((p, i) => rows[i % 4].push(p));
  rows.forEach((row, i) => {
    const b = document.createElement('div'); b.className = 'belt' + (i % 2 ? ' right' : ''); b.style.setProperty('--dur', row.length * (4.4 + i * .3) + 's');
    const again = row.map((p) => { const c = card(p); c.classList.add('copy'); c.setAttribute('aria-hidden', 'true'); return c; });
    b.append(...row.map(card), ...again); belts.append(b); // twice, so the loop has no seam
  });
  pause.addEventListener('click', () => { const on = belts.classList.toggle('paused'); pause.setAttribute('aria-pressed', on); pause.textContent = on ? 'Play' : 'Pause'; });

  // download details
  $('#dl-text').textContent = site.setup.url ? `Download for Windows (${site.setup.mb} MB)` : 'Coming soon for Windows';
  if (site.setup.url) { $('#dl').href = site.setup.url; $('#dl').removeAttribute('aria-disabled'); $('#dl-zip').href = site.zip.url; $('#dl-zip').hidden = false; }
  $('#v').textContent = 'Version ' + site.version;
  $('#dl-note').textContent = site.setup.url ? 'By installing you accept the Terms of Service.' : `The installer will be ${site.setup.mb} MB.`;
  $('#h1n').textContent = site.setup.name; $('#h1').textContent = site.setup.sha256; $('#h2n').textContent = site.zip.name; $('#h2').textContent = site.zip.sha256;
})();