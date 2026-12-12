# Teamnamen: toets (fase 4a, 12 december 2026)

De 40 teamnamen in `platform/core/protocol.js` (`TEAM_NAMES`) zijn twee keer bekeken:

- **Leerlingstem.** Vinden leerlingen van 15 tot 18 jaar (vmbo, havo, vwo, mbo) de naam leuk en niet kinderachtig? Is hij makkelijk hardop te zeggen? Is hij op het bord goed te onderscheiden van de andere namen?
- **Compliance.** Kan de naam iemand kwetsen of een groep belachelijk maken? Verwijst hij negatief naar schulden, schaamte of armoede? Zit er een merk, een echt persoon of een dubbele betekenis in? Is hij moeilijk uit te spreken voor leerlingen met Nederlands als tweede taal?

Vaste regels (getest in `platform/relay/test/wedstrijd.test.mjs`): 40 namen, alle verschillend, hooguit 22 tekens, "De " plus één woord, geen streepjes, en geen twee namen met dezelfde eerste 6 letters na "De ". Na de wijziging is ook elk dier maar één keer gebruikt, zodat het dier alleen al genoeg is om een team te herkennen.

De volgorde (index) is deel van het protocol: de relay bewaart alleen het nummer, en de wedstrijdcode van 12 tekens bevat het nummer. Niets is gedeployd en er zijn nog geen codes uitgedeeld, dus vervangen op dezelfde plek kon nog. Na de deploy alleen nog namen toevoegen achteraan.

## Vervangen (13 regels: 12 nieuwe namen en 1 spellingsfix)

| Nr | Voor | Na | Waarom |
|---|---|---|---|
| 0 | De Toeslagtijgers | De Tegoedtijgers | "Toeslagtijger" kan klinken als iemand die gretig toeslagen binnenhaalt. Na de toeslagenaffaire kan dat gezinnen kwetsen die onterecht als fraudeur zijn behandeld. Het is bovendien naam nummer 0: elk eerste team van elke klas krijgt hem. Tegoed (zoals beltegoed) is neutraal en bekend. |
| 6 | De Polisuilen | De Polispelikanen | Leest gemakkelijk als "Poli-suilen". |
| 7 | De Rentereigers | De Renterobben | Lettercluster "rentereigers" leest als "renter-eigers". |
| 8 | De Belastingbuffels | De Belastingbizons | "Buffel" is ook een scheldwoord voor een lomp persoon. |
| 12 | De Contractcobra's | De Bijbaanbeluga's | Medeklinkers "ctc" zijn lastig voor NT2-leerlingen; een cobra bij een contract klinkt als oplichting. Bijbaan past bij de lessen en bij de leeftijd. |
| 14 | De Rekeningreeën | De Rekeningreigers | "Reeën" (twee e's en een trema) is lastig uit te spreken en te lezen. |
| 16 | De Centenegels | De Centencavia's | Leest gemakkelijk als "Cente-negels". |
| 19 | De Bankbuizerds | De Banklama's | Veel leerlingen kennen het woord buizerd niet; "ui" plus "z" is lastig voor NT2. |
| 20 | De Studieschildpadden | De Studiekameleons | Schildpad staat voor traag: kan klinken als spot met wie langer over een studie doet. Ook lang (21 tekens) en "eschildp" is lastig. |
| 23 | De Kortingkoala's | De Kortingskoala's | Spelling: kortingscode, kortingsbon, dus met tussen-s. |
| 25 | De Inkomensijsvogels | De Fooienforellen | Leest als "inkomen-sijs-vogels"; ijsvogel is voor NT2 een lastig woord. Fooien horen bij een bijbaan. |
| 27 | De Stageooievaars | De Stagestieren | Vier klinkers op rij ("eooie"), moeilijk te lezen en te zeggen. |
| 34 | De Buffereekhoorns | De Bufferpanda's | Leest als "buffe-reek-hoorns". |


## Bekeken en gehouden (27)

De Budgetbevers, De Saldospechten, De Huurhazen, De Loonleeuwen, De Bonnetjesberen, De Zorgzebra's, De Kassakraaien, De Pinpinguïns, De Spaarmuizen, De Muntmarmotten, De Begrotingsbijen, De Premiepanters, De Factuurflamingo's, De Aflossingsalpaca's, De Huishoudhamsters, De Vakantiegeldvossen, De Dossierdolfijnen, De Werkwolven, De Opslagotters, De Garantiegiraffen, De Kostenkangoeroes, De Valutavalken, De Maandmieren, De Kluiskikkers, De Zakgeldzeehonden, De Pensioenpauwen, De Dekkingsdassen.

Afwegingen bij de twijfelgevallen:

- **De Aflossingsalpaca's** (21 tekens): aflossen is iets positiefs (een schuld kleiner maken), geen schaamte. Lang, maar goed te verdelen: aflossings, alpaca's. Gehouden.
- **De Vakantiegeldvossen** (21 tekens): lang, maar het eerste deel is een bekend woord. Een vos is slim, geen scheldwoord. Gehouden.
- **De Pinpinguïns**: de trema hoort bij de gewone spelling van pinguïn; hardop klinkt het grappig en duidelijk. Gehouden.
- **De Huishoudhamsters**: hamsteren (veel inslaan) is een onschuldige dubbele betekenis die bij geld past. Gehouden.
- **De Bonnetjesberen**: geen bekende negatieve betekenis voor deze leeftijd. Gehouden.
- **De Dossierdolfijnen**: dossier is een beetje saai, maar neutraal. Gehouden.

Niet gebruikt bij het vervangen: apen (scheldwoord met een racistische lading), varkens (scheldwoord, en gevoelig voor een deel van de leerlingen), ezels, ganzen en slangen (scheldwoorden of negatief), haaien bij bank of lenen (woekeraar), merknamen (Puma, Jaguar, Lynx, Tikkie, iDEAL) en DigiD.

## Hoe getest

- `cd platform/relay && npm test`: 100 tests groen (de namentest, de relay geeft "De Tegoedtijgers" als eerste naam, ook in workerd).
- `cd tests/e2e && npx playwright test specs/wedstrijd.spec.mjs --project=chromium`: 6 groen (namen in wachtruimte, bord en eindscherm).
- Precache-stempel in `platform/sw.js` en `platform/precache-manifest.json` opgehoogd, omdat `core/protocol.js` veranderde.

Niet getest: met echte leerlingen. Een korte check in een klas (laat drie namen hardop voorlezen) is een goede eerste stap bij de testles.
