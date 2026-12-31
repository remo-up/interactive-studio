(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ]/g, ',');
  const NS = 'http://www.w3.org/2000/svg';

  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.head, .weeks li, .app, .f-ctl, .f-out, .people figure, .quote, .form').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

  /* ── the month dial: today's real date and what's coming ── */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const Y = today.getFullYear(), M = today.getMonth(), D = today.getDate();
  const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
  const nDays = lastDay(Y, M);
  const MONTHLY = [[7, 'PAYE, UIF and SDL', 'Your EMP201, submitted for you'], [15, 'Your monthly report', 'Last month on one page'], [25, 'Payslips and VAT', 'Payroll run, VAT201 in your VAT months'], [0, 'Books closed', 'The month is done and filed']];
  const YEARLY = [[7, 31, '1st provisional tax', 'IRP6, six months into your year'], [1, 0, '2nd provisional tax', 'And your financial year-end'], [4, 31, 'EMP501 and COIDA', 'Annual payroll reconciliation and return of earnings'], [9, 31, 'EMP501 interim', 'Six-month payroll reconciliation']];
  const events = [];
  for (let k = 0; k < 3; k++) {
    const y = Y + Math.floor((M + k) / 12), m = (M + k) % 12;
    MONTHLY.forEach(([d, t, s]) => events.push({ at: new Date(y, m, d || lastDay(y, m)), t, s }));
  }
  [Y, Y + 1].forEach(y => YEARLY.forEach(([m, d, t, s]) => events.push({ at: new Date(y, m, d || lastDay(y, m)), t, s, yr: true })));
  const up = events.filter(e => e.at >= today).sort((a, b) => a.at - b.at);
  const soonYr = up.find(e => e.yr && (e.at - today) / 864e5 < 120);
  const list = up.filter(e => !e.yr).slice(0, soonYr ? 3 : 4);
  if (soonYr) list.push(soonYr);
  list.sort((a, b) => a.at - b.at);
  const inDays = d => { const n = Math.round((d - today) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `in ${n} days`; };
  $('#dMonth').textContent = today.toLocaleDateString('en-ZA', { month: 'long' });
  $('#next').innerHTML = list.map(e => `<li class="${(e.at - today) / 864e5 < 3 ? 'soon' : ''}${e.yr ? ' yr' : ''}"><span class="dt">${e.at.getDate()}<small>${e.at.toLocaleDateString('en-ZA', { month: 'short' })}</small></span><div><b>${e.t}</b><p>${e.s}</p></div><span class="in">${inDays(e.at)}</span></li>`).join('');

  const dial = $('#dial'), C = 150;
  const el = (tag, at, parent = dial) => { const n = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => n.setAttribute(k, v)); parent.appendChild(n); return n; };
  const ang = day => ((day - 1) / nDays) * 2 * Math.PI - Math.PI / 2;
  const pt = (day, r) => [C + r * Math.cos(ang(day)), C + r * Math.sin(ang(day))];
  // progress arc from day 1 to today
  const [ax, ay] = pt(1, 134), [bx, by] = pt(D, 134);
  const arc = el('path', { class: 'arc', d: `M${ax} ${ay} A134 134 0 ${(D - 1) / nDays > .5 ? 1 : 0} 1 ${bx} ${by}` });
  if (!reduce) { const L = arc.getTotalLength(); arc.style.strokeDasharray = L; arc.style.strokeDashoffset = L; arc.getBoundingClientRect(); arc.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1) .4s'; arc.style.strokeDashoffset = 0; }
  for (let d = 1; d <= nDays; d++) { const [x1, y1] = pt(d, 116), [x2, y2] = pt(d, 124); el('line', { class: 'tick' + (d <= D ? ' past' : ''), x1, y1, x2, y2 }); }
  [7, 15, 25, nDays].forEach(d => {
    const [x, y] = pt(d, 120); el('circle', { class: 'mark-d' + (d < D ? ' past' : ''), cx: x, cy: y, r: 6 });
    const [lx, ly] = pt(d, 98); const t = el('text', { class: 'lbl', x: lx, y: ly + 3.5 }); t.textContent = d;
  });
  const [hx, hy] = pt(D, 80);
  el('line', { class: 'hand', x1: C, y1: C, x2: hx, y2: hy });
  el('circle', { class: 'hub', cx: C, cy: C, r: 5 });
  const tt = el('text', { class: 'today', x: C, y: C + 58 }); tt.textContent = D;
  const ts = el('text', { class: 'today-s', x: C, y: C + 76 }); ts.textContent = 'Today';

  /* ── the client portal ── */
  const mon = (y, m) => new Date(y, m, 1).toLocaleDateString('en-ZA', { month: 'long' });
  $('#tasks').innerHTML = $('#tasks').innerHTML.replaceAll('{P}', mon(Y, M - 1)).replaceAll('{C}', mon(Y, M));
  const tasks = $$('#tasks li');
  const done = () => tasks.filter(t => t.classList.contains('done')).reduce((s, t) => s + +t.dataset.w, 0);
  const setRing = () => { const p = done(); $('#ring').style.setProperty('--p', p); $('#ringN').textContent = p + '%'; return p; };
  $('#appMonth').textContent = new Date(Y, M - 1, 1).toLocaleDateString('en-ZA', { month: 'long' }) + ' books';
  tasks.forEach(li => {
    const b = $('button', li); if (!b) return;
    b.onclick = () => {
      const what = b.dataset.act;
      li.classList.add('done'); b.remove();
      const small = $('small', li);
      small.textContent = what === 'Upload' ? 'Uploaded from your phone · just now' : what === 'Approve' ? 'Approved by you · we’ll submit it today' : 'No changes this month · noted';
      const p = setRing();
      if (p >= 100) { const m = $('#appMsg'); m.classList.add('yay'); m.textContent = 'All done for the month. Priya will send your report by the 15th.'; }
    };
  });
  setRing();

  /* ── fees ── */
  const st = { base: 2950, staff: 8, vat: true, meet: false };
  const staff = $('#staff');
  function fee() {
    const rows = [['Bookkeeping and monthly report', st.base]];
    if (st.staff) rows.push([`Payroll for ${st.staff} ${st.staff === 1 ? 'person' : 'people'}`, 350 + st.staff * 95]);
    if (st.vat) rows.push(['VAT returns', 650]);
    if (st.meet) rows.push(['Monthly meeting', 900]);
    rows.push(['Annual tax return', 0]);
    const total = rows.reduce((s, r) => s + r[1], 0);
    $('#fee').textContent = R(total);
    $('#incl').innerHTML = rows.map(([a, b]) => `<li><span>${a}</span><span>${b ? R(b) : 'Included'}</span></li>`).join('');
    $('#staffOut').textContent = st.staff;
    staff.style.setProperty('--p', st.staff / 60 * 100 + '%');
  }
  $$('#turn button').forEach(b => b.onclick = () => { $$('#turn button').forEach(x => x.setAttribute('aria-pressed', x === b)); st.base = +b.dataset.v; fee(); });
  staff.addEventListener('input', () => { st.staff = +staff.value; fee(); });
  [['#vat', 'vat'], ['#meet', 'meet']].forEach(([id, k]) => $(id).onclick = e => { st[k] = !st[k]; e.currentTarget.setAttribute('aria-checked', st[k]); fee(); });
  fee();

  /* ── switch form ── */
  $('#form').onsubmit = e => {
    e.preventDefault();
    const f = e.target, need = ['biz', 'name', 'phone', 'email'].map(n => f.elements[n]);
    const bad = i => !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim()));
    need.forEach(i => i.classList.toggle('bad', bad(i)));
    const msg = $('#fMsg');
    if (need.some(bad)) { msg.className = 'f-msg err'; msg.textContent = 'Please fill in every field, with a working email address.'; return; }
    msg.className = 'f-msg ok';
    msg.textContent = `Thanks, ${f.elements.name.value.trim().split(' ')[0]}. We’ll call you within one working day to find a time for the 20-minute chat.`;
    f.querySelector('button').disabled = true;
  };
})();
