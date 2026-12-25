(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const through = el => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight));
  $('#year').textContent = new Date().getFullYear();

  /* ---- Nav: red logo on light sections, white on dark ---- */
  const nav = $('#nav'), lights = $$('[data-light]'), wrap = $('#caseWrap');
  const navTone = () => {
    nav.classList.toggle('is-light', lights.some(e => { const r = e.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; }));
    nav.classList.toggle('is-scrolled', scrollY > wrap.offsetHeight - innerHeight + 30);
    nav.classList.toggle('on-glow', scrollY < wrap.offsetHeight - 40);
  };
  $('.menu-toggle').addEventListener('click', () => nav.classList.toggle('is-open'));
  $$('.nav__links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('is-open')));

  /* ---- Cursor + magnetic buttons ---- */
  const dot = $('.cursor'), ring = $('.cursor-ring');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY; document.documentElement.classList.add('has-mouse');
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  $$('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => { ring.firstElementChild.textContent = el.dataset.cursor; ring.classList.add('is-hover'); });
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });
  if (!reduce) $$('[data-magnetic]').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  /* ---- Reveal + statement words ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.reveal').forEach(e => io.observe(e));
  const m = $('#manifesto'), accents = ['friend'];
  m.innerHTML = m.textContent.trim().split(/\s+/).map(w => `<span class="w${accents.includes(w.replace(/[^a-z]/gi, '').toLowerCase()) ? ' accent' : ''}">${w}</span>`).join(' ');
  const words = [...m.children];
  const lightUp = () => {
    const r = m.getBoundingClientRect(), n = Math.round(clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---- Hero: a story that plays, and that you can tap ---- */
  const hero = $('#hero'), main = $('#story'), frames = $$('#story img'), bars = $$('.m-bars i');
  const wordA = $('.m-word.a'), wordB = $('.m-word.b'), sides = $$('.m-side'), foot = $('.m-foot');
  let at = 0, t0 = performance.now(), hp = 0, cx = 0;
  const show = n => { frames[at].classList.remove('on'); at = (n + frames.length) % frames.length; frames[at].classList.add('on'); main.classList.toggle('ink', at === 1 || at === 2 || at === 4); t0 = performance.now(); };
  main.addEventListener('click', e => { if (hp > 0.06) return; const r = main.getBoundingClientRect(); show(at + (e.clientX && e.clientX < r.left + r.width * 0.35 ? -1 : 1)); });
  const heroMove = now => {
    if (scrollY > wrap.offsetHeight) return;
    const f = reduce ? 1 : (now - t0) / 3200;
    if (hp > 0.06) { if (at) show(0); t0 = now; }          // fanned out: hold the first post so none repeats
    else if (f >= 1 && !reduce) show(at + 1);
    bars.forEach((b, i) => b.style.setProperty('--f', i < at ? 1 : i === at ? Math.min(1, f) : 0));
    if (reduce) return;
    cx += (mx / innerWidth - 0.5 - cx) * 0.06; hp += (through(wrap) - hp) * 0.14;
    const W = hero.clientWidth, phone = W <= 760, cw = main.offsetWidth, k = step(0.05, 0.75, hp), out = 1 - step(0, 0.45, hp);
    wordA.style.transform = `translateX(${-k * W * 0.62 + cx * -26}px)`; wordB.style.transform = `translateX(${k * W * 0.62 + cx * -26}px)`;
    foot.style.opacity = out; foot.style.transform = `translateY(${(1 - out) * 30}px)`;
    main.style.transform = `translateX(${cx * 18}px) rotateY(${cx * 10}deg)`;
    sides.forEach(s => {
      const o = +s.dataset.o;
      s.style.transform = `translateX(${o * k * cw * (phone ? 1.08 : 1.1) + cx * 18}px) translateY(${Math.abs(o) * k * 16}px) rotate(${o * k * 3}deg) scale(${lerp(0.86, 1 - Math.abs(o) * 0.04, k)})`;
    });
  };

  /* ---- The logo: W, then M, then N, then the butterfly ---- */
  const mk = $('#mark'), lines = $$('.b-line'), wordsB = $$('.b-word'), mSvg = $('.b-svg'); let mp = 0;
  const markMove = () => {
    const r = mk.getBoundingClientRect(); if (reduce || r.top > innerHeight || r.bottom < 0) return;
    mp += (through(mk) - mp) * 0.18;
    const s = clamp(Math.floor(mp * 4), 0, 3);
    wordsB.forEach((w, i) => { w.classList.toggle('on', i === s); w.classList.toggle('gone', i < s); });
    lines.forEach((l, i) => { l.style.strokeDashoffset = 1.05 - 1.05 * step(0, 0.6, mp * 4 - i + (i ? 0 : 0.25)); l.style.opacity = i === s ? 1 : 0; });
    mSvg.classList.toggle('done', s === 3);
  };

  /* ---- The content: scroll down, move sideways ---- */
  const feed = $('#feed'), track = $('#track'), posts = $$('.m-post img'), prog = $('.m-prog i');
  let tp = 0;
  const feedMove = () => {
    const r = feed.getBoundingClientRect(); if (reduce || r.top > innerHeight || r.bottom < 0) return;
    tp += (through(feed) - tp) * 0.14;
    track.style.transform = `translateX(${-tp * (track.offsetWidth - innerWidth)}px)`; prog.style.transform = `scaleX(${tp})`;
    posts.forEach(p => { const b = p.parentElement.getBoundingClientRect(); p.style.transform = `rotate(${clamp((b.left - innerWidth * 0.12) / innerWidth, -1, 1) * 9}deg)`; });
  };

  /* ---- One screen, read slowly: each note scrolls the phone to its part ---- */
  const notes = $$('.note'), readImg = $('#readImg'); let ry2 = 0;
  const read = () => {
    const mid = innerHeight * (innerWidth <= 760 ? 0.72 : 0.5);
    let best = 0, d = 1e9;
    notes.forEach((n, i) => { const r = n.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - mid); if (k < d) { d = k; best = i; } });
    notes.forEach((n, i) => n.classList.toggle('on', i === best));
    const max = readImg.offsetHeight - readImg.parentElement.offsetHeight;
    ry2 += (Math.min(max, notes[best].dataset.at / 2810 * readImg.offsetHeight) - ry2) * 0.09;
    readImg.style.transform = `translateY(${-ry2}px)`;
  };

  /* ---- Results: filled from case-data.js ---- */
  const D = window.CASE_RESULTS || { metrics: [], partners: {} }, grid = $('#results');
  if (grid) { // the live page has no results section while the numbers are samples
  D.metrics.forEach(m => {
    const real = typeof m.value === 'number', el = document.createElement('div');
    el.className = 'kpi reveal' + (real ? '' : ' todo');
    el.innerHTML = `${real ? '<span></span>' : '<span class="flag">Real number needed</span>'}<div><b>${real ? '0' : '00'}${m.unit || ''}</b><p>${m.label}</p></div>`;
    grid.insertBefore(el, grid.lastElementChild); io.observe(el);
    if (real) new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      const s = performance.now(), dec = (String(m.value).split('.')[1] || '').length, b = el.querySelector('b');
      (function tick(n) { const p = Math.min(1, (n - s) / 1500); b.textContent = (m.value * (1 - Math.pow(1 - p, 3))).toFixed(dec) + (m.unit || ''); if (p < 1) requestAnimationFrame(tick); })(s);
    }, { threshold: 0.5 }).observe(el);
  });
  $('#sample').hidden = !D.sample;
  const signed = D.partners.signed, goal = D.partners.goal || 15;
  $('#seats').innerHTML = Array.from({ length: goal }, (_, i) => `<li${signed > i ? ' class="full"' : ''}>${i + 1}</li>`).join('');
  $('#seatNote').innerHTML = typeof signed === 'number' ? `<strong>${signed} of ${goal} signed.</strong>` : '<span class="flag">Real number needed</span>';
  }

  (function frame(now) {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    heroMove(now || performance.now()); markMove(); feedMove(); read();
    requestAnimationFrame(frame);
  })();
  const sc = () => { navTone(); lightUp(); };
  addEventListener('scroll', sc, { passive: true }); addEventListener('resize', sc); sc();
})();
