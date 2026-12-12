/* Test helpers: a small WebSocket client with a message queue, event builders, and one class scenario
   (teacher + 3 pupils) that runs unchanged against dev-server.mjs and worker.js. */
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';

export const ORIGIN = 'http://localhost:5173';
export const LESSON = 'eerste-maand'; // rooms: brief, loon, sms, aanmeld

export function ev(type, data, code, lesson) {
  return { type, product: 'escape18-' + (lesson || LESSON), version: 'test', class: code, session: 'Sess000001', data: data || {} };
}

export function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

export async function createClass(httpBase, body, origin) {
  const r = await fetch(httpBase + '/api/class', {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json' }, origin === null ? {} : { Origin: origin || ORIGIN }),
    body: JSON.stringify(body || { lesson: LESSON, minutes: 20 })
  });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch (e) { /* not json */ }
  return { status: r.status, json, headers: r.headers };
}

// Open a socket to /ws with the given query. Messages are queued; take(pred) removes and returns the first match.
export function client(wsBase, query, origin) {
  const ws = new WebSocket(wsBase + '/ws?' + new URLSearchParams(query).toString(), { origin: origin || ORIGIN });
  const queue = [], waiters = [];
  let closedResolve;
  const closed = new Promise((r) => { closedResolve = r; });
  const opened = new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
  ws.on('message', (d) => {
    queue.push(JSON.parse(d.toString()));
    for (let i = 0; i < waiters.length; i++) if (waiters[i].check()) { waiters.splice(i, 1); i--; }
  });
  ws.on('close', (code) => closedResolve(code));
  ws.on('error', () => { /* close follows */ });
  function grab(pred) { const i = queue.findIndex(pred); return i < 0 ? undefined : queue.splice(i, 1)[0]; }
  const c = {
    ws, queue, opened, closed,
    send(m) { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); },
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
  return c;
}

// Long-polling client with the same interface as client(): POST /api/poll opens a session and sends frames (in order), a GET
// loop collects messages. A refused open queues the error and resolves `closed`, like a refused socket. Origin header as a browser.
export function pollClient(httpBase, query, origin) {
  const base = httpBase + '/api/poll?' + new URLSearchParams(query).toString();
  const headers = { 'Content-Type': 'text/plain', Origin: origin || ORIGIN };
  const queue = [], waiters = [];
  let sid = null, since = 0, alive = true, chain = Promise.resolve(), closedResolve, ctrl = new AbortController();
  const closed = new Promise((r) => { closedResolve = r; });
  const stats = { posts: 0, gets: 0 };
  function deliver(res) {
    for (const x of (res && res.msgs) || []) {
      if (x.id <= since) continue;
      since = x.id;
      queue.push(x.m);
    }
    for (let i = 0; i < waiters.length; i++) if (waiters[i].check()) { waiters.splice(i, 1); i--; }
  }
  function finish() { if (!alive) return; alive = false; closedResolve(1000); }
  async function post(body) {
    stats.posts++;
    const r = await fetch(base + (sid ? '&sid=' + sid : ''), { method: 'POST', headers, body: JSON.stringify(body), signal: ctrl.signal });
    if (r.status === 403) throw new Error('forbidden');
    return r.json();
  }
  async function loop() {
    while (alive) {
      let res;
      try {
        stats.gets++;
        const r = await fetch(base + '&sid=' + sid + '&since=' + since, { headers: { Origin: headers.Origin }, signal: ctrl.signal });
        res = await r.json();
      } catch (e) { finish(); return; }
      if (res.error) { queue.push({ t: 'error', code: res.error }); deliver(null); finish(); return; }
      deliver(res);
      if (res.end) { finish(); return; }
    }
  }
  const opened = post({ frames: [] }).then((res) => {
    if (res.error) { queue.push({ t: 'error', code: res.error }); deliver(null); finish(); return; }
    sid = res.sid;
    deliver(res);
    loop();
  });
  opened.catch(() => finish());
  const c = {
    queue, opened, closed, stats, get sid() { return sid; },
    send(m) {
      const f = typeof m === 'string' ? m : m;
      chain = chain.then(() => opened).then(() => (alive ? post({ frames: [f], since }).then((res) => { if (res.error) queue.push({ t: 'error', code: res.error }); deliver(res); }) : null)).catch(() => {});
      return chain;
    },
    take(pred, ms) {
      if (typeof pred === 'string') { const t = pred; pred = (m) => m.t === t; }
      const grab = () => { const i = queue.findIndex(pred); return i < 0 ? undefined : queue.splice(i, 1)[0]; };
      const now = grab();
      if (now) return Promise.resolve(now);
      return new Promise((resolve, reject) => {
        const w = { check() { const m = grab(); if (m) { clearTimeout(timer); resolve(m); return true; } return false; } };
        const timer = setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) waiters.splice(i, 1); reject(new Error('timeout waiting; queue=' + JSON.stringify(queue))); }, ms || 3000);
        waiters.push(w);
      });
    },
    async none(pred, ms) {
      if (typeof pred === 'string') { const t = pred; pred = (m) => m.t === t; }
      await sleep(ms || 200);
      return !queue.some(pred);
    },
    async close() {
      if (alive && sid) { try { await chain; await post({ close: true }); } catch (e) { /* gone */ } }
      finish();
      ctrl.abort();
      return closed;
    }
  };
  return c;
}

// mk: a ws base URL (string) or a function (query) -> client.
function make(mk, query) { return typeof mk === 'function' ? mk(query) : client(mk, query); }

export async function teacher(wsBase, code, key) {
  const t = make(wsBase, { code, role: 'teacher', key });
  await t.opened;
  t.send({ t: 'hello', v: 1 });
  t.snapshot = await t.take('snapshot');
  return t;
}

export async function pupil(wsBase, code, team) {
  const p = make(wsBase, { code, role: 'pupil', team });
  await p.opened;
  p.send({ t: 'hello', team, v: 1 });
  p.welcome = await p.take((m) => m.t === 'welcome' || m.t === 'error');
  return p;
}

// Full class flow; opts.pongHasNow: whether pong carries server time (dev-server yes, Worker auto-response no).
// opts.poll: every client uses long-polling (pollClient) instead of a socket.
export async function classScenario(httpBase, wsBase, opts) {
  opts = opts || {};
  if (opts.poll) wsBase = (q) => pollClient(httpBase, q);
  const all = [];
  try {
    const cr = await createClass(httpBase, { lesson: LESSON, minutes: 20 });
    assert.equal(cr.status, 200);
    assert.equal(cr.headers.get('access-control-allow-origin'), ORIGIN);
    const { code, key } = cr.json;
    assert.match(code, /^[A-HJ-NP-Z2-9]{5}$/);
    assert.match(key, /^[A-Za-z0-9]{24}$/);

    const T = await teacher(wsBase, code, key); all.push(T);
    assert.equal(T.snapshot.cls.code, code);
    assert.equal(T.snapshot.cls.lesson, LESSON);
    assert.equal(T.snapshot.cls.minutes, 20);
    assert.deepEqual(T.snapshot.teams, []);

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
    assert.equal(pupils[0].welcome.label, 'Team 1 Oranje');
    assert.equal(pupils[2].welcome.label, 'Team 3 Groen');

    // Timer and state reach everyone.
    T.send({ t: 'state', state: 'running' });
    T.send({ t: 'timer', action: 'start' });
    for (const c of all) {
      assert.equal((await c.take('state')).state, 'running');
      const tm = await c.take('timer');
      assert.equal(tm.timer.running, true);
      assert.ok(tm.timer.endsAt > Date.now() + 19 * 60000);
    }

    // Events: ack, then a team update for the teacher.
    const [p1, p2, p3] = pupils;
    const batch = [ev('start', {}, code), ev('answer', { room: 'brief', q: 'actie', first: true, tries: 1 }, code), ev('room', { room: 'brief', sec: 90 }, code)];
    p1.send({ t: 'events', seq: 1, batch });
    assert.equal((await p1.take('ack')).seq, 1);
    let up = await T.take((m) => m.t === 'team' && m.team.team === ids[0]);
    assert.deepEqual(up.team.roomsDone, ['brief']);
    assert.equal(up.team.room, 'loon');
    assert.equal(up.team.answers.n, 1);
    assert.equal(up.team.answers.firstRight, 1);

    // Same seq again (resend after a reconnect): ack, but no double count.
    p1.send({ t: 'events', seq: 1, batch });
    assert.equal((await p1.take('ack')).seq, 1);
    assert.ok(await T.none((m) => m.t === 'team' && m.team.team === ids[0]), 'no team update for a duplicate seq');

    // Events of another class or another lesson are acked and ignored.
    p2.send({ t: 'events', seq: 1, batch: [ev('room', { room: 'brief' }, 'ZZZZZ'), ev('room', { room: 'brief' }, code, 'verzekerd')] });
    assert.equal((await p2.take('ack')).seq, 1);
    assert.ok(await T.none((m) => m.t === 'team' && m.team.team === ids[1]));

    // Bad seq and bad JSON give bad-frame; the connection stays.
    p2.send({ t: 'events', seq: -1, batch: [] });
    assert.equal((await p2.take('error')).code, 'bad-frame');
    p2.send('{not json');
    assert.equal((await p2.take('error')).code, 'bad-frame');

    // Ping.
    p2.send({ t: 'ping' });
    const pong = await p2.take('pong');
    if (opts.pongHasNow) assert.equal(typeof pong.now, 'number');

    // A pupil that leaves goes offline for the teacher, and comes back as the same team.
    await p3.close();
    up = await T.take((m) => m.t === 'team' && m.team.team === ids[2]);
    assert.equal(up.team.online, false);
    const p3b = await pupil(wsBase, code, ids[2]); all.push(p3b);
    assert.equal(p3b.welcome.n, 3);
    assert.equal(p3b.welcome.state, 'running');
    assert.equal((await T.take((m) => m.t === 'team' && m.team.team === ids[2])).team.online, true);

    // Refusals: wrong key, unknown class, bad team id. Each gets one error frame, then the socket closes.
    const bad = make(wsBase, { code, role: 'teacher', key: 'x'.repeat(24) }); all.push(bad);
    assert.equal((await bad.take('error')).code, 'key');
    await bad.closed;
    const none = make(wsBase, { code: code === 'ABCDE' ? 'ABCDF' : 'ABCDE', role: 'pupil', team: 'TeamZZZZ99' }); all.push(none);
    assert.equal((await none.take('error')).code, 'no-class');
    await none.closed;
    const badTeam = make(wsBase, { code, role: 'pupil', team: 'kort' }); all.push(badTeam);
    assert.equal((await badTeam.take('error')).code, 'team');
    await badTeam.closed;

    // End: everyone gets state ended and the stopped timer; a new pupil is refused with 'ended'.
    T.send({ t: 'state', state: 'ended' });
    for (const c of [T, p1, p2, p3b]) {
      assert.equal((await c.take('state')).state, 'ended');
      assert.equal((await c.take('timer')).timer.running, false);
    }
    const late = await pupil(wsBase, code, 'TeamLATE00'); all.push(late);
    assert.equal(late.welcome.t, 'error');
    assert.equal(late.welcome.code, 'ended');

    // Teacher reconnect after the end still gets the snapshot with all three teams.
    const T2 = await teacher(wsBase, code, key); all.push(T2);
    assert.equal(T2.snapshot.cls.state, 'ended');
    assert.equal(T2.snapshot.teams.length, 3);
    assert.deepEqual(T2.snapshot.teams[0].roomsDone, ['brief']);
    return { code, key };
  } finally {
    await Promise.all(all.map((c) => c.close()));
  }
}

// HTTP checks shared by both servers.
export async function httpScenario(httpBase) {
  const pre = await fetch(httpBase + '/api/class', { method: 'OPTIONS', headers: { Origin: 'https://ollie0409.github.io', 'Access-Control-Request-Method': 'POST' } });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://ollie0409.github.io');
  assert.match(pre.headers.get('access-control-allow-headers') || '', /Content-Type/i);

  assert.equal((await createClass(httpBase, null, 'https://evil.example')).status, 403);
  assert.equal((await createClass(httpBase, null, null)).status, 403); // no Origin
  assert.equal((await createClass(httpBase, null, 'http://localhost.evil.example')).status, 403);
  const unknown = await createClass(httpBase, { lesson: 'bestaat-niet', minutes: 20 });
  assert.equal(unknown.status, 400);
  assert.equal(unknown.json.error, 'les');
  assert.equal((await createClass(httpBase, { lesson: '../x' })).status, 400);
  const big = await fetch(httpBase + '/api/class', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson: LESSON, pad: 'x'.repeat(5000) }) });
  assert.equal(big.status, 400);
  const get = await fetch(httpBase + '/api/class', { headers: { Origin: ORIGIN } });
  assert.equal(get.status, 405);
  const clamp = await createClass(httpBase, { lesson: LESSON, minutes: 999, research: true });
  assert.equal(clamp.status, 200);

  const h = await fetch(httpBase + '/health');
  assert.equal(h.status, 200);
  assert.equal(await h.text(), 'ok');
  const ws = await fetch(httpBase + '/ws?code=ABCDE&role=pupil&team=TeamAAAA01');
  assert.equal(ws.status, 426);
}
