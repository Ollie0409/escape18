// Content integrity: every internal link and asset in every HTML page resolves (and #fragments exist), lessons.json matches the folders,
// no "vóór 15 januari" as timing advice, one contact address everywhere, no unfilled {CONTACT}, the CSP hashes of every page match,
// rendered links on lesson and teacher screens resolve, and the teacher pages print.
import { test, expect, SITE, teacherStart } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SKIP_DIRS = new Set(['tests', 'node_modules', '.git', 'specs']);
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
const FILES = walk(REPO), HTML = FILES.filter(f => f.endsWith('.html')), PDF = FILES.filter(f => f.endsWith('.pdf'));
const rel = f => path.relative(REPO, f);
const LIVE = 'https://ollie0409.github.io/escape18/';
const SHOTS = process.env.E18_SHOTS || path.resolve(new URL('../../../../e18test-report/screens/', import.meta.url).pathname);

// Static links in markup: href, src, poster, srcset, content of og:image; JS template strings are covered by the rendered-page tests below.
function linksOf(html) {
  const out = [];
  const re = /\b(href|src|poster|data-src)\s*=\s*"([^"]*)"/g; let m;
  while ((m = re.exec(html))) out.push(m[2]);
  for (const s of html.matchAll(/\bsrcset\s*=\s*"([^"]*)"/g)) s[1].split(',').forEach(x => out.push(x.trim().split(/\s+/)[0]));
  for (const s of html.matchAll(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"/g)) out.push(s[1]);
  return out.filter(u => u && !/^(mailto:|tel:|javascript:|data:|blob:|#$)/.test(u) && !u.includes('${') && !/^'|' \+/.test(u)); // skip JS string concatenation
}
function resolve(fromFile, u) {
  if (u.startsWith(LIVE)) u = '/escape18/' + u.slice(LIVE.length);
  if (/^https?:\/\//.test(u) || u.startsWith('//')) return null; // external: not checked here
  const base = 'http://x/escape18/' + rel(fromFile).split(path.sep).join('/');
  const url = new URL(u, base);
  if (!url.pathname.startsWith('/escape18/')) return { file: null, url };
  let p = decodeURIComponent(url.pathname.slice('/escape18/'.length));
  let f = path.join(REPO, p);
  if (p === '' || p.endsWith('/')) f = path.join(f, 'index.html');
  else if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  return { file: f, url };
}
const idsCache = new Map();
const idsOf = f => { if (!idsCache.has(f)) { const s = fs.readFileSync(f, 'utf8'); idsCache.set(f, new Set([...s.matchAll(/\b(?:id|name)="([^"]+)"/g)].map(m => m[1]))); } return idsCache.get(f); };

test('every internal link and asset in every HTML page exists (and its #fragment)', () => {
  const broken = [], frags = [];
  for (const f of HTML) {
    const html = fs.readFileSync(f, 'utf8');
    for (const u of linksOf(html)) {
      const r = resolve(f, u); if (!r) continue;
      if (!r.file || !fs.existsSync(r.file)) { broken.push(`${rel(f)} -> ${u}`); continue; }
      const h = r.url.hash.slice(1);
      // fragments that are app routes (#docent, #bord) or set by script are not ids
      if (h && r.file.endsWith('.html') && !['docent', 'bord', 'inhoud', 'top'].includes(h) && !h.includes('=') && !idsOf(r.file).has(decodeURIComponent(h))) frags.push(`${rel(f)} -> ${u}`);
    }
  }
  test.info().annotations.push({ type: 'checked', description: `${HTML.length} HTML pages` });
  expect(broken, 'missing files').toEqual([]);
  expect(frags, 'missing #fragments').toEqual([]);
});

test('lessons.json parses and matches the lesson folders, sheets and checklists', () => {
  const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
  expect(J.lessons).toHaveLength(21); // 4 Dec 2026: maandbudget, bankzaken, kopen-onder-druk and je-eerste-maand-vmbo listed after the review
  const problems = [];
  for (const l of J.lessons) {
    if (!fs.existsSync(path.join(REPO, l.slug, 'index.html'))) problems.push(l.slug + ': no index.html');
    if (l.url !== LIVE + l.slug + '/') problems.push(l.slug + ': url ' + l.url);
    if (l.teacher_sheet_pdf && !fs.existsSync(path.join(REPO, l.teacher_sheet_pdf.replace(LIVE, '')))) problems.push(l.slug + ': missing ' + l.teacher_sheet_pdf);
    if (!fs.existsSync(path.join(REPO, 'docenten', `checklist-dag-1-${l.slug}.pdf`))) problems.push(l.slug + ': no checklist-dag-1 pdf');
    if (!fs.existsSync(path.join(REPO, 'les', l.slug + '.html'))) problems.push(l.slug + ': no les/' + l.slug + '.html');
    const lessen = fs.readFileSync(REPO + '/lessen.html', 'utf8');
    if (!lessen.includes(l.slug + '/')) problems.push(l.slug + ': not on lessen.html');
  }
  expect(J.provider.contact_email).toBe('olivierrunge@gmail.com');
  expect(problems).toEqual([]);
});

// A missing pdftotext must fail the run: an empty string would let every "pdf does not contain X" check pass for the wrong reason.
function pdfText(f) { return execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }); }
test.beforeAll(() => {
  try { execFileSync('pdftotext', ['-v'], { stdio: 'pipe' }); }
  catch (e) { throw new Error('pdftotext (poppler-utils) is not installed or does not run; the pdf checks in this file cannot be trusted without it. ' + e.message); }
});
const TEXT_FILES = FILES.filter(f => /\.(html|js|json|md|txt|xml|webmanifest)$/.test(f) && !rel(f).startsWith('backend/'));

const RE15 = /v[oó]{2}r\s+15\s+januari/gi;
const hits15 = files => files.flatMap(([name, s]) => [...s.matchAll(RE15)].map(m => `${name}: …${s.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ')}…`));
test('no "vóór 15 januari" (or "voor 15 januari") as timing advice in pages and data', () => {
  expect(hits15(TEXT_FILES.map(f => [rel(f), fs.readFileSync(f, 'utf8')]))).toEqual([]);
});
// M-SLIDES-15JAN (REPORT.md, fixed 4 Dec 2026 by the lesson factory): docenten/sectievergadering-slides.pdf no longer plans Route 18 "vóór 15 januari".
test('no "vóór 15 januari" as timing advice in the PDFs', () => {
  expect(hits15(PDF.map(f => [rel(f), pdfText(f)]))).toEqual([]);
});

test('one contact address everywhere (olivierrunge@gmail.com), no unfilled {CONTACT}', () => {
  const other = new Map(), placeholders = [];
  const ok = new Set(['olivierrunge@gmail.com', 'noreply@anthropic.com']);
  // Not contact addresses: placeholders in forms, fictional senders in the lessons (*.example, the fake Belastingdienst address of the
  // phishing room) and the Rotterdam Jongerenloket on the municipal pages. The old project address is checked in its own test below.
  // Added 6 Dec 2026: the local help in the demo gemeente-editie of the 18-check (18-check.html?g=voorne-aan-zee): the gemeente and Stichting PUSH.
  // Added 19 Dec 2026: the fake sender of the fake DUO mail in the Route 18 eindbaas (a hyphen before @gmail.com: no Gmail address can have one).
  const allowExample = /@(school\.nl|example\.(org|com|nl)|voorbeeld\.nl|[a-z0-9-]+\.example|jongerenloket\.rotterdam\.nl|voorneaanzee\.nl|sociaalgebiedsteam\.nl|stichting-push\.nl)$|^valse-email@belastingdienst\.nl$|^duo-studiefinanciering@gmail\.com$|^escape18nl@outlook\.com$/;
  const scan = (name, s) => {
    for (const m of s.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) { const a = m[0].toLowerCase().replace(/^u003c/, ''); if (!ok.has(a) && !allowExample.test(a) && !/\.(png|jpg|svg|webp)$/.test(a)) other.set(a, (other.get(a) || []).concat(name)); }
    if (/\{CONTACT\}/.test(s)) placeholders.push(name);
  };
  for (const f of TEXT_FILES) scan(rel(f), fs.readFileSync(f, 'utf8'));
  for (const f of PDF) scan(rel(f), pdfText(f));
  expect(Object.fromEntries([...other].map(([a, fs_]) => [a, [...new Set(fs_)].slice(0, 6)]))).toEqual({});
  expect(placeholders).toEqual([]);
});

// H-PDF-CONTACT (REPORT.md, fixed 4 Dec 2026 by the lesson factory): the 33 PDFs (17 checklists dag 1, ict-en-privacy.pdf, 15 pilot packs) now
// give olivierrunge@gmail.com, like the site since 3 Dec.
test('the old project address escape18nl@outlook.com is gone from pages and PDFs', () => {
  const hits = [...TEXT_FILES.filter(f => fs.readFileSync(f, 'utf8').includes('escape18nl@outlook.com')), ...PDF.filter(f => pdfText(f).includes('escape18nl@outlook.com'))].map(rel);
  test.info().annotations.push({ type: 'old address', description: hits.join(', ') });
  expect(hits).toEqual([]);
});

test('CSP hashes match the inline scripts and styles of every page (tools/csp.py); every les/ page has a CSP', () => {
  const withCsp = HTML.filter(f => fs.readFileSync(f, 'utf8').includes('http-equiv="Content-Security-Policy"'));
  let out = '', code = 0;
  try { out = execFileSync('python3', [path.join(REPO, 'tools', 'csp.py'), ...withCsp], { encoding: 'utf8' }); } catch (e) { out = String(e.stdout || ''); code = e.status; }
  const bad = out.split('\n').filter(l => /^(BAD|SKIP)/.test(l));
  test.info().annotations.push({ type: 'csp', description: `${withCsp.length} pages with a CSP meta tag` });
  expect(bad).toEqual([]); expect(code).toBe(0);
  const les = HTML.filter(f => /[\\/]les[\\/][^\\/]+\.html$/.test(f));
  expect(les.length).toBeGreaterThan(20);
  expect(les.filter(f => !withCsp.includes(f)).map(rel)).toEqual([]);
});

test('rendered links on lesson start, teacher screen and class report resolve (no 404)', async ({ page, request }) => {
  const bad = [];
  const checkAll = async () => {
    const hrefs = await page.$$eval('a[href]', as => as.map(a => a.href).filter(h => /^http:\/\/127\.0\.0\.1/.test(h)));
    for (const h of [...new Set(hrefs)]) { const r = await request.get(h.split('#')[0]); if (r.status() !== 200) bad.push(page.url() + ' -> ' + h + ' ' + r.status()); }
  };
  for (const slug of ['route-18', 'verzekerd', 'werk-rechten']) {
    await page.goto(SITE() + slug + '/'); await checkAll();
    await teacherStart(page, slug); await checkAll();
  }
  await page.goto(SITE() + 'eerste-maand/'); await checkAll();
  await page.goto(SITE() + 'eerste-maand/#docent'); await page.waitForSelector('[data-action="t-share:ja"]'); await checkAll();
  await page.goto(SITE() + 'docenten/klasrapport.html'); await checkAll();
  expect(bad).toEqual([]);
});

test('print preview: teacher pages and the lesson plan print without errors', async ({ page }) => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const sizes = {};
  for (const [name, url] of [['docenten', 'docenten/'], ['klasrapport', 'docenten/klasrapport.html'], ['les-route-18', 'les/route-18.html'], ['privacy', 'privacy.html']]) {
    await page.goto(SITE() + url);
    await page.emulateMedia({ media: 'print' });
    const nav = await page.locator('header .nav, nav.nav').first().isVisible().catch(() => false);
    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    fs.writeFileSync(`${SHOTS}/print-${name}.pdf`, pdf);
    sizes[name] = { kb: Math.round(pdf.length / 1024), navVisibleInPrint: nav };
    await page.emulateMedia({ media: 'screen' });
  }
  // The lesson's own print buttons: lesson plan (print-sheet) and paper version (print-paper)
  await teacherStart(page, 'route-18');
  for (const cls of ['print-sheet', 'print-paper', 'print-paper-key']) {
    await page.evaluate(c => { document.body.classList.add(c); }, cls);
    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    fs.writeFileSync(`${SHOTS}/print-route18-${cls}.pdf`, pdf);
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    sizes['route-18 ' + cls] = { kb: Math.round(pdf.length / 1024), pages };
    await page.evaluate(c => { document.body.classList.remove(c); }, cls);
    await page.emulateMedia({ media: 'screen' });
  }
  test.info().annotations.push({ type: 'print', description: JSON.stringify(sizes) });
  console.log('print', JSON.stringify(sizes));
  for (const [k, v] of Object.entries(sizes)) expect(v.kb, k).toBeGreaterThan(5);
});

// Added 4 Dec 2026 (site audit): favicon on every page with a CSP (L-FAVICON), sitemap and robots, titles and descriptions.
test('every page whose CSP blocks /favicon.ico has an icon link', () => {
  const missing = HTML.filter(f => { const s = fs.readFileSync(f, 'utf8'); const img = (s.match(/http-equiv="Content-Security-Policy" content="[^"]*img-src([^;"]*)/) || [])[1]; return img !== undefined && !/'self'/.test(img) && !/<link rel="icon"/.test(s); }).map(rel);
  expect(missing).toEqual([]);
});

test('sitemap.xml: every URL exists and is indexable; robots.txt blocks nothing and names the sitemap', () => {
  const sm = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  expect(locs.length).toBeGreaterThan(40);
  const bad = [];
  for (const u of locs) {
    const r = resolve(path.join(REPO, 'index.html'), u);
    if (!r || !r.file || !fs.existsSync(r.file)) { bad.push(u + ' missing'); continue; }
    if (/name="robots" content="noindex/.test(fs.readFileSync(r.file, 'utf8'))) bad.push(u + ' is noindex');
  }
  expect(bad).toEqual([]);
  for (const p of ['', 'lessen.html', 'docenten/', 'privacy.html', 'en/']) expect(locs, p).toContain(LIVE + p);
  const robots = fs.readFileSync(path.join(REPO, 'robots.txt'), 'utf8');
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
  expect(robots).toContain('Sitemap: ' + LIVE + 'sitemap.xml');
});

test('every site page has a lang, a unique title and (if indexable) a description', () => {
  const site = HTML.filter(f => !/[\\/](platform|g)[\\/]/.test(f));
  const titles = new Map(), problems = [];
  for (const f of site) {
    const s = fs.readFileSync(f, 'utf8');
    const t = (s.match(/<title>([^<]*)<\/title>/) || [])[1];
    if (!/<html[^>]* lang="[a-z]{2}(-[A-Z]{2})?"/.test(s)) problems.push(rel(f) + ': no lang');
    if (!t) { problems.push(rel(f) + ': no title'); continue; }
    if (titles.has(t)) problems.push(`${rel(f)}: same title as ${titles.get(t)}`); else titles.set(t, rel(f));
    if (!/noindex/.test(s) && !/<meta name="description" content="[^"]{40,}"/.test(s)) problems.push(rel(f) + ': no description');
  }
  expect(problems).toEqual([]);
});

// Added 4 Dec 2026 (waarde): the Lesdag card and Deel met uw klas on docenten/. Every lesson in both selects, every link points to an
// existing file, the old engine (eerste-maand) gets its own step 3, the text for the class has the pupil link (no #docent, no class code).
test('docenten: Lesdag card and Deel met uw klas work for every lesson', async ({ page }) => {
  const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
  await page.goto(SITE() + 'docenten/');
  const slugs = await page.$$eval('#ld-les option', os => os.map(o => o.value));
  expect(slugs.sort()).toEqual(J.lessons.map(l => l.slug).sort());
  expect(await page.$$eval('#sh-les option', os => os.map(o => o.value).sort())).toEqual(slugs);
  const local = href => path.join(REPO, href.replace(LIVE, '').split('#')[0]);
  const problems = [];
  for (const l of J.lessons) {
    await page.locator('#ld-les').selectOption(l.slug);
    const st = await page.evaluate(() => ({
      sel: document.getElementById('sh-les').value,
      open: document.getElementById('ld-open').getAttribute('href'), openText: document.getElementById('ld-open').textContent,
      links: ['ld-plan', 'ld-sheet', 'ld-check'].map(id => document.getElementById(id).getAttribute('href')),
      shown: [...document.querySelectorAll('#lesdag [data-eng]')].filter(x => !x.hidden).map(x => x.getAttribute('data-eng'))
    }));
    if (st.sel !== l.slug) problems.push(l.slug + ': selects not in sync');
    if (st.open !== LIVE + l.slug + '/#docent' || st.openText.trim() !== 'Open voor de klas') problems.push(l.slug + ': open link ' + st.open);
    for (const h of st.links) if (!h.startsWith(LIVE) || !fs.existsSync(local(h))) problems.push(l.slug + ': missing ' + h);
    if (!st.links[1].endsWith('pilotpakket/' + l.slug + '.pdf#page=9')) problems.push(l.slug + ': answer sheet ' + st.links[1]);
    const eng = ['eerste-maand', 'je-eerste-maand-vmbo'].includes(l.slug) ? 'old' : 'new'; // older engine
    if (st.shown.length !== 3 || st.shown.some(x => x !== eng)) problems.push(l.slug + ': step text for the ' + eng + ' engine: ' + st.shown);
    for (const [where, first] of [['teams', 'Titel: Escape 18: ' + l.title], ['magister', 'Onderwerp: Link voor de les ' + l.title], ['somtoday', l.title + ' (Escape 18)']]) {
      await page.locator(`input[name="sh-where"][value="${where}"]`).check();
      const t = await page.locator('#sh-text').inputValue();
      if (!t.startsWith(first)) problems.push(`${l.slug} ${where}: starts ${JSON.stringify(t.split('\n')[0])}`);
      if (!t.includes(LIVE + l.slug + '/') || /#docent|klas=|\{|undefined/.test(t)) problems.push(`${l.slug} ${where}: link ${JSON.stringify(t)}`);
      if (!t.includes('typ de klascode die op het bord staat')) problems.push(`${l.slug} ${where}: no instruction`);
    }
    await page.locator('input[name="sh-where"][value="teams"]').check();
  }
  expect(problems).toEqual([]);
  // ?les= picks the lesson; the copy button answers in its status line
  await page.goto(SITE() + 'docenten/?les=route-18');
  await expect(page.locator('#ld-les')).toHaveValue('route-18');
  await expect(page.locator('#sh-text')).toHaveValue(/escape18\/route-18\/$/);
  await page.locator('#sh-copy').click();
  await expect(page.locator('#sh-copied')).toHaveText(/Gekopieerd|Selecteer/);
  // The Als het misgaat box points to the paper version and the resume; the test line says a test start with Nee sends nothing
  await expect(page.locator('#lesdag .ld-mis')).toContainText('Kamers op papier');
  await expect(page.locator('#lesdag .ld-mis')).toContainText('verder waar het was');
  await expect(page.locator('#lesdag .ld-test')).toContainText('Met Nee verstuurt de klas niets');
});

test('docenten: Lesdag and Deel met uw klas fit a phone (390 px) without sideways scrolling @cross', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(SITE() + 'docenten/');
  await expect(page.locator('#lesdag')).toBeVisible();
  await expect(page.locator('#ld-les')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over).toBeLessThanOrEqual(1);
  // on a phone the Als het misgaat box starts closed, on a wide screen open (data-open-wide)
  expect(await page.locator('#lesdag details.ld-mis').evaluate(d => d.open)).toBe(false);
});

test('ouders: Praat er thuis over has three questions for each of the three lessons', async ({ page }) => {
  await page.goto(SITE() + 'ouders.html');
  for (const slug of ['route-18', 'verzekerd', 'eerste-maand']) {
    const h = page.locator('#thuis-' + slug);
    await expect(h).toBeVisible();
    expect(await h.evaluate(e => e.nextElementSibling.tagName + ':' + e.nextElementSibling.children.length)).toBe('OL:3');
  }
  await expect(page.locator('#thuis-verder h2')).toHaveText('Praat er thuis over');
});

// Added 4 Dec 2026 (waarde2): the leerlijn page. Linked from docenten/ and lessen.html and in the sitemap; every lesson of lessons.json
// sits in exactly one route table with a month; the page says there is no route for the onderbouw yet.
test('leerlijn: linked from docenten and lessen, in the sitemap, every lesson in one route with a month', async ({ page, request }) => {
  const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
  for (const [from, sel] of [['docenten/', 'a[href="../leerlijn.html"]'], ['lessen.html', 'a[href="leerlijn.html"]']]) {
    await page.goto(SITE() + from);
    await expect(page.locator(sel)).toHaveCount(1);
  }
  expect(fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8')).toContain('<loc>' + LIVE + 'leerlijn.html</loc>');
  await page.goto(SITE() + 'leerlijn.html');
  await expect(page.locator('h1')).toHaveText('Leerlijn: de lessen in routes');
  await expect(page.locator('#onderbouw')).toContainText('nog geen route');
  const rows = await page.$$eval('main table tbody tr', trs => trs.map(tr => ({ href: tr.querySelector('a').getAttribute('href'), month: tr.cells[3].textContent.trim() })));
  expect(rows.map(r => r.href).sort()).toEqual(J.lessons.map(l => 'les/' + l.slug + '.html').sort());
  expect(rows.filter(r => !r.month)).toEqual([]);
  for (const id of ['bovenbouw', 'examenjaar', 'mbo']) await expect(page.locator('#' + id)).toBeVisible();
  await expect(page.locator('main')).toContainText('Totale tijd');
  const bad = [];
  for (const h of [...new Set(await page.$$eval('main a[href]', as => as.map(a => a.href)))]) {
    const r = await request.get(h.split('#')[0]); if (r.status() !== 200) bad.push(h + ' ' + r.status());
  }
  expect(bad).toEqual([]);
});

// Added 4 Dec 2026 (waarde2): ouders.html links the printable A4 with the three lessons and their questions; one A4 page, the site
// address, no e-mail address.
test('ouders: the A4 for parents (ouders-thuis.pdf) is linked, one A4 page with the nine questions of Praat er thuis over', async ({ page, request }) => {
  await page.goto(SITE() + 'ouders.html');
  const a = page.locator('#thuis-verder a#thuis-pdf');
  await expect(a).toHaveAttribute('href', 'ouders-thuis.pdf');
  const r = await request.get(SITE() + 'ouders-thuis.pdf');
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toContain('application/pdf');
  const f = path.join(REPO, 'ouders-thuis.pdf');
  const info = execFileSync('pdfinfo', [f], { encoding: 'utf8' });
  expect(info).toMatch(/Pages:\s+1\n/);
  expect(info).toMatch(/Page size:\s+59[45]\.\d+ x 841\.\d+ pts \(A4\)/);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const pdf = norm(pdfText(f));
  const questions = await page.$$eval('#thuis-verder h3 + ol li', lis => lis.map(li => li.textContent));
  expect(questions).toHaveLength(9);
  for (const q of questions) expect(pdf, q).toContain(norm(q));
  for (const t of ['Route 18', 'Verzekerd na je 18e', 'Je eerste maand als 18-jarige', 'ollie0409.github.io/escape18']) expect(pdf).toContain(t);
  expect(pdf).not.toMatch(/@/);
});

// Added 7 Dec 2026 (audit): the parents page says what the class summary is and is not, without a threshold the backend does not have live yet,
// and names the new pupil fields (chosen letter per check question, hardest part).
test('ouders: Privacy section says "zonder antwoorden per tweetal", the chosen letter and the hardest part, no "vanaf 3 tweetallen"', async ({ page }) => {
  await page.goto(SITE() + 'ouders.html');
  const t = (await page.locator('#privacy').innerText()).replace(/\s+/g, ' ');
  expect(t).toContain('na de les alleen een samenvatting van de hele klas, zonder namen en zonder antwoorden per tweetal. In een kleine klas kan een docent soms afleiden hoe één tweetal scoorde.');
  expect(t).toContain('Ook welke letter ze bij elke checkvraag kozen en, als het tweetal wil, wat het lastigst was (uit een vaste lijst).');
  expect(t).not.toContain('nooit wat één tweetal antwoordde');
  expect(t).not.toMatch(/vanaf 3 tweetallen/);
});

// Added 7 Dec 2026 (audit): docenten/ict-en-privacy.pdf is built from tools/ict-en-privacy.html (A4, tagged, nl) and says what the page says.
test('ict-en-privacy.pdf: A4 at 10.5 pt (two pages), tagged, lang nl, with the teacher e-mail, the chosen letter, the key tries and the filter advice', () => {
  const f = path.join(REPO, 'docenten/ict-en-privacy.pdf');
  const info = execFileSync('pdfinfo', [f], { encoding: 'utf8' });
  expect(info).toMatch(/Pages:\s+2\n/); // 7 Dec: two pages at 10.5 pt instead of one at 8.7 pt
  expect(info).toMatch(/Page size:\s+59[45]\.\d+ x 841\.\d+ pts \(A4\)/);
  expect(info).toMatch(/Tagged:\s+yes/);
  const raw = fs.readFileSync(f).toString('latin1');
  expect(raw).toContain('/StructTreeRoot');
  expect(raw).toMatch(/\/Lang\s*\(nl/);
  const pdf = pdfText(f).replace(/\s+/g, ' ');
  for (const s of ['e-mailadres van een docent', 'decaan of mentor die Olivier zelf benadert', 'de gekozen letter', 'de extra vraag is die niet in de les zit',
    'hoe vaak de kamersleutel is geprobeerd (0 tot 2)', 'wat het lastigst was', 'Personal Websites and Blogs', 'ollie0409.github.io toe te staan',
    'buiten de EER', 'zonder antwoorden per tweetal', 'Stand: 7 december 2026', 'Je eerste maand als 18-jarige (ook de vmbo-versie)']) expect(pdf, s).toContain(s);
  expect(pdf).not.toMatch(/vanaf 3 tweetallen|minstens 3 tweetallen|minder dan 3/);
  expect(pdf).not.toMatch(/[\u2013\u2014]/);
});

// Added 7 Dec 2026 (audit): the ICT page names the pupil fields of the code and the feedback list of privacy.html, and the filter advice.
test('ict-en-privacy.html: new pupil fields, the full feedback list, the Je eerste maand pay question and the web filter advice', async ({ page }) => {
  await page.goto(SITE() + 'ict-en-privacy.html');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  for (const s of ['per checkvraag de gekozen letter en of het de extra vraag is die niet in de les zit', 'of het antwoord uiteindelijk goed was',
    'hoe vaak het tweetal de kamersleutel probeerde (0 tot 2)', 'wat het lastigst was', 'wat de docent nodig heeft om de les een tweede keer te geven',
    'of Olivier later per e-mail mag vragen om een zin als citaat te gebruiken', 'Je eerste maand als 18-jarige (ook de vmbo-versie) vraagt nog of de school voor extra\'s zou willen betalen',
    'Personal Websites and Blogs', 'Bij Nee is alleen dat domein nodig']) expect(t, s).toContain(s);
});

// Added 4 Dec 2026 (waarde3): toegankelijkheid.html and ict-en-privacy.html. In the sitemap; Toegankelijkheid
// in the footer of every Dutch site page; ICT en privacy linked from docenten/ and privacy.html; every link on the three pages resolves.
test('waarde3: toegankelijkheid, ICT en privacy and pers are linked, in the sitemap, and their links resolve', async ({ page, request }) => {
  const sm = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
  for (const p of ['toegankelijkheid.html', 'ict-en-privacy.html']) expect(sm).toContain('<loc>' + LIVE + p + '</loc>');
  const shells = HTML.filter(f => fs.readFileSync(f, 'utf8').includes('<nav aria-label="Over Escape 18"><h2>Over</h2><ul>'));
  expect(shells.length).toBeGreaterThan(30);
  const missing = [];
  for (const f of shells) {
    const pre = '../'.repeat(rel(f).split(path.sep).length - 1);
    const foot = (fs.readFileSync(f, 'utf8').match(/<footer class="foot">[\s\S]*?<\/footer>/) || [''])[0];
    for (const p of ['toegankelijkheid.html']) if (!foot.includes(`href="${pre}${p}"`)) missing.push(rel(f) + ' -> ' + p);
  }
  expect(missing).toEqual([]);
  for (const [from, sel] of [['docenten/', 'main a[href="../ict-en-privacy.html"]'], ['docenten/', 'main a[href="../toegankelijkheid.html"]'],
    ['privacy.html', 'main a[href="ict-en-privacy.html"]']]) {
    await page.goto(SITE() + from);
    expect(await page.locator(sel).count(), from + ' ' + sel).toBeGreaterThan(0);
  }
  const bad = [];
  for (const p of ['toegankelijkheid.html', 'ict-en-privacy.html']) {
    await page.goto(SITE() + p);
    await expect(page.locator('main .contact .mail')).toHaveText('olivierrunge@gmail.com');
    for (const h of [...new Set(await page.$$eval('a[href], img[src], video source[src], video track[src]', els => els.map(a => a.href || a.src)))].filter(h => /^http:\/\/127\.0\.0\.1/.test(h))) {
      const r = await request.get(h.split('#')[0]); if (r.status() !== 200) bad.push(p + ' -> ' + h + ' ' + r.status());
    }
  }
  expect(bad).toEqual([]);
});

// The ICT page must say what the code does: the domains are the site host plus the connect-src of the lessons' CSP, and the retention
// terms are the constants in backend/Code.gs (also on privacy.html).
test('waarde3: ICT en privacy matches the lessons CSP and the retention terms of backend/Code.gs and privacy.html', async ({ page }) => {
  const hosts = fs.readFileSync(path.join(REPO, 'route-18/index.html'), 'utf8').match(/connect-src ([^;"]*)/)[1].trim().split(/\s+/).map(u => u.replace(/^https:\/\//, ''));
  await page.goto(SITE() + 'ict-en-privacy.html');
  expect((await page.$$eval('#domeinen + .tablewrap tbody th', ths => ths.map(t => t.textContent.trim()))).sort()).toEqual(['ollie0409.github.io', ...hosts].sort());
  const gs = fs.readFileSync(path.join(REPO, 'backend/Code.gs'), 'utf8');
  const c = name => (gs.match(new RegExp('const ' + name + "\\s*=\\s*'?([^;',]+)")) || [])[1];
  expect(c('DELETE_BY')).toBe('2027-08-31');
  const ict = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  const priv = fs.readFileSync(path.join(REPO, 'privacy.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const s of [`${c('TEXT_DAYS')} dagen na ontvangst`, `${c('CLASS_DAYS')} dagen na de les`, `Maximaal ${c('INTEREST_KEEP_MONTHS')} maanden`, '31 augustus 2027', '60 minuten', '3 uur lang']) {
    expect(ict, 'ict-en-privacy: ' + s).toContain(s);
    expect(priv, 'privacy.html: ' + s).toContain(s);
  }
});

// The press page gives the lesson count of lessons.json and no quotes; the accessibility statement names exactly the listed lessons that
// have the Leeshulp button, and its date.
test('waarde3: toegankelijkheid names the lessons with Leeshulp', async ({ page }) => {
  const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
  const withAid = [];
  for (const l of J.lessons) {
    await page.goto(SITE() + l.slug + '/');
    if (await page.locator('#e18-ra-toggle').count()) withAid.push(l.title);
  }
  await page.goto(SITE() + 'toegankelijkheid.html');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  if (withAid.length === J.lessons.length) expect(t).toContain(`Alle ${J.lessons.length} lessen hebben een Leeshulp`);
  else { expect(t).toContain(`Leeshulp in ${withAid.length} van de ${J.lessons.length} lessen`); for (const title of withAid) expect(t, title).toContain(title); }
  expect(t).toContain('4 december 2026');
});

// Added 4 Dec 2026: mbo.html maps the mbo lessons to the mbo burgerschap topics.
test('mbo: page lists exactly the mbo-tagged lessons, is in the sitemap and linked from curriculum', async ({ page, request }) => {
  const sm = await (await request.get(SITE() + 'sitemap.xml')).text();
  expect(sm).toContain('<loc>' + LIVE + 'mbo.html</loc>');
  await page.goto(SITE() + 'lessen.html');
  const tagged = await page.$$eval('li.cat-card[data-doel~="mbo"] h3', hs => hs.length);
  await page.goto(SITE() + 'curriculum.html');
  await expect(page.locator('main a[href="mbo.html"]')).toHaveCount(1);
  await page.goto(SITE() + 'mbo.html');
  const links = await page.$$eval('main tbody a', as => as.map(a => a.getAttribute('href')));
  expect(links.length).toBe(tagged);
  await expect(page.locator('h1')).toContainText('mbo');
  await expect(page.locator('.lede')).toContainText(`${tagged} gratis lessen`);
  for (const h of links) expect((await request.get(SITE() + h)).status(), h).toBe(200);
});

// Added 4 Dec 2026: the counts in the lessons-page lede must match the audience tags (it said 7 overlap while 10 lessons had both tags).
// 7 Dec 2026 (audit Doelgroepen 7, 8, 11, 12, 14, 19): honest niveau 2 claim, blokplan, law link, OER.
test('mbo: niveau 2 zin, blokplan, wetlink, jaartal en OER in de faq', async ({ page, request }) => {
  await page.goto(SITE() + 'mbo.html');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  expect(t).toContain('De Leeshulp maakt de letters groter en leest voor; de tekst zelf wordt er niet eenvoudiger van.');
  expect(t).not.toContain('bruikbaar op niveau 2');
  const J = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons;
  for (const s of ['maandbudget', 'bankzaken', 'kopen-onder-druk']) {
    const l = J.find(x => x.slug === s);
    expect(l.leerjaren, s).toContain('mbo niveau 2-4');
    expect(t, s).toContain(l.title);
  }
  expect(t).toContain('Voor entree zijn de lessen niet bedoeld.');
  expect(t).toContain('Escape 18 dekt vooral de economische dimensie');
  // blokplan: the escape is 22 minutes and stops at minute 28 in the mbo lessons
  for (const s of ['eerste-bijbaan-mbo', 'studiefinanciering-mbo']) {
    const h = fs.readFileSync(path.join(REPO, s, 'index.html'), 'utf8');
    expect(h, s).toContain('"minutes":22');
    expect(h, s).toMatch(/"from":6,"to":28,"title":"Escape"/);
  }
  expect(t).toContain('De escape zelf duurt 22 minuten');
  expect(t).toContain('50 minuten');
  expect(t).toContain('90 minuten');
  expect(t).toContain('Bbl: één les in de eerste en één in de laatste schoolweek.');
  expect(t).toContain('het wetsvoorstel gaat uit van 2027-2028');
  await expect(page.locator('main a[href="https://wetten.overheid.nl/BWBR0027963"]')).toHaveCount(1);
  await page.goto(SITE() + 'faq.html');
  const q = page.locator('details', { has: page.locator('summary', { hasText: 'Past het in het PTA of het LOB-plan?' }) });
  await expect(q).toContainText('PTA of het OER');
  for (const f of ['mbo.html', 'faq.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).not.toMatch(/[\u2013\u2014]/);
});

test('lessen: lede counts match the havo/vwo and mbo tags', async ({ page }) => {
  await page.goto(SITE() + 'lessen.html');
  const tags = await page.$$eval('li.cat-card', cs => cs.map(c => ' ' + c.getAttribute('data-doel') + ' '));
  const hv = tags.filter(t => t.includes(' havovwo ')).length, mbo = tags.filter(t => t.includes(' mbo ')).length;
  const both = tags.filter(t => t.includes(' havovwo ') && t.includes(' mbo ')).length;
  const lede = await page.locator('.page-hero .lede').innerText();
  expect(lede).toContain(`${hv} lessen voor havo en vwo en ${mbo} voor het mbo`);
  expect(lede).toContain(`Daarvan passen er ${both} bij allebei`);
});

// Added 4 Dec 2026 (audit-site): licence and disclaimer wording, voorwaarden.html, ict-test.html, hreflang, sitemap, fonts licence, pdf script.
const NL_SHELLS = () => HTML.filter(f => /^(?!en[\\/])/.test(rel(f)) && fs.readFileSync(f, 'utf8').includes('<nav aria-label="Over Escape 18"><h2>Over</h2><ul>'));
test('audit-site: footer licence and disclaimer are correct on every Dutch page; NC is explained correctly everywhere', async () => {
  const shells = NL_SHELLS();
  expect(shells.length).toBeGreaterThan(30);
  const bad = [];
  for (const f of shells) {
    const t = fs.readFileSync(f, 'utf8');
    const foot = (t.match(/<div class="foot-bottom">[\s\S]*?<\/div>/) || [''])[0];
    if (!foot.includes('U mag de lessen gebruiken, delen en aanpassen, met naamsvermelding en onder dezelfde licentie.')) bad.push(rel(f) + ': licence line');
    if (!foot.includes('De personen, bedrijven en documenten in de lessen zijn verzonnen. Echte instanties zoals DUO en de Belastingdienst worden genoemd om de regels uit te leggen; zij werken niet mee aan Escape 18.')) bad.push(rel(f) + ': disclaimer');
    if (/Alle mensen, merken en documenten|niet commercieel|geen geld mee verdienen|niet om er geld mee te verdienen/.test(t)) bad.push(rel(f) + ': old wording');
    const pre = '../'.repeat(rel(f).split(path.sep).length - 1);
    const footer = (t.match(/<footer class="foot">[\s\S]*?<\/footer>/) || [''])[0];
    if (!footer.includes(`<li><a href="${pre}privacy.html">Privacy</a></li><li><a href="${pre}voorwaarden.html">Voorwaarden</a></li>`)) bad.push(rel(f) + ': Voorwaarden link next to Privacy');
  }
  expect(bad).toEqual([]);
  const en = fs.readdirSync(REPO + '/en').filter(f => f.endsWith('.html')).map(f => fs.readFileSync(REPO + '/en/' + f, 'utf8'));
  for (const t of en) if (t.includes('foot-bottom')) { expect(t).not.toContain('All people, brands and documents'); expect(t).not.toContain('not for commercial use'); expect(t).toContain('Real organisations such as DUO'); }
  for (const f of ['over.html', 'team.html', 'faq.html']) expect(fs.readFileSync(path.join(REPO, f), 'utf8'), f).toContain('Verkopen of opnemen in een betaald product mag niet zonder schriftelijke toestemming (licentie CC BY-NC-SA 4.0).');
});

test('audit-site: voorwaarden.html and ict-test.html are in the sitemap, linked, and say what the audit asked for', async ({ page, request }) => {
  const sm = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
  for (const p of ['voorwaarden.html', 'ict-test.html', 'faq.html']) expect(sm, p).toContain('<loc>' + LIVE + p + '</loc>');
  for (const f of fs.readdirSync(REPO + '/docenten').filter(f => /^leerdoelenkaart-.*\.html$/.test(f))) expect(sm, f).toContain('<loc>' + LIVE + 'docenten/' + f + '</loc>');
  for (const [from, sel] of [['docenten/', 'main a[href="../ict-test.html"]'], ['ict-en-privacy.html', 'main a[href="ict-test.html"]']]) {
    await page.goto(SITE() + from);
    expect(await page.locator(sel).count(), from + ' ' + sel).toBeGreaterThan(0);
  }
  await page.goto(SITE() + 'voorwaarden.html');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  for (const s of ['geen financieel of juridisch advies', 'gecontroleerd op de datum', 'gemaakt met hulp van AI', 'niet door een onafhankelijke deskundige getoetst', 'olivierrunge@gmail.com', 'CC BY-NC-SA 4.0',
    'voor zover de wet het toestaat', 'Olivier Runge', 'Er is geen stichting en geen bedrijf']) expect(t.toLowerCase(), s).toContain(s.toLowerCase());
  await expect(page.locator('h1')).toContainText('Gebruiksvoorwaarden en disclaimer');
  await expect(page.locator('main .contact .mail')).toHaveText('olivierrunge@gmail.com');
  // status bar identical to the home page
  const bar = async u => { await page.goto(SITE() + u); return page.locator('aside.status').innerHTML(); };
  expect(await bar('voorwaarden.html')).toBe(await bar(''));
  expect(await bar('ict-test.html')).toBe(await bar(''));
  const bad = [];
  for (const p of ['voorwaarden.html', 'ict-test.html']) {
    await page.goto(SITE() + p);
    for (const h of [...new Set(await page.$$eval('a[href], img[src]', els => els.map(a => a.href || a.src)))].filter(h => /^http:\/\/127\.0\.0\.1/.test(h))) {
      const r = await request.get(h.split('#')[0]); if (r.status() !== 200) bad.push(p + ' -> ' + h + ' ' + r.status());
    }
  }
  expect(bad).toEqual([]);
});

test('audit-site: hreflang is absolute, has x-default and is reciprocal', async () => {
  // les/<slug>.html (7 Dec 2026) is checked in audit-seo.spec.mjs. Since Techniek 4 and 8 (audit 7 Dec 2026) its en partner en/<slug>/ (6 pages,
  // from build_all.py) has the return tags too, so those 6 are checked here, both ways: 14 + 6 = 20.
  const pages = HTML.filter(f => !rel(f).startsWith('les/') && /<link rel="alternate" hreflang=/.test(fs.readFileSync(f, 'utf8')));
  expect(pages.length).toBe(20);
  const alt = f => Object.fromEntries([...fs.readFileSync(f, 'utf8').matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));
  const toFile = u => path.join(REPO, u.slice(LIVE.length) + (u.endsWith('/') || u === LIVE ? 'index.html' : ''));
  for (const f of pages) {
    const a = alt(f);
    expect(Object.keys(a).sort(), rel(f)).toEqual(['en', 'nl', 'x-default']);
    for (const u of Object.values(a)) { expect(u, rel(f)).toMatch(/^https:\/\/ollie0409\.github\.io\/escape18\//); expect(fs.existsSync(toFile(u)), u).toBe(true); }
    expect(a['x-default']).toBe(a.nl);
    for (const u of [a.nl, a.en]) expect(alt(toFile(u)), rel(f) + ' <-> ' + u).toEqual(a); // reciprocal: the partner page lists the same set
  }
});

test('audit-site: SEO words in the ledes, fonts licence file, LICENSE reference, ElevenLabs line, pdf script flags', async () => {
  const lede = f => (fs.readFileSync(path.join(REPO, f), 'utf8').match(/<p class="lede">([\s\S]*?)<\/p>/) || [])[1].replace(/<[^>]+>/g, '');
  for (const f of ['index.html', 'lessen.html']) { expect(lede(f), f).toContain('escape room'); expect(lede(f), f).toContain('lesmateriaal over geld'); }
  const lic = fs.readFileSync(path.join(REPO, 'assets/fonts/LICENSES.txt'), 'utf8');
  for (const s of ['SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007', 'PREAMBLE', 'DISCLAIMER', 'Copyright 2020 The Archivo Project Authors', 'Copyright 2020 Braille Institute of America, Inc.', 'IBM Corp.']) expect(lic, s).toContain(s);
  expect(fs.readFileSync(path.join(REPO, 'LICENSE'), 'utf8')).toContain('assets/fonts/LICENSES.txt');
  const idx = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
  expect(idx).toContain('Voice-over: elevenlabs.io'); expect(idx).not.toContain('gemaakt met ElevenLabs');
  const py = fs.readFileSync(path.join(REPO, 'tools/html2pdf.py'), 'utf8');
  for (const s of ['tagged=True', 'outline=True', 'Escape 18, Olivier Runge, ollie0409.github.io/escape18. Licentie CC BY-NC-SA 4.0.']) expect(py, s).toContain(s);
});

test('audit-site: the walkthrough video has a text description on the teacher page and the English home page; toegankelijkheid states the true numbers', async ({ page }) => {
  for (const [u, sum] of [['docenten/', 'Beschrijving in tekst'], ['en/', 'Description in text']]) {
    await page.goto(SITE() + u);
    const d = page.locator('#video details.vid-desc');
    await expect(d.locator('summary')).toHaveText(sum);
    await expect(d.locator('.vid-desc-body')).toBeHidden();
    await d.locator('summary').click();
    await expect(d.locator('.vid-desc-body')).toBeVisible();
    expect(((await d.locator('.vid-desc-body').innerText()).match(/[.!?](\s|$)/g) || []).length).toBeGreaterThanOrEqual(6);
  }
  await page.goto(SITE() + 'toegankelijkheid.html');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  expect(t).toContain('de 21 lesinformatiepagina');
  expect(t).toContain('de 21 leerdoelenkaarten');
  expect(t).not.toContain('Op het bord staat de Leeshulp niet');
  expect(t).toContain('Ook op het bord staat de Leeshulp');
  const J = JSON.parse(fs.readFileSync(REPO + '/lessons.json', 'utf8'));
  expect(J.lessons.length).toBe(21);
  expect(fs.readdirSync(REPO + '/docenten').filter(f => /^leerdoelenkaart-.*\.html$/.test(f)).length).toBe(21);
  expect(fs.readdirSync(REPO + '/les').filter(f => f.endsWith('.html')).length).toBe(21);
});

// Added 4 Dec 2026 (jongerenwerk): jongerenwerk.html and the begeleidersblad are in the sitemap, linked from every Dutch footer, and say what they must (and nothing about a price).
test('jongerenwerk: sitemap, footer link on every Dutch page, same status bar, honest wording, five real lessons, links resolve', async ({ page, request }) => {
  const sm = fs.readFileSync(path.join(REPO, 'sitemap.xml'), 'utf8');
  for (const p of ['jongerenwerk.html', 'docenten/begeleidersblad-jongerenwerk.html']) expect(sm, p).toContain('<loc>' + LIVE + p + '</loc>');
  const bad = [];
  for (const f of NL_SHELLS()) {
    const t = fs.readFileSync(f, 'utf8');
    const pre = '../'.repeat(rel(f).split(path.sep).length - 1);
    const nav = (t.match(/<nav aria-label="Voor wie">[\s\S]*?<\/nav>/) || [''])[0];
    if (!nav.includes(`<li><a href="${pre}ouders.html">Ouders</a></li><li><a href="${pre}jongerenwerk.html">Jongerenwerk en bibliotheek</a></li>`)) bad.push(rel(f) + ': jongerenwerk footer link');
  }
  expect(bad).toEqual([]);
  await page.goto(SITE() + 'jongerenwerk.html');
  await expect(page.locator('h1')).toContainText('Escape 18 voor jongerenwerk, bibliotheek en jongerenloket');
  const t = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  for (const s of ['Nieuw: nog niet getest buiten school.', 'van 16 tot 23 jaar', '4 tot 20 jongeren', 'tweetallen', 'Kies bij het delen altijd Nee', 'Geen account en geen namen', 'Eén laptop of telefoon per 2 jongeren',
    'wifi of een hotspot', 'schuldhulploket', 'Geldfit', 'Inloop (10 minuten)', 'Les (35 minuten)', 'Gesprek (10 minuten)', '18-check (5 minuten)', 'Er is geen prijs', 'olivierrunge@gmail.com', 'geen financieel of juridisch advies']) expect(t.toLowerCase(), s).toContain(s.toLowerCase());
  expect(t).not.toMatch(/€|euro|korting|offerte|tarief/i);
  expect(fs.readFileSync(path.join(REPO, 'jongerenwerk.html'), 'utf8')).not.toMatch(/[\u2013\u2014]/);
  await expect(page.locator('main .contact .mail')).toHaveText('olivierrunge@gmail.com');
  const slugs = ['zorgpremie-achterstand', 'toeslag-terugbetalen', 'rekening-blijft-liggen', 'werk-rechten', 'huurder-rechten'];
  const lessons = JSON.parse(fs.readFileSync(path.join(REPO, 'lessons.json'), 'utf8')).lessons.map(l => l.slug);
  for (const s of slugs) { expect(lessons, s).toContain(s); await expect(page.locator(`main a[href="${s}/#docent"]`), s).toHaveCount(1); }
  await expect(page.locator('main a[href="18-check.html"]').first()).toBeVisible();
  const bar = async u => { await page.goto(SITE() + u); return page.locator('aside.status').innerHTML(); };
  expect(await bar('jongerenwerk.html')).toBe(await bar(''));
  const dead = [];
  await page.goto(SITE() + 'jongerenwerk.html');
  for (const h of [...new Set(await page.$$eval('a[href], img[src]', els => els.map(a => a.href || a.src)))].filter(h => /^http:\/\/127\.0\.0\.1/.test(h))) {
    const r = await request.get(h.split('#')[0]); if (r.status() !== 200) dead.push(h + ' ' + r.status());
  }
  expect(dead).toEqual([]);
  // the printable sheet
  const sheet = fs.readFileSync(path.join(REPO, 'docenten/begeleidersblad-jongerenwerk.html'), 'utf8');
  expect(sheet).not.toMatch(/[\u2013\u2014]/);
  for (const s of ['Nieuw: nog niet getest buiten school.', 'Vraag niet naar eigen ervaringen', 'Luister. Oordeel niet. Verwijs.', 'Veiligheidsregels', 'Draaiboek', '0800-8115', 'kies bij het delen altijd Nee'.replace('kies', 'Kies')]) expect(sheet, s).toContain(s);
  expect(sheet).toContain('Content-Security-Policy');
  expect(fs.existsSync(path.join(REPO, 'docenten/begeleidersblad-jongerenwerk.pdf'))).toBe(true);
});

// Pilot report 1 (S4): the paper Terugblik uses Route 18 form A plus XA word for word, so the follow-up measures the same items.
test('terugblik-route-18 matches the Route 18 check (prompts, options, answers)', () => {
  const tpl = fs.readFileSync(REPO + '/tools/terugblik-route-18.html', 'utf8').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const les = fs.readFileSync(REPO + '/route-18/index.html', 'utf8');
  for (const id of ['C2', 'C4', 'C1', 'C3', 'XA']) {
    const m = les.match(new RegExp('\\{"id":"' + id + '","prompt":"(.*?)","options":(\\[\\[.*?\\]\\]),"correct":"(\\w)"'));
    expect(m, 'question ' + id + ' in route-18').toBeTruthy();
    expect(tpl, 'prompt ' + id).toContain(JSON.parse('"' + m[1] + '"'));
    for (const [, t] of JSON.parse(m[2])) expect(tpl, 'option of ' + id).toContain(t);
  }
});

// Terugblik Verzekerd na je 18e: the five questions come word for word from the lesson data (check form A plus XA), the key holds the answers,
// the pdf is A4, tagged and Dutch, and the answer to the control question 5 is not given in the teacher steps (it is tested in Route 18).
test('terugblik-verzekerd matches the Verzekerd check, key, A4 and tagged pdf', () => {
  const tpl = fs.readFileSync(REPO + '/tools/terugblik-verzekerd.html', 'utf8').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const data = JSON.parse(fs.readFileSync(REPO + '/tools/lesfabriek/src/lesdata/verzekerd.json', 'utf8'));
  const A = Object.fromEntries(data.check.A.map(q => [q.id, q]));
  const key = tpl.split('<h2>Antwoorden</h2>')[1].split('<h2>Getallen')[0];
  ['C1', 'C2', 'C3', 'C4', 'XA'].forEach((id, i) => {
    const q = A[id];
    expect(q, 'question ' + id + ' in the lesson data').toBeTruthy();
    expect(tpl, 'prompt ' + id).toContain(q.prompt);
    for (const [, t] of q.options) expect(tpl, 'option of ' + id).toContain(t);
    const row = key.split('<tr>').find(r => r.startsWith('<td>' + (i + 1) + '</td>'));
    expect(row, 'key row ' + (i + 1)).toContain('<b>' + q.correct + '</b>');
    expect(row, 'key text ' + (i + 1)).toContain(q.options.find(o => o[0] === q.correct)[1]);
  });
  expect(tpl).toContain('@page{size:A4');
  expect(tpl).not.toMatch(/[\u2013\u2014]/);
  expect(tpl).not.toMatch(/15 januari/);
  expect(tpl).toMatch(/Het antwoord op vraag 5 geeft u niet/);
  expect(tpl).toContain('komt terug in Route 18; antwoord niet geven');
  const pdf = path.join(REPO, 'docenten/terugblik-verzekerd.pdf');
  const info = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' });
  expect(info).toMatch(/^Tagged:\s+yes$/m);
  expect(info).toMatch(/^Page size:.*\(A4\)/m);
  expect(fs.readFileSync(pdf).toString('latin1')).toMatch(/\/Lang \(nl\)/);
  expect(fs.readFileSync(REPO + '/docenten/index.html', 'utf8')).toContain('docenten/terugblik-verzekerd.pdf');
});

// Punt 10 (STAND-7dec): ouders-thuis.pdf and the 21 leerdoelenkaarten are tagged, Dutch, A4 and carry the licence line in the page footer.
test('ouders-thuis.pdf and the leerdoelenkaarten are tagged, A4 and carry the licence line', () => {
  const files = ['ouders-thuis.pdf', ...fs.readdirSync(path.join(REPO, 'docenten')).filter(f => /^leerdoelenkaart-.*\.pdf$/.test(f)).map(f => 'docenten/' + f)];
  expect(files.length).toBe(22);
  const problems = [];
  for (const f of files) {
    const info = execFileSync('pdfinfo', [path.join(REPO, f)], { encoding: 'utf8' });
    if (!/^Tagged:\s+yes$/m.test(info)) problems.push(f + ': not tagged');
    if (!/^Page size:.*\(A4\)/m.test(info)) problems.push(f + ': not A4');
    if (!/CC BY-NC-SA 4\.0/.test(pdfText(path.join(REPO, f)).replace(/\s+/g, ' '))) problems.push(f + ': no licence line');
  }
  expect(problems).toEqual([]);
});
for (const [slug, dir, ids] of [['zorgpremie-achterstand', 'zorgpremie-achterstand', ['C2', 'C4', 'C1', 'C3', 'XA-2']]]) {
  test('terugblik-' + slug + ' matches the lesson check (prompts, options, answer key)', () => {
    const tpl = fs.readFileSync(REPO + '/tools/terugblik-' + slug + '.html', 'utf8').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const les = fs.readFileSync(REPO + '/' + dir + '/index.html', 'utf8');
    const key = [...tpl.matchAll(/<tr><td>(\d)<\/td><td><b>(\w)<\/b><\/td>/g)].map((k) => k[2]);
    expect(key.length, 'answer key rows').toBe(ids.length);
    ids.forEach((id, n) => {
      const m = les.match(new RegExp('\\{"id":"' + id + '","prompt":"(.*?)","options":(\\[\\[.*?\\]\\]),"correct":"(\\w)"'));
      expect(m, 'question ' + id + ' in ' + dir).toBeTruthy();
      expect(tpl, 'prompt ' + id).toContain(JSON.parse('"' + m[1] + '"'));
      for (const [, t] of JSON.parse(m[2])) expect(tpl, 'option of ' + id).toContain(t);
      expect(key[n], 'answer key for question ' + (n + 1) + ' (' + id + ')').toBe(m[3]);
    });
  });
}
