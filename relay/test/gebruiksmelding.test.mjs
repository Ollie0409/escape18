/* F6b: the usage warning (relay/gebruiksmelding.mjs, PLAN v3 VE10) against a fixed sample answer: levels 50 and 80 of the daily
   limit, no warning below 50, the bill estimate above 10 dollars on Workers Paid, GraphQL errors, no secret: exit quietly. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { totals, evaluateDag, rekening, melding, query, run, DAILY } from '../gebruiksmelding.mjs';

const FIX = new URL('./fixtures/gebruik-voorbeeld.json', import.meta.url).pathname;
const sample = JSON.parse(fs.readFileSync(FIX, 'utf8'));
const NOW = new Date('2027-03-10T10:00:00Z');

test('totals reads the sample; a missing group counts as 0; GraphQL errors and a missing account throw', () => {
  assert.deepEqual(totals(sample.dag), { doVerzoeken: 52300, duur: 1450.5, rijenGeschreven: 41200, rijenGelezen: 310000, workersVerzoeken: 18400 });
  assert.equal(totals({ data: { viewer: { accounts: [{ doVerzoeken: [], doPeriodiek: [], workers: [] }] } } }).doVerzoeken, 0);
  assert.throws(() => totals({ errors: [{ message: 'unknown field' }] }), /unknown field/);
  assert.throws(() => totals({ data: { viewer: { accounts: [] } } }), /geen account/);
  assert.equal(totals({ data: { viewer: { accounts: [{ doVerzoeken: [{ sum: { requests: -5 } }], doPeriodiek: [{ sum: { duration: 'x' } }] }] } } }).duur, 0);
});

test('free plan: 52,3 percent of the DO requests is level 50; 80 and 49 percent are level 80 and no warning', () => {
  const r = evaluateDag(totals(sample.dag));
  assert.equal(r.niveau, 50);
  assert.equal(r.hoogste, 52.3);
  const at = (k, p) => evaluateDag({ [k]: DAILY[k] * p });
  assert.equal(at('duur', 0.8).niveau, 80);
  assert.equal(at('rijenGeschreven', 0.79).niveau, 50);
  assert.equal(at('doVerzoeken', 0.49).niveau, null);
  assert.equal(evaluateDag({}).niveau, null);
  const txt = melding('gratis', '2027-03-10', r);
  assert.match(txt, /voor 50 procent gebruikt/);
  assert.match(txt, /Durable Object-verzoeken: 52\.300 van 100\.000 \(52\.3 procent\)/);
  assert.match(txt, /geen klas- of leerlinggegeven/);
});

test('Workers Paid: the estimated month bill (linear) is a warning only above 10 dollars', () => {
  const m = totals(sample.maand);
  const hoog = rekening(m, 10, 31); // 10 days of 31: everything times 3,1
  assert.ok(hoog.totaal > 10, 'estimate ' + hoog.totaal);
  assert.equal(hoog.niveau, 'rekening');
  assert.match(melding('betaald', '2027-03-10', hoog), /Geschatte rekening/);
  const laag = rekening({ doVerzoeken: 200000, duur: 5000, rijenGeschreven: 1e6, workersVerzoeken: 1e6 }, 10, 31);
  assert.equal(laag.totaal, 5);
  assert.equal(laag.niveau, null);
  assert.equal(melding('betaald', 'x', laag), '');
});

test('the query asks only for totals (sum) of the account and for no class or user fields', () => {
  const q = query('abc123', '2027-03-10', '2027-03-10').query;
  assert.match(q, /accountTag: "abc123"/);
  assert.match(q, /sum \{ requests \}/);
  assert.ok(!/dimensions|clientIP|userAgent|scriptName|objectId/i.test(q));
});

test('run: without secrets it does nothing and says so; with the sample it writes the warning and the GITHUB_OUTPUT level', async () => {
  const quiet = await run({}, {}, NOW);
  assert.equal(quiet.stap, 'geen-geheim');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e18-gebruik-'));
  const out = path.join(dir, 'melding.md'), gho = path.join(dir, 'out.txt');
  const r = await run({ PLAN: 'gratis', GITHUB_OUTPUT: gho }, { voorbeeld: FIX, uit: out }, NOW);
  assert.equal(r.niveau, 50);
  assert.match(fs.readFileSync(out, 'utf8'), /52\.3 procent/);
  assert.match(fs.readFileSync(gho, 'utf8'), /niveau=50\ndatum=2027-03-10/);
});

test('the command line: exit 0 without secrets (no network call is made)', () => {
  const script = new URL('../gebruiksmelding.mjs', import.meta.url).pathname;
  const env = { PATH: process.env.PATH };
  assert.match(execFileSync('node', [script], { env }).toString(), /niets te bewaken/);
});
