/* App rond je 18e: de schermen Mijn lijst, Je lijst in 1 minuut, een taak en Ik (ui.js).
   Gegenereerd door tools/app_html.py uit tools/app_ui.js. Gebruikt TAKEN (taken.js), Tijdlijn (tijdlijn.js), Ics (ics.js)
   en App18 (app.js). Alles gebeurt in deze browser. Er gaat niets naar ons. */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var scherm = body.getAttribute('data-scherm'), diepte = +body.getAttribute('data-diepte') || 0;
  var P = new Array(diepte + 1).join('../');
  var TAAK = {};
  (TAKEN.taken || []).forEach(function (t) { TAAK[t.id] = t; });
  var AANMOEDIGING = ['Lekker bezig!', 'Weer eentje geregeld.', 'Goed zo, dat scheelt gedoe later.', 'Top. Door naar de volgende.', 'Netjes!'];

  function el(tag, cls, tekst) { var e = doc.createElement(tag); if (cls) e.className = cls; if (tekst != null) e.textContent = tekst; return e; }
  function meld(plek, tekst) { if (!plek) return; plek.textContent = ''; setTimeout(function () { plek.textContent = tekst; }, 50); }
  function vandaag() { var v = new Date(); return new Date(v.getFullYear(), v.getMonth(), v.getDate()); }
  function stand() { var x = App18.lees(); return x && x.data.profiel ? x : null; }

  /* ---------- agenda ---------- */
  function afspraken(items, neutraal) {
    var v = vandaag(), uit = [], nr = 0;
    items.forEach(function (x) {
      var d = Tijdlijn.agendaDatum(x, v);
      if (!d) return;
      nr++;
      var t = x.taak, stil = neutraal || t.gevoelig;
      var link = t.link ? ' Officieel: ' + t.link.url + '.' : '';
      uit.push({
        datum: d, vooraf: x.hard ? 7 : 0,
        titel: stil ? 'Iets regelen (' + nr + ')' : x.titel || t.titel,
        tekst: (stil ? 'Kijk bij punt ' + nr + ' in je lijst. ' : x.wanneer + link + ' ') +
          'Deze afspraak is gemaakt op ' + Tijdlijn.nlDatum(v) + ' en wordt niet bijgewerkt. ' + Ics.SLOT
      });
    });
    return uit;
  }
  function downloadAgenda(items, neutraal, status, naam) {
    try {
      var a = afspraken(items, neutraal);
      if (!a.length) { meld(status, 'Er is geen datum om in je agenda te zetten.'); return; }
      var ics = Ics.kalender(a, { neutraal: neutraal, nu: new Date(), rnd: Ics.willekeurig });
      Ics.download(doc, ics.tekst, naam);
      meld(status, a.length === 1 ? 'Agendabestand gemaakt. Open het om de afspraak in je agenda te zetten.' :
        a.length + ' afspraken gemaakt. Open het bestand om ze in je agenda te zetten.');
    } catch (e) { meld(status, 'Het agendabestand maken lukte niet in deze browser.'); }
  }

  /* ---------- afvinken ---------- */
  function zetKlaar(id, klaar) {
    var x = App18.lees(); if (!x) return false;
    var d = x.data;
    if (id.indexOf('brief-') === 0) {
      d.brieven.forEach(function (b) { if ('brief-' + b.id === id) b.klaar = klaar; });
    } else if (klaar) d.taken[id] = { klaar: App18.vandaagIso() };
    else delete d.taken[id];
    return App18.schrijf(d, x.blijvend);
  }

  /* ---------- profiel aanpassen vanuit een taak ---------- */
  var NA = { mbo: 'mbo', havo: 'havo', hbo: 'hbo', wo: 'universiteit', werk: 'werken', weetniet: 'weet nog niet' };
  function zetProfiel(veld, waarde) {
    var x = App18.lees(); if (!x || !x.data.profiel) return false;
    x.data.profiel[veld] = waarde;
    return App18.schrijf(x.data, x.blijvend);
  }
  /* Een vraag bij een taak (bijvoorbeeld: heeft je studie een numerus fixus?). Het antwoord gaat naar je profiel op dit toestel. */
  function vraagVak(x) {
    var v = x.taak.vraag; if (!v) return null;
    var box = el('div', 'vraag'), p = el('p', 'vraag-tekst', v.tekst), rij = el('div', 'acties');
    p.id = 'vr-' + x.id; box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', p.id);
    box.appendChild(p);
    v.opties.forEach(function (o) {
      var b = el('button', 'bel', o[1]); b.type = 'button';
      b.setAttribute('data-vraag', v.veld); b.setAttribute('data-waarde', o[0]);
      rij.appendChild(b);
    });
    box.appendChild(rij);
    return box;
  }

  /* ---------- Mijn lijst ---------- */
  function profielZin(p, r) {
    var delen = [(r.m18 <= vandaag() ? 'Je bent 18 geworden in ' : 'Je wordt 18 in ') + Tijdlijn.nlMaand(r.m18),
      p.school === 'werk' ? 'je werkt' : Tijdlijn.schoolTekst(p)];
    if (p.daarna) delen.push('daarna: ' + NA[p.daarna]);
    if (p.fixus === 'ja') delen.push('studie met numerus fixus');
    if (p.bijbaan === 'ja') delen.push('bijbaan');
    return delen.join(', ') + '.';
  }
  function kaart(x, rd) {
    var t = x.taak, titel = x.titel || t.titel, li = el('li', 'taak' + (x.klaar ? ' is-klaar' : '')), kop = el('div', 'taak-kop');
    li.id = 't-' + x.id;
    kop.insertAdjacentHTML('beforeend', (TAKEN.iconen[t.icoon] || TAKEN.iconen.kalender)); /* vaste svg uit de build */
    var h = el('h3'), a = el('a', null, titel);
    a.href = x.brief ? P + 'brief/' + x.brief.id + '/' : P + 'taak/' + t.id + '/';
    h.appendChild(a); kop.appendChild(h); li.appendChild(kop);
    if (t.kort) li.appendChild(el('p', null, t.kort));
    if (t.woord) li.appendChild(el('p', 'woord', t.woord));
    li.appendChild(el('p', 'wanneer', (x.voorbij ? 'Deze datum is voorbij. ' : '') + x.wanneer));
    if (x.voorbij && t.voorbij) li.appendChild(el('p', null, t.voorbij));
    if (t.geld && !x.klaar) li.appendChild(el('p', 'label geld', 'Kost geld als je het mist'));
    if (x.verouderd) li.appendChild(el('p', 'label oud', 'Misschien verouderd: kijk op de officiële site'));
    var det = el('details'), sum = el('summary', null, 'Waarom zie ik dit?');
    det.appendChild(sum); det.appendChild(el('p', null, x.waarom)); li.appendChild(det);
    if (rd.opslag && !x.klaar) { var vr = vraagVak(x); if (vr) li.appendChild(vr); }
    var acties = el('div', 'acties');
    if (rd.opslag) {
      var lab = el('label', 'vink'), cb = el('input');
      cb.type = 'checkbox'; cb.checked = x.klaar; cb.setAttribute('data-id', x.id); cb.setAttribute('autocomplete', 'off');
      cb.setAttribute('aria-label', 'Klaar: ' + titel);
      lab.appendChild(cb); lab.appendChild(doc.createTextNode(' Klaar'));
      acties.appendChild(lab);
    }
    if (!x.klaar && Tijdlijn.agendaDatum(x, vandaag())) {
      var knop = el('button', 'bel', 'In mijn agenda');
      knop.type = 'button'; knop.setAttribute('data-ics', x.id); knop.setAttribute('aria-label', 'In mijn agenda: ' + titel);
      acties.appendChild(knop);
    }
    li.appendChild(acties);
    return li;
  }

  function toonLijst(focusId, beloning) {
    var sec = doc.getElementById('mijn'); if (!sec) return;
    var x = stand();
    var losseBrieven = !x && App18.lees();
    if (!x && !(losseBrieven && losseBrieven.data.brieven.length)) { sec.hidden = true; return; }
    doc.getElementById('welkom').hidden = !!x;
    var alle = doc.getElementById('alle');
    var p = x ? x.data.profiel : null;
    var data = (x || losseBrieven).data;
    var r = p ? Tijdlijn.maak(p, TAKEN, vandaag(), data.taken, data.brieven) : null;
    sec.textContent = '';
    var rij = el('div', 'kop-rij'), h1 = el('h1', null, 'Jouw lijst'); h1.id = 'mijn-kop'; h1.tabIndex = -1;
    rij.appendChild(h1);
    var aanpas = el('a', null, p ? 'Antwoorden aanpassen' : 'Maak je lijst'); aanpas.href = 'start/'; rij.appendChild(aanpas);
    sec.appendChild(rij);
    if (!r) { /* alleen brieven, nog geen profiel */
      r = { items: [], groepen: [], voortgang: { klaar: 0, totaal: 0 }, vandaagLijst: [], volgende: null };
      data.brieven.forEach(function (b) {
        var d = Tijdlijn.leesDatum(b.datum);
        r.items.push({ id: 'brief-' + b.id, brief: b, taak: { titel: b.titel, icoon: 'post', gevoelig: true }, start: d, eind: d, hard: true,
          voorbij: d < vandaag(), wanneer: 'Laatste dag op je brief: ' + Tijdlijn.nlDatum(d) + '. De datum op je brief gaat voor.',
          waarom: 'Je zette deze brief zelf in je lijst.', klaar: b.klaar });
      });
      r.groepen = [{ sleutel: 'brieven', titel: 'Je brieven', items: r.items }];
      r.voortgang = { klaar: r.items.filter(function (i) { return i.klaar; }).length, totaal: r.items.length };
      var cta = el('p'); var ca = el('a', 'knop groot-knop', 'Maak je lijst rond je 18e (1 minuut)'); ca.href = 'start/'; cta.appendChild(ca); sec.appendChild(cta);
    } else {
      sec.appendChild(el('p', 'klein', profielZin(p, r)));
      if (r.leeftijd < 16) sec.appendChild(el('p', 'uitleg', 'Deze lijst is gemaakt voor jongeren van 17 tot 19. Veel taken komen voor jou pas later. Dat is prima: kijk er volgend jaar weer.'));
      if (r.leeftijd > 20) sec.appendChild(el('p', 'uitleg', 'Deze lijst is gemaakt voor jongeren van 17 tot 19. Sommige taken heb je misschien al lang geregeld. Vink ze af.'));
    }
    if (!x || !x.blijvend) {
      sec.appendChild(el('p', 'uitleg', x ? 'Je koos Alleen nu: je lijst is weg als je dit tabblad sluit. Bewaren kan bij Antwoorden aanpassen.' :
        'Je brieven staan op dit toestel. Wissen kan bij Ik.'));
    }
    /* voortgang met een kleine beloning */
    var vg = el('div', 'voortgang'), n = r.voortgang;
    vg.appendChild(el('p', 'groot', n.klaar + ' van ' + n.totaal + ' geregeld'));
    var bk = el('div', 'balkje'); bk.setAttribute('aria-hidden', 'true'); var sp = el('span'); bk.appendChild(sp); vg.appendChild(bk);
    var toast = el('p', 'toast'); toast.setAttribute('role', 'status'); toast.id = 'toast'; vg.appendChild(toast);
    sec.appendChild(vg);
    setTimeout(function () { sp.style.width = (n.totaal ? Math.round(100 * n.klaar / n.totaal) : 0) + '%'; }, 30);
    if (n.totaal && n.klaar === n.totaal) sec.appendChild(el('p', 'feest', 'Alles op je lijst is geregeld. Knap gedaan!'));
    /* Vandaag */
    if (r.vandaagLijst.length || r.volgende) {
      var vd = el('section', 'vandaag'); vd.setAttribute('aria-labelledby', 'vandaag-kop');
      var vh = el('h2', null, 'Vandaag'); vh.id = 'vandaag-kop'; vd.appendChild(vh);
      if (r.vandaagLijst.length) {
        vd.appendChild(el('p', null, 'Begin hiermee:'));
        var ol = el('ol');
        r.vandaagLijst.forEach(function (i) { var li = el('li'), a = el('a', null, i.titel || i.taak.titel); a.href = '#t-' + i.id; li.appendChild(a); ol.appendChild(li); });
        vd.appendChild(ol);
      }
      if (r.volgende) {
        var vt = r.volgende.titel || r.volgende.taak.titel, vdat = Tijdlijn.nlDatum(r.volgende.eind);
        vd.appendChild(el('p', 'deadline', 'Eerstvolgende datum: ' + vt + (vt.indexOf(vdat) >= 0 ? '.' : ', uiterlijk ' + vdat + '.')));
      }
      sec.appendChild(vd);
    }
    if (x && !r.vandaagLijst.length && r.terug) {
      sec.appendChild(el('p', 'uitleg', 'Nu hoef je niets te doen. Je volgende stap begint in ' + Tijdlijn.nlMaand(r.terug) +
        '. Zet je lijst in je agenda, dan krijg je een seintje.'));
    }
    if (r.verouderd) {
      var bo = el('p', 'balk'); bo.setAttribute('role', 'note');
      bo.textContent = 'Let op: een deel van deze lijst is misschien oud. We controleerden het voor het laatst op ' +
        Tijdlijn.nlDatum(Tijdlijn.leesDatum(TAKEN.gecontroleerd)) + '. Kijk bij elke taak op de officiële site.';
      sec.appendChild(bo);
    }
    /* tijdlijn */
    var tl = el('ol', 'tijdlijn'); tl.setAttribute('aria-label', 'Je tijdlijn');
    r.groepen.forEach(function (g) {
      var li = el('li', g.achttien ? 'achttien' : ''), h2 = el('h2', null, g.titel);
      li.appendChild(h2);
      if (g.achttien) li.appendChild(el('p', 'label achttien', 'Je wordt 18'));
      if (!g.items.length) li.appendChild(el('p', 'klein', 'Hier staat nu niets. Gefeliciteerd alvast!'));
      var ul = el('ul', 'taken');
      g.items.forEach(function (i) { ul.appendChild(kaart(i, { opslag: true })); });
      li.appendChild(ul);
      tl.appendChild(li);
    });
    sec.appendChild(tl);
    var tip = el('div', 'uitleg'); var tp = el('p'); tp.appendChild(doc.createTextNode('Brief gekregen en je snapt hem niet? '));
    var ta = el('a', null, 'Zoek hem op bij Brieven'); ta.href = 'brieven/'; tp.appendChild(ta); tp.appendChild(doc.createTextNode('.'));
    tip.appendChild(tp); sec.appendChild(tip);
    sec.insertAdjacentHTML('beforeend', AGENDA_ALLES_HTML());
    sec.hidden = false;
    if (alle) {
      var det = doc.getElementById('alle-det');
      if (!det && x) {
        det = el('details', 'kaart'); det.id = 'alle-det';
        var s2 = el('summary', null, 'Alle taken bekijken, ook die niet voor jou zijn');
        det.appendChild(s2);
        alle.parentNode.insertBefore(det, alle); det.appendChild(alle);
        alle.querySelector('h2').textContent = 'Alle taken';
      }
    }
    R = r;
    if (focusId) {
      var nieuw = doc.querySelector('[data-id="' + focusId + '"]');
      if (nieuw) nieuw.focus();
      if (beloning) {
        var nog = n.totaal - n.klaar;
        var nuKlaar = !r.vandaagLijst.length && nog;
        meld(doc.getElementById('toast'), !nog ? 'Alles geregeld!' : nuKlaar ? 'Alles wat nu moet, is geregeld.' + (r.terug ? ' Je volgende stap begint in ' + Tijdlijn.nlMaand(r.terug) + '.' : '') :
          AANMOEDIGING[n.klaar % AANMOEDIGING.length] + ' Nog ' + nog + ' te gaan.');
      }
    }
  }
  function AGENDA_ALLES_HTML() { return AGENDA_SJABLOON; }

  /* Eén keer koppelen: de lijst wordt bij elke wijziging opnieuw getekend in #mijn. */
  var R = null;
  function koppelLijst() {
    var sec = doc.getElementById('mijn'); if (!sec) return;
    sec.addEventListener('change', function (e) {
      var cb = e.target; if (!cb || !cb.getAttribute || !cb.getAttribute('data-id')) return;
      var id = cb.getAttribute('data-id');
      if (!zetKlaar(id, cb.checked)) { cb.checked = !cb.checked; meld(doc.getElementById('toast'), 'Opslaan lukte niet in deze browser.'); return; }
      var card = doc.getElementById('t-' + id);
      if (cb.checked && card) card.classList.add('net-klaar');
      var rustig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var aan = cb.checked;
      setTimeout(function () { toonLijst(id, aan); }, rustig || !aan ? 0 : 450);
    });
    sec.addEventListener('click', function (e) {
      if (!R) return;
      var t = e.target;
      var vb = t && t.closest ? t.closest('[data-vraag]') : null;
      if (vb) {
        if (!zetProfiel(vb.getAttribute('data-vraag'), vb.getAttribute('data-waarde'))) { meld(doc.getElementById('toast'), 'Opslaan lukte niet in deze browser.'); return; }
        toonLijst();
        var kopL = doc.getElementById('mijn-kop'); if (kopL) kopL.focus();
        meld(doc.getElementById('toast'), 'Je antwoord staat op dit toestel. Je lijst is aangepast.');
        return;
      }
      if (t && t.id === 'ag-alles') {
        downloadAgenda(R.items.filter(function (i) { return !i.klaar; }), doc.getElementById('ag-neutraal-alles').checked,
          doc.getElementById('ag-alles-status'), 'mijn-lijst.ics');
        return;
      }
      var k = t && t.closest ? t.closest('[data-ics]') : null;
      if (!k) return;
      var item = R.items.filter(function (i) { return i.id === k.getAttribute('data-ics'); })[0];
      if (item) downloadAgenda([item], false, doc.getElementById('ag-alles-status'), 'herinnering.ics');
    });
  }

  /* ---------- Je lijst in 1 minuut ---------- */
  function startScherm() {
    var f = doc.getElementById('pf'); if (!f) return;
    var maand = doc.getElementById('pf-maand'), jaar = doc.getElementById('pf-jaar'), lj = doc.getElementById('pf-leerjaar');
    var ljVak = doc.getElementById('pf-jaar-vak'), ljLabel = doc.getElementById('pf-leerjaar-label'), lwVak = doc.getElementById('pf-leerweg-vak');
    var fout = doc.getElementById('pf-fout'), gem = doc.getElementById('pf-gemeente'), fxVak = doc.getElementById('pf-fixus-vak');
    var bbVak = doc.getElementById('pf-bijbaan-vak');
    var nu = new Date().getFullYear();
    for (var j = nu - 23; j <= nu - 13; j++) { var o = el('option', null, String(j)); o.value = String(j); jaar.appendChild(o); }
    function radio(naam) { var r = f.querySelector('input[name="' + naam + '"]:checked'); return r ? r.value : ''; }
    function zetRadio(naam, w) { var r = f.querySelector('input[name="' + naam + '"][value="' + w + '"]'); if (r) r.checked = true; }
    /* Na het vmbo: mbo, havo, werken of weet nog niet. Hbo en universiteit pas na havo, vwo of mbo 4. */
    function naSchool() {
      var s = radio('school');
      Array.prototype.forEach.call(f.querySelectorAll('input[name="daarna"]'), function (r) {
        var weg = r.value === 'havo' ? s !== 'vmbo' : (r.value === 'hbo' || r.value === 'wo') && s === 'vmbo';
        r.closest('label').hidden = weg;
        if (weg && r.checked) r.checked = false;
      });
      var d = radio('daarna');
      fxVak.hidden = !(d === 'hbo' || (d === 'wo' && s !== 'havo' && s !== 'mbo'));
      bbVak.hidden = s === 'werk';
    }
    function leerjaren() {
      var s = radio('school'), max = Tijdlijn.SCHOOL[s] || 0, oud = lj.value;
      ljVak.hidden = !max; lwVak.hidden = s !== 'mbo';
      naSchool();
      ljLabel.textContent = s === 'mbo' ? 'Welk niveau?' : 'In welk leerjaar zit je?';
      while (lj.options.length > 1) lj.remove(1);
      for (var i = 1; i <= max; i++) { var o = el('option', null, (s === 'mbo' ? 'niveau ' : 'klas ') + i); o.value = String(i); lj.appendChild(o); }
      if (oud && +oud <= max) lj.value = oud;
    }
    f.addEventListener('change', function (e) { if (e.target.name === 'school') leerjaren(); if (e.target.name === 'daarna') naSchool(); });
    var x = App18.lees();
    if (x && x.data.profiel) {
      var p = x.data.profiel, g = p.geboren.split('-');
      jaar.value = g[0]; maand.value = g[1]; zetRadio('school', p.school); leerjaren();
      if (p.leerjaar) lj.value = String(p.leerjaar);
      ['leerweg', 'daarna', 'fixus', 'bijbaan', 'wonen'].forEach(function (k) { if (p[k]) zetRadio(k, p[k]); });
      if (p.gemeente) gem.value = p.gemeente;
    }
    leerjaren();
    function verkeerd(veld, tekst) {
      [maand, jaar, lj].forEach(function (v) { v.removeAttribute('aria-invalid'); });
      if (veld && veld.tagName === 'SELECT') veld.setAttribute('aria-invalid', 'true');
      fout.textContent = tekst;
      if (veld) veld.focus();
    }
    function verzamel() {
      var s = radio('school');
      if (!maand.value) return verkeerd(maand, 'Kies bij vraag 1 de maand waarin je geboren bent.');
      if (!jaar.value) return verkeerd(jaar, 'Kies bij vraag 1 het jaar waarin je geboren bent.');
      if (!s) return verkeerd(f.querySelector('input[name="school"]'), 'Kies bij vraag 2 wat je nu doet.');
      var max = Tijdlijn.SCHOOL[s];
      if (max && !lj.value) return verkeerd(lj, s === 'mbo' ? 'Kies bij vraag 2 je niveau.' : 'Kies bij vraag 2 je leerjaar.');
      if (s === 'mbo' && !radio('leerweg')) return verkeerd(f.querySelector('input[name="leerweg"]'), 'Kies bij vraag 2 je leerweg. Weet je het niet? Kies Weet ik niet.');
      var d = radio('daarna');
      var p = { geboren: jaar.value + '-' + maand.value, school: s, leerjaar: max ? +lj.value : null, leerweg: s === 'mbo' ? radio('leerweg') : null,
        daarna: d, fixus: fxVak.hidden ? '' : radio('fixus'), bijbaan: s === 'werk' ? '' : radio('bijbaan'), wonen: radio('wonen'), gemeente: gem.value };
      if (!Tijdlijn.geldigProfiel(p)) return verkeerd(null, 'Er klopt iets niet. Kijk je antwoorden nog eens na.');
      fout.textContent = '';
      return p;
    }
    function bewaar(blijvend) {
      var p = verzamel(); if (!p) return;
      var y = App18.lees(), d = y ? y.data : App18.leeg(), eerste = !d.profiel;
      d.profiel = p;
      if (!App18.schrijf(d, blijvend)) {
        verkeerd(null, 'Je browser laat ons niets bewaren, ook niet voor even. Je kunt alle taken wel lezen op de startpagina.');
        return;
      }
      if (!eerste || !alGeregeld(p, d, blijvend)) location.href = '../#mijn';
    }
    /* Eerste keer: "Wat heb je al geregeld?" Eén scherm met vinkjes, zodat je lijst begint met wat al klaar is. */
    function alGeregeld(p, d, blijvend) {
      var vak = doc.getElementById('pf-al'), lijst = doc.getElementById('pf-al-lijst');
      if (!vak || !lijst) return false;
      var grens = new Date(vandaag().getFullYear(), vandaag().getMonth() + 2, vandaag().getDate());
      var items = Tijdlijn.maak(p, TAKEN, vandaag(), d.taken, []).items.filter(function (i) {
        return !i.klaar && !i.taak.info && i.start && i.start <= grens;
      });
      if (!items.length) return false;
      lijst.textContent = '';
      items.forEach(function (i) {
        var li = el('li'), lab = el('label', 'vink'), cb = el('input');
        cb.type = 'checkbox'; cb.value = i.id; cb.setAttribute('autocomplete', 'off');
        lab.appendChild(cb); lab.appendChild(doc.createTextNode(' ' + (i.titel || i.taak.titel)));
        li.appendChild(lab); lijst.appendChild(li);
      });
      f.hidden = true; vak.hidden = false;
      var kop = doc.getElementById('pf-al-kop'); if (kop) kop.focus();
      function verder(opslaan) {
        if (opslaan) {
          var x = App18.lees(); if (!x) { location.href = '../#mijn'; return; }
          Array.prototype.forEach.call(lijst.querySelectorAll('input:checked'), function (cb) { x.data.taken[cb.value] = { klaar: App18.vandaagIso() }; });
          App18.schrijf(x.data, x.blijvend);
        }
        location.href = '../#mijn-start';
      }
      doc.getElementById('pf-al-klaar').addEventListener('click', function () { verder(true); });
      doc.getElementById('pf-al-over').addEventListener('click', function () { verder(false); });
      return true;
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); bewaar(true); });
    doc.getElementById('pf-nu').addEventListener('click', function () { bewaar(false); });
    f.hidden = false;
  }

  /* ---------- een taak ---------- */
  function taakScherm() {
    var vak = doc.getElementById('persoonlijk'); if (!vak) return;
    var id = vak.getAttribute('data-taak'), t = TAAK[id], x = stand();
    if (!t) return;
    if (!x) {
      var p0 = el('p'); p0.appendChild(doc.createTextNode('Wil je zien wanneer dit voor jou is? '));
      var a0 = el('a', null, 'Maak je lijst in 1 minuut'); a0.href = P + 'start/'; p0.appendChild(a0); p0.appendChild(doc.createTextNode('.'));
      vak.appendChild(p0); return;
    }
    var r = Tijdlijn.maak(x.data.profiel, TAKEN, vandaag(), x.data.taken, []);
    var item = r.items.filter(function (i) { return i.id === id; })[0];
    vak.appendChild(el('h2', null, 'Voor jou'));
    if (!item) { vak.appendChild(el('p', null, 'Met jouw antwoorden staat deze taak niet op je lijst. Klopt dat niet? Pas je antwoorden aan.')); return; }
    vak.appendChild(el('p', 'groot', (item.voorbij ? 'Deze datum is voorbij. ' : '') + item.wanneer));
    vak.appendChild(el('p', null, item.waarom));
    var vr = !item.klaar && vraagVak(item);
    if (vr) {
      vr.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-vraag]') : null; if (!b) return;
        var st2 = vak.querySelector('[role=status]');
        if (!zetProfiel(b.getAttribute('data-vraag'), b.getAttribute('data-waarde'))) { meld(st2, 'Opslaan lukte niet in deze browser.'); return; }
        vr.hidden = true;
        meld(st2, 'Je antwoord staat op dit toestel. Kijk bij Mijn lijst: je lijst is aangepast.');
      });
      vak.appendChild(vr);
    }
    if (item.verouderd) vak.appendChild(el('p', 'label oud', 'Misschien verouderd: kijk op de officiële site'));
    var acties = el('div', 'acties'), lab = el('label', 'vink'), cb = el('input');
    cb.type = 'checkbox'; cb.checked = item.klaar; cb.id = 'tk-klaar'; cb.setAttribute('autocomplete', 'off');
    lab.appendChild(cb); lab.appendChild(doc.createTextNode(' Klaar')); acties.appendChild(lab);
    var st = el('p'); st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');
    if (Tijdlijn.agendaDatum(item, vandaag())) {
      var k = el('button', 'bel', 'In mijn agenda'); k.type = 'button';
      k.addEventListener('click', function () { downloadAgenda([item], false, st, 'herinnering.ics'); });
      acties.appendChild(k);
    }
    cb.addEventListener('change', function () {
      if (!zetKlaar(id, cb.checked)) { cb.checked = !cb.checked; meld(st, 'Opslaan lukte niet in deze browser.'); return; }
      meld(st, cb.checked ? AANMOEDIGING[0] + ' Staat op klaar in je lijst.' : 'Staat weer open in je lijst.');
    });
    vak.appendChild(acties); vak.appendChild(st);
  }

  /* ---------- Ik ---------- */
  function ikScherm() {
    var standP = doc.getElementById('ik-stand'); if (!standP) return;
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
      delen.push(Object.keys(d.taken).length + ' taken afgevinkt');
      delen.push(d.brieven.length + (d.brieven.length === 1 ? ' brief' : ' brieven'));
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
        var d = o && o.app === 'rond18' ? o.gegevens : null;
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
        toon();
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
      toon();
    });
    toon();
  }

  var AGENDA_SJABLOON = "<div id=\"agenda-alles\" class=\"kaart\"><h2>In je eigen agenda</h2><p class=\"klein\">Je krijgt een bestand voor je agenda (Google, Apple, Outlook). Het wordt op dit toestel gemaakt. Er gaat niets naar ons.</p><p><label class=\"vink\"><input type=\"checkbox\" id=\"ag-neutraal-alles\" autocomplete=\"off\"> Gewone titels, zoals „Iets regelen (1)”, zodat niemand in je agenda ziet waar het over gaat</label></p><p><button type=\"button\" class=\"bel breed\" id=\"ag-alles\">Zet alles in mijn agenda</button></p><p class=\"klein\">Let op: afspraken in je agenda worden niet bijgewerkt. De datum op je brief of de officiële site gaat voor. Je agenda kan in de cloud staan of gedeeld zijn: kijk in de instellingen van je agenda.</p><p id=\"ag-alles-status\" role=\"status\" aria-live=\"polite\"></p></div>";
  if (scherm === 'lijst' && doc.getElementById('mijn')) { koppelLijst(); toonLijst(); }
  if (doc.getElementById('pf')) startScherm();
  if (doc.getElementById('persoonlijk')) taakScherm();
  if (scherm === 'ik') ikScherm();
  if (location.hash === '#mijn' || location.hash === '#mijn-start') { var h = doc.getElementById('mijn-kop'); if (h) h.focus(); }
  if (location.hash === '#mijn-start' && R) {
    var tel = R.voortgang;
    meld(doc.getElementById('toast'), tel.klaar ? 'Goed begin: ' + tel.klaar + ' van ' + tel.totaal + ' heb je al geregeld.' : 'Je lijst staat klaar. Begin bovenaan.');
  }
})();
