// Simulated class against backend/Code.gs (v2.6, v2.9: teacher_start first, one setValues per request) with an in-memory Sheet and CacheService.
// 30 pairs send at the same time; answers and requests get lost on the way; the client (like the engine) keeps a batch until it
// gets ok:true and sends it again. Checks: every event ends up counted exactly once. Run: node --test backend/tests/class-sim.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const REPO = new URL('../../', import.meta.url).pathname;
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');

function env() {
  const rows = [['received', 'type', 'product', 'version', 'class', 'session', 'data']]; // the live sheet has 7 columns today
  let maxCols = 7, maxRows = 1000; // a new Sheet has 1000 rows; v2.9 adds rows with insertRowsAfter before one setValues
  const cell = (r, c) => { const row = rows[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; };
  const sheet = {
    getLastRow: () => rows.length, getMaxColumns: () => maxCols, insertColumnsAfter: (c, n) => { maxCols += n; },
    getMaxRows: () => maxRows, insertRowsAfter: (r, n) => { maxRows += n; },
    appendRow: r => { rows.push(r.slice()); }, setFrozenRows() {},
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b), setValue: v => { rows[a - 1][b - 1] = v; }, setNumberFormat() {},
      setValues: v => { if (a - 1 + v.length > maxRows) throw new Error('outside the sheet'); v.forEach((row, i) => { rows[a - 1 + i] = row.slice(); }); }
    }
  };
  const cache = new Map(), props = new Map();
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => n === 'events' ? sheet : null, getUrl: () => 'x' }), flush() {} },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({
      get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => cache.set(k, v),
      getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])),
      putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, v) }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Utilities: { formatDate: d => d.toISOString().slice(0, 10) },
    console
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__ = { doPost, readAll_, HEAD };', ctx);
  return { B: ctx.__, rows, cache, maxCols: () => maxCols, maxRows: () => maxRows };
}

const ALPH = 'abcdefghijklmnopqrstuvwxyz0123456789';
const rnd = seed => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; // deterministic
const eid = r => Array.from({ length: 8 }, () => ALPH[Math.floor(r() * 36)]).join('');

test('30 pairs at once, lost requests and lost answers: every event counted exactly once', () => {
  const { B, rows, cache, maxCols, maxRows } = env();
  const r = rnd(42);
  // v2.9: pupil events count only after a teacher_start for their class code
  const ts = JSON.parse(B.doPost({ postData: { contents: JSON.stringify([{ type: 'teacher_start', product: 'escape18-route-18', version: 'v', class: 'KLASA', session: 'Teacher001', eid: 'teach001', data: { variant: 'basis', rooms: 3 } }]) } }).getContent());
  assert.equal(ts.ok, true); assert.equal(ts.stored, 1);
  const pairs = Array.from({ length: 30 }, (_, i) => ({ session: ('Pair' + String(i).padStart(2, '0') + 'xxxx').slice(0, 10), queue: [] }));
  let all = 0;
  pairs.forEach(p => { for (let k = 0; k < 5; k++) { p.queue.push({ type: 'answer', product: 'escape18-route-18', version: 'v', class: 'KLASA', session: p.session, eid: eid(r), data: { room: 'kaart', q: 'q' + k, first: k % 2 === 0 } }); all++; } });
  let rounds = 0, sends = 0, lostReq = 0, lostAns = 0, dupAcked = 0;
  while (pairs.some(p => p.queue.length) && rounds < 50) {
    rounds++;
    if (rounds === 3) cache.clear(); // like a cache that expired or two server instances racing: repeats now reach the Sheet
    for (const p of pairs) {            // all 30 send in the same round
      if (!p.queue.length) continue;
      const batch = p.queue.slice(0, 3); sends++;
      if (r() < 0.10) { lostReq++; continue; }                     // request never arrives
      const res = JSON.parse(B.doPost({ postData: { contents: JSON.stringify(batch) } }).getContent());
      assert.equal(res.ok, true, JSON.stringify(res));
      assert.equal(res.stored + res.dup, batch.length);
      dupAcked += res.dup;
      if (r() < 0.18) { lostAns++; continue; }                     // stored, but the answer is lost: the pair sends again
      const done = new Set(batch.map(x => x.eid)); p.queue = p.queue.filter(x => !done.has(x.eid));
    }
  }
  assert.ok(pairs.every(p => !p.queue.length), 'every pair got a receipt for every event');
  const stored = rows.slice(1).filter(x => x[1] !== 'teacher_start').map(x => x[7]);
  assert.equal(new Set(stored).size, all, 'every eid is in the Sheet');
  const A = B.readAll_();
  assert.equal(A.events, all + 1, 'read back: each event counted once (plus the teacher_start)');
  assert.ok(maxRows() >= rows.length, 'rows added before each setValues');
  assert.equal(A.dups, stored.length - all, 'repeats that reached the Sheet are counted as dups, not as events');
  assert.ok(maxCols() >= 8 && rows[0][7] === 'eid', 'eid column added with a header');
  console.log(JSON.stringify({ pairs: 30, events: all, rounds, sends, lostRequests: lostReq, lostAnswers: lostAns, droppedAtDoPost: dupAcked, repeatRowsInSheet: stored.length - all }));
});

test('a batch with an invalid event still gets a receipt (the engine must not resend it forever)', () => {
  const { B } = env();
  const res = JSON.parse(B.doPost({ postData: { contents: JSON.stringify([{ type: 'nope' }, { type: 'teacher_start', product: 'escape18-route-18', version: 'v', class: 'KLASA', session: 'Teacher001', eid: 'teach001', data: { variant: 'a' } },
    { type: 'start', product: 'escape18-route-18', version: 'v', class: 'KLASA', session: 'AbCdEfGh12', eid: 'abcd1234', data: { variant: 'a' } }]) } }).getContent());
  assert.equal(res.ok, true); assert.equal(res.stored, 2); assert.equal(res.ignored, 1);
});
