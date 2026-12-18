# Gereedschap: bronnen

Bronnen voor de feiten op de pagina's onder `gereedschap/` (december 2026). Elke claim is gelezen op de bronpagina zelf.
Gelezen op 18 december 2026, tenzij anders vermeld. Namen, bedragen en links in de voorbeeldberichten en op de voorbeeldloonstrook zijn verzonnen;
de afzenders van de nepberichten (Boetepunt, BankNoord, Belastingteruggave NL, @snelcash.kay, Mark_1994) zijn verzonnen; voor elke naam is
gezocht of er een bestaande organisatie of afkorting zo heet (18 december 2026, niets gevonden). Nep-links staan op het gereserveerde domein `.example`
en werken niet. (Eerder stond er "CBB-Boete"; CBb is de afkorting van het College van Beroep voor het bedrijfsleven, daarom vervangen.)

## Wanneer opnieuw controleren

- Minimumloon (loonstrook.html): de tabel geldt vanaf 1 januari 2027 (gecontroleerd op 18 december 2026; de bron noemt geen einddatum).
  `tests/e2e/specs/gereedschap.spec.mjs` geeft vanaf 1 juni 2027 een waarschuwing (annotatie en console), zonder te falen. Vanaf 1 juli 2027
  toont de pagina zelf een zin dat de bedragen verouderd kunnen zijn.
- Eigen risico (begrippen.html): bedragen voor 2026 en 2027. Zelfde spec: waarschuwing vanaf 1 december 2027.
- Alle andere bronnen: vóór elk schooljaar.

## Nep of echt? (nep-of-echt.html)

13 voorbeeldberichten: 8 nep en 5 echt. Elke ronde trekt 10 berichten, waarvan 2 tot 5 echt, in willekeurige volgorde.

| Claim op de pagina | Bron | Gelezen |
|---|---|---|
| Verkeersboetes int het CJIB; mail, sms of appje over niet betaalde bedragen bij het CJIB is vals | https://www.rechtspraak.nl/onderwerpen/verkeersovertredingen/procedures ("U kreeg een verkeersboete (Mulderbeschikking) van het Centraal Justitieel Incasso Bureau (CJIB)"); https://www.cjib.nl/zoek-aliassen/spam ("Mail, sms of appje ontvangen over niet betaalde bedragen bij het CJIB? Deze is vals!", 6 juli 2025); ook https://cjib.nl/cjib-never-sends-fines-or-reminders-email | 18-12-2026 |
| Een bericht dat bang maakt of haast geeft is een teken van een vals bericht; DigiD stuurt nooit berichten met een link of QR-code; medewerkers vragen nooit om inloggegevens; DigiD stuurt automatisch een bericht als er iets in je account wijzigt (zoals een aanvraag of het activeren van de app) | https://www.digid.nl/veiligheid/herken-een-vals-bericht | 18-12-2026 |
| Na de aanvraag komt binnen 5 werkdagen een brief met activeringscode naar het adres waarop je ingeschreven staat; gebruik de laatst ontvangen code | https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen | 18-12-2026 |
| Klik nooit op links in een bericht dat je niet vertrouwt | https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/cybercrime-en-cybersecurity/phishing | 18-12-2026 |
| Belastingdienst: nooit directe betaalverzoeken; vraagt nooit per WhatsApp, sms, mail of telefoon om persoonlijke gegevens; betalen gaat altijd naar een bankrekeningnummer, met een brief of aanslag met betaalinformatie; aanslagen staan altijd in Mijn Belastingdienst; log in om te controleren; controleer het rekeningnummer; al betaald aan een onbekend rekeningnummer: direct contact met je bank; "De afzender lijkt dan de Belastingdienst, maar is dat niet" | https://www.belastingdienst.nl/wps/wcm/connect/nl/contact/content/valse-whatsapp-berichten-sms-berichten-mails-apps-brieven-of-telefoontjes | 18-12-2026 |
| E-mailmelding aanzetten in MijnOverheid; post lezen in de Berichtenbox of de Berichtenbox-app; DigiD nodig om in te loggen | https://www.belastingdienst.nl/wps/wcm/connect/nl/digitale-post/content/digitale-post-van-de-belastingdienst | 18-12-2026 |
| WhatsApp van een bekende: nieuw nummer, oude nummer verwijderen, daarna geld voor een probleem dat snel opgelost moet worden; bel het nummer uit je contacten | https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-whatsapp-bericht-van-een-bekende/ | 18-12-2026 |
| Betaalverzoek van 1 cent door een zogenaamde koper; het linkje gaat naar een nepwebsite; ga er niet op in en klik niet | https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-betaalverzoek-voor-1-cent/ | 18-12-2026 |
| Een echte bank vraagt nooit (telefoon, mail, sms, brief) om een wachtwoord, pincode of beveiligingscode, om op een link te klikken om in te loggen, of om de betaalpas op te sturen (ook niet om te recyclen); berichten over iets dringends (blokkade) zijn een teken van phishing | https://www.veiligbankieren.nl/fraude/phishing/ (gewijzigd 24 maart 2026) | 18-12-2026 |
| Oplichters doen zich voor als bankmedewerker, soms met het nummer van de bank op je scherm, en hebben altijd een smoes; een bank vraagt nooit naar je inlogcode of om geld over te maken; geen geld naar een "veilige" rekening | https://www.dnb.nl/betrouwbare-financiele-sector/tips-om-nepsites-verdachte-mails-en-telefoontjes-te-herkennen (gewijzigd 27 augustus 2026) | 18-12-2026 |
| Geldezels: berichten op sociale media die snel geld beloven; rekening of pinpas uitlenen aan criminelen; grote pakkans; strafblad, schade betalen, rekening geblokkeerd en opgezegd | https://www.nvb.nl/nieuws-en-verhalen/nvb-7-op-10-jongeren-onbekend-met-grote-pakkans-geldezels/ (19 september 2024) | 18-12-2026 |
| Geldezels veroordeeld tot taakstraffen en terugbetalen; strafblad maakt bijvoorbeeld een hypotheek moeilijker | https://www.om.nl/actueel/nieuws/2022/01/28/themazitting-met-geldezels-beste-mensen-trap-er-niet-in | 18-12-2026 |

Niet gebruikt, want niet bij een officiële bron bevestigd: dat echte CJIB-boetes per brief of in de Berichtenbox komen, en dat mails van
MijnOverheid geen links bevatten. Het spel zegt daar daarom niets over.

## Ontleed je loonstrook (loonstrook.html)

| Claim | Bron | Gelezen |
|---|---|---|
| Op de loonstrook staan: brutoloon en waaruit het bestaat, pensioenpremie (als je pensioen opbouwt), het wettelijk minimumloon dat voor je geldt, namen van werknemer en werkgever, periode, uren, of het contract schriftelijk is, voor onbepaalde tijd, of een oproepovereenkomst; maandelijkse loonstrook niet verplicht; wel bij het eerste loon en bij een verandering in loon of loonheffingen | https://www.rijksoverheid.nl/onderwerpen/arbeidsovereenkomst-en-cao/vraag-en-antwoord/wat-staat-er-op-mijn-loonstrook | 18-12-2026 |
| Minimumloon per uur vanaf 1 januari 2027: 21+ € 15,29; 20 € 13,38; 19 € 11,47; 18 € 9,56; 17 € 7,65; 16 € 6,12; 15 € 4,59 (bruto) | https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027 (gewijzigd 11 november 2026) | 18-12-2026 |
| Werkgever houdt alvast belasting in: loonheffing; recht op loonheffingskorting; bij meer banen tegelijk maar bij 1 werkgever laten toepassen | https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/ik-werk-in-loondienst | 18-12-2026 |
| Vakantiegeld minimaal 8% van het brutoloon; meestal in mei of juni; staat op de loonstrook | https://www.rijksoverheid.nl/onderwerpen/vakantiedagen-en-vakantiegeld/vraag-en-antwoord/hoe-hoog-is-mijn-vakantiegeld | 18-12-2026 |

De rekenvoorbeelden (40 uur × € 10,20 = € 408,00; 8% = € 32,64; netto € 395,76) zijn verzonnen en kloppen onderling. De loonheffing van
€ 0,00 is een keuze voor het voorbeeld; de pagina zegt alleen dat de korting in dit voorbeeld groter is dan de belasting.

## Begrippenlijst (begrippen.html)

| Begrip | Bron | Gelezen |
|---|---|---|
| Aanmaning: minstens 1 betalingsherinnering vóór incassokosten; 14 dagen om te betalen | https://www.rijksoverheid.nl/vraag-en-antwoord/schulden/wanneer-incassobureau | 18-12-2026 |
| Bruto en netto: werkgever houdt loonheffing in; brutoloon staat op de loonstrook | https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/ik-werk-in-loondienst, https://www.rijksoverheid.nl/onderwerpen/arbeidsovereenkomst-en-cao/vraag-en-antwoord/wat-staat-er-op-mijn-loonstrook | 18-12-2026 |
| BSN: eigen persoonsnummer voor contact met de overheid; op paspoort, rijbewijs en identiteitskaart | https://www.rijksoverheid.nl/onderwerpen/privacy-en-persoonsgegevens/vraag-en-antwoord/wat-is-het-burgerservicenummer-bsn | 18-12-2026 |
| Deurwaarder: met vonnis inschakelen; beslag op deel van inkomen of uitkering; incassobureau mag geen beslag leggen | https://www.rijksoverheid.nl/vraag-en-antwoord/schulden/wanneer-incassobureau | 18-12-2026 |
| DigiD: Digitale Identiteit; laten zien wie je bent bij (semi)overheid, zoals Belastingdienst, onderwijs, zorg, pensioenfonds | https://www.rijksoverheid.nl/onderwerpen/digitale-overheid/vraag-en-antwoord/wat-is-digid; https://www.digid.nl/veiligheid/herken-een-vals-bericht | 18-12-2026 |
| Eigen risico: verplicht bedrag; vanaf 18 jaar bij zorg uit het basispakket; 2026 € 385, vanaf 2027 € 400; huisartsenzorg (ook huisartsenpost) valt er niet onder | https://www.rijksoverheid.nl/onderwerpen/zorgverzekering/vraag-en-antwoord/eigen-risico-zorgverzekering (gewijzigd 17 november 2026) | 18-12-2026 |
| Strafbeschikking: OM legt zelf een straf op voor veel voorkomende strafbare feiten, zoals geldboete, taakstraf of schadevergoeding; geen celstraf | https://www.om.nl/onderwerpen/strafbeschikking | 18-12-2026 |
| Verzet: binnen 14 dagen nadat je van de strafbeschikking weet; niet betalen tot het verzet is behandeld; daarna beslist de officier van justitie | https://www.om.nl/onderwerpen/strafbeschikking/verzet ("U moet binnen 14 dagen nadat u op de hoogte bent van de strafbeschikking in verzet gaan."; "Betaal niet tot uw verzet is behandeld") | 18-12-2026 |
| Toeslag: geld van de overheid voor huur, zorg en kinderopvang; elke maand als voorschot; na de definitieve berekening nog geld krijgen of terugbetalen | https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/hoe_werken_toeslagen/wat-zijn-toeslagen | 18-12-2026 |

Correctie: eerder stond hier dat de termijn voor verzet niet op de OM-pagina te lezen was. Dat klopte niet: de OM-pagina noemt 14 dagen
(en tot zes weken na toezending bij een strafbeschikking binnen vier maanden na de overtreding met een geldboete tot € 340). De begrippenlijst
noemt nu de algemene termijn van 14 dagen.

## Klasgereedschap

- Tweetallen en goud-teller bevatten geen feiten. De goud-teller telt alleen het aantal tweetallen met goud, zoals de spelleiderskaart van
  Route 18 (`tools/spelleiderskaart-route-18.html`) en afwijking 2 in `docs/pilot-afwijkingen.md` het vragen: "Handen omhoog: wie had goud?",
  het aantal op het bord, geen vraag naar brons, geen namen bij de rang. Geen rang per tweetal, geen zilver of brons, geen geld, geen drempels.
- QR-code: leest `lessons.json` (alleen lessen met status `live`) en maakt de code met `platform/docent/qr.js`, de eigen QR-code van
  Escape 18 (byte mode, foutcorrectie M, geschreven naar ISO/IEC 18004; valt onder de LICENSE van deze repository). Geen externe dienst.
