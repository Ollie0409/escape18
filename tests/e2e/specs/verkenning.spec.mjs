// Verkennende itemanalyse (tools/verkenning.py): runs on the synthetic, clearly fake CSV and checks the report shape.
// Exploratory, not pre-registered. No browser needed.
import { test, expect } from '@playwright/test';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const run = (...extra) => execFileSync('python3', ['-I', path.join(REPO, 'tools', 'verkenning.py'), path.join(REPO, 'tests/e2e/fixtures/verkenning-synthetisch.csv'),
  '--les', path.join(REPO, 'route-18/index.html'), '--les', path.join(REPO, 'verzekerd/index.html'), ...extra], { encoding: 'utf8' });

test('verkenning.py: labelled, one row per indicator, rules fire as designed on the synthetic data', () => {
  const out = run();
  expect(out).toContain('verkennend, niet vooraf geregistreerd');
  expect(out).not.toMatch(/SYN-FAKE|[\u2013\u2014]/);                       // no session codes, no dashes
  expect(out).toMatch(/\| kaart\/havo \| aandeel waarvan het eerste antwoord precies de drie app-opleidingen is \| 100% \| 18 \|.*\| ja \|/);
  expect(out).toMatch(/\| startcheck A\/C1 \|.*\| 100% \| 8 \|.*\| ja \|/);   // above 80%: rule fires
  expect(out).toMatch(/\| slot \|.*\| 56% \| 9 \|/);
  expect(out).toContain('niet afleidbaar');
  expect(out).toContain('te weinig data');                                  // verzekerd start check has n below 8
});

test('verkenning.py: --klas filters and an empty filter says so', () => {
  const out = run('--klas', 'FAKE2');
  expect(out).toContain('route-18: 9 tweetallen in 1 klas(sen)');
  expect(out).not.toContain('## verzekerd');
  expect(run('--klas', 'NOPE')).toContain('Geen leerlingdata na filter');
});
