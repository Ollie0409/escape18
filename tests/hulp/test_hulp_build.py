"""Tests voor tools/hulp_build.py (18 Hulp, formaatspec v1.1).

  python3 -m unittest discover -s tests/hulp -v

Elke map tests/hulp/kapot/P<nr>/ bevat alleen de bestanden die afwijken van hulp/voorbeeld-inhoud/,
plus soms args.txt met extra opties. De test legt die over een kopie van het voorbeeld en verwacht
dat de build precies die ene code meldt (als fout of waarschuwing).
"""
import io
import shutil
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tools'))
import hulp_build  # noqa: E402

VOORBEELD = REPO / 'hulp' / 'voorbeeld-inhoud'
KAPOT = REPO / 'tests' / 'hulp' / 'kapot'
VANDAAG = '2026-12-12'
WAARSCHUWINGEN = {'P20', 'P24', 'P25'}


def draai(inhoud, extra=()):
    uit, fout = io.StringIO(), io.StringIO()
    with redirect_stdout(uit), redirect_stderr(fout):
        code = hulp_build.main(['--inhoud', str(inhoud), '--controleer', '--repo-modus', '--vandaag', VANDAAG, *extra])
    regels = [r for r in uit.getvalue().splitlines() if r.strip()]
    codes = {r.split()[1] if r.startswith('WAARSCHUWING') else r.split()[0] for r in regels}
    return code, codes, regels


class VoorbeeldTest(unittest.TestCase):
    def test_voorbeeld_slaagt_zonder_meldingen(self):
        code, codes, regels = draai(VOORBEELD)
        self.assertEqual(code, 0, regels)
        self.assertEqual(codes, set(), regels)

    def test_json_uitvoer(self):
        with tempfile.TemporaryDirectory() as tmp:
            uit = Path(tmp) / 'data.json'
            with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
                code = hulp_build.main(['--inhoud', str(VOORBEELD), '--repo-modus', '--vandaag', VANDAAG, '--uit', str(uit)])
            self.assertEqual(code, 0)
            self.assertIn('voorbeeld-incasso', uit.read_text(encoding='utf-8'))

    def test_alle_poorten_hebben_een_kapot_voorbeeld(self):
        self.assertEqual(sorted(p.name for p in KAPOT.iterdir()), ['P%02d' % n for n in range(1, 27)])


class PoortTest(unittest.TestCase):
    pass


def maak_test(map_):
    def test(self):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            extra = []
            for bestand in map_.rglob('*'):
                if bestand.is_file():
                    if bestand.name == 'args.txt':
                        extra = bestand.read_text().split()
                        continue
                    rel = bestand.relative_to(map_)
                    (doel / rel).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(bestand, doel / rel)
            code, codes, regels = draai(doel, extra)
            self.assertEqual(codes, {map_.name}, regels)
            self.assertEqual(code, 0 if map_.name in WAARSCHUWINGEN else 1, regels)
    return test


for _map in sorted(KAPOT.iterdir()):
    setattr(PoortTest, 'test_%s' % _map.name, maak_test(_map))


BRIEF = 'brieven/voorbeeld-incasso.md'
BEGRIP = 'begrippen/incassokosten.md'
ROUTE = 'routes/echt-of-nep.md'
# Regressies uit de Opus-review van 12 december: (naam, bestand, oud, nieuw, verwachte codes).
REGRESSIES = [
    ('regelafbreking_in_begrip_mag', BEGRIP, 'rekening als je', 'rekening\nals je', set()),
    ('citaat_lekt_niet', ROUTE, '> "Ik wil weten of uw bericht echt is." [c:advies]',
     '> "Ik wil weten of uw bericht echt is." [c:advies]\nBel uw bank. [c:advies]', {'P13'}),
    ('citaat_zonder_aanhalingstekens', ROUTE, '> "Ik wil weten of uw bericht echt is." [c:advies]',
     '> Ik wil weten of het echt is. [c:advies]', {'P21'}),
    ('lege_tag', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Klik niet op een betaallink. [c:]', {'P02'}),
    ('alleen_een_tag', BRIEF, 'Twijfel je? Vraag advies bij {hulp:voorbeeldhulp}. [c:advies]', '[c:advies]', {'P01'}),
    ('tag_midden_in_zin', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Klik niet [c:advies] op een betaallink. [c:advies]', {'P21'}),
    ('hoofdletter_tag', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Klik niet op een betaallink. [C:advies]', {'P01', 'P21'}),
    ('telefoon_met_streepjes', BRIEF, 'Het gaat over een rekening die nog openstaat. [c:vb-c1]',
     'Bel 0800-8115 over een rekening die nog openstaat. [c:vb-c1]', {'P14'}),
    ('jaartal_is_geen_telefoon', BRIEF, 'Die kosten zijn minimaal 40 euro. [c:vb-c4]', 'In 2026 zijn de kosten minimaal 40 euro. [c:vb-c4]', set()),
    ('lege_sectie', BRIEF, 'Twijfel je? Vraag advies bij {hulp:voorbeeldhulp}. [c:advies]', '', {'P15'}),
    ('ongeldige_stand_datum', BRIEF, 'stand 2026-12-12', 'stand 2026-02-30', {'P06'}),
    ('vet_mag_niet', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Klik **niet** op een betaallink. [c:advies]', {'P21'}),
    ('u_bocht_is_geen_u_vorm', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Maak geen U-bocht bij een betaallink. [c:advies]', set()),
    ('eur_is_bedrag', BRIEF, '| vb-c4 | Minimaal 40 euro incassokosten | KLOPT | VB1 | stand 2026-12-12 |',
     '| vb-c4 | Minimaal EUR 40 incassokosten | KLOPT | VB1 | tijdloos |', {'P07'}),
    ('afzender_ondertitel_te_lang', 'afzenders.yaml', 'Een bureau dat een rekening int.', 'Een bureau dat voor een ander bedrijf een open rekening int.', {'P21'}),
    ('afzender_onbekend', 'afzenders.yaml', 'id: "incassobureau"', 'id: "bank"', {'P21'}),
    ('meer_uitleg_op_verkeerde_plek', BRIEF, '## Meer uitleg', '## Claims\n\n## Meer uitleg', {'P21', 'P15'}),
    ('elke_week_is_advies', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Kijk elke week naar je post. [c:advies]', set()),
    ('niet_te_verifieren_ongebruikt_mag', BRIEF, '| vb-c9 |', '| vb-c10 | Een open punt | NIET TE VERIFIËREN | VB1 | stand 2026-12-12 | | |\n| vb-c9 |', set()),
    ('hulp_met_twee_bronnen', 'hulp.json', '"bron": "VB3",', '"bron": "VB3, VB1",', set()),
    ('maand_in_advies', BRIEF, 'Klik niet op een betaallink. [c:advies]', 'Betaal voor eind januari. [c:advies]', {'P09'}),
]


class RegressieTest(unittest.TestCase):
    pass


def maak_regressie(bestand, oud, nieuw, verwacht):
    def test(self):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            tekst = (doel / bestand).read_text(encoding='utf-8')
            self.assertIn(oud, tekst)
            (doel / bestand).write_text(tekst.replace(oud, nieuw, 1), encoding='utf-8')
            code, codes, regels = draai(doel)
            self.assertEqual(codes, verwacht, regels)
    return test


for _naam, _b, _o, _n, _v in REGRESSIES:
    setattr(RegressieTest, 'test_%s' % _naam, maak_regressie(_b, _o, _n, _v))


class RepoModusTest(unittest.TestCase):
    def test_hulp_met_echt_nummer_in_repo(self):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            p = doel / 'hulp.json'
            p.write_text(p.read_text().replace('{"kanaal": "formulier", "waarde": "https://example.org/formulier"}',
                                               '{"kanaal": "telefoon", "waarde": "0800 8115"}'))
            code, codes, regels = draai(doel)
            self.assertEqual(codes, {'P18'}, regels)



class P25Test(unittest.TestCase):
    def test_p25_blokkeert_productie_niet(self):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            shutil.copytree(KAPOT / 'P25', doel, dirs_exist_ok=True)
            b = hulp_build.Build(doel, productie=True, repo_modus=True, vandaag=hulp_build.datum(VANDAAG))
            r = b.draai()
            self.assertNotIn('P25', {c for c, _, _ in r.fouten})
            self.assertIn('P25', {c for c, _, _ in r.waarschuwingen})


class VooruitTest(unittest.TestCase):
    """--vooruit ziet ook claims met een periode die afloopt, niet alleen geldig_tot (les van inhoud v4.5)."""

    def test_claim_met_jaar_verloopt(self):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            brief = doel / 'brieven' / 'voorbeeld-incasso.md'
            tekst = brief.read_text(encoding='utf-8')
            self.assertIn('| stand 2026-12-12 |', tekst)
            brief.write_text(tekst.replace('| stand 2026-12-12 |', '| 2026 |', 1), encoding='utf-8')
            code, _, regels = draai(doel, ['--vandaag', '2026-12-17', '--vooruit', '30'])
            self.assertEqual(code, 0, regels)
            self.assertIn('periode 2026 is voorbij', ' '.join(regels))
            _, _, kort = draai(doel, ['--vandaag', '2026-12-17', '--vooruit', '5'])
            self.assertNotIn('VERLOOPT', ' '.join(kort))


class EchteHulpTest(unittest.TestCase):
    """P26: hulplijnen (113 en andere) staan alleen op de vaste pagina route/echte-hulp, en daar staat elke hulplijn."""

    def bouw(self, wijzig):
        with tempfile.TemporaryDirectory() as tmp:
            doel = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, doel)
            wijzig(doel)
            return draai(doel, [])

    @staticmethod
    def vervang(rel, *paren):
        def doe(doel):
            p = doel / rel
            s = p.read_text(encoding='utf-8')
            for a, b in zip(paren[::2], paren[1::2]):
                assert a in s, a
                s = s.replace(a, b, 1)
            p.write_text(s, encoding='utf-8')
        return doe

    def test_onderwerp_buiten_de_pagina(self):
        for woord in ('Praat met 113.', 'Denk je aan zelfmoord? Praat erover.'):
            _, codes, regels = self.bouw(self.vervang('routes/echt-of-nep.md', 'kijk daar. [c:advies]', 'kijk daar. [c:advies] %s [c:vb-c1]' % woord))
            self.assertEqual(codes, {'P26'}, regels)
        _, codes, regels = self.bouw(self.vervang('routes/echt-of-nep.md', 'kijk daar. [c:advies]', 'kijk daar. [c:advies] Dat kost 113 euro. [c:vb-c4]'))
        self.assertEqual(codes, set(), regels)

    def test_hulplijn_ontbreekt_op_de_pagina(self):
        _, codes, regels = self.bouw(self.vervang('routes/echte-hulp.md', ' Praat met {hulp:voorbeeldlijn}. [c:advies]', '', 'Je mag ook eerst iets typen bij {hulp:voorbeeldlijn}. [c:advies]', 'Wacht niet. [c:advies]'))
        self.assertEqual(codes, {'P26'}, regels)

    def test_pagina(self):
        """De pagina komt uit tools/echte_hulp.json (geverifieerd), ook in de voorbeeldbuild: nooit een verzonnen lijn."""
        s = (REPO / 'hulp' / 'route/echte-hulp/index.html').read_text(encoding='utf-8')
        self.assertNotIn('voorbeeldlijn', s.lower())
        self.assertNotRegex(s, r'(?i)lijn \(verzonnen\)')
        for lid, tel in (('lijn-113', 'tel:113'), ('kindertelefoon', 'tel:08000432'), ('in-je-bol', 'tel:08000450'), ('geldfit', 'tel:08008115')):
            self.assertEqual(s.count('id="%s"' % lid), 1, lid)
            self.assertIn('href="%s"' % tel, s)
        self.assertIn('href="tel:112"', s)
        for p in (REPO / 'hulp').rglob('index.html'):
            self.assertIn('Kijk bij Echte hulp</a>', p.read_text(encoding='utf-8'), p)
        self.assertIn('href="../route/echte-hulp/"', (REPO / 'hulp' / 'gratis-hulp/index.html').read_text(encoding='utf-8'))

    def test_bouwfout_bij_verzonnen_of_ongecontroleerde_lijn(self):
        import copy
        import datetime as dt
        import echte_hulp
        goed = echte_hulp.laad()
        self.assertEqual(echte_hulp.controleer(goed, dt.date(2026, 12, 19)), [])
        x = copy.deepcopy(goed)
        x['lijnen']['kindertelefoon']['naam'] = 'Voorbeeldlijn (verzonnen)'
        self.assertIn('E05', {r.split()[0] for r in echte_hulp.controleer(x, dt.date(2026, 12, 19))})
        x = copy.deepcopy(goed)
        x['lijnen']['kindertelefoon']['contact'][0]['tijden'] = 'Elke dag van 10.00 tot 21.00 uur.'
        self.assertIn('E04', {r.split()[0] for r in echte_hulp.controleer(x, dt.date(2026, 12, 19))})
        x = copy.deepcopy(goed)
        x['bronnen']['kt-home']['url'] = 'https://www.voorbeeldsite.nl/'
        self.assertTrue({'E03', 'E05'} & {r.split()[0] for r in echte_hulp.controleer(x, dt.date(2026, 12, 19))})
        self.assertIn('E06', {r.split()[0] for r in echte_hulp.controleer(goed, dt.date(2027, 7, 1))})
        self.assertIn('E06', {r.split()[0] for r in echte_hulp.controleer(goed, dt.date(2026, 12, 19), dt.date(2027, 7, 31))})
        uit = {'route/echte-hulp/index.html': '<p>leeg</p>', 'route/x/index.html': '<a>Voorbeeldlijn (verzonnen)</a>'}
        codes = echte_hulp.controleer_uitvoer(uit, goed)
        self.assertTrue(any('mist de lijn' in r for r in codes) and any('verzonnen hulplijn' in r for r in codes), codes)


class HtmlTest(unittest.TestCase):
    """De gecommitte pagina's in hulp/ zijn precies wat de build maakt, en elke interne link bestaat."""
    GEMAAKT = ['index.html', 'hulp.css', 'checklist.js', 'app.js', 'sw.js', 'manifest.webmanifest', 'icoon.svg', 'icoon-192.png', 'icoon-512.png', 'icoon-maskable-512.png', 'apple-touch-icon.png', 'zoek.js', 'agenda.js', 'gemeente.js', 'zoek/index.html',
               'gratis-hulp/index.html', 'afzender/incassobureau/index.html',
               'brief/voorbeeld-incasso/index.html', 'route/echt-of-nep/index.html', 'route/echte-hulp/index.html', 'checklist/index.html']

    def test_opnieuw_bouwen_geeft_geen_verschil(self):
        with tempfile.TemporaryDirectory() as tmp:
            with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
                code = hulp_build.main(['--inhoud', str(VOORBEELD), '--repo-modus', '--vandaag', VANDAAG, '--html', tmp])
            self.assertEqual(code, 0)
            nieuw = sorted(str(p.relative_to(tmp)) for p in Path(tmp).rglob('*') if p.is_file())
            self.assertEqual(nieuw, sorted(self.GEMAAKT))
            for rel in nieuw:
                self.assertEqual((Path(tmp) / rel).read_bytes(), (REPO / 'hulp' / rel).read_bytes(), rel)

    def test_links_en_regels_van_de_paginas(self):
        import re
        for rel in self.GEMAAKT:
            if not rel.endswith('.html'):
                continue
            pad = REPO / 'hulp' / rel
            s = pad.read_text(encoding='utf-8')
            self.assertIn('<html lang="nl">', s)
            self.assertIn('<meta name="robots" content="noindex">', s)
            self.assertIn('Voorbeeld: verzonnen tekst', s)
            scripts = re.findall(r'<script[^>]*>', s)
            p = '../' * rel.count('/')
            av = re.search(r'hulp\.css\?v=([0-9a-f]{10})"', s).group(1)
            verwacht = ['<script src="%sapp.js?v=%s" defer>' % (p, av)] + (
                ['<script src="../checklist.js?v=%s" defer>' % av] if rel == 'checklist/index.html' else
                ['<script src="../zoek.js?v=%s" defer>' % av] if rel == 'zoek/index.html' else
                ['<script src="../../agenda.js?v=%s" defer>' % av, '<script src="../../gemeente.js?v=%s" defer>' % av]
                if rel.startswith('brief/') else ['<script src="../gemeente.js?v=%s" defer>' % av] if rel == 'gratis-hulp/index.html' else
                ['<script src="zoek.js?v=%s" defer>' % av] if rel == 'index.html' else [])
            self.assertEqual(scripts, verwacht, rel)
            main = s[s.index('<main id="inhoud">'):]
            self.assertTrue(main.startswith('<main id="inhoud">\n<div class="balk" id="verouderd"'), rel)
            self.assertIn("worker-src 'self'; manifest-src 'self'", s, rel)
            self.assertEqual(len(re.findall(r'<div class="balk" id="verouderd" role="note" data-geldig-tot="\d{4}-\d{2}-\d{2}" hidden>', s)), 1, rel)
            self.assertIsNone(re.search(r'(src|href)="(https?:)?//(?!example\.org/)', s.replace('href="https://', 'href="X')), rel)
            for href in re.findall(r'(?:href|src)="([^"]+)"', s):
                if re.match(r'^(https?:|mailto:|tel:)', href):
                    continue
                doel, _, frag = href.split('?')[0].partition('#') if '?' in href else href.partition('#')
                bestand = (pad.parent / doel).resolve() if doel else pad
                if bestand.is_dir():
                    bestand = bestand / 'index.html'
                self.assertTrue(bestand.exists(), '%s: %s' % (rel, href))
                if frag:
                    self.assertIn('id="%s"' % frag, bestand.read_text(encoding='utf-8'), '%s: %s' % (rel, href))
            for t in hulp_build.STREEPJES:
                self.assertNotIn(t, s, rel)
            self.assertIn('Onze hostingpartij kan technische gegevens, zoals je IP-adres, kort bewaren.', s, rel)
            self.assertIn('Stuur geen foto of gegevens van je brief mee.', s, rel)
            self.assertIn('class="merk"', s, rel)
            self.assertNotRegex(re.search(r'<title>(.*?)</title>', s).group(1), r'\.$', rel)


if __name__ == '__main__':
    unittest.main()
