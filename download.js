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
    const send = $('#dl-send'), link = 'https://circuitlabs.ca/download'; send.hidden = false;
    // phones and tablets can't run the file, so sending the page is their only button (styles.css hides the download)
    if (document.documentElement.classList.contains('phone')) { send.textContent = 'Send to my PC'; send.className = 'btn big-btn'; }
    send.addEventListener('click', async () => {
      try { if (navigator.share) await navigator.share({ title: 'CircuitLabs', url: link }); else { await navigator.clipboard.writeText(link); send.textContent = 'Link copied'; note.textContent = 'Send it to yourself, then open it on your PC.'; } }
      catch (e) { if (e.name !== 'AbortError') note.textContent = 'Open this address on your PC: ' + link; }
    });
  }
  // the note about Windows' warning comes first, the file after it
  const ask = $('#ask');
  dl.addEventListener('click', () => ask.showModal());
  // counts the download (see the privacy policy), unless the browser asks not to. The file never waits for it
  const count = () => { if (site.counter && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') try { navigator.sendBeacon(site.counter + '/count', (site.version + ' ' + (window.visitId || '')).trim()); } catch { /* not counted */ } };
  go.addEventListener('click', () => { count(); ask.close(); note.textContent = 'Your download is starting. When it is done, open the file from your Downloads folder.'; });
  $('#ask-no').addEventListener('click', () => ask.close());
  ask.addEventListener('click', (e) => { if (e.target === ask) { const r = ask.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ask.close(); } });
})();
