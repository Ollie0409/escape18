// Local servers for the e2e suite.
// - Static server: maps /escape18/ to the repo root, like GitHub Pages (directory index, 404.html with status 404,
//   301 from /escape18/x to /escape18/x/ for a folder). Every 404 is recorded.
// - Trap proxy: every browser is launched with this as its HTTP(S) proxy, so a request that escapes Playwright routing
//   (for example a sendBeacon after the page closed) never reaches the internet. Each attempt is recorded; the suite fails on any.
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

export const REPO = path.resolve(new URL('../../../', import.meta.url).pathname);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.vtt': 'text/vtt', '.md': 'text/plain; charset=utf-8'
};

export function startStatic(port = 0, { slowMs = 0 } = {}) {
  const misses = [];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    let p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '/escape18') { res.writeHead(301, { Location: '/escape18/' }); return res.end(); }
    if (!p.startsWith('/escape18/')) { misses.push(p); res.writeHead(404); return res.end('not under /escape18/'); }
    const rel = p.slice('/escape18/'.length);
    // App rond je 18e met echte 18 Hulp-inhoud: die build staat buiten de repo (E18_APP_ECHT) en komt op /escape18/app-echt/.
    const echt = process.env.E18_APP_ECHT && (rel === 'app-echt' || rel.startsWith('app-echt/')) ? path.resolve(process.env.E18_APP_ECHT) : null;
    const basis = echt || REPO;
    let file = echt ? path.join(echt, rel.slice('app-echt'.length)) : path.join(REPO, rel);
    if (!file.startsWith(basis) || rel.split('/').some(s => s.startsWith('.'))) { res.writeHead(403); return res.end(); }
    try {
      const st = fs.statSync(file);
      if (st.isDirectory()) {
        if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + u.search }); return res.end(); }
        file = path.join(file, 'index.html');
      }
    } catch { /* handled below */ }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      misses.push(p);
      const nf = path.join(REPO, '404.html');
      res.writeHead(404, { 'Content-Type': TYPES['.html'] });
      return res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'not found');
    }
    const send = () => { res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(file).pipe(res); };
    if (slowMs) setTimeout(send, slowMs); else send();
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, port: server.address().port, misses })));
}

// Refuses every proxied connection and records the target host. Nothing is forwarded.
export function startTrapProxy(port = 0, logFile) {
  const hits = [];
  const server = net.createServer(sock => {
    let buf = '';
    sock.on('data', d => {
      buf += d.toString('latin1');
      const line = buf.split('\r\n')[0];
      if (!line) return;
      const m = /^(\w+)\s+(\S+)/.exec(line);
      const hit = { at: new Date().toISOString(), method: m ? m[1] : '?', target: m ? m[2] : line.slice(0, 200) };
      hits.push(hit);
      if (logFile) fs.appendFileSync(logFile, JSON.stringify(hit) + '\n');
      sock.end('HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');
    });
    sock.on('error', () => {});
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, port: server.address().port, hits })));
}

// Run standalone: node tests/e2e/lib/servers.mjs [port] serves the site on http://127.0.0.1:port/escape18/
if (import.meta.url === `file://${process.argv[1]}`) {
  const { port } = await startStatic(Number(process.argv[2] || 8018));
  console.log(`Escape 18 on http://127.0.0.1:${port}/escape18/`);
}
