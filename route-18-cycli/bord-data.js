// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.
window.E18_BORD = {
 "_note": "Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.",
 "version": "cycli-1.2",
 "title": "Route 18",
 "url": "ollie0409.github.io/escape18/route-18-cycli/",
 "gokSec": 3,
 "revealSec": 13,
 "plan": [
  [
   "intro",
   0,
   "Kai is net 18"
  ],
  [
   "login",
   120,
   "Inloggen"
  ],
  [
   "startcheck",
   240,
   "Startcheck"
  ],
  [
   "brief1",
   360,
   "Briefing 1"
  ],
  [
   "mis1",
   452,
   "Missie 1"
  ],
  [
   "reveal2",
   662,
   "Slot 1 open"
  ],
  [
   "brief2",
   675,
   "Briefing 2"
  ],
  [
   "mis2",
   779,
   "Missie 2"
  ],
  [
   "reveal3",
   1009,
   "Slot 2 open, nepmail"
  ],
  [
   "brief3",
   1042,
   "Briefing 3"
  ],
  [
   "mis3",
   1130,
   "Missie 3"
  ],
  [
   "reveal4",
   1300,
   "Slot 3 open"
  ],
  [
   "brief4",
   1313,
   "Briefing 4"
  ],
  [
   "mis4",
   1393,
   "Missie 4"
  ],
  [
   "kast",
   1558,
   "Slot 4 open, de archiefkast"
  ],
  [
   "eindcheck",
   1677,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1797,
   "Eindbaas"
  ],
  [
   "klasronde",
   2010,
   "Klasronde"
  ],
  [
   "eindscherm",
   2115,
   "Eindscherm"
  ],
  [
   "nabespreken",
   2160,
   "Nabespreken"
  ],
  [
   "strook",
   2310,
   "Van Kai naar jou"
  ],
  [
   "laatzien",
   2610,
   "Laat zien"
  ],
  [
   "einde",
   2700,
   "Einde"
  ]
 ],
 "brief": [
  {
   "n": 1,
   "room": "z1-kiezen",
   "title": "De routekaart",
   "icon": "wegwijzer",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak1-stem.mp4",
   "file": "briefing-zaak1-stem.mp4",
   "dur": 71.9,
   "pauseAt": 33.87,
   "sec": 210,
   "guess": {
    "q": "Noor heeft straks havo. Kan ze ooit naar de universiteit?",
    "a": [
     "nee, nooit",
     "ja, via een omweg"
    ],
    "right": 1
   },
   "watch": "Gok mee met je vingers. Let op: welk diploma opent welke deur?",
   "sum": {
    "head": "ROUTEKAART · DIT NEEM JE MEE",
    "gap": 3,
    "rows": [
     [
      "HAVO",
      [
       "mbo",
       "hbo"
      ],
      ""
     ],
     [
      "VWO",
      [
       "mbo",
       "hbo",
       "universiteit"
      ],
      ""
     ],
     [
      "MBO 4",
      [
       "hbo"
      ],
      ""
     ],
     [
      "OMWEG",
      [
       "hbo-propedeuse"
      ],
      "dan soms universiteit, vaak met extra vakken"
     ],
     [
      "21+",
      [
       "soms toelatingsonderzoek"
      ],
      "zonder het juiste diploma"
     ]
    ]
   },
   "turbo": "Turbo: vind de 2 fabels",
   "steps": [
    "Veeg 6 kaarten",
    "De route"
   ],
   "script": [
    {
     "id": "Z2",
     "say": "Drie soorten opleidingen: mbo, hbo en universiteit. Hbo en universiteit geven een bachelor. Het is geen ladder: geen soort is beter.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Welke deur gaat open met jouw diploma? Met havo: mbo en hbo. Met vwo: alle drie. Met een mbo 4-diploma: het hbo.",
     "mark": ""
    },
    {
     "id": "Z4",
     "say": "Gok eerst. Noor doet havo. Kan ze ooit naar de universiteit? Eén vinger: nee, nooit. Twee vingers: ja, via een omweg.",
     "mark": "gok"
    },
    {
     "id": "Z5",
     "say": "Het is twee. Koos je 1? Meteen kan het niet. Maar er is een omweg.",
     "mark": "antwoord"
    },
    {
     "id": "Z5b",
     "say": "Noor haalt haar havodiploma. Ze begint aan een hbo-bachelor. Ze haalt haar propedeuse: het hele eerste jaar. Dan kan de universiteit soms, vaak met extra vakken. Vraag het dus vooraf na.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Ben je 21 of ouder, zonder het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: soms is er een omweg.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jullie missie. Vraag steeds: welk diploma? Welke soort? Welke regel?",
     "mark": "missie"
    }
   ]
  },
  {
   "n": 2,
   "room": "z2-beginnen",
   "title": "Het archief",
   "icon": "pet",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak2-stem.mp4",
   "file": "briefing-zaak2-stem.mp4",
   "dur": 83.62,
   "pauseAt": 25.27,
   "sec": 230,
   "guess": {
    "q": "Fenna twijfelt in december. Maakt het voor haar geld uit wanneer ze stopt?",
    "a": [
     "nee, maakt niet uit",
     "ja, dat maakt uit"
    ],
    "right": 1
   },
   "watch": "Gok mee met je vingers. Let op: welke drie punten moeten kloppen?",
   "sum": {
    "head": "1-FEBRUARIREGEL · DIT NEEM JE MEE",
    "gap": 3,
    "rows": [
     [
      "PUNT 1",
      [
       "nog nooit prestatiebeurs"
      ],
      "voor hbo of universiteit"
     ],
     [
      "PUNT 2",
      [
       "stopt vóór 1 februari"
      ],
      ""
     ],
     [
      "PUNT 3",
      [
       "niet opnieuw dit studiejaar"
      ],
      "alle drie? dan wordt je prestatiebeurs een gift"
     ],
     [
      "LENING",
      [
       "altijd terugbetalen"
      ],
      ""
     ],
     [
      "STOPPEN?",
      [
       "Mijn DUO",
       "ophaalautomaat"
      ],
      "zet zelf je studiefinanciering en je reisproduct stop"
     ]
    ]
   },
   "turbo": "Turbo: de beurs en de lening van Mirthe",
   "steps": [
    "Veeg 5 kaartjes",
    "Antwoord Fenna",
    "Nepmail"
   ],
   "script": [
    {
     "id": "Z2",
     "say": "Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct. Diploma binnen tien jaar? Dan wordt het een gift.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Gok eerst. Het is december. Fenna twijfelt. Maakt het voor haar geld uit wanneer ze stopt? Eén vinger: nee. Twee vingers: ja.",
     "mark": "gok"
    },
    {
     "id": "Z4",
     "say": "Het is twee. Koos je 1? Voor een lening klopt dat. Voor je beurs niet.",
     "mark": "antwoord"
    },
    {
     "id": "Z5",
     "say": "Stop je in jaar 1 en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar een gift. Eén: nog nooit eerder prestatiebeurs voor hbo of universiteit. Twee: je studiefinanciering stopt vóór 1 februari. Drie: niet opnieuw prestatiebeurs in hetzelfde studiejaar.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Lotte komt van de havo en zit in jaar 1. Haar studiefinanciering stopt per 1 maart. Dat is te laat. En Fenna? Stopt ze nu, dan kan de regel gelden. In de zomer niet meer.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Een lening betaal je altijd terug. Stop je? Zet zelf je studiefinanciering en je reisproduct stop.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: twijfel je? Praat er vroeg over, vóór 1 februari.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: check de kaartjes met de drie punten.",
     "mark": "missie"
    }
   ]
  },
  {
   "n": 3,
   "room": "z3-aanmelden",
   "title": "De deadlines",
   "icon": "pen",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak3-stem.mp4",
   "file": "briefing-zaak3-stem.mp4",
   "dur": 68.54,
   "pauseAt": 16.79,
   "sec": 170,
   "guess": {
    "q": "Yara wil naar het mbo. Ze meldt zich op 1 mei aan. Is ze dan te laat?",
    "a": [
     "ja, te laat",
     "nee, op tijd"
    ],
    "right": 0
   },
   "watch": "Gok mee met je vingers. Let op: welke datum hoort bij welke soort?",
   "sum": {
    "head": "DEADLINES · DIT NEEM JE MEE",
    "gap": 3,
    "rows": [
     [
      "15 JAN",
      [
       "numerus fixus"
      ],
      "via Studielink"
     ],
     [
      "1 APRIL",
      [
       "mbo"
      ],
      "bij de mbo-school zelf"
     ],
     [
      "1 MEI",
      [
       "andere bachelor"
      ],
      "via Studielink; met selectie soms eerder"
     ],
     [
      "TE LAAT?",
      [
       "meestal geen recht op toelating"
      ],
      "bel snel: soms kan het nog"
     ],
     [
      "2027",
      [
       "1 mei is een zaterdag"
      ],
      "meld je liever uiterlijk vrijdag 30 april aan"
     ]
    ]
   },
   "turbo": "Turbo: Sami is te laat",
   "steps": [
    "Kalender",
    "Lina's lijst"
   ],
   "script": [
    {
     "id": "Z2",
     "say": "Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan. Te laat? Eén vinger: ja, te laat. Twee vingers: nee, op tijd.",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één. Koos je 2? 1 mei is voor hbo en universiteit. Mbo is eerder.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Er zijn drie data. 15 januari: numerus fixus, dus een vast aantal plekken. Via Studielink. 1 april: mbo. Bij de mbo-school zelf. 1 mei: andere bachelors, via Studielink. Met selectie soms eerder. Yara? Uiterlijk 1 april.",
     "mark": ""
    },
    {
     "id": "Z5",
     "say": "Voorbeeld: Noor wil Informatica op de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk 1 mei.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Te laat? Dan heb je meestal geen recht meer op toelating. Bel snel: soms kan het nog.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: eerst de soort, dan de datum.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: zet elke aanmelding op de goede datum.",
     "mark": "missie"
    }
   ]
  },
  {
   "n": 4,
   "room": "z4-kijken",
   "title": "De spijtbalie",
   "icon": "oog",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak4-stem.mp4",
   "file": "briefing-zaak4-stem.mp4",
   "dur": 59.46,
   "pauseAt": 15.87,
   "sec": 165,
   "guess": {
    "q": "Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?",
    "a": [
     "een meeloopdag",
     "een open dag"
    ],
    "right": 0
   },
   "watch": "Gok mee met je vingers. Let op: welke dag laat wat zien?",
   "sum": {
    "head": "KIJKEN · DIT NEEM JE MEE",
    "gap": 3,
    "rows": [
     [
      "OPEN DAG",
      [
       "breed rondkijken"
      ],
      "allerlei opleidingen; praten met studenten en docenten"
     ],
     [
      "MEELOOP",
      [
       "een gewone lesdag"
      ],
      "met een student, in de echte lessen"
     ],
     [
      "PROEF",
      [
       "minicollege en opdracht"
      ],
      "proefstuderen: met andere scholieren, geen gewone les"
     ],
     [
      "DOEN",
      [
       "kies één dag",
       "meld je vooraf aan"
      ],
      "voor meelopen en proefstuderen"
     ]
    ]
   },
   "turbo": "Turbo: haalt Lina haar kijkdag?",
   "steps": [
    "Draai de tijd terug",
    "Klopt het?"
   ],
   "script": [
    {
     "id": "Z2",
     "say": "Gok eerst. Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze? Eén vinger: een meeloopdag. Twee vingers: een open dag.",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één. Koos je 2? Op een open dag kijk je rond. Je volgt geen gewone les.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Drie manieren. Open dag: de hele school is open. Je kijkt breed rond. Meeloopdag: je loopt meestal een gewone lesdag mee met een student. Proefstuderen: een minicollege en een opdracht, met andere scholieren. Geen gewone les.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Meelopen of proefstuderen? Meestal meld je je vooraf aan. Een open dag? Kijk of dat moet.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: eerst één dag kijken, dan pas een jaar kiezen.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jullie missie: vier studenten hebben spijt. Welke dag had dat voorkomen?",
     "mark": "missie"
    }
   ]
  }
 ],
 "goals": [
  "Zeggen waar jouw diploma je heen brengt.",
  "Jouw aanmelddatum vinden, en uitleggen wat stoppen in jaar 1 met je geld doet.",
  "Kiezen hoe je een opleiding leert kennen, en je eerste stap in je agenda zetten."
 ],
 "story": [
  "Dinsdag 12 januari 2027. Mevrouw Bakker is decaan: ze helpt leerlingen kiezen. Deze week is ze op cursus.",
  "Haar inbox loopt vol en op haar bureau groeit de Papierberg. Vijf leerlingen wachten op hulp. Vrijdag sluit de eerste aanmelding.",
  "Jullie nemen haar kantoor over. Elke zaak opent één slot van haar archiefkast. Vier sloten open? Dan de code van de kast."
 ],
 "planner": {
  "title": "Jaarplanner van het decanaat",
  "from": "voor eindexamenleerlingen",
  "rows": [
   [
    "wegwijzer",
    "Herfst: routes verkennen"
   ],
   [
    "oog",
    "November tot maart: open dagen en meeloopdagen"
   ],
   [
    "pen",
    "Uiterlijk 15 januari, 1 april of 1 mei: aanmelden"
   ],
   [
    "pet",
    "September: je opleiding begint"
   ]
  ]
 },
 "kastNote": "'Mijn code: de cijfers in de volgorde van mijn jaarplanner.'",
 "kastIntro": "De archiefkast heeft een slot met vier cijfers.",
 "boss": {
  "title": "Het spreekuur",
  "story": "Mevrouw Bakker is terug. Voor haar deur staat een rij leerlingen met snelle vragen. Help er zo veel mogelijk."
 },
 "debrief": [
  [
   "Stop je in jaar 1 vóór 1 februari? Je lening betaal je dan nog steeds terug.",
   "Klopt. Alleen de beurs van dat jaar kan een gift worden. Een lening betaal je altijd terug.",
   true
  ],
  [
   "Twee regels. Mila (havo) wil naar het mbo. Eerst wil ze een gewone lesdag zien. De meeloopdag van 13 april past dus goed.",
   "Klopt niet. Een meeloopdag past wel bij haar vraag. Maar voor het mbo meld je je uiterlijk 1 april aan.",
   false
  ]
 ],
 "debriefReserve": [
  [
   "Voor elke opleiding meld je je aan via Studielink, uiterlijk 1 mei.",
   "Klopt niet. Mbo: uiterlijk 1 april, bij de mbo-school zelf. Numerus fixus: 15 januari.",
   false
  ],
  [
   "Met havo kun je later soms toch naar de universiteit.",
   "Klopt. Via het hbo en de propedeuse kan het soms, vaak met extra vakken.",
   true
  ]
 ],
 "after": {
  "kastSec": 119,
  "kastHalfSec": 119,
  "bossEndSec": 448,
  "kastGraceSec": 30,
  "caseSec": 310,
  "lateSec": 600,
  "stepSec": 45
 },
 "codeSlot": 15,
 "laat": {
  "telVanaf": 120,
  "kort4Vanaf": 300,
  "kort4Sec": 75,
  "bergVanaf": 120,
  "stap2": 210,
  "stap1": 150,
  "stelSec": 52,
  "wisselVanaf": 190,
  "laatVol": 360,
  "laatSec": 90,
  "laatKort": 60
 },
 "berg": {
  "perPair": 10,
  "slot": 2,
  "last": 3,
  "pairs": 12,
  "tijd": 2,
  "hand": 1,
  "name": "De Papierberg"
 },
 "pauze": "Pauze. De klok op de laptops loopt door. Ga verder met P.",
 "mail": {
  "head": {
   "kind": "mail",
   "title": "Doorgestuurd door Fenna"
  },
  "stamp": "Oefening: dit is een nepmail. DUO heeft hem niet gestuurd.",
  "lines": [
   [
    "from",
    "",
    "Van: DUO Studiefinanciering \u003cduo-studiefinanciering@gmail.com>"
   ],
   [
    "subj",
    "",
    "Onderwerp: Je stopt met je studie. Lees dit hele bericht goed door."
   ],
   [
    "haast",
    "",
    "Regel het vandaag nog. Anders krijg je een boete."
   ],
   [
    "link",
    "",
    "[ Knop: Log hier in met je DigiD ]"
   ],
   [
    "groet",
    "",
    "Groet, DUO"
   ]
  ],
  "correct": [
   "from",
   "haast",
   "link"
  ],
  "why": {
   "from": "DUO mailt niet vanaf Gmail of Hotmail.",
   "haast": "Haast en dreigen.",
   "link": "DUO zet geen inloglink in een mail.",
   "subj": "Dit kan in een echte mail ook staan.",
   "groet": "Een groet kan iedereen typen."
  },
  "after": "Niet klikken. Log zelf in via de homepage van DUO. Twijfel je? Meld de mail bij de Fraudehelpdesk."
 },
 "sprintSec": 30,
 "slip": "Mijn volgende stap",
 "kai": {
  "saldo": 500,
  "voet": "Kai, de berichten en het saldo zijn verzonnen. De regels zijn echt.",
  "stem": {
   "file": "",
   "at": []
  },
  "scenes": [
   {
    "k": "kai",
    "sec": 8,
    "groot": "Kai is net 18.",
    "zin": "Op de rekening staat 500 euro. Vandaag kiezen jullie voor Kai."
   },
   {
    "k": "msg",
    "n": 1,
    "lees": 5,
    "stem": 5,
    "uit": 6,
    "van": "Onbekend nummer",
    "app": "sms",
    "kort": "Pakket",
    "tekst": "Je pakket wacht. Betaal € 1,95 via deze link.",
    "vraag": "Betalen?",
    "goed": 2,
    "weg": 240,
    "kop": "Nep.",
    "zin": "Wie hier betaalt, kan een oplichter toegang geven tot de rekening.",
    "kern": "nep"
   },
   {
    "k": "msg",
    "n": 2,
    "lees": 5,
    "stem": 5,
    "uit": 6,
    "van": "Vriend van een vriend",
    "app": "chat",
    "kort": "Jouw rekening",
    "tekst": "Mag er € 1.000 via jouw rekening? Jij houdt € 100.",
    "vraag": "Doen?",
    "goed": 2,
    "weg": 1000,
    "kop": "Dan ben je geldezel.",
    "zin": "Dat is strafbaar. En ze kunnen het gestolen geld van jou terugeisen.",
    "kern": "strafbaar"
   },
   {
    "k": "msg",
    "n": 3,
    "lees": 5,
    "stem": 5,
    "uit": 6,
    "van": "Thuis",
    "app": "chat",
    "kort": "Je DigiD",
    "tekst": "Geef me je DigiD. Dan regel ik alles even voor je.",
    "vraag": "Geven?",
    "goed": 2,
    "weg": 0,
    "kop": "Zelfs thuis niet.",
    "zin": "Je DigiD geef je aan niemand. Iemand machtigen kan wel.",
    "kern": "geef je niet"
   },
   {
    "k": "msg",
    "n": 4,
    "lees": 5,
    "stem": 5,
    "uit": 6,
    "van": "Sportschool (Kai sport daar)",
    "app": "brief",
    "kort": "Rekening",
    "tekst": "U vergat € 25. Betaal binnen 14 dagen.",
    "vraag": "Betalen?",
    "goed": 1,
    "weg": 65,
    "betaal": 25,
    "kop": "Ja. Deze is echt.",
    "zin": "Je hebt 14 dagen. Daarna mag er 40 euro bij. Dan is 25 opeens 65.",
    "kern": "betaal je"
   },
   {
    "k": "saldo",
    "sec": 8,
    "groot": "Dit waren er vier.",
    "zin": "En op het bureau van de decaan ligt een hele berg."
   },
   {
    "k": "berg",
    "sec": 13,
    "groot": "Vandaag krijgen jullie hem klein.",
    "zin": "Jullie zijn vandaag de decaan. Vier zaken, vier sloten, één kast."
   },
   {
    "k": "doel",
    "sec": 13,
    "groot": "Let op drie dingen.",
    "zin": "Straks krijgt Kai nieuwe berichten. Dan telt jullie keuze echt.",
    "doelen": [
     "Waar brengt|mijn diploma me?",
     "Wat is|mijn datum?",
     "Wat is mijn|eerste stap?"
    ]
   },
   {
    "k": "open",
    "sec": 8,
    "groot": "Schermen open!",
    "zin": "Eerst een paar korte vragen. Wat weten jullie al?"
   }
  ]
 },
 "prijs": {
  "bodSec": 12,
  "uitSec": 5,
  "voet": "De leerlingen zijn verzonnen. De bedragen zijn echt (2026 tot 2028).",
  "roep": "Roep jullie bod!",
  "grens": "tussen € 0 en € 5.000",
  "rail": "Op het spel",
  "gered": "Gered voor wie het slot zelf opende",
  "zaken": [
   {
    "titel": "De routekaart",
    "vraag": "Lina kiest een route die met haar diploma niet kan. Hoeveel tijd kan dat kosten?",
    "keuzes": [
     "een week",
     "een maand",
     "een jaar"
    ],
    "goed": 2,
    "kaartje": "1 jaar",
    "uit": "Dat kan een jaar zijn. In september kan ze dan niet beginnen."
   },
   {
    "titel": "Het archief",
    "vraag": "Fenna (van de havo, op kamers) stopt pas op 1 juli 2027. Hoeveel basisbeurs moet ze misschien terugbetalen?",
    "bod": [
     0,
     5000
    ],
    "kaartje": "€ 3.309",
    "uit": "Tien maanden basisbeurs. Pas met een diploma binnen tien jaar is het toch een gift."
   },
   {
    "titel": "De deadlines",
    "vraag": "Ravi wil Fysiotherapie, met een vast aantal plekken. Hij mist de laatste dag. Vanaf wanneer kan hij weer aanmelden?",
    "keuzes": [
     "1 oktober",
     "1 mei",
     "volgende week"
    ],
    "goed": 0,
    "kaartje": "1 jaar",
    "uit": "Vanaf 1 oktober, voor het jaar daarna. Eén dag te laat kost hem een jaar."
   },
   {
    "titel": "De spijtbalie",
    "vraag": "Vier studenten kozen zonder te kijken. Wat kost één verkeerd jaar aan collegegeld?",
    "bod": [
     0,
     5000
    ],
    "kaartje": "€ 2.771 + 1 jaar",
    "uit": "Per student (2027-2028). En een jaar van hun leven."
   }
  ]
 },
 "klasronde": {
  "leesSec": 10,
  "uitSec": 5,
  "reactieMs": 250,
  "saldo": 500,
  "foutKost": 100,
  "autoSec": 30,
  "handSec": 20,
  "start": {
   "kop": "Kai heeft post. Vijf berichten.",
   "zin": "Vinger boven de knop. Op NU tikt iedereen tegelijk.",
   "knop": "NU",
   "laat": "Te laat? Tik het nummer aan zodra het op het bord komt."
  },
  "klap": "Goed? Eén klap op tafel!",
  "vragen": [
   {
    "van": "DUO, per mail",
    "app": "brief",
    "tekst": "Je beurs stopt vandaag. Log snel in via deze link.",
    "a": 2,
    "zin": "DUO zet nooit een link om in te loggen in een mail."
   },
   {
    "van": "Klasgenoot",
    "app": "chat",
    "tekst": "Stop je met je studie? Zet je ov dan ook zelf stop, bij een ophaalautomaat.",
    "a": 1,
    "zin": "Reis je toch door? Dan betaal je bijna 100 euro per halve maand (2026)."
   },
   {
    "van": "Mentor, 20 maart",
    "app": "chat",
    "tekst": "Wil je naar het mbo? Meld je nu aan bij de school zelf.",
    "a": 1,
    "zin": "Mbo: uiterlijk 1 april, bij de mbo-school zelf."
   },
   {
    "van": "Huisgenoot, 25 januari",
    "app": "chat",
    "tekst": "Van de havo, stoppen in jaar 1? Slaap er nog een maandje over.",
    "a": 2,
    "zin": "Van de havo: stop vóór 1 februari, dan kan de beurs een gift worden."
   },
   {
    "van": "Onbekend nummer",
    "app": "sms",
    "tekst": "Mag er € 200 via jouw rekening? Jij houdt € 20.",
    "a": 2,
    "zin": "Zelfde truc als aan het begin. Strafbaar, en ze kunnen het geld terugeisen."
   }
  ],
  "slot": {
   "kop": "Hand op: wie had er vier of vijf goed?",
   "zin": "Elke hand is een klap. Daarna slaan we samen, op drie."
  },
  "laptopSlot": "Kai houdt € {saldo} over. {goed} van de 5 goed."
 },
 "bordbaas": {
  "kop": "Eindbaas: elk goed antwoord helpt een leerling",
  "tekst": [
   [
    400,
    "Lees eerst. Tik dan pas."
   ],
   [
    185,
    "Rechts leest voor. Links tikt."
   ],
   [
    150,
    "Twijfel? Vraag elkaar: waarom?"
   ],
   [
    120,
    "Nog twee minuten. De kast loopt vol."
   ],
   [
    90,
    "Fout? Kijk waarom. En door."
   ],
   [
    60,
    "Nog één minuut. Houd vol!"
   ],
   [
    30,
    "Eindsprint! Goede antwoorden tellen dubbel."
   ],
   [
    0,
    "Tijd! Kijk op je laptop: hoeveel leerlingen hielpen jullie?"
   ]
  ],
  "slot": 10,
  "voor": 4
 },
 "vankai": {
  "startSec": 15,
  "wisselSec": 8,
  "telefoon": "?stap=1",
  "start": {
   "kop": "Kai is klaar. Nu jij.",
   "zin": "Zet één echte stap. Voor jezelf, niet voor Kai."
  },
  "kop": "Zet jouw echte stap",
  "wie": [
   [
    "Laptop",
    "kaart staat open"
   ],
   [
    "Eigen telefoon",
    "scan de code"
   ],
   [
    "Of papier",
    "je strookje"
   ]
  ],
  "stappen": [
   "Kies je route",
   "Zoek je datum",
   "Zet je stap"
  ],
  "wissel": {
   "kop": "Wissel!",
   "zin": "Zat je op papier? Nu jij op de laptop."
  },
  "tekst": [
   [
    999,
    "Tegelijk: één op de laptop, één op de telefoon of op papier."
   ],
   [
    235,
    "Weet je het nog niet? Zoek een open dag. Dat is ook een echte stap."
   ],
   [
    190,
    "Al gedaan? Help je maatje. Of bedenk wie je thuis iets vraagt."
   ],
   [
    140,
    "Had je een telefoon? Ga gewoon door."
   ],
   [
    90,
    "Kies een dag voor je stap. Schrijf hem ook op je strookje."
   ],
   [
    30,
    "Nog een halve minuut. Op welke dag zet jij je stap?"
   ]
  ]
 },
 "laatzien": {
  "handVanaf": 20,
  "uitVanaf": 45,
  "slotVanaf": 60,
  "kop": "Laat zien",
  "zin": "Vraag je maatje: op welke dag zet jij je stap?",
  "hand": "Hand op: heb jij een dag voor je stap?",
  "handzin": "Je laatste aanmelddag telt niet. Een dag op papier of telefoon telt wel.",
  "uit": "{h} van {t} hebben een dag voor hun stap.",
  "alle": "Allemaal een dag voor je stap!",
  "leeg": "Een dag voor je stap? Dan staat hij klaar.",
  "map": "De laatste map is van jou. Schrijf je naam op je papier.",
  "slot": "Jouw stap. Jouw dag.",
  "slotzin": "Laat je kaart thuis zien."
 },
 "rooms": [
  "De routekaart",
  "Het archief",
  "De deadlines",
  "De spijtbalie"
 ]
};
