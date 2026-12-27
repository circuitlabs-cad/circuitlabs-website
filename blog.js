// How a blog post looks. Used three times, so they can't differ: by the blog page, by projects.cjs (the copy inside the page, for search engines) and by the
// preview in the private hub (server/downloads/hub.html). The posts themselves are kept by our server, so a new website never touches them.
(() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // `code`, **bold**, [words](address) and plain addresses. Everything is escaped first, so a post can never add its own HTML
  const inline = (s) => esc(s).replace(/`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)|(https?:\/\/(?:(?!&(?:quot|lt|gt);)[^\s])+)/g, (m, code, bold, words, to, bare) => {
    if (code !== undefined) return `<code>${code}</code>`;
    if (bold !== undefined) return `<strong>${bold}</strong>`;
    if (words !== undefined) return `<a href="${to}">${words}</a>`;
    const end = /[.,;:!?)]*$/.exec(bare)[0], url = bare.slice(0, bare.length - end.length);
    return `<a href="${url}">${url}</a>${end}`;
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
    return fig('post-link', `<a href="${esc(url)}">${shot}<span><b>${esc(k.title || url.replace(/^https?:\/\/(www\.)?/, ''))}</b>${k.about ? `<span>${esc(k.about)}</span>` : ''}<small>${esc(site)}</small></span></a>`);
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
  const post = (p, from) => `<article class="post" id="${esc(p.slug)}"><p class="post-when">${esc(p.kind)} · <time datetime="${new Date(p.at).toISOString()}">${date(p.at)}</time></p><h2><a href="#${esc(p.slug)}">${esc(p.title)}</a></h2>\n${body(p.text, from, p.links)}</article>`;
  const list = (posts, from) => posts.map((p) => post(p, from)).join('\n') || '<p class="lead">No posts yet.</p>';
  const stamp = (posts) => `${posts.length}-${Math.max(0, ...posts.map((p) => p.edited))}`; // changes with every new, edited or removed post
  const BLOG = { ALONE, blocks, body, date, list, stamp };
  if (typeof module === 'object') { module.exports = BLOG; return; }
  window.BLOG = BLOG;

  // the page: the newest posts from the server; without it, the copy that came with the page stays
  const box = document.getElementById('posts'), more = document.getElementById('older'); if (!box || !more) return;
  const FIRST = 10; let all = false;
  const asked = () => { try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } };
  const cut = () => { const l = [...box.children], a = asked(); if (l.indexOf(a) >= FIRST) all = true; l.forEach((e, i) => { e.hidden = !all && i >= FIRST; }); more.hidden = all || l.length <= FIRST; };
  const go = () => { cut(); const a = asked(); if (a && box.contains(a)) a.scrollIntoView(); };
  more.onclick = () => { all = true; cut(); box.children[FIRST]?.querySelector('a')?.focus(); };
  // nothing is loaded from YouTube until someone presses play (the privacy policy says so)
  box.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-video]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault();
    const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0${+a.dataset.start ? '&start=' + a.dataset.start : ''}`;
    f.title = a.getAttribute('aria-label').replace(/^Play /, ''); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; a.replaceWith(f); f.focus();
  });
  addEventListener('hashchange', go); cut();
  fetch(box.dataset.from, { cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))).then((posts) => {
    if (stamp(posts) === box.dataset.stamp) return;
    box.innerHTML = list(posts, box.dataset.from); go();
  }).catch(() => { /* the copy stays */ });
})();
