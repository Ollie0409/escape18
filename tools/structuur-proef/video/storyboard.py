# Structuurproef "Gok, kijk, doe": draaiboek van de klasbriefing van zaak 1 (De routekaart), concept zonder stem.
# Zelfde vorm als het draaiboek van de v1.2-video's (lessen-fun/videos-v12/bouw/tools/storyboard.py):
# per blok (= één stembestand) segmenten met de gesproken tekst (say) en de shots die dan in beeld zijn.
# Tijden in shots: getal = deel van de shot (0..1), '1.2s' = seconden vanaf het begin, 'm1' = begin van het 2e segment, '-2s' = voor het eind.
# Elk feit komt uit zaak 1 van route-18.json (regels r1 tot r5, de kaart, remember en _bron); zie ../zaak1-script.md voor de bron per zin.
# Geen gedachtestreepjes (em of en dash) in stem of beeld: check_script.py controleert dat.

def T(text, at=0, pos=(960, 540), style='pill', color=None, anchor='c', anim=None, until=None, width=None, rot=0):
    d = dict(text=text, at=at, pos=list(pos), style=style, anchor=anchor, rot=rot)
    if color: d['color'] = color
    if anim: d['anim'] = anim
    if until is not None: d['until'] = until
    if width: d['width'] = width
    return d
def MGS(kind, w=1, tr=None, sfx=None, **p):
    return dict(type=kind, p=p, w=w, tr=tr, sfx=sfx or [])
def seg(say, *shots, same=False):
    return dict(say=say, shots=list(shots), same=same)
def block(bid, *segs, tts=None, note='', pause=0):
    return dict(id=bid, segs=list(segs), tts=tts, note=note, pause=pause)

DOORS = [['MBO', ''], ['HBO', 'bachelor'], ['UNIVERSITEIT', 'wo · bachelor']]

ZAAK1 = dict(name='briefing-zaak1', title='Route 18 · briefing zaak 1 · concept zonder stem', wps=2.5, pre=0.15, post=0.25, lead=0.10, hold=1.6, maxdur=150,
  capSize=48, words=True, progress=True, card=None, tr=('push', 0.26), mode='klas', poster=('Z7', 0, 2.6), blocks=[
 block('Z1',
  seg('Zaak 1: de routekaart.', MGS('title', kicker='ZAAK 1 VAN 4', title='DE ROUTEKAART', sub='Wie mag waarheen na school?', kast=True, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep')])),
  seg('In de inbox van mevrouw Bakker staan vragen over routes.', MGS('inbox', plate='DECAAN', sign='Deze week op cursus', counts=[1, 2, 3], sfx=[(0.0, 'zwiep'), (0.36, 'ping'), (0.57, 'ping'), (0.78, 'ping')])),
  seg('Wie mag waarheen na school? Dat leer je nu. Daarna los je het zelf op.', MGS('words', texts=[T('WIE MAG WAARHEEN?', '0.05s', (960, 380), 'l'), T('2 MINUTEN KIJKEN', 'm0+1.6s', (960, 540), 'pilld'), T('DAN JIJ', 'm0+2.6s', (960, 690), 'big', 'y', anim='slam')], tr=('zoom', 0.22), sfx=[('2.7s', 'klap')])),
  note='Opening: zaak, verhaal, wat er komt'),
 block('Z2',
  seg('Na school zijn er drie soorten opleidingen.', MGS('doors', doors=DOORS, show=['m1', 'm1+0.95s', 'm1+1.9s'], bachelor='m2', ladder='m3', sfx=[('m1', 'tik'), ('m1+0.95s', 'tik'), ('m1+1.9s', 'tik'), ('m2+0.1s', 'zwiep'), ('m3+0.2s', 'stempel')])),
  seg('Het mbo. Het hbo. En de universiteit, ook wel wo.', same=True),
  seg('Hbo en universiteit geven een bachelor.', same=True),
  seg('Let op: dit is geen ladder. Geen soort is beter dan een andere.', same=True),
  note='Voortraining: de drie soorten naast elkaar, even hoog. Bron: kaart.plain en kaart.note'),
 block('Z3',
  seg('Welke deur gaat open? Dat hangt af van je diploma.', MGS('keys', doors=DOORS, cards=[['HAVO', [0, 1], 'm1'], ['VWO', [0, 1, 2], 'm2'], ['MBO 4', [1], 'm3']], sfx=[(0.0, 'zwiep'), ('m1+0.1s', 'slot'), ('m2+0.1s', 'slot'), ('m3+0.1s', 'slot')])),
  seg('Met havo mag je naar het mbo en het hbo.', same=True),
  seg('Met vwo staan alle drie open.', same=True),
  seg('En met een mbo 4-diploma mag je naar het hbo.', same=True),
  tts='Welke deur gaat open? Dat hangt af van je diploma. Met havo mag je naar het mbo en het hbo. Met vwo staan alle drie open. En met een mbo vier diploma mag je naar het hbo.',
  note='Regels r1, r2, r3 als deuren die opengaan'),
 block('Z4',
  seg('Gok eerst. Noor heeft straks havo. Ze wil later naar de universiteit. Kan dat ooit?', MGS('guess', kicker='GOK EERST', q='Noor heeft straks havo. Kan ze ooit naar de universiteit?', a=['nee, nooit', 'ja, via een omweg'], count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')])),
  seg('Eén vinger: nee, nooit. Twee vingers: ja, via een omweg. Steek je vingers op!', same=True),
  pause=5.5, note='Gok eerst: de klas steekt 1 of 2 vingers op. Niets wordt verstuurd of geteld. Pauze 5,5 s met aftellen'),
 block('Z5',
  seg('Het is twee.', MGS('guess', kicker='GOK EERST', q='Noor heeft straks havo. Kan ze ooit naar de universiteit?', a=['nee, nooit', 'ja, via een omweg'], reveal=1, tr=('cut', 0), sfx=[('0.1s', 'ding')])),
  pause=1.1, note='Onthulling van de gok: cirkel 2 licht op'),
 block('Z5b',
  seg('Noor kan niet meteen naar de universiteit. Maar er is een omweg.', MGS('route', kicker='DE OMWEG VAN NOOR', pins=[['JUNI', 'havodiploma', 'm1'], ['SEPTEMBER', 'begin aan een hbo-bachelor', 'm2'], ['NA JAAR 1', 'propedeuse gehaald', 'm3'], ['DAARNA', 'universiteit', 'm4']], soms='m5', ask='m6', sfx=[(0.0, 'zwiep'), ('m1+0.1s', 'tik'), ('m2+0.1s', 'tik'), ('m3+0.1s', 'tik'), ('m4+0.1s', 'ding'), ('m5+0.1s', 'stempel')])),
  seg('Stap 1: Noor haalt haar havodiploma.', same=True),
  seg('Stap 2: ze begint aan een hbo-bachelor.', same=True),
  seg('Stap 3: ze haalt haar propedeuse. Dat is het eerste jaar van haar hbo-bachelor, helemaal gehaald.', same=True),
  seg('Dan kan ze soms naar de universiteit, vaak met extra vakken.', same=True),
  seg('Soms, dus niet altijd.', same=True),
  seg('Vraag het vooraf na bij de universiteit.', same=True),
  note='Uitgewerkt voorbeeld (de omweg) met de fout uit de gok weerlegd. Bron: r4, skPropedeuse, kaart.plain'),
 block('Z6',
  seg('Nog een route. Ben je 21 of ouder, maar heb je niet het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.', MGS('words', texts=[T('21+', '0.2s', (960, 330), 'big', 'y', anim='slam'), T('niet het juiste diploma?', 0.38, (960, 520), 's'), T('SOMS: TOELATINGSONDERZOEK', 0.62, (960, 660), 'pill')], tr=('zoom', 0.22), sfx=[('0.25s', 'klap'), (0.63, 'ding-laag')])),
  tts='Nog een route. Ben je eenentwintig of ouder, maar heb je niet het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.',
  note='Regel r5. Bron: roToelating'),
 block('Z7',
  seg('Dit neem je mee: havo, vwo en mbo 4 openen elk meer dan één route. Een omweg via een hbo-propedeuse kan soms ook.', MGS('summary', head='ROUTEKAART · DIT NEEM JE MEE', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('2.6s', 'krijt')])),
  tts='Dit neem je mee: havo, vwo en mbo vier openen elk meer dan één route. Een omweg via een hbo propedeuse kan soms ook.',
  note='Samenvatting (remember van zaak 1). Dit beeld is ook de kaart Terugkijken in de missie'),
 block('Z8',
  seg('Jouw missie: help mevrouw Bakker. Kijk bij elke vraag: welk diploma? Welke soort opleiding? Welke regel past?', MGS('tiles', tiles=[['Diploma?', 'havo, vwo, mbo 4'], ['Soort?', 'mbo, hbo, uni'], ['Regel?', 'welke deur?']], at=['m0+1.3s', 'm0+2.5s', 'm0+3.6s'], sfx=[('m0+1.3s', 'klik'), ('m0+2.5s', 'klik'), ('m0+3.6s', 'klik')])),
  seg('Je hebt vier minuten. Open zaak 1.', MGS('clock', **{'from': 240}, speed=1, texts=[T('MISSIE 1 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jouw missie: help mevrouw Bakker. Kijk bij elke vraag: welk diploma? Welke soort opleiding? Welke regel past? Je hebt vier minuten. Open zaak één.',
  note='Overdracht naar de laptop: de drie stappen van het voorbeeld als aanpak, klok 4:00'),
])

# ---------------------------------------------------------------- zaak 2 tot 4 (20 december 2026)
# Script, bron per zin en waarom: ../zaak2-4-script.md. "Dit neem je mee" komt uit de lesdata (cycli.missions[i].sum): hetzelfde bord als de kaart Terugkijken op de laptop.
import json as _json, os as _os
_CY = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'lesdata', 'cycli.json'), encoding='utf-8'))['cycli']['missions']
def _sum(i): S = _CY[i]['sum']; return dict(head=S['head'], rows=S['rows'], gap=S['gap'])
def _guess(i, **k): G = _CY[i]['guess']; return dict(kicker='GOK EERST', q=G['q'], a=G['a'], **k)
_BASE = dict(wps=2.5, pre=0.15, post=0.25, lead=0.10, hold=1.6, maxdur=150, capSize=48, words=True, progress=True, card=None, tr=('push', 0.26), mode='klas')

ZAAK2 = dict(name='briefing-zaak2', title='Route 18 · briefing zaak 2 · concept zonder stem', poster=('Z8', 0, 2.6), **_BASE, blocks=[
 block('Z1',
  seg('Zaak 2: het archief.', MGS('title', kicker='ZAAK 2 VAN 4', title='HET ARCHIEF', sub='Stoppen in jaar 1: wat kost dat?', kast=True, open=1, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep'), ('0.9s', 'slot')])),
  seg('Oud-leerlingen twijfelen in jaar 1. Wat kost stoppen? Dat leer je nu.', MGS('words', texts=[T('MAP: OUD-LEERLINGEN', '0.05s', (960, 290), 'k'), T("'Ik twijfel of ik stop.'", '0.5s', (960, 450), 'box'), T('WAT KOST STOPPEN?', 'm0+2.3s', (960, 660), 'l', 'y', anim='slam')], tr=('zoom', 0.22), sfx=[('0.5s', 'ping'), ('2.4s', 'klap')])),
  note='Opening: zaak 2, het verhaal (archief van oud-leerlingen), wat er komt'),
 block('Z2',
  seg('Eerst een woord: prestatiebeurs.', MGS('cards', kicker='PRESTATIEBEURS =', plus=True, cards=[['BASISBEURS', '', [], 'm1'], ['AANVULLENDE BEURS', '', [], 'm1+1.0s'], ['REISPRODUCT', '', [], 'm1+2.2s']], h=210, top=310, foot=[['DIPLOMA BINNEN 10 JAAR? DAN EEN GIFT', 'm2+0.2s', 'pill'], ['GIFT: GELD DAT JE NIET TERUGBETAALT', 'm3', 'pilld']], sfx=[('m1', 'tik'), ('m1+1.0s', 'tik'), ('m1+2.2s', 'tik'), ('m2+0.2s', 'ding'), ('m3', 'zwiep')])),
  seg('Dat is je basisbeurs, je aanvullende beurs en je reisproduct samen.', same=True),
  seg('Haal je binnen tien jaar een diploma? Dan wordt het een gift.', same=True),
  seg('Een gift is geld dat je niet terugbetaalt.', same=True),
  tts='Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct samen. Haal je binnen tien jaar een diploma? Dan wordt het een gift. Een gift is geld dat je niet terugbetaalt.',
  note='Voortraining: prestatiebeurs en gift. Bron: infoblad.plain (duoGift, duoEerstejaars)'),
 block('Z3',
  seg('Gok eerst. Fenna zit in jaar 1 en twijfelt. Het is december. Ze wil tot de zomer wachten met stoppen.', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(1))),
  seg('Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja. Steek je vingers op!', same=True),
  pause=5.5, note='Gok eerst (misvatting: wanneer je stopt maakt niet uit). Niets wordt verstuurd of geteld'),
 block('Z4',
  seg('Het is twee.', MGS('guess', reveal=1, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(1))),
  pause=1.1, note='Onthulling'),
 block('Z5',
  seg('Stop je in jaar 1, en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar toch een gift.', MGS('stappen', kicker='DE 1-FEBRUARIREGEL', rows=[['PUNT 1', 'Nog nooit prestatiebeurs voor hbo of universiteit', '', 'm1'], ['PUNT 2', 'Je studiefinanciering stopt vóór 1 februari', '', 'm2'], ['PUNT 3', 'Niet opnieuw prestatiebeurs in hetzelfde studiejaar', '', 'm3']], verdict=['ALLE DRIE? DAN EEN GIFT', '-1.3s', 'ok'], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('-1.2s', 'stempel')])),
  seg('Eén: je kreeg nog nooit prestatiebeurs voor hbo of universiteit.', same=True),
  seg('Twee: je studiefinanciering stopt vóór 1 februari.', same=True),
  seg('Drie: je krijgt in hetzelfde studiejaar niet opnieuw prestatiebeurs.', same=True),
  note='De regel als lijst met drie punten. Bron: infoblad b2 tot b5 (duoEerstejaars, skFeb, wsf510)'),
 block('Z6',
  seg('Kijk naar Lotte. Jaar 1, voor het eerst prestatiebeurs.', MGS('jaar', kicker='HET STUDIEJAAR', months=['SEP', 'OKT', 'NOV', 'DEC', 'JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN', 'JUL', 'AUG'], cut=[5, '1 FEBRUARI', 'm1'], marks=[['LOTTE · 1 MAART', [[6.3, 'm1+0.4s', '✗']]], ['FENNA · DECEMBER', [[3.3, 'm3', '✓'], [10.2, 'm4', '✗']]]], markY=-60, cutY=-260, sfx=[('m1', 'zwiep'), ('m1+0.9s', 'bonk'), ('m3+0.5s', 'ding'), ('m4+0.6s', 'bonk')])),
  seg('Haar studiefinanciering stopt per 1 maart: na 1 februari.', same=True),
  seg('Eén punt is genoeg: de regel geldt niet.', same=True),
  seg('En Fenna? Stopt ze nu, dan kan de regel nog gelden.', same=True),
  seg('Wacht ze tot de zomer, dan is het te laat.', same=True),
  note='Uitgewerkt voorbeeld Lotte (z2a.example) op het studiejaar, en de gok van Fenna. Studiejaar 1 september tot en met 31 augustus (duoEerstejaars)'),
 block('Z7',
  seg('Let op: een lening betaal je altijd terug.', MGS('words', texts=[T('LENING', '0.1s', (960, 380), 'big', 'y', anim='slam'), T('ALTIJD TERUGBETALEN', '0.9s', (960, 590), 'pill')], tr=('zoom', 0.22), sfx=[('0.15s', 'klap'), ('0.9s', 'stempel')])),
  seg('Stop je? Zet dan zelf je studiefinanciering stop in Mijn DUO, en je reisproduct bij een ophaalautomaat.', MGS('cards', kicker='STOP JE? ZET ZELF STOP', cards=[['STUDIEFINANCIERING', 'in Mijn DUO', [], 'm0+1.3s'], ['REISPRODUCT', 'bij een ophaalautomaat', [], 'm0+3.6s']], h=240, top=360, sfx=[('m0+1.3s', 'klik'), ('m0+3.6s', 'klik')])),
  note='Lening altijd terug (infoblad b6), zelf stopzetten (duoEerstejaars, duoStoppen)'),
 block('Z8',
  seg('Dit neem je mee: twijfel je in jaar 1? Praat er vroeg over. Vóór 1 februari stoppen kan geld schelen, als de drie punten kloppen. En een negatief bsa? Een andere opleiding mag meestal wel.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-4s', 'krijt')], **_sum(1))),
  note='Samenvatting (remember van zaak 2, met bsa uit de OER). Ook de kaart Terugkijken'),
 block('Z9',
  seg('Jouw missie: check vijf kaartjes met de drie punten.', MGS('tiles', tiles=[['Punt 1?', 'eerste keer?'], ['Punt 2?', 'vóór 1 februari?'], ['Punt 3?', 'niet opnieuw?']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('Je hebt vier minuten. Open zaak 2.', MGS('clock', **{'from': 240}, speed=1, texts=[T('MISSIE 2 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jouw missie: check vijf kaartjes met de drie punten. Je hebt vier minuten. Open zaak twee.',
  note='Overdracht naar de laptop'),
])

ZAAK3 = dict(name='briefing-zaak3', title='Route 18 · briefing zaak 3 · concept zonder stem', poster=('Z8', 0, 2.6), **_BASE, blocks=[
 block('Z1',
  seg('Zaak 3: de deadlines.', MGS('title', kicker='ZAAK 3 VAN 4', title='DE DEADLINES', sub='Wanneer en waar meld je je aan?', kast=True, open=2, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep'), ('0.9s', 'slot')])),
  seg('Vrijdag sluit de eerste aanmelding. Wanneer meld jij je aan, en waar?', MGS('words', texts=[T('VRIJDAG', '0.05s', (960, 330), 'big', 'y', anim='slam'), T('SLUIT DE EERSTE AANMELDING', '0.7s', (960, 520), 'pill'), T('WANNEER? WAAR?', 'm0+2.6s', (960, 690), 'l')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('0.75s', 'stempel'), ('2.7s', 'tik')])),
  note='Opening: zaak 3'),
 block('Z2',
  seg('Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan, via Studielink. Is ze dan te laat?', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(2))),
  seg('Eén vinger: ja, te laat. Twee vingers: nee, op tijd. Steek je vingers op!', same=True),
  pause=5.5, note='Gok eerst (misvatting: alles gaat via Studielink tot 1 mei)'),
 block('Z3',
  seg('Het is één.', MGS('guess', reveal=0, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(2))),
  pause=1.1, note='Onthulling'),
 block('Z4',
  seg('Er zijn drie data.', MGS('jaar', kicker='DRIE DATA', months=['JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN'], flags=[[0.47, '15 JAN', 'numerus fixus · Studielink', 'm1'], [3, '1 APR', 'mbo · bij de school zelf', 'm2'], [4, '1 MEI', 'andere bachelor · Studielink', 'm3']], marks=[['YARA · MBO', [[4, 'm4', '✗'], [3, 'm4+2.6s', '✓']]]], markY=-60, sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('m4+0.5s', 'bonk'), ('m4+3.1s', 'ding')])),
  seg('15 januari: een opleiding met een numerus fixus, dus met een vast aantal plekken. Via Studielink.', same=True),
  seg('1 april: een mbo-opleiding. Je meldt je aan bij de mbo-school zelf.', same=True),
  seg('1 mei: een andere bachelor, via Studielink. Met selectie is het soms eerder.', same=True),
  seg('Yara wil naar het mbo. Op 1 mei is ze te laat: haar datum is 1 april.', same=True),
  tts='Er zijn drie data. Vijftien januari: een opleiding met een numerus fixus, dus met een vast aantal plekken. Via Studielink. Eén april: een mbo-opleiding. Je meldt je aan bij de mbo-school zelf. Eén mei: een andere bachelor, via Studielink. Met selectie is het soms eerder. Yara wil naar het mbo. Op één mei is ze te laat: haar datum is één april.',
  note='Regels r1 tot r3 op een tijdlijn, de gok van Yara terug. Bron: roFixus, roMboAanmelden, roDeadline, skAanmelden'),
 block('Z5',
  seg('Zo pak je het aan. Noor wil Informatica aan de universiteit.', MGS('stappen', kicker='VOORBEELD', who='NOOR · INFORMATICA, UNIVERSITEIT', rows=[['SOORT?', 'een bachelor', '', 'm1'], ['FIXUS?', 'bij haar universiteit niet', '', 'm2'], ['DUS', 'via Studielink, uiterlijk 1 mei', '✓', 'm3']], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3+0.6s', 'ding')])),
  seg('Welke soort? Een bachelor.', same=True),
  seg('Numerus fixus? Bij haar universiteit niet.', same=True),
  seg('Dus via Studielink, uiterlijk 1 mei.', same=True),
  tts='Zo pak je het aan. Noor wil Informatica aan de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk één mei.',
  note='Uitgewerkt voorbeeld (v13.example van zaak 3)'),
 block('Z6',
  seg('Te laat? Dan heb je meestal geen recht meer op toelating. De opleiding mag je weigeren. Bel snel: soms kan het nog.', MGS('words', texts=[T('TE LAAT?', '0.05s', (960, 300), 'big', 'y', anim='slam'), T('meestal geen recht meer op toelating', 0.3, (960, 480), 's'), T('DE OPLEIDING MAG NEE ZEGGEN', 0.5, (960, 600), 'pilld'), T('BEL SNEL', 0.75, (960, 730), 'pill')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), (0.5, 'bonk'), (0.76, 'ping')])),
  note='Regel r4 (roAanmelden, roDeadline)'),
 block('Z7',
  seg('Let op: 1 mei 2027 is een zaterdag. Meld je dus liever uiterlijk vrijdag 30 april aan.', MGS('words', texts=[T('1 MEI 2027', '0.05s', (960, 320), 'big', anim='slam'), T('= ZATERDAG', '1.5s', (960, 500), 'lb', 'y'), T('UITERLIJK VRIJDAG 30 APRIL', 'm0+3.4s', (960, 690), 'pill')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('1.55s', 'stempel'), ('3.5s', 'ding')])),
  tts='Let op: één mei tweeduizend zevenentwintig is een zaterdag. Meld je dus liever uiterlijk vrijdag dertig april aan.',
  note='remember van zaak 3 (nagerekend: zaterdag)'),
 block('Z8',
  seg('Dit neem je mee: welke soort is het, en is er een numerus fixus? Dan weet je je datum. Zet hem in je agenda.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-3s', 'krijt')], **_sum(2))),
  note='Samenvatting (remember van zaak 3). Ook de kaart Terugkijken'),
 block('Z9',
  seg('Jouw missie: zet elke aanmelding op de goede datum.', MGS('tiles', tiles=[['Soort?', 'mbo, hbo, uni'], ['Fixus?', 'ja of nee'], ['Datum?', '15/1 · 1/4 · 1/5']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('Je hebt drie en een halve minuut. Open zaak 3.', MGS('clock', **{'from': 210}, speed=1, texts=[T('MISSIE 3 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jouw missie: zet elke aanmelding op de goede datum. Je hebt drie en een halve minuut. Open zaak drie.',
  note='Overdracht naar de laptop'),
])

ZAAK4 = dict(name='briefing-zaak4', title='Route 18 · briefing zaak 4 · concept zonder stem', poster=('Z7', 0, 2.6), **_BASE, blocks=[
 block('Z1',
  seg('Zaak 4: kijken en proeven.', MGS('title', kicker='ZAAK 4 VAN 4', title='KIJKEN EN PROEVEN', sub='Hoe leer je een opleiding kennen?', kast=True, open=3, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep'), ('0.9s', 'slot')])),
  seg('Zelf kijken helpt je kiezen. Maar hoe doe je dat?', MGS('words', texts=[T('ZELF KIJKEN', '0.05s', (960, 400), 'l', 'y', anim='slam'), T('HELPT JE KIEZEN', '0.8s', (960, 580), 'pill')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('0.85s', 'tik')])),
  note='Opening: zaak 4'),
 block('Z2',
  seg('Gok eerst. Lina weet welke opleiding ze wil. Ze wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(3))),
  seg('Eén vinger: een meeloopdag. Twee vingers: een open dag. Steek je vingers op!', same=True),
  pause=5.5, note='Gok eerst (misvatting: op een open dag loop je een lesdag mee)'),
 block('Z3',
  seg('Het is één.', MGS('guess', reveal=0, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(3))),
  pause=1.1, note='Onthulling'),
 block('Z4',
  seg('Er zijn drie manieren.', MGS('cards', kicker='DRIE MANIEREN', cards=[['OPEN DAG', 'breed rondkijken', ['allerlei opleidingen', 'studenten en docenten'], 'm1'], ['MEELOOPDAG', 'een gewone lesdag', ['met een student', 'in de echte lessen'], 'm2'], ['PROEFSTUDEREN', 'minicollege en opdracht', ['met andere scholieren', 'geen gewone les'], 'm3']], hi=[[1, 'm4', '✓', 'LINA']], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('m4+0.2s', 'ding')])),
  seg('Een open dag: de hele school is open. Je kijkt breed rond bij allerlei opleidingen, en je praat met studenten en docenten.', same=True),
  seg('Een meeloopdag: je loopt meestal een gewone lesdag mee met een student, in de echte lessen.', same=True),
  seg('Proefstuderen: je volgt een minicollege, een korte les, en maakt een opdracht. Samen met andere scholieren, dus geen gewone les.', same=True),
  seg('Lina wil de echte lessen zien. Dus een meeloopdag.', same=True),
  note='De drie manieren uit de kieswijzer (w1 tot w3; skActiviteiten, skProefstuderen), de gok van Lina terug'),
 block('Z5',
  seg('Zo kies je. Wat wil je weten?', MGS('stappen', kicker='ZO KIES JE: WAT WIL JE WETEN?', rows=[['BREED?', 'Breed kijken: een open dag', '', 'm1'], ['LESDAG?', 'Een gewone lesdag: een meeloopdag', '', 'm2'], ['STOF?', 'De stof testen, geen echte les: proefstuderen', '', 'm3']], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik')])),
  seg('Breed kijken: een open dag.', same=True),
  seg('Een gewone lesdag: een meeloopdag.', same=True),
  seg('De stof testen, niet in een echte les: proefstuderen.', same=True),
  note='De keuze als vraag (v13.example van zaak 4, z4a.explain)'),
 block('Z6',
  seg('Voor meelopen en proefstuderen meld je je meestal vooraf aan. Kijk ook bij een open dag of aanmelden moet.', MGS('words', texts=[T('MELD JE VOORAF AAN', '0.05s', (960, 380), 'l', 'y', anim='slam'), T('meelopen en proefstuderen', '1.2s', (960, 560), 's'), T('open dag: kijk of het moet', 'm0+3.6s', (960, 680), 'pilld')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('3.7s', 'tik')])),
  note='Kieswijzer w4; open dag: feitencheck 23 december 2026 (P1)'),
 block('Z7',
  seg('Dit neem je mee: kies één dag om te kijken, en zet hem in je agenda.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-2s', 'krijt')], **_sum(3))),
  note='Samenvatting (remember van zaak 4). Ook de kaart Terugkijken'),
 block('Z8',
  seg('Jouw missie: help vier leerlingen kiezen, en plan de aanmelding van Lina.', MGS('tiles', tiles=[['Wat wil je?', 'weten'], ['Welke dag?', 'kiezen'], ['Aanmelden?', 'vooraf']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('Je hebt drie minuten. Open zaak 4.', MGS('clock', **{'from': 180}, speed=1, texts=[T('MISSIE 4 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jouw missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. Je hebt drie minuten. Open zaak vier.',
  note='Overdracht naar de laptop'),
])
VIDEOS = dict(zaak1=ZAAK1, zaak2=ZAAK2, zaak3=ZAAK3, zaak4=ZAAK4)
TTS_FIX = [('zaak 1', 'zaak één'), ('Zaak 1', 'Zaak één'), ('Zaak 2', 'Zaak twee'), ('Zaak 3', 'Zaak drie'), ('Zaak 4', 'Zaak vier'), ('zaak 2', 'zaak twee'), ('zaak 3', 'zaak drie'), ('zaak 4', 'zaak vier'), ('jaar 1,', 'jaar één,'), ('1 februari', 'één februari'), ('1 maart', 'één maart'), ('15 januari', 'vijftien januari'), ('1 april', 'één april'), ('1 mei', 'één mei'), ('mbo 4', 'mbo vier'), (' 21 ', ' eenentwintig '), ('Stap 1', 'Stap één'), ('Stap 2', 'Stap twee'), ('Stap 3', 'Stap drie'), ('jaar 1', 'jaar één')]
