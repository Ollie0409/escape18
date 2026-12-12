/* core/resultcode.js (fase 3): the long wedstrijd code (12 symbols) carries what core/score.js counts, so a code typed in by the
   teacher gives exactly the points of the pupil app; old 8 symbol codes still decode and encode as before (fixture = the code
   of fase 2b, fixtures-resultcode-v1.cjs). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import RCode from '../../live/core/resultcode.js';
import S from '../../live/core/score.js';
import { prng } from './classsim.mjs';

const require = createRequire(import.meta.url);
const V1 = require('./fixtures-resultcode-v1.cjs');
const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));

function randomResult(rand, slug) {
  const r = (n) => Math.floor(rand() * n);
  return { slug: slug || RCode.SLUGS[r(RCode.SLUGS.length)], roomsTotal: 4, roomsDone: r(5), firstRightPct: r(101), hints: r(20), pre: rand() < 0.2 ? null : r(5),
    post: rand() < 0.3 ? null : r(5), checkMax: 4, minutes: r(70), finished: rand() < 0.5 };
}

test('short codes: same encoding as fase 2b, and old codes decode as before', () => {
  const rand = prng(42);
  for (let i = 0; i < 500; i++) {
    const r = randomResult(rand);
    const code = RCode.encode(r);
    assert.equal(code, V1.encode(r));
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    const a = RCode.decode(code), b = V1.decode(code);
    assert.deepEqual(a, Object.assign({}, b, { score: null, name: null }));
  }
});

test('long codes: 12 symbols, round trip of counts and name index, no personal data', () => {
  const rand = prng(7);
  for (let i = 0; i < 500; i++) {
    const r = randomResult(rand);
    r.score = { firstRight: Math.floor(rand() * 64), firstHint: Math.floor(rand() * 64) };
    r.name = rand() < 0.2 ? null : Math.floor(rand() * 40);
    const code = RCode.encode(r);
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    const d = RCode.decode(code.toLowerCase().replace(/-/g, ' '));
    assert.ok(d.ok, code);
    assert.deepEqual(d.score, r.score);
    assert.equal(d.name, r.name);
    assert.equal(d.slug, r.slug);
    assert.equal(d.finished, r.finished);
    // the first 8 symbols of a long code are not a valid short code on their own (checksum over all symbols)
    assert.equal(Object.keys(d).sort().join(','), 'checkMax,code,err,finished,firstRightPct,hints,minutes,name,ok,post,pre,roomsDone,roomsTotal,score,slug');
  }
  // counts above 63 are capped, a name outside the list means no name
  const d = RCode.decode(RCode.encode({ slug: 'eerste-bijbaan', roomsTotal: 4, score: { firstRight: 99, firstHint: -3 }, name: 'De Huurhazen' }));
  assert.deepEqual([d.score, d.name], [{ firstRight: 63, firstHint: 0 }, null]);
});

test('long codes: every single substitution and the wrong length are caught', () => {
  const code = RCode.encode({ slug: 'eerste-bijbaan', roomsDone: 2, roomsTotal: 4, finished: true, score: { firstRight: 7, firstHint: 2 }, name: 12 }).replace(/-/g, '');
  for (let i = 0; i < code.length; i++) {
    for (const ch of RCode.ALPH) {
      if (ch === code[i]) continue;
      const bad = code.slice(0, i) + ch + code.slice(i + 1);
      assert.equal(RCode.decode(bad).ok, false, bad);
    }
  }
  assert.equal(RCode.decode(code.slice(0, 10)).err, 'lengte');
  assert.equal(RCode.decode(code + 'A').err, 'lengte');
});

test('the code gives the points of core/score.js: random play of every wedstrijd lesson', () => {
  const rand = prng(99);
  for (const L of catalog.lessons.filter((l) => l.wedstrijd)) {
    for (let k = 0; k < 40; k++) {
      // a pupil-side state from random events, also with rooms and questions that are not in the lesson (they never count)
      let st = S.newState();
      const evs = [];
      for (const R of L.rooms) {
        for (const q of R.questions.concat(['extra'])) if (rand() < 0.8) evs.push({ type: 'answer', data: { room: R.id, q, first: rand() < 0.6, hint: rand() < 0.3 } });
        if (rand() < 0.6) evs.push({ type: 'room', data: { room: R.id } });
      }
      if (rand() < 0.2) evs.push({ type: 'room', data: { room: 'bestaat-niet' } });
      if (rand() < 0.4) evs.push({ type: 'end', data: {} });
      evs.forEach((e, i) => { st = S.track(st, e, 1000 + i); });
      const want = S.score(st, L.rooms);
      const code = RCode.encode({ slug: L.slug, roomsDone: want.roomsDone, roomsTotal: L.rooms.length, finished: want.finished, score: want, name: 3 });
      const d = RCode.decode(code);
      const got = S.score(S.stateFromCounts(d, L.rooms), L.rooms);
      assert.equal(got.points, want.points, L.slug + ' ' + code);
      assert.equal(got.roomsDone, want.roomsDone);
      assert.equal(got.finished, want.finished);
    }
  }
});

test('stateFromCounts keeps room ids the relay already knew as done', () => {
  const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
  const st = S.stateFromCounts({ roomsDone: 2, finished: false, score: { firstRight: 1, firstHint: 1 } }, L.rooms, ['rooster', 'bestaat-niet']);
  assert.deepEqual(st.roomsDone, ['rooster', L.rooms[0].id]);
  assert.equal(S.score(st, L.rooms).points, 30 + 15 + 100);
});

test('a typed code cannot score more than the lesson holds: score() caps the counts, countsFit names the problem', () => {
  const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
  const totalQ = L.rooms.reduce((n, r) => n + r.questions.length, 0);
  const code = RCode.encode({ slug: L.slug, roomsDone: L.rooms.length, roomsTotal: L.rooms.length, finished: true, score: { firstRight: 63, firstHint: 63 } });
  const d = RCode.decode(code);
  assert.equal(S.countsFit(d, L.rooms), 'vragen');
  const got = S.score(S.stateFromCounts(d, L.rooms), L.rooms);
  assert.equal(got.points, totalQ * 30 + L.rooms.length * 50 + 100);
  const ok = RCode.decode(RCode.encode({ slug: L.slug, roomsDone: 1, roomsTotal: L.rooms.length, score: { firstRight: 1, firstHint: 1 } }));
  assert.equal(S.countsFit(ok, L.rooms), null);
  const wrongTotal = RCode.decode(RCode.encode({ slug: L.slug, roomsDone: 1, roomsTotal: L.rooms.length + 1, score: { firstRight: 1, firstHint: 0 } }));
  assert.equal(S.countsFit(wrongTotal, L.rooms), 'kamers');
});
