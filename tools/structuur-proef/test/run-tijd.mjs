// How long does each mission need? A pair plays the four missions in full, without a mission clock (?missie=900) and without extras; the seconds from the start code to the open
// lock, next to what the plan gives (cycli.missions[i].sec). Use it before moving time between missions. The time model is the one of speler.mjs; nothing is sent.
//   BASE=http://127.0.0.1:8783/ node tools/structuur-proef/test/run-tijd.mjs [keurmidden:gewoon keurmidden:kort sterk:gewoon ...]
import fs from 'node:fs';
import { PERSONAS, makeClock, playMission, playCheck, startLes, state, tap } from './speler.mjs';
const { chromium } = await import(new URL('../../../tests/e2e/node_modules/playwright/index.mjs', import.meta.url)), BASE = process.env.BASE || 'http://127.0.0.1:8766/', L = JSON.parse(fs.readFileSync(new URL('../../lesfabriek/src/lesdata/route-18-cycli.json', import.meta.url))), sec = L.cycli.missions.map(M => M.sec);
const wie = process.argv.slice(2).length ? process.argv.slice(2) : ['keurmidden:gewoon', 'keurmidden:kort', 'keursterk:gewoon', 'midden:gewoon'], browser = await chromium.launch({ channel: 'chrome' }); let krap = 0;
console.log(`plan: ${sec.join(', ')} s`);
for (const w of wie) { const [k, lees] = w.split(':'), P = Object.assign({}, PERSONAS[k], { lees, turbo: false }), ctx = await browser.newContext({ viewport: P.viewport, isMobile: !!P.isMobile, hasTouch: !!P.isMobile, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' });
  await ctx.route('**/*', r => r.request().url().endsWith('/config.js') ? r.fulfill({ contentType: 'text/javascript', body: 'window.E18_CONFIG={endpoint:"",contact:""};window.E18_REST_MS=0;' }) : r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  const page = await ctx.newPage(), T0 = new Date('2027-01-12T14:00:00+01:00'); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0); await page.goto(BASE + 'route-18-cycli/?klas=KQ7MP&missie=900'); await page.evaluate(() => document.fonts.ready); const stil = { now: () => 0, adv: async () => {}, until: async () => {} };
  await startLes(page, P); await playCheck(page, L, 4, P, stil, 'start'); const uit = [];
  for (let i = 0; i < 4; i++) { const log = [], C = makeClock(page, log), r = await playMission(page, i, P, C), s = await state(page), t = Math.round(C.now()); uit.push(t); if (s.lock[i] !== 'open' || r.steps.length !== 2) console.log(`  let op: missie ${i + 1} ${s.lock[i]} met ${r.steps.length} puzzels`); if (process.env.LOG) { let v = 0; console.log(`  missie ${i + 1}: ` + log.map(([a, b]) => { const d = a - v; v = a; return `${b} ${d}`; }).join(', ')); } await tap(page, '#cynext'); }
  const over = uit.map((t, i) => sec[i] - t); if (Math.min(...over) < 0) krap++; console.log(`${w.padEnd(20)} nodig ${uit.map(x => String(x).padStart(4)).join('')} s, over ${over.map(x => String(x).padStart(4)).join('')} s`); await ctx.close(); }
await browser.close(); process.exitCode = krap ? 1 : 0;
