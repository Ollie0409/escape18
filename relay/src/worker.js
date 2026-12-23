/* Escape 18 relay on Cloudflare: a Worker, one SQLite-backed Durable Object per class (ClassRoom, EU jurisdiction, WebSocket
   Hibernation) and one admin object (Beheer: daily cap and emergency switch). Routes (PLAN v3 4.1):
   - POST /api/klas {lesson, minutes, mode, tellen, onderzoek} -> {code, key, recovery, expiresAt}. In order: origin, rate-limit
     binding KLAS_LIMIET (Cloudflare counts per IP; we store nothing), body and lesson (Route 18, its reserve address and
     Verzekerd only as the pilot trial: wedstrijd 'proef' in the catalog and a key, 19 December 2026), pilot lock (VE7: test key
     or pilot key in X-Proefsleutel before OPEN_VANAF, then OPENBAAR), admin object (switch NIEUWE_KLASSEN and daily cap, VE10),
     then a new class code with check characters (VE4) and the class object. key: the teacher key (256 bits); recovery: the
     recovery code (DO16). The relay keeps only hashes of both. tellen: false when the teacher switched the counts off; a
     class made with the test key, or with the pilot key before 26 February 2027, is stored as oefen and never counted (DM5).
   - GET /api/klas/{code}/ws -> WebSocket. The first frame is {t:'sleutel', key} (teacher) or {t:'hello', team} (team).
   - POST /api/klas/{code}/zend {team?, frames} and GET /api/klas/{code}/stand?team=.. -> the fallback (VE5): short requests,
     answered at once (no long polling, S7). The teacher sends the key in the header X-Docentsleutel.
   - POST /api/klas/{code}/herstel {herstel} -> {key}: "Les overnemen" with the recovery code (5 tries, then 10 minutes closed;
     only a code with valid check characters, made with CODE_GEHEIM, is a try).
   - GET /api/netwerktest -> {ok: true}; as a WebSocket upgrade: one {"t":"pong"} and close. Never reaches an object.
   - GET /api/status -> {plan, nieuweKlassen}; with X-Beheersleutel also today's count and the 50 and 80 percent warnings.
     POST /api/beheer {nieuweKlassen: false|true} with X-Beheersleutel: the manual emergency switch.
   Every route with a class code checks the 2 check characters (secret CODE_GEHEIM) before any object is reached; a wrong code
   counts against CODE_LIMIET. Nothing is logged: no frames, keys, team ids or IPs (observability is off in wrangler.toml).
   Pings ({"t":"ping"}) are answered by the runtime ({"t":"pong"}) and never wake a hibernating object (S6).
   - Pages (VE8): Workers static assets serve the deploy bundle (live/, the byte-identical lesson copy, the root config.js) on
     the same own domain; '/' and '/k' redirect to /live/, '/k/<class code>' is the short join link (to /live/speel/?klas=).
     Pages of this Worker's own origin are always allowed, so the domain is one line in wrangler.toml and nowhere else.
   - GET /api/export with X-Exportsleutel (secret EXPORT_SLEUTEL, at least 16 characters): the anonymous counts, only cells
     with at least 5 lessons, only of closed weeks (2 days after the week ended; DM5, compliancetoets v3). For the team only.
   - Tellingen (DM5): one object for the anonymous weekly counts (src/tellingen.js), EU jurisdiction, fixed meaningless name.
     A class object adds its contribution once, just before its wipe, unless TELLINGEN = 'uit'. The object cleans up from its
     own alarm once a day while it holds rows: cells older than 12 months are deleted.
   BENCH = '1' (bench/capacity.mjs only, never in wrangler.toml) adds GET /__bench with call counters. */
import { DurableObject } from 'cloudflare:workers';
import P from '../../live/core/protocol.js';
import catalog from '../../live/catalog.json' with { type: 'json' };
import { Room } from './room.js';
import { Beheer as BeheerCore } from './beheer.js';
import { Tellingen as TellingenCore, SWEEP_EVERY_MS } from './tellingen.js';
import { catalogIndex, CLOSED_LESSONS, corsHeaders, errorFrame, FALLBACK_BODY_MAX, jsonHeaders, MAX_BODY, originAllowed, originList,
  pageRedirect, parseCreateBody, parseFallbackBody, parsePath, pilotGate, planOf, readBodyCapped, nooitTellen } from './shared.js';

// Lessons known to this deployment (bundled at deploy time: redeploy after adding a lesson to live/catalog.json).
const CAT = catalogIndex(catalog);
const CREATE_TRIES = 5;
const ADMIN_NAME = 'beheer';
const COUNTS_NAME = 'tellingen';

// Call counters for the local capacity measurement (bench/capacity.mjs). Filled only when env.BENCH is '1'.
const BENCH = { worker: {}, room: {}, beheer: {}, tellingen: {} };
function bench(env, part) { return env.BENCH === '1' ? BENCH[part] : null; }
function bump(env, part, k) { const s = bench(env, part); if (s) s[k] = (s[k] || 0) + 1; }

function ns(env, binding) { return env.JURISDICTION ? binding.jurisdiction(env.JURISDICTION) : binding; }
function classStub(env, code) { const n = ns(env, env.CLASSES); return n.get(n.idFromName(code)); }
function adminStub(env) { const n = ns(env, env.BEHEER); return n.get(n.idFromName(ADMIN_NAME)); }
function countsStub(env) { const n = ns(env, env.TELLINGEN_DO); return n.get(n.idFromName(COUNTS_NAME)); }
function countsOn(env) { return env.TELLINGEN !== 'uit' && !!env.TELLINGEN_DO; }
function secretOf(env) { return typeof env.CODE_GEHEIM === 'string' ? env.CODE_GEHEIM : ''; }
function keyOk(s, k) { return typeof s === 'string' && s.length >= 16 && typeof k === 'string' && P.sameHash(P.sha256(k), P.sha256(s)); }
function adminOk(env, req) { return keyOk(env.BEHEER_SLEUTEL, req.headers.get('X-Beheersleutel')); }
function exportOk(env, req) { return keyOk(env.EXPORT_SLEUTEL, req.headers.get('X-Exportsleutel')); }
function text(body, status, headers) { return new Response(body, { status, headers: Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {}) }); }
function json(obj, status, headers) { return new Response(JSON.stringify(obj), { status, headers: jsonHeaders(headers) }); }
function isUpgrade(req) { return (req.headers.get('Upgrade') || '').toLowerCase() === 'websocket'; }
function ipKey(req) { return req.headers.get('CF-Connecting-IP') || 'onbekend'; }

// Rate-limit binding (VE10): Cloudflare counts per key; the key (an IP) is never stored or logged here. No binding: no limit.
async function limited(binding, key) {
  if (!binding || typeof binding.limit !== 'function') return false;
  try { const r = await binding.limit({ key }); return !(r && r.success); } catch (e) { return false; }
}
// A class code with wrong check characters never reaches an object; it counts as a failed attempt (VE3, VE4).
async function badCode(env, req) { return (await limited(env.CODE_LIMIET, 'code:' + ipKey(req))) ? 'rate' : 'no-class'; }

// Answer a socket with one error frame and close it (the client stops retrying on these).
function refuseSocket(code) {
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.accept();
  server.send(errorFrame(code));
  server.close(1000, 'geweigerd');
  return new Response(null, { status: 101, webSocket: client });
}
// The network test (DO2) and the relay check: a socket that answers one pong and closes. Never reaches an object.
function probeSocket() {
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.accept();
  server.send('{"t":"pong"}');
  server.close(1000, 'check');
  return new Response(null, { status: 101, webSocket: client });
}

async function createClass(req, env, cors) {
  if (req.method !== 'POST') return text('Method not allowed', 405, Object.assign({ Allow: 'POST, OPTIONS' }, cors));
  if (await limited(env.KLAS_LIMIET, 'klas:' + ipKey(req))) return json({ error: 'rate' }, 429, Object.assign({ 'Retry-After': '60' }, cors));
  const body = parseCreateBody(await readBodyCapped(req, MAX_BODY));
  if (!body || !CAT.known(body.lesson)) return json({ error: 'les' }, 400, cors);
  const proef = CAT.proef(body.lesson); // pilot trial lesson: never without 'proef' in the catalog, never without a key
  if (CLOSED_LESSONS.indexOf(body.lesson) >= 0 && !proef) return json({ error: 'les' }, 400, cors);
  if (body.mode !== undefined && P.MODES.indexOf(body.mode) < 0) return json({ error: 'mode' }, 400, cors);
  if (!CAT.wedstrijd(body.lesson)) return json({ error: 'wedstrijd' }, 400, cors); // F6: every class is a wedstrijd
  const sleutel = req.headers.get('X-Proefsleutel');
  if (pilotGate(env, Date.now(), sleutel, proef)) return json({ error: 'pilot' }, 403, cors);
  let gate;
  try { gate = await adminStub(env).reserve(planOf(env), env.NIEUWE_KLASSEN !== 'uit'); } catch (e) { return json({ error: 'relay' }, 503, cors); }
  if (!gate || !gate.ok) return json({ error: (gate && gate.error) || 'relay' }, 503, cors);
  for (let i = 0; i < CREATE_TRIES; i++) {
    const code = P.newClassCode(secretOf(env));
    let r;
    try { r = await classStub(env, code).createClass({ code, lesson: body.lesson, minutes: body.minutes, mode: body.mode, tellen: body.tellen, oefen: nooitTellen(env, Date.now(), sleutel), proef, onderzoek: proef && body.onderzoek === true, lescode: body.lescode }); }
    catch (e) { return json({ error: 'relay' }, 503, cors); }
    if (r && r.code) return json({ code: r.code, key: r.key, recovery: r.recovery, expiresAt: r.expiresAt }, 200, cors);
    if (!r || r.err !== 'taken') return json({ error: (r && r.err) || 'relay' }, r && ['les', 'mode', 'wedstrijd', 'proef', 'lescode'].indexOf(r.err) >= 0 ? 400 : 500, cors);
  }
  return json({ error: 'busy' }, 503, cors);
}

async function fallback(req, env, url, route, code, cors) {
  const want = route === 'zend' ? 'POST' : 'GET';
  if (req.method !== want) return text('Method not allowed', 405, Object.assign({ Allow: want + ', OPTIONS' }, cors));
  if (!P.checkClassCode(code, secretOf(env))) return json({ error: await badCode(env, req) }, 200, cors);
  const key = req.headers.get('X-Docentsleutel');
  let team = null, frames = [];
  if (route === 'zend') {
    const b = parseFallbackBody(await readBodyCapped(req, FALLBACK_BODY_MAX));
    if (!b) return json({ error: 'bad-frame' }, 400, cors);
    team = b.team; frames = b.frames;
  } else team = url.searchParams.get('team');
  let who;
  if (key != null) { if (!P.KEY_RE.test(key)) return json({ error: 'key' }, 200, cors); who = { key }; }
  else { if (!P.TEAM_RE.test(team || '')) return json({ error: 'team' }, 200, cors); who = { team }; }
  let r;
  try { r = await classStub(env, code).fallback(route, who, frames); } catch (e) { return json({ error: 'relay' }, 503, cors); }
  return new Response(r.body, { status: r.status, headers: jsonHeaders(cors) });
}

async function recover(req, env, code, cors) {
  if (req.method !== 'POST') return text('Method not allowed', 405, Object.assign({ Allow: 'POST, OPTIONS' }, cors));
  if (!P.checkClassCode(code, secretOf(env))) return json({ error: await badCode(env, req) }, 200, cors);
  let b = null;
  try { b = JSON.parse((await readBodyCapped(req, MAX_BODY)) || 'null'); } catch (e) { b = null; }
  const given = P.normCode(b && typeof b.herstel === 'string' ? b.herstel : '');
  // A code that fails the check characters (a typo, or a guess without the secret) never reaches the class and never costs one of
  // the teacher's tries; such guesses count against CODE_LIMIET per IP instead (F1 review).
  if (!P.checkRecoveryCode(given, secretOf(env))) return json({ error: (await limited(env.CODE_LIMIET, 'code:' + ipKey(req))) ? 'rate' : 'herstel' }, 200, cors);
  let r;
  try { r = await classStub(env, code).recover(given); } catch (e) { return json({ error: 'relay' }, 503, cors); }
  return json(r, 200, cors);
}

// Everything that is not an API route (PLAN v3 4.1, VE8). Workers static assets serve the files of the deploy bundle
// (bundle.mjs: live/, the lesson copy, the root config.js) before this Worker runs; a request reaches this function only when
// no file matches. '/' and '/k' go to the start page, '/k/<code>' is the short join link. Anything else under /api/ is 404,
// the rest goes to the asset binding (its own 404). Without a bundle (tests, `wrangler dev` before `npm run bundel`) 404.
function page(req, env, url) {
  if (url.pathname.startsWith('/api/')) return text('Not found', 404);
  if (req.method !== 'GET' && req.method !== 'HEAD') return text('Method not allowed', 405, { Allow: 'GET, HEAD' });
  const to = pageRedirect(url.pathname);
  if (to) return new Response(null, { status: 302, headers: { Location: new URL(to, url).href, 'Cache-Control': 'no-store' } });
  if (env.ASSETS && typeof env.ASSETS.fetch === 'function') return env.ASSETS.fetch(req);
  return text('Not found', 404);
}

export default {
  async fetch(req, env) {
    bump(env, 'worker', 'requests');
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = originList(env.ALLOWED_ORIGINS), self = url.origin; // VE8: this Worker's own pages are always allowed
    if (url.pathname === '/health') return text('ok', 200, originAllowed(origin, allowed, self) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {});
    if (env.BENCH === '1' && url.pathname === '/__bench') {
      const out = JSON.parse(JSON.stringify(BENCH));
      if (url.searchParams.get('reset') === '1') { BENCH.worker = {}; BENCH.room = {}; BENCH.beheer = {}; BENCH.tellingen = {}; }
      return json(out, 200);
    }
    const r = parsePath(url.pathname);
    if (!r) return page(req, env, url);
    // A page origin must be on the list (or be this Worker's own); no Origin = not a browser (a class code and a team or key
    // are still needed).
    if (origin && !originAllowed(origin, allowed, self)) return text('Forbidden', 403);
    const cors = origin ? corsHeaders(origin, 'GET, POST, OPTIONS') : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (env.JURISDICTION && !secretOf(env)) return json({ error: 'config' }, 503, cors); // production needs its secret
    if (r.route === 'netwerktest') return isUpgrade(req) ? probeSocket() : json({ ok: true }, 200, cors);
    if (r.route === 'status') {
      const full = adminOk(env, req);
      let s;
      try { s = await adminStub(env).status(full); } catch (e) { return json({ error: 'relay' }, 503, cors); }
      return json(Object.assign({ plan: planOf(env) }, s), 200, cors);
    }
    if (r.route === 'beheer') {
      if (req.method !== 'POST' || !adminOk(env, req)) return json({ error: 'beheer' }, 403, cors);
      let b = null;
      try { b = JSON.parse((await readBodyCapped(req, MAX_BODY)) || 'null'); } catch (e) { b = null; }
      if (!b || typeof b.nieuweKlassen !== 'boolean') return json({ error: 'bad-frame' }, 400, cors);
      return json(Object.assign({ plan: planOf(env) }, await adminStub(env).setSwitch(b.nieuweKlassen)), 200, cors);
    }
    if (r.route === 'export') {
      if (req.method !== 'GET' || !exportOk(env, req)) return json({ error: 'export' }, 403, cors);
      if (!env.TELLINGEN_DO) return json({ error: 'relay' }, 503, cors);
      try { return json(await countsStub(env).export(), 200, cors); } catch (e) { return json({ error: 'relay' }, 503, cors); }
    }
    if (r.route === 'klas') {
      if (!originAllowed(origin, allowed, self)) return text('Forbidden', 403); // a new class only from an allowed page
      return createClass(req, env, cors);
    }
    if (r.route === 'ws') {
      if (!isUpgrade(req)) return text('Expected WebSocket', 426);
      if (!P.checkClassCode(r.code, secretOf(env))) return refuseSocket(await badCode(env, req));
      return classStub(env, r.code).fetch(req);
    }
    if (r.route === 'herstel') return recover(req, env, r.code, cors);
    return fallback(req, env, url, r.route, r.code, cors);
  }
};

export class ClassRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    // CHECKPOINT_MS and WIS_NA_MS (optional vars, ms): checkpoint interval (S8) and wipe after the end (DM2). Tests and the
    // capacity measurement set them low; production uses the defaults (60 s, 10 minutes).
    // SNELHEID: only for bench/capacity.mjs, which runs class time faster (the rate limit then refills faster too).
    // DM5: the counts go to the one counts object, once, just before the wipe (unless TELLINGEN = 'uit').
    const tellingen = countsOn(env) ? (b) => countsStub(env).add(b) : null;
    this.room = new Room(ctx, CAT, { checkpointMs: env.CHECKPOINT_MS, endedTtlMs: env.WIS_NA_MS, rateSpeed: env.BENCH === '1' ? env.SNELHEID : 1, stats: bench(env, 'room'), secret: secretOf(env), tellingen });
  }

  // RPC from the Worker.
  createClass(args) { return this.room.createClass(args); }
  recover(code) { return this.room.recover(code); }
  fallback(kind, who, frames) { return this.room.fallback(kind, who, frames); }

  async fetch(req) {
    if (!isUpgrade(req)) return text('Expected WebSocket', 426);
    const r = parsePath(new URL(req.url).pathname);
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const err = this.room.accept(server, r ? r.code : '');
    if (err) { server.accept(); server.send(errorFrame(err)); server.close(1000, 'geweigerd'); }
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, msg) { return this.room.message(ws, msg); }
  webSocketClose(ws) { try { ws.close(1000, 'dicht'); } catch (e) { /* already closed */ } return this.room.closed(ws); }
  webSocketError(ws) { return this.room.closed(ws); }
  alarm() { return this.room.alarm(); }
}

export class Beheer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.core = new BeheerCore(ctx.storage.sql, { stats: bench(env, 'beheer') });
  }
  reserve(plan, switchOn) { bump(this.env, 'beheer', 'rpc'); return this.core.reserve(plan, switchOn); }
  status(full) { bump(this.env, 'beheer', 'rpc'); return this.core.status(full); }
  setSwitch(on) { bump(this.env, 'beheer', 'rpc'); return this.core.setSwitch(on); }
}

// DM5: the anonymous weekly counts. Reached only by class objects (add) and the export route (export, with the export key).
export class Tellingen extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.core = new TellingenCore(ctx.storage.sql, { stats: bench(env, 'tellingen') });
  }
  async add(b) {
    bump(this.env, 'tellingen', 'rpc');
    const r = this.core.add(b);
    bump(this.env, 'tellingen', r.ok ? 'added' : 'refused');
    // The cleanup runs from the alarm (no timers, S1): once a day while the object holds rows.
    if (r.ok && (await this.ctx.storage.getAlarm()) == null) { await this.ctx.storage.setAlarm(Date.now() + SWEEP_EVERY_MS); bump(this.env, 'tellingen', 'alarmsSet'); }
    return { ok: r.ok };
  }
  export() { bump(this.env, 'tellingen', 'rpc'); return this.core.export(); }
  async alarm() {
    bump(this.env, 'tellingen', 'alarms');
    const left = this.core.sweep();
    if (left > 0) await this.ctx.storage.setAlarm(Date.now() + SWEEP_EVERY_MS);
  }
}
