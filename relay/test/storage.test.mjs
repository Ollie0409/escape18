/* Storage budget and sleep safety of one class object (src/room.js), with the class simulation (classsim.mjs): 15 teams, a
   40 minute class. PLAN v3 5.2: about 340 rows written per class normally, about 600 at most (S8: one checkpoint per team per
   minute); VE9 gate 700. Also: nothing lost and nothing counted twice across reconnects, restarts (evictions) and hibernation,
   every frame acked in the end, and nothing left after the wipe (DM2). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import S from '../../live/core/score.js';
import { runClass } from './classsim.mjs';

const ROWS_NORMAL = 340, ROWS_MAX = 600;

// Every team's stored state matches what it played, each event exactly once, and every frame was acked in the end.
function exact(r) {
  assert.equal(r.persisted.teams.length, r.pupils.length);
  for (const T of r.persisted.teams) {
    const want = r.expected[T.team];
    assert.equal(T.answers.n, want.answers, T.team + ' answers');
    assert.deepEqual(new Set(T.roomsDone), want.rooms, T.team + ' rooms');
    assert.equal(T.finished, want.finished, T.team + ' finished');
  }
  for (const p of r.pupils) { assert.equal(p.queue.size, 0, p.team + ' has unacked frames'); assert.equal(p.pending.length, 0); }
  assert.ok(r.wiped, 'nothing left after the wipe');
}

test('15 teams, 40 minutes, wedstrijd: at most 340 rows, exact counts, every frame acked, wiped after 10 minutes', async (t) => {
  for (const seed of [7, 11, 23]) {
    const r = await runClass({ seed, nameSwitches: [0, 3, 5], dropAt: [{ at: 15 * 60000, team: 4 }, { at: 20 * 60000, team: 9, back: 20000 }] });
    const frames = r.pupils.reduce((n, p) => n + p.seq, 0);
    t.diagnostic('seed ' + seed + ': ' + r.rows + ' rows (' + r.stats.teamRows + ' team, ' + r.stats.metaRows + ' meta) for ' + frames + ' events frames');
    assert.ok(r.rows <= ROWS_NORMAL, r.rows + ' rows');
    exact(r);
    assert.equal(r.persisted.cls.mode, 'wedstrijd');
    assert.equal(r.persisted.cls.locked, true, 'the start locked the class');
    const names = r.persisted.teams.map((T) => T.label);
    assert.equal(new Set(names).size, names.length, 'names are unique');
    assert.equal(r.persisted.teams[0].label, 'De Dekkingsdassen', 'lobby switch to index 39 kept');
    assert.ok(S.rank(r.persisted.teams, r.lesson.rooms)[0].points > 0);
    // S8: the teams were written at most once per minute per team, plus join, close and end
    assert.ok(r.stats.teamRows <= 15 * (25 + 3), r.stats.teamRows + ' team rows');
  }
});

test('worst case: every team sends an answer every 2 s (bundled per 5 s) for 25 minutes: under 600 rows', async (t) => {
  const r = await runClass({ seed: 3, floodMs: 2000 });
  t.diagnostic(r.rows + ' rows for ' + r.pupils.reduce((n, p) => n + p.seq, 0) + ' events frames');
  assert.ok(r.rows <= ROWS_MAX, r.rows + ' rows');
  assert.ok(r.pupils.every((p) => p.seq <= 25 * 60 / 5 + 1), 'S5: at most one frame per 5 s');
  exact(r);
});

test('restarts (evictions) with team state only in attachments: clients resend, nothing lost, nothing counted twice', async (t) => {
  for (const seed of [5, 8]) {
    const r = await runClass({ seed, evictAt: [4, 9, 13, 17, 22].map((m, i) => 2 * 60000 + m * 60000 + 1300 * (i + 1)) });
    t.diagnostic('seed ' + seed + ': ' + r.rows + ' rows with ' + r.sim.evictions + ' evictions, ' + r.sim.dirtyEvictions + ' of them with team state not yet in a row');
    assert.ok(r.sim.dirtyEvictions >= 2, 'the evictions really hit state that was only in attachments');
    assert.ok(r.rows <= ROWS_MAX, r.rows + ' rows');
    exact(r);
  }
});

test('hibernation harness: the object rebuilt from storage and attachments before EVERY event gives exactly the same class', async (t) => {
  for (const seed of [7, 31]) {
    const opts = { seed, nameSwitches: [1], dropAt: [{ at: 12 * 60000, team: 6 }] };
    const awake = await runClass(opts);
    const asleep = await runClass(Object.assign({ hibernate: 'always' }, opts));
    t.diagnostic('seed ' + seed + ': ' + asleep.stats.wakes + ' wakes (one per event), ' + asleep.rows + ' rows; awake ' + awake.stats.wakes + ' wake, ' + awake.rows + ' rows');
    assert.ok(asleep.stats.wakes >= asleep.stats.messages + asleep.stats.accepts, 'really rebuilt for every event');
    assert.equal(awake.stats.wakes, 1);
    exact(asleep);
    // Identical: the stored class, the rows written, and every message each client got, in the same order (deepEqual ignores
    // only the order of keys inside a message).
    assert.deepEqual(asleep.persisted, awake.persisted);
    assert.equal(asleep.rows, awake.rows);
    for (let i = 0; i < awake.pupils.length; i++) assert.deepEqual(asleep.pupils[i].log, awake.pupils[i].log, 'team ' + i + ' saw the same');
    assert.deepEqual(asleep.teacherLog, awake.teacherLog, 'the teacher saw the same');
    assert.ok(awake.teacherLog.length > 300);
  }
});
