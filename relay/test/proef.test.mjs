/* Pilot trial and the race (decision Olivier, 19 December 2026): Route 18 (also its reserve address v1.1) and Verzekerd run live
   only as a documented trial in opt-in pilot classes, with a key; the tap question after the lesson ("Maakte de race de les
   leuker?") is kept only as a class count; the live catalog must match the lessons (relay/lescheck.mjs). The lesson files
   themselves are never touched: tools/padbewaker.py and pilotpoort rule 2 guard them, rule 6 checks the bundle byte for byte. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import RC from '../../live/core/relay-core.js';
import { catalogIndex, keyKind, parseCreateBody, pilotGate } from '../src/shared.js';
import { ClassHost, FakeWs } from '../node-host.mjs';
import { startDevServer } from '../dev-server.mjs';
import { compare, rewrite, roomsOf, check } from '../lescheck.mjs';
import { headersFor, RESEARCH_CONNECT } from '../bundle.mjs';
import { createClass, ev, pupil, teacher } from './helpers.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../live/catalog.json', import.meta.url), 'utf8'));
const CAT = catalogIndex(catalog);
const R18 = catalog.lessons.find((l) => l.slug === 'route-18');
const R18V11 = catalog.lessons.find((l) => l.slug === 'route-18-v11');
const tid = (i) => 'Proef' + String(i).padStart(5, '0');
const rx = (core, conn, msg) => core.receive(conn, JSON.stringify(msg));
const to = (core, outs, conn) => outs.filter((o) => core.conns(o.code, o.to).includes(conn)).map((o) => o.msg);
const PILOT = 'pilotsleutel-voor-de-tests-1', TEST = 'testsleutel-voor-de-tests-12';

function core() {
  const clock = { t: Date.UTC(2027, 0, 19, 9, 0) };
  return { clock, core: RC.create({ now: () => clock.t, rooms: CAT.rooms, questions: CAT.questions, known: CAT.known, wedstrijd: CAT.wedstrijd, proef: CAT.proef, product: CAT.product }) };
}
function open(c, lesson, args) {
  const k = c.core.createClass(Object.assign({ lesson, mode: 'wedstrijd' }, args || {}));
  const t = c.core.connect(k.code, { role: 'teacher', key: k.key }).conn;
  const hi = rx(c.core, t, { t: 'hello', v: 1 });
  return { k, t, hi };
}
function join(c, code, team) {
  const r = c.core.connect(code, { role: 'pupil', team });
  const outs = rx(c.core, r.conn, { t: 'hello', team, v: 1 });
  return { conn: r.conn, welcome: to(c.core, outs, r.conn).find((m) => m.t === 'welcome') };
}

test('keys: test key and pilot key in the same header; a pilot lesson always needs one, also once the live mode is open', () => {
  const env = { PROEF_SLEUTEL: TEST, PILOT_SLEUTEL: PILOT };
  assert.equal(keyKind(env, TEST), 'test');
  assert.equal(keyKind(env, PILOT), 'pilot');
  assert.equal(keyKind(env, 'fout'), null);
  assert.equal(keyKind({ PILOT_SLEUTEL: 'kort' }, 'kort'), null, 'a secret under 16 characters never works');
  assert.equal(keyKind({}, ''), null);
  const before = Date.UTC(2027, 0, 19), after = Date.UTC(2027, 3, 1);
  assert.equal(pilotGate(env, before, PILOT), null, 'the pilot key opens a class before 26 February 2027');
  assert.equal(pilotGate(env, before, null), 'pilot');
  assert.equal(pilotGate(Object.assign({ OPENBAAR: 'aan' }, env), after, null), null, 'an ordinary lesson after the opening: no key');
  assert.equal(pilotGate(Object.assign({ OPENBAAR: 'aan' }, env), after, null, true), 'pilot', 'a pilot lesson: never without a key');
  assert.equal(pilotGate(Object.assign({ OPENBAAR: 'aan' }, env), after, PILOT, true), null);
  assert.equal(parseCreateBody(JSON.stringify({ lesson: 'route-18', onderzoek: true })).onderzoek, true);
});

test('catalog: the reserve address of Route 18 sends the product of Route 18; only the pilot lessons can be a pilot trial', () => {
  assert.equal(CAT.product('route-18-v11'), 'escape18-route-18');
  assert.equal(CAT.product('maandbudget'), 'escape18-maandbudget');
  assert.equal(CAT.base('route-18-v11'), 'route-18', 'counts of the reserve address go with Route 18 (variant route-18-v11)');
  assert.deepEqual(['route-18', 'route-18-v11', 'verzekerd', 'maandbudget'].map(CAT.proef), [true, true, true, false]);
  assert.equal(catalogIndex({ lessons: [{ slug: 'maandbudget', rooms: [], wedstrijd: 'proef' }] }).proef('maandbudget'), true, 'proef in the catalog');
  assert.deepEqual(P.PROEF_LESSEN, ['route-18', 'route-18-v11', 'verzekerd']);
});

test('relay-core: a pilot class only with proef from the host; onderzoek only in a pilot class; both in the welcome', () => {
  const c = core();
  assert.throws(() => c.core.createClass({ lesson: 'route-18' }), /proef/);
  assert.throws(() => c.core.createClass({ lesson: 'route-18', proef: true, onderzoek: true }), /lescode/, 'research needs the class code of the lesson page');
  assert.throws(() => c.core.createClass({ lesson: 'route-18', proef: true, onderzoek: true, lescode: 'A2345' }), /lescode/, '4 digits: a Nee code of the lesson');
  const a = open(c, 'route-18', { proef: true, onderzoek: true, lescode: 'KLSAB' });
  assert.deepEqual([a.hi[0].msg.cls.proef, a.hi[0].msg.cls.onderzoek, a.hi[0].msg.cls.lesCode], [true, true, 'KLSAB']);
  const p = join(c, a.k.code, tid(1));
  assert.deepEqual([p.welcome.proef, p.welcome.onderzoek, p.welcome.lesCode], [true, true, 'KLSAB']);
  const n = open(c, 'route-18', { proef: true, onderzoek: false, lescode: 'KLSAB' });
  assert.equal(n.hi[0].msg.cls.lesCode, undefined, 'no research: the lesson keeps the live code');
  const b = open(c, 'maandbudget', { proef: true, onderzoek: true });
  assert.deepEqual([b.hi[0].msg.cls.proef, b.hi[0].msg.cls.onderzoek, b.hi[0].msg.cls.lesCode], [undefined, undefined, undefined], 'an ordinary lesson is never a pilot class (no fields at all)');
  const q = join(c, b.k.code, tid(2));
  assert.equal(q.welcome.proef, undefined);
  // lesson switches: a pilot class only to the reserve address (or back), an ordinary class never to a pilot lesson
  assert.equal(rx(c.core, a.t, { t: 'lesson', slug: 'route-18-v11' })[0].msg.slug, 'route-18-v11');
  assert.deepEqual(rx(c.core, a.t, { t: 'lesson', slug: 'maandbudget' }), []);
  assert.deepEqual(rx(c.core, b.t, { t: 'lesson', slug: 'verzekerd' }), []);
});

test('relay-core: events of the reserve address count with the product of Route 18; another product never', () => {
  const c = core();
  const a = open(c, 'route-18-v11', { proef: true });
  const p = join(c, a.k.code, tid(1));
  rx(c.core, a.t, { t: 'state', state: 'running' });
  const room = R18V11.rooms[0], mk = (product, q, first) => ({ type: 'answer', product, version: 'route-18-v1.1-test', class: P.lessonCode(a.k.code), session: 'Sess000001', data: { room: room.id, q, first, tries: first ? 1 : 3, right: first } });
  rx(c.core, p.conn, { t: 'events', seq: 1, batch: [mk('escape18-route-18', room.questions[0], true), mk('escape18-route-18-v11', room.questions[1], true)] });
  const T = c.core.exportClass(a.k.code).teams[0];
  assert.deepEqual(T.qs, { [room.id + '/' + room.questions[0]]: 2 });
  // With research the lesson runs under the class code of its own teacher page: those events count too, another code never.
  const b = open(c, 'route-18', { proef: true, onderzoek: true, lescode: 'KLSAB' });
  const q = join(c, b.k.code, tid(2));
  rx(c.core, b.t, { t: 'state', state: 'running' });
  const room2 = R18.rooms[0];
  const at = (cls, qid) => ({ type: 'answer', product: 'escape18-route-18', version: 'x', class: cls, session: 'Sess000002', data: { room: room2.id, q: qid, first: true, tries: 1, right: true } });
  rx(c.core, q.conn, { t: 'events', seq: 1, batch: [at('KLSAB', room2.questions[0]), at('ZZZZZ', room2.questions[1])] });
  assert.deepEqual(Object.keys(c.core.exportClass(b.k.code).teams[0].qs), [room2.id + '/' + room2.questions[0]]);
});

test('tap question: one answer per team from the start, never per team to the teacher, the count from 5 answers, also after the end', () => {
  const c = core();
  const a = open(c, 'maandbudget');
  const ps = [1, 2, 3, 4, 5, 6].map((i) => join(c, a.k.code, tid(i)));
  let o = rx(c.core, ps[0].conn, { t: 'mening', v: 'ja' });
  assert.deepEqual(to(c.core, o, ps[0].conn), [{ t: 'mening', ok: false }], 'not in the lobby');
  rx(c.core, a.t, { t: 'state', state: 'running' });
  o = rx(c.core, ps[0].conn, { t: 'mening', v: 'ja' });
  assert.deepEqual(to(c.core, o, ps[0].conn), [{ t: 'mening', ok: true, v: 'ja' }]);
  assert.deepEqual(to(c.core, o, a.t), [{ t: 'meningen', n: 1, teams: 6 }], 'under 5 answers only the number');
  assert.equal(to(c.core, o, ps[1].conn).length, 0, 'other teams hear nothing');
  for (const [i, v] of [[1, 'ja'], [2, 'beetje'], [3, 'nee']]) rx(c.core, ps[i].conn, { t: 'mening', v });
  for (const bad of ['JA', 'misschien', 1, null, '<b>ja</b>']) assert.deepEqual(to(c.core, rx(c.core, ps[4].conn, { t: 'mening', v: bad }), ps[4].conn), [{ t: 'mening', ok: false }], String(bad));
  rx(c.core, a.t, { t: 'state', state: 'ended' });
  o = rx(c.core, ps[4].conn, { t: 'mening', v: 'ja' });
  assert.deepEqual(to(c.core, o, a.t), [{ t: 'meningen', n: 5, teams: 6, ja: 3, beetje: 1, nee: 1 }], 'from 5 answers the count, also after the end');
  o = rx(c.core, ps[4].conn, { t: 'mening', v: 'nee' });
  assert.deepEqual(to(c.core, o, a.t), [{ t: 'meningen', n: 5, teams: 6, ja: 2, beetje: 1, nee: 2 }], 'a new tap replaces the old one');
  assert.equal(rx(c.core, ps[4].conn, { t: 'mening', v: 'nee' }).filter((x) => x.to === 'teacher').length, 0, 'the same answer again: nothing new');
  // never per team: team updates, snapshot and the final state carry no lk
  const t2 = c.core.connect(a.k.code, { role: 'teacher', key: a.k.key }).conn;
  const hi = rx(c.core, t2, { t: 'hello', v: 1 });
  assert.ok(!JSON.stringify(hi[0].msg).includes('"lk"'));
  assert.deepEqual(hi[1].msg, { t: 'meningen', n: 5, teams: 6, ja: 2, beetje: 1, nee: 2 }, 'a teacher that comes back gets the count');
  const ended = c.core.exportClass(a.k.code);
  assert.equal(ended.teams.filter((t) => t.lk).length, 5, 'the relay itself keeps it until the wipe (for the anonymous count)');
  // a team taken out does not answer and does not count
  const c2 = core(); const b = open(c2, 'maandbudget'); const pz = join(c2, b.k.code, tid(9));
  rx(c2.core, b.t, { t: 'state', state: 'running' });
  rx(c2.core, b.t, { t: 'weg', team: tid(9), on: true });
  assert.deepEqual(to(c2.core, rx(c2.core, pz.conn, { t: 'mening', v: 'ja' }), pz.conn), [{ t: 'mening', ok: false }]);
});

test('tap question: the final state to the teacher has no answers per team; a pupil sees its own answer again after a reload', () => {
  const c = core();
  const a = open(c, 'maandbudget');
  const p = join(c, a.k.code, tid(1));
  rx(c.core, a.t, { t: 'state', state: 'running' });
  rx(c.core, p.conn, { t: 'mening', v: 'beetje' });
  const outs = rx(c.core, a.t, { t: 'state', state: 'ended' });
  const fin = outs.find((x) => x.msg.t === 'eindstand');
  assert.ok(fin && !JSON.stringify(fin.msg).includes('beetje'));
  c.core.disconnect(p.conn);
  const r = c.core.connect(a.k.code, { role: 'pupil', team: tid(1) });
  const w = to(c.core, rx(c.core, r.conn, { t: 'hello', team: tid(1), v: 1 }), r.conn);
  assert.deepEqual(w, [{ t: 'error', code: 'ended' }], 'after the end no new welcome (the pupil keeps it in memory)');
});

test('room: the tap answer after the end is written at once and survives hibernation; the counts get it at the wipe', async () => {
  const clock = { t: Date.UTC(2027, 0, 19, 9, 0) }, sent = [];
  const h = new ClassHost({ cat: CAT, now: () => clock.t, timers: false, hibernate: 'always', tellingen: async (b) => { sent.push(JSON.parse(JSON.stringify(b))); } });
  const sock = async (first) => { const msgs = []; const ws = new FakeWs((t) => msgs.push(JSON.parse(t))); await h.run((r) => r.accept(ws, 'ABCDEFG')); const s = { ws, msgs, send: (m) => h.run((r) => r.message(ws, JSON.stringify(m))) }; if (first) await s.send(first); return s; };
  const k = await h.run((r) => r.createClass({ code: 'ABCDEFG', lesson: 'route-18', minutes: 24, mode: 'wedstrijd', proef: true, onderzoek: false }));
  assert.equal(k.code, 'ABCDEFG');
  const T = await sock({ t: 'sleutel', key: k.key });
  await T.send({ t: 'hello', v: 1 });
  const ps = [];
  for (let i = 0; i < 6; i++) ps.push(await sock({ t: 'hello', team: tid(i), v: 1 }));
  await T.send({ t: 'state', state: 'running' });
  await T.send({ t: 'state', state: 'ended' });
  for (let i = 0; i < 6; i++) await ps[i].send({ t: 'mening', v: i < 4 ? 'ja' : 'nee' });
  assert.ok(T.msgs.some((m) => m.t === 'meningen' && m.n === 6 && m.ja === 4 && m.nee === 2));
  assert.ok(!T.msgs.some((m) => m.t === 'team' && JSON.stringify(m).includes('"lk"')));
  const rows = h.ctx.storage.sql.dump().team.map((r) => JSON.parse(r.v).d.team.lk);
  assert.deepEqual(rows.sort(), ['ja', 'ja', 'ja', 'ja', 'nee', 'nee'], 'written to the team rows at once (the class has ended)');
  clock.t += P.ENDED_TTL_MS + 1000;
  await h.fireAlarm();
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].les, sent[0].variant, sent[0].les_week.leuk_ja, sent[0].les_week.leuk_beetje, sent[0].les_week.leuk_nee], ['route-18', 'route-18', 4, 0, 2]);
});

test('HTTP: a pilot key class made before 26 February 2027 (Dutch date) is never counted, from that day it is', async () => {
  // 22:59 UTC on 25 February is 23:59 in the Netherlands; one minute later it is the 26th.
  const clock = { t: Date.parse('2027-02-25T22:59:00Z') };
  const S = await startDevServer({ port: 0, static: false, now: () => clock.t, pilot: { PROEF_SLEUTEL: TEST, PILOT_SLEUTEL: PILOT } });
  try {
    const cls = async (key) => S.exportClass((await createClass(S.url, { lesson: 'route-18' }, undefined, { 'X-Proefsleutel': key })).json.code).cls;
    const voor = await cls(PILOT);
    assert.deepEqual([voor.proef, voor.tellen, voor.oefen], [true, true, true]);
    clock.t += 60000;
    assert.equal((await cls(PILOT)).oefen, false);
    assert.equal((await cls(TEST)).oefen, true, 'the test key never counts');
  } finally { await S.close(); }
});

test('HTTP: a pilot lesson only with a key; the pilot key makes a real class, the test key a practice class', async () => {
  const S = await startDevServer({ port: 0, static: false, now: () => Date.parse('2027-03-01T09:00:00Z'), pilot: { PROEF_SLEUTEL: TEST, PILOT_SLEUTEL: PILOT } });
  try {
    assert.equal((await createClass(S.url, { lesson: 'verzekerd' })).json.error, 'pilot');
    assert.equal((await createClass(S.url, { lesson: 'verzekerd' }, undefined, { 'X-Proefsleutel': 'fout-fout-fout-fout' })).json.error, 'pilot');
    assert.equal((await createClass(S.url, { lesson: 'verzekerd', onderzoek: true }, undefined, { 'X-Proefsleutel': PILOT })).json.error, 'lescode');
    const a = await createClass(S.url, { lesson: 'verzekerd', onderzoek: true, lescode: 'kls-ab' }, undefined, { 'X-Proefsleutel': PILOT });
    assert.equal(a.status, 200);
    assert.deepEqual(['proef', 'onderzoek', 'oefen', 'lesCode'].map((k) => S.exportClass(a.json.code).cls[k]), [true, true, false, 'KLSAB']);
    const b = await createClass(S.url, { lesson: 'route-18' }, undefined, { 'X-Proefsleutel': TEST });
    assert.deepEqual(['proef', 'onderzoek', 'oefen', 'lesCode'].map((k) => S.exportClass(b.json.code).cls[k]), [true, false, true, undefined]);
    const c = await createClass(S.url, { lesson: 'maandbudget', onderzoek: true }, undefined, { 'X-Proefsleutel': PILOT });
    assert.deepEqual(['proef', 'onderzoek', 'oefen'].map((k) => S.exportClass(c.json.code).cls[k]), [undefined, undefined, false], 'onderzoek only in a pilot class');
    const T = await teacher(S.wsUrl, a.json.code, a.json.key);
    const p = await pupil(S.wsUrl, a.json.code, tid(1));
    assert.deepEqual([p.welcome.proef, p.welcome.onderzoek, p.welcome.lesson, p.welcome.lesCode], [true, true, 'verzekerd', 'KLSAB']);
    await Promise.all([T.close(), p.close()]);
  } finally { await S.close(); }
  const S2 = await startDevServer({ port: 0, static: false });
  try {
    assert.equal((await createClass(S2.url, { lesson: 'route-18' })).json.error, 'pilot', 'without a pilot config there is no key: refused');
  } finally { await S2.close(); }
});

test('lescheck: catalog and lesson data must match (rooms and questions in order); --schrijf takes the rooms of the lesson', () => {
  const html = (rooms) => '<script>window.E18_LESSON=' + JSON.stringify({ slug: 'route-18', rooms }) + ';</script>';
  const v12 = [{ id: 'z1-kiezen', title: 'Zaak 1', questions: [{ id: 'z1a-inbox' }, { id: 'z1b-route' }, { id: 'z1c-fabels' }] }, { id: 'z2-beginnen', title: 'Zaak 2', questions: [{ id: 'z2a-kaartjes' }] }];
  const entry = { slug: 'route-18', rooms: [{ id: 'kaart', questions: ['havo'] }] };
  assert.deepEqual(roomsOf({ rooms: v12 }).map((r) => r.id), ['z1-kiezen', 'z2-beginnen']);
  assert.match(compare(entry, { rooms: v12 })[0], /kamers: catalogus kaart; les z1-kiezen, z2-beginnen/);
  assert.deepEqual(compare({ slug: 'route-18', rooms: roomsOf({ rooms: v12 }) }, { rooms: v12 }), []);
  assert.match(compare({ slug: 'route-18', rooms: [{ id: 'z1-kiezen', questions: ['z1a-inbox'] }, { id: 'z2-beginnen', questions: ['z2a-kaartjes'] }] }, { rooms: v12 })[0], /vragen in z1-kiezen/);
  const read = (ref, slug) => (slug === 'route-18' ? html(v12) : null);
  const cat = JSON.stringify({ generated: 'x', lessons: [Object.assign({}, entry, { title: 'Route 18', wedstrijd: 'proef' }), { slug: 'route-18-v11', rooms: entry.rooms }] });
  const r = rewrite(cat, 'ref', null, read);
  assert.deepEqual(r.changed, ['route-18']);
  const out = JSON.parse(r.text);
  assert.deepEqual(out.lessons[0].rooms.map((x) => x.questions.length), [3, 1]);
  assert.equal(out.lessons[0].wedstrijd, 'proef', 'nothing else in the entry changes');
  assert.deepEqual(out.lessons[1].rooms, entry.rooms, 'the reserve address keeps its own rooms');
  const res = check({ ref: 'ref', catalog: JSON.parse(cat), read });
  assert.deepEqual([res.checked, res.missing, Object.keys(res.problems)], [['route-18'], ['route-18-v11'], ['route-18']]);
});

test('bundle headers: a pilot lesson folder gets exactly the research origins of its own CSP, every other lesson connect-src self', () => {
  const h = headersFor(['maandbudget', 'route-18'], ['route-18']);
  assert.ok(h.includes("/maandbudget/*\n  Content-Security-Policy: connect-src 'self'; form-action 'none'"));
  assert.ok(h.includes('/route-18/*\n  Content-Security-Policy: connect-src ' + RESEARCH_CONNECT + "; form-action 'none'"));
  assert.equal(RESEARCH_CONNECT, 'https://script.google.com https://script.googleusercontent.com');
  // the same two origins as the lesson's own CSP on main (the lesson file is not read here; f4.test.mjs checks the bundle)
});

test('class simulation, 15 teams on Route 18 v1.2 and on the reserve address (v1.1): every room and question counts, storage within budget, wiped after', async () => {
  const { runClass } = await import('./classsim.mjs');
  for (const lesson of ['route-18', 'route-18-v11']) {
    const r = await runClass({ teams: 15, lesson, playMinutes: 25, hibernate: true, proef: true });
    const T = r.persisted.teams, ids = r.lesson.rooms.map((x) => x.id);
    assert.equal(T.length, 15, lesson);
    assert.deepEqual(r.lesson.rooms.map((x) => x.id), lesson === 'route-18' ? ['z1-kiezen', 'z2-beginnen', 'z3-aanmelden', 'z4-kijken'] : ['kaart', 'deadlines', 'eerstejaar', 'volgendestap']);
    assert.equal(Math.max(...T.map((t) => t.roomsDone.length)), 4, lesson + ': a team reaches the last room');
    assert.ok(T.every((t) => t.roomsDone.every((x) => ids.indexOf(x) >= 0)), lesson + ': only rooms of this lesson count');
    assert.ok(r.rows <= 250, lesson + ': rows ' + r.rows);
    assert.equal(r.wiped, true, lesson);
  }
});
