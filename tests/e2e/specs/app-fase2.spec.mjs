// App rond je 18e, fase 2: de start in drie stappen, Kiezen, Ik (sleutelbos, mapje), en de losse testversie in één bestand.
// Klok 23 december 2026. Elke test faalt bij een CSP-melding, JS-fout of verzoek naar een andere host (lib/fixtures.mjs).
// Run: npx playwright test specs/app-fase2.spec.mjs --project=chromium   (@cross ook in Firefox en WebKit)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { test, expect, SITE } from '../lib/fixtures.mjs';

const APP = () => SITE() + 'app/';
const NU = new Date('2026-12-23T10:00:00+01:00');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const UIT = path.resolve('test-results/app-fase2');
fs.mkdirSync(UIT, { recursive: true });
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(NU); });

const HAVO = { geboren: '2009-02', school: 'havo', leerjaar: 5, leerweg: null, daarna: 'hbo', fixus: '', bijbaan: '', wonen: '', gemeente: '' };
const LEEG = { versie: 1, profiel: null, taken: {}, brieven: [], kiezen: { dagen: [], opties: [], vragen: [], telt: [] }, map: {}, weg: [], instellingen: { laatsteExport: '', later: [], dag: '2026-12-23' } };
const DRIE = [
  { id: 'o1', naam: 'Verpleegkunde', waar: 'Utrecht', scores: { vakken: 5, leren: 4, sfeer: 4, werk: 5, reis: 2, kosten: 3 } },
  { id: 'o2', naam: 'Social Work', waar: 'Rotterdam', scores: { vakken: 4, leren: 4, sfeer: 5, werk: 4, reis: 5, kosten: 3 } },
  { id: 'o3', naam: 'Fysiotherapie', waar: '', scores: { vakken: 4, leren: 3, sfeer: 3, werk: 5, reis: 1, kosten: 2 } }];
async function zet(page, extra = {}, profiel = HAVO) { // zet een stand klaar op dit toestel
  await page.goto(APP() + 'route/over/');
  await page.evaluate(d => localStorage.setItem('rond18-v1', JSON.stringify(d)), { ...LEEG, profiel, ...extra });
}
const lees = page => page.evaluate(() => JSON.parse(localStorage.getItem('rond18-v1') || sessionStorage.getItem('rond18-v1')));
async function haal(page, klik) { const [dl] = await Promise.all([page.waitForEvent('download'), klik()]); return fs.readFileSync(await dl.path(), 'utf8').replace(/\r\n /g, ''); }
async function axe(page) {
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] })).violations
    .map(v => ({ id: v.id, where: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
}

test.describe('de start', () => {
  test('@cross drie stappen: na twee tikken iets over jezelf, daarna je lijst en je eerste sleutel', async ({ page }) => {
    await page.goto(APP());
    await expect(page.locator('h1')).toHaveText('Wanneer word jij 18?');
    await expect(page.locator('text=Ik kreeg een brief en snap hem niet')).toBeInViewport();
    let tikken = 0;
    const tik = async s => { tikken++; await page.locator(s).click(); };
    await tik('.maanden [data-w="02"]'); await tik('.jaren [data-w="2009"]');
    // direct een persoonlijke uitkomst, op het eerste scherm, met een bedrag en de bron
    await expect(page.locator('h1')).toHaveText('In februari word je 18');
    await expect(page.locator('h1')).toBeFocused();
    await expect(page.locator('.telkop')).toContainText('Nog 40 dagen');
    await expect(page.locator('.bedrag').first()).toContainText('tot € 140 per maand');
    await expect(page.locator('.bedrag').first()).toBeInViewport();
    await page.locator('details.bron summary').click();
    await expect(page.locator('details.bron a').first()).toHaveAttribute('href', /^https:\/\/www\.belastingdienst\.nl\//);
    await expect(page.locator('details.bron')).toContainText('Gelezen op 23 december 2026');
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0); // nog niets bewaard
    await tik('[aria-label="Wat doe je nu?"] [data-w=havo]'); await tik('.klassen [data-w="5"]');
    await expect(page.locator('h1')).toHaveText('Samen kan dat € 292 per maand zijn');
    await expect(page.locator('.opbrengst')).toContainText('€ 152,46');
    await tik('.al [data-w=digid]'); await tik('#bg-bewaar');
    expect(tikken).toBeLessThanOrEqual(6);
    await expect(page.locator('#mijn-kop')).toBeFocused();
    await expect(page.locator('#toast')).toContainText('Je eerste sleutel: zelf inloggen');
    await expect(page.locator('.vg-sleutels')).toContainText('1 sleutel');
    await expect(page.locator('.telkop')).toContainText('tot € 292 per maand');
    const d = await lees(page);
    expect(d.profiel).toEqual({ ...HAVO, daarna: '' });
    expect(Object.keys(d.taken)).toEqual(['digid']);
  });

  test('@cross mbo met leerweg; Alleen nu bewaart niets; een ander jaar kan', async ({ page }) => {
    await page.goto(APP());
    await page.click('.maanden [data-w="06"]'); await page.click('.jaren [data-w=""]');
    await page.selectOption('#bg-jaar', '2006');
    await expect(page.locator('h1')).toHaveText('Je bent 20');
    await page.click('[aria-label="Wat doe je nu?"] [data-w=mbo]'); await page.click('.klassen [data-w="2"]'); await page.click('.leerweg [data-w=bol]');
    await expect(page.locator('.opbrengst')).toContainText('€ 110,76');
    await page.click('#bg-nu');
    await expect(page.locator('#mijn')).toContainText('Alleen nu');
    expect(await page.evaluate(() => localStorage.getItem('rond18-v1'))).toBeNull();
    expect((await lees(page)).profiel.leerweg).toBe('bol');
  });

  test('alleen toetsenbord: van de eerste vraag tot de lijst', async ({ page }) => {
    await page.goto(APP());
    for (const s of ['.maanden [data-w="09"]', '.jaren [data-w="2008"]', '[aria-label="Wat doe je nu?"] [data-w=werk]', '#bg-bewaar']) {
      await page.locator(s).focus(); await page.keyboard.press('Enter');
    }
    await expect(page.locator('#mijn-kop')).toBeFocused();
    await expect(page.locator('#t-loonheffingskorting')).toBeVisible();
  });

  test('verlopen bedragen verdwijnen: na 1 december 2027 geen bedrag van 2027 meer', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-12-02T10:00:00+01:00'));
    await page.goto(APP());
    await page.click('.maanden [data-w="02"]'); await page.click('.jaren [data-w="2010"]');
    await expect(page.locator('h1')).toHaveText('In februari word je 18');
    await expect(page.locator('.bedrag')).toHaveCount(0);
  });
});

test.describe('mijn lijst', () => {
  test('één vraag tegelijk maakt de lijst scherper; Later slaat over; elke dag een blaadje eraf', async ({ page }) => {
    await zet(page, { instellingen: { laatsteExport: '', later: [], dag: '2026-12-20' } }, { ...HAVO, daarna: '' });
    await page.goto(APP());
    await expect(page.locator('.blad-weg .blad-getal')).toHaveText('43'); // het blaadje van je vorige bezoek
    await expect(page.locator('.blad .blad-vel:not(.blad-weg) .blad-getal')).toHaveText('40');
    const voor = await page.locator('.taak').count();
    await expect(page.locator('.scherper h2')).toHaveText('Wat wil je na deze school?');
    await page.click('.scherper [data-w=hbo]');
    await expect(page.locator('#toast')).toContainText('taken bij gekomen');
    expect(await page.locator('.taak').count()).toBeGreaterThan(voor);
    await expect(page.locator('.scherper h2')).toHaveText('Heb je een bijbaan?');
    await page.click('.scherper .tekstknop');
    await expect(page.locator('.scherper h2')).toHaveText('Waar woon je?');
    expect((await lees(page)).instellingen).toEqual({ laatsteExport: '', later: ['bijbaan'], dag: '2026-12-23' });
  });

  test('Niet voor mij haalt een taak weg, terugzetten kan', async ({ page }) => {
    await zet(page); await page.goto(APP());
    const n = await page.locator('.taak').count();
    await page.locator('#t-mijnoverheid summary').click(); await page.click('[data-weg=mijnoverheid]');
    await expect(page.locator('#t-mijnoverheid')).toHaveCount(0);
    await expect(page.locator('.voortgang .groot')).toHaveText(`0 van ${n - 1} geregeld`);
    await page.locator('.weg-det summary').click(); await page.click('[data-terug=mijnoverheid]');
    await expect(page.locator('#t-mijnoverheid')).toBeVisible();
  });

  test('waar of niet waar: antwoord met uitleg en bron, en nog een', async ({ page }) => {
    await zet(page); await page.goto(APP());
    const zin = await page.locator('.stelling .zin').textContent();
    await page.click('.stelling >> text=Niet waar >> nth=-1');
    await expect(page.locator('.stelling .uitslag')).toContainText(/Het is (niet )?waar/);
    await expect(page.locator('.stelling a[href^="https://"]')).toHaveAttribute('rel', /noreferrer/);
    await page.click('.stelling >> text=Nog een');
    await expect(page.locator('.stelling .zin')).not.toHaveText(zin);
  });
});

test.describe('Kiezen', () => {
  test('@cross jouw datum: vmbo 1 april, havo 1 mei met de fixusvraag, fixus Ja 15 januari, en na de datum wat nog kan', async ({ page }) => {
    await page.goto(APP() + 'kiezen/'); // zonder profiel: alle drie de data
    await expect(page.locator('.datum')).toHaveCount(3);
    await expect(page.locator('.datum .blad-getal')).toHaveText(['15', '1', '1']);
    await zet(page, {}, { ...HAVO, school: 'vmbo', leerjaar: 4, geboren: '2010-05', daarna: '' }); await page.goto(APP() + 'kiezen/');
    await expect(page.locator('.groot-datum')).toContainText('Nog 99 dagen');
    await expect(page.locator('.groot-datum')).toContainText('uiterlijk 1 april, op de site van de mbo-school');
    await expect(page.locator('.kalenders a')).toHaveAttribute('href', /^https:\/\/kiesmbo\.nl\//);
    await zet(page); await page.goto(APP() + 'kiezen/');
    await expect(page.locator('.groot-datum')).toContainText('Nog 129 dagen');
    await expect(page.locator('.kalenders a')).toHaveAttribute('href', 'https://www.studiekeuze123.nl/open-dagen');
    const ics = await haal(page, () => page.click('.groot-datum [data-deadline=ho]'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20270501'); expect((ics.match(/BEGIN:VALARM/g) || []).length).toBe(2);
    await page.click('.datum .vraag [data-w=ja]');
    await expect(page.locator('.groot-datum')).toContainText('Aanmelden tot en met 15 januari');
    await expect(page.locator('.groot-datum')).toContainText('Nog 23 dagen');
    await page.clock.setFixedTime(new Date('2027-05-02T10:00:00+02:00')); await page.goto(APP() + 'kiezen/');
    await expect(page.locator('.groot-datum')).toContainText('1 mei is voorbij. Bij een aantal opleidingen kan het nog');
  });

  test('@cross eigen open dag: toevoegen, twee meldingen in de agenda met je vragen, geen nummers of mailadres in het tekstveld', async ({ page }) => {
    await zet(page); await page.goto(APP() + 'kiezen/');
    await page.locator('.vraaglijst input[value=tegenvaller]').check(); await page.locator('.vraaglijst input[value=stoppen]').check();
    await page.click('#kz-nieuw');
    await expect(page.locator('.vel h2')).toHaveText('Zet een dag erin');
    for (const [tekst, melding] of [['', 'Vul een naam in'], ['0612345678', 'nummer of mailadres'], ['jan@school.nl', 'nummer of mailadres'], ['NL91ABNA0417164300', 'nummer of mailadres'], ['<b>x</b>', 'alleen letters en cijfers']]) {
      await page.fill('#kz-naam', tekst); await page.click('.vel button[type=submit]');
      await expect(page.locator('#kz-fout')).toContainText(melding);
    }
    await page.fill('#kz-naam', 'Verpleegkunde, Hogeschool Utrecht'); await page.click('.vel button[type=submit]');
    await expect(page.locator('#kz-fout')).toContainText('Kies een datum');
    await page.fill('#kz-datumveld', '2027-01-30'); await page.fill('#kz-tijd', '10:30'); await page.click('.vel button[type=submit]');
    await expect(page.locator('.vel')).toHaveCount(0);
    await expect(page.locator('.dag')).toContainText('zaterdag 30 januari 2027, 10:30 uur');
    expect((await lees(page)).kiezen).toEqual({ dagen: [{ id: 'd1', soort: 'open', naam: 'Verpleegkunde, Hogeschool Utrecht', datum: '2027-01-30', tijd: '10:30', geweest: false }], opties: [], vragen: ['tegenvaller', 'stoppen'], telt: [] });
    const ics = await haal(page, () => page.click('.dag >> text=In mijn agenda'));
    expect(ics).toContain('SUMMARY:Open dag: Verpleegkunde\\, Hogeschool Utrecht');
    expect(ics).toContain('DTSTART:20270130T103000'); expect(ics).toContain('DTEND:20270130T123000');
    expect(ics.match(/TRIGGER[^\r]*/g)).toEqual(['TRIGGER;RELATED=START:-PT162H30M', 'TRIGGER;RELATED=START:-PT18H30M']); // 16.00 uur, een week en een dag ervoor
    expect(ics).toContain('Wat viel je het meest tegen in het eerste jaar?');
    expect(ics).toContain('wordt niet bijgewerkt');
  });

  test('de dag zelf: bovenaan je lijst, met je vragen; daarna Ik ben geweest, scores en een sleutel', async ({ page }) => {
    await zet(page, { kiezen: { ...LEEG.kiezen, vragen: ['gevoel'], dagen: [{ id: 'd1', soort: 'meeloop', naam: 'Social Work, Rotterdam', datum: '2027-01-30', tijd: '', geweest: false }] } });
    await page.clock.setFixedTime(new Date('2027-01-30T08:00:00+01:00'));
    await page.goto(APP());
    await expect(page.locator('.strook.vandaag')).toContainText('Meeloopdag: Social Work, Rotterdam');
    await page.click('.strook');
    await expect(page.locator('.dag.vandaag .dag-vragen')).toContainText('Voel ik me hier op mijn plek?');
    await page.click('text=Ik ben geweest');
    await expect(page.locator('.vel h2')).toHaveText('Social Work, Rotterdam');
    for (const r of await page.locator('.score').all()) await r.locator('[data-w="4"]').click();
    await expect(page.locator('.vel')).toContainText('Alles ingevuld');
    await page.click('#kz-scores');
    await expect(page.locator('.naast td .vh').first()).toHaveText('4 van 5');
    await page.goto(APP() + 'ik/');
    await expect(page.locator('.sleutels').first()).toContainText('Gaan kijken');
    await expect(page.locator('.wie')).toContainText('bent bij 1 school gaan kijken');
  });

  test('@cross drie naast elkaar: eigen scores, hoogstens twee sterren, geen eindcijfer; de munt vraagt naar je gevoel', async ({ page }) => {
    await zet(page); await page.goto(APP() + 'kiezen/');
    for (const o of DRIE) {
      await page.locator('.plek').first().click(); await page.fill('#kz-optie', o.naam); if (o.waar) await page.fill('#kz-waar', o.waar);
      await page.click('.vel button[type=submit]');
      await expect(page.locator('.vel h2')).toHaveText(o.naam);
      for (const [c, n] of Object.entries(o.scores)) await page.click(`.score[data-c=${c}] [data-w="${n}"]`);
      await page.click('#kz-scores');
    }
    await expect(page.locator('#toast')).toContainText('Nieuwe sleutel: eerlijk vergeleken');
    await expect(page.locator('.plek')).toHaveCount(0);
    await expect(page.locator('.opvalt')).toContainText('hoogstens twee sterren');
    await page.click('.ster[data-c=reis]');
    await expect(page.locator('.opvalt')).toHaveText('Op reistijd geef je Social Work de meeste punten.');
    await page.click('.ster[data-c=vakken]'); await page.click('.ster[data-c=sfeer]');
    await expect(page.locator('#toast')).toContainText('hoogstens twee');
    await expect(page.locator('.ster[aria-pressed=true]')).toHaveCount(2);
    expect((await lees(page)).kiezen.opties).toEqual(DRIE);
    await page.click('#kz-munt'); await page.click('.stapel .kies >> nth=0'); await page.click('#kz-gooi');
    await expect(page.locator('.vel')).toContainText(/Het is (Verpleegkunde|Social Work)\. Wat voel je nu als eerste\?/);
    await page.click('.vel [data-w=niks]');
    await expect(page.locator('.munt-zin')).toContainText('Een meeloopdag bij allebei');
    await page.keyboard.press('Escape');
    await expect(page.locator('.vel')).toHaveCount(0);
    await expect(page.locator('#kz-munt')).toBeFocused();
  });
});

test.describe('Ik', () => {
  test('@cross profiel, sleutels voor wat je echt deed, wat eraan komt, geld, en het mapje met alleen ja of nee', async ({ page }) => {
    await page.goto(APP() + 'ik/');
    await expect(page.locator('#bos-kop')).toHaveText('Je sleutelbos is nog leeg');
    await zet(page, { taken: { digid: { klaar: '2026-12-20' }, zorgtoeslag: { klaar: '2026-12-22' } } }, { ...HAVO, bijbaan: 'ja' });
    await page.goto(APP() + 'ik/');
    await expect(page.locator('.wie')).toHaveText('Je bent 17, je zit op havo 5 en je wilt naar het hbo. Je hebt een bijbaan.');
    await expect(page.locator('#bos-kop')).toHaveText('2 sleutels aan je bos');
    await expect(page.locator('.bos .label')).toHaveText('17');
    await expect(page.locator('.sleutels').first()).toContainText('Afgevinkt op 20 december 2026');
    await expect(page.locator('.komt li').first()).toContainText('Je wordt 18');
    await expect(page.locator('.komt')).toContainText('1 mei 2027');
    await expect(page.locator('.geldlijst li.klaar')).toContainText('Aangevraagd');
    const vakken = page.locator('.papieren input'), n = await vakken.count();
    expect(await page.locator('#mapje input:not([type=checkbox]), #mapje textarea').count()).toBe(0);
    for (let i = 0; i < n; i++) await page.locator('.papieren input').nth(i).check();
    await expect(page.locator('#mapje-tel')).toContainText('Alles zit erin');
    await expect(page.locator('#toast')).toContainText('Nieuwe sleutel: papieren op orde');
    expect(Object.values((await lees(page)).map).every(v => v === true)).toBe(true);
    await expect(page.locator('#ik-stand')).toContainText(`${n} vinkjes in je mapje`);
  });

  test('kopie: nieuwe onderdelen gaan mee, een oude kopie werkt nog, een nummer in een naam wordt geweigerd', async ({ page }) => {
    await zet(page, { kiezen: { ...LEEG.kiezen, opties: DRIE }, map: { id: true } });
    await page.goto(APP() + 'ik/');
    const kopie = JSON.parse(await haal(page, () => page.click('#ik-export')));
    expect(kopie.gegevens.kiezen.opties).toEqual(DRIE);
    const zetIn = async (naam, g) => { const f = path.join(UIT, naam); fs.writeFileSync(f, JSON.stringify({ app: 'rond18', gegevens: g })); await page.setInputFiles('#ik-import', f); };
    const { kiezen, map, weg, ...oud } = kopie.gegevens; delete oud.instellingen.later;
    await zetIn('oud.json', oud);
    await expect(page.locator('#ik-status')).toContainText('staat terug');
    expect((await lees(page)).kiezen).toEqual(LEEG.kiezen);
    for (const fout of [{ kiezen: { ...LEEG.kiezen, opties: [{ ...DRIE[0], naam: 'Bel 0612345678' }] } }, { map: { id: '123456789' } }, { kiezen: { ...LEEG.kiezen, opties: [{ ...DRIE[0], scores: { vakken: 9 } }] } }]) {
      await zetIn('fout.json', { ...kopie.gegevens, ...fout });
      await expect(page.locator('#ik-status')).toContainText('geen geldige kopie');
    }
    await page.goto(APP()); // gegevens uit de vorige versie van de app blijven werken
    await page.evaluate(d => localStorage.setItem('rond18-v1', JSON.stringify(d)), { versie: 1, profiel: HAVO, taken: { digid: { klaar: '2026-12-20' } }, brieven: [], instellingen: { laatsteExport: '' } });
    await page.reload();
    await expect(page.locator('.voortgang .groot')).toContainText('1 van');
  });
});

test.describe('toegankelijk en rustig', () => {
  test.describe('axe', () => {
    test.use({ bypassCSP: true }); // alleen om axe in te voegen
    for (const schema of ['light', 'dark']) test(`0 schendingen op de nieuwe schermen, ook in de vellen (${schema})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema, reducedMotion: 'reduce' });
      const r = {};
      await page.goto(APP()); r.een = await axe(page);
      await page.click('.maanden [data-w="02"]'); await page.click('.jaren [data-w="2009"]'); r.twee = await axe(page);
      await page.click('[aria-label="Wat doe je nu?"] [data-w=havo]'); await page.click('.klassen [data-w="5"]'); await page.click('.al [data-w=digid]'); r.drie = await axe(page);
      await page.click('#bg-bewaar'); await expect(page.locator('#toast.aan')).toBeVisible(); r.lijst = await axe(page);
      await page.click('.stelling .bel >> nth=0'); r.stelling = await axe(page);
      await zet(page, { taken: { digid: { klaar: '2026-12-20' } }, map: { id: true }, kiezen: { opties: DRIE, telt: ['reis'], vragen: ['uren'], dagen: [
        { id: 'd1', soort: 'open', naam: 'Verpleegkunde', datum: '2026-12-23', tijd: '10:00', geweest: false }, { id: 'd2', soort: 'proef', naam: 'Fysiotherapie', datum: '2026-12-01', tijd: '', geweest: true }, { id: 'd3', soort: 'open', naam: 'Social Work', datum: '2027-02-01', tijd: '', geweest: false }] } });
      await page.goto(APP() + 'kiezen/'); r.kiezen = await axe(page);
      await page.click('#kz-nieuw'); r.dagvel = await axe(page); await page.keyboard.press('Escape');
      await page.click('[aria-label="Scores van Verpleegkunde"]'); r.scorevel = await axe(page); await page.keyboard.press('Escape');
      await page.click('#kz-munt'); await page.click('.stapel .kies >> nth=0'); await page.click('#kz-gooi'); await page.click('.vel [data-w=blij]'); r.munt = await axe(page);
      await page.goto(APP() + 'ik/'); for (const s of await page.locator('main details summary').all()) await s.click(); r.ik = await axe(page);
      expect(r).toEqual(Object.fromEntries(Object.keys(r).map(k => [k, []])));
    });
  });

  test('minder beweging: geen animatie, niets scheurt', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await zet(page, { instellingen: { laatsteExport: '', later: [], dag: '2026-12-20' }, taken: { digid: { klaar: '2026-12-20' } } });
    for (const p of ['', 'ik/', 'kiezen/']) {
      await page.goto(APP() + p);
      await expect(page.locator('.blad-weg')).toHaveCount(0);
      expect(await page.evaluate(() => document.getAnimations().length), p).toBe(0);
    }
  });

  for (const w of [320, 360]) test(`${w} px: niets schuift opzij, knoppen groot genoeg, de menubalk dekt de focus niet af`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 640 });
    const vol = { taken: { digid: { klaar: '2026-12-20' } }, kiezen: { opties: DRIE.map((o, i) => i ? o : { ...o, naam: 'Internationale Bedrijfskunde en Verpleegkunde' }), telt: ['reis'], vragen: ['uren'], dagen: [{ id: 'd1', soort: 'open', naam: 'Ziekenhuisverpleegkundigenopleiding Rotterdam', datum: '2026-12-23', tijd: '10:00', geweest: false }] } };
    await zet(page, vol);
    const fout = [];
    const meet = async naam => {
      const m = await page.evaluate(() => ({ breed: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        klein: [...document.querySelectorAll('button, .tabs a, .bel, .knop, label.vinkrond, label.chip')].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 40)).map(e => e.className + ' ' + e.textContent.slice(0, 20)) }));
      if (m.breed > 0 || m.klein.length) fout.push([naam, m]);
    };
    for (const p of ['', 'kiezen/', 'ik/', 'start/']) { await page.goto(APP() + p); await meet(p); }
    await page.goto(APP() + 'kiezen/'); await page.click('#kz-nieuw'); await meet('dagvel'); await page.keyboard.press('Escape');
    await page.click('[aria-label="Scores van Social Work"]'); await meet('scorevel'); await page.keyboard.press('Escape');
    // tab door Ik: wat de focus heeft, ligt niet onder de vaste menubalk
    await page.goto(APP() + 'ik/');
    await page.locator('#mapje input').first().focus();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const onder = await page.evaluate(() => { const a = document.activeElement.getBoundingClientRect(), t = document.querySelector('.tabs').getBoundingClientRect(); return document.activeElement.closest('.tabs') ? false : a.top >= t.top; });
      if (onder) fout.push(['focus onder de menubalk', i]);
    }
    await page.goto(APP()); await page.evaluate(() => localStorage.clear()); await page.reload(); await meet('stap 1');
    await page.click('.maanden [data-w="02"]'); await page.click('.jaren [data-w="2009"]'); await meet('stap 2');
    await page.click('[aria-label="Wat doe je nu?"] [data-w=vwo]'); await page.click('.klassen [data-w="6"]'); await meet('stap 3');
    expect(fout).toEqual([]);
  });

  test('offline: na één bezoek werken alle schermen zonder internet', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium');
    const basis = APP().replace('127.0.0.1', 'localhost'); // de service worker draait alleen op https of localhost
    await page.goto(basis);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(r => setTimeout(r, 500))));
    await page.reload();
    await context.setOffline(true);
    for (const [p, kop] of [['kiezen/', 'Kiezen wat je hierna doet'], ['ik/', 'Ik'], ['taak/zorgtoeslag/', 'Zorgtoeslag aanvragen'], ['', 'Wanneer word jij 18?']]) {
      await page.goto(basis + p); await expect(page.locator('h1').first()).toHaveText(kop);
    }
    await context.setOffline(false);
  });
});

test.describe('losse testversie in één bestand', () => {
  let bestand;
  test.beforeAll(() => {
    bestand = path.join(UIT, 'los-' + process.pid, 'rond-je-18e.html');
    execFileSync('python3', ['../../tools/app_build.py', '--uit', path.join(path.dirname(bestand), 'map'), '--feitentabel', path.join(UIT, 'f.md'), '--vandaag', '2026-12-23', '--los', bestand], { stdio: 'pipe' });
  });
  async function rondje(page, f) {
    await f.locator('.maanden [data-w="02"]').click(); await f.locator('.jaren [data-w="2009"]').click();
    await f.locator('[aria-label="Wat doe je nu?"] [data-w=havo]').click(); await f.locator('.klassen [data-w="5"]').click(); await f.locator('#bg-bewaar').click();
    await expect(f.locator('.voortgang .groot')).toContainText('0 van');
    await f.locator('.tabs a', { hasText: 'Kiezen' }).click(); await expect(f.locator('h1')).toHaveText('Kiezen wat je hierna doet');
    await expect(f.locator('.groot-datum')).toContainText('Nog 129 dagen');
    await f.locator('.tabs a', { hasText: 'Ik' }).click(); await expect(f.locator('.wie')).toContainText('havo 5');
    await f.locator('.tabs a', { hasText: 'Mijn lijst' }).click(); await f.locator('#t-digid h3 a').click(); await expect(f.locator('h1')).toHaveText('DigiD aanvragen');
    await f.locator('#tk-klaar').check();
    await f.locator('a.terug').click(); await expect(f.locator('.voortgang .groot')).toContainText('1 van');
    await f.locator('.tabs a', { hasText: 'Brieven' }).click(); await f.locator('.tegels a').first().click(); await expect(f.locator('h1')).not.toHaveText('Je kreeg een brief. Wat nu?');
    await f.locator('.tegels a').first().click(); await expect(f.locator('#ag-open')).toBeVisible(); // afzender, dan de brief
    await f.locator('.nood-link').click(); await expect(f.locator('a[href="tel:113"]').first()).toBeVisible();
    await f.locator('.tabs a', { hasText: 'Mijn lijst' }).click(); await f.locator('.telkop a').click(); await expect(f.locator('#geld')).toBeInViewport();
  }
  // Eigen context: de gedeelde fixture houdt elk adres buiten de testserver tegen, ook file://. Hier controleren we dat zelf.
  async function eigen(browser) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', acceptDownloads: true });
    const page = await ctx.newPage(), fout = [];
    await page.clock.setFixedTime(NU);
    page.on('request', r => { if (!/^(file|data|blob|about):/.test(r.url())) fout.push('verzoek ' + r.url()); });
    page.on('pageerror', e => fout.push('fout ' + e.message));
    page.on('console', m => { if (m.type() === 'error') fout.push('console ' + m.text()); });
    return { ctx, page, fout };
  }
  test('@cross opent met een dubbelklik (file://), onthoudt je lijst en doet geen verzoeken', async ({ browser }) => {
    const { ctx, page, fout } = await eigen(browser);
    await page.goto(pathToFileURL(bestand).href);
    await rondje(page, page);
    await page.goBack(); await expect(page.locator('h1').first()).not.toHaveText('Ik');
    await page.goto(pathToFileURL(bestand).href);
    await expect(page.locator('.voortgang .groot')).toContainText('1 van');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ag-alles')]);
    expect(fs.readFileSync(await dl.path(), 'utf8')).toMatch(/^BEGIN:VCALENDAR/);
    expect(fout).toEqual([]);
    await ctx.close();
  });
  test('@cross ook in een afgeschermd frame zonder opslag: hij onthoudt het tot je hem sluit', async ({ browser }) => {
    const { ctx, page, fout } = await eigen(browser);
    await page.setContent('<iframe id="f" sandbox="allow-scripts allow-popups" style="width:380px;height:800px"></iframe>');
    await page.evaluate(h => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(bestand, 'utf8'));
    const f = page.frameLocator('#f');
    await rondje(page, f);
    await f.locator('.tabs a', { hasText: 'Mijn lijst' }).click();
    await expect(f.locator('#mijn')).toContainText('Alleen nu');
    expect(fout).toEqual([]);
    await ctx.close();
  });
});
