#!/usr/bin/env python3
"""Escape 18 itemanalyse na een pilotles (alleen standaardbibliotheek).

Invoer: de tab 'events' van de resultaten-Sheet als csv (Bestand > Downloaden > csv), kolommen
received,type,product,version,class,session,data,eid (Code.gs HEAD). Optioneel de lespagina's, voor vraagteksten en sleutels.

Gebruik:
  python3 -I itemanalyse.py events.csv --les /pad/naar/route-18/index.html [--les ...] [--klas K7MQX] [--test TST01,ABCDE] [--deel]
--deel: alles onder 3 tweetallen wordt "<3" (voor alles wat naar een docent of school gaat).
Uitvoer: markdown op stdout. Geen namen, geen sessiecodes in de uitvoer.
"""
import argparse, csv, json, math, re, statistics as st
from collections import defaultdict
from datetime import datetime, timezone

DATA_FROM = datetime(2026, 11, 9, 12, 0, tzinfo=timezone.utc)   # Code.gs DATA_FROM
PUPIL = {'start', 'check', 'answer', 'room', 'lock', 'pupil_feedback', 'end'}
# Drempels (vooraf vastgelegd, zie 5-kwaliteit.md par. 3). N_MIN: onder dit aantal tweetallen geen vlag, alleen "kijken".
N_MIN, P_LOW, P_HIGH, DOM, REVEAL, HINT, SEC_SLOW, SEC_FAST, FAST_WRONG, REACH4, CEIL, R_MIN_N = 8, 0.30, 0.95, 0.50, 0.25, 0.30, 150, 8, 0.25, 0.60, 0.80, 30

def when(s):
    s = (s or '').strip()
    for f in ('%Y-%m-%dT%H:%M:%S.%fZ', '%Y-%m-%dT%H:%M:%SZ', '%Y-%m-%d %H:%M:%S', '%d-%m-%Y %H:%M:%S', '%d-%m-%Y %H:%M', '%d/%m/%Y %H:%M:%S'):
        try:
            d = datetime.strptime(s, f)
            return d.replace(tzinfo=timezone.utc) if d.tzinfo is None else d
        except ValueError:
            pass
    return None

def lesversie(v):
    m = re.search(r'-v(\d+(?:\.\d+){0,2})-', v or '')
    return m.group(1) if m else 'build ' + (v or 'onbekend')   # builds van voor het versiebeleid

def wilson(k, n, z=1.645):   # 90%-interval, eerlijk bij kleine n
    if not n: return (None, None)
    p = k / n; d = 1 + z * z / n; c = p + z * z / (2 * n); r = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return ((c - r) / d, (c + r) / d)

def pct(x): return '' if x is None else f'{round(100 * x)}%'

def lesdata(path):
    for line in open(path, encoding='utf-8'):
        if line.startswith('window.E18_LESSON='):
            return json.loads(line[len('window.E18_LESSON='):].rstrip().rstrip(';'))
    raise SystemExit('Geen E18_LESSON in ' + path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('csv'); ap.add_argument('--les', action='append', default=[]); ap.add_argument('--klas', default='')
    ap.add_argument('--test', default=''); ap.add_argument('--deel', action='store_true')
    a = ap.parse_args()
    test = {c.strip().upper() for c in a.test.split(',') if c.strip()}
    L = {}
    for p in a.les:
        d = lesdata(p); L['escape18-' + d['slug']] = d
    def cnt(n): return '<3' if a.deel and n < 3 else str(n)

    seen, ev = set(), []
    with open(a.csv, newline='', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            t, cls, eid = when(r.get('received')), (r.get('class') or '').upper(), r.get('eid') or ''
            if not t or t < DATA_FROM or cls.startswith('TST') or cls in test or r.get('type') not in PUPIL or cls == 'GEEN': continue
            if a.klas and cls != a.klas.upper(): continue
            if eid:
                if eid in seen: continue
                seen.add(eid)
            try: d = json.loads(r.get('data') or '{}')
            except ValueError: continue
            ev.append((t, r['type'], r['product'], r.get('version', ''), cls, r['session'], d))
    ev.sort(key=lambda x: x[0])

    S = {}   # per tweetal (sessie): alles wat we nodig hebben; sessiecodes verlaten dit script nooit
    for t, typ, prod, ver, cls, ses, d in ev:
        s = S.setdefault((prod, ses), {'prod': prod, 'ver': lesversie(ver), 'cls': cls, 'ans': {}, 'rooms': [], 'roomsec': {}, 'clue': {},
                                       'lock': [], 'end': False, 'chk': {}, 'fb': None})
        if typ == 'answer' and (d.get('room'), d.get('q')) not in s['ans']: s['ans'][(d.get('room'), d.get('q'))] = d
        elif typ == 'room' and d.get('room') not in s['rooms']:
            s['rooms'].append(d.get('room')); s['roomsec'][d.get('room')] = d.get('sec')
            if 'clue' in d: s['clue'][d.get('room')] = d['clue']
        elif typ == 'lock': s['lock'].append(bool(d.get('opened')))
        elif typ == 'end': s['end'] = True
        elif typ == 'check' and d.get('phase') not in s['chk']: s['chk'][d.get('phase')] = d
        elif typ == 'pupil_feedback' and not s['fb']: s['fb'] = d

    out = print
    out(f'# Itemanalyse Escape 18 ({datetime.now():%d-%m-%Y %H:%M})\n')
    out(f'Bron: {len(ev)} leerlingevents na filter (test, dubbel, GEEN eruit). Eenheid: tweetal. Drempel voor een vlag: n >= {N_MIN}.\n')
    by = defaultdict(list)
    for s in S.values(): by[(s['prod'], s['ver'])].append(s)
    flags, cmp = [], defaultdict(dict)   # cmp: zelfde vraag-ID in verschillende lesversies
    for (prod, ver), ss in sorted(by.items()):
        les = L.get(prod); pos = defaultdict(list)
        for s in ss:
            for j, rid in enumerate(s['rooms']): pos[rid].append(j)
        rooms = [r['id'] for r in les['rooms']] if les else sorted(pos, key=lambda r: st.mean(pos[r]))   # zonder lespagina: volgorde uit de data
        opts = {(r['id'], q['id']): dict(map(tuple, q.get('options', []))) for r in (les or {}).get('rooms', []) for q in r['questions']}   # optieteksten
        klassen = sorted({s['cls'] for s in ss})
        out(f'\n## {prod.replace("escape18-", "")}, lesversie {ver}: {cnt(len(ss))} tweetallen in {len(klassen)} klas(sen)\n')

        # 1. Trechter per kamer en afhaakpunt
        out('### Trechter en afhaakpunt\n\n| Kamer | bereikt | afgerond | mediaan min | cijfer 1e keer goed | in deze kamer gestopt (docent) | afgehaakt (geen eindcheck) |\n|---|---|---|---|---|---|---|')
        for i, rid in enumerate(rooms):
            reached = [s for s in ss if len(s['rooms']) >= i or any(k[0] == rid for k in s['ans'])]   # binnen = vorige kamers af
            done = [s for s in ss if rid in s['rooms']]
            secs = [s['roomsec'][rid] for s in done if isinstance(s['roomsec'].get(rid), (int, float))]
            last = [s for s in reached if len(s['rooms']) == i]
            stopped = [s for s in last if s['lock'] or 'end' in s['chk']]
            dropped = [s for s in last if not s['lock'] and 'end' not in s['chk']]
            clue = [s['clue'][rid] for s in done if rid in s['clue']]   # pas gelogd na de engine-wijziging (room.clue)
            out(f'| {i + 1} {rid} | {cnt(len(reached))} | {cnt(len(done))} | {round(st.median(secs) / 60, 1) if secs else ""} | '
                f'{pct(sum(1 for c in clue if c == 1) / len(clue)) if clue else "niet gelogd"} | {cnt(len(stopped))} | {cnt(len(dropped))} |')
        n_all = len(ss); lock_reached = [s for s in ss if len(s['rooms']) == len(rooms)]
        opened = [s for s in lock_reached if any(s['lock'])]
        out(f'\nSlot bereikt na alle kamers: {cnt(len(lock_reached))} van {cnt(n_all)}; open: {cnt(len(opened))}.')
        if les and n_all >= N_MIN and len([s for s in ss if len(s['rooms']) >= len(rooms) - 1]) / n_all < REACH4:
            flags.append((prod, ver, 'kamer ' + rooms[-1], f'minder dan {pct(REACH4)} bereikt de laatste kamer', 'leeslast of tijdsplan'))

        # 2. Vragen in de kamers: eerst alles tellen, dan de item-restcorrelatie, dan de tabel
        rows, firstvec = [], {}
        for (rid, qid) in sorted({k for s in ss for k in s['ans']}, key=lambda k: (rooms.index(k[0]) if k[0] in rooms else 99, k[1])):
            A = [s['ans'][(rid, qid)] for s in ss if (rid, qid) in s['ans']]; n = len(A)
            fr = sum(1 for x in A if x.get('first') and not x.get('hint'))
            hint = sum(1 for x in A if x.get('hint')); retry = sum(1 for x in A if (x.get('tries') or 1) >= 2)
            shown = [x for x in A if 'right' in x]; rev = sum(1 for x in shown if not x['right'])
            secs = [x['sec'] for x in A if isinstance(x.get('sec'), (int, float))]
            fastw = sum(1 for x in A if not x.get('first') and isinstance(x.get('sec'), (int, float)) and x['sec'] < SEC_FAST)
            wrong = defaultdict(int)
            for x in A:
                if not x.get('first') and 'choice' in x:
                    c = x['choice']; wrong[','.join(sorted(c)) if isinstance(c, list) else str(c)] += 1
            firstvec[(rid, qid)] = {id(s): int(bool(s['ans'][(rid, qid)].get('first') and not s['ans'][(rid, qid)].get('hint'))) for s in ss if (rid, qid) in s['ans']}
            rows.append(dict(k=(rid, qid), n=n, fr=fr, hint=hint, retry=retry, shown=shown, rev=rev, secs=secs, fastw=fastw, wrong=wrong))
        rit = {}   # gecorrigeerde item-restcorrelatie, pas vanaf R_MIN_N tweetallen
        for k, v in firstvec.items():
            xs, ys = [], []
            for s in ss:
                if id(s) not in v: continue
                rest = [firstvec[k2][id(s)] for k2 in firstvec if k2 != k and id(s) in firstvec[k2]]
                if len(rest) >= max(3, int(0.75 * (len(firstvec) - 1))): xs.append(v[id(s)]); ys.append(sum(rest) / len(rest))
            if len(xs) >= R_MIN_N and len(set(xs)) > 1 and len(set(ys)) > 1: rit[k] = st.correlation(xs, ys)
        out('\n### Vragen in de kamers\n\n| Kamer/vraag | n | 1e keer goed (90%-int.) | hint | 2e poging | antwoord getoond | mediaan s | snel fout | meest gekozen fout (aandeel van fout) | r(it) |\n|---|---|---|---|---|---|---|---|---|---|')
        for R in rows:
            (rid, qid), n, wrong = R['k'], R['n'], R['wrong']
            p = R['fr'] / n if n else None; lo, hi = wilson(R['fr'], n); nw = sum(wrong.values())
            top = max(wrong.items(), key=lambda kv: kv[1]) if wrong else None
            o = opts.get((rid, qid), {})
            label = ('; '.join(o.get(v, v) for v in top[0].split(','))[:70] + f' ({pct(top[1] / nw)})') if top else ''
            med = st.median(R['secs']) if R['secs'] else None
            out(f"| {rid}/{qid} | {cnt(n)} | {pct(p)} ({pct(lo)} tot {pct(hi)}) | {pct(R['hint'] / n)} | {pct(R['retry'] / n)} | "
                f"{pct(R['rev'] / len(R['shown'])) if R['shown'] else 'niet gelogd'} | {'' if med is None else round(med)} | {pct(R['fastw'] / n)} | {label} | "
                f"{'' if R['k'] not in rit else format(rit[R['k']], '.2f')} |")
            cmp[(prod, rid, qid)][ver] = (R['fr'], n)
            if n < N_MIN: continue
            w = f'{rid}/{qid}'
            if p < P_LOW: flags.append((prod, ver, w, f'1e keer goed {pct(p)}', 'sleutel, formulering, plek van de regel'))
            if p > P_HIGH and med is not None and med < 20: flags.append((prod, ver, w, f'1e keer goed {pct(p)} in {round(med)} s', 'te makkelijk; bewust laten tijdens de pilots'))
            if top and nw >= 4 and top[1] / nw >= DOM and p < 0.5: flags.append((prod, ver, w, f'één foute keuze trekt {pct(top[1] / nw)} van de fouten', 'misvatting (nabespreken) of dubbelzinnig (repareren)'))
            if R['shown'] and R['rev'] / len(R['shown']) >= REVEAL: flags.append((prod, ver, w, f"antwoord getoond bij {pct(R['rev'] / len(R['shown']))}", 'tip en "Toon waar het staat" helpen niet'))
            if R['hint'] / n >= HINT: flags.append((prod, ver, w, f"hint bij {pct(R['hint'] / n)}", 'vraag of document onduidelijk'))
            if med is not None and med > SEC_SLOW: flags.append((prod, ver, w, f'mediaan {round(med)} s', 'leeslast'))
            if R['fastw'] / n >= FAST_WRONG: flags.append((prod, ver, w, f"{pct(R['fastw'] / n)} fout binnen {SEC_FAST} s", 'doorklikken zonder lezen'))
            if R['k'] in rit and rit[R['k']] < 0.10: flags.append((prod, ver, w, f"r(it) {rit[R['k']]:.2f}", 'meet iets anders dan de rest; formulering nakijken'))

        # 3. Start- en eindcheck (primaire uitkomst: alleen lezen, nooit aanpassen tijdens de pilotronde)
        out('\n### Start- en eindcheck\n\n| Vorm/fase/vraag | n | goed | zeker (eindcheck, % goed bij "heel zeker") |\n|---|---|---|---|')
        items = defaultdict(list)
        for s in ss:
            for ph, d in s['chk'].items():
                for it in d.get('items', []): items[(d.get('form'), ph, it['q'])].append(it)
        for (fm, ph, q), xs in sorted(items.items(), key=lambda kv: (kv[0][1] != 'start', kv[0][0], kv[0][2])):
            sure = [x for x in xs if x.get('conf') == 3]
            out(f'| {fm}/{ph}/{q} | {cnt(len(xs))} | {pct(sum(x["right"] for x in xs) / len(xs))} | {pct(sum(x["right"] for x in sure) / len(sure)) + " van " + cnt(len(sure)) if sure else ""} |')
            if ph == 'start' and len(xs) >= N_MIN and sum(x['right'] for x in xs) / len(xs) >= CEIL:
                flags.append((prod, ver, f'check {fm}/{q}', f'startcheck al {pct(sum(x["right"] for x in xs) / len(xs))} goed', 'plafond; noteren voor v2, NIET nu aanpassen'))
        gains = defaultdict(list)
        for s in ss:
            if 'start' in s['chk'] and 'end' in s['chk']:
                gains[s['chk']['start'].get('form', '?') + '>' + s['chk']['end'].get('form', '?')].append(s['chk']['end']['score'] - s['chk']['start']['score'])
        allg = [g for v in gains.values() for g in v]
        if allg:
            out(f'\nWinst (eind min start, gepaard): {st.mean(allg):+.2f} over {cnt(len(allg))} tweetallen; ' + ', '.join(f'{k}: {st.mean(v):+.2f} (n {cnt(len(v))})' for k, v in sorted(gains.items())) +
                f'. Plafond (start 4 van 4): {cnt(sum(1 for s in ss if s["chk"].get("start", {}).get("ceil")))}.')
            if len(gains) == 2 and all(len(v) >= N_MIN for v in gains.values()):
                a1, b1 = [st.mean(v) for v in gains.values()]
                if abs(a1 - b1) > 0.5: flags.append((prod, ver, 'check A/B', f'volgorde-verschil {abs(a1 - b1):.2f} punt', 'vormen niet even moeilijk (meetprotocol par. 4)'))
        fb = [s['fb'] for s in ss if s['fb']]
        if fb: out(f'\nLeerlingen: plezier {st.mean(x["fun"] for x in fb):.1f}, geleerd {st.mean(x["learned"] for x in fb):.1f} (1-5, n {cnt(len(fb))}).')
    multi = {k: v for k, v in cmp.items() if len(v) > 1}
    if multi:
        out('\n## Zelfde vraag, andere lesversie (geen oorzaak-claim: andere klassen, kleine n)\n\n| Les/kamer/vraag | per versie: 1e keer goed (n, 90%-int.) |\n|---|---|')
        for (prod, rid, qid), v in sorted(multi.items()):
            out(f"| {prod.replace('escape18-', '')}/{rid}/{qid} | " + '; '.join(f"v{ver}: {pct(k / n)} (n {cnt(n)}, {pct(wilson(k, n)[0])} tot {pct(wilson(k, n)[1])})" for ver, (k, n) in sorted(v.items())) + ' |')
    out('\n## Vlaggen (naar de triageregel)\n')
    if not flags: out('Geen vlaggen. Dat betekent bij kleine n vooral: nog niets te zeggen.')
    for prod, ver, wat, waarom, kijk in flags: out(f'- {prod.replace("escape18-", "")} v{ver} {wat}: {waarom}. Kijk naar: {kijk}.')

if __name__ == '__main__':
    main()
