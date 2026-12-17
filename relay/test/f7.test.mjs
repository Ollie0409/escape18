/* Final review (17 December 2026): what goes wrong in a real classroom. A wifi drop with a backlog of answers (core/transport.js
   against the dev relay), a class object full of silent sockets, events before the start and long after the end, and the place
   of a team the teacher took out. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { startDevServer } from '../dev-server.mjs';
import { ClassHost, FakeWs } from '../node-host.mjs';
import { MAX_SOCKETS } from '../src/room.js';
import { CAT, CODE } from './classsim.mjs';
import { begin, createClass, ev, LESSON } from './helpers.mjs';

const WebSocket = createRequire(import.meta.url)('ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms, what) => { const t = Date.now(); while (!fn()) { if (Date.now() - t > ms) assert.fail('timeout: ' + what); await sleep(25); } };
const tid = (i) => 'Team' + String(i).padStart(6, '0');

function coreSetup() {
  const clock = { t: 1_800_000_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const c = core.createClass({ lesson: LESSON, minutes: 20 });
  const rx = (conn, m) => core.receive(conn, JSON.stringify(m));
  const t = core.connect(c.code, { role: 'teacher', key: c.key }).conn; rx(t, { t: 'hello' });
  const join = (id) => { const conn = core.connect(c.code, { role: 'pupil', team: id }).conn; return { conn, first: rx(conn, { t: 'hello', team: id })[0].msg }; };
  return { core, clock, c, rx, t, join, teams: () => core.exportClass(c.code).teams };
}
const answer = (code, q) => ev('answer', { room: 'erin-eruit', q, first: true, tries: 1 }, code);

test('events count only while the lesson runs and one minute after the end; the frame is always acked', () => {
  const { clock, c, rx, t, join, teams } = coreSetup();
  const a = join(tid(1));
  assert.equal(rx(a.conn, { t: 'events', seq: 1, batch: [answer(c.code, 'vast')] })[0].msg.t, 'ack');
  assert.equal(teams()[0].answers.n, 0, 'nothing before the start');
  rx(t, { t: 'state', state: 'running' });
  rx(a.conn, { t: 'events', seq: 2, batch: [answer(c.code, 'vast')] });
  rx(t, { t: 'state', state: 'ended' });
  clock.t += P.LATE_MS;
  rx(a.conn, { t: 'events', seq: 3, batch: [answer(c.code, 'totaalvast')] });
  assert.equal(teams()[0].answers.n, 2, 'the last bundle still counts');
  clock.t += 1;
  assert.equal(rx(a.conn, { t: 'events', seq: 4, batch: [answer(c.code, 'over')] })[0].msg.t, 'ack');
  assert.equal(teams()[0].answers.n, 2, 'nothing after that');
});

test('a team the teacher took out frees its place; a class stays bounded', () => {
  const { rx, t, join } = coreSetup();
  for (let i = 1; i <= P.MAX_TEAMS; i++) assert.equal(join(tid(i)).first.t, 'welcome');
  assert.equal(join(tid(90)).first.code, 'full');
  rx(t, { t: 'weg', team: tid(3), on: true });
  assert.equal(join(tid(90)).first.t, 'welcome');
  assert.equal(join(tid(91)).first.code, 'full');
  let n = P.MAX_TEAMS + 1;
  for (let i = 100; i < 200; i++) { rx(t, { t: 'weg', team: i === 100 ? tid(90) : tid(i - 1), on: true }); if (join(tid(i)).first.t !== 'welcome') break; n++; }
  assert.equal(n, 2 * P.MAX_TEAMS_UP);
});

for (const hibernate of [false, 'always']) {
  test('silent sockets make room for a known team; without them the answer is druk, not full' + (hibernate ? ' (hibernating)' : ''), async () => {
    const clock = { t: 1_800_000_000_000 };
    const host = new ClassHost({ cat: CAT, now: () => clock.t, hibernate, timers: false });
    const run = (fn) => host.run(fn);
    await run((r) => r.createClass({ code: CODE, lesson: LESSON, minutes: 20 }));
    const open = async (hello) => {
      clock.t += 10;
      const msgs = [], ws = new FakeWs((x) => msgs.push(JSON.parse(x)));
      const err = await run((r) => r.accept(ws, CODE));
      if (!err && hello) await run((r) => r.message(ws, JSON.stringify({ t: 'hello', team: hello, v: 1 })));
      return { err, ws, msgs };
    };
    assert.equal((await open(tid(1))).msgs[0].t, 'welcome');
    const silent = [];
    for (let i = 1; i < MAX_SOCKETS; i++) silent.push(await open());
    const back = await open(tid(1));
    assert.equal(back.err, null);
    assert.equal(back.msgs[0].t, 'welcome', 'the known team is back');
    assert.equal(silent[0].ws.closedWith.code, 4013, 'the oldest silent socket made room');
    assert.ok(!silent[1].ws.closedWith);
    for (let i = 1; i < silent.length; i++) assert.equal((await open(tid(1))).err, null);
    assert.equal((await open()).err, 'druk');
  });
}

// core/transport.js in a small window around the ws package; net.up = false is a wifi drop.
function pupilWindow(net) {
  class WS extends WebSocket {
    constructor(u) { super(net.up ? u : 'ws://127.0.0.1:9/', { headers: { Origin: 'http://localhost' } }); net.all.add(this); }
    set onopen(f) { this.on('open', f); }
    set onmessage(f) { this.on('message', (d) => f({ data: String(d) })); }
    set onclose(f) { this.on('close', f); }
    set onerror(f) { this.on('error', f); }
  }
  const store = new Map();
  const win = { E18P_Protocol: P, E18P_RelayCore: RC, WebSocket: WS, fetch, AbortController, Date, JSON, Math, Promise, console, setTimeout, clearTimeout, setInterval, clearInterval,
    sessionStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, addEventListener() {}, removeEventListener() {} };
  win.window = win;
  vm.createContext(win);
  vm.runInContext(fs.readFileSync(new URL('../../live/core/transport.js', import.meta.url), 'utf8'), win);
  return win;
}

test('wifi drop: answers given offline and a long unacked queue all arrive, without one rate error', { timeout: 60000 }, async () => {
  const S = await startDevServer({ port: 0, static: false, hibernate: 'always' });
  const net = { up: true, all: new Set() }, win = pupilWindow(net);
  try {
    const { code, key } = (await createClass(S.url, { lesson: LESSON, minutes: 20 })).json;
    const T = win.E18P_Transport.connect({ relay: S.wsUrl, code, role: 'teacher', key });
    const c = win.E18P_Transport.connect({ relay: S.wsUrl, code, role: 'pupil', team: tid(1) });
    const errs = []; c.on('error', (m) => errs.push(m.code));
    let welcomes = 0, running = false; c.on('welcome', () => { welcomes++; }); c.on('state', () => { running = true; });
    await until(() => welcomes === 1, 5000, 'welcome');
    T.send({ t: 'state', state: 'running' });
    await until(() => running, 5000, 'running');
    const n = () => S.exportClass(code).teams[0].answers.n;
    // Frames with their own seq that the relay has but did not ack yet (a checkpoint is 90 s), as after minutes of play.
    for (let i = 1; i <= 6; i++) c.send({ t: 'events', seq: i, batch: [answer(code, 'q' + i)] });
    await until(() => n() === 6, 5000, 'six answers');
    net.up = false;
    for (const w of net.all) if (w !== [...net.all][0]) w.terminate(); // the pupil socket; the teacher stays
    await until(() => c.status() !== 'online', 3000, 'offline');
    for (let i = 7; i <= 8; i++) c.send({ t: 'events', seq: i, batch: [answer(code, 'q' + i)] });
    for (let i = 0; i < 12; i++) c.send({ t: 'events', batch: [answer(code, 'r' + i)] });
    net.up = true;
    await until(() => n() === 20, 25000, 'all 20 answers at the relay');
    assert.deepEqual(errs, []);
    assert.equal(welcomes, 2);
    T.close(); c.close();
  } finally { await S.close(); }
});

test('begin() of the helpers starts a class (guards the other suites)', () => {
  const { core, c, teams } = coreSetup();
  begin(core, c);
  assert.equal(core.exportClass(c.code).cls.state, 'running');
  assert.equal(teams().length, 0);
});
