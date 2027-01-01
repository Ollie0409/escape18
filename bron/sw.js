/* De bron zonder internet: bewaart alleen de bestanden van deze pagina zelf. Gemaakt door tools/bron/bouw.py. Versie 261dbca081a9
   Eerst het net, dan pas de kopie: wie online is, ziet altijd de nieuwste versie. Vraagt nooit iets op bij een andere site. */
var NAAM = 'de-bron-261dbca081a9', STUKKEN = ["./", "icoon.svg", "de-bron.csv", "de-bron.json", "fonts/caprasimo-400.woff2", "fonts/schibsted-grotesk-400.woff2", "fonts/schibsted-grotesk-700.woff2"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAAM).then(function (c) { return c.addAll(STUKKEN); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ns) { return Promise.all(ns.filter(function (n) { return n.indexOf('de-bron-') === 0 && n !== NAAM; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf(new URL('./', location).pathname) !== 0) return;
  e.respondWith(new Promise(function (klaar, mis) {
    var af = false, uitKopie = function () { return caches.open(NAAM).then(function (c) { return c.match(e.request.mode !== 'navigate' ? e.request : './', { ignoreSearch: true }); }); };
    var t = setTimeout(function () { uitKopie().then(function (r) { if (r && !af) { af = true; klaar(r); } }); }, 2500);
    fetch(e.request).then(function (r) { clearTimeout(t); if (!af) { af = true; klaar(r); } }, function (fout) { clearTimeout(t); uitKopie().then(function (r) { if (af) return; af = true; if (r) klaar(r); else mis(fout); }); });
  }));
});
