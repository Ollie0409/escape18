// Backend (Apps Script) checks without Google: loads backend/Code.gs in a vm with small stubs. Run: node --test backend/tests/backend.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const REPO = new URL('../../', import.meta.url).pathname; // repo root (this file: backend/tests/)
const src = fs.readFileSync(REPO + 'backend/Code.gs', 'utf8');
const ctx = {
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getUrl: () => 'https://docs.google.com/spreadsheets/d/x' }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {} }) },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'x@example.org' }) },
  Utilities: { formatDate: (d, tz, f) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = k => p.find(x => x.type === k).value; return f.replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace('HH', g('hour')).replace('mm', g('minute')); } },
  console
};
vm.createContext(ctx);
vm.runInContext(src + '\nthis.__ = { DELETE_BY, REMIND_DAYS, maybeName_, newAcc_, addEvent_, digest_, cleanEvent_ };', ctx);
const B = ctx.__;

const fbEvent = (worked, notworked) => B.cleanEvent_({ type: 'feedback', product: 'escape18-route-18', version: 'v', class: 'ABCDE', session: 'Abcdefgh12',
  data: { again: 'ja', used: 'heel', pupils: 24, minutes: 45, worked, notworked } });

test('delete date and reminder window', () => {
  assert.equal(B.DELETE_BY, '2027-08-31');
  assert.equal(B.REMIND_DAYS, 14);
});

test('maybeName_ flags names, not ordinary teacher text', () => {
  for (const t of ['Jan Jansen deed goed mee', 'Sophie vond kamer 2 lastig', 'mevrouw Anne de Vries had vragen', 'Mevrouw Bakker hielp'])
    assert.equal(B.maybeName_(t), true, t);
  for (const t of ['De leerlingen vonden kamer 2 lastig.', 'Goede les! Escape Route werkte.', 'Kamers op papier ging prima', 'Na de pauze was het rustig', '', null])
    assert.equal(B.maybeName_(t), false, String(t));
});

test('digest marks a feedback row with a possible name', () => {
  const A = B.newAcc_(new Date('2027-01-01T00:00:00Z'));
  const t = new Date('2027-01-05T10:00:00Z');
  B.addEvent_(A, fbEvent('Daan en Noor werkten super', 'niets'), t, 7);
  B.addEvent_(A, fbEvent('De kamers werkten goed', ''), t, 8);
  const d = B.digest_(A, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-11T08:00:00Z'), false, {});
  assert.match(d.body, /\[mogelijk naam, handmatig wissen: tab events, rij 7\]/);
  assert.doesNotMatch(d.body, /rij 8\]/);
  assert.match(d.body, /Docentfeedback met mogelijk een naam: 1 \(tab events, rij 7\)/);
});

test('delete reminder only in the last two weeks, with the steps', () => {
  const A = B.newAcc_(new Date('2027-08-01T00:00:00Z'));
  const at = iso => B.digest_(A, new Date('2027-08-01T00:00:00Z'), new Date(iso), false, {}).body;
  assert.doesNotMatch(at('2027-08-16T07:00:00Z'), /^LET OP/m);
  assert.match(at('2027-08-16T07:00:00Z'), /Bewaartermijn: alles verwijderen uiterlijk op/);
  const b = at('2027-08-23T07:00:00Z');
  assert.match(b, /^LET OP: volgens privacy\.html verwijder je alle gegevens uiterlijk op .*31 augustus 2027/m);
  assert.match(b, /removeTriggers.*hele Sheet.*Escape 18 weekoverzicht.*statusdoc/);
  assert.match(at('2027-09-06T07:00:00Z'), /^LET OP: de bewaartermijn is voorbij/m);
});

test('digest: requests via Ik wil meer weten and classes without pupils (7 Dec, counts only)', () => {
  const A = B.newAcc_(new Date('2027-01-01T00:00:00Z'));
  const since = new Date('2027-01-01T00:00:00Z'), now = new Date('2027-01-08T08:00:00Z');
  const none = B.digest_(A, since, now, false, {}, undefined, { total: 0, newsletter: 0, byLesson: {} }).body;
  assert.match(none, /^- 0 aanvragen via "Ik wil meer weten"\.$/m);
  const some = B.digest_(A, since, now, false, {}, undefined, { total: 3, newsletter: 1, byLesson: { 'verzekerd': 1, 'route-18': 2 } }).body;
  assert.match(some, /^- 3 aanvragen via "Ik wil meer weten" \(route-18 2, verzekerd 1\), 1 met nieuwsbrief\.$/m);
  assert.doesNotMatch(some, /@/); // never an address
  const old = B.digest_(A, since, now, false, {}).body; // older callers without counts: no line
  assert.doesNotMatch(old, /Ik wil meer weten/);
});
