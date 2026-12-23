/* Escape 18 relay: anonymous counts per calendar week (PLAN v3 DM5, 4.5, 6.2 "Wat we na de les bewaren"). No Cloudflare
   imports, so Node tests and the dev server run it with a stand-in sql; src/worker.js wraps it in the Tellingen object (one
   Durable Object for the whole relay, EU jurisdiction, a meaningless fixed name, reached only from class objects and the
   export route).

   bijdrage(class, cat) turns one class, just before it is wiped, into one contribution, or says why it does not count:
   - 'mode'   not a wedstrijd (the live mode counts only its competition lessons)
   - 'uit'    the teacher switched counting off for this class (DO1; on by default)
   - 'oefen'  made with the test key (also after 26 February 2027), or with the pilot key before that date
   - 'lobby'  the lesson never started
   - 'teams'  fewer than MIN_TEAMS (5) teams in the class (teams the teacher took out do not count)
   The contribution holds only the ISO week, the lesson, the variant, the game form and numbers. Never a class code, team
   name, team id, token, school, place, day or time. A question is in it only when at least MIN_ANSWERS (5) teams answered
   it in this class. The tap question after the lesson ("Maakte de race de les leuker?", 19 December 2026) adds three numbers
   (leuk_ja, leuk_beetje, leuk_nee), only when at least MIN_ANSWERS (5) teams of the class answered it; never per team. A first choice is counted only as a one-letter option code ('a' to 'z', or a sorted set such as 'a+c'
   for a multiple choice question); anything else is dropped (no typed text can reach the counts).

   Tellingen (the store), two tables, one row per cell:
     les_week   k = week|les|variant|vorm     v = {lessen, teams, finish, kamers, hints, einde, terugval, herverbindingen,
                                                   leuk_ja, leuk_beetje, leuk_nee}
     vraag_week k = week|les|variant|vorm|q   v = {lessen, beantwoord, goed1, goedLater, nul, keuzes: {code: n}}
   with the ISO week ('2027-W11') and the end of that week (ms, UTC) as their own columns for the cleanup. One add() writes
   one les_week row and at most one row per question, in one synchronous run (one transaction in a Durable Object).
   sweep(now) deletes every row whose week ended more than KEEP_MONTHS (12) months ago; the object runs it from its alarm
   once a day while it holds rows (no timers, S1). export() returns only cells with at least EXPORT_MIN (5) lessons, and only
   of closed weeks: a week closes SLUIT_MS (2 days) after it ended, and from then on add() refuses contributions to it. So a
   cell never changes after it can be exported, and two exports cannot be subtracted to get the numbers of one class
   (compliancetoets v3; a class contributes at its wipe, at most 12 hours after it was made). */

export const MIN_TEAMS = 5;
export const MIN_ANSWERS = 5;
export const EXPORT_MIN = 5;
export const KEEP_MONTHS = 12;
export const SWEEP_EVERY_MS = 24 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
export const SLUIT_MS = 2 * DAY; // a week is closed (exportable, no more contributions) 2 days after its end

// The only fields a cell may hold (DM1, tested).
export const LES_FIELDS = ['lessen', 'teams', 'finish', 'kamers', 'hints', 'einde', 'terugval', 'herverbindingen', 'leuk_ja', 'leuk_beetje', 'leuk_nee'];
export const VRAAG_FIELDS = ['lessen', 'beantwoord', 'goed1', 'goedLater', 'nul', 'keuzes'];
export const COLUMNS = ['k', 'week', 'eind', 'v'];

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS les_week (k TEXT PRIMARY KEY, week TEXT NOT NULL, eind INTEGER NOT NULL, v TEXT NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS vraag_week (k TEXT PRIMARY KEY, week TEXT NOT NULL, eind INTEGER NOT NULL, v TEXT NOT NULL) WITHOUT ROWID'
];
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,59}$/;
const QKEY_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}\/[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const OPTION_RE = /^[a-z]$/;
const VORMEN = ['klasdoel', 'race', 'banen'];
const MENING = ['ja', 'beetje', 'nee'];

// Offset of Dutch time (Europe/Amsterdam) from UTC at a moment, in ms: CET (UTC+1), or CEST (UTC+2) from the last Sunday of
// March 01:00 UTC to the last Sunday of October 01:00 UTC (the EU rule, in force since 1996). Plain arithmetic, so the result
// does not depend on the time zone data of the runtime.
const HOUR = 60 * 60 * 1000;
function lastSunday(year, month) { const d = new Date(Date.UTC(year, month + 1, 0)); return Date.UTC(year, month, d.getUTCDate() - d.getUTCDay(), 1); }
export function amsterdamOffset(ms) {
  const y = new Date(ms).getUTCFullYear();
  return ms >= lastSunday(y, 2) && ms < lastSunday(y, 9) ? 2 * HOUR : HOUR;
}

// ISO 8601 week of a moment in Dutch time (F6, control room 12 December 2026: a class on Sunday 23:30 in Amsterdam belongs to
// that Sunday's week, not to the next one): {week: 'YYYY-Www', start: Monday 00:00 Dutch time, end: next Monday 00:00 Dutch
// time}. start and end are real moments (UTC ms), so the cleanup and the closing of a week stay exact.
export function isoWeek(ms) {
  const d = new Date(ms + amsterdamOffset(ms)); // the Dutch calendar date, read with the UTC getters
  const day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const dow = new Date(day).getUTCDay() || 7; // Monday 1 .. Sunday 7
  const monday = day - (dow - 1) * DAY; // Monday 00:00 of that Dutch date, written as if it were UTC
  const thursday = new Date(monday + 3 * DAY); // the ISO year is the year of the Thursday of the week
  const year = thursday.getUTCFullYear();
  const jan4 = Date.UTC(year, 0, 4), jan4dow = new Date(jan4).getUTCDay() || 7;
  const week1 = jan4 - (jan4dow - 1) * DAY;
  const n = Math.round((monday - week1) / (7 * DAY)) + 1;
  // Monday 00:00 in Amsterdam is about 22 hours after any clock change (Sunday 01:00 UTC), so the offset 3 hours earlier is right.
  const real = (t) => t - amsterdamOffset(t - 3 * HOUR);
  return { week: year + '-W' + String(n).padStart(2, '0'), start: real(monday), end: real(monday + 7 * DAY) };
}

// The moment before which a week must have ended to be deleted: KEEP_MONTHS calendar months before now (UTC).
export function cutoff(now) {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - KEEP_MONTHS);
  return d.getTime();
}

// A first choice as the counts keep it: one letter, or a sorted set of letters joined by '+'. Otherwise null.
export function optionCode(v) {
  if (typeof v === 'string') return OPTION_RE.test(v) ? v : null;
  if (Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every((x) => typeof x === 'string' && OPTION_RE.test(x))) {
    const u = Array.from(new Set(v)).sort();
    return u.join('+');
  }
  return null;
}

function int(v) { const n = Number(v); return isFinite(n) && n > 0 ? Math.floor(n) : 0; }

// One class ({cls, teams} as relay-core exportClass gives it) -> {b} (the contribution) or {why}. cat: shared.catalogIndex.
export function bijdrage(klas, cat) {
  const cls = klas && klas.cls;
  if (!cls || typeof cls.lesson !== 'string' || !SLUG_RE.test(cls.lesson)) return { why: 'les' };
  if (cls.mode !== 'wedstrijd') return { why: 'mode' };
  if (cls.tellen === false) return { why: 'uit' };
  if (cls.oefen === true) return { why: 'oefen' };
  if (cls.state === 'lobby' || !cls.state) return { why: 'lobby' };
  const teams = (Array.isArray(klas.teams) ? klas.teams : []).filter((t) => t && t.weg !== true);
  if (teams.length < MIN_TEAMS) return { why: 'teams' };
  const slug = cls.lesson;
  const rooms = (cat && typeof cat.rooms === 'function' ? cat.rooms(slug) : []) || [];
  const questions = (cat && typeof cat.questions === 'function' ? cat.questions(slug) : []) || [];
  const at = typeof cls.startedAt === 'number' ? cls.startedAt : typeof cls.createdAt === 'number' ? cls.createdAt : NaN;
  if (!isFinite(at)) return { why: 'tijd' };
  const W = isoWeek(at);
  const les = {
    lessen: 1, teams: teams.length, finish: 0, kamers: 0, hints: 0, einde: cls.state === 'ended' ? 1 : 0, terugval: 0, herverbindingen: 0,
    leuk_ja: 0, leuk_beetje: 0, leuk_nee: 0
  };
  const leuk = { ja: 0, beetje: 0, nee: 0 };
  let leukN = 0;
  const perQ = new Map();
  for (const T of teams) {
    if (T.finished === true) les.finish++;
    les.kamers += (Array.isArray(T.roomsDone) ? T.roomsDone : []).filter((r) => rooms.indexOf(r) >= 0).length;
    les.hints += int(T.answers && T.answers.hints);
    if (typeof T.httpAt === 'number') les.terugval = 1;
    les.herverbindingen += int(T.rc);
    if (MENING.indexOf(T.lk) >= 0) { leuk[T.lk]++; leukN++; }
    const qs = T.qs && typeof T.qs === 'object' ? T.qs : {};
    for (const q of Object.keys(qs)) {
      if (questions.indexOf(q) < 0 || !QKEY_RE.test(q)) continue;
      const c = perQ.get(q) || { beantwoord: 0, goed1: 0, goedLater: 0, nul: 0, keuzes: {} };
      c.beantwoord++;
      const u = qs[q];
      if (u === 2) c.goed1++; else if (u === 1) c.goedLater++; else c.nul++;
      const code = optionCode(T.ch && T.ch[q]);
      if (code) c.keuzes[code] = (c.keuzes[code] || 0) + 1;
      perQ.set(q, c);
    }
  }
  if (leukN >= MIN_ANSWERS) { les.leuk_ja = leuk.ja; les.leuk_beetje = leuk.beetje; les.leuk_nee = leuk.nee; }
  const vragen = [];
  for (const q of questions) {
    const c = perQ.get(q);
    if (c && c.beantwoord >= MIN_ANSWERS) vragen.push(Object.assign({ q }, c));
  }
  const base = cat && typeof cat.base === 'function' ? cat.base(slug) : slug;
  return { b: { week: W.week, eind: W.end, les: SLUG_RE.test(base) ? base : slug, variant: slug, vorm: VORMEN.indexOf(cls.vorm) >= 0 ? cls.vorm : 'klasdoel', les_week: les, vragen } };
}

// A contribution as it arrives over RPC: rebuilt field by field from the allowed lists, so nothing else can be stored.
export function cleanBijdrage(b) {
  if (!b || typeof b !== 'object') return null;
  if (typeof b.week !== 'string' || !/^\d{4}-W\d{2}$/.test(b.week)) return null;
  if (typeof b.les !== 'string' || !SLUG_RE.test(b.les) || typeof b.variant !== 'string' || !SLUG_RE.test(b.variant)) return null;
  if (VORMEN.indexOf(b.vorm) < 0 || !isFinite(Number(b.eind))) return null;
  const les = {};
  for (const f of LES_FIELDS) les[f] = int(b.les_week && b.les_week[f]);
  if (les.lessen !== 1 || les.teams < MIN_TEAMS) return null;
  const vragen = [];
  for (const v of Array.isArray(b.vragen) ? b.vragen.slice(0, 120) : []) {
    if (!v || typeof v.q !== 'string' || !QKEY_RE.test(v.q)) continue;
    const c = { q: v.q, beantwoord: int(v.beantwoord), goed1: int(v.goed1), goedLater: int(v.goedLater), nul: int(v.nul), keuzes: {} };
    if (c.beantwoord < MIN_ANSWERS) continue;
    for (const k of Object.keys(v.keuzes && typeof v.keuzes === 'object' ? v.keuzes : {}).slice(0, 40)) {
      if (/^[a-z](\+[a-z]){0,11}$/.test(k)) c.keuzes[k] = int(v.keuzes[k]);
    }
    vragen.push(c);
  }
  return { week: b.week, eind: Math.floor(Number(b.eind)), les: b.les, variant: b.variant, vorm: b.vorm, les_week: les, vragen };
}

function json(s) { try { return JSON.parse(s); } catch (e) { return null; } }

export class Tellingen {
  // sql: ctx.storage.sql (or a stand-in). opts: {now, stats}.
  constructor(sql, opts) {
    opts = opts || {};
    this.sqlApi = sql;
    this.now = opts.now || (() => Date.now());
    this.stats = opts.stats || null;
    this.ready = false;
  }
  sql(q, ...args) {
    if (!this.ready) { for (const s of SCHEMA) this.sqlApi.exec(s); this.ready = true; }
    const c = this.sqlApi.exec(q, ...args);
    if (this.stats) this.stats.rowsWritten = (this.stats.rowsWritten || 0) + (c.rowsWritten || 0);
    return c;
  }
  read(table, k) { const r = this.sql('SELECT v FROM ' + table + ' WHERE k = ?', k).toArray(); return r.length ? json(r[0].v) : null; }
  write(table, k, week, eind, v) {
    this.sql('INSERT INTO ' + table + ' (k, week, eind, v) VALUES (?, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, week, eind, JSON.stringify(v));
  }

  // One contribution (from bijdrage, or as it came over RPC). Returns {ok, rows} or {ok: false}. Synchronous: in a Durable
  // Object the writes of one call are committed together.
  add(raw) {
    const b = cleanBijdrage(raw);
    if (!b) return { ok: false };
    if (b.eind <= cutoff(this.now())) return { ok: false }; // already older than the retention: never stored
    if (this.now() >= b.eind + SLUIT_MS) return { ok: false }; // the week is closed: its cells may already have been exported
    const base = [b.week, b.les, b.variant, b.vorm].join('|');
    const L = this.read('les_week', base) || {};
    const nl = {};
    for (const f of LES_FIELDS) nl[f] = int(L[f]) + b.les_week[f];
    this.write('les_week', base, b.week, b.eind, nl);
    let rows = 1;
    for (const v of b.vragen) {
      const k = base + '|' + v.q, old = this.read('vraag_week', k) || {};
      const nv = { lessen: int(old.lessen) + 1, beantwoord: int(old.beantwoord) + v.beantwoord, goed1: int(old.goed1) + v.goed1,
        goedLater: int(old.goedLater) + v.goedLater, nul: int(old.nul) + v.nul, keuzes: Object.assign({}, old.keuzes && typeof old.keuzes === 'object' ? old.keuzes : {}) };
      for (const c of Object.keys(v.keuzes)) nv.keuzes[c] = int(nv.keuzes[c]) + v.keuzes[c];
      this.write('vraag_week', k, b.week, b.eind, nv);
      rows++;
    }
    return { ok: true, rows };
  }

  // Delete every cell whose week ended more than KEEP_MONTHS months ago. Returns how many rows are left (the alarm stops at 0).
  sweep() {
    const c = cutoff(this.now());
    this.sql('DELETE FROM les_week WHERE eind <= ?', c);
    this.sql('DELETE FROM vraag_week WHERE eind <= ?', c);
    return this.count();
  }
  count() {
    const a = this.sql('SELECT COUNT(*) AS n FROM les_week').toArray()[0], b = this.sql('SELECT COUNT(*) AS n FROM vraag_week').toArray()[0];
    return Number(a && a.n || 0) + Number(b && b.n || 0);
  }

  // For the team only (GET /api/export with the export key): cells of closed weeks with at least EXPORT_MIN lessons, no other
  // cells. A cell of a week that is still open stays hidden, even from 5 lessons on (no differencing between two exports).
  export() {
    const split = (k) => k.split('|'), closed = this.now() - SLUIT_MS;
    const rows = (table) => this.sql('SELECT k, eind, v FROM ' + table + ' WHERE eind <= ? ORDER BY k', closed).toArray()
      .map((r) => ({ k: split(r.k), v: json(r.v) || {} })).filter((r) => int(r.v.lessen) >= EXPORT_MIN);
    const les = rows('les_week').map((r) => Object.assign({ week: r.k[0], les: r.k[1], variant: r.k[2], vorm: r.k[3] }, r.v));
    const vragen = rows('vraag_week').map((r) => Object.assign({ week: r.k[0], les: r.k[1], variant: r.k[2], vorm: r.k[3], vraag: r.k[4] }, r.v));
    return { minLessen: EXPORT_MIN, alleenGeslotenWeken: true, lesWeek: les, vraagWeek: vragen };
  }
}
