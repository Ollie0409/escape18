/* App rond je 18e: de start (begin.js). Drie korte stappen op het eerste scherm: wanneer word je 18, wat doe je nu, wat heb je al.
   Al na de eerste stap zie je iets over jezelf. Gegenereerd door tools/app_html.py uit tools/app_begin.js. Er gaat niets naar ons. */
var Begin = (function () {
  'use strict';
  var doc = document, D = Deel, el = D.el, T = Tijdlijn, S = D.S;
  var MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var SCHOLEN = [['vmbo', 'vmbo'], ['havo', 'havo'], ['vwo', 'vwo'], ['mbo', 'mbo'], ['werk', 'Ik werk'], ['anders', 'Iets anders']];
  var vak, a = {}; /* de antwoorden tot nu toe; staan nog nergens opgeslagen */

  function stap(kop, kinderen, nr) {
    vak.textContent = '';
    vak.setAttribute('data-stap', String(nr));
    vak.appendChild(el('p.stapteller', 'Stap ' + nr + ' van 3'));
    kinderen.forEach(function (k) { if (k) vak.appendChild(k); });
    if (nr > 1) { D.focus(kop); window.scrollTo(0, 0); }
  }
  function profiel() {
    return { geboren: a.jaar + '-' + a.maand, school: a.school || 'anders', leerjaar: a.leerjaar || null, leerweg: a.school === 'mbo' ? a.leerweg || 'weetniet' : null,
      daarna: '', fixus: '', bijbaan: '', wonen: '', gemeente: '' };
  }

  /* ---------- stap 1 ---------- */
  function een() {
    var nu = new Date().getFullYear(), h = el('h1', 'Wanneer word jij 18?');
    function door() { if (a.maand && a.jaar) twee(); }
    var jaren = [];
    for (var j = nu - 19; j <= nu - 15; j++) jaren.push([String(j), String(j)]);
    jaren.push(['', 'Ander jaar']);
    var ander = el('p.ander-jaar', null); ander.hidden = true;
    var lab = el('label', 'Geboortejaar', { 'for': 'bg-jaar' }), sel = el('select#bg-jaar', [el('option', 'Kies', { value: '' })]);
    for (j = nu - 14; j >= nu - 25; j--) if (j < nu - 19 || j > nu - 15) sel.appendChild(el('option', String(j), { value: String(j) }));
    sel.addEventListener('change', function () { a.jaar = sel.value; door(); });
    ander.appendChild(lab); ander.appendChild(sel);
    var maanden = D.keuze('Geboortemaand', MND.map(function (m, i) { return [('0' + (i + 1)).slice(-2), m, T.MAANDEN[i]]; }), function (w) { a.maand = w; wijs(); door(); }, 'maanden');
    var jaarrij = D.keuze('Geboortejaar', jaren, function (w) { a.jaar = w; ander.hidden = !!w; if (!w) sel.focus(); door(); }, 'jaren');
    var hint = el('p.klein.bg-hint', 'Tik je geboortemaand en je geboortejaar aan.', { role: 'status', 'aria-live': 'polite' });
    function wijs() { if (!a.jaar) hint.textContent = 'En nu het jaar.'; }
    stap(h, [h, hint, maanden, jaarrij, ander], 1);
  }

  /* ---------- stap 2: meteen iets over jou ---------- */
  function telkop(p, v) {
    var m18 = T.maand18(p), n = Groei.nogDagen(m18, v), h, onder;
    if (n > 0) {
      h = el('h1', n === 1 ? 'Nog 1 dag' : 'Nog ' + n + ' dagen');
      onder = 'tot ' + T.nlMaand(m18) + '. In die maand word je 18.';
    } else { h = el('h1', 'Je bent 18'); onder = T.leeftijd(p, v) > 18 ? 'Al sinds ' + T.nlMaand(m18) + '.' : 'Sinds ' + T.nlMaand(m18) + '. Tijd om te halen waar je recht op hebt.'; }
    return { h: h, rij: el('div.telkop', [D.blad(n > 0 ? 'nog' : 'je bent', n > 0 ? n : 18, n > 0 ? (n === 1 ? 'dag' : 'dagen') : 'jaar'), el('div', [h, el('p.lead', onder)])]), al: n <= 0 };
  }
  function bedragRij(x) {
    return el('li.bedrag', [el('span.bedrag-geld', [(x.hoogstens ? 'tot ' : ''), el('strong', '\u20ac\u00a0' + x.bedrag), ' per ' + x.per]), el('span.bedrag-naam', x.was ? x.naam + ' (17 jaar: \u20ac\u00a0' + x.was + ')' : x.naam)]);
  }
  function twee() {
    var v = D.vandaag(), p = profiel(); p.school = 'anders'; p.leerjaar = null; p.leerweg = null;
    var k = telkop(p, v), o = Groei.opbrengst(S, p, v), jong = T.leeftijd(p, v) < 17;
    var lijst = o.nu.concat(o.uur ? [o.uur] : []);
    var meer = el('div.meer-vraag', null, { 'aria-live': 'polite' });
    var scholen = D.keuze('Wat doe je nu?', SCHOLEN, function (w) { a.school = w; a.leerjaar = null; a.leerweg = null; vraagMeer(meer); });
    stap(k.h, [k.rij,
      lijst.length ? el('section.opbrengst', [el('h2', k.al ? 'Dit kan er voor jou zijn' : 'Dit kan er dan voor jou zijn'), el('ul', lijst.map(bedragRij)),
        el('p.klein', 'Bedragen voor 2027. Zorgtoeslag hangt af van je inkomen, je betaalt ook zelf zorgpremie en je moet hem zelf aanvragen.' + (jong ? ' Tegen de tijd dat je 18 wordt, zijn de bedragen anders.' : '')), D.bronnen(lijst)]) : null,
      el('section', [el('h2', 'Wat doe je nu?'), scholen, meer]),
      D.knop('tekstknop', 'Andere maand of ander jaar', function () { a = {}; een(); vak.querySelector('.kies').focus(); })], 2);
  }
  function vraagMeer(meer) {
    meer.textContent = '';
    var max = T.SCHOOL[a.school] || 0, i, o = [];
    if (!max) { drie(); return; }
    for (i = 1; i <= max; i++) o.push([String(i), String(i)]);
    meer.appendChild(el('h3', a.school === 'mbo' ? 'Welk niveau?' : 'Welke klas?'));
    meer.appendChild(D.keuze(a.school === 'mbo' ? 'Niveau' : 'Klas', o, function (w) {
      a.leerjaar = +w;
      if (a.school !== 'mbo') { drie(); return; }
      if (meer.querySelector('.leerweg')) return;
      meer.appendChild(el('h3', 'Welke leerweg?'));
      meer.appendChild(D.keuze('Leerweg', [['bol', 'bol, vooral school'], ['bbl', 'bbl, vooral werken'], ['weetniet', 'Weet ik niet']], function (l) { a.leerweg = l; drie(); }, 'leerweg'));
      meer.lastChild.scrollIntoView({ block: 'nearest' });
    }, 'klassen'));
    if (meer.scrollIntoView) meer.scrollIntoView({ block: 'nearest', behavior: D.rustig() ? 'auto' : 'smooth' });
  }

  /* ---------- stap 3: wat heb je al? ---------- */
  function drie() {
    var p = profiel(), v = D.vandaag();
    if (!T.geldigProfiel(p)) { een(); return; }
    var o = Groei.opbrengst(S, p, v), grens = new Date(v.getFullYear(), v.getMonth() + 3, v.getDate());
    var items = T.maak(p, TAKEN, v, {}, []).items, al = items.filter(function (i) { return !i.taak.info && i.start && i.start <= grens && !i.hard || i.id === 'zorgverzekering' && i.start <= grens; });
    var heb = {}, h = el('h1', o.nu.length > 1 ? 'Samen kan dat ' + o.perMaand + ' per maand zijn' : 'Je lijst is bijna klaar');
    var chips = el('div.keuze.al', null, { role: 'group', 'aria-label': 'Wat heb je al geregeld?' });
    al.slice(0, 6).forEach(function (i) {
      chips.appendChild(D.knop('kies', i.titel, function (e) { heb[i.id] = !heb[i.id]; e.currentTarget.setAttribute('aria-pressed', String(!!heb[i.id])); }, { 'aria-pressed': 'false', 'data-w': i.id }));
    });
    var fout = el('p.foutmelding', '', { role: 'alert' });
    function bewaar(blijvend) {
      var y = App18.lees(), d = y ? y.data : App18.leeg();
      d.profiel = p;
      Object.keys(heb).forEach(function (id) { if (heb[id]) d.taken[id] = { klaar: App18.vandaagIso() }; });
      d.instellingen.dag = App18.vandaagIso();
      if (!App18.schrijf(d, blijvend)) { fout.textContent = 'Je browser laat ons niets bewaren, ook niet voor even. Je kunt alle taken hieronder wel lezen.'; return; }
      window.dispatchEvent(new CustomEvent('app-begin-klaar'));
    }
    stap(h, [h,
      o.nu.length ? el('section.opbrengst', [el('p', o.nu.length > 1 ? 'Als je het zelf aanvraagt. Dit past bij ' + (p.school === 'werk' || p.school === 'anders' ? 'jou' : T.schoolTekst(p)) + ':' : 'Dit kan er voor jou zijn, als je het zelf aanvraagt:'),
        el('ul', o.nu.map(bedragRij)), D.bronnen(o.nu)]) : null,
      al.length ? el('section', [el('h2', 'Wat heb je al geregeld?'), el('p.klein', 'Tik aan wat klaar is. Niets? Ook goed.'), chips]) : null,
      fout,
      el('div.knoppen.vast-onder', [D.knop('knop.groot-knop', 'Laat mijn lijst zien', function () { bewaar(true); }, { id: 'bg-bewaar' }),
        D.knop('tekstknop', 'Alleen nu bekijken, niets bewaren', function () { bewaar(false); }, { id: 'bg-nu' })]),
      el('p.klein', 'Je lijst staat alleen op dit toestel. Deel je het met anderen? Kies dan Alleen nu: dan is alles weg als je dit tabblad sluit.')], 3);
  }

  function start(waar) { vak = waar; a = {}; vak.hidden = false; een(); }
  return { start: start, telkop: telkop, bedragRij: bedragRij };
})();
