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
const brand = document.getElementById('brand');
const propEl = document.querySelector('.prop');
const logosEl = document.querySelector('.logos');
let showT = 0, hideT = 0, curLg = null;
function placeBrand() {
  const a = propEl.getBoundingClientRect(), b = logosEl.getBoundingClientRect();
  const half = Math.min(innerWidth / 2 - (a.right + 20), (b.left - 20) - innerWidth / 2);
  const mid = innerWidth > 900 && half * 2 >= 330;
  document.body.classList.toggle('mid', mid);
  document.querySelectorAll('.door.alt').forEach(d => d.classList.remove('alt'));
  if (!document.querySelector('.door:hover, .door.show')) shelfTopAtRest = measureShelfTop();
  if (mid && shelfTopAtRest !== null && isFinite(shelfTopAtRest)) brand.style.top = Math.round((document.querySelector('.top').getBoundingClientRect().bottom + shelfTopAtRest) / 2) + 'px';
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
  if (lg.matches('.door')) {
    const nav = document.createElement('span'); nav.className = 'pnav';
    nav.innerHTML = '<button type="button" class="parr" data-step="-1" aria-label="previous card">&larr;</button><button type="button" class="parr" data-step="1" aria-label="next card">&rarr;</button>';
    head.appendChild(nav);
  }
  brand.prepend(head);
  brand.style.setProperty('--acc', getComputedStyle(lg).getPropertyValue('--acc'));
  if (lg.matches(".door") && restingBottom() > shelfTop() - 8) {
    brand.classList.remove('on'); lg.classList.remove('cur'); curLg = null;
    lg.classList.add('alt'); doorCard(lg, true);
    return;
  }
  doorsOff();
  brand.classList.add('on');
}
function restingBottom() {
  const r = brand.getBoundingClientRect();
  const m = new DOMMatrixReadOnly(getComputedStyle(brand).transform);
  return r.bottom - (m.m42 + brand.offsetHeight / 2);
}
let shelfTopAtRest = null;
function shelfTop() { return shelfTopAtRest !== null ? shelfTopAtRest : measureShelfTop(); }
function measureShelfTop() {
  let t = Infinity;
  document.querySelectorAll('.shelf .door > :not(.pop), .shelf .door > :not(.pop) *, .shelf .sign .board').forEach(e => { if (getComputedStyle(e).visibility === 'hidden') return; const r = e.getBoundingClientRect(); if (r.height) t = Math.min(t, r.top); });
  return t;
}
function doorCard(door, on) { door.classList.toggle('show', on); if (on) keepBelowHeader(door); }
function keepBelowHeader(door) {
  const pop = door.querySelector('.pop'); if (!pop) return;
  door.style.setProperty('--drop', '0px');
  const limit = document.querySelector('.top').getBoundingClientRect().bottom + 10;
  const over = limit - pop.getBoundingClientRect().top + (door.matches(':hover, .show') ? 0 : -8);
  if (over > 0) door.style.setProperty('--drop', Math.ceil(over) + 'px');
}
function doorsOff() { document.querySelectorAll('.door.show').forEach(d => d.classList.remove('show')); }
function hideBrandSoon(ms) {
  clearTimeout(showT); clearTimeout(hideT);
  hideT = setTimeout(() => { brand.classList.remove('on'); if (curLg) curLg.classList.remove('cur'); curLg = null; doorsOff(); }, ms);
}
document.querySelectorAll('.top .minis .mini').forEach(a => {
  const door = document.querySelector('.door[data-door="' + (a.getAttribute('href') || '').split('#')[1] + '"]');
  if (!door) return;
  const onHome = () => document.body.dataset.view === 'home';
  let offT = 0;
  const open = () => {
    if (!onHome()) return;
    clearTimeout(showT); clearTimeout(offT); doorsOff();
    if (document.body.classList.contains('mid')) showBrand(door); else doorCard(door, true);
  };
  const close = () => { clearTimeout(offT); offT = setTimeout(() => { if (!door.matches(':hover')) doorCard(door, false); }, 300); };
  a.addEventListener('pointerenter', open);
  a.addEventListener('pointerleave', () => { clearTimeout(showT); close(); });
  a.addEventListener('focus', open);
  a.addEventListener('blur', close);
  door.addEventListener('pointerleave', () => { if (door.classList.contains('show')) close(); });
});
document.querySelectorAll('.door').forEach(door => {
  door.addEventListener('pointerenter', () => keepBelowHeader(door));
  door.addEventListener('pointerenter', () => { if (!document.body.classList.contains('mid') || door.classList.contains('alt')) return; clearTimeout(showT); showBrand(door); });
  door.addEventListener('pointerleave', () => clearTimeout(showT));
  door.addEventListener('focusin', () => { if (document.body.classList.contains('mid')) showBrand(door); });
});
addEventListener('keydown', e => { if (e.key === 'Escape') hideBrandSoon(0); });
const DOORS = [...document.querySelectorAll('.shelf .door')];
function stepCard(dir, focusDir) {
  if (!curLg || !curLg.matches('.door')) return;
  let i = DOORS.indexOf(curLg);
  for (let n = 0; n < DOORS.length - 1; n++) {
    i = (i + dir + DOORS.length) % DOORS.length;
    const door = DOORS[i];
    showBrand(door);
    if (brand.classList.contains('on')) break;
    doorCard(door, false);
  }
  if (focusDir) { const b = brand.querySelector('.parr[data-step="' + focusDir + '"]'); if (b) b.focus(); }
}
brand.addEventListener('click', e => { const b = e.target.closest('.parr'); if (b) stepCard(+b.dataset.step, b.dataset.step); });
let swipeX = null;
brand.addEventListener('pointerdown', e => { if (!e.target.closest('a, button')) swipeX = e.clientX; });
brand.addEventListener('pointerup', e => { if (swipeX === null) return; const dx = e.clientX - swipeX; swipeX = null; if (Math.abs(dx) > 50) stepCard(dx < 0 ? 1 : -1); });
addEventListener('keydown', e => {
  if (!brand.classList.contains('on') || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  if (e.target.closest && e.target.closest('input, textarea, select, dialog')) return;
  e.preventDefault(); stepCard(e.key === 'ArrowRight' ? 1 : -1);
});
addEventListener('resize', placeBrand);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeBrand);
placeBrand();
(() => {
  const body = document.body;
  const HIT = { all: ['growth'], part: ['ads', 'search', 'web'] };
  let held = '';
  function pick(p) {
    if (p) body.dataset.pick = p; else delete body.dataset.pick;
    const hit = HIT[p] || [];
    document.querySelectorAll('.shelf .door').forEach(d => d.classList.toggle('hit', hit.includes(d.dataset.door)));
  }
  document.querySelectorAll('.board').forEach(b => {
    b.addEventListener('mouseenter', () => pick(b.dataset.pick));
    b.addEventListener('mouseleave', () => pick(held));
    b.addEventListener('click', () => { held = held === b.dataset.pick ? '' : b.dataset.pick; pick(held); });
  });
})();
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('mo');
  document.querySelectorAll('.grid, .gcheck').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (!e.target.matches('.gcheck')) seen.unobserve(e.target); } else if (e.target.matches('.gcheck')) e.target.classList.remove('in'); }), { threshold: .25 });
  document.querySelectorAll('.take, .qcard, .gcheck').forEach(el => seen.observe(el));
  setInterval(() => document.querySelectorAll('.gcheck.in').forEach(g => { const r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; g.classList.remove('in'); void g.offsetWidth; g.classList.add('in'); }), 12000);
})();
