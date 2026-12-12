/* Escape 18 relay on Cloudflare: a Worker plus one SQLite-backed Durable Object per class (EU jurisdiction, WebSocket Hibernation).
   Routes (what core/transport.js expects for relay = 'wss://<host>'):
   - POST /api/class {lesson, minutes, research, mode} -> {code, key, expiresAt}. mode 'wedstrijd' only for lessons with
     wedstrijd: true in the catalog (else 400 {error: 'wedstrijd'}); a mode other than 'les' or 'wedstrijd' gives 400 {error: 'mode'}. The Worker picks a free class code; the code is the
     Durable Object's name, so every socket of a class reaches the same object.
   - GET /ws?code=..&role=teacher&key=..  or  /ws?code=..&role=pupil&team=..  -> WebSocket, forwarded to the class object.
   - GET /ws?probe=1 -> a WebSocket that gets one {"t":"pong"} and closes: the relay check on the teacher screen. No class object.
   - POST|GET /api/poll?code=..&role=..&key=..|team=.. -> long-polling with the same frames (shared.js makePollHub), forwarded to the
     class object. GET /api/poll?probe=1 -> {ok: true} without a class object. New sessions are rate limited per IP.
   - GET /health -> "ok" (for an ICT check before a lesson).
   POST /api/class is rate limited per IP and globally (best-effort, in memory per isolate; see limiters()) and capped at MAX_BODY bytes.
   CORS and the WebSocket Origin check use ALLOWED_ORIGINS (wrangler.toml). Nothing is logged: no frames, keys, team ids or IPs.
   Pings ({"t":"ping"}) are answered by the runtime ({"t":"pong"}, without server time) so they never wake a hibernating object;
   clients take their clock offset from welcome/snapshot instead. */
import { DurableObject } from 'cloudflare:workers';
import P from '../../live/core/protocol.js';
import catalog from '../../live/catalog.json' with { type: 'json' };
import { Room } from './room.js';
import { catalogIndex, corsHeaders, errorFrame, jsonHeaders, makeRateLimiter, MAX_BODY, CREATE_LIMIT, CREATE_WINDOW_MS, CREATE_GLOBAL, CREATE_GLOBAL_WINDOW_MS, originAllowed, originList, parseCreateBody, wsParams,
  readBodyCapped, POLL_BODY_MAX, POLL_OPEN_LIMIT, POLL_OPEN_WINDOW_MS } from './shared.js';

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
function readBody(req) { return readBodyCapped(req, MAX_BODY); }

// The relay check (teacher screen): a socket that answers one pong and closes. Never reaches a class object.
function probeSocket() {
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.accept();
  server.send('{"t":"pong"}');
  server.close(1000, 'check');
  return new Response(null, { status: 101, webSocket: client });
}

// Rate limits for POST /api/class. Best-effort: counters live in this isolate's memory only (a new isolate starts at zero, and
// several isolates each count separately), keyed by the client IP that Cloudflare puts in CF-Connecting-IP. IPs are never stored,
// logged or sent anywhere. The real protection against a flood is the Cloudflare account's own limits and the free-plan quota.
let perIp = null, global = null, limitsFor = null, pollOpens = null;
function limiters(env) {
  const n = Number(env.CREATE_LIMIT);
  const lim = n > 0 ? n : CREATE_LIMIT;
  if (!perIp || limitsFor !== lim) {
    limitsFor = lim;
    perIp = makeRateLimiter({ limit: lim, windowMs: CREATE_WINDOW_MS });
    global = makeRateLimiter({ limit: CREATE_GLOBAL, windowMs: CREATE_GLOBAL_WINDOW_MS, maxKeys: 1 });
  }
  if (!pollOpens) {
    const m = Number(env.POLL_OPEN_LIMIT);
    pollOpens = makeRateLimiter({ limit: m > 0 ? m : POLL_OPEN_LIMIT, windowMs: POLL_OPEN_WINDOW_MS });
  }
  return { perIp, global, pollOpens };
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
  if (url.searchParams.get('probe') === '1') return probeSocket();
  const p = wsParams(url.searchParams);
  // Cheap checks here, so a bad link never wakes (or creates) a Durable Object.
  if (!P.isClassCode(p.code)) return refuseSocket('no-class');
  if (p.role !== 'teacher' && p.role !== 'pupil') return refuseSocket('role');
  if (p.role === 'pupil' && !P.TEAM_RE.test(p.team)) return refuseSocket('team');
  if (p.role === 'teacher' && !P.KEY_RE.test(p.key)) return refuseSocket('key');
  return stubFor(env, p.code).fetch(req);
}

// Long-polling. Same origin rule as the socket (a page origin must be allowed; no Origin = not a browser, code and key still
// needed), the same cheap checks before a class object is reached, then the class object answers (ClassRoom.fetch).
async function poll(req, env, url, origin, allowed) {
  if (origin && !originAllowed(origin, allowed)) return text('Forbidden', 403);
  const cors = origin ? corsHeaders(origin, 'GET, POST, OPTIONS') : {};
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET' && req.method !== 'POST') return text('Method not allowed', 405, Object.assign({ Allow: 'GET, POST, OPTIONS' }, cors));
  if (req.method === 'GET' && url.searchParams.get('probe') === '1') return json({ ok: true }, 200, cors);
  const p = wsParams(url.searchParams);
  if (!P.isClassCode(p.code)) return json({ error: 'no-class' }, 200, cors);
  if (p.role !== 'teacher' && p.role !== 'pupil') return json({ error: 'role' }, 200, cors);
  if (p.role === 'pupil' && !P.TEAM_RE.test(p.team)) return json({ error: 'team' }, 200, cors);
  if (p.role === 'teacher' && !P.KEY_RE.test(p.key)) return json({ error: 'key' }, 200, cors);
  if (req.method === 'POST' && !url.searchParams.get('sid')) {
    const wait = limiters(env).pollOpens(req.headers.get('CF-Connecting-IP') || 'unknown');
    if (wait) return json({ error: 'rate' }, 429, Object.assign({ 'Retry-After': String(wait) }, cors));
  }
  let r;
  try { r = await stubFor(env, p.code).fetch(req); } catch (e) { return json({ error: 'relay' }, 503, cors); }
  return new Response(r.body, { status: r.status, headers: jsonHeaders(cors) });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = originList(env.ALLOWED_ORIGINS);
    if (url.pathname === '/api/class') return createClass(req, env, origin, allowed);
    if (url.pathname === '/ws') return openSocket(req, env, url, origin, allowed);
    if (url.pathname === '/api/poll') return poll(req, env, url, origin, allowed);
    if (url.pathname === '/health') return text('ok', 200, originAllowed(origin, allowed) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {});
    return text('Not found', 404);
  }
};

export class ClassRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    // FLUSH_MS (optional var, ms): how often a class with changes is stored; default room.FLUSH_MS. Tests set it low.
    // POLL_HOLD_MS (optional var, ms): how long a GET /api/poll waits; default shared.POLL_HOLD_MS. Tests set it low.
    const hold = Number(env.POLL_HOLD_MS);
    this.room = new Room(ctx, CAT, { flushMs: env.FLUSH_MS, poll: hold > 0 ? { holdMs: hold } : undefined });
  }

  // RPC from the Worker.
  createClass(args) { return this.room.createClass(args); }

  async fetch(req) {
    if (!isUpgrade(req)) {
      const url = new URL(req.url);
      if (url.pathname !== '/api/poll') return text('Expected WebSocket', 426);
      let body = '';
      if (req.method === 'POST') { body = await readBodyCapped(req, POLL_BODY_MAX); if (body === null) return json({ error: 'bad-frame' }, 413); }
      const r = await this.room.poll(req.method, url.searchParams, body);
      return new Response(r.body, { status: r.status, headers: jsonHeaders() });
    }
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
