/* Escape 18 relay: the logic of one class Durable Object (one object per class code), around live/core/relay-core.js.
   No Cloudflare imports here, so Node tests and relay/dev-server.mjs run it with a stand-in ctx; src/worker.js wraps it.

   Sleep-safe design (PLAN v3 4.3, S1 to S9). The object only works when an event comes in (a socket frame, a socket close, a
   fallback request, an RPC from the Worker, the alarm) and may hibernate between any two events:
   - S1: no setTimeout, setInterval or other waiting promise anywhere in this file or in shared.js (CI check: bench/s1-check.mjs).
   - S2: time comes from one alarm. Its deadline (hard stop 30 s after the timer reaches 0, wipe 10 minutes after the end,
     12 hours at most) follows from the class meta row; the alarm moves whenever that row is written.
   - S3: all state lives in SQLite or in socket attachments (serializeAttachment). Memory is a cache that the constructor
     rebuilds: rows first, then any newer team state that a socket attachment holds.
       table klas: one row 'klas' with the class meta (relay-core dumpMeta: state, timer, lesson, lock, limits, waiting list,
                   key and recovery hashes, recovery tries) plus the alarm time. Written at once on every meta change (rare).
       table team: one row per team (relay-core dumpTeam: score state plus the seq dedup set) plus the time of the write.
   - S4: replies go out per event; the teacher gets one compact team message per processed frame (the teacher page draws at
     most once per second itself). No coalescing timer.
   - S8: checkpoints (persist()). A new team is written at once. After that a team row is written at most once per
     CHECKPOINT_MS (90 s; S8 allows one per 60 s at most), on a frame of that team itself, and always at the end of the lesson and when its socket closes.
     In between, the latest team state is kept in the attachment of the socket that sent it, so hibernation loses nothing.
     A fallback team has no socket: changes from its events frames wait in memory (its client sends every unacked frame
     again with each request); its other changes (a name) are written at once. An eviction (restart) loses what is not in a row, so acks only cover what is in the team row: an events frame
     is acked ({t:'ack', upto, s}) once a checkpoint holds it. The client keeps every unacked frame and sends it again (after
     a reconnect, after RESEND_MS on a socket, with every request on the fallback). relay-core dedups by seq, and the dedup
     set is stored in the same row as the counts: nothing is lost and nothing counts twice.
   - S7 and VE5: the fallback is short requests only (fallback()): every request is answered at once, nothing waits.
   - VE3: at most RATE.burst frames at once per connection, refilled at RATE.perSec; more is refused ('rate'), and a
     connection that keeps flooding is closed. The bucket rides in the socket attachment (fallback clients: in memory).
   - DO16: a socket is unbound until its first frame: {t:'sleutel', key} makes it the teacher (the key must match the stored
     hash), {t:'hello', team} a team. A teacher command on any other socket is refused ('docent') and counted.
   - DM5 (F5): just before relay-core deletes the class (wipe or sweep), its onWipe hook hands over one copy; bijdrage() in
     tellingen.js turns that into the anonymous weekly counts (or nothing). erase() sends them once with opts.tellingen (an RPC
     to the counts object in the Worker) and then wipes the storage. A failed send is dropped (v3 4.2 step 6); the wipe always
     follows.
   Nothing here logs frames, keys or team ids. */
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { errorFrame } from './shared.js';
import { bijdrage } from './tellingen.js';

// S8 allows at most one team row per team per 60 s. 90 s keeps a class of 15 teams within the rows of PLAN v3 5.2 (about 340,
// measured with bench/capacity.mjs; 60 s gave about 390). Events are never lost by it: the client keeps them until acked.
export const CHECKPOINT_MS = 90000;
export const MAX_SOCKETS = 2 * P.MAX_TEAMS_UP + 10; // per class object: teams may have two tabs, plus teacher tabs
export const RATE = { burst: 10, perSec: 1, closeAfter: 30 }; // VE3: 1 frame per second on average, short bursts allowed
export const ATTACHMENT_MAX = 1900;          // bytes; Cloudflare allows 16,384 per socket attachment (docs, December 2026); small keeps every write cheap
const MAX_BUCKETS = 200;
export const FALLBACK_FRAMES = 20;           // frames per fallback request

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS klas (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS team (id TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID'
];
const UPSERT_KLAS = 'INSERT INTO klas (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v';
const UPSERT_TEAM = 'INSERT INTO team (id, v) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v';

function attachment(ws) { try { return ws.deserializeAttachment() || null; } catch (e) { return null; } }
function num(v, def) { const n = v === '' || v == null ? NaN : Number(v); return isFinite(n) && n >= 0 ? n : def; }
function json(s) { try { return JSON.parse(s); } catch (e) { return null; } }

// The stored class as {meta, teams: [dumpTeam plus at], alarm}, or null (fresh object). Also for tests and the bench.
export function readStored(sql) {
  let meta, rows;
  try { meta = sql.exec("SELECT v FROM klas WHERE k = 'klas'").toArray(); rows = sql.exec('SELECT id, v FROM team').toArray(); } catch (e) { return null; }
  if (!meta.length) return null;
  const m = json(meta[0].v);
  if (!m || !m.d) return null;
  return { meta: m.d, alarm: m.alarm == null ? null : m.alarm, teams: rows.map((r) => json(r.v)).filter((x) => x && x.d).map((x) => Object.assign({ at: x.at }, x.d)) };
}

export class Room {
  // cat: {rooms(slug), questions(slug), known(slug), wedstrijd(slug)} from shared.catalogIndex.
  // opts: {now, checkpointMs, endedTtlMs, rateSpeed, stats} (tests and the bench; the first three also come from Worker vars;
  // rateSpeed multiplies the refill of the rate limit, only for the capacity measurement that runs time faster).
  // stats (optional): an object whose counters the room increases (wakes, rows written, events handled).
  // secret: CODE_GEHEIM, for the check characters of the recovery code (DO16).
  constructor(ctx, cat, opts) {
    opts = opts || {};
    this.ctx = ctx;
    this.now = opts.now || (() => Date.now());
    this.checkpointMs = num(opts.checkpointMs, CHECKPOINT_MS);
    this.rateSpeed = num(opts.rateSpeed, 1) || 1;
    this.stats = opts.stats || null;
    this.tellingen = typeof opts.tellingen === 'function' ? opts.tellingen : null; // DM5: async (contribution) => void
    this.geteld = false; // set when the counts of this class were already sent (a marker row, so a crash before the wipe cannot count it twice)
    this.telling = null; // the contribution of the class being wiped, sent once by erase()
    this.core = RC.create({ rooms: cat.rooms, questions: cat.questions, known: cat.known, wedstrijd: cat.wedstrijd, proef: cat.proef, product: cat.product, now: this.now, endedTtlMs: num(opts.endedTtlMs, 0) || undefined, secret: typeof opts.secret === 'string' ? opts.secret : '',
      onWipe: (klas) => { if (this.geteld) return; const r = bijdrage(klas, cat); this.telling = r.b || null; this.count(r.b ? 'tellingKlaar' : 'tellingNiet'); } });
    this.code = null;
    this.socks = new Map();   // relay-core conn -> WebSocket
    this.connOf = new Map();  // WebSocket -> relay-core conn (null while unbound)
    this.saved = new Map();   // team id -> {v, seqs, at}: what the team row holds
    this.held = new Map();    // team id -> v: newer team state than its row, held in a socket attachment or by its fallback client
    this.metaV = 0;           // relay-core metaRev of the stored meta row
    this.alarmAt = null;      // the alarm time in the stored meta row
    this.buckets = new Map(); // 'h:<team|docent>' -> rate bucket of a fallback client (memory only)
    this.http = null;         // the fallback request being answered: {conn, msgs}
    this.count('wakes');
    this.restore();
  }

  count(k, n) { if (this.stats) this.stats[k] = (this.stats[k] || 0) + (n == null ? 1 : n); }
  sql(q, ...args) {
    const c = this.ctx.storage.sql.exec(q, ...args);
    if (this.stats) { this.count('sqlStatements'); this.count('rowsWritten', c.rowsWritten || 0); }
    return c;
  }

  // ---------- rebuild after a wake-up (S3) ----------
  restore() {
    const st = readStored(this.ctx.storage.sql);
    if (!st) return;
    const best = new Map();
    for (const d of st.teams) {
      best.set(d.team.team, d);
      this.saved.set(d.team.team, { v: d.v || 0, seqs: d.seqs, at: d.at || 0 });
    }
    const sockets = this.ctx.getWebSockets();
    for (const ws of sockets) { // newer team state that never reached a row (S8): it rode along in the socket attachment
      const a = attachment(ws);
      const d = a && a.st;
      if (d && d.team && P.TEAM_RE.test(d.team.team) && (!best.has(d.team.team) || (d.v || 0) > (best.get(d.team.team).v || 0))) {
        best.set(d.team.team, d);
        this.held.set(d.team.team, d.v || 0);
      }
    }
    if (!this.core.loadClass(st.meta, Array.from(best.values()))) return;
    this.code = st.meta.cls.code;
    try { this.geteld = this.ctx.storage.sql.exec("SELECT 1 FROM klas WHERE k = 'geteld'").toArray().length > 0; } catch (e) { this.geteld = false; }
    this.metaV = this.core.metaRev(this.code);
    this.alarmAt = st.alarm;
    for (const ws of sockets) this.rehydrate(ws);
  }

  rehydrate(ws) {
    const a = attachment(ws);
    if (!a || a.code !== this.code) { this.closeWs(ws, 4012, 'opnieuw'); return; }
    if (!a.role) { this.connOf.set(ws, null); return; } // unbound: still waiting for its first frame
    const r = a.role === 'teacher'
      ? this.core.connect(a.code, { role: 'teacher', keyHash: a.kh, resume: true })
      : this.core.connect(a.code, { role: 'pupil', team: a.team, resume: a.hello === true, waiting: a.waiting === true });
    if (!r.ok) { // the key was replaced (recovery) or the class is gone
      try { ws.send(errorFrame(r.err === 'key' ? 'taken' : r.err)); } catch (e) { /* gone */ }
      this.closeWs(ws, 1000, 'geweigerd');
      return;
    }
    if (a.role === 'pupil' && a.hello && !r.resumed) { this.closeWs(ws, 4012, 'opnieuw'); return; } // team unknown: say hello again
    this.socks.set(r.conn, ws);
    this.connOf.set(ws, r.conn);
  }

  closeWs(ws, code, why) { try { ws.close(code, why); } catch (e) { /* already closed */ } }
  live() { return !!(this.code && this.core.hasClass(this.code)); }

  // ---------- RPC from the Worker ----------
  // args: {code, lesson, minutes, mode, tellen, oefen, proef, onderzoek, lescode}. Returns {code, key, recovery, expiresAt} or {err}.
  // The live mode itself has no research flag (DM3). proef: the Worker checked a key for a pilot trial lesson; onderzoek: the
  // teacher's choice to let the lesson send its own pilot research data (only in a proef class).
  async createClass(args) {
    this.count('rpc');
    args = args || {};
    if (this.live()) return { err: 'taken' };
    let r;
    try { r = this.core.createClass({ code: args.code, lesson: args.lesson, minutes: args.minutes, mode: args.mode, tellen: args.tellen !== false, oefen: args.oefen === true, proef: args.proef === true, onderzoek: args.onderzoek === true, lescode: args.lescode }); }
    catch (e) { const m = e && e.message; return { err: ['les', 'mode', 'wedstrijd', 'proef', 'lescode'].indexOf(m) >= 0 ? m : 'code' }; }
    this.code = r.code;
    for (const q of SCHEMA) this.sql(q);
    await this.writeMeta();
    return { code: r.code, key: r.key, recovery: r.recovery, expiresAt: r.expiresAt };
  }

  // DO16: "Les overnemen". Returns {key} or {error, left?, until?}.
  async recover(recovery) {
    this.count('rpc');
    if (!this.live()) return { error: 'no-class' };
    const r = this.core.recover(this.code, recovery);
    await this.after(r.ok ? r.outs : [], {});
    return r.ok ? { key: r.key } : { error: r.err, left: r.left, until: r.until };
  }

  // ---------- sockets ----------
  // An upgraded server socket for this class. Returns null, or an error code for the caller to send.
  accept(ws, code) {
    this.count('accepts');
    if (!this.live() || P.normCode(code) !== this.code) return 'no-class';
    const open = this.ctx.getWebSockets().filter((w) => w.readyState === undefined || w.readyState === 1);
    if (open.length >= MAX_SOCKETS) {
      // A socket that never said who it is makes room first (the oldest one). None left: 'druk' is not final for the client, which
      // tries again and then moves to the fallback; a known team or the teacher is never locked out of a running lesson.
      const idle = open.map((w) => ({ w, a: attachment(w) })).filter((x) => !x.a || !x.a.role).sort((x, y) => ((x.a && x.a.at) || 0) - ((y.a && y.a.at) || 0))[0];
      if (!idle) return 'druk';
      this.closeWs(idle.w, 4013, 'plaats maken');
    }
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ code: this.code, role: null, at: this.now() });
    this.connOf.set(ws, null);
    return null;
  }

  // Token bucket (VE3): b = {tk, at, rf}. Returns true when the frame may be handled; updates b in place.
  take(b) {
    const t = this.now();
    b.tk = Math.min(RATE.burst, b.tk + ((t - b.at) / 1000) * RATE.perSec * this.rateSpeed);
    b.at = t;
    if (b.tk >= 1) { b.tk -= 1; return true; }
    b.rf++;
    this.count('rateRefused');
    return false;
  }
  fresh() { return { tk: RATE.burst, at: this.now(), rf: 0 }; }
  // A socket keeps its bucket in its attachment, so it survives hibernation (S3). a: its attachment (written back here).
  allowWs(ws, a) {
    const b = a.rl || this.fresh();
    const ok = this.take(b);
    a.rl = b;
    ws.serializeAttachment(a);
    return ok;
  }
  // A fallback client has no socket: its bucket lives in memory (a fresh one after a wake-up; its requests are 3 s or more apart).
  allow(key) {
    let b = this.buckets.get(key);
    if (!b) {
      if (this.buckets.size >= MAX_BUCKETS) this.buckets.clear(); // team ids are the client's choice: never let this map grow without end
      b = this.fresh(); this.buckets.set(key, b);
    }
    return this.take(b);
  }

  async message(ws, data) {
    this.count('messages');
    const a = attachment(ws);
    if (!a || !this.live() || a.code !== this.code || !this.connOf.has(ws)) { this.closeWs(ws, 4012, 'opnieuw'); return; }
    if (typeof data !== 'string') { try { ws.send(errorFrame('bad-frame')); } catch (e) { /* gone */ } return; }
    if (!this.allowWs(ws, a)) {
      try { ws.send(errorFrame('rate')); } catch (e) { /* gone */ }
      if (a.rl.rf >= RATE.closeAfter) this.closeWs(ws, 4008, 'te veel');
      return;
    }
    let conn = this.connOf.get(ws);
    if (conn == null) {
      const p = P.parseFrame(data);
      if (!p.ok) { try { ws.send(errorFrame('bad-frame')); } catch (e) { /* gone */ } return; }
      const m = p.msg;
      if (m.t === 'sleutel') { // DO16: the teacher key in the first frame, never in the URL
        const r = this.core.connect(this.code, { role: 'teacher', key: m.key });
        if (!r.ok) { this.count('keyRefused'); try { ws.send(errorFrame('key')); } catch (e) { /* gone */ } this.closeWs(ws, 1000, 'geweigerd'); return; }
        ws.serializeAttachment({ code: this.code, role: 'teacher', kh: r.keyHash, rl: a.rl });
        this.bind(ws, r.conn);
        return;
      }
      if (m.t === 'hello' && typeof m.team === 'string' && P.TEAM_RE.test(m.team)) {
        const r = this.core.connect(this.code, { role: 'pupil', team: m.team });
        if (!r.ok) { try { ws.send(errorFrame(r.err)); } catch (e) { /* gone */ } this.closeWs(ws, 1000, 'geweigerd'); return; }
        ws.serializeAttachment({ code: this.code, role: 'pupil', team: m.team, hello: false, rl: a.rl });
        this.bind(ws, r.conn);
        conn = r.conn;
      } else {
        const refused = P.TEACHER_ONLY.indexOf(m.t) >= 0;
        if (refused) { this.count('teacherRefused'); this.core.countRefused(this.code); }
        try { ws.send(errorFrame(refused ? 'docent' : m.t === 'hello' ? 'team' : 'role')); } catch (e) { /* gone */ }
        if (!refused) this.closeWs(ws, 1000, 'geweigerd');
        return;
      }
    }
    await this.handle(conn, data, ws);
  }

  bind(ws, conn) { this.socks.set(conn, ws); this.connOf.set(ws, conn); }

  async closed(ws) {
    this.count('closes');
    const a = attachment(ws);
    let conn = this.connOf.get(ws);
    this.connOf.delete(ws);
    if (!this.live()) return;
    if (a && a.st && a.code === this.code) this.core.loadTeam(this.code, a.st); // newest state of this team, if a wake missed it
    if (conn == null && a && a.role === 'pupil' && a.hello && a.code === this.code) {
      // Woken by this close: the runtime may no longer list the closing socket, so it was not rebuilt. Rebuild it to close it.
      const r = this.core.connect(this.code, { role: 'pupil', team: a.team, resume: true });
      if (r.ok && r.resumed) conn = r.conn;
    }
    let outs = [];
    if (conn != null) { this.socks.delete(conn); outs = this.core.disconnect(conn); }
    await this.after(outs, { closeTeam: a && a.role === 'pupil' ? a.team : null });
  }

  // ---------- one frame, from a socket or a fallback request ----------
  async handle(conn, data, ws, fallback) {
    const outs = this.core.receive(conn, data);
    const team = this.core.teamOf(conn);
    if (ws && team) {
      const welcomed = outs.some((o) => o.to === conn && o.msg.t === 'welcome');
      const waiting = outs.some((o) => o.to === conn && o.msg.t === 'wait');
      if (welcomed || waiting) {
        const a = attachment(ws) || {};
        if (welcomed) { a.hello = true; delete a.waiting; } else a.waiting = true;
        ws.serializeAttachment(a);
      }
    }
    // On the fallback only events frames may wait in memory: the client sends those again until they are acked, but not a
    // hello. That is written at once.
    let held = false;
    if (fallback === true) { const p = P.parseFrame(data); held = p.ok && p.msg.t === 'events'; }
    await this.after(outs, { team, ws, fallback: held });
  }

  // After every event: store what must be stored (meta at once, team checkpoints per S8), then send. ctx: {team, ws, closeTeam}.
  async after(outs, ctx) {
    if (!this.live()) { // the teacher wiped the class ("Nu wissen")
      this.route(outs);
      await this.erase();
      return;
    }
    const written = await this.persist(ctx);
    // An ack from relay-core only goes out when the team row already holds that seq; the others come with the checkpoint.
    this.route(outs.filter((o) => {
      if (o.msg.t !== 'ack') return true;
      const s = this.saved.get(this.core.teamOf(o.to));
      return !!(s && this.core.seqSeen(s.seqs, o.msg.seq));
    }));
    for (const id of written) this.ackTeam(id);
  }

  ackTeam(id) {
    const s = this.saved.get(id);
    if (!s || !s.seqs || (!s.seqs.h && !s.seqs.s.length)) return; // nothing to ack yet (a new team)
    const text = P.encodeFrame({ t: 'ack', upto: s.seqs.h, s: s.seqs.s });
    for (const c of this.core.conns(this.code, 'pupils')) if (this.core.teamOf(c) === id) this.deliver(c, text);
  }

  // S8. A team row is written: when the team is new, at the end of the lesson, when its socket closes, and on a frame of that
  // team itself once CHECKPOINT_MS has passed since its last row. Otherwise its newest state stays with the team: in the
  // attachment of its socket, or (fallback, no socket) in memory, while its client keeps sending the frames that are not acked
  // yet with every request. Another team's event never writes a row for this team.
  async persist(ctx) {
    ctx = ctx || {};
    if (this.core.metaRev(this.code) !== this.metaV) await this.writeMeta();
    const t = this.now(), ended = this.core.exportClass(this.code).cls.state === 'ended', written = [];
    for (const id of this.core.teamIds(this.code)) {
      const v = this.core.teamRev(this.code, id), s = this.saved.get(id);
      if (s && s.v === v) continue;
      const own = id === ctx.team;
      let write = !s || ended || id === ctx.closeTeam || (own && t - s.at >= this.checkpointMs);
      if (!write && own) write = !(ctx.ws ? this.keepInAttachment(id, ctx.ws) : ctx.fallback && this.held.set(id, v));
      else if (!write) write = this.held.get(id) !== v; // changed, but nobody holds it (not expected): store it
      if (write) { this.writeTeam(id); written.push(id); }
    }
    return written;
  }

  // Between checkpoints the latest team state rides in the attachment of the socket that sent it (S3, S8). False when that is
  // not possible (no socket, or the state is too large for an attachment): then the caller writes the row.
  keepInAttachment(id, ws) {
    if (!ws) return false;
    const a = attachment(ws);
    if (!a || a.team !== id) return false;
    a.st = this.core.dumpTeam(this.code, id);
    if (JSON.stringify(a).length > ATTACHMENT_MAX) return false;
    ws.serializeAttachment(a);
    this.held.set(id, a.st.v);
    return true;
  }

  writeTeam(id) {
    const d = this.core.dumpTeam(this.code, id);
    if (!d) return;
    const t = this.now();
    this.sql(UPSERT_TEAM, id, JSON.stringify({ d, at: t }));
    this.saved.set(id, { v: d.v, seqs: d.seqs, at: t });
    this.held.delete(id);
    this.count('teamRows');
    for (const ws of this.ctx.getWebSockets()) { // the row holds it now: drop the copies in attachments
      const a = attachment(ws);
      if (a && a.team === id && a.st) { delete a.st; ws.serializeAttachment(a); }
    }
  }

  // The meta row, and the alarm on the earliest deadline (S2). The alarm time is stored in the same row.
  async writeMeta() {
    const d = this.core.dumpMeta(this.code);
    const due = this.core.deadline(this.code);
    if (due != null && due !== this.alarmAt) { await this.ctx.storage.setAlarm(due); this.alarmAt = due; this.count('alarmsSet'); }
    this.sql(UPSERT_KLAS, 'klas', JSON.stringify({ d, alarm: this.alarmAt }));
    this.metaV = d.v;
    this.count('metaRows');
  }

  deliver(conn, text) {
    if (this.http && conn === this.http.conn) { this.http.msgs.push(text); return; }
    const ws = this.socks.get(conn);
    if (!ws) return;
    try { ws.send(text); } catch (e) { /* closing: webSocketClose follows */ }
  }

  // relay-core outputs to sockets (and to the fallback request being answered). Each output is encoded once.
  route(outs) {
    for (const o of outs || []) {
      const ids = this.core.conns(o.code, o.to);
      if (!ids.length) continue;
      const text = P.encodeFrame(o.msg);
      for (const c of ids) {
        this.deliver(c, text);
        if (o.close) {
          const ws = this.socks.get(c);
          this.socks.delete(c);
          if (ws) { this.connOf.delete(ws); this.closeWs(ws, 1000, 'einde'); }
        }
      }
    }
  }

  // ---------- fallback (VE5, S7): short requests, answered at once ----------
  // kind 'zend' (frames sent by the client) or 'stand' (the current state). who: {team} or {key}. Returns {status, body}.
  async fallback(kind, who, frames) {
    this.count('fallback');
    const reply = (status, obj) => ({ status, body: JSON.stringify(obj) });
    if (!this.live()) return reply(200, { error: 'no-class' });
    const teacher = typeof who.key === 'string';
    // The bucket is charged to whoever the request proves to be: a wrong key must not use up the teacher's bucket (anyone with
    // the class code could then starve the teacher's fallback), so it goes into one shared bucket for refused keys.
    const r = teacher
      ? this.core.connect(this.code, { role: 'teacher', key: who.key, transient: true, resume: true })
      : this.core.connect(this.code, { role: 'pupil', team: who.team, transient: true, resume: true });
    if (!r.ok) {
      if (r.err === 'key') this.count('keyRefused');
      if (!this.allow('h:fout')) return reply(429, { error: 'rate' });
      return reply(200, { error: r.err });
    }
    if (!this.allow('h:' + (teacher ? 'docent' : who.team))) { this.core.drop(r.conn); return reply(429, { error: 'rate' }); }
    const H = this.http = { conn: r.conn, msgs: [] };
    try {
      if (kind === 'zend') {
        for (const f of (Array.isArray(frames) ? frames : []).slice(0, FALLBACK_FRAMES)) {
          if (!f || typeof f !== 'object' || f.t === 'sleutel') continue;
          await this.handle(r.conn, JSON.stringify(f), null, true);
          if (!this.live()) break;
        }
      }
      if (this.live()) {
        for (const o of this.core.stand(r.conn)) H.msgs.push(P.encodeFrame(o.msg));
        const s = !teacher && this.saved.get(who.team);
        if (s && s.seqs) H.msgs.push(P.encodeFrame({ t: 'ack', upto: s.seqs.h, s: s.seqs.s }));
      }
    } finally {
      this.http = null;
      if (this.live()) this.core.drop(r.conn);
    }
    return { status: 200, body: '{"msgs":[' + H.msgs.join(',') + ']}' };
  }

  // ---------- the alarm (S2, DM2, DO8) ----------
  async alarm() {
    this.count('alarms');
    if (!this.live()) { await this.erase(); return; }
    const outs = this.core.tick();
    if (!this.live()) { this.route(outs); await this.erase(); return; }
    this.alarmAt = null; // this alarm is used up: a meta write below sets the next one
    await this.after(outs, {});
    const due = this.core.deadline(this.code);
    if (this.alarmAt == null && due != null) { // nothing changed (an early wake): the same deadline again
      const at = Math.max(due, this.now() + 1000);
      await this.ctx.storage.setAlarm(at); this.alarmAt = at; this.count('alarmsSet');
    }
  }

  // DM2: all storage gone, every socket closed. The class code then answers no-class ("Deze les bestaat niet meer").
  // DM5: first the anonymous counts of this class, once, if relay-core handed them over (wipe or sweep) and they count.
  async erase() {
    const t = this.telling;
    this.telling = null;
    if (t && this.tellingen) {
      try {
        this.sql(UPSERT_KLAS, 'geteld', '1'); // the marker first: at most once, even when the wipe below is interrupted
        await this.tellingen(t); this.count('tellingVerstuurd'); } catch (e) { this.count('tellingMislukt'); /* lapses (v3 4.2) */ }
    }
    for (const ws of this.ctx.getWebSockets()) this.closeWs(ws, 1000, 'einde');
    this.socks.clear();
    this.connOf.clear();
    this.saved.clear();
    this.held.clear();
    this.buckets.clear();
    this.code = null;
    this.metaV = 0;
    this.alarmAt = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    this.count('wipes');
  }
}
