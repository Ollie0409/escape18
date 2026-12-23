# Drie twijfels, gelezen op 23 december 2026

Citaten komen via WebFetch (een samenvattend hulpmiddel, soms een opgeslagen kopie): vergelijk ze bij overname nog eens met de bron. Ik deed 45 oproepen, 5 boven de grens van 40. FOD Financiën: niet bereikbaar (robotcontrole, niet omzeild). Niets verstuurd, niets in de les aangepast.

## A. Familiale en schade aan het kot

**Verdict: te kort door de bocht.** Als algemene regel klopt de zin niet.

Zeker:
- Het KB van 12 januari 1984 ([officieuze Duitse vertaling](https://etaamb.openjustice.be/nl/koninklijk-besluit-van-12-januari-1984_n2007000313.html)) somt op wat verzekeraars **mogen** uitsluiten: "Von der Garantie können ausgeschlossen werden:". Daaronder vallen goederen onder bewaring (art. 6, 7°) en brandschade in een gebouw dat je huurt of bewoont (11°), behalve bij tijdelijk verblijf zoals in een hotel. Een verzekeraar mag dus ruimer dekken. De Nederlandse tekst las ik niet.
- [Wikifin, BA Familiale](https://www.wikifin.be/nl/budget-betalen-lenen-en-verzekeren/verzekeren/familie/ba-familiale): schade binnen een contract is niet gedekt (voorbeeld: vakantiehuis).

Verschilt per polis:
- [AXA Comfort Privéleven, versie 10.2021](https://cdn.website.axa.be/nl-be/-/media/axa-documents/library-public/cg/9/8/1/d/0/4183784-02/Comfort%20Priv%C3%A9-leven%20-%20Algemene%20Voorwaarden%20-%2020211011.pdf?rev=7aed014f9d2f4e95a78ff729456b32ec), 1.2.E, dekt contractuele aansprakelijkheid bij tijdelijk verblijf, ook "aan de studentenkamer die uw kind huurt tijdens zijn studies." Tot € 50.000. Brand is uitgesloten voor zover een brandpolis die kan verzekeren. Deels gelezen; of dit de huidige versie is, weet ik niet.
- [Argenta](https://www.argenta.be/content/dam/argenta/documenten/verzekeringen/familialeverzekering/algemene-voorwaarden-familiale-bescherming.pdf) sluit goederen onder bewaking uit; in het gelezen deel staat geen studentenkamer.
- [Assuralia](https://press.assuralia.be/ken-je-risicos-op-kot): "De brandverzekering van de ouders dekt immers ook de kamer die een kind betrekt ten behoeve van zijn studies."

Betrouwbaarheid: hoog dat het per polis verschilt (een polis die wel dekt volstaat).

Regelzin (17 woorden): **Schade aan je kot zelf dekt de familiale niet altijd. Vraag na welke verzekering dat wel doet.**

### Vervangingen in vl-verzekerd.json

| Pad | Huidig | Nieuw |
|---|---|---|
| $.rooms[2].rules.lines[2][1] | De familiale betaalt geen schade aan je kot zelf, want dat huur je. Schade aan anderen, (...) | Schade aan je kot zelf dekt de familiale niet altijd. Vraag na welke verzekering dat wel doet. Schade aan anderen, (rest ongewijzigd) |
| $.rooms[2].questions[1].lines[4][1] | De familiale van mijn ouders betaalt ook de schade aan mijn kot zelf. | De familiale van mijn ouders betaalt altijd de schade aan mijn kot zelf. |
| $.rooms[2].questions[1].explain | (...) De familiale betaalt geen schade aan iets wat je huurt. | (...) De familiale dekt schade aan je kot niet altijd. |
| $.rooms[2].questions[1].sheet en $.teacher.answers.rows[9][2] | zin 5 (de familiale betaalt geen schade aan het kot zelf) | zin 5 (de familiale dekt je kot niet altijd) |
| $.rooms[3].recall.q | Betaalt de familiale van je ouders schade aan je kot zelf? | Betaalt de familiale van je ouders altijd schade aan je kot zelf? |
| $.rooms[3].recall.options[1][1] | Nee, want je huurt het kot | Nee, dat hangt van de polis af |
| $.rooms[3].recall.fix | De familiale betaalt geen schade aan iets wat je huurt. Daarvoor is er een woonverzekering. | Niet altijd: dat hangt van de polis af. Kijk ook naar de woonverzekering. |
| $.rooms[3].recall.short.s | (...) betaalt schade aan je kot zelf. | (...) betaalt altijd schade aan je kot zelf. |
| $.debrief[2] | (...) betaalt ook schade aan je kot zelf. | (...) betaalt altijd schade aan je kot zelf. |
| $.teacher.answers.rows[17][2] | 2: de familiale betaalt geen schade aan iets wat je huurt. | 2: dat hangt van de polis af. |
| $.boss.items[16] (rij "kraan") | Je laat de kraan open en je kot loopt onder water | Er is brand op je kot en de muren zijn beschadigd |
| $.boss.items[16].fix | (...) Schade aan je kot zelf: een woonverzekering. | (...) Brandschade aan je kot: een woonverzekering. |

Antwoordsleutels blijven gelijk.

### Zelfde probleem in zaak 2
AXA dekt ook gehuurde vakantiewoningen bij tijdelijk verblijf. De puzzels met de verzonnen polis blijven juist, de algemene regel niet:
- $.rooms[1].rules.lines[1][1]: begin met "Niet gedekt in deze polis:" in plaats van "Niet gedekt:".
- $.boss.items[7].text: "Elke familiale betaalt een bed dat je kapotmaakt in een gehuurd vakantiehuis." Fix: "Niet waar: dat hangt van de polis af." Antwoord blijft "niet waar".
- $.teacher.goal, punt 2: "niets wat je huurt" wordt "vaak niets wat je huurt".
- $.rooms[2].teacherDetail: vervang de opmerking "afleidingen" voor de familialezin door de AXA-bron.

## B. 650 uur en 80 uur

**Verdict: bevestigd.** Geen wijziging.
- [Vlaanderen.be](https://www.vlaanderen.be/vlaams-groeipakket-behouden-voor-wie-werkt-en-studeert): "Als de 650 uren per jaar van een studentenovereenkomst overschreden zijn, worden de extra uren meegerekend" "binnen de limiet van 80 uur."
- [Securex](https://www.securex.be/nl/lex4you/werkgever/themas/aanwerven-arbeidsovereenkomst/bijzondere-overeenkomsten/groeipakket-in-het-vlaamse-gewest-en-studentenarbeid): "De extra uren worden dan meegerekend binnen de limiet van 80 uur"

Betrouwbaarheid: hoog (overheid plus sociaal secretariaat). Een uitgerekend voorbeeld met beide contracten in één maand vond ik niet; de Groeipakketgids geeft er geen. Een andere vlaanderen.be-pagina noemt in de opgehaalde kopie nog 600 uur (verouderd).

## C. Belastinggrenzen, inkomsten 2026

**Verdict: bevestigd** voor beide bedragen.
- [Vlaanderen.be](https://www.vlaanderen.be/werken/werken-als-student/werken-als-jobstudent): "15.971,43 euro (cijfer voor 2026)", bruto na sociale bijdragen.
- [Securex](https://www.securex.be/nl/lex4you/werkgever/themas/aanwerven-arbeidsovereenkomst/bijzondere-overeenkomsten/blijft-de-student-fiscaal-ten-laste-van-zijn-ouders): bruto belastbaar "22.385,00"; het netto grensbedrag geldt "voor alle studenten, ongeacht hun gezinssituatie".
- [Wolters Kluwer](https://assets.contenthub.wolterskluwer.com/api/public/content/3075781-fiscale-grensbedragen-jef-wellens-d6176dd4f9?v=af8fd538): € 12.300 netto en € 7.010 vrijstelling. Eigen controle: (22.385 min 7.010) x 0,8 = 12.300.
- Afwijking: [AC West-Vlaanderen](https://www.acwvl.be/en/jobstudent-dit-moet-je-weten-over-uren-belastingen-en-groeipakket/) (datum onbekend) schrijft € 15.971,34, vermoedelijk een tikfout.

Gezinstype: in 2026 één grens voor ten laste. Betrouwbaarheid: hoog.

**Loon na 650 uur: niet te bepalen** uit deze bronnen. De grenzen zijn jaartotalen, maar de vrijstelling van € 7.010 hangt aan de studentenovereenkomst. Geen bron zei iets over loon na 650 uur. De les zegt al "alleen loon als jobstudent". Voorzichtige aanpassing: $.rooms[3].docs.loon.note, huidig "Amira en Kaat werkten het hele jaar door, ook na hun 650 uur.", nieuw "Al hun loon komt uit studentenovereenkomsten." Geen puzzel, hint of antwoord verandert.
