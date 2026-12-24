(() => {
  const $ = (s) => document.querySelector(s), site = window.SITE;
  if (!site) return;
  // download details
  $('#dl-text').textContent = site.setup.url ? 'Download the beta' : 'Beta coming soon';
  const go = $('#dl');
  if (site.setup.url) { go.href = site.setup.url; go.classList.remove('soon'); go.removeAttribute('aria-disabled'); }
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
  go.addEventListener('click', () => { if (go.href) note.textContent = 'Your download is starting. When it is done, open the file from your Downloads folder. If Windows shows a warning, that is because the app has not been code-signed yet.'; });
})();
