(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/\s| /g, ',');

  /* nav */
  const nav = $('#nav'), hero = $('.hero');
  const onScroll = () => nav.classList.toggle('solid', scrollY > hero.offsetHeight - 80);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* before / after */
  const cmp = $('#compare'), handle = $('#cHandle');
  let touched = false;
  const setX = p => {
    p = Math.min(100, Math.max(0, p));
    cmp.style.setProperty('--x', p + '%');
    handle.setAttribute('aria-valuenow', Math.round(p));
  };
  const fromEvent = e => { const r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  let drag = false;
  cmp.addEventListener('pointerdown', e => { drag = true; touched = true; cmp.setPointerCapture(e.pointerId); setX(fromEvent(e)); });
  cmp.addEventListener('pointermove', e => { if (drag) setX(fromEvent(e)); });
  ['pointerup', 'pointercancel'].forEach(t => cmp.addEventListener(t, () => drag = false));
  handle.addEventListener('keydown', e => {
    const cur = parseFloat(cmp.style.getPropertyValue('--x')) || 50;
    if (e.key === 'ArrowLeft') { setX(cur - 5); touched = true; e.preventDefault(); }
    if (e.key === 'ArrowRight') { setX(cur + 5); touched = true; e.preventDefault(); }
  });
  /* one gentle nudge the first time it comes into view, so people know it moves */
  if (!reduce) {
    const nio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; nio.disconnect();
      const keys = [[0, 50], [700, 30], [1500, 70], [2200, 50]], t0 = performance.now();
      const step = now => {
        if (touched) return;
        const t = now - t0; let i = keys.findIndex(k => k[0] > t);
        if (i === -1) return setX(50);
        const [ta, va] = keys[i - 1], [tb, vb] = keys[i], k = (t - ta) / (tb - ta);
        setX(va + (vb - va) * (0.5 - Math.cos(Math.PI * k) / 2));
        requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 400);
    }, { threshold: .55 });
    nio.observe(cmp);
  }

  /* savings calculator */
  const bill = $('#bill'), out = {
    bill: $('#billOut'), save: $('#save'), kw: $('#kw'), kwh: $('#kwh'), hrs: $('#hrs'), pay: $('#pay'), pack: $('#pack'), price: $('#price')
  };
  const packs = [
    { name: 'Backup', kw: 0, kwh: 5, inv: 5, price: 58900 },
    { name: 'Hybrid', kw: 6.6, kwh: 10, inv: 8, price: 164000 },
    { name: 'Whole home', kw: 11, kwh: 15, inv: 12, price: 268000 }
  ];
  const set = (el, v) => { if (el.textContent !== v) { el.textContent = v; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } };
  function calc() {
    const b = +bill.value;
    bill.style.setProperty('--p', ((b - 800) / 7200 * 100) + '%');
    const kwhMonth = b / 3.3;                          // about R3.30 a kWh in Gauteng
    let kw = Math.max(3.3, Math.round(kwhMonth / 135 / .55) * .55);  // 550 W panels, ~4.5 sun-hours
    kw = Math.min(kw, 13.2);
    const battery = kw <= 4.4 ? 5 : kw <= 8.8 ? 10 : 15;
    const inv = kw <= 4.4 ? 5 : kw <= 8.8 ? 8 : 12;
    const cost = kw * 11500 + battery * 8200 + ({ 5: 21000, 8: 32000, 12: 48000 })[inv] + 16000;
    const saving = b * Math.min(.88, .62 + kw / 60);
    const pick = inv === 5 ? packs[0] : inv === 8 ? packs[1] : packs[2];
    set(out.bill, R(b));
    set(out.save, R(Math.round(saving / 10) * 10));
    set(out.kw, kw.toFixed(1) + ' kW');
    set(out.kwh, battery + ' kWh');
    set(out.hrs, Math.round(battery * .9 / .45 / 2) * 2 + ' hours');
    set(out.pay, (cost / (saving * 12)).toFixed(1) + ' years');
    set(out.pack, pick.name);
    set(out.price, R(Math.round(cost / 1000) * 1000));
    $('#qBill').value = R(b);
    $('#calcCta').dataset.pack = pick.name;
  }
  bill.addEventListener('input', calc); calc();

  /* package buttons pre-select the form */
  document.querySelectorAll('[data-pack]').forEach(a => a.addEventListener('click', () => {
    const r = document.querySelector(`.q-pack input[value="${a.dataset.pack}"]`);
    if (r) r.checked = true;
  }));

  /* timeline draws in */
  const tl = $('.timeline');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { tl.classList.add('in'); o.disconnect(); } }, { threshold: .4 }).observe(tl);

  /* quote form */
  $('#qForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, ins = [...f.querySelectorAll('input[required]')];
    let ok = true;
    ins.forEach(i => { const bad = !i.value.trim(); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) return ins.find(i => i.classList.contains('bad')).focus();
    const n = ins[0].value.trim().split(' ')[0].replace(/[<>&"]/g, '');
    const sub = ins[2].value.trim().replace(/[<>&"]/g, '');
    f.innerHTML = `<div class="q-done"><svg class="sunok"><use href="#sun"/></svg><h3>Thanks, ${n}.</h3>
      <p>An installer will WhatsApp you within one working day to book your free roof check in ${sub}.</p></div>`;
  });

  /* videos only play on screen */
})();
