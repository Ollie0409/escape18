/* F4 "Zonder telefoon" (PLAN v3 IF1, IF2, VE8, 4.8 rule 6): the deploy bundle (bundle.mjs), the page routes of the own domain
   (short link /k/<code>), same-origin pages, the board route helpers in core/regie.js, and a scan of live/ for device features
   a managed Chromebook or laptop may not have (camera, sensors, vibration, location) and for localStorage writes. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buildBundle, bundleConfig, pickLessons, REPO, SAME_ORIGIN_RELAY, RESEARCH_CONNECT } from '../bundle.mjs';
import { originAllowed, pageRedirect, CLOSED_LESSONS } from '../src/shared.js';
import { startDevServer } from '../dev-server.mjs';

const require = createRequire(import.meta.url);
const Regie = require('../../live/core/regie.js');
const Score = require('../../live/core/score.js');
const CAT = JSON.parse(fs.readFileSync(path.join(REPO, 'live', 'catalog.json'), 'utf8'));
const TOOL = fileURLToPath(new URL('../../tools/pilotpoort.py', import.meta.url));
const git = (...a) => spawnSync('git', ['-C', REPO, ...a], { encoding: 'utf8' });
const REF = git('rev-parse', '--verify', '--quiet', 'origin/main^{commit}').status === 0 ? 'origin/main' : 'HEAD';
const hasPy = spawnSync('python3', ['--version']).status === 0;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'e18-f4-'));
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GITHUB_')));

test('page routes (VE8, LE1): / and /k to the start page, the short link /k/<code> to the pupil page, nothing else', () => {
  assert.equal(pageRedirect('/'), '/live/');
  assert.equal(pageRedirect('/k'), '/live/');
  assert.equal(pageRedirect('/k/'), '/live/');
  assert.equal(pageRedirect('/k/KX7TBQ4'), '/live/speel/?klas=KX7TBQ4');
  assert.equal(pageRedirect('/k/kx7tbq4'), '/live/speel/?klas=KX7TBQ4');
  assert.equal(pageRedirect('/k/KX7-TBQ4/'), '/live/speel/?klas=KX7TBQ4');
  assert.equal(pageRedirect('/k/KX7%20TBQ4'), '/live/speel/?klas=KX7TBQ4');
  for (const bad of ['/k/KX7TBQ', '/k/KX7TBQ44', '/k/KX0TBQ4', '/k/%E0%A4%A', '/k/<script>', '/k/a/b']) assert.equal(pageRedirect(bad), '/live/', bad);
  for (const none of ['/live/', '/maandbudget/', '/api/klas', '/kk/KX7TBQ4', '/K/KX7TBQ4', '/favicon.ico']) assert.equal(pageRedirect(none), null, none);
});

test('same origin (VE8): a page of the Worker itself is always allowed, so the domain is never in ALLOWED_ORIGINS', () => {
  const list = ['https://ollie0409.github.io'];
  assert.equal(originAllowed('https://kort.nl', list, 'https://kort.nl'), true);
  assert.equal(originAllowed('https://kort.nl', list, 'https://ander.nl'), false);
  assert.equal(originAllowed('https://kort.nl', list), false);
  assert.equal(originAllowed('', list, ''), false);
  assert.equal(originAllowed('https://ollie0409.github.io', list, 'https://kort.nl'), true);
});

test('bundle: the lessons with the wedstrijd flag, the pilot lessons only as "proef", live/ with the own-origin relay and a matching catalog', () => {
  const dir = tmp(), out = path.join(dir, 'site');
  try {
    const s = buildBundle({ out, ref: REF });
    const onRef = git('ls-tree', '--name-only', REF).stdout.split('\n');
    // Pilot trial (19 December 2026): route-18, route-18-v11 and verzekerd only with wedstrijd 'proef', and only when the folder
    // is on the ref (the reserve address arrives with PR #146).
    const flagged = CAT.lessons.filter((l) => (l.wedstrijd === true && CLOSED_LESSONS.indexOf(l.slug) < 0) || (l.wedstrijd === 'proef' && CLOSED_LESSONS.indexOf(l.slug) >= 0 && onRef.indexOf(l.slug) >= 0)).map((l) => l.slug);
    assert.deepEqual(s.lessons, flagged);
    assert.ok(s.lessons.length >= 1);
    const tops = fs.readdirSync(out).sort();
    assert.deepEqual(tops, ['_headers', 'config.js', 'live'].concat(flagged).sort());
    for (const no of CLOSED_LESSONS) assert.equal(fs.existsSync(path.join(out, no)), s.proef.indexOf(no) >= 0, no);
    // Only a pilot lesson folder may name the Apps Script origins, exactly those of the lesson's own CSP; the others 'self'.
    const H = fs.readFileSync(path.join(out, '_headers'), 'utf8');
    for (const slug of flagged) {
      const line = H.split('\n/' + slug + '/*\n')[1].split('\n')[0];
      assert.equal(line.trim(), 'Content-Security-Policy: connect-src ' + (s.proef.indexOf(slug) >= 0 ? RESEARCH_CONNECT : "'self'") + "; form-action 'none'", slug);
    }
    assert.equal(fs.existsSync(path.join(out, 'live', 'sim')), false, 'live/sim is a Node tool');
    assert.equal(fs.existsSync(path.join(out, 'live', 'docs', 'architecture.html')), false, 'internal notes are never served');
    assert.equal(fs.existsSync(path.join(out, 'live', 'docs', 'privacy.html')), true, 'the privacy page is linked from the pages');
    const cfg = fs.readFileSync(path.join(out, 'live', 'core', 'config.js'), 'utf8');
    assert.ok(cfg.includes(SAME_ORIGIN_RELAY));
    assert.ok(/wedstrijd: false/.test(cfg));
    const bcat = JSON.parse(fs.readFileSync(path.join(out, 'live', 'catalog.json'), 'utf8'));
    assert.deepEqual(bcat.lessons.map((l) => l.slug), flagged);
    assert.deepEqual(bcat.lessons, CAT.lessons.filter((l) => flagged.indexOf(l.slug) >= 0));
    assert.match(fs.readFileSync(path.join(out, '_headers'), 'utf8'), /Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)/);
    // byte for byte: every lesson file equals its blob on the ref
    for (const slug of flagged) {
      const files = git('ls-tree', '-r', '--name-only', REF, '--', slug).stdout.split('\n').filter(Boolean);
      for (const f of files) {
        const blob = spawnSync('git', ['-C', REPO, 'show', REF + ':' + f], { maxBuffer: 1 << 28 }).stdout;
        assert.ok(Buffer.compare(blob, fs.readFileSync(path.join(out, f))) === 0, f);
      }
    }
    const sum = JSON.parse(fs.readFileSync(path.join(dir, 'bundel.json'), 'utf8'));
    assert.equal(sum.files, s.files);
    assert.equal(sum.commit.length, 40);
    // pilot gate rule 6 on this bundle
    if (hasPy) {
      const r = spawnSync('python3', [TOOL, '--repo', REPO, '--bundle', out, '--main-ref', REF, '--base', REF, '--target', 'claude/wedstrijdmodus', '--head-ref', 'claude/wedstrijdmodus'], { encoding: 'utf8', env: ENV });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /regel 6 \([^)]*\): in orde/);
      // the internal architecture note in a bundle fails rule 6
      fs.copyFileSync(path.join(REPO, 'live', 'docs', 'architecture.html'), path.join(out, 'live', 'docs', 'architecture.html'));
      const r2 = spawnSync('python3', [TOOL, '--repo', REPO, '--bundle', out, '--main-ref', REF, '--base', REF, '--target', 'claude/wedstrijdmodus', '--head-ref', 'claude/wedstrijdmodus'], { encoding: 'utf8', env: ENV });
      assert.equal(r2.status, 1, r2.stdout + r2.stderr);
      assert.match(r2.stderr + r2.stdout, /interne notities/);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('bundle: --lessen alle takes every lesson of the live catalog, the pilot lessons only as "proef"; unsafe output folders are refused', () => {
  const all = pickLessons(CAT, 'alle').map((l) => l.slug);
  assert.ok(all.length > 2);
  for (const no of CLOSED_LESSONS) assert.equal(all.indexOf(no) >= 0, CAT.lessons.find((l) => l.slug === no).wedstrijd === 'proef', no);
  assert.deepEqual(pickLessons({ lessons: [{ slug: 'route-18', wedstrijd: true }, { slug: 'verzekerd', wedstrijd: true }, { slug: '../x', wedstrijd: true }, { slug: 'maandbudget', wedstrijd: true }] }, 'wedstrijd').map((l) => l.slug), ['maandbudget']);
  assert.deepEqual(pickLessons({ lessons: [{ slug: 'route-18', wedstrijd: 'proef' }, { slug: 'verzekerd', wedstrijd: false }, { slug: 'maandbudget', wedstrijd: 'proef' }] }, 'wedstrijd').map((l) => l.slug), ['route-18'], 'proef only opens a pilot lesson');
  assert.throws(() => buildBundle({ out: REPO, ref: REF }), /uitvoermap niet bruikbaar/);
  assert.throws(() => buildBundle({ out: path.join(REPO, 'live'), ref: REF }), /uitvoermap niet bruikbaar/);
  assert.throws(() => buildBundle({ out: path.dirname(REPO), ref: REF }), /uitvoermap niet bruikbaar/);
  assert.throws(() => buildBundle({ out: path.join(tmp(), 'x'), ref: REF, catalog: { lessons: [{ slug: 'route-18', wedstrijd: true }] } }), /geen les voor de bundel/);
  assert.throws(() => buildBundle({ out: path.join(tmp(), 'x'), ref: REF, catalog: { lessons: [{ slug: 'bestaat-niet-hier', wedstrijd: true }] } }), /staat niet op/);
  assert.throws(() => bundleConfig("window.X = { lessonBase: '../' };"), /precies één/);
  assert.throws(() => bundleConfig("a = { relay: '' }; b = { relay: 'x' };"), /precies één/);
  assert.equal(bundleConfig("x = { relay: '', a: 1 };"), 'x = { ' + SAME_ORIGIN_RELAY + ', a: 1 };');
});

test('dev server serves a bundle like the Worker: short link, only the bundled lessons, the relay on the same origin', async () => {
  const dir = tmp(), out = path.join(dir, 'site');
  buildBundle({ out, ref: REF });
  const S = await startDevServer({ port: 0, root: out });
  try {
    const get = (p, init) => fetch(S.url + p, Object.assign({ redirect: 'manual' }, init || {}));
    let r = await get('/k/kx7-tbq4');
    assert.equal(r.status, 302);
    assert.equal(r.headers.get('location'), '/live/speel/?klas=KX7TBQ4');
    r = await get('/k/onzin');
    assert.equal(r.headers.get('location'), '/live/');
    assert.equal((await get('/')).headers.get('location'), '/live/');
    assert.equal((await get('/live/bordroute/')).status, 200);
    assert.equal((await get('/live/netwerktest/')).status, 200);
    assert.equal((await get('/maandbudget/')).status, 200);
    for (const p of ['/op-kamers/', '/platform/', '/live/sim/sim.mjs']) assert.equal((await get(p)).status, 404, p);
    // The pilot lessons are in the bundle only for the opt-in trial (the relay still asks a key before a class starts).
    assert.equal((await get('/route-18/')).status, 200);
    assert.equal((await get('/verzekerd/')).status, 200);
    const cfg = await (await get('/live/core/config.js')).text();
    assert.ok(cfg.includes(SAME_ORIGIN_RELAY), 'the bundle config is served unchanged (relay from location)');
    // POST /api/netwerktest answers like GET (the network test checks the fallback with a POST)
    r = await get('/api/netwerktest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"t":"test"}' });
    assert.deepEqual(await r.json(), { ok: true });
  } finally { await S.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('board route helpers (IF2): per question right at the first try or not; debrief of up to three, filled with the lesson questions', () => {
  const L = CAT.lessons.find((l) => l.slug === 'maandbudget');
  const R = L.rooms, n = R.reduce((k, r) => k + r.questions.length, 0);
  const T = Score.newState();
  const ev = (type, data) => Score.track(T, { type, data });
  ev('answer', { room: R[0].id, q: R[0].questions[0], first: true, tries: 1, right: true });
  ev('answer', { room: R[0].id, q: R[0].questions[1], first: false, tries: 2, right: true });
  ev('answer', { room: R[1].id, q: R[1].questions[0], first: true, tries: 1, hint: true, right: true });
  ev('room', { room: R[0].id });
  const rows = Regie.boardRows(T, R, null);
  assert.equal(rows.length, n);
  assert.deepEqual(rows.filter((r) => r.state !== 'open').map((r) => r.state), ['ja', 'nee', 'nee']);
  assert.equal(rows.filter((r) => r.state === 'open').length, n - 3);
  const data = { rooms: [{ id: R[0].id, discuss: ['Waarom?'], questions: [{ id: R[0].questions[1], short: 'Vaste lasten', explain: 'Vaste lasten betaal je elke maand. Ze komen eerst.' }] }], debrief: ['Vraag een', 'Vraag twee', 'Waarom?'] };
  const d = Regie.boardDebrief(T, R, data);
  assert.equal(d.title, 'Om nog even te bespreken');
  assert.equal(d.items.length, 3);
  assert.equal(d.items[0].concept, 'Vaste lasten');
  assert.equal(d.items[0].ask, 'Waarom?');
  assert.equal(d.items[0].pct, null); // never a percentage for one class
  assert.equal(d.items[1].ask, 'Vraag een'); // the second concept's room has no own question: the next unused one
  assert.equal(d.items[2].ask, 'Vraag twee');
  assert.deepEqual(new Set(d.items.map((x) => x.ask)).size, 3, 'never the same question twice');
  const none = Regie.boardDebrief(Score.newState(), R, null);
  assert.deepEqual(none.items, []);
});

test('IF1: live/ needs no camera, microphone, sensors, vibration or location, and the pupil side never writes localStorage', () => {
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|html)$/.test(e.name)) files.push(p); } };
  walk(path.join(REPO, 'live'));
  const DEVICE = /getUserMedia|mediaDevices|DeviceMotionEvent|DeviceOrientationEvent|navigator\.vibrate|geolocation|Accelerometer|Gyroscope|navigator\.bluetooth|navigator\.usb|Notification\.requestPermission|navigator\.share\(/;
  for (const f of files) {
    if (f.includes(path.join('live', 'docs'))) continue; // prose about the design
    assert.equal(DEVICE.test(fs.readFileSync(f, 'utf8')), false, path.relative(REPO, f));
  }
  for (const rel of ['live/speel/app.js', 'live/core/transport.js', 'live/bordroute/app.js', 'live/netwerktest/app.js']) {
    assert.equal(/localStorage\.setItem|localStorage\[/.test(fs.readFileSync(path.join(REPO, rel), 'utf8')), false, rel);
  }
});
