/* Escape 18 relay: helpers shared by worker.js (Cloudflare) and dev-server.mjs (Node).
   Pure functions only: no I/O, no logging. Frame contents are never logged anywhere in the relay. */
import P from '../../live/core/protocol.js';

export const MAX_BODY = 2048; // POST /api/class body limit (bytes)
export const CREATE_LIMIT = 20, CREATE_WINDOW_MS = 10 * 60 * 1000; // classes per IP per window (best-effort, per isolate)
export const CREATE_GLOBAL = 300, CREATE_GLOBAL_WINDOW_MS = 60 * 1000; // all callers together, per isolate
export const DEFAULT_ORIGINS = ['https://ollie0409.github.io', 'http://localhost', 'http://127.0.0.1'];

// Parse a comma separated origin list (wrangler var ALLOWED_ORIGINS). Falls back to DEFAULT_ORIGINS.
export function originList(s) {
  const list = String(s || '').split(',').map((x) => x.trim().replace(/\/+$/, '')).filter(Boolean);
  return list.length ? list : DEFAULT_ORIGINS.slice();
}

// An origin is allowed when it equals a list entry, or equals an entry plus a port (http://localhost -> http://localhost:5173).
export function originAllowed(origin, list) {
  if (typeof origin !== 'string' || !origin) return false;
  return list.some((e) => origin === e || (origin.startsWith(e + ':') && /^\d{1,5}$/.test(origin.slice(e.length + 1))));
}

export function corsHeaders(origin, methods) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': methods || 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

// Body of POST /api/class -> {lesson, minutes, research, mode} or null. Unknown fields are dropped.
// mode is passed on only when it is a string (relay-core checks the value and refuses wedstrijd for lessons without the flag).
export function parseCreateBody(text) {
  if (typeof text !== 'string' || text.length > MAX_BODY) return null; // body readers already cap the bytes
  let b;
  try { b = JSON.parse(text); } catch (e) { return null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const lesson = typeof b.lesson === 'string' ? b.lesson : '';
  if (!P.SLUG_RE.test(lesson)) return null;
  const out = { lesson, research: b.research === true };
  if (typeof b.minutes === 'number' || typeof b.minutes === 'string') out.minutes = Number(b.minutes);
  if (typeof b.mode === 'string') out.mode = b.mode.slice(0, 20);
  else if (b.mode !== undefined && b.mode !== null) return null;
  return out;
}

// Query of /ws?code=..&role=..&key=..|team=.. -> connect params for relay-core.
export function wsParams(searchParams) {
  const role = searchParams.get('role');
  return {
    code: P.normCode(searchParams.get('code') || ''),
    role: role === 'teacher' || role === 'pupil' ? role : String(role || ''),
    key: role === 'teacher' ? String(searchParams.get('key') || '') : undefined,
    team: role === 'pupil' ? String(searchParams.get('team') || '') : undefined
  };
}

// Catalog -> {rooms(slug), known(slug), wedstrijd(slug)}. Only slugs in the catalog are known (relay-core then refuses others);
// wedstrijd(slug) is true only for lessons with wedstrijd: true in the catalog.
export function catalogIndex(cat) {
  const map = new Map(), contest = new Set();
  ((cat && cat.lessons) || []).forEach((l) => {
    if (l && typeof l.slug === 'string') {
      map.set(l.slug, (l.rooms || []).map((r) => r.id));
      if (l.wedstrijd === true) contest.add(l.slug);
    }
  });
  return { rooms: (slug) => map.get(slug) || [], known: (slug) => map.has(slug), wedstrijd: (slug) => contest.has(slug), size: map.size };
}

// Route relay-core outputs to sockets. send(conn, text) and close(conn) are host callbacks.
// Each output is encoded once, whatever the number of receivers.
// Teacher updates are coalesced (architecture.html: "relay coalesces teacher updates to max 2/s"): a 'team' output for the teacher
// is not sent at once but kept per team (the latest state wins) and flushed per class at most every intervalMs (default 500 ms).
// The first update after a quiet period goes out immediately, so a single join or answer still feels instant. Everything else
// (state, timer, lesson, acks, errors, welcomes) is sent unchanged. Pending updates are dropped when the class is closed.
// route.flush() sends everything pending now, route.stop() cancels the timers (host shutdown, class deleted).
// opts: {intervalMs, now, setTimer, clearTimer, coalesce:false to switch it off}.
export const TEAM_INTERVAL_MS = 500;
export function makeRouter(core, send, close, opts) {
  opts = opts || {};
  const interval = opts.intervalMs == null ? TEAM_INTERVAL_MS : opts.intervalMs;
  const now = opts.now || (() => Date.now());
  const setT = opts.setTimer || ((f, ms) => setTimeout(f, ms));
  const clearT = opts.clearTimer || ((t) => clearTimeout(t));
  const coalesce = opts.coalesce !== false && interval > 0;
  const per = new Map(); // class code -> {last, timer, pending: Map(team id -> text)}

  function state(code) {
    let S = per.get(code);
    if (!S) { S = { last: -Infinity, timer: null, pending: new Map() }; per.set(code, S); }
    return S;
  }
  function flushClass(code) {
    const S = per.get(code);
    if (!S) return;
    if (S.timer != null) { clearT(S.timer); S.timer = null; }
    if (!S.pending.size) return;
    S.last = now();
    const texts = Array.from(S.pending.values());
    S.pending.clear();
    const ids = core.conns(code, 'teacher');
    for (const text of texts) for (const c of ids) send(c, text);
  }
  function drop(code) {
    const S = per.get(code);
    if (S && S.timer != null) clearT(S.timer);
    per.delete(code);
  }

  function route(outs) {
    for (const o of outs || []) {
      if (coalesce && o.msg && o.msg.t === 'team' && o.to === 'teacher' && !o.close && o.msg.team) {
        const S = state(o.code);
        S.pending.set(o.msg.team.team, P.encodeFrame(o.msg));
        const wait = S.last + interval - now();
        if (wait <= 0) flushClass(o.code);
        else if (S.timer == null) S.timer = setT(() => { S.timer = null; flushClass(o.code); }, wait);
        continue;
      }
      const ids = core.conns(o.code, o.to);
      if (o.close) drop(o.code);
      if (!ids.length) continue;
      const text = P.encodeFrame(o.msg);
      for (const c of ids) {
        send(c, text);
        if (o.close) close(c);
      }
    }
  }
  route.flush = () => { for (const code of Array.from(per.keys())) flushClass(code); };
  route.stop = () => { for (const code of Array.from(per.keys())) drop(code); };
  return route;
}

// Best-effort fixed-window rate limiter, in memory only (no persistence, so nothing about a caller outlives the isolate). A key
// (an IP) is dropped at the first call after its window is over, so it stays in memory about one window, not for the isolate's life.
// check(key) -> 0 when allowed, else the seconds to wait. At most maxKeys keys are kept (oldest dropped first), so a flood of
// different keys cannot grow memory. Keys are never logged. Each Worker isolate has its own map: a limit per isolate, not global.
export function makeRateLimiter(opts) {
  const limit = opts.limit, windowMs = opts.windowMs, maxKeys = opts.maxKeys || 2000;
  const now = opts.now || (() => Date.now());
  const map = new Map();
  check.size = () => map.size; // for tests: how many keys (IPs) are in memory now
  return check;
  function check(key) {
    const t = now();
    // Forget every key whose window is over (an IP is then no longer in memory). The map is in order of start (a key is only
    // ever inserted with start = now), so the expired ones are at the front: stop at the first one still running.
    for (const [k, v] of map) { if (t - v.start >= windowMs) map.delete(k); else break; }
    let e = map.get(key);
    if (!e) {
      if (map.size >= maxKeys) map.delete(map.keys().next().value);
      e = { start: t, count: 0 };
      map.set(key, e);
    }
    if (e.count >= limit) return Math.max(1, Math.ceil((e.start + windowMs - t) / 1000));
    e.count++;
    return 0;
  }
}

// One error frame as text (used when a connect is refused before relay-core has a conn).
export function errorFrame(code) { return P.encodeFrame({ t: 'error', code }); }

export function jsonHeaders(extra) { return Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {}); }

/* ---------- long-polling (fase 3): the same frames over plain HTTP, for networks that block WebSockets ----------
   Routes (same host as /ws, same auth in the query: code + role + key | team, exactly as /ws):
   - POST /api/poll?code=..&role=..&key=..|team=..[&sid=..]  body (text/plain, so no CORS preflight): {frames:[...], since?, close?}
       Without sid a session is opened (relay-core connect: the same refusals as a socket, as {error}). The frames go through
       relay-core one by one, exactly like socket frames (seq dedup, acks only after the store in room.js). Answer:
       {sid, msgs:[{id, m}]}: every message for this session not yet confirmed. close: true ends the session at once.
   - GET  /api/poll?code=..&role=..&key=..|team=..&sid=..&since=N[&hold=ms]
       Confirms every message up to id N (they are dropped), then answers as soon as there is a new message (after a short batch
       delay), or after hold ms (at most POLL_HOLD_MS) with an empty list. {end: true}: the relay closed the session (class gone).
   - GET  /api/poll?probe=1 -> {ok: true}: reachability check for the teacher screen; never touches a class.
   Errors are JSON {error}: 'sid' (unknown or foreign session: open a new one), 'rate' (429), and the socket refusals
   (no-class, key, team, role, full). Message ids grow per session, so a lost answer is simply sent again on the next request
   and the client drops ids it already has. Sessions live in memory only: after an eviction the client gets 'sid', opens a new
   session and says hello again (the relay already stored everything it acked). Polls change no class state, so they never
   write a row. Nothing here logs frames, keys or team ids. */
export const POLL_HOLD_MS = 20000;   // a GET waits at most this long for a message
export const POLL_TTL_MS = 45000;    // a session without any request for this long is closed (the team goes offline)
export const POLL_BATCH_MS = 40;     // a waiting GET collects messages for this long before it answers (fewer requests)
export const POLL_MAX_OUT = 400;     // unconfirmed messages per session; more: the session is dropped and the client starts again
export const POLL_MAX_BYTES = 1024 * 1024; // ... and at most this many bytes (a snapshot can be large); more: the session is dropped
export const POLL_MAX_FRAMES = 50;   // frames per POST
export const POLL_BODY_MAX = 256 * 1024; // POST body cap (bytes); a frame itself stays under P.MAX_FRAME
export const POLL_RATE = 300, POLL_RATE_WINDOW_MS = 60 * 1000; // requests per session per window (a normal client needs < 60)
export const POLL_OPEN_LIMIT = 600, POLL_OPEN_WINDOW_MS = 10 * 60 * 1000; // new sessions per IP (Worker front, a school shares one IP)

function sameAuth(a, p) {
  return a.code === p.code && a.role === p.role && (a.role === 'teacher' ? a.key === p.key : a.team === p.team);
}

// One hub per relay host (dev-server) or per class object (room.js).
// opts: {connect(p) -> {conn} | {err}, receive(conn, text) -> void | Promise, disconnect(conn), now, setTimer, clearTimer,
//        holdMs, ttlMs, batchMs, maxOut, rate}
// The host's router sends to a poll conn with hub.push(conn, text) and closes it with hub.close(conn).
export function makePollHub(opts) {
  const now = opts.now || (() => Date.now());
  const setT = opts.setTimer || ((f, ms) => setTimeout(f, ms));
  const clearT = opts.clearTimer || ((t) => clearTimeout(t));
  const holdMax = opts.holdMs == null ? POLL_HOLD_MS : opts.holdMs;
  const ttl = opts.ttlMs == null ? POLL_TTL_MS : opts.ttlMs;
  const batch = opts.batchMs == null ? POLL_BATCH_MS : opts.batchMs;
  const maxOut = opts.maxOut || POLL_MAX_OUT;
  const maxBytes = opts.maxBytes || POLL_MAX_BYTES;
  const rate = opts.rate || POLL_RATE;
  const sessions = new Map(); // sid -> session
  const byConn = new Map();   // relay-core conn -> session
  const stats = { requests: 0, gets: 0, posts: 0, opened: 0, held: 0 };
  let sweepT = null;

  const reply = (status, obj) => ({ status, body: typeof obj === 'string' ? obj : JSON.stringify(obj) });
  function trim(S, since) { if (typeof since === 'number' && isFinite(since)) while (S.out.length && S.out[0].id <= since) S.bytes -= S.out.shift().text.length; }
  function body(S, end) {
    const list = S.out.map((e) => { e.handed = true; return '{"id":' + e.id + ',"m":' + e.text + '}'; });
    return '{"sid":"' + S.sid + '","msgs":[' + list.join(',') + ']' + (end ? ',"end":true' : '') + '}';
  }
  function forget(S) {
    sessions.delete(S.sid);
    if (byConn.get(S.conn) === S) byConn.delete(S.conn);
    const w = S.waiter;
    S.waiter = null;
    if (w) { clearT(w.holdT); if (w.wakeT != null) clearT(w.wakeT); }
    return w;
  }
  // End a session from this side (idle, overflow, close: true): the team goes offline in relay-core like a closed socket.
  function drop(S) {
    const w = forget(S);
    if (w) w.resolve(reply(200, { error: 'sid' }));
    if (!S.closed) { S.closed = true; opts.disconnect(S.conn); }
  }
  function answer(S) {
    const w = S.waiter;
    if (!w) return;
    S.waiter = null;
    clearT(w.holdT);
    if (w.wakeT != null) clearT(w.wakeT);
    S.last = now();
    w.resolve(reply(200, body(S, S.closed)));
    if (S.closed) forget(S);
  }
  function wake(S) {
    const w = S.waiter;
    if (!w || w.wakeT != null) return;
    w.wakeT = setT(() => { w.wakeT = null; if (S.waiter === w && (S.closed || S.out.some((e) => !e.handed))) answer(S); }, batch);
  }
  function limited(S) {
    const t = now();
    if (t - S.rate.start >= POLL_RATE_WINDOW_MS) S.rate = { start: t, n: 0 };
    return ++S.rate.n > rate;
  }
  function sweep() {
    const t = now();
    for (const S of Array.from(sessions.values())) {
      if (S.waiter) continue;
      if (t - S.last >= ttl) { if (S.closed) forget(S); else drop(S); }
    }
  }
  function arm() {
    if (sweepT != null || !sessions.size) return;
    sweepT = setT(() => { sweepT = null; sweep(); arm(); }, Math.max(1000, Math.round(ttl / 3)));
  }

  async function post(q, p, sid, text) {
    stats.posts++;
    let b = {};
    if (text) { try { b = JSON.parse(text); } catch (e) { return reply(400, { error: 'bad-frame' }); } }
    if (!b || typeof b !== 'object' || Array.isArray(b)) return reply(400, { error: 'bad-frame' });
    let S;
    if (!sid) {
      if (b.close === true) return reply(200, { ok: true });
      const r = opts.connect(p);
      if (!r || r.err) return reply(200, { error: (r && r.err) || 'no-class' });
      S = { sid: P.randomString(24), conn: r.conn, auth: { code: p.code, role: p.role, key: p.key, team: p.team }, out: [], bytes: 0, nextId: 1, waiter: null,
        closed: false, last: now(), rate: { start: now(), n: 0 } };
      sessions.set(S.sid, S);
      byConn.set(S.conn, S);
      stats.opened++;
      arm();
    } else {
      S = sessions.get(sid);
      if (!S || !sameAuth(S.auth, p)) return reply(200, { error: 'sid' });
    }
    if (limited(S)) return reply(429, { error: 'rate' });
    S.last = now();
    if (b.close === true) { drop(S); return reply(200, { ok: true }); }
    trim(S, b.since);
    const frames = Array.isArray(b.frames) ? b.frames.slice(0, POLL_MAX_FRAMES) : [];
    for (const f of frames) {
      if (S.closed) break;
      await opts.receive(S.conn, typeof f === 'string' ? f : JSON.stringify(f));
    }
    if (!sessions.has(S.sid)) return reply(200, S.closed && S.out.length ? body(S, true) : { error: 'sid' });
    const res = reply(200, body(S, S.closed));
    if (S.closed && !S.waiter) forget(S);
    return res;
  }

  function get(q, p, sid) {
    stats.gets++;
    const S = sessions.get(sid);
    if (!S || !sameAuth(S.auth, p)) return reply(200, { error: 'sid' });
    if (limited(S)) return reply(429, { error: 'rate' });
    S.last = now();
    trim(S, Number(q.get('since')));
    if (S.closed) { const r = reply(200, body(S, true)); forget(S); return r; }
    if (S.waiter) { const old = S.waiter; S.waiter = null; clearT(old.holdT); if (old.wakeT != null) clearT(old.wakeT); old.resolve(reply(200, '{"sid":"' + S.sid + '","msgs":[]}')); }
    const h = Number(q.get('hold'));
    const hold = q.has('hold') && isFinite(h) ? Math.max(0, Math.min(holdMax, h)) : holdMax;
    if (hold === 0 || S.out.some((e) => !e.handed)) return reply(200, body(S, false));
    stats.held++;
    return new Promise((resolve) => {
      const w = { resolve, wakeT: null, holdT: null };
      S.waiter = w;
      w.holdT = setT(() => { if (S.waiter === w) answer(S); }, hold);
    });
  }

  // method: 'GET' | 'POST'; q: URLSearchParams of the request; text: the POST body (already capped by the host).
  // Resolves to {status, body} (JSON text). The host adds CORS and content-type headers.
  function request(method, q, text) {
    stats.requests++;
    if (method === 'GET' && q.get('probe') === '1') return Promise.resolve(reply(200, { ok: true }));
    const p = wsParams(q);
    const sid = String(q.get('sid') || '');
    if (method === 'POST') return post(q, p, sid, text);
    if (method === 'GET') return Promise.resolve(get(q, p, sid));
    return Promise.resolve(reply(405, { error: 'method' }));
  }

  return {
    request, stats,
    has: (conn) => byConn.has(conn),
    size: () => { let n = 0; for (const S of sessions.values()) if (!S.closed) n++; return n; },
    waiting: () => { let n = 0; for (const S of sessions.values()) if (S.waiter) n++; return n; },
    push(conn, text) {
      const S = byConn.get(conn);
      if (!S || S.closed) return;
      if (S.out.length >= maxOut || S.bytes + text.length > maxBytes) { drop(S); return; }
      S.bytes += text.length;
      S.out.push({ id: S.nextId++, text, handed: false });
      wake(S);
    },
    // The relay closed this conn (class swept): a waiting GET gets the last messages with end: true.
    close(conn) {
      const S = byConn.get(conn);
      if (!S || S.closed) return;
      S.closed = true;
      byConn.delete(conn);
      if (S.waiter) answer(S);
    },
    sweep,
    stop() {
      if (sweepT != null) { clearT(sweepT); sweepT = null; }
      for (const S of Array.from(sessions.values())) { const w = forget(S); if (w) w.resolve(reply(200, body(S, true))); }
    }
  };
}

// Read a request body as text with a byte cap; resolves null when over the cap. For a WHATWG Request (Worker, DO).
export async function readBodyCapped(req, max) {
  if (Number(req.headers.get('Content-Length') || 0) > max) return null;
  if (!req.body) return '';
  const reader = req.body.getReader(), chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { try { await reader.cancel(); } catch (e) { /* ignore */ } return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return new TextDecoder().decode(all);
}
