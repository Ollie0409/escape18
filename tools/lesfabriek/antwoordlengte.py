#!/usr/bin/env python3
"""Meldt per meerkeuzevraag in verzekerd.json (zaken, bonus, Weet je nog?) of het goede antwoord het langste is.
Gebruik: python3 antwoordlengte.py [pad] [--drempel 0.25] [--strikt]. Exit 1 als een goed antwoord meer dan de drempel langer is.
--strikt (Route 18 v1.3, concept-afwijking 12): geen enkel goed antwoord in de les is het langste of het kortste (in tekens, gelijk mag);
bij twee goede antwoorden (multi) geldt dat voor elk. De checks zelf staan vast (byte voor byte) en worden alleen gemeld, niet afgekeurd."""
import json, sys, os
pad = next((a for a in sys.argv[1:] if not a.startswith('--')), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src/lesdata/verzekerd.json'))
drempel = float(sys.argv[sys.argv.index('--drempel') + 1]) if '--drempel' in sys.argv else 0.25
d = json.load(open(pad, encoding='utf-8'))
def items():
    for r in d['rooms']:
        if r.get('recall') and [o[1] for o in r['recall']['options']] != ['Klopt', 'Klopt niet']: yield r['id'] + '/recall', r['recall']  # Klopt of Klopt niet: de knoppen zeggen niets over het antwoord
        for q in r.get('questions', []):
            if q.get('options') and q.get('correct') is not None and not (d.get('doe') and q.get('type') == 'multi'): yield q['id'], q  # een budget (doe.html.tpl): kaartjes met een prijs, geen antwoorden
    for k in ('A', 'B'):
        for q in d['check'][k]: yield 'check-' + q['id'], q
strikt = '--strikt' in sys.argv
bad = 0
for naam, q in items():
    opts = q['options']
    L = {}
    for o in opts: L[o[0]] = len(o[1])
    keys = q['correct'] if isinstance(q['correct'], list) else [q['correct']]
    rest = sorted((v for k, v in L.items() if k not in keys), reverse=True)
    for c in keys:
        lc = L[c]
        langste = lc > rest[0]; kortste = lc < rest[-1]; pct = (lc / rest[0] - 1) if rest[0] else 0
        flag = (langste or kortste) if strikt else (langste and pct > drempel)
        if naam.startswith('check-'): flag = False  # the checks are fixed byte for byte: reported, never failed
        bad += flag
        tag = ('LANG' if langste else 'KORT') if flag else 'ok  '
        print(f"{tag} {naam:22} goed={c}({lc}) overig={rest} langste={'ja' if langste else 'nee'} kortste={'ja' if kortste else 'nee'} {pct:+.0%}")
sys.exit(1 if bad else 0)
