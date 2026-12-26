// Tijdmodel van de hele les Route 18 v1.3 op de echte pagina, met een stilgezette klok (23 december 2026, afwijking 12). Een model, geen meting.
//   node rookproef/tijdmodel.mjs [--runs 3] [--tempo 0.6] [--paar sterk] [--min 0.1] [--pagina route-18-v13] [--json bestand] [--trace]   (vanuit tests/e2e)
// Per tweetal ook de minuten per fase, en hoe lang het klaar is voordat de nabespreking begint (lesminuut 30: 24 minuten na de startcheck): `over`, en wat daarvan
// over is na de eerste ronde van De wachtrij en het alvast beginnen met Doe het nu: `niets nieuws` (De wachtrij gaat dan door).
// Vier verzonnen tweetallen spelen de les van de startcheck tot en met stap 1 van het eindscherm. Per scherm telt het script de woorden die het tweetal
// echt ziet (nieuw: hele tekst; een document dat het al las: een derde), de denkstappen en de tikken, zet de klok zo ver vooruit en doet dan de stap.
// Fout antwoord: uitleg lezen en opnieuw. Alle gevallen van de les doen dus mee: korte zaken, bonus, spoedzaken, Tijd! en de eindbaas.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import { startStatic } from '../lib/servers.mjs';
import { playLesson, playBoss, lessonData } from '../lib/fixtures.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] || '').startsWith('--') || process.argv[i + 1] == null ? true : process.argv[i + 1]; };
// wpm: woorden per minuut (samen, half hardop); skim: deel van de tekst dat het leest; think: seconden per keuze; talk: overleg per vraag; ok: kans op goed.
export const PAREN = {
  sterk: { vp: [1366, 768], wpm: 240, skim: .85, think: 2.2, tap: 1, talk: 3, ok: .93, zeker: .85, bonus: true, spoed: true },
  gemiddeld: { vp: [1366, 768], wpm: 180, skim: .9, think: 3.2, tap: 1.3, talk: 5, ok: .78, zeker: .65, bonus: true, spoed: true },
  traag: { vp: [360, 740], wpm: 125, skim: 1, think: 4.5, tap: 1.8, talk: 6, ok: .6, zeker: .5, scroll: 1.2, bonus: false, spoed: false },
  'heel traag': { vp: [360, 740], wpm: 100, skim: 1, think: 5.5, tap: 2.2, talk: 7, ok: .5, zeker: .4, scroll: 1.5, bonus: false, spoed: false }
};
const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// What is on the screen now: new words, words read before in a document, the choices to make, the taps and the height.
const look = page => page.evaluate(() => {
  const seen = window.__seen || (window.__seen = new Set()), $ = (s, r = document) => [...r.querySelectorAll(s)], app = document.querySelector('#app');
  let fresh = 0, again = 0; const skip = '.esc-hud,header.top,.bx-hud,.e18-ra,.sr,svg,small,summary,script,style,.v13-pace,.v12-next,.esc-src,footer,details:not([open]) > *,[hidden],.v13-tablist,.note';
  const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const e = n.parentElement, x = n.textContent.replace(/\s+/g, ' ').trim(); if (!x || !e || e.closest(skip) || !e.getClientRects().length) continue; const k = x.split(' ').length; if (seen.has(x)) { if (e.closest('.doc,.esc-doc,.esc-docs,.rules,.esc-rule')) again += k; } else { seen.add(x); fresh += k; } }
  const q = c => $(c).length, checks = new Set($('form[data-form="check"] input[type="radio"]').map(e => e.name)).size;
  return { fresh, again, sort: new Set($('[data-sort]').map(e => e.dataset.sort)).size, veeg: q('[data-veeg]') ? q('.v13-veeg .v13-dots i') : 0, lijn: q('#zlvl') ? q('[data-act="zl-pick"]') : 0, spot: q('[data-act="spot"]'), pick: q('[data-act="pick"]:not([disabled])'), recall: q('[data-act="recall"]:not([disabled])'), call: q('[data-act="call"]:not([disabled])'), spoed: q('[data-act="spoed-pick"]:not([disabled])'), scam: q('[data-v13scam]') && !document.querySelector('#v13todo') ? q('[data-v13scam]') : 0, checks, lock: q('#d0'), why: q('#v13whygo'), h: app.scrollHeight / innerHeight, bq: q('#bq') };
});
// --tempo: everything x this factor. 1 is the raw pace of the model (the stress case); 0.6 puts the strong pair at the cabinet after about ten minutes, as
// the independent grade of 23 Dec 2026 used as its fast pace.
const LEES = Number(arg('lees', 1)), TEMPO = Number(arg('tempo', 1)), PAGINA = String(arg('pagina', 'route-18-v13'));
// --min: so much less chance of a right first answer than in PAREN (a harder lesson: the rules are closed); the times of the pages themselves do not change.
const MIN = Number(arg('min', 0)), NABESPREKING = 24 * 60;
const cost = (P, s) => { let d = 0, k = 1; if (s.checks) { d += s.checks * 2; k += s.checks; } if (s.sort) { d += s.sort; k += s.sort; } if (s.veeg) { d += s.veeg; k += s.veeg; } if (s.lijn) { d += s.lijn; k += 2 * s.lijn; } if (s.spot) { d += s.spot * .8; k += 2; }
  if (s.pick || s.spoed) { d += (s.pick || s.spoed) * .8; k += 1; } if (s.recall || s.call) { d += (s.recall || s.call) * .6; } if (s.scam) { d += s.scam * .7; k += 3; } if (s.lock) { d += 6; k += 4; }
  return TEMPO * (1.2 + (s.fresh * P.skim + s.again / 3) / P.wpm * 60 * LEES + d * P.think + k * P.tap + (s.sort || s.veeg || s.lijn || s.spot || s.pick || s.spoed ? P.talk : 0) + (s.why ? P.talk + 4 : 0) + (P.scroll ? Math.max(0, s.h - 1) * P.scroll : 0)); };

export async function speel(browser, url, naam, seed) {
  const P = Object.assign({}, PAREN[naam], { ok: Math.max(.25, PAREN[naam].ok - MIN) }), rnd = rngOf(seed * 7919 + naam.length), ctx = await browser.newContext({ viewport: { width: P.vp[0], height: P.vp[1] }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' });
  await ctx.route(u => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.href), r => r.abort());
  // The page takes no tap in the first 0.4 s after a new screen (REST_MS, afwijking 17 and 19). It measures that with performance.now(), which stands still
  // here between two steps of the clock: without this line every tap of the model is refused and no puzzle ends. The rest is inside the 1.2 s of `cost`.
  await ctx.addInitScript(() => { window.E18_REST_MS = 0; });
  const page = await ctx.newPage(); await page.clock.install({ time: new Date('2027-01-12T09:00:00Z') }); await page.goto(url + PAGINA + '/?speeltest=1'); const L = await lessonData(page);
  await look(page); await playLesson(page, L, { stopAt: 'check-start' }); let now = await page.evaluate(() => Date.now()); await page.clock.pauseAt(now + 1000); now += 1000;
  const T0 = now, out = { naam, seed, zaken: [], kort: 0, bonus: 0, spoed: 0, tijdOp: false, kast: null }, wait = async s => { const ms = Math.max(50, Math.round(s * 1000)); for (let left = ms; left > 0; left -= 5000) { await page.clock.runFor(Math.min(5000, left)); if (out.t0 != null && await page.locator('#pskip').count()) { now += ms - Math.max(0, left - 5000); return; } } now += ms; };
  const at = () => Math.round((now - out.t0) / 1000);
  let s = await look(page); await wait(cost(P, s)); await playLesson(page, L, { maxSteps: 1, checkWrong: rnd() < .5 }).catch(() => {}); out.t0 = now; out.startcheck = Math.round((now - T0) / 1000);
  let bossItems = 0, bossOk = 0;
  for (let i = 0; i < 260; i++) {
    const v = await page.evaluate(() => { const $ = x => document.querySelector(x); return $('.v13-win') ? 'win' : $('.bx-hud') || $('[data-boss]') ? 'boss' : $('#pskip') ? 'stop' : $('form[data-form="check"]') ? 'check' : $('#opennext') ? 'open' : $('form[data-form="lock"]') ? 'lock' : $('#ct') ? 'note' : $('#spoed') ? 'spoed' : $('[data-act="recall"]') ? 'recall' : $('#qp') ? 'q' : 'anders'; });
    if (v === 'win') break;
    if (v === 'stop' && !out.tijdOp) { out.tijdOp = true; out.eindVan = at(); }
    if (v === 'note') { const n = await page.locator('.esc-hud .v12-locks li.set').count(); if (n > out.zaken.length) out.zaken[n - 1] = at(); }
    if (v === 'open' && out.kast == null) out.kast = at();
    if (v === 'check') { out.echeck = at(); }
    s = await look(page); let c = cost(P, s); const zk = await page.evaluate(() => { const e = document.querySelector('.esc-kicker'), m = e && /Zaak (\d)/.exec(e.textContent); return m ? 'z' + m[1] : '-'; }); (out.log = out.log || []).push([at(), zk, v, s.fresh, s.again, Math.round(c)]);
    if (v === 'boss') {
      const k = await page.evaluate(() => { const e = document.querySelector('[data-boss]'); return e ? e.dataset.boss : 'hud'; });
      if (out.boss == null && k !== 'end') out.boss = at();
      if (k === 'end') { out.bossEind = at(); out.bossTekst = (await page.locator('[data-boss="end"]').innerText()).replace(/\s+/g, ' ').slice(0, 260); await wait(c); await page.locator('#bossdone').click(); continue; }
      if (!(await page.locator('#bossgo, .bx-hud').count())) { out.bossTekst = (await page.locator('[data-boss]').innerText()).replace(/\s+/g, ' ').slice(0, 200); await wait(c); await page.locator('#bossskip, #bossdone').first().click(); continue; }
      if (await page.locator('#bossgo').count()) { await wait(c); if (await page.locator('#bossgo').count()) await page.locator('#bossgo').click(); continue; }
      const good = rnd() < P.ok, before = await page.evaluate(() => document.querySelector('#bq') ? document.querySelector('#bq').textContent : 'mail'); await wait(TEMPO * ((s.fresh * P.skim) / P.wpm * 60 * LEES + 2 * P.think * .8 + P.tap));
      if (await page.locator('[data-boss="end"]').count() || !(await page.locator('.bx-hud').count())) continue;
      const still = await page.evaluate(() => document.querySelector('#bq') ? document.querySelector('#bq').textContent : 'mail'); if (still !== before) continue;
      if (before !== 'mail') { bossItems++; if (good) bossOk++; }
      await playBoss(page, L, { max: 1, wrong: good ? 0 : 1, stay: true }).catch(() => {}); continue;
    }
    await wait(c); if (v !== 'stop' && v !== 'check' && await page.locator('#pskip').count()) continue; // the class clock ran out while they worked
    const good = rnd() < P.ok, z = good ? rnd() < P.zeker : rnd() < P.zeker * .5;
    if (await page.locator('.v13-shortl').count()) out.kort++;
    if (await page.locator('#bonusgo').count()) out.bonus += P.bonus ? 1 : 0; if (await page.locator('#spoedgo').count() && P.spoed) out.spoed = 1;
    const o = { maxSteps: 1, conf: z ? 'z' : 'g', bonus: P.bonus, spoed: P.spoed, spoedWrong: !good, recallWrong: !good, callWrong: !good, checkWrong: false, wrongFirst: !good, wrongTwice: !good && rnd() < .3 };
    if (await page.locator('#nudge[data-read="wait"]').count()) await wait(11);
    if (await page.locator('#v13whygo[disabled]').count()) await wait(4);
    await playLesson(page, L, o).catch(e => { if (!/too many steps/.test(String(e))) { if (arg('trace')) console.log('  ?', v, String(e).slice(0, 160)); } });
    if (await page.locator('#nudge[data-read="wait"]').count()) await wait(11);
  }
  out.eind = at(); s = await look(page); out.stap1 = Math.round(out.eind + TEMPO * (s.fresh * P.skim / P.wpm * 60 * LEES + 6 * P.tap + 2 * P.think)); out.sloten = out.zaken.filter(x => x != null).length; out.bossItems = bossItems; out.bossOk = bossOk;
  // time left on step 1: the first round of De wachtrij, then Doe het nu (4 minutes per pupil, as in the class part)
  await wait(Math.max(0, out.stap1 - at())); out.rij = 0; out.vroeg = 0;
  if (await page.locator('#v13qgo').count()) { const van = at(); await page.locator('#v13qgo').click();
    for (let k = 0; k < 12 && await page.locator('[data-v13qa]').count(); k++) { s = await look(page); await wait(TEMPO * (1.2 + s.fresh * P.skim / P.wpm * 60 * LEES + 5 * .8 * P.think + P.tap + P.talk)); await page.locator('[data-v13qa]').nth(Math.floor(rnd() * 5)).click(); if (await page.locator('#v13q3').count()) break; if (await page.locator('#v13qnext').count()) { s = await look(page); await wait(TEMPO * (1.2 + s.fresh * P.skim / P.wpm * 60 + P.tap)); await page.locator('#v13qnext').click(); } }
    out.rij = at() - van; if (await page.locator('#v13qstop').count()) await page.locator('#v13qstop').click(); if (await page.locator('#v13early').count()) out.vroeg = Math.min(/dan rechts/.test(await page.locator('#v13early').innerText()) ? 480 : 240, NABESPREKING - at()); }
  // minutes per phase: the four cases (until the note), the cabinet, the expert cases, the end check, the eindbaas with step 1, and the time left
  const Z = out.zaken, d = (a, b) => a == null || b == null ? null : Math.max(0, b - a), kast = out.kast == null ? null : out.kast;
  out.fasen = { zaak1: d(0, Z[0]), zaak2: d(Z[0], Z[1]), zaak3: d(Z[1], Z[2]), zaak4: d(Z[2], Z[3]), kast: d(Z[3], kast), spoed: d(kast, out.echeck), eindcheck: d(out.echeck, out.boss == null ? out.eind : out.boss), baas: d(out.boss, out.eind), stap1: d(out.eind, out.stap1), over: Math.max(0, NABESPREKING - out.stap1), rij: out.rij, vroeg: out.vroeg, leeg: Math.max(0, NABESPREKING - out.stap1 - out.rij - out.vroeg) };
  out.woorden = await page.evaluate(() => [...window.__seen].reduce((n, x) => n + x.split(' ').length, 0)); await ctx.close(); return out;
}

if (process.argv[1] && process.argv[1].endsWith('tijdmodel.mjs')) {
  const runs = Number(arg('runs', 3)), s = await startStatic(Number(process.env.E18_PORT || 8774)), url = `http://127.0.0.1:${process.env.E18_PORT || 8774}/escape18/`; process.env.E18_SITE = url;
  const b = await chromium.launch(), all = [], mm = x => x == null ? '-' : `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}`, only = arg('paar');
  for (const naam of Object.keys(PAREN)) if (!only || only === naam) for (let i = 1; i <= runs; i++) { const r = await speel(b, url, naam, i); all.push(r);
    console.log(`${naam.padEnd(10)} ${i} | startcheck ${mm(r.startcheck)} | sloten ${r.zaken.map(mm).join(' ')} | kort ${r.kort} bonus ${r.bonus} spoed ${r.spoed} | kast ${mm(r.kast)}${r.tijdOp ? ' (Tijd!)' : ''} | eindcheck ${mm(r.echeck)} | baas ${mm(r.boss)} tot ${mm(r.bossEind)}, ${r.bossItems} vragen, ${r.bossOk} goed | eindscherm ${mm(r.eind)}, stap 1 klaar ${mm(r.stap1)} | ${r.woorden} woorden`); }
  console.log('\nMinuten per fase (gemiddeld)\n' + 'tweetal    | ' + ['zaak1', 'zaak2', 'zaak3', 'zaak4', 'kast', 'spoed', 'eindcheck', 'baas', 'stap1', 'over', 'wachtrij', 'alvast Doe het nu', 'niets nieuws'].join(' | '));
  for (const naam of Object.keys(PAREN)) { const R = all.filter(r => r.naam === naam); if (R.length) console.log(naam.padEnd(10) + ' | ' + Object.keys(R[0].fasen).map(k => { const x = R.map(r => r.fasen[k]).filter(v => v != null); return x.length ? mm(x.reduce((a, b) => a + b, 0) / x.length) : '-'; }).join(' | ')); }
  if (arg('trace')) for (const r of all) { console.log('\n' + r.naam + '\n' + r.log.map(x => `${mm(x[0])} ${x[1]} ${x[2].padEnd(7)} nieuw ${x[3]} weer ${x[4]} kost ${x[5]}`).join('\n')); }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(all, null, 1)); await b.close(); s.server.close();
}
