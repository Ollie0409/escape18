/* Origin: platform/docent/bord.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/docent/bord.js HEAD:live/docent/bord.js` shows the live changes. */
/* Escape 18 platform: the wedstrijd board ("bord") inside the projector view of the teacher dashboard (fase 2b).
   Renders the model of core/board.js into #board: big timer, a race per team (rooms open out of the total), points and the
   top 3; at the end a podium and all teams. Shows no teacher-only information (stuck teams, check scores, hints).
   Not colour alone: every team has its name and a marker with a pattern and its team number; places are written as 1e, 2e.
   app.js calls render() on every class update and clock() on every timer tick. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V4M5 4h12l-2.5 4L17 12H5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>';

  function pts(p) { return '<span class="b-pts"><b>' + p + '</b><small> punten</small></span>'; }
  function rooms(r) { return '<span class="b-rooms"><b>' + r.roomsDone + '</b>/' + r.roomsTotal + '<span class="sr"> kamers open</span></span>'; }
  function track(r) {
    var segs = r.segs.map(function (s) { return '<i class="' + s + '"></i>'; }).join('');
    return '<span class="b-track" aria-hidden="true">' + segs + '<i class="fin' + (r.finished ? ' done' : '') + '">' + FLAG + '</i></span>';
  }
  function row(r, mark) {
    var cls = 'b-row' + (r.finished ? ' is-done' : '') + (r.online === false ? ' is-off' : '');
    return '<li class="' + cls + '" data-team="' + esc(r.team) + '" data-rooms="' + r.roomsDone + '"' + (r.points == null ? '' : ' data-points="' + r.points + '"') + '>' +
      (r.place == null ? '' : '<span class="b-place">' + r.place + 'e</span>') +
      '<span class="b-mark">' + mark(r.n) + '</span>' +
      '<span class="b-name">' + esc(r.label) + (r.finished ? '<span class="b-done">Klaar</span>' : '') + '</span>' +
      track(r) + rooms(r) + (r.points == null ? '' : pts(r.points)) + '</li>';
  }

  function runningHtml(d) {
    var m = d.model, L = d.layout, mark = d.mark;
    var top;
    if (!m.ranked) top = '<div class="b-top b-top-off"><p class="b-note">De stand is verborgen. Hoeveel kamers krijgen jullie open?</p></div>';
    else if (!m.top.length) top = '<section class="b-top" aria-labelledby="bTopH"><h2 id="bTopH" class="b-h">Top 3</h2><p class="b-note">Nog geen punten. Wie scoort als eerste?</p></section>';
    else top = '<section class="b-top" aria-labelledby="bTopH"><h2 id="bTopH" class="b-h">Top 3</h2><ol class="b-top-list">' + m.top.map(function (t) {
      return '<li class="p' + Math.min(3, t.place) + '" data-team="' + esc(t.team) + '"><span class="b-place">' + t.place + 'e</span><span class="b-mark">' + mark(t.n) + '</span>' +
        '<span class="b-name">' + esc(t.label) + '</span>' + pts(t.points) + '</li>';
    }).join('') + '</ol></section>';
    var tag = m.view === 'alle' ? 'ol' : 'ul';
    var head = m.view === 'alle' ? 'Stand: kamers open en punten' : m.ranked ? 'Kamers open en punten' : 'Kamers open';
    var list = m.rows.length ? '<' + tag + ' class="b-rows b-' + m.view + '" style="--cols:' + L.cols + ';--rows:' + L.rows + '">' + m.rows.map(function (r) { return row(r, mark); }).join('') + '</' + tag + '>'
      : '<p class="b-note">Nog geen teams.</p>';
    return '<div class="b-head">' +
      '<div class="b-clock' + (d.paused ? ' is-paused' : '') + '"><p class="b-time" id="bTime" role="timer" aria-label="Resterende tijd">' + esc(d.clock) + '</p>' +
      '<p class="b-state" id="bState">' + (d.paused ? PAUSE : '') + '<span>' + esc(d.stateText) + '</span></p></div>' + top + '</div>' +
      '<section class="b-race" aria-labelledby="bRaceH"><h2 id="bRaceH" class="b-h">' + head + (m.ranked ? '' : ' <span class="b-sub">(op naam)</span>') + '</h2>' + list + '</section>';
  }

  function endHtml(d) {
    var m = d.model, mark = d.mark, out = '<div class="b-end' + (m.ranked ? '' : ' is-hidden') + '">';
    out += '<h2 class="b-end-title" id="bEndH">Einde van de wedstrijd</h2>';
    if (m.ranked && m.podium.length) {
      out += '<ol class="podium" aria-label="Podium">' + m.podium.map(function (t, i) {
        return '<li class="pod pod' + (i + 1) + '" data-team="' + esc(t.team) + '"><span class="b-mark">' + mark(t.n) + '</span><span class="pod-name">' + esc(t.label) + '</span>' +
          pts(t.points) + '<span class="pod-block"><span class="b-place">' + t.place + 'e</span></span></li>';
      }).join('') + '</ol>';
    } else if (!m.ranked) out += '<p class="b-note">De stand is verborgen. Goed gespeeld, allemaal!</p>';
    var cols = m.all.length > 10 ? 3 : m.all.length > 5 ? 2 : 1;
    out += '<section class="b-all" aria-labelledby="bAllH"><h3 id="bAllH" class="b-h">Alle teams</h3><' + (m.ranked ? 'ol' : 'ul') + ' class="b-all-list" style="--cols:' + cols + ';--rows:' + Math.max(1, Math.ceil(m.all.length / cols)) + '">' +
      m.all.map(function (r) {
        return '<li data-team="' + esc(r.team) + '"' + (r.points == null ? '' : ' data-points="' + r.points + '"') + '>' + (r.place == null ? '' : '<span class="b-place">' + r.place + 'e</span>') +
          '<span class="b-mark">' + mark(r.n) + '</span><span class="b-name">' + esc(r.label) + '</span>' + rooms(r) + (r.points == null ? '' : pts(r.points)) + '</li>';
      }).join('') + '</' + (m.ranked ? 'ol' : 'ul') + '></section>';
    return out + '</div>';
  }

  // d: {model (core/board.js), layout, ended, clock, stateText, paused, mark(n) -> marker html}
  function render(el, d) {
    if (!el) return;
    var html = d.ended ? endHtml(d) : runningHtml(d);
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
