# De Vlaamse en de Duitse site online zetten

Stand 23 december 2026. Er staat nog niets online en er is niets besteld. Het pakket komt uit `tools/expansie-site/`. Voor Vlaanderen is het adres `https://vlaanderen.escape18.nl/`, voor NRW `https://nrw.escape18.nl/`.

## 1. Pakket maken

```
cd tools/expansie-site
python3 build.py vl                      # voorbeeld in dist/vl, met noindex en een gele balk
python3 build.py de --bron /pad/naar/een/worktree/van/de/Duitse/branch
python3 check.py vl                      # links, contrast, verzoeken naar buiten, .htaccess, elke les gespeeld
python3 build.py vl --release            # echte versie; stopt met een lijst zolang er iets openstaat
```

Vul eerst `identiteit.json` in (acht regels). De lessen en de bladen komen bij elke build vers uit de repository. Is het uiterlijk van zaak 1 veranderd, draai dan `beelden.py` en daarna `build.py` opnieuw. Upload alleen een pakket van `--release` waar `check.py` GOED bij zegt.

## 2. Bestellen (Olivier, kost geld)

1. Hetzner, Webhosting S, op naam van de stichting. SFTP zit erin; SSH niet. Servers staan in Duitsland ([overzicht](https://docs.hetzner.com/managed/webhosting/overview/)). De maandprijs konden we niet aflezen: kijk op de bestelpagina.
2. Voeg `escape18.nl` toe als extern domein. Dat kost volgens het overzicht € 0,64 per maand zonder btw. Het domein zelf blijft bij TransIP.
3. Maak in konsoleH de subdomeinen `vlaanderen` en `nrw`, elk met een eigen map. **Vraag vooraf aan Hetzner** of dat kan bij een extern domein en of een subdomein apart kost; de documentatie zegt het niet. De `.htaccess` werkt alleen als elke site in de hoofdmap van zijn subdomein staat.

## 3. Verwerkersovereenkomst en logbestanden (vóór de site opengaat)

1. Sluit de overeenkomst in de klantomgeving: [accounts.hetzner.com/account/dpa](https://accounts.hetzner.com/account/dpa). Vul in: soort gegevens "IP-adres en technische gegevens in logbestanden", betrokkenen "bezoekers van de site, onder wie leerlingen en leerkrachten". Zet de datum in `identiteit.json`.
2. Volledige IP-adressen wist Hetzner na zeven dagen. Logbestanden met een onherkenbaar IP-adres blijven **zonder einddatum** staan, tenzij je zelf een termijn kiest ([Hetzner](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner/)). Stel in konsoleH een termijn in (voorstel: 30 dagen) en zet hetzelfde getal in `identiteit.json`. Anders klopt de privacytekst niet.

## 4. DNS bij TransIP

Zoek in konsoleH het IPv4- en IPv6-adres van de server op (Details, Hosting Server). In het controlepaneel van TransIP: Domein, `escape18.nl`, DNS ([handleiding](https://www.transip.nl/knowledgebase/405-een-a-record-instellen)).

| Naam | TTL | Type | Waarde |
|---|---|---|---|
| `vlaanderen` | 5 minuten | A | IPv4 van de server |
| `vlaanderen` | 5 minuten | AAAA | IPv6 van de server |

Voor NRW hetzelfde met `nrw`. Verander de nameservers en de andere records niet. Het kan tot 24 uur duren.

Vraag daarna in konsoleH bij SSL/HTTPS een Let's Encrypt-certificaat aan voor het subdomein. Toont konsoleH een TXT-record, zet dat dan letterlijk bij TransIP ([Hetzner](https://docs.hetzner.com/managed/ssl/ssl-guide/)). Wacht met uploaden tot het certificaat er is: de `.htaccess` stuurt alles naar https.

## 5. Uploaden met SFTP

1. Programma zoals FileZilla of WinSCP, poort 22, server `wwwXXX.your-server.de` uit konsoleH ([Hetzner](https://docs.hetzner.com/managed/administration-on-konsoleh/access-details/ftp-sftp/)).
2. Zet verborgen bestanden aan in het programma: er is een `.htaccess` in de hoofdmap en in elke lesmap.
3. Upload de **inhoud** van `dist/vl/` naar de map van het subdomein (onder `public_html`). Bij een nieuwe versie: `index.html` en `.htaccess` van een les altijd samen, anders blokkeert de beveiliging het script van de les.

## 6. Testen (tien minuten)

- `http://vlaanderen.escape18.nl/` springt naar https, een verzonnen adres geeft de eigen 404-pagina.
- Leerkrachtenscherm van elke les: Start de les, scan de QR-code met een gsm, speel één zaak.
- Leerkrachtenblad opent en noemt de juiste naam en het juiste adres.
- Eén keer op een toestel in een schoolnetwerk.
- Fout 500? Hernoem `.htaccess` in de hoofdmap. Werkt het dan wel, dan staat een regel erin die Hetzner niet toelaat.

De `.htaccess` is hier getest op Apache 2.4, nog niet bij Hetzner zelf.

## 7. Terugdraaien

- **Slechte versie:** upload het vorige pakket opnieuw. Bewaar elk online gezet pakket als zip met datum. Hetzner bewaart ook veertien dagen nachtelijke back-ups, terug te zetten via konsoleH.
- **Site moet weg:** haal het A- en het AAAA-record weg bij TransIP. Dat raakt de Nederlandse site niet.
- Na een bezoek onthoudt een browser 30 dagen dat dit subdomein https gebruikt. Zet https dus niet uit.
