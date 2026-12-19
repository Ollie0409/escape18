/* Bot simulation (live/sim/sim.mjs, PLAN v3 SP1 and IF3): over the real question structure of every lesson, a careful slow team
   ends above a fast guesser on care score, guessing never pays per question, pace does not change the care score, and the
   wedstrijd flags in live/catalog.json are exactly the simulation outcome (median team within 25 minutes; never Route 18 or
   Verzekerd). The table is in docs/wedstrijdmodus/sim-uitkomst.md. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateAll, structure, playTeam, questionOdds, PROFILES, prng, NEVER, LIMIT_MIN, table } from '../../live/sim/sim.mjs';
import S from '../../live/core/score.js';

const { catalog, results } = simulateAll();

test('every lesson: the careful slow team (2 of 4 rooms) ends above the fast guesser (all rooms) in at least 99 percent of 1,000 runs', (t) => {
  for (const r of results) {
    t.diagnostic(r.slug + ': ' + (r.carefulAbove * 100).toFixed(1) + '% above, care ' + r.carefulCareMean.toFixed(1) + ' against ' + r.guessCareMean.toFixed(1));
    assert.ok(r.carefulAbove >= 0.99, r.slug + ' ' + r.carefulAbove);
    assert.ok(r.carefulCareMean > r.guessCareMean + 20, r.slug);
  }
});

test('every lesson: guessing a, b, c, d never pays (per question, real options, also without `right`); pace gives no care advantage', () => {
  for (const r of results) {
    assert.deepEqual(r.guessPays, [], r.slug);
    assert.ok(Math.abs(r.speedDiff) < 1, r.slug + ' ' + r.speedDiff);
  }
  // the worst case by hand: two options and an engine that does not send `right`
  const two = questionOdds({ type: 'single', options: 2, pick: 1 }, false);
  assert.ok(two.guess < two.seventy, JSON.stringify(two));
  const four = questionOdds({ type: 'single', options: 4, pick: 1 }, true);
  assert.equal(four.guess, 30 / 4 + (3 / 4) * (1 / 3) * 15);
});

test('the wedstrijd flags in live/catalog.json are the simulation outcome; never Route 18 or Verzekerd', (t) => {
  t.diagnostic('\n' + table(results));
  for (const l of catalog.lessons) {
    // The pilot lessons (Route 18, its reserve address, Verzekerd) run only as the pilot trial (decision Olivier, 19 December
    // 2026): 'proef', outside the 25-minute rule, which is about the flag true for the open live mode.
    if (NEVER.includes(l.slug) || l.slug === 'route-18-v11') { assert.ok(l.wedstrijd === false || l.wedstrijd === 'proef', l.slug); continue; }
    const r = results.find((x) => x.slug === l.slug);
    assert.equal(l.wedstrijd, r.flag, l.slug + ': median ' + r.medianMin.toFixed(1) + ' min');
    if (l.wedstrijd) assert.ok(r.medianMin <= LIMIT_MIN && r.sp1);
  }
  assert.ok(catalog.lessons.some((l) => l.wedstrijd), 'at least one lesson can run as a wedstrijd');
});

test('a bot team plays by the engine rules: at most two tries, a shown answer scores 0 when the engine sends `right`', () => {
  const L = catalog.lessons.find((l) => l.slug === 'maandbudget');
  const st = structure(L, null);
  assert.equal(st.sendsRight, true);
  assert.equal(st.rooms.reduce((n, r) => n + r.questions.length, 0), 12);
  const x = playTeam(st, PROFILES.gokker, prng(3), {});
  assert.equal(x.T.finished, true);
  for (const v of Object.values(x.T.qs)) assert.ok([0, 1, 2].includes(v), 'units of 15, as the relay stores them');
  assert.equal(S.score(x.T, L.rooms).done, 12);
});
