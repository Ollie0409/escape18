// Backend v2.9 (4 Dec 2026, privacy audit findings 3, 6, 7, 9 and 10), in-memory Sheet, CacheService with expiry on a fake clock,
// LockService and PropertiesService. Run: node --test backend/tests/privacy-v29.test.mjs
// (3) no count under MIN_PAIRS in the class summary; (9) pupil events only under a Ja code and after a teacher_start in the last 6 h,
// earlier ones wait in the cache and never reach the Sheet on their own (for now not for Je eerste maand); (10) limits per class code and per session, at most 50 new
// events per request, one setValues per request under the lock; (7) decider as a list value or free text, names replaced before
// storing; (6) dailyJob wipes first, each in its own try, and the digest shows the last wipe.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const REPO = new URL('../../', import.meta.url).pathname;
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');
const T0 = Date.parse('2026-12-14T09:00:00Z'), MIN = 60000, HOUR = 3600000;

function makeSheet(head, calls) {
  const rows = head ? [head.slice()] : [];
  let maxRows = 1000;
  const cell = (r, c) => { const row = rows[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; };
  return {
    rows,
    getLastRow: () => rows.length, getMaxColumns: () => 26, insertColumnsAfter() {}, setFrozenRows() {}, clearContents() { rows.length = 0; },
    getMaxRows: () => maxRows, insertRowsAfter: (r, n) => { maxRows += n; },
    appendRow: r => { calls.appendRow++; rows.push(r.slice()); },
    deleteRows: (start, n) => { rows.splice(start - 1, n); },
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {}, setValue() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b), setValue: v => { rows[a - 1][b - 1] = v; }, setNumberFormat() {}, setNote() {},
      setValues: v => { calls.setValues++; if (a - 1 + v.length > maxRows) throw new Error('outside the sheet'); v.forEach((row, i) => { rows[a - 1 + i] = row.slice(); }); }
    }
  };
}

function env(opts = {}) {
  const calls = { appendRow: 0, setValues: 0, locked: 0 };
  const sheets = { events: makeSheet(['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid'], calls) };
  let now = T0;
  const store = new Map(); // key -> { v, until }
  const live = k => { const x = store.get(k); if (!x) return null; if (x.until <= now) { store.delete(k); return null; } return x.v; };
  const cache = {
    get: k => live(k), put: (k, v, sec) => store.set(k, { v: String(v), until: now + (sec || 600) * 1000 }),
    getAll: ks => Object.fromEntries(ks.map(k => [k, live(k)]).filter(x => x[1] != null)),
    putAll: (o, sec) => Object.entries(o).forEach(([k, v]) => store.set(k, { v: String(v), until: now + (sec || 600) * 1000 })),
    removeAll: ks => ks.forEach(k => store.delete(k))
  };
  const props = new Map([['TEXT_COLS_V26', '1']]);
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = makeSheet(null, calls)), getUrl: () => 'x' }), flush() {} },
    CacheService: { getScriptCache: () => cache },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, String(v)) }) },
    LockService: { getScriptLock: () => ({
      tryLock: () => { if (opts.lockFails) return false; calls.locked++; return true; },
      waitLock: () => { if (opts.waitFails) throw new Error('Lock timeout'); calls.locked++; },
      releaseLock() {} }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'x@example.org' }) },
    Utilities: { formatDate: (d, tz, f) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
      const g = k => p.find(x => x.type === k).value; return (f || 'yyyy-MM-dd').replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace('HH', g('hour')).replace('mm', g('minute')); } },
    Logger: { log() {} },
    console
  };
  vm.createContext(ctx);
  vm.runInContext(src + `
now_ = function () { return new Date(__now()); };
this.__ = { doPost, doGet, computeClass_, classSummary_, newAcc_, addEvent_, cleanEvent_, nameSpans_, maybeName_, stripNames_, purgeText_, dailyJob, digest_, wipeStatus_, writeTabs_,
  MIN_PAIRS, MAX_EVENTS, CLASS_MAX_SESSIONS, SESSION_MAX_ROWS, CLASS_ROWS_PER_MIN, TS_SEC, HOLD_SEC, DECIDERS, TEXT_DAYS };`, Object.assign(ctx, { __now: () => now }));
  const post = batch => JSON.parse(ctx.__.doPost({ postData: { contents: JSON.stringify(batch) } }).getContent());
  const events = () => sheets.events.rows.slice(1).map(r => ({ type: r[1], cls: r[4], session: r[5], data: JSON.parse(r[6] || '{}'), eid: r[7], received: r[0] }));
  return { B: ctx.__, ctx, post, events, sheets, calls, props, store, setNow: ms => { now = ms; }, now: () => now };
}

let seq = 0;
const eid = () => (seq++).toString(36).padStart(8, 'e').slice(-8);
const P = 'escape18-route-18';
const teacherStart = code => ({ type: 'teacher_start', product: P, version: 'v', class: code, session: 'Teacher001', eid: eid(), data: { variant: 'basis', rooms: 2 } });
const sess = i => ('Pair' + String(i).padStart(3, '0') + 'xxx').slice(0, 10);
const pe = (code, i, type, data) => ({ type, product: P, version: 'v', class: code, session: sess(i), eid: eid(), data });
const answer = (code, i, q, first, extra = {}) => pe(code, i, 'answer', Object.assign({ room: 'kaart', q, choice: first ? 'a' : 'b', first, tries: first ? 1 : 2, hint: false, sec: 20 }, extra));
const fb = data => ({ type: 'feedback', product: P, version: 'v', class: 'KLASC', session: 'Teacher001', eid: eid(), data: Object.assign({ again: 'ja', used: 'heel', pupils: 24, minutes: 45 }, data) });

// ---------- finding 3 ----------
test('class summary: every count under MIN_PAIRS is null, counts from MIN_PAIRS stay', () => {
  const E = env();
  assert.equal(E.B.MIN_PAIRS, 3);
  const C = 'KLASC';
  E.post([teacherStart(C)]);
  for (let i = 0; i < 5; i++) {
    const b = [pe(C, i, 'start', { variant: 'basis' }), answer(C, i, 'q1', i !== 0, i === 1 ? { hint: true } : {}), pe(C, i, 'room', { room: 'kaart', sec: 300 })];
    if (i < 3) b.push(answer(C, i, 'q2', true)); // q2: 3 pairs
    if (i === 0) b.push(answer(C, i, 'q3', false)); // q3: 1 pair
    if (i < 2) b.push(pe(C, i, 'lock', { opened: i === 0, sec: 900 }), pe(C, i, 'end', { sec: 1000 })); // 2 reached, 1 opened, 2 ended
    if (i < 2) b.push(pe(C, i, 'room', { room: 'slot', sec: 200 })); // room slot: 2 pairs
    E.post(b);
  }
  const S = E.B.computeClass_(C, '');
  assert.equal(S.enough, true); assert.equal(S.pairs, 5);
  assert.equal(S.ended, null, '2 ended: null');
  assert.deepEqual({ ...S.lock }, { reached: null, opened: null });
  const kaart = S.rooms.find(r => r.room === 'kaart'), slot = S.rooms.find(r => r.room === 'slot');
  assert.equal(kaart.started, 5); assert.equal(kaart.finished, 5);
  assert.equal(slot.started, null); assert.equal(slot.finished, null);
  const q = id => kaart.questions.find(x => x.q === id);
  assert.equal(q('q1').n, 5); assert.equal(q('q1').hints, null, '1 hint: null'); assert.equal(q('q1').wrong.n, null, '1 wrong: null');
  assert.equal(q('q1').wrong.choice, 'b', 'the answer itself stays, the count goes');
  assert.equal(q('q2').n, 3); assert.equal(q('q2').hints, null, '0 hints: null'); assert.equal(q('q2').wrong, null);
  assert.equal(q('q3').n, null); assert.equal(q('q3').firstRight, null);
  // no number from 1 to MIN_PAIRS - 1 anywhere in the answer (0 only as a percentage or a time)
  const nums = []; JSON.stringify(S, (k, v) => { if (typeof v === 'number' && !['firstRight', 'medianSec', 'endMedianSec', 'mean', 'max'].includes(k)) nums.push([k, v]); return v; });
  assert.deepEqual(nums.filter(([, v]) => v < 3), []);
});

test('class summary: a class with enough pairs still shows its counts', () => {
  const E = env();
  const C = 'KLASD';
  E.post([teacherStart(C)]);
  for (let i = 0; i < 4; i++) E.post([pe(C, i, 'start', {}), answer(C, i, 'q1', i < 3), pe(C, i, 'lock', { opened: true, sec: 9 }), pe(C, i, 'end', { sec: 10 })]);
  const S = E.B.computeClass_(C, '');
  assert.equal(S.ended, 4); assert.equal(S.lock.reached, 4); assert.equal(S.lock.opened, 4);
});

// ---------- finding 9 ----------
test('pupil events under a Nee code or without a code are refused; teacher feedback under a Nee code is kept', () => {
  const E = env();
  const r1 = E.post([pe('48273', 0, 'start', {}), pe('4827A', 1, 'start', {}), pe('', 2, 'start', {}), pe('KL!', 3, 'start', {}), teacherStart('48273')]);
  assert.equal(r1.ok, true); assert.equal(r1.ignored, 4); assert.equal(r1.held, 0);
  const r2 = E.post([pe('48273', 0, 'answer', { room: 'kaart', q: 'q1', first: true })]);
  assert.equal(r2.ignored, 1, 'a teacher_start does not open a Nee code');
  const r3 = E.post([Object.assign(fb({ worked: 'Goed' }), { class: '48273' })]);
  assert.equal(r3.stored, 1);
  assert.deepEqual(E.events().map(e => e.type), ['teacher_start', 'feedback']);
});

test('pupil events without a teacher_start in the last 6 h never reach the Sheet', () => {
  const E = env();
  const C = 'KLASE';
  const r = E.post([pe(C, 0, 'start', {}), answer(C, 0, 'q1', true)]);
  assert.equal(r.ok, true, 'the engine must not send them again forever'); assert.equal(r.stored, 0); assert.equal(r.held, 2);
  assert.deepEqual(E.events(), []);
  E.setNow(T0 + E.B.HOLD_SEC * 1000 + MIN); // the wait is over: gone
  E.post([teacherStart(C)]);
  assert.deepEqual(E.events().map(e => e.type), ['teacher_start'], 'expired events are not stored');
  // after 6 h the teacher_start no longer counts
  const t = E.now();
  E.setNow(t + E.B.TS_SEC * 1000 + MIN);
  const late = E.post([pe(C, 1, 'start', {})]);
  assert.equal(late.stored, 0); assert.equal(late.held, 1);
  assert.equal(E.events().length, 1);
});

test('pupil events that come before the teacher_start (the teacher screen sent it late) go in when it comes', () => {
  const E = env();
  const C = 'KLASF';
  E.post([pe(C, 0, 'start', {}), pe(C, 0, 'check', { phase: 'start', score: 1, max: 4 })]);
  E.setNow(T0 + 10 * MIN);
  E.post([pe(C, 1, 'start', {})]);
  assert.equal(E.events().length, 0);
  E.setNow(T0 + 20 * MIN);
  const r = E.post([teacherStart(C)]);
  assert.equal(r.ok, true); assert.equal(r.stored, 4);
  const ev = E.events();
  assert.deepEqual(ev.map(e => e.type).sort(), ['check', 'start', 'start', 'teacher_start']);
  assert.equal(ev.find(e => e.type === 'check').received.toISOString(), new Date(T0).toISOString(), 'stored with the time it came in');
  E.post([answer(C, 0, 'q1', true)]);
  assert.equal(E.events().length, 5, 'after the teacher_start pupil events go straight in');
  E.post([teacherStart(C)]);
  assert.equal(E.events().length, 6, 'a second teacher_start releases nothing twice');
});

test('for now Je eerste maand (teacher_start only at the class timer) stores pupil events under a Ja code without one', () => {
  const E = env();
  for (const product of ['escape18-eerste-maand', 'escape18-je-eerste-maand-vmbo', 'escape18-je-eerste-maand-a2']) {
    const r = E.post([Object.assign(pe('KLASQ', 0, 'start', {}), { product }), Object.assign(pe('48273', 1, 'start', {}), { product })]);
    assert.deepEqual([r.ok, r.stored, r.held, r.ignored], [true, 1, 0, 1], product + ': Ja code stored, Nee code refused');
  }
  const other = E.post([pe('KLASQ', 2, 'start', {})]);
  assert.deepEqual([other.stored, other.held], [0, 1], 'other lessons still need the teacher_start');
});

test('the teacher_start also counts when the cache lost it (script property TS)', () => {
  const E = env();
  const C = 'KLASG';
  E.post([teacherStart(C)]);
  for (const k of [...E.store.keys()]) if (k.startsWith('ts:')) E.store.delete(k);
  const r = E.post([pe(C, 0, 'start', {})]);
  assert.equal(r.stored, 1); assert.equal(r.held, 0);
  assert.ok(JSON.parse(E.props.get('TS'))[C] > 0);
});

// ---------- finding 10 ----------
test('one setValues per request under the lock, no appendRow; busy when the lock is taken', () => {
  const E = env();
  const C = 'KLASH';
  E.post([teacherStart(C), ...[0, 1, 2].map(i => pe(C, i, 'start', {}))]);
  assert.equal(E.calls.setValues, 1); assert.equal(E.calls.appendRow, 0); assert.ok(E.calls.locked >= 1);
  assert.equal(E.events().length, 4);
  const busy = env({ lockFails: true });
  const r = busy.post([teacherStart(C)]);
  assert.deepEqual([r.ok, r.error], [false, 'busy']);
  assert.equal(busy.events().length, 0);
});

test('at most MAX_EVENTS new events per request; a batch of 120 (older engine) gets in fully over three sends', () => {
  const E = env();
  assert.equal(E.B.MAX_EVENTS, 50);
  const C = 'KLASP'; // (no I or O in a class code)
  E.post([teacherStart(C)]);
  const batch = Array.from({ length: 120 }, (_, k) => answer(C, k % 4, 'q' + k, true));
  const r1 = E.post(batch);
  assert.deepEqual([r1.ok, r1.error, r1.stored, r1.left], [false, 'more', 50, 70]);
  const r2 = E.post(batch);
  assert.deepEqual([r2.ok, r2.stored, r2.dup, r2.left], [false, 50, 50, 20]);
  const r3 = E.post(batch);
  assert.deepEqual([r3.ok, r3.stored, r3.dup], [true, 20, 100]);
  assert.equal(E.events().length, 121);
  assert.equal(new Set(E.events().map(e => e.eid)).size, 121, 'each event once');
});

test('per session at most SESSION_MAX_ROWS rows; the refused ones never block the next events', () => {
  const E = env();
  const C = 'KLASJ', N = E.B.SESSION_MAX_ROWS;
  E.post([teacherStart(C)]);
  let stored = 0, ignored = 0;
  for (let k = 0; k < N + 20; k += 40) {
    const b = Array.from({ length: Math.min(40, N + 20 - k) }, (_, j) => answer(C, 0, 'q' + (k + j), true));
    const r = E.post(b); stored += r.stored; ignored += r.ignored;
    assert.equal(r.ok, true);
  }
  assert.equal(stored, N); assert.equal(ignored, 20);
  assert.equal(E.post([answer(C, 1, 'q1', true)]).stored, 1, 'another session of the class still gets in');
});

test('per class code at most CLASS_MAX_SESSIONS pupil sessions', () => {
  const E = env();
  const C = 'KLASK', N = E.B.CLASS_MAX_SESSIONS;
  assert.equal(N, 80);
  E.post([teacherStart(C)]);
  for (let i = 0; i < N; i += 40) E.post(Array.from({ length: 40 }, (_, j) => pe(C, i + j, 'start', {})));
  const r = E.post([pe(C, N, 'start', {}), answer(C, 0, 'q1', true)]);
  assert.deepEqual([r.ok, r.stored, r.ignored], [true, 1, 1], 'session ' + (N + 1) + ' refused, a known session still stored');
  E.post([teacherStart('KLASL')]);
  assert.equal(E.post([pe('KLASL', N, 'start', {})]).stored, 1, 'another class is not affected');
});

test('per class code at most CLASS_ROWS_PER_MIN rows per minute, then busy; the next minute it goes on', () => {
  const E = env();
  const C = 'KLASM', N = E.B.CLASS_ROWS_PER_MIN;
  E.post([teacherStart(C)]);
  let n = 1, k = 0;
  while (n + 50 <= N) { const r = E.post(Array.from({ length: 50 }, () => answer(C, k % 70, 'q' + (k++), true))); assert.equal(r.ok, true); n += 50; }
  const batch = Array.from({ length: 50 }, () => answer(C, k % 70, 'q' + (k++), true));
  const r = E.post(batch);
  assert.deepEqual([r.ok, r.error], [false, 'busy']);
  E.post([teacherStart('KLASN')]);
  assert.equal(E.post([pe('KLASN', 0, 'start', {})]).ok, true, 'another class is not affected');
  E.setNow(T0 + MIN);
  assert.equal(E.post(batch).ok, true);
});

// ---------- finding 7 ----------
test('decider: a list value (also typed with capitals) or free text without names', () => {
  const E = env();
  assert.deepEqual([...E.B.DECIDERS], ['teamleider', 'sectie', 'directie', 'ict', 'weetniet']);
  const clean = v => E.B.cleanEvent_(fb({ decider: v })).data.decider;
  for (const v of E.B.DECIDERS) assert.equal(clean(v), v);
  assert.equal(clean(' Teamleider '), 'teamleider'); assert.equal(clean('ICT'), 'ict'); assert.equal(clean('weet ik niet'), 'weetniet');
  assert.equal(clean('de sectieleider economie'), 'de sectieleider economie', 'free text still accepted (current engines)');
  assert.equal(clean(7), undefined);
  E.post([fb({ decider: 'directie' }), fb({ decider: 'mevrouw Bakker van de directie' })]);
  assert.deepEqual(E.events().map(e => e.data.decider), ['directie', 'mevrouw [naam weggehaald] van de directie']);
});

test('names in teacher text are replaced before storing; ordinary text stays as it was', () => {
  const E = env();
  E.post([fb({ worked: 'Jan Jansen en mevr. el Amrani hielpen mee; J. de Vries ook. Mail t.jansen@school.nl', notworked: 'Sophie vond kamer 2 lastig' }),
    fb({ worked: 'De leerlingen vonden kamer 2 lastig. Goede les! Escape Route werkte.', notworked: 'Na de pauze was het rustig' })]);
  const [a, b] = E.events().map(e => e.data);
  assert.equal(a.worked, '[naam weggehaald] en mevr. [naam weggehaald] hielpen mee; [naam weggehaald] ook. Mail [e-mailadres weggehaald]');
  assert.equal(a.notworked, '[naam weggehaald] vond kamer 2 lastig');
  assert.equal(E.B.maybeName_(a.worked) || E.B.maybeName_(a.notworked), false, 'nothing left to flag');
  assert.equal(b.worked, 'De leerlingen vonden kamer 2 lastig. Goede les! Escape Route werkte.');
  assert.equal(b.notworked, 'Na de pauze was het rustig');
  for (const [t, out] of [['meneer De Wit was er', 'meneer [naam weggehaald] was er'], ['Anne de Vries had vragen', '[naam weggehaald] had vragen'],
    ['juf Fatima hielp', 'juf [naam weggehaald] hielp'], ['Kamer B. De leerlingen waren snel', 'Kamer B. De leerlingen waren snel']])
    assert.equal(E.B.stripNames_(t), out, t);
});

test('an older row with a name keeps its flag in the digest (names are only replaced when storing)', () => {
  const E = env();
  const A = E.B.newAcc_(new Date('2026-12-01T00:00:00Z'));
  const ev = E.B.cleanEvent_(fb({ worked: 'Daan en Noor werkten super' }));
  assert.equal(ev.data.worked, 'Daan en Noor werkten super');
  E.B.addEvent_(A, ev, new Date('2026-12-05T10:00:00Z'), 12);
  const d = E.B.digest_(A, new Date('2026-12-01T00:00:00Z'), new Date('2026-12-07T08:00:00Z'), false, {});
  assert.match(d.body, /mogelijk naam, handmatig wissen: tab events, rij 12/);
});

test('purge after TEXT_DAYS wipes free text and keeps a decider from the list', () => {
  const E = env();
  E.post([fb({ worked: 'Prima', decider: 'teamleider' }), fb({ decider: 'de sectie economie' })]);
  E.setNow(T0 + (E.B.TEXT_DAYS + 1) * 24 * HOUR);
  assert.equal(E.B.purgeText_(), 2);
  assert.deepEqual(E.events().map(e => [e.data.worked || '', e.data.decider]), [['', 'teamleider'], ['', '']]);
  assert.equal(E.B.purgeText_(), 0, 'running again changes nothing');
});

// ---------- finding 6 ----------
test('dailyJob: both wipes run before readAll_, each in its own try, and the digest shows the result', () => {
  const E = env();
  E.post([fb({ worked: 'Oude tekst' })]);
  E.setNow(T0 + (E.B.TEXT_DAYS + 1) * 24 * HOUR);
  E.ctx.readAll_ = () => { throw new Error('Exceeded maximum execution time'); }; // the read hits the 6 minute limit
  assert.throws(() => E.B.dailyJob(), /maximum execution time/);
  assert.equal(E.events()[0].data.worked, '', 'the text was wiped before the read failed');
  assert.match(E.props.get('wipeTextOk'), /^2027-03-1\dT.* 1$/);
  assert.match(E.props.get('wipeInterestOk'), / 0$/, 'interest wipe ran too (no tab: 0)');
  const W = E.B.wipeStatus_(E.ctx.PropertiesService.getScriptProperties());
  const body = E.B.digest_(E.B.newAcc_(new Date(T0)), new Date(T0), new Date(E.now()), false, {}, W).body;
  assert.match(body, /Automatisch wissen, laatst gelukt: tekst ouder dan 90 dagen op \d+ maart 2027 \(1 gewist\); tab interesse ouder dan 12 maanden op \d+ maart 2027 \(0 gewist\)\./);
  assert.doesNotMatch(body, /LET OP: wissen/);
});

test('dailyJob: a wipe that fails is reported, the other wipe and the tabs still run', () => {
  const E = env({ waitFails: true });
  E.post([fb({ worked: 'Tekst' })]); // doPost uses tryLock; the wipes use waitLock, which times out here
  E.ctx.SpreadsheetApp.getActiveSpreadsheet().insertSheet('interesse').rows.push(['received', 'email'], [new Date('2025-01-01T00:00:00Z'), 'x@school.nl']);
  E.B.dailyJob();
  assert.match(E.props.get('wipeInterestErr') + E.props.get('wipeTextErr'), /Lock timeout/);
  assert.ok(E.props.get('lastDaily'), 'readAll_ and writeTabs_ ran');
  const body = E.B.digest_(E.B.newAcc_(new Date(T0)), new Date(T0), new Date(T0), false, {}, E.B.wipeStatus_(E.ctx.PropertiesService.getScriptProperties())).body;
  assert.match(body, /LET OP: wissen van de tab interesse mislukte op 14 december 2026: Lock timeout/);
});

// v2.10 (4 Dec 2026): tab Klasgetallen, Feedback columns and Lessen "lastigst" are written; the digest counts the class strips.
test('v2.10: writeTabs_ fills Klasgetallen, the new Feedback columns and Lessen lastigst; digest counts the class strips', () => {
  const E = env();
  const tally = data => ({ type: 'tally', product: P, version: 'v', class: '48213', session: 'Teacher001', eid: eid(), data });
  E.post([teacherStart('KLASC'), fb({ second: 'ict', colleague: 'mentoren' }), tally({ moment: 'les', pairs: 12, pre3: 3, post3: 9 }), tally({ moment: 'terugblik', pairs: 11, post3: 7, days: 28 }),
    pe('KLASC', 1, 'pupil_feedback', { fun: 4, learned: 4, hard: 'rekenen' })]);
  const A = E.B.newAcc_(new Date(T0 - HOUR));
  E.events().forEach((r, i) => E.B.addEvent_(A, E.B.cleanEvent_({ type: r.type, product: P, version: 'v', class: r.cls, session: r.session, eid: r.eid, data: r.data }), new Date(E.now()), i + 2));
  E.B.writeTabs_(A);
  const K = E.sheets.Klasgetallen.rows, F = E.sheets.Feedback.rows, L = E.sheets.Lessen.rows;
  assert.equal(K.length, 3); assert.deepEqual(K.slice(1).map(r => r[3]).sort(), ['les', 'terugblik']);
  assert.ok(F[1].includes('hulp van ICT') && F[1].includes('mentoren'));
  assert.ok(L[1].some(c => String(c) === 'rekenen 1'));
  const body = E.B.digest_(A, new Date(T0 - HOUR), new Date(E.now() + HOUR), false, {}).body;
  assert.match(body, /2 klasstroken \(1\/1\/0 les\/terugblik\/voormeting\)/);
});
