// Gegevens van het klasbord. Gemaakt door tools/lesfabriek/doe_bord.py uit src/lesdata/je-eerste-maand-vmbo-v13.json: niet met de hand wijzigen.
window.E18_BORD = {
 "slug": "je-eerste-maand-vmbo-v13",
 "title": "Je eerste maand als 18-jarige (vmbo)",
 "kort": "Je eerste maand",
 "url": "ollie0409.github.io/escape18/je-eerste-maand-vmbo-v13/",
 "icoon": "school",
 "plan": [
  [
   "intro",
   0,
   70,
   "De Stapel"
  ],
  [
   "login",
   70,
   80,
   "Laptop open"
  ],
  [
   "startcheck",
   150,
   210,
   "Startcheck"
  ],
  [
   "brief1",
   360,
   60,
   "Uitleg 1"
  ],
  [
   "mis1",
   420,
   200,
   "Missie 1"
  ],
  [
   "tel1",
   620,
   25,
   "Slot 1"
  ],
  [
   "brief2",
   645,
   60,
   "Uitleg 2"
  ],
  [
   "mis2",
   705,
   200,
   "Missie 2"
  ],
  [
   "tel2",
   905,
   25,
   "Slot 2"
  ],
  [
   "brief3",
   930,
   60,
   "Uitleg 3"
  ],
  [
   "mis3",
   990,
   205,
   "Missie 3"
  ],
  [
   "tel3",
   1195,
   25,
   "Slot 3"
  ],
  [
   "brief4",
   1220,
   60,
   "Uitleg 4"
  ],
  [
   "mis4",
   1280,
   195,
   "Missie 4"
  ],
  [
   "tel4",
   1475,
   25,
   "Slot 4"
  ],
  [
   "kast",
   1500,
   90,
   "De kast"
  ],
  [
   "eindcheck",
   1590,
   180,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1770,
   150,
   "Eindbaas"
  ],
  [
   "uitslag",
   1920,
   75,
   "Uitslag"
  ],
  [
   "doe",
   1995,
   460,
   "Doe het nu"
  ],
  [
   "doetel",
   2455,
   20,
   "Tel de stappen"
  ],
  [
   "praat",
   2475,
   120,
   "Napraten"
  ],
  [
   "slot",
   2595,
   105,
   "Einde"
  ]
 ],
 "story": [
  "Sanne is jongerencoach in Zeestad. Vandaag is ze ziek.",
  "Jullie nemen haar loket over. Vier jongeren wachten op hulp."
 ],
 "stapel": {
  "slot": 20,
  "baas": 20,
  "doe": 40
 },
 "missies": [
  {
   "title": "Een nepbericht",
   "sec": 200,
   "dias": [
    {
     "x": [
      "Kai rijdt scooter.",
      "Hij krijgt deze sms."
     ],
     "obj": {
      "k": "sms",
      "sub": "onbekend nummer · 17:05",
      "lines": [
       "Boete: € 38 voor je scooter.",
       "Betaal vandaag nog via boete-snel.example.",
       "Anders halen we je scooter op."
      ]
     }
    },
    {
     "x": [
      "Gok mee: is deze sms echt?"
     ],
     "obj": {
      "k": "sms",
      "sub": "onbekend nummer · 17:05",
      "lines": [
       "Boete: € 38 voor je scooter.",
       "Betaal vandaag nog via boete-snel.example.",
       "Anders halen we je scooter op."
      ]
     },
     "gok": 1
    },
    {
     "x": [
      "Nep! Je ziet haast, een dreiging en een betaallink."
     ],
     "obj": {
      "k": "sms",
      "sub": "onbekend nummer · 17:05",
      "lines": [
       "Boete: € 38 voor je scooter.",
       "Betaal vandaag nog via boete-snel.example.",
       "Anders halen we je scooter op."
      ],
      "mark": [
       1,
       2
      ]
     },
     "ant": 1
    },
    {
     "x": [
      "Een boete van het CJIB komt nooit per sms.",
      "Twijfel je? Zoek zelf de app of site op."
     ],
     "obj": {
      "k": "icoon",
      "i": "telefoon"
     }
    },
    {
     "x": [
      "Nu jullie. Jada kreeg ook een sms."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Is deze sms echt?",
    "a": [
     "echt",
     "nep"
    ],
    "right": 1
   },
   "stappen": [
    "Vind nep",
    "Doen of niet"
   ]
  },
  {
   "title": "De loonstrook",
   "sec": 200,
   "dias": [
    {
     "x": [
      "Daan werkte 8 uur in een snackbar.",
      "Dit is zijn loonstrook."
     ],
     "obj": {
      "k": "strook",
      "who": "Daan",
      "baas": "Snackbar Zeewind",
      "maand": "december 2026",
      "rows": [],
      "som": [
       [
        "Uren",
        "8"
       ],
       [
        "Uurloon",
        "€ 12,00"
       ],
       [
        "Brutoloon",
        "€ 84,00"
       ]
      ]
     }
    },
    {
     "x": [
      "Gok mee: klopt zijn brutoloon?"
     ],
     "obj": {
      "k": "strook",
      "who": "Daan",
      "baas": "Snackbar Zeewind",
      "maand": "december 2026",
      "rows": [],
      "som": [
       [
        "Uren",
        "8"
       ],
       [
        "Uurloon",
        "€ 12,00"
       ],
       [
        "Brutoloon",
        "€ 84,00"
       ]
      ]
     },
     "gok": 1
    },
    {
     "x": [
      "Klopt niet! 8 keer € 12 is € 96. Daan mist € 12."
     ],
     "obj": {
      "k": "strook",
      "who": "Daan",
      "baas": "Snackbar Zeewind",
      "maand": "december 2026",
      "rows": [],
      "som": [
       [
        "Uren",
        "8"
       ],
       [
        "Uurloon",
        "€ 12,00"
       ],
       [
        "Brutoloon",
        "€ 84,00"
       ]
      ],
      "mark": 2
     },
     "ant": 1
    },
    {
     "x": [
      "Leg je strook altijd naast je rooster.",
      "Tel je uren. Dan zie je of er iets mist."
     ],
     "obj": {
      "k": "icoon",
      "i": "klok"
     }
    },
    {
     "x": [
      "Nu jullie. Check de strook van Ilias."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Klopt zijn brutoloon?",
    "a": [
     "klopt",
     "klopt niet"
    ],
    "right": 1
   },
   "stappen": [
    "Reken na",
    "Vind de fout"
   ]
  },
  {
   "title": "Je bent 18",
   "sec": 205,
   "dias": [
    {
     "x": [
      "Bram wordt 18 op 3 mei.",
      "Dan moet hij een eigen zorgverzekering hebben."
     ],
     "obj": {
      "k": "kal",
      "m": "mei",
      "d": "3",
      "x": "Bram 18"
     }
    },
    {
     "x": [
      "Gok mee: op welke dag begint zijn premie?"
     ],
     "obj": {
      "k": "kal",
      "m": "mei",
      "d": "3",
      "x": "Bram 18"
     },
     "gok": 1
    },
    {
     "x": [
      "1 juni. Het is altijd de 1e van de maand erna."
     ],
     "obj": {
      "k": "kal",
      "m": "juni",
      "d": "1",
      "x": "premie"
     },
     "ant": 1
    },
    {
     "x": [
      "Zorgtoeslag helpt soms mee met je premie.",
      "Je vraagt het zelf aan, met DigiD."
     ],
     "obj": {
      "k": "icoon",
      "i": "munt"
     }
    },
    {
     "x": [
      "Nu jullie. Kai is net 18. Wat kan hij betalen?"
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Bram wordt 18 op 3 mei. Vanaf welke dag betaalt hij premie?",
    "a": [
     "3 mei",
     "1 juni"
    ],
    "right": 1
   },
   "stappen": [
    "Leg op de lijn",
    "Bouw de maand"
   ]
  },
  {
   "title": "Naar het mbo",
   "sec": 195,
   "dias": [
    {
     "x": [
      "Timo wil verkoper worden op het mbo.",
      "Hij wil zeker zijn van een plek."
     ],
     "obj": {
      "k": "icoon",
      "i": "school"
     }
    },
    {
     "x": [
      "Gok mee: waar geeft Timo zich op?"
     ],
     "obj": {
      "k": "icoon",
      "i": "school"
     },
     "gok": 1
    },
    {
     "x": [
      "Bij de school zelf. Studielink is voor hbo en universiteit."
     ],
     "obj": {
      "k": "icoon",
      "i": "vink"
     },
     "ant": 1
    },
    {
     "x": [
      "Voor het mbo: uiterlijk 1 april.",
      "Ben je later? Dan kan de school je weigeren."
     ],
     "obj": {
      "k": "kal",
      "m": "april",
      "d": "1",
      "x": "mbo"
     }
    },
    {
     "x": [
      "Nu jullie. Senna twijfelt nog."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Timo wil naar het mbo. Waar geeft hij zich op?",
    "a": [
     "op de site van de school",
     "in Studielink"
    ],
    "right": 0
   },
   "stappen": [
    "Waar?",
    "Help Senna"
   ]
  }
 ],
 "planner": {
  "title": "Planner van Sanne",
  "from": "voor wie net 18 is",
  "rows": [
   [
    "kaart18",
    "Week 1: je bent 18"
   ],
   [
    "munt",
    "Week 2: check je loon"
   ],
   [
    "telefoon",
    "Week 3: let op nep"
   ],
   [
    "school",
    "Week 4: naar het mbo"
   ]
  ]
 },
 "kastNote": "Volg mijn planner, niet de volgorde van vandaag. Sanne.",
 "boss": {
  "title": "Het loket",
  "story": "Sanne is terug. Bij het loket staat een rij jongeren. Help er zo veel mogelijk."
 },
 "sporen": [
  [
   "lijst",
   "Mijn 18-lijst",
   "6 korte vragen, zonder naam"
  ],
  [
   "sleutel",
   "Mijn DigiD",
   "voor wie er nog geen heeft"
  ],
  [
   "school",
   "Mijn mbo-plek",
   "voor wie naar het mbo gaat"
  ]
 ],
 "debrief": [
  [
   "Staat er een bedrag op je loonstrook? Dan hoef je je rooster niet te checken.",
   "Klopt niet. Leg ze naast elkaar. Anders zie je niet dat er uren missen.",
   false
  ],
  [
   "Geef je je na 1 april op voor het mbo? Dan kan de school je weigeren.",
   "Klopt. Na 1 april heb je geen recht meer op toelating.",
   true
  ]
 ],
 "debriefClose": "Wat heb jij net geregeld? Of wanneer doe je het?"
};
