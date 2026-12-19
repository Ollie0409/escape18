/* Origin: platform/core/board.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/board.js HEAD:live/core/board.js` shows the live changes. */
/* Escape 18 live mode: board model (PLAN v3 SP2, BO1, BO2, BO5, BO6). Pure functions, no DOM, no I/O.
   The teacher page turns the team states from the relay into what the board (the projector view) shows. No full ranking, no
   places above 3, no zero scores (BO2). Race lanes only in the view 'race' (game form 'banen', Olivier 19 December 2026): every
   team in name order with its rooms, never a place or points in a lane.
   view: 'klasdoel' (default for everyone: lesson title, class goal bar, time; no team on the board),
         'top3'     (race: the class goal plus the top 3 on care score; shown once at least 3 teams completed the first room;
                     equal care scores share a place; at most 6 names, then "en nog 2 teams"),
         'leeg'     ("Bord leeg": only the lesson title, and the time unless the teacher hides it too),
   'race'     (decision Olivier, 19 December 2026, game form 'banen'): the race to the exit. One lane per team in a fixed name
              order (never sorted on a score, no place numbers, no points in a lane), its progress in rooms, a short animation
              for a right answer and a calm other one for a wrong one (fx); the class goal stays on top; the top 3 only when the
              teacher shows it (opts.top, hidden with one click). This view replaces "no race lanes" (BO2) for this form only.
   Points and care scores come from core/score.js, so the board, the teacher page and the pupil app show the same numbers. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./score.js'), require('./protocol.js')); else root.E18P_Board = f(root.E18P_Score, root.E18P_Protocol); })(typeof self !== 'undefined' ? self : this, function (S, P) {
  'use strict';
  var VIEWS = ['klasdoel', 'top3', 'leeg', 'race'];
  var FX_MS = 2200;     // a lane shows its animation this long after the answer (the board redraws at least once in that time)
  var TOP_READY = 3;    // BO1: the top 3 appears once at least 3 teams completed the first room
  var MAX_NAMES = 6;    // BO1: at most 6 names on the board, then "en nog n teams"
  var PODIUM_MS = 20000; // BO6: the podium shows at most 20 seconds (and can be skipped)
  // BO5: the score rule in one sentence, per game form.
  var RULE = {
    top3: 'Goed in één keer: 30 punten. Een hint of een foute poging kost 15 punten. Jullie plek gaat over hoe zorgvuldig je werkt, niet over hoe snel. Elke kamer helpt de klas naar het doel.',
    klasdoel: 'Elke kamer helpt de klas naar het doel. Goed in één keer: 30 punten voor jullie team.',
    race: 'Elke kamer brengt jullie team dichter bij de uitgang. Goed in één keer: 30 punten. Een hint of een foute poging kost 15 punten.'
  };

  function roomIds(lessonRooms) {
    return (Array.isArray(lessonRooms) ? lessonRooms : []).map(function (r) { return typeof r === 'string' ? r : r && r.id; }).filter(function (x) { return typeof x === 'string'; });
  }
  // Name order (Dutch collation on the label, join order as the tiebreak). The teacher's team list uses it (BO2: alphabetical).
  function byName(a, b) {
    var x = String(a.label || ''), y = String(b.label || ''), c;
    try { c = x.localeCompare(y, 'nl', { sensitivity: 'base', numeric: true }); } catch (e) { c = x < y ? -1 : x > y ? 1 : 0; }
    return c || ((a.n || 0) - (b.n || 0));
  }

  // SP2: rooms the whole class opened, and the goal: round(teams x rooms x factor), at least 1 (protocol.classGoal).
  // teamCount: the number of teams the goal is based on (default: all teams given).
  function classGoal(teams, lessonRooms, teamCount) {
    var ids = roomIds(lessonRooms), open = 0, list = Array.isArray(teams) ? teams.filter(function (T) { return T && T.weg !== true; }) : [];
    list.forEach(function (T) { (Array.isArray(T.roomsDone) ? T.roomsDone : []).forEach(function (r, i, a) { if (ids.indexOf(r) >= 0 && a.indexOf(r) === i) open++; }); });
    var n = typeof teamCount === 'number' ? teamCount : list.length;
    var goal = P && P.classGoal ? P.classGoal(n, ids.length) : Math.max(1, Math.round(n * ids.length * 0.6));
    return { open: open, goal: goal, pct: Math.min(100, Math.round(open * 100 / goal)), reached: open >= goal, rooms: ids.length, teams: n };
  }

  // BO1: places 1 to 3 of the care ranking, ties together, at most MAX_NAMES names; teams taken out by the teacher (DO9,
  // T.weg) are left out before ranking. -> {ready, places:[{place, care, teams:[{team, n, label}]}], more}
  function top3(teams, lessonRooms) {
    var ranked = S.rank((Array.isArray(teams) ? teams : []).filter(function (T) { return T && T.weg !== true; }), lessonRooms);
    var ready = ranked.length >= TOP_READY;
    var places = [], shown = 0, more = 0;
    if (ready) ranked.forEach(function (r) {
      // BO2: no zero scores on the board. A team with care score 0 never shows in the top 3, also when fewer than 3 teams
      // score more (then the top 3 simply shows fewer places).
      if (r.place > 3 || !(r.care > 0)) return;
      if (shown >= MAX_NAMES) { more++; return; }
      var g = places.length && places[places.length - 1].place === r.place ? places[places.length - 1] : null;
      if (!g) { g = { place: r.place, care: r.care, teams: [] }; places.push(g); }
      g.teams.push({ team: r.team, n: r.n, label: r.label });
      shown++;
    });
    return { ready: ready, counted: ranked.length, places: places, more: more };
  }

  // The race to the exit (view 'race'): one lane per active team, in name order (byName), never in score order.
  // pos: 0 at the start, 1 at the exit. Each room is one stretch; inside the room a team moves a little with every question it
  // completed there (at most 80 percent of the stretch, so only the room itself completes it). A team that finished the lesson
  // (end event) stands at the exit; one with every room open but not finished waits just before it.
  // fx: {team: {kind: 'goed' | 'fout', seq, at}} from the teacher page (what the last completed question gave: points or none).
  // -> [{team, n, label, rooms, roomsTotal, pos, finished, fx: null | {kind, odd}}]
  function lanes(teams, lessonRooms, fx, now) {
    var list = (Array.isArray(teams) ? teams : []).filter(function (T) { return T && T.weg !== true; }).slice().sort(byName);
    var ids = roomIds(lessonRooms), qn = {};
    (Array.isArray(lessonRooms) ? lessonRooms : []).forEach(function (r) { if (r && typeof r.id === 'string') qn[r.id] = Array.isArray(r.questions) ? r.questions.length : 0; });
    var total = ids.length || 1, t = typeof now === 'number' ? now : Date.now();
    return list.map(function (T) {
      var done = [];
      (Array.isArray(T.roomsDone) ? T.roomsDone : []).forEach(function (r) { if (ids.indexOf(r) >= 0 && done.indexOf(r) < 0) done.push(r); });
      var cur = null;
      for (var i = 0; i < ids.length; i++) if (done.indexOf(ids[i]) < 0) { cur = ids[i]; break; }
      var inRoom = 0;
      if (cur && T.qs && typeof T.qs === 'object') Object.keys(T.qs).forEach(function (k) { if (k.indexOf(cur + '/') === 0) inRoom++; });
      var part = cur && qn[cur] ? Math.min(0.8, inRoom / qn[cur]) : 0;
      var finished = T.finished === true;
      var pos = finished ? 1 : Math.min(done.length >= ids.length && ids.length ? 0.94 : 0.9, (done.length + part) / total);
      var f = fx && T.team && fx[T.team];
      var on = f && (f.kind === 'goed' || f.kind === 'fout') && t - (f.at || 0) < FX_MS ? { kind: f.kind, odd: (f.seq || 0) % 2 === 1 } : null;
      return { team: T.team, n: T.n, label: T.label, rooms: done.length, roomsTotal: ids.length, pos: Math.round(Math.max(0, pos) * 1000) / 1000, finished: finished, fx: on };
    });
  }
  // What one team's update says about its last completed question, compared with the previous state of that team: 'goed'
  // (a new question with points), 'fout' (a new question without points) or null (no new question). Several new questions at
  // once (a team back from a wifi gap): 'goed' when any of them gave points.
  function answerFx(prev, next) {
    var a = (prev && prev.qs && typeof prev.qs === 'object') ? prev.qs : {}, b = (next && next.qs && typeof next.qs === 'object') ? next.qs : {};
    var kind = null;
    Object.keys(b).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(a, k)) return;
      if (S.asPoints(b[k]) > 0) kind = 'goed'; else if (!kind) kind = 'fout';
    });
    return kind;
  }

  // teams: TeamStates (snapshot or team updates). lessonRooms: catalog rooms [{id, questions}] (or ids).
  // opts: {view, ended, top (race: show the top 3), fx, now}. Returns {view, goal, top, rule, podium, lanes}. top and podium
  // are null when the view shows no names; lanes only in the race.
  function model(teams, lessonRooms, opts) {
    opts = opts || {};
    var view = VIEWS.indexOf(opts.view) >= 0 ? opts.view : 'klasdoel';
    var goal = classGoal(teams, lessonRooms);
    var withTop = view === 'top3' || (view === 'race' && opts.top !== false);
    var top = withTop ? top3(teams, lessonRooms) : null;
    return {
      view: view, goal: goal, top: top, rule: view === 'leeg' ? null : RULE[view === 'race' ? 'race' : view === 'top3' ? 'top3' : 'klasdoel'],
      // BO6: a podium only in the race and only at the end; never a full list.
      podium: opts.ended && withTop && top && top.ready ? top : null,
      lanes: view === 'race' ? lanes(teams, lessonRooms, opts.ended ? null : opts.fx, opts.now) : null
    };
  }

  return { VIEWS: VIEWS, RULE: RULE, TOP_READY: TOP_READY, MAX_NAMES: MAX_NAMES, PODIUM_MS: PODIUM_MS, FX_MS: FX_MS, model: model, classGoal: classGoal, top3: top3, byName: byName,
    lanes: lanes, answerFx: answerFx };
});
