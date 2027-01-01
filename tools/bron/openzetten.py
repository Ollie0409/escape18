#!/usr/bin/env python3
"""Zet De bron open. Alleen na een ja van Olivier.

  python3 tools/bron/openzetten.py adres@site.nl

Het adres is het enige wat nodig is. Verandert instellingen.json, sitemap.xml, één zin in docs/de-bron.md en bouwt bron/ opnieuw. Commit en push doe je zelf.
Is het adres niet echt, of klopt er iets niet in de feiten? Dan verandert er niets. Alleen de standaardbibliotheek."""
import datetime, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bouw, laad  # noqa: E402

LOCS = ('https://ollie0409.github.io/escape18/bron/',)
DICHT, OPEN = 'De pagina is nog verborgen: noindex en nergens gelinkt.', "De pagina staat open en in de sitemap. Onze andere pagina's linken er nog niet naar."


def main(a):
    if len(a) != 1:
        print(__doc__)
        return 2
    inst = dict(bouw.instellingen(), open=True, contact=a[0].strip())
    themas, feiten = laad.laad()
    b = bouw.bestanden(themas, feiten, inst)
    mis = laad.fouten(*laad.laad(alles=True)) + bouw.moet_dicht(inst, b['index.html'])
    kaart, uitleg = laad.HIER.parents[1] / 'sitemap.xml', laad.HIER.parents[1] / 'docs' / 'de-bron.md'
    k, u = kaart.read_text(encoding='utf-8'), uitleg.read_text(encoding='utf-8')
    if '</urlset>' not in k:
        mis.append('sitemap.xml heeft geen </urlset>')
    if mis:
        print('Er is niets veranderd. Eerst dit oplossen:\n' + '\n'.join('  ' + r for r in mis))
        return 1
    (laad.HIER / 'instellingen.json').write_text('{\n' + ',\n'.join(f'{json.dumps(x)}: {json.dumps(v, ensure_ascii=False)}' for x, v in inst.items()) + '\n}\n', encoding='utf-8')
    dag = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    nieuw = ''.join(f'  <url><loc>{x}</loc><lastmod>{dag}</lastmod></url>\n' for x in LOCS if f'<loc>{x}</loc>' not in k)
    if nieuw:
        kaart.write_text(k.replace('</urlset>', nieuw + '</urlset>'), encoding='utf-8')
    uitleg.write_text(u.replace(DICHT, OPEN), encoding='utf-8')
    return bouw.main()


if __name__ == '__main__':
    r = main(sys.argv[1:])
    print('De bron staat open in deze map. Draai nu de testen.' if r == 0 else 'De bron is niet open.')
    sys.exit(r)
