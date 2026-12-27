#!/usr/bin/env python3
"""Alle teksten en feiten van "Opnieuw, Yara" (Route 18, eigen adres route-18-yara/). maak.py zet dit in de lesdata.

Regels: B1, je-vorm, geen streepjes als leesteken, hoogstens 25 woorden per scherm (controle.py telt mee in de browser: test/run-schermen.mjs).
Elk feit komt uit `sources` van Route 18 (`_bron` noemt de sleutel); de mensen, de scholen en de situaties zijn verzonnen. Geen enkele casus is gelijk
aan een vraag van de start- of eindcheck (controle.py stap 3). Eén grens staat er met opzet niet in: stoppen op 1 februari zelf. De bron zegt "vóór
1 februari"; de les gebruikt alleen dagen die zeker goed zijn (1 januari of eerder) of zeker te laat (1 maart of later)."""

NB = '\u00a0'

# ---------- de dromen, twee sets (de klascode kiest: motor/regels.js setVan) ----------
WENSEN = {
    'S': dict(naam='Sport en bewegen', soort='mbo 4', regel='mbo', zin='Ik weet het. Sport en bewegen! Nooit meer stilzitten.', weer='Toch weer Sport en bewegen. Rennen helpt.', uit='Yara doet havo. Dit is mbo, niveau 4.', sept='Ik zit op school! Ik word er moe van. Heerlijk.'),
    'D': dict(naam='Software developer', soort='mbo 4', regel='mbo', zin='Nieuw plan: Software developer. Dan programmeer ik er een dinsdag in.', weer='Software developer. Deze lus is gewoon een bug.', uit='Yara doet havo. Dit is mbo, niveau 4.', sept='Ik zit op school! Mijn code doet het. Niemand weet waarom.'),
    'F': dict(naam='Fysiotherapie', soort='hbo, numerus fixus', regel='fix', zin='Nu wil ik Fysiotherapie. Rugpijn heb ik al, van al die maandagen.', weer='Toch Fysiotherapie. Mijn rug vraagt erom.', uit='Numerus fixus: een vast aantal plekken.', sept='Ik zit op school! Dit is Henk. Henk zegt weinig.'),
    'T': dict(naam='Mondzorgkunde', soort='hbo, numerus fixus', regel='fix', zin='Mondzorgkunde! Ik poets al weken op dezelfde dag mijn tanden.', weer='Toch Mondzorgkunde. Mijn tanden zijn er klaar voor.', uit='Numerus fixus: een vast aantal plekken.', sept='Ik zit op school! Dit is Kies. Kies lacht altijd.'),
    'I': dict(naam='HBO-ICT', soort='hbo, geen numerus fixus', regel='bach', zin='HBO-ICT dan. Kijken of ik deze lus kan resetten.', weer='Weer HBO-ICT. Heb je hem al uit en aan gezet?', uit='Geen numerus fixus: geen vast aantal plekken.', sept='Ik zit op school! Mijn code doet het. Niemand weet waarom.'),
    'O': dict(naam='Bouwkunde', soort='hbo, geen numerus fixus', regel='bach', zin='Ik wil Bouwkunde. Iets maken wat morgen nog staat.', weer='Weer Bouwkunde. Nu met een dak.', uit='Yara doet havo. Geen numerus fixus: geen vast aantal plekken.', sept='Ik zit op school! Deze muur stond er gisteren ook al.'),
}
DROMEN = {'A': ['S', 'F', 'I'], 'B': ['O', 'D', 'T']}

# ---------- de kalender: 8 bladen. m: maand op de jaarstrook (0 = oktober 2026). z: hoe zeker ze is van haar droom. k: laatste dag van een regel ----------
# _bron: 15 januari roFixus, 1 april roMboAanmelden, 1 mei roDeadline en skAanmelden (alle drie: die dag mag nog). Weekdagen nagerekend (controle.py).
KAL = {
    'A': [
        dict(id='okt5', d='5 oktober', j=2026, w='maandag', m=0, z=.12, q=['Ze heeft nog nergens gekeken.', 'Nog nergens gekeken. Weer niet.', 'Nul open dagen. Wel veel maandagen.', 'De kat heeft meer gezien dan zij.']),
        dict(id='nov14', d='14 november', j=2026, w='zaterdag', m=1, z=.55, kijk=1, q=['Open dag. Gratis pen, twaalf opleidingen gezien.', 'Weer dezelfde gratis pen.', 'Ik heb nu drie pennen. Allemaal dezelfde.', 'De man van de pennen kent mijn naam.']),
        dict(id='dec10', d='10 december', j=2026, w='donderdag', m=2, z=.85, kijk=1, q=['Meegelopen op een gewone lesdag. Leuk!', 'Meegelopen. Ik wist alle namen al.', 'De docent vraagt iets. Ik wist het antwoord al.', 'Ik geef de les nu bijna zelf.']),
        dict(id='jan15', d='15 januari', j=2027, w='vrijdag', m=3, z=.9, k='jan', kijk=1, q=['Toetsweek. Nu even niet.', 'Deze toets kan ik nu wel.', 'Weer een tien. Voor dezelfde toets.', 'Ik zag een fout in de toets. Twee keer.']),
        dict(id='mrt1', d='1 maart', j=2027, w='maandag', m=5, z=.94, kijk=1, q=['Iedereen weet het al. Ik ook. Bijna.', 'Maart. Ik ken elke regenbui.', 'Straks valt daar een tak. Kijk.', 'Ik heb de tak een naam gegeven.']),
        dict(id='apr1', d='1 april', j=2027, w='donderdag', m=6, z=.96, k='apr', kijk=1, q=['Nee, dit is geen grap.', 'Zelfde grap, zelfde dag.', 'Ik lach nu al vóór de grap.', 'Niemand lacht. Behalve ik.']),
        dict(id='mei1', d='1 mei', j=2027, w='zaterdag', m=7, z=.98, k='mei', kijk=1, q=['Zaterdag. Het is lekker weer.', 'Weer dit weekend. Weer zon.', 'Ik smeer me alvast in.', 'De zon verveelt zich ook.']),
        dict(id='jun1', d='1 juni', j=2027, w='dinsdag', m=8, z=1, kijk=1, q=['Examens klaar. Was er nog iets?', 'Ik voel het. Dit was laat.', 'O nee. Al zo laat in het jaar.', 'Hier was ik al bang voor.']),
    ],
    'B': [
        dict(id='okt5', d='5 oktober', j=2026, w='maandag', m=0, z=.12, q=['Ze heeft nog nergens gekeken.', 'Nog nergens gekeken. Weer niet.', 'Nul open dagen. Wel veel maandagen.', 'De kat heeft meer gezien dan zij.']),
        dict(id='nov28', d='28 november', j=2026, w='zaterdag', m=1, z=.55, kijk=1, q=['Open dag. Drie tassen, negen folders, één idee.', 'Tas nummer vier. Zelfde folder.', 'Ik deel nu zelf de folders uit.', 'Mijn kamer is een tassenwinkel.']),
        dict(id='jan6', d='6 januari', j=2027, w='woensdag', m=3, z=.85, kijk=1, q=['Meegelopen op een gewone lesdag. Zelfs de kantine was leuk.', 'Meegelopen. Ik wist wat er op het menu stond.', 'Weer soep. Ik had het al gezegd.', 'De kok vraagt mij om advies.']),
        dict(id='jan15', d='15 januari', j=2027, w='vrijdag', m=3, z=.9, k='jan', kijk=1, q=['Vrijdagmiddag. Eerst pauze.', 'Zelfde pauze. Zelfde broodje.', 'Het broodje en ik zijn bevriend.', 'Broodje nummer vier. Zelfde kaas.']),
        dict(id='feb10', d='10 februari', j=2027, w='woensdag', m=4, z=.94, kijk=1, q=['Het regent. Morgen dan maar.', 'Zelfde regen. Ik heb nu een paraplu.', 'Ik loop nu tussen de druppels door.', 'De regen heeft pauze om drie uur.']),
        dict(id='apr1', d='1 april', j=2027, w='donderdag', m=6, z=.96, k='apr', kijk=1, q=['De kat maakt een grap. Ik niet.', 'Zelfde grap van de kat.', 'De kat wil applaus.', 'Ik klap. Dan is het sneller klaar.']),
        dict(id='mei1', d='1 mei', j=2027, w='zaterdag', m=7, z=.98, k='mei', kijk=1, q=['Weekend. Eerst naar het park.', 'Zelfde park. Dezelfde eend.', 'De eend groet terug.', 'De eend en ik hebben plannen.']),
        dict(id='mei21', d='21 mei', j=2027, w='vrijdag', m=7, z=1, kijk=1, q=['Nog één examen. Was er nog iets?', 'Ik voel het. Dit was laat.', 'O nee. Al zo laat in het jaar.', 'Hier was ik al bang voor.']),
    ],
}
LD = [['jan', '15 januari'], ['apr', '1 april'], ['mei', '1 mei']]

# ---------- jaar twee: wanneer stopt haar beurs. ok: zeker op tijd. bedrag: basisbeurs op kamers tot die dag ----------
# _bron: duoEerstejaars ("Uw studiefinanciering is vóór 1 februari gestopt."). Bedragen: DUO, Bedragen (gelezen 23 december 2026): basisbeurs
# uitwonend € 324,52 per maand (september tot en met december 2026) en € 335,10 (januari tot en met augustus 2027). controle.py rekent ze na.
KAL2 = {
    'A': [
        dict(id='okt1', d='1 oktober', m=12, ok=1, mnd=1, bedrag='€ 325', q=['Vier weken bezig. Misschien went het?', 'Misschien went het deze keer.']),
        dict(id='jan1', d='1 januari', m=15, ok=1, mnd=4, bedrag='€ 1.298', q=['Goed voornemen: eerlijk zijn. Dit past niet.', 'Zelfde voornemen. Zelfde studie.', 'Ik neem me niets meer voor.']),
        dict(id='mrt1', d='1 maart', m=17, mnd=6, bedrag='€ 1.968', q=['Papa zegt: maak je jaar af.', 'Papa zegt het weer. Precies zo.', 'Papa zegt het. Ik zeg het mee.']),
        dict(id='mei1', d='1 mei', m=19, mnd=8, bedrag='€ 2.638', q=['Lente. Nog steeds de verkeerde film.', 'Lente. Alweer.', 'Lente. De film heeft nu reclame.']),
        dict(id='jul1', d='1 juli', m=21, mnd=10, bedrag='€ 3.309', q=['Het jaar is bijna om.', 'Zomer. Was er niet iets?', 'Zomer. Ik weet het al.']),
    ],
    'B': [
        dict(id='okt1', d='1 oktober', m=12, ok=1, mnd=1, bedrag='€ 325', q=['Eén maand bezig. Nog even kijken?', 'Eén maand. Voelt als zeven.']),
        dict(id='jan1', d='1 januari', m=15, ok=1, mnd=4, bedrag='€ 1.298', q=['Vuurwerk. En nog steeds twijfel.', 'Zelfde vuurwerk. Zelfde twijfel.', 'Ik tel af. Weer.']),
        dict(id='mrt1', d='1 maart', m=17, mnd=6, bedrag='€ 1.968', q=['Oma zegt: volhouden, kind.', 'Oma zegt het weer. Lief, maar toch.', 'Oma en ik zeggen het samen.']),
        dict(id='apr1', d='1 april', m=18, mnd=7, bedrag='€ 2.303', q=['Was het maar een grap.', 'Nog steeds geen grap.', 'Ik lach niet meer.']),
        dict(id='jul1', d='1 juli', m=21, mnd=10, bedrag='€ 3.309', q=['Het jaar is bijna om.', 'Zomer. Was er niet iets?', 'Zomer. Ik weet het al.']),
    ],
}
NIET_GESTOPT = dict(mnd=12, bedrag='€ 3.979')
DOORGELOPEN = dict(mnd=10, bedrag='€ 3.309')
LD2 = [['jan', '1 januari'], ['feb', '1 februari'], ['mrt', '1 maart']]
SNEL = [['link-mei', 'Studielink, uiterlijk 1 mei'], ['school-apr', 'De school zelf, uiterlijk 1 april'], ['link-jan', 'Studielink, uiterlijk 15 januari'], ['school-mei', 'De school zelf, uiterlijk 1 mei']]

# ---------- de oefenmail ----------
# _bron: duoFraude ("DUO stuurt geen e-mails vanuit platforms als Gmail of Hotmail." en "Ook zet DUO geen link naar de inlogpagina in de e-mails.").
# Het adres kan niet bestaan (een streepje kan niet in een Gmail-adres). Geen logo of huisstijl, geen echte link, altijd het stempel Oefening.
MAIL = [
    dict(van='DUO Studiefinanciering', adres='duo-studiefinanciering@gmail.com', onderwerp='Uw beurs stopt vandaag', haast='Log vandaag in. Anders krijgt u niets.', knop='Nu inloggen'),
    dict(van='DUO Berichten', adres='duo-berichten@gmail.com', onderwerp='Er staat een bericht klaar', haast='Wilt u dit vandaag nog lezen?', knop='Inloggen bij DUO'),
    dict(van='DUO', adres='', onderwerp='Uw gegevens', haast='Controleer uw rekeningnummer voor vrijdag.', knop='Naar de inlogpagina'),
]
MAIL_MIS = {'haast': 'Haast is verdacht, maar geen bewijs. Nog één kans.', 'onderwerp': 'Dat kan ook in een echte mail staan. Nog één kans.', 'aanhef': 'Zo begint een echte mail ook. Nog één kans.', 'groet': 'Zo eindigt een echte mail ook. Nog één kans.', 'leeg': 'Hier staat geen adres. Dat bewijst niets. Nog één kans.'}
MAIL_RAAK = {'van': 'Raak! DUO mailt nooit vanaf Gmail of Hotmail.', 'knop': 'Raak! DUO zet nooit een inloglink in een mail.'}

# ---------- de briefjes: waarom deze fout. id = bestandsnaam van de stem. [wat er gebeurde, de regel] ----------
R_MBO, R_FIX, R_BACH = 'Mbo: bij de school zelf, uiterlijk 1 april.', 'Numerus fixus: via Studielink, uiterlijk 15 januari.', 'Hbo zonder numerus fixus: via Studielink, uiterlijk 1 mei.'
R_STOP = 'Eerste beurs? Stop vóór 1 februari. Dan is hij een gift.'
BRIEFJES = {
    'mbo-deur': ['Studielink? Daar zit het mbo niet.', R_MBO],
    'mbo-laat': ['Te laat. Ik vroeg het nog. De school zei nee.', R_MBO],
    'mbo-beide': ['Verkeerde deur. En ook nog te laat.', R_MBO],
    'fix-deur': ['De hogeschool zelf schreef mij niet in.', R_FIX],
    'fix-laat': ['Een vast aantal plekken, dus vroeg dicht.', R_FIX],
    'fix-beide': ['Te laat, en ook nog bij de verkeerde deur.', R_FIX],
    'bach-deur': ['Kloppen bij de hogeschool zelf hielp niet.', R_BACH],
    'bach-laat': ['Te laat. Ik vroeg het nog. Dit keer nee.', R_BACH],
    'bach-beide': ['Te laat, en ook nog bij de verkeerde deur.', R_BACH],
    'mbo-niet': ['Ik bleef wachten. Toen was het zomer.', R_MBO],
    'fix-niet': ['Ik bleef wachten. Toen was het zomer.', R_FIX],
    'bach-niet': ['Ik bleef wachten. Toen was het zomer.', R_BACH],
    # de laatste dag telt: Yara zegt hem tegen een vriend, en die doet wat zij zegt
    'mbo-tip-vroeg': ['Ik zei 15 januari. Lina dacht: voorbij.', R_MBO],
    'mbo-tip-laat': ['Ik zei 1 mei. Lina was te laat.', R_MBO],
    'fix-tip-laat': ['Ik zei een te late dag. Lina was te laat.', R_FIX],
    'bach-tip-vroeg': ['Ik zei een te vroege dag. Lina dacht: voorbij.', R_BACH],
    'stop-tip-vroeg': ['Ik zei 1 januari. Ravi dacht: voorbij. Hij bleef.', R_STOP],
    'stop-tip-laat': ['Ik zei 1 maart. Ravi stopte te laat.', R_STOP],
    'mail': ['Ik logde in via een mail. Nu heeft iemand mijn inlog.', 'DUO zet nooit een inloglink in een mail.'],
    'stop': ['Te laat gestopt. Zonder diploma binnen 10 jaar moet mijn beurs terug.', R_STOP],
    'uit-ov': ['Mijn reisproduct liep door. Ik reisde door. Nu heb ik schuld.', 'Reisproduct: zelf stoppen, bij een ophaalautomaat.'],
    'uit-sf': ['Weg van school is niet weg bij DUO. Mijn beurs liep door.', 'Beurs: zelf stoppen, in Mijn DUO.'],
    'uit-beide': ['Deur dicht, klaar, dacht ik. Alles liep door.', 'Beurs: zelf, in Mijn DUO. Reisproduct: zelf, bij een ophaalautomaat.'],
    'nieuw': ['In hetzelfde studiejaar wéér een beurs. Dus geen gift.', 'Gestopt? Dat studiejaar geen nieuwe beurs voor hbo of universiteit.'],
    'geld': ['Op tijd stoppen maakt de beurs een gift. De lening niet.', 'Een lening betaal je altijd terug.'],
}
BRIEFJES_BRON = {'mbo-*': 'roMboAanmelden, kmAanmelden, stb2016362', 'fix-*': 'roFixus', 'bach-*': 'roDeadline, skAanmelden, roAanmelden', 'mail': 'duoFraude', 'stop*': 'duoEerstejaars, duoGift',
                 'uit-*': 'duoStoppen, duoReisproduct', 'nieuw': 'duoEerstejaars', 'geld': 'duoEerstejaars ("Een rentedragende lening moet u altijd terugbetalen.")'}

# ---------- deel 3: kiezen (sporen) en kijken ----------
# sporen: 0 meteen, 1 eerst jaar 1 van het hbo, 2 kan niet. _bron: roDiplomas, kmHavoVwo, skPropedeuse, skMboHbo; kijken: skActiviteiten, skProefstuderen.
OMWEG = 'Eerst jaar 1 van het hbo halen. Dan kan het soms. Vraag het vooraf na.'
SPOREN = ['Meteen', 'Eerst jaar 1 van het hbo', 'Kan niet']
KIJK = [['open', 'Open dag'], ['mee', 'Meeloopdag'], ['proef', 'Proefstuderen']]
DEEL3 = {
    'A': [
        dict(id='r1', soort='kiezen', wie='Yara', dip='havo', naar='universiteit', d='F', zin='Yara droomt groot: Bewegingswetenschappen, aan de universiteit. Welk spoor neemt ze?', ok='1',
             fout={'0': ['Met havo mag je niet meteen naar de universiteit.', OMWEG], '2': ['Er was een omweg. Yara stapte te vroeg uit.', OMWEG]}, goed='Er is een omweg. Het kan soms, dus vraag het vooraf na.'),
        dict(id='k1', soort='kijken', zin='Ik wil weten hoe een echte dinsdag daar gaat.', ok='mee',
             fout={'open': ['Ballonnen, een tas, een rondleiding. Geen gewone les gezien.', 'Een gewone lesdag zien? Loop een dag mee.'], 'proef': ['Een les voor scholieren. Geen gewone lesdag.', 'Een gewone lesdag zien? Loop een dag mee.']}, goed='Een hele dag mee met een student. Ook de saaie les.'),
        dict(id='r2', soort='kiezen', wie='Ravi', dip='vwo', naar='mbo 4', d='S', zin='Ravi doet vwo en wil Sport en bewegen, mbo 4. Welk spoor?', ok='0', kop=['#8a5236', '#1b1646', '#ff5470', 0, 'blij'],
             fout={'1': ['Een jaar omgereden. Voor niets.', 'Met vwo mag je ook meteen naar het mbo.'], '2': ['Ravi stapte uit. De school had hem gewoon gewild.', 'Met vwo mag je ook meteen naar het mbo.']}, goed='Met vwo mag je ook naar het mbo.'),
        dict(id='k2', soort='kijken', zin='Ik twijfel tussen tien dingen.', ok='open',
             fout={'mee': ['Eén opleiding gezien. De andere negen niet.', 'Nog alle kanten op? Begin met een open dag.'], 'proef': ['Eén opdracht, één opleiding. De andere negen niet.', 'Nog alle kanten op? Begin met een open dag.']}, goed='Langs alles lopen, overal vragen stellen. Negen strepen erdoor.'),
        dict(id='r3', soort='kiezen', wie='Sami', dip='mbo 4', naar='universiteit', d='I', zin='Sami haalt mbo 4. Hij droomt van Informatica, aan de universiteit. Welk spoor?', ok='1', kop=['#c07a4c', '#1b1646', '#45cf9b', 0, 'blij'],
             fout={'0': ['Mbo 4 geeft geen toegang tot de universiteit. Wel tot het hbo.', OMWEG], '2': ['Er was een omweg. Sami stapte te vroeg uit.', OMWEG]}, goed='Eerst het hbo in. Dan kan het soms, vaak met extra vakken.'),
        dict(id='k3', soort='kijken', zin='Kan ik de stof wel aan?', ok='proef',
             fout={'open': ['Folders gekregen. Geen opdracht gemaakt.', 'De stof testen? Ga proefstuderen.'], 'mee': ['Leuke dag. Maar zelf niets gemaakt.', 'De stof testen? Ga proefstuderen.']}, goed='Een korte les en een opdracht. Zelf gemaakt, dus ze weet het.'),
    ],
    'B': [
        dict(id='k1', soort='kijken', zin='Ik weet nog niks. Echt niks.', ok='open',
             fout={'mee': ['Eén opleiding gezien. De rest nog steeds niet.', 'Nog alle kanten op? Begin met een open dag.'], 'proef': ['Een opdracht van één opleiding. De rest niet gezien.', 'Nog alle kanten op? Begin met een open dag.']}, goed='Langs alles lopen, overal vragen stellen. Nu weet ze iets.'),
        dict(id='r1', soort='kiezen', wie='Yara', dip='havo', naar='universiteit', d='I', zin='Yara droomt groot: Informatica, aan de universiteit. Welk spoor neemt ze?', ok='1',
             fout={'0': ['Met havo mag je niet meteen naar de universiteit.', OMWEG], '2': ['Er was een omweg. Yara stapte te vroeg uit.', OMWEG]}, goed='Er is een omweg. Het kan soms, dus vraag het vooraf na.'),
        dict(id='k2', soort='kijken', zin='Is het niet te moeilijk voor mij?', ok='proef',
             fout={'open': ['Folders gekregen. Geen opdracht gemaakt.', 'De stof testen? Ga proefstuderen.'], 'mee': ['Leuke dag. Maar zelf niets gemaakt.', 'De stof testen? Ga proefstuderen.']}, goed='Een korte les en een opdracht. Zelf gemaakt, dus ze weet het.'),
        dict(id='r2', soort='kiezen', wie='Zoë', dip='vwo', naar='mbo 4', d='D', zin='Zoë doet vwo en wil Software developer, mbo 4. Welk spoor?', ok='0', kop=['#f0b48a', '#ff9a3d', '#9fd3ff', 1, 'blij'],
             fout={'1': ['Een jaar omgereden. Voor niets.', 'Met vwo mag je ook meteen naar het mbo.'], '2': ['Zoë stapte uit. De school had haar gewoon gewild.', 'Met vwo mag je ook meteen naar het mbo.']}, goed='Met vwo mag je ook naar het mbo.'),
        dict(id='k3', soort='kijken', zin='Hoe voelt een gewone lesdag daar?', ok='mee',
             fout={'open': ['Ballonnen, een tas, een rondleiding. Geen gewone les gezien.', 'Een gewone lesdag zien? Loop een dag mee.'], 'proef': ['Een les voor scholieren. Geen gewone lesdag.', 'Een gewone lesdag zien? Loop een dag mee.']}, goed='Een hele dag mee met een student. Ook de saaie les.'),
        dict(id='r3', soort='kiezen', wie='Kofi', dip='mbo 4', naar='universiteit', d='F', zin='Kofi haalt mbo 4. Hij droomt van Bewegingswetenschappen, aan de universiteit. Welk spoor?', ok='1', kop=['#8a5236', '#1b1646', '#ffd447', 2, 'blij'],
             fout={'0': ['Mbo 4 geeft geen toegang tot de universiteit. Wel tot het hbo.', OMWEG], '2': ['Er was een omweg. Kofi stapte te vroeg uit.', OMWEG]}, goed='Eerst het hbo in. Dan kan het soms, vaak met extra vakken.'),
    ],
}

# ---------- over: Sami's leven (snelle tweetallen). Elke vraag heeft twee regels nodig ----------
SAMI = {
    'A': [
        dict(id='s1', beeld='bed', q='Het is 10 mei. Sami vergat zich aan te melden voor HBO-ICT. Wat nu?', o=[['weg', 'Jaar weg. Weer slapen'], ['vraag', 'Nu aanmelden en vragen of het nog kan'], ['rust', 'Wachten tot de school belt']], ok='vraag',
             u='Na 1 mei kan het soms nog. Hij heeft er geen recht meer op, dus snel vragen.', _bron='roDeadline'),
        dict(id='s2', beeld='kal', q='Hij twijfelt: Fysiotherapie (numerus fixus) of Sport en bewegen (mbo 4). Welke dag komt het eerst?', o=[['jan', '15 januari'], ['apr', '1 april'], ['mei', '1 mei']], ok='jan',
             u='Numerus fixus: 15 januari. Het mbo volgt op 1 april.', _bron='roFixus, roMboAanmelden'),
        dict(id='s3', beeld='brief', q='Zijn vriendin Zoë (havo) zit in jaar 2 van het hbo. Ze stopt per 1 januari. Is haar beurs nu een gift?', o=[['ja', 'Ja, vóór 1 februari'], ['nee', 'Nee, dit is niet haar eerste beurs'], ['al', 'Ja, en haar lening ook']], ok='nee',
             u='De regel geldt alleen bij je eerste beurs voor hbo of universiteit.', _bron='duoEerstejaars'),
        dict(id='s4', beeld='trein', q='Zoë zette haar beurs stop in Mijn DUO. Morgen reist ze nog met haar reisproduct. Goed idee?', o=[['ja', 'Ja, alles is geregeld'], ['nee', 'Nee, dat moet ze apart stoppen']], ok='nee',
             u='Het reisproduct stop je apart, bij een ophaalautomaat. Doorreizen geeft een schuld.', _bron='duoStoppen, duoReisproduct'),
        dict(id='s5', beeld='mee', q='Mila (havo) wil naar het mbo. Eerst een meeloopdag, op 13 april. Past dat?', o=[['ja', 'Ja, eerst kijken'], ['nee', 'Nee, dan is ze te laat']], ok='nee',
             u='Mbo: uiterlijk 1 april aanmelden. Dus eerder gaan kijken.', _bron='roMboAanmelden, skActiviteiten'),
        dict(id='s6', beeld='deur', q='Oma zegt: "Mbo? Via Studielink, uiterlijk 1 mei." Wat klopt daarvan?', o=[['al', 'Alles'], ['dag', 'Alleen de dag'], ['niks', 'Niets']], ok='niks',
             u='Mbo: bij de school zelf, uiterlijk 1 april. Oma bedoelt hbo.', _bron='roMboAanmelden, roDeadline'),
    ],
    'B': [
        dict(id='s1', beeld='bed', q='Het is 6 april. Sami\'s zus Lina (havo) wil nog naar het mbo. Wat nu?', o=[['wacht', 'Wachten tot 1 mei'], ['vraag', 'Naar de school: vragen of het nog kan'], ['weg', 'Jaar weg. Weer slapen']], ok='vraag',
             u='1 april is voorbij. De school mag nee zeggen, maar vragen mag altijd.', _bron='roMboAanmelden, stb2016362'),
        dict(id='s2', beeld='kal', q='Sami twijfelt: HBO-ICT (geen numerus fixus) of nog een mbo-opleiding. Welke dag komt het eerst?', o=[['jan', '15 januari'], ['apr', '1 april'], ['mei', '1 mei']], ok='apr',
             u='Mbo: 1 april. HBO-ICT volgt op 1 mei.', _bron='roMboAanmelden, roDeadline'),
        dict(id='s3', beeld='brief', q='Ilias (vwo) stopt per 1 januari. In februari begint hij aan ander hbo, met een nieuwe beurs. Is de eerste een gift?', o=[['ja', 'Ja, hij stopte op tijd'], ['nee', 'Nee, door de nieuwe beurs']], ok='nee',
             u='Twee beurzen in één studiejaar: dan geldt de regel niet.', _bron='duoEerstejaars'),
        dict(id='s4', beeld='trein', q='Bo is gestopt. Haar reisproduct staat uit. Haar beurs loopt nog. Waar stopt ze die?', o=[['paal', 'Bij een ophaalautomaat'], ['duo', 'In Mijn DUO'], ['school', 'Bij haar school']], ok='duo',
             u='Beurs: Mijn DUO. De ophaalautomaat is voor het reisproduct.', _bron='duoStoppen'),
        dict(id='s5', beeld='mee', q='Ravi wil Mondzorgkunde, numerus fixus. Eerst proefstuderen, op 20 januari. Past dat?', o=[['ja', 'Ja, eerst kijken'], ['nee', 'Nee, dan is ze dicht']], ok='nee',
             u='Numerus fixus: uiterlijk 15 januari. Dus kijken in november of december.', _bron='roFixus, skProefstuderen'),
        dict(id='s6', beeld='deur', q='Zoë (havo) meldt zich aan bij de universiteit, via Studielink, op 1 maart. Wat gaat er mis?', o=[['dag', 'De dag'], ['deur', 'De deur'], ['dip', 'Haar diploma']], ok='dip',
             u='Met havo mag je niet meteen naar de universiteit. Eerst het hbo.', _bron='roDiplomas, skPropedeuse'),
    ],
}
SAMI_TXT = dict(wekker=['Sami heeft het nu ook. Zijn vis kijkt al de hele nacht.', 'Weer maandag voor Sami. De vis weet van niets.', 'Sami begint zijn vis te begrijpen.', 'De vis heeft een plan. Sami nog niet.'],
                klaar='Sami is eruit. De vis blijft.', kop="Sami's leven")

# daarna: Lina, met minder tijd. Zij krijgt de dromen van de andere set. _bron: roFixus, roMboAanmelden, roDeadline; na 15 januari: v13.transfer.past (roFixus).
LINA = dict(
    dromen={'A': ['D', 'T', 'O'], 'B': ['I', 'F', 'S']}, kop="Lina's maandag",
    start='Lina zit ook vast. Op maandag 8 februari. Zij heeft minder tijd.', q='Wanneer meldt Lina zich aan?', dicht='Dit kan niet meer', deur='Waar meldt Lina zich aan?',
    goed='Dinsdag voor Lina! Op tijd, bij de goede deur.', goedDicht='Klopt. Deze deur ging op 15 januari dicht. Volgend jaar weer, of nu iets anders.', mis='Weer maandag voor Lina.', foutDicht='Het kon juist nog.', klaar='Volgende',
    kal=[
        dict(id='feb8', d='8 februari', j=2027, w='maandag', m=4, z=.85, q=['Lina doet havo en heeft goed rondgekeken.', 'Weer 8 februari. Weer broccoli.']),
        dict(id='mrt1', d='1 maart', j=2027, w='maandag', m=5, z=.9, q=['Ik wacht nog even.', 'Zelfde maart.']),
        dict(id='apr1', d='1 april', j=2027, w='donderdag', m=6, z=.94, k='apr', q=['Geen grap: het is al april.', 'Weer april. Weer geen grap.']),
        dict(id='mei1', d='1 mei', j=2027, w='zaterdag', m=7, z=.97, k='mei', q=['Sami barbecuet. Ik twijfel.', 'Weer worst van Sami.']),
        dict(id='jun1', d='1 juni', j=2027, w='dinsdag', m=8, z=1, q=['Het is wel erg warm geworden.', 'Warm. Weer.']),
    ],
)
# en dan: andere levens, een reeks zonder einde. r: regel, d: diploma dat past
LEVENS = [
    dict(n='Sami', d='mbo 4', w='HBO-ICT', s='hbo, geen numerus fixus', r='bach'), dict(n='Lina', d='havo', w='Software developer', s='mbo 4', r='mbo'), dict(n='Ravi', d='vwo', w='Fysiotherapie', s='hbo, numerus fixus', r='fix'),
    dict(n='Kofi', d='vwo', w='Sport en bewegen', s='mbo 4', r='mbo'), dict(n='Ravi', d='vwo', w='Bewegingswetenschappen', s='universiteit, geen numerus fixus', r='bach'), dict(n='Zoë', d='havo', w='Mondzorgkunde', s='hbo, numerus fixus', r='fix'),
    dict(n='Ilias', d='vwo', w='Informatica', s='universiteit, geen numerus fixus', r='bach'), dict(n='Bo', d='havo', w='Bouwkunde', s='hbo, geen numerus fixus', r='bach'),
]
GIFTEN = [
    dict(q='Joep (havo), eerste beurs. Stopt per 1 januari. Begint in september iets nieuws.', ok=1, u='Eerste beurs, op tijd, dat studiejaar geen nieuwe. Dus een gift.'),
    dict(q='Ilias (vwo), eerste beurs. Stopt per 1 april.', ok=0, u='1 april is na 1 februari. Geen gift, tenzij hij binnen 10 jaar een diploma haalt.'),
    dict(q='Sanne (havo), jaar 2 op het hbo. Stopt per 1 januari.', ok=0, u='Jaar 2 is niet haar eerste beurs.'),
    dict(q='Bo (havo), eerste beurs. Stopt per 1 oktober en gaat werken.', ok=1, u='Eerste beurs, op tijd, geen nieuwe. Dus een gift.'),
    dict(q='Noor (vwo), eerste beurs. Stopt per 1 maart.', ok=0, u='1 maart is na 1 februari. Geen gift, tenzij ze binnen 10 jaar een diploma haalt.'),
    dict(q='Daan (vwo), eerste beurs. Stopt per 1 januari. In februari een andere studie, met beurs.', ok=0, u='Hetzelfde studiejaar weer een beurs. Dan geldt de regel niet.'),
    dict(q='Zoë (havo), eerste beurs. Stopt per 1 oktober. Volgend jaar iets anders.', ok=1, u='Eerste beurs, op tijd, dat studiejaar geen nieuwe. Dus een gift.'),
]

SPOORLEVENS = [
    dict(q='Ravi (vwo) wil Informatica, aan de universiteit.', ok=0, u='Met vwo mag je meteen naar de universiteit.'), dict(q='Zoë (havo) wil Informatica, aan de universiteit.', ok=1, u='Met havo eerst jaar 1 van het hbo. Dan kan het soms.'),
    dict(q='Kofi (mbo 4) wil Bewegingswetenschappen, aan de universiteit.', ok=1, u='Met mbo 4 eerst het hbo. Dan kan het soms.'), dict(q='Bo (vwo) wil Software developer, mbo 4.', ok=0, u='Met vwo mag je ook naar het mbo.'),
    dict(q='Joep (havo) wil Bouwkunde, hbo.', ok=0, u='Met havo mag je meteen naar het hbo.'),
    dict(q='Noor (mbo 4) wil HBO-ICT, hbo.', ok=0, u='Met mbo 4 mag je meteen naar het hbo.'), dict(q='Daan (havo) wil Bewegingswetenschappen, aan de universiteit.', ok=1, u='Met havo eerst jaar 1 van het hbo. Dan kan het soms.'),
]
KIJKLEVENS = [
    dict(q='Sanne: "Ik wil één keer een gewone les meemaken."', ok='mee', u='Een gewone lesdag: meeloopdag.'), dict(q='Joep: "Ik heb nog geen idee. Van niks."', ok='open', u='Nog alle kanten op: open dag.'),
    dict(q='Ilias: "Snap ik de stof wel?"', ok='proef', u='De stof testen: proefstuderen.'), dict(q='Mila: "Hoe zwaar is zo\'n opdracht?"', ok='proef', u='De stof testen: proefstuderen.'),
    dict(q='Bo: "Hoe is een dinsdag daar, van negen tot vijf?"', ok='mee', u='Een gewone lesdag: meeloopdag.'), dict(q='Lina: "Tien ideeën. Ik wil alles eens zien."', ok='open', u='Nog alle kanten op: open dag.'),
]

# ---------- een val voor de klas: een bericht met hoogstens één fout, door een snel tweetal gemaakt. De code van drie cijfers brengt hem naar het bord ----------
# _bron: roMboAanmelden, roFixus, roDeadline, skAanmelden (dezelfde regels als de briefjes). In het bericht zit een fout; het bord geeft daarna de regel.
VAL = dict(
    wie=['Papa', 'Oma', 'Lina', 'De kat'], r=[['mbo', 'Mbo'], ['fix', 'Numerus fixus'], ['bach', 'Hbo zonder numerus fixus']], deur=[['link', 'Via Studielink'], ['school', 'Bij de school zelf']],
    zin='{w} zegt: "{r}? {d}, uiterlijk {l}."', kop='Een val voor de klas', eerst='Lina slaapt uit. Maak een val voor de klas.', sub='Eén fout erin. Of geen.', rijen=['Wie zegt het?', 'Waarover?', 'Waar?', 'Uiterlijk'],
    q='Waar zit jullie fout?', fout=[['deur', 'In de deur'], ['dag', 'In de dag'], ['niets', 'Nergens']], twee='Twee fouten. Dat ziet de klas meteen.', zelf='Jullie trapten er zelf in. {r}',
    klaar='Jullie val: {c}', klaarSub='Verraad niets. Typ deze cijfers op het bord als het klasjaar begint.', knop='Zet de val', verder='Nu tien levens', weer='Andere val', kies='Kies in elke rij iets.',
    vraag='Wat klopt er niet?', o=['De deur', 'De dag', 'Alles klopt'], ja='Gezien!', nee='Gevangen!', titel='De val van een tweetal',
)

# ---------- het klasjaar op het bord: per set zeven momenten, elk met een tweede vraag na "weer oktober" ----------
# cijfer: gaat aan na dit moment (4 kiezen, 3 kijken, 7 aanmelden, 9 beginnen: samen 4379). reserve: valt weg als de klas uitloopt.
NA_LAAT = 'Te laat? Vraag het toch. De school mag nee zeggen. Bij numerus fixus is het echt dicht.'  # roDeadline, roMboAanmelden, stb2016362, roFixus; v13.transfer.past
def m(titel, a, b, cijfer=None, reserve=0, beeld='winkel', na=''):
    return dict(na=na, titel=titel, v=[dict(q=x[0], o=x[1], ok=x[2], u=x[3]) for x in (a, b)], cijfer=cijfer, reserve=reserve, beeld=beeld)

KLAS = {
    'A': [
        m('Het spoor', ('Onze Yara (havo) wil Informatica, aan de universiteit. Welk spoor?', ['Meteen erheen', 'Eerst jaar 1 van het hbo', 'Vergeet het maar'], 1, ['Met havo mag dat niet meteen.', 'Dan kan het soms. Vraag het vooraf na.', 'Er is een omweg: eerst jaar 1 van het hbo.']),
          ('Haar neef Kofi (vwo) wil Software developer, mbo 4. Mag dat?', ['Nee, te hoog diploma', 'Pas na jaar 1 hbo', 'Ja, meteen'], 2, ['Met vwo mag je ook naar het mbo.', 'Dat is een jaar omrijden.', 'Met vwo mag je ook naar het mbo.']), cijfer='4', beeld='spoor'),
        m('De vrije dag', ('Eén vrije dag. Yara wil een gewone les zien. Waar gaat ze heen?', ['Proefstuderen', 'Open dag', 'Meeloopdag'], 2, ['Dat is een les voor scholieren, geen gewone.', 'Veel stands, geen gewone les.', 'Een dag mee, de echte lessen in.']),
          ('Nu wil ze weten: kan ik de stof aan? Waar gaat ze heen?', ['Proefstuderen', 'Meeloopdag', 'Open dag'], 0, ['Zelf een opdracht maken. Dan weet ze het.', 'Leuk, maar ze maakt zelf niets.', 'Folders zat, maar geen opdracht.']), cijfer='3', beeld='opendag'),
        m('De droom', ('Ze kiest Fysiotherapie: hbo, numerus fixus. Waar en uiterlijk wanneer?', ['De school zelf, 1 april', 'Studielink, 1 mei', 'Studielink, 15 januari'], 2, ['Dat is het mbo.', 'Dan is een numerus fixus allang dicht.', 'Een vast aantal plekken, dus vroeg.']),
          ('Nu kiest ze HBO-ICT: hbo, geen numerus fixus. Waar en uiterlijk wanneer?', ['Studielink, 1 mei', 'De school zelf, 1 mei', 'Studielink, 15 januari'], 0, ['Hbo zonder numerus fixus: 1 mei.', 'De dag klopt, de deur niet. Hbo gaat via Studielink.', '15 januari is alleen voor numerus fixus.'])),
        m('De vriendin', ('Lina appt: "Ik wil Sport en bewegen, mbo 4. Waar en uiterlijk wanneer?"', ['De school zelf, 1 april', 'Studielink, 1 april', 'De school zelf, 1 mei'], 0, ['Mbo: de school zelf, 1 april.', 'De dag klopt, de deur niet. Mbo zit niet in Studielink.', 'Goede deur, een maand te laat.']),
          ('Nu appt Ravi: "Vwo klaar. Toch liever mbo. Waar en uiterlijk wanneer?"', ['Studielink, 15 januari', 'De school zelf, 1 mei', 'De school zelf, 1 april'], 2, ['Mbo zit niet in Studielink.', 'Goede deur, een maand te laat.', 'Ook met vwo: de school zelf, 1 april.']), cijfer='7', na=NA_LAAT),
        m('De verkeerde film', ('Jaar 1 op het hbo, eerste beurs. Yara wil stoppen. Wat is op tijd voor een gift?', ['Stoppen per 1 maart', 'Stoppen per 1 januari', 'Stoppen per 1 juli'], 1, ['Te laat. Het moet vóór 1 februari.', 'Vóór 1 februari. De beurs wordt een gift.', 'Veel te laat. Het moet vóór 1 februari.']),
          ('Papa zegt: "Maak je jaar af. Voor je beurs maakt dat niks uit." Klopt dat?', ['Ja', 'Nee, stop vóór 1 mei', 'Nee, stop vóór 1 februari'], 2, ['Voor haar eerste beurs maakt het veel uit.', '1 mei is voor aanmelden, niet voor stoppen.', 'Dan wordt haar eerste beurs een gift.']), beeld='brief'),
        m('De deur uit', ('Yara stopt met haar studie. Wat gaat vanzelf uit?', ['Haar beurs', 'Haar reisproduct', 'Niets'], 2, ['Die loopt door. Zelf stoppen, in Mijn DUO.', 'Dat loopt door. Zelf stoppen, bij een ophaalautomaat.', 'Beurs en reisproduct stopt ze allebei zelf.']),
          ('Waar stopt ze haar reisproduct?', ['Bij een ophaalautomaat', 'In Mijn DUO', 'Bij haar school'], 0, ['Zelf, bij een ophaalautomaat.', 'Mijn DUO is voor de beurs.', 'School regelt dit niet.']), reserve=1, beeld='trein'),
        m('De rekening', ('Ze stopte op tijd. Ze had een beurs én een lening. Wat moet terug?', ['Niets', 'Alleen de lening', 'Beurs en lening'], 1, ['Festival! En daarna de brief: de lening moet terug.', 'De beurs is een gift, de lening niet.', 'De beurs is een gift: ze stopte op tijd.']),
          ('Papa zegt: "Op tijd gestopt? Dan is je lening ook een gift." Klopt dat?', ['Nee, nooit', 'Ja', 'Alleen in jaar 1'], 0, ['Een lening betaal je altijd terug.', 'Lief van papa. Maar een lening moet terug.', 'Ook in jaar 1 moet een lening terug.']), cijfer='9', beeld='festival'),
    ],
    'B': [
        m('Het spoor', ('Onze Yara (havo) wil Bewegingswetenschappen, aan de universiteit. Welk spoor?', ['Vergeet het maar', 'Meteen erheen', 'Eerst jaar 1 van het hbo'], 2, ['Er is een omweg: eerst jaar 1 van het hbo.', 'Met havo mag dat niet meteen.', 'Dan kan het soms. Vraag het vooraf na.']),
          ('Haar nicht Bo (vwo) wil Sport en bewegen, mbo 4. Mag dat?', ['Ja, meteen', 'Nee, te hoog diploma', 'Pas na jaar 1 hbo'], 0, ['Met vwo mag je ook naar het mbo.', 'Met vwo mag je ook naar het mbo.', 'Dat is een jaar omrijden.']), cijfer='4', beeld='spoor'),
        m('De vrije dag', ('Eén vrije dag. Yara twijfelt nog over alles. Waar begint ze?', ['Open dag', 'Meeloopdag', 'Proefstuderen'], 0, ['Langs alles lopen, overal vragen stellen.', 'Dan ziet ze één opleiding.', 'Dan maakt ze één opdracht van één opleiding.']),
          ('Nu wil ze een gewone les zien. Waar gaat ze heen?', ['Open dag', 'Meeloopdag', 'Proefstuderen'], 1, ['Veel stands, geen gewone les.', 'Een dag mee, de echte lessen in.', 'Dat is een les voor scholieren, geen gewone.']), cijfer='3', beeld='opendag'),
        m('De droom', ('Ze kiest Bouwkunde: hbo, geen numerus fixus. Waar en uiterlijk wanneer?', ['Studielink, 15 januari', 'Studielink, 1 mei', 'De school zelf, 1 april'], 1, ['15 januari is alleen voor numerus fixus.', 'Hbo zonder numerus fixus: 1 mei.', 'Dat is het mbo.']),
          ('Nu kiest ze Mondzorgkunde: hbo, numerus fixus. Waar en uiterlijk wanneer?', ['Studielink, 1 april', 'De school zelf, 15 januari', 'Studielink, 15 januari'], 2, ['Goede deur, veel te laat.', 'De dag klopt, de deur niet. Hbo gaat via Studielink.', 'Een vast aantal plekken, dus vroeg.'])),
        m('De vriend', ('Ravi appt: "Ik wil Software developer, mbo 4. Waar en uiterlijk wanneer?"', ['De school zelf, 1 mei', 'De school zelf, 1 april', 'Studielink, 1 mei'], 1, ['Goede deur, een maand te laat.', 'Mbo: de school zelf, 1 april.', 'Verkeerde deur, en te laat.']),
          ('Nu appt Zoë: "Havo klaar. Ook mbo. Waar en uiterlijk wanneer?"', ['De school zelf, 1 april', 'Studielink, 1 april', 'De school zelf, 15 januari'], 0, ['Mbo: de school zelf, 1 april.', 'De dag klopt, de deur niet.', 'Goede deur. Maar ze heeft tot en met 1 april.']), cijfer='7', na=NA_LAAT),
        m('De verkeerde film', ('Jaar 1 op het hbo, eerste beurs. Yara stopt per 1 maart. Is haar beurs een gift?', ['Ja', 'Ja, en haar lening ook', 'Nee, ze is te laat'], 2, ['1 maart is te laat. Het moet vóór 1 februari.', 'Een lening is nooit een gift. En ze is te laat.', 'Het moet vóór 1 februari.']),
          ('Weer oktober. Vóór welke dag moet haar beurs stoppen, voor een gift?', ['1 februari', '1 maart', '1 mei'], 0, ['Dan wordt haar eerste beurs een gift.', 'Een maand te laat.', '1 mei is voor aanmelden, niet voor stoppen.']), beeld='brief'),
        m('De deur uit', ('Yara trekt de schooldeur dicht. Waar stopt ze haar beurs?', ['Bij haar school', 'In Mijn DUO', 'Bij een ophaalautomaat'], 1, ['School regelt dit niet.', 'Zelf, in Mijn DUO.', 'Die is voor het reisproduct.']),
          ('En haar reisproduct, gaat dat vanzelf uit?', ['Ja', 'Ja, met haar beurs mee', 'Nee, dat stopt ze zelf'], 2, ['Het loopt door. Reist ze verder, dan krijgt ze een schuld.', 'Het zijn twee dingen. Allebei zelf stoppen.', 'Zelf, bij een ophaalautomaat.']), reserve=1, beeld='trein'),
        m('De rekening', ('Lina zegt: "Op tijd gestopt, dus je bent overal vanaf." Yara leende ook. Klopt dat?', ['Ja', 'Nee, alles moet terug', 'Nee, de lening moet terug'], 2, ['Festival! En daarna de brief: de lening moet terug.', 'De beurs is een gift: ze stopte op tijd.', 'De beurs is een gift, de lening niet.']),
          ('Ze stopt weer op tijd. Wat wordt een gift?', ['Haar lening', 'Haar beurs', 'Allebei'], 1, ['Een lening betaal je altijd terug.', 'De beurs wel, de lening nooit.', 'De beurs wel. Een lening betaal je altijd terug.']), cijfer='9', beeld='festival'),
    ],
}
KLAS_BRON = 'Geen nieuw feit: dezelfde regels als de briefjes en deel 3, op nieuwe personen (roDiplomas, kmHavoVwo, skPropedeuse, skActiviteiten, skProefstuderen, roFixus, roDeadline, skAanmelden, roMboAanmelden, duoEerstejaars, duoStoppen, duoReisproduct).'

# ---------- Klopt? Klop! uit het hoofd, na de eindcheck ----------
KLOP = [
    dict(t='Numerus fixus? Uiterlijk 15 januari, via Studielink.', ok=1, u='Klopt. Een vast aantal plekken, dus vroeg.'),
    dict(t='Mbo? Dat gaat ook via Studielink.', ok=0, u='Nee. Mbo: bij de school zelf.'),
    dict(t='Mbo: uiterlijk 1 april.', ok=1, u='Klopt. Bij de school zelf.'),
    dict(t='Hbo zonder numerus fixus: uiterlijk 1 juni.', ok=0, u='Nee. Uiterlijk 1 mei, via Studielink.'),
    dict(t='Eerste beurs, vóór 1 februari gestopt? Dan kan hij een gift worden.', ok=1, u='Klopt. Dat studiejaar geen nieuwe beurs erbij.'),
    dict(t='En dan is je lening ook een gift.', ok=0, u='Nee. Een lening betaal je altijd terug.'),
]
KLOP_BRON = 'roFixus, roMboAanmelden, roDeadline, duoEerstejaars.'

# ---------- wat Yara zegt en wat er op het scherm staat ----------
TXT = dict(
    naam='Opnieuw, Yara', doel='Doel: drie hele jaren',
    proloog=[
        dict(beeld='slaap', zin='Maandag 5 oktober 2026, 07.00 uur.', knop='Zet de wekker uit'),
        dict(beeld='wakker', zin='"Nog vijf minuten. O nee, het glas!"', knop='Naar school'),
        dict(beeld='slaap', wie='Alweer?', zin='Maandag 5 oktober 2026, 07.00 uur.', knop='Zet de wekker uit'),
        dict(beeld='wakker', zin='"Wacht. Dit had ik al. Het glas valt zo."', sub='Wat pakt ze?', keuzes=[['glas', 'Het glas'], ['kat', 'De kat']]),
        dict(beeld='na', glas='"Hebbes!" De kat is niet blij.', kat='De kat is beledigd. Het glas valt toch.', knop='Slaap lekker'),
        dict(beeld='slaap', wie='Dag drie', zin='Maandag 5 oktober 2026, 07.00 uur.', knop='Zet de wekker uit'),
        dict(beeld='wakker', wie='Yara zit vast in een lus', zin='Ze komt eruit met drie hele jaren.', sub='Gaat het mis? Dan is het weer maandag.', knop='Wij helpen haar'),
    ],
    wekker=['Maandag 5 oktober. Daar gaan we.', 'Alweer maandag 5 oktober.', 'Nog een maandag. Nooit eens weekend.', 'De wekker leeft nog. Helaas.', 'Maandag. De kat weet ook iets.', 'Ik ken dit liedje nu uit mijn hoofd.', 'Weer dezelfde sokken.', 'Oktober. Wat een verrassing.', 'De sok om de wekker helpt niet.', 'Ik groet de maandag nu met zijn naam.'],
    wakker=['Dag kat. Dag glas. Vastgeplakt, ha!', 'Kat, nee. We hebben hier afspraken over.', 'De kat draagt het glas nu als hoed.', 'De kat heeft mijn zonnebril gevonden.', 'Er zijn nu twee katten. Ik vraag niets.', 'De kat is jarig. Alweer.', 'De kat en ik praten niet meer.'],
    brug=dict(
        d2=dict(heel='Drie hele jaren! En toch: maandag.', half='De kalender springt vooruit. En toch: maandag.', sub='Er zit nog een scheur. Later, in haar eerste jaar op het hbo.', cijfer='7'),
        d3=dict(heel='Haar hbo-jaar bleef heel. En toch: maandag.', half='De kalender springt vooruit. En toch: maandag.', sub='Er zit nog een scheur. Helemaal vooraan: wat kan ze kiezen?', cijfer='9'),
        d4=dict(heel='Haar hele jaar klopt, van voor tot achter.', half='Jullie hebben alle scheuren gezien.', sub='De lus breekt pas als de hele klas het kan. Tot die tijd:', cijfer='43')),
    dubbel='Jullie waren zeker. Dat kost twee maandagen.', wissel='Wissel: wie las, tikt nu.',
    kal=dict(eerst='Wanneer meldt Yara zich aan?', eerstSub='Eerst kijken, dan ruim op tijd. Dat is goud.', spring='Spoel door naar {m}', weer='En nu? Wanneer meldt ze zich aan?', wacht='Wacht nog', nu='Nu aanmelden', hulp='Ze droomde: "{r}"'),
    deur=dict(q='Waar meldt ze zich aan?', sub='Studielink is een aanmeldsite.', link='Studielink', school='De school zelf', terug='Toch nog wachten'),
    kaart=dict(q='Lina wil dit ook. Tot en met welke dag kan zij?', hoe='Hoe zeker zijn jullie?', sub='Zeker en mis: twee maandagen.', zeker='Zeker', gok='Gok', kop='Aanmelding', niet='Niet aangemeld'),
    dejavu=dict(wie='Yara rilt', zin='Brr. Dit voelt bekend. Deed ik dit al eens fout?', anders='Wacht, anders', toch='Toch doen'),
    zomer=['Geregeld! Mail lees ik later.', 'Nog meer mail. Nog steeds later.', 'Al die mail. Vast reclame.', 'Ik heb een vakantie zonder eind. Letterlijk.'],
    breuk=dict(winkel=['Iedereen zit op school. Ik vul vakken.', 'Gangpad 4. De blikken kennen mijn naam.', 'Weer medewerker van de maand. Weer september.', 'Ik leer nu nieuwe vakkenvullers alles over blikken.'],
               duo='Ik vertelde het ook aan Lina. Nu vullen we samen vakken.',
               leeg=['Mijn beurs komt niet meer binnen. Iemand anders is ingelogd.', 'Weer leeg. Ik ken deze mot.'], brief=['Terugbetalen, als ik binnen 10 jaar geen diploma haal.', 'Dit bedrag ken ik. De kat ook.', 'Ik lijst het in.'],
               vriendin=['Ik zit op school. Lina vult vakken. Door mijn dag.', 'Sorry, Lina. Weer de verkeerde dag.', 'Lina stuurt alleen nog foto\'s van blikken.', 'Lina is nu de baas van gangpad 4.'],
               vriend=['Ravi deed wat ik zei. Nu heeft hij dit.', 'Sorry, Ravi. Weer.', 'Ravi leest mijn appjes niet meer.'],
               trein=['Mijn reisproduct? Dat was toch gestopt?', 'Zelfde conducteur. Hij kent mij niet. Ik hem wel.'], festival=['Geld op. En mijn lening? Die staat er nog.', 'Zelfde band. Zelfde lening.']),
    wanneer=dict(winkel='Maandag 6 september 2027', vriendin='Maandag 6 september 2027', vriend='Juli 2028', leeg='Januari 2028', brief='Juli 2028', trein='Maart 2028', festival='Juli 2028'),
    scheur='Het jaar scheurt. Waar ging het mis?', zoekKnop='Zoek de plek',
    zoek=dict(q='Waar ging het mis?', sub='Meteen raak? Dan krijgt Yara een déjà vu.', nog='Nog één kans.'),
    nietHier=dict(droom='Haar droom was prima. Met havo mag dit.', dag='Die dag was nog op tijd.', deur='Dat was de goede deur.', zomer='Lezen hielp niet meer. Er stond al: nee.', zomerGoed='Haar eigen plek was geregeld.', tip='De dag voor Lina klopte.', tip2='De dag voor Ravi klopte.', mail='De mail was weg. Goed zo.', stop='Ze stopte op tijd.', knop='Alles stond goed uit.', lok='Nee zeggen was slim.', geld='Dit was het niet.', snel='Aanmelden ging goed.', start='De verkeerde studie. Maar dit scheurde later.'),
    brief=dict(aanhef='Lieve ik,', groet='Ik,', zelf='Gevonden!', niet='Het zat ergens anders.', onthoud='Onthoud dit.', mee='Het briefje gaat niet mee.', knop='Terug naar oktober'),
    terug='Terug naar oktober...',
    heel=dict(kop='Het jaar bleef heel!', goud='Eerst gekeken, ruim op tijd. Lina ook. Goud!', nipt='Op het nippertje. Eén storing en ze was te laat.', vroeg='Vroeg is veilig. Voor goud kijkt ze eerst.', gok='Een gok. Heel, maar geen goud.', hulp='Met hulp uit haar droom. Heel, maar geen goud.',
              goud2='Op tijd gestopt, alles zelf geregeld. Een gouden jaar!', alles='Alleen: de beurs hoefde niet terug. De lening wel.', bijna='Beurs: gift. Lening: terugbetalen.', knop='En morgen?'),
    snel=dict(q='Eerst weer aanmelden. Hoe zat het ook alweer?', goed='Yara droomt het nu.', fout='Nee: {r}'),
    mail=dict(wie='November 2027', q='Een mail! Wat doet Yara?', weer='Wéér een mail. Wat doet Yara?', klik='Inloggen via de knop', nep='Nepmail!', bewijs='Bewijs het. Wat doet DUO nooit?', stempel='Oefening'),
    film=['Elke les denk ik: ik zit in de verkeerde film.', 'Andere studie. Zelfde stoel. Weer de verkeerde film.', 'Ik neem de volgende keer popcorn mee.'], filmWie='November 2027, jaar 1',
    kal2=dict(label='Jaar 1, hbo, eerste beurs, ook een lening', eerst='Yara wil stoppen. Vanaf wanneer stopt haar beurs?', weer='Weer de verkeerde film. Vanaf wanneer stopt haar beurs?', blad='beurs stopt per', wacht='Nog volhouden', nu='Nu stoppen'),
    kaart2=dict(q='Ravi stopt ook. Voor een gift: vóór welke dag?', sub='Gift: geld dat je niet terugbetaalt.', kop='Beurs stoppen', niet='Niet gestopt'),
    lok=dict(wie='Lina appt.', zin='Kom per februari bij mij! Andere hbo-studie, nieuwe beurs. Gezellig!', q='Wat doet Yara?', feb='Doen, met een nieuwe beurs', sep='Eerst werken, in september weer'),
    knop=dict(wie='Yara gaat de deur uit.', q='Wat gaat vanzelf uit, en wat moet ze zelf doen?', sf='Haar beurs', ov='Haar reisproduct (ov)', o=[['zelf', 'gaat vanzelf uit'], ['duo', 'zelf, in Mijn DUO'], ['paal', 'zelf, bij een ophaalautomaat']], klaar='Deur dicht', goed='Alles uit. Zelf gedaan.'),
    geld=dict(wie='Juli 2028. Op tijd gestopt.', q='Yara heeft gespaard. Wat doet ze?', o=[['niets', 'Festival! Beurs én lening zijn een gift'], ['lening', 'Lening terug. De beurs is een gift'], ['alles', 'Beurs én lening terug']]),
    tegel=dict(droom='Droom', dag='Aangemeld', dagOp='{d}', dagNiet='niet gedaan', deur='Deur', zomer='Zomer', zomerX='mail niet gelezen', snel='op tijd', start='Studie', startX='{n}', mail='Mail', mailK='ingelogd', mailW='weggegooid', stop='Beurs stopt', stopOp='{d}', stopNiet='niet gestopt', knop='Deur uit', lok='Lina', lokF='nieuwe beurs', lokN='nee gezegd', tip='Tip voor Lina', tipX='tot en met {d}', tip2='Tip voor Ravi', tip2X='vóór {d}', geld='Spaargeld', wil='{n}'),
    spoor=dict(kiezen='Kiezen', kijken='Eén vrije dag', kijkQ='Waar gaat Yara heen?', stempel='Stempel erop.', goed='Aangekomen!', fout='Weer maandag.', gok='Een gok, maar wel goed.', knop='Verder', briefKnop='Verder', kijkGoed='Gezien!'),
    heel3=dict(kop='Van voor tot achter heel.', sub='Kiezen, kijken, aanmelden, beginnen.', knop='Kijk de wekker eens'),
    levens=dict(knoop='Bij vijf leg je een knoop.', spoor='Welk spoor?', spoorO=['Meteen', 'Eerst jaar 1 van het hbo'], kijk='Wat past?', kop='Andere levens', q='Waar, en uiterlijk wanneer?', gift='Wordt de beurs een gift?', ja='Ja, een gift', nee='Nee, terugbetalen', reeks='{n} van 10 op een rij.', vrij='{n} op een rij.', start='Haal tien levens op een rij.', record='Record: {n}', heel='Heel!', stuk='Gescheurd na {n}.', nul='Terug naar 0.', terug='Terug naar de knoop: 5.', opnieuw='Opnieuw'),
    uit=dict(kop='Tien op een rij. Nu de klas nog.', wie='Hand op', sub='Help een ander tweetal. Vraag alleen: waar scheurde het?', val='Nog een val', door='Door voor een record'),
    straks='Bijna klasjaar. Kijk straks naar het bord.',
    titelSub=['Jullie wisten de dag én de deur.', 'Nog een paar maandagen minder en je bent eruit.', 'Jullie gaven niet op. De maandag ook niet.', 'Jullie lazen de briefjes. Dat werkte.', 'De kat vond het gezellig.'],
    titels=['Lusbrekers', 'Tijdreizigers', 'Vaste gasten van oktober', 'Briefjeslezers', 'Vrienden van de kat'],
)
VORMEN = ['driehoek', 'cirkel', 'vierkant']

KLASTXT = dict(
    knop='Klasjaar', later='Is de klas al verder?', nummer='610', nummerQ='Welk nummer staat op het bord?', nummerFout='Dit nummer kennen we niet. Kijk op het bord.', nummerVroeg='Deze wekker gaat pas aan het eind.', nummerKnop='Ga',
    jullieVal='Jullie val: {c}', kies='Kijk naar het bord. Fluister. Kies samen.', zeker='Hoe zeker?', geheim='Houd geheim. Bij 3, 2, 1: draai je scherm.', volgende='Volgende vraag', anders='Anders kiezen',
    vingers='Draait je scherm niet? Steek 1, 2 of 3 vingers op.', geenBord='Geen bord? Lees de vraag hier', geenBordQ='Bij welk moment is de klas?', eerste='Eerste vraag', tweede='Na weer oktober', toon='Laat zien wat klopt', terug='Terug naar stemmen',
    wekker='Onze wekker', wekkerQ='Typ de vier cijfers van het bord.', wekkerKnop='Zet hem scherp', wekkerFout='Nee. Kijk nog eens op het bord.', wekkerHulp='De code is 4379.',
    scherp='Hand boven de knop. Wacht op 3, 2, 1.', uit='Zet de wekker uit', dinsdag='Dinsdag. Het is DINSDAG!', dinsdagWie='Dinsdag 6 oktober 2026, 07.00 uur', naar='Naar de eindcheck',
)
EIGEN = dict(
    h='Jij hebt één oktober', lead='Yara had er veel. Nu jij. Er wordt niets verstuurd.', wie=['Leerling 1', 'Leerling 2'],
    qDatum='Uit je hoofd: wat is jouw laatste dag?', qDatumNog='Je weet het nog niet. Welke dag komt voor iedereen het eerst?', goed='Klopt.', fout='Niet helemaal.', jouw='Jouw laatste dag:', weekend='Dat is een weekend. Doe het liever de vrijdag ervoor.',
    stap='Zoek nu één echte dag', gevonden='Welke dag vond je?', plek='Waar? (mag leeg)', later='Geen internet of niets gevonden', laterQ='Op welke dag zoek je verder?', opKaart='Zet op mijn kaart', kies='Kies eerst een dag.', voorbij='Die dag is al voorbij.',
    kaart='Mijn ene oktober', agenda='Zet in mijn agenda', agendaKlaar='Gemaakt. Open mijn-oktober.ics, dan staat het in je agenda.', maatje='Laat je kaart zien. Klopt de dag? Dan wisselen.', wissel='Wissel: nu je maatje', klaar='Wij hebben allebei een dag', strook='Schrijf je dag ook op je strookje.', opnieuw='Opnieuw', telaat='Let op: dat is na jouw laatste dag.',
    bekijk='Kijk ook of de opleiding een eigen datum noemt. Die kan eerder zijn.', vooraf='Voor meelopen en proefstuderen meld je je meestal vooraf aan.',
)

# ---------- het bord ----------
BORD = dict(
    lobby=dict(kop='Yara beleeft steeds dezelfde maandag.', zin='Laptop open. Zet haar wekker uit.'),
    code=dict(kop='Typ de klascode', zin='Doe daarna de startcheck. Samen, zonder hulp van anderen.'),
    lus=dict(kop='Houd haar jaar heel', tips=['Praat eerst. Tik dan.', 'Scheurt het? Zoek samen de plek.', 'Lees het briefje. Het gaat niet mee.', 'Twee keer dezelfde fout? Dan rilt ze.', 'Is jullie knop Klasjaar geel? Duim omhoog.'],
             nu='Klasjaar nu',
             delen=['Aanmelden', 'Het eerste jaar', 'Kiezen en kijken'], tot='Klasjaar over'),
    klas=dict(kop='Klasjaar', zin='Tik op Klasjaar. Typ 610.', sub='Eén Yara, voor de hele klas. De meeste stemmen beslissen.', val='Zette een tweetal een val? Typ hier de 3 cijfers.', valOk='De val staat klaar.', valMis='Deze val kennen we niet.'),
    fluister='Fluister en kies', draai='Draai!', tel='Wat ziet u het meest?', heel='Heel!', weer='Weer oktober!', weerSub='Allemaal. Hardop.', tape='Met tape. Het houdt net.',
    moment='Moment {i} van {n}', wekker=dict(kop='Het is 43.79 uur. Die tijd bestaat niet.', zin='Tik op Onze wekker. Typ 4379. Hand boven de knop.', nu='UIT!'),
    dinsdag=dict(kop='Dinsdag 6 oktober', een='Onze klas had één oktober nodig.', meer='Onze klas had {n} oktobers nodig.'),
    eind=dict(kop='Eindcheck', zin='Zonder hulp van anderen. Klaar? Zeg wat jullie van de les vonden.'),
    eigen=dict(kop='Jij hebt één oktober', stappen=['Kies jouw laatste dag', 'Zoek één echte dag', 'Zet hem in je agenda'], l1='Leerling 1 zoekt', l2='Leerling 2 zoekt', mee='Je maatje denkt mee, of zoekt op de eigen telefoon.', wissel='Wissel!'),
    hand=dict(kop='Hand op: staat er een echte dag in je agenda?', zin='Typ het aantal handen. Dan spatie.', uit='{n} echte dagen in deze klas.', een='Eén echte dag in deze klas.'),
    klop=dict(kop='Klopt? Klop!', zin='Uit je hoofd. Klopt het bericht? Klop één keer op tafel. Klopt het niet? Handen stil.', nu='Klopt het?', ja='Klopt', nee='Klopt niet'),
    slot=dict(kop='Morgen is het gewoon dinsdag.', zin='Vul je strookje in. Dat houd je zelf.', zin2='Zet je kruisjes op het stembriefje. Zonder naam.'),
)

# ---------- de docent (u) ----------
DOCENT = dict(
    niveau='havo 5 en vwo 6, 45 minuten, twee leerlingen per laptop',
    plan=[
        ['0:00', 'De wekker', 'Laptops open. Zeg alleen: "Yara beleeft steeds dezelfde maandag. Zet haar wekker uit." Druk op spatie.'],
        ['1:30', 'Klascode en startcheck', 'Tweetallen typen de klascode van het bord. Startcheck: geef geen hints.'],
        ['6:00', 'Houd haar jaar heel', 'De laptops leiden. Loop rond, leg geen regels uit. Vraag alleen: "Waar scheurde het?" Vanaf 17:00 mag u met spatie het klasjaar beginnen: doe dat als de meeste knoppen Klasjaar geel zijn.'],
        ['24:00', 'Klasjaar', 'Iedereen typt 610. Maakte een tweetal een val? Typ die drie cijfers, dan spatie. Per moment: de klas fluistert, op 3, 2, 1 draaien de schermen. U of een leerling toetst 1, 2 of 3: wat u het meest ziet.'],
        ['30:00', 'Alle wekkers uit', 'Laptops typen 4379. Spatie: het bord telt 3, 2, 1. Dan is het stil, en dinsdag.'],
        ['31:00', 'Eindcheck en mening', 'Geen hulp. Laat elk tweetal op Verstuur tikken.'],
        ['34:30', 'Jij hebt één oktober', 'Elke leerling zoekt één echte dag. Halverwege zegt het bord: wissel. Daarna handen op: typ het aantal en druk op spatie.'],
        ['41:00', 'Klopt? Klop!', 'Uit het hoofd. Klopt het bericht, dan klopt de klas één keer op tafel. Loopt vanzelf.'],
        ['43:00', 'Strookje en stembriefje', 'Het strookje houdt de leerling. Het stembriefje levert de klas in, zonder naam.'],
    ],
    anders=[
        ['Geen bord', 'Open het bord op uw eigen laptop en lees voor. De leerlingen steken 1, 2 of 3 vingers op.'],
        ['Een laptop valt uit', 'Met z\'n drieën op één laptop. Of stem in het klasjaar met vingers.'],
        ['Een tweetal komt later', 'Gewoon beginnen. Om 24:00 typt het 610 en doet mee met de klas.'],
        ['Een tweetal zit vast', 'Tik door: na twee missers komt het briefje vanzelf. Herladen mag altijd.'],
        ['De klas loopt uit', 'Het bord slaat zelf een moment over. Pijl rechts gaat een stap verder, pijl links een stap terug.'],
        ['Geen internet bij de eigen dag', 'Kies "Geen internet": de leerling zet de dag erin waarop hij verder zoekt.'],
        ['Te luid', 'De luidspreker op het bord en op elke laptop zet het geluid uit.'],
    ],
    toetsen='Spatie: verder. 1, 2, 3: de keuze van de klas. Pijlen: een stap terug of verder. P: pauze. G: geluid. F: volledig scherm.',
    let=['Zeg niet welke route beter is. Mbo, hbo en universiteit staan naast elkaar.', 'De scène over stoppen gaat over volgend schooljaar. Twijfelen kan bij elke route.', 'De mail in deel 2 is een oefening en heeft altijd het stempel Oefening.', 'Het strookje is van de leerling. Laat het niet inleveren.', 'Drie tot vijf weken later: de Terugblik, vijf minuten (docenten/terugblik-route-18.pdf).'],
    nog='Deze vorm is een concept. Geef hem pas in een klas na een geslaagde speeltest.',
)

# ---------- stem: exacte zinnen voor een echte jongere, op te nemen met een telefoon. klaar: de bestanden die er zijn (leeg = stil) ----------
STEM_KLAAR = []
STEM_LOS = {  # de briefjes staan in BRIEFJES, met de aanhef erbij
    'proloog-1': 'Nog vijf minuten. O nee, het glas!',
    'proloog-2': 'Wacht. Dit had ik al. Het glas valt zo.',
    'proloog-3': 'Help. Het is alweer maandag.',
    'klas-start': 'Hoi klas. Ik ben Yara. Ik zit vast op maandag. Vandaag beslissen jullie, met z\'n allen.',
    'klas-weer': 'Weer oktober!',
    'klas-heel': 'Het bleef heel!',
    'klas-dinsdag': 'Dinsdag. Het is dinsdag! Dank jullie wel.',
    'eigen': 'Ik had er heel veel. Jij hebt één oktober. Zoek één echte dag.',
    'slot': 'Morgen is het gewoon dinsdag. Doe er iets mee.',
}
