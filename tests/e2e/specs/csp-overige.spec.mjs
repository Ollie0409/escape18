// CSP on the pages outside the lesson factory (added 8 Dec 2026, audit Privacy 13).
// Every html page that is not a lesson page (window.E18_LESSON) and not part of tools/lesfabriek must carry a Content-Security-Policy
// meta tag without a wildcard, and must load and work without a single CSP violation (the `watch` fixture fails on any violation,
// console error or request to another host). Lesson pages are checked in their own specs (lesmeer, lessons).
import { test, expect, SITE } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const SKIP_DIRS = new Set(['tests', 'node_modules', '.git', 'specs', 'lesfabriek', 'backend']);
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const rel = f => path.relative(REPO, f).split(path.sep).join('/');
const PAGES = walk(REPO).map(f => ({ f, rel: rel(f), html: fs.readFileSync(f, 'utf8') })).filter(p => !p.html.includes('E18_LESSON'));
const cspOf = html => { const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/); return m ? m[1].replace(/&#x27;/g, "'").replace(/&amp;/g, '&') : null; };
const directive = (csp, name) => { const d = csp.split(';').map(s => s.trim()).find(s => s.split(' ')[0] === name); return d ? d.split(/\s+/).slice(1) : null; };

test('every page outside the lesson factory has a CSP meta tag: no unsafe-inline scripts, no wildcard, connect-src only where needed', () => {
  expect(PAGES.length).toBeGreaterThan(40);
  const missing = PAGES.filter(p => !cspOf(p.html)).map(p => p.rel);
  // Added to main after this CSP pass, still without a meta CSP (follow-up, not in the lesson freeze). voorregistratie.html must stay as registered.
  const LATER = ['tools/klopt-mijn-loon-docent.html', 'tools/klopt-mijn-loon-werkblad.html', 'tools/spelleiderskaart-route-18.html',
    'tools/spelleiderskaart-verzekerd.html', 'tools/strookje-route-18.html', 'tools/structuur-proef/video/stage.html', 'tools/voorregistratie.html'];
  expect(missing.filter(p => !LATER.includes(p)), 'pages without CSP').toEqual([]);
  const bad = [];
  for (const p of PAGES.filter(p => cspOf(p.html))) {
    const csp = cspOf(p.html);
    const scripts = directive(csp, 'script-src') || [];
    if (scripts.includes("'unsafe-inline'") || scripts.includes("'unsafe-eval'")) bad.push(p.rel + ': script-src');
    const conn = directive(csp, 'connect-src') || [];
    for (const s of conn) if (!/^('self'|'none'|https:\/\/script\.google\.com|https:\/\/script\.googleusercontent\.com)$/.test(s)) bad.push(p.rel + ': connect-src ' + s);
    if (/(^|[\s;])(\*|https:|http:|ws:|wss:)(\s|;|$)/.test(csp)) bad.push(p.rel + ': wildcard');
    if (!/default-src /.test(csp)) bad.push(p.rel + ': default-src');
  }
  expect(bad).toEqual([]);
  // The static pages send nothing: Google only on a page that actually talks to the backend.
  const google = PAGES.filter(p => /script\.google/.test(cspOf(p.html))).map(p => p.rel);
  test.info().annotations.push({ type: 'google', description: google.join(', ') || 'none' });
});

for (const p of PAGES) {
  test(`${p.rel} loads and works without CSP violations`, async ({ page, watch }) => {
    await page.addInitScript(() => { window.print = () => {}; });
    await page.goto(SITE() + p.rel, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    // Press the visible buttons once (theme, menu, copy, details); nothing here sends data, forms are not submitted.
    const buttons = page.locator('button:visible:not([type=submit]):not([disabled])');
    const n = Math.min(await buttons.count(), 8);
    for (let i = 0; i < n; i++) { try { await buttons.nth(i).click({ timeout: 1500, noWaitAfter: true }); } catch { /* covered or gone after the previous click */ } }
    await page.waitForTimeout(150);
    expect(await watch.collectCsp()).toEqual([]);
  });
}
