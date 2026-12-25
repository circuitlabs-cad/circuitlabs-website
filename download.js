(() => {
  const $ = (s) => document.querySelector(s), site = window.SITE;
  if (!site) return;
  // download details
  $('#dl-text').textContent = site.setup.url ? 'Download the beta' : 'Beta coming soon';
  const dl = $('#dl'), go = $('#ask-go');
  if (site.setup.url) { go.href = site.setup.url; dl.classList.remove('soon'); dl.disabled = false; }
  $('#v').textContent = 'Version ' + site.version + ' beta';
  $('#dl-name').textContent = site.setup.name; $('#dl-size').textContent = site.setup.mb + ' MB'; $('#dl-sha').textContent = site.setup.sha256;
  const note = $('#dl-note');
  if (!/Windows/.test(navigator.userAgent)) {
    note.textContent = 'CircuitLabs runs on Windows PCs, so open this page on yours to install it.';
    const send = $('#dl-send'), link = location.href.split('#')[0]; send.hidden = false;
    send.addEventListener('click', async () => {
      try { if (navigator.share) await navigator.share({ title: 'CircuitLabs', url: link }); else { await navigator.clipboard.writeText(link); send.textContent = 'Link copied'; } }
      catch (e) { if (e.name !== 'AbortError') note.textContent = 'Open this address on your PC: ' + link; }
    });
  }
  // the note about Windows' warning comes first, the file after it
  const ask = $('#ask');
  dl.addEventListener('click', () => ask.showModal());
  // counts visits and downloads (day, country and region; see the privacy policy), unless the browser asks not to. Nothing ever waits for it
  const tell = (what, text) => { if (site.counter && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') try { navigator.sendBeacon(site.counter + what, text); } catch { /* not counted */ } };
  const count = () => tell('/count', site.version);
  // where the visitor came from: only the name of the site, or which of our own pages
  const from = () => { try { const u = new URL(document.referrer); return u.hostname.replace(/^www\./, '') === 'circuitlabs.ca' ? '/' + (u.pathname.split('/')[1] || '').replace(/\.html$|[^a-z0-9-]/g, '').replace(/^index$/, '') : u.hostname.replace(/^www\./, ''); } catch { return ''; } };
  if (performance.getEntriesByType('navigation')[0]?.type === 'navigate') tell('/visit', from()); // not on reload or Back
  go.addEventListener('click', () => { count(); ask.close(); note.textContent = 'Your download is starting. When it is done, open the file from your Downloads folder.'; });
  $('#ask-no').addEventListener('click', () => ask.close());
  ask.addEventListener('click', (e) => { if (e.target === ask) { const r = ask.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ask.close(); } });
})();
