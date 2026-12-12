#!/usr/bin/env node
/* Smoke test against a running relay (after `wrangler deploy`, or against `wrangler dev` / the dev server):
   creates a few classes and plays the full teacher + 3 pupils flow over real WebSockets.
   Usage: node smoke.mjs https://escape18-relay.<subdomein>.workers.dev
   Classes made here are ended by the script and removed by the relay 10 minutes later (unended ones after 12 hours). */
import { classScenario, httpScenario } from './test/helpers.mjs';

const base = String(process.argv[2] || '').replace(/\/+$/, '').replace(/\/ws$/, '');
if (!/^https?:\/\//.test(base) && !/^wss?:\/\//.test(base)) {
  console.error('Gebruik: node smoke.mjs https://<relay-host>');
  process.exit(2);
}
const httpBase = base.replace(/^ws/, 'http');
const wsBase = httpBase.replace(/^http/, 'ws');
try {
  await httpScenario(httpBase);
  console.log('ok  HTTP: CORS, herkomstcheck, health');
  const { code } = await classScenario(httpBase, wsBase, { pongHasNow: false });
  console.log('ok  klas ' + code + ': docent + 3 teams, events, timer, einde');
  process.exit(0);
} catch (e) {
  console.error('MISLUKT: ' + (e && e.message ? e.message : e));
  process.exit(1);
}
