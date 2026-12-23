/* App rond je 18e: het scherm Ik (ik.js). Wie je nu bent, je sleutels, wat er komt, je mapje en je gegevens.
   Gegenereerd door tools/app_html.py uit tools/app_ik.js. In het mapje staat alleen ja of nee: nooit een document of een nummer.
   Alles staat op dit toestel; er gaat niets naar ons. */
(function () {
  'use strict';
  var doc = document, D = Deel, el = D.el, meld = D.meld, S = D.S, T = Tijdlijn;
  if (!doc.getElementById('ik-stand')) return;
  var NA = { mbo: 'mbo', havo: 'havo', hbo: 'hbo', wo: 'universiteit', werk: 'werken', weetniet: 'weet nog niet' };
  var toonStand;

  /* ---------- wie je nu bent ---------- */
  function tekenWie(st) {
    var vak = doc.getElementById('ik-wie'), v = D.vandaag();
    vak.textContent = '';
    if (!st.p) {
      vak.appendChild(el('p.lead', 'Hier zie je straks wat je al zelf kunt, en wat er nog komt.'));
      vak.appendChild(el('p', [D.link('', 'Vertel wanneer je 18 wordt', 'knop.groot-knop')]));
      return;
    }
    vak.appendChild(el('p.wie', Groei.wieZin(st.p, st.d, v)));
    vak.appendChild(el('p', [D.link('start/', 'Klopt dit niet meer? Pas het aan')]));
  }

  /* ---------- je sleutelbos ---------- */
  function tekenBos(st) {
    var vak = doc.getElementById('ik-bos'), v = D.vandaag(), alle = D.mijnSleutels(st), heb = alle.filter(function (s) { return s.heb; }), open = alle.filter(function (s) { return !s.heb; });
    vak.textContent = '';
    vak.appendChild(el('h2#bos-kop', !heb.length ? 'Je sleutelbos is nog leeg' : heb.length === 1 ? 'Je eerste sleutel hangt eraan' : heb.length + ' sleutels aan je bos'));
    vak.appendChild(D.bos(alle, st.p ? T.leeftijd(st.p, v) : '18'));
    vak.appendChild(el('p', heb.length ? 'Elke sleutel is iets wat je zelf hebt geregeld.' : 'Elke sleutel staat voor iets wat je zelf regelt. Je krijgt ze niet voor klikken, alleen voor doen.'));
    if (heb.length) vak.appendChild(el('ul.sleutels', heb.map(function (s) {
      return el('li', [D.sleutel(s.id, true), el('div', [el('strong', s.naam), el('span', s.wat + (s.op ? ' Afgevinkt op ' + T.nlDatum(T.leesDatum(s.op)) + '.' : ''))])]);
    })));
    function rij(s) { return el('li', [D.sleutel(s.id, false), el('div', [el('strong', s.naam), D.link(s.naar, 'Zo krijg je hem')])]); }
    if (open.length) {
      vak.appendChild(el('h3', heb.length ? 'Deze komen nog' : 'Begin met een van deze'));
      vak.appendChild(el('ul.sleutels.open', open.slice(0, 3).map(rij)));
      if (open.length > 3) vak.appendChild(el('details', [el('summary', 'Bekijk de andere ' + (open.length - 3)), el('ul.sleutels.open', open.slice(3).map(rij))]));
    }
  }

  /* ---------- wat er voor je kan zijn ---------- */
  function tekenGeld(st) {
    var vak = doc.getElementById('geld'); vak.textContent = '';
    if (!st.p) return;
    var o = Groei.opbrengst(S, st.p, D.vandaag()), alle = o.nu.concat(o.straks).filter(function (x) { return st.d.weg.indexOf(x.taak) < 0; });
    if (!alle.length) return;
    vak.appendChild(el('h2', 'Geld dat er voor jou kan zijn'));
    vak.appendChild(el('ul.geldlijst', alle.map(function (x) {
      var klaar = !!st.d.taken[x.taak];
      return el('li' + (klaar ? '.klaar' : ''), [el('span.bedrag-geld', [x.hoogstens ? 'tot ' : '', el('strong', '\u20ac\u00a0' + x.bedrag), ' per ' + x.per]), D.link('taak/' + x.taak + '/', x.naam), el('span.klein', klaar ? 'Aangevraagd' : o.straks.indexOf(x) >= 0 ? 'Voor later' : 'Nog aanvragen')]);
    })));
    vak.appendChild(D.bronnen(alle));
  }

  /* ---------- wat er komt ---------- */
  function tekenKomt(st) {
    var vak = doc.getElementById('ik-komt'); vak.textContent = '';
    if (!st.p) return;
    var v = D.vandaag(), items = T.maak(st.p, TAKEN, v, st.d.taken, st.d.brieven, st.d.weg).items, komt = Groei.komt(S, st.p, st.d, v, items);
    if (!komt.length) return;
    vak.appendChild(el('h2', 'Dit komt eraan'));
    vak.appendChild(el('ol.komt', komt.map(function (x) {
      var n = Groei.nogDagen(x.datum, v), wanneer = x.maand ? T.nlMaand(x.datum) : T.nlDatum(x.datum) + (n <= 60 ? ' (' + Groei.overTekst(n) + ')' : '');
      return el('li.komt-' + x.soort, [el('span.komt-datum', wanneer), x.naar ? D.link(x.naar, x.titel) : el('strong', x.titel)]);
    })));
  }

  /* ---------- mijn mapje: alleen ja of nee ---------- */
  function tekenMapje(st) {
    var vak = doc.getElementById('mapje'), m = Groei.mapStand(S, st.p, st.d, D.vandaag());
    vak.textContent = '';
    vak.appendChild(el('h2#mapje-kop', 'Mijn mapje'));
    var vellen = el('span.map-vellen'); for (var i = 0; i < m.heb; i++) vellen.appendChild(el('i'));
    vak.appendChild(el('div.map-rij', [el('div.map', [vellen, el('span.map-voor')], { 'aria-hidden': 'true', 'data-n': String(m.heb) }),
      el('p#mapje-tel', m.vol ? 'Alles zit erin. Je kunt het allemaal terugvinden.' : m.heb + ' van ' + m.totaal + ' op orde. Weet je waar het ligt? Dan is het ja.', { role: 'status', 'aria-live': 'polite' })]));
    vak.appendChild(el('ul.kaal.papieren', m.alle.map(function (x) {
      var cb = el('input', null, { type: 'checkbox', value: x.id, autocomplete: 'off', 'aria-describedby': 'mp-' + x.id }); cb.checked = !!st.d.map[x.id];
      cb.addEventListener('change', function () {
        var aan = cb.checked, voor = D.mijnSleutels();
        if (!D.pas(function (d) { if (aan) d.map[x.id] = true; else delete d.map[x.id]; })) { cb.checked = !aan; D.toast('Opslaan lukte niet in deze browser.'); return; }
        tekenIk(); toonStand();
        var n = doc.querySelector('#mapje input[value=' + x.id + ']'); if (n) n.focus();
        D.sleutelToast(voor, aan ? 'Zit in je mapje.' : '');
      });
      return el('li', [el('label.vinkrond.met-tekst', [cb, el('span'), x.naam]), el('p.klein#mp-' + x.id, x.tip)]);
    })));
    vak.appendChild(el('p.klein', 'Hier staat alleen of je het hebt. Zet nooit een foto of nummer van je papieren in een app die er niet voor is. Deze app vraagt er niet om.'));
  }

  function tekenIk() { var st = D.stand(); tekenWie(st); tekenBos(st); tekenGeld(st); tekenKomt(st); tekenMapje(st); }

  /* ---------- je gegevens: wat er staat, een kopie, wissen ---------- */
  function gegevens() {
    var standP = doc.getElementById('ik-stand');
    var status = doc.getElementById('ik-status');
    function toon() {
      var x = App18.lees();
      if (!App18.opslagWerkt()) { standP.textContent = 'Je browser laat ons niets bewaren. Er staat dus niets op dit toestel.'; return; }
      doc.getElementById('ik-kopie').hidden = false;
      doc.getElementById('ik-wis').hidden = false;
      if (!x) { standP.textContent = 'Er staat niets op dit toestel.'; doc.getElementById('ik-export').disabled = true; return; }
      doc.getElementById('ik-export').disabled = false;
      var d = x.data, delen = [];
      if (d.profiel) {
        var g = d.profiel.geboren.split('-');
        delen.push('geboren in ' + Tijdlijn.MAANDEN[+g[1] - 1] + ' ' + g[0]);
        delen.push(Tijdlijn.schoolTekst(d.profiel));
        if (d.profiel.daarna) delen.push('na school: ' + NA[d.profiel.daarna]);
        if (d.profiel.fixus) delen.push('numerus fixus: ' + ({ ja: 'ja', nee: 'nee', weetniet: 'weet nog niet' })[d.profiel.fixus]);
        if (d.profiel.bijbaan) delen.push('bijbaan: ' + d.profiel.bijbaan);
        if (d.profiel.wonen) delen.push(d.profiel.wonen === 'kamers' ? 'woont op kamers of zelf' : 'woont thuis');
        if (d.profiel.gemeente) delen.push(d.profiel.gemeente === 'anders' ? 'gemeente staat er niet bij' : 'gemeente gekozen');
      }
      function aantal(n, een, meer) { if (n) delen.push(n + ' ' + (n === 1 ? een : meer)); }
      aantal(Object.keys(d.taken).length, 'taak klaar', 'taken klaar');
      aantal(d.weg.length, 'taak niet voor jou', 'taken niet voor jou');
      aantal(d.brieven.length, 'brief', 'brieven');
      aantal(d.kiezen.dagen.length, 'open dag', 'open dagen');
      aantal(d.kiezen.opties.length, 'opleiding met je scores', 'opleidingen met je scores');
      aantal(d.kiezen.vragen.length, 'vraag om mee te nemen', 'vragen om mee te nemen');
      aantal(Object.keys(d.map).length, 'vinkje in je mapje', 'vinkjes in je mapje');
      if (d.instellingen.dag) delen.push('de dag van je laatste bezoek (voor de kalender)');
      if (!delen.length) delen.push('nog niets over jou');
      standP.textContent = (x.blijvend ? 'Op dit toestel staat: ' : 'Tot je dit tabblad sluit, staat hier: ') + delen.join(', ') + '.' +
        (d.instellingen.laatsteExport ? ' Laatste kopie: ' + Tijdlijn.nlDatum(Tijdlijn.leesDatum(d.instellingen.laatsteExport)) + '.' : '');
    }
    doc.getElementById('ik-export').addEventListener('click', function () {
      var x = App18.lees(); if (!x) return;
      x.data.instellingen.laatsteExport = App18.vandaagIso();
      App18.schrijf(x.data, x.blijvend);
      var bestand = JSON.stringify({ app: 'rond18', gemaakt: App18.vandaagIso(), gegevens: x.data }, null, 1);
      try {
        var a = doc.createElement('a');
        a.href = URL.createObjectURL(new Blob([bestand], { type: 'application/json' }));
        a.download = 'mijn-lijst-kopie.json';
        doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
        meld(status, 'Kopie gedownload. Bewaar hem goed: er staat je geboortemaand en je school in.');
      } catch (e) { meld(status, 'Downloaden lukte niet in deze browser.'); }
      toon();
    });
    doc.getElementById('ik-import').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 50000) { meld(status, 'Dit bestand is te groot. Kies de kopie die je eerder downloadde.'); e.target.value = ''; return; }
      var lezer = new FileReader();
      lezer.onload = function () {
        var o = null;
        try { o = JSON.parse(String(lezer.result)); } catch (er) { o = null; }
        var d = o && o.app === 'rond18' ? App18.vul(o.gegevens) : null;
        if (!d || !App18.geldig(d)) { meld(status, 'Dit bestand is geen geldige kopie. Er is niets veranderd.'); e.target.value = ''; return; }
        /* Brieven: de titel komt uit onze eigen inhoud, niet uit het bestand. Een onbekende brief zetten we niet terug. */
        var bekend = TAKEN.brieven || {};
        if (d.brieven.some(function (b) { return !Object.prototype.hasOwnProperty.call(bekend, b.id); })) {
          meld(status, 'In deze kopie staat een brief die deze app niet kent. Er is niets veranderd.'); e.target.value = ''; return;
        }
        d.brieven.forEach(function (b) { b.titel = String(bekend[b.id]).slice(0, 120); });
        var oud = App18.lees();
        if (App18.schrijf(d, oud ? oud.blijvend : true)) meld(status, 'Je kopie staat terug. Kijk bij Mijn lijst.');
        else meld(status, 'Terugzetten lukte niet in deze browser.');
        e.target.value = '';
        toon(); tekenIk();
      };
      lezer.onerror = function () { meld(status, 'Het bestand lezen lukte niet.'); };
      lezer.readAsText(file);
    });
    var wis = doc.getElementById('ik-wisknop'), vraag = doc.getElementById('ik-wisvraag');
    wis.addEventListener('click', function () { vraag.hidden = false; doc.getElementById('ik-wisnee').focus(); });
    doc.getElementById('ik-wisnee').addEventListener('click', function () { vraag.hidden = true; wis.focus(); });
    doc.getElementById('ik-wisja').addEventListener('click', function () {
      App18.wis(); vraag.hidden = true; wis.focus();
      meld(doc.getElementById('ik-wisstatus'), 'Alles is gewist van dit toestel. Afspraken in je agenda en downloads wis je zelf.');
      toon(); tekenIk();
    });
    toon();
    return toon;
  }

  toonStand = gegevens();
  tekenIk();
  if (/^#(mapje|geld)$/.test(location.hash)) { var h = doc.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
})();
