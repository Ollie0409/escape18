# Duitse demo: stand van zaken (23 december 2026)


Les 3 "Deine erste Steuererklärung" (verborgen, code 7048, v1.1): **geparkeerd tot een fiscalist meelas** (Lohnsteuerhilfeverein of Steuerberater). Geen leesblad.
Historie: op 23 december 2026 is les 1 hernoemd van "Auf eigenen Beinen" naar "Akte Azubi" (ingeschreven woordmerk).

Hoort bij het expansieplan v2. Totaaloverzicht en besluitenlijst: `docs/expansie/README.md` op de Vlaamse branch (PR #130). Niets gepubliceerd of verstuurd; PR #132 blijft concept en verborgen (`noindex`, nergens gelinkt).

| Wat | Waar | Stand |
|---|---|---|
| Les 1 "Akte Azubi" v2.3, code 9046 | `de-akte-azubi/` | Herbouwd op de motor van Route 18 v1.3: Ausbildungsvertrag, Paket, Später bezahlen, Schufa |
| Les 2 "Dein erstes Gehalt" v1.3, code 2651 | `de-erstes-gehalt/` | Nieuw: Abrechnung, Steuer-ID, Krankenkasse, Versicherungen |
| Lehrkräfteblatt, 1 pagina per les | `*/lehrkraefteblatt.pdf`, `tools/lesfabriek/de_lehrkraefteblatt.py` | Met Bildungsplan, verloop, stellingen en eerlijke status |
| Eerlijke statuspagina | `de-akte-azubi/stand.html` | Wat wel en niet is gecontroleerd |
| Feitencontrole 2027 | `de-faktencheck.md` | Bron en datum per regel; lijst "niet geverifieerd" |
| Taalkeuzes | `de-sprachentscheidungen.md` | B1, ihr/du/Sie, vaste woorden |
| Vijf vragen voor de eerste leraar, met pakket (3 pagina's) | `de-lehrkraftpaket.pdf`, `tools/lesfabriek/de_pakket.py` | Concept, niet verstuurd |
| Instapplan | `de-einstiegsplan.md` | Eén pagina, alleen gepubliceerde routes |
| Impressum en Datenschutz | `de-impressum-konzept.md`, `de-datenschutz-konzept.md` | Entwurf met plaatshouders |

## Waarom "Dein erstes Gehalt" als tweede les

- **Iedereen in de klas heeft het nodig.** Elke Azubi met vergoeding krijgt een Abrechnung en moet binnen 2 weken een Krankenkasse noemen. Zonder Steuer-ID rekent het bedrijf met Steuerklasse VI. Dat kost meteen geld.
- **Het staat letterlijk in het leerplan.** Wirtschafts- und Betriebslehre, Anforderungssituation 4: de eigen Lohn- und Gehaltsabrechnung (doel 8), sociale zekerheid (9 en 10) en eigen voorzorg (11). [Heft 41566](https://www.berufsbildung.nrw.de/cms/upload/_lehrplaene/a_faecher_gesundh_erzieh_soziales/fachklassen_ges-soz_wirtschafts-betriebslehre_bp2023.pdf)
- **School leert het nog weinig.** In de Jugendstudie 2024 van de Bankenverband zei 80 % van 700 jongeren (14 tot 24) weinig of bijna niets over economie en geld op school te hebben geleerd. Let op: opdrachtgever is een bankenvereniging. [Bron](https://bankenverband.de/files/2024-11/2024%2011%2013%20Jugendstudie%202024_Auswahl_Finanzwissen_Finanzbildung-final.pdf)
- **"Versichert ab 18" zit er als Fall 3 en 4 in.** Als losse les raakt het maar één moment, en de verkoopdruk begint juist bij het eerste loon ([Verbraucherzentrale Hamburg](https://www.vzhh.de/themen/versicherungen/versicherungsbedarf/ausbildungsstart-wie-sich-azubis-versichern-sollten)).
- Geen bron gevonden die precies meet wat Azubis het lastigst vinden. De keuze is dus beredeneerd, niet bewezen.

Les 1 houdt daarom geen Abrechnung meer; Raten en Schufa kregen elk een eigen Fall. Reden: 39 % van de 20- tot 24-jarigen in een Schuldnerberatung had in 2025 schulden bij online- en postorderwinkels ([Destatis, 3 december 2026](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/12/PD26_N085_63511.html)).

## Motor

`tools/lesfabriek/de_tpl.py` leest het sjabloon van Route 18 v1.3 uit commit `d21b4dc` (concept, nog niet op main) en maakt er `src/engine/de-lektionen.html.tpl` van. Verandert v1.3 nog? Dan de commit in `de_tpl.py` aanpassen en opnieuw draaien. De Nederlandse sjablonen zijn niet aangeraakt.

## Nog nodig vóór een Duitse school

Duitse leraar, moedertaalcorrectie, jurist (en Steuerberater voor les 2), Impressum, eigen domein, licentiekeuze, merkcheck op beide titels, en een proef in een klas. De 24 minuten zijn nagerekend met het tijdmodel: ongeveer 96 procent van de duo's opent de kast bij stil lezen en ongeveer 68 procent bij hardop lezen. Dat is een model, geen meting.
