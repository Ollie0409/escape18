/* shared.js: teacher update coalescing in makeRouter (fake clock and timers) and the rate limiter. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { makeRouter, makeRateLimiter, catalogIndex } from '../src/shared.js';
import { ev, LESSON } from './helpers.mjs';

const CAT = catalogIndex(JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8')));

function rig(intervalMs) {
  const clock = { t: 1_000_000 }, timers = [];
  const core = RC.create({ rooms: CAT.rooms, known: CAT.known, now: () => clock.t });
  const sent = []; // {conn, msg}
  const route = makeRouter(core, (c, text) => sent.push({ conn: c, msg: JSON.parse(text) }), () => {}, {
    intervalMs, now: () => clock.t,
    setTimer: (f, ms) => { const t = { f, at: clock.t + ms, dead: false }; timers.push(t); return t; },
    clearTimer: (t) => { t.dead = true; }
  });
  const cls = core.createClass({ lesson: LESSON });
  const teacher = core.connect(cls.code, { role: 'teacher', key: cls.key }).conn;
  route(core.receive(teacher, '{"t":"hello"}'));
  const advance = (ms) => { clock.t += ms; for (const t of timers.filter((x) => !x.dead && x.at <= clock.t)) { t.dead = true; t.f(); } };
  const pupil = (team) => { const c = core.connect(cls.code, { role: 'pupil', team }).conn; route(core.receive(c, JSON.stringify({ t: 'hello', team }))); return c; };
  const answer = (c, seq, code) => route(core.receive(c, JSON.stringify({ t: 'events', seq, batch: [ev('answer', { room: 'brief', q: 'actie', first: true }, code)] })));
  const teamMsgs = () => sent.filter((s) => s.conn === teacher && s.msg.t === 'team').map((s) => s.msg.team);
  return { core, cls, route, teacher, sent, timers, advance, pupil, answer, teamMsgs, clock };
}

test('router: the first team update goes out at once, a burst is coalesced to the latest state per team, flushed every 500 ms', () => {
  const r = rig(500);
  const a = r.pupil('TeamAAAA01');
  assert.equal(r.teamMsgs().length, 1, 'first join: immediate');
  const b = r.pupil('TeamBBBB02');
  for (let i = 1; i <= 10; i++) { r.answer(a, i, r.cls.code); r.advance(10); }
  r.answer(b, 1, r.cls.code);
  assert.equal(r.teamMsgs().length, 1, 'inside the interval nothing more is sent');
  r.advance(500);
  const got = r.teamMsgs();
  assert.equal(got.length, 3, 'one flush: latest of team A and of team B');
  const A = got.filter((t) => t.team === 'TeamAAAA01').pop(), B = got.filter((t) => t.team === 'TeamBBBB02').pop();
  assert.equal(A.answers.n, 10);
  assert.equal(B.answers.n, 1);
  r.advance(5000);
  assert.equal(r.teamMsgs().length, 3, 'nothing pending, no stray timers firing');
  r.answer(a, 11, r.cls.code);
  assert.equal(r.teamMsgs().length, 4, 'after a quiet period the next update is immediate again');
  assert.ok(r.timers.every((t) => t.dead), 'no live timers left');
});

test('router: at most 2 flushes per second per class however many answers arrive', () => {
  const r = rig(500);
  const a = r.pupil('TeamAAAA01');
  const base = r.teamMsgs().length;
  for (let i = 1; i <= 100; i++) { r.answer(a, i, r.cls.code); r.advance(20); } // 2 s of answers, 50 per s
  r.advance(600);
  assert.ok(r.teamMsgs().length - base <= 5, 'sent ' + (r.teamMsgs().length - base) + ' updates for 100 answers in 2 s');
  assert.equal(r.teamMsgs().pop().answers.n, 100, 'the last one is current');
});

test('router: other messages are never delayed, and a closed class drops what is pending', () => {
  const r = rig(500);
  const a = r.pupil('TeamAAAA01');
  r.answer(a, 1, r.cls.code); r.answer(a, 2, r.cls.code);
  const acks = r.sent.filter((s) => s.conn === a && s.msg.t === 'ack').length;
  assert.equal(acks, 2, 'acks are immediate');
  r.route(core_state(r, 'running'));
  assert.ok(r.sent.some((s) => s.conn === r.teacher && s.msg.t === 'state'), 'state is immediate');
  const before = r.teamMsgs().length;
  r.clock.t += 20 * 60 * 60 * 1000; // past the hard TTL
  r.route(r.core.sweep());
  r.advance(1000);
  assert.equal(r.teamMsgs().length, before, 'nothing flushed after the sweep');
  assert.ok(r.timers.every((t) => t.dead));
});
function core_state(r, state) { return r.core.receive(r.teacher, JSON.stringify({ t: 'state', state })); }

test('router: coalesce can be switched off, stop() cancels timers', () => {
  const off = rig(0);
  const a = off.pupil('TeamAAAA01');
  const n = off.teamMsgs().length;
  off.answer(a, 1, off.cls.code); off.answer(a, 2, off.cls.code);
  assert.equal(off.teamMsgs().length, n + 2);
  const r = rig(500);
  const b = r.pupil('TeamAAAA01');
  r.answer(b, 1, r.cls.code);
  assert.ok(r.timers.some((t) => !t.dead));
  r.route.stop();
  assert.ok(r.timers.every((t) => t.dead));
});

test('rate limiter: fixed window, retry-after, window reset, bounded memory', () => {
  const clock = { t: 0 };
  const check = makeRateLimiter({ limit: 3, windowMs: 60000, maxKeys: 3, now: () => clock.t });
  assert.deepEqual([check('a'), check('a'), check('a')], [0, 0, 0]);
  assert.equal(check('a'), 60);
  clock.t = 59000;
  assert.equal(check('a'), 1);
  assert.equal(check('b'), 0, 'other keys are independent');
  clock.t = 60000;
  assert.equal(check('a'), 0, 'window over');
  for (const k of ['c', 'd', 'e', 'f']) check(k);
  const m = makeRateLimiter({ limit: 1, windowMs: 1e9, maxKeys: 2, now: () => 0 });
  m('x'); m('y'); m('z'); // x evicted
  assert.equal(m('x'), 0, 'evicted key starts again, memory stays bounded');
});

test('rate limiter: a key (an IP) is forgotten at the first call after its window, not kept for the life of the isolate', () => {
  const clock = { t: 0 };
  const check = makeRateLimiter({ limit: 5, windowMs: 600000, now: () => clock.t });
  check('198.51.100.1'); clock.t = 1000; check('198.51.100.2'); clock.t = 2000; check('198.51.100.3');
  assert.equal(check.size(), 3);
  clock.t = 600500; // window of .1 over, .2 and .3 still running
  check('198.51.100.9');
  assert.equal(check.size(), 3, '.1 dropped, .9 added');
  clock.t = 2000 + 600000 + 1; // all three older windows over
  check('198.51.100.9');
  assert.equal(check.size(), 1, 'only the key whose window is still running stays');
});

test('poll hub: unconfirmed messages are capped by count and by bytes, the session is then dropped (memory stays bounded)', async () => {
  const { makePollHub } = await import('../src/shared.js');
  const log = { disc: 0 };
  const hub = makePollHub({ connect: () => ({ conn: 'c1' }), receive: () => {}, disconnect: () => { log.disc++; }, maxBytes: 1000, holdMs: 0 });
  const q = new URLSearchParams({ code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01' });
  const r = JSON.parse((await hub.request('POST', q, '{"frames":[]}')).body);
  assert.ok(r.sid);
  hub.push('c1', JSON.stringify({ t: 'x', pad: 'a'.repeat(600) }));
  hub.push('c1', JSON.stringify({ t: 'x', pad: 'a'.repeat(600) })); // over 1000 bytes unconfirmed
  assert.equal(log.disc, 1);
  const g = new URLSearchParams({ code: 'ABCDE', role: 'pupil', team: 'TeamAAAA01', sid: r.sid, hold: '0' });
  assert.deepEqual(JSON.parse((await hub.request('GET', g)).body), { error: 'sid' });
  hub.stop();
});
