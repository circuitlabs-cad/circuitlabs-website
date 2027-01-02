// Shows the plans in the visitor's own money, on the pricing page and on the account page (server/web/build.mjs copies it). Our server says the currency, the rate and the VAT (local() in server/web/worker.js).
// An estimate: Stripe does the real sum on its page. Without an answer the US dollars in the page stay.
if (location.hash === '#year') { document.querySelector('[name=bill][value=year]')?.click(); document.getElementById('plans')?.scrollIntoView(); } // back from signing in, with the plan that was picked
(async () => {
  const r = await fetch(document.currentScript.dataset.from).catch(() => null), l = r?.ok ? await r.json().catch(() => null) : null; if (!l?.rate) return;
  for (const e of document.querySelectorAll('[data-usd]')) {
    const n = +e.dataset.usd * l.rate * (1 + (l.vat ?? 0) / 100);
    e.textContent = new Intl.NumberFormat('en-US', { style: 'currency', currency: l.currency, ...(!n || n >= 1000 ? { maximumFractionDigits: 0 } : {}) }).format(n);
    if (e.parentNode.matches('.price')) e.parentNode.classList.toggle('long', e.textContent.length > 6);
  }
  for (const e of document.querySelectorAll('[data-tax]')) e.textContent = l.vat ? 'With VAT' : 'Before tax';
  document.getElementById('local-note').hidden = false;
})();
