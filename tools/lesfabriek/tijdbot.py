#!/usr/bin/env python3
"""tijdbot.py --data <events.csv> [--lead SEC] [--gold F] [--silver F] [--n N] [--seed S] [--json OUT]

Tijdbot voor Route 18 (pilotafwijking 4). Een model, geen meting: de speeltest is de echte toets.

1. Kalibratie op de echte tijden van versie 1.0 (het csv-bestand van de tab events, intern; er komen geen leerlinggegevens of klascodes in de
   repository of in de uitvoer). Alleen klassen met minstens 8 tweetallen tellen mee. Per vraag de mediaan van de seconden bij antwoorden die in
   één keer goed waren, zonder hint. Model per vraag: basis + woorden / leessnelheid + beslissingen x denktijd + tikken x tiktijd. De woorden komen
   uit de lesdata van v1.0 (gelijk aan de kamers van v1.1, src/lesdata/route-18-v11.json): de vraag, de opties en de documenten en regels die
   de vraag toont (de eerste keer in een kamer helemaal, daarna voor een deel, om terug te kijken).
2. Spreiding uit de echte tweetallen: per tweetal een snelheidsfactor (meetkundig gemiddelde van eigen tijd gedeeld door de mediaan) en een
   vaardigheid (aandeel in één keer goed). Elk gesimuleerd tweetal trekt een echt tweetal (bootstrap).
3. Simulatie van versie 1.2 (src/lesdata/route-18.json): proloog, per zaak de intro, de puzzels, een fout kost 10 seconden lezen plus opnieuw
   denken, twee keer fout kost de 8 seconden van de poort, het briefje, het aanbod van een bonuspuzzel (alleen als het tweetal voor ligt op
   guideAt min bonusLeadSec) en de archiefkast. De kans op in één keer goed per puzzel is een aanname (PRIOR hieronder), verschoven met de
   vaardigheid van het tweetal.
4. Uitvoer: per zaak mediaan, P20 en P80; tijd tot de kast open (mediaan, P20, P80, P90), aandeel open vóór 24:00, bonus per zaak, rang
   (goud, zilver, brons) met de drempels uit de lesdata, en hetzelfde met hardop lezen (leessnelheid x 0,75). Plus de controle: voorspelde
   tijd per kamer van v1.0 naast de echte mediaan."""
import sys, csv, json, math, random, statistics as st, os, re, argparse, collections

F = os.path.dirname(os.path.abspath(__file__))
LD = f'{F}/src/lesdata'
RHO = 0.3          # deel van een document dat bij een volgende vraag in dezelfde kamer opnieuw gelezen wordt
TAP = 1.2          # seconden per tik
READ_WRONG = 10    # leestijd na een fout (v1.1 en v1.2)
GATE = 8 + 6       # poort na twee fouten plus het antwoord lezen
RETRY_RIGHT = 0.75 # kans op goed bij de tweede poging
HINT = 0.05        # kans dat een tweetal een hint neemt (kost de ster)
TAKE_BONUS = 0.9   # kans dat een tweetal het aanbod aanneemt
# Denkstappen per vraag: hoeveel keer een tweetal iets moet opzoeken en een regel toepassen (een oordeel, vooraf vastgelegd en te controleren).
# v1.0 (kalibratie) en v1.2 (voorspelling). Bij sorteren en aantikken telt elk item of elke regel, met korting omdat dezelfde regel terugkomt.
STEPS = {'kaart/havo': 3, 'kaart/vwo': 1, 'kaart/propedeuse': 1.5, 'deadlines/fixus': 1.5, 'deadlines/lina': 3, 'deadlines/laat': 1.5,
         'eerstejaar/bsa': 3, 'eerstejaar/lina1feb': 2.5, 'eerstejaar/ravi': 2, 'volgendestap/soort': 1, 'volgendestap/dag': 3, 'volgendestap/aanmelden': 1.5,
         'z1a-inbox': 5, 'z1b-route': 3, 'z1c-fabels': 3, 'z2a-kaartjes': 6, 'z2b-fenna': 2.5, 'z2c-bsa': 3,
         'z3a-kalender': 4, 'z3b-lijst': 3.5, 'z3c-sami': 1.5, 'z4a-wensen': 3, 'z4b-meeloop': 4, 'z4c-flyer': 3, 'kast': 2}
WPM = (120, 260)   # grenzen voor de leessnelheid van een tweetal dat samen leest
# Aanname per puzzel van v1.2: kans op in één keer goed bij een gemiddeld tweetal. Bonus 2c en 3c zijn vragen uit v1.0 (bsa en laat).
PRIOR = {'z1a-inbox': .45, 'z1b-route': .75, 'z1c-fabels': .6, 'z2a-kaartjes': .4, 'z2b-fenna': .7, 'z2c-bsa': .69,
         'z3a-kalender': .45, 'z3b-lijst': .6, 'z3c-sami': .86, 'z4a-wensen': .65, 'z4b-meeloop': .55, 'z4c-flyer': .65}


def nw(*xs):
    return sum(len(re.findall(r'\S+', str(x))) for x in xs if x)


def doc_words(D):
    w = nw(D.get('title'), D.get('from'), D.get('note'), D.get('plain'), D.get('place'), D.get('site'), D.get('name'), D.get('sub'))
    for k in ('rows', 'lines', 'messages', 'facts', 'articles'):
        for r in D.get(k, []) or []:
            w += nw(*[c for c in r[1:] if isinstance(c, str) and c not in ('them', 'me')])
    return w + nw(*(D.get('head') or []))


def rules_words(R):
    return nw(*[l[1] for l in ((R.get('rules') or {}).get('lines') or [])])


def q_shape(Q):
    """own words, decisions, taps"""
    own = nw(Q.get('prompt'), Q.get('situ'), Q.get('legend'), Q.get('task'))
    t = Q['type']
    if t in ('single', 'multi'):
        own += nw(*[o[1] for o in Q['options']]); d = len(Q['options']); k = 1 if t == 'single' else len(Q['correct']) + 1
    elif t == 'number':
        d, k = 2, 2
    elif t == 'sort':
        own += nw(*[i[1] for i in Q['items']]) + nw(*[b[1] for b in Q['buckets']]); d = len(Q['items']); k = len(Q['items']) + 1
    elif t == 'spot':
        own += nw(*[l[1] for l in Q['lines']]) + nw((Q.get('sheet') or {}).get('title')); d = len(Q['lines']); k = len(Q['correct']) + 1
    return own, d, k


def room_screens(R):
    """per question: words to read (own plus documents and rules, first time full, later RHO)"""
    seen, out = set(), []
    for qi, Q in enumerate(R['questions']):
        own, d, k = q_shape(Q)
        keys = Q.get('docs') if isinstance(Q.get('docs'), list) else list(R.get('docs', {}))
        w = own
        for key in keys:
            if key not in R.get('docs', {}): continue
            dw = doc_words(R['docs'][key]); w += dw if key not in seen else RHO * dw; seen.add(key)
        rw = rules_words(R)
        if rw: w += rw if '@rules' not in seen else RHO * rw; seen.add('@rules')
        out.append((Q, w, d, k))
    return out


def fit(points):
    """least squares for T = a + b*W + c*S + TAP*K (W words of the question itself, S thinking steps), b within WPM, a, c >= 0"""
    best = None
    for wpm in range(WPM[0], WPM[1] + 1, 5):
        b = 60 / wpm
        for a in [x * 0.5 for x in range(0, 31)]:
            X = [st_ for _, w, st_, k, t in points]; Y = [t - a - b * w - TAP * k for _, w, st_, k, t in points]
            c = max(0.0, sum(x * y for x, y in zip(X, Y)) / sum(x * x for x in X))
            err = sum((a + b * w + c * st_ + TAP * k - t) ** 2 for _, w, st_, k, t in points)
            if best is None or err < best[0]: best = (err, a, b, c)
    return best[1:]


def load_events(path):
    rows = [r for r in csv.DictReader(open(path, encoding='utf-8')) if r.get('product') == 'escape18-route-18' and str(r.get('version', '')).startswith('route-18-v1.0-')]
    starts = collections.defaultdict(set)
    for r in rows:
        if r['type'] == 'start': starts[r['class']].add(r['session'])
    keep = {c for c, s in starts.items() if len(s) >= 8}
    ev = collections.defaultdict(list)
    for r in rows:
        if r['class'] in keep: ev[r['session']].append((r['type'], json.loads(r['data'] or '{}')))
    return ev, len(keep)


def pct(xs, p):
    xs = sorted(xs); i = (len(xs) - 1) * p; lo = math.floor(i); hi = math.ceil(i)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def sig(x): return 1 / (1 + math.exp(-x))
def logit(p): p = min(max(p, 0.03), 0.97); return math.log(p / (1 - p))


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--data', required=True); ap.add_argument('--lead', type=int); ap.add_argument('--gold', type=float); ap.add_argument('--silver', type=float)
    ap.add_argument('--n', type=int, default=4000); ap.add_argument('--seed', type=int, default=20261218); ap.add_argument('--json'); ap.add_argument('--quiet', action='store_true')
    a = ap.parse_args(argv)
    v10 = json.load(open(f'{LD}/route-18-v11.json', encoding='utf-8')); v12 = json.load(open(f'{LD}/route-18.json', encoding='utf-8'))
    ev, nclass = load_events(a.data)
    # 1. observed medians (first right, no hint) per question; pair factors and skills
    per_q = collections.defaultdict(list)
    for s, E in ev.items():
        for t, d in E:
            if t == 'answer' and d.get('first') and not d.get('hint'): per_q[(d['room'], d['q'])].append(d['sec'])
    med = {k: st.median(v) for k, v in per_q.items()}
    pairs = []
    for s, E in ev.items():
        rs = [math.log(d['sec'] / med[(d['room'], d['q'])]) for t, d in E if t == 'answer' and d.get('first') and not d.get('hint') and med.get((d['room'], d['q'])) and d['sec'] > 0]
        ans = [d for t, d in E if t == 'answer']
        if len(rs) >= 4 and len(ans) >= 6: pairs.append((math.exp(st.mean(rs)), sum(1 for d in ans if d.get('first')) / len(ans)))
    mean_acc = st.mean(p[1] for p in pairs)
    # room medians and the time outside the questions (intro and digit), per room
    room_sec = collections.defaultdict(list); rest = collections.defaultdict(list)
    for s, E in ev.items():
        qs = collections.defaultdict(int)
        for t, d in E:
            if t == 'answer': qs[d['room']] += d['sec']
        for t, d in E:
            if t == 'room': room_sec[d['room']].append(d['sec']); rest[d['room']].append(d['sec'] - qs[d['room']])
    # 2. fit on v1.0 screens
    pts = []
    for R in v10['rooms']:
        for Q in R['questions']:
            own, d, k = q_shape(Q); n = R['id'] + '/' + Q['id']
            if (R['id'], Q['id']) in med: pts.append((n, own, STEPS[n], k, med[(R['id'], Q['id'])]))
    base, spw, think = fit(pts)
    model = lambda w, sx, k: base + spw * w + think * sx + TAP * k
    calib = [(n, round(t), round(model(w, sx, k))) for n, w, sx, k, t in pts]
    room_screens = lambda R: [(Q, q_shape(Q)[0], STEPS.get(R['id'] + '/' + Q['id'], STEPS.get(Q['id'])), q_shape(Q)[2]) for Q in R['questions']]
    rest_med = st.median([st.median(v) for v in rest.values()]) if rest else 30
    v10_room = [(R['id'], round(st.median(room_sec[R['id']]) / 60, 1) if room_sec[R['id']] else None,
                 round(sum(model(w, sx, k) for _, w, sx, k in room_screens(R)) / 60 + st.median(rest[R['id']]) / 60, 1) if rest[R['id']] else None) for R in v10['rooms']]
    # second level: the model per question misses the time between questions (feedback, scrolling); scale on the real room totals of v1.0
    scale = sum(e for _, e, m in v10_room if e and m) / sum(m for _, e, m in v10_room if e and m)
    # 3. simulate v1.2
    lead = a.lead if a.lead is not None else v12.get('bonusLeadSec', 0)
    gold = a.gold or v12['accuracy']['gold']; silver = a.silver or v12['accuracy']['silver']
    guide = v12['guideAt']; nstd = sum(1 for R in v12['rooms'] for Q in R['questions'] if not Q.get('bonus'))
    P = v12['prologue']
    pro_w = nw(P['kicker'], P['title'], *P['story'], *[b[1] for b in P['blocks']])
    kast = v12['kast']; kast_w = nw(kast['intro'], kast['note'], kast['planner']['title'], *[r[1] for r in kast['planner']['rows']]) + 4 * 6

    def simulate(read_mult, rng):
        res = []
        for _ in range(a.n):
            fac, acc = rng.choice(pairs); skill = logit(acc) - logit(mean_acc); fac *= scale
            spw_p = spw / read_mult
            m = lambda w, d, k: fac * (base + spw_p * w + think * d + TAP * k)
            t = fac * (pro_w * spw_p + 8)                    # prologue: read and talk
            stars = 0; std = 0; bst = 0; bdone = 0; zt = []; bonus = []
            for ri, R in enumerate(v12['rooms']):
                t0 = t; t += fac * (nw(R['intro']) * spw_p + 6)  # intro and roles
                scr = room_screens(dict(R, questions=[Q for Q in R['questions'] if not Q.get('bonus')]))
                for Q, w, d, k in scr:
                    t += m(w, d, k); p = sig(logit(PRIOR[Q['id']]) + skill)
                    if rng.random() < p:
                        if rng.random() >= HINT: stars += 1
                    else:
                        t += READ_WRONG + fac * (0.5 * think * d + 3 * TAP)
                        if rng.random() >= RETRY_RIGHT: t += GATE
                    t += fac * (nw(Q.get('explain')) * spw_p * 0.5 + 2); std += 1   # feedback card
                t += fac * (nw(R['note'], R['remember']) * spw_p + 4)              # the note
                took = False
                BQ = [Q for Q in R['questions'] if Q.get('bonus')]
                if BQ and t <= guide[ri] * 60 - lead and rng.random() < TAKE_BONUS:
                    took = True; Q = BQ[0]; own, d, k = q_shape(Q); sx = STEPS[Q['id']]
                    t += 3 + m(own, sx, k); p = sig(logit(PRIOR[Q['id']]) + skill); bdone += 1
                    if rng.random() < p:
                        if rng.random() >= HINT: bst += 1
                    else:
                        t += READ_WRONG + fac * (0.5 * think * sx + 3 * TAP)
                        if rng.random() >= RETRY_RIGHT: t += GATE
                    t += fac * (nw(Q.get('explain')) * spw_p * 0.5 + 2)
                bonus.append(took); zt.append(t - t0)
            t += fac * (kast_w * spw_p + STEPS['kast'] * think + 5 * TAP)
            if rng.random() > 0.8: t += fac * 20                                  # a wrong code first
            # the rank (engine v1.2): the best of the standard puzzles alone and all puzzles made, so a bonus can only raise it
            rk = lambda st_, n: 2 if st_ >= math.ceil(gold * n - 1e-9) else 1 if st_ >= math.ceil(silver * n - 1e-9) else 0
            best = max(rk(stars, std), rk(stars + bst, std + bdone))
            res.append({'t': t, 'z': zt, 'bonus': bonus, 'rank': ['brons', 'zilver', 'goud'][best], 'stars': stars + bst})
        return res

    def summary(res):
        T = [r['t'] / 60 for r in res]
        return {'mediaan': round(st.median(T), 1), 'P20': round(pct(T, .2), 1), 'P80': round(pct(T, .8), 1), 'P90': round(pct(T, .9), 1),
                'open_voor_24': round(100 * sum(1 for x in T if x <= 24) / len(T)),
                'zaken': [{'mediaan': round(st.median([r['z'][i] / 60 for r in res]), 1), 'P20': round(pct([r['z'][i] / 60 for r in res], .2), 1),
                           'P80': round(pct([r['z'][i] / 60 for r in res], .8), 1), 'bonus_pct': round(100 * sum(r['bonus'][i] for r in res) / len(res))} for i in range(len(v12['rooms']))],
                'rang_pct': {k: round(100 * sum(1 for r in res if r['rank'] == k) / len(res)) for k in ('goud', 'zilver', 'brons')},
                'sterren_mediaan': st.median([r['stars'] for r in res])}
    out = {'kalibratie': {'klassen': nclass, 'tweetallen': len(pairs), 'schaal_kamers': round(scale, 2), 'basis_s': round(base, 1), 'woorden_per_minuut': round(60 / spw), 'denktijd_s': round(think, 1), 'tik_s': TAP,
                          'per_vraag_echt_vs_model_s': calib, 'per_kamer_echt_vs_model_min': v10_room},
           'instellingen': {'bonusLeadSec': lead, 'goud': gold, 'zilver': silver, 'goud_vanaf_sterren': math.ceil(gold * nstd - 1e-9), 'zilver_vanaf_sterren': math.ceil(silver * nstd - 1e-9), 'guideAt': guide},
           'v12': summary(simulate(1.0, random.Random(a.seed))), 'v12_hardop': summary(simulate(0.75, random.Random(a.seed + 1)))}
    if a.json: open(a.json, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
    if not a.quiet:
        k = out['kalibratie']
        print(f"Kalibratie op v1.0: {k['klassen']} klassen, {k['tweetallen']} tweetallen. Basis {k['basis_s']} s, {k['woorden_per_minuut']} woorden per minuut, denktijd {k['denktijd_s']} s per denkstap, tik {TAP} s.")
        print('Per kamer v1.0, echte mediaan tegen model (min): ' + ', '.join(f'{r}: {e} / {m}' for r, e, m in k['per_kamer_echt_vs_model_min']) + f". Schaal op kamerniveau: x{k['schaal_kamers']}.")
        for name, S in (('v1.2', out['v12']), ('v1.2, hardop lezen (x0,75)', out['v12_hardop'])):
            print(f"\n{name}: kast open na mediaan {S['mediaan']} min (P20 {S['P20']}, P80 {S['P80']}, P90 {S['P90']}); open vóór 24:00: {S['open_voor_24']}%")
            for i, Z in enumerate(S['zaken']): print(f"  zaak {i + 1}: mediaan {Z['mediaan']} min (P20 {Z['P20']}, P80 {Z['P80']}), bonus {Z['bonus_pct']}%")
            print(f"  rang: goud {S['rang_pct']['goud']}%, zilver {S['rang_pct']['zilver']}%, brons {S['rang_pct']['brons']}% (goud vanaf {out['instellingen']['goud_vanaf_sterren']}, zilver vanaf {out['instellingen']['zilver_vanaf_sterren']} sterren)")
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
