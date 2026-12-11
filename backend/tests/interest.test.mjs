// "Ik wil meer weten" (action interest, Code.gs v2.7) without Google: Code.gs in a vm with an in-memory Sheet, CacheService,
// LockService, UrlFetchApp (serves the repo's lessons.json) and MailApp. Run: node --test backend/tests/interest.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const REPO = new URL('../../', import.meta.url).pathname;
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');
const LESSONS = fs.readFileSync(REPO + 'lessons.json', 'utf8');
const SLUGS = JSON.parse(LESSONS).lessons.map(l => l.slug);

function makeSheet(head) {
  const rows = head ? [head.slice()] : [];
  const cell = (r, c) => { const row = rows[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; };
  return {
    rows,
    getLastRow: () => rows.length, getMaxColumns: () => 8, insertColumnsAfter() {}, setFrozenRows() {},
    getMaxRows: () => Math.max(1000, rows.length), insertRowsAfter() {},
    appendRow: r => { rows.push(r.slice()); },
    deleteRows: (start, n) => { rows.splice(start - 1, n); },
    deleteRow: r => { rows.splice(r - 1, 1); },
    getRange: (a, b, c, d) => typeof a === 'string' ? { setNumberFormat() {} } : {
      getValues: () => Array.from({ length: c || 1 }, (_, i) => Array.from({ length: d || 1 }, (_, j) => cell(a + i, b + j))),
      getValue: () => cell(a, b),
      setValue: v => { rows[a - 1][b - 1] = v; },
      setValues: v => { v.forEach((row, i) => { rows[a - 1 + i] = row.slice(); }); },
      setNumberFormat() {}
    }
  };
}

function env(opts = {}) {
  const sheets = { events: makeSheet(['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']) };
  const cache = new Map(), props = new Map(Object.entries(opts.props || {}));
  const mails = [], fetches = [];
  let quota = opts.quota == null ? 100 : opts.quota;
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: n => sheets[n] || null,
      insertSheet: n => (sheets[n] = makeSheet(null)),
      getUrl: () => 'x' }), flush() {} },
    CacheService: { getScriptCache: () => ({
      get: k => cache.has(k) ? cache.get(k) : null, put: (k, v) => cache.set(k, String(v)),
      getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])),
      putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.has(k) ? props.get(k) : null, setProperty: (k, v) => props.set(k, v) }) },
    UrlFetchApp: { fetch: (url) => {
      fetches.push(url);
      if (opts.fetchFails) throw new Error('offline');
      return { getResponseCode: () => 200, getContentText: () => LESSONS };
    } },
    MailApp: {
      getRemainingDailyQuota: () => quota,
      sendEmail: m => { if (opts.mailFails) throw new Error('mail down'); quota--; mails.push(m); }
    },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()),
      base64EncodeWebSafe: bytes => Buffer.from(bytes).toString('base64url'),
      formatDate: d => d.toISOString().slice(0, 10)
    },
    Logger: { log() {} },
    console,
    __T: Date.parse('2026-12-03T10:00:00Z')
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\nnow_ = function () { return new Date(__T); };\nthis.__ = { doPost, purgeInterest_, interestMail_, interestCounts_, lessonMap_, canonEmail_, INTEREST_PER_HOUR, INTEREST_PER_DAY, INTEREST_REPEAT_H };', ctx);
  const post = body => JSON.parse(ctx.__.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
  return {
    B: ctx.__, post, mails, fetches, cache, props, sheets,
    rows: () => (sheets.interesse ? sheets.interesse.rows.slice(1) : []),
    setTime: iso => { ctx.__T = Date.parse(iso); },
    dropCache: prefix => { for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k); }
  };
}

const ask = (over = {}) => Object.assign({ action: 'interest', lesson: 'verzekerd', email: 'Docent@School.nl', school: 'Het Lyceum', newsletter: false, website: '' }, over);
const words = s => s.split(/\s+/).filter(Boolean).length;

test('valid request: one row, one mail in u-form, titles and links from lessons.json', () => {
  const E = env();
  const r = E.post(ask({ title: 'Gratis iPad', url: 'https://evil.example/' }));
  assert.deepEqual(r, { ok: true, sent: true, action: 'interest' });
  assert.equal(E.mails.length, 1);
  const m = E.mails[0];
  assert.equal(m.to, 'docent@school.nl');
  assert.equal(m.replyTo, 'olivierrunge@gmail.com');
  assert.equal(m.name, 'Escape 18');
  assert.equal(m.subject, 'Escape 18: meer informatie over Verzekerd na je 18e');
  assert.match(m.body, /^Beste docent,/);
  assert.match(m.body, /Dank u voor uw interesse in de les Verzekerd na je 18e\./);
  assert.match(m.body, /https:\/\/ollie0409\.github\.io\/escape18\/les\/verzekerd\.html/);
  assert.match(m.body, /https:\/\/ollie0409\.github\.io\/escape18\/les\/verzekerd\.html/);
  assert.doesNotMatch(m.body, /#docent/); // 7 Dec: teachers who do not know the lesson yet go to the lesson page, not the classroom screen
  assert.match(m.body, /https:\/\/ollie0409\.github\.io\/escape18\/docenten\//);
  assert.match(m.body, /Start de les/);
  assert.match(m.body, /laptop of Chromebook per tweetal/);
  assert.match(m.body, /Beantwoord deze mail/);
  assert.match(m.body, /Antwoord met de week en de klas/); // one question that turns the autoreply into a conversation
  assert.match(m.body, /pilotpakket\/verzekerd\.pdf/); // the lesson page links the pakket too (audit 7 Dec)
  assert.match(m.body, /Niet zelf aangevraagd\? Antwoord met stop/); // why this mail, and how to stop it (Juridisch 11)
  assert.match(m.body, /Verder krijgt u geen mail van mij\./);
  assert.doesNotMatch(m.body + m.subject, /Gratis iPad|evil/);
  const rows = E.rows();
  assert.equal(rows.length, 1);
  assert.equal(Object.prototype.toString.call(rows[0][0]), '[object Date]');
  assert.deepEqual([...rows[0].slice(1)], ['docent@school.nl', 'Het Lyceum', 'verzekerd', 'nee', 'ja']);
  assert.deepEqual([...E.sheets.interesse.rows[0]], ['received', 'email', 'school', 'lesson', 'newsletter', 'mail_sent', 'code']);
});

test('every lesson: mail of 120 to 180 words, no exclamation marks, no em-dashes, no jij-form to the teacher', () => {
  const E = env();
  const map = E.B.lessonMap_(JSON.parse(LESSONS));
  assert.equal(Object.keys(map).length, 21); // 21 lessons since 4 Dec 2026
  for (const slug of SLUGS) {
    for (const nl of [false, true]) {
      const M = E.B.interestMail_(slug, map[slug], nl);
      const n = words(M.body);
      assert.ok(n >= 120 && n <= 180, slug + ': ' + n + ' words');
      assert.doesNotMatch(M.body + M.subject, /[!—]/, slug);
      assert.doesNotMatch(M.body.replace(map[slug].description, ''), /\b(jij|jouw)\b/i, slug);
    }
  }
});

test('newsletter ticked: stored as ja and named in the mail', () => {
  const E = env();
  assert.equal(E.post(ask({ newsletter: true })).sent, true);
  assert.equal(E.rows()[0][4], 'ja');
  assert.match(E.mails[0].body, /nieuwsbrief, 4 keer per jaar/);
  const E2 = env();
  E2.post(ask({ newsletter: 'true' })); // only a real true counts
  assert.equal(E2.rows()[0][4], 'nee');
});

test('invalid e-mail: refused, nothing stored, nothing sent', () => {
  const E = env();
  const bad = ['', 'docent', 'a@b', 'a@b.c', 'doc ent@school.nl', 'x@@school.nl', '.doc@school.nl', 'doc.@school.nl', 'do..c@school.nl',
    'doc@-school.nl', 'doc@school..nl', 'a'.repeat(65) + '@school.nl', 'a@' + 'b'.repeat(250) + '.nl', 'doc@school.nl\nbcc: x@y.nl', 123, null, undefined, ['doc@school.nl']];
  for (const email of bad) assert.deepEqual(E.post(ask({ email })), { ok: false, error: 'email', action: 'interest' }, String(email));
  assert.equal(E.mails.length, 0);
  assert.equal(E.rows().length, 0);
});

test('unknown or malformed lesson: refused, nothing stored, nothing sent', () => {
  const E = env();
  for (const lesson of ['bestaat-niet', 'Verzekerd', 'escape18-verzekerd', '../verzekerd', 'verzekerd/', '', null, 7])
    assert.deepEqual(E.post(ask({ lesson })), { ok: false, error: 'lesson', action: 'interest' }, String(lesson));
  assert.equal(E.mails.length, 0);
  assert.equal(E.rows().length, 0);
});

test('honeypot filled: answered like a success, nothing stored, nothing sent', () => {
  const E = env();
  for (const website of ['https://spam.example', ' x ', 1])
    assert.deepEqual(E.post(ask({ website })), { ok: true, sent: true, action: 'interest' });
  assert.equal(E.mails.length, 0);
  assert.equal(E.rows().length, 0);
});

test('throttle: the same lesson again within 24 hours is a repeat, also after the 6 h cache is gone', () => {
  const E = env();
  assert.equal(E.post(ask()).sent, true);
  assert.deepEqual(E.post(ask({ email: ' DOCENT@school.nl ' })), { ok: true, sent: false, repeat: true, action: 'interest' });
  assert.equal(E.post(ask({ email: 'collega@school.nl' })).sent, true, 'another address is a new request');
  E.setTime('2026-12-03T17:00:00Z'); E.dropCache('iq:'); // 7 h later: CacheService forgot, the tab remembers
  assert.equal(E.post(ask()).repeat, true);
  E.setTime('2026-12-04T10:30:00Z'); E.dropCache('iq:');
  assert.equal(E.post(ask()).sent, true, 'after 24 h a new mail is fine');
  assert.equal(E.mails.length, 3);
  assert.equal(E.rows().length, 3, 'a repeat of the same lesson is not stored again');
});

test('one info mail per address per 24 hours across all lessons: another lesson is stored, not mailed', () => {
  const E = env();
  assert.equal(E.B.INTEREST_REPEAT_H, 24);
  assert.equal(E.post(ask()).sent, true);
  assert.deepEqual(E.post(ask({ lesson: 'route-18', newsletter: true })), { ok: true, sent: false, today: true, action: 'interest' });
  assert.equal(E.mails.length, 1, 'no second mail to the same address');
  assert.deepEqual([...E.rows()[1].slice(1)], ['docent@school.nl', 'Het Lyceum', 'route-18', 'ja', 'overgeslagen']);
  // the same other lesson again: a plain repeat, not stored twice (also after the cache is gone)
  assert.equal(E.post(ask({ lesson: 'route-18' })).repeat, true);
  E.setTime('2026-12-03T20:00:00Z'); E.dropCache('iq:');
  assert.equal(E.post(ask({ lesson: 'route-18' })).repeat, true);
  for (const lesson of SLUGS.filter(l => l !== 'verzekerd' && l !== 'route-18')) assert.equal(E.post(ask({ lesson })).today, true, lesson);
  assert.equal(E.mails.length, 1, 'every lesson asked, still one mail');
  assert.equal(E.rows().length, 21);
  E.setTime('2026-12-04T10:00:01Z'); E.dropCache('iq:');
  assert.equal(E.post(ask({ lesson: 'op-kamers' })).sent, true, '24 h after the mail a new mail is fine, also for a lesson stored as overgeslagen');
  assert.equal(E.post(ask({ lesson: 'route-18' })).today, true, 'and then the window starts again');
  assert.equal(E.mails.length, 2);
});

test('a failed mail does not count: the next request for the same address is mailed', () => {
  const E = env({ mailFails: true });
  assert.equal(E.post(ask()).error, 'mail');
  const E2 = env();
  E2.sheets.events.rows.length = 1;
  E2.post(ask({ email: 'iemand@school.nl' })); // creates the tab
  const sh = E2.sheets.interesse;
  sh.rows.push([new Date('2026-12-03T09:00:00Z'), 'docent@school.nl', '', 'verzekerd', 'nee', 'nee']);
  assert.equal(E2.post(ask()).sent, true, 'a row with mail_sent nee is no reason to wait');
});

test('address variants count as one inbox: +tags, Gmail dots, googlemail, upper case', () => {
  const E = env();
  assert.equal(E.B.canonEmail_('naam+test@school.nl'), 'naam@school.nl');
  assert.equal(E.B.canonEmail_('n.a.a.m+x@googlemail.com'), 'naam@gmail.com');
  assert.equal(E.B.canonEmail_('n.aam@school.nl'), 'n.aam@school.nl', 'dots only ignored for Gmail');
  assert.equal(E.post(ask({ email: 'Jan.Jansen@gmail.com' })).sent, true);
  for (const email of ['janjansen@gmail.com', 'jan.jansen+1@gmail.com', 'j.a.n.j.a.n.s.e.n+bom@googlemail.com', 'JANJANSEN+2@GMAIL.COM'])
    assert.equal(E.post(ask({ email })).sent, false, email);
  for (const email of ['jan.jansen+3@gmail.com', 'jan.jansen+4@gmail.com'])
    assert.equal(E.post(ask({ email, lesson: 'op-kamers' })).sent, false, email);
  assert.equal(E.mails.length, 1);
  assert.equal(E.mails[0].to, 'jan.jansen@gmail.com', 'the mail goes to the address as typed');
  assert.equal(E.post(ask({ email: 'jan.jansen@school.nl' })).sent, true, 'another domain is another inbox');
});

test('global caps: at most 20 info mails per hour and 40 per 24 hours, then busy and nothing stored', () => {
  const E = env({ quota: 1000 });
  assert.equal(E.B.INTEREST_PER_HOUR, 20);
  assert.equal(E.B.INTEREST_PER_DAY, 40);
  const to = k => E.post(ask({ email: 'docent' + k + '@school.nl' }));
  for (let k = 0; k < 20; k++) assert.equal(to(k).sent, true, 'mail ' + k);
  assert.deepEqual(to(20), { ok: false, error: 'busy', action: 'interest' });
  assert.equal(E.rows().length, 20, 'a refused request is not stored');
  E.setTime('2026-12-03T11:00:01Z');
  for (let k = 20; k < 40; k++) assert.equal(to(k).sent, true, 'hour 2, mail ' + k);
  E.setTime('2026-12-03T12:00:01Z');
  assert.deepEqual(to(40), { ok: false, error: 'busy', action: 'interest' }, 'day cap reached, though the hour is new');
  E.setTime('2026-12-04T09:59:00Z');
  assert.equal(to(40).error, 'busy', 'still within 24 h of the first mails');
  E.setTime('2026-12-04T10:00:02Z');
  assert.equal(to(40).sent, true, '24 h after the first mails there is room again');
  assert.equal(E.mails.length, 41);
  assert.equal(E.rows().length, 41);
});

test('caps leave a request for another lesson alone: it is stored as overgeslagen, no mail needed', () => {
  const E = env({ quota: 1000 });
  assert.equal(E.post(ask()).sent, true);
  for (let k = 1; k < 20; k++) E.post(ask({ email: 'docent' + k + '@school.nl' }));
  assert.equal(E.post(ask({ email: 'nieuw@school.nl' })).error, 'busy');
  assert.equal(E.post(ask({ lesson: 'route-18' })).today, true);
});

test('mail quota nearly used up: busy, the weekly digest keeps its quota', () => {
  const E = env({ quota: 9 });
  assert.deepEqual(E.post(ask()), { ok: false, error: 'busy', action: 'interest' });
  assert.equal(E.mails.length, 0);
});

test('mail fails: row kept with mail_sent nee, the website gets an error and shows its fallback', () => {
  const E = env({ mailFails: true });
  assert.deepEqual(E.post(ask()), { ok: false, error: 'mail', action: 'interest' });
  assert.equal(E.rows().length, 1);
  assert.equal(E.rows()[0][5], 'nee');
});

test('lessons.json is fetched once and cached; backup property when the site cannot be reached', () => {
  const E = env();
  E.post(ask()); E.post(ask({ email: 'b@school.nl' })); E.post(ask({ email: 'c@school.nl', lesson: 'op-kamers' }));
  assert.deepEqual(E.fetches, ['https://ollie0409.github.io/escape18/lessons.json']);
  const backup = E.props.get('LESSONS_JSON');
  assert.ok(backup && JSON.parse(backup).verzekerd.title === 'Verzekerd na je 18e');
  const off = env({ fetchFails: true });
  assert.deepEqual(off.post(ask()), { ok: false, error: 'lessons', action: 'interest' });
  const offWithBackup = env({ fetchFails: true, props: { LESSONS_JSON: backup } });
  assert.equal(offWithBackup.post(ask()).sent, true);
});

test('formula-like input is stored as text', () => {
  const E = env();
  E.post(ask({ email: '=hyperlink@school.nl', school: '=IMPORTXML("x")' }));
  assert.equal(E.rows()[0][1], "'=hyperlink@school.nl");
  assert.equal(E.rows()[0][2], "'=IMPORTXML(\"x\")");
});

test('retention: dailyJob part deletes rows older than 12 months, keeps the rest', () => {
  const E = env();
  E.post(ask()); // creates the tab
  const sh = E.sheets.interesse;
  sh.rows.length = 1;
  const add = iso => sh.rows.push([new Date(iso), 'x@school.nl', '', 'verzekerd', 'nee', 'ja']);
  ['2025-11-01T09:00:00Z', '2025-11-20T09:00:00Z', '2025-12-04T09:00:00Z', '2026-06-01T09:00:00Z', '2025-12-01T09:00:00Z', '2026-12-01T09:00:00Z'].forEach(add);
  E.setTime('2026-12-03T03:00:00Z');
  assert.equal(E.B.purgeInterest_(), 3);
  assert.deepEqual(sh.rows.slice(1).map(r => r[0].toISOString().slice(0, 10)), ['2025-12-04', '2026-06-01', '2026-12-01']);
  assert.equal(E.B.purgeInterest_(), 0);
});

test('lesson events still go to the events tab as before', () => {
  const E = env();
  const ts = { type: 'teacher_start', product: 'escape18-verzekerd', version: 'v1', class: 'ABCDE', session: 'Teacher001', data: { variant: 'basis' }, eid: 'teach001' };
  const ev = { type: 'start', product: 'escape18-verzekerd', version: 'v1', class: 'ABCDE', session: 'Abcdefgh12', data: { variant: 'basis' }, eid: 'abcd1234' };
  const r = E.post([ts, ev]);
  assert.equal(r.ok, true);
  assert.equal(r.stored, 2);
  assert.equal(r.action, undefined);
  assert.equal(E.sheets.events.rows.length, 3);
  assert.equal(E.rows().length, 0);
  assert.equal(E.mails.length, 0);
});

test('interestCounts_ for the weekly digest: per lesson, since a date, failed mails not counted, no addresses', () => {
  const E = env();
  assert.equal(E.post(ask({ email: 'a@school.nl', lesson: 'verzekerd', newsletter: true })).sent, true);
  assert.equal(E.post(ask({ email: 'b@school.nl', lesson: 'route-18' })).sent, true);
  assert.equal(E.post(ask({ email: 'b@school.nl', lesson: 'verzekerd' })).today, true); // within 24 h: stored as overgeslagen, counted
  E.sheets.interesse.rows.push([new Date('2000-01-01T00:00:00Z'), 'c@school.nl', '', 'route-18', 'nee', 'ja']); // too old
  E.sheets.interesse.rows.push([new Date(E.rows()[0][0]), 'd@school.nl', '', 'route-18', 'nee', 'nee']); // mail failed
  const c = E.B.interestCounts_(new Date('2020-01-01T00:00:00Z'));
  assert.equal(c.total, 3);
  assert.equal(c.newsletter, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(c.byLesson)), { verzekerd: 2, 'route-18': 1 });
  assert.doesNotMatch(JSON.stringify(c), /@/);
});
