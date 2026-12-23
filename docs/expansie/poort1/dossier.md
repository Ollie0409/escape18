# Poort 1: besluitdossier

Alle links gelezen op 23 december 2026 (soms een opgeslagen kopie; ouder dan een dag: datum erbij). Geen juridisch advies. Data in de laatste kolom zijn mijn voorstel. Berekeningen zijn van mij.

| Besluit | Advies | Kosten per jaar | Vóór wanneer |
|---|---|---|---|
| 1. Hoster | Hetzner Webhosting S: 10 GB, Duitsland, maandelijks opzegbaar, verwerkersovereenkomst online te sluiten | € 19,20 excl. btw (12 x € 1,60, gelezen op [de pagina](https://www.hetzner.com/webhosting/) in de browser), plus een kleine vergoeding voor een domein van buiten Hetzner (bedrag niet gelezen) | Direct na KvK-inschrijving, uiterlijk 5 februari |
| 2. Domein | Geen nieuw domein. escape18.nl is al van het project (TransIP, tot 13 december 2027). Gebruik subdomeinen: `vlaanderen.escape18.nl` en later `nrw.escape18.nl` | € 0 extra | Samen met 1 |
| 3. Adres | Eerst een universiteits- of incubatoradres met schriftelijk contract proberen. Lukt dat niet: budget verhogen of bewust een woonadres kiezen | Rotterdam: € 900 tot € 1.068 ([Wezoo](https://wezoo.com/insights/zakelijk-vestigingsadres-huren), btw onbekend). Universiteit: onbekend. Woonadres: € 0 | 8 januari, vóór de akte |
| 4. Uploader KlasCement | Ga ervan uit dat een persoonsnaam openbaar en blijvend is. Olivier alleen als hij dat wil | Geen kosten gevonden | 5 februari |
| 5. KBS-fonds | Schrappen voor 2027 als eigen aanvraag | € 0 | Nu |
| 6. Aanbiederspagina | Eén pagina voor drie landen: stichting, adres, KvK-nummer, bestuurder, projectmail | € 0 | Vóór upload |
| 7. AI-zin | Houden, en per les vastleggen wie wanneer heeft nagelezen | € 0 | Vóór upload |
| 8. Vlaamse review | Vaste prijs per les vragen, Duitse review uitstellen | Marktprijs niet onderzocht; zie 7 | Opdracht 22 januari, klaar 19 februari |

**Budget.** Hosting kost ongeveer € 23 incl. btw per jaar en het domein niets extra. Van € 800 blijft dan ongeveer € 775 over voor de Vlaamse review en eventueel een adres. Het goedkoopste geprijsde Rotterdamse adres dat ik vond (€ 900) past daar nog steeds niet in.

## 1. Hosting en domein

| | Hetzner | TransIP Core | Bunny | GitHub of Cloudflare Pages (contrast) |
|---|---|---|---|---|
| Prijs | S: € 1,60 per maand (10 GB), M: € 4,12 (50 GB), excl. btw; geen domein inbegrepen, geen minimumduur | € 11,99 per maand excl. btw, eerste 3 maanden € 1 | Minimaal $ 1 per maand; verkeer EU $ 0,01 per GB ([bunny.net](https://bunny.net/pricing/)); opslagprijs niet gelezen | Niet nagekeken |
| Verwerkersovereenkomst | Ja, online te sluiten in het klantaccount ([docs](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner)) | Ja, zelf te accepteren in het controlepaneel ([kennisbank](https://transip.eu/knowledgebase/legal-security/946-data-processor-agreements-at-transip)) | Niet bevestigd | Niet nagekeken |
| Land | Duitsland (Neurenberg) | Nederland | Niet vermeld | Amerikaanse aanbieders |
| Logs | IP standaard geanonimiseerd; termijn zelf in te stellen | Niet vermeld | Niet vermeld | Niet nagekeken |
| Verhuizen | Bestanden uploaden, domein koppelen | Idem, via SFTP; 20 GB is ruim genoeg | Opslag en CDN apart inrichten | Geen of weinig |

- **Let op bij Hetzner:** geanonimiseerde logs blijven standaard onbeperkt staan. Zet de termijn zelf kort. Niet-geanonimiseerde logs verdwijnen na zeven dagen.
- **Volgorde:** akte, KvK-nummer, hostingaccount op naam van de stichting, verwerkersovereenkomst.
- **Verhuizing:** kopie op de nieuwe host zetten, links, video's en certificaat testen, logtermijn instellen. De Nederlandse site op GitHub blijft staan.
- **Subdomein:** een DNS-regel bij TransIP wijst `vlaanderen.escape18.nl` naar de nieuwe host. escape18.nl zelf blijft naar de Nederlandse site sturen; daar verandert niets.
- **Niet onderzocht:** Combell en Infomaniak. Niet nodig bij deze prijs.

## 2. Adres van de stichting

**Bevestigd** ([KVK](https://www.kvk.nl/over-het-handelsregister/bewijs-voor-bezoekadres-en-postadres-in-het-handelsregister/), kopie van 17 november 2026):
- Het bezoekadres is een Nederlands adres in de BAG, geen postbus, en er moet regelmatig iemand van de organisatie zijn.
- In een bedrijfsverzamelgebouw is een zakelijk contract nodig met toegang tijdens openingsuren. Een flexplek kan, incidenteel gebruik niet.
- Bij onderhuur vraagt KVK ook het hoofdcontract of toestemming van de eigenaar.
- Een woonadres uit de BRP van een bestuurder vraagt geen bewijs.

| Voorbeeld | Prijs | Oordeel |
|---|---|---|
| Spaces, Hofplein 20, Rotterdam, "Business Address" | € 75 (24+ maanden) tot € 89 per maand (1 tot 6 maanden) | € 900 tot € 1.068 per jaar. Vraag of toegang tijdens openingsuren in het contract staat |
| Zelfde locatie, "Virtual Office Plus" | € 239 per maand (24+ maanden) | € 2.868 per jaar: te duur |
| [Vrijdaggevoel](https://www.vrijdaggevoel.nl/kvk-postadres/), Cuijk | € 23,75 tot € 39,50 per maand | Valt af: neemt geen stichtingen aan |

De Spaces-prijzen zijn "indicatief" en komen van bemiddelaar Wezoo, niet van Spaces zelf. Goedkopere Rotterdamse aanbieders kunnen bestaan; ik heb twee prijspagina's gelezen.

**Universiteit of incubator:** geen beleid of prijs gezocht. Uit de KVK-regels volgt wel wat nodig is: een getekend contract, toestemming van de eigenaar en echte aanwezigheid.

**Vóór de akte:** naar mijn kennis (art. 2:286 BW, niet nagelezen) staat in de statuten alleen de gemeente van de zetel, niet de straat. Het adres is dan pas nodig bij de KvK-inschrijving. Vraag de notaris dit te bevestigen: dan hoeft het adres de akte niet op te houden.

## 3. KlasCement

**Bevestigd** ([gebruiksvoorwaarden](https://klascement.net/registreer/gebruiksvoorwaarden/?hl=en)):
- Voor- en achternaam staan bij elke bijdrage (1.1) en blijven staan na uitschrijven (3.1).
- Organisaties kunnen een eigen pagina hebben (1.2). Nergens staat dat die de persoonsnaam vervangt.
- Een link telt net als een bestand als bijdrage. Moderatoren keuren volgens vaste criteria; een termijn ontbreekt.

**Niet bevestigd:** of een Nederlander of Nederlandse stichting mag bijdragen (de voorwaarden sluiten het niet uit) en of een partneraccount zonder persoonsnaam bestaat.

**Betekenis:** plaats een link naar het eigen domein, met de lerarenhandleiding als pdf. Stel de vraag over naam en termijn in januari.

**Extra gevonden (23 december):** een presentatie van het Departement Onderwijs beschrijft publiceren "vanuit een organisatie", met een moderatie op auteursrecht en metadata; of de persoonsnaam dan zichtbaar is, staat er niet ([presentatie](https://data-onderwijs.vlaanderen.be/documenten/bestand.ashx?id=13177)).

**Nieuw kanaal voor later:** het kenniscentrum Leerpunt geeft een kwaliteitslabel aan leermiddelen. Een onafhankelijke commissie screent aanvragen en de eerste labels volgen eind 2026 ([vlaanderen.be](https://www.vlaanderen.be/onderwijsprofessionals/regelgeving-data-en-onderzoek/data-en-onderzoek/onderzoek/kenniscentrum-leerpunt)). Voorwaarden en kosten niet gevonden. Bekijken na de najaarspilot, op Poort 3.

## 4. KBS Fonds Financiële Geletterdheid

**Bevestigd:** volgens de [criteria van 2025](https://media.kbs-frb.be/nl/media/12822/Fonds-Financiele-Geletterdheid_Selectiecriteria_2025) moeten indiener en begunstigden in België gevestigd zijn. Het plan noteerde dit nog als "niet vermeld".

**Geen teken van 2026 of 2027:** één zoekopdracht gaf voor dit fonds alleen stukken uit 2025, terwijl andere KBS-fondsen wel stukken uit 2026 hebben. Een latere oproep blijft mogelijk.

**Betekenis:** alleen zinvol als een Belgische school of vzw zelf aanvraagt. De klaargezette vraag `vragen/01-kbs.md` vervalt. Door de expansiechat zelf nagelezen op 23 december: klopt.

## 5. Informatieplicht

**België en Nederland: niet nagelezen.** De gemeenschappelijke bron, de e-commercerichtlijn op EUR-Lex, was niet bereikbaar; de nationale teksten heb ik niet geopend. Naar mijn kennis komen art. XII.6 WER en art. 3:15d BW beide uit die richtlijn, die uitgaat van diensten die "gewoonlijk tegen vergoeding" worden geleverd, en is art. III.74 WER gericht op ondernemingen in het Belgische register. Of een gratis les eronder valt, blijft open.

**Betekenis:** de vraag hoeft het besluit niet op te houden. Zet naam, vestigingsadres, projectmail, KvK-nummer en bestuurder op de site, ook als het niet verplicht blijkt.

**Duitsland, [§ 18 MStV](https://www.gesetze-bayern.de/Content/Document/MStV-18):**
- Lid 1 geldt voor elk aanbod dat niet puur privé is: naam en adres, en bij een rechtspersoon ook die van de vertegenwoordiger. Er komt dus een persoonsnaam op de Duitse pagina. Of daar het adres van de stichting volstaat, is niet bevestigd.
- Lid 2 (een "Verantwortlicher") geldt voor journalistiek-redactioneel aanbod. Een lessite valt daar volgens mij niet onder. Die persoon moet bovendien vast in Duitsland wonen. Zet Olivier, die in Nederland woont, dus niet als "Verantwortlich nach § 18 Abs. 2 MStV" neer.

**[§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html):** toestemming is niet nodig als opslag strikt noodzakelijk is voor een dienst die de gebruiker uitdrukkelijk vraagt. Voortgang bewaren in localStorage past daar volgens mij in als de les anders niet werkt; statistiek niet. Dus geen banner, wel uitleg in de Datenschutzerklärung, en elke opgeslagen sleutel nalopen.

## 6. AI-verordening, art. 50

**Bevestigd** ([art. 50 lid 4](https://artificialintelligenceact.eu/article/50/), geen officiële site): de meldplicht voor AI-tekst geldt bij publicatie om het publiek te informeren over zaken van algemeen belang. Ze vervalt bij menselijke controle plus een persoon of organisatie met redactionele verantwoordelijkheid. Toepassing vanaf 2 augustus 2026. De pagina meldt een wijziging; het effect daarvan heb ik niet kunnen vaststellen.

**Advies in één zin:** houd de AI-zin vrijwillig aan, leg naam en datum van de menselijke controle vast, en publiceer "nagelezen door een leerkracht" pas als dat echt is gebeurd.

## 7. Betaalde moedertaalreview

**Niet onderzocht:** de 20 webacties waren op. Ik noem dus geen uurprijs.

**Betekenis:** vraag een vaste prijs voor één les van 9.000 woorden, met een lijst van correcties als resultaat. De ruimte is maximaal ongeveer € 656 als het adres niets kost, en nul als het Spaces-adres wordt gekozen. Dat is budgetruimte, geen marktprijs.

**Drie plekken om te beginnen** (uit algemene kennis, niet nagekeken):
1. VDAB, de Vlaamse vacaturesite, voor een leraar.
2. De ledenlijst van de VFLL, de Duitse beroepsvereniging van freelance redacteuren.
3. Een freelanceplatform zoals Malt of Upwork, met een eis van leservaring.
