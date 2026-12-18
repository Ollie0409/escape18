/* Escape 18, gereedschap: Budget op kamers. De leerling vult zelf alle bedragen in; er staan geen standaardbedragen in.
   Niets wordt opgeslagen (ook niet in de browser) of verstuurd. Week naar maand: x 52 / 12; jaar naar maand: / 12. */
(function () {
  'use strict';
  var form = document.querySelector('[data-bd]'); if (!form) return;
  var EUR = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  var $ = function (s) { return form.querySelector(s); };
  var GROUPS = { vast: { name: 'Vaste lasten', cls: 'c1' }, dag: { name: 'Dagelijkse uitgaven', cls: 'c2' } };
  var own = 0;

  function num(v) {
    v = String(v || '').replace(/[€\s]/g, '');
    if (!v) return 0;
    if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.');     // 1.200,50
    else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');          // 1.200
    else v = v.replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : 0;
  }
  function perMonth(n, p) { return p === 'w' ? n * 52 / 12 : p === 'j' ? n / 12 : n; }
  function rowsOf(g) { return Array.prototype.slice.call(form.querySelectorAll('[data-list="' + g + '"] .bd-row')); }
  function nameOf(r) { var o = r.querySelector('.bd-name'); return o ? (o.value.trim() || 'Eigen post') : r.querySelector('label').textContent; }
  function valOf(r) { return perMonth(num(r.querySelector('input[inputmode]').value), r.querySelector('select').value); }
  function sum(g) { return rowsOf(g).reduce(function (a, r) { return a + valOf(r); }, 0); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(v, max) { return max > 0 ? (v / max * 100) : 0; }
  function seg(cls, v, max, label) { return v > 0 ? '<span class="bd-seg ' + cls + '" data-w="' + pct(v, max).toFixed(3) + '"><span class="bd-tip">' + esc(label) + ': ' + EUR.format(v) + '</span></span>' : ''; }

  function update() {
    var inc = sum('in'), vast = sum('vast'), dag = sum('dag'), out = vast + dag, left = inc - out, max = Math.max(inc, out);
    var L = $('[data-left]'), S = $('[data-state]');
    L.textContent = EUR.format(left); L.classList.toggle('neg', left < 0);
    $('#bd-h').textContent = left < 0 ? 'Tekort per maand' : 'Over per maand';
    var mini = $('[data-mini-t]'); if (mini) mini.textContent = (left < 0 ? 'Tekort per maand: ' + EUR.format(-left) : 'Over per maand: ' + EUR.format(left));
    if (!inc && !out) S.textContent = 'Vul je bedragen in.';
    else if (left < 0) S.textContent = 'Je geeft ' + EUR.format(-left) + ' per maand meer uit dan er binnenkomt. Per jaar is dat ' + EUR.format(-left * 12) + '.';
    else if (left === 0) S.textContent = 'Precies rond. Er blijft niets over voor iets onverwachts.';
    else S.textContent = 'Er blijft ' + EUR.format(left) + ' per maand over. Per jaar is dat ' + EUR.format(left * 12) + '.';
    var ch = $('[data-chart]');
    if (max > 0) {
      ch.innerHTML = '<div><div class="bd-bar-l"><span>Inkomsten</span><span>' + EUR.format(inc) + '</span></div><div class="bd-track">' + seg('in', inc, max, 'Inkomsten') + seg('tekort', Math.max(0, -left), max, 'Tekort') + '</div></div>' +
        '<div><div class="bd-bar-l"><span>Uitgaven</span><span>' + EUR.format(out) + '</span></div><div class="bd-track">' + seg('c1', vast, max, GROUPS.vast.name) + seg('c2', dag, max, GROUPS.dag.name) + seg('over', Math.max(0, left), max, 'Over') + '</div></div>';
      var lg = '<li><i class="c1"></i>Vaste lasten ' + EUR.format(vast) + '</li><li><i class="c2"></i>Dagelijkse uitgaven ' + EUR.format(dag) + '</li>';
      lg += left >= 0 ? '<li><i class="over"></i>Over ' + EUR.format(left) + '</li>' : '<li><i class="tekort"></i>Tekort ' + EUR.format(-left) + '</li>';
      $('[data-legend]').innerHTML = lg;
    } else { ch.innerHTML = ''; $('[data-legend]').innerHTML = ''; }
    var all = [];
    ['vast', 'dag'].forEach(function (g) { rowsOf(g).forEach(function (r) { var v = valOf(r); if (v > 0) all.push({ n: nameOf(r), v: v, c: GROUPS[g].cls }); }); });
    all.sort(function (a, b) { return b.v - a.v; });
    var top = all.slice(0, 5), big = top.length ? top[0].v : 0;
    $('[data-top-h]').hidden = !top.length;
    $('[data-top]').innerHTML = top.map(function (t) { return '<li><span>' + esc(t.n) + '</span><span>' + EUR.format(t.v) + ' <span class="g-small">(' + Math.round(t.v / out * 100) + '% van je uitgaven)</span></span><span class="bar ' + t.c + '" data-w="' + pct(t.v, big).toFixed(2) + '" aria-hidden="true"></span></li>'; }).join('');
    // Breedtes via CSSOM: de CSP staat geen style-attributen in HTML toe
    form.querySelectorAll('[data-w]').forEach(function (el) { el.style.width = el.getAttribute('data-w') + '%'; });
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var g = add.getAttribute('data-add'), id = 'own-' + (++own), list = form.querySelector('[data-list="' + g + '"]');
      var row = document.createElement('div'); row.className = 'bd-row own'; row.setAttribute('data-g', g);
      row.innerHTML = '<input class="g-input bd-name" id="' + id + '-n" type="text" autocomplete="off" placeholder="Naam van de post" aria-label="Naam van je eigen post">' +
        '<span class="bd-money"><input class="g-input" id="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Bedrag van je eigen post"></span>' +
        '<select class="g-select" aria-label="Hoe vaak: eigen post"><option value="m" selected>per maand</option><option value="w">per week</option><option value="j">per jaar</option></select>' +
        '<button type="button" class="bd-del" aria-label="Eigen post verwijderen">×</button>';
      list.appendChild(row); row.querySelector('.bd-name').focus(); return;
    }
    var del = e.target.closest('.bd-del');
    if (del) { var r = del.closest('.bd-row'), btn = form.querySelector('[data-add="' + r.getAttribute('data-g') + '"]'); r.remove(); btn.focus(); update(); return; }
    if (e.target.closest('[data-clear]')) {
      form.querySelectorAll('.bd-row.own').forEach(function (r) { r.remove(); });
      form.querySelectorAll('input').forEach(function (i) { i.value = ''; });
      form.querySelectorAll('select').forEach(function (s) { s.value = 'm'; });
      update(); var first = form.querySelector('input'); if (first) first.focus(); return;
    }
    if (e.target.closest('[data-print]')) window.print();
  });
  update();
})();
