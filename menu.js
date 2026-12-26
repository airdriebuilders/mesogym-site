(function(){var b=document.querySelector('.menu-btn'),m=document.getElementById('site-menu');if(!b||!m)return;
function set(o){b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu');m.hidden=!o;if(o){var a=m.querySelector('a[aria-current]')||m.querySelector('.menu-label');a&&a.focus({preventScroll:false});}}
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
  s.src='/gymbot.js?v=9';
  s.defer=true;
  document.head.appendChild(s);
})();

/* Back to top button on long pages (dev preview). */
(function(){if(window.__mgTopLoading)return;window.__mgTopLoading=true;var s=document.createElement('script');s.src='/totop.js?v=3';s.defer=true;document.head.appendChild(s);})();

/* Store links config (App Store link). */
(function(){if(window.__mgAppLinks)return;window.__mgAppLinks=true;var s=document.createElement('script');s.src='/app-links.js?v=1';s.defer=true;document.head.appendChild(s);})();
