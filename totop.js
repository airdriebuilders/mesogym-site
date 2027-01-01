/* Back to top button (dev preview). Shows on long pages after about one screen of scrolling.
   Sits directly above the Gymbot bubble, which already moves up above the cookie banner. */
(function () {
  if (window.__mgTop) return; window.__mgTop = true;
  var css = '.mg-top{position:fixed;z-index:179;right:calc(max(16px, env(safe-area-inset-right, 0px)) + 6px);' +
    'bottom:calc(var(--gymbot-bottom, 16px) + env(safe-area-inset-bottom, 0px) + 68px);width:44px;height:44px;padding:0;margin:0;' +
    'border:0;border-radius:50%;background:#18223c;color:#4fc3f7;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;' +
    'display:grid;place-items:center;opacity:0;visibility:hidden;transform:translateY(8px);' +
    'transition:opacity .2s,transform .2s,visibility 0s linear .2s;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.mg-top.show{opacity:1;visibility:visible;transform:none;transition:opacity .2s,transform .2s,visibility 0s}' +
    '.mg-top.mg-footer-hidden{visibility:hidden!important;pointer-events:none}' +
    '.mg-top:hover{background:#22305a}.mg-top:focus-visible{outline:2px solid #4fc3f7;outline-offset:3px}' +
    '.mg-top svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    'body.gymbot-open .mg-top,body.menu-open .mg-top{visibility:hidden!important;pointer-events:none}' +
    '.mg-top.mg-moved{right:auto;bottom:auto}.mg-top.mg-snap{transition:opacity .2s,transform .2s,left .18s ease-out,top .18s ease-out,visibility 0s}' +
    '.mg-top.mg-drag{transition:none;cursor:grabbing;box-shadow:0 10px 26px rgba(0,0,0,.6)}' +
    '.mg-top.show.idle{opacity:0;transform:translateY(8px);pointer-events:none}' +
    '@media (prefers-reduced-motion:reduce){.mg-top,.mg-top.show,.mg-top.mg-snap{transition:none}}' +
    '@media print{.mg-top{display:none}}';
  function init() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mg-top'; b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
    b.setAttribute('data-testid', 'back-to-top');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 14l6-6 6 6"/></svg>';
    b.tabIndex = -1; b.setAttribute('aria-hidden', 'true');
    document.body.appendChild(b);
    var shown = false, idleT = 0, hover = false;
    // Fade out ~2s after scrolling stops; stays while hovered or keyboard-focused.
    function idle() { if (hover || document.activeElement === b) { idleT = setTimeout(idle, 2000); return; } b.classList.add('idle'); }
    function wake() { b.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(idle, 2000); }
    b.addEventListener('mouseenter', function () { hover = true; if (shown) wake(); });
    b.addEventListener('mouseleave', function () { hover = false; if (shown) wake(); });
    b.addEventListener('focus', function () { if (shown) wake(); });
    b.addEventListener('blur', function () { if (shown) wake(); });
    function avoidSocial() {
      var footer = document.querySelector('body > footer') || document.querySelector('footer');
      var social = footer && footer.querySelector('.social');
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var active = false, fr, sr;
      if (social) {
        fr = footer.getBoundingClientRect();
        sr = social.getBoundingClientRect();
        active = fr.top < vh && fr.bottom > 0 && sr.width > 0;
      }
      if (dragging) return;
      b.classList.remove('mg-footer-hidden');
      if (pos) {
        if (active) {
          var left = sideLeft(pos.side);
          var top = clampTop(pos.y * vh, left);
          if (top + S > fr.top - 16) top = fr.top - S - 16;
          if (top < 8) b.classList.add('mg-footer-hidden');
          b.style.top = Math.max(8, top) + 'px';
        } else place();
        return;
      }
      b.style.removeProperty('bottom');
      if (!active) return;
      var base = parseFloat(getComputedStyle(b).bottom) || 84;
      var raised = Math.max(fr.height + 16, vh - fr.top + 16);
      if (raised > base) {
        if (vh - raised - S < 64) b.classList.add('mg-footer-hidden');
        else b.style.setProperty('bottom', raised + 'px');
      }
    }
    function update() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var long = document.documentElement.scrollHeight > vh * 2.5;
      var on = long && (window.scrollY || window.pageYOffset) > vh;
      if (on) { wake(); if (pos && !dragging) place(); }
      if (on !== shown) {
        shown = on; b.classList.toggle('show', on);
        b.tabIndex = on ? 0 : -1;
        if (on) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
      }
      avoidSocial();
    }
    var ticking = false;
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', update);
    var footerEl = document.querySelector('body > footer');
    if (footerEl) {
      footerEl.addEventListener('toggle', avoidSocial, true);
      if (window.ResizeObserver) new ResizeObserver(avoidSocial).observe(footerEl);
    }

    // Repositionable: press and drag (touch or mouse), snaps to the nearest side on release, remembered across pages.
    var KEY = 'mg_totop_pos', pos = null, M = 22, S = 44;
    try { pos = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!pos || (pos.side !== 'left' && pos.side !== 'right') || typeof pos.y !== 'number') pos = null; } catch (e) { pos = null; }
    function clampTop(top, left) {
      var vh = window.innerHeight, vw = document.documentElement.clientWidth;
      var lo = 72, hi = vh - S - 12;
      // keep clear of the Gymbot bubble (bottom right) and the cookie banner
      var gb = document.querySelector('.gymbot-bubble'), cc = document.querySelector('.mg-cc');
      [gb, cc].forEach(function (el) {
        if (!el || el.hidden) return; var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        if (el === cc && !document.body.classList.contains('mg-cc-open')) return;
        if (left < r.right + 8 && left + S > r.left - 8) hi = Math.min(hi, r.top - S - 10);
      });
      return Math.max(lo, Math.min(hi, top));
    }
    function sideLeft(side) { var vw = document.documentElement.clientWidth; return side === 'left' ? M : vw - M - S; }
    function place() {
      if (!pos) return;
      var left = sideLeft(pos.side);
      b.classList.add('mg-moved');
      b.style.left = left + 'px';
      b.style.top = clampTop(pos.y * window.innerHeight, left) + 'px';
    }
    var px = 0, py = 0, ox = 0, oy = 0, pid = null, dragging = false, suppress = false;
    b.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      var r = b.getBoundingClientRect(); pid = e.pointerId; px = e.clientX; py = e.clientY; ox = px - r.left; oy = py - r.top; dragging = false;
      try { b.setPointerCapture(pid); } catch (er) {}
    });
    b.addEventListener('pointermove', function (e) {
      if (pid !== e.pointerId) return;
      if (!dragging && Math.hypot(e.clientX - px, e.clientY - py) < 8) return;
      if (!dragging) { dragging = true; b.classList.add('mg-drag', 'mg-moved'); b.classList.remove('mg-snap'); }
      e.preventDefault(); wake();
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      b.style.left = Math.max(0, Math.min(vw - S, e.clientX - ox)) + 'px';
      b.style.top = Math.max(0, Math.min(vh - S, e.clientY - oy)) + 'px';
    });
    function end(e) {
      if (pid !== e.pointerId) return; pid = null;
      if (!dragging) return;
      dragging = false; suppress = true; setTimeout(function () { suppress = false; }, 400);
      var r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      var side = r.left + S / 2 < vw / 2 ? 'left' : 'right';
      var left = sideLeft(side), top = clampTop(r.top, left);
      pos = { side: side, y: top / window.innerHeight };
      try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (er) {}
      b.classList.remove('mg-drag'); b.classList.add('mg-snap');
      b.style.left = left + 'px'; b.style.top = top + 'px';
      wake();
    }
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('touchmove', function (e) { if (pid !== null) e.preventDefault(); }, { passive: false });
    b.addEventListener('click', function (e) { if (suppress) { e.preventDefault(); e.stopImmediatePropagation(); suppress = false; } }, true);
    window.addEventListener('resize', place);
    place();
    b.addEventListener('click', function () {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      // Move focus to the top of the content so keyboard users carry on from there.
      var t = document.getElementById('main') || document.querySelector('main') || document.querySelector('h1');
      if (t) {
        if (!t.hasAttribute('tabindex')) { t.setAttribute('tabindex', '-1'); t.addEventListener('blur', function f() { t.removeAttribute('tabindex'); t.removeEventListener('blur', f); }); }
        try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
      }
    });
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
