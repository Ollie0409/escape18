#!/usr/bin/env python3
"""Lesson factory 4 Dec 2026 (overzichtschat, Olivier's go 10:20): je-eerste-maand-vmbo-v11/index.html (until 20 Dec 2026 je-eerste-maand-vmbo/), a B1 trial version of
Je eerste maand als 18-jarige for vmbo 3-4, made from eerste-maand/index.html (same engine E18-D39, same start and end check).
Changes: shorter B1 sentences in the four rooms; room 3 is a fake message about your phone subscription (Belvonk) instead of the premium;
room 4 is about applying to mbo (1 April, at the school; Studielink is for hbo and wo) instead of numerus fixus. The check forms already
use an mbo case and a phone-bill message, so they fit unchanged. Lock code 1724 (room 4 digit: April). listed since 4 Dec 2026 (own pilot pack and checklist: vmbo_pack_2026_12_05.py);
own product id so its data stay apart. Re-run after every change to eerste-maand. Usage: <script> <repo>
"""
import sys, os
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open(f'{repo}/eerste-maand/index.html', encoding='utf-8').read()
R = [
 # head, product, front
 ('<title>Je eerste maand als 18-jarige · Escape 18</title>', '<title>Je eerste maand als 18-jarige (vmbo) · Escape 18</title>'),
 ('<meta name="description" content="Een brief van de zorgverzekeraar lezen, je loonstrook nakijken, een nepbericht herkennen en op tijd aanmelden. Gratis escape-les in tweetallen.">',
  '<meta name="description" content="Proefversie voor vmbo 3 en 4: de brief van je zorgverzekeraar, je loonstrook, een nepbericht over je abonnement en op tijd aanmelden bij het mbo. Gratis escape-les in tweetallen.">'),
 ("const PRODUCT = 'escape18-eerste-maand';", "const PRODUCT = 'escape18-je-eerste-maand-vmbo';"),
 ('<link rel="canonical" href="https://ollie0409.github.io/escape18/les/eerste-maand.html">', '<link rel="canonical" href="https://ollie0409.github.io/escape18/les/je-eerste-maand-vmbo.html">'),  # audit 4 Dec block 2
 ('Een gratis les van 45 minuten, of een korte les van 30, voor havo en vwo, van 16 tot 18 jaar.',
  'Een gratis les van 45 minuten, of een korte les van 30, voor vmbo 3 en 4. Dit is een proefversie met kortere en eenvoudigere teksten.'),
 # room 1: brief (B1)
 ('["s2","Vanaf nu ben je zelf verzekeringnemer bij Wadlicht."]', '["s2","Vanaf nu staat je verzekering bij Wadlicht op jouw naam."]'),
 ('intro:"Je bent op 14 december 18 geworden. Een dag later krijg je deze brief van je zorgverzekeraar Wadlicht."',
  'intro:"Stel je voor: je bent op 14 december 18 geworden. De dag erna krijg je een brief van Wadlicht. Dat is je zorgverzekeraar."'),  # audit blok 3 (doelgroepen #15)
 ('plain:"Verzekeringnemer: de verzekering staat op jouw naam. Premie: wat de verzekering per maand kost. Uiterlijk: op zijn laatst."',
  'plain:"Premie: wat de verzekering per maand kost. Uiterlijk: op zijn laatst."'),
 ('explain:"Uiterlijk 28 december geef je door hoe je betaalt. Rond je 18e verjaardag mag je ook een andere verzekeraar kiezen. Vraag je verzekeraar tot wanneer dat kan."',
  'explain:"Uiterlijk 28 december geef je door hoe je betaalt. Je mag ook een andere verzekeraar kiezen. Vraag tot wanneer dat kan."'),
 ('situ:"Je wilt zorgtoeslag: geld als hulp bij de kosten van je zorgverzekering. Je hebt nog geen DigiD."',
  'situ:"Je wilt zorgtoeslag. Dat is geld van de overheid voor je zorgverzekering. Je hebt nog geen DigiD."'),
 ('explain:"Zorgtoeslag vraag je aan in Mijn toeslagen, met DigiD. De brief met je DigiD-code duurt een paar werkdagen: regel DigiD dus eerst."',
  'explain:"Zorgtoeslag vraag je aan in Mijn toeslagen. Daar log je in met DigiD. De code voor DigiD komt per post. Dat duurt een paar dagen. Vraag DigiD dus eerst aan."'),
 ('explain:"Volgens deze brief betaal jij vanaf 1 januari 2027, de maand na je verjaardag. Dan kan ook zorgtoeslag ingaan als je aan de voorwaarden voldoet."',
  'explain:"Je betaalt vanaf 1 januari 2027. Dat is de maand na je verjaardag. Vanaf dan kun je ook zorgtoeslag krijgen, als je aan de regels voldoet."'),
 ('clue:"het nummer van de maand waarin je zorgtoeslag kan ingaan. Dat is dezelfde maand als je eerste premie. Maart is bijvoorbeeld 3."',
  'clue:"het nummer van de maand van je eerste premie. Maart is bijvoorbeeld 3."'),
 ('remember:"Vanaf de maand na je 18e verjaardag moet er premie betaald worden. Je ouders mogen die betalen; soms blijf je op hun polis. Vraag op tijd een DigiD aan."',
  'remember:"Vanaf de maand na je 18e verjaardag betaal je premie. Je ouders mogen die ook betalen. Vraag op tijd een DigiD aan."'),
 # room 2: loonstrook (eerste baan)
 ('intro:`Je werkt naast school bij Café De Kade voor ${euro(WAGE)} per uur. Je loonstrook over december is binnen. Je werkte precies volgens je rooster.`',
  'intro:`Je hebt een bijbaan bij Café De Kade. Je verdient ${euro(WAGE)} per uur. Je loonstrook van december is er. Je werkte precies volgens je rooster.`'),
 ('explain:`Je werkte ${WORKED} uur, niet ${PAID}: de dienst van wo 23 december (4 uur) ontbreekt. Leg je loonstrook altijd naast je rooster.`',
  'explain:`Je werkte ${WORKED} uur, niet ${PAID}. De dienst van wo 23 december (4 uur) staat er niet op. Leg je loonstrook altijd naast je rooster.`'),
 ('explain:`Brutoloon is je loon voordat er belasting af gaat: alle uren die je werkte × uurloon. ',
  'explain:`Brutoloon is je loon voordat er belasting af gaat. Je rekent: uren × uurloon. '),
 ('explain:`Vakantiegeld is minstens 8% van je brutoloon: 0,08 × ${euro(FIX.bruto)} = ${euro(FIX.vakantie)}. Staat er "opgebouwd", dan krijg je het later, vaak eind mei.`',
  'explain:`Vakantiegeld is minstens 8% van je brutoloon. 0,08 × ${euro(FIX.bruto)} = ${euro(FIX.vakantie)}. Staat er "opgebouwd"? Dan krijg je het later, vaak eind mei.`'),
 ('explain:`Nettoloon is wat er op je rekening komt: je brutoloon min de loonheffing. ',
  'explain:`Nettoloon is wat er op je rekening komt. Dat is je brutoloon min de loonheffing. '),
 ('remember:"Leg je loonstrook naast je rooster. Kloppen de uren niet, dan kloppen brutoloon, vakantiegeld en nettoloon ook niet."',
  'remember:"Leg je loonstrook naast je rooster. Kloppen de uren niet? Dan klopt je loon ook niet."'),
 # room 3: a fake message about your phone subscription
 ('const SMS="Wadlicht: je premie van januari is niet betaald. Betaal binnen 24 uur € 152 via wadlicht-premie.example/betaal, anders stopt je zorgverzekering.";',
  'const SMS="Belvonk: je abonnement van januari is niet betaald. Betaal binnen 24 uur € 18,50 via belvonk-betaal.example, anders blokkeren we je nummer.";'),
 ('["haast","Je moet binnen 24 uur betalen, anders stopt je verzekering"],["naam","Het bericht noemt je eigen zorgverzekeraar"]',
  '["haast","Je moet binnen 24 uur betalen, anders wordt je nummer geblokkeerd"],["naam","Het bericht noemt je eigen telefoonaanbieder"]'),
 ('plain:"Premie: wat je zorgverzekering per maand kost."}}', 'plain:"Abonnement: je betaalt elke maand voor je telefoon."}}'),
 ('explain:"Haast met een dreiging en een betaallink zijn signalen. Een bekende naam bewijst niets: oplichters doen alsof ze een bedrijf zijn dat je kent."',
  'explain:"Haast, een dreiging en een betaallink zijn signalen. Een bekende naam bewijst niets. Oplichters doen alsof ze een bedrijf zijn dat je kent."'),
 ('["bel","Wadlicht bellen via het nummer in het sms\'je"],["zelf","Zelf de site van Wadlicht opzoeken"]',
  '["bel","Belvonk bellen via het nummer in het sms\'je"],["zelf","Zelf de site van Belvonk opzoeken"]'),
 ('hint:"Zoek zelf de weg naar Wadlicht."', 'hint:"Zoek zelf de weg naar Belvonk."'),
 ('explain:"Tik niet op de link en antwoord niet: gebruik niets uit het bericht. Check het via een weg die je zelf opzoekt, zoals de officiële site."',
  'explain:"Tik niet op de link en antwoord niet. Gebruik niets uit het bericht. Check het via een weg die je zelf opzoekt, zoals de officiële site."'),
 ('situ:"De echte site van Wadlicht zegt: niets te betalen."', 'situ:"De echte site van Belvonk zegt: je hoeft niets te betalen."'),
 ('const SMS_SIGNS=["Betaal binnen 24 uur","anders stopt je zorgverzekering","via wadlicht-premie.example/betaal"];',
  'const SMS_SIGNS=["Betaal binnen 24 uur","anders blokkeren we je nummer","via belvonk-betaal.example"];'),
 # room 4: applying to mbo
 ('const OPEN_MONTH=5;', 'const OPEN_MONTH=4;'),
 ('ROOM_AANMELD={id:"aanmeld",title:"Aanmelden",where:"Studielink",intro:"Je wilt in september 2027 studeren. Aanmelden doe je in Studielink."',
  'ROOM_AANMELD={id:"aanmeld",title:"Aanmelden",where:"de mbo-school",intro:"Je zit in vmbo 4. In september 2027 wil je naar het mbo. Je kijkt naar je lijstje."'),
 ('rows:[["Geneeskunde","Universiteit van Zeestad","numerus fixus (beperkt aantal plaatsen)"],["Communicatie","Hogeschool Zeestad","geen numerus fixus, geen selectie"]],plain:"Numerus fixus: de opleiding heeft een beperkt aantal plaatsen. Selectie: de opleiding kiest wie mag beginnen. Dat gebeurt als er te weinig plaatsen zijn (numerus fixus). Het kan ook bij een opleiding met een eigen toelating, zoals een kunstopleiding. Uiterlijk: op zijn laatst. Studiekeuzecheck: een check of de studie die je kiest bij je past."',
  'rows:[["Verzorgende IG","Zeestad College","mbo niveau 3"],["Sport en bewegen","Zeestad College","mbo niveau 4"]],plain:"Uiterlijk: op zijn laatst. Recht op toelating: de school moet je toelaten als je aan de eisen voldoet en er plek is."'),
 ('{id:"fixus",short:"Geneeskunde uiterlijk",kind:"pick",docs:["lijst"],prompt:"Uiterlijk wanneer meld je je aan voor Geneeskunde?",options:[["1mei","1 mei 2027"],["1feb","1 februari 2027"],["1sep","1 september 2027"],["15jan","15 januari 2027"]],correct:"15jan",nudge:"Voor een opleiding met numerus fixus is de deadline vroeger dan voor andere opleidingen.",hint:"De datum valt in de maand die nu bezig is.",explain:"Met numerus fixus meld je je uiterlijk 15 januari aan. Daarna kan het niet meer: je hebt nog 11 dagen.",sources:["rijkAanmeld","skAanmeld"]}',
  '{id:"fixus",short:"Mbo uiterlijk",kind:"pick",docs:["lijst"],prompt:"Uiterlijk wanneer meld je je aan voor Verzorgende IG?",options:[["1mei","1 mei 2027"],["1feb","1 februari 2027"],["1apr","1 april 2027"],["15jan","15 januari 2027"]],correct:"1apr",nudge:"Voor het mbo is er één datum voor alle opleidingen. Die valt in het voorjaar.",hint:"De datum valt in april.",explain:"Voor het mbo meld je je uiterlijk 1 april aan. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is.",sources:["rijkMbo"]}'),
 ('{id:"open",short:"Communicatie uiterlijk",kind:"pick",docs:["lijst"],prompt:"En uiterlijk wanneer voor Communicatie?",options:[["15jan","15 januari 2027"],["1apr","1 april 2027"],["1mei","1 mei 2027"]],correct:"1mei",nudge:"Communicatie heeft geen numerus fixus en geen selectie. Dan heb je de meeste tijd.",hint:"De datum valt in mei.",explain:"Zonder numerus fixus of andere selectie: uiterlijk 1 mei, met recht op een studiekeuzecheck. Voor het mbo is de datum 1 april.",sources:["rijkAanmeld","skDeadline","rijkMbo"]}',
  '{id:"open",short:"Op tijd: wat heb je dan?",kind:"pick",docs:["lijst"],prompt:"Je meldt je op tijd aan. Wat heb je dan?",options:[["recht","Recht op toelating, als je aan de eisen voldoet en er plek is"],["altijd","Altijd een plek, ook zonder diploma"],["niets","Niets: de school kiest zelf wie mag komen"]],correct:"recht",nudge:"Op tijd aanmelden geeft je iets wat je anders niet hebt.",hint:"Het heeft met toelating te maken.",explain:"Meld je je uiterlijk 1 april aan? Dan heb je recht op toelating, als je aan de eisen voldoet en er plek is.",sources:["rijkMbo"]}'),
 ('{id:"mila",short:"Mila op 1 februari",kind:"pick",docs:["lijst"],situ:"Je vriendin Mila wil ook Geneeskunde doen. Ze wacht met aanmelden tot 1 februari.",prompt:"Wat gebeurt er dan?",options:[["check","Het kan nog, maar zonder studiekeuzecheck"],["mei","Het kan nog, want de deadline is 1 mei"],["nee","Ze kan zich niet meer aanmelden"]],correct:"nee",nudge:"Wat gebeurt er na de deadline van een opleiding met numerus fixus?",hint:"Na 15 januari gaat de deur dicht.",explain:"Na 15 januari kun je je niet meer aanmelden voor een opleiding met numerus fixus. Ook niet zonder studiekeuzecheck.",sources:["rijkAanmeld","skAanmeld"]}',
  '{id:"mila",short:"Waar Mila zich aanmeldt",kind:"pick",docs:["lijst"],situ:"Je vriendin Mila wil Sport en bewegen doen.",prompt:"Waar meldt Mila zich aan?",options:[["studielink","In Studielink"],["school","Bij de school van de opleiding, op de website van die school"],["vmbo","Bij de decaan van haar vmbo-school"]],correct:"school",nudge:"Studielink is voor hbo en universiteit.",hint:"De mbo-school regelt het zelf.",explain:"Voor het mbo meld je je aan bij de school van de opleiding, op de website van die school. Je decaan helpt je, maar aanmelden doe je zelf.",sources:["rijkMbo"]}'),
 ('clue:"het nummer van de maand waarin je je uiterlijk aanmeldt voor Communicatie."', 'clue:"het nummer van de maand waarin je je uiterlijk aanmeldt bij het mbo."'),
 ('remember:"Naar hbo of universiteit? Met numerus fixus meld je je uiterlijk 15 januari aan. Zonder numerus fixus of andere selectie is dat uiterlijk 1 mei. Naar het mbo? Meld je uiterlijk 1 april aan bij de school."',
  'remember:"Naar het mbo? Meld je uiterlijk 1 april aan bij de school van de opleiding. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is."'),
 ('{id:"numerus-fixus",room:"aanmeld",qs:["fixus","mila"],sources:["rijkAanmeld","skAanmeld"],text:"Hbo of wo met numerus fixus: aanmelden uiterlijk 15 januari. Daarna kan het niet meer."},{id:"zonder-selectie",room:"aanmeld",qs:["open"],sources:["rijkAanmeld","skDeadline"],text:"Hbo of wo zonder numerus fixus of andere selectie: aanmelden uiterlijk 1 mei."},{id:"mbo",room:"aanmeld",qs:["open"],sources:["rijkMbo","skDeadline"],text:"Mbo: aanmelden uiterlijk 1 april, bij de school van de opleiding."}',
  '{id:"numerus-fixus",room:"aanmeld",qs:[],sources:["rijkAanmeld","skAanmeld"],text:"Later naar hbo of universiteit? Met numerus fixus meld je je in Studielink uiterlijk 15 januari aan. Daarna kan het niet meer."},{id:"zonder-selectie",room:"aanmeld",qs:[],sources:["rijkAanmeld","skDeadline"],text:"Hbo of wo zonder numerus fixus of andere selectie: aanmelden uiterlijk 1 mei."},{id:"mbo",room:"aanmeld",qs:["fixus","open","mila"],sources:["rijkMbo","skDeadline"],text:"Mbo: aanmelden uiterlijk 1 april, bij de school van de opleiding. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is."}'),
 ('{id:"h-aanmeld",room:"aanmeld",title:"Twee opleidingen",doc:{kind:"lijst",today:"Vandaag: dinsdag 12 januari 2027",rows:[["Opleiding A, hbo","numerus fixus"],["Opleiding B, wo","geen numerus fixus, geen selectie"]]},prompt:"Tot wanneer kun je je aanmelden voor A en voor B? Wat gebeurt er als je de datum van A mist?",answer:"A: uiterlijk 15 januari, over 3 dagen. Daarna kan het niet meer. B: uiterlijk 1 mei.",rule:"Numerus fixus: 15 januari. Zonder numerus fixus of selectie: 1 mei. Zet de datum meteen in je telefoon.",sources:["rijkAanmeld","skAanmeld","skDeadline"]}',
  '{id:"h-aanmeld",room:"aanmeld",title:"Twee opleidingen",doc:{kind:"lijst",today:"Vandaag: dinsdag 12 januari 2027",rows:[["Opleiding A","mbo niveau 3"],["Opleiding B","mbo niveau 4"]]},prompt:"Tot wanneer meld je je aan voor A en voor B? En waar doe je dat?",answer:"Voor allebei uiterlijk 1 april, bij de school van de opleiding. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is.",rule:"Mbo: aanmelden uiterlijk 1 april, bij de school zelf. Zet de datum meteen in je telefoon.",sources:["rijkMbo","skDeadline"]}'),
 ('fixus:"Aanmelden met numerus fixus"', 'fixus:"Op tijd aanmelden bij het mbo"'),
 # where and tell lines in the documents
 ('fixus:[{doc:"lijst",at:"Geneeskunde"}],open:[{doc:"lijst",at:"Communicatie"}],mila:[{doc:"lijst",at:"Geneeskunde"}]',
  'fixus:[{doc:"lijst",at:"Verzorgende IG"}],open:[{doc:"lijst",at:"Verzorgende IG"}],mila:[{doc:"lijst",at:"Sport en bewegen"}]'),
 ('aanmeld:[{doc:"lijst",at:"Communicatie",mark:["geen numerus fixus, geen selectie"]}]', 'aanmeld:[{doc:"lijst",at:"Verzorgende IG",mark:["mbo niveau 3"]}]'),
 # teacher lines for room 4
 ('{text:"Hbo of wo met numerus fixus: aanmelden in Studielink uiterlijk 15 januari. Daarna kan het niet meer.",from:"by 15 January for numerus fixus programmes, no registration after that",sources:["rijkAanmeld","skAanmeld"]},{text:"Hbo of wo zonder numerus fixus of andere selectie: uiterlijk 1 mei, met recht op een studiekeuzecheck. Bij andere selectie kan de datum anders zijn.",from:"register by 1 May for hbo and wo programmes without a numerus fixus or other selection (gives the right to a studiekeuzecheck)",sources:["rijkAanmeld","skDeadline"]},',
  '{text:"Later naar hbo of universiteit? Dan meld je je aan in Studielink: met numerus fixus uiterlijk 15 januari, anders uiterlijk 1 mei. In deze vmbo-versie oefenen leerlingen alleen het mbo.",from:"by 15 January for numerus fixus programmes; by 1 May for programmes without a numerus fixus or other selection",sources:["rijkAanmeld","skDeadline"]},'),
 # if-then plan
 ('{id:"fixus",text:"te horen krijg dat mijn opleiding een numerus fixus heeft",basis:["numerus fixus (beperkt aantal plaatsen)"]}',
  '{id:"fixus",text:"zie dat het al bijna april is",basis:["Voor het mbo meld je je uiterlijk 1 april aan"]}'),
 ('post:"aan: hbo of wo in Studielink, mbo bij de school",q:["fixus","open"],basis:["Aanmelden doe je in Studielink","Meld je uiterlijk 1 april aan bij de school"]}',
  'post:"aan bij de mbo-school, op de website van de school",q:["fixus","mila"],basis:["Voor het mbo meld je je aan bij de school van de opleiding","Meld je uiterlijk 1 april aan bij de school"]}'),
 ('dateHint:"Kies een dag ruim voor je laatste aanmelddatum: 15 januari, 1 april of 1 mei."', 'dateHint:"Kies een dag ruim voor 1 april, je laatste aanmelddatum voor het mbo."'),
]
# 4 Dec review (overzichtschat): these replace every occurrence (old text, expected count, new text).
R_ALL = [
 ('["s6","Wil je naar een andere verzekeraar? Dat kan tot een maand na je verjaardag."]', 2, '["s6","Wil je naar een andere verzekeraar? Vraag ons tot wanneer dat kan."]'),
 ('vaak eind mei', 6, 'meestal in mei of juni'),
 ('`Voor het mbo meld je je uiterlijk 1 april aan, bij de school zelf. Voor hbo en wo met numerus fixus is het 15 januari. Zonder selectie is het 1 mei.`', 1,
  '`Voor het mbo meld je je uiterlijk 1 april aan, bij de school zelf. Voor hbo en universiteit gelden andere data.`'),
 ('; bedragen kunnen vanaf ${dayAfter(X.VALID_UNTIL).slice(0,4)} veranderen.`;', 1,
  '; bedragen kunnen vanaf ${dayAfter(X.VALID_UNTIL).slice(0,4)} veranderen. Vragen of een fout gevonden? olivierrunge@gmail.com`;'),
 ('wat heb je al geregeld, en wat nog niet?";const HOME_ONE', 1,
  'wat heb je al geregeld, en wat nog niet? Geldzorgen? Praat met je mentor. Gratis hulp: Geldfit (geldfit.nl, 0800-8115) en je gemeente.";const HOME_ONE'),
]
bad = 0
for old, new in R:
    n = s.count(old)
    if n != 1: print('NO MATCH' if n == 0 else f'{n} MATCHES', old[:90]); bad += 1; continue
    s = s.replace(old, new)
for old, n_exp, new in R_ALL:
    n = s.count(old)
    if n != n_exp: print(f'{n} MATCHES (want {n_exp})', old[:90]); bad += 1; continue
    s = s.replace(old, new)
# audit blok 3 (doelgroepen #5 and #15): vmbo and A2 show only the lesson; Zelf oefenen, Bibliotheek and Paspoort (havo texts) are hidden
R3 = [
 ('${btn("Zelf oefenen","view:practice","ghost small")}${btn("Bibliotheek","view:library","ghost small")}${btn("Paspoort","view:passport","ghost small")}${btn("Opslaan","view:save","ghost small")}', '${btn("Opslaan","view:save","ghost small")}'),
 ('${btn("Bibliotheek","view:library","ghost small")}${open?btn("De les opnieuw beginnen"', '${open?btn("De les opnieuw beginnen"'),
 ('["vmbo","Bij de decaan van haar vmbo-school"]', '["vmbo","Alleen de decaan regelt dit"]'),
 ('${btn("Zelf oefenen","view:practice","ghost")}', ''),
]
i = s.find('<button type="button" class="gate self" data-action="view:practice">'); j = s.find('</button>', i) + len('</button>')
if i > 0: s = s[:i] + s[j:]
else: print('NO MATCH gate self'); bad += 1
for old, new in R3:
    n = s.count(old)
    if n != 1: print('NO MATCH' if n == 0 else f'{n} MATCHES', old[:90]); bad += 1; continue
    s = s.replace(old, new)
if bad: sys.exit(1)
# Since 20 Dec 2026 (concept-afwijking 9) je-eerste-maand-vmbo/ is version 1.2 on the zaken engine (tools/lesfabriek/src/lesdata/je-eerste-maand-vmbo.json).
# This older version (E18-D40, here called 1.1) stays on its reserve address, like route-18-v11/ and verzekerd-v11/: the same page with a robots noindex
# line and "reserve versie 1.1" in its title. Product, version in the events, rooms, checks and lock code 1724 are unchanged.
# make_a2_eerste_maand.py reads this file and takes the two reserve lines out again.
RES_NOINDEX = '<meta name="robots" content="noindex">\n'
RES_TITLE = ('<title>Je eerste maand als 18-jarige (vmbo) · Escape 18</title>', '<title>Je eerste maand als 18-jarige (vmbo) · reserve versie 1.1 · Escape 18</title>')
assert s.count(RES_TITLE[0]) == 1 and s.index('<meta name="viewport"') < s.index('</head>') and '<meta name="robots"' not in s
s = s.replace(RES_TITLE[0], RES_TITLE[1])
i = s.index('<meta name="viewport"')
s = s[:i] + RES_NOINDEX + s[i:]
os.makedirs(f'{repo}/je-eerste-maand-vmbo-v11', exist_ok=True)
open(f'{repo}/je-eerste-maand-vmbo-v11/index.html', 'w', encoding='utf-8').write(s)
print('written je-eerste-maand-vmbo-v11/index.html', len(s))
