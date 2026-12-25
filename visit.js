// made by build.cjs from server/downloads/visit.js. What this sends is described in the privacy policy; nothing is saved in the browser
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const page = document.currentScript.dataset.page || '/' + location.pathname.toLowerCase().replace(/\.html$/, '').replace(/(^|\/)index$/, '').replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9/-]/g, '').slice(0, 60);
  const send = (to, text) => { try { navigator.sendBeacon('https://circuitlabs-downloads.circuitlabs-support.workers.dev/' + to, text); } catch { /* not counted */ } };
  const start = () => {
    // where from: the name in a shared link (?utm_source=discord), or else the name of the site before this one
    let from = ''; try { from = new URL(document.referrer).hostname.replace(/^www\./, ''); if (from === location.hostname.replace(/^www\./, '')) from = '/'; } catch { /* unknown */ }
    const named = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase().replace(/^www\./, ''); if (from !== '/' && /^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(named)) from = named;
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); // stands for this one opening of this page
    const fresh = performance.getEntriesByType('navigation')[0]?.type === 'navigate'; // not a reload or Back
    let secs = 0, told = '', deep = 0, moves = 0, human = 0, asked = 0, last = Date.now();
    window.visitId = id;
    send('visit', `${page} ${from.slice(0, 60) || '-'} ${id} ${fresh ? 'n' : 'a'}${navigator.webdriver ? 'w' : ''}`);
    const tell = () => { const t = `${id} ${secs} ${deep} ${human} ${asked}`; if (t !== told) { told = t; send('time', t); } };
    const look = () => { deep = Math.max(deep, Math.min(100, Math.round((scrollY + innerHeight) / document.documentElement.scrollHeight * 100))); };
    const here = (e) => { if (!e.isTrusted) return; last = Date.now(); if (e.type !== 'pointermove' || ++moves > 2) human = 1; };
    for (const t of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(t, here, { passive: true, capture: true });
    addEventListener('scroll', look, { passive: true }); look();
    document.addEventListener('click', (e) => { if (e.target.closest?.('#dl')) { asked = 1; tell(); } });
    // seconds the page is on screen and in use; two minutes without a touch and it stops
    setInterval(() => { if (document.hidden || Date.now() - last > 120000) return; secs++; if (secs === 10 || secs === 30 || secs % 60 === 0) tell(); }, 1000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) tell(); }); addEventListener('pagehide', tell);
  };
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true }); else start(); // a page the browser loads ahead isn't a visit yet
})();
