// Auf eigenen Beinen, German demo (11 Dec 2026): topic-engine lesson for Berufskollegs in North Rhine-Westphalia (Fachklassen des dualen
// Systems, Wirtschafts- und Betriebslehre AS 2, 4 and 6): Ausbildungsvertrag, first payslip and Krankenkasse, Ratenkauf and Schufa
// Datenkopie with help from the Schuldnerberatung, online purchase and phone contract. Hidden demo: unlisted and noindex until a German
// teacher has read it and Olivier decides on Impressum and licence. Its own template (tools/lesfabriek/de_tpl.py) has a German interface
// and sends nothing: no answers, no feedback. Rules only from gesetze-im-internet.de, federal bodies, BIBB, the GKV-Spitzenverband and the
// Verbraucherzentralen; every person, company, contract, chat, e-mail, payslip and the data copy are fictional and labelled "(erfunden)".
import { test, expect, SITE, playLesson, lessonData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SLUG = 'de-auf-eigenen-beinen';
const OFFICIAL = /^https:\/\/(www\.gesetze-im-internet\.de|www\.bmas\.de|www\.bibb\.de|www\.bundesgesundheitsministerium\.de|www\.gkv-spitzenverband\.de|www\.verbraucherzentrale\.de|www\.verbraucherzentrale\.nrw|www\.bundeswahlleiterin\.de)\//;

// The teacher screen of this page has no Ja/Nee choice (nothing is sent): start straight away.
async function teacherStartDe(page) {
  await page.goto(SITE() + SLUG + '/#docent');
  await expect(page.locator('[data-act="t-share"]')).toHaveCount(0);
  await expect(page.locator('#tshare')).toContainText('Diese Lektion sendet nichts');
  await page.locator('[data-act="t-start"]').click();
  const code = (await page.locator('#tcode').textContent()).trim();
  const link = 'http://' + (await page.locator('#tlink').evaluate(el => [...el.childNodes].filter(n => !(n.classList && n.classList.contains('sr'))).map(n => n.textContent).join(''))).replace(/\s/g, '');
  return { code, link };
}

test('de-auf-eigenen-beinen: noindex, not listed anywhere, German page, official sources only, fictional parts labelled', async ({ page }) => {
  const html = fs.readFileSync(REPO + '/' + SLUG + '/index.html', 'utf8');
  expect(html).toContain('<meta name="robots" content="noindex">');
  expect(html).toContain('<html lang="de">');
  for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html']) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/de-auf-eigenen-beinen/);
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('#e18-ra-toggle')).toHaveText('Lesehilfe');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('de');
  for (const s of ['So geht es', 'Das Schloss mit 4 Ziffern', 'Spielt in eurer Gruppe an einem Bildschirm.', 'Diese Lektion sendet nichts']) await expect(page.locator('#app')).toContainText(s);
  const L = await lessonData(page);
  expect(L.title).toBe('Auf eigenen Beinen');
  expect(L.lang).toBe('de');
  expect(L.teacher.level).toBe('Berufskolleg NRW, Fachklassen des dualen Systems');
  const urls = Object.values(L.sources).map(s => s.url);
  expect(urls.length).toBeGreaterThan(20);
  for (const u of urls) expect(u, u).toMatch(OFFICIAL);
  for (const s of Object.values(L.sources)) expect(['2026-12-11', '2026-12-19']).toContain(s.checked); // 19 Dec 2026: independent fact check (docs/expansie/de-faktencheck.md)
  for (const k of ['bbig20', 'bbig22', 'mindVerg2027', 'burlg3', 'bmasSv', 'sgb5_175', 'vzAuskunft', 'vzSchufa', 'vzWiderruf', 'bgb355', 'tkg56', 'vzNrwKoeln']) expect(L.sources[k].checked, k).toBe('2026-12-19');
  const txt = JSON.stringify(L);
  // verified rules and amounts (read on 11 Dec 2026)
  for (const s of ['mindestens 1 Monat und höchstens 4 Monate', 'jederzeit kündigen, ohne Frist', 'E-Mail oder Chat reichen nicht', '764 €', '902 €', '1.031 €', '1.070 €',
    'BGBl. 2026 I Nr. 287', 'mindestens 24 Werktage', 'je zur Hälfte', 'Die Unfallversicherung zahlt der Betrieb allein', 'spätestens 2 Wochen nach dem Start',
    'Die Familienversicherung endet dann', 'Sie ist kostenlos. Du brauchst keinen Grund', 'muss die Schufa den Eintrag sperren', 'Bei der Verbraucherzentrale NRW ist sie kostenlos',
    'Du hast dafür 14 Tage Zeit', 'Dieser Tag zählt nicht mit', 'kein gesetzliches Widerrufsrecht', 'höchstens 24 Monate', '2,9 %']) expect(txt, s).toContain(s);
  // German, no Dutch or Flemish terms, no dashes
  for (const bad of ['DigiD', 'DUO', 'zorgverzekering', 'leerling', 'docent', 'havo', 'mbo', 'Groeipakket', '\u2014', '\u2013']) expect(txt, bad).not.toContain(bad);
  // fictional documents carry "(erfunden)" or "Erfunden"
  for (const [ri, d, k] of [[0, 'vertrag', 'parties'], [0, 'chat', 'name'], [1, 'abrechnung', 'from'], [1, 'chat', 'name'], [2, 'angebot', 'site'], [2, 'datenkopie', 'from'], [3, 'versand', 'from'], [3, 'mobil', 'parties']])
    expect(L.rooms[ri].docs[d][k], d).toMatch(/\(erfunden|erfundenes Beispiel/);
  // design review: no multi items, no Ja/Nein options, no "immer" or "nie" in options
  const qs = L.rooms.flatMap(R => R.questions);
  expect(qs.filter(q => q.type === 'multi')).toHaveLength(0);
  expect(qs.filter(q => q.type === 'number').length).toBeGreaterThanOrEqual(1);
  for (const o of qs.flatMap(q => q.options || []).concat(L.check.A.flatMap(q => q.options), L.check.B.flatMap(q => q.options))) expect(o[1]).not.toMatch(/^(Ja|Nein)\b|\b(immer|nie)\b/);
});

test('de-auf-eigenen-beinen: a group plays every room right, lock 4201, nothing is sent', async ({ page, context, mock }) => {
  const t = await teacherStartDe(page);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  expect(L.slug).toBe(SLUG);
  expect(L.rooms.map(R => R.digit).join('')).toBe('4201');
  const seen = await playLesson(p, L, { feedback: true });
  expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
  await expect(p.locator('#app')).toContainText('Das Schloss ist offen!');
  await p.waitForTimeout(500);
  expect(mock.requests.length, 'requests to Google').toBe(0);
  expect(await p.evaluate(() => localStorage.getItem('e18q'))).toBeNull();
});

test('de-auf-eigenen-beinen: wrong first with hints in every room, one wrong code, then the lock opens', async ({ page, context, mock }) => {
  const t = await teacherStartDe(page);
  const p = await context.newPage();
  await p.goto(t.link);
  const L = await lessonData(p);
  const seen = await playLesson(p, L, { wrongFirst: true, hints: true, lockWrong: 1 });
  expect(seen.filter(v => v === 'intro')).toHaveLength(4);
  expect(seen.filter(v => v === 'lock').length).toBeGreaterThanOrEqual(2);
  await expect(p.locator('#app')).toContainText('Das Schloss ist offen!');
  expect(mock.requests.length, 'requests to Google').toBe(0);
});

test('de-auf-eigenen-beinen: teacher screen in German with the answer key, the stop at minute 28 and German dates', async ({ page }) => {
  await teacherStartDe(page);
  const app = page.locator('#app');
  for (const s of ['Stundenverlauf', 'Lektion starten', 'Klassencode', 'Besprechung je Raum', '11. Dezember 2026']) await expect(app).toContainText(s);
  await expect(page.locator('meta[name="e18-stop"]')).toHaveAttribute('content', '28');
});

test('de-auf-eigenen-beinen: Lehrkräfteblatt (pdf) in German with code, date and placeholders; Impressum and Datenschutz are drafts (19 Dec 2026)', async ({ page }) => {
  const t = execFileSync('pdftotext', ['-q', REPO + '/' + SLUG + '/lehrkraefteblatt.pdf', '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const s of ['lehrkräfteblatt', 'auf eigenen beinen', '4201', 'stundenverlauf', 'lösungen', '[projekt-e-mail]', '[name stiftung]', 'lektions-build de-auf-eigenen-beinen-']) expect(t.toLowerCase(), s).toContain(s);
  expect(t).not.toMatch(/@gmail\.com|docent|leerling|\bkamer\b/i);
  for (const f of ['impressum.html', 'datenschutz.html']) {
    const h = fs.readFileSync(REPO + '/' + SLUG + '/' + f, 'utf8');
    expect(h, f).toContain('<meta name="robots" content="noindex">');
    expect(h, f).toContain('Entwurf, nicht freigegeben');
    expect(h, f).toContain('[Name Stiftung]');
    expect(h, f).not.toMatch(/@gmail\.com|Anmerkungen für Olivier/);
  }
  expect(fs.readFileSync(REPO + '/' + SLUG + '/impressum.html', 'utf8')).toContain('§ 5 DDG');
  // the lesson's privacy link goes to the draft Datenschutzerklärung of this demo
  await page.goto(SITE() + SLUG + '/');
  await expect(page.locator('a[href="datenschutz.html"]').first()).toBeVisible();
});
