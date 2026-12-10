// a-december: things that move (rise-in on first view, the filling capacity bar, the cycling dashboard windows)
// and the link from the calculator to the call form. ew.js (loaded first) runs the tabs, the calculator and the call form.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 820px)');
  var canWatch = 'IntersectionObserver' in window;

  // rise-in: without this script, or with reduced motion, everything is simply visible
  if (!still && canWatch) {
    document.documentElement.classList.add('anim');
    $$('.cap-row i.open').forEach(function (el) { el.style.setProperty('--k', $$('i.open', el.parentNode).indexOf(el)); });
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
      });
    }, { threshold: 0.18 });
    $$('.rv, .cap-row').forEach(function (el) { seen.observe(el); });
  }

  // dashboard: the three windows are all on show; a click on one at the back brings it to the front (through its tab)
  var wins = $$('.dstack .dwin'), dash = $('#dashboard'), dtabs = $$('#dashboard [role=tab]');
  wins.forEach(function (w) {
    w.addEventListener('click', function () {
      if (!w.hidden) return;
      var tab = document.getElementById(w.getAttribute('aria-labelledby'));
      if (tab) tab.click();
    });
  });
  // ...and they take turns by themselves while the screen is in view, until the visitor touches it
  if (dash && dtabs.length > 1 && !still && canWatch) {
    var timer = null, touched = false;
    var stop = function () { touched = true; clearInterval(timer); };
    ['pointerdown', 'keydown', 'focusin', 'touchstart'].forEach(function (ev) { dash.addEventListener(ev, stop, { passive: true }); });
    new IntersectionObserver(function (en) {
      clearInterval(timer);
      if (touched || !en[0].isIntersecting) return;
      timer = setInterval(function () {
        var i = dtabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
        dtabs[(i + 1) % dtabs.length].click();
      }, 3800);
    }, { threshold: 0.55 }).observe(dash);
  }
  // on a phone one window shows at a time and it is wider than the screen, so it takes keyboard focus to scroll
  function frames() {
    wins.forEach(function (w) {
      if (narrow.matches) { w.tabIndex = 0; w.setAttribute('aria-label', 'Dashboard screenshot. Scroll sideways to see all of it.'); }
      else { w.removeAttribute('tabindex'); w.removeAttribute('aria-label'); }
    });
  }
  frames();
  if (narrow.addEventListener) narrow.addEventListener('change', frames);

  // site navigation: an open Solutions or Menu panel closes on a click elsewhere, on Escape, or when another opens
  var panels = $$('details.dd, details.mm');
  if (panels.length) {
    document.addEventListener('click', function (e) {
      panels.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      panels.forEach(function (d) { if (d.open) { d.open = false; var su = d.querySelector('summary'); if (su) su.focus(); } });
    });
  }

  // numbers count up once, when they come into view
  if (!still && canWatch) {
    $$('[data-count]').forEach(function (el) {
      var m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
      if (!m) return;
      var to = parseInt(m[2], 10), done = false;
      el.style.minWidth = el.getBoundingClientRect().width + 'px';
      new IntersectionObserver(function (en, io) {
        if (done || !en[0].isIntersecting) return;
        done = true; io.disconnect();
        var t0 = null;
        (function step(t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
          el.textContent = m[1] + Math.round(to * e) + m[3];
          if (k < 1) requestAnimationFrame(step); else el.style.minWidth = '';
        })(performance.now());
      }, { threshold: 0.6 }).observe(el);
    });
  }

  // the seven platform panels: hover, focus or click opens one; left alone, they take turns
  $$('[data-acc]').forEach(function (acc) {
    var items = $$('.ac', acc), cur = 0, turn = null, held = false;
    function show(n) {
      cur = n;
      items.forEach(function (el, k) { el.classList.toggle('on', k === n); el.setAttribute('aria-expanded', String(k === n)); });
    }
    items.forEach(function (el, k) {
      ['mouseenter', 'focus', 'click'].forEach(function (ev) {
        el.addEventListener(ev, function () { if (narrow.matches) return; held = true; clearInterval(turn); show(k); });
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(k); } });
    });
    if (!still && canWatch) {
      new IntersectionObserver(function (en) {
        clearInterval(turn);
        if (held || narrow.matches || !en[0].isIntersecting) return;
        turn = setInterval(function () { show((cur + 1) % items.length); }, 3200);
      }, { threshold: 0.5 }).observe(acc);
    }
  });

  // on a mouse the Solutions and Platform panels also open on hover
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('details.dd').forEach(function (d) {
      var t = null;
      d.addEventListener('mouseenter', function () { clearTimeout(t); $$('details.dd').forEach(function (o) { if (o !== d) o.open = false; }); d.open = true; });
      d.addEventListener('mouseleave', function () { t = setTimeout(function () { d.open = false; }, 180); });
    });
  }
  // the floating bar draws in a little once the page has moved
  var bar = $('.nav');
  if (bar) {
    var mark = function () { bar.classList.toggle('sc', window.scrollY > 40); };
    mark();
    window.addEventListener('scroll', mark, { passive: true });
  }

  // the calculator's button carries the number of sites into the call form
  var calcBtn = $('.calc-out .btn'), sites = $('#c-sites');
  if (calcBtn && sites) {
    calcBtn.addEventListener('click', function () {
      var n = Number(sites.value), v = n <= 1 ? '1' : n <= 4 ? '3' : n <= 20 ? '10' : '50';
      $$('[data-sites] .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.v === v)); });
    });
  }
})();
