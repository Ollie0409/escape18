/* Origin: platform/core/resultcode.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/resultcode.js HEAD:live/core/resultcode.js` shows the live changes. */
/* Escape 18 platform: offline result code (SPEC "Offline fallback" level 2, PLAN v3 VE6).
   Base: 35 data bits (7 symbols from ALPH). Data bits, MSB first: lessonIdx 5 | roomsDone 3 | roomsTotal 3 | firstRightPct10 4 |
   hints 4 | pre 3 | post 3 | checkMax 3 | minutes 6 | finished 1. Since F6 (data minimisation, control room 12 December 2026)
   pre and post are always 7 (unknown) and checkMax 0: a code never carries the start and end check, and decode() does not
   return those fields.
   The short code of the ordinary lesson (the 7 data symbols plus a checksum, 8 symbols shown XXXX-XXXX) is gone with the les
   mode: encode() makes only the long code, and decode() refuses an 8 symbol code with err 'kort'.
   Long code (live wedstrijd): the 7 data symbols, then 4 extension symbols (20 bits), then one checksum symbol:
   12 symbols shown XXXX-XXXX-XXXX. Extension bits, MSB first (version 2, PLAN v3 SP1): ver 2 (= 2) | name 6 (index into
   TEAM_NAMES, 63 = none) | n30 4 | n15 4 | n0 4. n30, n15 and n0 count the completed questions of the lesson that gave 30, 15
   and 0 points (core/score.js): with them score() gives exactly the points and the care score of the pupil app, and with
   roomsDone the class goal. 4 bits hold up to 15 per count; the longest lesson has 14 questions.
   Version 1 (fase 3: firstRight 6 | firstHint 6, the old score) is refused with err 'oud': its counts cannot give a care
   score. Version 1 was never deployed; the live page tells the teacher in plain words. No personal data: a name index from a
   fixed list and counts only.
   Checksum: (sum over the data symbols of value * weight_i) mod 32, weights 1, 3, 5, ... (odd), so that every single-character
   substitution changes the checksum (an even weight would miss some changes, e.g. weight 2 with delta 16).
   SLUGS is append-only: the index of a lesson is part of every code already handed out. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.E18P_ResultCode = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  // Append-only. Never reorder or remove.
  var SLUGS = ['eerste-maand', 'verzekerd', 'eerste-bijbaan', 'op-kamers', 'studiefinanciering', 'route-18', 'belasting-terug',
    'eerste-bijbaan-mbo', 'rekening-blijft-liggen', 'studiefinanciering-mbo', 'je-eerste-stem', 'je-eerste-contract',
    'nu-kopen-later-betalen', 'werkproef-1',
    // Lesson factory wave 2 (19 Nov 2026). Append-only: the index is part of every result code.
    'zorgpremie-achterstand', 'lenen-en-rood-staan', 'huurder-rechten', 'toeslag-terugbetalen', 'studieschuld', 'werk-rechten',
    // Lesson factory 4 Dec 2026 (PR #35, listed in PR #41).
    'maandbudget', 'bankzaken', 'kopen-onder-druk',
    // Lesson factory 4 Dec 2026 (04h, listed in PR #45).
    'je-eerste-maand-vmbo',
    // Pilot trial, 19 Dec 2026: the reserve address of Route 18 (version 1.1, route-18-v11/), for a result code in a race class.
    'route-18-v11'];
  var FIELDS = [['lessonIdx', 5], ['roomsDone', 3], ['roomsTotal', 3], ['pct10', 4], ['hints', 4], ['pre', 3], ['post', 3], ['checkMax', 3], ['minutes', 6], ['finished', 1]];
  var EXT = [['ver', 2], ['name', 6], ['n30', 4], ['n15', 4], ['n0', 4]];
  var UNKNOWN = 7, NO_NAME = 63, EXT_VER = 2, EXT_OLD = 1;

  function clampInt(v, lo, hi) { v = Math.round(Number(v)); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  function checksum(vals, n) { var s = 0; for (var i = 0; i < (n || 7); i++) s += vals[i] * (2 * i + 1); return s % 32; }
  function group(s) { var out = []; for (var i = 0; i < s.length; i += 4) out.push(s.slice(i, i + 4)); return out.join('-'); }
  // Pack fields [[name, bits]] of v into 5-bit symbols (count symbols, MSB first). Every packing here fits in 53 bits.
  function pack(fields, v, count) {
    var bits = 0, syms = [];
    fields.forEach(function (fd) { bits = bits * Math.pow(2, fd[1]) + v[fd[0]]; });
    for (var i = count - 1; i >= 0; i--) { syms[i] = bits % 32; bits = Math.floor(bits / 32); }
    return syms;
  }
  function unpack(fields, syms) {
    var bits = 0, v = {};
    for (var j = 0; j < syms.length; j++) bits = bits * 32 + syms[j];
    for (var f = fields.length - 1; f >= 0; f--) { var p = Math.pow(2, fields[f][1]); v[fields[f][0]] = bits % p; bits = Math.floor(bits / p); }
    return v;
  }

  // r: {slug, roomsDone, roomsTotal, firstRightPct, hints, minutes, finished, score: {n30, n15, n0}, name} (name: an index into
  // TEAM_NAMES, or none). Always the long wedstrijd code; a missing score counts as no completed question.
  function encode(r) {
    r = r || {};
    var idx = SLUGS.indexOf(r.slug);
    if (idx < 0) throw new Error('onbekende les: ' + r.slug);
    var total = clampInt(r.roomsTotal, 0, 7);
    var v = {
      lessonIdx: idx,
      roomsDone: Math.min(clampInt(r.roomsDone, 0, 7), total),
      roomsTotal: total,
      pct10: clampInt(Math.round(clampInt(r.firstRightPct, 0, 100) / 10), 0, 10),
      hints: clampInt(r.hints, 0, 15),
      pre: UNKNOWN, // F6: never a check score in a code
      post: UNKNOWN,
      checkMax: 0,
      minutes: clampInt(r.minutes, 0, 63),
      finished: r.finished ? 1 : 0
    };
    var syms = pack(FIELDS, v, 7); // 35 bits fit in a double exactly
    var sc = r.score && typeof r.score === 'object' ? r.score : {}, nm = r.name;
    var x = { ver: EXT_VER, name: (typeof nm === 'number' && Math.floor(nm) === nm && nm >= 0 && nm < NO_NAME) ? nm : NO_NAME,
      n30: clampInt(sc.n30 || 0, 0, 15), n15: clampInt(sc.n15 || 0, 0, 15), n0: clampInt(sc.n0 || 0, 0, 15) };
    syms = syms.concat(pack(EXT, x, 4));
    syms.push(checksum(syms, syms.length));
    return group(syms.map(function (k) { return ALPH[k]; }).join(''));
  }

  function normalise(str) { return String(str == null ? '' : str).toUpperCase().replace(/[\s-]/g, ''); }

  function decode(str) {
    var s = normalise(str);
    if (s.length !== 8 && s.length !== 12) return { ok: false, err: 'lengte' };
    if (s.length === 8) return { ok: false, err: 'kort' }; // F6: the short code of the removed les mode
    var syms = [], n = s.length - 1;
    for (var i = 0; i < s.length; i++) { var k = ALPH.indexOf(s[i]); if (k < 0) return { ok: false, err: 'teken' }; syms.push(k); }
    if (checksum(syms, n) !== syms[n]) return { ok: false, err: 'controle' };
    var v = unpack(FIELDS, syms.slice(0, 7));
    if (v.lessonIdx >= SLUGS.length) return { ok: false, err: 'les' };
    if (v.roomsDone > v.roomsTotal || v.pct10 > 10) return { ok: false, err: 'waarde' };
    var out = {
      ok: true, err: null, code: group(s),
      slug: SLUGS[v.lessonIdx], roomsDone: v.roomsDone, roomsTotal: v.roomsTotal, firstRightPct: v.pct10 * 10, hints: v.hints,
      minutes: v.minutes, finished: v.finished === 1, score: null, name: null
    };
    var x = unpack(EXT, syms.slice(7, 11));
    if (x.ver === EXT_OLD) return { ok: false, err: 'oud' }; // the old score (fase 3): no care score possible
    if (x.ver !== EXT_VER) return { ok: false, err: 'versie' };
    out.score = { n30: x.n30, n15: x.n15, n0: x.n0 };
    out.name = x.name === NO_NAME ? null : x.name;
    return out;
  }

  return { ALPH: ALPH, SLUGS: SLUGS, encode: encode, decode: decode, normalise: normalise };
});
