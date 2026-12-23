#!/usr/bin/env python3
"""Controleert de feitenbank en de pagina's. Uitleg voor mensen: docs/feitenbank.md.

  python3 tools/feiten/check.py                       controle van vandaag; stopt met code 1 bij een FOUT
  python3 tools/feiten/check.py --datum 2027-01-02    doet alsof het die dag is (handig om vooruit te kijken)
  python3 tools/feiten/check.py --werklijst 2027-01-15   alles wat vóór die datum opnieuw gelezen moet worden, per thema, met link
  python3 tools/feiten/check.py --netwerk             opent ook elke bronlink: bestaat de pagina nog, en staat het citaat er nog?

FOUT:   een feit met risico hoog is te laat nagekeken of verlopen; een pagina noemt een ander getal dan de bank; de vorm klopt niet; dode link.
LET OP: hetzelfde bij risico midden of laag, een pagina met alleen het oude bedrag, een les die is verlopen, een feit dat nergens staat.
Verandert niets. Zonder --netwerk gaat er niets het internet op."""
import argparse, datetime, html, json, re, sys, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kern, zoek, bouw

FOUT, LETOP = 'FOUT', 'LET OP'


def datumregels(feiten, dag):
    """Feiten die te laat zijn nagekeken of waarvan de periode voorbij is."""
    uit = []
    for f in feiten:
        ernst = FOUT if f['risico'] == 'hoog' else LETOP
        if f['geldig_tot'] and kern.datum(f['geldig_tot']) < dag:
            uit.append((ernst, f"{f['id']}: gold tot en met {f['geldig_tot']}. Lees de nieuwe waarde bij {f['bron']['url']}"))
        elif kern.datum(f['volgende_check']) < dag:
            uit.append((ernst, f"{f['id']}: had uiterlijk {f['volgende_check']} opnieuw gelezen moeten worden bij {f['bron']['url']}"))
    return uit


def paginaregels(feiten, treffers, dag):
    """Pagina's die iets anders zeggen dan de bank."""
    uit, tot = [], {(f['id'], kern.norm(e['waarde'], f['eenheid'])): e['tot'] for f in feiten for e in f.get('eerder', [])}
    eenheid = {f['id']: f['eenheid'] for f in feiten}
    goed = {(t['feit'], t['bestand']) for t in treffers if t['oordeel'] == kern.GOED}
    gemeld = set()
    for t in treffers:
        if t['uitzondering']:
            continue
        waar = f"{t['bestand']} · {t['veld']}: \"{t['zin'][:160]}\""
        if t['oordeel'] in (kern.ANDERS, kern.OUD_KAAL):
            uit.append((FOUT, f"{t['feit']}: {t['oordeel']} ({t['gevonden']}) in {waar}"))
        elif t['oordeel'] == kern.OUD and (t['feit'], t['bestand']) not in goed | gemeld:
            eind = tot.get((t['feit'], kern.norm(re.sub(r'\s?(%|procent)$', '', t['gevonden']), eenheid[t['feit']])))
            if eind and kern.datum(eind) < dag:
                gemeld.add((t['feit'], t['bestand']))
                uit.append((LETOP, f"{t['feit']}: dit bestand noemt alleen het bedrag van tot en met {eind} ({t['gevonden']}) in {waar}"))
    return uit


def lijstregels(feiten, treffers, uitz):
    """Klopt de lijst 'gebruikt' nog, en doen alle feiten en uitzonderingen nog mee?"""
    uit = []
    for f in feiten:
        nu = kern.gebruikt([t for t in treffers if t['feit'] == f['id']])
        if not nu:
            uit.append((LETOP, f"{f['id']}: staat op geen enkele pagina. Klopt het zoekpatroon nog, of kan het feit weg?"))
        elif nu != f['gebruikt']:
            uit.append((LETOP, f"{f['id']}: de lijst \"gebruikt\" loopt achter. Draai python3 tools/feiten/zoek.py --schrijf"))
    for u in uitz:
        if not any(t['uitzondering'] is u for t in treffers):
            uit.append((LETOP, f"uitzondering voor {u['feit']} in {u['bestand']} is niet meer nodig"))
    return uit


def lesregels(dag, wortel=kern.WORTEL):
    """Lessen waarvan de feiten volgens de les zelf niet meer gelden."""
    uit = []
    for p in sorted((Path(wortel) / kern.LESDATA).glob('*.json')):
        d = json.loads(p.read_text(encoding='utf-8'))
        if d.get('validUntil') and kern.datum(d['validUntil']) < dag:
            uit.append((LETOP, f"les {p.stem}: de feiten golden tot en met {d['validUntil']}"))
    return uit


def plat(s):
    s = re.sub(r'<(script|style|noscript)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s = html.unescape(re.sub(r'<[^<>]*>', ' ', s)).replace('<', ' ')
    return re.sub(r'\s+', ' ', s.replace('\u00a0', ' ').replace('\u00ad', '')).strip().lower()


def haal(url):
    """(status, tekst). Status None: geen antwoord."""
    v = urllib.request.Request(url, headers={'Accept-Language': 'nl', 'Accept': 'text/html'})
    try:
        with urllib.request.urlopen(v, timeout=30) as r:
            return r.status, r.read(5_000_000).decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''
    except (urllib.error.URLError, TimeoutError, OSError):
        return None, ''


def netwerkregels(feiten, haal=haal):
    uit, gezien = [], {}
    for f in feiten:
        u = f['bron']['url']
        if u not in gezien:
            s, t = haal(u)
            gezien[u] = (s, plat(t))
        s, t = gezien[u]
        if s in (404, 410):
            uit.append((FOUT, f"{f['id']}: de bron bestaat niet meer ({s}): {u}"))
        elif s != 200:
            uit.append((LETOP, f"{f['id']}: de bron gaf geen antwoord ({s or 'geen verbinding'}). Open hem zelf: {u}"))
        elif plat(f['citaat']) not in t:
            uit.append((FOUT if f['risico'] == 'hoog' else LETOP, f"{f['id']}: het citaat staat niet meer op de bronpagina. Lees de pagina opnieuw: {u}"))
    return uit


def werklijst(feiten, tot):
    """Afvinklijst: wat moet er vóór deze datum opnieuw gelezen worden. Hoogste risico eerst."""
    nodig = [f for f in feiten if kern.datum(f['volgende_check']) <= tot or (f['geldig_tot'] and kern.datum(f['geldig_tot']) < tot)]
    regels = [f'Werklijst tot en met {tot}: {len(nodig)} van de {len(feiten)} feiten']
    for t, naam in kern.THEMAS.items():
        rij = sorted((f for f in nodig if f['thema'] == t), key=lambda f: -kern.RISICO[f['risico']])
        if rij:
            regels.append(f'\n{naam}')
        for f in rij:
            n = len(f['gebruikt'])
            regels.append(f"[ ] {f['titel']} ({f['id']}), risico {f['risico']}\n    nu in de bank: {kern.toon(f['waarde'], f['eenheid'])}   citaat: \"{f['citaat']}\"\n    lees: {f['bron']['url']}\n    staat in {n} bestand{'' if n == 1 else 'en'}" + (f"\n    let op: {f['letop']}" if f.get('letop') else ''))
    return '\n'.join(regels)


def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--datum', default=str(datetime.date.today())); a.add_argument('--werklijst', metavar='DATUM')
    a.add_argument('--netwerk', action='store_true'); a.add_argument('--bank', default=str(kern.BANK))
    a = a.parse_args(argv)
    dag, feiten = kern.datum(a.datum), kern.laad_bank(a.bank)
    vorm = kern.schemafouten(feiten)
    if vorm:
        print('De bank heeft een fout in de vorm. Los dit eerst op:'); print('\n'.join('  FOUT    ' + v for v in vorm)); return 1
    if a.werklijst:
        print(werklijst(feiten, kern.datum(a.werklijst))); return 0
    uitz = kern.laad_uitzonderingen()
    treffers = zoek.zoek_alles(feiten, list(kern.stukken()), uitz)
    regels = datumregels(feiten, dag) + paginaregels(feiten, treffers, dag) + lijstregels(feiten, treffers, uitz) + lesregels(dag)
    if Path(a.bank) == kern.BANK:
        regels += [(FOUT, f'{p} loopt achter op de bank. Draai python3 tools/feiten/bouw.py') for p in bouw.achter(feiten)]
    if a.netwerk:
        regels += netwerkregels(feiten)
    for ernst in (FOUT, LETOP):
        for e, t in regels:
            if e == ernst:
                print(f'{e:7} {t}')
    n = sum(e == FOUT for e, _ in regels)
    print(f"\n{len(feiten)} feiten, peildatum {dag}: {n} fout, {len(regels) - n} let op" + ('' if a.netwerk else ' (bronlinks niet geopend, zie --netwerk)'))
    return 1 if n else 0


if __name__ == '__main__':
    sys.exit(main())
