# Stemscript: de opening en de vier briefings van het klasbord

Gemaakt door `stem.py script` uit de lesdata en het draaiboek. Niet met de hand wijzigen: pas `lesdata/cycli.json` of `video/storyboard.py` aan en maak dit bestand opnieuw.

## Opnemen

- Eén opname per blok hieronder, dus vijf bestanden. Namen: `opening`, `briefing-1`, `briefing-2`, `briefing-3`, `briefing-4`.
- Formaat: wav of m4a, zoals de telefoon of laptop het opneemt. Mono of stereo maakt niet uit. Muziek of effecten: nee.
- Lees rustig, alsof je het een klasgenoot uitlegt. Elk blok duurt 60 tot 75 seconden.
- **Eén regel is één adem. Wees na elke regel één tel stil** (ongeveer 0,6 seconde). Daar vindt het script de tijden mee. Binnen een regel lees je gewoon door.
- Staat er *(het bord wacht)*? Lees gewoon door na die ene tel. Het bord zet het geluid daar zelf stil.
- Een regel fout? Wees drie tellen stil en begin het hele blok opnieuw. Knippen in een opname mag ook.
- Stille kamer, telefoon op een hand afstand, niet op tafel. Hang jassen of een deken om je heen tegen galm.
- Zeg geen eigen naam, school of klas. Het bestand komt in een openbare repo; vraag vooraf of dat mag, bij wie onder de 16 is ook aan een ouder.

Zo zeg je het: 1 februari is "een februari", mbo 4 is "mbo vier", 1 euro 95 is "een euro vijfennegentig", numerus fixus is "nuumerus fiksus", DigiD is "die-gie-dee".

## Daarna

```
python3 tools/structuur-proef/stem.py meet <map met de opnames>   # mp3 in route-18-cycli/stem/, tijden in lesdata/stem.json
python3 tools/structuur-proef/maak_bord.py                        # zet de tijden op het klasbord
python3 tools/structuur-proef/stem.py controle
```

Zonder deze bestanden, of als het geluid niet speelt, toont het bord dezelfde zinnen als stille tekst en drukt de docent op spatie.

## Opening: Kai is net 18

Bestand `opening` · 13 regels · 151 woorden · rustig gelezen ongeveer 75 seconden

1. Kai is net 18. Op de rekening staat 500 euro. Jullie kiezen voor Kai.
2. Je pakket wacht. Betaal 1 euro 95 via deze link. Betalen? *(het bord wacht: de klas steekt vingers op)*
3. Nep. Wie betaalt, kan een oplichter toegang geven tot de rekening.
4. Mag er duizend euro via jouw rekening? Jij houdt 100 euro. Doen? *(het bord wacht: de klas steekt vingers op)*
5. Dan ben je geldezel. Dat is strafbaar, en ze kunnen het geld van jou terugeisen.
6. Geef me je DigiD. Dan regel ik alles. Geven? *(het bord wacht: de klas steekt vingers op)*
7. Zelfs thuis niet. Je DigiD geef je aan niemand. Iemand machtigen kan wel.
8. U vergat 25 euro. Betaal binnen 14 dagen. Betalen? *(het bord wacht: de klas steekt vingers op)*
9. Ja, deze is echt. Je hebt 14 dagen. Daarna mag er 40 euro bij.
10. Dit waren er vier. De decaan heeft een hele berg.
11. Vandaag krijgen jullie hem klein. Jullie zijn de decaan: vier zaken, vier sloten, één kast.
12. Let op drie dingen. Je diploma, je datum en je eerste stap.
13. Schermen open! Eerst een paar vragen.

## Briefing 1: De routekaart

Bestand `briefing-1` · 19 regels · 145 woorden · rustig gelezen ongeveer 74 seconden

1. Lina kiest een route die niet kan. Hoeveel tijd kan dat kosten? *(het bord wacht: de klas roept een bod)*
2. Dat kan een jaar zijn.
3. Drie soorten opleidingen: mbo, hbo en universiteit.
4. Hbo en universiteit geven een bachelor.
5. Geen soort is beter.
6. Welke deur opent jouw diploma?
7. Met havo: mbo en hbo.
8. Met vwo: alle drie.
9. Met mbo 4: het hbo.
10. Gok eerst. Noor doet havo. Kan ze ooit naar de universiteit?
11. Eén vinger: nee, nooit. Twee vingers: ja, via een omweg. *(het bord wacht: vingers op, en de gok op de laptop)*
12. Het is twee.
13. Koos je 1? Meteen kan het niet, maar er is een omweg.
14. Noor haalt haar havodiploma en begint aan een hbo-bachelor.
15. Ze haalt haar propedeuse: het hele eerste jaar.
16. Dan kan de universiteit soms, vaak met extra vakken.
17. 21 of ouder, zonder het juiste diploma? Soms kan een toelatingsonderzoek.
18. Dit neem je mee: soms is er een omweg.
19. Jullie missie. Vraag steeds: welk diploma, welke soort, welke regel?

## Briefing 2: Het archief

Bestand `briefing-2` · 18 regels · 147 woorden · rustig gelezen ongeveer 75 seconden

1. Fenna stopt op 1 juli. Hoeveel basisbeurs moet ze misschien terugbetalen? *(het bord wacht: de klas roept een bod)*
2. Tien maanden basisbeurs.
3. Prestatiebeurs: je basisbeurs, je aanvullende beurs en je reisproduct.
4. Diploma binnen tien jaar? Dan wordt het een gift.
5. Gok eerst. Fenna twijfelt in december. Maakt het voor haar geld uit wanneer ze stopt?
6. Eén vinger: nee. Twee vingers: ja. *(het bord wacht: vingers op, en de gok op de laptop)*
7. Het is twee.
8. Koos je 1? Voor een lening klopt dat, voor je beurs niet.
9. Stop je in jaar 1? Met drie punten wordt je beurs een gift.
10. Eén: nog nooit prestatiebeurs voor hbo of universiteit.
11. Twee: je studiefinanciering stopt vóór 1 februari.
12. Drie: dit studiejaar niet opnieuw prestatiebeurs.
13. Lotte stopt per 1 maart: te laat.
14. Stopt Fenna nu? Dan kan de regel gelden.
15. Een lening betaal je altijd terug.
16. Zet zelf je studiefinanciering en reisproduct stop.
17. Dit neem je mee: praat er vroeg over, vóór 1 februari.
18. Jullie missie: check de drie punten.

## Briefing 3: De deadlines

Bestand `briefing-3` · 15 regels · 145 woorden · rustig gelezen ongeveer 74 seconden

1. Ravi mist de laatste dag voor Fysiotherapie. Vanaf wanneer kan hij weer aanmelden? *(het bord wacht: de klas roept een bod)*
2. 1 oktober. Eén dag te laat kost hem een jaar.
3. Gok eerst. Yara meldt zich op 1 mei aan voor het mbo. Te laat?
4. Eén vinger: ja, te laat. Twee vingers: nee, op tijd. *(het bord wacht: vingers op, en de gok op de laptop)*
5. Het is één.
6. Koos je 2? 1 mei is voor hbo en universiteit. Mbo is eerder.
7. 15 januari: numerus fixus, dus een vast aantal plekken. Via Studielink.
8. 1 april: mbo. Bij de mbo-school zelf.
9. 1 mei: andere bachelors, via Studielink. Met selectie soms eerder.
10. Noor wil Informatica op de universiteit.
11. Een bachelor. Numerus fixus? Daar niet.
12. Dus via Studielink, uiterlijk 1 mei.
13. Te laat? Dan heb je meestal geen recht meer op toelating. Bel snel: soms kan het nog.
14. Dit neem je mee: eerst de soort, dan de datum.
15. Jullie missie: zet elke aanmelding op de goede datum.

## Briefing 4: De spijtbalie

Bestand `briefing-4` · 13 regels · 139 woorden · rustig gelezen ongeveer 70 seconden

1. Vier studenten kozen zonder te kijken. Wat kost één verkeerd jaar aan collegegeld? *(het bord wacht: de klas roept een bod)*
2. Per student. En een jaar van hun leven.
3. Gok eerst. Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?
4. Eén vinger: een meeloopdag. Twee vingers: een open dag. *(het bord wacht: vingers op, en de gok op de laptop)*
5. Het is één.
6. Koos je 2? Op een open dag kijk je rond. Je volgt geen gewone les.
7. Drie manieren.
8. Open dag: de hele school is open. Je kijkt breed rond.
9. Meeloopdag: je loopt meestal een gewone lesdag mee met een student.
10. Proefstuderen: een minicollege en een opdracht, met andere scholieren. Geen gewone les.
11. Meelopen of proefstuderen? Meestal meld je je vooraf aan. Een open dag? Kijk of dat moet.
12. Dit neem je mee: eerst één dag kijken, dan pas een jaar kiezen.
13. Jullie missie: vier studenten hebben spijt. Welke dag had dat voorkomen?
