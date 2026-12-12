/* Origin: platform/docent/bord.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/docent/bord.js HEAD:live/docent/bord.js` shows the live changes. */
/* Escape 18 live mode: the board ("bord") in the projector view of the teacher page (PLAN v3 SP2, BO1, BO2, BO5, BO6, DO5).
   Renders the model of core/board.js into #board:
   - klasdoel (default): the class goal bar ("Samen 12 van 30 kamers open"), the time left in whole minutes, the score rule;
   - top3 (race): the same plus the top 3 on care score (places written as 1e, 2e, 3e; ties share a place; at most 6 names);
   - leeg ("Bord leeg"): only the lesson title, and the time unless the teacher hides it.
   At the end: in the race a podium of the top 3 (at most 20 seconds, the teacher can skip it), then always the class result.
   No race lanes, no full ranking, no team outside the top 3, no teacher-only information (BO2, P8).
   Not colour alone: every team in the top 3 has its name and a marker with a pattern and its team number.
   F3 (PLAN v3 DO6, DO7, DO16): a highlighted question ("uitgelicht": the question and the discussion prompt; the distribution
   per option and the right answer only when core/regie.js says the question is open), the debrief of three concepts after the
   class result, and html() so the same board can go to a separate board window (bord.html, over a BroadcastChannel).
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

  // DO6: one highlighted question. sp from core/regie.js spotlight(): never who chose what; options only when open.
  function spotHtml(sp) {
    var out = '<section class="b-spot" aria-labelledby="bSpotH"><h2 class="b-h" id="bSpotH">Uitgelicht: ' + esc(sp.roomTitle) + '</h2>' +
      '<p class="b-spot-q">' + esc(sp.prompt) + '</p>';
    if (sp.open && sp.options) {
      out += '<ul class="b-opts">' + sp.options.map(function (o) {
        return '<li class="' + (o.right ? 'is-right' : '') + '"><span class="b-opt-l">' + esc(o.letter) + '</span><span class="b-opt-t">' + esc(o.text) +
          (o.right ? ' <span class="b-opt-ok">' + FLAG + 'goed antwoord</span>' : '') + '</span>' +
          '<span class="b-opt-bar" aria-hidden="true"><span style="width:' + o.pct + '%"></span></span><span class="b-opt-p">' + o.pct + '%</span></li>';
      }).join('') + '</ul><p class="b-spot-note">Percentage van de teams, afgerond op 10.</p>';
    } else if (sp.open && sp.answer) {
      out += '<p class="b-spot-answer">' + FLAG + 'Goed antwoord: <b>' + esc(sp.answer) + '</b></p>';
    }
    if (sp.open && sp.explain) out += '<p class="b-spot-explain">' + esc(sp.explain) + '</p>';
    if (!sp.open) out += '<p class="b-spot-ask">' + esc(sp.ask) + '</p>';
    return out + '</section>';
  }
  // DO7: three concepts, each with one explanation sentence and one discussion question.
  function debriefHtml(db) {
    return '<section class="b-debrief" aria-labelledby="bDebH"><h2 class="b-end-title" id="bDebH">' + esc(db.title) + '</h2><ol class="b-deb-list">' +
      db.items.map(function (it) {
        return '<li>' + (it.concept ? '<h3 class="b-deb-c">' + esc(it.concept) + '</h3>' : '') + (it.explain ? '<p class="b-deb-e">' + esc(it.explain) + '</p>' : '') +
          '<p class="b-deb-q"><b>Bespreek:</b> ' + esc(it.ask) + '</p>' + (it.bron ? '<p class="b-deb-s">Bron: ' + esc(it.bron) + '</p>' : '') + '</li>';
      }).join('') + '</ol></section>';
  }

  function runningHtml(d) {
    var m = d.model;
    if (d.spot) {
      var p = d.paused ? '<p class="b-pause" role="status">' + PAUSE + '<span>Pauze. Kijk even naar het bord.</span></p>' : '';
      return '<div class="b-main b-spotlight">' + p + spotHtml(d.spot) + '</div>';
    }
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
    if (d.spot) return out + spotHtml(d.spot) + '</div>'; // DO6: after the end a highlighted question is always open
    if (d.stage === 'nabespreking' && d.debrief) return out + debriefHtml(d.debrief) + '</div>';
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

  // d: {model (core/board.js), ended, stage ('podium' | 'klas' | 'nabespreking', at the end), title, clock, stateText, paused,
  //     noTime, mark(n) -> marker html, spot (core/regie.js spotlight or null), debrief (core/regie.js debrief or null)}
  function html(d) {
    if (d.model.view === 'leeg') return runningHtml({ model: d.model, title: d.title, clock: d.clock, stateText: d.stateText, paused: d.paused, noTime: d.noTime }); // "Bord leeg" stays empty, also at the end
    return d.ended ? endHtml(d) : runningHtml(d);
  }
  function render(el, d) {
    if (!el) return;
    var html_ = html(d);
    if (el.__html === html_) return;
    el.__html = html_;
    el.innerHTML = html_;
  }
  // Timer tick: only the clock and the state line, no full render.
  function clock(el, text, stateText, paused) {
    if (!el) return;
    var t = el.querySelector('#bTime'), s = el.querySelector('#bState'), c = el.querySelector('.b-clock');
    if (t && t.textContent !== text) t.textContent = text;
    if (s && s.textContent !== stateText) s.innerHTML = (paused ? PAUSE : '') + '<span>' + esc(stateText) + '</span>';
    if (c) c.classList.toggle('is-paused', !!paused);
    // The cached html is kept: render() builds its html with the same clock text, so when it equals the cache the DOM already
    // shows it. Dropping the cache here made every class update rebuild the whole board (and replace elements under a reader).
  }

  root.E18P_BoardView = { render: render, clock: clock, html: html };
})(window);
