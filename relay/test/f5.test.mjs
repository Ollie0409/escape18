/* PLAN v3 F5 in Node: DM3 (no Google in the live mode), DM4 (the privacy page names what the code does: services, the
   counts and their thresholds, retention, STATISCH_VIA), IF3 (a debrief file with sources for every lesson with the
   wedstrijd flag), DO7 with the debrief file, and the text rules for the new Dutch texts (no em or en dashes, no effect
   claims, short sentences, the concept markers). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import P from '../../live/core/protocol.js';
import Regie from '../../live/core/regie.js';
import { EXPORT_MIN, KEEP_MONTHS, MIN_ANSWERS, MIN_TEAMS } from '../src/tellingen.js';
import { headersFor } from '../bundle.mjs';

const read = (rel) => fs.readFileSync(new URL('../../' + rel, import.meta.url), 'utf8');
const CATALOG = JSON.parse(read('live/catalog.json'));
const text = (html) => html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const TEXTS = ['live/docs/privacy.html', 'live/docs/ict.html', 'live/docs/toegankelijkheid.html', 'live/docs/docentuitleg.html', 'live/docs/race-proef.html', 'docs/wedstrijdmodus/privacy-site-concept.md', 'docs/wedstrijdmodus/privacy-pilotscholen-race.md'];

test('DM3: no Google address and no research switch anywhere in live/', () => {
  const walk = (d) => fs.readdirSync(new URL('../../' + d, import.meta.url), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  for (const f of walk('live')) {
    const s = read(f);
    assert.ok(!/script\.google(usercontent)?\.com|googleapis/i.test(s), f + ' names Google');
  }
  assert.ok(!/research\s*:/.test(read('live/core/config.js')), 'no research endpoint in live/core/config.js');
  assert.ok(!/optResearch/.test(read('live/docent/index.html')), 'no research checkbox on the teacher screen');
  assert.ok(!/r=1/.test(read('live/core/catalog.js').replace(/\/\/.*$/gm, '')), 'the shell never builds a lesson URL with r=1');
  // The bundle gives every lesson folder a second CSP: connect-src 'self' (pilotpoort rule 7 checks the built bundle).
  const h = headersFor(['maandbudget']);
  assert.match(h, /^\/maandbudget\/\*\n  Content-Security-Policy: connect-src 'self'; form-action 'none'$/m);
});

test('DM4: the privacy page states the services, counts, thresholds and retention that the code uses', () => {
  const html = read('live/docs/privacy.html'), t = text(html);
  const toml = read('relay/wrangler.toml');
  const via = /^STATISCH_VIA = "(\w+)"$/m.exec(toml)[1];
  assert.equal(via, 'cloudflare');
  assert.match(html, new RegExp('data-statisch-via="' + via + '"'), 'variant A of the text belongs to STATISCH_VIA = cloudflare');
  const nums = Object.fromEntries([...html.matchAll(/data-telling="(\w+)">(\d+)</g)].map((m) => [m[1], Number(m[2])]));
  assert.deepEqual(nums, { mening: P.MIN_MENING, teams: MIN_TEAMS, export: EXPORT_MIN, maanden: KEEP_MONTHS, wissen: P.ENDED_TTL_MS / 60000, vangnet: P.HARD_TTL_MS / 3600000 });
  assert.equal(P.MIN_MENING, MIN_ANSWERS, 'the tap question counts from the same 5 as a question in the counts');
  for (const s of [
    'Cloudflare (een Amerikaans bedrijf). Cloudflare levert de pagina\'s van de live-modus',
    'GitHub (een Amerikaans bedrijf). GitHub host de gewone website van Escape 18.',
    'Leerlingen die meedoen met de QR-code of de korte link, komen niet bij GitHub.',
    'Google doet in de live-modus niet mee.',
    'De lesgegevens en de tellingen worden opgeslagen in de EU.',
    'als code van de optie',
    'In een telling staat geen klascode, geen teamnaam, geen school, geen plaats, geen dag en geen tijdstip.',
    'In een rustige week kan een telling van één les uit één klas komen. Aan een telling is niet te zien welke klas dat was.',
    'Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen.',
    'Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons.',
    'Rollen (voorstel voor de jurist)',
    'Concept, wacht op akkoord.'
  ]) assert.ok(t.includes(s), 'privacy.html misses: ' + s);
  const juristen = [...html.matchAll(/<li value="(\d+)">/g)].map((m) => Number(m[1]));
  assert.deepEqual(juristen, [1, 2, 3, 10], 'the four jurist questions of v3 6.6');
  for (const bad of ['AVG-proof', 'volledig anoniem', 'er wordt niets verwerkt', 'we slaan geen persoonsgegevens op', 'alles staat in de EU', 'goedgekeurd door']) assert.ok(!t.toLowerCase().includes(bad.toLowerCase()), 'v3 6.7: ' + bad);
  // The site concept says the same about services, counts and retention.
  const md = read('docs/wedstrijdmodus/privacy-site-concept.md');
  for (const s of ['Concept, wacht op akkoord', 'Wij vragen en bewaren geen namen of andere gegevens waarmee wij een leerling kunnen herkennen.', 'Google** doet in de live-modus niet mee',
    'In een rustige week kan een telling van één les uit één klas komen. Aan een telling is niet te zien welke klas dat was.', 'We bewaren de tellingen 12 maanden', 'minder dan 5 teams', 'minstens 5 lessen', 'Juristvragen']) assert.ok(md.includes(s), 'privacy-site-concept.md misses: ' + s);
});

test('F6 (control room 12 December 2026): the old sentence about the class is gone everywhere; no les mode in the texts', () => {
  const walk = (d) => fs.readdirSync(new URL('../../' + d, import.meta.url), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  for (const f of walk('live').concat(TEXTS)) {
    const s = read(f);
    assert.ok(!s.includes('Wij weten niet welke klas dat was'), f + ': the old sentence');
    assert.ok(!/Gewone les|gewone les met live meekijken/.test(s), f + ': the removed les mode');
  }
  const t = text(read('live/docs/privacy.html'));
  assert.ok(t.includes('De live-modus kent alleen de wedstrijd.'), 'privacy.html says there is only the wedstrijd');
  assert.ok(!t.includes('Testversie'), 'the paragraph about the test version is gone');
  // the old help page only forwards to the teacher guide (no outdated copy)
  const hulp = read('live/docent/hulp.html');
  assert.match(hulp, /http-equiv="refresh" content="0; url=\.\.\/docs\/docentuitleg\.html"/);
  assert.ok(text(hulp).length < 200, 'no help text of its own');
  assert.match(read('live/docent/index.html'), /href="\.\.\/docs\/docentuitleg\.html"/);
});

test('DM4: the A4 for school ICT names the domain, port 443, WebSocket with fallback, no accounts and no personal data', () => {
  const t = text(read('live/docs/ict.html'));
  for (const s of ['[domein, in te vullen bij de deploy]', 'HTTPS op poort 443', 'WebSocket', 'gewone korte HTTPS-verzoeken', 'zonder accounts', 'Geen accounts, geen cookies',
    'Nooit bewaard: namen, e-mailadressen, IP-adressen', 'geen Google in de live-modus', 'Open de live-modus op de computer aan het bord, niet in de browser van het digibord zelf.',
    'Wil uw school een verwerkersovereenkomst of meer uitleg over onze rol? Mail ons.', 'Netwerktest', 'Toegankelijkheid', 'Concept, wacht op akkoord.']) assert.ok(t.includes(s), 'ict.html misses: ' + s);
});

test('TO9: the accessibility statement starts with the sentence about the lessons and names tests, limits and contact', () => {
  const t = text(read('live/docs/toegankelijkheid.html'));
  assert.ok(t.includes('De lessen zelf zijn nog niet op toegankelijkheid getoetst. Deze verklaring gaat over de laag eromheen.'));
  for (const s of ['Wat we toetsen', 'Hoe en wanneer we toetsen', 'Bekende beperkingen', 'Contact', 'axe-core', '12 december 2026']) assert.ok(t.includes(s), s);
});

test('text rules for the new Dutch texts: no em or en dash, no dash as thought break, no effect claims, no school names', () => {
  const claims = /\b(bewezen|effectief|leerwinst|aantoonbaar|motiveert|stimuleert|leert meer|verbetert|werkt goed|helpt leerlingen|zorgt voor betere)\b/i;
  const files = TEXTS.concat(['live/nabespreking/maandbudget.json']);
  for (const f of files) {
    const s = f.endsWith('.json') ? read(f) : text(read(f));
    assert.ok(!/[–—]/.test(s), f + ': em or en dash');
    assert.ok(!/[A-Za-zÀ-ɏ] - [A-Za-zÀ-ɏ]/.test(s), f + ': dash as a thought break');
    const m = claims.exec(s);
    assert.ok(!m, f + ': effect claim "' + (m && m[0]) + '"');
    assert.ok(!/\b(college|lyceum|gymnasium|scholengemeenschap|montessori)\b/i.test(s), f + ': school name');
  }
});

test('B1: short sentences in the teacher guide, the statement and the debrief file', () => {
  const sentences = (s) => s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => /[a-z]/i.test(x));
  const words = (x) => x.split(/\s+/).filter((w) => /[A-Za-z0-9À-ɏ€]/.test(w)).length;
  for (const [f, max] of [['live/docs/docentuitleg.html', 25], ['live/docs/toegankelijkheid.html', 25], ['live/docs/ict.html', 30], ['live/docs/privacy.html', 40], ['live/docs/race-proef.html', 25]]) {
    // prose only: tables out, every list item, heading and paragraph ends a sentence
    const prose = text(read(f).replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<\/(li|h1|h2|h3|p|summary|caption)>/g, '. </$1>')).replace(/([.!?:;])\s*\./g, '$1');
    const ss = sentences(prose);
    const long = ss.filter((x) => words(x) > max);
    assert.deepEqual(long, [], f + ': sentences over ' + max + ' words');
    const avg = ss.reduce((a, x) => a + words(x), 0) / ss.length;
    assert.ok(avg <= 16, f + ': average ' + avg.toFixed(1) + ' words per sentence');
  }
  const nab = JSON.parse(read('live/nabespreking/maandbudget.json'));
  for (const [k, v] of Object.entries(nab.vragen)) {
    for (const s of [v.uitleg, v.vraag]) for (const x of sentences(s)) assert.ok(words(x) <= 18, k + ': "' + x + '" is long for B1');
  }
});

test('IF3: every lesson with the wedstrijd flag has a debrief file with a concept, a sentence, a question and a source per question', () => {
  const flagged = CATALOG.lessons.filter((l) => l.wedstrijd === true);
  assert.ok(flagged.length >= 1);
  for (const l of flagged) {
    const f = 'live/nabespreking/' + l.slug + '.json';
    assert.ok(fs.existsSync(new URL('../../' + f, import.meta.url)), l.slug + ': no debrief file');
    const nab = JSON.parse(read(f));
    assert.equal(nab.les, l.slug);
    assert.match(nab.gecontroleerd, /^\d{4}-\d{2}-\d{2}$/, 'check date');
    const qs = l.rooms.flatMap((r) => r.questions.map((q) => r.id + '/' + q));
    assert.deepEqual(Object.keys(nab.vragen).sort(), qs.slice().sort(), l.slug + ': one entry per question of the lesson');
    for (const [k, v] of Object.entries(nab.vragen)) {
      for (const field of ['begrip', 'uitleg', 'vraag']) assert.ok(typeof v[field] === 'string' && v[field].length > 3, k + '.' + field);
      assert.ok(v.bron === 'CONTROLEER' || (nab.bronnen[v.bron] && /^https:\/\//.test(nab.bronnen[v.bron].url) && /^\d{4}-\d{2}-\d{2}$/.test(nab.bronnen[v.bron].gelezen)), k + ': source ' + v.bron);
    }
    for (const b of Object.values(nab.bronnen)) assert.match(b.url, /^https:\/\/(www\.)?(rijksoverheid\.nl|nibud\.nl|wijzeringeldzaken\.nl|government\.nl|duo\.nl|belastingdienst\.nl|cbs\.nl)\//, 'only reliable public sources');
    assert.equal(nab.algemeen.length, 3);
  }
});

test('IF3: every first choice of a wedstrijd lesson is a one-letter option code (what the counts keep)', () => {
  for (const l of CATALOG.lessons.filter((x) => x.wedstrijd === true)) {
    const d = Regie.lessonData(read(l.slug + '/index.html'));
    for (const r of d.rooms) for (const q of r.questions) for (const o of q.options || []) assert.match(o[0], /^[a-z]$/, l.slug + ' ' + r.id + '/' + q.id + ' option ' + o[0]);
  }
});

test('DO7 with the debrief file: concept, sentence and question come from the file, with the source; without it from the lesson', () => {
  const l = CATALOG.lessons.find((x) => x.slug === 'maandbudget');
  const data = Regie.lessonData(read('maandbudget/index.html'));
  const nab = JSON.parse(read('live/nabespreking/maandbudget.json'));
  const qs = l.rooms.flatMap((r) => r.questions.map((q) => ({ room: r.id, q })));
  // 6 teams; 'buffer/waarvoor' and 'doel/apart' wrong for all, 'maandplan/check' wrong for 4 of 6
  const teams = [];
  for (let i = 0; i < 6; i++) {
    const t = { team: 'Team00000' + i, qs: {}, roomsDone: [], finished: false };
    qs.forEach(({ room, q }) => { const k = room + '/' + q; t.qs[k] = (k === 'buffer/waarvoor' || k === 'doel/apart' || (k === 'maandplan/check' && i < 4)) ? 0 : 2; });
    teams.push(t);
  }
  const d = Regie.debrief(teams, l.rooms, { data, nab });
  assert.equal(d.items.length, 3);
  assert.deepEqual(d.items.map((x) => x.room + '/' + x.q), ['buffer/waarvoor', 'doel/apart', 'maandplan/check']);
  assert.equal(d.items[0].concept, nab.vragen['buffer/waarvoor'].begrip);
  assert.equal(d.items[0].explain, nab.vragen['buffer/waarvoor'].uitleg);
  assert.equal(d.items[0].ask, nab.vragen['buffer/waarvoor'].vraag);
  assert.equal(d.items[0].bron, 'Wijzer in geldzaken');
  assert.equal(d.items[2].bron, null, 'CONTROLEER: no source shown until the content check');
  const old = Regie.debrief(teams, l.rooms, { data });
  assert.equal(old.items[0].concept, 'Waar een buffer voor is', 'without the file: the short label of the lesson');
  assert.equal(old.items[0].bron, null);
  const T = { qs: Object.fromEntries(qs.map(({ room, q }) => [room + '/' + q, room === 'buffer' ? 0 : 2])), roomsDone: [] };
  const b = Regie.boardDebrief(T, l.rooms, data, nab);
  assert.equal(b.items[0].concept, nab.vragen['buffer/waarvoor'].begrip);
  assert.equal(new Set(b.items.map((x) => x.ask)).size, b.items.length, 'never the same question twice');
});
