# Review Duitse les 1 ("Auf eigenen Beinen", tussenstand "Die Azubi-Sprechstunde")

Datum: 23 december 2026. Reviewer: onafhankelijke agent, bouw niet gezien. Maatstaf: strenge Berufskolleg-Lehrkraft en Duitse eindredacteur.

## Reikwijdte (gewijzigd tijdens de review)

De opdracht is halverwege ingeperkt omdat de les opnieuw wordt gebouwd (branch `claude/demo-deutschland`, commit 634966e). Dit document beoordeelt daarom:

- (a) taal- en feitenbevindingen uit de oude tekst die ook in de nieuwe lesdata staan, met het JSON-pad in `/tmp/de2.json` (alle paden hieronder verwijzen naar dat bestand, tenzij "oud" erbij staat);
- (b) de titelvoorstellen;
- (c) Duitse formuleerfouten in de leerlingteksten van `/tmp/de2.json`, één zorgvuldige lezing.

Niet beoordeeld: de nieuwe build in de browser, de nieuwe engine, layout, mobiel beeld, `lehrkraefteblatt.pdf`, `impressum.html`, `datenschutz.html`. De oude build is één keer volledig doorgespeeld met Playwright (startcheck, vier ruimtes, slot 4201, eindcheck, eindscherm), maar screenshots zijn door de scopewijziging niet meer bekeken en `#docent` is niet geopend. Punt 5 van de opdracht (engine, drie grootste verbeteringen) is alleen als aandachtspunten voor de volgende review opgenomen.

## Oordeel

- **Nalezen door een Duitse leerkracht: NO-GO** zolang MOET 1 (titel) en MOET 2 tot en met 4 open staan. Daarna GO.
- **Klasgebruik: NO-GO.** Naast de MOET-punten: de nieuwe build is niet gespeeld en niet door een Duitse leerkracht of jurist gelezen (staat ook eerlijk in `teacher.audience[2]`).

| Feiten | Plezier | Leren | Belang | Taal |
|---|---|---|---|---|
| 7 | 7 (voorlopig) | 7 | 8,5 | 7 |

Toelichting: de cijfers gelden voor de tekst van `/tmp/de2.json`. Plezier is voorlopig, want het nieuwe spel is niet gespeeld; de oude kale build zou een 5 krijgen (twaalf vragen van hetzelfde type, cijferaanwijzing is telkens een regel opzoeken). Feiten is begrensd doordat WebFetch antwoordt via een samenvattend model en uit opgeslagen kopieën van 22 en 23 december 2026; citaten zijn dus niet teken voor teken vergeleken.

## 1. Wat de oude build opleverde (kort, alleen wat meegaat)

- Netwerk: alleen `index.html` en `/escape18/config.js` van de eigen host. Geen verzoeken naar andere hosts, geen cookies; `localStorage` bevat tijdens het spel `e18-run-de-auf-eigenen-beinen` en is na het eindscherm leeg.
- Geen Nederlandse of Engelse woorden in de zichtbare tekst gezien. Eén restant van Nederlandse notatie: in de Rückblick op het cijferscherm staat "€ 36", "€ 671", "€ 60", "€ 486" (eenheid vóór het bedrag). Duits is "36 €". Dit is een engine-string; controleer of de nieuwe engine dit ook doet.
- In de nieuwe data staan Nederlandse waarden als interne sleutels: `rooms[1].questions[1].layout = "kaarten"`, `rooms[3].questions[2].layout = "kaarten"`, `rooms[1].v13.scam.parts[4]` laatste veld `"knop"`, `boss.mail.parts[6][1] = "knop"`. Controleer in de build dat geen van deze waarden zichtbaar wordt (ook niet als `aria-label` of CSS-tekst).
- Alle sommen en data van de oude les kloppen (36, 671, 60, 486; 2 december + 14 dagen = donderdag 16 december 2027; weekdagen nagerekend). De voorbeeldafrekening van Lea (74, 15, 79, 11 op 850 €) past bij de gangbare werknemersaandelen; bruikbaar voor de afgesplitste les "Dein erstes Gehalt".
- Oude regels `sgb5_5`, `sgb5_10`, `gkvListe`: de Lohnabrechnung is uit deze les gehaald (`changes[1]`), dus niet meer van toepassing hier. Ze zijn niet opnieuw geopend; neem ze mee in de review van "Dein erstes Gehalt".

## 2. Feiten in de nieuwe lesdata

Nagerekend en juist:

- `check.A[1]` 12 x 45 = 540, min 480 = 60. `check.B[1]` 10 x 34 = 340, min 300 = 40.
- `check.A[3]` maandag 1 februari 2027 + 14 = maandag 15 februari. `check.B[3]` woensdag 3 maart + 14 = woensdag 17 maart.
- `rooms[0].questions[2]` 764 min 720 = 44, x 12 = 528.
- `rooms[1]` 14 april 2027 is een woensdag; 29 maart maandag; 1 april donderdag; dag 14 is donderdag 15 april, dus "bis morgen" klopt. `rooms[1].v13.example` 5 april 2027 is maandag, dag 14 is 19 april. `rooms[1].questions[2]` 24 x 19 + 30 = 486. `rooms[1].note` 1 + 3 + 5 = 9.
- `rooms[2]` 12 x 55 = 660, min 600 = 60; 35 + 28 + 55 = 118, 130 min 118 = 12; `v13.example` 10 x 26 = 260, min 240 = 20.
- `boss.items[20]` begin 1 augustus 2027 (een zondag, juridisch geen probleem), vier maanden: laatste dag 30 november 2027.
- `kast.order` geeft de code 9046 (Paket 9, Schufa 0, Vertrag 4, Raten 6).

Zelf opnieuw geopend op 23 december 2026 (zes bronnen):

| Bron | Draagt | Draagt niet |
|---|---|---|
| `bregKredit` (Bundesregierung, 20 november 2026) | in werking 20 november 2026; Kleinkredite tot 200 €, rente- en kostenvrije kredieten, looptijd tot drie maanden, "Buy now, pay later"; uitzondering Debitkarten mit Zahlungsaufschub; menselijke herbeoordeling | noemt Einkommen en Ausgaben niet; noemt Rechnungskauf niet |
| `vzKleinkredit` (VZ Niedersachsen, Stand 20 november 2026) | "Nun müssen Anbieter mindestens Ihre monatlichen Einnahmen und Ausgaben abfragen."; geldt ook bij 0 % en onder 200 €; Rechnungskauf "in vielen Fällen" uitgezonderd | |
| `vzWiderrufsbutton` (VZ NRW, Stand 27 juni 2026) | Widerrufsfunktion sinds 19 juni 2026; opschrift bijvoorbeeld "Vertrag widerrufen" | zegt niet dat alleen terugsturen niet volstaat |
| `vzPaket` (Verbraucherzentrale, Stand 22 juli 2026) | invoerkosten worden bij aflevering in rekening gebracht; nep-sms met ontbrekend huisnummer; niet klikken, niet antwoorden, wissen, zelf bij de pakketdienst kijken | uitzondering: pakketdiensten waar je je vooraf registreert en vooruitbetaling kiest |
| `bgb312g` (gesetze-im-internet.de) | Abs. 1 Widerrufsrecht bij Fernabsatz en buiten verkoopruimten; Abs. 2 Nr. 9 vrijetijdsdiensten met vaste termijn (Konzertkarte) | **personenvervoer (Bahn- en Flugtickets) staat niet in deze paragraaf** |
| `vzUnserioes` (Verbraucherzentrale, Stand 30 juni 2025) | "Seriöse Anbieter vereinbaren Termine in ihren Geschäftsräumen und machen keine Hausbesuche."; erkende instanties bij Kommunen, Wohlfahrtsverbänden, Verbraucherzentralen; kredietbemiddeling als waarschuwing | zegt niet dat erkende instanties gratis zijn |

Gevolgen: zie MOET 3 en KAN 14 tot en met 16.

## 3. Toetsitems (startcheck en eindcheck in de nieuwe data)

- Vorm A en B zijn per paar parallel (zelfde regel, andere getallen). Opties worden in de build geschud, dus de sleutel is niet aan positie te herkennen; lengtes zijn per item gelijkwaardig.
- `check.A[1]` en `check.B[1]` (Aufpreis) zijn pure rekensommen. Elke Azubi lost ze vooraf op, dus de voormeting zit tegen het plafond en het item meet geen leerwinst. Zie KAN 17.
- `check.A[2]` (wat doe je) en `check.B[2]` (wat vraagt de Schufa) toetsen dezelfde regel maar zijn niet even moeilijk: in B staat "kostenlos" niet in de vraag, in A wel in de sleutel ("die kostenlose Datenkopie"). In B is optie b ("einen guten Grund") van een andere soort dan de drie prijsopties. Zie KAN 18.
- `check.A[0]` en `check.B[0]`: gelijkwaardig. In B staat het getal uit de vraag (8) als afleider, in A niet (5 ontbreekt). Klein, zie KAN 19.
- Elk item toetst een regel van de les. De Lohnabrechnung zit terecht niet meer in de check.

## MOET (blokkerend)

**1. Titel vervangen.** "Auf eigenen Beinen" is een ingeschreven Duits woordmerk (DPMA 3020241144528, klassen 9 en 41, gegeven uit de opdracht, niet zelf in TMview geopend). Staat nog op:
- `title`: "Auf eigenen Beinen" wordt: "Die Azubi-Sprechstunde" (of de gekozen titel, zie titelvoorstellen)
- `prologue.kicker`: "Auf eigenen Beinen" wordt: "Escape 18"
- `slug`: "de-auf-eigenen-beinen" wordt: "de-azubi-sprechstunde" (ook mapnaam, `localStorage`-sleutel, links in Impressum en Datenschutz)
- `changes[0].text` noemt de oude titel niet; in orde.

**2. Fout in het contract is juridisch geen verlies; de les suggereert dat wel.** Volgens § 25 BBiG is een afspraak die ten nadele van de Auszubildende van het BBiG afwijkt nietig (uit eigen kennis, niet geopend; de bron staat niet in `sources`). De les zegt:
- `rooms[0].questions[0].consequence`: "Mit diesem Fehler im Vertrag verliert Aylin Geld oder Rechte." wordt: "Bleibt dieser Fehler stehen, muss Aylin später um ihr Geld oder ihre Rechte streiten."
- `rooms[0].v13.stakes`: "Ein Fehler im Vertrag kann Aylin jeden Monat Geld kosten." wordt: "Ein Fehler im Vertrag kann Aylin später Ärger und Geld kosten."
- `debrief[1]`: "Aussage 1. Ein Fehler im Ausbildungsvertrag ist egal, wenn du schon unterschrieben hast." De sleutel in `teacher.plan[6]` is "stimmt nicht", maar een leerling kan met recht zeggen: de clausule is toch ongeldig. Wordt: "Aussage 1. Was im Vertrag steht, gilt immer, sobald du unterschrieben hast."
- `rooms[0].teacherDetail`, toevoegen na de zin over BBiG § 22: "Vereinbarungen, die zuungunsten der Auszubildenden vom BBiG abweichen, sind nichtig (§ 25 BBiG): Aylin behält ihre Rechte auch nach der Unterschrift, muss sie dann aber einfordern." Voeg bron `bbig25` toe (https://www.gesetze-im-internet.de/bbig_2005/__25.html) en lees de tekst letterlijk na vóór publicatie.

**3. Bahn- en Flugtickets hebben geen dragende bron.** `bgb312g` noemt alleen vrijetijdsdiensten met vaste termijn; personenvervoer staat daar niet (het staat volgens mijn kennis in § 312 Abs. 8 BGB, niet geopend). Betreft:
- `rooms[1].rules.lines[4]`: "Konzertkarten, Bahn- und Flugtickets kannst du nicht widerrufen."
- `boss.items[24]` rij w3 "Bahnticket im Netz" en `fix`: "Bahntickets sind ausgenommen."
- `rooms[1].teacherDetail`: "Tickets und Veranstaltungen mit festem Termin".
Kies één: (a) bron `bgb312` toevoegen (https://www.gesetze-im-internet.de/bgb/__312.html, Abs. 8) en bij `boss.items[24].sources` en de regel vermelden, na letterlijk nalezen; of (b) inkorten tot wat gedragen is: regel wordt "Konzertkarten und andere Tickets für einen festen Termin kannst du nicht widerrufen.", w3 wordt "Kinokarte im Netz", fix wordt "Am Telefon ja. Im Laden nein. Karten für einen festen Termin sind ausgenommen."

**4. "Anmeldung" en "Einloggen" spreken de les tegen.** De les heeft geen login (`teacher.faq[0]`: "Kein Konto, keine Anmeldung"). Een Duitse leerkracht leest dit als fout of als verborgen registratie (privacyvraag).
- `teacher.plan[0].text`: "Dauert die Anmeldung bei Minute 4 noch? Dann lassen Sie diesen Start weg." wordt: "Sind bei Minute 4 noch nicht alle auf der Seite? Dann lassen Sie diesen Start weg."
- `teacher.plan[1].title`: "Einloggen und Rollen" wordt: "Seite öffnen und Rollen"
- `teacher.plan[1].text`: "Stellen Sie den Link vorher in den Lernkanal oder zeigen Sie den QR-Code." wordt: "Stellen Sie den Link vorher in Ihre Lernplattform (zum Beispiel Logineo, Moodle oder Teams) oder zeigen Sie den QR-Code."
- `teacher.plan[8].text`: "Für die Anmeldung oder ein Gespräch." wordt: "Falls der Start oder ein Gespräch länger dauert."

**5. Firmanamen controleren vóór klasgebruik.** De les zegt "Alle Firmen sind erfunden" (`rooms[3].docs.leasliste.note`, `fictional`) en hangt een vals Schufa-item en een onbetaalde rekening aan "Kreditwerk" en "Funkwerk Mobil". Volgens mijn geheugen bestaan of bestonden er Duitse bedrijven met "Kreditwerk" en "Funkwerk" in de naam; niet nagezocht. Controleer Kreditwerk, Funkwerk Mobil, Zahlfix, Technikbude, Ruhrtal Bank, Schuhwerk Online, Paketblitz, Nordbank en Rheinblick Technik in Handelsregister en DPMA, en vervang wat bestaat. Blokkerend voor klasgebruik, niet voor nalezen.

## KAN

Taal, leerlingteksten (pad, huidige tekst, vervanging):

1. `rooms[1].questions[0].options[0]`: "Bis morgen geht es. Widerruf heute, dann schick sie zurück." ("Widerruf" leest als zelfstandig naamwoord) wordt: "Bis morgen geht es. Widerrufe heute und schick sie dann zurück."
2. `boss.items[17].prompt`: "Wo gekauft, kannst du meist widerrufen?" (geen Duitse zin) wordt: "Bei welchem Kauf kannst du meist widerrufen?"
3. `boss.items[16].prompt`: "Vertrag ab 18, Start 2027, ohne Tarifvertrag: Was ist erlaubt?" wordt: "Azubi ab 18, Beginn 2027, kein Tarifvertrag: Was ist erlaubt?"
4. `rooms[2].questions[1].explain`: "Sie soll verhindern, dass Emre mehr abzahlt, als er kann." wordt: "Sie soll verhindern, dass Emre mehr Raten hat, als er zahlen kann."
5. `rooms[2].questions[1].consequence`: "Mit falschen Zahlen nimmt Emre Raten auf, die er nicht zahlen kann." ("Raten aufnehmen" bestaat niet) wordt: "Mit falschen Zahlen bekommt Emre Raten, die er nicht zahlen kann."
6. `rooms[1].v13.scam.task`: "Tippt die 3 Zeichen an, an denen ihr den Fake erkennt." ("Zeichen" leest als letterteken) wordt: "Tippt die 3 Stellen an, an denen ihr den Fake erkennt." Zelfde in `boss.mail.task`: "Tippt die 5 Zeichen an" wordt "Tippt die 5 Stellen an". In `boss.mail.parts[0][4]`, `[1][4]`, `[3][4]`, `[8][4]`: "Kein Zeichen:" wordt "Kein Warnzeichen:". In `teacher.answers.rows` (Fake-Mail): "Drei Zeichen: falsche Adresse, ..." wordt "Drei Warnzeichen: angeblich fehlende Hausnummer, Zoll vorab im Netz, Link zum Bezahlen."
7. `rooms[3].questions[1].after[1]`: "Frag danach eine neue Datenkopie an und schau nach." wordt: "Fordere danach eine neue Datenkopie an und schau nach." (overal "anfordern", zoals in de regels)
8. `rooms[2].docs.liste.rows[0]`: "Frei nach Miete, Essen und Fahrkarte" wordt: "Übrig nach Miete, Essen und Fahrkarte"
9. `rooms[0].rules.lines[3]`: "Start im Jahr 2027: mindestens 764 € brutto im Monat im 1. Jahr. Hat der Betrieb einen Tarifvertrag, zählt der Tarifvertrag." wordt: "Ausbildungsbeginn 2027: im 1. Jahr mindestens 764 € brutto im Monat. Gilt im Betrieb ein Tarifvertrag, zählt der Tarifvertrag."
10. `boss.items[3].text`: "Hat der Betrieb einen Tarifvertrag, zählt der Lohn aus dem Tarifvertrag." wordt: "Gilt im Betrieb ein Tarifvertrag, zählt die Vergütung aus dem Tarifvertrag." (Azubis krijgen Vergütung, geen Lohn; ook `teacher.care[0]`: "nach dem eigenen Lohn" wordt "nach der eigenen Vergütung")
11. `boss.items[5].fix`: "Stimmt: Am Telefon gilt es genauso wie online." wordt: "Stimmt: Am Telefon gilt das Widerrufsrecht genauso wie online."
12. `boss.items[0].text`: "In der Probezeit könnt ihr ohne Frist kündigen." wordt: "In der Probezeit kannst du ohne Frist kündigen." (regels en uitspraken staan elders in du; ihr alleen voor opdrachten aan het team)
13. Kleiner, zelfde soort:
    - `rooms[1].docs.jonas.messages[1]`: "Oder bin ich zu spät?" wordt "Oder bin ich zu spät dran?"
    - `rooms[0].docs.aylin.sub`: "fängt im August als Mechatronikerin an" wordt "beginnt im August die Ausbildung zur Mechatronikerin"
    - `rooms[2].docs.emre.sub`: "vor der Kasse" wordt "an der Kasse im Online-Shop"
    - `rooms[3].intro`: "Darin steht auch Unsinn." wordt "Darin stehen auch falsche Einträge."
    - `plan.intro`: "Wähle eine Sache. Setze einen Zeitpunkt." (klinkt vertaald) wordt "Wähle eine Sache. Leg fest, bis wann."
    - `plan.then[0]`: "lese ich zuerst Probezeit, Vergütung und Laufzeit" wordt "prüfe ich zuerst Probezeit, Vergütung und Laufzeit"
    - `slip.fields[3].label`: "Dafür ist es gut:" wordt "Das bringt es mir:"
    - `boss.ranks[0]`: "Praktikum" (geen persoon, de andere drie wel) wordt "Schnuppertag", of maak alle vier tot niveaus.
    - `rooms[1].clue`: "bei denen ein Widerruf geht" wordt "bei denen ein Widerruf möglich ist"

Feiten en precisie:

14. `rooms[3].rules.lines[4]`: "Gute Schuldnerberatung findet im Büro statt." wordt door de bron gedragen, maar leerlingen kunnen daardoor telefonische of online hulp wantrouwen. Dichter bij de bron: "Gute Schuldnerberatung macht keine Hausbesuche. Sie drängt dich nicht zu einer Unterschrift."
15. `rooms[1].v13.scam.parts[3]` uitleg: "Zoll zahlst du normalerweise beim Zusteller, nicht vorab im Netz." Gedragen, met de uitzondering uit de bron. Veiliger: "Zoll zahlst du normalerweise bei der Lieferung, nicht über einen Link in einer Nachricht."
16. `rooms[0].rules.lines[4]` en alle plekken met "Werktage" (`rooms[0].questions[0].lines[3]`, `rooms[0].v13.example`, `boss.items[16]`, `boss.items[21]`): de woordverklaring uit de oude les is weg. Azubis verwarren Werktage met Arbeitstage. Voeg bij de regel toe: "Werktage sind Montag bis Samstag." (in de oude les stond: "Werktage: alle Tage außer Sonntagen und Feiertagen").
17. `check.A[1]`, `check.B[1]`: vervang de kale som door een item dat de regel toetst zonder dat rekenen volstaat, bijvoorbeeld A: "Ein Shop wirbt mit „nur 45 € im Monat“. Was rechnest du zuerst aus?" met opties "Alle Raten zusammen, dann den Preis bei Sofortzahlung abziehen" (juist) / "Die Rate geteilt durch 30 Tage" / "Den Preis bei Sofortzahlung geteilt durch 12" / "Nichts, die Monatsrate reicht als Vergleich". B parallel met "nur 34 € im Monat". Of laat de som staan en accepteer het plafond.
18. `check.B[2]`: "Was verlangt die Schufa für eine Datenkopie nach Art. 15 DSGVO?" met optie b "Sie verlangt einen guten Grund" wordt: prompt "Was kostet eine Datenkopie nach Art. 15 DSGVO bei der Schufa?", opties "10 € im Jahr" / "25 € je Kopie" / "Nichts, auch ohne Grund" (juist) / "Nichts, aber nur mit Grund". Dan is B even moeilijk als A.
19. `check.A[0].options`: vervang "Höchstens 12 Monate" door "Höchstens 5 Monate", zodat ook in A het getal uit de vraag als afleider staat (zoals 8 in B).
20. `boss.items[12].fix`: "Stimmt: So lange sehen ihn andere Firmen nicht." Niet door mij in een bron teruggevonden (de Verbraucherzentrale zegt alleen "sperren"). Veiliger: "Stimmt: Die Schufa darf ihn so lange nicht weitergeben." alleen als `vzSchufa` dat zo zegt; anders "Stimmt: So lange muss die Schufa ihn sperren."

Leerkrachtteksten:

21. "Lektion" (overal in `teacher`, ook `teacher.tip`, `teacher.faq`): Duitse leerkrachten zeggen "Unterrichtseinheit", "Einheit" of "Stunde"; "Lektion" is een hoofdstuk in een leerboek. Vervang door "Einheit" (bijvoorbeeld `teacher.faq[4].q`: "Geht die Lektion ohne Geräte?" wordt "Geht die Einheit ohne Geräte?").
22. `teacher.audience[2]`: "Keine deutsche Lehrkraft und keine Anwältin und kein Anwalt hat sie geprüft." wordt: "Bisher hat weder eine Lehrkraft aus Deutschland noch eine Juristin oder ein Jurist sie geprüft."
23. `teacher.faq[6].a`: "Es gibt keine Werbung und keine Firma, die bezahlt." wordt: "Es gibt keine Werbung und keine Sponsoren."
24. `teacher.plan[1].text`: "links liest vor, rechts klickt" wordt: "Wer links sitzt, liest vor. Wer rechts sitzt, klickt."

Aandachtspunten voor de review van de afgewerkte build (geen oordeel nu):

- Tijd: 24 minuten voor vier Fälle met elk voorbeeld, twee Rätsel, Rückfrage, plus Fake-Mail, Aktenschrank en Endgegner. Meet in de build of een gemiddeld duo de kast haalt; anders ziet de helft de Endgegner nooit.
- De Aktenschrank-volgorde via tekeningen (`kast.planner`) is een extra denkstap zonder leerinhoud; kijk of de foutmeldingen `kast.wrongPlay` en `kast.wrongOther` genoeg helpen.
- "€ 36"-notatie en de Nederlandse sleutelwaarden (zie sectie 1).

## Titelvoorstellen (gerangschikt)

Per titel één WebSearch op 23 december 2026; de resultaten gaven alleen paginatitels, geen fragmenten. Geen merkonderzoek gedaan (geen toegang tot TMview of DPMAregister vanuit deze review): doe dat vóór de keuze, klassen 9 en 41.

1. **Die Azubi-Sprechstunde.** Past precies bij het verhaal (leerlingen nemen het spreekuur over), natuurlijk voor 16 tot 22 jaar en voor leerkrachten. Kanttekening: "Azubi-Sprechstunde" is een beschrijvend woord dat IHK's gebruiken voor echte adviesuren, en de DGB-Jugend noemt haar adviesdienst Dr. Azubi een "24/7-Sprechstunde" (zoekresultaten: [Wochenblatt Reporter](https://www.wochenblatt-reporter.de/mannheim/c-ratgeber/vom-handyverbot-bis-zur-urlaubssperre-dr-azubi-weiss-bescheid_a680702), [IHK Lahn-Dill](https://www.ihk.de/lahn-dill/bildung/ausbildungsberatung/consulting-hour-5664986)). Geen programma met exact deze naam als titel gezien. Zwak onderscheidend, dus lastig te beschermen maar ook weinig risico.
2. **Akte Azubi.** Kort, speels, past bij Aktenschrank en vier Fälle. Zoekresultaat: geen treffer met deze naam als titel (wel het IHK-portaal "Azubi-Infocenter", andere naam).
3. **Erst prüfen, dann unterschreiben.** Zegt de kernboodschap, goed voor leerkrachten; minder spel. Geen treffer als titel van lesmateriaal.
4. **Vier Fälle bis Feierabend.** Spelgevoel en werkvloertaal. Geen treffer. Risico: "Fälle" doet in schoolcontext ook aan grammatica denken (zoekresultaten gaven vooral "Die vier Fälle").
5. **Unterschrift? Moment!** Jong en actief; dekt alleen Fall 1 goed. Geen treffer.
6. **Der Aktenschrank.** Neutraal, escape-gevoel; zegt niets over het thema. Geen treffer als merk of lestitel gezien; de zoekresultaten tonen veel escape-materiaal van uitgevers (Friedrich Verlag, Raabe), dus weinig onderscheidend.

## Niet te verifiëren

- DPMA-inschrijving van "Auf eigenen Beinen": overgenomen uit de opdracht.
- § 25 BBiG (nietigheid) en § 312 Abs. 8 BGB (personenvervoer): uit eigen kennis, niet geopend (limiet van zes bronnen). Letterlijk nalezen vóór ze in de les komen.
- "Nur zurückschicken reicht nicht" (`rooms[1].rules.lines[2]`, `rooms[2].recall`, `boss.items[7]`): `vzWiderrufsbutton` draagt dit niet; `vzWiderruf` is vandaag niet opnieuw geopend.
- Mindestvergütung 764 € en de overige BBiG-, BUrlG-, TKG- en Schufa-feiten: niet opnieuw geopend; gesteund op `de-faktencheck.md` van 19 december 2026.
- `bgb356` (begin van de termijn bij ontvangst): niet geopend; klopt met mijn kennis van § 356 Abs. 2 Nr. 1 a BGB.
- `ihkBeratung` (vertrouwelijke Ausbildungsberatung), `vzPhishing`, `vzhhBnpl`, het Destatis-cijfer van 39 % in `rooms[2].teacherDetail`, de 13 locaties van de Verbraucherzentrale NRW: niet geopend.
- Lehrplanbezug in `teacher.goal` (RdErl. van 31.07.2023, Anforderungssituationen 2, 4 en 6): niet geopend.
- Bestaande bedrijven met de verzonnen namen: zie MOET 5.
- Alle WebFetch-antwoorden kwamen via een samenvattend model en uit kopieën van 22 en 23 december 2026; citaten zijn niet teken voor teken vergeleken.
- De nieuwe build, het leerkrachtenblad, Impressum en Datenschutz zijn niet bekeken.
