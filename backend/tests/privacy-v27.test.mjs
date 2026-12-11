// Backend v2.7 privacy checks (3 Dec 2026), in-memory Sheet like class-sim.test.mjs. Run: node --test backend/tests/privacy-v27.test.mjs
// (1) the class summary is only available up to CLASS_DAYS after the last row of that class; (2) dailyJob wipes teacher free text
// TEXT_DAYS after receipt and leaves the rest; (3) the weekly digest carries no free text; (4) the receipt says v 2.11 (since 11 Dec 2026).
// v2.8 (4 Dec 2026): feedback pay, decider and quote are kept, checked, wiped (decider) and shown without the decider text in the digest.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const REPO = new URL('../../', import.meta.url).pathname;
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');
const DAY = 86400000;

function env(nowIso) {
  const rows = [['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']];
  const cell = (r, c) => { const row = rows[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; };
  const sheet = {
    getLastRow: () => rows.length, getMaxColumns: () => 26, insertColumnsAfter() {}, getMaxRows: () => Math.max(1000, rows.length), insertRowsAfter() {},
    appendRow: r => { rows.push(r.slice()); }, setFrozenRows() {},
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {}, setValue() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b), setValue: v => { rows[a - 1][b - 1] = v; }, setNumberFormat() {},
      setValues: v => { v.forEach((row, i) => { rows[a - 1 + i] = row.slice(); }); }
    }
  };
  const cache = new Map(), props = new Map([['TEXT_COLS_V26', '1']]);
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => n === 'events' ? sheet : null, getUrl: () => 'x' }), flush() {} },
    CacheService: { getScriptCache: () => ({ get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => cache.set(k, v),
      getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])), putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, v) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'x@example.org' }) },
    Utilities: { formatDate: d => d.toISOString().slice(0, 10) },
    console
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__ = { doPost, doGet, computeClass_, purgeText_, newAcc_, addEvent_, digest_, cleanEvent_, CLASS_DAYS, TEXT_DAYS, BACKEND_V };', ctx);
  let now = new Date(nowIso);
  ctx.now_ = () => new Date(now);
  return { B: ctx.__, rows, setNow: iso => { now = new Date(iso); } };
}
const sess = i => ('Pair' + String(i).padStart(2, '0') + 'xxxx').slice(0, 10);
const ev = (i, k) => ({ type: 'answer', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: sess(i), eid: ('e' + i + 'k' + k + 'zzzzzz').slice(0, 8),
  data: { room: 'kaart', q: 'q' + k, choice: 'a', first: true, tries: 1, hint: false, sec: 20 } });
const post = (B, batch) => JSON.parse(B.doPost({ postData: { contents: JSON.stringify(batch) } }).getContent());

const start = code => ({ type: 'teacher_start', product: 'escape18-route-18', version: 'v', class: code, session: 'Teacher001', eid: ('ts' + code + 'zzzz').slice(0, 8).toLowerCase(), data: { variant: 'basis', rooms: 3 } });

test('receipt carries v 2.11', () => {
  const { B } = env('2026-12-14T10:00:00Z');
  const r = post(B, [start('KLASB'), ev(0, 0)]);
  assert.equal(r.ok, true); assert.equal(r.stored, 2); assert.equal(r.v, '2.11'); assert.equal(B.BACKEND_V, '2.11');
});

test('class summary until CLASS_DAYS after the last row, then expired', () => {
  const { B, setNow } = env('2026-12-14T10:00:00Z');
  post(B, [start('KLASB')]);
  for (let i = 0; i < 4; i++) post(B, [0, 1, 2].map(k => ev(i, k)));
  assert.equal(B.CLASS_DAYS, 30);
  assert.equal(B.computeClass_('KLASB', '').enough, true, 'on the day of the lesson');
  setNow(new Date(Date.parse('2026-12-14T10:00:00Z') + 29 * DAY).toISOString());
  assert.equal(B.computeClass_('KLASB', '').enough, true, 'after 29 days');
  setNow(new Date(Date.parse('2026-12-14T10:00:00Z') + 31 * DAY).toISOString());
  const r = B.computeClass_('KLASB', '');
  assert.equal(r.enough, false); assert.equal(r.expired, true); assert.equal(r.code, undefined, 'no numbers after the limit');
});

test('dailyJob purge: free text older than TEXT_DAYS wiped, the rest kept, newer text kept', () => {
  const { B, rows, setNow } = env('2026-12-14T10:00:00Z');
  const fb = (worked, notworked) => ({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: '48273', session: 'Teacher001', eid: null, data: { again: 'ja', used: 'heel', pupils: 24, minutes: 45, worked, notworked } });
  post(B, [Object.assign(fb('De kamers werkten goed', 'Te weinig tijd'), { eid: 'fbold001' })]);
  setNow('2027-02-01T10:00:00Z');
  post(B, [Object.assign(fb('Nieuw: prima', ''), { eid: 'fbnew001' })]);
  setNow(new Date(Date.parse('2026-12-14T10:00:00Z') + 91 * DAY).toISOString());
  assert.equal(B.TEXT_DAYS, 90);
  assert.equal(B.purgeText_(), 1);
  const old = JSON.parse(rows[1][6]), neu = JSON.parse(rows[2][6]);
  assert.deepEqual([old.worked, old.notworked, old.again, old.pupils], ['', '', 'ja', 24]);
  assert.equal(neu.worked, 'Nieuw: prima');
  assert.equal(B.purgeText_(), 0, 'running again changes nothing');
  assert.ok(B.cleanEvent_({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: '48273', session: 'Teacher001', data: old }), 'a wiped row still reads');
});

test('weekly digest has no teacher free text', () => {
  const { B } = env('2027-01-06T10:00:00Z');
  const A = B.newAcc_(new Date('2027-01-01T00:00:00Z'));
  const e = B.cleanEvent_({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: 'ABCDE', session: 'Abcdefgh12', data: { again: 'ja', used: 'heel', pupils: 24, minutes: 45, worked: 'Geheime zin over kamer twee', notworked: 'Nog een zin' } });
  B.addEvent_(A, e, new Date('2027-01-05T10:00:00Z'), 9);
  const text = String(B.digest_(A, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-06T10:00:00Z'), false, {}).body || B.digest_(A, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-06T10:00:00Z'), false, {}));
  assert.ok(!/Geheime zin|Nog een zin/.test(text), 'no free text in the mail');
  assert.ok(/tab Feedback/.test(text), 'points to the tab');
});

const FB = data => ({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: 'ABCDE', session: 'Abcdefgh12', data });

test('v2.8 feedback: pay, decider and quote kept when valid, dropped when not', () => {
  const { B } = env('2026-12-14T10:00:00Z');
  const ok = B.cleanEvent_(FB({ again: 'ja', used: 'heel', pupils: 24, minutes: 45, pay: '150', decider: 'De teamleider, mail t.jansen@school.nl', quote: true }));
  assert.equal(ok.data.pay, '150'); assert.equal(ok.data.quote, true);
  assert.equal(ok.data.decider, 'De teamleider, mail [e-mailadres weggehaald]');
  for (const p of ['150', '300', 'niet', 'weetniet']) assert.equal(B.cleanEvent_(FB({ used: 'heel', pay: p })).data.pay, p);
  const bad = B.cleanEvent_(FB({ used: 'heel', pay: 'veel', quote: 'ja', decider: 7 }));
  assert.deepEqual([bad.data.pay, bad.data.quote, bad.data.decider], [undefined, undefined, undefined]);
  assert.equal(B.cleanEvent_(FB({ used: 'heel', decider: 'x'.repeat(300) })).data.decider.length, 120);
});

test('v2.8 purge: decider is free text and is wiped after TEXT_DAYS, also when the two boxes are empty', () => {
  const { B, rows, setNow } = env('2026-12-14T10:00:00Z');
  post(B, [Object.assign(FB({ again: 'ja', used: 'heel', pupils: 24, minutes: 45, worked: '', notworked: '', pay: '300', decider: 'sectie economie', quote: true }), { eid: 'fbdec001' })]);
  setNow(new Date(Date.parse('2026-12-14T10:00:00Z') + 91 * DAY).toISOString());
  assert.equal(B.purgeText_(), 1);
  const d = JSON.parse(rows[1][6]);
  assert.deepEqual([d.decider, d.pay, d.quote, d.again], ['', '300', true, 'ja']);
  assert.equal(B.purgeText_(), 0, 'running again changes nothing');
});

test('v2.8 digest: pay and quote shown, the decider text not', () => {
  const { B } = env('2027-01-06T10:00:00Z');
  const A = B.newAcc_(new Date('2027-01-01T00:00:00Z'));
  B.addEvent_(A, B.cleanEvent_(FB({ again: 'ja', used: 'heel', pupils: 24, minutes: 45, pay: '150', decider: 'Geheime rol', quote: true })), new Date('2027-01-05T10:00:00Z'), 9);
  const d = B.digest_(A, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-06T10:00:00Z'), false, {});
  const text = String(d.body || d);
  assert.ok(/betalen: 150 euro per jaar/.test(text) && /citaat mag/.test(text));
  assert.ok(!/Geheime rol/.test(text), 'no decider text in the mail');
});

// v2.10 (4 Dec 2026, pilot feedback): second, colleague and hard are fixed choices; anything else is dropped, never stored as text.
test('v2.10: feedback.second, feedback.colleague and pupil_feedback.hard are kept only as fixed choices', () => {
  const { B, rows } = env('2026-12-14T10:00:00Z');
  const fb = (eid, data) => ({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: 'Teacher001', eid, data });
  const pf = (i, data) => ({ type: 'pupil_feedback', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: sess(i), eid: ('pf' + i + 'zzzzzz').slice(0, 8), data });
  post(B, [start('KLASB'), fb('fbok0001', { again: 'ja', used: 'heel', second: 'ict', colleague: 'mentoren' }), pf(1, { fun: 4, learned: 5, hard: 'rekenen' })]);
  post(B, [fb('fbbad001', { again: 'ja', used: 'heel', second: 'Jan de Vries', colleague: 'meneer Jansen' }), pf(2, { fun: 3, learned: 3, hard: 'heel moeilijk allemaal' })]);
  const data = t => rows.slice(1).filter(r => r[1] === t).map(r => JSON.parse(r[6]));
  const f = data('feedback'), p = data('pupil_feedback');
  assert.equal(f[0].second, 'ict'); assert.equal(f[0].colleague, 'mentoren'); assert.equal(p[0].hard, 'rekenen');
  const all = JSON.stringify(rows);
  assert.ok(!/Jan de Vries|Jansen|heel moeilijk/.test(all), 'no free text from second, colleague or hard reaches the Sheet');
});

test('v2.10: answer.right and room.clue are kept for the item analysis; wrong types are dropped', () => {
  const { B, rows } = env('2026-12-14T10:00:00Z');
  const a = (eid, extra) => Object.assign(ev(1, 0), { eid }, { data: Object.assign({ room: 'kaart', q: 'q0', choice: 'a', first: false, tries: 2, hint: false, sec: 20 }, extra) });
  const rm = (eid, clue) => ({ type: 'room', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: sess(1), eid, data: { room: 'kaart', sec: 90, clue } });
  post(B, [start('KLASB'), a('ansright', { right: false }), rm('roomclu1', 2), a('ansbadr1', { right: 'ja' }), rm('roomclu2', 7)]);
  const data = t => rows.slice(1).filter(r => r[1] === t).map(r => JSON.parse(r[6]));
  const an = data('answer'), ro = data('room');
  assert.equal(an.find(x => 'right' in x).right, false); assert.equal(ro.find(x => 'clue' in x).clue, 2);
  assert.ok(!an.some(x => x.right === 'ja') && !ro.some(x => x.clue === 7), 'wrong types never reach the Sheet');
});

test('v2.10: check items keep choice and ctl; tally is stored under a Nee code and refused when a count exceeds the pairs', () => {
  const { B, rows } = env('2026-12-14T10:00:00Z');
  const chk = { type: 'check', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: sess(1), eid: 'chkitm01',
    data: { phase: 'start', form: 'A', score: 1, max: 4, items: [{ q: 'C1', right: true, choice: 'b' }, { q: 'XA', right: false, choice: 'Jan de Vries', ctl: true }] } };
  const tally = (eid, cls, data) => ({ type: 'tally', product: 'escape18-route-18', version: 'v', class: cls, session: 'Teacher001', eid, data });
  post(B, [start('KLASB'), chk, tally('tallyok1', '48213', { moment: 'les', pairs: 12, pre3: 3, post3: 9, xpre: 4, xpost: 5 }), tally('tallybd1', '48213', { moment: 'les', pairs: 5, post3: 9 })]);
  const data = t => rows.slice(1).filter(r => r[1] === t).map(r => JSON.parse(r[6]));
  const it = data('check')[0].items;
  assert.equal(it[0].choice, 'b'); assert.equal(it[1].ctl, true); assert.ok(!('choice' in it[1]), 'a choice that is not an option id is dropped');
  const tl = data('tally');
  assert.equal(tl.length, 1, 'only the valid tally is stored'); assert.equal(tl[0].post3, 9); assert.equal(tl[0].pairs, 12);
});

test('a plain GET names the backend version, so a deploy can be checked by opening the /exec URL', () => {
  const { B } = env('2026-12-14T10:00:00Z');
  assert.equal(B.doGet({ parameter: {} }).getContent(), 'Escape 18 results endpoint v' + B.BACKEND_V);
});
