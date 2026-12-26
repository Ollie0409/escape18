/* App rond je 18e: het scherm Kiezen (kiezen.js). Jouw aanmelddatum, je eigen open dagen, drie opleidingen naast elkaar en vragen
   om mee te nemen. Gegenereerd door tools/app_html.py uit tools/app_kiezen.js. Alles staat op dit toestel; er gaat niets naar ons.
   We halen geen gegevens op bij Studiekeuze123 of KiesMBO: je zoekt daar zelf en zet je dagen hier neer. */
(function () {
  'use strict';
  var doc = document, D = Deel, el = D.el, T = Tijdlijn, S = D.S, G = Groei;
  if (!doc.getElementById('kz')) return;
  var MIS = 'Opslaan lukte niet in deze browser.';

  function nieuwId(lijst, letter) { var n = 1, ids = lijst.map(function (x) { return x.id; }); while (ids.indexOf(letter + n) >= 0) n++; return letter + n; }
  /* wijzig(functie, melding): opslaan, alles opnieuw tekenen en vertellen wat er gebeurde (of welke sleutel erbij kwam). */
  function wijzig(doe, melding) {
    var voor = D.mijnSleutels();
    if (!D.pas(doe)) { D.toast(MIS); return false; }
    teken(); D.sleutelToast(voor, melding);
    return true;
  }
  function download(naam, tekst) {
    try { Ics.download(doc, tekst, naam); D.toast('Agendabestand gemaakt. Open het om de afspraak in je agenda te zetten.'); } catch (e) { D.toast('Het agendabestand maken lukte niet in deze browser.'); }
  }
  function niv(st) { return G.niveaus(st.p); }

  /* ---------- jouw datum ---------- */
  function deadlineKaart(x, groot, extra) {
    var d = x.datum, blad = D.blad(T.MAANDEN[d.getMonth()], d.getDate(), String(d.getFullYear()), { klein: !groot });
    return el('div.datum' + (groot ? '.groot-datum' : '') + (x.voorbij ? '.voorbij' : ''), [blad, el('div.datum-kop', [
      el(groot ? 'h2' : 'h3', x.titel), el('p.over', x.voorbij ? 'Voorbij' : x.over === 0 ? 'Vandaag is de laatste dag' : x.over === 1 ? 'Nog 1 dag' : 'Nog ' + x.over + ' dagen')]), el('div.datum-lijf', [
      el('p', x.tekst), x.alleenAls && !x.voorbij ? el('p.klein', 'Alleen als jouw studie een numerus fixus heeft: een vast aantal plaatsen, met een selectie.') : null,
      x.oud ? el('p.label.oud', 'Misschien verouderd: kijk op de officiële site') : null,
      el('div.acties', [x.voorbij ? null : D.knop('bel', 'In mijn agenda', function () { deadlineAgenda(x); }, { 'aria-label': 'In mijn agenda: ' + x.titel, 'data-deadline': x.id }), D.link(x.link.url, x.link.tekst)]), extra])]);
  }
  function deadlineAgenda(x) {
    var a = [{ datum: x.datum, vooraf: x.over > 7 ? 7 : x.over > 1 ? 1 : 0, titel: 'Laatste dag om je aan te melden: ' + x.titel.toLowerCase(), tekst: x.tekst + ' Officieel: ' + x.link.url + '. Deze afspraak is gemaakt op ' + T.nlDatum(D.vandaag()) + ' en wordt niet bijgewerkt. ' + Ics.SLOT }];
    download('aanmelden.ics', Ics.kalender(a, { neutraal: false, nu: new Date(), rnd: Ics.willekeurig }).tekst);
  }
  /* Nog niet gezegd of je studie een numerus fixus heeft? Dan vragen we het op de kaart zelf: 15 januari is het eerst. */
  function fixusVraag(x, p) {
    if (x.id !== 'fixus' || !x.alleenAls || x.voorbij || (p.daarna !== 'hbo' && p.daarna !== 'wo') || p.fixus === 'weetniet') return null;
    return el('div.vraag', [el('p.vraag-tekst', 'Heeft jouw studie een numerus fixus?'), D.keuze('Heeft jouw studie een numerus fixus?', [['ja', 'Ja'], ['nee', 'Nee'], ['weetniet', 'Weet ik niet']], function (w) {
      wijzig(function (d) { d.profiel.fixus = w; }, w === 'ja' ? '15 januari is nu jouw datum.' : w === 'nee' ? 'Dan telt 1 mei voor jou.' : 'Kijk op de lijst van Studiekeuze123. De taak staat ook bij Mijn lijst.');
      D.focus(doc.getElementById('kz-kop'));
    })]);
  }
  function tekenDatum(st) {
    var vak = doc.getElementById('kz-datum'), v = D.vandaag(), lijst = G.deadlines(S, st.p, v), p = st.p;
    vak.textContent = '';
    if (!p) {
      vak.appendChild(el('p.uitleg', [D.link('', 'Vertel eerst wanneer je 18 wordt en wat je nu doet'), '. Dan weten we welke datum voor jou telt.']));
      lijst.forEach(function (x) { vak.appendChild(deadlineKaart(x, false)); });
      return;
    }
    var hoofd = lijst.filter(function (x) { return x.hoofd; })[0], rest = lijst.filter(function (x) { return !x.hoofd; });
    if (hoofd) vak.appendChild(deadlineKaart(hoofd, true));
    else vak.appendChild(el('p.uitleg', p.daarna === 'havo' ? 'Voor de havo is er geen landelijke datum. De school zegt tot wanneer je je kunt aanmelden.' : 'Je wilt gaan werken. Dan hoef je je nergens aan te melden. Toch rondkijken? Dat kan hieronder.'));
    rest.forEach(function (x) { vak.appendChild(deadlineKaart(x, false, fixusVraag(x, p))); });
    if (p.daarna === 'wo' && (p.school === 'havo' || p.school === 'mbo')) vak.appendChild(el('p', ['Met jouw diploma begin je op het hbo. ', D.link('taak/wo-via-hbo/', 'Zo kom je daarna op de universiteit'), '.']));
    if (!p.daarna && p.school !== 'werk' && p.school !== 'anders') {
      var na = p.school === 'vmbo' ? [['mbo', 'mbo'], ['havo', 'havo'], ['werk', 'werken'], ['weetniet', 'Weet ik nog niet']] : [['mbo', 'mbo'], ['hbo', 'hbo'], ['wo', 'universiteit'], ['werk', 'werken'], ['weetniet', 'Weet ik nog niet']];
      vak.appendChild(el('div.vraag', [el('p.vraag-tekst', 'Wat wil je na deze school?'), D.keuze('Wat wil je na deze school?', na, function (w) { wijzig(function (d) { d.profiel.daarna = w; }, 'Bewaard. Je ziet nu jouw datum.'); D.focus(doc.getElementById('kz-kop')); })]));
    }
    if (p.daarna === 'weetniet' || !p.daarna) vak.appendChild(el('p', ['Nog geen idee? ', D.link('taak/kiezen/', 'Begin met een keuzetest'), '.']));
  }

  /* ---------- mijn dagen ---------- */
  function dagKaart(x, st) {
    var d = x.dag, naam = G.naamVan(S, d.soort), optie = st.d.kiezen.opties.filter(function (o) { return o.naam === d.naam; })[0];
    var wanneer = G.weekdag(x.datum) + ' ' + T.nlDatum(x.datum) + (d.tijd ? ', ' + d.tijd + ' uur' : '');
    var acties = el('div.acties');
    if (x.stand === 'straks') acties.appendChild(D.knop('bel', 'In mijn agenda', function () {
      download('open-dag.ics', G.dagKalender(Ics, S, [d], mijnVragen(st).map(function (q) { return q.tekst; }), new Date()));
    }, { 'aria-label': 'In mijn agenda: ' + naam + ' ' + d.naam }));
    if (x.stand === 'vandaag' || x.stand === 'voorbij') acties.appendChild(D.knop('bel.vol', 'Ik ben geweest', function () {
      wijzig(function (y) { y.kiezen.dagen.forEach(function (z) { if (z.id === d.id) z.geweest = true; }); }, 'Goed dat je ging kijken.');
      scoreNa(d.naam);
    }, { 'aria-label': 'Ik ben geweest: ' + d.naam }));
    if (x.stand === 'geweest' && (!optie || G.gescoord(optie, S) < S.criteria.length)) acties.appendChild(D.knop('bel', 'Geef je scores', function () { scoreNa(d.naam); }, { 'aria-label': 'Geef je scores: ' + d.naam }));
    acties.appendChild(D.knop('tekstknop', 'Wijzig', function () { dagVel(d); }, { 'aria-label': 'Wijzig: ' + d.naam }));
    var li = el('li.dag.' + x.stand, [D.blad(T.MAANDEN[x.datum.getMonth()].slice(0, 3), x.datum.getDate(), G.weekdag(x.datum).slice(0, 2), { klein: true }), el('div', [
      el('p.dag-soort', naam + (x.stand === 'geweest' ? ', geweest' : x.stand === 'voorbij' ? ', hoe was het?' : ', ' + G.overTekst(x.over))), el('h3', d.naam), el('p.klein', wanneer),
      x.stand === 'vandaag' && mijnVragen(st).length ? el('ul.dag-vragen', mijnVragen(st).map(function (q) { return el('li', q.tekst); })) : null, acties])]);
    return li;
  }
  /* Na een dag: maak er een opleiding van in de vergelijker (als er plek is) en vraag de scores. */
  function scoreNa(naam) {
    var st = D.stand(), o = st.d.kiezen.opties.filter(function (x) { return x.naam === naam; })[0];
    if (o) { scoreVel(o.id); return; }
    if (st.d.kiezen.opties.length >= App18.MAX_OPTIES) { D.toast('Je hebt al drie opleidingen naast elkaar. Haal er een weg om deze toe te voegen.'); return; }
    var id = nieuwId(st.d.kiezen.opties, 'o');
    if (wijzig(function (d) { d.kiezen.opties.push({ id: id, naam: naam, waar: '', scores: {} }); })) scoreVel(id);
  }
  function tekstVeld(id, label, hint, waarde, plek) {
    var inp = el('input#' + id, null, { type: 'text', maxlength: '60', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', placeholder: plek, 'aria-describedby': id + '-h kz-fout' }); inp.value = waarde || '';
    return { rij: el('p.veld', [el('label', label, { 'for': id }), inp, el('span.klein#' + id + '-h', hint)]), inp: inp };
  }
  function dagVel(oud) {
    var soort = oud ? oud.soort : 'open', v = D.vandaag(), uitleg = el('p.klein', null, { 'aria-live': 'polite' }), fout = el('p.foutmelding#kz-fout', '', { role: 'alert' });
    function zegUitleg() { uitleg.textContent = S.dagsoorten.filter(function (x) { return x.id === soort; })[0].uitleg; }
    var keus = D.keuze('Wat ga je doen?', S.dagsoorten.map(function (x) { return [x.id, x.naam]; }), function (w) { soort = w; zegUitleg(); });
    keus.querySelector('[data-w=' + soort + ']').setAttribute('aria-pressed', 'true'); zegUitleg();
    var naam = tekstVeld('kz-naam', 'School of opleiding', 'Typ hier geen persoonlijke gegevens.', oud && oud.naam, 'Bijvoorbeeld: Verpleegkunde, Utrecht');
    var dat = el('input#kz-datumveld', null, { type: 'date', min: oud ? null : T.iso(v), max: (v.getFullYear() + 3) + '-12-31', 'aria-describedby': 'kz-fout' }), tijd = el('input#kz-tijd', null, { type: 'time' });
    if (oud) { dat.value = oud.datum; tijd.value = oud.tijd; }
    var f = el('form', [keus, uitleg, naam.rij, el('div.rij', [el('p.veld', [el('label', 'Datum', { 'for': 'kz-datumveld' }), dat]), el('p.veld', [el('label', 'Begintijd (mag leeg)', { 'for': 'kz-tijd' }), tijd])]), fout,
      el('div.knoppen', [el('button.knop.groot-knop', oud ? 'Bewaar' : 'Zet bij mijn dagen', { type: 'submit' }),
        oud ? D.knop('tekstknop', 'Verwijder deze dag', function () { w.sluit(); wijzig(function (d) { d.kiezen.dagen = d.kiezen.dagen.filter(function (x) { return x.id !== oud.id; }); }, 'Verwijderd.'); D.focus(doc.getElementById('dagen-kop')); }) : null])], { novalidate: true, autocomplete: 'off' });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = naam.inp.value.trim(), mis = App18.tekstFout(n);
      if (mis) { fout.textContent = mis; naam.inp.focus(); return; }
      if (!T.leesDatum(dat.value) || (!oud && dat.value < T.iso(v))) { fout.textContent = 'Kies een datum vanaf vandaag.'; dat.focus(); return; }
      var x = { id: oud ? oud.id : '', soort: soort, naam: n, datum: dat.value, tijd: /^\d\d:\d\d$/.test(tijd.value) ? tijd.value : '', geweest: oud ? oud.geweest && dat.value <= T.iso(v) : false };
      w.sluit();
      wijzig(function (d) {
        if (oud) d.kiezen.dagen = d.kiezen.dagen.map(function (y) { return y.id === oud.id ? x : y; });
        else { x.id = nieuwId(d.kiezen.dagen, 'd'); d.kiezen.dagen.push(x); }
      }, oud ? 'Bewaard.' : 'Staat bij je dagen. Zet hem ook in je agenda.');
      D.focus(doc.getElementById('dagen-kop'));
    });
    var w = D.vel(oud ? 'Wijzig deze dag' : 'Zet een dag erin', [f]);
  }
  function tekenDagen(st) {
    var vak = doc.getElementById('dagen'), lijst = G.dagen(st.d.kiezen.dagen, D.vandaag()), straks = lijst.filter(function (x) { return x.stand === 'straks' || x.stand === 'vandaag'; });
    vak.textContent = '';
    vak.appendChild(el('h2#dagen-kop', 'Mijn dagen'));
    if (!lijst.length) {
      vak.appendChild(el('div.leeg', [el('div.leeg-blaadjes', [D.blad('za', '?', 'open dag', { klein: true }), D.blad('di', '?', 'meelopen', { klein: true })]),
        el('p', 'Nog geen dagen. Zoek er een uit, en zet hem hier neer. Dan krijg je een seintje en neem je je vragen mee.')]));
    } else vak.appendChild(el('ul.dagen', lijst.map(function (x) { return dagKaart(x, st); })));
    vak.appendChild(el('div.kalenders', G.voorNiveau(S.kalenders, niv(st)).map(function (k) {
      return el('a.knop.uit', [el('span', k.tekst), el('small', 'Zoek op ' + k.bij)], { href: k.url, rel: 'noreferrer noopener', title: k.uitleg });
    })));
    if (st.d.kiezen.dagen.length < App18.MAX_DAGEN) vak.appendChild(D.knop('bel.breed.vol', 'Zet een dag erin', function () { dagVel(null); }, { id: 'kz-nieuw' }));
    if (straks.length > 1) vak.appendChild(D.knop('bel.breed', 'Zet al mijn dagen in mijn agenda', function () {
      download('open-dagen.ics', G.dagKalender(Ics, S, straks.map(function (x) { return x.dag; }), mijnVragen(st).map(function (q) { return q.tekst; }), new Date()));
    }, { id: 'kz-alles' }));
    if (straks.length) vak.appendChild(el('p.klein', 'Je agenda geeft twee keer een seintje: een week ervoor en de dag ervoor. Afspraken worden niet bijgewerkt. Je agenda kan gedeeld zijn of in de cloud staan.'));
  }

  /* ---------- drie opleidingen naast elkaar ---------- */
  function streepjes(n, kol) {
    var s = el('span.streepjes.k' + kol, null, { 'aria-hidden': 'true' });
    for (var i = 1; i <= 5; i++) s.appendChild(el('i' + (i <= n ? '.vol' : '')));
    return s;
  }
  function optieVel(oud) {
    var naam = tekstVeld('kz-optie', 'Opleiding', 'Typ hier geen persoonlijke gegevens.', oud && oud.naam, 'Bijvoorbeeld: Verpleegkunde'), waar = tekstVeld('kz-waar', 'School of stad (mag leeg)', '', oud && oud.waar, 'Bijvoorbeeld: Utrecht'), fout = el('p.foutmelding#kz-fout', '', { role: 'alert' });
    var f = el('form', [naam.rij, waar.rij, fout, el('div.knoppen', [el('button.knop.groot-knop', oud ? 'Bewaar' : 'Verder met de scores', { type: 'submit' }),
      oud ? D.knop('tekstknop', 'Haal deze opleiding weg', function () { w.sluit(); wijzig(function (d) { d.kiezen.opties = d.kiezen.opties.filter(function (x) { return x.id !== oud.id; }); }, 'Weggehaald.'); D.focus(doc.getElementById('vergelijk-kop')); }) : null])], { novalidate: true, autocomplete: 'off' });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = naam.inp.value.trim(), p = waar.inp.value.trim(), mis = App18.tekstFout(n);
      if (mis) { fout.textContent = mis; naam.inp.focus(); return; }
      if (p && (mis = App18.tekstFout(p))) { fout.textContent = mis; waar.inp.focus(); return; }
      var id = oud ? oud.id : nieuwId(D.stand().d.kiezen.opties, 'o');
      w.sluit();
      var ok = wijzig(function (d) {
        if (oud) d.kiezen.opties.forEach(function (x) { if (x.id === id) { x.naam = n; x.waar = p; } });
        else d.kiezen.opties.push({ id: id, naam: n, waar: p, scores: {} });
      });
      if (ok && !oud) scoreVel(id); else D.focus(doc.getElementById('vergelijk-kop'));
    });
    var w = D.vel(oud ? 'Wijzig deze opleiding' : 'Welke opleiding?', [f]);
  }
  function scoreVel(id) {
    var o = D.stand().d.kiezen.opties.filter(function (x) { return x.id === id; })[0]; if (!o) return;
    var scores = Object.assign({}, o.scores), teller = el('p.klein', null, { role: 'status', 'aria-live': 'polite' });
    function tel() { var n = S.criteria.filter(function (c) { return scores[c.id]; }).length; teller.textContent = n === S.criteria.length ? 'Alles ingevuld.' : n + ' van ' + S.criteria.length + ' ingevuld.'; }
    var velden = S.criteria.map(function (c) {
      var rij = D.keuze(c.vraag, [1, 2, 3, 4, 5].map(function (n) { return [n, String(n), n + (n === 1 ? ', helemaal niet' : n === 5 ? ', heel erg' : '')]; }), function (n) { scores[c.id] = n; tel(); }, 'schaal');
      if (scores[c.id]) rij.querySelector('[data-w="' + scores[c.id] + '"]').setAttribute('aria-pressed', 'true');
      return el('div.score', [el('p.score-vraag', c.vraag), rij], { 'data-c': c.id });
    });
    tel();
    var w = D.vel(o.naam, [el('p.klein', '1 is helemaal niet, 5 is heel erg. Volg je eerste gevoel. Je kunt het later aanpassen.')].concat(velden, [teller, el('div.knoppen', [D.knop('knop.groot-knop', 'Bewaar mijn scores', function () {
      w.sluit();
      wijzig(function (d) { d.kiezen.opties.forEach(function (x) { if (x.id === id) x.scores = scores; }); }, 'Je scores staan erin.');
      D.focus(doc.getElementById('vergelijk-kop'));
    }, { id: 'kz-scores' })])]));
  }
  function tekenVergelijk(st) {
    var vak = doc.getElementById('vergelijk'), o = st.d.kiezen.opties, telt = st.d.kiezen.telt, i;
    vak.textContent = '';
    vak.appendChild(el('h2#vergelijk-kop', 'Drie opleidingen naast elkaar'));
    if (!o.length) {
      vak.appendChild(el('p', 'Zet drie opleidingen neer en geef ze je eigen cijfers. Meer dan drie? Kies eerst welke drie je het meest trekken. Dat is al half gekozen.'));
      var leeg = el('div.kolommen');
      for (i = 0; i < 3; i++) leeg.appendChild(D.knop('plek', '+', function () { optieVel(null); }, { 'aria-label': 'Opleiding toevoegen' }));
      vak.appendChild(leeg);
      return;
    }
    var uit = G.vergelijk(S, o, telt), kop = el('tr', [el('td.hoek')]);
    o.forEach(function (x, k) {
      kop.appendChild(el('th', [D.knop('optie.k' + (k + 1), x.naam, function () { optieVel(x); }, { 'aria-label': x.naam + ', wijzig' }), x.waar ? el('span.klein', x.waar) : null], { scope: 'col' }));
    });
    for (i = o.length; i < 3; i++) kop.appendChild(el('td', [D.knop('plek', '+', function () { optieVel(null); }, { 'aria-label': 'Opleiding toevoegen' })]));
    var rijen = S.criteria.map(function (c) {
      var ster = D.knop('ster', '', function () {
        var aan = telt.indexOf(c.id) < 0;
        if (aan && telt.length >= 2) { D.toast('Kies er hoogstens twee. Haal eerst een ster weg.'); return; }
        wijzig(function (d) { d.kiezen.telt = aan ? d.kiezen.telt.concat(c.id) : d.kiezen.telt.filter(function (y) { return y !== c.id; }); });
        D.focus(doc.querySelector('.ster[data-c=' + c.id + ']'));
      }, { 'aria-pressed': String(telt.indexOf(c.id) >= 0), 'aria-label': 'Belangrijk voor mij: ' + c.naam, 'data-c': c.id });
      ster.appendChild(D.svg('<svg viewBox="0 0 24 24" width="22" height="22" focusable="false"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/></svg>'));
      var tr = el('tr', [el('th', [ster, el('span', c.naam)], { scope: 'row' })]);
      o.forEach(function (x, k) { var n = x.scores[c.id]; tr.appendChild(el('td', n ? [streepjes(n, k + 1), el('span.vh', n + ' van 5')] : [el('span.geen', '?'), el('span.vh', 'nog leeg')])); });
      for (var j = o.length; j < 3; j++) tr.appendChild(el('td'));
      return tr;
    });
    var voet = el('tr', [el('td')]);
    o.forEach(function (x) { voet.appendChild(el('td', [D.knop('tekstknop', G.gescoord(x, S) ? 'Scores' : 'Scoor', function () { scoreVel(x.id); }, { 'aria-label': 'Scores van ' + x.naam })])); });
    vak.appendChild(el('table.naast', [el('caption.vh', 'Jouw scores per opleiding'), el('thead', [kop]), el('tbody', rijen.concat([voet]))]));
    vak.appendChild(el('p.opvalt.' + uit.stap, uit.zin));
    if (uit.stap === 'klaar' || uit.stap === 'gelijk') vak.appendChild(el('p.klein', 'Dit is jouw gevoel in cijfers, geen advies. Praat erover met iemand die je goed kent.'));
    if (o.length >= 2) vak.appendChild(D.knop('bel.breed', 'Twijfel je tussen twee? Gooi een munt op', function () { muntVel(o); }, { id: 'kz-munt' }));
  }

  /* ---------- de munt ----------
     De munt beslist niets. Wat je voelt als hij valt, zegt iets. */
  function muntVel(o) {
    var twee = o.slice(0, 2), munt = el('div.munt', [el('span.munt-a', 'A'), el('span.munt-b', 'B')], { 'aria-hidden': 'true' }), uit = el('div', null, { role: 'status', 'aria-live': 'polite' }), vak = el('div.munt-vak');
    function begin() {
      vak.textContent = ''; uit.textContent = '';
      if (o.length > 2) {
        vak.appendChild(el('p', 'Tussen welke twee twijfel je?'));
        vak.appendChild(D.keuze('Welke twee?', [['01', o[0].naam + ' of ' + o[1].naam], ['02', o[0].naam + ' of ' + o[2].naam], ['12', o[1].naam + ' of ' + o[2].naam]], function (w) { twee = [o[+w[0]], o[+w[1]]]; gooiKnop(); }, 'stapel'));
      } else gooiKnop();
    }
    var knopVak = el('div');
    function gooiKnop() {
      knopVak.textContent = '';
      knopVak.appendChild(el('ul.kaal', [el('li', 'A is ' + twee[0].naam + '.'), el('li', 'B is ' + twee[1].naam + '.')]));
      knopVak.appendChild(D.knop('knop.groot-knop', 'Gooi', gooi, { id: 'kz-gooi' }));
    }
    function gooi() {
      var kant = Ics.willekeurig(1)[0] % 2; knopVak.textContent = ''; uit.textContent = ''; vak.textContent = '';
      munt.className = 'munt'; void munt.offsetWidth; munt.className = 'munt val-' + (kant ? 'b' : 'a');
      setTimeout(function () {
        uit.appendChild(el('p.groot', 'Het is ' + twee[kant].naam + '. Wat voel je nu als eerste?'));
        uit.appendChild(D.keuze('Wat voel je?', [['blij', 'Opluchting'], ['baal', 'Ik baal een beetje'], ['niks', 'Niet veel']], function (w) {
          var z = { blij: 'Dan weet je misschien al wat je wilt. Vertel het aan iemand en kijk of het klopt.', baal: 'Dan trekt ' + twee[1 - kant].naam + ' je misschien meer. Ga daar nog eens kijken.', niks: 'Dan zijn ze voor jou nog gelijk. Een meeloopdag bij allebei zegt meer dan een munt.' }[w];
          var oud = uit.querySelector('.munt-zin'); if (oud) uit.removeChild(oud);
          uit.appendChild(el('p.munt-zin', z));
        }));
      }, D.rustig() ? 0 : 1300);
    }
    begin();
    D.vel('Gooi een munt op', [el('p.klein', 'De munt beslist niet voor je. Let op wat je voelt als hij valt.'), munt, vak, knopVak, uit]);
  }

  /* ---------- vragen om mee te nemen ---------- */
  function mijnVragen(st) { return S.vragen.filter(function (q) { return st.d.kiezen.vragen.indexOf(q.id) >= 0; }); }
  var AAN = { student: 'Aan een student', docent: 'Aan een docent', jezelf: 'Aan jezelf, op de terugweg' };
  function tekenVragen(st) {
    var vak = doc.getElementById('vragen'), alle = G.voorNiveau(S.vragen, niv(st)), mijn = st.d.kiezen.vragen;
    vak.textContent = '';
    vak.appendChild(el('h2#vragen-kop', 'Vragen om mee te nemen'));
    vak.appendChild(el('p#vragen-tel', mijn.length ? mijn.length + (mijn.length === 1 ? ' vraag gaat' : ' vragen gaan') + ' mee. Ze staan in je agenda en op de dag zelf bovenaan.' : 'Tik er een paar aan. Ze staan dan in je agenda en op de dag zelf bovenaan.', { role: 'status', 'aria-live': 'polite' }));
    ['student', 'docent', 'jezelf'].forEach(function (a) {
      var q = alle.filter(function (x) { return x.aan === a; }); if (!q.length) return;
      vak.appendChild(el('h3', AAN[a]));
      vak.appendChild(el('ul.kaal.vraaglijst', q.map(function (x) {
        var cb = el('input', null, { type: 'checkbox', value: x.id, autocomplete: 'off' }); cb.checked = mijn.indexOf(x.id) >= 0;
        cb.addEventListener('change', function () {
          var aan = cb.checked;
          if (!D.pas(function (d) { d.kiezen.vragen = d.kiezen.vragen.filter(function (y) { return y !== x.id; }); if (aan) d.kiezen.vragen.push(x.id); })) { cb.checked = !aan; D.toast(MIS); return; }
          var st2 = D.stand(), n = st2.d.kiezen.vragen.length;
          doc.getElementById('vragen-tel').textContent = n ? n + (n === 1 ? ' vraag gaat' : ' vragen gaan') + ' mee. Ze staan in je agenda en op de dag zelf bovenaan.' : 'Tik er een paar aan.';
          tekenDagen(st2);
        });
        return el('li', [el('label.vinkrond.met-tekst', [cb, el('span'), x.tekst])]);
      })));
    });
  }

  function teken() { var st = D.stand(); tekenDatum(st); tekenDagen(st); tekenVergelijk(st); tekenVragen(st); }
  if (!App18.opslagWerkt()) doc.getElementById('kz-datum').insertAdjacentElement('beforebegin', el('p.uitleg', 'Je browser laat ons niets bewaren. Kijken kan, maar wat je invult blijft niet staan.'));
  teken();
  if (/^#(dagen|vergelijk|vragen)$/.test(location.hash)) { var h = doc.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
})();
