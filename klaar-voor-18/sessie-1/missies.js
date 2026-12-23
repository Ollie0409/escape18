// De drie missies, de eindbaas en de terugblik van sessie 1 (concept). Elk feit: sleutel in KV18.BRON (data.js).
'use strict';
Object.assign(window.KV18, {
  MISSIES: [
    { titel: 'De brief van Wadlicht', kort: ['Lees de brief', 'Leg de tijdlijn', 'Kies voor Noa'], stappen: [
      { id: 'brief', vorm: 'tikzin', kop: 'Lees de brief van Noa', van: 'Zorgverzekeraar Wadlicht', datum: '15 februari 2027',
        zinnen: [['a', 'Beste Noa, op 12 maart word je 18.'], ['b', 'Tot en met maart kost je zorgverzekering niets.'], ['c', 'Vanaf 1 april betaal je € 150 per maand.'], ['d', 'Je krijgt dan een eigen polis bij ons.'], ['e', 'Zorgtoeslag regelen wij niet. Die vraag je zelf aan bij Dienst Toeslagen.'], ['f', 'Vragen? Bel ons op een werkdag.']],
        vragen: [
          { q: 'Tik op de zin: vanaf wanneer kost het Noa geld?', goed: 'c', waarom: 'Vanaf 1 april. Dat is de maand na de verjaardag.', fout: 'Zoek de zin met een datum én een bedrag.' },
          { q: 'Tik op de zin: wat moet Noa zelf regelen?', goed: 'e', waarom: 'Zorgtoeslag gaat niet vanzelf. Ook je verzekeraar doet het niet voor je.', fout: 'Zoek de zin met het woord zelf.' }], _bron: ['verplicht', 'hoe'] },
      { id: 'lijn', vorm: 'lijn', kop: 'Leg de maand van Noa op volgorde', uitleg: 'Tik op een datum. De kaart met ▶ gaat daarheen.',
        rows: [['digid', 'DigiD aanvragen'], ['premie', 'Eerste premie betalen'], ['code', 'Code uit de DigiD-brief invullen'], ['geld', 'Eerste zorgtoeslag op de rekening'], ['aanvraag', 'Zorgtoeslag aanvragen']],
        buckets: [['p1', 'ma 15 februari'], ['p2', 'ma 22 februari'], ['p3', 'vr 26 februari'], ['p4', 'rond 20 maart'], ['p5', 'do 1 april']],
        correct: { digid: 'p1', code: 'p2', aanvraag: 'p3', geld: 'p4', premie: 'p5' },
        waarom: { digid: 'DigiD komt eerst: de code komt per brief.', code: 'De brief van DigiD komt binnen 5 werkdagen.', aanvraag: 'Aanvragen kan pas als DigiD werkt. Doe het voor 1 maart.', geld: 'Wie voor 1 maart aanvraagt, krijgt rond 20 maart het eerste geld.', premie: 'De eerste premie is op 1 april, de maand na de verjaardag.' },
        goed: 'DigiD, code, aanvragen. Dan is het geld er vóór de eerste premie.', _bron: ['digid', 'meerder', 'verplicht'] },
      { id: 'keus1', vorm: 'keus', nr: 1, kop: 'Maandagavond, 15 februari', verhaal: 'Noa heeft nog geen DigiD. En morgen is er een toets.', vraag: 'Wat doet Noa?',
        opties: [['a', 'Vanavond DigiD aanvragen', 'Kost leertijd voor de toets.'], ['c', 'Zaterdag, samen met iemand die het kent', 'Net op tijd, als alles goed gaat.'], ['b', 'Eerst de toetsweek, daarna DigiD: 1 maart', 'Nu rust in het hoofd.']],
        gevolg: { a: ['Op 22 februari is de code er. Op 26 februari vraagt Noa zorgtoeslag aan.', 'Rond 20 maart: + € 140. Dat is vóór de eerste premie.'], c: ['De brief komt op vrijdag 26 februari. Zaterdag vraagt Noa zorgtoeslag aan. Net voor 1 maart.', 'Rond 20 maart: + € 140. Het was wel spannend.'], b: ['De code komt op 8 maart. Dan pas kan Noa zorgtoeslag aanvragen.', 'Het geld komt later. Op 1 april moet Noa € 150 zelf voorschieten.'] }, _bron: ['digid', 'meerder'] }],
      turbo: { id: 't1', vorm: 'chat', kop: 'De groepsapp van Noa', berichten: [
        { wie: 'Yusuf', wat: 'Ik heb geen bijbaan. Moet ik straks ook premie betalen?', opties: [['a', 'Nee, zonder loon betaal je niets.'], ['b', 'Ja, vanaf de maand na je 18e. Vraag ook zorgtoeslag aan.'], ['c', 'Alleen als je gaat studeren.']], goed: 'b', waarom: 'Premie hangt niet af van werk of studie. Zorgtoeslag kan ook zonder loon.' },
        { wie: 'Mila', wat: 'Mijn moeder betaalt mijn premie. Heb ik dan recht op zorgtoeslag?', opties: [['a', 'Ja, dat kan ook dan. Je vraagt het zelf aan.'], ['b', 'Nee, dan krijgt je moeder het.'], ['c', 'Nee, alleen wie zelf betaalt.']], goed: 'a', waarom: 'Ook als je ouders de premie betalen, kun je zorgtoeslag krijgen.' },
        { wie: 'Sem', wat: 'Ik word op 28 februari 18. Vóór welke dag vraag ik zorgtoeslag aan, als ik snel geld wil?', opties: [['a', 'Vóór 1 februari'], ['b', 'Vóór 28 februari'], ['c', 'Vóór 1 april']], goed: 'a', waarom: 'Vóór de 1e van de maand waarin je 18 wordt. Dan komt het rond 20 februari.' },
        { wie: 'Yusuf', wat: 'Reken even mee. Ik word 18 op 20 mei. Hoeveel zorgtoeslag kan ik in 2027 krijgen, met € 140 per maand?', opties: [['a', '8 maanden: € 1.120'], ['b', '7 maanden: € 980'], ['c', '12 maanden: € 1.680']], goed: 'b', waarom: 'Juni tot en met december is 7 maanden. 7 keer € 140 is € 980.' }], _bron: ['meerder', 'verplicht', 'hoeveel'] } },
    { titel: "Noa's april", kort: ['Weet je nog?', "Bouw Noa's april", 'De wijzer van Bilal', 'Kies voor Noa'], stappen: [
      { id: 'terug2', vorm: 'terugdenk', kop: 'Weet je nog?', q: 'Yusuf wordt op 20 mei 18. Vanaf wanneer moet er premie betaald worden?', opties: [['a', '20 mei'], ['b', '1 juni'], ['c', '1 januari']], goed: 'b', waarom: 'De eerste dag van de maand na de verjaardag: 1 juni.', _bron: ['verplicht', 'zvw'] },
      { id: 'budget', vorm: 'budget', kop: "Bouw Noa's april", uitleg: 'Tik op een kaart. Kies daarna het vak.',
        vakken: [['in', 'Komt binnen'], ['uit', 'Gaat eraf'], ['niet', 'Niet in april']],
        kaarten: [['loon', 'Loon van de bijbaan', 260, 'in', 'Loon komt binnen.'], ['premie', 'Zorgpremie', 150, 'uit', 'Premie gaat er elke maand af, vanaf april.'], ['toeslag', 'Zorgtoeslag', 140, 'in', 'Zorgtoeslag komt binnen, elke maand.'], ['leven', 'Telefoon, eten, uitgaan', 240, 'uit', 'Dat geeft Noa uit.'], ['er', 'Eigen risico', 400, 'niet', 'Eigen risico is geen maandbedrag. Je betaalt het pas als je zorg gebruikt.']],
        goed: 'Noa houdt € 10 over. Zonder zorgtoeslag komt Noa € 130 tekort.', _bron: ['hoeveel', 'er'] },
      { id: 'wijzer', vorm: 'wijzer', kop: 'De wijzer van Bilal', uitleg: 'Bilal dacht: ik verdien dit jaar € 29.000. Nu krijgt hij meer uren. Het wordt € 36.000.', vraag: 'Zet de wijzer op zijn nieuwe schatting.', min: 26000, max: 46000, step: 500, start: 29000, answer: 36000,
        goed: 'Bij € 36.000 hoort € 82 per maand. Bilal krijgt nu € 140.', fout: 'Lees het verhaal nog eens. Welk bedrag wordt het?',
        door: { q: 'Bilal geeft niets door. Hij krijgt elke maand € 58 te veel. Wat betaalt hij na een jaar ongeveer terug?', opties: [['a', '€ 58'], ['b', '€ 700'], ['c', '€ 1.700']], goed: 'b', waarom: '12 keer € 58 is € 696. Geeft hij het meteen door, dan voorkomt hij dat.' }, _bron: ['hoeveel', 'terug', 'wijz', 'proef'] },
      { id: 'keus2', vorm: 'keus', nr: 2, kop: 'Zondag 21 maart', verhaal: { op: 'Er staat € 140 zorgtoeslag op de rekening. En Noa ziet een jas van € 95.', laat: 'Er is nog geen zorgtoeslag. En Noa ziet een jas van € 95.' }, vraag: 'Wat doet Noa?',
        opties: [['a', 'Geld apart zetten voor de premie', 'De jas kan wachten.'], ['b', 'De jas kopen', 'Donderdag komt het loon.'], ['c', 'Thuis bespreken: wie betaalt wat?', 'Een lastig gesprek, wel duidelijk.']],
        gevolg: { a: ['Op 1 april gaat de premie eraf. Noa had het geld klaar.'], b: { op: ['Op 1 april lukt de premie. Er blijft weinig over.'], laat: ['Op 1 april staat er te weinig op de rekening. De premie lukt niet.', 'Wadlicht stuurt een herinnering.'] }, c: ['Nu weet iedereen thuis: Noa betaalt vanaf 1 april zelf de premie.', 'Er is geen ruzie over geld meer in april.'] }, _bron: ['verplicht'] }],
      turbo: { id: 't2', vorm: 'chat', kop: 'De groepsapp van Noa', berichten: [
        { wie: 'Mila', wat: 'Iemand wil voor € 25 mijn zorgtoeslag regelen. Hij vraagt mijn DigiD.', opties: [['a', 'Doen, dat scheelt werk.'], ['b', 'Niet doen. Zelf aanvragen is gratis en je DigiD is alleen van jou.'], ['c', 'Alleen je wachtwoord geven, niet je naam.']], goed: 'b', waarom: 'Aanvragen doe je zelf, gratis. Je DigiD geef je nooit aan een ander.' },
        { wie: 'Sem', wat: 'Ik ga studeren en minder werken. Moet ik dat doorgeven?', opties: [['a', 'Nee, minder verdienen telt niet.'], ['b', 'Nee, de school doet dat.'], ['c', 'Ja, geef je nieuwe schatting door in Mijn toeslagen.']], goed: 'c', waarom: 'Elke verandering van je inkomen geef je door. Ook als je minder verdient.' },
        { wie: 'Bilal', wat: 'Stel: ik geef het pas na 6 maanden door. Hoeveel kreeg ik dan te veel? Het is € 58 per maand.', opties: [['a', '€ 58'], ['b', '€ 696'], ['c', '€ 348']], goed: 'c', waarom: '6 keer € 58 is € 348. Meteen doorgeven scheelt dus veel.' },
        { wie: 'Sem', wat: 'Mijn premie is € 165. Ik krijg € 140 zorgtoeslag. Wat kost de verzekering mij in een heel jaar?', opties: [['a', '€ 300'], ['b', '€ 1.980'], ['c', '€ 25']], goed: 'a', waarom: '€ 165 min € 140 is € 25 per maand. 12 keer € 25 is € 300.' }], _bron: ['wijz', 'digid', 'hoe'] } },
    { titel: 'De val', kort: ['Weet je nog?', 'Veeg 5 kaarten', 'De rekening van Dani', 'Het nepbericht', 'Kies voor Noa'], stappen: [
      { id: 'terug3', vorm: 'terugdenk', kop: 'Weet je nog?', q: 'Mila krijgt zorgtoeslag. In mei gaat ze veel meer werken. Wat doet ze?', opties: [['a', 'Wachten tot het nieuwe jaar'], ['b', 'Meteen doorgeven in Mijn toeslagen'], ['c', 'Haar baas vragen het door te geven']], goed: 'b', waarom: 'Zorgtoeslag is een voorschot. Meteen doorgeven voorkomt terugbetalen.', _bron: ['wijz', 'terug'] },
      { id: 'veeg', vorm: 'veeg', kop: 'Telt het mee voor het eigen risico?', links: ['nee', 'Telt niet mee'], rechts: ['ja', 'Telt wel mee'],
        kaarten: [['v1', 'De huisarts kijkt naar Noa’s pols.', 'nee', 'Voor de huisarts betaal je geen eigen risico.'], ['v2', 'Een foto en gips in het ziekenhuis.', 'ja', 'Ziekenhuis: meestal wel eigen risico.'], ['v3', 'De premie van € 150 per maand.', 'nee', 'Premie betaal je altijd. Eigen risico alleen als je zorg gebruikt.'], ['v4', 'Een behandeling op de spoedeisende hulp.', 'ja', 'De spoedeisende hulp telt mee vanaf 18 jaar.'], ['v5', 'In het weekend naar de huisartsenpost.', 'nee', 'De huisartsenpost is ook huisartsenzorg: geen eigen risico.']], _bron: ['er', 'mis'] },
      { id: 'dani', vorm: 'bedrag', kop: 'De rekening van Dani', uitleg: 'Dani is 19 en heel 2027 verzekerd. Het ziekenhuis kost € 260 en later € 290. Samen € 550.', vraag: 'Hoeveel betaalt Dani zelf?', min: 0, max: 600, step: 50, start: 100, answer: 400, goed: 'Hooguit € 400 per jaar. De laatste € 150 betaalt de verzekeraar.', fout: 'Denk aan het hoogste bedrag per jaar. Dat was op het bord.', _bron: ['er'] },
      { id: 'nep', vorm: 'nep', kop: 'De telefoon van Noa trilt', uitleg: 'Tik op de 3 signalen dat dit nep is.',
        delen: [['n1', 'Aan: Noa', false, 'Een naam zegt niets. Die kan iemand opzoeken.'], ['n2', 'Uw DigiD wordt vandaag nog geblokkeerd.', true, 'Haast en angst'], ['n3', 'Klik op deze link: digid-herstel.example', true, 'Een link. Die stuurt DigiD nooit.'], ['n4', 'Vul daar uw wachtwoord in.', true, 'Vraagt om je wachtwoord. Dat doet DigiD nooit.'], ['n5', 'Met vriendelijke groet, Servicedesk', false, 'Een nette groet kan iedereen typen.']],
        goed: 'Drie signalen: haast, een link en je wachtwoord. Niet klikken. Typ zelf digid.nl.', _bron: ['vals'] },
      { id: 'keus3', vorm: 'keus', nr: 3, kop: 'Dinsdag 27 april', verhaal: 'De rekening van het ziekenhuis is er: € 280 eigen risico. Op 1 mei gaan er ook premie en vaste kosten af.', vraag: 'Wat doet Noa?',
        opties: [['a', 'In één keer betalen', 'Dan is het klaar.'], ['b', 'Wadlicht bellen: in 4 delen van € 70', 'Even bellen, duurt langer.'], ['c', 'Laten liggen', 'Nu even geen zin in.']],
        gevolg: { a: ['De rekening is klaar. Maar op 1 mei komt Noa geld tekort.'], b: ['Noa betaalt nu € 70. De rest volgt per maand.', 'Op 1 mei is er genoeg voor de premie, of bijna.'], c: ['Op 1 mei lijkt er genoeg te zijn. Maar de € 280 staat nog open.', 'Er komt een herinnering.'] }, _bron: ['er'] }],
      turbo: { id: 't3', vorm: 'chat', kop: 'De groepsapp van Noa', berichten: [
        { wie: 'Sem', wat: 'Ik kreeg een nette mail van DigiD met een QR-code. Geen taalfout te zien. Echt?', opties: [['a', 'Ja, want er staan geen fouten in.'], ['b', 'Nee. DigiD stuurt nooit een link of QR-code.'], ['c', 'Scan hem even, dan weet je het.']], goed: 'b', waarom: 'Een nette tekst zegt niets. De QR-code is het signaal.' },
        { wie: 'Yusuf', wat: 'Ik ben nog 17 en moet in april naar het ziekenhuis. Betaal ik eigen risico?', opties: [['a', 'Nee, onder de 18 niet.'], ['b', 'Ja, iedereen betaalt € 400.'], ['c', 'Alleen de helft.']], goed: 'a', waarom: 'Eigen risico begint in de maand na je 18e verjaardag.' },
        { wie: 'Dani', wat: 'Ik betaalde dit jaar al € 350 eigen risico. Nu kost het ziekenhuis weer € 200. Wat betaal ik nog zelf?', opties: [['a', '€ 200'], ['b', '€ 50'], ['c', '€ 0']], goed: 'b', waarom: 'Hooguit € 400 per jaar. € 400 min € 350 is € 50.' },
        { wie: 'Mila', wat: 'Mijn broer (20) ging dit jaar 3 keer naar de huisarts en 1 keer naar het ziekenhuis voor € 120. Zijn eigen risico?', opties: [['a', '€ 400'], ['b', '€ 0'], ['c', '€ 120']], goed: 'c', waarom: 'Alleen het ziekenhuis telt mee: € 120.' }], _bron: ['vals', 'verplicht', 'mis'] } }
  ],
  // De deur van de eindbaas: drie cijfers die je uit de missies weet. Samen de code 4103.
  DEUR: [
    { q: 'Het nummer van de maand van Noa’s eerste premie', hint: 'De maand na maart.', goed: '4', max: 12 },
    { q: 'Premie € 150, zorgtoeslag € 140. Hoeveel euro betaalt Noa zelf?', hint: 'Reken: 150 min 140.', goed: '10', max: 20 },
    { q: 'Hoeveel signalen had het nepbericht?', hint: 'Haast, een link en je wachtwoord.', goed: '3', max: 5 }
  ],
  // De eindbaas. v = veeg (links Niet waar, rechts Waar), k = kies. Vorm: [id, vorm, tekst, goed, uitleg, opties, gok-thema, bron]
  BOSS: [
    ['b1', 'v', 'Zorgtoeslag krijg je vanzelf als je 18 wordt.', 'nee', 'Je vraagt zorgtoeslag zelf aan.', 0, 0, 'hoe'],
    ['b2', 'k', 'Dani wordt op 3 september 18. Eerste premie?', 'b', '1 oktober: de maand erna.', [['a', '3 september'], ['b', '1 oktober'], ['c', '1 januari']], 1, 'verplicht'],
    ['b3', 'v', 'Voor de huisarts betaal je eigen risico.', 'nee', 'Huisarts: geen eigen risico.', 0, 3, 'er'],
    ['b4', 'k', 'Wat regel je het eerst?', 'a', 'Eerst DigiD. Daarmee log je in.', [['a', 'DigiD'], ['b', 'Zorgtoeslag'], ['c', 'Een jas']], 0, 'mijn'],
    ['b5', 'v', 'Zorgtoeslag is een voorschot.', 'ja', 'Ja. Het bedrag kan later veranderen.', 0, 2, 'voorschot'],
    ['b6', 'k', 'Een sms van DigiD met een link. Wat doe je?', 'c', 'Niet klikken. Typ zelf digid.nl.', [['a', 'Snel klikken'], ['b', 'Terugsturen'], ['c', 'Niet klikken']], 0, 'vals'],
    ['b7', 'v', 'Ook als je ouders de premie betalen, kun je zorgtoeslag krijgen.', 'ja', 'Klopt. Je vraagt het zelf aan.', 0, 0, 'meerder'],
    ['b8', 'k', 'Hoeveel is het verplicht eigen risico in 2027?', 'b', '€ 400 per jaar.', [['a', '€ 170'], ['b', '€ 400'], ['c', '€ 1.260']], 3, 'er'],
    ['b9', 'v', 'Je baas geeft een hoger inkomen door aan Dienst Toeslagen.', 'nee', 'Dat doe je zelf, meteen.', 0, 2, 'wijz'],
    ['b10', 'k', 'De DigiD-code komt...', 'a', 'Per brief, binnen 5 werkdagen.', [['a', 'per brief'], ['b', 'meteen per mail'], ['c', 'via school']], 0, 'digid'],
    ['b11', 'v', 'Op je 18e verjaardag zelf begint de premie.', 'nee', 'Pas op de 1e van de maand erna.', 0, 1, 'verplicht'],
    ['b12', 'k', 'Premie of eigen risico: wat betaal je elke maand?', 'a', 'Premie. Eigen risico alleen bij zorg.', [['a', 'Premie'], ['b', 'Eigen risico'], ['c', 'Allebei']], 3, 'er'],
    ['b13', 'v', 'Spoedeisende hulp telt mee voor het eigen risico, vanaf 18.', 'ja', 'Klopt. Het is zorg in het ziekenhuis.', 0, 3, 'mis'],
    ['b14', 'k', 'Sara vraagt te laat zorgtoeslag aan. Wat gebeurt er met de gemiste maanden?', 'b', 'Die krijgt ze later in één keer.', [['a', 'Die is ze kwijt'], ['b', 'Die komen later in één keer'], ['c', 'Die krijgt haar vader']], 0, 'meerder'],
    ['b15', 'v', 'DigiD belt om je wachtwoord te controleren. Dat is echt.', 'nee', 'DigiD vraagt nooit om je inloggegevens.', 0, 0, 'vals'],
    ['b16', 'k', 'Een rekening is te hoog voor één keer. Wat kan?', 'c', 'Vraag je verzekeraar om in delen te betalen.', [['a', 'Laten liggen'], ['b', 'Weggooien'], ['c', 'In delen betalen']], 0, 'er'],
    ['b17', 'v', 'Meer verdienen dan je schatte? Dan kun je moeten terugbetalen.', 'ja', 'Klopt. Geef het meteen door.', 0, 2, 'terug'],
    ['b18', 'k', 'Je bent heel 2027 verzekerd. Het ziekenhuis kost € 300. Wat betaal je zelf?', 'b', '€ 300. Je zit nog onder de € 400.', [['a', '€ 0'], ['b', '€ 300'], ['c', '€ 400']], 3, 'er'],
    ['b19', 'v', 'Zonder bijbaan hoef je geen premie te betalen.', 'nee', 'Premie hangt niet af van werk.', 0, 1, 'verplicht'],
    ['b20', 'k', 'DigiD aangevraagd. Binnen hoeveel dagen activeer je?', 'b', 'Binnen 21 dagen, anders begin je opnieuw.', [['a', '5 dagen'], ['b', '21 dagen'], ['c', '100 dagen']], 0, 'activeer'],
    ['b21', 'v', 'Een bericht zonder taalfouten is altijd echt.', 'nee', 'Kijk naar de link, de haast en de vraag om gegevens.', 0, 0, 'vals'],
    ['b22', 'k', 'Waar vraag je zorgtoeslag aan?', 'a', 'In Mijn toeslagen, bij Dienst Toeslagen.', [['a', 'Mijn toeslagen'], ['b', 'Bij je verzekeraar'], ['c', 'Bij de huisarts']], 0, 'hoe'],
    ['b23', 'v', 'Onder de 18 betaal je geen eigen risico.', 'ja', 'Klopt. Het begint na je 18e.', 0, 3, 'mis'],
    ['b24', 'k', 'Lina wordt op 30 juni 18. Eerste zorgtoeslag voor de maand...', 'b', 'Juli: de maand na de verjaardag.', [['a', 'juni'], ['b', 'juli'], ['c', 'december']], 1, 'meerder']
  ],
  RANG: [[85, 'Goud', 'Meesterregelaar'], [60, 'Zilver', 'Regelaar'], [0, 'Brons', 'Doorzetter']],
  // De terugblik: nieuwe naam, nieuwe maand. thema = de gok waar de vraag bij hoort.
  TERUG: [
    { id: 'r1', thema: 1, q: 'Yusuf wordt op 20 mei 18. Hij heeft geen bijbaan. Wat klopt?', a: ['Hij betaalt pas premie als hij werk heeft', 'Vanaf 1 juni is er premie, en hij kan zorgtoeslag krijgen', 'Zijn premie begint op 20 mei'], right: 1, ja: 'De maand na je 18e verjaardag. Met of zonder werk.', _bron: ['verplicht', 'meerder'] },
    { id: 'r2', thema: 2, q: 'Yusuf krijgt in september een baan en verdient ineens veel meer. Wat doet hij met zijn zorgtoeslag?', a: ['Niets. Dat rekent de baas uit', 'Wachten op een brief', 'Meteen zijn nieuwe schatting doorgeven'], right: 2, ja: 'Zelf doorgeven, in Mijn toeslagen. Uiterlijk binnen 4 weken.', _bron: ['wijz'] },
    { id: 'r3', thema: 3, q: 'In oktober moet Yusuf naar het ziekenhuis: € 180. Een week later naar de huisarts. Waarvoor betaalt hij eigen risico?', a: ['Alleen het ziekenhuis', 'Alleen de huisarts', 'Allebei'], right: 0, ja: 'Huisarts: geen eigen risico. Ziekenhuis: meestal wel.', _bron: ['er'] }
  ],
  LAATSTE: { q: 'Wie vraagt jouw zorgtoeslag aan?', a: 'Ik zelf!' },
  THUIS: { vraag: 'Wie betaalt mijn premie vanaf de maand na mijn 18e verjaardag?', stappen: ['Stel de vraag vanavond.', 'Zoek samen de laatste brief van je zorgverzekeraar.', 'Zet de maand in je telefoon.'] }
});
