/* Escape 18, klasgereedschap: goud-teller. Telt alleen het aantal tweetallen met goud (klasuitdaging uit de spelleiderskaart van Route 18:
   "Handen omhoog: wie had goud?", het aantal op het bord, zonder namen). Geen rang per tweetal, geen zilver of brons, geen geld.
   Niets opgeslagen of verstuurd. ?tweetallen=<n> zet het aantal tweetallen (vanuit Tweetallen maken). */
(function () {
  'use strict';
  var box = document.querySelector('[data-gt]'); if (!box) return;
  var nIn = document.getElementById('gt-n'), out = box.querySelector('[data-gold]'), of = box.querySelector('[data-of]'), dots = box.querySelector('[data-dots]'), live = box.querySelector('[data-live]'), board = box.querySelector('[data-board]');
  var gold = 0;
  var q = /[?&]tweetallen=(\d{1,2})/.exec(location.search); if (q) nIn.value = Math.max(1, Math.min(30, +q[1]));
  function total() { var n = Math.max(1, Math.min(30, parseInt(nIn.value, 10) || 1)); nIn.value = n; return n; }
  function render(bump) {
    var n = total(); gold = Math.max(0, Math.min(n, gold));
    out.textContent = gold; of.textContent = 'van de ' + n;
    if (bump) { out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
    var h = ''; for (var k = 0; k < n; k++) h += '<i' + (k < gold ? ' class="on"' : '') + '></i>'; dots.innerHTML = h;
    box.querySelector('[data-step="1"]').disabled = gold >= n;
    box.querySelector('[data-step="-1"]').disabled = gold <= 0;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (!b) return;
    gold += Number(b.getAttribute('data-step')); render(true);
    live.textContent = gold + (gold === 1 ? ' tweetal' : ' tweetallen') + ' met goud, van de ' + total() + '.';
  });
  nIn.addEventListener('change', function () { render(false); });
  box.querySelector('[data-reset]').addEventListener('click', function () { gold = 0; render(false); live.textContent = 'Het bord is leeg.'; });
  var full = box.querySelector('[data-full]');
  if (!board.requestFullscreen) full.hidden = true;
  full.addEventListener('click', function () { if (board.requestFullscreen) board.requestFullscreen().catch(function () { }); });
  render(false);
})();
