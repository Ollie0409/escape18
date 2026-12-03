// Backend v2.7 privacy checks (3 Dec 2026), in-memory Sheet like class-sim.test.mjs. Run: node --test backend/tests/privacy-v27.test.mjs
// (1) the class summary is only available up to CLASS_DAYS after the last row of that class; (2) dailyJob wipes teacher free text
// TEXT_DAYS after receipt and leaves the rest; (3) the weekly digest carries no free text; (4) the receipt says v 2.7.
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
    getLastRow: () => rows.length, getMaxColumns: () => 26, insertColumnsAfter() {},
    appendRow: r => { rows.push(r.slice()); }, setFrozenRows() {},
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {}, setValue() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b), setValue: v => { rows[a - 1][b - 1] = v; }, setNumberFormat() {}
    }
  };
  const cache = new Map(), props = new Map([['TEXT_COLS_V26', '1']]);
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => n === 'events' ? sheet : null, getUrl: () => 'x' }) },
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
  vm.runInContext(src + '\nthis.__ = { doPost, computeClass_, purgeText_, newAcc_, addEvent_, digest_, cleanEvent_, CLASS_DAYS, TEXT_DAYS, BACKEND_V };', ctx);
  let now = new Date(nowIso);
  ctx.now_ = () => new Date(now);
  return { B: ctx.__, rows, setNow: iso => { now = new Date(iso); } };
}
const sess = i => ('Pair' + String(i).padStart(2, '0') + 'xxxx').slice(0, 10);
const ev = (i, k) => ({ type: 'answer', product: 'escape18-route-18', version: 'v', class: 'KLASB', session: sess(i), eid: ('e' + i + 'k' + k + 'zzzzzz').slice(0, 8),
  data: { room: 'kaart', q: 'q' + k, choice: 'a', first: true, tries: 1, hint: false, sec: 20 } });
const post = (B, batch) => JSON.parse(B.doPost({ postData: { contents: JSON.stringify(batch) } }).getContent());

test('receipt carries v 2.7', () => {
  const { B } = env('2026-12-14T10:00:00Z');
  const r = post(B, [ev(0, 0)]);
  assert.equal(r.ok, true); assert.equal(r.v, '2.7'); assert.equal(B.BACKEND_V, '2.7');
});

test('class summary until CLASS_DAYS after the last row, then expired', () => {
  const { B, setNow } = env('2026-12-14T10:00:00Z');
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
