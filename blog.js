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
  const PIC = /^!\[([^\]]*)\]\(pic:([0-9a-f]{24}) (\d{1,4})x(\d{1,4})\)$/;
  const body = (text, from) => {
    const out = []; let words = [], items = [], code = null;
    const end = () => { if (words.length) out.push(`<p>${words.map(inline).join('<br>')}</p>`); if (items.length) out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); words = []; items = []; };
    for (const line of String(text).replace(/\r/g, '').split('\n')) {
      if (/^```/.test(line)) { if (code) { out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else { end(); code = []; } continue; }
      if (code) { code.push(line); continue; }
      const t = line.trim(), pic = PIC.exec(t);
      if (!t) end();
      else if (pic) { end(); out.push(`<img src="${from}/${pic[2]}.webp" alt="${esc(pic[1])}" width="${pic[3]}" height="${pic[4]}" loading="lazy">`); }
      else if (/^#{1,3} /.test(t)) { end(); out.push(`<h3>${inline(t.replace(/^#+ /, ''))}</h3>`); }
      else if (/^[-*] /.test(t)) { if (words.length) end(); items.push(t.slice(2)); }
      else { if (items.length) end(); words.push(t); }
    }
    if (code) out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
    end(); return out.join('\n');
  };
  const date = (at) => new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Toronto' });
  const post = (p, from) => `<article class="post" id="${esc(p.slug)}"><p class="post-when">${esc(p.kind)} · <time datetime="${new Date(p.at).toISOString()}">${date(p.at)}</time></p><h2><a href="#${esc(p.slug)}">${esc(p.title)}</a></h2>\n${body(p.text, from)}</article>`;
  const list = (posts, from) => posts.map((p) => post(p, from)).join('\n') || '<p class="lead">No posts yet.</p>';
  const stamp = (posts) => `${posts.length}-${Math.max(0, ...posts.map((p) => p.edited))}`; // changes with every new, edited or removed post
  const BLOG = { body, date, list, stamp };
  if (typeof module === 'object') { module.exports = BLOG; return; }
  window.BLOG = BLOG;

  // the page: the newest posts from the server; without it, the copy that came with the page stays
  const box = document.getElementById('posts'), more = document.getElementById('older'); if (!box || !more) return;
  const FIRST = 10; let all = false;
  const asked = () => { try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } };
  const cut = () => { const l = [...box.children], a = asked(); if (l.indexOf(a) >= FIRST) all = true; l.forEach((e, i) => { e.hidden = !all && i >= FIRST; }); more.hidden = all || l.length <= FIRST; };
  const go = () => { cut(); const a = asked(); if (a && box.contains(a)) a.scrollIntoView(); };
  more.onclick = () => { all = true; cut(); box.children[FIRST]?.querySelector('a')?.focus(); };
  addEventListener('hashchange', go); cut();
  fetch(box.dataset.from, { cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))).then((posts) => {
    if (stamp(posts) === box.dataset.stamp) return;
    box.innerHTML = list(posts, box.dataset.from); go();
  }).catch(() => { /* the copy stays */ });
})();
