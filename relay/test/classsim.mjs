/* Class simulation against the real class object (src/room.js) in node-host.mjs (node:sqlite, sockets with attachments) with a
   fake clock. The relay has no timers (S1), so the clock only moves the alarm and the client side: no timer stand-ins needed.
   15 teams (by default) play one lesson with the demo bot timelines (relay/test/bots.js) in a 40 minute class (PLAN v3 5.2):
   about 2 minutes to join, about 25 minutes of play, the teacher ends the lesson, the alarm wipes it 10 minutes later.
   Clients behave like core/transport.js: lesson events are bundled (at most one frame per 5 s, S5), every frame gets a seq and
   stays queued until acked, the queue is resent after a reconnect and after RESEND_MS (S8).
   Options: hibernate 'always' (the object is rebuilt from storage and attachments before every event), evictAt (restarts: memory
   and sockets gone), dropAt (one team loses its connection), floodMs (worst case), seed. Deterministic (seeded PRNG). */
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { readStored } from '../src/room.js';
import { catalogIndex } from '../src/shared.js';
import { ClassHost, FakeWs } from '../node-host.mjs';

await import('./bots.js'); // browser script: sets globalThis.E18DemoBots
const Bots = globalThis.E18DemoBots;

export const CATALOG = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
export const CAT = catalogIndex(CATALOG);
export const CODE = 'ABCDEFG';
export const BUNDLE_MS = 5000, RESEND_MS = 185000; // as core/transport.js

export function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// An ack that covers seq.
export function covers(m, seq) { return m.seq === seq || (typeof m.upto === 'number' && (seq <= m.upto || (m.s || []).indexOf(seq) >= 0)); }

// One simulated team client (what core/transport.js does for a team on a socket).
class SimPupil {
  constructor(sim, team) {
    this.sim = sim; this.team = team; this.ws = null; this.seq = 0; this.queue = new Map(); this.sentAt = new Map(); this.pending = [];
    this.lastBundle = -Infinity; this.welcome = null; this.inbox = []; this.log = []; this.sentFrames = 0;
  }
  get online() { return !!(this.ws && !this.ws.closedWith); }
  async connect() {
    const ws = new FakeWs((text) => { const m = JSON.parse(text); this.inbox.push(m); this.log.push(m); }, () => { /* closed by the relay */ });
    const err = await this.sim.host.run((r) => r.accept(ws, CODE));
    if (err) throw new Error('connect refused: ' + err);
    this.ws = ws;
    await this.sim.host.run((r) => r.message(ws, JSON.stringify({ t: 'hello', team: this.team, v: 1 })));
    await this.pump();
  }
  async pump() {
    const msgs = this.inbox.splice(0);
    for (const m of msgs) {
      if (m.t === 'ack') { for (const s of Array.from(this.queue.keys())) if (covers(m, s)) { this.queue.delete(s); this.sentAt.delete(s); } }
      else if (m.t === 'welcome') {
        this.welcome = m;
        for (const f of Array.from(this.queue.values())) await this.raw(f); // resend everything unacked
      }
    }
  }
  async raw(f) {
    if (!this.online) return;
    this.sentFrames++;
    this.sentAt.set(f.seq, this.sim.now());
    await this.sim.host.run((r) => r.message(this.ws, JSON.stringify(f)));
  }
  // S5: lesson events wait until BUNDLE_MS has passed since the last frame, then go as one frame.
  async events(batch) { this.pending.push(...batch); await this.tick(); }
  async tick() {
    const t = this.sim.now();
    if (this.pending.length && t - this.lastBundle >= BUNDLE_MS) {
      const f = { t: 'events', seq: ++this.seq, batch: this.pending.splice(0) };
      this.queue.set(f.seq, f);
      this.lastBundle = t;
      await this.raw(f);
    }
    for (const f of Array.from(this.queue.values())) if (this.online && t - (this.sentAt.get(f.seq) || 0) >= RESEND_MS) await this.raw(f);
    await this.pump();
  }
  async drop() {
    if (!this.ws) return;
    const ws = this.ws; this.ws = null;
    ws.closedWith = { code: 1006, reason: 'weg' };
    await this.sim.host.run((r) => r.closed(ws));
  }
}

// Run one class. Returns {rows, stats, sim, pupils, expected, persisted, stored, lesson, wiped, teacherLog}.
export async function runClass(opts) {
  opts = opts || {};
  const nTeams = opts.teams || 15, lessonSlug = opts.lesson || 'eerste-bijbaan', playMin = opts.playMinutes || 25;
  const rand = prng(opts.seed || 7);
  const lesson = CATALOG.lessons.find((l) => l.slug === lessonSlug);
  const clock = { t: 1_800_000_000_000 };
  const t0 = clock.t;
  const stats = {};
  const host = new ClassHost({ cat: CAT, now: () => clock.t, hibernate: opts.hibernate, timers: false, checkpointMs: opts.checkpointMs, stats });
  const sim = { host, now: () => clock.t, evictions: 0, dirtyEvictions: 0 };
  const created = await host.run((r) => r.createClass({ code: CODE, lesson: lessonSlug, minutes: playMin, mode: opts.mode || 'wedstrijd' }));
  if (!created.code) throw new Error('create failed: ' + JSON.stringify(created));
  const teacherLog = [];
  let teacherWs = null;
  async function teacherConnect() {
    teacherWs = new FakeWs((text) => teacherLog.push(JSON.parse(text)));
    await host.run((r) => r.accept(teacherWs, CODE));
    await host.run((r) => r.message(teacherWs, JSON.stringify({ t: 'sleutel', key: created.key })));
    await host.run((r) => r.message(teacherWs, JSON.stringify({ t: 'hello', v: 1 })));
  }
  await teacherConnect();

  const actions = []; // {at (ms from t0), kind, ...}
  const pupils = [], expected = {};
  const realRandom = Math.random;
  Math.random = rand;
  const startAt = 120000, endAt = startAt + playMin * 60000;
  try {
    for (let i = 0; i < nTeams; i++) {
      const id = 'Team' + String(i + 1).padStart(6, '0');
      const p = new SimPupil(sim, id);
      pupils.push(p);
      actions.push({ at: 10000 + i * 6000 + Math.floor(rand() * 3000), kind: 'join', p });
      let plan = Bots.buildPlan(lesson, P.lessonCode(CODE), id, { pace: 1, stuck: i === 2 }).events;
      const last = plan.length ? plan[plan.length - 1].at : 1;
      const stretch = (playMin * 60 * (0.7 + rand() * 0.35)) / last; // the slowest teams need about the whole play time
      if (opts.floodMs) { // worst case: an answer every floodMs for the whole play time (the client bundles per 5 s)
        plan = [];
        for (let k = 0, at = rand() * 2; at * 1000 < playMin * 60000; k++, at += opts.floodMs / 1000) {
          plan.push({ at, ev: { type: 'answer', product: 'escape18-' + lessonSlug, version: 'sim', class: P.lessonCode(CODE), session: id, data: { room: lesson.rooms[0].id, q: lesson.rooms[0].questions[k % lesson.rooms[0].questions.length], first: true, tries: 1 } } });
        }
      }
      expected[id] = { answers: 0, rooms: new Set(), finished: false };
      for (const step of plan) {
        const at = startAt + Math.round(step.at * 1000 * (opts.floodMs ? 1 : stretch));
        if (at > endAt - 5000) break; // after the bell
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
    [startAt - 2000, { t: 'state', state: 'running' }], [startAt - 1000, { t: 'timer', action: 'start' }],
    [startAt + 12 * 60000, { t: 'timer', action: 'pause' }], [startAt + 13 * 60000, { t: 'timer', action: 'resume' }],
    [endAt, { t: 'state', state: 'ended' }]
  ]) actions.push({ at, kind: 'teacher', msg });
  for (const n of opts.nameSwitches || []) actions.push({ at: 100000 + n * 100, kind: 'name', p: pupils[n], i: 39 - n });
  for (let at = 0; at < endAt + 5 * 60000; at += 5000) actions.push({ at, kind: 'tick' }); // client clocks (bundles, resends)
  actions.sort((a, b) => a.at - b.at || (a.kind === 'tick') - (b.kind === 'tick'));

  async function advance(to) { // the alarm fires when its time comes
    while (host.ctx.alarm != null && host.ctx.alarm <= to) { clock.t = Math.max(clock.t, host.ctx.alarm); await host.fireAlarm(); }
    clock.t = Math.max(clock.t, to);
  }
  for (let i = 0; i < actions.length; i++) {
    const a = actions[i];
    await advance(t0 + a.at);
    if (a.kind === 'join') { if (!a.p.online) await a.p.connect(); }
    else if (a.kind === 'drop') await a.p.drop();
    else if (a.kind === 'events') await a.p.events(a.batch);
    else if (a.kind === 'tick') { for (const p of pupils) await p.tick(); }
    else if (a.kind === 'name') { if (a.p.online) await host.run((r) => r.message(a.p.ws, JSON.stringify({ t: 'name', i: a.i }))); }
    else if (a.kind === 'teacher') await host.run((r) => r.message(teacherWs, JSON.stringify(a.msg)));
    else if (a.kind === 'evict') {
      // A restart: memory and every socket are gone; storage stays. Clients come back after a backoff.
      const room = host.get();
      if (room.core.teamIds(CODE).some((id) => (room.saved.get(id) || {}).v !== room.core.teamRev(CODE, id))) sim.dirtyEvictions++;
      sim.evictions++;
      host.evict();
      for (const p of pupils) p.ws = null;
      await teacherConnect();
      let k = 0;
      for (const p of pupils) if (p.welcome) actions.push({ at: a.at + 1000 + (k++ % 5) * 700, kind: 'join', p });
      actions.sort((x, y) => x.at - y.at || (x.kind === 'tick') - (y.kind === 'tick'));
    }
    for (const p of pupils) await p.pump();
  }
  // The lesson is over: what is stored now must be exact (the end writes every team), before the wipe 10 minutes later.
  const stored = readStored(host.ctx.storage.sql);
  if (!stored) throw new Error('nothing persisted');
  const core = RC.create({ rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd, now: () => clock.t });
  core.loadClass(stored.meta, stored.teams);
  const persisted = core.exportClass(CODE);
  sim.rowsAtEnd = stats.rowsWritten || 0;
  await advance(t0 + endAt + P.ENDED_TTL_MS + 2000);
  for (const p of pupils) await p.pump();
  const wiped = readStored(host.ctx.storage.sql) === null && Object.keys(host.ctx.storage.sql.dump()).length === 0;
  return { rows: stats.rowsWritten || 0, stats, sim, pupils, expected, persisted, stored, lesson, wiped, teacherLog, created };
}

export { P };
