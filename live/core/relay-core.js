/* Origin: platform/core/relay-core.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/relay-core.js HEAD:live/core/relay-core.js` shows the live changes. */
/* Escape 18 platform: pure relay state machine (SPEC "relay-core API"). No I/O, no timers, no logging of frames.
   Live mode F1 (PLAN v3 DO16, VE2, VE3, DM2, DO8, S2, S8): the class keeps only hashes of the teacher key and the recovery
   code; a lost teacher tab takes over with recover(); after the start the class is locked and new teams wait until the
   teacher admits them; 20 teams by default (30 at most); wipe() for "Nu wissen"; tick() for the alarm (hard stop 30 s after
   the timer reaches 0, wipe 10 minutes after the end, 12 hours at most); per-class and per-team revisions (metaRev, teamRev)
   and partial dumps (dumpMeta, dumpTeam, loadClass) so a host can store the class meta and each team in its own row.
   Live mode F2 (PLAN v3 SP1, SP2, LE2): every answer is scored when it arrives (core/score.js questionPoints: 30, 15 or 0 per
   question, kept in T.qs); no times for a tiebreak; the class has a game form (cls.vorm: 'klasdoel' by default, or 'race')
   that the teacher switches with {t:'vorm'}; pupils get the class goal ({t:'doel', open, goal}) in their welcome, on the
   fallback, and as a broadcast only when the number of open rooms or of teams changes. Team names come from the list and
   cannot be switched (the 'name' frame is gone).
   Live mode F3 (PLAN v3 DO3, DO6, DO7, DO9): in a wedstrijd the first choice per question is kept with the points (T.ch, only
   option ids, never a typed number) for the teacher's heatmap; at the end the teacher device gets the final team states once
   ({t:'eindstand'}) and runs the debrief locally from then on; the teacher can take a team out of the class views and back
   ({t:'weg', team, on}: its score stays as it is) and give it the next free name from the list ({t:'hernoem', team}).
   Live mode F5 (PLAN v3 DM3, DM5): research logging is always off (no r=1, nothing to Google). A class records whether the
   teacher left counting on (cls.tellen, default true) and whether it is a practice class made with the test key (cls.oefen).
   Just before a class is deleted (wipe() or the sweep of tick()), opts.onWipe(class) gets one copy of it ({cls, teams}), so
   the host can add its anonymous counts once (relay/src/tellingen.js decides what, if anything, is counted). A team that
   connects again on a new socket counts one reconnection (T.rc), for the reliability counter of DM5.
   F6 (data minimisation, control room 12 December 2026): every class is a wedstrijd. The ordinary lesson with live viewing
   ('les') is gone, and with it what only it kept: the start and end check scores (T.pre, T.post) and the closing 1 to 5
   ratings (T.fun, T.learned). Those events no longer pass protocol.cleanEvent; a team or class stored by an older version
   loses the fields when it is loaded (fixTeam, fixClass).
   Used by relay/worker.js (Durable Object), relay/dev-server.mjs and the local transport (core/transport.js).
   Every output is {to, code, msg[, close]}: to = a conn id | 'teacher' | 'pupils' | 'all' (within class `code`);
   core.conns(code, to) resolves it to conn ids. close: true means the host should close those sockets after sending. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./protocol.js'), require('./score.js')); else root.E18P_RelayCore = f(root.E18P_Protocol, root.E18P_Score); })(typeof self !== 'undefined' ? self : this, function (P, S) {
  'use strict';
  var SEQ_SET_MAX = 64; // seq dedup per team: a high-water mark h (every seq 1..h seen) plus at most this many seqs above it
  var QS_MAX = 120;     // per team: questions remembered for the score (first answer per room/question only)
  var CH_MAX = 20;      // per team: first choices kept for the heatmap when the host knows no question list
  var hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  // The first choice of an answer as the heatmap keeps it: an option id, or a sorted list of option ids (multiple choice).
  // A typed number is never kept (it says nothing about options, and a long number could be a phone number).
  function compactChoice(v) {
    if (typeof v === 'string') return v;
    if (Array.isArray(v) && v.length && v.length <= 12 && v.every(function (x) { return typeof x === 'string'; })) return v.slice().sort();
    return undefined;
  }
  function clampMin(m) { m = Math.round(Number(m)); return isFinite(m) && m >= 1 && m <= 180 ? m : 30; }

  // Team state. name: index into P.TEAM_NAMES or null; answers.firstHint: right at first try with a hint (teacher counters);
  // qs: 'room/q' -> points of that question in units of 15 (2, 1 or 0: core/score.js questionPoints and toUnits; only the
  // first answer per question).
  // No times for a tiebreak (PLAN v3 SP1): fixTeam drops them from teams stored by an older version, and the name switch counter.
  function newTeam(team, n, t) {
    return { team: team, n: n, label: P.teamLabel(n), colour: P.teamColour(n), name: null, online: true, joinedAt: t, lastSeen: t, room: null, roomsDone: [],
      answers: { n: 0, firstRight: 0, firstHint: 0, hints: 0, tries: 0 }, perRoom: {}, qs: {}, lock: null, finished: false, sec: 0 };
  }
  function fixTeam(T) {
    if (!T.qs || typeof T.qs !== 'object') T.qs = {};
    if (T.answers && typeof T.answers.firstHint !== 'number') T.answers.firstHint = 0;
    if (T.name === undefined) T.name = null;
    delete T.renames; delete T.finishedAt; delete T.lastProgressAt;
    delete T.pre; delete T.post; delete T.fun; delete T.learned; // F6: kept only by the removed 'les' mode
    return T;
  }

  // Seq dedup: {h, s}. Seen = 1 <= seq <= h, or seq in s. Contiguous seqs only move h, so s stays tiny for a normal client.
  // An old stored list (array of seqs) is converted. When s overflows (a client that skips many seqs), h jumps to the lowest
  // seq in s: a skipped seq below it would then be acked without counting. Never counting twice wins over a gap that a
  // real client (core/transport.js numbers frames 1, 2, 3 and keeps them until acked) does not produce.
  function seqState(v) {
    if (v && !Array.isArray(v) && typeof v.h === 'number' && Array.isArray(v.s)) return v;
    var D = { h: 0, s: [] };
    (Array.isArray(v) ? v.slice().sort(function (a, b) { return a - b; }) : []).forEach(function (q) { seqAdd(D, q); });
    return D;
  }
  function seqSeen(D, q) { return (q >= 1 && q <= D.h) || D.s.indexOf(q) >= 0; }
  function seqAdd(D, q) {
    if (seqSeen(D, q)) return;
    if (q === D.h + 1) D.h = q; else D.s.push(q);
    D.s.sort(function (a, b) { return a - b; });
    while (D.s.length > SEQ_SET_MAX) { var lo = D.s.shift(); if (lo > D.h) D.h = lo; }
    for (;;) { var i = D.s.indexOf(D.h + 1); if (i < 0) break; D.s.splice(i, 1); D.h++; }
    D.s = D.s.filter(function (x) { return !(x >= 1 && x <= D.h); });
  }

  function create(opts) {
    opts = opts || {};
    var now = opts.now || function () { return Date.now(); };
    var roomsOf = opts.rooms || function () { return []; };
    // Optional: the questions of a lesson as 'room/q' keys (catalog). A first choice is kept only for those (F3 heatmap), so a
    // client that makes up question ids cannot grow the team state; without the option at most CH_MAX choices are kept.
    var questionsOf = opts.questions || null;
    var rand = opts.rand || P.randomString;
    // Optional catalog check: a slug is accepted only if known(slug) is true (the HTTP relay also checks this on create).
    var known = opts.known || function () { return true; };
    // Lessons that may run as a wedstrijd (catalog flag wedstrijd: true, or 'proef' for the pilot trial). Default: none.
    var wedstrijdOk = opts.wedstrijd || function () { return false; };
    // Pilot trial (19 December 2026): lessons with wedstrijd: 'proef' in the catalog (and always P.PROEF_LESSEN). A class for
    // such a lesson is made only when the host checked a key and passes proef: true. Default: P.PROEF_LESSEN.
    var proefOf = opts.proef || function (slug) { return P.PROEF_LESSEN.indexOf(slug) >= 0; };
    // The product of a lesson's events (catalog field product). The reserve address of Route 18 (route-18-v11) sends the
    // product of Route 18 itself. Default: 'escape18-' + slug.
    var productOf = opts.product || function (slug) { return 'escape18-' + slug; };
    var secret = opts.secret || ''; // for class codes made here (local host); the Durable Object host passes its own code
    var endedTtl = opts.endedTtlMs > 0 ? opts.endedTtlMs : P.ENDED_TTL_MS;
    var onWipe = typeof opts.onWipe === 'function' ? opts.onWipe : null; // DM5: the host's counts, once per class
    // code -> {cls, keyHash, recHash, recTry:{fails, until}, teams:{id:TeamState}, order:[ids], seqs:{id:{h, s}}, endedAt, counter,
    //          waiting:[team ids], refused, rev, mrev, trev:{id: n}}
    var classes = {};
    var conns = {};     // conn -> {code, role, team, hello}
    var connN = 0;

    function out(to, code, msg) { return { to: to, code: code, msg: msg }; }
    // A team as the teacher sees it: a team on the fallback (short HTTP requests) is online for a while after each request.
    function teamView(T) {
      var v = clone(T);
      if (!v.online && typeof T.httpAt === 'number' && now() - T.httpAt < P.HTTP_ONLINE_MS) v.online = true;
      delete v.httpAt;
      delete v.lk; // the tap question: never per team to the teacher, only the class count (meningen)
      return v;
    }
    // The tap question as the teacher sees it: how many teams answered, and from P.MIN_MENING answers the count per answer.
    function meningen(C) {
      var n = 0, c = { ja: 0, beetje: 0, nee: 0 };
      activeIds(C).forEach(function (id) { var v = C.teams[id].lk; if (P.MENING.indexOf(v) >= 0) { n++; c[v]++; } });
      var m = { t: 'meningen', n: n, teams: activeIds(C).length };
      if (n >= P.MIN_MENING) { m.ja = c.ja; m.beetje = c.beetje; m.nee = c.nee; }
      return m;
    }
    function teamMsg(C, id) { return out('teacher', C.cls.code, { t: 'team', team: teamView(C.teams[id]) }); }
    // Changes that a host must store: class level (meta row) or one team (its own row).
    function markMeta(C) { C.rev++; C.mrev = (C.mrev || 0) + 1; }
    function markTeam(C, id) { C.rev++; C.trev[id] = (C.trev[id] || 0) + 1; }

    function createClass(args) {
      args = args || {};
      var lesson = String(args.lesson || '');
      if (!P.SLUG_RE.test(lesson) || !known(lesson)) throw new Error('les');
      var mode = args.mode == null ? 'wedstrijd' : args.mode; // F6: the wedstrijd is the only class mode
      if (P.MODES.indexOf(mode) < 0) throw new Error('mode');
      if (!wedstrijdOk(lesson)) throw new Error('wedstrijd');
      var proef = proefOf(lesson) === true;
      if (proef && args.proef !== true) throw new Error('proef'); // the host did not check a key for this pilot lesson
      // Research in a pilot class: the lesson sends its data under the class code of its own teacher page (which logged the
      // teacher_start the research backend needs). Without that code research would be lost, so it is refused.
      var lesCode = typeof args.lescode === 'string' && P.CODE_RE.test(args.lescode) && (args.lescode.match(/[2-9]/g) || []).length < 4 ? args.lescode : null;
      if (proef && args.onderzoek === true && !lesCode) throw new Error('lescode');
      var code;
      // Optional fixed code (Durable Object host: the Worker picks the code first, because the code names the object, and checks
      // the check characters with its secret). A given code must have the class code format and be unused.
      if (args.code !== undefined) {
        code = P.normCode(args.code);
        if (!P.isClassCode(code) || classes[code]) throw new Error('code');
      } else {
        do code = P.newClassCode(secret, rand); while (classes[code]);
      }
      var t = now();
      var minutes = clampMin(args.minutes);
      var key = P.newKey(rand), recovery = P.newRecoveryCode(rand, secret);
      var C = {
        // Research logging never runs in the live mode (PLAN v3 DM3: no request to Google, the shell never opens a lesson with
        // r=1). The field stays false so older pages that read it keep working.
        cls: { code: code, lesson: lesson, mode: mode, minutes: minutes, research: false, state: 'lobby', timer: { running: false, endsAt: null, leftMs: minutes * 60000 }, createdAt: t, expiresAt: t + P.HARD_TTL_MS,
          locked: false, maxTeams: P.MAX_TEAMS, vorm: P.VORMEN.indexOf(args.vorm) >= 0 ? args.vorm : 'klasdoel',
          tellen: args.tellen !== false, oefen: args.oefen === true },
        // Only hashes: the key and the recovery code go to the teacher device once and are never stored here.
        keyHash: P.hashKey(key), recHash: P.hashKey(recovery), recTry: { fails: 0, until: 0 },
        teams: {}, order: [], seqs: {}, endedAt: null, counter: 0, waiting: [], refused: 0, rev: 1, mrev: 1, trev: {}
      };
      // Pilot trial: proef marks the class; onderzoek (only in a proef class, the teacher's choice) makes the pupil shell open
      // the lesson with r=1 and lesCode, so the lesson sends its own pilot research data exactly as on the pilot site. Only
      // a pilot class carries these fields (the meta row of every other class stays as small as before).
      if (proef) { C.cls.proef = true; C.cls.onderzoek = args.onderzoek === true; if (C.cls.onderzoek) C.cls.lesCode = lesCode; }
      classes[code] = C;
      return { code: code, key: key, recovery: recovery, expiresAt: C.cls.expiresAt };
    }

    // DO16: take over a lesson from another device with the recovery code. A new teacher key replaces the old one; every open
    // teacher connection is closed ('taken'). After P.RECOVERY_TRIES wrong codes, taking over is closed for P.RECOVERY_LOCK_MS
    // (a time in the class state, no timer). Returns {ok, key, outs} or {ok: false, err: 'no-class' | 'herstel' | 'dicht', left, until}.
    // Only a code whose check characters pass with the secret is a try (F1 review): someone who knows the class code but not
    // the secret cannot make one, so random tries are refused before the counter ('herstel', no try used) and cannot shut the
    // teacher out. The hosts refuse those even before the class object (Worker: counted against CODE_LIMIET per IP). A random
    // code still passes the 2 check characters once in about 961 tries; so wrong tries only add up within one window of
    // P.RECOVERY_LOCK_MS: 5 such lucky codes inside 10 minutes would take thousands of requests from many addresses.
    function recover(code, recovery) {
      code = P.normCode(code);
      var C = classes[code], t = now();
      if (!C) return { ok: false, err: 'no-class' };
      var R = C.recTry || (C.recTry = { fails: 0, until: 0 });
      var given = P.normCode(recovery);
      if (!P.checkRecoveryCode(given, secret)) return { ok: false, err: 'herstel', left: R.until > t ? 0 : P.RECOVERY_TRIES - R.fails };
      if (R.until > t) return { ok: false, err: 'dicht', until: R.until };
      if (!P.sameHash(P.hashKey(given), C.recHash)) {
        if (!R.since || t - R.since > P.RECOVERY_LOCK_MS) { R.fails = 0; R.since = t; } // a new window
        R.fails++;
        if (R.fails >= P.RECOVERY_TRIES) { R.fails = 0; R.until = t + P.RECOVERY_LOCK_MS; }
        markMeta(C);
        return R.until > t ? { ok: false, err: 'dicht', until: R.until } : { ok: false, err: 'herstel', left: P.RECOVERY_TRIES - R.fails };
      }
      var key = P.newKey(rand);
      C.keyHash = P.hashKey(key);
      C.recTry = { fails: 0, until: 0 };
      markMeta(C);
      var o = out('teacher', code, { t: 'error', code: 'taken' });
      o.close = true;
      var outs = Object.keys(conns).some(function (k) { return conns[k].code === code && conns[k].role === 'teacher'; }) ? [o] : [];
      return { ok: true, key: key, outs: outs };
    }

    function connect(code, o) {
      o = o || {};
      code = P.normCode(code);
      var C = classes[code];
      if (!C) return { ok: false, err: 'no-class', conn: null };
      if (o.role === 'teacher') { if (!keyOk(C, o)) return { ok: false, err: 'key', conn: null }; }
      else if (o.role === 'pupil') { if (!P.TEAM_RE.test(String(o.team || ''))) return { ok: false, err: 'team', conn: null }; }
      else return { ok: false, err: 'role', conn: null };
      var conn = 'c' + (++connN);
      // transient: one short HTTP request of the fallback (VE5). It never marks a team online or offline; the request time does.
      conns[conn] = { code: code, role: o.role, team: o.role === 'pupil' ? o.team : null, hello: false, transient: o.transient === true, waiting: false, kh: o.role === 'teacher' ? C.keyHash : null };
      // Optional resume (Durable Object host waking from hibernation, or a fallback request): the client already said hello,
      // so mark it greeted again without a new welcome/snapshot. A pupil whose team is unknown stays un-greeted (resumed: false).
      var resumed = false;
      if (o.resume === true) {
        if (o.role === 'teacher') resumed = true;
        else if (C.teams[o.team]) {
          resumed = true;
          if (o.transient === true) C.teams[o.team].httpAt = now(); else C.teams[o.team].online = true;
        }
        conns[conn].hello = resumed;
      } else if (o.role === 'pupil' && o.transient !== true && C.teams[o.team]) {
        // DM5: a known team on a new socket (not a wake-up, not a fallback request) is a reconnection; only the count is kept.
        C.teams[o.team].rc = (C.teams[o.team].rc || 0) + 1;
        markTeam(C, o.team);
      }
      // A socket that was waiting for admission before a wake-up waits again (admit() then sends it the welcome).
      if (o.role === 'pupil' && !resumed && o.waiting === true && C.waiting.indexOf(o.team) >= 0) conns[conn].waiting = true;
      return { ok: true, err: null, conn: conn, resumed: resumed, keyHash: o.role === 'teacher' ? C.keyHash : null };
    }
    function keyOk(C, o) {
      if (typeof o.key === 'string' && P.KEY_RE.test(o.key)) return P.sameHash(P.hashKey(o.key), C.keyHash);
      // A host that rebuilds a teacher connection after hibernation passes the hash it stored in the socket attachment.
      if (typeof o.keyHash === 'string') return P.sameHash(o.keyHash, C.keyHash);
      return false;
    }
    // Forget a connection without any side effect (the end of one fallback request).
    function drop(conn) { delete conns[conn]; }

    function teamConnCount(code, team) {
      var n = 0; for (var k in conns) if (conns[k].code === code && conns[k].team === team && conns[k].hello) n++; return n;
    }

    function applyEvent(C, T, ev, t) {
      var d = ev.data, rooms = roomsOf(C.cls.lesson) || [];
      // F6b (fuzz): a room id is any valid id, so only rooms of the lesson may add to a team's state (without a room list: at most 50).
      // Otherwise a pupil client could make roomsDone and perRoom grow without end.
      var roomOk = function (r) { return rooms.length ? rooms.indexOf(r) >= 0 : (T.roomsDone.length < 50 && Object.keys(T.perRoom || {}).length < 50); };
      switch (ev.type) {
        case 'start': T.room = rooms.length ? rooms[0] : null; break;
        case 'answer':
          T.answers.n++; if (d.first) T.answers.firstRight++; if (d.hint) T.answers.hints++; T.answers.tries += d.tries || 1;
          if (d.first && d.hint) T.answers.firstHint = (T.answers.firstHint || 0) + 1;
          if (d.room && T.roomsDone.indexOf(d.room) < 0 && roomOk(d.room)) T.room = d.room;
          if (d.room && roomOk(d.room)) { // per room, for the hardest room by first-try %
            var pr = T.perRoom || (T.perRoom = {}), R = pr[d.room] || (pr[d.room] = { n: 0, firstRight: 0, hints: 0 });
            R.n++; if (d.first) R.firstRight++; if (d.hint) R.hints++;
            if (d.first && d.hint) R.firstHint = (R.firstHint || 0) + 1;
            // Score (SP1): only the first answer per question counts (a replayed lesson earns nothing twice), only rooms of the lesson.
            var qs = T.qs || (T.qs = {}), qk = d.room + '/' + d.q;
            if (!hasOwn(qs, qk) && (!rooms.length || rooms.indexOf(d.room) >= 0) && Object.keys(qs).length < QS_MAX) {
              qs[qk] = S.toUnits(S.questionPoints(d));
              // DO3 and DO6: the first choice for the heatmap, with the points (first answer only).
              var cv = compactChoice(d.choice);
              var qlist = questionsOf ? questionsOf(C.cls.lesson) : null;
              if (cv !== undefined && (qlist ? qlist.indexOf(qk) >= 0 : Object.keys(T.ch || {}).length < CH_MAX)) (T.ch || (T.ch = {}))[qk] = cv;
            }
          }
          break;
        case 'room': {
          if (!roomOk(d.room)) return false;
          if (T.roomsDone.indexOf(d.room) < 0) T.roomsDone.push(d.room);
          var next = null, i = rooms.indexOf(d.room);
          for (var j = (i < 0 ? 0 : i + 1); j < rooms.length; j++) if (T.roomsDone.indexOf(rooms[j]) < 0) { next = rooms[j]; break; }
          T.room = next;
          break;
        }
        case 'lock': T.lock = { opened: !!d.opened }; break;
        case 'end':
          T.finished = true; T.room = null; T.sec = typeof d.sec === 'number' ? d.sec : T.sec; break;
        // teacher_start: no team state. Start and end check and the closing 1 to 5 ratings never get here: protocol.cleanEvent
        // drops them (F6, data minimisation); the ack still goes out.
        default: return false;
      }
      return true;
    }

    function takenNames(C) {
      var out_ = [];
      C.order.forEach(function (id) { var x = C.teams[id] && C.teams[id].name; if (typeof x === 'number') out_.push(x); });
      return out_.sort(function (a, b) { return a - b; });
    }
    function firstFreeName(C) {
      var used = takenNames(C);
      for (var i = 0; i < P.TEAM_NAMES.length; i++) if (used.indexOf(i) < 0) return i;
      return null; // more teams than names: the team keeps its "Team n Colour" label
    }
    function setName(T, i) { T.name = i; T.label = P.TEAM_NAMES[i]; }

    // SP2: the class goal for pupils (the teacher page computes it from the team states itself).
    // DO9: a team the teacher took out (T.weg) counts for nothing the class sees: not for the goal, not on the board.
    function activeIds(C) { return C.order.filter(function (id) { return C.teams[id] && C.teams[id].weg !== true; }); }
    // A team the teacher took out frees its place. In total a class never holds more than twice the largest class (storage stays bounded).
    function isFull(C) { return activeIds(C).length >= (C.cls.maxTeams || P.MAX_TEAMS) || C.order.length >= 2 * P.MAX_TEAMS_UP; }
    // Lesson events count while the lesson runs and P.LATE_MS after the end; before the start nobody can have answered anything.
    function countsNow(C, t) { return C.cls.state === 'running' || (C.cls.state === 'ended' && C.endedAt != null && t - C.endedAt <= P.LATE_MS); }
    function openRooms(C) {
      var ids = roomsOf(C.cls.lesson) || [], n = 0; // only rooms of the lesson, like core/board.js classGoal (forged room ids give no goal)
      activeIds(C).forEach(function (id) { (C.teams[id].roomsDone || []).forEach(function (r) { if (ids.indexOf(r) >= 0) n++; }); });
      return n;
    }
    function goalMsg(to, C) {
      return out(to, C.cls.code, { t: 'doel', open: openRooms(C), goal: P.classGoal(activeIds(C).length, (roomsOf(C.cls.lesson) || []).length) });
    }

    function addTeam(C, id, t) {
      var T = C.teams[id] = newTeam(id, ++C.counter, t); C.order.push(id); C.seqs[id] = { h: 0, s: [] };
      var free = firstFreeName(C); if (free != null) setName(T, free);
      markTeam(C, id);
      return T;
    }
    function waitingMsg(C) { return out('teacher', C.cls.code, { t: 'waiting', n: C.waiting.length, teams: C.waiting.slice() }); }
    function welcome(conn, c, C, T, isNew) {
      var res = [], t = now(), code = C.cls.code;
      c.hello = true; c.waiting = false; T.lastSeen = t;
      if (c.transient) { T.httpAt = t; if (isNew) T.online = false; } else T.online = true;
      var w = { t: 'welcome', team: T.team, n: T.n, label: T.label, colour: T.colour, lesson: C.cls.lesson, mode: 'wedstrijd', minutes: C.cls.minutes, research: !!C.cls.research, timer: clone(C.cls.timer), state: C.cls.state, now: t };
      if (C.cls.proef === true) { w.proef = true; w.onderzoek = C.cls.onderzoek === true; if (w.onderzoek && C.cls.lesCode) w.lesCode = C.cls.lesCode; }
      if (P.MENING.indexOf(T.lk) >= 0) w.mening = T.lk; // this team's own answer (a reload shows it again)
      w.name = T.name; w.vorm = C.cls.vorm || 'klasdoel'; w.sc = { qs: clone(T.qs || {}), roomsDone: clone(T.roomsDone || []), finished: T.finished === true };
      if (T.weg === true) w.weg = true;
      var g = goalMsg(conn, C).msg; w.doel = { open: g.open, goal: g.goal };
      res.push(out(conn, code, w));
      res.push(teamMsg(C, T.team));
      // A team that joins a running lesson (admitted) changes the goal: every pupil gets the new one.
      if (isNew && C.cls.state === 'running') res.push(goalMsg('pupils', C));
      return res;
    }

    function pupilFrame(conn, c, C, m) {
      var res = [], t = now(), code = C.cls.code;
      if (c.transient && C.teams[c.team]) C.teams[c.team].httpAt = t;
      if (m.t === 'ping') return [out(conn, code, { t: 'pong', now: t })];
      // DO16: a teacher command on a pupil connection is refused and counted (no class change).
      if (P.TEACHER_ONLY.indexOf(m.t) >= 0) { C.refused = (C.refused || 0) + 1; return [out(conn, code, { t: 'error', code: 'docent' })]; }
      if (m.t === 'hello') {
        if (C.cls.state === 'ended') return [out(conn, code, { t: 'error', code: 'ended' })];
        var T = C.teams[c.team], isNew = false;
        if (!T) {
          if (isFull(C)) return [out(conn, code, { t: 'error', code: 'full' })];
          // VE2: after the start (or once the teacher locked the class) a new team waits until the teacher admits it.
          if (C.cls.locked) {
            c.waiting = true;
            if (C.waiting.indexOf(c.team) < 0) {
              if (C.waiting.length >= P.MAX_TEAMS_UP) return [out(conn, code, { t: 'error', code: 'full' })];
              C.waiting.push(c.team); markMeta(C);
            }
            return [out(conn, code, { t: 'wait' }), waitingMsg(C)];
          }
          T = addTeam(C, c.team, t); isNew = true;
        }
        return welcome(conn, c, C, T, isNew);
      }
      if (!c.hello) return [];
      var T2 = C.teams[c.team];
      if (!T2) return [];
      T2.lastSeen = t;
      if (m.t === 'events') {
        var seq = m.seq;
        if (typeof seq !== 'number' || Math.floor(seq) !== seq || seq < 1 || seq > 1e15) return [out(conn, code, { t: 'error', code: 'bad-frame' })];
        var seen = C.seqs[c.team] = seqState(C.seqs[c.team]);
        if (seqSeen(seen, seq)) return [out(conn, code, { t: 'ack', seq: seq })];
        seqAdd(seen, seq); markTeam(C, c.team); // the dedup state is stored with the team, so a new seq always changes it
        var batch = countsNow(C, t) && Array.isArray(m.batch) ? m.batch.slice(0, P.MAX_BATCH) : [];
        var product = productOf(C.cls.lesson), changed = false, open0 = openRooms(C);
        for (var i = 0; i < batch.length; i++) {
          var ev = P.cleanEvent(batch[i]);
          if (!ev || ev.product !== product) continue;
          if (ev['class'] !== 'GEEN' && ev['class'] !== code && ev['class'] !== P.lessonCode(code) && !(C.cls.lesCode && ev['class'] === C.cls.lesCode)) continue; // stale queue from another class
          if (applyEvent(C, T2, ev, t)) changed = true;
        }
        res.push(out(conn, code, { t: 'ack', seq: seq }));
        if (changed) res.push(teamMsg(C, c.team));
        if (changed && openRooms(C) !== open0) res.push(goalMsg('pupils', C));
        return res;
      }
      // The tap question after the lesson (decision Olivier, 19 December 2026): one answer per team, from the start until the
      // class is wiped; a new tap replaces the old one. Only the three fixed values, never text.
      if (m.t === 'mening') {
        if (C.cls.state === 'lobby' || P.MENING.indexOf(m.v) < 0 || T2.weg === true) return [out(conn, code, { t: 'mening', ok: false })];
        var res2 = [out(conn, code, { t: 'mening', ok: true, v: m.v })];
        if (T2.lk !== m.v) {
          T2.lk = m.v; markTeam(C, c.team);
          res2.push(out('teacher', code, meningen(C)));
        }
        return res2;
      }
      return [];
    }

    function setTimer(C, m) {
      var tm = C.cls.timer, t = now();
      var left = tm.running ? Math.max(0, tm.endsAt - t) : Math.max(0, tm.leftMs);
      if (m.action === 'start' || m.action === 'resume') {
        if (tm.running) return false;
        if (left <= 0) left = C.cls.minutes * 60000;
        C.cls.timer = { running: true, endsAt: t + left, leftMs: left };
      } else if (m.action === 'pause') {
        if (!tm.running) return false;
        C.cls.timer = { running: false, endsAt: null, leftMs: left };
      } else if (m.action === 'add') {
        var sec = Number(m.sec);
        if (!isFinite(sec) || sec === 0 || Math.abs(sec) > 3600) return false;
        left = Math.max(0, left + Math.round(sec) * 1000);
        C.cls.timer = tm.running ? { running: true, endsAt: t + left, leftMs: left } : { running: false, endsAt: null, leftMs: left };
      } else return false;
      return true;
    }

    function teacherFrame(conn, c, C, m) {
      var code = C.cls.code, t = now();
      if (m.t === 'ping') return [out(conn, code, { t: 'pong', now: t })];
      if (m.t === 'hello') {
        c.hello = true;
        var hi = [snapshot(conn, C)];
        if (C.cls.state !== 'lobby') hi.push(out(conn, code, meningen(C)));
        return hi;
      }
      if (!c.hello) return [];
      if (m.t === 'timer') {
        // No timer changes once the lesson has ended.
        if (C.cls.state === 'ended' || P.TIMER_ACTIONS.indexOf(m.action) < 0 || !setTimer(C, m)) return [];
        markMeta(C);
        return [out('all', code, { t: 'timer', timer: clone(C.cls.timer), now: t })];
      }
      if (m.t === 'state') {
        if (P.STATES.indexOf(m.state) < 0 || C.cls.state === 'ended' || m.state === C.cls.state) return [];
        return setState(C, m.state);
      }
      if (m.t === 'lock') {
        var on = m.on === true;
        if (C.cls.state === 'ended' || C.cls.locked === on) return [];
        C.cls.locked = on; markMeta(C);
        return [out('teacher', code, { t: 'lock', locked: on })];
      }
      if (m.t === 'teams') {
        var max = Math.round(Number(m.max));
        if (!isFinite(max) || max < P.MAX_TEAMS || max > P.MAX_TEAMS_UP || max === C.cls.maxTeams) return [];
        C.cls.maxTeams = max; markMeta(C);
        return [out('teacher', code, { t: 'teams', max: max })];
      }
      if (m.t === 'admit') return admit(C, m);
      if (m.t === 'weg') return setWeg(C, m);
      if (m.t === 'hernoem') return rename(C, m);
      if (m.t === 'vorm') { // SP2: klasdoel or race, one click, also during the lesson
        if (P.VORMEN.indexOf(m.vorm) < 0 || C.cls.state === 'ended' || m.vorm === C.cls.vorm) return [];
        C.cls.vorm = m.vorm; markMeta(C);
        return [out('all', code, { t: 'vorm', vorm: m.vorm })];
      }
      if (m.t === 'lesson') {
        if (C.cls.state !== 'lobby' || !P.SLUG_RE.test(String(m.slug || '')) || !known(String(m.slug))) return [];
        if (!wedstrijdOk(String(m.slug))) return []; // a class only switches to another wedstrijd lesson
        // A pilot trial class only switches to another pilot trial lesson (Route 18 to its reserve address), an ordinary class never
        // to a pilot lesson: the key was checked for the kind of lesson the class was made for.
        if ((proefOf(String(m.slug)) === true) !== (C.cls.proef === true)) return [];
        C.cls.lesson = m.slug; markMeta(C);
        if (m.minutes !== undefined) {
          C.cls.minutes = clampMin(m.minutes);
          if (!C.cls.timer.running) C.cls.timer = { running: false, endsAt: null, leftMs: C.cls.minutes * 60000 };
        }
        return [out('all', code, { t: 'lesson', slug: C.cls.lesson, minutes: C.cls.minutes })];
      }
      if (m.t === 'wipe') return wipe(code);
      return [];
    }

    // DO9 "verwijderen" and "terugzetten": {t:'weg', team, on}. The team stays in the class with its score; it only leaves what
    // the class sees (goal, top 3, heatmap). Its own screens hear it ({t:'weg', on}), and every pupil gets the new goal.
    function pupilConns(C, id) {
      return Object.keys(conns).filter(function (k) { var c = conns[k]; return c.code === C.cls.code && c.role === 'pupil' && c.team === id && c.hello; });
    }
    function setWeg(C, m) {
      var T = typeof m.team === 'string' && hasOwn(C.teams, m.team) ? C.teams[m.team] : null, on = m.on === true;
      if (!T || C.cls.state === 'ended' || (T.weg === true) === on) return [];
      if (on) T.weg = true; else delete T.weg;
      markTeam(C, T.team);
      var res = [teamMsg(C, T.team)];
      pupilConns(C, T.team).forEach(function (k) { res.push(out(k, C.cls.code, { t: 'weg', on: on })); });
      res.push(goalMsg('pupils', C));
      return res;
    }
    // DO9 "hernoemen", only from the list: the team gets the first free name (a name of a team in the class is never free).
    function rename(C, m) {
      var T = typeof m.team === 'string' && hasOwn(C.teams, m.team) ? C.teams[m.team] : null;
      if (!T || C.cls.state === 'ended') return [];
      var free = firstFreeName(C);
      if (free == null) return [];
      setName(T, free);
      markTeam(C, T.team);
      var res = [teamMsg(C, T.team)];
      pupilConns(C, T.team).forEach(function (k) { res.push(out(k, C.cls.code, { t: 'naam', name: T.name, label: T.label })); });
      return res;
    }

    function snapshot(conn, C) {
      return out(conn, C.cls.code, { t: 'snapshot', cls: clone(C.cls), teams: C.order.map(function (id) { return teamView(C.teams[id]); }), waiting: C.waiting.slice(), now: now() });
    }
    // State change by the teacher or by the alarm (hard stop). The start locks the class (VE2).
    function setState(C, state) {
      var code = C.cls.code, t = now(), res = [];
      C.cls.state = state;
      if (state === 'running') C.cls.locked = true;
      markMeta(C);
      if (state === 'ended') {
        C.endedAt = t;
        if (C.cls.timer.running) { C.cls.timer = { running: false, endsAt: null, leftMs: Math.max(0, C.cls.timer.endsAt - t) }; res.push(out('all', code, { t: 'timer', timer: clone(C.cls.timer), now: t })); }
        // DO7 and DM2: the final state goes once to the teacher device (only the teacher; pupils never get other teams' data).
        // From then on podium, class result and debrief run there, also after the wipe. A teacher that reconnects before the
        // wipe gets the same teams in its snapshot.
        // Only what the debrief needs from each team: no connection state (online, lastSeen), which a rebuild would not keep.
        res.push(out('teacher', code, { t: 'eindstand', cls: clone(C.cls), teams: C.order.map(function (id) { var v = clone(C.teams[id]); delete v.online; delete v.lastSeen; delete v.httpAt; delete v.lk; return v; }), now: t }));
      }
      res.unshift(out('all', code, { t: 'state', state: state }));
      if (state === 'running') res.push(goalMsg('pupils', C)); // the goal is fixed by the teams at the start
      return res;
    }
    // VE2: {t:'admit', team} or {t:'admit', all: true}. The team is created at once; a waiting connection gets its welcome.
    function admit(C, m) {
      var code = C.cls.code, t = now(), res = [];
      var ids = m.all === true ? C.waiting.slice() : (typeof m.team === 'string' && C.waiting.indexOf(m.team) >= 0 ? [m.team] : []);
      if (!ids.length || C.cls.state === 'ended') return [];
      ids.forEach(function (id) {
        C.waiting = C.waiting.filter(function (x) { return x !== id; });
        if (C.teams[id] || isFull(C)) return;
        var T = addTeam(C, id, t);
        var first = true;
        Object.keys(conns).forEach(function (k) {
          var c = conns[k];
          if (c.code === code && c.role === 'pupil' && c.team === id && c.waiting) { res = res.concat(welcome(k, c, C, T, first)); first = false; }
        });
        if (first) res.push(teamMsg(C, id));
      });
      markMeta(C);
      res.push(waitingMsg(C));
      return res;
    }
    // DM2: "Nu wissen", and the alarm 10 minutes after the end (or after 12 hours). Every connection gets 'gone' and is closed.
    function wipe(code) {
      code = P.normCode(code);
      if (!classes[code]) return [];
      var o = out('all', code, { t: 'error', code: 'gone' });
      o.close = true;
      var res = Object.keys(conns).some(function (k) { return conns[k].code === code; }) ? [o] : [];
      resolveDelete(code);
      return res;
    }
    // What a fallback request gets besides the answers to its own frames (VE5): pupils the class state, the teacher a snapshot.
    function stand(conn) {
      var c = conns[conn];
      if (!c || !c.hello) return [];
      var C = classes[c.code];
      if (!C) return [];
      if (c.role === 'teacher') return [snapshot(conn, C)];
      var code = C.cls.code, t = now(), res = [out(conn, code, { t: 'state', state: C.cls.state }), out(conn, code, { t: 'timer', timer: clone(C.cls.timer), now: t }),
        out(conn, code, { t: 'lesson', slug: C.cls.lesson, minutes: C.cls.minutes })];
      res.push(out(conn, code, { t: 'vorm', vorm: C.cls.vorm || 'klasdoel' })); res.push(goalMsg(conn, C));
      return res;
    }
    // When the alarm must run next for this class: hard stop (timer at 0 plus P.STOP_GRACE_MS), wipe after the end, hard TTL.
    function deadline(code) {
      var C = classes[P.normCode(code)];
      if (!C) return null;
      var d = C.cls.expiresAt;
      if (C.endedAt != null) d = Math.min(d, C.endedAt + endedTtl);
      else if (C.cls.state === 'running' && C.cls.timer.running && typeof C.cls.timer.endsAt === 'number') d = Math.min(d, C.cls.timer.endsAt + P.STOP_GRACE_MS);
      return d;
    }
    // The alarm (S2): stops lessons whose time ran out, then wipes classes that are due (sweep).
    function tick() {
      var res = [], t = now();
      Object.keys(classes).forEach(function (code) {
        var C = classes[code];
        if (C.cls.state === 'running' && C.cls.timer.running && typeof C.cls.timer.endsAt === 'number' && t >= C.cls.timer.endsAt + P.STOP_GRACE_MS) res = res.concat(setState(C, 'ended'));
      });
      return res.concat(sweep());
    }

    function receive(conn, frame) {
      var c = conns[conn];
      if (!c) return [];
      var C = classes[c.code];
      if (!C) return [];
      var p = P.parseFrame(frame);
      if (!p.ok) return [out(conn, c.code, { t: 'error', code: 'bad-frame' })];
      if (c.role === 'teacher' && c.kh !== C.keyHash) { // DO16: the key was replaced by a takeover; a teacher socket that had not said hello yet is not in 'teacher' outputs
        var gone = out(conn, c.code, { t: 'error', code: 'taken' });
        gone.close = true;
        return [gone];
      }
      return c.role === 'teacher' ? teacherFrame(conn, c, C, p.msg) : pupilFrame(conn, c, C, p.msg);
    }

    function disconnect(conn) {
      var c = conns[conn];
      if (!c) return [];
      delete conns[conn];
      var C = classes[c.code];
      if (!C || c.role !== 'pupil' || !c.hello) return [];
      var T = C.teams[c.team];
      if (!T) return [];
      T.lastSeen = now();
      if (teamConnCount(c.code, c.team) === 0) { T.online = false; return [teamMsg(C, c.team)]; }
      return [];
    }

    function sweep() {
      var res = [], t = now();
      Object.keys(classes).forEach(function (code) {
        var C = classes[code];
        var gone = t >= C.cls.expiresAt || (C.endedAt != null && t - C.endedAt >= endedTtl);
        if (!gone) return;
        var o = out('all', code, { t: 'error', code: 'gone' });
        o.close = true;
        if (conns && Object.keys(conns).some(function (k) { return conns[k].code === code; })) res.push(o);
        resolveDelete(code);
      });
      return res;
    }
    var pendingClose = {};
    function resolveDelete(code) {
      // DM5: the host gets the class once, just before it is gone. A failing host never stops the wipe.
      if (onWipe && classes[code]) { try { onWipe(exportClass(code)); } catch (e) { /* the counts lapse, the wipe goes on */ } }
      // Keep conn ids resolvable for the close output of this sweep, then forget them.
      pendingClose[code] = Object.keys(conns).filter(function (k) { return conns[k].code === code; });
      pendingClose[code].forEach(function (k) { delete conns[k]; });
      delete classes[code];
    }

    function conns_(code, to) {
      if (to && to !== 'teacher' && to !== 'pupils' && to !== 'all') return conns[to] || (pendingClose[code] || []).indexOf(to) >= 0 ? [to] : [];
      var ids = Object.keys(conns).filter(function (k) {
        var c = conns[k];
        if (c.code !== code) return false;
        if (to === 'teacher') return c.role === 'teacher' && c.hello;
        if (to === 'pupils') return c.role === 'pupil' && c.hello;
        return c.hello;
      });
      if (!classes[code] && pendingClose[code]) { ids = pendingClose[code].slice(); delete pendingClose[code]; }
      return ids;
    }

    function exportClass(code) {
      var C = classes[P.normCode(code)];
      if (!C) return null;
      return { cls: clone(C.cls), teams: C.order.map(function (id) { return clone(C.teams[id]); }) };
    }

    function fixClass(C) {
      C.cls.mode = 'wedstrijd'; // F6: the only class mode (a class stored as 'les' by an older version plays on as a wedstrijd)
      if (typeof C.cls.locked !== 'boolean') C.cls.locked = false;
      if (typeof C.cls.maxTeams !== 'number') C.cls.maxTeams = P.MAX_TEAMS;
      if (P.VORMEN.indexOf(C.cls.vorm) < 0) C.cls.vorm = 'klasdoel';
      if (C.cls.proef !== true) { delete C.cls.proef; delete C.cls.onderzoek; delete C.cls.lesCode; }
      else { C.cls.onderzoek = C.cls.onderzoek === true; if (!C.cls.onderzoek || typeof C.cls.lesCode !== 'string') delete C.cls.lesCode; }
      if (typeof C.rev !== 'number') C.rev = 1;
      if (typeof C.mrev !== 'number') C.mrev = 1;
      if (!C.trev) C.trev = {};
      if (!C.seqs) C.seqs = {};
      if (!Array.isArray(C.waiting)) C.waiting = [];
      if (!C.recTry) C.recTry = { fails: 0, until: 0 };
      C.order.forEach(function (id) { fixTeam(C.teams[id]).online = false; C.seqs[id] = seqState(C.seqs[id]); });
      return C;
    }
    // Persistence for a reloading local host: plain JSON, conns are not kept.
    function dump() { return clone({ v: 1, classes: classes }); }
    // Partial dumps for hosts that store the class meta and each team in its own row (relay/room.js, S3 and S8).
    function dumpMeta(code) {
      var C = classes[P.normCode(code)];
      return C ? clone({ cls: C.cls, keyHash: C.keyHash, recHash: C.recHash, recTry: C.recTry, endedAt: C.endedAt, counter: C.counter, waiting: C.waiting, refused: C.refused || 0, v: C.mrev }) : null;
    }
    function dumpTeam(code, id) {
      var C = classes[P.normCode(code)];
      if (!C || !C.teams[id]) return null;
      var T = clone(C.teams[id]);
      delete T.online; delete T.lastSeen; // httpAt stays: a fallback team then still counts as online right after a wake-up
      return { team: T, seqs: clone(seqState(C.seqs[id])), v: C.trev[id] || 0 };
    }
    // Rebuild one class from dumpMeta and dumpTeam results (any order). Replaces a class with the same code.
    function loadClass(meta, teamDumps) {
      if (!meta || !meta.cls || !P.isClassCode(meta.cls.code)) return false;
      var code = meta.cls.code, list = (teamDumps || []).filter(function (d) { return d && d.team && P.TEAM_RE.test(d.team.team); });
      list.sort(function (a, b) { return a.team.n - b.team.n; });
      var C = { cls: clone(meta.cls), keyHash: meta.keyHash, recHash: meta.recHash, recTry: clone(meta.recTry), endedAt: meta.endedAt == null ? null : meta.endedAt,
        counter: meta.counter || 0, waiting: clone(meta.waiting) || [], refused: meta.refused || 0, teams: {}, order: [], seqs: {}, rev: 1, mrev: meta.v || 1, trev: {} };
      list.forEach(function (d) {
        var T = clone(d.team);
        T.online = false; T.lastSeen = now(); if (typeof T.httpAt !== 'number') delete T.httpAt;
        C.teams[T.team] = T; C.order.push(T.team); C.seqs[T.team] = seqState(clone(d.seqs)); C.trev[T.team] = d.v || 0;
        if (T.n > C.counter) C.counter = T.n;
      });
      classes[code] = fixClass(C);
      return true;
    }
    // One team from dumpTeam, when it is newer than what the class holds (a host that finds a newer copy in a socket attachment).
    function loadTeam(code, d) {
      var C = classes[P.normCode(code)];
      if (!C || !d || !d.team || !P.TEAM_RE.test(d.team.team)) return false;
      var id = d.team.team, old = C.teams[id];
      if (old && (C.trev[id] || 0) >= (d.v || 0)) return false;
      var T = clone(d.team);
      T.online = old ? old.online : false; T.lastSeen = old ? old.lastSeen : now(); if (old && old.httpAt) T.httpAt = old.httpAt;
      C.teams[id] = fixTeam(T); C.seqs[id] = seqState(clone(d.seqs)); C.trev[id] = d.v || 0;
      if (!old) { C.order.push(id); C.order.sort(function (a, b) { return C.teams[a].n - C.teams[b].n; }); if (T.n > C.counter) C.counter = T.n; }
      return true;
    }
    function countRefused(code) { var C = classes[P.normCode(code)]; if (C) C.refused = (C.refused || 0) + 1; }
    function load(obj) {
      if (!obj || obj.v !== 1 || !obj.classes) return false;
      classes = clone(obj.classes);
      Object.keys(classes).forEach(function (code) { fixClass(classes[code]); });
      return true;
    }
    // Revisions: rev goes up on every change that must be stored; metaRev on class level changes (state, timer, lesson, lock,
    // limits, waiting list, recovery tries), teamRev on changes of one team (new team, accepted seq, name). Online flags and
    // lastSeen do not count. Hosts that persist lazily (relay/room.js) compare them with what they stored.
    function rev(code) { var C = classes[P.normCode(code)]; return C ? C.rev : 0; }
    function metaRev(code) { var C = classes[P.normCode(code)]; return C ? C.mrev : 0; }
    function teamRev(code, id) { var C = classes[P.normCode(code)]; return C ? (C.trev[id] || 0) : 0; }
    function teamIds(code) { var C = classes[P.normCode(code)]; return C ? C.order.slice() : []; }
    function seqsOf(code, id) { var C = classes[P.normCode(code)]; return C && C.seqs[id] ? clone(seqState(C.seqs[id])) : null; }

    return {
      createClass: createClass, connect: connect, receive: receive, disconnect: disconnect, drop: drop, sweep: sweep, tick: tick, wipe: wipe,
      recover: recover, stand: stand, deadline: deadline, exportClass: exportClass,
      conns: conns_, classOf: function (conn) { return conns[conn] ? conns[conn].code : null; },
      roleOf: function (conn) { return conns[conn] ? conns[conn].role : null; },
      teamOf: function (conn) { return conns[conn] ? conns[conn].team : null; },
      hasClass: function (code) { return !!classes[P.normCode(code)]; }, dump: dump, dumpMeta: dumpMeta, dumpTeam: dumpTeam, load: load, loadClass: loadClass, loadTeam: loadTeam, countRefused: countRefused,
      rev: rev, metaRev: metaRev, teamRev: teamRev, teamIds: teamIds, seqsOf: seqsOf, seqSeen: function (D, q) { return !!D && seqSeen(seqState(D), q); }
    };
  }

  // rooms option from a catalog object: (slug) => [roomIds]
  function roomsFromCatalog(cat) {
    var map = {};
    ((cat && cat.lessons) || []).forEach(function (l) { map[l.slug] = (l.rooms || []).map(function (r) { return r.id; }); });
    return function (slug) { return map[slug] || []; };
  }

  // questions option from a catalog object: (slug) => ['room/q', ...]
  function questionsFromCatalog(cat) {
    var map = {};
    ((cat && cat.lessons) || []).forEach(function (l) {
      map[l.slug] = [];
      (l.rooms || []).forEach(function (r) { (r.questions || []).forEach(function (q) { map[l.slug].push(r.id + '/' + q); }); });
    });
    return function (slug) { return map[slug] || []; };
  }

  // wedstrijd option from a catalog object: (slug) => true only for lessons with wedstrijd: true. withProef: also 'proef'
  // (the relay hosts; the local host in a teacher browser has no key check, so it never runs a pilot lesson).
  function wedstrijdFromCatalog(cat, withProef) {
    var ok = {};
    ((cat && cat.lessons) || []).forEach(function (l) { if (l && (l.wedstrijd === true || (withProef === true && l.wedstrijd === 'proef'))) ok[l.slug] = true; });
    return function (slug) { return ok[slug] === true; };
  }
  // proef option: (slug) => true for lessons with wedstrijd: 'proef', and always for P.PROEF_LESSEN.
  function proefFromCatalog(cat) {
    var ok = {};
    ((cat && cat.lessons) || []).forEach(function (l) { if (l && l.wedstrijd === 'proef') ok[l.slug] = true; });
    return function (slug) { return ok[slug] === true || P.PROEF_LESSEN.indexOf(slug) >= 0; };
  }
  // product option: (slug) => the catalog's product (the reserve address of Route 18 sends 'escape18-route-18').
  function productFromCatalog(cat) {
    var map = {};
    ((cat && cat.lessons) || []).forEach(function (l) { if (l && typeof l.product === 'string' && P.PRODUCT_RE.test(l.product)) map[l.slug] = l.product; });
    return function (slug) { return map[slug] || 'escape18-' + slug; };
  }

  return { create: create, roomsFromCatalog: roomsFromCatalog, questionsFromCatalog: questionsFromCatalog, wedstrijdFromCatalog: wedstrijdFromCatalog,
    proefFromCatalog: proefFromCatalog, productFromCatalog: productFromCatalog };
});
