// Helpers for the 18-check page (18-check.html): fixed clock, filling the 8 questions, three reference profiles.
// agenda (6 Dec 2026): the items that get an event in the .ics file (date after TODAY, as YYYYMMDD); every other item gets none.
import { SITE } from './fixtures.mjs';

export const TODAY = '2026-12-04T10:00:00+01:00';
export const PROFILES = {
  // turns 18 in April 2027 (after the 17 March 2027 elections), lives at home, vo, wants hbo, has a bijbaan, no DigiD, parents pay the zorgverzekering
  april: { datum: '2027-04-20', wonen: 'thuis', nu: 'vo', daarna: 'hbo', bijbaan: 'ja', digid: 'nee', zorg: 'ouders', bank: 'ja',
    groups: { 1: ['digid', 'zorgverzekering', 'bank', 'aansprakelijkheid'], 2: ['zorgtoeslag', 'eigen-risico', 'tegemoetkoming', 'studiefinanciering-hbo', 'overbrugging', 'minimumloon'], 3: ['stemmen', 'aangifte'] },
    parents: ['ouders-kinderbijslag', 'ouders-zorgpremie', 'ouders-huurtoeslag'],
    agenda: { zorgverzekering: '20270420', bank: '20270420', aansprakelijkheid: '20270420', zorgtoeslag: '20270420', 'eigen-risico': '20270420',
      tegemoetkoming: '20270701', minimumloon: '20270101', aangifte: '20270301', 'ouders-kinderbijslag': '20270701', 'ouders-zorgpremie': '20270420' } },
  // turns 18 on 20 December 2026, lives on kamers, mbo bol, no bijbaan, has DigiD and own zorgverzekering, no bank account
  december: { datum: '2026-12-20', wonen: 'kamers', nu: 'mbo', daarna: 'blijf', bijbaan: 'nee', digid: 'ja', zorg: 'zelf', bank: 'nee',
    groups: { 1: ['digid', 'bank', 'aansprakelijkheid'], 2: ['zorgtoeslag', 'eigen-risico', 'studiefinanciering-mbo', 'huurtoeslag'], 3: ['stemmen'] },
    parents: ['ouders-kinderbijslag'],
    agenda: { bank: '20261220', aansprakelijkheid: '20261220', zorgtoeslag: '20261220', 'eigen-risico': '20261220', 'studiefinanciering-mbo': '20270101',
      huurtoeslag: '20261220', stemmen: '20270317', 'ouders-kinderbijslag': '20270101' } },
  // already 18 (1 October 2026), lives at home, works, does not know DigiD / who pays the zorgverzekering
  al18: { datum: '2026-10-01', wonen: 'thuis', nu: 'anders', daarna: 'werk', bijbaan: 'ja', digid: 'weetniet', zorg: 'weetniet', bank: 'ja',
    groups: { 1: ['digid', 'zorgverzekering', 'bank', 'aansprakelijkheid'], 2: ['zorgtoeslag', 'eigen-risico', 'minimumloon'], 3: ['stemmen', 'aangifte'] },
    parents: ['ouders-kinderbijslag', 'ouders-zorgpremie', 'ouders-huurtoeslag'],
    agenda: { minimumloon: '20270101', stemmen: '20270317', aangifte: '20270301' } }  // born on the first day of a quarter: kinderbijslag stopped on 1 October 2026 itself (AKW art. 7)
};

export async function openCheck(page, query = '') {
  await page.clock.setFixedTime(new Date(TODAY));
  await page.goto(SITE() + '18-check.html' + query);
}
export async function fillCheck(page, p) {
  await page.locator('#ck-datum').fill(p.datum);
  for (const k of ['wonen', 'nu', 'daarna', 'bijbaan', 'digid', 'zorg', 'bank']) await page.locator(`input[name="${k}"][value="${p[k]}"]`).check();
}
export async function makeList(page, p, query = '') {
  await openCheck(page, query);
  await fillCheck(page, p);
  await page.locator('#ck-maak').click();
  await page.locator('#ck-resultaat').waitFor({ state: 'visible' });
}
