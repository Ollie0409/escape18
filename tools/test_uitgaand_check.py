"""Unit tests for tools/uitgaand_check.py, with a fake name list (no real school names in the repository).
Run: python3 tools/uitgaand_check.py --test   or   python3 -m unittest tools/test_uitgaand_check.py"""
import os, sys, io, tempfile, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uitgaand_check as U

EM, EN = '\u2014', '\u2013'
FAKE_CSV = 'school_id,naam,plaats\n1,Fantasielyceum Zonnedal,NERGENS\n2,Zonnedal Praktijk College,NERGENS\n3,Stichting Voorbeeldgroep,NERGENS\n4,Openbare Scholengemeenschap Test,NERGENS\n'
FAKE_MD = '# Lopende pilots\n\n## Wat overal geldt\n\n## Fantasia (Route 18, woensdag)\n\n## XQZ (Route 18)\n\n## Samenvatting van wat er verandert\n'


def tmp(name, content):
    d = tempfile.mkdtemp()
    p = os.path.join(d, name)
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write(content)
    return p


def tmp_in(d, name, content):
    with open(os.path.join(d, name), 'w', encoding='utf-8') as fh:
        fh.write(content)


def hits(text, matchers=(), html=False):
    return list(U.check_text(text, list(matchers), html))


class T(unittest.TestCase):
    def rules(self, text, **kw):
        return [(h[3], h[4]) for h in hits(text, **kw)]

    def test_claims_found(self):
        for w in ['Deze les is bewezen goed.', 'Het is effectief.', 'Werkt aantoonbaar beter.', 'Het garandeert succes.',
                  'Met keurmerk.', 'Een erkende methode.', 'Resultaat gegarandeerd.', 'This is proven.', 'It is effective.',
                  'We guarantee results.', 'a certified course']:
            r = hits(w)
            self.assertTrue(r and all(x[4] == 'HIT' for x in r), w)

    def test_clean_text(self):
        self.assertEqual(hits('Een gratis les over geld, met bron en datum. Er is nog geen onderzoek.'), [])

    def test_negation_is_note(self):
        r = hits('Het is niet bewezen dat het werkt.')
        self.assertEqual([x[4] for x in r], ['NOTE'])
        r = hits('Er is geen bewijsbaar effect, maar het is effectief.')
        self.assertEqual(sorted(x[4] for x in r), ['HIT', 'NOTE'])

    def test_dashes(self):
        r = hits('Een tekst %s met streepje. En %s nog een.\nRegel twee %s.' % (EM, EN, EM))
        self.assertEqual([(x[1], x[3].split(' (')[0]) for x in r], [(1, 'streepje'), (1, 'streepje'), (2, 'streepje')])
        self.assertIn('em dash', r[0][2]); self.assertIn('en dash', r[1][2])
        self.assertEqual(hits('Gewoon een koppelteken, zoals in e-mail en 10-12.'), [])

    def test_line_numbers_and_hit_text(self):
        r = hits('a\nb\nc bewezen d')
        self.assertEqual((r[0][1], r[0][2]), (3, 'bewezen'))

    def test_names_csv_md_txt(self):
        names = U.read_names(tmp('x.csv', FAKE_CSV))
        self.assertEqual(names[0], 'Fantasielyceum Zonnedal')
        md = U.read_names(tmp('x.md', FAKE_MD))
        self.assertEqual(md, ['Fantasia', 'XQZ'])  # headings with a bracket only
        txt = U.read_names(tmp('x.txt', '# comment\nFoo School\n\nBar\n'))
        self.assertEqual(txt, ['Foo School', 'Bar'])

    def test_name_matching(self):
        m = U.build_name_matchers(U.read_names(tmp('x.csv', FAKE_CSV)) + U.read_names(tmp('x.md', FAKE_MD)))
        self.assertIn('schoolnaam', [h[3] for h in hits('Wij mailden het fantasielyceum zonnedal gisteren.', m)])  # full name, case-insensitive
        self.assertEqual([h[3] for h in hits('Het Fantasielyceum is blij.', m)], ['schoolnaam (eerste woord)'])  # short form
        self.assertTrue(hits('Mail naar Fantasia over de les.', m))
        self.assertTrue(hits('Klas XQZ deed mee.', m))
        self.assertEqual(hits('klas xqz en Fantasiaa', m), [])                                       # short name case-sensitive, whole word
        self.assertEqual(hits('Openbare scholen en de stichting zijn gewone woorden.', m), [])       # generic first word not matched
        self.assertTrue(hits('Stichting Voorbeeldgroep', m))

    def test_no_short_form_option(self):
        m = U.build_name_matchers(['Fantasielyceum Zonnedal'], korte_vorm=False)
        self.assertEqual(hits('Fantasielyceum alleen', m), [])

    def test_html_text_only(self):
        html = '<html><head><script>var bewezen=1;</script><style>.effectief{}</style></head>\n<body class="effectief"><p>Een gewone zin.</p>\n<p>Het is bewezen.</p></body></html>'
        r = hits(html, html=True)
        self.assertEqual([(x[1], x[2]) for x in r], [(3, 'bewezen')])
        self.assertTrue(len(hits(html)) > 1)

    def test_cli_exit_codes_and_output(self):
        d = tempfile.mkdtemp()
        for n, c in (('a.md', 'Hallo Fantasielyceum.\nHet is effectief %s ja.\n' % EM), ('b.txt', 'Schone tekst.\n'), ('c.bin', 'bewezen')):  # c.bin: not scanned (extension)
            tmp_in(d, n, c)
        names = tmp('n.csv', FAKE_CSV)
        buf = io.StringIO()
        rc = U.run([d, '--namen', names], buf)
        out = buf.getvalue().splitlines()
        self.assertEqual(rc, 1)
        self.assertEqual(out[0], 'file\tline\thit\trule')
        self.assertEqual(len([l for l in out if '\ta.md' in l or l.startswith(os.path.join(d, 'a.md'))]), 3)
        self.assertTrue(out[-1].startswith('# 2 files, 3 hits, 0 notes, 4 school names loaded'))
        self.assertNotIn('Zonnedal Praktijk', buf.getvalue())      # the list itself is never printed
        buf = io.StringIO()
        self.assertEqual(U.run([os.path.join(d, 'b.txt')], buf), 0)
        self.assertIn('skipped: no --namen', buf.getvalue())

    def test_missing_column(self):
        with self.assertRaises(SystemExit):
            U.read_names(tmp('x.csv', 'a,b\n1,2\n'))


if __name__ == '__main__':
    unittest.main()
