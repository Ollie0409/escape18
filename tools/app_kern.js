/* App rond je 18e: klein script op elke pagina (app.js). Gegenereerd door tools/app_html.py uit tools/app_kern.js.
   1. Opslag op dit toestel: één object onder rond18-v1, in localStorage (bewaren) of sessionStorage (alleen nu).
      Elke toegang staat in try/catch: zonder opslag werkt de app gewoon, alleen onthoudt hij niets.
   2. De balk voor verouderde uitleg (datum van je eigen toestel).
   3. Op een briefpagina: "Zet in mijn lijst" (de datum die je zelf invult, met de titel van de brief).
   4. De service worker voor offline gebruik, alleen op https of localhost.
   Er gaat niets naar ons: geen verzoeken, geen tellers, geen cookies. */
var App18 = (function () {
  'use strict';
  var SLEUTEL = 'rond18-v1';
  var VERSIE = 1;
  var MAX_BRIEVEN = 30, MAX_DAGEN = 20, MAX_OPTIES = 3;
  var DAGSOORT = ['open', 'meeloop', 'proef', 'anders'], CRITERIUM = /^[a-z]{2,12}$/;
  /* Alleen in de losse testversie (één bestand): kan de browser niets bewaren, dan onthoudt de app het tot je hem sluit. */
  var GEHEUGEN = window.APP_LOS ? (function () {
    var d = {};
    return { setItem: function (k, v) { d[k] = String(v); }, getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
      removeItem: function (k) { delete d[k]; }, key: function (i) { return Object.keys(d)[i]; }, get length() { return Object.keys(d).length; } };
  })() : null;

  function bak(soort) {
    if (GEHEUGEN && soort === 'sessionStorage' && !echt(soort)) return window.APP_GEHEUGEN || (window.APP_GEHEUGEN = GEHEUGEN);
    return echt(soort);
  }
  function echt(soort) {
    try { var s = window[soort]; var t = SLEUTEL + '-test'; s.setItem(t, '1'); s.removeItem(t); return s; } catch (e) { return null; }
  }
  function datum(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function vandaagIso() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /* Vrije tekst bestaat op één plek: de naam van een school of opleiding bij Kiezen. Kort, zonder < en >, en geen mailadres,
     telefoonnummer, BSN of rekeningnummer. Geeft '' als het goed is, anders een korte uitleg. */
  function tekstFout(s) {
    if (typeof s !== 'string' || !s.trim()) return 'Vul een naam in.';
    if (s.length > 60) return 'Houd het kort: hoogstens 60 tekens.';
    if (/[<>\u0000-\u001f]/.test(s)) return 'Gebruik alleen letters en cijfers.';
    if (/@/.test(s) || /(\d[ .-]?){7,}/.test(s) || /\b[A-Z]{2}\d{2} ?[A-Z]{4}/i.test(s)) return 'Dit lijkt op een nummer of mailadres. Typ alleen de naam van de school of opleiding.';
    return '';
  }
  function lijst(a, max) { return Array.isArray(a) && a.length <= max; }
  function geldigKiezen(k) {
    if (!k || typeof k !== 'object' || !lijst(k.dagen, MAX_DAGEN) || !lijst(k.opties, MAX_OPTIES) || !lijst(k.vragen, 40) || !lijst(k.telt, 2)) return false;
    var ids = {}, id = /^[a-z0-9]{1,16}$/;
    function uniek(x) { if (!x || typeof x !== 'object' || !id.test(x.id) || ids[x.id]) return false; ids[x.id] = 1; return true; }
    if (!k.dagen.every(function (d) {
      return uniek(d) && DAGSOORT.indexOf(d.soort) >= 0 && !tekstFout(d.naam) && datum(d.datum) && /^(|([01]\d|2[0-3]):[0-5]\d)$/.test(d.tijd) && typeof d.geweest === 'boolean';
    })) return false;
    if (!k.opties.every(function (o) {
      if (!uniek(o) || tekstFout(o.naam) || (o.waar !== '' && tekstFout(o.waar)) || !o.scores || typeof o.scores !== 'object' || Array.isArray(o.scores)) return false;
      return Object.keys(o.scores).every(function (c) { return CRITERIUM.test(c) && [1, 2, 3, 4, 5].indexOf(o.scores[c]) >= 0; });
    })) return false;
    return k.vragen.concat(k.telt).every(function (v) { return typeof v === 'string' && CRITERIUM.test(v); });
  }
  /* Een oudere kopie of een oudere versie mist de nieuwe onderdelen: die beginnen leeg. */
  function vul(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
    var l = leeg();
    ['kiezen', 'map', 'weg'].forEach(function (k) { if (o[k] === undefined) o[k] = l[k]; });
    if (o.instellingen && typeof o.instellingen === 'object' && o.instellingen.later === undefined) o.instellingen.later = [];
    return o;
  }

  /* Alleen gegevens met precies de verwachte vorm worden gebruikt. De titel van een brief komt uit de inhoud zelf. */
  function geldig(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o) || o.versie !== VERSIE) return false;
    if (o.profiel !== null && (typeof o.profiel !== 'object' || Array.isArray(o.profiel))) return false;
    if (o.profiel && typeof Tijdlijn !== 'undefined' && !Tijdlijn.geldigProfiel(o.profiel)) return false;
    if (!o.taken || typeof o.taken !== 'object' || Array.isArray(o.taken)) return false;
    for (var k in o.taken) {
      if (!/^[a-z0-9-]{2,40}$/.test(k) || !o.taken[k] || !datum(o.taken[k].klaar)) return false;
    }
    if (!Array.isArray(o.brieven) || o.brieven.length > MAX_BRIEVEN) return false;
    for (var i = 0; i < o.brieven.length; i++) {
      var b = o.brieven[i];
      if (!b || !/^[a-z0-9-]{2,40}$/.test(b.id) || typeof b.titel !== 'string' || b.titel.length > 120 || !datum(b.datum) || typeof b.klaar !== 'boolean') return false;
    }
    if (!o.instellingen || typeof o.instellingen !== 'object' || !lijst(o.instellingen.later, 6)) return false;
    if (!o.instellingen.later.every(function (v) { return /^[a-z]{2,12}$/.test(v); })) return false;
    if (!lijst(o.weg, 60) || !o.weg.every(function (v) { return /^[a-z0-9-]{2,40}$/.test(v); })) return false;
    if (!o.map || typeof o.map !== 'object' || Array.isArray(o.map)) return false;
    for (var m in o.map) if (!/^[a-z]{2,12}$/.test(m) || o.map[m] !== true) return false; /* alleen ja, nooit een nummer of bestand */
    return geldigKiezen(o.kiezen);
  }
  function leeg() { return { versie: VERSIE, profiel: null, taken: {}, brieven: [], kiezen: { dagen: [], opties: [], vragen: [], telt: [] }, map: {}, weg: [],
    instellingen: { laatsteExport: '', later: [] } }; }

  /* {data, blijvend} of null. Kapotte of vreemde gegevens worden gewist. */
  function lees() {
    var soorten = [['localStorage', true], ['sessionStorage', false]];
    for (var i = 0; i < soorten.length; i++) {
      var s = bak(soorten[i][0]);
      if (!s) continue;
      var ruw = null;
      try { ruw = s.getItem(SLEUTEL); } catch (e) { ruw = null; }
      if (ruw === null) continue;
      var o = null;
      try { o = vul(JSON.parse(ruw)); } catch (e) { o = null; }
      if (geldig(o)) return { data: o, blijvend: soorten[i][1] };
      try { s.removeItem(SLEUTEL); } catch (e) { /* niets */ }
    }
    return null;
  }
  /* Schrijft naar de ene opslag en wist de andere. Geeft true als het lukte. */
  function schrijf(data, blijvend) {
    if (!geldig(data)) return false;
    var hier = bak(blijvend ? 'localStorage' : 'sessionStorage'), daar = bak(blijvend ? 'sessionStorage' : 'localStorage');
    if (!hier) return false;
    try {
      hier.setItem(SLEUTEL, JSON.stringify(data));
      if (daar) daar.removeItem(SLEUTEL);
      return true;
    } catch (e) { return false; }
  }
  /* Wist alles van deze app op dit toestel, ook een gemeente die je bij Hulp liet onthouden. Pagina's in de offline
     opslag bevatten niets over jou; die blijven staan. */
  function wis() {
    ['localStorage', 'sessionStorage'].forEach(function (soort) {
      var s = bak(soort);
      if (!s) return;
      try {
        for (var i = s.length - 1; i >= 0; i--) {
          var k = s.key(i);
          if (k && (k.indexOf('rond18-') === 0 || k.indexOf('18hulp-') === 0)) s.removeItem(k);
        }
      } catch (e) { /* niets */ }
    });
  }
  function opslagWerkt() { return !!(bak('localStorage') || bak('sessionStorage')); }
  function kanBlijven() { return !!bak('localStorage'); }

  return { SLEUTEL: SLEUTEL, VERSIE: VERSIE, MAX_DAGEN: MAX_DAGEN, MAX_OPTIES: MAX_OPTIES, tekstFout: tekstFout, vul: vul, geldig: geldig, leeg: leeg, lees: lees, schrijf: schrijf, wis: wis,
    opslagWerkt: opslagWerkt, kanBlijven: kanBlijven, vandaagIso: vandaagIso, MAX_BRIEVEN: MAX_BRIEVEN };
})();

/* Gemeente uit je profiel voor de pagina Hulp (gemeente.js vraagt dit op; het komt nooit in een adres). */
window.APP_PROFIEL_GEMEENTE = function () {
  var x = App18.lees();
  return x && x.data.profiel && x.data.profiel.gemeente && x.data.profiel.gemeente !== 'anders' ? x.data.profiel.gemeente : null;
};

(function () {
  'use strict';
  var s0 = document.currentScript;
  var AAN = __SW_AAN__;
  var balk = document.getElementById('verouderd');
  if (balk && App18.vandaagIso() > balk.getAttribute('data-geldig-tot')) balk.hidden = false;

  /* Kwam je hier met een gemeente in het adres (#g=...)? Dan nemen de links naar Hulp die mee (zoals in 18 Hulp). */
  var g = /(?:^#|&)g=([a-z0-9-]{1,60})(?:&|$)/.exec(location.hash || '');
  if (g && !document.getElementById('gm-vak')) {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      if (!/:|^\/\//.test(h) && /(^|\/)gratis-hulp\/(#buurt)?$/.test(h)) a.setAttribute('href', h.replace(/#buurt$/, '') + '#g=' + g[1]);
    });
  }

  /* Briefpagina: "Zet in mijn lijst". De datum komt uit het datumveld dat je zelf invult (agenda.js controleert hem). */
  var lijst = document.getElementById('ag-lijst');
  if (lijst && App18.opslagWerkt()) {
    lijst.hidden = false;
    lijst.addEventListener('click', function () {
      var veld = document.getElementById('ag-datum'), status = document.getElementById('ag-status');
      function meld(t) { status.textContent = ''; setTimeout(function () { status.textContent = t; }, 50); }
      var w = veld && veld.value;
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w || '');
      var d = m && new Date(+m[1], +m[2] - 1, +m[3]);
      if (!d || d.getMonth() !== +m[2] - 1 || w < App18.vandaagIso()) {
        if (veld) { veld.setAttribute('aria-invalid', 'true'); veld.focus(); }
        meld('Vul eerst de laatste dag op je brief in. Die mag niet in het verleden liggen.');
        return;
      }
      if (veld) veld.removeAttribute('aria-invalid');
      var x = App18.lees(), data = x ? x.data : App18.leeg(), blijvend = x ? x.blijvend : true;
      var id = lijst.getAttribute('data-brief'), titel = lijst.getAttribute('data-titel').slice(0, 120);
      data.brieven = data.brieven.filter(function (b) { return b.id !== id; });
      data.brieven.push({ id: id, titel: titel, datum: w, klaar: false });
      if (data.brieven.length > App18.MAX_BRIEVEN) data.brieven = data.brieven.slice(-App18.MAX_BRIEVEN);
      if (App18.schrijf(data, blijvend)) meld('Staat in je lijst' + (blijvend ? ', op dit toestel' : ' tot je dit tabblad sluit') + '. Wissen kan bij Ik.');
      else meld('Bewaren lukte niet in deze browser. Gebruik het agendabestand.');
    });
  }

  var sw = navigator.serviceWorker;
  if (!sw || !s0 || !s0.src || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  var scope = new URL('./', s0.src).href;
  if (AAN) {
    window.addEventListener('load', function () { sw.register(new URL('sw.js', s0.src).href, { scope: scope }).catch(function () {}); });
    return;
  }
  sw.getRegistrations().then(function (rs) { rs.forEach(function (r) { if (r.scope === scope) r.unregister(); }); }).catch(function () {});
  if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf('__CACHE__') === 0) caches.delete(k); }); }).catch(function () {});
})();
