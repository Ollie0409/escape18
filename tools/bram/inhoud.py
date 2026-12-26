"""De inhoud van "Stuur Bram" (Route 18, concept): laatjes, bellers, finale, nepmail en bordteksten.

Alles wat een leerling leest staat hier. Elke regel heeft een bron uit `sources` van de lesdata van Route 18; maak.py controleert dat
die bron bestaat en een controledatum heeft. Personen, scholen en reacties zijn verzonnen. Geen nieuwe regels: alleen nieuwe personen.
Toon: droog. Bram is 19, stagiair, en iets te zeker van zichzelf. Geen clown. Geen gedachtestrepen. B1 en "je".
"""

# ---------- de zaken (kamers van de motor), in de volgorde van spelen; cijfer = het cijfer van het slot ----------
ZAKEN = [
    {'id': 'z1-kiezen', 'naam': 'Kiezen', 'cijfer': '4', 'laatjes': ['omweg', 'vwombo', 'mbohbo']},
    {'id': 'z3-aanmelden', 'naam': 'Aanmelden', 'cijfer': '7', 'laatjes': ['fixus', 'mboWaar', 'mboTot', 'bachelor', 'teLaat']},
    {'id': 'z2-beginnen', 'naam': 'Stoppen', 'cijfer': '9', 'laatjes': ['beurs', 'lening', 'zelf', 'mail']},
    {'id': 'z4-kijken', 'naam': 'Kijken', 'cijfer': '3', 'laatjes': ['open', 'mee', 'proef']},
]

DAT = {'jan': [15, 1], 'apr': [1, 4], 'mei': [1, 5]}


def b(t, echo, zegt=None, w=None, d=None):
    x = {'t': t, 'echo': echo}
    if d:
        x['d'] = DAT[d]
    if zegt:
        x['zegt'] = zegt
    if w:
        x['w'] = w
    return x


# ---------- laatjes: het eerste briefje is het goede; het scherm hutselt ze ----------
# soort: alleen laatjes met dezelfde soort 'datum' of 'kijk' lijken op elkaar (een verkeerd laatje met hetzelfde briefje helpt dan toch).
LAATJES = {
    # ----- kiezen -----
    'omweg': {'soort': 'route', 'naam': 'Havo, dan uni?',
        'vraag': 'Iemand doet havo en wil naar de universiteit. Hoe komt die daar?',
        'weer': 'Van havo naar de universiteit. Hoe zat dat ook alweer?',
        'regel': 'Met havo mag je naar het mbo en het hbo. Met een propedeuse (het eerste jaar hbo, helemaal gehaald) kan de universiteit soms.',
        'kort': ['Eerst het hbo', 'Gewoon meteen', 'Kan nooit'],
        'b': [b('Eerst het hbo', 'Eerst het hbo. Genoteerd.', 'Eerst het hbo. Daarna kan de universiteit soms.'),
              b('Gewoon meteen', 'Gewoon meteen. Ik hou van opschieten.', 'Dat kan gewoon meteen.', 'Met havo mag je niet meteen naar de universiteit. Eerst het hbo. Daarna kan het soms.'),
              b('Dat kan nooit', 'Nooit. Lekker duidelijk.', 'Dat kan nooit. Sorry.', 'Nooit klopt niet. Met een propedeuse (het eerste jaar hbo) kan het soms.')],
        'bron': ['roDiplomas', 'skPropedeuse']},
    'vwombo': {'soort': 'route', 'naam': 'Vwo, dan mbo?',
        'vraag': 'Iemand haalt vwo en wil liever naar het mbo. Mag dat?',
        'weer': 'Vwo, en dan het mbo. Mocht dat nou wel of niet?',
        'regel': 'Met vwo staan mbo, hbo en universiteit alle drie open.',
        'kort': ['Ja, dat mag', 'Mag niet', 'Eerst hbo'],
        'b': [b('Ja, dat mag', 'Mag. Dan zeg ik dat het mag.', 'Dat mag. Met vwo kun je ook naar het mbo.'),
              b('Nee, dat mag niet', 'Mag niet. Ik breng het voorzichtig.', 'Nee. Van vwo naar mbo mag niet.', 'Het mag gewoon. Met vwo staan mbo, hbo en universiteit alle drie open.'),
              b('Eerst een jaar hbo', 'Eerst een jaar hbo. Klinkt logisch. Toch?', 'Eerst een jaar hbo. Dan pas het mbo.', 'Er zit geen jaar tussen. Met vwo mag je meteen naar het mbo.')],
        'bron': ['roDiplomas', 'kmHavoVwo']},
    'mbohbo': {'soort': 'route', 'naam': 'Mbo 4, dan hbo?',
        'vraag': 'Iemand haalt mbo 4 en wil naar het hbo. Mag dat meteen?',
        'weer': 'Mbo 4, en dan het hbo. Kon dat meteen?',
        'regel': 'Met mbo 4 mag je naar het hbo. Je hoeft geen havo te doen.',
        'kort': ['Ja, meteen', 'Eerst havo', 'Pas op je 21e'],
        'b': [b('Ja, meteen', 'Meteen door. Prima.', 'Ja, meteen. Met mbo 4 mag je naar het hbo.'),
              b('Eerst nog havo doen', 'Eerst havo. Daar word je niet dommer van.', 'Dan moet je eerst nog havo doen.', 'Havo is niet nodig. Met mbo 4 mag je meteen naar het hbo.'),
              b('Pas als je 21 bent', '21. Dan mag alles, toch?', 'Dat mag pas als je 21 bent.', '21 gaat over wie geen passend diploma heeft. Met mbo 4 mag je meteen naar het hbo.')],
        'bron': ['roDiplomas', 'skMboHbo', 'roToelating']},
    # ----- aanmelden -----
    'fixus': {'soort': 'datum', 'naam': 'Numerus fixus',
        'vraag': 'Numerus fixus. Dus: een vast aantal plekken. Tot wanneer kun je je aanmelden?',
        'weer': 'Een vast aantal plekken. Tot wanneer was dat ook alweer?',
        'regel': 'Numerus fixus (een vast aantal plekken): via Studielink, uiterlijk 15 januari.',
        'kort': ['15 januari', '1 april', '1 mei'],
        'b': [b('15 januari', '15 januari. Die onthou ik.', d='jan'),
              b('1 april', '1 april. Geen grap, neem ik aan.', w='1 april is voor het mbo. Een vast aantal plekken? Dan sluit het al op 15 januari.', d='apr'),
              b('1 mei', '1 mei. Ruim op tijd.', w='1 mei is voor bachelors zonder numerus fixus. Een vast aantal plekken? Dan 15 januari.', d='mei')],
        'bron': ['roFixus']},
    'mboWaar': {'soort': 'waar', 'naam': 'Mbo: waar?',
        'vraag': 'Iemand wil naar het mbo. Waar meldt die zich aan?',
        'weer': 'Mbo. Bij wie moet je dan zijn?',
        'regel': 'Mbo: aanmelden bij de school zelf.',
        'kort': ['School zelf', 'Studielink', 'DUO'],
        'b': [b('Bij de mbo-school zelf', 'Bij de school zelf. Logisch, eigenlijk.', 'Bij de mbo-school zelf.'),
              b('Via Studielink', 'Studielink. Daar gaat toch alles via?', 'Via Studielink. Daar gaat alles via.', 'Studielink is voor hbo en universiteit. Voor het mbo ga je naar de school zelf.'),
              b('Bij DUO', 'DUO. Klinkt officieel genoeg.', 'Bij DUO. Die regelen dat.', 'DUO gaat over je beurs en je lening. Voor het mbo ga je naar de school zelf.')],
        'bron': ['roMboAanmelden', 'kmAanmelden']},
    'mboTot': {'soort': 'datum', 'naam': 'Mbo: tot wanneer?',
        'vraag': 'En het mbo? Tot welke dag kan dat?',
        'weer': 'Het mbo weer. Welke datum was dat?',
        'regel': 'Mbo: uiterlijk 1 april.',
        'kort': ['1 april', '15 januari', '1 mei'],
        'b': [b('1 april', '1 april. Opschrijven hoeft niet.', d='apr'),
              b('15 januari', '15 januari. Dat is streng.', w='15 januari hoort bij een numerus fixus. Voor het mbo heb je tot en met 1 april.', d='jan'),
              b('1 mei', '1 mei. Daar kan ik mee leven.', w='1 mei is voor bachelors. Het mbo is een maand eerder: 1 april.', d='mei')],
        'bron': ['roMboAanmelden', 'stb2016362']},
    'bachelor': {'soort': 'datum', 'naam': 'Andere bachelor',
        'vraag': 'Hbo of universiteit, zonder numerus fixus. Tot welke dag kan dat?',
        'weer': 'Hbo of universiteit, plek voor iedereen. Tot wanneer?',
        'regel': 'Andere bachelor (hbo of universiteit): via Studielink, uiterlijk 1 mei. Met selectie soms eerder.',
        'kort': ['1 mei', '15 januari', '1 april'],
        'b': [b('1 mei', '1 mei. Makkelijk zat.', d='mei'),
              b('15 januari', '15 januari. Midden in de toetsweek. Oké.', w='15 januari geldt alleen bij een numerus fixus. Andere bachelors: 1 mei.', d='jan'),
              b('1 april', '1 april. Staat.', w='1 april is voor het mbo. Hbo en universiteit zonder numerus fixus: 1 mei.', d='apr')],
        'bron': ['roDeadline', 'skAanmelden']},
    'teLaat': {'soort': 'laat', 'naam': 'Te laat',
        'vraag': 'En als iemand te laat is? Wat zeg ik dan?',
        'weer': 'Te laat aangemeld. Wat zeg ik dan ook alweer?',
        'regel': 'Te laat? Dan mag de opleiding meestal nee zeggen. Bel toch: soms kan het nog.',
        'kort': ['Bellen', 'Maakt niet uit', 'Wacht een jaar'],
        'b': [b('Bel: soms kan het nog', 'Bellen. Dat kan ik aanraden.', 'Bel de opleiding. Soms kan het nog.'),
              b('Maakt niet uit', 'Maakt niet uit. Fijne boodschap.', 'Maakt niet uit. Ze moeten je nemen.', 'Dat moeten ze meestal niet. Na de laatste dag mag de opleiding nee zeggen. Bel dus snel.'),
              b('Jammer, wacht een jaar', 'Een jaar wachten. Dat wordt een vervelend gesprek.', 'Jammer. Volgend jaar weer.', 'Opgeven is te snel. De opleiding mag nee zeggen, maar soms kan het nog. Bel.')],
        'bron': ['roDeadline', 'roAanmelden']},
    # ----- stoppen -----
    'beurs': {'soort': 'stop', 'naam': 'Stoppen: de beurs',
        'vraag': 'Iemand stopt in jaar 1. Voor welke dag, als je je beurs niet wilt terugbetalen?',
        'weer': 'Stoppen in jaar 1, eerste beurs. Voor welke dag?',
        'regel': 'Jaar 1, je eerste beurs: stop vóór 1 februari. Dan wordt hij een gift, als je dat studiejaar geen nieuwe krijgt.',
        'kort': ['Vóór 1 februari', 'Vóór 1 mei', 'Maakt niet uit'],
        'b': [b('Vóór 1 februari', 'Vóór 1 februari. Duidelijk.', 'Stop vóór 1 februari.'),
              b('Vóór 1 mei', 'Vóór 1 mei. Weer die 1 mei.', 'Rustig aan. Vóór 1 mei is prima.', '1 mei is een dag voor aanmelden. Stoppen in jaar 1 doe je vóór 1 februari.'),
              b('Maakt niet uit', 'Maakt niet uit. Dat hoort iedereen graag.', 'De dag maakt niet uit.', 'De dag telt juist. Na 1 februari wordt je beurs pas een gift met een diploma binnen 10 jaar.')],
        'bron': ['duoEerstejaars', 'skFeb', 'wsf510', 'duoGift']},
    'lening': {'soort': 'geld', 'naam': 'De lening',
        'vraag': 'En geld dat je leent bij DUO? Moet dat terug?',
        'weer': 'De lening bij DUO. Hoe zat dat?',
        'regel': 'Een lening betaal je altijd terug.',
        'kort': ['Altijd terug', 'Een gift', 'Na 10 jaar weg'],
        'b': [b('Altijd terugbetalen', 'Altijd terug. Dat wordt geen leuk gesprek.', 'Een lening betaal je altijd terug.'),
              b('Wordt ook een gift', 'Een gift. Aardig van DUO.', 'Die krijg je van DUO.', 'Alleen de beurs kan een gift worden. Een lening betaal je altijd terug.'),
              b('Weg na tien jaar', 'Na tien jaar weg. Die onthou ik voor mezelf.', 'Tien jaar wachten. Dan is hij weg.', 'Tien jaar is de tijd voor je diploma. Dan wordt je beurs een gift. Je lening nooit.')],
        'bron': ['duoEerstejaars', 'duoGift']},
    'zelf': {'soort': 'regel', 'naam': 'Wie zet het stop?',
        'vraag': 'Iemand stopt met de studie. Wie zet de beurs en het reisproduct (gratis ov) stop?',
        'weer': 'Beurs en gratis ov. Wie zet die uit?',
        'regel': 'Zelf doen: je beurs in Mijn DUO, je reisproduct (gratis ov) bij een ophaalautomaat.',
        'kort': ['Zelf doen', 'Vanzelf', 'De school'],
        'b': [b('Dat doe je zelf', 'Zelf doen. Geef ik door.', 'Dat doe je zelf. In Mijn DUO, en bij de ophaalautomaat.'),
              b('Dat gaat vanzelf', 'Vanzelf. Het mooiste woord dat er is.', 'Dat gaat vanzelf. Je hoeft niks te doen.', 'Er gaat niets vanzelf uit. Reis je te lang door? Dan krijg je een schuld.'),
              b('Dat doet de school', 'De school. Scheelt weer een telefoontje.', 'Dat regelt de school voor je.', 'De school doet dat niet voor je. Zet het zelf stop, anders kun je een schuld krijgen.')],
        'bron': ['duoEerstejaars', 'duoStoppen', 'duoReisproduct']},
    'mail': {'soort': 'mail', 'naam': 'Mail van DUO',
        'vraag': 'Die mail van net. DUO vraagt je om in te loggen. Wat doe je?',
        'weer': 'Weer een mail met een knop om in te loggen. En nu?',
        'regel': 'DUO zet nooit een inloglink in een mail. Ga zelf naar de site van DUO.',
        'kort': ['Zelf naar de site', 'Kijk of er DUO staat', 'Klikken'],
        'b': [b('Zelf naar de site van DUO', 'Zelf naar de site. Genoteerd.', 'Niet klikken. Ga zelf naar de site van DUO.'),
              b('Klik als er DUO boven staat', 'DUO erboven, dus echt. Waterdicht.', 'Staat er DUO boven? Dan kun je klikken.', 'Een naam boven een mail kan iedereen typen. DUO zet nooit een inloglink in een mail.'),
              b('Snel klikken', 'Snel klikken. Dan ben je er vanaf.', 'Gewoon snel klikken.', 'Haast is juist een teken van nep. DUO zet nooit een inloglink in een mail.')],
        'bron': ['duoFraude', 'fhEmail', 'roPhishing']},
    # ----- kijken -----
    'open': {'soort': 'kijk', 'naam': 'Nog geen idee',
        'vraag': 'Iemand heeft geen idee welke studie het wordt. Waar kijkt die eerst rond?',
        'weer': 'Nog geen idee, dus eerst rondkijken. Waar was dat?',
        'regel': 'Open dag: je kijkt breed rond en praat met studenten en docenten.',
        'kort': ['Open dag', 'Meeloopdag', 'Proefstuderen'],
        'b': [b('Op een open dag', 'Open dag. Daar hebben ze pennen.', 'Ga naar een open dag. Kijk daar breed rond.'),
              b('Op een meeloopdag', 'Meelopen. Gewoon achter iemand aan.', 'Loop een dag mee.', 'Een meeloopdag is voor één opleiding. Nog geen idee? Dan eerst een open dag.'),
              b('Bij proefstuderen', 'Proefstuderen. In wat, dat zien ze daar wel.', 'Ga proefstuderen.', 'Proefstuderen gaat over één opleiding. Nog geen idee? Dan eerst een open dag.')],
        'bron': ['skActiviteiten', 'skProefstuderen']},
    'mee': {'soort': 'kijk', 'naam': 'Een gewone dag',
        'vraag': 'Iemand wil een gewone lesdag zien, naast een echte student. Wat raad ik aan?',
        'weer': 'Een gewone lesdag, naast een student. Hoe heette dat?',
        'regel': 'Meeloopdag: een gewone lesdag met een student, in de echte lessen. Meld je meestal vooraf aan.',
        'kort': ['Meeloopdag', 'Open dag', 'Proefstuderen'],
        'b': [b('Een meeloopdag', 'Meeloopdag. Het woord zegt het al.', 'Een meeloopdag. Dan zit je in de echte les.'),
              b('Een open dag', 'Open dag. Het is open, en het is een dag.', 'Een open dag. Dan zie je alles.', 'Op een open dag kijk je rond. Een gewone lesdag zie je op een meeloopdag.'),
              b('Proefstuderen', 'Proefstuderen. Klinkt ongeveer hetzelfde.', 'Dat heet proefstuderen.', 'Proefstuderen is geen gewone lesdag. Die zie je op een meeloopdag.')],
        'bron': ['skActiviteiten', 'skProefstuderen']},
    'proef': {'soort': 'kijk', 'naam': 'Kan ik dit wel?',
        'vraag': 'Iemand wil testen of de stof lukt, samen met andere scholieren. Wat raad ik aan?',
        'weer': 'De stof testen, met andere scholieren. Hoe heette dat?',
        'regel': 'Proefstuderen: een korte les en een opdracht, met andere scholieren. Meld je meestal vooraf aan.',
        'kort': ['Proefstuderen', 'Open dag', 'Meeloopdag'],
        'b': [b('Proefstuderen', 'Proefstuderen. Eerst proberen. Verstandig.', 'Ga proefstuderen. Dan weet je of je het kunt.'),
              b('Een open dag', 'Open dag. Altijd goed. Denk ik.', 'Ga naar een open dag. Pak een folder.', 'Op een open dag kijk je vooral rond. De stof testen doe je bij proefstuderen.'),
              b('Een meeloopdag', 'Meelopen. Dan merk je het vanzelf.', 'Loop een dag mee.', 'Op een meeloopdag zit je in een gewone les. Zelf de stof testen doe je bij proefstuderen.')],
        'bron': ['skActiviteiten', 'skProefstuderen']},
}

# ---------- bellers ----------
# set A of B (volgt uit de klascode). dat: de dag op Brams kalender. ja: reactie op goed. nee: per fout briefje [reactie, beeld, later], x = elk ander.
# tip: waarom dit laatje. zacht: laatjes die kloppen maar de vraag niet beantwoorden, met wat de beller dan zegt. p: uiterlijk.
BELLERS = []


def bel(set_, id_, l, naam, wie, dat, v, ja, nee, tip, p, zacht=None):
    BELLERS.append({'id': id_, 'set': set_, 'l': l, 'naam': naam, 'wie': wie, 'dat': dat, 'v': v, 'ja': ja,
                    'nee': {str(k): x for k, x in nee.items()}, 'tip': tip, 'p': p, 'zacht': zacht or {}})


def P(h, hk, s, t, bril=0):
    x = {'h': h, 'hk': hk, 's': s, 't': t}
    if bril:
        x['bril'] = 1
    return x


WAAR, TOT, NU, GELD, UIT = 'Oké. Maar waar moet ik zijn?', 'Oké. Maar tot wanneer?', 'Dat weet ik. Maar wat moet ik nu?', 'Dat weet ik. Maar mijn lening?', 'Ik ben al gestopt. Wie zet het nu uit?'

# kiezen
bel('A', 'o1', 'omweg', 'Youssef', 'havo 5', [20, 11], 'Ik doe havo. Later wil ik naar de universiteit. Kan ik dat vergeten?', 'Eerst hbo dus. Het kan nog.',
    {'x': ['Top. Ik schrijf me in bij de universiteit.', 'deur', 'Juni. De universiteit laat Youssef niet toe.'], 2: ['Oké. Dan verzin ik wel iets anders.', 'bank', 'Youssef gaf zijn plan op. Dat hoefde niet.']},
    'Youssef doet havo en wil naar de universiteit. Die weg begint op het hbo.', P('krul', '#17110d', '#b9804f', '#e4663f'))
bel('A', 'o2', 'omweg', 'Elif', 'havo 5', [9, 12], 'Informatica aan de universiteit, dat wil ik. Maar ik zit op de havo. En nu?', 'HBO-ICT dus. En dan verder kijken.',
    {'x': ['Mooi. Tot september dan.', 'deur', 'Juni. De universiteit laat Elif niet toe.'], 2: ['O. Dan stop ik met zoeken.', 'bank', 'Elif gaf het op. Er was een omweg.']},
    'Elif zit op de havo. De weg naar de universiteit begint op het hbo.', P('hoofddoek', '#c65b7c', '#d9a57a', '#7a3350'))
bel('B', 'o3', 'omweg', 'Jules', 'havo 5', [14, 1], 'Mijn vader zegt: met havo kom je nooit op de universiteit. Klopt dat?', 'Mooi. Dat ga ik hem vanavond vertellen.',
    {'x': ['Dan sla ik het hbo over.', 'deur', 'Juni. De universiteit laat Jules niet toe.'], 2: ['Dan had mijn vader gelijk. Vervelend.', 'bank', 'Jules gaf het op. Er was een omweg.']},
    'Jules doet havo. Via het hbo kan de universiteit soms toch.', P('kort', '#6b3d1f', '#efc39f', '#3f79c9', 1))
bel('B', 'o4', 'omweg', 'Maud', 'havo 5', [3, 2], 'Havo bijna klaar. Het liefst wil ik naar de universiteit. Wat is mijn eerste stap?', 'Eerst een jaar hbo. Ik snap het.',
    {'x': ['Fijn. Dan meld ik me daar meteen aan.', 'deur', 'Juni. Maud mag niet starten met havo.'], 2: ['Au. Nou, bedankt.', 'bank', 'Maud gaf het op. Er was een omweg.']},
    'Maud doet havo. Haar eerste stap is het hbo.', P('lang', '#c9852f', '#f6d0b0', '#4d9e8c'))
bel('A', 'v1', 'vwombo', 'Bente', 'vwo 6', [5, 2], 'Straks heb ik vwo. Maar ik wil iets met mijn handen doen. Mag ik naar het mbo?', 'Mooi. Nu nog thuis vertellen.',
    {'x': ['O. Dan maar iets saais.', 'bank', 'September. Bente doet een studie die niet past.'], 2: ['Een jaar hbo? Voor niks?', 'borden', 'Bente doet een jaar hbo. Dat hoefde niet.']},
    'Bente haalt vwo. Dan mag je ook naar het mbo.', P('knot', '#e0b155', '#f7d4b8', '#d9583f'))
bel('A', 'v2', 'vwombo', 'Samir', 'vwo 6', [12, 3], 'Mijn oma zegt: van vwo ga je niet naar het mbo. Dat mag niet eens. Heeft ze gelijk?', 'Oké. Ik vertel het haar rustig.',
    {'x': ['Oma heeft altijd gelijk.', 'bank', 'Samir koos iets anders. Het mocht gewoon.'], 2: ['Eerst hbo dus. Oké.', 'borden', 'Samir doet een jaar hbo. Dat hoefde niet.']},
    'Samir haalt vwo. Dan mag je ook naar het mbo.', P('krul', '#1b120c', '#c28a5b', '#5d6fd3', 1))
bel('B', 'v3', 'vwombo', 'Kees', 'vwo 6', [18, 11], 'Vwo, en dan mbo 4. Iedereen kijkt me raar aan. Mag het gewoon?', 'Mooi. Laat ze maar kijken.',
    {'x': ['Dan hadden ze toch gelijk.', 'bank', 'Kees gaf zijn plan op. Het mocht gewoon.'], 2: ['Een jaar hbo dus. Prima. Nee, niet prima.', 'borden', 'Kees doet een jaar hbo. Dat hoefde niet.']},
    'Kees haalt vwo. Dan mag je ook naar het mbo.', P('pet', '#8a5426', '#f0c4a0', '#3d9a66'))
bel('B', 'v4', 'vwombo', 'Wies', 'vwo 6', [25, 1], 'Sport en bewegen, dat is mbo 4. Ik doe vwo. Mag ik daarheen?', 'Dan is dat geregeld.',
    {'x': ['Balen. Dan niet.', 'bank', 'Wies gaf haar plan op. Het mocht gewoon.'], 2: ['Een jaar hbo dan maar.', 'borden', 'Wies doet een jaar hbo. Dat hoefde niet.']},
    'Wies haalt vwo. Dan mag je ook naar het mbo.', P('staart', '#5a3018', '#f3c7a4', '#f0a13a'))
bel('A', 'h1', 'mbohbo', 'Dounia', 'mbo 4', [10, 12], 'Ik haal dit jaar mbo 4. HBO-ICT lijkt me mooi. Moet ik eerst nog havo doen?', 'Geen havo. Dat scheelt.',
    {'x': ['Terug naar de havo dus.', 'borden', 'Dounia zit weer op de havo. Dat hoefde niet.'], 2: ['Wachten tot mijn 21e. Lang, hoor.', 'bank', 'Dounia wacht. Dat hoefde niet.']},
    'Dounia haalt mbo 4. Dan mag je meteen naar het hbo.', P('lang', '#1a130f', '#c99466', '#8a62c9'))
bel('A', 'h2', 'mbohbo', 'Rico', 'mbo 4', [22, 1], 'Mijn baas zegt: na mbo 4 ben je uitgeleerd. Maar ik wil naar het hbo. Mag dat?', 'Dan moet ik mijn baas iets vertellen.',
    {'x': ['Eerst havo? Laat dan maar.', 'bank', 'Rico gaf het op. Het mocht meteen.'], 2: ['Dan blijf ik nog even werken.', 'bank', 'Rico wacht. Dat hoefde niet.']},
    'Rico haalt mbo 4. Dan mag je meteen naar het hbo.', P('kort', '#201510', '#a9713f', '#e5b32e'))
bel('B', 'h3', 'mbohbo', 'Selin', 'mbo 4', [15, 11], 'Nog een half jaar, dan is mijn mbo 4 af. Ik wil door naar het hbo. Kan dat in september?', 'Goed. Dan hou ik mijn rugzak.',
    {'x': ['Eerst havo? Serieus?', 'borden', 'Selin zit weer op de havo. Dat hoefde niet.'], 2: ['O. Dan zoek ik een baantje.', 'bank', 'Selin wacht. Dat hoefde niet.']},
    'Selin haalt mbo 4. Dan mag je meteen naar het hbo.', P('knot', '#2a1a14', '#dba679', '#3b8fc4', 1))
bel('B', 'h4', 'mbohbo', 'Teun', 'mbo 4', [8, 2], 'Ik ben 19 en haal mbo 4. Moet ik wachten tot mijn 21e voor het hbo?', 'Twee jaar gewonnen met één telefoontje.',
    {'x': ['Eerst havo dus. Oké.', 'borden', 'Teun zit weer op de havo. Dat hoefde niet.'], 2: ['Dacht ik al. Tot over twee jaar.', 'bank', 'Teun wacht twee jaar. Dat hoefde niet.']},
    'Teun haalt mbo 4. Dan mag je meteen naar het hbo.', P('pet', '#caa04c', '#f4c9a5', '#c9473c'))

# aanmelden
bel('A', 'f1', 'fixus', 'Jip', 'vwo 6', [12, 1], 'Ik wil Fysiotherapie. Er is een vast aantal plekken. Kan ik nog even wachten?', 'Dat is vrijdag al. Ik moet gaan.',
    {'x': ['Chill. Dan wacht ik nog even.', 'deur', '16 januari. De aanmelding is dicht.']},
    'Een vast aantal plekken heet een numerus fixus. Dan is 15 januari de laatste dag.', P('krul', '#5a2f1c', '#8a5a3a', '#f2b33d'))
bel('A', 'f2', 'fixus', 'Mees', 'havo 5', [10, 1], 'Mijn mentor zegt: jouw studie heeft een numerus fixus. Hoelang heb ik nog?', 'Vijf dagen. Oké. Ik begin nu.',
    {'x': ['Dan eerst de toetsweek.', 'deur', '20 januari. De aanmelding is dicht.']},
    'Mees zei het zelf: numerus fixus. Dan is 15 januari de laatste dag.', P('kort', '#d9a441', '#f3c6a0', '#3d7dd8'))
bel('B', 'f3', 'fixus', 'Nora', 'vwo 6', [13, 1], 'Bij mijn studie passen maar zoveel mensen. Op is op. Red ik het volgende maand nog?', 'Nee dus. Vanavond nog.',
    {'x': ['Top. Ik zet het in februari.', 'deur', 'Februari. De aanmelding is dicht.']},
    'Op is op: dat is een numerus fixus. Dan is 15 januari de laatste dag.', P('lang', '#1d1a26', '#c98d62', '#e2574c'))
bel('B', 'f4', 'fixus', 'Levi', 'havo 5', [11, 1], 'Mijn studie heeft maar een vast aantal plekken. Is 1 februari vroeg genoeg?', 'Vrijdag al. Goed dat ik bel.',
    {'x': ['Mooi. Dan heb ik drie weken.', 'deur', '1 februari. De aanmelding is dicht.']},
    'Een vast aantal plekken heet een numerus fixus. Dan is 15 januari de laatste dag.', P('kort', '#3a2116', '#e9bb93', '#6a9c3f', 1))
bel('A', 'w1', 'mboWaar', 'Dina', 'havo 5', [3, 3], 'Sport en bewegen, mbo 4. Mijn laptop staat open. Waar moet ik zijn?', 'De site van de school. Gevonden.',
    {'x': ['Oké, ik typ het in.', 'zoek', 'Drie uur later. Dina zoekt nog steeds.']},
    'Dina vraagt waar. Voor het mbo is dat bij de school zelf.', P('staart', '#2a1a12', '#b87848', '#5bb98c'), {'mboTot': WAAR})
bel('A', 'w2', 'mboWaar', 'Milan', 'vwo 6', [10, 2], 'Ja echt: vwo, en dan toch mbo. Waar meld ik me aan?', 'Bij de school. Simpel zat.',
    {'x': ['Fijn, even kijken.', 'zoek', 'Een week later. Milan staat nergens op de lijst.']},
    'Milan vraagt waar. Voor het mbo is dat bij de school zelf, ook met vwo.', P('kort', '#3a2417', '#e6b48c', '#8c6bd1', 1), {'mboTot': WAAR, 'vwombo': WAAR})
bel('B', 'w3', 'mboWaar', 'Roos', 'havo 5', [2, 2], 'Software developer, mbo 4. Mijn zus deed haar hbo via Studielink. Waar ga ik heen?', 'Anders dan mijn zus dus. Goed.',
    {'x': ['Dan vraag ik mijn zus wel.', 'zoek', 'Drie uur later. Roos en haar zus zoeken nog.']},
    'Roos vraagt waar. Haar zus deed hbo. Het mbo gaat via de school zelf.', P('knot', '#c8542b', '#f6cfae', '#2f8f9d'), {'mboTot': WAAR})
bel('B', 'w4', 'mboWaar', 'Fenne', 'havo 5', [19, 1], 'Ik wil naar het mbo. Op Studielink vind ik mijn opleiding niet. Waar moet ik wel zijn?', 'Verkeerde site dus. Het lag niet aan mij.',
    {'x': ['Dan zoek ik nog even door.', 'zoek', 'Een week later. Fenne zoekt nog steeds.']},
    'Fenne vraagt waar. Voor het mbo is dat bij de school zelf.', P('lang', '#7c4a24', '#f1c6a2', '#d56a9b'), {'mboTot': WAAR})
bel('A', 'm1', 'mboTot', 'Emre', 'vwo 6', [20, 3], 'Software developer, mbo 4. Kan ik me nog aanmelden?', 'Twaalf dagen. Ik doe het vanavond.',
    {'x': ['O, laat maar dan.', 'bank', 'Emre gaf het op. Het kon nog twaalf dagen.'], 2: ['Top. Dan ga ik eerst op vakantie.', 'deur', '20 april. De school mag nu nee zeggen.']},
    'Emre wil naar het mbo. Dan is 1 april de laatste dag.', P('krul', '#17130f', '#d49a6a', '#e8574e'), {'mboWaar': TOT})
bel('A', 'm2', 'mboTot', 'Sofie', 'havo 5', [28, 3], 'Ik wil Sport en bewegen, mbo 4. Heb ik nog even?', 'Vier dagen. Dat is niet even.',
    {'x': ['Balen. Dan niet.', 'bank', 'Sofie gaf het op. Het kon nog vier dagen.'], 2: ['Fijn. Geen haast dus.', 'deur', '15 april. De school mag nu nee zeggen.']},
    'Sofie wil naar het mbo. Dan is 1 april de laatste dag.', P('lang', '#e3b54f', '#f7d3b5', '#4aa36b'), {'mboWaar': TOT})
bel('B', 'm3', 'mboTot', 'Tygo', 'havo 5', [25, 3], 'Toch liever mbo dan hbo. Is het daar al te laat voor?', 'Nog een week. Dat red ik.',
    {'x': ['Zie je wel. Te laat.', 'bank', 'Tygo gaf het op. Het kon nog een week.'], 2: ['Relax. Ik slaap er een maand over.', 'deur', '25 april. De school mag nu nee zeggen.']},
    'Tygo is nog niet te laat. Voor het mbo is 1 april de laatste dag.', P('pet', '#6b3f22', '#eec19a', '#f08a3c'), {'mboWaar': TOT})
bel('B', 'm4', 'mboTot', 'Nina', 'vwo 6', [22, 3], 'Mbo, in september. Mijn vriendin zegt: je hebt nog alle tijd. Klopt dat?', 'Tien dagen. Ze had het mis.',
    {'x': ['O nee. Al te laat?', 'bank', 'Nina gaf het op. Het kon nog tien dagen.'], 2: ['Zie je wel. Ik heb de tijd.', 'deur', '20 april. De school mag nu nee zeggen.']},
    'Nina wil naar het mbo. Dan is 1 april de laatste dag.', P('afro', '#1c130e', '#8f5b36', '#49b0a4'), {'mboWaar': TOT})
bel('A', 'b1', 'bachelor', 'Noor', 'vwo 6', [20, 4], 'Informatica, universiteit. Geen numerus fixus. Ben ik te laat?', 'Gelukkig. Ik doe het vandaag nog.',
    {'x': ['O nee. Dan maar een tussenjaar.', 'bank', 'Noor zit thuis. Het kon nog elf dagen.']},
    'Noor zei: geen numerus fixus. Dan is 1 mei de laatste dag.', P('hoofddoek', '#3b7ea1', '#d8a477', '#274b5e'))
bel('A', 'b2', 'bachelor', 'Lars', 'havo 5', [15, 4], 'HBO-ICT. Daar is plek voor iedereen. Kan het nog?', 'Mooi. Vanavond Studielink.',
    {'x': ['Te laat? Dan ga ik wel gamen.', 'bank', 'Lars gaf het op. Het kon nog zestien dagen.']},
    'Plek voor iedereen, dus geen numerus fixus. Hbo: uiterlijk 1 mei.', P('kort', '#8c5a2e', '#f1c39c', '#5a5fd0', 1))
bel('B', 'b3', 'bachelor', 'Imani', 'vwo 6', [25, 4], 'Bewegingswetenschappen, universiteit. Geen vaste plekken. Wat is mijn laatste dag?', '1 mei is een zaterdag. Ik doe het vrijdag.',
    {'x': ['Dan was ik dus al te laat.', 'bank', 'Imani gaf het op. Het kon nog zes dagen.']},
    'Universiteit, en geen numerus fixus: uiterlijk 1 mei.', P('afro', '#1b1410', '#7a4a2c', '#f2c230'))
bel('B', 'b4', 'bachelor', 'Casper', 'havo 5', [2, 4], 'Hbo, geen vast aantal plekken. Het is 2 april. Is de deur al dicht?', 'Nog een kleine maand. Dat lukt.',
    {'x': ['Dicht dus. Volgend jaar dan maar.', 'bank', 'Casper gaf het op. Het kon nog 29 dagen.']},
    'Hbo, en geen numerus fixus: uiterlijk 1 mei.', P('krul', '#b8743a', '#f5cda9', '#56779e'))
bel('A', 't1', 'teLaat', 'Stijn', 'havo 5', [10, 5], 'HBO-ICT. Helemaal vergeten. Kan september nog?', 'Dan bel ik nu. Leuk gesprek wordt dat.',
    {'x': ['Oké. Dan bel ik niet.', 'bank', 'September. Stijn staat op geen enkele lijst.']},
    '10 mei is na 1 mei. Stijn is te laat. Dan helpt alleen bellen.', P('pet', '#4a2f1d', '#f0c5a2', '#3f8f6d'), {'bachelor': NU})
bel('A', 't2', 'teLaat', 'Fleur', 'vwo 6', [4, 5], 'Informatica. Ik dacht dat het tot eind mei kon. Wat nu?', 'Bellen dus. Ik hou niet van bellen.',
    {'x': ['Oké. Dan hoef ik niets te doen.', 'bank', 'September. Fleur staat op geen enkele lijst.']},
    'Fleur is drie dagen te laat. Dan helpt alleen bellen.', P('knot', '#7b3f98', '#f5cfb2', '#e88fb0'), {'bachelor': NU})
bel('B', 't3', 'teLaat', 'Omar', 'havo 5', [9, 4], 'Sport en bewegen, mbo. Ik ben acht dagen te laat. Wat nu?', 'Ik bel de school. Nu.',
    {'x': ['Duidelijk. Dan doe ik niets.', 'bank', 'September. Omar staat op geen enkele lijst.']},
    'Omar weet al dat het te laat is. De vraag is: wat nu? Bellen.', P('krul', '#120e0b', '#a8703f', '#d14b57'), {'mboTot': NU, 'mboWaar': NU})
bel('B', 't4', 'teLaat', 'Isa', 'vwo 6', [6, 5], 'Vijf dagen te laat voor het hbo. Mijn moeder zegt: ze moeten je nemen. Is dat zo?', 'Bellen dus. En netjes blijven.',
    {'x': ['Top. Dan doe ik rustig aan.', 'bank', 'September. Isa staat op geen enkele lijst.'], 2: ['Een jaar wachten. Au.', 'bank', 'Isa belde niet. Misschien had het nog gekund.']},
    'Isa is te laat. Dan mag het hbo nee zeggen. Bellen helpt soms.', P('staart', '#a4471f', '#f8d5bb', '#3e8a9b', 1), {'bachelor': NU})

# stoppen: allemaal van havo of vwo, eerste beurs
bel('A', 's1', 'beurs', 'Jesse', 'jaar 1 hbo, na de havo', [16, 12], 'Verkeerde studie. Het is mijn eerste beurs. Kan ik wachten tot de zomer?', 'Dan praat ik deze week met mijn studieadviseur.',
    {'x': ['Lekker. Dan maak ik het jaar vol.', 'brief', 'Juli. Jesse stopt. De beurs is nog geen gift.'], 1: ['April dan. Prima.', 'brief', 'April. Jesse stopt. De beurs is nog geen gift.']},
    'Jesse vraagt wanneer stoppen slim is. Dat is vóór 1 februari.', P('kort', '#b5652b', '#f4cba6', '#4d8bd0'))
bel('A', 's2', 'beurs', 'Fay', 'jaar 1 universiteit, na het vwo', [20, 1], 'Ik twijfel al weken. Het is mijn eerste beurs. Slaap ik er nog een maandje over?', 'Nee dus. Morgen naar de studieadviseur.',
    {'x': ['Fijn. Dan slaap ik nog even.', 'brief', 'Maart. Fay stopt. De beurs is nog geen gift.']},
    'Fay wil weten wanneer stoppen nog slim is: vóór 1 februari.', P('staart', '#1a1520', '#e9b893', '#f0a63a'))
bel('B', 's3', 'beurs', 'Bilal', 'jaar 1 hbo, na de havo', [10, 11], 'Ik ga stoppen. Het is mijn eerste beurs. Welke dag moet ik onthouden?', 'Die zet ik in mijn telefoon.',
    {'x': ['Oké. Dan heb ik alle tijd.', 'brief', 'April. Bilal stopt. De beurs is nog geen gift.']},
    'Bilal vraagt een dag om te stoppen: vóór 1 februari.', P('krul', '#15100c', '#c58c5c', '#3fa58a', 1))
bel('B', 's4', 'beurs', 'Merel', 'jaar 1 hbo, na de havo', [6, 1], 'Deze studie past niet bij mij. Eerste beurs. Maak ik het jaar beter eerst af?', 'Dan bel ik morgen mijn studieadviseur.',
    {'x': ['Goed. Dan zit ik het uit.', 'brief', 'Juli. Merel stopt. De beurs is nog geen gift.']},
    'Merel vraagt of wachten slim is. Nee: stop vóór 1 februari.', P('lang', '#8f4a21', '#f6cfb0', '#6f66c4'))
bel('A', 'l1', 'lening', 'Lieke', 'jaar 1 universiteit', [14, 12], 'Ik stop per 1 januari. Mijn beurs wordt een gift. Mijn lening ook, toch?', 'O. Dan ga ik sparen.',
    {'x': ['Mooi. Dan koop ik een scooter.', 'brief', 'Later. DUO wil de lening terug. De scooter is al weg.']},
    'Lieke vraagt naar de lening. Die betaal je altijd terug.', P('lang', '#b5482a', '#f8d6bb', '#6f8f3f'), {'beurs': GELD})
bel('A', 'l2', 'lening', 'Joris', 'jaar 1 hbo', [20, 11], 'Ik leen elke maand bij DUO. Mag ik dat ooit houden?', 'Nee dus. Dan leen ik minder.',
    {'x': ['Mooi. Dan leen ik nog wat meer.', 'brief', 'Later. DUO wil alles terug.']},
    'Joris leent. Een lening betaal je altijd terug.', P('pet', '#c79a4b', '#f3c9a6', '#d85c3a'))
bel('B', 'l3', 'lening', 'Amina', 'jaar 2 universiteit', [8, 3], 'Ik leende ook bij DUO. Haal ik mijn diploma, ben ik er dan vanaf?', 'Au. Goed om te weten.',
    {'x': ['Heerlijk. Nooit meer aan denken.', 'brief', 'Later. DUO dacht er wel aan.']},
    'Amina vraagt naar de lening. Die moet terug, ook met diploma.', P('hoofddoek', '#a23b5f', '#cf9566', '#5e2a40'))
bel('B', 'l4', 'lening', 'Ties', 'stopt met hbo', [28, 1], 'Ik ben op tijd met stoppen. Dan is mijn lening toch ook weg?', 'Oké. De beurs wel, de lening niet.',
    {'x': ['Heerlijk. Nieuwe telefoon.', 'brief', 'Later. DUO wil de lening terug. De telefoon is al stuk.']},
    'Ties vraagt naar de lening. Die betaal je altijd terug.', P('kort', '#d8b065', '#f7d2b3', '#2f7f74', 1), {'beurs': GELD})
bel('A', 'z1', 'zelf', 'Daan', 'gestopt in jaar 1', [11, 1], 'Ik ben gestopt. Mijn gratis ov valt nu vanzelf uit, toch?', 'Dan loop ik nu naar de automaat.',
    {'x': ['Top. Dan reis ik nog even door.', 'brief', 'Daan reisde door. Nu is er een schuld.']},
    'Daan vraagt wie het gratis ov uitzet. Dat doe je zelf.', P('kort', '#e0b050', '#f6cdac', '#7a5bd0'), {'beurs': UIT})
bel('A', 'z2', 'zelf', 'Puck', 'stopt met hbo', [18, 1], 'Ik stop. Wie regelt mijn beurs en mijn ov?', 'Ik dus. Oké. Lijstje maken.',
    {'x': ['Fijn. Dan doe ik niets.', 'brief', 'Puck reisde door. Nu is er een schuld.']},
    'Puck vraagt wie het regelt. Dat doe je zelf.', P('knot', '#2b2b38', '#eab88f', '#e5b32e'), {'beurs': 'Oké. Maar wie zet het uit?'})
bel('B', 'z3', 'zelf', 'Sem', 'stopt met de universiteit', [25, 1], 'Ik heb me uitgeschreven. Dan is alles bij DUO ook klaar, toch?', 'Nog niet klaar dus. Ik log in.',
    {'x': ['Mooi. Laptop dicht.', 'brief', 'Sem reisde door. Nu is er een schuld.']},
    'Uitschrijven is niet genoeg. Beurs en ov zet Sem zelf stop.', P('afro', '#1a120d', '#8c5733', '#4fb0c6'), {'beurs': UIT})
bel('B', 'z4', 'zelf', 'Roan', 'gestopt met hbo', [12, 12], 'De school weet dat ik weg ben. Die zet mijn gratis ov toch wel uit?', 'Nee dus. Ik fiets naar de automaat.',
    {'x': ['Fijn. Dan pak ik de trein.', 'brief', 'Roan reisde door. Nu is er een schuld.']},
    'Roan vraagt wie het gratis ov uitzet. Dat doe je zelf.', P('pet', '#2c1b12', '#d79f72', '#8d4fb0'), {'beurs': UIT})
bel('A', 'p1', 'mail', 'Aylin', 'jaar 1 hbo', [9, 2], 'DUO mailt: log vandaag in via deze knop. Doen?', 'Weg ermee. Ik ga zelf naar de site.',
    {'x': ['Oké. Geklikt.', 'dief', 'Een oplichter heeft nu de inlog van Aylin.']},
    'Aylin kreeg een mail met een inlogknop. Die stuurt DUO nooit.', P('lang', '#241712', '#d9a679', '#e46a86'))
bel('A', 'p2', 'mail', 'Thijs', 'jaar 1 universiteit', [2, 3], 'Een mail: mijn beurs stopt vandaag, tenzij ik via de link inlog. Wat nu?', 'Rustig. Eerst zelf kijken.',
    {'x': ['Snel dan. Geklikt.', 'dief', 'Een oplichter heeft nu de inlog van Thijs.']},
    'Thijs kreeg een mail met een inloglink. Die stuurt DUO nooit.', P('krul', '#a05a2a', '#f4cda9', '#4c9a5f'))
bel('B', 'p3', 'mail', 'Indy', 'jaar 1 hbo', [21, 1], 'DUO stuurt mij een inloglink. De naam klopt. Veilig dus?', 'Een naam zegt niets. Snap ik.',
    {'x': ['Dacht ik al. Geklikt.', 'dief', 'Een oplichter heeft nu de inlog van Indy.']},
    'Indy kreeg een inloglink. Die stuurt DUO nooit.', P('staart', '#d2603a', '#f7d2b4', '#3c6fb8'))
bel('B', 'p4', 'mail', 'Guus', 'jaar 1 universiteit', [14, 2], 'DUO mailt: er is iets mis. Log binnen een uur in via de knop. Wat doe ik?', 'Niet klikken. Zelf naar de site.',
    {'x': ['Een uur is kort. Geklikt.', 'dief', 'Een oplichter heeft nu de inlog van Guus.']},
    'Guus kreeg een mail met een inlogknop. Die stuurt DUO nooit.', P('kort', '#6d4a2b', '#f2c8a6', '#c95f8a', 1))

# kijken
bel('A', 'k1', 'open', 'Olaf', 'havo 5', [16, 11], 'Techniek, zorg, iets met dieren. Ik heb echt geen idee. Waar begin ik?', 'Eerst rondkijken. Dat kan ik.',
    {'x': ['Eén dag in de zorg dan.', 'borden', 'Olaf zag één opleiding. Van de rest weet Olaf niets.'], 2: ['Een proefles. In wat eigenlijk?', 'borden', 'Olaf kreeg les in iets wat niet past.']},
    'Olaf heeft nog geen idee. Dan kijk je eerst breed, op een open dag.', P('kort', '#c98a3c', '#f6cfae', '#3f9a94'))
bel('A', 'k2', 'open', 'Hanna', 'vwo 6', [30, 11], 'Ik wil eerst zien wat er allemaal is. Kiezen doe ik later. Wat raad je aan?', 'Goed. Dan hoef ik nog niks te kiezen.',
    {'x': ['Eén opleiding. Dat is wel weinig.', 'borden', 'Hanna zag één opleiding. De rest niet.']},
    'Hanna wil zien wat er allemaal is. Dat doe je op een open dag.', P('lang', '#3c2417', '#f0c3a0', '#e7953a', 1))
bel('B', 'k3', 'open', 'Pim', 'havo 5', [23, 11], 'Thuis vragen ze elke dag wat ik word. Geen idee. Waar kan ik rondkijken?', 'Dan heb ik eindelijk iets te vertellen.',
    {'x': ['Eén opleiding dan. Welke?', 'borden', 'Pim zag één opleiding. Van de rest weet Pim niets.']},
    'Pim heeft nog geen idee. Dan kijk je eerst breed, op een open dag.', P('krul', '#e2a94c', '#f8d4b6', '#6b8fd6'))
bel('B', 'k4', 'open', 'Zeynep', 'vwo 6', [7, 12], 'Ik twijfel tussen vijf studies. Echt vijf. Waar begin ik met kijken?', 'Goed. Dan streep ik er daar een paar weg.',
    {'x': ['Dan blijven er nog vier over.', 'borden', 'Zeynep zag één studie. De andere vier niet.']},
    'Zeynep twijfelt nog tussen vijf studies. Dan kijk je eerst breed, op een open dag.', P('hoofddoek', '#4a7f5b', '#dfae84', '#2c5340'))
bel('A', 'e1', 'mee', 'Rosa', 'vwo 6', [18, 1], 'Ik weet al wat ik wil. Maar hoe is een gewone dinsdag daar?', 'Een dag in het echt. Goed.',
    {'x': ['Druk hier. En veel pennen.', 'borden', 'Rosa heeft zes pennen. Een gewone les zag Rosa niet.'], 2: ['Een proefles dan.', 'borden', 'Rosa kreeg een les voor scholieren. Geen gewone dag.']},
    'Rosa wil een gewone dag zien. Dat is een meeloopdag.', P('knot', '#9c3f22', '#f5caa8', '#4a8f5c'))
bel('A', 'e2', 'mee', 'Jamal', 'havo 5', [1, 2], 'Ik wil naast een student zitten, in een echte les. Kan dat?', 'Ik ga achterin zitten. Voor de zekerheid.',
    {'x': ['Ik zie alleen een kraam met folders.', 'borden', 'Jamal zag de hal. Geen echte les.'], 2: ['Allemaal scholieren hier.', 'borden', 'Jamal zat tussen scholieren. Niet naast een student.']},
    'Jamal wil in een echte les zitten. Dat is een meeloopdag.', P('kort', '#140f0c', '#7d4d2e', '#e2b63b'))
bel('B', 'e3', 'mee', 'Evi', 'havo 5', [27, 1], 'Op de website lacht iedereen. Ik wil een normale lesdag zien. Hoe doe ik dat?', 'Eens kijken of ze dan ook lachen.',
    {'x': ['Hier lacht ook iedereen.', 'borden', 'Evi zag kraampjes. Geen normale lesdag.'], 2: ['Een les met een opdracht. Oké.', 'borden', 'Evi kreeg een les voor scholieren. Geen normale dag.']},
    'Evi wil een normale lesdag zien. Dat is een meeloopdag.', P('staart', '#e6c06a', '#f9d8be', '#b8517e'))
bel('B', 'e4', 'mee', 'Dirk', 'vwo 6', [10, 2], 'Mijn keuze is klaar. Nu wil ik een dag meedoen, tussen de studenten. Wat zoek ik?', 'Dan doe ik alsof ik al student ben.',
    {'x': ['Een rondleiding. Leuk.', 'borden', 'Dirk zag de kantine. Geen gewone les.'], 2: ['Hé, allemaal scholieren.', 'borden', 'Dirk zat tussen scholieren. Niet tussen studenten.']},
    'Dirk wil een dag meedoen tussen studenten. Dat is een meeloopdag.', P('pet', '#7a5230', '#f3c8a3', '#356fb0', 1))
bel('A', 'q1', 'proef', 'Tobias', 'vwo 6', [25, 11], 'Is die studie te moeilijk voor mij? Dat wil ik testen, met een echte opdracht.', 'Eens kijken wat ik kan.',
    {'x': ['Een rondleiding. Oké.', 'borden', 'Tobias kreeg een tasje. De test kwam er niet.'], 2: ['Ik kijk vooral toe.', 'borden', 'Tobias keek een dag mee. Een opdracht was er niet.']},
    'Tobias wil de stof testen met een opdracht. Dat is proefstuderen.', P('krul', '#5b3a22', '#efc29b', '#cf4f45', 1))
bel('A', 'q2', 'proef', 'Linde', 'havo 5', [4, 2], 'Ik wil weten of ik het niveau aankan, samen met andere scholieren. Wat past?', 'Dan weet ik het tenminste.',
    {'x': ['Druk hier. En nu?', 'borden', 'Linde liep langs kraampjes. Het niveau kent Linde niet.'], 2: ['Alleen studenten om me heen.', 'borden', 'Linde zat bij studenten. Niet bij scholieren.']},
    'Linde wil het niveau testen met scholieren. Dat is proefstuderen.', P('lang', '#d9a95e', '#f8d6ba', '#5f9f4a'))
bel('B', 'q3', 'proef', 'Daoud', 'vwo 6', [19, 11], 'Ik vind de stof leuk. Maar kan ik het ook? Dat wil ik zelf uitproberen.', 'Goed. Ik neem een pen mee.',
    {'x': ['Een folder. Dat is geen test.', 'borden', 'Daoud heeft een folder. Uitproberen kon niet.'], 2: ['Ik mag alleen kijken.', 'borden', 'Daoud keek een dag mee. Uitproberen kon niet.']},
    'Daoud wil de stof uitproberen. Dat is proefstuderen.', P('kort', '#17100b', '#b17a4c', '#4c62c4'))
bel('B', 'q4', 'proef', 'Sterre', 'havo 5', [8, 1], 'Een gewone les durf ik nog niet. Wel wil ik testen of ik het kan. Wat past?', 'Met andere scholieren. Dat durf ik.',
    {'x': ['Gezellig. Maar kan ik het nou?', 'borden', 'Sterre at een broodje. Getest is er niets.'], 2: ['Dit is een gewone les.', 'borden', 'Sterre zat toch in een gewone les.']},
    'Sterre wil testen, maar niet in een gewone les. Dat is proefstuderen.', P('afro', '#22160f', '#a26a42', '#e88a4f'))

# ---------- meer bellers voor snelle tweetallen: twee regels tegelijk ----------
DUBBEL = []


def dub(set_, id_, ls, naam, wie, dat, v, p):
    DUBBEL.append({'id': id_, 'set': set_, 'ls': ls, 'naam': naam, 'wie': wie, 'dat': dat, 'v': v, 'p': p})


dub('A', 'x1', ['omweg', 'bachelor'], 'Mats', 'havo 5', [20, 1], 'Eerst HBO-ICT, later misschien de universiteit. Kan dat? En tot welke dag meld ik me aan? Er is plek voor iedereen.', P('kort', '#a9682f', '#f3c7a1', '#3d8d7a'))
dub('A', 'x2', ['vwombo', 'mboWaar'], 'Ilse', 'vwo 6', [10, 3], 'Liever mbo dan universiteit. Mag dat met vwo? En waar meld ik me dan aan?', P('lang', '#e2bb66', '#f9d7bc', '#a7527f'))
dub('A', 'x3', ['beurs', 'zelf'], 'Karim', 'jaar 1 hbo, na de havo', [10, 12], 'Ik stop. Het is mijn eerste beurs. Voor welke dag? En gaat mijn gratis ov dan vanzelf uit?', P('krul', '#130e0a', '#bb8354', '#d8a22f'))
dub('A', 'x4', ['mboWaar', 'mboTot'], 'Noa', 'havo 5', [5, 3], 'Software developer, mbo 4. Waar moet ik zijn? En tot welke dag?', P('knot', '#41261a', '#efc09a', '#4a72c2', 1))
dub('A', 'x5', ['beurs', 'lening'], 'Stan', 'jaar 1 universiteit, na het vwo', [8, 1], 'Ik stop, met mijn eerste beurs. Voor welke dag? En mijn lening, mag ik die houden?', P('pet', '#75481f', '#f1c49e', '#8a5ac0'))
dub('A', 'x6', ['fixus', 'proef'], 'Vera', 'vwo 6', [6, 1], 'Een vast aantal plekken. Tot welke dag? En eerst wil ik de stof testen. Hoe doe ik dat?', P('staart', '#6a2f1c', '#f7d0b1', '#3f9b7e'))
dub('A', 'x7', ['mbohbo', 'fixus'], 'Dylano', 'mbo 4', [9, 1], 'Ik haal dit jaar mbo 4. Mag ik naar het hbo? Het is een studie met een vast aantal plekken: tot welke dag?', P('kort', '#20140d', '#a8703f', '#5b8fc7'))
dub('A', 'x8', ['teLaat', 'mboWaar'], 'Femke', 'havo 5', [6, 4], 'Ik ben vijf dagen te laat voor het mbo. Heeft het nog zin? En bij wie moet ik zijn?', P('lang', '#d9a441', '#f8d6ba', '#b85c4a', 1))
dub('A', 'x9', ['omweg', 'mboTot'], 'Yara', 'havo 5', [12, 2], 'Kan ik met havo ooit naar de universiteit? En stel, het wordt toch mbo: tot welke dag?', P('krul', '#2a1710', '#c88f62', '#4f9f8c'))
dub('A', 'x10', ['bachelor', 'teLaat'], 'Bas', 'vwo 6', [3, 5], 'Het is 3 mei. Ik wil een bachelor zonder numerus fixus. Tot welke dag kon dat? En wat nu?', P('pet', '#8a5a2c', '#f2c6a2', '#7d6cc0'))
dub('A', 'x11', ['open', 'fixus'], 'Marit', 'havo 5', [18, 11], 'Ik weet nog niks. Waar kijk ik eerst rond? En kies ik iets met een vast aantal plekken: tot welke dag?', P('kort', '#c9893a', '#f6cfae', '#3e7f9f'))
dub('A', 'x12', ['mail', 'lening'], 'Imke', 'jaar 2 hbo', [3, 12], 'DUO mailt een inloglink over mijn lening. Klikken? En moet ik die lening later terugbetalen?', P('knot', '#7a3d20', '#f4cbaa', '#cf8a2e'))
dub('B', 'y1', ['mbohbo', 'bachelor'], 'Nadir', 'mbo 4', [10, 4], 'Na mbo 4 meteen naar het hbo. Mag dat? En ben ik nog op tijd? Er is plek voor iedereen.', P('kort', '#160f0b', '#c08859', '#c9523f'))
dub('B', 'y2', ['teLaat', 'omweg'], 'Jet', 'havo 5', [8, 5], 'Een week te laat voor het hbo. Wat nu? En kan ik ooit nog naar de universiteit?', P('lang', '#b4602a', '#f8d3b4', '#5670b8'))
dub('B', 'y3', ['mail', 'zelf'], 'Luuk', 'gestopt in jaar 1', [14, 1], 'DUO mailt: zet je ov stop via deze knop. Klikken? En moet ik dat echt zelf doen?', P('krul', '#cf9a44', '#f6cdaa', '#4b9a6a', 1))
dub('B', 'y4', ['vwombo', 'mboTot'], 'Aya', 'vwo 6', [2, 3], 'Ik wil naar het mbo. Mag dat met vwo? En tot welke dag kan dat?', P('hoofddoek', '#5c5ea8', '#d6a176', '#34356b'))
dub('B', 'y5', ['open', 'bachelor'], 'Dex', 'havo 5', [4, 12], 'Geen idee nog. Waar kijk ik rond? En stel, het wordt hbo zonder numerus fixus: tot welke dag?', P('pet', '#3b2114', '#d99f71', '#e39a35'))
dub('B', 'y6', ['beurs', 'lening'], 'Romy', 'jaar 1 hbo, na de havo', [12, 1], 'Ik leen bij DUO en ik wil stoppen. Eerste beurs. Voor welke dag? En is de lening dan ook weg?', P('staart', '#e0b35a', '#f9d9c0', '#3c86a8'))
dub('B', 'y7', ['mboWaar', 'teLaat'], 'Timo', 'havo 5', [9, 4], 'Ik wil toch naar het mbo, maar het is al 9 april. Bij wie meld ik me? En maak ik nog kans?', P('krul', '#5a3218', '#eec29c', '#c25d5d'))
dub('B', 'y8', ['fixus', 'omweg'], 'Lina', 'havo 5', [7, 1], 'Eerst een hbo-studie met numerus fixus. Tot welke dag? En kan ik daarna nog naar de universiteit?', P('hoofddoek', '#3f7f78', '#d8a67c', '#28514d'))
dub('B', 'y9', ['mbohbo', 'teLaat'], 'Sjoerd', 'mbo 4', [5, 5], 'Ik haal mbo 4 en wil naar het hbo. Mag dat? En het is al 5 mei: wat nu?', P('pet', '#d4a24c', '#f7d2b3', '#4a6fb0'))
dub('B', 'y10', ['vwombo', 'bachelor'], 'Fenna', 'vwo 6', [15, 2], 'Mbo of een bachelor zonder numerus fixus, ik twijfel. Mag mbo met vwo? En tot welke dag kan die bachelor?', P('staart', '#a8562a', '#f9d8be', '#5aa07a', 1))
dub('B', 'y11', ['mee', 'mboTot'], 'Quin', 'havo 5', [1, 3], 'Ik wil een gewone lesdag zien op het mbo. Hoe? En tot welke dag kan ik me aanmelden?', P('kort', '#1a110c', '#8f5b37', '#e0a13a'))
dub('B', 'y12', ['proef', 'fixus'], 'Nour', 'vwo 6', [9, 12], 'Een studie met numerus fixus. Eerst testen of ik de stof aankan: hoe? En tot welke dag kan aanmelden?', P('lang', '#24150f', '#cf9b70', '#9a5fb0'))

# De proefbeller: iets van school, geen les over studeren. Dit laatje blijft de hele les in de kast staan, als fout antwoord.
OEFEN = {'naam': 'Gaat de toets door?', 'vraag': 'Er bellen vast mensen over de toets van het derde uur. Gaat die door?',
         'b': [{'t': 'Ja, gewoon om 10.15 uur', 'echo': 'Kwart over tien. Genoteerd.', 'zegt': 'Ja. Gewoon om 10.15 uur.'},
               {'t': 'Nee, hij valt uit', 'echo': 'Valt uit. Dat hoort iedereen graag.', 'zegt': 'De toets valt uit.'}],
         'beller': {'id': 'toets', 'naam': 'Loek', 'wie': 'havo 4', 'dat': [12, 1], 'v': 'Ik lig nog in bed. Gaat de toets van het derde uur door?', 'p': P('krul', '#d88a3a', '#f4c8a4', '#58a0d8')},
         'goed': ['Oké. Dan sta ik op.', 'goed', 'Loek is op tijd. Met tegenzin.'], 'fout': ['Mooi. Dan slaap ik verder.', 'bed', '10.15 uur. De toets begint. Loek slaapt.']}

# De nepmail: tekens en uitleg uit route-18.json, rooms[1].v13.scam (duoFraude, fhEmail, roPhishing).
MAIL = {'stempel': 'Oefening', 'bron': ['duoFraude', 'fhEmail', 'roPhishing'], 'delen': [
    {'id': 'van', 't': 'Van: DUO Studiefinanciering <duo-studiefinanciering@gmail.com>', 'nep': True, 'w': 'DUO mailt niet vanaf Gmail.'},
    {'id': 'onderwerp', 't': 'Onderwerp: Je stopt met je studie', 'nep': False, 'w': 'Dat kan in een echte mail ook staan.'},
    {'id': 'haast', 't': 'Regel het vandaag nog. Anders krijg je een boete.', 'nep': True, 'w': 'Haast en dreigen: nep.'},
    {'id': 'knop', 't': 'Log hier in met DigiD', 'nep': True, 'knop': True, 'w': 'DUO zet geen inloglink in een mail.'},
    {'id': 'groet', 't': 'Met vriendelijke groet, DUO', 'nep': False, 'w': 'Een groet kan iedereen typen.'}]}

# ---------- de finale: vijf laatjes, in de volgorde van het slot (4 kiezen, 3 kijken, 7 aanmelden, 9 stoppen) ----------
# vaak: het foute briefje dat apart in het nummer van de Bram zit; bij het andere foute briefje en "zoek op" zei hij eerst "Weet ik niet".
FINALE_LAATJES = ['omweg', 'mee', 'fixus', 'bachelor', 'beurs']
VAAK = {'omweg': 2, 'mee': 1, 'fixus': 2, 'bachelor': 1, 'beurs': 2}
FINALE = {
    'A': [
        {'l': 'omweg', 'naam': 'Finn', 'wie': 'havo 5', 'v': 'Ik doe havo. Ooit wil ik naar de universiteit. Hoe kom ik daar?', 'p': P('kort', '#2a1c14', '#e2ad82', '#e06a3a')},
        {'l': 'mee', 'naam': 'Zoë', 'wie': 'vwo 6', 'v': 'Ik weet wat ik wil. Hoe zie ik een gewone lesdag?', 'p': P('afro', '#231712', '#94603a', '#57b6a0')},
        {'l': 'fixus', 'naam': 'Kaya', 'wie': 'havo 5', 'v': 'Mijn studie heeft een vast aantal plekken. Wat is mijn laatste dag?', 'p': P('staart', '#19131f', '#dba47a', '#8f6ad6')},
        {'l': 'bachelor', 'naam': 'Ruben', 'wie': 'vwo 6', 'v': 'Universiteit, plek voor iedereen. Wat is mijn laatste dag?', 'p': P('kort', '#cf9a3f', '#f5cba8', '#3a86c8', 1)},
        {'l': 'beurs', 'naam': 'Lise', 'wie': 'jaar 1 hbo, na de havo', 'v': 'Mijn eerste beurs. Ik wil stoppen, zonder die terug te betalen. Voor welke dag?', 'p': P('lang', '#6a3a1e', '#f4c9a8', '#d8a031')}],
    'B': [
        {'l': 'omweg', 'naam': 'Sara', 'wie': 'havo 5', 'v': 'Ik zit op de havo. Later wil ik naar de universiteit. Wat doe ik eerst?', 'p': P('hoofddoek', '#c98436', '#dcab80', '#7f4a1f')},
        {'l': 'mee', 'naam': 'Tijn', 'wie': 'vwo 6', 'v': 'Mijn studie is gekozen. Ik wil een normale les meemaken, naast een student. Hoe?', 'p': P('krul', '#7a4522', '#f1c5a1', '#4b97ad')},
        {'l': 'fixus', 'naam': 'Hamza', 'wie': 'havo 5', 'v': 'Numerus fixus, zegt mijn decaan. Hoelang kan ik wachten?', 'p': P('kort', '#16100c', '#b98253', '#c94c4c')},
        {'l': 'bachelor', 'naam': 'Britt', 'wie': 'vwo 6', 'v': 'Hbo zonder numerus fixus. Tot welke dag kan dat?', 'p': P('knot', '#e5bd6d', '#f9d8bf', '#7a6bc9')},
        {'l': 'beurs', 'naam': 'Koen', 'wie': 'jaar 1 universiteit, na het vwo', 'v': 'Eerste beurs. Ik wil stoppen en niets van die beurs terugbetalen. Voor welke dag?', 'p': P('pet', '#503019', '#efc19b', '#4d9b64')}],
}
# Oom Ton zegt in beide sets hetzelfde, zodat één stem genoeg is. Eén keer heeft hij gelijk.
TON = {'omweg': ['Met havo? Vergeet het maar. Kan nooit.', False], 'mee': ['Open dag. Daar zie je alles.', False],
       'fixus': ['Alles kan tot 1 mei. Dat zeg ik toch altijd?', False], 'bachelor': ['1 mei. Zie je wel. 1 mei.', True],
       'beurs': ['Maak dat jaar lekker af. Maakt niks uit.', False]}

# ---------- het examen van Bram: uit je hoofd, na de eindcheck ----------
EXAMEN = {'kop': 'Bram doet examen. Jullie vullen in, uit je hoofd.',
    'zinnen': [{'l': 'fixus', 'z': 'Numerus fixus: aanmelden uiterlijk', 'a': '15 januari'}, {'l': 'mboTot', 'z': 'Mbo: aanmelden uiterlijk', 'a': '1 april'},
               {'l': 'bachelor', 'z': 'Andere bachelor: aanmelden uiterlijk', 'a': '1 mei'}, {'l': 'lening', 'z': 'Een lening bij DUO', 'a': 'betaal je altijd terug'}],
    'dagen': ['1 januari', '15 januari', '1 februari', '1 maart', '1 april', '1 mei', '1 juni'],
    'geld': ['wordt een gift', 'betaal je altijd terug', 'is weg na tien jaar']}

# ---------- Brams losse zinnen ----------
ZINNEN = {
    'trots': ['Dat wist ik.', 'Zo doe je dat.', 'Graag gedaan.', 'Ik ben hier goed in.', 'Zet dat maar in mijn beoordeling.', 'Vier minuten ingewerkt. Vier.', 'Weer een tevreden beller.', 'Dat voelde ik aan.', 'Ik zeg dit niet vaak, maar: ik.', 'Volgende.'],
    'betrapt': ['Dat had ik van jullie.', 'Ik zei wat jullie zeiden.', 'Het stond op jullie briefje.', 'Wie heeft mij ingewerkt?', 'Dit zet ik niet op mijn cv.', 'Ik vroeg het nog zo.', 'Ik geloofde jullie.'],
    'laatje': ['Dat laatje wezen jullie aan.', 'Ik lees alleen voor.', 'Goed briefje. Verkeerde vraag.', 'Dat was dus een ander laatje.'],
    'onzin': ['Eh. Dat vroeg ik niet.', 'Sorry, wat?', 'Ben ik verkeerd verbonden?', 'Oké. Maar mijn vraag?'],
    'zoek': ['Een moment. Ik zoek het op.', 'Ik zet je even in de wacht.', 'Even kijken. Blijf hangen.'],
    'zoekEcho': ['Opzoeken. Prima. Duurt wel even.', 'Dan zoek ik het op. Per beller.', 'Weten dat je het niet weet. Volwassen.'],
    'gevonden': ['Gevonden. Bladzijde 412.', 'Hebbes. Het stond gewoon op de site.', 'Ja. Hier staat het.'],
    'reeks': {'5': 'Vijf op rij. Ik hang mijn foto op.', '10': 'Tien op rij. Medewerker van de maand. Er is geen prijs.', '15': 'Vijftien. De decaan heeft naar mij gevraagd.', '20': 'Twintig. Oom Ton belt nu mij voor advies.', '30': 'Dertig. Jullie mogen ook gewoon koffie halen.'},
    'weerfout': ['Dat is weer fout.', 'Ik begin een patroon te zien.', 'Twee foute briefjes. Van dezelfde mensen.'],
}

# rang per eindstand (punten): een beoordeling zoals bij een bijbaan. Niemand eindigt onder nul.
RANGEN = [[0, 'Nog in de proeftijd'], [9, 'Tijdelijk contract'], [26, 'Vast contract'], [48, 'Eigen parkeerplek']]

# ---------- korte bordteksten (bord.js maakt de schermen) ----------
KLAS = {'ton': 'Aanmelden? Alles kan tot 1 mei. Altijd zo geweest.',
    'waar': 'Klopt niet. 1 mei geldt niet voor alles.',
    'rijen': [['Numerus fixus', '15 januari'], ['Mbo', '1 april'], ['Andere bachelor', '1 mei']],
    'na': 'Vroeger was dat anders.', 'laatjes': ['fixus', 'mboTot', 'bachelor']}

# ---------- stemmen: regel, wie, richttijd in seconden ----------
# De bestanden staan in route-18-bram/stem/. Bestaat een bestand niet, dan blijft het bord stil en staat de tekst er. Bram zelf mag een geluid blijven.
STEMMEN = [
    {'id': 'opening-beller', 'wie': 'Sofie (leerling, 16)', 'waar': 'Opening, 0:20', 'tekst': 'Hoi, met Sofie. Wanneer is het pauze?', 'sec': 3},
    {'id': 'opening-bram', 'wie': 'Bram (19), mag ook een geluid blijven', 'waar': 'Opening, 0:00', 'tekst': 'Ik ben Bram. Ik ben ingewerkt. Het duurde vier minuten.', 'sec': 5},
    {'id': 'ton-klas', 'wie': 'Oom Ton (55)', 'waar': 'Klasmoment, 14:00', 'tekst': KLAS['ton'], 'sec': 5},
    {'id': 'ton-vroeger', 'wie': 'Oom Ton (55)', 'waar': 'Als Oom Ton fout zit', 'tekst': KLAS['na'], 'sec': 2},
    {'id': 'ton-omweg', 'wie': 'Oom Ton (55)', 'waar': 'Finale, beller 1', 'tekst': TON['omweg'][0], 'sec': 3},
    {'id': 'ton-mee', 'wie': 'Oom Ton (55)', 'waar': 'Finale, beller 2', 'tekst': TON['mee'][0], 'sec': 3},
    {'id': 'ton-fixus', 'wie': 'Oom Ton (55)', 'waar': 'Finale, beller 3', 'tekst': TON['fixus'][0], 'sec': 3},
    {'id': 'ton-bachelor', 'wie': 'Oom Ton (55)', 'waar': 'Finale, beller 4', 'tekst': TON['bachelor'][0], 'sec': 3},
    {'id': 'ton-beurs', 'wie': 'Oom Ton (55)', 'waar': 'Finale, beller 5', 'tekst': TON['beurs'][0], 'sec': 3},
    {'id': 'finale-A-1', 'wie': 'Finn (leerling, 17)', 'waar': 'Finale set A, beller 1', 'tekst': FINALE['A'][0]['v'], 'sec': 5},
    {'id': 'finale-A-5', 'wie': 'Lise (student, 18)', 'waar': 'Finale set A, beller 5', 'tekst': FINALE['A'][4]['v'], 'sec': 6},
    {'id': 'finale-B-1', 'wie': 'Sara (leerling, 17)', 'waar': 'Finale set B, beller 1', 'tekst': FINALE['B'][0]['v'], 'sec': 6},
    {'id': 'finale-B-5', 'wie': 'Koen (student, 18)', 'waar': 'Finale set B, beller 5', 'tekst': FINALE['B'][4]['v'], 'sec': 6},
]

# ---------- plan van het bord: [fase, seconde, naam] ----------
PLAN = [['opening', 0, 'Opening'], ['login', 90, 'Inloggen'], ['deel1', 360, 'Deel 1'], ['ton', 840, 'Oom Ton'], ['deel2', 960, 'Deel 2'],
        ['nummers', 1500, 'Nummers'], ['eindcheck', 1620, 'Eindcheck'], ['finale', 1830, 'Finale'], ['jij', 2160, 'Bram belt jou'], ['slot', 2580, 'Slot'], ['einde', 2700, 'Einde']]
# grenzen op de laptop, in seconden: uiterlijk dan stopt een ronde. deel 1 telt vanaf het eind van de startcheck, deel 2 vanaf het woord van het bord.
TIJD = {'k_tr': 95, 'k_bel': 180, 'k_her': 205, 'a_tr': 300, 'a_bel': 415, 'a_her': 440, 'a_nog': 465,
        'mail': 60, 's_tr': 135, 's_bel': 265, 's_her': 290, 'b_tr': 350, 'b_bel': 455, 'b_her': 485, 'b_nog': 535, 'eindcheck': 690}
