/* App rond je 18e: rekenwerk voor de start, Kiezen en Ik (groei.js). Gegenereerd door tools/app_html.py uit tools/app_groei.js.
   Puur: leest en schrijft niets, stuurt niets. Werkt ook in node (module.exports) voor de tests in tests/app/.
   S = TAKEN.schermen (tools/app/schermen.json), p = profiel (of null), d = alles wat op dit toestel staat. */
var Groei = (function (T) {
  'use strict';
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

  function dag(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function nogDagen(tot, van) { /* hele dagen, los van zomertijd */
    return Math.round((Date.UTC(tot.getFullYear(), tot.getMonth(), tot.getDate()) - Date.UTC(van.getFullYear(), van.getMonth(), van.getDate())) / 864e5);
  }
  function overTekst(n) { return n === 0 ? 'vandaag' : n === 1 ? 'morgen' : n < 0 ? (n === -1 ? 'gisteren' : -n + ' dagen geleden') : 'nog ' + n + ' dagen'; }
  function weekdag(d) { return DAGEN[d.getDay()]; }
  function past(x, p, v) { return !!p && (x.voor || [{}]).some(function (w) { return T.past(w, p, v); }); }
  function vers(x, v) { return !x.geldig_tot || T.iso(v) <= x.geldig_tot; }
  function getal(s) { return parseFloat(String(s).replace('.', '').replace(',', '.')); }
  function euro(n) { return '€\u00a0' + String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, '.'); }

  /* "In februari word je 18": met het jaar erbij als het nog lang duurt. */
  function wanneer18(m18, v) {
    var n = nogDagen(m18, v), ver = n > 300;
    return n > 0 ? 'In ' + (ver ? T.nlMaand(m18) : T.MAANDEN[m18.getMonth()]) + ' word je 18' : 'Je bent 18';
  }
  function telZin(m18, v) {
    var n = nogDagen(m18, v);
    return n > 0 ? 'Nog ' + n + (n === 1 ? ' dag' : ' dagen') + ', dan is het ' + (n > 300 ? T.nlMaand(m18) : T.MAANDEN[m18.getMonth()]) + '.' : 'Sinds ' + T.nlMaand(m18) + '.';
  }

  /* ---------- wat er voor je kan zijn ----------
     Alleen bedragen met een bron die nog geldig is. som: wat je per maand tegelijk kunt krijgen, naar beneden afgerond. */
  function opbrengst(S, p, v) {
    var nu = [], straks = [], uur = null, som = 0;
    S.bedragen.forEach(function (x) {
      if (!vers(x, v) || !past(x, p, v)) return;
      var b = p.wonen === 'kamers' && x.kamers ? x.kamers : x.bedrag;
      var y = { id: x.id, taak: x.taak, naam: x.naam, bedrag: b, was: x.was || '', per: x.per, hoogstens: !!x.hoogstens, uitleg: x.uitleg, bron: x.bron };
      if (x.per === 'uur') uur = y;
      else if (x.later) straks.push(y);
      else { nu.push(y); if (x.tel) som += getal(b); }
    });
    return { nu: nu, straks: straks, uur: uur, som: som, perMaand: som ? euro(som) : '' };
  }

  /* ---------- jouw aanmelddatum ----------
     Welke data gelden voor jou, in het jaar dat je klaar bent met je school. alleenAls: geldt alleen bij een numerus fixus. */
  function route(p) {
    if (!p) return ['fixus', 'mbo', 'ho'];
    var s = p.school, d = p.daarna, fx = p.fixus === 'nee' ? [] : ['fixus'];
    if (d === 'mbo') return ['mbo'];
    if (d === 'hbo') return fx.concat('ho');
    if (d === 'wo') return s === 'havo' || s === 'mbo' ? ['ho'] : fx.concat('ho'); /* eerst je propedeuse op het hbo */
    if (d === 'havo' || d === 'werk') return [];
    if (s === 'vmbo') return ['mbo'];
    if (s === 'mbo') return p.leerjaar === 4 ? ['ho', 'mbo'] : ['mbo'];
    if (s === 'havo' || s === 'vwo') return fx.concat('ho');
    return s === 'werk' ? [] : ['fixus', 'mbo', 'ho'];
  }
  function deadlines(S, p, v) {
    v = dag(v);
    var jaar = p ? T.examenjaar(p, v) : (v.getMonth() >= 7 ? v.getFullYear() + 1 : v.getFullYear());
    var wil = route(p);
    var uit = S.deadlines.filter(function (x) { return wil.indexOf(x.id) >= 0; }).map(function (x) {
      var d = new Date(jaar, x.maand - 1, x.dag), n = nogDagen(d, v);
      return { id: x.id, titel: x.titel, datum: d, over: n, voorbij: n < 0, tekst: n < 0 ? x.voorbij : x.tekst, link: x.link,
        alleenAls: x.id === 'fixus' && !(p && p.fixus === 'ja'), oud: !vers(x, v), hoofd: false };
    }).sort(function (a, b) { return a.datum - b.datum; });
    /* De datum die nu telt: de eerste die nog komt en zeker voor jou geldt; anders de laatste. */
    var kies = p ? uit.filter(function (x) { return !x.voorbij && !x.alleenAls; })[0] || uit[uit.length - 1] : null;
    if (kies) kies.hoofd = true;
    return uit;
  }
  /* Welke kalenders met open dagen horen bij jouw route? */
  function niveaus(p) {
    var r = route(p), uit = [];
    if (r.indexOf('mbo') >= 0) uit.push('mbo');
    if (r.indexOf('ho') >= 0) uit.push('hbo', 'wo');
    return uit.length ? uit : ['mbo', 'hbo', 'wo'];
  }
  function voorNiveau(lijst, niv) {
    return lijst.filter(function (x) { return !x.voor || x.voor.some(function (n) { return niv.indexOf(n) >= 0; }); });
  }

  /* ---------- open dagen ---------- */
  function dagStand(x, v) { /* straks | vandaag | geweest | voorbij */
    var d = T.leesDatum(x.datum), n = nogDagen(d, dag(v));
    return x.geweest ? 'geweest' : n > 0 ? 'straks' : n === 0 ? 'vandaag' : 'voorbij';
  }
  function dagen(lijst, v) {
    return lijst.map(function (x) { var d = T.leesDatum(x.datum); return { dag: x, datum: d, over: nogDagen(d, dag(v)), stand: dagStand(x, v) }; })
      .sort(function (a, b) {
        var ka = a.stand === 'vandaag' ? 0 : a.stand === 'straks' ? 1 : a.stand === 'voorbij' ? 2 : 3, kb = b.stand === 'vandaag' ? 0 : b.stand === 'straks' ? 1 : b.stand === 'voorbij' ? 2 : 3;
        return ka - kb || (ka < 2 ? a.datum - b.datum : b.datum - a.datum) || (a.dag.id < b.dag.id ? -1 : 1);
      });
  }
  function naamVan(S, soort) { return (S.dagsoorten.filter(function (x) { return x.id === soort; })[0] || {}).naam || 'Dag'; }

  /* Agendabestand voor je eigen dagen: elke afspraak met twee meldingen, om 16.00 uur (een week ervoor en de dag ervoor).
     Is het binnen een week? Dan de dag ervoor en de ochtend zelf. Tijden zijn plaatselijke tijd. */
  function duur(min) { var h = Math.floor(min / 60), m = min % 60; return 'PT' + (h ? h + 'H' : '') + (m || !h ? m + 'M' : ''); }
  function dagKalender(Ics, S, lijst, vragen, nu) {
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var stamp = nu.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//herinnering//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    lijst.forEach(function (x) {
      var d = T.leesDatum(x.datum), soort = naamVan(S, x.soort), titel = (x.soort === 'anders' ? '' : soort + ': ') + x.naam;
      var min = x.tijd ? +x.tijd.slice(0, 2) * 60 + +x.tijd.slice(3) : 0, ver = nogDagen(d, dag(nu)) > 7;
      var begin = x.tijd ? 'DTSTART:' + Ics.ymd(d) + 'T' + x.tijd.replace(':', '') + '00' : 'DTSTART;VALUE=DATE:' + Ics.ymd(d);
      var klaar = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, min + 120);
      var eind = x.tijd ? 'DTEND:' + Ics.ymd(klaar) + 'T' + p2(klaar.getHours()) + p2(klaar.getMinutes()) + '00'
        : 'DTEND;VALUE=DATE:' + Ics.ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
      var tekst = (x.tijd ? 'De eindtijd weten we niet: kijk op de site van de school. ' : 'Kijk op de site van de school hoe laat het begint. ') +
        'Kijk ook of je je moet aanmelden.' + (vragen.length ? '\nJouw vragen:\n' + vragen.map(function (q) { return '* ' + q; }).join('\n') : '') +
        '\nDeze afspraak is gemaakt op ' + T.nlDatum(dag(nu)) + ' en wordt niet bijgewerkt.';
      var avond = min + 8 * 60; /* van de start terug naar 16.00 uur de dag ervoor */
      var alarmen = [['Morgen: ' + titel + '. Kijk nog even naar je vragen.', '-' + duur(avond)]];
      if (ver) alarmen.unshift(['Volgende week: ' + titel + '. Moet je je aanmelden?', '-' + duur(avond + 6 * 1440)]);
      else alarmen.push(['Vandaag: ' + titel, x.tijd ? '-PT2H' : 'PT8H']);
      L.push('BEGIN:VEVENT', 'UID:' + Ics.hex(Ics.willekeurig(16)) + '@herinnering', 'DTSTAMP:' + stamp, begin, eind,
        'SUMMARY:' + Ics.esc(titel), 'DESCRIPTION:' + Ics.esc(tekst));
      alarmen.forEach(function (a) { L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + Ics.esc(a[0]), 'TRIGGER;RELATED=START:' + a[1], 'END:VALARM'); });
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(Ics.vouw).join('\r\n') + '\r\n';
  }

  /* ---------- drie opleidingen naast elkaar ----------
     Geen eindcijfer en geen advies: alleen wat je zelf invulde, gewogen met wat jij het belangrijkst vindt. */
  function gescoord(o, S) { return S.criteria.filter(function (c) { return o.scores[c.id]; }).length; }
  function zinLijst(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]; }
  function vergelijk(S, opties, telt) {
    var vol = opties.filter(function (o) { return gescoord(o, S) === S.criteria.length; });
    if (opties.length < 2) return { stap: 'opties', zin: 'Zet er minstens twee naast elkaar. Dan zie je het verschil.' };
    if (vol.length < 2) return { stap: 'scores', zin: 'Geef minstens twee opleidingen al je scores. Dan vertellen we wat opvalt.' };
    if (!telt.length) return { stap: 'telt', zin: 'Wat vind jij het belangrijkst? Tik hoogstens twee sterren aan.' };
    var naam = {}; S.criteria.forEach(function (c) { naam[c.id] = c.naam.toLowerCase(); });
    var punt = vol.map(function (o) { return { o: o, n: telt.reduce(function (s, c) { return s + o.scores[c]; }, 0) }; }).sort(function (a, b) { return b.n - a.n; });
    var top = punt.filter(function (x) { return x.n === punt[0].n; }), wat = zinLijst(telt.map(function (c) { return naam[c]; }));
    if (top.length > 1) return { stap: 'gelijk', beste: top.map(function (x) { return x.o.id; }), zin: 'Op ' + wat + ' liggen ' + zinLijst(top.map(function (x) { return x.o.naam; })) + ' bij jou gelijk.' };
    return { stap: 'klaar', beste: [top[0].o.id], zin: 'Op ' + wat + ' geef je ' + top[0].o.naam + ' de meeste punten.' };
  }

  /* ---------- je mapje en je sleutels ---------- */
  function documenten(S, p, v) { return S.documenten.filter(function (x) { return p ? past(x, p, v) : x.voor.some(function (w) { return !Object.keys(w).length; }); }); }
  function mapStand(S, p, d, v) {
    var a = documenten(S, p, v), heb = a.filter(function (x) { return d.map[x.id]; }).length;
    return { alle: a, heb: heb, totaal: a.length, vol: a.length > 0 && heb === a.length };
  }
  /* Een sleutel krijg je alleen voor iets wat je echt deed. taakIds: de taken op je eigen lijst (of null zonder profiel). */
  function sleutels(S, p, d, v, taakIds) {
    return S.sleutels.map(function (s) {
      var heb = false, op = '', naar = s.naar || '', hoort = true;
      if (s.taken) {
        s.taken.forEach(function (t) { var k = d.taken[t]; if (k && (!op || k.klaar < op)) { heb = true; op = k.klaar; } });
        var mijn = s.taken.filter(function (t) { return !taakIds || taakIds.indexOf(t) >= 0; });
        hoort = mijn.length > 0;
        naar = 'taak/' + (mijn[0] || s.taak) + '/';
      } else if (s.bij === 'dag') heb = d.kiezen.dagen.some(function (x) { return x.geweest; });
      else if (s.bij === 'vergelijk') heb = d.kiezen.opties.length === 3 && d.kiezen.opties.every(function (o) { return gescoord(o, S) === S.criteria.length; });
      else if (s.bij === 'brief') heb = d.brieven.some(function (b) { return b.klaar; });
      else if (s.bij === 'mapje') heb = mapStand(S, p, d, v).vol;
      if ((s.bij === 'dag' || s.bij === 'vergelijk') && p && !route(p).length) hoort = false; /* je gaat werken of naar de havo */
      return { id: s.id, naam: s.naam, wat: s.wat, heb: heb, op: op, naar: naar, hoort: hoort || heb };
    }).filter(function (s) { return s.hoort; });
  }

  /* ---------- wie ben je nu, en wat komt er ---------- */
  function wieZin(p, d, v) {
    if (!p) return '';
    var j = T.leeftijd(p, v), s = ['Je bent ' + j];
    s.push(p.school === 'werk' ? 'je werkt' : p.school === 'anders' ? '' : 'je zit op ' + T.schoolTekst(p));
    var na = { mbo: 'je wilt naar het mbo', havo: 'je wilt naar de havo', hbo: 'je wilt naar het hbo', wo: 'je wilt naar de universiteit', werk: 'je wilt gaan werken',
      weetniet: 'je weet nog niet wat je daarna wilt' }[p.daarna];
    if (na && p.school !== 'werk') s.push(na);
    var zin = zinLijst(s.filter(Boolean)) + '.', meer = [];
    if (p.bijbaan === 'ja') meer.push('hebt een bijbaan');
    if (p.wonen === 'kamers') meer.push('woont op jezelf');
    var n = d.kiezen.dagen.filter(function (x) { return x.geweest; }).length;
    if (n) meer.push('bent bij ' + n + (n === 1 ? ' school' : ' scholen') + ' gaan kijken');
    if (meer.length) zin += ' Je ' + zinLijst(meer) + '.';
    return zin;
  }
  /* Wat komt er: hoogstens vijf momenten op datum. */
  function komt(S, p, d, v, items) {
    v = dag(v);
    var uit = [], m18 = T.maand18(p);
    if (m18 > v) uit.push({ soort: 'achttien', datum: m18, maand: true, titel: 'Je wordt 18', naar: '' });
    dagen(d.kiezen.dagen, v).forEach(function (x) { if (x.over >= 0 && !x.dag.geweest) uit.push({ soort: 'dag', datum: x.datum, titel: naamVan(S, x.dag.soort) + ': ' + x.dag.naam, naar: 'kiezen/#dagen' }); });
    var gehad = {};
    deadlines(S, p, v).forEach(function (x) {
      if (x.voorbij || x.alleenAls) return;
      var t = { fixus: 'fixus', mbo: 'aanmelden-mbo', ho: 'aanmelden-ho' }[x.id]; gehad[t] = 1;
      if (d.taken[t]) return;
      uit.push({ soort: 'deadline', datum: x.datum, titel: 'Laatste dag om je aan te melden (' + x.titel.toLowerCase() + ')', naar: 'kiezen/' });
    });
    (items || []).forEach(function (i) {
      if (i.klaar || !i.hard || !i.eind || i.eind < v || gehad[i.id] || (i.eind <= m18 && i.id === 'zorgverzekering')) return;
      uit.push({ soort: 'taak', datum: i.eind, titel: i.titel, naar: i.brief ? 'brief/' + i.brief.id + '/' : 'taak/' + i.id + '/' });
    });
    if (route(p).length && ['vmbo', 'havo', 'vwo'].indexOf(p.school) >= 0) uit.push({ soort: 'start', datum: new Date(T.examenjaar(p, v), 8, 1), maand: true, titel: 'Je nieuwe opleiding begint (meestal)', naar: '' });
    return uit.sort(function (a, b) { return a.datum - b.datum; }).slice(0, 5);
  }

  return { euro: euro, getal: getal, nogDagen: nogDagen, overTekst: overTekst, wanneer18: wanneer18, telZin: telZin, weekdag: weekdag, opbrengst: opbrengst, route: route, deadlines: deadlines, niveaus: niveaus, voorNiveau: voorNiveau,
    dagen: dagen, dagStand: dagStand, naamVan: naamVan, dagKalender: dagKalender, gescoord: gescoord, vergelijk: vergelijk, documenten: documenten,
    mapStand: mapStand, sleutels: sleutels, wieZin: wieZin, komt: komt, zinLijst: zinLijst, vers: vers };
})(typeof Tijdlijn !== 'undefined' ? Tijdlijn : require(process.argv[2]));

if (typeof module !== 'undefined' && module.exports) module.exports = Groei;
