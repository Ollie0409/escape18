/* Origin: platform/core/score.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/score.js HEAD:live/core/score.js` shows the live changes. */
/* Escape 18 live mode: score and care score (PLAN v3 SP1). Pure functions, no I/O.
   Same number everywhere: the relay (core/relay-core.js) scores every answer with questionPoints() when it arrives, the
   teacher page and the board read those points from the team states, and the pupil app scores its own events with track(),
   which applies the same function.
   Points per question: 30 when the team answers right at the first try without a hint. Every wrong try and the use of a hint
   cost 15. Never below 0. So a question gives 30, 15 or 0; from the third try on it gives 0. Only the first answer event per
   question counts (a replayed lesson earns nothing twice); only questions of the lesson count.
   Care score ("zorgscore"): the points divided by the maximum (30) of the questions the team completed, in percent (0 to 100,
   rounded to a whole number). That is an average per completed question, so playing faster gives no advantage: two teams that
   are equally careful have the same care score whatever their pace.
   Ranking (top 3 on the board): by care score only. A team counts once it has completed the first room. No time tiebreak:
   teams with the same care score share the place (1, 1, 3). Rooms and finish give no points; they only count for the class goal
   (core/board.js classGoal).
   An answer event says first (right at the first try), tries, hint and, in most lessons, right (false when the lesson showed
   the answer after two wrong tries). A lesson engine that does not send right (Je eerste maand and its vmbo variant) cannot
   tell "right at the second try" from "shown after two wrong tries": both score as a right second try (15). The bot simulation
   (live/sim/) checks that guessing still does not pay there. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.E18P_Score = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var POINTS = { right: 30, cost: 15 };
  var QS_MAX = 120; // same cap as relay-core
  var hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  // Points for one answer event (data of a clean 'answer' event): 30, 15 or 0.
  function questionPoints(d) {
    d = d || {};
    if (d.right === false) return 0;
    // Same reading as the relay's validator (protocol.js: tries is a whole number 1 to 20, else absent): the pupil app scores the
    // raw engine event, the relay the cleaned one, and both must give the same points.
    var tries = typeof d.tries === 'number' && Math.floor(d.tries) === d.tries && d.tries >= 1 && d.tries <= 20 ? d.tries : 1;
    var wrong = d.first === true ? 0 : Math.max(1, tries - 1);
    return Math.max(0, POINTS.right - POINTS.cost * wrong - (d.hint === true ? POINTS.cost : 0));
  }
  // Stored per question (relay team state, pupil state): the points in units of 15 (2 = 30, 1 = 15, 0 = 0), one character
  // per question, so a team state stays small enough for a socket attachment (S3, 2 KB). asPoints reads it (and plain points).
  function toUnits(points) { return points >= 30 ? 2 : points >= 15 ? 1 : 0; }
  function asPoints(v) { return v === 2 || v === 30 ? 30 : v === 1 || v === 15 ? 15 : 0; }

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

  // Does a decoded wedstrijd result code fit the lesson? null when it does, else 'kamers' or 'vragen'. score() caps the counts
  // too; this is for the teacher's message.
  function countsFit(c, lessonRooms) {
    var L = lessonIndex(lessonRooms), sc = (c && c.score) || c || {};
    if (L.ids && (!(c.roomsDone <= L.ids.length) || (c.roomsTotal != null && c.roomsTotal !== L.ids.length))) return 'kamers';
    var cap = totalQuestions(L);
    if (cap != null && (Number(sc.n30) || 0) + (Number(sc.n15) || 0) + (Number(sc.n0) || 0) > cap) return 'vragen';
    return null;
  }

  // Care score in percent (whole number) of points over completed questions, or null when no question is completed.
  function care(points, done) { return done > 0 ? Math.round(points * 100 / (POINTS.right * done)) : null; }

  // Score of one team state (relay-core TeamState, the state from track(), or one from stateFromCounts()).
  // -> {points, done, care, n30, n15, n0, roomsDone, roomsTotal, finished, counts}
  //    done: questions completed; care: care score (0..100) or null; counts: true once the team completed a room (top 3).
  function score(T, lessonRooms) {
    T = T || {};
    var L = lessonIndex(lessonRooms);
    var n30 = 0, n15 = 0, n0 = 0;
    if (T.rc && typeof T.rc === 'object') { // counts from a wedstrijd result code (core/resultcode.js)
      var cnt = function (v) { return Math.max(0, Math.floor(Number(v) || 0)); };
      n30 = cnt(T.rc.n30); n15 = cnt(T.rc.n15); n0 = cnt(T.rc.n0);
      var cap = totalQuestions(L); // a typed code never scores more questions than the lesson has
      if (cap != null) { n30 = Math.min(n30, cap); n15 = Math.min(n15, cap - n30); n0 = Math.min(n0, cap - n30 - n15); }
    } else if (T.qs && typeof T.qs === 'object') {
      Object.keys(T.qs).forEach(function (k) {
        var cut = k.indexOf('/');
        if (cut < 0 || !questionOk(L, k.slice(0, cut), k.slice(cut + 1))) return;
        var p = asPoints(T.qs[k]);
        if (p === 30) n30++; else if (p === 15) n15++; else n0++;
      });
    }
    var done = [];
    (Array.isArray(T.roomsDone) ? T.roomsDone : []).forEach(function (r) { if (typeof r === 'string' && roomOk(L, r) && done.indexOf(r) < 0) done.push(r); });
    var q = n30 + n15 + n0, points = n30 * POINTS.right + n15 * POINTS.cost;
    return {
      points: points, done: q, care: care(points, q), n30: n30, n15: n15, n0: n0,
      roomsDone: done.length, roomsTotal: L.ids ? L.ids.length : null, finished: T.finished === true, counts: done.length >= 1 && q >= 1
    };
  }

  // Order for the top 3: care score, high first; a team without a care score last. Negative when a ranks above b.
  // Nothing else counts: no points total, no rooms, no time.
  function compare(a, b) {
    var x = a.care == null ? -1 : a.care, y = b.care == null ? -1 : b.care;
    return y - x;
  }

  // Ranking for the top 3: only teams that count (completed the first room). Returns new objects, best first:
  // {team, n, label, name, online, place, ...score()}. Equal care scores share a place (1, 1, 3); within a place the join
  // order (n) keeps the list stable. Never shown in full anywhere (PLAN v3 BO2): core/board.js only takes places 1 to 3.
  function rank(teams, lessonRooms) {
    var rows = [];
    (Array.isArray(teams) ? teams : []).forEach(function (T) {
      if (!T) return;
      var s = score(T, lessonRooms);
      if (!s.counts) return;
      s.team = T.team; s.n = T.n; s.label = T.label; s.name = T.name == null ? null : T.name; s.online = T.online !== false;
      rows.push(s);
    });
    rows.sort(function (a, b) { return compare(a, b) || ((a.n || 0) - (b.n || 0)); });
    for (var i = 0; i < rows.length; i++) rows[i].place = i > 0 && compare(rows[i - 1], rows[i]) === 0 ? rows[i - 1].place : i + 1;
    return rows;
  }

  // Pupil side: the same per-question points from the team's own engine events (shape of protocol.cleanEvent / the engine bridge).
  // Score it with score(state, lessonRooms), which drops rooms and questions outside the lesson.
  function newState() { return { qs: {}, roomsDone: [], finished: false }; }
  function track(S, ev) {
    S = S || newState();
    var d = ev && ev.data && typeof ev.data === 'object' ? ev.data : null;
    if (!d || !ev || typeof ev.type !== 'string') return S;
    if (ev.type === 'answer' && typeof d.room === 'string' && typeof d.q === 'string' && typeof d.first === 'boolean') {
      var k = d.room + '/' + d.q;
      if (!hasOwn(S.qs, k) && Object.keys(S.qs).length < QS_MAX) S.qs[k] = toUnits(questionPoints(d));
    } else if (ev.type === 'room' && typeof d.room === 'string') {
      if (S.roomsDone.indexOf(d.room) < 0) S.roomsDone.push(d.room);
    } else if (ev.type === 'end') {
      S.finished = true;
    }
    return S;
  }

  // A team state from the counts of a wedstrijd result code (core/resultcode.js decode: score {n30, n15, n0}, roomsDone,
  // finished). score() of it gives the points and care score the pupil app showed. The rooms done are the first roomsDone rooms
  // of the lesson (only their number counts, for the class goal); prefer = room ids already known as done (from the relay).
  function stateFromCounts(c, lessonRooms, prefer) {
    c = c || {};
    var ids = lessonIndex(lessonRooms).ids || [], n = Math.max(0, Math.floor(Number(c.roomsDone) || 0)), done = [];
    (Array.isArray(prefer) ? prefer : []).forEach(function (r) { if (done.length < n && ids.indexOf(r) >= 0 && done.indexOf(r) < 0) done.push(r); });
    ids.forEach(function (r) { if (done.length < n && done.indexOf(r) < 0) done.push(r); });
    var sc = c.score || c;
    return { rc: { n30: sc.n30 || 0, n15: sc.n15 || 0, n0: sc.n0 || 0 }, roomsDone: done, finished: c.finished === true };
  }

  return {
    POINTS: POINTS, questionPoints: questionPoints, toUnits: toUnits, asPoints: asPoints, care: care, score: score, countsFit: countsFit, stateFromCounts: stateFromCounts,
    compare: compare, rank: rank, newState: newState, track: track, totalQuestions: function (r) { return totalQuestions(lessonIndex(r)); }
  };
});
