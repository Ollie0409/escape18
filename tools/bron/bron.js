/* De bron: zet elke waarde op de dag van vandaag. Alle tekst staat al in de html; dit script kiest alleen wat je ziet.
   Geen verzoeken naar buiten, geen cookies, geen localStorage. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, $ = function (s, e) { return (e || D).querySelector(s); }, $$ = function (s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); };
  var MND = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ');
  var feiten = $$('.f'), stand = H.getAttribute('data-stand'), dag = '';

  // De dag in Nederland, ook als je telefoon op een andere tijdzone staat.
  function vandaag() {
    try {
      var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day;
    } catch (e) { var d = new Date(), t = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + t(d.getMonth() + 1) + '-' + t(d.getDate()); }
  }
  function lang(s) { var a = s.split('-'); return (+a[2]) + '\u00a0' + MND[a[1] - 1] + ' ' + a[0]; }
  function dagenTot(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function toon(e, aan) { if (e) e.hidden = !aan; }

  function zet(f) {
    var ps = $$('.p', f), nu = -1, laatst = -1, i, p, van, tot, straks = -1;
    for (i = 0; i < ps.length; i++) {
      van = ps[i].getAttribute('data-van') || ''; tot = ps[i].getAttribute('data-tot') || '';
      if (van <= dag) laatst = i;
      if (van <= dag && (!tot || dag <= tot)) nu = i;
      if (van > dag && straks < 0) straks = i;
    }
    var uit = nu < 0 || dag > ps[nu].getAttribute('data-na');
    if (uit) nu = -1;
    f.classList.toggle('uit', uit);
    toon($('.nakijk', f), uit); toon($('.wuit', f), uit);
    for (i = 0; i < ps.length; i++) {
      p = ps[i]; van = p.getAttribute('data-van') || '';
      var st = i === nu ? 'nu' : van > dag ? 'straks' : uit && i === laatst ? 'uit' : 'was';
      p.setAttribute('data-s', st);
      var dat = $('.dat', p); dat.textContent = dat.textContent.replace(/^(Geldt|Gold) (van|tot|vanaf) /, (st === 'was' || st === 'uit' ? 'Gold' : 'Geldt') + ' $2 ');
      $('.lab', p).textContent = { nu: 'Vandaag', straks: 'Straks', was: 'Hiervoor', uit: 'Dit lazen we de vorige keer' }[st];
      toon($('.z0', p), st !== 'straks'); toon($('.z1', p), st === 'straks');
    }
    $$('.wp', f).forEach(function (e, k) { toon(e, k === nu); });
    $('.per', f).classList.toggle('twee', nu > -1 && straks > -1);
    $$('.sp', f).forEach(function (e) { toon(e, +e.getAttribute('data-i') === straks); });
    $$('.tp', f).forEach(function (e, k) { toon(e, k === nu); });
    return uit;
  }

  function log() {
    var vak = $('#log'), groepen = $$('details', vak), n = 0, eerst = null;
    groepen.sort(function (a, b) { var x = a.getAttribute('data-op'), y = b.getAttribute('data-op'), fx = x > dag, fy = y > dag; return fx !== fy ? (fx ? -1 : 1) : fx ? (x < y ? -1 : 1) : (x < y ? 1 : -1); });
    groepen.forEach(function (g) {
      var op = g.getAttribute('data-op'), straks = op > dag, m = g.querySelectorAll('li').length;
      g.classList.toggle('in', !straks);
      $('.wn', g).textContent = straks ? 'Verandert op ' + lang(op) : 'Veranderd op ' + lang(op);
      if (straks && !eerst) { eerst = op; n = m; }
      vak.appendChild(g);
    });
    groepen.forEach(function (g, k) { g.open = k === 0; });
    var t = $('.tel');
    if (eerst) {
      var r = dagenTot(dag, eerst);
      $('.t1', t).textContent = 'Over'; $('.t2', t).textContent = r; $('.t3', t).textContent = (r === 1 ? 'dag ' : 'dagen ') + (n === 1 ? 'verandert hier 1 feit' : 'veranderen hier ' + n + ' feiten');
      $('.t4', t).textContent = 'Zie wat er verandert';
    } else { $('.t1', t).textContent = ''; $('.t2', t).textContent = ''; $('.t3', t).textContent = 'Wat er hierna verandert, weten we nog niet.'; $('.t4', t).textContent = 'Zie wat er veranderde'; }
  }

  function alles() {
    dag = vandaag();
    var a = dag.split('-'), n = 0;
    $('.dag .d1').textContent = 'Vandaag'; $('.dag .d2').textContent = +a[2]; $('.dag .d3').textContent = MND[a[1] - 1] + ' ' + a[0];
    feiten.forEach(function (f) { if (zet(f)) n++; });
    log();
    var u = $('#uitstand'); toon(u, n > 0);
    u.textContent = n === 1 ? '1 feit moeten we opnieuw nakijken. Daar staat geen geel.' : n + ' feiten moeten we opnieuw nakijken. Daar staat geen geel.';
    // De dag van nalezen (#nagelezen) komt uit de bouw en verandert hier nooit: alleen echt lezen telt.
    $('#geprint').textContent = 'Geprint op ' + lang(dag) + '. Dit zijn de waarden van die dag.';
    H.setAttribute('data-dag', dag);
  }

  // zoeken: alle woorden moeten voorkomen
  function plat(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00a0/g, ' ').replace(/€ /g, '€').replace(/\s+/g, ' '); }
  var index = null, q = $('#q'), uitslag = $('#uitslag');
  function zoek() {
    var ws = plat(q.value).split(' ').filter(Boolean), n = 0;
    if (!index) index = feiten.map(function (f) { return plat(f.getAttribute('data-z') + ' ' + f.textContent); });
    feiten.forEach(function (f, i) { var ja = ws.every(function (w) { return index[i].indexOf(w) > -1; }); f.hidden = !ja; if (ja) n++; });
    $$('.gr').forEach(function (g) { g.hidden = !$('.f:not([hidden])', g); });
    $$('.thema').forEach(function (t) { t.hidden = !$('.f:not([hidden])', t); });
    toon($('#wis'), ws.length > 0); toon($('.start'), !ws.length); H.classList.toggle('zoekt', ws.length > 0);
    uitslag.textContent = !ws.length ? '' : !n ? 'Niets gevonden. Hier staan alleen bedragen, leeftijden en datums. Probeer één woord, zoals borg.' : n === 1 ? '1 feit gevonden' : n + ' feiten gevonden';
  }

  // één feit openen via de link
  function naarFeit(springen) {
    var id; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    var f = id && D.getElementById(id);
    if (!f) return;
    if (f.classList.contains('f')) { if (f.hidden) { q.value = ''; zoek(); } f.open = true; }
    else if (f.hidden) { q.value = ''; zoek(); }
    if (springen) f.scrollIntoView();
  }

  var meld = $('.meld'), klok;
  function zeg(t) { meld.textContent = t; meld.classList.add('op'); clearTimeout(klok); klok = setTimeout(function () { meld.classList.remove('op'); }, 2600); }
  function kopieer(t, klaar) {
    t = t.replace(/\u00a0/g, ' ');
    function oud() {
      var a = D.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.top = '0'; D.body.appendChild(a); a.select();
      var ok = false; try { ok = D.execCommand('copy'); } catch (e) { /* dan niet */ }
      a.remove(); zeg(ok ? klaar : 'Kopiëren lukt niet. Houd de zin ingedrukt en kies kopieer.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { zeg(klaar); }, oud); else oud();
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k'), f = b.closest('.f'), p = b.closest('.p');
    if (k === 'zin' || k === 'bron') {
      var z = $('.z0:not([hidden]),.z1:not([hidden])', p).textContent;
      // De voorwaarden gaan altijd mee. Een zin zonder "voor wie" is op een andere site stelliger dan de wet.
      $$('.vw', f).forEach(function (e) { z += '\n' + e.textContent; });
      if (k === 'zin') kopieer(z, 'Zin met voorwaarden gekopieerd');
      else { var a = $('.of a', p); kopieer(z + '\n' + $('.dat', p).textContent + '\nBron: ' + a.textContent + ', gelezen op ' + $('.lees', p).getAttribute('data-g') + '. ' + a.href, 'Zin, voorwaarden, datum en bron gekopieerd'); }
    } else if (k === 'link') kopieer(location.href.split('#')[0].split('?')[0] + '#' + f.id, 'Link gekopieerd');
    else if (k === 'print') print(b.closest('.thema'));
  });
  function print(t) {
    if (t) { D.body.classList.add('alleen'); $$('.thema').forEach(function (x) { x.classList.toggle('ja', x === t); }); }
    window.print();
  }
  window.addEventListener('afterprint', function () { D.body.classList.remove('alleen'); });

  try {
    alles();
  } finally { H.classList.remove('wacht'); }
  q.addEventListener('input', zoek);
  $('#zoekform').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#wis').addEventListener('click', function () { q.value = ''; zoek(); q.focus(); });
  feiten.forEach(function (f) {
    f.addEventListener('toggle', function () { if (f.open && f.id !== location.hash.slice(1)) try { history.replaceState(null, '', '#' + f.id); } catch (e) { /* file:// */ } });
  });
  window.addEventListener('hashchange', function () { naarFeit(true); });
  naarFeit(true);
  // Blijft de pagina open tot na middernacht? Dan springen de waarden mee.
  function kijk() { if (vandaag() !== dag) alles(); }
  setInterval(kijk, 20000); D.addEventListener('visibilitychange', kijk);
  // Een kopie van alleen deze pagina, zodat hij zonder internet opent. Niets over de lezer.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* dan zonder */ }); });
})();
