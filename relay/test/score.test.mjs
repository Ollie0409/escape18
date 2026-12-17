/* core/score.js (PLAN v3 SP1): 30 for right at the first try, 15 off per hint or wrong try, never below 0; care score and
   ranking without time; relay-core team state and the pupil-side track() give the same score. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import S from '../../live/core/score.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex } from '../src/shared.js';
import { ev, begin } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan'); // contract(3) uurloon(4) rooster(3) belasting(4)
const e = (type, data) => ev(type, data, 'ABCDE', 'eerste-bijbaan');
const ans = (room, q, first, hint, tries, right) => e('answer', Object.assign({ room, q, first, hint: !!hint, tries: tries || (first ? 1 : 2) }, right === undefined ? {} : { right }));

// Feed the same events to relay-core (one team) and to score.track(); return both states.
function play(events, opts) {
  opts = opts || {};
  const clock = { t: 1_000_000 };
  // Any lesson may run as a wedstrijd here: these tests are about the score, not the catalog flag (live/sim sets that).
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: () => true });
  const c = core.createClass({ lesson: 'eerste-bijbaan', code: 'ABCDEFG', mode: 'wedstrijd' });
  const conn = core.connect(c.code, { role: 'pupil', team: 'TeamAAAA01' }).conn;
  core.receive(conn, JSON.stringify({ t: 'hello', team: 'TeamAAAA01' }));
  begin(core, c);
  let st = S.newState(), seq = 0;
  for (const x of events) {
    clock.t += opts.step || 1000;
    core.receive(conn, JSON.stringify({ t: 'events', seq: ++seq, batch: [x] }));
    st = S.track(st, x, clock.t);
  }
  return { relay: core.exportClass(c.code).teams[0], pupil: st };
}

test('questionPoints: 30 right at first try; a hint or a wrong try costs 15; from the third try 0; never negative', () => {
  const qp = S.questionPoints;
  assert.deepEqual(S.POINTS, { right: 30, cost: 15 });
  assert.equal(qp({ first: true, tries: 1, hint: false, right: true }), 30);
  assert.equal(qp({ first: true, tries: 1, hint: true, right: true }), 15, 'hint at the first try');
  assert.equal(qp({ first: false, tries: 2, hint: false, right: true }), 15, 'one wrong try');
  assert.equal(qp({ first: false, tries: 2, hint: true, right: true }), 0, 'hint plus a wrong try');
  assert.equal(qp({ first: false, tries: 3, hint: false, right: true }), 0, 'third try');
  assert.equal(qp({ first: false, tries: 9, hint: true, right: true }), 0, 'never negative');
  assert.equal(qp({ first: false, tries: 2, hint: false, right: false }), 0, 'shown after two wrong tries');
  // engine without `right` (Je eerste maand): a second try counts as right at the second try
  assert.equal(qp({ first: false, tries: 2, hint: false }), 15);
  assert.equal(qp({ first: true, tries: 1 }), 30);
  assert.equal(qp({ first: false }), 15, 'not first, tries unknown: at least one wrong try');
});

test('points per question, the same on the relay and on the pupil device; checks and ratings never count', () => {
  const { relay, pupil } = play([
    e('start', {}),
    e('check', { phase: 'start', score: 4, max: 4 }),                    // never counts
    ans('contract', 'proeftijd', true, false, 1, true),                   // 30
    ans('contract', 'telaat', true, true, 1, true),                       // 15 (hint, first try)
    ans('contract', 'afgezegd', false, false, 2, true),                   // 15 (right at the second try)
    ans('uurloon', 'minimum', false, true, 2, true),                      // 0 (hint and a wrong try)
    ans('uurloon', 'klopt', false, false, 2, false),                      // 0 (wrong twice, answer shown)
    e('pupil_feedback', { fun: 5, learned: 5 })                           // never counts
  ]);
  for (const T of [relay, pupil]) {
    const s = S.score(T, L.rooms);
    assert.deepEqual([s.points, s.done, s.n30, s.n15, s.n0, s.care], [60, 5, 1, 2, 2, 40]);
    assert.equal(s.roomsDone, 0);
    assert.equal(s.roomsTotal, 4);
    assert.equal(s.counts, false, 'no room done: not in the top 3 yet');
  }
  assert.deepEqual(relay.qs, { 'contract/proeftijd': 2, 'contract/telaat': 1, 'contract/afgezegd': 1, 'uurloon/minimum': 0, 'uurloon/klopt': 0 }, 'stored in units of 15');
  assert.deepEqual(pupil.qs, relay.qs);
});

test('rooms and finish give no points; only the first answer per question counts (a replay earns nothing)', () => {
  const evs = [e('start', {})];
  for (const r of L.rooms) { for (const q of r.questions) evs.push(ans(r.id, q, true, false, 1, true)); evs.push(e('room', { room: r.id })); }
  evs.push(e('lock', { opened: true }), e('check', { phase: 'end', score: 4, max: 4 }), e('end', { sec: 1500 }));
  for (const r of L.rooms) { for (const q of r.questions) evs.push(ans(r.id, q, false, true, 3, false)); evs.push(e('room', { room: r.id })); }
  evs.push(e('end', { sec: 1600 }));
  const { relay, pupil } = play(evs);
  for (const T of [relay, pupil]) {
    const s = S.score(T, L.rooms);
    assert.equal(s.points, 14 * 30, 'no room or finish points');
    assert.equal(s.care, 100);
    assert.equal(s.roomsDone, 4);
    assert.equal(s.finished, true);
  }
  assert.equal(relay.answers.n, 28, 'the teacher counters still see every answer');
  assert.equal(relay.finishedAt, undefined, 'no finish time kept (no time tiebreak)');
  assert.equal(relay.lastProgressAt, undefined);
});

test('only rooms and questions of the lesson count (forged ids score nothing)', () => {
  const { relay, pupil } = play([
    ans('contract', 'verzonnen', true),
    ans('nepkamer', 'x', true),
    e('room', { room: 'nepkamer' }),
    ans('rooster', 'pauze', true),
    e('room', { room: 'rooster' })
  ]);
  for (const T of [relay, pupil]) assert.deepEqual([S.score(T, L.rooms).points, S.score(T, L.rooms).roomsDone], [30, 1]);
  assert.equal(relay.qs['nepkamer/x'], undefined, 'relay does not even remember questions outside the lesson rooms');
  assert.equal(S.score(relay, null).points, 30 * 2, 'without a lesson filter: everything the state holds');
  assert.equal(S.score(relay, L.rooms.map((r) => r.id)).points, 30 * 2, 'room ids only: questions unchecked');
});

test('care score: an average per completed question, so pace gives no advantage; an empty state has none', () => {
  // equally careful, one played twice as many questions: same care score
  const slow = S.score({ qs: { 'contract/proeftijd': 30, 'contract/telaat': 15 }, roomsDone: ['contract'] }, L.rooms);
  const fast = S.score({ qs: { 'contract/proeftijd': 30, 'contract/telaat': 15, 'uurloon/minimum': 30, 'uurloon/klopt': 15 }, roomsDone: ['contract', 'uurloon'] }, L.rooms);
  assert.equal(slow.care, 75); assert.equal(fast.care, 75);
  assert.ok(fast.points > slow.points, 'the total differs, the care score does not');
  assert.equal(S.score({}, L.rooms).care, null);
  assert.equal(S.score(null).points, 0);
  assert.equal(S.care(20, 3), 22, 'rounded to a whole percent');
  // stored in units of 15 (one character per question for the 2 KB socket attachment); plain points read the same
  assert.equal(S.score({ qs: { 'contract/proeftijd': 2, 'contract/telaat': 1 } }, L.rooms).points, 45);
  assert.equal(S.score({ qs: { 'contract/proeftijd': 30, 'contract/telaat': 15 } }, L.rooms).points, 45);
  assert.deepEqual([30, 15, 0].map(S.toUnits), [2, 1, 0]);
});

test('rank: care score only, from the first room on; equal care scores share a place (two teams 1e); no time tiebreak', () => {
  const T = (n, qs, rooms, o) => Object.assign({ team: 'T' + n, n, label: 'L' + n, name: null, qs, roomsDone: rooms || ['contract'] }, o || {});
  const teams = [
    T(1, { 'contract/proeftijd': 30, 'contract/telaat': 30 }),                                   // 100
    T(2, { 'contract/proeftijd': 30, 'contract/telaat': 30, 'contract/afgezegd': 30 }, ['contract'], { finished: true }), // 100, more done: same place
    T(3, { 'contract/proeftijd': 30, 'contract/telaat': 15 }),                                   // 75
    T(4, { 'contract/proeftijd': 30 }, []),                                                      // no room: does not count
    T(5, { 'contract/proeftijd': 0, 'contract/telaat': 15 }),                                    // 25
    T(6, {}, ['contract'])                                                                       // a room but no question: does not count
  ];
  const r = S.rank(teams, L.rooms);
  assert.deepEqual(r.map((x) => [x.team, x.place, x.care]), [['T1', 1, 100], ['T2', 1, 100], ['T3', 3, 75], ['T5', 4, 25]]);
  assert.equal(r[0].online, true);
  assert.deepEqual(S.rank([], L.rooms), []);
  assert.ok(S.compare({ care: 50 }, { care: null }) < 0, 'no care score ranks last');
});

test('a guessing team and a careful team: the careful one has the higher care score with fewer questions done', () => {
  const careful = { qs: { 'contract/proeftijd': 30, 'contract/telaat': 30, 'contract/afgezegd': 15 }, roomsDone: ['contract'] };
  const guess = { qs: {}, roomsDone: L.rooms.map((r) => r.id) };
  L.rooms.forEach((r, i) => r.questions.forEach((q, k) => { guess.qs[r.id + '/' + q] = (i + k) % 4 === 0 ? 30 : (i + k) % 4 === 1 ? 15 : 0; }));
  assert.ok(S.score(careful, L.rooms).care > S.score(guess, L.rooms).care);
  assert.ok(S.score(guess, L.rooms).points > S.score(careful, L.rooms).points, 'the guesser has more points in total, which is why the place uses the care score');
});

test('score.js loads in a browser-like global (UMD) as E18P_Score', () => {
  const src = fs.readFileSync(new URL('../../live/core/score.js', import.meta.url), 'utf8');
  const g = {};
  new Function('self', 'module', src)(g, undefined);
  assert.equal(typeof g.E18P_Score.rank, 'function');
});
