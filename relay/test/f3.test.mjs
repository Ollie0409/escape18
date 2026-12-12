/* PLAN v3 F3, teacher control: play time from the end time (DO1), heatmap with the 80 percent rule and without "the most
   chosen wrong option" (DO3, DO6, control room decision), the debrief selection (DO7), the final state once to the teacher
   (DO7, DM2), team management (DO9), the variant groups in the catalog (IF4), 30 teams (VE3), and the F2 review nits
   (care score 0 never in the top 3; the protocol comment about the class goal). Pure modules with a fake clock and the real
   catalog and lesson file (read only). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import B from '../../live/core/board.js';
import Rg from '../../live/core/regie.js';
import { catalogIndex } from '../src/shared.js';
import { ev } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const SLUG = 'maandbudget';
const L = catalog.lessons.find((l) => l.slug === SLUG);
const DATA = Rg.lessonData(fs.readFileSync(new URL('../../' + SLUG + '/index.html', import.meta.url), 'utf8'));
const KEYS = L.rooms.flatMap((r) => r.questions.map((q) => [r.id, q]));
const tid = (i) => 'Team' + String(i).padStart(6, '0');

// ---------- DO1 play time ----------
test('play time: end time minus now minus 8 minutes, rounded down, 15 to 30, default 25, warning under 20', () => {
  const now = new Date(2027, 0, 12, 10, 0, 20).getTime(); // 10:00:20 local time
  assert.deepEqual(Rg.playMinutes('', now), { minutes: 25, raw: null, short: false, err: null });
  assert.deepEqual(Rg.playMinutes(null, now), { minutes: 25, raw: null, short: false, err: null });
  assert.equal(Rg.playMinutes('10:45', now).minutes, 30, '44 minutes left minus 8 = 36, at most 30');
  assert.equal(Rg.playMinutes('10:45', now).raw, 36);
  assert.deepEqual(Rg.playMinutes('10:35', now), { minutes: 26, raw: 26, short: false, err: null }, '34 whole minutes minus 8');
  assert.deepEqual(Rg.playMinutes('10:28', now), { minutes: 19, raw: 19, short: true, err: null }, 'under 20: warning');
  assert.equal(Rg.playMinutes('10:28', now).short, true);
  assert.deepEqual(Rg.playMinutes('10:20', now), { minutes: 15, raw: 11, short: true, err: null }, 'never under 15');
  assert.equal(Rg.playMinutes('10.40', now).minutes, 30, 'a dot works as well');
  assert.equal(Rg.playMinutes('09:50', now).err, 'voorbij');
  assert.equal(Rg.playMinutes('09:50', now).minutes, 25);
  assert.equal(Rg.playMinutes('25:00', now).err, 'tijd');
  assert.equal(Rg.playMinutes('kwart over', now).err, 'tijd');
  // rounded down: 28 minutes and 40 seconds left gives 28 - 8 = 20
  assert.equal(Rg.playMinutes('10:29', new Date(2027, 0, 12, 10, 0, 20).getTime()).raw, 20);
});

// ---------- lesson data ----------
test('lesson data: read from the real lesson file (only read), question meta with options, right answer and explanation', () => {
  assert.ok(DATA && Array.isArray(DATA.rooms));
  const m = Rg.questionMeta(DATA, 'erin-eruit', 'vast');
  assert.equal(m.short, 'Vaste last');
  assert.equal(m.options.length, 4);
  assert.equal(m.correct, 'c');
  assert.ok(m.discuss && m.explain && m.prompt);
  const none = Rg.questionMeta(null, 'brief', 'q1');
  assert.equal(none.prompt, null);
  assert.deepEqual(none.options, []);
  assert.equal(Rg.lessonData('<html>no data</html>'), null);
  assert.equal(Rg.lessonData('window.E18_LESSON={"rooms":[ broken'), null);
});

// ---------- DO3 heatmap ----------
function teamWith(i, answers, extra) {
  const qs = {}, ch = {};
  for (const [k, pts, choice] of answers) { qs[k] = pts; if (choice !== undefined) ch[k] = choice; }
  return Object.assign({ team: tid(i), n: i, label: P.TEAM_NAMES[i - 1], qs, ch, roomsDone: [], finished: false }, extra || {});
}
const K0 = 'erin-eruit/vast';

test('heatmap: per question, from 3 answers, rounded to 10 percent, never team names', () => {
  const teams = [teamWith(1, [[K0, 2, 'c']]), teamWith(2, [[K0, 1, 'a']])];
  let hm = Rg.heatmap(teams, L.rooms, { data: DATA });
  assert.equal(hm.rows.length, KEYS.length);
  let r = hm.rows[0];
  assert.equal(r.answered, 2);
  assert.equal(r.first, null, 'two answers: the question stays empty');
  assert.equal(r.enough, false);
  teams.push(teamWith(3, [[K0, 0, 'a']]));
  hm = Rg.heatmap(teams, L.rooms, { data: DATA });
  r = hm.rows[0];
  assert.deepEqual([r.first, r.later, r.zero], [30, 30, 30], '1 of 3 is 33 percent, rounded to 30');
  assert.equal(r.label, 'Vaste last');
  assert.equal(r.roomTitle, 'Geld erin, geld eruit');
  const text = JSON.stringify(hm);
  for (const t of teams) { assert.ok(!text.includes(t.label), 'no team name in the heatmap'); assert.ok(!text.includes(t.team)); }
  // a team taken out by the teacher (DO9) counts for nothing
  const hm2 = Rg.heatmap(teams.concat([teamWith(4, [[K0, 2, 'c']], { weg: true })]), L.rooms, { data: DATA });
  assert.equal(hm2.teams, 3);
  assert.equal(hm2.rows[0].answered, 3);
});

test('heatmap 80 percent rule: no options and no right answer while fewer than 80 percent of the teams are past the question', () => {
  // 10 teams; 7 answered the first question: 70 percent past
  const teams = [];
  for (let i = 1; i <= 10; i++) teams.push(teamWith(i, i <= 7 ? [[K0, i <= 4 ? 2 : 0, i <= 4 ? 'c' : 'b']] : []));
  let hm = Rg.heatmap(teams, L.rooms, { data: DATA });
  assert.equal(hm.rows[0].past, 7);
  assert.equal(hm.rows[0].open, false);
  assert.equal(hm.rows[0].options, null);
  let sp = Rg.spotlight(teams, L.rooms, { data: DATA }, 'erin-eruit', 'vast');
  assert.equal(sp.open, false);
  assert.equal(sp.options, null);
  assert.equal(sp.answer, null);
  assert.equal(sp.explain, null, 'no explanation either: it gives the answer away');
  assert.equal(sp.ask, 'Bespreek: wat zou jij kiezen, en waarom?');
  assert.equal(sp.prompt, 'Welke uitgave van Sam is een vaste last?');
  const s70 = JSON.stringify(sp);
  for (const o of DATA.rooms[0].questions[0].options) assert.ok(!s70.includes(o[1]), 'no option text under 80 percent: ' + o[1]);
  // an 8th team finished the room without answering this question (a lesson that skips it): it is past it too
  teams[7].roomsDone = ['erin-eruit'];
  hm = Rg.heatmap(teams, L.rooms, { data: DATA });
  assert.equal(hm.rows[0].past, 8);
  assert.equal(hm.rows[0].open, true, '80 percent past: open');
  const opts = hm.rows[0].options;
  assert.deepEqual(opts.map((o) => [o.letter, o.pct, o.right]), [['A', 0, false], ['B', 40, false], ['C', 60, true], ['D', 0, false]]);
  sp = Rg.spotlight(teams, L.rooms, { data: DATA }, 'erin-eruit', 'vast');
  assert.equal(sp.open, true);
  assert.equal(sp.options.find((o) => o.right).text, 'De zorgpremie');
  // Control room decision: never "the most chosen wrong option". No field singles out a wrong option.
  for (const x of [hm.rows[0], sp]) {
    const keys = JSON.stringify(x).toLowerCase();
    assert.ok(!/most|vaakst|meest|top|popular/.test(keys), 'no most-chosen marker');
    for (const o of x.options) assert.deepEqual(Object.keys(o).sort(), ['id', 'letter', 'pct', 'right', 'text']);
  }
  // after the end everything is open (debrief: always full)
  const teams2 = teams.slice(0, 3);
  assert.equal(Rg.heatmap(teams2, L.rooms, { data: DATA, ended: true }).rows[0].open, true);
  assert.equal(Rg.spotlight(teams2, L.rooms, { data: DATA, ended: true }, 'erin-eruit', 'vast').open, true);
});

test('heatmap 80 percent rule with 30 teams: 24 of 30 opens, 23 does not; taken-out teams do not count; a late joiner can close it again', () => {
  const mk = (n) => { const t = []; for (let i = 1; i <= 30; i++) t.push(teamWith(i, i <= n ? [[K0, 2, 'c']] : [])); return t; };
  assert.equal(Rg.heatmap(mk(23), L.rooms, { data: DATA }).rows[0].open, false, '23 of 30 is 76.7 percent');
  assert.equal(Rg.heatmap(mk(24), L.rooms, { data: DATA }).rows[0].open, true, '24 of 30 is exactly 80 percent');
  // 23 past, but 3 of the 7 others were taken out: 23 of 27 is 85 percent
  const t = mk(23);
  for (let i = 28; i <= 30; i++) t[i - 1].weg = true;
  const hm = Rg.heatmap(t, L.rooms, { data: DATA });
  assert.equal(hm.teams, 27);
  assert.equal(hm.rows[0].open, true);
  // a taken-out team's answers count for nothing either
  const t2 = mk(24);
  for (let i = 1; i <= 3; i++) t2[i - 1].weg = true;
  assert.equal(Rg.heatmap(t2, L.rooms, { data: DATA }).rows[0].answered, 21);
  // a late joiner without answers: 24 of 30 becomes 24 of 31 (77 percent): closed again, nothing shown
  const late = mk(24); late.push(teamWith(31, []));
  const h2 = Rg.heatmap(late, L.rooms, { data: DATA });
  assert.equal(h2.rows[0].open, false);
  assert.equal(h2.rows[0].options, null);
});

test('spotlight: a number question shows the right number once open; fewer than 3 choices show only the right option', () => {
  const k = 'erin-eruit/totaalvast', teams = [];
  for (let i = 1; i <= 5; i++) teams.push(teamWith(i, [[k, 2]], { roomsDone: ['erin-eruit'] }));
  const sp = Rg.spotlight(teams, L.rooms, { data: DATA }, 'erin-eruit', 'totaalvast');
  assert.equal(sp.open, true);
  assert.equal(sp.options, null);
  assert.equal(sp.answer, '€ 215');
  const t2 = [teamWith(1, [[K0, 2, 'c']], { finished: true }), teamWith(2, [[K0, 2]], { finished: true }), teamWith(3, [[K0, 2]], { finished: true })];
  const sp2 = Rg.spotlight(t2, L.rooms, { data: DATA }, 'erin-eruit', 'vast');
  assert.equal(sp2.options, null);
  assert.equal(sp2.answer, 'De zorgpremie');
  assert.equal(Rg.spotlight(t2, L.rooms, { data: DATA }, 'erin-eruit', 'bestaat-niet'), null);
});

// ---------- DO7 debrief ----------
test('debrief: the three questions with the lowest share right at the first try (from 3 answers), concept, one sentence, a question', () => {
  const teams = [];
  // first-try shares per question index: 0 -> 100, 1 -> 0, 2 -> 33, 3 -> 66, 4 -> 0 (only 2 answers), the rest unanswered
  const plan = [[2, 2, 2, 2, 2, 2], [0, 1, 0, 0, 0, 0], [2, 1, 1, 0, 2, 0], [2, 2, 1, 2, 2, 0]];
  for (let i = 0; i < 6; i++) {
    const ans = plan.map((p, qi) => [KEYS[qi].join('/'), p[i]]);
    if (i < 2) ans.push([KEYS[4].join('/'), 0]);
    teams.push(teamWith(i + 1, ans));
  }
  const db = Rg.debrief(teams, L.rooms, { data: DATA });
  assert.equal(db.few, false);
  assert.equal(db.title, 'Drie begrippen om te bespreken');
  assert.deepEqual(db.items.map((x) => x.q), [KEYS[1][1], KEYS[2][1], KEYS[3][1]], 'lowest first; a question with 2 answers does not count');
  assert.deepEqual(db.items.map((x) => x.pct), [0, 30, 70]);
  for (const it of db.items) { assert.ok(it.concept && it.explain && it.ask, JSON.stringify(it)); assert.ok(!/[\u2013\u2014]/.test(it.explain + it.ask)); }
  assert.equal(db.items[0].concept, 'Vaste lasten samen');
  assert.equal(db.items[0].explain, '€ 160 + € 18 + € 25 + € 12 = € 215. Kleding, de snack en het cadeau zijn dagelijkse uitgaven.', 'a sum gets the next sentence');
  assert.equal(db.items[2].explain, '10 procent van € 640 is € 64.', 'one sentence');
  assert.equal(db.items[0].ask, DATA.rooms[0].discuss[0]);
  assert.equal(new Set(db.items.map((x) => x.ask)).size, 3, 'three concepts from one room: never the same question twice');
  assert.equal(db.items[1].ask, DATA.debrief[0], 'second concept from the same room: the lesson\'s own debrief question');
  assert.equal(db.items[2].ask, DATA.rooms[1].discuss[0]);
  // under 5 teams: "Om nog even te bespreken"
  const few = Rg.debrief(teams.slice(0, 4), L.rooms, { data: DATA });
  assert.equal(few.few, true);
  assert.equal(few.title, 'Om nog even te bespreken');
  // not enough answers anywhere: the lesson's own debrief questions fill the three places, without numbers
  const empty = Rg.debrief([teamWith(1, [])], L.rooms, { data: DATA });
  assert.equal(empty.items.length, 3);
  assert.deepEqual(empty.items.map((x) => x.ask), DATA.debrief.slice(0, 3));
  assert.ok(empty.items.every((x) => x.pct === null && x.concept === null));
  // nothing per team in the debrief
  const s = JSON.stringify(db);
  for (const t of teams) assert.ok(!s.includes(t.label) && !s.includes(t.team));
});

// ---------- relay: choices, final state, team management ----------
function setup() {
  const clock = { t: 1_800_000_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, questions: CAT.questions, known: CAT.known, wedstrijd: CAT.wedstrijd });
  return { core, clock };
}
const rx = (core, conn, msg) => core.receive(conn, JSON.stringify(msg));
const to = (core, outs, conn) => outs.filter((o) => core.conns(o.code, o.to).includes(conn)).map((o) => o.msg);
function join(core, code, team) {
  const r = core.connect(code, { role: 'pupil', team });
  const outs = rx(core, r.conn, { t: 'hello', team, v: 1 });
  return { conn: r.conn, outs, welcome: to(core, outs, r.conn).find((m) => m.t === 'welcome') };
}
function teacherConn(core, c) {
  const r = core.connect(c.code, { role: 'teacher', key: c.key });
  rx(core, r.conn, { t: 'hello' });
  return r.conn;
}
const evW = (type, data, code) => ev(type, data, code, SLUG);

test('relay keeps the first choice per question in a wedstrijd only (option ids, never a typed number)', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  rx(core, a.conn, { t: 'events', seq: 1, batch: [
    evW('answer', { room: 'erin-eruit', q: 'vast', choice: 'b', first: false, tries: 2, right: true }, w.code),
    evW('answer', { room: 'erin-eruit', q: 'vast', choice: 'c', first: true, tries: 1, right: true }, w.code), // replay: ignored
    evW('answer', { room: 'erin-eruit', q: 'totaalvast', choice: 215, first: true, tries: 1, right: true }, w.code),
    evW('answer', { room: 'buffer', q: 'waarvoor', choice: ['c', 'a'], first: true, tries: 1, right: true }, w.code)
  ] });
  const T = core.exportClass(w.code).teams[0];
  assert.deepEqual(T.ch, { 'erin-eruit/vast': 'b', 'buffer/waarvoor': ['a', 'c'] });
  assert.equal(T.qs['erin-eruit/vast'], 1);
  // made-up question ids keep no choice (the team state stays small enough for a socket attachment)
  rx(core, a.conn, { t: 'events', seq: 2, batch: Array.from({ length: 30 }, (_, i) => evW('answer', { room: 'erin-eruit', q: 'nep' + i, choice: 'a', first: true, tries: 1 }, w.code)) });
  assert.deepEqual(core.exportClass(w.code).teams[0].ch, T.ch);
  // a host without a question list keeps at most 20
  const bare = RC.create({ rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  const w2 = bare.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const a2 = join(bare, w2.code, tid(5));
  rx(bare, a2.conn, { t: 'events', seq: 1, batch: Array.from({ length: 30 }, (_, i) => evW('answer', { room: 'erin-eruit', q: 'nep' + i, choice: 'a', first: true, tries: 1 }, w2.code)) });
  assert.equal(Object.keys(bare.exportClass(w2.code).teams[0].ch).length, 20);
  assert.deepEqual(RC.questionsFromCatalog(catalog)(SLUG), KEYS.map((k) => k.join('/')));
  // a gewone les keeps no choices
  const les = core.createClass({ lesson: SLUG });
  const b = join(core, les.code, tid(2));
  rx(core, b.conn, { t: 'events', seq: 1, batch: [evW('answer', { room: 'erin-eruit', q: 'vast', choice: 'b', first: true, tries: 1 }, les.code)] });
  assert.equal(core.exportClass(les.code).teams[0].ch, undefined);
  // the choices survive a dump and a rebuild (row or socket attachment)
  const d = core.dumpTeam(w.code, tid(1));
  assert.deepEqual(d.team.ch, T.ch);
});

test('eindstand: at the end of a wedstrijd the final team states go once, only to the teacher (manual end and the alarm)', () => {
  const { core, clock } = setup();
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd', minutes: 20 });
  const tc = teacherConn(core, w);
  const a = join(core, w.code, tid(1));
  rx(core, tc, { t: 'state', state: 'running' });
  rx(core, tc, { t: 'timer', action: 'start' });
  rx(core, a.conn, { t: 'events', seq: 1, batch: [evW('answer', { room: 'erin-eruit', q: 'vast', choice: 'c', first: true, tries: 1, right: true }, w.code)] });
  const outs = rx(core, tc, { t: 'state', state: 'ended' });
  const fin = outs.filter((o) => o.msg.t === 'eindstand');
  assert.equal(fin.length, 1);
  assert.equal(fin[0].to, 'teacher');
  assert.deepEqual(to(core, outs, a.conn).filter((m) => m.t === 'eindstand'), [], 'pupils never get the other teams');
  assert.equal(fin[0].msg.teams.length, 1);
  assert.deepEqual(fin[0].msg.teams[0].ch, { 'erin-eruit/vast': 'c' });
  assert.equal(fin[0].msg.cls.state, 'ended');
  assert.deepEqual(rx(core, tc, { t: 'state', state: 'ended' }), [], 'only once');
  // the alarm (hard stop) sends it too
  const w2 = core.createClass({ lesson: SLUG, mode: 'wedstrijd', minutes: 1 });
  const tc2 = teacherConn(core, w2);
  rx(core, tc2, { t: 'state', state: 'running' });
  rx(core, tc2, { t: 'timer', action: 'start' });
  clock.t += 60000 + P.STOP_GRACE_MS;
  assert.equal(core.tick().filter((o) => o.msg.t === 'eindstand' && o.code === w2.code).length, 1);
  // a gewone les has no eindstand
  const les = core.createClass({ lesson: SLUG });
  const tc3 = teacherConn(core, les);
  rx(core, tc3, { t: 'state', state: 'running' });
  assert.equal(rx(core, tc3, { t: 'state', state: 'ended' }).filter((o) => o.msg.t === 'eindstand').length, 0);
});

test('DO9: take a team out and back (score unchanged, goal without it), a new name only from the list; pupils cannot', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const tc = teacherConn(core, w);
  const a = join(core, w.code, tid(1)), b = join(core, w.code, tid(2));
  rx(core, tc, { t: 'state', state: 'running' });
  rx(core, a.conn, { t: 'events', seq: 1, batch: [evW('answer', { room: 'erin-eruit', q: 'vast', choice: 'c', first: true, tries: 1, right: true }, w.code), evW('room', { room: 'erin-eruit' }, w.code)] });
  const before = core.exportClass(w.code).teams[0];
  // a pupil cannot
  assert.deepEqual(to(core, rx(core, b.conn, { t: 'weg', team: tid(1), on: true }), b.conn), [{ t: 'error', code: 'docent' }]);
  assert.deepEqual(to(core, rx(core, b.conn, { t: 'hernoem', team: tid(1) }), b.conn), [{ t: 'error', code: 'docent' }]);
  let outs = rx(core, tc, { t: 'weg', team: tid(1), on: true });
  assert.deepEqual(to(core, outs, a.conn).filter((m) => m.t === 'weg'), [{ t: 'weg', on: true }]);
  assert.deepEqual(to(core, outs, b.conn).filter((m) => m.t === 'weg'), [], 'only the team itself hears it');
  const goal = to(core, outs, b.conn).find((m) => m.t === 'doel');
  assert.deepEqual(goal, { t: 'doel', open: 0, goal: P.classGoal(1, 4) }, 'the goal counts the active teams only');
  assert.equal(to(core, outs, tc).find((m) => m.t === 'team').team.weg, true);
  assert.deepEqual(rx(core, tc, { t: 'weg', team: tid(1), on: true }), [], 'no change, no output');
  // a reconnect while out: the welcome says so
  const again = join(core, w.code, tid(1));
  assert.equal(again.welcome.weg, true);
  outs = rx(core, tc, { t: 'weg', team: tid(1), on: false });
  const after = core.exportClass(w.code).teams[0];
  assert.equal(after.weg, undefined);
  assert.deepEqual([after.qs, after.roomsDone], [before.qs, before.roomsDone], 'same score after putting it back');
  assert.deepEqual(to(core, outs, b.conn).find((m) => m.t === 'doel'), { t: 'doel', open: 1, goal: P.classGoal(2, 4) });
  // rename: the first free name from the list
  const oldName = after.name;
  outs = rx(core, tc, { t: 'hernoem', team: tid(1) });
  const named = core.exportClass(w.code).teams[0];
  assert.equal(named.name, 2, 'names 0 and 1 are taken; 2 is the first free one');
  assert.notEqual(named.name, oldName);
  assert.equal(named.label, P.TEAM_NAMES[2]);
  assert.deepEqual(to(core, outs, a.conn).find((m) => m.t === 'naam'), { t: 'naam', name: 2, label: P.TEAM_NAMES[2] });
  assert.deepEqual(rx(core, tc, { t: 'hernoem', team: 'Onbekend01' }), []);
  // nothing after the end
  rx(core, tc, { t: 'state', state: 'ended' });
  assert.deepEqual(rx(core, tc, { t: 'weg', team: tid(2), on: true }), []);
  assert.deepEqual(rx(core, tc, { t: 'hernoem', team: tid(2) }), []);
  // a gewone les has no names to give
  const les = core.createClass({ lesson: SLUG });
  const tl = teacherConn(core, les);
  join(core, les.code, tid(3));
  assert.deepEqual(rx(core, tl, { t: 'hernoem', team: tid(3) }), []);
});

test('VE3: the teacher raises the limit to 30 teams; team 31 is refused; the board shows no taken-out team', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const tc = teacherConn(core, w);
  for (let i = 1; i <= 20; i++) assert.ok(join(core, w.code, tid(i)).welcome, 'team ' + i);
  assert.deepEqual(to(core, join(core, w.code, tid(21)).outs, core.connect(w.code, { role: 'pupil', team: tid(99) }).conn), []);
  assert.equal(join(core, w.code, tid(22)).welcome, undefined, 'full at 20');
  assert.deepEqual(rx(core, tc, { t: 'teams', max: 31 }), [], 'never above 30');
  assert.equal(to(core, rx(core, tc, { t: 'teams', max: 30 }), tc)[0].max, 30);
  for (let i = 21; i <= 30; i++) assert.ok(join(core, w.code, tid(i)).welcome, 'team ' + i);
  assert.equal(join(core, w.code, tid(31)).welcome, undefined);
  assert.equal(core.exportClass(w.code).teams.length, 30);
  assert.equal(new Set(core.exportClass(w.code).teams.map((t) => t.name)).size, 30, '30 different names from the list');
});

// ---------- board: F2 review nit, taken-out teams ----------
test('top 3: a team with care score 0 never shows, also when fewer than 3 teams score more; taken-out teams neither', () => {
  const R = L.rooms.map((r) => r.id);
  const k = (i) => KEYS[i].join('/');
  const mk = (n, pts, o) => Object.assign({ team: tid(n), n, label: 'T' + n, roomsDone: [R[0]], qs: Object.fromEntries(pts.map((p, i) => [k(i), p])), finished: false }, o || {});
  const ts = [mk(1, [2, 2, 2]), mk(2, [0, 0, 0]), mk(3, [0, 0]), mk(4, [0])];
  const t = B.top3(ts, L.rooms);
  assert.equal(t.ready, true);
  assert.deepEqual(t.places.map((p) => [p.place, p.teams.map((x) => x.label)]), [[1, ['T1']]]);
  assert.ok(!JSON.stringify(t).includes('"care":0'));
  // all at 0: an empty top 3, not a list of zeros
  assert.deepEqual(B.top3([mk(1, [0]), mk(2, [0]), mk(3, [0])], L.rooms).places, []);
  // a team taken out by the teacher is not ranked and not in the goal
  const t2 = B.top3([mk(1, [2]), mk(2, [2], { weg: true }), mk(3, [1]), mk(4, [1])], L.rooms);
  assert.ok(!JSON.stringify(t2).includes('T2'));
  assert.equal(B.classGoal([mk(1, [2]), mk(2, [2], { weg: true })], L.rooms).open, 1);
});

test('protocol: the comment about the class goal matches the code (the ack carries no goal); F3 frames in the lists', () => {
  const src = fs.readFileSync(new URL('../../live/core/protocol.js', import.meta.url), 'utf8');
  assert.ok(!/ack carries the class goal/.test(src), 'old comment gone');
  assert.match(src, /The ack only confirms frames/);
  for (const t of ['weg', 'hernoem']) { assert.ok(P.TEACHER_ONLY.includes(t)); assert.ok(P.MSG.teacherToRelay.includes(t)); }
  for (const t of ['eindstand', 'weg', 'naam']) assert.ok(P.MSG.relayToClient.includes(t));
  // the relay never puts the goal in an ack
  const { core } = setup();
  const w = core.createClass({ lesson: SLUG, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  const acks = to(core, rx(core, a.conn, { t: 'events', seq: 1, batch: [evW('room', { room: 'erin-eruit' }, w.code)] }), a.conn).filter((m) => m.t === 'ack');
  assert.deepEqual(acks, [{ t: 'ack', seq: 1 }]);
});

// ---------- IF4: variants ----------
test('catalog: variants point at their base lesson; Route 18 and Verzekerd never; the base and the variant both exist', () => {
  const bySlug = Object.fromEntries(catalog.lessons.map((l) => [l.slug, l]));
  const variants = catalog.lessons.filter((l) => l.variantOf);
  assert.deepEqual(variants.map((l) => [l.slug, l.variantOf]).sort(), [['eerste-bijbaan-mbo', 'eerste-bijbaan'], ['je-eerste-maand-vmbo', 'eerste-maand'], ['studiefinanciering-mbo', 'studiefinanciering']]);
  for (const v of variants) { assert.ok(bySlug[v.variantOf], v.variantOf); assert.equal(bySlug[v.variantOf].variantOf, undefined, 'one level only'); }
  for (const never of ['route-18', 'verzekerd']) assert.equal(bySlug[never].variantOf, undefined);
  // the class goal follows the variant's own rooms
  const base = bySlug['eerste-bijbaan'], mbo = bySlug['eerste-bijbaan-mbo'];
  assert.equal(B.classGoal([{ roomsDone: [] }, { roomsDone: [] }], mbo.rooms).goal, P.classGoal(2, mbo.rooms.length));
  assert.equal(B.classGoal([{ roomsDone: [] }, { roomsDone: [] }], base.rooms).goal, P.classGoal(2, base.rooms.length));
});
