// Added 7 Dec 2026 (audit stand 7 Dec, "Nieuw gevonden bij deze controle"; lesfabriek before the pilots of 14, 16 and 18 Dec):
// 1. Engines and backend v2.9+ fit: a class count the backend sends as null (under 3 pairs) shows as "minder dan 3", never as 0, on the
//    teacher screen and in the Lesverslag; the older backend (numbers) still works. One send is at most MAX_EVENTS events.
// 2. The letter for pupils and parents in all 21 pilot packs: "zonder namen en zonder antwoorden per tweetal" and, for the topic engine,
//    the new fields of privacy.html#bewaart.
// 3. teacher.plan: link without class code in Magister before the lesson, Start only in the classroom (checklist dag 1, PR #82).
// 4. The "Na twee foute antwoorden" text says what the engine does (E18-GATE: 8 seconds before the right answer can be shown).
import { test, expect, teacherStart, lessonData, SITE } from '../lib/fixtures.mjs';
import { seedClass } from '../lib/backend-mock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const LF = path.join(REPO, 'tools', 'lesfabriek', 'src');
const TPL = fs.readdirSync(path.join(LF, 'engine')).filter(f => f.endsWith('.tpl')).map(f => path.join(LF, 'engine', f));
const PAGES = Object.keys(JSON.parse(fs.readFileSync(path.join(LF, 'pages.json'), 'utf8'))).filter(k => !k.startsWith('_')).map(p => path.join(REPO, p, 'index.html'));
const OLD_ENGINE = ['eerste-maand', 'je-eerste-maand-vmbo-v11', 'je-eerste-maand-a2'].map(s => path.join(REPO, s, 'index.html')); // vmbo: older engine on the reserve address since v1.2 (afwijking 9)
const LESDATA = fs.readdirSync(path.join(LF, 'lesdata')).filter(f => f.endsWith('.json')).map(f => path.join(LF, 'lesdata', f));
const pdfText = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).replace(/\s+/g, ' ');
const rel = f => path.relative(REPO, f);

// ---------- 1. class counts ----------
test('no engine source turns a class count of null into 0, and one send fits MAX_EVENTS of backend/Code.gs', () => {
  const gs = fs.readFileSync(path.join(REPO, 'backend', 'Code.gs'), 'utf8');
  const maxEvents = Number(gs.match(/const MAX_EVENTS = (\d+);/)[1]);
  expect(maxEvents).toBeGreaterThan(0);
  const COUNT0 = /\b(started|finished|ended|opened|reached|hints)\s*==\s*null\s*\?\s*0\b|\.n\s*==\s*null\s*\?\s*0\b/;
  const files = [...TPL, ...PAGES, ...OLD_ENGINE];
  expect(files.length).toBeGreaterThan(45);
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8');
    expect(s, rel(f)).not.toMatch(COUNT0);
    const b = s.match(/\bMAX_BATCH = (\d+)/) || s.match(/\bBATCH = (\d+)/);
    expect(b, rel(f) + ' batch size').toBeTruthy();
    expect(Number(b[1]), rel(f) + ' batch size').toBeLessThanOrEqual(maxEvents);
    expect(s, rel(f)).toMatch(/minder dan 3|Minder dan 3/);
  }
});

// The summary of a seeded class (Code.gs as the mock), with counts set to null as backend v2.9+ sends them under 3 pairs.
function nullCounts(mock, L) {
  const R2 = L.rooms[2], Q = R2.questions.find(q => q.type !== 'number' && q.type !== 'multi' && Array.isArray(q.options));
  const wrong = Q && Q.options.find(o => o[0] !== Q.correct)[0];
  return params => {
    const j = mock.backend.get(params), S = typeof j === 'string' ? JSON.parse(j) : j;
    return Object.assign({}, S, { ended: null, lock: { reached: null, opened: null }, rooms: S.rooms.map((R, i) =>
      i === 0 ? Object.assign({}, R, { started: null, finished: null }) :
      i === 1 ? Object.assign({}, R, { started: 4, finished: null }) :
      i === 2 && Q ? Object.assign({}, R, { started: 4, finished: 3, hardest: Q.id, questions: [{ q: Q.id, n: 4, firstRight: 25, wrong: { choice: wrong, n: null }, hints: null, medianSec: 60 }] }) : R) });
  };
}

for (const slug of ['route-18', 'zorgpremie-achterstand', 'en/verzekerd']) {
  test(`class results: counts under 3 (null from backend v2.9+) show as "minder dan 3", never 0 (${slug})`, async ({ page, mock }) => {
    const en = slug.startsWith('en/');
    const t = await teacherStart(page, slug, { share: 'ja' });
    const L = await lessonData(page);
    seedClass(mock.backend, L, { code: t.code, pairs: 4 });
    mock.getOverride = nullCounts(mock, L);
    await page.locator('#tstop').click();
    const rooms = page.locator('#tres-body .t-room');
    await expect(rooms).toHaveCount(L.rooms.length, { timeout: 15000 });
    await expect(rooms.nth(0)).toContainText(en ? 'Fewer than 3 pairs started this room.' : 'Minder dan 3 tweetallen begonnen aan deze ' + (L.prologue ? 'zaak.' : 'kamer.')); // Route 18 v1.2: cases
    await expect(rooms.nth(1)).toContainText(en ? 'Fewer than 3 of 4 pairs finished.' : 'Minder dan 3 van 4 tweetallen klaar.');
    await expect(rooms.nth(2)).toContainText(en ? '3 of 4 pairs finished.' : '3 van 4 tweetallen klaar.');
    await expect(rooms.nth(2)).toContainText(en ? '(fewer than 3 pairs)' : '(minder dan 3 tweetallen)');
    const vs = page.locator('#vsout');
    await expect(vs).toContainText(en ? 'at the end: fewer than 3' : 'aan het eind: minder dan 3');
    await expect(vs).toContainText(en ? 'At the lock: fewer than 3 pairs.' : L.prologue ? 'Bij de kast: minder dan 3 tweetallen.' : 'Bij het slot: minder dan 3 tweetallen.'); // Route 18 v1.2: the cabinet
    await expect(vs).toContainText(en ? 'fewer than 3 pairs started' : 'minder dan 3 tweetallen begonnen');
    const txt = (await page.locator('#tres-body').textContent()) + (await vs.textContent());
    expect(txt).not.toMatch(/(^|\D)0 (van|of) \d|null|undefined|NaN/);
  });
}

test('class results: the older backend (numbers, also 0, 1 and 2) still shows its numbers (route-18)', async ({ page, mock }) => {
  const t = await teacherStart(page, 'route-18', { share: 'ja' });
  const L = await lessonData(page);
  seedClass(mock.backend, L, { code: t.code, pairs: 4 });
  mock.getOverride = params => {
    const j = mock.backend.get(params), S = typeof j === 'string' ? JSON.parse(j) : j;
    return Object.assign({}, S, { ended: 1, lock: { reached: 3, opened: 2 }, rooms: S.rooms.map((R, i) => i === 0 ? Object.assign({}, R, { started: 4, finished: 2 }) : i === 1 ? Object.assign({}, R, { started: 0, finished: 0 }) : R) });
  };
  await page.locator('#tstop').click();
  const rooms = page.locator('#tres-body .t-room');
  await expect(rooms).toHaveCount(L.rooms.length, { timeout: 15000 });
  await expect(rooms.nth(0)).toContainText('2 van 4 tweetallen klaar.');
  await expect(rooms.nth(1)).toContainText('Nog geen antwoorden.');
  const vs = page.locator('#vsout');
  await expect(vs).toContainText('aan het eind: 1.');
  await expect(vs).toContainText(L.prologue ? 'Kast open: 2 van 3 tweetallen bij de kast.' : 'Slot open: 2 van 3 tweetallen bij het slot.'); // Route 18 v1.2: the cabinet
  if (L.prologue) await expect(vs).toContainText('Zaak 1, ' + L.rooms[0].title + ': 2 van 4 tweetallen klaar.');
  expect(await vs.textContent()).not.toContain('minder dan 3');
});

test('class results on the older engine (Je eerste maand, vmbo, A2): null counts show as "minder dan 3", numbers stay numbers', async ({ page }) => {
  for (const slug of ['eerste-maand', 'je-eerste-maand-vmbo-v11', 'je-eerste-maand-a2']) { // vmbo v1.1 (older engine) on its reserve address since v1.2
    await page.goto(SITE() + slug + '/');
    const out = await page.evaluate(() => {
      const CR = window.E18.classres, rooms = window.E18.escaperun.ROOMS;
      const sum = (ended, lock, r0, r1) => ({ enough: true, updated: new Date().toISOString(), pairs: 4, ended, lock, check: {},
        rooms: rooms.map((R, i) => Object.assign({ room: R.id, questions: [] }, i === 0 ? r0 : i === 1 ? r1 : { started: 4, finished: 4 })) });
      const show = x => { const D = CR.clean(x, rooms); return CR.body(D, rooms).replace(/<[^>]+>/g, ' ') + ' | ' + CR.lines(D, rooms).join(' | '); };
      return {
        v29: show(sum(null, { reached: null, opened: null }, { started: null, finished: null }, { started: 4, finished: null })),
        old: show(sum(1, { reached: 3, opened: 2 }, { started: 4, finished: 2 }, { started: 0, finished: 0 }))
      };
    });
    for (const s of ['Minder dan 3 tweetallen begonnen aan deze kamer.', 'Minder dan 3 van 4 tweetallen klaar.', 'aan het eind: minder dan 3.',
      'Bij het slot: minder dan 3 tweetallen.', 'minder dan 3 tweetallen begonnen.']) expect(out.v29, slug + ': ' + s).toContain(s);
    expect(out.v29, slug).not.toMatch(/(^|\D)0 van \d|null|undefined|NaN/);
    for (const s of ['2 van 4 tweetallen klaar.', 'Nog geen antwoorden.', 'aan het eind: 1.', 'Slot open: 2 van 3 tweetallen bij het slot.']) expect(out.old, slug + ': ' + s).toContain(s);
    expect(out.old, slug).not.toContain('minder dan 3');
  }
});

// ---------- 2. the letter in the pilot packs ----------
test('pilot packs: the letter says "zonder namen en zonder antwoorden per tweetal" and names the new fields where the engine sends them', () => {
  const packs = fs.readdirSync(path.join(REPO, 'pilotpakket')).filter(f => f.endsWith('.pdf') && !f.endsWith('-spelleiderskaart.pdf') && !f.endsWith('-strookje.pdf')); // the game leader's card of Route 18 (18 Dec 2026) is no pack
  expect(packs).toHaveLength(21);
  const OLD_ENG = new Set(['eerste-maand.pdf']); // older engine: no chosen letter, right, clue or hard
  // the zaken engine of Route 18 v1.2, also Verzekerd v1.2 (concept-afwijking 8) and the vmbo and mbo lessons v1.2 (9 and 10): no room key, a cabinet
  const ZAKEN = new Set(['route-18.pdf', 'verzekerd.pdf', 'je-eerste-maand-vmbo.pdf', 'eerste-bijbaan-mbo.pdf']);
  const NEW = ['of het antwoord uiteindelijk goed was', 'hoe vaak jullie de kamersleutel probeerden (0 tot 2)',
    'Per checkvraag ook welke optie jullie kozen (een letter) en of het de extra vraag is die niet in de les zit', 'wat het lastigst was'];
  for (const f of packs) {
    const t = pdfText(path.join(REPO, 'pilotpakket', f));
    expect(t, f).toContain('Je docent ziet na de les alleen een samenvatting van de hele klas, zonder namen en zonder antwoorden per tweetal.');
    expect(t, f).not.toContain('nooit wat één tweetal antwoordde');
    expect(t, f).toContain('Alleen ik kan alle gegevens zien.'); // unchanged until Olivier decides (audit privacy 11)
    for (const s0 of NEW) {
      // Route 18 v1.2 (factcheck 18 Dec 2026, E1): no room key; per case only the seconds, at the cabinet whether it opened
      const s = ZAKEN.has(f) && s0.includes('kamersleutel') ? 'hoeveel seconden een puzzel en een zaak duurden, of de archiefkast openging' : s0;
      if (OLD_ENG.has(f)) expect(t, f + ' (older engine does not send it): ' + s).not.toContain(s);
      else expect(t, f + ': ' + s).toContain(s);
    }
    if (ZAKEN.has(f)) expect(t, f).not.toContain('kamersleutel');
  }
});

// ---------- 3 and 4. lesson data ----------
test('lesson data: plan puts only the link in Magister and starts in the classroom; the two-wrong-answers text matches E18-GATE', () => {
  const PLAN = 'Zet vooraf de link in Magister. Start de les pas in het lokaal.';
  let plans = 0, gates = 0;
  for (const f of LESDATA) {
    const T = JSON.parse(fs.readFileSync(f, 'utf8')).teacher || {}, s = JSON.stringify(T);
    expect(s, rel(f)).not.toContain('Zet de link en de klascode al op het bord');
    expect(s, rel(f)).not.toContain('doorklikken zonder te lezen');
    plans += (T.plan || []).filter(p => (p.text || '').startsWith(PLAN)).length;
    for (const x of [T.tip, ...(T.care || [])].filter(x => typeof x === 'string' && x.includes('Na twee foute antwoorden'))) {
      expect(x, rel(f)).toContain('gaan de antwoorden op slot');
      expect(x, rel(f)).toContain('pas na 8 seconden');
      gates++;
    }
  }
  expect(plans).toBeGreaterThanOrEqual(23);
  expect(gates).toBeGreaterThanOrEqual(25);
  // The text is only true while the engine does this: the gate of 8 s after the second wrong answer, in every template.
  for (const f of TPL) {
    const s = fs.readFileSync(f, 'utf8');
    expect(s, rel(f)).toContain(": 8000;\n  let gateT = 0;");
    expect(s, rel(f)).toContain("else { q.state = 'gate'; q.right = false;");
  }
  // and the checklist dag 1 still says the same
  expect(pdfText(path.join(REPO, 'docenten', 'checklist-dag-1-route-18.pdf'))).toContain('Start de les pas in het lokaal.');
});
