/* 18 Hulp: filter op de zoekpagina. Gegenereerd door tools/hulp_html.py uit tools/hulp_zoek.js.
   Zonder JavaScript staat de hele lijst er gewoon. Wat je typt, blijft in de browser: er gaat niets naar ons. */
(function () {
  'use strict';
  function schoon(s) {
    s = String(s || '').toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
  }
  /* Startpagina: het zoekveld stuurt je naar de zoekpagina, met het woord na # (gaat niet naar de server). */
  var NAAM = '18hulp-zoek:';
  var start = document.getElementById('zs-form');
  if (start) {
    start.addEventListener('submit', function (e) {
      e.preventDefault();
      var w = document.getElementById('zs').value.trim().replace(/[\uD800-\uDFFF]/g, '').slice(0, 100);
      /* Het woord gaat mee in window.name, niet in het adres: zo komt het niet in je geschiedenis.
         Op een gewone site is zoek/ genoeg; vanaf schijf (file://) is index.html nodig. */
      window.name = w ? NAAM + w : '';
      location.href = location.protocol === 'file:' ? 'zoek/index.html' : 'zoek/';
    });
    start.hidden = false;
  }
  var form = document.getElementById('zk-form');
  var veld = document.getElementById('zk');
  var status = document.getElementById('zk-status');
  var niets = document.getElementById('zk-niets');
  if (!form || !veld) return;
  var woorden = Array.prototype.slice.call(document.querySelectorAll('.zk-lijst > li'));
  var groepen = Array.prototype.slice.call(document.querySelectorAll('.zk-groep'));
  var letters = document.querySelector('.letters');
  var klok = null;
  function filter() {
    var q = schoon(veld.value);
    /* Ook als je meer typt dan het woord, of meer woorden: "aanmaningen", "Centraal Justitieel Incassobureau". */
    var delen = q.split(' ').filter(function (w) { return w.length >= 3; });
    var n = 0;
    woorden.forEach(function (li) {
      var z = li.getAttribute('data-z');
      var ja = !q || z.indexOf(q) >= 0 || (z.length >= 3 && q.indexOf(z) >= 0) || delen.some(function (w) {
        return z.indexOf(w) >= 0 || (z.length >= 3 && w.indexOf(z) >= 0);
      });
      li.hidden = !ja;
      if (ja) n++;
    });
    groepen.forEach(function (g) { g.hidden = !g.querySelector('.zk-lijst > li:not([hidden])'); });
    if (letters) letters.hidden = !!q;
    niets.hidden = !q || n > 0;
    clearTimeout(klok);
    klok = setTimeout(function () {
      var voor = ' voor \u201e' + veld.value.trim() + '\u201d';
      status.textContent = !q ? '' : n === 0 ? 'Niets gevonden' + voor + '.' : n === 1 ? '1 woord gevonden' + voor + '.' : n + ' woorden gevonden' + voor + '.';
    }, 400);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); filter(); });
  veld.addEventListener('input', filter);
  form.hidden = false;
  /* Woord van de startpagina: uit window.name, daarna meteen leeg. */
  var w = '';
  try { if (String(window.name).indexOf(NAAM) === 0) w = String(window.name).slice(NAAM.length, NAAM.length + 100); window.name = ''; }
  catch (e) { w = ''; }
  if (w) { veld.value = w; filter(); veld.focus(); }
  else if (veld.value) filter();
})();
