# Briefing zaak 1 "De routekaart": draaiboek en script (concept, zonder stem)

Structuurproef "Gok, kijk, doe" (verkenning van 20 december 2026). Klasvideo op het bord, na de startcheck, vóór missie 1 op de laptop. Duur 2:03 (geschat met 2,5 woorden per seconde, plus 5,5 seconden aftellen bij Gok eerst en 1,1 seconde stilte na de onthulling). Taal B1, je-vorm, korte zinnen. Geen gedachtestreepjes. 265 woorden, 1.443 tekens voor de stem, 9 stembestanden.

Bron van elke zin: zaak 1 van `tools/lesfabriek/src/lesdata/route-18.json` (regels r1 tot r5, de kaart met `plain` en `note`, `remember`, de vragen z1a en z1b en het blok `_bron` met de citaten van Studiekeuze123 en Rijksoverheid). Er staat geen feit in dat niet al in zaak 1 staat. Controle: `video/check_script.py` (0 woordgroepen van 5 woorden uit een checkvraag, 0 zinnen uit de blokkadelijst, 0 streepjes).

## Script en beeld per blok

| Blok | Tijd (geschat) | Stem | Beeld (alle tekst in beeld) | Geluid (tijdelijk) | Bron |
|---|---|---|---|---|---|
| Z1 | 0:00 | Zaak 1: de routekaart. In de inbox van mevrouw Bakker staan vragen over routes. Wie mag waarheen na school? Dat leer je nu. Daarna los je het zelf op. | Titel "ZAAK 1 VAN 4 · DE ROUTEKAART · Wie mag waarheen na school?" met de archiefkast en vier sloten. Deur DECAAN met bordje "Deze week op cursus", inbox met teller 1, 2, 3. "WIE MAG WAARHEEN?", "2 MINUTEN KIJKEN", "DAN JIJ". | klap, zwiep, ping x3, klap | `intro` van zaak 1 (verhaal, verzonnen) |
| Z2 | 0:13 | Na school zijn er drie soorten opleidingen. Het mbo. Het hbo. En de universiteit, ook wel wo. Hbo en universiteit geven een bachelor. Let op: dit is geen ladder. Geen soort is beter dan een andere. | Drie deuren naast elkaar, even hoog: MBO, HBO, UNIVERSITEIT (wo). Een haak onder HBO en UNIVERSITEIT met "BACHELOR". Stempel "GEEN LADDER". | tik x3, zwiep, stempel | `kaart` (soorten), `kaart.plain` ("Bachelor: een opleiding op hbo of universiteit. Wo: de universiteit."), `kaart.note` ("De volgorde zegt niets over goed of beter.") |
| Z3 | 0:28 | Welke deur gaat open? Dat hangt af van je diploma. Met havo mag je naar het mbo en het hbo. Met vwo staan alle drie open. En met een mbo 4-diploma mag je naar het hbo. | Drie kleine deuren rechts. Links schuift een diploma in: HAVO, dan VWO, dan MBO 4. Gele pijlen naar de deuren die opengaan; die deuren zwaaien open met "OPEN", de andere worden grijs. | zwiep, slot x3 | r1, r2, r3 (bronnen roDiplomas, kmHavoVwo, roMboNiveaus) |
| Z4 | 0:44 | Gok eerst. Noor heeft straks havo. Ze wil later naar de universiteit. Kan dat ooit? Eén vinger: nee, nooit. Twee vingers: ja, via een omweg. Steek je vingers op! | "GOK EERST". Vraag: "Noor heeft straks havo. Kan ze ooit naar de universiteit?" Cirkel 1 "nee, nooit", cirkel 2 "ja, via een omweg". Na de stem 5,5 s: 3, 2, 1, "VINGERS OP!" | klap, tiktak | Fabel t2 van zaak 1 ("Havo en dan de uni? Dat kan nooit.") als gok |
| Z5 | 1:02 | Het is twee. | Cirkel 2 licht op met ✓, cirkel 1 wordt grijs met ✗. Daarna 1,1 s stilte. | ding | |
| Z5b | 1:05 | Noor kan niet meteen naar de universiteit. Maar er is een omweg. Stap 1: Noor haalt haar havodiploma. Stap 2: ze begint aan een hbo-bachelor. Stap 3: ze haalt haar propedeuse. Dat is het eerste jaar van haar hbo-bachelor, helemaal gehaald. Dan kan ze soms naar de universiteit, vaak met extra vakken. Soms, dus niet altijd. Vraag het vooraf na bij de universiteit. | "DE OMWEG VAN NOOR": een rode boog havo naar universiteit met "✗ NIET METEEN". Een lijn met vier punten: JUNI "havodiploma", SEPTEMBER "begin aan een hbo-bachelor", NA JAAR 1 "propedeuse gehaald", DAARNA "universiteit · soms · vaak extra vakken". Stempel "SOMS!". "VRAAG HET VOORAF NA". | zwiep, tik x3, ding, stempel | r4; skPropedeuse in `_bron` ("bij sommige universitaire opleidingen", "Dit kan niet bij iedere opleiding en universiteit", "Veel opleidingen vragen ook aanvullende vakken op vwo-niveau", "Onderzoek dan ruim van te voren"); `kaart.plain` ("Propedeuse: het eerste jaar van een hbo-bachelor, als je alles hebt gehaald"); juni en september uit z1b (optie b) |
| Z6 | 1:32 | Nog een route. Ben je 21 of ouder, maar heb je niet het juiste diploma? Dan kun je soms een toelatingsonderzoek doen. | "21+", "niet het juiste diploma?", "SOMS: TOELATINGSONDERZOEK" | klap, ding laag | r5 (bron roToelating) |
| Z7 | 1:41 | Dit neem je mee: havo, vwo en mbo 4 openen elk meer dan één route. Een omweg via een hbo-propedeuse kan soms ook. | Bord "ROUTEKAART · DIT NEEM JE MEE": HAVO mbo, hbo · VWO mbo, hbo, universiteit · MBO 4 hbo · OMWEG hbo-propedeuse, soms universiteit, vaak extra vakken · 21+ zonder het juiste diploma: soms toelatingsonderzoek. Dit is ook de kaart Terugkijken in de missie. | krijt x4 | `remember` van zaak 1 |
| Z8 | 1:51 | Jouw missie: help mevrouw Bakker. Kijk bij elke vraag: welk diploma? Welke soort opleiding? Welke regel past? Je hebt vier minuten. Open zaak 1. | Drie tegels: 1 Diploma? (havo, vwo, mbo 4), 2 Soort? (mbo, hbo, uni), 3 Regel? (welke deur?). Klok 4:00 die loopt, "MISSIE 1 · OP JE LAPTOP". | klik x3, klap, tik | `retry` van z1a ("Welk diploma krijgt iemand? Welke soort opleiding is het? Welke regel past?") |

Altijd in beeld: logo ESCAPE 18 links boven, voortgangsbalk boven, rood label **CONCEPT · ZONDER STEM** rechts boven, ondertitels onderin (hoogstens 2 regels, het woord dat klinkt in geel).

## Waarom zo (kort)

- **Voortraining eerst** (Z2): de drie soorten en het woord bachelor staan vast vóór de regels komen.
- **Signalen**: elke regel is een deur die opengaat; de pijlen wijzen; wat dicht blijft, wordt grijs.
- **Gok eerst** (Z4): richt zich op de fabel die in december het vaakst bleef hangen (havo naar de universiteit kan nooit). De klas steekt vingers op; niets wordt verstuurd of geteld.
- **Uitgewerkt voorbeeld** (Z5): Noor is een nieuw voorbeeld. Lina in de missie lijkt erop (bijna dezelfde route), maar heeft eigen wensen en twee routes die niet passen. Zo volgt op het voorbeeld meteen een opgave (voorbeeld en opgave in paren).
- **Dit neem je mee** (Z7): de samenvatting is ook de kaart Terugkijken op de laptop, zodat een tweetal dat iets mist, het zelf terugziet.
- **Overdracht** (Z8): de drie vragen zijn de aanpak voor elke kaart in de missie.
- Geen code 4379, geen checkvraag, geen datum die in de checks staat (15 januari, 1 april, 1 mei, 1 februari).

## Stem (wacht op het besluit van Olivier over ElevenLabs)

Tekst voor de stem staat in `video/storyboard.py` (veld `tts` per blok; daarin "mbo vier", "eenentwintig", "zaak één"). Een stembestand per blok in `<uitvoer>/stem/briefing-zaak1/`: `Z1.mp3` tot en met `Z8.mp3` plus `Z5b.mp3`, dan `python3 video/bouw.py zaak1`: de montage schuift mee met de echte duur, de piepjes verdwijnen, de stem gaat op -16 LUFS. Grens: 150 s. Instellingen zoals de klasvideo v1.2 (stem Okafor of Daan, `eleven_multilingual_v2`, stabiliteit 0,40, stijl 0,35, snelheid 1,0 tot 1,08). Na Z4 blijft de pauze van 5,5 s (aftellen) staan.

Tekens: 1.443 voor deze briefing; vier briefings ongeveer 5.800 tekens per take.
