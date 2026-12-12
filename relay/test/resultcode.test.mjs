/* core/resultcode.js: the long wedstrijd code (12 symbols, version 2, PLAN v3 SP1) carries what core/score.js counts (questions
   with 30, 15 and 0 points), so a code typed in by the teacher gives exactly the points and care score of the pupil app; a
   version 1 code (the old score) is refused with err 'oud'. F6 (data minimisation): the short 8 symbol code of the removed les
   mode is refused with err 'kort', and no code carries the start and end check. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import RCode from '../../live/core/resultcode.js';
import S from '../../live/core/score.js';
import { prng } from './classsim.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));

function randomResult(rand, slug) {
  const r = (n) => Math.floor(rand() * n);
  return { slug: slug || RCode.SLUGS[r(RCode.SLUGS.length)], roomsTotal: 4, roomsDone: r(5), firstRightPct: r(101), hints: r(20), pre: rand() < 0.2 ? null : r(5),
    post: rand() < 0.3 ? null : r(5), checkMax: 4, minutes: r(70), finished: rand() < 0.5 };
}

test('F6: only the long code; an 8 symbol code (the removed les mode) is refused with "kort"; never a check score', () => {
  const rand = prng(42);
  for (let i = 0; i < 200; i++) {
    const r = randomResult(rand);
    const code = RCode.encode(r); // without a score: the long code with no completed question
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    const d = RCode.decode(code);
    assert.deepEqual(d.score, { n30: 0, n15: 0, n0: 0 });
    assert.ok(!('pre' in d) && !('post' in d) && !('checkMax' in d));
    // the check score bits are always "unknown" (7) and checkMax 0, whatever the caller passes
    const other = RCode.encode(Object.assign({}, r, { pre: null, post: null, checkMax: 0 }));
    assert.equal(code, other, 'pre, post and checkMax do not change the code');
  }
  // an 8 symbol code with a valid checksum (the old short code): refused, not misread
  const syms = [2, 9, 17, 4, 30, 21, 6];
  let sum = 0; for (let i = 0; i < 7; i++) sum += syms[i] * (2 * i + 1);
  const short = syms.concat([sum % 32]).map((k) => RCode.ALPH[k]).join('');
  assert.deepEqual(RCode.decode(short), { ok: false, err: 'kort' });
  assert.deepEqual(RCode.decode(short.slice(0, 4) + '-' + short.slice(4)), { ok: false, err: 'kort' });
});

test('long codes: 12 symbols, round trip of counts and name index, no personal data', () => {
  const rand = prng(7);
  for (let i = 0; i < 500; i++) {
    const r = randomResult(rand);
    r.score = { n30: Math.floor(rand() * 16), n15: Math.floor(rand() * 16), n0: Math.floor(rand() * 16) };
    r.name = rand() < 0.2 ? null : Math.floor(rand() * 40);
    const code = RCode.encode(r);
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    const d = RCode.decode(code.toLowerCase().replace(/-/g, ' '));
    assert.ok(d.ok, code);
    assert.deepEqual(d.score, r.score);
    assert.equal(d.name, r.name);
    assert.equal(d.slug, r.slug);
    assert.equal(d.finished, r.finished);
    assert.equal(Object.keys(d).sort().join(','), 'code,err,finished,firstRightPct,hints,minutes,name,ok,roomsDone,roomsTotal,score,slug');
  }
  // counts above 15 are capped (the longest lesson has 14 questions), a name outside the list means no name
  const d = RCode.decode(RCode.encode({ slug: 'eerste-bijbaan', roomsTotal: 4, score: { n30: 99, n15: -3, n0: 4 }, name: 'De Huurhazen' }));
  assert.deepEqual([d.score, d.name], [{ n30: 15, n15: 0, n0: 4 }, null]);
  assert.ok(Math.max(...catalog.lessons.map((l) => l.rooms.reduce((n, x) => n + x.questions.length, 0))) <= 15, '4 bits per count hold every lesson');
});

test('a version 1 code (the old score, fase 3) is refused clearly with err "oud"; other versions with "versie"', () => {
  const v2 = RCode.encode({ slug: 'eerste-bijbaan', roomsDone: 2, roomsTotal: 4, score: { n30: 3, n15: 1, n0: 0 }, name: 4 }).replace(/-/g, '');
  const vals = Array.from(v2, (c) => RCode.ALPH.indexOf(c));
  const withVer = (ver) => {
    const v = vals.slice(0, 11);
    v[7] = (v[7] & 7) | (ver << 3); // ver = the top 2 bits of the first extension symbol
    let sum = 0; for (let i = 0; i < 11; i++) sum += v[i] * (2 * i + 1);
    return v.concat([sum % 32]).map((k) => RCode.ALPH[k]).join('');
  };
  assert.equal(withVer(2), v2);
  assert.deepEqual(RCode.decode(withVer(1)), { ok: false, err: 'oud' });
  assert.deepEqual(RCode.decode(withVer(0)), { ok: false, err: 'versie' });
  assert.deepEqual(RCode.decode(withVer(3)), { ok: false, err: 'versie' });
});

test('long codes: every single substitution and the wrong length are caught', () => {
  const code = RCode.encode({ slug: 'eerste-bijbaan', roomsDone: 2, roomsTotal: 4, finished: true, score: { n30: 7, n15: 2, n0: 1 }, name: 12 }).replace(/-/g, '');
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

test('the code gives the points and care score of core/score.js: random play of every lesson', () => {
  const rand = prng(99);
  for (const L of catalog.lessons.filter((l) => RCode.SLUGS.includes(l.slug))) {
    for (let k = 0; k < 40; k++) {
      // a pupil-side state from random events, also with rooms and questions that are not in the lesson (they never count)
      let st = S.newState();
      const evs = [];
      for (const R of L.rooms) {
        for (const q of R.questions.concat(['extra'])) {
          if (rand() >= 0.8) continue;
          const first = rand() < 0.6, tries = first ? 1 : 2 + Math.floor(rand() * 2);
          evs.push({ type: 'answer', data: Object.assign({ room: R.id, q, first, hint: rand() < 0.3, tries }, rand() < 0.5 ? { right: first || rand() < 0.7 } : {}) });
        }
        if (rand() < 0.6) evs.push({ type: 'room', data: { room: R.id } });
      }
      if (rand() < 0.2) evs.push({ type: 'room', data: { room: 'bestaat-niet' } });
      if (rand() < 0.4) evs.push({ type: 'end', data: {} });
      evs.forEach((e) => { st = S.track(st, e); });
      const want = S.score(st, L.rooms);
      const code = RCode.encode({ slug: L.slug, roomsDone: want.roomsDone, roomsTotal: L.rooms.length, finished: want.finished, score: want, name: 3 });
      const d = RCode.decode(code);
      const got = S.score(S.stateFromCounts(d, L.rooms), L.rooms);
      assert.deepEqual([got.points, got.care, got.done], [want.points, want.care, want.done], L.slug + ' ' + code);
      assert.equal(got.roomsDone, want.roomsDone);
      assert.equal(got.finished, want.finished);
    }
  }
});

test('stateFromCounts keeps room ids the relay already knew as done', () => {
  const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
  const st = S.stateFromCounts({ roomsDone: 2, finished: false, score: { n30: 1, n15: 1, n0: 1 } }, L.rooms, ['rooster', 'bestaat-niet']);
  assert.deepEqual(st.roomsDone, ['rooster', L.rooms[0].id]);
  assert.deepEqual([S.score(st, L.rooms).points, S.score(st, L.rooms).care], [45, 50]);
});

test('a typed code cannot score more than the lesson holds: score() caps the counts, countsFit names the problem', () => {
  const L = catalog.lessons.find((l) => l.slug === 'eerste-bijbaan');
  const totalQ = L.rooms.reduce((n, r) => n + r.questions.length, 0);
  const code = RCode.encode({ slug: L.slug, roomsDone: L.rooms.length, roomsTotal: L.rooms.length, finished: true, score: { n30: 15, n15: 15, n0: 0 } });
  const d = RCode.decode(code);
  assert.equal(S.countsFit(d, L.rooms), 'vragen');
  const got = S.score(S.stateFromCounts(d, L.rooms), L.rooms);
  assert.deepEqual([got.points, got.done], [totalQ * 30, totalQ]);
  const ok = RCode.decode(RCode.encode({ slug: L.slug, roomsDone: 1, roomsTotal: L.rooms.length, score: { n30: 1, n15: 1, n0: 2 } }));
  assert.equal(S.countsFit(ok, L.rooms), null);
  const wrongTotal = RCode.decode(RCode.encode({ slug: L.slug, roomsDone: 1, roomsTotal: L.rooms.length + 1, score: { n30: 1, n15: 0, n0: 0 } }));
  assert.equal(S.countsFit(wrongTotal, L.rooms), 'kamers');
});
