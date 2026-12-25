# Itembank: vragen uit de API-runs van december 2026

Per les een bestand `<slug>.json` met vragen, uitleg bij foute antwoorden (`zekerMaar`), een doe-blok (`doeHetNu`) en een lijstje dure fouten (`actie`).
Twee API-runs maakten 703 meerkeuzevragen. Hier staan er 612. De rest is weg: niet gesteund door de lesdata (18), twijfel (53) of een controlevraag zonder lesstof (20). De telling per les staat in `overzicht.json`.

## Wat is wel en niet gecontroleerd

| | Wat het betekent |
|---|---|
| **Alles is geschreven door modellen.** | Geen mens heeft deze bank vastgesteld. |
| `controle: "gesteund"` | Een tweede model legde het item naast de lesdata en vond de regel terug. Het las de bron zelf niet. |
| `controle: "hersteld en daarna gesteund"` | Eerst twijfel of fout, herschreven, daarna gesteund. |
| `bronnen` | Sleutels uit de les. Naam, link en datum van controle staan bovenaan in elk bestand. Die datum hoort bij de les, niet bij dit item. |
| **Niet gecontroleerd** | Of leerlingen het item begrijpen, hoe moeilijk het is, en of de afleiders werken. Bedragen van 2026 (zoals het minimumloon in Je eerste bijbaan) gelden niet in 2027. |

**Let op bij zeven lessen.** Op 23 december 2026 zijn de lessen zelf aangescherpt (#155), na de API-runs. Items die er nog de oude tekst van hebben, zijn niet apart gemerkt. Het gaat om: aanvullende beurs (de eerste 5 maanden *studiefinanciering* op hbo en universiteit, de eerste 12 op mbo 3 en 4), stoppen voor 1 februari (alleen de eerste keer prestatiebeurs), aangifte zonder brief (5 jaar geldt als je geld terugkrijgt), wijzigingen voor toeslagen (meteen, uiterlijk binnen 4 weken) en huurtoeslag (wel een grens bij het berekenen). Lessen: Je eerste bijbaan, Op kamers, Huren, Studiefinanciering, Studiefinanciering in het mbo, DUO en Toeslag en aangifte.

## Status per item

| `status` | Aantal | Gebruik |
|---|---|---|
| `kandidaat` | 157 | Vorm in orde, lijkt niet op een gemeten vraag. Lees het item voor gebruik. |
| `nakijken` | 30 | Zie `punten`: meestal is het goede antwoord strikt het langst of het kortst, of er is een taalpunt. |
| `niet voor pilot` | 425 | Lijkt op een vraag uit de start- of eindcheck (`lijktOpMeting` zegt welke), of is als variant daarvan gemaakt. **Niet gebruiken in een les, terugblik of oefening zolang de pilot loopt.** Daarna wel bruikbaar als extra vorm van de check. |

De vergelijking met de checks (van de les zelf en van de pilotlessen Route 18 en Verzekerd) is automatisch: 5 woorden achter elkaar gelijk, of grotendeels dezelfde inhoudswoorden. De items `kandidaat` en `nakijken` zijn daarna één keer gelezen door Claude (23 december 2026); negen items kregen toen alsnog `niet voor pilot`.

## Wat is er al mee gedaan

82 items (`gebruiktInTerugblik`) zijn de basis van de Terugblik op het bord (`terugblik/`). Ze zijn herschreven, dus **de tekst in `tools/terugblik/vragen/` is de goede, niet die hier**. 23 vragen in de Terugblik zijn nieuw geschreven uit de lesdata.

## Opnieuw maken

De API-uitvoer staat buiten de repository.

```
python3 tools/terugblik/kies.py --api <map met per-les/> bank
python3 tools/terugblik/kies.py --api <map met per-les/> toon maandbudget
```

Ideeën voor de lessen na de pilot: [kansen.md](kansen.md).
