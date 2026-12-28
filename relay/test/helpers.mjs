/* Test helpers: a small WebSocket client with a message queue, a fallback client (short requests), event builders, and one
   class scenario (teacher + 3 teams) that runs unchanged against dev-server.mjs and worker.js (PLAN v3 routes). */
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';
import P from '../../live/core/protocol.js';

export const ORIGIN = 'http://localhost:5173';
export const LESSON = 'maandbudget'; // rooms: erin-eruit, maandplan, buffer, doel (F6: every live class is a wedstrijd, so a lesson with the wedstrijd flag)

export function ev(type, data, code, lesson) {
  return { type, product: 'escape18-' + (lesson || LESSON), version: 'test', class: P.lessonCode(code), session: 'Sess000001', data: data || {} };
}

export function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// Each call comes from another test address (CF-Connecting-IP), so the rate-limit binding of the Worker (10 per minute per
// address) does not get in the way of tests that make many classes. The rate-limit test sets its own address.
let ipN = 0;
// A made-up client IP only for a local server: Cloudflare itself refuses a request that carries this header (403).
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/;
export async function createClass(httpBase, body, origin, headers) {
  const ip = '203.0.113.' + ((ipN++ % 250) + 1);
  const r = await fetch(httpBase + '/api/klas', {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json' }, LOCAL.test(httpBase) ? { 'CF-Connecting-IP': ip } : {}, origin === null ? {} : { Origin: origin || ORIGIN }, headers || {}),
    body: JSON.stringify(body || { lesson: LESSON, minutes: 20 })
  });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch (e) { /* not json */ }
  return { status: r.status, json, headers: r.headers };
}

// Open a socket to /api/klas/{code}/ws. Messages are queued; take(pred) removes and returns the first match.
export function client(wsBase, code, origin, path) {
  const ws = new WebSocket(wsBase + (path || '/api/klas/' + code + '/ws'), { origin: origin || ORIGIN });
  const queue = [], waiters = [];
  let closedResolve;
  const closed = new Promise((r) => { closedResolve = r; });
  const opened = new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
  ws.on('message', (d) => {
    queue.push(JSON.parse(d.toString()));
    for (let i = 0; i < waiters.length; i++) if (waiters[i].check()) { waiters.splice(i, 1); i--; }
  });
  ws.on('close', (c) => closedResolve(c));
  ws.on('error', () => { /* close follows */ });
  function grab(pred) { const i = queue.findIndex(pred); return i < 0 ? undefined : queue.splice(i, 1)[0]; }
  return {
    ws, queue, opened, closed,
    async send(m) { await opened; ws.send(typeof m === 'string' ? m : JSON.stringify(m)); },
    take(pred, ms) {
      if (typeof pred === 'string') { const t = pred; pred = (m) => m.t === t; }
      const now = grab(pred);
      if (now) return Promise.resolve(now);
      return new Promise((resolve, reject) => {
        const w = { check() { const m = grab(pred); if (m) { clearTimeout(timer); resolve(m); return true; } return false; } };
        const timer = setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) waiters.splice(i, 1); reject(new Error('timeout waiting; queue=' + JSON.stringify(queue))); }, ms || 3000);
        waiters.push(w);
      });
    },
    // Resolves true when no matching message arrives within ms.
    async none(pred, ms) {
      if (typeof pred === 'string') { const t = pred; pred = (m) => m.t === t; }
      await sleep(ms || 200);
      return !queue.some(pred);
    },
    close() { try { ws.close(); } catch (e) { /* ignore */ } return closed; }
  };
}

// The fallback (VE5): POST /zend and GET /stand, each answered at once. who: {team} or {key}.
export function fallback(httpBase, code, who, origin) {
  const base = httpBase + '/api/klas/' + code;
  const headers = Object.assign({ Origin: origin || ORIGIN }, who.key ? { 'X-Docentsleutel': who.key } : {});
  const out = async (r) => { const j = await r.json(); return Object.assign({ status: r.status }, j); };
  return {
    async zend(frames) {
      return out(await fetch(base + '/zend', { method: 'POST', headers: Object.assign({ 'Content-Type': 'text/plain' }, headers), body: JSON.stringify(who.team ? { team: who.team, frames } : { frames }) }));
    },
    async stand() { return out(await fetch(base + '/stand' + (who.team ? '?team=' + who.team : ''), { headers })); }
  };
}

export async function teacher(wsBase, code, key) {
  const t = client(wsBase, code);
  await t.opened;
  await t.send({ t: 'sleutel', key });
  await t.send({ t: 'hello', v: 1 });
  t.snapshot = await t.take((m) => m.t === 'snapshot' || m.t === 'error');
  return t;
}

export async function pupil(wsBase, code, team) {
  const p = client(wsBase, code);
  await p.opened;
  await p.send({ t: 'hello', team, v: 1 });
  p.welcome = await p.take((m) => m.t === 'welcome' || m.t === 'error' || m.t === 'wait');
  return p;
}

// An ack that covers seq: {t:'ack', seq} or {t:'ack', upto, s}.
export function covers(ack, seq) { return ack.seq === seq || (typeof ack.upto === 'number' && (seq <= ack.upto || (ack.s || []).indexOf(seq) >= 0)); }

// Full class flow. opts: {pongHasNow (dev-server and Worker: the runtime answers pings, without server time), secret (to make a
// valid code that has no class), headers (for POST /api/klas, such as X-Proefsleutel), lazyAcks (a deployed relay acks only
// at its checkpoint: then acks are not waited for)}. The test relays run with checkpointMs 0, so every frame is acked at once.
export async function classScenario(httpBase, wsBase, opts) {
  opts = opts || {};
  const all = [];
  try {
    const cr = await createClass(httpBase, { lesson: LESSON, minutes: 20 }, undefined, opts.headers);
    assert.equal(cr.status, 200);
    assert.equal(cr.headers.get('access-control-allow-origin'), ORIGIN);
    const { code, key, recovery } = cr.json;
    assert.match(code, P.CLASS_RE);
    assert.ok(P.isClassCode(code));
    assert.match(key, P.KEY_RE);
    assert.match(recovery, P.RECOVERY_RE);
    if (opts.secret) assert.ok(P.checkRecoveryCode(recovery, opts.secret), 'check characters made with the secret');
    assert.equal(P.checkRecoveryCode(recovery, ''), false, 'without the secret nobody can make a code that passes');

    const T = await teacher(wsBase, code, key); all.push(T);
    assert.equal(T.snapshot.t, 'snapshot');
    assert.equal(T.snapshot.cls.code, code);
    assert.equal(T.snapshot.cls.lesson, LESSON);
    assert.equal(T.snapshot.cls.minutes, 20);
    assert.equal(T.snapshot.cls.locked, false);
    assert.equal(T.snapshot.cls.maxTeams, 20);
    assert.deepEqual(T.snapshot.teams, []);
    assert.ok(!JSON.stringify(T.snapshot).includes(key), 'the key never comes back');

    const ids = ['TeamAAAA01', 'TeamBBBB02', 'TeamCCCC03'];
    const pupils = [];
    for (let i = 0; i < ids.length; i++) {
      const p = await pupil(wsBase, code, ids[i]); all.push(p); pupils.push(p);
      assert.equal(p.welcome.t, 'welcome');
      assert.equal(p.welcome.n, i + 1);
      assert.equal(p.welcome.team, ids[i]);
      assert.equal(p.welcome.state, 'lobby');
      const tm = await T.take((m) => m.t === 'team' && m.team.team === ids[i]);
      assert.equal(tm.team.online, true);
    }
    assert.equal(pupils[0].welcome.label, P.TEAM_NAMES[0], 'every class is a wedstrijd (F6): names from the list');
    assert.equal(pupils[2].welcome.label, P.TEAM_NAMES[2]);

    // DO16: a team that sends a teacher command is refused; nothing changes.
    await pupils[1].send({ t: 'state', state: 'running' });
    assert.equal((await pupils[1].take('error')).code, 'docent');
    assert.ok(await T.none('state'), 'the class did not start');

    // Timer and state reach everyone; the start locks the class (VE2).
    await T.send({ t: 'state', state: 'running' });
    await T.send({ t: 'timer', action: 'start' });
    for (const c of all) {
      assert.equal((await c.take('state')).state, 'running');
      const tm = await c.take('timer');
      assert.equal(tm.timer.running, true);
      assert.ok(tm.timer.endsAt > Date.now() + 19 * 60000);
    }

    // Events: ack (the checkpoint holds them), then a team update for the teacher.
    const [p1, p2, p3] = pupils;
    const batch = [ev('start', {}, code), ev('answer', { room: 'erin-eruit', q: 'vast', first: true, tries: 1 }, code), ev('room', { room: 'erin-eruit', sec: 90 }, code)];
    await p1.send({ t: 'events', seq: 1, batch });
    if (!opts.lazyAcks) assert.ok(covers(await p1.take('ack'), 1));
    let up = await T.take((m) => m.t === 'team' && m.team.team === ids[0]);
    assert.deepEqual(up.team.roomsDone, ['erin-eruit']);
    assert.equal(up.team.room, 'maandplan');
    assert.equal(up.team.answers.n, 1);
    assert.equal(up.team.answers.firstRight, 1);

    // Same seq again (resend after a reconnect): ack, but no double count.
    await p1.send({ t: 'events', seq: 1, batch });
    if (!opts.lazyAcks) assert.ok(covers(await p1.take('ack'), 1));
    assert.ok(await T.none((m) => m.t === 'team' && m.team.team === ids[0]), 'no team update for a duplicate seq');

    // Events of another class or another lesson are acked and ignored.
    await p2.send({ t: 'events', seq: 1, batch: [ev('room', { room: 'erin-eruit' }, 'ZZZZZ'), ev('room', { room: 'erin-eruit' }, code, 'verzekerd')] });
    if (!opts.lazyAcks) assert.ok(covers(await p2.take('ack'), 1));
    assert.ok(await T.none((m) => m.t === 'team' && m.team.team === ids[1] && m.team.roomsDone.length));

    // Bad seq and bad JSON give bad-frame; the connection stays.
    await p2.send({ t: 'events', seq: -1, batch: [] });
    assert.equal((await p2.take('error')).code, 'bad-frame');
    await p2.send('{not json');
    assert.equal((await p2.take('error')).code, 'bad-frame');

    // Ping.
    await p2.send({ t: 'ping' });
    const pong = await p2.take('pong');
    if (opts.pongHasNow) assert.equal(typeof pong.now, 'number');

    // A team that leaves goes offline for the teacher, and comes back as the same team (also after the lock).
    await p3.close();
    up = await T.take((m) => m.t === 'team' && m.team.team === ids[2]);
    assert.equal(up.team.online, false);
    const p3b = await pupil(wsBase, code, ids[2]); all.push(p3b);
    assert.equal(p3b.welcome.n, 3);
    assert.equal(p3b.welcome.state, 'running');
    assert.equal((await T.take((m) => m.t === 'team' && m.team.team === ids[2])).team.online, true);

    // VE2: a new team after the start waits; the teacher admits it.
    const late = await pupil(wsBase, code, 'TeamLATE01'); all.push(late);
    assert.equal(late.welcome.t, 'wait');
    assert.deepEqual((await T.take('waiting')).teams, ['TeamLATE01']);
    await T.send({ t: 'admit', team: 'TeamLATE01' });
    const lw = await late.take('welcome');
    assert.equal(lw.n, 4);
    assert.equal((await T.take('waiting')).n, 0);

    // Refusals: wrong key, a valid code without a class, bad team id. Each gets one error frame, then the socket closes.
    const bad = client(wsBase, code); all.push(bad);
    await bad.send({ t: 'sleutel', key: 'x'.repeat(43) });
    assert.equal((await bad.take('error')).code, 'key');
    await bad.closed;
    if (opts.secret) {
      let other; do other = P.newClassCode(opts.secret); while (other === code);
      const none = client(wsBase, other); all.push(none);
      assert.equal((await none.take('error')).code, 'no-class');
      await none.closed;
    }
    const forged = client(wsBase, code.slice(0, 5) + (code[5] === 'A' ? 'BB' : 'AA')); all.push(forged); // wrong check characters
    assert.equal((await forged.take('error')).code, 'no-class');
    await forged.closed;
    const badTeam = client(wsBase, code); all.push(badTeam);
    await badTeam.send({ t: 'hello', team: 'kort' });
    assert.equal((await badTeam.take('error')).code, 'team');
    await badTeam.closed;

    // End: everyone gets state ended and the stopped timer; a new team is refused with 'ended'.
    await T.send({ t: 'state', state: 'ended' });
    for (const c of [T, p1, p2, p3b]) {
      assert.equal((await c.take('state')).state, 'ended');
      assert.equal((await c.take('timer')).timer.running, false);
    }
    const after = await pupil(wsBase, code, 'TeamLATE02'); all.push(after);
    assert.equal(after.welcome.t, 'error');
    assert.equal(after.welcome.code, 'ended');

    // Teacher reconnect after the end still gets the snapshot with all four teams.
    const T2 = await teacher(wsBase, code, key); all.push(T2);
    assert.equal(T2.snapshot.cls.state, 'ended');
    assert.equal(T2.snapshot.teams.length, 4);
    assert.deepEqual(T2.snapshot.teams[0].roomsDone, ['erin-eruit']);
    return { code, key, recovery };
  } finally {
    await Promise.all(all.map((c) => c.close()));
  }
}

// Recovery (DO16): a second device takes over with the recovery code; the old teacher socket is closed with 'taken'.
// F1 review: someone who knows the class code but not the secret tries many recovery codes: none of them is a try, so the
// teacher is never shut out. secret: the relay's CODE_GEHEIM, to make one wrong code that does pass the check characters.
export async function recoveryScenario(httpBase, wsBase, secret) {
  const { json } = await createClass(httpBase);
  const T = await teacher(wsBase, json.code, json.key);
  const post = (herstel) => fetch(httpBase + '/api/klas/' + json.code + '/herstel', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' }, body: JSON.stringify({ herstel }) }).then((r) => r.json());
  assert.deepEqual(await post('ABCDEFGH'), { error: 'herstel' }, 'a typing error (wrong check characters) costs no try');
  for (let i = 0; i < 2 * P.RECOVERY_TRIES + 2; i++) {
    // the right format, check characters without the secret (one in about 961 passes by chance: those are left out here)
    let guess; do guess = P.newRecoveryCode(); while (guess === json.recovery || (secret && P.checkRecoveryCode(guess, secret)));
    const g = await post(guess);
    assert.ok(g.error === 'herstel' || g.error === 'rate', JSON.stringify(g));
  }
  let wrong; do wrong = P.newRecoveryCode(undefined, secret); while (wrong === json.recovery);
  const w = await post(wrong);
  assert.equal(w.error, 'herstel');
  assert.equal(w.left, 4, 'only a code with the right check characters is a try: the guesses above used none');
  const r = await post(json.recovery.slice(0, 4) + '-' + json.recovery.slice(4).toLowerCase());
  assert.match(r.key, P.KEY_RE);
  assert.notEqual(r.key, json.key);
  assert.equal((await T.take('error')).code, 'taken');
  await T.closed;
  const old = client(wsBase, json.code);
  await old.send({ t: 'sleutel', key: json.key });
  assert.equal((await old.take('error')).code, 'key', 'the old key no longer works');
  await old.closed;
  const T2 = await teacher(wsBase, json.code, r.key);
  assert.equal(T2.snapshot.t, 'snapshot');
  await T2.close();
}

// The fallback (VE5) for a team and the teacher: every request answers at once, with the replies and the class state.
export async function fallbackScenario(httpBase, wsBase) {
  const { json } = await createClass(httpBase);
  const { code, key } = json;
  const T = await teacher(wsBase, code, key);
  const F = fallback(httpBase, code, { team: 'TeamHTTP01' });
  let t0 = Date.now();
  let r = await F.zend([{ t: 'hello', team: 'TeamHTTP01', v: 1 }]);
  assert.ok(Date.now() - t0 < 1000);
  const types = r.msgs.map((m) => m.t);
  assert.ok(types.includes('welcome') && types.includes('state') && types.includes('timer'), types.join());
  assert.equal((await T.take((m) => m.t === 'team' && m.team.team === 'TeamHTTP01')).team.online, true);
  await T.send({ t: 'state', state: 'running' });
  await T.take('state'); // the relay handled it (the socket and the request are separate connections)
  t0 = Date.now();
  r = await F.stand();
  assert.ok(Date.now() - t0 < 1000, 'stand answers at once');
  assert.equal(r.msgs.find((m) => m.t === 'state').state, 'running');
  r = await F.zend([{ t: 'events', seq: 1, batch: [ev('room', { room: 'erin-eruit' }, code)] }]);
  assert.ok(r.msgs.some((m) => m.t === 'ack' && covers(m, 1)), JSON.stringify(r.msgs));
  assert.deepEqual((await T.take((m) => m.t === 'team' && m.team.roomsDone.length)).team.roomsDone, ['erin-eruit']);
  // a teacher command from the team: refused
  r = await F.zend([{ t: 'state', state: 'ended' }]);
  assert.ok(r.msgs.some((m) => m.t === 'error' && m.code === 'docent'));
  // the teacher over the fallback: the key in a header, a snapshot every time
  const D = fallback(httpBase, code, { key });
  r = await D.stand();
  assert.equal(r.msgs[0].t, 'snapshot');
  assert.equal(r.msgs[0].teams.length, 1);
  r = await D.zend([{ t: 'timer', action: 'start' }]);
  assert.ok(r.msgs.some((m) => m.t === 'timer' && m.timer.running));
  assert.equal((await T.take('timer')).timer.running, true);
  const bad = fallback(httpBase, code, { key: 'y'.repeat(43) });
  assert.equal((await bad.stand()).error, 'key');
  assert.equal((await fallback(httpBase, code, { team: 'kort' }).stand()).error, 'team');
  assert.equal((await fallback(httpBase, code.slice(0, 5) + (code[5] === 'A' ? 'BB' : 'AA'), { team: 'TeamHTTP01' }).stand()).error, 'no-class');
  await T.close();
}

// HTTP checks shared by both servers. headers: for POST /api/klas (X-Proefsleutel against a deployed relay).
export async function httpScenario(httpBase, headers) {
  const pre = await fetch(httpBase + '/api/klas', { method: 'OPTIONS', headers: { Origin: 'https://ollie0409.github.io', 'Access-Control-Request-Method': 'POST' } });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://ollie0409.github.io');
  assert.match(pre.headers.get('access-control-allow-headers') || '', /X-Docentsleutel/i);

  assert.equal((await createClass(httpBase, null, 'https://evil.example')).status, 403);
  assert.equal((await createClass(httpBase, null, null)).status, 403); // no Origin
  assert.equal((await createClass(httpBase, null, 'http://localhost.evil.example')).status, 403);
  const unknown = await createClass(httpBase, { lesson: 'bestaat-niet', minutes: 20 });
  assert.equal(unknown.status, 400);
  assert.equal(unknown.json.error, 'les');
  // VE7, changed 19 December 2026: the pilot lessons run live only as the pilot trial, and then only with a key (none here).
  for (const closed of ['route-18', 'verzekerd']) {
    const r = await createClass(httpBase, { lesson: closed });
    assert.equal(r.status, 403, closed);
    assert.equal(r.json.error, 'pilot', closed + ' only as the pilot trial, with a key');
  }
  assert.equal((await createClass(httpBase, { lesson: '../x' })).status, 400);
  const big = await fetch(httpBase + '/api/klas', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson: LESSON, pad: 'x'.repeat(5000) }) });
  assert.equal(big.status, 400);
  const get = await fetch(httpBase + '/api/klas', { headers: { Origin: ORIGIN } });
  assert.equal(get.status, 405);
  const clamp = await createClass(httpBase, { lesson: LESSON, minutes: 999, research: true }, undefined, headers);
  assert.equal(clamp.status, 200);

  const h = await fetch(httpBase + '/health');
  assert.equal(await h.text(), 'ok');
  const nt = await fetch(httpBase + '/api/netwerktest', { headers: { Origin: ORIGIN } });
  assert.deepEqual(await nt.json(), { ok: true });
  assert.equal(nt.headers.get('access-control-allow-origin'), ORIGIN);
  const probe = client(httpBase.replace(/^http/, 'ws'), null, ORIGIN, '/api/netwerktest');
  assert.deepEqual(await probe.take('pong'), { t: 'pong' });
  await probe.closed;
  assert.equal((await fetch(httpBase + '/api/netwerktest', { headers: { Origin: 'https://evil.example' } })).status, 403);
  const ws = await fetch(httpBase + '/api/klas/ABCDEFG/ws');
  assert.equal(ws.status, 426);
  // Long polling is gone (S7): the old routes do not exist.
  assert.equal((await fetch(httpBase + '/api/poll?probe=1')).status, 404);
  assert.equal((await fetch(httpBase + '/api/class', { method: 'POST' })).status, 404);
  const st = await (await fetch(httpBase + '/api/status')).json();
  assert.equal(st.plan, 'gratis');
  assert.equal(st.nieuweKlassen, true);
  assert.equal(st.vandaag, undefined, 'counts only with the admin key');
}

// Start the lesson in a relay-core class (events only count from the start on). c: the result of createClass.
export function begin(core, c) {
  const r = core.connect(c.code, { role: 'teacher', key: c.key });
  for (const m of [{ t: 'hello', v: 1 }, { t: 'state', state: 'running' }]) core.receive(r.conn, JSON.stringify(m));
  core.disconnect(r.conn);
}
