// Gegevens van het klasbord. Gemaakt door tools/lesfabriek/doe_bord.py uit src/lesdata/eerste-bijbaan-mbo-v13.json: niet met de hand wijzigen.
window.E18_BORD = {
 "slug": "eerste-bijbaan-mbo-v13",
 "title": "Je eerste baan (mbo)",
 "kort": "Je eerste baan",
 "url": "ollie0409.github.io/escape18/eerste-bijbaan-mbo-v13/",
 "icoon": "koffer",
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
   205,
   "Missie 1"
  ],
  [
   "tel1",
   625,
   25,
   "Slot 1"
  ],
  [
   "brief2",
   650,
   60,
   "Uitleg 2"
  ],
  [
   "mis2",
   710,
   190,
   "Missie 2"
  ],
  [
   "tel2",
   900,
   25,
   "Slot 2"
  ],
  [
   "brief3",
   925,
   60,
   "Uitleg 3"
  ],
  [
   "mis3",
   985,
   190,
   "Missie 3"
  ],
  [
   "tel3",
   1175,
   25,
   "Slot 3"
  ],
  [
   "brief4",
   1200,
   60,
   "Uitleg 4"
  ],
  [
   "mis4",
   1260,
   200,
   "Missie 4"
  ],
  [
   "tel4",
   1460,
   25,
   "Slot 4"
  ],
  [
   "kast",
   1485,
   90,
   "De kast"
  ],
  [
   "eindcheck",
   1575,
   180,
   "Eindcheck"
  ],
  [
   "eindbaas",
   1755,
   150,
   "Eindbaas"
  ],
  [
   "uitslag",
   1905,
   75,
   "Uitslag"
  ],
  [
   "doe",
   1980,
   460,
   "Doe het nu"
  ],
  [
   "doetel",
   2440,
   20,
   "Tel de stappen"
  ],
  [
   "praat",
   2460,
   120,
   "Napraten"
  ],
  [
   "slot",
   2580,
   120,
   "Einde"
  ]
 ],
 "story": [
  "Meneer Bakker is stagecoach op ROC Zeestad. Vandaag is hij ziek.",
  "Jullie nemen zijn spreekuur over. Vier studenten wachten op hulp."
 ],
 "stapel": {
  "slot": 20,
  "baas": 20,
  "doe": 40
 },
 "missies": [
  {
   "title": "Je loon",
   "sec": 205,
   "dias": [
    {
     "x": [
      "Yusuf is 17 en werkt in een lunchroom.",
      "Hij krijgt € 6,90 per uur."
     ],
     "obj": {
      "k": "loon",
      "who": "Yusuf",
      "sub": "17 jaar · lunchroom",
      "p": "€ 6,90"
     }
    },
    {
     "x": [
      "Gok mee: mag dat in 2027?"
     ],
     "obj": {
      "k": "loon",
      "who": "Yusuf",
      "sub": "17 jaar · lunchroom",
      "p": "€ 6,90"
     },
     "gok": 1
    },
    {
     "x": [
      "Te laag! Bij 17 jaar hoort minstens € 7,65."
     ],
     "obj": {
      "k": "tabel",
      "h": "Minimumloon per uur, 2027",
      "rows": [
       [
        "16 jaar",
        "€ 6,12"
       ],
       [
        "17 jaar",
        "€ 7,65"
       ],
       [
        "18 jaar",
        "€ 9,56"
       ],
       [
        "19 jaar",
        "€ 11,47"
       ],
       [
        "20 jaar",
        "€ 13,38"
       ],
       [
        "21 jaar en ouder",
        "€ 15,29"
       ]
      ],
      "bron": "Bron: Rijksoverheid. Deze tabel is echt.",
      "mark": 1
     },
     "ant": 1
    },
    {
     "x": [
      "Voor elke leeftijd is er een minimumloon.",
      "Het geldt ook in de bbl, met een arbeidsovereenkomst."
     ],
     "obj": {
      "k": "tabel",
      "h": "Minimumloon per uur, 2027",
      "rows": [
       [
        "16 jaar",
        "€ 6,12"
       ],
       [
        "17 jaar",
        "€ 7,65"
       ],
       [
        "18 jaar",
        "€ 9,56"
       ],
       [
        "19 jaar",
        "€ 11,47"
       ],
       [
        "20 jaar",
        "€ 13,38"
       ],
       [
        "21 jaar en ouder",
        "€ 15,29"
       ]
      ],
      "bron": "Bron: Rijksoverheid. Deze tabel is echt."
     }
    },
    {
     "x": [
      "Nu jullie. Check de strook van Sara."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Mag dit uurloon?",
    "a": [
     "mag",
     "te laag"
    ],
    "right": 1
   },
   "stappen": [
    "Check de tabel",
    "Vind de fout"
   ]
  },
  {
   "title": "Je rooster",
   "sec": 190,
   "dias": [
    {
     "x": [
      "Nora is 17 en werkt in een bioscoop.",
      "Vandaag van 18:00 tot 23:30."
     ],
     "obj": {
      "k": "rooster",
      "h": "Nora, 17 jaar",
      "rows": [
       [
        "vandaag",
        "18:00 tot 23:30",
        [
         18,
         23.5
        ]
       ]
      ]
     }
    },
    {
     "x": [
      "Gok mee: mag dat?"
     ],
     "obj": {
      "k": "rooster",
      "h": "Nora, 17 jaar",
      "rows": [
       [
        "vandaag",
        "18:00 tot 23:30",
        [
         18,
         23.5
        ]
       ]
      ]
     },
     "gok": 1
    },
    {
     "x": [
      "Nee. Ben je 16 of 17? Dan werk je niet tussen 23:00 en 06:00."
     ],
     "obj": {
      "k": "rooster",
      "h": "Nora, 17 jaar",
      "rows": [
       [
        "vandaag",
        "18:00 tot 23:30",
        [
         18,
         23.5
        ]
       ]
      ],
      "nacht": 1
     },
     "ant": 1
    },
    {
     "x": [
      "Je werkt hooguit 9 uur per dienst.",
      "School telt mee: na 5 uur school nog 4 uur werk."
     ],
     "obj": {
      "k": "stapelbalk",
      "a": [
       "school",
       5
      ],
      "b": [
       "werk",
       4
      ],
      "max": 9
     }
    },
    {
     "x": [
      "Nu jullie. Check het rooster van Thijs."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Mag Nora deze dienst werken?",
    "a": [
     "ja",
     "nee"
    ],
    "right": 1
   },
   "stappen": [
    "Check het rooster",
    "Schuif de uren"
   ]
  },
  {
   "title": "Stage of leerbaan?",
   "sec": 190,
   "dias": [
    {
     "x": [
      "Milan loopt stage bij een bakker.",
      "Hij krijgt geen loon."
     ],
     "obj": {
      "k": "icoon",
      "i": "koffer"
     }
    },
    {
     "x": [
      "Gok mee: mag dat?"
     ],
     "obj": {
      "k": "icoon",
      "i": "koffer"
     },
     "gok": 1
    },
    {
     "x": [
      "Ja. Bij een stage zonder arbeidsovereenkomst hoeft loon niet."
     ],
     "obj": {
      "k": "icoon",
      "i": "papier"
     },
     "ant": 1
    },
    {
     "x": [
      "Heb je wel een arbeidsovereenkomst? Dan krijg je loon.",
      "Bijvoorbeeld in de bbl."
     ],
     "obj": {
      "k": "icoon",
      "i": "contract"
     }
    },
    {
     "x": [
      "Nu jullie. En help Milan met zijn schoenen."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Milan krijgt geen loon voor zijn stage. Mag dat?",
    "a": [
     "ja, dat mag",
     "nee, dat mag niet"
    ],
    "right": 0
   },
   "stappen": [
    "Wie krijgt loon?",
    "Help Milan"
   ]
  },
  {
   "title": "Oproep",
   "sec": 200,
   "dias": [
    {
     "x": [
      "Kim heeft een nulurencontract. Haar baas belt: kom je?",
      "Na 1 uur mag ze weer naar huis."
     ],
     "obj": {
      "k": "rooster",
      "h": "Kim",
      "rows": [
       [
        "zondag",
        "12:00 tot 13:00",
        [
         12,
         13
        ]
       ]
      ]
     }
    },
    {
     "x": [
      "Gok mee: voor hoeveel uur krijgt ze loon?"
     ],
     "obj": {
      "k": "rooster",
      "h": "Kim",
      "rows": [
       [
        "zondag",
        "12:00 tot 13:00",
        [
         12,
         13
        ]
       ]
      ]
     },
     "gok": 1
    },
    {
     "x": [
      "3 uur! Na een oproep krijg je minstens 3 uur loon."
     ],
     "obj": {
      "k": "stapelbalk",
      "a": [
       "gewerkt",
       1
      ],
      "b": [
       "ook betaald",
       2
      ],
      "max": 3
     },
     "ant": 1
    },
    {
     "x": [
      "Een oproep komt minstens 4 dagen vooraf.",
      "Later? Dan hoef je niet te komen."
     ],
     "obj": {
      "k": "week",
      "h": "maart 2027",
      "d": [
       [
        "ma",
        15
       ],
       [
        "di",
        16
       ],
       [
        "wo",
        17
       ],
       [
        "do",
        18
       ],
       [
        "vr",
        19
       ]
      ],
      "nu": 15,
      "tot": 19
     }
    },
    {
     "x": [
      "Nu jullie. Sara krijgt veel appjes van haar baas."
     ],
     "obj": {
      "k": "icoon",
      "i": "laptop"
     },
     "doe": 1
    }
   ],
   "guess": {
    "q": "Voor hoeveel uur krijgt Kim loon?",
    "a": [
     "1 uur",
     "3 uur"
    ],
    "right": 1
   },
   "stappen": [
    "Op tijd?",
    "Vind de fout"
   ]
  }
 ],
 "planner": {
  "title": "Planner van meneer Bakker",
  "from": "voor wie gaat werken",
  "rows": [
   [
    "koffer",
    "Stap 1: stage of leerbaan?"
   ],
   [
    "munt",
    "Stap 2: check je loon"
   ],
   [
    "klok",
    "Stap 3: check je rooster"
   ],
   [
    "telefoon",
    "Stap 4: opgeroepen?"
   ]
  ]
 },
 "kastNote": "Volg mijn planner, niet de volgorde van vandaag. Bakker.",
 "boss": {
  "title": "Het spreekuur",
  "story": "Meneer Bakker is terug. Voor zijn deur staat een rij studenten. Help er zo veel mogelijk."
 },
 "sporen": [
  [
   "strook",
   "Mijn loonstrook",
   "voor wie een baan of bbl heeft"
  ],
  [
   "rekenen",
   "De strook van Yara",
   "geen baan, of geen strook bij je"
  ],
  [
   "lijst",
   "Mijn 18-lijst",
   "6 korte vragen, zonder naam"
  ]
 ],
 "debrief": [
  [
   "Elke stagiair heeft recht op het minimumloon.",
   "Klopt niet. Alleen met een arbeidsovereenkomst. Een vergoeding mag altijd.",
   false
  ],
  [
   "Met een nulurencontract krijg je na een oproep minstens 3 uur loon.",
   "Klopt. Ook als je na 1 uur weer naar huis mag.",
   true
  ]
 ],
 "debriefClose": "Wat heb jij net nagekeken? Of wanneer doe je het?"
};
