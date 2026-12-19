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
  assert.deepEqual(Object.keys(end).sort(), ['goal', 'lanes', 'podium', 'rule', 'top', 'view']);
  assert.equal(end.lanes, null, 'lanes only in the race view');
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
      if (view !== 'top3' && view !== 'race') assert.equal(m.top, null);
      if (view === 'race') {
        // The race (19 December 2026): every active team once, in name order, never a place or points in a lane.
        assert.equal(m.lanes.length, ts.length);
        assert.deepEqual(m.lanes.map((x) => x.team), ts.slice().sort(B.byName).map((t) => t.team));
        for (const x of m.lanes) {
          assert.deepEqual(Object.keys(x).sort(), ['finished', 'fx', 'label', 'n', 'pos', 'rooms', 'roomsTotal', 'team']);
          assert.ok(x.pos >= 0 && x.pos <= 1);
          assert.ok(x.rooms <= x.roomsTotal);
        }
        assert.equal(B.model(ts, L.rooms, { view, ended, top: false }).top, null, 'the teacher hides the top 3 with one click');
      } else assert.equal(m.lanes, null);
    }
  }
});

// The race to the exit (decision Olivier, 19 December 2026; game form 'banen').
test('race lanes: name order, progress in rooms with a step per completed question, the exit only after the end event', () => {
  const ts = [
    team(1, 'De Zorgzebra\'s', { roomsDone: [R[0]], qs: qsOf([30, 15, 0]) }),
    team(2, 'De Budgetbevers', { qs: qsOf([30]) }),
    team(3, 'De Aflossingsalpaca\'s', { roomsDone: R.slice(), finished: true }),
    team(4, 'De Huurhazen', { roomsDone: R.slice() }),
    team(5, 'De Weggestuurden', { weg: true, roomsDone: [R[0]] })
  ];
  const m = B.model(ts, L.rooms, { view: 'race' });
  assert.deepEqual(m.lanes.map((x) => x.n), [3, 2, 4, 1], 'name order; a team taken out (DO9) has no lane');
  const by = Object.fromEntries(m.lanes.map((x) => [x.n, x]));
  assert.equal(by[3].pos, 1); assert.equal(by[3].finished, true);
  assert.ok(by[4].pos < 1 && by[4].pos >= 0.9, 'every room open but no end event: just before the door');
  const q0 = L.rooms[0].questions.length;
  assert.equal(by[2].pos, Math.round(Math.min(0.8, 1 / q0) / R.length * 1000) / 1000, 'one question of the first room: a small step');
  assert.equal(by[1].rooms, 1);
  assert.ok(by[1].pos >= 1 / R.length && by[1].pos < 2 / R.length);
  assert.ok(!JSON.stringify(m.lanes).match(/points|care|place/), 'no points, care score or place in a lane');
  assert.ok(m.top && m.top.ready === false, 'top 3 shown by default in the race (fewer than 3 teams with a room here)');
  assert.equal(m.rule, B.RULE.race);
});

test('race fx: right gives goed, no points gives fout, nothing new gives none; the animation lasts FX_MS and never at the end', () => {
  const a = { qs: { 'x/1': 2 } };
  assert.equal(B.answerFx(a, { qs: { 'x/1': 2, 'x/2': 1 } }), 'goed');
  assert.equal(B.answerFx(a, { qs: { 'x/1': 2, 'x/2': 0 } }), 'fout');
  assert.equal(B.answerFx(a, { qs: { 'x/1': 2, 'x/2': 0, 'x/3': 2 } }), 'goed', 'several at once: goed when any gave points');
  assert.equal(B.answerFx(a, { qs: { 'x/1': 2 } }), null);
  assert.equal(B.answerFx(null, { qs: {} }), null);
  const ts = [team(1, 'A'), team(2, 'B')];
  const t0 = 1000000;
  const fx = { [ts[0].team]: { kind: 'goed', seq: 3, at: t0 }, [ts[1].team]: { kind: 'fout', seq: 4, at: t0 } };
  const m = B.model(ts, L.rooms, { view: 'race', fx, now: t0 + 100 });
  assert.deepEqual(m.lanes.map((x) => x.fx), [{ kind: 'goed', odd: true }, { kind: 'fout', odd: false }]);
  assert.ok(B.model(ts, L.rooms, { view: 'race', fx, now: t0 + B.FX_MS + 1 }).lanes.every((x) => x.fx === null), 'gone after FX_MS');
  assert.ok(B.model(ts, L.rooms, { view: 'race', fx, now: t0 + 100, ended: true }).lanes.every((x) => x.fx === null), 'no animation at the end');
  assert.equal(B.model(ts, L.rooms, { view: 'race', fx: { [ts[0].team]: { kind: 'rood', seq: 1, at: t0 } }, now: t0 }).lanes[0].fx, null, 'only the two kinds');
});

test('byName: Dutch collation, join order as the tiebreak (teacher list, BO2)', () => {
  const ts = [team(3, 'De Zorgzebra\'s'), team(1, 'De bufferpanda\'s'), team(2, 'De Bufferpanda\'s'), team(4, 'Naam 10'), team(5, 'Naam 2')];
  assert.deepEqual(ts.slice().sort(B.byName).map((t) => t.n), [1, 2, 3, 5, 4]);
});
