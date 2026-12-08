# Rookproef voor een pilotdag

Speelt per les het docentenscherm (Ja) en drie tweetallen helemaal uit, één keer met een werkende backend en één keer met script.google.com geblokkeerd. Google wordt altijd gemockt: er gaat nooit iets naar Google. Ongeveer 40 seconden per les. Uitkomst: `GO` (exit 0) of `NO-GO` (exit 1, met de reden per regel).

Nodig: Node, Playwright (uit `tests/e2e/node_modules`), Google Chrome, en `pdftotext` voor de controle op het pakket.

```
cd tests/e2e/rookproef
python3 -I expected-from-pack.py ../../.. > expected.json   # slotcode en datum uit de gedrukte pilotpakketten
node smoke.mjs --local route-18                             # lokale kopie van de repo, zonder internet
node smoke.mjs https://ollie0409.github.io/escape18/ route-18   # de live site
```

Wat het controleert, per les en per modus:
1. `lessons.json` bereikbaar met 21 lessen.
2. Docentenscherm: Ja, Start, klascode in het goede formaat, klascode in de link, projectiemodus.
3. Slotcode van de les gelijk aan die in het pilotpakket (`expected.json`).
4. Drie tweetallen spelen de les uit (een met fouten eerst, een met hints); het slot gaat open.
5. Backend werkt: alle events komen aan. Backend geblokkeerd: de les gaat gewoon door.
6. Geen JavaScript- of consolefouten en geen verzoeken naar een andere host.

Google krijgt nooit een verzoek: de browser stuurt script.google.com en googleusercontent.com via een PAC-bestand naar een dode proxy (127.0.0.1:9). Een verzoek dat de mock mist (fetch keepalive bij het sluiten van een pagina) faalt dus, in plaats van een echte teacher_start in de live Sheet te schrijven (gebeurde op 7 december bij elke run in modus 'blocked').

Met de hand, 5 minuten (niet te automatiseren):
- [ ] Backend live (schrijft niets): GET op de `/exec`-URL uit `config.js` geeft "Escape 18 results endpoint v2.10" (zonder versienummer: de oude versie draait nog); POST met body `[]` geeft `"ok":true` en de verwachte versie (`"v":"2.10"`).
- [ ] Pakket-pdf geopend: juiste les, "Pakket gemaakt op" na de laatste lesbuild.
- [ ] `ict-test.html` op een laptop of Chromebook in een schoolnetwerk: ollie0409.github.io groen.
- [ ] Docentenscherm op 1366x768 en 1280x800: Ja en Nee zichtbaar zonder scrollen, klascode na Start in beeld.
- [ ] Eén tweetal-run met Nee (geen enkel verzoek naar Google).

Wanneer: zaterdag 12 december (volledig) en op de ochtend van elke pilotles tegen de live site. Bij NO-GO: de docent kiest Nee en gebruikt de papieren reserve uit het pakket.
