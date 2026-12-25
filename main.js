(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // a placeholder shimmers until its picture has arrived, and only while you can see it: a shimmer far down the page would slow down everything above it
  const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('see', e.isIntersecting)));
  const watch = (ph) => {
    seen.observe(ph); const img = $('img', ph), done = () => { seen.unobserve(ph); ph.classList.add('ok'); };
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  };
  $$('.ph').forEach(watch);

  // sections ease in once
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // recorded camera moves: one video per move, and the scroll position is its playhead (so it runs backwards too). The
  // pictures are unpacked in small groups around the playhead and blended, so it glides between two of them as well.
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)');
  const saver = navigator.connection?.saveData === true;
  const FS = `precision highp float; uniform sampler2D ay, au, av, by, bu, bv; uniform float mixed, cut, half_, planes; varying vec2 v;
    vec3 pic(sampler2D y, sampler2D u, sampler2D w, vec2 p) { vec3 c = texture2D(y, p).rgb; if (planes < .5) return c; float d = texture2D(u, p).r - .50196, e = texture2D(w, p).r - .50196; return clamp(c.r + vec3(1.5748 * e, -.1873 * d - .4681 * e, 1.8556 * d), 0., 1.); }
    float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    void main() {
      vec2 p = cut > .5 ? vec2(v.x, clamp(v.y * .5, 0., .5 - half_)) : v; vec3 c = mix(pic(ay, au, av, p), pic(by, bu, bv, p), mixed);
      c += (noise(gl_FragCoord.xy) - .5) / 200.; float o = 1.; // a grain too fine to see, against bands in dark areas
      if (cut > .5) { p.y = max(p.y, half_) + .5; o = clamp((mix(texture2D(ay, p).r, texture2D(by, p).r, mixed) - .03) / .94, 0., 1.); c = min(max(c, 0.), vec3(o)); }
      gl_FragColor = vec4(c, o); }`;
  const program = (gl) => {
    const P = gl.createProgram(), sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(P, x); };
    sh(gl.VERTEX_SHADER, 'attribute vec2 q; varying vec2 v; void main() { v = vec2(q.x * .5 + .5, .5 - q.y * .5); gl_Position = vec4(q, 0., 1.); }'); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P); return P;
  };
  const awake = new Set(); let turning = false, last = 0, rush = 0, quota = 0, first = 0; // quota: pictures that may still go to the graphics chip in this screen update, for all videos together
  const spin = (t) => { const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; let on = false; quota = dt > .025 ? 3 : dt > .012 ? 2 : 1; const all = [...awake]; first++; for (let i = 0; i < all.length; i++) if (all[(i + first) % all.length].step(dt)) on = true; if (on) requestAnimationFrame(spin); else { turning = false; last = 0; } };
  const wake = () => { if (!turning) { turning = true; requestAnimationFrame(spin); } };
  const motion = (host) => {
    const cv = document.createElement('canvas'), tex = new Map(), spare = [], inbox = [], bufs = [], doing = new Set();
    let asked = false, dead = false, head = null, bits = null, offs = [], got = 0, gl = null, U = {}, dec = null, cfg = null, place = 0, pos = -1, vel = 0, drawn = '';
    cv.setAttribute('aria-hidden', 'true'); ($('.turn', host) ?? host).append(cv);
    const quit = () => { dead = true; host.classList.remove('moving'); awake.delete(api); }; // the still stays
    const canvas = () => {
      cv.width = head.w; cv.height = head.cut ? head.h / 2 : head.h;
      const o = { alpha: head.cut, antialias: false, depth: false, stencil: false }; gl = cv.getContext('webgl2', o) ?? cv.getContext('webgl', o); if (!gl) return false;
      cv.addEventListener('webglcontextlost', quit);
      const P = program(gl);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return false;
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const q = gl.getAttribLocation(P, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['mixed', 'cut', 'half_', 'planes']) U[n] = gl.getUniformLocation(P, n);
      ['ay', 'au', 'av', 'by', 'bu', 'bv'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(P, n), i)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.uniform1f(U.cut, head.cut ? 1 : 0); gl.uniform1f(U.half_, .5 / head.h); gl.viewport(0, 0, cv.width, cv.height); return true;
    };
    const keep = (f) => { if (dead || !awake.has(api)) f.close(); else { inbox.push({ n: f.timestamp, f }); wake(); } };
    let flat; // true when the pictures come as planes in the colours these videos were made with: then nothing has to be converted on the way
    const ready = (it) => { // copied out of the decoder first, away from the page's own work
      if (it.begun) return; it.begun = true; const { w, h } = head, cw = (w + 1) >> 1, ch = (h + 1) >> 1, c = it.f.colorSpace;
      if (flat === undefined) { flat = !!gl.texStorage2D && it.f.format === 'I420' && c.fullRange === true && c.matrix === 'bt709'; gl.uniform1f(U.planes, flat ? 1 : 0); }
      if (!flat) { it.ok = true; return; }
      const buf = bufs.pop() ?? new Uint8Array(w * h + 2 * cw * ch);
      it.f.copyTo(buf, { layout: [{ offset: 0, stride: w }, { offset: w * h, stride: cw }, { offset: w * h + cw * ch, stride: cw }] }).then(() => { it.f.close(); it.buf = buf; it.ok = true; wake(); }, () => { if (inbox.includes(it)) quit(); });
    };
    const blank = () => (flat ? [0, 1, 2] : [0]).map((i) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, z); if (flat) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, i ? (head.w + 1) >> 1 : head.w, i ? (head.h + 1) >> 1 : head.h); return x; });
    const store = ({ n, f, buf }) => { // a finished picture goes to the graphics card, a few per screen update
      if (dead || tex.has(n)) { f.close(); if (buf) bufs.push(buf); return; }
      gl.activeTexture(gl.TEXTURE6); const x = spare.pop() ?? blank(); let at = 0;
      try { x.forEach((z, i) => { gl.bindTexture(gl.TEXTURE_2D, z); if (!flat) return gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); const w = i ? (head.w + 1) >> 1 : head.w, h = i ? (head.h + 1) >> 1 : head.h; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, buf, at); at += w * h; }); } catch { f.close(); return quit(); }
      f.close(); if (buf) bufs.push(buf); tex.set(n, x);
    };
    const group = (n) => Math.floor(n / head.gop), last_ = (g) => Math.min(head.n, (g + 1) * head.gop);
    const fill = () => { // the group under the playhead, then the next one on its way, then the one behind
      if (dead || !got || !awake.has(api)) return;
      const g = group(pos), dir = vel < -.5 ? -1 : 1, want = [g, g + dir, g - dir];
      for (const [n, x] of tex) if (!want.includes(group(n)) && !doing.has(group(n))) { tex.delete(n); spare.push(x); }
      if (doing.size) return;
      const hurry = Math.abs(vel) > 48, lack = (x) => { for (let n = x * head.gop; n < last_(x); n++) if (!(hurry && n % head.gop % 2) && !tex.has(n)) return true; return false; }; // in a hurry every second picture will do
      const todo = want.find((x) => x >= 0 && x * head.gop < head.n && last_(x) <= got && !inbox.some((it) => group(it.n) === x) && lack(x)); if (todo === undefined) return;
      if (!dec || dec.state === 'closed') { dec = new VideoDecoder({ output: keep, error: quit }); dec.configure(cfg); }
      doing.add(todo);
      for (let n = todo * head.gop; n < last_(todo); n++) if (!(hurry && n % head.gop % 2)) dec.decode(new EncodedVideoChunk({ type: n % head.gop ? 'delta' : 'key', timestamp: n, data: bits.subarray(offs[n], offs[n + 1]) }));
      const mine = dec; mine.flush().catch(() => {}).then(() => { doing.delete(todo); wake(); });
    };
    const near = (n) => { let best = -1; for (const k of tex.keys()) if (best < 0 || Math.abs(k - n) < Math.abs(best - n)) best = k; return best; };
    const paint = () => {
      if (!tex.size) return; let i = Math.floor(pos + .02), j = Math.ceil(pos - .02); while (i > pos - 2 && !tex.has(i)) i--; while (j < pos + 2 && !tex.has(j)) j++;
      if (!tex.has(i) || !tex.has(j)) i = j = near(pos); const f = i === j ? 0 : (pos - i) / (j - i);
      const id = i + '/' + j + '/' + f.toFixed(3); if (id === drawn) return; drawn = id;
      [i, j].forEach((n, k) => tex.get(n).forEach((x, m) => { gl.activeTexture(gl.TEXTURE0 + k * 3 + m); gl.bindTexture(gl.TEXTURE_2D, x); })); gl.uniform1f(U.mixed, f); gl.drawArrays(gl.TRIANGLES, 0, 3); host.classList.add('moving');
    };
    const api = {
      load: async () => {
        if (asked || saver || !window.VideoDecoder) return; asked = true;
        try {
          const res = await fetch('img/motion/' + host.dataset.seq + (narrow.matches ? '-s' : '') + '.clv'); if (!res.ok) return; const rd = res.body.getReader();
          let buf = new Uint8Array(0), size = 0; const more = async () => { const { done, value } = await rd.read(); if (done) throw 0; return value; };
          while (!size || buf.length < 8 + size) { const v = await more(), b = new Uint8Array(buf.length + v.length); b.set(buf); b.set(v, buf.length); buf = b; if (!size && buf.length >= 8) { if (String.fromCharCode(...buf.subarray(0, 4)) !== 'CLV1') return; size = new DataView(buf.buffer).getUint32(4, true); } }
          const h = JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + size))); offs = [0]; for (const n of h.sizes) offs.push(offs.at(-1) + n);
          cfg = { codec: h.codec, codedWidth: h.w, codedHeight: h.h, description: Uint8Array.from(atob(h.desc), (c) => c.charCodeAt(0)) };
          const can = (c) => VideoDecoder.isConfigSupported(c).then((x) => x.supported, () => false), soft = { ...cfg, hardwareAcceleration: 'prefer-software' };
          if (await can(soft)) cfg = soft; else if (!(await can(cfg))) return quit(); // small groups unpack faster on the processor, and the graphics chip stays free for the page
          head = h; if (!canvas()) return quit(); bits = new Uint8Array(offs.at(-1)); let at = 0, v = buf.subarray(8 + size);
          for (;;) { bits.set(v, at); at += v.length; while (got < head.n && offs[got + 1] <= at) got++; if (awake.has(api)) { if (pos < 0) pos = place * (head.n - 1); fill(); wake(); } if (got === head.n) break; v = await more(); }
        } catch { /* what has arrived still plays */ }
      },
      at: (t) => { place = Math.min(1, Math.max(0, t)); if (dead) return; if (!awake.has(api)) { awake.add(api); pos = head ? place * (head.n - 1) : -1; vel = 0; } wake(); },
      sleep: () => { if (!awake.delete(api)) return; for (const x of [...tex.values(), ...spare].flat()) gl.deleteTexture(x); tex.clear(); spare.length = bufs.length = 0; for (const it of inbox) it.f.close(); inbox.length = 0; drawn = ''; if (dec && dec.state !== 'closed') dec.close(); dec = null; doing.clear(); },
      step: (dt) => { // the camera has some weight: it follows the scroll on a soft spring and always comes to rest on a whole picture
        if (dead || !got) return false; if (pos < 0) pos = place * (head.n - 1);
        const to = Math.round(place * (head.n - 1)); if (rush || Math.abs(to - pos) > head.n * .6) { pos = to; vel = 0; }
        const w = 11, x = pos - to, y = (vel + w * x) * dt, z = Math.exp(-w * dt); pos = to + (x + y) * z; vel = (vel - w * y) * z;
        const rest = Math.abs(to - pos) < .015 && Math.abs(vel) < .2; if (rest) { pos = to; vel = 0; } pos = Math.min(head.n - 1, Math.max(0, pos));
        for (let k = 0; k < 2 && quota > 0 && inbox[0]?.ok; k++, quota--) store(inbox.shift());
        for (const it of inbox.slice(0, 3)) ready(it);
        if (dead) return false; fill(); paint(); return inbox.length > 0 || !rest || (drawn !== `${pos}/${pos}/0.000` && got > pos);
      },
      get state() { return { pos, drawn, tex: tex.size, dead, got }; },
    };
    return api;
  };

  addEventListener('load', () => (window.requestIdleCallback ?? setTimeout)(() => { if (calm.matches || saver || !window.VideoDecoder) return; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('webgl2'); if (!g) return; program(g); g.flush(); setTimeout(() => g.getExtension('WEBGL_lose_context')?.loseContext(), 3000); }));

  // the story: one screen, and the scroll position decides what is on it (times are in screen heights)
  const root = document.documentElement, story = $('.story'), stage = $('.stage'), hero = $('.hero-text'), heroShot = $('.hero-shot'), views = $('.views'), whole = $('.whole'), boards = $('.boards');
  const steps = $$('.step'), shots = $$('.view'), scenes = $$('.scene'), panes = $$('.pane'), win = $('.win'), row = $$('.board');
  const turns = row.map(motion), moves = scenes.map((el) => motion(el.children[0]));
  const V0 = 3.9, BL = 2, unit = window.CSS?.supports('height', '1svh') ? 'svh' : 'vh';
  let V, B0, S0, S, K; // time per view, the boards, first scene, time per scene, and how much faster a phone goes through it all
  const pace = () => { [V, S, K] = narrow.matches ? [.75, 1.05, 1.6] : [.85, 1.2, 1.5]; B0 = V0 + 4 * V + .45; S0 = B0 + BL + .95; root.style.setProperty('--len', ((S0 + 3 * S + .35) / K + 1.05) * 100 + unit); };
  const clamp = (x) => Math.min(1, Math.max(0, x)), part = (p, a, b) => clamp((p - a) / (b - a)), soft = (x) => x * x * (3 - 2 * x), slow = (x) => 1 - (1 - x) ** 3;
  const memo = new Map(), css = (el, k, v) => { let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m[k] === v) return; m[k] = v; if (k[0] === '-') el.style.setProperty(k, v); else el.style[k] = v; }; // only what really changes is written
  const flag = (el, k, on) => { let m = memo.get(el); if (!m) memo.set(el, m = {}); if (m['.' + k] !== on) { m['.' + k] = on; el.classList.toggle(k, on); } };
  const put = (el, o, t) => { css(el, 'opacity', o); if (t !== undefined && (o > 0 || !memo.get(el).transform)) css(el, 'transform', t); flag(el, 'idle', o < .5); };
  // where each panel of the workspace drifts in from (in screens), when, how it leans on the way, and how much of it you see through once it is there
  const from = { 'd-bench': [.04, .55, 0, 3, 0], 'd-code': [-.5, .22, .1, -7, .2], 'd-layout': [.5, -.3, .18, 6, .2], 'd-serial': [-.45, .42, .3, 6, .22], 'd-sch': [.48, .38, .36, -7, .42], 'd-logic': [-.12, .55, .44, -4, .2], 'd-parts': [.14, -.45, .5, 4, .1] };
  const plan = panes.map((el) => from[el.classList[1]]);
  let live = false, now = -1, chosen = 0;
  const choose = (i) => { if (i === chosen) return; chosen = i; steps.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); shots.forEach((v, k) => v.classList.toggle('on', k === i)); };
  let W = 0, H = 0, top0 = 0, lefts = [], spots = []; // how far every panel is from the middle of the desk
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; top0 = story.offsetTop; lefts = row.map((el) => el.offsetLeft); const d = $('.desk'); spots = panes.map((el) => [d.clientWidth * .42 - el.offsetLeft - el.offsetWidth / 2, d.clientHeight * .46 - el.offsetTop - el.offsetHeight / 2]); };
  const draw = (p) => {
    const a = soft(part(p, .08, .95));
    put(hero, clamp(1 - a * 3.2), `translateY(${-a * 90}px)`);
    put(heroShot, 1 - soft(part(p, .25, .95)), `scale(${1 + a * .14})`);
    // the workspace: panels float in like clouds, thinner the closer they get, and it all becomes the one window
    const onWhole = p > .3 && p < V0, join = soft(part(p, 2.3, 3)), near = soft(part(p, 3.2, 3.9));
    put(whole, part(p, .35, .7) * (1 - soft(part(p, 3.35, 3.62))));
    flag(whole, 'on', p > .3 && p < 3.2);
    if (onWhole) {
      css(whole, '--head', 1 - part(p, 3.05, 3.3)); css(whole, '--rise', (1 - slow(part(p, .4, 1.1))) * 60 + 'px');
      panes.forEach((el, i) => {
        const [x, y, t0, lean, thin] = plan[i], t = slow(soft(part(p, .3 + t0, 1.65 + t0))), arc = Math.sin(t * Math.PI), [mx, my] = spots[i] ?? [0, 0], back = Math.sin(join * Math.PI);
        const o = Math.min(1, t * 1.6) * (1 - thin * t ** 3) * (1 - part(join, .05, .85)); css(el, 'opacity', o); if (!o) return;
        css(el, 'transform', `translate(${x * W * (1 - t) - Math.sign(y) * arc * W * .035 + mx * join * .8 + my * back * .12}px, ${y * H * (1 - t) + Math.sign(x) * arc * H * .06 + my * join * .8 - mx * back * .1}px) rotate(${lean * (1 - t)}deg) scale(${(.8 + t * .2) * (1 - join * .4)})`);
      });
      css(win, 'opacity', soft(part(join, .3, .85))); css(win, 'transform', `scale(${.72 + join * .28 + near * .45})`);
    }
    const out = soft(part(p, B0 - .5, B0 - .05));
    put(views, soft(part(p, 3.55, 3.85)) * (1 - out), `translateY(${-out * 10}vh) scale(${.95 + near * .05 - out * .05})`);
    choose(Math.min(3, Math.max(0, Math.floor((p - V0) / V))));
    steps.forEach((b, i) => css(b, '--fill', part(p, V0 + i * V, V0 + (i + 1) * V)));
    // three boards slide in across the screen, turning as they go
    const b = (p - B0) / BL, gone = soft(part(p, B0 + BL - .08, B0 + BL + .22));
    put(boards, soft(part(p, B0 - .25, B0 + .1)) * (1 - gone), `translateY(${-gone * 9}vh)`);
    if (p > V0 && turns.length) turns.forEach((m) => m.load());
    if (p > B0 - .3 && p < B0 + BL + .7) row.forEach((el, i) => {
      const t = slow(part(b, -.05 + i * .17, .5 + i * .17)); turns[i].at(part(b, -.05 + i * .17, .66 + i * .17));
      css(el, 'transform', narrow.matches ? `translateX(${(1 - t) * (i % 2 ? -110 : 110)}vw)` : `translateX(${(1 - t) * (1.05 * W - lefts[i] * .55)}px)`);
      css(el.children[1], 'opacity', part(b, .36 + i * .17, .52 + i * .17));
    }); else turns.forEach((m) => m.sleep());
    scenes.forEach((el, i) => {
      const d = (p - S0) / S - i, last = i === scenes.length - 1 && d > 0, x = last ? 0 : d;
      if (d > -2.2) moves[i].load();
      put(el, soft(clamp(1 - (Math.abs(x) - .28) / .44)));
      if (Math.abs(d) < .75) moves[i].at((d + .66) / 1.3); else if (Math.abs(d) > 1.02) moves[i].sleep(); // the camera swings in, then drifts on
      if (Math.abs(x) > .75) return; css(el.children[0], 'transform', `scale(${1.02 + x * .03})`);
      const words = clamp(1 - (Math.abs(x) - .2) / .26);
      css(el.children[1], 'opacity', words); css(el.children[2], 'opacity', words); css(el.children[1], 'transform', `translateY(${-x * 90}px)`);
    });
  };
  const goal = () => Math.max(0, (scrollY - top0) / H * K);
  let ticking = false, before = 0;
  const tick = (t) => { // follow the scroll with a little glide
    const to = goal(), dt = before ? Math.min(400, t - before) : 16; before = t; now = now < 0 || rush || Math.abs(to - now) > 2.5 ? to : now + (to - now) * (1 - Math.exp(-dt / 95));
    if (Math.abs(to - now) < .0008) now = to; draw(now);
    if (now !== to) requestAnimationFrame(tick); else { ticking = false; before = 0; }
  };
  const kick = () => { if (live && !ticking) { ticking = true; requestAnimationFrame(tick); } };
  const setup = () => {
    pace(); measure();
    const want = !calm.matches && innerHeight >= 560; if (want === live) return kick();
    live = want; root.classList.toggle('live', live); now = -1; measure();
    if (live) kick(); else [hero, heroShot, whole, views, boards, win, ...panes, ...row, ...row.map((x) => x.children[1]), ...scenes, ...scenes.flatMap((x) => [...x.children])].forEach((el) => { el.style.opacity = el.style.transform = ''; el.classList.remove('idle'); });
    if (!live) memo.clear();
  };
  const goTo = (p) => scrollTo({ top: story.offsetTop + p / K * stage.clientHeight, behavior: 'smooth' });

  // a link to another part of the page: it blurs, rushes past, and comes back sharp at the new place
  const veil = document.createElement('div'); veil.className = 'veil'; veil.hidden = true; document.body.append(veil);
  const jump = (y) => scrollTo({ top: y, behavior: 'instant' });
  const swoosh = (el) => {
    const top = parseFloat(getComputedStyle(el).scrollMarginTop) || 0, pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const y1 = el.id === 'top' ? 0 : Math.max(0, Math.min(root.scrollHeight - innerHeight, el.getBoundingClientRect().top + scrollY - top - pad)), y0 = scrollY, far = y1 - y0;
    if (Math.abs(far) < 4) return; if (calm.matches) return jump(y1);
    const id = ++rush, dir = Math.sign(far), run = Math.min(Math.abs(far) / 2, innerHeight * .9), IN = 230, OUT = 520, t0 = performance.now(); veil.hidden = false;
    const step = (t) => {
      if (rush !== id) return; const e = Math.max(0, t - t0); let q;
      if (e < IN) { const k = e / IN; q = k * k; jump(y0 + dir * run * .8 * q); } else { const k = Math.min(1, (e - IN) / OUT), s = 1 - (1 - k) ** 4; q = 1 - soft(k); jump(y1 - dir * run * (1 - s)); if (k === 1) { rush = 0; veil.hidden = true; return; } }
      veil.style.setProperty('--b', (q * 22).toFixed(1) + 'px'); veil.style.setProperty('--d', (q * .4).toFixed(3)); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const stop = () => { if (rush) { rush = 0; veil.hidden = true; } };
  addEventListener('wheel', stop, { passive: true }); addEventListener('touchstart', stop, { passive: true }); addEventListener('keydown', stop);
  $$('.nav a[href^="#"], .hero-text a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const el = $(a.getAttribute('href')); if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); swoosh(el);
  }));

  steps.forEach((b, i) => { b.addEventListener('click', () => live ? goTo(V0 + (i + .4) * V) : choose(i)); b.addEventListener('focus', () => { if (live && b.matches(':focus-visible')) goTo(V0 + (i + .4) * V); }); });
  hero.addEventListener('focusin', (e) => { if (live && e.target.matches(':focus-visible')) goTo(0); });
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', setup); calm.addEventListener('change', setup); setup();

  const site = window.SITE;
  if (!site) return;

  // every part, in three rows that slide in alternating directions (they rest while they are off the screen)
  new IntersectionObserver((es) => $('#wall').classList.toggle('near', es.at(-1).isIntersecting), { rootMargin: '20% 0px' }).observe($('#wall'));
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