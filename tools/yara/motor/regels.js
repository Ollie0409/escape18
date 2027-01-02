/* Opnieuw, Yara: de spelregels, zonder beeld. Zelfde code in de les (via maak.py) en in test/sim.mjs. Teksten, data en sets komen uit de lesdata (yara).
   Regels(D) geeft de functies; s is de stand van een tweetal (gewoon JSON). doe(s, act, val, nu) zet één stap en geeft false als die stap niet kan.
   s.post vult zich met events in de vorm van versie 1.3b (answer, room); de les verstuurt ze, de simulatie telt ze. Zeker of gok staat er nooit in. */
(function (w) {
  'use strict';
  const REGEL = { mbo: { deur: 'school', ld: 'apr' }, fix: { deur: 'link', ld: 'jan' }, bach: { deur: 'link', ld: 'mei' } };
  const KAMER = { 1: 'z3-aanmelden', 2: 'z2-beginnen', kiezen: 'z1-kiezen', kijken: 'z4-kijken' };

  function hash(t) { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
  const setVan = klas => hash('yara|' + String(klas || '').toUpperCase()) % 2 ? 'B' : 'A';

  function Regels(D) {
    const kal = s => s.leven && s.leven.soort === 4 ? D.lina.kal : D.kal[s.set], kal2 = s => D.kal2[s.set], wens = k => D.wensen[k];
    const maxP = (s, r) => kal(s).findIndex(b => b.k === REGEL[r].ld);
    const stopMax = s => kal2(s).filter(b => b.ok).length - 1;
    const items3 = s => D.deel3[s.set];
    const item3 = (s, id) => items3(s).find(x => x.id === id);

    function nieuw(set) {
      const rij = D.dromen[set].slice(), nul = v => Object.fromEntries(rij.map(k => [k, v]));
      return { v: 1, set, deel: 1, fase: 'wekker', lus: 1, extra: 0, rij, jaren: nul(0), keer: nul(0), hbo: 0, hboKeer: 0, ken: {}, snap: {}, fout: {}, gezien: {}, mailNr: 0,
        d3: null, sami: null, lina: null, leven: null, tijd: 0, krap: 0, cijfers: {}, res: {}, sec: {}, post: [], open: 1, laatst: null, zeker: { z: 0, zg: 0, g: 0, gg: 0 } };
    }

    /* ---------- wat er gemeten wordt: één answer per opdracht, met de eerste keuze ---------- */
    function begin(s, q, kamer, nu) { if (!s.res[q]) s.res[q] = { kamer, t0: nu, n: 0, keus: null, hint: false, klaar: 0 }; return s.res[q]; }
    function keus(s, q, kamer, nu, k) { const r = begin(s, q, kamer, nu); if (r.klaar) return r; r.n++; if (r.keus == null) r.keus = k; return r; }
    function klaar(s, q, goed, nu) {
      const r = s.res[q]; if (!r || r.klaar || !r.n) return;
      r.klaar = 1; r.goed = !!goed; const sec = Math.max(0, Math.min(86400, Math.round((nu - r.t0) / 1000)));
      s.sec[r.kamer] = (s.sec[r.kamer] || 0) + sec;
      s.post.push({ type: 'answer', data: { room: r.kamer, q, choice: r.keus, first: !!goed && r.n === 1 && !r.hint, tries: Math.min(20, r.n), hint: r.hint, sec, right: !!goed } });
    }
    function sluit(s, kamers, nu) { // een deel is klaar: wat nog open staat telt als niet goed, en het cijfer van dat deel gaat aan
      for (const k of kamers) {
        for (const q of Object.keys(s.res)) if (s.res[q].kamer === k && !s.res[q].klaar) klaar(s, q, false, nu);
        if (s.cijfers[k]) continue;
        s.cijfers[k] = 1; s.post.push({ type: 'room', data: { room: k, sec: Math.min(86400, s.sec[k] || 0) } });
      }
    }

    /* ---------- een nieuwe maandag ---------- */
    const heleJaren = s => Object.values(s.jaren).filter(Boolean).length;
    function volgende(s, nu) { // na een heel jaar of na een briefje: welk deel is het nu?
      s.leven = null; s.lus++;
      if (s.deel === 1 && (!s.rij.length || s.tijd)) { sluit(s, [KAMER[1]], nu); s.deel = 2; s.tijd = 0; s.open = 1; }
      else if (s.deel === 2 && (s.hbo || s.tijd)) { sluit(s, [KAMER[2]], nu); s.deel = 3; s.tijd = 0; s.open = 1; s.d3 = { rij: items3(s).map(x => x.id), her: [], goed: 0, n: 0, nu: null }; }
      else if (s.deel === 3) { sluit(s, [KAMER.kiezen, KAMER.kijken], nu); s.deel = 4; s.tijd = 0; s.open = 1; }
      s.fase = 'wekker';
    }
    const KNOOP = 5, REEKS = 10;
    const SPRONG = 2; // het blad van december (set A) of begin januari (set B): eerst gekeken, en nergens te laat
    const HULP = 3; // bij de derde poging droomde Yara de regel: die staat er dan bij. Heel kan, goud niet meer
    function naar4(s) { // wie over heeft: eerst wat nog stuk is, dan Sami
      if (s.rij.length) return 'droom'; if (!s.hbo) return 'snel'; return !s.sami || s.sami.rij.length ? 'sami' : 'lina';
    }
    function droom(s) {
      const k = s.rij[0]; s.keer[k]++;
      s.leven = { soort: 1, w: k, p: 0, kz: [{ t: 'droom' }], fouten: [], mis: 0, mist: [], open: null, hulp: s.keer[k] >= HULP }; s.fase = 'droom';
    }
    function hboJaar(s) {
      const h = D.dromen[s.set].filter(k => wens(k).regel !== 'mbo'), k = h[(s.hboKeer + (s.set === 'B' ? 0 : 1)) % h.length]; s.hboKeer++;
      s.leven = { soort: 2, w: k, p2: 0, kz: [], fouten: [], mis: 0, mist: [], open: null, foutloos: 1, hulp: s.hboKeer >= HULP }; s.fase = 'snel';
    }
    function start3(s, nu) {
      const d = s.d3; if (!d.rij.length && d.her.length && !s.tijd) { d.rij = d.her; d.her = []; }
      if (!d.rij.length || (s.tijd && d.n >= 2)) { s.fase = 'heel3'; return; }
      d.nu = d.rij.shift(); const x = item3(s, d.nu); s.fase = 'spoor'; s.leven = { soort: 3, id: d.nu, keus: null }; begin(s, 'y3-' + d.nu, KAMER[x.soort], nu);
    }

    /* ---------- fout, briefje, déjà vu ---------- */
    const leg = (s, kz, f) => { s.leven.kz.push(kz); if (f) s.leven.fouten.push({ t: kz.t, soort: f, i: s.leven.kz.length - 1 }); };
    const sleutel = (s, f) => f.t === 'dag' || f.t === 'deur' || (f.t === 'tip' && s.leven.soort === 1) ? 'aan:' + wens(s.leven.w).regel : f.t === 'tip' ? 'stop' : f.t;
    // de laatste dag telt: het tweetal zegt hem tegen een vriend. Te laat gezegd: die is te laat. Te vroeg gezegd: die denkt dat het voorbij is.
    const tipFout = (rij, val, goed) => { const i = rij.findIndex(x => x[0] === val), j = rij.findIndex(x => x[0] === goed); return i === j ? null : i > j ? 'laat' : 'vroeg'; };
    function dejavu(s, k, terug, door, q) { // wie de scheur zelf vond, krijgt bij dezelfde fout één waarschuwing
      if (!s.snap[k]) return false; s.snap[k] = 0; if (s.res[q]) s.res[q].hint = true;
      s.leven.open = { terug, door }; s.fase = 'dejavu'; return true;
    }
    function stempel(s, goed, zeker) { const z = s.zeker; if (zeker) { z.z++; if (goed) z.zg++; } else { z.g++; if (goed) z.gg++; } }
    const kost = (s, zeker) => { const n = zeker ? 2 : 1; s.extra += n; return n; }; // zeker en mis: Yara gelooft het pas na twee maandagen
    function breuk(s) { const f = s.leven.fouten[0]; if (!f) return null;
      return f.t === 'tip' ? (s.leven.soort === 1 ? 'vriendin' : 'vriend') : f.t === 'dag' || f.t === 'deur' ? 'winkel' : f.t === 'mail' ? 'leeg' : f.t === 'geld' ? 'festival' : f.t === 'knop' && f.soort === 'ov' ? 'trein' : 'brief'; }

    function aanFout(s, deur) { const r = wens(s.leven.w).regel, late = s.leven.p > maxP(s, r), mis = deur !== REGEL[r].deur; return late && mis ? 'beide' : late ? 'laat' : mis ? 'deur' : null; }
    const knopFout = v => { const a = v.sf !== 'duo', b = v.ov !== 'paal'; return a && b ? 'beide' : a ? 'sf' : b ? 'ov' : null; };
    const aanKeus = (s, v) => [kal(s)[Math.min(s.leven.p, kal(s).length - 1)].id, s.leven.deur || 'geen', v.ld];

    function naStop(s) { // na de dag: Lina (als er tijd is), dan zelf uitzetten
      if (!s.ken.nieuw && !s.krap && s.fase !== 'lok') { s.fase = 'lok'; return; }
      if (!s.ken.knop) { s.fase = 'knop'; return; } regel(s);
    }
    function lina(s) { // een ander leven met de dromen van de andere set
      const m = s.lina || (s.lina = { rij: D.lina.dromen[s.set].slice(), goed: 0 }); if (!m.rij.length) { s.leven = null; s.fase = 'val'; return; }
      s.leven = { soort: 4, w: m.rij[0], p: 0, uit: null }; s.fase = 'lkal';
    }
    function linaUit(s, f, dicht) { s.leven.uit = { goed: !f, fout: f, dicht: !!dicht }; if (!f) s.lina.goed++; s.fase = 'luit'; }
    const regel = s => { s.fase = s.leven.fouten.length ? 'breuk' : 'geld'; };

    /* ---------- de stappen ---------- */
    function doe(s, act, val, nu) {
      nu = nu || 0; const L = s.leven;
      switch (s.fase + ':' + act) {
        case 'wekker:uit': {
          s.open = 0; const f = s.deel === 1 ? 'droom' : s.deel === 2 ? 'snel' : s.deel === 3 ? 'spoor' : naar4(s);
          if (f === 'droom') { droom(s); begin(s, 'y1-' + wens(s.leven.w).regel, KAMER[1], nu).hint ||= s.leven.hulp; if (s.leven.hulp) s.fase = 'kal'; } else if (f === 'snel') { hboJaar(s);
            if (s.hboKeer > 1 && s.res['y2-snel'] && s.res['y2-snel'].klaar) { leg(s, { t: 'snel' }); leg(s, { t: 'start' }); s.fase = s.ken.mail ? 'film' : 'mail'; if (!s.ken.mail) begin(s, 'y2-mail', KAMER[2], nu); } // opnieuw: meteen naar november
            else begin(s, 'y2-snel', KAMER[2], nu); } else if (f === 'spoor') start3(s, nu);
          else { s.fase = 'sami'; if (!s.sami) s.sami = { rij: D.sami[s.set].map(x => x.id), goed: 0, uit: null }; }
          break;
        }
        case 'droom:ok': s.fase = 'kal'; break;
        case 'kal:wacht': if (L.p >= kal(s).length - 1) { L.p = 99; L.deur = null; s.fase = 'kaart'; } else L.p++; break;
        case 'kal:spring': L.p = Math.max(L.p, SPRONG); break; // vanaf de tweede keer: in één tik door de herfst
        case 'kal:nu': s.fase = 'deur'; break;
        case 'deur:terug': s.fase = 'kal'; break;
        case 'deur:kies': L.deur = val; s.fase = 'kaart'; break;
        case 'kaart:kies': { // val: { ld, zeker }
          const r = wens(L.w).regel, q = 'y1-' + r, f = L.p === 99 ? 'laat' : aanFout(s, L.deur), tip = tipFout(D.ld, val.ld, REGEL[r].ld);
          if (((f && L.p !== 99) || (!f && tip)) && dejavu(s, 'aan:' + r, f ? 'kal' : 'kaart', { val }, q)) { if (f && L.p > maxP(s, r)) L.terugP = Math.max(1, maxP(s, r) - 1); break; }
          keus(s, q, KAMER[1], nu, aanKeus(s, val)); L.ld = val.ld; L.zeker = !!val.zeker; stempel(s, !f && !tip, L.zeker);
          leg(s, { t: 'dag', p: L.p }, f && f !== 'deur' ? f : null); if (L.p !== 99) leg(s, { t: 'deur', deur: L.deur }, f && f !== 'laat' ? f : null); leg(s, { t: 'tip', ld: val.ld }, tip); leg(s, { t: 'zomer' });
          s.fase = 'zomer'; break;
        }
        case 'dejavu:anders': s.fase = L.open.terug; if (L.terugP != null && s.fase === 'kal') { L.p = L.terugP; L.terugP = null; } if (s.fase === 'kal2') L.p2 = 0; L.open = null; break;
        case 'dejavu:toch': { const d = L.open; L.open = null; s.fase = d.door.fase || 'kaart'; doe(s, d.door.act || 'kies', d.door.val, nu); break; }
        case 'zomer:ok': s.fase = L.fouten.length ? 'breuk' : 'sept'; break;
        case 'sept:ok':
          if (L.soort === 1) { const r = wens(L.w).regel;
            L.uitslag = !L.zeker ? 'gok' : L.p === 0 ? 'vroeg' : L.p === maxP(s, r) ? 'nipt' : L.hulp ? 'hulp' : 'goud';
            klaar(s, 'y1-' + r, true, nu); s.fase = 'heel'; }
          else { leg(s, { t: 'start' }); s.fase = s.ken.mail ? 'film' : 'mail'; }
          if (s.fase === 'mail') begin(s, 'y2-mail', KAMER[2], nu);
          break;

        /* ----- jaar twee: het hbo ----- */
        case 'snel:kies': { const r = wens(L.w).regel, goed = val === REGEL[r].deur + '-' + REGEL[r].ld; keus(s, 'y2-snel', KAMER[2], nu, val); klaar(s, 'y2-snel', goed, nu); L.snel = goed ? 1 : 0; if (!goed) L.foutloos = 0; leg(s, { t: 'snel' }); s.laatst = { snel: goed, regel: r }; s.fase = 'sept'; break; }
        case 'mail:klik':
          if (dejavu(s, 'mail', 'mail', { fase: 'mail', act: 'klik' }, 'y2-mail')) break;
          keus(s, 'y2-mail', KAMER[2], nu, 'klik'); s.mailNr++; leg(s, { t: 'mail', klik: 1 }, 'klik'); s.fase = 'breuk'; break;
        case 'mail:nep': s.fase = 'bewijs'; L.bw = []; break;
        case 'bewijs:kies':
          if (val === 'van' || val === 'knop') { keus(s, 'y2-mail', KAMER[2], nu, L.bw.length ? L.bw[0] : val); if (L.bw.length) s.res['y2-mail'].hint = true; klaar(s, 'y2-mail', true, nu); s.ken.mail = 1; leg(s, { t: 'mail', klik: 0 }); s.fase = 'film'; }
          else { L.bw.push(val); if (L.bw.length > 1) { keus(s, 'y2-mail', KAMER[2], nu, L.bw[0]); s.mailNr++; leg(s, { t: 'mail', klik: 1, twijfel: 1 }, 'klik'); s.fase = 'breuk'; } }
          break;
        case 'film:ok': s.fase = 'kal2'; begin(s, 'y2-stop', KAMER[2], nu).hint ||= L.hulp; break;
        case 'kal2:wacht': if (L.p2 >= kal2(s).length - 1) { L.p2 = 99; s.fase = 'kaart2'; } else L.p2++; break;
        case 'kal2:nu': s.fase = 'kaart2'; break;
        case 'kaart2:kies': {
          const f = L.p2 > stopMax(s) ? 'laat' : null, tip = tipFout(D.ld2, val.ld, 'feb');
          if (((f && L.p2 !== 99) || (!f && tip)) && dejavu(s, 'stop', f ? 'kal2' : 'kaart2', { fase: 'kaart2', val }, 'y2-stop')) break;
          keus(s, 'y2-stop', KAMER[2], nu, [L.p2 === 99 ? 'niet' : kal2(s)[L.p2].id, val.ld]); L.ld = val.ld; L.zeker = !!val.zeker; stempel(s, !f && !tip, L.zeker);
          leg(s, { t: 'stop', p: L.p2 }, f); leg(s, { t: 'tip', ld: val.ld }, tip); if (!f && !tip) klaar(s, 'y2-stop', true, nu); naStop(s);
          if (s.fase === 'lok') begin(s, 'y2-nieuw', KAMER[2], nu); if (s.fase === 'knop') begin(s, 'y2-uit', KAMER[2], nu); if (s.fase === 'geld') begin(s, 'y2-geld', KAMER[2], nu); break;
        }
        case 'lok:kies':
          if (val === 'feb' && dejavu(s, 'lok', 'lok', { fase: 'lok', val }, 'y2-nieuw')) break;
          keus(s, 'y2-nieuw', KAMER[2], nu, val); leg(s, { t: 'lok', v: val }, val === 'feb' ? 'weer' : null); if (val !== 'feb') { s.ken.nieuw = 1; klaar(s, 'y2-nieuw', true, nu); }
          naStop(s); if (s.fase === 'knop') begin(s, 'y2-uit', KAMER[2], nu); if (s.fase === 'geld') begin(s, 'y2-geld', KAMER[2], nu); break;
        case 'knop:kies': { const f = knopFout(val);
          if (f && dejavu(s, 'knop', 'knop', { fase: 'knop', val }, 'y2-uit')) break;
          keus(s, 'y2-uit', KAMER[2], nu, ['sf-' + val.sf, 'ov-' + val.ov]); leg(s, { t: 'knop', sf: val.sf, ov: val.ov }, f); if (!f) { s.ken.knop = 1; klaar(s, 'y2-uit', true, nu); }
          regel(s); if (s.fase === 'geld') begin(s, 'y2-geld', KAMER[2], nu); break; }
        case 'geld:kies':
          if (val === 'niets' && dejavu(s, 'geld', 'geld', { fase: 'geld', val }, 'y2-geld')) break;
          keus(s, 'y2-geld', KAMER[2], nu, val); leg(s, { t: 'geld', v: val }, val === 'niets' ? 'lening' : null); if (val !== 'niets') klaar(s, 'y2-geld', val === 'lening', nu); if (val !== 'lening') L.foutloos = 0;
          if (val === 'niets') { s.fase = 'breuk'; break; }
          L.uitslag = val === 'alles' ? 'alles' : !L.zeker ? 'gok' : !L.foutloos ? 'bijna' : L.hulp ? 'hulp' : 'goud'; s.fase = 'heel'; break;

        case 'heel:ok': {
          if (L.soort === 1) { s.jaren[L.w] = L.uitslag === 'goud' ? 3 : L.uitslag === 'vroeg' ? 2 : 1; s.rij = s.rij.filter(x => x !== L.w); }
          else s.hbo = L.uitslag === 'goud' ? 3 : 1;
          volgende(s, nu); break;
        }
        case 'breuk:ok': s.fase = 'zoek'; L.mis = 0; L.mist = []; break;
        case 'zoek:kies': { const f = L.fouten.find(x => x.i === val);
          if (f) { L.uitleg = f; L.zelf = L.mis === 0; if (L.zelf) s.snap[sleutel(s, f)] = 1; s.fase = 'uitleg'; }
          else { L.mis++; L.mist.push(val); if (L.mis > 1) { L.uitleg = L.fouten[0]; L.zelf = false; s.fase = 'uitleg'; } }
          break; }
        case 'uitleg:ok': { const k = sleutel(s, L.uitleg); s.fout[k] = (s.fout[k] || 0) + 1; if (s.fout[k] > 1) s.snap[k] = 1;
          const n = kost(s, L.zeker && ['dag', 'deur', 'tip', 'stop'].includes(L.uitleg.t)); s.lus += n - 1; s.dubbel = n > 1 ? 1 : 0;
          if (L.soort === 1 && s.keer[L.w] % (HULP + 1) === 0) s.rij.push(s.rij.shift()); // meteen opnieuw met dezelfde droom: het briefje is nog vers. Blijft het misgaan, dan eerst een andere
          volgende(s, nu); break; }

        /* ----- deel 3: kiezen en kijken ----- */
        case 'spoor:kies': { const x = item3(s, L.id), goed = val.v === x.ok, q = 'y3-' + L.id; L.keus = val.v; L.zeker = !!val.zeker; L.goed = goed; stempel(s, goed, L.zeker); s.d3.n++;
          keus(s, q, KAMER[x.soort], nu, val.v); if (goed) { if (s.res[q].n === 1 && !s.res[q].klaar) s.d3.goed++; klaar(s, q, true, nu); }
          else { const n = kost(s, L.zeker); s.lus += n; L.kost = n; if (s.res[q].n < 2) s.d3.her.push(L.id); else klaar(s, q, false, nu); }
          s.fase = 'spooruit'; break; }
        case 'spooruit:ok': start3(s, nu); break;
        case 'heel3:ok': volgende(s, nu); break;

        /* ----- over: Sami, daarna andere levens ----- */
        case 'sami:kies': { const m = s.sami, x = D.sami[s.set].find(y => y.id === m.rij[0]); if (!x || m.uit) return false; const goed = val === x.ok; m.uit = { v: val, goed }; if (goed) m.goed++; break; }
        case 'sami:ok': { const m = s.sami; if (!m.uit) return false; if (m.uit.goed) m.rij.shift(); else m.rij.push(m.rij.shift()); m.uit = null; if (!m.rij.length) lina(s); break; }
        // Lina zit vast op maandag 8 februari: 15 januari is voorbij, de rest nog niet. "Dit kan niet meer" is soms het goede antwoord.
        case 'lkal:wacht': if (L.p >= kal(s).length - 1) linaUit(s, 'laat'); else L.p++; break;
        case 'lkal:nu': s.fase = 'ldeur'; break;
        case 'lkal:dicht': linaUit(s, wens(L.w).regel === 'fix' ? null : 'dicht', 1); break;
        case 'ldeur:terug': s.fase = 'lkal'; break;
        case 'ldeur:kies': L.deur = val; linaUit(s, aanFout(s, val)); break;
        case 'luit:ok': { const m = s.lina; if (L.uit.goed) m.rij.shift(); else m.rij.push(m.rij.shift()); lina(s); break; }
        // een val voor de klas: een bericht met hoogstens één fout. val: { wie 1-4, r, deur, ld, fout }. De code van drie cijfers typt iemand op het bord.
        case 'val:zet': { const f = valFout(val); if (!f || f !== val.fout) { s.valMis = (s.valMis || 0) + 1; break; } s.val = valCode(val); s.fase = 'valuit'; break; }
        case 'valuit:ok': s.fase = s.uit ? 'uit' : 'levens'; break;
        case 'valuit:weer': case 'uit:val': s.fase = 'val'; break;
        case 'uit:door': s.fase = 'levens'; break;
        // tien levens op een rij. Bij vijf een knoop: wie daarna scheurt, valt terug op vijf
        case 'levens:tel': { const m = s.reeks || (s.reeks = { reeks: 0, record: 0 }); m.reeks = val ? m.reeks + 1 : !s.uit && m.reeks >= KNOOP ? KNOOP : 0; m.record = Math.max(m.record, m.reeks); break; }
        case 'levens:ok': if (!s.uit && s.reeks && s.reeks.reeks >= REEKS) { s.uit = 1; s.fase = 'uit'; } break;
        default: return false;
      }
      return true;
    }
    /* de tijd van een deel is om: het tweetal maakt af waar het zit; de volgende maandag begint het volgende deel */
    function tijdOp(s, deel) { if (s.deel === deel) s.tijd = 1; }
    function alles(s, nu) { sluit(s, [KAMER[1], KAMER[2], KAMER.kiezen, KAMER.kijken], nu); }

    /* ---------- een val: drie cijfers, gelijk op laptop en bord ---------- */
    const VR = ['mbo', 'fix', 'bach'];
    function valFout(v) { const R0 = REGEL[v.r]; if (!R0) return null; const a = v.deur !== R0.deur, b = v.ld !== R0.ld; return a && b ? null : a ? 'deur' : b ? 'dag' : 'niets'; }
    const valCode = v => `${v.wie}${VR.indexOf(v.r) + 1}${(v.deur === 'school' ? 3 : 0) + D.ld.findIndex(x => x[0] === v.ld) + 1}`;
    function valVan(code) { const m = /^([1-4])([1-3])([1-6])$/.exec(String(code)); if (!m) return null; const k = +m[3] - 1, v = { wie: +m[1], r: VR[+m[2] - 1], deur: k > 2 ? 'school' : 'link', ld: D.ld[k % 3][0] }; v.fout = valFout(v); return v.fout ? v : null; }

    /* ---------- de titel ---------- */
    // 100 punten: per droom 14 (goud 19, vroeg 16), het hbo-jaar 14 (goud 19), deel 3 samen 24 voor in één keer goed. Elke extra maandag kost 4.
    function punten(s) { const d = Object.values(s.jaren).reduce((a, v) => a + [0, 14, 16, 19][v], 0) + [0, 14, 14, 19][s.hbo], n = items3(s).length, g = s.d3 ? s.d3.goed : 0;
      return Math.max(0, Math.min(100, Math.round(d + 24 * g / n - 4 * s.extra))); }
    function titel(s) { const p = punten(s), x = s.extra; return p >= 76 && x <= 2 ? 0 : p >= 45 && x <= 5 ? 1 : p >= 12 && x <= 11 ? 2 : leerde(s) ? 3 : 4; }
    // las dit tweetal de briefjes? Van wat eerst misging, ging minstens de helft bij de eerstvolgende poging goed (en minstens twee keer)
    function leerde(s) { const mis = Object.values(s.res).filter(r => r.n > 1), raak = mis.filter(r => r.goed && r.n === 2).length; return raak >= 2 && raak * 2 >= mis.length; }

    return { valFout, valCode, valVan, leerde, KNOOP, REEKS, SPRONG, nieuw, doe, tijdOp, alles, punten, titel, heleJaren, maxP, stopMax, breuk, items3, item3, kal, kal2, wens, REGEL, KAMER, naar4 };
  }
  w.YRegels = { Regels, setVan, hash, REGEL };
})(typeof window !== 'undefined' ? window : globalThis);
