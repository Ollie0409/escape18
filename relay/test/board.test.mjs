/* core/board.js (PLAN v3 SP2, BO1, BO2, BO6): class goal, top 3 on care score, "Bord leeg", podium; never a bottom. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import B from '../../live/core/board.js';
import S from '../../live/core/score.js';
import P from '../../live/core/protocol.js';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
const R = L.rooms.map((r) => r.id);
// qs for the first questions of the lesson with these points
const ALLQ = L.rooms.flatMap((r) => r.questions.map((qq) => r.id + '/' + qq));
const qsOf = (pts) => Object.fromEntries(pts.map((p, i) => [ALLQ[i], p]));

function team(n, label, o) {
  return Object.assign({ team: 'Team' + String(n).padStart(6, '0'), n, label, online: true, roomsDone: [], qs: {}, finished: false }, o || {});
}

test('class goal: round(teams x rooms x 0.6), rooms open counted once per team, bar capped at 100 percent', () => {
  const ts = [team(1, 'A', { roomsDone: [R[0], R[1], R[0]] }), team(2, 'B', { roomsDone: [R[0], 'nepkamer'] }), team(3, 'C')];
  const g = B.classGoal(ts, L.rooms);
  assert.equal(g.goal, Math.round(3 * 4 * 0.6));
  assert.equal(g.goal, P.classGoal(3, 4));
  assert.equal(g.open, 3, 'a duplicate room and a room outside the lesson do not count');
  assert.equal(g.reached, false);
  assert.equal(g.pct, Math.round(3 * 100 / 7));
  const full = B.classGoal([team(1, 'A', { roomsDone: R.slice() }), team(2, 'B', { roomsDone: R.slice() })], L.rooms);
  assert.deepEqual([full.open, full.goal, full.pct, full.reached], [8, 5, 100, true]);
  assert.equal(B.classGoal([], L.rooms).goal, 1, 'never a goal of 0');
  // a variant with fewer rooms scales the goal (IF4)
  assert.equal(B.classGoal([team(1, 'A'), team(2, 'B'), team(3, 'C')], R.slice(0, 2)).goal, Math.round(3 * 2 * 0.6));
  // the teacher passes the number of teams on the relay
  assert.equal(B.classGoal(ts, L.rooms, 10).goal, 24);
});

test('klasdoel is the default view: no names, no points, no top 3; the score rule in one sentence (BO5)', () => {
  const ts = [team(1, 'De Tegoedtijgers', { roomsDone: [R[0]], qs: qsOf([30, 30, 30]) })];
  const m = B.model(ts, L.rooms);
  assert.equal(m.view, 'klasdoel');
  assert.equal(m.top, null);
  assert.equal(m.podium, null);
  assert.equal(m.rule, 'Elke kamer helpt de klas naar het doel. Goed in één keer: 30 punten voor jullie team.');
  assert.equal(B.model(ts, L.rooms, { view: 'top3' }).rule, 'Goed in één keer: 30 punten. Een hint of een foute poging kost 15 punten. Jullie plek gaat over hoe zorgvuldig je werkt, niet over hoe snel. Elke kamer helpt de klas naar het doel.');
  assert.equal(B.model(ts, L.rooms, { view: 'iets' }).view, 'klasdoel');
  const leeg = B.model(ts, L.rooms, { view: 'leeg' });
  assert.equal(leeg.top, null);
  assert.equal(leeg.rule, null);
  assert.ok(!JSON.stringify(ts.map((t) => B.model([t], L.rooms))).includes('De Tegoedtijgers'), 'no name in the class goal view');
  for (const v of B.VIEWS) assert.ok(!/snel zijn telt|gelijke stand/i.test(JSON.stringify(B.model(ts, L.rooms, { view: v }))));
});

test('top 3: only after 3 teams completed the first room; ties share a place; at most 6 names, then "en nog n teams"', () => {
  const two = [team(1, 'A', { roomsDone: [R[0]], qs: qsOf([30, 30, 30]) }), team(2, 'B', { roomsDone: [R[0]], qs: qsOf([30, 15, 0]) }),
    team(3, 'C', { qs: qsOf([30]) })]; // C has no room yet: it does not count
  const m0 = B.model(two, L.rooms, { view: 'top3' });
  assert.equal(m0.top.ready, false);
  assert.deepEqual(m0.top.places, []);
  const three = two.concat([team(4, 'D', { roomsDone: [R[0]], qs: qsOf([15, 15, 15]) })]);
  const m = B.model(three, L.rooms, { view: 'top3' });
  assert.equal(m.top.ready, true);
  assert.deepEqual(m.top.places.map((g) => [g.place, g.care, g.teams.map((t) => t.label)]), [[1, 100, ['A']], [2, 50, ['B', 'D']]]);
  // two teams 1e, then the next is 3e
  const tie = [team(1, 'A', { roomsDone: [R[0]], qs: qsOf([30, 30]) }), team(2, 'B', { roomsDone: [R[0]], qs: qsOf([30, 30, 30]) }),
    team(3, 'C', { roomsDone: [R[0]], qs: qsOf([30, 15]) }), team(4, 'D', { roomsDone: [R[0]], qs: qsOf([0, 0]) })];
  const t = B.model(tie, L.rooms, { view: 'top3' }).top;
  assert.deepEqual(t.places.map((g) => [g.place, g.teams.map((x) => x.label)]), [[1, ['A', 'B']], [3, ['C']]]);
  // 9 equal teams: 6 names, then "en nog 3 teams"
  const many = Array.from({ length: 9 }, (_, i) => team(i + 1, 'T' + (i + 1), { roomsDone: [R[0]], qs: qsOf([30, 15]) }));
  const mm = B.model(many, L.rooms, { view: 'top3' }).top;
  assert.equal(mm.places.length, 1);
  assert.equal(mm.places[0].teams.length, B.MAX_NAMES);
  assert.equal(mm.more, 3);
});

test('podium only at the end of a race, only from the top 3; never a list of all teams (BO2, BO6)', () => {
  const ts = Array.from({ length: 6 }, (_, i) => team(i + 1, 'T' + (i + 1), { roomsDone: [R[0]], qs: qsOf([30, 30, 30].map((p, k) => (k < i % 3 ? 0 : p))) }));
  assert.equal(B.model(ts, L.rooms, { view: 'top3' }).podium, null, 'no podium while running');
  const end = B.model(ts, L.rooms, { view: 'top3', ended: true });
  assert.ok(end.podium && end.podium.places.every((g) => g.place <= 3));
  assert.equal(B.model(ts, L.rooms, { view: 'klasdoel', ended: true }).podium, null, 'no podium in the class goal form');
  assert.deepEqual(Object.keys(end).sort(), ['goal', 'podium', 'rule', 'top', 'view']);
});

// Property (PLAN v3 8.1): no sequence of events gives a place above 3 or a name outside the top 3 on the board.
test('property: random classes never show a place above 3, never more than 6 names, never a team outside places 1 to 3', () => {
  let seed = 7;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let run = 0; run < 400; run++) {
    const n = 1 + Math.floor(rand() * 30);
    const ts = Array.from({ length: n }, (_, i) => team(i + 1, 'T' + (i + 1), {
      roomsDone: R.slice(0, Math.floor(rand() * 5)), qs: qsOf(Array.from({ length: Math.floor(rand() * 14) }, () => [0, 15, 30][Math.floor(rand() * 3)])) }));
    const ranked = S.rank(ts, L.rooms);
    for (const view of B.VIEWS) for (const ended of [false, true]) {
      const m = B.model(ts, L.rooms, { view, ended });
      for (const box of [m.top, m.podium]) {
        if (!box) continue;
        const names = box.places.flatMap((g) => g.teams);
        assert.ok(names.length <= B.MAX_NAMES);
        assert.ok(box.places.every((g) => g.place >= 1 && g.place <= 3));
        for (const x of names) assert.ok(ranked.find((r) => r.team === x.team).place <= 3);
      }
      if (view !== 'top3') assert.equal(m.top, null);
    }
  }
});

test('byName: Dutch collation, join order as the tiebreak (teacher list, BO2)', () => {
  const ts = [team(3, 'De Zorgzebra\'s'), team(1, 'De bufferpanda\'s'), team(2, 'De Bufferpanda\'s'), team(4, 'Naam 10'), team(5, 'Naam 2')];
  assert.deepEqual(ts.slice().sort(B.byName).map((t) => t.n), [1, 2, 3, 5, 4]);
});
