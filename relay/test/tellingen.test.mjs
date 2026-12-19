/* PLAN v3 DM5 (anonymous counts, light) and DM1 (never-store list) in the relay: ISO weeks, thresholds (5 teams per lesson,
   5 answers per question, export from 5 lessons), the teacher's off switch, practice classes, no identifying field anywhere,
   one contribution per class just before the wipe, and 12 months of retention via the object's own alarm. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { ClassHost, FakeWs, NodeSql } from '../node-host.mjs';
import { CAT, CATALOG, CODE } from './classsim.mjs';
import { ev } from './helpers.mjs';
import { startDevServer } from '../dev-server.mjs';
import { amsterdamOffset, bijdrage, cleanBijdrage, cutoff, isoWeek, optionCode, Tellingen, COLUMNS, EXPORT_MIN, LES_FIELDS, MIN_ANSWERS, MIN_TEAMS, SLUIT_MS, VRAAG_FIELDS } from '../src/tellingen.js';

const WLES = 'maandbudget';
const L = CATALOG.lessons.find((l) => l.slug === WLES);
const QS = L.rooms.flatMap((r) => r.questions.map((q) => r.id + '/' + q));
const T0 = Date.UTC(2027, 2, 16, 9, 30); // Tuesday 16 March 2027, ISO week 11
const tid = (i) => 'Team' + String(i).padStart(6, '0');

// A class as relay-core exportClass gives it, with n teams that answered the first k questions (choice 'b', right at once).
function klas(n, extra, k) {
  const teams = [];
  for (let i = 0; i < n; i++) {
    const qs = {}, ch = {};
    QS.slice(0, k == null ? QS.length : k).forEach((q, j) => { qs[q] = j % 3 === 0 ? 1 : 2; ch[q] = j % 2 ? 'b' : ['c', 'a']; });
    teams.push({ team: tid(i), n: i + 1, name: i, label: P.TEAM_NAMES[i], roomsDone: [L.rooms[0].id, 'verzonnen'], finished: i === 0, answers: { n: 12, hints: 1 }, qs, ch, sec: 900 });
  }
  return { cls: Object.assign({ code: CODE, lesson: WLES, mode: 'wedstrijd', state: 'ended', vorm: 'klasdoel', createdAt: T0, tellen: true, oefen: false }, extra || {}), teams };
}

test('isoWeek: ISO 8601 weeks in Dutch time (year boundaries included)', () => {
  assert.equal(isoWeek(T0).week, '2027-W11');
  assert.equal(isoWeek(Date.UTC(2027, 0, 1)).week, '2026-W53', 'Friday 1 January 2027 is in the last week of 2026');
  assert.equal(isoWeek(Date.UTC(2027, 0, 4)).week, '2027-W01');
  assert.equal(isoWeek(Date.UTC(2026, 11, 28, 23, 59)).week, '2026-W53');
  assert.equal(isoWeek(Date.UTC(2025, 11, 29)).week, '2026-W01');
  const w = isoWeek(T0);
  assert.equal(new Date(w.start).toISOString(), '2027-03-14T23:00:00.000Z', 'Monday 15 March 00:00 in Amsterdam (CET)');
  assert.equal(w.end - w.start, 7 * 86400000);
});

test('isoWeek: Sunday 23:30 and Monday 00:30 Dutch time, clock changes and new-year edges (F6, Europe/Amsterdam)', () => {
  assert.equal(amsterdamOffset(Date.UTC(2027, 0, 15)), 3600000, 'winter: CET');
  assert.equal(amsterdamOffset(Date.UTC(2027, 6, 15)), 7200000, 'summer: CEST');
  assert.equal(amsterdamOffset(Date.UTC(2027, 2, 28, 0, 59)), 3600000, 'just before the spring change (28 March 2027 01:00 UTC)');
  assert.equal(amsterdamOffset(Date.UTC(2027, 2, 28, 1, 0)), 7200000);
  assert.equal(amsterdamOffset(Date.UTC(2027, 9, 31, 0, 59)), 7200000, 'just before the autumn change (31 October 2027 01:00 UTC)');
  assert.equal(amsterdamOffset(Date.UTC(2027, 9, 31, 1, 0)), 3600000);
  // Sunday 14 March 2027 23:30 CET = 22:30 UTC: still week 10. Monday 15 March 00:30 CET = Sunday 23:30 UTC: week 11 (UTC said 10).
  assert.equal(isoWeek(Date.UTC(2027, 2, 14, 22, 30)).week, '2027-W10');
  assert.equal(isoWeek(Date.UTC(2027, 2, 14, 23, 30)).week, '2027-W11');
  // Summer (CEST): Sunday 20 June 2027 23:30 = 21:30 UTC is week 24; Monday 21 June 00:30 = Sunday 22:30 UTC is week 25.
  assert.equal(isoWeek(Date.UTC(2027, 5, 20, 21, 30)).week, '2027-W24');
  assert.equal(isoWeek(Date.UTC(2027, 5, 20, 22, 30)).week, '2027-W25');
  // New year: Sunday 3 January 2027 23:30 CET is the last week of 2026; Monday 4 January 00:30 CET (Sunday 23:30 UTC) is 2027-W01.
  assert.equal(isoWeek(Date.UTC(2027, 0, 3, 22, 30)).week, '2026-W53');
  assert.equal(isoWeek(Date.UTC(2027, 0, 3, 23, 30)).week, '2027-W01');
  // Thursday 31 December 2026 23:30 CET and Friday 1 January 2027 00:30 CET: both 2026-W53.
  assert.equal(isoWeek(Date.UTC(2026, 11, 31, 22, 30)).week, '2026-W53');
  assert.equal(isoWeek(Date.UTC(2026, 11, 31, 23, 30)).week, '2026-W53');
  // Monday 29 December 2025 00:30 CET (Sunday 28 December 23:30 UTC) is 2026-W01; one hour earlier is 2025-W52.
  assert.equal(isoWeek(Date.UTC(2025, 11, 28, 23, 30)).week, '2026-W01');
  assert.equal(isoWeek(Date.UTC(2025, 11, 28, 22, 30)).week, '2025-W52');
  const y1 = isoWeek(Date.UTC(2027, 0, 3, 23, 30));
  assert.equal(new Date(y1.start).toISOString(), '2027-01-03T23:00:00.000Z', 'week 1 of 2027 starts on Monday 4 January 00:00 CET');
  // The week of the spring change is one hour shorter; the week after starts at Monday 00:00 CEST.
  const spring = isoWeek(Date.UTC(2027, 2, 25, 12));
  assert.equal(spring.week, '2027-W12');
  assert.equal(new Date(spring.start).toISOString(), '2027-03-21T23:00:00.000Z');
  assert.equal(new Date(spring.end).toISOString(), '2027-03-28T22:00:00.000Z');
  assert.equal(isoWeek(spring.end).start, spring.end);
  assert.equal(isoWeek(spring.end - 1).week, '2027-W12');
  const autumn = isoWeek(Date.UTC(2027, 9, 28, 12));
  assert.equal(autumn.end - autumn.start, 7 * 86400000 + 3600000, 'the week of the autumn change is one hour longer');
});

test('bijdrage: only a started wedstrijd with counting on, not a practice class, with at least 5 teams', () => {
  assert.equal(MIN_TEAMS, 5);
  assert.equal(bijdrage(klas(4), CAT).why, 'teams', 'a lesson with 4 teams does not count');
  assert.ok(bijdrage(klas(5), CAT).b, '5 teams count');
  const six = klas(6); six.teams[0].weg = true; six.teams[1].weg = true;
  assert.equal(bijdrage(six, CAT).why, 'teams', 'teams the teacher took out do not count');
  assert.equal(bijdrage(klas(10, { tellen: false }), CAT).why, 'uit', 'the teacher switched counting off');
  assert.equal(bijdrage(klas(10, { oefen: true }), CAT).why, 'oefen', 'practice class (test key)');
  assert.equal(bijdrage(klas(10, { mode: 'les' }), CAT).why, 'mode');
  assert.equal(bijdrage(klas(10, { state: 'lobby' }), CAT).why, 'lobby', 'never started');
  assert.ok(bijdrage(klas(10, { state: 'running' }), CAT).b, 'stopped by the 12-hour safety net while running: still counts');
  assert.ok(bijdrage(klas(10, { tellen: undefined }), CAT).b, 'on by default (older stored classes too)');
});

test('bijdrage: per question only from 5 answers; first choices only as one-letter option codes', () => {
  const b5 = bijdrage(klas(5, null, 3), CAT).b;
  assert.deepEqual(b5.vragen.map((v) => v.q), QS.slice(0, 3));
  const k = klas(6, null, 3);
  delete k.teams[0].qs[QS[0]]; delete k.teams[1].qs[QS[0]]; // question 1: 4 answers
  const b = bijdrage(k, CAT).b;
  assert.deepEqual(b.vragen.map((v) => v.q), QS.slice(1, 3), 'a question with fewer than ' + MIN_ANSWERS + ' answers is left out');
  const v = b.vragen.find((x) => x.q === QS[1]);
  assert.deepEqual(v, { q: QS[1], beantwoord: 6, goed1: 6, goedLater: 0, nul: 0, keuzes: { b: 6 } });
  assert.deepEqual(b.vragen.find((x) => x.q === QS[2]).keuzes, { 'a+c': 6 }, 'a multiple choice set, sorted');
  for (const bad of ['Jan', 'jan-de-vries', 'ab', 'A', 12, 612345678, '0612345678', ['a', 'Bob'], '', null]) assert.equal(optionCode(bad), null, String(bad));
  const odd = klas(5, null, 2);
  odd.teams.forEach((t) => { t.ch[QS[1]] = 'jan'; t.qs['verzonnen/vraag'] = 2; });
  const bo = bijdrage(odd, CAT).b;
  assert.deepEqual(bo.vragen.find((x) => x.q === QS[1]).keuzes, {}, 'typed text never reaches the counts');
  assert.ok(!bo.vragen.some((x) => x.q === 'verzonnen/vraag'), 'only questions of the lesson');
});

test('bijdrage: no class code, team, name, token, day or time in a contribution (DM1, 6.2)', () => {
  const k = klas(8);
  const b = bijdrage(k, CAT).b;
  assert.deepEqual(Object.keys(b).sort(), ['eind', 'les', 'les_week', 'variant', 'vorm', 'vragen', 'week']);
  assert.deepEqual(Object.keys(b.les_week).sort(), LES_FIELDS.slice().sort());
  for (const v of b.vragen) assert.deepEqual(Object.keys(v).sort(), ['q'].concat(VRAAG_FIELDS.filter((f) => f !== 'lessen')).sort());
  const s = JSON.stringify(b);
  for (const bad of [CODE, P.lessonCode(CODE), String(T0), new Date(T0).toISOString().slice(0, 10), '09:30', 'createdAt', '"team"', '"label"', '"sec"', '"code"']) assert.ok(!s.includes(bad), 'contains ' + bad);
  for (const t of k.teams) { assert.ok(!s.includes(t.team)); assert.ok(!s.includes(t.label)); }
  assert.equal(b.eind, isoWeek(T0).end, 'only the end of the week, never the day');
  assert.deepEqual(b.les_week, { lessen: 1, teams: 8, finish: 1, kamers: 8, hints: 8, einde: 1, terugval: 0, herverbindingen: 0, leuk_ja: 0, leuk_beetje: 0, leuk_nee: 0 });
});

// The tap question after the lesson (decision Olivier, 19 December 2026): three numbers per class, only from 5 answers.
test('bijdrage: the tap question counts only from 5 answers in the class, as three numbers, never per team', () => {
  const k = klas(8);
  const set = (vals) => k.teams.forEach((t, i) => { if (vals[i]) t.lk = vals[i]; else delete t.lk; });
  set(['ja', 'ja', 'beetje', 'nee']);
  let b = bijdrage(k, CAT).b;
  assert.deepEqual([b.les_week.leuk_ja, b.les_week.leuk_beetje, b.les_week.leuk_nee], [0, 0, 0], '4 answers: nothing counted');
  set(['ja', 'ja', 'beetje', 'nee', 'ja', 'onzin']);
  b = bijdrage(k, CAT).b;
  assert.deepEqual([b.les_week.leuk_ja, b.les_week.leuk_beetje, b.les_week.leuk_nee], [3, 1, 1], '5 valid answers: counted; an unknown value never');
  k.teams[0].weg = true;
  b = bijdrage(k, CAT).b;
  assert.deepEqual([b.les_week.leuk_ja, b.les_week.leuk_beetje, b.les_week.leuk_nee], [0, 0, 0], 'a team taken out does not count: 4 left');
  const c = cleanBijdrage(Object.assign({}, bijdrage(klas(6), CAT).b, { les_week: Object.assign({}, b.les_week, { leuk_ja: 2, leuk_wie: 'De Spaarmuizen' }) }));
  assert.equal(c.les_week.leuk_ja, 2);
  assert.ok(!JSON.stringify(c).includes('Spaarmuizen'));
});

test('variant: the lesson is the base lesson, the variant its own slug', () => {
  const v = CATALOG.lessons.find((l) => typeof l.variantOf === 'string');
  if (!v) return;
  const k = klas(5, { lesson: v.slug });
  const b = bijdrage(k, CAT).b;
  assert.equal(b.les, v.variantOf);
  assert.equal(b.variant, v.slug);
});

test('cleanBijdrage: what arrives over RPC is rebuilt from the allowed fields only', () => {
  const b = bijdrage(klas(5), CAT).b;
  const evil = JSON.parse(JSON.stringify(b));
  evil.klas = CODE; evil.les_week.ip = '198.51.100.7'; evil.vragen[0].team = tid(1); evil.vragen[0].keuzes['Jan de Vries'] = 3;
  const c = cleanBijdrage(evil);
  const s = JSON.stringify(c);
  assert.ok(!s.includes(CODE) && !s.includes('198.51') && !s.includes(tid(1)) && !s.includes('Jan'));
  assert.equal(cleanBijdrage(Object.assign({}, b, { week: '16 maart' })), null);
  assert.equal(cleanBijdrage(Object.assign({}, b, { les_week: Object.assign({}, b.les_week, { teams: 4 }) })), null, '4 teams never stored');
});

test('Tellingen store: adds up per cell, schema exactly as allowed, export only from 5 lessons', () => {
  const clock = { t: T0 + 3600000 };
  const sql = new NodeSql();
  const S = new Tellingen(sql, { now: () => clock.t });
  for (let i = 0; i < EXPORT_MIN - 1; i++) assert.ok(S.add(bijdrage(klas(5 + i), CAT).b).ok);
  assert.deepEqual(S.export().lesWeek, [], 'a cell with 4 lessons is hidden');
  assert.deepEqual(S.export().vraagWeek, []);
  const r = S.add(bijdrage(klas(10), CAT).b);
  assert.deepEqual(r, { ok: true, rows: 1 + QS.length }, 'one les_week row and one row per question');
  // A race class is its own cell (game form in the key).
  S.add(bijdrage(klas(5, { vorm: 'race' }), CAT).b);
  assert.deepEqual(S.export().lesWeek, [], 'week 11 is still open: hidden, also the cell with 5 lessons');
  clock.t = isoWeek(T0).end + SLUIT_MS; // the week is closed
  const e = S.export();
  assert.equal(e.lesWeek.length, 1, 'the race cell has 1 lesson: hidden');
  assert.deepEqual(e.lesWeek[0], { week: '2027-W11', les: WLES, variant: WLES, vorm: 'klasdoel', lessen: 5, teams: 5 + 6 + 7 + 8 + 10, finish: 5, kamers: 36, hints: 36, einde: 5, terugval: 0, herverbindingen: 0, leuk_ja: 0, leuk_beetje: 0, leuk_nee: 0 });
  assert.equal(e.vraagWeek.length, QS.length);
  assert.equal(e.vraagWeek[0].lessen, 5);
  // DM1: tables, columns and fields exactly as allowed; nothing of a class in it.
  const dump = sql.dump();
  assert.deepEqual(Object.keys(dump).sort(), ['les_week', 'vraag_week']);
  for (const t of Object.keys(dump)) for (const row of dump[t]) {
    assert.deepEqual(Object.keys(row).sort(), COLUMNS.slice().sort());
    const v = JSON.parse(row.v);
    assert.deepEqual(Object.keys(v).sort(), (t === 'les_week' ? LES_FIELDS : VRAAG_FIELDS).slice().sort());
    assert.match(row.week, /^\d{4}-W\d{2}$/);
    assert.equal(row.k.split('|')[0], row.week);
  }
  const all = JSON.stringify(dump);
  for (const bad of [CODE, tid(0), P.TEAM_NAMES[0], String(T0)]) assert.ok(!all.includes(bad), bad);
});

test('closed weeks (compliancetoets v3): no export of an open week, no contribution to a closed one, so two exports never differ by one class', () => {
  const clock = { t: T0 };
  const S = new Tellingen(new NodeSql(), { now: () => clock.t });
  for (let i = 0; i < EXPORT_MIN; i++) assert.ok(S.add(bijdrage(klas(5), CAT).b).ok);
  assert.deepEqual(S.export().lesWeek, [], 'open week');
  const end = isoWeek(T0).end;
  clock.t = end + 12 * 3600000; // the Monday after: a class of Sunday evening still adds at its wipe
  assert.ok(S.add(bijdrage(klas(5), CAT).b).ok, 'late wipe within the 2 days');
  assert.deepEqual(S.export().lesWeek, [], 'still open');
  clock.t = end + SLUIT_MS;
  const first = S.export();
  assert.equal(first.lesWeek[0].lessen, EXPORT_MIN + 1);
  assert.equal(first.alleenGeslotenWeken, true);
  clock.t = end + SLUIT_MS + 1;
  assert.deepEqual(S.add(bijdrage(klas(5), CAT).b), { ok: false }, 'the week is closed: refused');
  assert.deepEqual(S.export(), first, 'a closed cell never changes');
});

test('retention: a week is deleted once it ended 12 months ago; the store refuses older weeks', () => {
  const clock = { t: T0 };
  const sql = new NodeSql();
  const S = new Tellingen(sql, { now: () => clock.t });
  S.add(bijdrage(klas(5), CAT).b);
  const end = isoWeek(T0).end;
  const back12 = (ms) => { const d = new Date(ms); d.setUTCMonth(d.getUTCMonth() + 12); return d.getTime(); };
  clock.t = back12(end) - 86400000; // 12 months after the end of the week, minus a day
  assert.equal(S.sweep(), 1 + QS.length, 'kept just under 12 months');
  clock.t = back12(end) + 1;
  assert.ok(cutoff(clock.t) >= end);
  assert.equal(S.sweep(), 0, 'gone after 12 months');
  assert.deepEqual(sql.dump().les_week, []);
  assert.deepEqual(S.add(bijdrage(klas(5), CAT).b), { ok: false }, 'a contribution older than 12 months is never stored');
});

// ---------- the class object: one contribution, just before the wipe ----------
function host(opts) {
  const clock = { t: T0 };
  const sent = [];
  const h = new ClassHost(Object.assign({ cat: CAT, now: () => clock.t, timers: false, tellingen: async (b) => { sent.push(JSON.parse(JSON.stringify(b))); } }, opts || {}));
  const run = (fn) => h.run(fn);
  async function sock(first) {
    const msgs = [];
    const ws = new FakeWs((t) => msgs.push(JSON.parse(t)));
    await run((r) => r.accept(ws, CODE));
    const s = { ws, msgs, send: (m) => run((r) => r.message(ws, JSON.stringify(m))) };
    if (first) await s.send(first);
    return s;
  }
  const advance = async (ms) => { const to = clock.t + ms; while (h.ctx.alarm != null && h.ctx.alarm <= to) { clock.t = Math.max(clock.t, h.ctx.alarm); await h.fireAlarm(); } clock.t = to; };
  return { clock, h, run, sock, sent, advance };
}
async function play(H, teams, args) {
  const c = await H.run((r) => r.createClass(Object.assign({ code: CODE, lesson: WLES, minutes: 25, mode: 'wedstrijd' }, args || {})));
  const T = await H.sock({ t: 'sleutel', key: c.key });
  await T.send({ t: 'hello', v: 1 });
  const ps = [];
  for (let i = 0; i < teams; i++) ps.push(await H.sock({ t: 'hello', team: tid(i), v: 1 }));
  await T.send({ t: 'state', state: 'running' });
  await T.send({ t: 'timer', action: 'start' });
  for (let i = 0; i < teams; i++) {
    const batch = QS.slice(0, 6).map((q, j) => { const [room, qq] = q.split('/'); return ev('answer', { room, q: qq, first: j !== 1, tries: j === 1 ? 2 : 1, choice: j === 1 ? 'c' : 'a' }, CODE, WLES); });
    await ps[i].send({ t: 'events', seq: 1, batch });
  }
  return { c, T, ps };
}

for (const hib of [false, 'always']) {
  test('class object: one contribution just before the wipe, then nothing is left' + (hib ? ' (hibernating)' : ''), async () => {
    const H = host({ hibernate: hib });
    const { T } = await play(H, 6);
    await T.send({ t: 'state', state: 'ended' });
    assert.equal(H.sent.length, 0, 'nothing is counted at the end itself');
    await H.advance(P.ENDED_TTL_MS);
    assert.equal(H.sent.length, 1, 'exactly one contribution, at the wipe');
    assert.deepEqual(Object.keys(H.h.ctx.storage.sql.dump()), [], 'the class is wiped');
    const b = H.sent[0];
    assert.equal(b.week, '2027-W11');
    assert.equal(b.les_week.teams, 6);
    assert.equal(b.vragen.length, 6);
    assert.deepEqual(b.vragen[1].keuzes, { c: 6 });
    assert.equal(b.vragen[1].goedLater, 6);
    const s = JSON.stringify(b);
    assert.ok(!s.includes(CODE) && !s.includes(tid(0)));
    await H.advance(13 * 3600000);
    assert.equal(H.sent.length, 1, 'never twice');
  });
}

test('class object: "Nu wissen" sends the contribution first; 4 teams, counting off or a practice class send nothing', async () => {
  let H = host();
  let g = await play(H, 5);
  await g.T.send({ t: 'wipe' });
  assert.equal(H.sent.length, 1);
  assert.deepEqual(Object.keys(H.h.ctx.storage.sql.dump()), []);
  for (const [teams, args, why] of [[4, {}, '4 teams'], [6, { tellen: false }, 'teacher switched it off'], [6, { oefen: true }, 'practice class']]) {
    H = host();
    g = await play(H, teams, args);
    await g.T.send({ t: 'state', state: 'ended' });
    await H.advance(P.ENDED_TTL_MS);
    assert.equal(H.sent.length, 0, why);
    assert.deepEqual(Object.keys(H.h.ctx.storage.sql.dump()), [], 'wiped anyway');
  }
});

test('class object: a wipe that breaks after the send never counts the class a second time (marker row)', async () => {
  const H = host({ hibernate: 'always' });
  const g = await play(H, 5);
  const st = H.h.ctx.storage, del = st.deleteAll.bind(st);
  let broke = false;
  st.deleteAll = async () => { if (!broke) { broke = true; throw new Error('crash'); } return del(); };
  await g.T.send({ t: 'wipe' }).catch(() => {});
  assert.equal(H.sent.length, 1);
  assert.ok(broke, 'the wipe broke once');
  assert.ok(Object.keys(H.h.ctx.storage.sql.dump()).length > 0, 'the class is still stored');
  // the object wakes up again (a socket), finds the class and ends it the normal way
  const T2 = await H.sock({ t: 'sleutel', key: g.c.key });
  await T2.send({ t: 'wipe' }).catch(() => {});
  await H.advance(25 * 3600000).catch(() => {});
  assert.equal(H.sent.length, 1, 'still one contribution');
});

test('class object: a failing counts object never stops the wipe', async () => {
  const H = host({ tellingen: async () => { throw new Error('down'); } });
  const g = await play(H, 5);
  await g.T.send({ t: 'wipe' });
  assert.deepEqual(Object.keys(H.h.ctx.storage.sql.dump()), []);
});

test('relay-core: a team that reconnects on a new socket counts one reconnection; a wake-up or a fallback request does not', () => {
  const core = RC.create({ now: () => T0, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const c = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = core.connect(c.code, { role: 'pupil', team: tid(1) });
  core.receive(a.conn, JSON.stringify({ t: 'hello', team: tid(1), v: 1 }));
  core.connect(c.code, { role: 'pupil', team: tid(1), resume: true });
  core.connect(c.code, { role: 'pupil', team: tid(1), resume: true, transient: true });
  assert.equal(core.exportClass(c.code).teams[0].rc, undefined);
  core.connect(c.code, { role: 'pupil', team: tid(1) });
  assert.equal(core.exportClass(c.code).teams[0].rc, 1);
});

// ---------- HTTP: the dev server (same Room and Tellingen as the Worker) ----------
test('HTTP: tellen and the test key on POST /api/klas; /api/export only with the key and only cells from 5 lessons', async () => {
  const PROEF = 'proefsleutel-0123456789';
  const clock = { t: T0 + 3600000 }; // the classes and the counts in week 11 of 2027; the export after that week closed
  const S = await startDevServer({ port: 0, static: false, endedTtlMs: 50, now: () => clock.t, exportKey: 'exportsleutel-0123456789', pilot: { PROEF_SLEUTEL: PROEF, OPEN_VANAF: '2000-01-01', OPENBAAR: 'aan' } });
  try {
    const mk = async (body, headers) => (await fetch(S.url + '/api/klas', { method: 'POST', headers: Object.assign({ Origin: 'http://localhost', 'Content-Type': 'application/json' }, headers || {}), body: JSON.stringify(body) })).json();
    const a = await mk({ lesson: WLES, mode: 'wedstrijd' });
    assert.equal(S.exportClass(a.code).cls.tellen, true);
    assert.equal(S.exportClass(a.code).cls.oefen, false);
    const b = await mk({ lesson: WLES, mode: 'wedstrijd', tellen: false });
    assert.equal(S.exportClass(b.code).cls.tellen, false);
    const c = await mk({ lesson: WLES, mode: 'wedstrijd' }, { 'X-Proefsleutel': PROEF });
    assert.equal(S.exportClass(c.code).cls.oefen, true, 'a class made with the test key is a practice class');
    const no = await fetch(S.url + '/api/export');
    assert.equal(no.status, 403);
    const wrong = await fetch(S.url + '/api/export', { headers: { 'X-Exportsleutel': 'nee' } });
    assert.equal(wrong.status, 403);
    for (let i = 0; i < 4; i++) S.tellingen.add(bijdrage(klas(5), CAT).b);
    let e = await (await fetch(S.url + '/api/export', { headers: { 'X-Exportsleutel': 'exportsleutel-0123456789' } })).json();
    assert.deepEqual(e.lesWeek, []);
    S.tellingen.add(bijdrage(klas(5), CAT).b);
    e = await (await fetch(S.url + '/api/export', { headers: { 'X-Exportsleutel': 'exportsleutel-0123456789' } })).json();
    assert.deepEqual(e.lesWeek, [], 'five lessons, but the week is still open');
    clock.t = isoWeek(T0).end + SLUIT_MS;
    e = await (await fetch(S.url + '/api/export', { headers: { 'X-Exportsleutel': 'exportsleutel-0123456789' } })).json();
    assert.equal(e.lesWeek.length, 1);
    assert.equal(e.lesWeek[0].lessen, 5);
  } finally { await S.close(); }
});

test('DM1: the never-store list in code and configuration (logs off, no console output in the relay, no seconds per question)', () => {
  const toml = fs.readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
  assert.match(toml, /\[observability\]\s*\nenabled = false/);
  assert.match(toml, /^logpush = false$/m);
  assert.match(toml, /^TELLINGEN = "aan"$/m);
  assert.match(toml, /name = "TELLINGEN_DO"\s*\nclass_name = "Tellingen"/);
  for (const f of fs.readdirSync(new URL('../src/', import.meta.url))) {
    const src = fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
    assert.ok(!/\bconsole\s*\.\s*(log|info|warn|error|debug|trace)\b/.test(src), f + ' writes to the console');
    assert.ok(!/CF-Connecting-IP['"]\)\s*[^;]*\b(sql|put|exec|storage)\b/i.test(src), f + ' stores an IP');
  }
  // relay-core drops the seconds per question at the door (VE1, 6.2 "Hoe lang een team over een vraag doet, sturen we niet mee").
  const core = RC.create({ now: () => T0, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const c = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = core.connect(c.code, { role: 'pupil', team: tid(1) });
  core.receive(a.conn, JSON.stringify({ t: 'hello', team: tid(1), v: 1 }));
  const [room, q] = QS[0].split('/');
  core.receive(a.conn, JSON.stringify({ t: 'events', seq: 1, batch: [ev('answer', { room, q, first: true, tries: 1, choice: 'a', sec: 41 }, c.code, WLES)] }));
  const st = JSON.stringify(core.dumpTeam(c.code, tid(1)));
  assert.ok(!st.includes('41'), 'no seconds per question in the team state');
});

test('DM1: after a bot lesson the class, admin and counts objects hold only allowed keys', async () => {
  const H = host();
  const g = await play(H, 6);
  const allowedMeta = ['cls', 'keyHash', 'recHash', 'recTry', 'endedAt', 'counter', 'waiting', 'refused', 'v'];
  // proef and onderzoek: the pilot trial (19 December 2026); lk: the tap question after the lesson, one of three values.
  const allowedCls = ['code', 'lesson', 'mode', 'minutes', 'research', 'state', 'timer', 'createdAt', 'expiresAt', 'locked', 'maxTeams', 'vorm', 'tellen', 'oefen', 'proef', 'onderzoek', 'lesCode'];
  const allowedTeam = ['team', 'n', 'label', 'colour', 'name', 'joinedAt', 'room', 'roomsDone', 'answers', 'perRoom', 'qs', 'ch', 'lock', 'finished', 'sec', 'httpAt', 'rc', 'weg', 'lk']; // F6: no pre, post, fun, learned
  await g.T.send({ t: 'state', state: 'ended' });
  const dump = H.h.ctx.storage.sql.dump();
  assert.deepEqual(Object.keys(dump).sort(), ['klas', 'team']);
  for (const row of dump.klas) {
    const m = JSON.parse(row.v);
    assert.deepEqual(Object.keys(m).sort(), ['alarm', 'd']);
    for (const k of Object.keys(m.d)) assert.ok(allowedMeta.includes(k), 'meta ' + k);
    for (const k of Object.keys(m.d.cls)) assert.ok(allowedCls.includes(k), 'cls ' + k);
  }
  for (const row of dump.team) {
    const t = JSON.parse(row.v);
    assert.deepEqual(Object.keys(t).sort(), ['at', 'd']);
    for (const k of Object.keys(t.d.team)) assert.ok(allowedTeam.includes(k), 'team ' + k);
    for (const k of ['pre', 'post', 'fun', 'learned']) assert.ok(!(k in t.d.team), 'no check score or opinion: ' + k);
  }
  const s = JSON.stringify(dump);
  for (const bad of ['198.51', 'Mozilla', 'userAgent', 'ip"', '"sec":4']) assert.ok(!s.includes(bad), bad);
  await H.advance(P.ENDED_TTL_MS);
  const counts = new Tellingen(new NodeSql(), { now: () => H.clock.t });
  assert.ok(counts.add(H.sent[0]).ok);
  const cd = JSON.stringify(counts.sqlApi.dump());
  assert.ok(!cd.includes(CODE) && !cd.includes(tid(0)) && !cd.includes(P.TEAM_NAMES[0]));
});
