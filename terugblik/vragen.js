/* Gemaakt door tools/terugblik/bouw.py uit tools/terugblik/vragen/. Niet met de hand bewerken. */
window.E18_TERUGBLIK = {
 "groepen": [
  {
   "naam": "18 worden",
   "lessen": [
    "eerste-maand",
    "je-eerste-maand-vmbo",
    "verzekerd",
    "je-eerste-stem"
   ]
  },
  {
   "naam": "Wonen en toeslagen",
   "lessen": [
    "op-kamers",
    "huurder-rechten",
    "toeslag-terugbetalen"
   ]
  },
  {
   "naam": "Werk en belasting",
   "lessen": [
    "eerste-bijbaan",
    "eerste-bijbaan-mbo",
    "werk-rechten",
    "belasting-terug"
   ]
  },
  {
   "naam": "Studie",
   "lessen": [
    "route-18",
    "studiefinanciering",
    "studiefinanciering-mbo",
    "studieschuld"
   ]
  },
  {
   "naam": "Geld en schulden",
   "lessen": [
    "maandbudget",
    "bankzaken",
    "kopen-onder-druk",
    "lenen-en-rood-staan",
    "rekening-blijft-liggen",
    "zorgpremie-achterstand"
   ]
  }
 ],
 "lessen": {
  "eerste-maand": {
   "titel": "Je eerste maand als 18-jarige",
   "niveau": "havo en vwo",
   "geldigTot": "2027-07-31",
   "onthoud": "Regel het zelf en op tijd: DigiD, zorgtoeslag en je aanmelding. En vertrouw geen link.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Esra is 18 en betaalt elke maand zorgpremie. Krijgt ze nu vanzelf zorgtoeslag?",
     "opties": [
      "Ja, haar zorgverzekeraar regelt dat",
      "Ja, het begint vanzelf als je 18 wordt",
      "Nee, alleen haar ouders vragen het aan",
      "Nee, ze vraagt het zelf aan met DigiD"
     ],
     "goed": 4,
     "waarom": "Zorgtoeslag vraag je zelf aan in Mijn toeslagen. Je logt in met je DigiD.",
     "zeker": {
      "bij": 1,
      "tekst": "Je betaalt aan de verzekeraar, dus dat lijkt logisch. Maar de toeslag komt van Dienst Toeslagen, en alleen als je hem aanvraagt."
     },
     "bron": [
      {
       "sleutel": "rijkToeslag",
       "naam": "Rijksoverheid, zorgtoeslag krijgen",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/kan-ik-zorgtoeslag-krijgen"
      },
      {
       "sleutel": "dtMijn",
       "naam": "Dienst Toeslagen, hoe werkt Mijn toeslagen",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/hoe_werken_toeslagen/mijn-toeslagen/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "In een brief van je zorgverzekeraar staat: \"Vanaf 1 juli betaal je zelf premie. Geef uiterlijk 20 juni door hoe je wilt betalen.\" Voor welke datum moet jij iets doen?",
     "opties": [
      "1 juli, want dan begint de premie",
      "20 juni, want dan moet het doorgegeven zijn",
      "1 augustus, want dan betaal je de eerste keer",
      "Geen datum, want de brief is alleen uitleg"
     ],
     "goed": 2,
     "waarom": "Zoek de zin die iets van jou vraagt. Het woord \"uiterlijk\" laat zien wat je laatste dag is.",
     "zeker": {
      "bij": 1,
      "tekst": "Die datum staat ook in de brief. Maar op 1 juli begint er iets. Op 20 juni moet jij iets gedaan hebben."
     },
     "bron": [
      {
       "sleutel": "cbZorg",
       "naam": "Consumentenbond, zorgverzekering afsluiten",
       "url": "https://www.consumentenbond.nl/zorgverzekering/afsluiten"
      },
      {
       "sleutel": "ro18jaar",
       "naam": "Rijksoverheid, 18 jaar: regelzaken op een rij",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Omar verdiende deze maand € 200 bruto. Hoeveel vakantiegeld bouwt hij minstens op?",
     "opties": [
      "€ 16,00",
      "€ 20,00",
      "€ 8,00",
      "€ 1,60"
     ],
     "goed": 1,
     "waarom": "Vakantiegeld is minstens 8 procent van je brutoloon. 8 procent van € 200 is € 16. Vaak krijg je het pas eind mei.",
     "zeker": {
      "bij": 2,
      "tekst": "10 procent rekent lekker makkelijk, maar het is 8 procent. Reken: 1 procent is € 2, dus 8 procent is € 16."
     },
     "bron": [
      {
       "sleutel": "rijkVakantie",
       "naam": "Rijksoverheid, hoe hoog is mijn vakantiegeld",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/vakantiedagen-en-vakantiegeld/hoe-hoog-is-mijn-vakantiegeld"
      },
      {
       "sleutel": "fnvLoon",
       "naam": "FNV, je loonstrook",
       "url": "https://www.fnv.nl/werk-inkomen/salaris-loon/loonstrook"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Je weet zeker dat een sms nep is. Je hebt nergens op geklikt. Wat doe je met het bericht?",
     "opties": [
      "STOP terugsturen, dan houdt het op",
      "Laten staan, want er is niets gebeurd",
      "Melden bij de Fraudehelpdesk en wissen",
      "Het nummer bellen en zeggen dat het nep is"
     ],
     "goed": 3,
     "waarom": "Meld het bij de Fraudehelpdesk en verwijder het. Antwoord niet en bel niet terug.",
     "zeker": {
      "bij": 1,
      "tekst": "STOP sturen is ook antwoorden. De regel is: niet antwoorden en niet terugbellen. Alleen melden en wissen."
     },
     "bron": [
      {
       "sleutel": "rijkPhishing",
       "naam": "Rijksoverheid, wat je doet tegen phishing",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/cybercrime-en-cybersecurity/phishing"
      },
      {
       "sleutel": "viHelpdesk",
       "naam": "Veilig Internetten, helpdeskfraude",
       "url": "https://veiliginternetten.nl/wat-helpdeskfraude/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Het is 20 januari 2027. Daan wil in september een hbo-opleiding doen met een numerus fixus. Er is dus maar een vast aantal plekken. Kan hij zich nog aanmelden?",
     "opties": [
      "Ja, voor het hbo geldt altijd 1 mei",
      "Nee, dat kon tot en met 15 januari",
      "Ja, maar zonder studiekeuzecheck",
      "Nee, dat kon tot en met 31 december"
     ],
     "goed": 2,
     "waarom": "Met een numerus fixus meld je je uiterlijk 15 januari aan. Daarna kan het niet meer.",
     "zeker": {
      "bij": 1,
      "tekst": "1 mei hoor je vaak, maar die datum geldt alleen zonder numerus fixus of andere selectie."
     },
     "bron": [
      {
       "sleutel": "rijkAanmeld",
       "naam": "Rijksoverheid, deadline aanmelden opleiding",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/hoger-onderwijs/deadline-aanmelden-opleiding-hogeschool-of-universiteit"
      },
      {
       "sleutel": "skAanmeld",
       "naam": "Studiekeuze123, aanmelden voor een studie",
       "url": "https://www.studiekeuze123.nl/aanmelden-studie"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Plan je DigiD",
    "stap": "Heb je nog geen DigiD? Zet in je telefoon op welke dag je hem thuis aanvraagt. De code komt per brief, dat duurt een paar werkdagen. Heb je hem al? Zet dan op de dag na je 18e verjaardag: \"Zorgtoeslag checken\".",
    "link": {
     "url": "https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen",
     "tekst": "DigiD aanvragen (digid.nl)"
    },
    "zonder": "Schrijf de dag op papier en neem het mee naar huis. Aanvragen doe je thuis, niet in de les.",
    "bron": [
     {
      "sleutel": "digidAanvr",
      "naam": "DigiD, DigiD aanvragen",
      "url": "https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen"
     },
     {
      "sleutel": "dtMijn",
      "naam": "Dienst Toeslagen, hoe werkt Mijn toeslagen",
      "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/hoe_werken_toeslagen/mijn-toeslagen/"
     }
    ]
   }
  },
  "je-eerste-maand-vmbo": {
   "titel": "Je eerste maand als 18-jarige (vmbo)",
   "niveau": "vmbo 3-4",
   "geldigTot": "2027-07-31",
   "onthoud": "Regel het zelf en op tijd. En klik nooit op een link met haast.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Kevin zit in vmbo 4. Na de zomer wil hij naar het mbo. Waar meldt hij zich aan?",
     "opties": [
      "In Studielink, net als bij het hbo",
      "Bij zijn eigen vmbo-school",
      "Op de site van de mbo-school",
      "Bij de gemeente waar hij woont"
     ],
     "goed": 3,
     "waarom": "Voor het mbo meld je je aan bij de school van de opleiding. Je decaan kan helpen, maar je doet het zelf.",
     "zeker": {
      "bij": 1,
      "tekst": "Studielink ken je misschien van je broer of zus. Dat is voor hbo en universiteit, niet voor het mbo."
     },
     "bron": [
      {
       "sleutel": "rijkMbo",
       "naam": "Rijksoverheid, aanmelden voor het mbo",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/middelbaar-beroepsonderwijs/aanmelden-mbo"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Op de loonstrook van Joris staat: \"Vakantiegeld opgebouwd: € 16\". Waar is dat geld?",
     "opties": [
      "Het zit al bij zijn loon van deze maand",
      "Hij krijgt het later, vaak in mei of juni",
      "Zijn baas houdt het zelf, net als de belasting",
      "Hij krijgt het pas als hij stopt met werken"
     ],
     "goed": 2,
     "waarom": "Opgebouwd betekent: het wordt voor je bewaard. Kijk in mei of juni of je het hebt gekregen.",
     "zeker": {
      "bij": 1,
      "tekst": "Het staat op je loonstrook, dus het lijkt al betaald. Maar kijk op je rekening: het zit er nog niet bij."
     },
     "bron": [
      {
       "sleutel": "rijkVakantie",
       "naam": "Rijksoverheid, hoe hoog is mijn vakantiegeld",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/vakantiedagen-en-vakantiegeld/hoe-hoog-is-mijn-vakantiegeld"
      },
      {
       "sleutel": "nibudVak",
       "naam": "Nibud, vakantiegeld",
       "url": "https://www.nibud.nl/onderwerpen/werken/vakantiegeld/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Esra krijgt een sms van \"haar bank\": \"Je pas wordt vandaag geblokkeerd. Log binnen 1 uur in via deze link.\" Wat zijn de twee signalen van oplichting?",
     "opties": [
      "De naam van de bank en de link",
      "De naam van de bank en de tijd van de dag",
      "De haast en het woord pas",
      "De haast en de link in het bericht"
     ],
     "goed": 4,
     "waarom": "Haast of een dreiging, en een link om in te loggen of te betalen. Open zelf de app of de site van je bank.",
     "zeker": {
      "bij": 1,
      "tekst": "De naam zegt niets. Een oplichter zet er juist de naam van een echt bedrijf in."
     },
     "bron": [
      {
       "sleutel": "fhVerdacht",
       "naam": "Fraudehelpdesk, een verdacht bericht herkennen",
       "url": "https://www.fraudehelpdesk.nl/fraude/beoordeel-verdachte-e-mail/"
      },
      {
       "sleutel": "viSmishing",
       "naam": "Veilig Internetten, smishing",
       "url": "https://veiliginternetten.nl/wat-is-smishing/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Sem werkt in een snackbar. Zijn brutoloon is € 240. Er gaat € 10 loonheffing af. Hoeveel komt er op zijn rekening?",
     "opties": [
      "€ 230",
      "€ 240",
      "€ 250",
      "€ 221"
     ],
     "goed": 1,
     "waarom": "Nettoloon is je brutoloon min de loonheffing. € 240 min € 10 is € 230. Dat bedrag zie je op je rekening.",
     "zeker": {
      "bij": 2,
      "tekst": "€ 240 is bruto: het loon voordat er iets af gaat. Netto is wat je echt krijgt."
     },
     "bron": [
      {
       "sleutel": "bdBruto",
       "naam": "Belastingdienst, brutoloon en nettoloon",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/brutoloon-en-nettoloon"
      },
      {
       "sleutel": "fnvLoon",
       "naam": "FNV, je loonstrook",
       "url": "https://www.fnv.nl/werk-inkomen/salaris-loon/loonstrook"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Milan kreeg een nepbericht. Hij klikte niet op de link. Wat doet hij nu met het bericht?",
     "opties": [
      "STOP terugsturen",
      "Melden en dan wissen",
      "Bewaren voor later",
      "Het nummer terugbellen"
     ],
     "goed": 2,
     "waarom": "Meld het bij de Fraudehelpdesk en verwijder het. Antwoord niet en bel niet terug.",
     "zeker": {
      "bij": 1,
      "tekst": "STOP sturen is ook antwoorden. De regel is: niets terugsturen."
     },
     "bron": [
      {
       "sleutel": "viHelpdesk",
       "naam": "Veilig Internetten, helpdeskfraude",
       "url": "https://veiliginternetten.nl/wat-helpdeskfraude/"
      },
      {
       "sleutel": "rijkPhishing",
       "naam": "Rijksoverheid, wat je doet tegen phishing",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/cybercrime-en-cybersecurity/phishing"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Plan je DigiD",
    "stap": "Heb je nog geen DigiD? Zet in je telefoon op welke dag je hem thuis aanvraagt. De code komt per brief. Dat duurt een paar werkdagen. Heb je hem al? Zet dan in je agenda wanneer je je aanmeldt voor het mbo.",
    "link": {
     "url": "https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen",
     "tekst": "DigiD aanvragen (digid.nl)"
    },
    "zonder": "Schrijf de dag op papier. Aanvragen doe je thuis, niet in de les.",
    "bron": [
     {
      "sleutel": "digidAanvr",
      "naam": "DigiD, DigiD aanvragen",
      "url": "https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen"
     }
    ]
   }
  },
  "verzekerd": {
   "titel": "Verzekerd na je 18e",
   "niveau": "havo en vwo",
   "geldigTot": "2027-12-31",
   "pilot": true,
   "onthoud": "Weet wat moet, lees wat je polis niet betaalt en meld schade snel en eerlijk.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Tom is 20. Hij gaat 's nachts met hevige oorpijn naar de huisartsenpost. Gaat dat van zijn eigen risico af?",
     "opties": [
      "Ja, want het is spoed in de nacht",
      "Ja, want alle zorg vanaf 18 telt mee",
      "Nee, de huisartsenpost telt niet mee",
      "Nee, eigen risico begint pas bij 21 jaar"
     ],
     "goed": 3,
     "waarom": "Voor de huisarts en de huisartsenpost betaal je geen eigen risico. Voor zorg in het ziekenhuis meestal wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Het lijkt op de spoedeisende hulp, maar die hoort bij het ziekenhuis. Daar betaal je meestal wel eigen risico."
     },
     "bron": [
      {
       "sleutel": "roER",
       "naam": "Rijksoverheid, Wanneer betaal ik een eigen risico voor mijn zorg?",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/eigen-risico-zorgverzekering"
      },
      {
       "sleutel": "roMis",
       "naam": "Rijksoverheid, Misverstanden zorgverzekering",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/misverstanden-zorgverzekering"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Sem rijdt met zijn scooter tegen een geparkeerde auto. Zijn scooter is ook kapot. Hij heeft alleen een WA-verzekering. Wat betaalt die?",
     "opties": [
      "Alleen de schade aan de geparkeerde auto",
      "De schade aan de auto en aan zijn scooter",
      "Alleen de schade aan zijn scooter",
      "Niets, want het was zijn schuld"
     ],
     "goed": 1,
     "waarom": "Een WA-verzekering betaalt schade die jij met je scooter bij een ander maakt. Voor je eigen scooter heb je ook casco nodig.",
     "zeker": {
      "bij": 2,
      "tekst": "Je betaalt voor een scooterverzekering, dus je denkt dat je scooter verzekerd is. Maar WA gaat alleen over de ander."
     },
     "bron": [
      {
       "sleutel": "roWA",
       "naam": "Rijksoverheid, WA-verzekering voertuig",
       "url": "https://www.rijksoverheid.nl/themas/verkeer-en-vervoer/voertuigen-op-de-weg/vraag-en-antwoord/auto/wa-verzekering-voertuig"
      },
      {
       "sleutel": "wam",
       "naam": "Wet aansprakelijkheidsverzekering motorrijtuigen art. 2 tot 4 en 18 tot 19, versie van 24 juli 2025",
       "url": "https://wetten.overheid.nl/BWBR0002415/2025-07-24"
      },
      {
       "sleutel": "wig",
       "naam": "Wijzer in geldzaken, Alles over verzekeringen (achtergrond)",
       "url": "https://www.wijzeringeldzaken.nl/verzekering/alles-over-verzekeringen/alles-over-verzekeringen.pdf"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Imane werd in maart 18. In juni blijkt dat ze geen zorgverzekering heeft. Wat gebeurt er dan het eerst?",
     "opties": [
      "Ze krijgt meteen een boete",
      "Haar ouders krijgen een boete",
      "Er gebeurt niets, ze woont nog thuis",
      "Ze krijgt een brief van het CAK"
     ],
     "goed": 4,
     "waarom": "Het CAK stuurt een brief. Regelt ze het niet binnen 3 maanden, dan volgt een boete. En zorg die ze nodig heeft, betaalt ze zelf.",
     "zeker": {
      "bij": 1,
      "tekst": "De boete bestaat echt, maar komt niet als eerste. Na de brief heeft ze 3 maanden om het te regelen."
     },
     "bron": [
      {
       "sleutel": "roNiet",
       "naam": "Rijksoverheid, Wat gebeurt er als ik niet verzekerd ben voor de zorgverzekering?",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/vraag-en-antwoord/zorgverzekering/wat-gebeurt-er-als-ik-niet-verzekerd-ben-voor-de-zorgverzekering"
      },
      {
       "sleutel": "ro18",
       "naam": "Rijksoverheid, 18 jaar: regelzaken op een rij",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Op vakantie wordt je tas gestolen. In je reispolis staat: \"Meld schade binnen 7 dagen.\" Jij belt pas na 10 dagen. Wat klopt?",
     "opties": [
      "Je krijgt zeker niets meer",
      "De verzekeraar mag soms minder betalen",
      "Er verandert niets, want gestolen is gestolen",
      "Je krijgt een boete van de overheid"
     ],
     "goed": 2,
     "waarom": "Meld schade zo snel als je kunt. Ben je te laat en heeft de verzekeraar daar last van? Dan kan hij minder betalen, en soms niets.",
     "zeker": {
      "bij": 1,
      "tekst": "Zo streng is het niet altijd. Bel dus toch, ook als je te laat bent. Maar reken er niet op dat je alles krijgt."
     },
     "bron": [
      {
       "sleutel": "bw7941",
       "naam": "Burgerlijk Wetboek Boek 7, art. 7:941",
       "url": "https://wetten.overheid.nl/BWBR0005290/2026-10-08"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Fleur is bijna nooit ziek. Ze kiest voor 2027 een hoger eigen risico, want dan krijgt ze korting. Wat is het nadeel?",
     "opties": [
      "Ze moet nu ook de huisarts zelf betalen",
      "Ze betaalt elke maand juist meer premie",
      "Ze betaalt meer bij zorg in het ziekenhuis",
      "Ze mag niet meer naar de spoedeisende hulp"
     ],
     "goed": 3,
     "waarom": "Een hoger eigen risico geeft premiekorting. Maar krijg je een grote rekening van het ziekenhuis, dan betaal je zelf meer.",
     "zeker": {
      "bij": 1,
      "tekst": "De huisarts telt nooit mee voor je eigen risico. Ook niet als je een hoger bedrag kiest."
     },
     "bron": [
      {
       "sleutel": "roER",
       "naam": "Rijksoverheid, Wanneer betaal ik een eigen risico voor mijn zorg?",
       "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/eigen-risico-zorgverzekering"
      },
      {
       "sleutel": "zvw20",
       "naam": "Zorgverzekeringswet art. 20, versie van 1 januari 2026",
       "url": "https://wetten.overheid.nl/BWBR0018450/2026-01-01"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Weet bij wie je verzekerd bent",
    "stap": "Zet een herinnering in je telefoon. Nog geen 18? Op je 18e verjaardag: \"Zorgverzekering geregeld?\" Al 18? Vanavond: \"Bij wie ben ik verzekerd en wat is mijn eigen risico?\"",
    "link": {
     "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij",
     "tekst": "18 jaar: regelzaken op een rij (Rijksoverheid)"
    },
    "zonder": "Schrijf de vraag op papier en stel hem vanavond thuis aan iemand die je vertrouwt.",
    "bron": [
     {
      "sleutel": "ro18",
      "naam": "Rijksoverheid, 18 jaar: regelzaken op een rij",
      "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij"
     }
    ]
   }
  },
  "je-eerste-stem": {
   "titel": "Je eerste stem",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-03-31",
   "onthoud": "Stempas en ID mee, één vakje rood. En jij kiest zelf.",
   "vragen": [
    {
     "soort": "nieuw",
     "vraag": "Het is dinsdag 16 maart 2027, 11.00 uur. Kevin is zijn stempas kwijt. Om 14.00 uur moet hij werken. Morgen wil hij stemmen. Wat doet hij?",
     "opties": [
      "Na zijn werk naar de balie van de gemeente",
      "Vóór 12.00 uur naar de balie van de gemeente",
      "Vandaag een formulier naar de gemeente sturen",
      "Morgen gewoon stemmen met zijn rijbewijs"
     ],
     "goed": 2,
     "waarom": "Aan de balie kan het tot dinsdag 12.00 uur. Het formulier moest al op vrijdag 12 maart binnen zijn.",
     "zeker": {
      "bij": 4,
      "tekst": "Je hebt allebei nodig: je stempas en je ID. Met alleen een rijbewijs mag je niet stemmen."
     },
     "bron": [
      {
       "sleutel": "kwJ",
       "naam": "Kieswet art. J 1, J 5, J 7, J 7a, J 8, J 10, J 24, J 26 en J 27, versie van 1 oktober 2026",
       "url": "https://wetten.overheid.nl/BWBR0004627/2026-10-01"
      },
      {
       "sleutel": "roKwijt",
       "naam": "Rijksoverheid, Stempas kwijt of niet ontvangen. Wat nu?",
       "url": "https://www.rijksoverheid.nl/themas/overheid-en-democratie/verkiezingen/vraag-en-antwoord/verkiezingen/stempas-kwijt-of-niet-ontvangen"
      },
      {
       "sleutel": "ksKal",
       "naam": "Kiesraad, Verkiezingskalender Provinciale Staten- en waterschapsverkiezingen 2027 (28 mei 2026)",
       "url": "https://www.kiesraad.nl/documenten/2026/05/28/verkiezingskalender-provinciale-staten--en-waterschapsverkiezingen-2027"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Mila kleurt per ongeluk het verkeerde vakje rood op het gewone stembiljet. Wat kan ze doen?",
     "opties": [
      "Het goede vakje er ook bij kleuren",
      "Het foute vakje doorkrassen met pen",
      "Eén keer om een nieuw biljet vragen",
      "Niets, een ingevuld biljet is definitief"
     ],
     "goed": 3,
     "waarom": "Bij het gewone stembiljet mag je één keer om een nieuw biljet vragen.",
     "zeker": {
      "bij": 4,
      "tekst": "Zo voelt het in het hokje misschien. Maar vergissen mag. Vraag het gewoon aan iemand van het stembureau."
     },
     "bron": [
      {
       "sleutel": "kwJ",
       "naam": "Kieswet art. J 1, J 5, J 7, J 7a, J 8, J 10, J 24, J 26 en J 27, versie van 1 oktober 2026",
       "url": "https://wetten.overheid.nl/BWBR0004627/2026-10-01"
      },
      {
       "sleutel": "roHoe",
       "naam": "Rijksoverheid, Stemmen bij verkiezingen: hoe werkt dat?",
       "url": "https://www.rijksoverheid.nl/themas/overheid-en-democratie/verkiezingen/vraag-en-antwoord/verkiezingen/stemmen-bij-verkiezingen-hoe-werkt-dat"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Emre is 20 en geen Nederlander. Hij heeft een geldige verblijfsvergunning en staat hier ingeschreven. Waarvoor mag hij stemmen?",
     "opties": [
      "Voor het waterschap",
      "Voor de Provinciale Staten",
      "Voor allebei",
      "Voor geen van beide"
     ],
     "goed": 1,
     "waarom": "Voor het waterschap mag je ook stemmen met een geldige verblijfsvergunning. Voor de Provinciale Staten moet je Nederlander zijn.",
     "zeker": {
      "bij": 4,
      "tekst": "Geen Nederlander, dus geen stem: zo klinkt het logisch. Bij het waterschap ligt dat anders."
     },
     "bron": [
      {
       "sleutel": "roWie",
       "naam": "Rijksoverheid, Wie mag stemmen bij de verkiezingen voor de Provinciale Staten en de waterschappen?",
       "url": "https://www.rijksoverheid.nl/themas/overheid-en-democratie/verkiezingen/vraag-en-antwoord/verkiezingen/wie-mag-stemmen"
      },
      {
       "sleutel": "kwB",
       "naam": "Kieswet art. B 2, B 2a en B 3, versie van 1 oktober 2026",
       "url": "https://wetten.overheid.nl/BWBR0004627/2026-10-01"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Een jongen op school zegt: \"Jij gaat toch niet stemmen? Geef mij je stempas, dan stem ik voor je.\" Mag hij dat vragen?",
     "opties": [
      "Ja, als jij het goed vindt",
      "Ja, als hij ook zijn ID meeneemt",
      "Nee, alleen familie mag dat vragen",
      "Nee, daarom vragen is verboden"
     ],
     "goed": 4,
     "waarom": "Alleen jij mag iemand vragen om voor jou te stemmen. Andersom heet het ronselen, en dat is verboden.",
     "zeker": {
      "bij": 1,
      "tekst": "Het voelt als een gunst. Maar het gaat om wie begint: jij vraagt een ander, nooit andersom."
     },
     "bron": [
      {
       "sleutel": "roMacht",
       "naam": "Rijksoverheid, Hoe kan ik iemand anders vragen om voor mij te stemmen?",
       "url": "https://www.rijksoverheid.nl/themas/overheid-en-democratie/verkiezingen/vraag-en-antwoord/verkiezingen/iemand-machtigen-om-te-stemmen-bij-verkiezingen"
      },
      {
       "sleutel": "ksVolmacht",
       "naam": "Kiesraad, Volmacht",
       "url": "https://www.kiesraad.nl/verkiezingen/provinciale-staten/stemmen/volmacht"
      },
      {
       "sleutel": "kwZ",
       "naam": "Kieswet art. Z 4 en Z 8 (ronselen), versie van 1 oktober 2026",
       "url": "https://wetten.overheid.nl/BWBR0004627/2026-10-01"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Fatima kan op 17 maart niet zelf stemmen. Haar tante wil het doen, maar woont in een andere gemeente. Kan Fatima haar machtigen op de achterkant van haar stempas?",
     "opties": [
      "Ja, familie mag altijd voor je stemmen",
      "Nee, het moet iemand uit haar gemeente zijn",
      "Ja, als haar tante een kopie van haar ID heeft",
      "Nee, je mag nooit iemand anders laten stemmen"
     ],
     "goed": 2,
     "waarom": "Via je stempas machtig je een kiezer uit je eigen gemeente. Voor iemand uit een andere gemeente vraag je een schriftelijke volmacht aan.",
     "zeker": {
      "bij": 3,
      "tekst": "Een kopie van je ID is ook nodig, dat klopt. Maar eerst moet je iemand uit je eigen gemeente kiezen."
     },
     "bron": [
      {
       "sleutel": "kwL",
       "naam": "Kieswet art. L 1 tot en met L 17, versie van 1 oktober 2026",
       "url": "https://wetten.overheid.nl/BWBR0004627/2026-10-01"
      },
      {
       "sleutel": "roMacht",
       "naam": "Rijksoverheid, Hoe kan ik iemand anders vragen om voor mij te stemmen?",
       "url": "https://www.rijksoverheid.nl/themas/overheid-en-democratie/verkiezingen/vraag-en-antwoord/verkiezingen/iemand-machtigen-om-te-stemmen-bij-verkiezingen"
      },
      {
       "sleutel": "ksVolmacht",
       "naam": "Kiesraad, Volmacht",
       "url": "https://www.kiesraad.nl/verkiezingen/provinciale-staten/stemmen/volmacht"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Check je ID",
    "stap": "Zet een herinnering voor vanavond: \"Geldig tot op mijn ID?\" Voor 17 maart 2027 is 18 maart 2022 of later goed. Is 17 maart al voorbij? Check het dan voor de volgende keer.",
    "link": {
     "url": "https://www.kiesraad.nl/verkiezingen/provinciale-staten/stemmen/identificatie",
     "tekst": "Met welk ID mag je stemmen? (Kiesraad)"
    },
    "zonder": "Schrijf op papier: \"Geldig tot?\" en kijk vanavond thuis. Laat je ID in de les aan niemand zien.",
    "bron": [
     {
      "sleutel": "ksId",
      "naam": "Kiesraad, Identificatie",
      "url": "https://www.kiesraad.nl/verkiezingen/provinciale-staten/stemmen/identificatie"
     }
    ]
   }
  },
  "op-kamers": {
   "titel": "Op kamers",
   "niveau": "havo en vwo",
   "geldigTot": "2027-07-31",
   "onthoud": "Eerst kijken, dan betalen. En geef je nieuwe adres op tijd door.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Bilal gaat uit zijn kamer. Er is geen schade en alles is betaald. Wanneer moet hij zijn borg uiterlijk terug hebben?",
     "opties": [
      "Binnen 30 dagen",
      "Binnen 14 dagen",
      "Binnen 3 maanden",
      "Als er een nieuwe huurder is"
     ],
     "goed": 2,
     "waarom": "Gaat er niets van je borg af? Dan krijg je hem binnen 14 dagen na het einde van de huur terug.",
     "zeker": {
      "bij": 1,
      "tekst": "30 dagen bestaat ook. Die termijn geldt alleen als de verhuurder kosten van je borg afhaalt."
     },
     "bron": [
      {
       "sleutel": "roBorg",
       "naam": "Rijksoverheid, woning huren waarborgsom",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom"
      },
      {
       "sleutel": "vhnBorg",
       "naam": "Volkshuisvesting Nederland, waarborgsom",
       "url": "https://www.volkshuisvestingnederland.nl/onderwerpen/huurbescherming-en-huurcontracten/waarborgsom"
      },
      {
       "sleutel": "wgv261b",
       "naam": "Wet goed verhuurderschap, Stb. 2023, 103 (art. 7:261b BW)",
       "url": "https://zoek.officielebekendmakingen.nl/dossier/stb-2023-103.pdf"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Joy betaalde € 500 voor een kamer die niet bestaat. De \"verhuurder\" schrijft: \"Maak nog € 100 over, dan stort ik alles terug.\" Wat doet ze?",
     "opties": [
      "De € 100 betalen, dan is het opgelost",
      "Wachten tot de verhuurder vanzelf betaalt",
      "Een slechte review onder de advertentie zetten",
      "Niets meer betalen, bank bellen, aangifte doen"
     ],
     "goed": 4,
     "waarom": "Opgelicht? Betaal nooit nog meer. Meld het meteen bij je bank en doe aangifte bij de politie.",
     "zeker": {
      "bij": 1,
      "tekst": "Je wilt je geld terug, dus € 100 lijkt het proberen waard. Maar dit is precies hoe oplichters een tweede keer geld krijgen."
     },
     "bron": [
      {
       "sleutel": "fhdSlachtoffer",
       "naam": "Fraudehelpdesk, Slachtoffer geworden, wat nu?",
       "url": "https://www.fraudehelpdesk.nl/slachtoffer-geworden-wat-nu/"
      },
      {
       "sleutel": "politieOplichting",
       "naam": "Politie, Ik ben opgelicht",
       "url": "https://www.politie.nl/aangifte-of-melding-doen/aangifte-van-oplichting.html"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Ezra verhuist van Rivierdam naar Heuvelstad. Bij wie geeft hij zijn verhuizing door?",
     "opties": [
      "Bij de gemeente Rivierdam",
      "Bij de gemeente Heuvelstad",
      "Bij allebei de gemeenten",
      "Bij zijn nieuwe verhuurder"
     ],
     "goed": 2,
     "waarom": "Je geeft het door aan de gemeente waar je gaat wonen. Online kan dat met DigiD.",
     "zeker": {
      "bij": 3,
      "tekst": "Dubbel melden voelt veilig. Maar de regel noemt één plek: de gemeente waar je gaat wonen."
     },
     "bron": [
      {
       "sleutel": "roVerhuis",
       "naam": "Rijksoverheid, hoe kan ik mijn verhuizing doorgeven",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/gemeenten/hoe-kan-ik-mijn-verhuizing-doorgeven-aan-de-gemeente"
      },
      {
       "sleutel": "rdamVerhuis",
       "naam": "Gemeente Rotterdam, verhuizing doorgeven",
       "url": "https://www.rotterdam.nl/verhuizing-doorgeven"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Ruben woont echt op kamers. Bij de gemeente staat hij nog op het adres van zijn ouders. Welke basisbeurs krijgt hij van DUO?",
     "opties": [
      "Uitwonend, want hij woont op kamers",
      "Uitwonend, als hij zijn huurcontract opstuurt",
      "Thuiswonend, want daar staat hij ingeschreven",
      "Geen basisbeurs, want zijn adres klopt niet"
     ],
     "goed": 3,
     "waarom": "DUO kijkt naar je adres bij de gemeente. Ruben geeft eerst zijn verhuizing door. Daarna zet hij in Mijn DUO dat hij uitwonend is.",
     "zeker": {
      "bij": 1,
      "tekst": "Hij woont daar echt, dus het voelt eerlijk. Maar zolang zijn inschrijving niet klopt, loopt hij elke maand geld mis."
     },
     "bron": [
      {
       "sleutel": "duoUitwonend",
       "naam": "DUO, uitwonend",
       "url": "https://duo.nl/particulier/studiefinanciering/uitwonend.jsp"
      },
      {
       "sleutel": "wsf15",
       "naam": "Wet studiefinanciering 2000, art. 1.5 lid 1",
       "url": "https://wetten.overheid.nl/jci1.3:c:BWBR0011453&hoofdstuk=1&artikel=1.5"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Nadia gaat uit haar kamer. De verhuurder houdt € 80 van haar borg in voor een kapotte deur. Wat moet hij doen?",
     "opties": [
      "Schriftelijk uitleggen waarvoor het is",
      "De hele borg houden tot de deur klaar is",
      "Niets uitleggen, want het is zijn deur",
      "Eerst toestemming vragen aan de gemeente"
     ],
     "goed": 1,
     "waarom": "Kosten voor schade mogen eraf, maar de verhuurder legt schriftelijk uit welke. De rest krijgt Nadia binnen 30 dagen.",
     "zeker": {
      "bij": 3,
      "tekst": "Het is zijn kamer, maar het is haar geld. Zonder uitleg kun je niet zien of het bedrag klopt. Vraag er dus om."
     },
     "bron": [
      {
       "sleutel": "roBorg",
       "naam": "Rijksoverheid, woning huren waarborgsom",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom"
      },
      {
       "sleutel": "wgv261b",
       "naam": "Wet goed verhuurderschap, Stb. 2023, 103 (art. 7:261b BW)",
       "url": "https://zoek.officielebekendmakingen.nl/dossier/stb-2023-103.pdf"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Maak je eigen kamerregel",
    "stap": "Zet deze notitie in je telefoon: \"Kamer niet gezien? Dan betaal ik niets.\" Open de pagina en kies samen één signaal van een nepkamer. Zet dat erbij.",
    "link": {
     "url": "https://www.fraudehelpdesk.nl/campagnes/een-dak-boven-je-hoofd-of-van-je-centen-beroofd/",
     "tekst": "Kamers en nepverhuurders (Fraudehelpdesk)"
    },
    "zonder": "Schrijf de regel op papier en maak er thuis een foto van.",
    "bron": [
     {
      "sleutel": "fhdHuur",
      "naam": "Fraudehelpdesk, Woonplek gevonden? Check voordat je huurt",
      "url": "https://www.fraudehelpdesk.nl/campagnes/een-dak-boven-je-hoofd-of-van-je-centen-beroofd/"
     }
    ]
   }
  },
  "huurder-rechten": {
   "titel": "Huren: borg, huurprijs en huurtoeslag",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-06-30",
   "onthoud": "Schade mag van je borg, slijtage niet. Te veel huur? Vraag eerst je verhuurder.",
   "vragen": [
    {
     "soort": "nieuw",
     "vraag": "Noor gaat uit haar kamer. In het tapijt zit een wijnvlek die zij maakte. De deurklink zit los na jaren gewoon gebruik. Wat mag van haar borg af?",
     "opties": [
      "Allebei, want de kamer moet weer heel zijn",
      "Alleen de vlek, want die maakte Noor zelf",
      "Alleen de deurklink, want die is kapot",
      "Niets, want een borg is alleen voor de huur"
     ],
     "goed": 2,
     "waarom": "Schade die jij maakt, mag van de borg af. Slijtage door gewoon gebruik betaalt de verhuurder.",
     "zeker": {
      "bij": 1,
      "tekst": "Kapot is kapot, zou je denken. Maar de vraag is: komt het door jou, of door de tijd?"
     },
     "bron": [
      {
       "sleutel": "roBorg",
       "naam": "Rijksoverheid, Mag mijn verhuurder een waarborgsom vragen als ik een woning wil huren?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom"
      },
      {
       "sleutel": "bw7224",
       "naam": "Burgerlijk Wetboek Boek 7, art. 7:224 (opleveren bij einde huur, ouderdom uitgezonderd)",
       "url": "https://wetten.overheid.nl/BWBR0005290/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Sanne betaalt € 720 kale huur. Volgens de punten van haar studio mag dat hoogstens € 640 zijn. Wat is haar eerste stap?",
     "opties": [
      "Meteen naar de Huurcommissie stappen",
      "Stoppen met betalen tot het klopt",
      "Het bedrag doorgeven aan Dienst Toeslagen",
      "De verhuurder om minder huur vragen"
     ],
     "goed": 4,
     "waarom": "Vraag het eerst aan je verhuurder. Lukt dat niet, dan kun je naar de Huurcommissie.",
     "zeker": {
      "bij": 1,
      "tekst": "De Huurcommissie is de goede plek, maar pas als stap twee. Eerst vraag je het zelf."
     },
     "bron": [
      {
       "sleutel": "roMaxHuur",
       "naam": "Rijksoverheid, Hoeveel huur betaal ik maximaal voor mijn woning?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/hoeveel-huur-betaal-ik-maximaal-voor-mijn-woning"
      },
      {
       "sleutel": "vhnHc",
       "naam": "Volkshuisvesting Nederland, Huurcommissie",
       "url": "https://www.volkshuisvestingnederland.nl/onderwerpen/huren-en-wonen/huurbescherming-en-huurcontracten/huurcommissie"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Sem is 20 en huurt een dure studio. Hij voldoet aan de andere voorwaarden. Kan hij in 2027 huurtoeslag krijgen?",
     "opties": [
      "Ja, een hoge huur is geen probleem meer",
      "Nee, onder de 23 kan dat nooit bij hoge huur",
      "Ja, over zijn hele huur",
      "Nee, want zijn huur is te hoog"
     ],
     "goed": 1,
     "waarom": "Sinds 2026 is er geen maximale huur meer om huurtoeslag te krijgen. Er is wel een grens bij het berekenen: over het deel erboven krijg je niets.",
     "zeker": {
      "bij": 4,
      "tekst": "Dat klopte vroeger. De regel is in 2026 veranderd. Oude filmpjes en websites kunnen dus fout zijn."
     },
     "bron": [
      {
       "sleutel": "bd2026",
       "naam": "Dienst Toeslagen, Huurtoeslag verandert vanaf 2026: meer mensen krijgen recht op deze toeslag",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/huurtoeslag/content/huurtoeslag-verandert-vanaf-2026"
      },
      {
       "sleutel": "roHt2026",
       "naam": "Rijksoverheid, Meer mensen in aanmerking voor huurtoeslag (24 november 2025)",
       "url": "https://www.rijksoverheid.nl/actueel/nieuws/2025/11/24/meer-mensen-in-aanmerking-huurtoeslag"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Fatima woont sinds februari zelfstandig. Het is nu oktober en ze heeft nog geen huurtoeslag aangevraagd. Kan het nog over dit jaar?",
     "opties": [
      "Nee, dat moest binnen 4 weken na de verhuizing",
      "Nee, dat moest vóór de dag van de verhuizing",
      "Ja, ook achteraf kan dat nog aangevraagd worden",
      "Ja, maar dan moet haar verhuurder het aanvragen"
     ],
     "goed": 3,
     "waarom": "Je kunt huurtoeslag achteraf aanvragen, tot in het jaar erna. Vraag het toch snel aan, dan krijg je elke maand geld.",
     "zeker": {
      "bij": 1,
      "tekst": "Die 4 weken ken je uit de les, maar ze gaan over veranderingen doorgeven. Niet over aanvragen."
     },
     "bron": [
      {
       "sleutel": "bdTermijn",
       "naam": "Dienst Toeslagen, Tot wanneer kan ik een toeslag aanvragen?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/toeslagen/content/tot-wanneer-kan-ik-toeslag-aanvragen"
      },
      {
       "sleutel": "bdWijzigen",
       "naam": "Belastingdienst, Wijzigingen doorgeven voor uw toeslag",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/wijzigingen_doorgeven/wijzigingen_doorgeven"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Ravi is weg uit zijn huurhuis. Aan de telefoon zegt zijn verhuurder: \"Ik houd € 120 van je borg in, voor schade.\" Is dat genoeg uitleg?",
     "opties": [
      "Ja, hij heeft het netjes gezegd",
      "Ja, bij een klein bedrag wel",
      "Nee, hij moet dat ook opschrijven",
      "Nee, kosten van een borg afhalen mag hij nooit"
     ],
     "goed": 3,
     "waarom": "De verhuurder legt schriftelijk uit welke kosten eraf gaan. De rest krijgt Ravi binnen 30 dagen na het einde van zijn contract.",
     "zeker": {
      "bij": 1,
      "tekst": "Gezegd is niet genoeg. Zwart op wit kun je nagaan of het klopt. Vraag er dus om."
     },
     "bron": [
      {
       "sleutel": "roBorg",
       "naam": "Rijksoverheid, Mag mijn verhuurder een waarborgsom vragen als ik een woning wil huren?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom"
      },
      {
       "sleutel": "wgv261b",
       "naam": "Wet goed verhuurderschap, Stb. 2023, 103 (art. 7:261b BW)",
       "url": "https://zoek.officielebekendmakingen.nl/dossier/stb-2023-103.pdf"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Bewaar de huurprijscheck",
    "stap": "Open de huurprijscheck van de Huurcommissie en sla hem op als favoriet. Zet in je telefoon: \"Voor ik teken: huurprijs checken\".",
    "link": {
     "url": "https://checkjeprijs.huurcommissie.nl/onderwerpen/huurprijs-en-punten/nieuwe-huurprijscheck/huurprijscheck-zelfstandige-woonruimte",
     "tekst": "Huurprijscheck (Huurcommissie)"
    },
    "zonder": "Schrijf op papier: \"Huurprijscheck Huurcommissie\" en zoek hem thuis op.",
    "bron": [
     {
      "sleutel": "hcCheckZ",
      "naam": "Huurcommissie, Huurprijscheck zelfstandige woonruimte",
      "url": "https://checkjeprijs.huurcommissie.nl/onderwerpen/huurprijs-en-punten/nieuwe-huurprijscheck/huurprijscheck-zelfstandige-woonruimte"
     }
    ]
   }
  },
  "toeslag-terugbetalen": {
   "titel": "Je eerste belastingjaar: toeslag en aangifte",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Een toeslag is een voorschot. Verandert je inkomen? Geef het zelf door.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Na het jaar komt de definitieve berekening. Hamza had recht op meer zorgtoeslag dan hij elke maand kreeg. Wat gebeurt er?",
     "opties": [
      "Niets, het jaar is al voorbij",
      "Hij moet het opnieuw aanvragen",
      "Hij krijgt het verschil er nog bij",
      "Hij moet toch een deel terugbetalen"
     ],
     "goed": 3,
     "waarom": "Had je recht op meer dan je voorschot? Dan krijg je het verschil nog. Zo'n brief is dus niet altijd slecht nieuws.",
     "zeker": {
      "bij": 4,
      "tekst": "Terugbetalen hoor je het vaakst. Dat gebeurt als je te veel kreeg. Hier is het andersom."
     },
     "bron": [
      {
       "sleutel": "bdNabetaling",
       "naam": "Belastingdienst, Volgens mijn definitieve berekening krijg ik nog geld - wanneer krijg ik dat?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/toeslagen/content/volgens_mijn_definitieve_berekening_krijg_ik_nog_geld"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Wesley krijgt meer uren en meer loon. Zijn baas zegt: \"Dat geef ik wel door.\" Is het nu goed geregeld voor zijn zorgtoeslag?",
     "opties": [
      "Nee, dat moet Wesley nog zelf doen",
      "Ja, zijn baas regelt dat voor hem",
      "Ja, het gaat via zijn loonstrook",
      "Nee, dat doet zijn zorgverzekeraar"
     ],
     "goed": 1,
     "waarom": "Een nieuwe schatting geef je zelf door in Mijn toeslagen, met je DigiD.",
     "zeker": {
      "bij": 2,
      "tekst": "Je baas geeft je loon door voor de belasting. Je schatting voor de toeslag past hij niet aan."
     },
     "bron": [
      {
       "sleutel": "bdWijzigen",
       "naam": "Belastingdienst, Wijzigingen doorgeven voor uw toeslag",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/wijzigingen_doorgeven/wijzigingen_doorgeven"
      },
      {
       "sleutel": "bdMijnToeslagen",
       "naam": "Belastingdienst, Inloggen op Mijn toeslagen",
       "url": "https://www.belastingdienst.nl/portal_toeslagen/link_49.html"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Selin krijgt zorgtoeslag. In september begint ze aan een stage met een stagevergoeding. Telt dat geld mee voor haar toeslag?",
     "opties": [
      "Nee, want een stage is geen werk",
      "Ja, het hoort bij haar inkomen",
      "Nee, want ze zit nog op school",
      "Ja, maar pas vanaf 21 jaar"
     ],
     "goed": 2,
     "waarom": "Een stagevergoeding is loon en telt mee voor je inkomen. Ze geeft dus een nieuwe schatting door voor het hele jaar.",
     "zeker": {
      "bij": 1,
      "tekst": "Een stage voelt als school. Maar voor je toeslag telt het geld dat binnenkomt."
     },
     "bron": [
      {
       "sleutel": "bdInkomenWijzigt",
       "naam": "Belastingdienst, Mijn inkomen verandert - moet ik dat doorgeven?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/werk-en-inkomen/content/mijn-inkomen-verandert-moet-ik-dat-doorgeven"
      },
      {
       "sleutel": "bdWijzigen",
       "naam": "Belastingdienst, Wijzigingen doorgeven voor uw toeslag",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/wijzigingen_doorgeven/wijzigingen_doorgeven"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Welk inkomen telt na het jaar voor de definitieve berekening van je toeslag?",
     "opties": [
      "Het inkomen dat jij had geschat",
      "Het saldo op je bankrekening",
      "Het inkomen van je ouders",
      "Je echte inkomen over dat jaar"
     ],
     "goed": 4,
     "waarom": "Dienst Toeslagen gebruikt je echte inkomen. Dat komt van de Belastingdienst.",
     "zeker": {
      "bij": 1,
      "tekst": "Je schatting telt alleen voor het voorschot. Na het jaar kijken ze wat het echt is geworden."
     },
     "bron": [
      {
       "sleutel": "bdInkomenKlopt",
       "naam": "Belastingdienst, Controleer of uw inkomen nog klopt",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/inkomen/content/check-of-het-inkomen-nog-klopt"
      },
      {
       "sleutel": "bdZtTerug",
       "naam": "Belastingdienst, In mijn definitieve berekening staat dat ik zorgtoeslag moet terugbetalen: waarom?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/waarom-zorgtoeslag-terugbetalen"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Tamara moet € 480 toeslag terugbetalen. Zoveel geld heeft ze niet in één keer. Wat is een goede stap?",
     "opties": [
      "Snel geld lenen via een app",
      "De brief even laten liggen",
      "Een betalingsregeling vragen",
      "Haar zorgverzekering stoppen"
     ],
     "goed": 3,
     "waarom": "Je kunt een betalingsregeling krijgen. Dan betaal je in delen.",
     "zeker": {
      "bij": 1,
      "tekst": "Dan is de brief weg, maar heb je een nieuwe schuld. Vraag eerst of je in delen mag betalen."
     },
     "bron": [
      {
       "sleutel": "bdRegeling",
       "naam": "Belastingdienst, Kan ik een betalingsregeling krijgen? (toeslagen)",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/toeslag-terugbetalen/content/kan-ik-een-betalingsregeling-krijgen"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet het echte nummer in je telefoon",
    "stap": "Sla op: BelastingTelefoon, 0800-0543 (gratis). Krijg je ooit een vreemd bericht over je toeslag? Dan bel je dit nummer, en niet het nummer in het bericht.",
    "link": {
     "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/contact/content/belastingdienst-bellen",
     "tekst": "Belastingdienst bellen (Belastingdienst)"
    },
    "zonder": "Schrijf het nummer op papier en zet het thuis in je telefoon.",
    "bron": [
     {
      "sleutel": "bdTel",
      "naam": "Belastingdienst, Telefoonnummers Belastingdienst",
      "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/contact/content/belastingdienst-bellen"
     }
    ]
   }
  },
  "eerste-bijbaan": {
   "titel": "Je eerste bijbaan",
   "niveau": "havo en vwo",
   "geldigTot": "2027-06-30",
   "onthoud": "Lees je contract, check je loonstrook en zeg er iets van als het niet klopt.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Jesse krijgt een contract voor 3 maanden. Er staat 1 maand proeftijd in. Mag dat?",
     "opties": [
      "Ja, 1 maand proeftijd mag altijd",
      "Ja, want hij is nog geen 18 jaar",
      "Nee, want zijn contract is te kort",
      "Nee, proeftijd mag alleen bij vast werk"
     ],
     "goed": 3,
     "waarom": "Duurt je contract 6 maanden of korter? Dan mag er geen proeftijd in staan.",
     "zeker": {
      "bij": 1,
      "tekst": "Een maand klinkt normaal. Dat mag ook, maar pas bij een contract van langer dan 6 maanden."
     },
     "bron": [
      {
       "sleutel": "rProeftijd",
       "naam": "Rijksoverheid, hoelang duurt een proeftijd",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/arbeidsovereenkomst-en-cao/hoelang-duurt-een-proeftijd"
      },
      {
       "sleutel": "opProeftijd",
       "naam": "Ondernemersplein, proeftijd afspreken met een werknemer",
       "url": "https://ondernemersplein.overheid.nl/wetten-en-regels/proeftijd-afspreken-met-een-werknemer/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Bo heeft een oproepcontract en staat donderdag op het rooster van 10:00 tot 15:00. Dinsdag appt de baas: \"Donderdag gaat niet door.\" Wat krijgt Bo?",
     "opties": [
      "Loon over alle 5 uur van de oproep",
      "Loon over 3 uur, het minimum",
      "Geen loon, want er is niet gewerkt",
      "Een nieuwe dienst, maar geen loon"
     ],
     "goed": 1,
     "waarom": "Zegt je baas binnen 4 dagen voor de dienst af? Dan krijg je loon over alle uren van de oproep.",
     "zeker": {
      "bij": 3,
      "tekst": "Geen werk, geen loon: zo voelt het. Maar jij hield die dag vrij. Daarom moet je baas toch betalen."
     },
     "bron": [
      {
       "sleutel": "rOproep",
       "naam": "Rijksoverheid, welke contracten zijn er voor oproepkrachten",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/arbeidsovereenkomst-en-cao/welke-contracten-zijn-er-voor-oproepkrachten"
      },
      {
       "sleutel": "opOproep",
       "naam": "Ondernemersplein, regels voor oproepkrachten",
       "url": "https://ondernemersplein.overheid.nl/wetten-en-regels/regels-voor-oproepkrachten/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Mees is 16. Dinsdag is hij van 08:30 tot 13:30 op school, met pauzes. Hoeveel uur mag hij die dag nog werken?",
     "opties": [
      "3 uur",
      "4 uur",
      "5 uur",
      "9 uur"
     ],
     "goed": 2,
     "waarom": "Onder de 18 mag je maximaal 9 uur per dag werken. School telt mee, ook de pauzes. 9 min 5 is 4 uur.",
     "zeker": {
      "bij": 4,
      "tekst": "9 uur is het maximum voor school en werk samen. Niet voor je bijbaan alleen."
     },
     "bron": [
      {
       "sleutel": "rUren1617",
       "naam": "Rijksoverheid, hoeveel uur werken 16 of 17 jaar",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/bijbaan-vakantiewerk-en-stage-door-jongeren/hoeveel-uur-werken-16-17-jaar"
      },
      {
       "sleutel": "atw44",
       "naam": "Arbeidstijdenwet art. 4:4 lid 2",
       "url": "https://wetten.overheid.nl/BWBR0007671/2025-07-01"
      },
      {
       "sleutel": "atw57",
       "naam": "Arbeidstijdenwet art. 5:7 lid 1",
       "url": "https://wetten.overheid.nl/BWBR0007671/2025-07-01"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Esra krijgt te weinig loon. Ze heeft er met haar baas over gepraat, maar die doet niets. Waar meldt ze het?",
     "opties": [
      "Bij de Belastingdienst",
      "Bij de Kamer van Koophandel",
      "Bij de politie",
      "Bij de Arbeidsinspectie"
     ],
     "goed": 4,
     "waarom": "De Nederlandse Arbeidsinspectie controleert of werkgevers zich aan de regels houden. Te weinig loon kun je tot 5 jaar terugvragen.",
     "zeker": {
      "bij": 1,
      "tekst": "Het gaat over geld, dus dat klinkt logisch. Maar de Belastingdienst gaat over belasting, niet over een te laag loon."
     },
     "bron": [
      {
       "sleutel": "rOnderbetaald",
       "naam": "Rijksoverheid, wat kan ik doen als ik minder loon krijg dan het wettelijk minimumloon",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/minimumloon/wat-kan-ik-doen-als-ik-minder-loon-krijg-dan-het-wettelijk-minimumloon"
      },
      {
       "sleutel": "govOnderbetaald",
       "naam": "Government.nl, less than the minimum wage",
       "url": "https://www.government.nl/topics/minimum-wage/less-than-the-minimum-wage"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Kim had in 2027 een vakantiebaan. Er ging belasting van haar loon af. Ze hoort daarna niets van de Belastingdienst. Wat klopt?",
     "opties": [
      "Dan is er niets terug te krijgen",
      "Het geld komt vanzelf op haar rekening",
      "Haar baas moet het bij de overheid terugvragen",
      "Ze kan het zelf terugvragen met een aangifte"
     ],
     "goed": 4,
     "waarom": "Te veel betaald? Vraag het terug met een aangifte. Kreeg je geen bericht en krijg je geld terug? Dan kan dat tot 5 jaar na het jaar.",
     "zeker": {
      "bij": 1,
      "tekst": "Geen bericht betekent alleen dat het niet hoeft. Je mag wel aangifte doen, en soms krijg je geld terug."
     },
     "bron": [
      {
       "sleutel": "bdTerugvragen",
       "naam": "Belastingdienst, kan ik belasting terugvragen",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/kan-ik-belasting-terugvragen"
      },
      {
       "sleutel": "bdHoeveelJaar",
       "naam": "Belastingdienst, hoeveel jaar terug belastingaangifte doen",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/hoe_werkt_inkomstenbelasting/aangifte_doen/hoeveel-jaar-terug-belastingaangifte-doen"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Check jouw minimumloon",
    "stap": "Open de pagina en zoek het bedrag bij jouw leeftijd. Zet het in je telefoon: \"Minimumloon 2027: € ... per uur\". Heb je een bijbaan? Leg er vanavond je loonstrook naast.",
    "link": {
     "url": "https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027",
     "tekst": "Bedragen minimumloon 2027 (Rijksoverheid)"
    },
    "zonder": "Zoek het bedrag samen op het bord. Schrijf het op en vergelijk het thuis met een loonstrook.",
    "docent": "Bruto per uur in 2027: 15 jaar € 4,59, 16 jaar € 6,12, 17 jaar € 7,65, 18 jaar € 9,56, 19 jaar € 11,47, 20 jaar € 13,38, vanaf 21 jaar € 15,29.",
    "bron": [
     {
      "sleutel": "rMinimumloon2027",
      "naam": "Rijksoverheid, bedragen minimumloon 2027",
      "url": "https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027"
     }
    ]
   }
  },
  "eerste-bijbaan-mbo": {
   "titel": "Je eerste baan (mbo)",
   "niveau": "mbo niveau 3 en 4, vmbo 3-4",
   "geldigTot": "2027-06-30",
   "onthoud": "Arbeidsovereenkomst? Dan loon. En check altijd je loonstrook.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Ilse heeft een nulurencontract. Haar baas roept haar op, maar ze werkt maar 1 uur. Voor hoeveel uur krijgt ze loon?",
     "opties": [
      "1 uur",
      "2 uur",
      "3 uur",
      "4 uur"
     ],
     "goed": 3,
     "waarom": "Word je opgeroepen, dan krijg je minstens 3 uur loon. Ook als je korter werkt.",
     "zeker": {
      "bij": 1,
      "tekst": "1 uur gewerkt, 1 uur betaald: dat klinkt eerlijk. Maar de regel zorgt dat je niet voor bijna niets naar je werk gaat."
     },
     "bron": [
      {
       "sleutel": "roOproep",
       "naam": "Rijksoverheid, oproepkrachten",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/arbeidsovereenkomst-en-cao/welke-contracten-zijn-er-voor-oproepkrachten"
      },
      {
       "sleutel": "bw628a",
       "naam": "Burgerlijk Wetboek, artikel 7:628a",
       "url": "https://wetten.overheid.nl/BWBR0005290/2026-01-01"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Bo loopt stage bij een schilder en moet een werkbroek van € 45 kopen. School betaalt hem niet. Wie hoort hem te betalen?",
     "opties": [
      "Bo, want een stage is om te leren",
      "De ouders van Bo",
      "DUO, via de basisbeurs",
      "Het bedrijf waar Bo stage loopt"
     ],
     "goed": 4,
     "waarom": "Moet je iets kopen voor je stage en betaalt niemand anders het? Dan betaalt het bedrijf het. Bewaar de bon.",
     "zeker": {
      "bij": 1,
      "tekst": "Bij een stage is loon niet verplicht. Daarom denk je dat je alles zelf betaalt. Maar kosten zijn iets anders dan loon."
     },
     "bron": [
      {
       "sleutel": "roStageMbo",
       "naam": "Rijksoverheid, stage in het mbo",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/middelbaar-beroepsonderwijs/moet-ik-stage-lopen-als-ik-een-mbo-opleiding-volg"
      },
      {
       "sleutel": "arbowet",
       "naam": "Arbowet, artikel 3 en 44",
       "url": "https://wetten.overheid.nl/BWBR0010346/2026-07-01"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Noah is 17 en doet bbl. Donderdag zit hij 6 uur op school. Hoeveel uur mag hij daarna nog werken?",
     "opties": [
      "9 uur",
      "3 uur",
      "6 uur",
      "0 uur"
     ],
     "goed": 2,
     "waarom": "Onder de 18 is het samen maximaal 9 uur. School telt mee. 9 min 6 is 3 uur.",
     "zeker": {
      "bij": 1,
      "tekst": "9 uur klopt als maximum, maar dat is voor school en werk samen."
     },
     "bron": [
      {
       "sleutel": "ro1617u",
       "naam": "Rijksoverheid, werken als je 16 of 17 bent",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/bijbaan-vakantiewerk-en-stage-door-jongeren/hoeveel-uur-werken-16-17-jaar"
      },
      {
       "sleutel": "atw57",
       "naam": "Arbeidstijdenwet art. 5:7",
       "url": "https://wetten.overheid.nl/BWBR0007671/2025-07-01"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Fatima krijgt te weinig loon. Ze heeft erover gepraat met haar werkgever, maar er verandert niets. Waar meldt ze het?",
     "opties": [
      "Bij de Arbeidsinspectie",
      "Bij de Belastingdienst",
      "Bij haar mbo-school",
      "Bij de Kamer van Koophandel"
     ],
     "goed": 1,
     "waarom": "Eerst praat je met je werkgever. Helpt dat niet? Dan meld je het bij de Nederlandse Arbeidsinspectie. Dat geldt ook in de bbl.",
     "zeker": {
      "bij": 3,
      "tekst": "Vertel het gerust op school. Maar school controleert het loon niet. Dat doet de Arbeidsinspectie."
     },
     "bron": [
      {
       "sleutel": "roOnder",
       "naam": "Rijksoverheid, minder loon dan het minimumloon",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/minimumloon/wat-kan-ik-doen-als-ik-minder-loon-krijg-dan-het-wettelijk-minimumloon"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Lina vindt zelf een leuke plek voor haar stage. Hoe weet ze of het bedrijf haar stage mag geven?",
     "opties": [
      "Ze leest de reviews op internet",
      "Ze vraagt het aan andere stagiairs",
      "Ze zoekt het bedrijf op stagemarkt.nl",
      "Ze kijkt of het bedrijf groot genoeg is"
     ],
     "goed": 3,
     "waarom": "Stage of leerbaan mag alleen bij een erkend leerbedrijf. Op stagemarkt.nl zie je welke bedrijven erkend zijn.",
     "zeker": {
      "bij": 2,
      "tekst": "Andere stagiairs weten of het er leuk is. Of het bedrijf nu erkend is, zie je alleen op stagemarkt.nl."
     },
     "bron": [
      {
       "sleutel": "roStageMbo",
       "naam": "Rijksoverheid, stage in het mbo",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/middelbaar-beroepsonderwijs/moet-ik-stage-lopen-als-ik-een-mbo-opleiding-volg"
      },
      {
       "sleutel": "stagemarkt",
       "naam": "Stagemarkt (SBB), erkend leerbedrijf zoeken",
       "url": "https://stagemarkt.nl/"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Check jouw minimumloon",
    "stap": "Zoek op de pagina het bedrag per uur bij jouw leeftijd. Zet het in je telefoon: \"Minimumloon 2027: € ... per uur\". Leg er vanavond je loonstrook naast. Dit geldt ook in de bbl.",
    "link": {
     "url": "https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027",
     "tekst": "Bedragen minimumloon 2027 (Rijksoverheid)"
    },
    "zonder": "Zoek het bedrag samen op het bord en schrijf het op.",
    "docent": "Bruto per uur in 2027: 15 jaar € 4,59, 16 jaar € 6,12, 17 jaar € 7,65, 18 jaar € 9,56, 19 jaar € 11,47, 20 jaar € 13,38, vanaf 21 jaar € 15,29.",
    "bron": [
     {
      "sleutel": "roWml2027",
      "naam": "Rijksoverheid, bedragen minimumloon 2027",
      "url": "https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027"
     }
    ]
   }
  },
  "werk-rechten": {
   "titel": "Je rechten op je werk",
   "niveau": "havo, vwo, mbo en vmbo 3-4",
   "geldigTot": "2027-08-31",
   "onthoud": "Je hebt meer rechten dan je denkt. Vraag het na voor je ja zegt.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Femke is ziek. Haar baas boekt die dag als vakantiedag. Femke wist van niets. Mag dat?",
     "opties": [
      "Ja, de baas gaat over de vrije dagen",
      "Ja, want zo krijgt ze haar hele loon",
      "Nee, dat mag alleen als zij het goed vindt",
      "Nee, ze krijgt dan een boete van haar baas"
     ],
     "goed": 3,
     "waarom": "Dat kan alleen met extra vakantiedagen, en alleen als jij het goed vindt. Je mag dus nee zeggen.",
     "zeker": {
      "bij": 2,
      "tekst": "Heel je loon klinkt beter dan 70 procent. Maar je raakt er een vakantiedag door kwijt."
     },
     "bron": [
      {
       "sleutel": "roZiekVakantie",
       "naam": "Rijksoverheid, Moet ik vakantiedagen inleveren tegen ziektedagen of bijzonder verlof?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/vakantiedagen-en-vakantiegeld/mag-mijn-werkgever-mij-vragen-om-ziektedagen-of-bijzonder-verlof-in-te-ruilen-tegen-vakantiedagen"
      },
      {
       "sleutel": "jlZiek",
       "naam": "Juridisch Loket, Wat zijn mijn rechten en plichten als ik ziek ben? (70% loon, ziek melden, vakantiedagen)",
       "url": "https://www.juridischloket.nl/werk-en-inkomen/ziekte-en-zwangerschap/ziekteverzuim/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Fatima (17) en Ruben (19) werken samen een dienst van 5 uur. Wie heeft volgens de wet recht op pauze?",
     "opties": [
      "Alleen Fatima, want zij is nog 17",
      "Alleen Ruben, want hij is volwassen",
      "Allebei, want ze werken even lang",
      "Geen van beiden"
     ],
     "goed": 1,
     "waarom": "Onder de 18 krijg je pauze als je meer dan 4,5 uur werkt. Vanaf 18 pas bij meer dan 5,5 uur.",
     "zeker": {
      "bij": 3,
      "tekst": "Eerlijk zou je zeggen: gelijk werk, gelijke pauze. Maar de wet beschermt jongeren onder de 18 extra."
     },
     "bron": [
      {
       "sleutel": "roPauze1617",
       "naam": "Rijksoverheid, Hoeveel pauze moet ik krijgen als ik 16 of 17 jaar ben?",
       "url": "https://www.rijksoverheid.nl/onderwerpen/bijbaan-vakantiewerk-en-stage-door-jongeren/vraag-en-antwoord/hoeveel-pauze-16-17-jaar"
      },
      {
       "sleutel": "roPauze",
       "naam": "Rijksoverheid, Wat zijn de wettelijke regels voor pauzes tijdens het werk?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/werktijden/wettelijke-regels-pauzes-tijdens-werk"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "In Daans contract staat: \"De eerste 3 ziektedagen krijg je geen loon.\" Mag dat?",
     "opties": [
      "Ja, want hij heeft het zelf getekend",
      "Ja, als hij zich te laat ziek meldt",
      "Nee, dat mag nooit",
      "Nee, er mogen er hooguit 2 zijn"
     ],
     "goed": 4,
     "waarom": "Zo'n dag heet een wachtdag. Die mag alleen als het in je cao of contract staat, en dan hooguit 2 dagen.",
     "zeker": {
      "bij": 1,
      "tekst": "Een handtekening telt. Maar een contract mag je niet minder geven dan de wet."
     },
     "bron": [
      {
       "sleutel": "uwvWacht",
       "naam": "UWV, Wachtdagen",
       "url": "https://www.uwv.nl/nl/ziek/wachtdagen"
      },
      {
       "sleutel": "bw7",
       "naam": "Burgerlijk Wetboek Boek 7 (art. 7:628a, 7:629, 7:634, 7:637, 7:640a)",
       "url": "https://wetten.overheid.nl/BWBR0005290"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Mehmet werkt 13 maanden als oproepkracht. Zijn baas biedt hem 8 vaste uren per week aan. Mehmet wil liever flexibel blijven. Wat klopt?",
     "opties": [
      "Hij moet ja zeggen",
      "Hij mag weigeren, zonder reden",
      "Hij mag weigeren, maar verliest zijn baan",
      "Hij mag alleen weigeren met een goede reden"
     ],
     "goed": 2,
     "waarom": "De baas moet het aanbieden, maar jij kiest. Zeg je nee, dan blijf je oproepkracht.",
     "zeker": {
      "bij": 3,
      "tekst": "Nee zeggen tegen je baas voelt riskant. Maar bij dit aanbod mag je gewoon kiezen."
     },
     "bron": [
      {
       "sleutel": "roOproep",
       "naam": "Rijksoverheid, Welke contracten zijn er voor oproepkrachten?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/arbeidsovereenkomst-en-cao/welke-contracten-zijn-er-voor-oproepkrachten"
      },
      {
       "sleutel": "bw7",
       "naam": "Burgerlijk Wetboek Boek 7 (art. 7:628a, 7:629, 7:634, 7:637, 7:640a)",
       "url": "https://wetten.overheid.nl/BWBR0005290"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Priya werkt een paar uur per week in een supermarkt. Over het hele jaar verdient ze € 3.500 bruto. Hoeveel vakantiegeld krijgt ze minstens?",
     "opties": [
      "€ 280",
      "€ 350",
      "€ 0",
      "€ 35"
     ],
     "goed": 1,
     "waarom": "Vakantiegeld is minstens 8 procent van je brutoloon, ook bij een kleine bijbaan. 8 procent van € 3.500 is € 280.",
     "zeker": {
      "bij": 3,
      "tekst": "Een kleine bijbaan telt gewoon mee. Meestal krijg je het in mei of juni. Kijk dan of het erbij staat."
     },
     "bron": [
      {
       "sleutel": "roVakGeld",
       "naam": "Rijksoverheid, Hoe hoog is mijn vakantiegeld?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/vakantiedagen-en-vakantiegeld/hoe-hoog-is-mijn-vakantiegeld"
      },
      {
       "sleutel": "wml",
       "naam": "Wet minimumloon en minimumvakantiebijslag (art. 15 vakantiebijslag)",
       "url": "https://wetten.overheid.nl/BWBR0002638"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Raak je vakantie-uren niet kwijt",
    "stap": "Zet in je telefoon, op een dag in mei: \"Vakantie-uren van vorig jaar opnemen, vóór 1 juli\". Geen baan? Zet erbij: \"Straks vragen bij mijn eerste baan\".",
    "link": {
     "url": "https://ondernemersplein.overheid.nl/wetten-en-regels/vakantierecht/",
     "tekst": "Vakantiedagen voor werknemers (Ondernemersplein)"
    },
    "zonder": "Schrijf het op papier of in je agenda.",
    "bron": [
     {
      "sleutel": "opVakantierecht",
      "naam": "Ondernemersplein (RVO), Vakantiedagen voor werknemers",
      "url": "https://ondernemersplein.overheid.nl/wetten-en-regels/vakantierecht/"
     }
    ]
   }
  },
  "belasting-terug": {
   "titel": "Geld terug van de Belastingdienst",
   "niveau": "havo en vwo",
   "geldigTot": "2027-12-31",
   "onthoud": "Brief gekregen? Dan moet je. Geen brief? Dan mag je. En log altijd zelf in.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Op je jaaropgaaf staat: \"Ingehouden loonheffing € 310\". Wat is dat?",
     "opties": [
      "Het bedrag dat je zeker terugkrijgt",
      "Het bedrag dat je nog moet betalen",
      "Je vakantiegeld van dat jaar",
      "Belasting die al van je loon af is"
     ],
     "goed": 4,
     "waarom": "Je werkgever hield dit al in op je loon: belasting en premies. Je hebt het bedrag nodig om je aangifte te controleren.",
     "zeker": {
      "bij": 1,
      "tekst": "Soms krijg je alles terug, soms een deel, soms niets. Dat zie je pas als je je aangifte invult."
     },
     "bron": [
      {
       "sleutel": "bdJaaropgaaf",
       "naam": "Belastingdienst jongeren, Wat staat er in een jaaropgaaf?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/wat-staat-er-in-een-jaaropgaaf"
      },
      {
       "sleutel": "bdTerug",
       "naam": "Belastingdienst jongeren, Kan ik belasting terugvragen?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/kan-ik-belasting-terugvragen"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Mehmet werkte maar twee weken. Er ging geen loonheffing van zijn loon af. Toch krijgt hij een aangiftebrief. Wat doet hij?",
     "opties": [
      "Niets, want hij verdiende heel weinig",
      "Niets, want hij krijgt toch geen geld terug",
      "Aangifte doen, want hij kreeg een brief",
      "Wachten tot er een tweede brief komt"
     ],
     "goed": 3,
     "waarom": "Kreeg je een aangiftebrief? Dan moet je aangifte doen, vóór de datum in de brief. Ook als je weinig verdiende.",
     "zeker": {
      "bij": 1,
      "tekst": "Weinig verdiend, dus het zal wel niet hoeven. Maar de brief beslist, niet je loon."
     },
     "bron": [
      {
       "sleutel": "awr8",
       "naam": "Algemene wet inzake rijksbelastingen art. 8, versie van 1 januari 2026",
       "url": "https://wetten.overheid.nl/BWBR0002320/2026-01-01"
      },
      {
       "sleutel": "bdMoet",
       "naam": "Belastingdienst, Hoe weet ik of ik aangifte moet doen?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/moet_ik_aangifte_doen"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Fenna krijgt geld terug. Ze heeft geen eigen betaalrekening en wil die van haar moeder opgeven. Kan dat?",
     "opties": [
      "Ja, als haar moeder het goed vindt",
      "Nee, het moet op haar eigen naam staan",
      "Ja, zolang ze nog geen 18 is",
      "Nee, ze krijgt het dan contant bij het loket"
     ],
     "goed": 2,
     "waarom": "Het geld komt op het nummer bij \"Mijn gegevens\". Dat moet een betaalrekening op je eigen naam zijn.",
     "zeker": {
      "bij": 1,
      "tekst": "Haar moeder wil vast helpen. Maar ook dan kan het niet. Regel dus eerst een eigen rekening."
     },
     "bron": [
      {
       "sleutel": "bdRek",
       "naam": "Belastingdienst, Rekeningnummer doorgeven of wijzigen",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/betalenenontvangen/content/rekeningnummer-doorgeven-zo-doet-u-dat"
      },
      {
       "sleutel": "bdGeld",
       "naam": "Belastingdienst, Wanneer krijg ik mijn geld?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/ik-heb-bericht-gekregen-over-mijn-aangifte-wanneer-krijg-ik-mijn-geld"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Jamal kreeg geen aangiftebrief. Hij weet niet of hij moet bijbetalen of juist geld terugkrijgt. Wat is slim?",
     "opties": [
      "Eerst invullen en de uitkomst bekijken",
      "Niets doen, want hij kreeg geen brief",
      "Meteen versturen, dan is hij ervan af",
      "Zijn werkgever vragen om het voor hem te doen"
     ],
     "goed": 1,
     "waarom": "Vul je aangifte in en kijk naar de uitkomst. Pas daarna verstuur je. Zo weet je of je moet of mag.",
     "zeker": {
      "bij": 2,
      "tekst": "Geen brief betekent niet altijd: niets doen. Moet je flink bijbetalen, dan moet je toch aangifte doen."
     },
     "bron": [
      {
       "sleutel": "bdMoet",
       "naam": "Belastingdienst, Hoe weet ik of ik aangifte moet doen?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/moet_ik_aangifte_doen"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Sem verstuurt zijn aangifte op 20 maart. Wanneer krijgt hij bericht van de Belastingdienst?",
     "opties": [
      "Binnen een week",
      "Vóór 1 juli",
      "Vóór 1 april",
      "Na een jaar"
     ],
     "goed": 2,
     "waarom": "Deed je vóór 1 april aangifte? Dan krijg je vóór 1 juli bericht. Het geld komt meestal binnen een week na de datum op de aanslag.",
     "zeker": {
      "bij": 1,
      "tekst": "Een week geldt wel, maar pas later: na de datum op de aanslag. Eerst komt het bericht."
     },
     "bron": [
      {
       "sleutel": "bdHoren",
       "naam": "Belastingdienst, Ik heb aangifte gedaan: wanneer hoor ik iets?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/wanneer-hoor-ik-iets"
      },
      {
       "sleutel": "bdGeld",
       "naam": "Belastingdienst, Wanneer krijg ik mijn geld?",
       "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/ik-heb-bericht-gekregen-over-mijn-aangifte-wanneer-krijg-ik-mijn-geld"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Vind je jaaropgaaf",
    "stap": "Had je in 2026 een baan? Zet in je telefoon: \"Jaaropgaaf 2026 zoeken en bewaren\". Kies een dag waarop je thuis bent. Geen baan gehad? Zet het klaar voor volgend jaar.",
    "link": {
     "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/moet_ik_aangifte_doen",
     "tekst": "Moet ik aangifte doen? (Belastingdienst)"
    },
    "zonder": "Schrijf het op papier. Je hoeft in de les nergens in te loggen.",
    "bron": [
     {
      "sleutel": "bdMoet",
      "naam": "Belastingdienst, Hoe weet ik of ik aangifte moet doen?",
      "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/moet_ik_aangifte_doen"
     },
     {
      "sleutel": "bdJaaropgaaf",
      "naam": "Belastingdienst jongeren, Wat staat er in een jaaropgaaf?",
      "url": "https://www.belastingdienst.nl/wps/wcm/connect/nl/jongeren/content/wat-staat-er-in-een-jaaropgaaf"
     }
    ]
   }
  },
  "route-18": {
   "titel": "Route 18",
   "niveau": "havo en vwo",
   "geldigTot": "2027-07-31",
   "pilot": true,
   "onthoud": "Meer dan één route kan kloppen. Weet je datum, en zet zelf stop wat je niet meer gebruikt.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Thijs stopt in november met zijn studie. Wat stopt er dan vanzelf bij DUO?",
     "opties": [
      "Zijn studiefinanciering",
      "Zijn studentenreisproduct",
      "Niets, hij zet alles zelf stop",
      "Allebei, want DUO ziet dat hij stopt"
     ],
     "goed": 3,
     "waarom": "Je studiefinanciering zet je stop in Mijn DUO. Je reisproduct zet je stop bij een ophaalautomaat. Allebei zelf dus.",
     "zeker": {
      "bij": 4,
      "tekst": "Je schrijft je uit bij je opleiding, dus het voelt geregeld. Maar reis je door met je reisproduct, dan krijg je een schuld."
     },
     "bron": [
      {
       "sleutel": "duoStoppen",
       "naam": "DUO, Opleiding wijzigen of stoppen",
       "url": "https://duo.nl/particulier/opleiding-stoppen-of-wijzigen/index.jsp"
      },
      {
       "sleutel": "duoReisproduct",
       "naam": "DUO, Studentenreisproduct stopzetten",
       "url": "https://duo.nl/particulier/studentenreisproduct-stopzetten.jsp"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Priya haalt haar mbo 4-diploma. Ze droomt van de universiteit, maar daar laten ze haar nu nog niet toe. Wat kan soms wel?",
     "opties": [
      "Eerst een propedeuse halen op het hbo",
      "Een jaar wachten en het dan weer proberen",
      "Een brief van haar mentor meesturen",
      "Niets, die deur blijft altijd dicht"
     ],
     "goed": 1,
     "waarom": "Met mbo 4 mag je naar het hbo. Haal je daar je propedeuse, het hele eerste jaar? Dan kun je soms overstappen, vaak met extra vakken.",
     "zeker": {
      "bij": 4,
      "tekst": "Rechtstreeks kan het niet, dus dicht lijkt logisch. Maar er is soms een omweg. Vraag het vooraf na bij de universiteit."
     },
     "bron": [
      {
       "sleutel": "roDiplomas",
       "naam": "Rijksoverheid, Met welke diploma's kan ik naar de universiteit of hogeschool?",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/hoger-onderwijs/studiekeuze-en-toelating/vraag-en-antwoord/hoger-onderwijs/met-welke-diploma-s-kan-ik-naar-de-universiteit-of-hogeschool"
      },
      {
       "sleutel": "skPropedeuse",
       "naam": "Studiekeuze123, Met een propedeuse starten bij een andere opleiding",
       "url": "https://www.studiekeuze123.nl/studiekeuzegids/veranderen-van-opleiding-na-propedeuse"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Kevin krijgt na jaar 1 een negatief bsa, een bindend studieadvies. Wat betekent dat meestal?",
     "opties": [
      "Hij mag nergens in Nederland meer studeren",
      "Hij doet jaar 1 verplicht opnieuw",
      "Hij mag alleen nog naar het mbo",
      "Hij moet stoppen met deze opleiding"
     ],
     "goed": 4,
     "waarom": "Met deze opleiding mag hij niet verder. Een andere opleiding mag meestal wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Het klinkt als het einde. Dat is het niet: het gaat om deze opleiding, niet om studeren in het algemeen."
     },
     "bron": [
      {
       "sleutel": "roBsa",
       "naam": "Rijksoverheid, Wat is het bindend studieadvies (bsa) in het hoger onderwijs?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/hoger-onderwijs/wat-is-het-bindend-studieadvies-bsa-in-het-hoger-onderwijs-ho"
      },
      {
       "sleutel": "skBsa",
       "naam": "Studiekeuze123, Bindend studieadvies (BSA)",
       "url": "https://www.studiekeuze123.nl/studiekeuzewoordenboek/bindend-studieadvies-bsa"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Het is 10 mei 2027. Fenna wil in september een hbo-opleiding doen zonder numerus fixus. Ze heeft zich nog niet aangemeld. Wat klopt?",
     "opties": [
      "Het kan niet meer, ze moet een jaar wachten",
      "Het kan soms nog, maar de opleiding mag weigeren",
      "Het kan gewoon, ze heeft altijd recht op een plek",
      "Het kan alleen nog als ze een boete betaalt"
     ],
     "goed": 2,
     "waarom": "Na 1 mei heb je meestal geen recht meer op toelating. Bij een aantal opleidingen kun je je nog wel aanmelden.",
     "zeker": {
      "bij": 1,
      "tekst": "Zo streng is het vaak niet. Bel de opleiding meteen. Maar reken nergens op, want ze mogen nee zeggen."
     },
     "bron": [
      {
       "sleutel": "roAanmelden",
       "naam": "Rijksoverheid, Hoe meld ik me aan voor een opleiding aan de hogeschool (hbo) of universiteit?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/hoger-onderwijs/aanmelden-opleiding-hogeschool-hbo-universiteit"
      },
      {
       "sleutel": "roDeadline",
       "naam": "Rijksoverheid, Wanneer moet ik me aanmelden voor een opleiding aan de hogeschool of universiteit?",
       "url": "https://www.rijksoverheid.nl/onderwerpen/hoger-onderwijs/vraag-en-antwoord/deadline-aanmelden-opleiding-hogeschool-of-universiteit"
      },
      {
       "sleutel": "skAanmelden",
       "naam": "Studiekeuze123, Aanmelden studie",
       "url": "https://www.studiekeuze123.nl/aanmelden-studie"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Yara leent in haar eerste jaar elke maand geld bij DUO. In november stopt ze. Wat gebeurt er met het geleende geld?",
     "opties": [
      "Dat wordt een gift, want ze stopte vroeg",
      "Dat betaalt ze later aan DUO terug",
      "Dat vervalt zonder diploma",
      "Dat betaalt haar opleiding aan DUO terug"
     ],
     "goed": 2,
     "waarom": "Een lening betaal je altijd terug. Dat verandert niet als je stopt, en ook niet als je je diploma haalt.",
     "zeker": {
      "bij": 1,
      "tekst": "Voor een beurs kan vroeg stoppen geld schelen. Voor een lening niet. Kijk dus goed wat je krijgt en wat je leent."
     },
     "bron": [
      {
       "sleutel": "duoGift",
       "naam": "DUO, Omzetting prestatiebeurs",
       "url": "https://duo.nl/particulier/diploma-behaald/gift-of-lening.jsp"
      },
      {
       "sleutel": "duoEerstejaars",
       "naam": "DUO, Stoppen in uw 1e jaar",
       "url": "https://duo.nl/particulier/opleiding-stoppen-of-wijzigen/stoppen-in-je-eerste-jaar.jsp"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet jouw aanmelddatum vast",
    "stap": "Kies één opleiding die je nu leuk vindt. Zoek samen op wat de uiterste aanmelddatum is. Zet die datum in je telefoon, met een herinnering een week eerder.",
    "link": {
     "url": "https://www.rijksoverheid.nl/onderwerpen/hoger-onderwijs/vraag-en-antwoord/deadline-aanmelden-opleiding-hogeschool-of-universiteit",
     "tekst": "Uiterste aanmelddatum hbo en universiteit (Rijksoverheid)"
    },
    "zonder": "Schrijf je datum in je agenda of op papier. Nog geen examenjaar? Dan gelden dezelfde datums in jouw examenjaar.",
    "docent": "Numerus fixus: 15 januari. Mbo: 1 april, bij de school zelf. Andere bachelors: 1 mei. Met selectie is het soms eerder.",
    "bron": [
     {
      "sleutel": "roDeadline",
      "naam": "Rijksoverheid, Wanneer moet ik me aanmelden voor een opleiding aan de hogeschool of universiteit?",
      "url": "https://www.rijksoverheid.nl/onderwerpen/hoger-onderwijs/vraag-en-antwoord/deadline-aanmelden-opleiding-hogeschool-of-universiteit"
     }
    ]
   }
  },
  "studiefinanciering": {
   "titel": "Studiefinanciering",
   "niveau": "havo en vwo",
   "geldigTot": "2027-12-31",
   "onthoud": "Regel het zelf bij DUO, op tijd. En wat je leent, betaal je terug.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Fatma verdient goed met haar bijbaan. Waar hangt haar aanvullende beurs vooral van af?",
     "opties": [
      "Van haar eigen loon",
      "Van het inkomen van haar ouders",
      "Van haar cijfers op het examen",
      "Van de huur van haar nieuwe kamer"
     ],
     "goed": 2,
     "waarom": "De aanvullende beurs hangt vooral af van wat je ouders verdienen. DUO raadt aan om hem altijd aan te vragen.",
     "zeker": {
      "bij": 1,
      "tekst": "Ze verdient zelf goed, dus dat lijkt logisch. Maar DUO kijkt vooral naar het inkomen van je ouders, en ook naar broers en zussen."
     },
     "bron": [
      {
       "sleutel": "duoAanvullend",
       "naam": "DUO, aanvullende beurs",
       "url": "https://duo.nl/particulier/studiefinanciering/aanvullende-beurs.jsp"
      },
      {
       "sleutel": "roHo",
       "naam": "Rijksoverheid, studiefinanciering hbo en universiteit",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/studiefinanciering/studiefinanciering-hbo-universiteit"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Woon je bij je ouders, dan is de basisbeurs in 2027 € 134,45 per maand. Hoeveel is hij als je uitwonend bent?",
     "opties": [
      "€ 134,45, dus even veel",
      "€ 185,10",
      "€ 335,10",
      "€ 634,45"
     ],
     "goed": 3,
     "waarom": "Uitwonend krijg je € 335,10 per maand. Dat is € 200,65 meer. Je moet dan wel op je nieuwe adres staan bij de gemeente.",
     "zeker": {
      "bij": 4,
      "tekst": "Zo hoog is hij niet. Reken dus vooraf uit hoeveel je zelf moet bijleggen voor je kamer."
     },
     "bron": [
      {
       "sleutel": "duoBedragen",
       "naam": "DUO, bedragen studiefinanciering",
       "url": "https://duo.nl/particulier/studiefinanciering/bedragen.jsp"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Bas stopt op 15 maart met zijn studie. In april werkt zijn reisproduct nog bij het poortje. Mag hij ermee reizen?",
     "opties": [
      "Nee, vanaf 1 april mag het niet meer",
      "Ja, zolang zijn kaart nog werkt",
      "Ja, tot het einde van het studiejaar",
      "Nee, vanaf 15 maart mocht het al niet meer"
     ],
     "goed": 1,
     "waarom": "Vanaf de 1e van de maand na het stoppen mag je niet meer reizen. Zet je reisproduct zelf stop, uiterlijk op de 10e.",
     "zeker": {
      "bij": 2,
      "tekst": "Het poortje gaat open, dus het lijkt goed. Maar DUO rekent het later toch: dan heb je een ov-schuld."
     },
     "bron": [
      {
       "sleutel": "duoStop",
       "naam": "DUO, studentenreisproduct stopzetten",
       "url": "https://duo.nl/particulier/studentenreisproduct-stopzetten.jsp"
      },
      {
       "sleutel": "duoOvschuld",
       "naam": "DUO, wat is een ov-schuld",
       "url": "https://duo.nl/particulier/ov-schuld-terugbetalen/index.jsp"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Daan kreeg op het hbo aanvullende beurs, vanaf zijn eerste maand, 8 maanden lang. Hij stopt en haalt geen diploma. Welk deel mag hij sowieso houden?",
     "opties": [
      "Niets, hij betaalt alles terug",
      "De helft van alles",
      "Alles, want een beurs is gratis",
      "De eerste 5 maanden"
     ],
     "goed": 4,
     "waarom": "De aanvullende beurs uit je eerste 5 maanden studiefinanciering is altijd een gift. De rest pas met een diploma binnen 10 jaar.",
     "zeker": {
      "bij": 1,
      "tekst": "Voor de meeste beurzen geldt: geen diploma, dan terugbetalen. Die eerste 5 maanden aanvullende beurs zijn de uitzondering."
     },
     "bron": [
      {
       "sleutel": "duoGift",
       "naam": "DUO, gift of terugbetalen",
       "url": "https://duo.nl/particulier/studiefinanciering/gift-of-terugbetalen.jsp"
      },
      {
       "sleutel": "roHo",
       "naam": "Rijksoverheid, studiefinanciering hbo en universiteit",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/studiefinanciering/studiefinanciering-hbo-universiteit"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Bilal gaat bij zijn tante wonen, dicht bij zijn opleiding. Hij schrijft zich daar in bij de gemeente en slaapt er elke nacht. Welke basisbeurs past meestal?",
     "opties": [
      "Thuiswonend, want een tante is familie",
      "Thuiswonend, want hij huurt geen eigen kamer",
      "Uitwonend, want hij woont en staat daar echt",
      "Uitwonend, maar pas na een heel jaar op dat adres"
     ],
     "goed": 3,
     "waarom": "Het gaat om twee dingen: je staat op een ander adres dan je ouders, en je woont daar echt. Zet het zelf in Mijn DUO.",
     "zeker": {
      "bij": 1,
      "tekst": "Bij familie wonen voelt als thuis. Maar DUO kijkt naar het adres van je ouders, niet naar dat van je tante."
     },
     "bron": [
      {
       "sleutel": "duoUitwonend",
       "naam": "DUO, uitwonend",
       "url": "https://duo.nl/particulier/studiefinanciering/uitwonend.jsp"
      },
      {
       "sleutel": "wsf15",
       "naam": "Wet studiefinanciering 2000, art. 1.5 lid 1",
       "url": "https://wetten.overheid.nl/jci1.3:c:BWBR0011453&hoofdstuk=1&artikel=1.5"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet DUO in je agenda",
    "stap": "Open de pagina en zoek hoe lang van tevoren je studiefinanciering aanvraagt. Tel terug vanaf de start van je opleiding. Zet op die dag: \"DUO aanvragen, ook de aanvullende beurs\".",
    "link": {
     "url": "https://duo.nl/particulier/studiefinanciering/aanvragen.jsp",
     "tekst": "Studiefinanciering aanvragen (DUO)"
    },
    "zonder": "Zoek het samen op het bord en schrijf je datum op papier. Nog geen DigiD? Schrijf dat erbij.",
    "docent": "DUO schrijft: vraag het liefst minstens 8 weken van tevoren aan.",
    "bron": [
     {
      "sleutel": "duoAanvragen",
      "naam": "DUO, aanvragen studiefinanciering",
      "url": "https://duo.nl/particulier/studiefinanciering/aanvragen.jsp"
     }
    ]
   }
  },
  "studiefinanciering-mbo": {
   "titel": "Studiefinanciering in het mbo",
   "niveau": "mbo niveau 3 en 4",
   "geldigTot": "2027-07-31",
   "onthoud": "Bol: vraag het zelf aan bij DUO. Lening? Die betaal je altijd terug.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Yara doet bbl bij een bakker. In april wordt ze 18. Krijgt ze dan studiefinanciering?",
     "opties": [
      "Ja, vanaf de eerste dag dat ze 18 is",
      "Nee, bij de bbl krijg je dat niet",
      "Ja, maar alleen een lening",
      "Nee, pas als ze een diploma heeft"
     ],
     "goed": 2,
     "waarom": "In de bbl krijg je geen studiefinanciering van DUO. Ook niet als je 18 bent. Bij de bol kan het wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Bij 18 worden gaat er veel veranderen. Maar dit hangt af van je leerweg: bol wel, bbl niet."
     },
     "bron": [
      {
       "sleutel": "duoVoorw",
       "naam": "DUO, voorwaarden studiefinanciering",
       "url": "https://duo.nl/particulier/studiefinanciering/voorwaarden.jsp"
      },
      {
       "sleutel": "roSfMbo",
       "naam": "Rijksoverheid, studiefinanciering mbo",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/studiefinanciering/studiefinanciering-mbo"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Noor is 16 en begint aan een bol-opleiding. Wat kan ze nu al krijgen van DUO?",
     "opties": [
      "Niets, want DUO is er pas vanaf 18",
      "Een basisbeurs voor elke maand",
      "Het studentenreisproduct",
      "Een lening, met rente"
     ],
     "goed": 3,
     "waarom": "Doe je bol? Dan kun je ook voor je 18e al reizen met het studentenreisproduct. Een beurs of lening kan pas later.",
     "zeker": {
      "bij": 1,
      "tekst": "Dat klopt voor een beurs en een lening. Maar het reisproduct is de uitzondering: dat kan al eerder."
     },
     "bron": [
      {
       "sleutel": "duoVoorw",
       "naam": "DUO, voorwaarden studiefinanciering",
       "url": "https://duo.nl/particulier/studiefinanciering/voorwaarden.jsp"
      },
      {
       "sleutel": "roReis",
       "naam": "Rijksoverheid, recht op een reisproduct voor studenten",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/studiefinanciering/vraag-en-antwoord/studiefinanciering/recht-reisproduct-studenten"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Milan doet mbo niveau 2. Hij stopt zonder diploma. Moet hij zijn beurs terugbetalen?",
     "opties": [
      "Nee, op niveau 2 is het altijd een gift",
      "Ja, want hij haalde geen diploma",
      "Ja, maar alleen de laatste maanden",
      "Nee, als hij binnen een jaar weer begint"
     ],
     "goed": 1,
     "waarom": "Op niveau 1 en 2 zijn je beurzen en je reisproduct altijd een gift. Alleen een lening betaal je terug.",
     "zeker": {
      "bij": 2,
      "tekst": "Dat geldt voor niveau 3 en 4. Daar heb je binnen 10 jaar een diploma nodig. Op niveau 2 niet."
     },
     "bron": [
      {
       "sleutel": "duoGift",
       "naam": "DUO, gift of terugbetalen",
       "url": "https://duo.nl/particulier/studiefinanciering/gift-of-terugbetalen.jsp"
      },
      {
       "sleutel": "roReis",
       "naam": "Rijksoverheid, recht op een reisproduct voor studenten",
       "url": "https://www.rijksoverheid.nl/themas/onderwijs/studiefinanciering/vraag-en-antwoord/studiefinanciering/recht-reisproduct-studenten"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Yasmina doet niveau 4 en kreeg vanaf het begin aanvullende beurs. Na 30 maanden stopt ze, zonder diploma. Hoeveel maanden aanvullende beurs betaalt ze terug?",
     "opties": [
      "0 maanden",
      "12 maanden",
      "30 maanden",
      "18 maanden"
     ],
     "goed": 4,
     "waarom": "De aanvullende beurs uit je eerste 12 maanden is altijd een gift. 30 min 12 is 18 maanden terugbetalen.",
     "zeker": {
      "bij": 3,
      "tekst": "Zonder diploma alles terug: dat klinkt logisch. Maar de eerste 12 maanden mag ze houden."
     },
     "bron": [
      {
       "sleutel": "duoAanvullend",
       "naam": "DUO, aanvullende beurs",
       "url": "https://duo.nl/particulier/studiefinanciering/aanvullende-beurs.jsp"
      },
      {
       "sleutel": "wsf47",
       "naam": "Wet studiefinanciering 2000, art. 4.7 (eerste 12 maanden aanvullende beurs)",
       "url": "https://wetten.overheid.nl/jci1.3:c:BWBR0011453&hoofdstuk=4&artikel=4.7"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Ruben leende geld bij DUO. Hij stopt met school en heeft nog geen werk. Moet hij meteen gaan terugbetalen?",
     "opties": [
      "Ja, vanaf de volgende maand",
      "Nee, een lening wordt later een gift",
      "Ja, maar alleen de rente",
      "Nee, de eerste 2 jaar nog niet"
     ],
     "goed": 4,
     "waarom": "Na het stoppen betaal je minstens 2 jaar nog niets. Daarna bepaalt je inkomen hoeveel je per maand betaalt.",
     "zeker": {
      "bij": 2,
      "tekst": "Een beurs kan een gift worden. Een lening nooit. Die betaal je terug, met rente."
     },
     "bron": [
      {
       "sleutel": "duoTerug",
       "naam": "DUO, zo werkt terugbetalen",
       "url": "https://duo.nl/particulier/studieschuld-terugbetalen/zo-werkt-terugbetalen.jsp"
      },
      {
       "sleutel": "duoTbRegels",
       "naam": "DUO, terugbetalingsregels",
       "url": "https://duo.nl/particulier/studieschuld-terugbetalen/terugbetalingsregels.jsp"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet DUO in je agenda",
    "stap": "Doe je bol, of ga je dat doen? Zoek op de pagina hoe lang van tevoren je aanvraagt. Zet een herinnering in je telefoon: \"DUO: beurs en aanvullende beurs aanvragen\".",
    "link": {
     "url": "https://duo.nl/particulier/studiefinanciering/aanvragen.jsp",
     "tekst": "Studiefinanciering aanvragen (DUO)"
    },
    "zonder": "Schrijf op papier in welke maand je 18 wordt en zet erbij: DUO.",
    "docent": "DUO schrijft: vraag het liefst minstens 8 weken van tevoren aan.",
    "bron": [
     {
      "sleutel": "duoAanvragen",
      "naam": "DUO, studiefinanciering aanvragen",
      "url": "https://duo.nl/particulier/studiefinanciering/aanvragen.jsp"
     }
    ]
   }
  },
  "studieschuld": {
   "titel": "DUO: lenen en later terugbetalen",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Lenen kost rente, ook als je nog niets terugbetaalt.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Daan studeert nog en heeft een lening bij DUO. Hij betaalt nu niets. Wat gebeurt er met de rente?",
     "opties": [
      "Die begint pas na zijn diploma",
      "Die betaalt hij elke maand apart",
      "Die komt nu al bij zijn schuld",
      "Die is er niet voor studenten"
     ],
     "goed": 3,
     "waarom": "De rente loopt al tijdens je studie. Je betaalt hem nog niet, maar je schuld groeit wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Terugbetalen begint pas na je studie. De rente niet: die loopt vanaf het begin."
     },
     "bron": [
      {
       "sleutel": "duoRenteStud",
       "naam": "DUO, Rente voor studenten",
       "url": "https://duo.nl/particulier/rente/rente-voor-studenten.jsp"
      },
      {
       "sleutel": "duoLenen",
       "naam": "DUO, Lenen",
       "url": "https://duo.nl/particulier/studiefinanciering/lenen.jsp"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Sanne is klaar met haar studie. Ze verdient minder dan de drempel van DUO. Hoeveel betaalt ze per maand terug?",
     "opties": [
      "4 procent van haar hele loon",
      "Een vast bedrag voor iedereen",
      "De helft van wat een ander terugbetaalt",
      "Niets, want ze verdient te weinig"
     ],
     "goed": 4,
     "waarom": "DUO kijkt alleen naar wat je boven de drempel verdient. Zit je eronder, dan betaal je € 0.",
     "zeker": {
      "bij": 1,
      "tekst": "Die 4 procent klopt, maar gaat alleen over het deel van je inkomen boven de drempel."
     },
     "bron": [
      {
       "sleutel": "duoMaand",
       "naam": "DUO, Berekening maandbedrag",
       "url": "https://duo.nl/particulier/studieschuld-terugbetalen/berekening-maandbedrag.jsp"
      },
      {
       "sleutel": "wsf",
       "naam": "Wet studiefinanciering 2000, hoofdstuk 6 (art. 6.4 rente, 6.6 aanloopfase, 6.7 aflosfase, 6.9a extra aflossen, 6.10 draagkracht 4%, 6.16 restschuld)",
       "url": "https://wetten.overheid.nl/BWBR0011453/2026-01-01/0/Hoofdstuk6/afdrukken"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Fatima krijgt € 500 voor haar verjaardag. Ze wil daarmee extra aflossen bij DUO. Mag dat?",
     "opties": [
      "Ja, dat mag altijd en kost geen boete",
      "Ja, maar ze betaalt daar een boete voor",
      "Nee, dat mag pas na de eerste 2 jaar",
      "Nee, dat mag alleen met een vaste baan"
     ],
     "goed": 1,
     "waarom": "Extra aflossen mag altijd en kost niets extra. Je schuld wordt kleiner, dus je betaalt ook minder rente.",
     "zeker": {
      "bij": 2,
      "tekst": "Eerder betalen dan gepland klinkt als iets waar een boete op staat. Bij DUO is dat niet zo."
     },
     "bron": [
      {
       "sleutel": "duoExtra",
       "naam": "DUO, In 1 keer aflossen",
       "url": "https://duo.nl/particulier/eerder-of-extra-aflossen/in-een-keer-aflossen.jsp"
      },
      {
       "sleutel": "duoExtraPers",
       "naam": "DUO, Veel meer extra afgelost op studieschuld (persbericht)",
       "url": "https://duo.nl/organisatie/pers/veel-meer-extra-afgelost-op-studieschuld.jsp"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Milan betaalt zijn studieschuld terug. Hij pauzeert een jaar. Wat gebeurt er in dat jaar met zijn schuld?",
     "opties": [
      "Die blijft precies even hoog als nu",
      "Die wordt groter door de rente",
      "Die wordt kleiner",
      "Die vervalt voor een deel"
     ],
     "goed": 2,
     "waarom": "Pauzeren mag, in totaal 5 jaar. Maar de rente loopt door. Dus na de pauze is de schuld hoger.",
     "zeker": {
      "bij": 1,
      "tekst": "Een pauze klinkt als stilstaan. Alleen het betalen staat stil, de rente niet."
     },
     "bron": [
      {
       "sleutel": "duoAflosvrij",
       "naam": "DUO, Aflosvrije periode",
       "url": "https://duo.nl/particulier/minder-of-niets-aflossen/aflosvrije-periode.jsp"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Een vriend zegt: \"Studieschuld telt niet mee als je later een huis wilt kopen.\" Klopt dat?",
     "opties": [
      "Ja, want het is geen gewone lening",
      "Ja, als je maar op tijd betaalt",
      "Nee, je kunt dan vaak minder lenen",
      "Nee, je krijgt dan nooit een hypotheek"
     ],
     "goed": 3,
     "waarom": "Je studieschuld telt mee. Je kunt dan vaak minder lenen voor een huis. Leen bij DUO dus niet meer dan je nodig hebt.",
     "zeker": {
      "bij": 1,
      "tekst": "Je betaalt DUO naar wat je verdient, dus het voelt anders. Maar het is een echte schuld, en de bank rekent hem mee."
     },
     "bron": [
      {
       "sleutel": "roHypotheek",
       "naam": "Rijksoverheid, Hoe zwaar telt mijn studieschuld mee voor mijn hypotheek?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/huis-kopen/hoe-zwaar-telt-mijn-studieschuld-mee-voor-mijn-hypotheek"
      },
      {
       "sleutel": "roHypExtra",
       "naam": "Rijksoverheid, Telt extra aflossen op mijn studieschuld mee voor mijn hypotheek?",
       "url": "https://www.rijksoverheid.nl/onderwerpen/huis-kopen/vraag-en-antwoord/hypotheek-studieschuld-extra-aflossing"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet de echte site van DUO vast",
    "stap": "Open duo.nl zelf en sla de site op als favoriet. Krijg je later een mail of sms van \"DUO\"? Dan open je die favoriet, en niet de link in het bericht.",
    "link": {
     "url": "https://duo.nl/particulier/fraude-melden.jsp",
     "tekst": "Nepbericht van DUO melden (DUO)"
    },
    "zonder": "Schrijf op papier: \"Bericht van DUO? Zelf naar duo.nl.\"",
    "bron": [
     {
      "sleutel": "duoFraude",
      "naam": "DUO, Fraude melden",
      "url": "https://duo.nl/particulier/fraude-melden.jsp"
     }
    ]
   }
  },
  "maandbudget": {
   "titel": "Je eerste maandbudget",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Eerst de vaste lasten, dan sparen, dan de rest. En houd je buffer apart.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Bilal betaalt elke maand € 20 voor de sportschool. Hij gaat er bijna nooit heen. Is dat een vaste last?",
     "opties": [
      "Nee, want hij gaat er bijna nooit heen",
      "Ja, het bedrag komt elke maand terug",
      "Nee, sport is een dagelijkse uitgave",
      "Ja, maar alleen als hij vaker gaat"
     ],
     "goed": 2,
     "waarom": "Een vaste last komt elke maand terug en is ongeveer even hoog. Of je het gebruikt, maakt niet uit.",
     "zeker": {
      "bij": 1,
      "tekst": "Het voelt niet als iets vasts, want hij gebruikt het bijna niet. Maar het geld gaat toch elke maand van zijn rekening."
     },
     "bron": [
      {
       "sleutel": "wigStappen",
       "naam": "Wijzer in geldzaken, 5 stappen om je inkomsten en uitgaven op een rij te zetten",
       "url": "https://www.wijzeringeldzaken.nl/geldzaken-op-orde/5-stappen-om-je-inkomsten-en-uitgaven-op-een-rij-te-zetten/5-stappen-om-je-inkomsten-en-uitgaven-op-een-rij-te-zetten.pdf"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Chantal heeft € 300 in haar buffer. In de zomer wil ze een weekend weg voor € 120. Waarvan betaalt ze dat het best?",
     "opties": [
      "Uit de buffer, het is haar geld",
      "Uit de buffer, en die later weer vullen",
      "Van geleend geld, dan blijft de buffer heel",
      "Van geld dat ze er apart voor spaart"
     ],
     "goed": 4,
     "waarom": "Een buffer is voor onverwachte kosten die echt nodig zijn. Een weekend weg weet je van tevoren. Dat is een spaardoel.",
     "zeker": {
      "bij": 2,
      "tekst": "Aanvullen is goed als er iets kapotgaat. Maar gaat na het weekend haar telefoon stuk, dan is er te weinig geld over."
     },
     "bron": [
      {
       "sleutel": "nibudBuffer",
       "naam": "Nibud, Een financiële buffer opbouwen: zo pak je het aan",
       "url": "https://www.nibud.nl/onderwerpen/sparen/een-financiele-buffer-opbouwen/"
      },
      {
       "sleutel": "wigPotjes",
       "naam": "Wijzer in geldzaken, 5 spaarpotjes voor nu en later",
       "url": "https://www.wijzeringeldzaken.nl/Werken/5-spaarpotjes-voor-nu-en-later/"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Dewi krijgt één keer per maand loon. Hoe vaak raadt het Nibud aan om je saldo en uitgaven te checken?",
     "opties": [
      "Elke week",
      "Elke dag",
      "Elke maand",
      "Bij twijfel"
     ],
     "goed": 1,
     "waarom": "Elke week. Dan zie je op tijd als iets niet klopt.",
     "zeker": {
      "bij": 3,
      "tekst": "Logisch, want haar loon komt ook één keer per maand. Maar dan ontdek je een foute afschrijving soms pas weken later."
     },
     "bron": [
      {
       "sleutel": "nibudVuist",
       "naam": "Nibud, Vuistregels Check, Plan, Spaar, Bewaar",
       "url": "https://www.nibud.nl/onderwerpen/rondkomen/vuistregels-check-plan-spaar-bewaar/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Mehmet spaart wat er aan het eind van de maand over is. Dat is steeds niets. Wat helpt hem het meest?",
     "opties": [
      "Aan het eind van de maand beter opletten",
      "Wachten met sparen tot hij meer verdient",
      "Sparen op de dag dat zijn loon binnenkomt",
      "Alleen sparen in maanden met weinig kosten"
     ],
     "goed": 3,
     "waarom": "Zet geld apart op de dag dat het binnenkomt. Dat kan automatisch. Aan het eind van de maand is het vaak al op.",
     "zeker": {
      "bij": 1,
      "tekst": "Opletten helpt een beetje. Maar geld dat op je rekening staat, geef je makkelijk uit. Weg is weg."
     },
     "bron": [
      {
       "sleutel": "nibudStap",
       "naam": "Nibud, Stappenplan Maandelijks geld opzij zetten",
       "url": "https://www.nibud.nl/tools/stappenplan-maandelijks-sparen/"
      },
      {
       "sleutel": "wigStappen",
       "naam": "Wijzer in geldzaken, 5 stappen om je inkomsten en uitgaven op een rij te zetten",
       "url": "https://www.wijzeringeldzaken.nl/geldzaken-op-orde/5-stappen-om-je-inkomsten-en-uitgaven-op-een-rij-te-zetten/5-stappen-om-je-inkomsten-en-uitgaven-op-een-rij-te-zetten.pdf"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Luuk krijgt € 350 per maand. Het advies is minstens 10 procent sparen, maar dat lukt hem niet. Wat klopt?",
     "opties": [
      "Dan heeft sparen voor hem nog geen zin",
      "Hij moet toch 10 procent sparen, dat is verplicht",
      "Een kleiner bedrag sparen helpt ook",
      "Hij kan beter lenen en later sparen"
     ],
     "goed": 3,
     "waarom": "De 10 procent van het Nibud is een richtlijn, geen verplichting. Minder sparen is ook een begin.",
     "zeker": {
      "bij": 1,
      "tekst": "Een klein bedrag voelt zinloos. Maar elke maand iets apart zetten wordt vanzelf een buffer."
     },
     "bron": [
      {
       "sleutel": "nibudSparen",
       "naam": "Nibud, Sparen: zo pak je het aan",
       "url": "https://www.nibud.nl/onderwerpen/sparen/sparen-zo-pak-je-het-aan/"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Spaar op de dag dat je geld krijgt",
    "stap": "Wanneer komt jouw loon of zakgeld binnen? Zet op die dag een herinnering in je telefoon: \"Eerst sparen: € ...\". Laat hem elke maand terugkomen.",
    "link": {
     "url": "https://www.nibud.nl/tools/stappenplan-maandelijks-sparen/",
     "tekst": "Stappenplan maandelijks sparen (Nibud)"
    },
    "zonder": "Schrijf de dag en het bedrag op papier. Zet het vanavond in je telefoon of hang het op.",
    "bron": [
     {
      "sleutel": "nibudStap",
      "naam": "Nibud, Stappenplan Maandelijks geld opzij zetten",
      "url": "https://www.nibud.nl/tools/stappenplan-maandelijks-sparen/"
     }
    ]
   }
  },
  "bankzaken": {
   "titel": "Je eigen bankrekening",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Je pas en je codes zijn alleen van jou. Iets geks? Meteen je bank.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Tim is zijn pas kwijt. De vinder betaalt steeds kleine bedragen onder € 50, zonder pincode. Wat gebeurt er?",
     "opties": [
      "Hij kan zo door blijven gaan",
      "De pas stopt na drie betalingen",
      "Bij ongeveer € 100 samen moet de pincode",
      "De winkel ziet dat de pas niet van hem is"
     ],
     "goed": 3,
     "waarom": "Na een paar betalingen, samen ongeveer € 100, vraagt de automaat toch de pincode. Tot die tijd kan de vinder betalen.",
     "zeker": {
      "bij": 1,
      "tekst": "Onder € 50 gaat het zonder pincode, dat klopt. Maar niet eindeloos. Blokkeer je pas dus meteen."
     },
     "bron": [
      {
       "sleutel": "pinContactloos",
       "naam": "PIN.NL (Betaalvereniging Nederland), Hoe werkt contactloos betalen met een betaalpas?",
       "url": "https://www.pin.nl/consument/contactloos-betalen-met-betaalpas-of-mobiele-telefoon/hoe-werkt-contactloos-betalen-met-een-betaalpas/"
      },
      {
       "sleutel": "bvContactloos",
       "naam": "Betaalvereniging Nederland, Contactloos betalen",
       "url": "https://www.betaalvereniging.nl/over-ons/voorlichtingsactiviteiten/contactloos-betalen/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Zaterdagavond mist Ivana haar pas. Misschien ligt hij nog bij een vriendin. Wat doet ze?",
     "opties": [
      "Wachten tot zondag, dan weet ze het zeker",
      "Haar pas meteen blokkeren in de app",
      "Alleen haar pincode veranderen",
      "Niets, zonder pincode kan niemand iets"
     ],
     "goed": 2,
     "waarom": "Pas kwijt? Meteen blokkeren, in de app of door je bank te bellen.",
     "zeker": {
      "bij": 4,
      "tekst": "Een vinder heeft je pincode niet altijd nodig. Kleine bedragen kunnen contactloos zonder."
     },
     "bron": [
      {
       "sleutel": "uvr",
       "naam": "Betaalvereniging Nederland, Uniforme veiligheidsregels particulieren (2025)",
       "url": "https://www.betaalvereniging.nl/wp-content/uploads/2025/09/Uniforme-veiligheidsregels-particulieren.pdf"
      },
      {
       "sleutel": "pinContactloos",
       "naam": "PIN.NL (Betaalvereniging Nederland), Hoe werkt contactloos betalen met een betaalpas?",
       "url": "https://www.pin.nl/consument/contactloos-betalen-met-betaalpas-of-mobiele-telefoon/hoe-werkt-contactloos-betalen-met-een-betaalpas/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Sem verkoopt zijn spelcomputer. Een koper stuurt een link: \"Betaal even 1 cent, dan weet ik dat jij echt bent.\" Wat klopt?",
     "opties": [
      "Dit is oplichting via een nepsite",
      "Prima, 1 cent kan hij wel missen",
      "Prima, als de koper zijn naam noemt",
      "Veilig, want de koper betaalt daarna"
     ],
     "goed": 1,
     "waarom": "De link gaat naar een nepsite die op je bank lijkt. Logt Sem daar in, dan heeft de oplichter zijn gegevens.",
     "zeker": {
      "bij": 2,
      "tekst": "Het gaat niet om die ene cent. Het gaat om het moment waarop je inlogt."
     },
     "bron": [
      {
       "sleutel": "fhd1cent",
       "naam": "Fraudehelpdesk, Ik krijg een betaalverzoek voor 1 cent",
       "url": "https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-betaalverzoek-voor-1-cent/"
      },
      {
       "sleutel": "polBetaalverzoek",
       "naam": "Politie, Wat is overige betaalverzoekfraude?",
       "url": "https://www.politie.nl/informatie/wat-is-overige-betaalverzoekfraude.html"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Een goede vriend is zijn pas vergeten. Hij vraagt: \"Mag ik met jouw pas en pincode even eten halen?\" Wat is de regel?",
     "opties": [
      "Dat mag, als je hem echt vertrouwt",
      "Dat mag, als het onder € 50 blijft",
      "Dat mag, als hij vandaag terugbetaalt",
      "Dat mag niet, ook niet bij vrienden"
     ],
     "goed": 4,
     "waarom": "Niemand anders mag je pas gebruiken, ook geen vriend of familie. Loop gewoon even mee en betaal zelf.",
     "zeker": {
      "bij": 1,
      "tekst": "Je vertrouwt hem, dus het voelt onaardig. Zeg: \"Ik loop wel even mee.\" Dan help je hem ook."
     },
     "bron": [
      {
       "sleutel": "uvr",
       "naam": "Betaalvereniging Nederland, Uniforme veiligheidsregels particulieren (2025)",
       "url": "https://www.betaalvereniging.nl/wp-content/uploads/2025/09/Uniforme-veiligheidsregels-particulieren.pdf"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Joris leende zijn pas uit aan een oplichter. Nu staat hij in een fraudelijst van de banken. Wat merkt hij daarvan?",
     "opties": [
      "Niets, want hij was zelf het slachtoffer",
      "Hij kan nergens meer een rekening krijgen",
      "Een lening kan jaren geweigerd worden",
      "Na een paar weken is het weer weg"
     ],
     "goed": 3,
     "waarom": "Hij kan tot 8 jaar in die lijst staan. Een bank kan hem dan weigeren voor een lening of hypotheek. Een basisrekening aanvragen kan wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Hij dacht misschien dat hij alleen hielp. Maar wie zijn pas uitleent, kan geldezel worden. Dat is strafbaar."
     },
     "bron": [
      {
       "sleutel": "jlBankfraude",
       "naam": "Juridisch Loket, Bankfraude (Extern Verwijzingsregister tot 8 jaar, basisbankrekening)",
       "url": "https://www.juridischloket.nl/politie-en-justitie/justitie/bankfraude/"
      },
      {
       "sleutel": "haltJong",
       "naam": "Halt, Informatieblad internetcriminaliteit voor jongeren",
       "url": "https://www.halt.nl/storage/uploads/a18413ca-9f02-441c-a00c-6968e123c46b/Informatieblad-internetcriminaliteit-voor-jongeren.pdf"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet het echte nummer van je bank klaar",
    "stap": "Zoek vanavond het nummer van je bank, op je pas of op de site van je bank. Zet nu de herinnering: \"Nummer van mijn bank opslaan\". Dan bel je nooit een nummer uit een bericht.",
    "link": {
     "url": "https://www.fraudehelpdesk.nl/fraude/ik-ben-gebeld-door-mijn-bank/",
     "tekst": "Ik ben gebeld door mijn bank (Fraudehelpdesk)"
    },
    "zonder": "Schrijf op papier: \"Nummer van mijn bank opslaan\". Haal je pas in de les niet tevoorschijn.",
    "bron": [
     {
      "sleutel": "fhdBank",
      "naam": "Fraudehelpdesk, Ik ben gebeld door mijn bank",
      "url": "https://www.fraudehelpdesk.nl/fraude/ik-ben-gebeld-door-mijn-bank/"
     },
     {
      "sleutel": "uvr",
      "naam": "Betaalvereniging Nederland, Uniforme veiligheidsregels particulieren (2025)",
      "url": "https://www.betaalvereniging.nl/wp-content/uploads/2025/09/Uniforme-veiligheidsregels-particulieren.pdf"
     }
    ]
   }
  },
  "kopen-onder-druk": {
   "titel": "Kopen onder druk",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Wacht een dag. En later betalen is een schuld tot je betaalt.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Een webshop toont: \"Nog 5 minuten voor deze prijs!\" De volgende dag loopt dezelfde timer weer, met dezelfde prijs. Mag dat?",
     "opties": [
      "Ja, een webshop kiest zelf zijn timers",
      "Ja, als er weinig op voorraad is",
      "Nee, want het aanbod stopte niet echt",
      "Nee, want timers zijn altijd verboden"
     ],
     "goed": 3,
     "waarom": "Een timer mag alleen als de aanbieding echt stopt bij nul. Anders is het misleiding.",
     "zeker": {
      "bij": 4,
      "tekst": "Zo ver gaat de regel niet. Een timer die echt klopt, mag gewoon."
     },
     "bron": [
      {
       "sleutel": "acmTimer",
       "naam": "ACM, Webwinkels misleiden met afteltimers",
       "url": "https://www.acm.nl/nl/node/23837"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Gamer Ravi mocht een koptelefoon kopen voor de halve prijs, omdat hij influencer is. In zijn video zegt hij: \"Zelf gekocht!\" Moet hij zeggen dat het reclame is?",
     "opties": [
      "Ja, want korting telt ook",
      "Nee, want hij betaalde zelf",
      "Nee, het is zijn eerlijke mening",
      "Ja, bij veel volgers"
     ],
     "goed": 1,
     "waarom": "Geld, korting of een gratis product: dan moet meteen duidelijk zijn dat het reclame is.",
     "zeker": {
      "bij": 2,
      "tekst": "Zelf gekocht klopt wel. Maar hij kreeg een voordeel dat jij niet krijgt. Dat moet jij weten."
     },
     "bron": [
      {
       "sleutel": "opReclame",
       "naam": "Ondernemersplein (KVK en RVO), Reclameregels voor social media (influencer marketing)",
       "url": "https://ondernemersplein.overheid.nl/wetten-en-regels/reclameregels-voor-social-media-influencer-marketing/"
      },
      {
       "sleutel": "srcRegels",
       "naam": "Stichting Reclame Code, Tussen de regels: influencers en reclame",
       "url": "https://www.reclamecode.nl/nieuws-agenda/nieuws/tussen-de-regels-influencers-en-reclame/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Noor heeft nog € 45. Ze moet nog twee keer later betalen: € 20 en € 15. Nu wil ze een broek van € 30, ook met later betalen. Hoeveel komt ze straks tekort?",
     "opties": [
      "€ 0",
      "€ 15",
      "€ 65",
      "€ 20"
     ],
     "goed": 4,
     "waarom": "€ 20 plus € 15 plus € 30 is € 65. Ze heeft € 45. Dus komt ze € 20 tekort.",
     "zeker": {
      "bij": 1,
      "tekst": "Als je alleen naar de broek kijkt, past het. Maar die twee oude rekeningen komen er nog bij."
     },
     "bron": [
      {
       "sleutel": "wigBnpl",
       "naam": "Wijzer in geldzaken, Verstandig omgaan met buy now, pay later",
       "url": "https://www.wijzeringeldzaken.nl/lenen/buy-now-pay-later/"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Je ziet online iets moois en wilt het meteen hebben. Wat is een slimme eerste stap?",
     "opties": [
      "Bestellen, dan mis je de korting niet",
      "Een dag wachten en dan opnieuw kijken",
      "Een vriend laten beslissen of het mooi is",
      "Bestellen en kiezen voor later betalen"
     ],
     "goed": 2,
     "waarom": "Koop niet meteen, maar wacht een dag. Dan weet je beter of je het echt wilt.",
     "zeker": {
      "bij": 3,
      "tekst": "Een mening vragen mag. Maar het gaat om jouw geld. Wat anderen vinden, helpt niet bij je eigen keuze."
     },
     "bron": [
      {
       "sleutel": "nibudVerleiding",
       "naam": "Nibud voor scholieren, Verleidingen",
       "url": "https://scholieren.nibud.nl/artikel/verleidingen/"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Ayoub bestelt online een pet. Hij heeft meestal 14 dagen bedenktijd. Vanaf welk moment telt dat?",
     "opties": [
      "Vanaf de dag dat hij bestelt",
      "Vanaf de dag dat hij betaalt",
      "Vanaf de dag dat de pet er is",
      "Vanaf de dag dat hij hem voor het eerst draagt"
     ],
     "goed": 3,
     "waarom": "De bedenktijd telt vanaf de levering. Laat in die 14 dagen weten dat je ervan af wilt. Daarna heb je nog 14 dagen om terug te sturen.",
     "zeker": {
      "bij": 1,
      "tekst": "Bestellen voelt als het begin. Maar je kunt pas echt kijken als je het in handen hebt."
     },
     "bron": [
      {
       "sleutel": "cwBedenktijd",
       "naam": "ACM ConsuWijzer, Bedenktijd",
       "url": "https://consument.acm.nl/aankoop-dienst-annuleren/bedenktijd"
      },
      {
       "sleutel": "roAfstand",
       "naam": "Rijksoverheid, Wat zijn mijn rechten bij kopen op afstand?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/bescherming-van-consumenten/kopen-op-afstand-wat-is-belangrijk-om-te-weten"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Check je open rekeningen",
    "stap": "Zet voor vanavond in je telefoon: \"Later betalen: wat staat er nog open?\" Tel alles bij elkaar op. Gebruik je het niet? Zet dan: \"Wacht een dag voor je koopt\".",
    "link": {
     "url": "https://www.afm.nl/nl-nl/consumenten/themas/lenen/achteraf-betalen",
     "tekst": "Achteraf betalen (AFM)"
    },
    "zonder": "Schrijf het op papier. Noem in de klas geen bedragen.",
    "bron": [
     {
      "sleutel": "afmBnpl",
      "naam": "AFM, Achteraf betalen: Buy Now, Pay Later",
      "url": "https://www.afm.nl/nl-nl/consumenten/themas/lenen/achteraf-betalen"
     }
    ]
   }
  },
  "lenen-en-rood-staan": {
   "titel": "Rood staan en lenen",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Rood staan is lenen. Vergelijk de totale kosten, niet het bedrag per maand.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Bo staat € 100 rood. De bank vond dat vooraf goed. Is dat lenen?",
     "opties": [
      "Nee, want het is de eigen rekening van Bo",
      "Nee, want de bank gaf toestemming",
      "Ja, en Bo betaalt er rente over",
      "Ja, maar het kost niets"
     ],
     "goed": 3,
     "waarom": "Rood staan is geld lenen van de bank. Over het bedrag dat je rood staat, betaal je rente.",
     "zeker": {
      "bij": 2,
      "tekst": "Toestemming betekent alleen dat je rood mag staan. Het blijft geld van de bank."
     },
     "bron": [
      {
       "sleutel": "bkrRood",
       "naam": "BKR, Rood staan",
       "url": "https://www.mijnkredietregistratie.nl/nl/mijn-situatie/rood-staan"
      },
      {
       "sleutel": "roRisico",
       "naam": "Rijksoverheid, Hoe kan ik verantwoord geld lenen?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/bescherming-van-consumenten/hoe-kom-ik-te-weten-welke-risico-s-ik-loop-bij-het-afsluiten-van-een-lening"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Ilse leent € 600. Ze betaalt 12 keer € 54 terug. Hoeveel kost die lening haar?",
     "opties": [
      "€ 648",
      "€ 48",
      "€ 54",
      "€ 600"
     ],
     "goed": 2,
     "waarom": "12 keer € 54 is € 648. Daar haal je de geleende € 600 af. De kosten zijn dus € 48.",
     "zeker": {
      "bij": 1,
      "tekst": "€ 648 is alles wat ze terugbetaalt. Maar € 600 daarvan had ze eerst gekregen. De rest is de prijs van lenen."
     },
     "bron": [
      {
       "sleutel": "roRisico",
       "naam": "Rijksoverheid, Hoe kan ik verantwoord geld lenen?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/bescherming-van-consumenten/hoe-kom-ik-te-weten-welke-risico-s-ik-loop-bij-het-afsluiten-van-een-lening"
      },
      {
       "sleutel": "euKrediet",
       "naam": "Europese Unie, Your Europe: Consumentenkredieten en leningen",
       "url": "https://europa.eu/youreurope/citizens/consumers/financial-products-and-services/consumer-credits-and-loans/index_nl.htm"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Yusuf wil € 2.000 lenen. Hij mag maar € 900 lenen. Waarom?",
     "opties": [
      "De aanbieder moet checken of hij het kan betalen",
      "De aanbieder leent niet graag geld uit aan jongeren",
      "Hij moet eerst een jaar bij dat bedrijf sparen",
      "Hij heeft nog nooit eerder een lening gehad"
     ],
     "goed": 1,
     "waarom": "Dat staat in de wet. De aanbieder kijkt naar je inkomen, je vaste lasten en BKR.",
     "zeker": {
      "bij": 2,
      "tekst": "Het voelt misschien als een straf voor je leeftijd. Maar de check geldt voor iedereen en beschermt je."
     },
     "bron": [
      {
       "sleutel": "wft434",
       "naam": "Wet op het financieel toezicht, art. 4:32 en 4:34 (kredietregistratie en kredietwaardigheid)",
       "url": "https://wetten.overheid.nl/BWBR0020368/"
      },
      {
       "sleutel": "bkrFaq",
       "naam": "BKR, Uw kredietregistratie bij BKR (veelgestelde vragen)",
       "url": "https://www.mijnkredietregistratie.nl/nl/veelgestelde-vragen/uw-kredietregistratie-bij-bkr"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Noor kan haar termijn niet betalen. Een app biedt een snelle lening aan om het gat te vullen. Wat is het probleem?",
     "opties": [
      "Er is geen probleem, zo is het klaar",
      "Een app mag nooit een lening aanbieden",
      "Ze is daar nog te jong voor",
      "Ze betaalt dan nog een keer rente"
     ],
     "goed": 4,
     "waarom": "Een nieuwe lening om een oude te betalen kost weer rente. Vraag liever een betalingsregeling: betalen in delen.",
     "zeker": {
      "bij": 1,
      "tekst": "Vandaag is het opgelost. Maar volgende maand heeft ze twee leningen in plaats van één."
     },
     "bron": [
      {
       "sleutel": "roHoeKom",
       "naam": "Rijksoverheid, Hoe kom ik van beginnende geldzorgen of schulden af?",
       "url": "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/schulden/vraag-en-antwoord/schulden/hoe-kom-ik-van-mijn-schulden-af"
      },
      {
       "sleutel": "roRisico",
       "naam": "Rijksoverheid, Hoe kan ik verantwoord geld lenen?",
       "url": "https://www.rijksoverheid.nl/vraag-en-antwoord/bescherming-van-consumenten/hoe-kom-ik-te-weten-welke-risico-s-ik-loop-bij-het-afsluiten-van-een-lening"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Lotte lost haar lening af in mei 2029. Ze betaalde altijd op tijd. Tot wanneer is die lening meestal te zien bij BKR?",
     "opties": [
      "Tot mei 2029",
      "Tot mei 2030",
      "Tot mei 2034",
      "Tot mei 2039"
     ],
     "goed": 3,
     "waarom": "Na het aflossen blijft een lening meestal nog 5 jaar zichtbaar. Ook als alles goed ging.",
     "zeker": {
      "bij": 1,
      "tekst": "Afbetaald is klaar, zou je denken. Maar wil ze in 2031 een huis kopen, dan kan de bank de lening nog zien."
     },
     "bron": [
      {
       "sleutel": "bkrFaq",
       "naam": "BKR, Uw kredietregistratie bij BKR (veelgestelde vragen)",
       "url": "https://www.mijnkredietregistratie.nl/nl/veelgestelde-vragen/uw-kredietregistratie-bij-bkr"
      },
      {
       "sleutel": "bkrRood",
       "naam": "BKR, Rood staan",
       "url": "https://www.mijnkredietregistratie.nl/nl/mijn-situatie/rood-staan"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Check of je rood kunt staan",
    "stap": "Zet voor vanavond in je telefoon: \"In mijn bank-app zoeken: rood staan\". Staat het aan? Kies dan zelf of je dat wilt.",
    "link": {
     "url": "https://www.mijnkredietregistratie.nl/nl/mijn-situatie/rood-staan",
     "tekst": "Rood staan (BKR)"
    },
    "zonder": "Schrijf het op papier en check het thuis. Je hoeft in de les geen bank-app te openen.",
    "bron": [
     {
      "sleutel": "bkrRood",
      "naam": "BKR, Rood staan",
      "url": "https://www.mijnkredietregistratie.nl/nl/mijn-situatie/rood-staan"
     }
    ]
   }
  },
  "rekening-blijft-liggen": {
   "titel": "De rekening die blijft liggen",
   "niveau": "havo en vwo",
   "geldigTot": "2027-08-31",
   "onthoud": "Open de brief, zoek de laatste dag en vraag op tijd een regeling.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Lotte krijgt een mail: \"Herinnering: je rekening staat nog open.\" Mogen er nu al incassokosten bij?",
     "opties": [
      "Ja, want te laat is te laat",
      "Ja, maar niet meer dan € 40",
      "Nee, dat mag alleen een deurwaarder",
      "Nee, eerst komt er nog een brief"
     ],
     "goed": 4,
     "waarom": "Incassokosten mogen pas na een brief die je nog 14 dagen geeft en die de kosten noemt. Hoe die brief heet, maakt niet uit.",
     "zeker": {
      "bij": 2,
      "tekst": "Die € 40 ken je uit de les: het is het minimum aan incassokosten. Maar ook die mogen er pas bij na zo'n brief."
     },
     "bron": [
      {
       "sleutel": "bw696",
       "naam": "Burgerlijk Wetboek Boek 6, art. 96, versie van 16 juli 2026",
       "url": "https://wetten.overheid.nl/BWBR0005289/2026-07-16"
      },
      {
       "sleutel": "roIncasso",
       "naam": "Rijksoverheid, Hoeveel betaal ik voor incassokosten?",
       "url": "https://www.rijksoverheid.nl/onderwerpen/schulden/vraag-en-antwoord/hoogte-incassokosten"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Op Daans 14-dagenbrief staat vrijdag 9 april. De post bezorgt hem op maandag 12 april. Wanneer is dag 1?",
     "opties": [
      "Vrijdag 9 april, de datum op de brief",
      "Dinsdag 13 april, de dag na de post",
      "Maandag 12 april, de dag van de post",
      "Zaterdag 10 april, de dag erna"
     ],
     "goed": 2,
     "waarom": "Je telt vanaf de dag nadat je de brief kreeg. Dag 1 is dus dinsdag 13 april.",
     "zeker": {
      "bij": 1,
      "tekst": "De datum op de brief valt het meest op. Maar jij kunt pas iets doen als je de brief hebt."
     },
     "bron": [
      {
       "sleutel": "bw696",
       "naam": "Burgerlijk Wetboek Boek 6, art. 96, versie van 16 juli 2026",
       "url": "https://wetten.overheid.nl/BWBR0005289/2026-07-16"
      },
      {
       "sleutel": "hr2016",
       "naam": "Hoge Raad 25 november 2016, ECLI:NL:HR:2016:2704 (veertiendagenbrief)",
       "url": "https://data.rechtspraak.nl/uitspraken/content?id=ECLI:NL:HR:2016:2704"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Fatima lost de lening voor haar telefoon helemaal af. Wanneer zijn haar gegevens weg bij BKR?",
     "opties": [
      "Meteen",
      "Na 1 jaar",
      "Na 5 jaar",
      "Nooit"
     ],
     "goed": 3,
     "waarom": "Na het aflossen blijven je gegevens nog 5 jaar staan.",
     "zeker": {
      "bij": 1,
      "tekst": "Betaald is klaar, zou je denken. Maar ook een lening die netjes is afbetaald, blijft nog even zichtbaar."
     },
     "bron": [
      {
       "sleutel": "bkrFaq",
       "naam": "BKR, Uw kredietregistratie bij BKR (veelgestelde vragen)",
       "url": "https://www.mijnkredietregistratie.nl/nl/veelgestelde-vragen/uw-kredietregistratie-bij-bkr"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Dewi wil een laptop op afbetaling. Bij BKR staat een oude achterstand van haar. Wie beslist of ze de lening krijgt?",
     "opties": [
      "Het bedrijf dat de lening geeft",
      "BKR, want daar staat de achterstand",
      "Niemand, met een achterstand mag het nooit",
      "De gemeente waar ze woont"
     ],
     "goed": 1,
     "waarom": "BKR bewaart gegevens, maar beslist niet. Het bedrijf kijkt naar die gegevens en beslist zelf.",
     "zeker": {
      "bij": 2,
      "tekst": "Je hoort vaak: \"BKR keurde me af.\" Maar zo werkt het niet. BKR laat alleen zien welke leningen je hebt."
     },
     "bron": [
      {
       "sleutel": "bkrFaq",
       "naam": "BKR, Uw kredietregistratie bij BKR (veelgestelde vragen)",
       "url": "https://www.mijnkredietregistratie.nl/nl/veelgestelde-vragen/uw-kredietregistratie-bij-bkr"
      },
      {
       "sleutel": "bkrAfbet",
       "naam": "BKR, Kredietregistratie bij kopen op afbetaling",
       "url": "https://www.mijnkredietregistratie.nl/nl/mijn-situatie/kopen-op-afbetaling"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Youssef heeft drie brieven laten liggen. Hij kan niet alles in één keer betalen. Wat is de beste stap?",
     "opties": [
      "Een nieuwe lening nemen en alles betalen",
      "Wachten tot er iemand voor de deur staat",
      "Een bedrijf betalen dat zijn schulden regelt",
      "De brieven openen en een regeling vragen"
     ],
     "goed": 4,
     "waarom": "Vraag meteen een betalingsregeling: dan betaal je in delen. De gemeente en Geldfit (0800-8115) helpen gratis.",
     "zeker": {
      "bij": 3,
      "tekst": "Hulp zoeken is goed, maar betaal er niet voor. Bij je gemeente en Geldfit kost het niets."
     },
     "bron": [
      {
       "sleutel": "roHoeKom",
       "naam": "Rijksoverheid, Hoe kom ik van beginnende geldzorgen of schulden af?",
       "url": "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/schulden/vraag-en-antwoord/schulden/hoe-kom-ik-van-mijn-schulden-af"
      },
      {
       "sleutel": "roGdw",
       "naam": "Rijksoverheid, Gerechtsdeurwaarder",
       "url": "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/hulp-bij-juridisch-probleem/gerechtsdeurwaarder"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet gratis hulp in je telefoon",
    "stap": "Sla dit nummer op: Geldfit, 0800-8115. Het is gratis en het kan anoniem. Ook handig als een vriend erom vraagt.",
    "link": {
     "url": "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/schulden/vraag-en-antwoord/schulden/hoe-kom-ik-van-mijn-schulden-af",
     "tekst": "Hoe kom ik van mijn schulden af? (Rijksoverheid)"
    },
    "zonder": "Schrijf het nummer op papier en bewaar het in je portemonnee.",
    "bron": [
     {
      "sleutel": "roHoeKom",
      "naam": "Rijksoverheid, Hoe kom ik van beginnende geldzorgen of schulden af?",
      "url": "https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/schulden/vraag-en-antwoord/schulden/hoe-kom-ik-van-mijn-schulden-af"
     },
     {
      "sleutel": "roGeldstress",
      "naam": "Rijksoverheid, Campagne helpt jongeren met geldzorgen (14 oktober 2026)",
      "url": "https://www.rijksoverheid.nl/actueel/nieuws/2026/10/14/campagne-helpt-jongeren-met-geldzorgen"
     }
    ]
   }
  },
  "zorgpremie-achterstand": {
   "titel": "Zorgpremie niet betaald",
   "niveau": "havo, vwo en mbo",
   "geldigTot": "2027-08-31",
   "onthoud": "Achterstand? Bel vroeg en spreek een regeling af. Je basisverzekering loopt door.",
   "vragen": [
    {
     "soort": "ophalen",
     "vraag": "Daan betaalde 2 maanden geen zorgpremie. Volgende week moet hij naar het ziekenhuis. Kan dat gewoon?",
     "opties": [
      "Nee, zijn verzekering is gestopt",
      "Nee, eerst moet hij alles betalen",
      "Ja, zijn basisverzekering loopt door",
      "Ja, maar hij betaalt de hele rekening zelf"
     ],
     "goed": 3,
     "waarom": "Ook met een achterstand blijf je verzekerd voor de basisverzekering, zoals huisarts en ziekenhuis. Een aanvullende verzekering kan wel stoppen.",
     "zeker": {
      "bij": 1,
      "tekst": "Niet betalen en toch zorg krijgen: dat klinkt gek. Maar de basisverzekering loopt door. Ga dus altijd als je zorg nodig hebt."
     },
     "bron": [
      {
       "sleutel": "roWanbetaler",
       "naam": "Rijksoverheid, Wat gebeurt er als ik de premie van mijn zorgverzekering niet betaal?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/wat-gebeurt-er-als-ik-de-premie-van-mijn-zorgverzekering-niet-betaal"
      },
      {
       "sleutel": "zwWanbetalers",
       "naam": "Zorgwijzer, Regeling wanbetalers (tweede bron, geen overheid)",
       "url": "https://www.zorgwijzer.nl/faq/regeling-wanbetalers"
      }
     ]
    },
    {
     "soort": "ophalen",
     "vraag": "Iris betaalt haar premie nu via het CAK. Bij haar verzekeraar had ze nog € 800 schuld. Wat gebeurt er met die schuld?",
     "opties": [
      "Die moet ze zelf ook nog betalen",
      "Die neemt het CAK over",
      "Die vervalt, omdat ze nu bij het CAK zit",
      "Die betaalt haar werkgever voor haar"
     ],
     "goed": 1,
     "waarom": "Aan het CAK betaal je alleen je premie. Je oude schuld bij de verzekeraar blijft bestaan.",
     "zeker": {
      "bij": 2,
      "tekst": "Er komt een nieuwe organisatie bij, dus dat lijkt logisch. Maar het CAK neemt je schuld niet over."
     },
     "bron": [
      {
       "sleutel": "roWanbetaler",
       "naam": "Rijksoverheid, Wat gebeurt er als ik de premie van mijn zorgverzekering niet betaal?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/wat-gebeurt-er-als-ik-de-premie-van-mijn-zorgverzekering-niet-betaal"
      },
      {
       "sleutel": "cakAfmelden",
       "naam": "CAK, Hoe kan ik worden afgemeld?",
       "url": "https://www.hetcak.nl/betalingsachterstand-zorgpremie/afmelden/hoe-afgemeld-worden/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Stijn heeft 3 maanden achterstand. Een vriend zegt: \"Stap over naar een andere verzekeraar, dan begin je opnieuw.\" Wat klopt?",
     "opties": [
      "Dat werkt, de schuld gaat niet mee",
      "Dat werkt, als hij daar op tijd betaalt",
      "Dat kan pas als hij 21 jaar is",
      "Dat kan niet met een achterstand"
     ],
     "goed": 4,
     "waarom": "Met een premieachterstand kun je je verzekering niet opzeggen. Overstappen kan dus niet. Een regeling afspreken wel.",
     "zeker": {
      "bij": 1,
      "tekst": "Weglopen lijkt een schone start. Maar de schuld blijft, en je zit nog vast aan je verzekeraar."
     },
     "bron": [
      {
       "sleutel": "roWanbetaler",
       "naam": "Rijksoverheid, Wat gebeurt er als ik de premie van mijn zorgverzekering niet betaal?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/wat-gebeurt-er-als-ik-de-premie-van-mijn-zorgverzekering-niet-betaal"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Milan spreekt af dat hij € 40 per maand van zijn achterstand afbetaalt. Zijn gewone premie is € 160. Hoeveel betaalt hij elke maand?",
     "opties": [
      "€ 40",
      "€ 120",
      "€ 160",
      "€ 200"
     ],
     "goed": 4,
     "waarom": "De gewone premie loopt door. € 160 plus € 40 is € 200. Zo wordt de schuld kleiner en komt er niets bij.",
     "zeker": {
      "bij": 3,
      "tekst": "Dan zou de achterstand nooit kleiner worden. De regeling komt bovenop je gewone premie."
     },
     "bron": [
      {
       "sleutel": "zvw",
       "naam": "Zorgverzekeringswet, art. 16 (geen premie onder 18) en art. 18a tot en met 18d (betalingsachterstand)",
       "url": "https://wetten.overheid.nl/BWBR0018450/2026-01-01/"
      },
      {
       "sleutel": "roWanbetaler",
       "naam": "Rijksoverheid, Wat gebeurt er als ik de premie van mijn zorgverzekering niet betaal?",
       "url": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/wat-gebeurt-er-als-ik-de-premie-van-mijn-zorgverzekering-niet-betaal"
      },
      {
       "sleutel": "cakRegeling",
       "naam": "CAK, Regeling betalingsachterstand zorgpremie (met nieuws van 17 september 2026 en bedrag 2026)",
       "url": "https://www.hetcak.nl/betalingsachterstand-zorgpremie/"
      }
     ]
    },
    {
     "soort": "nieuw",
     "vraag": "Kim heeft een achterstand en durft haar verzekeraar niet te bellen. Waar kan ze gratis en anoniem beginnen?",
     "opties": [
      "Bij een app voor snel geld",
      "Bij Geldfit, 0800-8115",
      "Bij een deurwaarder",
      "Bij haar huisarts"
     ],
     "goed": 2,
     "waarom": "Bij Geldfit kun je gratis bellen of chatten, ook zonder je naam. Je gemeente helpt ook gratis.",
     "zeker": {
      "bij": 1,
      "tekst": "Snel geld lost vandaag iets op. Maar dan heb je er een nieuwe schuld bij."
     },
     "bron": [
      {
       "sleutel": "roGeldfit",
       "naam": "Rijksoverheid, Campagne helpt jongeren met geldzorgen (14 oktober 2026)",
       "url": "https://www.rijksoverheid.nl/actueel/nieuws/2026/10/14/campagne-helpt-jongeren-met-geldzorgen"
      },
      {
       "sleutel": "roHoeKom",
       "naam": "Rijksoverheid, Hoe kom ik van beginnende geldzorgen of schulden af?",
       "url": "https://www.rijksoverheid.nl/onderwerpen/schulden/vraag-en-antwoord/hoe-kom-ik-van-mijn-schulden-af"
      }
     ]
    }
   ],
   "doen": {
    "titel": "Zet je premiemaand klaar",
    "stap": "In welke maand word je 18? Zet een herinnering op de 1e van de maand erna: \"Zorgpremie: automatisch laten betalen\". Ben je al 18? Zet hem voor vanavond: \"Is mijn premie betaald?\"",
    "link": {
     "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij",
     "tekst": "18 jaar: regelzaken op een rij (Rijksoverheid)"
    },
    "zonder": "Schrijf de datum op papier en hang hem thuis op.",
    "bron": [
     {
      "sleutel": "ro18",
      "naam": "Rijksoverheid, Direct regelen voor je 18e",
      "url": "https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/18-jaar-regelzaken-op-een-rij"
     }
    ]
   }
  }
 }
};
