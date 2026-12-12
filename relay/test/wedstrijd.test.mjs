/* Wedstrijdmodus in the relay: class mode, catalog flags, the fixed team name list and the {t:'name', i} switch.
   relay-core with a fake clock and the real catalog; one HTTP check against the dev-server and room.js. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex, parseCreateBody } from '../src/shared.js';
import { startDevServer } from '../dev-server.mjs';
import { createClass, ev } from './helpers.mjs';
import { ClassHost } from '../node-host.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const WLES = 'eerste-bijbaan'; // wedstrijd: true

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

test('catalog: wedstrijd flag per lesson, false only for route-18 and verzekerd; global flag off in core/config.js', () => {
  for (const l of catalog.lessons) {
    assert.equal(typeof l.wedstrijd, 'boolean', l.slug);
    assert.equal(l.wedstrijd, l.slug !== 'route-18' && l.slug !== 'verzekerd', l.slug);
    assert.equal(CAT.wedstrijd(l.slug), l.wedstrijd);
  }
  assert.equal(CAT.wedstrijd('bestaat-niet'), false);
  assert.equal(RC.wedstrijdFromCatalog(catalog)('route-18'), false);
  assert.equal(RC.wedstrijdFromCatalog(catalog)(WLES), true);
  const cfg = fs.readFileSync(new URL('../../live/core/config.js', import.meta.url), 'utf8');
  assert.match(cfg, /window\.E18P_CONFIG = \{ relay: '', wedstrijd: false,/);
});

test('mode: default les; wedstrijd only for flagged lessons; research forced off; mode in cls, welcome and snapshot', () => {
  const { core } = setup();
  const les = core.createClass({ lesson: WLES, research: true });
  assert.equal(core.exportClass(les.code).cls.mode, 'les');
  assert.equal(core.exportClass(les.code).cls.research, true);
  assert.throws(() => core.createClass({ lesson: 'route-18', mode: 'wedstrijd' }), /wedstrijd/);
  assert.throws(() => core.createClass({ lesson: 'verzekerd', mode: 'wedstrijd' }), /wedstrijd/);
  assert.throws(() => core.createClass({ lesson: WLES, mode: 'race' }), /mode/);
  assert.equal(core.exportClass(core.createClass({ lesson: 'route-18', mode: 'les' }).code).cls.mode, 'les');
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
  const q = join(core, les.code, tid(2));
  assert.equal(q.welcome.mode, 'les');
  assert.equal(q.welcome.name, undefined);
  assert.equal(q.welcome.sc, undefined);
  assert.deepEqual(p.welcome.sc, { qs: {}, roomsDone: [], finished: false, finishedAt: null, lastProgressAt: null });
  assert.equal(q.welcome.label, 'Team 1 Oranje');
});

test('a wedstrijd class only switches to another wedstrijd lesson; a les class to any known lesson', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  assert.deepEqual(rx(core, t, { t: 'lesson', slug: 'route-18' }), []);
  assert.equal(core.exportClass(w.code).cls.lesson, WLES);
  assert.equal(rx(core, t, { t: 'lesson', slug: 'op-kamers' })[0].msg.slug, 'op-kamers');
  const l = core.createClass({ lesson: WLES });
  const t2 = core.connect(l.code, { role: 'teacher', key: l.key }).conn;
  rx(core, t2, { t: 'hello' });
  assert.equal(rx(core, t2, { t: 'lesson', slug: 'route-18' })[0].msg.slug, 'route-18');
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
  assert.ok(P.MSG.pupilToRelay.includes('name'));
  assert.ok(P.MSG.relayToClient.includes('names'));
});

test('names: the relay gives the first free name; label becomes the name for the teacher; never more teams than names', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1));
  assert.equal(a.welcome.name, 0);
  assert.equal(a.welcome.label, 'De Tegoedtijgers');
  assert.deepEqual(a.welcome.taken, [0]);
  assert.equal(a.welcome.left, P.MAX_NAME_SWITCHES);
  const teamUp = to(core, a.outs, t).find((m) => m.t === 'team');
  assert.equal(teamUp.team.label, 'De Tegoedtijgers');
  assert.equal(teamUp.team.name, 0);
  const b = join(core, w.code, tid(2));
  assert.equal(b.welcome.label, 'De Budgetbevers');
  assert.deepEqual(to(core, b.outs, a.conn), [{ t: 'names', taken: [0, 1] }], 'others in the lobby learn which names are taken');
  // team 1 leaves its name: the next team gets it (first free)
  assert.deepEqual(to(core, rx(core, a.conn, { t: 'name', i: 7 }), a.conn)[0], { t: 'name', i: 7, label: P.TEAM_NAMES[7], left: 4 });
  assert.equal(join(core, w.code, tid(3)).welcome.name, 0);
  // reconnect keeps the name
  assert.equal(join(core, w.code, tid(1)).welcome.label, P.TEAM_NAMES[7]);
  // VE3: at most 30 teams (the teacher raised it from 20), so the 40 names are always enough
  rx(core, t, { t: 'teams', max: P.MAX_TEAMS_UP });
  for (let i = 4; i <= 31; i++) join(core, w.code, tid(i));
  const teams = core.exportClass(w.code).teams;
  assert.equal(teams.length, P.MAX_TEAMS_UP, 'the 31st team is refused');
  assert.equal(teams.filter((T) => T.name !== null).length, P.MAX_TEAMS_UP);
  assert.ok(P.TEAM_NAMES.length >= P.MAX_TEAMS_UP);
  assert.equal(new Set(teams.map((T) => T.label)).size, teams.length);
});

test('name switch: lobby only, wedstrijd only, a free valid index only, never text', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1)), b = join(core, w.code, tid(2));
  const err = { t: 'error', code: 'name' };
  for (const bad of [{ i: 1 }, { i: -1 }, { i: 40 }, { i: 2.5 }, { i: '3' }, { i: null }, {}, { i: 3, label: 'Mijn eigen naam' }].slice(0, 7)) {
    const outs = rx(core, a.conn, Object.assign({ t: 'name' }, bad));
    assert.deepEqual(outs.map((o) => o.msg), [err], JSON.stringify(bad));
  }
  const rev = core.rev(w.code);
  // extra fields are ignored: only the index counts
  const ok = rx(core, a.conn, { t: 'name', i: 3, label: 'Mijn eigen naam' });
  assert.deepEqual(to(core, ok, a.conn)[0], { t: 'name', i: 3, label: 'De Huurhazen', left: 4 });
  assert.equal(to(core, ok, t)[0].team.label, 'De Huurhazen');
  assert.deepEqual(to(core, ok, b.conn), [{ t: 'names', taken: [1, 3] }]);
  assert.ok(core.rev(w.code) > rev, 'a name change is stored');
  assert.deepEqual(rx(core, a.conn, { t: 'name', i: 3 }).map((o) => o.msg), [{ t: 'name', i: 3, label: 'De Huurhazen', left: 4 }], 'own name: no-op');
  assert.equal(JSON.stringify(core.exportClass(w.code)).includes('Mijn eigen naam'), false);
  // after the start: no more switching
  rx(core, t, { t: 'state', state: 'running' });
  assert.deepEqual(rx(core, a.conn, { t: 'name', i: 0 }).map((o) => o.msg), [err]);
  // not in a les class
  const l = core.createClass({ lesson: WLES });
  const c = join(core, l.code, tid(9));
  assert.deepEqual(rx(core, c.conn, { t: 'name', i: 0 }).map((o) => o.msg), [err]);
  assert.equal(core.exportClass(l.code).teams[0].label, 'Team 1 Oranje');
});

test('names and mode survive dump/load; seq dedup is compact and still exact', () => {
  const { core, clock } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  rx(core, a.conn, { t: 'name', i: 5 });
  for (let s = 1; s <= 300; s++) rx(core, a.conn, { t: 'events', seq: s, batch: [ev('answer', { room: 'contract', q: 'proeftijd', first: true }, w.code, WLES)] });
  rx(core, a.conn, { t: 'events', seq: 305, batch: [] }); // a gap
  const dump = core.dump();
  assert.deepEqual(dump.classes[w.code].seqs[tid(1)], { h: 300, s: [305] });
  const core2 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  assert.ok(core2.load(JSON.parse(JSON.stringify(dump))));
  assert.equal(core2.exportClass(w.code).cls.mode, 'wedstrijd');
  assert.equal(core2.exportClass(w.code).teams[0].label, P.TEAM_NAMES[5]);
  const b = core2.connect(w.code, { role: 'pupil', team: tid(1) }).conn;
  rx(core2, b, { t: 'hello', team: tid(1) });
  for (const s of [1, 150, 300, 305]) assert.deepEqual(rx(core2, b, { t: 'events', seq: s, batch: [ev('room', { room: 'contract' }, w.code, WLES)] }).map((o) => o.msg), [{ t: 'ack', seq: s }]);
  assert.deepEqual(core2.exportClass(w.code).teams[0].roomsDone, [], 'seen seqs are not applied again');
  rx(core2, b, { t: 'events', seq: 301, batch: [ev('room', { room: 'contract' }, w.code, WLES)] });
  assert.deepEqual(core2.exportClass(w.code).teams[0].roomsDone, ['contract']);
  // an old stored class (no mode, seq list) still loads
  const old = JSON.parse(JSON.stringify(dump));
  delete old.classes[w.code].cls.mode;
  old.classes[w.code].seqs[tid(1)] = [1, 2, 3, 7];
  delete old.classes[w.code].teams[tid(1)].qs;
  const core3 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known });
  assert.ok(core3.load(old));
  assert.equal(core3.exportClass(w.code).cls.mode, 'les');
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
  assert.deepEqual(parseCreateBody(JSON.stringify({ lesson: WLES, mode: 'wedstrijd' })), { lesson: WLES, research: false, mode: 'wedstrijd' });
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES, mode: 5 })), null);
  assert.equal(parseCreateBody(JSON.stringify({ lesson: WLES })).mode, undefined);
  const S = await startDevServer({ port: 0, static: false });
  try {
    const ok = await createClass(S.url, { lesson: WLES, mode: 'wedstrijd', research: true });
    assert.equal(ok.status, 200);
    assert.equal(S.exportClass(ok.json.code).cls.mode, 'wedstrijd');
    assert.equal(S.exportClass(ok.json.code).cls.research, false);
    const no = await createClass(S.url, { lesson: 'verzekerd', mode: 'wedstrijd' });
    assert.equal(no.status, 400);
    assert.equal(no.json.error, 'les', 'Verzekerd never live (VE7)');
    const flagless = catalog.lessons.find((l) => !l.wedstrijd && l.slug !== 'route-18' && l.slug !== 'verzekerd');
    if (flagless) assert.equal((await createClass(S.url, { lesson: flagless.slug, mode: 'wedstrijd' })).json.error, 'wedstrijd');
    const bad = await createClass(S.url, { lesson: WLES, mode: 'race' });
    assert.equal(bad.status, 400);
    assert.equal(bad.json.error, 'mode');
  } finally { await S.close(); }
  const room = new ClassHost({ cat: CAT, timers: false }).get();
  assert.deepEqual(await room.createClass({ code: 'ABCDEFG', lesson: 'route-18', mode: 'wedstrijd' }), { err: 'wedstrijd' });
  assert.deepEqual(await room.createClass({ code: 'ABCDEFG', lesson: WLES, mode: 'x' }), { err: 'mode' });
  assert.equal((await room.createClass({ code: 'ABCDEFG', lesson: WLES, mode: 'wedstrijd' })).code, 'ABCDEFG');
});

test('review: seq 0 is refused (it would be forgotten on overflow and counted twice); seqs shuffled within 40 places count once', () => {
  const { core } = setup();
  const w = core.createClass({ lesson: WLES });
  const a = join(core, w.code, tid(1));
  assert.equal(rx(core, a.conn, { t: 'events', seq: 0, batch: [ev('room', { room: 'contract' }, w.code, WLES)] })[0].msg.code, 'bad-frame');
  assert.deepEqual(core.exportClass(w.code).teams[0].roomsDone, []);
  const N = 150, order = Array.from({ length: N }, (_, i) => i + 1);
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const key = new Map(order.map((s) => [s, s + rnd() * 40]));
  order.sort((x, y) => key.get(x) - key.get(y));
  const seqs = []; order.forEach((s) => { seqs.push(s); if (rnd() < 0.4) seqs.push(s); });
  for (const s of seqs) rx(core, a.conn, { t: 'events', seq: s, batch: [ev('answer', { room: 'contract', q: 'q' + s, first: true }, w.code, WLES)] });
  assert.equal(core.exportClass(w.code).teams[0].answers.n, N);
});

test('name switches are limited per team (P.MAX_NAME_SWITCHES); the limit survives dump/load; own name is no switch', () => {
  const { core, clock } = setup();
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const a = join(core, w.code, tid(1)), b = join(core, w.code, tid(2));
  assert.equal(P.MAX_NAME_SWITCHES, 5);
  const lefts = [];
  for (let k = 0; k < P.MAX_NAME_SWITCHES; k++) {
    const m = to(core, rx(core, a.conn, { t: 'name', i: 10 + k }), a.conn)[0];
    assert.equal(m.t, 'name'); lefts.push(m.left);
  }
  assert.deepEqual(lefts, [4, 3, 2, 1, 0]);
  // own name again: a no-op, answered without an error and without counting
  assert.deepEqual(rx(core, a.conn, { t: 'name', i: 14 }).map((o) => o.msg), [{ t: 'name', i: 14, label: P.TEAM_NAMES[14], left: 0 }]);
  const rev = core.rev(w.code);
  const outs = rx(core, a.conn, { t: 'name', i: 30 });
  assert.deepEqual(outs.map((o) => o.msg), [{ t: 'error', code: 'name' }], 'error code name is reused for the limit');
  assert.equal(core.rev(w.code), rev, 'a refused switch is not stored');
  assert.equal(core.exportClass(w.code).teams[0].label, P.TEAM_NAMES[14]);
  // the other team still has all its switches, and the freed names are free again
  assert.equal(to(core, rx(core, b.conn, { t: 'name', i: 10 }), b.conn)[0].left, 4);
  // the count is stored: a reload (dump/load) and a reconnect keep the limit
  const core2 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  assert.ok(core2.load(JSON.parse(JSON.stringify(core.dump()))));
  const again = join(core2, w.code, tid(1));
  assert.equal(again.welcome.left, 0);
  assert.deepEqual(rx(core2, again.conn, { t: 'name', i: 31 }).map((o) => o.msg), [{ t: 'error', code: 'name' }]);
  // a stored team from before fase 2b (no renames field) gets the full budget
  const old = core.dump();
  delete old.classes[w.code].teams[tid(2)].renames;
  const core3 = RC.create({ now: () => clock.t, rooms: CAT.rooms, known: CAT.known, wedstrijd: CAT.wedstrijd });
  core3.load(old);
  assert.equal(join(core3, w.code, tid(2)).welcome.left, P.MAX_NAME_SWITCHES);
});

// Compliancetoets fase 4a, Keuze (omkeerbaar): in a wedstrijd the relay keeps no start/end check scores and no 1 to 5 ratings
// (they never count for points and the teacher view does not show them). A gewone les keeps them as before. Events are still acked.
test('data minimisation: a wedstrijd class keeps no check scores and no ratings; a les class does', () => {
  const { core } = setup();
  const batch = (code) => [
    ev('check', { phase: 'start', score: 3, max: 4 }, code, WLES),
    ev('room', { room: CAT.rooms(WLES)[0] }, code, WLES),
    ev('check', { phase: 'end', score: 4, max: 4 }, code, WLES),
    ev('pupil_feedback', { fun: 5, learned: 4, wish: 'wonen' }, code, WLES)
  ];
  const w = core.createClass({ lesson: WLES, mode: 'wedstrijd' });
  const a = join(core, w.code, tid(1));
  assert.deepEqual(to(core, rx(core, a.conn, { t: 'events', seq: 1, batch: batch(w.code) }), a.conn), [{ t: 'ack', seq: 1 }]);
  let T = core.exportClass(w.code).teams[0];
  assert.deepEqual(T.roomsDone, [CAT.rooms(WLES)[0]], 'the other events in the same batch still count');
  assert.equal(T.pre, null); assert.equal(T.post, null); assert.equal(T.fun, null); assert.equal(T.learned, null);
  assert.ok(!JSON.stringify(core.dump()).includes('"wish"'), 'the topic wish is never kept');
  // only check/feedback events: nothing changes, so no team update for the teacher, but the frame is acked
  const t = core.connect(w.code, { role: 'teacher', key: w.key }).conn;
  rx(core, t, { t: 'hello' });
  const outs = rx(core, a.conn, { t: 'events', seq: 2, batch: [batch(w.code)[0], batch(w.code)[3]] });
  assert.deepEqual(to(core, outs, a.conn), [{ t: 'ack', seq: 2 }]);
  assert.deepEqual(to(core, outs, t), []);

  const l = core.createClass({ lesson: WLES, mode: 'les' });
  const b = join(core, l.code, tid(2));
  rx(core, b.conn, { t: 'events', seq: 1, batch: batch(l.code) });
  T = core.exportClass(l.code).teams[0];
  assert.deepEqual(T.pre, { score: 3, max: 4 }); assert.deepEqual(T.post, { score: 4, max: 4 });
  assert.equal(T.fun, 5); assert.equal(T.learned, 4);
});
