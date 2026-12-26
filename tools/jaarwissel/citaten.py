#!/usr/bin/env python3
"""Leest elke bron uit data.json opnieuw en kijkt of het citaat er nog letterlijk staat.

  python3 tools/jaarwissel/citaten.py      exit 1 als een bron niet te openen is of een citaat er niet meer staat

Een citaat dat weg is, is een reden om de pagina zelf te lezen en data.json aan te passen (ook "gelezen"). Nodig: curl en pdftotext."""
import html, json, os, re, subprocess, sys, tempfile
HIER = os.path.dirname(os.path.abspath(__file__))


def norm(t):
    return re.sub(r'\s+([.,;:)])', r'\1', re.sub(r'\s+', ' ', t.replace('\xa0', ' ').replace('|', ' '))).strip()


def tekst(url, map_):
    f = os.path.join(map_, 'bron'); r = subprocess.run(['curl', '-sSL', '-m', '90', '-o', f, '-w', '%{http_code}', '--', url], capture_output=True, text=True)
    if r.stdout != '200': return None
    b = open(f, 'rb').read()
    if b[:4] == b'%PDF': return norm(subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout)
    t = re.sub(r'(?s)<(script|style)\b.*?</\1>|<!--.*?-->', ' ', b.decode('utf-8', 'replace'))
    return norm(html.unescape(re.sub(r'<[^>]+>', ' ', t)))


def main():
    feiten = json.load(open(os.path.join(HIER, 'data.json'), encoding='utf-8'))['feiten']; gelezen, fout = {}, 0
    with tempfile.TemporaryDirectory() as m:
        for f in feiten:
            for k in ('nieuw', 'oud'):
                u = f['bron_' + k]
                if u not in gelezen: gelezen[u] = tekst(u, m)
                if gelezen[u] is None or norm(f['citaat_' + k]) not in gelezen[u]:
                    fout += 1; print('NIET TE OPENEN' if gelezen[u] is None else 'CITAAT WEG', f['id'], k, u)
    print(f'{2 * len(feiten)} citaten, {len(gelezen)} bronnen, {fout} fout'); return 1 if fout else 0


if __name__ == '__main__':
    sys.exit(main())
