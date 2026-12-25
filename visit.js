// made by build.cjs
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return; // not on reload or Back
  const page = document.currentScript.dataset.page || '/' + location.pathname.toLowerCase().replace(/\.html$/, '').replace(/(^|\/)index$/, '').replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9/-]/g, '').slice(0, 60);
  let from = ''; try { from = new URL(document.referrer).hostname.replace(/^www\./, ''); if (from === 'circuitlabs.ca') from = '/'; } catch { /* unknown */ }
  const send = () => { try { navigator.sendBeacon('https://circuitlabs-downloads.circuitlabs-support.workers.dev/visit', (page + ' ' + from).trim()); } catch { /* not counted */ } };
  if (document.prerendering) document.addEventListener('prerenderingchange', send, { once: true }); else send(); // a page the browser loads ahead isn't a visit yet
})();
