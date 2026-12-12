/* Storage budget of one class Durable Object (room.js): 15 teams play a 45 minute lesson (demo bot timelines, classsim.mjs).
   Budget: at most 250 SQLite rows written per class, nothing lost, nothing counted twice. Measured before fase 2a (one row per
   events frame, plus meta rows): about 380 rows for this scenario. Now: one row per flush, at most every FLUSH_MS. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import S from '../../live/core/score.js';
import { runClass } from './classsim.mjs';

const BUDGET = 250;

// Every team's stored state matches what it played, each event exactly once, and every frame was acked in the end.
function exact(r) {
  assert.equal(r.persisted.teams.length, r.pupils.length);
  for (const T of r.persisted.teams) {
    const want = r.expected[T.team];
    assert.equal(T.answers.n, want.answers, T.team + ' answers');
    assert.deepEqual(new Set(T.roomsDone), want.rooms, T.team + ' rooms');
    assert.equal(T.finished, want.finished, T.team + ' finished');
  }
  for (const p of r.pupils) assert.equal(p.queue.size, 0, p.team + ' has unacked frames');
}

test('15 teams, 45 minutes, wedstrijd: at most 250 rows, exact counts, every frame acked', async (t) => {
  for (const seed of [7, 11, 23]) {
    const r = await runClass({ seed, mode: 'wedstrijd', nameSwitches: [0, 3, 5], dropAt: [{ at: 15 * 60000, team: 4 }, { at: 25 * 60000, team: 9, back: 20000 }] });
    t.diagnostic('seed ' + seed + ': ' + r.rows + ' rows for ' + r.pupils.reduce((n, p) => n + p.seq, 0) + ' events frames');
    assert.ok(r.rows <= BUDGET, r.rows + ' rows');
    assert.ok(r.keys.every((k) => k === 'class'), 'one row per class');
    exact(r);
    assert.equal(r.persisted.cls.mode, 'wedstrijd');
    assert.equal(r.persisted.cls.research, false);
    const names = r.persisted.teams.map((T) => T.label);
    assert.equal(new Set(names).size, names.length, 'names are unique');
    assert.equal(r.persisted.teams[0].label, 'De Dekkingsdassen', 'lobby switch to index 39 kept');
    assert.ok(S.rank(r.persisted.teams, r.lesson.rooms)[0].points > 0);
  }
});

test('worst case: every team sends a frame every 2 s for 45 minutes, still within the budget', async (t) => {
  const r = await runClass({ seed: 3, floodMs: 2000 });
  t.diagnostic(r.rows + ' rows for ' + r.pupils.reduce((n, p) => n + p.seq, 0) + ' events frames');
  assert.ok(r.rows <= BUDGET, r.rows + ' rows');
  exact(r);
});

test('evictions before a flush (runtime resets, sockets dropped): clients resend, nothing lost, nothing counted twice', async (t) => {
  for (const seed of [5, 8]) {
    const r = await runClass({ seed, mode: 'wedstrijd', evictAt: [4, 9, 13, 17, 22, 26, 31, 38].map((m, i) => m * 60000 + 1300 * (i + 1)) });
    t.diagnostic('seed ' + seed + ': ' + r.rows + ' rows with 8 evictions, ' + (r.sim.dirtyEvictions || 0) + ' of them with unstored changes');
    assert.ok(r.sim.dirtyEvictions >= 2, 'the evictions really hit unstored changes');
    assert.ok(r.rows <= BUDGET, r.rows + ' rows');
    exact(r);
  }
});
