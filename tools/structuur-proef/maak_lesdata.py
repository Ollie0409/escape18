#!/usr/bin/env python3
"""Maakt de lesdata van de cyclusversie 'Gok, kijk, doe' van Route 18 (concept, structuurproef 20 december 2026).

  python3 maak_lesdata.py [--basis REF_OF_PAD] [--check]

Basis: de lesdata van Route 18 v1.3 (standaard de vaste kopie basis/route-18-v13.json, of een git-ref of een ander pad). Daarop komt lesdata/cycli.json: `set` (velden die anders zijn), `teacherPlan` (teacher.plan), `tekstPatch` (losse teksten, oud en nieuw) en het blok `cycli`.
Uit: tools/lesfabriek/src/lesdata/route-18-cycli.json (slug blijft route-18: zelfde product in de events, eigen versie).
--check: schrijft niets, exit 1 als het bestand niet gelijk is aan wat dit script zou maken.

Controles (exit 1 bij een fout): de checks zijn byte voor byte die van v1.2 op main (sha256 van het blok `check`), elke zaak van een missie
bestaat, elke stap heeft een uniek id, sleutels kloppen met de opties, en nergens een gedachtestreepje.
"""
import sys, os, json, subprocess, hashlib, re
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18-cycli.json')
BASIS_REF = os.path.join(HERE, 'basis', 'route-18-v13.json')  # vaste kopie van de lesdata van v1.3 (met de fixes van 20 december 2026), zie basis/BRON.md
CHECK_SHA = '4a18515feed86707'  # sha256 (eerste 16) van json.dumps(check, sort_keys=True) in v1.0 tot en met v1.3


def basis(ref):
    if os.path.exists(ref):
        return json.load(open(ref, encoding='utf-8')), os.path.relpath(ref, REPO)
    raw = subprocess.check_output(['git', 'show', f'{ref}:tools/lesfabriek/src/lesdata/route-18.json'], cwd=REPO)
    sha = subprocess.check_output(['git', 'rev-parse', '--short', ref], cwd=REPO).decode().strip()
    return json.loads(raw), f'{ref} ({sha})'


def chk_sha(L):
    return hashlib.sha256(json.dumps(L['check'], sort_keys=True).encode()).hexdigest()[:16]


def patch(L, P):
    """Texts of v1.3 that differ in this lesson (fact check 23 Dec 2026): every old text must be in the basis exactly once, never in `check`."""
    def loop(x, a, b, n):
        if isinstance(x, str):
            n[0] += x.count(a); return x.replace(a, b)
        if isinstance(x, list):
            return [loop(y, a, b, n) for y in x]
        if isinstance(x, dict):
            return {k: loop(v, a, b, n) for k, v in x.items()}
        return x
    for a, b in P:
        n = [0]; L = {k: (v if k == 'check' else loop(v, a, b, n)) for k, v in L.items()}
        if n[0] != 1:
            raise SystemExit(f'tekstPatch: {n[0]}x gevonden (moet 1x): {a[:80]!r}')
    return L


def antwoorden(L, C):
    """The answer sheet of the teacher from the missions themselves (zaak, opdracht, goed antwoord), so it can never lag behind."""
    rows, spoed = [], {x['id']: x for x in L['v13']['spoed']['items']}
    for z, (M, R) in enumerate(zip(C['missions'], L['rooms']), 1):
        if M.get('recall', {}) and M['recall'].get('call'):
            K = R['v13']['call']; rows.append([str(z), f"Telefoontje van {K['who']} (zonder ster)", dict(K['options'])[K['correct']] + '. ' + K['fix']])
        elif M.get('recall'):
            rows.append([str(z), 'Weet je nog? (zonder ster)', ('Klopt. ' if M['recall']['ok'] else 'Klopt niet. ') + M['recall']['fix']])
        for k, S in enumerate(M['steps'] + ([M['free']] if M.get('free') else []) + [M['turbo']]):
            t, kind = S['title'] + (' (zonder ster)' if S.get('free') else ''), S['kind']
            if kind in ('veeg', 'kies'):
                bs = [S['left'], S['right']] if kind == 'veeg' else S['buckets']
                x = ' '.join(f"{b[1]}: " + ', '.join(c['who'] + (f" ({c['main']})" if len({y['who'] for y in S['cards']}) < len(S['cards']) else '') for c in S['cards'] if c['good'] == b[0]) + '.' for b in bs)
            elif kind == 'lijn':
                x = ' '.join(f"{b[1]}: " + '; '.join(r[1] for r in S['rows'] if S['correct'][r[0]] == b[0]) + '.' for b in S['buckets'])
            elif kind == 'tik':
                x = ('Tekens: ' if S.get('free') else 'Fout: ') + ' '.join(f"{j}. {S['why'][l[0]]}" for j, l in enumerate(S['lines'], 1) if l[0] in S['correct'])
            elif kind == 'chat':
                x = dict(S['options'])[S['correct']]
            else:
                x = f"{S['answer']} {S['unit']}. {S['why']}"
            rows.append([str(z), t, x])
            if k == M['clueAfter']:
                rows.append([str(z), '**Briefje**', f"**{R['digit']}** ({M['clue']})"])
        for i in M.get('spoed', []):
            rows.append([str(z), f"Spoedzaak: {spoed[i]['who']} (na de Turbo)", dict(spoed[i]['options'])[spoed[i]['correct']] + '. ' + spoed[i]['why']])
    dig = {R['id']: str(R['digit']) for R in L['rooms']}
    rows.append(['', '**Code archiefkast**', '**' + ''.join(dig[i] for i in L['kast']['order']) + '** (de volgorde van de jaarplanner)'])
    N = ['', 'een', 'twee', 'drie', 'vier']; st = lambda A: ' '.join(f"{i}: {a}" for i, (_, a, _y) in enumerate(A, 1))
    rows.append(['', f"Nabespreking: {N[len(C['debrief'])]} stellingen", st(C['debrief'])])
    if C.get('debriefReserve'):
        rows.append(['', 'Reserve: tijd over? ' + ' '.join(f'{i}. {q}' for i, (q, _, _y) in enumerate(C['debriefReserve'], 1)), st(C['debriefReserve'])])
    return rows


def maak(ref):
    L, waar = basis(ref)
    C = json.load(open(os.path.join(HERE, 'lesdata', 'cycli.json'), encoding='utf-8'))
    L = patch(L, C.get('tekstPatch', {}).get('lijst', []))
    for k, v in C['set'].items():
        L[k] = v
    T, TS = dict(L['teacher'], plan=C['teacherPlan']), C.get('teacherSet', {})
    T.update({k: v for k, v in TS.items() if not k.startswith('_')})
    T['answers'] = dict(T['answers'], rows=antwoorden(L, C['cycli']))
    L['teacher'] = T
    L['boss'] = dict(L['boss'], **{k: v for k, v in C.get('bossSet', {}).items() if not k.startswith('_')})
    L['cycli'] = dict(C['cycli'], _basis=f'Lesdata Route 18 v1.3 uit {waar}; dit bestand is gemaakt door tools/structuur-proef/maak_lesdata.py. Niet met de hand wijzigen: pas lesdata/cycli.json aan.')
    return L


def fouten(L, main_check):
    out = []
    if chk_sha(L) != CHECK_SHA:
        out.append(f'check wijkt af van v1.2 (sha {chk_sha(L)}, verwacht {CHECK_SHA})')
    if main_check is not None and json.dumps(L['check'], sort_keys=True) != json.dumps(main_check, sort_keys=True):
        out.append('check is niet gelijk aan route-18.json op deze branch (v1.2)')
    rooms = {R['id']: R for R in L['rooms']}
    ids = set()
    for i, M in enumerate(L['cycli']['missions']):
        if M['room'] != L['rooms'][i]['id']:
            out.append(f'missie {i + 1}: zaak {M["room"]} staat niet op plek {i + 1}')
        for S in M['steps'] + [M['turbo']] + ([M['free']] if M.get('free') else []):
            if S['id'] in ids:
                out.append(f'dubbel id {S["id"]}')
            ids.add(S['id'])
            k = S['kind']
            if k in ('veeg', 'kies'):
                vals = [S['left'][0], S['right'][0]] if k == 'veeg' else [b[0] for b in S['buckets']]
                out += [f'{S["id"]}/{c["id"]}: goed {c["good"]} is geen keuze' for c in S['cards'] if c['good'] not in vals]
            elif k == 'lijn':
                b = {x[0] for x in S['buckets']}
                if set(S['correct']) != {r[0] for r in S['rows']} or not set(S['correct'].values()) <= b or set(S['why']) != set(S['correct']):
                    out.append(f'{S["id"]}: correct, rows, buckets of why kloppen niet')
            elif k == 'tik':
                if not set(S['correct']) <= {x[0] for x in S['lines']}:
                    out.append(f'{S["id"]}: sleutel niet in de regels')
            elif k == 'chat':
                if S['correct'] not in {o[0] for o in S['options']} or set(S['why']) != {o[0] for o in S['options']} - {S['correct']}:
                    out.append(f'{S["id"]}: sleutel of waarom per fout antwoord ontbreekt')
            elif k == 'schuif':
                if not (S['min'] <= S['answer'] <= S['max']):
                    out.append(f'{S["id"]}: antwoord buiten de schuif')
        if M.get('shortStep') != M['clueAfter']:
            out.append(f'missie {i + 1}: shortStep moet de opdracht met het cijfer zijn')
        out += [f'missie {i + 1}: spoedzaak {x} bestaat niet' for x in M.get('spoed', []) if x not in {y['id'] for y in L['v13']['spoed']['items']}]
        for S in M['steps']:
            if set(S.get('shortCards', [])) - {c['id'] for c in S.get('cards', [])}:
                out.append(f'{S["id"]}: shortCards')
        if not (0 <= M['clueAfter'] < len(M['steps'])):
            out.append(f'missie {i + 1}: clueAfter')
    D = L['cycli'].get('doe')
    if D:  # Doe het nu (version 1.1): every address comes from the sources of the lesson, every route has a step
        need = {r[0] for r in D['routes'] if r[0] not in ('hbo', 'uni')} | {'hbo', 'uni', 'fix', 'weet'}
        out += [f'doe/{k}: done ontbreekt (de kaart na Gedaan)' for k, x in D['steps'].items() if not x.get('done')]
        out += [f'doe: stap {k} ontbreekt' for k in need - set(D['steps'])]
        ok = {u for v in L['v13']['doe']['links'].values() for _, u in v} | {x['url'] for x in L['sources'].values()}
        out += [f'doe/{k}: adres {x["url"]} staat niet in de bronnen van de les' for k, x in D['steps'].items() if x['url'] not in ok]
        out += [f'doe: {f} mist mbo, fix of bach' for f in ('why', 'short', 'cal', 'calOpen') if set(D[f]) != {'mbo', 'fix', 'bach'}]
        if re.search(r'https?://|www\.', json.dumps({k: v for k, v in D.items() if not k.startswith('_') and k != 'steps'}) + ''.join(x['do'] + x['card'] for x in D['steps'].values())):
            out.append('doe: een adres in de tekst (gebruik url)')
    B = L['cycli'].get('eindbaas')
    if B:  # the two orders of the boss hold the same pupils, and the two-rule question exists
        out += [f'eindbaas/{k}: andere soorten dan boss.order' for k in ('std', 'kort') if sorted(B[k]) != sorted(L['boss']['order'])]
        out += [] if any(x['id'] == B['regel2'] and x['type'] == 'tf' for x in L['boss']['items']) else ['eindbaas/regel2: vraag bestaat niet of is geen waar of niet waar']
    G = L['cycli']['groei']  # the learning gain on the end screen: one subject per scored question, the same order in form A and B
    for f in ('A', 'B'):
        n = len([q for q in L['check'][f] if not q.get('control')])
        if len(G['weet']) != n or [bool(q.get('control')) for q in L['check'][f]] != [False] * n + [True]:
            out.append(f'groei: weet past niet bij de vragen van vorm {f}')
    X = L['cycli'].get('extra')
    if X:  # the pupils that the page makes itself (motor/v12.js)
        out += [f'extra: datum {g[2]} van {g[0]} is geen antwoord' for g in X['gen']['goals'] if g[2] not in {a[0] for a in X['gen']['answers']}]
    U = L['cycli'].get('fout')
    if U:  # K8: every wrong answer has its own explanation
        hit = lambda q, i, v: (U.get(q, {}).get(i) or {}).get(v) or (U.get(q, {}).get(i) or {}).get('*')
        for M in L['cycli']['missions']:
            for S in M['steps'] + [M['turbo']] + ([M['free']] if M.get('free') else []):
                if S['kind'] in ('veeg', 'kies'):
                    vs = [S['left'][0], S['right'][0]] if S['kind'] == 'veeg' else [b[0] for b in S['buckets']]
                    out += [f'fout/{S["id"]}/{x["id"]}/{v}: geen uitleg' for x in S['cards'] for v in vs if v != x['good'] and not hit(S['id'], x['id'], v)]
                elif S['kind'] == 'lijn':
                    out += [f'fout/{S["id"]}/{r[0]}/{b[0]}: geen uitleg' for r in S['rows'] for b in S['buckets'] if b[0] != S['correct'][r[0]] and not hit(S['id'], r[0], b[0])]
                elif S['kind'] == 'tik':
                    out += [f'fout/{S["id"]}/{x[0]}: geen uitleg' for x in S['lines'] if x[0] not in S['correct'] and not hit(S['id'], x[0], '*')]
        for i, x in {**{r['id']: r['v13']['call'] for r in L['rooms'] if r['v13'].get('call')}}.items():
            out += [f'fout/bel/{i}/{o[0]}: geen uitleg' for o in x['options'] if o[0] != x['correct'] and not U['bel'].get(i, {}).get(o[0])]
        out += [f'fout/spoed/{x["id"]}/{o[0]}: geen uitleg' for x in L['v13']['spoed']['items'] for o in x['options'] if o[0] != x['correct'] and not U['spoed'].get(x['id'], {}).get(o[0])]
        for x in L['boss']['items']:
            if x['type'] == 'tap':
                out += [f'fout/baas/{x["id"]}/{o[0]}: geen uitleg' for o in x['options'] if o[0] not in x['correct'] and not U['baas'].get(x['id'], {}).get(o[0])]
            elif x['type'] in ('sort', 'line'):
                out += [f'fout/baas/{x["id"]}/{r[0]}/{b[0]}: geen uitleg' for r in x['rows'] for b in x['buckets'] if b[0] != x['correct'][r[0]] and not U['baas'].get(x['id'], {}).get(r[0], {}).get(b[0])]
    KT = L['cycli']['kort'].get('taken') or {}
    alle = {S['id']: (i, S) for i, M in enumerate(L['cycli']['missions']) for S in M['steps'] + [M['turbo']] + ([M['free']] if M.get('free') else [])}
    for q, K in KT.items():  # Kort (version 1.2): the same cards and options, only other words
        if q not in alle:
            out.append(f'kort/{q}: opdracht bestaat niet'); continue
        i, S = alle[q]; ids = {x['id'] for x in S.get('cards', [])} | {x[0] for x in S.get('rows', [])}
        if ids and set(K.get('kaart', {})) != ids: out.append(f'kort/{q}: kaarten {ids ^ set(K.get("kaart", {}))}')
        o = {x[0] for x in S.get('options', S.get('lines', []))}
        if o and set(K.get('knop', {})) != o: out.append(f'kort/{q}: knoppen {o ^ set(K.get("knop", {}))}')
        out += [f'kort/{q}: kijk {x}' for x in K.get('kijk', []) if isinstance(x, int) and x >= len(L['cycli']['missions'][i]['sum']['rows'])]
        out += [f'kort/{q}: {x} zonder kaart' for x in list(K.get('steunBij', {})) + list(K.get('bij', {})) if x not in ids]
    out += [f'kort: {q} heeft geen korte tekst' for q in alle if q not in KT]
    KR, KV = L['cycli']['kort'].get('ronde') or [], (L['cycli'].get('klasronde') or {}).get('vragen') or []
    out += [] if len(KR) == len(KV) else ['kort/ronde: niet evenveel berichten als de klasronde']
    out += [f'kort/ronde {i}: {len(x.split())} woorden' for i, x in enumerate(KR, 1) if len(x.split()) > 9]
    s = json.dumps(L, ensure_ascii=False)
    if re.search('[\u2013\u2014]', s):
        out.append('gedachtestreepje in de lesdata')
    return out


def main(a):
    ref = a[a.index('--basis') + 1] if '--basis' in a else BASIS_REF
    L = maak(ref)
    main_check = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18.json'), encoding='utf-8')).get('check')
    f = fouten(L, main_check)
    for x in f:
        print('FOUT:', x)
    txt = json.dumps(L, ensure_ascii=False, indent=1) + '\n'
    if '--check' in a:
        same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == txt
        print('route-18-cycli.json', 'gelijk' if same else 'NIET gelijk aan wat maak_lesdata.py maakt')
        return 1 if f or not same else 0
    if f:
        return 1
    open(OUT, 'w', encoding='utf-8').write(txt)
    print(f'geschreven: {os.path.relpath(OUT, REPO)} ({len(L["cycli"]["missions"])} missies, check sha {chk_sha(L)})')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
