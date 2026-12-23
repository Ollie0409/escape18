/* App rond je 18e: onderdelen die meer schermen delen (delen.js): bouwstenen, de scheurkalender, de sleutels, het vel van onderen
   en de melding. Gegenereerd door tools/app_html.py uit tools/app_delen.js. Alles gebeurt in deze browser. */
var Deel = (function () {
  'use strict';
  var doc = document, body = doc.body;
  var diepte = +body.getAttribute('data-diepte') || 0, P = new Array(diepte + 1).join('../');
  var S = TAKEN.schermen;

  /* el('p.klasse#id', 'tekst') of el('div', [kinderen]); nooit html uit tekst van de gebruiker. */
  function el(soort, inhoud, attrs) {
    var m = /^([a-z0-9]+)((?:\.[a-z0-9-]+)*)(?:#([a-z0-9-]+))?$/i.exec(soort), e = doc.createElement(m[1]);
    if (m[2]) e.className = m[2].slice(1).replace(/\./g, ' ');
    if (m[3]) e.id = m[3];
    if (attrs) for (var k in attrs) if (attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    if (Array.isArray(inhoud)) inhoud.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? doc.createTextNode(x) : x); });
    else if (inhoud != null) e.textContent = inhoud;
    return e;
  }
  function svg(html) { var s = doc.createElement('span'); s.className = 'svg'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; return s; } /* alleen vaste tekeningen uit de build */
  function knop(cls, tekst, doe, attrs) { var b = el('button.' + cls, tekst, attrs); b.type = 'button'; if (doe) b.addEventListener('click', doe); return b; }
  function link(naar, tekst, cls) { return el('a' + (cls ? '.' + cls : ''), tekst, { href: /^https:/.test(naar) ? naar : P + (naar || './'), rel: /^https:/.test(naar) ? 'noreferrer noopener' : null }); }
  function vandaag() { var v = new Date(); return new Date(v.getFullYear(), v.getMonth(), v.getDate()); }
  function rustig() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function meld(plek, tekst) { if (!plek) return; plek.textContent = ''; setTimeout(function () { plek.textContent = tekst; }, 50); }
  function focus(e) { if (!e) return; if (!/^(A|BUTTON|INPUT|SELECT)$/.test(e.tagName)) e.tabIndex = -1; e.focus(); }

  /* ---------- opslag ---------- */
  /* pas(functie): lees, wijzig, schrijf. Zonder iets op dit toestel begint het leeg en blijvend (behalve als dat niet kan). */
  function pas(doe) {
    var x = App18.lees(), d = x ? x.data : App18.leeg(), blijvend = x ? x.blijvend : App18.kanBlijven();
    doe(d);
    return App18.schrijf(d, blijvend);
  }
  function stand() { var x = App18.lees(); return { heeft: !!x, blijvend: x ? x.blijvend : true, d: x ? x.data : App18.leeg(), p: x ? x.data.profiel : null }; }
  function taakIds(st) {
    return st.p ? Tijdlijn.maak(st.p, TAKEN, vandaag(), st.d.taken, []).items.map(function (i) { return i.id; }) : null;
  }
  function mijnSleutels(st) { st = st || stand(); return Groei.sleutels(S, st.p, st.d, vandaag(), taakIds(st)); }

  /* ---------- bronnen bij een bedrag of feit ---------- */
  function bronnen(items, kop) {
    var gezien = {}, ul = el('ul.klein');
    items.forEach(function (x) { (x.bron || []).forEach(function (b) {
      if (gezien[b] || !S.bronnen[b]) return;
      gezien[b] = 1; var s = S.bronnen[b];
      ul.appendChild(el('li', [link(s.url, s.titel), ', ' + s.uitgever + '. Gelezen op ' + Tijdlijn.nlDatum(Tijdlijn.leesDatum(s.gelezen)) + '.']));
    }); });
    return el('details.bron', [el('summary', kop || 'Waar komt dit vandaan?')].concat(items.map(function (x) {
      return x.uitleg ? el('p.klein', [el('strong', x.naam + '. '), x.uitleg]) : null;
    })).concat([ul]));
  }

  /* ---------- de scheurkalender ----------
     Een blaadje met een getal. Is er sinds je vorige bezoek een dag voorbij, dan scheurt het blaadje van toen eraf. */
  function blad(boven, getal, onder, opties) {
    opties = opties || {};
    var b = el('div.blad' + (opties.klein ? '.klein-blad' : '') + (String(getal).length > 3 ? '.lang' : ''), [el('span.blad-rug'), el('span.blad-vel', [el('span.blad-boven', boven), el('span.blad-getal', String(getal)), el('span.blad-onder', onder)])], { 'aria-hidden': 'true' });
    if (opties.scheur != null && !rustig()) {
      var oud = el('span.blad-vel.blad-weg', [el('span.blad-boven', boven), el('span.blad-getal', String(opties.scheur)), el('span.blad-onder', onder)]);
      b.appendChild(oud); setTimeout(function () { if (oud.parentNode) oud.parentNode.removeChild(oud); }, 1500);
    }
    return b;
  }

  /* ---------- sleutels ---------- */
  var KOP = {
    rond: '<circle cy="17" r="17"/>', vier: '<rect x="-16" y="1" width="32" height="32" rx="7"/>',
    hart: '<path d="M0 36C-10 28-19 21-19 12A10 10 0 0 1 0 7 10 10 0 0 1 19 12C19 21 10 28 0 36z"/>',
    zes: '<path d="M-10 0H10L20 17 10 34H-10L-20 17z"/>', blad: '<path d="M0 0a10 10 0 0 1 10 9 10 10 0 1 1-6 18h-8A10 10 0 1 1-10 9 10 10 0 0 1 0 0z"/>',
    schild: '<path d="M-17 2H17V18C17 27 8 33 0 37-8 33-17 27-17 18z"/>', ruit: '<path d="M0-2L19 17 0 36-19 17z"/>', ei: '<ellipse cy="17" rx="13" ry="18"/>'
  };
  var VORM = { digid: ['rond', 1, '66,9 78,13'], post: ['vier', 2, '64,12 74,8 82,12'], zorg: ['hart', 3, '70,12 80,8'], geld: ['zes', 4, '64,8 72,13 81,8'], loon: ['ei', 1, '68,13 79,9'],
    kijken: ['blad', 5, '65,10 75,10'], wegen: ['ruit', 4, '66,13 76,8 83,11'], aangemeld: ['schild', 2, '68,9 78,14'], stem: ['rond', 3, '64,8 72,11 81,14'], brief: ['vier', 5, '69,13 79,8'], mapje: ['zes', 1, '65,9 76,13'] };
  function sleutelVorm(id, heb) {
    var v = VORM[id] || VORM.digid, tanden = v[2].split(' ').map(function (t) { var a = t.split(','); return '<rect x="3" y="' + a[0] + '" width="' + a[1] + '" height="6" rx="1.5"/>'; }).join('');
    return '<g class="sl ' + (heb ? 'sl-' + v[1] : 'sl-leeg') + '">' + KOP[v[0]] + '<rect x="-4" y="32" width="8" height="58" rx="3"/>' + tanden + '<circle class="sl-gat" cy="8" r="4.5"/></g>';
  }
  function sleutel(id, heb) { return svg('<svg viewBox="-22 -4 96 44" width="60" height="28" focusable="false"><g transform="translate(-14 18) rotate(-90) translate(0 0)">' + sleutelVorm(id, heb) + '</g></svg>'); }
  /* De bos: een ring met een label (je leeftijd) en je sleutels in een waaier. Lege plekken zijn een schaduw. */
  function bos(lijst, leeftijd) {
    var heb = lijst.filter(function (s) { return s.heb; }), open = lijst.filter(function (s) { return !s.heb; }).slice(0, heb.length ? 2 : 3);
    var toon = heb.concat(open), n = toon.length, stap = n > 1 ? Math.min(24, 128 / (n - 1)) : 0, h = '';
    toon.map(function (s, i) { return { s: s, a: (i - (n - 1) / 2) * -stap }; }).reverse().forEach(function (x) {
      h += '<g transform="translate(180 36) rotate(' + x.a.toFixed(1) + ')"><g class="zwaai"><g transform="translate(0 17) scale(1.28)">' + sleutelVorm(x.s.id, x.s.heb) + '</g></g></g>';
    });
    return svg('<svg class="bos" viewBox="28 0 304 172" focusable="false">' + h + '<circle class="ring" cx="180" cy="36" r="27"/><g class="label"><path d="M205 26L236 18"/><rect x="234" y="2" width="46" height="32" rx="9"/><text x="257" y="25">' + leeftijd + '</text></g></svg>');
  }

  /* ---------- melding onderin ---------- */
  var klok = null;
  function toast(tekst, opties) {
    opties = opties || {};
    var t = doc.getElementById('toast');
    if (!t) { t = el('div.toast#toast', null, { role: 'status', 'aria-live': 'polite' }); body.appendChild(t); }
    clearTimeout(klok); t.className = 'toast'; t.textContent = '';
    setTimeout(function () {
      if (opties.sleutel) t.appendChild(sleutel(opties.sleutel, true));
      t.appendChild(el('span', tekst));
      if (opties.naar) t.appendChild(link(opties.naar[0], opties.naar[1]));
      t.className = 'toast aan' + (opties.sleutel ? ' met-sleutel' : '');
      klok = setTimeout(function () { t.className = 'toast'; }, opties.sleutel ? 9000 : 5000);
    }, 60);
  }
  /* Kwam er door deze stap een sleutel bij? Dan vertellen we dat, anders de gewone melding. */
  function sleutelToast(voor, tekst, kort) {
    var had = {}; voor.forEach(function (s) { if (s.heb) had[s.id] = 1; });
    var nieuw = mijnSleutels().filter(function (s) { return s.heb && !had[s.id]; })[0];
    if (nieuw) toast('Nieuwe sleutel: ' + nieuw.naam.toLowerCase() + '. ' + (kort || ''), { sleutel: nieuw.id, naar: ['ik/', 'Bekijk'] });
    else if (tekst) toast(tekst);
    return nieuw;
  }

  /* ---------- een vel van onderen (dialog) ---------- */
  function vel(titel, inhoud, opties) {
    opties = opties || {};
    var terug = doc.activeElement, dlg = el('dialog.vel', null, { 'aria-labelledby': 'vel-kop' });
    var kop = el('h2#vel-kop', titel); kop.tabIndex = -1;
    dlg.appendChild(el('div.vel-kop', [kop, knop('vel-dicht', '\u00d7', function () { dicht(); }, { 'aria-label': 'Sluiten' })]));
    inhoud.forEach(function (x) { if (x) dlg.appendChild(x); });
    function dicht() { if (dlg.open && dlg.close) dlg.close(); else weg(); }
    var klaar = false;
    function weg() {
      if (klaar) return; klaar = true;
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
      if (opties.dicht) opties.dicht();
      if (terug && doc.contains(terug)) terug.focus();
    }
    dlg.addEventListener('close', weg);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dicht(); });
    body.appendChild(dlg);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    kop.focus();
    return { sluit: dicht, el: dlg };
  }

  /* Een rij keuzeknoppen. opties: [[waarde, tekst, aria]]. Knoppen, geen keuzerondjes: pas bij een tik gebeurt er iets. */
  function keuze(naam, opties, doe, cls) {
    var rij = el('div.keuze' + (cls ? '.' + cls : ''), null, { role: 'group', 'aria-label': naam });
    opties.forEach(function (o) {
      rij.appendChild(knop('kies', o[1], function (e) {
        Array.prototype.forEach.call(rij.children, function (k) { k.setAttribute('aria-pressed', String(k === e.currentTarget)); });
        doe(o[0], e.currentTarget);
      }, { 'aria-pressed': 'false', 'data-w': o[0], 'aria-label': o[2] || null }));
    });
    return rij;
  }

  return { S: S, P: P, el: el, svg: svg, knop: knop, link: link, vandaag: vandaag, rustig: rustig, meld: meld, focus: focus, pas: pas, stand: stand, taakIds: taakIds,
    mijnSleutels: mijnSleutels, bronnen: bronnen, blad: blad, sleutel: sleutel, bos: bos, toast: toast, sleutelToast: sleutelToast, vel: vel, keuze: keuze };
})();
