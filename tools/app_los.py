"""Losse testversie van de app rond je 18e: alle schermen in één HTML-bestand dat je met een dubbelklik opent.

  python3 tools/app_build.py --inhoud <map> --uit <map> --concept --los <bestand.html>

Voor de maker en een begeleider, niet voor verspreiding: de echte app is de map (PWA, offline, installeerbaar). Het bestand doet
geen enkel verzoek naar een site (CSP: default-src 'none', connect-src 'none'); een link naar een officiële site opent in een nieuw
tabblad. Mag de browser niets bewaren (een voorbeeldvenster of een afgeschermd frame), dan onthoudt de app alles tot je hem sluit.
Werking: de pagina's en scripts van de build staan als tekst in het bestand. Een kleine router zet een pagina neer en draait de
scripts van die pagina, precies zoals bij het laden van de echte pagina.
"""
import base64
import html
import json
import re
from pathlib import Path

CSP = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; "
       "connect-src 'none'; form-action 'none'; base-uri 'none'")

ROUTER = r"""
window.APP_LOS = true;
(function () {
  'use strict';
  var nu = '', hash = '', doc = document;
  window.APP_HASH = function () { return hash; };
  window.APP_GA = function (url) { ga(url, true); };
  function pad(url) { var u = new URL(url, 'https://app.invalid/' + nu); return { p: u.pathname.slice(1).replace(/index\.html$/, ''), h: u.hash }; }
  function ga(url, stap) {
    var x = pad(url);
    if (!PAGINAS[x.p]) return;
    if (stap) { try { history.pushState({ p: x.p, h: x.h }, ''); } catch (e) { /* afgeschermd frame */ } }
    if (x.p === nu && x.h && doc.getElementById(x.h.slice(1))) { hash = x.h; naarAnker(); return; }
    toon(x.p, x.h);
  }
  function naarAnker() {
    var d = hash && doc.getElementById(decodeURIComponent(hash.slice(1)));
    if (d) { d.scrollIntoView(); if (!d.hasAttribute('tabindex')) d.tabIndex = -1; d.focus({ preventScroll: true }); }
    return !!d;
  }
  function toon(p, h, eerste) {
    var x = PAGINAS[p], b = doc.body;
    nu = p; hash = h || '';
    doc.title = x.t; b.setAttribute('data-scherm', x.s); b.setAttribute('data-diepte', String(x.d));
    b.innerHTML = x.b; window.scrollTo(0, 0);
    x.j.forEach(function (n) { var s = doc.createElement('script'); s.textContent = SCRIPTS[n]; b.appendChild(s); b.removeChild(s); });
    if (!naarAnker() && !eerste) { var k = doc.querySelector('main h1'); if (k && !b.contains(doc.activeElement.closest('main'))) { k.tabIndex = -1; k.focus({ preventScroll: true }); } }
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), h = a && a.getAttribute('href');
    if (!a || e.defaultPrevented) return;
    if (/^https?:/.test(h)) { a.target = '_blank'; return; }
    if (/^[a-z]+:/i.test(h)) return;
    e.preventDefault(); ga(h, true);
  });
  window.addEventListener('popstate', function (e) { var s = e.state || { p: '', h: '' }; toon(s.p, s.h); });
  try { history.replaceState({ p: '', h: '' }, ''); } catch (e) { /* afgeschermd frame */ }
  toon('', '', true);
})();
"""


def _js(waarde):
    return json.dumps(waarde, ensure_ascii=False, sort_keys=True).replace('</', '<\\/').replace('<!--', '<\\!--').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


def _script(naam, code):
    """Het adres van de pagina bestaat hier niet: navigeren en het anker lopen via de router."""
    code = re.sub(r'\blocation\.href = ([^;]+);', r'window.APP_GA(\1);', code)
    code = re.sub(r'(?:win\.)?\blocation\.hash\b', 'window.APP_HASH()', code)
    code = code.replace('win.history.replaceState(', '(function () {})(')
    if re.search(r'(?<![\w.])(?:win\.|window\.)?location\.(?:href|assign|replace)\b(?! ===)', code.replace('new URL', '')) and naam not in ('app.js',):
        raise SystemExit('losse versie: %s gebruikt location op een manier die de router niet kent' % naam)
    return code


def bundel(app, uit):
    app, uit = Path(app), Path(uit)
    paginas, scripts = {}, {}
    for p in sorted(app.rglob('*.html')):
        t = p.read_text(encoding='utf-8')
        rel = p.relative_to(app).as_posix()[:-len('index.html')]
        kop, rest = t.split('<body', 1)
        attrs, lijf = rest.split('>', 1)
        namen = [re.sub(r'^(?:\.\./)*|\?.*$', '', s) for s in re.findall(r'<script src="([^"]+)" defer></script>', kop)]
        for n in namen:
            scripts.setdefault(n, _script(n, (app / n).read_text(encoding='utf-8')))
        paginas[rel] = {'t': html.unescape(re.search(r'<title>(.*?)</title>', kop).group(1)), 's': re.search(r'data-scherm="([^"]*)"', attrs).group(1),
                        'd': int(re.search(r'data-diepte="(\d+)"', attrs).group(1)), 'b': lijf.rsplit('</body>', 1)[0].strip(), 'j': namen}
    css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode((app / m.group(1)).read_bytes()).decode(),
                 (app / 'app.css').read_text(encoding='utf-8'))
    icoon = 'data:image/svg+xml;base64,' + base64.b64encode((app / 'icoon.svg').read_bytes()).decode()
    uit.parent.mkdir(parents=True, exist_ok=True)
    uit.write_text('\n'.join([
        '<!DOCTYPE html>', '<html lang="nl">', '<head>', '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        '<meta http-equiv="Content-Security-Policy" content="%s">' % CSP, '<meta name="robots" content="noindex">',
        '<meta name="referrer" content="no-referrer">', '<meta name="theme-color" content="#036b66">',
        '<title>%s</title>' % html.escape(paginas['']['t']), '<link rel="icon" href="%s">' % icoon, '<style>%s</style>' % css.replace('</', '<\\/'), '</head>',
        '<body data-scherm="lijst" data-diepte="0"><p>Deze app werkt met JavaScript. Zie je dit langer dan een paar tellen? Open het bestand dan in een gewone browser.</p>',
        '<script>var PAGINAS = %s;\nvar SCRIPTS = %s;%s</script>' % (_js(paginas), _js(scripts), ROUTER), '</body>', '</html>', '']), encoding='utf-8')
    return len(paginas)
