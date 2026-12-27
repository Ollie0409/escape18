// Gedeeld voor de proeven van Zeker weten?. Niets gaat naar buiten: config.js krijgt een nepadres, alles buiten 127.0.0.1 wordt afgevangen en geteld.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import fs from 'node:fs';
export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const mod = [REPO, process.env.E18_REPO || REPO].map(r => r + '/tests/e2e/node_modules/playwright/index.mjs').find(fs.existsSync);
export const { chromium, webkit, firefox } = await import(mod);
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', pdf: 'application/pdf', m4a: 'audio/mp4', svg: 'image/svg+xml', woff2: 'font/woff2' };
export function serve(port = 0) { return new Promise(ok => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/escape18/, ''); if (p.endsWith('/')) p += 'index.html'; const f = path.join(REPO, p); if (!f.startsWith(REPO) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': (MIME[f.split('.').pop()] || 'application/octet-stream') + '; charset=utf-8' }); r.end(fs.readFileSync(f)); }); s.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/escape18/route-18-zeker/`, stop: () => s.close() })); }); }
export const NEP = 'https://script.google.com/macros/s/NEP/exec';
export async function context(browser, o = {}) { // o: viewport, klok (ISO), traag (houd de leestijden), extra contextopties
  const c = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' }, o.ctx || {}, o.viewport ? { viewport: o.viewport } : {}));
  const log = { events: [], fouten: [], buiten: [] };
  await c.route('**/*', async r => { const u = r.request().url(); if (/^(data|blob):/.test(u)) return r.continue(); if (u.startsWith('http://127.0.0.1')) { if (u.endsWith('/config.js')) return r.fulfill({ contentType: 'text/javascript', body: `window.E18_CONFIG={endpoint:${JSON.stringify(o.endpoint === undefined ? NEP : o.endpoint)},contact:'test@example.org'};` }); return r.continue(); }
    if (u.startsWith(NEP)) { if (r.request().method() === 'POST') { try { log.events.push(...JSON.parse(r.request().postData())); } catch (e) { log.fouten.push('onleesbare batch'); } return r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }); } return r.fulfill({ contentType: 'application/json', body: '{"enough":false}' }); }
    log.buiten.push(u); return r.abort(); });
  await c.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + (e.sample || e.blockedURI))); });
  if (!o.traag) await c.addInitScript(() => { window.E18_READ_MS = 0; window.E18_REST_MS = 0; });
  c.on('page', p => { p.on('console', m => { if (m.type() === 'error') log.fouten.push(m.text().slice(0, 300)); }); p.on('pageerror', e => log.fouten.push('PE ' + e.message + (e.stack || '').split('\n')[1])); });
  if (o.klok) { await c.clock.install({ time: new Date(o.klok) }); }
  return { c, log }; }
export const csp = p => p.evaluate(() => window.__csp || []);
// een geldige klascode voor een set, met de controlesom van de les
export function code(K, set, nr = 0) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let n = 0; for (const a of A) for (const b of A) for (const c of A) for (const d of A) { const k = a + b + c + d + 'K'; if (K.codeOk(k) && K.setVan(k) === set && n++ === nr) return k; } }
const req = createRequire(import.meta.url); export function kern() { req('../src/kern.js'); return globalThis.ZW.kern; }
