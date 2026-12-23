// Klaar voor 18, sessie 1: "De maand dat Noa 18 wordt" (concept, 23 december 2026). Alle tekst, getallen en bronnen van de sessie op een plek.
// Bord (bord.js), laptop (les.js), docentpagina (docent.js) en planner (plan.js) lezen dit bestand. Elk feit heeft een sleutel in BRON; elke _bron
// noemt die sleutels. Verzonnen: Noa en de anderen, verzekeraar Wadlicht, loon, uitgaven, premie van Wadlicht, de rekening en het nepbericht.
// Volgend jaar: pas PLAN niet aan, maar BRON, FEIT en de zinnen met een jaartal. Test: node tools/klaar-voor-18/test/inhoud.mjs
'use strict';
window.KV18 = (() => {
  const BRON = { // gelezen op de officiele pagina op 23 december 2026
    meerder: ['Dienst Toeslagen: als je 18 jaar wordt', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/zorgtoeslag/voorwaarden/ik-ben-meerderjarig', '"Zorgtoeslag krijg je vanaf de maand nadat je 18 bent geworden." "Je moet de zorgtoeslag zelf aanvragen. Sluit wel eerst een zorgverzekering af." "Vraag je zorgtoeslag dan aan voor de 1e van de maand waarin je 18 wordt. Je krijgt de toeslag dan rond de 20e van de maand waarin je 18 wordt." "Vraag je de toeslag later aan? Dan krijg je de toeslag ook later. De bedragen van de gemiste maanden krijg je dan in 1 keer uitbetaald." "Ook als je ouders de premie voor jou betalen."'],
    hoeveel: ['Dienst Toeslagen: hoeveel zorgtoeslag krijg ik per maand', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/hoeveel-zorgtoeslag', 'Tabel 2027 zonder toeslagpartner: tot en met € 30.500 inkomen € 140 per maand; € 36.000: € 82; € 43.500 en meer: geen.'],
    kan: ['Dienst Toeslagen: kan ik zorgtoeslag krijgen', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/kan-ik-zorgtoeslag-krijgen', 'Inkomensgrens 2027 zonder toeslagpartner: € 43.017 per jaar.'],
    hoe: ['Dienst Toeslagen: hoe vraag ik zorgtoeslag aan', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/hoe-moet-ik-zorgtoeslag-aanvragen', '"Zorgtoeslag krijgt u niet automatisch." Aanvragen in Mijn toeslagen.'],
    mijn: ['Dienst Toeslagen: inloggen op Mijn toeslagen', 'https://www.belastingdienst.nl/portal_toeslagen/link_49.html', '"De meeste mensen loggen in met hun DigiD."'],
    wijz: ['Dienst Toeslagen: wijzigingen doorgeven', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/toeslagen/wijzigingen_doorgeven/wijzigingen_doorgeven', '"Wijzigingen in uw situatie moet u binnen 4 weken aan ons doorgeven." En: "moet u meteen aan ons doorgeven. Bijvoorbeeld als uw inkomen verandert."'],
    terug: ['Dienst Toeslagen: waarom moet ik zorgtoeslag terugbetalen', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/waarom-zorgtoeslag-terugbetalen', '"Uw toeslag is eerst berekend met een schatting van uw inkomen." "Is dat hoger dan de schatting? Dan hebt u te veel toeslag gekregen, en moet u daarom terugbetalen."'],
    voorschot: ['Dienst Toeslagen: voorschotbeschikking', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/toeslagen/content/voorschotbeschikking-toeslagen', '"De bedragen zijn een voorschot en dus nog niet definitief."'],
    proef: ['Dienst Toeslagen: proefberekening', 'https://www.belastingdienst.nl/rekenhulpen/toeslagen/', 'Zelf ingevuld op 23 december 2026 met de gegevens van Noa (12-03-2009, € 3.120): "Vanaf april: € 140." "U wordt 18 in 2027. U kunt vanaf april zorgtoeslag krijgen." Met € 36.000 en iemand van 20: "€ 82". Geen inlog, geen naam.'],
    premie: ['Rijksoverheid: wat kost een zorgverzekering', 'https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/achttien-jaar-worden/vraag-en-antwoord/zorgverzekering/premie-zorgverzekering', '"In 2027 is dit € 2.038. Dit is gemiddeld € 169,83 per maand."'],
    verplicht: ['Rijksoverheid: ben ik verplicht een zorgverzekering af te sluiten', 'https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/ben-ik-verplicht-een-zorgverzekering-af-te-sluiten', '"U betaalt premie vanaf de 1e maand nadat uw kind 18 jaar is geworden. Ook geldt vanaf dat moment het eigen risico en kan uw kind zorgtoeslag aanvragen."'],
    er: ['Rijksoverheid: wanneer betaal ik eigen risico', 'https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/eigen-risico-zorgverzekering', '"Vanaf 2027 is dat € 400." Geen eigen risico: "huisartsenzorg (waaronder de huisartsenpost)". "Bij de zorgverzekeraar kunt u een betalingsregeling afspreken en het eigen risico in termijnen betalen."'],
    mis: ['Rijksoverheid: misverstanden zorgverzekering', 'https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/misverstanden-zorgverzekering', '"Een behandeling bij de spoedeisende hulp valt voor iedereen vanaf 18 jaar onder het verplicht eigen risico."'],
    zvw: ['Zorgverzekeringswet art. 16, 19 en 22', 'https://wetten.overheid.nl/BWBR0018450/2026-01-01', 'Art. 16: geen premie tot de eerste dag van de maand na de maand waarin je 18 wordt. Art. 22: gaat de polis in de loop van het jaar in, dan geldt een deel van het eigen risico, naar het aantal dagen.'],
    digid: ['DigiD: DigiD aanvragen', 'https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen', 'Nodig: burgerservicenummer (BSN), adres waarop je staat ingeschreven, (mobiele) telefoon. "Binnen 5 werkdagen ontvangt u een brief met een activeringscode."'],
    leeftijd: ['DigiD: DigiD is persoonlijk vanaf 14 jaar', 'https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen', '"DigiD is vanaf 14 jaar en ouder namelijk strikt persoonlijk."'],
    bsn: ['Rijksoverheid: waar staat mijn BSN op mijn ID-kaart', 'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/privacy-en-persoonsgegevens/waar-vind-ik-mijn-burgerservicenummer-bsn-op-mijn-identiteitskaart-id-kaart', '"Uw burgerservicenummer (bsn) staat op de achterkant van uw identiteitskaart."'],
    activeer: ['DigiD: DigiD activeren', 'https://www.digid.nl/aanvragen-en-activeren/digid-activeren', '"Let op, activeer uw DigiD binnen 21 dagen, anders moet u opnieuw een DigiD aanvragen."'],
    vals: ['DigiD: herken een vals bericht', 'https://www.digid.nl/veiligheid/herken-een-vals-bericht', '"Let op, DigiD stuurt u nooit berichten met een link of QR-code." "medewerkers van DigiD vragen u nooit om uw inloggegevens." Kenmerk: "Boodschap die angstig maakt."']
  };
  // Zorgtoeslag 2027 per maand, zonder toeslagpartner: [inkomen tot en met, bedrag] (bron hoeveel)
  const TABEL = [[30500, 140], [31000, 139], [31500, 134], [32000, 128], [32500, 122], [33000, 116], [33500, 111], [34000, 105], [34500, 99], [35000, 93], [35500, 88], [36000, 82], [36500, 76], [37000, 70], [37500, 65], [38000, 59], [38500, 53], [39000, 48], [39500, 42], [40000, 36], [40500, 30], [41000, 25], [41500, 19], [42000, 13], [42500, 7], [43000, 2]];
  const toeslag = ink => { const r = TABEL.find(([t]) => ink <= t); return r ? r[1] : 0; };

  // Minuutplan van het bord: [fase, start in seconden, kort, wat]. De tijd van een fase = de start van de volgende.
  const PLAN = [
    ['intro', 0, 'Intro', 'Het bord vertelt wie Noa is. Laptops gaan aan.'],
    ['laptops', 70, 'Laptops', 'Tweetallen, adres typen, rollen kiezen.'],
    ['gok1', 210, 'Gok 1', 'Elk tweetal gokt op de laptop: zeker of gok.'],
    ['brief1', 260, 'Kijk 1', 'De brief: premie, zorgtoeslag, DigiD.'],
    ['mis1', 330, 'Missie 1', 'De brief lezen, de tijdlijn leggen, kiezen voor Noa.'],
    ['kies1', 570, 'Handen 1', 'Wie koos wat? Een tweetal zegt waarom.'],
    ['gok2', 600, 'Gok 2', 'Rollen wisselen.'],
    ['brief2', 645, 'Kijk 2', 'Het voorschot.'],
    ['mis2', 715, 'Missie 2', "Noa's april bouwen, de wijzer van Bilal, kiezen voor Noa."],
    ['kies2', 985, 'Handen 2', 'Wie koos wat? Een tweetal zegt waarom.'],
    ['gok3', 1015, 'Gok 3', 'Rollen wisselen.'],
    ['brief3', 1060, 'Kijk 3', 'Eigen risico en een nepbericht.'],
    ['mis3', 1130, 'Missie 3', 'Vegen, rekenen, het nepbericht, kiezen voor Noa.'],
    ['kies3', 1400, 'Handen 3', 'Wie koos wat? Een tweetal zegt waarom.'],
    ['doe', 1430, 'Doe het nu', 'Telefoons op tafel. Drie routes, even zwaar.'],
    ['deur', 1970, 'De deur', 'De code uit de missies opent de eindbaas.'],
    ['boss', 2030, 'Eindbaas', 'De klas tegen de Papierberg. Laatste 45 seconden dubbel.'],
    ['klappen', 2180, 'Klappen', 'Per rij optellen: een getal per rij.'],
    ['terug', 2260, 'Terugblik', 'Drie vragen over Yusuf.'],
    ['thuis', 2440, 'Thuis', 'De vraag voor vanavond.'],
    ['einde', 2550, 'Einde', 'Tweeënhalve minuut speling.']
  ];
  const EIND = 2700;
  const MISSEC = [240, 270, 270], DOESEC = 540, BOSSEC = 150, DUBBEL = 45;

  const NOA = { naam: 'Noa', leeftijd: 17, jarig: 'vrijdag 12 maart 2027' };
  const DOELEN = ['Je weet vanaf welke maand je premie betaalt.', 'Je weet hoe je zelf zorgtoeslag aanvraagt, en waarom op tijd.', 'Je rekent uit wat je bij zorg zelf betaalt.', 'Je herkent een nepbericht van DigiD.'];

  // De drie gokken: vooraf, per tweetal, met zeker of gok. right = index.
  const GOK = [
    { id: 'g1', q: 'Noa wordt op 12 maart 18. Vanaf wanneer moet er premie betaald worden voor Noa?', a: ['12 maart, op de verjaardag', '1 april, de maand erna', '1 januari 2028, het jaar erna'], right: 1,
      ja: 'Premie gaat in op de eerste dag van de maand na je 18e verjaardag. Voor Noa: 1 april.', zeker: 'Je was zeker, maar het is niet de verjaardag zelf en ook niet het nieuwe jaar. Het is de eerste dag van de maand erna: 1 april.', _bron: ['verplicht', 'zvw'] },
    { id: 'g2', q: 'Bilal (20) krijgt elke maand € 140 zorgtoeslag. Hij gaat veel meer verdienen en zegt niets. Wat gebeurt er?', a: ['Niets, hij mag het houden', 'Later moet hij een deel terugbetalen', 'Zijn baas geeft het door'], right: 1,
      ja: 'Zorgtoeslag is een voorschot. Verdien je meer dan je schatte? Dan betaal je later terug wat te veel was.', zeker: 'Je was zeker, maar niemand geeft het voor Bilal door. Zorgtoeslag is een voorschot: wat te veel was, betaal je later terug.', _bron: ['terug', 'voorschot', 'wijz'] },
    { id: 'g3', q: 'Noa valt met de fiets. Eerst naar de huisarts, daarna naar het ziekenhuis. Waarvoor betaalt Noa eigen risico?', a: ['Voor allebei', 'Alleen voor het ziekenhuis', 'Voor geen van beide, Noa is verzekerd'], right: 1,
      ja: 'Voor de huisarts betaal je geen eigen risico. Voor het ziekenhuis meestal wel.', zeker: 'Je was zeker, maar de huisarts en het ziekenhuis zijn niet gelijk. De huisarts kost geen eigen risico, het ziekenhuis meestal wel.', _bron: ['er', 'mis'] }
  ];

  // De drie briefings op het bord: scenes van 60 tot 75 seconden samen. s = seconden, k = beeld, h = kop, x = zin.
  const BRIEF = [
    { titel: 'De brief', scenes: [
      { s: 6, k: 'brief', h: 'Maandag 15 februari.', x: 'Er ligt een brief voor Noa.' },
      { s: 12, k: 'kalender', h: 'Het is 1 april.', x: 'Premie betaal je vanaf de maand na je 18e verjaardag.' },
      { s: 10, k: 'bedrag', n: '€ 170', h: 'Premie', x: 'Zoveel kost een zorgverzekering in 2027 gemiddeld per maand.' },
      { s: 11, k: 'bedrag', n: '€ 140', y: 1, h: 'Zorgtoeslag', x: 'Zoveel kan Noa per maand terugkrijgen. Maar niet vanzelf.' },
      { s: 13, k: 'stappen', h: 'Zelf regelen, in deze volgorde', rij: [['1', 'DigiD', 'code per brief, binnen 5 werkdagen'], ['2', 'Verzekering', 'die moet er eerst zijn'], ['3', 'Zorgtoeslag', 'in Mijn toeslagen, met DigiD']] },
      { s: 11, k: 'kalender2', h: 'Vraag je het aan voor 1 maart?', x: 'Dan komt het eerste geld al rond 20 maart. Later aanvragen: later geld.' },
      { s: 9, k: 'mee', h: 'Dit neem je mee', rij: ['Premie: vanaf de maand na je 18e verjaardag.', 'Zorgtoeslag: vraag je zelf aan.', 'Eerst DigiD, dan de rest.'] }], _bron: ['verplicht', 'premie', 'hoeveel', 'meerder', 'digid', 'mijn'] },
    { titel: 'Het voorschot', scenes: [
      { s: 9, k: 'bedrag', n: '€ 696', h: 'Terugbetalen', x: 'Bilal kreeg een jaar lang € 140 per maand. Toen kwam deze brief.' },
      { s: 11, k: 'tekst', h: 'Zorgtoeslag is een voorschot.', x: 'Je krijgt het vooraf. Het bedrag hangt af van een schatting: jouw inkomen dit jaar.' },
      { s: 13, k: 'staven', h: 'Meer inkomen, minder toeslag', x: 'Tot € 30.500 per jaar: € 140 per maand. Boven € 43.017: niets.' },
      { s: 10, k: 'tekst', h: 'Na het jaar telt je echte inkomen.', x: 'Was dat hoger dan je schatting? Dan betaal je het verschil terug.' },
      { s: 11, k: 'stappen', h: 'Verandert je inkomen?', rij: [['1', 'Meteen', 'uiterlijk binnen 4 weken'], ['2', 'Zelf', 'je baas doet dit niet'], ['3', 'Mijn toeslagen', 'geef je nieuwe schatting door']] },
      { s: 7, k: 'tekst', h: 'Zet het geld apart.', x: 'Het is voor je premie, niet voor een jas.' },
      { s: 9, k: 'mee', h: 'Dit neem je mee', rij: ['Zorgtoeslag is een voorschot.', 'Meer verdienen? Meteen doorgeven.', 'Zelf doen, in Mijn toeslagen.'] }], _bron: ['voorschot', 'terug', 'hoeveel', 'kan', 'wijz'] },
    { titel: 'De val', scenes: [
      { s: 9, k: 'val', h: 'Zaterdag 3 april. Noa valt met de fiets.', x: 'Drie weken later komt er een rekening: € 280.' },
      { s: 11, k: 'tweedeur', h: 'Wat kost eigen risico?', l: ['Huisarts', 'ook de huisartsenpost', 'geen eigen risico'], r: ['Ziekenhuis', 'ook spoedeisende hulp', 'meestal wel eigen risico'] },
      { s: 13, k: 'bedrag', n: '€ 400', h: 'Eigen risico in 2027', x: 'Hooguit dit bedrag per jaar betaal je zelf. De rest betaalt je verzekeraar.' },
      { s: 8, k: 'tekst', h: 'Te veel in één keer?', x: 'Bel je verzekeraar. Je kunt in delen betalen.' },
      { s: 8, k: 'nep', h: 'En dan trilt de telefoon.', x: 'DigiD: uw account wordt vandaag geblokkeerd. Klik hier.' },
      { s: 12, k: 'tekst', h: 'DigiD stuurt nooit een link of QR-code.', x: 'Klik niet. Typ zelf digid.nl. Geef nooit je wachtwoord.' },
      { s: 9, k: 'mee', h: 'Dit neem je mee', rij: ['Huisarts: geen eigen risico.', 'Ziekenhuis: hooguit € 400 per jaar zelf, in 2027.', 'DigiD stuurt nooit een link of QR-code.'] }], _bron: ['er', 'mis', 'vals'] }
  ];
  return { BRON, TABEL, toeslag, PLAN, EIND, MISSEC, DOESEC, BOSSEC, DUBBEL, NOA, DOELEN, GOK, BRIEF, CODE: '4103', BERG: 26, NOOD: [181, 182, 183], VERSIE: 'klaar-voor-18-s1-concept-0.1', URL: 'ollie0409.github.io/escape18/klaar-voor-18/sessie-1/' };
})();
