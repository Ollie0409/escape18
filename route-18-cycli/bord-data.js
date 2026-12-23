// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.
window.E18_BORD = {
 "_note": "Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.",
 "version": "cycli-1.2",
 "title": "Route 18",
 "url": "ollie0409.github.io/escape18/route-18-cycli/",
 "gokSec": 6,
 "revealSec": 15,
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
   451,
   "Missie 1"
  ],
  [
   "reveal2",
   661,
   "Slot 1 open"
  ],
  [
   "brief2",
   676,
   "Briefing 2"
  ],
  [
   "mis2",
   777,
   "Missie 2"
  ],
  [
   "reveal3",
   977,
   "Slot 2 open, nepmail"
  ],
  [
   "brief3",
   1017,
   "Briefing 3"
  ],
  [
   "mis3",
   1100,
   "Missie 3"
  ],
  [
   "reveal4",
   1270,
   "Slot 3 open"
  ],
  [
   "brief4",
   1285,
   "Briefing 4"
  ],
  [
   "mis4",
   1363,
   "Missie 4"
  ],
  [
   "kast",
   1543,
   "Slot 4 open, de archiefkast"
  ],
  [
   "eindcheck",
   1662,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1782,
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
   "dur": 84.56,
   "pauseAt": 42.91,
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
    "Bouw de route"
   ],
   "script": [
    {
     "id": "Z1",
     "say": "Zaak 1: de routekaart. De inbox zit vol vragen. Wie mag waarheen?",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Er zijn drie soorten opleidingen. Het mbo, het hbo en de universiteit. Hbo en universiteit geven een bachelor. Het is geen ladder: geen soort is beter.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Welke deur gaat open met jouw diploma? Met havo: mbo en hbo. Met vwo: alle drie. Met een mbo 4-diploma mag je ook naar het hbo.",
     "mark": ""
    },
    {
     "id": "Z4",
     "say": "Gok eerst. Noor doet havo. Kan ze ooit naar de universiteit? Eén vinger: nee, nooit. Twee vingers: ja, via een omweg.",
     "mark": "gok"
    },
    {
     "id": "Z5",
     "say": "Het is twee.",
     "mark": "antwoord"
    },
    {
     "id": "Z5b",
     "say": "Meteen kan niet. Maar er is een omweg. Noor haalt haar havodiploma. Ze begint aan een hbo-bachelor. Ze haalt haar propedeuse: het hele eerste jaar. Dan kan de universiteit soms, vaak met extra vakken. Vraag het dus vooraf na.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Ben je 21 of ouder, zonder het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: elk diploma opent meer dan één route. Soms via een omweg.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jullie missie. Vraag steeds: welk diploma? Welke soort opleiding? Welke regel? Open zaak 1.",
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
   "dur": 95.08,
   "pauseAt": 36.15,
   "sec": 200,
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
     "id": "Z1",
     "say": "Zaak 2: het archief. Oud-leerlingen twijfelen in jaar 1. Wat kost stoppen?",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct. Diploma binnen tien jaar? Dan wordt het een gift. Een gift betaal je niet terug.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Gok eerst. Het is december. Fenna, jaar 1, wil pas in de zomer beslissen of ze stopt. Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja.",
     "mark": "gok"
    },
    {
     "id": "Z4",
     "say": "Het is twee.",
     "mark": "antwoord"
    },
    {
     "id": "Z5",
     "say": "Stop je in jaar 1 en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar een gift. Eén: nog nooit eerder prestatiebeurs voor hbo of universiteit. Twee: je studiefinanciering stopt vóór 1 februari. Drie: niet opnieuw prestatiebeurs in hetzelfde studiejaar.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Kijk naar Lotte: van de havo, jaar 1, voor het eerst prestatiebeurs. Haar studiefinanciering stopt per 1 maart. Dat is te laat. En Fenna? Stopt ze nu, dan kan de regel gelden. Wacht ze tot de zomer, dan niet meer.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Een lening betaal je altijd terug. Stop je? Zet zelf je studiefinanciering en je reisproduct stop.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: vóór 1 februari stoppen kan geld schelen. Praat er dus vroeg over.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: check de kaartjes met de drie punten. Open zaak 2.",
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
   "dur": 77.6,
   "pauseAt": 23.95,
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
     "id": "Z1",
     "say": "Zaak 3: de deadlines. Vrijdag sluit de eerste aanmelding. Wanneer en waar meld jij je aan?",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan. Te laat? Eén vinger: ja, te laat. Twee vingers: nee, op tijd.",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Er zijn drie data. 15 januari: numerus fixus, dus een vast aantal plekken. Via Studielink. 1 april: mbo. Bij de mbo-school zelf. 1 mei: andere bachelors, via Studielink. Met selectie soms eerder. Yara wil naar het mbo. Dus uiterlijk 1 april.",
     "mark": ""
    },
    {
     "id": "Z5",
     "say": "Zo pak je het aan. Noor wil Informatica op de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk 1 mei.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Te laat? Dan heb je meestal geen recht meer op toelating. Bel snel: soms kan het nog.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: welke soort? Numerus fixus? Dan weet je je datum.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: zet elke aanmelding op de goede datum. Open zaak 3.",
     "mark": "missie"
    }
   ]
  },
  {
   "n": 4,
   "room": "z4-kijken",
   "title": "De balie",
   "icon": "oog",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak4-stem.mp4",
   "file": "briefing-zaak4-stem.mp4",
   "dur": 72.24,
   "pauseAt": 27.95,
   "sec": 180,
   "guess": {
    "q": "Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze?",
    "a": [
     "een meeloopdag",
     "een open dag"
    ],
    "right": 0
   },
   "watch": "Gok mee met je vingers. Let op: wat wil iemand weten?",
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
    "Kies 4 keer",
    "Klopt het?"
   ],
   "script": [
    {
     "id": "Z1",
     "say": "Zaak 4: wat is duurder, één dag kijken of één jaar verkeerd? Een verkeerde keuze kan een jaar kosten. Op hbo of universiteit: € 2.771 collegegeld per jaar.",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Gok eerst. Lina wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze? Eén vinger: een meeloopdag. Twee vingers: een open dag.",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Er zijn drie manieren. Open dag: de hele school is open. Je kijkt breed rond. Meeloopdag: je loopt meestal een gewone lesdag mee met een student. Proefstuderen: een minicollege en een opdracht, met andere scholieren. Geen gewone les. Lina wil de echte lessen zien: een meeloopdag.",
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
     "say": "Jullie missie: help vier leerlingen een dag kiezen. Beantwoord dan zes vragen. Open zaak 4.",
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
    "15 januari tot 1 mei: aanmelden"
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
   "Twee regels. Mila (havo) wil naar het mbo. Eerst wil ze een gewone lesdag zien. De meeloopdag van 13 april past dus goed.",
   "Klopt niet. Een meeloopdag past wel bij haar vraag. Maar voor het mbo meld je je uiterlijk 1 april aan.",
   false
  ],
  [
   "Voor elke opleiding meld je je aan via Studielink, uiterlijk 1 mei.",
   "Klopt niet. Mbo: uiterlijk 1 april, bij de mbo-school zelf. Numerus fixus: 15 januari.",
   false
  ]
 ],
 "debriefReserve": [
  [
   "Stop je in jaar 1 vóór 1 februari? Je lening betaal je dan nog steeds terug.",
   "Klopt. Alleen de beurs van dat jaar kan een gift worden. Een lening betaal je altijd terug.",
   true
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
  "bossEndSec": 464,
  "kastGraceSec": 30,
  "caseSec": 310,
  "lateSec": 600,
  "stepSec": 45
 },
 "codeSlot": 15,
 "laat": {
  "telVanaf": 120,
  "kort4Vanaf": 300,
  "kort4Sec": 90,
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
   ]
  ]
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
    "Kies een dag. Schrijf hem ook op je strookje."
   ],
   [
    30,
    "Nog een halve minuut. Staat er een dag op?"
   ]
  ]
 },
 "laatzien": {
  "handVanaf": 20,
  "uitVanaf": 45,
  "slotVanaf": 60,
  "kop": "Laat zien",
  "zin": "Laat je kaart aan je maatje zien. Kijk naar één ding: staat er een dag op?",
  "hand": "Hand op: staat er een dag op jouw kaart?",
  "handzin": "Een dag op de telefoon of op papier telt ook.",
  "uit": "{h} van {t} hebben een dag.",
  "alle": "Allemaal een dag!",
  "leeg": "Een dag erop? Dan staat je stap klaar.",
  "map": "De laatste map is van jou. Schrijf je naam op je papier.",
  "slot": "Jouw stap. Jouw dag.",
  "slotzin": "Laat je kaart thuis zien."
 },
 "rooms": [
  "De routekaart",
  "Het archief",
  "De deadlines",
  "De balie"
 ]
};
