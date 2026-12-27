// Added 5 Dec 2026 (external audit 4 Dec: feiten-a #3, feiten-b #6, feiten-c #4, didactiek #20): one control date per lesson.
// The date on the pupil screen (E18_LESSON.checked), every "gecontroleerd op" in the lesson text, the footer of docent.pdf and
// lessons.json last_checked must be the same day.
import { test, expect, SITE, lessonData } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const MON = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const nl = iso => `${+iso.slice(8)} ${MON[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
const pdfText = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
const dates = s => [...String(s).matchAll(/[Gg]econtroleerd op (\d{1,2} [a-z]+ 20\d\d)/g)].map(m => m[1]);
const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8')).lessons;

test('one control date per lesson: screen, lesson text, docent.pdf and lessons.json', async ({ page }) => {
  let checkedLessons = 0;
  for (const l of J) {
    await page.goto(SITE() + l.slug + '/');
    const L = await lessonData(page);
    if (!L || !L.checked) {  // old engine (eerste-maand, vmbo): docent.pdf names the period, lessons.json its last day
      if (l.slug === 'eerste-maand') {
        expect(pdfText(REPO + '/eerste-maand/docent.pdf').replace(/\s+/g, ' '), 'eerste-maand docent.pdf').toContain('tussen 17 oktober 2026 en 6 november 2026');
        expect(l.last_checked).toBe('2026-11-06');
      }
      continue;
    }
    const want = nl(L.checked);
    expect(l.last_checked, l.slug + ' lessons.json').toBe(L.checked);
    for (const d of dates(JSON.stringify(L))) expect(d, l.slug + ' lesson text').toBe(want);
    const pdf = dates(pdfText(REPO + '/' + l.slug + '/docent.pdf'));
    for (const d of pdf) expect(d, l.slug + ' docent.pdf').toBe(want);
    checkedLessons++;
  }
  expect(checkedLessons).toBeGreaterThan(15);
});

// Added 5 Dec 2026 (pilot work order P0c, R3 F-07 and 5.3): every docent.pdf, pilot pack and checklist dag 1 carries the build
// stamp of its lesson (factory/stamp.py): "Les-build <version> · slotcode <code> · gecontroleerd <yyyy-mm-dd>", where version is
// the string the lesson sends with its events. A PDF built before a lesson change no longer matches, so it fails here.
test('build stamp: docent.pdf, pilot pack and checklist belong to the live lesson', async ({ page }) => {
  const dirs = fs.readdirSync(REPO).filter(d => fs.existsSync(`${REPO}/${d}/docent.pdf`) && fs.existsSync(`${REPO}/${d}/index.html`));
  expect(dirs.length).toBeGreaterThan(20);
  // klopt-mijn-loon is a hidden check with a worksheet, not a lesson: no lesson data, no lock code, so no build stamp
  for (const slug of dirs.filter(d => d !== 'klopt-mijn-loon')) {
    await page.goto(SITE() + slug + '/');
    const got = await page.evaluate(() => {
      const L = window.E18_LESSON, B = window.E18_BUILD;
      // Route 18 v1.2: the cabinet's code follows the planner (kast.order), not the order of play
      if (L && B) return { version: B.version, code: L.kast && L.kast.order ? L.kast.order.map(id => String(L.rooms.find(r => r.id === id).digit)).join('') : L.rooms.map(r => String(r.digit)).join(''), checked: L.checked };
      const X = window.E18 && window.E18.escaperun;
      return X ? { code: String(X.CODE) } : null;
    });
    expect(got, slug).toBeTruthy();
    if (!got.version) {  // older engine: VERSIONS in the page, the date from lessons.json
      const m = fs.readFileSync(`${REPO}/${slug}/index.html`, 'utf8').match(/const VERSIONS=\{build:"([^"]+)",content:"([^"]+)"/);
      got.version = m[1] + '-' + m[2];
      got.checked = (J.find(l => l.slug === slug) || {}).last_checked;
    }
    const want = `Les-build ${got.version} · slotcode ${got.code} · gecontroleerd ${got.checked}`;
    for (const f of [`${slug}/docent.pdf`, `pilotpakket/${slug}.pdf`, `docenten/checklist-dag-1-${slug}.pdf`]) {
      if (!fs.existsSync(`${REPO}/${f}`)) continue;
      expect(pdfText(`${REPO}/${f}`), f).toContain(want);
    }
  }
});

// Added 27 Dec 2026: rules corrected after rereading the sources. Row by row: the sentence the pupil reads, the teacher text and, for the sick
// day (Burgerlijk Wetboek 7:637), the answer key, the goals and the printed sheets. The old rule may not come back in any copy.
const lesdata = s => JSON.parse(fs.readFileSync(`${REPO}/tools/lesfabriek/src/lesdata/${s}.json`, 'utf8'));
const flat = f => pdfText(REPO + '/' + f).replace(/\s+/g, ' ');

test('werk-rechten: a sick day never comes off the legal holiday hours, in every copy', () => {
  const L = lesdata('werk-rechten'), R = L.rooms.find(r => r.id === 'ziek'), Q = R.questions.find(q => q.id === 'vakantiedag');
  expect(R.rules.lines.find(l => l[0] === 'r4')[1]).toContain('nooit van je wettelijke vakantie-uren af, ook niet als jij ja zegt');
  expect(R.docs.gids.articles.map(a => a[2]).join(' '), 'the pair can read that Lina has no extra hours').toContain('Extra uren zijn er niet.');
  const right = Q.options.find(o => o[0] === Q.correct)[1];
  expect(right).toBe('Nee, Lina heeft alleen wettelijke uren');
  expect(Q.options.filter(o => o[1].startsWith('Nee')).length).toBe(2);
  expect(L.teacher.answers.rows.find(r => r[1] === Q.short)[2]).toBe(right);
  const files = ['werk-rechten/index.html', 'les/werk-rechten.html', 'lessons.json', 'docenten/leerdoelenkaart-werk-rechten.html', 'tools/lesfabriek/src/leerdoelen/werk-rechten.json'];
  for (const f of files) expect(fs.readFileSync(REPO + '/' + f, 'utf8'), f).not.toMatch(/alleen met instemming|niet zonder dat Lina instemt|alleen als jij instemt/);
  for (const f of ['werk-rechten/docent.pdf', 'pilotpakket/werk-rechten.pdf', 'docenten/leerdoelenkaart-werk-rechten.pdf']) {
    expect(flat(f), f).not.toMatch(/alleen met instemming|niet zonder dat Lina instemt|alleen als jij instemt/);
    expect(flat(f), f).toMatch(/nooit van je wettelijke vakantie- ?uren af/);
  }
});

test('conditions added on 27 Dec 2026 stand in the pupil text and in the teacher text', () => {
  const room = (s, id) => lesdata(s).rooms.find(r => r.id === id), rules = r => r.rules.lines.map(l => l[1]).join(' ');
  const faq = s => lesdata(s).teacher.faq.map(f => f.a).join(' ');
  expect(rules(room('werk-rechten', 'vakantie'))).toContain('Stopt je baan? Dan moet je baas het vakantiegeld uitbetalen dat je nog krijgt.');
  expect(rules(room('werk-rechten', 'ziek'))).toContain('Ben je oproepkracht? Dan hangt het van je contract af of je loon krijgt. Soms betaalt UWV.');
  for (const s of ['vakantiegeld uitbetalen dat nog openstaat', 'Bij een oproepkracht bepaalt het contract']) expect(faq('werk-rechten')).toContain(s);
  expect(fs.readFileSync(REPO + '/klopt-mijn-loon/index.html', 'utf8')).toContain('Stopt je baan? Dan moet je werkgever het vakantiegeld uitbetalen dat je nog krijgt.');
  expect(flat('klopt-mijn-loon/docent.pdf')).toContain('het vakantiegeld uitbetalen dat nog openstaat');
  const huur = room('huurder-rechten', 'punten');
  expect(rules(huur)).toContain('Ga dan binnen 6 maanden na de start van je huur.');
  expect(huur.teacherNote).toContain('alleen in de eerste 6 maanden');
  const club = room('je-eerste-contract', 'opzeggen');
  expect(club.remember).toContain('bij een sportclub (vereniging) gelden de regels van de club');
  expect(club.teacherNote).toContain('niet voor een lidmaatschap van een sportclub');
  for (const [s, title, rest, note] of [['eerste-bijbaan', 'Regels als je 16 of 17 bent', 'Ben je 15? Dan zijn de regels strenger: op een schooldag hooguit 2 uur werk, en meestal niet na 19:00 uur.', '12 uur per schoolweek'],
    ['en__eerste-bijbaan', 'Rules if you are 16 or 17', 'Are you 15? Then the rules are stricter: at most 2 hours of work on a school day, and usually not after 19:00.', '12 hours in a school week']]) {
    const r = room(s, 'rooster');
    expect(r.rules.title).toBe(title); expect(r.remember).toContain(rest); expect(r.teacherNote).toContain(note);
  }
  const later = lesdata('nu-kopen-later-betalen');
  expect(rules(later.rooms[0])).toContain('Dat vragen de aanbieders. Een wet hierover komt waarschijnlijk in 2027.');
  expect(later.rooms[0].teacherDetail).toContain('Op 27 december 2026 had de Eerste Kamer nog niet gestemd');
});
