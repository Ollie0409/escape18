/* Escape 18 relay: run the class object (src/room.js) and the admin object (src/beheer.js) in Node, the way the Durable Object
   runtime does. Used by dev-server.mjs and the tests. Not part of the Worker bundle, so the timers here are allowed (S1 is about
   relay/src/).
   - NodeSql: ctx.storage.sql on node:sqlite (in memory), with rowsWritten per statement like Cloudflare's cursor.
   - FakeWs: a server socket with serializeAttachment/deserializeAttachment (2048 bytes at most, as on Cloudflare) that hands
     frames to a sink (the dev server passes a real `ws` socket's send).
   - ClassHost: one class object. hibernate: 'always' throws the Room away after EVERY event and builds a new one from storage and
     the socket attachments before the next (the hibernation harness, PLAN v3 8.2); evict() drops memory AND sockets (a restart).
     The alarm runs on a Node timer (fake time in tests: pass a clock and call fireAlarm()). */
import { createRequire } from 'node:module';
import { Room } from './src/room.js';

const require = createRequire(import.meta.url);
let DatabaseSync = null;
function sqlite() {
  if (!DatabaseSync) {
    const quiet = process.emitWarning; // node:sqlite is experimental in Node 22 and warns once; that warning is noise here
    process.emitWarning = (w, ...rest) => (String(w).includes('SQLite') ? undefined : quiet.call(process, w, ...rest));
    try { ({ DatabaseSync } = require('node:sqlite')); } finally { process.emitWarning = quiet; }
  }
  return DatabaseSync;
}

export class NodeSql {
  constructor() { this.db = new (sqlite())(':memory:'); this.rowsWritten = 0; this.statements = 0; }
  exec(q, ...args) {
    this.statements++;
    const st = this.db.prepare(q);
    if (/^\s*(SELECT|PRAGMA)/i.test(q)) {
      const rows = st.all(...args);
      return { toArray: () => rows, one: () => rows[0], rowsRead: rows.length, rowsWritten: 0 };
    }
    const r = st.run(...args);
    const n = /^\s*(INSERT|UPDATE|DELETE|REPLACE)/i.test(q) ? Number(r.changes) || 0 : 0;
    this.rowsWritten += n;
    return { toArray: () => [], one: () => undefined, rowsRead: 0, rowsWritten: n };
  }
  // Table name -> rows, for tests (DM1-style checks on what is stored).
  dump() {
    const out = {};
    for (const t of this.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all()) out[t.name] = this.db.prepare('SELECT * FROM "' + t.name + '"').all();
    return out;
  }
}

// A server-side socket stand-in. sink(text) gets every frame the relay sends; onClose(code) when the relay closes it.
export class FakeWs {
  constructor(sink, onClose, keep) { this.sink = sink || (() => {}); this.onClose = onClose || (() => {}); this.att = null; this.closedWith = null; this.sent = keep === false ? null : []; }
  send(text) { if (this.closedWith) throw new Error('closed'); if (this.sent) this.sent.push(text); this.sink(text); }
  close(code, reason) { if (this.closedWith) return; this.closedWith = { code, reason }; this.onClose(code, reason); }
  serializeAttachment(a) {
    const s = JSON.stringify(a);
    if (s.length > 2048) throw new Error('attachment over 2048 bytes');
    this.att = s;
  }
  deserializeAttachment() { return this.att ? JSON.parse(this.att) : null; }
}

export function makeCtx(opts) {
  opts = opts || {};
  const sockets = [];
  const ctx = {
    alarm: null, sockets,
    storage: {
      sql: new NodeSql(),
      async setAlarm(t) { ctx.alarm = t; if (opts.onAlarmSet) opts.onAlarmSet(t); },
      async getAlarm() { return ctx.alarm; },
      async deleteAlarm() { ctx.alarm = null; if (opts.onAlarmSet) opts.onAlarmSet(null); },
      async deleteAll() { ctx.storage.sql = new NodeSql(); ctx.alarm = null; if (opts.onAlarmSet) opts.onAlarmSet(null); }
    },
    acceptWebSocket(ws) { sockets.push(ws); },
    getWebSockets() { return sockets.filter((w) => !w.closedWith); }
  };
  return ctx;
}

// One class object with its storage and sockets. opts: {cat, now, hibernate: 'always'|false, checkpointMs, endedTtlMs, stats,
// timers: false (no Node timer for the alarm; tests call fireAlarm())}.
export class ClassHost {
  constructor(opts) {
    this.opts = opts || {};
    this.timer = null;
    this.ctx = makeCtx({ onAlarmSet: (t) => this.arm(t) });
    this.room = null;
    this.wakes = 0;
    this.chain = Promise.resolve();
  }
  roomOpts() { return { now: this.opts.now, checkpointMs: this.opts.checkpointMs, endedTtlMs: this.opts.endedTtlMs, rateSpeed: this.opts.rateSpeed, stats: this.opts.stats, secret: this.opts.secret, tellingen: this.opts.tellingen }; }
  // The Room, built on demand (after a hibernation or a restart it is rebuilt from storage and attachments).
  get() { if (!this.room) { this.room = new Room(this.ctx, this.opts.cat, this.roomOpts()); this.wakes++; } return this.room; }
  // Run one event (one at a time, like the input gate of a Durable Object), then hibernate if asked.
  run(fn) {
    const go = async () => {
      try { return await fn(this.get()); } finally {
        if (this.opts.hibernate === 'always') this.room = null;
        if (this.opts.afterRun) this.opts.afterRun(this);
      }
    };
    const p = this.chain.then(go, go);
    this.chain = p.catch(() => {});
    return p;
  }
  hibernate() { this.room = null; }
  // A restart: memory and every socket are gone; storage and the alarm stay.
  evict() {
    for (const ws of this.ctx.sockets.slice()) if (!ws.closedWith) { ws.closedWith = { code: 1006, reason: 'evicted' }; ws.onClose(1006, 'evicted'); }
    this.ctx.sockets.length = 0;
    this.room = null;
  }
  arm(t) {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (t == null || this.opts.timers === false) return;
    const now = this.opts.now ? this.opts.now() : Date.now();
    this.timer = setTimeout(() => { this.timer = null; this.fireAlarm(); }, Math.max(0, Math.min(t - now, 2 ** 31 - 1)));
    if (this.timer.unref) this.timer.unref();
  }
  async fireAlarm() { this.ctx.alarm = null; return this.run((r) => r.alarm()); }
  stop() { if (this.timer) clearTimeout(this.timer); this.timer = null; }
  live() { return !!this.get().live(); }
}
