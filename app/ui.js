/* App rond je 18e: de schermen Mijn lijst, Je antwoorden en een taak (ui.js).
   Gegenereerd door tools/app_html.py uit tools/app_ui.js. Gebruikt TAKEN (taken.js), Tijdlijn, Ics, Groei, Deel en App18 (app.js).
   Alles gebeurt in deze browser. Er gaat niets naar ons. */
(function () {
  'use strict';
  var doc = document, body = doc.body, D = Deel, el = D.el, meld = D.meld, vandaag = D.vandaag, P = D.P;
  var scherm = body.getAttribute('data-scherm');
  var TAAK = {};
  (TAKEN.taken || []).forEach(function (t) { TAAK[t.id] = t; });
  var AANMOEDIGING = ['Weer eentje geregeld.', 'Goed zo, dat scheelt gedoe later.', 'Top. Door naar de volgende.', 'Netjes!', 'Lekker bezig!'];
  var MAAT = { klein: 'Klein klusje', zitten: 'Even voor zitten', dagen: 'Duurt een paar dagen' };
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
    var tekst;
    try {
      var a = afspraken(items, neutraal);
      if (!a.length) tekst = 'Er is geen datum om in je agenda te zetten.';
      else {
        var ics = Ics.kalender(a, { neutraal: neutraal, nu: new Date(), rnd: Ics.willekeurig });
        Ics.download(doc, ics.tekst, naam);
        tekst = a.length === 1 ? 'Agendabestand gemaakt. Open het om de afspraak in je agenda te zetten.' :
          a.length + ' afspraken gemaakt. Open het bestand om ze in je agenda te zetten.';
      }
    } catch (e) { tekst = 'Het agendabestand maken lukte niet in deze browser.'; }
    if (status) meld(status, tekst); else D.toast(tekst);
  }

  /* ---------- wijzigen ---------- */
  function zetKlaar(id, klaar) {
    if (!App18.lees()) return false;
    return D.pas(function (d) {
      if (id.indexOf('brief-') === 0) d.brieven.forEach(function (b) { if ('brief-' + b.id === id) b.klaar = klaar; });
      else if (klaar) d.taken[id] = { klaar: App18.vandaagIso() };
      else delete d.taken[id];
    });
  }
  function zetProfiel(veld, waarde) {
    if (!stand()) return false;
    return D.pas(function (d) { d.profiel[veld] = waarde; });
  }
  var MIS = 'Opslaan lukte niet in deze browser.';

  /* Een vraag bij een taak (bijvoorbeeld: heeft je studie een numerus fixus?). Het antwoord gaat naar je profiel op dit toestel. */
  function vraagVak(x) {
    var v = x.taak.vraag; if (!v) return null;
    var p = el('p.vraag-tekst', v.tekst), rij = el('div.acties'); p.id = 'vr-' + x.id;
    v.opties.forEach(function (o) { rij.appendChild(D.knop('bel', o[1], null, { 'data-vraag': v.veld, 'data-waarde': o[0] })); });
    return el('div.vraag', [p, rij], { role: 'group', 'aria-labelledby': p.id });
  }

  /* ---------- een taak op de lijst ---------- */
  function kaart(x, rd) {
    var t = x.taak, titel = x.titel || t.titel, open = rd.eerste && !x.klaar;
    var li = el('li.taak' + (x.klaar ? '.is-klaar' : '') + (open ? '.eerste' : '') + (rd.nieuw && rd.nieuw[x.id] ? '.nieuw' : ''));
    li.id = 't-' + x.id;
    var cb = el('input', null, { type: 'checkbox', 'data-id': x.id, autocomplete: 'off', 'aria-label': 'Klaar: ' + titel }); cb.checked = x.klaar;
    var naar = x.brief ? P + 'brief/' + x.brief.id + '/' : P + 'taak/' + t.id + '/';
    var labels = el('p.labels', [
      t.geld && !x.klaar ? el('span.label.geld', 'Kost geld als je het mist') : null,
      MAAT[t.maat] && !x.klaar ? el('span.label.maat', MAAT[t.maat]) : null,
      x.verouderd ? el('span.label.oud', 'Misschien verouderd: kijk op de officiële site') : null]);
    var tekst = el('div.taak-tekst', [
      el('h3', [el('a', titel, { href: naar })]),
      x.klaar ? null : el('p.wanneer', (x.voorbij ? 'Deze datum is voorbij. ' : '') + x.wanneer),
      labels.childNodes.length ? labels : null]);
    li.appendChild(el('div.taak-rij', [el('label.vinkrond', [cb, el('span')]), tekst]));
    if (x.klaar) return li;
    var lijf = [];
    if (t.kort) lijf.push(el('p', t.kort));
    if (t.woord) lijf.push(el('p.woord', t.woord));
    if (x.voorbij && t.voorbij) lijf.push(el('p', t.voorbij));
    var acties = el('div.acties', [
      open ? el('a.bel.vol', x.brief ? 'Naar de brief' : 'Zo doe je het', { href: naar, 'aria-label': (x.brief ? 'Naar de brief: ' : 'Zo doe je het: ') + titel }) : null,
      Tijdlijn.agendaDatum(x, vandaag()) ? D.knop('bel', 'In mijn agenda', null, { 'data-ics': x.id, 'aria-label': 'In mijn agenda: ' + titel }) : null]);
    var waarom = el('p.klein.waarom', x.waarom);
    var weg = !x.brief && rd.profiel ? D.knop('tekstknop', 'Niet voor mij', null, { 'data-weg': x.id, 'aria-label': 'Niet voor mij: ' + titel }) : null;
    var vr = rd.profiel ? vraagVak(x) : null;
    if (open) {
      lijf.forEach(function (e) { li.appendChild(e); });
      if (vr) li.appendChild(vr);
      li.appendChild(acties);
      li.appendChild(el('details.meer', [el('summary', 'Waarom zie ik dit?'), waarom, weg]));
    } else {
      if (vr) li.appendChild(vr);
      li.appendChild(el('details.meer', [el('summary', 'Meer', { 'aria-label': 'Meer over: ' + titel })].concat(lijf, [waarom, acties, weg])));
    }
    return li;
  }

  /* ---------- bovenaan: hoe lang nog ---------- */
  function kopblok(p, d) {
    var v = vandaag(), m18 = Tijdlijn.maand18(p), n = Groei.nogDagen(m18, v), vorig = Tijdlijn.leesDatum(d.instellingen.dag || ''), scheur = null;
    if (n > 0 && vorig && vorig < v) scheur = Groei.nogDagen(m18, vorig);
    var h1 = el('h1#mijn-kop', Groei.wanneer18(m18, v)); h1.tabIndex = -1;
    var o = Groei.opbrengst(D.S, p, v), heeft = o.nu.filter(function (x) { return d.taken[x.taak]; });
    var rest = o.nu.filter(function (x) { return !d.taken[x.taak]; });
    var geld = null;
    if (heeft.length && heeft.length === o.nu.length) geld = el('p.geldregel', 'Je hebt alles aangevraagd waar je per maand geld voor kunt krijgen.');
    else if (rest.length) geld = el('p.geldregel', ['Nog aan te vragen: tot ', el('strong', Groei.euro(rest.reduce(function (s, x) { return s + Groei.getal(x.bedrag); }, 0)) + ' per maand'), '. ', D.link('ik/#geld', 'Bekijk')]);
    return el('div.telkop', [D.blad(n > 0 ? 'nog' : 'je bent', n > 0 ? n : 18, n > 0 ? (n === 1 ? 'dag' : 'dagen') : 'jaar', { scheur: scheur }),
      el('div', [h1, el('p' + (n > 0 ? '.vh' : '.lead'), Groei.telZin(m18, v)), geld])]);
  }
  /* De eerstvolgende open dag: op de dag zelf met je vragen erbij. */
  function dagStrook(d) {
    var x = Groei.dagen(d.kiezen.dagen, vandaag()).filter(function (y) { return y.stand === 'vandaag' || (y.stand === 'straks' && y.over <= 21) || (y.stand === 'voorbij' && y.over >= -14); })[0];
    if (!x) return null;
    var wat = Groei.naamVan(D.S, x.dag.soort) + ': ' + x.dag.naam;
    return el('a.strook' + (x.stand === 'vandaag' ? '.vandaag' : ''), [el('strong', x.stand === 'voorbij' ? 'Hoe was het?' : x.stand === 'vandaag' ? 'Vandaag' : 'Nog ' + x.over + (x.over === 1 ? ' dag' : ' dagen')),
      el('span', wat + (x.stand === 'vandaag' && x.dag.tijd ? ', ' + x.dag.tijd + ' uur' : ''))], { href: 'kiezen/#dagen' });
  }

  /* ---------- één vraag tegelijk om je lijst scherper te maken ---------- */
  function vragen(p) {
    var na = [['mbo', 'mbo'], ['havo', 'havo'], ['hbo', 'hbo'], ['wo', 'universiteit'], ['werk', 'werken'], ['weetniet', 'Weet ik nog niet']].filter(function (o) {
      return o[0] === 'havo' ? p.school === 'vmbo' : !((o[0] === 'hbo' || o[0] === 'wo') && p.school === 'vmbo');
    });
    return [
      { veld: 'daarna', als: p.school !== 'werk' && p.school !== 'anders', kop: 'Wat wil je na deze school?', winst: 'Dan zie je jouw aanmelddatum en je geld.', opties: na },
      { veld: 'bijbaan', als: p.school !== 'werk', kop: 'Heb je een bijbaan?', winst: 'Dan komen je loon en je belasting erbij.', opties: [['ja', 'Ja'], ['nee', 'Nee']] },
      { veld: 'wonen', als: true, kop: 'Waar woon je?', winst: 'Op jezelf? Dan kijken we ook naar huurtoeslag.', opties: [['thuis', 'Thuis'], ['kamers', 'Op kamers of zelf']] },
      { veld: 'gemeente', als: (TAKEN.gemeenten || []).length > 0, kop: 'In welke gemeente woon je?', winst: 'Dan staat bij Hulp meteen wie jou in de buurt kan helpen.', opties: null }
    ].filter(function (q) { return q.als && !p[q.veld]; });
  }
  function scherper(p, d) {
    var q = vragen(p).filter(function (x) { return d.instellingen.later.indexOf(x.veld) < 0; })[0];
    if (!q) return null;
    function antwoord(w) {
      var had = {}; (R ? R.items : []).forEach(function (i) { had[i.id] = 1; });
      if (!zetProfiel(q.veld, w)) { D.toast(MIS); return; }
      toonLijst(null, had);
      var n = R.items.filter(function (i) { return !had[i.id]; }).length;
      D.toast(n ? (n === 1 ? 'Er is 1 taak bij gekomen.' : 'Er zijn ' + n + ' taken bij gekomen.') : 'Bewaard op dit toestel.');
      D.focus(doc.querySelector('.scherper h2') || doc.getElementById('mijn-kop'));
    }
    var veld;
    if (q.opties) veld = D.keuze(q.kop, q.opties, antwoord);
    else {
      var sel = el('select', [el('option', 'Kies je gemeente', { value: '' })].concat(TAKEN.gemeenten.map(function (g) { return el('option', g[1], { value: g[0] }); }), [el('option', 'Staat er niet bij', { value: 'anders' })]), { 'aria-label': q.kop });
      veld = el('div.acties', [sel, D.knop('bel', 'Bewaar', function () { if (sel.value) antwoord(sel.value); else sel.focus(); })]);
    }
    return el('section.scherper', [el('h2', q.kop), el('p.klein', q.winst), veld,
      D.knop('tekstknop', 'Later', function () { D.pas(function (y) { y.instellingen.later.push(q.veld); }); toonLijst(); D.focus(doc.querySelector('.scherper h2') || doc.getElementById('mijn-kop')); }, { 'aria-label': 'Later: ' + q.kop })], { 'data-veld': q.veld });
  }

  /* ---------- waar of niet ---------- */
  function stelling() {
    var lijst = D.S.stellingen.filter(function (s) { return Groei.vers(s, vandaag()); });
    if (!lijst.length) return null;
    var nr = Math.floor(vandaag().getTime() / 864e5) % lijst.length, vak = el('section.stelling', null, { 'aria-labelledby': 'st-kop' });
    function toon(focus) {
      var s = lijst[nr % lijst.length], uit = el('div', null, { role: 'status', 'aria-live': 'polite' });
      vak.textContent = '';
      var h = el('h2#st-kop', 'Waar of niet waar?');
      function kies(w) {
        rij.textContent = '';
        uit.appendChild(el('p.uitslag' + (w === s.waar ? '.goed' : '.mis'), (w === s.waar ? 'Klopt. ' : 'Net andersom. ') + (s.waar ? 'Het is waar.' : 'Het is niet waar.')));
        uit.appendChild(el('p', s.uitleg));
        var b = (s.bron || []).map(function (id) { return D.S.bronnen[id]; }).filter(Boolean)[0];
        uit.appendChild(el('p.klein', [s.taak ? D.link('taak/' + s.taak + '/', 'Lees meer') : null, s.taak && b ? ' Bron: ' : b ? 'Bron: ' : null, b ? D.link(b.url, b.uitgever) : null]));
        rij.appendChild(D.knop('bel', 'Nog een', function () { nr++; toon(true); }));
      }
      var rij = el('div.acties', [D.knop('bel', 'Waar', function () { kies(true); }), D.knop('bel', 'Niet waar', function () { kies(false); })]);
      [h, el('p.zin', s.tekst), uit, rij].forEach(function (e) { vak.appendChild(e); });
      if (focus) D.focus(h);
    }
    toon();
    return vak;
  }

  /* ---------- Mijn lijst ---------- */
  var R = null;
  function toonLijst(focusId, had) {
    var sec = doc.getElementById('mijn'); if (!sec) return;
    var x = App18.lees(), p = x && x.data.profiel, alleenBrief = x && !p && x.data.brieven.length, welkom = doc.getElementById('welkom');
    welkom.hidden = !!p;
    if (!p && !alleenBrief) { sec.hidden = true; return; }
    var data = x.data, v = vandaag(), r;
    sec.textContent = ''; sec.hidden = false;
    if (p) r = Tijdlijn.maak(p, TAKEN, v, data.taken, data.brieven, data.weg);
    else { /* alleen brieven, nog geen profiel */
      var items = data.brieven.map(function (b) {
        var d = Tijdlijn.leesDatum(b.datum);
        return { id: 'brief-' + b.id, brief: b, titel: b.titel, taak: { titel: b.titel, gevoelig: true }, start: d, eind: d, hard: true, voorbij: d < v,
          wanneer: 'Laatste dag op je brief: ' + Tijdlijn.nlDatum(d) + '. De datum op je brief gaat voor.', waarom: 'Je zette deze brief zelf in je lijst.', klaar: b.klaar };
      });
      r = { items: items, groepen: [{ sleutel: 'brieven', titel: 'Je brieven', items: items }], weg: [], vandaagLijst: [], volgende: null, voortgang: { klaar: items.filter(function (i) { return i.klaar; }).length, totaal: items.length } };
    }
    R = r;
    var n = r.voortgang;
    if (p) {
      sec.appendChild(kopblok(p, data));
      var strook = dagStrook(data); if (strook) sec.appendChild(strook);
      if (r.leeftijd < 16) sec.appendChild(el('p.uitleg', 'Deze lijst is gemaakt voor jongeren van 17 tot 19. Veel taken komen voor jou pas later. Bij Kiezen kun je nu al rondkijken.'));
      if (r.leeftijd > 20) sec.appendChild(el('p.uitleg', 'Deze lijst is gemaakt voor jongeren van 17 tot 19. Sommige taken heb je misschien al lang geregeld. Vink ze af.'));
      if (!x.blijvend) sec.appendChild(el('p.uitleg', 'Alleen nu: je lijst is weg als je dit tabblad sluit.'));
    } else {
      sec.appendChild(el('h1#mijn-kop', 'Je brieven', { tabindex: '-1' }));
      sec.appendChild(el('p.klein', 'Je brieven staan alleen op dit toestel. Wissen kan bij Ik.'));
    }
    if (r.verouderd) sec.appendChild(el('p.balk', 'Let op: een deel van deze lijst is misschien oud. We controleerden het voor het laatst op ' +
      Tijdlijn.nlDatum(Tijdlijn.leesDatum(TAKEN.gecontroleerd)) + '. Kijk bij elke taak op de officiële site.', { role: 'note' }));
    /* voortgang: hoeveel er geregeld is, en je sleutels */
    var sl = D.mijnSleutels().filter(function (s) { return s.heb; });
    var bk = el('div.balkje', [el('span')], { 'aria-hidden': 'true' });
    sec.appendChild(el('div.voortgang', [el('div.vg-rij', [el('h2.groot', n.klaar + ' van ' + n.totaal + ' geregeld'),
      el('a.vg-sleutels', [el('span.vg-svg', sl.slice(-3).map(function (s) { return D.sleutel(s.id, true); })), el('span', sl.length === 1 ? '1 sleutel' : sl.length + ' sleutels')], { href: 'ik/' })]), bk]));
    setTimeout(function () { bk.firstChild.style.width = (n.totaal ? Math.round(100 * n.klaar / n.totaal) : 0) + '%'; }, 30);
    if (n.totaal && n.klaar === n.totaal) sec.appendChild(el('p.feest', 'Alles op je lijst is geregeld. Knap gedaan!'));
    if (p && !r.vandaagLijst.length && r.terug) {
      sec.appendChild(el('p.uitleg', 'Nu hoef je niets te doen. Je volgende stap begint in ' + Tijdlijn.nlMaand(r.terug) + '. Zet je lijst in je agenda, dan krijg je een seintje.'));
    }
    if (r.volgende) {
      var vt = r.volgende.titel || r.volgende.taak.titel, vdat = Tijdlijn.nlDatum(r.volgende.eind);
      sec.appendChild(el('p.deadline', 'Eerstvolgende datum: ' + vt + (vt.indexOf(vdat) >= 0 ? '.' : ', uiterlijk ' + vdat + '.')));
    }
    /* tijdlijn */
    var tl = el('ol.tijdlijn', null, { 'aria-label': 'Je tijdlijn' }), nieuw = {}, eerste = true;
    if (had) r.items.forEach(function (i) { if (!had[i.id]) nieuw[i.id] = 1; });
    r.groepen.forEach(function (g, gi) {
      var lijst = el('ul.taken');
      g.items.forEach(function (i) { lijst.appendChild(kaart(i, { profiel: !!p, eerste: eerste && g.sleutel === 'nu', nieuw: nieuw })); eerste = false; });
      if (!g.items.length) eerste = false;
      var li = el('li' + (g.achttien ? '.achttien' : '') + (g.sleutel === 'nu' ? '.nu' : ''), [el('h2', g.titel), g.achttien ? el('p.label.achttien', 'Je wordt 18') : null,
        g.items.length ? lijst : el('p.klein', 'Hier staat nu niets. Gefeliciteerd alvast!')]);
      if (g.sleutel === 'klaar') { /* klaar is klaar: dichtgeklapt, zodat je lijst korter wordt */
        var det = el('details.klaar-det', [el('summary', g.items.length === 1 ? 'Bekijk de taak die klaar is' : 'Bekijk ' + g.items.length + ' taken die klaar zijn'), lijst]);
        det.open = !!(focusId && g.items.some(function (i) { return i.id === focusId; }));
        li.appendChild(det);
      }
      tl.appendChild(li);
      if (p && gi === 0) { var q = scherper(p, data); if (q) tl.appendChild(el('li.vraag-li', [q])); }
    });
    sec.appendChild(tl);
    if (r.weg.length) {
      sec.appendChild(el('details.weg-det', [el('summary', r.weg.length === 1 ? '1 taak is niet voor jou' : r.weg.length + ' taken zijn niet voor jou'),
        el('ul.kaal', r.weg.map(function (i) { return el('li', [i.titel + ' ', D.knop('tekstknop', 'Terugzetten', null, { 'data-terug': i.id, 'aria-label': 'Terugzetten: ' + i.titel })]); }))]));
    }
    if (!p) sec.appendChild(el('p.klein', 'Hieronder kun je ook je eigen lijst rond je 18e maken.'));
    else { var st = stelling(); if (st) sec.appendChild(st); }
    sec.appendChild(el('p.uitleg', ['Brief gekregen en je snapt hem niet? ', D.link('brieven/', 'Zoek hem op bij Brieven'), '.']));
    sec.insertAdjacentHTML('beforeend', AGENDA_SJABLOON);
    if (p) sec.appendChild(el('p.klein.midden', [D.link('start/', 'Antwoorden aanpassen')]));
    if (p && data.instellingen.dag !== App18.vandaagIso()) D.pas(function (d) { d.instellingen.dag = App18.vandaagIso(); });
    if (focusId) { var f = doc.querySelector('[data-id="' + focusId + '"]'); if (f) f.focus(); }
  }

  /* Eén keer koppelen: de lijst wordt bij elke wijziging opnieuw getekend in #mijn. */
  function koppelLijst() {
    var sec = doc.getElementById('mijn');
    sec.addEventListener('change', function (e) {
      var cb = e.target, id = cb && cb.getAttribute && cb.getAttribute('data-id'); if (!id) return;
      var voor = D.mijnSleutels(), aan = cb.checked;
      if (!zetKlaar(id, aan)) { cb.checked = !aan; D.toast(MIS); return; }
      var card = doc.getElementById('t-' + id);
      if (aan && card) card.classList.add('net-klaar');
      setTimeout(function () {
        /* de focus gaat naar de volgende open taak, in de volgorde van het scherm */
        var rij = [], volg = null; R.groepen.forEach(function (g) { rij = rij.concat(g.items); });
        var i = rij.map(function (y) { return y.id; }).indexOf(id);
        if (aan) volg = rij.slice(i + 1).concat(rij.slice(0, i)).filter(function (y) { return !y.klaar; })[0];
        toonLijst(aan && volg ? volg.id : id);
        var n = R.voortgang, nog = n.totaal - n.klaar;
        if (!aan) { D.toast('Staat weer open.'); return; }
        D.sleutelToast(voor, !nog ? 'Alles geregeld!' : !R.vandaagLijst.length && R.terug ? 'Alles wat nu moet, is geregeld. Je volgende stap begint in ' + Tijdlijn.nlMaand(R.terug) + '.' :
          AANMOEDIGING[n.klaar % AANMOEDIGING.length] + ' Nog ' + nog + ' te gaan.', 'Nog ' + nog + ' te gaan.');
      }, D.rustig() || !aan ? 0 : 520);
    });
    sec.addEventListener('click', function (e) {
      if (!R || !e.target.closest) return;
      function bij(a) { var k = e.target.closest('[' + a + ']'); return k ? k.getAttribute(a) : null; }
      var vb = e.target.closest('[data-vraag]'), weg = bij('data-weg'), terug = bij('data-terug'), ics = bij('data-ics');
      if (vb) {
        var had = {}; R.items.forEach(function (i) { had[i.id] = 1; });
        if (!zetProfiel(vb.getAttribute('data-vraag'), vb.getAttribute('data-waarde'))) { D.toast(MIS); return; }
        toonLijst(null, had); D.focus(doc.getElementById('mijn-kop'));
        D.toast('Je antwoord staat op dit toestel. Je lijst is aangepast.');
      } else if (weg || terug) {
        D.pas(function (d) { d.weg = d.weg.filter(function (i) { return i !== (weg || terug); }); if (weg) d.weg.push(weg); });
        toonLijst(); D.focus(doc.getElementById('mijn-kop'));
        D.toast(weg ? 'Weg van je lijst. Terugzetten kan onderaan.' : 'Staat weer op je lijst.');
      } else if (e.target.id === 'ag-alles') {
        downloadAgenda(R.items.filter(function (i) { return !i.klaar; }), doc.getElementById('ag-neutraal-alles').checked, doc.getElementById('ag-alles-status'), 'mijn-lijst.ics');
      } else if (ics) {
        var item = R.items.filter(function (i) { return i.id === ics; })[0];
        if (item) downloadAgenda([item], false, null, 'herinnering.ics');
      }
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
    for (var j = nu - 23; j <= nu - 13; j++) { var o = el('option', String(j)); o.value = String(j); jaar.appendChild(o); }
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
      for (var i = 1; i <= max; i++) { var o = el('option', (s === 'mbo' ? 'niveau ' : 'klas ') + i); o.value = String(i); lj.appendChild(o); }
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
      if (!App18.schrijf(d, blijvend && App18.kanBlijven())) {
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
        var li = el('li'), lab = el('label.vink'), cb = el('input');
        cb.type = 'checkbox'; cb.value = i.id; cb.setAttribute('autocomplete', 'off');
        lab.appendChild(cb); lab.appendChild(doc.createTextNode(' ' + (i.taak.heb || i.titel || i.taak.titel)));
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
    var vak = doc.getElementById('persoonlijk'), id = vak.getAttribute('data-taak'), x = stand();
    if (!TAAK[id]) return;
    if (!x) { vak.appendChild(el('p', ['Wil je zien wanneer dit voor jou is? ', D.link('', 'Maak je lijst in 1 minuut'), '.'])); return; }
    var r = Tijdlijn.maak(x.data.profiel, TAKEN, vandaag(), x.data.taken, []);
    var item = r.items.filter(function (i) { return i.id === id; })[0];
    vak.appendChild(el('h2', 'Voor jou'));
    if (!item) { vak.appendChild(el('p', 'Met jouw antwoorden staat deze taak niet op je lijst. Klopt dat niet? Pas je antwoorden aan.')); return; }
    vak.appendChild(el('p.groot', (item.voorbij ? 'Deze datum is voorbij. ' : '') + item.wanneer));
    var geld = Groei.opbrengst(D.S, x.data.profiel, vandaag()), b = geld.nu.concat(geld.straks, geld.uur ? [geld.uur] : []).filter(function (y) { return y.taak === id; })[0];
    if (b) vak.appendChild(el('p.geldregel', [b.per === 'uur' ? 'Vanaf je 18e minstens ' : b.hoogstens ? 'Dit kan je opleveren: tot ' : 'Dit kan je opleveren: ', el('strong', '\u20ac\u00a0' + b.bedrag + ' per ' + b.per), b.per === 'uur' ? ' bruto, in 2027.' : ', in 2027.']));
    if (b) vak.appendChild(D.bronnen([b], 'Hoe zit dat bedrag?'));
    vak.appendChild(el('p.klein', item.waarom));
    var st = el('p', null, { role: 'status', 'aria-live': 'polite' }), vr = !item.klaar && vraagVak(item);
    if (vr) {
      vr.addEventListener('click', function (e) {
        var k = e.target.closest ? e.target.closest('[data-vraag]') : null; if (!k) return;
        if (!zetProfiel(k.getAttribute('data-vraag'), k.getAttribute('data-waarde'))) { meld(st, MIS); return; }
        vr.hidden = true;
        meld(st, 'Je antwoord staat op dit toestel. Kijk bij Mijn lijst: je lijst is aangepast.');
      });
      vak.appendChild(vr);
    }
    if (item.verouderd) vak.appendChild(el('p.label.oud', 'Misschien verouderd: kijk op de officiële site'));
    var cb = el('input#tk-klaar', null, { type: 'checkbox', autocomplete: 'off' }); cb.checked = item.klaar;
    vak.appendChild(el('div.acties', [el('label.vinkrond.met-tekst', [cb, el('span'), 'Klaar']),
      Tijdlijn.agendaDatum(item, vandaag()) ? D.knop('bel', 'In mijn agenda', function () { downloadAgenda([item], false, st, 'herinnering.ics'); }) : null]));
    cb.addEventListener('change', function () {
      var voor = D.mijnSleutels();
      if (!zetKlaar(id, cb.checked)) { cb.checked = !cb.checked; meld(st, MIS); return; }
      meld(st, cb.checked ? 'Lekker bezig! Staat op klaar in je lijst.' : 'Staat weer open in je lijst.');
      if (cb.checked) D.sleutelToast(voor);
    });
    vak.appendChild(st);
  }

  var AGENDA_SJABLOON = "<div id=\"agenda-alles\" class=\"kaart\"><h2>Alles in je eigen agenda</h2><p>Dan hoef je hier niet op te letten. Je krijgt op tijd een seintje.</p><p><label class=\"vink\"><input type=\"checkbox\" id=\"ag-neutraal-alles\" autocomplete=\"off\"> Gewone titels, zoals „Iets regelen (1)”, zodat niemand in je agenda ziet waar het over gaat</label></p><p><button type=\"button\" class=\"bel breed\" id=\"ag-alles\">Zet alles in mijn agenda</button></p><details><summary>Hoe werkt dat?</summary><p class=\"klein\">Je krijgt een bestand voor je agenda (Google, Apple, Outlook). Het wordt op dit toestel gemaakt. Er gaat niets naar ons.</p><p class=\"klein\">Afspraken in je agenda worden niet bijgewerkt. De datum op je brief of de officiële site gaat voor. Je agenda kan in de cloud staan of gedeeld zijn: kijk in de instellingen van je agenda.</p></details><p id=\"ag-alles-status\" role=\"status\" aria-live=\"polite\"></p></div>";
  if (scherm === 'lijst' && doc.getElementById('mijn')) {
    koppelLijst(); toonLijst();
    if (!stand() && doc.getElementById('begin')) {
      Begin.start(doc.getElementById('begin'));
      window.addEventListener('app-begin-klaar', function () {
        toonLijst(); window.scrollTo(0, 0); D.focus(doc.getElementById('mijn-kop'));
        var n = R.voortgang, sl = D.mijnSleutels().filter(function (s) { return s.heb; });
        if (sl.length) D.toast(sl.length === 1 ? 'Je eerste sleutel: ' + sl[0].naam.toLowerCase() + '.' : 'Goed begin: je hebt al ' + sl.length + ' sleutels.', { sleutel: sl[0].id, naar: ['ik/', 'Bekijk'] });
        else D.toast(n.klaar ? 'Goed begin: ' + n.klaar + ' van ' + n.totaal + ' heb je al geregeld.' : 'Je lijst staat klaar. Begin bovenaan.');
      }, { once: true });
    }
  }
  if (doc.getElementById('pf')) startScherm();
  if (doc.getElementById('persoonlijk')) taakScherm();
  if (location.hash === '#mijn' || location.hash === '#mijn-start') { var h = doc.getElementById('mijn-kop'); if (h) h.focus(); }
  if (location.hash === '#mijn-start' && R) {
    var tel = R.voortgang;
    D.toast(tel.klaar ? 'Goed begin: ' + tel.klaar + ' van ' + tel.totaal + ' heb je al geregeld.' : 'Je lijst staat klaar. Begin bovenaan.');
  }
})();
