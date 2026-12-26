/* Gemaakt door tools/bram/maak.py; niet met de hand wijzigen. */
/* Stuur Bram: alle figuren, zelf getekend in SVG: Bram, Oom Ton, de bellers, de gevolgen en de iconen. Geen style-attributen (CSP). Bron: tools/bram/motor/poppen.js. */
globalThis.BRAM = globalThis.BRAM || {};
(function (B) {
  'use strict';
  const I = '#17161f'; let nr = 0;
  const lijn = `stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

  /* Bram, 19. data-mood: rust, trots, zeker, denkt, betrapt, blij, schrik. data-arm: rust, bel, mega, map, mok, schouders. o.pas: tekst op zijn pasje. o.nr: personeelsnummer. */
  B.bramSvg = o => {
    o = o || {}; const n = ++nr, S = '#efb893', S2 = '#d98f69', H = '#5b2f1e', H2 = '#432014', T = '#d5e4ee', T2 = '#b7cddb';
    const arm = pad => `<path d="${pad}" fill="none" stroke="${I}" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/><path d="${pad}" fill="none" stroke="${T}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>`;
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="${S}" ${lijn}/>`;
    const pas = String(o.pas || 'STAGIAIR');
    return `<svg class="bram" viewBox="-30 20 460 480" data-mood="${o.mood || 'rust'}" data-arm="${o.arm || 'rust'}" role="img" aria-label="Bram, stagiair">
<defs><clipPath id="oL${n}"><ellipse cx="172" cy="214" rx="19" ry="17"/></clipPath><clipPath id="oR${n}"><ellipse cx="234" cy="214" rx="19" ry="17"/></clipPath></defs>
<g class="romp">
<path d="M42 505 C44 424 78 388 146 372 L184 358 H222 L260 372 C328 388 362 424 364 505 Z" fill="${T}" ${lijn}/>
<path d="M94 505 L100 452 M312 505 L306 452" fill="none" ${lijn} stroke-width="5"/>
<path d="M180 318 V366 Q203 388 226 366 V318 Z" fill="${S2}" ${lijn}/>
<path d="M180 350 L203 384 L172 402 L154 366 Z M226 350 L203 384 L234 402 L252 366 Z" fill="#fff" ${lijn}/>
<path d="M203 388 V505" fill="none" stroke="${T2}" stroke-width="5"/>
<path d="M164 378 L196 432 M242 378 L210 432" fill="none" stroke="#1c6b63" stroke-width="11" stroke-linecap="round"/>
<g class="pas"><rect x="158" y="428" width="92" height="62" rx="8" fill="#fff" ${lijn} stroke-width="5"/><rect x="158" y="428" width="92" height="15" rx="6" fill="#1c6b63"/><text x="204" y="${o.nr ? 480 : 466}" text-anchor="middle" font-size="${o.nr ? 38 : 17}" font-weight="800" fill="${I}" font-family="Archivo,Arial,sans-serif" textLength="${o.nr ? 70 : Math.min(78, pas.length * 10)}" lengthAdjust="spacingAndGlyphs" class="rang">${o.nr || pas}</text>${o.nr ? '' : `<path d="M170 478 H238" stroke="#9aa3ad" stroke-width="5" stroke-linecap="round"/>`}</g>
</g>
<g class="hoofdgroep">
<ellipse cx="124" cy="222" rx="15" ry="22" fill="${S}" ${lijn}/><ellipse cx="282" cy="222" rx="15" ry="22" fill="${S}" ${lijn}/>
<path d="M130 152 C124 200 124 244 138 280 C152 314 176 334 203 334 C230 334 254 314 268 280 C282 244 282 200 276 152 C272 122 240 110 203 110 C166 110 134 122 130 152 Z" fill="${S}" ${lijn}/>
<path d="M128 194 C118 150 122 112 150 92 C172 72 236 66 262 88 C288 106 292 148 280 194 C276 182 272 172 270 160 C262 150 250 148 238 150 C222 138 204 146 188 140 C174 146 158 142 142 154 C138 168 134 182 128 194 Z" fill="${H}" ${lijn}/>
<path d="M156 112 C172 98 196 94 214 98 M190 122 C206 112 230 112 246 120" fill="none" stroke="${H2}" stroke-width="6" stroke-linecap="round"/><path d="M150 130 C152 120 156 114 162 110" fill="none" stroke="#8c5236" stroke-width="6" stroke-linecap="round"/>
<g class="blos" fill="#e0745a" opacity=".45"><ellipse cx="156" cy="258" rx="15" ry="9"/><ellipse cx="250" cy="258" rx="15" ry="9"/></g>
<g class="oog"><ellipse cx="172" cy="214" rx="19" ry="17" fill="#fff"/><ellipse cx="234" cy="214" rx="19" ry="17" fill="#fff"/>
<g class="pupil"><circle cx="174" cy="215" r="8.5" fill="${I}"/><circle cx="232" cy="215" r="8.5" fill="${I}"/><circle cx="177" cy="211" r="2.8" fill="#fff"/><circle cx="235" cy="211" r="2.8" fill="#fff"/></g>
<g clip-path="url(#oL${n})"><rect class="lid" x="148" y="166" width="48" height="46" fill="${S}" stroke="${I}" stroke-width="5"/></g><g clip-path="url(#oR${n})"><rect class="lid" x="210" y="166" width="48" height="46" fill="${S}" stroke="${I}" stroke-width="5"/></g>
<ellipse cx="172" cy="214" rx="19" ry="17" fill="none" ${lijn} stroke-width="5"/><ellipse cx="234" cy="214" rx="19" ry="17" fill="none" ${lijn} stroke-width="5"/></g>
<path class="wbL" d="M150 186 Q170 176 194 184" fill="none" stroke="${H2}" stroke-width="10" stroke-linecap="round"/><path class="wbR" d="M212 184 Q236 176 256 186" fill="none" stroke="${H2}" stroke-width="10" stroke-linecap="round"/>
<path d="M206 222 C210 240 214 250 208 256 C202 260 194 258 190 254" fill="none" stroke="${S2}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M184 276 L177 279 M192 274 L187 279 M214 274 L219 279 M222 276 L229 279" fill="none" stroke="#a8664a" stroke-width="3.5" stroke-linecap="round"/>
<g class="mond">
<path class="m m-rust" d="M182 297 H224" fill="none" ${lijn}/>
<path class="m m-trots" d="M180 298 Q206 304 228 289" fill="none" ${lijn}/>
<path class="m m-zeker" d="M178 290 Q204 286 228 290 Q226 312 203 312 Q180 312 178 290 Z" fill="#7a1f27" ${lijn}/>
<path class="m m-denkt" d="M186 299 Q198 293 220 297" fill="none" ${lijn}/>
<path class="m m-betrapt" d="M186 300 H220" fill="none" ${lijn}/>
<path class="m m-blij" d="M176 290 Q203 314 230 290" fill="none" ${lijn}/>
<ellipse class="m m-schrik" cx="203" cy="299" rx="11" ry="9" fill="#7a1f27" ${lijn}/>
</g>
<g class="headset"><path d="M118 210 C112 96 166 58 203 58 C240 58 294 96 288 210" fill="none" stroke="${I}" stroke-width="17"/><path d="M118 210 C112 96 166 58 203 58 C240 58 294 96 288 210" fill="none" stroke="#4a5270" stroke-width="7"/><rect x="100" y="196" width="32" height="54" rx="13" fill="#4a5270" ${lijn}/><rect x="274" y="196" width="32" height="54" rx="13" fill="#4a5270" ${lijn}/><path d="M116 250 C118 292 138 306 162 306" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round"/><ellipse cx="166" cy="306" rx="11" ry="8" fill="${I}"/></g>
</g>
<g class="arm a-bel">${arm('M62 456 Q-6 420 66 316')}${hand(84, 272)}<path d="M76 258 H100 M74 274 H100" fill="none" stroke="${S2}" stroke-width="5" stroke-linecap="round"/></g>
<g class="arm a-mega">${arm('M346 456 Q392 420 322 362')}<path d="M210 306 L246 294 L404 226 V414 L246 338 L210 328 Z" fill="#f0c23b" ${lijn}/><path d="M246 294 V338" ${lijn}/><ellipse cx="404" cy="320" rx="20" ry="94" fill="#c9443a" ${lijn}/><ellipse cx="406" cy="320" rx="9" ry="54" fill="#6b1b1f"/>${hand(302, 360)}</g>
<g class="arm a-map"><path d="M84 396 Q150 380 203 402 Q256 380 322 396 V502 Q256 488 203 506 Q150 488 84 502 Z" fill="#2c5a7d" ${lijn}/><path d="M98 408 Q150 396 197 414 V494 Q150 478 98 490 Z M308 408 Q256 396 209 414 V494 Q256 478 308 490 Z" fill="#fffdf7"/><path d="M203 402 V506" ${lijn}/><path d="M114 426 H180 M114 442 H172 M114 458 H180 M226 426 H292 M226 442 H280 M226 458 H292" fill="none" stroke="#9aa3ad" stroke-width="5" stroke-linecap="round"/>${hand(80, 452)}${hand(326, 452)}</g>
<g class="arm a-mok">${arm('M346 456 Q412 444 392 392')}<path d="M372 306 H424 V356 Q424 372 408 372 H388 Q372 372 372 356 Z" fill="#fff" ${lijn}/><path d="M424 320 Q446 320 444 338 Q442 354 424 352" fill="none" ${lijn}/><path d="M384 322 H412 M384 336 H404" stroke="#c9443a" stroke-width="6" stroke-linecap="round"/><path d="M388 294 q-6 -10 0 -18 M406 294 q-6 -10 0 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${hand(384, 376)}</g>
<g class="arm a-schouders">${arm('M62 452 Q-8 452 8 396')}${arm('M346 456 Q414 452 398 396')}<path d="M-18 378 Q-14 352 10 356 Q34 354 34 380 Q14 396 -18 378 Z" fill="${S}" ${lijn}/><path d="M424 378 Q420 352 396 356 Q372 354 372 380 Q392 396 424 378 Z" fill="${S}" ${lijn}/></g>
</svg>`;
  };

  /* Een beller. p: h haar, hk haarkleur, s huid, t trui, bril. data-mood: vraag, blij, mis, hm */
  B.bellerSvg = (p, mood) => {
    const L = `stroke="${I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, k = p.hk;
    const achter = { lang: `<path d="M50 90 Q46 34 100 32 Q154 34 150 90 L158 160 H42 Z" fill="${k}" ${L}/>`, staart: `<path d="M140 60 Q186 60 176 130 Q160 134 150 116 Q156 90 138 82 Z" fill="${k}" ${L}/>`, afro: `<circle cx="100" cy="72" r="62" fill="${k}" ${L}/>`, hoofddoek: `<path d="M46 96 Q44 28 100 28 Q156 28 154 96 L164 170 H36 Z" fill="${k}" ${L}/>` }[p.h] || '';
    const voor = { kort: `<path d="M54 84 Q48 36 100 34 Q152 36 146 84 Q138 62 120 60 Q96 66 70 58 Q58 66 54 84 Z" fill="${k}" ${L}/>`, krul: `<path d="M52 88 Q38 70 54 58 Q52 38 74 40 Q86 24 102 34 Q122 22 130 42 Q150 42 146 60 Q162 74 148 88 Q142 66 124 66 Q112 74 100 64 Q86 76 74 64 Q58 68 52 88 Z" fill="${k}" ${L}/>`, lang: `<path d="M54 92 Q52 38 100 38 Q148 38 146 92 Q138 62 104 54 Q78 76 54 92 Z" fill="${k}" ${L}/>`, staart: `<path d="M54 86 Q50 36 100 36 Q150 36 146 86 Q132 58 100 58 Q66 58 54 86 Z" fill="${k}" ${L}/>`, knot: `<circle cx="100" cy="24" r="17" fill="${k}" ${L}/><path d="M54 86 Q50 38 100 36 Q150 38 146 86 Q130 54 100 58 Q72 54 54 86 Z" fill="${k}" ${L}/>`, pet: `<path d="M54 78 Q50 32 100 32 Q150 32 146 78 Z" fill="${p.t}" ${L}/><path d="M50 78 Q100 62 166 80 Q172 92 156 90 Q100 76 54 88 Z" fill="${p.t}" ${L}/>`, afro: `<path d="M56 82 Q62 54 100 52 Q138 54 144 82 Q100 62 56 82 Z" fill="${k}"/>`, hoofddoek: `<path d="M56 100 Q52 46 100 46 Q148 46 144 100 Q142 140 100 146 Q58 140 56 100 Z" fill="none" stroke="${k}" stroke-width="13"/><path d="M50 98 Q46 40 100 40 Q154 40 150 98 M62 104 Q58 53 100 53 Q142 53 138 104" fill="none" ${L} stroke-width="4"/>` }[p.h] || '';
    return `<svg class="persoon" viewBox="0 0 200 200" data-mood="${mood || 'vraag'}" aria-hidden="true">${achter}
<path d="M24 206 Q26 160 78 154 H122 Q174 160 176 206 Z" fill="${p.t}" ${L}/><path d="M84 132 V156 Q100 170 116 156 V132 Z" fill="${p.s}" ${L}/>
<path d="M54 86 Q52 146 100 148 Q148 146 146 86 Q144 44 100 44 Q56 44 54 86 Z" fill="${p.s}" ${L}/>
<g class="oogjes" fill="${I}"><circle cx="82" cy="96" r="5.5"/><circle cx="120" cy="96" r="5.5"/></g><g class="ooglach" fill="none" ${L}><path d="M75 97 Q82 90 89 97 M113 97 Q120 90 127 97"/></g>
<g class="wenk" fill="none" stroke="${p.h === 'hoofddoek' ? I : k}" stroke-width="6" stroke-linecap="round"><path class="wl" d="M72 80 Q82 75 91 80"/><path class="wr" d="M111 80 Q120 75 130 80"/></g>
<path d="M100 100 Q108 112 98 114" fill="none" ${L} stroke-width="4"/>
<path class="mm mm-vraag" d="M90 130 Q101 125 112 130" fill="none" ${L}/><path class="mm mm-blij" d="M82 125 Q101 139 120 125" fill="none" ${L}/><path class="mm mm-mis" d="M86 133 Q101 122 116 133" fill="none" ${L}/><path class="mm mm-hm" d="M88 130 H114" fill="none" ${L}/>
${p.bril ? `<g fill="#ffffff44" ${L} stroke-width="4"><circle cx="82" cy="96" r="15"/><circle cx="120" cy="96" r="15"/><path d="M97 94 Q101 90 105 94"/></g>` : ''}${voor}</svg>`;
  };

  /* Oom Ton: weet alles van horen zeggen. Een gewone oom, met koffie. */
  B.tonSvg = mood => `<svg class="ton" viewBox="0 0 300 330" data-mood="${mood || 'rust'}" role="img" aria-label="Oom Ton"><g ${lijn}>
<path d="M18 336 Q20 246 104 232 H196 Q280 246 282 336 Z" fill="#55624a"/><path d="M104 232 L150 270 L196 232 L206 252 L150 296 L94 252 Z" fill="#e9e2d2"/><path d="M150 296 V336" />
<ellipse cx="62" cy="146" rx="15" ry="21" fill="#e6a98b"/><ellipse cx="238" cy="146" rx="15" ry="21" fill="#e6a98b"/>
<path d="M66 128 Q62 54 150 52 Q238 54 234 128 Q246 240 150 242 Q54 240 66 128 Z" fill="#e6a98b"/>
<path d="M64 134 Q46 104 70 84 Q76 100 88 98 Q76 118 78 142 Z M236 134 Q254 104 230 84 Q224 100 212 98 Q224 118 222 142 Z" fill="#a9a49c"/>
<path d="M112 74 Q150 60 190 76" fill="none" stroke="#c98a6d" stroke-width="5"/>
<path d="M92 122 Q112 112 132 120 M168 120 Q188 112 208 122" fill="none" stroke="#8d8780" stroke-width="11"/>
<circle cx="112" cy="146" r="6" fill="${I}"/><circle cx="188" cy="146" r="6" fill="${I}"/><path d="M96 138 Q112 131 128 138 M172 138 Q188 131 204 138" fill="none" stroke-width="5"/>
<path d="M150 142 Q172 166 160 176 Q150 183 140 177" fill="none" stroke="#c98a6d"/>
<path class="tonmond" d="M122 206 Q150 202 178 206 Q174 226 150 226 Q126 226 122 206 Z" fill="#7a1f27"/>
<path d="M150 188 Q122 182 104 204 Q128 206 150 198 Q172 206 196 204 Q178 182 150 188 Z" fill="#a9a49c"/></g>
<g ${lijn}><path d="M232 262 H282 V306 Q282 320 268 320 H246 Q232 320 232 306 Z" fill="#fff"/><path d="M232 276 Q214 276 214 291 Q214 306 232 306" fill="none"/><circle cx="262" cy="318" r="19" fill="#e6a98b"/></g></svg>`;

  /* Wat er later gebeurt. Geen foto van een echte plek, geen logo. */
  B.gevolg = (soort, p) => {
    const L = `stroke="${I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, bin = (m) => B.bellerSvg(p, m).replace(/^<svg[^>]*>|<\/svg>$/g, '');
    const kop = p ? `<svg x="8" y="92" width="112" height="112" viewBox="0 0 200 200">${bin('mis')}</svg>` : '';
    const t = (x, y, s, w, f) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="900" font-size="${s}" fill="${f || I}"${w ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ''}>`;
    const teken = {
      deur: `<rect width="200" height="200" fill="#8bb8c9"/><rect y="170" width="200" height="30" fill="#5d8797"/><rect x="88" y="22" width="92" height="150" fill="#b5532f" ${L}/><rect x="102" y="38" width="64" height="44" fill="#9a4224" ${L} stroke-width="4"/><circle cx="102" cy="112" r="6" fill="#ffd84d" ${L} stroke-width="4"/><g transform="rotate(-6 134 100)"><rect x="98" y="84" width="74" height="32" rx="4" fill="#fff" ${L}/>${t(135, 108, 22, 56, '#b3231a')}DICHT</text></g>`,
      bank: `<rect width="200" height="200" fill="#c9b8d8"/><rect x="118" y="24" width="60" height="44" rx="4" fill="#fff" ${L}/><path d="M130 56 L142 42 L152 52 L166 36" fill="none" ${L}/><rect x="14" y="104" width="176" height="64" rx="18" fill="#6a8f5a" ${L}/><rect x="6" y="122" width="34" height="58" rx="14" fill="#5a7c4b" ${L}/><rect x="162" y="122" width="34" height="58" rx="14" fill="#5a7c4b" ${L}/>`,
      zoek: `<rect width="200" height="200" fill="#33415e"/><circle cx="170" cy="32" r="14" fill="#ffe79a"/><rect x="92" y="84" width="96" height="68" rx="6" fill="#fff" ${L}/><path d="M80 156 H198 L190 172 H88 Z" fill="#c9ced6" ${L}/><circle cx="134" cy="112" r="15" fill="none" ${L}/><path d="M146 124 L162 140" ${L}/>${t(135, 120, 22)}?</text>`,
      brief: `<rect width="200" height="200" fill="#e9c1a4"/><g transform="rotate(5 140 100)"><rect x="92" y="34" width="92" height="122" rx="4" fill="#fff" ${L}/><path d="M106 60 H168 M106 74 H158 M106 88 H168" fill="none" stroke="#9aa3ad" stroke-width="6" stroke-linecap="round"/><g transform="rotate(-10 138 122)"><rect x="98" y="104" width="82" height="34" rx="6" fill="none" stroke="#c0281d" stroke-width="6"/>${t(139, 129, 19, 66, '#c0281d')}BETALEN</text></g></g>`,
      dief: `<rect width="200" height="200" fill="#2b2d42"/><path d="M200 150 Q150 150 138 118 Q132 100 148 96 L200 92 Z" fill="#17161f" ${L}/><g transform="rotate(-18 112 92)"><circle cx="92" cy="84" r="20" fill="#ffd84d" ${L}/><circle cx="86" cy="84" r="6" fill="#2b2d42"/><path d="M112 84 H158 V98 H148 V88 H138 V100 H128 V90 H112 Z" fill="#ffd84d" ${L}/></g><path d="M150 96 q-18 -6 -24 4 q12 -2 18 6 M150 108 q-18 -2 -22 8 q12 -4 20 2" fill="#f0a98c" ${L} stroke-width="4"/>`,
      borden: `<rect width="200" height="200" fill="#bcd3c0"/><rect y="172" width="200" height="28" fill="#93b09a"/><path d="M146 190 V34" stroke="${I}" stroke-width="13" stroke-linecap="round"/><path d="M146 190 V34" stroke="#a5703f" stroke-width="5" stroke-linecap="round"/><path d="M96 38 H168 L186 52 L168 66 H96 Z" fill="#fff" ${L}/><path d="M192 78 H120 L102 92 L120 106 H192 Z" fill="#ffd84d" ${L}/><path d="M108 52 H156 M130 92 H180" stroke="#7d8794" stroke-width="6" stroke-linecap="round"/>`,
      bed: `<rect width="200" height="200" fill="#3a4766"/><rect x="118" y="20" width="62" height="38" rx="6" fill="#17161f" ${L}/>${t(149, 47, 21, 50, '#ff8d7e')}10:15</text><path d="M10 186 V104 M190 186 V132" stroke="${I}" stroke-width="12" stroke-linecap="round"/><rect x="10" y="126" width="180" height="46" rx="10" fill="#fff" ${L}/>`,
      goed: `<rect width="200" height="200" fill="#f3d780"/><circle cx="146" cy="58" r="30" fill="#0f7a52" ${L}/><path d="M131 60 L142 71 L163 47" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` }[soort];
    const rest = soort === 'goed' ? `<svg x="14" y="46" width="160" height="160" viewBox="0 0 200 200">${bin('blij')}</svg>` : soort === 'bed' ? `<svg x="6" y="62" width="100" height="100" viewBox="0 0 200 200">${bin('hm')}</svg><path d="M74 176 Q70 128 104 126 H186 Q194 126 194 136 V176 Z" fill="#7fa3c7" ${L}/>` : kop;
    return `<svg class="persoon gevolg" viewBox="0 0 200 200" data-mood="${soort === 'goed' ? 'blij' : soort === 'bed' ? 'hm' : 'mis'}" aria-hidden="true">${teken}${rest}</svg>`;
  };

  B.icoon = {
    telefoon: `<svg viewBox="0 0 120 90" aria-hidden="true"><g stroke="${I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M18 84 L28 44 H92 L102 84 Z" fill="#4a5270"/><rect x="42" y="52" width="36" height="22" rx="4" fill="#cfe9d8"/><g class="hoorn"><path d="M8 34 Q8 10 60 10 Q112 10 112 34 L108 42 H88 L84 30 H36 L32 42 H12 Z" fill="#4a5270"/></g></g></svg>`,
    geluid: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 15 H14 L24 7 V33 L14 25 H6 Z" fill="currentColor"/><g class="aan" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M29 14 Q33 20 29 26 M33 9 Q41 20 33 31"/></g><path class="uit" d="M29 14 L38 26 M38 14 L29 26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
    mega: `<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="${I}" stroke-width="4" stroke-linejoin="round"><path d="M6 20 L18 17 L48 5 V43 L18 31 L6 29 Z" fill="#f0c23b"/><ellipse cx="48" cy="24" rx="6" ry="19" fill="#c9443a"/><path d="M20 32 L24 44 H32 L29 35 Z" fill="#fff"/></g></svg>`,
    fluister: `<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M8 8 H52 V34 H30 L20 44 V34 H8 Z" fill="#fff"/><path d="M20 21 h.1 M30 21 h.1 M40 21 h.1" stroke-width="7"/></g></svg>`,
    map: `<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="26" cy="21" r="14" fill="#fff"/><path d="M37 32 L50 44" stroke-width="8"/></g></svg>`,
    hand: `<svg viewBox="0 0 90 110" aria-hidden="true"><path d="M20 8 L20 78 L36 64 L48 94 L62 88 L50 59 L72 57 Z" fill="#fff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/></svg>`
  };
})(globalThis.BRAM);
