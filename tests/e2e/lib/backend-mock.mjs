// A stand-in for the Google Apps Script web app: runs the real backend/Code.gs (doPost, doGet) in a Node vm with an in-memory
// Sheet, CacheService and PropertiesService, as backend/tests/class-sim.test.mjs does. Installed with Playwright routing on
// script.google.com and script.googleusercontent.com, so no request ever reaches Google.
// Modes (change at any time with mock.mode = '...'):
//   ok        Code.gs answers (default)
//   redirect  like the real web app: 302 to script.googleusercontent.com/macros/echo. NOT USABLE: Playwright does not route the request
//             after a fulfilled redirect (Chromium fails it, Firefox sends it to the network). Kept for reference.
//   down      HTTP 500 with an HTML error page
//   busy      Code.gs-style {ok:false,error:'busy'} (rate limit) for POST, {error:'busy',retry:30} for GET
//   html      HTTP 200 with an HTML page (school filter block page or a Google sign-in page)
//   timeout   no answer for `delayMs` (default 30 s), then the connection times out
//   blocked   the request fails at once (school filter, DNS block): net::ERR_BLOCKED_BY_CLIENT
//   slow      Code.gs answers after `delayMs` (default 4 s)
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { REPO } from './servers.mjs';

const SRC = fs.readFileSync(REPO + '/backend/Code.gs', 'utf8');
export const GOOGLE = /^https:\/\/script\.google(usercontent)?\.com\//;

export function newBackend() {
  const rows = [['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']];
  let maxCols = 8, maxRows = 1000; // Code.gs v2.9 writes a request with one setValues below the last row (insertRowsAfter when full)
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
  // Tab interesse (action interest, Code.gs v2.7) and its mails; lessons.json is served from the repo, nothing leaves the machine.
  const interest = [], mails = [];
  const tab = rowsOf => ({
    getLastRow: () => rowsOf.length, setFrozenRows() {}, appendRow: r => { rowsOf.push(r.slice()); },
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => { const row = rowsOf[a - 1 + i] || []; return row[b - 1 + j] === undefined ? '' : row[b - 1 + j]; })),
      setValue: v => { rowsOf[a - 1][b - 1] = v; }, setValues: v => { v.forEach((row, i) => { rowsOf[a - 1 + i] = row.slice(); }); }, setNumberFormat() {}
    }
  });
  let interestTab = null;
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: n => n === 'events' ? sheet : n === 'interesse' ? interestTab : null,
      insertSheet: n => n === 'interesse' ? (interestTab = tab(interest)) : sheet, getUrl: () => 'x' }), flush() {} },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200, getContentText: () => fs.readFileSync(REPO + '/lessons.json', 'utf8') }) },
    MailApp: { getRemainingDailyQuota: () => 100, sendEmail: m => { mails.push(m); } },
    CacheService: { getScriptCache: () => ({
      get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => cache.set(k, v),
      getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])),
      putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, v) }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Utilities: { formatDate: d => d.toISOString().slice(0, 10), DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()),
      base64EncodeWebSafe: bytes => Buffer.from(bytes).toString('base64url') },
    console
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + '\nthis.__ = { doPost, doGet, readAll_ };', ctx);
  const B = ctx.__;
  return {
    rows, cache, interest, mails,
    post: text => JSON.parse(B.doPost({ postData: { contents: text } }).getContent()),
    get: params => { const out = B.doGet({ parameter: params }).getContent(); try { return JSON.parse(out); } catch { return out; } },
    // Stored events as objects (data parsed)
    events: () => rows.slice(1).map(r => ({ received: r[0], type: r[1], product: r[2], version: r[3], cls: r[4], session: r[5], data: JSON.parse(r[6] || '{}'), eid: r[7] })),
    clearCache: () => cache.clear()
  };
}

// Synthetic class: n pairs of one lesson play through (start check, every question, room, lock, end check, feedback), after a
// teacher_start for the code (Code.gs v2.9 stores pupil events only after one).
// lesson: the window.E18_LESSON object. Returns the class code.
export function seedClass(backend, lesson, { code = 'KLSAB', pairs = 4, wrongEvery = 3 } = {}) {
  const product = 'escape18-' + lesson.slug;
  let k = 0;
  const eid = () => (k++).toString(36).padStart(8, 'z').slice(-8);
  const ev = (session, type, data) => ({ type, product, version: 'test', class: code, session, eid: eid(), data });
  const batch = [ev('Teacher001', 'teacher_start', { variant: 'basis', rooms: lesson.rooms.length, lang: 'nl' })];
  for (let p = 0; p < pairs; p++) {
    const s = ('Pair' + p + 'abcdefgh').slice(0, 10);
    batch.push(ev(s, 'start', { variant: 'basis', lang: 'nl' }));
    const qa = (lesson.check.A || lesson.check.questions);
    batch.push(ev(s, 'check', { phase: 'start', form: 'A', score: 1 + (p % 2), max: qa.length, items: qa.map((q, i) => ({ q: q.id, right: i <= p % 2 })), ceil: false }));
    let n = 0;
    for (const R of lesson.rooms) {
      for (const Q of R.questions) {
        const wrong = (n++ + p) % wrongEvery === 0;
        // Route 18 v1.2: a sort puzzle logs item-bucket ids (wrong: the first item in another bucket), a spot puzzle the tapped line ids
        const sortOf = bad => Q.items.map(([i], j) => i + '-' + (bad && j === 0 ? Q.buckets.find(x => x[0] !== Q.correct[i])[0] : Q.correct[i])).sort();
        const right = Q.type === 'sort' ? sortOf(false) : Q.correct;
        const wrongChoice = Q.type === 'sort' ? sortOf(true) : Q.type === 'spot' ? [Q.lines.find(l => !Q.correct.includes(l[0]))[0]] : Q.type === 'number' ? Q.correct + 10 : Q.type === 'multi' ? [Q.options[0][0]] : (Q.options.find(o => o[0] !== Q.correct) || Q.options[0])[0];
        batch.push(ev(s, 'answer', { room: R.id, q: Q.id, choice: wrong ? wrongChoice : right, first: !wrong, tries: wrong ? 2 : 1, hint: false, sec: 40 + p }));
      }
      batch.push(ev(s, 'room', { room: R.id, sec: 300 + 10 * p }));
    }
    batch.push(ev(s, 'lock', { opened: true, sec: 1500 }));
    const qb = (lesson.check.B || lesson.check.questions);
    batch.push(ev(s, 'check', { phase: 'end', form: 'B', score: qb.length - (p % 2), max: qb.length, items: qb.map((q, i) => ({ q: q.id, right: i >= p % 2 })) }));
    batch.push(ev(s, 'end', { sec: 1600 + p }));
    batch.push(ev(s, 'pupil_feedback', { fun: 4, learned: 3 + (p % 2) }));
  }
  // Like an engine: send the batch again while the backend answers 'more' (Code.gs v2.9 writes at most 50 new events per request).
  let res = backend.post(JSON.stringify(batch));
  for (let n = 0; !res.ok && res.error === 'more' && n < 50; n++) res = backend.post(JSON.stringify(batch));
  if (!res.ok) throw new Error('seed failed ' + JSON.stringify(res));
  return code;
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Install on a BrowserContext. Returns a controller: { backend, mode, delayMs, requests, getOverride }.
export async function installGoogleMock(context, { backend = newBackend(), mode = 'ok', delayMs } = {}) {
  const m = { backend, mode, delayMs, requests: [], getOverride: null, echo: new Map(), n: 0 };
  const handler = async route => {
    const req = route.request(), url = req.url(), method = req.method();
    const rec = { at: Date.now(), method, url, mode: m.mode, body: method === 'POST' ? req.postData() : null };
    m.requests.push(rec);
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: Object.assign({ 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' }, CORS) });
    const u = new URL(url);
    if (u.hostname === 'script.googleusercontent.com' && u.pathname.startsWith('/macros/echo')) {
      const body = m.echo.get(u.searchParams.get('user_content_key')) || '{"error":"gone"}';
      return route.fulfill({ status: 200, contentType: 'application/json; charset=utf-8', headers: CORS, body });
    }
    const answer = () => {
      if (method === 'POST') return JSON.stringify(m.backend.post(rec.body || ''));
      const params = Object.fromEntries(u.searchParams.entries());
      if (m.getOverride) return typeof m.getOverride === 'function' ? JSON.stringify(m.getOverride(params)) : JSON.stringify(m.getOverride);
      const out = m.backend.get(params); return typeof out === 'string' ? out : JSON.stringify(out);
    };
    switch (m.mode) {
      case 'blocked': rec.result = 'blocked'; return route.abort('blockedbyclient');
      case 'timeout': await sleep(m.delayMs || 30000); rec.result = 'timedout'; return route.abort('timedout').catch(() => {});
      case 'down': rec.result = 500; return route.fulfill({ status: 500, contentType: 'text/html', headers: CORS, body: '<html><body>Google Apps Script: Service unavailable</body></html>' });
      case 'html': rec.result = 'html'; return route.fulfill({ status: 200, contentType: 'text/html', headers: CORS, body: '<!doctype html><title>Toegang geblokkeerd</title><h1>Deze website is geblokkeerd door het schoolnetwerk</h1>' });
      case 'busy': rec.result = 'busy'; return route.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: method === 'POST' ? '{"ok":false,"error":"busy","ignored":0}' : '{"error":"busy","retry":30}' });
      case 'slow': await sleep(m.delayMs || 4000); break;
      case 'redirect': {
        const body = answer(), key = 'k' + (++m.n);
        m.echo.set(key, body); rec.result = 302;
        return route.fulfill({ status: 302, headers: Object.assign({ Location: 'https://script.googleusercontent.com/macros/echo?user_content_key=' + key + '&lib=x' }, CORS) });
      }
    }
    const body = answer(); rec.result = 200; rec.response = body;
    return route.fulfill({ status: 200, contentType: 'application/json; charset=utf-8', headers: CORS, body });
  };
  await context.route(GOOGLE, handler);
  m.posts = () => m.requests.filter(r => r.method === 'POST');
  m.gets = () => m.requests.filter(r => r.method === 'GET');
  m.postedEvents = () => m.posts().flatMap(r => { try { const x = JSON.parse(r.body || '[]'); return Array.isArray(x) ? x : [x]; } catch { return []; } });
  return m;
}
