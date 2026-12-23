#!/usr/bin/env python3
"""vmbo_les.py: de vmbo-lessen (vmbo 3 en 4) uit src/vmbo/ bouwen, nakijken en het lesplan van 1 A4 maken.

  python3 tools/lesfabriek/vmbo_les.py build [slug ...]    <slug>/index.html en tools/lesplannen-vmbo/<slug>.html
  python3 tools/lesfabriek/vmbo_les.py pdf [slug ...]      <slug>/lesplan.pdf (Python Playwright met Chromium)
  python3 tools/lesfabriek/vmbo_les.py check               regels voor de tekst, en: gebouwd is gelijk aan de bron (schrijft niets)

Een eigen, kleine motor zonder netwerkcode: geen klascode, geen resultaten, geen telling, en een CSP met connect-src 'none'.
Daarom staan deze lessen niet in src/pages.json en src/lesdata/ (dat zijn de lessen die wel resultaten kunnen sturen)."""
import sys, os, re, json, glob, base64, hashlib, html

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
SRC = f'{F}/src/vmbo'
GEBRUIKT = {'4379', '2348', '1724', '5423'}  # slotcodes van andere lessen
MAX_WOORDEN = 14
e = lambda t: html.escape(str(t), quote=True)


def lees(p):
    return open(p, encoding='utf-8').read()


def slugs():
    return sorted(os.path.basename(p)[:-5] for p in glob.glob(f'{SRC}/lesdata/*.json'))


def data(slug):
    return json.loads(lees(f'{SRC}/lesdata/{slug}.json'))


def publiek(L):
    """Wat in de pagina komt: velden die met _ beginnen zijn notities voor de makers."""
    if isinstance(L, dict):
        return {k: publiek(v) for k, v in L.items() if not k.startswith('_')}
    return [publiek(v) for v in L] if isinstance(L, list) else L


def sha(s):
    return 'sha256-' + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode()


def pagina(L):
    blob = json.dumps(publiek(L), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    css, js, icons = lees(f'{SRC}/les.css'), lees(f'{SRC}/les.js'), json.dumps(json.loads(lees(f'{SRC}/iconen.json')), separators=(',', ':'))
    build = f"{L['slug']}-{hashlib.sha1((blob + css + js + icons).encode()).hexdigest()[:8]}"
    js = js.replace('@@ICONS@@', icons).replace('@@BUILD@@', build).replace('@@LESSON@@', blob)
    s = lees(f'{SRC}/les.html.tpl')
    for k, v in (('TITLE', e(L['title'])), ('DESC', e(L['lead'])), ('CSS_SHA', sha(css)), ('JS_SHA', sha(js)), ('CSS', css), ('JS', js)):
        s = s.replace(f'@@{k}@@', v)
    return s


def antwoord(q):
    k = q['kind']
    if k == 'tik':
        r = {x[0]: x for x in q['ob'].get('rijen', q['ob'].get('msgs'))}
        return '; '.join(r[i][2 if 'msgs' in q['ob'] else 1].rstrip('.') for i in q['goed']) + '.'
    if k == 'sorteer':
        per = [f"{b[1].split(':')[0]}: " + '; '.join(c[2].rstrip('.') for c in q['kaarten'] if c[3] == b[0]) + '.' for b in q['bakken']]
        return ' '.join(per[:-1]) + f" De rest: {q['bakken'][-1][1].split(':')[0].lower()}."
    if k == 'lijn':
        return ' > '.join(', '.join(c[2].split(':')[0] for c in q['kaarten'] if c[3] == v[0]) for v in q['vakken']) + '.'
    if k == 'getal':
        return f"{q.get('voor', '')} {q['goed']} {q.get('na', '')}".strip() + '.'
    if k == 'kal':
        return f"{q['goed']} {q['maand']}."
    if k == 'budget':
        return 'Moet erin: ' + ', '.join(x['x'].lower() for x in q['items'] if x.get('moet')) + f". Minstens € {q['over']} over. De rest is vrij."
    if k == 'bericht':
        return ' '.join(next(o[0] for o in d if o[1]) for d in q['delen'])
    return next(o[1] for o in q['opties'] if o[0] == q['goed'])


def lesplan(L):
    D, li = L['docent'], lambda a: '<ul>' + ''.join(f'<li>{e(x)}</li>' for x in a) + '</ul>'
    kluis = ' '.join(L['missies'][m]['sleutel']['cijfer'] for m, _ in L['kluis'])
    s = f"""<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src '@@CSS_SHA@@'; font-src 'self' file:; base-uri 'none'; form-action 'none'"><meta name="robots" content="noindex"><title>Lesplan {e(L['title'])}</title><style>
@font-face{{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(../../assets/fonts/Archivo-100_900-normal-0.woff2)}}
@font-face{{font-family:AH;font-weight:400;src:url(../../assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2)}}@font-face{{font-family:AH;font-weight:700;src:url(../../assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2)}}
@page{{size:A4;margin:11mm 13mm}}body{{font:11pt/1.28 AH,Arial,sans-serif;color:#10262f;margin:0}}h1{{font:800 21pt/1.05 Archivo;margin:0}}h2{{font:800 11.8pt/1.2 Archivo;word-spacing:.12em;margin:6pt 0 1pt;color:#036b66}}p{{margin:0 0 2pt}}ul{{margin:0;padding-left:13pt}}
header{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3pt solid #f2b43c;padding-bottom:5pt}}header p{{font-weight:700;text-align:right}}table{{width:100%;border-collapse:collapse}}td{{padding:2pt 5pt 2pt 0;border-bottom:.6pt solid #c9d6d3;vertical-align:top}}td:first-child{{white-space:nowrap;font-weight:700;width:38pt}}td:nth-child(2){{font-weight:700;width:92pt}}.an{{font-size:10pt;line-height:1.2}}.an td{{padding:1.8pt 5pt 1.8pt 0}}.an td:first-child{{width:88pt}}.an td:nth-child(2){{font-weight:400;width:auto}}
.t{{display:grid;grid-template-columns:1fr 1fr;gap:0 16pt}}.k{{background:#e8efed;border-radius:5pt;padding:4pt 8pt;margin-top:5pt}}footer{{margin-top:5pt;font-size:10pt;color:#4d6067}}</style></head><body>
<header><h1>{e(L['kort'])}</h1><p>Lesplan, 45 minuten<br>{e(D['niveau'])}</p></header>
<div class="t"><div><h2>Leerlingen kunnen straks</h2>{li(D['doelen'])}</div><div><h2>Klaarzetten</h2>{li(D['nodig'])}</div></div>
<h2>De les</h2><table>{''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in D['plan'])}</table>
<div class="t"><div><h2>Let op</h2>{li(D['zorg'])}</div><div><h2>Loopt het anders?</h2>{li(D['anders'])}</div></div>
<h2>Antwoorden</h2><table class="an">{''.join(f"<tr><td>{i + 1}. {e(q['kort'])}</td><td>{e(antwoord(q))}</td></tr>" for i, m in enumerate(L['missies']) for q in m['stappen'])}</table>
<p class="k"><b>Kluiscode, van boven naar beneden: {kluis}.</b> Extra opdrachten, uitleg en bronnen: docentpagina (#docent achter het adres).</p>
<footer>Escape 18, {e(L['slug'])}/. Concept, nog niet in een klas gespeeld. Feiten gelezen op {e(L['gecontroleerd'])}, te gebruiken tot en met {e(L['geldig'])}.</footer></body></html>
"""
    return s.replace('@@CSS_SHA@@', sha(re.search(r'<style>(.*?)</style>', s, re.S).group(1)))


def zinnen(t):
    t = re.sub(r'(\d)\.(\d)', r'\1\2', t)
    return [z for z in re.split(r'(?<=[.?!])\s+', t.strip()) if z]


def loop(o, pad=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if not k.startswith('_'):
                yield from loop(v, f'{pad}.{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from loop(v, f'{pad}[{i}]')
    elif isinstance(o, str):
        yield pad, o


def nakijken(L):
    fout = []
    for p, t in loop(L):
        if re.search('[\u2013\u2014]', t):
            fout.append(f'{p}: gedachtestreep')
        if p == '.lead' or p.startswith(('.docent', '.bronnen')) or p.endswith(('.url', '.typ')):
            continue
        z = zinnen(t)
        if len(z) > 2:
            fout.append(f'{p}: {len(z)} zinnen: {t}')
        fout += [f'{p}: {len(x.split())} woorden: {x}' for x in z if len(x.split()) > MAX_WOORDEN]
    if len(L['missies']) != 4:
        fout.append('geen 4 missies')
    code = ''.join(L['missies'][m]['sleutel']['cijfer'] for m, _ in L['kluis'])
    if code in GEBRUIKT or len(code) != 4 or len(set(m for m, _ in L['kluis'])) != 4:
        fout.append(f'kluiscode {code} mag niet')
    soorten, meerkeuze, n = set(), 0, 0
    ids = set()
    for m in L['missies']:
        for q in m['stappen'] + ([m['turbo']] if m.get('turbo') else []):
            n += 1; soorten.add(q['kind'])
            if q['id'] in ids: fout.append(f"{q['id']}: dubbel")
            ids.add(q['id'])
            for b in q.get('bron', []):
                if b not in L['bronnen']: fout.append(f"{q['id']}: bron {b} bestaat niet")
            groepen = []
            if q['kind'] == 'chat':
                meerkeuze += 1; groepen = [([o[1] for o in q['opties'] if o[0] == q['goed']][0], [o[1] for o in q['opties'] if o[0] != q['goed']])]
            if q['kind'] == 'bericht':
                groepen = [([o[0] for o in d if o[1]][0], [o[0] for o in d if not o[1]]) for d in q['delen'] if len(d) > 2]
                a = [len([o for o in d if o[1]][0][0]) - max(len(o[0]) for o in d if not o[1]) for d in q['delen']]
                if all(x > 0 for x in a) or all(x < 0 for x in a): fout.append(f"{q['id']}: goede delen steeds langst of kortst {a}")
            for g, r in groepen:
                if len(g) > max(map(len, r)) or len(g) < min(map(len, r)): fout.append(f"{q['id']}: goede optie is de langste of kortste ({len(g)} tegen {[len(x) for x in r]})")
            if q['kind'] == 'tik':
                alle = [r[0] for r in q['ob'].get('rijen', q['ob'].get('msgs'))]
                if not set(q['goed']) <= set(alle): fout.append(f"{q['id']}: goed bestaat niet")
                for r in alle:
                    if r and r not in q['goed'] and r not in q['waarom'] and r != 'tot' : fout.append(f"{q['id']}: geen waarom bij {r}")
            if q['kind'] == 'sorteer':
                for k in q['kaarten']:
                    if k[3] not in [b[0] for b in q['bakken']] or not k[4]: fout.append(f"{q['id']}: kaart {k[0]}")
            if q['kind'] == 'lijn' and any(k[3] not in [v[0] for v in q['vakken']] for k in q['kaarten']): fout.append(f"{q['id']}: vak")
            if q['kind'] == 'budget':
                s = sum(x['p'] for x in q['items'] if x['id'] in q['voorbeeld'])
                if q['in'] - s < q['over']: fout.append(f"{q['id']}: voorbeeld past niet")
    gok = [m['bord']['gok'] for m in L['missies']]
    if len({g['goed'] for g in gok}) < 3: fout.append('gok: het goede antwoord staat te vaak op dezelfde plek')
    for g in gok:
        if not 0 <= g['goed'] < len(g['a']) == 3: fout.append('gok: geen 3 opties')
    if len(soorten) < 5: fout.append(f'te weinig soorten opdrachten: {soorten}')
    if meerkeuze > 3: fout.append(f'{meerkeuze} meerkeuzevragen')
    icons = json.loads(lees(f'{SRC}/iconen.json'))
    txt = json.dumps(L)
    for i in set(re.findall(r'"(?:icon|i)": "([a-z0-9]+)"', txt)) - set(icons): fout.append(f'icoon {i} bestaat niet')
    for m in L['missies']:
        for q in [m.get('weet') or {}] + m['stappen'] + [m.get('turbo') or {}]:
            for k in q.get('kaarten', []):
                if k[1] not in icons: fout.append(f'icoon {k[1]} bestaat niet')
    if len(L['doe']['sporen']) < 2: fout.append('te weinig sporen bij Doe het nu')
    for k, b in L['bronnen'].items():
        if not b['url'].startswith('https://') or not b.get('zin') or not b.get('kort'): fout.append(f'bron {k} niet compleet')
    return fout


def main(a):
    if not a or a[0] not in ('build', 'pdf', 'check'):
        sys.exit(__doc__)
    wat, wie, bad = a[0], a[1:] or slugs(), 0
    plan = f'{REPO}/tools/lesplannen-vmbo'
    for s in wie:
        L = data(s)
        assert L['slug'] == s
        fout = nakijken(L)
        for x in fout: print(f'{s}: {x}')
        bad += len(fout)
        uit = {f'{REPO}/{s}/index.html': pagina(L), f'{plan}/{s}.html': lesplan(L)}
        for p, t in uit.items():
            if wat == 'check':
                if not os.path.exists(p) or lees(p) != t: print(f'{s}: {os.path.relpath(p, REPO)} is niet gelijk aan de bron'); bad += 1
            else:
                os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='').write(t)
    if wat == 'pdf':
        from playwright.sync_api import sync_playwright
        from pypdf import PdfReader
        with sync_playwright() as pw:
            b = pw.chromium.launch(); pg = b.new_page()
            for s in wie:
                pg.goto(f'file://{plan}/{s}.html'); pg.evaluate('document.fonts.ready')
                pg.pdf(path=f'{REPO}/{s}/lesplan.pdf', prefer_css_page_size=True, print_background=True, tagged=True)
                n = len(PdfReader(f'{REPO}/{s}/lesplan.pdf').pages)
                if n != 1: print(f'{s}: lesplan is {n} bladzijden'); bad += 1
            b.close()
    print(f'{wat}: {len(wie)} lessen, ' + ('OK' if not bad else f'{bad} fout(en)'))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
