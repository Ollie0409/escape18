#!/usr/bin/env python3
"""Kern van de feitenbank: bank laden, schema controleren, tekst uit pagina's halen en feiten herkennen.
Alleen de standaardbibliotheek. Gebruikt door zoek.py, check.py en bouw.py. Uitleg voor mensen: docs/feitenbank.md."""
import datetime, fnmatch, html, json, os, re, subprocess
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
BANK = WORTEL / 'feiten'
UITZONDERINGEN = Path(__file__).resolve().parent / 'uitzonderingen.json'
LESDATA = 'tools/lesfabriek/src/lesdata/'
THEMAS = {'zorg': 'Zorgverzekering', 'loon': 'Werk en loon', 'studie': 'Studie en DUO', 'wonen': 'Wonen en huur', 'belasting': 'Belasting',
          'geldzorgen': 'Rekeningen, lenen en kopen', 'digid': 'DigiD en post', 'stemmen': 'Stemmen', 'hulp': 'Gratis hulp'}
VERPLICHT = ('id', 'thema', 'titel', 'zin', 'waarde', 'eenheid', 'geldig_van', 'geldig_tot', 'voor_wie', 'bron', 'citaat', 'gelezen',
             'volgende_check', 'risico', 'zoek', 'gebruikt')
MAG_OOK = ('eerder', 'letop', 'uitzondering', 'land')
RISICO = {'hoog': 3, 'midden': 2, 'laag': 1}
MAX_CITAAT = 14

# ---------------------------------------------------------------- bank en schema

def laad_bank(map_=BANK):
    """Alle feiten uit feiten/*.json, met _bestand erbij."""
    uit = []
    for f in sorted(Path(map_).glob('*.json')):
        for feit in json.loads(f.read_text(encoding='utf-8'))['feiten']:
            uit.append(dict(feit, _bestand=f.name))
    return uit


def datum(s):
    return datetime.date.fromisoformat(s)


def _datumfout(s, leeg=False):
    if s is None:
        return not leeg
    try:
        datum(s)
        return False
    except (ValueError, TypeError):
        return True


def schemafouten(feiten):
    """Lijst met zinnen: wat er mis is met de vorm van de bank. Leeg is goed."""
    uit, ids = [], set()
    for f in feiten:
        wie = f.get('id') or '(zonder id)'
        fout = lambda t: uit.append(f'{wie}: {t}')
        for k in VERPLICHT:
            if k not in f:
                fout(f'veld "{k}" ontbreekt')
        for k in f:
            if k not in VERPLICHT + MAG_OOK and not k.startswith('_'):
                fout(f'onbekend veld "{k}"')
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', wie):
            fout('id mag alleen kleine letters, cijfers en streepjes hebben')
        if wie in ids:
            fout('dit id bestaat al')
        ids.add(wie)
        if f.get('thema') not in THEMAS:
            fout(f'onbekend thema "{f.get("thema")}"')
        if f.get('risico') not in RISICO:
            fout('risico is hoog, midden of laag')
        for k, leeg in (('geldig_van', True), ('geldig_tot', True), ('gelezen', False), ('volgende_check', False)):
            if k in f and _datumfout(f[k], leeg):
                fout(f'{k} is geen datum (jjjj-mm-dd)')
        if f.get('geldig_van') and f.get('geldig_tot') and f['geldig_van'] > f['geldig_tot']:
            fout('geldig_van ligt na geldig_tot')
        bron = f.get('bron') or {}
        if not str(bron.get('url', '')).startswith('https://') or not bron.get('naam'):
            fout('bron heeft een naam en een https-link nodig')
        for c in [f.get('citaat')] + [e.get('citaat') for e in f.get('eerder', [])]:
            if not c or len(c.split()) > MAX_CITAAT:
                fout(f'citaat ontbreekt of is langer dan {MAX_CITAAT} woorden')
        if re.search('[\u2013\u2014]', ' '.join(str(f.get(k, '')) for k in ('titel', 'zin', 'voor_wie', 'letop'))):
            fout('geen gedachtestreepjes in de tekst')
        u = f.get('uitzondering')
        if u is not None and not (u.get('naam') and u.get('citaat') and str(u.get('url', '')).startswith('https://')):
            fout('uitzondering heeft een naam, een https-link en een citaat nodig')
        for e in f.get('eerder', []):
            if not {'waarde', 'van', 'tot', 'citaat', 'url'} <= set(e) or _datumfout(e.get('van'), True) or _datumfout(e.get('tot')):
                fout('eerder: elke oude waarde heeft waarde, van, tot, citaat en url')
        for p in (f.get('zoek') or {}).get('patronen', []):
            try:
                if 'w' not in patroon(p).groupindex:
                    fout(f'patroon zonder {{waarde}}: {p}')
            except re.error as e:
                fout(f'patroon klopt niet: {p} ({e})')
        for g in f.get('gebruikt', []):
            if not {'bestand', 'velden'} <= set(g):
                fout('gebruikt: elk item heeft bestand en velden')
    return uit

# ---------------------------------------------------------------- waarden vergelijken

WOORDGETAL = {}
for _n, _ws in {1: 'een één eén one', 2: 'twee two', 3: 'drie three', 4: 'vier four', 5: 'vijf five', 6: 'zes six', 7: 'zeven seven', 8: 'acht eight',
                9: 'negen nine', 10: 'tien ten', 12: 'twaalf twelve', 14: 'veertien fourteen'}.items():
    for _w in _ws.split():
        WOORDGETAL[_w] = _n
MAANDEN = {m: nl for nl, ms in {'januari': 'januari january jan', 'februari': 'februari february feb', 'maart': 'maart march', 'april': 'april', 'mei': 'mei may',
           'juni': 'juni june', 'juli': 'juli july', 'augustus': 'augustus august', 'september': 'september', 'oktober': 'oktober october',
           'november': 'november', 'december': 'december'}.items() for m in ms.split()}
_MND = '|'.join(sorted(MAANDEN, key=len, reverse=True))


def getal(s):
    """'€ 1.511' -> 1511.0, '9,56' en '9.56' -> 9.56, '43,017' -> 43017.0, 'vier' -> 4.0; None als het geen getal is."""
    s = str(s).strip().lower().lstrip('€').strip()
    if s in WOORDGETAL:
        return float(WOORDGETAL[s])
    s = re.sub(r'[.,](?=\d{3}(?!\d))', '', s)
    try:
        return float(s.replace(',', '.'))
    except ValueError:
        return None


def norm(waarde, eenheid=''):
    """Een waarde uit de bank of uit een pagina in een vorm die je kunt vergelijken."""
    if eenheid == 'telefoonnummer':
        return re.sub(r'\D', '', str(waarde))
    if isinstance(waarde, (int, float)):
        return round(float(waarde), 4)
    s = str(waarde).strip().lower()
    m = re.match(r'(\d{1,2})(?:st|nd|rd|th|e)?(?: of)? (%s)\b' % _MND, s)
    if m:
        return f'{int(m.group(1))} {MAANDEN[m.group(2)]}'
    m = re.match(r'(%s) (\d{1,2})\b' % _MND, s)
    if m:
        return f'{int(m.group(2))} {MAANDEN[m.group(1)]}'
    g = getal(s)
    return round(g, 4) if g is not None else s


def toon(waarde, eenheid=''):
    """Zoals een lezer het ziet: 9.56 + 'euro per uur' -> '€ 9,56 per uur'."""
    if isinstance(waarde, str):
        return waarde
    s = f'{waarde:,.2f}' if waarde != int(waarde) else f'{int(waarde):,}'
    s = s.replace(',', 'x').replace('.', ',').replace('x', '.')
    if eenheid.startswith('euro'):
        return ('€\u00a0' + s + eenheid[4:]).strip()
    if eenheid.startswith('procent'):
        return s + '%' + eenheid[7:]
    if waarde == 1:
        eenheid = {'maanden': 'maand', 'dagen': 'dag', 'werkgevers': 'werkgever'}.get(eenheid, eenheid)
    return f'{s} {eenheid}'.strip()

# ---------------------------------------------------------------- patronen

BEDRAG = r'(?:\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,]\d{2}(?!\d))?'
_TUSSEN = r'(?:[^.!?\n]|[.](?=\d)){0,%d}?'
STUKJES = {'{euro}': r'€\s?(?P<w>' + BEDRAG + ')', '{procent}': r'(?P<w>\d+(?:[.,]\d+)?)\s?(?:%|procent\b|percent\b)',
           '{getal}': r'(?<![\w.,€])(?P<w>\d+|' + '|'.join(sorted(WOORDGETAL, key=len, reverse=True)) + r')(?![\w])',
           '{datum}': r'(?<!\d)(?P<w>\d{1,2}(?:st|nd|rd|th)?(?: of)? (?:%s)|(?:%s) \d{1,2}(?!\d))\b' % (_MND, _MND),
           '{dag}': r'(?<!\d)(?P<w>\d{1,2})(?:e|st|nd|rd|th)\b', '{tel}': r'(?P<w>0[89]00[ -]*\d[\d ]{2,7}\d)',
           '{..}': _TUSSEN % 60, '{...}': _TUSSEN % 130}


def patroon(p):
    for k, v in STUKJES.items():
        p = p.replace(k, v)
    return re.compile(p, re.I)


def letterlijk(waarde, eenheid):
    """Een patroon voor de waarde zelf, alleen als die zo eigen is dat toeval onwaarschijnlijk is (9,56 wel, 400 niet)."""
    if eenheid == 'telefoonnummer':
        return re.compile(r'[ -]*'.join(re.sub(r'\D', '', str(waarde))) + r'(?!\d)')
    if not isinstance(waarde, (int, float)):
        return None
    heel, cent = divmod(round(waarde * 100), 100)
    if cent == 0 and (heel < 1000 or heel % 100 == 0):
        return None
    h = f'{heel:,}'.replace(',', '[.,]?')
    c = f'[.,]{cent:02d}' if cent else r'(?:[.,](?:00|-))?'
    if eenheid.startswith('procent'):
        c = f'[.,]{cent:02d}'.replace('0', '0?') if cent % 10 == 0 else c
        return re.compile(r'(?<![\d.,])' + h + c + r'\s?(?:%|procent)')
    return re.compile(r'(?<![\d.,])' + h + c + r'(?!\d|[.,]\d)')

# ---------------------------------------------------------------- tekst uit bestanden

NIET = ('feiten/*', 'bron/*', 'node_modules/*', '*/node_modules/*', 'tests/*', 'assets/*', 'docs/*', 'specs/*', 'backend/*', 'platform/core/*', '.git/*',
        'tools/feiten/*', 'tools/lesfabriek/src/*', '*/test-results/*', '*/playwright-report/*', 'google*.html')


def _schoon(s):
    s = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), s)
    s = html.unescape(re.sub(r'<[^<>]*>', ' ', s)).replace('\u00a0', ' ').replace('\u202f', ' ')
    return re.sub(r'\s+', ' ', re.sub(r'\*\*', '', s)).strip()


# Een feit heeft altijd een getal, een getalwoord of een van deze woorden in de tekst. De rest slaan we over: dat scheelt veel tijd.
KANS = re.compile(r'\d|\b(?:' + '|'.join(WOORDGETAL) + r'|kwartaal|quarter|maand na|month after)\b', re.I)


def _velden(x, pad=''):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from _velden(v, f'{pad}.{k}' if pad else str(k))
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from _velden(v, f'{pad}[{i}]')
    elif isinstance(x, str):
        yield pad, x


# In deze velden mag een getal verzonnen of met opzet fout zijn: brieven en apps in het verhaal, antwoordopties, vragen en hints.
VERHAAL = re.compile(r'\.docs\.|\.options\[|\.(prompt|situ|short|intro|hint|retry|example|clue\w*|q|b)(\b|\[)|\.items\[\d+\]\.(?!fix)|^check\.|\.lines\[\d+\]\[2\]$|cycli')


def stukken_json(bestand, tekst):
    """Elk tekstveld van een lesdatabestand: (bestand, veld, tekst, omgeving, verhaal)."""
    d = json.loads(tekst)
    delen = {}
    for pad, s in _velden(d):
        if pad.startswith('sources') or '_bron' in pad or pad in ('checked', 'validUntil', 'slug'):
            continue
        delen.setdefault(re.match(r'[^.\[]+(\[\d+\])?', pad).group(0), []).append((pad, _schoon(s)))
    for groep in delen.values():
        omgeving = ' '.join(s for _, s in groep)
        for pad, s in groep:
            if KANS.search(s):
                yield {'bestand': bestand, 'veld': pad, 'tekst': s, 'omgeving': omgeving, 'verhaal': bool(VERHAAL.search(pad)) and '.rules.' not in pad}


def stukken_tekst(bestand, tekst):
    """Een html-, js-, md- of yaml-bestand, regel voor regel; het veld is het regelnummer. Lange regels gaan per tekst tussen aanhalingstekens."""
    leeg = lambda m: '\n' * m.group(0).count('\n')
    tekst = re.sub(r'data:[\w/+.-]+;base64,[\w+/=]+', '', tekst)
    if bestand.endswith('.html'):
        tekst = re.sub(r'<style.*?</style>|<svg.*?</svg>|<!--.*?-->', leeg, tekst, flags=re.S | re.I)
    regels = tekst.split('\n')
    schoon = [_schoon(r) if len(r) < 1500 else None for r in regels]
    for i, r in enumerate(regels):
        if schoon[i] is not None:
            if schoon[i] and KANS.search(schoon[i]):
                omg = ' '.join(s for s in schoon[max(0, i - 30):i + 31] if s)
                yield {'bestand': bestand, 'veld': f'regel {i + 1}', 'tekst': schoon[i], 'omgeving': omg, 'verhaal': False}
            continue
        delen = [_schoon(x) for x in r.split('"')]
        for j, s in enumerate(delen):
            if len(s) > 3 and re.search(r'[a-z]{3}|€', s) and KANS.search(s):
                yield {'bestand': bestand, 'veld': f'regel {i + 1}', 'tekst': s, 'omgeving': ' '.join(delen[max(0, j - 12):j + 13]), 'verhaal': False}


def _mee(naam, namen):
    if naam.startswith(LESDATA) and naam.endswith('.json'):
        return True
    if any(fnmatch.fnmatch(naam, p) for p in NIET) or not naam.endswith(('.html', '.js')):
        return False
    # een gebouwde les staat al in lesdata: route-18/index.html <- lesdata/route-18.json, g/rotterdam/x <- g__rotterdam__x.json
    return not (naam.endswith('/index.html') and LESDATA + naam[:-len('/index.html')].replace('/', '__') + '.json' in namen)


def stukken(wortel=WORTEL, tak=None, map_=None):
    """Alle tekst van alle pagina's en lesdata. tak: lees een andere git-tak (zonder uitchecken). map_: lees een losse map (bijvoorbeeld 18 Hulp)."""
    if map_:
        for p in sorted(Path(map_).rglob('*')):
            if p.is_file() and p.suffix in ('.md', '.yaml', '.yml', '.json', '.html', '.js', '.txt'):
                t = p.read_text(encoding='utf-8', errors='replace')
                yield from (stukken_json if p.suffix == '.json' else stukken_tekst)(str(p.relative_to(map_)), t)
        return
    if tak:
        namen = subprocess.run(['git', 'ls-tree', '-r', '--name-only', tak], cwd=wortel, capture_output=True, text=True, check=True).stdout.split('\n')
        lees = lambda n: subprocess.run(['git', 'show', f'{tak}:{n}'], cwd=wortel, capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    else:
        namen = []
        for d, mappen, fs in os.walk(wortel):
            mappen[:] = sorted(m for m in mappen if m not in ('.git', 'node_modules'))
            namen += [os.path.relpath(os.path.join(d, f), wortel).replace(os.sep, '/') for f in fs]
        lees = lambda n: (Path(wortel) / n).read_text(encoding='utf-8', errors='replace')
    alle = set(namen)
    for n in sorted(alle):
        if _mee(n, alle):
            yield from (stukken_json if n.endswith('.json') else stukken_tekst)(n, lees(n))

# ---------------------------------------------------------------- feiten herkennen

GOED, OUD, OUD_KAAL, ANDERS, VERHAALTJE = 'klopt', 'oude waarde, jaar staat erbij', 'oude waarde zonder jaar', 'ander getal', 'ander getal in verhaal of antwoordoptie'


def _zin(tekst, a, b):
    """De zin om een treffer heen, hoogstens 240 tekens."""
    begin = max((m.end() for m in re.finditer(r'[.!?]\s', tekst[:a])), default=0)
    m = re.search(r'[.!?](\s|$)', tekst[b:])
    eind = b + m.end() if m else len(tekst)
    return tekst[max(begin, a - 120):min(eind, b + 120)].strip()


def _oordeel(feit, w, stuk, a, b):
    if w == norm(feit['waarde'], feit['eenheid']) or w in [norm(x, feit['eenheid']) for x in feit['zoek'].get('ook_goed', [])]:
        return GOED
    t = stuk['tekst']
    buurt = t[max(0, a - 160):b + 160] if len(t) > 40 else stuk['omgeving']
    nieuw = letterlijk(feit['waarde'], feit['eenheid'])
    for e in feit.get('eerder', []):
        if w == norm(e['waarde'], feit['eenheid']):
            jaren = {e['tot'][:4], (e.get('van') or e['tot'])[:4]}
            # oud en nieuw naast elkaar in een tabel is een vergelijking, geen fout
            if stuk['verhaal'] or any(j in buurt for j in jaren) or (nieuw and nieuw.search(buurt)) or re.search(r'\b(was|waren|daarvoor|eerder|vroeger|tot 1 januari|used to be|before)\b', buurt):
                return OUD
            return OUD_KAAL
    return VERHAALTJE if stuk['verhaal'] else ANDERS


def zoek_feit(feit, stuks):
    """Alle plekken waar het feit staat. Een treffer: bestand, veld, zin, waarde (genormaliseerd) en oordeel."""
    z = feit['zoek']
    pats = [patroon(p) for p in z.get('patronen', [])]
    context = re.compile(z['context'], re.I) if z.get('context') else None
    letters = [l for l in [letterlijk(feit['waarde'], feit['eenheid'])] + [letterlijk(e['waarde'], feit['eenheid']) for e in feit.get('eerder', [])] if l]
    uit = {}
    for s in stuks:
        t = s['tekst']
        plek = [(m.start('w'), m.end('w')) for p in pats for m in p.finditer(t)] + [(m.start(), m.end()) for l in letters for m in l.finditer(t)]
        if plek and (not context or context.search(s['omgeving'])):  # een treffer telt alleen mee bij het juiste onderwerp
            for a, b in plek:
                uit.setdefault((s['bestand'], s['veld'], a), (s, a, b))
    treffers = []
    for (bestand, veld, _), (s, a, b) in uit.items():
        w = norm(re.sub(r'\s?(%|procent)$', '', s['tekst'][a:b]), feit['eenheid'])
        treffers.append({'feit': feit['id'], 'bestand': bestand, 'veld': veld, 'zin': _zin(s['tekst'], a, b), 'gevonden': s['tekst'][a:b],
                         'oordeel': _oordeel(feit, w, s, a, b)})
    return treffers


def laad_uitzonderingen(pad=UITZONDERINGEN):
    return json.loads(Path(pad).read_text(encoding='utf-8'))['uitzonderingen'] if Path(pad).exists() else []


def uitzondering(treffer, lijst):
    for u in lijst:
        if fnmatch.fnmatch(treffer['feit'], u['feit']) and fnmatch.fnmatch(treffer['bestand'], u['bestand']) and u.get('tekst', '') in treffer['zin']:
            return u
    return None


def gebruikt(treffers):
    """Treffers met een goede waarde als lijst voor het veld 'gebruikt': per bestand de velden."""
    per = {}
    for t in treffers:
        if t['oordeel'] in (GOED, OUD):
            per.setdefault(t['bestand'], []).append(t['veld'])
    return [{'bestand': b, 'velden': sorted(set(v), key=lambda x: [int(y) if y.isdigit() else y for y in re.split(r'(\d+)', x)])} for b, v in sorted(per.items())]


def schrijf_bank(feiten, map_=BANK):
    """Schrijft de bank terug, met een vaste vorm zodat git alleen echte wijzigingen toont."""
    per = {}
    for f in feiten:
        per.setdefault(f['_bestand'], []).append(f)
    for naam, lijst in per.items():
        regels = []
        for f in lijst:
            velden = []
            for k in [x for x in VERPLICHT + MAG_OOK if x in f]:
                v = f[k]
                if k in ('gebruikt', 'eerder') and v:
                    v = '[\n' + ',\n'.join('        ' + json.dumps(x, ensure_ascii=False) for x in v) + '\n      ]'
                else:
                    v = json.dumps(v, ensure_ascii=False)
                velden.append(f'      {json.dumps(k)}: {v}')
            regels.append('    {\n' + ',\n'.join(velden) + '\n    }')
        (Path(map_) / naam).write_text('{\n  "feiten": [\n' + ',\n'.join(regels) + '\n  ]\n}\n', encoding='utf-8')
