// App rond je 18e (werktitel intern): app/ (gebouwd door tools/app_build.py). De start, Kiezen, Ik en de losse testversie staan in app-fase2.spec.mjs.
// Elke test faalt bij een CSP-melding, een JS-fout, een consolefout of een verzoek naar een andere host (lib/fixtures.mjs).
// De klok staat vast op 19 december 2026, tenzij een test iets anders zegt. Run: npx playwright test specs/opgeregeld.spec.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test, expect, SITE } from '../lib/fixtures.mjs';

const APP = () => SITE() + 'app/';
const NU = new Date('2026-12-19T10:00:00+01:00');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const UIT = path.resolve('test-results/opgeregeld');
fs.mkdirSync(UIT, { recursive: true });

export const PERSONAS = {
  havo5: { naam: 'Havo 5, gaat studeren', maand: '03', jaar: '2009', school: 'havo', leerjaar: '5', daarna: 'hbo', bijbaan: 'nee', wonen: 'thuis' },
  mbo2: { naam: 'Mbo 2 met bijbaan', maand: '06', jaar: '2008', school: 'mbo', leerjaar: '2', leerweg: 'bol', bijbaan: 'ja', wonen: 'thuis', gemeente: 'voorbeeldstad' },
  vmbo4: { naam: 'Vmbo 4, twijfelt', maand: '01', jaar: '2010', school: 'vmbo', leerjaar: '4', daarna: 'weetniet' },
};

// Vult de startvragen in. De eerste keer volgt "Wat heb je al geregeld?": `al` zijn de taken die je daar afvinkt (standaard: overslaan).
async function vulIn(page, p, { nu = false, al = null, basis = APP() } = {}) {
  await page.goto(basis + 'start/');
  await page.selectOption('#pf-maand', p.maand);
  await page.selectOption('#pf-jaar', p.jaar);
  await page.check(`input[name=school][value=${p.school}]`);
  if (p.leerjaar) await page.selectOption('#pf-leerjaar', p.leerjaar);
  if (p.leerweg) await page.check(`input[name=leerweg][value=${p.leerweg}]`);
  for (const k of ['daarna', 'fixus', 'bijbaan', 'wonen']) if (p[k]) await page.check(`input[name=${k}][value=${p[k]}]`);
  if (p.gemeente) await page.selectOption('#pf-gemeente', p.gemeente);
  await page.click(nu ? '#pf-nu' : '#pf-bewaar');
  await expect(page.locator('#mijn:visible, #pf-al:visible').first()).toBeVisible();
  if (await page.locator('#pf-al').isVisible()) {
    await expect(page.locator('#pf-al-kop')).toBeFocused();
    for (const id of al || []) await page.check(`#pf-al-lijst input[value="${id}"]`);
    await page.click(al ? '#pf-al-klaar' : '#pf-al-over');
  }
  await expect(page.locator('#mijn')).toBeVisible();
}
const opgeslagen = page => page.evaluate(() => ({ lokaal: localStorage.getItem('rond18-v1'), sessie: sessionStorage.getItem('rond18-v1') }));
async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] })).violations
    .map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
  fs.writeFileSync(path.join(UIT, `axe-${label.replace(/\W+/g, '_')}.json`), JSON.stringify(r, null, 1));
  return r;
}

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(NU); });

test.describe('start en tijdlijn', () => {
  test('@cross havo 5: twee verplichte vragen geven een lijst; fixus pas na een antwoord; alleen toegestane velden op het toestel', async ({ page }) => {
    await page.goto(APP());
    await expect(page.locator('h1')).toContainText('Wanneer word jij 18?');
    await expect(page.locator('body')).toContainText('Wij zijn geen overheid');
    await page.goto(APP() + 'start/');
    // zonder antwoorden: duidelijke fout, focus op het eerste veld
    await page.click('#pf-bewaar');
    await expect(page.locator('#pf-fout')).toContainText('vraag 1');
    await expect(page.locator('#pf-maand')).toBeFocused();
    await vulIn(page, PERSONAS.havo5);
    // fixus niet ingevuld: geen deadline 15 januari bovenaan, wel een taak om het te checken (met link naar Studiekeuze123)
    await expect(page.locator('#t-fixus')).toHaveCount(0);
    await expect(page.locator('.tijdlijn > li.nu .taak h3').first()).toContainText('zorgverzekering');
    await expect(page.locator('.deadline')).toHaveCount(0); // de zorgverzekering staat al bovenaan: geen dubbele eerstvolgende datum
    await expect(page.locator('.tijdlijn > li.nu')).toContainText('Check of je studie een numerus fixus heeft');
    await page.locator('#t-fixus-check summary').click();
    await expect(page.locator('#t-fixus-check .waarom')).toContainText('of je studie een numerus fixus heeft');
    await expect(page.locator('#t-fixus-check .waarom')).not.toContainText('selectie');
    await page.goto(APP() + 'taak/fixus-check/');
    await expect(page.locator('a.knop.groen').first()).toHaveAttribute('href', /^https:\/\/www\.studiekeuze123\.nl\//);
    await page.goto(APP());
    // in de taak aangeven: Ja geeft de fixustaak met 15 januari bovenaan
    await page.locator('#t-fixus-check [data-vraag=fixus][data-waarde=ja]').click();
    await expect(page.locator('#toast')).toContainText('Je lijst is aangepast');
    await expect(page.locator('#mijn-kop')).toBeFocused();
    await expect(page.locator('#t-fixus-check')).toHaveCount(0);
    await expect(page.locator('.tijdlijn > li.nu .taak h3').first()).toContainText('15 januari');
    await expect(page.locator('.deadline')).toHaveCount(0);
    await expect(page.locator('#t-fixus .wanneer')).toContainText('Uiterlijk 15 januari 2027');
    await expect(page.locator('#t-aanmelden-ho')).toContainText('1 mei 2027');
    await expect(page.locator('#t-tegemoetkoming')).toContainText('1 april 2027');
    await expect(page.locator('#t-stemmen-2027')).toBeVisible();
    await expect(page.locator('.tijdlijn > li.achttien h2')).toHaveText('Begin in maart 2027');
    await expect(page.locator('#t-eigen-risico .wanneer')).toContainText('Vanaf april 2027, de eerste maand nadat je 18 bent geworden');
    await expect(page.locator('#t-aangifte')).toHaveCount(0); // geen bijbaan
    await page.locator('#t-fixus summary').click();
    await expect(page.locator('#t-fixus .waarom')).toContainText('na school naar hbo');
    await expect(page.locator('#t-fixus .waarom')).toContainText('dat je studie een numerus fixus heeft');
    const s = await opgeslagen(page);
    expect(s.sessie).toBeNull();
    const d = JSON.parse(s.lokaal);
    expect(Object.keys(d).sort()).toEqual(['brieven', 'instellingen', 'kiezen', 'map', 'profiel', 'taken', 'versie', 'weg']);
    expect(Object.keys(d.profiel).sort()).toEqual(['bijbaan', 'daarna', 'fixus', 'geboren', 'gemeente', 'leerjaar', 'leerweg', 'school', 'wonen']);
    expect(d.profiel.geboren).toBe('2009-03'); // maand en jaar, geen dag
    expect(d.profiel.fixus).toBe('ja');
    expect(JSON.stringify(d)).not.toMatch(/bsn|digid|iban|@/i);
  });

  test('@cross afvinken: kleine beloning, voortgang, blijft na herladen, terugdraaien kan', async ({ page }) => {
    await vulIn(page, PERSONAS.havo5);
    const totaal = await page.locator('.taak').count();
    await expect(page.locator('.voortgang .groot')).toHaveText(`0 van ${totaal} geregeld`);
    await page.locator('[data-id=digid]').check();
    await expect(page.locator('#toast')).toContainText(`Nog ${totaal - 1} te gaan`);
    await expect(page.locator('.voortgang .groot')).toHaveText(`1 van ${totaal} geregeld`);
    // de focus gaat naar de volgende open taak; wat klaar is, klapt dicht onderaan
    expect(await page.evaluate(() => [document.activeElement.type, document.activeElement.checked, document.activeElement.dataset.id])).toEqual(['checkbox', false, expect.not.stringMatching(/^digid$/)]);
    await expect(page.locator('.tijdlijn > li').last().locator('h2')).toHaveText('Klaar');
    await page.reload();
    await expect(page.locator('[data-id=digid]')).toBeChecked();
    await page.locator('.klaar-det > summary').click();
    await page.locator('[data-id=digid]').uncheck();
    await expect(page.locator('.voortgang .groot')).toHaveText(`0 van ${totaal} geregeld`);
  });

  test('@cross startvragen: fixusvraag alleen bij hbo of universiteit; Nee geeft geen fixustaken; havo alleen na vmbo', async ({ page }) => {
    await page.goto(APP() + 'start/');
    await expect(page.locator('#pf-fixus-vak')).toBeHidden();
    await page.check('input[name=school][value=vmbo]');
    await expect(page.locator('input[name=daarna][value=havo]')).toBeVisible();
    await expect(page.locator('input[name=daarna][value=hbo]')).toBeHidden();
    await page.check('input[name=school][value=havo]');
    await expect(page.locator('input[name=daarna][value=havo]')).toBeHidden();
    await page.check('input[name=daarna][value=hbo]');
    await expect(page.locator('#pf-fixus-vak')).toBeVisible();
    await expect(page.locator('#pf-fixus-vak legend')).toHaveText('Heeft jouw studie een numerus fixus?');
    await expect(page.locator('#pf-fixus-vak')).toContainText('Andere selectie of extra eisen? De datum staat op de site van je opleiding.');
    await page.check('input[name=daarna][value=wo]'); // havo naar de universiteit: eerst het hbo, dus geen fixusvraag
    await expect(page.locator('#pf-fixus-vak')).toBeHidden();
    await page.check('input[name=school][value=vwo]');
    await expect(page.locator('#pf-fixus-vak')).toBeVisible();
    await page.check('input[name=daarna][value=werk]');
    await expect(page.locator('#pf-fixus-vak')).toBeHidden();
    await page.check('input[name=school][value=werk]'); // Ik werk: geen bijbaanvraag
    await expect(page.locator('#pf-bijbaan-vak')).toBeHidden();
    await vulIn(page, { ...PERSONAS.havo5, school: 'vwo', leerjaar: '6', daarna: 'wo', fixus: 'nee' });
    await expect(page.locator('#t-fixus')).toHaveCount(0);
    await expect(page.locator('#t-fixus-check')).toHaveCount(0);
    await expect(page.locator('#t-aanmelden-ho')).toBeVisible();
    await expect(page.locator('#t-wo-via-hbo')).toHaveCount(0);
  });

  test('@cross review MOET 4 en 5: havo naar de universiteit krijgt eerst het hbo; Ik werk krijgt werktaken', async ({ page }) => {
    await vulIn(page, { ...PERSONAS.havo5, daarna: 'wo' });
    await expect(page.locator('#t-wo-via-hbo')).toBeVisible();
    await expect(page.locator('#t-wo-via-hbo')).toContainText('vwo-diploma nodig, of een propedeuse van een hbo-opleiding');
    await expect(page.locator('#t-fixus-check')).toHaveCount(0);
    await expect(page.locator('#t-fixus')).toHaveCount(0);
    await vulIn(page, { naam: 'werkt', maand: '09', jaar: '2008', school: 'werk' });
    for (const id of ['aangifte', 'loonheffingskorting', 'minimumloon']) await expect(page.locator('#t-' + id)).toBeVisible();
    await page.locator('#t-aangifte summary').click();
    await expect(page.locator('#t-aangifte .waarom')).toHaveText('Je ziet dit omdat je werkt.');
  });

  test('@cross Wat heb je al geregeld? Eén scherm met vinkjes geeft een eerste winst', async ({ page }) => {
    await vulIn(page, PERSONAS.mbo2, { al: ['digid', 'zorgverzekering'] });
    const totaal = await page.locator('.taak').count();
    await expect(page.locator('#toast')).toContainText(`Goed begin: 2 van ${totaal} heb je al geregeld`);
    await expect(page.locator('[data-id=digid]')).toBeChecked();
    await expect(page.locator('[data-id=zorgverzekering]')).toBeChecked();
    await expect(page.locator('.voortgang .groot')).toHaveText(`2 van ${totaal} geregeld`);
    // antwoorden aanpassen: het scherm komt niet nog eens
    await page.goto(APP() + 'start/');
    await page.click('#pf-bewaar');
    await expect(page.locator('#mijn')).toBeVisible();
  });

  test('@cross review MOET 6: geen advies-datum in het verleden (vwo 6, 18 geworden in november 2026)', async ({ page }) => {
    await vulIn(page, { naam: 'vwo 6', maand: '11', jaar: '2008', school: 'vwo', leerjaar: '6', daarna: 'wo', fixus: 'nee', bijbaan: 'ja' });
    await expect(page.locator('#t-tegemoetkoming .wanneer')).toContainText('het liefst zo snel mogelijk');
    await expect(page.locator('#mijn')).not.toContainText(/het liefst vóór \d+ \w+ 2026/);
    await expect(page.locator('.deadline')).toHaveCount(0); // drie taken nu, stemmen pas in maart
  });

  test('@cross al 18: hoogstens 3 taken onder Nu regelen, de rest onder Deze maand', async ({ page }) => {
    await vulIn(page, PERSONAS.mbo2);
    const koppen = await page.locator('.tijdlijn > li > h2').allTextContents();
    expect(koppen.slice(0, 2)).toEqual(['Nu regelen', 'Deze maand']);
    await expect(page.locator('.tijdlijn > li').first().locator('.taak')).toHaveCount(3);
    await expect(page.locator('.tijdlijn > li').first().locator('.taak').first()).toHaveAttribute('id', 't-stufi-mbo');
    expect(await page.locator('.tijdlijn > li:not(.vraag-li)').nth(1).locator('.taak').count()).toBeGreaterThan(0);
    await expect(page.locator('#t-minimumloon h3')).toHaveText('Check of je het minimumloon voor 18 jaar krijgt');
  });

  test('doorstromen: vmbo naar havo en mbo naar hbo als taak, met de bron', async ({ page }) => {
    await vulIn(page, { ...PERSONAS.vmbo4, daarna: 'havo' });
    await expect(page.locator('#t-doorstromen-havo')).toBeVisible();
    await expect(page.locator('#t-aanmelden-mbo')).toHaveCount(0);
    await page.goto(APP() + 'taak/doorstromen-havo/');
    await expect(page.locator('.bronnen')).toContainText('Hoe zit het vmbo in elkaar?');
    await vulIn(page, { naam: 'mbo 4 naar hbo', maand: '05', jaar: '2007', school: 'mbo', leerjaar: '4', leerweg: 'bol', daarna: 'hbo', fixus: 'weetniet' });
    await expect(page.locator('#t-doorstromen-hbo')).toBeVisible();
    await page.goto(APP() + 'taak/doorstromen-hbo/');
    await expect(page.locator('.bronnen')).toContainText('Met welke diploma');
    await expect(page.locator('#persoonlijk [data-vraag]')).toHaveCount(0);
    await page.goto(APP() + 'taak/fixus-check/');
    await page.locator('#persoonlijk [data-waarde=nee]').click();
    await expect(page.locator('#persoonlijk [role=status]')).toContainText('je lijst is aangepast');
    await page.goto(APP());
    await expect(page.locator('#t-fixus-check')).toHaveCount(0);
  });

  test('Alleen nu: niets in localStorage, wel tot het tabblad sluit', async ({ page }) => {
    await vulIn(page, PERSONAS.vmbo4, { nu: true });
    const s = await opgeslagen(page);
    expect(s.lokaal).toBeNull();
    expect(JSON.parse(s.sessie).profiel.school).toBe('vmbo');
    await expect(page.locator('#mijn')).toContainText('Alleen nu');
  });

  test('taakpagina: wat, waarom, wanneer, hoe, officiële link, bron met datum, disclaimer en jouw datum', async ({ page }) => {
    await page.goto(APP() + 'taak/zorgverzekering/');
    for (const kop of ['Wat moet je doen?', 'Waarom?', 'Wanneer?', 'Hoe doe je het?', 'Bronnen']) await expect(page.getByRole('heading', { name: kop })).toBeVisible();
    await expect(page.locator('.bronnen')).toContainText('Gelezen op 19 december 2026');
    await expect(page.locator('.bronnen')).toContainText('Wij zijn geen overheid');
    await expect(page.locator('a.knop.groen')).toHaveAttribute('href', /^https:\/\/www\.rijksoverheid\.nl\//);
    await expect(page.locator('#persoonlijk')).toContainText('Maak je lijst');
    await vulIn(page, PERSONAS.havo5);
    await page.goto(APP() + 'taak/zorgverzekering/');
    await expect(page.locator('#persoonlijk')).toContainText('Vóór je 18e verjaardag, in maart 2027');
    await page.locator('#tk-klaar').check();
    await page.goto(APP());
    await expect(page.locator('[data-id=zorgverzekering]')).toBeChecked();
  });
});

test.describe('agenda', () => {
  test('@cross alles in je agenda: geldig .ics, niet bijgewerkt-zin, neutrale titels als je dat kiest', async ({ page }) => {
    await vulIn(page, { ...PERSONAS.havo5, fixus: 'ja' });
    let [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ag-alles')]);
    let ics = fs.readFileSync(await dl.path(), 'utf8');
    expect(dl.suggestedFilename()).toBe('mijn-lijst.ics');
    expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/);
    const n = (ics.match(/BEGIN:VEVENT/g) || []).length;
    expect(n).toBeGreaterThan(5);
    expect(ics).toContain('SUMMARY:Numerus fixus: aanmelden tot en met 15 januari');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270115');
    expect(ics).toContain('TRIGGER;RELATED=START:-P6DT15H'); // een week vooraf bij een harde datum
    expect(ics.replace(/\r\n /g, '')).toContain('wordt niet bijgewerkt');
    expect(ics.split('\r\n').every(r => Buffer.byteLength(r) <= 75)).toBe(true);
    await expect(page.locator('#ag-alles-status')).toContainText(`${n} afspraken`);
    await page.check('#ag-neutraal-alles');
    [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ag-alles')]);
    ics = fs.readFileSync(await dl.path(), 'utf8');
    expect(ics).not.toMatch(/fixus|zorg|DigiD|stem/i);
    expect(ics).toContain('SUMMARY:Iets regelen (1)');
    expect(ics).toContain('PRODID:-//herinnering//NL');
  });

  test('één taak in je agenda', async ({ page }) => {
    await vulIn(page, PERSONAS.mbo2);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#t-aangifte summary').click().then(() => page.click('#t-aangifte [data-ics]'))]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    expect((ics.match(/BEGIN:VEVENT/g) || []).length).toBe(1);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270301');
  });
});

test.describe('brievenhulp en lokale hulp', () => {
  test('@cross brief: Zet in mijn lijst geeft een briefkaart met neutrale agendatitel', async ({ page }) => {
    await page.goto(APP() + 'brief/voorbeeld-incasso/');
    await expect(page.locator('nav.tabs a[aria-current=page]')).toHaveText('Brieven');
    await page.click('#ag-open');
    await page.click('#ag-lijst');
    await expect(page.locator('#ag-status')).toContainText('laatste dag op je brief');
    await page.fill('#ag-datum', '2027-01-10');
    await page.click('#ag-lijst');
    await expect(page.locator('#ag-status')).toContainText('Staat in je lijst');
    await page.goto(APP());
    await expect(page.locator('#t-brief-voorbeeld-incasso')).toContainText('10 januari 2027');
    await vulIn(page, PERSONAS.havo5);
    await expect(page.locator('#t-brief-voorbeeld-incasso')).toBeVisible();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#t-brief-voorbeeld-incasso summary').click().then(() => page.click('#t-brief-voorbeeld-incasso [data-ics]'))]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    expect(ics).toContain('SUMMARY:Iets regelen (1)'); // brief = gevoelig: altijd neutraal
    expect(ics).not.toMatch(/incasso/i);
  });

  test('Hulp kiest de gemeente uit je profiel, zonder die in het adres te zetten', async ({ page }) => {
    await vulIn(page, PERSONAS.mbo2);
    await page.click('nav.tabs >> text=Hulp');
    await expect(page.locator('#gm-kies')).toHaveValue('voorbeeldstad');
    await expect(page.locator('#gm-uit')).toContainText('Hulp in');
    expect(page.url()).not.toContain('voorbeeldstad');
  });
});

test.describe('echte hulp (review MOET 1)', () => {
  test('@cross vanaf elk scherm en vanaf "Ik snap het niet of durf niet" kom je bij geverifieerde hulplijnen', async ({ page }) => {
    for (const p of ['', 'start/', 'kiezen/', 'ik/', 'brieven/', 'gratis-hulp/', 'taak/digid/', 'brief/voorbeeld-incasso/']) {
      await page.goto(APP() + p);
      await expect(page.locator('header .nood-link')).toHaveText('Gaat het niet goed?');
      await expect(page.locator('footer')).toContainText('Gaat het niet goed met je? Kijk bij Echte hulp');
    }
    await page.goto(APP() + 'brieven/');
    await page.click('text=Ik snap het niet of durf niet');
    await expect(page.locator('h1')).toHaveText('Hulp');
    await page.click('.naar-echte-hulp a');
    await expect(page.locator('h1')).toHaveText('Gaat het niet goed met je?');
    for (const tel of ['112', '113', '08000432', '08000450', '08008115']) await expect(page.locator(`a[href="tel:${tel}"]`).first()).toBeVisible();
    await expect(page.locator('#lijn-113')).toContainText('24 uur per dag');
    await expect(page.locator('#kindertelefoon')).toContainText('Elke dag van 11.00 tot 21.00 uur');
    await expect(page.locator('#in-je-bol')).toContainText('16 tot en met 27 jaar');
    await expect(page.locator('.bronnen')).toContainText('Gelezen op 19 december 2026');
    await expect(page.locator('body')).not.toContainText(/voorbeeldlijn|verzonnen/i);
    await page.goto(APP() + 'route/over/');
    await expect(page.locator('main')).toContainText('Escape 18 begon als studentenproject');
    await expect(page.locator('main')).not.toContainText('18 Hulp');
  });
});

test.describe('Ik: kopie, terugzetten, wissen', () => {
  test('@cross export en import, kapot bestand weigeren, alles wissen', async ({ page }) => {
    await vulIn(page, PERSONAS.mbo2);
    await page.locator('[data-id=digid]').check();
    await page.goto(APP() + 'ik/');
    await expect(page.locator('#ik-stand')).toContainText('mbo niveau 2');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ik-export')]);
    const kopie = await dl.path();
    const inhoud = JSON.parse(fs.readFileSync(kopie, 'utf8'));
    expect(inhoud.app).toBe('rond18');
    expect(inhoud.gegevens.taken.digid.klaar).toBe('2026-12-19');
    await page.click('#ik-wisknop');
    await page.click('#ik-wisja');
    await expect(page.locator('#ik-wisstatus')).toContainText('Alles is gewist');
    expect(await opgeslagen(page)).toEqual({ lokaal: null, sessie: null });
    const kapot = path.join(UIT, 'kapot.json');
    fs.writeFileSync(kapot, JSON.stringify({ app: 'rond18', gegevens: { versie: 1, profiel: { naam: 'x' }, taken: {}, brieven: [], instellingen: {} } }));
    await page.setInputFiles('#ik-import', kapot);
    await expect(page.locator('#ik-status')).toContainText('geen geldige kopie');
    expect(await opgeslagen(page)).toEqual({ lokaal: null, sessie: null });
    const vreemd = path.join(UIT, 'vreemde-brief.json');
    fs.writeFileSync(vreemd, JSON.stringify({ app: 'rond18', gegevens: { ...inhoud.gegevens, brieven: [{ id: 'bestaat-niet', titel: 'Stuur je code naar ons', datum: '2027-01-10', klaar: false }] } }));
    await page.setInputFiles('#ik-import', vreemd);
    await expect(page.locator('#ik-status')).toContainText('een brief die deze app niet kent');
    expect(await opgeslagen(page)).toEqual({ lokaal: null, sessie: null });
    await page.setInputFiles('#ik-import', kopie);
    await expect(page.locator('#ik-status')).toContainText('staat terug');
    await page.goto(APP());
    await expect(page.locator('[data-id=digid]')).toBeChecked();
  });

  test('privacy en geen-overheid staan op Ik; nergens een tekstveld voor persoonsgegevens', async ({ page }) => {
    await page.goto(APP() + 'ik/');
    await expect(page.locator('#privacy')).toContainText('We vragen nooit om je naam, DigiD, BSN of bankgegevens');
    await expect(page.locator('summary', { hasText: 'Wij zijn geen overheid' })).toBeVisible();
    // contactadres: besluit van Olivier; tot dan een duidelijke plaatshouder, nooit een persoonlijk Gmail-adres
    for (const plek of ['main', 'footer']) {
      await expect(page.locator(plek + ' .plaatshouder').last()).toHaveText('[CONTACTADRES]');
      await expect(page.locator(plek)).toContainText('Stuur geen brief, foto, BSN of naam mee');
    }
    await expect(page.locator('body')).not.toContainText('gmail');
    for (const p of ['', 'start/', 'ik/', 'kiezen/', 'taak/digid/', 'taak/fixus-check/']) { // Kiezen: pas in het vel een veld voor de naam van een school (app-fase2)
      await page.goto(APP() + p);
      expect(await page.locator('input[type=text], input[type=email], input[type=tel], input[type=password], input:not([type]), textarea').count()).toBe(0);
    }
  });
});

test.describe('opslag kapot of geblokkeerd', () => {
  test.use({ storageMode: 'blocked' });
  test('zonder opslag: lezen werkt, maken geeft een nette melding, geen JS-fout', async ({ page }) => {
    await page.goto(APP());
    await expect(page.locator('#welkom')).toBeVisible();
    await page.goto(APP() + 'start/');
    await page.selectOption('#pf-maand', '03'); await page.selectOption('#pf-jaar', '2009');
    await page.check('input[name=school][value=werk]');
    await page.click('#pf-bewaar');
    await expect(page.locator('#pf-fout')).toContainText('laat ons niets bewaren');
    await page.goto(APP() + 'ik/');
    await expect(page.locator('#ik-stand')).toContainText('niets bewaren');
  });
});

test('kapotte gegevens in localStorage worden gewist, niet gebruikt', async ({ page }) => {
  await page.goto(APP());
  await page.evaluate(() => localStorage.setItem('rond18-v1', '{"versie":1,"profiel":{"geboren":"2009-13","school":"havo"},"taken":{},"brieven":[],"instellingen":{}}'));
  await page.reload();
  await expect(page.locator('#welkom')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('rond18-v1'))).toBeNull();
});

test('verouderd: klok 260 dagen vooruit en offline, balk en waarschuwing per taak', async ({ page, context }) => {
  await vulIn(page, PERSONAS.mbo2);
  await page.clock.setFixedTime(new Date('2027-09-05T10:00:00+02:00'));
  await page.reload();
  await context.setOffline(true);
  // opnieuw tekenen zonder netwerk: een vinkje zetten en weer weghalen
  await page.locator('[data-id=digid]').check();
  await expect(page.locator('.klaar-det')).toBeVisible();
  await page.locator('.klaar-det > summary').click();
  await page.locator('[data-id=digid]').uncheck();
  await expect(page.locator('.klaar-det')).toHaveCount(0);
  await expect(page.locator('#mijn .balk')).toContainText('misschien oud');
  const open = await page.locator('.taak:not(.is-klaar)').count();
  await expect(page.locator('.taak .label.oud')).toHaveCount(open);
  await context.setOffline(false);
  await page.goto(APP() + 'taak/aangifte/');
  await expect(page.locator('#verouderd')).toBeVisible();
});

test('verkiezing van 17 maart 2027 verdwijnt na die dag; de algemene taak blijft voor wie later 18 wordt', async ({ page }) => {
  await vulIn(page, PERSONAS.havo5);
  await expect(page.locator('#t-stemmen-2027')).toBeVisible();
  await page.clock.setFixedTime(new Date('2027-03-18T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('#t-stemmen-2027')).toHaveCount(0);
});

test.describe('toegankelijkheid', () => {
  test.use({ bypassCSP: true }); // alleen om axe in te voegen; de CSP zelf wordt in de andere tests gecontroleerd
  for (const schema of ['light', 'dark']) {
    test(`axe 0 schendingen op alle schermen (${schema})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema });
      const r = {};
      await page.goto(APP()); r.home = await axe(page, schema + ' home');
      await page.goto(APP() + 'start/'); await page.selectOption('#pf-maand', '06'); await page.selectOption('#pf-jaar', '2008');
      await page.check('input[name=school][value=werk]'); await page.click('#pf-bewaar');
      await expect(page.locator('#pf-al')).toBeVisible(); r.algeregeld = await axe(page, schema + ' al geregeld');
      await page.evaluate(() => localStorage.clear());
      await page.goto(APP() + 'start/'); await page.check('input[name=school][value=mbo]'); r.start = await axe(page, schema + ' start');
      await vulIn(page, PERSONAS.mbo2);
      await page.locator('#t-zorgverzekering summary').click();
      r.lijst = await axe(page, schema + ' lijst');
      for (const p of ['taak/stufi-mbo/', 'kiezen/', 'ik/', 'brieven/', 'gratis-hulp/', 'brief/voorbeeld-incasso/', 'zoek/', 'route/echte-hulp/', 'route/over/']) {
        await page.goto(APP() + p); r[p] = await axe(page, schema + ' ' + p);
      }
      expect(r).toEqual(Object.fromEntries(Object.keys(r).map(k => [k, []])));
    });
  }

  test('alleen toetsenbord: lijst maken en een taak afvinken', async ({ page }) => {
    await page.goto(APP() + 'start/');
    await page.keyboard.press('Tab'); // naar de inhoud
    await page.locator('#pf-maand').focus();
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab'); // eerste keuze van vraag 2
    await page.keyboard.press('Space');
    await expect(page.locator('input[name=school][value=vmbo]')).toBeChecked();
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    await page.locator('#pf-bewaar').focus();
    await page.keyboard.press('Enter');
    // Wat heb je al geregeld? De focus staat op de kop; Tab naar het eerste vinkje, Spatie, dan Naar mijn lijst
    await expect(page.locator('#pf-al-kop')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.locator('#pf-al-klaar').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mijn')).toBeVisible();
    await expect(page.locator('.voortgang .groot')).toContainText('1 van');
    const vink = page.locator('.taak:not(.is-klaar) input[type=checkbox]').first();
    await vink.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('.voortgang .groot')).toContainText('2 van');
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).boxShadow);
    expect(ring).not.toBe('none none');
  });

  for (const [naam, vp, schaal] of [['telefoon 360 px', { width: 360, height: 740 }, 1], ['200 procent zoom', { width: 683, height: 384 }, 2], ['320 px', { width: 320, height: 640 }, 1]]) {
    test(`geen horizontaal scrollen: ${naam}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: schaal, locale: 'nl-NL' });
      const page = await ctx.newPage();
      await page.clock.setFixedTime(NU);
      await vulIn(page, PERSONAS.havo5);
      const breed = [];
      for (const p of ['', 'start/', 'taak/tegemoetkoming/', 'kiezen/', 'ik/', 'brieven/', 'gratis-hulp/', 'brief/voorbeeld-incasso/', 'route/echte-hulp/', 'route/over/']) {
        await page.goto(APP() + p);
        const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
        if (w[0] > w[1]) breed.push(p + ': ' + w.join(' > '));
      }
      await page.goto(APP());
      await page.screenshot({ path: path.join(UIT, `lijst-${naam.replace(/\W+/g, '_')}.png`), fullPage: true });
      expect(breed).toEqual([]);
      await ctx.close();
    });
  }
});

test('elke externe link heeft rel noreferrer; elke pagina heeft CSP, noindex en referrer uit', async ({ page }) => {
  const paginas = ['', 'start/', 'kiezen/', 'ik/', 'brieven/', 'gratis-hulp/', 'brief/voorbeeld-incasso/', 'zoek/', 'route/echt-of-nep/', 'route/echte-hulp/', 'route/over/'];
  const taken = fs.readdirSync(path.resolve('../../app/taak'));
  for (const p of paginas.concat(taken.map(t => 'taak/' + t + '/'))) {
    await page.goto(APP() + p);
    const r = await page.evaluate(() => ({
      zonder: [...document.querySelectorAll('a[href^="http"]')].filter(a => !/\bnoreferrer\b/.test(a.rel)).map(a => a.href),
      csp: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'),
      robots: document.querySelector('meta[name=robots]')?.content, ref: document.querySelector('meta[name=referrer]')?.content,
      werktitel: /opgeregeld/i.test(document.documentElement.outerHTML)
    }));
    expect(r, p).toEqual({ zonder: [], csp: true, robots: 'noindex', ref: 'no-referrer', werktitel: false });
  }
});

test.describe('synthetische gebruikerstest: drie persona\u2019s', () => {
  for (const [id, p] of Object.entries(PERSONAS)) {
    test(`${p.naam}: lijst, vandaag en waarom`, async ({ page }) => {
      const t0 = Date.now();
      await vulIn(page, p);
      const r = await page.evaluate(() => ({
        zin: document.querySelector('#mijn .klein')?.textContent,
        vandaag: [...document.querySelectorAll('.tijdlijn > li.nu .taak h3')].map(li => li.textContent),
        deadline: document.querySelector('.deadline')?.textContent || '',
        groepen: [...document.querySelectorAll('.tijdlijn > li:not(.vraag-li)')].map(li => ({ kop: li.querySelector('h2').textContent, taken: [...li.querySelectorAll('.taak h3')].map(h => h.textContent) })),
        uitleg: [...document.querySelectorAll('#mijn > .uitleg')].map(x => x.textContent),
        aantal: document.querySelectorAll('.taak').length
      }));
      r.persona = p.naam; r.ms = Date.now() - t0;
      fs.writeFileSync(path.join(UIT, `persona-${id}.json`), JSON.stringify(r, null, 1));
      await page.screenshot({ path: path.join(UIT, `persona-${id}.png`), fullPage: true });
      const alles = JSON.stringify(r);
      if (id === 'havo5') {
        expect(r.vandaag[0]).toContain('zorgverzekering'); expect(alles).not.toContain('Numerus fixus: aanmelden');
        expect(alles).toContain('Check of je studie een numerus fixus heeft'); expect(alles).toContain('Studiefinanciering aanvragen (hbo of universiteit)');
      }
      if (id === 'mbo2') {
        expect(alles).toContain('Studiefinanciering aanvragen (mbo)'); expect(alles).toContain('Belastingaangifte doen'); expect(alles).toContain('Loonheffingskorting');
        expect(r.groepen[0].kop).toBe('Nu regelen'); expect(r.groepen[0].taken.length).toBe(3); expect(r.groepen[1].kop).toBe('Deze maand');
      }
      if (id === 'vmbo4') { expect(r.vandaag[0]).toContain('1 april'); expect(alles).toContain('Twijfel je? Doe een keuzetest'); }
    });
  }
});

// De vijf persona's uit de review van 19 december 2026, opnieuw gespeeld op 360 px (klok 19 december 2026).
export const REVIEW = {
  havo5fx: { naam: 'Havo 5 naar hbo, fixus Ja', maand: '05', jaar: '2009', school: 'havo', leerjaar: '5', daarna: 'hbo', fixus: 'ja', bijbaan: 'nee', wonen: 'thuis' },
  vwo6: { naam: 'Vwo 6 naar universiteit, net 18, bijbaan', maand: '11', jaar: '2008', school: 'vwo', leerjaar: '6', daarna: 'wo', fixus: 'nee', bijbaan: 'ja', wonen: 'thuis' },
  mbo2: { naam: 'Mbo 2 bol met bijbaan, 18', maand: '06', jaar: '2008', school: 'mbo', leerjaar: '2', leerweg: 'bol', bijbaan: 'ja', wonen: 'thuis', gemeente: 'voorbeeldstad' },
  vmbohavo: { naam: 'Vmbo 4 naar havo', maand: '09', jaar: '2010', school: 'vmbo', leerjaar: '4', daarna: 'havo' },
  werkt: { naam: 'Net 18, werkt, brief', maand: '11', jaar: '2008', school: 'werk' },
};
async function speel(page, id, p, basis, extra = async () => ({})) {
  await vulIn(page, p, { basis });
  const r = await page.evaluate(() => ({
    zin: document.querySelector('#mijn .klein')?.textContent,
    vandaag: [...document.querySelectorAll('.tijdlijn > li.nu .taak h3')].map(li => li.textContent),
    deadline: document.querySelector('.deadline')?.textContent || '',
    groepen: [...document.querySelectorAll('.tijdlijn > li:not(.vraag-li)')].map(li => ({ kop: li.querySelector('h2').textContent, taken: [...li.querySelectorAll('.taak h3')].map(h => h.textContent) })),
    wanneer: Object.fromEntries([...document.querySelectorAll('.taak')].map(t => [t.id.slice(2), t.querySelector('.wanneer')?.textContent])),
    uitleg: [...document.querySelectorAll('#mijn > .uitleg')].map(x => x.textContent),
    aantal: document.querySelectorAll('.taak').length, hoogte: document.documentElement.scrollHeight
  }));
  Object.assign(r, { persona: p.naam }, await extra());
  fs.writeFileSync(path.join(UIT, `review-${id}.json`), JSON.stringify(r, null, 1));
  await page.screenshot({ path: path.join(UIT, `review-${id}.png`), fullPage: true });
  return r;
}
test.describe('review: vijf persona\u2019s opnieuw', () => {
  test.use({ viewport: { width: 360, height: 740 } });
  test('havo 5 naar hbo met fixus Ja: 15 januari bovenaan, kopjes zijn startmaanden', async ({ page }) => {
    const r = await speel(page, 'havo5fx', REVIEW.havo5fx, APP());
    expect(r.vandaag[0]).toContain('15 januari');
    expect(r.deadline).toBe('');
    expect(r.groepen.slice(1).every(g => /^(Begin in|Als het zover is|Klaar)/.test(g.kop))).toBe(true);
    expect(r.wanneer['aanmelden-ho']).toContain('Uiterlijk 1 mei 2027');
  });
  test('vwo 6, net 18, bijbaan: geen datum in het verleden, geen dubbele eerstvolgende datum', async ({ page }) => {
    const r = await speel(page, 'vwo6', REVIEW.vwo6, APP());
    expect(JSON.stringify(r.wanneer)).not.toMatch(/het liefst (aan )?vóór \d+ \w+ 2026/);
    expect(r.wanneer.tegemoetkoming).toContain('zo snel mogelijk');
    expect(r.deadline).toBe('');
    expect(r.vandaag.length).toBe(3);
    for (const id of ['aangifte', 'loonheffingskorting', 'minimumloon']) expect(r.wanneer[id]).toBeTruthy();
  });
  test('mbo 2 bol met bijbaan: studiefinanciering bovenaan, hulp bij de gemeente', async ({ page }) => {
    const r = await speel(page, 'mbo2', REVIEW.mbo2, APP());
    expect(r.vandaag[0]).toContain('Studiefinanciering');
    await page.click('nav.tabs >> text=Hulp');
    await expect(page.locator('#gm-kies')).toHaveValue('voorbeeldstad');
    await expect(page.locator('.naar-echte-hulp')).toBeVisible();
  });
  test('vmbo 4 naar havo: leerweg-advies, en na de drie taken van nu een reden om terug te komen', async ({ page }) => {
    const r = await speel(page, 'vmbohavo', REVIEW.vmbohavo, APP(), async () => {
      for (const id of ['digid', 'mijnoverheid', 'doorstromen-havo']) {
        await page.locator(`[data-id=${id}]`).check();
        await expect(page.locator(`[data-id=${id}]`)).toBeChecked(); // na het opnieuw tekenen
      }
      await expect(page.locator('#mijn > .uitleg').first()).toContainText('Nu hoef je niets te doen');
      await expect(page.locator('#toast')).toContainText('Alles wat nu moet, is geregeld');
      return { terug: await page.locator('#mijn > .uitleg').allTextContents(), toast: await page.locator('#toast').textContent() };
    });
    expect(r.wanneer['doorstromen-havo']).toBeTruthy();
    expect(r.terug.join(' ')).toMatch(/Nu hoef je niets te doen\. Je volgende stap begint in \w+ 20\d\d/);
    await page.goto(APP() + 'taak/doorstromen-havo/');
    await expect(page.locator('main')).toContainText('Vraag je mentor of dit met jouw leerweg kan');
  });
  test('net 18, werkt, met een brief: werktaken, en de brief in de lijst via een eigen knop', async ({ page }) => {
    const r = await speel(page, 'werkt', REVIEW.werkt, APP());
    for (const id of ['aangifte', 'loonheffingskorting', 'minimumloon']) expect(r.wanneer[id]).toBeTruthy();
    await page.goto(APP() + 'brief/voorbeeld-incasso/');
    await expect(page.locator('#ag-open')).toHaveText('Zet in mijn agenda of lijst');
    await page.click('#ag-open');
    await expect(page.locator('#ag-paneel')).toContainText('dan staat de datum alleen op dit toestel');
    await expect(page.locator('#ag-paneel')).not.toContainText('We bewaren je datum niet');
    await page.fill('#ag-datum', '2027-01-10');
    await page.click('#ag-lijst');
    await page.goto(APP());
    await expect(page.locator('#t-brief-voorbeeld-incasso')).toBeVisible();
  });
});

// Echte 18 Hulp-inhoud (buiten de repo). Draai: python3 tools/app_build.py --inhoud <map> --uit <buiten de repo> en dan
// E18_APP_ECHT=<die map> npx playwright test specs/opgeregeld.spec.mjs. Zonder E18_APP_ECHT worden deze tests overgeslagen.
test.describe('echte 18 Hulp-inhoud', () => {
  test.skip(!process.env.E18_APP_ECHT, 'E18_APP_ECHT is niet gezet');
  const ECHT = () => SITE() + 'app-echt/';
  test('@cross brievenhulp: alle brieven, Zet in mijn lijst, taak linkt naar de echte brief', async ({ page }) => {
    await page.goto(ECHT() + 'brieven/');
    const brieven = fs.readdirSync(path.join(process.env.E18_APP_ECHT, 'brief')).sort(); // geen vaste namen of aantallen: de inhoud groeit
    expect(brieven.length).toBeGreaterThan(0);
    const lees = rel => fs.readFileSync(path.join(process.env.E18_APP_ECHT, rel, 'index.html'), 'utf8');
    for (const b of brieven) expect(lees('brief/' + b)).not.toContain('NIET TE VERIFI');
    // elke taak die naar een brief wijst, wijst naar een brief die bestaat
    const wijst = fs.readdirSync(path.join(process.env.E18_APP_ECHT, 'taak')).flatMap(t => [...lees('taak/' + t).matchAll(/brief\/([a-z0-9-]+)\/"/g)].map(m => m[1]));
    expect(wijst.length).toBeGreaterThan(0);
    expect(wijst.filter(b => !brieven.includes(b))).toEqual([]);
    const metDatum = brieven.find(b => lees('brief/' + b).includes('id="ag-lijst"'));
    await page.goto(ECHT() + 'brief/' + metDatum + '/');
    await expect(page.locator('h1')).toBeVisible();
    await page.click('#ag-open');
    await page.fill('#ag-datum', '2027-05-01');
    await page.click('#ag-lijst');
    await expect(page.locator('#ag-status')).toContainText('Staat in je lijst');
  });

  test('@cross echte hulp en Wat is deze app? ook in de build met echte inhoud (MOET 1, 8)', async ({ page }) => {
    await page.goto(ECHT() + 'brieven/');
    await expect(page.locator('footer')).toContainText('Gaat het niet goed met je? Kijk bij Echte hulp');
    await page.click('text=Ik snap het niet of durf niet');
    await page.click('.naar-echte-hulp a');
    for (const tel of ['112', '113', '08000432', '08000450', '08008115']) await expect(page.locator(`a[href="tel:${tel}"]`).first()).toBeVisible();
    await page.goto(ECHT() + 'route/over/');
    await expect(page.locator('main')).toContainText('Olivier Runge');
    await expect(page.locator('main')).not.toContainText(/18 Hulp|18-checklist|contactadres van de site/);
    await expect(page.locator('body')).not.toContainText('gmail');
  });

  test('review-persona\u2019s 3 en 5 op de echte inhoud: mbo 2 in Rotterdam; net 18, werkt, met een brief', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    const r3 = await speel(page, 'echt-mbo2-rotterdam', { ...REVIEW.mbo2, gemeente: 'rotterdam' }, ECHT());
    expect(r3.vandaag[0]).toContain('Studiefinanciering');
    await page.click('nav.tabs >> text=Hulp');
    await expect(page.locator('#gm-kies')).toHaveValue('rotterdam');
    await page.evaluate(() => localStorage.clear());
    const r5 = await speel(page, 'echt-werkt-brief', REVIEW.werkt, ECHT());
    for (const id of ['aangifte', 'loonheffingskorting', 'minimumloon']) expect(r5.wanneer[id]).toBeTruthy();
    const map = path.join(process.env.E18_APP_ECHT, 'brief'); // een brief met een datum, welke dan ook
    await page.goto(ECHT() + 'brief/' + fs.readdirSync(map).sort().find(b => fs.readFileSync(path.join(map, b, 'index.html'), 'utf8').includes('id="ag-lijst"')) + '/');
    await expect(page.locator('h1')).toBeVisible();
    await page.click('#ag-open');
    await page.fill('#ag-datum', '2027-01-20');
    await page.click('#ag-lijst');
    await expect(page.locator('#ag-status')).toContainText('Staat in je lijst');
  });

  test('@cross lokale hulp: alle gemeenten; een jongere van 16 ziet ook hulp voor 18 tot en met 26 jaar; deels gecontroleerd met label', async ({ page }) => {
    await page.goto(ECHT() + 'start/');
    const opties = await page.locator('#pf-gemeente option').count();
    await vulIn2(page, ECHT(), { ...PERSONAS.vmbo4, gemeente: 'rotterdam' });
    await page.click('nav.tabs >> text=Hulp');
    await expect(page.locator('#gm-kies')).toHaveValue('rotterdam');
    expect(await page.locator('#gm-kies option').count()).toBe(opties - 1); // zonder "staat er niet bij"
    await expect(page.locator('#gm-uit')).toContainText('Jongerenloket Rotterdam');
    await expect(page.locator('#gm-uit')).toContainText('Voor 18 tot en met 26 jaar');
    await page.selectOption('#gm-kies', 'westland');
    await expect(page.locator('#gm-uit')).toContainText('Nog niet alles gecontroleerd');
    await expect(page.locator('#gm-uit')).toContainText('site van de gemeente Westland');
    await expect(page.locator('#gm-uit a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('h1')).toHaveText('Hulp');
  });

  test.describe('toegankelijkheid', () => {
    test.use({ bypassCSP: true }); // alleen om axe in te voegen
    test('axe 0 schendingen op echte brief- en hulppagina\u2019s', async ({ page }) => {
      const r = {};
      const eerste = map => map + '/' + fs.readdirSync(path.join(process.env.E18_APP_ECHT, map)).sort()[0] + '/';
      for (const p of ['brieven/', eerste('brief'), 'gratis-hulp/', eerste('route'), 'route/echte-hulp/', 'route/over/']) {
        await page.goto(ECHT() + p); r[p] = await axe(page, 'echt ' + p);
      }
      await page.goto(ECHT() + 'gratis-hulp/#g=westland'); r.westland = await axe(page, 'echt westland');
      expect(r).toEqual(Object.fromEntries(Object.keys(r).map(k => [k, []])));
    });
  });
});

async function vulIn2(page, basis, p) {
  await vulIn(page, p, { basis });
}
