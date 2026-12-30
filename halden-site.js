(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  /* nav turns solid after the hero */
  const nav = $('#nav');
  const hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* rotating headline word */
  const words = ['done properly.', 'built to last.', 'on time.', 'on budget.', 'made for you.'];
  const w = $('.swap-word');
  let wi = 0;
  if (!reduce) setInterval(() => {
    w.classList.remove('in'); w.classList.add('out');
    setTimeout(() => {
      wi = (wi + 1) % words.length;
      w.textContent = words[wi];
      w.classList.remove('out'); void w.offsetWidth; w.classList.add('in');
    }, 400);
  }, 2800);

  /* icons */
  const I = {
    ext: '<path d="M3 21V10l7-5 7 5v11"/><path d="M17 13h4v8h-4"/><path d="M8 21v-6h4v6"/>',
    house: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>',
    kitchen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 10h16M9 6.5h.01M13 6.5h.01M8 14h8"/>',
    bath: '<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M6 12V6a2 2 0 0 1 4 0"/><path d="M7 20l-1 2M17 20l1 2"/>',
    roof: '<path d="M2 12 12 4l10 8"/><path d="M5 10v11h14V10"/><path d="M10 14h4v3h-4z"/>',
    reno: '<path d="m14 4 6 6-9 9H5v-6z"/><path d="m12 6 6 6"/>',
    town: '<path d="M2 21V9l5-4 5 4v12"/><path d="M12 21V9l5-4 5 4v12"/><path d="M5 21v-4h4v4M15 21v-4h4v4"/>',
    estate: '<path d="M3 21V11l6-5 6 5v10"/><path d="M15 21v-7l3-2.5 3 2.5v7"/><path d="M7 21v-4h4v4"/>',
    office: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/>',
    q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/>',
    room: '<rect x="4" y="4" width="16" height="16" rx="1"/>',
    rooms: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M12 3v18M3 12h9"/>',
    whole: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M3 14h18M12 10v11"/>',
    fast: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    cal2: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3"/>',
    plan: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

  /* services ring */
  const services = [
    { k: 'ext', name: 'Extensions', text: 'Extra bedrooms, a bigger living space or a second storey, matched to your house.', from: 'R420k', time: '10–16 weeks', inc: 'Plans and council' },
    { k: 'house', name: 'New builds', text: 'A new home on your stand, from estate approval to occupancy certificate.', from: 'R2.6m', time: '7–10 months', inc: 'Architect and engineer' },
    { k: 'kitchen', name: 'Kitchens', text: 'Walls out, beams in, and a kitchen built around how you cook.', from: 'R180k', time: '4–7 weeks', inc: 'Plumbing and electrics' },
    { k: 'bath', name: 'Bathrooms', text: 'Full strip-outs, waterproofing done right, tiles laid level.', from: 'R95k', time: '3–4 weeks', inc: 'Waterproofing guarantee' },
    { k: 'roof', name: 'Roofs and lofts', text: 'New roofs, re-roofing and loft rooms with proper insulation.', from: 'R140k', time: '3–6 weeks', inc: 'Engineer sign-off' },
    { k: 'reno', name: 'Full renovations', text: 'The whole house reworked, while we keep a part of it liveable for you.', from: 'R650k', time: '3–6 months', inc: 'One site manager' }
  ];
  const nodes = $('#ringNodes'), card = $('#ringCard');
  services.forEach((s, i) => {
    const a = (i / services.length) * Math.PI * 2 - Math.PI / 2;
    const b = document.createElement('button');
    b.className = 'node'; b.type = 'button'; b.setAttribute('role', 'tab');
    b.style.left = (50 + Math.cos(a) * 38.3) + '%';
    b.style.top = (50 + Math.sin(a) * 38.3) + '%';
    b.innerHTML = `<i>${svg(s.k)}</i><span>${s.name}</span>`;
    b.addEventListener('click', () => { pick(i); stopAuto(); });
    nodes.appendChild(b);
  });
  let cur = -1, auto;
  function pick(i) {
    if (i === cur) return; cur = i;
    [...nodes.children].forEach((n, j) => n.setAttribute('aria-selected', j === i));
    if (nodes.scrollWidth > nodes.clientWidth) {
      const n = nodes.children[i];
      nodes.scrollTo({ left: n.offsetLeft - nodes.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
    }
    const s = services[i];
    card.innerHTML = `<div class="fade"><h3>${s.name}</h3><p>${s.text}</p><ul><li>From <b>${s.from}</b></li><li>Usually takes <b>${s.time}</b></li><li>Included <b>${s.inc}</b></li></ul></div>`;
  }
  const stopAuto = () => clearInterval(auto);
  pick(0);
  if (!reduce) {
    const io = new IntersectionObserver(([e]) => {
      stopAuto();
      if (e.isIntersecting) auto = setInterval(() => pick((cur + 1) % services.length), 3600);
    }, { threshold: .4 });
    io.observe($('#ring'));
    $('#ring').addEventListener('pointerenter', stopAuto);
  }

  /* reveal */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.reveal').forEach(el => rio.observe(el));

  /* quote wizard */
  const steps = [
    { q: 'Which of these best describes your property?', key: 'Property', opts: [['house', 'Freestanding house'], ['town', 'Townhouse'], ['estate', 'Estate or cluster home'], ['office', 'Commercial']] },
    { q: 'What kind of work are you planning?', key: 'Work', opts: [['ext', 'Extension'], ['house', 'New build'], ['kitchen', 'Kitchen'], ['bath', 'Bathroom'], ['roof', 'Roof or loft'], ['q', 'Something else']] },
    { q: 'Roughly how big is the job?', key: 'Size', opts: [['room', 'One room'], ['rooms', 'A few rooms'], ['whole', 'The whole house'], ['q', 'Not sure yet']] },
    { q: 'When would you like to start?', key: 'Start', opts: [['fast', 'As soon as possible'], ['cal', 'In 1–3 months'], ['cal2', 'In 3–6 months'], ['plan', 'Just planning']] },
    { q: 'Where should we send your quote?', key: null }
  ];
  const ans = {};
  let si = 0;
  const stage = $('#qStage'), bar = $('#qBar'), count = $('#qCount'), back = $('#qBack');
  function render() {
    const s = steps[si];
    bar.style.width = ((si + 1) / steps.length * 100) + '%';
    count.textContent = `Question ${si + 1} of ${steps.length}`;
    back.classList.toggle('show', si > 0);
    if (s.key) {
      stage.innerHTML = `<div class="q-step anim"><h3>${s.q}</h3><div class="q-opts">${s.opts.map(([k, l]) =>
        `<button type="button" class="opt" aria-pressed="${ans[s.key] === l}" data-v="${l}">${svg(k)}<span>${l}</span></button>`).join('')}</div></div>`;
      stage.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
        ans[s.key] = b.dataset.v;
        stage.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b));
        setTimeout(() => { si++; render(); }, reduce ? 0 : 260);
      }));
    } else {
      stage.innerHTML = `<div class="q-step anim"><h3>${s.q}</h3>
        <div class="q-summary">${Object.values(ans).map(v => `<span>${v}</span>`).join('')}</div>
        <div class="q-fields">
          <label>Your name<input name="name" autocomplete="name" required></label>
          <label>Mobile number<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
          <label class="full">Suburb<input name="area" list="suburbs" autocomplete="address-level2" required></label>
          <button class="btn btn-dark q-send" type="submit">Send me my fixed quote <span aria-hidden="true">→</span></button>
        </div></div>`;
    }
  }
  back.addEventListener('click', () => { if (si > 0) { si--; render(); } });
  $('#quote').addEventListener('submit', e => {
    e.preventDefault();
    const ins = [...stage.querySelectorAll('input')];
    let ok = true;
    ins.forEach(i => { const bad = !i.value.trim(); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { ins.find(i => i.classList.contains('bad')).focus(); return; }
    const name = ins[0].value.trim().split(' ')[0];
    bar.style.width = '100%'; count.textContent = 'Demo'; $('.q-nav').style.display = 'none';
    stage.innerHTML = `<div class="q-done anim q-step"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h3>Thanks, ${name.replace(/[<>&"]/g, '')}. Demo complete.</h3>
      <p>No request was sent.</p></div>`;
  });
  render();

  /* where we build */
  const pins = [
    ['Pretoria', 280, 122, 1], ['Brooklyn', 330, 136, 1], ['Centurion', 262, 200, 1], ['Kempton Park', 372, 330, 1],
    ['Fourways', 206, 336, 1], ['Sandton', 276, 362, 1], ['Randburg', 210, 398, 1], ['Edenvale', 332, 410, 1],
    ['Johannesburg', 268, 452, 1], ['Roodepoort', 120, 402, 1],
    ['Krugersdorp', 58, 440, 0], ['Hartbeespoort', 88, 140, 0], ['Cullinan', 470, 96, 0], ['Springs', 500, 446, 0], ['Soweto', 196, 506, 0]
  ];
  const near = {
    'Bryanston': 'Sandton', 'Sunninghill': 'Sandton', 'Rosebank': 'Sandton', 'Lonehill': 'Fourways', 'Dainfern': 'Fourways', 'Olivedale': 'Randburg',
    'Northcliff': 'Randburg', 'Waterkloof': 'Brooklyn', 'Menlyn': 'Brooklyn', 'Hatfield': 'Brooklyn', 'Irene': 'Centurion', 'Midstream': 'Centurion',
    'Midrand': null, 'Bedfordview': 'Edenvale', 'Benoni': 'Kempton Park', 'Parktown': 'Johannesburg', 'Melville': 'Johannesburg', 'Constantia Kloof': 'Roodepoort'
  };
  const out = ['Krugersdorp', 'Hartbeespoort', 'Cullinan', 'Springs', 'Soweto', 'Vereeniging', 'Rustenburg', 'Bronkhorstspruit', 'Magaliesburg'];
  const g = $('#mapPins'), NS = 'http://www.w3.org/2000/svg';
  pins.forEach(([n, x, y, inA]) => {
    const p = document.createElementNS(NS, 'g'); p.setAttribute('class', 'pin' + (inA ? '' : ' out')); p.dataset.n = n;
    p.innerHTML = `<circle cx="${x}" cy="${y}" r="5"/><text x="${x + 10}" y="${y + 4.5}">${n}</text>`;
    g.appendChild(p);
  });
  const all = [...pins.map(p => p[0]), ...Object.keys(near), 'Vereeniging', 'Rustenburg', 'Bronkhorstspruit', 'Magaliesburg'].sort();
  $('#suburbs').innerHTML = [...new Set(all)].map(s => `<option value="${s}">`).join('');
  $('#suburbForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#suburb').value.trim(), o = $('#suburbOut');
    g.querySelectorAll('.pin').forEach(p => p.classList.remove('hit'));
    if (!v) { o.textContent = ''; return; }
    const name = all.find(s => s.toLowerCase() === v.toLowerCase());
    if (!name) { o.className = 'suburb-out'; o.textContent = 'We don’t know that one yet. Send us a quote request and we’ll tell you.'; return; }
    if (out.includes(name)) { o.className = 'suburb-out no'; o.textContent = `${name} is just outside our 40 km. Ask us anyway, we sometimes make exceptions for bigger builds.`; return; }
    o.className = 'suburb-out yes'; o.textContent = `Yes, we build in ${name}. A site manager can be there within the day.`;
    const target = name in near ? near[name] : name;
    const pin = target && g.querySelector(`[data-n="${target}"]`);
    if (pin) pin.classList.add('hit');
  });
})();
