# Briefings zaak 2 tot 4: draaiboek en script (concept, zonder stem)

Structuurproef "Gok, kijk, doe" (concept-afwijking 13), 20 december 2026. Klasvideo op het bord, vóór elke missie op de laptop. Zelfde vorm en regels als `zaak1-script.md`: taal B1, je-vorm, korte zinnen, geen gedachtestreepjes, elke zin uit de bron van de zaak.

Bron van elke zin: de zaak in `tools/lesfabriek/src/lesdata/route-18-cycli.json` (gelijk aan v1.3: documenten, regels, `remember`, `v13.example`, en het blok `_bron` met de citaten van DUO, Rijksoverheid en Studiekeuze123, gelezen 19 december 2026). De kolom Beeld en bron noemt per blok de regel of het document. Er staat geen feit in dat niet al in de zaak staat. Twee rekensommen zijn nagerekend: 1 mei 2027 is een zaterdag; 9 en 16 maart 2027 zijn dinsdagen.

Controle: `video/check_script.py` (0 woordgroepen van 5 woorden uit een checkvraag, 0 zinnen uit de blokkadelijst van `checkoverlap.py`, 0 streepjes) over alle vier de briefings.

"Dit neem je mee" in elke video komt uit de lesdata (`cycli.missions[i].sum`): hetzelfde bord als de kaart Terugkijken op de laptop.

## Stem (wacht op het besluit van Olivier over ElevenLabs)

Klaar voor ElevenLabs, maar niet gemaakt. Per briefing één bestand per blok in `$E18_PROEF_OUT/stem/briefing-zaakN/` (`Z1.mp3` enzovoort; de namen staan per briefing hieronder), dan `python3 video/bouw.py zaakN`: de montage schuift mee met de echte duur, de piepjes verdwijnen, de stem gaat op -16 LUFS. Tekst voor de stem: de kolom Tekst voor de stem (getallen uitgeschreven, zoals "één februari", "zaak twee"); anders de stemtekst zelf. Instellingen zoals briefing 1 en de klasvideo v1.2: stem Okafor of Daan, `eleven_multilingual_v2`, stabiliteit 0,40, stijl 0,35, snelheid 1,0 tot 1,08. Na het blok Gok eerst blijft de pauze van 5,5 s (aftellen) staan. Tekens per take, alle vier: zie `check_script.py` (5.126).

Zonder stem werkt de les ook: de ondertitels staan in beeld, en op het bord kan de docent Voorlezen kiezen (het bord toont dan de titel, de gok met aftellen, het antwoord, Dit neem je mee en de missie; de docent leest `route-18-cycli/voorleesscript.html` voor).

## Briefing 2 · z2-beginnen · briefing-zaak2

Duur 2:00 (geschat met 2,5 woorden per seconde, plus 5,5 s aftellen bij Gok eerst en 1,1 s stilte na de onthulling). 258 woorden, 1450 tekens voor de stem, 9 stembestanden (`Z1.mp3`, `Z2.mp3`, `Z3.mp3`, `Z4.mp3`, `Z5.mp3`, `Z6.mp3`, `Z7.mp3`, `Z8.mp3`, `Z9.mp3`).

Gok eerst: "Fenna twijfelt in december. Maakt het voor haar geld uit wanneer ze stopt?" 1: nee, maakt niet uit · 2: ja, dat maakt uit · goed: 2. Missie daarna: 240 s (Veeg 5 kaartjes, Antwoord Fenna, Turbo: Turbo: pas op voor deze mail).

| Blok | Tijd | Stem (B1, ook de ondertitel) | Tekst voor de stem (als die anders is) | Beeld en bron |
|---|---|---|---|---|
| Z1 | 0:00 | Zaak 2: het archief. Oud-leerlingen twijfelen in jaar 1. Wat kost stoppen? Dat leer je nu. | Zaak twee: het archief. Oud-leerlingen twijfelen in jaar één. Wat kost stoppen? Dat leer je nu. | Opening: zaak 2, het verhaal (archief van oud-leerlingen), wat er komt |
| Z2 | 0:07 | Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct samen. Haal je binnen tien jaar een diploma? Dan wordt het een gift. Een gift is geld dat je niet terugbetaalt. | (gelijk) | Voortraining: prestatiebeurs en gift. Bron: infoblad.plain (duoGift, duoEerstejaars) |
| Z3 | 0:22 | Gok eerst. Fenna zit in jaar 1 en twijfelt. Het is december. Ze wil tot de zomer wachten met stoppen. Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja. Steek je vingers op! | Gok eerst. Fenna zit in jaar één en twijfelt. Het is december. Ze wil tot de zomer wachten met stoppen. Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja. Steek je vingers op! | Gok eerst (misvatting: wanneer je stopt maakt niet uit). Niets wordt verstuurd of geteld |
| Z4 | 0:44 | Het is twee. | (gelijk) | Onthulling |
| Z5 | 0:46 | Stop je in jaar 1, en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar toch een gift. Eén: je kreeg nog nooit prestatiebeurs voor hbo of universiteit. Twee: je studiefinanciering stopt vóór 1 februari. Drie: je krijgt in hetzelfde studiejaar niet opnieuw prestatiebeurs. | Stop je in jaar één, en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar toch een gift. Eén: je kreeg nog nooit prestatiebeurs voor hbo of universiteit. Twee: je studiefinanciering stopt vóór één februari. Drie: je krijgt in hetzelfde studiejaar niet opnieuw prestatiebeurs. | De regel als lijst met drie punten. Bron: infoblad b2 tot b5 (duoEerstejaars, skFeb, wsf510) |
| Z6 | 1:06 | Kijk naar Lotte. Jaar 1, voor het eerst prestatiebeurs. Haar studiefinanciering stopt per 1 maart: na 1 februari. Eén punt is genoeg: de regel geldt niet. En Fenna? Stopt ze nu, dan kan de regel nog gelden. Wacht ze tot de zomer, dan is het te laat. | Kijk naar Lotte. Jaar 1, voor het eerst prestatiebeurs. Haar studiefinanciering stopt per één maart: na één februari. Eén punt is genoeg: de regel geldt niet. En Fenna? Stopt ze nu, dan kan de regel nog gelden. Wacht ze tot de zomer, dan is het te laat. | Uitgewerkt voorbeeld Lotte (z2a.example) op het studiejaar, en de gok van Fenna. Studiejaar 1 september tot en met 31 augustus (duoEerstejaars) |
| Z7 | 1:26 | Let op: een lening betaal je altijd terug. Stop je? Zet dan zelf je studiefinanciering stop in Mijn DUO, en je reisproduct bij een ophaalautomaat. | (gelijk) | Lening altijd terug (infoblad b6), zelf stopzetten (duoEerstejaars, duoStoppen) |
| Z8 | 1:37 | Dit neem je mee: twijfel je in jaar 1? Praat er vroeg over. Vóór 1 februari stoppen kan geld schelen, als de drie punten kloppen. En een negatief bsa? Een andere opleiding mag meestal wel. | Dit neem je mee: twijfel je in jaar één? Praat er vroeg over. Vóór één februari stoppen kan geld schelen, als de drie punten kloppen. En een negatief bsa? Een andere opleiding mag meestal wel. | Samenvatting (remember van zaak 2, met bsa uit de OER). Ook de kaart Terugkijken |
| Z9 | 1:52 | Jouw missie: check vijf kaartjes met de drie punten. Je hebt vier minuten. Open zaak 2. | Jouw missie: check vijf kaartjes met de drie punten. Je hebt vier minuten. Open zaak twee. | Overdracht naar de laptop |

## Briefing 3 · z3-aanmelden · briefing-zaak3

Duur 1:47 (geschat met 2,5 woorden per seconde, plus 5,5 s aftellen bij Gok eerst en 1,1 s stilte na de onthulling). 225 woorden, 1224 tekens voor de stem, 9 stembestanden (`Z1.mp3`, `Z2.mp3`, `Z3.mp3`, `Z4.mp3`, `Z5.mp3`, `Z6.mp3`, `Z7.mp3`, `Z8.mp3`, `Z9.mp3`).

Gok eerst: "Yara wil naar het mbo. Ze meldt zich op 1 mei aan. Is ze dan te laat?" 1: ja, te laat · 2: nee, op tijd · goed: 1. Missie daarna: 210 s (Kalender, Lina's lijst, Turbo: Turbo: Sami is te laat).

| Blok | Tijd | Stem (B1, ook de ondertitel) | Tekst voor de stem (als die anders is) | Beeld en bron |
|---|---|---|---|---|
| Z1 | 0:00 | Zaak 3: de deadlines. Vrijdag sluit de eerste aanmelding. Wanneer meld jij je aan, en waar? | Zaak drie: de deadlines. Vrijdag sluit de eerste aanmelding. Wanneer meld jij je aan, en waar? | Opening: zaak 3 |
| Z2 | 0:07 | Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan, via Studielink. Is ze dan te laat? Eén vinger: ja, te laat. Twee vingers: nee, op tijd. Steek je vingers op! | Gok eerst. Yara wil naar het mbo. Ze meldt zich op één mei aan, via Studielink. Is ze dan te laat? Eén vinger: ja, te laat. Twee vingers: nee, op tijd. Steek je vingers op! | Gok eerst (misvatting: alles gaat via Studielink tot 1 mei) |
| Z3 | 0:28 | Het is één. | (gelijk) | Onthulling |
| Z4 | 0:31 | Er zijn drie data. 15 januari: een opleiding met een numerus fixus, dus met een vast aantal plekken. Via Studielink. 1 april: een mbo-opleiding. Je meldt je aan bij de mbo-school zelf. 1 mei: een andere bachelor, via Studielink. Met selectie is het soms eerder. Yara wil naar het mbo. Op 1 mei is ze te laat: haar datum is 1 april. | Er zijn drie data. Vijftien januari: een opleiding met een numerus fixus, dus met een vast aantal plekken. Via Studielink. Eén april: een mbo-opleiding. Je meldt je aan bij de mbo-school zelf. Eén mei: een andere bachelor, via Studielink. Met selectie is het soms eerder. Yara wil naar het mbo. Op één mei is ze te laat: haar datum is één april. | Regels r1 tot r3 op een tijdlijn, de gok van Yara terug. Bron: roFixus, roMboAanmelden, roDeadline, skAanmelden |
| Z5 | 0:57 | Zo pak je het aan. Noor wil Informatica aan de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk 1 mei. | Zo pak je het aan. Noor wil Informatica aan de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk één mei. | Uitgewerkt voorbeeld (v13.example van zaak 3). Een numerus fixus verschilt per school (note van zaak 3) |
| Z6 | 1:09 | Te laat? Dan heb je meestal geen recht meer op toelating. De opleiding mag je weigeren. Bel snel: soms kan het nog. | (gelijk) | Regel r4 (roAanmelden, roDeadline) |
| Z7 | 1:19 | Let op: 1 mei 2027 is een zaterdag. Meld je dus liever uiterlijk vrijdag 30 april aan. | Let op: één mei tweeduizend zevenentwintig is een zaterdag. Meld je dus liever uiterlijk vrijdag dertig april aan. | remember van zaak 3 (nagerekend: zaterdag) |
| Z8 | 1:26 | Dit neem je mee: welke soort is het, en is er een numerus fixus? Dan weet je je datum. Zet hem in je agenda. | (gelijk) | Samenvatting (remember van zaak 3). Ook de kaart Terugkijken |
| Z9 | 1:37 | Jouw missie: zet elke aanmelding op de goede datum. Je hebt drie en een halve minuut. Open zaak 3. | Jouw missie: zet elke aanmelding op de goede datum. Je hebt drie en een halve minuut. Open zaak drie. | Overdracht naar de laptop |

## Briefing 4 · z4-kijken · briefing-zaak4

Duur 1:37 (geschat met 2,5 woorden per seconde, plus 5,5 s aftellen bij Gok eerst en 1,1 s stilte na de onthulling). 203 woorden, 1128 tekens voor de stem, 8 stembestanden (`Z1.mp3`, `Z2.mp3`, `Z3.mp3`, `Z4.mp3`, `Z5.mp3`, `Z6.mp3`, `Z7.mp3`, `Z8.mp3`).

Gok eerst: "Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?" 1: een meeloopdag · 2: een open dag · goed: 1. Missie daarna: 180 s (Kies 4 keer, Schuif, Turbo: Turbo: 2 fouten op de flyer).

| Blok | Tijd | Stem (B1, ook de ondertitel) | Tekst voor de stem (als die anders is) | Beeld en bron |
|---|---|---|---|---|
| Z1 | 0:00 | Zaak 4: kijken en proeven. Zelf kijken helpt je kiezen. Maar hoe doe je dat? | Zaak vier: kijken en proeven. Zelf kijken helpt je kiezen. Maar hoe doe je dat? | Opening: zaak 4 |
| Z2 | 0:07 | Gok eerst. Lina weet welke opleiding ze wil. Ze wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze? Eén vinger: een meeloopdag. Twee vingers: een open dag. Steek je vingers op! | (gelijk) | Gok eerst (misvatting: op een open dag loop je een lesdag mee) |
| Z3 | 0:27 | Het is één. | (gelijk) | Onthulling |
| Z4 | 0:30 | Er zijn drie manieren. Een open dag: de hele school is open. Je kijkt breed rond bij allerlei opleidingen, en je praat met studenten en docenten. Een meeloopdag: je loopt meestal een gewone lesdag mee met een student, in de echte lessen. Proefstuderen: je volgt een minicollege, een korte les, en maakt een opdracht. Samen met andere scholieren, dus geen gewone les. Lina wil de echte lessen zien. Dus een meeloopdag. | (gelijk) | De drie manieren uit de kieswijzer (w1 tot w3; skActiviteiten, skProefstuderen), de gok van Lina terug |
| Z5 | 1:00 | Zo kies je. Wat wil je weten? Breed kijken: een open dag. Een gewone lesdag: een meeloopdag. De stof testen, niet in een echte les: proefstuderen. | (gelijk) | De keuze als vraag (v13.example van zaak 4, z4a.explain) |
| Z6 | 1:12 | Voor meelopen en proefstuderen meld je je meestal vooraf aan. Kijk ook bij een open dag of aanmelden moet. | (gelijk) | Kieswijzer w4; open dag: feitencheck 23 december 2026, Studiekeuze123: "Heb je een open dag gevonden? Meld je dan aan" |
| Z7 | 1:20 | Dit neem je mee: kies één dag om te kijken, en zet hem in je agenda. | (gelijk) | Samenvatting (remember van zaak 4). Ook de kaart Terugkijken |
| Z8 | 1:27 | Jouw missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. Je hebt drie minuten. Open zaak 4. | Jouw missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. Je hebt drie minuten. Open zaak vier. | Overdracht naar de laptop |
