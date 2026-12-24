(() => {
  const $ = (s) => document.querySelector(s), site = window.SITE;
  if (!site) return;
  // download details
  $('#dl-text').textContent = site.setup.url ? 'Download the beta' : 'Beta coming soon';
  $('#dl').classList.toggle('soon', !site.setup.url); $('#dl-zip').hidden = !site.zip.url;
  const ask = $('#ask'), go = $('#ask-go');
  const askFor = (f) => { // the note comes first, the file after it
    $('#ask-file').textContent = f.name; $('#ask-hash').textContent = f.sha256;
    if (f.url) { go.href = f.url; go.removeAttribute('aria-disabled'); go.textContent = 'Download'; }
    ask.showModal();
  };
  $('#dl').addEventListener('click', () => askFor(site.setup)); $('#dl-zip').addEventListener('click', () => askFor(site.zip));
  $('#ask-no').addEventListener('click', () => ask.close()); ask.addEventListener('click', (e) => { if (e.target === ask) { const r = ask.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) ask.close(); } });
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
  go.addEventListener('click', () => { if (!go.href) return; ask.close(); note.textContent = 'Your download is starting. When it is done, open the file from your Downloads folder.'; });
})();
