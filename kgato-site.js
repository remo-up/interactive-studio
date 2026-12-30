(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav turns solid after the hero */
  const nav = $('#nav'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.head, .blocks li, .card, .gantt, .proj, .promise-grid > *, .form').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

  /* ── application tracker ── */
  const APPS = {
    'KGT-26-0187': {
      title: 'Rezoning · Erf 1142, Brooklyn', now: 3,
      steps: [
        ['Pre-consultation with council', 'Council agreed in principle', '12 Jun'],
        ['Application lodged', 'Fees paid, reference CPD/0915/1142', '03 Jul'],
        ['Advertised for objections', '28 days · no objections received', '14 Aug'],
        ['Circulated to departments', 'Waiting on Roads and Stormwater · day 12 of about 30', 'now'],
        ['Council decision', 'Expected in January', ''],
        ['Conditions met, rights in force', 'Proclamation in the Provincial Gazette', '']
      ],
      note: ['LK', 'Lerato · yesterday, 16:40', 'Spoke to Roads and Stormwater. They want the traffic letter on their own form, so we sent it again this morning. Nothing needed from you.']
    },
    'KGT-26-0203': {
      title: 'Building plans · 18 Rigel Ave, Waterkloof', now: 5, approved: true,
      steps: [
        ['Measured the site', 'Survey and photos done', '02 Sep'],
        ['Plans drawn', 'You approved the final drawings', '19 Sep'],
        ['Submitted to council', 'Building control reference BP/26/4471', '23 Sep'],
        ['Council comments', 'Two notes from the fire officer, answered', '15 Oct'],
        ['Approved', 'Stamped plans are in your documents', '18 Nov']
      ],
      note: ['TM', 'Thabo · 18 Nov, 09:12', 'Approved! The stamped plans are on your link. Your builder can start once the site notice is up.']
    },
    'KGT-26-0219': {
      title: 'Subdivision · Erf 77, Lynnwood', now: 1,
      steps: [
        ['Site visit and survey', 'Land surveyor booked and done', '04 Nov'],
        ['Diagram and motivation', 'Drafting the motivation for council · due Fri', 'now'],
        ['Application lodged', '', ''],
        ['Advertised for objections', '28 days', ''],
        ['Council decision', '', ''],
        ['Transfer of the new erf', 'With your conveyancer', '']
      ],
      note: ['NM', 'Naledi · today, 08:05', 'We need the bond holder’s consent letter. Your bank has the request; we’ll chase them on Thursday if it hasn’t come.']
    }
  };
  const card = $('#card'), stepsEl = $('#steps');
  const stamp = document.createElement('span'); stamp.className = 'stamp'; stamp.textContent = 'APPROVED'; card.appendChild(stamp);
  function show(ref) {
    ref = ref.trim().toUpperCase().replace(/\s+/g, '');
    const a = APPS[ref];
    card.classList.add('swap');
    setTimeout(() => {
      card.classList.remove('approved');
      if (!a) {
        $('#cRef').textContent = ref || '—'; $('#cTitle').textContent = 'Not found';
        $('#cBadge').textContent = '—'; $('#cBadge').className = 'c-badge'; $('#cBar').style.width = '0';
        stepsEl.innerHTML = `<li class="miss" style="display:block"><b>We can’t find that reference.</b>Check the number on your WhatsApp from us, or call the studio.</li>`;
        $('#note').hidden = true;
      } else {
        const total = a.steps.length, done = a.approved ? total : a.now;
        $('#cRef').textContent = ref; $('#cTitle').textContent = a.title;
        $('#cBadge').textContent = a.approved ? 'Approved' : `Step ${a.now + 1} of ${total}`;
        $('#cBadge').className = 'c-badge' + (a.approved ? ' ok' : '');
        $('.c-bar').classList.toggle('ok', !!a.approved);
        $('#cBar').style.width = '0';
        requestAnimationFrame(() => requestAnimationFrame(() => { $('#cBar').style.width = (a.approved ? 100 : (done + .5) / total * 100) + '%'; }));
        stepsEl.innerHTML = a.steps.map(([t, s, d], i) => {
          const cls = a.approved || i < a.now ? 'done' : i === a.now ? 'now' : 'todo';
          return `<li class="${cls}"><span class="ic"></span><div><b>${t}</b>${s ? `<p>${s}</p>` : ''}</div><time>${d === 'now' ? 'Now' : d}</time></li>`;
        }).join('');
        const [av, who, txt] = a.note;
        const n = $('#note'); n.hidden = false; n.innerHTML = `<span class="av">${av}</span><div><small>${who}</small>${txt}</div>`;
        if (a.approved) setTimeout(() => card.classList.add('approved'), reduce ? 0 : 450);
      }
      card.classList.remove('swap');
    }, reduce ? 0 : 220);
  }
  $('#lookup').onsubmit = e => { e.preventDefault(); show($('#ref').value); };
  $$('.refs button').forEach(b => b.onclick = () => { $('#ref').value = b.dataset.ref; show(b.dataset.ref); });
  show('KGT-26-0187');

  /* ── how long will it take ── */
  // [label, weeks, kind] kind: us = our work, council = council, wait = public participation
  const PLANS = {
    rezone: [['First meeting and site visit', 1, 'us'], ['Motivation and drawings', 3, 'us'], ['Lodged and checked by council', 4, 'council'], ['Advertised · 28 days for objections', 5, 'wait'], ['Comments from departments', 8, 'council'], ['Council decision', 5, 'council']],
    sub: [['Site visit and survey', 2, 'us'], ['Diagram and motivation', 2, 'us'], ['Lodged and checked by council', 4, 'council'], ['Advertised · 28 days for objections', 5, 'wait'], ['Council decision', 6, 'council'], ['Surveyor General and transfer', 6, 'council']],
    plans: [['Measure the site', 1, 'us'], ['Design and drawings', 3, 'us'], ['Submitted to building control', 1, 'council'], ['Council assessment', 5, 'council'], ['Answer comments, approval', 2, 'council']],
    consent: [['First meeting and site visit', 1, 'us'], ['Motivation and site plan', 2, 'us'], ['Lodged and checked by council', 3, 'council'], ['Advertised · neighbours notified', 5, 'wait'], ['Council decision', 6, 'council']]
  };
  let kind = 'rezone', muni = 1;
  const gantt = $('#gantt');
  function draw() {
    const rows = PLANS[kind].map(([l, w, k]) => [l, k === 'us' ? w : Math.round(w * muni * 10) / 10, k]);
    const total = rows.reduce((s, r) => s + r[1], 0), max = Math.ceil(total / 4) * 4 + 2;
    let at = 0;
    if (!gantt.children.length || gantt.dataset.n != rows.length) {
      gantt.dataset.n = rows.length;
      gantt.innerHTML = rows.map(() => `<div class="g-row"><span></span><div class="g-track"><i class="g-bar"></i></div></div>`).join('') +
        `<div class="g-axis"><span></span><div class="g-ticks"></div></div><div class="g-key"><span><i></i>Our work</span><span><i class="k2"></i>Council</span><span><i class="k3"></i>Public participation</span></div>`;
    }
    $$('.g-row', gantt).forEach((row, i) => {
      const [l, w, k] = rows[i];
      $('span', row).textContent = l;
      const b = $('.g-bar', row);
      b.className = 'g-bar' + (k === 'council' ? ' council' : k === 'wait' ? ' wait' : '');
      b.style.left = at / max * 100 + '%'; b.style.width = w / max * 100 + '%';
      b.textContent = Math.round(w) + ' wk';
      at += w;
    });
    const step = max > 24 ? 4 : 2, ticks = [];
    for (let t = 0; t <= max; t += step) ticks.push(`<span style="left:${t / max * 100}%">${t}</span>`);
    $('.g-ticks', gantt).innerHTML = ticks.join('');
    $('#gWeeks').textContent = `${Math.round(total)} weeks`;
  }
  const radio = (el, attr, set) => $$('button', el).forEach(b => b.onclick = () => {
    $$('button', el).forEach(x => x.setAttribute('aria-checked', x === b)); set(b.dataset[attr]); draw();
  });
  radio($('#kind'), 'k', v => kind = v);
  radio($('#muni'), 'm', v => muni = +v);
  draw();

  /* ── start form ── */
  $('#form').onsubmit = e => {
    e.preventDefault();
    const f = e.target, need = ['addr', 'name', 'phone'].map(n => f.elements[n]);
    need.forEach(i => i.classList.toggle('bad', !i.value.trim()));
    const msg = $('#fMsg');
    if (need.some(i => !i.value.trim())) { msg.className = 'f-msg err'; msg.textContent = 'Please add the address, your name and a WhatsApp number.'; return; }
    msg.className = 'f-msg ok';
    msg.textContent = `Thanks, ${f.elements.name.value.trim().split(' ')[0]}. Your reference is KGT-26-0231. Demo only. No request was sent.`;
    f.querySelector('button').disabled = true;
  };
})();
