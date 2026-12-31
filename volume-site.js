(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ]/g, ',');
  const toastEl = $('#toast'); let tt;
  const toast = t => { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 3600); };

  const nav = $('#nav'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.head, .facade, .controls, .tile, .q-form').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

  /* ── sign builder ── */
  // price per metre of width (about 1 m high), plus fitting
  const TYPES = { board: ['Board', 1800, 1500], light: ['Lightbox', 5000, 3000], letters: ['3D letters', 7200, 3500], vinyl: ['Window vinyl', 650, 450] };
  const st = { t: 'light', w: 3, c: '#ffd400', i: '#0b0b0b' };
  const sign = $('#sign'), txt = $('#signText'), sub = $('#signSub'), facade = $('#facade'), range = $('#w');
  function fit() {
    const box = sign.getBoundingClientRect(); if (!box.width) return;
    const n = Math.max(4, txt.textContent.length);
    const byW = (box.width * .9) / (n * .5), byH = box.height * (sub.textContent ? .58 : .78);
    txt.style.fontSize = Math.max(12, Math.min(byW, byH)) + 'px';
  }
  function draw() {
    const [name, perM, fit_] = TYPES[st.t];
    sign.dataset.type = st.t;
    facade.style.setProperty('--c', st.c); facade.style.setProperty('--i', st.i);
    facade.classList.toggle('dusk', st.t === 'light' || st.t === 'letters');
    const pct = st.t === 'vinyl' ? Math.min(80, 22 + st.w * 8) : Math.min(92, 26 + st.w * 8.5);
    sign.style.width = pct + '%';
    txt.textContent = ($('#name').value.trim() || 'Your shop').toUpperCase();
    sub.textContent = $('#sub').value.trim().toUpperCase(); sub.hidden = !sub.textContent;
    $('#wOut').textContent = st.w.toFixed(1) + ' m';
    range.style.setProperty('--p', (st.w - 1) / 7 * 100 + '%');
    $('#fTag').textContent = `${name} · ${st.w.toFixed(1)} m wide`;
    $('#price').textContent = R(Math.round((perM * st.w + fit_) / 50) * 50);
    setTimeout(fit, reduce ? 0 : 520); fit();
  }
  ['#name', '#sub'].forEach(id => $(id).addEventListener('input', draw));
  range.addEventListener('input', () => { st.w = +range.value; draw(); });
  $$('#types button').forEach(b => b.onclick = () => { $$('#types button').forEach(x => x.setAttribute('aria-pressed', x === b)); st.t = b.dataset.t; draw(); });
  $$('#swatches button').forEach(b => b.onclick = () => {
    $$('#swatches button').forEach(x => x.setAttribute('aria-pressed', x === b));
    st.c = b.style.getPropertyValue('--c'); st.i = b.style.getPropertyValue('--i'); draw();
  });
  addEventListener('resize', fit);
  $('#proofBtn').onclick = () => {
    $('#pNote').textContent = `Done. Your ${TYPES[st.t][0].toLowerCase()} for “${$('#name').value.trim() || 'your shop'}” is in our design queue. Add your WhatsApp below and the proof comes by tomorrow, 10:00.`;
    toast('Added to the design queue. See it on the order board.');
    addYours();
    $('#quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.fonts?.ready.then(fit);
  draw();

  /* ── order board, moving like a real workshop ── */
  const COLS = ['Brief in', 'Design', 'Waiting for your OK', 'Printing', 'Fitting'];
  const jobs = [
    ['Bra Joe’s Car Wash', 'Board 4 m + 2 banners', 0, 'TN'],
    ['Kasi Fresh Butchery', 'Lightbox 3 m', 1, 'LM'],
    ['Dr. Pillay Dentistry', 'Frosted window vinyl', 1, 'SK'],
    ['Thabo’s Plumbing', '2 bakkie door panels', 2, 'LM'],
    ['Glow Hair Studio', '3D letters, rose gold', 2, 'TN'],
    ['Rosebank Eats', '500 menus, A4', 3, 'PR'],
    ['Midrand Motors', 'Telescopic flags ×6', 3, 'SK'],
    ['Ubuntu Crèche', 'Board 2.5 m', 4, 'PR'],
    ['Fourways Physio', 'Pull-up stand ×2', 0, 'LM']
  ].map(([b, s, c, w]) => ({ b, s, c, w }));
  const colsEl = $('#cols');
  function board() {
    colsEl.innerHTML = COLS.map((name, ci) => {
      const here = jobs.filter(j => j.c === ci);
      return `<div class="col"><h3>${name}<i>${here.length}</i></h3>${here.map(j => `<div class="job${ci === 2 ? ' wait' : ''}${j.you ? ' you' : ''}${j.anim ? ' pop' : ''}"><b>${j.b}</b><small>${j.s}</small><div class="who"><span><span class="dot"></span>${ci === 2 ? 'Proof sent' : ci === 4 ? 'Booked' : 'On it'}</span><span>${j.w}</span></div></div>`).join('')}</div>`;
    }).join('');
    jobs.forEach(j => { j.anim = false; });
  }
  function addYours() {
    const name = $('#name').value.trim() || 'Your shop';
    jobs.forEach(j => { if (j.you) j.gone = true; });
    for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].gone) jobs.splice(i, 1);
    jobs.unshift({ b: name, s: `${TYPES[st.t][0]} ${st.w.toFixed(1)} m`, c: 0, w: '··', you: true, anim: true });
    board();
  }
  board();
  // every few seconds one job moves on; finished jobs leave and new briefs arrive
  const fresh = [['Soweto Gym', 'Wall wrap 6 m'], ['Mzansi Movers', 'Truck wrap'], ['Melville Books', '1,000 bookmarks'], ['Sandton Smiles', 'Lightbox 2 m'], ['Joburg Tiles', 'Banner 3 m']];
  let f = 0, ticking = false;
  const tick = () => {
    if (reduce || document.hidden) return;
    const movable = jobs.filter(j => !j.you);
    const j = movable[Math.floor(Math.random() * movable.length)];
    if (j.c >= 4) { jobs.splice(jobs.indexOf(j), 1); const [b, s] = fresh[f++ % fresh.length]; jobs.push({ b, s, c: 0, w: ['TN', 'LM', 'SK', 'PR'][f % 4], anim: true }); }
    else { j.c++; j.anim = true; }
    const you = jobs.find(x => x.you); if (you && you.c < 2 && Math.random() < .5) { you.c++; you.anim = true; }
    board();
  };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !ticking) { ticking = true; setInterval(tick, 2600); } }).observe(colsEl);

  /* ── quote form ── */
  $('#logo').onchange = e => { const f = e.target.files[0]; if (f) $('#dropText').innerHTML = `<b>${f.name.replace(/[<>&]/g, '')}</b> added`; };
  $('#qForm').onsubmit = e => {
    e.preventDefault();
    const fm = e.target, need = ['name', 'phone'].map(n => fm.elements[n]);
    need.forEach(i => i.classList.toggle('bad', !i.value.trim()));
    const msg = $('#fMsg');
    if (need.some(i => !i.value.trim())) { msg.className = 'f-msg err'; msg.textContent = 'Add your name and a WhatsApp number so we can reply.'; return; }
    msg.className = 'f-msg ok';
    msg.textContent = `Got it, ${fm.elements.name.value.trim().split(' ')[0]}. A quote is on its way to your WhatsApp within two working hours, with a link to your order card.`;
    fm.querySelector('button[type=submit]').disabled = true;
  };
})();
