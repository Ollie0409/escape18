/* core/board.js: the wedstrijd board model (race, top 3, hidden ranking, podium) on top of core/score.js. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import B from '../../live/core/board.js';
import S from '../../live/core/score.js';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
const R = L.rooms.map((r) => r.id);
const q = (ri, qi) => R[ri] + '/' + L.rooms[ri].questions[qi];

function team(n, label, o) {
  return Object.assign({ team: 'Team' + String(n).padStart(6, '0'), n, label, online: true, room: R[0], roomsDone: [], qs: {}, finished: false, finishedAt: null, lastProgressAt: null }, o || {});
}
const teams = [
  team(1, 'De Tegoedtijgers', { roomsDone: [R[0]], room: R[1], qs: { [q(0, 0)]: 2, [q(0, 1)]: 2 }, lastProgressAt: 50 }), // 60 + 50 = 110
  team(2, 'De Budgetbevers', { roomsDone: [R[0], R[1]], room: R[2], qs: { [q(0, 0)]: 1 }, lastProgressAt: 40 }),            // 15 + 100 = 115
  team(3, 'De Saldospechten'),                                                                                                // 0
  team(4, 'De Huurhazen', { roomsDone: R.slice(), room: null, finished: true, finishedAt: 90, lastProgressAt: 90 })          // 200 + 100 = 300
];

test('top3 (default): race by name with points, top 3 only teams with points, podium = first 3 of the ranking', () => {
  const m = B.model(teams, L.rooms);
  assert.equal(m.view, 'top3');
  assert.equal(m.total, 4);
  assert.deepEqual(m.rows.map((r) => r.label), ['De Budgetbevers', 'De Huurhazen', 'De Saldospechten', 'De Tegoedtijgers']);
  assert.deepEqual(m.rows.map((r) => r.points), [115, 300, 0, 110]);
  assert.ok(m.rows.every((r) => r.place === null), 'no places in the race by name');
  assert.deepEqual(m.top.map((t) => [t.place, t.label, t.points]), [[1, 'De Huurhazen', 300], [2, 'De Budgetbevers', 115], [3, 'De Tegoedtijgers', 110]]);
  assert.deepEqual(m.podium.map((t) => t.label), ['De Huurhazen', 'De Budgetbevers', 'De Tegoedtijgers']);
  assert.deepEqual(m.all.map((t) => t.place), [1, 2, 3, 4]);
  // segments: done, current room, empty; a finished team has every room done and no current one
  const bev = m.rows[0];
  assert.deepEqual(bev.segs, ['done', 'done', 'cur', '']);
  assert.deepEqual(m.rows[1].segs, ['done', 'done', 'done', 'done']);
  assert.equal(m.rows[1].finished, true);
  // same numbers as core/score.js
  for (const T of teams) assert.equal(m.rows.find((r) => r.team === T.team).points, S.score(T, L.rooms).points);
});

test('alle: race in ranking order with places; uit: no points, no places, no top 3, end list by name', () => {
  const a = B.model(teams, L.rooms, { view: 'alle' });
  assert.deepEqual(a.rows.map((r) => [r.place, r.label]), [[1, 'De Huurhazen'], [2, 'De Budgetbevers'], [3, 'De Tegoedtijgers'], [4, 'De Saldospechten']]);
  const u = B.model(teams, L.rooms, { view: 'uit' });
  assert.equal(u.ranked, false);
  assert.deepEqual(u.rows.map((r) => r.label), ['De Budgetbevers', 'De Huurhazen', 'De Saldospechten', 'De Tegoedtijgers']);
  assert.ok(u.rows.every((r) => r.points === null && r.place === null));
  assert.deepEqual(u.top, []);
  assert.deepEqual(u.podium, []);
  assert.deepEqual(u.all.map((r) => [r.label, r.points, r.place]), u.rows.map((r) => [r.label, null, null]));
  assert.deepEqual(u.rows.map((r) => r.roomsDone), [2, 4, 0, 1], 'the race stays');
  assert.equal(B.model(teams, L.rooms, { view: 'iets' }).view, 'top3');
});

test('start of a lesson: nobody has points, so no top 3 yet; ties share a place; layout splits 15 teams in two columns', () => {
  const fresh = Array.from({ length: 15 }, (_, i) => team(i + 1, 'Naam ' + (i + 1)));
  const m = B.model(fresh, L.rooms);
  assert.equal(m.anyPoints, false);
  assert.deepEqual(m.top, []);
  assert.ok(m.all.every((r) => r.place === 1));
  assert.deepEqual(m.rows.slice(0, 3).map((r) => r.label), ['Naam 1', 'Naam 2', 'Naam 3'], 'numeric collation: 2 before 10');
  assert.deepEqual(B.layout(15, 1920), { cols: 2, rows: 8 });
  assert.deepEqual(B.layout(15, 1280), { cols: 2, rows: 8 });
  assert.deepEqual(B.layout(15, 800), { cols: 1, rows: 15 });
  assert.deepEqual(B.layout(6, 1920), { cols: 1, rows: 6 });
  assert.equal(B.ordinal(1), '1e');
  assert.deepEqual(B.model([], L.rooms).rows, []);
});
