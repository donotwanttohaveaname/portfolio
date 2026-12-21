const NAMES = { growth: 'fractional growth lead', search: 'seo + aeo', ads: 'paid ads', web: 'interactive web design', mentoring: 'mentoring', side: 'side projects' };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const picked = document.getElementById('picked');
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (!go) return;
  e.preventDefault();
  picked.textContent = 'you picked ' + NAMES[go.dataset.go] + '. that world gets built once this screen is right.';
});
const loop = document.querySelector('.w-loop');
if (loop) {
  const door = loop.closest('.door');
  const svg = loop.querySelector('svg');
  const words = [...loop.querySelectorAll('.steps b')];
  let i = 0, timer = 0;
  const showStep = n => {
    i = n;
    words.forEach((w, k) => { w.style.opacity = k === n % words.length ? 1 : 0; });
    if (!calm) svg.style.transform = 'rotate(' + n * 90 + 'deg)';
  };
  const start = () => { if (timer) return; showStep(i + 1); timer = setInterval(() => showStep(i + 1), 1100); };
  const stop = () => { clearInterval(timer); timer = 0; };
  door.addEventListener('pointerenter', start);
  door.addEventListener('pointerleave', stop);
  door.addEventListener('focusin', start);
  door.addEventListener('focusout', stop);
}
document.querySelectorAll('.lg').forEach(lg => {
  const pop = lg.querySelector('.pop');
  const fit = () => {
    pop.style.setProperty('--up', '0px');
    const over = pop.getBoundingClientRect().bottom - (innerHeight - 10);
    if (over > 0 && innerWidth > 900 && !document.body.classList.contains('mid')) pop.style.setProperty('--up', -over + 'px');
  };
  lg.addEventListener('pointerenter', fit);
  lg.addEventListener('focusin', fit);
});
const brand = document.getElementById('brand');
const propEl = document.querySelector('.prop');
const logosEl = document.querySelector('.logos');
let showT = 0, hideT = 0, curLg = null;
function placeBrand() {
  const a = propEl.getBoundingClientRect(), b = logosEl.getBoundingClientRect();
  const half = Math.min(innerWidth / 2 - (a.right + 20), (b.left - 20) - innerWidth / 2);
  const mid = innerWidth > 900 && half * 2 >= 330;
  document.body.classList.toggle('mid', mid);
  if (!mid) { brand.classList.remove('on'); return; }
  const w = Math.min(460, Math.floor(half * 2));
  brand.style.setProperty('--cw', w + 'px');
  brand.classList.toggle('tight', w < 430 || innerHeight < 1000);
}
function showBrand(lg) {
  clearTimeout(hideT);
  if (curLg) curLg.classList.remove('cur');
  curLg = lg; lg.classList.add('cur');
  brand.innerHTML = lg.querySelector('.pop').innerHTML;
  const head = document.createElement('div'); head.className = 'phead';
  const tag = brand.querySelector('.tagline'); if (tag) head.appendChild(tag);
  const logo = lg.matches('.lg') && lg.querySelector(':scope > img');
  if (logo) { const chip = document.createElement('span'); chip.className = 'plogo'; const copy = logo.cloneNode(); copy.alt = ''; chip.appendChild(copy); head.appendChild(chip); }
  brand.prepend(head);
  brand.style.setProperty('--acc', getComputedStyle(lg).getPropertyValue('--acc'));
  brand.classList.add('on');
}
function hideBrandSoon(ms) {
  clearTimeout(showT); clearTimeout(hideT);
  hideT = setTimeout(() => { brand.classList.remove('on'); if (curLg) curLg.classList.remove('cur'); curLg = null; }, ms);
}
document.querySelectorAll('.lg').forEach(lg => {
  lg.addEventListener('pointerenter', () => { if (!document.body.classList.contains('mid')) return; clearTimeout(hideT); clearTimeout(showT); showT = setTimeout(() => showBrand(lg), curLg ? 130 : 0); });
  lg.addEventListener('pointerleave', () => clearTimeout(showT));
  lg.addEventListener('focus', () => { if (document.body.classList.contains('mid')) showBrand(lg); });
});
document.querySelectorAll('.door').forEach(door => {
  door.addEventListener('pointerenter', () => { if (!document.body.classList.contains('mid')) return; clearTimeout(showT); showBrand(door); });
  door.addEventListener('pointerleave', () => clearTimeout(showT));
  door.addEventListener('focusin', () => { if (document.body.classList.contains('mid')) showBrand(door); });
});
addEventListener('keydown', e => { if (e.key === 'Escape') hideBrandSoon(0); });
addEventListener('resize', placeBrand);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeBrand);
placeBrand();
