/* blog article "refresh an old blog": the interactive parts. v0.3.
   Each one shows a filled-in example before any click. The sums live in RF, so they can be tested without a page. */
(function (root) {
  /* Click rates by position 1 to 10, in percent. First Page Sage, "Google Clickthrough Rates by Ranking Position in 2026",
     22 September 2026, read 2026-12-27. The table stops at position 10, so nothing here goes lower. */
  var RATES = {
    without: [22.6, 10.2, 5.8, 3.7, 2.5, 1.8, 1.3, 0.9, 0.7, 0.5],
    withAi: [3.6, 1.4, 0.8, 0.5, 0.3, 0.3, 0.2, 0.2, 0.1, 0.1]
  };
  var BAND = [11, 30], MIN_IMP = 100;
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/,/g, '.').replace(/[^0-9.]/g, '')); return isFinite(n) && n >= 0 ? n : 0; }
  function change(now, before) { return before > 0 ? (now - before) / before : null; }
  var RF = {
    RATES: RATES,
    num: num,
    /* A. year on year, before and after the company names are taken out */
    yoy: function (now, before, namesNow, namesBefore) {
      var cn = Math.max(0, now - namesNow), cb = Math.max(0, before - namesBefore);
      return { plain: change(now, before), cleaned: change(cn, cb), cleanNow: cn, cleanBefore: cb };
    },
    /* A, with the input checked first: never a result from numbers that cannot be true */
    yoyCheck: function (now, before, namesNow, namesBefore) {
      var v = [now, before, namesNow, namesBefore].map(function (x) { return String(x == null ? '' : x).trim().replace(/[\s,.](?=\d{3}\b)/g, ''); });
      if (v.some(function (x) { return x === ''; })) return { error: 'Type all four numbers to see the change.' };
      if (v.some(function (x) { return !/^\d+$/.test(x); })) return { error: 'Check the numbers: use whole numbers only, such as 940.' };
      var n = v.map(Number);
      if (n[2] > n[0] || n[3] > n[1]) return { error: 'Check the numbers: clicks with a company name cannot be more than all clicks.' };
      if (n[1] === 0) return { error: 'Check the numbers: the clicks a year earlier cannot be zero.' };
      if (n[1] - n[3] === 0) return { error: 'Check the numbers: a year earlier every click had a company name in it, so there is nothing to compare.' };
      var r = RF.yoy(n[0], n[1], n[2], n[3]); r.now = n[0]; r.before = n[1];
      return r;
    },
    /* B. what a better position is worth */
    worth: function (imp, clicksNow, pos, ownRate) {
      pos = Math.min(10, Math.max(1, Math.round(pos) || 1));
      var a = imp * RATES.withAi[pos - 1] / 100, b = imp * RATES.without[pos - 1] / 100;
      var out = { pos: pos, rateAi: RATES.withAi[pos - 1], rateNo: RATES.without[pos - 1],
        withAi: Math.round(a), without: Math.round(b), moreAi: Math.round(a) - Math.round(clicksNow), moreNo: Math.round(b) - Math.round(clicksNow) };
      if (ownRate > 0) { out.own = Math.round(imp * Math.min(ownRate, 100) / 100); out.moreOwn = out.own - Math.round(clicksNow); }
      return out;
    },
    /* C. refresh, merge, redirect or leave */
    verdict: function (p) {
      var inBand = p.pos >= BAND[0] && p.pos <= BAND[1];
      if (p.twin) return { key: 'merge', name: 'merge',
        why: 'Another page of yours answers the same search. Write one current article, keep the address with more impressions, and redirect the other one to it.' };
      if (!p.buyer) return p.imp < MIN_IMP
        ? { key: 'redirect', name: 'redirect', why: 'Few people see it and none of them will buy. Send it to the closest page on the same topic, or delete it if nothing fits.' }
        : { key: 'leave', name: 'leave, never refresh', why: 'It brings visitors who will never buy. Spend no refresh time on it. If you retire it later, tell your team first that total traffic will fall.' };
      if (p.imp < 1) return { key: 'redirect', name: 'redirect', why: 'Google showed this page to nobody. Look at six months to be sure. Then send it to the closest page on the same topic, or delete it if nothing fits.' };
      if (p.drift && p.imp >= MIN_IMP) return { key: 'rewrite', name: 'rewrite for the search it ranks for',
        why: 'Google shows it for another search than the one you wrote it for. Rebuild the article around that search: keep the argument, change the title, the opening and the headings. Keep the address.' };
      if (inBand && p.imp >= MIN_IMP) return { key: 'refresh', name: 'refresh first',
        why: 'It sits just off page one on a buyer search and people still see it. ' + (p.truth ? 'Find what the pages above it have and this one lacks.' : 'Start with the facts that are no longer true.') };
      if (p.pos > 0 && p.pos < BAND[0]) return p.truth
        ? { key: 'leave', name: 'leave', why: 'It is on page one and still right. Leave the page and its date alone.' }
        : { key: 'fix', name: 'fix the facts', why: 'It is on page one, so keep the edit small. Correct what is no longer true and change nothing else.' };
      if (p.months >= 12 || !p.truth) return { key: 'later', name: 'refresh later',
        why: 'It is outside positions ' + BAND[0] + ' to ' + BAND[1] + ' or shown fewer than ' + MIN_IMP + ' times, so it is no quick win. Put it in the yearly round.' };
      return { key: 'leave', name: 'leave, look again in a year', why: 'It is recent, still true and no quick win. Nothing to do now.' };
    },
    /* D. pages to check each month: lists every 3 months, articles with impressions every 6, the rest every 12 */
    checks: function (lists, shown, rest) {
      var a = lists / 3, b = shown / 6, c = rest / 12;
      return { lists: a, shown: b, rest: c, total: Math.round(a + b + c) };
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = RF;
  root.RF = RF;
  if (typeof document === 'undefined') return;
  function $(scope, sel) { return scope.querySelector(sel); }
  function fmt(n) { return Math.round(n).toLocaleString('en-GB'); }
  function pct(x) { if (x == null) return 'no data'; var r = Math.round(x * 100); return r > 0 ? 'up ' + r + '%' : r < 0 ? 'down ' + (-r) + '%' : 'no change'; }
  function on(scope, fn) { scope.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', fn); i.addEventListener('change', fn); }); }
  function val(scope, name) { var i = $(scope, '[data-f="' + name + '"]'); return i ? num(i.value) : 0; }
  /* the four piles, next to the headline */
  var piles = document.querySelector('[data-w="piles"]');
  if (piles && root.RF_PILES) {
    var panel = $(piles, '.rf-panel');
    piles.querySelectorAll('.rf-pile').forEach(function (btn) {
      btn.addEventListener('click', function () {
        piles.querySelectorAll('.rf-pile').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
        var row = root.RF_PILES[btn.dataset.pile];
        ['when', 'do', 'ex'].forEach(function (k, i) { $(panel, '[data-p="' + k + '"]').textContent = row[i]; });
      });
    });
  }
  /* A */
  var a = document.querySelector('[data-w="yoy"]');
  if (a) {
    var res = $(a, '.rf-res'), msg = $(a, '.rf-msg'), timer = null;
    var raw = function (name) { return $(a, '[data-f="' + name + '"]').value; };
    var drawA = function () {
      var chk = RF.yoyCheck(raw('now'), raw('before'), raw('names-now'), raw('names-before'));
      res.hidden = !!chk.error; msg.hidden = !chk.error; msg.textContent = chk.error || '';
      if (chk.error) return;
      var r = chk, max = Math.max(r.now, r.before, 1);
      [['plain', r.before, r.now, r.plain], ['clean', r.cleanBefore, r.cleanNow, r.cleaned]].forEach(function (row) {
        var box = $(a, '[data-yoy="' + row[0] + '"]');
        $(box, '.rf-n').textContent = pct(row[3]);
        var bars = box.querySelectorAll('.rf-bar i'), nums = box.querySelectorAll('.rf-bar b');
        bars[0].style.width = (row[1] / max * 100) + '%'; nums[0].textContent = fmt(row[1]);
        bars[1].style.width = (row[2] / max * 100) + '%'; nums[1].textContent = fmt(row[2]);
      });
    };
    /* while someone is typing, wait: a half-typed number must not flash a result */
    a.querySelectorAll('input').forEach(function (i) {
      i.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(drawA, 600); });
      i.addEventListener('change', function () { clearTimeout(timer); drawA(); });
    });
    drawA();
  }
  /* B */
  var b = document.querySelector('[data-w="worth"]');
  if (b) {
    var range = $(b, '[data-f="pos"]');
    var more = function (n) { return n > 0 ? fmt(n) + ' more than now' : n === 0 ? 'the same as now' : fmt(-n) + ' fewer than now'; };
    var drawB = function () {
      var r = RF.worth(val(b, 'imp'), val(b, 'clicks'), num(range.value), val(b, 'own'));
      range.style.setProperty('--p', (r.pos - 1) / 9);
      $(b, '[data-o="pos"]').textContent = r.pos;
      $(b, '[data-o="ai"]').textContent = 'about ' + fmt(r.withAi);
      $(b, '[data-o="ai-more"]').textContent = r.rateAi + '% click';
      $(b, '[data-o="no"]').textContent = 'about ' + fmt(r.without);
      $(b, '[data-o="no-more"]').textContent = r.rateNo + '% click';
      var own = $(b, '[data-o="own-tile"]');
      own.hidden = r.own == null;
      if (r.own != null) { $(b, '[data-o="own"]').textContent = 'about ' + fmt(r.own); $(b, '[data-o="own-more"]').textContent = more(r.moreOwn) + ', at your own rate'; }
    };
    on(b, drawB); drawB();
  }
  /* C */
  var c = document.querySelector('[data-w="verdict"]');
  if (c) {
    var drawC = function () {
      var yes = function (k) { return $(c, '[data-q="' + k + '"] button[aria-pressed="true"]').dataset.v === 'yes'; };
      var v = RF.verdict({ pos: val(c, 'pos'), imp: val(c, 'imp'), months: val(c, 'months'), buyer: yes('buyer'), twin: yes('twin'), drift: yes('drift'), truth: yes('truth') });
      var out = $(c, '.rf-verdict'); out.dataset.v = v.key;
      $(out, '.rf-vname').textContent = v.name; $(out, '.rf-vwhy').textContent = v.why;
    };
    c.querySelectorAll('[data-q] button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
        drawC();
      });
    });
    on(c, drawC); drawC();
  }
  /* D */
  var d = document.querySelector('[data-w="checks"]');
  if (d) {
    var drawD = function () {
      var r = RF.checks(val(d, 'lists'), val(d, 'shown'), val(d, 'rest')), max = Math.max(r.lists, r.shown, r.rest, 0.0001);
      $(d, '[data-o="total"]').textContent = 'about ' + fmt(r.total);
      [['lists', r.lists], ['shown', r.shown], ['rest', r.rest]].forEach(function (row) {
        var seg = $(d, '[data-seg="' + row[0] + '"]');
        $(seg, 'i').style.width = (row[1] / max * 100) + '%';
        $(seg, 'b').textContent = fmt(row[1]);
      });
    };
    on(d, drawD); drawD();
  }
})(typeof window !== 'undefined' ? window : globalThis);
