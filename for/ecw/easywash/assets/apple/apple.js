/* EasyWash for business, home page (Apple and Token versions share this script). The page reads without this file; it adds the quiet arrivals,
   the checks under the plate, the capacity bar, the screen pickers, the calculator and the call form. */
(function () {
  'use strict';
  window.__ew = 1;
  var one = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var moving = document.documentElement.classList.contains('js');
  var canWatch = 'IntersectionObserver' in window;

  // adds a class the first time an element is properly in view
  function once(sel, cls, share, then) {
    var els = all(sel);
    if (!moving || !canWatch) { els.forEach(function (el) { el.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(cls);
        io.unobserve(e.target);
        if (then) then(e.target);
      });
    }, { threshold: share });
    els.forEach(function (el) { io.observe(el); });
  }
  once('.rv', 'in', 0.15);          // content arrives once
  once('[data-run]', 'on', 0.9);    // plate read, member found, wash starts
  once('[data-bar]', 'on', 0.9);    // the capacity bar fills

  // the two large counts run up once
  once('[data-count]', 'counted', 0.6, function (el) {
    var to = +el.dataset.count, end = el.dataset.end || '', t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(to * e).toLocaleString('en-GB') + end;
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  });

  // a row of buttons where exactly one is pressed
  function group(root, onPick) {
    if (!root) return null;
    var bs = all('button', root);
    function press(i) {
      bs.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      onPick(bs[i], i);
    }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { press(i); }); });
    return { press: press, count: bs.length };
  }
  // swaps a picture with a short fade
  function swap(img, src, alt) {
    if (!moving) { img.src = src; img.alt = alt; return; }
    img.classList.add('out');
    setTimeout(function () {
      var back = function () { img.classList.remove('out'); };
      img.onload = back;
      img.src = src; img.alt = alt;
      setTimeout(back, 500);
    }, 180);
  }

  all('.menu a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });

  // the dashboard: three views
  var winImg = one('#win-img');
  group(one('[data-win]'), function (b) {
    winImg.classList.remove('on');
    winImg.src = '../assets/dec/' + b.dataset.img + '.webp';
    winImg.alt = b.dataset.alt;
    void winImg.offsetWidth;
    winImg.classList.add('on');
  });

  // the calculator
  var cs = one('#c-s'), cm = one('#c-m'), cp = one('#c-p');
  if (cs) {
    var money = function (n) { return '€' + Math.round(n).toLocaleString('en-GB'); };
    var sum = function () {
      var s = +cs.value, m = +cm.value, p = +cp.value;
      one('#o-s').textContent = s; one('#o-m').textContent = m; one('#o-p').textContent = '€' + p;
      one('#o-month').textContent = money(s * m * p);
      one('#o-year').textContent = money(s * m * p * 12);
      [cs, cm, cp].forEach(function (i) { i.style.setProperty('--f', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); });
    };
    [cs, cm, cp].forEach(function (i) { i.addEventListener('input', sum); });
    sum();
  }

  // the call form: one question, then the details, then a time
  var form = one('#form');
  if (form) {
    var steps = all('.fstep', form), bars = all('.prog i', form), now = 1;
    var show = function (n) {
      now = n;
      steps.forEach(function (f) { f.hidden = Number(f.dataset.step) !== n; });
      bars.forEach(function (i, k) { i.classList.toggle('on', k < n); });
      var first = one('.fstep:not([hidden]) input', form);
      if (n === 2 && first) first.focus({ preventScroll: true });
    };
    var sites = all('[data-sites] button', form);
    sites.forEach(function (b) {
      b.addEventListener('click', function () {
        sites.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (cs) { cs.value = b.dataset.v; cs.dispatchEvent(new Event('input')); }   // the calculator follows the answer
        setTimeout(function () { show(2); }, moving ? 260 : 0);
      });
    });
    all('[data-back]', form).forEach(function (b) { b.addEventListener('click', function () { show(now - 1); }); });
    var email = form.elements.email, err = one('#f-err');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (now !== 2) return;
      var ok = /^\S+@\S+\.\S+$/.test(email.value.trim());
      err.hidden = ok;
      if (!ok) { email.setAttribute('aria-invalid', 'true'); email.focus(); return; }
      email.removeAttribute('aria-invalid');
      show(3);
    });
    all('.slots button', form).forEach(function (b) {
      b.addEventListener('click', function () {
        one('#f-when').textContent = 'Thank you. See you on ' + b.parentNode.dataset.day + ' at ' + b.textContent + '.';
        show(4);
        one('.done', form).focus({ preventScroll: true });
      });
    });
  }
})();

/* language picker: the other languages are not built, so it says so */
(function(){
  var bs = document.querySelectorAll("[data-lang]");
  for (var i = 0; i < bs.length; i++) bs[i].addEventListener("click", function(){
    var m = this.parentNode.querySelector(".lang-m");
    if (m) { m.textContent = "This page would be in " + this.dataset.lang + ". That version is not built yet."; m.hidden = false; }
  });
  document.addEventListener("click", function(e){
    var open = document.querySelectorAll("details.lang[open],details.sub[open]");
    for (var k = 0; k < open.length; k++) if (!open[k].contains(e.target)) open[k].open = false;
  });
})();
