/* Meso Gym screenshot flip carousel. Keeps the original look (big front image, smaller
   tilted image behind). Works with 2 or more images: the front image, the next one tilted
   behind it, the rest waiting. Tap, click, swipe, arrow keys or the dots move to the next
   one. No autoplay. Without JavaScript the static twin shows exactly as before. */
(function () {
  var PAIRS = [['lp-hero-media', 'lp-phone-front', 'lp-phone-back'], ['lp-pair', 'lp-phone-front', 'lp-phone-sm']];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function box(el) { return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth }; }
  function tf(el) { var t = getComputedStyle(el).transform; return t && t !== 'none' ? t : ''; }
  function op(el) { return getComputedStyle(el).opacity; }
  function eager(f) { var im = f.querySelector('img'); if (im && im.loading === 'lazy') im.loading = 'eager'; }
  function setup(c, backCls, frontCls) {
    var figs = Array.prototype.filter.call(c.children, function (k) { return k.tagName === 'FIGURE' && k.querySelector('img') && !k.classList.contains('lp-desk-only') && !k.classList.contains('lp-mob-only'); });
    var n = figs.length;
    if (n < 2) return;
    // Order: the front image, the original tilted-back image, then any extra images (hidden until reached).
    var shown = figs.filter(function (f) { return !f.classList.contains('mgf-off'); });
    var back0 = shown.filter(function (f) { return f.classList.contains(backCls); })[0];
    var front0 = shown.filter(function (f) { return f !== back0; })[0] || figs[0];
    figs = [front0].concat(back0 ? [back0] : [], figs.filter(function (f) { return f !== front0 && f !== back0; }));
    var idx = 0;
    var busy = false;
    c.classList.add('mgf');
    c.tabIndex = 0;
    c.setAttribute('role', 'group');
    c.setAttribute('aria-roledescription', 'carousel');
    c.setAttribute('aria-label', n + ' app screenshots. Tap, swipe, use the dots or press Enter to bring the next one to the front.');
    var dots = document.createElement('div');
    dots.className = 'mgf-dots';
    var btns = figs.map(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var alt = (f.querySelector('img').getAttribute('alt') || '').trim();
      b.setAttribute('aria-label', 'Show screenshot ' + (i + 1) + ' of ' + n + ' in front' + (alt ? ': ' + alt : ''));
      b.addEventListener('click', function (e) { e.stopPropagation(); go(i); });
      dots.appendChild(b);
      return b;
    });
    c.appendChild(dots);
    figs.forEach(function (f, i) {
      if (getComputedStyle(f).position === 'static') f.style.position = 'relative';
      var z = document.createElement('button');
      z.type = 'button'; z.className = 'mgf-zoom'; z.setAttribute('aria-label', 'View full screen');
      z.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
      z.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); openLb(figs, figs.indexOf(f), z); });
      f.appendChild(z);
    });
    function roles(front) {
      var back = (front + 1) % n;
      figs.forEach(function (f, i) {
        var isF = i === front, isB = i === back;
        f.classList.toggle(backCls, isB);
        if (frontCls) f.classList.toggle(frontCls, isF);
        f.classList.toggle('mgf-off', !isF && !isB);
        f.setAttribute('aria-hidden', isF ? 'false' : 'true');
        btns[i].classList.toggle('on', isF);
        btns[i].setAttribute('aria-current', isF ? 'true' : 'false');
      });
    }
    roles(idx);
    function go(to) {
      to = ((to % n) + n) % n;
      if (busy || to === idx) return;
      busy = true;
      var before = figs.map(function (f) { var vis = !f.classList.contains('mgf-off'); return vis ? { b: box(f), t: tf(f), o: op(f) } : null; });
      idx = to;
      roles(idx);
      figs.forEach(function (f) { if (!f.classList.contains('mgf-off')) eager(f); });
      if (reduce || !figs[0].animate) { busy = false; return; }
      var anims = [];
      figs.forEach(function (f, i) {
        if (f.classList.contains('mgf-off')) return;
        var a = before[i], nt = tf(f), no = op(f), kf;
        if (a) {
          var nb = box(f), k = a.b.w / (nb.w || 1);
          kf = [{ transform: 'translate(' + (a.b.x - nb.x) + 'px,' + (a.b.y - nb.y) + 'px) ' + a.t + ' scale(' + k + ')', opacity: a.o }, { transform: nt || 'none', opacity: no }];
        } else {
          kf = [{ transform: (nt || '') + ' scale(.85)', opacity: 0 }, { transform: nt || 'none', opacity: no }];
        }
        anims.push(f.animate(kf, { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' }));
      });
      var left = anims.length;
      if (!left) { busy = false; return; }
      anims.forEach(function (an) { an.onfinish = an.oncancel = function () { if (--left === 0) busy = false; }; });
    }
    var sx = null, sy = 0, swiped = false;
    c.addEventListener('pointerdown', function (e) { if (e.target.closest('.mgf-dots') || e.target.closest('.mgf-zoom')) { sx = null; return; } sx = e.clientX; sy = e.clientY; swiped = false; });
    c.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; go(dx < 0 ? idx + 1 : idx - 1); }
    });
    c.addEventListener('click', function (e) {
      if (swiped) { swiped = false; return; }
      if (e.target.closest('a') || e.target.closest('.mgf-dots') || e.target.closest('.mgf-zoom')) return;
      go(idx + 1);
    });
    c.addEventListener('keydown', function (e) {
      if (e.target !== c) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    });
    // Load the next images along with the front one so the first flip is instant.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { figs.forEach(eager); io.disconnect(); } }, { rootMargin: '300px 0px' });
      io.observe(c);
    }
  }

  /* Full-screen viewer for a carousel's images. Opened from the expand button on the front image. */
  var lb = null;
  function openLb(figs, start, opener) {
    var n = figs.length, i = start, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var srcs = figs.map(function (f) { var im = f.querySelector('img'); return { src: im.getAttribute('src'), alt: im.getAttribute('alt') || '' }; });
    var root = document.createElement('div');
    root.className = 'mg-lb' + (reduce ? ' mg-lb-still' : '');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'App screenshots, full screen');
    root.innerHTML = '<button type="button" class="mg-lb-x" aria-label="Close full screen"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="mg-lb-stage"><img class="mg-lb-img" alt="" decoding="async"></div>' +
      '<p class="mg-lb-count" aria-live="polite"></p><div class="mg-lb-dots"></div>';
    var img = root.querySelector('.mg-lb-img'), count = root.querySelector('.mg-lb-count'), dw = root.querySelector('.mg-lb-dots'), x = root.querySelector('.mg-lb-x');
    var ds = srcs.map(function (s, k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show screenshot ' + (k + 1) + ' of ' + n); b.addEventListener('click', function () { show(k, 0); }); dw.appendChild(b); return b; });
    if (n < 2) { dw.hidden = true; }
    function show(k, dir) {
      i = ((k % n) + n) % n;
      img.src = srcs[i].src; img.alt = srcs[i].alt;
      count.textContent = (i + 1) + ' / ' + n;
      ds.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      if (!reduce && dir && img.animate) img.animate([{ transform: 'translateX(' + (dir * 40) + 'px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }
    var html = document.documentElement, prevOv = html.style.overflow, prevBodyOv = document.body.style.overflow;
    function close() {
      document.removeEventListener('keydown', onKey, true);
      html.style.overflow = prevOv; document.body.style.overflow = prevBodyOv;
      document.body.classList.remove('mg-lb-open');
      root.remove(); lb = null;
      if (opener && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, -1); }
      else if (e.key === 'Tab') {
        var f = Array.prototype.slice.call(root.querySelectorAll('button:not([hidden])')).filter(function (b) { return b.offsetParent !== null; });
        if (!f.length) return;
        var a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (a === first || !root.contains(a))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (a === last || !root.contains(a))) { e.preventDefault(); first.focus(); }
      }
    }
    x.addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root || e.target.classList.contains('mg-lb-stage')) close(); });
    var sx = null, sy = 0;
    root.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) { sx = null; return; } sx = e.clientX; sy = e.clientY; });
    root.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? i + 1 : i - 1, dx < 0 ? 1 : -1);
      else if (dy > 70 && dy > Math.abs(dx)) close();
    });
    root.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    html.style.overflow = 'hidden'; document.body.style.overflow = 'hidden';
    document.body.classList.add('mg-lb-open');
    document.body.appendChild(root);
    document.addEventListener('keydown', onKey, true);
    show(i, 0);
    lb = root;
    x.focus();
  }
  function init() {
    PAIRS.forEach(function (p) {
      document.querySelectorAll('.' + p[0]).forEach(function (c) { setup(c, p[2], p[1]); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
