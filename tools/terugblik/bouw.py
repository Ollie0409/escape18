#!/usr/bin/env python3
"""bouw.py: maakt terugblik/vragen.js uit tools/terugblik/vragen/<slug>.json, met titel, niveau, geldigheid en bronnen uit de les.

  python3 tools/terugblik/bouw.py           schrijft terugblik/vragen.js
  python3 tools/terugblik/bouw.py --check   schrijft niets, exit 1 als vragen.js niet bij de bron past

Bewerk nooit vragen.js zelf. Eerst vragen/<slug>.json, dan controle.py, dan dit script."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lesdata

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(lesdata.ROOT, 'terugblik/vragen.js')
GROEPEN = [
    ('18 worden', ['eerste-maand', 'je-eerste-maand-vmbo', 'verzekerd', 'je-eerste-stem']),
    ('Wonen en toeslagen', ['op-kamers', 'huurder-rechten', 'toeslag-terugbetalen']),
    ('Werk en belasting', ['eerste-bijbaan', 'eerste-bijbaan-mbo', 'werk-rechten', 'belasting-terug']),
    ('Studie', ['route-18', 'studiefinanciering', 'studiefinanciering-mbo', 'studieschuld']),
    ('Geld en schulden', ['maandbudget', 'bankzaken', 'kopen-onder-druk', 'lenen-en-rood-staan', 'rekening-blijft-liggen', 'zorgpremie-achterstand']),
]
PILOT = ('route-18', 'verzekerd')  # lessen met een gemeten vervolgmoment op papier (docenten/terugblik-*.pdf)
KOP = '/* Gemaakt door tools/terugblik/bouw.py uit tools/terugblik/vragen/. Niet met de hand bewerken. */\n'


def nb(o):
    """vaste spatie tussen euroteken en bedrag, zoals overal op de site"""
    if isinstance(o, dict): return {k: nb(v) for k, v in o.items()}
    if isinstance(o, list): return [nb(v) for v in o]
    return re.sub(r'€ (?=[\d.])', '€\u00a0', o) if isinstance(o, str) else o


def maak():
    assert sorted(s for _, g in GROEPEN for s in g) == sorted(lesdata.slugs()), 'GROEPEN klopt niet met lessons.json'
    lessen = {}
    for _, groep in GROEPEN:
        for slug in groep:
            d, m, les = json.load(open(os.path.join(HIER, 'vragen', slug + '.json'), encoding='utf-8')), lesdata.meta(slug), lesdata.les(slug)
            bron = lambda ks: [{'sleutel': k, 'naam': les['bronnen'][k]['naam'], 'url': les['bronnen'][k]['url']} for k in ks]
            lessen[slug] = {'titel': m['title'], 'niveau': m['niveau'], 'geldigTot': m['valid_until'], **({'pilot': True} if slug in PILOT else {}),
                            'onthoud': d['onthoud'],
                            'vragen': [{**{k: v[k] for k in ('soort', 'vraag', 'opties', 'goed', 'waarom', 'zeker')}, 'bron': bron(v['bron'])} for v in d['vragen']],
                            'doen': {**{k: v for k, v in d['doen'].items() if k != 'bron'}, 'bron': bron(d['doen']['bron'])}}
    data = nb({'groepen': [{'naam': n, 'lessen': g} for n, g in GROEPEN], 'lessen': lessen})
    return KOP + 'window.E18_TERUGBLIK = ' + json.dumps(data, ensure_ascii=False, indent=1).replace('</', '<\\/') + ';\n'


if __name__ == '__main__':
    nieuw = maak()
    if '--check' in sys.argv:
        ok = os.path.exists(UIT) and open(UIT, encoding='utf-8').read() == nieuw
        print('OK terugblik/vragen.js past bij de bron' if ok else 'FOUT terugblik/vragen.js is niet opnieuw gebouwd'); sys.exit(0 if ok else 1)
    os.makedirs(os.path.dirname(UIT), exist_ok=True)
    open(UIT, 'w', encoding='utf-8').write(nieuw); print('geschreven', os.path.relpath(UIT, lesdata.ROOT), len(nieuw))
