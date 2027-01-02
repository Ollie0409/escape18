#!/usr/bin/env python3
"""Laadt alles wat De bron toont en zet het in één vorm.

Drie lagen, in deze volgorde:
  1. feiten/*.json                 de feitenbank (blijft de plek voor feiten die ook in onze lessen staan)
  2. tools/bron/bron.json          "aanpassing" maakt bankfeiten klaar voor deze pagina, "nieuw" zijn extra feiten
  3. tools/bron/januarilijst.json  de januarilijst, ongewijzigd overgenomen; januari-koppeling.json zegt welke punten mee mogen. Mag ontbreken.

Bij elk feit hoort een regel in uitzonderingen.json: waar we zochten naar uitzonderingen, en wat we vonden. Zonder die regel is het een fout.

Eén feit: id, thema, titel, groep, kort, wie, letop, tabel, check, periodes. Eén periode: van, tot, w, bij, zin, zin_straks, citaat, bron, url, gelezen, na.
"na" is de laatste dag waarop we de waarde nog als actueel laten zien. Een feit met "buiten_pagina" (de reden) staat wel in de lijst, maar niet op de pagina. Alleen de standaardbibliotheek."""
import datetime, json, re, sys
from pathlib import Path
HIER = Path(__file__).resolve().parent
sys.path.append(str(HIER.parent / 'feiten'))
import kern  # noqa: E402

BRON, JANUARI, KOPPELING, UITZ = HIER / 'bron.json', HIER / 'januarilijst.json', HIER / 'januari-koppeling.json', HIER / 'uitzonderingen.json'
MND = 'januari februari maart april mei juni juli augustus september oktober november december'.split()
# Alleen de overheid zelf en organisaties die een wet uitvoeren of een wettelijk register bijhouden.
OFFICIEEL = ('rijksoverheid.nl', 'belastingdienst.nl', 'duo.nl', 'digid.nl', 'hetcak.nl', 'kiesraad.nl', 'officielebekendmakingen.nl', 'overheid.nl', 'officiele-overheidspublicaties.nl', 'acm.nl',
             'nlarbeidsinspectie.nl', 'zorginstituutnederland.nl', 'mijnkredietregistratie.nl', 'huurcommissie.nl', 'juridischloket.nl', 'cbr.nl', 'svb.nl', 'uwv.nl', 'tweedekamer.nl', 'rdw.nl', 'kvk.nl', 'rechtspraak.nl')
MAX_ZIN = 26


def dag(s):
    j, m, d = s.split('-')
    return f'{int(d)} {MND[int(m) - 1]} {j}'


def nb(s):
    """Een bedrag breekt nooit af tussen euroteken en getal."""
    return re.sub(r'€ (?=\d)', '€\u00a0', s or '')


def plat(s):
    """Tekst zoals je hem vergelijkt: tabelstrepen en witruimte tellen niet mee."""
    s = re.sub(r'[\u00ad\u200b<]', '', s).replace('\u2019', "'").replace('\u2018', "'").replace('|', ' ')
    return re.sub(r'\s+', ' ', s.replace('\xa0', ' ')).strip().lower()


def later(datum, dagen):
    return (kern.datum(datum) + datetime.timedelta(days=dagen)).isoformat()


def _periode(f, van, tot, w, bij, bron, url, citaat, zin=None, gelezen=None):
    j = (van or tot or f['gelezen'])[:4]
    sjab = zin or f['zin']
    vul = lambda v: nb(sjab.replace('{v}', v).replace('{w}', w).replace('{j}', j).replace('{sj}', f'{j}-{int(j) + 1}'))
    gelezen = gelezen or f['gelezen']
    na = min(tot or f['check'], later(gelezen, 365))
    return dict(van=van, tot=tot, w=nb(w), bij=nb(bij), zin=vul(''), zin_straks=vul(f'vanaf {dag(van)} ' if van else ''), citaat=nb(citaat), bron=bron, url=url, gelezen=gelezen, na=na)


def _uit_bank(b, a):
    """Een feit uit de feitenbank, met de aanpassing voor deze pagina eroverheen."""
    f = dict(id=b['id'], thema=a.get('thema', b['thema']), titel=a.get('titel', b['titel']), zin=a.get('zin', b['zin']), wie=a.get('wie', b['voor_wie']),
             letop=a.get('letop', b.get('letop')), check=b['volgende_check'], gelezen=b['gelezen'], groep=a.get('groep'), kort=a.get('kort'), tabel=a.get('tabel', False), herkomst='bank')
    if 'periodes' in a:
        return f, a['periodes']
    def wb(waarde, jaar):
        t = a.get('ws', {}).get(jaar) or (a['w'] if 'w' in a else kern.toon(waarde, b['eenheid'] if b['eenheid'] not in ('datum', 'telefoonnummer') else ''))
        m = re.match(r'(€[\u00a0 ][\d.,]+|[\d.,]+%)\s*(.*)$', t)
        w, rest = (m.group(1), m.group(2)) if m else (t, '')
        return w, a.get('bij', rest)
    cit = a.get('citaten', {})
    rijen = [(b['geldig_van'] if 'van' not in a else a['van'], b['geldig_tot'], b['waarde'], a.get('citaat', b['citaat']), b['bron']['url'], b['bron']['naam'])]
    rijen += [(x['van'], x['tot'], x['waarde'], x['citaat'], x['url'], b['bron']['naam'] if x['url'] == b['bron']['url'] else None) for x in b.get('eerder', [])]
    uit = []
    for van, tot, waarde, citaat, url, naam in rijen:
        w, bij = wb(waarde, (van or tot or '')[:4])
        # de naam van de bron bij een ouder jaar: dezelfde pagina, een jaar eerder
        uit.append([van, tot, w, bij, (naam or b['bron']['naam'].replace('2027', '2026'), url), cit.get(van, citaat), a.get('zinnen', {}).get(van)])
    return f, uit


def laad(bron=BRON, januari=JANUARI, bank=None, alles=False):
    """Geeft (themas, feiten). themas: [[id, naam, uitleg], ...]. feiten staan op volgorde van de pagina. alles=True geeft ook de feiten die niet op de pagina staan."""
    d = json.loads(Path(bron).read_text(encoding='utf-8'))
    bronnen, rauw = d['bronnen'], []
    bankfeiten = kern.laad_bank() if bank is None else bank
    over = set(d['aanpassing']) - {b['id'] for b in bankfeiten}
    if over:
        raise SystemExit('bron.json past feiten aan die niet in de bank staan: ' + ', '.join(sorted(over)))
    for b in bankfeiten:
        rauw.append(_uit_bank(b, d['aanpassing'].get(b['id'], {})))
    for x in d['nieuw']:
        f = dict(id=x['id'], thema=x['thema'], titel=x['titel'], zin=x['zin'], wie=x['wie'], letop=x.get('letop'), check=x['check'], gelezen=x.get('gelezen', d['gelezen']),
                 groep=x.get('groep'), kort=x.get('kort'), tabel=x.get('tabel', False), herkomst='nieuw', buiten_pagina=x.get('buiten_pagina'))
        rauw.append((f, x['periodes']))
    if januari and Path(januari).exists():
        rauw = _januari(rauw, json.loads(Path(januari).read_text(encoding='utf-8')), d)
    uit = {}
    for f, per in rauw:
        if f['id'] in uit:
            raise SystemExit(f"id staat dubbel: {f['id']}")
        f['periodes'] = []
        for p in per:
            van, tot, w, bij, br, citaat, *rest = p
            naam, url = bronnen[br] if isinstance(br, str) else br
            f['periodes'].append(_periode(f, van, tot, w, bij, naam, url, citaat, *rest))
        f['periodes'].sort(key=lambda p: p['van'] or '0')
        f['periodes'] = _samen(f['periodes'])
        f['letop'] = nb(f['letop']) if f.get('letop') else None
        for k in ('wie', 'titel', 'kort', 'groep'):
            f[k] = nb(f[k]) if f[k] else f[k]
        uit[f['id']] = f
    for i, u in json.loads(UITZ.read_text(encoding='utf-8'))['feiten'].items():
        if i in uit:
            uit[i]['uitz'] = dict(u, gelezen=u.get('gelezen', '2026-12-24'), citaten=[[naam, url, nb(cit), *rest] for naam, url, cit, *rest in u.get('citaten', [])])
    for i, w in d.get('zoek', {}).items():
        uit[i]['zoek'] = w
    volg = {i: (n, k) for n, t in enumerate(d['themas']) for k, i in enumerate(t[3])}
    themas = [t[:3] for t in d['themas']]
    plek = {t[0]: n for n, t in enumerate(themas)}
    feiten = sorted((f for f in uit.values() if alles or not f.get('buiten_pagina')), key=lambda f: (plek[f['thema']], volg.get(f['id'], (0, 999))[1]))
    return themas, feiten


def _samen(ps):
    """Blijft een waarde gelijk in de volgende periode van dezelfde bron? Dan is het voor de lezer één periode, met beide officiële zinnen: "zin 1 (...) zin 2"."""
    uit = []
    for p in ps:
        v = uit[-1] if uit else None
        if v and v['tot'] and p['van'] == later(v['tot'], 1) and (v['w'], v['bij'], v['url']) == (p['w'], p['bij'], p['url']):
            v.update(tot=p['tot'], na=max(v['na'], p['na']), citaat=v['citaat'] + ' (...) ' + p['citaat'])
        else:
            uit.append(p)
    return uit


def _januari(rauw, jan, d):
    """Voegt de januarilijst toe volgens januari-koppeling.json. Citaat, link en leesdag komen uit de lijst zelf; de koppeling noemt alleen waarde en periode."""
    kop = json.loads(KOPPELING.read_text(encoding='utf-8'))
    punten, op = {p['id']: p for p in jan['punten']}, {f['id']: (f, per) for f, per in rauw}
    volg = {t[0]: t[3] for t in d['themas']}
    for x in kop['feiten']:
        punt = punten.get(x['punt'])
        if not punt or punt['zekerheid'] != 'hoog':
            raise SystemExit(f"januarilijst: punt {x['punt']} ontbreekt of is niet zeker genoeg")
        per = []
        for van, tot, w, bij, welk, *lang in x['periodes']:
            b = punt['bron_oud'] if welk == 'oud' else punt['bronnen'][0]
            per.append([van, tot, w, bij, (b['naam'], b['url']), lang[0] if lang else b['citaat'], None, b['gelezen']])
        if 'feit' in x:
            f, oud = op[x['feit']]
            f['herkomst'] += '+januarilijst'
            van = {p[0] for p in per}
            oud[:] = [p for p in oud if p[0] not in van] + per
            continue
        rauw.append((dict(id=x['id'], thema=x['thema'], titel=x['titel'], zin=x['zin'], wie=x['wie'], letop=x.get('letop'), check=x['check'], gelezen=punt['bronnen'][0]['gelezen'], groep=x.get('groep'),
                          kort=x.get('kort'), tabel=x.get('tabel', False), herkomst='januarilijst'), per))
        if x['id'] not in volg[x['thema']]:
            volg[x['thema']].insert(volg[x['thema']].index(x['na']) + 1, x['id'])
    return rauw


def januari_open():
    """Punten uit de januarilijst waar nog niemand over besliste: niet op de pagina, niet bewust weggelaten."""
    if not JANUARI.exists():
        return []
    kop = json.loads(KOPPELING.read_text(encoding='utf-8'))
    bekend = {x['punt'] for x in kop['feiten']} | set(kop['staat_er_al']) | set(kop['wacht_op_vakmens']) | set(kop['bewust_niet'])
    return [(p['id'], p['zekerheid']) for p in json.loads(JANUARI.read_text(encoding='utf-8'))['punten'] if p['id'] not in bekend]


UITKOMST = ('nieuw gevonden', 'stond er al', 'geen', 'niet te openen')


def _officieel(url):
    host = re.sub(r'^https://([^/]+)/.*', r'\1', url)
    return url.startswith('https://') and any(host == o or host.endswith('.' + o) for o in OFFICIEEL)


GETAL = re.compile(r'\d[\d.,]*\d|\d')


def _zonderpunt(s):
    """'1.448,05' en '1448,05' zijn hetzelfde bedrag."""
    return re.sub(r'(?<=\d)\.(?=\d{3}(?!\d))', '', s)


def fouten(themas, feiten):
    """Lijst met zinnen: wat er niet klopt. Leeg is goed. Dit is de poort: met een fout wordt de pagina niet gemaakt."""
    uit, ids = [], {t[0] for t in themas}
    for f in feiten:
        fout = lambda t: uit.append(f"{f['id']}: {t}")
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', f['id']):
            fout('id mag alleen kleine letters, cijfers en streepjes hebben')
        if f['thema'] not in ids:
            fout(f"onbekend thema {f['thema']}")
        if bool(f['groep']) != bool(f['kort']):
            fout('groep en kort horen bij elkaar')
        if not f['periodes']:
            fout('geen periode')
        u = f.get('uitz')
        if not u or not u['waar'] or u['uitkomst'] not in UITKOMST:
            fout('niemand zocht naar uitzonderingen: zet een regel in uitzonderingen.json')
        elif u['uitkomst'] == UITKOMST[0] and not u['wat']:
            fout('uitzondering gevonden, maar er staat niet bij welke')
        for naam, url, cit, *_ in (u or {}).get('citaten', []):
            if len(cit) < 8 or not _officieel(url):
                fout(f'uitzondering zonder officiële zin of bron: {url}')
        eigen = ' '.join([f['titel'], f['wie'], f['letop'] or '', f['kort'] or '', f['groep'] or ''])
        for k, p in enumerate(f['periodes']):
            eigen += ' ' + p['zin'] + ' ' + p['zin_straks']
            if not p['citaat'] or len(p['citaat']) < 8:
                fout('periode zonder letterlijke officiële zin')
            if not _officieel(p['url']):
                fout(f"geen officiële bron: {p['url']}")
            if p['van'] and p['tot'] and p['van'] > p['tot']:
                fout('van ligt na tot')
            if k and (not p['van'] or not f['periodes'][k - 1]['tot'] or f['periodes'][k - 1]['tot'] >= p['van']):
                fout('periodes lopen door elkaar')
            if len(max(re.split(r'(?<=[.?!]) ', p['zin']), key=lambda z: len(z.split())).split()) > MAX_ZIN:
                fout('zin is te lang voor B1')
            # Het getal dat wij groot tonen moet in de officiële zin staan. Zo kan een tikfout er niet door.
            for g in GETAL.findall(p['w']):
                if not re.search(r'(?<![\d.,])' + re.escape(_zonderpunt(g)) + r'(?![\d]|[.,]\d)', _zonderpunt(p['citaat'])) and not (f['id'], g) in LOS:
                    fout(f"{g} staat niet in de officiële zin: {p['citaat'][:80]}")
        if re.search('[\u2013\u2014]', eigen):
            fout('geen gedachtestreepjes in onze eigen tekst')
        if '{' in eigen:
            fout('leeg sjabloonveld in de tekst')
    return uit


# Getallen die in de officiële zin als woord staan, of die uit de zin volgen. Bewust kort: elke regel is een keuze die een mens moet kunnen nakijken.
LOS = {('zorgverzekering-regelen', '1'),    # "binnen een maand"
       ('abonnement-opzeggen', '1')}


def toestand(f, vandaag):
    """Wat de lezer op een dag ziet: ('nu', periode) of ('check', laatst bekende periode of None). Hetzelfde als in bron.js; de e2e-test vergelijkt ze."""
    nu = [p for p in f['periodes'] if (not p['van'] or p['van'] <= vandaag) and (not p['tot'] or vandaag <= p['tot'])]
    if nu and vandaag <= nu[0]['na']:
        return 'nu', nu[0]
    eerder = [p for p in f['periodes'] if not p['van'] or p['van'] <= vandaag]
    return 'check', (eerder[-1] if eerder else None)


if __name__ == '__main__':
    t, f = laad(alles=True)
    x = fouten(t, f)
    print('\n'.join(x) or 'geen fouten')
    print(len(f), 'feiten,', sum(len(a['periodes']) for a in f), 'periodes; januarilijst', 'gevonden' if JANUARI.exists() else 'nog niet aanwezig')
    for i, z in januari_open():
        print(f'januarilijst: nog niet over besloten: {i} ({z})')
    sys.exit(1 if x else 0)
