/* Escape 18, feitenbank: zoeken en filteren. Er wordt niets opgeslagen of verstuurd. Zonder dit bestand staan alle feiten gewoon op de pagina. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), t = $('t'), d = $('d'), v = $('v');
  var lijst = Array.prototype.slice.call(document.querySelectorAll('.ft')), themas = Array.prototype.slice.call(document.querySelectorAll('.th'));
  var MND = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ');
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00a0/g, ' '); }
  function dag(s) { var p = s.split('-'); return +p[2] + ' ' + MND[p[1] - 1] + ' ' + p[0]; }
  function vandaag() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  var nu = vandaag();
  var feiten = lijst.map(function (el) {
    var f = { el: el, per: JSON.parse(el.getAttribute('data-per')), w: el.querySelector('.ft-w'), z: el.querySelector('.ft-z'), p: el.querySelector('.ft-p') };
    f.nieuw = f.w.innerHTML;
    f.nieuwTekst = f.w.textContent;
    f.tekst = norm(el.textContent + ' ' + el.closest('.th').querySelector('h2').textContent);
    var voorbij = f.per[0].tot && f.per[0].tot < nu;
    if (voorbij || el.getAttribute('data-check') < nu) {
      var m = document.createElement('p');
      m.className = 'ft-oud';
      m.textContent = voorbij ? 'Deze periode is voorbij. Kijk bij de bron voor het nieuwe bedrag.' : 'Dit feit is nog niet opnieuw nagekeken. Kijk bij de bron.';
      f.z.parentNode.insertBefore(m, f.z);
    }
    return f;
  });
  /* de periode die op een dag geldt; null als we die niet hebben */
  function op(f, dg) {
    for (var i = 0; i < f.per.length; i++) { var p = f.per[i]; if ((!p.van || p.van <= dg) && (!p.tot || p.tot >= dg)) return p; }
    return null;
  }
  function run() {
    var woorden = norm(q.value).split(/\s+/).filter(Boolean), dg = d.value, n = 0, onbekend = 0;
    feiten.forEach(function (f) {
      var hit = woorden.every(function (w) { return f.tekst.indexOf(w) > -1; }) && (!t.value || f.el.getAttribute('data-thema') === t.value) && (!v.checked || f.el.hasAttribute('data-wissel'));
      var p = dg && hit ? op(f, dg) : f.per[0];
      if (hit && !p) { hit = false; onbekend++; }
      f.el.hidden = !hit;
      if (hit) n++;
      var oud = hit && p !== f.per[0];
      f.w.innerHTML = oud ? p.w : f.nieuw;
      f.z.hidden = oud;
      f.el.classList.toggle('toen', oud);
      f.p.hidden = !oud;
      if (oud) f.p.textContent = 'Dit geldt op ' + dag(dg) + '. Vanaf ' + dag(f.per[0].van) + ' is het ' + f.nieuwTekst + '.';
    });
    themas.forEach(function (s) { s.hidden = !s.querySelector('.ft:not([hidden])'); });
    $('aantal').textContent = (n === 1 ? '1 feit' : n + ' feiten') + (dg ? ' voor ' + dag(dg) : '') + (onbekend ? '. Bij ' + onbekend + (onbekend === 1 ? ' ander feit' : ' andere feiten') + ' weten we de waarde op die dag niet.' : '');
    $('geen').hidden = n > 0;
  }
  $('filter').hidden = false;
  $('print').hidden = false;
  [q, t, d, v].forEach(function (x) { x.addEventListener('input', run); });
  $('wis').addEventListener('click', function () { q.value = t.value = d.value = ''; v.checked = false; run(); q.focus(); });
  $('print').addEventListener('click', function () { window.print(); });
  run();
})();
