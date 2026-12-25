#!/usr/bin/env python3
"""Bouwt verzekerd-cycli/ ("Gok, kijk, doe", les 2) uit lesdata.json en de gedeelde onderdelen van route-18-cycli.

  python3 tools/verzekerd-cycli/maak.py [--check]

Schrijft: data.js, basis.css (fonts en kleuren, vormen Veeg en Schuif), vorm.js (het blok VORM uit de motor van route-18-cycli, ongewijzigd),
bord-basis.css (kopie van route-18-cycli/bord.css), qr.js (kopie van platform/docent/qr.js), voorleesscript.html en docent-a4.html.
Met de hand gemaakt: index.html, doen.html, bord.html, gedeeld.js, les.js, doen.js, bord.js, les.css, bord.css, docent.css.
Leest de motor en route-18-cycli alleen; daar wordt niets geschreven. Controleert de lesdata (zie fouten). --check schrijft niets.
"""
import sys; sys.dont_write_bytecode = True
import os, re, json, html, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..')); OUT = os.path.join(REPO, 'verzekerd-cycli')
rd = lambda p: open(os.path.join(REPO, p), encoding='utf-8').read()
e = html.escape
mm = lambda s: f'{s // 60}:{s % 60:02d}'
KOP = 'gemaakt door tools/verzekerd-cycli/maak.py. Niet met de hand wijzigen.'


def zinnen(say):
    """De tekst per zin, met hoeveel tegels of rijen er dan in beeld staan ({1}, {2} of {3} voor een zin)."""
    out, n = [], 0
    for z in re.split(r'(?<=[.?!]) +', say):
        m = re.match(r'\{(\d)\}', z); n = int(m.group(1)) if m else n; out.append([re.sub(r'^\{\d\}', '', z), n])
    return out


def stappen(L):
    for i, R in enumerate(L['rounds']):
        for S in R['mis']['steps'] + [R['mis']['turbo'], R['mis']['spoed']]:
            yield i, S


def leerlingtekst(L):
    out = []
    def loop(x, k=''):
        if isinstance(x, dict):
            for a, b in x.items():
                if not a.startswith('_'):
                    loop(b, a)
        elif isinstance(x, list):
            for b in x:
                loop(b, k)
        elif isinstance(x, str) and k not in ('versie',) and k not in ('id', 'kind', 'good', 'correct', 'url'):
            out.append(re.sub(r'\{\d\}', '', x))
    loop({k: v for k, v in L.items() if k != 'sources'})
    return out


def fouten(L):
    F, ids = [], set()
    for i, S in stappen(L):
        k = S['kind']; n = S['id']
        if n in ids: F.append(f'dubbel id {n}')
        ids.add(n)
        if k in ('veeg', 'kies'):
            v = [S['left'][0], S['right'][0]] if k == 'veeg' else [b[0] for b in S['buckets']]
            F += [f'{n}/{c["id"]}: {c["good"]} is geen keuze' for c in S['cards'] if c['good'] not in v]
        if k == 'tik':
            le = {a: len(b) for a, b in S['lines']}
            if not set(S['correct']) <= set(le) or not set(S['why']) >= set(S['correct']): F.append(f'{n}: sleutel')
        if k in ('chat', 'keuze'):
            le = {a: len(b) for a, b in S['options']}; g = le[S['correct']]
            # datums en losse getallen mogen kort of lang zijn; zinnen niet
            if max(le.values()) > 15 and (g > max(v for a, v in le.items() if a != S['correct']) or g < min(v for a, v in le.items() if a != S['correct'])):
                F.append(f'{n}: het goede antwoord is het langste of het kortste')
        if k == 'schuif' and (not S['min'] <= S['answer'] <= S['max'] or (S['answer'] - S['min']) % S['step'] or S['start'] == S['answer']): F.append(f'{n}: schuif')
    plek = [tuple(j for j, x in enumerate(S['lines']) if x[0] in S['correct']) for i, S in stappen(L) if S['kind'] == 'tik']
    if len(set(plek)) < len(plek): F.append(f'de goede regels staan te vaak op dezelfde plek: {plek}')
    rec = [S['recall'] for i, S in stappen(L) if S.get('recall')]
    if len(rec) != 2 or any(S['recall'] >= i for i, S in stappen(L) if S.get('recall')): F.append('er moeten twee terugblikvragen zijn, over een uitleg van minstens twee rondes eerder')
    for R in L['rounds']:
        w = sum(len(s['say'].split()) for s in R['slides']) / 2.4 + .2 * sum(len(zinnen(s['say'])) for s in R['slides'])  # plus de spatie per zin
        if not 60 <= w <= 75: F.append(f'{R["short"]}: uitleg duurt {w:.0f} s bij 2,4 woorden per seconde (60 tot 75)')
        for s in R['slides'][1:]:
            if max(n for z, n in zinnen(s['say'])) != 3: F.append(f'{R["short"]}: niet elke tegel komt in beeld')
    if sum(s for k, s, x in L['plan']) > 45 * 60: F.append('plan is langer dan 45 minuten')
    for it in L['boss']['items']:
        c, t = it['c'], it.get('t', 'keuze')
        if t == 'keuze': ok = 0 <= c < len(it['o'])
        elif t == 'getal': ok = it['min'] <= c <= it['max'] and (c - it['min']) % it['step'] == 0 and it['start'] != c
        elif t == 'tik': ok = 0 < len(c) < len(it['o'])
        else: ok = sorted(c) == list(range(len(it['o']))) and c != sorted(c)
        if not ok: F.append('baas: ' + it['q'])
    alles = json.dumps(L, ensure_ascii=False)
    if re.search('[\u2013\u2014]', alles): F.append('gedachtestreepje')
    if re.search(r'\b(4379|2348|1724|5423)\b', alles): F.append('slotcode van een andere les')
    # geen les op de toets: geen woordgroep van 5 of meer woorden uit een checkvraag van verzekerd (gemeten items)
    spec = importlib.util.spec_from_file_location('co', os.path.join(REPO, 'tools/lesfabriek/checkoverlap.py')); co = importlib.util.module_from_spec(spec); spec.loader.exec_module(co)
    V = json.loads(rd('tools/lesfabriek/src/lesdata/verzekerd.json'))
    def grams(t, n=5):
        w = co.words(t); return {' '.join(w[i:i + n]) for i in range(len(w) - n + 1)}
    parts = [(q['id'], grams(t)) for f in ('A', 'B') for q in V['check'][f] for t in [q['prompt']] + [o[1] for o in q['options']]]
    for t in leerlingtekst(L):
        g = grams(t)
        for cid, p in parts:
            if g & p: F.append(f'overlap met checkvraag {cid}: {sorted(g & p)[:2]}')
    return F


def basis_css():
    t = rd('tools/lesfabriek/src/engine/route-18-cycli.html.tpl'); css = re.search(r'<style>(.*?)</style>', t, re.S).group(1)
    a = css.index(':root{'); b = css.index('\n.pill{'); fonts = '\n'.join(x for x in rd('route-18-cycli/bord.css').splitlines() if x.startswith('@font-face'))
    v = css[css.index('.vf{display:grid'):]; vorm = [x for x in v.splitlines() if re.match(r'\.v[fs]-|\.vf\{|\.vs\{', x) or ('prefers-reduced-motion' in x and '.vf-ghost' in x)]
    return f'/* {KOP} Bron: tools/lesfabriek/src/engine/route-18-cycli.html.tpl en route-18-cycli/bord.css */\n{fonts}\n{css[a:b]}\n' + '\n'.join(vorm) + '\n'


def vorm_js():
    t = rd('tools/lesfabriek/src/engine/route-18-cycli.html.tpl'); a = t.index('  const VORM = (() => {'); b = t.index('\n  })();', a) + len('\n  })();')
    return f'// {KOP} Bron: het blok VORM uit tools/lesfabriek/src/engine/route-18-cycli.html.tpl, ongewijzigd.\n\'use strict\';\n{t[a:b]}\nwindow.VORM = VORM;\n'


def vast(s):  # geen regeleinde tussen € en getal, of tussen dag en maand
    s = re.sub(r'€ (?=\d)', '€\u00a0', s)
    return re.sub(r'(\d) (januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december|maanden|maand|weken|jaar)\b', '\\1\u00a0\\2', s)


def data_js(L):
    def schoon(x):
        if isinstance(x, str): return vast(x)
        if isinstance(x, dict): return {k: schoon(v) for k, v in x.items() if not k.startswith('_')}
        return [schoon(v) for v in x] if isinstance(x, list) else x
    D = schoon(L); t = 0; P = []
    for k, s, x in L['plan']: P.append([k, t, x, s]); t += s
    D['plan'] = P; D['einde'] = t
    for R in D['rounds']:
        for s in R['slides']: s['zin'] = [[vast(z), n] for z, n in zinnen(s.pop('say').replace('\u00a0', ' '))]
    return f'// {KOP}\nwindow.E18_VC = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + ';\n'


KOPHTML = '''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src data:; base-uri 'none'; form-action 'none'">
<title>{t} · Verzekerd na je 18e · Gok, kijk, doe</title><link rel="icon" href="data:,"><link rel="stylesheet" href="basis.css"><link rel="stylesheet" href="docent.css"></head><body class="{c}">
'''


def script_html(L):
    b = [KOPHTML.format(t='Voorleesscript', c='script'), '<header><p class="k">Verzekerd na je 18e · gok, kijk, doe</p><h1>Voorleesscript van de vier uitleggen</h1><p>Lees rustig voor. Elke uitleg duurt ongeveer een minuut. Dezelfde zinnen staan onderaan op het bord: spatie is de volgende zin.</p></header>']
    for i, R in enumerate(L['rounds']):
        g = R['gok']; b.append(f'<section><h2>{i + 1}. {e(R["title"])}</h2><p class="gok"><b>Gok op de laptop:</b> {e(g["situ"])} {e(g["q"])} 1: {e(g["a"][0])}. 2: {e(g["a"][1])}.<br>Zeg: <i>kies samen, en wees eerlijk: zeker of gok?</i></p><ol>')
        b += [f'<li><small>Bord: {e(s["h"])}</small><p>{" ".join(e(z) for z, n in zinnen(s["say"]))}</p></li>' for s in R['slides']]
        b.append('</ol></section>')
    b.append(f'<footer>Feiten gelezen op {e(L["checked"])}. {e(L["fictional"])}</footer></body></html>\n')
    return '\n'.join(b)


def a4_html(L):
    at, t = {}, 0
    for k, s, x in L['plan']: at[k] = t; t += s
    row = lambda k, h, x: f'<tr><th>{mm(at[k])}</th><td><b>{h}</b> {x}</td></tr>'
    rows = ''.join([
        row('intro', 'Intro', 'Druk op <b>Start de les</b>. Loopt vanzelf, 1 minuut.'),
        row('login', 'Laptops klaar', 'Tweetallen naast elkaar, één laptop. Wie links zit, leest eerst. Geen inlog, geen klascode.'),
        row('gok1', 'Vier rondes gok, kijk, doe', f'<b>Gok</b> op de laptop: antwoord plus zeker of gok. <b>Kijk</b>: u leest de zin op het bord voor, spatie is de volgende zin. Of laat de stem van de computer het doen. <b>Doe</b>: tweetallen typen de startcode van het bord. De ronde stopt vanzelf. Rondes starten op {mm(at["gok1"])}, {mm(at["gok2"])}, {mm(at["gok3"])} en {mm(at["gok4"])}.'),
        row('baas', 'De Kleine Letter', 'Vertel de regels, spatie. Bijna 3 minuten vragen op de laptop. Fout kost punten. De laatste 45 seconden tellen dubbel.'),
        row('tel', 'Samen slaan', 'Vier keer handen omhoog: wie deed 10 schade of meer? 20? 30? 40? U typt het aantal handen, Enter. Niemand roept een getal.'),
        row('doen', 'Doe het nu', '8 minuten. Iedereen doet één echte stap: DigiD, een plan met dag en plek, of een proefberekening met voorbeeldgetallen. Na 4 minuten wisselen. Loop rond.'),
        row('praat', 'Nabespreken', 'Vier stellingen met vingers: 1 klopt, 2 klopt niet. Vraag steeds: waarom?'),
        row('slot', 'Slot', 'Hand op: wie heeft een stap gezet of een dag gekozen? Klaar op ' + mm(t) + '.')])
    st = ''.join(f'<li>{e(s)} <b>{e(a)}</b></li>' for s, y, a in L['debrief'])
    strook = '<div class="strook"><p class="k">Mijn volgende stap</p><p>Ik ga (omcirkel): zorgverzekering checken · zorgtoeslag aanvragen · DigiD regelen · thuis de polis bekijken</p><p>Dag: ........................ Tijd: ............... Plek: ............................</p><p><small>Van jou. Niet inleveren.</small></p></div>'
    return KOPHTML.format(t='Docent-A4', c='a4') + f'''<main><header><p class="k">Verzekerd na je 18e · gok, kijk, doe · conceptversie voor na 26 februari 2027</p><h1>Docent-A4: 45 minuten, één klasbord</h1></header>
<section><h2>Klaarzetten: 5 minuten</h2><ul><li>Print het voorleesscript en, voor klassen zonder telefoon, de strookjes op pagina 2.</li>
<li>Open op het digibord <b>{e(L["url"])}bord.html</b>. Vul in hoeveel tweetallen er zijn. Test het geluid.</li><li>Laptops: <b>{e(L["url"])}</b>. Er gaat niets heen en weer tussen bord en laptops, en er wordt niets verstuurd. De stand staat alleen in het open tabblad.</li></ul></section>
<section><h2>Minuut voor minuut</h2><table><tbody>{rows}</tbody></table></section>
<section class="two"><div><h2>Als het anders loopt</h2><ul><li><b>U loopt uit:</b> het bord zegt hoeveel. Meer dan 2 minuten? Doe twee stellingen in plaats van vier. Kort <b>Doe het nu</b> niet in.</li><li><b>Tweetal loopt achter:</b> bij 0:00 gaat iedereen samen door.</li><li><b>Tweetal is klaar:</b> Turbo, dan een spoedzaak, dan coach of oefenen. Dat staat op de laptop.</li><li><b>Code werkt niet:</b> typ de code die nu op het bord staat.</li></ul>
<p><b>Toetsen:</b> spatie verder · pijlen fase terug of vooruit · P pauze · M geluid · F volledig scherm.</p></div>
<div><h2>Goed om te weten</h2><ul><li>Wie in de loop van 2027 18 wordt, betaalt dat jaar maar een deel van de € 400 eigen risico.</li><li>Of een polis vanzelf doorloopt na je 18e, verschilt per verzekeraar.</li><li>Zorgtoeslag over 2026 kun je aanvragen tot en met 31 december 2027.</li><li>Laat leerlingen niets over hun eigen geld, zorg of gezin hardop vertellen. Ze typen op onze pagina niets van zichzelf.</li><li>Deze les raadt geen verzekering aan.</li><li>Dit is niet de les Verzekerd uit de pilot. Gebruik hem niet in een pilotklas.</li></ul></div></section>
<section><h2>De vier stellingen</h2><ol class="stel">{st}</ol></section><p class="klein">Bedragen 2027 gelezen op {e(L["checked"])} bij Rijksoverheid en Dienst Toeslagen. {e(L["fictional"])}</p></main>
<main class="stroken">{strook * 4}</main></body></html>
'''


def main(a):
    L = json.load(open(os.path.join(HERE, 'lesdata.json'), encoding='utf-8')); F = fouten(L)
    for x in F: print('FOUT:', x)
    if F: return 1
    files = {'data.js': data_js(L), 'basis.css': basis_css(), 'vorm.js': vorm_js(), 'bord-basis.css': f'/* {KOP} Bron: route-18-cycli/bord.css, ongewijzigd. */\n' + rd('route-18-cycli/bord.css'), 'qr.js': rd('platform/docent/qr.js'), 'voorleesscript.html': script_html(L), 'docent-a4.html': a4_html(L)}
    anders = 0
    for n, s in files.items():
        p = os.path.join(OUT, n); same = os.path.exists(p) and open(p, encoding='utf-8').read() == s
        if '--check' in a:
            if not same: anders += 1; print('NIET gelijk:', n)
        elif not same: open(p, 'w', encoding='utf-8').write(s); print('geschreven:', n)
    for n in sorted(os.listdir(OUT)):
        if n.rsplit('.', 1)[-1] in ('html', 'js', 'css') and n not in ('bord-basis.css', 'basis.css', 'vorm.js', 'qr.js') and re.search('[\u2013\u2014]', open(os.path.join(OUT, n), encoding='utf-8').read()): print('FOUT: gedachtestreepje in', n); anders += 1
    print('lesdata klopt;', 'alles gelijk' if not anders else f'{anders} anders'); return 1 if anders else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
