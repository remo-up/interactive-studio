const demoMedia={"client-ekurhuleni": "tshepang-1.png", "client-free-state-health": "tshepang-2.png", "client-sedibeng": "tshepang-3.png", "client-seriti": "tshepang-4.png", "gamont-development-logo-wide": "tshepang-5.png", "inkokheli-business-enterprise-logo": "tshepang-6.png", "logo-mark": "tshepang-7.png", "logo-tshepang": "tshepang-8.png", "mec-engineering-group-logo": "tshepang-9.png", "metsimaholo-municipality-logo": "tshepang-10.png", "midvaal-municipality-logo": "tshepang-11.png", "rantoa-group-logo": "tshepang-12.png", "sasol-logo": "tshepang-13.png"};
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  /* nav */
  const nav = $('#nav'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* services panels */
  const panels = $$('.panel');
  const wide = matchMedia('(min-width:1061px)');
  const openPanel = p => {
    panels.forEach(x => x.classList.toggle('open', x === p));
    playPanels();
  };
  panels.forEach(p => {
    p.addEventListener('pointerenter', () => { if (wide.matches) openPanel(p); });
    p.addEventListener('focus', () => openPanel(p));
    p.addEventListener('click', e => { if (!e.target.closest('a')) openPanel(p); });
  });
  let panelsVisible = false;
  function playPanels() {
    panels.forEach(p => {
      const v = $('video', p);
      window.keepVideo(v, panelsVisible && (p.classList.contains('open') || !wide.matches));
    });
  }
  new IntersectionObserver(([e]) => { panelsVisible = e.isIntersecting; playPanels(); }, { threshold: .15 }).observe($('#panels'));
  wide.addEventListener('change', playPanels);

  /* fleet */
  const machines = [
    { id: 'excavator', name: 'Excavators', use: 'Earthmoving and trenching', img: 'tshepang-3.jpg', cat: 'Earthmoving', own: 1 },
    { id: 'tlb', name: 'TLBs', use: 'Versatile site work', img: 'tshepang-9.jpg', cat: 'Earthmoving', own: 1 },
    { id: 'loader', name: 'Front-end loaders', use: 'Loading and clearing', img: 'tshepang-4.jpg', cat: 'Earthmoving', own: 1 },
    { id: 'bobcat', name: 'Bobcats', use: 'Compact site work', img: 'tshepang-1.jpg', cat: 'Earthmoving' },
    { id: 'grader', name: 'Graders', use: 'Roadworks and levelling', img: 'tshepang-5.jpg', cat: 'Roads' },
    { id: 'roller', name: 'Rollers', use: 'Compaction', img: 'tshepang-15.jpg', cat: 'Roads' },
    { id: 'water', name: 'Water trucks', use: 'Dust suppression', img: 'tshepang-10.jpg', cat: 'Roads' },
    { id: 'tipper', name: 'Tipper trucks', use: 'Material movement', img: 'tshepang-8.jpg', cat: 'Hauling', own: 1 },
    { id: 'dump', name: 'Dump trucks', use: 'Bulk hauling', img: 'tshepang-2.jpg', cat: 'Hauling', own: 1 },
    { id: 'lowbed', name: 'Lowbed', use: 'Moving plant between sites', img: 'tshepang-6.jpg', cat: 'Hauling', own: 1 }
  ];
  const picked = new Set();
  const grid = $('#machines'), ff = $('#fleetFilter');
  const plus = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const tick = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  grid.innerHTML = machines.map(m => `
    <article class="machine" data-id="${m.id}" data-cat="${m.cat}">
      <div class="m-img"><img src="${m.img}" alt="${m.name}" loading="lazy"></div>
      ${m.own ? '<span class="m-own">Our fleet</span>' : ''}
      <div class="m-body"><div><h3>${m.name}</h3><p>${m.use}</p></div>
      <button class="m-add" type="button" aria-pressed="false" aria-label="Add ${m.name} to hire request">${plus}</button></div>
    </article>`).join('');
  ['All', 'Earthmoving', 'Roads', 'Hauling'].forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = c;
    b.setAttribute('aria-selected', i === 0);
    b.addEventListener('click', () => {
      $$('.chip', ff).forEach(x => x.setAttribute('aria-selected', x === b));
      $$('.machine', grid).forEach(m => m.classList.toggle('hide', c !== 'All' && m.dataset.cat !== c));
    });
    ff.appendChild(b);
  });
  const toggle = id => { picked.has(id) ? picked.delete(id) : picked.add(id); renderPicked(); };
  $$('.machine', grid).forEach(m => $('.m-add', m).addEventListener('click', () => toggle(m.dataset.id)));
  const tray = $('#tray'), trayList = $('#trayList');
  const nameOf = id => machines.find(m => m.id === id).name;
  function renderPicked() {
    $$('.machine', grid).forEach(m => {
      const on = picked.has(m.dataset.id);
      m.classList.toggle('on', on);
      const b = $('.m-add', m); b.setAttribute('aria-pressed', on); b.innerHTML = on ? tick : plus;
    });
    trayList.innerHTML = [...picked].map(id => `<span>${nameOf(id)}<button type="button" data-id="${id}" aria-label="Remove ${nameOf(id)}">×</button></span>`).join('');
    $$('button', trayList).forEach(b => b.addEventListener('click', () => toggle(b.dataset.id)));
    $('#trayGo').textContent = picked.size ? `Send hire request (${picked.size})` : 'Send hire request';
    renderRfqMachines();
    trayCheck();
  }
  const fleetSec = $('#fleet');
  function trayCheck() {
    const r = fleetSec.getBoundingClientRect();
    const show = picked.size > 0 && r.top < innerHeight * .6 && r.bottom > innerHeight * .4;
    tray.classList.toggle('show', show);
    document.body.classList.toggle('tray-open', show);
  }
  addEventListener('scroll', trayCheck, { passive: true });
  $('#trayGo').addEventListener('click', () => setTab('plant'));

  /* track record */
  const projects = [
    ['Upgrading of Tame and Dube Street', 'Infra Consult', '', 'Roads & paving'],
    ['Construction of roads at Kroomvlei Cemetery', 'Ekurhuleni Municipality', '', 'Roads & paving'],
    ['Internal roads, MUCPP Clinic', 'Department of Health Free State', 'Bloemfontein', 'Roads & paving'],
    ['Renovation of internal roads, Manapo Nurses Home', 'Department of Health Free State', 'Qwaqwa', 'Roads & paving'],
    ['Laying of paving at Evaton', 'Sedibeng Municipality', '', 'Roads & paving'],
    ['Upgrading of stormwater pipes', 'Themba Consult', '', 'Stormwater'],
    ['Upgrading of Germiston Lake', 'Ekurhuleni Municipality', '', 'Stormwater'],
    ['Stormwater construction, Karolia Actonville', 'Ekurhuleni Municipality', '', 'Stormwater'],
    ['Replacement of borehole', 'Seriti Coal', '', 'Industrial'],
    ['Hiring of plant and machinery', 'Rantoa Service Providers CC', '', 'Plant hire'],
    ['Houses in a new township', 'Gamont Housing', '', 'Housing'],
    ['120 low-cost houses, Obet Mthombeni', 'Gamont Housing', '', 'Housing']
  ];
  const ledger = $('#ledger'), rf = $('#recFilter');
  const types = ['All', ...new Set(projects.map(p => p[3]))];
  function renderLedger(t) {
    const list = projects.filter(p => t === 'All' || p[3] === t);
    ledger.innerHTML = list.map((p, i) => `<li data-type="${p[3]}" style="animation-delay:${reduce ? 0 : i * 40}ms">
      <span class="l-no">${String(i + 1).padStart(2, '0')}</span>
      <span class="l-name">${p[0]}</span>
      <span class="l-client"><b>${p[1]}</b>${p[2]}</span>
      <span class="l-type">${p[3]}</span></li>`).join('');
  }
  types.forEach((t, i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
    b.innerHTML = `${t}<em>${t === 'All' ? projects.length : projects.filter(p => p[3] === t).length}</em>`;
    b.addEventListener('click', () => { $$('.chip', rf).forEach(x => x.setAttribute('aria-selected', x === b)); renderLedger(t); });
    rf.appendChild(b);
  });
  renderLedger('All');

  /* count up */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('.count').forEach(c => cio.observe(c));

  /* client logos */
  const logos = ['client-ekurhuleni', 'sasol-logo', 'client-free-state-health', 'gamont-development-logo-wide', 'client-sedibeng', 'client-seriti', 'midvaal-municipality-logo', 'mec-engineering-group-logo', 'metsimaholo-municipality-logo', 'rantoa-group-logo', 'inkokheli-business-enterprise-logo'];
  const lt = $('#logos');
  lt.innerHTML = [...logos, ...logos].map((l, i) => `<img src="${demoMedia[l]}" alt="${i < logos.length ? l.replace(/-logo|-wide|client-/g, '').replace(/-/g, ' ') : ''}" ${i >= logos.length ? 'aria-hidden="true"' : ''} loading="lazy">`).join('');

  /* RFQ */
  const form = $('#rfqForm'), rfqM = $('#rfqMachines'), desc = $('#descLabel');
  let tab = 'plant';
  const labels = { plant: 'Anything we should know? Operator, site access, hours', civil: 'Describe the works, for example road length or pipe sizes', building: 'Describe the building work', profile: 'Which tender or project is it for?' };
  function setTab(t) {
    tab = t;
    $$('#rfqTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
    form.classList.toggle('no-plant', t !== 'plant');
    desc.textContent = labels[t];
    $('#rfqSend').textContent = t === 'profile' ? 'Send me the company profile' : 'Send request';
    renderRfqMachines();
  }
  function renderRfqMachines() {
    if (tab !== 'plant') { rfqM.innerHTML = ''; return; }
    rfqM.innerHTML = picked.size
      ? [...picked].map(id => `<span>${nameOf(id)}<button type="button" data-id="${id}" aria-label="Remove ${nameOf(id)}">×</button></span>`).join('')
      : '<p class="note">No machines chosen yet. <a href="#fleet">Pick them from the fleet</a>, or describe what you need below.</p>';
    $$('button', rfqM).forEach(b => b.addEventListener('click', () => toggle(b.dataset.id)));
  }
  $$('#rfqTabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.t)));
  $$('[data-tab]').forEach(a => a.addEventListener('click', () => setTab(a.dataset.tab)));
  setTab('plant');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const req = $$('input[required]', form); let ok = true;
    req.forEach(i => { const bad = !i.value.trim(); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) return req.find(i => i.classList.contains('bad')).focus();
    const who = esc(form.elements.namedItem('name').value.trim().split(' ')[0]);
    const what = tab === 'plant' ? (picked.size ? `${picked.size} machine${picked.size > 1 ? 's' : ''}` : 'plant hire')
      : tab === 'civil' ? 'civil works' : tab === 'building' ? 'building work' : 'the company profile';
    form.innerHTML = `<div class="rfq-done"><div class="stripe"></div><h3>Request received, ${who}.</h3>
      <p>Our team will come back to you about ${what}${tab === 'plant' ? ' with availability and rates, usually the same working day' : tab === 'profile' ? ' within one working day' : ' to arrange a site visit'}.</p></div>`;
    picked.clear(); renderPicked();
  });

  /* hero video only while on screen */
  // (handled by autoplay.js)
})();
