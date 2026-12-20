// Added 7 Dec 2026 (audit stand 7 Dec, Didactiek 2, 6 and 19; stacked on PR #93):
// 2. Every Dutch topic lesson has the cutting rule of Route 18 and Verzekerd in its "Klassikale start" row, with its own minute.
// 6. Lenen en rood staan: the options of check question C1 (form A) and B1 (form B) give the amount only, not the rule ("een twaalfde deel").
// 19. Je eerste maand (and the vmbo and A2 versions): after the lock the message no longer says the end check has the same questions.
import { test, expect, SITE, playOldEngine } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const LD = path.join(REPO, 'tools', 'lesfabriek', 'src', 'lesdata');
const lesdata = k => JSON.parse(fs.readFileSync(path.join(LD, k + '.json'), 'utf8'));
const pdfText = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).replace(/\s+/g, ' ');
const pageLesson = p => { const s = fs.readFileSync(path.join(REPO, p, 'index.html'), 'utf8'); return JSON.parse(s.match(/window\.E18_LESSON=(\{.*?\});\s/)[1]); };

test('Didactiek 2: every Dutch topic lesson says when to skip the klassikale start, with its own minute', () => {
  const keys = fs.readdirSync(LD).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(k => !k.startsWith('en__'));
  let n = 0;
  for (const k of keys) {
    const plan = (lesdata(k).teacher || {}).plan || [];
    const ks = plan.find(p => p.title === 'Klassikale start'), sc = plan.find(p => p.title === 'Startcheck');
    if (!ks) continue;
    // the minute is the start of this lesson's start check (minute 4, 5 or 7 after logging in)
    expect(ks.text, k).toContain(`Loopt het inloggen op minuut ${sc.from} nog? Sla deze`);
    expect(ks.text.match(/Loopt het inloggen/g), k).toHaveLength(1);
    n++;
  }
  expect(n).toBeGreaterThanOrEqual(31);
  // the pilot lessons keep their own words; the built pages carry the rule too
  for (const p of ['route-18', 'verzekerd', 'bankzaken', 'g/rotterdam/op-kamers', 'werkproef-1']) {
    const ks = pageLesson(p).teacher.plan.find(x => x.title === 'Klassikale start');
    expect(ks.text, p).toMatch(/Loopt het inloggen op minuut \d nog\? Sla deze (klassikale start dan )?over\.$/);
  }
  // checklist dag 1 picks the rule up (checklist.py keys 'Loopt het inloggen' and 'Sla deze')
  for (const s of ['bankzaken', 'kopen-onder-druk', 'studieschuld', 'je-eerste-stem']) {
    expect(pdfText(path.join(REPO, 'docenten', `checklist-dag-1-${s}.pdf`)), s).toContain('Loopt het inloggen op minuut');
  }
});

test('Didactiek 6: Lenen en rood staan C1 and B1 options give the amount only; question, answer and control question unchanged', () => {
  const L = pageLesson('lenen-en-rood-staan');
  const C1 = L.check.A.find(q => q.id === 'C1'), B1 = L.check.B.find(q => q.id === 'B1');
  expect(C1.prompt).toBe('Je staat een hele maand € 600 rood. De rente is 8% per jaar. Hoeveel rente betaal je die maand?');
  expect(B1.prompt).toBe('Je staat een hele maand € 1.200 rood. De rente is 8% per jaar. Hoeveel rente betaal je die maand?');
  expect(C1.options).toEqual([['a', '€ 48'], ['b', '€ 4'], ['c', '€ 0'], ['d', '€ 24']]);
  expect(B1.options).toEqual([['a', '€ 0'], ['b', '€ 96'], ['c', '€ 8'], ['d', '€ 48']]);
  expect(C1.correct).toBe('b');
  expect(B1.correct).toBe('c');
  for (const q of [C1, B1]) for (const [, t] of q.options) expect(t, q.id).toMatch(/^€ \d+$/);
  expect(L.check.A.find(q => q.control).id).toBe('XA');
  expect(L.check.B.find(q => q.control).id).toBe('XB');
  expect(JSON.stringify(L)).not.toContain('twaalfde deel');
  // the rule itself is still taught in the room
  expect(JSON.stringify(L)).toContain('Rente per maand: reken de rente per jaar uit en deel die door 12.');
  for (const f of ['lenen-en-rood-staan/docent.pdf', 'pilotpakket/lenen-en-rood-staan.pdf']) expect(pdfText(path.join(REPO, f)), f).not.toContain('twaalfde deel');
});

test('Didactiek 19: Je eerste maand (also vmbo and A2) does not say the end check has the same questions', () => {
  // je-eerste-maand-vmbo v1.2 (concept-afwijking 9, 20 Dec 2026) runs on the zaken engine; the older engine stays on je-eerste-maand-vmbo-v11/
  for (const s of ['eerste-maand', 'je-eerste-maand-vmbo-v11', 'je-eerste-maand-a2']) {
    const src = fs.readFileSync(path.join(REPO, s, 'index.html'), 'utf8');
    expect(src, s).not.toContain('Nog de eindcheck: dezelfde vragen als bij de start.');
    expect(src, s).toContain('flash={kind:"ok",title:"Het slot is open!",text:"De klok staat stil. Nog de eindcheck: nieuwe vragen over dezelfde regels."}');
  }
  expect(fs.readFileSync(path.join(REPO, 'je-eerste-maand-vmbo', 'index.html'), 'utf8')).not.toMatch(/dezelfde vragen als bij de start/);
  // the English help of the A2 version follows the new Dutch line
  const a2 = fs.readFileSync(path.join(REPO, 'je-eerste-maand-a2', 'index.html'), 'utf8');
  expect(a2).toContain('"Het slot is open!. De klok staat stil. Nog de eindcheck: nieuwe vragen over dezelfde regels.", "The lock is open! The clock has stopped. Now the end check: new questions about the same rules."');
  expect(a2).not.toContain('the same questions as at the start');
});

test('Didactiek 19: after the lock opens, Je eerste maand announces new questions about the same rules for the end check', async ({ page, context }) => {
  await context.addInitScript(() => { window.E18_TEST_NO_READ_GATE = true; });
  await page.goto(SITE() + 'eerste-maand/');
  await page.click('[data-action="start:ESC-MAAND:basis"]');
  await playOldEngine(page, { stopAt: /^esc-chk:eind:/ });
  await expect(page.locator('main')).toContainText('Het slot is open!');
  // the message is spoken through the live region (announce): title and text of the flash
  await expect(page.locator('#live')).toHaveText('Het slot is open!. De klok staat stil. Nog de eindcheck: nieuwe vragen over dezelfde regels.');
  await expect(page.locator('body')).not.toContainText('dezelfde vragen als bij de start');
});
