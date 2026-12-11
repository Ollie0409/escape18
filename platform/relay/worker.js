/* Escape 18 relay on Cloudflare: a Worker plus one SQLite-backed Durable Object per class (EU jurisdiction, WebSocket Hibernation).
   Routes (what core/transport.js expects for relay = 'wss://<host>'):
   - POST /api/class {lesson, minutes, research, mode} -> {code, key, expiresAt}. mode 'wedstrijd' only for lessons with
     wedstrijd: true in the catalog (else 400 {error: 'wedstrijd'}); a mode other than 'les' or 'wedstrijd' gives 400 {error: 'mode'}. The Worker picks a free class code; the code is the
     Durable Object's name, so every socket of a class reaches the same object.
   - GET /ws?code=..&role=teacher&key=..  or  /ws?code=..&role=pupil&team=..  -> WebSocket, forwarded to the class object.
   - GET /health -> "ok" (for an ICT check before a lesson).
   POST /api/class is rate limited per IP and globally (best-effort, in memory per isolate; see limiters()) and capped at MAX_BODY bytes.
   CORS and the WebSocket Origin check use ALLOWED_ORIGINS (wrangler.toml). Nothing is logged: no frames, keys, team ids or IPs.
   Pings ({"t":"ping"}) are answered by the runtime ({"t":"pong"}, without server time) so they never wake a hibernating object;
   clients take their clock offset from welcome/snapshot instead. */
import { DurableObject } from 'cloudflare:workers';
import P from '../core/protocol.js';
import catalog from '../catalog.json' with { type: 'json' };
import { Room } from './room.js';
import { catalogIndex, corsHeaders, errorFrame, jsonHeaders, makeRateLimiter, MAX_BODY, CREATE_LIMIT, CREATE_WINDOW_MS, CREATE_GLOBAL, CREATE_GLOBAL_WINDOW_MS, originAllowed, originList, parseCreateBody, wsParams } from './shared.js';

// Lessons known to this deployment (bundled at deploy time: redeploy after adding a lesson to platform/catalog.json).
const CAT = catalogIndex(catalog);
const CREATE_TRIES = 5;

function classes(env) { return env.JURISDICTION ? env.CLASSES.jurisdiction(env.JURISDICTION) : env.CLASSES; }
function stubFor(env, code) { const ns = classes(env); return ns.get(ns.idFromName(code)); }
function text(body, status, headers) { return new Response(body, { status, headers: Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {}) }); }
function json(obj, status, headers) { return new Response(JSON.stringify(obj), { status, headers: jsonHeaders(headers) }); }
function isUpgrade(req) { return (req.headers.get('Upgrade') || '').toLowerCase() === 'websocket'; }

// Answer a socket with one error frame and close it (bad code, role, key or team): the client stops retrying on these.
function refuseSocket(code) {
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.accept();
  server.send(errorFrame(code));
  server.close(1000, 'geweigerd');
  return new Response(null, { status: 101, webSocket: client });
}

// Body as text, never reading more than MAX_BODY bytes (Content-Length can be absent or a lie). null when over the limit.
async function readBody(req) {
  if (Number(req.headers.get('Content-Length') || 0) > MAX_BODY) return null;
  if (!req.body) return '';
  const reader = req.body.getReader(), chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) { try { await reader.cancel(); } catch (e) { /* ignore */ } return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return new TextDecoder().decode(all);
}

// Rate limits for POST /api/class. Best-effort: counters live in this isolate's memory only (a new isolate starts at zero, and
// several isolates each count separately), keyed by the client IP that Cloudflare puts in CF-Connecting-IP. IPs are never stored,
// logged or sent anywhere. The real protection against a flood is the Cloudflare account's own limits and the free-plan quota.
let perIp = null, global = null, limitsFor = null;
function limiters(env) {
  const n = Number(env.CREATE_LIMIT);
  const lim = n > 0 ? n : CREATE_LIMIT;
  if (!perIp || limitsFor !== lim) {
    limitsFor = lim;
    perIp = makeRateLimiter({ limit: lim, windowMs: CREATE_WINDOW_MS });
    global = makeRateLimiter({ limit: CREATE_GLOBAL, windowMs: CREATE_GLOBAL_WINDOW_MS, maxKeys: 1 });
  }
  return { perIp, global };
}

async function createClass(req, env, origin, allowed) {
  if (!originAllowed(origin, allowed)) return text('Forbidden', 403);
  const cors = corsHeaders(origin);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return text('Method not allowed', 405, Object.assign({ Allow: 'POST, OPTIONS' }, cors));
  const L = limiters(env);
  const wait = L.perIp(req.headers.get('CF-Connecting-IP') || 'unknown') || L.global('all');
  if (wait) return json({ error: 'rate' }, 429, Object.assign({ 'Retry-After': String(wait) }, cors));
  const body = parseCreateBody(await readBody(req));
  if (!body || !CAT.known(body.lesson)) return json({ error: 'les' }, 400, cors);
  if (body.mode !== undefined && P.MODES.indexOf(body.mode) < 0) return json({ error: 'mode' }, 400, cors);
  if (body.mode === 'wedstrijd' && !CAT.wedstrijd(body.lesson)) return json({ error: 'wedstrijd' }, 400, cors);
  for (let i = 0; i < CREATE_TRIES; i++) {
    const code = P.newClassCode();
    let r;
    try { r = await stubFor(env, code).createClass({ code, lesson: body.lesson, minutes: body.minutes, research: body.research, mode: body.mode }); }
    catch (e) { return json({ error: 'relay' }, 503, cors); }
    if (r && r.code) return json({ code: r.code, key: r.key, expiresAt: r.expiresAt }, 200, cors);
    if (!r || r.err !== 'taken') return json({ error: (r && r.err) || 'relay' }, r && ['les', 'mode', 'wedstrijd'].indexOf(r.err) >= 0 ? 400 : 500, cors);
  }
  return json({ error: 'busy' }, 503, cors);
}

function openSocket(req, env, url, origin, allowed) {
  if (!isUpgrade(req)) return text('Expected WebSocket', 426);
  if (origin && !originAllowed(origin, allowed)) return text('Forbidden', 403);
  const p = wsParams(url.searchParams);
  // Cheap checks here, so a bad link never wakes (or creates) a Durable Object.
  if (!P.isClassCode(p.code)) return refuseSocket('no-class');
  if (p.role !== 'teacher' && p.role !== 'pupil') return refuseSocket('role');
  if (p.role === 'pupil' && !P.TEAM_RE.test(p.team)) return refuseSocket('team');
  if (p.role === 'teacher' && !P.KEY_RE.test(p.key)) return refuseSocket('key');
  return stubFor(env, p.code).fetch(req);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = originList(env.ALLOWED_ORIGINS);
    if (url.pathname === '/api/class') return createClass(req, env, origin, allowed);
    if (url.pathname === '/ws') return openSocket(req, env, url, origin, allowed);
    if (url.pathname === '/health') return text('ok', 200, originAllowed(origin, allowed) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {});
    return text('Not found', 404);
  }
};

export class ClassRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    // FLUSH_MS (optional var, ms): how often a class with changes is stored; default room.FLUSH_MS. Tests set it low.
    this.room = new Room(ctx, CAT, { flushMs: env.FLUSH_MS });
  }

  // RPC from the Worker.
  createClass(args) { return this.room.createClass(args); }

  async fetch(req) {
    if (!isUpgrade(req)) return text('Expected WebSocket', 426);
    const p = wsParams(new URL(req.url).searchParams);
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const err = this.room.accept(server, p);
    if (err) { server.accept(); server.send(errorFrame(err)); server.close(1000, 'geweigerd'); }
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, msg) { return this.room.message(ws, msg); }
  webSocketClose(ws) { this.room.closed(ws); try { ws.close(1000, 'dicht'); } catch (e) { /* already closed */ } }
  webSocketError(ws) { this.room.closed(ws); }
  alarm() { return this.room.alarm(); }
}
