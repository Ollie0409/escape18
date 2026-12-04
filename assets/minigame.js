/* Escape 18 mini-escape on the homepage: four quick questions, each right answer gives one digit, the code opens the lock.
   Vanilla JS, no libraries, no network. Only the best time is kept, in this browser (localStorage, optional).
   Facts come from the checked lessons (verzekerd, zorgpremie-achterstand, kopen-onder-druk, bankzaken, maandbudget). */
(function () {
  'use strict';
  var root = document.getElementById('mini');
  if (!root) return;
  var POOL = [
    { q: 'Je wordt 18 op 12 maart. Vanaf wanneer betaal je zelf zorgpremie?',
      a: ['Op 1 april', 'Op 12 maart', 'Op 1 januari van het jaar erna'],
      why: 'De premie begint op de eerste dag van de maand na de maand waarin je 18 wordt.', les: 'zorgpremie-achterstand', t: 'Zorgpremie niet betaald' },
    { q: 'Er staat een scooter op jouw naam. Welke verzekering moet je dan hebben?',
      a: ['Een WA-verzekering', 'Een inboedelverzekering', 'Een telefoonverzekering'],
      why: 'Met een scooter, brommer, motor of auto op je naam is een WA-verzekering verplicht.', les: 'verzekerd', t: 'Verzekerd na je 18e' },
    { q: 'Je koopt online een jas. Hoe lang mag je bij de meeste aankopen nog van de koop af?',
      a: ['14 dagen na levering', '7 dagen na de bestelling', 'Dat mag nooit'],
      why: 'Bij de meeste online aankopen heb je 14 dagen bedenktijd na levering.' },
    { q: 'Iemand belt namens je bank: zet je geld snel op een veilige rekening. Wat doe je?',
      a: ['Ophangen en zelf je bank bellen', 'Het geld snel overmaken', 'Alleen de helft overmaken'],
      why: 'Een bank vraagt nooit om geld naar een veilige rekening over te maken. Hang op en bel zelf het nummer op je pas.' },
    { q: 'Hoeveel van je netto inkomen raadt het Nibud aan om elke maand minstens te sparen?',
      a: ['10 procent', '1 procent', '50 procent'],
      why: 'Het Nibud raadt aan: spaar elke maand minstens 10 procent van je netto inkomen.' },
    { q: 'Iemand biedt je 200 euro als hij even je bankpas en pincode mag lenen. Wat word je dan?',
      a: ['Een geldezel, en dat is strafbaar', 'Een slimme ondernemer', 'Een sponsor'],
      why: 'Wie zijn rekening of pas uitleent voor geld van een ander, is een geldezel. Dat is strafbaar. Zeg nee.' },
    { q: 'Tot en met welk bedrag betaal je per keer contactloos zonder pincode?',
      a: ['50 euro', '25 euro', '100 euro'],
      why: 'Per keer kun je tot en met 50 euro contactloos betalen zonder pincode.' },
    { q: 'Een jas van 30 euro krijgt 10 procent korting. Hoeveel korting is dat?',
      a: ['3 euro', '10 euro', '30 cent'],
      why: '10 procent is een tiende: een tiende van 30 euro is 3 euro.' }
  ];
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

  function start() {
    round = shuffle(POOL).slice(0, 4);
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
    if (t.classList.contains('mini-start') || t.classList.contains('mini-again')) start();
    else if (t.classList.contains('mini-opt')) answer(t);
    else if (t.classList.contains('mini-next')) { if (step < 4) ask(); else lock(); }
    else if (t.classList.contains('mini-share')) share();
  });
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var i = root.querySelector('#mini-code'); if (i) open(i.value.replace(/\D/g, ''));
  });
  var b0 = best(); if (b0) $('.mini-best').textContent = 'Je snelste tijd tot nu toe: ' + b0 + ' s.';
  root.classList.add('ready', 'idle');
})();
