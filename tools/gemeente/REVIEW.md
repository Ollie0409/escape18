# Review: what could not be verified (8 Dec 2026)

Every item in `data/*.json` was opened on 8 Dec 2026 (unless the item says otherwise) and carries its source URL. This file lists what was
left out, what is thin, and where official pages disagree. Fetch tool: WebFetch; some sites cannot be fetched at all (the robots.txt of the
Zeeuwse Bibliotheek, Bibliotheek Waterweg and Bibliotheek Maassluis could not be read), so their library help is not in the files.

## Left out in every file
- Banks and insurers (rule of the plan). No e-mail addresses (domains are not in the allow list of `content.spec.mjs`). `teacherOnly` is empty
  except for Voorne aan Zee (kept as in PR #78).
- Personal mobile numbers or e-mail addresses of named workers (Veens Welzijn contact persons, the coordinator of SchuldHulpMaatje Walcheren,
  the coordinator of Stichting Over Hoop Maassluis).
- Het Juridisch Loket: only the national page and number (0800 8020, weekdays 9.00 to 17.00); no local branch or visiting hours printed.

## Voorne aan Zee
Taken unchanged from PR #78 (verified 6 Dec 2026 by the lesfabriek). On 8 Dec the pages of the gemeente, the Informatiepunt, the 18worden page and
Stichting PUSH were opened again; phone numbers and times are the same. Open: Stichting PUSH phone is printed as 0181 316688 on the contact page
and as 0181 31 66 88 in the file (same number). The item dates stay 6 Dec.

## Veenendaal
- Not fetched or no page found: Sociaal Startpunt Veenendaal (only seen as a link), a jongerenloket, the Veenendaalpas (not help).
- "Achttien worden" page of the gemeente: the fetch tool returned a stored copy of 12 Nov 2026; the item says 2026-11-12.
- Veens Welzijn: the page names four youth workers with mobile numbers; none is used. No opening times on the page.
- Budgetloket phone: 0318 538 830 on the Budgetloket page, 0318 538 538 (the gemeente) on the overview page. The first is used.

## Barneveld
- No jongerenwerk or jongerenloket page found (`barneveld.nl/jongerenwerk` does not exist; the Welzijn Barneveld site has no youth page; the
  gemeente's "Jeugd" page only lists the CJG and the minimaregelingen).
- CJG Barneveld: the page prints no phone, address or times; the walk-in line (every workday except Wednesday) comes from a news item on the page.
- Bibliotheek Barneveld: the Informatiepunt page prints no phone or times; the "Spreekuren" page was not opened. No library phone number used.
- Geldvraag Barneveld: footer says 2023; it is linked from the gemeente page, so it is kept.
- Plinkr HUB and Bureau Zelfstandigen (named on the gemeente page) not checked.

## Goeree-Overflakkee
- No jongerenwerk page found (`/jongerenwerk`, `/jongeren`, `/jeugd` do not exist on the gemeente site).
- Schuldhulpmaatje page prints 14 0187 as "Telefoonnummer", but that is the gemeente's number in the page footer; not used for this item.
- The Informatiepunt page prints the gemeente address in its footer, not the library's; no address used. The WhatsApp number is printed on that page.
- "Ouder dan 18 jaar" is the wording of the gemeente page for schuldhulp; the card says the same.
- Geldfit, Formulierenhulp, Kindpakket, Voedselbank and Kledingbank are linked on the gemeente page but were not opened.

## Middelburg
- No Informatiepunt Digitale Overheid page found (`middelburg.nl/informatiepunt-digitale-overheid` does not exist; the Zeeuwse Bibliotheek site
  could not be fetched). No jongerenwerk or jongerenloket page found. Only four items.
- Humanitas Thuisadministratie Walcheren and the Formulierenbrigade of Vizita (walk-ins in the Zeeuwse Bibliotheek, no times printed) are named on
  gemeente pages but were not opened.
- Orionis: phone hours 8.00 to 17.00 (geldzorgen page) differ from the office hours 8.15 to 16.30 on the same page; the phone hours are used.
  No e-mail address. Orionis' office is in Vlissingen; the walk-in in Middelburg is in the library (Kousteensedijk 7).
- SchuldHulpMaatje Walcheren: the national free number 071 2000 100 is used, not the coordinator's number.

## Schiedam
- Bibliotheek Waterweg could not be fetched: no library times; the IDO item uses the gemeente page (in the Korenbeurs, times on the library site).
- Wijkondersteuningsteam: wotschiedam.nl prints 010 316 00 99 (used), Stroomopwaarts lists 010 754 15 15 (and an e-mail address). Not resolved.
- JIT Schiedam: only the age (12 to 23) and the dock.nl link come from the Stroomopwaarts page; the dock.nl page itself does not mention JIT
  (it lists tienerwerk, a Tienerhub in Wijkhuis Oost and the Wijkinloop). Kept thin on purpose.
- No jongerenloket found. Schuldhulpmaatje Schiedam (Stichting Voor Elkaar) and the Formulierenbrigade walk-in times (stored copy of 12 Nov) not used.
- The "Achttien worden" page prints no debt help; it points to the WOT.

## Vlaardingen
- The Jongeren Perspectief Fonds (18 to 27 years) is closed for new applications: left out. No jongerenwerk page found on vlaardingen.nl.
- Wijkteams Vlaardingen print three phone numbers (010 473 1033, 010 473 10 33 and 010-4351022 in the header); the first two are the same and are used.
- The "18 jaar" page (last changed 5 Sep 2025) lists the Holy IDO on Fridays 14.00 to 16.00; the IDO page (changed 8 Jun 2026) says Wednesdays
  11.00 to 13.00. The IDO page is used. The IDO page does not say it is free.
- Bibliotheek Vlaardingen: no phone of its own printed; the gemeente number is used.

## Maassluis
- No schuldhulp page found on maassluis.nl (`/schulden`, `/schuldhulpverlening` do not exist); schuldhulp goes through Stroomopwaarts, so the
  Stroomopwaarts pages are the sources. No Informatiepunt or library page found (library site not fetchable; `maassluis.nl/informatiepunt-digitale-overheid` does not exist).
- Jongerenwerk: the gemeente page names Welzijn E25, inBlik (Koningshoek 93.050) and the school bus; no age or times. The E25 jongerenwerk site
  (`jongerenwerk.e25.nl`) was not opened; the E25 phone number (Wateringen office) is not used; 14 010 is the gemeente's number.
- Humanitas Thuisadministratie and Stichting Over Hoop (listed by Stroomopwaarts) not used: only an e-mail address or a personal number is printed.
- Formulierenbrigade: fetch tool returned a stored copy of 12 Nov 2026; the item says 2026-11-12.

## Shared by Schiedam, Vlaardingen and Maassluis
Stroomopwaarts serves all three. The youth item (jongerenteam schuldhulp, from 18 years) is the same text in each file; its page was opened on 8 Dec 2026.

## Prijsmodel en inwonertallen (8 december 2026)
Prijsmodel goedgekeurd door Olivier op 8 december 2026, exclusief eventuele btw. Inwoneraantallen: CBS, Regionale kerncijfers Nederland (70072NED, TotaleBevolking_1),
stand 1 januari 2026, tabel gewijzigd 16 oktober 2026, opgehaald via opendata.cbs.nl op 8 december 2026. Opgeslagen in `population` in elk databestand.

| Gemeente | Inwoners 1-1-2026 | Categorie | Opzet | Per jaar | Totaal 3 jaar | Met introductieaanbod |
|---|---|---|---|---|---|---|
| Maassluis | 37.125 | onder 50.000 | 750 | 1.500 | 5.250 | 4.500 |
| Middelburg | 50.439 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Goeree-Overflakkee | 52.798 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Barneveld | 63.926 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Veenendaal | 70.779 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Voorne aan Zee | 75.012 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Vlaardingen | 77.480 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |
| Schiedam | 81.931 | 50.000 tot 150.000 | 1.500 | 3.000 | 10.500 | 9.000 |

- Middelburg zit 439 inwoners boven de grens van 50.000: de categorie kan bij een volgend CBS-cijfer veranderen.
- "Totaal over drie jaar" is gelezen als opzet plus drie keer het jaarlijkse tarief; met introductieaanbod vervalt alleen de opzet. Olivier kan dit overrulen.

