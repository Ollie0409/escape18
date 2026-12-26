/* App rond je 18e: de tijdlijnmotor. Gegenereerd naar app/tijdlijn.js door tools/app_html.py.
   Puur rekenwerk: profiel + taken + vandaag geeft een lijst met data en groepen. Leest en schrijft niets,
   stuurt niets. Werkt ook in node (module.exports) voor de tests in tests/app/. */
var Tijdlijn = (function () {
  'use strict';
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var SCHOOL = { vmbo: 4, havo: 5, vwo: 6, mbo: 4, werk: 0, anders: 0 }; /* hoogste leerjaar (vo) of niveau (mbo) */
  var MAX_NU = 3; /* voor wie al 18 is: zoveel taken onder Nu regelen */
  var NAAM = { vmbo: 'vmbo', havo: 'havo', vwo: 'vwo', mbo: 'mbo', werk: 'werken', anders: 'iets anders',
    bol: 'bol', bbl: 'bbl', weetniet: 'weet ik nog niet', hbo: 'hbo', wo: 'universiteit', ja: 'ja', nee: 'nee',
    thuis: 'thuis', kamers: 'op kamers' };

  function dag(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function plusMaanden(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
  function plusDagen(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function leesDatum(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function nlDatum(d) { return d.getDate() + ' ' + MAANDEN[d.getMonth()] + ' ' + d.getFullYear(); }
  function nlMaand(d) { return MAANDEN[d.getMonth()] + ' ' + d.getFullYear(); }

  /* Een profiel is alleen bruikbaar als elk veld een bekende waarde heeft. Geen naam, geen dag van geboorte. */
  function geldigProfiel(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
    var m = /^(\d{4})-(\d{2})$/.exec(p.geboren || '');
    if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1990 || +m[1] > 2020) return false;
    if (!Object.prototype.hasOwnProperty.call(SCHOOL, p.school)) return false;
    var max = SCHOOL[p.school];
    if (max && !(p.leerjaar >= 1 && p.leerjaar <= max && Math.floor(p.leerjaar) === p.leerjaar)) return false;
    if (!max && p.leerjaar != null) return false;
    if (p.school === 'mbo' ? ['bol', 'bbl', 'weetniet'].indexOf(p.leerweg) < 0 : p.leerweg != null) return false;
    var opties = { daarna: ['', 'mbo', 'havo', 'hbo', 'wo', 'werk', 'weetniet'], bijbaan: ['', 'ja', 'nee'], wonen: ['', 'thuis', 'kamers'],
      fixus: ['', 'ja', 'nee', 'weetniet'] };
    for (var k in opties) if (opties[k].indexOf(p[k] == null ? '' : p[k]) < 0) return false;
    if (p.gemeente != null && !/^(|anders|[a-z0-9-]{1,60})$/.test(p.gemeente)) return false;
    return true;
  }

  /* De eerste dag van de maand waarin je 18 wordt. De dag zelf weten we niet (en vragen we niet). */
  function maand18(p) {
    var m = /^(\d{4})-(\d{2})$/.exec(p.geboren);
    return new Date(+m[1] + 18, +m[2] - 1, 1);
  }
  function leeftijd(p, vandaag) { /* in hele jaren; in de maand van je verjaardag tel je als jarig */
    var m = /^(\d{4})-(\d{2})$/.exec(p.geboren);
    var j = vandaag.getFullYear() - +m[1];
    return vandaag.getMonth() + 1 < +m[2] ? j - 1 : j;
  }
  /* Jaar waarin het lopende schooljaar eindigt (31 juli). Vanaf 1 augustus is dat volgend jaar. */
  function schooljaarEind(vandaag) { return vandaag.getMonth() >= 7 ? vandaag.getFullYear() + 1 : vandaag.getFullYear(); }
  /* Jaar van je eindexamen (vo) of het eerstvolgende voorjaar (mbo, werk, anders): dan gelden 15 januari, 1 april en 1 mei. */
  function examenjaar(p, vandaag) {
    var sy = schooljaarEind(vandaag);
    if (['vmbo', 'havo', 'vwo'].indexOf(p.school) >= 0) return sy + Math.max(0, SCHOOL[p.school] - p.leerjaar);
    return sy;
  }
  function inExamenjaar(p, vandaag) {
    return ['vmbo', 'havo', 'vwo'].indexOf(p.school) >= 0 && p.leerjaar === SCHOOL[p.school];
  }
  /* Eerste dag van het kwartaal na de maand waarin je 18 wordt (DUO: "vanaf het kwartaal nadat je 18 wordt"). */
  function kwartaalNa(m18) { return new Date(m18.getFullYear(), (Math.floor(m18.getMonth() / 3) + 1) * 3, 1); }
  /* Start van een nieuwe opleiding na school: 1 september van je examenjaar (meestal; zo staat het er ook bij). */
  function startStudie(p, vandaag) { return new Date(examenjaar(p, vandaag), 8, 1); }

  /* Past een voorwaarde (één object, alle velden moeten kloppen) op het profiel? */
  function past(v, p, vandaag) {
    for (var k in v) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
      var w = v[k];
      if (k === 'achttien_op_school') {
        /* Je bent 18 (kwartaal na je 18e) voordat je van school gaat. Na het vmbo naar de havo: twee jaar langer op school. */
        if (['vmbo', 'havo', 'vwo'].indexOf(p.school) < 0) return false;
        var laatste = examenjaar(p, vandaag) + (p.school === 'vmbo' && p.daarna === 'havo' ? 2 : 0);
        if (kwartaalNa(maand18(p)) > new Date(laatste, 6, 31)) return false;
        continue;
      }
      if (k === 'achttien_op') { /* geboren vóór de dag erna, 18 jaar eerder; met alleen een maand: de hele maand telt mee */
        var d = leesDatum(w); if (!d || maand18(p) > d) return false; continue;
      }
      if (k === 'achttien_na') { var d2 = leesDatum(w); if (!d2 || maand18(p) <= d2) return false; continue; }
      var waarde = p[k] == null ? '' : p[k];
      if (Array.isArray(w) ? w.indexOf(waarde) < 0 : w !== waarde) return false;
    }
    return true;
  }
  function welke(taak, p, vandaag) {
    var vs = taak.voor || [{}];
    for (var i = 0; i < vs.length; i++) if (past(vs[i], p, vandaag)) return vs[i];
    return null;
  }

  function schoolTekst(p) {
    if (p.school === 'mbo') return 'mbo niveau ' + p.leerjaar + (p.leerweg && p.leerweg !== 'weetniet' ? ' (' + p.leerweg + ')' : '');
    if (SCHOOL[p.school]) return p.school + ' ' + p.leerjaar;
    return NAAM[p.school];
  }
  /* "Waarom zie ik dit?": in gewone woorden, uit de voorwaarde die paste. */
  function waarom(v, p, m18, vandaag) {
    var al = vandaag && m18 <= vandaag;
    var delen = [];
    ['school', 'leerweg', 'daarna', 'fixus', 'bijbaan', 'wonen', 'achttien_op_school', 'achttien_op', 'achttien_na'].forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) return;
      if (k === 'school') delen.push(p.school === 'werk' ? 'je werkt' : p.school === 'anders' ? 'je iets anders doet dan school of werk' : 'je zit op ' + schoolTekst(p));
      else if (k === 'leerweg') { /* zit al in schoolTekst */ }
      else if (k === 'daarna' && !p.daarna) { if (!v.school) delen.push('je nog niet invulde wat je na school wilt'); }
      else if (k === 'daarna') delen.push('je na school ' + (p.daarna === 'weetniet' ? 'nog niet weet wat je gaat doen' : p.daarna === 'werk' ? 'wilt werken' : 'naar ' + NAAM[p.daarna] + ' wilt'));
      else if (k === 'fixus') delen.push(p.fixus === 'ja' ? 'je invulde dat je studie een numerus fixus heeft' :
        p.fixus === 'weetniet' ? 'je nog niet weet of je studie een numerus fixus heeft' : 'je nog niet invulde of je studie een numerus fixus heeft');
      else if (k === 'bijbaan') delen.push('je een bijbaan hebt');
      else if (k === 'wonen') delen.push('je ' + NAAM[p.wonen] + ' woont');
      else if (k === 'achttien_op_school') delen.push('je 18 wordt in ' + nlMaand(m18) + ', als je nog op school zit');
      else if (k === 'achttien_op') delen.push('je 18 bent op ' + nlDatum(leesDatum(v[k])));
      else if (k === 'achttien_na') delen.push((al ? 'je 18 werd in ' : 'je 18 wordt in ') + nlMaand(m18));
    });
    if (!delen.length) return 'Dit geldt voor iedereen die 18 wordt. ' + (al ? 'Jij bent 18 geworden in ' : 'Jij wordt 18 in ') + nlMaand(m18) + '.';
    return 'Je ziet dit omdat ' + delen.join(' en ') + '.';
  }

  /* Wanneer: {start, eind, hard, voorbij, tekst}. start = vanaf wanneer je het kunt of moet doen; eind = uiterste
     datum (hard) of richtdatum. tekst = persoonlijke zin. Voor een moment (geen datum) zijn start en eind null. */
  function plan(taak, p, vandaag) {
    var w = taak.wanneer, m18 = maand18(p), s = null, e = null, hard = false, tekst = '';
    var na18 = m18 <= vandaag;
    switch (w.soort) {
      case 'nu':
        s = vandaag; tekst = w.label; break;
      case 'rond18':
        s = plusMaanden(m18, w.start || 0);
        e = w.eind == null ? null : plusMaanden(m18, w.eind);
        hard = !!w.hard && !na18;
        if (w.eind === 0) tekst = na18 ? 'Je bent al 18: regel dit nu, als het nog niet geregeld is.' : 'Vóór je 18e verjaardag, in ' + nlMaand(m18) + '.';
        else if (w.start === 0 && w.eind == null) tekst = na18 ? 'Geldt nu: je bent 18.' : 'Vanaf ' + nlMaand(m18) + ', als je 18 wordt.';
        else if (w.start === 1 && w.eind == null) tekst = s <= vandaag ? 'Geldt nu: je bent 18.' : 'Vanaf ' + nlMaand(s) + ', de eerste maand nadat je 18 bent geworden.';
        else tekst = na18 ? 'Nu: je bent al 18.' : 'In ' + nlMaand(s) + (w.eind > 1 ? ' of de maand erna' : '') + '.';
        break;
      case 'kwartaal18': {
        var recht = kwartaalNa(m18);
        if (p.school !== 'mbo' && p.daarna === 'mbo' && taak.id !== 'tegemoetkoming') {
          var st = startStudie(p, vandaag); if (st > recht) recht = st;
        }
        hard = true;
        if (recht <= vandaag) { /* je hebt al recht: aanvragen kan nog tot het einde van dit schooljaar */
          s = vandaag; e = new Date(schooljaarEind(vandaag), 6, 31);
          tekst = 'Je hebt er al recht op sinds ' + nlDatum(recht) + '. Nog niet aangevraagd? Doe het nu, vóór ' + nlDatum(e) + '.';
          break;
        }
        s = plusDagen(recht, -7 * (w.voor_weken || 0));
        var jr = recht.getMonth() >= 7 ? recht.getFullYear() + 1 : recht.getFullYear();
        e = new Date(jr, 6, 31);
        /* Geen advies-datum in het verleden: ligt "het liefst vóór" al achter je, dan zo snel mogelijk. */
        tekst = 'Je kunt geld krijgen vanaf ' + nlDatum(recht) + '. Vraag het aan vóór ' + nlDatum(e) +
          (s < vandaag ? ', het liefst zo snel mogelijk.' : ', het liefst vóór ' + nlDatum(s) + '.');
        break;
      }
      case 'start_studie': {
        if (p.school === 'mbo' && taak.id === 'reisproduct-mbo') { s = vandaag; tekst = 'Nu, als je het nog niet hebt.'; break; }
        var start = startStudie(p, vandaag);
        e = plusDagen(start, -7 * (w.voor_weken || 0));
        s = plusMaanden(e, -2);
        tekst = 'Begin je op ' + nlDatum(start) + '? Vraag het dan ' + (e < vandaag ? 'zo snel mogelijk aan.' : 'het liefst aan vóór ' + nlDatum(e) + '.');
        break;
      }
      case 'vast':
        e = new Date(examenjaar(p, vandaag), w.maand - 1, w.dag); hard = true;
        s = plusMaanden(new Date(e.getFullYear(), e.getMonth(), 1), -(w.start_maanden || 0));
        tekst = (p.school === 'mbo' || !SCHOOL[p.school] ? 'Wil je in ' + e.getFullYear() + ' beginnen? ' : '') + 'Uiterlijk ' + nlDatum(e) + '.';
        break;
      case 'jaarlijks': {
        var d = new Date(vandaag.getFullYear(), w.maand - 1, w.dag);
        var eindSeizoen = plusMaanden(d, 2); /* twee maanden na de start telt het als "nu" */
        if (eindSeizoen <= vandaag) d = new Date(vandaag.getFullYear() + 1, w.maand - 1, w.dag);
        s = d; tekst = 'Vanaf ' + nlDatum(d) + ', over het jaar ervoor.';
        break;
      }
      case 'datum':
        e = leesDatum(w.datum); s = leesDatum(w.start); hard = true; tekst = w.label;
        break;
      case 'moment':
        tekst = w.label; break;
    }
    var voorbij = !!(e && hard && e < vandaag);
    /* wanneer.tot: de taak heeft na die dag in je examenjaar geen zin meer (bijvoorbeeld: check of je studie een fixus heeft). */
    var weg = !!(w.tot && new Date(examenjaar(p, vandaag), w.tot.maand - 1, w.tot.dag) < vandaag);
    return { start: s, eind: e, hard: hard, voorbij: voorbij, weg: weg, tekst: tekst };
  }

  /* De hele tijdlijn. status: {taakId: {klaar: 'JJJJ-MM-DD'}}; brieven: [{id, titel, datum, klaar}] uit de brievenhulp.
     Geeft {m18, leeftijd, items: [...], groepen: [{sleutel, titel, items}], vandaagLijst, volgende, voortgang, verouderd}. */
  function maak(p, data, vandaag, status, brieven, weg) {
    vandaag = dag(vandaag);
    weg = weg || [];
    var nietVoorMij = []; /* taken die je zelf weghaalde ("Niet voor mij"): tellen niet mee, terugzetten kan */
    status = status || {};
    var m18 = maand18(p), items = [];
    (data.taken || []).forEach(function (t) {
      var v = welke(t, p, vandaag);
      if (!v) return;
      var w = plan(t, p, vandaag);
      if (t.wanneer.soort === 'datum' && w.voorbij) return; /* een verkiezing die voorbij is, laten we weg */
      if (w.weg) return;
      var st = status[t.id] || {};
      (weg.indexOf(t.id) >= 0 && !st.klaar ? nietVoorMij : items).push({ id: t.id, taak: t, titel: (m18 <= vandaag && t.titel_al18) || t.titel, start: w.start, eind: w.eind, hard: w.hard, voorbij: w.voorbij, wanneer: w.tekst,
        waarom: waarom(v, p, m18, vandaag), klaar: !!st.klaar, verouderd: !!(t.geldig_tot && iso(vandaag) > t.geldig_tot) });
    });
    (brieven || []).forEach(function (b) {
      var d = leesDatum(b.datum);
      if (!d) return;
      items.push({ id: 'brief-' + b.id, brief: b, titel: b.titel, taak: { id: 'brief-' + b.id, titel: b.titel, icoon: 'post', gevoelig: true },
        start: plusDagen(d, -3), eind: d, hard: true, voorbij: d < vandaag, wanneer: 'Laatste dag op je brief: ' + nlDatum(d) + '. De datum op je brief gaat voor.',
        waarom: 'Je zette deze brief zelf in je lijst.', klaar: !!b.klaar, verouderd: false });
    });
    function sleutel(x) { return (x.hard && x.eind && !x.voorbij ? x.eind : x.start || x.eind || new Date(9999, 0, 1)).getTime(); }
    items.sort(function (a, b) { return sleutel(a) - sleutel(b) || (a.id < b.id ? -1 : 1); });
    /* In "Nu regelen" op urgentie en gevolg: eerst een harde datum (dichtstbij eerst), dan wat geld kost als je het mist,
       dan iets anders doen, dan iets weten (info). */
    function rang(x) { return x.hard && x.eind && !x.voorbij ? 0 : x.taak.info ? 3 : x.taak.geld ? 1 : 2; }
    function nuEerst(a, b) {
      var ha = rang(a), hb = rang(b);
      return ha - hb || sleutel(a) - sleutel(b) || (a.id < b.id ? -1 : 1);
    }
    var open = items.filter(function (x) { return !x.klaar; });
    var groepen = [], perSleutel = {};
    function groep(k, titel, extra) {
      if (!perSleutel[k]) { perSleutel[k] = { sleutel: k, titel: titel, items: [], achttien: !!extra }; groepen.push(perSleutel[k]); }
      return perSleutel[k];
    }
    var nuGrens = plusDagen(vandaag, 0);
    open.forEach(function (x) {
      if (!x.start && !x.eind) return; /* momenten apart, onderaan */
      if ((x.start && x.start <= nuGrens) || x.voorbij) { groep('nu', 'Nu regelen').items.push(x); return; }
      var d = x.start || x.eind;
      var k = d.getFullYear() * 100 + d.getMonth();
      var is18 = d.getFullYear() === m18.getFullYear() && d.getMonth() === m18.getMonth();
      groep('m' + k, 'Begin in ' + MAANDEN[d.getMonth()] + ' ' + d.getFullYear(), is18).items.push(x);
    });
    /* De maand waarin je 18 wordt, krijgt altijd een eigen kop, ook als er niets in valt. */
    if (m18 > vandaag) {
      var k18 = 'm' + (m18.getFullYear() * 100 + m18.getMonth());
      if (!perSleutel[k18]) groep(k18, 'Begin in ' + MAANDEN[m18.getMonth()] + ' ' + m18.getFullYear(), true);
    }
    var momenten = open.filter(function (x) { return !x.start && !x.eind; });
    if (momenten.length) groep('moment', 'Als het zover is').items = momenten;
    var klaar = items.filter(function (x) { return x.klaar; });
    if (klaar.length) groep('klaar', 'Klaar').items = klaar;
    groepen.sort(function (a, b) {
      function n(g) { return g.sleutel === 'nu' ? 0 : g.sleutel === 'moment' ? 1e9 : g.sleutel === 'klaar' ? 2e9 : +g.sleutel.slice(1); }
      return n(a) - n(b);
    });
    if (perSleutel.nu) perSleutel.nu.items.sort(nuEerst);
    /* Ben je al 18? Dan hoogstens 3 taken onder "Nu regelen"; de rest staat onder "Deze maand". */
    if (perSleutel.nu && m18 <= vandaag && perSleutel.nu.items.length > MAX_NU) {
      var rest = perSleutel.nu.items.splice(MAX_NU);
      var km = 'm' + (vandaag.getFullYear() * 100 + vandaag.getMonth());
      var deze = groep(km, 'Deze maand');
      deze.titel = 'Deze maand';
      deze.items = rest.concat(deze.items);
      groepen.sort(function (a, b) {
        function n(g) { return g.sleutel === 'nu' ? 0 : g.sleutel === 'moment' ? 1e9 : g.sleutel === 'klaar' ? 2e9 : +g.sleutel.slice(1); }
        return n(a) - n(b);
      });
    }
    var nu = perSleutel.nu ? perSleutel.nu.items : [];
    var vandaagLijst = nu.filter(function (x) { return !x.taak.info; }).slice(0, 3);
    var volgende = open.filter(function (x) { return x.hard && x.eind && x.eind >= vandaag; })
      .sort(function (a, b) { return a.eind - b.eind; })[0] || null;
    /* "Eerstvolgende datum" alleen als hij iets toevoegt: niet als hij al bovenaan staat, en bij taken die nu moeten
       alleen als hij binnen een maand valt. */
    if (volgende && (vandaagLijst.indexOf(volgende) >= 0 || (vandaagLijst.length && volgende.eind > plusDagen(vandaag, 31)))) volgende = null;
    /* Wanneer is er weer iets? De eerste startdatum na vandaag (voor "kom terug in ..."). */
    var terug = open.filter(function (x) { return x.start && x.start > vandaag; })
      .sort(function (a, b) { return a.start - b.start; })[0] || null;
    var oudste = items.map(function (x) { return x.taak.geldig_tot; }).filter(Boolean).sort()[0] || null;
    return {
      m18: m18, leeftijd: leeftijd(p, vandaag), examenjaar: examenjaar(p, vandaag), items: items, groepen: groepen, weg: nietVoorMij,
      vandaagLijst: vandaagLijst, volgende: volgende, terug: terug ? terug.start : null,
      voortgang: { klaar: klaar.length, totaal: items.length },
      verouderd: !!(oudste && iso(vandaag) > oudste), geldigTot: oudste
    };
  }

  /* Datum voor de agenda: de uiterste datum als die er is en nog komt, anders de startdatum, anders morgen. */
  function agendaDatum(x, vandaag) {
    vandaag = dag(vandaag);
    if (x.hard && x.eind && x.eind >= vandaag) return x.eind;
    if (x.start && x.start > vandaag) return x.start;
    if (!x.start && !x.eind) return null;
    return plusDagen(vandaag, 1);
  }

  return { geldigProfiel: geldigProfiel, maand18: maand18, leeftijd: leeftijd, examenjaar: examenjaar, inExamenjaar: inExamenjaar,
    kwartaalNa: kwartaalNa, past: past, plan: plan, maak: maak, waarom: waarom, agendaDatum: agendaDatum, MAX_NU: MAX_NU,
    nlDatum: nlDatum, nlMaand: nlMaand, iso: iso, leesDatum: leesDatum, schoolTekst: schoolTekst, MAANDEN: MAANDEN, SCHOOL: SCHOOL };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Tijdlijn;
