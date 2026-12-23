#!/usr/bin/env python3
"""tijdmodel_expansie.py [--cuts FILE] [--check FILE] [--toepassen MAP] [--eters] [--only les,les] [--json OUT] [--n N] [--outer N] [--seed S]

Tijdmodel voor de verborgen buitenlandse lessen (drie Vlaamse, twee Duitse) op de motor van Route 18 v1.3. Een model, geen meting: geen van deze
lessen is met jongeren gespeeld. Uitleg, bronnen en uitkomst: docs/expansie/tijdmodel.md. De inkortingen: docs/expansie/tijdmodel-inkortingen.json.

1. Tekst per scherm. Wat de motor op de hoofdroute toont, gelezen uit het sjabloon (viewPro, v12RecallAsk, viewRoomIntro, viewQuestion, viewNote,
   v13ScamCard, viewKast): elk stuk tekst met zijn JSON-pad. Een document of regel telt vol op het eerste scherm waar een standaardpuzzel het nodig
   heeft en daarna voor RHO (terugkijken, zoals in tijdbot.py). Een document dat alleen de bonus gebruikt, telt op de hoofdroute voor BROWSE.
2. Tijd per scherm = basis + woorden / leessnelheid + denkstappen x denktijd + tikken x 1,2 s, en bij een fout minstens 10 s lezen (de motor zet de
   antwoorden zo lang op slot), opnieuw denken en soms de poort van 8 s. Dezelfde vorm als tijdbot.py.
3. IJking. Een meting uit docs/pilot-afwijkingen.md (afwijking 10): Verzekerd v1.0, een klas, 17 tweetallen, 9 open binnen 22 minuten, mediaan
   van die 9 is 21 minuten. Tempo (mediaan) en spreiding komen uit alle combinaties die dat resultaat kunnen geven (verwerpingssteekproef).
   De leessnelheid zelf komt uit onderzoek (zie het verslag); de ijking schaalt de hele les, omdat een tweetal niet elk woord leest.
4. Simulatie: OUTER trekkingen van de onzekere aannames, elk met N tweetallen. Per trekking het aandeel dat de kast voor 00:00 opent; het verslag
   geeft de mediaan en P10 tot P90 van die aandelen. Bonus alleen voor wie voorligt (guideAt min bonusLeadSec); Weet je nog? kort voor wie achterligt."""
import argparse, json, math, os, random, re, statistics as st, subprocess, sys

F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F)); LD = 'tools/lesfabriek/src/lesdata/'
DE = 'origin/claude/demo-deutschland'
LESSONS = {  # sleutel: (naam, git-ref of None, bestand, taal)
    'vl-klaar-voor-18': ('Klaar voor 18 (VL)', None, 'vl-klaar-voor-18.json', 'nl'), 'vl-verzekerd': ('Verzekerd (VL)', None, 'vl-verzekerd.json', 'nl'),
    'vl-studentenjob': ('Je studentenjob (VL)', None, 'vl-studentenjob.json', 'nl'),
    'de-auf-eigenen-beinen': ('Auf eigenen Beinen (DE)', DE, 'de-auf-eigenen-beinen.json', 'de'), 'de-erstes-gehalt': ('Dein erstes Gehalt (DE)', DE, 'de-erstes-gehalt.json', 'de'),
    'route-18-v13': ('Route 18 v1.3 (NL)', 'origin/claude/route18-v13', 'route-18.json', 'nl'), 'route-18-v12': ('Route 18 v1.2 (NL)', None, 'route-18.json', 'nl'),
    'verzekerd-v12': ('Verzekerd v1.2 (NL)', None, 'verzekerd.json', 'nl'), 'verzekerd-v11': ('Verzekerd v1.1 (NL)', None, 'verzekerd-v11.json', 'nl'),
    'route-18-v11': ('Route 18 v1.1 (NL)', None, 'route-18-v11.json', 'nl')}
TARGETS = ['vl-klaar-voor-18', 'vl-verzekerd', 'vl-studentenjob', 'de-auf-eigenen-beinen', 'de-erstes-gehalt']

# Vast (uit tijdbot.py of de motor)
TAP, READ_WRONG, GATE, RETRY_RIGHT, TAKE_BONUS, FB = 1.2, 10, 8 + 6, 0.75, 0.9, 0.5
ALOUD = 0.75
# Onzeker: per trekking uniform tussen deze grenzen
RANGE = {'wpm': (160, 200),     # stil, mediaan tweetal: klas 10 en 12 lezen stil rond 175 tot 180 (JEMR 2017, kwartielen 128, 163, 200 en 275)
         'think': (4.0, 8.0),   # seconden per denkstap (de tweetallen van de speltests: 4 en 8)
         'base': (3.0, 7.0),    # seconden per scherm: kijken, overleggen, knop
         'rho': (0.2, 0.4),     # terugkijken in een document of regel die al gelezen is (tijdbot: 0,3)
         'hard': (0.3, 0.8),    # deel van Moeilijke woorden en noten onder een document dat gelezen wordt
         'shift': (-0.5, 0.5),  # kans op in een keer goed, verschuiving (logit)
         'rshare': (0.3, 0.7)}  # deel van de spreiding dat alleen het lezen raakt
DE_WPM = 179 / 202              # Duitse woorden zijn langer: IReST, 179 woorden per minuut tegen 202 in het Nederlands
P_FIRST = {'sort': .47, 'spot': .60, 'single': .72, 'number': .62, 'multi': .40}  # aanname, rond de PRIOR van tijdbot.py
BROWSE = 0.25
WORD = re.compile(r'[A-Za-zÀ-ÿ0-9]')


# Tempo van de klassen van Route 18 v1.0 tegen dat van de klas van Verzekerd v1.0: tijdfactor 0,735 tegen 0,9 (docs/pilot-afwijkingen.md, afwijking 4 en 10)
FAST = .735 / .9
# Toets op uitkomsten die in de repository staan (kast open op een Chromebook, minuten): het tijdmodel van de speltests op de echte schermen
DOC = {'verzekerd-v12': ('havo 4, tempo van de klas van Verzekerd', 21 + 14 / 60, 1.0), 'route-18-v12': ('havo 5, tempo van de klassen van Route 18', 14 + 22 / 60, FAST * (19 + 40 / 60) / (21 + 14 / 60))}
# Voorstel per les die het doel mist (na de inkortingen): andere klastimer, richttijden en een onderdeel weg
PLAN = {'vl-klaar-voor-18': {'minutes': 24, 'guideAt': [5, 11, 16, 20]}, 'vl-verzekerd': {'minutes': 25, 'guideAt': [6, 11, 16, 21], 'nepmail': False}, 'vl-studentenjob': {}}


def nw(s): return sum(1 for w in str(s or '').split() if WORD.search(w))
def load(key, cuts=None):
    _, ref, f, _ = LESSONS[key]
    L = json.loads(subprocess.check_output(['git', '-C', REPO, 'show', f'{ref}:{LD}{f}'])) if ref else json.load(open(f'{REPO}/{LD}{f}', encoding='utf-8'))
    for c in cuts or []:
        if c['lesson'] == key: put(L, c['path'], c['new'], c['old'])
    return L
def parts(path): return [int(a[1:-1]) if a[0] == '[' else a for a in re.findall(r'\[\d+\]|[^.\[\]]+', path)]
def get(L, path):
    for p in parts(path): L = L[p]
    return L
def put(L, path, new, old):
    ps = parts(path)
    for p in ps[:-1]: L = L[p]
    if L[ps[-1]] != old: raise SystemExit(f'oude tekst klopt niet: {path}')
    if new is None: L.pop(ps[-1])
    else: L[ps[-1]] = new


# ---------- wat staat er op het scherm ----------
def doc_items(D, p):
    """[(pad, tekst, soort)] van een document; soort 'hard' = Moeilijke woorden of een noot eronder"""
    out = [(f'{p}.{k}', D[k], 'doc') for k in ('title', 'from', 'place', 'greeting', 'parties', 'site', 'price', 'name', 'sub', 'sign') if D.get(k)]
    if D.get('head'): out += [(f'{p}.head[{i}]', x, 'doc') for i, x in enumerate(D['head'])]
    for k in ('rows', 'lines', 'messages', 'facts', 'articles'):
        for i, r in enumerate(D.get(k) or []):
            for j, c in enumerate(r):
                if j == 0 or not isinstance(c, str) or c in ('them', 'me', 'total') or (k == 'messages' and j == 3): continue
                out.append((f'{p}.{k}[{i}][{j}]', c, 'doc'))
    return out + [(f'{p}.{k}', D[k], 'hard') for k in ('note', 'plain') if D.get(k)]
def rule_items(R, p): return [(f'{p}.rules.lines[{i}][1]', l[1], 'rule') for i, l in enumerate(((R.get('rules') or {}).get('lines')) or [])]
def q_items(Q, p):
    out = [(f'{p}.{k}', Q[k], 'core') for k in ('situ', 'prompt', 'legend', 'task', 'example') if Q.get(k)]; t = Q['type']
    if t in ('single', 'multi'): out += [(f'{p}.options[{i}][1]', o[1], 'core') for i, o in enumerate(Q['options'])]
    if t == 'sort': out += [(f'{p}.items[{i}][1]', o[1], 'core') for i, o in enumerate(Q['items'])] + [(f'{p}.buckets[{i}][1]', o[1], 'core') for i, o in enumerate(Q['buckets'])]
    if t == 'spot': out += [(f'{p}.head.{k}', Q['head'][k], 'core') for k in ('title', 'from') if (Q.get('head') or {}).get(k)] + [(f'{p}.lines[{i}][1]', o[1], 'core') for i, o in enumerate(Q['lines'])]
    return out
def after_items(Q, p): return [(f'{p}.after[{i}][2]', a[2], 'fb') for i, a in enumerate(Q.get('after') or [])] + [(f'{p}.explain', Q.get('explain', ''), 'fb')]
def calc(Q):
    if Q['type'] == 'number': return True
    if Q['type'] != 'single': return False
    return sum(1 for o in Q['options'] if re.search(r'[€\d]\s?[\d.,]*\d', o[1]) and re.search(r'€|Euro|uur|Stunden|%', o[1])) >= 3
def steps(Q):
    t = Q['type']
    if t == 'sort': return max(3, .85 * len(Q['items'])), len(Q['items']) + 1
    if t == 'spot': return .6 * len(Q['lines']), len(Q['correct']) + 1
    if t == 'multi': return 3, len(Q['correct']) + 1
    if calc(Q): return 3.5, 4 if t == 'number' else 1
    return 2, 1


def scr(name, room, items, steps_=0, taps=1, **k): return dict(name=name, room=room, items=items, steps=steps_, taps=taps, **k)
def screens(L):
    """[(scherm)] in volgorde; elk item (pad, tekst, soort, keer) met keer = 'new', 'again' of 'browse'"""
    new = lambda xs: [x + ('new',) for x in xs]; out = []; P = L.get('prologue'); V13 = bool(L.get('v13'))
    if P:
        it = [(f'prologue.{k}', P[k], 'core') for k in ('kicker', 'title') if P.get(k)] + [(f'prologue.story[{i}]', x, 'core') for i, x in enumerate(P['story'])]
        if V13: it += [(f'v13.goals[{i}].text', g['text'], 'core') for i, g in enumerate(L['v13'].get('goals', []))]
        it += [(f'prologue.blocks[{i}][{j}]', b[j], 'core') for i, b in enumerate(P['blocks']) for j in (0, 1)]
        out.append(scr('proloog', -1, new(it)))
    for ri, R in enumerate(L['rooms']):
        p = f'rooms[{ri}]'; X = R.get('v13') or {}; rc = R.get('recall'); std = [(qi, Q) for qi, Q in enumerate(R['questions']) if not Q.get('bonus')]; bon = [(qi, Q) for qi, Q in enumerate(R['questions']) if Q.get('bonus')]
        if rc and ri and P:
            it = [(f'{p}.recall.q', rc['q'], 'core')] + [(f'{p}.recall.options[{i}][1]', o[1], 'core') for i, o in enumerate(rc['options'])]
            sh = [(f'{p}.recall.short.s', rc['short']['s'], 'core')] if rc.get('short') else None
            out.append(scr('weet je nog', ri, new(it), 1, 1, recall=True, short=new(sh) if sh else None, fix=[(f'{p}.recall.fix', rc['fix'], 'core', 'new')]))
        it = [(f'{p}.{k}', R[k], 'core') for k in ('where', 'title', 'intro') if R.get(k)] + ([(f'{p}.v13.stakes', X['stakes'], 'core')] if X.get('stakes') else []) + [(f'{p}.v13.example[{i}]', x, 'core') for i, x in enumerate(X.get('example') or [])]
        used = lambda Q: Q['docs'] if isinstance(Q.get('docs'), list) else [k for k, D in R.get('docs', {}).items() if not D.get('late')]
        stdkeys = {k for _, Q in std for k in used(Q)}; seen = set()
        extra = [x + ('browse',) for k, D in (R.get('docs') or {}).items() if k not in stdkeys and not D.get('late') for x in doc_items(D, f'{p}.docs.{k}')]
        out.append(scr('intro', ri, new(it) + extra))
        def qscreen(qi, Q, bonus=False):
            pq = f'{p}.questions[{qi}]'; it = new(q_items(Q, pq)); s, k = steps(Q)
            for key in used(Q):
                if key not in (R.get('docs') or {}): continue
                it += [x + ('again' if key in seen else 'new',) for x in doc_items(R['docs'][key], f'{p}.docs.{key}')]; seen.add(key)
            it += [x + ('again' if '@' in seen else 'new',) for x in rule_items(R, p)]; seen.add('@')
            wrong = [(f'{pq}.{k2}', Q[k2], 'core', 'new') for k2 in ('retry', 'consequence') if Q.get(k2)]
            return scr(('bonus ' if bonus else 'puzzel ') + Q['id'], ri, it, s, k, q=Q, wrong=wrong, fb=new(after_items(Q, pq)), bonus=bonus)
        for qi, Q in std: out.append(qscreen(qi, Q))
        if P:
            it = [(f'{p}.note', R['note'], 'core'), (f'{p}.remember', R.get('remember', ''), 'core')]
            out.append(scr('briefje', ri, new(it), end=True)); M = X.get('scam')
            if M:
                it = [(f'{p}.v13.scam.{k}', M[k], 'core') for k in ('title', 'lead', 'task', 'stamp')] + [(f'{p}.v13.scam.parts[{i}][1]', x[1], 'core') for i, x in enumerate(M['parts'])]
                it += [(f'{p}.v13.scam.parts[{i}][3]', x[3], 'fb') for i, x in enumerate(M['parts']) if x[2]] + [(f'{p}.v13.scam.todo', M['todo'], 'core')]
                out.append(scr('nepmail', ri, new(it), .6 * len(M['parts']), 4))
            for qi, Q in bon: out.append(qscreen(qi, Q, True))
        else:  # motor van v1.1: het cijferscherm met de aanwijzing en de vragen nog eens
            out.append(scr('cijfer', ri, new([(f'{p}.clue', R['clue'], 'core'), (f'{p}.remember', R.get('remember', ''), 'core')]), 2, 3, end=True))
    if P:
        K = L['kast']; it = [('kast.intro', K['intro'], 'core'), ('kast.note', K['note'], 'core'), ('kast.planner.title', K['planner']['title'], 'core')] + [(f'kast.planner.rows[{i}][1]', r[1], 'core') for i, r in enumerate(K['planner']['rows'])]
        out.append(scr('kast', len(L['rooms']), new(it) + [(f'rooms[{i}].title', R['title'], 'core', 'again') for i, R in enumerate(L['rooms'])], 3, 5, kast=True))
    else: out.append(scr('slot', len(L['rooms']), [], 1, 5, kast=True))
    return out


def eff(items, A, again_only=False):
    """gewogen woorden die een gemiddeld tweetal leest"""
    w = 0
    for _, x, kind, when in items:
        k = (A['hard'] if kind == 'hard' else FB if kind == 'fb' else 1.0) * (A['rho'] if when == 'again' else BROWSE if when == 'browse' else 1.0); w += k * nw(x)
    return w
MID = {k: (a + b) / 2 for k, (a, b) in RANGE.items()}
def raw_seconds(L, A, wpm, S=None):
    """verwachte tijd van het middelste tweetal zonder schaal, zonder bonus (voor de ijking)"""
    t = 0
    for s in S or screens(L):
        if s.get('bonus'): continue
        t += A['base'] + eff(s['items'], A) * 60 / wpm + A['think'] * s['steps'] + TAP * s['taps']
        if s.get('recall'): t += eff(s['fix'], A) * 60 / wpm
        if s.get('q'):
            p = pfirst(s['q'], A['shift'], 0); t += eff(s['fb'], A) * 60 / wpm + 2
            t += (1 - p) * (max(READ_WRONG if L.get('prologue') else 0, eff(s['wrong'], A) * 60 / wpm) + .5 * A['think'] * s['steps'] + 3 * TAP + (1 - RETRY_RIGHT) * GATE)
    return t
def pfirst(Q, shift, skill):
    p = P_FIRST[Q['type']] - (.1 if calc(Q) and Q['type'] == 'single' else 0); x = math.log(p / (1 - p)) + shift + skill; return 1 / (1 + math.exp(-x))


# ---------- ijking op de gemeten klas ----------
def posterior(rng, n):
    """(mediaan in minuten, spreiding) van Verzekerd v1.0 die 8 tot 10 van 17 binnen 22 minuten geeft, met de mediaan van die groep tussen 20 en 22"""
    out = []
    while len(out) < n:
        M, s = rng.uniform(17, 28), rng.uniform(.08, .35); ts = sorted(M * math.exp(rng.gauss(0, s)) for _ in range(17)); ok = [t for t in ts if t <= 22]
        if 8 <= len(ok) <= 10 and 20 <= st.median(ok) <= 22: out.append((M, s))
    return out


def prep(S):
    """per scherm: woorden per soort, zodat elke trekking snel is"""
    g = lambda its: (lambda d: d)({(k, w): sum(nw(x) for _, x, kk, ww in its if (kk, ww) == (k, w)) for k in ('core', 'doc', 'rule', 'hard', 'fb') for w in ('new', 'again', 'browse')})
    return [dict(s, W=g(s['items']), Wf=g(s.get('fb') or s.get('fix') or []), Ww=g(s.get('wrong') or []), Ws=g(s['short']) if s.get('short') else None) for s in S]
def ew(W, A): return sum(n * (A['hard'] if k == 'hard' else FB if k == 'fb' else 1) * (A['rho'] if w == 'again' else BROWSE if w == 'browse' else 1) for (k, w), n in W.items() if n)


def simulate(L, lang, draws, n, seed, read=1.0, group=1.0, pace=1.0):
    S = prep(screens(L)); lim = L['minutes'] * 60; guide = L.get('guideAt') or []; lead = L.get('bonusLeadSec') or 0; lag = L.get('recallLagSec') or 0; nr = len(L['rooms'])
    rng = random.Random(seed); shares, T, Z, C, bon = [], [], [[] for _ in range(nr)], [[] for _ in range(nr)], [0] * nr; tot = 0
    for A, scale, sig in draws:
        scale *= pace; spw0 = 60 / (A['wpm'] * (DE_WPM if lang == 'de' else 1) * read * group); E = [(ew(s['W'], A), ew(s['Wf'], A), ew(s['Ww'], A), ew(s['Ws'], A) if s['Ws'] else None) for s in S]; ok = 0
        sr, sf = sig * math.sqrt(A['rshare']), sig * math.sqrt(1 - A['rshare'])
        for _ in range(n):
            f = scale * math.exp(rng.gauss(0, sf)); spw = spw0 * math.exp(rng.gauss(0, sr) * 1.5); skill = rng.gauss(0, .6); t = 0; rc = 0; z = [0] * nr; c = [0] * nr
            for s, (w, wf, ww, ws) in zip(S, E):
                r = s['room']; t0 = t
                if s.get('bonus'):
                    if not (guide and t - rc <= guide[r] * 60 - lead and rng.random() < TAKE_BONUS): continue
                    bon[r] += 1; t += 3
                if s.get('recall'):
                    if ws is not None and t - rc > guide[r - 1] * 60 + lag: w = ws
                    dt = f * (A['base'] + w * spw + A['think'] + TAP); rc += min(30, dt); t += dt + f * wf * spw
                else:
                    t += f * (A['base'] + w * spw + A['think'] * s['steps'] + TAP * s['taps'])
                    if s.get('q'):
                        t += f * (wf * spw + 2)
                        if rng.random() >= pfirst(s['q'], A['shift'], skill):
                            t += max(READ_WRONG if guide else 0, f * ww * spw) + f * (.5 * A['think'] * s['steps'] + 3 * TAP)
                            if rng.random() >= RETRY_RIGHT: t += GATE
                    if s.get('kast') and rng.random() < .2: t += f * 20
                if 0 <= r < nr: z[r] += t - t0; c[r] = t
            ok += t <= lim; T.append(t / 60); tot += 1
            for i in range(nr): Z[i].append(z[i] / 60); C[i].append(c[i] / 60)
        shares.append(100 * ok / n)
    q = lambda xs, p: sorted(xs)[min(len(xs) - 1, int(p * len(xs)))]
    return {'open': round(q(shares, .5)), 'open_lo': round(q(shares, .1)), 'open_hi': round(q(shares, .9)), 'T': [round(q(T, p), 1) for p in (.2, .5, .8)], 'zaken': [[round(q(z, p), 1) for p in (.2, .5, .8)] for z in Z], 'klaar': [round(q(c, .5), 1) for c in C], 'bonus': [round(100 * b / tot) for b in bon]}


def draws_for(outer, seed):
    rng = random.Random(seed); post = posterior(rng, outer); cal = load('verzekerd-v11'); S = screens(cal); out = []
    for M, s in post:
        A = {k: rng.uniform(a, b) for k, (a, b) in RANGE.items()}; out.append((A, M * 60 / raw_seconds(cal, A, A['wpm'], S), s))
    # raw_seconds is een gemiddelde zonder toeval; een keer bijstellen, zodat de gesimuleerde mediaan van v1.1 gelijk is aan de mediaan van de ijking
    k = st.median(m for m, _ in post) / simulate(cal, 'nl', out, 100, seed)['T'][1]
    return [(A, sc * k, s) for A, sc, s in out]


def words(L):
    """woorden op de hoofdroute, elk stuk tekst een keer (eerste keer dat het in beeld komt), zonder bonus en zonder tekst na een fout"""
    d = {}
    for s in screens(L):
        if s.get('bonus'): continue
        for x in s['items'] + (s.get('fb') or []) + (s.get('fix') or []):
            if x[3] == 'new': d.setdefault(s['room'], {}).setdefault(x[0], (nw(x[1]), s['name'], x[2], x[1]))
    return d


def plan(L, P):
    for k, v in P.items():
        if k != 'nepmail': L[k] = v
        elif not v:
            for R in L['rooms']: (R.get('v13') or {}).pop('scam', None)
    return L


NUM = re.compile(r'\d+(?:[.,:]\d+)*')
def check(cuts):
    """elke inkorting: oude tekst exact, geen check, eindbaas, aanwijzing, cijfer, briefje, antwoordoptie of sleutelregel, dezelfde getallen, geen streepjes, wijzers heel"""
    bad = []; seen = set()
    for c in cuts:
        L = load(c['lesson']); p = parts(c['path']); why = []; key = (c['lesson'], c['path'])
        if key in seen: why.append('dubbel')
        seen.add(key)
        if get(L, c['path']) != c['old']: why.append('oude tekst klopt niet')
        if p[0] not in ('prologue', 'rooms', 'kast'): why.append('buiten de les')
        if p[-1] in ('digit', 'clue', 'correct', 'id', 'unit') or (p[0] == 'rooms' and p[2:] == ['note']) or 'options' in p: why.append('sleutel, aanwijzing of antwoord')
        if 'questions' in p and p[4:5] == ['lines']:
            Q = L['rooms'][p[1]]['questions'][p[3]]
            if Q['lines'][p[5]][0] in Q['correct']: why.append('sleutelregel')
        if sorted(set(NUM.findall(c['old']))) != sorted(set(NUM.findall(c['new']))): why.append('andere getallen')
        if re.search('[\u2013\u2014]', c['new']): why.append('streepje')
        if nw(c['new']) >= nw(c['old']): why.append('niet korter')
        put(L, c['path'], c['new'], c['old'])
        for R in L['rooms']:
            texts = {'intro': R['intro'], 'plain': ' '.join(D.get('plain', '') for D in (R.get('docs') or {}).values())}
            for Q in R['questions']:
                for pt in [Q.get('pointTo')] if isinstance(Q.get('pointTo'), dict) else Q.get('pointTo') or []:
                    for k in texts:
                        if pt.get(k) and pt[k] not in texts[k]: why.append(f'wijzer {k} kapot')
        if why: bad.append((c['lesson'], c['path'], why))
    return bad


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--n', type=int, default=120, help='tweetallen per trekking'); ap.add_argument('--outer', type=int, default=200, help='trekkingen van de aannames'); ap.add_argument('--seed', type=int, default=20261223)
    ap.add_argument('--cuts', help='bestand met inkortingen: ook doorrekenen na de inkortingen en na het voorstel (PLAN)'); ap.add_argument('--check', help='alleen het bestand met inkortingen controleren')
    ap.add_argument('--toepassen', help='map: ingekorte kopieën van de lesdata daar neerzetten (nooit in src/lesdata)'); ap.add_argument('--eters', action='store_true', help='tijd per scherm van het middelste tweetal'); ap.add_argument('--only'); ap.add_argument('--json')
    a = ap.parse_args(argv)
    if a.check:
        cuts = json.load(open(a.check, encoding='utf-8')); bad = check(cuts); print(len(cuts), 'inkortingen,', len(bad), 'fout'); [print('  ', *b) for b in bad]; return 1 if bad else 0
    cuts = json.load(open(a.cuts, encoding='utf-8')) if a.cuts else None
    if a.toepassen:
        for k in sorted({c['lesson'] for c in cuts or []}): json.dump(load(k, cuts), open(os.path.join(a.toepassen, LESSONS[k][2]), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        return 0
    D = draws_for(a.outer, a.seed); out = {}; keys = a.only.split(',') if a.only else list(LESSONS)
    print('Tempo ten opzichte van de aannames: x', round(st.median(d[1] for d in D), 2), 'P10 tot P90', [round(sorted(d[1] for d in D)[int(p * len(D))], 2) for p in (.1, .9)], '; spreiding tussen tweetallen', round(st.median(d[2] for d in D), 2))
    def row(tag, L, lang, **kw):
        s, h = simulate(L, lang, D, a.n, a.seed, **kw), simulate(L, lang, D, a.n, a.seed + 1, ALOUD, **kw)
        W = words(L); w = {z: sum(x[0] for x in W[z].values()) for z in sorted(W)}
        print(f"  {tag:12s} timer {L['minutes']}, {sum(w.values())} woorden (per zaak {[w[i] for i in range(len(L['rooms']))]})"); f = lambda x: f"{x['open']}% open ({x['open_lo']} tot {x['open_hi']}), kast na {x['T'][1]} min (P20 {x['T'][0]}, P80 {x['T'][2]}), zaken {x['zaken']}, klaar op {x['klaar']}, bonus {x['bonus']}"
        print('    stil  ', f(s)); print('    hardop', f(h)); return {'woorden': w, 'stil': s, 'hardop': h}
    for k in keys:
        lang = LESSONS[k][3]; print(LESSONS[k][0]); out[k] = {'nu': row('nu', load(k), lang)}
        if k in TARGETS: out[k]['trage_groep'] = row('lezen x 0,85', load(k), lang, group=.85); out[k]['snelle_klas'] = row('snelle klas', load(k), lang, pace=FAST)
        if cuts and any(c['lesson'] == k for c in cuts):
            out[k]['ingekort'] = row('ingekort', load(k, cuts), lang)
            if PLAN.get(k): out[k]['voorstel'] = row('voorstel', plan(load(k, cuts), PLAN[k]), lang)
        if a.eters:
            L = load(k); sc = st.median(d[1] for d in D); wpm = MID['wpm'] * (DE_WPM if lang == 'de' else 1); S = [s for s in screens(L) if not s.get('bonus')]
            e = sorted(((round(sc * raw_seconds(L, MID, wpm, [s])), s['name'], s['room'] + 1, sum(nw(x[1]) for x in s['items'] if x[3] == 'new')) for s in S), reverse=True); print('    tijdvreters (s, scherm, zaak, nieuwe woorden):', e[:7]); out[k]['eters'] = e
    for k, (who, m, f) in DOC.items():
        if k in out:
            x = out[k]['nu']['stil']['T'][1] * f; out[k]['toets'] = [who, round(m, 1), round(x, 1)]; print(f"toets {LESSONS[k][0]}: repository {m:.1f} min ({who}), dit model voor dat tweetal {x:.1f} min ({100 * (x / m - 1):+.0f}%); zonder omrekenen {out[k]['nu']['stil']['T'][1]} min")
    if a.json: json.dump(out, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
