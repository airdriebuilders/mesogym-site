/* Meso Gym store links.
   Dec 17 2026: the iPhone app is live on the App Store, so IOS_LIVE is true. Any
   [data-ios-soon] element becomes a "Download on the App Store" link to IOS_URL. */
(function () {
  var MG = window.MG_APP = window.MG_APP || {};
  MG.IOS_LIVE = true;
  MG.IOS_ID = '6821985919';
  MG.IOS_URL = 'https://apps.apple.com/app/id' + MG.IOS_ID;
  MG.ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.mesolab.app';
  MG.WEB_URL = 'https://app.mesogym.com/';
  function run() {
    if (!MG.IOS_LIVE) return;
    document.querySelectorAll('[data-ios-soon]').forEach(function (el) {
      var a = document.createElement('a');
      a.className = el.className.replace(/\s*\blp-btn-soon\b|\s*\bios-soon\b/g, '');
      a.href = MG.IOS_URL; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('data-testid', 'store-apple');
      var svg = el.querySelector('svg');
      if (svg) a.appendChild(svg);
      a.appendChild(document.createTextNode(el.getAttribute('data-ios-live-text') || 'Download on the App Store'));
      el.parentNode.replaceChild(a, el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
