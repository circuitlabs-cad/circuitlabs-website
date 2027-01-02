// Refreshes everything on the page that comes from the project: data.js (parts, version, file sizes, checksums),
// update.json, terms.html and privacy.html. Run it after each release and after editing styles.css or main.js:  .tools\node\node.exe website\build.cjs
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), { rolldown } = require(path.join(root, 'node_modules', 'rolldown'));

// ---- the only setting: the GitHub project whose Releases hold the installer (nothing else is kept there). Each release is tagged v<version>.
// '' = not online yet
const RELEASES = 'https://github.com/circuitlabs-cad/circuitlabs-downloads';
// the headline number on the main page; the line under it says how many are really in this version
const PARTS_SHOWN = 107;
// the version of the terms shown on the website; terms.html is only made again when this matches src/legal/eula.ts
const TERMS_ONLINE = '2.4';
// the same for the privacy policy: raise it to 2.7 together with the app version that counts copies in use (electron/usage.cjs)
const PRIVACY_ONLINE = '3.0';
// true once app.circuitlabs.ca runs on server/web (sign-in and payments): puts the web version's part into the terms and the privacy policy
const WEB_ONLINE = true;

const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const DOWNLOAD_BASE = RELEASES && `${RELEASES}/releases/download/v${version}/`;
const sums = fs.readFileSync(path.join(root, 'release', 'SHA256.txt'), 'utf8').trim().split(/\r?\n/).map((l) => l.trim().split(/\s+/));
const file = (end) => {
  const name = `CircuitLabs-${version}-${end}`, sum = sums.find((s) => s[1] === name);
  if (!sum) throw new Error(`release/SHA256.txt has no ${name}: make the release first.`);
  return { name, sha256: sum[0], mb: Math.round(fs.statSync(path.join(root, 'release', name)).size / 1e6), url: DOWNLOAD_BASE && DOWNLOAD_BASE + name };
};
const parts = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'parts', 'list.json'), 'utf8')).map(({ name, category, file }) => ({ name, category, file }));
// update.json tells installed copies about this version. Publish it only after the files are on GitHub: people are offered the update at once
const upd = path.join(__dirname, 'update.json'), { sign } = require(path.join(root, 'tools', 'sign-update.cjs'));
if (RELEASES) {
  const f = file('setup.exe');
  fs.writeFileSync(upd, sign({ version, url: f.url, sha256: f.sha256, size: fs.statSync(path.join(root, 'release', f.name)).size }));
} else fs.rmSync(upd, { force: true });

// the legal texts are the app's own, so the two can't drift apart
const legal = async (f) => {
  // same setting as tools/make-release.cjs: the texts for a release without the store
  const plugins = [{ name: 'store-off', transform: (code, id) => id.endsWith('release.ts') ? code.replace('(import.meta as any).env', "({ VITE_STORE: 'off' })") : null }];
  const { output } = await (await rolldown({ input: path.join(root, 'src', 'legal', f + '.ts'), plugins })).generate({ format: 'cjs' });
  const m = { exports: {} };
  new Function('module', 'exports', output[0].code)(m, m.exports);
  return m.exports;
};
const page = (name, title, about, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} - CircuitLabs</title>
<meta name="description" content="${about}"><link rel="canonical" href="https://circuitlabs.ca/${name}.html">
<meta property="og:type" content="website"><meta property="og:site_name" content="CircuitLabs"><meta property="og:url" content="https://circuitlabs.ca/${name}.html"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:image" content="https://circuitlabs.ca/img/circuitlabs-3d-circuit-simulator.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://circuitlabs.ca/img/circuitlabs-3d-circuit-simulator.jpg">
<link rel="icon" href="brand/app-icon-256.png" type="image/png" sizes="256x256"><link rel="stylesheet" href="styles.css"></head>
<body class="doc"><canvas id="traces" aria-hidden="true"></canvas><header class="nav"><a class="logo" href="/"><img src="brand/logo-mark.svg" alt="CircuitLabs logo" width="26" height="26"><span><b>Circuit</b>Labs</span></a><a class="nav-link" href="/">Back to the main page</a></header>
<main class="legal">${body.replace(/<h2>(.*?)<\/h2>/, '<h1>$1</h1>')}</main><script src="traces.js" defer></script><!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a75f0e126a4a4bbbbdfa5f929f756bb4"}'></script><!-- End Cloudflare Web Analytics --></body></html>
`;
(async () => {
  const { EULA_TERMS_HTML, EULA_VERSION } = await legal('eula'), { PRIVACY_HTML, PRIVACY_VERSION, PRIVACY_OFFLINE, COUNTER } = await legal('privacy'), web = WEB_ONLINE ? await import('../web-trial/web/legal.mjs') : { TERMS: '', PRIVACY: '' };
  // the download counter's address comes from the legal texts, so the page can't count without the privacy policy saying so
  fs.writeFileSync(path.join(__dirname, 'data.js'), `// made by build.cjs\nwindow.SITE = ${JSON.stringify({ version, shown: PARTS_SHOWN, counter: COUNTER || undefined, setup: file('setup.exe'), parts }, null, 1)};\n`);
  if (PRIVACY_OFFLINE && PRIVACY_HTML !== PRIVACY_OFFLINE) throw new Error('these are the store texts, not the release ones');
  if (EULA_VERSION !== TERMS_ONLINE) console.log(`NOTE: terms.html keeps version ${TERMS_ONLINE}. Version ${EULA_VERSION} is not on the website (TERMS_ONLINE in build.cjs).`);
  else fs.writeFileSync(path.join(__dirname, 'terms.html'), page('terms', 'Terms of Service', 'The license agreement and terms of service for the CircuitLabs desktop app' + (WEB_ONLINE ? ' and CircuitLabs Web.' : '.'), EULA_TERMS_HTML + web.TERMS));
  if (PRIVACY_VERSION !== PRIVACY_ONLINE) console.log(`NOTE: privacy.html keeps version ${PRIVACY_ONLINE}. Version ${PRIVACY_VERSION} is not on the website (PRIVACY_ONLINE in build.cjs).`);
  else fs.writeFileSync(path.join(__dirname, 'privacy.html'), page('privacy', 'Privacy Policy', 'What CircuitLabs does and does not do with your data. ' + (WEB_ONLINE ? 'No ads, and your projects stay on your device.' : 'The app has no accounts and no ads.') + '', PRIVACY_HTML + web.PRIVACY));
  // every page names its styles and scripts with a stamp of their contents, so a browser never mixes a new page with old saved files
  const stamp = (n) => require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname, n))).digest('hex').slice(0, 10);
  for (const p of ['index.html', 'download.html', 'pricing.html', 'terms.html', 'privacy.html']) {
    const at = path.join(__dirname, p); let html = fs.readFileSync(at, 'utf8').replace(/("softwareVersion":")[^"]*/, `$1${version}`);
    // the main page's questions, repeated for search engines and AI tools in the words people see
    if (p === 'index.html') html = html.replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/, (_, a, json, b) => {
      const ld = JSON.parse(json), text = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      const all = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(([, q, x]) => ({ '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(x) } }));
      if (all.length < 5) throw new Error('the questions on the main page were not found');
      ld['@graph'] = [...ld['@graph'].filter((n) => n['@type'] !== 'FAQPage'), { '@type': 'FAQPage', '@id': 'https://circuitlabs.ca/#faq', mainEntity: all }];
      return a + JSON.stringify(ld) + b;
    });
    fs.writeFileSync(at, html.replace(/(href|src)="(styles\.css|pricing\.css|data\.js|main\.js|traces\.js|local-price\.js|download\.js)(?:\?v=\w+)?"/g, (_, k, n) => `${k}="${n}?v=${stamp(n)}"`));
  }
  // the blog's posts are kept by our server; the page gets a copy for search engines and for when the server can't be reached, and so does this PC
  const copy = path.join(__dirname, '../server/downloads/blog-posts.json'), old = fs.existsSync(copy) ? JSON.parse(fs.readFileSync(copy, 'utf8')) : [];
  try {
    const r = await fetch(COUNTER + '/blog', { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('status ' + r.status);
    const posts = await r.json(), gone = old.filter((p) => !posts.some((q) => q.id === p.id));
    if (gone.length) fs.writeFileSync(path.join(root, 'backup', `blog-posts-removed-${Date.now()}.json`), JSON.stringify(gone, null, 1)); // taken off the site since the last time
    fs.writeFileSync(copy, JSON.stringify(posts, null, 1) + '\n'); console.log(`blog posts: ${posts.length}`);
  } catch (e) { console.log(`NOTE: the blog posts could not be read (${e.message}). The page keeps the ${old.length} of last time and still loads new ones by itself.`); if (!fs.existsSync(copy)) fs.writeFileSync(copy, '[]\n'); }
  // every page counts its visits (see server/downloads and the privacy policy), unless the browser asks not to; projects.cjs puts it in the pages
  fs.writeFileSync(path.join(__dirname, 'visit.js'), !COUNTER ? '// off\n' : fs.readFileSync(path.join(__dirname, '../server/downloads/visit.js'), 'utf8').replace('__COUNTER__', COUNTER));
  require('./projects.cjs'); // the project, part, simulator and blog pages, with the code and names of this version's examples
  console.log(`website ready: ${version}, ${parts.length} parts, download link ${DOWNLOAD_BASE || 'NOT SET'}`);
})();
