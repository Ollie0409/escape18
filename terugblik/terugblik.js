/* Escape 18, Terugblik op het bord. De docent kiest een les en laat 5 vragen en 1 doe-stap zien, samen 5 tot 7 minuten.
   Leerlingen antwoorden met hun vingers. Deze pagina doet geen verzoeken naar buiten en bewaart niets: geen opslag, geen cookies, geen telling.
   Inhoud: vragen.js (gemaakt door tools/terugblik/bouw.py). QR-code: ../platform/docent/qr.js (eigen code, lokaal). */
(function () {
  'use strict';
  var D = window.E18_TERUGBLIK, QR = window.E18QR, app = document.getElementById('app'), papier = document.getElementById('print');
  if (!D || !app) return;
  var DENK = 20, DENK2 = 10, DOE = 90, DOEL = 360, MAX = 420, KRAP = 270;
  var S = { les: null, stap: 'kies', open: false, nog: null, start: 0, einde: 0, tel: 0, telStart: 0, vind: false };
  var klok = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function les() { return D.lessen[S.les]; }
  function op() { return S.start ? ((S.einde || Date.now()) - S.start) / 1000 : 0; }
  function datum(iso) {
    var m = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], p = iso.split('-');
    return +p[2] + ' ' + m[p[1] - 1] + ' ' + p[0];
  }
  function verlopen(l) { return new Date() > new Date(l.geldigTot + 'T23:59:59'); }
  function qr(url) {
    if (!QR) return '';
    var m = QR.qr(url), n = m.length + 8;
    return '<svg class="tb-qr" viewBox="0 0 ' + n + ' ' + n + '" role="img" aria-label="QR-code naar deze pagina" shape-rendering="crispEdges"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path d="' + QR.qrPath(m) + '" fill="#10262f"/></svg>';
  }
  function hand(n) { // een hand met n vingers omhoog, eigen tekening
    var x = [14, 22, 30, 38], h = [12, 7, 6, 10], s = '';
    for (var i = 0; i < 4; i++) s += '<rect x="' + x[i] + '" y="' + (i < n ? h[i] : 27) + '" width="7" height="' + (i < n ? 34 - h[i] : 8) + '" rx="3.5"/>';
    return '<svg class="tb-hand" viewBox="0 0 56 56" aria-hidden="true" focusable="false">' + s + '<rect x="13" y="29" width="33" height="21" rx="9"/><rect x="5" y="31" width="14" height="8" rx="4" transform="rotate(28 12 35)"/></svg>';
  }

  /* De vraag die nu in beeld is. "Nog een keer" is dezelfde vraag met de antwoorden op een andere plek. */
  function vraag() {
    if (S.stap === 'nog') {
      var v = les().vragen[S.nog], d = 2, o = [];
      v.opties.forEach(function (t, i) { o[(i + d) % 4] = t; });
      return { soort: 'nog', vraag: v.vraag, opties: o, goed: (v.goed - 1 + d) % 4 + 1, waarom: v.waarom, zeker: { bij: (v.zeker.bij - 1 + d) % 4 + 1, tekst: v.zeker.tekst } };
    }
    return les().vragen[S.stap];
  }
  function isVraag() { return typeof S.stap === 'number' || S.stap === 'nog'; }

  /* Schermen */
  function kies() {
    var h = '<div class="tb-kies"><header class="tb-uitleg"><p class="tb-merk"><span class="tb-badge">18</span><span>Escape 18</span></p>' +
      '<h1>Terugblik op het bord</h1><p class="tb-lead">Een week of twee na de les: 5 vragen en 1 ding dat leerlingen meteen doen. Samen 5 tot 7 minuten.</p>' +
      '<ul class="tb-punten"><li>Leerlingen antwoorden met hun vingers. Laptops blijven dicht.</li><li>U ziet meteen wat is blijven hangen en wat niet.</li><li>Geen namen, geen account. Deze pagina bewaart niets.</li></ul>' +
      '<p class="tb-klein">Geen bord? Het printje past op 1 A4, met de antwoorden erbij.</p></header>' +
      '<nav class="tb-lessen" aria-label="Kies een les">';
    D.groepen.forEach(function (g) {
      h += '<section><h2>' + esc(g.naam) + '</h2><ul>';
      g.lessen.forEach(function (s) {
        var l = D.lessen[s];
        h += '<li><button type="button" class="tb-les" data-les="' + s + '">' + esc(l.titel) + '</button><button type="button" class="tb-pr" data-print="' + s + '" aria-label="Print ' + esc(l.titel) + '">Print</button></li>';
      });
      h += '</ul></section>';
    });
    return h + '</nav></div>';
  }
  function balk() {
    var n = les().vragen.length, h = '<header class="tb-balk"><p class="tb-merk"><span class="tb-badge">18</span><span><b>Terugblik</b>' + esc(les().titel) + '</span></p><ol class="tb-stappen" aria-label="Voortgang">';
    for (var i = 0; i <= n; i++) {
      var nu = i === n ? S.stap === 'doen' : S.stap === i || (S.stap === 'nog' && S.nog === i), klaar = typeof S.stap === 'number' ? i < S.stap : S.stap === 'eind' || (i < n && !nu && S.stap !== 'intro');
      h += '<li class="' + (nu ? 'nu' : klaar ? 'klaar' : '') + '"' + (nu ? ' aria-current="step"' : '') + '>' + (i === n ? 'Doen' : i + 1) + '</li>';
    }
    return h + '</ol><div class="tb-klok" data-klok><b class="tb-tijd" data-tijd>0:00</b><span class="tb-baan" aria-hidden="true"><i data-baan></i></span><span class="tb-doel" data-doel>doel: 6 minuten</span></div>' +
      '<button type="button" class="tb-stop" data-doe="stop">Stoppen</button></header>';
  }
  function intro() {
    var l = les(), h = balk() + '<section class="tb-vlak tb-intro"><p class="tb-soort">' + esc(l.titel) + '</p><h1 tabindex="-1">Wat weet je nog?</h1><ol class="tb-zo">' +
      '<li><b>Denk eerst zelf.</b><span>20 seconden. Overleg daarna met je buur.</span></li>' +
      '<li><b>Steek 1, 2, 3 of 4 vingers op.</b><span>Allemaal tegelijk, als de tijd om is.</span></li>' +
      '<li><b>Zeker? Hand hoog. Gok? Hand voor je borst.</b><span>Fout is prima. Juist dan leer je iets.</span></li></ol>';
    if (l.pilot) h += '<p class="tb-let"><b>Docent:</b> doet deze klas mee aan de pilot? Doe dan eerst de Terugblik op papier, 3 tot 5 weken na de les. Deze komt pas daarna.</p>';
    if (verlopen(l)) h += '<p class="tb-let"><b>Docent:</b> de feiten in deze terugblik zijn gecontroleerd tot en met ' + datum(l.geldigTot) + '. Die datum is voorbij. Kijk ze eerst na.</p>';
    return h + '</section><footer class="tb-voet"><span></span><button type="button" class="btn btn-primary tb-verder" data-doe="verder">Start</button></footer>';
  }
  function toonVraag() {
    var v = vraag(), kop = { ophalen: 'Weet je nog?', nieuw: 'Nieuwe situatie', nog: 'Nog een keer' }[v.soort], h = balk() + '<section class="tb-vlak"><p class="tb-soort">' + kop + '</p><h1 tabindex="-1" class="tb-vraag' + (v.vraag.length > 170 ? ' lang' : '') + '">' + esc(v.vraag) + '</h1><ol class="tb-opties' + (S.open ? ' open' : '') + '">';
    v.opties.forEach(function (o, i) {
      var g = i + 1 === v.goed;
      h += '<li class="' + (S.open ? (g ? 'goed' : 'weg') : '') + '"><span class="tb-nr">' + (S.open && g ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : i + 1) + '</span><span>' + esc(o) + (S.open && g ? '<span class="sr"> (goed antwoord)</span>' : '') + '</span></li>';
    });
    h += '</ol><div class="tb-onder" aria-live="polite">';
    if (S.open) h += '<div class="tb-waarom"><h2>Antwoord ' + v.goed + '</h2><p>' + esc(v.waarom) + '</p></div><div class="tb-zeker"><h2>Zeker van ' + v.zeker.bij + '?</h2><p>' + esc(v.zeker.tekst) + '</p></div>';
    else h += '<div class="tb-denk" data-denk><b class="tb-tel" data-tel></b><p data-denktekst></p><span class="tb-handen" aria-hidden="true">' + hand(1) + hand(2) + hand(3) + hand(4) + '</span></div>';
    h += '</div></section><footer class="tb-voet"><button type="button" class="tb-link" data-doe="terug">Terug</button>';
    if (S.open && S.stap !== 'nog') h += '<button type="button" class="tb-nog" data-doe="nog" aria-pressed="' + (S.nog === S.stap) + '">' + (S.nog === S.stap ? 'Deze komt straks terug' : 'Ging vaak fout? Vraag hem straks nog een keer') + '</button>';
    h += '<button type="button" class="tb-link" data-krap hidden data-doe="naardoen">Weinig tijd? Ga naar Doen</button>';
    return h + '<button type="button" class="btn btn-primary tb-verder" data-doe="verder">' + (S.open ? 'Verder' : 'Laat het antwoord zien') + '</button></footer>';
  }
  function doen() {
    var d = les().doen;
    return balk() + '<section class="tb-vlak tb-doen"><div><p class="tb-soort">Doe het nu</p><h1 tabindex="-1">' + esc(d.titel) + '</h1><p class="tb-stap">' + esc(d.stap) + '</p>' +
      '<p class="tb-zonder"><b>Geen telefoon?</b> ' + esc(d.zonder) + '</p>' +
      (d.docent ? (S.vind ? '<p class="tb-vind"><b>Dit kon je vinden:</b> ' + esc(d.docent) + '</p>' : '<button type="button" class="tb-link" data-doe="vind">Laat zien wat je kon vinden</button>') : '') + '</div>' +
      '<aside><a class="tb-kaart" href="' + esc(d.link.url) + '" target="_blank" rel="noopener noreferrer">' + qr(d.link.url) + '<span>' + esc(d.link.tekst) + '</span></a><p class="tb-timer"><b data-tel></b><span data-doetekst>Klaar? Steek je duim op.</span></p></aside></section>' +
      '<footer class="tb-voet"><button type="button" class="tb-link" data-doe="terug">Terug</button><button type="button" class="btn btn-primary tb-verder" data-doe="verder">Klaar</button></footer>';
  }
  function bronnen(l) {
    var gezien = {}, h = '';
    l.vragen.concat([l.doen]).forEach(function (v) { v.bron.forEach(function (b) { if (!gezien[b.url]) { gezien[b.url] = 1; h += '<li><a href="' + esc(b.url) + '" target="_blank" rel="noopener noreferrer">' + esc(b.naam) + '</a></li>'; } }); });
    return h;
  }
  function eind() {
    var l = les();
    return balk() + '<section class="tb-vlak tb-eind"><p class="tb-soort">Dit neem je mee</p><h1 tabindex="-1">' + esc(l.onthoud) + '</h1><p class="tb-lead">Klaar in ' + mmss(op()) + '.</p>' +
      '<details class="tb-bronnen"><summary>Bronnen van deze terugblik</summary><p>De feiten komen uit de les en gelden tot en met ' + datum(l.geldigTot) + '.</p><ul>' + bronnen(l) + '</ul></details></section>' +
      '<footer class="tb-voet"><button type="button" class="tb-link" data-doe="terug">Terug</button><button type="button" class="tb-link" data-print="' + S.les + '">Print deze terugblik</button><button type="button" class="btn btn-primary tb-verder" data-doe="stop">Andere les</button></footer>';
  }

  /* Het printje: 1 A4, bovenaan de vragen, onderaan de antwoorden voor de docent */
  function blad(slug) {
    var l = D.lessen[slug], h = '<header><span class="tb-badge">18</span><h1>Terugblik: ' + esc(l.titel) + '</h1><p>1 tot 2 weken na de les, 5 tot 7 minuten. Denk zelf, overleg, steek 1 tot 4 vingers op. Geen namen.</p></header><ol class="pv">';
    l.vragen.forEach(function (v) {
      h += '<li><p>' + esc(v.vraag) + '</p><ol>'; v.opties.forEach(function (o) { h += '<li>' + esc(o) + '</li>'; }); h += '</ol></li>';
    });
    h += '</ol><div class="pd">' + qr(l.doen.link.url) + '<div><h2>Doe het nu: ' + esc(l.doen.titel) + '</h2><p>' + esc(l.doen.stap) + ' <b>Geen telefoon?</b> ' + esc(l.doen.zonder) + '</p><p class="pu">' + esc(l.doen.link.tekst) + '</p></div></div>' +
      '<div class="pk"><h2>Voor de docent: antwoorden</h2><table><tr><th>Vraag</th><th>Goed</th><th>Waarom</th><th>Zeker maar fout</th></tr>';
    l.vragen.forEach(function (v, i) { h += '<tr><td>' + (i + 1) + '</td><td><b>' + v.goed + '</b></td><td>' + esc(v.waarom) + '</td><td><b>Zeker van ' + v.zeker.bij + '?</b> ' + esc(v.zeker.tekst) + '</td></tr>'; });
    h += '</table>' + (l.doen.docent ? '<p><b>Doe het nu:</b> ' + esc(l.doen.docent) + '</p>' : '') + '<p class="pf">Vaak fout? Stel die vraag aan het eind nog een keer. De feiten komen uit de les en gelden tot en met ' + datum(l.geldigTot) + '. Escape 18, CC BY-NC-SA 4.0.</p></div>';
    papier.innerHTML = h; papier.setAttribute('data-les', slug);
  }
  function print(slug) { blad(slug); window.print(); }

  /* Tonen, tijd en bediening */
  function telt() { return isVraag() ? (S.open ? 0 : S.stap === 'nog' ? DENK2 : DENK) : S.stap === 'doen' ? DOE : 0; }
  function tik() {
    var t = op(), q = function (s) { return app.querySelector(s); }, e;
    if ((e = q('[data-tijd]'))) {
      e.textContent = mmss(t); q('[data-baan]').style.setProperty('--deel', Math.min(1, t / MAX).toFixed(3));
      q('[data-klok]').className = 'tb-klok' + (t > MAX ? ' over' : t > DOEL ? ' vol' : ''); q('[data-doel]').textContent = t > MAX ? 'tijd om af te ronden' : 'doel: 6 minuten';
    }
    if ((e = q('[data-krap]'))) e.hidden = !(t > KRAP && S.stap !== les().vragen.length - 1 && typeof S.stap === 'number');
    if ((e = q('[data-tel]'))) {
      var r = Math.max(0, Math.ceil(S.tel - (Date.now() - S.telStart) / 1000)), d = q('[data-denk]'), uit = r === 0;
      e.textContent = S.stap === 'doen' ? mmss(r) : uit ? '' : r;
      if (d && d.getAttribute('data-uit') !== String(uit)) {
        d.setAttribute('data-uit', uit);
        q('[data-denktekst]').innerHTML = uit ? '<b>Vingers omhoog!</b> Zeker? Hand hoog. Gok? Hand voor je borst.' : '<b>Denk eerst zelf.</b> Overleg dan met je buur.';
      }
    }
  }
  function toon(zonderFocus) {
    var s = S.stap;
    app.innerHTML = s === 'kies' ? kies() : s === 'intro' ? intro() : s === 'doen' ? doen() : s === 'eind' ? eind() : toonVraag();
    document.body.setAttribute('data-scherm', isVraag() ? 'vraag' : s);
    tik();
    if (!zonderFocus) { var h = app.querySelector('h1[tabindex]'); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  function naar(stap, open) { S.stap = stap; S.open = !!open; S.tel = telt(); S.telStart = Date.now(); if (stap === 'eind') { if (!S.einde) S.einde = Date.now(); } else S.einde = 0; toon(); }
  function begin(slug) {
    if (!D.lessen[slug]) return;
    S = { les: slug, stap: 'intro', open: false, nog: null, start: 0, einde: 0, tel: 0, telStart: 0, vind: false };
    adres('#' + slug); blad(slug); toon(); if (!klok) klok = setInterval(tik, 250);
  }
  function stop() { S.les = null; S.stap = 'kies'; S.start = 0; clearInterval(klok); klok = null; papier.innerHTML = ''; adres(location.pathname + location.search); toon(); }
  function adres(a) { try { history.replaceState(null, '', a); } catch (e) { /* zonder adres werkt alles ook */ } }
  function verder() {
    var n = les().vragen.length;
    if (S.stap === 'intro') { S.start = Date.now(); return naar(0); }
    if (isVraag() && !S.open) { S.open = true; S.tel = 0; return toon(); }
    if (S.stap === 'nog') return naar('doen');
    if (typeof S.stap === 'number') return S.stap + 1 < n ? naar(S.stap + 1) : naar(S.nog === null ? 'doen' : 'nog');
    if (S.stap === 'doen') return naar('eind');
  }
  function terug() {
    var n = les().vragen.length;
    if (S.stap === 'eind') return naar('doen');
    if (S.stap === 'doen') return S.nog === null ? naar(n - 1, true) : naar('nog', true);
    if (S.stap === 'nog') return S.open ? naar('nog') : naar(n - 1, true);
    if (typeof S.stap === 'number') { if (S.open) return naar(S.stap); return S.stap ? naar(S.stap - 1, true) : naar('intro'); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-les')) return begin(b.getAttribute('data-les'));
    if (b.hasAttribute('data-print')) return print(b.getAttribute('data-print'));
    var d = b.getAttribute('data-doe');
    if (d === 'verder') verder(); else if (d === 'terug') terug(); else if (d === 'stop') stop(); else if (d === 'naardoen') naar('doen');
    else if (d === 'nog') { S.nog = S.nog === S.stap ? null : S.stap; toon(true); app.querySelector('[data-doe="nog"]').focus(); }
    else if (d === 'vind') { S.vind = true; toon(true); app.querySelector('.tb-verder').focus(); }
  });
  /* Toetsen en presenter: spatie, pijl rechts of PageDown is verder, pijl links of PageUp is terug */
  document.addEventListener('keydown', function (e) {
    if (S.stap === 'kies' || e.altKey || e.ctrlKey || e.metaKey) return;
    var opKnop = e.target.closest && e.target.closest('button, a, summary');
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (!opKnop && (e.key === ' ' || e.key === 'Enter'))) { if (S.stap !== 'eind') { e.preventDefault(); verder(); } }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (S.stap !== 'intro') { e.preventDefault(); terug(); } }
  });
  window.addEventListener('beforeprint', function () { if (S.les) blad(S.les); });
  window.addEventListener('hashchange', function () { var s = location.hash.slice(1); if (D.lessen[s] && s !== S.les) begin(s); });
  if (D.lessen[location.hash.slice(1)]) begin(location.hash.slice(1)); else toon();
})();
