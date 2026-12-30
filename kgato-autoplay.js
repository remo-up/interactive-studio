/* PLG always-play for background videos (shared by the PLG sites and the concept demos). v2, 24 Nov 2026
   - Background videos play whenever they are on screen, and pause off screen to save data.
   - If the phone refuses to start a video (iPhone Low Power Mode, Android data saver), the video is
     swapped for a moving picture made from the same clip (an <img> showing the .mp4, which iPhones
     play even in Low Power Mode). Where a browser can't show that, the still picture stays.
     Either way there is never a play button.
   - Recovers after the Back button, switching tabs or apps, and buffering hiccups.
   Left alone: videos with controls (films people choose to watch with sound).
   A page can control a video itself (data-manual, or a selector in window.AP_MANUAL)
   and call window.keepVideo(video, true|false); window.releaseVideo(video) stops managing one. */
(() => {
  const css = document.createElement('style');
  css.textContent = ['', '-panel', '-overlay-play-button', '-start-playback-button']
    .map(s => `video:not([controls])::-webkit-media-controls${s}`).join(',') + '{display:none!important;-webkit-appearance:none;opacity:0!important}'
    + 'img.ap-still{display:block;pointer-events:none}';
  document.head.append(css);

  const all = [...document.querySelectorAll('video:not([controls])')];
  all.forEach(v => {
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', '');
  });

  const wanted = new Set();   // videos that should be playing right now
  let io;

  // swap a blocked video for an <img> of the same clip, in exactly the same place and size
  function swap(v) {
    if (v.__apSwapped) return; v.__apSwapped = true;
    const src = v.currentSrc || v.getAttribute('src') || (v.querySelector('source') || {}).src;
    const cs = getComputedStyle(v), parent = v.parentElement;
    const img = document.createElement('img');
    img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async';
    img.className = (v.className ? v.className + ' ' : '') + 'ap-still';
    const s = img.style;
    // (opacity and transitions come from the class, so pages can still fade it in and out)
    ['position', 'zIndex', 'objectFit', 'objectPosition', 'transform', 'mixBlendMode', 'borderRadius', 'filter', 'aspectRatio', 'maxWidth']
      .forEach(p => { s[p] = cs[p]; });
    if (cs.position === 'absolute' || cs.position === 'fixed') {
      ['top', 'right', 'bottom', 'left'].forEach(p => { s[p] = cs[p]; });
    }
    const fillsW = parent && Math.abs(v.offsetWidth - parent.clientWidth) < 2;
    const fillsH = parent && Math.abs(v.offsetHeight - parent.clientHeight) < 2;
    s.width = fillsW ? '100%' : v.offsetWidth + 'px';
    s.height = cs.aspectRatio && cs.aspectRatio !== 'auto' ? 'auto' : fillsH ? '100%' : v.offsetHeight + 'px';
    if (!s.objectFit || s.objectFit === 'fill') s.objectFit = 'cover';
    let triedPoster = false;
    img.onerror = () => { if (!triedPoster && v.poster) { triedPoster = true; img.src = v.poster; } };
    img.src = src || v.poster;
    if (!src) triedPoster = true;
    v.after(img);
    v.style.display = 'none';
    wanted.delete(v); if (io) io.unobserve(v); v.pause();
  }

  function tryPlay(v) {
    if (v.__apSwapped || document.hidden || !wanted.has(v) || (!v.paused && !v.ended)) return;
    if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
    const p = v.play();
    if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') swap(v); });
  }
  const resume = () => wanted.forEach(tryPlay);

  window.keepVideo = (v, on = true) => {
    if (v.__apSwapped) return;
    if (on) { wanted.add(v); tryPlay(v); } else { wanted.delete(v); v.pause(); }
  };

  const manual = v => v.hasAttribute('data-manual') || (window.AP_MANUAL && v.matches(window.AP_MANUAL));
  io = new IntersectionObserver(es => es.forEach(e => window.keepVideo(e.target, e.isIntersecting)), { rootMargin: '150px 0px' });
  // hand a video back to the page (e.g. the visitor turned the sound on): stop managing it, don't pause it
  window.releaseVideo = v => { io.unobserve(v); wanted.delete(v); };
  all.filter(v => !manual(v)).forEach(v => io.observe(v));

  all.forEach(v => {
    ['pause', 'stalled', 'waiting', 'suspend', 'emptied'].forEach(ev => v.addEventListener(ev, () => setTimeout(() => tryPlay(v), 300)));
    v.addEventListener('ended', () => { v.currentTime = 0; tryPlay(v); });
  });

  ['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => addEventListener(ev, resume, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', resume);
  addEventListener('pageshow', resume);      // coming back with the Back button
  addEventListener('focus', resume);
  setInterval(resume, 2000);                 // safety net: restart anything that stopped on screen
})();
