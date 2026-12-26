/* Een browser met de les uit deze map, zonder iets naar buiten: Google wordt nagedaan met backend/Code.gs, al het andere wordt geweigerd en geteld. */
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { startStatic, REPO } from '../../../tests/e2e/lib/servers.mjs'; import { installGoogleMock, newBackend, GOOGLE } from '../../../tests/e2e/lib/backend-mock.mjs';
const req = createRequire(path.join(REPO, 'tests/e2e/package.json')); export const { chromium } = req('playwright'); export { REPO };
export async function omgeving({ viewport = { width: 1366, height: 768 }, touch = false, klok = null, rustig = false } = {}) {
  const srv = await startStatic(0), site = srv.url || `http://127.0.0.1:${(srv.server || srv).address().port}/escape18/`, b = await chromium.launch(), backend = newBackend(), M = { fouten: [], extern: [], backend, site };
  M.context = await b.newContext({ viewport, hasTouch: touch, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', reducedMotion: rustig ? 'reduce' : 'no-preference' }); M.mock = await installGoogleMock(M.context, { backend, mode: 'ok' });
  await M.context.route(u => !/^http:\/\/127\.0\.0\.1/.test(u.href) && !GOOGLE.test(u.href) && !/^(data|blob|about):/.test(u.href), r => { M.extern.push(r.request().url()); return r.abort('blockedbyclient'); });
  await M.context.addInitScript(() => { window.E18_REST_MS = 0; window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || '') + ' ' + (e.sample || ''))); });
  const hook = p => { p.on('console', m => { if (m.type() === 'error') M.fouten.push(m.text().slice(0, 300)); }); p.on('pageerror', e => M.fouten.push(String(e.stack || e).slice(0, 500))); p.on('dialog', d => d.accept()); }; M.context.on('page', hook);
  M.pagina = async (url, tijd = klok) => { const p = await M.context.newPage(); if (tijd) await p.clock.install({ time: new Date(tijd) }); if (url) await p.goto(url); return p; };
  M.klaar = async () => { await b.close(); (srv.server || srv).close(); };
  return M;
}
