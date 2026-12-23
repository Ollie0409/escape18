#!/usr/bin/env python3
"""check.py vl|de [--dist MAP] [--bron MAP] [--geen-spel] [--schermen MAP]: controleert een pakket van build.py. Exit 0 = goed, 1 = fout.

Het pakket draait in de hoofdmap van een lokale server (Apache met de eigen .htaccess als die er is), dus niet onder /escape18/.
Tekst: geen Gmail-adres van een echt persoon, geen script.google.com, geen github.io, geen em- of en-streepje, taal nl-BE of de, geen kapotte links.
Browser: elke pagina, elk startscherm en elk leerkrachtenscherm op 1366x768 en 390x844: geen verzoek naar een andere host (alles daarbuiten wordt
geblokkeerd en geteld), geen fouten in de console, geen horizontale schuifbalk, contrast minstens 4,5 (licht en donker).
Spel: een leerkracht start de les en een duo speelt tot de archiefkast open is en verder tot het eindscherm (speel.mjs)."""
import argparse, json, re, subprocess, sys, urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
from playwright.sync_api import sync_playwright
import server

HIER = Path(__file__).resolve().parent
CONTRAST = r"""() => {
  const P = s => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const uit = []; let n = 0, min = 99;
  for (const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); w.nextNode();) {
    if (!w.currentNode.data.trim()) continue; const e = w.currentNode.parentElement, s = getComputedStyle(e), R = e.getBoundingClientRect();
    if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) || R.width < 2 || R.height < 2 || s.visibility !== 'visible' || !e.checkVisibility({ checkOpacity: true })) continue;
    if (e.closest('[disabled],[aria-disabled=true]')) continue;
    const lagen = []; let beeld = false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x), b = P(c.backgroundColor); if (c.backgroundImage !== 'none') beeld = true; if (b.a) lagen.push(b); if (b.a === 1) break; }
    let bg = { r: 255, g: 255, b: 255, a: 1 }; if (!lagen.length || lagen.at(-1).a < 1) { const h = P(getComputedStyle(document.documentElement).backgroundColor); if (h.a === 1) bg = h; else if (/dark/.test(getComputedStyle(document.documentElement).colorScheme) && matchMedia('(prefers-color-scheme: dark)').matches) bg = { r: 18, g: 18, b: 18, a: 1 }; }
    for (const l of lagen.reverse()) bg = over(l, bg); const fg = over(P(s.webkitTextFillColor || s.color), bg);
    const a = lum(fg), b = lum(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); n++; if (c < min) min = c;
    if (c < 4.5) uit.push(c.toFixed(2) + (beeld ? ' (op een verloop)' : '') + ' "' + w.currentNode.data.trim().slice(0, 40) + '" ' + e.tagName + '.' + e.className);
  } return { n, min, uit: [...new Set(uit)].slice(0, 6) }; }"""


def main():
    p = argparse.ArgumentParser(); p.add_argument('editie', choices=['vl', 'de']); p.add_argument('--dist'); p.add_argument('--bron', default=str(HIER.parent.parent))
    p.add_argument('--geen-spel', action='store_true'); p.add_argument('--schermen'); a = p.parse_args()
    d = Path(a.dist).resolve() if a.dist else HIER / 'dist' / a.editie
    c = json.loads((HIER / f'{a.editie}.json').read_text(encoding='utf-8')); fout, n = [], 0
    kop = lambda t, f0, extra='': print(f'{"goed" if len(fout) == f0 else "FOUT"}  {t}{extra}')
    alle = sorted(f for f in d.rglob('*') if f.is_file()); rel = lambda f: str(f.relative_to(d))

    # ---------- tekst ----------
    f0, verzonnen = 0, set()
    for f in alle:
        if f.suffix == '.pdf': t = subprocess.run(['pdftotext', '-layout', str(f), '-'], capture_output=True, text=True).stdout
        elif f.suffix in ('.html', '.js', '.css', '.txt', '.xml', '.svg', ''): t = f.read_text(encoding='utf-8')
        else: continue
        for w in ('script.google', 'googleusercontent', 'github.io', 'ollie'):
            if w in t.lower(): fout.append(f'{rel(f)}: {w}')
        if f.name != 'LICENSES.txt' and re.search('[\u2013\u2014]', t): fout.append(f'{rel(f)}: em- of en-streepje: {re.search(".{0,30}[\u2013\u2014].{0,30}", t)[0]!r}')
        # Een Gmail-adres mag alleen als afzender van een verzonnen nepmail in een les: met een streepje, want zo een adres kan bij Gmail niet bestaan.
        for m in set(re.findall(r'[\w.+-]*@g(?:oogle)?mail\.\w+', t.replace('\\u003c', '<'))):
            if m.startswith('@') and f.parent != d: continue  # uitleg in de les: "voor @gmail.com"
            if '-' in m.split('@')[0] and f.parent != d: verzonnen.add(m)
            else: fout.append(f'{rel(f)}: Gmail-adres {m}')
        if f.suffix == '.html':
            taal = re.search(r'<html lang="([^"]+)"', t); n += 1
            if not taal or taal[1] != c['lang']: fout.append(f'{rel(f)}: lang is {taal and taal[1]}, verwacht {c["lang"]}')
    kop('tekst: geen Google-adres, geen github.io, geen streepjes, taal ' + c['lang'], f0, f' ({len(alle)} bestanden; verzonnen nepafzenders in de lessen: {", ".join(sorted(verzonnen)) or "geen"})')

    with server.start(d, 8621) as (basis, apache), sync_playwright() as pw:
        host = urlparse(basis).netloc; kaal = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        def haal(pad, https=True):
            class Stop(urllib.request.HTTPRedirectHandler):
                def redirect_request(self, *x): return None
            o = urllib.request.build_opener(urllib.request.ProxyHandler({}), Stop)
            try: r = o.open(urllib.request.Request(urljoin(basis, pad), headers={'X-Forwarded-Proto': 'https'} if https else {}))
            except urllib.error.HTTPError as e: r = e
            return r.status if hasattr(r, 'status') else r.code, r.headers, r.read()
        # ---------- .htaccess ----------
        f0 = len(fout)
        if apache:
            s, h, _ = haal('over/x.html?a=1', https=False)
            if s != 301 or not h['Location'].startswith(f'https://{c["domein"]}/over/x.html'): fout.append(f'geen doorsturing naar https: {s} {h["Location"]}')
            if haal('.well-known/x', https=False)[0] != 404: fout.append('.well-known wordt doorgestuurd: het certificaat kan dan niet vernieuwen')
            s, h, b = haal('bestaat/niet');
            if s != 404 or b != (d / '404.html').read_bytes(): fout.append(f'eigen 404 werkt niet ({s})')
            for x in ('assets/', '.htaccess'):
                if haal(x)[0] == 200: fout.append(f'{x} is zichtbaar')
            les = next(x.parent.name for x in sorted(d.glob('*/index.html')))
            for x in ('', les + '/'):
                s, h, b = haal(x); csp = h.get_all('Content-Security-Policy') or []
                if s != 200 or len(csp) != 1 or 'frame-ancestors' not in csp[0] or h['X-Content-Type-Options'] != 'nosniff' or h['Cache-Control'] != 'no-cache': fout.append(f'/{x}: kopregels kloppen niet: {s} {csp} {h["Cache-Control"]}')
                if ('sha256-' in csp[0]) != bool(x): fout.append(f'/{x}: verkeerde CSP')
            if 'max-age=2592000' not in (haal('assets/fonts/Archivo-100_900-normal-0.woff2')[1]['Cache-Control'] or ''): fout.append('lettertype zonder bewaartijd')
        kop('.htaccess in Apache: https, 404, geen mappenlijst, kopregels, CSP, bewaartijd' if apache else '.htaccess: OVERGESLAGEN, Apache staat hier niet', f0)

        # ---------- links ----------
        f0 = len(fout); html_ = [f for f in alle if f.suffix == '.html']; gezien, ids = set(), {}
        for f in html_:
            t = f.read_text(encoding='utf-8'); ids[rel(f)] = set(re.findall(r'\bid="([^"$]+)"', t))
        def doelen(f):
            t = re.sub(r'<script\b.*?</script>', '', f.read_text(encoding='utf-8'), flags=re.S); return re.findall(r'(?:href|src)="([^"]+)"', t) + (['../config.js'] if 'src="../config.js"' in f.read_text(encoding='utf-8') else [])
        for f in html_:
            van = urljoin(basis, rel(f))
            for u in doelen(f):
                if re.match(r'(https?|mailto|data):', u): continue
                x = urlparse(urljoin(van, u)); pad = unquote(x.path).lstrip('/'); q = d / pad; q = q / 'index.html' if q.is_dir() else q; gezien.add(str(q))
                if not q.is_file(): fout.append(f'{rel(f)}: kapotte link {u}')
                elif x.fragment and x.fragment not in ('docent', 'lehrkraft') and x.fragment not in ids.get(rel(q), ()): fout.append(f'{rel(f)}: anker bestaat niet: {u}')
        for u in re.findall(r'<loc>([^<]+)', (d / 'sitemap.xml').read_text()):
            q = d / urlparse(u).path.lstrip('/'); q = q / 'index.html' if q.is_dir() else q
            if not q.is_file(): fout.append(f'sitemap: {u} bestaat niet')
        kop('links, ankers en sitemap', f0, f' ({len(gezien)} bestanden aangewezen)')

        # ---------- browser ----------
        f0 = len(fout); b = pw.chromium.launch(); paginas = [rel(f) for f in html_ if f.name != 'index.html' or f.parent == d]
        paginas = ['' if x == 'index.html' else x for x in paginas] + ['bestaat/echt/niet'] + [x for f in sorted(d.glob('*/index.html')) for x in (f.parent.name + '/', f.parent.name + ('/#lehrkraft' if a.editie == 'de' else '/#docent'))]
        vreemd, laagste, keren = set(), 99, 0
        for vp in ((1366, 768), (390, 844)):
            for thema in ('light', 'dark'):
                x = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme=thema, extra_http_headers={'X-Forwarded-Proto': 'https'}, locale=c['lang'])
                x.route(lambda u: urlparse(u).netloc != host and u.startswith('http'), lambda r: (vreemd.add(r.request.url), r.abort()))
                for pad in paginas:
                    pg = x.new_page(); errs = []
                    pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.on('console', lambda m: errs.append(m.text[:160]) if m.type in ('error', 'warning') else None)
                    pg.on('requestfailed', lambda r: errs.append('mislukt: ' + r.url)); pg.goto(urljoin(basis, pad), wait_until='load'); pg.wait_for_timeout(500); keren += 1
                    if pg.evaluate('document.documentElement.lang') != c['lang']: fout.append(f'/{pad}: taal na laden is {pg.evaluate("document.documentElement.lang")}')
                    if pg.evaluate('Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)') > vp[0]: fout.append(f'/{pad} schuift opzij op {vp[0]} breed')
                    if pg.evaluate('[...document.images].some(i => { i.loading = "eager"; return false })'): pass
                    k = pg.evaluate(CONTRAST); laagste = min(laagste, k['min']); fout += [f'/{pad} {vp[0]} {thema}: contrast {u}' for u in k['uit']]
                    if pad == 'bestaat/echt/niet': errs = [e for e in errs if '404' not in e]
                    fout += [f'/{pad} {vp[0]} {thema}: {e}' for e in errs]
                    if a.schermen and thema == 'light':
                        Path(a.schermen).mkdir(parents=True, exist_ok=True); naam = re.sub(r'\W+', '-', pad).strip('-') or 'index'
                        pg.evaluate('Promise.all([...document.images].map(i => i.decode().catch(() => 0)))')
                        if '/' not in pad: pg.screenshot(path=f'{a.schermen}/{a.editie}-{naam}-{vp[0]}x{vp[1]}.png'); pg.screenshot(path=f'{a.schermen}/{a.editie}-{naam}-{vp[0]}-heel.png', full_page=True)
                    pg.close()
                x.close()
        b.close()
        if vreemd: fout.append('verzoeken naar andere hosts: ' + ', '.join(sorted(vreemd)[:5]))
        kop(f'browser: {len(paginas)} schermen op 1366x768 en 390x844, licht en donker', f0, f' ({keren} keer geladen, {len(vreemd)} verzoeken naar buiten, laagste contrast {laagste:.2f})')

        # ---------- spel ----------
        if not a.geen_spel:
            for les in sorted(f.parent.name for f in d.glob('*/index.html')):
                f0 = len(fout); r = subprocess.run(['node', str(HIER / 'speel.mjs'), basis, les, f'{a.bron}/tests/e2e/rookproef/play.mjs'], capture_output=True, text=True)
                try: j = json.loads(r.stdout.strip().splitlines()[-1])
                except (IndexError, ValueError): j = {'fouten': [r.stderr[-300:]]}
                if r.returncode: fout.append(f'{les}: {j}')
                kop(f'spel {les}', f0, f': kast {j.get("kast")}, eindscherm {j.get("eind")}, cookies {j.get("cookies")}, opslag {", ".join(j.get("opslag") or [])}')
    print(f'grootte: {len(alle)} bestanden, {sum(f.stat().st_size for f in alle) / 1e6:.2f} MB')
    if fout: print(f'\nNIET GOED, {len(fout)} fouten:'); print('\n'.join('  - ' + x for x in dict.fromkeys(fout)))
    else: print('\nGOED')
    return 1 if fout else 0


if __name__ == '__main__': sys.exit(main())
