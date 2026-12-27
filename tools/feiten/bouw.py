#!/usr/bin/env python3
"""Maakt feiten/index.html en de downloads (csv en json) uit feiten/*.json.

  python3 tools/feiten/bouw.py            schrijft de drie bestanden
  python3 tools/feiten/bouw.py --check    schrijft niets; code 1 als ze achterlopen

De pagina werkt zonder JavaScript: alle feiten staan in de html. feiten.js filtert alleen."""
import base64, csv, hashlib, html, io, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kern

MND = 'januari februari maart april mei juni juli augustus september oktober november december'.split()
LICENTIE = 'Voorstel: CC BY 4.0. Nog niet besloten.'
KOLOMMEN = ['id', 'thema', 'titel', 'zin', 'waarde', 'eenheid', 'geldig_van', 'geldig_tot', 'voor_wie', 'bron', 'bron_url', 'citaat', 'gelezen', 'volgende_check', 'risico',
            'vorige_waarde', 'vorige_van', 'vorige_tot', 'let_op', 'uitzondering_bron', 'uitzondering_url', 'uitzondering_citaat']
e = lambda s: html.escape(str(s), quote=True)


def dag(s):
    j, m, d = s.split('-')
    return f'{int(d)} {MND[int(m) - 1]} {j}'


def op_volgorde(feiten):
    t = list(kern.THEMAS)
    return sorted(feiten, key=lambda f: t.index(f['thema']))  # binnen een thema blijft de volgorde van het bestand


def waarde_html(waarde, eenheid):
    """Het getal groot, de rest klein."""
    if isinstance(waarde, str):
        return f'<b{"" if re.search(r"[0-9]", waarde) and len(waarde) < 13 else " class=lang"}>{e(waarde)}</b>'
    t = kern.toon(waarde, eenheid)
    m = re.match(r'(€\u00a0[\d.,]+|[\d.,]+%|[\d.,]+)\s*(.*)', t)
    return f'<b>{e(m.group(1))}</b>' + (f' <span>{e(m.group(2))}</span>' if m.group(2) else '')


def geldig(f):
    v, t = f['geldig_van'], f['geldig_tot']
    if v and t:
        return f'{dag(v)} tot en met {dag(t)}'
    return f'vanaf {dag(v)}' if v else f'tot en met {dag(t)}' if t else 'geen einddatum bekend'


def feit_html(f):
    eerder = f.get('eerder', [])
    per = [{'van': f['geldig_van'], 'tot': f['geldig_tot'], 'w': waarde_html(f['waarde'], f['eenheid'])}]
    per += [{'van': x['van'], 'tot': x['tot'], 'w': waarde_html(x['waarde'], f['eenheid'])} for x in eerder]
    r = [f'<article class="ft" id="{e(f["id"])}" data-thema="{e(f["thema"])}" data-check="{e(f["volgende_check"])}"' + (' data-wissel' if f['geldig_tot'] else '')
         + f' data-per="{e(json.dumps(per, ensure_ascii=False))}">',
         f'<p class="ft-w">{waarde_html(f["waarde"], f["eenheid"])}</p>', '<div class="ft-t">', f'<h3>{e(f["titel"])}</h3>', f'<p class="ft-z">{e(f["zin"])}</p>',
         '<p class="ft-p" hidden></p>', '<dl>',
         f'<div><dt>Voor wie</dt><dd>{e(f["voor_wie"])}</dd></div>', f'<div class="nu"><dt>Geldig</dt><dd>{geldig(f)}</dd></div>']
    if eerder:
        r.append(f'<div class="nu"><dt>Hiervoor</dt><dd>{e(kern.toon(eerder[0]["waarde"], f["eenheid"]))} (tot en met {dag(eerder[0]["tot"])})</dd></div>')
    if f.get('letop'):
        r.append(f'<div><dt>Let op</dt><dd>{e(f["letop"])}</dd></div>')
    if f.get('uitzondering'):
        r.append(f'<div><dt>Zie ook</dt><dd><a href="{e(f["uitzondering"]["url"])}" rel="noopener">{e(f["uitzondering"]["naam"])}</a></dd></div>')
    r += ['</dl>', f'<p class="ft-b"><a href="{e(f["bron"]["url"])}" rel="noopener">{e(f["bron"]["naam"])}</a>'
          f'<span>Gelezen op {dag(f["gelezen"])}. Volgende controle: uiterlijk {dag(f["volgende_check"])}.</span><q>{e(f["citaat"])}</q></p>', '</div>', '</article>']
    return '\n'.join(r)


def publiek(f):
    """Wat er in de downloads staat: zonder zoekpatronen en zonder de lijst met onze bestanden."""
    x, u = (f.get('eerder') or [{}])[0], f.get('uitzondering') or {}
    return dict(zip(KOLOMMEN, [f['id'], kern.THEMAS[f['thema']], f['titel'], f['zin'], f['waarde'], f['eenheid'], f['geldig_van'], f['geldig_tot'], f['voor_wie'],
                               f['bron']['naam'], f['bron']['url'], f['citaat'], f['gelezen'], f['volgende_check'], f['risico'],
                               x.get('waarde'), x.get('van'), x.get('tot'), f.get('letop'), u.get('naam'), u.get('url'), u.get('citaat')]))


def csv_tekst(feiten):
    """Puntkomma en BOM: zo opent Nederlandse Excel het goed. Getallen met een komma."""
    uit = io.StringIO()
    w = csv.writer(uit, delimiter=';', lineterminator='\r\n')
    w.writerow(KOLOMMEN)
    for f in feiten:
        w.writerow(['' if v is None else str(v).replace('.', ',') if isinstance(v, float) else v for v in publiek(f).values()])
    return '\ufeff' + uit.getvalue()


def json_tekst(feiten):
    return json.dumps({'titel': 'Wat verandert er rond je 18e', 'bron': 'Escape 18', 'licentie': LICENTIE, 'gelezen_tot_en_met': max(f['gelezen'] for f in feiten),
                       'let_op': 'Kijk altijd ook bij de officiële bron. De citaten zijn van de genoemde bron.', 'feiten': [publiek(f) for f in feiten]},
                      ensure_ascii=False, indent=1) + '\n'


def pagina(feiten):
    s = (Path(__file__).resolve().parent / 'sjabloon.txt').read_text(encoding='utf-8')
    delen = []
    for t, naam in kern.THEMAS.items():
        rij = [f for f in feiten if f['thema'] == t]
        if rij:
            delen.append(f'<section class="th" id="thema-{t}" aria-labelledby="h-{t}">\n<h2 id="h-{t}">{naam}</h2>\n' + '\n'.join(map(feit_html, rij)) + '\n</section>')
    opties = '\n'.join(f'<option value="{t}">{naam}</option>' for t, naam in kern.THEMAS.items() if any(f['thema'] == t for f in feiten))
    eerst, laatst = min(f['gelezen'] for f in feiten), max(f['gelezen'] for f in feiten)
    lees = f'Alle bronnen gelezen op {dag(laatst)}.' if eerst == laatst else f'Bronnen gelezen tussen {dag(eerst)} en {dag(laatst)}.'
    for k, v in {'{{AANTAL}}': str(len(feiten)), '{{GELEZEN}}': lees, '{{THEMAS}}': opties, '{{FEITEN}}': '\n'.join(delen)}.items():
        s = s.replace(k, v)
    hashes = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(b.encode()).digest()).decode() + "'" for b in re.findall(r'<script>(.*?)</script>', s, re.S))
    return s.replace('{{HASHES}}', hashes)


def bestanden(feiten):
    f = op_volgorde(feiten)
    return {'feiten/index.html': pagina(f), 'feiten/download/feitenbank.csv': csv_tekst(f), 'feiten/download/feitenbank.json': json_tekst(f)}


def achter(feiten, wortel=kern.WORTEL):
    """Welke gemaakte bestanden kloppen niet meer met de bank?"""
    lees = lambda p: p.read_bytes().decode('utf-8') if p.exists() else None
    return [n for n, t in bestanden(feiten).items() if lees(Path(wortel) / n) != t]


def main(argv):
    feiten = kern.laad_bank()
    fouten = kern.schemafouten(feiten)
    if fouten:
        print('\n'.join(fouten))
        return 1
    if '--check' in argv:
        a = achter(feiten)
        print('loopt achter: ' + ', '.join(a) if a else 'bij')
        return 1 if a else 0
    for n, t in bestanden(feiten).items():
        p = kern.WORTEL / n
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(t.encode('utf-8'))
        print('geschreven:', n)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
