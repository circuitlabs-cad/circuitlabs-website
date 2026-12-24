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
