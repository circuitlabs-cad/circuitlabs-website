// The project pages: picture placeholders, the copy button and long code
for (const box of document.querySelectorAll('.ph')) {
  const img = box.querySelector('img'), ok = () => box.classList.add('ok');
  if (img.complete) ok(); else { img.addEventListener('load', ok); img.addEventListener('error', ok); }
}

const src = document.getElementById('src'), copy = document.getElementById('copy'), more = document.getElementById('more');
if (copy) copy.onclick = async () => {
  try { await navigator.clipboard.writeText(src.textContent + '\n'); copy.textContent = 'Copied'; } catch { copy.textContent = 'Not copied'; }
  setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
};
if (src && src.scrollHeight > 760) {
  const box = src.parentElement;
  box.classList.add('cut'); more.hidden = false;
  const open = () => { box.classList.remove('cut'); more.hidden = true; };
  more.onclick = () => { open(); src.focus({ preventScroll: true }); };
  // someone selecting or tabbing into the code wants all of it
  src.addEventListener('focus', open, { once: true });
}

// the parts page: shows only the parts whose name has every word that is typed
const find = document.getElementById('find');
if (find) {
  find.parentElement.hidden = false; const kinds = [...document.querySelectorAll('.pj-kind')].map((el) => ({ el, tiles: [...el.querySelectorAll('li')].map((li) => ({ li, name: li.textContent.toLowerCase() })) }));
  const show = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean); let any = false; document.querySelector('.jump').hidden = words.length > 0;
    for (const k of kinds) { let n = 0; for (const t of k.tiles) { const on = words.every((w) => t.name.includes(w)); t.li.hidden = !on; n += on; } k.el.hidden = !n; any ||= n > 0; }
    document.getElementById('none').hidden = any;
  };
  find.addEventListener('input', show); show();
}
