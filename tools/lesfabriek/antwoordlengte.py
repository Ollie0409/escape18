#!/usr/bin/env python3
"""Meldt per meerkeuzevraag in verzekerd.json (zaken, bonus, Weet je nog?) of het goede antwoord het langste is.
Gebruik: python3 antwoordlengte.py [pad] [--drempel 0.25]. Exit 1 als een goed antwoord meer dan de drempel langer is."""
import json, sys, os
pad = next((a for a in sys.argv[1:] if not a.startswith('--')), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src/lesdata/verzekerd.json'))
drempel = float(sys.argv[sys.argv.index('--drempel') + 1]) if '--drempel' in sys.argv else 0.25
d = json.load(open(pad, encoding='utf-8'))
def items():
    for r in d['rooms']:
        if r.get('recall'): yield r['id'] + '/recall', r['recall']
        for q in r.get('questions', []):
            if q.get('options') and q.get('correct') is not None: yield q['id'], q
    for k in ('A', 'B'):
        for q in d['check'][k]: yield 'check-' + q['id'], q
bad = 0
for naam, q in items():
    opts = q['options']
    L = {}
    for o in opts: L[o[0]] = len(o[1])
    c = q['correct']; lc = L[c]; rest = sorted((v for k, v in L.items() if k != c), reverse=True)
    langste = lc > rest[0]; pct = (lc / rest[0] - 1) if rest[0] else 0
    flag = langste and pct > drempel
    bad += flag
    print(f"{'LANG' if flag else 'ok  '} {naam:22} goed={c}({lc}) overig={rest} langste={'ja' if langste else 'nee'} {pct:+.0%}")
sys.exit(1 if bad else 0)
