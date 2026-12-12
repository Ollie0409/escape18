#!/usr/bin/env node
/* Escape 18 relay for local play and tests: Node + `ws`, around the same live/core/relay-core.js as src/worker.js.
   Same routes as the Worker: POST /api/class, GET /ws?code=..&role=..&key=..|team=.. (and ?probe=1), POST|GET /api/poll
   (long-polling, shared.js makePollHub), GET /health.
   With static files on (default) it also serves, read-only, what the live mode needs and nothing else (like the Worker's static
   assets in PLAN v3 4.1): live/ at /live/, the lesson folders named in live/catalog.json at /<slug>/ and the root config.js that
   the lessons load. Everything else in the repo (platform/, backend/, docs/, .git) is 404; / redirects to /live/.
   So http://localhost:8787/live/docent/ works; the served live/core/config.js gets relay = 'ws://<this host>' (in memory only,
   the file on disk is not changed).
   Classes live in memory: a restart forgets them. Nothing is logged except the start-up line.
   Usage: node dev-server.mjs [--port 8787] [--host 127.0.0.1] [--no-static] [--origins http://192.168.1.5,...] */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import P from '../live/core/protocol.js';
import RC from '../live/core/relay-core.js';
import { DEFAULT_ORIGINS, catalogIndex, corsHeaders, errorFrame, jsonHeaders, makePollHub, makeRouter, MAX_BODY, originAllowed, originList, parseCreateBody, POLL_BODY_MAX, wsParams } from './src/shared.js';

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
  return { rooms: (s) => cur().rooms(s), known: (s) => cur().known(s), wedstrijd: (s) => cur().wedstrijd(s), size: () => cur().size };
}

// relay-core createClass errors -> API error codes: les (unknown lesson), mode (bad mode), wedstrijd (lesson without the flag).
function createError(e) { const m = e && e.message; return m === 'mode' || m === 'wedstrijd' ? m : 'les'; }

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

// Start a relay. Resolves to {url, wsUrl, port, core, hub, close()}. opts.poll: options for makePollHub (tests: holdMs, ttlMs).
export function startDevServer(opts) {
  opts = opts || {};
  const root = path.resolve(opts.root || REPO_ROOT);
  const cat = catalogLoader(opts.catalog || path.join(root, 'live', 'catalog.json'));
  const allowed = originList(opts.origins);
  const core = RC.create({ rooms: cat.rooms, known: cat.known, wedstrijd: cat.wedstrijd, now: opts.now });
  const socks = new Map(); // conn -> ws
  const hub = makePollHub(Object.assign({
    connect: (p) => { const r = core.connect(p.code, { role: p.role, key: p.key, team: p.team }); return r.ok ? { conn: r.conn } : { err: r.err }; },
    receive: (c, text) => route(core.receive(c, text)),
    disconnect: (c) => route(core.disconnect(c)),
    now: opts.now
  }, opts.poll || {}));
  const route = makeRouter(core,
    (c, text) => { if (hub.has(c)) { hub.push(c, text); return; } const ws = socks.get(c); if (ws && ws.readyState === 1) ws.send(text); },
    (c) => { if (hub.has(c)) { hub.close(c); return; } const ws = socks.get(c); socks.delete(c); if (ws) ws.close(1000, 'einde'); },
    { intervalMs: opts.teamIntervalMs });
  let pollBlocked = false; // tests: stop answering /api/poll (as if a proxy drops it), see setPoll()

  async function onPoll(req, res, url, origin) {
    if (pollBlocked) { req.socket.destroy(); return; }
    if (origin && !originAllowed(origin, allowed)) return send(res, 403, 'Forbidden');
    const cors = origin ? corsHeaders(origin, 'GET, POST, OPTIONS') : {};
    if (req.method === 'OPTIONS') return send(res, 204, '', cors);
    if (req.method !== 'GET' && req.method !== 'POST') return send(res, 405, 'Method not allowed', Object.assign({ Allow: 'GET, POST, OPTIONS' }, cors));
    let text = '';
    if (req.method === 'POST') { text = await readBody(req, POLL_BODY_MAX); if (text === null) return send(res, 413, JSON.stringify({ error: 'bad-frame' }), jsonHeaders(cors)); }
    let gone = false;
    res.on('close', () => { gone = true; });
    const r = await hub.request(req.method, url.searchParams, text);
    if (!gone) send(res, r.status, r.body, jsonHeaders(cors));
  }
  const staticOn = opts.static !== false;

  async function onCreate(req, res, origin) {
    if (!originAllowed(origin, allowed)) return send(res, 403, 'Forbidden');
    const cors = corsHeaders(origin);
    if (req.method === 'OPTIONS') return send(res, 204, '', cors);
    if (req.method !== 'POST') return send(res, 405, 'Method not allowed', Object.assign({ Allow: 'POST, OPTIONS' }, cors));
    const body = parseCreateBody(await readBody(req));
    if (!body || !cat.known(body.lesson)) return send(res, 400, JSON.stringify({ error: 'les' }), jsonHeaders(cors));
    let r;
    try { r = core.createClass(body); } catch (e) { return send(res, 400, JSON.stringify({ error: createError(e) }), jsonHeaders(cors)); }
    send(res, 200, JSON.stringify({ code: r.code, key: r.key, expiresAt: r.expiresAt }), jsonHeaders(cors));
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const origin = req.headers.origin || '';
    if (url.pathname === '/api/class') { onCreate(req, res, origin); return; }
    if (url.pathname === '/api/poll') { onPoll(req, res, url, origin); return; }
    if (url.pathname === '/health') return send(res, 200, 'ok', originAllowed(origin, allowed) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {});
    if (url.pathname === '/ws') return send(res, 426, 'Expected WebSocket');
    if (!staticOn) return send(res, 404, 'Not found');
    const host = String(req.headers.host || '').replace(/[^A-Za-z0-9.:\[\]-]/g, '') || 'localhost';
    serveStatic(req, res, url, root, 'ws://' + host, cat.known);
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * P.MAX_FRAME });
  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://localhost');
    const origin = req.headers.origin || '';
    if (url.pathname !== '/ws' || (origin && !originAllowed(origin, allowed))) {
      socket.end('HTTP/1.1 ' + (url.pathname !== '/ws' ? '404 Not Found' : '403 Forbidden') + '\r\nConnection: close\r\n\r\n');
      return;
    }
    if (url.searchParams.get('probe') === '1') { wss.handleUpgrade(req, socket, head, (ws) => { ws.send('{"t":"pong"}'); ws.close(1000, 'check'); }); return; }
    wss.handleUpgrade(req, socket, head, (ws) => onSocket(ws, wsParams(url.searchParams)));
  });

  function onSocket(ws, p) {
    const r = core.connect(p.code, { role: p.role, key: p.key, team: p.team });
    if (!r.ok) { ws.send(errorFrame(r.err)); ws.close(1000, 'geweigerd'); return; }
    const conn = r.conn;
    socks.set(conn, ws);
    ws.on('message', (data, isBinary) => {
      if (isBinary) { ws.send(errorFrame('bad-frame')); return; }
      route(core.receive(conn, data.toString('utf8')));
    });
    ws.on('close', () => { if (socks.get(conn) === ws) socks.delete(conn); route(core.disconnect(conn)); });
    ws.on('error', () => { /* close follows */ });
  }

  const sweepT = setInterval(() => { route(core.sweep()); hub.sweep(); }, opts.sweepMs || 30000);
  sweepT.unref();

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port == null ? 8787 : opts.port, opts.host || '127.0.0.1', () => {
      const a = server.address();
      const hostName = a.family === 'IPv6' ? '[' + a.address + ']' : a.address;
      resolve({
        port: a.port, url: 'http://' + hostName + ':' + a.port, wsUrl: 'ws://' + hostName + ':' + a.port, core, hub,
        setPoll: (on) => { pollBlocked = !on; },
        sweep: () => route(core.sweep()),
        close: () => new Promise((done) => {
          clearInterval(sweepT);
          route.stop();
          hub.stop();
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
  startDevServer({ port: Number(arg('--port', process.env.PORT || 8787)), host: arg('--host', '127.0.0.1'), static: process.argv.indexOf('--no-static') < 0, origins: extra ? DEFAULT_ORIGINS.concat(extra.split(',')).join(',') : undefined })
    .then((s) => {
      console.log('Escape 18 relay (lokaal) op ' + s.wsUrl);
      if (process.argv.indexOf('--no-static') < 0) console.log('Docent: ' + s.url + '/live/docent/   Leerling: ' + s.url + '/live/speel/');
    })
    .catch((e) => { console.error('Starten mislukt: ' + e.message); process.exit(1); });
}
