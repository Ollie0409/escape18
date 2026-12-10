# Afwijkingen tijdens de pilot

Afwijkingen van de lessen ten opzichte van de voorregistratie (`tools/voorregistratie.html`, v1.0, 8 december 2026). De voorregistratie zelf blijft ongewijzigd. Nieuwe afwijkingen komen onderaan, met datum en reden.

## 1. Woordkeuze in kamerteksten Route 18 en Verzekerd na je 18e (10 december 2026)

- **Wanneer:** 10 december 2026, branch `claude/pilot-wording-fixes`. Samengevoegd vóór de eerste pilotles van woensdag 16 december 2026.
- **Wat:** alleen teksten in de kamers, niet in wat gemeten wordt.
  - Route 18, kamer 1 (vraag `havo`, Lina): situatie, vraag en uitleg onder de vraag maken duidelijk dat het om haar diploma gaat, niet om wat ze leuk vindt.
  - Route 18, kamer 2: uitleg van vraag `laat` legt "studiekeuzecheck" uit; "Dit neem je mee" zegt dat dezelfde data gelden in het eigen examenjaar voor wie nog geen eindexamen doet.
  - Route 18, kamer 3 (vraag `bsa`): de vraag zegt dat twee zinnen kloppen, de hint noemt dat aantal niet meer. "Dit neem je mee" zegt duidelijker wat er met de maanden studiefinanciering gebeurt.
  - Route 18, "Snel klaar?": de naam Noor is Mila geworden (Noor hoort bij Verzekerd).
  - Verzekerd, kamer 3: vraag `vrijwillig` vergelijkt met "zonder vrijwillig eigen risico" in plaats van "nu" en noemt de premiekorting; vraag `verwacht` zet de uitleg van "verwacht schadebedrag" in de situatie.
- **Niet veranderd:** start- en eindcheck vorm A en B (C1 tot C4, XA, B1 tot B4, XB), de terugblik, alle antwoordopties, alle goede antwoorden, de slotcijfers en de slotcodes (Route 18: 4379, Verzekerd: 2348). Gecontroleerd met een diff tegen `main` (36401ea): het deel `check` van beide lesbestanden is byte voor byte gelijk.
- **Waarom:** feedback van een docent die Route 18 in de klas zag (Lina, bsa) en de inhoudelijke review en de review van lesontwerp van 10 december 2026. De pilot loopt van havo 4 en vwo 4 tot vwo 6, dus een zin in kamer 2 gaat nu ook over wie nog geen eindexamen doet.
- **Gevolg voor de meting:** geen gevolg voor H1 tot H4, die alleen de start- en eindcheck gebruiken. De beschrijvende cijfers per kamervraag in het klasrapport (zoals "in één keer goed") horen bij deze tekst. Omdat de wijziging vóór de eerste les is gedaan, krijgen alle pilotklassen dezelfde versie.
- **Versies in de logs:** `route-18-v1.0-20261211-1cc8d67` en `verzekerd-20261210-c00fdb5-e700e45`. Docentblad, Kamers op papier, pilotpakket en checklist dag 1 van beide lessen zijn opnieuw gemaakt.
