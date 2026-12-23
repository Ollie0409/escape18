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
  seg('De inbox zit vol vragen over routes. Wie mag waarheen na school?', MGS('inbox', plate='DECAAN', sign='Deze week op cursus', counts=[1, 2, 3], sfx=[(0.0, 'zwiep'), (0.36, 'ping'), (0.57, 'ping'), (0.78, 'ping')])),
  note='Opening: zaak, verhaal, wat er komt'),
 block('Z2',
  seg('Er zijn drie soorten opleidingen.', MGS('doors', doors=DOORS, show=['m1', 'm1+0.95s', 'm1+1.9s'], bachelor='m2', ladder='m3', sfx=[('m1', 'tik'), ('m1+0.95s', 'tik'), ('m1+1.9s', 'tik'), ('m2+0.1s', 'zwiep'), ('m3+0.2s', 'stempel')])),
  seg('Het mbo, het hbo en de universiteit.', same=True),
  seg('Hbo en universiteit geven een bachelor.', same=True),
  seg('Het is geen ladder: geen soort is beter.', same=True),
  note='Voortraining: de drie soorten naast elkaar, even hoog. Bron: kaart.plain en kaart.note'),
 block('Z3',
  seg('Welke deur gaat open met jouw diploma?', MGS('keys', doors=DOORS, cards=[['HAVO', [0, 1], 'm1'], ['VWO', [0, 1, 2], 'm2'], ['MBO 4', [1], 'm3']], sfx=[(0.0, 'zwiep'), ('m1+0.1s', 'slot'), ('m2+0.1s', 'slot'), ('m3+0.1s', 'slot')])),
  seg('Met havo: mbo en hbo.', same=True),
  seg('Met vwo: alle drie.', same=True),
  seg('Met een mbo 4-diploma mag je ook naar het hbo.', same=True),
  tts='Welke deur gaat open met jouw diploma? Met havo: mbo en hbo. Met vwo: alle drie. Met een mbo vier diploma mag je ook naar het hbo.',
  note='Regels r1, r2, r3 als deuren die opengaan'),
 block('Z4',
  seg('Gok eerst. Noor doet havo. Kan ze ooit naar de universiteit?', MGS('guess', kicker='GOK EERST', q='Noor heeft straks havo. Kan ze ooit naar de universiteit?', a=['nee, nooit', 'ja, via een omweg'], count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')])),
  seg('Eén vinger: nee, nooit. Twee vingers: ja, via een omweg.', same=True),
  pause=5.5, note='Gok eerst: de klas steekt 1 of 2 vingers op. Niets wordt verstuurd of geteld. Pauze 5,5 s met aftellen'),
 block('Z5',
  seg('Het is twee.', MGS('guess', kicker='GOK EERST', q='Noor heeft straks havo. Kan ze ooit naar de universiteit?', a=['nee, nooit', 'ja, via een omweg'], reveal=1, tr=('cut', 0), sfx=[('0.1s', 'ding')])),
  pause=1.1, note='Onthulling van de gok: cirkel 2 licht op'),
 block('Z5b',
  seg('Meteen kan niet. Maar er is een omweg.', MGS('route', kicker='DE OMWEG VAN NOOR', pins=[['JUNI', 'havodiploma', 'm1'], ['SEPTEMBER', 'begin aan een hbo-bachelor', 'm2'], ['NA JAAR 1', 'propedeuse gehaald', 'm3'], ['DAARNA', 'universiteit', 'm4']], soms='m5', ask='m5+1.2s', sfx=[(0.0, 'zwiep'), ('m1+0.1s', 'tik'), ('m2+0.1s', 'tik'), ('m3+0.1s', 'tik'), ('m4+0.1s', 'ding'), ('m5+0.1s', 'stempel')])),
  seg('Noor haalt haar havodiploma.', same=True),
  seg('Ze begint aan een hbo-bachelor.', same=True),
  seg('Ze haalt haar propedeuse: het hele eerste jaar.', same=True),
  seg('Dan kan de universiteit soms, vaak met extra vakken.', same=True),
  seg('Soms, dus niet altijd. Vraag het vooraf na.', same=True),
  note='Uitgewerkt voorbeeld (de omweg) met de fout uit de gok weerlegd. Bron: r4, skPropedeuse, kaart.plain'),
 block('Z6',
  seg('Ben je 21 of ouder, zonder het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.', MGS('words', texts=[T('21+', '0.2s', (960, 330), 'big', 'y', anim='slam'), T('niet het juiste diploma?', 0.38, (960, 520), 's'), T('SOMS: TOELATINGSONDERZOEK', 0.62, (960, 660), 'pill')], tr=('zoom', 0.22), sfx=[('0.25s', 'klap'), (0.63, 'ding-laag')])),
  tts='Ben je eenentwintig of ouder, zonder het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.',
  note='Regel r5. Bron: roToelating'),
 block('Z7',
  seg('Dit neem je mee: elk diploma opent meer dan één route. En een omweg kan soms ook.', MGS('summary', head='ROUTEKAART · DIT NEEM JE MEE', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('2.6s', 'krijt')])),
  tts='Dit neem je mee: elk diploma opent meer dan één route. En een omweg kan soms ook.',
  note='Samenvatting (remember van zaak 1). Dit beeld is ook de kaart Terugkijken in de missie'),
 block('Z8',
  seg('Jullie missie. Vraag steeds: welk diploma? Welke soort opleiding? Welke regel?', MGS('tiles', tiles=[['Diploma?', 'havo, vwo, mbo 4'], ['Soort?', 'mbo, hbo, uni'], ['Regel?', 'welke deur?']], at=['m0+1.3s', 'm0+2.5s', 'm0+3.6s'], sfx=[('m0+1.3s', 'klik'), ('m0+2.5s', 'klik'), ('m0+3.6s', 'klik')])),
  seg('De klok start zo. Open zaak 1.', MGS('clock', **{'from': 210}, speed=1, texts=[T('MISSIE 1 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jullie missie. Vraag steeds: welk diploma? Welke soort opleiding? Welke regel? De klok start zo. Open zaak één.',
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
  seg('Oud-leerlingen twijfelen in jaar 1. Wat kost stoppen?', MGS('words', texts=[T('MAP: OUD-LEERLINGEN', '0.05s', (960, 290), 'k'), T("'Ik twijfel of ik stop.'", '0.5s', (960, 450), 'box'), T('WAT KOST STOPPEN?', 'm0+2.3s', (960, 660), 'l', 'y', anim='slam')], tr=('zoom', 0.22), sfx=[('0.5s', 'ping'), ('2.4s', 'klap')])),
  note='Opening: zaak 2, het verhaal (archief van oud-leerlingen), wat er komt'),
 block('Z2',
  seg('Eerst een woord: prestatiebeurs.', MGS('cards', kicker='PRESTATIEBEURS =', plus=True, cards=[['BASISBEURS', '', [], 'm1'], ['AANVULLENDE BEURS', '', [], 'm1+1.0s'], ['REISPRODUCT', '', [], 'm1+2.2s']], h=210, top=310, foot=[['DIPLOMA BINNEN 10 JAAR? DAN EEN GIFT', 'm2+0.2s', 'pill'], ['GIFT: GELD DAT JE NIET TERUGBETAALT', 'm3', 'pilld']], sfx=[('m1', 'tik'), ('m1+1.0s', 'tik'), ('m1+2.2s', 'tik'), ('m2+0.2s', 'ding'), ('m3', 'zwiep')])),
  seg('Dat is je basisbeurs, je aanvullende beurs en je reisproduct.', same=True),
  seg('Diploma binnen tien jaar? Dan wordt het een gift.', same=True),
  seg('Een gift betaal je niet terug.', same=True),
  tts='Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct. Diploma binnen tien jaar? Dan wordt het een gift. Een gift betaal je niet terug.',
  note='Voortraining: prestatiebeurs en gift. Bron: infoblad.plain (duoGift, duoEerstejaars)'),
 block('Z3',
  seg('Gok eerst. Het is december. Fenna, jaar 1, wil pas in de zomer beslissen of ze stopt.', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(1))),
  seg('Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja.', same=True),
  pause=5.5, note='Gok eerst (misvatting: wanneer je stopt maakt niet uit). Niets wordt verstuurd of geteld'),
 block('Z4',
  seg('Het is twee.', MGS('guess', reveal=1, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(1))),
  pause=1.1, note='Onthulling'),
 block('Z5',
  seg('Stop je in jaar 1 en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar een gift.', MGS('stappen', kicker='DE 1-FEBRUARIREGEL', rows=[['PUNT 1', 'Nog nooit prestatiebeurs voor hbo of universiteit', '', 'm1'], ['PUNT 2', 'Je studiefinanciering stopt vóór 1 februari', '', 'm2'], ['PUNT 3', 'Niet opnieuw prestatiebeurs in hetzelfde studiejaar', '', 'm3']], verdict=['ALLE DRIE? DAN EEN GIFT', '-1.3s', 'ok'], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('-1.2s', 'stempel')])),
  seg('Eén: nog nooit eerder prestatiebeurs voor hbo of universiteit.', same=True),
  seg('Twee: je studiefinanciering stopt vóór 1 februari.', same=True),
  seg('Drie: niet opnieuw prestatiebeurs in hetzelfde studiejaar.', same=True),
  note='De regel als lijst met drie punten. Bron: infoblad b2 tot b5 (duoEerstejaars, skFeb, wsf510)'),
 block('Z6',
  seg('Kijk naar Lotte: van de havo, jaar 1, voor het eerst prestatiebeurs.', MGS('jaar', kicker='HET STUDIEJAAR', months=['SEP', 'OKT', 'NOV', 'DEC', 'JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN', 'JUL', 'AUG'], cut=[5, '1 FEBRUARI', 'm1'], marks=[['LOTTE · 1 MAART', [[6.3, 'm1+0.4s', '✗']]], ['FENNA · DECEMBER', [[3.3, 'm3', '✓'], [10.2, 'm4', '✗']]]], markY=-60, cutY=-260, sfx=[('m1', 'zwiep'), ('m1+0.9s', 'bonk'), ('m3+0.5s', 'ding'), ('m4+0.6s', 'bonk')])),
  seg('Haar studiefinanciering stopt per 1 maart.', same=True),
  seg('Dat is te laat: de regel geldt niet.', same=True),
  seg('En Fenna? Stopt ze nu, dan kan de regel gelden.', same=True),
  seg('Wacht ze tot de zomer, dan niet meer.', same=True),
  note='Uitgewerkt voorbeeld Lotte (z2a.example) op het studiejaar, en de gok van Fenna. Studiejaar 1 september tot en met 31 augustus (duoEerstejaars)'),
 block('Z7',
  seg('Een lening betaal je altijd terug.', MGS('words', texts=[T('LENING', '0.1s', (960, 380), 'big', 'y', anim='slam'), T('ALTIJD TERUGBETALEN', '0.9s', (960, 590), 'pill')], tr=('zoom', 0.22), sfx=[('0.15s', 'klap'), ('0.9s', 'stempel')])),
  seg('Stop je? Zet dan zelf twee dingen stop: je studiefinanciering en je reisproduct.', MGS('cards', kicker='STOP JE? ZET ZELF STOP', cards=[['STUDIEFINANCIERING', 'in Mijn DUO', [], 'm0+1.3s'], ['REISPRODUCT', 'bij een ophaalautomaat', [], 'm0+3.6s']], h=240, top=360, sfx=[('m0+1.3s', 'klik'), ('m0+3.6s', 'klik')])),
  note='Lening altijd terug (infoblad b6), zelf stopzetten (duoEerstejaars, duoStoppen)'),
 block('Z8',
  seg('Dit neem je mee: twijfel je in jaar 1? Praat er vroeg over. Vóór 1 februari stoppen kan geld schelen.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-4s', 'krijt')], **_sum(1))),
  note='Samenvatting (remember van zaak 2). Ook de kaart Terugkijken'),
 block('Z9',
  seg('Jullie missie: check de kaartjes met de drie punten.', MGS('tiles', tiles=[['Punt 1?', 'eerste keer?'], ['Punt 2?', 'vóór 1 februari?'], ['Punt 3?', 'niet opnieuw?']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('De klok start zo. Open zaak 2.', MGS('clock', **{'from': 215}, speed=1, texts=[T('MISSIE 2 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jullie missie: check de kaartjes met de drie punten. De klok start zo. Open zaak twee.',
  note='Overdracht naar de laptop'),
])

ZAAK3 = dict(name='briefing-zaak3', title='Route 18 · briefing zaak 3 · concept zonder stem', poster=('Z8', 0, 2.6), **_BASE, blocks=[
 block('Z1',
  seg('Zaak 3: de deadlines.', MGS('title', kicker='ZAAK 3 VAN 4', title='DE DEADLINES', sub='Wanneer en waar meld je je aan?', kast=True, open=2, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep'), ('0.9s', 'slot')])),
  seg('Vrijdag sluit de eerste aanmelding. Wanneer en waar meld jij je aan?', MGS('words', texts=[T('VRIJDAG', '0.05s', (960, 330), 'big', 'y', anim='slam'), T('SLUIT DE EERSTE AANMELDING', '0.7s', (960, 520), 'pill'), T('WANNEER? WAAR?', 'm0+2.6s', (960, 690), 'l')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('0.75s', 'stempel'), ('2.7s', 'tik')])),
  note='Opening: zaak 3'),
 block('Z2',
  seg('Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan. Te laat?', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(2))),
  seg('Eén vinger: ja, te laat. Twee vingers: nee, op tijd.', same=True),
  pause=5.5, note='Gok eerst (misvatting: alles gaat via Studielink tot 1 mei)'),
 block('Z3',
  seg('Het is één.', MGS('guess', reveal=0, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(2))),
  pause=1.1, note='Onthulling'),
 block('Z4',
  seg('Er zijn drie data.', MGS('jaar', kicker='DRIE DATA', months=['JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN'], flags=[[0.47, '15 JAN', 'numerus fixus · Studielink', 'm1'], [3, '1 APR', 'mbo · bij de school zelf', 'm2'], [4, '1 MEI', 'andere bachelor · Studielink', 'm3']], marks=[['YARA · MBO', [[4, 'm4', '✗'], [3, 'm4+2.6s', '✓']]]], markY=-60, sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('m4+0.5s', 'bonk'), ('m4+3.1s', 'ding')])),
  seg('15 januari: numerus fixus, dus een vast aantal plekken. Via Studielink.', same=True),
  seg('1 april: mbo. Bij de mbo-school zelf.', same=True),
  seg('1 mei: andere bachelors, via Studielink. Met selectie soms eerder.', same=True),
  seg('Yara wil naar het mbo. Dus uiterlijk 1 april.', same=True),
  tts='Er zijn drie data. Vijftien januari: numerus fixus, dus een vast aantal plekken. Via Studielink. Eén april: mbo. Bij de mbo-school zelf. Eén mei: andere bachelors, via Studielink. Met selectie soms eerder. Yara wil naar het mbo. Dus uiterlijk één april.',
  note='Regels r1 tot r3 op een tijdlijn, de gok van Yara terug. Bron: roFixus, roMboAanmelden, roDeadline, skAanmelden'),
 block('Z5',
  seg('Zo pak je het aan. Noor wil Informatica op de universiteit.', MGS('stappen', kicker='VOORBEELD', who='NOOR · INFORMATICA, UNIVERSITEIT', rows=[['SOORT?', 'een bachelor', '', 'm1'], ['FIXUS?', 'bij haar universiteit niet', '', 'm2'], ['DUS', 'via Studielink, uiterlijk 1 mei', '✓', 'm3']], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3+0.6s', 'ding')])),
  seg('Welke soort? Een bachelor.', same=True),
  seg('Numerus fixus? Bij haar universiteit niet.', same=True),
  seg('Dus via Studielink, uiterlijk 1 mei.', same=True),
  tts='Zo pak je het aan. Noor wil Informatica op de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk één mei.',
  note='Uitgewerkt voorbeeld (v13.example van zaak 3)'),
 block('Z6',
  seg('Te laat? Dan heb je meestal geen recht meer op toelating. Bel snel: soms kan het nog.', MGS('words', texts=[T('TE LAAT?', '0.05s', (960, 300), 'big', 'y', anim='slam'), T('meestal geen recht meer op toelating', 0.3, (960, 480), 's'), T('DE OPLEIDING MAG NEE ZEGGEN', 0.5, (960, 600), 'pilld'), T('BEL SNEL', 0.75, (960, 730), 'pill')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), (0.5, 'bonk'), (0.76, 'ping')])),
  note='Regel r4 (roAanmelden, roDeadline)'),
 block('Z7',
  seg('1 mei 2027 is een zaterdag. Meld je liever uiterlijk vrijdag 30 april aan.', MGS('words', texts=[T('1 MEI 2027', '0.05s', (960, 320), 'big', anim='slam'), T('= ZATERDAG', '1.5s', (960, 500), 'lb', 'y'), T('UITERLIJK VRIJDAG 30 APRIL', 'm0+2.9s', (960, 690), 'pill')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('1.55s', 'stempel'), ('3.0s', 'ding')])),
  tts='Eén mei tweeduizend zevenentwintig is een zaterdag. Meld je liever uiterlijk vrijdag dertig april aan.',
  note='remember van zaak 3 (nagerekend: zaterdag)'),
 block('Z8',
  seg('Dit neem je mee: welke soort is het, en is er een numerus fixus? Dan weet je je datum.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-3s', 'krijt')], **_sum(2))),
  note='Samenvatting (remember van zaak 3). Ook de kaart Terugkijken'),
 block('Z9',
  seg('Jullie missie: zet elke aanmelding op de goede datum.', MGS('tiles', tiles=[['Soort?', 'mbo, hbo, uni'], ['Fixus?', 'ja of nee'], ['Datum?', '15/1 · 1/4 · 1/5']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('De klok start zo. Open zaak 3.', MGS('clock', **{'from': 190}, speed=1, texts=[T('MISSIE 3 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jullie missie: zet elke aanmelding op de goede datum. De klok start zo. Open zaak drie.',
  note='Overdracht naar de laptop'),
])

ZAAK4 = dict(name='briefing-zaak4', title='Route 18 · briefing zaak 4 · concept zonder stem', poster=('Z7', 0, 2.6), **_BASE, blocks=[
 block('Z1',
  seg('Zaak 4: wat is duurder, één dag kijken of één jaar verkeerd?', MGS('title', kicker='ZAAK 4 VAN 4', title='KIJKEN EN PROEVEN', sub='Eén dag of één jaar?', kast=True, open=3, tr=('cut', 0), sfx=[(0.0, 'klap'), ('0.5s', 'zwiep'), ('0.9s', 'slot')])),
  seg('Een verkeerde keuze kan een jaar kosten. Op hbo of universiteit: € 2.771 collegegeld per jaar.', MGS('words', texts=[T('VERKEERDE KEUZE?', '0.05s', (960, 290), 'k'), T('€ 2.771', 'm0+2.6s', (960, 470), 'big', 'y', anim='slam'), T('COLLEGEGELD PER JAAR', 'm0+3.4s', (960, 660), 'pill'), T('hbo of universiteit, 2027-2028', 'm0+3.4s', (960, 770), 's')], tr=('zoom', 0.22), sfx=[('2.65s', 'klap'), ('3.4s', 'stempel')])),
  tts='Zaak vier: wat is duurder, één dag kijken of één jaar verkeerd? Een verkeerde keuze kan een jaar kosten. Op hbo of universiteit: tweeduizend zevenhonderd eenenzeventig euro collegegeld per jaar.',
  note='Opening: zaak 4, wat er op het spel staat. Wettelijk collegegeld voltijd 2027-2028: € 2.771 (Staatscourant 2026-21984; studiekeuze123.nl/studiekeuzegids/collegegeld, gelezen 23 december 2026)'),
 block('Z2',
  seg('Gok eerst. Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?', MGS('guess', count='-5.6s', tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('-5.6s', 'tiktak')], **_guess(3))),
  seg('Eén vinger: een meeloopdag. Twee vingers: een open dag.', same=True),
  pause=5.5, note='Gok eerst (misvatting: op een open dag loop je een lesdag mee)'),
 block('Z3',
  seg('Het is één.', MGS('guess', reveal=0, tr=('cut', 0), sfx=[('0.1s', 'ding')], **_guess(3))),
  pause=1.1, note='Onthulling'),
 block('Z4',
  seg('Er zijn drie manieren.', MGS('cards', kicker='DRIE MANIEREN', cards=[['OPEN DAG', 'breed rondkijken', ['allerlei opleidingen', 'studenten en docenten'], 'm1'], ['MEELOOPDAG', 'een gewone lesdag', ['met een student', 'in de echte lessen'], 'm2'], ['PROEFSTUDEREN', 'minicollege en opdracht', ['met andere scholieren', 'geen gewone les'], 'm3']], hi=[[1, 'm4', '✓', 'LINA']], sfx=[('m1', 'tik'), ('m2', 'tik'), ('m3', 'tik'), ('m4+0.2s', 'ding')])),
  seg('Open dag: de hele school is open. Je kijkt breed rond.', same=True),
  seg('Meeloopdag: je loopt meestal een gewone lesdag mee met een student.', same=True),
  seg('Proefstuderen: een minicollege en een opdracht, met andere scholieren. Geen gewone les.', same=True),
  seg('Lina wil de echte lessen zien: een meeloopdag.', same=True),
  note='De drie manieren uit de kieswijzer (w1 tot w3; skActiviteiten, skProefstuderen), de gok van Lina terug'),
 block('Z6',
  seg('Meelopen of proefstuderen? Meestal meld je je vooraf aan. Kijk ook bij een open dag of dat moet.', MGS('words', texts=[T('MELD JE VOORAF AAN', '0.05s', (960, 380), 'l', 'y', anim='slam'), T('meelopen en proefstuderen', '1.2s', (960, 560), 's'), T('open dag: kijk of het moet', 'm0+3.6s', (960, 680), 'pilld')], tr=('zoom', 0.22), sfx=[('0.1s', 'klap'), ('3.7s', 'tik')])),
  note='Kieswijzer w4; open dag: feitencheck 23 december 2026 (P1)'),
 block('Z7',
  seg('Dit neem je mee: eerst één dag kijken, dan pas een jaar kiezen.', MGS('summary', tr=('up', 0.26), sfx=[('0.2s', 'krijt'), ('0.9s', 'krijt'), ('1.6s', 'krijt'), ('-2s', 'krijt')], **_sum(3))),
  note='Samenvatting (remember van zaak 4). Ook de kaart Terugkijken'),
 block('Z8',
  seg('Jullie missie: help vier leerlingen kiezen, en plan de aanmelding van Lina.', MGS('tiles', tiles=[['Wat wil je?', 'weten'], ['Welke dag?', 'kiezen'], ['Aanmelden?', 'vooraf']], at=['m0+0.8s', 'm0+1.6s', 'm0+2.4s'], sfx=[('m0+0.8s', 'klik'), ('m0+1.6s', 'klik'), ('m0+2.4s', 'klik')])),
  seg('De klok start zo. Open zaak 4.', MGS('clock', **{'from': 180}, speed=1, texts=[T('MISSIE 4 · OP JE LAPTOP', '0.15s', (960, 760), 'pill')], tr=('zoom', 0.22), sfx=[(0.0, 'klap'), ('0.5s', 'tik'), ('1.5s', 'tik')])),
  tts='Jullie missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. De klok start zo. Open zaak vier.',
  note='Overdracht naar de laptop'),
])
VIDEOS = dict(zaak1=ZAAK1, zaak2=ZAAK2, zaak3=ZAAK3, zaak4=ZAAK4)
TTS_FIX = [('zaak 1', 'zaak één'), ('Zaak 1', 'Zaak één'), ('Zaak 2', 'Zaak twee'), ('Zaak 3', 'Zaak drie'), ('Zaak 4', 'Zaak vier'), ('zaak 2', 'zaak twee'), ('zaak 3', 'zaak drie'), ('zaak 4', 'zaak vier'), ('jaar 1,', 'jaar één,'), ('1 februari', 'één februari'), ('1 maart', 'één maart'), ('15 januari', 'vijftien januari'), ('1 april', 'één april'), ('1 mei', 'één mei'), ('mbo 4', 'mbo vier'), (' 21 ', ' eenentwintig '), ('Stap 1', 'Stap één'), ('Stap 2', 'Stap twee'), ('Stap 3', 'Stap drie'), ('jaar 1', 'jaar één')]
