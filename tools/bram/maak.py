#!/usr/bin/env python3
"""Maakt alles van "Stuur Bram" (Route 18, concept, eigen adres route-18-bram/) uit één bron.

  python3 tools/bram/maak.py            schrijft lesdata, motor, bordbestanden, docent-A4, reserve op papier en het stemscript; daarna:
  python3 tools/lesfabriek/make.py build route-18-bram      (de pagina zelf, met de versie van de events)
  node tools/bram/pdf.mjs                                   (docent-a4.pdf en kaarten.pdf)
  python3 tools/bram/maak.py --check    schrijft niets, exit 1 als een gemaakt bestand afwijkt van de bron
  python3 tools/bram/maak.py --data     de inhoud als JSON (voor sim.mjs en de tests)

Bron van de inhoud: inhoud.py. Bron van het spel: motor/ (regels, poppen, geluid, spel, haken) en bord/. De motor van de les is die van Route 18 v1.3b
(tools/lesfabriek/src/engine/route-18-cycli.html.tpl, die niet verandert) plus het blok van Bram en de haakjes hieronder; elk anker komt precies één keer voor.
De start- en eindcheck, de bronnen en het strookje komen ongewijzigd uit de lesdata van Route 18; dat controleert dit script.
"""
import base64, copy, hashlib, html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True  # geen __pycache__ in de repo
import inhoud as I  # noqa: E402

LF = os.path.join(REPO, 'tools/lesfabriek/src'); UIT = os.path.join(REPO, 'route-18-bram')
VERSIE, DATUM = 'bram-1.0', '2026-12-26'
lees = lambda *p: open(os.path.join(*p), encoding='utf-8').read()


def stemklaar():
    """Welke stembestanden er al zijn (route-18-bram/stem/<id>.m4a, .mp3 of .webm). Zonder bestand toont het bord alleen de tekst."""
    uit = {}
    for s in I.STEMMEN:
        for e in ('m4a', 'mp3', 'webm'):
            if os.path.exists(os.path.join(UIT, 'stem', f"{s['id']}.{e}")):
                uit[s['id']] = f"stem/{s['id']}.{e}"; break
    return uit


def data():
    return {'zaken': I.ZAKEN, 'laatjes': I.LAATJES, 'bellers': I.BELLERS, 'dubbel': I.DUBBEL, 'oefen': I.OEFEN, 'mail': I.MAIL, 'finaleLaatjes': I.FINALE_LAATJES, 'vaak': I.VAAK,
            'finale': I.FINALE, 'ton': I.TON, 'examen': I.EXAMEN, 'zinnen': I.ZINNEN, 'rangen': I.RANGEN, 'tijd': I.TIJD}


# ---------- lesdata ----------
PLAN_DOCENT = [
    (0, 2, 'Opening', 'Druk op Start. Bram is 19 en begint vandaag aan de balie. Een beller vraagt: wanneer is het pauze? De klas steekt 1 of 2 vingers op; u typt dat cijfer. Bram geeft het door. Laptops blijven dicht. Er zit niets over studeren in.'),
    (2, 6, 'Inloggen en startcheck', 'Tweetallen scannen de QR-code op het bord of openen de link en typen de klascode. Elk tweetal doet de startcheck: vier vragen en een controlevraag. Geef geen hints. Daarna begint de laptop vanzelf met deel 1.'),
    (6, 14, 'Deel 1: kiezen en aanmelden', 'Elk tweetal werkt een eigen Bram in: acht laatjes, tien bellers. Loop rond. Vraagt iemand wat goed is? Zeg: weet je het niet, laat Bram het opzoeken. De laptop stopt vanzelf.'),
    (14, 16, 'Oom Ton', 'Klep half dicht. Oom Ton zegt: alles kan tot 1 mei. Wie dat gelooft, staat op of steekt een hand op. Praat elkaar twintig seconden om. Op drie kiest iedereen opnieuw. Vraag één leerling waarom. Dan pas de uitleg.'),
    (16, 25, 'Deel 2: stoppen en kijken', 'Het bord toont een woord. Tweetallen typen het en gaan door: een nepmail (Oefening), zeven laatjes, elf bellers. Oude vragen komen terug.'),
    (25, 27, 'Nummers', 'Elk tweetal heeft een nummer van drie cijfers. Zij draaien hun scherm; één leerling typt de nummers op het bord. Wie wacht, speelt lastige bellers.'),
    (27, 31, 'Eindcheck', 'De andere vorm: vier vragen en een controlevraag, dan twee tikken over de les. Stil. Er staat nog geen antwoord op het bord.'),
    (31, 36, 'Finale', 'Alle Brams op het bord tegen oom Ton. Vijf bellers. Op NU steekt iedereen 1, 2 of 3 vingers op; roepen mag. Het bord toont wat de Brams eerst zeiden en wat ze nu zeggen. Dat is de nabespreking: vraag waarom dat eerste antwoord logisch leek. Vijf bellers geven vier cijfers: de code. Alle laptops gaan tegelijk bellen.'),
    (36, 43, 'Bram belt jou', 'Elke leerling kiest de eigen route, haalt de eigen laatste dag uit het hoofd en zoekt één echte dag op een echte site. Die dag gaat in de eigen agenda. Halverwege wisselen. Tel de handen en typ het getal. Daarna het examen van Bram: drie datums en de lening, uit het hoofd.'),
    (43, 45, 'Slot', 'Strookje invullen, stembriefje inleveren. Er zit twee minuten speling in.'),
]


def lesdata():
    basis = json.loads(lees(LF, 'lesdata/route-18-cycli.json')); r18 = json.loads(lees(LF, 'lesdata/route-18.json'))
    if json.dumps(basis['check'], ensure_ascii=False) != json.dumps(r18['check'], ensure_ascii=False):
        raise SystemExit('de start- en eindcheck van v1.3b is niet die van Route 18')
    for x in list(I.LAATJES.values()) + [I.MAIL]:
        for b in x['bron']:
            if b not in basis['sources'] or not basis['sources'][b].get('checked'):
                raise SystemExit(f'bron {b} ontbreekt of heeft geen controledatum')
    kamer = {R['id']: R for R in basis['rooms']}; L = {}
    for k in ('slug', 'variant', 'checked', 'validUntil', 'check', 'plan', 'slip', 'sources', 'readAid', 'accuracy', 'bonusLeadSec', 'startLine', 'recallLagSec'):
        L[k] = copy.deepcopy(basis[k])
    L.update({'title': 'Stuur Bram', 'lead': 'Bram is 19 en stagiair. Hij geeft alles door wat jullie zeggen. Alles.', 'minutes': 20, 'guideMin': basis['guideMin'], 'guideAt': [3, 8, 14, 18],
              'fictional': 'Verzonnen zijn Bram, oom Ton en de bellers. De soorten opleidingen bestaan echt. De regels zijn echt; bij elke regel staat de bron.',
              'debrief': ['Eerst zeiden veel Brams iets anders. Waarom leek dat logisch?', 'Welke datum geldt voor jou?'],
              'prologue': {'kicker': 'Route 18', 'title': 'Stuur Bram', 'story': [], 'blocks': [], 'button': 'Start'},
              'lessonVersion': VERSIE, 'changes': [{'v': VERSIE, 'date': DATUM, 'text': 'Concept, eigen adres (afwijking 26): elk tweetal werkt een stagiair in. Vijftien laatjes, bellers in twee sets, een moment met oom Ton, een finale met alle Brams op het bord en een eigen stap. Zelfde start- en eindcheck, zelfde soorten events en zelfde slotcode als Route 18.'}],
              'kast': dict(copy.deepcopy(basis['kast']), paper='De vier cijfers komen uit de finale: kiezen, kijken, aanmelden, stoppen.')})
    rooms = []
    for z in I.ZAKEN:
        R = kamer[z['id']]
        if R['digit'] != z['cijfer']:
            raise SystemExit(f"cijfer van {z['id']} is niet dat van Route 18")
        vragen = [{'id': 'l-' + l, 'type': 'single', 'docs': [], 'prompt': I.LAATJES[l]['vraag'], 'short': f"{I.LAATJES[l]['naam']}: {I.LAATJES[l]['vraag']}", 'options': [[f'b{i}', b['t']] for i, b in enumerate(I.LAATJES[l]['b'])] + [['zoek', 'Zoek het op']], 'correct': 'b0', 'explain': I.LAATJES[l]['regel'], 'sources': I.LAATJES[l]['bron']} for l in z['laatjes']]
        rooms.append({'id': z['id'], 'title': z['naam'], 'where': '', 'intro': 'Kies per vraag het briefje dat Bram krijgt.', 'docs': {}, 'rules': {'title': 'Regels', 'lines': [[l, I.LAATJES[l]['regel']] for l in z['laatjes']]}, 'questions': vragen, 'digit': z['cijfer'], 'icon': R['icon'],
                      'note': '', 'clue': f"Klaar met dit onderwerp? Het cijfer is {z['cijfer']}.", 'remember': R['remember'], 'teacherNote': R['teacherNote'].replace(' Straks, bij Doe het nu, regelt iedereen er een.', ' Straks, bij Bram belt jou, regelt iedereen er een.'), 'teacherDetail': R['teacherDetail'], 'discuss': R['discuss'], '_bron': R['_bron'], 'v13': {}})
    L['rooms'] = rooms
    T = basis['teacher']
    faq = [q for q in T['faq'] if 'Papierberg' not in q['q'] and 'Ravi' not in q['q']]
    faq.append({'q': 'Tellen de punten van Bram mee?', 'a': 'Nee, niet voor een cijfer. De punten, Zeker of Twijfel en het nummer blijven op de laptop. Er wordt niets van verstuurd.'})
    faq.append({'q': 'Wat staat er in het nummer van drie cijfers?', 'a': 'Alleen hoe vijf laatjes van die Bram begonnen en hoe ze nu zijn. Geen naam, geen klas en geen school.'})
    care = [x.replace('In zaak 2 stoppen oud-leerlingen met hun opleiding.', 'In deel 2 stoppen bellers met hun opleiding.').replace('Zaak 2 is een vooruitblik op het eerste jaar.', 'Deel 2 (stoppen) is een vooruitblik op het eerste jaar.').replace('Kijk dan vooral naar zaak 2.', 'Kijk dan vooral naar stoppen.') for x in T['care']]
    care.insert(0, 'Vraag bij een fout bordje nooit van wie het is. Bram had het fout. Vraag: waarom leek dat logisch?')
    care.insert(1, 'Opstaan mag altijd ook een hand zijn. Niemand hoeft iets te roepen.')
    L['teacher'] = {'audience': ['Voor havo 5 en vwo 6. Concept: nog niet in een klas gebruiken voordat de speeltest gelukt is.', T['audience'][1], 'Mbo, hbo en universiteit staan naast elkaar. De volgorde zegt niets over goed of beter.'],
                    'goal': T['goal'], 'plan': [{'from': a, 'to': b, 'title': t, 'text': x} for a, b, t, x in PLAN_DOCENT],
                    'materials': ['een apparaat per tweetal (laptop of Chromebook)', 'een digibord met de computer erbij (het klasbord: bord.html)', 'één strookje "Mijn volgende stap" per leerling (pilotpakket/route-18-strookje.pdf)', 'de A4 Stuur Bram (docent-a4.pdf)', 'twee keer de reserve op papier (kaarten.pdf)'],
                    'tip': 'Een tweetal dat op Zeker tikt, laat Bram zijn briefje door de megafoon roepen: goed telt zwaarder en fout ook. Een slechte ronde telt als 0, dus niemand eindigt onder nul. Te veel geluid? Druk op het klasbord op S: dan vraagt het bord alle laptops om stil te zijn.',
                    'care': care, 'faq': faq, 'closing': T['closing'], 'timers': T['timers'], 'start': ['Open het klasbord op de computer van het digibord.', 'Tweetallen scannen de QR-code, of openen de link en typen de klascode.', 'Na de startcheck begint elke laptop vanzelf.'],
                    'answers': {'head': ['Onderwerp', 'Laatje', 'Goed briefje', 'Waarom'], 'format': 'text', 'rows': [[str(n + 1), I.LAATJES[l]['naam'], I.LAATJES[l]['b'][0]['t'], I.LAATJES[l]['regel']] for n, z in enumerate(I.ZAKEN) for l in z['laatjes']]}}
    v = basis['v13']; L['v13'] = {'_note': 'Alleen wat deze les gebruikt: de doelen, de eigen aanmelddatum (transfer) en de adressen.', 'goals': v['goals'], 'transfer': json.loads(re.sub(r' Dat is regel \d van zaak \d\.', '', json.dumps(v['transfer'], ensure_ascii=False))), 'plan': v['plan'], 'doe': {'links': v['doe']['links']}, '_bron': {k: x for k, x in v['_bron'].items() if k.startswith(('transfer', 'goals'))}, 'build': 'bram'}
    doe = copy.deepcopy(basis['cycli']['doe'])
    doe.update({'_note': 'De eigen stap van versie 1.3b (route, eigen datum uit het hoofd, een echte dag op een echte site, agendabestand). Er wordt niets verstuurd.', 'step': 'Bram belt jou', 'h': 'Bram belt jou: één echte stap', 'lead': ['Je maatje kijkt mee, of doet het op de eigen telefoon.', 'Je maatje is klaar. Nu jij.']})
    L['cycli'] = {'_note': 'Alleen wat de motor nodig heeft: vier onderwerpen, het bord en de eigen stap. Het spel staat in bram.', 'board': 'bord.html', 'missions': [{'sec': 240, 'steps': []} for _ in rooms], 'doe': doe, 'groei': basis['cycli']['groei']}
    L['bram'] = dict({'_uitleg': 'Gemaakt door tools/bram/maak.py uit tools/bram/inhoud.py. Bron per laatje in bron (sleutels van sources). Personen en reacties zijn verzonnen.'}, **data())
    L['_bron'] = {'_uitleg': 'Geen nieuw feit: elke regel is er een uit Route 18 v1.2 en v1.3b (zaak 1 tot en met 4 en de nepmail), met dezelfde bronnen. Alle bronnen zijn gelezen op of voor 26 december 2026; de controledatum staat bij de bron.',
                  'bellers': 'Dagen tussen de datum van de beller en de uiterste datum rekent regels.js uit (studiejaar 2026-2027). 15 januari 2027 is een vrijdag, 1 mei 2027 een zaterdag: test/inhoud.test.mjs rekent dat na.'}
    return json.dumps(L, ensure_ascii=False, indent=1) + '\n'


# ---------- motor ----------
JS_NA = '  // ===== Route 18 cycli v1.2 end =====\n'
CSS_VOOR = '/* ===== Route 18 cycli end ===== */'
MODULE_VOOR = '/* Escape 18 topic escape engine.'
HAKEN = [
    ('<title>@@E18_TITLE@@ · Gok, kijk, doe · Escape 18</title>', '<title>@@E18_TITLE@@ · Route 18 · Escape 18</title>'),
    ("'call', 'brief', 'mis'];\n  let runSaved", "'call', 'brief', 'mis', 'bram'];\n  let runSaved"),
    ("'spoed', 'brief', 'mis']; // boss:", "'spoed', 'brief', 'mis', 'bram']; // boss:"),
    ("      if ((d.view === 'brief' || d.view === 'mis') && !(r.cy && Array.isArray(r.cyLock))) continue; // cycli", "      if ((d.view === 'brief' || d.view === 'mis') && !(r.cy && Array.isArray(r.cyLock))) continue; // cycli\n      if (d.view === 'bram' && !(r.br && r.br.v === 1 && r.br.t1)) continue; // Bram"),
    ("    if (d.view === 'brief' || d.view === 'mis') return t('resumeAtRoom'", "    if (d.view === 'bram') return 'bij Bram'; // Bram\n    if (d.view === 'brief' || d.view === 'mis') return t('resumeAtRoom'"),
    ("const html = v === 'brief' ? cyBriefView()", "const html = v === 'bram' ? brView() : v === 'start' && BR ? brViewStart() : v === 'brief' ? cyBriefView()"),
    ("    if (CY) cyPost(v);\n", "    if (CY) cyPost(v);\n    if (BR) brPost(v);\n"),
    ("if (phase === 'start' && CY) cyAfterStart();", "if (phase === 'start' && BR) brNaStart(); else if (phase === 'start' && CY) cyAfterStart();"),
    ("    const r = run(); if (CY && cyRondeOn(r)) return cyRondeView(r); if (CY && r.solo) return cySoloView(r);", "    const r = run(); if (BR && !r.solo) return brNa(r); if (CY && cyRondeOn(r)) return cyRondeView(r); if (CY && r.solo) return cySoloView(r);"),
    ("    if (!CY || !S.run) return; if (S.view === 'boss' && BS", "    if (!CY || BR || !S.run) return; if (S.view === 'boss' && BS"),
    ('href="voorleesscript.html" target="_blank"', 'href="${BR ? \'kaarten.pdf\' : \'voorleesscript.html\'}" target="_blank"'),
    ("      ${cyTeacherCodes()}</section>`;", "      ${BR ? brCodes() : cyTeacherCodes()}</section>`;"),
    ("L.rooms.find(y => y.id === r.room); if (!R || rooms[R.id]) return;", "brRoom(L.rooms.find(y => y.id === r.room) || { questions: [] }); if (!R || !R.id || rooms[R.id]) return;"),
    ("const Q = x.hardest ? R.questions.find(y => y.id === x.hardest) : null", "const Q = x.hardest ? brRoom(R).questions.find(y => y.id === x.hardest) : null"),
]


def style_hash(body):
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


def motor():
    s = lees(LF, 'engine/route-18-cycli.html.tpl'); eerst = lambda x: re.search(r'<style>(.*?)</style>', x, re.S).group(1); oud = style_hash(eerst(s))
    if oud not in s:
        raise SystemExit('CSP heeft de hash van het eerste stijlblok niet')
    M = lambda f: lees(HERE, 'motor', f)
    for a, b in HAKEN:
        n = s.count(a)
        if n != 1:
            raise SystemExit(f'anker {n}x gevonden (moet 1x): {a[:100]}')
        s = s.replace(a, b)
    for a in (JS_NA, CSS_VOOR, MODULE_VOOR):
        if s.count(a) != 1:
            raise SystemExit(f'anker niet precies 1x: {a!r}')
    modules = '/* ===== Route 18 "Stuur Bram": tools/bram/motor/regels.js, poppen.js, geluid.js en spel.js ===== */\n' + ''.join(M(f) for f in ('regels.js', 'poppen.js', 'geluid.js', 'spel.js')) + '/* ===== Route 18 "Stuur Bram": einde van het spel ===== */\n\n'
    s = s.replace(MODULE_VOOR, modules + MODULE_VOOR).replace(JS_NA, JS_NA + M('haken.js'))
    s = s.replace(CSS_VOOR, CSS_VOOR + '\n/* ===== Route 18 "Stuur Bram" begin: tools/bram/motor/spel.css en poppen.css ===== */\n' + M('spel.css') + M('poppen.css') + '/* ===== Route 18 "Stuur Bram" end ===== */')
    s = s.replace(oud, style_hash(eerst(s)))
    kop = '<!-- Route 18 cycli (concept): gemaakt door '
    i = s.index(kop); s = s[:i] + '<!-- Route 18 "Stuur Bram" (concept): gemaakt door tools/bram/maak.py uit tools/lesfabriek/src/engine/route-18-cycli.html.tpl + tools/bram/motor/. Niet met de hand wijzigen. -->' + s[s.index('-->', i) + 3:]
    return s


# ---------- het klasbord ----------
def bord():
    d = {'d': data(), 'klas': I.KLAS, 'plan': I.PLAN, 'stem': stemklaar(), 'url': 'ollie0409.github.io/escape18/route-18-bram/', 'code': ''.join({z['id']: z['cijfer'] for z in I.ZAKEN}[k] for k in ('z1-kiezen', 'z4-kijken', 'z3-aanmelden', 'z2-beginnen'))}
    kop = '/* Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. */\n'
    qr = re.search(r'/\* QR code: byte mode.*?\n\}\)\(typeof window[^\n]*\n', lees(LF, 'engine/route-18-cycli.html.tpl'), re.S).group(0)
    uit = {'bord-data.js': kop + 'window.E18_BRAMBORD = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n', 'bram-qr.js': kop + qr}
    for f in ('regels.js', 'poppen.js', 'geluid.js'):
        uit['bram-' + f] = kop + lees(HERE, 'motor', f)
    uit['bram-poppen.css'] = kop + lees(HERE, 'motor', 'poppen.css')
    for f in ('bord.html', 'bord.css', 'bord.js', 'docent-a4.html', 'papier.css'):
        bron = f + '.tpl' if f.endswith('.html') else f  # .tpl: een bron in tools/ is geen pagina van de site
        if os.path.exists(os.path.join(HERE, 'bord', bron)):
            x = lees(HERE, 'bord', bron); uit[f] = x if f.endswith('.html') else kop + x
    uit['kaarten.html'] = kaarten()
    return uit


def kaarten():
    if not os.path.exists(os.path.join(HERE, 'bord', 'kaarten.py')):
        return ''
    import importlib.util
    sp = importlib.util.spec_from_file_location('kaarten', os.path.join(HERE, 'bord', 'kaarten.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return m.maak(I, html.escape)


def stemscript():
    r = ['# Stemmen voor "Stuur Bram"', '', 'Gemaakt door `tools/bram/maak.py` uit `inhoud.py` (STEMMEN). Niet met de hand wijzigen.', '',
         'Opnemen kan op een telefoon: stille kamer, telefoon op een handbreedte, één regel per bestand, niet overdrijven. Rustig en droog, alsof het echt is.',
         'Zet elk bestand in `route-18-bram/stem/` met precies deze naam (`.m4a`, `.mp3` of `.webm`). Draai daarna `python3 tools/bram/maak.py`. Ontbreekt een bestand, dan toont het bord alleen de tekst: de les werkt hetzelfde.', '',
         '| Bestand | Wie | Waar | Tekst, woord voor woord | Ongeveer |', '| --- | --- | --- | --- | --- |']
    r += [f"| `{s['id']}.m4a` | {s['wie']} | {s['waar']} | {s['tekst']} | {s['sec']} s |" for s in I.STEMMEN]
    n = sum(s['sec'] for s in I.STEMMEN); r += ['', f'Samen {len(I.STEMMEN)} regels, ongeveer {n} seconden. Oom Ton is één stem voor zeven regels. Bram zelf mag een geluid blijven.', '',
                                              'Wie zijn stem geeft, zegt vooraf ja op: deze opname staat op een openbare website en in een openbare map op GitHub. Geen namen van echte leerlingen noemen.', '']
    return '\n'.join(r)


def bestanden():
    uit = {os.path.join(LF, 'lesdata/route-18-bram.json'): lesdata(), os.path.join(LF, 'engine/route-18-bram.html.tpl'): motor(), os.path.join(HERE, 'stemmen.md'): stemscript()}
    uit.update({os.path.join(UIT, k): v for k, v in bord().items() if v})
    return uit


def main(a):
    if '--data' in a:
        print(json.dumps(data(), ensure_ascii=False)); return 0
    B = bestanden()
    if '--check' in a:
        fout = [os.path.relpath(p, REPO) for p, x in B.items() if not os.path.exists(p) or lees(p) != x]
        print('Stuur Bram: ' + ('alles gelijk aan de bron' if not fout else 'wijkt af van de bron: ' + ', '.join(fout))); return 1 if fout else 0
    os.makedirs(UIT, exist_ok=True)
    for p, x in B.items():
        open(p, 'w', encoding='utf-8', newline='').write(x)
    man = os.path.join(LF, 'pages.json'); P = json.loads(lees(man))
    if 'route-18-bram' not in P:
        P['route-18-bram'] = {'engine': 'route-18-bram.html.tpl', 'build': '', 'data_sha1': '', 'engine_sha1': ''}
        open(man, 'w', encoding='utf-8').write(json.dumps(P, ensure_ascii=False, indent=1) + '\n')
    print(f'geschreven: {len(B)} bestanden'); return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
