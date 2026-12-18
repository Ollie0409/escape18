/* Escape 18, klasgereedschap: goud-teller. Per tweetal (alleen een nummer) goud, zilver of brons. Geen namen, geen geld,
   niets opgeslagen of verstuurd. ?tweetallen=<n> zet het aantal (vanuit Tweetallen maken). */
(function () {
  'use strict';
  var box = document.querySelector('[data-gt]'); if (!box) return;
  var nIn = document.getElementById('gt-n'), grid = box.querySelector('[data-grid]'), live = box.querySelector('[data-live]'), board = box.querySelector('[data-board]');
  var R = [['goud', 'Goud'], ['zilver', 'Zilver'], ['brons', 'Brons']], state = [];
  var q = /[?&]tweetallen=(\d{1,2})/.exec(location.search); if (q) nIn.value = Math.max(1, Math.min(30, +q[1]));
  function build() {
    var n = Math.max(1, Math.min(30, parseInt(nIn.value, 10) || 1)); nIn.value = n;
    state = state.slice(0, n); while (state.length < n) state.push('');
    grid.innerHTML = state.map(function (s, k) {
      return '<li class="gt-team' + (s ? ' ' + s : '') + '" data-k="' + k + '"><p class="h" id="gt-t' + k + '">Tweetal ' + (k + 1) + '</p><div class="gt-opts" role="group" aria-labelledby="gt-t' + k + '">' +
        R.map(function (r) { return '<button type="button" class="gt-opt ' + r[0] + '" data-r="' + r[0] + '" aria-pressed="' + (s === r[0]) + '">' + r[1] + '</button>'; }).join('') + '</div></li>';
    }).join('');
    totals(null);
  }
  function totals(changed) {
    var t = { goud: 0, zilver: 0, brons: 0, open: 0 };
    state.forEach(function (s) { t[s || 'open']++; });
    Object.keys(t).forEach(function (k) {
      var el = box.querySelector('[data-tot="' + k + '"]'); if (el.textContent !== String(t[k])) { el.textContent = t[k]; if (k === changed) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
    });
    return t;
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-r]'); if (!b) return;
    var li = b.closest('[data-k]'), k = +li.getAttribute('data-k'), r = b.getAttribute('data-r');
    state[k] = state[k] === r ? '' : r;
    li.className = 'gt-team' + (state[k] ? ' ' + state[k] : '');
    li.querySelectorAll('[data-r]').forEach(function (x) { x.setAttribute('aria-pressed', String(state[k] === x.getAttribute('data-r'))); });
    var t = totals(state[k] || null);
    live.textContent = 'Tweetal ' + (k + 1) + ': ' + (state[k] || 'niets gekozen') + '. Goud ' + t.goud + ', zilver ' + t.zilver + ', brons ' + t.brons + '.';
  });
  nIn.addEventListener('change', build);
  box.querySelector('[data-reset]').addEventListener('click', function () { state = []; build(); live.textContent = 'Het bord is leeg.'; });
  var full = box.querySelector('[data-full]');
  if (!board.requestFullscreen) full.hidden = true;
  full.addEventListener('click', function () { if (board.requestFullscreen) board.requestFullscreen().catch(function () { }); });
  build();
})();
