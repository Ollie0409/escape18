/* F6b: fuzz test of the relay protocol (PLAN v3 8.x chaos). A seeded generator makes a few thousand random and mutated frames for
   pupil and teacher roles over real WebSockets and over the fallback (POST /zend, GET /stand) of the dev server (the same class
   object as the Worker). Held to: the server never crashes or throws, malformed frames are refused with bad-frame, a pupil never
   passes as a teacher, no free text (planted canaries) reaches storage or any other client, and memory stays bounded (stored
   bytes, rows, sockets, fallback buckets). The seed is fixed, so a failure repeats; set E18_FUZZ_SEED to look further. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startDevServer } from '../dev-server.mjs';
import { createClass, client, teacher, sleep, classScenario, ORIGIN, LESSON } from './helpers.mjs';
import P from '../../live/core/protocol.js';
import { prng } from '../../live/sim/sim.mjs';

const SEED = Number(process.env.E18_FUZZ_SEED || 20261212);
const CANARY = 'Jan Jansen jan@example.nl 06 12345678';
const CANARY_RES = [/Jan Jansen/, /jan@example/, /06 12345678/, /KANARIE/];

let S;
const crashes = [];
const onCrash = (e) => crashes.push(e);
before(async () => {
  process.on('uncaughtException', onCrash); process.on('unhandledRejection', onCrash);
  S = await startDevServer({ port: 0, checkpointMs: 0, hibernate: 'always' });
});
after(async () => {
  process.off('uncaughtException', onCrash); process.off('unhandledRejection', onCrash);
  await S.close();
});

function gen(seed) {
  const r = prng(seed);
  const int = (n) => Math.floor(r() * n);
  const pick = (a) => a[int(a.length)];
  const str = (n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(32 + int(95)); return s; };
  const deep = (d) => (d <= 0 ? CANARY : { a: deep(d - 1) });
  const weird = () => pick([
    null, true, false, 0, -1, 1, 2, 1.5, 20, 21, 50, 51, 200, 201, 86400, 86401, 1e7, 1e7 + 1, 1e308, -1e308, 2 ** 53, -(2 ** 53),
    '', ' ', 'x', 'q1', 'vast', 'erin-eruit', 'maandplan', 'buffer', 'doel', 'ja', 'true', '__proto__', 'constructor', 'KANARIE-' + str(5),
    CANARY, CANARY + str(30), str(1 + int(300)), 'x'.repeat(5000), '\u0000\u0001', '\u{1F600}', [], [CANARY], [1, 2, 3], ['a', 'b'],
    new Array(25).fill('a'), new Array(300).fill('b'), {}, { a: CANARY }, deep(30), JSON.parse('{"__proto__":{"polluted":"yes"}}')
  ]);
  return { r, int, pick, str, weird, deep };
}

// Valid-looking base frames, then mutated.
function baseFrames(g, cls, team) {
  const lesson = LESSON, product = 'escape18-' + lesson;
  const event = () => g.pick([
    { type: 'start', data: {} },
    { type: 'answer', data: { room: g.pick(['erin-eruit', 'maandplan', 'buffer', 'doel']), q: 'q' + g.int(8), first: g.r() < 0.5, tries: 1 + g.int(3), hint: g.r() < 0.3, right: g.r() < 0.7, choice: 'A' } },
    { type: 'room', data: { room: g.pick(['erin-eruit', 'maandplan', 'buffer', 'doel']), sec: 90 } },
    { type: 'lock', data: { opened: true } },
    { type: 'end', data: { sec: 600 } },
    { type: 'check', data: { pre: 3, post: 5, items: [1, 2] } },
    { type: 'pupil_feedback', data: { fun: 4, learned: 5 } }
  ]);
  const ev = () => { const e = event(); return Object.assign({ product, version: 'fz', class: P.lessonCode(cls), session: 'Sess000001' }, e); };
  const batch = () => Array.from({ length: 1 + g.int(5) }, ev);
  return [
    () => ({ t: 'hello', team, v: 1 }),
    () => ({ t: 'events', seq: 1 + g.int(6), batch: batch() }),
    () => ({ t: 'ping' }),
    () => ({ t: 'timer', action: g.pick(P.TIMER_ACTIONS), sec: 300 }),
    () => ({ t: 'state', state: g.pick(['lobby', 'running']) }),
    () => ({ t: 'lock', on: g.r() < 0.5 }),
    () => ({ t: 'admit', team: g.pick([team, 'all']) }),
    () => ({ t: 'teams', max: g.pick([20, 30, 25, 5]) }),
    () => ({ t: 'vorm', vorm: g.pick(P.VORMEN) }),
    () => ({ t: 'weg', team, on: g.r() < 0.5 }),
    () => ({ t: 'hernoem', team }),
    () => ({ t: 'lesson', lesson: g.pick(['maandbudget', 'verzekerd', 'nietbestaand']) })
  ].map((f) => f);
}

// One mutation of a frame. Returns the text to send (string) or a Buffer.
function mutate(g, frame) {
  const m = g.int(14);
  const clone = () => JSON.parse(JSON.stringify(frame));
  const f = clone();
  const keys = Object.keys(f);
  switch (m) {
    case 0: return JSON.stringify(f); // unchanged
    case 1: { delete f[g.pick(keys)]; return JSON.stringify(f); }
    case 2: { f[g.pick(keys)] = g.weird(); return JSON.stringify(f); }
    case 3: { f.t = g.weird(); return JSON.stringify(f); }
    case 4: { f[g.str(1 + g.int(8))] = g.weird(); return JSON.stringify(f); }
    case 5: { const s = JSON.stringify(f); return s.slice(0, g.int(s.length)); } // truncated
    case 6: return g.str(g.int(200));
    case 7: return Buffer.from(Array.from({ length: 1 + g.int(40) }, () => g.int(256)));
    case 8: return JSON.stringify([f]);
    case 9: return g.pick(['null', '1', '"x"', 'true', '[]', '{}', '{"t":1}', '{"t":null}', '{"t":"__proto__"}', '{"__proto__":{"t":"ping"}}']);
    case 10: { if (Array.isArray(f.batch)) { f.batch = f.batch.map((e) => { if (e && typeof e === 'object') { e.data = e.data && typeof e.data === 'object' ? e.data : {}; e.data[g.pick(['room', 'q', 'first', 'tries', 'choice', 'hint', 'right', 'sec', 'note', 'text', 'name'])] = g.weird(); } return e; }); } else f.batch = g.weird(); return JSON.stringify(f); }
    case 11: { if (Array.isArray(f.batch)) { f.batch = Array.from({ length: 150 + g.int(120) }, () => f.batch[0] || {}); } return JSON.stringify(f); }
    case 12: { f.seq = g.pick([0, -1, 1.5, 2 ** 31, 1e9, 'x', null, 1e300]); return JSON.stringify(f); }
    default: { if (Array.isArray(f.batch)) f.batch.forEach((e) => { if (e && typeof e === 'object') { e.session = g.weird(); e.product = g.weird(); e.class = g.weird(); } }); return JSON.stringify(f); }
  }
}

// Everything a socket receives, kept as text to look for canaries.
function listen(c, sink) { c.ws.on('message', (d) => sink.push(d.toString())); }

const stats = { frames: 0, ws: 0, fallback: 0, counted: 0 };
function noCanary(text, what) { for (const re of CANARY_RES) assert.ok(!re.test(text), what + ' contains ' + re); }

function leafStrings(v, out) {
  if (typeof v === 'string') { out.push(v); try { const j = JSON.parse(v); if (j && typeof j === 'object') leafStrings(j, out); } catch (e) { /* plain string */ } }
  else if (Array.isArray(v)) v.forEach((x) => leafStrings(x, out));
  else if (v && typeof v === 'object') Object.keys(v).forEach((k) => { out.push(k); leafStrings(v[k], out); });
  return out;
}

function storedOf(code) {
  const h = S.classes.get(code);
  if (!h) return null;
  return h.ctx.storage.sql.dump();
}

function checkState(code, sentAnswers) {
  const dump = storedOf(code);
  if (!dump) return; // wiped: nothing left either
  const text = JSON.stringify(dump);
  noCanary(text, 'stored rows');
  assert.ok(text.length < 200 * 1024, 'stored bytes bounded: ' + text.length);
  const rows = Object.values(dump).reduce((n, t) => n + t.length, 0);
  assert.ok(rows <= 700, 'rows bounded: ' + rows);
  for (const s of leafStrings(dump, [])) assert.ok(s.length <= 700, 'no long stored string: ' + s.slice(0, 40));
  const ex = S.exportClass(code);
  if (!ex) return;
  assert.ok(ex.teams.length <= P.MAX_TEAMS_UP, 'teams capped');
  const rooms = new Set(['erin-eruit', 'maandplan', 'buffer', 'doel']);
  let n = 0;
  for (const T of ex.teams) {
    assert.match(T.team, P.TEAM_RE);
    for (const k of ['n', 'firstRight', 'hints']) assert.ok(Number.isInteger(T.answers[k]) && T.answers[k] >= 0, 'answers.' + k);
    assert.ok(T.answers.firstRight <= T.answers.n, 'firstRight <= n');
    assert.ok(T.roomsDone.every((x) => rooms.has(x)), 'only rooms of the lesson: ' + T.roomsDone);
    assert.ok(Object.keys(T.perRoom || {}).every((x) => rooms.has(x)), 'perRoom only has rooms of the lesson');
    assert.ok(Object.keys(T.qs || {}).length <= 200 && Object.keys(T.ch || {}).length <= 200, 'per question maps bounded');
    assert.equal(new Set(T.roomsDone).size, T.roomsDone.length, 'a room once');
    for (const key of ['pre', 'post', 'fun', 'learned', 'check', 'feedback']) assert.ok(!(key in T), 'no ' + key + ' on a team');
    n += T.answers.n;
  }
  stats.counted += n;
  assert.ok(n <= sentAnswers, 'counted answers (' + n + ') never exceed the answer events sent (' + sentAnswers + ')');
  assert.equal(Object.prototype.polluted, undefined, 'no prototype pollution');
}

// Number of answer events that cleanEvent would accept in a mutated frame text (upper bound for what may be counted).
function answerBound(text) {
  if (typeof text !== 'string') return 0;
  let m; try { m = JSON.parse(text); } catch (e) { return 0; }
  if (!m || typeof m !== 'object' || !Array.isArray(m.batch)) return 0;
  return m.batch.filter((e) => { const c = P.cleanEvent(e); return c && c.type === 'answer'; }).length;
}

test('fuzz: a few thousand random and mutated frames, pupil and teacher, WebSocket and fallback', { timeout: 240000 }, async () => {
  const g = gen(SEED);
  const received = [];
  const EPISODES = 40;
  let wiped = 0;
  for (let ep = 0; ep < EPISODES; ep++) {
    const cr = await createClass(S.url, { lesson: LESSON, minutes: 20 });
    assert.equal(cr.status, 200);
    const { code, key } = cr.json;
    const teams = Array.from({ length: 6 }, () => P.newTeamId());
    let sentAnswers = 0;
    const T0 = await teacher(S.wsUrl, code, key); // the lesson runs (events count only then) and the class stays open for new teams
    await T0.send({ t: 'state', state: 'running' }); await T0.send({ t: 'lock', on: false }); await T0.take('lock'); await T0.close();
    const T = await teacher(S.wsUrl, code, key); listen(T, received);
    // The teacher in this episode also sends mutated commands (never the valid wipe, so the class mostly survives).
    const teacherFrames = baseFrames(g, code, teams[0]).slice(3);
    for (let i = 0; i < 8; i++) {
      let t = mutate(g, g.pick(teacherFrames)());
      if (typeof t === 'string' && /"t":"wipe"/.test(t)) continue;
      await T.send(t); stats.frames++; stats.ws++;
    }
    // Pupil connections: some say hello first, some do not; every one stays within the burst of 10 frames.
    for (let c = 0; c < 10; c++) {
      const team = g.pick(teams);
      const p = client(S.wsUrl, code); await p.opened.catch(() => {}); listen(p, received);
      const hello = g.r() < 0.8;
      if (hello) { await p.send({ t: 'hello', team, v: 1 }); stats.frames++; stats.ws++; }
      const base = baseFrames(g, code, team);
      for (let i = 0; i < 7; i++) {
        const t = mutate(g, g.pick(base)());
        if (hello) sentAnswers += answerBound(t);
        try { await p.send(t); } catch (e) { /* socket closed by the relay: fine */ }
        stats.frames++; stats.ws++;
      }
      await sleep(5);
      await p.close();
    }
    // The fallback: mutated bodies for a team and for the teacher.
    for (let i = 0; i < 12; i++) {
      const team = g.pick(teams);
      const asTeacher = g.r() < 0.3;
      const base = baseFrames(g, code, team);
      const frames = Array.from({ length: 1 + g.int(5) }, () => { const t = mutate(g, g.pick(base)()); try { return typeof t === 'string' ? JSON.parse(t) : t.toString('base64'); } catch (e) { return t.toString(); } });
      if (!asTeacher) frames.forEach((f) => { sentAnswers += answerBound(JSON.stringify(f)); });
      const body = g.r() < 0.15 ? g.str(g.int(100)) : JSON.stringify(asTeacher ? { frames } : { team, frames });
      const hdr = { Origin: ORIGIN, 'Content-Type': 'text/plain' };
      if (asTeacher) hdr['X-Docentsleutel'] = g.r() < 0.8 ? key : g.str(43);
      const res = await fetch(S.url + '/api/klas/' + code + '/zend', { method: 'POST', headers: hdr, body });
      assert.ok(res.status < 500, 'zend never 5xx: ' + res.status);
      const txt = await res.text(); JSON.parse(txt); received.push(txt);
      const gs = await fetch(S.url + '/api/klas/' + code + '/stand?team=' + encodeURIComponent(g.pick([team, g.str(10), '', CANARY])), { headers: { Origin: ORIGIN } });
      assert.ok(gs.status < 500, 'stand never 5xx: ' + gs.status);
      received.push(await gs.text());
      stats.frames += frames.length; stats.fallback += frames.length;
    }
    await sleep(30);
    if (!S.classes.has(code)) wiped++;
    checkState(code, sentAnswers);
    await T.close();
  }
  noCanary(received.join('\n'), 'what clients received');
  assert.equal(crashes.length, 0, 'no uncaught error: ' + crashes.map((e) => e && e.stack).join('\n'));
  assert.ok(stats.counted > 0, 'the fuzz did reach the counting code');
  assert.ok(stats.frames >= 3000, 'a few thousand frames were sent: ' + stats.frames);
  console.log('# fuzz seed ' + SEED + ': ' + stats.frames + ' frames (' + stats.ws + ' over WebSocket, ' + stats.fallback + ' over the fallback), ' + wiped + ' classes ended by a fuzzed teacher command');
  // The server still works for a normal class afterwards.
  await classScenario(S.url, S.wsUrl, { pongHasNow: true, secret: S.secret });
});

test('fuzz: malformed frames are refused with bad-frame and the connection stays', async () => {
  const g = gen(SEED + 1);
  const cr = await createClass(S.url, { lesson: LESSON, minutes: 20 });
  const { code } = cr.json;
  const bad = ['{not json', '', 'null', '1', '"t"', '[]', '[{"t":"ping"}]', '{}', '{"t":1}', '{"t":null}', '{"t":["ping"]}', '{"x":"ping"}', 'x'.repeat(10)];
  for (const b of bad) {
    const p = client(S.wsUrl, code); await p.opened;
    await p.send({ t: 'hello', team: P.newTeamId(), v: 1 });
    await p.take((m) => m.t === 'welcome' || m.t === 'wait' || m.t === 'error');
    await p.send(b);
    assert.equal((await p.take('error')).code, 'bad-frame', JSON.stringify(b));
    await p.send({ t: 'ping' });
    await p.take('pong');
    await p.close();
  }
  // Binary and oversized frames are refused too (the relay may also close an oversized one).
  const p = client(S.wsUrl, code); await p.opened;
  await p.send({ t: 'hello', team: P.newTeamId(), v: 1 });
  await p.take((m) => m.t === 'welcome' || m.t === 'wait');
  p.ws.send(Buffer.from([0, 255, 7]));
  assert.equal((await p.take('error')).code, 'bad-frame');
  p.ws.send(JSON.stringify({ t: 'events', seq: 1, batch: [], pad: 'x'.repeat(P.MAX_FRAME + 10) }));
  const o = await Promise.race([p.take('error').then((m) => m.code), p.closed.then(() => 'closed')]);
  assert.ok(o === 'bad-frame' || o === 'closed', 'oversized frame refused: ' + o);
  // A pupil never passes as a teacher: every teacher command is refused with docent and changes nothing.
  const cmds = P.TEACHER_ONLY.filter((t) => t !== 'wipe').concat(['wipe']);
  for (let i = 0; i < cmds.length; i += 5) { // a fresh socket per 5 commands: stay inside the burst of 10
    const q = client(S.wsUrl, code); await q.opened;
    await q.send({ t: 'hello', team: P.newTeamId(), v: 1 });
    await q.take((m) => m.t === 'welcome' || m.t === 'wait');
    for (const t of cmds.slice(i, i + 5)) {
      await q.send({ t, state: 'ended', action: 'add', sec: 99999, on: true, team: 'all', max: 30, vorm: 'race', lesson: 'maandbudget' });
      const e = await q.take((m) => m.t === 'error', 3000).catch(() => null);
      assert.ok(e && e.code === 'docent', t + ' by a pupil is refused: ' + JSON.stringify(e));
    }
    await q.close();
  }
  assert.ok(S.classes.has(code), 'a pupil could not wipe or end the class');
  // A flooding socket gets rate errors and is closed in the end.
  const f = client(S.wsUrl, code); await f.opened;
  await f.send({ t: 'hello', team: P.newTeamId(), v: 1 });
  for (let i = 0; i < 80 && f.ws.readyState === 1; i++) f.ws.send('{"t":"ping"}');
  assert.equal((await f.take('error')).code, 'rate');
  await Promise.race([f.closed, sleep(2000)]);
  assert.notEqual(f.ws.readyState, 1, 'a flooding socket is closed');
});

test('fuzz: no check scores, ratings, seconds per question or choices are kept (old engine events are dropped)', async () => {
  const cr = await createClass(S.url, { lesson: LESSON, minutes: 20 });
  const { code, key } = cr.json;
  const T = await teacher(S.wsUrl, code, key);
  const team = P.newTeamId();
  const p = client(S.wsUrl, code); await p.opened;
  await p.send({ t: 'hello', team, v: 1 });
  await p.take((m) => m.t === 'welcome');
  await T.send({ t: 'state', state: 'running' }); await p.take('state');
  const base = { product: 'escape18-' + LESSON, version: 'x', class: P.lessonCode(code), session: 'Sess000001' };
  const batch = [
    Object.assign({ type: 'check', data: { pre: 2, post: 4, items: [1] } }, base),
    Object.assign({ type: 'pupil_feedback', data: { fun: 5, learned: 5, note: CANARY } }, base),
    Object.assign({ type: 'answer', data: { room: 'erin-eruit', q: 'vast', first: true, tries: 1, choice: 'B', sec: 77, opinion: 'ja', note: CANARY } }, base),
    Object.assign({ type: 'room', data: { room: 'erin-eruit', sec: 90, opinion: 4 } }, base)
  ];
  const sink = []; listen(T, sink);
  await p.send({ t: 'events', seq: 1, batch });
  await p.take('ack');
  await sleep(50);
  const stored = JSON.stringify(storedOf(code));
  const seen = sink.join('\n');
  for (const text of [stored, seen]) {
    noCanary(text, 'kept data');
    assert.ok(!/"(pre|post|fun|learned|opinion|note|items)"/.test(text), 'no dropped field is kept: ' + text.slice(0, 200));
    assert.ok(!/"sec":(77|90)/.test(text), 'no seconds per question or room');
  }
  const ex = S.exportClass(code).teams.find((x) => x.team === team);
  assert.equal(ex.answers.n, 1);
  assert.equal(ex.answers.firstRight, 1);
  assert.deepEqual(ex.roomsDone, ['erin-eruit']);
  await p.close(); await T.close();
});

test('fuzz: made-up room ids cannot make a team row grow (F6b finding)', async () => {
  const cr = await createClass(S.url, { lesson: LESSON, minutes: 20 });
  const { code } = cr.json;
  const team = P.newTeamId();
  const p = client(S.wsUrl, code); await p.opened;
  await p.send({ t: 'hello', team, v: 1 });
  await p.take((m) => m.t === 'welcome');
  const base = { product: 'escape18-' + LESSON, version: 'x', class: P.lessonCode(code), session: 'Sess000001' };
  const batch = [];
  for (let i = 0; i < 150; i++) batch.push(Object.assign({ type: i % 2 ? 'room' : 'answer', data: { room: 'zz' + i, q: 'q', first: true, tries: 1 } }, base));
  await p.send({ t: 'events', seq: 1, batch });
  await p.take('ack');
  const T = S.exportClass(code).teams.find((x) => x.team === team);
  assert.deepEqual(T.roomsDone, []);
  assert.deepEqual(Object.keys(T.perRoom || {}), []);
  assert.equal(JSON.stringify(storedOf(code)).includes('zz1'), false);
  await p.close();
});
