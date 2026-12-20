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
VIDEOS = dict(zaak1=ZAAK1)
TTS_FIX = [('zaak 1', 'zaak één'), ('Zaak 1', 'Zaak één'), ('mbo 4', 'mbo vier'), (' 21 ', ' eenentwintig '), ('Stap 1', 'Stap één'), ('Stap 2', 'Stap twee'), ('Stap 3', 'Stap drie'), ('jaar 1', 'jaar één')]
