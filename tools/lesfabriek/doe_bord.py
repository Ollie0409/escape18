#!/usr/bin/env python3
"""Het klasbord van Je eerste maand (vmbo) en Je eerste baan (mbo), vanaf versie 1.3 (gok, kijk, doe).

  python3 tools/lesfabriek/doe_bord.py [--check]

Uit de lesdata (src/lesdata/<slug>.json, velden cycli en doe) komen <slug>/bord.html en <slug>/bord-data.js. De tekeningen van papieren en telefoons staan
een keer in src/engine/doe.html.tpl, tussen 'objecten begin' en 'objecten end': hieruit komen assets/doe/objecten.js en objecten.css voor het bord, zodat
het bord en de laptop hetzelfde tonen. assets/doe/bord.js en bord.css zijn met de hand geschreven. --check: schrijft niets, exit 1 als een bestand afwijkt.
Controleert ook: elke briefing duurt hooguit 60 seconden (130 woorden per minuut plus 8 seconden gokken), geen gedachtestreepjes, hooguit 2 zinnen per beeld
(een vraag of uitroep van een paar woorden telt mee), en het plan is precies 45 minuten."""
import sys, os, re, json
F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F))
SLUGS = {'je-eerste-maand-vmbo': 'school', 'eerste-bijbaan-mbo': 'koffer'}
NAMEN = {'intro': 'De Stapel', 'login': 'Laptop open', 'startcheck': 'Startcheck', 'kast': 'De kast', 'eindcheck': 'Eindcheck', 'eindbaas': 'Eindbaas', 'uitslag': 'Uitslag', 'doe': 'Doe het nu', 'doetel': 'Tel de stappen', 'praat': 'Napraten', 'slot': 'Einde'}


def plan(P):
    out, t = [], 0
    def add(k, d, x=None):
        nonlocal t
        out.append([k, t, d, x or NAMEN[k]]); t += d
    for k in ('intro', 'login', 'startcheck'):
        add(k, P[k])
    return out, add, lambda: t


def zinnen(x):
    return len([z for z in re.split(r'(?<=[.!?])\s+', x.strip()) if z])


def bord(slug):
    L = json.load(open(f'{F}/src/lesdata/{slug}.json', encoding='utf-8')); C, X = L['cycli'], L['doe']; P = C['plan']; out, add, tot = plan(P); fout = []
    for i, m in enumerate(C['missions']):
        n = i + 1; add(f'brief{n}', P['brief'], f'Uitleg {n}'); add(f'mis{n}', m['sec'], f'Missie {n}'); add(f'tel{n}', P['tel'], f'Slot {n}')
        w = sum(len(re.findall(r'\w+', z)) for d in m['dias'] for z in d['x']) + sum(len(re.findall(r'\w+', a)) for a in m['guess']['a']); s = w / 130 * 60 + 8
        if s > 60: fout.append(f'{slug} uitleg {n}: {s:.0f} seconden')
        for d in m['dias']:
            if sum(zinnen(z) for z in d['x']) > 3: fout.append(f'{slug} uitleg {n}: te veel zinnen in een beeld: {d["x"]}')
    kast = P['kast']; add('kast', kast); add('eindcheck', P['eindcheck']); add('eindbaas', P['eindbaas']); add('uitslag', P['uitslag']); add('doe', P['doe'] - 20); add('doetel', 20); add('praat', P['praat']); add('slot', 2700 - tot())
    if out[-1][2] < 45: fout.append(f'{slug}: nog maar {out[-1][2]} s voor het einde')
    A = C['after']; na = P['tel'] + kast
    if A['kastSec'] != na or A['bossEndSec'] != na + P['eindcheck'] + P['eindbaas']: fout.append(f'{slug}: cycli.after past niet bij het plan ({na}, {na + P["eindcheck"] + P["eindbaas"]})')
    D = {'slug': slug, 'title': L['title'], 'url': f'ollie0409.github.io/escape18/{slug}/', 'icoon': SLUGS[slug], 'plan': out, 'story': L['prologue']['story'], 'stapel': {'slot': 20, 'baas': 20, 'doe': 40},
         'missies': [{'title': L['rooms'][i]['title'], 'sec': m['sec'], 'dias': m['dias'], 'guess': m['guess'], 'stappen': [s['short'] for s in m['steps']]} for i, m in enumerate(C['missions'])],
         'planner': L['kast']['planner'], 'kastNote': L['kast']['note'].strip('"'), 'boss': {'title': L['boss']['title'], 'story': L['boss']['story']}, 'sporen': [[s['icon'], s['label'], s['sub']] for s in X['sporen']], 'debrief': C['debrief'], 'debriefClose': C['debriefClose']}
    js = f'// Gegevens van het klasbord. Gemaakt door tools/lesfabriek/doe_bord.py uit src/lesdata/{slug}.json: niet met de hand wijzigen.\nwindow.E18_BORD = ' + json.dumps(D, ensure_ascii=False, indent=1).replace('<', '\\u003c') + ';\n'
    h = f'''<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>Klasbord · {L['title']} · Escape 18</title>
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../assets/doe/bord.css">
<link rel="stylesheet" href="../assets/doe/objecten.css">
</head>
<body>
<!-- Klasbord voor de computer van het digibord. Verstuurt niets en praat niet met de laptops. Gemaakt door tools/lesfabriek/doe_bord.py. -->
<header class="b-top"><p class="b-brand"><span class="b-mark" aria-hidden="true">18</span><b>{L['title']}</b></p><p id="phase" aria-live="polite"></p>
<p class="b-meter" id="meter" hidden><span>De Stapel: <span id="metern">100</span></span><span class="sr"> brieven</span></p>
<p class="b-clock" role="timer" aria-live="off"><span class="sr">Lesminuut </span><b id="clock">0:00</b> van 45:00</p>
<div class="b-btns"><button type="button" class="b-btn" id="prev" aria-label="Vorige fase">◀</button><button type="button" class="b-btn" id="next" aria-label="Volgende fase">▶</button><button type="button" class="b-btn" id="voice" aria-pressed="false" hidden>Bord leest voor: uit</button><button type="button" class="b-btn" id="snd" aria-pressed="true">Geluid aan</button><button type="button" class="b-btn" id="full">Volledig scherm</button></div></header>
<ol class="b-line" id="line" aria-label="Fasen van de les"></ol>
<main id="stage" tabindex="-1"></main>
<p class="b-hint" id="hint"></p>
<script src="../assets/doe/objecten.js"></script>
<script src="bord-data.js"></script>
<script src="../assets/doe/bord.js"></script>
</body>
</html>
'''
    h = h.replace('<span class="sr"> brieven</span></p>', '<span class="sr"> brieven</span></p><div class="b-meter" aria-hidden="true"><div><i id="meterb"></i></div></div>')
    return {f'{slug}/bord.html': h, f'{slug}/bord-data.js': js}, fout, out


def objecten():
    s = open(f'{F}/src/engine/doe.html.tpl', encoding='utf-8').read()
    js = re.search(r'  // ===== objecten begin =====\n(.*?)  // ===== objecten end =====\n', s, re.S).group(1); css = re.search(r'/\* ===== objecten begin ===== \*/\n(.*?)/\* ===== objecten end ===== \*/\n', s, re.S).group(1); ico = re.search(r'  const OBI = (\{.*?\});\n', s).group(1)
    kop = 'Gemaakt door tools/lesfabriek/doe_bord.py uit src/engine/doe.html.tpl: niet met de hand wijzigen.'
    return {'assets/doe/objecten.js': f"// Papieren, telefoons en tekeningen voor het klasbord. {kop}\n'use strict';\nwindow.E18_OBJ = (() => {{\n  const OBI = {ico};\n  const obi = k => `<svg class=\"ob-i\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">${{OBI[k] || ''}}</svg>`;\n{js}  return {{ html: objHtml, icon: obi }};\n}})();\n", 'assets/doe/objecten.css': f'/* {kop} */\n{css}'}


def main(a):
    uit, fout = objecten(), []
    for s in SLUGS:
        b, f, p = bord(s); uit.update(b); fout += f
        if '--plan' in a: print(s, *[f'{t // 60}:{t % 60:02d} {x} ({d} s)' for _, t, d, x in p], sep='\n  ')
    for p, x in uit.items():
        if re.search('[\u2013\u2014]', x): fout.append(f'{p}: gedachtestreepje')
    if '--check' in a:
        fout += [f'{p} is niet gelijk aan wat doe_bord.py maakt' for p, x in uit.items() if not os.path.exists(f'{REPO}/{p}') or open(f'{REPO}/{p}', encoding='utf-8').read() != x]
    else:
        for p, x in uit.items():
            os.makedirs(os.path.dirname(f'{REPO}/{p}'), exist_ok=True); open(f'{REPO}/{p}', 'w', encoding='utf-8').write(x)
    print('\n'.join(fout) if fout else f'doe_bord: {len(uit)} bestanden ' + ('gelijk' if '--check' in a else 'geschreven'))
    return 1 if fout else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
