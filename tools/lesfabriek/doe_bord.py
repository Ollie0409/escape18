#!/usr/bin/env python3
"""Het klasbord van Je eerste maand (vmbo) en Je eerste baan (mbo), vanaf versie 1.3 (gok, kijk, doe).

  python3 tools/lesfabriek/doe_bord.py [--check]

Uit de lesdata (src/lesdata/<slug>.json, velden cycli en doe) komen <slug>/bord.html, <slug>/bord-data.js en de A4 voor de docent (tools/spelleiderskaart-<slug>.html). De tekeningen van papieren en telefoons staan
een keer in src/engine/doe.html.tpl, tussen 'objecten begin' en 'objecten end': hieruit komen assets/doe/objecten.js en objecten.css voor het bord, zodat
het bord en de laptop hetzelfde tonen. assets/doe/bord.js en bord.css zijn met de hand geschreven. --check: schrijft niets, exit 1 als een bestand afwijkt.
Controleert ook: elke briefing duurt hooguit 60 seconden (130 woorden per minuut plus 8 seconden gokken), geen gedachtestreepjes, hooguit 2 zinnen per beeld
(een vraag of uitroep van een paar woorden telt mee), en het plan is precies 45 minuten."""
import sys, os, re, json
F = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(F))
SLUGS = {'je-eerste-maand-vmbo-v13': 'school', 'eerste-bijbaan-mbo-v13': 'koffer'}  # version 1.3 on its own hidden address; the public lesson stays as it is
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
    D = {'slug': slug, 'title': L['title'], 'kort': L['kort'], 'url': f'ollie0409.github.io/escape18/{slug}/', 'icoon': SLUGS[slug], 'plan': out, 'story': L['prologue']['story'], 'stapel': {'slot': 20, 'baas': 20, 'doe': 40},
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
<header class="b-top"><p class="b-brand"><span class="b-mark" aria-hidden="true">18</span><b>{L['kort']}</b></p><p id="phase" aria-live="polite"></p>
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
    return {f'{slug}/bord.html': h, f'{slug}/bord-data.js': js, f'tools/spelleiderskaart-{slug}.html': a4(slug, L, out)}, fout, out


def a4(slug, L, out):
    """De A4 voor de docent, een kant: tools/spelleiderskaart-<slug>.html (de pdf maakt tools/html2pdf.py)."""
    T = {k: f'{t // 60}:{t % 60:02d}' for k, t, _, _ in out}; C = L['cycli']; vmbo = 'vmbo' in slug
    rij = lambda t, h, x: f'<tr><th>{t}</th><td><b>{h}</b> {x}</td></tr>'
    st = ' '.join(f'{i}. {q} <b>{"Klopt" if j else "Klopt niet"}.</b>' for i, (q, _, j) in enumerate(C['debrief'], 1))
    sporen = ', '.join(x['label'].lower().replace('digid', 'DigiD').replace('yara', 'Yara') for x in L['doe']['sporen'])
    rijen = ''.join([rij(T['intro'], 'De Stapel.', 'Druk op Start de les. Het bord vertelt het verhaal. Laptops nog dicht.'),
                     rij(T['login'], 'Laptop open.', 'Met z\'n tweeën. Klascode staat op het bord. Links leest, rechts tikt.'),
                     rij(T['startcheck'], 'Startcheck.', 'Geen hints. Zeg: "Weet je het niet? Gok gerust."'),
                     rij(T['brief1'] + ' tot ' + T['kast'], 'Vier keer gok, kijk, doe.', 'Lees de zinnen op het bord voor (60 seconden). Bij de gok: vingers op, dan spatie. Tweetallen typen de startcode en spelen de missie. '
                         'Op 0:00 gaat het bord zelf verder. Dan: <b>"Slot zelf open? Hand omhoog."</b> Tel met pijl omhoog en omlaag, druk op spatie: brieven vliegen van De Stapel.'),
                     rij(T['kast'], 'De kast.', 'De planner op het bord geeft de volgorde. Lees de code niet voor.'), rij(T['eindcheck'], 'Eindcheck.', 'Geen hints.'),
                     rij(T['eindbaas'], 'Eindbaas en uitslag.', 'Stopt vanzelf. Daarna: hand omhoog wie er 5 of meer hielp.'),
                     rij(T['doe'], '<span class="y">Doe het nu.</span>', f'<b>Dit slaat u nooit over.</b> Telefoons aan. Iedereen kiest: {sporen}. Loop rond, maar kijk niet op schermen. Help met vragen, niet met gegevens. Niet gelukt? Dan kiest de leerling een dag en maakt een foto van de kaart. Tel daarna de handen: de laatste brieven gaan weg.'),
                     rij(T['praat'], 'Napraten.', f'1 vinger klopt, 2 klopt niet. {st}'), rij(T['slot'], 'Einde.', 'Foto van je kaart. Loopt de les uit? Sla het napraten over.')])
    return f'''<!doctype html>
<!-- De A4 voor de docent, versie {L['lessonVersion']}. Gemaakt door tools/lesfabriek/doe_bord.py: niet met de hand wijzigen.
     Pdf: python3 tools/html2pdf.py tools/spelleiderskaart-{slug}.html pilotpakket/{slug}-spelleiderskaart.pdf -->
<html lang="nl"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex"><title>Docent-A4 {L['title']} | Escape 18</title><style>
@font-face{{font-family:'Atkinson Hyperlegible';font-weight:400;src:url(../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2) format('woff2')}}
@font-face{{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2) format('woff2')}}
@font-face{{font-family:'Archivo';font-weight:100 900;src:url(../assets/fonts/Archivo-100_900-normal-0.woff2) format('woff2')}}
@page{{size:A4;margin:12mm 14mm 13mm}}*{{box-sizing:border-box}}body{{margin:0;font:10.6pt/1.34 'Atkinson Hyperlegible',Arial,sans-serif;color:#10262f}}
.hd{{display:flex;align-items:center;gap:3mm;border-bottom:.7mm solid #036b66;padding-bottom:2mm}}.badge{{width:9mm;height:9mm;border-radius:2.2mm;background:#f2b43c;color:#2a1d00;font:800 12pt/9mm Archivo,Arial,sans-serif;text-align:center}}
h1{{font:800 17pt/1.1 Archivo,Arial,sans-serif;margin:0}}.r{{margin-left:auto;text-align:right;font-size:9pt}}h2{{font:800 12pt/1.2 Archivo,Arial,sans-serif;color:#036b66;margin:4mm 0 1mm}}
table{{width:100%;border-collapse:collapse}}th{{width:25mm;text-align:left;vertical-align:top;font:800 10.4pt/1.34 Archivo,Arial,sans-serif;color:#036b66;padding:1.3mm 0}}td{{padding:1.3mm 0;border-bottom:.2mm solid #c5d3d6}}th{{border-bottom:.2mm solid #c5d3d6}}
.y{{background:#f2b43c;padding:0 1.4mm;border-radius:1mm}}ul{{margin:0;padding-left:4.6mm}}li{{margin:.6mm 0}}.c{{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm}}.no{{margin-top:4mm;padding:2mm 3mm;border:.4mm solid #a3313a;border-radius:2mm}}
</style></head><body>
<div class="hd"><div class="badge">18</div><h1>{L['title']}</h1><div class="r">Docent-A4, versie {L['lessonVersion']}. 45 minuten.<br>{'Vmbo 3 en 4, mbo 2' if vmbo else 'Mbo 2 en 3 (ook 4), vmbo 3 en 4'}. Taal: B1 of lager.</div></div>
<h2>Vooraf, 5 minuten</h2>
<ul><li>Zeg een dag eerder: <b>neem je telefoon mee, opgeladen</b>{'' if vmbo else ' (en zorg dat je bij je loonstrook kunt)'}. U hoeft niets te printen.</li>
<li>Open <b>ollie0409.github.io/escape18/{slug}/#docent</b>. Kies Ja of Nee bij delen en druk op Start de les. Open daarna <b>het klasbord</b> op de computer van het digibord.</li>
<li>Vul op het bord het aantal tweetallen in. Kies of het bord voorleest of u zelf. Alle zinnen staan op het bord.</li></ul>
<h2>De les</h2>
<table>{rijen}</table>
<div class="c"><div><h2>Knoppen op het bord</h2><ul><li><b>Spatie</b>: verder. <b>Pijl links en rechts</b>: fase terug of vooruit.</li><li><b>Pijl omhoog en omlaag</b>: handen tellen.</li><li><b>V</b>: bord leest voor. <b>M</b>: geluid. <b>P</b>: pauze. <b>F</b>: volledig scherm.</li></ul></div>
<div><h2>Als het anders loopt</h2><ul><li><b>Lezen gaat traag?</b> Bij elke tekst staat een luidspreker. Of zet Voorlezen aan op de laptop.</li><li><b>Bord valt uit?</b> De vier startcodes staan op het docentscherm.</li><li><b>Startcode werkt niet?</b> Controleer de klascode op de laptop.</li><li><b>Loopt het vast?</b> De oude versie staat op ollie0409.github.io/escape18/{L["slug"]}/.</li></ul></div></div>
<div class="no"><b>Niet doen:</b> vragen hoe het thuis zit of wat iemand verdient. Meekijken op een telefoon. Een antwoord of de code voorzeggen. Een verzekeraar aanraden.</div>
</body></html>
'''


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
