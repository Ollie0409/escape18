// Starts the static site and the trap proxy for the whole run; the returned function stops them and fails the run when any
// request reached the trap proxy (it would have left the machine without the mock).
import fs from 'node:fs';
import { startStatic, startTrapProxy } from './servers.mjs';

export default async function globalSetup() {
  const port = Number(process.env.E18_PORT || 8018), trap = Number(process.env.E18_TRAP || 8019);
  const log = new URL('../test-results/trap-proxy.log', import.meta.url).pathname;
  fs.mkdirSync(new URL('../test-results/', import.meta.url).pathname, { recursive: true });
  fs.writeFileSync(log, '');
  const s = await startStatic(port), t = await startTrapProxy(trap, log);
  return async () => {
    s.server.close(); t.server.close();
    fs.writeFileSync(new URL('../test-results/static-404.json', import.meta.url).pathname, JSON.stringify(s.misses, null, 1));
    // The trap forwards nothing, so a hit never reaches the internet. Hits are expected only from requests Chromium sends while a page
    // unloads (keepalive fetch on visibilitychange, beacons), which Playwright routing cannot see. Anything else means a route is missing.
    const odd = t.hits.filter(h => !/^CONNECT script\.google(usercontent)?\.com:443$/.test(h.method + ' ' + h.target));
    console.log(`\nTrap proxy: ${t.hits.length} request(s) refused (none forwarded)` + (t.hits.length ? ': ' + [...new Set(t.hits.map(h => h.target))].join(', ') : '') + '.');
    if (odd.length) { console.error('TRAP PROXY: unexpected hosts: ' + odd.map(h => h.target).join(', ')); process.exitCode = 1; }
  };
}
