#!/usr/bin/env python3
"""Maakt de gegevens van het klasbord en het voorleesscript van 'Gok, kijk, doe' (Route 18 cyclusversie, concept, 20 december 2026).

  python3 maak_bord.py [--check]

Leest de lesdata (tools/lesfabriek/src/lesdata/route-18-cycli.json), de draaiboeken van de vier briefings (video/storyboard.py) en de echte
duur per blok uit de bouw van de video's ($E18_PROEF_OUT/stem/briefing-zaakN-blokken.json; zonder dat bestand: de schatting van bouw.py).
Schrijft route-18-cycli/bord-data.js (window.E18_BORD) en route-18-cycli/voorleesscript.html (het script om voor te lezen, A4).
--check: schrijft niets, exit 1 als een bestand afwijkt. Geen gedachtestreepjes; elke zin van het script staat ook in het draaiboek.
"""
import sys, os, json, re, html, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUTD = os.path.join(REPO, 'route-18-cycli')
PROEF = os.environ.get('E18_PROEF_OUT', '/home/claude/lessen-fun/structuur-proef/video')
sys.path.insert(0, os.path.join(HERE, 'video'))
import storyboard as SB
spec = importlib.util.spec_from_file_location('bouw', os.path.join(HERE, 'video', 'bouw.py')); bouw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bouw)
# Videos: only the final, voiced files are looked for by themselves (briefing-zaakN-stem.mp4, once hosted); a draft without a voice (CONCEPT in the
# picture) never has that name, so it shows only when a teacher loads it by hand on Klaarzetten (fix 20 Dec 2026, MUST 7).
GOK_SEC = 10        # the class holds up fingers: the board waits for the teacher, the plan counts 10 s
REVEAL_SEC = 10     # the lock that just opened, before the next briefing


def blokken(z):
    p = os.path.join(PROEF, 'stem', f'briefing-zaak{z}-blokken.json')
    if os.path.exists(p):
        d = json.load(open(p, encoding='utf-8')); return d['duur'], d['blokken']
    V, TL, B, *_ = bouw.plan(f'zaak{z}'); return TL['duration'], B


def main(a):
    L = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18-cycli.json'), encoding='utf-8'))
    C = L['cycli']; brief = []; t = 6 * 60; plan = [['intro', 0, 'Intro op het bord'], ['login', 120, 'Inloggen'], ['startcheck', 240, 'Startcheck']]
    for i, M in enumerate(C['missions']):
        z = i + 1; V = SB.VIDEOS[f'zaak{z}']; dur, B = blokken(z)
        g = next(k for k, b in enumerate(V['blocks']) if b.get('pause', 0) >= 5)          # the guess block (countdown pause)
        gb = B[g]; R = L['rooms'][i]
        script = [{'id': b['id'], 'say': ' '.join(s['say'] for s in b['segs']), 'mark': 'gok' if k == g else 'antwoord' if k == g + 1 else 'missie' if k == len(V['blocks']) - 1 else ''} for k, b in enumerate(V['blocks'])]
        if i:
            plan.append([f'reveal{z}', t, f'Slot {z - 1} open']); t += REVEAL_SEC
        plan.append([f'brief{z}', t, f'Briefing {z}']); t += dur + GOK_SEC
        plan.append([f'mis{z}', round(t), f'Missie {z}']); t += M['sec']
        brief.append({'n': z, 'room': R['id'], 'title': R['title'], 'icon': R['icon'], 'video': f"../assets/video/lessen/route-18-cycli/{V['name']}-stem.mp4", 'file': f"{V['name']}-stem.mp4",
                      'dur': round(dur, 2), 'pauseAt': round(gb['t1'] - 0.35, 2), 'sec': M['sec'], 'guess': M['guess'], 'watch': M.get('watch', ''), 'sum': M['sum'],
                      'turbo': M['turbo']['title'], 'steps': [s['short'] for s in M['steps']] + ([M['free']['short']] if M.get('free') else []), 'script': script})
    plan += [['kast', round(t), 'Slot 4 open, de archiefkast'], ['eindcheck', 30 * 60, 'Eindcheck'], ['eindbaas', 32 * 60, 'Eindbaas'], ['eindscherm', 34 * 60, 'Eindscherm'],
             ['klasbaas', 35 * 60, C['klasbaas']['titel']], ['nabespreken', 36 * 60, 'Nabespreken'], ['strook', 41 * 60, C['doe']['step']], ['einde', 45 * 60, 'Einde']]
    kast = L['kast']
    D = {'_note': 'Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.',
         'version': L['lessonVersion'], 'title': L['title'], 'url': 'ollie0409.github.io/escape18/route-18-cycli/', 'gokSec': GOK_SEC, 'revealSec': REVEAL_SEC,
         'plan': [[k, round(s), x] for k, s, x in plan], 'brief': brief, 'goals': [g['text'] for g in L['v13']['goals']],
         'story': L['prologue']['story'], 'planner': kast['planner'], 'kastNote': kast['note'], 'kastIntro': kast['intro'], 'boss': {'title': L['boss']['title'], 'story': L['boss']['story']},
         'debrief': C['debrief'], 'debriefClose': C['debriefClose'], 'after': {k: v for k, v in C['after'].items() if not k.startswith('_')}, 'codeSlot': 15, 'klasbaas': {k: v for k, v in C['klasbaas'].items() if k not in ('_note', 'leerling')}, 'slip': L['slip']['title'], 'rooms': [R['title'] for R in L['rooms']]}
    js = '// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. ' + D['_note'] + '\nwindow.E18_BORD = ' + json.dumps(D, ensure_ascii=False, indent=1).replace('<', '\\u003c') + ';\n'
    page = voorlees(D)
    bad = [x for x in (js, page) if re.search('[\u2013\u2014]', x)]
    if bad:
        print('FOUT: gedachtestreepje'); return 1
    out = {os.path.join(OUTD, 'bord-data.js'): js, os.path.join(OUTD, 'voorleesscript.html'): page}
    if '--check' in a:
        diff = [p for p, s in out.items() if not os.path.exists(p) or open(p, encoding='utf-8').read() != s]
        print('gelijk' if not diff else 'NIET gelijk: ' + ', '.join(os.path.relpath(p, REPO) for p in diff)); return 1 if diff else 0
    os.makedirs(OUTD, exist_ok=True)
    for p, s in out.items():
        open(p, 'w', encoding='utf-8').write(s)
    print('geschreven: route-18-cycli/bord-data.js, route-18-cycli/voorleesscript.html; plan:', ', '.join(f'{x} {s // 60}:{s % 60:02d}' for k, s, x in D['plan']))
    return 0


def voorlees(D):
    e = html.escape
    mark = {'gok': '<p class="k">Druk op spatie: het bord telt af. De klas steekt 1 of 2 vingers op.</p>', 'antwoord': '<p class="k">Druk op spatie: het bord toont het antwoord.</p>',
            'missie': '<p class="k">Druk op spatie: de missieklok start. Zeg: open zaak {n}.</p>'}
    parts = []
    for B in D['brief']:
        rows = ''.join(f"<li>{mark[s['mark']].replace('{n}', str(B['n'])) if s['mark'] else ''}<p>{e(s['say'])}</p></li>" for s in B['script'])
        parts.append(f"<section><h2>Briefing {B['n']} · {e(B['title'])} <small>voorlezen: ongeveer {int(B['dur'] // 60)}:{int(B['dur'] % 60):02d} minuut</small></h2><ol>{rows}</ol></section>")
    return ('<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; font-src \'self\'; base-uri \'none\'; form-action \'none\'">'
            '<title>Voorleesscript · Route 18 · Gok, kijk, doe</title><link rel="stylesheet" href="bord.css"></head><body class="script">'
            '<header><p class="k">Route 18 · gok, kijk, doe</p><h1>Voorleesscript van de vier briefings</h1>'
            '<p>Het klasbord staat standaard op <b>Voorlezen</b>: u leest dit script voor, het bord toont de titel, de gok met aftellen, het antwoord, de kaart Dit neem je mee en de missie met de startcode. De les werkt helemaal zonder video. '
            'Lees rustig voor, ongeveer 2 minuten per briefing. Druk op spatie waar dat staat.</p></header>' + ''.join(parts) +
            '<footer><p>Bronnen per zin: tools/structuur-proef/zaak1-script.md en zaak2-4-script.md.</p></footer></body></html>\n')


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
