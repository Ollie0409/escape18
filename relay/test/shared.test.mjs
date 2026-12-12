/* shared.js and protocol.js: routes, pilot lock (VE7), Dutch date, warnings at 50 and 80 percent (VE10), codes with check
   characters (VE4), the recovery code and the teacher key (DO16), SHA-256 and HMAC against Node's crypto, and the S1 check. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import P from '../../live/core/protocol.js';
import { dutchDate, parseFallbackBody, parsePath, pilotGate, usageWarning, utcDay, PLANS, PER_CLASS } from '../src/shared.js';
import { check as s1 } from '../bench/s1-check.mjs';

test('parsePath: the v3 routes only; the code normalised', () => {
  assert.deepEqual(parsePath('/api/klas'), { route: 'klas', code: null });
  assert.deepEqual(parsePath('/api/klas/abcdefg/ws'), { route: 'ws', code: 'ABCDEFG' });
  for (const r of ['zend', 'stand', 'herstel']) assert.equal(parsePath('/api/klas/ABCDEFG/' + r).route, r);
  assert.equal(parsePath('/api/netwerktest').route, 'netwerktest');
  assert.equal(parsePath('/api/status').route, 'status');
  for (const p of ['/api/poll', '/api/class', '/ws', '/api/klas/ABCDEFG', '/api/klas/ABCDEFG/x', '/api/klas/../ws', '/api/klas/AB%20CD/ws']) assert.equal(parsePath(p), null, p);
});

test('parseFallbackBody: frames must be objects with a type; team only as a string', () => {
  assert.deepEqual(parseFallbackBody('{"team":"TeamAAAA01","frames":[{"t":"hello"},5,"x",[1],{"no":1}]}'), { team: 'TeamAAAA01', frames: [{ t: 'hello' }] });
  assert.deepEqual(parseFallbackBody(''), { team: null, frames: [] });
  assert.equal(parseFallbackBody('[1]'), null);
  assert.equal(parseFallbackBody('{bad'), null);
});

test('class codes: 7 characters, 2 check characters from a secret; no 0, O, 1, I or L (VE4, LE1)', () => {
  for (let i = 0; i < 300; i++) {
    const c = P.newClassCode('geheim');
    assert.match(c, P.CLASS_RE);
    assert.ok(!/[0O1IL]/.test(c));
    assert.ok(P.checkClassCode(c, 'geheim'));
    assert.match(P.lessonCode(c), P.CODE_RE, 'the lesson sees a valid 5 character code');
  }
  const c = P.newClassCode('geheim');
  assert.equal(P.checkClassCode(c, 'ander'), false, 'another secret');
  let wrong = 0;
  for (const ch of P.CODE_ALPH) { const x = c.slice(0, 6) + ch; if (x !== c && P.checkClassCode(x, 'geheim')) wrong++; }
  assert.equal(wrong, 0, 'one wrong check character is always caught');
  // Guessing: of 5000 random 7 character codes about 1 in 961 passes the check characters, never many.
  let pass = 0;
  for (let i = 0; i < 5000; i++) if (P.checkClassCode(P.randomString(7, P.CODE_ALPH), 'geheim')) pass++;
  assert.ok(pass < 20, pass + ' random codes passed');
  assert.equal(P.isClassCode('A2345BC'), false, '4 digits in the lesson part');
  assert.equal(P.normCode(' abc-de fg '), 'ABCDEFG');
});

test('recovery code: 8 plus 2 check characters; teacher key 256 bits; only hashes compared (DO16)', () => {
  const r = P.newRecoveryCode();
  assert.match(r, P.RECOVERY_RE);
  assert.ok(P.checkRecoveryCode(r));
  assert.equal(P.checkRecoveryCode(r.slice(0, 9) + (r[9] === 'A' ? 'B' : 'A')), false);
  const k = P.newKey();
  assert.match(k, P.KEY_RE);
  assert.ok(43 * Math.log2(62) >= 256);
  assert.equal(P.hashKey(k).length, 64);
  assert.notEqual(P.hashKey(k), P.hashKey(P.newKey()));
  assert.ok(P.sameHash(P.hashKey(k), P.hashKey(k)));
  assert.equal(P.sameHash(P.hashKey(k), P.hashKey(k).slice(1)), false);
  // randomString: uniform (no modulo bias) over a 31 character alphabet
  const n = {}; const s = P.randomString(31000, P.CODE_ALPH);
  for (const ch of s) n[ch] = (n[ch] || 0) + 1;
  assert.equal(Object.keys(n).length, 31);
  for (const v of Object.values(n)) assert.ok(v > 800 && v < 1200, 'count ' + v);
});

test('SHA-256 and HMAC-SHA256 in plain JS give what Node crypto gives', () => {
  for (const m of ['', 'abc', 'é€😀', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'x'.repeat(1000)]) {
    assert.equal(P.sha256(m), crypto.createHash('sha256').update(m).digest('hex'));
    assert.equal(P.hmac('sleutel', m), crypto.createHmac('sha256', 'sleutel').update(m).digest('hex'));
  }
  assert.equal(P.hmac('k'.repeat(100), 'm'), crypto.createHmac('sha256', 'k'.repeat(100)).update('m').digest('hex'));
});

test('pilot lock (VE7): before 26 February 2027 (Dutch date) only with the test key; then OPENBAAR or the key', () => {
  const env = { PROEF_SLEUTEL: 'een-lange-proefsleutel' };
  const before = Date.parse('2027-02-25T22:59:00Z'), at = Date.parse('2027-02-25T23:00:00Z'); // 00.00 in the Netherlands (CET)
  assert.equal(dutchDate(before), '2027-02-25');
  assert.equal(dutchDate(at), '2027-02-26');
  assert.equal(pilotGate(env, before, null), 'pilot');
  assert.equal(pilotGate(env, before, 'fout'), 'pilot');
  assert.equal(pilotGate(env, before, 'een-lange-proefsleutel'), null);
  assert.equal(pilotGate(env, at, null), 'pilot', 'OPENBAAR is off');
  assert.equal(pilotGate(Object.assign({ OPENBAAR: 'aan' }, env), at, null), null);
  assert.equal(pilotGate(Object.assign({ OPENBAAR: 'aan' }, env), before, null), 'pilot', 'OPENBAAR does not open it early');
  assert.equal(pilotGate({ PROEF_SLEUTEL: 'kort' }, before, 'kort'), 'pilot', 'a short test key never works');
  assert.equal(pilotGate({}, before, ''), 'pilot');
  assert.equal(dutchDate(Date.parse('2027-07-01T22:30:00Z')), '2027-07-02', 'summer time');
});

test('daily cap and warnings (VE10, 5.4): 60 free, 600 paid; 50 and 80 percent; the date turns at 00.00 UTC', () => {
  assert.equal(PLANS.gratis.cap, 60);
  assert.equal(PLANS.betaald.cap, 600);
  assert.equal(usageWarning(29, 'gratis').level, 0);
  assert.equal(usageWarning(30, 'gratis').level, 50);
  assert.equal(usageWarning(48, 'gratis').level, 80);
  assert.equal(usageWarning(300, 'betaald').level, 50);
  // With more expensive classes a free plan limit can come first: then that limit is named.
  const w = usageWarning(30, 'gratis', Object.assign({}, PER_CLASS, { rowsWritten: 2000 }));
  assert.equal(w.why, 'rowsWritten');
  assert.equal(w.level, 50);
  assert.equal(utcDay(Date.parse('2027-03-01T23:59:59Z')), '2027-03-01');
  assert.equal(utcDay(Date.parse('2027-03-02T00:00:00Z')), '2027-03-02');
});

test('S1: the check finds timers and waiting promises in code, not in comments or strings; relay/src is clean', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's1-'));
  fs.writeFileSync(path.join(dir, 'a.js'), "// setTimeout( in a comment\n/* setInterval(\n */ const s = 'new Promise(';\nconst t = setTimeout(f, 10);\n");
  fs.writeFileSync(path.join(dir, 'b.js'), 'await new Promise((r) => r());\nctx.waitUntil(p);\n');
  try {
    const hits = s1(dir);
    assert.deepEqual(hits.map((h) => h.split(':').slice(0, 2).join(':')), ['a.js:4', 'b.js:1', 'b.js:2']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  assert.deepEqual(s1(new URL('../src', import.meta.url).pathname), []);
});
