/* worker.js in workerd (wrangler unstable_startWorker: the real bundle, wrangler.toml, Durable Objects with SQLite storage,
   the rate-limit bindings). workerd has no jurisdictions, so JURISDICTION is emptied here; production uses "eu" (wrangler.toml).
   CHECKPOINT_MS is 0 here, so every frame is acked at once (the checkpoint rules themselves are tested in room.test.mjs).
   Skipped with a message when workerd cannot start on this machine. Set E18_SKIP_WORKER=1 to skip on purpose. */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import P from '../../live/core/protocol.js';
import { dutchDate, PILOT_TELT_VANAF } from '../src/shared.js';
import { ensureAssetsDir } from '../bundle.mjs';
import { classScenario, httpScenario, recoveryScenario, fallbackScenario, createClass, client, pupil, teacher, ev, covers, ORIGIN } from './helpers.mjs';

const CONFIG = fileURLToPath(new URL('../wrangler.toml', import.meta.url));
const SECRET = 'test-geheim-voor-de-controletekens';
const PROEF = 'proefsleutel-van-de-test-1234';
const BEHEER = 'beheersleutel-van-de-test-1234';
const EXPORT = 'exportsleutel-van-de-test-1234';
const PILOT = 'pilotsleutel-van-de-test-12345';
let W = null, W2 = null, httpBase = '', wsBase = '', http2 = '', why = '';

async function start(extra) {
  const { unstable_startWorker } = await import('wrangler');
  ensureAssetsDir(); // [assets] in wrangler.toml: the folder must exist (empty when no bundle was built)
  const plain = (v) => ({ type: 'plain_text', value: v });
  const w = await unstable_startWorker({
    config: CONFIG,
    bindings: Object.assign({ JURISDICTION: plain(''), CODE_GEHEIM: plain(SECRET), CHECKPOINT_MS: plain('0'), BEHEER_SLEUTEL: plain(BEHEER), EXPORT_SLEUTEL: plain(EXPORT),
      OPEN_VANAF: plain('2000-01-01'), OPENBAAR: plain('aan') }, extra || {}),
    dev: { server: { hostname: '127.0.0.1', port: 0 }, inspector: false, logLevel: 'error', persist: false }
  });
  await w.ready;
  return w;
}

if (process.env.E18_SKIP_WORKER === '1') why = 'E18_SKIP_WORKER=1';
else {
  try {
    W = await start({ BENCH: { type: 'plain_text', value: '1' } }); // BENCH: call counters (/__bench), read by the counts test
    const u = await W.url;
    httpBase = u.origin;
    wsBase = u.origin.replace(/^http/, 'ws');
    // A second Worker with the real pilot dates (before 26 February 2027 only with the test key) and a daily cap of 2 classes.
    W2 = await start({ OPEN_VANAF: { type: 'plain_text', value: '2027-02-26' }, OPENBAAR: { type: 'plain_text', value: 'uit' }, PROEF_SLEUTEL: { type: 'plain_text', value: PROEF }, PILOT_SLEUTEL: { type: 'plain_text', value: PILOT } });
    http2 = (await W2.url).origin;
  } catch (e) {
    why = 'workerd did not start: ' + (e && e.message ? e.message.split('\n')[0] : e);
    for (const w of [W, W2]) if (w) { try { await w.dispose(); } catch (e2) { /* ignore */ } }
    W = null; W2 = null;
  }
}
const skip = W ? false : why;
if (skip) console.log('# worker tests skipped: ' + skip);

after(async () => { for (const w of [W, W2]) if (w) await w.dispose(); });

test('worker: class flow, teacher + 3 teams through the Durable Object', { skip }, async () => {
  await classScenario(httpBase, wsBase, { pongHasNow: false, secret: SECRET });
});

test('worker: HTTP API, CORS, origin checks, network test, no long polling', { skip }, async () => {
  await httpScenario(httpBase);
});

test('worker: recovery code (DO16) through the Durable Object', { skip }, async () => {
  await recoveryScenario(httpBase, wsBase, SECRET);
});

test('worker: the fallback (VE5) through the Durable Object', { skip }, async () => {
  await fallbackScenario(httpBase, wsBase);
});

test('worker: a code with wrong check characters never reaches an object; refusals by the object', { skip }, async () => {
  const forged = client(wsBase, 'ABCDEFG');
  assert.equal((await forged.take('error')).code, 'no-class');
  await forged.closed;
  const r = await fetch(httpBase + '/api/klas/ABCDEFG/stand?team=TeamAAAA01', { headers: { Origin: ORIGIN } });
  assert.deepEqual(await r.json(), { error: 'no-class' });
  const valid = P.newClassCode(SECRET); // right check characters, but no class
  const none = client(wsBase, valid);
  assert.equal((await none.take('error')).code, 'no-class');
  await none.closed;
  const { json } = await createClass(httpBase);
  const c = client(wsBase, json.code);
  await c.send({ t: 'state', state: 'running' }); // a teacher command before any key: refused, the socket stays
  assert.equal((await c.take('error')).code, 'docent');
  await c.send({ t: 'boss' });
  assert.equal((await c.take('error')).code, 'role');
  await c.closed;
});

test('worker: foreign origin refused at the upgrade', { skip }, async () => {
  const { json } = await createClass(httpBase);
  const c = client(wsBase, json.code, 'https://evil.example');
  await assert.rejects(c.opened);
});

test('worker: ping answered by the runtime auto-response (never wakes the object)', { skip }, async () => {
  const { json } = await createClass(httpBase);
  const p = await pupil(wsBase, json.code, 'TeamAAAA01');
  await p.send('{"t":"ping"}');
  assert.deepEqual(await p.take('pong'), { t: 'pong' });
  await p.close();
});

test('worker: two classes are separate objects; a key opens only its own class', { skip }, async () => {
  const a = (await createClass(httpBase)).json, b = (await createClass(httpBase)).json;
  assert.notEqual(a.code, b.code);
  const ta = await teacher(wsBase, a.code, a.key);
  const pb = await pupil(wsBase, b.code, 'TeamAAAA01');
  await pb.send({ t: 'events', seq: 1, batch: [ev('room', { room: 'erin-eruit' }, b.code)] });
  assert.ok(covers(await pb.take('ack'), 1));
  assert.ok(await ta.none('team'), 'teacher A sees nothing of class B');
  const wrongKey = await teacher(wsBase, b.code, a.key);
  assert.equal(wrongKey.snapshot.code, 'key');
  await Promise.all([ta.close(), pb.close(), wrongKey.closed]);
});

test('worker: POST /api/klas has the rate-limit binding (10 per minute per IP), other IPs unaffected', { skip }, async () => {
  const post = (ip) => fetch(httpBase + '/api/klas', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify({ lesson: 'bestaat-niet' }) });
  let last, n = 0;
  for (let i = 0; i < 30; i++) { last = await post('198.51.100.7'); if (last.status === 429) break; n++; assert.equal(last.status, 400); }
  assert.equal(last.status, 429, 'limited after ' + n);
  assert.ok(n >= 10 && n < 30, n + ' requests before the limit');
  assert.deepEqual(await last.json(), { error: 'rate' });
  assert.match(last.headers.get('access-control-allow-origin') || '', /localhost/, 'the browser can read the 429');
  assert.equal((await post('198.51.100.8')).status, 400);
});

test('worker: a body over the limit is refused even without Content-Length (streamed)', { skip }, async () => {
  const chunk = new TextEncoder().encode('{"lesson":"' + 'x'.repeat(1500));
  const body = new ReadableStream({ start(c) { c.enqueue(chunk); c.enqueue(chunk); c.enqueue(chunk); c.close(); } });
  const r = await fetch(httpBase + '/api/klas', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.20' }, body, duplex: 'half' });
  assert.equal(r.status, 400);
  assert.deepEqual(await r.json(), { error: 'les' });
});

test('worker: wedstrijd mode through the Durable Object (flag check, names, game form, points, acks after the checkpoint)', { skip }, async () => {
  const post = (body) => fetch(httpBase + '/api/klas', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.30' }, body: JSON.stringify(body) });
  let r = await post({ lesson: 'verzekerd', mode: 'wedstrijd' });
  assert.equal(r.status, 403, 'a pilot lesson only as the pilot trial, with a key, also when the live mode is open');
  assert.deepEqual(await r.json(), { error: 'pilot' });
  r = await post({ lesson: 'maandbudget', mode: 'race' });
  assert.deepEqual(await r.json(), { error: 'mode' });
  r = await post({ lesson: 'maandbudget', mode: 'wedstrijd', research: true });
  assert.equal(r.status, 200);
  const { code, key } = await r.json();
  const T = await teacher(wsBase, code, key);
  assert.equal(T.snapshot.cls.mode, 'wedstrijd');
  assert.equal(T.snapshot.cls.research, false);
  const p = await pupil(wsBase, code, 'TeamAAAA01');
  assert.equal(p.welcome.label, 'De Tegoedtijgers');
  assert.equal(p.welcome.vorm, 'klasdoel');
  await T.send({ t: 'vorm', vorm: 'race' });
  assert.deepEqual(await p.take('vorm'), { t: 'vorm', vorm: 'race' });
  await T.send({ t: 'state', state: 'running' }); // events count only while the lesson runs
  await p.take('state');
  await p.send({ t: 'events', seq: 1, batch: [ev('answer', { room: 'erin-eruit', q: 'vast', first: true }, code, 'maandbudget')] });
  assert.ok(covers(await p.take('ack'), 1));
  const up = await T.take((m) => m.t === 'team' && m.team.answers.n === 1);
  assert.equal(up.team.label, 'De Tegoedtijgers');
  assert.deepEqual(up.team.qs, { 'erin-eruit/vast': 2 }); // 30 points, in units of 15
  await Promise.all([T.close(), p.close()]);
});

test('worker: flooding one socket is refused (rate) without touching the class (VE3)', { skip }, async () => {
  const { json } = await createClass(httpBase);
  const T = await teacher(wsBase, json.code, json.key);
  const p = await pupil(wsBase, json.code, 'TeamFLOOD1');
  const q = await pupil(wsBase, json.code, 'TeamCALM01');
  for (let i = 0; i < 40; i++) await p.send({ t: 'name', i: 1 });
  assert.equal((await p.take((m) => m.t === 'error' && m.code === 'rate')).code, 'rate');
  await p.closed; // a connection that keeps flooding is closed
  await T.send({ t: 'state', state: 'running' });
  assert.equal((await q.take('state')).state, 'running', 'the rest of the class plays on');
  await Promise.all([T.close(), q.close()]);
});

test('worker: pilot lock (VE7) before 26 February 2027: only with the test key; daily cap and status (VE10)', { skip }, async () => {
  const post = (headers, body) => createClass(http2, body, ORIGIN, Object.assign({ 'CF-Connecting-IP': '198.51.100.40' }, headers));
  assert.equal((await post({})).json.error, 'pilot');
  assert.equal((await post({ 'X-Proefsleutel': 'fout-fout-fout-fout' })).json.error, 'pilot');
  const ok = await post({ 'X-Proefsleutel': PROEF });
  assert.equal(ok.status, 200);
  assert.match(ok.json.code, P.CLASS_RE);
  assert.equal((await post({ 'X-Proefsleutel': PROEF }, { lesson: 'route-18', mode: 'les' })).json.error, 'mode', 'never the old les mode');
  const st = await (await fetch(http2 + '/api/status', { headers: { 'X-Beheersleutel': BEHEER } })).json();
  assert.equal(st.vandaag, 1, 'one class counted: refused ones do not count');
  // Pilot trial (decision Olivier, 19 December 2026): the pilot key opens Route 18 before 26 February 2027; a wrong key does not.
  assert.equal((await post({ 'X-Proefsleutel': 'fout-fout-fout-fout' }, { lesson: 'route-18' })).json.error, 'pilot');
  const pk = await post({ 'X-Proefsleutel': PILOT }, { lesson: 'route-18', onderzoek: true, lescode: 'KLSAB' });
  assert.equal(pk.status, 200, JSON.stringify(pk.json));
  const PT = await teacher(http2.replace(/^http/, 'ws'), pk.json.code, pk.json.key);
  assert.deepEqual([PT.snapshot.cls.proef, PT.snapshot.cls.onderzoek, PT.snapshot.cls.oefen], [true, true, dutchDate(Date.now()) < PILOT_TELT_VANAF], 'a pilot key class is not counted before 26 February 2027');
  const pp = await pupil(http2.replace(/^http/, 'ws'), pk.json.code, 'TeamPILOT1');
  assert.deepEqual([pp.welcome.proef, pp.welcome.onderzoek, pp.welcome.lesCode], [true, true, 'KLSAB']);
  await Promise.all([PT.close(), pp.close()]);
  assert.equal((await (await fetch(http2 + '/api/status', { headers: { 'X-Beheersleutel': 'fout' } })).json()).vandaag, undefined, 'counts only with the admin key');
  // the first worker has an admin key: counts, then the manual switch off and on again
  const full = await (await fetch(httpBase + '/api/status', { headers: { 'X-Beheersleutel': BEHEER } })).json();
  assert.equal(full.plan, 'gratis');
  assert.ok(full.vandaag >= 1);
  assert.equal((await fetch(httpBase + '/api/beheer', { method: 'POST', headers: { 'X-Beheersleutel': 'fout' }, body: '{"nieuweKlassen":false}' })).status, 403);
  let r = await fetch(httpBase + '/api/beheer', { method: 'POST', headers: { 'X-Beheersleutel': BEHEER }, body: '{"nieuweKlassen":false}' });
  assert.equal((await r.json()).nieuweKlassen, false);
  const refused = await createClass(httpBase, undefined, ORIGIN, { 'CF-Connecting-IP': '198.51.100.41' });
  assert.equal(refused.status, 503);
  assert.equal(refused.json.error, 'uit');
  r = await fetch(httpBase + '/api/beheer', { method: 'POST', headers: { 'X-Beheersleutel': BEHEER }, body: '{"nieuweKlassen":true}' });
  assert.equal((await r.json()).nieuweKlassen, true);
});

test('worker: page routes of the own domain (VE8): / and /k to /live/, the short link /k/<code>, other paths to the static assets', { skip }, async () => {
  const get = (p, init) => fetch(httpBase + p, Object.assign({ redirect: 'manual' }, init || {}));
  let r = await get('/');
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), httpBase + '/live/');
  r = await get('/k/kx7-tbq4');
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), httpBase + '/live/speel/?klas=KX7TBQ4');
  assert.equal((await get('/k/onzin')).headers.get('location'), httpBase + '/live/');
  assert.equal((await get('/api/bestaat-niet')).status, 404);
  assert.equal((await get('/k/KX7TBQ4', { method: 'POST' })).status, 405);
  // A file that is in no bundle: the asset binding answers 404 (with or without a bundle in dist/site)
  assert.equal((await get('/platform/docent/')).status, 404);
  assert.equal((await get('/op-kamers/')).status, 404);
  // A page on the Worker's own origin may create a class, whatever ALLOWED_ORIGINS says (the domain is one line in wrangler.toml)
  r = await fetch(httpBase + '/api/klas', { method: 'POST', headers: { Origin: httpBase, 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson: 'maandbudget', minutes: 25, mode: 'wedstrijd' }) });
  assert.equal(r.status, 200);
  assert.match((await r.json()).code, P.CLASS_RE);
});

// PLAN v3 DM5 in workerd: five classes of five teams each add their counts to the one counts object just before their wipe
// ("Nu wissen"); the export needs the export key. The cells of this week stay hidden, also from 5 lessons on: only closed weeks
// are exported (compliancetoets v3, no differencing). That the contributions arrived shows in the call counters (BENCH); the
// export of a closed week from 5 lessons is tested in tellingen.test.mjs with a clock. A practice class (test key) is never counted.
test('worker: anonymous counts object (DM5): one contribution per class at the wipe, open week not exported', { skip }, async () => {
  const bench = async () => (await (await fetch(httpBase + '/__bench')).json()).tellingen || {};
  const added0 = (await bench()).added || 0;
  const exp = async (key) => fetch(httpBase + '/api/export', { headers: key ? { 'X-Exportsleutel': key } : {} });
  assert.equal((await exp()).status, 403);
  assert.equal((await exp('nee-dat-is-hem-niet-1234')).status, 403);
  const start = await (await exp(EXPORT)).json();
  const before = start.lesWeek.length;
  async function lesson(i) {
    const r = await createClass(httpBase, { lesson: 'maandbudget', minutes: 25, mode: 'wedstrijd' });
    assert.equal(r.status, 200);
    const { code, key } = r.json;
    const T = await teacher(wsBase, code, key);
    const ps = [];
    for (let j = 0; j < 5; j++) ps.push(await pupil(wsBase, code, 'Tel' + i + 'Team' + j + 'x'));
    await T.send({ t: 'state', state: 'running' });
    for (const p of ps) {
      await p.send({ t: 'events', seq: 1, batch: [ev('answer', { room: 'erin-eruit', q: 'vast', first: true, tries: 1, choice: 'b' }, code, 'maandbudget')] });
      await p.take((m) => m.t === 'ack' && covers(m, 1), 5000);
    }
    await T.send({ t: 'state', state: 'ended' });
    await T.send({ t: 'wipe' });
    await T.closed;
    for (const p of ps) p.close();
  }
  for (let i = 0; i < 5; i++) await lesson(i);
  const e = await (await exp(EXPORT)).json();
  assert.equal(e.alleenGeslotenWeken, true);
  assert.equal(e.lesWeek.length, before, 'five lessons in this week: hidden while the week is open');
  assert.equal(e.vraagWeek.length, start.vraagWeek.length);
  assert.equal(((await bench()).added || 0) - added0, 5, 'five contributions stored in the counts object');
  const all = JSON.stringify(e);
  assert.ok(!/Tel\dTeam/.test(all), 'no team id in the counts');
});
