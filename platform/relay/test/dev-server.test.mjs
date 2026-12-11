/* Integration tests: dev-server.mjs with real WebSockets (teacher + 3 pupils), HTTP API, static files and sweep. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startDevServer } from '../dev-server.mjs';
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

test('static: repo root served, config.js points at this relay, dot folders and traversal refused', async () => {
  const cfg = await (await fetch(S.url + '/platform/core/config.js')).text();
  assert.match(cfg, new RegExp("relay: 'ws://127\\.0\\.0\\.1:" + S.port + "'"));
  const docent = await fetch(S.url + '/platform/docent/');
  assert.equal(docent.status, 200);
  assert.match(docent.headers.get('content-type'), /text\/html/);
  assert.equal((await fetch(S.url + '/platform/docent', { redirect: 'manual' })).status, 301);
  const cat = await (await fetch(S.url + '/platform/catalog.json')).json();
  assert.ok(cat.lessons.some((l) => l.slug === LESSON));
  assert.equal((await fetch(S.url + '/' + LESSON + '/index.html')).status, 200, 'lessons at the repo root (lessonBase ../)');
  assert.equal((await fetch(S.url + '/.git/config')).status, 404);
  assert.equal((await fetch(S.url + '/platform/relay/node_modules/ws/package.json')).status, 404);
  assert.equal((await fetch(S.url + '/%2e%2e/%2e%2e/etc/passwd')).status, 404);
  assert.equal((await fetch(S.url + '/bestaat/niet.html')).status, 404);
  assert.equal((await fetch(S.url + '/platform/docent/', { method: 'POST', headers: { Origin: ORIGIN } })).status, 405);
});

test('dev server without static files serves only the relay', async () => {
  const s2 = await startDevServer({ port: 0, static: false });
  try {
    assert.equal((await fetch(s2.url + '/platform/docent/')).status, 404);
    assert.equal((await fetch(s2.url + '/health')).status, 200);
  } finally { await s2.close(); }
});
