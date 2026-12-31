// How a blog post looks. Used three times, so they can't differ: by the blog page, by projects.cjs (the copy inside the page, for search engines) and by the
// preview in the private hub (server/downloads/hub.html). The posts themselves are kept by our server, so a new website never touches them.
(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const TAB = ' target="_blank" rel="noopener"'; // links to a full address open in a new tab
  // `code`, **bold**, [words](address) and plain addresses. Everything is escaped first, so a post can never add its own HTML
  const inline = (s) => esc(s).replace(/`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)|(https?:\/\/(?:(?!&(?:quot|lt|gt);)[^\s])+)/g, (m, code, bold, words, to, bare) => {
    if (code !== undefined) return `<code>${code}</code>`;
    if (bold !== undefined) return `<strong>${bold}</strong>`;
    if (words !== undefined) return `<a href="${to}"${to[0] === '/' ? '' : TAB}>${words}</a>`;
    const end = /[.,;:!?)]*$/.exec(bare)[0], url = bare.slice(0, bare.length - end.length);
    return `<a href="${url}"${TAB}>${url}</a>${end}`;
  });
  // a line that is only a picture or only an address (and maybe its place) stands on its own: a picture, a video or a card
  const ALONE = /^(?:!\[([^\]]*)\]\(pic:([0-9a-f]{24}) (\d{1,4})x(\d{1,4})\)|(https?:\/\/[^\s/]+\S*))(?: (left|middle|right))?$/;
  const video = (url) => { // the YouTube video in an address, if there is one
    let u; try { u = new URL(url); } catch { return null; } const host = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname.split('/');
    const id = host === 'youtu.be' ? p[1] : /^youtube(-nocookie)?\.com$/.test(host) ? (p[1] === 'watch' ? u.searchParams.get('v') : /^(shorts|live|embed)$/.test(p[1]) ? p[2] : '') : '';
    if (!/^[\w-]{11}$/.test(id ?? '')) return null;
    const t = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t') ?? u.searchParams.get('start') ?? '');
    return { id, short: p[1] === 'shorts', start: t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0 };
  };
  // the pieces of a post, split by empty lines. Code stays together, and what stands alone is its own piece
  const blocks = (text) => {
    const out = []; let cur = [], code = false; const end = () => { if (cur.length) out.push(cur.join('\n')); cur = []; };
    for (const line of String(text).replace(/\r/g, '').split('\n')) {
      const t = line.trim();
      if (code) { cur.push(line); if (/^```/.test(line)) { code = false; end(); } }
      else if (/^```/.test(line)) { end(); code = true; cur.push(line); }
      else if (!t) end(); else if (ALONE.test(t)) { end(); out.push(t); } else cur.push(line);
    }
    end(); return out;
  };
  // links = what our server knows about the addresses: { title, about, pic }. Without it the address itself is shown
  const alone = ([, alt, pic, w, h, url, place], from, links, i) => {
    const fig = (kind, inside) => `<figure class="${[kind, place].filter(Boolean).join(' ')}" data-i="${i}">${inside}</figure>`;
    if (pic) return fig('post-pic', `<img src="${from}/${pic}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy">`);
    const v = video(url), k = links?.[url] ?? {}, shot = k.pic ? `<img src="${from}/${esc(k.pic)}.webp" alt="Preview of ${esc(k.title || 'this link')}" loading="lazy">` : '';
    if (v) return fig('post-video' + (v.short ? ' short' : ''), `<a href="https://www.youtube.com/watch?v=${v.id}${v.start ? '&amp;t=' + v.start : ''}" data-video="${v.id}" data-start="${v.start}" aria-label="Play ${esc(k.title || 'video')}">${shot}<i></i></a><figcaption>${k.title ? esc(k.title) + ' · ' : ''}Plays from YouTube</figcaption>`);
    let site = url; try { site = new URL(url).hostname.replace(/^www\./, ''); } catch { /* as it is */ }
    return fig('post-link', `<a href="${esc(url)}"${TAB}>${shot}<span><b>${esc(k.title || url.replace(/^https?:\/\/(www\.)?/, ''))}</b>${k.about ? `<span>${esc(k.about)}</span>` : ''}<small>${esc(site)}</small></span></a>`);
  };
  const piece = (block, from, links, i) => {
    if (/^```/.test(block)) return `<pre><code>${esc(block.replace(/^```.*\n?/, '').replace(/\n?```\s*$/, ''))}</code></pre>`;
    const own = ALONE.exec(block); if (own) return alone(own, from, links, i);
    const out = []; let words = [], items = [];
    const end = () => { if (words.length) out.push(`<p>${words.map(inline).join('<br>')}</p>`); if (items.length) out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); words = []; items = []; };
    for (const line of block.split('\n')) {
      const t = line.trim();
      if (/^#{1,3} /.test(t)) { end(); out.push(`<h3>${inline(t.replace(/^#+ /, ''))}</h3>`); }
      else if (/^[-*] /.test(t)) { if (words.length) end(); items.push(t.slice(2)); }
      else { if (items.length) end(); words.push(t); }
    }
    end(); return out.join('\n');
  };
  const body = (text, from, links) => blocks(text).map((b, i) => piece(b, from, links, i)).join('\n');
  const date = (at) => new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
  // brand/logo-mark.svg in a circle; drawn here because the hub may not load files
  const FACE = '<svg viewBox="-7 -7 38 38" width="46" height="46" aria-hidden="true"><circle cx="12" cy="12" r="18.5" fill="#0d0e11" stroke="#3a414b"/><path d="M0.47 7.83L4.61 3.81V20.18L0.47 16.03Z" fill="#6686DF"/><path d="M4.61 3.81H18.45V7.91H10.89L9.45 9.35V14.65L10.89 16.09H18.45V20.18H4.61Z" fill="#7398FD"/><path d="M11.25 9.53H18.47V14.31H11.25Z" fill="#747474"/><path d="M18.47 9.53H23.56V14.31H18.47Z" fill="#B0B0B0"/></svg>';
  // pages = the posts that had a page of their own (/blog/<slug>) when the website was published; a newer one is a place on the blog page. one = this is that page
  const post = (p, from, pages = [], one = false) => `<article class="post" id="${esc(p.slug)}"><div class="post-by">${FACE}<div><b>CircuitLabs Team</b><span class="post-when">${esc(p.kind)} · <time datetime="${new Date(p.at).toISOString()}">${date(p.at)}</time></span></div></div>${one ? `<h1>${esc(p.title)}</h1>` : `<h2><a href="${pages.includes(p.slug) ? '/blog/' : '#'}${esc(p.slug)}">${esc(p.title)}</a></h2>`}\n${body(p.text, from, p.links)}</article>`;
  const list = (posts, from, pages, one) => posts.map((p) => post(p, from, pages, one)).join('\n') || '<p class="lead">No posts yet.</p>';
  const stamp = (posts) => `${posts.length}-${Math.max(0, ...posts.map((p) => p.edited))}`; // changes with every new, edited or removed post
  const BLOG = { ALONE, blocks, body, date, list, stamp };
  if (typeof module === 'object') { module.exports = BLOG; return; }
  window.BLOG = BLOG;

  // the page: grey shapes until the server has answered (blog.html adds .ready by itself after 4 seconds), then the newest posts; without the server, the copy that came with the page
  const box = document.getElementById('posts'), more = document.getElementById('older'); if (!box) return;
  const FIRST = 10, one = box.dataset.one, pages = (box.dataset.pages ?? '').split(' '); let all = false;
  const asked = () => { try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } };
  const cut = () => { if (!more) return; const l = [...box.children], a = asked(); if (l.indexOf(a) >= FIRST) all = true; l.forEach((e, i) => { e.hidden = !all && i >= FIRST; }); more.hidden = all || l.length <= FIRST; };
  const soft = () => { for (const i of box.querySelectorAll('.post img')) if (!i.complete) { i.classList.add('load'); i.onload = i.onerror = () => i.classList.remove('load'); } }; // a picture is a grey shape until it is there
  const go = () => { cut(); const a = asked(); if (a && box.contains(a)) a.scrollIntoView(); };
  if (more) more.onclick = () => { all = true; cut(); box.children[FIRST]?.querySelector('a')?.focus(); };
  // nothing is loaded from YouTube until someone presses play (the privacy policy says so)
  box.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-video]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault();
    const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0${+a.dataset.start ? '&start=' + a.dataset.start : ''}`;
    f.title = a.getAttribute('aria-label').replace(/^Play /, ''); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.className = 'load'; f.onload = () => { f.className = ''; }; a.replaceWith(f); f.focus();
  });
  const show = (posts) => { if (posts && one) posts = posts.filter((p) => p.slug === one); if (posts && stamp(posts) !== box.dataset.stamp) box.innerHTML = one && !posts.length ? '<p class="lead">This post was removed.</p>' : list(posts, box.dataset.from, pages, !!one); box.classList.add('ready'); soft(); go(); };
  addEventListener('hashchange', go); cut();
  fetch(box.dataset.from, { cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))).then(show, () => show());
})();
