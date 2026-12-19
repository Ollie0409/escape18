# Onafhankelijke feitencontrole, Duitse demo "Auf eigenen Beinen"

Datum: zaterdag 19 december 2026. Gedaan door een agent die de les van 11 december niet schreef. Focus zoals gevraagd: Ausbildungsvertrag, Lohnabrechnung, Schufa en Handyvertrag, met primaire bronnen (gesetze-im-internet.de, verbraucherzentrale.de, federale ministeries). gesetze-im-internet.de was via curl niet bereikbaar (time-out) en is gelezen via de opgeslagen kopie van de fetch-dienst (datum van de kopie staat erbij). bundesregierung.de was bereikbaar, maar had geen pagina die een feit van de les draagt; de federale bronnen zijn daarom BMAS, BMG en het Bundesgesetzblatt via gesetze-im-internet.de.

Uitkomst: alle gecontroleerde feiten kloppen. Eén bron droeg haar feit niet: de pagina `verbraucherzentrale.nrw/as-inso` zegt niet dat de Schuldnerberatung gratis is. De pagina van de Beratungsstelle Köln zegt dat wel; die bron is toegevoegd. Er is geen tekst voor leerlingen veranderd.

## Ausbildungsvertrag

| Feit in de les | Bron | Citaat | Uitkomst |
|---|---|---|---|
| Probezeit mindestens 1 Monat, höchstens 4 Monate | [§ 20 BBiG](https://www.gesetze-im-internet.de/bbig_2005/__20.html) (kopie 17 december 2026) | "Das Berufsausbildungsverhältnis beginnt mit der Probezeit. Sie muss mindestens einen Monat und darf höchstens vier Monate betragen." | Klopt |
| In der Probezeit jederzeit kündigen, ohne Frist; schriftlich, E-Mail oder Chat reichen nicht | [§ 22 BBiG](https://www.gesetze-im-internet.de/bbig_2005/__22.html) (kopie 19 december 2026) | Abs. 1: "Während der Probezeit kann das Berufsausbildungsverhältnis jederzeit ohne Einhalten einer Kündigungsfrist gekündigt werden." Abs. 3: de opzegging moet schriftelijk; elektronische vorm volstaat niet (samenvatting van de fetch-dienst, niet letterlijk) | Klopt; Abs. 3 letterlijk nalezen vóór publicatie |
| Mindestvergütung für Ausbildungsbeginn 2027: 764 €, 902 €, 1.031 €, 1.070 € | [Bekanntmachung 2027](https://www.gesetze-im-internet.de/bbimindvergfbek_2027/BJNR11F0A0026.html) (kopie 18 december 2026) | "764 Euro", "902 Euro", "1 031 Euro", "1 070 Euro"; "vom 30. September 2026 (BGBl. 2026 I Nr. 287)" | Klopt |
| Mindestens 24 Werktage Urlaub | [§ 3 BUrlG](https://www.gesetze-im-internet.de/burlg/__3.html) (kopie 19 december 2026) | "Der Urlaub beträgt jährlich mindestens 24 Werktage." | Klopt |

## Lohnabrechnung en Krankenkasse

| Feit in de les | Bron | Citaat | Uitkomst |
|---|---|---|---|
| Sozialversicherung je zur Hälfte; Unfallversicherung zahlt der Betrieb allein | [BMAS, Sozialversicherung](https://www.bmas.de/DE/Soziales/Sozialversicherung/sozialversicherung-art.html) | "Arbeitnehmerinnen bzw. Arbeitnehmer und Arbeitgeber tragen die Beiträge zur Sozialversicherung grundsätzlich jeweils zur Hälfte; in der gesetzlichen Unfallversicherung trägt allein der Arbeitgeber die Beiträge." | Klopt |
| Bis 325 € im Monat zahlt der Betrieb bei Azubis alles (alleen leerkracht) | [§ 20 SGB IV](https://www.gesetze-im-internet.de/sgb_4/__20.html) (kopie 19 december 2026) | Abs. 3: "Versicherte, die zu ihrer Berufsausbildung beschäftigt sind," en "ein Arbeitsentgelt erzielen, das auf den Monat bezogen 325 Euro nicht übersteigt" | Klopt |
| Krankenkasse wählen, spätestens 2 Wochen nach dem Start | [§ 175 SGB V](https://www.gesetze-im-internet.de/sgb_5/__175.html) (kopie 18 december 2026) | Abs. 3: "nicht spätestens zwei Wochen nach Eintritt der Versicherungspflicht Angaben über die gewählte Krankenkasse gemacht" (dan meldt de werkgever bij de laatste kas) | Klopt |
| Durchschnittlicher Zusatzbeitrag 2027: 2,9 % (alleen leerkracht) | [BMG, 30. Oktober 2026](https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt.html) | "Das Bundesministerium für Gesundheit hat den durchschnittlichen Zusatzbeitragssatz in der gesetzlichen Krankenversicherung für 2027 auf 2,9 Prozent festgelegt." | Klopt |

## Schufa, Ratenkauf en hulp

| Feit in de les | Bron | Citaat | Uitkomst |
|---|---|---|---|
| Datenkopie kostenlos, ohne Grund | [Verbraucherzentrale, Auskunft bei Schufa und Co.](https://www.verbraucherzentrale.de/wissen/digitale-welt/datenschutz/so-verlangen-sie-auskunft-bei-schufa-co-12756) | "Diese Auskünfte gibt es kostenfrei" en "Die kostenlose Auskunft können Sie formlos beantragen, eine Begründung ist nicht nötig." | Klopt |
| Falscher Eintrag: während der Prüfung muss die Schufa sperren | [Verbraucherzentrale, Schufa-Eintrag](https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/was-tun-bei-einem-SCHUFAeintrag-53209) | "In dem Zeitraum, in dem geklärt wird, ob eine Eintragung stimmt, muss die Schufa diesen Eintrag sperren." | Klopt |
| Schuldnerberatung der VZ NRW kostenlos, 13 Standorte | [VZ NRW, Verschuldung](https://www.verbraucherzentrale.nrw/as-inso) en [Beratungsstelle Köln](https://www.verbraucherzentrale.nrw/beratungsstellen/schuldnerberatung-koeln) | as-inso: 13 plaatsen (Aachen tot Wuppertal) en "Derzeit können wir eine Schuldner- und Insolvenzberatung nur an den hier aufgelisteten Standorten anbieten." Köln: "Kostenlose Hilfe bei Geldproblemen und Schulden" en "Wir bieten in unserer Schuldner- und Verbraucherinsolvenzberatung kostenfrei" | Klopt; de bron Köln is toegevoegd aan de vraag over hulp, omdat as-inso "kostenlos" niet noemt |
| Dispo: Beratungsangebot nach 6 Monaten über 75 % (alleen leerkracht) | [§ 504a BGB](https://www.gesetze-im-internet.de/bgb/__504a.html) (kopie 16 december 2026) | "ununterbrochen über einen Zeitraum von sechs Monaten" en "durchschnittlich in Höhe eines Betrags in Anspruch genommen hat, der 75 Prozent des vereinbarten Höchstbetrags übersteigt" | Klopt |

## Online kaufen en Handyvertrag

| Feit in de les | Bron | Citaat | Uitkomst |
|---|---|---|---|
| Widerruf 14 Tage bei Online-Kauf | [§ 355 BGB](https://www.gesetze-im-internet.de/bgb/__355.html) (kopie 19 december 2026), [Verbraucherzentrale, Widerruf](https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/von-widerruf-bis-umtausch-wenn-sie-mit-der-ware-nicht-zufrieden-sind-5117) | § 355 Abs. 2: "Die Widerrufsfrist beträgt 14 Tage." VZ: "Das Widerrufsrecht gilt in der Regel 14 Tage nach Abschluss eines Vertrages oder dem Erhalt bestellter Ware." | Klopt |
| Der Tag des Empfangs zählt nicht mit | [§ 187 BGB](https://www.gesetze-im-internet.de/bgb/__187.html) (kopie 18 december 2026) | Abs. 1 begint met "Ist für den Anfang einer Frist ein Ereignis oder ein in den Lauf eines Tages fallender Zeitpunkt maßgebend"; die dag telt niet mee (samenvatting) | Klopt |
| Im Laden kein gesetzliches Widerrufsrecht | Verbraucherzentrale, Widerruf | "Haben Sie einen Vertrag außerhalb eines Geschäftsraums, im Internet oder am Telefon abgeschlossen, steht Ihnen ein Widerrufsrecht zu." (in de winkel dus niet) | Klopt |
| Handyvertrag höchstens 24 Monate; danach monatlich kündbar | [§ 56 TKG](https://www.gesetze-im-internet.de/tkg_2021/__56.html) (kopie 18 december 2026) | Abs. 1: de eerste looptijd "darf 24 Monate nicht überschreiten." Abs. 3: "jederzeit unter Einhaltung einer Kündigungsfrist von einem Monat kündigen" | Klopt |

## Niet opnieuw gecontroleerd (buiten de vier thema's of niet bereikbaar)

`bibbMindVerg` (persbericht; de Bekanntmachung zelf is gecontroleerd), `sgb5_5` en `sgb5_10` (Versicherungspflicht en Familienversicherung), `gkvListe`, `bgb356`, `bgb312g`, en de controlevragen (`bundeswahlleiterin`, `pauswg1`). Ze houden hun datum van 11 december 2026.

## Wat is aangepast in de les

- Bron `vzNrwKoeln` toegevoegd en gebruikt bij de vraag over kostenlose Hilfe; `checked` op 2026-12-19 gezet bij elke bron hierboven met "Klopt". Geen tekst voor leerlingen veranderd; de slotcode blijft 4201.
- Privacy-link van de les wijst nu naar het concept `de-auf-eigenen-beinen/datenschutz.html` (met Impressum `impressum.html`), allebei "Entwurf" en `noindex`.
