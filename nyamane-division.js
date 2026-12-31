(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = document.body.dataset.wa || '0000000000';
  const wa = t => '#'; // ${WA}?text=${encodeURIComponent(t)}`;
  const R = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ]/g, ',');

  /* videos only while on screen */

  /* ── TYRES ───────────────────────────────────────── */
  const tsize = $('#tsize');
  let sizeText = '';
  if (tsize) {
    const segs = $$('.tyre-svg .seg'), items = $$('.size-out div');
    const parse = v => {
      const m = v.replace(/\s+/g, '').toUpperCase().match(/^(\d{3})\/(\d{2})Z?R(\d{2})$/);
      return m ? { w: +m[1], p: +m[2], r: +m[3] } : null;
    };
    const update = () => {
      const s = parse(tsize.value);
      if (!s) {
        $('#sNote').textContent = tsize.value.trim() ? 'Type it like this: 205/65R16' : '';
        sizeText = ''; syncSize(); return;
      }
      const side = s.w * s.p / 100, dia = s.r * 25.4 + 2 * side;
      $('#oW').textContent = s.w + ' mm';
      $('#oP').textContent = Math.round(side) + ' mm';
      $('#oR').textContent = s.r + ' inch';
      $('#arcLabel').textContent = `${s.w}/${s.p}R${s.r}`;
      $('#sNote').textContent = `The whole tyre stands about ${Math.round(dia)} mm tall. Sidewall is ${s.p}% of the width.`;
      sizeText = `${s.w}/${s.p}R${s.r}`; syncSize();
    };
    tsize.addEventListener('input', update); queueMicrotask(update);   // after the builder below is set up
    let k = 0; const keys = ['w', 'p', 'r'];
    const glow = () => { const key = keys[k++ % 3]; segs.forEach(s => s.classList.toggle('on', s.dataset.k === key)); items.forEach(i => i.classList.toggle('hl', i.dataset.k === key)); };
    glow(); if (!reduce) setInterval(glow, 1600);
  }

  const groupsEl = $('#groups');
  const SERVICES = [
    ['Tyre service', 'Tyre fitting', 70, 'per tyre'],
    ['Tyre service', 'Balancing', 80],
    ['Tyre service', 'Fitting and balancing', 150],
    ['Tyre service', 'Tubeless repair', 50],
    ['Tyre service', 'Patch and balancing', null, '', 'Depends on patch size (R50 labour)'],
    ['Tyre service', 'Tyre rotation', 0],
    ['Suspension & brakes', 'Front shocks', 450, 'from'],
    ['Suspension & brakes', 'Rear shocks', 450, 'from'],
    ['Suspension & brakes', 'Brake pads (front)', 350, 'from'],
    ['Suspension & brakes', 'Brake pads (rear)', 450, 'from'],
    ['Suspension & brakes', 'Suspension check', 150],
    ['Car service', 'Oil change', 450],
    ['Car service', 'Minor service', 700, 'from']
  ].map(([g, n, p, u = '', note = ''], i) => ({ i, g, n, p, u, note }));
  const tyre = { on: false, cond: 'Second-hand', qty: 2, brand: '', unknown: false };
  function syncSize() { const f = $('#tyreSize'); if (f && sizeText && !f.dataset.touched) f.value = sizeText; if (groupsEl) sum(); }

  if (groupsEl) {
    const price = s => s.p === null ? '<span class="pr q">Quote</span>' : s.p === 0 ? '<span class="pr">Free</span>' : `<span class="pr">${s.u === 'from' ? 'from ' : ''}${R(s.p)}${s.u === 'per tyre' ? ' each' : ''}</span>`;
    const groups = [...new Set(SERVICES.map(s => s.g))];
    groupsEl.innerHTML =
      `<div class="bgroup"><h3>Tyres</h3>
        <label class="svc"><input type="checkbox" id="needTyres"><span class="nm"><b>I need tyres</b><small>New, second-hand, or compare both</small></span><span class="pr q">Quoted</span></label>
        <div class="tyre-req" id="tyreReq" hidden>
          <label class="wide">Condition<div class="seg3" id="cond">${['New', 'Second-hand', 'Compare both'].map(c => `<button type="button" aria-pressed="${c === 'Second-hand'}">${c}</button>`).join('')}</div></label>
          <label>How many<select id="tyreQty">${[1, 2, 3, 4, 5, 6].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <label>Tyre size<input id="tyreSize" placeholder="205/65R16" maxlength="10"></label>
          <label class="wide" style="flex-direction:row;align-items:center;gap:8px;color:var(--body)"><input type="checkbox" id="tyreUnknown" style="height:auto"> I don’t know my tyre size</label>
          <label class="wide">Preferred brand (optional)<input id="tyreBrand" maxlength="60"></label>
        </div></div>` +
      groups.map(g => `<div class="bgroup"><h3>${g}</h3>${SERVICES.filter(s => s.g === g).map(s => `
        <label class="svc"><input type="checkbox" data-i="${s.i}"><span class="nm"><b>${s.n}</b><small>${s.note || (s.u === 'per tyre' ? 'Per tyre' : s.u === 'from' ? 'Labour from' : 'Listed labour estimate')}</small></span>
        ${s.u === 'per tyre' ? `<select data-q="${s.i}" aria-label="Number of tyres" disabled>${[1, 2, 3, 4, 5, 6].map(n => `<option${n === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select>` : ''}${price(s)}</label>`).join('')}</div>`).join('') +
      `<div class="bgroup"><h3>Your car</h3><div class="veh"><label>Make and model<input id="veh" maxlength="120" placeholder="e.g. 2019 Toyota Hilux"></label><label>Notes (optional)<textarea id="notes" maxlength="500"></textarea></label></div></div>`;

    $('#needTyres').onchange = e => { tyre.on = e.target.checked; $('#tyreReq').hidden = !tyre.on; if (tyre.on) syncSize(); sum(); };
    $$('#cond button').forEach(b => b.onclick = () => { tyre.cond = b.textContent; $$('#cond button').forEach(x => x.setAttribute('aria-pressed', x === b)); sum(); });
    $('#tyreQty').onchange = e => { tyre.qty = +e.target.value; sum(); };
    $('#tyreSize').oninput = e => { e.target.dataset.touched = 1; sum(); };
    $('#tyreUnknown').onchange = e => { tyre.unknown = e.target.checked; $('#tyreSize').disabled = tyre.unknown; sum(); };
    $('#tyreBrand').oninput = sum;
    $$('input[data-i]').forEach(c => c.onchange = () => { const q = $(`select[data-q="${c.dataset.i}"]`); if (q) q.disabled = !c.checked; sum(); });
    $$('select[data-q]').forEach(s => s.onchange = sum);
    $('#veh').oninput = sum; $('#notes').oninput = sum;
    sum();
  }

  function sum() {
    if (!groupsEl) return;
    const chosen = $$('input[data-i]:checked').map(c => SERVICES[+c.dataset.i]);
    const lines = []; let total = 0, from = false, quote = 0;
    if (tyre.on) {
      const size = tyre.unknown ? 'size unknown' : ($('#tyreSize').value.trim() || 'size to confirm');
      lines.push([`${tyre.qty} × ${tyre.cond.toLowerCase()} tyre${tyre.qty > 1 ? 's' : ''} (${size})`, 'Quoted']);
    }
    chosen.forEach(s => {
      if (s.p === null) { quote++; lines.push([s.n, 'Quote']); return; }
      const q = s.u === 'per tyre' ? +$(`select[data-q="${s.i}"]`).value : 1;
      const v = s.p * q; total += v; if (s.u === 'from') from = true;
      lines.push([q > 1 ? `${s.n} × ${q}` : s.n, s.p === 0 ? 'Free' : (s.u === 'from' ? 'from ' : '') + R(v)]);
    });
    $('#sumList').innerHTML = lines.length ? lines.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('') : '<li class="none">Nothing picked yet.</li>';
    $('#sumTotal').textContent = (from ? 'from ' : '') + R(total);
    $('#sumLabel').textContent = quote ? `Labour estimate · ${quote} to quote` : 'Labour estimate';
    const send = $('#sendEst');
    send.setAttribute('aria-disabled', lines.length ? 'false' : 'true');
    const veh = $('#veh').value.trim(), notes = $('#notes').value.trim(), brand = $('#tyreBrand').value.trim();
    send.href = wa(['Hello Nyamane Tyres, please confirm my workshop estimate:', ...lines.map(([a, b]) => `• ${a}: ${b}`),
      `Labour estimate: ${(from ? 'from ' : '') + R(total)}`, brand && tyre.on ? `Preferred brand: ${brand}` : '', veh ? `Car: ${veh}` : '', notes ? `Notes: ${notes}` : ''].filter(Boolean).join('\n'));
  }

  /* ── PROTECT ─────────────────────────────────────── */
  const cards = $$('.pcard');
  if (cards.length) {
    const picked = new Set();
    const chosen = $('#chosen'), car = $('#pCar'), consent = $('#pConsent'), send = $('#pSend');
    const render = () => {
      chosen.innerHTML = picked.size ? [...picked].map(k => `<span>${k}</span>`).join('') : '<span class="none">Pick at least one kind of cover above.</span>';
      const ok = picked.size && consent.checked;
      send.setAttribute('aria-disabled', ok ? 'false' : 'true');
      const parts = cards.filter(c => picked.has(c.dataset.k)).map(c => `• ${c.dataset.k} (${c.dataset.p})`);
      send.href = wa(['Hello Nyamane, please refer me for these quotes:', ...parts, car.value.trim() ? `My car: ${car.value.trim()}` : '', 'I agree that you may share my details with these partners so they can quote me.'].filter(Boolean).join('\n'));
      send.textContent = picked.size ? `Send ${picked.size} request${picked.size > 1 ? 's' : ''} on WhatsApp` : 'Send on WhatsApp';
    };
    cards.forEach(c => $('.pick', c).addEventListener('click', () => {
      const k = c.dataset.k; picked.has(k) ? picked.delete(k) : picked.add(k);
      const on = picked.has(k); c.classList.toggle('on', on);
      const b = $('.pick', c); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Added ✓' : 'Add to my request';
      render();
    }));
    car.addEventListener('input', render); consent.addEventListener('change', render);
    render();
  }
})();
