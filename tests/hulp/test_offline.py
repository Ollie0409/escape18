"""Tests voor offline lezen en de verouderingsbalk: hulp/sw.js, hulp/app.js en hulp/manifest.webmanifest.

Service workers werken niet op file://. Daarom testen we hier de logica in node met nagebootste browserdelen.
Een echte offline-test in een browser vraagt een lokale server; die starten we in deze tests niet.

  python3 -m unittest discover -s tests/hulp -v
"""
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HULP = REPO / 'hulp'
VOORBEELD = HULP / 'voorbeeld-inhoud'
sys.path.insert(0, str(REPO / 'tools'))
import hulp_build  # noqa: E402

VANDAAG = '2026-12-12'

HARNAS = r"""
const vm = require('vm'), fs = require('fs');
const [swPad, wacht] = process.argv.slice(2);
const ORIGIN = 'https://site.nl';
function maakResp(body, extra) {
  const r = Object.assign({ok: true, type: 'basic', redirected: false, body}, extra || {});
  r.clone = () => maakResp(body, extra);
  r.blob = () => Promise.resolve(body);
  return r;
}

function sw(opties) {
  const caches = new Map(opties.oud || []);
  const log = {fetches: [], afgemeld: false, geclaimd: false, skip: false};
  const luisteraars = {};
  const self = {
    location: new URL(ORIGIN + '/hulp/sw.js'),
    addEventListener: (t, f) => { luisteraars[t] = f; },
    skipWaiting: () => { log.skip = true; return Promise.resolve(); },
    clients: {claim: () => { log.geclaimd = true; return Promise.resolve(); }},
    registration: {unregister: () => { log.afgemeld = true; return Promise.resolve(true); }},
  };
  const sleutel = r => new URL(r.url || r, self.location.href).href;
  function cacheVan(naam) {
    if (!caches.has(naam)) caches.set(naam, new Map());
    const m = caches.get(naam);
    return {
      match: r => Promise.resolve(m.get(sleutel(r))),
      put: (r, a) => { m.set(sleutel(r), a); return Promise.resolve(); },
    };
  }
  function Response(body, init) { this.body = 'schoon:' + body; this.ok = true; this.type = 'default'; this.redirected = false; this.init = init; }
  Response.error = () => ({fout: true});
  const ctx = {
    self, URL, Promise, setTimeout, clearTimeout, console, Response,
    caches: {open: n => Promise.resolve(cacheVan(n)), keys: () => Promise.resolve([...caches.keys()]),
             delete: n => Promise.resolve(caches.delete(n))},
    Request: function (u, o) { this.url = new URL(u, self.location.href).href; this.method = 'GET'; this.mode = 'cors'; this.o = o; },
  };
  ctx.fetch = r => { const u = r.url || r; log.fetches.push(u); return opties.net(u); };
  let src = fs.readFileSync(swPad, 'utf8').replace('var WACHT = 3000;', 'var WACHT = ' + wacht + ';');
  vm.runInNewContext(src, ctx);
  function event(t, extra) {
    let p = null, antwoord = null;
    const e = Object.assign({waitUntil: x => { p = x; }, respondWith: x => { antwoord = x; }}, extra || {});
    luisteraars[t](e);
    return {p: p || Promise.resolve(), antwoord};
  }
  return {caches, log, event, ctx};
}

const traag = (a, ms) => new Promise(k => setTimeout(() => k(a), ms));
const nav = (pad, m = 'GET') => ({request: {url: ORIGIN + pad, method: m, mode: 'navigate'}});
const sub = pad => ({request: {url: pad.startsWith('http') ? pad : ORIGIN + pad, method: 'GET', mode: 'no-cors'}});
const body = async x => { const a = await x; return a && (a.body || a); };

(async () => {
  const uit = {};
  // installeren: de startpagina komt via een doorverwijzing, en een letterbestand ontbreekt
  let w = sw({net: u => {
    if (u.endsWith('/AtkinsonHyperlegible-700-normal-2.woff2')) return Promise.resolve(maakResp('404', {ok: false}));
    return Promise.resolve(maakResp('net:' + u, u === ORIGIN + '/hulp/' ? {redirected: true} : {}));
  }, oud: [['18hulp-oud', new Map()], ['ander-cache', new Map()]]});
  await w.event('install').p;
  const naam = [...w.caches.keys()].find(k => k.startsWith('18hulp-') && k !== '18hulp-oud');
  uit.naam = naam;
  uit.inCache = [...w.caches.get(naam).keys()].sort();
  uit.startpagina = w.caches.get(naam).get(ORIGIN + '/hulp/').body;
  uit.skip = w.log.skip;
  await w.event('activate').p;
  uit.naActiveren = [...w.caches.keys()].sort();
  uit.geclaimd = w.log.geclaimd;
  const css = uit.inCache.find(k => k.includes('/hulp/hulp.css?v='));
  // pagina: netwerk werkt; opgeslagen zonder zoekdeel
  w.ctx.fetch = u => Promise.resolve(maakResp('net:' + (u.url || u)));
  uit.netOk = await body(w.event('fetch', nav('/hulp/brief/voorbeeld-incasso/?fbclid=1')).antwoord);
  await traag(0, 10);
  uit.sleutelsMetZoekdeel = [...w.caches.get(naam).keys()].filter(k => k.includes('?') && !k.includes('?v='));
  // pagina: doorverwijzing van de server gaat ongewijzigd door
  w.ctx.fetch = () => Promise.resolve(maakResp('', {type: 'opaqueredirect', ok: false}));
  uit.doorverwijzing = (await w.event('fetch', nav('/hulp/oud/')).antwoord).type;
  // pagina: geen netwerk, wel in cache (ook met zoekdeel)
  w.ctx.fetch = () => Promise.reject(new Error('offline'));
  uit.offline = await body(w.event('fetch', nav('/hulp/gratis-hulp/?utm_source=x')).antwoord);
  // pagina: geen netwerk, niet in cache
  uit.offlineOnbekend = await w.event('fetch', nav('/hulp/bestaat-niet/')).antwoord;
  // pagina: netwerk traag, dan de cache
  w.ctx.fetch = u => traag(maakResp('laat:' + u), 400);
  uit.traag = await body(w.event('fetch', nav('/hulp/')).antwoord);
  // pagina: traag, niet in cache, daarna faalt het netwerk
  w.ctx.fetch = () => traag(0, 200).then(() => { throw new Error('weg'); });
  uit.traagOnbekend = await w.event('fetch', nav('/hulp/nergens/')).antwoord;
  // pagina: netwerk geeft 404, dan de cache
  w.ctx.fetch = () => Promise.resolve(maakResp('404', {ok: false}));
  uit.fout404 = await body(w.event('fetch', nav('/hulp/checklist/')).antwoord);
  // eigen subbestand met de juiste versie komt uit de cache, ook zonder netwerk
  w.ctx.fetch = () => Promise.reject(new Error('offline'));
  uit.css = await body(w.event('fetch', sub(css)).antwoord);
  uit.font = await body(w.event('fetch', sub('/assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2')).antwoord);
  // een nieuwe versie (?v=anders) komt nooit uit de oude cache
  w.ctx.fetch = u => Promise.resolve(maakResp('net:' + (u.url || u)));
  uit.nieuweVersie = await body(w.event('fetch', sub('/hulp/hulp.css?v=anders')).antwoord);
  // vreemde bestanden en POST: de worker bemoeit zich er niet mee
  uit.vreemd = w.event('fetch', sub('https://ander.nl/hulp/x.js')).antwoord;
  uit.buitenScope = w.event('fetch', sub('/lessen/index.html')).antwoord;
  uit.post = w.event('fetch', nav('/hulp/', 'POST')).antwoord;
  console.log(JSON.stringify(uit));
})().catch(f => { console.error(f); process.exit(1); });
"""

NOOD = r"""
const vm = require('vm'), fs = require('fs');
const [swPad] = process.argv.slice(2);
const caches = new Map([['18hulp-a', 1], ['18hulp-b', 1], ['ander-cache', 1]]);
const log = {afgemeld: false, fetches: 0, claim: false};
const luis = {};
const self = {location: new URL('https://site.nl/hulp/sw.js'), addEventListener: (t, f) => { luis[t] = f; },
  skipWaiting: () => Promise.resolve(),
  clients: {claim: () => { log.claim = true; return Promise.resolve(); }},
  registration: {unregister: () => { log.afgemeld = true; return Promise.resolve(true); }}};
const ctx = {self, URL, Promise, setTimeout, clearTimeout,
  caches: {open: () => Promise.resolve({put: () => Promise.resolve()}),
           keys: () => Promise.resolve([...caches.keys()]), delete: n => Promise.resolve(caches.delete(n))},
  Request: function (u) { this.url = u; }, fetch: () => { log.fetches++; return Promise.reject(new Error('mag niet')); }};
vm.runInNewContext(fs.readFileSync(swPad, 'utf8'), ctx);
(async () => {
  let p; luis.install({waitUntil: x => { p = x; }}); await p;
  luis.activate({waitUntil: x => { p = x; }}); await p;
  let geantwoord = false;
  luis.fetch({request: {url: 'https://site.nl/hulp/', method: 'GET', mode: 'navigate'}, respondWith: () => { geantwoord = true; }});
  console.log(JSON.stringify({caches: [...caches.keys()], ...log, geantwoord}));
})();
"""

APP = r"""
const vm = require('vm'), fs = require('fs');
const [pad, protocol, vandaag, geldig] = process.argv.slice(2);
const log = {register: [], unregister: [], gewist: [], load: null};
const balk = {hidden: true, getAttribute: () => geldig};
const RealDate = Date;
function NepDate() { return new RealDate(vandaag + 'T12:00:00'); }
const ctx = {
  URL, Promise,
  Date: NepDate,
  location: {protocol, hostname: 'site.nl'},
  document: {getElementById: id => id === 'verouderd' ? balk : null, currentScript: {src: protocol + '//site.nl/hulp/app.js'}},
  navigator: {serviceWorker: {
    register: (u, o) => { log.register.push([u, o.scope]); return Promise.resolve(); },
    getRegistrations: () => Promise.resolve([
      {scope: protocol + '//site.nl/hulp/', unregister() { log.unregister.push(this.scope); }},
      {scope: protocol + '//site.nl/', unregister() { log.unregister.push(this.scope); }}]),
  }},
  caches: {keys: () => Promise.resolve(['18hulp-x', 'ander']), delete: n => { log.gewist.push(n); return Promise.resolve(true); }},
  window: {addEventListener: (t, f) => { log.load = f; }},
};
ctx.window.caches = ctx.caches;
vm.runInNewContext(fs.readFileSync(pad, 'utf8'), ctx);
if (log.load) log.load();
setTimeout(() => { log.balkZichtbaar = !balk.hidden; delete log.load; console.log(JSON.stringify(log)); }, 20);
"""


def node(script, *args):
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / 'h.js'
        f.write_text(script, encoding='utf-8')
        r = subprocess.run(['node', str(f), *map(str, args)], capture_output=True, text=True, timeout=30)
    if r.returncode:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout.strip().splitlines()[-1])


def bouw(tmp, inhoud=VOORBEELD, *extra):
    with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
        code = hulp_build.main(['--inhoud', str(inhoud), '--repo-modus', '--vandaag', VANDAAG, '--html', str(tmp), *extra])
    assert code == 0
    return Path(tmp)


def lijst_en_versie(sw):
    versie = re.search(r"var VERSIE = '([0-9a-f]{12})';", sw).group(1)
    bestanden = json.loads(re.search(r'var BESTANDEN = (\[.*?\]);', sw).group(1))
    letters = json.loads(re.search(r'var LETTERS = (\[.*?\]);', sw).group(1))
    uit = re.search(r'var UIT = (true|false);', sw).group(1)
    return versie, bestanden, uit, letters


@unittest.skipUnless(shutil.which('node'), 'node ontbreekt')
class ServiceWorkerTest(unittest.TestCase):
    def test_lijst_dekt_alle_gebouwde_bestanden(self):
        versie, bestanden, uit, letters = lijst_en_versie((HULP / 'sw.js').read_text(encoding='utf-8'))
        self.assertEqual(uit, 'false')
        av = re.search(r'hulp\.css\?v=([0-9a-f]{10})"', (HULP / 'index.html').read_text(encoding='utf-8')).group(1)
        gebouwd = set()
        for p in HULP.rglob('*'):
            rel = p.relative_to(HULP).as_posix()
            if p.is_file() and not rel.startswith('voorbeeld-inhoud/') and rel != 'sw.js':
                if rel in ('hulp.css', 'app.js', 'checklist.js', 'zoek.js', 'agenda.js', 'gemeente.js'):
                    gebouwd.add('%s?v=%s' % (rel, av))
                else:
                    gebouwd.add('./' if rel == 'index.html' else rel[:-10] if rel.endswith('/index.html') else rel)
        self.assertEqual(set(bestanden), gebouwd)
        for b in bestanden + letters:
            doel = (HULP / b.split('?')[0]).resolve()
            self.assertTrue((doel / 'index.html').exists() if b.endswith('/') else doel.exists(), b)
            self.assertNotRegex(b, r'^(https?:)?//')
        self.assertEqual(len(letters), 2)  # alleen de leesletter; de kopletter is te groot voor offline
        self.assertFalse([b for b in letters if 'Archivo' in b])
        self.assertTrue(all(b.startswith('../assets/fonts/') for b in letters))

    def test_versie_volgt_de_inhoud(self):
        with tempfile.TemporaryDirectory() as tmp:
            inhoud = Path(tmp) / 'inhoud'
            shutil.copytree(VOORBEELD, inhoud)
            f = inhoud / 'brieven' / 'voorbeeld-incasso.md'
            f.write_text(f.read_text(encoding='utf-8').replace('die nog openstaat', 'die nog open staat', 1), encoding='utf-8')
            a = bouw(Path(tmp) / 'a')
            b = bouw(Path(tmp) / 'b', inhoud)
            c = bouw(Path(tmp) / 'c', VOORBEELD, '--sw-uit')
            va, vb, vc = (lijst_en_versie((x / 'sw.js').read_text(encoding='utf-8'))[0] for x in (a, b, c))
            self.assertEqual(va, lijst_en_versie((HULP / 'sw.js').read_text(encoding='utf-8'))[0])
            self.assertEqual(len({va, vb, vc}), 3)
            # de noodknop geeft app.js een nieuw adres, zodat een oude worker hem niet uit zijn cache haalt
            app = lambda x: re.search(r'app\.js\?v=([0-9a-f]{10})', (x / 'index.html').read_text(encoding='utf-8')).group(1)
            self.assertNotEqual(app(a), app(c))
            self.assertEqual(app(a), app(b))

    def test_gedrag(self):
        r = node(HARNAS, HULP / 'sw.js', 50)
        versie, bestanden, _, letters = lijst_en_versie((HULP / 'sw.js').read_text(encoding='utf-8'))
        self.assertEqual(r['naam'], '18hulp-' + versie)
        self.assertEqual(len(r['inCache']), len(bestanden) + len(letters) - 1, 'een letterbestand ontbrak en mag de rest niet tegenhouden')
        self.assertNotIn('https://site.nl/assets/fonts/AtkinsonHyperlegible-700-normal-2.woff2', r['inCache'])
        self.assertEqual(r['startpagina'], 'schoon:net:https://site.nl/hulp/')
        self.assertTrue(r['skip'])
        self.assertEqual(r['naActiveren'], sorted(['ander-cache', '18hulp-' + versie]))
        self.assertTrue(r['geclaimd'])
        self.assertEqual(r['netOk'], 'net:https://site.nl/hulp/brief/voorbeeld-incasso/?fbclid=1')
        self.assertEqual(r['sleutelsMetZoekdeel'], [])
        self.assertEqual(r['doorverwijzing'], 'opaqueredirect')
        self.assertEqual(r['offline'], 'net:https://site.nl/hulp/gratis-hulp/')
        self.assertEqual(r['offlineOnbekend'], {'fout': True})
        self.assertEqual(r['traag'], 'schoon:net:https://site.nl/hulp/')
        self.assertEqual(r['traagOnbekend'], {'fout': True})
        self.assertEqual(r['fout404'], 'net:https://site.nl/hulp/checklist/')
        self.assertRegex(r['css'], r'^net:https://site\.nl/hulp/hulp\.css\?v=[0-9a-f]{10}$')
        self.assertEqual(r['font'], 'net:https://site.nl/assets/fonts/AtkinsonHyperlegible-400-normal-1.woff2')
        self.assertEqual(r['nieuweVersie'], 'net:https://site.nl/hulp/hulp.css?v=anders')
        for k in ('vreemd', 'buitenScope', 'post'):
            self.assertIsNone(r[k], k)

    def test_noodknop(self):
        with tempfile.TemporaryDirectory() as tmp:
            uit = bouw(Path(tmp) / 'x', VOORBEELD, '--sw-uit')
            versie, bestanden, vlag, letters = lijst_en_versie((uit / 'sw.js').read_text(encoding='utf-8'))
            self.assertEqual((vlag, bestanden, letters), ('true', [], []))
            r = node(NOOD, uit / 'sw.js')
            self.assertEqual(r['caches'], ['ander-cache'])
            self.assertTrue(r['afgemeld'])
            self.assertEqual((r['fetches'], r['claim'], r['geantwoord']), (0, False, False))
            a = node(APP, uit / 'app.js', 'https:', '2026-12-12', '2027-06-30')
            self.assertEqual(a['register'], [])
            self.assertEqual(a['unregister'], ['https://site.nl/hulp/'])
            self.assertEqual(a['gewist'], ['18hulp-x'])


class BalkTest(unittest.TestCase):
    def test_gratis_hulp_linkt_niet_naar_zichzelf(self):
        s = (HULP / 'gratis-hulp' / 'index.html').read_text(encoding='utf-8')
        balk = re.search(r'<div class="balk".*?</div>', s).group(0)
        self.assertNotIn('<a ', balk)
        s = (HULP / 'brief' / 'voorbeeld-incasso' / 'index.html').read_text(encoding='utf-8')
        balk = re.search(r'<div class="balk".*?</div>', s).group(0)
        self.assertIn('<a href="../../gratis-hulp/">gratis hulp</a>', balk)
        self.assertIn('Zoek zelf de officiële site', balk)


@unittest.skipUnless(shutil.which('node'), 'node ontbreekt')
class AppTest(unittest.TestCase):
    def test_balk_en_aanmelden(self):
        a = node(APP, HULP / 'app.js', 'https:', '2027-06-30', '2027-06-30')
        self.assertFalse(a['balkZichtbaar'])
        self.assertEqual(a['register'], [['https://site.nl/hulp/sw.js', 'https://site.nl/hulp/']])
        self.assertEqual((a['unregister'], a['gewist']), ([], []))
        a = node(APP, HULP / 'app.js', 'https:', '2027-07-01', '2027-06-30')
        self.assertTrue(a['balkZichtbaar'])

    def test_niet_aanmelden_zonder_https(self):
        a = node(APP, HULP / 'app.js', 'http:', '2027-07-01', '2027-06-30')
        self.assertEqual(a['register'], [])
        self.assertTrue(a['balkZichtbaar'])


class ManifestTest(unittest.TestCase):
    def test_manifest(self):
        m = json.loads((HULP / 'manifest.webmanifest').read_text(encoding='utf-8'))
        self.assertEqual((m['start_url'], m['scope'], m['lang']), ('./', './', 'nl'))
        for i in m['icons']:
            self.assertTrue((HULP / i['src']).exists())
        for t in hulp_build.STREEPJES:
            self.assertNotIn(t, json.dumps(m, ensure_ascii=False))


if __name__ == '__main__':
    unittest.main()
