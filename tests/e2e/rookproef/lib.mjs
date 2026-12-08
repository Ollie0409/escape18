import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { chromium } from 'playwright';
import { installGoogleMock, newBackend, GOOGLE } from '../lib/backend-mock.mjs';
import { startTrapProxy } from '../lib/servers.mjs';
export const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
export const PORT = Number(process.env.QPORT || 8510); export const TRAPPORT = PORT + 1; export const SITE = 'http://127.0.0.1:' + PORT + '/escape18/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain' };
// Static server like GitHub Pages: gzip for text, max-age=600.
export function startServer(port = 8510) {
  const log = [];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    if (p === '/') { res.writeHead(301, { Location: '/escape18/' }); return res.end(); }
    if (!p.startsWith('/escape18/')) { res.writeHead(404); return res.end(); }
    let file = path.join(REPO, p.slice('/escape18/'.length));
    try { const st = fs.statSync(file); if (st.isDirectory()) { if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + u.search }); return res.end(); } file = path.join(file, 'index.html'); } } catch {}
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { log.push({ miss: p }); res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(REPO + '/404.html')); }
    const ext = path.extname(file).toLowerCase(); const type = TYPES[ext] || 'application/octet-stream';
    let body = fs.readFileSync(file); const h = { 'Content-Type': type, 'Cache-Control': 'max-age=600' };
    if (/html|javascript|css|json|svg|xml|text/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body); h['Content-Encoding'] = 'gzip'; }
    h['Content-Length'] = body.length; log.push({ url: p, bytes: body.length });
    res.writeHead(200, h); res.end(body);
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, log })));
}
export async function launch() { return chromium.launch({ channel: 'chrome', args: ['--no-first-run'] }); }
export const PROFILES = { fast: null, slow3g: { latency: 400, down: 400 * 1024 / 8, up: 400 * 1024 / 8 }, school: { latency: 150, down: 1.5 * 1024 * 1024 / 8, up: 750 * 1024 / 8 } };
// New device (own context). opts: vp:[w,h], net: profile name, mode: mock mode, backend
export async function device(browser, { vp = [1366, 768], net = 'fast', mode = 'ok', backend, trap = TRAPPORT, delayMs, ua } = {}) {
  const context = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', userAgent: ua, proxy: { server: `http://127.0.0.1:${trap}`, bypass: '127.0.0.1,localhost' } });
  const mock = await installGoogleMock(context, { backend: backend || newBackend(), mode, delayMs });
  const ext = [];
  await context.route(url => !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(url.href) && !GOOGLE.test(url.href) && !/^(data|blob|about):/.test(url.href), r => { ext.push(r.request().url()); r.abort('blockedbyclient'); });
  await context.addInitScript(() => { const n = navigator, o = n.sendBeacon && n.sendBeacon.bind(n); if (o) n.sendBeacon = function (u, d) { if (/script\.google/.test(String(u))) return true; return o.apply(n, arguments); }; });
  const page = await context.newPage();
  const errs = { console: [], page: [], req: [] };
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.console.push(m.type() + ': ' + m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.page.push(String(e.message).slice(0, 200)));
  page.on('requestfailed', r => errs.req.push(r.url().slice(0, 120) + ' ' + (r.failure() || {}).errorText));
  const d = { context, page, mock, errs, ext };
  d.throttle = async name => {
    const p = PROFILES[name]; d.cdp = d.cdp || await context.newCDPSession(page);
    await d.cdp.send('Network.enable');
    await d.cdp.send('Network.emulateNetworkConditions', p ? { offline: false, latency: p.latency, downloadThroughput: p.down, uploadThroughput: p.up } : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  };
  if (net !== 'fast') await d.throttle(net);
  return d;
}
// Generic layout probe on the current page
export async function probe(page) {
  return page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight, de = document.documentElement;
    const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const wide = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.getBoundingClientRect().right > vw + 2 && !e.closest('pre,table,.sr')).slice(0, 4).map(e => e.tagName + '.' + (e.className || '').toString().slice(0, 30) + '#' + e.id);
    const btns = [...document.querySelectorAll('button,[role=button],a.btn,input[type=submit]')].filter(vis);
    const small = btns.filter(b => { const r = b.getBoundingClientRect(); return r.height < 32 || r.width < 32; }).slice(0, 4).map(b => (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 30));
    const prim = document.querySelector('button.btn-primary,button[type=submit],.btn.primary,.btn-main');
    const primBelow = prim && vis(prim) ? Math.round(prim.getBoundingClientRect().bottom - vh) : null;
    const fs = parseFloat(getComputedStyle(document.body).fontSize);
    return { vw, vh, scrollW: de.scrollWidth, scrollH: de.scrollHeight, hOverflow: de.scrollWidth > vw + 1, wide, smallBtns: small, primaryBottomPastFold: primBelow, bodyFont: fs, title: document.title };
  });
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
