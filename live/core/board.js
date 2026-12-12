/* Origin: platform/core/board.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/board.js HEAD:live/core/board.js` shows the live changes. */
/* Escape 18 platform: wedstrijd board model (fase 2b). Pure functions, no DOM, no I/O.
   The teacher dashboard turns the team states from the relay into what the board ("bord", projector view) shows: a race per
   team (rooms open out of the total), points, and the ranking. Points and places come from core/score.js, so the board, the
   dashboard and the pupil app show the same numbers.
   view: 'top3' (default: race by name with points, plus the top 3), 'alle' (race in ranking order with places and points),
   'uit' (ranking hidden: race by name, no points, no places, no top 3). */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./score.js')); else root.E18P_Board = f(root.E18P_Score); })(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  var VIEWS = ['top3', 'alle', 'uit'];

  function roomIds(lessonRooms) {
    return (Array.isArray(lessonRooms) ? lessonRooms : []).map(function (r) { return typeof r === 'string' ? r : r && r.id; }).filter(function (x) { return typeof x === 'string'; });
  }
  // Name order for the race when the ranking is not shown: Dutch collation on the label, join order as the tiebreak.
  function byName(a, b) {
    var x = String(a.label || ''), y = String(b.label || ''), c;
    try { c = x.localeCompare(y, 'nl', { sensitivity: 'base', numeric: true }); } catch (e) { c = x < y ? -1 : x > y ? 1 : 0; }
    return c || ((a.n || 0) - (b.n || 0));
  }
  function ordinal(place) { return place + 'e'; } // Dutch: 1e, 2e, 3e

  // teams: TeamStates (snapshot or team updates). lessonRooms: catalog rooms [{id, questions}] (or ids).
  // opts: {view}. Returns {view, ranked, total, rows, top, podium, all, anyPoints}.
  //   rows: the race, in display order: {team, n, label, roomsDone, roomsTotal, finished, segs:['done'|'cur'|''], points|null, place|null}
  //   top: at most 3 ranked teams with points > 0 (empty when the ranking is hidden)
  //   podium: the first 3 of the ranking (end screen; empty when hidden), all: every team for the end screen
  function model(teams, lessonRooms, opts) {
    opts = opts || {};
    var view = VIEWS.indexOf(opts.view) >= 0 ? opts.view : 'top3';
    var ids = roomIds(lessonRooms), total = ids.length;
    var ranked = S.rank(teams, lessonRooms);
    var byTeam = {};
    (Array.isArray(teams) ? teams : []).forEach(function (T) { if (T && T.team) byTeam[T.team] = T; });
    var hidden = view === 'uit';
    var rows = ranked.map(function (r) {
      var T = byTeam[r.team] || {}, done = Array.isArray(T.roomsDone) ? T.roomsDone : [];
      var segs = ids.map(function (id) { return done.indexOf(id) >= 0 ? 'done' : (!r.finished && T.room === id ? 'cur' : ''); });
      return {
        team: r.team, n: r.n, label: r.label, online: r.online, roomsDone: r.roomsDone, roomsTotal: total, finished: r.finished, segs: segs,
        points: hidden ? null : r.points, place: view === 'alle' ? r.place : null, rank: r.place
      };
    });
    var all = rows.slice(); // ranking order
    if (view !== 'alle') rows.sort(byName);
    var anyPoints = ranked.some(function (r) { return r.points > 0; });
    var top = hidden ? [] : all.filter(function (r) { return r.points > 0; }).slice(0, 3).map(function (r) { return { team: r.team, n: r.n, label: r.label, points: r.points, place: r.rank }; });
    var podium = hidden ? [] : all.slice(0, 3).map(function (r) { return { team: r.team, n: r.n, label: r.label, points: r.points, place: r.rank, roomsDone: r.roomsDone }; });
    var end = hidden ? all.slice().sort(byName) : all;
    end = end.map(function (r) { return { team: r.team, n: r.n, label: r.label, roomsDone: r.roomsDone, roomsTotal: total, finished: r.finished, points: r.points, place: hidden ? null : r.rank }; });
    return { view: view, ranked: !hidden, total: total, rows: rows, top: top, podium: podium, all: end, anyPoints: anyPoints };
  }

  // Columns and rows for the race grid: two columns from 9 teams on a wide screen, so 15 teams stay readable at 1280x720.
  function layout(count, width) {
    var cols = count > 8 && (width || 0) >= 1000 ? 2 : 1;
    return { cols: cols, rows: Math.max(1, Math.ceil(count / cols)) };
  }

  return { VIEWS: VIEWS, model: model, layout: layout, byName: byName, ordinal: ordinal };
});
