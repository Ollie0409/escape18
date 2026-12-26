// "Klopt het?", the 7-minute lesson starters of the Flemish edition (vl-starters/, built by tools/lesfabriek/vl_starters.py).
// The pages are opened from disk, as a teacher would.
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'vl-starters');
const LF = path.join(REPO, 'tools', 'lesfabriek');
const DATA = JSON.parse(fs.readFileSync(path.join(LF, 'vl_starters.json'), 'utf8'));
const LESSON = slug => JSON.parse(fs.readFileSync(path.join(LF, 'src', 'lesdata', slug + '.json'), 'utf8'));
const SLUGS = DATA.starters.map(s => s.slug);
const url = f => pathToFileURL(path.join(OUT, f)).href;
const read = f => fs.readFileSync(path.join(OUT, f), 'utf8');
const word = k => k ? 'Klopt' : 'Klopt niet';

function watch(page) {
  const seen = { requests: [], errors: [] };
  page.on('request', r => { if (!/^(file|data):/.test(r.url())) seen.requests.push(r.url()); });
  page.on('pageerror', e => seen.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') seen.errors.push(m.text()); });
  return seen;
}
const shown = page => page.locator('.screen:not([hidden])');
const noSideScroll = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('vl-starters: three starters of 6 statements, 3 true and 3 false, short why, source from a lesson and a fact sheet', () => {
  expect(SLUGS).toEqual(['je-studentenjob', 'op-kot', 'achteraf-betalen-en-oplichters']);
  const facts = fs.readdirSync(path.join(REPO, 'docs', 'expansie')).filter(f => /feitencontrole\.md$/.test(f))
    .map(f => fs.readFileSync(path.join(REPO, 'docs', 'expansie', f), 'utf8')).join('\n');
  for (const st of DATA.starters) {
    expect(st.statements).toHaveLength(6);
    const keys = st.statements.map(s => s.klopt);
    expect(keys.filter(Boolean)).toHaveLength(3);
    expect(keys.map(Number).join(''), 'no alternating pattern').not.toMatch(/^(101010|010101|111000|000111)$/);
    for (const s of st.statements) {
      expect(s.why.split(/\s+/).length, s.why).toBeLessThanOrEqual(20);
      expect(s.talk.endsWith('?') || s.talk.includes('? '), s.talk).toBe(true);
      const src = (s.lesson === 'vl-starters' ? DATA : LESSON(s.lesson)).sources[s.source];
      expect(src, s.source).toBeTruthy();
      expect(facts, `${s.source} in a fact sheet`).toContain(src.url);
    }
  }
});

test('vl-starters: no dash, no exclamation mark, no emoji; noindex, lang, CSP with hashes; nothing external or stored', () => {
  for (const f of ['index.html', ...SLUGS.map(s => s + '.html')]) {
    const h = read(f);
    const text = h.replace(/<style>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>|<meta[^>]*>|<!DOCTYPE html>/g, '');
    expect(text, f).not.toMatch(/[\u2012-\u2015!\p{Extended_Pictographic}]/u);
    expect(h, f).toContain('<html lang="nl-BE">');
    expect(h, f).toContain('content="noindex, nofollow"');
    expect(h, f).toContain("default-src 'none'");
    expect(h, f).not.toContain('unsafe-inline');
    expect(h, f).not.toMatch(/\sstyle="|\son[a-z]+="|(src|href)="https?:|localStorage|sessionStorage|fetch\(|sendBeacon|XMLHttpRequest/);
    execFileSync('python3', [path.join(REPO, 'tools', 'csp.py'), path.join(OUT, f)]);
  }
  expect(fs.readFileSync(path.join(LF, 'vl_starters.json'), 'utf8')).not.toMatch(/[\u2012-\u2015]/);
});

test('vl-starters: no statement, reason, question or action takes over 5 words of a check item or a debrief statement', () => {
  const norm = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  const grams = ws => ws.slice(0, Math.max(0, ws.length - 4)).map((w, i) => ws.slice(i, i + 5).join(' '));
  const taken = new Set();
  for (const slug of ['vl-klaar-voor-18', 'vl-studentenjob', 'vl-verzekerd']) {
    const L = LESSON(slug);
    const lines = L.debrief.filter(l => l.startsWith('Stelling ')).map(l => l.slice(l.indexOf('.') + 1));
    for (const s of [...lines, ...['A', 'B'].flatMap(f => L.check[f].flatMap(q => [q.prompt, ...q.options.map(o => o[1])]))]) for (const g of grams(norm(s))) taken.add(g);
  }
  for (const st of DATA.starters)
    for (const s of [st.action, ...st.help, ...st.statements.flatMap(x => [x.text, x.why, x.talk])])
      for (const g of grams(norm(s))) expect(taken.has(g), `${st.slug}: "${g}"`).toBe(false);
});

for (const st of DATA.starters) {
  test(`vl-starters: ${st.slug}, the whole run by keyboard at 1366x768, every screen fits`, async ({ page }) => {
    const seen = watch(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url(st.slug + '.html'));
    const fits = async () => {
      await noSideScroll(page);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
    };
    await expect(shown(page)).toContainText('7 minuten');
    await fits();
    for (const [i, s] of st.statements.entries()) {
      await page.keyboard.press(i % 2 ? 'ArrowRight' : 'Space');
      await expect(shown(page).locator('.statement')).toHaveText(s.text);
      await expect(shown(page)).toContainText('Stem: 1 vinger is klopt, 2 vingers is klopt niet');
      await expect(shown(page).locator('.verdict')).toHaveCount(0);
      await fits();
      await page.keyboard.press('ArrowRight');
      await expect(shown(page).locator('.verdict')).toHaveText(word(s.klopt));
      await expect(shown(page).locator('.why')).toHaveText(s.why);
      await expect(shown(page).locator('.talk')).toContainText(s.talk);
      await fits();
    }
    await page.keyboard.press('Space');
    await expect(shown(page)).toContainText('Dit doe je deze week');
    await expect(shown(page)).toContainText(st.action);
    await fits();
    await page.keyboard.press('ArrowRight'); // the last screen stays
    await expect(shown(page)).toContainText(st.action);
    await page.keyboard.press('ArrowLeft');
    await expect(shown(page).locator('.why')).toHaveText(st.statements[5].why);
    // buttons by Tab and Enter; Space on a button presses that button once
    await page.keyboard.press('Tab');
    const minus = shown(page).getByRole('button', { name: '1 minder' });
    await expect(minus).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(shown(page).getByRole('button', { name: '1 meer' })).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expect(shown(page).locator('input')).toHaveValue('2');
    expect(await shown(page).getByRole('button', { name: '1 meer' }).evaluate(b => getComputedStyle(b).outlineStyle)).toBe('solid');
    expect(seen).toEqual({ requests: [], errors: [] });
  });

  test(`vl-starters: ${st.slug}, the whole run by tap at 390x844 without horizontal scroll`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const seen = watch(page);
    await page.goto(url(st.slug + '.html'));
    const tap = async name => { await noSideScroll(page); await shown(page).getByRole('button', { name, exact: true }).tap(); };
    await tap('Start');
    for (const [i, s] of st.statements.entries()) {
      if (i === 0) {
        await tap('Tel 10 seconden');
        await expect(shown(page).locator('.count')).toHaveText('10');
        await expect(shown(page).locator('.count')).toHaveText('Nu stemmen', { timeout: 15000 });
      }
      await tap('Toon het antwoord');
      await expect(shown(page).locator('.verdict')).toHaveText(word(s.klopt));
      await shown(page).locator('input').fill(String(10 + i));
      await tap(i < 5 ? 'Volgende stelling' : 'Afronden');
    }
    await expect(shown(page)).toContainText(st.action);
    await noSideScroll(page);
    await tap('Terug');
    await expect(shown(page).locator('input')).toHaveValue('15'); // stays on the screen
    await page.reload();
    await expect(page.locator('input').last()).toHaveValue(''); // and is not stored
    expect(seen).toEqual({ requests: [], errors: [] });
    await context.close();
  });

  test(`vl-starters: ${st.slug}.pdf is one page with all six statements`, () => {
    const pdf = path.join(OUT, st.slug + '.pdf');
    expect(fs.readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    let text = null;
    try { text = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' }); } catch (e) { return; } // poppler not installed
    expect(text).not.toMatch(/[\u2012-\u2015]/);
    for (const k of st.statements.map(s => s.text.split(' ').slice(0, 2).join(' '))) expect(text, k).toContain(k);
    expect(text).toContain('Dit doe je deze week');
    expect(text).toContain('Raakt aan:');
    expect(st.goals).not.toMatch(/bereik/i);
  });

  test(`vl-starters: ${st.slug}.docx has the same statements, answers, goals and action`, () => {
    const xml = execFileSync('unzip', ['-p', path.join(OUT, st.slug + '.docx'), 'word/document.xml'], { encoding: 'utf8' });
    const text = xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    for (const s of st.statements) for (const part of [s.text, s.why, s.talk, s.label]) expect(text).toContain(part);
    expect(text.match(/^KLOPT( NIET)?$/gm)).toEqual(st.statements.map(s => word(s.klopt).toUpperCase()));
    for (const part of [st.action, st.goals, 'CC BY-NC-SA 4.0']) expect(text).toContain(part);
    expect(text).not.toMatch(/[\u2012-\u2015]/);
  });
}

test('vl-starters: the overview links to every page and sheet, on a laptop and a phone, without requests', async ({ page }) => {
  const seen = watch(page);
  await page.goto(url('index.html'));
  const hrefs = await page.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  expect(hrefs).toEqual(SLUGS.flatMap(s => [s + '.html', s + '.pdf', s + '.docx']));
  for (const h of hrefs) expect(fs.existsSync(path.join(OUT, h)), h).toBe(true);
  for (const size of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) { await page.setViewportSize(size); await noSideScroll(page); }
  expect(seen).toEqual({ requests: [], errors: [] });
});

test('vl-starters: text contrast is at least 4.5 on every screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const f of [SLUGS[0] + '.html', 'index.html']) {
    await page.goto(url(f));
    const low = await page.evaluate(() => {
      const rgb = c => c.match(/[\d.]+/g).map(Number);
      const lum = c => rgb(c).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const back = el => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor, v = rgb(c); if (v.length < 4 || v[3] > 0) return c; } return 'rgb(255, 255, 255)'; };
      const out = [];
      const screens = [...document.querySelectorAll('.screen')];
      for (const s of screens.length ? screens : [document.body]) {
        screens.forEach(x => { x.hidden = x !== s; });
        const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) {
          const el = n.parentElement;
          if (!n.textContent.trim() || el.closest('script,[hidden],.say')) continue;
          const [a, b] = [lum(getComputedStyle(el).color), lum(back(el))].sort((x, y) => y - x);
          if ((a + 0.05) / (b + 0.05) < 4.5) out.push(`${n.textContent.trim()} ${((a + 0.05) / (b + 0.05)).toFixed(2)}`);
        }
      }
      return out;
    });
    expect(low, f).toEqual([]);
  }
});
