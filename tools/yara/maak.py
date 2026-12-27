#!/usr/bin/env python3
"""Maakt "Opnieuw, Yara" (Route 18, eigen adres route-18-yara/) uit tools/yara/. Raakt geen andere les en geen ander sjabloon aan.

  python3 tools/yara/maak.py            lesdata, motor en docentblad; daarna: python3 tools/lesfabriek/build_all.py route-18-yara
  python3 tools/yara/maak.py --check    schrijft niets; fout als een gemaakt bestand niet gelijk is aan wat hier uitkomt

Schrijft: tools/lesfabriek/src/lesdata/route-18-yara.json, tools/lesfabriek/src/engine/route-18-yara.html.tpl, de sleutel in pages.json (als hij er
nog niet staat), route-18-yara/docent-a4.html en route-18-yara/stemscript.html. De start- en eindcheck, de bronnen en het strookje komen byte voor byte
uit de lesdata van versie 1.3b (route-18-cycli.json); e18log.js en e18qr.js zijn gelijk aan die in de motor van 1.3b (controle.py stap 1)."""
import base64, hashlib, html, json, os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HIER, '..', '..')); SRC = os.path.join(REPO, 'tools', 'lesfabriek', 'src')
sys.path.insert(0, HIER)
import inhoud as I  # noqa: E402
import docentblad  # noqa: E402

VERSIE = 'yara-1.1'
WIJZIGINGEN = [dict(v='yara-1.1', date='2026-12-27', text='Na een onafhankelijke keuring: de laatste dag telt mee voor een heel jaar, vroeg aanmelden is meer waard dan op de laatste dag, het bedrag en de voorwaarde van 10 jaar staan in beeld, snelle tweetallen maken een val voor de klas.'), dict(v='yara-1.0', date='2026-12-26', text='Eerste versie van "Opnieuw, Yara": Route 18 als tijdlus, met het klasjaar op het bord en de eigen dag. Concept, eerst een speeltest (docs/pilot-afwijkingen.md).')]
JS = ['e18log.js', 'e18qr.js', 'regels.js', 'beeld.js', 'geluid.js', 'kern.js', 'spel.js', 'eigen.js', 'bord.js', 'docent.js', 'start.js']
CSS = ['letters.css', 'stijl.css']
lees = lambda *p: open(os.path.join(*p), encoding='utf-8').read()


def stemregels():
    """Alle in te spreken zinnen: [id, zin, geschatte seconden]. De naam van het bestand is <id>.mp3 in route-18-yara/stem/."""
    uit = [[f'briefje-{k}', f"{I.TXT['brief']['aanhef']} {v[0]} {v[1]}"] for k, v in I.BRIEFJES.items()] + [[k, v] for k, v in I.STEM_LOS.items()]
    return [[k, z, round(len(z.split()) / 2.3 + .6)] for k, z in uit]


def lesdata():
    B = json.load(open(os.path.join(SRC, 'lesdata', 'route-18-cycli.json'), encoding='utf-8'))
    q = lambda *r: [dict(id=a, short=b) for a, b in r]
    kamers = {
        'z3-aanmelden': ('Aanmelden', q(('y1-mbo', 'Mbo: dag en deur'), ('y1-fix', 'Numerus fixus: dag en deur'), ('y1-bach', 'Andere bachelor: dag en deur'))),
        'z2-beginnen': ('Het eerste jaar', q(('y2-snel', 'Aanmelden, uit het hoofd'), ('y2-mail', 'De oefenmail'), ('y2-stop', 'Op tijd stoppen'), ('y2-nieuw', 'Geen nieuwe beurs in dat jaar'), ('y2-uit', 'Beurs en reisproduct zelf stoppen'), ('y2-geld', 'De lening'))),
        'z1-kiezen': ('Kiezen', q(('y3-r1', 'Havo en de universiteit'), ('y3-r2', 'Vwo en het mbo'), ('y3-r3', 'Mbo 4 en de universiteit'))),
        'z4-kijken': ('Kijken', q(('y3-k1', 'Eerste vrije dag'), ('y3-k2', 'Tweede vrije dag'), ('y3-k3', 'Derde vrije dag'))),
    }
    rooms = [dict(id=R['id'], title=kamers[R['id']][0], digit=R['digit'], remember=R['remember'], questions=kamers[R['id']][1]) for R in B['rooms']]
    dagen = lambda k: {s: [{a: b for a, b in d.items() if a != 'j'} for d in k[s]] for s in 'AB'}
    zonder = lambda r: [{a: b for a, b in x.items() if not a.startswith('_')} for x in r]
    X, DOE = B['v13']['transfer'], B['cycli']['doe']
    eigen = dict(I.EIGEN, route=dict(q=DOE['qRoute'], o=DOE['routes']), fix=dict(q=DOE['qFix'], sub=DOE['fixHelp'], o=DOE['fix']), jaar=dict(q=DOE['qYear'], o=X['years']), dagen=X['dates'], sleutel=X['key'], waarom=DOE['why'], past=X['past'],
                 zacht=dict(soft=DOE['softH'], softPast=DOE['softPast'], gap=DOE['gapH'], nog=DOE['nogH']), agendaT=DOE['cal'], agendaOpen=DOE['calOpen'],
                 stappen={
                     'mbo': dict(do=B['v13']['doe']['look']['mbo'], url=DOE['steps']['mbo']['url'], ga='Naar een open dag of meeloopdag van een mbo-school', zoek='Verder zoeken naar een open dag van een mbo-school'),
                     'hbo': dict(do=DOE['steps']['hbo']['do'], url=DOE['steps']['hbo']['url'], ga=DOE['steps']['hbo']['go'], zoek='Verder zoeken naar een open dag of meeloopdag van een hogeschool'),
                     'uni': dict(do=DOE['steps']['uni']['do'], url=DOE['steps']['uni']['url'], ga=DOE['steps']['uni']['go'], zoek='Verder zoeken naar een meeloopdag of proefstudeerdag'),
                     'gap': dict(do=DOE['steps']['gap']['do'], url=DOE['steps']['gap']['url'], ga=DOE['steps']['gap']['go'], zoek='Verder zoeken naar een open dag'),
                     'nog': dict(do=DOE['steps']['nog']['do'], url=DOE['steps']['nog']['url'], ga=DOE['steps']['nog']['go'], zoek='Verder zoeken naar een open dag om rond te kijken')})
    yara = dict(_bron=dict(briefjes=I.BRIEFJES_BRON, klas=I.KLAS_BRON, klop=I.KLOP_BRON, kal='15 januari roFixus, 1 april roMboAanmelden, 1 mei roDeadline en skAanmelden. Weekdagen nagerekend door controle.py.',
                          kal2='duoEerstejaars. Bedragen: DUO, Bedragen (gelezen 23 december 2026), zie cycli.prijs._bron in versie 1.3b; nagerekend door controle.py. De les noemt 1 februari zelf nooit als dag om te stoppen.',
                          deel3='roDiplomas, kmHavoVwo, skPropedeuse, skMboHbo, skActiviteiten, skProefstuderen.', mail='duoFraude.', eigen='Zelfde teksten, data en adressen als stap 3 van versie 1.3b (v13.transfer, cycli.doe).', sami={s: {x['id']: x['_bron'] for x in I.SAMI[s]} for s in 'AB'}),
                dromen=I.DROMEN, wensen=I.WENSEN, kal=dagen(I.KAL), kal2=dagen(I.KAL2), niet=I.NIET_GESTOPT, doorgelopen=I.DOORGELOPEN, ld=I.LD, ld2=I.LD2, snel=I.SNEL, mail=I.MAIL, mailMis=I.MAIL_MIS, mailRaak=I.MAIL_RAAK, briefjes=I.BRIEFJES,
                sporen=I.SPOREN, kijk=I.KIJK, deel3=I.DEEL3, sami={s: zonder(I.SAMI[s]) for s in 'AB'}, samiT=I.SAMI_TXT, lina=dict(I.LINA, kal=dagen({'A': I.LINA['kal'], 'B': I.LINA['kal']})['A']), levens=I.LEVENS, giften=I.GIFTEN, spoorlevens=I.SPOORLEVENS, kijklevens=I.KIJKLEVENS, val=I.VAL, klas=I.KLAS, klop=I.KLOP, txt=I.TXT, vormen=I.VORMEN, klasT=I.KLASTXT, eigen=eigen, bord=I.BORD, docent=I.DOCENT,
                stem=dict(map='stem/', klaar=I.STEM_KLAAR), bedragJaar='bedragen 2026-2027',
                tijd=dict(delen=[420, 780, 1080], laat=330, klas=1440, eind=1860, eigen=2070, klop=2460, slot=2580, les=2700))
    return dict(slug='route-18', title='Route 18', lead='Yara beleeft steeds dezelfde maandag. Help haar jaar heel te houden: kiezen, kijken, aanmelden en beginnen. Daarna zoek je je eigen dag.',
                fictional=B['fictional'], minutes=18, variant='basis', checked=B['checked'], validUntil=B['validUntil'], check=B['check'], rooms=rooms, kast=dict(order=B['kast']['order']), slip=B['slip'], startLine=B['startLine'],
                sources=B['sources'], lessonVersion=VERSIE, changes=WIJZIGINGEN, yara=yara)


HOOFD = '''<!doctype html>
<!-- Route 18, Opnieuw Yara (concept): gemaakt door tools/yara/maak.py uit tools/yara/motor/. Niet met de hand wijzigen. -->
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'sha256-@@E18_CSP@@'; style-src 'sha256-%(css)s'; font-src data:; img-src data:; media-src 'self'; connect-src https://script.google.com https://script.googleusercontent.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="description" content="@@E18_DESC@@">
<meta name="e18-title" content="@@E18_TITLE@@">
<title>@@E18_TITLE@@ · Opnieuw, Yara · Escape 18</title>%(icoon)s
<style>%(stijl)s</style>
<script src="../config.js"></script>
</head>
<body>
<main id="app"><p class="e18-loading" role="status">Laden…</p></main>
<noscript><p>Deze les werkt alleen met JavaScript aan. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></noscript>
<script>window.E18_BUILD={"version":"@@E18_BUILD@@"};
window.E18_LESSON=@@E18_LESSON@@;
%(js)s</script>
</body>
</html>
'''


def motor():
    stijl = '\n'.join(lees(HIER, 'motor', f).strip() for f in CSS); js = '\n'.join(lees(HIER, 'motor', f).strip() for f in JS) + '\n'
    if '</script' in js or '<' + '/style' in stijl: raise SystemExit('sluittag in motor')
    oud = lees(SRC, 'engine', 'route-18-cycli.html.tpl'); icoon = re.search(r'<link rel="icon"[^>]+>', oud).group(0)
    h = base64.b64encode(hashlib.sha256(stijl.encode('utf-8')).digest()).decode()
    return HOOFD % dict(css=h, icoon=icoon, stijl=stijl, js=js)


def stemscript(D):
    rij = ''.join(f'<tr><td>{html.escape(k)}.mp3</td><td>{html.escape(z)}</td><td>{s} s</td></tr>' for k, z, s in stemregels())
    return f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Stemscript · Opnieuw, Yara</title><link rel="stylesheet" href="docent-a4.css"></head><body class="stem">
<h1>Stemscript: Yara</h1>
<p>Voor een echte jongere met een telefoon. Yara is 17, droog en een beetje moe van al die maandagen. Niet acteren: gewoon zeggen, alsof je het tegen een vriend zegt.</p>
<ol><li>Neem op in een kleine kamer met gordijnen of een kast vol kleren. Telefoon op een handbreedte afstand.</li><li>Eén opname per regel. Een halve seconde stilte ervoor en erna. Verspreek je je? Zeg de hele regel opnieuw.</li><li>Zeg "DUO" als "duo". Zeg "numerus fixus" rustig.</li><li>Sla op als mp3 (mono, 64 kbit) met precies de naam uit de tabel, in de map route-18-yara/stem/.</li><li>Zet de naam (zonder .mp3) in STEM_KLAAR in tools/yara/inhoud.py en bouw de les opnieuw. Wat er niet staat, blijft stil: de zin staat altijd op het scherm.</li></ol>
<table><thead><tr><th>Bestand</th><th>Precies deze zin</th><th>Ongeveer</th></tr></thead><tbody>{rij}</tbody></table>
<p class="small">Samen {len(stemregels())} regels, ongeveer {round(sum(s for _, _, s in stemregels()) / 60)} minuten. Vraag wie inspreekt, en bij iemand onder de 18 ook een ouder, vooraf om toestemming.</p>
</body></html>
'''


def main():
    check = '--check' in sys.argv; L = lesdata(); fout = []
    uit = {os.path.join(SRC, 'lesdata', 'route-18-yara.json'): json.dumps(L, ensure_ascii=False, indent=1) + '\n', os.path.join(SRC, 'engine', 'route-18-yara.html.tpl'): motor(),
           os.path.join(REPO, 'route-18-yara', 'docent-a4.html'): docentblad.pagina(L), os.path.join(REPO, 'route-18-yara', 'docent-a4.css'): docentblad.CSS, os.path.join(REPO, 'route-18-yara', 'stemscript.html'): stemscript(L)}
    for pad, tekst in uit.items():
        m = re.search('[\u2013\u2014]', re.sub(r'base64,[A-Za-z0-9+/=]+', '', tekst))
        if m and 'yara' in pad and not pad.endswith('.json'): fout.append('gedachtestreepje in ' + os.path.relpath(pad, REPO) + ': ' + tekst[max(0, m.start() - 40):m.start() + 20])
        if check:
            if not os.path.exists(pad) or lees(pad) != tekst: fout.append('niet gelijk: ' + os.path.relpath(pad, REPO))
        else:
            os.makedirs(os.path.dirname(pad), exist_ok=True); open(pad, 'w', encoding='utf-8').write(tekst); print(os.path.relpath(pad, REPO), len(tekst))
    if re.search('[\u2013\u2014]', json.dumps(L['yara'], ensure_ascii=False)): fout.append('gedachtestreepje in de lesdata')
    p = os.path.join(SRC, 'pages.json'); man = json.load(open(p, encoding='utf-8'))
    if 'route-18-yara' not in man and not check:
        man['route-18-yara'] = {'engine': 'route-18-yara.html.tpl', 'build': '', 'data_sha1': '', 'engine_sha1': ''}
        open(p, 'w', encoding='utf-8').write(json.dumps(dict(sorted(man.items())) if list(man) == sorted(man) else man, ensure_ascii=False, indent=1) + '\n')
    if fout: raise SystemExit('\n'.join(fout))
    print('maak: OK')


if __name__ == '__main__':
    main()
