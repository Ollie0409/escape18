#!/usr/bin/env python3
"""controle.py: controleert tools/terugblik/vragen/<slug>.json voor de Terugblik op het bord. Exit 1 bij een fout.

  python3 tools/terugblik/controle.py            alle lessen
  python3 tools/terugblik/controle.py --getallen  toont ook elk getal dat niet letterlijk in de lesdata staat (met de hand nakijken)

Per les: 5 vragen (minstens 2 'nieuw') en 1 doe-stap; 4 antwoorden; goed antwoord niet strikt het langst of kortst; niet steeds dezelfde plek;
geen vraag die lijkt op een gemeten checkvraag van die les of van een pilotles (zelfde regels als kies.py); elke bron en elke link staat in de bronnen van de les;
korte teksten en zinnen; geen gedachtestreepjes."""
import collections, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lesdata
from kies import gemeten, lijkt_op, STREEP

HIER = os.path.dirname(os.path.abspath(__file__))
MAX = {'vraag': 235, 'optie': 52, 'waarom': 185, 'zeker': 175, 'stap': 260, 'zonder': 150, 'onthoud': 110}
MAX_WOORDEN = 20


def zinnen(t):
    return [z for z in re.split(r'(?<=[.!?:])["\']?\s+', t) if z.strip()]


def main():
    fouten, plek, getallen = [], collections.Counter(), []
    slugs = lesdata.slugs()
    aanwezig = {f[:-5] for f in os.listdir(os.path.join(HIER, 'vragen')) if f.endswith('.json')}
    if aanwezig != set(slugs): fouten.append(f'lessen kloppen niet: {sorted(aanwezig ^ set(slugs))}')
    for slug in slugs:
        if slug not in aanwezig: continue
        d, les = json.load(open(os.path.join(HIER, 'vragen', slug + '.json'), encoding='utf-8')), lesdata.les(slug)

        def fout(waar, wat): fouten.append(f'{slug} {waar}: {wat}')
        def tekst(waar, soort, t):
            if len(t) > MAX[soort]: fout(waar, f'{soort} is {len(t)} tekens (max {MAX[soort]})')
            if STREEP.search(t): fout(waar, 'gedachtestreepje')
            for z in zinnen(t):
                if len(z.split()) > MAX_WOORDEN: fout(waar, f'zin van {len(z.split())} woorden: {z}')
        V = d['vragen']
        if d['les'] != slug: fout('-', 'les klopt niet')
        if len(V) != 5: fout('-', f'{len(V)} vragen, 5 verwacht')
        if sum(v['soort'] == 'nieuw' for v in V) < 2: fout('-', 'minder dan 2 nieuwe situaties')
        tekst('-', 'onthoud', d['onthoud'])
        goede = [v['goed'] for v in V]
        if len(set(goede)) < 3 or max(collections.Counter(goede).values()) > 2: fout('-', f'goede antwoorden te vaak op dezelfde plek: {goede}')
        plek.update(goede)
        for i, v in enumerate(V, 1):
            w, L = f'vraag {i}', [len(o) for o in v['opties']]
            if v['soort'] not in ('ophalen', 'nieuw'): fout(w, 'soort onbekend')
            if len(L) != 4 or len(set(v['opties'])) != 4: fout(w, 'geen 4 verschillende antwoorden')
            g = L[v['goed'] - 1]; rest = L[:v['goed'] - 1] + L[v['goed']:]
            if g > max(rest): fout(w, f'goed antwoord is het langst {L} goed={v["goed"]}')
            if g < min(rest): fout(w, f'goed antwoord is het kortst {L} goed={v["goed"]}')
            if v['zeker']['bij'] == v['goed'] or not 1 <= v['zeker']['bij'] <= 4: fout(w, 'zeker hoort bij een fout antwoord')
            tekst(w, 'vraag', v['vraag']); tekst(w, 'waarom', v['waarom']); tekst(w, 'zeker', v['zeker']['tekst'])
            for o in v['opties']: tekst(w, 'optie', o)
            for b in v['bron']:
                if b not in les['bronnen']: fout(w, f'bron {b} staat niet in de les')
            if not v['bron']: fout(w, 'geen bron')
            m = lijkt_op({'prompt': v['vraag'], 'options': [[str(n), o] for n, o in enumerate(v['opties'], 1)], 'correct': str(v['goed'])}, gemeten(slug))
            if m: fout(w, f'lijkt op gemeten vraag {m[0]}: {m[1]}')
            for n in re.findall(r'€ ?[\d.]+(?:,\d\d)?|\b\d+(?:[.,]\d+)?\b', ' '.join([v['vraag'], v['waarom'], v['zeker']['tekst']] + v['opties'])):
                if n not in les['ruw'] and n.replace('€ ', '€') not in les['ruw']: getallen.append(f'{slug} {w}: {n}')
        D = d['doen']
        tekst('doen', 'stap', D['stap']); tekst('doen', 'zonder', D['zonder'])
        if D['link']['url'] not in {b['url'] for b in les['bronnen'].values()}: fout('doen', f'link staat niet in de bronnen: {D["link"]["url"]}')
        for b in D['bron']:
            if b not in les['bronnen']: fout('doen', f'bron {b} staat niet in de les')
    for f in fouten: print('FOUT', f)
    print(f'{len(aanwezig)} lessen, {sum(plek.values())} vragen, goede antwoorden per plek: {dict(sorted(plek.items()))}, {len(fouten)} fouten')
    if '--getallen' in sys.argv:
        for g in dict.fromkeys(getallen): print('  niet in lesdata:', g)
    return 1 if fouten else 0


if __name__ == '__main__':
    sys.exit(main())
