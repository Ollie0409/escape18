/* 18 Hulp: klein script op elke pagina. Gegenereerd door tools/hulp_html.py uit tools/hulp_app.js.
   1. Laat de balk zien als de uitleg op deze pagina over de datum is (datum van je eigen toestel).
   2. Meldt de service worker aan voor offline lezen, alleen op https. Bij de noodknop (--sw-uit) meldt het hem af
      en wist het de 18 Hulp-caches. Bewaart en verstuurt niets. */
(function () {
  'use strict';
  var AAN = __SW_AAN__;
  var balk = document.getElementById('verouderd');
  if (balk) {
    var d = new Date();
    var nu = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    if (nu > balk.getAttribute('data-geldig-tot')) balk.hidden = false;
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
