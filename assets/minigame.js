/* Escape 18 mini-escape on the homepage: four quick questions, each right answer gives one digit, the code opens the lock.
   Vanilla JS, no libraries, no network. Only the best time is kept, in this browser (localStorage, optional).
   Facts come from the checked lessons (verzekerd, zorgpremie-achterstand, kopen-onder-druk, bankzaken, maandbudget). */
(function () {
  'use strict';
  var root = document.getElementById('mini');
  if (!root) return;
  var POOL = [
    { q: 'Stel je voor: je wordt 18 op 12 maart. Vanaf wanneer betaal je zelf zorgpremie?',
      a: ['Op 1 april', 'Op 12 maart', 'Op 1 januari van het jaar erna'],
      th: 4, until: '2027-08-31', why: 'De premie begint op de eerste dag van de maand na de maand waarin je 18 wordt.', les: 'zorgpremie-achterstand', t: 'Zorgpremie niet betaald' },
    { q: 'Er staat een scooter op jouw naam. Welke verzekering moet je dan hebben?',
      a: ['Een WA-verzekering', 'Een inboedelverzekering', 'Een telefoonverzekering'],
      th: 4, until: '2027-08-31', why: 'Met een scooter, brommer, motor of auto op je naam is een WA-verzekering verplicht.', les: 'verzekerd', t: 'Verzekerd na je 18e' },
    { q: 'Je koopt online een jas. Hoe lang mag je bij de meeste aankopen nog van de koop af?',
      a: ['14 dagen na levering', '7 dagen na de bestelling', 'Dat mag nooit'],
      th: 4, why: 'Bij de meeste online aankopen heb je 14 dagen bedenktijd na levering.' },
    { q: 'Iemand belt namens je bank: zet je geld snel op een veilige rekening. Wat doe je?',
      a: ['Ophangen en zelf je bank bellen', 'Het geld snel overmaken', 'Alleen de helft overmaken'],
      th: 1, why: 'Een bank vraagt nooit om geld naar een veilige rekening over te maken. Hang op en bel zelf het nummer op je pas.' },
    { q: 'Hoeveel van je netto inkomen raadt het Nibud aan om elke maand minstens te sparen?',
      a: ['10 procent', '1 procent', '50 procent'],
      th: 1, why: 'Het Nibud raadt aan: spaar elke maand minstens 10 procent van je netto inkomen.' },
    { q: 'Iemand biedt je 200 euro als hij even je bankpas en pincode mag lenen. Wat word je dan?',
      a: ['Een geldezel, en dat is strafbaar', 'Een slimme ondernemer', 'Een sponsor'],
      th: 1, why: 'Wie zijn rekening of pas uitleent voor geld van een ander, is een geldezel. Dat is strafbaar. Zeg nee.' },
    { q: 'Tot en met welk bedrag betaal je per keer contactloos zonder pincode?',
      a: ['50 euro', '25 euro', '100 euro'],
      th: 1, why: 'Per keer kun je tot en met 50 euro contactloos betalen zonder pincode.' },
    { q: 'Een jas van 30 euro krijgt 10 procent korting. Hoeveel korting is dat?',
      a: ['3 euro', '10 euro', '30 cent'],
      th: 4, why: '10 procent is een tiende: een tiende van 30 euro is 3 euro.' },
    { q: 'Je werkt 10 uur per week. Hoeveel vakantie-uren krijg je per jaar minstens?',
      a: ['40 uur', '10 uur', '20 uur'], th: 2, until: '2027-08-31',
      why: 'Per jaar krijg je minstens 4 keer het aantal uren dat je per week werkt.', les: 'werk-rechten', t: 'Je rechten op je werk' },
    { q: 'Hoeveel vakantiegeld krijg je minstens, als je cao niets anders regelt?',
      a: ['8 procent van je brutoloon', '2 procent van je brutoloon', '20 procent van je brutoloon'], th: 2, until: '2027-08-31',
      why: 'Vakantiegeld is minstens 8 procent van je brutoloon. Je krijgt het meestal in mei of juni.', les: 'werk-rechten', t: 'Je rechten op je werk' },
    { q: 'Je eerste contract duurt 6 maanden. Mag daar een proeftijd in?',
      a: ['Nee', 'Ja, 1 maand', 'Ja, 2 maanden'], th: 2, until: '2027-06-30',
      why: 'Duurt je contract 6 maanden of korter? Dan mag er geen proeftijd in.', les: 'eerste-bijbaan', t: 'Je eerste bijbaan' },
    { q: 'Je baas zegt 2 dagen van tevoren je oproep af. Wat krijg je?',
      a: ['Loon over alle uren van de oproep', 'Niets', 'De helft van het loon'], th: 2, until: '2027-06-30',
      why: 'Zegt je baas binnen 4 dagen voor de dienst af? Dan krijg je loon over alle uren van de oproep.', les: 'eerste-bijbaan', t: 'Je eerste bijbaan' },
    { q: 'Je huurcontract stopt en er gaan kosten van je borg af. Binnen hoeveel dagen krijg je de rest terug?',
      a: ['30 dagen', '90 dagen', 'Dat bepaalt de verhuurder'], th: 3, until: '2027-06-30',
      why: 'Gaan er kosten van je borg af? Dan krijg je de rest binnen 30 dagen na het einde van je contract.', les: 'huurder-rechten', t: 'Je rechten als huurder' },
    { q: 'Je krijgt huurtoeslag en je inkomen verandert. Binnen welke tijd geef je dat door?',
      a: ['Binnen 4 weken', 'Binnen een jaar', 'Dat hoeft niet'], th: 3, until: '2027-06-30',
      why: 'Verandert er iets, zoals je inkomen? Geef het binnen 4 weken door aan Dienst Toeslagen.', les: 'huurder-rechten', t: 'Je rechten als huurder' },
    { q: 'Je leent 500 euro voor een half jaar. Waar staat dat dan meestal?',
      a: ['Bij BKR', 'Bij DUO', 'Nergens'], th: 3, until: '2027-08-31',
      why: 'Leen je meer dan 250 euro voor langer dan een maand? Dan staat dat meestal bij BKR.', les: 'lenen-en-rood-staan', t: 'Rood staan en lenen' },
    { q: 'Je hebt een lening helemaal afgelost. Hoe lang blijft die meestal nog zichtbaar bij BKR?',
      a: ['5 jaar', '1 maand', 'Hij verdwijnt meteen'], th: 3, until: '2027-08-31',
      why: 'Na het aflossen blijft een lening meestal nog 5 jaar zichtbaar bij BKR.', les: 'lenen-en-rood-staan', t: 'Rood staan en lenen' }
  ];
  var THEMES = { 1: 'Bank en veilig betalen', 2: 'Je eerste baan', 3: 'Wonen en lenen', 4: '18 worden' };
  // Week of the year (ISO 8601): every Monday a new theme. Questions past their 'until' date (the lesson's validUntil) are left out.
  function isoWeek(d) { d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day); var y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return Math.ceil(((d - y) / 86400000 + 1) / 7); }
  var today = new Date().toISOString().slice(0, 10);
  POOL = POOL.filter(function (q) { return !q.until || today <= q.until; });
  var WEEK = isoWeek(new Date()), THEME = 1 + (WEEK % 4);
  var weekSet = POOL.filter(function (q) { return q.th === THEME; });
  if (weekSet.length < 4) weekSet = null;

  var KEY = 'e18-mini-best';
  var $ = function (s) { return root.querySelector(s); };
  var stage = $('.mini-stage'), slots = root.querySelectorAll('.mini-digit'), clock = $('.mini-clock'), live = $('.mini-live');
  var round, step, code, t0, timer, penalty, tries;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function secs() { return Math.round((Date.now() - t0) / 1000) + penalty; }
  function best() { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } }
  function setBest(s) { try { localStorage.setItem(KEY, String(s)); } catch (e) { /* storage blocked: no best time */ } }
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }
  function tick() { clock.textContent = secs() + ' s'; }
  function paintSlots() { for (var i = 0; i < 4; i++) { slots[i].textContent = i < step ? code[i] : '?'; slots[i].classList.toggle('on', i < step); } }

  function start(mixed) {
    round = shuffle(!mixed && weekSet ? weekSet : POOL).slice(0, 4);
    code = round.map(function () { return 1 + Math.floor(Math.random() * 9); });
    step = 0; penalty = 0; t0 = Date.now();
    root.classList.remove('open', 'idle');
    clearInterval(timer); timer = setInterval(tick, 250); tick();
    paintSlots(); ask();
  }

  function ask() {
    var Q = round[step]; tries = 0;
    var opts = shuffle(Q.a.map(function (txt, i) { return { txt: txt, ok: i === 0 }; }));
    stage.innerHTML = '<p class="mini-n">Vraag ' + (step + 1) + ' van 4</p><h3 class="mini-q" tabindex="-1">' + esc(Q.q) + '</h3>' +
      '<div class="mini-opts">' + opts.map(function (o) { return '<button type="button" class="mini-opt" data-ok="' + (o.ok ? 1 : 0) + '">' + esc(o.txt) + '</button>'; }).join('') + '</div>' +
      '<p class="mini-fb" aria-live="polite"></p>';
    stage.querySelector('.mini-q').focus({ preventScroll: true });
  }

  function answer(btn) {
    var Q = round[step], fb = stage.querySelector('.mini-fb');
    if (btn.getAttribute('data-ok') === '1') {
      stage.querySelectorAll('.mini-opt').forEach(function (b) { b.disabled = true; });
      btn.classList.add('ok');
      step++; paintSlots();
      var link = Q.les ? ' <a href="les/' + Q.les + '.html">Uit de les ' + esc(Q.t) + '</a>' : '';
      fb.innerHTML = '<b>Klopt. Cijfer ' + step + ' is ' + code[step - 1] + '.</b> ' + esc(Q.why) + link;
      say('Klopt. Cijfer ' + step + ' is ' + code[step - 1] + '.');
      var next = document.createElement('button');
      next.type = 'button'; next.className = 'btn btn-primary mini-next';
      next.textContent = step < 4 ? 'Volgende vraag' : 'Naar het slot';
      fb.appendChild(next); next.focus({ preventScroll: true });
    } else {
      tries++; penalty += 10; btn.disabled = true; btn.classList.add('no');
      fb.innerHTML = '<b>Niet goed: 10 strafseconden.</b> ' + (tries > 1 ? esc(Q.why) : 'Lees de vraag nog eens en kies opnieuw.');
      say('Niet goed. 10 strafseconden.');
    }
  }

  function lock() {
    stage.innerHTML = '<h3 class="mini-q" tabindex="-1">Typ de code en open het slot</h3>' +
      '<form class="mini-form"><label for="mini-code" class="mini-n">Vier cijfers</label>' +
      '<input id="mini-code" class="mini-code" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" required>' +
      '<button class="btn btn-primary" type="submit">Open het slot</button></form><p class="mini-fb" aria-live="polite"></p>';
    stage.querySelector('#mini-code').focus({ preventScroll: true });
  }

  function open(val) {
    var fb = stage.querySelector('.mini-fb');
    if (val !== code.join('')) { penalty += 10; fb.innerHTML = '<b>Het slot blijft dicht: 10 strafseconden.</b> Kijk naar de cijfers boven het slot.'; say('Het slot blijft dicht.'); return; }
    clearInterval(timer);
    var s = secs(), b = best(), rec = !b || s < b;
    if (rec) setBest(s);
    root.classList.add('open'); tick();
    stage.innerHTML = '<h3 class="mini-q" tabindex="-1">Het slot is open!</h3>' +
      '<p class="mini-score"><span>' + s + '</span> seconden' + (rec ? ', je snelste tijd' : ' (je snelste tijd: ' + b + ' s)') + '</p>' +
      '<p>Dit was een mini-escape van een minuut. Een echte les duurt 45 minuten: tweetallen werken met loonstroken, polissen en huurcontracten, en elke kamer geeft een cijfer.</p>' +
      '<div class="btns"><button type="button" class="btn btn-primary mini-again">Nog een keer, andere vragen</button>' +
      '<a class="btn btn-ghost" href="#lessen">Bekijk de lessen</a>' +
      '<button type="button" class="btn btn-ghost mini-share">Daag iemand uit</button></div><p class="mini-fb" aria-live="polite"></p>';
    say('Het slot is open in ' + s + ' seconden.');
    stage.querySelector('.mini-q').focus({ preventScroll: true });
  }

  function share() {
    var url = location.href.split('#')[0] + '#mini', txt = 'Kraak jij dit slot sneller? Vier vragen over 18 worden.';
    var fb = stage.querySelector('.mini-fb');
    if (navigator.share) { navigator.share({ title: 'Escape 18 mini-escape', text: txt, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + url).then(function () { fb.textContent = 'Link gekopieerd.'; }, function () { fb.textContent = url; });
    else fb.textContent = url;
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    if (t.classList.contains('mini-start')) start(false);
    else if (t.classList.contains('mini-again')) start(true);
    else if (t.classList.contains('mini-opt')) answer(t);
    else if (t.classList.contains('mini-next')) { if (step < 4) ask(); else lock(); }
    else if (t.classList.contains('mini-share')) share();
  });
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var i = root.querySelector('#mini-code'); if (i) open(i.value.replace(/\D/g, ''));
  });
  var wk = $('.mini-week'); if (wk && weekSet) wk.textContent = 'Week ' + WEEK + ': ' + THEMES[THEME] + ". Elke week een van vier thema's.";
  var b0 = best(); if (b0) $('.mini-best').textContent = 'Je snelste tijd tot nu toe: ' + b0 + ' s.';
  root.classList.add('ready', 'idle');
})();
