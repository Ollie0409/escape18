#!/usr/bin/env python3
"""Zoekt waar elk feit uit feiten/*.json staat, in alle lesdata en pagina's. Uitleg: docs/feitenbank.md.

  python3 tools/feiten/zoek.py                    overzicht: gebruik per feit, verschillen, wezen
  python3 tools/feiten/zoek.py --feit eigen-risico     alle plekken en alle zinnen van een feit (ook om formuleringen te vergelijken)
  python3 tools/feiten/zoek.py --wezen            alle zinnen met een bedrag, percentage of termijn en een officiele bron die nog niet in de bank staan
  python3 tools/feiten/zoek.py --schrijf          vult in de bank in waar elk feit staat (veld "gebruikt")
  python3 tools/feiten/zoek.py --tak origin/claude/opgeregeld-mvp   leest een andere git-tak, zonder die uit te checken
  python3 tools/feiten/zoek.py --map ../18-hulp   leest een losse map met md, yaml, json, html of js

Alleen lezen, behalve met --schrijf. Verandert nooit een les of pagina."""
import argparse, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kern

OFFICIEEL = re.compile(r'Rijksoverheid|Belastingdienst|Dienst Toeslagen|\bDUO\b|duo\.nl|Stcrt|Staatscourant|\bStb\b|Staatsblad|\bBW\b|\bart\.|Kiesraad|\bCAK\b|\bBKR\b|\bACM\b|Ondernemersplein|digid\.nl|Huurcommissie|wetten\.overheid')
FEITGETAL = re.compile(r'€\s?\d[\d.,]*|\d+(?:[.,]\d+)?\s?(?:%|procent\b)|\b\d+ (?:werkdagen|dagen|weken|maanden|jaar)\b|\b0[89]00[ -]?\d')


def zoek_alles(feiten, stuks, uitz):
    """Alle treffers van alle feiten; elke treffer krijgt eventueel de uitzondering die erbij hoort."""
    uit = []
    for f in feiten:
        for t in kern.zoek_feit(f, stuks):
            t['uitzondering'] = kern.uitzondering(t, uitz)
            uit.append(t)
    return uit


def verschillen(treffers):
    """Treffers waar de pagina iets anders zegt dan de bank."""
    return [t for t in treffers if t['oordeel'] in (kern.ANDERS, kern.OUD_KAAL)]


def wezen(stuks, treffers):
    """Zinnen met een getal en een officiele bron, waar geen enkel feit uit de bank in is herkend."""
    bekend = {}
    for t in treffers:
        bekend.setdefault((t['bestand'], t['veld']), []).append(t['gevonden'])
    uit, gezien = [], set()
    for s in stuks:
        if s['verhaal'] or not OFFICIEEL.search(s['tekst']):
            continue
        for m in FEITGETAL.finditer(s['tekst']):
            g = m.group(0).strip(' .,')
            zin = kern._zin(s['tekst'], m.start(), m.end())
            if any(b.strip('€ ') and b.strip('€ ') in g for b in bekend.get((s['bestand'], s['veld']), [])) or (zin[:60], g) in gezien:
                continue
            gezien.add((zin[:60], g))
            uit.append({'bestand': s['bestand'], 'veld': s['veld'], 'getal': g, 'zin': zin})
    return uit


def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for o, h in (('--feit', 'id van een feit'), ('--tak', 'git-tak of commit'), ('--map', 'losse map'), ('--bank', 'andere map met feiten')):
        a.add_argument(o, help=h)
    a.add_argument('--wezen', action='store_true'); a.add_argument('--schrijf', action='store_true')
    a = a.parse_args(argv)
    bank = Path(a.bank) if a.bank else kern.BANK
    feiten = kern.laad_bank(bank)
    if a.feit and a.feit not in {f['id'] for f in feiten}:
        print('Dit feit ken ik niet. Bestaande feiten:\n  ' + '\n  '.join(f['id'] for f in feiten)); return 2
    stuks = list(kern.stukken(tak=a.tak, map_=a.map))
    treffers = zoek_alles([f for f in feiten if not a.feit or f['id'] == a.feit], stuks, kern.laad_uitzonderingen())
    if a.feit:
        zinnen = {}
        for t in treffers:
            zinnen.setdefault((t['oordeel'], t['zin']), []).append(f"{t['bestand']} · {t['veld']}")
        for (o, z), waar in sorted(zinnen.items()):
            print(f'\n[{o}] {z}'); print('   ' + '\n   '.join(waar))
        print(f'\n{len(treffers)} treffers, {len(zinnen)} verschillende zinnen'); return 0
    ww = wezen(stuks, zoek_alles(feiten, stuks, []) if a.feit else treffers)
    if a.wezen:
        for w in ww:
            print(f"{w['bestand']} · {w['veld']} · {w['getal']}\n   {w['zin']}")
        print(f'\n{len(ww)} zinnen met een getal en een officiële bron die nog niet in de bank staan'); return 0
    if a.schrijf:
        if a.tak or a.map:
            print('--schrijf kan alleen voor de bestanden in deze map, niet met --tak of --map'); return 2
        for f in feiten:
            f['gebruikt'] = kern.gebruikt([t for t in treffers if t['feit'] == f['id']])
        kern.schrijf_bank(feiten, bank); print('Het veld "gebruikt" is bijgewerkt. Draai nu python3 tools/feiten/bouw.py'); return 0
    print(f"{'feit':34}{'plekken':>8}{'bestanden':>10}{'verschil':>9}")
    for f in feiten:
        ts = [t for t in treffers if t['feit'] == f['id'] and t['oordeel'] in (kern.GOED, kern.OUD)]
        v = [t for t in verschillen(treffers) if t['feit'] == f['id'] and not t['uitzondering']]
        print(f"{f['id']:34}{len({(t['bestand'], t['veld']) for t in ts}):>8}{len({t['bestand'] for t in ts}):>10}{len(v) or '':>9}" + ('   WEES: staat op geen enkele pagina' if not ts else ''))
    vv = verschillen(treffers)
    print(f"\nVerschillen: {len([t for t in vv if not t['uitzondering']])} (en {len([t for t in vv if t['uitzondering']])} bekend, zie tools/feiten/uitzonderingen.json)")
    for t in vv:
        if not t['uitzondering']:
            print(f"  {t['feit']}: {t['oordeel']} \"{t['gevonden']}\"\n     {t['bestand']} · {t['veld']}\n     {t['zin']}")
    print(f'\nZinnen met een getal en een officiële bron die nog niet in de bank staan: {len(ww)} (bekijk ze met --wezen)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
