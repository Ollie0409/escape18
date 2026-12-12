/* Origin: platform/docent/bord.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/docent/bord.js HEAD:live/docent/bord.js` shows the live changes. */
/* Escape 18 live mode: the board ("bord") in the projector view of the teacher page (PLAN v3 SP2, BO1, BO2, BO5, BO6, DO5).
   Renders the model of core/board.js into #board:
   - klasdoel (default): the class goal bar ("Samen 12 van 30 kamers open"), the time left in whole minutes, the score rule;
   - top3 (race): the same plus the top 3 on care score (places written as 1e, 2e, 3e; ties share a place; at most 6 names);
   - leeg ("Bord leeg"): only the lesson title, and the time unless the teacher hides it.
   At the end: in the race a podium of the top 3 (at most 20 seconds, the teacher can skip it), then always the class result.
   No race lanes, no full ranking, no team outside the top 3, no teacher-only information (BO2, P8).
   Not colour alone: every team in the top 3 has its name and a marker with a pattern and its team number.
   app.js calls render() on every class update and clock() on every timer tick. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>';
  var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V4M5 4h12l-2.5 4L17 12H5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  function rooms(n) { return n === 1 ? 'kamer' : 'kamers'; }
  function goalHtml(g) {
    return '<section class="b-goal' + (g.reached ? ' is-reached' : '') + '" aria-labelledby="bGoalH">' +
      '<h2 class="b-h" id="bGoalH">Klasdoel</h2>' +
      '<p class="b-goal-text" id="bGoalText">Samen <b>' + g.open + '</b> van <b>' + g.goal + '</b> ' + rooms(g.goal) + ' open' + (g.reached ? '<span class="b-goal-done">' + FLAG + 'Doel gehaald</span>' : '') + '</p>' +
      '<div class="b-goal-bar" role="progressbar" aria-labelledby="bGoalH" aria-describedby="bGoalText" aria-valuemin="0" aria-valuemax="' + g.goal + '" aria-valuenow="' + Math.min(g.open, g.goal) + '">' +
      '<span style="width:' + g.pct + '%"></span></div></section>';
  }
  function clockHtml(d) {
    if (d.noTime) return '';
    return '<div class="b-clock' + (d.paused ? ' is-paused' : '') + '"><p class="b-time" id="bTime" role="timer" aria-label="Resterende tijd">' + esc(d.clock) + '</p>' +
      '<p class="b-state" id="bState">' + (d.paused ? PAUSE : '') + '<span>' + esc(d.stateText) + '</span></p></div>';
  }
  function teamsHtml(g, mark) {
    return '<ul class="b-names">' + g.teams.map(function (t) {
      return '<li data-team="' + esc(t.team) + '"><span class="b-mark">' + mark(t.n) + '</span><span class="b-name">' + esc(t.label) + '</span></li>';
    }).join('') + '</ul>';
  }
  function placesHtml(top, mark, cls) {
    return '<ol class="' + cls + '">' + top.places.map(function (g) {
      return '<li class="p' + g.place + (g.teams.length > 2 ? ' is-many' : '') + '" data-place="' + g.place + '"><span class="b-place">' + g.place + 'e<span class="sr"> plek</span></span>' + teamsHtml(g, mark) +
        '<span class="b-care"><small>zorgscore</small> <b>' + g.care + '</b></span></li>';
    }).join('') + '</ol>' + (top.more ? '<p class="b-more">en nog ' + top.more + (top.more === 1 ? ' team' : ' teams') + '</p>' : '');
  }
  function topHtml(m, mark) {
    var t = m.top;
    var body = t.ready ? placesHtml(t, mark, 'b-top-list')
      : '<p class="b-note">De top 3 komt in beeld als 3 teams de eerste kamer klaar hebben.</p>';
    return '<section class="b-top" aria-labelledby="bTopH"><h2 id="bTopH" class="b-h">Top 3 op zorgscore</h2>' + body + '</section>';
  }

  function runningHtml(d) {
    var m = d.model;
    if (m.view === 'leeg') {
      return '<div class="b-blank"><p class="b-blank-title">' + esc(d.title) + '</p>' + clockHtml(d) + '</div>';
    }
    // BO5: the score rule at the start and in every pause (race); always in the class goal view, which has room for it.
    var rule = m.rule && (m.view === 'klasdoel' || d.paused || !m.top || !m.top.ready) ? '<p class="b-rule">' + esc(m.rule) + '</p>' : '';
    var pause = d.paused ? '<p class="b-pause" role="status">' + PAUSE + '<span>Pauze. Kijk even naar het bord.</span></p>' : '';
    return '<div class="b-main b-' + m.view + '">' + '<div class="b-head">' + clockHtml(d) + goalHtml(m.goal) + '</div>' + pause +
      (m.view === 'top3' ? topHtml(m, d.mark) : '') + rule + '</div>';
  }

  function endHtml(d) {
    var m = d.model, g = m.goal, out = '<div class="b-end">';
    out += '<h2 class="b-end-title" id="bEndH">Einde van de les</h2>';
    if (d.stage === 'podium' && m.podium) {
      out += '<section class="b-podium" aria-label="Top 3 op zorgscore">' + placesHtml(m.podium, d.mark, 'podium') + '</section>';
    } else {
      // BO6: always the class result, never a list of teams.
      out += '<section class="b-result" aria-labelledby="bResH"><h3 class="b-h" id="bResH">Klasresultaat</h3>' +
        '<p class="b-result-big">Samen hebben jullie <b>' + g.open + '</b> ' + rooms(g.open) + ' geopend.</p>' +
        '<p class="b-result-goal">' + (g.reached ? FLAG + 'Het klasdoel van ' + g.goal + ' ' + rooms(g.goal) + ' is gehaald.' : 'Het klasdoel was ' + g.goal + ' ' + rooms(g.goal) + '.') + '</p>' +
        '<p class="b-note">Goed gespeeld, allemaal.</p></section>';
    }
    return out + '</div>';
  }

  // d: {model (core/board.js), ended, stage ('podium' | 'klas', at the end), title, clock, stateText, paused, noTime, mark(n) -> marker html}
  function render(el, d) {
    if (!el) return;
    var html = d.ended && d.model.view !== 'leeg' ? endHtml(d) : runningHtml(d); // "Bord leeg" stays empty at the end too
    if (el.__html === html) return;
    el.__html = html;
    el.innerHTML = html;
  }
  // Timer tick: only the clock and the state line, no full render.
  function clock(el, text, stateText, paused) {
    if (!el) return;
    var t = el.querySelector('#bTime'), s = el.querySelector('#bState'), c = el.querySelector('.b-clock');
    if (t && t.textContent !== text) t.textContent = text;
    if (s && s.textContent !== stateText) s.innerHTML = (paused ? PAUSE : '') + '<span>' + esc(stateText) + '</span>';
    if (c) c.classList.toggle('is-paused', !!paused);
    el.__html = null; // the cached html no longer matches the DOM exactly
  }

  root.E18P_BoardView = { render: render, clock: clock };
})(window);
