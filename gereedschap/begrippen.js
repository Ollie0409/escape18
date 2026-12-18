/* Escape 18, gereedschap: begrippenlijst. Filtert op het woord en de uitleg. Niets wordt opgeslagen of verstuurd. */
(function () {
  'use strict';
  var q = document.getElementById('bg-q'); if (!q) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-term]')), count = document.getElementById('bg-count'), none = document.querySelector('[data-bg-none]');
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var text = items.map(function (it) { return { t: norm(it.querySelector('dt').textContent), d: norm(it.querySelector('dd').textContent) }; });
  function run() {
    var v = norm(q.value.trim()), n = 0;
    items.forEach(function (it, k) { var hit = !v || text[k].t.indexOf(v) > -1 || text[k].d.indexOf(v) > -1; it.hidden = !hit; if (hit) n++; });
    count.textContent = v ? (n === 1 ? '1 begrip gevonden' : n + ' begrippen gevonden') : items.length + ' begrippen';
    none.hidden = n > 0;
  }
  q.addEventListener('input', run);
  run();
})();
