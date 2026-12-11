/* Escape 18 relay: the logic of one class Durable Object (one object per class code), around core/relay-core.js.
   No Cloudflare imports here, so Node tests can drive it with a fake ctx (see test/room.test.mjs); worker.js wraps it.
   - Sockets use the hibernation API: ctx.acceptWebSocket, and an attachment {conn, code, role, key|team, hello} per socket.
     After a wake-up the constructor rebuilds relay-core conns from those attachments (connect with resume: true).
   - State: persisted in the same turn as every state-changing frame, before any reply is sent (so a reply, an ack included, never
     outruns its write; DO SQLite writes within one turn are coalesced and atomic). Layout: table relay_state with one row 'meta'
     (class, key, team order, timer, state) and one row 'team:<id>' per team (team state + its seq dedup list). A frame writes
     only the rows it touched: normally one row per events frame. Eviction at any moment therefore loses nothing, and a batch
     that was acked is never counted again after the wake-up, because its seq is stored together with its counts.
     No timers: nothing here keeps the object awake.
   - One alarm: hard TTL at creation, moved to "ended + 10 min" when the teacher ends the lesson. The alarm sweeps the class,
     closes the sockets and deletes all storage.
   Nothing here logs frames, keys or team ids. */
import P from '../core/protocol.js';
import RC from '../core/relay-core.js';
import { makeRouter, errorFrame } from './shared.js';

export const MAX_SOCKETS = 2 * P.MAX_TEAMS + 20; // per class object: teams may have two tabs, plus teachers

// Rebuild the relay-core dump from the rows, or null (no table yet, or no class).
export function readState(sql) {
  let rows;
  try { rows = sql.exec('SELECT k, v FROM relay_state').toArray(); } catch (e) { return null; } // no table yet: a fresh object
  let meta = null;
  const teams = {}, seqs = {};
  for (const r of rows) {
    let v;
    try { v = JSON.parse(r.v); } catch (e) { continue; }
    if (r.k === 'meta') meta = v;
    else if (r.k.startsWith('team:') && v && v.team) { teams[r.k.slice(5)] = v.team; seqs[r.k.slice(5)] = Array.isArray(v.seqs) ? v.seqs : []; }
  }
  if (!meta || !meta.cls) return null;
  const order = (meta.order || []).filter((id) => teams[id]); // a row that never made it would be a torn write: drop the id
  return { v: 1, classes: { [meta.cls.code]: Object.assign({}, meta, { order, teams, seqs }) } };
}

function put(sql, k, obj) {
  sql.exec('CREATE TABLE IF NOT EXISTS relay_state (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
  sql.exec('INSERT OR REPLACE INTO relay_state (k, v) VALUES (?, ?)', k, JSON.stringify(obj));
}

function attachment(ws) { try { return ws.deserializeAttachment() || null; } catch (e) { return null; } }

export class Room {
  // cat: {rooms(slug), known(slug)} from shared.catalogIndex. opts: {now, setTimer, clearTimer, teamIntervalMs} (tests).
  constructor(ctx, cat, opts) {
    opts = opts || {};
    this.ctx = ctx;
    this.now = opts.now || (() => Date.now());
    this.core = RC.create({ rooms: cat.rooms, known: cat.known, now: this.now });
    this.socks = new Map(); // relay-core conn id -> WebSocket
    this.code = null;
    this.orderN = 0; // teams already in the meta row
    this.route = makeRouter(this.core, (c, text) => this.send(c, text), (c) => this.closeConn(c),
      { now: this.now, setTimer: opts.setTimer, clearTimer: opts.clearTimer, intervalMs: opts.teamIntervalMs });
    const saved = readState(ctx.storage.sql);
    if (saved && this.core.load(saved)) { this.code = Object.keys(saved.classes)[0] || null; this.orderN = this.code ? saved.classes[this.code].order.length : 0; }
    for (const ws of ctx.getWebSockets()) this.rehydrate(ws);
  }

  send(conn, text) {
    const ws = this.socks.get(conn);
    if (!ws) return;
    try { ws.send(text); } catch (e) { /* closing: webSocketClose follows */ }
  }

  closeConn(conn) {
    const ws = this.socks.get(conn);
    this.socks.delete(conn);
    if (ws) { try { ws.close(1000, 'einde'); } catch (e) { /* already closed */ } }
  }

  rehydrate(ws) {
    const a = attachment(ws);
    const r = a ? this.core.connect(a.code, { role: a.role, key: a.key, team: a.team, resume: a.hello === true }) : { ok: false };
    // Unknown class (deleted) or a team that never reached storage: close, the client reconnects and says hello again.
    if (!r.ok || (a.hello && !r.resumed)) { try { ws.close(4012, 'opnieuw'); } catch (e) { /* gone */ } return; }
    a.conn = r.conn;
    ws.serializeAttachment(a);
    this.socks.set(r.conn, ws);
  }

  // Called by the Worker over RPC. args: {code, lesson, minutes, research}. Returns {code, key, expiresAt} or {err}.
  async createClass(args) {
    args = args || {};
    if (this.code && this.core.hasClass(this.code)) return { err: 'taken' };
    let r;
    try { r = this.core.createClass({ code: args.code, lesson: args.lesson, minutes: args.minutes, research: args.research === true }); }
    catch (e) { return { err: e && e.message === 'les' ? 'les' : 'code' }; }
    this.code = r.code;
    this.writeMeta();
    await this.ctx.storage.setAlarm(this.dueAt());
    return { code: r.code, key: r.key, expiresAt: r.expiresAt };
  }

  // Accept an upgraded server socket. Returns null, or an error code (no-class, key, team, role) for the caller to send.
  accept(ws, p) {
    if (this.socks.size >= MAX_SOCKETS) return 'full';
    const r = this.core.connect(p.code, { role: p.role, key: p.key, team: p.team });
    if (!r.ok) return r.err;
    this.ctx.acceptWebSocket(ws);
    const a = { conn: r.conn, code: P.normCode(p.code), role: p.role, hello: false };
    if (p.role === 'teacher') a.key = p.key; else a.team = p.team;
    ws.serializeAttachment(a);
    this.socks.set(r.conn, ws);
    return null;
  }

  async message(ws, data) {
    const a = attachment(ws);
    if (!a || !this.socks.has(a.conn)) { try { ws.close(4012, 'opnieuw'); } catch (e) { /* gone */ } return; }
    this.socks.set(a.conn, ws);
    if (typeof data !== 'string') { try { ws.send(errorFrame('bad-frame')); } catch (e) { /* gone */ } return; }
    const outs = this.core.receive(a.conn, data);
    if (!a.hello && outs.some((o) => o.to === a.conn && (o.msg.t === 'welcome' || o.msg.t === 'snapshot'))) {
      a.hello = true;
      ws.serializeAttachment(a);
    }
    this.persist(outs, a); // before any reply leaves: an ack is only sent for state that is stored
    this.route(outs);
    if (outs.some((o) => o.msg.t === 'state' && o.msg.state === 'ended')) await this.ctx.storage.setAlarm(this.dueAt());
  }

  writeMeta() {
    const m = this.code && this.core.dumpMeta(this.code);
    if (!m) return;
    put(this.ctx.storage.sql, 'meta', m);
    this.orderN = m.order.length;
  }

  writeTeam(id) {
    const t = this.code && this.core.dumpTeam(this.code, id);
    if (t) put(this.ctx.storage.sql, 'team:' + id, t);
  }

  // Write what this frame's outputs say changed. Pings, teacher hellos and rejected frames produce none of these and write nothing.
  persist(outs, a) {
    if (!this.code) return;
    let meta = false;
    const teams = new Set();
    for (const o of outs) {
      const t = o.msg.t;
      if (t === 'state' || t === 'timer' || t === 'lesson') meta = true;
      else if (t === 'welcome') { if (a.team) teams.add(a.team); }
      else if (t === 'team' && o.msg.team) teams.add(o.msg.team.team);
      else if (t === 'ack' && a.role === 'pupil' && a.team) teams.add(a.team); // a resent batch still moved the dedup list
    }
    if (!meta && a.role === 'pupil' && a.team && teams.has(a.team) && this.core.dumpMeta(this.code).order.length !== this.orderN) meta = true; // a new team
    if (meta) this.writeMeta();
    for (const id of teams) this.writeTeam(id);
  }

  closed(ws) {
    const a = attachment(ws);
    if (!a || !this.socks.has(a.conn)) return;
    this.socks.delete(a.conn);
    this.route(this.core.disconnect(a.conn)); // online flag only: not persisted (load() marks every team offline anyway)
  }

  // When the class must go: the earlier of the hard TTL and "ended + 10 min", plus a second of slack.
  dueAt() {
    const C = this.code && this.core.dumpMeta(this.code);
    if (!C) return this.now();
    const ended = C.endedAt != null ? C.endedAt + P.ENDED_TTL_MS : Infinity;
    return Math.min(C.cls.expiresAt, ended) + 1000;
  }

  async alarm() {
    this.route(this.core.sweep());
    if (this.code && this.core.hasClass(this.code)) { // woke up early: try again when due
      await this.ctx.storage.setAlarm(Math.max(this.dueAt(), this.now() + 1000));
      return;
    }
    this.route.stop();
    for (const ws of this.ctx.getWebSockets()) { try { ws.close(1000, 'einde'); } catch (e) { /* gone */ } }
    this.socks.clear();
    this.code = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
