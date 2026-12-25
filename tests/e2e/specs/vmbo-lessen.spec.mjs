// De verborgen vmbo-lessen (tools/lesfabriek/vmbo_les.py, bron src/vmbo/): spelen, verborgen zijn, niets versturen, toegankelijk, docent en bord.
import { test, expect, SITE } from '../lib/fixtures.mjs';
import { data, speelLes } from '../lib/vmbo-les.mjs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/servers.mjs';

const SLUGS = fs.readdirSync(path.join(REPO, 'tools/lesfabriek/src/vmbo/lesdata')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

test('de bron voldoet aan de tekstregels en de pagina\'s zijn gelijk aan de bron', () => {
  expect(execFileSync('python3', [path.join(REPO, 'tools/lesfabriek/vmbo_les.py'), 'check'], { encoding: 'utf8' })).toContain('OK');
});

test('nergens gelinkt: geen pagina, lijst of sitemap noemt deze lessen', () => {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ['.git', 'node_modules', 'tests', 'tools', 'docs', ...SLUGS].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.(html|json|xml|js|txt)$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk(REPO)) { const s = fs.readFileSync(f, 'utf8'); for (const x of SLUGS) expect(s.includes(x), `${path.relative(REPO, f)} noemt ${x}`).toBe(false); }
});

for (const slug of SLUGS) {
  test(`${slug}: noindex, geen netwerkcode, eigen code`, () => {
    const s = fs.readFileSync(path.join(REPO, slug, 'index.html'), 'utf8');
    expect(s).toContain('<meta name="robots" content="noindex">');
    expect(s).toContain("connect-src 'none'");
    expect(s).not.toMatch(/\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket|script\.google|config\.js|localStorage|document\.cookie/);
    expect(s).not.toMatch(/[\u2013\u2014]/);
  });

  test(`${slug}: alles in één keer goed; alleen de eigen pagina en lettertypen worden geladen`, async ({ page }) => {
    const buiten = []; page.on('request', r => { if (!r.url().startsWith(SITE() + slug + '/') && !r.url().startsWith(SITE() + 'assets/fonts/')) buiten.push(r.url()); });
    await page.goto(SITE() + slug + '/');
    const L = await data(page); await speelLes(page, L);
    const n = L.missies.reduce((a, m) => a + m.stappen.length + (m.weet ? 1 : 0) + (m.turbo ? 1 : 0), 1);
    await expect(page.locator('.ster')).toHaveText('★ ' + n);
    for (let i = 0; i < L.doe.sporen.length; i++) {
      await page.locator(`[data-a="spoor"][data-v="${i}"]`).click(); await page.locator('.todo input').first().check(); await page.locator('[data-a="gelukt"]').click();
      await expect(page.locator('h1')).toHaveText('Geregeld'); await page.locator('[data-a="nogeen"]').click();
    }
    await page.locator('[data-a="spoor"]').first().click(); await page.locator('[data-a="later"]').click(); await page.locator('[data-v="Morgen"]').click();
    await expect(page.locator('.afspraak')).toContainText('Morgen');
    await page.reload(); await expect(page.locator('h1')).toHaveText('Jouw afspraak'); // verder waar je was, in deze tab
    expect(buiten).toEqual([]);
  });

  test(`${slug}: eerst alles fout, op een telefoon van 360 px, zonder zijwaarts schuiven`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(SITE() + slug + '/');
    const L = await data(page), breed = [];
    await speelLes(page, L, { fout: true, extra: true, kijk: async x => { if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('main button')].some(b => b.scrollWidth > b.clientWidth + 1))) breed.push(x); } });
    expect(breed).toEqual([]);
    expect(Number((await page.locator('.ster').textContent()).slice(2))).toBe(0);
  });

  test(`${slug}: docentpagina en klasbord`, async ({ page }) => {
    await page.goto(SITE() + slug + '/#docent');
    const L = await data(page);
    await expect(page.locator('main')).toContainText('Concept');
    await expect(page.locator('main')).toContainText(L.kluis.map(([m]) => L.missies[m].sleutel.cijfer).join(' '));
    expect(await page.locator('tbody tr').count()).toBeGreaterThan(15);
    const pdf = await page.request.get(SITE() + slug + '/lesplan.pdf'); expect(pdf.ok()).toBe(true);
    expect(((await pdf.body()).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length).toBe(1);
    await page.locator('a[href="#bord"]').click();
    const n = Number((await page.locator('.bk span').textContent()).match(/van (\d+)/)[1]); expect(n).toBeGreaterThan(18);
    for (let i = 1; i < n; i++) { await page.keyboard.press('ArrowRight'); expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'bord ' + (i + 1)).toBeLessThanOrEqual(0); }
    await expect(page.locator('h1')).toHaveText(L.bord.slot[0]);
    const min = L.docent.plan.map(p => p[0].split('-').map(Number)); expect(min[0][0]).toBe(0); expect(min[min.length - 1][1]).toBe(45);
    for (let i = 1; i < min.length; i++) expect(min[i][0]).toBe(min[i - 1][1]);
  });

  for (const kleur of ['light', 'dark']) test.describe(() => {
    test.use({ bypassCSP: true, colorScheme: kleur });
    test(`${slug}: axe, ${kleur}`, async ({ page }) => {
      const fouten = [];
      const axe = async x => { await page.evaluate(AXE); const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })); fouten.push(...r.violations.map(v => `${x}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)); };
      await page.goto(SITE() + slug + '/'); const L = await data(page);
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: kleur });
      await speelLes(page, L, { fout: true, kijk: axe });
      await page.locator('[data-a="spoor"]').first().click(); await axe('spoor'); await page.locator('[data-a="later"]').click(); await axe('later'); await page.locator('[data-a="dagkies"]').first().click(); await axe('kaart');
      await page.goto(SITE() + slug + '/#docent'); await page.reload(); await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await axe('docent');
      await page.goto(SITE() + slug + '/#bord'); await page.reload(); for (let i = 0; i < 7; i++) { await axe('bord' + i); await page.keyboard.press('ArrowRight'); }
      expect([...new Set(fouten)]).toEqual([]);
    });
  });
}

test('toetsenbord: een opdracht helemaal zonder muis', async ({ page }) => {
  await page.goto(SITE() + 'vmbo-bankrekening/'); const L = await data(page);
  await page.locator('[data-a="verder"]').press('Enter'); await page.locator('[data-a="verder"]').press('Enter');
  const q = L.missies[0].stappen[0];
  for (const k of q.kaarten) { await expect(page.locator('#sk')).toContainText(k[2]); await page.locator(`[data-a="bak"][data-v="${k[3]}"]`).focus(); await page.keyboard.press('Enter'); }
  await expect(page.locator('#verder')).toBeFocused();
});
