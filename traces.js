(() => {
  const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
  // behind everything: faint copper traces with a few slow signals on them
  (() => {
    const cv = $('#traces'), g = cv.getContext('2d'); let paths = [], base, w, h, raf = 0, last = 0;
    const build = () => {
      const k = Math.min(devicePixelRatio, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, u = 44; paths = [];
      for (let i = 0; i < Math.round(w * h / 76000); i++) {
        let x = Math.round(rnd() * w / u) * u, y = Math.round(rnd() * h / u) * u, dir = Math.floor(rnd() * 8); const pts = [[x, y]]; let len = 0;
        for (let s = 0; s < 4; s++) { const n = 2 + Math.floor(rnd() * 5), a = dir * Math.PI / 4, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)); x += dx * n * u; y += dy * n * u; pts.push([x, y]); len += Math.hypot(dx, dy) * n * u; dir = (dir + (rnd() < .5 ? 1 : 7)) % 8; }
        paths.push({ pts, len, at: rnd(), signal: i % 5 === 0 });
      }
      base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; const b = base.getContext('2d'); b.setTransform(k, 0, 0, k, 0, 0); b.strokeStyle = b.fillStyle = 'rgba(138,160,200,.042)'; b.lineWidth = 1; b.lineJoin = 'round';
      for (const { pts } of paths) { b.beginPath(); pts.forEach(([x, y], i) => i ? b.lineTo(x, y) : b.moveTo(x, y)); b.stroke(); for (const [x, y] of [pts[0], pts.at(-1)]) { b.beginPath(); b.arc(x, y, 2.5, 0, 7); b.fill(); } }
    };
    const paint = () => {
      g.clearRect(0, 0, w, h); g.drawImage(base, 0, 0, w, h); g.strokeStyle = 'rgba(76,141,255,.2)'; g.lineWidth = 1; g.lineJoin = 'round';
      for (const q of paths) if (q.signal) { const run = q.len + 90; g.setLineDash([70, run * 2]); g.lineDashOffset = 80 - (q.at % 1) * run; g.beginPath(); q.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.setLineDash([]);
    };
    const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 33) return; const dt = Math.min(100, t - last); last = t; paths.forEach((q) => { q.at += dt * .038 / (q.len + 90); }); paint(); };
    const start = () => { cancelAnimationFrame(raf); build(); if (calm.matches) g.drawImage(base, 0, 0, w, h); else raf = requestAnimationFrame(loop); };
    let t; addEventListener('resize', () => { if (cv.clientWidth === w && cv.clientHeight === h) return; clearTimeout(t); t = setTimeout(start, 150); }); calm.addEventListener('change', start); start();
  })();
})();

// at the top and the bottom of a page: scrolling on pulls the page a little and it springs back. What opens up behind it fades into the page, so nothing looks cut off.
// Touch screens have their own version of this, so it is only for a mouse or a touchpad.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)'), MAX = 130, FADE = 170, root = document.documentElement;
  const edge = (c) => { const e = document.createElement('div'); e.className = 'edge ' + c; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e; }, up = edge('up'), down = edge('down'), moving = [...document.querySelectorAll('main, footer')];
  let x = 0, v = 0, on = false, then = 0;
  const show = () => { for (const el of moving) el.style.translate = x ? `0 ${x.toFixed(2)}px` : ''; for (const [e, d] of [[up, x], [down, -x]]) { e.style.height = Math.max(0, d) + FADE + 'px'; e.style.opacity = Math.min(1, Math.max(0, d / 26)); } };
  const tick = (t) => {
    const h = Math.min(.034, Math.max(.004, (t - then) / 1000)) / 4; then = t; for (let i = 0; i < 4; i++) { v += (-190 * x - 17 * v) * h; x += v * h; } x = Math.min(MAX, Math.max(-MAX, x));
    if (Math.abs(x) < .2 && Math.abs(v) < 6) { x = v = 0; on = false; } show(); if (on) requestAnimationFrame(tick);
  };
  const inner = (el, d) => { for (; el && el !== document.body && el !== root; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (d < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true; return false; };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.shiftKey || !e.deltaY || calm.matches || !mouse.matches || document.querySelector('dialog[open]')) return;
    const d = e.deltaY * [1, 18, innerHeight][e.deltaMode]; if (!(d < 0 ? scrollY <= 0 : scrollY + innerHeight >= root.scrollHeight - 1.5) || inner(e.target, d)) return;
    v -= Math.max(-160, Math.min(160, d)) * 11 * Math.max(0, 1 - Math.abs(x) / MAX) ** 2; if (!on) { on = true; then = performance.now(); requestAnimationFrame(tick); }
  }, { passive: true });
})();
