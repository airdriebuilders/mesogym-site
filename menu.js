/* Back closes the top open overlay (menu, Gymbot or cookie banner) before leaving the page. */
(function () {
  'use strict';
  if (window.MesoOverlayHistory) return;
  var docId = Date.now().toString(36) + Math.random().toString(36).slice(2);
  var closers = {}, desired = [];
  var traveling = false, scheduled = false, leaving = false, pendingNav = null, fragmentTarget = null;

  function marker() {
    var s = history.state;
    return s && typeof s === 'object' && s.mgOverlay ? s.mgOverlay : null;
  }
  function actual() {
    var m = marker();
    return m && m.doc === docId && Array.isArray(m.stack) ? m.stack.slice() : [];
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    Promise.resolve().then(function () { scheduled = false; sync(); });
  }
  function traverse(n) {
    traveling = true;
    if (n === 1) history.back();
    else history.go(-n);
  }
  function push(name) {
    var old = history.state, st = {};
    if (old && typeof old === 'object' && !Array.isArray(old)) {
      Object.keys(old).forEach(function (k) { st[k] = old[k]; });
    }
    var stack = actual();
    stack.push(name);
    st.mgOverlay = { doc: docId, stack: stack };
    history.pushState(st, '', location.href);
  }
  function closeDesired(name) {
    var i = desired.indexOf(name);
    if (i >= 0) desired.splice(i, 1);
    if (closers[name]) closers[name]();
  }
  function sync() {
    if (traveling) return;
    var m = marker();
    if (m && m.doc !== docId && Array.isArray(m.stack) && m.stack.length) {
      // A reload or a return to an earlier page can land on an old overlay entry.
      traverse(m.stack.length);
      return;
    }
    var cur = actual();
    var target = pendingNav ? [] : desired;
    var common = 0;
    while (common < cur.length && common < target.length && cur[common] === target[common]) common++;
    if (cur.length > common) {
      traverse(cur.length - common);
      return;
    }
    if (pendingNav) {
      var nav = pendingNav;
      pendingNav = null;
      nav();
      return;
    }
    if (leaving) return;
    try {
      for (var i = common; i < desired.length; i++) push(desired[i]);
    } catch (e) {
      /* The overlay still opens and closes if the browser restricts history. */
    }
  }

  function set(name, open, closeFn) {
    if (closeFn) closers[name] = closeFn;
    var i = desired.indexOf(name);
    if (open) {
      if (i >= 0) return;
      desired.push(name);
    } else {
      if (i < 0) return;
      desired.splice(i, 1);
    }
    schedule();
  }

  window.addEventListener('popstate', function () {
    if (traveling) {
      traveling = false;
      sync();
      return;
    }
    // Following an in-page anchor fires popstate too; keep the remaining cookie banner open.
    if (fragmentTarget && location.href === fragmentTarget) {
      fragmentTarget = null;
      schedule();
      return;
    }
    var m = marker();
    if (m && m.doc !== docId) { schedule(); return; }
    var cur = actual();
    var isPrefix = cur.length <= desired.length;
    for (var i = 0; isPrefix && i < cur.length; i++) {
      if (cur[i] !== desired[i]) isPrefix = false;
    }
    if (isPrefix) {
      var removed = desired.slice(cur.length);
      desired = desired.slice(0, cur.length);
      removed.reverse().forEach(function (name) {
        if (closers[name]) closers[name]();
      });
      return;
    }
    // Forward onto an overlay that is already closed: drop that inert entry.
    schedule();
  });

  function deferNavigation(run, keepCookie) {
    pendingNav = run;
    desired.slice().reverse().forEach(function (name) {
      if (!(keepCookie && name === 'cookie')) closeDesired(name);
    });
    schedule();
  }
  function busy() {
    return !!(desired.length || traveling || marker() || pendingNav);
  }

  // Following a link removes the overlay entries first, so Back returns to the previous page itself.
  window.addEventListener('click', function (e) {
    if (!busy() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var raw = a.getAttribute('href');
    if (raw === null || a.hasAttribute('download')) return;
    var baseTarget = document.querySelector('base[target]');
    var target = a.getAttribute('target') || (baseTarget ? baseTarget.getAttribute('target') : '');
    if (target && target.toLowerCase() !== '_self') return;
    var url;
    try { url = new URL(a.getAttribute('href'), document.baseURI); } catch (err) { return; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

    e.preventDefault();
    if (pendingNav) return;
    var samePage = url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
    var fragment = samePage && url.href.indexOf('#') !== -1;
    deferNavigation(function () {
      if (fragment) {
        if (location.href !== url.href) {
          fragmentTarget = url.href;
          location.assign(url.href);
        } else {
          var id = url.hash.slice(1);
          try { id = decodeURIComponent(id); } catch (err) {}
          var dest = id ? document.getElementById(id) : null;
          if (dest) dest.scrollIntoView();
        }
        schedule();
      } else {
        leaving = true;
        location.assign(url.href);
      }
    }, fragment);
  });

  window.addEventListener('submit', function (e) {
    if (!busy() || e.defaultPrevented) return;
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    var submitter = e.submitter;
    var target = (submitter && submitter.getAttribute('formtarget')) || form.getAttribute('target') || '';
    if (target && target.toLowerCase() !== '_self') return;
    var action = (submitter && submitter.getAttribute('formaction')) || form.getAttribute('action') || location.href;
    var url;
    try { url = new URL(action, document.baseURI); } catch (err) { return; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    var method = ((submitter && submitter.getAttribute('formmethod')) || form.getAttribute('method') || 'get').toLowerCase();
    if (method !== 'get' && method !== 'post') return;

    e.preventDefault();
    if (pendingNav) return;
    // Carry the clicked submit button's value into the deferred submission.
    if (submitter && submitter.name && !submitter.disabled) {
      var extra = document.createElement('input');
      extra.type = 'hidden';
      extra.name = submitter.name;
      extra.value = submitter.value;
      form.appendChild(extra);
    }
    if (submitter) {
      if (submitter.hasAttribute('formaction')) form.setAttribute('action', url.href);
      if (submitter.hasAttribute('formmethod')) form.setAttribute('method', method);
      if (submitter.hasAttribute('formenctype')) form.setAttribute('enctype', submitter.getAttribute('formenctype'));
    }
    deferNavigation(function () {
      leaving = true;
      HTMLFormElement.prototype.submit.call(form);
    }, false);
  });

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      leaving = false;
      var cur = actual();
      if (desired.length || marker()) schedule();
      else desired = cur;
    }
  });

  window.MesoOverlayHistory = { set: set };
  schedule();
})();

(function(){var b=document.querySelector('.menu-btn'),m=document.getElementById('site-menu');if(!b||!m)return;
function set(o){o=!!o;b.setAttribute('aria-expanded',o);if(window.MesoOverlayHistory)window.MesoOverlayHistory.set('menu',o,function(){set(false);b.focus({preventScroll:true});});b.setAttribute('aria-label',o?'Close menu':'Open menu');m.hidden=!o;if(o){var a=m.querySelector('a[aria-current]')||m.querySelector('.menu-label');a&&a.focus({preventScroll:false});}}
m.querySelectorAll('.menu-label').forEach(function(t){var l=document.getElementById(t.getAttribute('aria-controls'));if(!l)return;function x(v){t.setAttribute('aria-expanded',v);l.hidden=!v;}if(l.querySelector('a[aria-current]'))x(true);t._x=x;t.addEventListener('click',function(){var o=l.hidden;if(o)m.querySelectorAll('.menu-label').forEach(function(u){if(u!==t&&u._x)u._x(false);});x(o)});});
b.addEventListener('click',function(){set(m.hidden)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){set(false);b.focus();}});
document.addEventListener('click',function(e){if(!m.hidden&&!m.contains(e.target)&&!b.contains(e.target))set(false);});})();
(function(){var r=document.documentElement,h=0;function c(){return Math.max(window.innerHeight||0,r.clientHeight||0,(screen&&screen.height)||0)}
function s(f){var n=c();if(f||n>h){h=n;r.style.setProperty('--bgh',h+'px');}}
s(true);window.addEventListener('resize',function(){s(false)});
window.addEventListener('orientationchange',function(){setTimeout(function(){h=0;s(true)},300)});})();

/* Subscribe links carry the chosen currency to app.mesogym.com/subscribe. */
(function(){try{var c=localStorage.getItem("mesogym-currency")||localStorage.getItem("mesolab-currency");if(/^(GBP|USD|CAD|AUD|NZD)$/.test(c||""))document.querySelectorAll("[data-sub-link]").forEach(function(a){var pl=a.getAttribute("data-plan");a.href="https://app.mesogym.com/subscribe?cur="+c+(pl?"&plan="+pl:"")})}catch(e){}})();

/* Nov 26 2026: when a page comes back from the back/forward cache, drop any focus left on the tapped link or button. */
window.addEventListener('pageshow', function (e) { if (e.persisted && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); });

/* Gymbot website widget (dev preview). Loads CSS/JS after the page menu is ready. */
(function(){
  if (window.__mesogymGymbotLoading) return;
  window.__mesogymGymbotLoading = true;
  var l=document.createElement('link');
  l.rel='stylesheet';
  l.href='/gymbot.css?v=4';
  document.head.appendChild(l);
  var s=document.createElement('script');
  s.src='/gymbot.js?v=16';
  s.defer=true;
  document.head.appendChild(s);
})();

/* Back to top button on long pages (dev preview). */
(function(){if(window.__mgTopLoading)return;window.__mgTopLoading=true;var s=document.createElement('script');s.src='/totop.js?v=4';s.defer=true;document.head.appendChild(s);})();

/* Store links config (App Store link). */
(function(){if(window.__mgAppLinks)return;window.__mgAppLinks=true;var s=document.createElement('script');s.src='/app-links.js?v=1';s.defer=true;document.head.appendChild(s);})();

/* Compact footer: plain headings on tablet and desktop, accordion on mobile.
   Move the existing nodes so every heading and link exists only once. */
(function () {
  var groups = Array.prototype.slice.call(document.querySelectorAll('body > footer details.footer-col')).map(function (d) {
    var div = document.createElement('div');
    div.className = d.className;
    return { details: d, div: div, summary: d.querySelector('summary'), heading: d.querySelector('summary h2'), list: d.querySelector('ul') };
  });
  if (!groups.length || !window.matchMedia) return;
  var mq = window.matchMedia('(min-width: 700px)');

  function sync() {
    groups.forEach(function (g) {
      var d = g.details;
      var current = d.isConnected ? d : g.div;
      var focused = current.contains(document.activeElement) ? document.activeElement : null;
      if (mq.matches) {
        d.open = true;
        if (current !== g.div) {
          g.div.appendChild(g.heading);
          g.div.appendChild(g.list);
          current.replaceWith(g.div);
        }
      } else if (current !== d) {
        g.summary.appendChild(g.heading);
        d.appendChild(g.summary);
        d.appendChild(g.list);
        d.open = false;
        current.replaceWith(d);
      }
      if (focused && focused.isConnected && document.activeElement !== focused) {
        var target = focused === g.summary ? null : focused;
        if (target) target.focus({ preventScroll: true });
      }
    });
  }

  groups.forEach(function (g) {
    // Protect the native control in case a toggle occurs during a breakpoint change.
    g.summary.addEventListener('click', function (e) {
      if (mq.matches) e.preventDefault();
    });
    g.details.addEventListener('toggle', function () {
      if (mq.matches && g.details.isConnected) sync();
    });
  });
  sync();
  if (mq.addEventListener) mq.addEventListener('change', sync);
  else if (mq.addListener) mq.addListener(sync);
  window.addEventListener('pageshow', sync);
})();
