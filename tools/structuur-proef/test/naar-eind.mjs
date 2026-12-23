// Helper (tests only): from the lesson start to the end screen with the mission clock short (?missie=8). Nothing leaves the machine.
import { PERSONAS, playCheck, playBoss, state, tap, startCode } from './speler.mjs';
// through the class round of version 1.2 (NU, nobody answers) to step 1 of the end screen
export async function doorRonde(page, C) { const wacht = k => page.evaluate(k => (window.E18_CYCLI12.planAt(k) - Date.now()) / 1000, k); await C.adv(Math.max(0, await wacht('klasronde')) + 15, 'klasronde'); if (await page.locator('#nu').count()) { await tap(page, '#nu'); await C.adv(91, 'vijf berichten en de laatste klap'); } await page.waitForSelector('.v13-st1'); }
export async function naarEind(page, L, C, P = PERSONAS['sterk-dec'], stop = '') { // stop: 'check' or 'boss': stay there
  await tap(page, '[data-lees="gewoon"]'); await playCheck(page, L, P.goed ? P.goed[0] : 4, P, C, 'start');
  for (let i = 0; i < 4; i++) { await startCode(page, i); await C.adv(9, 'tijd op'); if (await page.locator('#cyfree').count()) { await tap(page, '#cyfree'); } await page.evaluate(() => window.scrollTo(0, 0));
    if (!(await page.locator('#cynext').count())) { for (let k = 0; k < 6 && !(await page.locator('#cynext').count()); k++) { if (await page.locator('#cyafter').count()) await tap(page, '#cyafter'); else break; } }
    await tap(page, '#cynext'); }
  const code = L.kast.order.map(id => L.rooms.find(R => R.id === id).digit).join('');
  for (let d = 0; d < code.length; d++) await page.fill(`#d${d}`, code[d]); await tap(page, 'form[data-form="lock"] button[type="submit"]'); await C.adv(4, 'kast open'); await tap(page, '#opennext');
  if (stop === 'check') return state(page); await playCheck(page, L, P.goed ? P.goed[1] : 4, P, C, 'eind'); if (stop === 'boss') return state(page); await playBoss(page, L, P, C, async () => {}); await doorRonde(page, C);
  return state(page);
}
