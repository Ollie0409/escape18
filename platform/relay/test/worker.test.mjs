/* worker.js in workerd (wrangler unstable_startWorker: the real bundle, wrangler.toml, Durable Objects with SQLite storage).
   workerd has no jurisdictions, so JURISDICTION is emptied here; production uses "eu" (wrangler.toml).
   Skipped with a message when workerd cannot start on this machine. Set E18_SKIP_WORKER=1 to skip on purpose. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { classScenario, httpScenario, createClass, client, pupil, teacher, ev, ORIGIN } from './helpers.mjs';

const CONFIG = fileURLToPath(new URL('../wrangler.toml', import.meta.url));
let W = null, httpBase = '', wsBase = '', why = '';

if (process.env.E18_SKIP_WORKER === '1') why = 'E18_SKIP_WORKER=1';
else {
  try {
    const { unstable_startWorker } = await import('wrangler');
    W = await unstable_startWorker({
      config: CONFIG,
      bindings: { JURISDICTION: { type: 'plain_text', value: '' } },
      dev: { server: { hostname: '127.0.0.1', port: 0 }, inspector: false, logLevel: 'error', persist: false }
    });
    await W.ready;
    const u = await W.url;
    httpBase = u.origin;
    wsBase = u.origin.replace(/^http/, 'ws');
  } catch (e) {
    why = 'workerd did not start: ' + (e && e.message ? e.message.split('\n')[0] : e);
    if (W) { try { await W.dispose(); } catch (e2) { /* ignore */ } W = null; }
  }
}
const skip = W ? false : why;
if (skip) console.log('# worker tests skipped: ' + skip);

before(() => {});
after(async () => { if (W) await W.dispose(); });

test('worker: class flow, teacher + 3 pupils through the Durable Object', { skip }, async () => {
  await classScenario(httpBase, wsBase, { pongHasNow: false });
});

test('worker: HTTP API, CORS and origin checks', { skip }, async () => {
  await httpScenario(httpBase);
});

test('worker: bad code, role, team and key are refused by the Worker itself', { skip }, async () => {
  for (const [q, code] of [
    [{ code: 'A2345', role: 'pupil', team: 'TeamAAAA01' }, 'no-class'],
    [{ code: 'ABCDE', role: 'boss', team: 'TeamAAAA01' }, 'role'],
    [{ code: 'ABCDE', role: 'pupil', team: 'x' }, 'team'],
    [{ code: 'ABCDE', role: 'teacher', key: 'short' }, 'key']
  ]) {
    const c = client(wsBase, q);
    assert.equal((await c.take('error')).code, code);
    await c.closed;
  }
});

test('worker: foreign origin refused at the upgrade', { skip }, async () => {
  const c = client(wsBase, { code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01' }, 'https://evil.example');
  await assert.rejects(c.opened);
});

test('worker: ping answered by the runtime auto-response', { skip }, async () => {
  const { json } = await createClass(httpBase);
  const p = await pupil(wsBase, json.code, 'TeamAAAA01');
  p.send('{"t":"ping"}');
  assert.deepEqual(await p.take('pong'), { t: 'pong' });
  await p.close();
});

test('worker: two classes are separate objects', { skip }, async () => {
  const a = (await createClass(httpBase)).json, b = (await createClass(httpBase)).json;
  assert.notEqual(a.code, b.code);
  const ta = await teacher(wsBase, a.code, a.key);
  const pb = await pupil(wsBase, b.code, 'TeamAAAA01');
  pb.send({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, b.code)] });
  await pb.take('ack');
  assert.ok(await ta.none('team'), 'teacher A sees nothing of class B');
  const wrongKey = client(wsBase, { code: b.code, role: 'teacher', key: a.key });
  assert.equal((await wrongKey.take('error')).code, 'key');
  await Promise.all([ta.close(), pb.close(), wrongKey.closed]);
});

test('worker: POST /api/class is rate limited per IP (429 + Retry-After), other IPs unaffected', { skip }, async () => {
  const post = (ip) => fetch(httpBase + '/api/class', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify({ lesson: 'bestaat-niet' }) });
  let last;
  for (let i = 0; i < 20; i++) { last = await post('198.51.100.7'); assert.equal(last.status, 400, 'request ' + (i + 1)); }
  last = await post('198.51.100.7');
  assert.equal(last.status, 429);
  assert.deepEqual(await last.json(), { error: 'rate' });
  assert.ok(Number(last.headers.get('retry-after')) >= 1);
  assert.match(last.headers.get('access-control-allow-origin') || '', /localhost/, 'the browser can read the 429');
  assert.equal((await post('198.51.100.8')).status, 400);
});

test('worker: a body over the limit is refused even without Content-Length (streamed)', { skip }, async () => {
  const chunk = new TextEncoder().encode('{"lesson":"' + 'x'.repeat(1500));
  const body = new ReadableStream({ start(c) { c.enqueue(chunk); c.enqueue(chunk); c.enqueue(chunk); c.close(); } });
  const r = await fetch(httpBase + '/api/class', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.20' }, body, duplex: 'half' });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { error: 'les' });
});
