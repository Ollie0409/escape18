/* Escape 18 relay: the logic of one class Durable Object (one object per class code), around core/relay-core.js.
   No Cloudflare imports here, so Node tests can drive it with a fake ctx (see test/room.test.mjs); worker.js wraps it.
   - Sockets use the hibernation API: ctx.acceptWebSocket, and an attachment {conn, code, role, key|team, hello} per socket.
     After a wake-up the constructor rebuilds relay-core conns from those attachments (connect with resume: true).
   - State lives in memory and is stored as ONE row (key 'class': the whole relay-core dump, seq dedup included) in table
     relay_state. Budget: at most 250 rows written per class (15 teams, 45 minutes; see test/storage.test.mjs). So:
       * a change (relay-core rev) is flushed at most every FLUSH_MS (12 s); the first change after a quiet period goes at once;
       * state, timer and lesson changes (start, pause, end, ...) are flushed at once, before the reply leaves;
       * an ack for an events frame is held back until the flush that stored it. A client keeps every unacked frame and sends it
         again (after a reconnect, or 45 s later: core/transport.js), and relay-core dedups by seq, which is stored in the same
         row as the counts. An eviction before a flush therefore loses nothing that was acked and counts nothing twice;
       * welcomes, team updates for the teacher and names go out at once: after an eviction before the flush, a team that was
         not stored yet is closed on wake-up (4012) and says hello again.
     The pending flush timer also keeps the object from hibernating while it holds unstored changes.
   - Long-polling (fase 3, shared.makePollHub): HTTP sessions for networks that block WebSockets. A session is a relay-core conn
     like a socket; its frames take the same path (handle()), so seq dedup, acks after the store and the flush rules are the
     same. Sessions live in memory only (an eviction drops them; the client opens a new one). A held GET keeps the object
     awake (no hibernation while a request is open): see README.md for the free-plan cost. Polls change no class state, so
     they never write a row.
   - One alarm: hard TTL at creation, moved to "ended + 10 min" when the teacher ends the lesson. The alarm sweeps the class,
     closes the sockets and deletes all storage.
   Nothing here logs frames, keys or team ids. */
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { makeRouter, makePollHub, errorFrame } from './shared.js';

export const MAX_SOCKETS = 2 * P.MAX_TEAMS + 20; // per class object: teams may have two tabs, plus teachers
export const FLUSH_MS = 12000; // 45 minutes of constant changes = 225 rows, plus the immediate state and timer flushes
const ROW = 'class';

// The stored relay-core dump, or null (no table yet, or no class).
export function readState(sql) {
  let rows;
  try { rows = sql.exec('SELECT k, v FROM relay_state').toArray(); } catch (e) { return null; } // no table yet: a fresh object
  const r = rows.find((x) => x.k === ROW);
  if (!r) return null;
  let v;
  try { v = JSON.parse(r.v); } catch (e) { return null; }
  return v && v.v === 1 && v.classes && Object.keys(v.classes).length ? v : null;
}

function attachment(ws) { try { return ws.deserializeAttachment() || null; } catch (e) { return null; } }

export class Room {
  // cat: {rooms(slug), known(slug), wedstrijd(slug)} from shared.catalogIndex.
  // opts: {now, setTimer, clearTimer, teamIntervalMs, flushMs, poll} (tests; flushMs also comes from the Worker var FLUSH_MS;
  // poll: options for makePollHub, such as holdMs).
  constructor(ctx, cat, opts) {
    opts = opts || {};
    this.ctx = ctx;
    this.now = opts.now || (() => Date.now());
    this.setT = opts.setTimer || ((f, ms) => setTimeout(f, ms));
    this.clearT = opts.clearTimer || ((t) => clearTimeout(t));
    const fm = opts.flushMs === '' || opts.flushMs == null ? NaN : Number(opts.flushMs);
    this.flushMs = isFinite(fm) && fm >= 0 ? fm : FLUSH_MS;
    this.core = RC.create({ rooms: cat.rooms, known: cat.known, wedstrijd: cat.wedstrijd, now: this.now });
    this.socks = new Map(); // relay-core conn id -> WebSocket
    this.code = null;
    this.savedRev = 0;          // relay-core rev of the stored row
    this.lastFlush = -Infinity; // when the row was last written
    this.flushT = null;
    this.held = [];             // ack outputs waiting for the flush that stores their frames
    this.table = false;
    this.hub = makePollHub(Object.assign({
      connect: (p) => this.pollConnect(p), receive: (c, text) => this.handle(c, text), disconnect: (c) => this.route(this.core.disconnect(c)),
      now: this.now, setTimer: opts.setTimer, clearTimer: opts.clearTimer
    }, opts.poll || {}));
    this.route = makeRouter(this.core, (c, text) => (this.hub.has(c) ? this.hub.push(c, text) : this.send(c, text)),
      (c) => (this.hub.has(c) ? this.hub.close(c) : this.closeConn(c)),
      { now: this.now, setTimer: opts.setTimer, clearTimer: opts.clearTimer, intervalMs: opts.teamIntervalMs });
    const saved = readState(ctx.storage.sql);
    if (saved && this.core.load(saved)) {
      this.code = Object.keys(saved.classes)[0] || null;
      this.savedRev = this.code ? this.core.rev(this.code) : 0;
      this.table = true;
    }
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

  // Called by the Worker over RPC. args: {code, lesson, minutes, research, mode}. Returns {code, key, expiresAt} or {err}.
  async createClass(args) {
    args = args || {};
    if (this.code && this.core.hasClass(this.code)) return { err: 'taken' };
    let r;
    try { r = this.core.createClass({ code: args.code, lesson: args.lesson, minutes: args.minutes, research: args.research === true, mode: args.mode }); }
    catch (e) { const m = e && e.message; return { err: m === 'les' || m === 'mode' || m === 'wedstrijd' ? m : 'code' }; }
    this.code = r.code;
    this.flush();
    await this.ctx.storage.setAlarm(this.dueAt());
    return { code: r.code, key: r.key, expiresAt: r.expiresAt };
  }

  // Accept an upgraded server socket. Returns null, or an error code (no-class, key, team, role) for the caller to send.
  accept(ws, p) {
    if (this.socks.size + this.hub.size() >= MAX_SOCKETS) return 'full';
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
    await this.handle(a.conn, data, (outs) => {
      if (!a.hello && outs.some((o) => o.to === a.conn && (o.msg.t === 'welcome' || o.msg.t === 'snapshot'))) {
        a.hello = true;
        ws.serializeAttachment(a);
      }
    });
  }

  // One text frame from a conn (socket or poll session): relay-core, then acks held until the flush that stores them.
  // seen(outs) (optional) runs before anything is sent.
  async handle(conn, data, seen) {
    const outs = this.core.receive(conn, data);
    if (seen) seen(outs);
    const rest = [];
    for (const o of outs) (o.msg.t === 'ack' ? this.held : rest).push(o);
    if (rest.some((o) => o.msg.t === 'state' || o.msg.t === 'timer' || o.msg.t === 'lesson')) this.flush(); // stored before the reply leaves
    this.route(rest);
    this.settle();
    if (outs.some((o) => o.msg.t === 'state' && o.msg.state === 'ended')) await this.ctx.storage.setAlarm(this.dueAt());
  }

  // Nothing unstored: release held acks now. Otherwise make sure a flush is coming (at once after a quiet period).
  settle() {
    if (!this.code || !this.core.hasClass(this.code)) { this.held = []; return; }
    if (this.core.rev(this.code) === this.savedRev) { this.releaseAcks(); return; }
    if (this.flushT != null) return;
    const wait = this.lastFlush + this.flushMs - this.now();
    if (wait <= 0) { this.flush(); return; }
    this.flushT = this.setT(() => { this.flushT = null; this.flush(); }, wait);
  }

  // Write the class row (one row) when something changed, then send the acks it covers.
  flush() {
    if (this.flushT != null) { this.clearT(this.flushT); this.flushT = null; }
    if (!this.code || !this.core.hasClass(this.code)) { this.held = []; return; }
    const rev = this.core.rev(this.code);
    if (rev !== this.savedRev) {
      const sql = this.ctx.storage.sql;
      if (!this.table) { sql.exec('CREATE TABLE IF NOT EXISTS relay_state (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID'); this.table = true; }
      sql.exec('INSERT OR REPLACE INTO relay_state (k, v) VALUES (?, ?)', ROW, JSON.stringify(this.core.dump()));
      this.savedRev = rev;
      this.lastFlush = this.now();
    }
    this.releaseAcks();
  }

  // Long-polling: a new session (same checks and cap as accept()). Returns {conn} or {err}.
  pollConnect(p) {
    if (this.socks.size + this.hub.size() >= MAX_SOCKETS) return { err: 'full' };
    const r = this.core.connect(p.code, { role: p.role, key: p.key, team: p.team });
    return r.ok ? { conn: r.conn } : { err: r.err };
  }

  // Long-polling request: method 'GET' | 'POST', query URLSearchParams, text = POST body. Resolves to {status, body}.
  poll(method, query, text) { return this.hub.request(method, query, text); }

  releaseAcks() {
    if (!this.held.length) return;
    const h = this.held;
    this.held = [];
    this.route(h);
  }

  closed(ws) {
    const a = attachment(ws);
    if (!a || !this.socks.has(a.conn)) return;
    this.socks.delete(a.conn);
    this.route(this.core.disconnect(a.conn)); // online flag only: no rev change, nothing to store (load() marks every team offline)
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
    this.hub.stop();
    if (this.flushT != null) { this.clearT(this.flushT); this.flushT = null; }
    this.held = [];
    this.savedRev = 0;
    this.lastFlush = -Infinity;
    this.table = false;
    for (const ws of this.ctx.getWebSockets()) { try { ws.close(1000, 'einde'); } catch (e) { /* gone */ } }
    this.socks.clear();
    this.code = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
