/* Unit tests for core/relay-core.js (pure state machine), with a fake clock and the real catalog. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { ev, LESSON, begin } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));

function setup() {
  const clock = { t: 1_800_000_000_000 };
  const known = new Set(catalog.lessons.map((l) => l.slug));
  const core = RC.create({ now: () => clock.t, rooms: RC.roomsFromCatalog(catalog), known: (s) => known.has(s), wedstrijd: RC.wedstrijdFromCatalog(catalog) });
  return { core, clock };
}
// Send a frame and return the outputs, with `to` resolved to conn ids.
function rx(core, conn, msg) { return core.receive(conn, typeof msg === 'string' ? msg : JSON.stringify(msg)); }
function msgsTo(core, outs, conn) { return outs.filter((o) => core.conns(o.code, o.to).includes(conn)).map((o) => o.msg); }

function classWithTeacher() {
  const s = setup();
  const c = s.core.createClass({ lesson: LESSON, minutes: 20 });
  const t = s.core.connect(c.code, { role: 'teacher', key: c.key });
  rx(s.core, t.conn, { t: 'hello', v: 1 });
  return Object.assign(s, { c, tconn: t.conn });
}
function join(core, code, team) {
  const r = core.connect(code, { role: 'pupil', team });
  assert.ok(r.ok, r.err);
  return { conn: r.conn, outs: rx(core, r.conn, { t: 'hello', team, v: 1 }) };
}

test('createClass: valid code, key and expiry; unknown lesson refused; minutes clamped', () => {
  const { core, clock } = setup();
  const c = core.createClass({ lesson: LESSON, minutes: 25 });
  assert.ok(P.isClassCode(c.code));
  assert.match(c.key, P.KEY_RE);
  assert.equal(c.expiresAt, clock.t + P.HARD_TTL_MS);
  assert.throws(() => core.createClass({ lesson: 'bestaat-niet' }), /les/);
  assert.throws(() => core.createClass({ lesson: '../etc' }), /les/);
  assert.equal(core.exportClass(core.createClass({ lesson: LESSON, minutes: 999 }).code).cls.minutes, 30);
  assert.equal(core.exportClass(c.code).cls.minutes, 25);
  assert.equal(core.exportClass(c.code).cls.state, 'lobby');
});

test('createClass with a fixed code (Durable Object hook): used as given, invalid or taken codes refused', () => {
  const { core } = setup();
  const c = core.createClass({ lesson: LESSON, code: 'abcde-fg' });
  assert.equal(c.code, 'ABCDEFG');
  assert.throws(() => core.createClass({ lesson: LESSON, code: 'ABCDEFG' }), /code/);
  assert.throws(() => core.createClass({ lesson: LESSON, code: 'A2345BC' }), /code/); // 4 digits in the lesson part = engine no-log code
  assert.throws(() => core.createClass({ lesson: LESSON, code: 'ABCDE' }), /code/, 'the old 5 character format');
  assert.throws(() => core.createClass({ lesson: LESSON, code: 'ABCDELG' }), /code/, 'no L in a class code');
});

test('connect: no-class, wrong key, bad team id, bad role', () => {
  const { core } = setup();
  const c = core.createClass({ lesson: LESSON });
  assert.equal(core.connect('ZZZZZ', { role: 'pupil', team: 'TeamAAAA01' }).err, 'no-class');
  assert.equal(core.connect(c.code, { role: 'teacher', key: 'x'.repeat(24) }).err, 'key');
  assert.equal(core.connect(c.code, { role: 'teacher' }).err, 'key');
  assert.equal(core.connect(c.code, { role: 'pupil', team: 'short' }).err, 'team');
  assert.equal(core.connect(c.code, { role: 'admin' }).err, 'role');
  assert.ok(core.connect(c.code.toLowerCase(), { role: 'teacher', key: c.key }).ok, 'code is normalised');
});

test('teacher hello gets a snapshot; pupil hello gets welcome and the teacher a team message', () => {
  const { core, c, tconn } = classWithTeacher();
  const t2 = core.connect(c.code, { role: 'teacher', key: c.key }).conn;
  const snap = msgsTo(core, rx(core, t2, { t: 'hello' }), t2)[0];
  assert.equal(snap.t, 'snapshot');
  assert.equal(snap.cls.code, c.code);
  assert.deepEqual(snap.teams, []);

  const { conn, outs } = join(core, c.code, 'TeamAAAA01');
  const w = msgsTo(core, outs, conn)[0];
  assert.equal(w.t, 'welcome');
  assert.equal(w.n, 1);
  assert.equal(w.label, P.TEAM_NAMES[0], 'every class is a wedstrijd (F6): a name from the list');
  assert.equal(w.mode, 'wedstrijd');
  assert.equal(w.lesson, LESSON);
  const tm = msgsTo(core, outs, tconn);
  assert.equal(tm.length, 1);
  assert.equal(tm[0].t, 'team');
  assert.equal(tm[0].team.online, true);
  assert.equal(msgsTo(core, outs, conn).some((m) => m.t === 'team'), false, 'pupils never see team messages');
});

test('frames before hello are ignored; bad JSON gives bad-frame', () => {
  const { core, c } = classWithTeacher();
  const p = core.connect(c.code, { role: 'pupil', team: 'TeamAAAA01' }).conn;
  assert.deepEqual(rx(core, p, { t: 'events', seq: 1, batch: [] }), []);
  assert.equal(rx(core, p, '{oops')[0].msg.code, 'bad-frame');
  assert.equal(rx(core, p, '[]')[0].msg.code, 'bad-frame');
  assert.equal(rx(core, p, 'x'.repeat(P.MAX_FRAME + 1))[0].msg.code, 'bad-frame');
});

test('events: applied to team state, acked; duplicate seq acked without double count', () => {
  const { core, c, tconn } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  begin(core, c);
  const batch = [
    ev('start', {}, c.code),
    ev('answer', { room: 'erin-eruit', q: 'vast', first: true, tries: 1 }, c.code),
    ev('answer', { room: 'erin-eruit', q: 'totaalvast', first: false, tries: 3, hint: true }, c.code),
    ev('room', { room: 'erin-eruit', sec: 120 }, c.code),
    ev('check', { phase: 'start', score: 3, max: 4 }, c.code) // F6: dropped by the whitelist, never kept
  ];
  let outs = rx(core, conn, { t: 'events', seq: 7, batch });
  assert.deepEqual(msgsTo(core, outs, conn), [{ t: 'ack', seq: 7 }, { t: 'doel', open: 1, goal: 2 }], 'a room opened: the class goal goes to every pupil');
  const team = msgsTo(core, outs, tconn)[0].team;
  assert.deepEqual(team.roomsDone, ['erin-eruit']);
  assert.equal(team.room, 'maandplan');
  assert.deepEqual(team.answers, { n: 2, firstRight: 1, firstHint: 0, hints: 1, tries: 4 });
  assert.deepEqual(team.qs, { 'erin-eruit/vast': 2, 'erin-eruit/totaalvast': 0 }, 'score memory: the points of the first answer per question in units of 15 (SP1)');
  assert.deepEqual(team.perRoom['erin-eruit'], { n: 2, firstRight: 1, hints: 1 });
  assert.equal('pre' in team || 'post' in team, false, 'no check scores (F6)');

  outs = rx(core, conn, { t: 'events', seq: 7, batch });
  assert.deepEqual(outs.map((o) => o.msg), [{ t: 'ack', seq: 7 }]);
  assert.equal(core.exportClass(c.code).teams[0].answers.n, 2);

  assert.equal(rx(core, conn, { t: 'events', seq: 1.5, batch })[0].msg.code, 'bad-frame');
  assert.equal(rx(core, conn, { t: 'events', batch })[0].msg.code, 'bad-frame');
});

test('events: other class, other lesson and invalid events are dropped; end finishes the team', () => {
  const { core, c } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  begin(core, c);
  rx(core, conn, { t: 'events', seq: 1, batch: [ev('room', { room: 'erin-eruit' }, 'ZZZZZ'), ev('room', { room: 'erin-eruit' }, c.code, 'verzekerd'), ev('answer', { room: 'erin-eruit' }, c.code), { type: 'evil' }] });
  assert.deepEqual(core.exportClass(c.code).teams[0].roomsDone, []);
  assert.equal(core.exportClass(c.code).teams[0].answers.n, 0);
  rx(core, conn, { t: 'events', seq: 2, batch: [ev('room', { room: 'maandplan' }, 'GEEN'), ev('end', { sec: 1500 }, c.code), ev('pupil_feedback', { fun: 4, learned: 5 }, c.code)] });
  const T = core.exportClass(c.code).teams[0];
  assert.deepEqual(T.roomsDone, ['maandplan']);
  assert.equal(T.finished, true);
  assert.equal(T.room, null);
  assert.equal(T.sec, 1500);
  assert.equal('fun' in T || 'learned' in T, false, 'no 1 to 5 ratings (F6)');
});

test('timer: start, pause, add, resume broadcast to all; refused after the end', () => {
  const { core, c, tconn, clock } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  let outs = rx(core, tconn, { t: 'timer', action: 'start' });
  assert.equal(outs[0].to, 'all');
  assert.deepEqual(msgsTo(core, outs, conn)[0].timer, { running: true, endsAt: clock.t + 20 * 60000, leftMs: 20 * 60000 });
  assert.deepEqual(rx(core, tconn, { t: 'timer', action: 'start' }), [], 'already running');
  clock.t += 60000;
  outs = rx(core, tconn, { t: 'timer', action: 'pause' });
  assert.deepEqual(outs[0].msg.timer, { running: false, endsAt: null, leftMs: 19 * 60000 });
  outs = rx(core, tconn, { t: 'timer', action: 'add', sec: 120 });
  assert.equal(outs[0].msg.timer.leftMs, 21 * 60000);
  assert.deepEqual(rx(core, tconn, { t: 'timer', action: 'add', sec: 99999 }), []);
  outs = rx(core, tconn, { t: 'timer', action: 'resume' });
  assert.equal(outs[0].msg.timer.endsAt, clock.t + 21 * 60000);
  assert.deepEqual(rx(core, conn, { t: 'timer', action: 'pause' }).map((o) => o.msg), [{ t: 'error', code: 'docent' }], 'pupils cannot change the timer (DO16)');
  rx(core, tconn, { t: 'state', state: 'ended' });
  assert.deepEqual(rx(core, tconn, { t: 'timer', action: 'start' }), []);
});

test('state: lobby -> running -> ended; ending stops the timer; ended class refuses new hellos', () => {
  const { core, c, tconn, clock } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  assert.deepEqual(rx(core, tconn, { t: 'state', state: 'lobby' }), [], 'no-op');
  assert.deepEqual(rx(core, tconn, { t: 'state', state: 'bogus' }), []);
  assert.equal(rx(core, tconn, { t: 'state', state: 'running' })[0].msg.state, 'running');
  rx(core, tconn, { t: 'timer', action: 'start' });
  clock.t += 5 * 60000;
  const outs = rx(core, tconn, { t: 'state', state: 'ended' });
  assert.deepEqual(outs.map((o) => o.msg.t), ['state', 'timer', 'eindstand']);
  assert.deepEqual(outs[1].msg.timer, { running: false, endsAt: null, leftMs: 15 * 60000 });
  assert.deepEqual(rx(core, tconn, { t: 'state', state: 'running' }), [], 'ended is final');
  const late = core.connect(c.code, { role: 'pupil', team: 'TeamBBBB02' }).conn;
  assert.deepEqual(rx(core, late, { t: 'hello' }).map((o) => o.msg), [{ t: 'error', code: 'ended' }]);
  // Already greeted pupils may still deliver their last events.
  assert.equal(rx(core, conn, { t: 'events', seq: 1, batch: [ev('end', {}, c.code)] })[0].msg.t, 'ack');
});

test('lesson change only in the lobby, only to a known wedstrijd lesson', () => {
  const { core, c, tconn } = classWithTeacher();
  assert.deepEqual(rx(core, tconn, { t: 'lesson', slug: 'bestaat-niet' }), []);
  assert.deepEqual(rx(core, tconn, { t: 'lesson', slug: 'verzekerd', minutes: 40 }), [], 'no wedstrijd flag: refused (F6)');
  const outs = rx(core, tconn, { t: 'lesson', slug: LESSON, minutes: 40 });
  assert.deepEqual(outs[0].msg, { t: 'lesson', slug: LESSON, minutes: 40 });
  assert.equal(core.exportClass(c.code).cls.timer.leftMs, 40 * 60000);
  rx(core, tconn, { t: 'state', state: 'running' });
  assert.deepEqual(rx(core, tconn, { t: 'lesson', slug: LESSON }), []);
});

test('full class: the 21st team is refused (VE3), a known team may always reconnect', () => {
  const { core, c } = classWithTeacher();
  for (let i = 0; i < P.MAX_TEAMS; i++) join(core, c.code, 'Team' + String(i).padStart(6, '0'));
  const extra = core.connect(c.code, { role: 'pupil', team: 'TeamXXXXXX' }).conn;
  assert.deepEqual(rx(core, extra, { t: 'hello' }).map((o) => o.msg), [{ t: 'error', code: 'full' }]);
  const again = join(core, c.code, 'Team000005');
  assert.equal(msgsTo(core, again.outs, again.conn)[0].n, 6);
});

test('disconnect: team goes offline only when its last socket leaves', () => {
  const { core, c, tconn } = classWithTeacher();
  const a = join(core, c.code, 'TeamAAAA01');
  const b = join(core, c.code, 'TeamAAAA01'); // same team on a second device
  assert.equal(msgsTo(core, b.outs, b.conn)[0].n, 1);
  assert.deepEqual(core.disconnect(a.conn), []);
  const outs = core.disconnect(b.conn);
  assert.equal(msgsTo(core, outs, tconn)[0].team.online, false);
  assert.deepEqual(core.disconnect(b.conn), [], 'twice is harmless');
});

test('sweep: ended class goes 10 minutes after the end, any class after 12 hours; sockets get a closing error', () => {
  const { core, c, tconn, clock } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  const other = core.createClass({ lesson: LESSON });
  rx(core, tconn, { t: 'state', state: 'ended' });
  clock.t += P.ENDED_TTL_MS - 1;
  assert.deepEqual(core.sweep(), []);
  clock.t += 1;
  const outs = core.sweep();
  assert.equal(outs.length, 1);
  assert.equal(outs[0].close, true);
  assert.deepEqual(outs[0].msg, { t: 'error', code: 'gone' });
  assert.deepEqual(core.conns(outs[0].code, outs[0].to).sort(), [tconn, conn].sort());
  assert.equal(core.hasClass(c.code), false);
  assert.equal(core.hasClass(other.code), true);
  clock.t = other.expiresAt;
  assert.deepEqual(core.sweep(), [], 'no sockets, nothing to send');
  assert.equal(core.hasClass(other.code), false);
});

test('dump/load: state survives, teams come back offline, the key still works', () => {
  const { core, c, clock } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  begin(core, c);
  rx(core, conn, { t: 'events', seq: 3, batch: [ev('room', { room: 'erin-eruit' }, c.code)] });
  const saved = JSON.parse(JSON.stringify(core.dump()));
  const core2 = RC.create({ now: () => clock.t, rooms: RC.roomsFromCatalog(catalog), wedstrijd: RC.wedstrijdFromCatalog(catalog) });
  assert.equal(core2.load({ v: 2 }), false);
  assert.equal(core2.load(saved), true);
  const T = core2.exportClass(c.code).teams[0];
  assert.equal(T.online, false);
  assert.deepEqual(T.roomsDone, ['erin-eruit']);
  assert.ok(core2.connect(c.code, { role: 'teacher', key: c.key }).ok);
  const p = join(core2, c.code, 'TeamAAAA01');
  assert.equal(rx(core2, p.conn, { t: 'events', seq: 3, batch: [ev('room', { room: 'maandplan' }, c.code)] }).length, 1, 'seq 3 remembered: ack only');
});

test('connect with resume (hibernation hook): greeted without a new welcome; unknown team not resumed', () => {
  const { core, c } = classWithTeacher();
  join(core, c.code, 'TeamAAAA01');
  begin(core, c);
  const core2 = RC.create({ rooms: RC.roomsFromCatalog(catalog), wedstrijd: RC.wedstrijdFromCatalog(catalog) });
  core2.load(core.dump());
  const t = core2.connect(c.code, { role: 'teacher', key: c.key, resume: true });
  assert.equal(t.resumed, true);
  const p = core2.connect(c.code, { role: 'pupil', team: 'TeamAAAA01', resume: true });
  assert.equal(p.resumed, true);
  assert.equal(core2.exportClass(c.code).teams[0].online, true);
  const outs = rx(core2, p.conn, { t: 'events', seq: 1, batch: [ev('room', { room: 'erin-eruit' }, c.code)] });
  assert.deepEqual(outs.map((o) => o.msg.t), ['ack', 'team', 'doel']);
  assert.deepEqual(core2.conns(c.code, 'teacher'), [t.conn]);
  const u = core2.connect(c.code, { role: 'pupil', team: 'TeamNEW001', resume: true });
  assert.equal(u.ok, true);
  assert.equal(u.resumed, false);
  assert.deepEqual(rx(core2, u.conn, { t: 'events', seq: 1, batch: [] }), [], 'not greeted');
  assert.equal(core.connect(c.code, { role: 'teacher', key: c.key }).resumed, false, 'without resume nothing changes');
});

test('ping: pong with server time, for teacher and pupil', () => {
  const { core, c, tconn, clock } = classWithTeacher();
  const { conn } = join(core, c.code, 'TeamAAAA01');
  assert.deepEqual(rx(core, conn, { t: 'ping' })[0].msg, { t: 'pong', now: clock.t });
  assert.deepEqual(rx(core, tconn, { t: 'ping' })[0].msg, { t: 'pong', now: clock.t });
});
