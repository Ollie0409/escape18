/* Wedstrijdmodus in the relay: class mode, catalog flags, the fixed team name list (no switching, PLAN v3 LE2), the game form
   ({t:'vorm'}, SP2), the class goal for pupils ({t:'doel'}) and the recovery code that random tries cannot use up (DO16).
   relay-core with a fake clock and the real catalog; one HTTP check against the dev-server and room.js. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex, parseCreateBody } from '../src/shared.js';
import { startDevServer } from '../dev-server.mjs';
import { createClass, ev, begin } from './helpers.mjs';
import { ClassHost } from '../node-host.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const WLES = 'maandbudget'; // wedstrijd: true (live/sim)
const ROOM = 'erin-eruit', Q = 'vast';

function setup() {
  const clock = { t: 1_800_000_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  return { core, clock };
}
const rx = (core, conn, msg) => core.receive(conn, typeof msg === 'string' ? msg : JSON.stringify(msg));
const to = (core, outs, conn) => outs.filter((o) => core.conns(o.code, o.to).includes(conn)).map((o) => o.msg);
function join(core, code, team) {
  const r = core.connect(code, { role: 'pupil', team });
  assert.ok(r.ok, r.err);
  const outs = rx(core, r.conn, { t: 'hello', team, v: 1 });
  return { conn: r.conn, outs, welcome: to(core, outs, r.conn).find((m) => m.t === 'welcome') };
}
const tid = (i) => 'Team' + String(i).padStart(6, '0');
const evW = (type, data, code) => ev(type, data, code, WLES);

test('catalog: wedstrijd flag per lesson; route-18, its reserve address and verzekerd only as "proef", never true; global flag off in core/config.js', () => {
  for (const l of catalog.lessons) {
    if (P.PROEF_LESSEN.indexOf(l.slug) >= 0) assert.ok(l.wedstrijd === 'proef' || l.wedstrijd === false, l.slug + ': only the pilot trial (19 December 2026)');
    else assert.equal(typeof l.wedstrijd, 'boolean', l.slug);
    assert.equal(CAT.wedstrijd(l.slug), l.wedstrijd === true || l.wedstrijd === 'proef');
    assert.equal(CAT.proef(l.slug), P.PROEF_LESSEN.indexOf(l.slug) >= 0);
  }
  for (const pilot of ['route-18', 'route-18-v11', 'verzekerd']) assert.equal(catalog.lessons.find((l) => l.slug === pilot).wedstrijd, 'proef');
  assert.equal(CAT.wedstrijd('bestaat-niet'), false);
  assert.equal(RC.wedstrijdFromCatalog(catalog)('route-18'), false, 'the local host (no key check) never runs a pilot lesson');
  assert.equal(RC.wedstrijdFromCatalog(catalog, true)('route-18'), true);
  assert.equal(RC.wedstrijdFromCatalog(catalog)(WLES), true);
  // A pilot lesson with wedstrijd: true in a catalog stays closed: only 'proef' opens it (and then only with a key).
  assert.equal(catalogIndex({ lessons: [{ slug: 'route-18', rooms: [], wedstrijd: true }] }).wedstrijd('route-18'), false);
  const cfg = fs.readFileSync(new URL('../../live/core/config.js', import.meta.url), 'utf8');
  assert.match(cfg, /window\.E18P_CONFIG = \{ relay: '', wedstrijd: false,/);
});

test('mode: only wedstrijd (F6, no les mode), only for flagged lessons; research always off (DM3); mode in cls, welcome and snapshot', () => {
  const { core } = setup();
  const dflt = core.createClass({ lesson: WLES, research: true });
  assert.equal(core.exportClass(dflt.code).cls.mode, 'wedstrijd', 'no mode given: a wedstrijd');
  assert.equal(core.exportClass(dflt.code).cls.research, false, 'PLAN v3 DM3: never research logging in the live mode');
  assert.throws(() => core.createClass({ lesson: 'route-18', mode: 'wedstrijd' }), /proef/, 'a pilot lesson only when the host checked a key');
  assert.throws(() => core.createClass({ lesson: 'verzekerd', mode: 'wedstrijd' }), /proef/);
  assert.throws(() => core.createClass({ lesson: WLES, mode: 'race' }), /mode/);
  assert.throws(() => core.createClass({ lesson: WLES, mode: 'les' }), /mode/, 'the les mode is gone (F6)');
  const flagless0 = catalog.lessons.find((l) => l.wedstrijd === false);
  assert.throws(() => core.createClass({ lesson: flagless0.slug }), /wedstrijd/, 'a lesson without the flag never runs live');
  assert.deepEqual(P.MODES, ['wedstrijd']);
  // Without the option nothing may run as a wedstrijd (safe default for other hosts).
  assert.throws(() => RC.create({ rooms: CAT.rooms, known: CAT.known }).createClass({ lesson: WLES, mode: 'wedstrijd' }), /wedstrijd/);

  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd', research: true });
  assert.equal(core.exportClass(w.code).cls.mode, 'wedstrijd');
  assert.equal(core.exportClass(w.code).cls.research, false, 'competition changes the measuring situation');
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  const snap = rx(core, t, { t: 'hello' })[0].msg;
  assert.equal(snap.cls.mode, 'wedstrijd');
  const p = join(core, w.code, tid(1));
  assert.equal(p.welcome.mode, 'wedstrijd');
  assert.equal(p.welcome.research, false);
  const q = join(core, dflt.code, tid(2));
  assert.equal(q.welcome.mode, 'wedstrijd');
  assert.equal(q.welcome.name, 0);
  assert.deepEqual(p.welcome.sc, { qs: {}, roomsDone: [], finished: false });
  assert.equal(p.welcome.vorm, 'klasdoel', 'SP2: the class goal is the default game form');
  assert.deepEqual(p.welcome.doel, { open: 0, goal: P.classGoal(1, CAT.rooms(WLES).length) });
  assert.equal(snap.cls.vorm, 'klasdoel');
  assert.equal(q.welcome.label, P.TEAM_NAMES[0]);
});

test('a class only switches to another wedstrijd lesson', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  assert.deepEqual(rx(core, t, { t: 'lesson', slug: 'route-18' }), [], 'never from an ordinary class to a pilot trial lesson');
  const flagless = catalog.lessons.find((l) => !l.wedstrijd && l.slug !== 'route-18');
  assert.deepEqual(rx(core, t, { t: 'lesson', slug: flagless.slug }), [], 'a lesson without the flag (live/sim) is refused');
  assert.equal(core.exportClass(w.code).cls.lesson, WLES);
  assert.equal(rx(core, t, { t: 'lesson', slug: WLES, minutes: 25 })[0].msg.minutes, 25);
});

test('TEAM_NAMES: 40 distinct names, at most 22 characters, "De " plus one word, no dashes', () => {
  const N = P.TEAM_NAMES;
  assert.equal(N.length, 40);
  assert.equal(new Set(N).size, 40);
  assert.equal(new Set(N.map((n) => n.toLowerCase())).size, 40);
  for (const n of N) {
    assert.ok(n.length <= 22, n);
    assert.match(n, /^De [A-Z][a-zà-ÿ']+$/, n);
    assert.doesNotMatch(n, /[–—-]/, n);
  }
  // distinct at a glance: no two names share the word after "De " up to its first 6 letters
  const heads = N.map((n) => n.slice(3, 9).toLowerCase());
  assert.equal(new Set(heads).size, 40, 'prefixes ' + heads.join(','));
  assert.equal(P.teamName(0), 'De Tegoedtijgers');
  assert.equal(P.teamName(40), null);
  assert.equal(P.teamName('1'), null);
  assert.equal(P.teamName(1.5), null);
  assert.ok(!P.MSG.pupilToRelay.includes('name'), 'LE2: no name switching');
  assert.ok(!P.MSG.relayToClient.includes('names'));
  assert.ok(P.MSG.relayToClient.includes('vorm') && P.MSG.relayToClient.includes('doel'));
  assert.ok(P.TEACHER_ONLY.includes('vorm'));
});

test('names: the relay gives the first free name; label becomes the name for the teacher; never more teams than names', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1));
  assert.equal(a.welcome.name, 0);
  assert.equal(a.welcome.label, 'De Tegoedtijgers');
  assert.equal(a.welcome.taken, undefined);
  assert.equal(a.welcome.left, undefined);
  const teamUp = to(core, a.outs, t).find((m) => m.t === 'team');
  assert.equal(teamUp.team.label, 'De Tegoedtijgers');
  assert.equal(teamUp.team.name, 0);
  const b = join(core, w.code, tid(2));
  assert.equal(b.welcome.label, 'De Budgetbevers');
  assert.deepEqual(to(core, b.outs, a.conn), [], 'nothing about names goes to the other teams');
  assert.equal(join(core, w.code, tid(3)).welcome.name, 2);
  // reconnect keeps the name
  assert.equal(join(core, w.code, tid(1)).welcome.label, P.TEAM_NAMES[0]);
  // VE3: at most 30 teams (the teacher raised it from 20), so the 40 names are always enough
  rx(core, t, { t: 'teams', max: P.MAX_TEAMS_UP });
  for (let i = 4; i <= 31; i++) join(core, w.code, tid(i));
  const teams = core.exportClass(w.code).teams;
  assert.equal(teams.length, P.MAX_TEAMS_UP, 'the 31st team is refused');
  assert.equal(teams.filter((T) => T.name !== null).length, P.MAX_TEAMS_UP);
  assert.ok(P.TEAM_NAMES.length >= P.MAX_TEAMS_UP);
  assert.equal(new Set(teams.map((T) => T.label)).size, teams.length);
});

test('LE2: a name frame changes nothing (no switching, never text)', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1));
  const rev = core.rev(w.code);
  for (const bad of [{ i: 3 }, { i: 3, label: 'Mijn eigen naam' }, {}]) assert.deepEqual(rx(core, a.conn, Object.assign({ t: 'name' }, bad)), []);
  assert.equal(core.rev(w.code), rev, 'nothing stored');
  assert.equal(core.exportClass(w.code).teams[0].label, P.TEAM_NAMES[0]);
  assert.equal(JSON.stringify(core.exportClass(w.code)).includes('Mijn eigen naam'), false);
});

test('SP2 game form: klasdoel by default, race with one teacher click (also during the lesson), never by a pupil', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1));
  assert.deepEqual(rx(core, a.conn, { t: 'vorm', vorm: 'race' }).map((o) => o.msg), [{ t: 'error', code: 'docent' }]);
  assert.equal(core.exportClass(w.code).cls.vorm, 'klasdoel');
  const outs = rx(core, t, { t: 'vorm', vorm: 'race' });
  assert.deepEqual(to(core, outs, a.conn), [{ t: 'vorm', vorm: 'race' }]);
  assert.deepEqual(to(core, outs, t), [{ t: 'vorm', vorm: 'race' }]);
  assert.deepEqual(rx(core, t, { t: 'vorm', vorm: 'race' }), [], 'no change, no message');
  assert.deepEqual(rx(core, t, { t: 'vorm', vorm: 'alle' }), [], 'only klasdoel or race');
  rx(core, t, { t: 'state', state: 'running' });
  assert.equal(rx(core, t, { t: 'vorm', vorm: 'klasdoel' })[0].msg.vorm, 'klasdoel', 'switch back during the lesson');
  rx(core, t, { t: 'state', state: 'ended' });
  assert.deepEqual(rx(core, t, { t: 'vorm', vorm: 'race' }), [], 'not after the end');
  // the form survives dump/load; an old stored class gets klasdoel
  const d = JSON.parse(JSON.stringify(core.dump()));
  const core2 = RC.create({ rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  core2.load(d);
  assert.equal(core2.exportClass(w.code).cls.vorm, 'klasdoel');
  delete d.classes[w.code].cls.vorm;
  const core3 = RC.create({ rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  core3.load(d);
  assert.equal(core3.exportClass(w.code).cls.vorm, 'klasdoel');
});

test('SP2 class goal for pupils: at the start, and only when the rooms open or the teams change; also on the fallback', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1)), b = join(core, w.code, tid(2)), c = join(core, w.code, tid(3));
  const goal = P.classGoal(3, CAT.rooms(WLES).length);
  const start = rx(core, t, { t: 'state', state: 'running' });
  assert.deepEqual(to(core, start, b.conn).find((m) => m.t === 'doel'), { t: 'doel', open: 0, goal });
  // an answer changes no room: no goal message
  const ans = rx(core, a.conn, { t: 'events', seq: 1, batch: [evW('answer', { room: ROOM, q: Q, first: true, tries: 1 }, w.code)] });
  assert.ok(!ans.some((o) => o.msg.t === 'doel'));
  // a room: every pupil gets the new count, once
  const room = rx(core, a.conn, { t: 'events', seq: 2, batch: [evW('room', { room: ROOM }, w.code)] });
  for (const p of [a, b, c]) assert.deepEqual(to(core, room, p.conn).filter((m) => m.t === 'doel'), [{ t: 'doel', open: 1, goal }]);
  assert.ok(!to(core, room, t).some((m) => m.t === 'doel'), 'the teacher computes it from the team states');
  // the same room again: no change, no message
  assert.ok(!rx(core, a.conn, { t: 'events', seq: 3, batch: [evW('room', { room: ROOM }, w.code)] }).some((o) => o.msg.t === 'doel'));
  // a late team admitted after the start raises the goal for everyone
  const late = core.connect(w.code, { role: 'pupil', team: tid(4) }).conn;
  assert.deepEqual(rx(core, late, { t: 'hello', team: tid(4) }).map((o) => o.msg.t), ['wait', 'waiting']);
  const adm = rx(core, t, { t: 'admit', all: true });
  assert.deepEqual(to(core, adm, b.conn).find((m) => m.t === 'doel'), { t: 'doel', open: 1, goal: P.classGoal(4, CAT.rooms(WLES).length) });
  const w4 = to(core, adm, late).find((m) => m.t === 'welcome');
  assert.deepEqual(w4.doel, { open: 1, goal: P.classGoal(4, CAT.rooms(WLES).length) });
  // a fallback request gets the form and the goal with the class state
  const f = core.connect(w.code, { role: 'pupil', team: tid(2), transient: true, resume: true }).conn;
  const st = core.stand(f).map((o) => o.msg);
  assert.deepEqual(st.find((m) => m.t === 'vorm'), { t: 'vorm', vorm: 'klasdoel' });
  assert.equal(st.find((m) => m.t === 'doel').open, 1);
  core.drop(f);
});

test('DO16 and the F1 review: random recovery codes from someone with the class code never use a try or shut the teacher out', () => {
  const clock = { t: 1_800_000_000_000 };
  const core = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd, secret: 'geheim-van-de-relay' });
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  assert.ok(P.checkRecoveryCode(w.recovery, 'geheim-van-de-relay'));
  assert.equal(P.checkRecoveryCode(w.recovery, ''), false, 'the public algorithm without the secret does not make it');
  // 200 guesses with the right format (and check characters as anyone can compute them without the secret). About one in 961
  // random codes passes the secret check by chance; those are tries (below), the rest never are.
  for (let i = 0; i < 200; i++) {
    let x; do x = P.newRecoveryCode(); while (P.checkRecoveryCode(x, 'geheim-van-de-relay'));
    const g = core.recover(w.code, x);
    assert.equal(g.ok, false);
    assert.equal(g.err, 'herstel');
    assert.equal(g.left, P.RECOVERY_TRIES, 'no try used');
  }
  assert.equal(core.recover(w.code, 'ABCDEFGHJK').err, 'herstel');
  const ok = core.recover(w.code, w.recovery);
  assert.equal(ok.ok, true, 'the teacher takes over at once');
  // the lock itself still stands for codes that pass the check: 5 of those (only with the secret) close it for 10 minutes
  const w2 = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  for (let i = 0; i < P.RECOVERY_TRIES; i++) { let x; do x = P.newRecoveryCode(undefined, 'geheim-van-de-relay'); while (x === w2.recovery); core.recover(w2.code, x); }
  assert.equal(core.recover(w2.code, w2.recovery).err, 'dicht');
  clock.t += P.RECOVERY_LOCK_MS + 1;
  assert.equal(core.recover(w2.code, w2.recovery).ok, true);
  // wrong tries only add up within one window of 10 minutes: 4 lucky ones spread over an hour never close it
  const w3 = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  for (let i = 0; i < 8; i++) {
    let x; do x = P.newRecoveryCode(undefined, 'geheim-van-de-relay'); while (x === w3.recovery);
    const g = core.recover(w3.code, x);
    assert.equal(g.err, 'herstel', 'try ' + i);
    if (i % 4 === 3) clock.t += P.RECOVERY_LOCK_MS + 1;
  }
  assert.equal(core.recover(w3.code, w3.recovery).ok, true);
});

test('names and mode survive dump/load; seq dedup is compact and still exact', () => {
  const { core, clock } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  join(core, w.code, tid(2));
  begin(core, w);
  for (let s = 1; s <= 300; s++) rx(core, a.conn, { t: 'events', seq: s, batch: [evW('answer', { room: ROOM, q: Q, first: true }, w.code)] });
  rx(core, a.conn, { t: 'events', seq: 305, batch: [] }); // a gap
  const dump = core.dump();
  assert.deepEqual(dump.classes[w.code].seqs[tid(1)], { h: 300, s: [305] });
  const core2 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  assert.ok(core2.load(JSON.parse(JSON.stringify(dump))));
  assert.equal(core2.exportClass(w.code).cls.mode, 'wedstrijd');
  assert.equal(core2.exportClass(w.code).teams[1].label, P.TEAM_NAMES[1]);
  const b = core2.connect(w.code, { role: 'pupil', team: tid(1) }).conn;
  rx(core2, b, { t: 'hello', team: tid(1) });
  for (const s of [1, 150, 300, 305]) assert.deepEqual(rx(core2, b, { t: 'events', seq: s, batch: [evW('room', { room: ROOM }, w.code)] }).map((o) => o.msg), [{ t: 'ack', seq: s }]);
  assert.deepEqual(core2.exportClass(w.code).teams[0].roomsDone, [], 'seen seqs are not applied again');
  rx(core2, b, { t: 'events', seq: 301, batch: [evW('room', { room: ROOM }, w.code)] });
  assert.deepEqual(core2.exportClass(w.code).teams[0].roomsDone, [ROOM]);
  // an old stored class (no mode or the removed les mode, seq list, check scores and ratings) loads as a wedstrijd without them
  const old = JSON.parse(JSON.stringify(dump));
  old.classes[w.code].cls.mode = 'les';
  old.classes[w.code].seqs[tid(1)] = [1, 2, 3, 7];
  delete old.classes[w.code].teams[tid(1)].qs;
  Object.assign(old.classes[w.code].teams[tid(1)], { pre: { score: 3, max: 4 }, post: null, fun: 5, learned: 4 });
  const core3 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known });
  assert.ok(core3.load(old));
  assert.equal(core3.exportClass(w.code).cls.mode, 'wedstrijd');
  assert.ok(!['pre', 'post', 'fun', 'learned'].some((k) => k in core3.exportClass(w.code).teams[0]), 'F6: the fields are dropped on load');
  assert.deepEqual(core3.dump().classes[w.code].seqs[tid(1)], { h: 3, s: [7] });
  assert.deepEqual(core3.exportClass(w.code).teams[0].qs, {});
});

test('seq dedup set stays small when a client skips many seqs (the high-water mark moves up)', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES });
  const a = join(core, w.code, tid(1));
  for (let s = 2; s <= 200; s += 2) rx(core, a.conn, { t: 'events', seq: s, batch: [] });
  const D = core.dump().classes[w.code].seqs[tid(1)];
  assert.ok(D.s.length <= 64, 'set size ' + D.s.length);
  assert.ok(D.h >= 70);
});

test('HTTP: mode on POST /api/klas (dev-server and the class object)', async () => {
  assert.deepEqual(parseCreateBody(JSON.stringify({ lesson: WLES, mode: 'wedstrijd' })), { lesson: WLES, tellen: true, onderzoek: false, mode: 'wedstrijd' });
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES, onderzoek: 'ja' })).onderzoek, false, 'only a real true');
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES, research: true, tellen: false })).research, undefined, 'DM3: no research flag');
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES, tellen: false })).tellen, false);
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES, mode: 5 })), null);
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES })).mode, undefined);
  const S = await startDevServer({ port: 0, static: false });
  try {
    const ok = await createClass(S.url, { lesson: WLES, mode: 'wedstrijd', research: true });
    assert.equal(ok.status, 200);
    assert.equal(S.exportClass(ok.json.code).cls.mode, 'wedstrijd');
    assert.equal(S.exportClass(ok.json.code).cls.research, false);
    const no = await createClass(S.url, { lesson: 'verzekerd', mode: 'wedstrijd' });
    assert.equal(no.status, 403);
    assert.equal(no.json.error, 'pilot', 'Verzekerd only as the pilot trial, with a key (19 December 2026)');
    const flagless = catalog.lessons.find((l) => !l.wedstrijd && l.slug !== 'route-18' && l.slug !== 'verzekerd');
    if (flagless) assert.equal((await createClass(S.url, { lesson: flagless.slug, mode: 'wedstrijd' })).json.error, 'wedstrijd');
    const bad = await createClass(S.url, { lesson: WLES, mode: 'race' });
    assert.equal(bad.status, 400);
    assert.equal(bad.json.error, 'mode');
  } finally { await S.close(); }
  const room = new ClassHost({ cat: CAT, timers: false }).get();
  assert.deepEqual(await room.createClass({ code: 'ABCDEFG', lesson: 'route-18', mode: 'wedstrijd' }), { err: 'proef' }, 'a pilot lesson only when the Worker checked a key');
  assert.deepEqual(await room.createClass({ code: 'ABCDEFG', lesson: WLES, mode: 'x' }), { err: 'mode' });
  assert.equal((await room.createClass({ code: 'ABCDEFG', lesson: WLES, mode: 'wedstrijd' })).code, 'ABCDEFG');
});

test('review: seq 0 is refused (it would be forgotten on overflow and counted twice); seqs shuffled within 40 places count once', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES });
  const a = join(core, w.code, tid(1));
  begin(core, w);
  assert.equal(rx(core, a.conn, { t: 'events', seq: 0, batch: [evW('room', { room: ROOM }, w.code)] })[0].msg.code, 'bad-frame');
  assert.deepEqual(core.exportClass(w.code).teams[0].roomsDone, []);
  const N = 150, order = Array.from({ length: N }, (_, i) => i + 1);
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const key = new Map(order.map((s) => [s, s + rnd() * 40]));
  order.sort((x, y) => key.get(x) - key.get(y));
  const seqs = []; order.forEach((s) => { seqs.push(s); if (rnd() < 0.4) seqs.push(s); });
  for (const s of seqs) rx(core, a.conn, { t: 'events', seq: s, batch: [evW('answer', { room: ROOM, q: 'q' + s, first: true }, w.code)] });
  assert.equal(core.exportClass(w.code).teams[0].answers.n, N);
});

// Compliancetoets fase 4a, and F6 (control room 12 December 2026): the relay keeps no start/end check scores and no 1 to 5
// ratings (they never count for points and the teacher view does not show them). The les mode that kept them is gone; the
// whitelist drops the events, the frame is still acked.
test('data minimisation: no check scores and no ratings: the whitelist drops them, the frame is acked', () => {
  const { core } = setup();
  const batch = (code) => [
    ev('check', { phase: 'start', score: 3, max: 4 }, code, WLES),
    ev('room', { room: CAT.rooms(WLES)[0] }, code, WLES),
    ev('check', { phase: 'end', score: 4, max: 4 }, code, WLES),
    ev('pupil_feedback', { fun: 5, learned: 4, wish: 'wonen' }, code, WLES)
  ];
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  begin(core, w);
  assert.deepEqual(to(core, rx(core, a.conn, { t: 'events', seq: 1, batch: batch(w.code) }), a.conn), [{ t: 'ack', seq: 1 }, { t: 'doel', open: 1, goal: P.classGoal(1, CAT.rooms(WLES).length) }]);
  const T = core.exportClass(w.code).teams[0];
  assert.deepEqual(T.roomsDone, [CAT.rooms(WLES)[0]], 'the other events in the same batch still count');
  assert.ok(!['pre', 'post', 'fun', 'learned'].some((k) => k in T), 'no fields for them in the team state');
  assert.ok(!/"wish"|"fun"|"learned"|"pre"|"post"/.test(JSON.stringify(core.dump())), 'nothing of them is kept');
  assert.deepEqual(P.EVENT_TYPES.filter((x) => x === 'check' || x === 'pupil_feedback'), [], 'not in the whitelist');
  assert.equal(P.cleanEvent(batch(w.code)[0]), null);
  assert.equal(P.cleanEvent(batch(w.code)[3]), null);
  // only check/feedback events: nothing changes, so no team update for the teacher, but the frame is acked
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const outs = rx(core, a.conn, { t: 'events', seq: 2, batch: [batch(w.code)[0], batch(w.code)[3]] });
  assert.deepEqual(to(core, outs, a.conn), [{ t: 'ack', seq: 2 }]);
  assert.deepEqual(to(core, outs, t), []);
});
