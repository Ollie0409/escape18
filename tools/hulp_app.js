/* 18 Hulp: klein script op elke pagina. Gegenereerd door tools/hulp_html.py uit tools/hulp_app.js.
   1. Laat de balk zien als de uitleg op deze pagina over de datum is (datum van je eigen toestel).
   2. Meldt de service worker aan voor offline lezen, alleen op https. Bij de noodknop (--sw-uit) meldt het hem af
      en wist het de 18 Hulp-caches. Bewaart en verstuurt niets. */
(function () {
  'use strict';
  var s0 = document.currentScript;
  var AAN = __SW_AAN__;
  var balk = document.getElementById('verouderd');
  if (balk) {
    var d = new Date();
    var nu = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    if (nu > balk.getAttribute('data-geldig-tot')) balk.hidden = false;
  }
  /* Kwam je hier met een gemeente in het adres (#g=..., bijvoorbeeld een link van je mentor)? Dan nemen de links naar
     Gratis hulp die mee, één klik ver (bewust: zo blijft de gemeente niet in elk adres hangen). Een gemeente die alleen
     op dit toestel staat, komt nooit in een adres. Links naar andere sites krijgen niets mee. */
  var g = /(?:^#|&)g=([a-z0-9-]{1,60})(?:&|$)/.exec(location.hash || '');
  if (g && !document.getElementById('gm-vak')) {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      if (!/:|^\/\//.test(h) && /(^|\/)gratis-hulp\/(#buurt)?$/.test(h)) a.setAttribute('href', h.replace(/#buurt$/, '') + '#g=' + g[1]);
    });
  }
  /* Pagina Over: 'Wis alles van 18 Hulp op dit toestel'. */
  var wis = document.getElementById('wis-alles');
  if (wis) {
    wis.addEventListener('click', function () {
      [window.localStorage, window.sessionStorage].forEach(function (st) {
        try {
          for (var i = st.length - 1; i >= 0; i--) { var k = st.key(i); if (k && k.indexOf('18hulp-') === 0) st.removeItem(k); }
        } catch (e) { /* geen opslag */ }
      });
      try {
        if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf('18hulp-') === 0) caches.delete(k); }); });
        if (navigator.serviceWorker && s0 && s0.src) {
          var sc = new URL('./', s0.src).href;
          navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { if (r.scope === sc) r.unregister(); }); });
        }
      } catch (e) { /* oude browser */ }
      var st = document.getElementById('wis-status');
      st.textContent = '';
      setTimeout(function () { st.textContent = 'Alles van 18 Hulp is gewist van dit toestel. Je geschiedenis en downloads wis je zelf in je browser.'; }, 50);
    });
    document.getElementById('wis-vak').hidden = false;
  }
  var s = document.currentScript;
  var sw = navigator.serviceWorker;
  if (!sw || !s || !s.src || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  var scope = new URL('./', s.src).href;
  if (AAN) {
    window.addEventListener('load', function () {
      sw.register(new URL('sw.js', s.src).href, {scope: scope}).catch(function () {});
    });
    return;
  }
  sw.getRegistrations().then(function (rs) {
    rs.forEach(function (r) { if (r.scope === scope) r.unregister(); });
  }).catch(function () {});
  if (window.caches) {
    caches.keys().then(function (ks) {
      ks.forEach(function (k) { if (k.indexOf('18hulp-') === 0) caches.delete(k); });
    }).catch(function () {});
  }
})();
