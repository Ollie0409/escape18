/* 18 Hulp: filter op de zoekpagina. Gegenereerd door tools/hulp_html.py uit tools/hulp_zoek.js.
   Zonder JavaScript staat de hele lijst er gewoon. Wat je typt, blijft in de browser: er gaat niets naar ons. */
(function () {
  'use strict';
  function schoon(s) {
    s = String(s || '').toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
  }
  /* Startpagina: het zoekveld stuurt je naar de zoekpagina, met het woord na # (gaat niet naar de server). */
  var start = document.getElementById('zs-form');
  if (start) {
    start.addEventListener('submit', function (e) {
      e.preventDefault();
      var w = document.getElementById('zs').value.trim().replace(/[\uD800-\uDFFF]/g, '').slice(0, 100);
      /* Op een gewone site is zoek/ genoeg; vanaf schijf (file://) is index.html nodig. */
      location.href = (location.protocol === 'file:' ? 'zoek/index.html' : 'zoek/') + (w ? '#q=' + encodeURIComponent(w) : '');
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
  veld.addEventListener('input', function () {
    filter();
    /* Het adres volgt wat je typt (zonder nieuwe stap in de geschiedenis), zodat terug en vooruit kloppen. */
    try { history.replaceState(null, '', veld.value ? '#q=' + encodeURIComponent(veld.value) : location.pathname + location.search); }
    catch (e) { /* file://, oude browser of een half teken */ }
  });
  form.hidden = false;
  /* Woord uit de startpagina: zoek/#q=... */
  function uitAdres() {
    var m = /(?:^#|&)q=([^&]*)/.exec(location.hash || '');
    if (!m) return false;
    var w = '';
    try { w = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { w = ''; }
    veld.value = w.slice(0, 100);
    filter();
    return true;
  }
  window.addEventListener('hashchange', uitAdres);
  if (uitAdres()) veld.focus(); /* van de startpagina: je hoort het woord en het aantal */
  else if (veld.value) filter();
})();
