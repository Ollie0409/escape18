#!/usr/bin/env python3
"""Zeker weten? (Route 18, concept): maakt alles uit tools/zeker.

  python3 tools/zeker/maak.py            lesdata, sjabloon, les (route-18-zeker/), stemmen.html en docent-a4.html
  python3 tools/zeker/maak.py --check    bouwt in het geheugen en vergelijkt met de repo; schrijft niets

Bronnen: inhoud.json (alle tekst, twee sets), src/*.js, src/*.css, fonts/. De start- en eindcheck, de bronnen en de slotcode komen uit
tools/lesfabriek/src/lesdata/route-18-cycli.json (versie 1.3b); de telemetrie en de QR-code komen letterlijk uit het sjabloon van 1.3b.
Zo kan de vorm van de events niet verschillen. Deze les raakt route-18/, route-18-v13/, route-18-cycli/ en hun sjablonen niet."""
import base64, glob, hashlib, html, json, os, re, subprocess, sys

Z = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(Z))
SRC = f'{REPO}/tools/lesfabriek/src'
SLUG = 'route-18-zeker'
CHECK = '--check' in sys.argv
VERSIE = [{'v': 'zeker-1.0', 'date': '2026-12-26', 'text': 'Concept, nog niet in een klas (afwijking 25): dezelfde start- en eindcheck en dezelfde regels als Route 18, in een nieuwe vorm. Een gerucht in de groepsapp, zeker of twijfel, samen kiezen en praten, en een echte dag in de eigen agenda voor de eindcheck.'}]
lees = lambda p: open(p, encoding='utf-8').read()
fout = []


def schrijf(pad, tekst):
    if CHECK:
        if not os.path.exists(pad) or lees(pad) != tekst:
            fout.append(os.path.relpath(pad, REPO))
        return
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    open(pad, 'w', encoding='utf-8', newline='').write(tekst)


def lesdata():
    basis, inh = json.loads(lees(f'{SRC}/lesdata/route-18-cycli.json')), json.loads(lees(f'{Z}/inhoud.json'))
    r18 = json.loads(lees(f'{SRC}/lesdata/route-18.json'))
    assert json.dumps(basis['check']) == json.dumps(r18['check']), 'de checks van 1.3b en 1.2 verschillen'
    d = {k: basis[k] for k in ('slug',)}
    d.update(title=inh['title'], lead=inh['lead'], fictional=inh['fictional'], minutes=45, variant='basis', checked=basis['checked'], validUntil=basis['validUntil'], check=basis['check'])
    d['rooms'], d['kast'] = inh['rooms'], inh['kast']
    code = ''.join(next(r['digit'] for r in d['rooms'] if r['id'] == i) for i in d['kast']['order'])
    assert code == '4379', code
    d['sources'] = {k: basis['sources'][k] for k in inh['bronnen']}
    d['zeker'] = {k: v for k, v in inh.items() if k not in ('title', 'lead', 'fictional', 'rooms', 'bronnen') and not k.startswith('_')}
    d['stemmen'] = {re.sub(r'\.\w+$', '', os.path.basename(f)): 'stem/' + os.path.basename(f) for f in sorted(glob.glob(f'{REPO}/{SLUG}/stem/*')) if f.endswith(('.m4a', '.mp3'))}
    onbekend = set(d['stemmen']) - {s['id'] for s in inh['stemmen']}
    assert not onbekend, f'stem zonder regel in inhoud.json: {onbekend}'
    d['lessonVersion'], d['changes'] = VERSIE[-1]['v'], VERSIE
    return d


def uit_13b():
    """De telemetrie (E18Log) en de QR-code, letter voor letter uit het sjabloon van versie 1.3b."""
    t = lees(f'{SRC}/engine/route-18-cycli.html.tpl')
    a = t.index('/* Escape 18 results logging')
    b = t.index('/* Plan slip ("Mijn volgende stap")')
    return t[a:b].rstrip() + '\n'


def css(naam):
    s = lees(f'{Z}/src/{naam}.css')
    if naam == 'basis':
        f = lambda n: base64.b64encode(open(f'{Z}/fonts/{n}.woff2', 'rb').read()).decode()
        s = ('/* Letters: SIL Open Font License 1.1, zie tools/zeker/fonts/LICENTIES.txt */\n'
             + ''.join(f"@font-face{{font-family:{fam};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{f(n)}) format('woff2')}}\n"
                       for fam, w, n in (('Bricolage', 400, 'BricolageGrotesque-Regular'), ('Bricolage', 700, 'BricolageGrotesque-Bold'), ('Boldonse', 400, 'Boldonse-Regular')))) + s
    return s


ICOON = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2214%22 fill=%22%2316232D%22/%3E%3Crect x=%229%22 y=%2216%22 width=%2234%22 height=%2221%22 rx=%226%22 fill=%22%23F3EFE6%22/%3E%3Crect x=%2221%22 y=%2231%22 width=%2234%22 height=%2221%22 rx=%226%22 fill=%22%23FFD84A%22/%3E%3C/svg%3E"


def sjabloon():
    stijl = [('alles', css('basis')), ('leerling', css('leerling')), ('bord', css('bord')), ('docent', css('docent'))]
    hashes = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'" for _, s in stijl)
    js = '\n'.join(lees(f'{Z}/src/{n}.js').rstrip() for n in ('kern', 'hoop', 'geluid', 'hulp', 'leerling', 'bord', 'docent', 'start'))
    assert '</script' not in js and '<script' not in js
    csp = ("default-src 'none'; script-src 'self' 'sha256-@@E18_CSP@@'; style-src " + hashes + "; font-src data:; img-src data: blob:; media-src 'self'; "
           "connect-src https://script.google.com https://script.googleusercontent.com; base-uri 'none'; form-action 'none'")
    return f'''<!doctype html>
<!-- Route 18, Zeker weten? (concept): gemaakt door tools/zeker/maak.py. Niet met de hand wijzigen. -->
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="description" content="@@E18_DESC@@">
<meta name="e18-title" content="@@E18_TITLE@@">
<title>@@E18_TITLE@@ · Route 18 · Escape 18</title><link rel="icon" href="{ICOON}">
''' + ''.join(f'<style data-deel="{n}"{"" if n == "alles" else chr(32) + "media=" + chr(34) + "not all" + chr(34)}>{s}</style>\n' for n, s in stijl) + f'''<script src="../config.js"></script>
</head>
<body>
<div id="app"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge.</p></div>
<noscript><p>Deze les werkt alleen met JavaScript aan.</p></noscript>
<script>window.E18_BUILD={{"version":"@@E18_BUILD@@"}};
window.E18_LESSON=@@E18_LESSON@@;
{uit_13b()}
{js}
</script>
</body>
</html>
'''


def pagina(titel, lijf, css_href):
    return f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src data:; base-uri 'none'; form-action 'none'">
<title>{html.escape(titel)}</title><link rel="icon" href="{ICOON}"><link rel="stylesheet" href="{css_href}"></head><body>
{lijf}
</body></html>
'''


def stemmen(d):
    S = d['zeker']['stemmen']; w = lambda t: len(t.split()); sec = lambda t: round(w(t) / 2.5 + .6)
    rij = ''.join(f"<tr><td><b>{s['id']}.m4a</b></td><td>{s['wie']}{'<br><small>set ' + s['set'] + '</small>' if s.get('set') else ''}</td><td class=\"t\">{html.escape(s['t'])}<small>{html.escape(s['hoe'])}</small></td><td>{sec(s['t'])} s</td></tr>" for s in S)
    per = {}
    for s in S:
        per.setdefault(s['wie'], [0, 0]); per[s['wie']][0] += 1; per[s['wie']][1] += sec(s['t'])
    wie = ', '.join(f'{k} ({n} {"regel" if n == 1 else "regels"}, {t} s)' for k, (n, t) in per.items())
    return pagina('Stemmen · Zeker weten?', f'''<header><h1>Stemmen voor Zeker weten?</h1><p>{len(S)} regels, samen ongeveer {round(sum(sec(s['t']) for s in S) / 60 + .4)} minuten. Zonder stem werkt de les ook: dan staat de tekst op het bord.</p></header>
<section><h2>Zo neemt u op</h2><ol><li>Neem op met een telefoon, in een stille kamer met gordijnen of kleden. Houd de telefoon een hand van uw mond.</li><li>Eén bestand per regel. Een halve seconde stilte voor en na. Praat zoals in een spraakbericht, niet als een omroeper.</li><li>Geef elk bestand precies de naam uit de tabel. m4a of mp3 mag allebei.</li><li>Zet de bestanden in <b>route-18-zeker/stem/</b> en draai <b>python3 tools/zeker/maak.py</b>. De les pakt ze vanzelf.</li></ol><p>Wie: {html.escape(wie)}. Vraag iedereen om toestemming. Zet geen namen in de bestanden.</p></section>
<table><thead><tr><th>Bestand</th><th>Wie</th><th>Tekst, en hoe</th><th>Lengte</th></tr></thead><tbody>{rij}</tbody></table>''', 'print.css')


def nl_datum(iso):
    j, m, dag = iso.split('-')
    return f"{int(dag)} {'januari februari maart april mei juni juli augustus september oktober november december'.split()[int(m) - 1]} {j}"


def bouw_les():
    if CHECK:
        r = subprocess.run([sys.executable, f'{REPO}/tools/lesfabriek/build_all.py', '--verify', SLUG], capture_output=True, text=True)
        if r.returncode:
            fout.append(f'{SLUG}/index.html (build_all.py --verify)')
        return
    p = f'{SRC}/pages.json'; man = json.loads(lees(p))
    if SLUG not in man:
        man[SLUG] = {'engine': f'{SLUG}.html.tpl'}
        open(p, 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
    r = subprocess.run([sys.executable, f'{REPO}/tools/lesfabriek/build_all.py', '--out', REPO, SLUG], capture_output=True, text=True)
    print((r.stdout + r.stderr).strip())
    if r.returncode:
        sys.exit(1)


if __name__ == '__main__':
    d = lesdata()
    schrijf(f'{SRC}/lesdata/{SLUG}.json', json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    schrijf(f'{SRC}/engine/{SLUG}.html.tpl', sjabloon())
    bouw_les()
    schrijf(f'{REPO}/{SLUG}/print.css', lees(f'{Z}/src/print.css'))
    schrijf(f'{REPO}/{SLUG}/stemmen.html', stemmen(d))
    if os.path.exists(f'{Z}/docent-a4.html'):
        schrijf(f'{REPO}/{SLUG}/docent-a4.html', pagina('Docent-A4 · Zeker weten?', lees(f'{Z}/docent-a4.html').strip().replace('{{CHECKED}}', nl_datum(d['checked'])), 'print.css'))
    if CHECK:
        print('zeker: ' + ('OK' if not fout else 'niet gelijk aan de bron: ' + ', '.join(fout)))
        sys.exit(1 if fout else 0)
