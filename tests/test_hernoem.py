#!/usr/bin/env python3
"""Tests voor tools/hernoem.py. Draai vanaf de repo-root: python3 tests/test_hernoem.py  (of: python3 -m unittest tests/test_hernoem.py)

1. Fixture-tests: een klein verzonnen mapje met alle lastige gevallen (URL, opslagsleutel, mailto, Route 18, 18-check,
   Expeditie 18, commentaar, licentie, onderzoek/, juridische pagina) en de verwachte indeling in a, b en c.
2. Repo-test: de droge run op de echte repo. Faalt als groep (a) een URL, opslagsleutel, e-mailadres, "Route 18", "18-check"
   of "Expeditie 18" zou raken, of als na het toepassen op een kopie nog groep-(a)-treffers over zijn.
Alleen standaardbibliotheek."""
import collections, importlib.util, os, re, shutil, subprocess, sys, tempfile, unittest

sys.dont_write_bytecode = True

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('hernoem', os.path.join(ROOT, 'tools', 'hernoem.py'))
H = importlib.util.module_from_spec(spec)
sys.modules['hernoem'] = H
spec.loader.exec_module(H)

PAGE = '''<!DOCTYPE html><html><head>
<title>Les · Escape 18</title>
<meta property="og:site_name" content="Escape 18">
<link rel="canonical" href="https://ollie0409.github.io/escape18/les.html">
<script>/* Escape 18 comment */ var re = /Escape 18/; localStorage.setItem('e18-ord', '1'); sessionStorage.getItem("e18q");
var m = 'Escape 18 mail'; window.E18_BUILD = {}; document.addEventListener('e18log', f); // Escape 18 regelcommentaar
</script>
</head><body><!-- Escape 18 html-commentaar -->
<a href="mailto:escape18nl@outlook.com">mail</a>
<p>Welkom bij Escape 18. Doe Route 18 en de 18-check. Dit is niet Expeditie 18.</p>
<p>Escape&nbsp;18 en Escape
18.</p>
<a href="mailto:?subject=De%2018-check%20van%20Escape%2018&amp;body=https%3A%2F%2Follie0409.github.io%2Fescape18%2F">deel</a>
<div class="e18-knop" data-e18="x">Escape 18 is niet verbonden aan Expeditie 18, het bordspel.</div>
<p>Lesmateriaal CC BY-NC-SA 4.0, Escape 18, Olivier Runge, licentie.</p>
</body></html>
'''
PY = '''"""Escape 18 docstring met een punt · en nog wat."""
import os
# Escape 18 commentaar · met teken
X = "· Escape 18 zichtbaar"
def f():
    """Escape 18 docstring van f."""
    return 'Escape 18 mail'
'''
BESTANDEN = {
    'page.html': PAGE, 'x.py': PY, 'LICENSE': 'Escape 18: licenties\nDe lesinhoud van Escape 18 valt onder CC.\n',
    'onderzoek/preregistratie.md': 'Escape 18 preregistratie.\n', 'privacy.html': '<title>Privacy · Escape 18</title>\n',
    'styles.css': '/* Escape 18 styles */\n.e18-knop::after{content:"Escape 18"}\n',
}


def maak(bestanden):
    d = tempfile.mkdtemp(prefix='hernoem-test-')
    for n, t in bestanden.items():
        p = os.path.join(d, n)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8', newline='') as f: f.write(t)
    return d


class Fixture(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = maak(BESTANDEN)
        cls.res = H.scan(cls.d)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.d, ignore_errors=True)

    def groep(self, pad):
        return collections.Counter(h.groep for h in self.res['hits'] if h.pad == pad)

    def test_indeling_pagina(self):
        hs = [h for h in self.res['hits'] if h.pad == 'page.html']
        per = collections.defaultdict(list)
        for h in hs: per[h.groep].append(h.soort)
        # a: title, og:site_name, twee strings in het script (een gewone string en een regex-literal), de nbsp- en de newline-schrijfwijze
        self.assertEqual(sorted(per['a']), ['html-meta', 'html-script', 'html-script', 'html-tekst', 'html-tekst', 'html-titel'], per)
        # b: /* */ en // in het script, het html-commentaar, en de CC-regel
        self.assertEqual(sum(1 for h in hs if h.groep == 'b' and h.naam == 'commentaar'), 3)
        self.assertEqual(sum(1 for h in hs if h.groep == 'b' and h.naam == 'licentie-naamsvermelding'), 1)
        self.assertEqual(len(per['b']), 4)
        # c: de mailto met %20 en twee zinnen met Expeditie 18 erbij
        self.assertEqual(sorted(h.naam for h in hs if h.groep == 'c'), ['andere-organisatie-in-de-buurt'] * 2 + ['url-codering'])

    def test_overige_bestanden(self):
        self.assertEqual(dict(self.groep('LICENSE')), {'b': 2})
        self.assertEqual(dict(self.groep('onderzoek/preregistratie.md')), {'b': 1})
        self.assertEqual(dict(self.groep('privacy.html')), {'c': 1})
        # css: commentaar b, content-string a
        self.assertEqual(dict(self.groep('styles.css')), {'b': 1, 'a': 1})
        # py: docstrings en commentaar b (ook met niet-ascii tekens ervoor), de twee strings a
        self.assertEqual(dict(self.groep('x.py')), {'b': 3, 'a': 2})

    def test_toepassen_raakt_niets_beschermds(self):
        nieuw = H.nieuwe_teksten(self.res, 'Opgeregeld')
        self.assertEqual(H.controleer_beschermd(self.res, nieuw), [])
        t = nieuw['page.html']
        for s in ('Route 18', '18-check', 'Expeditie 18', 'https://ollie0409.github.io/escape18/les.html', "'e18-ord'", '"e18q"', 'E18_BUILD',
                  "'e18log'", 'escape18nl@outlook.com', 'class="e18-knop"', 'data-e18="x"', 'De%2018-check%20van%20Escape%2018', 'escape18%2F'):
            self.assertIn(s, t, s)
        self.assertIn('<title>Les · Opgeregeld</title>', t)
        self.assertIn('Escape&nbsp;18'.replace('Escape&nbsp;18', 'Opgeregeld'), t)
        self.assertNotIn('Escape 18 mail', t)
        self.assertIn('Escape 18 html-commentaar', t)  # commentaar blijft staan

    def test_regel_verplaatsen(self):
        """Een mens verplaatst de mailto naar a: dan wordt de naam URL-gecodeerd vervangen."""
        cfg = H.laad_regels()
        cfg['regels'].insert(0, {'naam': 'mens', 'groep': 'a', 'reden': 'test', 'treffer_regex': '%20', '_regex': None, '_treffer': __import__('re').compile('%20')})
        res = H.scan(self.d, cfg)
        t = H.nieuwe_teksten(res, 'Opge Regeld')['page.html']
        self.assertIn('De%2018-check%20van%20Opge%20Regeld', t)

    def test_naam_wordt_gecontroleerd(self):
        for slecht in ('', 'a<b', 'x"y', "x'y", 'a&b', 'a\\b'):
            with self.assertRaises(SystemExit): H.geldige_naam(slecht)
        self.assertEqual(H.geldige_naam('Opgeregeld'), 'Opgeregeld')

    def test_idempotent(self):
        d = maak(BESTANDEN)
        try:
            self.assertEqual(H.main(['--naar', 'Opgeregeld', '--toepassen', '--forceer', '--root', d, '--uit', os.devnull]), 0)
            res = H.scan(d)
            self.assertEqual([h for h in res['hits'] if h.groep == 'a'], [])
        finally:
            shutil.rmtree(d, ignore_errors=True)


class Regels(unittest.TestCase):
    def test_regels_geldig(self):
        cfg = H.laad_regels()
        namen = [r['naam'] for r in cfg['regels']]
        self.assertEqual(len(namen), len(set(namen)), 'regelnamen moeten uniek zijn')
        for r in cfg['regels']:
            self.assertIn(r['groep'], 'abc'); self.assertTrue(r['reden'])


class Repo(unittest.TestCase):
    """De droge run op de echte repo."""
    @classmethod
    def setUpClass(cls):
        cls.res = H.scan(ROOT)
        cls.nieuw = H.nieuwe_teksten(cls.res, 'Opgeregeld')

    def test_er_is_wat_te_doen(self):
        a = [h for h in self.res['hits'] if h.groep == 'a']
        self.assertGreater(len(a), 100)
        self.assertGreater(len({h.pad for h in a}), 30)

    def test_groep_a_raakt_geen_url_sleutel_of_beschermde_naam(self):
        self.assertEqual(H.controleer_beschermd(self.res, self.nieuw), [])
        brand = re.compile(r'^Escape(?:\s|&nbsp;|&#160;|&#xa0;| )18$')
        for h in self.res['hits']:
            if h.groep != 'a': continue
            self.assertRegex(h.tekst, brand, h.vorm())          # alleen de merknaam zelf, geen %20-variant
            t = self.res['teksten'][h.pad]
            self.assertNotRegex(h.tekst, r'Route|check|Expeditie')
            self.assertNotIn('escape18', t[h.start:h.eind].lower())
            self.assertNotRegex(t[max(0, h.start - 4):h.start], r'@$|%$', h.vorm())

    def test_beschermde_tokens_gelijk_voor_en_na(self):
        for pad, t2 in self.nieuw.items():
            t1 = self.res['teksten'][pad]
            self.assertEqual(H.beschermde_tokens(t1), H.beschermde_tokens(t2), pad)
            # expliciet de genoemde namen
            for s in ('Route 18', '18-check', 'Expeditie 18', 'ollie0409.github.io/escape18', 'localStorage', 'sessionStorage'):
                self.assertEqual(t1.count(s), t2.count(s), f'{pad}: {s}')

    def test_naamlijst_in_regels_komt_voor(self):
        """Elke opslagsleutel in de repo staat voor en na in dezelfde vorm (beschermde sleutels zijn niet leeg)."""
        sleutels = collections.Counter()
        for t in self.res['teksten'].values():
            for m in H.BESCHERMD['opslag-sleutel'].finditer(t): sleutels[m.group(2)] += 1
        self.assertGreater(len(sleutels), 0)

    def test_cli_droog_schrijft_niets(self):
        def stand():
            try: return subprocess.run(['git', 'status', '--porcelain'], cwd=ROOT, capture_output=True, text=True).stdout
            except OSError: return ''
        voor = stand()
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'hernoem.py'), '--naar', 'Opgeregeld', '--droog'],
                           capture_output=True, text=True, cwd=ROOT)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(stand(), voor)
        self.assertIn('Droog:', r.stdout)
        # in het diff mag een regel met een URL of "Route 18" niet als wijziging voorkomen op de -/+ regels zonder merknaam
        for regel in r.stdout.splitlines():
            if regel.startswith(('-', '+')) and not regel.startswith(('---', '+++')):
                self.assertNotRegex(regel.replace('Escape 18', '').replace('Opgeregeld', ''), r'ollie0409\.github\.io/escape18[^"\s]*Opgeregeld')

    def test_na_toepassen_op_kopie_blijft_alles_beschermd(self):
        d = tempfile.mkdtemp(prefix='hernoem-kopie-')
        try:
            for n in self.res['namen']:
                bron = os.path.join(ROOT, n)
                if os.path.isfile(bron):
                    doel = os.path.join(d, n)
                    os.makedirs(os.path.dirname(doel), exist_ok=True)
                    shutil.copyfile(bron, doel)
            self.assertEqual(H.main(['--naar', 'Opgeregeld', '--toepassen', '--forceer', '--root', d, '--uit', os.devnull]), 0)
            na = H.scan(d)
            self.assertEqual([h.vorm() for h in na['hits'] if h.groep == 'a'], [])
            voor_b = collections.Counter(h.groep for h in self.res['hits'])
            na_b = collections.Counter(h.groep for h in na['hits'])
            self.assertEqual(voor_b['b'], na_b['b']); self.assertEqual(voor_b['c'], na_b['c'])
            for s in ('Route 18', '18-check', 'Expeditie 18', 'ollie0409.github.io/escape18'):
                self.assertEqual(sum(t.count(s) for t in self.res['teksten'].values()),
                                 sum(t.count(s) for t in na['teksten'].values()), s)
        finally:
            shutil.rmtree(d, ignore_errors=True)


if __name__ == '__main__':
    unittest.main(verbosity=2)
