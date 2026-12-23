/* App rond je 18e: service worker. Gegenereerd door tools/app_html.py uit tools/hulp_sw.js. Niet met de hand aanpassen.
   Pagina's: eerst het netwerk (korte wachttijd), anders de opgeslagen versie. Overige eigen bestanden: eerst de cache.
   CSS en scripts hebben een versie in hun adres (?v=), zodat een nieuwe pagina nooit een oud bestand krijgt.
   Alleen eigen bestanden. Geen gegevens over de bezoeker. Noodknop: bouw met --sw-uit, dan wist deze worker
   alle 18 Hulp-caches en meldt hij zich af. Laat sw.js daarom altijd op de site staan. */
'use strict';
var VERSIE = 'c3f352ad8469';
var UIT = false;
var BESTANDEN = ["afzender/incassobureau/", "agenda.js?v=53083dc505", "app.css?v=53083dc505", "app.js?v=53083dc505", "apple-touch-icon.png", "begin.js?v=53083dc505", "brief/voorbeeld-incasso/", "brieven/", "delen.js?v=53083dc505", "fonts/Archivo-100_900-normal-0.woff2", "fonts/AtkinsonHyperlegible-400-normal-1.woff2", "fonts/AtkinsonHyperlegible-700-normal-2.woff2", "fonts/LICENSES.txt", "gemeente.js?v=53083dc505", "gratis-hulp/", "groei.js?v=53083dc505", "icoon-192.png", "icoon-512.png", "icoon-maskable-512.png", "icoon.svg", "ics.js?v=53083dc505", "ik.js?v=53083dc505", "ik/", "./", "kiezen.js?v=53083dc505", "kiezen/", "manifest.webmanifest", "route/echt-of-nep/", "route/echte-hulp/", "route/over/", "start/", "taak/aangifte/", "taak/aanmelden-ho/", "taak/aanmelden-mbo/", "taak/digid/", "taak/doorstromen-havo/", "taak/doorstromen-hbo/", "taak/eigen-risico/", "taak/fixus-check/", "taak/fixus/", "taak/huurtoeslag/", "taak/kiezen/", "taak/loonheffingskorting/", "taak/mijnoverheid/", "taak/minimumloon/", "taak/reisproduct-mbo/", "taak/reisproduct-stoppen/", "taak/stemmen-2027/", "taak/stemmen/", "taak/stufi-ho/", "taak/stufi-mbo/", "taak/tegemoetkoming/", "taak/wo-via-hbo/", "taak/zorgtoeslag/", "taak/zorgverzekering/", "taken.js?v=53083dc505", "tijdlijn.js?v=53083dc505", "ui.js?v=53083dc505", "zoek.js?v=53083dc505", "zoek/"];
var LETTERS = [];
var CACHE = 'app18-' + VERSIE;
var WACHT = 3000;

function eigen(url) {
  var u = new URL(url);
  if (u.origin !== self.location.origin) return false;
  var scope = new URL('./', self.location.href).pathname;
  var fonts = new URL('../assets/fonts/', self.location.href).pathname;
  return u.pathname.indexOf(scope) === 0 || u.pathname.indexOf(fonts) === 0;
}

/* Pagina's bewaren we zonder zoekdeel (?...), zodat links met extra codes geen extra kopieën maken. */
function paginaSleutel(url) {
  var u = new URL(url);
  return u.origin + u.pathname;
}

/* Een doorgestuurd antwoord mag niet als pagina terugkomen. Maak er een gewoon antwoord van. */
function schoon(a) {
  if (!a.redirected) return Promise.resolve(a);
  return a.blob().then(function (x) {
    return new Response(x, {status: a.status, statusText: a.statusText, headers: a.headers});
  });
}

function bewaar(c, b) {
  var r = new Request(b, {cache: 'reload'});
  return fetch(r).then(function (a) {
    if (!a.ok) throw new Error('niet gevonden: ' + b);
    return schoon(a);
  }).then(function (a) { return c.put(r, a); });
}

function netwerkEerst(r) {
  var sleutel = paginaSleutel(r.url);
  function uitCache() {
    return caches.open(CACHE).then(function (c) { return c.match(sleutel); });
  }
  return new Promise(function (klaar) {
    var gedaan = false;
    function geef(x) { if (!gedaan) { gedaan = true; klaar(x); } }
    var klok = setTimeout(function () { uitCache().then(function (h) { if (h) geef(h); }); }, WACHT);
    fetch(r).then(function (a) {
      clearTimeout(klok);
      if (a.type === 'opaqueredirect') { geef(a); return; }
      if (a.ok && a.type === 'basic' && !a.redirected) {
        var kopie = a.clone();
        caches.open(CACHE).then(function (c) { return c.put(sleutel, kopie); }).catch(function () {});
        geef(a);
        return;
      }
      if (a.ok) { geef(a); return; }
      uitCache().then(function (h) { geef(h || a); });
    }).catch(function () {
      clearTimeout(klok);
      uitCache().then(function (h) { geef(h || Response.error()); });
    });
  });
}

self.addEventListener('install', function (e) {
  if (UIT) { e.waitUntil(self.skipWaiting()); return; }
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(BESTANDEN.map(function (b) { return bewaar(c, b); })).then(function () {
      /* Letters zijn mooi, niet nodig: als ze missen, werkt offline lezen toch. */
      return Promise.all(LETTERS.map(function (b) { return bewaar(c, b).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('app18-') === 0 && (UIT || k !== CACHE); })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return UIT ? self.registration.unregister() : self.clients.claim();
  }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (UIT || r.method !== 'GET' || !eigen(r.url)) return;
  if (r.mode === 'navigate') { e.respondWith(netwerkEerst(r)); return; }
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(r); }).then(function (h) { return h || fetch(r); }));
});
