/* blog article: the interactive parts. v0.1. Each one shows a useful default without any click. */
(function () {
  var D = window.BLOG; if (!D) return;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function press(group, btn) { group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); }); }
  /* 1. the folder map */
  var map = document.querySelector('[data-w="map"]');
  if (map) {
    var list = map.querySelector('.map-list'), card = map.querySelector('.map-card'), sw = map.querySelector('.w-switch');
    function show(row) {
      card.textContent = '';
      card.appendChild(el('span', 'mc-n', row[0]));
      card.appendChild(el('span', 'mc-t', row[1]));
      card.appendChild(el('p', 'mc-d', row[2]));
      if (row[3]) { var ex = el('p', 'mc-ex'), isEx = / \(example\)$/.test(row[3]); if (isEx) ex.appendChild(el('span', 'mc-tag', 'for example')); ex.appendChild(document.createTextNode(row[3].replace(/ \(example\)$/, ''))); card.appendChild(ex); }
      if (row[4]) { var w = el('p', 'mc-w'); w.appendChild(el('b', '', 'why')); w.appendChild(document.createTextNode(row[4])); card.appendChild(w); }
    }
    function fill(set) {
      list.textContent = '';
      D[set].forEach(function (row, i) {
        var b = el('button', '', row[0]); b.type = 'button'; b.setAttribute('aria-pressed', i === (set === 'usual' ? 0 : 2) ? 'true' : 'false');
        b.addEventListener('click', function () { press(list, b); show(row); });
        list.appendChild(b);
      });
      show(D[set][set === 'usual' ? 0 : 2]);
    }
    sw.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { press(sw, b); fill(b.dataset.set); }); });
    fill('one');
  }
  /* 2. without and with */
  var ww = document.querySelector('[data-w="ww"]');
  if (ww) {
    var s2 = ww.querySelector('.w-switch');
    s2.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        press(s2, b);
        ww.querySelectorAll('[data-ww-out]').forEach(function (o) { o.hidden = o.dataset.wwOut !== b.dataset.ww; });
      });
    });
  }
  /* 3. where does this go */
  var sort = document.querySelector('[data-w="sort"]');
  if (sort) {
    var chips = sort.querySelector('.sort-chips'), sc = sort.querySelector('.sort-card');
    function pick(row) {
      sc.textContent = ''; sc.dataset.ok = row[3];
      sc.appendChild(el('span', 'sc-home', row[1]));
      sc.appendChild(el('p', '', row[2]));
    }
    D.sort.forEach(function (row, i) {
      var b = el('button', '', row[0]); b.type = 'button'; b.setAttribute('aria-pressed', i === 1 ? 'true' : 'false');
      b.addEventListener('click', function () { press(chips, b); pick(row); });
      chips.appendChild(b);
    });
    pick(D.sort[1]);
  }
  /* 4. the starter kit */
  var kit = document.querySelector('[data-w="kit"]');
  if (kit) {
    var opts = kit.querySelector('.kit-opts'), tree = kit.querySelector('.kit-tree'), rules = kit.querySelector('.kit-rules'), copy = kit.querySelector('.kit-copy');
    function build() {
      var t = ['marketing-brain/', '  RULES.md   read in every chat', '  STATUS.md  what is live now', '  company/', '    positioning.md', '    product-facts.md', '  customers/', '    who-buys.md', '  learning/', '    inbox.md  lessons for review'];
      var r = ['# Rules, read at the start of every chat', '', '1. Every rule here has a why. No reason given: write "Why: not recorded".',
        '2. Keep each fact in one file. Link to it, never copy it. Why: copies stop matching.',
        '3. Update facts at once. Change a rule only after I approve it. Why: my rules should not change without me seeing it.',
        '4. Never in here: keys, contact lists, salaries, private chats.',
        '5. When I correct you, write it to learning/inbox.md in the same turn, with my words and the date.'];
      var n = 6;
      opts.querySelectorAll('input').forEach(function (inp, i) {
        if (!inp.checked) return;
        D.kit[i][2].forEach(function (line) { t.push('  ' + line); });
        r.push(n++ + '. ' + D.kit[i][3]);
      });
      tree.textContent = t.join('\n'); rules.textContent = r.join('\n');
    }
    D.kit.forEach(function (k, i) {
      var l = el('label'), inp = el('input'); inp.type = 'checkbox'; inp.checked = i < 2; inp.addEventListener('change', build);
      l.appendChild(inp); l.appendChild(document.createTextNode(k[1])); opts.appendChild(l);
    });
    copy.addEventListener('click', function () {
      var text = tree.textContent + '\n\n' + rules.textContent;
      function done() { copy.textContent = 'copied'; copy.classList.add('done'); setTimeout(function () { copy.textContent = 'copy both'; copy.classList.remove('done'); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    });
    build();
  }
})();
