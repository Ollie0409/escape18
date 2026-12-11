/* Durable Object logic (room.js) with a fake ctx: SQLite persistence and its debounce, waking from hibernation
   (a new Room on the same storage and sockets), and the cleanup alarm. workerd does not really hibernate in tests,
   so this is where the wake-up path is checked. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../core/protocol.js';
import { Room, readState } from '../room.js';
import { catalogIndex } from '../shared.js';
import { ev, sleep, LESSON } from './helpers.mjs';

const CAT = catalogIndex(JSON.parse(fs.readFileSync(new URL('../../catalog.json', import.meta.url), 'utf8')));

// Minimal stand-in for ctx.storage.sql: only the statements room.js uses.
class FakeSql {
  constructor() { this.table = null; this.writes = 0; }
  exec(q, ...args) {
    if (q.startsWith('SELECT')) {
      if (!this.table) throw new Error('no such table: relay_state');
      const v = this.table.get('core');
      return { toArray: () => (v === undefined ? [] : [{ v }]) };
    }
    if (q.startsWith('CREATE TABLE')) { if (!this.table) this.table = new Map(); return { toArray: () => [] }; }
    if (q.startsWith('INSERT OR REPLACE')) { this.table.set(args[0], args[1]); this.writes++; return { toArray: () => [] }; }
    throw new Error('unexpected sql ' + q);
  }
}
class FakeWs {
  constructor() { this.sent = []; this.closedWith = null; this.att = null; }
  send(t) { if (this.closedWith) throw new Error('closed'); this.sent.push(JSON.parse(t)); }
  close(code, reason) { this.closedWith = { code, reason }; }
  serializeAttachment(a) { this.att = JSON.stringify(a); }
  deserializeAttachment() { return this.att ? JSON.parse(this.att) : null; }
  take(t) { const i = this.sent.findIndex((m) => m.t === t); return i < 0 ? undefined : this.sent.splice(i, 1)[0]; }
}
function fakeCtx() {
  const sockets = [];
  const ctx = {
    alarm: null, deletedAll: false,
    storage: {
      sql: new FakeSql(),
      async setAlarm(t) { ctx.alarm = t; },
      async deleteAlarm() { ctx.alarm = null; },
      async deleteAll() { ctx.storage.sql = new FakeSql(); ctx.deletedAll = true; }
    },
    acceptWebSocket(ws) { sockets.push(ws); },
    getWebSockets() { return sockets.filter((w) => !w.closedWith); }
  };
  return ctx;
}
function setup() {
  const clock = { t: 1_800_000_000_000 };
  const ctx = fakeCtx();
  const opts = { now: () => clock.t, flushSoonMs: 20, flushLaterMs: 150 };
  return { clock, ctx, opts, room: new Room(ctx, CAT, opts) };
}
async function open(room, p) {
  const ws = new FakeWs();
  const err = room.accept(ws, p);
  if (err) return { ws, err };
  await room.message(ws, JSON.stringify(p.role === 'pupil' ? { t: 'hello', team: p.team } : { t: 'hello' }));
  return { ws, err: null };
}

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

test('persistence is debounced: answers later, milestones soon, coalesced into one write', async () => {
  const { ctx, room } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const sql = ctx.storage.sql;
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  assert.ok(t.ws.take('snapshot'));
  assert.equal(sql.writes, 1, 'teacher hello changes nothing');
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  assert.equal(p.ws.take('welcome').n, 1);
  await sleep(60);
  assert.equal(sql.writes, 2, 'join written soon');

  await room.message(p.ws, JSON.stringify({ t: 'events', seq: 1, batch: [ev('answer', { room: 'brief', q: 'actie', first: true }, c.code)] }));
  await sleep(60);
  assert.equal(sql.writes, 2, 'plain answer not yet written');
  await sleep(150);
  assert.equal(sql.writes, 3, 'plain answer written later');

  await room.message(p.ws, JSON.stringify({ t: 'events', seq: 2, batch: [ev('room', { room: 'brief' }, c.code)] }));
  await room.message(p.ws, JSON.stringify({ t: 'events', seq: 3, batch: [ev('room', { room: 'loon' }, c.code)] }));
  await room.message(t.ws, JSON.stringify({ t: 'timer', action: 'start' }));
  await sleep(60);
  assert.equal(sql.writes, 4, 'three quick changes, one write');
  await room.message(p.ws, JSON.stringify({ t: 'ping' }));
  await sleep(200);
  assert.equal(sql.writes, 4, 'pings never write');
  assert.deepEqual(readState(sql).classes.ABCDE.teams.TeamAAAA01.roomsDone, ['brief', 'loon']);
});

test('wake from hibernation: state and sockets come back, no second welcome, events keep flowing', async () => {
  const { ctx, room, opts } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const t = await open(room, { code: c.code, role: 'teacher', key: c.key });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  await room.message(p.ws, JSON.stringify({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, c.code)] }));
  room.flush();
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
  assert.deepEqual(up.team.roomsDone, ['brief', 'loon']);

  await woke.message(t.ws, JSON.stringify({ t: 'timer', action: 'start' }));
  assert.equal(p.ws.take('timer').timer.running, true);
  woke.closed(p.ws);
  assert.equal(t.ws.take('team').team.online, false);
  woke.flush();
});

test('wake-up with a team that never reached storage: that socket is closed so it reconnects', async () => {
  const { ctx, room, opts } = setup();
  const c = await room.createClass({ code: 'ABCDE', lesson: LESSON });
  const p = await open(room, { code: c.code, role: 'pupil', team: 'TeamAAAA01' });
  // Simulate eviction before the debounced write: drop the pending timer, then wake.
  clearTimeout(room.flushT); room.flushT = null;
  const woke = new Room(ctx, CAT, opts);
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
  room.flush();
});
