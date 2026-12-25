#!/usr/bin/env python3
"""kies.py: maakt van de API-uitvoer (modelwerk) een schone itembank en een lijst met kandidaten voor de Terugblik.

  python3 tools/terugblik/kies.py --api <map met per-les/> bank            schrijft docs/itembank/<slug>.json en overzicht.json
  python3 tools/terugblik/kies.py --api <map met per-les/> toon <slug>     print de kandidaten van een les, met de regels en checkvragen

De API-uitvoer staat buiten de repository. Wat het script per item doet:
1. Pakt de herstelde versie als die daarna gesteund is, anders het oorspronkelijke item als dat gesteund is. De rest gaat niet naar de bank.
2. Controleert de vorm: goed antwoord strikt het langst of het kortst, dubbele opties, bronsleutel die niet in de les staat, streepjes.
3. Vergelijkt met de gemeten vragen van die les (start- en eindcheck, vorm A en B): 5 of meer woorden achter elkaar gelijk, of grotendeels dezelfde
   inhoudswoorden. Zo'n item krijgt `lijktOpMeting: true` en mag voor het einde van de pilot nergens in een les of terugblik.
4. Geeft een status: `kandidaat` (niets gevonden), `nakijken` (een vormpunt) of `niet voor pilot` (lijkt op een gemeten vraag).
"Gesteund" betekent: een model heeft het item naast de lesdata gelegd. Geen mens, en geen controle bij de bron zelf."""
import argparse, collections, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lesdata

ROOT = lesdata.ROOT
SOORT = {'parallel': 'variant van een checkvraag', 'herhaalquiz': 'ophaalvraag', 'vervolgcheck': 'nieuwe situatie, kort', 'transfer': 'nieuwe situatie, langer'}
STOP = set('de het een en of in op van voor met je jij jouw zijn haar hij zij ze is dat die dit deze niet wel wat welke wie waar wanneer hoe hoeveel aan bij om te er dan als maar ook nog naar uit door tot per moet mag kan wil heeft hebt krijgt krijg wordt word gaat ga doet doe klopt geen meer tegen over na al zo want omdat jaar maand euro'.split())
PILOT = ('route-18', 'verzekerd')  # lessen met een vervolgmeting: hun checkvragen gelden voor elke les
HAND = {  # met de hand gelezen op 23 december 2026: te dicht bij een gemeten vraag, al vond de automatische controle dat niet
    'bankzaken/transfer/T1': ('B4', 'zelfde geval: geld doorsturen voor een kennis'),
    'studiefinanciering/vervolgcheck/F4': ('route-18 C3', 'zelfde geval: studiefinanciering stopt voor 1 februari'),
    'studieschuld/vervolgcheck/F1': ('studiefinanciering B3', 'zelfde geval: collegegeldkrediet na een diploma'),
    'studieschuld/transfer/T2': ('studiefinanciering B3', 'zelfde geval: collegegeldkrediet na een diploma'),
    'eerste-maand/herhaalquiz/H1': ('route-18 XA', 'zelfde vraag: eerste premiemaand na je 18e'),
    'je-eerste-maand-vmbo/vervolgcheck/F1': ('route-18 XA', 'zelfde vraag: eerste premiemaand na je 18e'),
    'zorgpremie-achterstand/herhaalquiz/H1': ('route-18 XA', 'zelfde vraag: eerste premiemaand na je 18e'),
    'zorgpremie-achterstand/vervolgcheck/F1': ('route-18 XA', 'zelfde vraag: eerste premiemaand na je 18e'),
    'zorgpremie-achterstand/transfer/T3': ('route-18 XA', 'zelfde vraag: eerste premiemaand na je 18e'),
}
STREEP = re.compile('[\u2013\u2014]')


def norm(t):
    t = unicodedata.normalize('NFD', str(t).lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.findall(r'[a-z0-9]+', t)


def ngrams(w, n=5):
    return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)}


def inhoud(t):
    return {w for w in norm(t) if w not in STOP and len(w) > 2}


def lijkt_op(item, checks):
    """(id van de checkvraag, reden) als het item te dicht bij een gemeten vraag ligt, anders None"""
    vraag = (item.get('situatie') or '') + ' ' + item['prompt']
    opties = [o[1] for o in item['options']]
    goed = next((o[1] for o in item['options'] if o[0] == item['correct']), '')
    for c in checks:
        cv, co = c['prompt'], [o[1] for o in c['opties']]
        cg = next((o[1] for o in c['opties'] if o[0] == c['goed']), '')
        if ngrams(norm(vraag)) & ngrams(norm(cv)): return c['id'], 'vraag deelt 5 woorden achter elkaar'
        for o in opties:
            for p in co:
                if ngrams(norm(o)) & ngrams(norm(p)): return c['id'], 'optie deelt 5 woorden achter elkaar'
        a, b = inhoud(vraag + ' ' + ' '.join(opties)), inhoud(cv + ' ' + ' '.join(co))
        if a and b and len(a & b) / min(len(a), len(b)) >= .6: return c['id'], 'grotendeels dezelfde inhoudswoorden'
        zelfde = sum(1 for o in opties if any(norm(o) == norm(p) for p in co))
        if zelfde >= 3: return c['id'], 'dezelfde antwoorden'
        if norm(goed) == norm(cg) and len(inhoud(vraag) & inhoud(cv)) >= 3: return c['id'], 'zelfde goede antwoord en zelfde kern'
    return None


def beste(it):
    """(item, controlestatus) of (None, reden)"""
    h = it.get('_herstel')
    if h and str(h.get('_status', '')).startswith('gecontroleerd: gesteund') and h.get('item'):
        return dict(it, **h['item']), 'hersteld en daarna gesteund'
    s = it.get('_status', '')
    if s.startswith('gecontroleerd: gesteund (taal'): return it, 'gesteund, taalpunt'
    if s.startswith('gecontroleerd: gesteund'): return it, 'gesteund'
    return None, s.replace('gecontroleerd: ', '').replace(' (fix in _controle)', '') or 'ongecontroleerd'


HERNOEMD = {('huurder-rechten', 'bdWijz'): 'bdWijzigen'}  # bronsleutels die na de API-runs een andere naam kregen


def sleutel(k, les):
    k = HERNOEMD.get((les['slug'], k), k)
    if k in les['bronnen']: return k
    for s, b in les['bronnen'].items():
        if k in (b['naam'], b['url']): return s
    return None


def lees(api, slug):
    d = json.load(open(os.path.join(api, 'per-les', slug, 'upgrade-items.json'), encoding='utf-8'))
    hq = d.get('herhaalquiz') or {}
    delen = [('parallel', p.get('bron'), i) for p in d['parallel'] for i in p['items']]
    delen += [('herhaalquiz', None, i) for i in (hq.get('items', []) if isinstance(hq, dict) else [])]
    delen += [(k, None, i) for k in ('vervolgcheck', 'transfer') for i in d.get(k) or []]
    return d, delen


def gemeten(slug):
    """de checkvragen van deze les, plus die van de pilotlessen (met de naam van de les ervoor)"""
    return lesdata.les(slug)['checks'] + [dict(c, id=f'{p} {c["id"]}') for p in PILOT if p != slug for c in lesdata.les(p)['checks']]


def verwerk(api, slug):
    les, tel = lesdata.les(slug), collections.Counter()
    gebruikt = {v['basis'] for v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vragen', slug + '.json'), encoding='utf-8'))['vragen']}
    d, delen = lees(api, slug)
    items, gezien, ids = [], set(), collections.Counter()
    for soort, bron, ruw in delen:
        tel['totaal'] += 1
        it, stat = beste(ruw)
        if it is None: tel['weg: ' + stat] += 1; continue
        if it.get('control') or str(bron or it['id']).startswith('X'): tel['weg: controlevraag, geen lesstof'] += 1; continue
        opts = [[o[0], o[1]] for o in it['options']]
        punten, L = [], {o[0]: len(o[1]) for o in opts}
        c = it['correct']
        if c not in L: tel['weg: geen goed antwoord'] += 1; continue
        rest = [v for k, v in L.items() if k != c]
        if L[c] > max(rest): punten.append('goed antwoord is het langst')
        if L[c] < min(rest): punten.append('goed antwoord is het kortst')
        if len({' '.join(norm(o[1])) or o[1] for o in opts}) < len(opts): punten.append('twee gelijke opties')
        srcs = [sleutel(k, les) for k in it.get('sources') or []]
        if not srcs or None in srcs: punten.append('bron niet in de les gevonden' if None in srcs else 'geen bron bij het item')
        if STREEP.search(json.dumps([it['prompt'], opts, it.get('explain', '')], ensure_ascii=False)): punten.append('gedachtestreepje')
        if 'taal' in stat: punten.append('taal: ' + str((it.get('_controle') or {}).get('taal') or 'zie bron')[:200])
        meting = HAND.get(f'{slug}/{soort}/{it["id"]}') or lijkt_op(it, gemeten(slug))
        if soort == 'parallel' and not meting: meting = (bron, 'gemaakt als variant van deze checkvraag')
        kern = ' '.join(norm((it.get('situatie') or '') + it['prompt']))
        if kern in gezien: tel['weg: dubbel'] += 1; continue
        gezien.add(kern)
        ids[f'{soort}/{it["id"]}'] += 1
        nr = ids[f'{soort}/{it["id"]}']  # de twee API-runs gaven soms hetzelfde id
        status = 'niet voor pilot' if meting else 'nakijken' if punten else 'kandidaat'
        tel[status] += 1
        items.append({'id': f'{slug}/{soort}/{it["id"]}' + (f'-{nr}' if nr > 1 else ''), 'soort': SOORT[soort], 'status': status, 'controle': stat, 'punten': punten,
                      **({'lijktOpMeting': {'vraag': meting[0], 'waarom': meting[1]}} if meting else {}),
                      **({'situatie': it['situatie']} if it.get('situatie') else {}),
                      **({'gebruiktInTerugblik': True} if nr == 1 and f'{soort}/{it["id"]}' in gebruikt else {}),
                      'vraag': it['prompt'], 'opties': opts, 'goed': c, 'uitleg': it.get('explain', ''),
                      'bronnen': [k for k in srcs if k]})
    return les, d, items, tel


def bank(api):
    uit = os.path.join(ROOT, 'docs/itembank'); os.makedirs(uit, exist_ok=True)
    alles = {}
    for slug in lesdata.slugs():
        les, d, items, tel = verwerk(api, slug)
        zeker = []
        for z in d.get('zekerMaar') or []:
            it, stat = beste(z)
            if it is None: tel['zekerMaar weg: ' + stat] += 1; continue
            tel['zekerMaar'] += 1
            zeker.append({'bijVraag': it.get('vraag'), 'foutAntwoord': it.get('fout'), 'tekst': it.get('tekst'), 'bron': sleutel(it.get('bron') or '', les), 'controle': stat})
        extra = {}
        for k in ('doeHetNu', 'actie'):
            for x in d.get(k) or []:
                it, stat = beste(x)
                if it is None: tel[k + ' weg: ' + stat] += 1; continue
                tel[k] += 1
                extra[k] = {a: b for a, b in it.items() if not a.startswith('_')} | {'controle': stat}
        gebruikt = {k for i in items for k in i['bronnen']} | {z['bron'] for z in zeker if z['bron']}
        json.dump({'les': slug, 'titel': les['titel'], 'herkomst': 'API-runs van december 2026, gemaakt en nagekeken door modellen, niet door een mens',
                   'bronnen': {k: les['bronnen'][k] for k in sorted(gebruikt)}, 'items': items, 'zekerMaar': zeker, **extra},
                  open(os.path.join(uit, slug + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        alles[slug] = dict(sorted(tel.items()))
    json.dump(alles, open(os.path.join(uit, 'overzicht.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    tot = collections.Counter()
    for t in alles.values(): tot.update(t)
    for k, v in sorted(tot.items()): print(f'{v:5} {k}')


def toon(api, slug, zeker=False):
    les, d, items, tel = verwerk(api, slug)
    print(f'##### {slug}: {les["titel"]}   {dict(tel)}')
    print('CHECKS (niet gebruiken)')
    for c in les['checks']:
        print(f'  {c["id"]}: {c["prompt"]} => ' + str(next((o[1] for o in c["opties"] if o[0] == c["goed"]), c['goed'])))
    print('REGELS')
    for r in les['regels']: print(f'  {r[0]}: {r[1]}' + (f' {r[2]}' if r[2] else ''))
    print('UITLEG')
    for q in les['uitleg']: print(f'  {q[0]} {q[3]}: {q[2]}')
    print('BRONNEN ' + ' '.join(les['bronnen']))
    print('KANDIDATEN')
    for i in items:
        if i['status'] == 'niet voor pilot': continue
        op = ' / '.join(('*' if o[0] == i['goed'] else '') + o[1] for o in i['opties'])
        print(f'  [{i["id"].split("/", 1)[1]}] {i["status"]} {i["punten"] or ""} {i.get("lijktOpMeting", {}).get("vraag", "")}\n    {i.get("situatie", "")} {i["vraag"]}\n    {op}\n    > {i["uitleg"]} {i["bronnen"]}')
    for x in d.get('doeHetNu') or []:
        it, stat = beste(x); it = it or x
        print('DOE', stat, it.get('titel'), '|', ' | '.join(f'{s["tekst"]} <{s.get("url") or ""}>' for s in it['stappen']), '| kan niet:', it.get('alsHetNietKan'))
    for z in (d.get('zekerMaar') or []) if zeker else []:
        it, stat = beste(z)
        if it: print(f'ZEKER {it.get("vraag")}:{it.get("fout")} {it.get("tekst")}')


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--api', required=True); p.add_argument('wat', choices=['bank', 'toon']); p.add_argument('slug', nargs='*')
    a = p.parse_args()
    if a.wat == 'bank': bank(a.api)
    else:
        for s in a.slug: toon(a.api, s)
