// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.
window.E18_BORD = {
 "_note": "Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.",
 "version": "cycli-1.1",
 "title": "Route 18",
 "url": "ollie0409.github.io/escape18/route-18-cycli/",
 "gokSec": 10,
 "revealSec": 15,
 "plan": [
  [
   "intro",
   0,
   "Intro op het bord"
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
   460,
   "Missie 1"
  ],
  [
   "reveal2",
   670,
   "Slot 1 open"
  ],
  [
   "brief2",
   685,
   "Briefing 2"
  ],
  [
   "mis2",
   797,
   "Missie 2"
  ],
  [
   "reveal3",
   1012,
   "Slot 2 open, nepmail"
  ],
  [
   "brief3",
   1052,
   "Briefing 3"
  ],
  [
   "mis3",
   1149,
   "Missie 3"
  ],
  [
   "reveal4",
   1339,
   "Slot 3 open"
  ],
  [
   "brief4",
   1354,
   "Briefing 4"
  ],
  [
   "mis4",
   1439,
   "Missie 4"
  ],
  [
   "kast",
   1619,
   "Slot 4 open, de archiefkast"
  ],
  [
   "eindcheck",
   1738,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1858,
   "Eindbaas"
  ],
  [
   "eindscherm",
   2009,
   "Eindscherm"
  ],
  [
   "berg",
   2100,
   "Klas tegen de Papierberg"
  ],
  [
   "nabespreken",
   2160,
   "Nabespreken"
  ],
  [
   "strook",
   2460,
   "Doe het nu"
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
   "dur": 90.0,
   "pauseAt": 44.51,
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
     "say": "Zaak 1: de routekaart. De inbox zit vol vragen over routes. Wie mag waarheen na school?",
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
     "say": "Meteen kan niet. Maar er is een omweg. Noor haalt haar havodiploma. Ze begint aan een hbo-bachelor. Ze haalt haar propedeuse: het hele eerste jaar. Dan kan de universiteit soms, vaak met extra vakken. Soms, dus niet altijd. Vraag het vooraf na.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Ben je 21 of ouder, zonder het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: elk diploma opent meer dan één route. En een omweg kan soms ook.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jullie missie. Vraag steeds: welk diploma? Welke soort opleiding? Welke regel? De klok start zo. Open zaak 1.",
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
   "dur": 101.56,
   "pauseAt": 36.15,
   "sec": 215,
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
     "say": "Kijk naar Lotte: van de havo, jaar 1, voor het eerst prestatiebeurs. Haar studiefinanciering stopt per 1 maart. Dat is te laat: de regel geldt niet. En Fenna? Stopt ze nu, dan kan de regel gelden. Wacht ze tot de zomer, dan niet meer.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Een lening betaal je altijd terug. Stop je? Zet dan zelf twee dingen stop: je studiefinanciering en je reisproduct.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: twijfel je in jaar 1? Praat er vroeg over. Vóór 1 februari stoppen kan geld schelen.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: check de kaartjes met de drie punten. De klok start zo. Open zaak 2.",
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
   "dur": 87.72,
   "pauseAt": 23.95,
   "sec": 190,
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
     "id": "Z7",
     "say": "1 mei 2027 is een zaterdag. Meld je liever uiterlijk vrijdag 30 april aan.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: welke soort is het, en is er een numerus fixus? Dan weet je je datum.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jullie missie: zet elke aanmelding op de goede datum. De klok start zo. Open zaak 3.",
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
   "dur": 74.52,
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
     "say": "Meelopen of proefstuderen? Meestal meld je je vooraf aan. Kijk ook bij een open dag of dat moet.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: eerst één dag kijken, dan pas een jaar kiezen.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jullie missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. De klok start zo. Open zaak 4.",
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
 "kastNote": "'Mijn code: de vier briefjes in de volgorde van mijn jaarplanner. Mevrouw Bakker.'",
 "kastIntro": "De archiefkast heeft een slot met vier cijfers.",
 "boss": {
  "title": "Het spreekuur",
  "story": "Mevrouw Bakker is terug. Voor haar deur staat een rij leerlingen met snelle vragen. Help er zo veel mogelijk."
 },
 "debrief": [
  [
   "Voor elke opleiding meld je je aan via Studielink, uiterlijk 1 mei.",
   "Klopt niet. Mbo: uiterlijk 1 april, bij de mbo-school zelf. Numerus fixus: 15 januari.",
   false
  ],
  [
   "Stop je in jaar 1 vóór 1 februari? Je lening betaal je dan nog steeds terug.",
   "Klopt. Alleen de beurs van dat jaar kan een gift worden. Een lening betaal je altijd terug.",
   true
  ],
  [
   "Op een open dag zie je hoe een gewone lesdag gaat.",
   "Klopt niet. Op een open dag kijk je breed rond. Een gewone lesdag zie je op een meeloopdag.",
   false
  ],
  [
   "Met havo kun je later soms toch naar de universiteit.",
   "Klopt. Via het hbo en de propedeuse kan het soms, vaak met extra vakken.",
   true
  ]
 ],
 "debriefClose": "Welke datum geldt voor jou? Dat zoek je zo meteen echt uit.",
 "after": {
  "kastSec": 119,
  "kastHalfSec": 119,
  "bossEndSec": 390,
  "cutFromStartSec": 1410,
  "kastGraceSec": 30
 },
 "codeSlot": 15,
 "berg": {
  "perPair": 8,
  "slot": 2,
  "last": 3,
  "bossMin": 5,
  "pairs": 12,
  "maxSec": 60,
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
 "rooms": [
  "De routekaart",
  "Het archief",
  "De deadlines",
  "De balie"
 ]
};
