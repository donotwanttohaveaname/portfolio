(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function fit() {
    const w = innerWidth / 1000, z = innerWidth <= 900 ? 1 : Math.min(1.6, Math.max(Math.min(1, w), Math.min(w, innerHeight / 625)));
    const root = document.documentElement.style, top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 60;
    root.setProperty('--z', z.toFixed(3));
    root.setProperty('--sech', ((innerHeight - top) / z).toFixed(1) + 'px');
    root.setProperty('--padx', Math.max(44, (innerWidth / z - 1152) / 2).toFixed(1) + 'px');
  }
  fit();
  addEventListener('resize', fit);
  if (!$('#ask')) document.body.insertAdjacentHTML('beforeend', `<dialog class="ask" id="ask" aria-labelledby="ask-h">
  <form class="ask-form" id="ask-form" novalidate>
    <button type="button" class="ask-x" aria-label="Close">&times;</button>
    <h2 id="ask-h">tell me a bit first.</h2>
    <p class="ask-lede" id="ask-lede">A few lines, so I know who I'm talking to. Then you can pick a time.</p>
    <div class="ask-grid">
      <div class="f"><label for="ask-name">your name</label><input id="ask-name" name="name" type="text" autocomplete="name" required></div>
      <div class="f"><label for="ask-email">work email</label><input id="ask-email" name="email" type="email" autocomplete="email" required></div>
      <div class="f"><label for="ask-co">company or website</label><input id="ask-co" name="company" type="text" autocomplete="organization" required></div>
      <div class="f"><label for="ask-topic">what it's about</label><select id="ask-topic" name="topic"><option value="growth">a fractional growth lead</option><option value="search">seo + aeo</option><option value="ads">paid ads</option><option value="web">a website or landing page</option><option value="mentoring">mentoring</option><option value="">something else</option></select></div>
      <div class="f wide"><label for="ask-msg" id="ask-msg-l">what is your current situation?</label><textarea id="ask-msg" name="message" rows="3" minlength="50" required aria-describedby="ask-count"></textarea><span class="ask-count" id="ask-count" aria-live="polite">0 of 50 characters. Two sentences is plenty.</span></div>
      <div class="f trap" aria-hidden="true"><label for="ask-web">leave this empty</label><input id="ask-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
    </div>
    <p class="ask-err" id="ask-err" role="alert" hidden></p>
    <button class="pill primary small" type="submit">send it to anna</button>
  </form>
  <div class="ask-done" id="ask-done" hidden>
    <h2>got it. thank you.</h2>
    <p class="ask-lede">Your note is on its way to my inbox and I'll answer by email. If you'd rather not wait, pick a time now.</p>
    <div class="ask-row"><a class="pill primary small" href="https://calendar.app.google/DE57tdntDCfmr17U7" target="_blank" rel="noopener">pick a time in my calendar</a><button type="button" class="tlink ask-close">or wait for my email</button></div>
  </div>
</dialog>`);
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzjn5ouWQKXZcaX3lFMdiuecdBGgDcnmZ_haCEfJBm-oPIp2Rx82mfGP0sSeZDBxjeF/exec';
  const ask = $('#ask'), askForm = $('#ask-form'), askDone = $('#ask-done'), askErr = $('#ask-err');
  const ASK_WORDS = {
    call: ['tell me a bit first.', "A few lines, so I know who I'm talking to. Then you can pick a time.", 'what is your current situation?'],
    audit: ['request a free audit.', "Tell me where you are today. I'll work out what to look at. Then you can pick a time.", 'what is your current situation?']
  };
  const ASK_EG = {
    call: {
      growth: 'e.g. We sell planning software to logistics teams. Nobody owns marketing, and the founders still write every post.',
      search: "e.g. We sell HR software in the Benelux. Competitors show up in Google and in ChatGPT answers, and we don't.",
      ads: 'e.g. We spend about 5k a month on LinkedIn ads. Leads come in, but almost none book a demo.',
      web: "e.g. Our homepage doesn't say what we do. We need a new one before the launch in March.",
      mentoring: "e.g. I'm the only marketer at a 20-person SaaS company. I'd like a second opinion on my plan every two weeks.",
      '': "e.g. What you sell, who buys it, and what you'd like marketing to do."
    },
    audit: {
      ads: "e.g. We spend about 5k a month on LinkedIn ads. Leads come in but few book a demo, and I can't tell why.",
      search: "e.g. We lost search traffic this year, and competitors show up in ChatGPT answers. I don't know where to start.",
      '': "e.g. What you sell, what you run today, and what feels off about it. It's fine not to know why."
    }
  };
  const askEg = () => { const set = ASK_EG[askKind], t = $('#ask-topic').value; $('#ask-msg').placeholder = set[t] || set['']; };
  let askKind = 'call';
  function openAsk(topic, kind) {
    askKind = kind === 'audit' ? 'audit' : 'call';
    const words = ASK_WORDS[askKind];
    $('#ask-h').textContent = words[0]; $('#ask-lede').textContent = words[1]; $('#ask-msg-l').textContent = words[2];
    askForm.hidden = false; askDone.hidden = true; askErr.hidden = true;
    const view = document.body.dataset.view;
    $('#ask-topic').value = topic || (view && view !== 'home' && view !== 'side' ? view : '');
    askEg();
    if (ask.showModal) ask.showModal(); else ask.setAttribute('open', '');
    $('#ask-name').focus();
  }
  function closeAsk() { if (ask.close) ask.close(); else ask.removeAttribute('open'); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ask]');
    if (b) { e.preventDefault(); openAsk(b.dataset.ask, b.dataset.kind); return; }
    if (e.target.closest('.ask-x, .ask-close')) closeAsk();
    if (e.target === ask) closeAsk(); // a click on the dimmed page around the form
  });
  const MIN_MSG = 50;
  const askMsg = $('#ask-msg'), askCount = $('#ask-count');
  const count = () => {
    const n = askMsg.value.trim().length;
    askCount.textContent = n >= MIN_MSG ? "That's enough, thank you." : n + ' of ' + MIN_MSG + ' characters. Two sentences is plenty.';
    askCount.classList.toggle('ok', n >= MIN_MSG);
  };
  askMsg.addEventListener('input', count);
  $('#ask-topic').addEventListener('change', askEg);
  askForm.addEventListener('reset', () => setTimeout(count));
  askForm.addEventListener('submit', async e => {
    e.preventDefault();
    const need = ['#ask-name', '#ask-email', '#ask-co', '#ask-msg'].map(id => $(id));
    let bad = null;
    need.forEach(i => {
      const ok = i.value.trim() && (i.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim())) && (i.id !== 'ask-msg' || i.value.trim().length >= MIN_MSG);
      i.setAttribute('aria-invalid', !ok);
      if (!ok && !bad) bad = i;
    });
    if (bad) {
      askErr.textContent = bad.id === 'ask-email' ? 'That email looks off. Mind checking it?'
        : bad.id === 'ask-msg' ? 'One more sentence, please, so I can prepare: ' + MIN_MSG + ' characters or more.'
        : 'Name, work email and company, please.';
      askErr.hidden = false; bad.focus(); return;
    }
    askErr.hidden = true;
    const data = Object.fromEntries(new FormData(askForm));
    if (askKind === 'audit') data.message = 'FREE AUDIT REQUEST\n' + (data.message || '');
    if (data.website) { askForm.hidden = true; askDone.hidden = false; return; } // a bot filled the hidden field
    const btn = askForm.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'sending...';
    try {
      const canSend = /^(localhost|127\.0\.0\.1|(www\.)?fractionalb2bsaasmarketing\.com)$/.test(location.hostname);
      if (FORM_ENDPOINT && canSend) {
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...data, page: (location.hash || 'home').replace('#', '') }) });
        if (!r.ok) throw new Error('send failed');
        const answer = await r.json().catch(() => ({ ok: true }));
        if (!answer.ok) throw new Error(answer.error || 'send failed');
      }
      askForm.hidden = true; askDone.hidden = false; askForm.reset();
      askDone.querySelector('a').focus();
    } catch (err) {
      askErr.textContent = "That didn't go through. Please try once more.";
      askErr.hidden = false;
    } finally {
      btn.disabled = false; btn.textContent = 'send it to anna';
    }
  });
  const abt = $$('.top-end a.abt').find(a => a.textContent.trim() === 'about');
  let blogHref = '', recHref = '';
  if (abt && !$('.abt-menu')) {
    const aboutUrl = new URL(abt.getAttribute('href'), location.href);
    const file = /index\.html$/.test(aboutUrl.pathname) ? 'index.html' : '';
    blogHref = new URL('../blog/' + file, aboutUrl).href;
    const pic = new URL('../assets/anna.jpg', aboutUrl).href;
    const rec = $('.top-end a.abt.rec');
    if (rec) { recHref = new URL(rec.getAttribute('href'), location.href).href; rec.remove(); }
    const wrap = document.createElement('span');
    wrap.className = 'abt-menu';
    abt.parentNode.insertBefore(wrap, abt); wrap.appendChild(abt);
    abt.classList.add('abt-has'); abt.setAttribute('aria-haspopup', 'true'); abt.setAttribute('aria-expanded', 'false');
    wrap.insertAdjacentHTML('beforeend', '<span class="abt-pop">'
      + '<a class="abt-item abt-me" href="' + aboutUrl.href + '"><img src="' + pic + '" alt="" width="40" height="40"><b>about anna</b></a>'
      + (recHref ? '<a class="abt-item abt-rev" href="' + recHref + '"><span class="abt-faces" aria-hidden="true">' + ['ida-lehtinen', 'bram-de-vos', 'polina-zyaparova'].map(n => '<img src="' + new URL('../assets/recommenders/' + n + '.jpg', aboutUrl).href + '" alt="" width="24" height="24">').join('') + '</span><b>reviews</b></a>' : '')
      + '<a class="abt-item abt-blog" href="' + blogHref + '"><span class="abt-mic" aria-hidden="true" style="background-image:url(' + new URL('../assets/anna-mic.jpg', aboutUrl).href + ')"></span><b>how i think about marketing</b><em>blog</em></a>'
      + '</span>');
    let quiet = false;
    const set = on => { wrap.classList.toggle('open', on); abt.setAttribute('aria-expanded', String(on)); };
    wrap.addEventListener('mouseenter', () => set(true));
    wrap.addEventListener('mouseleave', () => set(false));
    wrap.addEventListener('focusin', () => { if (!quiet) set(true); });
    wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) { quiet = false; set(false); } });
    abt.addEventListener('click', e => { if (matchMedia('(hover: none)').matches && !wrap.classList.contains('open')) { e.preventDefault(); set(true); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('open')) { quiet = true; set(false); abt.focus(); } });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
  }
  const top = $('.top'), minis = $('.top .minis');
  if (top && minis && !$('#mnav')) {
    const links = $$('a.mini', minis).map(a => a.outerHTML.replace('class="mini"', 'class="mini mm"')).join('');
    const extra = $$('.top-end a.abt').map(a => '<a class="mm-page" href="' + a.getAttribute('href') + '">' + (a.textContent.trim() === 'about' ? 'about anna' : a.textContent.trim()) + '</a>').join('')
      + (recHref ? '<a class="mm-page" href="' + recHref + '">reviews</a>' : '')
      + (blogHref ? '<a class="mm-page" href="' + blogHref + '">how i think about marketing</a>' : '');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu-btn';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnav');
    btn.innerHTML = '<span class="mb-lines" aria-hidden="true"><i></i><i></i></span><span class="mb-word">menu</span>';
    $('.top-end').appendChild(btn);
    top.insertAdjacentHTML('beforeend', '<nav class="mnav" id="mnav" aria-label="Menu" hidden><div class="mm-six">' + links + '</div><div class="mm-pages">' + extra + '</div></nav>');
    const nav = $('#mnav'), word = $('.mb-word', btn);
    const open = on => { nav.hidden = !on; btn.setAttribute('aria-expanded', String(on)); word.textContent = on ? 'close' : 'menu'; };
    btn.addEventListener('click', () => open(nav.hidden));
    nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) { open(false); btn.focus(); } });
    document.addEventListener('click', e => { if (!nav.hidden && !e.target.closest('.top')) open(false); });
    addEventListener('resize', () => { if (innerWidth > 900 && !nav.hidden) open(false); });
    addEventListener('hashchange', () => open(false));
  }
})();
