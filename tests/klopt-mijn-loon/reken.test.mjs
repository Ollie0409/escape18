// Klopt mijn loon?: de rekenregels tegen de officiële tabel. Draaien: node --test tests/klopt-mijn-loon/reken.test.mjs
// De regels komen uit de pagina zelf (blok REKEN-BEGIN tot REKEN-EIND), zodat test en pagina niet uit elkaar lopen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../../klopt-mijn-loon/index.html', import.meta.url), 'utf8');
const blok = html.slice(html.indexOf('/* REKEN-BEGIN'), html.indexOf('/* REKEN-EIND */'));
const { MIN, check, leesGetal, bericht, euro } = new Function(blok + '\nreturn { MIN, check, leesGetal, bericht, euro };')();

// Overgetypt uit de Staatscourant (2026, 38817 en 2026, 16505), niet uit de pagina
const STCRT_2027 = [[21, 100, '15,29'], [20, 87.5, '13,38'], [19, 75, '11,47'], [18, 62.5, '9,56'], [17, 50, '7,65'], [16, 40, '6,12'], [15, 30, '4,59']];
const STCRT_2026 = [[21, 100, '14,99'], [20, 80, '11,99'], [19, 60, '8,99'], [18, 50, '7,50'], [17, 39.5, '5,92'], [16, 34.5, '5,17'], [15, 30, '4,50']];
const BBL_2026 = [[20, 61.5, '9,22'], [19, 52.5, '7,87'], [18, 45.5, '6,82']];
const ct = s => Math.round(Number(s.replace(',', '.')) * 100), k = c => (c / 100).toFixed(2).replace('.', ',');
const uit = v => check({ per: '2027', ...v }).uitslag;

test('bedragen op de pagina zijn de officiële bedragen, en volgen uit percentage maal volwassen minimum', () => {
  for (const [tabel, jaar, vol] of [[STCRT_2027, '2027', 1529], [STCRT_2026, '2026', 1499], [BBL_2026, 'bbl', 1499]])
    for (const [l, pct, bedrag] of tabel) {
      assert.equal(MIN[jaar][l], ct(bedrag), `${jaar} ${l}`);
      assert.equal(Math.round(vol * pct / 100 + 1e-9), ct(bedrag), `${jaar} ${l}: ${pct}%`);
    }
  // De zichtbare tabel zegt hetzelfde
  for (const [l, , nieuw] of STCRT_2027) {
    const oud = STCRT_2026.find(x => x[0] === l)[2];
    assert.ok(html.includes(`<tr><th scope="row">${l === 21 ? '21 en ouder' : l}</th><td>€&nbsp;${oud}</td><td>€&nbsp;${nieuw}</td></tr>`), `rij ${l}`);
  }
});

test('alle leeftijden: precies het minimum is goed, een cent minder lijkt te laag', () => {
  for (const [tabel, per] of [[STCRT_2027, '2027'], [STCRT_2026, '2026']])
    for (const [l, , bedrag] of tabel) {
      assert.equal(uit({ lft: l, per, uurloon: bedrag }), 'goed', `${per} ${l}`);
      const onder = check({ lft: l, per, uurloon: k(ct(bedrag) - 1) });
      // Eind 2026 kan een bbl'er van 18 tot en met 20 een lager minimum hebben: dan hangt het ervan af
      assert.equal(onder.uitslag, per === '2026' && l >= 18 && l <= 20 ? 'hangt' : 'laag', `${per} ${l} min een cent`);
    }
  for (const [l, , bedrag] of BBL_2026) {
    const r = check({ lft: l, per: '2026', uurloon: bedrag });
    assert.equal(r.uitslag, 'hangt'); assert.equal(r.alleenBbl, true);
    assert.equal(uit({ lft: l, per: '2026', uurloon: k(ct(bedrag) - 1) }), 'laag');
    assert.equal(uit({ lft: l, uurloon: bedrag }), 'laag', 'in 2027 bestaat het bbl-bedrag niet meer');
    assert.equal(check({ lft: l, per: '2027', uurloon: bedrag }).herken, 'bbl');
  }
});

test('jarig in de periode', () => {
  // 18 geworden in januari 2027. Eén uurloon van 7,65 (17 jaar): genoeg vóór, niet vanaf de verjaardag
  assert.equal(uit({ lft: 18, jarig: true, uurloon: '7,65' }), 'hangt');
  assert.equal(uit({ lft: 18, jarig: true, uurloon: '7,64' }), 'laag');
  assert.equal(uit({ lft: 18, jarig: true, uurloon: '9,56' }), 'goed');
  assert.equal(uit({ lft: 18, uurloon: '7,65' }), 'laag');
  assert.equal(check({ lft: 18, per: '2027', uurloon: '7,65' }).herken, 'leeftijd');
  // 40 uur, 30 vanaf de verjaardag: 10 x 7,65 + 30 x 9,56 = 363,30
  const v = { lft: 18, jarig: true, uren: '40', na: '30' };
  assert.equal(uit({ ...v, bruto: '363,30' }), 'goed');
  const r = check({ ...v, per: '2027', bruto: '306,00' });
  assert.equal(r.uitslag, 'laag', 'met de uren erbij is het geen vraag meer'); assert.equal(Math.round(r.verschil * r.uren), 5730);
  assert.equal(uit({ ...v, na: '0', bruto: '306,00' }), 'goed', 'alle uren vóór de verjaardag');
  assert.equal(uit({ ...v, na: '40', bruto: '382,40' }), 'goed'); assert.equal(uit({ ...v, na: '', bruto: '306,00' }), 'hangt');
  assert.equal(check({ ...v, per: '2027', na: '41', bruto: '306' }).veld, 'na');
  // 15 geworden: voor 14 jaar bestaat geen minimum, dus nooit zomaar "te laag"
  assert.equal(uit({ lft: 15, jarig: true, uurloon: '4,00' }), 'hangt');
  // 21 geworden
  assert.equal(uit({ lft: 21, jarig: true, uurloon: '13,38' }), 'hangt');
});

test('strook over oud en nieuw, ook per vier weken', () => {
  assert.equal(uit({ lft: 18, per: 'beide', uurloon: '7,50' }), 'hangt');
  assert.equal(uit({ lft: 18, per: 'beide', uurloon: '9,56' }), 'goed');
  assert.equal(uit({ lft: 17, per: 'beide', uurloon: '5,91' }), 'laag');
  // Vier weken van 16 uur = 64 uur, waarvan 8 in januari: 56 x 5,92 + 8 x 7,65 = 392,72 (17 jaar)
  assert.equal(uit({ lft: 17, per: 'beide', bruto: '392,72', uren: '64', na: '8' }), 'goed');
  assert.equal(uit({ lft: 17, per: 'beide', bruto: '378,88', uren: '64', na: '8' }), 'laag');
  assert.equal(uit({ lft: 17, per: 'beide', bruto: '378,88', uren: '64' }), 'hangt', 'zonder uren in januari weten we het niet');
  // Bbl van 18: 56 x 6,82 + 8 x 9,56 = 458,40 kan kloppen, een cent per uur minder niet
  assert.equal(uit({ lft: 18, per: 'beide', bruto: '458,40', uren: '64', na: '8' }), 'hangt'); assert.equal(uit({ lft: 18, per: 'beide', bruto: '457,70', uren: '64', na: '8' }), 'laag');
  // Vier weken helemaal in 2027
  assert.equal(uit({ lft: 17, bruto: '489,60', uren: '64' }), 'goed'); assert.equal(uit({ lft: 17, bruto: '378,88', uren: '64' }), 'laag');
  assert.equal(check({ lft: 18, per: 'beide', jarig: true, uurloon: '6,00' }).wissel, 'allebei');
  assert.equal(uit({ lft: 18, per: 'beide', jarig: true, uurloon: '5,91' }), 'laag');
});

test('afronding: een loonstrook die op centen afrondt, is niet te laag', () => {
  for (const [l, , bedrag] of STCRT_2027) for (const uren of [1, 7.25, 21.67, 38.5, 64, 151.67]) {
    const bruto = Math.round(ct(bedrag) * uren) / 100;
    assert.equal(uit({ lft: l, bruto: String(bruto).replace('.', ','), uren: String(uren).replace('.', ',') }), 'goed', `${l} jaar, ${uren} uur`);
  }
  assert.equal(uit({ lft: 18, uurloon: '9,5563' }), 'goed');
});

test('invoer: komma, punt, euroteken, duizendtallen, uren met minuten', () => {
  for (const [s, n] of [['9,56', 9.56], ['9.56', 9.56], ['€ 9,56', 9.56], ['€\u00a09,56', 9.56], [' 9,5 ', 9.5], ['1.234,56', 1234.56], ['1,234.56', 1234.56], ['1.234', 1234], ['382,40', 382.4], ['9,56 euro', 9.56], ['300,-', 300], ['0,95', 0.95]])
    assert.equal(leesGetal(s), n, s);
  assert.equal(leesGetal('38:30', true), 38.5); assert.ok(Number.isNaN(leesGetal('38:30'))); assert.equal(leesGetal('40 uur', true), 40);
  for (const s of ['', ' ', 'abc', '-5', '9,56,1', '9..5', '1e3', null, undefined]) assert.ok(Number.isNaN(leesGetal(s)), String(s));
});

test('fouten in plaats van een uitslag: nul uren, leeg, geen uurloon, niets gekozen', () => {
  const veld = v => check({ lft: 18, per: '2027', ...v }).veld;
  assert.equal(veld({ bruto: '300', uren: '0' }), 'uren'); assert.equal(veld({ bruto: '300', uren: '' }), 'uren'); assert.equal(veld({ bruto: '0', uren: '10' }), 'bruto');
  assert.equal(veld({ uurloon: '' }), 'uurloon'); assert.equal(veld({ uurloon: '0' }), 'uurloon'); assert.equal(veld({ uurloon: '382,40' }), 'uurloon');
  assert.equal(veld({ bruto: '300', uren: '800' }), 'uren'); assert.equal(veld({ bruto: '3000', uren: '4' }), 'uren');
  assert.equal(veld({ lft: '', uurloon: '9' }), 'lft'); assert.equal(veld({ lft: 14, uurloon: '9' }), 'lft'); assert.equal(veld({ per: '', uurloon: '9' }), 'per');
});

test('bericht: kort, zonder beschuldiging, met het juiste bedrag', () => {
  const gevallen = [
    { lft: 18, per: '2027', uurloon: '7,50' }, { lft: 21, per: '2027', uurloon: '14,99' }, { lft: 16, per: '2026', uurloon: '5,00' }, { lft: 19, per: '2026', uurloon: '7,87' },
    { lft: 18, per: '2027', jarig: true, uurloon: '7,65' }, { lft: 18, per: 'beide', uurloon: '7,50' }, { lft: 18, per: 'beide', jarig: true, uurloon: '7,50' },
    { lft: 17, per: '2027', bruto: '296', uren: '40' }, { lft: 18, per: '2027', jarig: true, bruto: '306', uren: '40', na: '30' }];
  for (const v of gevallen) {
    const r = check(v), t = bericht(r);
    assert.notEqual(r.uitslag, 'goed');
    assert.ok(t.split(/\s+/).length <= 65, `${t.split(/\s+/).length} woorden: ${t}`);
    assert.doesNotMatch(t, /overtre|illegaal|strafbaar|verplicht|boete|recht op|onderbeta|undefined|NaN|[\u2013\u2014]/i);
    assert.match(t, /Wil je het nakijken\? Alvast bedankt!$/);
  }
  assert.ok(bericht(check(gevallen[0])).includes(euro(956))); assert.ok(bericht(check(gevallen[7])).includes(`${euro(740)} bruto per uur (${euro(29600)} voor 40 uur)`));
});

test('pagina: geen opslag, geen netwerk, geen gedachtestreepjes, noindex, geen beschuldigende woorden', () => {
  assert.doesNotMatch(html, /[\u2013\u2014]/); assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html, /localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|<script src|<link rel="stylesheet"/);
  assert.match(html, /default-src 'none'/); assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html.replace(/<footer[\s\S]*<\/footer>/, ''), /overtreedt|strafbaar|illegaal|houdt zich niet aan de wet/i);
});
