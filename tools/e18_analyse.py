#!/usr/bin/env python3
"""Escape 18: februari-resultaten uit een export van de Sheet (tab events, Code.gs v2.9 of later).

Invoer (alles zonder namen):
  events.csv      Bestand, Downloaden, CSV van de tab "events". Kolommen: received, type, product, version,
                  class, session, data (JSON), eid (eid ontbreekt in oude rijen). Leest ook type "tally"
                  (klasgetallen die de docent zelf invult, zie 1-bewijs.md).
  --strook        Optioneel. Klasgetallen van papier of uit een mail, kolommen:
                  klas,les,school,moment,datum,tweetallen,voor3,na3,xvoor,xna
                  moment = les | terugblik | voormeting. voor3/na3 = tweetallen met minstens 3 van 4 lesvragen goed.
                  xvoor/xna = tweetallen met de extra vraag (controlevraag) goed.
  --scholen       Optioneel. klas,school (labels zoals S1, S2; geen schoolnamen nodig).
  --terugblik-tot Optioneel, datum (JJJJ-MM-DD). Standaard gelijk aan --tot: dan verandert er niets. Een latere datum laat
                  terugblikrijen (moment = terugblik, uit het scherm of de strook) tot en met die dag meetellen, alleen voor H3
                  (onthouden). Al het andere blijft eindigen op --tot. Alleen gebruiken als de afwijking is vastgelegd
                  vóór de eerste pilotgegevens (zie de afwijking van de voor-registratie); het rapport meldt het dan.
  --lessen        Optioneel, mag vaker. Map met een kopie van de site: leest per les het aantal antwoordopties per checkvraag.
                  Verandert een checkvraag, dan krijgt hij een nieuw id; geef dan de oude en de nieuwe kopie mee.
Gebruik:
  python3 e18_analyse.py events.csv --strook klasstrook.csv --scholen scholen.csv --lessen ../escape18 --uit resultaten
Alleen de standaardbibliotheek van Python 3.8 of nieuwer.
"""
import argparse, csv, json, math, os, random, re, statistics, sys
from collections import Counter, defaultdict
from datetime import datetime, timezone

DOEL_PP, STOP_PP = 25.0, 10.0           # vooraf vastgelegd (voor-registratie, gemerged op 8 december 2026)
PLAFOND = 0.80                          # klas met 80% of meer al 3 van 4 vooraf: telt mee, maar niet voor het stopsignaal
MIN_PAREN, MIN_KLASSEN, MIN_SCHOLEN = 3, 3, 2
VOL_KLASSEN, VOL_SCHOLEN = 6, 3
T975 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131,
        2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042]
HEAD = ['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']
PUPIL = {'start', 'check', 'answer', 'room', 'lock', 'pupil_feedback', 'end'}


# ---------- inlezen ----------
def lees_datum(s, us=False):
    s = (s or '').strip()
    if not s:
        return None
    try:
        d = datetime.fromisoformat(s.replace('Z', '+00:00'))
        return d.replace(tzinfo=None) if d.tzinfo is None else d.astimezone(timezone.utc).replace(tzinfo=None)
    except ValueError:
        pass
    fmts = ['%d-%m-%Y %H:%M:%S', '%d-%m-%Y %H:%M', '%d-%m-%Y', '%Y-%m-%d %H:%M:%S', '%Y/%m/%d %H:%M:%S']
    fmts += ['%m/%d/%Y %H:%M:%S', '%m/%d/%Y %H:%M', '%m/%d/%Y'] if us else ['%d/%m/%Y %H:%M:%S', '%d/%m/%Y %H:%M', '%d/%m/%Y']
    for f in fmts:
        try:
            return datetime.strptime(s, f)
        except ValueError:
            continue
    return None


def lees_events(pad, us, van, tot, testcodes, log, tb_tot=None):
    out, seen, n_dup, n_test, n_bad = [], set(), 0, 0, 0
    with open(pad, newline='', encoding='utf-8-sig') as f:
        rows = list(csv.reader(f))
    if not rows:
        return out
    head = [h.strip().lower() for h in rows[0]]
    if 'type' in head and 'data' in head:
        idx = {h: head.index(h) for h in HEAD if h in head}
        rows = rows[1:]
    else:
        idx = {h: i for i, h in enumerate(HEAD)}
    get = lambda r, k: (r[idx[k]] if k in idx and idx[k] < len(r) else '').strip()
    for r in rows:
        t = lees_datum(get(r, 'received'), us)
        typ, cls = get(r, 'type'), get(r, 'class').upper()
        if not t or not typ:
            n_bad += 1
            continue
        if cls.startswith('TST') or cls in testcodes or (van and t < van):
            n_test += 1
            continue
        laat_tb = False
        if tot and t > tot:  # na de einddatum telt alleen een terugblikrij mee, en alleen tot --terugblik-tot
            if not (tb_tot and t <= tb_tot and typ == 'tally'):
                n_test += 1
                continue
            laat_tb = True
        eid = get(r, 'eid')
        if eid:
            if eid in seen:
                n_dup += 1
                continue
            seen.add(eid)
        try:
            data = json.loads(get(r, 'data') or '{}')
        except json.JSONDecodeError:
            n_bad += 1
            continue
        if laat_tb and not (isinstance(data, dict) and data.get('moment') == 'terugblik'):
            n_test += 1
            continue
        out.append({'t': t, 'type': typ, 'laat_tb': laat_tb, 'slug': get(r, 'product').replace('escape18-', ''), 'version': get(r, 'version'),
                    'cls': cls or 'GEEN', 'session': get(r, 'session'), 'data': data if isinstance(data, dict) else {}})
    out.sort(key=lambda e: e['t'])
    log.append(f'Events gelezen: {len(out)} (dubbel op eid: {n_dup}, test of buiten de periode: {n_test}, onleesbaar: {n_bad}).')
    return out


def lees_sleutels(repo, slugs, log):
    """Per les: checkvraag-id -> aantal opties, controle ja/nee, tekst. Uit window.E18_LESSON van <slug>/index.html."""
    keys = {}
    for slug in slugs:
        p = os.path.join(repo, slug, 'index.html')
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        m = re.search(r'window\.E18_LESSON=(\{.*?\});\s*\n', s, re.S)
        if not m:
            log.append(f'Let op: geen lesdata gevonden in {p} (andere motor); aantal opties aangenomen.')
            continue
        L = json.loads(m.group(1))
        c = L.get('check') or {}
        qs = (c.get('A') or []) + (c.get('B') or []) + (c.get('questions') or [])
        keys[slug] = {Q['id']: {'k': len(Q.get('options') or []) or None, 'ctl': bool(Q.get('control')),
                                'correct': Q.get('correct'), 'tekst': Q.get('prompt', '')} for Q in qs}
    return keys


def lees_csv(pad):
    with open(pad, newline='', encoding='utf-8-sig') as f:
        return [{k.strip().lower(): (v or '').strip() for k, v in r.items() if k} for r in csv.DictReader(f)]


def int_of_none(v):
    v = str(v if v is not None else '').strip()
    return int(v) if re.fullmatch(r'\d{1,3}', v) else None


# ---------- per tweetal ----------
def is_controle(q, key):
    return bool((key or {}).get('ctl')) or bool(re.match(r'^X', str(q)))


def opties(slug, q, keys, k_std, aangenomen):
    k = ((keys.get(slug) or {}).get(q) or {}).get('k')
    if not k:
        aangenomen.add(f'{slug}/{q}')
        k = k_std
    return max(2, k)


def check_score(slug, chk, keys, k_std, aangenomen):
    """Lesvragen: aantal goed, aantal vragen, gokgecorrigeerd aantal gekend. Controlevraag apart."""
    les, ctl = [], []
    for it in chk.get('items') or []:
        q = it.get('q')
        key = (keys.get(slug) or {}).get(q)
        k = opties(slug, q, keys, k_std, aangenomen)
        rec = (q, bool(it.get('right')), k, it.get('choice'))
        (ctl if (is_controle(q, key) or it.get('ctl') is True) else les).append(rec)
    if not les:  # oude events zonder items: alleen score/max
        n = chk.get('max') or 0
        g = chk.get('score') or 0
        k = k_std
        return {'goed': g, 'n': n, 'gekend': g - (n - g) / (k - 1), 'ctl': None, 'items': []}
    goed = sum(r for _, r, _, _ in les)
    gekend = sum((1.0 if r else -1.0 / (k - 1)) for _, r, k, _ in les)
    c = None
    if ctl:
        _, r, k, _ = ctl[0]
        c = {'goed': r, 'gekend': 1.0 if r else -1.0 / (k - 1)}
    return {'goed': goed, 'n': len(les), 'gekend': gekend, 'ctl': c, 'items': les + ctl}


def contrast(p):
    """Winst per lesvraag min winst op de controlevraag, in aandeel goed (zonder correctie, beide 4 opties)."""
    return (p['s1']['goed'] / max(1, p['s1']['n']) - p['s0']['goed'] / max(1, p['s0']['n'])) - (p['s1']['ctl']['goed'] - p['s0']['ctl']['goed'])


def drempel3(n):
    return max(1, math.ceil(0.75 * n))  # 3 van 4


# ---------- statistiek ----------
def gem(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def t_interval(xs):
    xs = [x for x in xs if x is not None]
    if len(xs) < 2:
        return None
    m, sd = statistics.mean(xs), statistics.stdev(xs)
    t = T975[min(len(xs) - 1, len(T975)) - 1]
    return (m - t * sd / math.sqrt(len(xs)), m + t * sd / math.sqrt(len(xs)))


def boot(klassen, waarde, B, rng):
    """Twee-traps bootstrap: trek klassen met teruglegging, dan tweetallen binnen elke getrokken klas.
    waarde(klas, rng) geeft de klaswaarde voor één trekking. Percentiel-interval 95%."""
    if len(klassen) < 2:
        return None
    res = []
    for _ in range(B):
        vs = [waarde(klassen[rng.randrange(len(klassen))], rng) for _ in klassen]
        vs = [v for v in vs if v is not None]
        if vs:
            res.append(sum(vs) / len(vs))
    res.sort()
    return (res[int(0.025 * len(res))], res[min(len(res) - 1, int(0.975 * len(res)))])


def omhul(a, b):
    if not a:
        return b
    if not b:
        return a
    return (min(a[0], b[0]), max(a[1], b[1]))


def binom_p(k, n):  # P(X >= k), X ~ Bin(n, 0.5)
    return sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n


def pct(x, d=0):
    return '-' if x is None else (f'{100 * x:.{d}f}%').replace('.', ',')


def pp(x):
    return '-' if x is None else (f'{x:+.0f} pp').replace('.', ',')


def num(x, d=2):
    return '-' if x is None else f'{x:.{d}f}'.replace('.', ',')


# ---------- analyse ----------
def analyse(a):
    log = []
    van = lees_datum(a.van) if a.van else None
    tot = lees_datum(a.tot + ' 23:59:59') if a.tot else None
    testcodes = {c.strip().upper() for c in (a.testcodes or '').split(',') if c.strip()}
    tb_tot = lees_datum(a.terugblik_tot + ' 23:59:59') if a.terugblik_tot else None
    if tb_tot and tot and tb_tot <= tot:
        tb_tot = None  # niet later dan --tot: geen verschil
    if tb_tot:
        log.append(f'Let op: terugblikrijen tellen mee tot en met {a.terugblik_tot} (--terugblik-tot), alle andere gegevens tot en met {a.tot}. '
                   'Dit mag alleen als de afwijking is vastgelegd vóór de eerste pilotgegevens; vermeld het in het rapport onder Afwijkingen.')
    ev = lees_events(a.events, a.us, van, tot, testcodes, log, tb_tot)
    keys = {}
    for repo in a.lessen or []:  # meer kopieën mogen (oude en nieuwe versie); de eerste die een vraag-id kent, telt
        for slug, ks in lees_sleutels(repo, {e['slug'] for e in ev}, log).items():
            for q, v in ks.items():
                keys.setdefault(slug, {}).setdefault(q, v)
    aangenomen = set()
    scholen = {}
    if not a.scholen:
        log.append('Geen scholenlijst (--scholen): klassen zonder school tellen samen als één school. Dat is voorzichtig, niet fout.')
    if a.scholen:
        for r in lees_csv(a.scholen):
            scholen[r.get('klas', '').upper()] = r.get('school') or '?'

    K = defaultdict(lambda: {'sess': defaultdict(dict), 'versions': Counter(), 'tally': {}, 'fb': [], 'first': None, 'route': None})
    for e in ev:
        k = (e['slug'], e['cls'])
        C = K[k]
        if e.get('laat_tb'):  # na --tot: alleen de terugblikrij zelf, niets anders (geen versie, geen eerste datum)
            d = e['data']
            C['tally'][d['moment']] = {'tweetallen': d.get('pairs'), 'voor3': d.get('pre3'), 'na3': d.get('post3'),
                                       'xvoor': d.get('xpre'), 'xna': d.get('xpost'), 'bron': 'scherm'}
            continue
        C['versions'][e['version']] += 1
        C['first'] = C['first'] or e['t']
        d = e['data']
        if e['type'] in PUPIL:
            if e['cls'] == 'GEEN':
                continue
            C['route'] = 'Ja'
            S = C['sess'][e['session']]
            if e['type'] == 'check' and d.get('phase') in ('start', 'end', 'later') and d.get('phase') not in S:
                S[d['phase']] = d
            elif e['type'] == 'answer':
                S.setdefault('ans', {}).setdefault((d.get('room'), d.get('q')), d)
            elif e['type'] in ('lock', 'end', 'pupil_feedback') and e['type'] not in S:
                S[e['type']] = d
        elif e['type'] == 'feedback':
            C['fb'].append(d)
        elif e['type'] == 'tally' and d.get('moment'):
            C['tally'][d['moment']] = {'tweetallen': d.get('pairs'), 'voor3': d.get('pre3'), 'na3': d.get('post3'),
                                       'xvoor': d.get('xpre'), 'xna': d.get('xpost'), 'bron': 'scherm'}
    if a.strook:
        laat = []
        for r in lees_csv(a.strook):
            dt = lees_datum(r.get('datum'), a.us)
            mom = r.get('moment') or 'les'
            tot_rij = tb_tot if (mom == 'terugblik' and tb_tot) else tot
            if dt and ((van and dt < van) or (tot_rij and dt > tot_rij)):
                laat.append(f"{r.get('les')} {r.get('klas')} {r.get('moment')} {r.get('datum')}")
                continue
            k = (r.get('les', '').replace('escape18-', ''), r.get('klas', '').upper())
            C = K[k]
            if mom in C['tally']:
                vorig = C['tally'][mom].get('bron')
                waarsch = (f'WAARSCHUWING: klasstrookrij voor {k[0]} {k[1]} ({mom}) vervangt het eerder ingelezen getal ({"van het scherm" if vorig == "scherm" else "uit een eerdere strookrij"}). '
                           'Het getal van de strook telt; controleer dat dit de bedoeling is en voer een klas niet twee keer in.')
                log.append(waarsch)
                print(waarsch, file=sys.stderr)
            C['tally'][mom] = {'tweetallen': int_of_none(r.get('tweetallen')), 'voor3': int_of_none(r.get('voor3')),
                                                    'na3': int_of_none(r.get('na3')), 'xvoor': int_of_none(r.get('xvoor')),
                                                    'xna': int_of_none(r.get('xna')), 'bron': 'papier of mail'}
            if r.get('school'):
                scholen.setdefault(k[1], r['school'])
            if C['first'] is None and dt and (r.get('moment') or 'les') == 'les':
                C['first'] = dt
        if laat:
            log.append('Klasstrook buiten de periode, niet meegeteld (apart melden): ' + '; '.join(laat) + '.')

    klassen, items, kamers = [], defaultdict(lambda: {'n': 0, 'goed': 0, 'k': None, 'keuzes': Counter(), 'juist': None}), defaultdict(list)
    for (slug, cls), C in sorted(K.items(), key=lambda x: (x[0][0], x[1]['first'] or datetime.min)):
        if cls == 'GEEN':
            continue
        paren, alleen_start, ceil_flag = [], 0, 0
        for sid, S in C['sess'].items():
            for ph in ('start', 'end'):
                if ph in S:
                    sc = check_score(slug, S[ph], keys, a.k, aangenomen)
                    for q, r, k, ch in sc['items']:
                        I = items[(slug, ph, q)]
                        I['n'] += 1; I['goed'] += r; I['k'] = k
                        if ch is not None:
                            I['keuzes'][str(ch)] += 1
                        I['juist'] = ((keys.get(slug) or {}).get(q) or {}).get('correct')
            for (room, q), d in S.get('ans', {}).items():
                kamers[(slug, room, q)].append(d)
            if 'start' in S and 'end' in S:
                s0 = check_score(slug, S['start'], keys, a.k, aangenomen)
                s1 = check_score(slug, S['end'], keys, a.k, aangenomen)
                paren.append({'s0': s0, 's1': s1, 'orde': (S['start'].get('form') or '?') + '>' + (S['end'].get('form') or '?'),
                              'drie0': s0['goed'] >= drempel3(s0['n']), 'drie1': s1['goed'] >= drempel3(s1['n']),
                              'vol0': s0['n'] > 0 and s0['goed'] == s0['n'], 'fb': S.get('pupil_feedback')})
                ceil_flag += bool(S['start'].get('ceil'))
            elif 'start' in S:
                alleen_start += 1
        T = C['tally'].get('les')
        rij = {'les': slug, 'klas': cls, 'school': scholen.get(cls, '?'), 'datum': C['first'].date().isoformat() if C['first'] else '?',
               'route': C['route'] or 'Nee', 'versies': ', '.join(v for v in C['versions'] if v and v != 'onbekend') or '-',
               'paren': len(paren), 'uitval': alleen_start, 'tally': T, 'terugblik': C['tally'].get('terugblik'),
               'voormeting': C['tally'].get('voormeting'), 'fb': C['fb'], 'paren_lijst': paren}
        if len(paren) >= MIN_PAREN:
            rij['bron'] = 'logboek'
            rij['n'] = len(paren)
            rij['v3'] = gem([p['drie0'] for p in paren]); rij['n3'] = gem([p['drie1'] for p in paren])
            rij['x0'] = gem([p['s0']['ctl']['goed'] for p in paren if p['s0']['ctl'] and p['s1']['ctl']])
            rij['x1'] = gem([p['s1']['ctl']['goed'] for p in paren if p['s0']['ctl'] and p['s1']['ctl']])
            rij['ruw0'] = gem([p['s0']['goed'] for p in paren]); rij['ruw1'] = gem([p['s1']['goed'] for p in paren])
            rij['gek0'] = gem([p['s0']['gekend'] for p in paren]); rij['gek1'] = gem([p['s1']['gekend'] for p in paren])
            rij['winst_gek'] = gem([p['s1']['gekend'] - p['s0']['gekend'] for p in paren])
            rij['vol0'] = gem([p['vol0'] for p in paren])
            cp = [p for p in paren if p['s0']['ctl'] and p['s1']['ctl']]
            rij['les_p0'] = gem([p['s0']['goed'] / max(1, p['s0']['n']) for p in cp]); rij['les_p1'] = gem([p['s1']['goed'] / max(1, p['s1']['n']) for p in cp])
            rij['contrast'] = gem([contrast(p) for p in cp])
            rij['ceil_events'] = ceil_flag
        elif T and (T.get('tweetallen') or 0) >= MIN_PAREN and T.get('voor3') is not None and T.get('na3') is not None:
            n = T['tweetallen']
            rij.update({'bron': 'klasstrook', 'n': n, 'v3': T['voor3'] / n, 'n3': T['na3'] / n,
                        'x0': T['xvoor'] / n if T.get('xvoor') is not None else None, 'x1': T['xna'] / n if T.get('xna') is not None else None})
        else:
            rij['bron'] = None
            rij['reden'] = 'minder dan 3 tweetallen met beide checks' if (len(paren) or T) else 'geen checks en geen klasstrook'
        if rij.get('bron'):
            rij['delta3'] = 100 * (rij['n3'] - rij['v3'])
            rij['genorm'] = (rij['n3'] - rij['v3']) / (1 - rij['v3']) if rij['v3'] < PLAFOND else None
            rij['deltax'] = 100 * (rij['x1'] - rij['x0']) if rij.get('x0') is not None and rij.get('x1') is not None else None
        if T and rij.get('bron') == 'logboek':  # validatie: handopsteken tegen het logboek
            rij['val'] = (T.get('voor3'), T.get('na3'), T.get('tweetallen'))
        klassen.append(rij)
    overlap = []
    if getattr(a, 'overlap', None):
        gezien = defaultdict(dict)  # klas -> {les: datum eerste event of strookrij}
        for (s_, c_), C_ in K.items():
            if C_['first'] and c_ != 'GEEN':
                gezien[c_][s_] = C_['first']
        for r in lees_csv(a.overlap):
            les_, vraag_ = r.get('les', '').replace('escape18-', ''), r.get('vraag', '')
            eerder = [x.replace('escape18-', '').strip() for x in r.get('alleen_als_klas_eerder_had', '').split('|') if x.strip()]
            klas_ = r.get('klas', '').strip().upper()
            for c_ in sorted({c for (s, c) in K if s == les_ and c != 'GEEN'} if klas_ in ('', '*') else [klas_]):
                t0 = gezien.get(c_, {}).get(les_)
                if eerder and not any(x in gezien.get(c_, {}) and (t0 is None or gezien[c_][x] < t0) for x in eerder):
                    continue  # de klas had geen van de genoemde lessen voor deze les: geen overlap
                overlap.append((les_, c_, vraag_))
    if aangenomen:
        log.append(f'Aantal antwoordopties onbekend voor {len(aangenomen)} checkvragen; aangenomen: {a.k} (geef --lessen mee).')
    return {'klassen': klassen, 'items': items, 'kamers': kamers, 'keys': keys, 'log': log, 'events': ev, 'overlap': overlap}


def waarde_p1(rij, rng):
    if rij['bron'] == 'logboek':
        P = rij['paren_lijst']
        s = [P[rng.randrange(len(P))] for _ in P]
        return 100 * (gem([p['drie1'] for p in s]) - gem([p['drie0'] for p in s]))
    n = rij['n']  # klasstrook: alleen aantallen; voor en na los getrokken (ruimer interval dan gepaard)
    v = sum(rng.random() < rij['v3'] for _ in range(n)); w = sum(rng.random() < rij['n3'] for _ in range(n))
    return 100 * (w - v) / n


def waarde_gek(rij, rng):
    P = rij['paren_lijst']
    s = [P[rng.randrange(len(P))] for _ in P]
    return gem([p['s1']['gekend'] - p['s0']['gekend'] for p in s])


def waarde_contrast(rij, rng):
    P = [p for p in rij['paren_lijst'] if p['s0']['ctl'] and p['s1']['ctl']]
    if not P:
        return None
    s = [P[rng.randrange(len(P))] for _ in P]
    return 100 * gem([contrast(p) for p in s])


def niveau(k, s):
    if k < MIN_KLASSEN or s < MIN_SCHOLEN:
        return 'te weinig'
    if k < VOL_KLASSEN or s < VOL_SCHOLEN:
        return 'voorlopig'
    return 'uitkomst'


def samenvat(groep, B, rng):
    tel = [r for r in groep if r.get('bron')]
    k, s = len(tel), len({r['school'] for r in tel if r['school'] != '?'}) or (1 if tel else 0)
    out = {'k': k, 's': s, 'niveau': niveau(k, s), 'paren': sum(r['n'] for r in tel)}
    if not tel:
        return out
    d = [r['delta3'] for r in tel]
    out['p1'] = gem(d)
    out['v3'] = gem([r['v3'] for r in tel]); out['n3'] = gem([r['n3'] for r in tel])
    out['stijgers'] = sum(x > 0 for x in d)
    out['p_teken'] = binom_p(out['stijgers'], k) if k else None
    out['ci_boot'] = boot(tel, waarde_p1, B, rng)
    out['ci_t'] = t_interval(d)
    out['ci'] = omhul(out['ci_boot'], out['ci_t'])
    out['bereik'] = (min(d), max(d))
    ruimte = [r['delta3'] for r in tel if r['v3'] < PLAFOND]
    out['p1_ruimte'], out['k_ruimte'] = gem(ruimte), len(ruimte)
    out['genorm'] = gem([r['genorm'] for r in tel if r.get('genorm') is not None])
    xs = [r['deltax'] for r in tel if r.get('deltax') is not None]
    out['deltax'] = gem(xs); out['kx'] = len(xs)
    ja = [r for r in tel if r['bron'] == 'logboek']
    out['k_ja'] = len(ja)
    if ja:
        out['gek'] = gem([r['winst_gek'] for r in ja])
        out['gek0'] = gem([r['gek0'] for r in ja]); out['gek1'] = gem([r['gek1'] for r in ja])
        out['ci_gek'] = omhul(boot(ja, waarde_gek, B, rng), t_interval([r['winst_gek'] for r in ja]))
        out['vol0'] = gem([r['vol0'] for r in ja])
        cs = [r for r in ja if r.get('contrast') is not None]
        out['contrast'] = gem([100 * r['contrast'] for r in cs]); out['kc'] = len(cs)
        out['les_p0'] = gem([r['les_p0'] for r in cs]); out['les_p1'] = gem([r['les_p1'] for r in cs])
        out['x0_ja'] = gem([r['x0'] for r in cs]); out['x1_ja'] = gem([r['x1'] for r in cs])
        out['uitval'] = (sum(r['uitval'] for r in ja), sum(r['uitval'] + r['n'] for r in ja))
        out['ci_contrast'] = omhul(boot(cs, waarde_contrast, B, rng), t_interval([100 * r['contrast'] for r in cs])) if cs else None
        orde = defaultdict(list)
        for r in ja:
            for p in r['paren_lijst']:
                orde[p['orde']].append(p['s1']['gekend'] - p['s0']['gekend'])
        out['orde'] = {o: (len(v), gem(v)) for o, v in orde.items()}
    return out


def ja_regels(S):
    """Extra regels uit de Ja-klassen (logboek per tweetal)."""
    if not S.get('k_ja'):
        return ['Geen Ja-klassen: geen gecorrigeerde winst, geen vraaganalyse en geen vergelijking per vraag met de controlevraag.']
    L = ['', f'Uit {"de Ja-klas" if S["k_ja"] == 1 else "de " + str(S["k_ja"]) + " Ja-klassen"}: gekende lesvragen (gecorrigeerd voor gokken) van {num(S["gek0"])} naar {num(S["gek1"])} van 4, '
         f'winst {num(S["gek"])}' + (f' (interval {num(S["ci_gek"][0])} tot {num(S["ci_gek"][1])})' if S.get('ci_gek') else '') +
         f'. Al 4 van 4 bij de start: {pct(S["vol0"])} van de tweetallen. Geen eindcheck: {S["uitval"][0]} van {S["uitval"][1]} tweetallen.']
    if S.get('contrast') is not None:
        L.append(f'Per lesvraag steeg het aandeel goed van {pct(S["les_p0"])} naar {pct(S["les_p1"])}; bij de extra vraag (niet in de les) '
                 f'van {pct(S["x0_ja"])} naar {pct(S["x1_ja"])}. Verschil in winst: {pp(S["contrast"])}' +
                 (f' (interval {pp(S["ci_contrast"][0])} tot {pp(S["ci_contrast"][1])}; één controlevraag per tweetal, dus grof)' if S.get('ci_contrast') else '') + '.')
    return L


def oordeel(S):
    if S['niveau'] == 'te weinig' or S.get('p1') is None:
        return 'Te weinig klassen voor een uitkomst over leren.'
    lo = S['ci'][0] if S.get('ci') else None
    w = 'voorlopig: ' if S['niveau'] == 'voorlopig' else ''
    if S['p1'] >= DOEL_PP and lo is not None and lo > 0:
        return w + f'doel gehaald (gemiddeld {pp(S["p1"])}, ondergrens interval boven 0, doel was +{DOEL_PP:.0f} pp of meer).'
    if not S.get('k_ruimte'):
        return w + f'alle klassen zaten vooraf al op {pct(PLAFOND)} of meer: de check is te makkelijk voor deze klassen; geen oordeel over de les.'
    if S['p1_ruimte'] <= STOP_PP:
        return w + (f'stopsignaal (gemiddeld {pp(S["p1_ruimte"])} in de {S["k_ruimte"]} klassen met ruimte om te stijgen, stopsignaal was '
                    f'+{STOP_PP:.0f} pp of minder): les en check herzien vóór nieuwe scholen.')
    if S['p1'] >= DOEL_PP:  # gemiddelde haalt het doel, maar de ondergrens ligt niet boven 0
        return w + (f'doel niet gehaald: gemiddelde haalt +{DOEL_PP:.0f} pp ({pp(S["p1"])}), maar de ondergrens ligt niet boven 0'
                    + (f' ({pp(lo)})' if lo is not None else '') + ': aanpassen en opnieuw meten.')
    return w + f'tussen stopsignaal en doel ({pp(S["p1"])}): aanpassen en opnieuw meten.'


def eerlijke_tekst(S, wat):
    k, s = S['k'], S['s']
    if k == 0:
        return f'{wat}: nog geen klassen die meetellen.'
    if S['niveau'] == 'te weinig':
        return (f'{wat}: {k} {"klas" if k == 1 else "klassen"} van {s} {"school" if s == 1 else "scholen"}. Te weinig klassen voor een uitkomst over leren. '
                'De cijfers per klas staan hieronder, zonder gemiddelde en zonder interval.')
    t = (f'{wat}: in {k} klassen van {s} scholen ({S["paren"]} tweetallen) had bij de start gemiddeld {pct(S["v3"])} van de tweetallen '
         f'minstens 3 van de 4 lesvragen goed, aan het eind {pct(S["n3"])} (verschil {pp(S["p1"])}, 95%-interval '
         f'{pp(S["ci"][0])} tot {pp(S["ci"][1])}). In {S["stijgers"]} van de {k} klassen steeg het aandeel. ')
    if S.get('genorm') is not None:
        t += f'Van de tweetallen die het vooraf nog niet hadden, haalde gemiddeld {pct(S["genorm"])} het aan het eind. '
    if S['k'] - S.get('k_ruimte', S['k']):
        t += f'{S["k"] - S["k_ruimte"]} klas(sen) zaten vooraf al op {pct(PLAFOND)} of meer (weinig ruimte om te stijgen). '
    if S['niveau'] == 'voorlopig':
        t += (f'Dit is een voorlopige uitkomst: met {k} klassen is het interval grof en kan één klas het beeld bepalen. ')
    if S.get('deltax') is not None:
        t += (f'De extra vraag die niet in de les zat, veranderde met {pp(S["deltax"])} ({S["kx"]} klassen). ')
    t += ('Dit zegt niet dat de les de winst veroorzaakte: er is geen vergelijkingsgroep met loting, de eindcheck volgt direct op de les, '
          'en tweetallen antwoorden samen.')
    return t


# ---------- aanvullende uitkomsten volgens de voor-registratie (secundair; H1-oordeel en klassen.csv blijven ongemoeid) ----------
NIET_VASTGELEGD = 'niet vooraf vastgelegd: alleen beschrijvend'
H2_BEWIJS_KLASSEN, H3_MIN_WINST, H3_MIN_KLASSEN, H4_DEEL = 6, 0.15, 2, 2 / 3


def h2_uitsluiting(R, log):
    """Klassen die niet meetellen voor H2: (les, klas) -> reden. Voor-registratie 2: een les met 3 antwoordopties telt niet mee;
    bij een overlappende controlevraag telt de klas niet mee."""
    uit = {}
    keys = R['keys']
    for r in R['klassen']:
        K = keys.get(r['les'])
        if K and any(v.get('k') == 3 for v in K.values()):
            uit[(r['les'], r['klas'])] = 'de les heeft 3 antwoordopties'
    if not keys:
        log.append('Let op: aantal opties per les onbekend (geen --lessen): de uitsluiting van lessen met 3 antwoordopties voor H2 is niet toegepast.')
    for les, klas, vraag in R.get('overlap', []):
        if is_controle(vraag, (keys.get(les) or {}).get(vraag)):
            uit[(les, klas)] = f'overlappende controlevraag {vraag}'
    return uit


def h2_regel(groep, S, uit, a):
    ja = [r for r in groep if r.get('bron') == 'logboek' and (r['les'], r['klas']) not in uit]
    weg = [r for r in groep if r.get('bron') == 'logboek' and (r['les'], r['klas']) in uit]
    cs = [r for r in ja if r.get('contrast') is not None]
    if not cs:
        return 'H2: geen Ja-klassen met een controlevraag die meetellen voor H2' + \
            (('; niet meegeteld voor H2: ' + ', '.join(f'{r["klas"]} ({uit[(r["les"], r["klas"])]})' for r in weg)) if weg else '') + '.'
    if weg:
        rng2 = random.Random(a.seed)
        waarden = [100 * r['contrast'] for r in cs]
        m = gem(waarden)
        ci = omhul(boot(cs, waarde_contrast, a.trekkingen, rng2), t_interval(waarden))
    else:
        m, ci = S.get('contrast'), S.get('ci_contrast')
    t = f'H2: verschil in winst tussen lesvragen en controlevraag {pp(m)} in {len(cs)} {"Ja-klas" if len(cs) == 1 else "Ja-klassen"}'
    t += f' (interval {pp(ci[0])} tot {pp(ci[1])})' if ci else ' (geen interval)'
    if weg:
        t += '; niet meegeteld voor H2: ' + ', '.join(f'{r["klas"]} ({uit[(r["les"], r["klas"])]})' for r in weg)
    t += '. Verschil boven 0: ' + ('ja' if m is not None and m > 0 else 'nee') + '. '
    if len(ja) != len(cs):
        return t + f'{len(ja)} Ja-klas(sen), waarvan {len(cs)} met controlevraag in beide checks; of de grens van {H2_BEWIJS_KLASSEN} Ja-klassen dan voor alle Ja-klassen of alleen voor die met controlevraag geldt: {NIET_VASTGELEGD}.'
    if len(ja) < H2_BEWIJS_KLASSEN:
        return t + f'Bewijskrachtig pas bij {H2_BEWIJS_KLASSEN} Ja-klassen met de ondergrens boven 0; nu {len(ja)}: beschrijvend.'
    if ci and ci[0] > 0:
        return t + f'{len(ja)} Ja-klassen en ondergrens boven 0: bewijskrachtig volgens de voor-registratie.'
    return t + f'{len(ja)} Ja-klassen, maar de ondergrens ligt niet boven 0: beschrijvend.'


def h3_regels(groep):
    tel = [r for r in groep if r.get('bron')]
    tb = [r for r in tel if r.get('terugblik') and (r['terugblik'].get('tweetallen') or 0) >= MIN_PAREN and r['terugblik'].get('na3') is not None
          and (r['n3'] - r['v3']) >= H3_MIN_WINST]
    if len(tb) < H3_MIN_KLASSEN:
        return [f'H3: geen uitspraak: minstens {H3_MIN_KLASSEN} klassen met een terugblik en minstens +{100 * H3_MIN_WINST:.0f} pp winst nodig, nu {len(tb)}. '
                f'Alleen terugblikken met minstens {MIN_PAREN} tweetallen zijn meegeteld: {NIET_VASTGELEGD}.']
    L, rest = [], []
    for r in tb:
        T = r['terugblik']
        rv = (T['na3'] / T['tweetallen'] - r['v3']) / (r['n3'] - r['v3'])
        rest.append(rv)
        L.append(f'  - {r["klas"]}: van de winst bleef {pct(rv)} over ({"minstens" if rv >= 0.5 else "minder dan"} de helft).')
    return [f'H3: {len(tb)} klassen met een terugblik en minstens +{100 * H3_MIN_WINST:.0f} pp winst; in {sum(x >= 0.5 for x in rest)} van deze klassen bleef minstens de helft '
            f'van de winst over, gemiddeld {pct(gem(rest))}. Of "minstens de helft" per klas of gemiddeld telt, en het minimum van {MIN_PAREN} tweetallen bij de terugblik: {NIET_VASTGELEGD}.'] + L


def h4_regel(groep, S):
    c = Counter(f.get('again') for r in groep for f in r['fb'] if f.get('again'))
    n = sum(c.values())
    if not n:
        return 'H4: nog geen antwoorden van docenten.'
    t = f'H4: {c.get("ja", 0)} van {n} antwoorden van docenten is "ja" ({pct(c.get("ja", 0) / n)}; twijfel {c.get("twijfel", 0)}, nee {c.get("nee", 0)}). '
    if S['niveau'] == 'te weinig':
        return t + 'Te weinig klassen voor een uitkomst over leren.'
    w = 'voorlopig: ' if S['niveau'] == 'voorlopig' else ''
    return t + w + ('minstens twee derde zegt ja.' if 3 * c.get('ja', 0) >= 2 * n else 'minder dan twee derde zegt ja.') + \
        ' Of dit per docent of per klas geteld wordt en of alle klassen of alleen meetellende klassen tellen: ' + NIET_VASTGELEGD + '.'


def gewogen_regel(groep, S):
    tel = [r for r in groep if r.get('bron')]
    w = sum(r['n'] for r in tel)
    gew = sum(r['n'] * r['delta3'] for r in tel) / w
    return (f'H1 gewogen naar tweetallen (alleen ter controle, niet voor de drempels): {pp(gew)} tegen {pp(S["p1"])} met elke klas even zwaar '
            f'(verschil {pp(gew - S["p1"])}, {w} tweetallen). Drempel of interval voor deze controle: {NIET_VASTGELEGD}.')


def volgorde_regels(groep):
    ja = [r for r in groep if r.get('bron') == 'logboek']
    if not ja:
        return ['H1 per volgorde van de vormen: geen Ja-klassen, dus geen logboek per tweetal.']
    uit, ov = {}, 0
    for r in ja:
        per = defaultdict(list)
        for p in r['paren_lijst']:
            per[p['orde']].append(p)
        ov += sum(len(v) for o, v in per.items() if o not in ('A>B', 'B>A'))
        for o in ('A>B', 'B>A'):
            if per.get(o):
                uit.setdefault(o, []).append((len(per[o]), 100 * (gem([p['drie1'] for p in per[o]]) - gem([p['drie0'] for p in per[o]]))))
    t = 'H1 per volgorde van de vormen (alleen ter controle, niet voor de drempels; elke klas even zwaar, alleen Ja-klassen): '
    t += '; '.join(f'{o.replace(">", "-")}: {pp(gem([d for _, d in v]))} in {len(v)} {"klas" if len(v) == 1 else "klassen"} ({sum(n for n, _ in v)} tweetallen)' if o in uit else f'{o.replace(">", "-")}: geen tweetallen'
                   for o, v in [(o, uit.get(o)) for o in ('A>B', 'B>A')])
    if ov:
        t += f'; {ov} tweetallen met een andere volgorde zijn hier niet in opgenomen'
    return [t + f'. Vergelijking of drempel tussen de volgordes: {NIET_VASTGELEGD}.']


def overlap_regels(R, a):
    ov = R.get('overlap') or []
    keys = R['keys']
    L = ['**Overlap (voor-registratie 2)**', '']
    if not ov and getattr(a, 'overlap', None):
        return L + ['Overlaplijst gelezen, maar voor geen enkele klas geldt een regel (bijvoorbeeld omdat de klas de genoemde andere les niet eerder kreeg). Niets telt als overlap.', '']
    if not ov:
        return L + ['Geen overlap opgegeven (--overlap). Het script kan zelf niet zien welke vragen een klas al kende uit een eerdere les of terugblik; zonder opgave telt niets als overlap.', '']
    L += ['Opgegeven overlap, vragen apart gemeld. De H1-uitkomst hierboven is niet aangepast; de waarde met de overlapregel staat hieronder ernaast.', '']
    for les, klas, vraag in ov:
        r = next((x for x in R['klassen'] if x['les'] == les and x['klas'] == klas), None)
        ctl = is_controle(vraag, (keys.get(les) or {}).get(vraag))
        soort = 'controlevraag' if ctl else 'lesvraag'
        if r is None or not r.get('bron'):
            L.append(f'- {les} {klas} {vraag} ({soort}): klas telt niet mee of is onbekend; geen cijfers.')
            continue
        if r['bron'] != 'logboek':
            L.append(f'- {les} {klas} {vraag} ({soort}): klas heeft alleen een klasstrook, geen cijfers per vraag; 2 van 3 is voor deze klas niet te berekenen en wordt niet berekend (verduidelijking 2).')
            continue
        v0 = [i[1] for p in r['paren_lijst'] for i in p['s0']['items'] if i[0] == vraag]
        v1 = [i[1] for p in r['paren_lijst'] for i in p['s1']['items'] if i[0] == vraag]
        if not v0 or not v1:
            L.append(f'- {les} {klas} {vraag}: vraag niet gevonden in de checks van deze klas.')
            continue
        t = f'- {les} {klas} {vraag} ({soort}): vraag apart: start {pct(gem(v0))}, eind {pct(gem(v1))} ({len(v1)} tweetallen).'
        if ctl:
            t += ' Klas telt niet mee voor H2.'
        else:
            mark = {q for l, k, q in ov if l == les and k == klas and not is_controle(q, (keys.get(l) or {}).get(q))}
            def rest(sc):
                return [i for i in sc['items'] if not is_controle(i[0], (keys.get(les) or {}).get(i[0])) and i[0] not in mark]
            if any(len(rest(p['s0'])) != 3 or len(rest(p['s1'])) != 3 for p in r['paren_lijst']):
                t += f' H1 met 2 van 3: de overlapregel noemt alleen het geval van 4 lesvragen waarvan 1 overlapt; hier anders: {NIET_VASTGELEGD}.'
            else:
                a0 = gem([sum(i[1] for i in rest(p['s0'])) >= 2 for p in r['paren_lijst']])
                a1 = gem([sum(i[1] for i in rest(p['s1'])) >= 2 for p in r['paren_lijst']])
                t += f' H1 met minstens 2 van 3 (zonder deze vraag): start {pct(a0)}, eind {pct(a1)}, verschil {pp(100 * (a1 - a0))} (H1 hierboven: {pp(r["delta3"])}).'
        L.append(t)
    return L + ['']


def secundair(R, a, S_les, S_all):
    log = R['log']
    uit = h2_uitsluiting(R, log)
    L = ['', '## Aanvullende uitkomsten volgens de voor-registratie (secundair)', '',
         'Deze sectie is secundair en verandert het H1-oordeel hierboven en klassen.csv niet. Per onderdeel staat wat de voor-registratie vastlegt; '
         f'waar zij zwijgt of dubbelzinnig is, staat er "{NIET_VASTGELEGD}".', '']
    groepen = [(f'Les {slug}', [r for r in R['klassen'] if r['les'] == slug], S) for slug, S in sorted(S_les.items()) if S['k']]
    groepen.append(('Alle lessen samen', R['klassen'], S_all))
    for naam, groep, S in groepen:
        L += [f'**{naam}**', '']
        if S['niveau'] == 'te weinig':
            L += [f'{S["k"]} meetellende klassen: Te weinig klassen voor een uitkomst over leren.']
            fb = h4_regel(groep, S)
            L += ['', fb, '']
            continue
        h3 = h3_regels(groep)
        L += ['- ' + h2_regel(groep, S, uit, a), '- ' + h3[0], *h3[1:], '- ' + h4_regel(groep, S),
              '- ' + gewogen_regel(groep, S), '- ' + volgorde_regels(groep)[0], '']
    L += overlap_regels(R, a)
    return L


# ---------- rapport ----------
def rapport(R, a):
    rng = random.Random(a.seed)
    tel = [r for r in R['klassen'] if r.get('bron')]
    L = [f'# Escape 18: resultaten pilot (analyse {datetime.now().strftime("%Y-%m-%d %H:%M")})', '',
         '> WAARSCHUWING: dit bestand bevat klascodes en is alleen voor intern gebruik. Niet publiceren en niet delen; '
         'het rapport gebruikt labels (klas 1, klas 2).', '',
         f'Bron: {os.path.basename(a.events)}' + (f', {os.path.basename(a.strook)}' if a.strook else '') +
         f'. Periode: {a.van or "begin"} tot {a.tot or "nu"}. Seed {a.seed}, {a.trekkingen} trekkingen. Voor-registratie: 8 december 2026.', '']
    tel_ja, tel_nee = sum(r['bron'] == 'logboek' for r in tel), sum(r['bron'] == 'klasstrook' for r in tel)
    L += ['## Kerncijfers per les', '', f'Meetellende klassen: {len(tel)} ({tel_ja} met Ja, uit het logboek; {tel_nee} met Nee, uit de klasstrook).', '']
    S_les = {}
    for slug in sorted({r['les'] for r in R['klassen']}):
        S = samenvat([r for r in R['klassen'] if r['les'] == slug], a.trekkingen, rng)
        S_les[slug] = S
        if not S['k']:
            continue
        L += [f'### {slug}', '', eerlijke_tekst(S, 'Les ' + slug)]
        if S['niveau'] != 'te weinig':
            L += ['', 'Vooraf vastgelegde drempel: ' + oordeel(S)] + ja_regels(S)
        L += ['']
    S_all = samenvat(R['klassen'], a.trekkingen, rng)
    L += ['## Alle lessen samen', '']
    if S_all['niveau'] == 'uitkomst':
        L += [eerlijke_tekst(S_all, 'Alle lessen samen'), '', 'Vooraf vastgelegde drempel: ' + oordeel(S_all)] + ja_regels(S_all) + ['']
    else:
        L += [f'Nog geen uitspraak over alle lessen samen: daarvoor zijn {VOL_KLASSEN} klassen van {VOL_SCHOLEN} scholen nodig '
              f'(nu {S_all["k"]} klassen van {S_all["s"]} {"school" if S_all["s"] == 1 else "scholen"}). Zie per les.', '']
    L += ['', '## Per klas', '',
          '| les | klas | school | datum | Ja/Nee | bron | tweetallen | vóór ≥3 van 4 | ná ≥3 van 4 | verschil | extra vraag vóór/ná | gekend vóór/ná (Ja) | 4 van 4 vooraf | uitval | versie |',
          '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for r in R['klassen']:
        if not r.get('bron'):
            continue
        L.append(f'| {r["les"]} | {r["klas"]} | {r["school"]} | {r["datum"]} | {r["route"]} | {r["bron"]} | {r["n"]} | {pct(r["v3"])} | {pct(r["n3"])} | {pp(r["delta3"])} | '
                 f'{pct(r.get("x0"))} / {pct(r.get("x1"))} | {num(r.get("gek0"))} / {num(r.get("gek1"))} | {pct(r.get("vol0"))} | {r["uitval"]} | {r["versies"]} |')
    niet = [r for r in R['klassen'] if not r.get('bron')]
    if niet:
        L += ['', 'Telt niet mee (vooraf vastgelegd): ' + '; '.join(f'{r["les"]} {r["klas"]}: {r["reden"]}' for r in niet) + '.']
    L += ['', '## Terugblik na 3 tot 5 weken en wachtklas', '']
    tb = [r for r in tel if r.get('terugblik') and (r['terugblik'].get('tweetallen') or 0) >= MIN_PAREN]
    for r in tb:
        T = r['terugblik']; n = T['tweetallen']
        t3 = T['na3'] / n if T.get('na3') is not None else None
        tx = T['xna'] / n if T.get('xna') is not None else None
        winst = r['n3'] - r['v3']
        rest = (t3 - r['v3']) / winst if (t3 is not None and winst >= 0.15) else None
        L.append(f'- {r["les"]} {r["klas"]}: start {pct(r["v3"])}, eind {pct(r["n3"])}, terugblik {pct(t3)} (≥3 van 4, {n} tweetallen); '
                 f'extra vraag bij terugblik {pct(tx)}' + (f'; van de winst bleef {pct(rest)} over.' if rest is not None else '; winst te klein om een deel te noemen.'))
    if not tb:
        L.append('- Nog geen terugblik met minstens 3 tweetallen.')
    if len(tb) < 2:
        L.append('- Een uitspraak over onthouden doen we pas bij minstens 2 klassen met een terugblik.')
    for r in [r for r in R['klassen'] if r.get('voormeting') and r.get('bron')]:
        V = r['voormeting']; n = V.get('tweetallen') or 0
        if n >= MIN_PAREN and V.get('voor3') is not None:
            L.append(f'- Wachtklas {r["les"]} {r["klas"]}: week zonder les {pct(V["voor3"] / n)}, een week later bij de startcheck {pct(r["v3"])} '
                     f'(verschil zonder les {pp(100 * (r["v3"] - V["voor3"] / n))}); daarna in de les {pp(r["delta3"])}.')
    L += ['', '## Validatie: handopsteken tegen het logboek (Ja-klassen met klasstrook)', '']
    val = [r for r in tel if r.get('val')]
    for r in val:
        v3, n3, n = r['val']
        if n:
            afw = max(abs((v3 or 0) / n - r['v3']), abs((n3 or 0) / n - r['n3']))
            L.append(f'- {r["les"]} {r["klas"]}: strook vóór {pct((v3 or 0) / n)} / ná {pct((n3 or 0) / n)}; logboek {pct(r["v3"])} / {pct(r["n3"])}'
                     + (' (verschil groter dan 10 pp: handopsteken is in deze klas onbetrouwbaar)' if afw > 0.10 else '') + '.')
    if not val:
        L.append('- Geen Ja-klas met ook een klasstrook.')
    L += ['', '## Checkvragen (alleen Ja-klassen)', '', '| les | moment | vraag | soort | n | goed | gecorrigeerd | opties | meest gekozen fout | let op |', '|---|---|---|---|---|---|---|---|---|---|']
    fase = {'start': 0, 'end': 1, 'later': 2}
    for (slug, ph, q), I in sorted(R['items'].items(), key=lambda x: (x[0][0], fase.get(x[0][1], 3), x[0][2])):
        if not I['n']:
            continue
        p = I['goed'] / I['n']; k = I['k'] or a.k
        pc = (p - 1 / k) / (1 - 1 / k)
        fout = [(c, n) for c, n in I['keuzes'].most_common() if c != str(I['juist'])] if I['keuzes'] else []
        soort = 'controle' if is_controle(q, (R['keys'].get(slug) or {}).get(q)) else 'les'
        flag = []
        if I['n'] < 20:
            flag.append('n < 20: alleen signaal')
        if ph == 'start' and p >= 0.9:
            flag.append('al bekend')
        if ph == 'end' and soort == 'les' and p < 0.5:
            flag.append('lastig na de les')
        L.append(f'| {slug} | {ph} | {q} | {soort} | {I["n"]} | {pct(p)} | {pct(pc)} | {k} | {fout[0][0] + " (" + str(fout[0][1]) + "x)" if fout else "-"} | {", ".join(flag)} |')
    L += ['', '## Kamervragen (alleen Ja-klassen)', '', '| les | kamer | vraag | n | in één keer goed | hint | meest gekozen fout |', '|---|---|---|---|---|---|---|']
    for (slug, room, q), ds in sorted(R['kamers'].items(), key=lambda x: (x[0][0], str(x[0][1]), str(x[0][2]))):
        n = len(ds)
        fr = sum(1 for d in ds if d.get('first') and not d.get('hint'))
        wrong = Counter('+'.join(map(str, c)) if isinstance(c, list) else str(c) for c in (d.get('choice') for d in ds if not d.get('first')) if c is not None)
        L.append(f'| {slug} | {room} | {q} | {n} | {pct(fr / n)} | {pct(sum(bool(d.get("hint")) for d in ds) / n)} | '
                 f'{(wrong.most_common(1)[0][0] + " (" + str(wrong.most_common(1)[0][1]) + "x)") if wrong else "-"} |')
    fbs = [f for r in R['klassen'] for f in r['fb']]
    if fbs:
        c = Counter(f.get('again') for f in fbs if f.get('again'))
        L += ['', '## Docenten', '', f'- {c.get("ja", 0)} van {sum(c.values())} docenten wil de les opnieuw geven (twijfel {c.get("twijfel", 0)}, nee {c.get("nee", 0)}).']
    fb = [p['fb'] for r in tel if r['bron'] == 'logboek' for p in r['paren_lijst'] if p.get('fb')]
    if len(fb) >= MIN_PAREN:
        L.append(f'- Tweetallen (Ja): plezier {num(gem([f["fun"] for f in fb]), 1)} en geleerd {num(gem([f["learned"] for f in fb]), 1)} op 1 tot 5 (n={len(fb)}).')
    L += secundair(R, a, S_les, S_all)
    L += ['', '## Verantwoording', ''] + [f'- {x}' for x in R['log']] + [
        f'- Klas telt mee bij minstens {MIN_PAREN} tweetallen met beide checks (Ja: logboek; Nee: klasstrook). Elke klas weegt even zwaar.',
        '- Interval: het ruimste van twee methodes, een twee-traps bootstrap (klassen, dan tweetallen) en een t-interval op de klasgemiddelden. '
        'Bij een klasstrook zijn voor en na los getrokken, omdat de koppeling per tweetal ontbreekt.',
        f'- Uitspraak over alle lessen samen pas vanaf {VOL_KLASSEN} klassen van {VOL_SCHOLEN} scholen; voorlopig vanaf {MIN_KLASSEN} klassen van {MIN_SCHOLEN} scholen; per les vanaf 3 klassen van die les.',
        '- Correctie voor gokken: gekend = goed min fout gedeeld door (aantal opties min 1), per vraag. Aanname: wie het niet weet, gokt gelijk verdeeld.']
    return '\n'.join(L) + '\n', S_all


def schrijf_csv(R, pad):
    velden = ['les', 'klas', 'school', 'datum', 'route', 'bron', 'n', 'v3', 'n3', 'delta3', 'x0', 'x1', 'deltax', 'ruw0', 'ruw1', 'gek0', 'gek1', 'winst_gek', 'vol0', 'uitval', 'versies']
    with open(pad, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(velden)
        for r in R['klassen']:
            if r.get('bron'):
                w.writerow([round(r[k], 4) if isinstance(r.get(k), float) else r.get(k, '') for k in velden])


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('events')
    p.add_argument('--strook'); p.add_argument('--scholen')
    p.add_argument('--overlap', help='optioneel csv met kolommen klas,les,vraag (klas mag * zijn; optioneel alleen_als_klas_eerder_had met lessen gescheiden door |): vragen die ook in een les of terugblik zaten die de klas al had (voor-registratie 2)')
    p.add_argument('--lessen', action='append', help='map met een kopie van de site; mag vaker (oude en nieuwe lesversie)')
    p.add_argument('--van', default='2026-12-14'); p.add_argument('--tot', default='2027-02-12')
    p.add_argument('--terugblik-tot', dest='terugblik_tot', default=None, help='JJJJ-MM-DD; terugblikrijen tellen tot dan mee, alleen voor H3. Alleen met vooraf vastgelegde afwijking.')
    p.add_argument('--testcodes', default=''); p.add_argument('--us', action='store_true', help='datums als maand/dag/jaar')
    p.add_argument('--k', type=int, default=4, help='aantal opties als de lesdata ontbreken')
    p.add_argument('--seed', type=int, default=20261211); p.add_argument('--trekkingen', type=int, default=10000)
    p.add_argument('--uit', default='resultaten')
    a = p.parse_args(argv)
    R = analyse(a)
    os.makedirs(a.uit, exist_ok=True)
    tekst, S = rapport(R, a)
    open(os.path.join(a.uit, 'resultaten.md'), 'w', encoding='utf-8').write(tekst)
    schrijf_csv(R, os.path.join(a.uit, 'klassen.csv'))
    print(tekst)
    return S


if __name__ == '__main__':
    main()
