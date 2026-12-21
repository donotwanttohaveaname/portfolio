(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.top .mini, .foot .mini, a.dtile').forEach(a => a.addEventListener('click', e => {
    const from = a.querySelector('i') || a;
    if (calm || !from.animate || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const r = from.getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'swoosh';
    s.style.setProperty('--hue', getComputedStyle(a).getPropertyValue('--hue'));
    document.body.appendChild(s);
    s.animate([
      { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: from === a ? '20px' : '999px 999px 0 0' },
      { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0px' }
    ], { duration: 380, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    setTimeout(() => { location.href = a.href; }, 400); // a timer, so the page still opens if the browser pauses animations
  }));
  addEventListener('pageshow', () => document.querySelectorAll('.swoosh').forEach(s => { s.hidden = true; }));
})();
(() => {
  const rail = document.querySelector('.rail');
  if (!rail) return;
  const links = [...rail.querySelectorAll('a')];
  const secs = links.map(a => document.getElementById(a.hash.slice(1)));
  const fill = rail.querySelector('.rail-fill');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cssBar = !!(window.CSS && CSS.supports('animation-timeline: scroll()'));
  let now = -1;
  const set = k => {
    if (k === now) return;
    now = k;
    links.forEach((a, i) => {
      a.classList.toggle('on', i === k);
      a.classList.toggle('done', i < k);
      if (i === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
  };
  const read = () => {
    const from = rail.getBoundingClientRect().bottom;
    const line = from + (innerHeight - from) * 0.34;
    const max = document.documentElement.scrollHeight - innerHeight;
    let k = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) k = i; });
    if (max > 0 && scrollY >= max - 2) k = secs.length - 1;
    set(k);
    if (!cssBar) fill.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  };
  let last = 0, timer = 0;
  const onMove = () => {
    const t = performance.now();
    clearTimeout(timer);
    if (t - last > 60) { last = t; read(); } else timer = setTimeout(read, 70);
  };
  addEventListener('scroll', onMove, { passive: true });
  addEventListener('resize', onMove);
  read();
  links.forEach((a, i) => a.addEventListener('click', e => {
    e.preventDefault();
    const top = i === 0 ? 0 : secs[i].getBoundingClientRect().top + scrollY - rail.getBoundingClientRect().bottom + 2;
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.hash);
  }));
})();
