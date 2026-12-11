/* Escape 18 relay: helpers shared by worker.js (Cloudflare) and dev-server.mjs (Node).
   Pure functions only: no I/O, no logging. Frame contents are never logged anywhere in the relay. */
import P from '../core/protocol.js';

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

export function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

// Best-effort fixed-window rate limiter, in memory only (no persistence, so nothing about a caller outlives the isolate).
// check(key) -> 0 when allowed, else the seconds to wait. At most maxKeys keys are kept (oldest dropped first), so a flood of
// different keys cannot grow memory. Keys are never logged. Each Worker isolate has its own map: a limit per isolate, not global.
export function makeRateLimiter(opts) {
  const limit = opts.limit, windowMs = opts.windowMs, maxKeys = opts.maxKeys || 2000;
  const now = opts.now || (() => Date.now());
  const map = new Map();
  return function check(key) {
    const t = now();
    let e = map.get(key);
    if (e && t - e.start >= windowMs) { map.delete(key); e = null; }
    if (!e) {
      if (map.size >= maxKeys) {
        for (const [k, v] of map) { if (t - v.start >= windowMs) map.delete(k); }
        if (map.size >= maxKeys) map.delete(map.keys().next().value);
      }
      e = { start: t, count: 0 };
      map.set(key, e);
    }
    if (e.count >= limit) return Math.max(1, Math.ceil((e.start + windowMs - t) / 1000));
    e.count++;
    return 0;
  };
}

// One error frame as text (used when a connect is refused before relay-core has a conn).
export function errorFrame(code) { return P.encodeFrame({ t: 'error', code }); }

export function jsonHeaders(extra) { return Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {}); }
