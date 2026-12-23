#!/usr/bin/env python3
"""Bouwt de verborgen pagina jaarwissel-2027/index.html (Dit is anders sinds 1 januari) uit data.json en sjabloon.txt.

  python3 tools/jaarwissel/bouw.py           schrijft de pagina en docs/jaarwissel-2027-bronnen.md
  python3 tools/jaarwissel/bouw.py --check   schrijft niets; exit 1 als een regel faalt of de pagina niet bij de data past

data.json is de enige plek voor feiten en vragen: elk feit heeft oud, nieuw, bron en een kort letterlijk citaat. De pagina staat in een
bestand (lettertypes ingebed), heeft noindex, wordt nergens gelinkt en staat niet in sitemap.xml of lessons.json."""
import base64, html, json, os, re, sys
from urllib.parse import urlparse
HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, os.path.join(REPO, 'tools'))
import csp
PAGINA = os.path.join(REPO, 'jaarwissel-2027', 'index.html'); DOC = os.path.join(REPO, 'docs', 'jaarwissel-2027-bronnen.md')
POLICY = ("default-src 'none'; script-src 'none'; style-src 'none'; font-src data:; img-src data:; connect-src 'none'; "
          "object-src 'none'; base-uri 'none'; form-action 'none'")
GROEPEN = ['Toeslagen', 'Bijstand', 'Werk en AOW', 'Zorg', 'Schulden en recht', 'Wonen', 'Gezin', 'Studie']
NAAM = {'zoek.officielebekendmakingen.nl': 'Staatscourant', 'open.overheid.nl': 'open.overheid.nl', 'belastingdienst.nl': 'belastingdienst.nl', 'repository.officiele-overheidspublicaties.nl': 'wettekst'}
e = lambda s: html.escape(s, quote=True)


def nb(s):  # geen regeleinde tussen een bedrag of getal en wat erbij hoort
    return re.sub(r'(\d) (?=(procent|maanden|jaar|juni|december|uur|euro)\b)', '\\1\u00a0', s.replace('€ ', '€\u00a0'))


def zacht(s):  # lange woorden mogen in de smalle tabel op een telefoon breken
    for a, b in (('medebewoner', 'mede\u00adbewoner'), ('Huurcommissie', 'Huur\u00adcommissie'), ('toeslagpartner', 'toeslag\u00adpartner'), ('Toeslagpartner', 'Toeslag\u00adpartner'), ('betalingsachterstand', 'betalings\u00adachterstand'), ('Kindgebonden', 'Kind\u00adgebonden'), ('Rechtsbijstand', 'Rechts\u00adbijstand'), ('Allergiemedicijnen', 'Allergie\u00admedicijnen')):
        s = s.replace(a, b)
    return s.replace('€ ', '€\u00a0')


def site(u):
    h = re.sub(r'^www\.', '', urlparse(u).netloc)
    return NAAM.get(h, h)


def regels(d):
    fout = []; feit = {f['id']: f for f in d['feiten']}
    tien = [f['id'] for f in d['feiten'] if f['blad'] == 'tien']
    if len(d['vragen']) != 10 or sorted(tien) != sorted(q['id'] for q in d['vragen']): fout.append('niet precies tien vragen met een feit')
    for f in d['feiten']:
        for k in ('bron_nieuw', 'bron_oud'):
            if not f[k].startswith('https://'): fout.append(f['id'] + ': geen bron')
        for k in ('citaat_nieuw', 'citaat_oud'):
            if not 0 < len(f[k].split()) < 15: fout.append(f['id'] + ': citaat leeg of 15 woorden of meer')
        if f['blad'] != 'niet op het blad' and (f['groep'] not in GROEPEN or not f['oud']): fout.append(f['id'] + ': groep of oude waarde mist')
    plek = []
    for q in d['vragen']:
        soort = [o['soort'] for o in q['opties']]; n = [len(o['tekst']) for o in q['opties']]
        if not 3 <= len(n) <= 4 or soort.count('goed') != 1 or soort.count('oud') != 1: fout.append(q['id'] + ': 3 of 4 antwoorden, 1 goed, 1 oud'); continue
        g = soort.index('goed'); rest = n[:g] + n[g + 1:]; plek.append(g)
        if n[g] > max(rest) or n[g] < min(rest): fout.append(q['id'] + ': het goede antwoord is het langst of het kortst')
        f = feit[q['id']]
        for s, w in (('goed', f['nieuw']), ('oud', f['oud'])):  # bedragen en percentages in het antwoord passen bij het feit
            t = q['opties'][soort.index(s)]['tekst'].replace(' procent', '%')
            for b in re.findall(r'€ [\d.,]*\d|\d+(?:,\d+)?%|\d+ maanden', w):
                if b not in t: fout.append(f"{q['id']}: {b} staat niet in het antwoord ({s})")
    if len(plek) == 10 and (min(plek.count(i) for i in range(4)) < 2 or any(a == b == c for a, b, c in zip(plek, plek[1:], plek[2:]))): fout.append('plek van het goede antwoord niet gespreid')
    tekst = json.dumps([[q['kop'], q['situatie'], q['vraag'], q['waarom'], q['letop'], [o['tekst'] for o in q['opties']]] for q in d['vragen']] + [[f['onderwerp'], f['oud'], f['nieuw']] for f in d['feiten']], ensure_ascii=False)
    if re.search('[\u2012-\u2015]', tekst): fout.append('gedachtestreepje in de tekst')
    return fout


def blad(d):
    r = ['    <table role="table">', f'      <caption><strong>Wat is anders in 2027</strong> Gelezen op {e(d["gelezen"])}. Bij 2026 staat het bedrag van december 2026. Uitleg, geen advies. Een <span class="ster">*</span> zat in de ronde.</caption>',
         '      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Onderwerp</th><th role="columnheader" scope="col">2026</th><th role="columnheader" scope="col">2027</th></tr></thead>']
    for g in GROEPEN:
        rijen = sorted((f for f in d['feiten'] if f['groep'] == g and f['blad'] != 'niet op het blad'), key=lambda f: f['onderwerp'].lower())
        if not rijen: continue
        r.append(f'      <tbody role="rowgroup">\n        <tr class="groep" role="row"><th role="rowheader" colspan="3" scope="rowgroup">{e(g)}</th></tr>')
        for f in rijen:
            ster = ' <span class="ster">*</span>' if f['blad'] == 'tien' else ''
            r.append(f'        <tr role="row"><th role="rowheader" scope="row">{e(zacht(f["onderwerp"]))}{ster} <a href="{e(f["bron_nieuw"])}" target="_blank" rel="noopener noreferrer">{e(site(f["bron_nieuw"]))}</a></th><td role="cell">{e(zacht(f["oud"]))}</td><td role="cell">{e(zacht(f["nieuw"]))}</td></tr>')
        r.append('      </tbody>')
    r.append('    </table>')
    r += [f'    <p class="voet">{e(nb(t))}</p>' for t in d['voet']] + ['    <p class="voet">Gemaakt door Escape 18, een studentenproject. Kijk bij twijfel altijd bij de bron.</p>']
    return '\n'.join(r)


def pagina(d):
    feit = {f['id']: f for f in d['feiten']}
    v = []
    for q in d['vragen']:
        f = feit[q['id']]; bronnen = [[site(f['bron_nieuw']), f['bron_nieuw']]]
        if 'bron_ook' in f: bronnen.append([f.get('bron_ook_naam') or site(f['bron_ook']), f['bron_ook']])
        w = {k: q.get('kaart', f)[k] for k in ('onderwerp', 'oud', 'nieuw')}  # kaart: eigen tekst op de twee kalenderblaadjes
        v.append(dict({k: x for k, x in q.items() if k != 'kaart'}, bronnen=bronnen, **w))
    font = lambda n: base64.b64encode(open(os.path.join(REPO, 'assets/fonts', n), 'rb').read()).decode()
    s = open(os.path.join(HIER, 'sjabloon.txt'), encoding='utf-8').read()
    for k, w in {'FONT400': font('AtkinsonHyperlegible-400-normal-1.woff2'), 'FONT700': font('AtkinsonHyperlegible-700-normal-2.woff2'), 'GELEZEN': e(d['gelezen']),
                 'BLAD': blad(d), 'VRAGEN': nb(json.dumps(v, ensure_ascii=False, separators=(',', ':'))).replace('<', '\\u003c')}.items():
        s = s.replace('{{' + k + '}}', w)
    dirs = [(n, [x for x in w if x != "'none'"] + list(dict.fromkeys(csp.inline_blocks(s, {'script-src': 'script', 'style-src': 'style'}[n])))) if n in ('script-src', 'style-src') else (n, w) for n, w in csp.parse(POLICY)]
    meta = '<meta http-equiv="Content-Security-Policy" content="%s">\n' % '; '.join(' '.join([n] + w) for n, w in dirs)
    return s.replace('<meta name="referrer"', meta + '<meta name="referrer"', 1)


def doc(d):
    r = ['# Dit is anders sinds 1 januari 2027: bronnen', '', f'Elke bron is gelezen op {d["gelezen"]}. Dit bestand komt uit `tools/jaarwissel/data.json` (via `tools/jaarwissel/bouw.py`): niet met de hand wijzigen.',
         'Pagina: `jaarwissel-2027/` (noindex, nergens gelinkt, niet in de sitemap of de catalogus). Voor een nieuwe ronde in 2028 moet elk bedrag opnieuw worden gelezen.', '',
         '| Onderwerp | In de ronde of op het blad | 2026 | 2027 | Bron en citaat 2027 | Bron en citaat 2026 | Opmerking |', '|---|---|---|---|---|---|---|']
    c = lambda s: s.replace('|', '/')
    for f in d['feiten']:
        r.append('| ' + ' | '.join([c(f['onderwerp']), {'tien': 'ronde en blad', 'extra': 'blad'}.get(f['blad'], 'alleen hier'), c(f['oud']) or 'n.v.t.', c(f['nieuw']), f'[{site(f["bron_nieuw"])}]({f["bron_nieuw"]}): "{c(f["citaat_nieuw"])}"',
                                    f'[{site(f["bron_oud"])}]({f["bron_oud"]}): "{c(f["citaat_oud"])}"', c(f.get('opmerking', ''))]) + ' |')
    return '\n'.join(r + ['', '## Niet gevonden op 23 december 2026', '', '- Hoogste beslagvrije voet per 1 januari 2027 (vanaf 1 juli 2026: € 2.208,48 voor een alleenstaande, Stcrt. 2026, 20221). Vorig jaar verscheen het bedrag op 29 december.',
                          '- Ov-schuld bij DUO, boete van het CAK voor onverzekerden, administratiekosten CJIB en de tarieven voor bewindvoerders in 2027.', '- svb.nl en wetten.overheid.nl waren niet te openen; AOW en kinderbijslag komen uit de Staatscourant en open.overheid.nl, wetteksten uit het Staatsblad en repository.officiele-overheidspublicaties.nl.', ''])


def main():
    d = json.load(open(os.path.join(HIER, 'data.json'), encoding='utf-8')); fout = regels(d); p, t = pagina(d), doc(d)
    if '--check' in sys.argv:
        for pad, w in ((PAGINA, p), (DOC, t)):
            if not os.path.exists(pad) or open(pad, encoding='utf-8').read() != w: fout.append(os.path.relpath(pad, REPO) + ' past niet bij data.json')
        s = open(os.path.join(REPO, 'sitemap.xml'), encoding='utf-8').read() + open(os.path.join(REPO, 'lessons.json'), encoding='utf-8').read()
        if 'jaarwissel' in s: fout.append('staat in sitemap.xml of lessons.json')
        if 'name="robots" content="noindex"' not in p: fout.append('geen noindex')
    else:
        os.makedirs(os.path.dirname(PAGINA), exist_ok=True); open(PAGINA, 'w', encoding='utf-8').write(p); open(DOC, 'w', encoding='utf-8').write(t)
    print('\n'.join(fout) or f'OK: 10 vragen, {len(d["feiten"])} feiten, {len(p) // 1024} kB'); sys.exit(1 if fout else 0)


if __name__ == '__main__':
    main()
