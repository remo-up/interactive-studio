(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CARS = window.CARS.map((c, i) => ({ ...c, i }));
  const WA = '0000000000';
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ]/g, ',');
  const img = (c, n = 1) => `nyamane-photos/${c.slug}-${n}.jpg`;
  const wa = t => '#'; // ${WA}?text=${encodeURIComponent(t)}`;
  const RATE = 13.5;                                   // example annual rate for estimates
  const monthly = (price, dep = .1, n = 72, rate = RATE) => {
    const P = price * (1 - dep), r = rate / 1200;
    return P * r / (1 - Math.pow(1 + r, -n));
  };
  const hideBroken = el => el.addEventListener('error', () => { el.style.opacity = 0; }, { once: true });

  /* nav */
  const nav = $('#nav'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 80);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* hero wall of real stock */
  const wall = $('#wall');
  const shuffled = [...CARS].sort((a, b) => ((a.i * 7919) % 29) - ((b.i * 7919) % 29));
  for (let r = 0; r < 3; r++) {
    const row = document.createElement('div');
    row.className = 'row' + (r % 2 ? ' rev' : '');
    const set = shuffled.filter((_, k) => k % 3 === r).map(c => `<img src="${img(c, 1 + (r % 2))}" alt="" loading="${r === 1 ? 'eager' : 'lazy'}" onerror="this.remove()">`).join('');
    row.innerHTML = set + set;
    wall.appendChild(row);
  }

  /* dialog */
  const dlg = $('#car'), dIn = $('#carIn');
  let cur = null, gi = 1, dep = .1, term = 72;
  const addons = new Set();
  function openCar(c) {
    cur = c; gi = 1; dep = .1; term = 72; addons.clear();
    const ticks = [1, 2, 3, 4, 5, 6].map(n => `<button type="button" data-n="${n}" aria-label="Photo ${n}"><img src="${img(c, n)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></button>`).join('');
    dIn.innerHTML = `
      <div class="gallery">
        <div class="g-main"><img id="gMain" src="${img(c, 1)}" alt="${c.title}">
          <button class="g-nav g-prev" type="button" aria-label="Previous photo">‹</button><button class="g-nav g-next" type="button" aria-label="Next photo">›</button></div>
        <div class="g-thumbs">${ticks}</div>
      </div>
      <div class="d-info">
        <button class="d-close" type="button" aria-label="Close">✕</button>
        <p class="c-meta">${c.year} · ${c.km} · ${c.trans}</p>
        <h2>${c.name}</h2>
        <p class="d-price">${c.price}</p>
        <dl class="d-specs"><div><dt>Year</dt><dd>${c.year}</dd></div><div><dt>Body</dt><dd>${c.body}</dd></div><div><dt>Mileage</dt><dd>${c.km}</dd></div><div><dt>Gearbox</dt><dd>${c.trans}</dd></div><div><dt>Fuel</dt><dd>${c.fuel}</dd></div><div><dt>Make</dt><dd>${c.make}</dd></div></dl>
        <div class="calc">
          <div class="calc-top"><span>Estimated monthly</span><b id="cPay"></b></div>
          <div class="calc-row"><label for="cDep">Deposit</label><input type="range" id="cDep" min="0" max="50" step="5" value="10"><output id="cDepOut"></output></div>
          <div class="calc-row"><label>Term</label><div class="terms">${[48, 60, 72].map(t => `<button type="button" data-t="${t}" aria-pressed="${t === 72}">${t} months</button>`).join('')}</div></div>
          <small>An estimate at an example rate of ${RATE}% with no balloon. Your rate and approval come from the finance provider.</small>
        </div>
        <div class="addons"><p>Add protection quotes (optional)</p><div>${['Insurance', 'Warranty', 'Tracker'].map(a => `<button class="addon" type="button" aria-pressed="false">${a}</button>`).join('')}</div></div>
        <div class="d-actions">
          <a class="btn btn-copper" id="dAsk" target="_blank" rel="noopener">Ask about this car</a>
          <a class="btn btn-line" id="dView" target="_blank" rel="noopener">Request a viewing</a>
        </div>
        <p class="d-agent"><img src="nyamane-3.jpg" alt="">You’ll chat with <b>Themba</b> on WhatsApp.</p>
        <p class="fine">Enquire for availability. Price subject to confirmation.</p>
      </div>`;
    const main = $('#gMain', dIn); hideBroken(main);
    const thumbs = () => $$('.g-thumbs button', dIn);
    const show = n => { const t = thumbs(); const max = t.length || 1; gi = ((n - 1 + max) % max) + 1; main.style.opacity = 1; main.src = img(c, +t[gi - 1]?.dataset.n || 1); t.forEach((b, k) => b.setAttribute('aria-current', k === gi - 1)); };
    thumbs().forEach((b, k) => b.addEventListener('click', () => show(k + 1)));
    $('.g-prev', dIn).onclick = () => show(gi - 1); $('.g-next', dIn).onclick = () => show(gi + 1);
    dIn.onkeydown = e => { if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); };
    show(1);
    $('.d-close', dIn).onclick = () => dlg.close();
    const dr = $('#cDep', dIn);
    const calc = () => {
      dep = dr.value / 100; dr.style.setProperty('--p', (dr.value / 50 * 100) + '%');
      $('#cDepOut', dIn).textContent = R(c.p * dep);
      $('#cPay', dIn).textContent = R(monthly(c.p, dep, term)) + ' /m';
      links();
    };
    dr.oninput = calc;
    $$('.terms button', dIn).forEach(b => b.onclick = () => { term = +b.dataset.t; $$('.terms button', dIn).forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); });
    $$('.addon', dIn).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? addons.add(b.textContent) : addons.delete(b.textContent); links(); });
    function links() {
      const extra = addons.size ? ` I'd also like quotes for: ${[...addons].join(', ').toLowerCase()}.` : '';
      $('#dAsk', dIn).href = wa(`Hello Nyamane Motors, is the ${c.title} (${c.price}, ref ${c.slug.split('-').pop().toUpperCase()}) still available?${extra}`);
      $('#dView', dIn).href = wa(`Hello Nyamane Motors, I'd like to view the ${c.title} (ref ${c.slug.split('-').pop().toUpperCase()}). When can I come?${extra}`);
    }
    calc();
    dlg.showModal();
    dIn.scrollTop = 0;
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* just in */
  const fresh = CARS.filter(c => +c.year >= 2026);
  const ji = $('#justin'); let jk = 0;
  function justIn() {
    const c = fresh[jk % fresh.length]; jk++;
    ji.innerHTML = `<div class="j-in"><img src="${img(c)}" alt="" onerror="this.style.visibility='hidden'"><div class="j-body"><span class="j-tag">Just in · ${c.km}</span><h3>${c.name}</h3><p class="j-price">${c.price} <span style="opacity:.6;font-weight:400">· from ${R(monthly(c.p))}/m</span></p></div></div>`;
    ji.onclick = () => openCar(c);
  }
  ji.setAttribute('role', 'button'); ji.tabIndex = 0;
  ji.onkeydown = e => { if (e.key === 'Enter') ji.click(); };
  justIn(); if (!reduce) setInterval(justIn, 4500);

  /* shortlist */
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem('nm-saved') || '[]')); } catch (e) {}
  const persist = () => { try { localStorage.setItem('nm-saved', JSON.stringify([...saved])); } catch (e) {} };
  const tray = $('#tray'), trayCars = $('#trayCars'), traySend = $('#traySend');
  function renderTray() {
    const list = CARS.filter(c => saved.has(c.slug));
    trayCars.innerHTML = list.map(c => `<span><img src="${img(c)}" alt="" onerror="this.remove()">${c.name.split(' ').slice(0, 3).join(' ')}</span>`).join('');
    traySend.textContent = `Send my shortlist (${list.length})`;
    traySend.href = wa('Hello Nyamane Motors, I like these cars:\n' + list.map(c => `• ${c.title} (${c.price})`).join('\n') + '\nPlease let me know what is available.');
    trayCheck();
  }
  function trayCheck() {
    const show = saved.size > 0 && scrollY > hero.offsetHeight * .6;
    tray.classList.toggle('show', show); document.body.classList.toggle('tray-on', show);
  }
  addEventListener('scroll', trayCheck, { passive: true });

  /* showroom */
  const grid = $('#grid'), count = $('#count'), more = $('#more');
  const st = { body: '', make: '', max: 800000, sort: 'new', shown: 12 };
  const bodies = ['', 'SUV', 'Bakkie', 'Hatchback', 'Sedan', 'MPV'];
  const chips = $('#bodyChips');
  bodies.forEach(b => {
    const n = CARS.filter(c => !b || c.body === b).length;
    const btn = document.createElement('button');
    btn.className = 'chip'; btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.dataset.b = b;
    btn.innerHTML = `${b || 'All cars'}<em>${n}</em>`;
    btn.onclick = () => { st.body = b; st.shown = 12; sync(); };
    chips.appendChild(btn);
  });
  const sMake = $('#sMake');
  [...new Set(CARS.map(c => c.make))].sort().forEach(m => sMake.insertAdjacentHTML('beforeend', `<option>${m}</option>`));
  sMake.onchange = () => { st.make = sMake.value; st.shown = 12; sync(); };
  $('#sSort').onchange = e => { st.sort = e.target.value; sync(); };
  const sMax = $('#sMax'), sMaxOut = $('#sMaxOut');
  sMax.oninput = () => { st.max = +sMax.value; st.shown = 12; sync(); };
  more.onclick = () => { st.shown += 12; sync(true); };

  function filtered() {
    let l = CARS.filter(c => (!st.body || c.body === st.body) && (!st.make || c.make === st.make) && c.p <= (st.max >= 800000 ? Infinity : st.max));
    if (st.sort === 'low') l.sort((a, b) => a.p - b.p);
    if (st.sort === 'high') l.sort((a, b) => b.p - a.p);
    if (st.sort === 'km') l.sort((a, b) => a.k - b.k);
    return l;
  }
  const heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3.1 4.5 6.6 4.5c2.1 0 3.7 1.2 5.4 3.2 1.7-2 3.3-3.2 5.4-3.2 3.5 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z"/></svg>';
  function card(c, k) {
    return `<article class="card" data-s="${c.slug}" style="animation-delay:${reduce ? 0 : (k % 12) * 40}ms" tabindex="0" aria-label="${c.title}, ${c.price}">
      <div class="c-media"><img src="${img(c)}" alt="${c.title}" loading="lazy">
        ${c.k < 1000 ? '<span class="c-new">Under 1,000 km</span>' : ''}
        <button class="heart" type="button" aria-label="Save ${c.name}" aria-pressed="${saved.has(c.slug)}">${heartSvg}</button>
        <div class="c-ticks">${[1, 2, 3, 4, 5, 6].map(n => `<i${n === 1 ? ' class="on"' : ''}></i>`).join('')}</div></div>
      <div class="c-body"><p class="c-meta">${c.year} · ${c.km} · ${c.trans}</p><h3>${c.name}</h3>
        <div class="c-price"><b>${c.price}</b><span>from ${R(monthly(c.p))}/m</span></div></div></article>`;
  }
  function sync(append) {
    $$('.chip', chips).forEach(b => b.setAttribute('aria-selected', b.dataset.b === st.body));
    sMax.style.setProperty('--p', ((st.max - 150000) / 650000 * 100) + '%');
    sMaxOut.textContent = st.max >= 800000 ? 'any price' : R(st.max);
    const l = filtered();
    count.textContent = l.length ? `Showing ${Math.min(st.shown, l.length)} of ${l.length} car${l.length === 1 ? '' : 's'}` : '';
    grid.innerHTML = l.length ? l.slice(0, st.shown).map(card).join('') : `<p class="empty">No cars match that yet. Widen the budget, or <a href="${wa('Hello Nyamane Motors, I am looking for a car. Can you help me find one?')}" target="_blank" rel="noopener">ask us to find one</a>.</p>`;
    more.hidden = l.length <= st.shown;
    $$('.card', grid).forEach(el => {
      const c = CARS.find(x => x.slug === el.dataset.s), im = $('.c-media img', el), ticks = $$('.c-ticks i', el);
      hideBroken(im);
      let last = 1;
      $('.c-media', el).addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        const n = Math.min(6, Math.max(1, Math.ceil((e.clientX - r.left) / r.width * 6)));
        if (n !== last) { last = n; im.style.opacity = 1; im.src = img(c, n); ticks.forEach((t, k) => t.classList.toggle('on', k === n - 1)); }
      });
      $('.c-media', el).addEventListener('pointerleave', () => { last = 1; im.src = img(c, 1); ticks.forEach((t, k) => t.classList.toggle('on', k === 0)); });
      const h = $('.heart', el);
      h.addEventListener('click', e => {
        e.stopPropagation();
        saved.has(c.slug) ? saved.delete(c.slug) : saved.add(c.slug);
        h.setAttribute('aria-pressed', saved.has(c.slug)); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop');
        persist(); renderTray();
      });
      el.addEventListener('click', () => openCar(c));
      el.addEventListener('keydown', e => { if (e.key === 'Enter') openCar(c); });
    });
    updateFinder();
  }

  /* hero finder */
  const fB = $('#fBudget'), fBody = $('#fBody'), fGo = $('#fGo');
  function finderList() {
    const b = +fB.value;
    return CARS.filter(c => (!fBody.value || c.body === fBody.value) && (!b || (b === 9999999 ? c.p >= 500000 : c.p < b)));
  }
  function updateFinder() { const n = finderList().length; fGo.textContent = n ? `Show ${n} car${n === 1 ? '' : 's'}` : 'No matches yet'; }
  fB.onchange = fBody.onchange = updateFinder;
  $('#finder').addEventListener('submit', e => {
    e.preventDefault();
    const b = +fB.value;
    st.body = fBody.value; st.make = ''; sMake.value = '';
    st.max = b && b !== 9999999 ? b - 10000 : 800000; sMax.value = st.max;
    st.sort = b === 9999999 ? 'high' : 'new'; $('#sSort').value = st.sort; st.shown = 12;
    sync(); $('#cars').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* finance checker */
  const boxes = $$('#checker input'), bar = $('#meterBar'), verdict = $('#verdict'), finGo = $('#finGo');
  const need = { pay: '3 recent payslips', bank: '3 months’ bank statements', id: 'a valid ID', income: 'R10,000 or more take-home pay', clean: 'a clean credit record' };
  function check() {
    const on = boxes.filter(b => b.checked).map(b => b.value);
    bar.style.width = (on.length / 5 * 100) + '%'; bar.classList.toggle('full', on.length === 5);
    const missing = boxes.filter(b => !b.checked).map(b => need[b.value]);
    if (!on.length) verdict.innerHTML = 'Tick the boxes that apply to you.';
    else if (on.length === 5) verdict.innerHTML = '<b>You meet the listed criteria.</b> Send us a WhatsApp and we’ll start the finance conversation.';
    else verdict.innerHTML = `Almost. Still needed: <b>${missing.join(', ')}</b>. Ask us what’s possible.`;
    finGo.href = wa(on.length === 5 ? 'Hello Nyamane Motors, I meet the finance criteria on your website and would like to apply.' : 'Hello Nyamane Motors, I would like to discuss finance options.');
  }
  boxes.forEach(b => b.addEventListener('change', check));

  /* videos only while on screen */

  sync(); renderTray();
})();
