/* The admin object (src/beheer.js, VE10 and 5.4): daily cap with the switch going off by itself, the manual emergency switch,
   the 50 and 80 percent warnings (one alert per level per day, no external service), the UTC day boundary, and that it keeps
   only counts for 2 days. On node:sqlite (node-host.mjs). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Beheer } from '../src/beheer.js';
import { NodeSql } from '../node-host.mjs';

function rig(start) {
  const clock = { t: Date.parse(start || '2027-03-10T08:00:00Z') };
  const alerts = [];
  const sql = new NodeSql();
  const b = new Beheer(sql, { now: () => clock.t, alert: (w) => alerts.push(w) });
  return { b, clock, alerts, sql };
}

test('free plan: 60 classes a day, then the switch goes off by itself for that UTC day; the next day it opens again', () => {
  const { b, clock, alerts } = rig('2027-03-10T22:30:00Z');
  for (let i = 1; i <= 60; i++) assert.deepEqual(b.reserve('gratis', true), { ok: true, n: i });
  assert.deepEqual(b.reserve('gratis', true), { ok: false, error: 'vol' });
  assert.equal(b.status(false).nieuweKlassen, false);
  assert.deepEqual(alerts.map((a) => a.level), [50, 80], 'one alert per level');
  assert.equal(alerts[0].n, 30);
  assert.equal(alerts[1].n, 48);
  clock.t = Date.parse('2027-03-10T23:59:59Z');
  assert.equal(b.reserve('gratis', true).error, 'vol');
  clock.t = Date.parse('2027-03-11T00:00:00Z'); // 01.00 in the Netherlands
  assert.deepEqual(b.reserve('gratis', true), { ok: true, n: 1 });
  assert.equal(b.status(true).vandaag, 1);
});

test('paid plan: 600 a day; warnings at 300 and 480', () => {
  const { b, alerts } = rig();
  for (let i = 0; i < 600; i++) assert.ok(b.reserve('betaald', true).ok);
  assert.equal(b.reserve('betaald', true).error, 'vol');
  assert.deepEqual(alerts.map((a) => [a.level, a.n]), [[50, 300], [80, 480]]);
});

test('emergency switch: off from the deploy (NIEUWE_KLASSEN uit) or by hand; running classes are not touched here', () => {
  const { b } = rig();
  assert.equal(b.reserve('gratis', false).error, 'uit');
  assert.equal(b.setSwitch(false).nieuweKlassen, false);
  assert.equal(b.reserve('gratis', true).error, 'uit');
  assert.equal(b.status(true).knop, false);
  b.setSwitch(true);
  assert.ok(b.reserve('gratis', true).ok);
  assert.equal(b.status(true).vandaag, 1, 'refused classes do not count');
});

test('only counts, and only for today and yesterday (2 days)', () => {
  const { b, clock, sql } = rig('2027-03-10T12:00:00Z');
  b.reserve('gratis', true);
  clock.t += 86400000; b.reserve('gratis', true);
  clock.t += 86400000; b.reserve('gratis', true);
  const rows = sql.dump().beheer.map((r) => r.k).sort();
  assert.deepEqual(rows, ['d:2027-03-11', 'd:2027-03-12']);
  for (const r of sql.dump().beheer) assert.deepEqual(Object.keys(JSON.parse(r.v)).sort(), ['alerts', 'n', 'off']);
});
