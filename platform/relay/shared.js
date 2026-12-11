/* Escape 18 relay: helpers shared by worker.js (Cloudflare) and dev-server.mjs (Node).
   Pure functions only: no I/O, no logging. Frame contents are never logged anywhere in the relay. */
import P from '../core/protocol.js';

export const MAX_BODY = 2048; // POST /api/class body limit (bytes)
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

// Body of POST /api/class -> {lesson, minutes, research} or null. Unknown fields are dropped.
export function parseCreateBody(text) {
  if (typeof text !== 'string' || text.length > MAX_BODY) return null;
  let b;
  try { b = JSON.parse(text); } catch (e) { return null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const lesson = typeof b.lesson === 'string' ? b.lesson : '';
  if (!P.SLUG_RE.test(lesson)) return null;
  const out = { lesson, research: b.research === true };
  if (typeof b.minutes === 'number' || typeof b.minutes === 'string') out.minutes = Number(b.minutes);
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

// Catalog -> {rooms(slug), known(slug)}. Only slugs in the catalog are known (relay-core then refuses others).
export function catalogIndex(cat) {
  const map = new Map();
  ((cat && cat.lessons) || []).forEach((l) => {
    if (l && typeof l.slug === 'string') map.set(l.slug, (l.rooms || []).map((r) => r.id));
  });
  return { rooms: (slug) => map.get(slug) || [], known: (slug) => map.has(slug), size: map.size };
}

// Route relay-core outputs to sockets. send(conn, text) and close(conn) are host callbacks.
// Each output is encoded once, whatever the number of receivers.
export function makeRouter(core, send, close) {
  return function route(outs) {
    for (const o of outs || []) {
      const ids = core.conns(o.code, o.to);
      if (!ids.length) continue;
      const text = P.encodeFrame(o.msg);
      for (const c of ids) {
        send(c, text);
        if (o.close) close(c);
      }
    }
  };
}

// One error frame as text (used when a connect is refused before relay-core has a conn).
export function errorFrame(code) { return P.encodeFrame({ t: 'error', code }); }

export function jsonHeaders(extra) { return Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {}); }
