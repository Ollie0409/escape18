// Letter links (action visit, Code.gs v2.11) and the optional letter code on interest: Code.gs in a vm with an in-memory Sheet.
// Run: node --test backend/tests/visit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const REPO = new URL('../../', import.meta.url).pathname;
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');
const LESSONS = fs.readFileSync(REPO + 'lessons.json', 'utf8');

function makeSheet(head) {
  const rows = head ? [head.slice()] : [];
  const cell = (r, c) => { const row = rows[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; };
  return {
    rows, getLastRow: () => rows.length, setFrozenRows() {}, appendRow: r => { rows.push(r.slice()); },
    deleteRows: (start, n) => { rows.splice(start - 1, n); },
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b), setValue: v => { rows[a - 1][b - 1] = v; },
      setValues: v => { v.forEach((row, i) => { rows[a - 1 + i] = row.slice(); }); }, setNumberFormat() {}
    }
  };
}
function env(opts = {}) {
  const sheets = { events: makeSheet(['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']) };
  if (opts.oldInterest) sheets.interesse = makeSheet(['received', 'email', 'school', 'lesson', 'newsletter', 'mail_sent']);
  const cache = new Map(), props = new Map(), mails = [];
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = makeSheet(null)), getUrl: () => 'x' }), flush() {} },
    CacheService: { getScriptCache: () => ({ get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => cache.set(k, String(v)),
      getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])), putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, v) }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200, getContentText: () => LESSONS }) },
    MailApp: { getRemainingDailyQuota: () => 100, sendEmail: m => { mails.push(m); } },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Utilities: { DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()),
      base64EncodeWebSafe: bytes => Buffer.from(bytes).toString('base64url'),
      formatDate: d => d.toISOString().slice(0, 10) },
    Logger: { log() {} }, console, crypto: undefined, __T: Date.parse('2026-12-11T10:00:00Z')
  };
  ctx.crypto = undefined;
  vm.createContext(ctx);
  vm.runInContext(src + '\nnow_ = function () { return new Date(__T); };\nthis.__ = { doPost, purgeVisits_, purgeInterest_, BACKEND_V, VISIT_PER_DAY };', ctx);
  const post = body => JSON.parse(ctx.__.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
  return { B: ctx.__, post, sheets, mails, cache, setTime: iso => { ctx.__T = Date.parse(iso); }, rows: () => (sheets.brieven ? sheets.brieven.rows.slice(1) : []) };
}
import crypto from 'node:crypto';

test('valid visit: one row with day, code and page only', () => {
  const E = env();
  const r = E.post({ action: 'visit', s: 'YWB82', page: '/', ip: '1.2.3.4', ua: 'x', note: 'Jansen' });
  assert.deepEqual(r, { ok: true, counted: true, action: 'visit' });
  assert.deepEqual([...E.sheets.brieven.rows[0]], ['date', 'code', 'page']);
  assert.deepEqual(E.rows().map(r => [...r]), [['2026-12-11', 'YWB82', '/']]);
  assert.equal(E.rows()[0].length, 3);
  assert.equal(E.B.BACKEND_V, '2.12');
  assert.equal(E.sheets.events.rows.length, 1, 'no event stored');
});

test('invalid codes are refused and nothing is stored', () => {
  const E = env();
  for (const s of ['ywb82', 'YWB8', 'YWB822', 'YWB 2', 'YWB8-', 'ÉWB82', '', null, 12345, ['YWB82'], { a: 1 }, undefined, 'YWB82\n']) {
    const r = E.post({ action: 'visit', s, page: '/' });
    assert.deepEqual(r, { ok: false, error: 'code', action: 'visit' }, JSON.stringify(s));
  }
  assert.equal(E.rows().length, 0);
});

test('page allow-list', () => {
  const E = env();
  for (const page of ['/', '/docenten/', '/lessen.html', '/pilot.html', '/start/havo-vwo.html', '/start/vmbo.html', '/start/mbo.html']) assert.equal(E.post({ action: 'visit', s: 'AB123', page }).ok, true, page);
  for (const page of ['/les/verzekerd.html', '/escape18/', 'https://evil.example/', '', null, undefined, '/docenten', '/../x', 5, '/start/', '/start/havo-vwo']) {
    assert.deepEqual(E.post({ action: 'visit', s: 'AB123', page }), { ok: false, error: 'page', action: 'visit' }, JSON.stringify(page));
  }
  assert.equal(E.rows().length, 7);
});

test('honeypot: answered like a success, nothing stored', () => {
  const E = env();
  assert.deepEqual(E.post({ action: 'visit', s: 'YWB82', page: '/', website: 'http://spam' }), { ok: true, action: 'visit' });
  assert.equal(E.rows().length, 0);
});

test('daily cap for everyone together', () => {
  const E = env();
  for (let i = 0; i < E.B.VISIT_PER_DAY; i++) E.cache.set('vd:2026-12-11', String(i + 1));
  const r = E.post({ action: 'visit', s: 'YWB82', page: '/' });
  assert.deepEqual(r, { ok: true, counted: false, action: 'visit' });
  assert.equal(E.rows().length, 0);
  E.setTime('2026-12-12T10:00:00Z');
  assert.equal(E.post({ action: 'visit', s: 'YWB82', page: '/' }).counted, true);
});

test('retention: rows older than 12 months are deleted, newer ones stay', () => {
  const E = env();
  E.setTime('2025-11-30T10:00:00Z'); E.post({ action: 'visit', s: 'OLD01', page: '/' });
  E.setTime('2025-12-20T10:00:00Z'); E.post({ action: 'visit', s: 'MID02', page: '/' });
  E.setTime('2026-12-10T10:00:00Z'); E.post({ action: 'visit', s: 'NEW03', page: '/docenten/' });
  E.setTime('2026-12-11T10:00:00Z');
  assert.equal(E.B.purgeVisits_(), 1);
  assert.deepEqual(E.rows().map(r => r[1]), ['MID02', 'NEW03']);
  assert.equal(E.B.purgeVisits_(), 0);
});

test('retention without the tab is a no-op', () => { assert.equal(env().B.purgeVisits_(), 0); });

const ask = (over = {}) => Object.assign({ action: 'interest', lesson: 'verzekerd', email: 'docent@school.nl', school: 'Het Lyceum', newsletter: false, website: '' }, over);

test('interest with a valid code stores it in the 7th column', () => {
  const E = env();
  assert.equal(E.post(ask({ s: 'YWB82' })).ok, true);
  assert.deepEqual([...E.sheets.interesse.rows[0]], ['received', 'email', 'school', 'lesson', 'newsletter', 'mail_sent', 'code']);
  assert.equal(E.sheets.interesse.rows[1][6], 'YWB82');
  assert.equal(E.sheets.interesse.rows[1][5], 'ja');
});

test('old client (no s) and invalid s: request works as before, no code stored', () => {
  const E = env();
  assert.deepEqual(E.post(ask()), { ok: true, sent: true, action: 'interest' });
  assert.equal(E.sheets.interesse.rows[1].length, 6);
  const E2 = env();
  assert.equal(E2.post(ask({ s: 'bad!' })).ok, true);
  assert.equal(E2.post(ask({ s: 'bad!', email: 'b@school.nl', lesson: 'route-18' })).ok, true);
  assert.equal(E2.sheets.interesse.rows[1].length, 6); assert.equal(E2.sheets.interesse.rows[2].length, 6);
  assert.equal(E2.mails.length, 2);
});

test('interest sheet from before v2.11 gets the header code', () => {
  const E = env({ oldInterest: true });
  E.post(ask({ s: 'YWB82' }));
  assert.equal(E.sheets.interesse.rows[0][6], 'code');
  assert.equal(E.sheets.interesse.rows[1][6], 'YWB82');
});

test('an older backend answer is detectable: unknown action does not carry action visit (client rule), this one always does', () => {
  const E = env();
  for (const b of [{ action: 'visit', s: 'bad', page: '/' }, { action: 'visit', s: 'YWB82', page: '/x' }, { action: 'visit', s: 'YWB82', page: '/' }])
    assert.equal(E.post(b).action, 'visit');
});
