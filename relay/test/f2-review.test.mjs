/* F2 review (independent): the same points on relay, pupil app and board for odd engine events; the class goal for pupils counts
   only rooms of the lesson; pupils never receive another team's score or name; the score and place rules of PLAN v3 SP1 by hand. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import S from '../../live/core/score.js';
import B from '../../live/core/board.js';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex } from '../src/shared.js';
import { prng } from '../../live/sim/sim.mjs';
import { ev } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const SLUG = 'maandbudget';
const L = catalog.lessons.find((l) => l.slug === SLUG);
const rx = (core, conn, msg) => core.receive(conn, JSON.stringify(msg));
const tid = (i) => 'Team' + String(i).padStart(6, '0');
function setup() {
  const clock = { t: 1_800_000_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const teacher = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, teacher, { t: 'hello' });
  return { core, w, teacher };
}
function join(core, code, team) {
  const r = core.connect(code, { role: 'pupil', team });
  const outs = rx(core, r.conn, { t: 'hello', team });
  return { conn: r.conn, outs };
}

test('SP1 by hand: 30, 15, 15, 0, 0 for first / hint / one wrong / hint + wrong / two wrong; right false is 0; tries 3 is 0', () => {
  const pts = (d) => S.questionPoints(d);
  assert.equal(pts({ first: true, tries: 1 }), 30);
  assert.equal(pts({ first: true, tries: 1, hint: true }), 15);
  assert.equal(pts({ first: false, tries: 2 }), 15);
  assert.equal(pts({ first: false, tries: 2, hint: true }), 0);
  assert.equal(pts({ first: false, tries: 3 }), 0);
  assert.equal(pts({ first: false, tries: 2, right: false }), 0);
  assert.equal(pts({ first: false, tries: 20, hint: true }), 0);
});

test('odd engine events: the pupil app (raw event) and the relay (cleaned event) give the same points', () => {
  const { w } = setup();
  const odd = [25, 2.5, 0, -1, '3', null, undefined, NaN, 1e9, 3, 20];
  const rights = [undefined, 'nee', 1, true, false];
  const hints = [undefined, 'ja', true, false];
  const room = L.rooms[0].id;
  let i = 0;
  for (const tries of odd) for (const right of rights) for (const hint of hints) for (const first of [true, false]) {
    const q = 'q' + (i++);
    const data = { room, q, first, tries };
    if (right !== undefined) data.right = right;
    if (hint !== undefined) data.hint = hint;
    const raw = ev('answer', data, w.code, SLUG);
    const clean = P.cleanEvent(raw);
    if (!clean) continue;
    const pupil = S.questionPoints(raw.data), relay = S.questionPoints(clean.data);
    assert.equal(pupil, relay, JSON.stringify(data));
  }
});

test('the class goal for pupils counts only rooms of the lesson, like the board does', () => {
  const { core, w, teacher } = setup();
  const a = join(core, w.code, tid(1)), b = join(core, w.code, tid(2));
  rx(core, teacher, { t: 'state', state: 'running' });
  const outs = rx(core, a.conn, { t: 'events', seq: 1, batch: [ev('room', { room: 'nepkamer' }, w.code, SLUG), ev('room', { room: L.rooms[0].id }, w.code, SLUG)] });
  const doel = outs.filter((o) => o.msg.t === 'doel' && core.conns(o.code, o.to).includes(b.conn)).map((o) => o.msg);
  assert.deepEqual(doel.map((m) => m.open), [1]);
  const snap = rx(core, teacher, { t: 'hello' }).map((o) => o.msg).find((m) => m.t === 'snapshot');
  assert.equal(B.classGoal(snap.teams, L.rooms).open, 1);
});

test('pupils never receive another team\'s score, name or room progress (random class, every message to a pupil connection)', () => {
  const { core, w, teacher } = setup();
  const N = 6, rand = prng(5), pupils = [], seen = new Map();
  const note = (outs) => outs.forEach((o) => core.conns(o.code, o.to).forEach((c) => { if (!seen.has(c)) seen.set(c, []); seen.get(c).push(o.msg); }));
  for (let i = 1; i <= N; i++) { const p = join(core, w.code, tid(i)); pupils.push(Object.assign(p, { team: tid(i), seq: 0 })); note(p.outs); }
  note(rx(core, teacher, { t: 'vorm', vorm: 'race' }));
  note(rx(core, teacher, { t: 'state', state: 'running' }));
  const rooms = L.rooms;
  for (let step = 0; step < 80; step++) {
    const p = pupils[Math.floor(rand() * N)], r = rooms[Math.floor(rand() * rooms.length)];
    const q = r.questions[Math.floor(rand() * r.questions.length)];
    const batch = [ev('answer', { room: r.id, q, first: rand() < 0.5, tries: 1 + Math.floor(rand() * 3), hint: rand() < 0.3, right: rand() < 0.8 }, w.code, SLUG)];
    if (rand() < 0.3) batch.push(ev('room', { room: r.id }, w.code, SLUG));
    note(rx(core, p.conn, { t: 'events', seq: ++p.seq, batch }));
  }
  note(rx(core, teacher, { t: 'state', state: 'ended' }));
  const labels = core.exportClass(w.code).teams.map((T) => [T.team, T.label]);
  for (const p of pupils) {
    const own = labels.find((x) => x[0] === p.team);
    for (const m of seen.get(p.conn) || []) {
      const j = JSON.stringify(m);
      assert.ok(!['team', 'teams', 'snapshot', 'waiting'].includes(m.t), 'a ' + m.t + ' message reached a pupil');
      for (const [id, label] of labels) if (id !== p.team) { assert.ok(!j.includes(id), 'other team id in ' + m.t); assert.ok(!j.includes(label), 'other team name in ' + m.t); }
      assert.ok(!/care|zorg|place|rank/i.test(j), 'ranking field in ' + m.t);
      if (m.t === 'welcome') assert.equal(m.label, own[1]);
    }
  }
});

test('top 3 by hand: 100, 100, 83, 50 gives 1e, 1e, 3e and nobody else; no time involved', () => {
  const R = L.rooms.map((r) => r.id);
  const ALLQ = L.rooms.flatMap((r) => r.questions.map((q) => r.id + '/' + q));
  const qsOf = (pts) => Object.fromEntries(pts.map((p, i) => [ALLQ[i], p]));
  const mk = (n, pts, tm) => ({ team: tid(n), n, label: 'T' + n, online: true, roomsDone: [R[0]], qs: qsOf(pts), finished: false, finishedAt: tm, lastProgressAt: tm });
  const teams = [mk(1, [2, 2, 2], 9), mk(2, [2, 2, 2], 1), mk(3, [2, 2, 2, 1, 1, 2], 5), mk(4, [1, 0, 1], 0)];
  // team 3: 30+30+30+15+15+30 = 150 of 180 = 83
  const t = B.top3(teams, L.rooms);
  assert.deepEqual(t.places.map((g) => [g.place, g.care, g.teams.map((x) => x.n)]), [[1, 100, [1, 2]], [3, 83, [3]]]);
  // the fourth team is not shown (care 33 is place 4)
  assert.ok(!JSON.stringify(t).includes('T4'));
});
