# Afwijkingen tijdens de pilot

Afwijkingen van de lessen ten opzichte van de voorregistratie (`tools/voorregistratie.html`, v1.0, 8 december 2026). De voorregistratie zelf blijft ongewijzigd. Nieuwe afwijkingen komen onderaan, met datum en reden.

## 1. Woordkeuze in kamerteksten Route 18 en Verzekerd na je 18e (10 december 2026)

- **Wanneer:** 10 december 2026, branch `claude/pilot-wording-fixes`. Samengevoegd vóór de eerste pilotles van woensdag 16 december 2026.
- Gemerged: [bij merge invullen: datum] (commit [bij merge invullen: sha])
- **Wat:** alleen teksten in de kamers, niet in wat gemeten wordt.
  - Route 18, kamer 1 (vraag `havo`, Lina): situatie, vraag en uitleg onder de vraag maken duidelijk dat het om haar diploma gaat, niet om wat ze leuk vindt.
  - Route 18, kamer 2: uitleg van vraag `laat` legt "studiekeuzecheck" uit; "Dit neem je mee" zegt dat dezelfde data gelden in het eigen examenjaar voor wie nog geen eindexamen doet.
  - Route 18, kamer 3 (vraag `bsa`): de vraag zegt dat twee zinnen kloppen, de hint noemt dat aantal niet meer. "Dit neem je mee" zegt duidelijker wat er met de maanden studiefinanciering gebeurt.
  - Route 18, "Snel klaar?": de naam Noor is Mila geworden (Noor hoort bij Verzekerd).
  - Verzekerd, kamer 3: vraag `vrijwillig` vergelijkt met "zonder vrijwillig eigen risico" in plaats van "nu" en noemt de premiekorting; vraag `verwacht` zet de uitleg van "verwacht schadebedrag" in de situatie.
- **Niet veranderd:** start- en eindcheck vorm A en B (C1 tot C4, XA, B1 tot B4, XB), de terugblik, alle antwoordopties, alle goede antwoorden, de slotcijfers en de slotcodes (Route 18: 4379, Verzekerd: 2348). Gecontroleerd met een diff tegen `main` (36401ea): het deel `check` van beide lesbestanden is byte voor byte gelijk.
- **Waarom:** feedback van een docent die Route 18 in de klas zag (Lina, bsa) en de inhoudelijke review en de review van lesontwerp van 10 december 2026. De pilot loopt van havo 4 en vwo 4 tot vwo 6, dus een zin in kamer 2 gaat nu ook over wie nog geen eindexamen doet.
- **Gevolg voor de meting:** geen gevolg voor H1 tot H4. H1 en H2 gebruiken de start- en eindcheck, H3 gebruikt de terugblik en H4 gebruikt de docentvraag (`tools/voorregistratie.html`). De gewijzigde kamerteksten horen bij geen van die vier, dus er verandert geen invoer van een hypothese. De beschrijvende cijfers per kamervraag in het klasrapport (zoals "in één keer goed") horen bij deze tekst. Omdat de wijziging vóór de eerste les is gedaan, krijgen alle pilotklassen dezelfde versie.
- **Versies in de logs:** `route-18-v1.0-20261211-6a96b40` en `verzekerd-20261210-c00fdb5-e700e45`. Docentblad, Kamers op papier, pilotpakket en checklist dag 1 van beide lessen zijn opnieuw gemaakt.
- **Oude PDF's:** docenten kunnen sinds 7 december PDF's met de oude kamerteksten hebben ontvangen of geprint. Het verschil zit alleen in de woorden van de kamers, niet in antwoorden, codes of gemeten vragen. Het nieuwe pilotpakket en docent.pdf staan online op hetzelfde adres.

## 3. Rustige stijl op de les/-infopagina's en een startzin voor docenten (januari 2027)

- **Wanneer:** vanaf de merge van PR #143 (branch `claude/site-kwaliteit`), vóór de pilotlessen van januari 2027.
- Gemerged: 18 december 2026, via PR #143 (squash-merge naar main)
- **Wat, onderdeel a (stijl en beweging):** de nieuwe stijl en beweging (`assets/polish.css` en `assets/polish.js`) gelden ook op de `les/`-infopagina's voor docenten. De lesschermen van leerlingen (zoals `route-18/index.html` en `verzekerd/index.html`) laden polish niet. Voor leerlingen verandert er dus niets. De HTML van de `les/`-pagina's is niet gewijzigd.
- **Wat, onderdeel b (startzin):** de startzin voor docenten staat vanaf de merge op `docenten/index.html` en `en/teachers.html`, en in de docentenmaterialen en docentmails voor lessen vanaf januari 2027. De zin is: "Zeg bij de start: de eerste vier vragen laten zien wat je nu al weet. Aan het eind krijg je vergelijkbare vragen. Dan zie je wat je geleerd hebt." Dit geldt voor alle lessen, ook Verzekerd. Lessen in december 2026 kregen de zin niet.
- **Niet veranderd:** de vragen, de antwoorden, de start- en eindcheck, de slotcodes en de meting zelf.
- **Waarom:** de rustigere stijl maakt de infopagina's beter leesbaar (geen tekst die onzichtbaar is tot je scrolt) en is makkelijker te onderhouden. De startzin zegt leerlingen vooraf dat er aan het eind vergelijkbare vragen komen.
- **Gevolg voor de meting en de analyse:** de startzin is een verandering in de docentinstructie bij een gemeten onderdeel (H1 en H2). Per les wordt in het pilotregister vastgelegd of de startzin is gebruikt. In het rapport worden de resultaten met en zonder startzin apart getoond. De vooraf vastgelegde maat en de drempels veranderen niet.
- **Beperking:** de stijlwijziging op `les/` heeft geen gemeten onderdeel geraakt. Er wordt geen bewering gedaan over wat de startzin oplevert.
