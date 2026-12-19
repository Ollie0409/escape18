/* Escape 18, klasgereedschap: tweetallen. Willekeurig met crypto.getRandomValues. Bij een oneven aantal één drietal (het laatste).
   Namen staan alleen in het tekstvak van deze pagina: niets wordt opgeslagen (ook niet in de browser, geen cookies) of verstuurd. */
(function () {
  'use strict';
  var box = document.querySelector('[data-tw]'); if (!box) return;
  var nIn = document.getElementById('tw-n'), names = document.getElementById('tw-names'), list = box.querySelector('[data-pairs]'), count = box.querySelector('[data-count]'), board = box.querySelector('[data-board]');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(n) { var a = new Uint32Array(1); var lim = Math.floor(4294967296 / n) * n, x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % n; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function people() {
    var ns = names.value.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (ns.length >= 2) return { list: ns, named: true };
    var n = Math.max(2, Math.min(40, parseInt(nIn.value, 10) || 0));
    nIn.value = n;
    var l = []; for (var i = 1; i <= n; i++) l.push(String(i));
    return { list: l, named: false };
  }
  function make() {
    var p = people(), a = shuffle(p.list.slice()), groups = [];
    for (var i = 0; i + 1 < a.length; i += 2) groups.push([a[i], a[i + 1]]);
    if (a.length % 2) groups[groups.length - 1].push(a[a.length - 1]);
    if (!p.named) groups.forEach(function (g) { g.sort(function (x, y) { return x - y; }); });
    list.classList.remove('go'); void list.offsetWidth; list.classList.add('go');
    list.innerHTML = groups.map(function (g, k) {
      var three = g.length === 3, who = three ? esc(g[0]) + ', ' + esc(g[1]) + ' en ' + esc(g[2]) : esc(g[0]) + ' en ' + esc(g[1]);
      return '<li class="kb-pair' + (three ? ' three' : '') + '" data-i="' + k + '"><span class="h">' + (three ? 'Drietal ' : 'Tweetal ') + (k + 1) + '</span><span class="m">' + who + '</span></li>';
    }).join('');
    list.querySelectorAll('[data-i]').forEach(function (li) { li.style.setProperty('--i', li.getAttribute('data-i')); });
    var n = a.length, three = n % 2 ? ' (waarvan 1 drietal)' : '';
    count.textContent = n + (p.named ? ' namen' : ' leerlingen') + ': ' + groups.length + ' groepjes' + three + '.';
    var g = box.querySelector('[data-goud]'); g.hidden = false;
    box.querySelector('[data-goud-link]').setAttribute('href', 'goud-teller.html?tweetallen=' + groups.length);
    box.querySelector('[data-make]').textContent = 'Opnieuw husselen';
  }
  box.querySelector('[data-make]').addEventListener('click', make);
  box.querySelector('[data-clear-names]').addEventListener('click', function () { names.value = ''; names.focus(); });
  var full = box.querySelector('[data-full]');
  if (!board.requestFullscreen) full.hidden = true;
  full.addEventListener('click', function () { if (!list.children.length) make(); if (board.requestFullscreen) board.requestFullscreen().catch(function () { }); });
})();
