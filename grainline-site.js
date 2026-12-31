(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ]/g, ',');

  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.head, .t-view, .t-side, .l-grid > div, .phone, .s-grid > *, .form, .st-grid > div').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

  /* ── choose the timber ── */
  const WOODS = {
    oak: ['Light oak', 'Warm and easy to live with. Solid oak doors with an oiled finish that you can sand back and refresh in ten years.', 145000, '6 to 8 weeks', 'Hard-wax oil'],
    walnut: ['American walnut', 'Deep, rich grain that gets better with age. We book-match the doors so the grain flows across the whole run.', 210000, '8 to 10 weeks', 'Satin lacquer'],
    ash: ['White ash', 'Pale and calm, for smaller or darker rooms. Pairs well with slatted panels and stone tops.', 160000, '6 to 8 weeks', 'White oil'],
    smoked: ['Smoked oak and charcoal', 'Fumed oak with sprayed charcoal tall units. Strong, modern and very hard-wearing.', 185000, '7 to 9 weeks', 'Matt lacquer and oil']
  };
  const spec = $('#spec');
  $$('#woods button').forEach(b => b.onclick = () => {
    const k = b.dataset.k, [n, t, p, w, f] = WOODS[k];
    $$('#woods button').forEach(x => x.setAttribute('aria-checked', x === b));
    $$('#tView img').forEach(img => img.classList.toggle('on', img.dataset.k === k));
    spec.classList.add('swap');
    setTimeout(() => {
      $('#sName').textContent = n; $('#sText').textContent = t;
      $('#sPrice').textContent = 'from ' + R(p); $('#sTime').textContent = w; $('#sFin').textContent = f;
      spec.classList.remove('swap');
    }, reduce ? 0 : 220);
  });

  /* ── process: the step in view lights up, the counter follows ── */
  const steps = $$('#pSteps li');
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { steps.forEach(s => s.classList.toggle('on', s === e.target)); $('#pNow').textContent = e.target.dataset.n; }
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => sio.observe(s));
  steps[0].classList.add('on');

  /* ── the client's phone ── */
  $$('#phTabs button').forEach(b => b.onclick = () => {
    $$('#phTabs button').forEach(x => x.setAttribute('aria-selected', x === b));
    $$('.ph-pane').forEach(p => p.hidden = p.dataset.p !== b.dataset.p);
  });
  $('#phApprove').onclick = e => { e.target.textContent = 'Approved · the workshop is told'; e.target.classList.add('done'); };

  /* ── start form ── */
  $$('#what button').forEach(b => b.onclick = () => $$('#what button').forEach(x => x.setAttribute('aria-pressed', x === b)));
  const bud = $('#budget');
  const setB = () => { $('#bOut').textContent = (+bud.value >= 600000 ? 'R600,000+' : R(+bud.value)); bud.style.setProperty('--p', (bud.value - bud.min) / (bud.max - bud.min) * 100 + '%'); };
  bud.addEventListener('input', setB); setB();
  $('#form').onsubmit = e => {
    e.preventDefault();
    const f = e.target, need = ['suburb', 'name', 'phone'].map(n => f.elements[n]);
    need.forEach(i => i.classList.toggle('bad', !i.value.trim()));
    const msg = $('#fMsg');
    if (need.some(i => !i.value.trim())) { msg.className = 'f-msg err'; msg.textContent = 'Please add your suburb, name and a number to reach you on.'; return; }
    const what = $('#what [aria-pressed=true]').textContent.toLowerCase();
    msg.className = 'f-msg ok';
    msg.textContent = `Thank you, ${f.elements.name.value.trim().split(' ')[0]}. A joiner will call you tomorrow to book a free measure for your ${what}.`;
    f.querySelector('button[type=submit]').disabled = true;
  };
})();
