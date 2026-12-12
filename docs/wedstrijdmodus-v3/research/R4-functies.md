# R4 Functies voor de grote wedstrijdmodus

Lane R4, concept, 12 december 2026, Claude. Niets gebouwd. Dagen zijn schattingen in Claude Code-dagen. De gesimuleerde leerling en de gesimuleerde docent zijn perspectieven: hypotheses, geen bewijs. 'Waarde' betekent verwachte waarde die we nog moeten testen, geen effectclaim.

## 0. Samenvatting

69 kandidaatfuncties in negen groepen. Oordeel: 24 MUST, 23 SHOULD, 13 COULD, 9 WONT.

- **MUST samen: circa 19 dagen**, waarvan circa 5 al in het basisplan (groot-bouwproject, fasen 2 tot 4). De kern van v2 wordt dus circa 20 dagen (bandbreedte 16 tot 26), ongeveer drie keer het basisplan van 6,5 dagen.
- **SHOULD samen: circa 28 dagen plus inhoud en feitencheck.** MUST, SHOULD en COULD samen zijn circa 70 dagen: dat is de 'tien keer zo groot' waar de projectleider om vroeg, maar alleen MUST en SHOULD hebben nu een reden.
- **Grootste inzicht:** de meeste waarde zit niet in meer spel, maar in docentregie op klasniveau (heatmap, uitlichten, debrief) en een tweede spelvorm zonder ranglijst (klas tegen de klok). Die botsen ook het minst met privacy.
- **Grootste valkuilen:** power-ups, hint-tokens en inhaalbonussen. In een les over geld zijn gokachtige beloningen en 'hulp vragen kost je iets' precies de verkeerde boodschap.
- **Pilotgrens blijft:** niets hiervan gaat naar pilotklassen vóór 26 februari; Route 18 en Verzekerd blijven uit. Functies met het label [engine] vragen een haak in de lesengine en kunnen alleen in nieuwe lessen via de lesfabriek, na 26 februari.

| Nr | Functie | Inspanning | Oordeel | Reden in één regel |
|---|---|---|---|---|
| A1 | Rollen in het tweetal | S (0,5) | SHOULD | Beide leerlingen actief, kost bijna niets |
| A2 | Klas tegen de klok | M (1,5) | MUST | Veilige tweede spelvorm zonder ranglijst |
| A3 | Klaskluis op het bord | M (1) | SHOULD | Samenwerking zonder dat teams op elkaar wachten |
| A4 | Samen naar de volgende kamer | L (3) | WONT | Engine-haak, wachten doodt de flow |
| A5 | Hint-economie (tokens, spaarpot) | M (1,5) | WONT | Maakt hulp vragen duur: verkeerde les |
| A6 | Klashint door de docent | M (1) | SHOULD | Helpt iedereen zonder iemand aan te wijzen |
| A7 | Power-ups en winkel | M (2) | WONT | Loont geluk en sabotage, gokachtig |
| A8 | Inhaal- en eindsprintbonus | S (0,5) | WONT | Labelt zwakke teams, voelt willekeurig |
| A9 | Eervolle vermeldingen | M (1) | SHOULD | Meer manieren om te winnen |
| A10 | Eindbaas op het bord | L (3 plus inhoud) | SHOULD | Sterk slot en bespreekstof |
| A11 | Bonuskaarten voor snelle teams | M (1,5 plus inhoud) | SHOULD | Voorkomt onrust aan het eind |
| A12 | Reeksen op eigen scherm | S (0,5) | COULD | Klein plezier, weinig leerwaarde |
| A13 | Zekerheidsinzet [engine] | L (3) | COULD | Metacognitie, maar engine en gokgevoel |
| B1 | Klaarzetten in 60 seconden | M (1) | MUST | Zonder snelle start geen tweede les |
| B2 | Proefrit met bots | S (0,5) | SHOULD | Docent ziet het werken vóór de les |
| B3 | Misconceptie-heatmap | M (1,5) | MUST | Kernwaarde voor de docent, alleen klasniveau |
| B4 | Vastzit-signaal per team | S (0,5) | MUST | Docent loopt naar wie hulp nodig heeft |
| B5 | Pauze: kijk naar het bord | S (0,5) | MUST | De docent geeft de les, niet het spel |
| B6 | Vraag uitlichten zonder teamnamen | M (1,5) | MUST | Uitlegmoment zonder iemand te noemen |
| B7 | Debriefscherm, drie gemiste begrippen | M (1,5) | MUST | Spel wordt les in de laatste 5 minuten |
| B8 | Printbaar klasrapport | M (1) | SHOULD | Bewijs voor LOB-plan, nul leerlingdata |
| B9 | Kamer samen terugspelen | M (2) | SHOULD | Nabespreken met de echte vraag |
| B10 | Timer met waarschuwing en harde stop | S (0,5) | MUST | Les eindigt op tijd |
| B11 | Telefoon als afstandsbediening | M (2) | COULD | Handig, maar sleutelrisico |
| B12 | Teams beheren | M (1) | MUST | Verwijderen, hernoemen, overzetten |
| C1 | Racebaan met top 3 | M (2, in plan) | MUST | Basis van het bord |
| C2 | Nooit een laatste plaats | S (0,5) | MUST | Geen openbare verliezer |
| C3 | Kaartweergave | M (2) | COULD | Mooier, zelfde informatie |
| C4 | Geluid | M (1) | SHOULD | Spanning, met één knop uit |
| C5 | Viering | S (0,5) | SHOULD | Kort feest, geen lange animatie |
| C6 | Rustige modus | S (0,5) | MUST | Voor klassen waar wedstrijd schaadt |
| C7 | Openingsscène | M (1 plus inhoud) | SHOULD | Binnen 2 minuten gebeurt er iets |
| C8 | Leesbaar op elk digibord | S (0,5) | MUST | Slechte beamers zijn de norm |
| D1 | Teamnaam uit drie voorstellen | S (0,5) | SHOULD | Eigenaarschap zonder vrije tekst |
| D2 | Toegankelijkheidsstand | M (1,5) | SHOULD | Groter, rustiger, toetsenbord |
| D3 | Voorlezen | M (2) | COULD | Telefoons kunnen het al |
| D4 | Dyslexielettertype | S (0,5) | WONT | Geen bewijs; ruimere letters zitten in D2 |
| D5 | Kleurenblindveilig | S (0,5) | MUST | Nooit alleen kleur |
| D6 | Offline-veerkracht | M (1, in plan) | MUST | Schoolnetwerken falen |
| D7 | Eén laptop per team | S (0,5) | MUST | Telefoonafspraak in het vo |
| D8 | Papieren variant met kluiscodes | M (2) | SHOULD | Werkt zonder apparaten |
| D9 | Afsluitkaart op eigen scherm | S (0,5) | SHOULD | Brug naar 18-check |
| D10 | Woordhulp [engine] | L (3) | COULD | Nuttig, alleen in nieuwe lessen |
| D11 | Bediening in andere talen | M (1) | COULD | Voor nieuwkomers, later |
| E1 | Week van het geld en seizoensthema's | M (1 plus inhoud) | SHOULD | Valt na 26 februari, past bij 'unlock' |
| E2 | Vmbo- en mbo-varianten in de wedstrijd | S (0,5) | MUST | Variantkeuze moet werken |
| E3 | Docentkaarten per kamer | M (2 plus toets) | SHOULD | Voedt B6 en B7 |
| E4 | Lokale hulp in de debrief | M (1,5) | COULD | Data veroudert snel |
| E5 | Vragenbank bonus en eindbaas | L (3 plus toets) | SHOULD | Nodig voor A10 en A11 |
| F1 | Klas tegen klas binnen school | M (2) | COULD | Leuk, vraagt afstemming tussen docenten |
| F2 | Klas tegen klas over scholen, anoniem | L (3) | COULD | Pas na I1, per niveau, nooit schoolnamen |
| F3 | Schoolbrede uitdagingsweek | L (3) | COULD | Vraagt opslag over meerdere dagen |
| F4 | Ouderavondmodus | S (0,5 plus tekst) | COULD | Bereik, maar niet onze doelgroep |
| F5 | Docententrainingsmodus | M (1) | SHOULD | Docenten spelen het eerst zelf |
| F6 | Thuis- of open wedstrijd | L (4) | WONT | Geen regie, vraagt accounts of opslag |
| G1 | Geen vrije tekst, ook in nieuwe functies | S (0,5) | MUST | Harde grens |
| G2 | Klas op slot na start | S (0,5) | MUST | Geen indringers van buiten |
| G3 | Rate limits, ook bij joinen | S (0,5) | MUST | Code raden en spam stoppen |
| G4 | Gokrem na fout antwoord | S (0,5) | COULD | Score remt gokken al |
| G5 | Antwoorden schudden per team [engine] | L (3) | WONT | Engine; afkijken is ook samenwerken |
| G6 | Emoji of reacties naar het bord | S (0,5) | WONT | Pestkanaal op het grootste scherm |
| H1 | Nooit-opslaan-lijst als test | S (0,5) | MUST | Belofte wordt controleerbaar |
| H2 | Wissen plus knop 'nu wissen' | S (0,5) | MUST | Docent heeft de controle |
| H3 | Geen externe scripts, fonts of analytics | S (0,5) | MUST | Geen tracking via de achterdeur |
| H4 | Privacyscherm van één pagina | S (0,5) | MUST | Uitleg vóór iemand erom vraagt |
| I1 | Anonieme klasaggregaten | M (2) | SHOULD | Leren van gebruik zonder leerlingdata |
| I2 | Drie docentvragen na de les | S (0,5) | SHOULD | Herhaalgebruik meten (gesimuleerde docent) |
| I3 | Betrouwbaarheidstellers | S (0,5) | SHOULD | Firewallproblemen zien |
| I4 | Effectvergelijking wedstrijd tegen gewone les | M (2) | WONT | Geen opzet, verleidt tot effectclaim |

## 1. Hoe ik heb gekeken

**Drie brillen.** *Spelontwerper:* korte lussen, meerdere manieren om te winnen, geen dode tijd voor snelle teams, een climax; spanning uit race en klok, niet uit geluk. *Docent:* klaar in 60 seconden, altijd kunnen pauzeren en uitleggen, eindigen in een lesmoment; de gesimuleerde docent ziet 'eenmaal gedaan en vergeten' als echt risico, dus functies voor herhaalgebruik wegen zwaar. *Privacyfunctionaris:* niets over leerlingen, niets dat blijft na de les, geen vrije tekst, aantallen onder 3 nooit tonen (zoals Code.gs), geen nieuwe verwerker zonder reden.

**Twee ontwerpregels.** 1. *Per team zie je waar, niet wat fout:* het docentenscherm toont per team voortgang en vastzitten; foute antwoorden alleen per vraag, opgeteld over de klas. 2. *Het bord noemt nooit een verliezer.*

**Techniek.** Lesbestanden blijven byte-identiek. Alles zonder label draait in shell, projectiemodus of relay, met events die de shell al ziet (`answer` met kamer, vraag, keuze, eerste poging, hint en seconden; `room`; `lock`; `check`; `pupil_feedback`; `end`). Het label [engine] betekent: alleen in nieuwe lessen via de lesfabriek. Vraagteksten en uitleg komen uit de bestaande les-JSON via een nieuw script, nooit via `tools/lesfabriek/src/`.

**Schalen.** Inspanning: S tot 0,5 dag, M 1 tot 2 dagen, L 3 dagen of meer; inhoud en feitencheck apart. Oordeel: MUST in de eerste v2-release (februari, niet-gemeten lessen); SHOULD in v2 vóór de zomer; COULD alleen als een test of docent erom vraagt; WONT niet, met reden.

**Inspiratie (licht gezocht).** Quizlet Live laat een team pas winnen met alle antwoorden achter elkaar goed en verdeelt de antwoorden over apparaten. Gimkit telt in een klasweergave alle punten op tot één totaal en verkoopt power-ups voor spelgeld; Quizizz heeft dubbele punten en een tweede kans. Bij Kahoot kunnen leerlingen elkaars antwoord overnemen en laat het tempo sommigen achter. Ik neem het klastotaal en de nauwkeurigheidseis over, niet de winkel en de power-ups.

## 2. Functies

### A. Spelmechaniek

**A1 Rollen in het tweetal** · S (0,5) · SHOULD
Wat: bij elke nieuwe kamer toont de shell 3 seconden 'Wie leest voor? Wie tikt?'; rollen wisselen per kamer.
Waarde: op één telefoon speelt vaak één leerling en kijkt de ander. Dit duwt beiden naar actief.
Risico's: niet afdwingbaar, hoeft ook niet; kort houden, anders irritant.
Oordeel: SHOULD, goedkoop; Quizlet Live verdeelt deelname op een vergelijkbare manier.

**A2 Klas tegen de klok** · M (1,5) · MUST
Wat: één klasdoel ('40 kamers open vóór de bel') met één voortgangsbalk op het bord. De relay rekent het doel uit: teams maal kamers maal een factor die we na de testles afstellen.
Waarde: tweede spelvorm zonder ranglijst. Zwakke teams dragen bij in plaats van te verliezen. Standaard als de ranglijst verborgen is.
Risico's: meeliften; een te hoog doel voelt als falen, dus standaard aan de makkelijke kant.
Oordeel: MUST, veilige standaard voor vmbo, mbo en invallers.

**A3 Klaskluis op het bord** · M (1) · SHOULD
Wat: bij 25, 50 en 75 procent van het klasdoel opent op het bord een stukje verhaal, bijvoorbeeld een brief die verder openvouwt. Niemand wacht.
Waarde: samenwerking zonder stilstand; het bord heeft meer dan alleen de race.
Risico's: per les een paar regels inhoud met feitencheck; maximaal drie momenten.
Oordeel: SHOULD, versterkt A2 voor weinig code.

**A4 Samen naar de volgende kamer** · L (3) · WONT [engine]
Wat: een kamer opent pas als (een deel van) de klas de vorige af heeft.
Waarde: iedereen bespreekt dezelfde stof tegelijk.
Risico's: snelle teams zitten stil, trage teams voelen de druk van de klas; engine-haak.
Oordeel: WONT voor v2; heroverwegen in nieuwe lessen als docenten erom vragen.

**A5 Hint-economie (tokens of spaarpot met rente)** · M (1,5) · WONT
Wat: drie hinttokens per team, of niet-gebruikte punten groeien met 'rente'.
Waarde: thematisch verleidelijk en spannend.
Risico's: maakt hulp vragen duur, terwijl op tijd hulp vragen bij een schuld precies is wat we willen leren; straft wie hulp het meest nodig heeft. De score straft hints al. Engine-wijziging.
Oordeel: WONT, verkeerde boodschap in een geldles.

**A6 Klashint door de docent** · M (1) · SHOULD
Wat: de docent ziet in de heatmap (B3) een struikelvraag en zet met één knop de hint op het bord, 'voor wie bij kamer 2 is'. Niemand verliest punten.
Waarde: helpt de hele klas zonder iemand aan te wijzen; geeft de docent een rol in het spel.
Risico's: hinttekst moet uit de les-JSON komen; zonder losse hint valt de knop weg. Kleine spoiler voor wie de vraag nog niet zag.
Oordeel: SHOULD, sterke regie, weinig risico.

**A7 Power-ups en winkel** · M (2) · WONT
Wat: punten inruilen voor dubbele punten, een schild of stelen bij een ander team (Gimkit, Blooket).
Waarde: veel plezier bij een deel van de leerlingen.
Risico's: beloont geluk en sabotage boven begrip. Spelgeld en kansmomenten lijken op waar onze lessen over kopen onder druk en lenen voor waarschuwen. Stelen geeft ruzie.
Oordeel: WONT, botst met 'gokken mag niet lonen' en met de inhoud.

**A8 Inhaal- en eindsprintbonus** · S (0,5) · WONT
Wat: extra punten voor achterblijvers, of alles dubbel in de laatste 5 minuten.
Waarde: spanning tot het eind.
Risico's: een inhaalbonus maakt zichtbaar wie 'zwak' is; een eindsprint beloont toeval en tempo in plaats van zorgvuldigheid.
Oordeel: WONT, A9 lost hetzelfde eerlijker op.

**A9 Eervolle vermeldingen** · M (1) · SHOULD
Wat: naast de top 3 drie vermeldingen: 'foutloze kamer', 'minste hints', 'grootste stijger' (meeste plaatsen gewonnen in de tweede helft). Nooit een laatste.
Waarde: meer teams hebben iets te vieren; zorgvuldigheid wordt zichtbaar beloond.
Risico's: 'stijger' vraagt een tussenstand in het geheugen; meer dan drie prijzen maakt ze waardeloos.
Oordeel: SHOULD, goedkoop tegengif tegen één ranglijst.

**A10 Eindbaas op het bord** · L (3 plus inhoud) · SHOULD
Wat: in de laatste 6 minuten één slotcasus op het bord, bijvoorbeeld een brief met drie beslissingen. Teams stemmen per beslissing a, b of c; het bord toont alleen de verdeling. Genoeg goed: de klas verslaat de baas.
Waarde: gezamenlijk slot waarin de les samenkomt, met directe bespreekstof.
Risico's: nieuw berichttype (alleen keuze-id's); inhoud per les met feitencheck; verdeling pas vanaf 3 stemmen; de docent moet hem kunnen overslaan.
Oordeel: SHOULD, na 26 februari, eerst drie lessen.

**A11 Bonuskaarten voor snelle teams** · M (1,5 plus inhoud) · SHOULD
Wat: wie klaar is, krijgt drie optionele bonusvragen. Punten tellen voor het klasdoel, niet voor de ranglijst.
Waarde: snelle teams zitten nu vaak tien minuten niets te doen en worden onrustig. Dit houdt ze bezig zonder hun voorsprong te vergroten.
Risico's: vragen moeten gecontroleerd zijn; hergebruik waar kan gecontroleerde vragen uit een andere variant (E5).
Oordeel: SHOULD, lost een echt klasprobleem op.

**A12 Reeksen op eigen scherm** · S (0,5) · COULD
Wat: drie keer achter elkaar goed in één keer geeft een vlammetje op het eigen scherm, nooit op het bord.
Waarde: klein plezier, beloont zorgvuldigheid.
Risico's: weinig leerwaarde, nog een element op een klein scherm.
Oordeel: COULD, alleen als de testles te weinig beloning laat zien.

**A13 Zekerheidsinzet** · L (3) · COULD [engine]
Wat: vóór het antwoord kiest het team 'zeker' of 'twijfel'; zeker en goed geeft een kleine bonus.
Waarde: oefent inschatten wat je weet; overmoed speelt bij geldbeslissingen. Het protocol kent al een `conf`-veld bij de check.
Risico's: met minpunten voelt het als gokken; engine-wijziging.
Oordeel: COULD, alleen in nieuwe lessen en zonder minpunten.

### B. Docenttools

**B1 Klaarzetten in 60 seconden** · M (1) · MUST
Wat: één scherm: les (in sets per leerjaar, zoals de gesimuleerde docent voorstelt), variant, race of klas tegen de klok, ranglijst ja of nee, duur; dan QR op het bord. Keuzes blijven lokaal op het docentapparaat. Knop 'invaller': ranglijst uit, klasdoel en debrief aan.
Waarde: elke extra voorbereidingsminuut kost herhaalgebruik.
Risico's: te veel opties maakt het trager; alles behalve de les heeft een standaard.
Oordeel: MUST, zonder snelle start geen tweede les.

**B2 Proefrit met bots** · S (0,5) · SHOULD
Wat: knop 'probeer met 10 nepteams' via de bestaande `platform/demo/bots.js`.
Waarde: de docent ziet in twee minuten wat het bord doet; handig op studiedagen (F5).
Risico's: bots nooit in een echte klas; eigen klascode en label 'oefening'.
Oordeel: SHOULD, hergebruikt bestaande code.

**B3 Misconceptie-heatmap** · M (1,5) · MUST
Wat: op het docentenscherm, niet op het bord, per vraag het percentage goed in één keer en de vaakst gekozen foute optie. Pas zichtbaar vanaf 3 teams; geen teamnamen.
Waarde: de docent ziet live welk begrip de klas mist en kan ingrijpen met B5, B6 of A6.
Risico's: keuzes in het geheugen tellen en gebundeld schrijven (onder 250 rijen per klas); keuze-id's koppelen aan optieteksten via de les-JSON.
Oordeel: MUST, kernwaarde en privacyvriendelijk omdat het alleen klasniveau is.

**B4 Vastzit-signaal per team** · S (0,5) · MUST
Wat: een rustige oranje markering op het docentenscherm als een team langer dan 5 minuten in één kamer zit of drie keer fout gaat op één vraag. Geen antwoorddetails.
Waarde: de docent loopt gericht naar wie hulp nodig heeft; dit was al het argument voor A.
Risico's: nooit op het bord; drempel per les verschilt, begin ruim.
Oordeel: MUST, klein en direct nuttig.

**B5 Pauze: kijk naar het bord** · S (0,5) · MUST
Wat: de bestaande pauzeknop legt ook de leerlingschermen stil met 'Kijk even naar het bord'; timer en klasdoel stoppen mee.
Waarde: zonder dit kijkt niemand op als de docent iets uitlegt.
Risico's: een laag van de shell over de les, engine onveranderd; een team zonder verbinding speelt door, acceptabel.
Oordeel: MUST, voorwaarde voor B6 en B9.

**B6 Vraag uitlichten zonder teamnamen** · M (1,5) · MUST
Wat: vanuit de heatmap zet de docent één vraag op het bord: tekst, opties en per optie de klasverdeling, eventueel met de docentkaart (E3). Geen 'wie koos dit'.
Waarde: samen bespreken waarom de foute optie verleidelijk was, zonder iemand te noemen.
Risico's: bij 3 of 4 teams is een verdeling bijna herleidbaar; percentages afronden en pas vanaf 3 antwoorden tonen.
Oordeel: MUST, verbindt spel en uitleg.

**B7 Debriefscherm met de drie meest gemiste begrippen** · M (1,5) · MUST
Wat: na het einde toont het bord de drie vragen met het laagste percentage goed, als begrip ('eigen risico', 'incassokosten') met één uitlegzin en één bespreekvraag. Daaronder top 3 of het klasresultaat.
Waarde: de laatste 5 minuten worden een les, zonder voorbereiding.
Risico's: per vraag een begrip en uitlegzin vastleggen, met feitencheck. Bij weinig teams is de top 3 van gemiste vragen toeval; noem het dan 'om nog even te bespreken'.
Oordeel: MUST, het belangrijkste leermoment van de modus.

**B8 Printbaar klasrapport zonder leerlingdata** · M (1) · SHOULD
Wat: één A4 uit de browser: les, aantal teams als bandbreedte, percentage goed per kamer, gemiste begrippen, bespreekvragen, vervolg (18-check). Geen teamrijen, niet op de server.
Waarde: decanen willen iets voor LOB-dossier of jaarplan (gesimuleerde docent); helpt een vaste plek in het rooster.
Risico's: datum als dag, geen tijd; het formulier vraagt geen klasnaam.
Oordeel: SHOULD, helpt herhaalgebruik.

**B9 Kamer samen terugspelen** · M (2) · SHOULD
Wat: na de race kiest de docent een kamer; het bord toont de vragen één voor één, de klas antwoordt met handen of apparaat, daarna de uitleg.
Waarde: nabespreken met de echte vraag; vult tijd als een les eerder klaar is.
Risico's: overlap met B6; bouw het als 'B6 voor een hele kamer'.
Oordeel: SHOULD, na B6, zelfde code.

**B10 Timer met waarschuwing en harde stop** · S (0,5) · MUST
Wat: signaal bij 5 minuten en 1 minuut; bij nul stopt het spel en springt het bord naar de debrief, met 30 seconden 'maak je vraag af'.
Waarde: de bel eet de debrief niet op.
Risico's: harde stop midden in een vraag frustreert; vandaar de aankondiging.
Oordeel: MUST, klein en nodig voor B7.

**B11 Telefoon als afstandsbediening** · M (2) · COULD
Wat: tweede QR (alleen op het docentenscherm) om pauze, uitlichten en einde vanaf de telefoon te bedienen.
Waarde: de docent loopt rond.
Risico's: een gefotografeerde QR geeft een leerling het bord; sleutel per les wisselen en intrekbaar maken; extra verbinding en tests.
Oordeel: COULD, eerst vragen of docenten dit missen.

**B12 Teams beheren: verwijderen, hernoemen, overzetten** · M (1) · MUST
Wat: team verwijderen (dubbel apparaat, iemand van buiten), nieuwe naam uit de lijst geven, overzetten naar een ander apparaat met een korte code als een telefoon leeg is; punten gaan mee.
Waarde: een lege batterij of één grap mag de les niet stilleggen.
Risico's: overzetcode niet te raden en na 2 minuten verlopen; verwijderen binnen de les terug te draaien.
Oordeel: MUST, basisveiligheid en basisgemak.

### C. Bordervaring

**C1 Racebaan met top 3** · M (2, in het basisplan) · MUST
Wat: per team een baan met open kamers, top 3 bovenaan, ranglijst verbergbaar (fase 2).
Waarde: het zichtbare hart van de modus; energie en mond-tot-mond.
Risico's: boven 15 teams te druk; dan alleen top 3 en 'alle teams onderweg'.
Oordeel: MUST, basis.

**C2 Nooit een laatste plaats** · S (0,5) · MUST
Wat: geen onderkant van de ranglijst, geen nul-scores, geen 'nog niet begonnen'; buiten de top 3 geen rangnummers.
Waarde: publieke vernedering is de grootste schade van een klassikale ranglijst.
Risico's: geen.
Oordeel: MUST, ontwerpregel.

**C3 Kaartweergave** · M (2) · COULD
Wat: een getekende kaart met teamfiches in plaats van banen.
Waarde: mooier om naar te kijken.
Risico's: zelfde informatie, meer ontwerpwerk per les, slechter leesbaar op een slechte beamer.
Oordeel: COULD, pas als de race werkt.

**C4 Geluid** · M (1) · SHOULD
Wat: korte geluiden bij start, kamer open, laatste minuut en einde; één uitknop; in de rustige modus uit. Eigen of CC0-geluiden, lokaal.
Waarde: ritme en spanning; een klas reageert sneller op geluid dan op beeld.
Risico's: irritant naast een toetslokaal; nooit geluid op leerlingapparaten.
Oordeel: SHOULD, met makkelijke uitknop.

**C5 Viering** · S (0,5) · SHOULD
Wat: 2 seconden confetti bij elke finish, een groter moment als het klasdoel gehaald is.
Waarde: beloning, ook in klasmodus.
Risico's: lange animaties kosten aandacht; respecteer 'minder beweging' (D2).
Oordeel: SHOULD, klein en vrolijk.

**C6 Rustige modus** · S (0,5) · MUST
Wat: één schakelaar: geen ranglijst, geen geluid, rustige animaties, alleen klasvoortgang en timer.
Waarde: voor klassen met faalangst of toetsstress en docenten die geen wedstrijd willen. Dat een ranglijst bij een deel van de leerlingen averechts werkt, moeten de onderzoekslanes onderbouwen.
Risico's: minder energie; dat is de bedoeling.
Oordeel: MUST, goedkoop en beschermt tegen de bekendste schade.

**C7 Openingsscène** · M (1 plus inhoud) · SHOULD
Wat: in de eerste 2 minuten een sms of brief op het bord met één vraag aan de klas; daarna start de race (optioneel in fase 6).
Waarde: de gesimuleerde leerling wil dat er binnen 2 minuten iets gebeurt; Route 18 opent nu met een tabel.
Risico's: inhoud per les met feitencheck, geen echte merknamen, kost 2 minuten lestijd.
Oordeel: SHOULD, na 26 februari, testen in de echte testles.

**C8 Leesbaar op elk digibord** · S (0,5) · MUST
Wat: hoog contrast, letters leesbaar op 8 meter, nooit informatie alleen in kleur, getest op lage resolutie.
Waarde: veel schoolbeamers zijn oud en flets.
Risico's: geen, alleen discipline en een test.
Oordeel: MUST, zonder dit werkt het bord niet.

### D. Leerlingervaring

**D1 Teamnaam uit drie voorstellen** · S (0,5) · SHOULD
Wat: de relay biedt drie namen uit de vaste lijst van 40; het team kiest. Geen vrije tekst.
Waarde: eigenaarschap en plezier zonder filterprobleem.
Risico's: lijst laten checken door een echte docent: geen kwetsende namen, geen merken, niets dat een bijnaam voor een leerling kan worden.
Oordeel: SHOULD, kleine stap boven toewijzen.

**D2 Toegankelijkheidsstand** · M (1,5) · SHOULD
Wat: knop 'makkelijker lezen' in de shell: grotere letters, meer regel- en letterafstand, minder beweging, volledig met toetsenbord, via weergave-instellingen en niet via lesbestanden.
Waarde: helpt bij dyslexie, slechtziendheid en concentratieproblemen; past bij de WCAG-zorg van de gesimuleerde compliance-adviseur.
Risico's: de platformchat moet bevestigen dat dit binnen 'lessen byte-identiek' valt; layout kan breken, dus alle lessen testen.
Oordeel: SHOULD, na die check.

**D3 Voorlezen** · M (2) · COULD
Wat: knop die de huidige vraag voorleest met de spraak van het apparaat.
Waarde: helpt zwakke lezers en nieuwkomers.
Risico's: 15 apparaten tegelijk is lawaai, dus oortjes; stemkwaliteit verschilt; telefoons en Chromebooks hebben al een ingebouwde voorleesfunctie.
Oordeel: COULD; eerst in de docentuitleg zetten hoe die ingebouwde functie aangaat.

**D4 Dyslexielettertype** · S (0,5) · WONT
Wat: een speciaal dyslexiefont als keuze.
Waarde: wordt vaak gevraagd.
Risico's: Nederlands onderzoek (Kuster e.a., 2018, nog te verifiëren) vond geen leesvoordeel van het Dyslexie-font; het suggereert een effect dat we niet kunnen claimen.
Oordeel: WONT; ruimere afstand zit al in D2.

**D5 Kleurenblindveilig** · S (0,5) · MUST
Wat: teamkleur altijd met naam en vorm of patroon; nooit rood tegenover groen als enige verschil. Huidige kleurenlijst controleren met een simulator.
Waarde: in bijna elke klas zit wel een kleurenblinde jongen.
Risico's: geen.
Oordeel: MUST, staat al als eis in fase 2.

**D6 Offline-veerkracht** · M (1, in het basisplan) · MUST
Wat: zonder verbinding speelt het team door; events wachten lokaal en gaan bij herverbinden opnieuw; long-polling als WebSockets geblokkeerd zijn; resultaatcodes als laatste terugval.
Waarde: schoolnetwerken zijn het grootste technische risico.
Risico's: een team dat lang offline was, springt ineens vooruit; rustig tonen.
Oordeel: MUST, fase 3.

**D7 Eén laptop of Chromebook per team** · S (0,5) · MUST
Wat: getest op een beheerde Chromebook en een schoollaptop, niet alleen op telefoons.
Waarde: in het vo geldt sinds 2024 een landelijke afspraak dat telefoons niet in de klas komen tenzij de les ze nodig heeft (te verifiëren). Veel docenten kiezen dan liever laptops.
Risico's: beheerde apparaten blokkeren soms WebSockets of onbekende domeinen; zelfde firewallrisico.
Oordeel: MUST, vooral testwerk.

**D8 Papieren variant met kluiscodes** · M (2) · SHOULD
Wat: teams spelen met de papieren reserve; elke kamer eindigt met een kluiscode die het team intikt op één 'kluislaptop' vooraan of meldt bij de docent. Zo staan papieren teams ook op het bord.
Waarde: werkt zonder apparaten, bij storing en bij streng telefoonbeleid; de gesimuleerde docent noemt storing als grote drempel.
Risico's: de docent mag geen flessenhals worden, vandaar de kluislaptop; alleen score per kamer, de heatmap blijft leeg.
Oordeel: SHOULD, maakt de modus robuust en inclusief.

**D9 Afsluitkaart op eigen scherm** · S (0,5) · SHOULD
Wat: na het einde drie tips uit de les, de bestaande keuzevragen 'leuk' en 'geleerd', en een link naar de 18-check.
Waarde: iets om mee te nemen, zonder dat wij iets bewaren.
Risico's: geen trackingparameters in de link.
Oordeel: SHOULD, klein en nuttig.

**D10 Woordhulp bij moeilijke woorden** · L (3) · COULD [engine]
Wat: tik op 'eigen risico' of 'incasso' voor een uitleg van één zin.
Waarde: vakwoorden blijven lastig, ook in B1; helpt vmbo en nieuwkomers.
Risico's: vraagt markering in de lestekst, dus engine en lesfabriek.
Oordeel: COULD, meenemen in de lesfabriek voor 2027/28.

**D11 Bediening in andere talen** · M (1) · COULD
Wat: shell en bord in het Engels en later andere talen; er is al een branch met Engelse teksten.
Waarde: ISK-klassen en internationale scholen.
Risico's: Engelse shell met Nederlandse les verwart.
Oordeel: COULD, koppelen aan de Engelse lessen.

### E. Inhoud

**E1 Week van het geld en seizoensthema's** · M (1 plus inhoud) · SHOULD
Wat: een themalaag voor het bord (kleuren, openingsscène, klasdoel 'unlock') voor de Week van het geld, volgens onze notities 15 tot 19 maart 2027, thema 'Unlock je geldskills'. Later ook januari (zorgverzekering) en zomer (bijbaan).
Waarde: na 26 februari en na het rapport, dus het natuurlijke lanceermoment; docenten zoeken die week materiaal.
Risico's: data bevestigen; banken doen mee aan die week, wij nemen niets van banken of verzekeraars over; geen claims.
Oordeel: SHOULD, beste lanceermoment.

**E2 Vmbo- en mbo-varianten in de wedstrijd** · S (0,5) · MUST
Wat: de variantkeuze uit de catalogus werkt ook in de wedstrijd; score, kamers, klasdoel en debrief volgen de variant.
Waarde: de gesimuleerde docent ziet in vmbo en mbo het grootste gat; de gesimuleerde leerling wil mbo-situaties centraal.
Risico's: ander aantal kamers per variant; de relay rekent per variant.
Oordeel: MUST, anders is het alleen havo/vwo.

**E3 Docentkaarten per kamer** · M (2 plus toets) · SHOULD
Wat: per kamer kernbegrip, uitleg in twee zinnen, bespreekvraag en veelgemaakte fout, afgeleid uit leerdoelen en les-JSON, met controledatum.
Waarde: voedt B6, B7, B8 en de invallersstand.
Risico's: feitencheck kost tijd of geld; fouten staan groot op het bord.
Oordeel: SHOULD, maakt de docenttools inhoudelijk sterk.

**E4 Lokale hulp in de debrief** · M (1,5) · COULD
Wat: de docent kiest een gemeente; de debrief toont jongerenloket en schuldhulp daar, uit de 18 Hulp-data.
Waarde: concreet, en een haak voor gemeenten.
Risico's: data veroudert; foute schuldinformatie aan minderjarigen is het grootste risico van 18 Hulp; de gemeentenaam gaat nooit naar de server.
Oordeel: COULD, pas als 18 Hulp zijn data onderhoudt.

**E5 Vragenbank voor bonus en eindbaas** · L (3 plus toets) · SHOULD
Wat: per les extra keuzevragen en één slotcasus via een nieuw lesfabriekscript (niet in `src/`), met dezelfde feitencheck als de lessen.
Waarde: zonder deze inhoud bestaan A10 en A11 niet.
Risico's: dit is het echte werk achter de leuke functies; schrijven en checken kost meer dan de code.
Oordeel: SHOULD, begin met drie lessen.

### F. Vormen

**F1 Klas tegen klas binnen school, live** · M (2) · COULD
Wat: twee docenten die tegelijk lesgeven, koppelen hun klassen met een code; elk bord toont beide klasdoelen, geen teamranglijst over klassen heen.
Waarde: de gesimuleerde leerling wil 'tegen een andere klas'; parallelklassen in één uur zijn realistisch.
Risico's: afstemming tussen docenten; ongelijke klassen voelen oneerlijk, dus normaliseren per team.
Oordeel: COULD, testen in een schoolweek (F3).

**F2 Klas tegen klas over scholen heen, anoniem** · L (3) · COULD
Wat: na de les 'jullie klas tegenover andere klassen van hetzelfde niveau deze maand', uit de aggregaten van I1.
Waarde: gevoel van een landelijke uitdaging zonder live koppeling.
Risico's: klasresultaten blijven na de les bestaan, dus 'alles gewist' wordt 'alleen een anoniem totaal blijft'. Nooit schoolnamen of regio's, nooit vmbo tegen vwo, pilotklassen uitgesloten.
Oordeel: COULD, pas na I1 en met akkoord van de projectleider op de privacytekst.

**F3 Schoolbrede uitdagingsweek** · L (3) · COULD
Wat: de decaan maakt een weekcode; alle klassen die week tellen op tot één schooltotaal.
Waarde: past bij het advies van de gesimuleerde docent om per school één leerjaar en één set te kiezen; reden om het in te plannen.
Risico's: opslag over meerdere dagen, gekoppeld aan een school; pas zichtbaar vanaf 3 klassen.
Oordeel: COULD, voor 2027/28 met de stichting.

**F4 Ouderavondmodus** · S (0,5 plus tekst) · COULD
Wat: dezelfde les voor ouders op een mentoravond, met shellteksten voor volwassenen.
Waarde: bereik en mond-tot-mond via decanen.
Risico's: lessen zijn voor jongeren geschreven; ouders zijn niet onze doelgroep.
Oordeel: COULD, alleen op verzoek van een decaan.

**F5 Docententrainingsmodus** · M (1) · SHOULD
Wat: docenten spelen in teams op een studiedag; na elke kamer een tip 'zo begeleid je dit', aan het eind de debrief zoals leerlingen die zien.
Waarde: wie het zelf speelde, gebruikt het eerder; direct gekoppeld aan de KPI van de gesimuleerde docent herhaalgebruik.
Risico's: docenten zijn kritisch publiek; tips moeten kloppen.
Oordeel: SHOULD, goedkoopste adoptiemotor.

**F6 Thuis- of open wedstrijd** · L (4) · WONT
Wat: thuis spelen of een open landelijke ranglijst.
Waarde: bereik.
Risico's: geen docent, geen lesmoment; vraagt accounts, opslag en moderatie; misbruik van een publieke ranglijst.
Oordeel: WONT, botst met alle harde grenzen.

### G. Veiligheid

**G1 Geen vrije tekst, ook in nieuwe functies** · S (0,5) · MUST
Wat: elk nieuw berichttype (stemmen, naamkeuze, kluiscodes) via de whitelist in `protocol.js`, alleen id's en getallen; een test faalt bij elk tekstveld van een leerling.
Waarde: de privacybelofte rust hierop.
Risico's: geen.
Oordeel: MUST, harde grens.

**G2 Klas op slot na start** · S (0,5) · MUST
Wat: na start komen nieuwe teams alleen binnen als de docent ze toelaat ('1 team wacht').
Waarde: niemand doet thuis of uit een andere klas mee met de code.
Risico's: laatkomers wachten even.
Oordeel: MUST, goedkope bescherming.

**G3 Rate limits, ook bij joinen** · S (0,5) · MUST
Wat: maximum berichten per seconde per verbinding en maximum mislukte pogingen per klascode, in het geheugen, zonder IP-opslag.
Waarde: stopt code raden, spam en een eindeloze lus die het gratis plan opmaakt.
Risico's: een klas zit vaak achter één schoolrouter; limiet per klascode, niet per IP.
Oordeel: MUST, beschermt ook de gratis limieten.

**G4 Gokrem na fout antwoord** · S (0,5) · COULD
Wat: na een fout antwoord legt de shell 10 seconden 'Lees de vraag nog eens' over de les.
Waarde: remt a, b, c, d klikken.
Risico's: de score maakt gokken al onaantrekkelijk; extra rem frustreert zwakke lezers.
Oordeel: COULD, alleen bij veel gokgedrag in de testles.

**G5 Antwoorden schudden per team** · L (3) · WONT [engine]
Wat: opties per team in een andere volgorde.
Waarde: minder afkijken tussen teams.
Risico's: engine-wijziging; overleggen tussen teams is ook leren en de docent ziet het; B6 werkt slechter.
Oordeel: WONT, duurder dan het probleem.

**G6 Emoji of reacties naar het bord** · S (0,5) · WONT
Wat: teams sturen een emoji uit een vaste lijst naar het bord.
Waarde: sfeer.
Risico's: ook een vaste lijst is een pestkanaal op het grootste scherm ('duim omlaag' naar een team); spam; afleiding.
Oordeel: WONT, het bord is van de docent.

### H. Data

**H1 Nooit-opslaan-lijst als test** · S (0,5) · MUST
Wat: één lijst in code en privacytekst: nooit IP-adressen, user-agents, framelogs, namen, vrije tekst, apparaat-id's of locatie. Een test leest na een botles alle opgeslagen sleutels en faalt bij alles buiten de toegestane lijst.
Waarde: maakt 'geen leerlinggegevens' controleerbaar in plaats van een slogan (gesimuleerde compliance-adviseur).
Risico's: Cloudflare logt mogelijk zelf verzoeken op platformniveau; eerlijk vermelden.
Oordeel: MUST, goedkoop en overtuigend.

**H2 Wissen plus knop 'nu wissen'** · S (0,5) · MUST
Wat: automatisch wissen 10 minuten na einde en hard na 12 uur (staat al in `protocol.js`), plus een knop om meteen te wissen.
Waarde: de docent bepaalt het zelf; sterk verhaal voor scholen.
Risico's: daarna geen klasrapport (B8) meer; vooraf waarschuwen.
Oordeel: MUST.

**H3 Geen externe scripts, fonts of analytics** · S (0,5) · MUST
Wat: lettertypen, geluiden en beelden lokaal; geen CDN, Google Fonts of statistiekscripts; test op externe verzoeken.
Waarde: geen tracking via de achterdeur.
Risico's: geen.
Oordeel: MUST.

**H4 Privacyscherm van één pagina** · S (0,5) · MUST
Wat: voor docent en ouders: wat de relay ziet, hoe lang, waar (EU), wie (Cloudflare als verwerker), wat nooit (fase 4).
Waarde: uitleg vóór iemand erom vraagt.
Risico's: elke nieuwe functie (I1, F2, F3) moet de pagina bijwerken.
Oordeel: MUST.

### I. Meting

**I1 Anonieme klasaggregaten** · M (2) · SHOULD
Wat: alleen als de docent het aanvinkt, één regel per les: les, variant, teams als bandbreedte, percentage goed per kamer, hints, percentage klaar, duur, week, opgetelde 'leuk' en 'geleerd'. Geen teamregels, niets onder 3 teams, apart van de pilotmeting, `backend/` onaangeroerd.
Waarde: we zien welke vragen overal misgaan en verbeteren lessen, zonder één leerlinggegeven.
Risico's: nieuwe opslag op het gratis account en dus een nieuwe zin in de privacytekst; nooit mengen met de pilotdata; geen effectconclusies.
Oordeel: SHOULD, na 26 februari en met akkoord van de projectleider.

**I2 Drie docentvragen na de les** · S (0,5) · SHOULD
Wat: drie keuzevragen na de debrief (moeite, weer doen, wat schrapt u), zoals de gesimuleerde docent voorstelt; gaat mee in I1.
Waarde: meet herhaalgebruik, de belangrijkste KPI van de gesimuleerde docent.
Risico's: wordt weggeklikt; maximaal 15 seconden.
Oordeel: SHOULD.

**I3 Betrouwbaarheidstellers** · S (0,5) · SHOULD
Wat: alleen aantallen per les: herverbindingen, long-polling, mislukte frames; gaat mee in I1, zonder IP of netwerknaam.
Waarde: laat zien of firewalls het probleem zijn.
Risico's: geen, zolang het tellers blijven.
Oordeel: SHOULD.

**I4 Effectvergelijking wedstrijd tegen gewone les** · M (2) · WONT
Wat: dezelfde les met en zonder wedstrijd vergelijken op check-scores.
Waarde: zou laten zien of de wedstrijd helpt.
Risico's: geen onderzoeksopzet, kleine en ongelijke klassen; verleidt tot een effectclaim en raakt de zuiverheid van de pilot.
Oordeel: WONT nu; als onderzoeksvraag naar de onderzoekslane voor 2027/28.

## 3. Wat dit samen betekent

**Golf 1, kern v2 (februari, niet-gemeten lessen, circa 20 dagen).** Basisplan fasen 0 tot 5 plus A2, B1, B3 tot B7, B10, B12, C2, C6, C8, D5, D7, E2, G1 tot G3 en H1 tot H4. Eerst de docentregie (B5, B3, B6, B7), want die maakt van een quiz een les; dan klas tegen de klok (A2, C6); dan de rest.

**Golf 2, na 26 februari richting Week van het geld (circa 28 dagen plus inhoud).** E1 als lanceermoment; A6, A9, A11, B2, B8, B9, C4, C5, C7, D1, D2, D8, D9, F5, I1 tot I3; daarna A10 met E3 en E5 voor drie lessen. Het knelpunt is de inhoud en de feitencheck, niet de code: plan die vóór de bouw.

**Golf 3, nieuwe lessen via de lesfabriek (2027/28).** A13, D10 en misschien A4, alleen als docenten erom vragen.

**Bewust niet:** power-ups, hint-tokens, inhaalbonus, emoji, antwoorden schudden, open wedstrijd, dyslexiefont, effectvergelijking. Ze maken de modus groter, niet beter, en drie ervan spreken de les zelf tegen.

**Gratis plan.** Bijna alles hergebruikt bestaande events. Extra verkeer alleen bij A10 (stemmen), B11 (extra verbinding), I1 en F2 (één schrijfactie per les): ruim binnen de schatting van circa 500 klassen per dag.

## 4. Open punten voor de projectleider en de testles

1. Akkoord dat golf 1 groeit van 6,5 naar circa 20 dagen, met docentregie vóór extra spelmechaniek.
2. Akkoord op klas tegen de klok als standaard bij invallers en rustige modus, met de race als keuze.
3. I1, F2 en F3 veranderen 'alles gewist na de les' in 'alleen anonieme totalen blijven': zijn ja en een nieuwe privacytekst nodig.
4. Platformchat: valt D2 (weergave-instellingen op het iframe) binnen 'lessen byte-identiek'?
5. In de echte testles van februari kijken (zonder leerlingdata): gebruikt de docent pauze en uitlichten, zitten snelle teams stil, wordt er gegokt, en hoe reageert de klas op race tegenover klasdoel. Tot dan zijn de wensen van de gesimuleerde leerling hypotheses.
6. Data van de Week van het geld 2027 bevestigen.

## Bronnen

- Ditch That Textbook, vergelijking Kahoot, Quizizz, Quizlet Live, Blooket en Gimkit (gelezen 12 december 2026): https://ditchthattextbook.com/gameshow
- Eigen bestanden: `wedstrijdmodus-v2/CONTEXT.md`; `team/summit/groot-bouwproject.md` en drie bestanden met gesimuleerde perspectieven (leerling, onderwijs, compliance); op origin/main `platform/core/protocol.js`, `relay-core.js`, `platform/catalog.json` en de leerdoelen in de lesfabriek (alleen gelezen).
- Week van het geld 2027: uit eigen notities in `reports/`, niet opnieuw gecontroleerd.
- Nog te verifiëren door de onderzoekslanes: de telefoonafspraak in het vo sinds 2024; Kuster e.a. (2018) over het Dyslexie-font; onderzoek naar ranglijsten en zwakkere leerlingen (een artikel daarover weigerde automatische toegang).
