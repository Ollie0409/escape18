/* Origin: platform/core/relay-core.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/relay-core.js HEAD:live/core/relay-core.js` shows the live changes. */
/* Escape 18 platform: pure relay state machine (SPEC "relay-core API"). No I/O, no timers, no logging of frames.
   Used by relay/worker.js (Durable Object), relay/dev-server.mjs and the local transport (core/transport.js).
   Every output is {to, code, msg[, close]}: to = a conn id | 'teacher' | 'pupils' | 'all' (within class `code`);
   core.conns(code, to) resolves it to conn ids. close: true means the host should close those sockets after sending. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./protocol.js')); else root.E18P_RelayCore = f(root.E18P_Protocol); })(typeof self !== 'undefined' ? self : this, function (P) {
  'use strict';
  var SEQ_SET_MAX = 64; // seq dedup per team: a high-water mark h (every seq 1..h seen) plus at most this many seqs above it
  var QS_MAX = 120;     // per team: questions remembered for the score (first answer per room/question only)
  var hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function clampMin(m) { m = Math.round(Number(m)); return isFinite(m) && m >= 1 && m <= 180 ? m : 30; }

  // Team state. Fields added in fase 2a (backward compatible, filled in by fixTeam for stored teams): name (index into
  // P.TEAM_NAMES or null), answers.firstHint (right at first try with a hint), qs ('room/q' -> 2 first try, 1 first try with
  // a hint, 0 otherwise; only the first answer per question), finishedAt and lastProgressAt (relay time, for score tiebreaks).
  // Fase 2b: renames (name switches used in the lobby, at most P.MAX_NAME_SWITCHES).
  function newTeam(team, n, t) {
    return { team: team, n: n, label: P.teamLabel(n), colour: P.teamColour(n), name: null, renames: 0, online: true, joinedAt: t, lastSeen: t, room: null, roomsDone: [],
      answers: { n: 0, firstRight: 0, firstHint: 0, hints: 0, tries: 0 }, perRoom: {}, qs: {}, lock: null, pre: null, post: null, finished: false,
      finishedAt: null, lastProgressAt: null, sec: 0, fun: null, learned: null };
  }
  function fixTeam(T) {
    if (!T.qs || typeof T.qs !== 'object') T.qs = {};
    if (T.answers && typeof T.answers.firstHint !== 'number') T.answers.firstHint = 0;
    if (T.name === undefined) T.name = null;
    if (typeof T.renames !== 'number') T.renames = 0;
    if (T.finishedAt === undefined) T.finishedAt = null;
    if (T.lastProgressAt === undefined) T.lastProgressAt = null;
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
    var rand = opts.rand || P.randomString;
    // Optional catalog check: a slug is accepted only if known(slug) is true (the HTTP relay also checks this on create).
    var known = opts.known || function () { return true; };
    // Lessons that may run as a wedstrijd (catalog flag wedstrijd: true). Default: none.
    var wedstrijdOk = opts.wedstrijd || function () { return false; };
    var classes = {};   // code -> {cls, key, teams:{id:TeamState}, order:[ids], seqs:{id:{h, s}}, endedAt, counter, rev}
    var conns = {};     // conn -> {code, role, team, hello}
    var connN = 0;

    function out(to, code, msg) { return { to: to, code: code, msg: msg }; }
    function teamMsg(C, id) { return out('teacher', C.cls.code, { t: 'team', team: clone(C.teams[id]) }); }

    function createClass(args) {
      args = args || {};
      var lesson = String(args.lesson || '');
      if (!P.SLUG_RE.test(lesson) || !known(lesson)) throw new Error('les');
      var mode = args.mode == null ? 'les' : args.mode;
      if (P.MODES.indexOf(mode) < 0) throw new Error('mode');
      if (mode === 'wedstrijd' && !wedstrijdOk(lesson)) throw new Error('wedstrijd');
      var code;
      // Optional fixed code (Durable Object host: the Worker picks the code first, because the code names the object).
      // Without args.code nothing changes. A given code must be a valid, unused platform code.
      if (args.code !== undefined) {
        code = P.normCode(args.code);
        if (!P.isClassCode(code) || classes[code]) throw new Error('code');
      } else {
        do code = P.newClassCode(rand); while (classes[code]);
      }
      var t = now();
      var minutes = clampMin(args.minutes);
      var C = {
        // Research logging is always off in wedstrijdmodus: competition changes the measuring situation.
        cls: { code: code, lesson: lesson, mode: mode, minutes: minutes, research: mode === 'les' && args.research === true, state: 'lobby', timer: { running: false, endsAt: null, leftMs: minutes * 60000 }, createdAt: t, expiresAt: t + P.HARD_TTL_MS },
        key: P.newKey(rand), teams: {}, order: [], seqs: {}, endedAt: null, counter: 0, rev: 1
      };
      classes[code] = C;
      return { code: code, key: C.key, expiresAt: C.cls.expiresAt };
    }

    function connect(code, o) {
      o = o || {};
      code = P.normCode(code);
      var C = classes[code];
      if (!C) return { ok: false, err: 'no-class', conn: null };
      if (o.role === 'teacher') { if (typeof o.key !== 'string' || o.key !== C.key) return { ok: false, err: 'key', conn: null }; }
      else if (o.role === 'pupil') { if (!P.TEAM_RE.test(String(o.team || ''))) return { ok: false, err: 'team', conn: null }; }
      else return { ok: false, err: 'role', conn: null };
      var conn = 'c' + (++connN);
      conns[conn] = { code: code, role: o.role, team: o.role === 'pupil' ? o.team : null, hello: false };
      // Optional resume (Durable Object host waking from hibernation): the socket already said hello to an earlier instance,
      // so mark it greeted again without a new welcome/snapshot. A pupil whose team is unknown stays un-greeted (resumed: false).
      var resumed = false;
      if (o.resume === true) {
        if (o.role === 'teacher') resumed = true;
        else if (C.teams[o.team]) { resumed = true; C.teams[o.team].online = true; }
        conns[conn].hello = resumed;
      }
      return { ok: true, err: null, conn: conn, resumed: resumed };
    }

    function teamConnCount(code, team) {
      var n = 0; for (var k in conns) if (conns[k].code === code && conns[k].team === team && conns[k].hello) n++; return n;
    }

    function applyEvent(C, T, ev, t) {
      var d = ev.data, rooms = roomsOf(C.cls.lesson) || [];
      switch (ev.type) {
        case 'start': T.room = rooms.length ? rooms[0] : null; break;
        case 'answer':
          T.answers.n++; if (d.first) T.answers.firstRight++; if (d.hint) T.answers.hints++; T.answers.tries += d.tries || 1;
          if (d.first && d.hint) T.answers.firstHint = (T.answers.firstHint || 0) + 1;
          if (d.room && T.roomsDone.indexOf(d.room) < 0) T.room = d.room;
          if (d.room) { // per room, for the hardest room by first-try %
            var pr = T.perRoom || (T.perRoom = {}), R = pr[d.room] || (pr[d.room] = { n: 0, firstRight: 0, hints: 0 });
            R.n++; if (d.first) R.firstRight++; if (d.hint) R.hints++;
            if (d.first && d.hint) R.firstHint = (R.firstHint || 0) + 1;
            // Score: only the first answer per question counts (a replayed lesson earns nothing twice), only rooms of the lesson.
            var qs = T.qs || (T.qs = {}), qk = d.room + '/' + d.q;
            if (!hasOwn(qs, qk) && (!rooms.length || rooms.indexOf(d.room) >= 0) && Object.keys(qs).length < QS_MAX) {
              qs[qk] = d.first ? (d.hint ? 1 : 2) : 0;
              if (qs[qk]) T.lastProgressAt = t;
            }
          }
          break;
        case 'room': {
          if (T.roomsDone.indexOf(d.room) < 0) { T.roomsDone.push(d.room); T.lastProgressAt = t; }
          var next = null, i = rooms.indexOf(d.room);
          for (var j = (i < 0 ? 0 : i + 1); j < rooms.length; j++) if (T.roomsDone.indexOf(rooms[j]) < 0) { next = rooms[j]; break; }
          T.room = next;
          break;
        }
        case 'lock': T.lock = { opened: !!d.opened }; break;
        // Wedstrijd: start and end check and the closing 1 to 5 ratings never count for points and the teacher view does not show
        // them, so the relay does not keep them (data minimisation, compliancetoets fase 4a; Keuze, omkeerbaar). The ack still goes out.
        case 'check':
          if (isWedstrijd(C)) return false;
          if (d.phase === 'start') T.pre = { score: d.score, max: d.max }; else T.post = { score: d.score, max: d.max }; break;
        case 'end':
          if (!T.finished) { T.finishedAt = t; T.lastProgressAt = t; }
          T.finished = true; T.room = null; T.sec = typeof d.sec === 'number' ? d.sec : T.sec; break;
        case 'pupil_feedback': if (isWedstrijd(C)) return false; T.fun = d.fun; T.learned = d.learned; break;
        default: return false; // teacher_start: no team state
      }
      return true;
    }

    function isWedstrijd(C) { return C.cls.mode === 'wedstrijd'; }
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

    function renamesLeft(T) { return Math.max(0, P.MAX_NAME_SWITCHES - (T.renames || 0)); }
    // {t:'name', i}: switch to another free name from P.TEAM_NAMES. Wedstrijd classes in the lobby only; an index, never text.
    // At most P.MAX_NAME_SWITCHES switches per team (each one is a stored change); the reply says how many are left.
    function nameFrame(conn, c, C, T, m) {
      var code = C.cls.code, i = m.i;
      var bad = [out(conn, code, { t: 'error', code: 'name' })];
      if (!isWedstrijd(C) || C.cls.state !== 'lobby' || P.teamName(i) === null) return bad;
      if (T.name === i) return [out(conn, code, { t: 'name', i: i, label: T.label, left: renamesLeft(T) })];
      if (takenNames(C).indexOf(i) >= 0 || renamesLeft(T) <= 0) return bad;
      setName(T, i); T.renames = (T.renames || 0) + 1; C.rev++;
      return [out(conn, code, { t: 'name', i: i, label: T.label, left: renamesLeft(T) }), teamMsg(C, T.team), out('pupils', code, { t: 'names', taken: takenNames(C) })];
    }

    function pupilFrame(conn, c, C, m) {
      var res = [], t = now(), code = C.cls.code;
      if (m.t === 'ping') return [out(conn, code, { t: 'pong', now: t })];
      if (m.t === 'hello') {
        if (C.cls.state === 'ended') return [out(conn, code, { t: 'error', code: 'ended' })];
        var T = C.teams[c.team], isNew = false;
        if (!T) {
          if (C.order.length >= P.MAX_TEAMS) return [out(conn, code, { t: 'error', code: 'full' })];
          T = C.teams[c.team] = newTeam(c.team, ++C.counter, t); C.order.push(c.team); C.seqs[c.team] = { h: 0, s: [] };
          if (isWedstrijd(C)) { var free = firstFreeName(C); if (free != null) setName(T, free); }
          C.rev++; isNew = true;
        }
        c.hello = true; T.online = true; T.lastSeen = t;
        var w = { t: 'welcome', team: T.team, n: T.n, label: T.label, colour: T.colour, lesson: C.cls.lesson, mode: C.cls.mode || 'les', minutes: C.cls.minutes, research: !!C.cls.research, timer: clone(C.cls.timer), state: C.cls.state, now: t };
        if (isWedstrijd(C)) { w.name = T.name; w.taken = takenNames(C); w.left = renamesLeft(T); w.sc = { qs: clone(T.qs || {}), roomsDone: clone(T.roomsDone || []), finished: T.finished === true, finishedAt: T.finishedAt, lastProgressAt: T.lastProgressAt }; }
        res.push(out(conn, code, w));
        res.push(teamMsg(C, c.team));
        if (isNew && isWedstrijd(C) && C.cls.state === 'lobby') res.push(out('pupils', code, { t: 'names', taken: takenNames(C) }));
        return res;
      }
      if (!c.hello) return [];
      var T2 = C.teams[c.team];
      if (!T2) return [];
      T2.lastSeen = t;
      if (m.t === 'name') return nameFrame(conn, c, C, T2, m);
      if (m.t === 'events') {
        var seq = m.seq;
        if (typeof seq !== 'number' || Math.floor(seq) !== seq || seq < 1 || seq > 1e15) return [out(conn, code, { t: 'error', code: 'bad-frame' })];
        var seen = C.seqs[c.team] = seqState(C.seqs[c.team]);
        if (seqSeen(seen, seq)) return [out(conn, code, { t: 'ack', seq: seq })];
        seqAdd(seen, seq); C.rev++; // the dedup state is part of the stored class, so a new seq always changes it
        var batch = Array.isArray(m.batch) ? m.batch.slice(0, P.MAX_BATCH) : [];
        var product = 'escape18-' + C.cls.lesson, changed = false;
        for (var i = 0; i < batch.length; i++) {
          var ev = P.cleanEvent(batch[i]);
          if (!ev || ev.product !== product) continue;
          if (ev['class'] !== 'GEEN' && ev['class'] !== code) continue; // stale queue from another class
          if (applyEvent(C, T2, ev, t)) changed = true;
        }
        res.push(out(conn, code, { t: 'ack', seq: seq }));
        if (changed) res.push(teamMsg(C, c.team));
        return res;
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
        return [out(conn, code, { t: 'snapshot', cls: clone(C.cls), teams: C.order.map(function (id) { return clone(C.teams[id]); }), now: t })];
      }
      if (!c.hello) return [];
      if (m.t === 'timer') {
        // No timer changes once the lesson has ended.
        if (C.cls.state === 'ended' || P.TIMER_ACTIONS.indexOf(m.action) < 0 || !setTimer(C, m)) return [];
        C.rev++;
        return [out('all', code, { t: 'timer', timer: clone(C.cls.timer), now: t })];
      }
      if (m.t === 'state') {
        if (P.STATES.indexOf(m.state) < 0 || C.cls.state === 'ended' || m.state === C.cls.state) return [];
        C.cls.state = m.state; C.rev++;
        var res = [];
        if (m.state === 'ended') {
          C.endedAt = t;
          if (C.cls.timer.running) { C.cls.timer = { running: false, endsAt: null, leftMs: Math.max(0, C.cls.timer.endsAt - t) }; res.push(out('all', code, { t: 'timer', timer: clone(C.cls.timer), now: t })); }
        }
        res.unshift(out('all', code, { t: 'state', state: m.state }));
        return res;
      }
      if (m.t === 'lesson') {
        if (C.cls.state !== 'lobby' || !P.SLUG_RE.test(String(m.slug || '')) || !known(String(m.slug))) return [];
        if (isWedstrijd(C) && !wedstrijdOk(String(m.slug))) return []; // a wedstrijd class only switches to another wedstrijd lesson
        C.cls.lesson = m.slug; C.rev++;
        if (m.minutes !== undefined) {
          C.cls.minutes = clampMin(m.minutes);
          if (!C.cls.timer.running) C.cls.timer = { running: false, endsAt: null, leftMs: C.cls.minutes * 60000 };
        }
        return [out('all', code, { t: 'lesson', slug: C.cls.lesson, minutes: C.cls.minutes })];
      }
      return [];
    }

    function receive(conn, frame) {
      var c = conns[conn];
      if (!c) return [];
      var C = classes[c.code];
      if (!C) return [];
      var p = P.parseFrame(frame);
      if (!p.ok) return [out(conn, c.code, { t: 'error', code: 'bad-frame' })];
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
        var gone = t >= C.cls.expiresAt || (C.endedAt != null && t - C.endedAt >= P.ENDED_TTL_MS);
        if (!gone) return;
        var o = out('all', code, { t: 'error', code: C.cls.state === 'ended' ? 'ended' : 'no-class' });
        o.close = true;
        if (conns && Object.keys(conns).some(function (k) { return conns[k].code === code; })) res.push(o);
        resolveDelete(code);
      });
      return res;
    }
    var pendingClose = {};
    function resolveDelete(code) {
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

    // Persistence for a Durable Object or a reloading local host: plain JSON, conns are not kept.
    function dump() { return clone({ v: 1, classes: classes }); }
    // Partial dumps for hosts that persist per frame (relay/room.js): class level fields, and one team with its seq dedup list.
    function dumpMeta(code) {
      var C = classes[P.normCode(code)];
      return C ? clone({ cls: C.cls, key: C.key, order: C.order, endedAt: C.endedAt, counter: C.counter }) : null;
    }
    function dumpTeam(code, id) {
      var C = classes[P.normCode(code)];
      return C && C.teams[id] ? clone({ team: C.teams[id], seqs: seqState(C.seqs[id]) }) : null;
    }
    function load(obj) {
      if (!obj || obj.v !== 1 || !obj.classes) return false;
      classes = clone(obj.classes);
      Object.keys(classes).forEach(function (code) {
        var C = classes[code];
        if (!C.cls.mode) C.cls.mode = 'les';
        if (typeof C.rev !== 'number') C.rev = 1;
        if (!C.seqs) C.seqs = {};
        C.order.forEach(function (id) { fixTeam(C.teams[id]).online = false; C.seqs[id] = seqState(C.seqs[id]); });
      });
      return true;
    }
    // Revision of a class: goes up on every change that must be stored (new team, accepted seq, name, timer, state, lesson).
    // Online flags and lastSeen do not count. Hosts that persist lazily (relay/room.js) compare it with what they stored.
    function rev(code) { var C = classes[P.normCode(code)]; return C ? C.rev : 0; }

    return {
      createClass: createClass, connect: connect, receive: receive, disconnect: disconnect, sweep: sweep, exportClass: exportClass,
      conns: conns_, classOf: function (conn) { return conns[conn] ? conns[conn].code : null; },
      roleOf: function (conn) { return conns[conn] ? conns[conn].role : null; },
      hasClass: function (code) { return !!classes[P.normCode(code)]; }, dump: dump, dumpMeta: dumpMeta, dumpTeam: dumpTeam, load: load, rev: rev
    };
  }

  // rooms option from a catalog object: (slug) => [roomIds]
  function roomsFromCatalog(cat) {
    var map = {};
    ((cat && cat.lessons) || []).forEach(function (l) { map[l.slug] = (l.rooms || []).map(function (r) { return r.id; }); });
    return function (slug) { return map[slug] || []; };
  }

  // wedstrijd option from a catalog object: (slug) => true only for lessons with wedstrijd: true
  function wedstrijdFromCatalog(cat) {
    var ok = {};
    ((cat && cat.lessons) || []).forEach(function (l) { if (l && l.wedstrijd === true) ok[l.slug] = true; });
    return function (slug) { return ok[slug] === true; };
  }

  return { create: create, roomsFromCatalog: roomsFromCatalog, wedstrijdFromCatalog: wedstrijdFromCatalog };
});
