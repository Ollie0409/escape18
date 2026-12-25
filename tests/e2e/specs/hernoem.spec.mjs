// Hernoemtool (Escape 18 naar Opgeregeld, februari 2027): tools/hernoem.py mag bij --droog en --toepassen alleen zichtbare merktekst raken.
// De eigenlijke controles staan in tests/test_hernoem.py (alleen standaardbibliotheek); deze spec draait ze mee in de e2e-suite:
// de droge run op de repo faalt als groep (a) een URL, opslagsleutel, e-mailadres, "Route 18", "18-check" of "Expeditie 18" zou raken.
import { test, expect } from '../lib/fixtures.mjs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

test('tools/hernoem.py: groep (a) raakt geen URL, opslagsleutel, Route 18, 18-check of Expeditie 18', () => {
  test.setTimeout(240000);
  let out = '', code = 0;
  try { out = execFileSync('python3', [path.join(REPO, 'tests', 'test_hernoem.py')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], cwd: REPO }); }
  catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); code = e.status; }
  expect(code, out.split('\n').slice(-30).join('\n')).toBe(0);
});
