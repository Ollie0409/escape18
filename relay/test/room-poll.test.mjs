/* Long-polling in the class object (room.js with a fake ctx and fake timers): acks after the store, polls write no rows,
   eviction drops sessions (the client opens a new one), the socket cap counts sessions, the alarm ends sessions. And the
   free-plan cost of a 15-team class that plays entirely over long-polling (numbers in README.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room, readState, MAX_SOCKETS, FLUSH_MS } from '../src/room.js';
import { POLL_HOLD_MS } from '../src/shared.js';
import { ev, LESSON } from './helpers.mjs';
import { CAT, FakeWs, fakeCtx, fakeTime, runClass } from './classsim.mjs';

function setup() {
  const time = fakeTime();
  const ctx = fakeCtx();
  const g = time.group();
  const opts = { now: () => time.clock.t, teamIntervalMs: 0, setTimer: g.setTimer, clearTimer: g.clearTimer };
  return { clock: time.clock, time, ctx, opts, timers: g, room: new Room(ctx, CAT, opts) };
}
const Q = (o) => new URLSearchParams(o);
async function call(room, method, q, body) { const r = await room.poll(method, Q(q), body ? JSON.stringify(body) : ''); return Object.assign({ status: r.status }, JSON.parse(r.body)); }

test('room poll: hello, events acked only after the flush, the duplicate counted once, polls write nothing', async () => {
  const { ctx, room, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const sql = ctx.storage.sql;
  const t = new FakeWs();
  room.accept(t, { code: c.code, role: 'teacher', key: c.key });
  await room.message(t, JSON.stringify({ t: 'hello' }));
  const q = { code: c.code, role: 'pupil', team: 'TeamAAAA01' };
  const open = await call(room, 'POST', q, { frames: [{ t: 'hello', team: q.team, v: 1 }] });
  assert.equal(open.msgs[0].m.t, 'welcome');
  assert.equal(t.take('team').team.online, true);
  const sq = Object.assign({ sid: open.sid }, q);
  let since = open.msgs[0].id;
  // a GET waits; the frame goes in by POST; the ack only comes with the flush
  const waiting = call(room, 'GET', Object.assign({ since }, sq));
  const r1 = await call(room, 'POST', sq, { frames: [{ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, c.code)] }], since });
  assert.deepEqual(r1.msgs, [], 'no ack before the store');
  await call(room, 'POST', sq, { frames: [{ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, c.code)] }], since });
  assert.equal(t.take('team').team.roomsDone.length, 1, 'the teacher sees it at once');
  const before = sql.writes;
  await time.advance(clock.t + FLUSH_MS + 100); // the flush, then the GET's short batch delay
  assert.equal(sql.writes, before + 1);
  const got = await waiting;
  assert.deepEqual(got.msgs.map((x) => [x.m.t, x.m.seq]), [['ack', 1], ['ack', 1]]);
  since = got.msgs[1].id;
  assert.equal(readState(sql).classes.ABCDE.teams.TeamAAAA01.roomsDone.length, 1);
  // many polls and empty POSTs: no row
  const rows = sql.writes;
  for (let i = 0; i < 20; i++) {
    const g = call(room, 'GET', Object.assign({ since }, sq));
    await time.advance(clock.t + POLL_HOLD_MS);
    assert.deepEqual((await g).msgs, []);
    const pong = await call(room, 'POST', sq, { frames: [{ t: 'ping' }], since });
    since = pong.msgs[pong.msgs.length - 1].id;
  }
  assert.equal(sql.writes, rows, 'polls never write');
  // close: offline for the teacher, still no row
  await call(room, 'POST', sq, { close: true });
  assert.equal(t.take('team').team.online, false);
  await time.advance(clock.t + 5 * FLUSH_MS);
  assert.equal(sql.writes, rows);
});

test('room poll: eviction drops the session (sid), the client opens a new one and resends; nothing lost or counted twice', async () => {
  const { ctx, room, opts, time, clock, timers } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const q = { code: c.code, role: 'pupil', team: 'TeamAAAA01' };
  const open = await call(room, 'POST', q, { frames: [{ t: 'hello', team: q.team }] });
  await time.advance(clock.t + FLUSH_MS); // team stored
  const f = { t: 'events', seq: 1, batch: [ev('answer', { room: 'brief', q: 'actie', first: true }, c.code)] };
  await time.advance(clock.t + FLUSH_MS);
  await call(room, 'POST', Object.assign({ sid: open.sid }, q), { frames: [f] }); // flushed at once (quiet period), not confirmed by the client yet
  const f2 = { t: 'events', seq: 2, batch: [ev('room', { room: 'brief' }, c.code)] };
  const r2 = await call(room, 'POST', Object.assign({ sid: open.sid }, q), { frames: [f2] });
  assert.deepEqual(r2.msgs.filter((x) => x.m.t === 'ack').map((x) => x.m.seq), [1], 'seq 1 acked, seq 2 waits for the flush');
  timers.drop();
  const woke = new Room(ctx, CAT, opts);
  assert.deepEqual(await call(woke, 'GET', Object.assign({ sid: open.sid, since: 0 }, q)), { status: 200, error: 'sid' });
  const again = await call(woke, 'POST', q, { frames: [{ t: 'hello', team: q.team }, f2, f] });
  await time.advance(clock.t + FLUSH_MS);
  const g = await call(woke, 'GET', Object.assign({ sid: again.sid, since: 0, hold: 0 }, q));
  assert.deepEqual(g.msgs.filter((x) => x.m.t === 'ack').map((x) => x.m.seq).sort(), [1, 2]);
  const T = readState(ctx.storage.sql).classes.ABCDE.teams.TeamAAAA01;
  assert.equal(T.answers.n, 1);
  assert.deepEqual(T.roomsDone, ['brief']);
});

test('room poll: sessions count toward the socket cap; the alarm ends a waiting GET with the last error', async () => {
  const { room, time, clock } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  for (let i = 0; i < MAX_SOCKETS - 1; i++) assert.equal(room.accept(new FakeWs(), { code: c.code, role: 'pupil', team: 'Team' + String(i).padStart(6, '0') }), null);
  const q = { code: c.code, role: 'pupil', team: 'TeamPOLL01' };
  const open = await call(room, 'POST', q, { frames: [{ t: 'hello', team: q.team }] });
  assert.ok(open.sid);
  assert.equal(room.accept(new FakeWs(), { code: c.code, role: 'pupil', team: 'TeamLAST01' }), 'full');
  assert.deepEqual(await call(room, 'POST', { code: c.code, role: 'pupil', team: 'TeamLAST02' }, {}), { status: 200, error: 'full' });
  const waiting = call(room, 'GET', Object.assign({ sid: open.sid, since: open.msgs[open.msgs.length - 1].id }, q));
  clock.t += 13 * 60 * 60 * 1000; // past the hard TTL
  await room.alarm();
  const end = await waiting;
  assert.equal(end.end, true);
  assert.equal(end.msgs[end.msgs.length - 1].m.code, 'no-class');
  assert.equal(time.pending(), 0, 'no timer left after the alarm');
});

test('free-plan cost: 15 teams and the teacher over long-polling for 45 minutes', async (t) => {
  const r = await runClass({ seed: 7, mode: 'wedstrijd', poll: true });
  const frames = r.pupils.reduce((n, p) => n + p.seq, 0);
  const lessonMin = r.sim.lessonEnd / 60000;
  t.diagnostic(r.sim.requestsAtEnd + ' requests (' + r.sim.gets + ' GETs in total) for ' + frames + ' events frames in ' + lessonMin.toFixed(1) + ' minutes; ' + r.rows + ' rows');
  // every frame stored and acked exactly once, the row budget holds
  assert.ok(r.rows <= 250, r.rows + ' rows');
  for (const T of r.persisted.teams) assert.equal(T.answers.n, r.expected[T.team].answers, T.team);
  for (const p of r.pupils) assert.equal(p.queue.size, 0, p.team + ' has unacked frames');
  // budget for README.md: at most 5000 requests per class (each is one Worker request plus one Durable Object request)
  assert.ok(r.sim.requestsAtEnd <= 5000, r.sim.requestsAtEnd + ' requests');
});

test('evictions with long-polling: nothing lost, nothing counted twice, within the row budget', async (t) => {
  const r = await runClass({ seed: 5, mode: 'wedstrijd', poll: true, evictAt: [6, 14, 23, 31].map((m, i) => m * 60000 + 1300 * (i + 1)) });
  t.diagnostic(r.rows + ' rows with 4 evictions');
  assert.ok(r.rows <= 250);
  for (const T of r.persisted.teams) {
    const want = r.expected[T.team];
    assert.equal(T.answers.n, want.answers, T.team);
    assert.deepEqual(new Set(T.roomsDone), want.rooms);
  }
  for (const p of r.pupils) assert.equal(p.queue.size, 0);
});
