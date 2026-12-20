// Added 7 Dec 2026 (stacked on PR #96): three faults in the printed packs that the lesson factory reported itself.
// 1. No PDF in the repository shows a local build address (the vmbo pack printed http://127.0.0.1:8784//... on its answer sheet).
// 2. Every pack header "bladzijde n van N" has N = the real number of pages (Je eerste maand said "van 29" on 31 pages).
// 3. Blad 07 (Privacy in het kort, for the school's privacy officer) names what is kept in the words of privacy.html#bewaart, and for the
//    older engine (Je eerste maand, vmbo) only what that engine sends. Who sees the data and the role at Ja are unchanged.
import { test, expect } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/servers.mjs';

const SKIP = new Set(['.git', 'node_modules', 'test-results', 'playwright-report']);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => SKIP.has(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const PDFS = walk(REPO).filter(f => f.endsWith('.pdf'));
// The pilot packs are pilotpakket/<slug>.pdf; since 18 Dec 2026 the folder also holds the one-page route-18-spelleiderskaart.pdf (pilotafwijking 2), which is no pack.
const PACKS = fs.readdirSync(path.join(REPO, 'pilotpakket')).filter(f => f.endsWith('.pdf') && !f.endsWith('-spelleiderskaart.pdf') && !f.endsWith('-strookje.pdf')).map(f => path.join(REPO, 'pilotpakket', f));
const text = f => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
const pages = f => Number(execFileSync('pdfinfo', [f], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)/m)[1]);
const rel = f => path.relative(REPO, f);
const OLD_ENGINE = new Set(['eerste-maand.pdf']); // je-eerste-maand-vmbo: the pack of the lesson factory since v1.2 (concept-afwijking 9)

test('no PDF in the repository contains a local address (127.0.0.1 or localhost)', () => {
  expect(PDFS.length).toBeGreaterThan(100);
  const bad = [];
  for (const f of PDFS) {
    if (/127\.0\.0\.1|localhost/.test(text(f))) bad.push(rel(f) + ' (text)');
    if (/127\.0\.0\.1|localhost/.test(fs.readFileSync(f).toString('latin1'))) bad.push(rel(f) + ' (raw, e.g. a link)');
  }
  expect(bad).toEqual([]);
  // the vmbo pack is built at the site address, so a rebuild cannot bring a local address back
  const vmbo = fs.readFileSync(path.join(REPO, 'tools', 'lesfabriek', 'vmbo_pack_2026_12_05.py'), 'utf8');
  expect(vmbo).not.toMatch(/127\.0\.0\.1|localhost/);
  expect(vmbo).toContain("BASE = 'https://' + P.SITE");
  expect(text(path.join(REPO, 'pilotpakket', 'je-eerste-maand-vmbo.pdf')).replace(/\s+/g, ' ')).toContain('ollie0409.github.io/escape18/je-eerste-maand-vmbo/'); // since v1.2: pilotpack.py
});

test('pack header "bladzijde n van N": N is the real number of pages, one header per page', () => {
  let checked = 0;
  for (const f of PDFS) {
    const t = text(f), hs = [...t.matchAll(/bladzijde (\d+) van (\d+)/g)];
    if (!hs.length) continue;
    const n = pages(f);
    for (const h of hs) {
      expect(Number(h[2]), `${rel(f)}: "${h[0]}"`).toBe(n);
      expect(Number(h[1]), `${rel(f)}: "${h[0]}"`).toBeLessThanOrEqual(n);
    }
    if (PACKS.includes(f)) expect(hs.map(h => Number(h[1])), rel(f)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    checked++;
  }
  expect(checked).toBeGreaterThanOrEqual(21);
});

test('blad 07 (privacy for the school) lists what is kept per engine, in the words of privacy.html', () => {
  expect(PACKS).toHaveLength(21);
  const NEW = ['of het antwoord uiteindelijk goed was', 'hoe vaak het tweetal de kamersleutel probeerde (0 tot 2)',
    'per vraag welke optie het tweetal koos (een letter) en of het de extra vraag is die niet in de les zit', 'wat het lastigst was',
    'wat de docent nodig heeft om de les een tweede keer te geven', 'welke functies op school de les ook zouden willen',
    'of Olivier later per e-mail mag vragen om een zin als citaat te gebruiken'];
  const OLD = ['Welke les en welke versie;', "of de school voor extra's zou willen betalen en wie dat beslist",
    'of Olivier later per e-mail mag vragen om een zin als citaat te gebruiken', 'Bij Ja ook dat de klastimer start, met de gekozen kamers'];
  for (const f of PACKS) {
    const all = text(f).replace(/\s+/g, ' ');
    const i = all.indexOf('WAT BIJ JA WORDT BEWAARD'), j = all.indexOf('WAT NOOIT WORDT BEWAARD');
    expect(i, rel(f)).toBeGreaterThan(0);
    const list = all.slice(i, j), name = path.basename(f);
    if (OLD_ENGINE.has(name)) {
      for (const s of OLD) expect(list, name + ': ' + s).toContain(s);
      for (const s of NEW.filter(s => !OLD.includes(s))) expect(list, name + ' (older engine does not send it): ' + s).not.toContain(s);
      expect(list, name).not.toContain('en taal');
    } else {
      // Route 18 v1.2 (factcheck 18 Dec 2026, E1): no room key; per case the seconds, at the cabinet whether it opened
      // Verzekerd v1.2 (concept-afwijking 8) runs on the same zaken engine: the same words
      // the vmbo and mbo lessons v1.2 (concept-afwijking 9 and 10) too
      const zaken = ['route-18.pdf', 'verzekerd.pdf', 'je-eerste-maand-vmbo.pdf', 'eerste-bijbaan-mbo.pdf'].includes(name);
      for (const s of NEW) expect(list, name + ': ' + s).toContain(zaken && s.includes('kamersleutel') ? 'Per zaak: seconden. Bij de archiefkast: seconden en of hij openging.' : s);
      if (zaken) expect(list, name).not.toContain('kamersleutel');
      expect(list, name).not.toContain("extra's zou willen betalen");
    }
    expect(list, name).not.toContain('Ik ga dit geven');
    // unchanged until Olivier decides (audit privacy 1 and 11)
    expect(all, name).toContain('Alleen ik zie alle gegevens.');
    expect(all, name).toContain('is zelf verwerkingsverantwoordelijke voor de antwoorden die een klas deelt');
  }
});
