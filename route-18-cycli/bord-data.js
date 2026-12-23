// Klasbord "Gok, kijk, doe" (Route 18 cyclusversie, concept): gegevens. Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.
window.E18_BORD = {
 "_note": "Gemaakt door tools/structuur-proef/maak_bord.py uit de lesdata en de draaiboeken. Niet met de hand wijzigen. Het bord verstuurt niets en praat niet met de laptops.",
 "version": "cycli-1.0",
 "title": "Route 18",
 "url": "ollie0409.github.io/escape18/route-18-cycli/",
 "gokSec": 10,
 "revealSec": 10,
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
   493,
   "Missie 1"
  ],
  [
   "reveal2",
   733,
   "Slot 1 open"
  ],
  [
   "brief2",
   743,
   "Briefing 2"
  ],
  [
   "mis2",
   874,
   "Missie 2"
  ],
  [
   "reveal3",
   1114,
   "Slot 2 open"
  ],
  [
   "brief3",
   1124,
   "Briefing 3"
  ],
  [
   "mis3",
   1240,
   "Missie 3"
  ],
  [
   "reveal4",
   1450,
   "Slot 3 open"
  ],
  [
   "brief4",
   1460,
   "Briefing 4"
  ],
  [
   "mis4",
   1567,
   "Missie 4"
  ],
  [
   "kast",
   1747,
   "Slot 4 open, de archiefkast"
  ],
  [
   "eindcheck",
   1800,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1920,
   "Eindbaas"
  ],
  [
   "eindscherm",
   2040,
   "Eindscherm"
  ],
  [
   "klasbaas",
   2100,
   "Klas tegen de eindbaas"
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
   "dur": 123.32,
   "pauseAt": 61.63,
   "sec": 240,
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
     "say": "Zaak 1: de routekaart. In de inbox van mevrouw Bakker staan vragen over routes. Wie mag waarheen na school? Dat leer je nu. Daarna los je het zelf op.",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Na school zijn er drie soorten opleidingen. Het mbo. Het hbo. En de universiteit, ook wel wo. Hbo en universiteit geven een bachelor. Let op: dit is geen ladder. Geen soort is beter dan een andere.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Welke deur gaat open? Dat hangt af van je diploma. Met havo mag je naar het mbo en het hbo. Met vwo staan alle drie open. En met een mbo 4-diploma mag je naar het hbo.",
     "mark": ""
    },
    {
     "id": "Z4",
     "say": "Gok eerst. Noor heeft straks havo. Ze wil later naar de universiteit. Kan dat ooit? Eén vinger: nee, nooit. Twee vingers: ja, via een omweg. Steek je vingers op!",
     "mark": "gok"
    },
    {
     "id": "Z5",
     "say": "Het is twee.",
     "mark": "antwoord"
    },
    {
     "id": "Z5b",
     "say": "Noor kan niet meteen naar de universiteit. Maar er is een omweg. Stap 1: Noor haalt haar havodiploma. Stap 2: ze begint aan een hbo-bachelor. Stap 3: ze haalt haar propedeuse. Dat is het eerste jaar van haar hbo-bachelor, helemaal gehaald. Dan kan ze soms naar de universiteit, vaak met extra vakken. Soms, dus niet altijd. Vraag het vooraf na bij de universiteit.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Nog een route. Ben je 21 of ouder, maar heb je niet het juiste diploma? Dan kun je soms een toelatingsonderzoek doen.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: havo, vwo en mbo 4 openen elk meer dan één route. Een omweg via een hbo-propedeuse kan soms ook.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jouw missie: help mevrouw Bakker. Kijk bij elke vraag: welk diploma? Welke soort opleiding? Welke regel past? Je hebt vier minuten. Open zaak 1.",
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
   "dur": 120.28,
   "pauseAt": 43.31,
   "sec": 240,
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
     ],
     [
      "BSA",
      [
       "negatief?"
      ],
      "een andere opleiding mag meestal wel"
     ]
    ]
   },
   "turbo": "Turbo: Joep leest de OER",
   "steps": [
    "Veeg 5 kaartjes",
    "Antwoord Fenna",
    "Nepmail"
   ],
   "script": [
    {
     "id": "Z1",
     "say": "Zaak 2: het archief. Oud-leerlingen twijfelen in jaar 1. Wat kost stoppen? Dat leer je nu.",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Eerst een woord: prestatiebeurs. Dat is je basisbeurs, je aanvullende beurs en je reisproduct samen. Haal je binnen tien jaar een diploma? Dan wordt het een gift. Een gift is geld dat je niet terugbetaalt.",
     "mark": ""
    },
    {
     "id": "Z3",
     "say": "Gok eerst. Fenna zit in jaar 1 en twijfelt. Het is december. Ze wil tot de zomer wachten met stoppen. Maakt dat uit voor haar geld? Eén vinger: nee. Twee vingers: ja. Steek je vingers op!",
     "mark": "gok"
    },
    {
     "id": "Z4",
     "say": "Het is twee.",
     "mark": "antwoord"
    },
    {
     "id": "Z5",
     "say": "Stop je in jaar 1, en kloppen drie punten? Dan wordt je prestatiebeurs van dat jaar toch een gift. Eén: je kreeg nog nooit prestatiebeurs voor hbo of universiteit. Twee: je studiefinanciering stopt vóór 1 februari. Drie: je krijgt in hetzelfde studiejaar niet opnieuw prestatiebeurs.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Kijk naar Lotte. Jaar 1, voor het eerst prestatiebeurs. Haar studiefinanciering stopt per 1 maart: na 1 februari. Eén punt is genoeg: de regel geldt niet. En Fenna? Stopt ze nu, dan kan de regel nog gelden. Wacht ze tot de zomer, dan is het te laat.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Let op: een lening betaal je altijd terug. Stop je? Zet dan zelf je studiefinanciering stop in Mijn DUO, en je reisproduct bij een ophaalautomaat.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: twijfel je in jaar 1? Praat er vroeg over. Vóór 1 februari stoppen kan geld schelen, als de drie punten kloppen. En een negatief bsa? Een andere opleiding mag meestal wel.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jouw missie: check vijf kaartjes met de drie punten. Je hebt vier minuten. Open zaak 2.",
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
   "dur": 106.72,
   "pauseAt": 27.67,
   "sec": 210,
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
     "say": "Zaak 3: de deadlines. Vrijdag sluit de eerste aanmelding. Wanneer meld jij je aan, en waar?",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Gok eerst. Yara wil naar het mbo. Ze meldt zich op 1 mei aan, via Studielink. Is ze dan te laat? Eén vinger: ja, te laat. Twee vingers: nee, op tijd. Steek je vingers op!",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Er zijn drie data. 15 januari: een opleiding met een numerus fixus, dus met een vast aantal plekken. Via Studielink. 1 april: een mbo-opleiding. Je meldt je aan bij de mbo-school zelf. 1 mei: een andere bachelor, via Studielink. Met selectie is het soms eerder. Yara wil naar het mbo. Op 1 mei is ze te laat: haar datum is 1 april.",
     "mark": ""
    },
    {
     "id": "Z5",
     "say": "Zo pak je het aan. Noor wil Informatica aan de universiteit. Welke soort? Een bachelor. Numerus fixus? Bij haar universiteit niet. Dus via Studielink, uiterlijk 1 mei.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Te laat? Dan heb je meestal geen recht meer op toelating. De opleiding mag je weigeren. Bel snel: soms kan het nog.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Let op: 1 mei 2027 is een zaterdag. Meld je dus liever uiterlijk vrijdag 30 april aan.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Dit neem je mee: welke soort is het, en is er een numerus fixus? Dan weet je je datum. Zet hem in je agenda.",
     "mark": ""
    },
    {
     "id": "Z9",
     "say": "Jouw missie: zet elke aanmelding op de goede datum. Je hebt drie en een halve minuut. Open zaak 3.",
     "mark": "missie"
    }
   ]
  },
  {
   "n": 4,
   "room": "z4-kijken",
   "title": "Kijken en proeven",
   "icon": "oog",
   "video": "../assets/video/lessen/route-18-cycli/briefing-zaak4-stem.mp4",
   "file": "briefing-zaak4-stem.mp4",
   "dur": 96.56,
   "pauseAt": 26.87,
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
   "turbo": "Turbo: 2 fouten op de flyer",
   "steps": [
    "Kies 4 keer",
    "Schuif"
   ],
   "script": [
    {
     "id": "Z1",
     "say": "Zaak 4: kijken en proeven. Zelf kijken helpt je kiezen. Maar hoe doe je dat?",
     "mark": ""
    },
    {
     "id": "Z2",
     "say": "Gok eerst. Lina weet welke opleiding ze wil. Ze wil een gewone lesdag meemaken, in de echte lessen. Wat kiest ze? Eén vinger: een meeloopdag. Twee vingers: een open dag. Steek je vingers op!",
     "mark": "gok"
    },
    {
     "id": "Z3",
     "say": "Het is één.",
     "mark": "antwoord"
    },
    {
     "id": "Z4",
     "say": "Er zijn drie manieren. Een open dag: de hele school is open. Je kijkt breed rond bij allerlei opleidingen, en je praat met studenten en docenten. Een meeloopdag: je loopt meestal een gewone lesdag mee met een student, in de echte lessen. Proefstuderen: je volgt een minicollege, een korte les, en maakt een opdracht. Samen met andere scholieren, dus geen gewone les. Lina wil de echte lessen zien. Dus een meeloopdag.",
     "mark": ""
    },
    {
     "id": "Z5",
     "say": "Zo kies je. Wat wil je weten? Breed kijken: een open dag. Een gewone lesdag: een meeloopdag. De stof testen, niet in een echte les: proefstuderen.",
     "mark": ""
    },
    {
     "id": "Z6",
     "say": "Voor meelopen en proefstuderen meld je je meestal vooraf aan. Kijk ook bij een open dag of aanmelden moet.",
     "mark": ""
    },
    {
     "id": "Z7",
     "say": "Dit neem je mee: kies één dag om te kijken, en zet hem in je agenda.",
     "mark": ""
    },
    {
     "id": "Z8",
     "say": "Jouw missie: help vier leerlingen kiezen, en plan de aanmelding van Lina. Je hebt drie minuten. Open zaak 4.",
     "mark": "missie"
    }
   ]
  }
 ],
 "goals": [
  "Zeggen waar jouw diploma je heen brengt.",
  "Weten wanneer je je aanmeldt, en wat stoppen in jaar 1 met je geld doet.",
  "Kiezen hoe je een opleiding leert kennen, en je eerste stap plannen met een datum."
 ],
 "story": [
  "Dinsdag 12 januari 2027. Mevrouw Bakker is decaan: ze helpt leerlingen kiezen. Deze week is ze op cursus.",
  "Haar inbox loopt vol. Vijf leerlingen wachten op hulp, en vrijdag sluit de eerste aanmelding.",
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
  "story": "Mevrouw Bakker is terug. Voor haar deur staat een rij leerlingen met snelle vragen. Help er zo veel mogelijk voordat de tijd op is."
 },
 "debrief": [
  [
   "Voor elke opleiding meld je je aan via Studielink, uiterlijk 1 mei.",
   "Klopt niet. Mbo: uiterlijk 1 april, bij de mbo-school zelf. Numerus fixus: 15 januari.",
   false
  ],
  [
   "Stop je met je studie? Dan zet je je studiefinanciering zelf stop.",
   "Klopt. Dat doe je in Mijn DUO. Je reisproduct zet je ook zelf stop, bij een ophaalautomaat.",
   true
  ],
  [
   "Op een meeloopdag zie je hoe een gewone lesdag gaat.",
   "Klopt. Een open dag geeft een breed eerste beeld. Een gewone lesdag zie je op een meeloopdag.",
   true
  ],
  [
   "Met een negatief bsa mag je nergens meer studeren.",
   "Klopt niet. Met die opleiding mag je meestal niet verder. Een andere opleiding mag meestal wel.",
   false
  ]
 ],
 "debriefClose": "Welke datum geldt voor jou, en wat doe je er deze week mee?",
 "after": {
  "kastSec": 60,
  "kastHalfSec": 30,
  "bossEndSec": 270,
  "cutFromStartSec": 1440,
  "kastGraceSec": 30
 },
 "codeSlot": 15,
 "klasbaas": {
  "titel": "Klas tegen de eindbaas",
  "perTweetal": 5,
  "tweetallen": 12,
  "telSec": 50,
  "slotSec": 10,
  "vraag": "Steek je treffers op met je vingers. Rij voor rij.",
  "winst": "De klas wint!",
  "winstTekst": "Samen sloegen jullie {n} keer raak. De eindbaas is verslagen.",
  "bijna": "Samen {n} keer raak!",
  "bijnaTekst": "De eindbaas bleef net staan, met nog {r} over. Sterk gespeeld."
 },
 "slip": "Mijn volgende stap",
 "rooms": [
  "De routekaart",
  "Het archief",
  "De deadlines",
  "Kijken en proeven"
 ]
};
