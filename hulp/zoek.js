/* 18 Hulp: filter op de zoekpagina. Gegenereerd door tools/hulp_html.py uit tools/hulp_zoek.js.
   Zonder JavaScript staat de hele lijst er gewoon. Wat je typt, blijft in de browser: er gaat niets naar ons. */
(function () {
  'use strict';
  function schoon(s) {
    s = String(s || '').toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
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
      status.textContent = !q ? '' : n === 0 ? 'Niets gevonden.' : n === 1 ? '1 woord gevonden.' : n + ' woorden gevonden.';
    }, 400);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); filter(); });
  veld.addEventListener('input', filter);
  form.hidden = false;
  if (veld.value) filter();
})();
