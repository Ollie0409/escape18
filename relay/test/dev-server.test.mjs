/* Integration tests: dev-server.mjs with real WebSockets (teacher + 3 pupils), HTTP API, static files and sweep. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startDevServer, staticAllowed } from '../dev-server.mjs';
import { classScenario, httpScenario, createClass, teacher, pupil, client, ORIGIN, LESSON } from './helpers.mjs';

const clock = { off: 0 };
let S;
before(async () => { S = await startDevServer({ port: 0, now: () => Date.now() + clock.off }); });
after(async () => { await S.close(); });

test('class flow: teacher + 3 pupils over real WebSockets', async () => {
  await classScenario(S.url, S.wsUrl, { pongHasNow: true });
});

test('HTTP: CORS, origin check, body checks, health', async () => {
  await httpScenario(S.url);
});

test('WebSocket from a foreign origin is refused at the upgrade', async () => {
  const c = client(S.wsUrl, { code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01' }, 'https://evil.example');
  await assert.rejects(c.opened);
});

test('binary frames get bad-frame', async () => {
  const { json } = await createClass(S.url);
  const p = await pupil(S.wsUrl, json.code, 'TeamAAAA01');
  p.ws.send(Buffer.from([1, 2, 3]));
  assert.equal((await p.take('error')).code, 'bad-frame');
  await p.close();
});

test('sweep closes an ended class 10 minutes later and forgets it', async () => {
  const { json } = await createClass(S.url);
  const T = await teacher(S.wsUrl, json.code, json.key);
  const p = await pupil(S.wsUrl, json.code, 'TeamAAAA01');
  T.send({ t: 'state', state: 'ended' });
  await p.take('state');
  clock.off = 10 * 60 * 1000 + 1;
  try {
    S.sweep();
    assert.equal((await p.take('error')).code, 'ended');
    assert.equal((await T.take('error')).code, 'ended');
    await p.closed;
    await T.closed;
    assert.equal(S.core.hasClass(json.code), false);
  } finally { clock.off = 0; }
});

test('static: live/, lesson folders and the root config.js only; config.js points at this relay; the rest is 404', async () => {
  const cfg = await (await fetch(S.url + '/live/core/config.js')).text();
  assert.match(cfg, new RegExp("relay: 'ws://127\\.0\\.0\\.1:" + S.port + "'"));
  const docent = await fetch(S.url + '/live/docent/');
  assert.equal(docent.status, 200);
  assert.match(docent.headers.get('content-type'), /text\/html/);
  assert.equal((await fetch(S.url + '/live/docent', { redirect: 'manual' })).status, 301);
  const root = await fetch(S.url + '/', { redirect: 'manual' });
  assert.equal(root.status, 302);
  assert.equal(root.headers.get('location'), '/live/');
  const cat = await (await fetch(S.url + '/live/catalog.json')).json();
  assert.ok(cat.lessons.some((l) => l.slug === LESSON));
  assert.equal((await fetch(S.url + '/' + LESSON + '/index.html')).status, 200, 'lessons at the repo root (lessonBase ../)');
  assert.equal((await fetch(S.url + '/config.js')).status, 200, 'root config.js, loaded by every lesson');
  // Not part of the live mode: the pilot platform, the backend, docs, other root files, a folder that is no live lesson
  for (const p of ['/platform/docent/', '/platform/core/config.js', '/backend/Code.gs', '/docs/lesson-schema.md', '/index.html', '/lessons.json', '/les/', '/tools/padbewaker.py']) {
    assert.equal((await fetch(S.url + p)).status, 404, p);
  }
  assert.equal((await fetch(S.url + '/.git/config')).status, 404);
  assert.equal((await fetch(S.url + '/relay/node_modules/ws/package.json')).status, 404);
  assert.equal((await fetch(S.url + '/live/../relay/package.json')).status, 404);
  assert.equal((await fetch(S.url + '/%2e%2e/%2e%2e/etc/passwd')).status, 404);
  assert.equal((await fetch(S.url + '/bestaat/niet.html')).status, 404);
  assert.equal((await fetch(S.url + '/live/docent/', { method: 'POST', headers: { Origin: ORIGIN } })).status, 405);
});

test('staticAllowed: live/, root config.js and catalog lessons only', () => {
  const isLesson = (s) => s === LESSON;
  assert.equal(staticAllowed(['live', 'docent', 'index.html'], isLesson), true);
  assert.equal(staticAllowed(['config.js'], isLesson), true);
  assert.equal(staticAllowed([LESSON, 'index.html'], isLesson), true);
  assert.equal(staticAllowed([], isLesson), false);
  assert.equal(staticAllowed(['platform', 'sw.js'], isLesson), false);
  assert.equal(staticAllowed(['relay', 'config.js'], isLesson), false);
  assert.equal(staticAllowed(['route-17', 'index.html'], isLesson), false);
});

test('dev server without static files serves only the relay', async () => {
  const s2 = await startDevServer({ port: 0, static: false });
  try {
    assert.equal((await fetch(s2.url + '/live/docent/')).status, 404);
    assert.equal((await fetch(s2.url + '/health')).status, 200);
  } finally { await s2.close(); }
});

// Raw requests (fetch normalizes dot segments before sending) and symlinks, on a throwaway root.
test('static: raw traversal forms, backslashes and symlinks that lead out of live/ or a lesson folder are 404', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path'), http = await import('node:http');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'devsrv-'));
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'devsrv-out-'));
  fs.writeFileSync(path.join(outside, 'secret.txt'), 'geheim');
  const w = (rel, t) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), t); };
  w('live/index.html', 'live'); w('live/catalog.json', JSON.stringify({ lessons: [{ slug: 'les1', rooms: [{ id: 'a', questions: ['q'] }] }] }));
  w('les1/index.html', 'les'); w('platform/secret.js', 'platform'); w('config.js', 'cfg');
  fs.symlinkSync(outside, path.join(root, 'live/uit'), 'dir');
  fs.symlinkSync(path.join(outside, 'secret.txt'), path.join(root, 'live/geheim.txt'));
  fs.symlinkSync(path.join(root, 'platform/secret.js'), path.join(root, 'les1/p.js'));
  fs.symlinkSync(path.join(root, 'platform'), path.join(root, 'live/platform'), 'dir');
  const s = await startDevServer({ port: 0, root });
  const raw = (p) => new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: s.port, path: p }, (r) => { r.resume(); r.on('end', () => resolve(r.statusCode)); }).on('error', reject);
  });
  try {
    assert.equal(await raw('/live/index.html'), 200);
    assert.equal(await raw('/les1/index.html'), 200);
    assert.equal(await raw('/config.js'), 200);
    for (const p of ['/live/uit/secret.txt', '/live/geheim.txt', '/les1/p.js', '/live/platform/secret.js', '/live/uit/',
      '/live/../platform/secret.js', '/live/%2e%2e/platform/secret.js', '/live/%2E%2E/platform/secret.js', '/live/..%2fplatform/secret.js', '/live/%2e%2e%2fplatform/secret.js',
      '/live/..%5cplatform%5csecret.js', '/live/..\\platform\\secret.js', '/%2e%2e/%2e%2e/etc/passwd', '/live/%00', '/live/%c0%ae%c0%ae/x', '/live//..//platform/secret.js',
      '/config.js/../platform/secret.js', '/platform/secret.js', '//platform/secret.js', '/live/.%2e/platform/secret.js']) {
      const code = await raw(p);
      assert.ok(code === 404 || code === 400, p + ' gave ' + code);
    }
  } finally { await s.close(); fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(outside, { recursive: true, force: true }); }
});
