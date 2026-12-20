#!/usr/bin/env python3
"""Controle van de briefing van zaak 1: stem en alle tekst in beeld tegen de start- en eindcheck van Route 18 (vorm A en B).

- geen woordgroep van 5 of meer woorden uit een checkvraag of -optie (zelfde woordsplitsing als tools/lesfabriek/checkoverlap.py);
- geen zin uit de vaste blokkadelijst van checkoverlap.py;
- geen gedachtestreepje (em dash of en dash) in stem, tekst voor de stem of beeld.
De briefing speelt na de startcheck, dus inhoudswoorden mogen (anders dan in de klasvideo vóór de startcheck).

  python3 check_script.py      (exit 1 bij een treffer)
"""
import sys, os, re, json, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, HERE)
import storyboard as S
spec = importlib.util.spec_from_file_location('co', os.path.join(REPO, 'tools/lesfabriek/checkoverlap.py')); co = importlib.util.module_from_spec(spec); spec.loader.exec_module(co)
L = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18.json'), encoding='utf8'))
parts = [(q['id'], t) for f in ('A', 'B') for q in L['check'][f] for t in [q['prompt']] + [o[1] for o in q['options']]]
DASH = re.compile('[\u2013\u2014]')
def grams(t, n): w = co.words(t); return {' '.join(w[i:i + n]) for i in range(len(w) - n + 1)}
def strings(x):
    out = []
    if isinstance(x, dict):
        for k, v in x.items():
            if isinstance(v, str) and k in ('text', 'kicker', 'title', 'sub', 'plate', 'sign', 'head', 'q'): out.append(v)
            else: out += strings(v)
    elif isinstance(x, list):
        for y in x:
            if isinstance(y, str) and not re.match(r'^-?[\d.]+s$|^m\d', y): out.append(y)
            else: out += strings(y)
    return out
def main():
    hits = []; words = 0; chars = 0
    sys.path.insert(0, HERE); import importlib; SP = open(os.path.join(HERE, 'stage-proef.js'), encoding='utf8').read()
    fixed = re.findall(r"'([^'\n]*[A-Za-z][^'\n]*)'", SP.split('SUMROWS')[1].split(';')[0]) + ['NIET METEEN', 'SOMS!', 'VRAAG HET VOORAF NA', 'VINGERS OP!', 'OPEN', 'BACHELOR', 'GEEN LADDER', '(wo)', 'DIPLOMA', 'soms · vaak extra vakken', 'CONCEPT · ZONDER STEM']
    for V in S.VIDEOS.values():
        for b in V['blocks']:
            vo = ' '.join(s['say'] for s in b['segs']); tts = b.get('tts') or vo
            tib = [t for s in b['segs'] for sh in s['shots'] for t in strings(sh['p'])]
            words += len(vo.split()); chars += len(tts)
            for piece in [vo, tts] + tib:
                if DASH.search(piece): hits.append((b['id'], 'streepje', piece))
                for cid, p in parts:
                    for x in grams(piece, 5) & grams(p, 5): hits.append((b['id'], cid, x))
            n = co.norm(vo + ' | ' + ' | '.join(tib))
            for phrase, cid in co.BLOCK:
                if re.search(r'(^| )' + re.escape(co.norm(phrase)) + r'( |$)', n): hits.append((b['id'], cid, 'BLOK: ' + phrase))
    for piece in fixed:
        if DASH.search(piece): hits.append(('stage', 'streepje', piece))
        for cid, p in parts:
            for x in grams(piece, 5) & grams(p, 5): hits.append(('stage', cid, x))
    print(f"{len(S.ZAAK1['blocks'])} blokken, {words} woorden, {chars} tekens voor de stem, {len(fixed)} vaste teksten in beeld; treffers: {hits if hits else 0}")
    return 1 if hits else 0
if __name__ == '__main__': sys.exit(main())
