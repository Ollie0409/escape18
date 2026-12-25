# Lesstarters NL: schema (een bestand per starter)

Bestand: `tools/lesfabriek/starters/<slug>.json`, UTF-8. Slug = thema plus niveau, bv. `huren-vmbo-mbo`, `huren-havo-vwo`.

```json
{
  "slug": "huren-vmbo-mbo",
  "theme": "Huren",
  "niveau": "vmbo en mbo",
  "title": "Huren: op kamers",
  "lead": "Een korte regel voor het overzicht.",
  "statements": [
    {"text": "Stelling.", "klopt": true, "why": "Hoogstens 20 woorden.", "talk": "Praatvraag, niet over eigen geld, werk of huis?",
     "label": "Rijksoverheid, onderwerp", "bron_url": "https://...", "gelezen": "2026-12-23"}
  ],
  "action": "Een concrete actie voor deze week.",
  "help": ["Een plek voor hulp."],
  "goals": "optioneel: een regel voor de docent"
}
```

`niveau` is `vmbo en mbo` of `havo en vwo`. Precies 6 stellingen, 3 waar en 3 niet waar, geen vast patroon. Geen lange of korte streepjes.
`theme` is gelijk voor beide niveaus (het overzicht groepeert daarop). Elke `bron_url` staat in `docs/starters-bronnen.md` of in de `sources` van een Nederlandse les.
