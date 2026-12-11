#!/usr/bin/env python3
"""Report on the letter links (?s=CODE) of the March 2027 postal mailing.

  python3 tools/brieven_rapport.py BRIEVEN.csv INTERESSE.csv [--codes /home/claude/print/codes.csv] [--top 15]

BRIEVEN.csv   export (CSV) of the tab brieven: date, code, page (backend/Code.gs v2.11).
INTERESSE.csv export (CSV) of the tab interesse: only the columns code and lesson are read. E-mail addresses and school names typed by
              teachers are never read into memory, never printed. Rows without a code (not from a letter) are not counted.
codes.csv     school_id, naam, plaats, code, soort (school or bestuur), ... (the print list).

Prints: letters sent, letters with a visit and with an information request, per soort (school / bestuur), per plaats (the file has
no province column), and the conversion visit to request. Counts are per code (a code is a school or a board, never a person);
a code seen in the exports but not on the list is counted as "onbekend". No school names, no e-mail addresses are printed."""
import csv, sys, argparse
from collections import Counter, defaultdict


def read(path, want):
    out = []
    with open(path, encoding='utf-8-sig', newline='') as f:
        rd = csv.DictReader(f)
        missing = [w for w in want if w not in (rd.fieldnames or [])]
        if missing:
            sys.exit('%s: column(s) missing: %s' % (path, ', '.join(missing)))
        for r in rd:
            out.append({w: (r.get(w) or '').strip() for w in want})  # only the wanted columns are kept
    return out


def pct(a, b):
    return '%5.1f%%' % (100.0 * a / b) if b else '    -'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('brieven'); ap.add_argument('interesse')
    ap.add_argument('--codes', default='/home/claude/print/codes.csv'); ap.add_argument('--top', type=int, default=15)
    a = ap.parse_args()
    letters = {r['code'].upper(): r for r in read(a.codes, ['code', 'soort', 'plaats'])}
    visits = Counter(r['code'] for r in read(a.brieven, ['code']) if r['code'])
    asks = Counter(r['code'] for r in read(a.interesse, ['code']) if r['code'])
    vis_c, ask_c = set(visits), set(asks)
    print('Brieven verstuurd (codes op de lijst): %d' % len(letters))
    print('Codes met een bezoek: %d (%s), met een informatieaanvraag: %d (%s)' % (len(vis_c & set(letters)), pct(len(vis_c & set(letters)), len(letters)),
          len(ask_c & set(letters)), pct(len(ask_c & set(letters)), len(letters))))
    print('Bezoeken in totaal: %d, aanvragen met code in totaal: %d' % (sum(visits.values()), sum(asks.values())))
    unk = (vis_c | ask_c) - set(letters)
    if unk:
        print('Codes niet op de lijst (onbekend): %d' % len(unk))
    print('Van de codes met een bezoek vroeg een aanvraag: %d van %d (%s)' % (len(vis_c & ask_c), len(vis_c), pct(len(vis_c & ask_c), len(vis_c))))
    print('Aanvragen zonder geteld bezoek (code uit een eerdere sessie of bezoek niet geteld): %d codes' % len(ask_c - vis_c))

    def table(title, keyf):
        sent, v, k = Counter(), Counter(), Counter()
        for c, r in letters.items():
            g = keyf(r); sent[g] += 1; v[g] += c in vis_c; k[g] += c in ask_c
        print('\n%s\n%-28s %7s %8s %9s %10s' % (title, '', 'brieven', 'bezoek', 'aanvraag', 'bezoek>aanvr'))
        order = sorted(sent, key=lambda g: (-v[g], -sent[g], g))
        for g in (order if keyf is not plaats else order[:a.top]):
            both = sum(1 for c, r in letters.items() if keyf(r) == g and c in vis_c and c in ask_c)
            print('%-28s %7d %8d %9d %10s' % (g[:28], sent[g], v[g], k[g], pct(both, v[g])))
    def soort(r): return r['soort'].lower() or 'onbekend'
    def plaats(r): return (r['plaats'].strip().title() or 'onbekend')
    table('Per soort (school / bestuur)', soort)
    table('Per plaats (top %d naar bezoeken)' % a.top, plaats)


if __name__ == '__main__':
    main()
