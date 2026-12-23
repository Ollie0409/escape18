#!/usr/bin/env node
/* Escape 18 relay for local play and tests: Node + `ws`, around the SAME class object as the Worker (src/room.js, run by
   node-host.mjs on node:sqlite) and the same admin object (src/beheer.js). Same routes as src/worker.js (PLAN v3 4.1):
   POST /api/klas, GET /api/klas/{code}/ws, POST /api/klas/{code}/zend, GET /api/klas/{code}/stand, POST /api/klas/{code}/herstel,
   GET /api/netwerktest (also as a socket), GET /api/status, POST /api/beheer, GET /api/export (opts.exportKey), GET /health,
   and the page routes '/', '/k' and
   the short join link '/k/<class code>' (PLAN v3 VE8). Class codes carry check characters
   made with this process's secret (opts.secret). There is no rate-limit binding here (that is Cloudflare's), and the pilot lock
   is only on with opts.pilot (tests).
   hibernate: 'always' (option --hibernate) rebuilds every class object from storage and socket attachments before each event:
   the whole app then runs as if the object slept between all messages (PLAN v3 8.2). The e2e tests use it.
   With static files on (default) it also serves, read-only, what the live mode needs and nothing else (like the Worker's static
   assets in PLAN v3 4.1): live/ at /live/, the lesson folders named in live/catalog.json at /<slug>/ and the root config.js that
   the lessons load. Everything else in the repo (platform/, backend/, docs/, .git) is 404; / redirects to /live/.
   So http://localhost:8787/live/docent/ works; the served live/core/config.js gets relay = 'ws://<this host>' (in memory only,
   the file on disk is not changed).
   The anonymous weekly counts (src/tellingen.js, DM5) live in one in-memory store (`tellingen` on the returned object);
   opts.tellingen === false switches them off, like TELLINGEN = 'uit'. A class made with the test key (opts.pilot) is a
   practice class and is never counted. Classes live in memory: a restart forgets them. Nothing is logged except the start-up line.
   Usage: node dev-server.mjs [--port 8787] [--host 127.0.0.1] [--no-static] [--hibernate] [--origins http://192.168.1.5,...] */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import P from '../live/core/protocol.js';
import { CLOSED_LESSONS, DEFAULT_ORIGINS, catalogIndex, corsHeaders, errorFrame, FALLBACK_BODY_MAX, jsonHeaders, MAX_BODY, originAllowed, originList,
  pageRedirect, parseCreateBody, parseFallbackBody, parsePath, pilotGate, nooitTellen } from './src/shared.js';
import { readStored } from './src/room.js';
import { Beheer } from './src/beheer.js';
import { Tellingen } from './src/tellingen.js';
import { ClassHost, FakeWs, NodeSql } from './node-host.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, '..');
const LIVE_CONFIG = path.join('live', 'core', 'config.js');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'
};

// Catalog with reload when the file changes (checked at most every 2 s).
function catalogLoader(file) {
  let idx = catalogIndex(null), mtime = -1, checked = 0;
  function cur() {
    const t = Date.now();
    if (t - checked < 2000) return idx;
    checked = t;
    try {
      const st = fs.statSync(file);
      if (st.mtimeMs !== mtime) { idx = catalogIndex(JSON.parse(fs.readFileSync(file, 'utf8'))); mtime = st.mtimeMs; }
    } catch (e) { /* keep the last good catalog */ }
    return idx;
  }
  cur();
  return { rooms: (s) => cur().rooms(s), questions: (s) => cur().questions(s), known: (s) => cur().known(s), wedstrijd: (s) => cur().wedstrijd(s),
    proef: (s) => cur().proef(s), product: (s) => cur().product(s), base: (s) => cur().base(s), size: () => cur().size };
}

function send(res, status, body, headers) {
  res.writeHead(status, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {}));
  res.end(body);
}

function readBody(req, max) {
  max = max || MAX_BODY;
  return new Promise((resolve) => {
    let size = 0, chunks = [], over = false;
    req.on('data', (c) => { size += c.length; if (size > max) over = true; else chunks.push(c); });
    req.on('end', () => resolve(over ? null : Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(null));
  });
}

// Served paths: live/, the root config.js and lesson folders known to the live catalog (isLesson). Nothing else.
export function staticAllowed(parts, isLesson) {
  if (!parts.length) return false;
  if (parts[0] === 'live') return true;
  if (parts.length === 1 && parts[0] === 'config.js') return true;
  return isLesson(parts[0]);
}

// Static file under root, read-only. Refuses dot segments (.git, .env), node_modules, anything outside root and every path
// that staticAllowed() does not list.
function serveStatic(req, res, url, root, relayUrl, isLesson) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch (e) { return send(res, 400, 'Bad request'); }
  const parts = rel.split('/').filter(Boolean);
  if (!parts.length) return send(res, 302, '', { Location: '/live/' });
  if (parts.some((s) => s.startsWith('.') || s === 'node_modules' || s.includes('\\') || s.includes('\0'))) return send(res, 404, 'Not found');
  if (!staticAllowed(parts, isLesson)) return send(res, 404, 'Not found');
  let file = path.resolve(root, ...parts);
  if (file !== root && !file.startsWith(root + path.sep)) return send(res, 404, 'Not found');
  let st;
  try { st = fs.statSync(file); } catch (e) { return send(res, 404, 'Not found'); }
  if (st.isDirectory()) {
    if (!url.pathname.endsWith('/')) return send(res, 301, '', { Location: url.pathname + '/' + url.search });
    file = path.join(file, 'index.html');
    try { st = fs.statSync(file); } catch (e) { return send(res, 404, 'Not found'); }
  }
  // A symlink inside live/ or a lesson folder must not lead out of it (path.resolve does not follow links).
  try {
    const real = fs.realpathSync(file);
    const top = parts.length === 1 && parts[0] === 'config.js' ? fs.realpathSync(path.join(root, 'config.js')) : fs.realpathSync(path.join(root, parts[0]));
    if (real !== top && !real.startsWith(top + path.sep)) return send(res, 404, 'Not found');
  } catch (e) { return send(res, 404, 'Not found'); }
  if (!st.isFile()) return send(res, 404, 'Not found');
  const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
  if (path.relative(root, file) === LIVE_CONFIG) {
    const src = fs.readFileSync(file, 'utf8').replace(/relay:\s*'[^']*'/, "relay: '" + relayUrl + "'");
    return send(res, 200, req.method === 'HEAD' ? '' : src, { 'Content-Type': type });
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

// Start a relay. Resolves to {url, wsUrl, port, classes, exportClass(code), secret, beheer, tellingen, close()}.
// opts: {port, host, root, catalog, origins, static, hibernate ('always'), checkpointMs, endedTtlMs, secret, now,
//        pilot (env for pilotGate: {PROEF_SLEUTEL, OPEN_VANAF, OPENBAAR}), plan, switchOn, adminKey, exportKey, tellingen, stats}.
export function startDevServer(opts) {
  opts = opts || {};
  const root = path.resolve(opts.root || REPO_ROOT);
  const cat = catalogLoader(opts.catalog || path.join(root, 'live', 'catalog.json'));
  const allowed = originList(opts.origins);
  const secret = opts.secret || P.randomString(32);
  const now = opts.now || (() => Date.now());
  const classes = new Map(); // code -> ClassHost
  const beheer = new Beheer(new NodeSql(), { now });
  const tellingen = new Tellingen(new NodeSql(), { now }); // DM5; its daily cleanup is tested on the object itself
  const addCounts = opts.tellingen === false ? null : async (b) => { tellingen.add(JSON.parse(JSON.stringify(b))); }; // as over RPC
  const staticOn = opts.static !== false;
  let fallbackOn = true; // tests: stop answering the fallback (as if a proxy drops it), see setFallback()

  function hostOf(code) { return classes.get(code) || null; }
  // Run one event on a class (the host forgets the class once its storage is gone: wiped).
  function on(code, fn) { const h = hostOf(code); return h ? h.run(fn) : Promise.resolve(undefined); }
  function newHost(code) {
    return new ClassHost({ cat, now: opts.now, hibernate: opts.hibernate, checkpointMs: opts.checkpointMs, endedTtlMs: opts.endedTtlMs, stats: opts.stats, secret, tellingen: addCounts,
      afterRun: (h) => { if (h.created && !readStored(h.ctx.storage.sql)) { h.stop(); if (classes.get(code) === h) classes.delete(code); } } });
  }

  async function onCreate(req, res, origin) {
    if (!originAllowed(origin, allowed)) return send(res, 403, 'Forbidden');
    const cors = corsHeaders(origin, 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return send(res, 204, '', cors);
    if (req.method !== 'POST') return send(res, 405, 'Method not allowed', Object.assign({ Allow: 'POST, OPTIONS' }, cors));
    const body = parseCreateBody(await readBody(req));
    const J = (status, obj) => send(res, status, JSON.stringify(obj), jsonHeaders(cors));
    if (!body || !cat.known(body.lesson)) return J(400, { error: 'les' });
    const proef = cat.proef(body.lesson); // pilot trial lesson (19 December 2026): 'proef' in the catalog, and a key when opts.pilot is set
    if (CLOSED_LESSONS.indexOf(body.lesson) >= 0 && !proef) return J(400, { error: 'les' });
    if (body.mode !== undefined && P.MODES.indexOf(body.mode) < 0) return J(400, { error: 'mode' });
    if (!cat.wedstrijd(body.lesson)) return J(400, { error: 'wedstrijd' }); // F6: every class is a wedstrijd
    // A pilot trial lesson needs a key here too: without a pilot config (opts.pilot) there is no key, so it is refused.
    if ((opts.pilot || proef) && pilotGate(opts.pilot || {}, now(), req.headers['x-proefsleutel'], proef)) return J(403, { error: 'pilot' });
    const gate = beheer.reserve(opts.plan === 'betaald' ? 'betaald' : 'gratis', opts.switchOn !== false);
    if (!gate.ok) return J(503, { error: gate.error });
    let code;
    do code = P.newClassCode(secret); while (classes.has(code));
    const h = newHost(code);
    classes.set(code, h);
    const oefen = !!opts.pilot && nooitTellen(opts.pilot, now(), req.headers['x-proefsleutel']);
    const r = await h.run((room) => room.createClass({ code, lesson: body.lesson, minutes: body.minutes, mode: body.mode, tellen: body.tellen, oefen, proef, onderzoek: proef && body.onderzoek === true, lescode: body.lescode }));
    h.created = true;
    if (!r || !r.code) { classes.delete(code); h.stop(); return J(400, { error: (r && r.err) || 'les' }); }
    J(200, { code: r.code, key: r.key, recovery: r.recovery, expiresAt: r.expiresAt });
  }

  async function onFallback(req, res, url, route, code, cors) {
    if (!fallbackOn) { req.socket.destroy(); return; }
    const J = (status, obj) => send(res, status, typeof obj === 'string' ? obj : JSON.stringify(obj), jsonHeaders(cors));
    const want = route === 'zend' ? 'POST' : 'GET';
    if (req.method !== want) return send(res, 405, 'Method not allowed', Object.assign({ Allow: want + ', OPTIONS' }, cors));
    if (!P.checkClassCode(code, secret) || !hostOf(code)) return J(200, { error: 'no-class' });
    const key = req.headers['x-docentsleutel'];
    let team = null, frames = [];
    if (route === 'zend') {
      const b = parseFallbackBody(await readBody(req, FALLBACK_BODY_MAX));
      if (!b) return J(400, { error: 'bad-frame' });
      team = b.team; frames = b.frames;
    } else team = url.searchParams.get('team');
    let who;
    if (key != null) { if (!P.KEY_RE.test(key)) return J(200, { error: 'key' }); who = { key }; }
    else { if (!P.TEAM_RE.test(team || '')) return J(200, { error: 'team' }); who = { team }; }
    const r = await on(code, (room) => room.fallback(route, who, frames));
    if (!r) return J(200, { error: 'no-class' });
    J(r.status, r.body);
  }

  async function onRecover(req, res, code, cors) {
    const J = (status, obj) => send(res, status, JSON.stringify(obj), jsonHeaders(cors));
    if (req.method !== 'POST') return send(res, 405, 'Method not allowed', Object.assign({ Allow: 'POST, OPTIONS' }, cors));
    if (!P.checkClassCode(code, secret) || !hostOf(code)) return J(200, { error: 'no-class' });
    let b = null;
    try { b = JSON.parse((await readBody(req)) || 'null'); } catch (e) { b = null; }
    const given = P.normCode(b && typeof b.herstel === 'string' ? b.herstel : '');
    if (!P.checkRecoveryCode(given, secret)) return J(200, { error: 'herstel' });
    J(200, (await on(code, (room) => room.recover(given))) || { error: 'no-class' });
  }

  async function onApi(req, res, url, origin, r) {
    if (origin && !originAllowed(origin, allowed)) return send(res, 403, 'Forbidden');
    const cors = origin ? corsHeaders(origin, 'GET, POST, OPTIONS') : {};
    if (req.method === 'OPTIONS') return send(res, 204, '', cors);
    const J = (status, obj) => send(res, status, JSON.stringify(obj), jsonHeaders(cors));
    if (r.route === 'netwerktest') return fallbackOn ? J(200, { ok: true }) : req.socket.destroy();
    if (r.route === 'status') return J(200, Object.assign({ plan: opts.plan === 'betaald' ? 'betaald' : 'gratis' }, beheer.status(!!opts.adminKey && req.headers['x-beheersleutel'] === opts.adminKey)));
    if (r.route === 'beheer') {
      if (req.method !== 'POST' || !opts.adminKey || req.headers['x-beheersleutel'] !== opts.adminKey) return J(403, { error: 'beheer' });
      let b = null; try { b = JSON.parse((await readBody(req)) || 'null'); } catch (e) { b = null; }
      if (!b || typeof b.nieuweKlassen !== 'boolean') return J(400, { error: 'bad-frame' });
      return J(200, beheer.setSwitch(b.nieuweKlassen));
    }
    if (r.route === 'export') {
      if (req.method !== 'GET' || !opts.exportKey || req.headers['x-exportsleutel'] !== opts.exportKey) return J(403, { error: 'export' });
      return J(200, tellingen.export());
    }
    if (r.route === 'klas') return onCreate(req, res, origin);
    if (r.route === 'ws') return send(res, 426, 'Expected WebSocket');
    if (r.route === 'herstel') return onRecover(req, res, r.code, cors);
    return onFallback(req, res, url, r.route, r.code, cors);
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const origin = req.headers.origin || '';
    if (url.pathname === '/health') return send(res, 200, 'ok', originAllowed(origin, allowed) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {});
    const r = parsePath(url.pathname);
    if (r) { onApi(req, res, url, origin, r).catch(() => { try { send(res, 500, '{"error":"relay"}', jsonHeaders()); } catch (e) { /* gone */ } }); return; }
    if (url.pathname.startsWith('/api/')) return send(res, 404, 'Not found');
    if (!staticOn) return send(res, 404, 'Not found');
    // The short join link /k/<code> and '/' as on the own domain (src/worker.js page routes, PLAN v3 VE8).
    const to = pageRedirect(url.pathname);
    if (to && (req.method === 'GET' || req.method === 'HEAD')) return send(res, 302, '', { Location: to });
    const host = String(req.headers.host || '').replace(/[^A-Za-z0-9.:\[\]-]/g, '') || 'localhost';
    serveStatic(req, res, url, root, 'ws://' + host, cat.known);
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * P.MAX_FRAME });
  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://localhost');
    const origin = req.headers.origin || '';
    const r = parsePath(url.pathname);
    if (!r || (r.route !== 'ws' && r.route !== 'netwerktest') || (origin && !originAllowed(origin, allowed)) || (r.route === 'netwerktest' && !wsOn)) {
      socket.end('HTTP/1.1 ' + (!r ? '404 Not Found' : '403 Forbidden') + '\r\nConnection: close\r\n\r\n');
      return;
    }
    if (r.route === 'netwerktest') { wss.handleUpgrade(req, socket, head, (ws) => { ws.send('{"t":"pong"}'); ws.close(1000, 'check'); }); return; }
    wss.handleUpgrade(req, socket, head, (ws) => onSocket(ws, r.code));
  });
  let wsOn = true; // tests: refuse every socket upgrade on the network test, as a proxy that blocks WebSockets would

  function refuse(ws, code) { ws.send(errorFrame(code)); ws.close(1000, 'geweigerd'); }
  async function onSocket(ws, code) {
    if (!P.checkClassCode(code, secret) || !hostOf(code)) return refuse(ws, 'no-class');
    const h = hostOf(code);
    const w = new FakeWs((text) => { if (ws.readyState === 1) ws.send(text); }, (c, why) => { try { ws.close(c >= 4000 || c === 1000 ? c : 1000, why); } catch (e) { /* gone */ } }, false);
    const queue = [];
    let ready = false;
    ws.on('message', (data, isBinary) => {
      const t = isBinary ? null : data.toString('utf8');
      const go = () => on(code, (room) => room.message(w, isBinary ? new Uint8Array(data) : t));
      if (ready) go(); else queue.push(go);
    });
    ws.on('close', () => {
      if (w.closedWith) { if (ready) on(code, (room) => room.closed(w)); return; }
      w.closedWith = { code: 1006, reason: 'client' };
      if (ready) on(code, (room) => room.closed(w));
    });
    ws.on('error', () => { /* close follows */ });
    const err = await on(code, (room) => room.accept(w, code));
    if (err === undefined || err) { refuse(ws, err || 'no-class'); return; }
    ready = true;
    queue.splice(0).forEach((go) => go());
  }

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port == null ? 8787 : opts.port, opts.host || '127.0.0.1', () => {
      const a = server.address();
      const hostName = a.family === 'IPv6' ? '[' + a.address + ']' : a.address;
      resolve({
        port: a.port, url: 'http://' + hostName + ':' + a.port, wsUrl: 'ws://' + hostName + ':' + a.port, classes, secret, beheer, tellingen,
        // The class as relay-core has it ({cls, teams}), or null. Rebuilds the object from storage when it is hibernating.
        exportClass: (code) => { const h = hostOf(P.normCode(code)); if (!h) return null; const room = h.get(); const out = room.core.exportClass(P.normCode(code)); if (opts.hibernate === 'always') h.hibernate(); return out; },
        // tests: block the fallback and the socket probe like a strict proxy would
        setFallback: (on_) => { fallbackOn = !!on_; },
        setSockets: (on_) => { wsOn = !!on_; },
        close: () => new Promise((done) => {
          for (const h of classes.values()) h.stop();
          for (const ws of wss.clients) ws.terminate();
          wss.close();
          server.close(() => done());
          if (server.closeAllConnections) server.closeAllConnections();
        })
      });
    });
  });
}

function arg(name, def) { const i = process.argv.indexOf(name); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const extra = arg('--origins', ''); // extra page origins (other devices on the LAN), on top of the defaults
  startDevServer({ port: Number(arg('--port', process.env.PORT || 8787)), host: arg('--host', '127.0.0.1'), static: process.argv.indexOf('--no-static') < 0,
    hibernate: process.argv.indexOf('--hibernate') >= 0 ? 'always' : false, origins: extra ? DEFAULT_ORIGINS.concat(extra.split(',')).join(',') : undefined })
    .then((s) => {
      console.log('Escape 18 relay (lokaal) op ' + s.wsUrl);
      if (process.argv.indexOf('--no-static') < 0) console.log('Docent: ' + s.url + '/live/docent/   Leerling: ' + s.url + '/live/speel/');
    })
    .catch((e) => { console.error('Starten mislukt: ' + e.message); process.exit(1); });
}
