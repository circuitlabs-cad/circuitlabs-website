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

  // the four views
  const tabs = $$('.tabs button'), bar = $('.tabs'), box = $('#shot .ph'), cap = $('#cap');
  const glide = () => { const t = $('[aria-selected=true]', bar); bar.style.setProperty('--x', t.offsetLeft + 'px'); bar.style.setProperty('--w', t.offsetWidth + 'px'); };
  let want = 0;
  const show = (t) => {
    if (t.getAttribute('aria-selected') === 'true') return;
    tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('#shot').setAttribute('aria-labelledby', t.id); glide(); cap.textContent = t.dataset.cap;
    const my = ++want, img = new Image(2400, 1350);
    const slow = setTimeout(() => { if (my === want) box.classList.remove('ok'); }, 120); // only shimmer if it takes a moment
    img.alt = t.dataset.alt; img.src = `img/app/uno-lcd-menu-${t.dataset.img}.webp`;
    img.decode().catch(() => {}).then(() => {
      clearTimeout(slow); if (my !== want) return;
      img.style.opacity = 0; box.append(img); box.classList.add('ok'); img.offsetWidth; img.style.opacity = '';
      setTimeout(() => $$('img', box).forEach((o) => { if (o !== img && my === want) o.remove(); }), 340);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n); } });
  });
  glide(); addEventListener('resize', glide);

  const site = window.SITE;
  if (!site) return;

  // every part, in three rows that slide in alternating directions
  const card = (p, tag) => {
    const el = document.createElement(tag); el.className = 'part'; el.title = p.name;
    const ph = document.createElement('div'); ph.className = 'ph';
    const img = new Image(420, 420); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.draggable = false; img.src = 'img/parts/' + p.file;
    const name = document.createElement('span'); name.className = 'name'; name.textContent = p.name;
    ph.append(img); el.append(ph, name); watch(ph); return el;
  };
  $('#count').textContent = site.parts.length;
  const belts = $('#belts'), rows = [[], [], []];
  site.parts.forEach((p, i) => rows[i % 3].push(p));
  rows.forEach((row, i) => {
    const b = document.createElement('div'); b.className = 'belt' + (i % 2 ? ' right' : ''); b.style.setProperty('--dur', row.length * (3.6 + i * .3) + 's');
    b.append(...row.map((p) => card(p, 'div')), ...row.map((p) => card(p, 'div'))); belts.append(b); // twice, so the loop has no seam
  });
  const all = $('#all'), more = $('#toggle-all'), pause = $('#pause');
  more.addEventListener('click', () => {
    const open = all.hidden; if (open && !all.children.length) all.append(...site.parts.map((p) => card(p, 'li')));
    all.hidden = !open; belts.hidden = open; pause.hidden = open; more.setAttribute('aria-expanded', open); more.textContent = open ? 'Show fewer' : 'Show every part';
    if (!open) $('#parts').scrollIntoView();
  });
  pause.addEventListener('click', () => { const on = belts.classList.toggle('paused'); pause.setAttribute('aria-pressed', on); pause.textContent = on ? 'Play' : 'Pause'; });

  // download details
  const link = (a, f, label) => { a.textContent = label; if (f.url) { a.href = f.url; a.removeAttribute('aria-disabled'); } };
  link($('#dl'), site.setup, `Download installer (${site.setup.mb} MB)`); link($('#dl-zip'), site.zip, `Zip (${site.zip.mb} MB)`);
  $('#v').textContent = site.version;
  $('#dl-note').textContent = site.setup.url ? 'By installing you accept the Terms of Service.' : 'The download opens soon.';
  $('#h1n').textContent = site.setup.name; $('#h1').textContent = site.setup.sha256; $('#h2n').textContent = site.zip.name; $('#h2').textContent = site.zip.sha256;
})();