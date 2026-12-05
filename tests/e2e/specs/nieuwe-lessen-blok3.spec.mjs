// Audit blok 3 item 5 (4 Dec 2026): three new topic-engine lessons, unlisted and noindex until review:
// je-eerste-papieren (ISK, eenvoudig Nederlands), mag-ik-werken (ISK, entree, vmbo; A2-B1) and veilig-op-stage (mbo, B1).
import { test, expect, SITE, teacherStart, playLesson, lessonData, waitQueueEmpty } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const LESSONS = [
  { slug: 'je-eerste-papieren', title: 'Je eerste papieren', code: '9532', must: ['ingeschreven bij de gemeente', 'binnen 5 werkdagen', 'basisbetaalrekening', 'KopieID-app'],
    hosts: /^https:\/\/(www\.rijksoverheid\.nl|www\.digid\.nl|www\.betaalvereniging\.nl|www\.nvb\.nl|www\.om\.nl)\// },
  { slug: 'mag-ik-werken', title: 'Mag ik werken?', code: '2366', must: ['Arbeid wel toegestaan. TWV vereist.', '€ 6,12', 'geen proeftijd', 'Nederlandse Arbeidsinspectie'],
    hosts: /^https:\/\/(www\.rijksoverheid\.nl|ondernemersplein\.overheid\.nl|ind\.nl|www\.nlarbeidsinspectie\.nl|www\.rdw\.nl)\// },
  { slug: 'veilig-op-stage', title: 'Veilig op stage en werk', code: '3234', must: ['voor de Arbowet een werknemer', 'over een langere tijd', 'discriminatie.nl', 'stagemarkt.nl'],
    hosts: /^https:\/\/(www\.rijksoverheid\.nl|ondernemersplein\.overheid\.nl|wetten\.overheid\.nl|www\.stagemarkt\.nl)\// },
];
const nQ = L => L.rooms.reduce((s, R) => s + R.questions.length, 0);

for (const X of LESSONS) {
  test(`${X.slug}: noindex, not listed anywhere, Leeshulp, official sources only`, async ({ page }) => {
    const html = fs.readFileSync(`${REPO}/${X.slug}/index.html`, 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex">');
    for (const f of ['lessons.json', 'sitemap.xml', 'lessen.html', 'index.html', 'mbo.html', 'docenten/index.html', 'leerlijn.html'])
      expect(fs.readFileSync(`${REPO}/${f}`, 'utf8'), f).not.toContain(X.slug + '/');
    await page.goto(SITE() + X.slug + '/');
    await expect(page.locator('#e18-ra-toggle')).toBeVisible();
    const L = await lessonData(page);
    expect(L.title).toBe(X.title);
    for (const s of Object.values(L.sources)) { expect(s.url, s.url).toMatch(X.hosts); expect(s.checked).toBe('2026-12-04'); }
    const txt = JSON.stringify(L);
    for (const s of X.must) expect(txt, s).toContain(s);
    for (const set of ['A', 'B']) { expect(L.check[set]).toHaveLength(5); expect(L.check[set][4].control).toBe(true); for (const q of L.check[set]) expect(q.options).toHaveLength(4); }
  });

  test(`${X.slug}: teacher Ja, a pair plays every room, lock ${X.code}, backend gets each answer once`, async ({ page, context, mock }) => {
    const t = await teacherStart(page, X.slug);
    const p = await context.newPage();
    await p.goto(t.link);
    const L = await lessonData(p);
    expect(L.slug).toBe(X.slug);
    expect(L.rooms.map(R => R.digit).join('')).toBe(X.code);
    const seen = await playLesson(p, L, { feedback: true });
    expect(seen.filter(v => v === 'intro')).toHaveLength(L.rooms.length);
    await waitQueueEmpty(p);
    const ev = mock.backend.events().filter(e => e.session !== mock.backend.events()[0].session);
    expect(ev.filter(e => e.type === 'answer')).toHaveLength(nQ(L));
    expect(ev.filter(e => e.type === 'lock' && e.data.opened)).toHaveLength(1);
    expect(new Set(ev.map(e => e.product))).toEqual(new Set(['escape18-' + X.slug]));
    expect(mock.posts().every(r => !/"ignored":[1-9]/.test(r.response || ''))).toBe(true);
  });

  test(`${X.slug}: docent.pdf has the title, the answers and the contact line`, async () => {
    const t = execFileSync('pdftotext', ['-q', `${REPO}/${X.slug}/docent.pdf`, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
    for (const s of [X.title, X.code, 'Vragen of een fout gevonden? olivierrunge@gmail.com']) expect(t, s).toContain(s);
  });
}
