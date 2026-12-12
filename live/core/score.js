/* Origin: platform/core/score.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/score.js HEAD:live/core/score.js` shows the live changes. */
/* Escape 18 platform: wedstrijdmodus score (ONTWERP.md "Score (definitief, fase 2a)"). Pure functions, no I/O.
   Same number everywhere: the teacher dashboard and the board score the team states the relay sends (core/relay-core.js), the
   pupil app scores its own events through track(), which keeps the same fields with the same rules.
   Points: per question right at the first try 30, right at the first try with a hint 15, otherwise 0 (a wrong try costs
   nothing extra, so guessing a, b, c, d does not pay: only a first try scores). Only the first answer per question counts.
   Per room completed 50. Finish bonus 100. Checks (pre/post) and pupil_feedback never count.
   Time is only a tiebreak: equal points -> more rooms -> earlier finish -> earlier last progress. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.E18P_Score = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var POINTS = { first: 30, firstHint: 15, room: 50, finish: 100 };
  var QS_MAX = 120; // same cap as relay-core
  var hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  // lessonRooms: catalog rooms [{id, questions:[ids]}], or room ids ['a', 'b'], or null (no lesson filter).
  // Returns {ids: [room ids] | null, qs: {room: [question ids]} | null}.
  function lessonIndex(lessonRooms) {
    if (!Array.isArray(lessonRooms)) return { ids: null, qs: null };
    var ids = [], qs = {}, anyQ = false;
    lessonRooms.forEach(function (r) {
      if (typeof r === 'string') { ids.push(r); return; }
      if (r && typeof r.id === 'string') {
        ids.push(r.id);
        if (Array.isArray(r.questions)) { qs[r.id] = r.questions.slice(); anyQ = true; }
      }
    });
    return { ids: ids, qs: anyQ ? qs : null };
  }
  function roomOk(L, room) { return !L.ids || L.ids.indexOf(room) >= 0; }
  function questionOk(L, room, q) { return roomOk(L, room) && (!L.qs || (hasOwn(L.qs, room) && L.qs[room].indexOf(q) >= 0)); }

  function totalQuestions(L) { if (!L.qs) return null; var n = 0; Object.keys(L.qs).forEach(function (r) { n += L.qs[r].length; }); return n; }
  // Does a decoded wedstrijd result code fit the lesson? null when it does, else 'kamers' or 'vragen'. The counts are 6 bits each,
  // so a mistyped or made-up code could hold more than the lesson has; score() caps it too, this is for the teacher's message.
  function countsFit(c, lessonRooms) {
    var L = lessonIndex(lessonRooms), sc = (c && c.score) || c || {};
    if (L.ids && (!(c.roomsDone <= L.ids.length) || (c.roomsTotal != null && c.roomsTotal !== L.ids.length))) return 'kamers';
    var cap = totalQuestions(L);
    if (cap != null && (Number(sc.firstRight) || 0) + (Number(sc.firstHint) || 0) > cap) return 'vragen';
    return null;
  }

  // Score of one team state (relay-core TeamState, or the state from track()).
  // -> {points, questionPoints, roomPoints, finishBonus, firstRight, firstHint, roomsDone, roomsTotal, finished, finishedAt, lastProgressAt}
  function score(T, lessonRooms) {
    T = T || {};
    var L = lessonIndex(lessonRooms);
    var first = 0, firstHint = 0;
    if (T.rc && typeof T.rc === 'object') { // counts from a wedstrijd result code (core/resultcode.js), see stateFromCounts
      first = Math.max(0, Math.floor(Number(T.rc.firstRight) || 0)); firstHint = Math.max(0, Math.floor(Number(T.rc.firstHint) || 0));
      var cap = totalQuestions(L); // a typed code can never score more questions than the lesson has
      if (cap != null) { first = Math.min(first, cap); firstHint = Math.min(firstHint, cap - first); }
    } else if (T.qs && typeof T.qs === 'object') {
      Object.keys(T.qs).forEach(function (k) {
        var cut = k.indexOf('/');
        if (cut < 0 || !questionOk(L, k.slice(0, cut), k.slice(cut + 1))) return;
        if (T.qs[k] === 2) first++; else if (T.qs[k] === 1) firstHint++;
      });
    } else { // a state from before qs existed: the counters per room (every answer counted, hints at first try unknown = full points)
      var pr = T.perRoom || {};
      Object.keys(pr).forEach(function (room) {
        if (!roomOk(L, room)) return;
        var fh = pr[room].firstHint || 0;
        first += Math.max(0, (pr[room].firstRight || 0) - fh); firstHint += fh;
      });
    }
    var done = [];
    (Array.isArray(T.roomsDone) ? T.roomsDone : []).forEach(function (r) { if (typeof r === 'string' && roomOk(L, r) && done.indexOf(r) < 0) done.push(r); });
    var finished = T.finished === true;
    var questionPoints = first * POINTS.first + firstHint * POINTS.firstHint;
    var roomPoints = done.length * POINTS.room;
    var finishBonus = finished ? POINTS.finish : 0;
    return {
      points: questionPoints + roomPoints + finishBonus, questionPoints: questionPoints, roomPoints: roomPoints, finishBonus: finishBonus,
      firstRight: first, firstHint: firstHint, roomsDone: done.length, roomsTotal: L.ids ? L.ids.length : null, finished: finished,
      finishedAt: finished && typeof T.finishedAt === 'number' ? T.finishedAt : null,
      lastProgressAt: typeof T.lastProgressAt === 'number' ? T.lastProgressAt : null
    };
  }

  // Order for the board. a, b: score() results. Negative when a ranks above b. Only score fields count, not the join order.
  function compare(a, b) {
    if (a.points !== b.points) return b.points - a.points;
    if (a.roomsDone !== b.roomsDone) return b.roomsDone - a.roomsDone;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (a.finished && a.finishedAt !== b.finishedAt) return early(a.finishedAt, b.finishedAt);
    if (a.lastProgressAt !== b.lastProgressAt) return early(a.lastProgressAt, b.lastProgressAt);
    return 0;
  }
  function early(x, y) { // earlier first, unknown (null) last
    if (x == null) return y == null ? 0 : 1;
    if (y == null) return -1;
    return x - y;
  }

  // Ranking for the board: teams = TeamStates (from a snapshot or team updates). Returns new objects, best first:
  // {team, n, label, colour, name, online, place, ...score()}. Teams that tie on every rule share a place (1, 2, 2, 4);
  // within a tie the join order (n) keeps the list stable.
  function rank(teams, lessonRooms) {
    var rows = (Array.isArray(teams) ? teams : []).filter(Boolean).map(function (T) {
      var s = score(T, lessonRooms);
      s.team = T.team; s.n = T.n; s.label = T.label; s.colour = T.colour; s.name = T.name == null ? null : T.name; s.online = T.online !== false;
      return s;
    });
    rows.sort(function (a, b) { return compare(a, b) || ((a.n || 0) - (b.n || 0)); });
    for (var i = 0; i < rows.length; i++) rows[i].place = i > 0 && compare(rows[i - 1], rows[i]) === 0 ? rows[i - 1].place : i + 1;
    return rows;
  }

  // Pupil side: the same score fields from the team's own engine events (shape of protocol.cleanEvent / the engine bridge).
  // state = track(state, ev, now): returns the (mutated) state. now: a timestamp (ms) for finishedAt/lastProgressAt.
  // Score it with score(state, lessonRooms), which drops rooms and questions outside the lesson.
  function newState() { return { qs: {}, roomsDone: [], finished: false, finishedAt: null, lastProgressAt: null }; }
  function track(S, ev, now) {
    S = S || newState();
    var d = ev && ev.data && typeof ev.data === 'object' ? ev.data : null;
    if (!d || !ev || typeof ev.type !== 'string') return S;
    var t = typeof now === 'number' ? now : Date.now();
    if (ev.type === 'answer' && typeof d.room === 'string' && typeof d.q === 'string' && typeof d.first === 'boolean') {
      var k = d.room + '/' + d.q;
      if (!hasOwn(S.qs, k) && Object.keys(S.qs).length < QS_MAX) {
        S.qs[k] = d.first ? (d.hint === true ? 1 : 2) : 0;
        if (S.qs[k]) S.lastProgressAt = t;
      }
    } else if (ev.type === 'room' && typeof d.room === 'string') {
      if (S.roomsDone.indexOf(d.room) < 0) { S.roomsDone.push(d.room); S.lastProgressAt = t; }
    } else if (ev.type === 'end') {
      if (!S.finished) { S.finished = true; S.finishedAt = t; S.lastProgressAt = t; }
    }
    return S;
  }

  // A team state from the counts of a wedstrijd result code (core/resultcode.js decode: score.firstRight, score.firstHint,
  // roomsDone, finished). score() of it gives the points the pupil app showed: the code holds exactly what score() counts.
  // The rooms done are the first roomsDone rooms of the lesson (only their number counts); prefer = room ids already known
  // as done (from the relay), so the board keeps them. Times are unknown (null): they only matter for a tie.
  function stateFromCounts(c, lessonRooms, prefer) {
    c = c || {};
    var ids = lessonIndex(lessonRooms).ids || [], n = Math.max(0, Math.floor(Number(c.roomsDone) || 0)), done = [];
    (Array.isArray(prefer) ? prefer : []).forEach(function (r) { if (done.length < n && ids.indexOf(r) >= 0 && done.indexOf(r) < 0) done.push(r); });
    ids.forEach(function (r) { if (done.length < n && done.indexOf(r) < 0) done.push(r); });
    var sc = c.score || c;
    return { rc: { firstRight: sc.firstRight || 0, firstHint: sc.firstHint || 0 }, roomsDone: done, finished: c.finished === true, finishedAt: null, lastProgressAt: null };
  }

  return { POINTS: POINTS, score: score, countsFit: countsFit, stateFromCounts: stateFromCounts, compare: compare, rank: rank, newState: newState, track: track };
});
