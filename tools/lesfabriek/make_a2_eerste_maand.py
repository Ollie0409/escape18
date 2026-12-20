#!/usr/bin/env python3
"""Lesson factory 4 Dec 2026 (overzichtschat 14:59 local): je-eerste-maand-a2/index.html, "Je eerste maand" in simple Dutch (A2) for
newcomers (ISK), made from je-eerste-maand-vmbo-v11/index.html (run make_vmbo_eerste_maand.py first). Same engine, rooms, lock 1724 and
check forms, own product id. Changes: A2 wording of the pupil texts (one idea per sentence, hard words explained in the "plain" lines),
room 4 with ISK and mbo level 2 programmes, and an optional English help line: a button "English" in the Leeshulp bar shows one short
English line under each text it knows (dictionary EN below; dynamic texts by pattern). Off by default, so the page works as before.
UNLISTED: noindex, not in lessons.json, sitemap or catalogue until review. Usage: <script> <repo>"""
import sys, os, json, re
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Since 20 Dec 2026 the older vmbo page lives on its reserve address (concept-afwijking 9); take its two reserve lines out, so this page is unchanged.
s = open(f'{repo}/je-eerste-maand-vmbo-v11/index.html', encoding='utf-8').read()
s = s.replace('<meta name="robots" content="noindex">\n', '', 1).replace(' · reserve versie 1.1 · Escape 18</title>', ' · Escape 18</title>', 1)

ISK_NOTE = ('Let op bij de ISK: niet elke leerling heeft een Nederlandse zorgverzekering. Asielzoekers in een COA-locatie vallen onder de '
            'Regeling Medische zorg Asielzoekers (RMA); zij hebben geen eigen zorgverzekering en krijgen dus geen zorgtoeslag. Statushouders moeten '
            'zich wel verzekeren. DigiD kan alleen met een inschrijving in de BRP. Asielzoekers mogen alleen werken als de werkgever een '
            'tewerkstellingsvergunning heeft. Voor het mbo beslist de school of de vooropleiding genoeg is: vraag dat na bij de mbo-school.')
R = [  # (old, new, min count); every old must occur at least min times; all occurrences are replaced
 ('<title>Je eerste maand als 18-jarige (vmbo) · Escape 18</title>', '<title>Je eerste maand als 18-jarige (A2) · Escape 18</title>', 1),
 ('content="Proefversie voor vmbo 3 en 4: de brief van je zorgverzekeraar, je loonstrook, een nepbericht over je abonnement en op tijd aanmelden bij het mbo. Gratis escape-les in tweetallen.">',
  'content="Proefversie in eenvoudig Nederlands (A2) voor de ISK: de brief van je zorgverzekeraar, je loonstrook, een nepbericht en aanmelden bij het mbo. Met een Engelse hulpregel.">', 1),
 ("const PRODUCT = 'escape18-je-eerste-maand-vmbo';", "const PRODUCT = 'escape18-je-eerste-maand-a2';", 1),
 ('Een gratis les van 45 minuten, of een korte les van 30, voor vmbo 3 en 4. Dit is een proefversie met kortere en eenvoudigere teksten.',
  'Een gratis les van 45 minuten voor de ISK, in eenvoudig Nederlands (A2). Hulp in het Engels? Tik op English.', 1),
 ('In deze vmbo-versie oefenen leerlingen alleen het mbo.', 'In deze A2-versie oefenen leerlingen alleen het mbo.', 1),
 # room 1
 ('intro:"Stel je voor: je bent op 14 december 18 geworden. De dag erna krijg je een brief van Wadlicht. Dat is je zorgverzekeraar."',
  'intro:"Je bent op 14 december 18 jaar geworden. De dag erna krijg je een brief. De brief is van Wadlicht. Wadlicht is je zorgverzekeraar."', 1),
 ('plain:"Premie: wat de verzekering per maand kost. Uiterlijk: op zijn laatst."',
  'plain:"Premie: het geld dat je elke maand betaalt voor de verzekering. Uiterlijk: op zijn laatst. Doorgeven: laten weten."', 1),
 ('prompt:"Kies de zin die jou vraagt iets te doen."', 'prompt:"Welke zin zegt wat jij moet doen? Tik op die zin."', 1),
 ('none:"Dit haal je uit de brief zelf. Er is geen regel voor nodig."', 'none:"Het antwoord staat in de brief zelf."', 1),
 ('prompt:"Uiterlijk wanneer geef je door hoe je wilt betalen?"', 'prompt:"Je moet doorgeven hoe je betaalt. Wat is de laatste dag?"', 1),
 ('nudge:"De datum hoort bij de zin die iets van je vraagt."', 'nudge:"Zoek de zin met een opdracht. Daar staat de datum."', 1),
 ('explain:"Uiterlijk 28 december geef je door hoe je betaalt. Je mag ook een andere verzekeraar kiezen. Vraag tot wanneer dat kan."',
  'explain:"De laatste dag is 28 december. Dat staat in zin 5. Je mag ook een andere verzekeraar kiezen. Vraag tot wanneer dat kan."', 1),
 ('Je hebt nog geen DigiD.",prompt:"Wat regel je eerst?"', 'Je hebt nog geen DigiD.",prompt:"Wat doe je eerst?"', 1),
 ('["kompas","Zorgtoeslag aanvragen in Mijn Wadlicht"]', '["kompas","Zorgtoeslag aanvragen bij Wadlicht"]', 1),
 ('hint:"Zonder inlog kom je bij de overheid nergens binnen."', 'hint:"Bij de overheid moet je inloggen. Waarmee doe je dat?"', 1),
 # room 2
 ('Je loonstrook van december is er. Je werkte precies volgens je rooster.`', 'Je loonstrook van december is er. Je werkte alle uren van je rooster.`', 1),
 ('Welke dienst ontbreekt?`', 'Welke dienst staat er niet op?`', 1),
 ('prompt:"Hoeveel brutoloon had er moeten staan?"', 'prompt:"Wat is het goede brutoloon?"', 1),
 ('prompt:"Hoeveel vakantiegeld had je deze maand moeten opbouwen?"', 'prompt:"Hoeveel vakantiegeld bouw je deze maand op? Reken met het goede brutoloon."', 1),
 ('prompt:"Hoeveel nettoloon had je moeten krijgen?"', 'prompt:"Wat is het goede nettoloon?"', 1),
 ('Staat er "opgebouwd"? Dan krijg je het later, meestal in mei of juni.`', 'Staat er "opgebouwd"? Dan krijg je het later. Meestal is dat in mei of juni.`', 1),
 # room 3
 ('prompt:"Welke signalen van oplichting zie je in dit bericht?"', 'prompt:"Welke signalen van oplichting zie je? Oplichting: iemand pakt met een trucje jouw geld."', 1),
 ('plain:"Abonnement: je betaalt elke maand voor je telefoon."',
  'plain:"Abonnement: je betaalt elke maand voor je telefoon. Oplichting: iemand pakt met een trucje jouw geld. Signaal: iets wat laat zien dat het niet klopt."', 1),
 ('explain:"Haast, een dreiging en een betaallink zijn signalen. Een bekende naam bewijst niets. Oplichters doen alsof ze een bedrijf zijn dat je kent."',
  'explain:"Je moet snel betalen. Ze dreigen. Je moet betalen via een link. Dat zijn signalen. Een bekende naam zegt niets. Oplichters doen alsof ze een bedrijf zijn dat je kent."', 1),
 ('prompt:"Wat doe je als je twijfelt?"', 'prompt:"Je weet niet of het bericht echt is. Wat doe je?"', 1),
 ('explain:"Tik niet op de link en antwoord niet. Gebruik niets uit het bericht. Check het via een weg die je zelf opzoekt, zoals de officiële site."',
  'explain:"Tik niet op de link. Antwoord niet. Gebruik niets uit het bericht. Zoek zelf de echte website van het bedrijf en kijk daar."', 1),
 # room 4
 ('intro:"Je zit in vmbo 4. In september 2027 wil je naar het mbo. Je kijkt naar je lijstje."',
  'intro:"Je zit op de ISK. In september 2027 wil je naar het mbo. Je hebt een lijstje met twee opleidingen."', 1),
 ('rows:[["Verzorgende IG","Zeestad College","mbo niveau 3"],["Sport en bewegen","Zeestad College","mbo niveau 4"]]',
  'rows:[["Helpende zorg en welzijn","Zeestad College","mbo niveau 2"],["Logistiek medewerker","Zeestad College","mbo niveau 2"]]', 1),
 ('plain:"Uiterlijk: op zijn laatst. Recht op toelating: de school moet je toelaten als je aan de eisen voldoet en er plek is."',
  'plain:"Uiterlijk: op zijn laatst. Recht op toelating: de school moet je toelaten. Dat geldt als je aan de eisen voldoet en als er plek is."', 1),
 ('prompt:"Uiterlijk wanneer meld je je aan voor Verzorgende IG?"', 'prompt:"Wat is de laatste dag om je aan te melden voor Helpende zorg en welzijn?"', 1),
 ('situ:"Je vriendin Mila wil Sport en bewegen doen."', 'situ:"Je vriendin Mila wil de opleiding Logistiek medewerker doen."', 1),
 ('["vmbo","Alleen de decaan regelt dit"]', '["vmbo","Alleen je mentor regelt dit, jij hoeft niets te doen."]', 1),  # audit blok 3 (doelgroepen #10)
 ('Je decaan helpt je, maar aanmelden doe je zelf.', 'Je mentor helpt je, maar aanmelden doe je zelf.', 1),
 # answer pointers on the teacher screen to the new list rows (platform chat fix 163a825, PR #47: F8 "no list row Verzorgende IG")
 ('fixus:[{doc:"lijst",at:"Verzorgende IG"}],open:[{doc:"lijst",at:"Verzorgende IG"}],mila:[{doc:"lijst",at:"Sport en bewegen"}]',
  'fixus:[{doc:"lijst",at:"Helpende zorg en welzijn"}],open:[{doc:"lijst",at:"Helpende zorg en welzijn"}],mila:[{doc:"lijst",at:"Logistiek medewerker"}]', 1),
 ('aanmeld:[{doc:"lijst",at:"Verzorgende IG",mark:["mbo niveau 3"]}]', 'aanmeld:[{doc:"lijst",at:"Helpende zorg en welzijn",mark:["mbo niveau 2"]}]', 1),
 ('nudge:"Voor het mbo is er één datum voor alle opleidingen. Die valt in het voorjaar."', 'nudge:"Voor het mbo is er één datum voor alle opleidingen. Die dag is in het voorjaar."', 1),
 ('explain:"Je betaalt vanaf 1 januari 2027. Dat is de maand na je verjaardag. Vanaf dan kun je ook zorgtoeslag krijgen, als je aan de regels voldoet."',
  'explain:"Je betaalt vanaf 1 januari 2027. Dat is de maand na je verjaardag. Vanaf dan kun je ook zorgtoeslag krijgen, als je aan de regels voldoet. Weet je niet of dit voor jou geldt? Vraag het je mentor."', 1),
 ('const disclaimer=()=>`Educatief materiaal,', 'const disclaimer=()=>`' + ISK_NOTE + ' Educatief materiaal,', 1),
 # start and end check (forms A and B)
 ('situ:`Je werkt bij ${L.employer} voor ${fmt(L.wage)} per uur. Je werkte precies volgens je rooster.`',
  'situ:`Je werkt bij ${L.employer}. Je verdient ${fmt(L.wage)} per uur. Je werkte alle uren van je rooster.`', 1),
 ('prompt:"Hoeveel brutoloon had er op je loonstrook moeten staan?"', 'prompt:"Wat is het goede brutoloon?"', 1),
 ('prompt:`Vanaf welke datum moet er premie betaald worden voor ${B.friend}?`', 'prompt:`Vanaf welke datum moet ${B.friend} premie betalen?`', 1),
 ('["s2","Je blijft bij ons verzekerd, tenzij je zelf een andere verzekeraar kiest."]', '["s2","Je blijft bij ons verzekerd. Je mag ook zelf een andere verzekeraar kiezen."]', 1),
 ('prompt:`Je twijfelt of dit bericht echt van ${S.firm} komt. Wat doe je?`', 'prompt:`Je weet niet of dit bericht echt van ${S.firm} komt. Wat doe je?`', 1),
 ('explain:"Tik niet op de link en antwoord niet. Check het via een weg die je zelf opzoekt, zoals de officiële site. Gebruik niets uit het bericht zelf."',
  'explain:"Tik niet op de link. Antwoord niet. Zoek zelf de echte website van het bedrijf en kijk daar. Gebruik niets uit het bericht."', 1),
]
for old, new, n in R:
    c = s.count(old)
    assert c >= n, ('NO MATCH', old[:90])
    s = s.replace(old, new)

# ---- audit blok 3 (doelgroepen report, 4 Dec 2026): (old, new, min count, english or None). Applied after R; EN keys follow below.
KAMER4_OLD = 'Voor het mbo meld je je aan bij de school van de opleiding, op de website van die school. Je mentor helpt je, maar aanmelden doe je zelf.'
KAMER4_NEW = ('Voor het mbo meld je je uiterlijk 1 april aan op de website van de mbo-school. Je logt in met DigiD. Je doet ook mee aan het '
              'intakegesprek. Dan heb je recht op toelating, als je aan de eisen voldoet en er plek is. Je mentor helpt je.')
R2 = [
 # #1 not provably A2: call it "eenvoudig Nederlands"
 ('als 18-jarige (A2)', 'als 18-jarige (eenvoudig Nederlands)', 1, None),
 ('Proefversie in eenvoudig Nederlands (A2) voor de ISK', 'Proefversie in eenvoudig Nederlands voor de ISK', 1, None),
 ('Een gratis les van 45 minuten voor de ISK, in eenvoudig Nederlands (A2). Hulp in het Engels? Tik op English.',
  'Een gratis les voor de ISK, in eenvoudig Nederlands. Hulp in het Engels? Tik op English.', 1, 'A free lesson for the ISK, in simple Dutch. Help in English? Tap English.'),
 ('In deze A2-versie oefenen', 'In deze versie in eenvoudig Nederlands oefenen', 1, None),
 # #2 key words: room 1 DigiD and BSN, payslip words
 ('plain:"Premie: het geld dat je elke maand betaalt voor de verzekering. Uiterlijk: op zijn laatst. Doorgeven: laten weten."',
  'plain:"Premie: het geld dat je elke maand betaalt voor de verzekering. Uiterlijk: op zijn laatst. Doorgeven: laten weten. DigiD: je persoonlijke inlog voor websites van de overheid. BSN: je persoonlijke nummer in Nederland."', 1,
  'Premium: the money you pay every month for the insurance. At the latest: no later than. Report: let them know. DigiD: your personal login for government websites. BSN: your personal number in the Netherlands.'),
 ('plain:"Loonheffing: belasting en premies. Je werkgever haalt die van je loon af."',
  'plain:"Brutoloon: je loon voordat er belasting af gaat. Loonheffing: belasting en premies. Je werkgever haalt die van je loon af. Nettoloon: het geld dat op je rekening komt. Vakantiegeld: extra geld voor je vakantie. Je krijgt het later."', 1,
  'Gross wage: your wage before tax comes off. Wage tax: tax and contributions. Your employer takes them off your wage. Net wage: the money that comes into your account. Holiday pay: extra money for your holiday. You get it later.'),
 # #6 not every pupil has Dutch parents paying
 ('remember:"Vanaf de maand na je 18e verjaardag betaal je premie. Je ouders mogen die ook betalen. Vraag op tijd een DigiD aan."',
  'remember:"Vanaf de maand na je 18e verjaardag betaal je zelf premie voor je zorgverzekering. Soms betaalt iemand anders, bijvoorbeeld je ouders. Weet je niet wat voor jou geldt? Vraag het je mentor. Vraag op tijd een DigiD aan."', 1,
  'From the month after your 18th birthday you pay the premium for your health insurance yourself. Sometimes someone else pays, for example your parents. Not sure what applies to you? Ask your mentor. Apply for a DigiD in time.'),
 # #9 no time pressure: korte les by default on the teacher screen, no hint cost, no clock (CSS below)
 ('let tLes=ESCR&&ESCR.isShort(lesVariant)?"short":"full"', 'let tLes=ESCR?"short":"full"', 1, None),
 ('const ID="ESC-MAAND",HINT_MS=3e4', 'const ID="ESC-MAAND",HINT_MS=0', 1, None),
 ('${opt("short","Korte les",', '${opt("short","Korte les (aanbevolen bij de ISK)",', 1, None),
 # #6 ISK warning at the top of the lesson choice on the teacher screen
 ('<h2 id="t-choose-h">Welke les?</h2>',
  '<h2 id="t-choose-h">Welke les?</h2><p class="t-isk" role="note"><b>ISK:</b> Heb je asielzoekers in de klas? Kies de Korte les en laat kamer 1 weg: kies kamer 2 en 3, of kamer 3 en 4. '
  'Geef bij de ISK 15 minuten extra, of laat tweetallen na 2 kamers stoppen. Meer uitleg staat onderaan dit scherm.</p>', 1, None),
 # #10 room 4: website, DigiD, intake
 (KAMER4_OLD, KAMER4_NEW, 1, 'For mbo you apply on the website of the mbo school by 1 April at the latest. You log in with DigiD. You also take part in the intake interview. Then you have a right to admission, if you meet the requirements and there is a place. Your mentor helps you.'),
 # #18 start screen words
 ('Sluit dit tabblad niet, anders begin je opnieuw.', 'Sluit dit scherm niet. Dan moet je opnieuw beginnen.', 1, 'Do not close this screen. Then you have to start again.'),
 ('Klascode van het bord (mag leeg blijven)', 'Code van het bord (niet verplicht)', 1, 'Code from the board (not required)'),
 ('Fout? Je krijgt één herkansing.', 'Fout? Je mag het nog één keer proberen.', 1, 'Wrong? You may try one more time.'),
 ('Escape 18 bewaart alleen welke antwoorden de klas kiest, nooit namen. Zo wordt de les beter.',
  'Escape 18 bewaart alleen jullie antwoorden, geen namen. Zo maken we de les beter.', 1, 'Escape 18 only keeps your answers, no names. That way we make the lesson better.'),
]
for old, new, n, _ in R2:
    c = s.count(old)
    assert c >= n, ('NO MATCH R2', old[:90])
    s = s.replace(old, new)

# #2 word list with pictograms on the start screen, before room 1 (closed by default; the English help covers the definitions)
GLOSS = [('🔑', 'DigiD', 'je persoonlijke inlog voor websites van de overheid.', 'your personal login for government websites.'),
         ('🔢', 'BSN', 'je persoonlijke nummer in Nederland (burgerservicenummer).', 'your personal number in the Netherlands (citizen service number).'),
         ('🏥', 'Zorgverzekering', 'een verzekering voor de dokter en het ziekenhuis.', 'insurance for the doctor and the hospital.'),
         ('📅', 'Premie', 'het geld dat je elke maand betaalt voor een verzekering.', 'the money you pay every month for an insurance.'),
         ('💶', 'Zorgtoeslag', 'geld van de overheid voor je zorgverzekering. Je krijgt het alleen als je niet veel verdient.', 'money from the government for your health insurance. You only get it if you do not earn much.'),
         ('🧾', 'Loonstrook', 'een overzicht van je loon. Je krijgt het van je werkgever.', 'an overview of your wage. You get it from your employer.'),
         ('🗓️', 'Rooster', 'een lijst met de dagen en uren dat je werkt.', 'a list of the days and hours you work.'),
         ('➕', 'Brutoloon', 'je loon voordat er belasting af gaat.', 'your wage before tax comes off.'),
         ('➖', 'Loonheffing', 'belasting en premies. Je werkgever haalt die van je loon af.', 'tax and contributions. Your employer takes them off your wage.'),
         ('🏦', 'Nettoloon', 'het geld dat op je rekening komt.', 'the money that comes into your account.'),
         ('🏖️', 'Vakantiegeld', 'extra geld voor je vakantie. Je krijgt het later.', 'extra money for your holiday. You get it later.'),
         ('🏛️', 'Belastingdienst', 'de overheid voor belasting en toeslagen.', 'the government office for tax and allowances.'),
         ('🧑‍🏫', 'Mentor', 'de docent die jou helpt op school.', 'the teacher who helps you at school.')]
WORDS = ('<details class="e18-words"><summary>Woordenlijst: lees dit eerst</summary><dl>'
         + ''.join(f'<div><dt><span aria-hidden="true">{i}</span> {w}</dt><dd>{d}</dd></div>' for i, w, d, _ in GLOSS) + '</dl></details>')
ANCHOR = '<p class="front-lead">Je wordt 18. Ineens regel je alles zelf.</p></div>'
assert s.count(ANCHOR) == 1, 'front-lead anchor'
if 'class="e18-words"' not in s:
    s = s.replace(ANCHOR, ANCHOR + '\n      ' + WORDS)
A2CSS = ('<style id="e18-a2-css">.esc-clock{display:none!important}'
         '.e18-words{margin:12px 0 4px;border:2px solid var(--line,#c9d6da);border-radius:10px;padding:8px 12px;background:var(--card,#fff)}'
         '.e18-words summary{font-weight:700;cursor:pointer}.e18-words dl{margin:8px 0 0;display:grid;gap:6px}'
         '.e18-words dt{font-weight:700;display:inline}.e18-words dd{display:inline;margin:0 0 0 .3em}'
         '.t-isk{border-left:4px solid var(--sun,#f2b134);padding:6px 10px;margin:6px 0 10px;background:var(--card,#fff)}'
         '@media print{.e18-words{display:none}}</style>\n')
if 'id="e18-a2-css"' not in s:
    i = s.index('</head>')
    s = s[:i] + A2CSS + s[i:]

s = s.replace('<link rel="canonical" href="https://ollie0409.github.io/escape18/les/je-eerste-maand-vmbo.html">\n', '')  # audit 4 Dec block 2: no les page, so no canonical
# noindex until review
if '<meta name="robots"' not in s:
    i = s.index('<meta name="viewport"')
    s = s[:i] + '<meta name="robots" content="noindex">\n' + s[i:]

# English help line. EN: [dutch text, english]; a key starting with ^ is a pattern on the whole normalised text, {n} = group n.
EN = [
 # start screen and frame
 ["Je wordt 18. Ineens regel je alles zelf.", "You turn 18. Suddenly you arrange everything yourself."],
 ["Start de les", "Start the lesson"],
 ["Verder met de les", "Continue the lesson"],
 ["Je eerste maand als 18-jarige. Vier kamers, één code.", "Your first month at 18. Four rooms, one code."],
 ["^met z'n tweeën, (\\d+) minuten$", "in pairs, {1} minutes"],
 ["Alles is verzonnen, behalve de regels: die hebben een bron.", "Everything is made up, except the rules: they have a source."],
 ["Een gratis les van 45 minuten voor de ISK, in eenvoudig Nederlands (A2). Hulp in het Engels? Tik op English.",
  "A free 45-minute lesson for the ISK, in simple Dutch (A2). Help in English? Tap English."],
 # room 1
 ["De brief en je DigiD", "The letter and your DigiD"],
 ["Je bent op 14 december 18 jaar geworden. De dag erna krijg je een brief. De brief is van Wadlicht. Wadlicht is je zorgverzekeraar.",
  "You turned 18 on 14 December. The next day you get a letter. The letter is from Wadlicht. Wadlicht is your health insurer."],
 ["Gefeliciteerd met je 18e verjaardag!", "Happy 18th birthday!"],
 ["Vanaf nu staat je verzekering bij Wadlicht op jouw naam.", "From now on, your insurance at Wadlicht is in your name."],
 ["Vanaf de 1e van de maand na je verjaardag betaal je de premie zelf.", "From the 1st of the month after your birthday, you pay the premium yourself."],
 ["Je premie is € 152 per maand.", "Your premium is € 152 per month."],
 ["Geef uiterlijk 28 december 2026 in Mijn Wadlicht door hoe je wilt betalen.", "By 28 December 2026 at the latest, tell us in Mijn Wadlicht how you want to pay."],
 ["Wil je naar een andere verzekeraar? Vraag ons tot wanneer dat kan.", "Do you want a different insurer? Ask us until when that is possible."],
 ["Met vriendelijke groet, Klantenservice Wadlicht", "Kind regards, Wadlicht Customer Service"],
 ["Premie: het geld dat je elke maand betaalt voor de verzekering. Uiterlijk: op zijn laatst. Doorgeven: laten weten.",
  "Premie: the money you pay every month for the insurance. Uiterlijk: at the latest. Doorgeven: to let someone know."],
 ["Welke zin zegt wat jij moet doen? Tik op die zin.", "Which sentence says what you must do? Tap that sentence."],
 ["Een keuze is geen opdracht. Welke zin moet je echt doen?", "A choice is not a task. Which sentence must you really do?"],
 ['Zoek het woord "uiterlijk".', 'Look for the word "uiterlijk" (at the latest).'],
 ["Alleen zin 5 vraagt iets van jou: doorgeven hoe je betaalt. Zin 6 is een keuze.", "Only sentence 5 asks you to do something: say how you will pay. Sentence 6 is a choice."],
 ["Het antwoord staat in de brief zelf.", "The answer is in the letter itself."],
 ["Je moet doorgeven hoe je betaalt. Wat is de laatste dag?", "You must say how you will pay. What is the last day?"],
 ["Zoek de zin met een opdracht. Daar staat de datum.", "Find the sentence with a task. The date is there."],
 ["Kijk in zin 5.", "Look at sentence 5."],
 ["Voor het mbo is er één datum voor alle opleidingen. Die dag is in het voorjaar.", "For mbo there is one date for all programmes. That day is in spring."],
 ["De laatste dag is 28 december. Dat staat in zin 5. Je mag ook een andere verzekeraar kiezen. Vraag tot wanneer dat kan.",
  "The last day is 28 December. That is in sentence 5. You may also choose a different insurer. Ask until when that is possible."],
 ["Je wilt zorgtoeslag. Dat is geld van de overheid voor je zorgverzekering. Je hebt nog geen DigiD.",
  "You want zorgtoeslag (healthcare allowance). That is money from the government for your health insurance. You do not have a DigiD yet."],
 ["Wat doe je eerst?", "What do you do first?"],
 ["Zorgtoeslag aanvragen bij Wadlicht", "Apply for healthcare allowance at Wadlicht"],
 ["Wachten op post van de Belastingdienst", "Wait for a letter from the Belastingdienst (tax office)"],
 ["Een DigiD aanvragen op DigiD.nl", "Apply for a DigiD on DigiD.nl"],
 ["Zorgtoeslag vraag je zelf online aan. Waarmee log je daar in?", "You apply for healthcare allowance online yourself. What do you log in with?"],
 ["Bij de overheid moet je inloggen. Waarmee doe je dat?", "For the government you have to log in. What do you use for that?"],
 ["Zorgtoeslag vraag je aan in Mijn toeslagen. Daar log je in met DigiD. De code voor DigiD komt per post. Dat duurt een paar dagen. Vraag DigiD dus eerst aan.",
  "You apply for healthcare allowance in Mijn toeslagen. You log in there with DigiD. The DigiD code comes by post. That takes a few days. So apply for DigiD first."],
 ["Vanaf welke datum betaal je zelf premie?", "From which date do you pay the premium yourself?"],
 ["Lees zin 3. Wanneer begint de maand na je verjaardag?", "Read sentence 3. When does the month after your birthday start?"],
 ["Je verjaardag is in december.", "Your birthday is in December."],
 ["Je betaalt vanaf 1 januari 2027. Dat is de maand na je verjaardag. Vanaf dan kun je ook zorgtoeslag krijgen, als je aan de regels voldoet. Weet je niet of dit voor jou geldt? Vraag het je mentor.",
  "You pay from 1 January 2027. That is the month after your birthday. From then you can also get healthcare allowance, if you meet the rules. Not sure if this applies to you? Ask your mentor."],
 ["Vanaf de maand na je 18e verjaardag betaal je premie. Je ouders mogen die ook betalen. Vraag op tijd een DigiD aan.",
  "From the month after your 18th birthday you pay a premium. Your parents may also pay it. Apply for a DigiD in time."],
 ["^(\\d{1,2} \\w+ 20\\d\\d)$", "{1}"],
 ["^(\\d{1,2} \\w+ 20\\d\\d), je verjaardag$", "{1}, your birthday"],
 ["^(\\d{1,2} \\w+ 20\\d\\d), de verjaardag$", "{1}, the birthday"],
 # room 2
 ["Je loonstrook", "Your payslip"],
 ["^Je hebt een bijbaan bij Café De Kade\\. Je verdient (€ [\\d.,]+) per uur\\. Je loonstrook van december is er\\. Je werkte alle uren van je rooster\\.$",
  "You have a side job at Café De Kade. You earn {1} per hour. Your payslip for December has arrived. You worked all the hours on your schedule."],
 ["^Op je loonstrook staan (\\d+) uur\\. Welke dienst staat er niet op\\?$", "Your payslip shows {1} hours. Which shift is missing?"],
 ["^(ma|di|wo|do|vr|za|zo) (\\d+) dec · (\\d+) uur$", "{1} {2} Dec · {3} hours"],
 ["Tel eerst alle uren in je rooster op. Hoeveel uur mist er?", "First add up all the hours on your schedule. How many hours are missing?"],
 ["^Je rooster telt op tot (\\d+) uur\\.$", "Your schedule adds up to {1} hours."],
 ["^Je werkte (\\d+) uur, niet (\\d+)\\. De dienst van wo 23 december \\(4 uur\\) staat er niet op\\. Leg je loonstrook altijd naast je rooster\\.$",
  "You worked {1} hours, not {2}. The shift on Wed 23 December (4 hours) is missing. Always put your payslip next to your schedule."],
 ["Wat is het goede brutoloon?", "What is the correct gross pay (brutoloon)?"],
 ["Brutoloon is uren × uurloon. Neem de uren uit je rooster.", "Gross pay is hours × hourly wage. Use the hours from your schedule."],
 ["^Reken (\\d+) × (€ [\\d.,]+)\\.$", "Calculate {1} × {2}."],
 ["^Brutoloon is je loon voordat er belasting af gaat\\. Je rekent: uren × uurloon\\. (.+)\\.$",
  "Gross pay is your pay before tax is taken off. You calculate: hours × hourly wage. {1}."],
 ["Hoeveel vakantiegeld bouw je deze maand op? Reken met het goede brutoloon.", "How much holiday pay do you build up this month? Use the correct gross pay."],
 ["Vakantiegeld is 8% van je brutoloon. Van welk brutoloon?", "Holiday pay is 8% of your gross pay. Of which gross pay?"],
 ["^Reken 0,08 × (€ [\\d.,]+)\\.$", "Calculate 0.08 × {1}."],
 ['^Vakantiegeld is minstens 8% van je brutoloon\\. (.+?)\\. Staat er "opgebouwd"\\? Dan krijg je het later\\. Meestal is dat in mei of juni\\.$',
  'Holiday pay is at least 8% of your gross pay. {1}. Does it say "opgebouwd" (built up)? Then you get it later. Usually that is in May or June.'],
 ["Wat is het goede nettoloon?", "What is the correct net pay (nettoloon)?"],
 ["Nettoloon is brutoloon min loonheffing. Begin bij het goede brutoloon.", "Net pay is gross pay minus wage tax. Start with the correct gross pay."],
 ["^Reken (€ [\\d.,]+) − (€ [\\d.,]+)\\.$", "Calculate {1} − {2}."],
 ["^Nettoloon is wat er op je rekening komt\\. Dat is je brutoloon min de loonheffing\\. (.+)\\.$",
  "Net pay is what arrives in your bank account. That is your gross pay minus the wage tax. {1}."],
 ["Leg je rooster naast je loonstrook. Tel alle uren op je rooster op. Vergelijk ze met de uren op je loonstrook.",
  "Put your schedule next to your payslip. Add up all the hours on your schedule. Compare them with the hours on your payslip."],
 ["^De loonheffing van (€ [\\d.,]+) is een voorbeeld, geen echte berekening\\. In deze escape blijft hij gelijk\\.$",
  "The wage tax of {1} is an example, not a real calculation. In this escape it stays the same."],
 ["Loonheffing: belasting en premies. Je werkgever haalt die van je loon af.", "Loonheffing (wage tax): tax and contributions. Your employer takes them off your pay."],
 ["Leg je loonstrook naast je rooster. Kloppen de uren niet? Dan klopt je loon ook niet.", "Put your payslip next to your schedule. Are the hours wrong? Then your pay is wrong too."],
 ["Café De Kade betaalt het verschil bij.", "Café De Kade pays the difference."],
 # room 3
 ["Een verdacht berichtje", "A suspicious message"],
 ["Het is zondag 3 januari, 21:47. Je telefoon trilt.", "It is Sunday 3 January, 21:47. Your phone buzzes."],
 ["Belvonk: je abonnement van januari is niet betaald. Betaal binnen 24 uur € 18,50 via belvonk-betaal.example, anders blokkeren we je nummer.",
  "Belvonk: your January subscription has not been paid. Pay € 18.50 within 24 hours via belvonk-betaal.example, or we will block your number."],
 ["Het nummer en de link zijn verzonnen. De link werkt niet.", "The number and the link are made up. The link does not work."],
 ["Abonnement: je betaalt elke maand voor je telefoon. Oplichting: iemand pakt met een trucje jouw geld. Signaal: iets wat laat zien dat het niet klopt.",
  "Abonnement: subscription, you pay every month for your phone. Oplichting: scam, someone takes your money with a trick. Signaal: a sign that something is wrong."],
 ["Welke signalen van oplichting zie je? Oplichting: iemand pakt met een trucje jouw geld.", "Which signs of a scam (oplichting) do you see? Oplichting: someone takes your money with a trick."],
 ["Tik alle signalen aan.", "Tap all the signs."],
 ["Je moet binnen 24 uur betalen, anders wordt je nummer geblokkeerd", "You must pay within 24 hours, or your number will be blocked"],
 ["Het bericht noemt je eigen telefoonaanbieder", "The message names your own phone provider"],
 ["Je moet betalen via een link", "You must pay via a link"],
 ["Het bericht komt 's avonds binnen", "The message arrives in the evening"],
 ["Kijk naar de tijdsdruk en naar hoe je moet betalen.", "Look at the time pressure and at how you must pay."],
 ["Een naam die je kent, bewijst niet dat een bericht echt is.", "A name you know does not prove that a message is real."],
 ["Je moet snel betalen. Ze dreigen. Je moet betalen via een link. Dat zijn signalen. Een bekende naam zegt niets. Oplichters doen alsof ze een bedrijf zijn dat je kent.",
  "You must pay fast. They threaten you. You must pay via a link. Those are signs. A known name says nothing. Scammers pretend to be a company you know."],
 ["Je weet niet of het bericht echt is. Wat doe je?", "You do not know if the message is real. What do you do?"],
 ["Op de link tikken, maar niets invullen", "Tap the link, but fill in nothing"],
 ["Belvonk bellen via het nummer in het sms'je", "Call Belvonk on the number in the text message"],
 ["Zelf de site van Belvonk opzoeken", "Look up the Belvonk website yourself"],
 ["Gebruik niets uit het bericht zelf.", "Use nothing from the message itself."],
 ["Zoek zelf de weg naar Belvonk.", "Find your own way to Belvonk."],
 ["Tik niet op de link. Antwoord niet. Gebruik niets uit het bericht. Zoek zelf de echte website van het bedrijf en kijk daar.",
  "Do not tap the link. Do not reply. Use nothing from the message. Look up the real website of the company yourself and check there."],
 ["De echte site van Belvonk zegt: je hoeft niets te betalen.", "The real Belvonk website says: you do not have to pay anything."],
 ["Wat doe je met het bericht?", "What do you do with the message?"],
 ["Terug-sms'en met STOP, dan houdt het op", "Text back STOP, then it stops"],
 ["Laten staan, er is niets gebeurd", "Leave it, nothing happened"],
 ["Melden bij de Fraudehelpdesk en verwijderen", "Report it to the Fraudehelpdesk and delete it"],
 ["Contact met het nummer uit het bericht is nooit een goed idee.", "Contact with the number from the message is never a good idea."],
 ["Er is een helpdesk speciaal voor fraude.", "There is a helpdesk just for fraud."],
 ["Meld een nepbericht bij de Fraudehelpdesk en verwijder het. Antwoord niet en bel het nummer niet terug.",
  "Report a fake message to the Fraudehelpdesk and delete it. Do not reply and do not call the number back."],
 ["Haast of een betaallink? Niet klikken: check het zelf en meld het.", "Hurry or a payment link? Do not click: check it yourself and report it."],
 # room 4
 ["Aanmelden", "Applying"],
 ["Je zit op de ISK. In september 2027 wil je naar het mbo. Je hebt een lijstje met twee opleidingen.",
  "You are at the ISK (international transition class). In September 2027 you want to go to mbo. You have a list with two programmes."],
 ["Je aanmeldlijstje", "Your application list"],
 ["Vandaag: maandag 4 januari 2027", "Today: Monday 4 January 2027"],
 ["Uiterlijk: op zijn laatst. Recht op toelating: de school moet je toelaten. Dat geldt als je aan de eisen voldoet en als er plek is.",
  "Uiterlijk: at the latest. Recht op toelating (right to admission): the school must admit you. That applies if you meet the requirements and if there is a place."],
 ["Wat is de laatste dag om je aan te melden voor Helpende zorg en welzijn?", "What is the last day to apply for Helpende zorg en welzijn (care and welfare assistant)?"],
 ["Voor het mbo is er één datum voor alle opleidingen. Die valt in het voorjaar.", "For mbo there is one date for all programmes. It is in spring."],
 ["De datum valt in april.", "The date is in April."],
 ["Voor het mbo meld je je uiterlijk 1 april aan. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is.",
  "For mbo you apply by 1 April at the latest. Then you have a right to admission if you meet the requirements and there is a place."],
 ["Je meldt je op tijd aan. Wat heb je dan?", "You apply in time. What do you get?"],
 ["Recht op toelating, als je aan de eisen voldoet en er plek is", "A right to admission, if you meet the requirements and there is a place"],
 ["Altijd een plek, ook zonder diploma", "Always a place, even without a diploma"],
 ["Niets: de school kiest zelf wie mag komen", "Nothing: the school chooses who may come"],
 ["Op tijd aanmelden geeft je iets wat je anders niet hebt.", "Applying in time gives you something you do not have otherwise."],
 ["Het heeft met toelating te maken.", "It has to do with admission."],
 ["Meld je je uiterlijk 1 april aan? Dan heb je recht op toelating, als je aan de eisen voldoet en er plek is.",
  "Do you apply by 1 April at the latest? Then you have a right to admission, if you meet the requirements and there is a place."],
 ["Je vriendin Mila wil de opleiding Logistiek medewerker doen.", "Your friend Mila wants to do the programme Logistiek medewerker (logistics worker)."],
 ["Waar meldt Mila zich aan?", "Where does Mila apply?"],
 ["Bij de school van de opleiding, op de website van die school", "At the school of the programme, on that school's website"],
 ["Bij de mentor van haar ISK-school. De mentor meldt haar aan bij het mbo.", "With the mentor at her ISK school. The mentor applies to mbo for her."],
 ["Studielink is voor hbo en universiteit.", "Studielink is for hbo and university."],
 ["De mbo-school regelt het zelf.", "The mbo school arranges it itself."],
 ["Voor het mbo meld je je aan bij de school van de opleiding, op de website van die school. Je mentor helpt je, maar aanmelden doe je zelf.",
  "For mbo you apply at the school of the programme, on that school's website. Your mentor helps you, but you apply yourself."],
 ["Naar het mbo? Meld je uiterlijk 1 april aan bij de school van de opleiding. Dan heb je recht op toelating als je aan de eisen voldoet en er plek is.",
  "Going to mbo? Apply by 1 April at the latest at the school of the programme. Then you have a right to admission if you meet the requirements and there is a place."],
 # start and end check
 ["^Je vriend(?:in)? (\\S+) krijgt een brief van Zorgverzekeraar (\\S+)\\. \\S+ vraagt jou om hulp\\.$", "Your friend {1} gets a letter from health insurer {2}. {1} asks you for help."],
 ["^Vanaf welke datum moet (\\S+) premie betalen\\?$", "From which date must {1} pay the premium?"],
 ["^Op (.+) word je 18\\. Gefeliciteerd alvast!$", "On {1} you turn 18. Happy birthday in advance!"],
 ["Je blijft bij ons verzekerd. Je mag ook zelf een andere verzekeraar kiezen.", "You stay insured with us. You may also choose a different insurer yourself."],
 ["^Geef uiterlijk (.+) in de app door hoe de premie wordt betaald\\.$", "By {1} at the latest, tell us in the app how the premium will be paid."],
 ["^Met vriendelijke groet, Klantenservice (\\S+)$", "Kind regards, {1} Customer Service"],
 ["^Er moet premie betaald worden vanaf de 1e van de maand na je 18e verjaardag\\. (\\S+) wordt 18 op (.+?), dus vanaf (.+?)\\. Ouders mogen de premie betalen\\. Op (.+?) geeft \\S+ alleen door hoe er betaald wordt\\.$",
  "The premium must be paid from the 1st of the month after the 18th birthday. {1} turns 18 on {2}, so from {3}. Parents may pay the premium. On {4}, {1} only says how it will be paid."],
 ["^Je werkt bij (.+)\\. Je verdient (€ [\\d.,]+) per uur\\. Je werkte alle uren van je rooster\\.$", "You work at {1}. You earn {2} per hour. You worked all the hours on your schedule."],
 ["^Leg je loonstrook naast je rooster\\. Je werkte (\\d+) uur, maar er staan er (\\d+)\\. Brutoloon is uren × uurloon: (.+)\\.$",
  "Put your payslip next to your schedule. You worked {1} hours, but it shows {2}. Gross pay is hours × hourly wage: {3}."],
 ["Een deel van de loonstrook. Belasting en vakantiegeld staan er hier niet op.", "Part of the payslip. Tax and holiday pay are not shown here."],
 ["^Je krijgt een sms over (.+)\\. Je bent klant bij .+\\.$", "You get a text message about {1}. You are a customer of {1}."],
 ["^Je weet niet of dit bericht echt van (.+) komt\\. Wat doe je\\?$", "You do not know if this message really comes from {1}. What do you do?"],
 ["Bellen naar het nummer dat het bericht stuurde", "Call the number that sent the message"],
 ["Terug-sms'en met de vraag of het echt is", "Text back and ask if it is real"],
 ["^Zelf de site van (.+) opzoeken$", "Look up the {1} website yourself"],
 ["Tik niet op de link. Antwoord niet. Zoek zelf de echte website van het bedrijf en kijk daar. Gebruik niets uit het bericht.",
  "Do not tap the link. Do not reply. Look up the real website of the company yourself and check there. Use nothing from the message."],
 ["Bank Zeestad: je betaalpas wordt vandaag geblokkeerd. Log binnen 1 uur in via zeestad-pas.example om dit te voorkomen.",
  "Bank Zeestad: your bank card will be blocked today. Log in within 1 hour via zeestad-pas.example to prevent this."],
 ["Bolder: je pakket staat klaar, maar er staat nog € 1,95 open. Betaal binnen 2 uur via bolder-betaal.example, anders gaat het terug.",
  "Bolder: your parcel is ready, but € 1.95 is still unpaid. Pay within 2 hours via bolder-betaal.example, or it goes back."],
 ["Belmee: je rekening is te laat betaald. Betaal vandaag € 24,50 via belmee-rekening.example, anders sluiten we je nummer af.",
  "Belmee: your bill was paid late. Pay € 24.50 today via belmee-rekening.example, or we will cut off your number."],
 ["^Je wilt na de zomer naar het mbo: (.+) bij het (.+)\\.$", "After the summer you want to go to mbo: {1} at {2}."],
 ["^Uiterlijk wanneer meld je je aan voor (.+)\\?$", "By when at the latest do you apply for {1}?"],
 ["Voor het mbo meld je je uiterlijk 1 april aan, bij de school zelf. Voor hbo en universiteit gelden andere data.",
  "For mbo you apply by 1 April at the latest, at the school itself. For hbo and university other dates apply."],
]

EN += [  # frame and UI lines of the lesson (coverage run 4 Dec)
 ["Je bent net 18. Elke kamer geeft één cijfer; met vier cijfers open je het slot.", "You just turned 18. Each room gives one digit; with four digits you open the lock."],
 ["Zo werkt het", "How it works"], ["Eerst 4 korte vragen: de startcheck. Daarna start de klok.", "First 4 short questions: the start check. Then the clock starts."],
 ["Fout? Je krijgt één herkansing.", "Wrong? You get one more try."], ["Kom je er niet uit? Neem een hint.", "Stuck? Take a hint."],
 ["Sluit dit tabblad niet, anders begin je opnieuw.", "Do not close this tab, or you start again."],
 ["Alles is verzonnen: de mensen, bedrijven, bedragen, berichten en brieven. De regels zijn echt; bij elke uitleg staat de bron.",
  "Everything is made up: the people, companies, amounts, messages and letters. The rules are real; each explanation shows its source."],
 ["Je docent heeft gekozen of de klas antwoorden zonder namen deelt.", "Your teacher has chosen whether the class shares answers without names."],
 ["Je docent heeft gekozen dat deze klas niets deelt. Escape 18 bewaart nooit namen.", "Your teacher chose that this class shares nothing. Escape 18 never keeps names."],
 ["Klascode van het bord (mag leeg blijven)", "Class code from the board (may stay empty)"], ["Begin met de startcheck", "Begin with the start check"],
 ["^Startcheck · vraag (\\d) van (\\d)$", "Start check · question {1} of {2}"], ["^Eindcheck · vraag (\\d) van (\\d)$", "End check · question {1} of {2}"],
 ["Voordat de klok start", "Before the clock starts"], ["Kies wat jullie nu denken. Pas aan het eind zie je wat goed was.", "Choose what you think now. Only at the end do you see what was right."],
 ["^Vraag (\\d) van (\\d)$", "Question {1} of {2}"], ["Startcheck klaar. Aan het eind zien jullie wat goed was.", "Start check done. At the end you will see what was right."],
 ["Start de klok", "Start the clock"], ["Startcheck klaar. Start nu de klok.", "Start check done. Now start the clock."],
 ["^Kamer (\\d) van (\\d) · vraag (\\d) van (\\d)$", "Room {1} of {2} · question {3} of {4}"], ["^Kamer (\\d): nog geen cijfer$", "Room {1}: no digit yet"],
 ["^Kamer (\\d): cijfer (\\d)$", "Room {1}: digit {2}"], ["Pauze", "Pause"], ["Zegt je docent dat de tijd om is?", "Does your teacher say time is up?"], ["We stoppen", "We stop"],
 ["^De klok loopt\\. Kamer (\\d): (.+)\\.$", "The clock is running. Room {1}: {2}."], ["Nu goed!", "Correct now!"], ["Goed!", "Correct!"], ["Zo zit het.", "This is how it is."],
 ["Volgende vraag", "Next question"], ["jouw keuze", "your choice"], ["goed antwoord", "right answer"], ["Jouw antwoord", "Your answer"],
 ["Naar het cijfer van deze kamer", "To the digit of this room"], ["^Kamer (\\d) van (\\d) · jullie cijfer$", "Room {1} of {2} · your digit"],
 ["^Kamer (\\d) is open!$", "Room {1} is open!"], ["^Welk cijfer hoort bij kamer (\\d)\\?$", "Which digit belongs to room {1}?"],
 ["^Cijfer (\\d) is (\\d)\\. Kamer (\\d): (.+)\\.$", "Digit {1} is {2}. Room {3}: {4}."], ["^Cijfer (\\d) is (\\d)\\. Op naar het slot\\.$", "Digit {1} is {2}. On to the lock."],
 ["het nummer van de maand van je eerste premie. Maart is bijvoorbeeld 3.", "the number of the month of your first premium. March, for example, is 3."],
 ["het laatste cijfer van het bedrag dat je te weinig brutoloon kreeg. Kijk alleen naar de hele euro's.", "the last digit of the amount of gross pay you got too little. Only look at the whole euros."],
 ["het aantal juiste signalen bij de eerste vraag van deze kamer.", "the number of correct signs in the first question of this room."],
 ["het nummer van de maand waarin je je uiterlijk aanmeldt bij het mbo.", "the number of the month in which you apply for mbo at the latest."],
 ["Schrijf het ook op. Bij het slot kun je het nog veranderen.", "Write it down too. At the lock you can still change it."], ["Wat je in deze kamer vond", "What you found in this room"],
 ["Bedrag in euro", "Amount in euros"], ["Klaar", "Done"], ["hoort erbij", "belongs to it"], ["Het slot", "The lock"], ["Kraak de code", "Crack the code"],
 ["Vul jullie code in", "Enter your code"], ["Eén cijfer per kamer, in de volgorde van de kamers.", "One digit per room, in the order of the rooms."], ["Open het slot", "Open the lock"],
 ["Een kamer nog eens bekijken", "Look at a room again"], ["Het slot is open!", "The lock is open!"],
 ["De klok staat stil. Nieuwe vragen over dezelfde regels als in de kamers.", "The clock has stopped. New questions about the same rules as in the rooms."],
 ["Ontsnapt!", "Escaped!"], ["^Jullie kraakten de code (.+)\\.$", "You cracked the code {1}."], ["Tijd", "Time"], ["Foute pogingen", "Wrong attempts"],
 ["Jullie start- en eindcheck", "Your start and end check"], ["^Bij de start (\\d) van (\\d) goed\\. Aan het eind (\\d) van (\\d) goed\\.$", "At the start {1} of {2} right. At the end {3} of {4} right."],
 ["Per vraag: goed of fout bij de start en aan het eind", "Per question: right or wrong at the start and at the end"],
 ["Je docent vraagt straks per vraag om handopsteken. Er wordt niets verstuurd.", "Soon your teacher asks for a show of hands per question. Nothing is sent."],
 ["Afsluitvraag", "Closing question"], ["Welke controle doe je voortaan zelf, bijvoorbeeld bij een loonstrook? Welke gegevens heb je daarvoor nodig?",
  "Which check will you do yourself from now on, for example with a payslip? What information do you need for that?"],
 ["Vertel het aan elkaar. Je typt niets. Je docent vraagt het straks aan de klas.", "Tell each other. You type nothing. Your teacher will ask the class soon."],
 ["Afsluiten · 2 minuten", "Closing · 2 minutes"], ["Nog één ding: Mijn 18-plan", "One more thing: My 18 plan"],
 ["Wat ga jij echt regelen na deze les? Maak er in twee minuten een als-dan-plan van. Ieder van jullie maakt een eigen plan.",
  "What will you really arrange after this lesson? Make it an if-then plan in two minutes. Each of you makes your own plan."],
 ["Maak je 18-plan", "Make your 18 plan"], ["Wat je meeneemt", "What you take with you"], ["Nog een keer", "Once more"], ["Naar het begin", "Back to the start"],
 ["^Ontsnapt! Jullie tijd: (.+)\\.$", "Escaped! Your time: {1}."],
 ["Premie na je verjaardag", "Premium after your birthday"], ["Brutoloon met een gemiste dienst", "Gross pay with a missed shift"],
 ["Twijfel over een nieuw bericht", "Doubt about a new message"], ["Aanmelden voor het mbo", "Applying for mbo"], ["Vraag", "Question"], ["Eind", "End"],
 ["Beste verzekerde,", "Dear insured person,"], ["onbekend nummer", "unknown number"], ["^Je rooster, (\\w+) (\\d{4})$", "Your schedule, {1} {2}"],
 ["^Loonstrook (\\w+) (\\d{4})$", "Payslip {1} {2}"], ["Gewerkte uren", "Hours worked"], ["Uurloon", "Hourly wage"], ["Brutoloon", "Gross pay"],
 ["Vakantiegeld opgebouwd (8%)", "Holiday pay built up (8%)"], ["Loonheffing (voorbeeld)", "Wage tax (example)"], ["Nettoloon", "Net pay"],
 ["Op je rekening", "In your bank account"], ["Loon van Café De Kade", "Pay from Café De Kade"], ["^Vandaag: (\\w+) (\\d+) (\\w+) (\\d{4})$", "Today: {1} {2} {3} {4}"],
 ["^(\\d+) uur$", "{1} hours"], ["^(ma|di|wo|do|vr|za|zo) (\\d+) (dec|jan)$", "{1} {2} {3}"], ["mbo-opleiding", "mbo programme"], ["^mbo niveau (\\d)$", "mbo level {1}"],
 ["Bronnen:", "Sources:"], ["Bron:", "Source:"],
 ["^Kamer (\\d)$", "Room {1}"], ["^Kamer (\\d) · jouw cijfer (\\d)$", "Room {1} · your digit {2}"], ["^(\\d) aangetikt$", "{1} tapped"],
 ["(al geprobeerd)", "(already tried)"], ["Je eerste maand als 18-jarige", "Your first month at 18"],
 ["^De les · met z'n tweeën · ongeveer (\\d+) minuten$", "The lesson · in pairs · about {1} minutes"],
 ["Het slot is open!. De klok staat stil. Nog de eindcheck: nieuwe vragen over dezelfde regels.", "The lock is open! The clock has stopped. Now the end check: new questions about the same rules."],
 ["Zin met een opdracht", "Sentence with a task"], ["Doorgeven hoe je betaalt", "Saying how you pay"], ["Eerst regelen", "Arrange first"],
 ["Zelf premie vanaf", "Paying the premium yourself from"], ["Ontbrekende dienst", "Missing shift"], ["Goed brutoloon", "Correct gross pay"],
 ["Goed vakantiegeld", "Correct holiday pay"], ["Goed nettoloon", "Correct net pay"], ["Signalen van oplichting", "Signs of fraud"], ["Wat je doet", "What you do"],
 ["Met het bericht", "With the message"], ["Mbo uiterlijk", "Mbo at the latest"], ["Op tijd: wat heb je dan?", "In time: what do you get?"], ["Waar Mila zich aanmeldt", "Where Mila applies"],
]
EXTRA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'a2_en_extra.json')  # UI lines found by the coverage run
if os.path.exists(EXTRA):
    EN += json.load(open(EXTRA, encoding='utf-8'))

JS = r"""<script id="e18-en">
(function(){"use strict";
var EN=__EN__,d=document,root=d.documentElement,KEY="e18.en",on=false,busy=false,queued=false;
var W={januari:"January",februari:"February",maart:"March",april:"April",mei:"May",juni:"June",juli:"July",augustus:"August",september:"September",oktober:"October",november:"November",december:"December",maandag:"Monday",dinsdag:"Tuesday",woensdag:"Wednesday",donderdag:"Thursday",vrijdag:"Friday",zaterdag:"Saturday",zondag:"Sunday",ma:"Mon",di:"Tue",wo:"Wed",do:"Thu",vr:"Fri",za:"Sat",zo:"Sun",jan:"Jan",dec:"Dec"};
var tr=function(t){return String(t||"").replace(/[A-Za-z]+/g,function(w){return Object.prototype.hasOwnProperty.call(W,w)?W[w]:w}).replace(/€ (\d+(?:\.\d{3})*),(\d\d)/g,function(_,a,b){return "€ "+a.replace(/\./g,",")+"."+b})};
var norm=function(t){return String(t).replace(/\s+/g," ").trim()};
var EXACT=Object.create(null),RX=[];
EN.forEach(function(e){if(e[0].charAt(0)==="^")RX.push([new RegExp(e[0]),e[1]]);else EXACT[norm(e[0])]=e[1]});
var PRE=[[/^Zin (\d+): "?(.+?)"?$/,"Sentence {1}: ",2,""],[/^Kamer (\d): (.+)$/,"Room {1}: ",2,""],[/^Moeilijke woorden: (.+)$/,"Difficult words: ",1,""],[/^Zo pak je het aan: (.+)$/,"How to do it: ",1,""],[/^Nog niet\. (.+?) Je hebt nog één kans\.$/,"Not yet. ",1," You have one more try."],[/^Nog niet\. (.+)$/,"Not yet. ",1,""],[/^Nu goed! (.+)$/,"Correct now! ",1,""],[/^Goed! (.+)$/,"Correct! ",1,""],[/^Zo zit het\. (.+)$/,"This is how it is. ",1,""],[/^Cijfer (\d) is (.+)$/,"Digit {1} is ",2,""],[/^(.+) \(al geprobeerd\)$/,"",1," (already tried)"],[/^Je probeerde: (.+)$/,"You tried: ",1,""]];
var fill=function(s,m){return s.replace(/\{(\d)\}/g,function(_,n){return tr(m[+n])})};
function find(t,deep){var k=norm(t);if(!k)return null;if(EXACT[k])return EXACT[k];for(var i=0;i<RX.length;i++){var m=RX[i][0].exec(k);if(m)return fill(RX[i][1],m)}
 if((deep||0)<2)for(var j=0;j<PRE.length;j++){var p=PRE[j],n=p[0].exec(k);if(!n)continue;var rest=n[p[2]],r=find(rest,(deep||0)+1)||(/^[€\d\s.,:\-−]+$/.test(rest)?tr(rest):null);if(r)return fill(p[1],n)+r+p[3]}return null}
function own(el){var c=el.cloneNode(true);c.querySelectorAll(".en-help").forEach(function(x){x.remove()});return c.textContent}
var SKIP="script,style,.en-help,.e18-ra,svg,input,textarea,select";
function scan(){queued=false;if(!on)return;busy=true;try{var all=d.body.querySelectorAll("p,h1,h2,h3,legend,li,label,span,dd,dt,button,b,strong,td,th,div,blockquote,caption,figcaption");
 for(var i=0;i<all.length;i++){var el=all[i];if(el.closest(SKIP))continue;if(el.querySelector(":scope > .en-help"))continue;var t=own(el);if(t.length>400)continue;var en=find(t);if(!en)continue;
  var kids=el.children,dup=false;for(var j=0;j<kids.length;j++){if(kids[j].classList.contains("en-help"))continue;if(norm(own(kids[j]))===norm(t)){dup=true;break}}if(dup)continue;
  if(el.parentElement&&el.parentElement.querySelector(":scope > .en-help")&&norm(own(el.parentElement))===norm(t))continue;
  var s=d.createElement("span");s.className="en-help";s.lang="en";s.textContent=en;el.appendChild(s)}}finally{busy=false}}
function later(){if(!queued&&on){queued=true;requestAnimationFrame(scan)}}
function clear(){d.querySelectorAll(".en-help").forEach(function(x){x.remove()})}
var mo=new MutationObserver(function(){if(!busy)later()});
function set(v){on=!!v;root.classList.toggle("e18-en",on);try{if(on)sessionStorage.setItem(KEY,"1");else sessionStorage.removeItem(KEY)}catch(e){}
 if(btn)btn.setAttribute("aria-pressed",String(on));if(on){mo.observe(d.body,{childList:true,subtree:true,characterData:true});scan()}else{mo.disconnect();clear()}}
var btn=null;
function mount(){var bar=d.querySelector(".e18-ra");if(!bar){bar=d.createElement("div");bar.className="e18-ra";bar.setAttribute("role","group");bar.setAttribute("aria-label","Help");d.body.insertBefore(bar,d.body.firstChild)}
 btn=d.createElement("button");btn.type="button";btn.id="e18-en-toggle";btn.lang="en";btn.textContent="English";btn.setAttribute("aria-pressed","false");btn.title="Show a short English line under the Dutch text.";
 btn.addEventListener("click",function(){set(!on)});bar.appendChild(btn);var was=false;try{was=sessionStorage.getItem(KEY)==="1"}catch(e){}if(was)set(true)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",mount);else mount();
window.E18=window.E18||{};window.E18.enHelp={find:find,set:set,count:function(){return EN.length}};
})();
</script>
<style id="e18-en-css">.en-help{display:block;margin-top:.25em;font-size:.86em;font-weight:400;font-style:italic;line-height:1.35;color:var(--muted,#4d6168);text-transform:none;letter-spacing:0}
button .en-help,.btn .en-help{font-size:.8em}html:not(.e18-en) .en-help{display:none}@media print{.en-help{display:none!important}}</style>
"""
# audit blok 3: English keys follow the changed Dutch texts; new lines for the word list
_norm = lambda t: re.sub(r'\s+', ' ', t).strip()
for old, new, n, en in R2:
    if en is None: continue
    o = _norm(re.sub(r'^\w+:"|"$', '', old)); nw = _norm(re.sub(r'^\w+:"|"$', '', new))
    hit = [e for e in EN if _norm(e[0]) == o]
    for e in hit: e[0], e[1] = nw, en
    if not hit and not any(_norm(e[0]) == nw for e in EN): EN.append([nw, en])
EN += [['Woordenlijst: lees dit eerst', 'Word list: read this first']] + [[d, e] for _, _, d, e in GLOSS]
if 'id="e18-en"' not in s:
    js = JS.replace('__EN__', json.dumps(EN, ensure_ascii=False).replace('</', '<\\/'))
    i = s.rindex('</body>')
    s = s[:i] + js + s[i:]

left = [m.start() for m in re.finditer('vmbo', s)]
os.makedirs(f'{repo}/je-eerste-maand-a2', exist_ok=True)
open(f'{repo}/je-eerste-maand-a2/index.html', 'w', encoding='utf-8').write(s)
print('written je-eerste-maand-a2/index.html', len(s), 'bytes; EN lines', len(EN), '; "vmbo" left:', len(left))
for p in left: print('  ', repr(s[p-70:p+40]))
