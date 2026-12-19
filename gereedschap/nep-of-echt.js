/* Escape 18, gereedschap: Nep of echt? Twaalf voorbeeldberichten. Alles draait in de browser; er wordt niets opgeslagen of verstuurd.
   De afzenders van de nepberichten zijn verzonnen (geen echte merken). Elke uitleg rust op een officiële bron (zie docs/gereedschap-bronnen.md).
   In de berichten markeert <s1>...</s1> (tot en met s3) de plek waar een signaal staat; na het antwoord krijgt die plek een nummer. */
(function () {
  'use strict';
  var SRC = {
    cjib: ['CJIB', 'https://www.cjib.nl/zoek-aliassen/spam'],
    digidVals: ['DigiD: Herken een vals bericht', 'https://www.digid.nl/veiligheid/herken-een-vals-bericht'],
    digidAanvragen: ['DigiD: DigiD aanvragen', 'https://www.digid.nl/aanvragen-en-activeren/digid-aanvragen'],
    bd: ['Belastingdienst: Valse berichten', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/contact/content/valse-whatsapp-berichten-sms-berichten-mails-apps-brieven-of-telefoontjes'],
    bdPost: ['Belastingdienst: Digitale post', 'https://www.belastingdienst.nl/wps/wcm/connect/nl/digitale-post/content/digitale-post-van-de-belastingdienst'],
    fhdApp: ['Fraudehelpdesk: WhatsAppbericht van een bekende', 'https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-whatsapp-bericht-van-een-bekende/'],
    fhdCent: ['Fraudehelpdesk: Betaalverzoek voor 1 cent', 'https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-betaalverzoek-voor-1-cent/'],
    vb: ['Veilig Bankieren (Nederlandse Vereniging van Banken)', 'https://www.veiligbankieren.nl/fraude/phishing/'],
    dnb: ['De Nederlandsche Bank', 'https://www.dnb.nl/betrouwbare-financiele-sector/tips-om-nepsites-verdachte-mails-en-telefoontjes-te-herkennen'],
    nvb: ['Nederlandse Vereniging van Banken: 7 op 10 jongeren onbekend met grote pakkans geldezels', 'https://www.nvb.nl/nieuws-en-verhalen/nvb-7-op-10-jongeren-onbekend-met-grote-pakkans-geldezels/'],
    om: ['Openbaar Ministerie: Themazitting met geldezels', 'https://www.om.nl/actueel/nieuws/2022/01/28/themazitting-met-geldezels-beste-mensen-trap-er-niet-in'],
    rijk: ['Rijksoverheid: Wat kan ik doen tegen phishing?', 'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/cybercrime-en-cybersecurity/phishing']
  };

  var M = [
    { kind: 'sms', fake: true, who: 'Boetepunt', whoSub: 'Sms', sit: 'Je krijgt een sms.',
      body: ['<s1>Laatste herinnering:</s1> uw verkeersboete van € 96,50 is nog niet betaald. <s2>Betaal vandaag</s2> via <s3><span class="msg-link">boetepunt-betalen.example/nu</span></s3>, <s2>anders volgt beslag.</s2>'], time: '09:14',
      why: [[1, 'Verkeersboetes int het CJIB. Het CJIB zegt zelf: krijg je een mail, sms of appje over niet betaalde bedragen bij het CJIB? Dan is die vals.', 'cjib'],
        [2, 'Het bericht maakt je bang en geeft je haast: vandaag betalen, anders beslag. Dat is een teken van een vals bericht.', 'digidVals'],
        [3, 'Klik nooit op een link in een bericht dat je niet vertrouwt.', 'rijk']] },

    { kind: 'mail', fake: false, who: 'DigiD', whoSub: '', sit: 'Je hebt net zelf de DigiD app geactiveerd op je telefoon. Een minuut later krijg je deze mail.',
      subject: 'Uw DigiD app is geactiveerd', to: 'jij',
      body: ['Beste heer of mevrouw,', '<s1>U heeft de DigiD app geactiveerd.</s1> Heeft u dit niet zelf gedaan? Neem dan contact op met DigiD.', 'Met vriendelijke groet,<br>DigiD'],
      why: [[1, 'DigiD stuurt automatisch een bericht als er iets in je account verandert, bijvoorbeeld als je de app activeert. Dat heb jij net gedaan.', 'digidVals'],
        [0, 'Er staat geen link en geen QR-code in. DigiD stuurt nooit berichten met een link of QR-code.', 'digidVals']] },

    { kind: 'mail', fake: false, who: 'DigiD', whoSub: '', sit: 'Je hebt net op de website van DigiD zelf een DigiD aangevraagd. Even later krijg je deze mail.',
      subject: 'Uw aanvraag voor DigiD', to: 'jij',
      body: ['Beste heer of mevrouw,', '<s1>Wij hebben uw aanvraag voor DigiD ontvangen.</s1>', '<s2>U krijgt binnen 5 werkdagen een brief met een activeringscode</s2> op het adres waar u staat ingeschreven.', 'Met vriendelijke groet,<br>DigiD'],
      why: [[1, 'DigiD stuurt automatisch een bericht als er iets in je account gebeurt, bijvoorbeeld bij een aanvraag. Jij hebt net zelf een aanvraag gedaan.', 'digidVals'],
        [2, 'Na je aanvraag stuurt DigiD binnen 5 werkdagen een brief met een activeringscode naar het adres waar je staat ingeschreven. De mail vraagt je niets te doen en er staat geen link in.', 'digidAanvragen']] },

    { kind: 'chat', fake: true, who: 'Onbekend nummer', whoSub: 'Chat-app', sit: 'Je krijgt een appje van een nummer dat je niet kent.',
      bubbles: [['Hoi, ik ben het, je zus! <s1>Mijn telefoon is kapot, dit is mijn nieuwe nummer.</s1> Wil je het oude nummer verwijderen?', '18:02'],
        ['<s2>Kun je snel € 480 voor me overmaken?</s2> Ik moet vandaag nog een rekening betalen en mijn bank-app doet het niet. Morgen krijg je het terug!', '18:03']],
      why: [[1, 'Oplichters sturen een appje uit naam van een bekende, vaak een familielid. Er staat in dat die persoon een nieuw nummer heeft en dat je het oude nummer kunt verwijderen.', 'fhdApp'],
        [2, 'Daarna vragen ze om geld, omdat er een probleem is dat snel opgelost moet worden.', 'fhdApp']],
      tip: 'Zoek het nummer van je zus op in je contacten en bel haar. Vraag of zij je echt een appje heeft gestuurd.' },

    { kind: 'brief', fake: false, who: 'DigiD', sit: 'Je hebt vorige week zelf DigiD aangevraagd. Nu ligt er een brief op de mat, op het adres waar je staat ingeschreven.',
      re: 'Uw activeringscode voor DigiD',
      body: ['Beste heer of mevrouw,', '<s1>U heeft DigiD aangevraagd.</s1> Met de activeringscode hieronder activeert u uw DigiD.', '<span class="box">Activeringscode: <s2>(hier staat jouw code)</s2></span>', 'Met vriendelijke groet,<br>DigiD'],
      why: [[1, 'Na je aanvraag krijg je een brief met een activeringscode. DigiD stuurt die binnen 5 werkdagen naar het adres waar je staat ingeschreven bij je gemeente.', 'digidAanvragen'],
        [2, 'De brief past bij wat jij zelf hebt gedaan: je hebt DigiD aangevraagd. Krijg je meer brieven? Gebruik dan de code van de laatste brief.', 'digidAanvragen']] },

    { kind: 'sms', fake: true, who: 'BankNoord', whoSub: 'Sms', sit: 'Je krijgt een sms. BankNoord is een verzonnen bank.',
      body: ['BankNoord: uw betaalpas verloopt binnenkort. <s2>Voorkom blokkering</s2> en log vandaag in via <s1><span class="msg-link">banknoord-pas.example/inloggen</span></s1> om een nieuwe pas aan te vragen.'], time: '11:47',
      why: [[1, 'Een echte bank vraagt je nooit in een sms of mail om op een link te klikken waarmee je inlogt bij je bank.', 'vb'],
        [2, 'Berichten die zeggen dat er iets dringends is, zoals een blokkade van je rekening, zijn een teken van phishing.', 'vb']] },

    { kind: 'dm', fake: true, who: '@snelcash.kay', whoSub: 'Bericht op sociale media', sit: 'Iemand die je niet kent, stuurt je een privébericht.',
      bubbles: [['Yo! <s1>Wil je € 300 verdienen in één week?</s1> Je hoeft niks te doen.', '22:31'],
        ['<s2>Leen me je bankpas en je pincode.</s2> Ik zet er geld op en haal het er weer af. Volgende week krijg je je pas terug, plus € 300.', '22:31']],
      why: [[1, 'Criminelen lokken jongeren met berichten op sociale media die snel geld beloven. Zo zoeken ze geldezels.', 'nvb'],
        [2, 'Een geldezel leent zijn bankrekening of pinpas uit aan criminelen. Die laten er geld van fraude op storten. De kans dat je gepakt wordt, is groot. Je kunt een strafblad krijgen, je moet soms de schade betalen en de bank kan je rekening blokkeren en opzeggen.', 'nvb'],
        [0, 'Geldezels zijn veroordeeld tot taakstraffen en moesten geld terugbetalen.', 'om']],
      tip: 'Zeg nee en geef je pas en pincode aan niemand.' },

    { kind: 'mail', fake: true, who: 'Belastingteruggave NL', from: 'service@teruggave-snel.example', sit: 'Je krijgt een mail.',
      subject: 'U heeft recht op € 312,40 teruggave', to: 'jij',
      body: ['Geachte heer of mevrouw,', 'Wij hebben uw aangifte gecontroleerd. U krijgt € 312,40 terug.', '<s2>Vul binnen 48 uur uw bankgegevens en BSN in</s2> via de knop hieronder.', '<s3><span class="msg-fakebtn">Geld terugvragen</span></s3>'],
      fromSig: 1,
      why: [[1, 'Kijk naar de afzender. Die lijkt de Belastingdienst, maar is dat niet. Naam en mailadres zijn niet van de Belastingdienst.', 'bd'],
        [2, 'De Belastingdienst vraagt je nooit per WhatsApp, sms, mail of telefoon om persoonlijke gegevens door te geven.', 'bd'],
        [3, 'Klik nooit op een link in een bericht dat je niet vertrouwt. Twijfel je over geld van de Belastingdienst? Log dan zelf in op Mijn Belastingdienst en kijk daar.', 'bd']] },

    { kind: 'brief', fake: false, who: 'Belastingdienst', sit: 'Er ligt een brief van de Belastingdienst op de mat. Je logt zelf in op Mijn Belastingdienst en ziet daar dezelfde aanslag staan.',
      re: 'Aanslag: u moet € 84 betalen',
      body: ['Geachte heer of mevrouw,', 'Op deze aanslag ziet u hoeveel u moet betalen en wanneer. <s1>Maak het bedrag over naar het rekeningnummer en met het betalingskenmerk die op deze aanslag staan.</s1>', '<s2>Deze aanslag staat ook in Mijn Belastingdienst.</s2>', 'Met vriendelijke groet,<br>Belastingdienst'],
      why: [[1, 'Moet je de Belastingdienst betalen, dan krijg je een brief of aanslag met betaalinformatie. Je betaalt altijd op een bankrekeningnummer, niet via een betaallink. Controleer wel of het rekeningnummer echt van de Belastingdienst is.', 'bd'],
        [2, 'Je aanslagen kun je altijd terugvinden in Mijn Belastingdienst. Jij hebt zelf ingelogd en de aanslag daar gezien.', 'bd']] },

    { kind: 'chat', fake: true, who: 'Koper: Mark_1994', whoSub: 'Chat op een verkoopsite', sit: 'Je verkoopt je fiets op een verkoopsite. Een koper stuurt dit.',
      bubbles: [['Hoi! Ik wil je fiets kopen voor de vraagprijs.', '15:20'],
        ['<s1>Ik wil wel eerst checken of je echt bent.</s1> Wil je <s2>1 cent overmaken</s2> via deze link? Dan maak ik daarna meteen het geld over. <s3><span class="msg-link">bank-check-betalen.example/1cent</span></s3>', '15:21']],
      why: [[1, 'De zogenaamde koper wil eerst weten of je te vertrouwen bent.', 'fhdCent'],
        [2, 'Om dat te checken vraagt hij je een cent over te maken. Ga niet in op een betaalverzoek van 1 cent.', 'fhdCent'],
        [3, 'Het betaallinkje brengt je naar een nepwebsite. Klik niet op een betaallinkje van de koper.', 'fhdCent']] },

    { kind: 'mail', fake: false, who: 'MijnOverheid', sit: 'Je hebt in MijnOverheid zelf de e-mailmelding aangezet. Nu krijg je deze mail.',
      subject: 'Nieuw bericht in uw Berichtenbox', to: 'jij',
      body: ['Beste heer of mevrouw,', '<s1>Er staat een nieuw bericht voor u klaar in uw Berichtenbox.</s1>', '<s2>U leest het bericht als u inlogt op MijnOverheid met DigiD.</s2>'],
      why: [[1, 'In MijnOverheid kun je een e-mailmelding aanzetten. Dan krijg je een mail als er nieuwe post in je Berichtenbox staat. Dat had jij gedaan.', 'bdPost'],
        [2, 'Je leest de post in de Berichtenbox van MijnOverheid of in de Berichtenbox-app. Daarvoor log je in met DigiD. De mail vraagt niets en er staat geen betaallink in.', 'bdPost']],
      tip: 'Open de Berichtenbox zelf, via de app of door het adres zelf te typen. Dan weet je zeker dat je op de echte site zit.' },

    { kind: 'call', fake: true, who: 'BankNoord', whoSub: 'Inkomend gesprek', sit: 'Je wordt gebeld. Op je scherm staat het nummer van je bank. BankNoord is een verzonnen bank.',
      quote: 'Goedemiddag, u spreekt met de afdeling Veiligheid van BankNoord. <s1>We zien verdachte betalingen op uw rekening.</s1> Om uw geld te beschermen, <s2>zetten we het nu samen over naar een veilige rekening.</s2> <s3>Wilt u de code uit uw bank-app voorlezen?</s3>',
      why: [[1, 'Oplichters doen zich voor als medewerker van de bank. Soms staat zelfs het nummer van de bank op je scherm. Ze hebben altijd een smoes en willen dat je snel iets doet.', 'dnb'],
        [2, 'Een bank vraagt nooit om geld over te maken. Zet nooit geld op een zogenaamde veilige rekening.', 'dnb'],
        [3, 'Een echte bank vraagt je nooit aan de telefoon om een wachtwoord, pincode of andere beveiligingscode.', 'vb']],
      tip: 'Hang op. Neem daarna zelf contact op met je bank, met de gegevens op de echte website van de bank.' },

    { kind: 'brief', fake: true, who: 'BankNoord', sit: 'Er ligt een brief op de mat, met het logo van je bank. BankNoord is een verzonnen bank.',
      re: 'Uw betaalpas wordt vervangen',
      body: ['Beste klant,', 'Binnenkort krijgt u een nieuwe betaalpas. <s1>Stuur uw oude pas in de bijgevoegde envelop naar ons terug, zodat wij hem veilig kunnen recyclen.</s1>', '<s2>Vul op het formulier ook uw pincode in.</s2> Dan kunnen wij uw nieuwe pas koppelen.', 'Met vriendelijke groet,<br>Klantenservice BankNoord'],
      why: [[1, 'Een echte bank vraagt nooit, ook niet in een brief, om je betaalpas op te sturen. Banken vragen ook nooit om een oude pas op te sturen om te recyclen.', 'vb'],
        [2, 'Een echte bank vraagt nooit om je pincode, ook niet in een brief.', 'vb'],
        [0, 'Ook een brief op papier kan dus nep zijn.', 'vb']] }
  ];

  var root = document.querySelector('[data-ne]'); if (!root) return;
  var ROUND = 10, round = [], i = 0, answers = [];
  // Willekeurig getal 0..n-1 (crypto als het kan)
  function rnd(n) { try { var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n, x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var j = rnd(k + 1), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  // Elke ronde: 10 berichten, waarvan 2 tot 5 echt (zo valt de verhouding niet te raden), in willekeurige volgorde
  function newRound() {
    var real = shuffle(M.filter(function (m) { return !m.fake; })), fake = shuffle(M.filter(function (m) { return m.fake; }));
    var r = Math.min(real.length, 2 + rnd(4)), f = Math.min(fake.length, ROUND - r);
    round = shuffle(real.slice(0, r).concat(fake.slice(0, f))); i = 0; answers = [];
  }
  function sigs(h) { return h.replace(/<s(\d)>/g, '<span class="sig" data-n="$1">').replace(/<\/s\d>/g, '</span>'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ini(w) { var t = w.replace(/^[@]|^Koper: /, ''); return t.charAt(0).toUpperCase(); }

  function render(m) {
    var kindName = { sms: 'Sms', mail: 'E-mail', brief: 'Brief', chat: 'App', dm: 'Privébericht', call: 'Telefoon' }[m.kind];
    var head = '<div class="msg-head"><span class="msg-ava" aria-hidden="true">' + esc(ini(m.who)) + '</span><span class="msg-who">' + esc(m.who) + (m.whoSub ? '<small>' + esc(m.whoSub) + '</small>' : '') + '</span><span class="msg-kind">' + kindName + '</span></div>';
    if (m.kind === 'sms') return '<article class="msg" aria-label="' + kindName + ' van ' + esc(m.who) + '">' + head + '<div class="msg-thread">' + m.body.map(function (b) { return '<p class="msg-b">' + sigs(b) + '<time>' + m.time + '</time></p>'; }).join('') + '</div></article>';
    if (m.kind === 'chat' || m.kind === 'dm') return '<article class="msg" aria-label="' + kindName + ' van ' + esc(m.who) + '">' + head + '<div class="msg-thread">' + m.bubbles.map(function (b) { return '<p class="msg-b">' + sigs(b[0]) + '<time>' + b[1] + '</time></p>'; }).join('') + '</div></article>';
    if (m.kind === 'mail') {
      var from = m.from ? esc(m.who) + ' &lt;' + esc(m.from) + '&gt;' : esc(m.who);
      if (m.fromSig) from = '<span class="sig" data-n="' + m.fromSig + '">' + from + '</span>';
      return '<article class="msg msg-mail" aria-label="E-mail van ' + esc(m.who) + '">' + head.replace('<span class="msg-kind">', '<span class="msg-kind">') + '<dl><dt>Van</dt><dd>' + from + '</dd><dt>Aan</dt><dd>' + esc(m.to) + '</dd><dt>Onderwerp</dt><dd><b>' + esc(m.subject) + '</b></dd></dl><div class="msg-text">' + m.body.map(function (b) { return '<p>' + sigs(b) + '</p>'; }).join('') + '</div></article>';
    }
    if (m.kind === 'brief') return '<article class="msg" aria-label="Brief van ' + esc(m.who) + '"><div class="msg-head"><span class="msg-ava" aria-hidden="true">' + esc(ini(m.who)) + '</span><span class="msg-who">' + esc(m.who) + '<small>Brief op de deurmat</small></span><span class="msg-kind">Brief</span></div><div class="msg-brief"><div class="lh"><b>' + esc(m.who) + '</b><span>Aan: jij</span></div><p class="re">Betreft: ' + esc(m.re) + '</p>' + m.body.map(function (b) { return '<p>' + sigs(b) + '</p>'; }).join('') + '</div></article>';
    if (m.kind === 'call') return '<article class="msg" aria-label="Telefoongesprek met ' + esc(m.who) + '">' + head + '<div class="msg-call"><p class="g-small">Wat de beller zegt:</p><blockquote><p>' + sigs(m.quote) + '</p></blockquote></div></article>';
    return '';
  }

  function dots() {
    var h = '';
    for (var k = 0; k < round.length; k++) h += '<i class="' + (k < answers.length ? (answers[k] ? 'ok' : 'no') : (k === i ? 'now' : '')) + '"></i>';
    return '<span class="ne-dots" aria-hidden="true">' + h + '</span>';
  }
  function score() { return answers.filter(Boolean).length; }

  function show() {
    var m = round[i];
    root.innerHTML = '<div class="ne-top"><p class="ne-progress" id="ne-pos" tabindex="-1">Bericht ' + (i + 1) + ' van ' + round.length + '</p>' + dots() + '<span>' + score() + ' goed</span></div>' +
      '<p class="ne-sit"><b>Situatie:</b> ' + esc(m.sit) + '</p>' +
      '<div class="ne-stage" id="ne-stage">' + render(m) + '<span class="ne-stamp" hidden aria-hidden="true"></span></div>' +
      '<div class="ne-choose" role="group" aria-label="Is dit bericht nep of echt?"><button type="button" class="btn ne-btn-nep" data-pick="nep" aria-pressed="false">Nep</button><button type="button" class="btn ne-btn-echt" data-pick="echt" aria-pressed="false">Echt</button></div>' +
      '<section class="ne-fb" id="ne-fb" hidden aria-labelledby="ne-fb-h"></section>';
    root.querySelectorAll('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-pick') === 'nep'); }); });
  }

  function pick(saysFake) {
    var m = round[i], good = saysFake === m.fake;
    answers.push(good);
    root.querySelectorAll('[data-pick]').forEach(function (b) { var mine = (b.getAttribute('data-pick') === 'nep') === saysFake; b.setAttribute('aria-pressed', mine ? 'true' : 'false'); b.disabled = true; });
    var stage = document.getElementById('ne-stage'); stage.classList.add('is-revealed');
    var st = stage.querySelector('.ne-stamp'); st.textContent = m.fake ? 'Nep' : 'Echt'; st.className = 'ne-stamp go ' + (m.fake ? 'nep' : 'echt'); st.hidden = false;
    var fb = document.getElementById('ne-fb');
    var why = m.why.map(function (w) { var s = SRC[w[2]]; return '<li><span class="n' + (w[0] ? '' : ' dot') + '" aria-hidden="true">' + (w[0] || '') + '</span><span>' + (w[0] ? '<span class="g-sr">Signaal ' + w[0] + ': </span>' : '') + esc(w[1]) + ' <span class="g-small">(Bron: <a href="' + s[1] + '">' + esc(s[0]) + '</a>)</span></span></li>'; }).join('');
    var last = i === round.length - 1;
    fb.innerHTML = '<h2 id="ne-fb-h" tabindex="-1">' + (good ? 'Goed gezien.' : 'Niet goed.') + ' Dit bericht is ' + (m.fake ? 'nep' : 'echt') + '.</h2>' +
      '<p class="ne-verdict">' + (m.fake ? 'Hierom is het nep:' : 'Hierom is het echt:') + '</p><ul class="ne-why">' + why + '</ul>' +
      (m.tip ? '<p class="ne-tip"><b>Wat doe je?</b> ' + esc(m.tip) + '</p>' : '') +
      '<div class="g-btns"><button type="button" class="btn btn-primary" id="ne-next">' + (last ? 'Bekijk je score' : 'Volgend bericht') + '</button></div>';
    fb.className = 'ne-fb go ' + (good ? 'is-good' : 'is-bad'); fb.hidden = false;
    var top = root.querySelector('.ne-top span:last-child'); if (top) top.textContent = score() + ' goed';
    var d = root.querySelector('.ne-dots'); if (d) d.outerHTML = dots();
    document.getElementById('ne-next').addEventListener('click', function () { if (last) end(); else { i++; show(); focusTop(); } });
    document.getElementById('ne-fb-h').focus({ preventScroll: false });
  }
  function focusTop() { var p = document.getElementById('ne-pos'); if (p) { p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'start', behavior: 'auto' }); window.scrollBy(0, -96); } }

  function end() {
    var s = score(), n = round.length, nf = round.filter(function (m) { return m.fake; }).length;
    var msg = s === n ? 'Alles goed. Kijk ook bij echte berichten zo goed.' : s >= n - 2 ? 'Bijna alles goed. Lees de regels hieronder nog eens.' : 'Lees de vijf regels hieronder en probeer het nog een keer.';
    msg += ' In deze ronde waren ' + nf + ' berichten nep en ' + (n - nf) + ' echt. Speel je opnieuw, dan krijg je een andere mix.';
    root.innerHTML = '<section class="ne-end" aria-labelledby="ne-end-h"><h2 id="ne-end-h" tabindex="-1">Je score</h2><p class="ne-score">' + s + ' van ' + n + ' goed</p>' + dots() + '<p>' + msg + '</p>' +
      '<div class="g-btns"><button type="button" class="btn btn-primary" id="ne-again">Speel opnieuw</button><a class="btn btn-ghost" href="#regels">Naar de vijf regels</a></div></section>';
    document.getElementById('ne-again').addEventListener('click', function () { newRound(); show(); focusTop(); });
    document.getElementById('ne-end-h').focus();
  }

  newRound();
  show();
})();
