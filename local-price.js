// Shows the plans in the visitor's own money, on the pricing page and on the account page (server/web/build.mjs copies it). These are set prices, not conversions: our server says them (SET in server/web/worker.js), and Stripe charges the same. Without an answer the US dollars in the page stay.
if (location.hash === '#year') document.querySelector('[name=bill][value=year]')?.click(); // back from signing in: the plan that was picked
(async () => {
  const r = await fetch(document.currentScript.dataset.from).catch(() => null), l = r?.ok ? await r.json().catch(() => null) : null; if (!l?.lessons) return;
  const now = { 0: 0, 29: l.lessons, 6: l.month, 48: l.year, 24: 12 * l.month - l.year }, as = new Intl.NumberFormat('en-US', { style: 'currency', currency: l.currency, maximumFractionDigits: 0 });
  for (const e of document.querySelectorAll('[data-usd]')) {
    e.textContent = as.format(now[e.dataset.usd]);
    if (e.parentNode.matches('.price')) e.parentNode.classList.toggle('long', e.textContent.length > 6);
  }
  for (const e of document.querySelectorAll('[data-tax]')) e.textContent = l.tax ? 'Tax included' : 'Before tax';
})();
