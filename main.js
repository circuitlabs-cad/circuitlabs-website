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

  // recorded camera moves: the scroll position is the playhead (so they run backwards too). Every move comes twice. A light copy, all of
  // it unpacked into graphics memory while the page is quiet, always has the right picture, however fast you scroll. The sharp one is
  // unpacked in small groups around the playhead and fades in over it whenever it can keep up.
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)');
  const saver = navigator.connection?.saveData === true, able = !saver && !!window.VideoDecoder && !!window.WebGL2RenderingContext;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms)), quiet = () => new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, { timeout: 400 }));
  const FS = `#version 300 es
    precision highp float; precision highp sampler2DArray; uniform sampler2D ay, au, av, by, bu, bv; uniform sampler2DArray qy, qu, qv; uniform float mixed, cut, half_, planes, qa, qb, qmix, qhalf, qplanes, sharp; in vec2 v; out vec4 o;
    vec3 rgb(float y, float u, float w) { float d = u - .50196, e = w - .50196; return clamp(y + vec3(1.5748 * e, -.1873 * d - .4681 * e, 1.8556 * d), 0., 1.); }
    vec3 pic(sampler2D y, sampler2D u, sampler2D w, vec2 p) { vec3 c = texture(y, p).rgb; return planes < .5 ? c : rgb(c.r, texture(u, p).r, texture(w, p).r); }
    vec3 light(vec2 p, float n) { vec3 c = texture(qy, vec3(p, n)).rgb; return qplanes < .5 ? c : rgb(c.r, texture(qu, vec3(p, n)).r, texture(qv, vec3(p, n)).r); }
    float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    vec2 top(float h) { return cut > .5 ? vec2(v.x, clamp(v.y * .5, 0., .5 - h)) : v; }
    vec2 low(float h) { return vec2(v.x, max(v.y * .5, h) + .5); }
    void main() {
      vec3 c = vec3(0.); float a = 0.;
      if (sharp > .001) { vec2 p = top(half_); c = mix(pic(ay, au, av, p), pic(by, bu, bv, p), mixed) * sharp; if (cut > .5) { p = low(half_); a = mix(texture(ay, p).r, texture(by, p).r, mixed) * sharp; } }
      if (sharp < .999) { vec2 p = top(qhalf); c += mix(light(p, qa), light(p, qb), qmix) * (1. - sharp); if (cut > .5) { p = low(qhalf); a += mix(texture(qy, vec3(p, qa)).r, texture(qy, vec3(p, qb)).r, qmix) * (1. - sharp); } }
      c += (noise(gl_FragCoord.xy) - .5) / 200.; float k = 1.; // a grain too fine to see, against bands in dark areas
      if (cut > .5) { k = clamp((a - .03) / .94, 0., 1.); c = min(max(c, 0.), vec3(k)); }
      o = vec4(c, k); }`;
  const program = async (gl) => { // put together next to the page's own work where the browser can
    const P = gl.createProgram(), sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(P, x); };
    sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 q; out vec2 v; void main() { v = vec2(q.x * .5 + .5, .5 - q.y * .5); gl_Position = vec4(q, 0., 1.); }'); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P);
    const x = gl.getExtension('KHR_parallel_shader_compile'); if (x) for (let i = 0; i < 200 && !gl.getProgramParameter(P, x.COMPLETION_STATUS_KHR); i++) await pause(16);
    return gl.getProgramParameter(P, gl.LINK_STATUS) ? P : null;
  };
  const opened = async (rd) => { // the start of a file: what is in it, and the first bytes of the pictures
    let buf = new Uint8Array(0), size = 0;
    while (!size || buf.length < 8 + size) { const { done, value: v } = await rd.read(); if (done) throw 0; const b = new Uint8Array(buf.length + v.length); b.set(buf); b.set(v, buf.length); buf = b; if (!size && buf.length >= 8) { if (String.fromCharCode(...buf.subarray(0, 4)) !== 'CLV1') throw 0; size = new DataView(buf.buffer).getUint32(4, true); } }
    const h = JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + size))), offs = [0]; for (const n of h.sizes) offs.push(offs.at(-1) + n);
    let cfg = { codec: h.codec, codedWidth: h.w, codedHeight: h.h, description: Uint8Array.from(atob(h.desc), (c) => c.charCodeAt(0)) };
    const can = (c) => VideoDecoder.isConfigSupported(c).then((x) => x.supported, () => false), soft = { ...cfg, hardwareAcceleration: 'prefer-software' };
    if (await can(soft)) cfg = soft; else if (!(await can(cfg))) throw 0; // small groups unpack faster on the processor, and the graphics chip stays free for the page
    return { h, offs, cfg, first: buf.subarray(8 + size), bits: new Uint8Array(offs.at(-1)) };
  };
  const planar = (f) => { const c = f.colorSpace; return f.format === 'I420' && c.fullRange === true && c.matrix === 'bt709'; }; // the colours these videos were made with: then nothing has to be converted on the way
  const layout = (w, h) => { const cw = (w + 1) >> 1, ch = (h + 1) >> 1; return { size: w * h + 2 * cw * ch, planes: [[w, h, 0], [cw, ch, w * h], [cw, ch, w * h + cw * ch]] }; };
  const awake = new Set(); let turning = false, last = 0, rush = 0, quota = 0, first = 0; // quota: sharp pictures that may still go to the graphics chip in this screen update, for all videos together
  const spin = (t) => { const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; let on = false; quota = dt > .025 ? 3 : dt > .012 ? 2 : 1; const all = [...awake]; first++; for (let i = 0; i < all.length; i++) if (all[(i + first) % all.length].step(dt)) on = true; if (on) requestAnimationFrame(spin); else { turning = false; last = 0; } };
  const wake = () => { if (!turning) { turning = true; requestAnimationFrame(spin); } };
  const motion = (host) => {
    const cv = document.createElement('canvas'), tex = new Map(), spare = [], inbox = [], bufs = [], doing = new Set(), kind = narrow.matches || (navigator.deviceMemory ?? 8) <= 4 ? '-s' : '';
    let ready = null, asked = false, dead = false, full = null, Q = null, S = null, got = 0, gl = null, U = {}, dec = null, flat, cost = .004, place = 0, pos = -1, vel = 0, sharp = 0, drawn = '', at = -1, nap = 0;
    cv.setAttribute('aria-hidden', 'true'); ($('.turn', host) ?? host).append(cv);
    const quit = () => { dead = true; host.classList.remove('moving'); awake.delete(api); }; // the still stays
    const canvas = async (cut) => {
      cv.width = full.w; cv.height = cut ? full.h / 2 : full.h; gl = cv.getContext('webgl2', { alpha: cut, antialias: false, depth: false, stencil: false }); if (!gl) return false;
      cv.addEventListener('webglcontextlost', quit); const P = await program(gl); if (!P) return false;
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const q = gl.getAttribLocation(P, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['mixed', 'cut', 'half_', 'planes', 'qa', 'qb', 'qmix', 'qhalf', 'qplanes', 'sharp']) U[n] = gl.getUniformLocation(P, n);
      ['ay', 'au', 'av', 'by', 'bu', 'bv', 'qy', 'qu', 'qv'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(P, n), i)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.uniform1f(U.cut, cut ? 1 : 0); gl.uniform1f(U.half_, .5 / full.h); gl.viewport(0, 0, cv.width, cv.height); return true;
    };
    const soften = (kind_) => { for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind_, k, z); };

    // ---- the light copy
    const light = async () => {
      const res = await fetch('img/motion/' + host.dataset.seq + kind + '-q.clv'); if (!res.ok) throw 0; const rd = res.body.getReader(), { h, offs, cfg, first: v0, bits } = await opened(rd);
      let end = 0; for (let v = v0; ;) { bits.set(v, end); end += v.length; const r = await rd.read(); if (r.done) break; v = r.value; } if (end < bits.length) throw 0;
      full = h.full; if (!(await canvas(h.cut))) throw 0; await quiet();
      const { size, planes } = layout(h.w, h.h), T = gl.TEXTURE_2D_ARRAY, free = []; let qflat, made = 0, fail = null, xs = [];
      const room = (f) => { qflat = planar(f); gl.uniform1f(U.qplanes, qflat ? 1 : 0); gl.uniform1f(U.qhalf, .5 / h.h); xs = (qflat ? planes : [planes[0]]).map(([w, hh], i) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE6 + i); gl.bindTexture(T, x); soften(T); gl.texStorage3D(T, 1, qflat ? gl.R8 : gl.RGB565, w, hh, h.n); return x; }); };
      const put_ = async (f) => {
        try {
          const n = f.timestamp; if (!xs.length) room(f);
          if (qflat) { const buf = free.pop() ?? new Uint8Array(size); await f.copyTo(buf, { layout: planes.map(([w, , at]) => ({ offset: at, stride: w })) }); planes.forEach(([w, hh, at], i) => { gl.activeTexture(gl.TEXTURE6 + i); gl.texSubImage3D(T, 0, 0, 0, n, w, hh, 1, gl.RED, gl.UNSIGNED_BYTE, buf, at); }); free.push(buf); }
          else { gl.activeTexture(gl.TEXTURE6); gl.texSubImage3D(T, 0, 0, 0, n, h.w, h.h, 1, gl.RGB, gl.UNSIGNED_SHORT_5_6_5, f); }
          made++;
        } catch (e) { fail = e; } finally { f.close(); }
      };
      const jobs = [], d = new VideoDecoder({ output: (f) => jobs.push(put_(f)), error: (e) => { fail = e; } }); d.configure(cfg);
      for (let n = 0; n < h.n && !fail; n++) { d.decode(new EncodedVideoChunk({ type: n ? 'delta' : 'key', timestamp: n, data: bits.subarray(offs[n], offs[n + 1]) })); while (d.decodeQueueSize > 6 && !fail) await pause(4); }
      if (!fail) await d.flush(); await Promise.all(jobs); if (d.state !== 'closed') d.close(); if (fail || made < h.n) throw 0;
      gl.uniform1f(U.sharp, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); Q = h; drawn = ''; if (awake.has(api)) wake(); // drawn once now, so the first time you see it costs nothing
    };

    // ---- the sharp one
    const keep = (f) => { if (dead || !awake.has(api)) f.close(); else { inbox.push({ n: f.timestamp, f }); wake(); } };
    const take = (it) => { // copied out of the decoder first, away from the page's own work
      if (it.begun) return; it.begun = true; if (flat === undefined) { flat = planar(it.f); gl.uniform1f(U.planes, flat ? 1 : 0); } if (!flat) { it.ok = true; return; }
      const { size, planes } = layout(full.w, full.h), buf = bufs.pop() ?? new Uint8Array(size);
      it.f.copyTo(buf, { layout: planes.map(([w, , at]) => ({ offset: at, stride: w })) }).then(() => { it.f.close(); it.buf = buf; it.ok = true; wake(); }, () => { if (inbox.includes(it)) quit(); });
    };
    const blank = () => (flat ? layout(full.w, full.h).planes : [0]).map((p) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); soften(gl.TEXTURE_2D); if (flat) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, p[0], p[1]); return x; });
    const store = ({ n, f, buf }) => { // a finished picture goes to the graphics card, a few per screen update
      if (dead || tex.has(n)) { f.close(); if (buf) bufs.push(buf); return; }
      gl.activeTexture(gl.TEXTURE9); const x = spare.pop() ?? blank(), { planes } = layout(full.w, full.h);
      try { x.forEach((z, i) => { gl.bindTexture(gl.TEXTURE_2D, z); if (!flat) return gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); const [w, h, from] = planes[i]; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, buf, from); }); } catch { f.close(); return quit(); }
      f.close(); if (buf) bufs.push(buf); tex.set(n, x);
    };
    const fill = () => { // the group the playhead is about to reach, then the next one on its way, then the one behind
      if (dead || !got || !awake.has(api)) return;
      const { h, offs, bits } = S, speed = Math.abs(vel), hurry = speed > 48, group = (n) => Math.floor(Math.min(h.n - 1, Math.max(0, n)) / h.gop), last_ = (g) => Math.min(h.n, (g + 1) * h.gop);
      const here = group(pos), g = speed > 1 ? group(pos + vel * (cost * h.gop + .03)) : here, dir = vel < -.5 ? -1 : 1, want = [g, g + dir, g - dir];
      for (const [n, x] of tex) if (!want.includes(group(n)) && group(n) !== here && !doing.has(group(n))) { tex.delete(n); spare.push(x); }
      if (doing.size || (Q && speed * cost * (hurry ? .5 : 1) > .7) || speed > 700) return; // too fast to keep up with: the light copy does it alone, and no work is wasted
      const lack = (x) => { for (let n = x * h.gop; n < last_(x); n++) if (!(hurry && n % h.gop % 2) && !tex.has(n)) return true; return false; }; // in a hurry every second picture will do
      const todo = want.find((x) => x >= 0 && x * h.gop < h.n && last_(x) <= got && !inbox.some((it) => group(it.n) === x) && lack(x)); if (todo === undefined) return;
      if (!dec || dec.state === 'closed') { dec = new VideoDecoder({ output: keep, error: quit }); dec.configure(S.cfg); }
      doing.add(todo); const t0 = performance.now(); let sent = 0;
      for (let n = todo * h.gop; n < last_(todo); n++) if (!(hurry && n % h.gop % 2)) { sent++; dec.decode(new EncodedVideoChunk({ type: n % h.gop ? 'delta' : 'key', timestamp: n, data: bits.subarray(offs[n], offs[n + 1]) })); }
      dec.flush().catch(() => {}).then(() => { doing.delete(todo); cost += ((performance.now() - t0) / 1000 / sent - cost) * .3; wake(); });
    };
    const paint = (dt) => {
      let i = Math.floor(pos + .02), j = Math.ceil(pos - .02); while (i > pos - 2 && !tex.has(i)) i--; while (j < pos + 2 && !tex.has(j)) j++;
      const have = tex.has(i) && tex.has(j); if (!have && !Q) return; const settled = have && (!Q || sharp >= 1);
      sharp = !Q ? 1 : !have ? 0 : Math.min(1, sharp + dt / .14); const f = i === j ? 0 : (pos - i) / (j - i), id = `${pos.toFixed(3)} ${have ? i + '/' + j : ''} ${sharp.toFixed(2)}`; if (id === drawn && (settled || !have)) return; drawn = id;
      if (have) { [i, j].forEach((n, k) => tex.get(n).forEach((x, m) => { gl.activeTexture(gl.TEXTURE0 + k * 3 + m); gl.bindTexture(gl.TEXTURE_2D, x); })); gl.uniform1f(U.mixed, f); }
      if (Q) { const q = Math.min(Q.n - 1, pos / Q.step), a = Math.floor(q); gl.uniform1f(U.qa, a); gl.uniform1f(U.qb, Math.min(Q.n - 1, a + 1)); gl.uniform1f(U.qmix, q - a); }
      gl.uniform1f(U.sharp, sharp); gl.drawArrays(gl.TRIANGLES, 0, 3); at = pos; host.classList.add('moving');
    };
    const drop = () => { nap = 0; for (const x of [...tex.values(), ...spare].flat()) gl.deleteTexture(x); tex.clear(); spare.length = bufs.length = 0; if (dec && dec.state !== 'closed') dec.close(); dec = null; doing.clear(); };
    const api = {
      prep: () => ready ??= !able ? Promise.resolve() : light().catch(() => { if (!full) quit(); }),
      load: async () => { // the sharp file, once the light one is there
        if (asked || !able) return; asked = true; await api.prep(); if (dead) return;
        try {
          const res = await fetch('img/motion/' + host.dataset.seq + kind + '.clv'); if (!res.ok) return; const rd = res.body.getReader(), s = await opened(rd); S = s; let end = 0, v = s.first;
          for (;;) { s.bits.set(v, end); end += v.length; while (got < s.h.n && s.offs[got + 1] <= end) got++; if (awake.has(api)) wake(); if (got === s.h.n) break; const r = await rd.read(); if (r.done) break; v = r.value; }
        } catch { /* what has arrived still plays */ }
      },
      at: (t) => { place = Math.min(1, Math.max(0, t)); if (dead || !able) return; if (!full) api.prep(); clearTimeout(nap); nap = 0; if (!awake.has(api)) { awake.add(api); pos = full ? place * (full.n - 1) : -1; vel = 0; if (Q) paint(0); } wake(); },
      sleep: () => { if (!awake.delete(api)) return; for (const it of inbox) it.f.close(); inbox.length = 0; sharp = 0; drawn = ''; if (gl) nap = setTimeout(drop, 3000); }, // you may be back in a moment
      step: (dt) => { // the camera has some weight: it follows the scroll on a soft spring and always comes to rest on a whole picture
        if (dead || !full || !(Q || got)) return false; const end = full.n - 1; if (pos < 0) pos = place * end;
        const to = Math.round(place * end); if (rush || Math.abs(to - pos) > end * .6) { pos = to; vel = 0; }
        const w = 14, x = pos - to, y = (vel + w * x) * dt, z = Math.exp(-w * dt); pos = to + (x + y) * z; vel = (vel - w * y) * z;
        const rest = Math.abs(to - pos) < .015 && Math.abs(vel) < .2; if (rest) { pos = to; vel = 0; } pos = Math.min(end, Math.max(0, pos));
        for (let k = 0; k < 2 && quota > 0 && inbox[0]?.ok; k++, quota--) store(inbox.shift());
        for (const it of inbox.slice(0, 3)) take(it);
        if (dead) return false; fill(); paint(dt); return !rest || inbox.length > 0 || (got > pos && sharp < 1);
      },
      get state() { return { pos, drawn: `${at}/${at}/0`, sharp, light: !!Q, tex: tex.size, dead, got, cost }; },
    };
    return api;
  };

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
    const slowly = Math.abs(goal() - p) < .5; // the big files wait until you stop rushing
    if (p > V0 && slowly) turns.forEach((m) => m.load());
    if (p > B0 - .3 && p < B0 + BL + .7) row.forEach((el, i) => {
      const t = slow(part(b, -.05 + i * .17, .5 + i * .17)); turns[i].at(part(b, -.05 + i * .17, .66 + i * .17));
      css(el, 'transform', narrow.matches ? `translateX(${(1 - t) * (i % 2 ? -110 : 110)}vw)` : `translateX(${(1 - t) * (1.05 * W - lefts[i] * .55)}px)`);
      css(el.children[1], 'opacity', part(b, .36 + i * .17, .52 + i * .17));
    }); else turns.forEach((m) => m.sleep());
    scenes.forEach((el, i) => {
      const d = (p - S0) / S - i, last = i === scenes.length - 1 && d > 0, x = last ? 0 : d;
      if (d > -2.2 && slowly) moves[i].load();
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
  // everything the story needs is made ready once the page is up, one thing at a time, so nothing is left to do in the middle of a scroll
  // first the big pictures: laid out once, too faint to see, so they are unpacked before you get there
  const ahead = async () => {
    if (saver) return;
    if (live && now < .2) { await quiet(); stage.classList.add('warm'); await pause(900); stage.classList.remove('warm'); }
    if (able) for (const m of [...turns, ...moves]) { await quiet(); if (live) await m.prep(); }
    const wall = $$('.belts img'); while (wall.length) { await quiet(); await Promise.all(wall.splice(0, 12).map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })); } // the parts further down
    const box = $('#wall'); if (live && now < .2 && box) { box.parentNode.style.height = box.parentNode.offsetHeight + 'px'; box.classList.add('early'); await pause(500); box.classList.remove('early'); box.parentNode.style.height = ''; }
  };
  if (document.readyState === 'complete') ahead(); else addEventListener('load', ahead);

  // the launch video: nothing of it is fetched before the click
  const film = $('#film'), tape = $('video', film);
  $('#play').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !film.showModal) return;
    e.preventDefault(); if (!tape.src) { tape.poster = 'img/circuitlabs-video.webp'; tape.src = e.currentTarget.href; }
    film.showModal(); tape.focus({ preventScroll: true }); tape.play().catch(() => {});
  });
  $('a[href="#free"]').addEventListener('click', () => { $('#free').open = true; }); // the answer is open when you get there
  $('.film-x').addEventListener('click', () => film.close());
  film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
  film.addEventListener('close', () => { tape.pause(); if (tape.ended) tape.currentTime = 0; });

  // its button leans towards the mouse on springs, the letters a little further, and wobbles back when the mouse leaves
  const play = $('#play'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
  play.addEventListener('click', () => play.classList.add('seen'));
  {
    const NEAR = 110, spring = () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }), body = spring(), lim = (v, a, b) => Math.min(b, Math.max(a, v));
    let bits = null, box = null, mx = 0, my = 0, busy = false, away = true, then = 0;
    const split = () => { // one piece per letter; a screen reader still hears the whole label
      const words = play.textContent.trim(), label = document.createElement('span'); label.className = 'letters'; label.setAttribute('aria-hidden', 'true');
      for (const ch of words) { const s = document.createElement('span'); s.textContent = ch; label.append(s); }
      play.setAttribute('aria-label', words); play.lastChild.replaceWith(label); bits = [$('svg', play), ...label.children].map((el) => ({ el, cx: 0, cy: 0, ...spring() }));
    };
    const measure = () => { // where everything sits at rest
      const r = play.getBoundingClientRect(); box = { l: r.left - body.x, r: r.right - body.x, t: r.top - body.y, b: r.bottom - body.y };
      for (const p of bits) { const q = p.el.getBoundingClientRect(); p.cx = q.left + q.width / 2 - body.x - p.x; p.cy = q.top + q.height / 2 - body.y - p.y; }
    };
    const aim = () => {
      const dx = mx - (box.l + box.r) / 2, dy = my - (box.t + box.b) / 2, far = Math.hypot(Math.max(box.l - mx, 0, mx - box.r), Math.max(box.t - my, 0, my - box.b)), pull = away ? 0 : lim(1 - far / NEAR, 0, 1);
      body.tx = lim(dx * .2, -8, 15) * pull; body.ty = lim(dy * .4, -9, 11) * pull; // never as far as the button next to it
      for (const p of bits) { const x = mx - p.cx, y = my - p.cy, k = pull * Math.exp(-(x * x) / 2600); p.tx = lim(x * .16, -3, 3) * k; p.ty = lim(y * .4, -7, 7) * k; }
      return pull > 0;
    };
    const move = (o, k, c, h) => { o.vx += ((o.tx - o.x) * k - o.vx * c) * h; o.vy += ((o.ty - o.y) * k - o.vy * c) * h; o.x += o.vx * h; o.y += o.vy * h; return Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) + (Math.abs(o.vx) + Math.abs(o.vy)) * .05 > .06; };
    const tick = (t) => {
      if (!box) measure(); aim(); const n = 4, h = Math.min(.034, Math.max(.004, (t - then) / 1000)) / n; then = t; let on = false;
      for (let i = 0; i < n; i++) { on = move(body, 210, 11, h); for (const p of bits) if (move(p, 320, 12, h)) on = true; }
      const rest = !on && !body.tx && !body.ty, at = (o) => rest ? '' : o.x.toFixed(2) + 'px ' + o.y.toFixed(2) + 'px';
      if (rest) for (const o of [body, ...bits]) o.x = o.y = o.vx = o.vy = 0;
      play.style.translate = at(body); for (const p of bits) p.el.style.translate = at(p);
      if (on) requestAnimationFrame(tick); else busy = false;
    };
    const go = () => { if (!busy) { busy = true; then = performance.now(); requestAnimationFrame(tick); } };
    const leave = () => { if (!away) { away = true; if (bits) go(); } };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !mouse.matches || calm.matches) return;
      const other = e.target.closest?.('a, button'); if ((other && other !== play) || film.open || hero.classList.contains('idle')) return leave();
      mx = e.clientX; my = e.clientY; if (!bits) split(); if (!box) measure(); away = false; if (aim() || body.x || body.y) go();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave); play.addEventListener('click', leave);
    addEventListener('scroll', () => { box = null; leave(); }, { passive: true }); addEventListener('resize', () => { box = null; });
  }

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