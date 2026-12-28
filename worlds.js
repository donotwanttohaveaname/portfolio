(() => {
  const VIEWS = ['growth', 'search', 'ads', 'web', 'mentoring', 'side'];
  const TITLES = { home: 'Anna Pogrebniak · fractional growth marketer for B2B SaaS', growth: 'fractional growth lead', search: 'seo + aeo', ads: 'paid ads', web: 'interactive web design', mentoring: 'mentoring', side: 'side projects' };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function show(view) {
    if (!VIEWS.includes(view)) view = 'home';
    document.body.dataset.view = view;
    VIEWS.forEach(v => { $('#w-' + v).hidden = v !== view; });
    $$('.mini').forEach(a => { if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = TITLES[view] + (view === 'home' ? '' : ' · anna pogrebniak');
    scrollTo(0, 0);
    if (view === 'home') dispatchEvent(new Event('resize')); // lets the first screen place its centre card again
    if (view === 'ads') drawBars();
  }
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  function enter(door, from, part) {
    const arch = from && (part === 'self' ? from : from.querySelector(part || '.arch'));
    if (still || !arch || !arch.animate) { location.hash = door; return; }
    const r = arch.getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'swoosh';
    s.style.setProperty('--hue', getComputedStyle(from).getPropertyValue('--hue'));
    document.body.appendChild(s);
    const grow = s.animate([
      { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: '999px 999px 0 0' },
      { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0px' }
    ], { duration: 380, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    grow.onfinish = () => {
      location.hash = door;
      s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => s.remove();
    };
  }
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (!go) return;
    e.preventDefault(); e.stopImmediatePropagation();
    enter(go.dataset.go, $('.door[data-door="' + go.dataset.go + '"]'));
  }, true);
  $$('.mini').forEach(a => a.addEventListener('click', e => {
    const view = a.getAttribute('href').slice(1);
    if (view === document.body.dataset.view) return;
    e.preventDefault();
    enter(view, a, 'i');
  }));
  $$('.six a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    enter(a.getAttribute('href').slice(1), a, 'self');
  }));
  $('.name').addEventListener('click', e => { e.preventDefault(); location.hash = ''; show('home'); });
  const quads = $$('.wheel .q'), steps = $$('.stp'), hand = $('.hand');
  function step(i) {
    quads.forEach((q, k) => q.classList.toggle('on', k === i));
    steps.forEach((s, k) => { s.hidden = k !== i; });
    if (hand) hand.style.transform = 'rotate(' + i * 90 + 'deg)';
  }
  quads.forEach((q, i) => {
    q.addEventListener('click', () => step(i));
    q.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(i); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); quads[(i + 1) % 4].focus(); step((i + 1) % 4); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); quads[(i + 3) % 4].focus(); step((i + 3) % 4); }
    });
  });
  step(0);
  $$('.modes .sw button').forEach(b => b.addEventListener('click', () => {
    $$('.modes .sw button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.mode').forEach(m => { m.hidden = m.dataset.mode !== b.dataset.mode; });
  }));
  const serp = $('.serp');
  const fill = (key, value, fallback) => $$('[data-t="' + key + '"]').forEach(el => { el.textContent = value.trim() || fallback; });
  $$('.serp .sw button').forEach(b => b.addEventListener('click', () => {
    serp.dataset.state = b.dataset.state;
    $$('.serp .sw button').forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  const chart = $('.w-ads .chart'), bars = $$('.bar-b');
  function drawBars() {
    if (!chart) return; // since v1.23 the ads chart is drawn in the page, with nothing to click
    const m = chart.dataset.m, max = m === 'meet' ? 52 : 250;
    bars.forEach(b => {
      const v = +b.dataset[m];
      b.style.setProperty('--v', (v / max * 0.8).toFixed(3));
      b.querySelector('b').textContent = m === 'meet' ? v : '~€' + v;
    });
  }
  $$('.w-ads .sw button').forEach(b => b.addEventListener('click', () => {
    chart.dataset.m = b.dataset.m;
    $$('.w-ads .sw button').forEach(x => x.setAttribute('aria-pressed', x === b));
    drawBars();
  }));
  bars.forEach(b => b.addEventListener('click', () => {
    bars.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.month-note p').forEach(p => { p.hidden = p.dataset.i !== b.dataset.i; });
  }));
  drawBars();
  const lab = $('.lab'), dial = $('#w-p');
  function turn() {
    const p = dial.value / 100;
    lab.style.setProperty('--p', p);
    dial.style.setProperty('--p', p);
    lab.classList.toggle('is-live', p >= 0.5);
  }
  if (dial) { dial.addEventListener('input', turn); turn(); }
  const nIn = ['#n-p', '#n-a', '#n-d'].map(id => $(id));
  function nps() {
    const [p, a, d] = nIn.map(i => Math.max(0, +i.value || 0)), all = p + a + d;
    if (!all) { $('#n-score').textContent = '0'; $('#n-say').textContent = 'Add some answers to get a score.'; return; }
    const pp = Math.round(p / all * 100), dp = Math.round(d / all * 100);
    $('#n-score').textContent = Math.round((p - d) / all * 100);
    $('#n-say').textContent = pp + '% promoters minus ' + dp + '% detractors.';
  }
  nIn.forEach(i => i.addEventListener('input', nps));
  const LEVELS = [['junior', 3333, 10], ['mid-level', 4200, 56], ['senior', 5000, 29], ['lead / manager', 5314, 38], ['director / c-level', 7500, 14]];
  $$('.lv button').forEach(b => b.addEventListener('click', () => {
    const l = LEVELS[+b.dataset.i];
    $$('.lv button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#sal-n').textContent = '€' + l[1].toLocaleString('en-GB');
    $('#sal-say').textContent = 'a month, median. ' + l[2] + ' respondents at this level.';
    $('#sal-bar').style.width = (l[1] / 8000 * 100) + '%';
  }));
  const TOPICS = [
    ["My ads aren't working and I can't tell why.", "Share your screen and we open the account together. I look at the structure, the audiences and which ads are tiring, and you leave with the first three changes.", "“She reviewed all my numbers within my Google Ads and gave advice on how to proceed.”", 'Russell Greenhill'],
    ["I need first users and I have almost no budget.", "Tell me who it's for and what you can spend. We pick one channel you can afford to test this month, and what to measure so you know if it worked.", "“Anna was super helpful in giving me strategic GTM feedback and insights as a noob in this space.”", 'Milad Faili'],
    ["Buyers ask ChatGPT about us and we're not in the answer.", "We ask the assistants what your buyers ask and see who gets named. Then I show you which pages to fix first.", "“I really appreciated that Anna was honest with me and even recommended a different mentor for me to speak to.”", 'Arun Sharma'],
    ["I'm thinking of going fractional.", "I'll tell you how I set mine up and what I'd do differently. Then we look at where your first clients could come from.", "“Anna is surely a good ideation partner for growth marketing.”", 'Dilip Adityan'],
    ["I'm the only marketer here and everything is on my list.", "Bring the whole messy list. We sort it into what moves pipeline now and what can wait, so you know what to say no to.", "“Straight to the point, responsive, fast, just how great marketeer should work.”", 'Adam Gebauer']
  ];
  $$('.topics button').forEach(b => b.addEventListener('click', () => {
    const t = TOPICS[+b.dataset.i];
    $$('.topics button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#m-you').textContent = t[0]; $('#m-me').textContent = t[1];
    $('#m-q').textContent = t[2]; $('#m-c').textContent = t[3] + ', after a session on GrowthMentor';
  }));
  $$('.print').forEach(p => p.addEventListener('click', () => p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') !== 'true')));
  $$('.sp-tab').forEach(b => b.addEventListener('click', () => {
    const w = b.closest('.sp');
    w.querySelectorAll('.sp-tab').forEach(t => { t.classList.toggle('on', t === b); t.setAttribute('aria-pressed', t === b); });
    w.querySelectorAll('.sp-pane').forEach(p => p.classList.toggle('on', p.dataset.p === b.dataset.p));
  }));
  $$('.sp-rungs button').forEach(b => b.addEventListener('click', () => {
    const w = b.closest('.sp-lad');
    w.querySelectorAll('.sp-rungs button').forEach(t => { t.classList.toggle('on', t === b); t.setAttribute('aria-pressed', t === b); });
    w.querySelector('.sp-big b').textContent = b.dataset.pay;
    w.querySelector('.sp-big span').textContent = 'a month before tax. The median of ' + b.dataset.who + '.';
  }));
  show(location.hash.slice(1));
})();
