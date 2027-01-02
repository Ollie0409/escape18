#!/usr/bin/env python3
"""Maakt de gegevens van het klasbord en het voorleesscript van 'Gok, kijk, doe' (Route 18 cyclusversie, concept, 20 december 2026).

  python3 maak_bord.py [--check]

Leest de lesdata (tools/lesfabriek/src/lesdata/route-18-cycli.json), de draaiboeken van de vier briefings (video/storyboard.py) en de echte
duur per blok uit de bouw van de video's ($E18_PROEF_OUT/stem/briefing-zaakN-blokken.json; zonder dat bestand: de schatting van bouw.py).
Schrijft route-18-cycli/bord-data.js (window.E18_BORD) en route-18-cycli/voorleesscript.html (het script om voor te lezen, A4), en sinds versie 1.1:
- bord-motor.js: de QR-code, de Papierberg en de tekeningen van de klasintro, letterlijk uit de motor van v1.3 (basis/), zodat er één bron is;
- briefing.html, briefing.css, briefing.js en briefing-data.js: het podium van de video's (video/stage.*) als bewegend beeld op het bord. De docent leest
  een zin voor, het beeld speelt mee, spatie is de volgende zin. Tijdlijnen uit bouw.py, zonder label CONCEPT, zonder externe bestanden.
--check: schrijft niets, exit 1 als een bestand afwijkt. Geen gedachtestreepjes; elke zin van het script staat ook in het draaiboek.
"""
import sys, os, json, re, html, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUTD = os.path.join(REPO, 'route-18-cycli')
PROEF = os.environ.get('E18_PROEF_OUT', '/home/claude/lessen-fun/structuur-proef/video')
sys.path.insert(0, os.path.join(HERE, 'video'))
import storyboard as SB
sys.path.insert(0, HERE)
import stem as ST  # the voice: which clips the board may play, with the start time of every line (lesdata/stem.json)
spec = importlib.util.spec_from_file_location('bouw', os.path.join(HERE, 'video', 'bouw.py')); bouw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bouw)
# Videos: only the final, voiced files are looked for by themselves (briefing-zaakN-stem.mp4, once hosted); a draft without a voice (CONCEPT in the
# picture) never has that name, so it shows only when a teacher loads it by hand on Klaarzetten (fix 20 Dec 2026, MUST 7).


def blokken(z):
    p = os.path.join(PROEF, 'stem', f'briefing-zaak{z}-blokken.json')
    if os.path.exists(p):
        d = json.load(open(p, encoding='utf-8'))
        if [b['say'] for b in d['blokken']] == [' '.join(s['say'] for s in b['segs']) for b in SB.VIDEOS[f'zaak{z}']['blocks']]:  # an old build of the video with other sentences does not count
            return d['duur'], d['blokken']
    V, TL, B, *_ = bouw.plan(f'zaak{z}'); return TL['duration'], B


def schoon(x):
    """Data for the board without the notes for the makers (keys with an underscore)."""
    return {k: schoon(v) for k, v in x.items() if not k.startswith('_')} if isinstance(x, dict) else [schoon(v) for v in x] if isinstance(x, list) else x


def main(a):
    L = json.load(open(os.path.join(REPO, 'tools/lesfabriek/src/lesdata/route-18-cycli.json'), encoding='utf-8'))
    C = L['cycli']; MP = C['plan']; brief = []; t = MP['brief1']; plan = [['intro', MP['intro'], 'Kai is net 18'], ['login', MP['login'], 'Inloggen'], ['startcheck', MP['startcheck'], 'Startcheck']]
    for i, M in enumerate(C['missions']):
        z = i + 1; V = SB.VIDEOS[f'zaak{z}']; dur, B = blokken(z)
        g = next(k for k, b in enumerate(V['blocks']) if b.get('pause', 0) >= 5)          # the guess block (countdown pause)
        gb = B[g]; R = L['rooms'][i]
        script = [{'id': b['id'], 'say': ' '.join(s['say'] for s in b['segs']), 'mark': 'gok' if k == g else 'antwoord' if k == g + 1 else 'missie' if k == len(V['blocks']) - 1 else ''} for k, b in enumerate(V['blocks'])]
        if i:
            plan.append([f'reveal{z}', t, f'Slot {z - 1} open' + (', nepmail' if z == 3 else '')]); t += MP['slotSec'] + (MP['mailSec'] if z == 3 else 0)
        plan.append([f'brief{z}', t, f'Briefing {z}']); nodig = C['prijs']['bodSec'] + C['prijs']['uitSec'] + dur + MP['gokSec']; t += MP['briefSec'][i]
        if nodig > MP['briefSec'][i]:
            print(f"FOUT: briefing {z} duurt {nodig:.0f} seconden, plan.briefSec geeft {MP['briefSec'][i]}"); return 1
        plan.append([f'mis{z}', round(t), f'Missie {z}']); t += M['sec']
        brief.append({'n': z, 'room': R['id'], 'title': C['prijs']['zaken'][i]['titel'], 'icon': R['icon'], 'video': f"../assets/video/lessen/route-18-cycli/{V['name']}-stem.mp4", 'file': f"{V['name']}-stem.mp4",
                      'dur': round(dur, 2), 'pauseAt': round(gb['t1'] - 0.35, 2), 'sec': M['sec'], 'guess': {k: M['guess'][k] for k in ('q', 'a', 'right')}, 'watch': M.get('watch', ''), 'sum': M['sum'],
                      'turbo': M['turbo']['title'], 'steps': [s['short'] for s in M['steps']] + ([M['free']['short']] if M.get('free') else []), 'script': script, 'zinnen': [{k: v for k, v in x.items() if k in ('say', 'mark')} for x in stappen(z)[2]]})
    mm4 = round(t); ec = mm4 + C['after']['kastSec']; be = mm4 + C['after']['bossEndSec']
    plan += [['kast', mm4, 'Slot 4 open, de archiefkast'], ['eindcheck', ec, 'Eindcheck'], ['eindbaas', ec + 120, 'Eindbaas'], ['klasronde', MP['klasronde'], 'Klasronde'],
             ['eindscherm', MP['eindscherm'], 'Eindscherm'], ['nabespreken', MP['nabespreken'], 'Nabespreken'], ['strook', MP['strook'], 'Van Kai naar jou'], ['laatzien', MP['laatzien'], 'Laat zien'], ['einde', MP['einde'], 'Einde']]
    late = [x for (_, a, x), (_, b, _y) in zip(plan, plan[1:]) if a >= b]
    if late or MP['eindscherm'] + C['after']['stepSec'] > MP['nabespreken']:
        print('FOUT: het minuutplan sluit niet:', late); return 1
    if abs(be - (MP['klasronde'] - MP['baasVoor'])) > 1:  # the laptops leave the boss just before the class round; they read after.bossEndSec
        print(f"FOUT: after.bossEndSec moet {MP['klasronde'] - MP['baasVoor'] - mm4} zijn (missie 4 eindigt op {mm4 // 60}:{mm4 % 60:02d}), het is {C['after']['bossEndSec']}"); return 1
    if not MP['baasVoor'] < MP['baasSlot'] < 30:
        print('FOUT: plan.baasSlot (het einde van de eindbaas) moet voor plan.baasVoor liggen'); return 1
    kast = L['kast']; klank, weg = ST.geldig()
    for x in weg:
        print('LET OP, geluid gaat niet mee:', x)
    D = {'_note': 'Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.',
         'version': L['lessonVersion'], 'title': L['title'], 'url': 'ollie0409.github.io/escape18/route-18-cycli/', 'gokSec': MP['gokSec'], 'revealSec': MP['slotSec'],
         'plan': [[k, round(s), x] for k, s, x in plan], 'brief': brief, 'goals': [g['text'] for g in L['v13']['goals']],
         'story': L['prologue']['story'], 'planner': kast['planner'], 'kastNote': kast['note'], 'kastIntro': kast['intro'], 'boss': {'title': L['boss']['title'], 'story': L['boss']['story']},
         'debrief': C['debrief'], 'debriefReserve': C['debriefReserve'], 'after': {k: v for k, v in C['after'].items() if not k.startswith('_')}, 'codeSlot': 15, 'laat': {k: v for k, v in C['laat'].items() if not k.startswith('_')}, 'berg': dict({k: v for k, v in C['berg'].items() if k != '_note'}, name=L['v13']['berg']['name']), 'pauze': C['pauze'], 'mail': {k: v for k, v in C['missions'][1]['free'].items() if k in ('head', 'stamp', 'lines', 'correct', 'why', 'after')}, 'sprintSec': L['boss']['doubleSec'], 'slip': L['slip']['title'], 'stem': {'bodSec': MP['bodSec'], 'gokSec': round(max(b.get('pause', 0) for V in SB.VIDEOS.values() for b in V['blocks']) + MP['gokSec'], 1), 'clips': klank}, 'kai': schoon(C['kai']), 'prijs': schoon(C['prijs']), 'klasronde': schoon(C['klasronde']), 'bordbaas': dict(schoon(C['bordbaas']), slot=MP['baasSlot'], voor=MP['baasVoor']), 'vankai': schoon(C['vankai']), 'laatzien': schoon(C['laatzien']), 'rooms': [R['title'] for R in L['rooms']]}
    js = '// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. ' + D['_note'] + '\nwindow.E18_BORD = ' + json.dumps(D, ensure_ascii=False, indent=1).replace('<', '\\u003c') + ';\n'
    page = voorlees(D)
    bad = [x for x in (js, page) if re.search('[\u2013\u2014]', x)]
    if bad:
        print('FOUT: gedachtestreepje'); return 1
    out = {os.path.join(OUTD, 'bord-data.js'): js, os.path.join(OUTD, 'voorleesscript.html'): page, os.path.join(OUTD, 'bord-motor.js'): motor()}
    out.update({os.path.join(OUTD, k): v for k, v in podium(C).items()})
    if '--check' in a:
        diff = [p for p, s in out.items() if not os.path.exists(p) or open(p, encoding='utf-8').read() != s]
        print('gelijk' if not diff else 'NIET gelijk: ' + ', '.join(os.path.relpath(p, REPO) for p in diff)); return 1 if diff else 0
    os.makedirs(OUTD, exist_ok=True)
    for p, s in out.items():
        open(p, 'w', encoding='utf-8').write(s)
    print('geschreven: route-18-cycli/' + ', '.join(sorted(os.path.basename(p) for p in out)) + '; plan:', ', '.join(f'{x} {s // 60}:{s % 60:02d}' for k, s, x in D['plan']))
    return 0


def motor():
    """Parts of the v1.3 engine for the board page, copied as they are from the basis: one source for the QR code, the Papierberg and the drawings."""
    T = open(os.path.join(HERE, 'basis', 'route-18-v13.html.tpl'), encoding='utf-8').read()
    def cut(a, b):
        if T.count(a) != 1:
            raise SystemExit(f'bord-motor: anker {T.count(a)}x: {a[:60]}')
        i = T.index(a); return T[i:T.index(b, i)]
    qr = cut('/* QR code: byte mode', '/* Plan slip'); mon = cut('  function v13Monster(k) {', '  const v13Bar = '); art = cut('  const v13Art = k => {', '\n') + '\n'
    return ('// Gemaakt door tools/structuur-proef/maak_bord.py uit de motor van Route 18 v1.3 (tools/structuur-proef/basis). Niet met de hand wijzigen.\n' + qr
            + "(() => {\n  const esc = s => String(s == null ? '' : s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c])), X13 = { berg: { name: 'De Papierberg' } };\n"
            + mon + art + '  window.E18_MOTOR = { monster: v13Monster, art: v13Art, qr: window.E18QR };\n})();\n')


def stappen(z):
    """The steps of briefing z on the board: every sentence, and Vingers op after the guess. The same list for the text (bord-data.js), the picture (briefing-data.js) and the voice (stem.py)."""
    _, TL, B, sfx, *_x = bouw.plan(f'zaak{z}'); steps = []; blocks = SB.VIDEOS[f'zaak{z}']['blocks']
    g = next(k for k, b in enumerate(blocks) if b.get('pause', 0) >= 5)
    for k, (b, o) in enumerate(zip(blocks, B)):
        for i, x in enumerate(o['segs']):
            last = i == len(o['segs']) - 1; t1 = x['t1'] - (b['pause'] + .1 if k == g and last else 0)
            steps.append({'t0': x['t0'], 't1': round(t1, 3), 'say': x['say'], **({'mark': 'antwoord' if i == 0 else 'waarom'} if k == g + 1 else {'mark': 'missie'} if k == len(blocks) - 1 and last else {})})
            if k == g and last:
                steps.append({'t0': round(t1, 3), 't1': x['t1'], 'say': 'Tik jullie gok. Dan vingers op: 1 of 2!', 'mark': 'gok'})
    return TL, sfx, steps


def podium(C):
    """The stage of the videos as a page on the board: stage.html, stage.js and stage-proef.js, with the timelines of the four briefings per sentence."""
    V = os.path.join(HERE, 'video'); rd = lambda f: open(os.path.join(V, f), encoding='utf-8').read()
    h = rd('stage.html'); css = h[h.index('<style>') + 7:h.index('</style>')].replace('url(../../../assets/', 'url(../assets/')
    body = h[h.index('<body>') + 6:h.index('<script')].replace('<div id="draft">CONCEPT · ZONDER STEM</div>', '')
    if 'CONCEPT' in body:
        raise SystemExit('podium: het label CONCEPT staat er nog in')
    css = re.sub(r'#draft\{[^}]*\}', '', css) + '\n/* the board: no logo (the board has its own top) and only the part above the captions of the video, so everything is larger */\n#brand{display:none}\n'
    data = {}
    for z in range(1, 5):
        TL, sfx, steps = stappen(z)
        data[z] = {'tl': {k: v for k, v in TL.items() if k not in ('captions', 'fps', 'video')}, 'steps': steps, 'sfx': [[t, n] for t, n, _b in sfx]}
    note = 'Gemaakt door tools/structuur-proef/maak_bord.py uit tools/structuur-proef/video/. Niet met de hand wijzigen.'
    page = ('<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=1920"><meta name="robots" content="noindex, nofollow">'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\'; font-src \'self\'; img-src \'self\' data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">'
            f'<title>Briefing · Route 18 · Gok, kijk, doe</title><link rel="stylesheet" href="briefing.css"></head>\n<!-- {note} -->\n<body>{body}<script src="briefing-data.js"></script><script src="briefing.js"></script></body></html>\n')
    play = '''
// ----- the board plays the stage per sentence (route-18-cycli/bord.js calls this in its iframe) -----
(() => {
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let run = 0, D = null; const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 900), b = document.body; b.style.transformOrigin = '0 0'; b.style.transform = `scale(${k})`; };
  addEventListener('resize', fit); fit();
  window.E18_PODIUM = {
    load(z) { D = window.E18_BRIEFING[z]; window.loadTimeline(Object.assign({ nocaps: true, captions: [] }, D.tl), '', ''); return D.steps.length; },
    steps: z => window.E18_BRIEFING[z].steps,
    async play(i, sound) { // sentence i: from its first frame to just before the next one, then the picture waits for the teacher
      const me = ++run, s = D.steps[i], end = Math.max(s.t0, s.t1 - .04); if (!s) return; if (RM()) { await window.seek(end); return; }
      const t0 = performance.now(); let last = s.t0 - .001;
      const step = async () => { if (me !== run) return; const t = Math.min(end, s.t0 + (performance.now() - t0) / 1000); await window.seek(t); if (sound) D.sfx.forEach(([at, n]) => { if (at > last && at <= t) sound(n); }); last = t; if (t < end) requestAnimationFrame(step); }; step();
    },
    async still(i) { run++; await window.seek(Math.max(0, D.steps[i].t1 - .04)); }
  };
  window.ready().then(() => { document.documentElement.dataset.klaar = '1'; });
})();
'''
    js = f'// {note}\n' + rd('stage.js') + '\n' + rd('stage-proef.js') + play
    dat = f'// {note}\nwindow.E18_BRIEFING = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + ';\n'
    for x in (page, js, dat, css):
        if re.search('[\u2013\u2014]', x):
            raise SystemExit('podium: gedachtestreepje')
    return {'briefing.html': page, 'briefing.css': css.strip() + '\n', 'briefing.js': js, 'briefing-data.js': dat}


# What is on the board at a sentence, by the kind of shot (storyboard.py).
BEELD = {'title': 'De titel van de zaak', 'inbox': 'De volle inbox', 'doors': 'Drie deuren: mbo, hbo, universiteit', 'keys': "Diploma's openen deuren", 'guess': 'De gokvraag',
         'route': 'De omweg van Noor, stap voor stap', 'words': 'Grote woorden in beeld', 'summary': 'Het bord "Dit neem je mee"', 'tiles': 'De opdracht van de missie',
         'clock': 'De klok van de missie', 'cards': 'Kaarten', 'stappen': 'De stappen onder elkaar', 'jaar': 'Het studiejaar op een lijn'}


def zinnen(t):
    return re.split(r'(?<=[.!?]) +', t.strip())


def tijd(D, n):
    s = next(s for k, s, x in D['plan'] if k == f'brief{n}')
    return f'{s // 60}:{s % 60:02d}'


def voorlees(D):
    """One sentence per line, grouped per press of the space bar (the same steps as on the board), with the scene and the stage directions."""
    e = html.escape
    cue = lambda x, c='k': f'<p class="{c}">{e(x)}</p>'
    lines = lambda say: ''.join(f'<p>{e(z)}</p>' for z in zinnen(say))
    parts = []
    for B in D['brief']:
        V = SB.VIDEOS[f"zaak{B['n']}"]; blocks = V['blocks']; g = next(k for k, b in enumerate(blocks) if b.get('pause', 0) >= 5); scenes = []; seen = None
        for k, b in enumerate(blocks):
            items = []
            for i, x in enumerate(b['segs']):
                shot = x['shots'][0]['type'] if x['shots'] else None
                if shot:
                    seen = BEELD[shot]
                items.append((seen, lines(x['say'])))
            if k == g:
                items.append((seen, '<p>Tik jullie gok. Dan vingers op: 1 of 2!</p>' + cue('Wacht tot de vingers omhoog staan. Dan spatie: het antwoord.')))
            if k == len(blocks) - 1:
                items[-1] = (items[-1][0], items[-1][1] + cue(f"Daarna spatie: de missie start. Wijs op de startcode. Loop rond."))
            for name, body in items:
                if scenes and scenes[-1][0] == name:
                    scenes[-1][1].append(body)
                else:
                    scenes.append((name, [body]))
        rows = ''.join(f'<div class="sc"><h3>Beeld: {e(name)}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in it) + '</ul></div>' for name, it in scenes)
        Z = D['prijs']['zaken'][B['n'] - 1]
        rows = ('<div class="sc"><h3>Beeld: Het prijskaartje</h3><ul><li>' + lines(Z['vraag']) + cue('De klas roept een bod. Dan spatie: het kaartje.') + '</li><li>' + f"<p><b>{e(Z['kaartje'])}</b></p>" + lines(Z['uit']) + '</li></ul></div>') + rows
        parts.append(f"<section><h2>Briefing {B['n']} · {e(B['title'])} <small>bord {tijd(D, B['n'])}</small></h2>{rows}</section>")
    return ('<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; font-src \'self\'; base-uri \'none\'; form-action \'none\'">'
            '<title>Voorleesscript · Gok, kijk, doe · Route 18</title><link rel="stylesheet" href="bord.css"></head><body class="script">'
            '<header><p class="k">Route 18 · gok, kijk, doe</p><h1>Voorleesscript van de vier briefings</h1>'
            '<p>Elke zin staat ook op het bord. Printen hoeft dus niet. Print dit wel als reserve voor als het bord uitvalt.</p>'
            '<p><b>Zo leest u voor:</b> elk blokje met een streep is één druk op de spatiebalk. Lees het blokje, druk dan op spatie. Zin terug: pijl omhoog. '
            'Geel is een aanwijzing voor u: niet voorlezen.</p></header>' + ''.join(parts) + '</body></html>\n')


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
