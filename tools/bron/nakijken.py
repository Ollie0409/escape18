#!/usr/bin/env python3
"""Opent elke officiële pagina en kijkt of onze zin er nog letterlijk staat. Verandert niets.

  python3 tools/bron/nakijken.py                    alle feiten
  python3 tools/bron/nakijken.py eigen-risico ...   alleen deze feiten
  python3 tools/bron/nakijken.py --lijst 2027-07-01 wat vóór die dag opnieuw gelezen moet worden, met link (geen internet)

Alleen gewone verzoeken met curl. Geeft een site geen toegang, dan staat er "zelf openen". Nooit omzeilen."""
import html, re, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import laad  # noqa: E402

BLOK = set('p div li br tr h1 h2 h3 h4 h5 h6 section article table ul ol dt dd td th summary details button option figcaption blockquote'.split())
INLINE = re.compile(r'\s+')


class Tekst(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.uit, self.stil = [], 0

    def handle_starttag(self, t, a):
        self.stil += t in ('script', 'style', 'noscript', 'svg')
        self.uit.append(' ' if t in BLOK else '')

    def handle_endtag(self, t):
        self.stil -= t in ('script', 'style', 'noscript', 'svg') and self.stil > 0
        self.uit.append(' ' if t in BLOK else '')

    def handle_data(self, d):
        if not self.stil:
            self.uit.append(d)


def haal(url):
    """(status, platte tekst) van een pagina of pdf."""
    if re.match(r'^https://((repository|wetten)\.overheid|(www\.)?(cbr|juridischloket))\.nl/', url):  # deze sites willen geen (AI-)programma's: zelf openen
        return 'zelf openen', ''
    with tempfile.NamedTemporaryFile() as f:
        r = subprocess.run(['curl', '-sS', '-L', '--compressed', '-m', '45', '-A', 'Mozilla/5.0 (X11; Linux x86_64) leesbaar', '-H', 'Accept-Language: nl', '-o', f.name, '-w', '%{http_code}', url], capture_output=True, text=True)
        b = Path(f.name).read_bytes()
        if b[:4] == b'%PDF':
            # Twee keer: -layout houdt tabelrijen heel, zonder -layout blijft een zin in een kolom heel.
            t = ' '.join(subprocess.run(['pdftotext', *o, f.name, '-'], capture_output=True, text=True).stdout for o in (['-layout'], []))
        elif b.lstrip(b'\xef\xbb\xbf')[:5] == b'<?xml':  # een wettekst uit de open bibliotheek van de overheid
            t = re.sub(r'\s+(?=[.,;:)])', '', html.unescape(re.sub(r'<[^>]+>', ' ', b.decode('utf-8', 'replace'))))
        else:
            m = re.search(rb'charset=["\']?([\w-]+)', b[:3000])
            p = Tekst()
            p.feed(b.decode(m.group(1).decode() if m else 'utf-8', 'replace'))
            t = ''.join(p.uit)
    return r.stdout or '000', laad.plat(t)


def main():
    _, feiten = laad.laad(alles=True)
    if '--lijst' in sys.argv:
        tot = sys.argv[sys.argv.index('--lijst') + 1]
        for f in feiten:
            p = f['periodes'][-1]
            if p['na'] < tot:
                print(f"{p['na']}  {f['id']:28} {p['url']}")
        return 0
    wie = [a for a in sys.argv[1:] if not a.startswith('-')]
    gezien, mis, dicht, n = {}, [], [], 0
    for f in feiten:
        if wie and f['id'] not in wie:
            continue
        for p in f['periodes']:
            if p['url'] not in gezien:
                gezien[p['url']] = haal(p['url'])
            s, t = gezien[p['url']]
            n += 1
            if s != '200' or len(t) < 200:
                dicht.append((f['id'], s, p['url']))
            elif any(laad.plat(d) not in t for d in p['citaat'].split(' (...) ')):
                mis.append((f['id'], p['van'], p['citaat'], p['url']))
        for naam, url, cit, *lees in (f.get('uitz') or {}).get('citaten', []):
            u = lees[0] if lees else url  # wetten.overheid.nl laat alleen browsers toe; dezelfde tekst staat open in de bibliotheek
            if u not in gezien:
                gezien[u] = haal(u)
            s, t = gezien[u]
            n += 1
            if s != '200' or len(t) < 200:
                dicht.append((f['id'], s, u))
            elif any(laad.plat(d) not in t for d in re.split(r' \(\.\.\.\) | \|\| ', cit)):
                mis.append((f['id'], 'uitzondering', cit, u))
    for i, s, u in sorted(set(dicht)):
        print(f'ZELF OPENEN  {i}: de site gaf {s}: {u}')
    for i, v, c, u in mis:
        print(f'FOUT         {i} (vanaf {v}): staat er niet meer letterlijk: "{html.unescape(c)}"\n             {u}')
    print(f'{n} officiële zinnen, {len(gezien)} pagina\'s: {n - len(mis) - len(dicht)} letterlijk teruggevonden, {len(mis)} niet, {len(dicht)} niet te openen')
    return 1 if mis else 0


if __name__ == '__main__':
    sys.exit(main())
