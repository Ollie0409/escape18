# Staging op workers.dev

Een wijziging in dit bestand, gepusht naar `claude/wedstrijdmodus`, start de workflow `relay-staging` (`.github/workflows/relay-staging.yml`). Die controleert, bundelt, zet de live-modus op workers.dev en draait de rooktest. Zonder de geheimen `CLOUDFLARE_API_TOKEN` en `E18_PROEF_SLEUTEL` doet hij niets.

Alleen buiten schooltijd: een deploy verbreekt open verbindingen.

| Nr | Datum | Waarom |
|---|---|---|
| 0 | 23 december 2026 | Workflow klaargezet, nog zonder geheimen |
| 1 | 23 december 2026 | Eerste poging: staan de geheimen er al? |
| 2 | 28 december 2026 | De twee geheimen staan er |
| 3 | 28 december 2026 | Rooktest hersteld: geen verzonnen CF-Connecting-IP naar het echte Cloudflare |
