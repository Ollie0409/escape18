/* Long-polling (fase 3) on the dev-server: the same class flow as over WebSockets, plus the poll rules (sessions, since, hold,
   end, auth, origin, rate) and mixed classes (teacher on a socket, a team over polling and back). */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startDevServer } from '../dev-server.mjs';
import { classScenario, createClass, teacher, pupil, pollClient, ev, sleep, ORIGIN } from './helpers.mjs';

const clock = { off: 0 };
let S;
before(async () => { S = await startDevServer({ port: 0, now: () => Date.now() + clock.off, poll: { holdMs: 1500, ttlMs: 3000 } }); });
after(async () => { await S.close(); });

const raw = (q, init) => fetch(S.url + '/api/poll?' + new URLSearchParams(q).toString(), Object.assign({ headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' } }, init || {}));
const postJson = async (q, body) => (await raw(q, { method: 'POST', body: JSON.stringify(body) })).json();

test('poll: class flow, teacher + 3 pupils, all over long-polling', async () => {
  await classScenario(S.url, S.wsUrl, { poll: true, pongHasNow: true });
});

test('poll: probe, CORS, origin check, methods', async () => {
  const pr = await fetch(S.url + '/api/poll?probe=1', { headers: { Origin: ORIGIN } });
  assert.equal(pr.status, 200);
  assert.deepEqual(await pr.json(), { ok: true });
  assert.equal(pr.headers.get('access-control-allow-origin'), ORIGIN);
  const pre = await fetch(S.url + '/api/poll', { method: 'OPTIONS', headers: { Origin: 'https://ollie0409.github.io' } });
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get('access-control-allow-methods'), /GET/);
  assert.equal((await fetch(S.url + '/api/poll?probe=1', { headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await fetch(S.url + '/api/poll', { method: 'PUT', headers: { Origin: ORIGIN } })).status, 405);
  const c = pollClient(S.url, { code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01' }, 'https://evil.example');
  await c.closed;
  assert.equal(c.sid, null);
});

test('poll: refusals like a socket, unknown or foreign sid, since confirms, hold returns empty', async () => {
  const { json } = await createClass(S.url);
  const q = { code: json.code, role: 'pupil', team: 'TeamAAAA01' };
  assert.deepEqual(await postJson({ code: json.code, role: 'teacher', key: 'x'.repeat(24) }, {}), { error: 'key' });
  assert.deepEqual(await postJson({ code: 'ABCDE' === json.code ? 'ABCDF' : 'ABCDE', role: 'pupil', team: 'TeamAAAA01' }, {}), { error: 'no-class' });
  assert.deepEqual(await postJson(Object.assign({}, q, { sid: 'x'.repeat(24) }), { frames: [] }), { error: 'sid' });
  assert.equal((await raw(q, { method: 'POST', body: '{nope' })).status, 400);

  const open = await postJson(q, { frames: [{ t: 'hello', team: q.team, v: 1 }] });
  assert.match(open.sid, /^[A-Za-z0-9]{24}$/);
  const welcome = open.msgs.find((x) => x.m.t === 'welcome');
  assert.ok(welcome, 'the welcome comes back in the POST answer');
  // another team cannot read this session
  assert.deepEqual(await (await raw({ code: json.code, role: 'pupil', team: 'TeamBBBB02', sid: open.sid, since: 0 })).json(), { error: 'sid' });
  // a GET without since gets every unconfirmed message again; since confirms them
  let g = await (await raw(Object.assign({}, q, { sid: open.sid, hold: 0 }))).json();
  assert.ok(g.msgs.some((x) => x.id === welcome.id));
  g = await (await raw(Object.assign({}, q, { sid: open.sid, since: welcome.id, hold: 0 }))).json();
  assert.deepEqual(g.msgs, []);
  // nothing new: the GET waits for the hold time (1.5 s here) and answers with an empty list
  const t0 = Date.now();
  g = await (await raw(Object.assign({}, q, { sid: open.sid, since: welcome.id }))).json();
  assert.deepEqual(g.msgs, []);
  assert.ok(Date.now() - t0 >= 1400, 'held ' + (Date.now() - t0) + ' ms');
  // a waiting GET answers within ~100 ms of a new message
  const T = await teacher(S.wsUrl, json.code, json.key);
  const waiting = raw(Object.assign({}, q, { sid: open.sid, since: welcome.id })).then((r) => r.json());
  await sleep(100);
  const t1 = Date.now();
  T.send({ t: 'state', state: 'running' });
  g = await waiting;
  assert.ok(Date.now() - t1 < 500, 'woke after ' + (Date.now() - t1) + ' ms');
  assert.deepEqual(g.msgs.map((x) => x.m.t), ['state']);
  // close: the team goes offline for the teacher at once
  assert.deepEqual(await postJson(Object.assign({}, q, { sid: open.sid }), { close: true }), { ok: true });
  assert.equal((await T.take((m) => m.t === 'team' && m.team.team === q.team)).team.online, false);
  await T.close();
});

test('poll: an idle session is closed after the TTL (team offline), the client opens a new one and is the same team', async () => {
  const { json } = await createClass(S.url);
  const T = await teacher(S.wsUrl, json.code, json.key);
  const q = { code: json.code, role: 'pupil', team: 'TeamIDLE01' };
  const open = await postJson(q, { frames: [{ t: 'hello', team: q.team, v: 1 }] });
  assert.equal((await T.take('team')).team.online, true);
  clock.off = 4000;
  try { S.hub.sweep(); } finally { clock.off = 0; }
  assert.equal((await T.take('team')).team.online, false);
  assert.deepEqual(await postJson(Object.assign({}, q, { sid: open.sid }), { frames: [] }), { error: 'sid' });
  const again = await postJson(q, { frames: [{ t: 'hello', team: q.team, v: 1 }] });
  assert.equal(again.msgs.find((x) => x.m.t === 'welcome').m.n, 1);
  await postJson(Object.assign({}, q, { sid: again.sid }), { close: true });
  await T.close();
});

test('poll: a teacher over polling sees team updates; seq dedup works across socket and polling', async () => {
  const { json } = await createClass(S.url);
  const T = await teacher((q) => pollClient(S.url, q), json.code, json.key);
  assert.equal(T.snapshot.cls.code, json.code);
  const w = await pupil(S.wsUrl, json.code, 'TeamMIX001'); // first on a socket
  await T.take((m) => m.t === 'team' && m.team.online);
  const batch = [ev('room', { room: 'brief' }, json.code)];
  w.send({ t: 'events', seq: 1, batch });
  assert.equal((await w.take('ack')).seq, 1);
  assert.deepEqual((await T.take((m) => m.t === 'team' && m.team.roomsDone.length === 1)).team.roomsDone, ['brief']);
  await w.close();
  const p = await pupil((q) => pollClient(S.url, q), json.code, 'TeamMIX001'); // the same team, now over polling
  assert.equal(p.welcome.n, 1);
  p.send({ t: 'events', seq: 1, batch }); // resent: acked, not counted again
  assert.equal((await p.take('ack')).seq, 1);
  p.send({ t: 'events', seq: 2, batch: [ev('answer', { room: 'loon', q: 'bruto', first: true }, json.code)] });
  assert.equal((await p.take('ack')).seq, 2);
  const up = await T.take((m) => m.t === 'team' && m.team.answers.n === 1);
  assert.deepEqual(up.team.roomsDone, ['brief']);
  // the end reaches the polling pupil; after the sweep its session ends with the last error
  T.send({ t: 'state', state: 'ended' });
  assert.equal((await p.take('state')).state, 'ended');
  clock.off = 10 * 60 * 1000 + 1;
  try { S.sweep(); } finally { clock.off = 0; }
  assert.equal((await p.take('error', 4000)).code, 'ended');
  await p.closed;
  await T.closed;
});

test('poll: rate limit per session (429)', async () => {
  const s2 = await startDevServer({ port: 0, static: false, poll: { rate: 5, holdMs: 0 } });
  try {
    const { json } = await createClass(s2.url);
    const q = new URLSearchParams({ code: json.code, role: 'pupil', team: 'TeamRATE01' });
    const open = await (await fetch(s2.url + '/api/poll?' + q, { method: 'POST', headers: { Origin: ORIGIN }, body: '{}' })).json();
    let last;
    for (let i = 0; i < 6; i++) last = await fetch(s2.url + '/api/poll?' + q + '&sid=' + open.sid + '&hold=0', { headers: { Origin: ORIGIN } });
    assert.equal(last.status, 429);
    assert.deepEqual(await last.json(), { error: 'rate' });
  } finally { await s2.close(); }
});

test('ws probe: one pong, then closed; no class needed', async () => {
  const { WebSocket } = await import('ws');
  const ws = new WebSocket(S.wsUrl + '/ws?probe=1', { origin: ORIGIN });
  const msg = await new Promise((resolve, reject) => { ws.once('message', (d) => resolve(String(d))); ws.once('error', reject); });
  assert.equal(msg, '{"t":"pong"}');
  await new Promise((r) => ws.once('close', r));
});
