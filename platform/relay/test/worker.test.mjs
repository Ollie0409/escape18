/* worker.js in workerd (wrangler unstable_startWorker: the real bundle, wrangler.toml, Durable Objects with SQLite storage).
   workerd has no jurisdictions, so JURISDICTION is emptied here; production uses "eu" (wrangler.toml).
   Skipped with a message when workerd cannot start on this machine. Set E18_SKIP_WORKER=1 to skip on purpose. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { classScenario, httpScenario, createClass, client, pupil, pollClient, teacher, ev, ORIGIN } from './helpers.mjs';

const CONFIG = fileURLToPath(new URL('../wrangler.toml', import.meta.url));
let W = null, httpBase = '', wsBase = '', why = '';

if (process.env.E18_SKIP_WORKER === '1') why = 'E18_SKIP_WORKER=1';
else {
  try {
    const { unstable_startWorker } = await import('wrangler');
    W = await unstable_startWorker({
      config: CONFIG,
      // FLUSH_MS low: acks wait for the store (room.js), and the shared scenario expects them within seconds.
      bindings: { JURISDICTION: { type: 'plain_text', value: '' }, FLUSH_MS: { type: 'plain_text', value: '50' }, POLL_HOLD_MS: { type: 'plain_text', value: '1500' } },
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

test('worker: wedstrijd mode through the Durable Object (flag check, names, acks after the store)', { skip }, async () => {
  const post = (body) => fetch(httpBase + '/api/class', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.30' }, body: JSON.stringify(body) });
  let r = await post({ lesson: 'verzekerd', mode: 'wedstrijd' });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { error: 'wedstrijd' });
  r = await post({ lesson: 'eerste-bijbaan', mode: 'race' });
  assert.deepEqual(await r.json(), { error: 'mode' });
  r = await post({ lesson: 'eerste-bijbaan', mode: 'wedstrijd', research: true });
  assert.equal(r.status, 200);
  const { code, key } = await r.json();
  const T = await teacher(wsBase, code, key);
  assert.equal(T.snapshot.cls.mode, 'wedstrijd');
  assert.equal(T.snapshot.cls.research, false);
  const p = await pupil(wsBase, code, 'TeamAAAA01');
  assert.equal(p.welcome.label, 'De Toeslagtijgers');
  p.send({ t: 'name', i: 4 });
  assert.deepEqual(await p.take('name'), { t: 'name', i: 4, label: 'De Loonleeuwen', left: 4 });
  p.send({ t: 'events', seq: 1, batch: [ev('answer', { room: 'contract', q: 'proeftijd', first: true }, code, 'eerste-bijbaan')] });
  assert.equal((await p.take('ack')).seq, 1);
  const up = await T.take((m) => m.t === 'team' && m.team.answers.n === 1);
  assert.equal(up.team.label, 'De Loonleeuwen');
  await Promise.all([T.close(), p.close()]);
});

test('worker: class flow over long-polling through the Durable Object (acks after the store)', { skip }, async () => {
  await classScenario(httpBase, wsBase, { poll: true, pongHasNow: true });
});

test('worker: relay check probes (socket and polling) never need a class; poll refusals at the Worker', { skip }, async () => {
  const c = client(wsBase, { probe: '1' });
  assert.deepEqual(await c.take('pong'), { t: 'pong' });
  await c.closed;
  const pr = await fetch(httpBase + '/api/poll?probe=1', { headers: { Origin: ORIGIN } });
  assert.deepEqual(await pr.json(), { ok: true });
  assert.equal(pr.headers.get('access-control-allow-origin'), ORIGIN);
  assert.equal((await fetch(httpBase + '/api/poll?probe=1', { headers: { Origin: 'https://evil.example' } })).status, 403);
  for (const [q, code] of [
    [{ code: 'A2345', role: 'pupil', team: 'TeamAAAA01' }, 'no-class'],
    [{ code: 'ABCDE', role: 'boss', team: 'TeamAAAA01' }, 'role'],
    [{ code: 'ABCDE', role: 'pupil', team: 'x' }, 'team'],
    [{ code: 'ABCDE', role: 'teacher', key: 'short' }, 'key']
  ]) {
    const p = pollClient(httpBase, q);
    assert.equal((await p.take('error')).code, code);
    await p.closed;
  }
});

test('worker: a pupil over polling and a teacher on a socket in one class; held GET wakes on the teacher\'s state', { skip }, async () => {
  const { json } = await createClass(httpBase);
  const T = await teacher(wsBase, json.code, json.key);
  const p = await pupil((q) => pollClient(httpBase, q), json.code, 'TeamPOLL01');
  assert.equal(p.welcome.t, 'welcome');
  await T.take((m) => m.t === 'team' && m.team.team === 'TeamPOLL01');
  const t0 = Date.now();
  T.send({ t: 'state', state: 'running' });
  assert.equal((await p.take('state')).state, 'running');
  assert.ok(Date.now() - t0 < 1000, 'state after ' + (Date.now() - t0) + ' ms');
  p.send({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, json.code)] });
  assert.equal((await p.take('ack')).seq, 1);
  assert.deepEqual((await T.take((m) => m.t === 'team' && m.team.roomsDone.length)).team.roomsDone, ['brief']);
  await p.close();
  assert.equal((await T.take((m) => m.t === 'team' && !m.team.online)).team.online, false);
  await T.close();
});
