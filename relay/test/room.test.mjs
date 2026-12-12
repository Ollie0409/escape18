/* Durable Object logic (room.js) with a fake ctx: one stored row per class, flushed lazily with acks held until the flush,
   waking from hibernation (a new Room on the same storage and sockets), and the cleanup alarm. workerd does not really hibernate
   in tests, so this is where the wake-up path is checked. Fake clock and timers come from classsim.mjs. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import P from '../../live/core/protocol.js';
import { Room, readState, MAX_SOCKETS, FLUSH_MS } from '../src/room.js';
import { ev, LESSON } from './helpers.mjs';
import { CAT, FakeWs, fakeCtx, fakeTime } from './classsim.mjs';

function setup() {
  const time = fakeTime();
  const ctx = fakeCtx();
  const g = time.group();
  const opts = { now: () => time.clock.t, teamIntervalMs: 0, setTimer: g.setTimer, clearTimer: g.clearTimer };
  return { clock: time.clock, time, ctx, opts, timers: g, room: new Room(ctx, CAT, opts) };
}
async function open(room, p) {
  const ws = new FakeWs();
  const err = room.accept(ws, p);
  if (err) return { ws, err };
  await room.message(ws, JSON.stringify(p.role === 'pupil' ? { t: 'hello', team: p.team } : { t: 'hello' }));
  return { ws, err: null };
}
const frame = (seq, batch) => JSON.stringify({ t: 'events', seq, batch });
const acks = (ws) => ws.sent.filter((m) => m.t === 'ack').map((m) => m.seq);

test('createClass: persisted at once, alarm at the hard TTL, a second create is refused', async () => {
  const { ctx, room, clock } = setup();
  const r = await room.createClass({ code: 'ABCDE', lesson: LESSON, minutes: 20 });
  assert.equal(r.code, 'ABCDE');
  assert.match(r.key, P.KEY_RE);
  assert.equal(ctx.storage.sql.writes, 1);
  assert.equal(ctx.alarm, clock.t + P.HARD_TTL_MS + 1000);
  assert.deepEqual(await room.createClass({ code: 'ABCDE', lesson: LESSON }), { err: 'taken' });
  const fresh = new Room(fakeCtx(), CAT);
  assert.deepEqual(await fresh.createClass({ code: 'ABCDE', lesson: 'bestaat-niet' }), { err: 'les' });
});

test('a fresh object (unknown code) writes nothing and refuses sockets with no-class', () => {
  const ctx = fakeCtx();
  const room = new Room(ctx, CAT);
  assert.equal(room.accept(new FakeWs(), { code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01' }), 'no-class');
  assert.equal(ctx.storage.sql.table, null);
  assert.equal(ctx.alarm, null);
});

test('one row per class, at most every FLUSH_MS; acks wait for the flush; pings, hellos and duplicates write nothing', async () => {
  const { ctx, room, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const sql = ctx.storage.sql;
  assert.deepEqual(sql.keys, ['class']);
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  assert.ok(t.ws.take('snapshot'));
  assert.equal(sql.writes, 1, 'teacher hello changes nothing');

  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  assert.equal(p.ws.take('welcome').n, 1, 'welcome at once');
  assert.equal(t.ws.take('team').team.team, 'TeamAAAA01', 'teacher update at once');
  assert.equal(sql.writes, 1, 'the new team waits for the next flush');

  await room.message(p.ws, frame(1, [ev('answer', { room: 'brief', q: 'actie', first: true }, c.code)]));
  assert.equal(t.ws.take('team').team.answers.n, 1, 'the teacher sees the answer at once');
  assert.deepEqual(acks(p.ws), [], 'no ack before the flush');
  await room.message(p.ws, frame(2, [ev('answer', { room: 'brief', q: 'datum', first: false, tries: 2 }, c.code)]));
  await room.message(p.ws, frame(2, [ev('answer', { room: 'brief', q: 'datum', first: false, tries: 2 }, c.code)])); // resent before the flush
  await time.advance(clock.t + FLUSH_MS - 1);
  assert.equal(sql.writes, 1);
  await time.advance(clock.t + 1);
  assert.equal(sql.writes, 2, 'one row for everything since the last flush');
  assert.deepEqual(acks(p.ws), [1, 2, 2], 'acks released by the flush');
  assert.equal(readState(sql).classes.ABCDE.teams.TeamAAAA01.answers.n, 2, 'the duplicate was not counted');
  assert.deepEqual(readState(sql).classes.ABCDE.seqs.TeamAAAA01, { h: 2, s: [] }, 'seq dedup is stored with the counts, compact');

  p.ws.sent.length = 0;
  await room.message(p.ws, frame(2, [ev('answer', { room: 'brief', q: 'datum', first: false }, c.code)]));
  assert.deepEqual(acks(p.ws), [2], 'a duplicate of a stored seq is acked at once');
  await room.message(p.ws, JSON.stringify({ t: 'ping' }));
  await room.message(t.ws, JSON.stringify({ t: 'ping' }));
  await room.message(p.ws, 'not json');
  await room.message(p.ws, frame(-1, []));
  room.closed(p.ws);
  await time.advance(clock.t + 5 * FLUSH_MS);
  assert.equal(sql.writes, 2, 'pings, rejected frames, duplicates and closes never write');
  assert.equal(time.pending(), 0, 'no timer left: the object can hibernate');
});

test('state and timer changes are stored at once, before the reply leaves', async () => {
  const { ctx, room } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await room.message(p.ws, frame(1, [ev('room', { room: 'brief' }, c.code)]));
  const sql = ctx.storage.sql;
  assert.equal(sql.writes, 1);
  let seenRows = -1;
  t.ws.send = function (text) { const m = JSON.parse(text); if (m.t === 'state') seenRows = sql.writes; this.sent.push(m); };
  await room.message(t.ws, JSON.stringify({ t: 'state', state: 'running' }));
  assert.equal(seenRows, 2, 'the state row was written before the state message went out');
  assert.deepEqual(acks(p.ws), [1], 'the same flush released the pending ack');
  await room.message(t.ws, JSON.stringify({ t: 'timer', action: 'start' }));
  await room.message(t.ws, JSON.stringify({ t: 'timer', action: 'pause' }));
  assert.equal(sql.writes, 4);
  assert.equal(readState(sql).classes.ABCDE.cls.timer.running, false);
});

test('eviction before the flush: no ack was sent, so the client resends after reconnecting and it counts exactly once', async () => {
  const { ctx, room, opts, time, clock, timers } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const p0 = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await time.advance(clock.t + FLUSH_MS); // the team is stored
  const batch7 = [ev('answer', { room: 'brief', q: 'actie', first: true }, c.code), ev('answer', { room: 'brief', q: 'datum', first: false, tries: 2 }, c.code)];
  const batch8 = [ev('room', { room: 'brief' }, c.code)];
  await time.advance(clock.t + FLUSH_MS);
  await room.message(p0.ws, frame(7, batch7)); // flushed at once (quiet period over), acked
  assert.deepEqual(acks(p0.ws), [7]);
  await room.message(p0.ws, frame(8, batch8)); // inside the window: waits
  assert.deepEqual(acks(p0.ws), [7]);
  // Evicted now (runtime reset): memory and timers are gone, the socket is dropped.
  timers.drop(); // the old instance's flush timer dies with it
  const rows = ctx.storage.sql.writes;
  p0.ws.close(1012, 'reset');
  const woke = new Room(ctx, CAT, opts);
  const T0 = woke.core.exportClass('ABCDE').teams[0];
  assert.equal(T0.answers.n, 2, 'the acked frame survived');
  assert.deepEqual(T0.roomsDone, [], 'the unacked frame was lost with the instance');
  // The client reconnects and resends everything unacked (seq 8) plus, as a stress, the acked seq 7 again.
  const p1 = await open(woke, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await woke.message(p1.ws, frame(8, batch8));
  await woke.message(p1.ws, frame(7, batch7));
  await time.advance(clock.t + FLUSH_MS);
  assert.deepEqual(acks(p1.ws).sort(), [7, 8]);
  const T = readState(ctx.storage.sql).classes.ABCDE.teams.TeamAAAA01;
  assert.equal(T.answers.n, 2, 'seq 7 counted once');
  assert.deepEqual(T.roomsDone, ['brief'], 'seq 8 counted once');
  assert.ok(ctx.storage.sql.writes - rows <= 1);
  // and the next seq still counts
  await woke.message(p1.ws, frame(9, [ev('answer', { room: 'loon', q: 'bruto', first: true }, c.code)]));
  await time.advance(clock.t + FLUSH_MS);
  assert.equal(readState(ctx.storage.sql).classes.ABCDE.teams.TeamAAAA01.answers.n, 3);
});

test('eviction before the flush of a new team: its socket is closed on wake-up and the team joins again', async () => {
  const { ctx, room, opts, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  await time.advance(clock.t + 1000);
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' }); // welcome sent, not stored yet
  assert.ok(p.ws.take('welcome'));
  const woke = new Room(ctx, CAT, opts); // sockets kept (as after hibernation), memory lost
  assert.deepEqual(p.ws.closedWith, { code: 4012, reason: 'opnieuw' });
  assert.equal(woke.core.exportClass('ABCDE').teams.length, 0);
});

test('storage: team order, timer, state and names survive an eviction', async () => {
  const { ctx, room, opts, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await open(room, { code: c.code, role: 'pupil', team: 'TeamBBBB02' });
  await room.message(t.ws, JSON.stringify({ t: 'state', state: 'running' }));
  await room.message(t.ws, JSON.stringify({ t: 'timer', action: 'start' }));
  await time.advance(clock.t + FLUSH_MS);
  const woke = new Room(ctx, CAT, opts);
  const ex = woke.core.exportClass('ABCDE');
  assert.deepEqual(ex.teams.map((x) => x.team), ['TeamAAAA01', 'TeamBBBB02']);
  assert.equal(ex.cls.state, 'running');
  assert.equal(ex.cls.mode, 'les');
  assert.equal(ex.cls.timer.running, true);
});

test('socket cap per class object', async () => {
  const { room } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  let last = null;
  for (let i = 0; i < MAX_SOCKETS + 1; i++) last = room.accept(new FakeWs(), { code: c.code, role: 'pupil', team: 'Team' + String(i).padStart(6, '0') });
  assert.equal(last, 'full');
});

test('wake from hibernation: state and sockets come back, no second welcome, events keep flowing', async () => {
  const { ctx, room, opts, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await room.message(p.ws, JSON.stringify({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, c.code)] }));
  await time.advance(clock.t + FLUSH_MS); // hibernation only happens once the flush timer is done
  t.ws.sent.length = 0; p.ws.sent.length = 0;

  const woke = new Room(ctx, CAT, opts); // what the runtime does after hibernation: a new instance, same storage and sockets
  assert.equal(woke.code, 'ABCDE');
  assert.equal(woke.socks.size, 2);
  assert.deepEqual(p.ws.sent, [], 'nothing sent on wake-up');
  assert.equal(woke.core.exportClass('ABCDE').teams[0].online, true);

  await woke.message(p.ws, JSON.stringify({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, c.code)] }));
  assert.deepEqual(p.ws.sent, [{ t: 'ack', seq: 1 }], 'seq 1 remembered across the wake-up');
  await woke.message(p.ws, JSON.stringify({ t: 'events', seq: 2, batch: [ev('room', { room: 'loon' }, c.code)] }));
  const up = t.ws.take('team');
  await time.advance(clock.t + FLUSH_MS);
  assert.deepEqual(acks(p.ws), [1, 2]);
  assert.deepEqual(up.team.roomsDone, ['brief', 'loon']);

  await woke.message(t.ws, JSON.stringify({ t: 'timer', action: 'start' }));
  assert.equal(p.ws.take('timer').timer.running, true);
  woke.closed(p.ws);
  assert.equal(t.ws.take('team').team.online, false);
});

test('wake-up with a team missing from storage: that socket is closed so it reconnects', async () => {
  const { ctx, room, opts } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  const woke = new Room(ctx, CAT, opts); // the team only ever lived in memory
  assert.deepEqual(p.ws.closedWith, { code: 4012, reason: 'opnieuw' });
  assert.equal(woke.socks.size, 0);
});

test('end moves the alarm to ended + 10 min; the alarm sweeps, closes sockets and wipes storage', async () => {
  const { ctx, room, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await room.message(t.ws, JSON.stringify({ t: 'state', state: 'ended' }));
  assert.equal(ctx.alarm, clock.t + P.ENDED_TTL_MS + 1000);

  clock.t += 60000; // an early alarm reschedules
  await room.alarm();
  assert.equal(ctx.alarm, clock.t - 60000 + P.ENDED_TTL_MS + 1000);
  assert.equal(p.ws.closedWith, null);

  clock.t += P.ENDED_TTL_MS;
  await room.alarm();
  assert.deepEqual(p.ws.take('error'), { t: 'error', code: 'ended' });
  assert.deepEqual(t.ws.take('error'), { t: 'error', code: 'ended' });
  assert.ok(p.ws.closedWith && t.ws.closedWith);
  assert.equal(ctx.deletedAll, true);
  assert.equal(ctx.alarm, null);
  assert.equal(readState(ctx.storage.sql), null);
  assert.equal(room.code, null);
  // The name can be used again later (a new class with the same code).
  assert.equal((await room.createClass({ code: 'ABCDE', lesson: LESSON })).code, 'ABCDE');
});

test('hard TTL: a class that never ended is removed with no-class', async () => {
  const { ctx, room, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  clock.t = ctx.alarm;
  await room.alarm();
  assert.deepEqual(p.ws.take('error'), { t: 'error', code: 'no-class' });
  assert.equal(ctx.deletedAll, true);
});

test('binary frames get bad-frame; unknown sockets are closed', async () => {
  const { room } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await room.message(p.ws, new ArrayBuffer(3));
  assert.equal(p.ws.take('error').code, 'bad-frame');
  const stray = new FakeWs();
  await room.message(stray, '{"t":"ping"}');
  assert.equal(stray.closedWith.code, 4012);
});

test('review: a lesson change by the teacher in the lobby is stored at once (an eviction must not undo what the class saw)', async () => {
  const { ctx, room } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  const before = ctx.storage.sql.writes;
  await room.message(t.ws, JSON.stringify({ t: 'lesson', slug: 'verzekerd', minutes: 25 }));
  assert.equal(ctx.storage.sql.writes, before + 1);
  assert.equal(readState(ctx.storage.sql).classes.ABCDE.cls.lesson, 'verzekerd');
});
