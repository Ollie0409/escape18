/* Class simulation against room.js with a fake Durable Object context, a fake clock and fake timers.
   15 teams (by default) play one lesson with the demo bot timelines (platform/demo/bots.js), stretched to a 45 minute lesson.
   Clients behave like core/transport.js: every events frame gets a seq, stays queued until acked, and the whole queue is resent
   after a reconnect (on welcome). Used by storage.test.mjs to count the SQLite rows a class writes, and to check that nothing is
   lost or counted twice across reconnects and evictions. Deterministic: a seeded PRNG replaces Math.random while plans are built. */
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { Room, readState } from '../src/room.js';
import { catalogIndex } from '../src/shared.js';

await import('./bots.js'); // browser script: sets globalThis.E18DemoBots
const Bots = globalThis.E18DemoBots;

export const CATALOG = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
export const CAT = catalogIndex(CATALOG);

export function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Minimal stand-in for ctx.storage.sql: only the statements room.js uses. Counts rows written (INSERT OR REPLACE statements).
export class FakeSql {
  constructor() { this.table = null; this.writes = 0; this.keys = []; }
  exec(q, ...args) {
    if (q.startsWith('SELECT')) {
      if (!this.table) throw new Error('no such table: relay_state');
      return { toArray: () => Array.from(this.table, ([k, v]) => ({ k, v })) };
    }
    if (q.startsWith('CREATE TABLE')) { if (!this.table) this.table = new Map(); return { toArray: () => [] }; }
    if (q.startsWith('INSERT OR REPLACE')) { this.table.set(args[0], args[1]); this.writes++; this.keys.push(args[0]); return { toArray: () => [] }; }
    if (q.startsWith('DELETE')) { if (this.table) this.table.delete(args[0]); return { toArray: () => [] }; }
    throw new Error('unexpected sql ' + q);
  }
}
export class FakeWs {
  constructor() { this.sent = []; this.closedWith = null; this.att = null; }
  send(t) { if (this.closedWith) throw new Error('closed'); this.sent.push(JSON.parse(t)); }
  close(code, reason) { if (!this.closedWith) this.closedWith = { code, reason }; }
  serializeAttachment(a) { this.att = JSON.stringify(a); }
  deserializeAttachment() { return this.att ? JSON.parse(this.att) : null; }
  take(t) { const i = this.sent.findIndex((m) => m.t === t); return i < 0 ? undefined : this.sent.splice(i, 1)[0]; }
}
export function fakeCtx() {
  const sockets = [];
  const ctx = {
    alarm: null, deletedAll: false, sockets,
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

// Fake clock plus timers. Each Room instance gets its own timer group, so an eviction can drop the old instance's timers.
export function fakeTime(start) {
  const clock = { t: start || 1_800_000_000_000 };
  let timers = [], nextId = 1;
  function group() {
    const mine = new Set();
    return {
      setTimer(fn, ms) { const id = nextId++; timers.push({ id, at: clock.t + Math.max(0, ms || 0), fn }); mine.add(id); return id; },
      clearTimer(id) { timers = timers.filter((x) => x.id !== id); mine.delete(id); },
      drop() { timers = timers.filter((x) => !mine.has(x.id)); mine.clear(); }
    };
  }
  async function advance(to) {
    for (;;) {
      timers.sort((a, b) => a.at - b.at || a.id - b.id);
      const x = timers[0];
      if (!x || x.at > to) break;
      timers.shift();
      clock.t = Math.max(clock.t, x.at);
      await x.fn();
    }
    clock.t = Math.max(clock.t, to);
  }
  return { clock, group, advance, pending: () => timers.length };
}

// One simulated team client (what core/transport.js does for a pupil).
class SimPupil {
  constructor(sim, team) { this.sim = sim; this.team = team; this.ws = null; this.seq = 0; this.queue = new Map(); this.welcome = null; this.acked = 0; this.sentFrames = 0; }
  get online() { return !!(this.ws && !this.ws.closedWith); }
  async connect() {
    const ws = new FakeWs();
    const err = this.sim.room.accept(ws, { code: this.sim.code, role: 'pupil', team: this.team });
    if (err) throw new Error('connect refused: ' + err);
    this.ws = ws;
    await this.sim.room.message(ws, JSON.stringify({ t: 'hello', team: this.team, v: 1 }));
    await this.pump();
  }
  async pump() {
    if (!this.ws) return;
    const msgs = this.ws.sent.splice(0);
    for (const m of msgs) {
      if (m.t === 'ack') { if (this.queue.delete(m.seq)) this.acked++; }
      else if (m.t === 'welcome') {
        this.welcome = m;
        for (const f of Array.from(this.queue.values())) await this.raw(f); // resend everything unacked
      }
    }
  }
  async raw(f) { if (!this.online) return; this.sentFrames++; await this.sim.room.message(this.ws, JSON.stringify(f)); }
  async send(batch) {
    const f = { t: 'events', seq: ++this.seq, batch };
    this.queue.set(f.seq, f);
    await this.raw(f);
    await this.pump();
  }
  drop() { if (!this.ws) return; const ws = this.ws; this.ws = null; ws.close(1006, 'weg'); this.sim.room.closed(ws); }
}

// The same team (or the teacher) over long-polling (fase 3): what core/transport.js does in poll mode. One GET is always
// waiting (held up to the hub's hold time), every events frame is one POST. Counts every HTTP request (sim.requests).
class SimPoll {
  constructor(sim, team, role, key) { this.sim = sim; this.team = team; this.role = role || 'pupil'; this.key = key; this.sid = null; this.since = 0; this.getting = false;
    this.inbox = []; this.seq = 0; this.queue = new Map(); this.welcome = null; this.acked = 0; this.sentFrames = 0; this.gen = 0; }
  get online() { return !!this.sid; }
  q(extra) { return new URLSearchParams(Object.assign({ code: this.sim.code, role: this.role }, this.role === 'teacher' ? { key: this.key } : { team: this.team }, extra || {})); }
  async req(method, extra, body) {
    this.sim.requests = (this.sim.requests || 0) + 1;
    if (method === 'GET') this.sim.gets = (this.sim.gets || 0) + 1;
    const r = await this.sim.room.poll(method, this.q(extra), body ? JSON.stringify(body) : '');
    return JSON.parse(r.body);
  }
  take(res) {
    if (!res || res.error) { if (res && res.error === 'sid') this.lost(); return; }
    for (const x of res.msgs || []) if (x.id > this.since) { this.since = x.id; this.inbox.push(x.m); }
    if (res.end) this.lost();
  }
  lost() { this.sid = null; this.getting = false; this.gen++; }
  async connect() {
    this.since = 0;
    const res = await this.req('POST', {}, { frames: [this.role === 'pupil' ? { t: 'hello', team: this.team, v: 1 } : { t: 'hello', v: 1 }] });
    if (res.error) throw new Error('connect refused: ' + res.error);
    this.sid = res.sid;
    this.take(res);
    this.loop();
    await this.pump();
  }
  loop() {
    if (this.getting || !this.sid) return;
    this.getting = true;
    const gen = this.gen;
    this.req('GET', { sid: this.sid, since: this.since }).then((res) => {
      if (gen !== this.gen) return;
      this.getting = false;
      this.take(res);
      this.loop();
    });
  }
  async pump() {
    const msgs = this.inbox.splice(0);
    for (const m of msgs) {
      if (m.t === 'ack') { if (this.queue.delete(m.seq)) this.acked++; }
      else if (m.t === 'welcome') { this.welcome = m; for (const f of Array.from(this.queue.values())) await this.raw(f); }
    }
  }
  async raw(f) { if (!this.sid) return; this.sentFrames++; const res = await this.req('POST', { sid: this.sid }, { frames: [f], since: this.since }); this.take(res); }
  async send(batch) {
    const f = { t: 'events', seq: ++this.seq, batch };
    this.queue.set(f.seq, f);
    await this.raw(f);
    await this.pump();
  }
  drop() { this.lost(); } // the network is gone: the relay closes the session after its TTL
}

// Run one class. opts: {teams, minutes, lesson, seed, mode, evictAt:[ms from start], dropAt:[{at, team, back}], nameSwitches:[team idx],
//   floodMs (replace the bot plans by one answer frame every floodMs), teacherActions, room: RoomClass, roomOpts,
//   poll: true = every team and the teacher use long-polling (SimPoll) instead of sockets}
// Returns {rows, keys, sim, pupils, expected, persisted, lesson, time}.
export async function runClass(opts) {
  opts = opts || {};
  const nTeams = opts.teams || 15, minutes = opts.minutes || 45, lessonSlug = opts.lesson || 'eerste-bijbaan';
  const rand = prng(opts.seed || 7);
  const lesson = CATALOG.lessons.find((l) => l.slug === lessonSlug);
  const time = fakeTime();
  const t0 = time.clock.t;
  const ctx = fakeCtx();
  const RoomClass = opts.room || Room;
  const sim = { ctx, code: 'ABCDE', room: null, timers: null };
  function makeRoom() {
    sim.timers = time.group();
    sim.room = new RoomClass(ctx, CAT, Object.assign({ now: () => time.clock.t, setTimer: sim.timers.setTimer, clearTimer: sim.timers.clearTimer }, opts.roomOpts || {}));
  }
  makeRoom();
  const created = await sim.room.createClass({ code: 'ABCDE', lesson: lessonSlug, minutes, mode: opts.mode });
  if (!created.code) throw new Error('create failed: ' + JSON.stringify(created));
  const teacher = opts.poll ? new SimPoll(sim, null, 'teacher', created.key) : new FakeWs();
  if (opts.poll) await teacher.connect();
  else {
    sim.room.accept(teacher, { code: 'ABCDE', role: 'teacher', key: created.key });
    await sim.room.message(teacher, JSON.stringify({ t: 'hello', v: 1 }));
  }

  // Plans: bot timelines (seconds) stretched so the slowest team needs most of the lesson.
  const actions = []; // {at (ms from t0), kind, ...}
  const pupils = [], expected = {};
  const realRandom = Math.random;
  Math.random = rand;
  try {
    for (let i = 0; i < nTeams; i++) {
      const id = 'Team' + String(i + 1).padStart(6, '0');
      const p = opts.poll ? new SimPoll(sim, id) : new SimPupil(sim, id);
      pupils.push(p);
      const joinAt = 20000 + i * 4000 + Math.floor(rand() * 3000);
      actions.push({ at: joinAt, kind: 'join', p });
      const pace = 5 + rand() * 4; // ~20 to 40 minutes of play
      let plan = Bots.buildPlan(lesson, 'ABCDE', id, { pace, stuck: i === 2 }).events;
      if (opts.floodMs) { // worst case: one answer frame every floodMs for the whole lesson
        plan = [];
        for (let k = 0, at = rand() * 2; at * 1000 < minutes * 60000; k++, at += opts.floodMs / 1000) {
          plan.push({ at, ev: { type: 'answer', product: 'escape18-' + lessonSlug, version: 'sim', class: 'ABCDE', session: id, data: { room: lesson.rooms[0].id, q: 'q' + k, first: true, tries: 1 } } });
        }
      }
      const startAt = 120000; // the teacher starts the lesson at 2 minutes
      expected[id] = { answers: 0, rooms: new Set(), finished: false, events: plan.length };
      for (const step of plan) {
        const at = startAt + Math.round(step.at * 1000);
        if (at > minutes * 60000 - 5000) break; // after the bell
        actions.push({ at, kind: 'events', p, batch: [step.ev] });
        if (step.ev.type === 'answer') expected[id].answers++;
        if (step.ev.type === 'room') expected[id].rooms.add(step.ev.data.room);
        if (step.ev.type === 'end') expected[id].finished = true;
      }
    }
  } finally { Math.random = realRandom; }
  for (const d of opts.dropAt || []) actions.push({ at: d.at, kind: 'drop', p: pupils[d.team] }, { at: d.at + (d.back || 5000), kind: 'join', p: pupils[d.team] });
  for (const at of opts.evictAt || []) actions.push({ at, kind: 'evict' });
  for (const [at, msg] of opts.teacherActions || [
    [118000, { t: 'state', state: 'running' }], [119000, { t: 'timer', action: 'start' }],
    [20 * 60000, { t: 'timer', action: 'pause' }], [21 * 60000, { t: 'timer', action: 'resume' }],
    [minutes * 60000, { t: 'state', state: 'ended' }]
  ]) actions.push({ at, kind: 'teacher', msg });
  for (const n of opts.nameSwitches || []) actions.push({ at: 100000 + n * 100, kind: 'name', p: pupils[n], i: 39 - n });
  actions.sort((a, b) => a.at - b.at);

  let teacherWs = teacher;
  for (const a of actions) {
    await time.advance(t0 + a.at);
    for (const p of pupils) await p.pump();
    if (a.kind === 'join') { if (!a.p.online) await a.p.connect(); }
    else if (a.kind === 'drop') a.p.drop();
    else if (a.kind === 'events') await a.p.send(a.batch); else if (a.kind === 'name') { if (a.p.online) await sim.room.message(a.p.ws, JSON.stringify({ t: 'name', i: a.i })); }
    else if (a.kind === 'teacher') {
      if (opts.poll) { if (!teacherWs.online) await teacherWs.connect(); await teacherWs.raw(a.msg); teacherWs.inbox.length = 0; }
      else await sim.room.message(teacherWs, JSON.stringify(a.msg));
    }
    else if (a.kind === 'evict') {
      // A runtime reset: the instance and its timers are gone, every socket is disconnected. Clients come back after a backoff.
      if (sim.room.core.rev('ABCDE') !== sim.room.savedRev) sim.dirtyEvictions = (sim.dirtyEvictions || 0) + 1; // unstored changes lost
      sim.timers.drop();
      for (const w of ctx.getWebSockets()) w.close(1012, 'reset');
      for (const p of pupils) { if (p.ws) p.ws = null; if (p.lost) p.lost(); }
      makeRoom();
      if (opts.poll) { teacherWs.lost(); await teacherWs.connect(); }
      else {
        teacherWs = new FakeWs();
        sim.room.accept(teacherWs, { code: 'ABCDE', role: 'teacher', key: created.key });
        await sim.room.message(teacherWs, JSON.stringify({ t: 'hello', v: 1 }));
      }
      let k = 0;
      for (const p of pupils) if (p.welcome) actions.push({ at: a.at + 1000 + (k++ % 5) * 700, kind: 'join', p });
      actions.sort((x, y) => x.at - y.at);
    }
    for (const p of pupils) await p.pump();
  }
  // Everybody online again, then let pending flushes run.
  for (const p of pupils) if (!p.online && p.welcome) await p.connect();
  sim.lessonEnd = time.clock.t - t0;
  sim.requestsAtEnd = sim.requests || 0;
  await time.advance(time.clock.t + 60000);
  for (const p of pupils) await p.pump();
  if (opts.poll) { for (const p of pupils) p.lost(); teacherWs.lost(); }

  const saved = readState(ctx.storage.sql);
  const core = RC.create({ rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd, now: () => time.clock.t });
  if (!saved || !core.load(saved)) throw new Error('nothing persisted');
  const persisted = core.exportClass('ABCDE');
  return { rows: ctx.storage.sql.writes, keys: ctx.storage.sql.keys, sim, pupils, expected, persisted, lesson, time };
}

export { P };
