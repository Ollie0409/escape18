// Audit blok 4 (5 Dec 2026): the build chain lives in the repository (tools/lesfabriek) and checks itself with one command:
// rebuild from src equals the pages, lesson data validates, CSP on every page with a CSP and on every les/ page, no broken relative link.
import { test, expect } from '../lib/fixtures.mjs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

test('tools/lesfabriek/make.py check passes (rebuild, validate, CSP, links)', () => {
  let out = '', code = 0;
  try { out = execFileSync('python3', [path.join(REPO, 'tools', 'lesfabriek', 'make.py'), 'check'], { encoding: 'utf8' }); }
  catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); code = e.status; }
  test.info().annotations.push({ type: 'make check', description: out.split('\n').slice(-4).join(' | ') });
  expect(out, out).toContain('check: OK');
  expect(code).toBe(0);
});
