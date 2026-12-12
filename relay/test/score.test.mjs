/* core/score.js: points, tiebreaks and ranking; relay-core team state and the pupil-side track() give the same score. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import S from '../../live/core/score.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex } from '../src/shared.js';
import { ev } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan'); // contract(3) uurloon(4) rooster(3) belasting(4)
const e = (type, data) => ev(type, data, 'ABCDE', 'eerste-bijbaan');
const ans = (room, q, first, hint, tries) => e('answer', { room, q, first, hint: !!hint, tries: tries || (first ? 1 : 2) });

// Feed the same events to relay-core (one team) and to score.track(); return both states.
function play(events, opts) {
  opts = opts || {};
  const clock = { t: 1_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const c = core.createClass({ lesson: 'eerste-bijbaan', code: 'ABCDEFG', mode: 'wedstrijd' });
  const conn = core.connect(c.code, { role: 'pupil', team: 'TeamAAAA01' }).conn;
  core.receive(conn, JSON.stringify({ t: 'hello', team: 'TeamAAAA01' }));
  let st = S.newState(), seq = 0;
  for (const x of events) {
    clock.t += opts.step || 1000;
    core.receive(conn, JSON.stringify({ t: 'events', seq: ++seq, batch: [x] }));
    st = S.track(st, x, clock.t);
  }
  return { relay: core.exportClass(c.code).teams[0], pupil: st };
}

test('points: 30 right at first try, 15 right at first try with a hint, 0 otherwise; wrong tries cost nothing', () => {
  assert.deepEqual(S.POINTS, { first: 30, firstHint: 15, room: 50, finish: 100 });
  const { relay, pupil } = play([
    e('start', {}),
    e('check', { phase: 'start', score: 4, max: 4 }),                    // never counts
    ans('contract', 'proeftijd', true),                                   // 30
    ans('contract', 'telaat', true, true),                                // 15 (hint, first try)
    ans('contract', 'afgezegd', false, false, 2),                         // 0 (right at the second try)
    ans('uurloon', 'minimum', false, true, 2),                            // 0 (hint, not first)
    ans('uurloon', 'klopt', false, false, 2),                             // 0 (wrong twice: guessing does not pay, nor cost)
    e('pupil_feedback', { fun: 5, learned: 5 })                           // never counts
  ]);
  for (const T of [relay, pupil]) {
    const s = S.score(T, L.rooms);
    assert.equal(s.questionPoints, 45);
    assert.equal(s.firstRight, 1);
    assert.equal(s.firstHint, 1);
    assert.equal(s.points, 45);
    assert.equal(s.roomsDone, 0);
    assert.equal(s.roomsTotal, 4);
    assert.equal(s.finished, false);
  }
});

test('rooms 50 each, finish bonus 100, only the first answer per question counts (a replay earns nothing)', () => {
  const evs = [e('start', {})];
  for (const r of L.rooms) { for (const q of r.questions) evs.push(ans(r.id, q, true)); evs.push(e('room', { room: r.id, sec: 60 })); }
  evs.push(e('lock', { opened: true }), e('check', { phase: 'end', score: 4, max: 4 }), e('end', { sec: 1500 }));
  // replay the whole lesson: same questions again, rooms again, end again
  for (const r of L.rooms) { for (const q of r.questions) evs.push(ans(r.id, q, true)); evs.push(e('room', { room: r.id })); }
  evs.push(e('end', { sec: 1600 }));
  const { relay, pupil } = play(evs);
  const max = 14 * 30 + 4 * 50 + 100;
  for (const T of [relay, pupil]) {
    const s = S.score(T, L.rooms);
    assert.equal(s.points, max);
    assert.equal(s.roomPoints, 200);
    assert.equal(s.finishBonus, 100);
    assert.equal(s.finished, true);
  }
  assert.equal(relay.answers.n, 28, 'the teacher counters still see every answer');
  assert.equal(S.score(relay, L.rooms).finishedAt, S.score(pupil, L.rooms).finishedAt, 'finish time of the first end');
});

test('only rooms and questions of the lesson count (forged ids score nothing)', () => {
  const { relay, pupil } = play([
    ans('contract', 'verzonnen', true),
    ans('nepkamer', 'x', true),
    e('room', { room: 'nepkamer' }),
    ans('rooster', 'pauze', true),
    e('room', { room: 'rooster' })
  ]);
  for (const T of [relay, pupil]) assert.equal(S.score(T, L.rooms).points, 30 + 50);
  assert.equal(relay.qs['nepkamer/x'], undefined, 'relay does not even remember questions outside the lesson rooms');
  assert.equal(S.score(relay, null).points, 30 * 2 + 50 * 2, 'without a lesson filter: everything the state holds');
  assert.equal(S.score(relay, L.rooms.map((r) => r.id)).points, 30 * 2 + 50, 'room ids only: questions unchecked');
});

test('backward compatible: a team state without qs scores from the per room counters', () => {
  const T = { roomsDone: ['contract'], finished: false, perRoom: { contract: { n: 3, firstRight: 2, firstHint: 1, hints: 1 }, nep: { n: 1, firstRight: 1 } } };
  assert.equal(S.score(T, L.rooms).points, 30 + 15 + 50);
  assert.equal(S.score({}, L.rooms).points, 0);
  assert.equal(S.score(null).points, 0);
});

test('rank: points, then rooms, then earlier finish, then earlier last progress; full ties share a place', () => {
  const base = { qs: {}, roomsDone: [], finished: false, finishedAt: null, lastProgressAt: null };
  const T = (n, o) => Object.assign({ team: 'T' + n, n, label: 'L' + n, colour: 'Oranje', name: null }, JSON.parse(JSON.stringify(base)), o);
  const teams = [
    T(1, { qs: { 'contract/proeftijd': 2 }, lastProgressAt: 50 }),                                    // 30
    T(2, { qs: { 'contract/proeftijd': 1, 'contract/telaat': 1 }, lastProgressAt: 10 }),            // 30, same points, earlier progress
    T(3, { roomsDone: ['contract'], lastProgressAt: 99 }),                                           // 50
    T(4, { qs: { 'contract/proeftijd': 2, 'contract/telaat': 2, 'contract/afgezegd': 2, 'uurloon/minimum': 2 }, roomsDone: ['contract'], finished: true, finishedAt: 500, lastProgressAt: 500 }), // 270
    T(5, { qs: { 'contract/proeftijd': 2, 'contract/telaat': 2, 'contract/afgezegd': 2, 'uurloon/minimum': 2 }, roomsDone: ['contract'], finished: true, finishedAt: 400, lastProgressAt: 400 }), // 270, earlier
    T(6, { qs: { 'contract/proeftijd': 2, 'contract/telaat': 2, 'contract/afgezegd': 2, 'uurloon/minimum': 2, 'uurloon/klopt': 2, 'uurloon/eerst': 2, 'uurloon/melden': 2, 'rooster/dienst': 2 }, roomsDone: [], lastProgressAt: 1 }), // 240
    T(7, { qs: { 'rooster/dienst': 0 } }),                                                            // 0
    T(8, {}),                                                                                         // 0, ties with 7
    T(9, { qs: { 'contract/proeftijd': 2, 'contract/telaat': 2 }, roomsDone: [], lastProgressAt: 5 }),                                     // 60, 0 rooms
    T(10, { qs: { 'contract/proeftijd': 0 }, roomsDone: ['contract'], lastProgressAt: 7 })                                                 // 50, 1 room
  ];
  const r = S.rank(teams, L.rooms);
  assert.deepEqual(r.map((x) => x.team), ['T5', 'T4', 'T6', 'T9', 'T10', 'T3', 'T2', 'T1', 'T7', 'T8']);
  assert.deepEqual(r.map((x) => x.place), [1, 2, 3, 4, 5, 6, 7, 8, 9, 9]);
  assert.deepEqual(r.map((x) => x.points), [270, 270, 240, 60, 50, 50, 30, 30, 0, 0]);
  assert.equal(r[0].label, 'L5');
  assert.equal(r[0].online, true);
  // points come before rooms: 60 points without a room beat 50 points with one
  const fin = S.rank([T(1, { roomsDone: ['contract'] }), T(2, { qs: { 'contract/proeftijd': 2, 'contract/telaat': 1, 'contract/afgezegd': 1 }, lastProgressAt: 1 })], L.rooms);
  assert.deepEqual(fin.map((x) => [x.team, x.points]), [['T2', 60], ['T1', 50]]);
  // finished before unfinished at equal points and rooms (cannot happen with these point values, the rule still holds)
  const a = { points: 300, roomsDone: 2, finished: true, finishedAt: 900, lastProgressAt: 900 };
  const b = { points: 300, roomsDone: 2, finished: false, finishedAt: null, lastProgressAt: 1 };
  assert.ok(S.compare(a, b) < 0);
  assert.ok(S.compare(Object.assign({}, b, { lastProgressAt: null }), b) > 0, 'no progress time ranks last');
  assert.deepEqual(S.rank([], L.rooms), []);
});

test('relay-core keeps finishedAt and lastProgressAt in relay time; checks and feedback do not move them', () => {
  const { relay } = play([ans('contract', 'proeftijd', true), e('check', { phase: 'start', score: 1, max: 4 }), e('room', { room: 'contract' }), ans('uurloon', 'minimum', false), e('pupil_feedback', { fun: 3, learned: 3 })], { step: 1000 });
  assert.equal(relay.lastProgressAt, 1_000_000 + 3000, 'last progress = the room, not the wrong answer or feedback');
  assert.equal(relay.finishedAt, null);
  assert.deepEqual(relay.qs, { 'contract/proeftijd': 2, 'uurloon/minimum': 0 });
});

test('score.js loads in a browser-like global (UMD) as E18P_Score', () => {
  const src = fs.readFileSync(new URL('../../live/core/score.js', import.meta.url), 'utf8');
  const g = {};
  new Function('self', 'module', src)(g, undefined);
  assert.equal(typeof g.E18P_Score.rank, 'function');
});
