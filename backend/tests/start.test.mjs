// Start pages (action start, Code.gs v2.12): Code.gs in a vm with an in-memory Sheet.
// Run: node --test backend/tests/start.test.mjs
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
  vm.runInContext(src + '\nnow_ = function () { return new Date(__T); };\nthis.__ = { doPost, purgeStarts_, purgeVisits_, BACKEND_V, START_PER_DAY, START_PAGES };', ctx);
  const post = body => JSON.parse(ctx.__.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
  return { B: ctx.__, post, sheets, mails, cache, setTime: iso => { ctx.__T = Date.parse(iso); }, rows: () => (sheets.start ? sheets.start.rows.slice(1) : []) };
}
import crypto from 'node:crypto';


const P = '/start/havo-vwo.html';

test('valid start: one row with day, page and lesson slug only', () => {
  const E = env();
  const r = E.post({ action: 'start', page: P, lesson: 'eerste-maand', s: 'YWB82', id: 'abc', ip: '1.2.3.4', ua: 'x', note: 'Jansen' });
  assert.deepEqual(r, { ok: true, counted: true, action: 'start' });
  assert.deepEqual([...E.sheets.start.rows[0]], ['date', 'page', 'lesson']);
  assert.deepEqual(E.rows().map(r => [...r]), [['2026-12-11', P, 'eerste-maand']]);
  assert.equal(E.rows()[0].length, 3, 'a letter code or any other field is never stored');
  assert.equal(E.B.BACKEND_V, '2.12');
  assert.equal(E.sheets.events.rows.length, 1, 'no event stored');
  assert.equal(E.sheets.brieven, undefined, 'the tab brieven is not touched');
});

test('all three start pages are accepted, anything else is refused', () => {
  const E = env();
  for (const page of E.B.START_PAGES) assert.equal(E.post({ action: 'start', page, lesson: 'verzekerd' }).ok, true, page);
  assert.deepEqual([...E.B.START_PAGES], ['/start/havo-vwo.html', '/start/vmbo.html', '/start/mbo.html']);
  for (const page of ['/', '/docenten/', '/start/', '/start/jaarplan-blad.html', '/start/havo-vwo', 'https://evil.example/', '', null, undefined, 5, ['/start/mbo.html']])
    assert.deepEqual(E.post({ action: 'start', page, lesson: 'verzekerd' }), { ok: false, error: 'page', action: 'start' }, JSON.stringify(page));
  assert.equal(E.rows().length, 3);
});

test('lesson must be a live slug of lessons.json: no free text reaches the Sheet', () => {
  const E = env();
  for (const lesson of ['neples', 'Eerste-Maand', 'Jansen van het Lyceum', '../x', '', null, undefined, 7, ['verzekerd'], { a: 1 }, 'a'.repeat(60)])
    assert.equal(E.post({ action: 'start', page: P, lesson }).ok, false, JSON.stringify(lesson));
  assert.equal(E.rows().length, 0);
  assert.equal(E.post({ action: 'start', page: P, lesson: 'je-eerste-maand-vmbo' }).ok, true);
});

test('honeypot: answered like a success, nothing stored', () => {
  const E = env();
  assert.deepEqual(E.post({ action: 'start', page: P, lesson: 'verzekerd', website: 'http://spam' }), { ok: true, action: 'start' });
  assert.equal(E.rows().length, 0);
});

test('daily cap for everyone together', () => {
  const E = env();
  E.cache.set('sd:2026-12-11', String(E.B.START_PER_DAY));
  assert.deepEqual(E.post({ action: 'start', page: P, lesson: 'verzekerd' }), { ok: true, counted: false, action: 'start' });
  assert.equal(E.rows().length, 0);
  E.setTime('2026-12-12T10:00:00Z');
  assert.equal(E.post({ action: 'start', page: P, lesson: 'verzekerd' }).counted, true);
});

test('retention: rows older than 12 months are deleted, newer ones stay', () => {
  const E = env();
  E.setTime('2025-11-30T10:00:00Z'); E.post({ action: 'start', page: P, lesson: 'verzekerd' });
  E.setTime('2025-12-20T10:00:00Z'); E.post({ action: 'start', page: P, lesson: 'op-kamers' });
  E.setTime('2026-12-10T10:00:00Z'); E.post({ action: 'start', page: '/start/mbo.html', lesson: 'studiefinanciering-mbo' });
  E.setTime('2026-12-11T10:00:00Z');
  assert.equal(E.B.purgeStarts_(), 1);
  assert.deepEqual(E.rows().map(r => r[2]), ['op-kamers', 'studiefinanciering-mbo']);
  assert.equal(E.B.purgeStarts_(), 0);
});

test('retention without the tab is a no-op', () => { assert.equal(env().B.purgeStarts_(), 0); });

test('visit and start are separate: a start page visit with a letter code still goes to brieven', () => {
  const E = env();
  assert.deepEqual(E.post({ action: 'visit', s: 'YWB82', page: '/start/vmbo.html' }), { ok: true, counted: true, action: 'visit' });
  assert.equal(E.sheets.brieven.rows.length, 2);
  assert.equal(E.rows().length, 0);
});
