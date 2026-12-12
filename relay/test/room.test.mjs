/* The class object (src/room.js) in node-host.mjs with a fake clock: checkpoints and acks (S8), the alarm (S2, DO8, DM2), the
   teacher key in the first frame and the recovery code (DO16), lock and admission (VE2), limits (VE3), the fallback (VE5) and
   the wipe. Every test runs twice: awake, and hibernating between all events (the object rebuilt from storage and attachments). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import P from '../../live/core/protocol.js';
import { CHECKPOINT_MS, RATE, readStored } from '../src/room.js';
import { ClassHost, FakeWs } from '../node-host.mjs';
import { CAT, CODE, covers } from './classsim.mjs';
import { ev, LESSON } from './helpers.mjs';

function setup(hibernate, opts) {
  const clock = { t: 1_800_000_000_000 };
  const stats = {};
  const host = new ClassHost(Object.assign({ cat: CAT, now: () => clock.t, hibernate, timers: false, stats }, opts || {}));
  const run = (fn) => host.run(fn);
  async function sock(first) {
    const msgs = [];
    const ws = new FakeWs((t) => msgs.push(JSON.parse(t)));
    const err = await run((r) => r.accept(ws, CODE));
    if (err) return { err, ws, msgs };
    const s = { ws, msgs, send: (m) => run((r) => r.message(ws, typeof m === 'string' ? m : JSON.stringify(m))), take: (t) => { const i = msgs.findIndex((m) => m.t === t); return i < 0 ? undefined : msgs.splice(i, 1)[0]; }, all: (t) => msgs.filter((m) => m.t === t) };
    if (first) await s.send(first);
    return s;
  }
  return {
    clock, host, run, stats, sock,
    async create(args) { return run((r) => r.createClass(Object.assign({ code: CODE, lesson: LESSON, minutes: 20 }, args || {}))); },
    teacher: async (key) => { const s = await sock({ t: 'sleutel', key }); await s.send({ t: 'hello', v: 1 }); return s; },
    pupil: (team) => sock({ t: 'hello', team, v: 1 }),
    stored: () => readStored(host.ctx.storage.sql),
    advance: async (ms) => { const to = clock.t + ms; while (host.ctx.alarm != null && host.ctx.alarm <= to) { clock.t = Math.max(clock.t, host.ctx.alarm); await host.fireAlarm(); } clock.t = to; }
  };
}
const both = (name, fn) => { for (const h of [false, 'always']) test(name + (h ? ' (hibernating)' : ''), () => fn(h)); };
const frame = (seq, batch) => ({ t: 'events', seq, batch });
const answer = (q, first) => ev('answer', { room: 'erin-eruit', q, first: first !== false, tries: 1 }, CODE);

both('create: meta row and alarm at once; only hashes of the key and recovery code are stored', async (h) => {
  const S = setup(h);
  const c = await S.create();
  assert.equal(c.code, CODE);
  assert.match(c.key, P.KEY_RE);
  assert.ok(P.checkRecoveryCode(c.recovery));
  const st = S.stored();
  assert.equal(st.meta.cls.code, CODE);
  assert.equal(st.alarm, st.meta.cls.expiresAt, '12 hours at most (DM2)');
  assert.equal(S.host.ctx.alarm, st.alarm);
  const all = JSON.stringify(S.host.ctx.storage.sql.dump());
  assert.ok(!all.includes(c.key) && !all.includes(c.recovery), 'neither the key nor the recovery code is stored');
  assert.ok(all.includes(P.hashKey(c.key)));
  assert.deepEqual(await S.create(), { err: 'taken' });
});

both('teacher key in the first frame; a wrong key closes the socket; teacher commands without the key are refused (DO16)', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const bad = await S.sock({ t: 'sleutel', key: 'x'.repeat(43) });
  assert.equal(bad.take('error').code, 'key');
  assert.ok(bad.ws.closedWith);
  const anon = await S.sock({ t: 'state', state: 'running' });
  assert.equal(anon.take('error').code, 'docent');
  assert.ok(!anon.ws.closedWith, 'the socket stays; it can still say hello');
  const p = await S.pupil('TeamAAAA01');
  await p.send({ t: 'timer', action: 'start' });
  assert.equal(p.take('error').code, 'docent');
  const T = await S.teacher(c.key);
  assert.equal(T.take('snapshot').cls.state, 'lobby', 'nothing changed');
  assert.equal(S.stats.teacherRefused, 1);
  assert.equal(S.stored().meta.refused, 0, 'counted on a pupil connection only after a meta write');
});

both('S8: a new team is written at once; then at most one team row per CHECKPOINT_MS; acks only for what a row holds', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const p = await S.pupil('TeamAAAA01');
  await T.send({ t: 'state', state: 'running' });
  assert.equal(p.take('welcome').n, 1);
  assert.equal(S.stored().teams.length, 1, 'joined: written');
  await S.advance(CHECKPOINT_MS);
  await p.send(frame(1, [answer('vast')]));
  assert.ok(p.all('ack').some((m) => covers(m, 1)), 'a minute since the last row: written and acked at once');
  p.msgs.length = 0;
  const rows = S.stats.teamRows;
  await S.advance(5000);
  await p.send(frame(2, [answer('totaalvast')]));
  assert.equal(p.all('ack').length, 0, 'not durable yet: no ack');
  assert.equal(S.stats.teamRows, rows, 'no row');
  assert.equal(T.all('team').at(-1).team.answers.n, 2, 'the teacher sees it at once (S4)');
  await S.advance(5000);
  await p.send(frame(2, [answer('totaalvast')])); // resent: still no row, no ack, not counted twice
  assert.equal(p.all('ack').length, 0);
  await S.advance(CHECKPOINT_MS);
  await p.send(frame(2, [answer('totaalvast')])); // the client's resend after RESEND_MS brings the checkpoint
  assert.ok(p.msgs.some((m) => m.t === 'ack' && covers(m, 2)));
  assert.equal(S.stats.teamRows, rows + 1);
  assert.equal(S.stored().teams[0].team.answers.n, 2, 'counted once');
});

both('S8: the end writes every team and acks everything; a closing socket writes its team', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const a = await S.pupil('TeamAAAA01'), b = await S.pupil('TeamBBBB02');
  await T.send({ t: 'state', state: 'running' });
  await S.advance(CHECKPOINT_MS);
  await a.send(frame(1, [answer('vast')])); await b.send(frame(1, [answer('vast')]));
  await S.advance(1000);
  await a.send(frame(2, [answer('totaalvast')])); await b.send(frame(2, [answer('totaalvast')]));
  assert.ok(!a.msgs.some((m) => m.t === 'ack' && covers(m, 2)));
  await S.run((r) => r.closed(b.ws)); b.ws.closedWith = { code: 1006 };
  assert.equal(S.stored().teams.find((d) => d.team.team === 'TeamBBBB02').team.answers.n, 2, 'b written on close');
  await T.send({ t: 'state', state: 'ended' });
  assert.ok(a.msgs.some((m) => m.t === 'ack' && covers(m, 2)), 'a acked at the end');
  assert.equal(S.stored().teams.find((d) => d.team.team === 'TeamAAAA01').team.answers.n, 2);
});

both('alarm: hard stop 30 s after the timer reaches 0 (DO8), wipe 10 minutes after the end (DM2): nothing left, gone', async (h) => {
  const S = setup(h);
  const c = await S.create({ minutes: 5 });
  const T = await S.teacher(c.key);
  const p = await S.pupil('TeamAAAA01');
  await T.send({ t: 'state', state: 'running' });
  await T.send({ t: 'timer', action: 'start' });
  const endsAt = S.clock.t + 5 * 60000;
  assert.equal(S.host.ctx.alarm, endsAt + P.STOP_GRACE_MS, 'the alarm moved to the hard stop');
  await S.advance(5 * 60000 + P.STOP_GRACE_MS - 1);
  assert.equal(S.stored().meta.cls.state, 'running');
  await S.advance(1);
  assert.equal(p.take('state').state, 'running');
  assert.equal(p.take('state').state, 'ended', 'stopped by the alarm');
  assert.equal(S.stored().meta.cls.state, 'ended');
  assert.equal(S.host.ctx.alarm, S.clock.t + P.ENDED_TTL_MS, 'next: the wipe');
  await S.advance(P.ENDED_TTL_MS);
  assert.equal(p.take('error').code, 'gone');
  assert.ok(p.ws.closedWith && T.ws.closedWith);
  assert.equal(S.stored(), null);
  assert.deepEqual(Object.keys(S.host.ctx.storage.sql.dump()), [], 'zero tables, zero rows');
  assert.equal(S.host.ctx.alarm, null);
  const again = await S.sock();
  assert.equal(again.err, 'no-class');
});

both('pause moves no deadline; an early alarm sets itself again; 12 hours is the safety net', async (h) => {
  const S = setup(h);
  const c = await S.create({ minutes: 5 });
  const T = await S.teacher(c.key);
  await T.send({ t: 'state', state: 'running' });
  await T.send({ t: 'timer', action: 'start' });
  await T.send({ t: 'timer', action: 'pause' });
  const created = S.stored().meta.cls.createdAt;
  assert.equal(S.host.ctx.alarm, created + P.HARD_TTL_MS, 'paused: only the 12 hour net');
  await S.host.fireAlarm(); // too early
  assert.equal(S.host.ctx.alarm, created + P.HARD_TTL_MS);
  assert.equal(S.stored().meta.cls.state, 'running');
  await S.advance(P.HARD_TTL_MS);
  assert.equal(S.stored(), null, 'wiped after 12 hours');
});

both('"Nu wissen" by the teacher: everyone gets gone, storage empty (DM2)', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const p = await S.pupil('TeamAAAA01');
  await T.send({ t: 'wipe' });
  assert.equal(p.take('error').code, 'gone');
  assert.equal(T.take('error').code, 'gone');
  assert.equal(S.stored(), null);
  assert.deepEqual(Object.keys(S.host.ctx.storage.sql.dump()), []);
});

both('recovery: a new key, the old teacher socket closed (taken); 5 wrong codes close it for 10 minutes (DO16)', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  let wrong; do wrong = P.newRecoveryCode(); while (wrong === c.recovery);
  for (let i = 1; i <= 4; i++) assert.deepEqual(await S.run((r) => r.recover(wrong)), { error: 'herstel', left: 5 - i, until: undefined });
  const locked = await S.run((r) => r.recover(wrong));
  assert.equal(locked.error, 'dicht');
  assert.equal(locked.until, S.clock.t + P.RECOVERY_LOCK_MS);
  assert.equal((await S.run((r) => r.recover(c.recovery))).error, 'dicht', 'also the right code while closed');
  await S.advance(P.RECOVERY_LOCK_MS);
  const ok = await S.run((r) => r.recover(c.recovery));
  assert.match(ok.key, P.KEY_RE);
  assert.equal(T.take('error').code, 'taken');
  assert.ok(T.ws.closedWith);
  const T2 = await S.teacher(ok.key);
  assert.ok(T2.take('snapshot'));
  const old = await S.sock({ t: 'sleutel', key: c.key });
  assert.equal(old.take('error').code, 'key');
});

both('VE2 and VE3: locked after the start, admit one or all; 20 teams, raised to 30 by the teacher', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const ids = Array.from({ length: 21 }, (_, i) => 'Team' + String(i).padStart(6, '0'));
  for (let i = 0; i < 20; i++) assert.ok((await S.pupil(ids[i])).take('welcome'));
  assert.equal((await S.pupil(ids[20])).take('error').code, 'full', 'the 21st team');
  await T.send({ t: 'teams', max: 31 });
  assert.equal(T.all('teams').length, 0, 'above 30: refused');
  await T.send({ t: 'teams', max: 30 });
  assert.equal(T.take('teams').max, 30);
  await T.send({ t: 'state', state: 'running' });
  const late = await S.pupil(ids[20]);
  assert.ok(late.take('wait'), 'locked: waits');
  assert.deepEqual(T.all('waiting').at(-1).teams, [ids[20]]);
  const late2 = await S.pupil('TeamLATE02');
  assert.ok(late2.take('wait'));
  await T.send({ t: 'admit', all: true });
  assert.equal(late.take('welcome').n, 21);
  assert.equal(late2.take('welcome').n, 22);
  await T.send({ t: 'lock', on: false });
  assert.equal(T.take('lock').locked, false);
  assert.ok((await S.pupil('TeamOPEN03')).take('welcome'), 'unlocked again: joins at once');
});

both('VE3: a flood from one socket is refused and closed; the class plays on', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const p = await S.pupil('TeamAAAA01'), q = await S.pupil('TeamBBBB02');
  for (let i = 0; i < RATE.burst + RATE.closeAfter + 5; i++) await p.send({ t: 'name', i: 3 });
  assert.ok(p.all('error').some((m) => m.code === 'rate'));
  assert.equal(p.ws.closedWith.code, 4008);
  await S.advance(1000);
  await T.send({ t: 'state', state: 'running' });
  assert.equal(q.take('state').state, 'running');
});

both('fallback: a team joins, plays and gets acks over short requests; the teacher with the key; refusals', async (h) => {
  const S = setup(h, { checkpointMs: 0 });
  const c = await S.create();
  const F = (frames, kind) => S.run((r) => r.fallback(kind || 'zend', { team: 'TeamHTTP01' }, frames)).then((x) => Object.assign({ status: x.status }, JSON.parse(x.body)));
  let r = await F([{ t: 'hello', team: 'TeamHTTP01', v: 1 }]);
  assert.ok(r.msgs.some((m) => m.t === 'welcome'));
  r = await F([frame(1, [answer('vast')])]);
  assert.ok(r.msgs.some((m) => m.t === 'ack' && covers(m, 1)));
  r = await F([], 'stand');
  assert.deepEqual(r.msgs.map((m) => m.t), ['state', 'timer', 'lesson', 'vorm', 'doel', 'ack']);
  const D = await S.run((x) => x.fallback('stand', { key: c.key }, []));
  const snap = JSON.parse(D.body).msgs[0];
  assert.equal(snap.t, 'snapshot');
  assert.equal(snap.teams[0].online, true, 'online for a while after its last request');
  S.clock.t += P.HTTP_ONLINE_MS + 1;
  assert.equal(JSON.parse((await S.run((x) => x.fallback('stand', { key: c.key }, []))).body).msgs[0].teams[0].online, false);
  assert.equal(JSON.parse((await S.run((x) => x.fallback('stand', { key: 'z'.repeat(43) }, []))).body).error, 'key');
  assert.equal((await F([{ t: 'wipe' }])).msgs[0].code, 'docent');
  assert.ok(S.stored(), 'a team cannot wipe the class');
});

test('attachment size stays under 2048 bytes for a team that answered every question of the longest lesson', async () => {
  const S = setup(false);
  const c = await S.create();
  const T = await S.teacher(c.key);
  await T.send({ t: 'state', state: 'running' });
  const p = await S.pupil('TeamAAAA01');
  await S.advance(1000);
  let seq = 0;
  for (const room of CAT.rooms(LESSON)) for (let q = 0; q < 12; q++) { await p.send(frame(++seq, [ev('answer', { room, q: 'vraag' + q, first: q % 2 === 0, hint: q % 3 === 0, tries: 2 }, CODE)])); await S.advance(1100); }
  const att = JSON.stringify(p.ws.deserializeAttachment());
  assert.ok(att.length < 2048, att.length + ' bytes');
});

both('fallback: a hello is written at once (the client only resends events frames); events wait in memory until due', async (h) => {
  const S = setup(h);
  const c = await S.run((r) => r.createClass({ code: CODE, lesson: 'maandbudget', minutes: 20, mode: 'wedstrijd' }));
  const F = (frames) => S.run((r) => r.fallback('zend', { team: 'TeamHTTP01' }, frames)).then((x) => JSON.parse(x.body));
  await F([{ t: 'hello', team: 'TeamHTTP01', v: 1 }]);
  assert.equal(S.stored().teams[0].team.name, 0, 'stored at once, with the first name of the list');
  const old = await F([{ t: 'name', i: 25 }]); // LE2: a name switch frame no longer exists; it changes nothing
  assert.ok(!old.msgs.some((m) => m.t === 'name'));
  assert.equal(S.stored().teams[0].team.name, 0);
  const T = await S.teacher(c.key);
  await T.send({ t: 'state', state: 'running' });
  await S.advance(CHECKPOINT_MS);
  const ans = (q) => ev('answer', { room: 'erin-eruit', q, first: true, tries: 1 }, CODE, 'maandbudget');
  await F([frame(1, [ans('vast')])]); // due: written
  const rows = S.stats.teamRows;
  await S.advance(5000);
  const r = await F([frame(2, [ans('totaalvast')])]);
  assert.equal(S.stats.teamRows, rows, 'not due: memory only');
  assert.ok(!r.msgs.some((m) => m.t === 'ack' && covers(m, 2)), 'so no ack for it yet');
  await S.advance(5000);
  const again = await F([frame(2, [ans('totaalvast')]), frame(3, [ans('over')])]); // the client resends what is unacked
  assert.equal(T.all('team').at(-1).team.answers.n, 3, 'counted once, also after a wake-up');
  assert.ok(!again.msgs.some((m) => m.t === 'error'));
});

// ---------- review of F1: security, durability ----------
both('fallback: wrong keys from a pupil cannot use up the teacher bucket; a pupil cannot send teacher frames over /zend either', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const bad = () => S.run((x) => x.fallback('stand', { key: 'q'.repeat(43) }, [])).then((x) => ({ status: x.status, ...JSON.parse(x.body) }));
  let refused = 0;
  for (let i = 0; i < 40; i++) { const r = await bad(); if (r.status === 429) refused++; }
  if (!h) assert.ok(refused > 0, 'the wrong keys are limited themselves (the buckets are memory only: a rebuilt object starts fresh)');
  const ok = await S.run((x) => x.fallback('stand', { key: c.key }, []));
  assert.equal(ok.status, 200, 'the real teacher is not limited by them');
  assert.equal(JSON.parse(ok.body).msgs[0].t, 'snapshot');
  for (const f of [{ t: 'timer', action: 'start' }, { t: 'state', state: 'running' }, { t: 'lock', on: true }, { t: 'admit', all: true }, { t: 'teams', max: 30 }, { t: 'lesson', slug: LESSON }, { t: 'wipe' }]) {
    const r = await S.run((x) => x.fallback('zend', { team: 'TeamHTTP01' }, [{ t: 'hello', team: 'TeamHTTP01', v: 1 }, f])).then((x) => JSON.parse(x.body));
    assert.ok(r.msgs.some((m) => m.t === 'error' && m.code === 'docent'), f.t);
  }
  assert.equal(S.stored().meta.cls.state, 'lobby');
  assert.ok(S.stored(), 'still there');
});

both('takeover: a teacher socket that had the old key but had not said hello yet is closed and cannot act after the takeover (DO16)', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const old = await S.sock({ t: 'sleutel', key: c.key }); // key accepted, no hello yet
  const r = await S.run((x) => x.recover(c.recovery));
  assert.ok(r.key && r.key !== c.key);
  await old.send({ t: 'hello', v: 1 });
  await old.send({ t: 'state', state: 'running' });
  assert.equal(old.take('error').code, 'taken');
  assert.ok(old.ws.closedWith, 'closed');
  assert.equal(old.take('snapshot'), undefined);
  assert.equal(S.stored().meta.cls.state, 'lobby');
  const fresh = await S.teacher(r.key);
  assert.equal(fresh.take('snapshot').cls.state, 'lobby');
  const viaFallback = await S.run((x) => x.fallback('stand', { key: c.key }, []));
  assert.equal(JSON.parse(viaFallback.body).error, 'key');
});

both('durability: events held only in a socket attachment reach a row when that socket closes or errors, and are never acked before', async (h) => {
  const S = setup(h);
  const c = await S.create();
  const T = await S.teacher(c.key);
  const p = await S.pupil('TeamAAAA01');
  await T.send({ t: 'state', state: 'running' });
  await p.send(frame(1, [answer('vast')]));
  await S.advance(10_000);
  await p.send(frame(2, [answer('rekening')]));
  assert.ok(!p.all('ack').some((m) => covers(m, 2)), 'seq 2 is not in a row yet: no ack');
  assert.ok(!JSON.stringify(S.stored().teams).includes('rekening'), 'not in the row yet');
  await S.run((r) => r.closed(p.ws));
  const row = S.stored().teams.find((t) => t.team.team === 'TeamAAAA01');
  assert.ok(JSON.stringify(row).includes('rekening'), 'written when the socket closed');
  assert.ok(covers(row.seqs, 2) || row.seqs.h >= 2);
});
