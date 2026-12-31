const demoMedia={"bloom": "saltwhite-1.jpg", "infinity": "saltwhite-2.jpg", "lounge-double": "saltwhite-3.jpg", "lounge": "saltwhite-4.jpg", "pool-island": "saltwhite-5.jpg", "pool-table": "saltwhite-6.jpg", "pool-wide": "saltwhite-7.jpg", "sunset-lounge": "saltwhite-8.jpg", "village-bloom": "saltwhite-9.jpg", "wall-bloom": "saltwhite-10.jpg", "white-villa": "saltwhite-11.jpg", "window-bloom": "saltwhite-12.jpg"};
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu */
  const btn = $('#menuBtn'), menu = $('#menu');
  const setMenu = open => {
    btn.setAttribute('aria-expanded', open); menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  const top = $('#top'), intro = $('#intro'), arch = $('#arch'), word = $('#introWord'),
    script = $('#introScript'), hint = $('#introHint'), statement = $('#archStatement');
  const w1 = $('.w1'), w2 = $('.w2'), place = $('.intro-place');
  const arcSvg = $('.arc'), arcImg = $('.arc-photo img'), giant = $('#giant');
  const coast = $('#coast'), path = $('#coastPath'), stopsEl = $('#stops');
  const gal = $('#gallery'), track = $('#gTrack'), enq = $('#enquire');

  /* coastline stops */
  const stops = [
    ['Velddrif', '30 min', .07, ''], ['Columbine reserve', '6 min', .27, 'low'], ['Saltwhite', 'You are here', .43, 'home-stop'],
    ['Paternoster harbour', '4 min walk', .56, 'low'], ['Saldanha Bay', '25 min', .75, ''], ['Cape Town', '1 h 50', .93, 'low']
  ];
  const len = path.getTotalLength();
  path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
  stops.forEach(([n, t, f, c]) => {
    const p = path.getPointAtLength(f * len);
    const li = document.createElement('li');
    li.className = 'stop ' + c; li.dataset.f = f;
    li.style.left = (p.x / 1200 * 100) + '%'; li.style.top = (p.y / 260 * 100) + '%';
    li.innerHTML = `<i>${c === 'home-stop' ? '<svg><use href="#mark"/></svg>' : ''}</i><b>${n}</b><span>${t}</span>`;
    stopsEl.appendChild(li);
  });

  const list = document.createElement('ul');
  list.className = 'stop-list';
  list.innerHTML = stops.map(([n, t, , c]) => `<li class="${c}"><b>${n}</b><span>${t}</span></li>`).join('');
  $('.coastline').after(list);

  /* homes */
  const homes = [
    { name: 'The Cottage', em: 'two bedrooms', img: 'sunset-lounge', text: 'A single-storey home for weekends that turn into weeks. Open-plan living to a walled sea terrace, with a fireplace for the August storms.', beds: '2', size: '148 m²', plot: '320 m²', price: 'From R4.85m', left: '3 of 8 left' },
    { name: 'The House', em: 'three bedrooms', img: 'lounge', text: 'Two storeys around a sheltered courtyard. Bedrooms upstairs with the view, a kitchen that opens to the garden, and a studio over the garage.', beds: '3', size: '236 m²', plot: '480 m²', price: 'From R6.9m', left: '5 of 10 left' },
    { name: 'The Villa', em: 'four bedrooms', img: 'lounge-double', text: 'Our six largest stands, on the top of the slope. Double-volume living, a heated plunge pool and a guest suite with its own entrance.', beds: '4', size: '342 m²', plot: '720 m²', price: 'From R11.4m', left: '2 of 6 left' }
  ];
  const tabs = $('#tabs'), home = $('#home');
  homes.forEach((h, i) => {
    const b = document.createElement('button');
    b.className = 'tab'; b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = h.name;
    b.addEventListener('click', () => showHome(i));
    tabs.appendChild(b);
  });
  function showHome(i) {
    const h = homes[i];
    [...tabs.children].forEach((t, j) => t.setAttribute('aria-selected', i === j));
    home.innerHTML = `<div class="home-img"><img src="${demoMedia[h.img]}" alt="Inside ${h.name}"></div>
      <div class="home-text"><h3>${h.name.replace('The ', 'The ')}<br><em>${h.em}</em></h3><p>${h.text}</p>
      <dl class="home-spec"><div><dt>Bedrooms</dt><dd>${h.beds}</dd></div><div><dt>Size</dt><dd>${h.size}</dd></div><div><dt>Stand</dt><dd>${h.plot}</dd></div><div><dt>Price</dt><dd>${h.price}</dd></div></dl>
      <p class="left"><i></i>${h.left} in phase one</p></div>`;
  }
  showHome(1);
  homes.forEach(h => { const im = new Image(); im.src = `${demoMedia[h.img]}`; });

  /* weekends for viewings */
  const sel = $('#weekends'), d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  for (let i = 0; i < 4; i++) {
    const o = document.createElement('option');
    o.textContent = d.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' }) + ' or Sunday';
    sel.appendChild(o); d.setDate(d.getDate() + 7);
  }
  $('#enqForm').addEventListener('submit', e => {
    e.preventDefault();
    const ins = [...e.target.querySelectorAll('input')]; let ok = true;
    ins.forEach(i => { const bad = !i.value.trim(); i.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) return ins.find(i => i.classList.contains('bad')).focus();
    const n = ins[0].value.trim().split(' ')[0].replace(/[<>&"]/g, '');
    e.target.hidden = true;
    const done = $('#enqDone'); done.hidden = false;
    done.innerHTML = `Thank you, ${n}. <em>We’ll confirm your ${sel.value.split(' or')[0]} viewing within a day.</em>`;
  });

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* gallery height */
  let galSpan = 0;
  const sizeGallery = () => {
    galSpan = Math.max(0, track.scrollWidth - innerWidth);
    gal.style.height = (galSpan + innerHeight) + 'px';
  };

  const mobile = matchMedia('(max-width:640px)');
  function frame() {
    const W = innerWidth, H = innerHeight, y = scrollY;

    /* intro: the arch opens up into the estate */
    const ir = intro.getBoundingClientRect();
    const p = clamp(-ir.top / (intro.offsetHeight - H));
    const e = ease(clamp(p / .7));
    const aw0 = mobile.matches ? W * .62 : Math.min(W * .34, 460);
    const ah0 = mobile.matches ? H * .58 : Math.min(H * .66, 600);
    arch.style.setProperty('--aw', lerp(aw0, W, e) + 'px');
    arch.style.setProperty('--ah', lerp(ah0, H, e) + 'px');
    arch.style.setProperty('--ar', lerp(aw0 / 2, 0, e) + 'px');
    word.style.opacity = 1 - clamp(e * 1.5);
    word.style.transform = `translateY(${-e * 22}vh)`;
    w1.style.transform = `translateX(${-e * 18}vw) scaleY(1.18)`;
    w2.style.transform = `translateX(${e * 18}vw) scaleY(1.18)`;
    script.style.opacity = 1 - clamp(e * 2.2);
    hint.style.opacity = 1 - clamp(p * 12);
    place.style.opacity = 1 - clamp(e * 2.5);
    statement.style.opacity = clamp((p - .66) / .22);
    top.classList.toggle('light', y > intro.offsetHeight - 70);
    top.classList.toggle('ondark', enq.getBoundingClientRect().top < 60);

    /* arc and pool parallax */
    const rr = arcSvg.getBoundingClientRect();
    const rp = clamp(1 - (rr.top + rr.height) / (H + rr.height));
    arcSvg.style.transform = `rotate(${(rp - .5) * -10}deg)`;
    arcImg.style.transform = `translateY(${(rp - .5) * -14}%)`;

    /* giant word drifts */
    const gr = giant.parentElement.getBoundingClientRect();
    const gp = clamp(1 - (gr.top + gr.height) / (H + gr.height));
    giant.style.transform = `translate(${lerp(8, -62, gp)}%,-60%) scaleY(1.25)`;

    /* coastline draws itself */
    const cr = coast.getBoundingClientRect();
    const cp = clamp((H * .75 - cr.top) / (H * .2 + cr.height * .5));
    path.style.strokeDashoffset = len * (1 - cp);
    stopsEl.querySelectorAll('.stop').forEach(s => s.classList.toggle('on', cp >= +s.dataset.f));

    /* horizontal gallery */
    const gl = gal.getBoundingClientRect();
    const gpp = clamp(-gl.top / (gal.offsetHeight - H));
    track.style.transform = `translateX(${-gpp * galSpan}px)`;
  }
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeGallery(); frame(); });
  addEventListener('load', () => { sizeGallery(); frame(); });
  sizeGallery(); frame();

  /* play videos only while they are on screen */
})();
