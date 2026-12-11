/* Escape 18 relay: the logic of one class Durable Object (one object per class code), around core/relay-core.js.
   No Cloudflare imports here, so Node tests can drive it with a fake ctx (see test/room.test.mjs); worker.js wraps it.
   - Sockets use the hibernation API: ctx.acceptWebSocket, and an attachment {conn, code, role, key|team, hello} per socket.
     After a wake-up the constructor rebuilds relay-core conns from those attachments (connect with resume: true).
   - State: relay-core dump() as one row in the object's SQLite storage. Writes are debounced (free plan counts rows written):
     soon (2 s) after joins, room/end/lock/check/start/feedback events and teacher changes; later (30 s) after plain answers.
     A pending debounce timer keeps the object in memory, so it is flushed before the object can hibernate.
   - One alarm: hard TTL at creation, moved to "ended + 10 min" when the teacher ends the lesson. The alarm sweeps the class,
     closes the sockets and deletes all storage.
   Nothing here logs frames, keys or team ids. */
import P from '../core/protocol.js';
import RC from '../core/relay-core.js';
import { makeRouter, errorFrame } from './shared.js';

export const FLUSH_SOON_MS = 2000;
export const FLUSH_LATER_MS = 30000;
const MILESTONES = ['start', 'room', 'lock', 'check', 'end', 'pupil_feedback'];

export function readState(sql) {
  try {
    const rows = sql.exec("SELECT v FROM relay_state WHERE k = 'core'").toArray();
    return rows.length ? JSON.parse(rows[0].v) : null;
  } catch (e) { return null; } // no table yet: a fresh object
}

export function writeState(sql, obj) {
  sql.exec('CREATE TABLE IF NOT EXISTS relay_state (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
  sql.exec('INSERT OR REPLACE INTO relay_state (k, v) VALUES (?, ?)', 'core', JSON.stringify(obj));
}

function attachment(ws) { try { return ws.deserializeAttachment() || null; } catch (e) { return null; } }

// True when a pupil events frame holds an event worth a quick write (anything but plain answers).
function hasMilestone(text) {
  try {
    const m = JSON.parse(text);
    return Array.isArray(m.batch) && m.batch.some((e) => e && MILESTONES.indexOf(e.type) >= 0);
  } catch (e) { return false; }
}

export class Room {
  // cat: {rooms(slug), known(slug)} from shared.catalogIndex. opts: {now, flushSoonMs, flushLaterMs} (tests).
  constructor(ctx, cat, opts) {
    opts = opts || {};
    this.ctx = ctx;
    this.now = opts.now || (() => Date.now());
    this.soonMs = opts.flushSoonMs || FLUSH_SOON_MS;
    this.laterMs = opts.flushLaterMs || FLUSH_LATER_MS;
    this.core = RC.create({ rooms: cat.rooms, known: cat.known, now: this.now });
    this.socks = new Map(); // relay-core conn id -> WebSocket
    this.code = null;
    this.flushT = null;
    this.flushAt = 0;
    this.route = makeRouter(this.core, (c, text) => this.send(c, text), (c) => this.closeConn(c));
    const saved = readState(ctx.storage.sql);
    if (saved && this.core.load(saved)) this.code = Object.keys(saved.classes)[0] || null;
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
    this.flush();
    await this.ctx.storage.setAlarm(this.dueAt());
    return { code: r.code, key: r.key, expiresAt: r.expiresAt };
  }

  // Accept an upgraded server socket. Returns null, or an error code (no-class, key, team, role) for the caller to send.
  accept(ws, p) {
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
    this.route(outs);
    await this.afterChange(data, outs, a.role);
  }

  async afterChange(data, outs, role) {
    let changed = false, soon = false, ended = false;
    for (const o of outs) {
      const t = o.msg.t;
      if (t === 'state' || t === 'timer' || t === 'lesson' || t === 'welcome') { changed = soon = true; if (t === 'state' && o.msg.state === 'ended') ended = true; }
      else if (t === 'team' || t === 'ack') changed = true;
    }
    if (!changed) return;
    if (!soon && role === 'pupil') soon = hasMilestone(data);
    this.dirty(soon ? this.soonMs : this.laterMs);
    if (ended) await this.ctx.storage.setAlarm(this.dueAt());
  }

  closed(ws) {
    const a = attachment(ws);
    if (!a || !this.socks.has(a.conn)) return;
    this.socks.delete(a.conn);
    this.route(this.core.disconnect(a.conn)); // online flag only: not persisted (load() marks every team offline anyway)
  }

  dirty(delay) {
    const at = this.now() + delay;
    if (this.flushT && this.flushAt <= at) return;
    if (this.flushT) clearTimeout(this.flushT);
    this.flushAt = at;
    this.flushT = setTimeout(() => { this.flushT = null; this.flush(); }, delay);
  }

  flush() {
    if (this.flushT) { clearTimeout(this.flushT); this.flushT = null; }
    if (!this.code || !this.core.hasClass(this.code)) return;
    writeState(this.ctx.storage.sql, this.core.dump());
  }

  // When the class must go: the earlier of the hard TTL and "ended + 10 min", plus a second of slack.
  dueAt() {
    const C = this.code && this.core.dump().classes[this.code];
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
    if (this.flushT) { clearTimeout(this.flushT); this.flushT = null; }
    for (const ws of this.ctx.getWebSockets()) { try { ws.close(1000, 'einde'); } catch (e) { /* gone */ } }
    this.socks.clear();
    this.code = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
