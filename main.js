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
  const root = document.documentElement, story = $('.story'), stage = $('.stage'), hero = $('.hero-text'), heroShot = $('.hero-shot'), views = $('.views'), whole = $('.whole');
  const steps = $$('.step'), shots = $$('.view'), scenes = $$('.scene'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const V0 = 2.3, narrow = matchMedia('(max-width: 860px)'), unit = window.CSS?.supports('height', '1svh') ? 'svh' : 'vh';
  let V, S0, S, K; // time per view, first scene, time per scene, and how much faster a phone goes through it all
  const pace = () => { [V, S, K] = narrow.matches ? [.85, .8, 1.5] : [.95, .85, 1.4]; S0 = V0 + 4 * V + .7; root.style.setProperty('--len', ((S0 + 3 * S + .3) / K + 1.05) * 100 + unit); };
  const clamp = (x) => Math.min(1, Math.max(0, x)), part = (p, a, b) => clamp((p - a) / (b - a)), soft = (x) => x * x * (3 - 2 * x);
  const put = (el, o, t) => { el.style.opacity = o; if (t !== undefined) el.style.transform = t; el.classList.toggle('idle', o < .5); };
  let live = false, now = -1, chosen = 0;
  const choose = (i) => { if (i === chosen) return; chosen = i; steps.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); shots.forEach((v, k) => v.classList.toggle('on', k === i)); };
  const draw = (p) => {
    const a = soft(part(p, .08, .95)), out = soft(part(p, S0 - .7, S0 - .15));
    put(hero, clamp(1 - a * 3.2), `translateY(${-a * 90}px)`);
    put(heroShot, 1 - soft(part(p, .25, .95)), `scale(${1 + a * .14})`);
    const near = soft(part(p, 1.6, 2.3)); // from the whole window in to the work area
    put(whole, clamp((a - .34) * 2.6) * (1 - soft(part(p, 1.8, 2.2))), `translateY(${(1 - a) * 78}vh)`); whole.style.setProperty('--head', 1 - part(p, 1.5, 1.75)); whole.style.setProperty('--zoom', .9 + a * .1 + near * .45);
    put(views, soft(part(p, 1.95, 2.3)) * (1 - out), `translateY(${-out * 10}vh) scale(${.95 + near * .05 - out * .05})`);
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
  const goal = () => Math.max(0, -story.getBoundingClientRect().top / stage.clientHeight * K);
  let ticking = false, before = 0;
  const tick = (t) => { // follow the scroll with a little glide
    const to = goal(), dt = before ? Math.min(400, t - before) : 16; before = t; now = now < 0 || Math.abs(to - now) > 2.5 ? to : now + (to - now) * (1 - Math.exp(-dt / 95));
    if (Math.abs(to - now) < .0008) now = to; draw(now);
    if (now !== to) requestAnimationFrame(tick); else { ticking = false; before = 0; }
  };
  const kick = () => { if (live && !ticking) { ticking = true; requestAnimationFrame(tick); } };
  const setup = () => {
    pace();
    const want = !calm.matches && innerHeight >= 560; if (want === live) return kick();
    live = want; root.classList.toggle('live', live); now = -1;
    if (live) kick(); else [hero, heroShot, whole, views, ...scenes, ...scenes.flatMap((x) => [...x.children])].forEach((el) => { el.style.opacity = el.style.transform = ''; el.classList.remove('idle'); });
  };
  const goTo = (p) => scrollTo({ top: story.offsetTop + p / K * stage.clientHeight });
  steps.forEach((b, i) => { b.addEventListener('click', () => live ? goTo(V0 + (i + .4) * V) : choose(i)); b.addEventListener('focus', () => { if (live && b.matches(':focus-visible')) goTo(V0 + (i + .4) * V); }); });
  hero.addEventListener('focusin', (e) => { if (live && e.target.matches(':focus-visible')) goTo(0); });
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', setup); calm.addEventListener('change', setup); setup();

  const site = window.SITE;
  if (!site) return;

  // every part, in three rows that slide in alternating directions
  const card = (p) => {
    const el = document.createElement('div'); el.className = 'part'; el.title = p.name;
    const ph = document.createElement('div'); ph.className = 'ph';
    const img = new Image(420, 420); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.draggable = false; img.src = 'img/parts/' + p.file;
    const name = document.createElement('span'); name.className = 'name'; name.textContent = p.name;
    ph.append(img); el.append(ph, name); watch(ph); return el;
  };
  $('#count').textContent = site.shown; $('.now').textContent = site.parts.length;
  const all = $('#all'); all.addEventListener('click', () => { const on = $('#wall').classList.toggle('open'); all.textContent = on ? 'Show less' : 'See every part'; all.setAttribute('aria-expanded', on); if (!on) $('#parts').scrollIntoView({ block: 'start' }); });
  const belts = $('#belts'), rows = [[], [], []];
  site.parts.forEach((p, i) => rows[i % 3].push(p));
  rows.forEach((row, i) => {
    const b = document.createElement('div'); b.className = 'belt' + (i % 2 ? ' right' : ''); b.style.setProperty('--dur', row.length * (4.4 + i * .3) + 's');
    const again = row.map((p) => { const c = card(p); c.classList.add('copy'); c.setAttribute('aria-hidden', 'true'); return c; });
    b.append(...row.map(card), ...again); belts.append(b); // twice, so the loop has no seam
  });

})();