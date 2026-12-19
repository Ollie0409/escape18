/* Origin: platform/core/protocol.js on main f2da35f, copied for the live mode (PLAN v3 4.8). platform/ stays as on main; `git diff f2da35f:platform/core/protocol.js HEAD:live/core/protocol.js` shows the live changes. */
/* Escape 18 platform: wire protocol constants, ids and the event whitelist (SPEC "Wire protocol").
   The event whitelist is ported from the repo backend/Code.gs (TYPES, validators, CODE_RE), restricted to the pupil types the relay
   accepts. Teacher feedback types (feedback, plan, reuse) are dropped. Unknown fields are dropped; missing required fields drop the event.
   F6 (data minimisation): the start and end check ('check') and the closing 1 to 5 ratings ('pupil_feedback') are no longer
   accepted either: the lesson engines still send them, the relay acks the frame and drops the events unread. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.E18P_Protocol = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var V = 1;
  var ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var B62 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  var CODE_RE = /^[A-HJ-NP-Z2-9]{5}$/;
  var TEAM_RE = /^[A-Za-z0-9]{10}$/;
  // PLAN v3 VE4 and DO16. Class code: 5 random characters plus 2 check characters made with a secret (the Worker checks them
  // before a class object is reached). Recovery code: 8 random characters plus 2 check characters (typing errors). Both use
  // CODE_ALPH: no 0, O, 1, I or L. The first 5 characters of a class code are the lesson's class code (CODE_RE, engine).
  var CODE_ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var CLASS_RE = /^[A-HJKMNP-Z2-9]{7}$/;
  var RECOVERY_RE = /^[A-HJKMNP-Z2-9]{10}$/;
  // Teacher key: 43 characters from B62 = 256 bits. The relay keeps only hashKey(key).
  var KEY_RE = /^[A-Za-z0-9]{43}$/;
  var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
  var PRODUCT_RE = /^escape18-[a-z0-9-]{1,40}$/;
  var SESSION_RE = /^[A-Za-z0-9]{10}$/;
  var ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
  var VERSION_RE = /^[A-Za-z0-9._-]{1,60}$/;
  var MAX_FRAME = 65536, MAX_BATCH = 200;
  // VE3: 20 teams per class by default, the teacher can raise it to 30.
  var MAX_TEAMS = 20, MAX_TEAMS_UP = 30;
  var LATE_MS = 60000;         // lesson events that arrive this long after the end still count (the last bundle, a paced resend)
  var STOP_GRACE_MS = 30000;   // DO8: after the timer reaches 0, 30 s "Maak je vraag af", then the alarm stops the lesson
  var HTTP_ONLINE_MS = 25000;  // a team on the fallback counts as online this long after its last request
  var RECOVERY_TRIES = 5, RECOVERY_LOCK_MS = 10 * 60 * 1000; // DO16: 5 wrong recovery codes, then 10 minutes closed
  // SP2: game forms. 'klasdoel' (default for everyone): one class goal, no team on the board. 'race': the class goal plus the
  // top 3 on care score. The teacher switches with one click ({t:'vorm', vorm}), also during the lesson.
  // 'banen' (decision Olivier, 19 December 2026, replaces v3 "geen racebanen" for this form only): the race to the exit, one
  // lane per team in a fixed name order (never sorted on the score, no place numbers in the lanes), a short animation on the
  // board for a right answer and a calm other one for a wrong one; the top 3 can be shown or hidden with one click.
  var VORMEN = ['klasdoel', 'race', 'banen'];
  // Pilot trial (decision Olivier, 19 December 2026): these lessons may run live only as a documented trial in pilot classes
  // whose teacher opts in, with a key (pilot key or test key), never as an ordinary live lesson. In the live catalog they carry
  // wedstrijd: 'proef' (never true; tools/pilotpoort.py rule 4). The lesson files stay byte-identical to main.
  var PROEF_LESSEN = ['route-18', 'route-18-v11', 'verzekerd'];
  // After the lesson: one tap question per team, "Maakte de race de les leuker?" ({t:'mening', v}). Kept per team only until
  // the class is wiped, never shown per team; the teacher sees the class count from MIN_MENING answers, the anonymous counts
  // (relay/src/tellingen.js) keep it from 5 teams as well.
  var MENING = ['ja', 'beetje', 'nee'];
  var MIN_MENING = 5;
  // SP2: class goal = round(teams x rooms of the lesson x GOAL_FACTOR), at least 1. The factor is set again after the trial lessons.
  var GOAL_FACTOR = 0.6;
  var ENDED_TTL_MS = 10 * 60 * 1000, HARD_TTL_MS = 12 * 60 * 60 * 1000;
  var COLOURS = ['Oranje', 'Blauw', 'Groen', 'Paars', 'Geel', 'Rood', 'Turquoise', 'Roze', 'Grijs', 'Bruin'];
  var STATES = ['lobby', 'running', 'ended'];
  var TIMER_ACTIONS = ['start', 'pause', 'resume', 'add'];
  // Class mode. Only the wedstrijd (live class mode, PLAN v3) since F6: the ordinary lesson with live viewing ('les') was removed
  // from live/ and the relay for data minimisation (control room 12 December 2026). A request without a mode means wedstrijd.
  var MODES = ['wedstrijd'];
  // Wedstrijdmodus team names: fixed list, assigned by the relay (first free one). No free text and no switching (PLAN v3 LE2;
  // choosing a name is LE5 in the backlog). Order is part of the protocol: append only once deployed (the index is in the
  // wedstrijd result code). Reviewed in fase 4a (pupil voice and compliance): docs/wedstrijdmodus/teamnamen-toets.md.
  var TEAM_NAMES = [
    'De Tegoedtijgers', 'De Budgetbevers', 'De Saldospechten', 'De Huurhazen', 'De Loonleeuwen',
    'De Bonnetjesberen', 'De Polispelikanen', 'De Renterobben', 'De Belastingbizons', "De Zorgzebra's",
    'De Kassakraaien', 'De Pinpingu\u00efns', "De Bijbaanbeluga's", 'De Spaarmuizen', 'De Rekeningreigers',
    'De Muntmarmotten', "De Centencavia's", 'De Begrotingsbijen', 'De Premiepanters', "De Banklama's",
    'De Studiekameleons', "De Factuurflamingo's", "De Aflossingsalpaca's", "De Kortingskoala's", 'De Huishoudhamsters',
    'De Fooienforellen', 'De Vakantiegeldvossen', 'De Stagestieren', 'De Dossierdolfijnen', 'De Werkwolven',
    'De Opslagotters', 'De Garantiegiraffen', 'De Kostenkangoeroes', 'De Valutavalken', "De Bufferpanda's",
    'De Maandmieren', 'De Kluiskikkers', 'De Zakgeldzeehonden', 'De Pensioenpauwen', 'De Dekkingsdassen'
  ];
  // Message types per direction (unknown types are ignored by both sides).
  // Teacher frames need the teacher key: on a socket the first frame is {t:'sleutel', key}, on the fallback a header.
  // Teacher commands (PLAN v3 4.4 'opdracht'): timer (pause, resume, add), state, lesson, lock {on}, admit {team | all},
  // teams {max}, vorm {vorm} (klasdoel or race), weg {team, on} (DO9: take a team out of the class views, and back), hernoem
  // {team} (DO9: the next free name from the list; never free text) and wipe
  // ("Nu wissen"). On a pupil connection they are refused ('docent') and counted. 'Bord leeg' and 'uitlichten' (DO6) need no
  // relay: the board shows only what the teacher device draws; uitlichten pauses the class with the timer command.
  // The ack only confirms frames ({t:'ack', seq} or {t:'ack', upto, s}). The class goal goes to pupils as its own message
  // ({t:'doel', open, goal}): in the welcome, with every fallback request, and as a broadcast only when the number of open
  // rooms or of teams changes (S4).
  // mening (pupil, after the lesson): {t:'mening', v: 'ja' | 'beetje' | 'nee'}; the relay confirms it to that team only
  // ({t:'mening', ok}) and gives the teacher only the class count ({t:'meningen', n, teams} and, from MIN_MENING answers, ja,
  // beetje and nee). Never who chose what.
  // eindstand (DO7, DM2): at the end of a wedstrijd the relay sends the final team states once to the teacher device, which
  // runs podium, class result and the debrief locally from then on, also after the class is wiped.
  var MSG = {
    pupilToRelay: ['hello', 'events', 'mening', 'ping'],
    teacherToRelay: ['sleutel', 'hello', 'timer', 'state', 'lesson', 'lock', 'admit', 'teams', 'vorm', 'weg', 'hernoem', 'wipe', 'ping'],
    relayToClient: ['welcome', 'error', 'ack', 'pong', 'snapshot', 'team', 'timer', 'state', 'lesson', 'wait', 'waiting', 'lock', 'teams', 'vorm', 'doel', 'eindstand', 'weg', 'naam', 'mening', 'meningen']
  };
  var TEACHER_ONLY = ['timer', 'state', 'lesson', 'lock', 'admit', 'teams', 'vorm', 'weg', 'hernoem', 'wipe'];
  // gone: the class was wiped ("Deze les bestaat niet meer"); docent: a teacher frame without the key; rate: too many frames;
  // taken: another device took over the lesson with the recovery code; druk: too many sockets for this class right now (not final:
  // the client tries again or moves to the fallback).
  var ERRORS = ['no-class', 'ended', 'full', 'key', 'team', 'role', 'bad-frame', 'gone', 'docent', 'rate', 'taken', 'druk'];

  // ---------- validators (Code.gs) ----------
  function vInt(lo, hi) { return function (v) { return (typeof v === 'number' && Math.floor(v) === v && v >= lo && v <= hi) ? v : undefined; }; }
  function vBool(v) { return typeof v === 'boolean' ? v : undefined; }
  function vId(v) { return (typeof v === 'string' && ID_RE.test(v)) ? v : undefined; }
  function vLang(v) { return (typeof v === 'string' && /^[a-z]{2}$/.test(v)) ? v : undefined; }
  function vChoice(v) {
    if (typeof v === 'number') return (isFinite(v) && Math.abs(v) <= 1e7) ? v : undefined;
    if (typeof v === 'string') return vId(v);
    if (Array.isArray(v) && v.length >= 1 && v.length <= 20 && v.every(function (x) { return vId(x) !== undefined; })) return v.slice();
    return undefined;
  }
  function vRooms(v) {
    if (typeof v === 'number') return vInt(1, 50)(v);
    if (Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every(function (x) { return vId(x) !== undefined; })) return v.slice();
    return undefined;
  }
  var SEC = vInt(0, 86400);
  var TYPES = {
    teacher_start: { f: { variant: vId, rooms: vRooms, lang: vLang }, need: [] },
    start: { f: { variant: vId, lang: vLang }, need: [] },
    // PLAN v3 4.2 and DM1: no seconds per question or per room; right (SP1) says whether the answer was right in the end.
    answer: { f: { room: vId, q: vId, choice: vChoice, first: vBool, tries: vInt(1, 20), hint: vBool, right: vBool }, need: ['room', 'q', 'first'] },
    room: { f: { room: vId }, need: ['room'] },
    lock: { f: { opened: vBool }, need: ['opened'] },
    end: { f: { sec: SEC }, need: [] }
  };

  // Teacher free text scrubber (Code.gs scrubText_). Pupil events carry no free text; kept for parity and tests.
  function scrubText(s) {
    var t = String(s).slice(0, 2000).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
    t = t.replace(/[^\s@]+@[^\s@]+/g, '[e-mailadres weggehaald]');
    t = t.replace(/[A-Za-z0-9._%+-]+ ?[(\[]at[)\]] ?[A-Za-z0-9.-]+/gi, '[e-mailadres weggehaald]');
    t = t.replace(/(?:\+|00)?\d(?:[ ().\/-]{0,3}\d){8,16}/g, function (m) { var n = m.replace(/\D/g, '').length; return n >= 9 && n <= 15 ? '[telefoonnummer weggehaald]' : m; });
    return t.trim().slice(0, 500);
  }

  // One raw engine event to a clean one, or null. why (optional object) gets the reason in why.r.
  // Output shape = engine shape: {type, product, version, class, session, data}.
  function cleanEvent(x, why) {
    var no = function (r) { if (why) why.r = r; return null; };
    if (!x || typeof x !== 'object' || Array.isArray(x)) return no('geen object');
    var type = typeof x.type === 'string' ? x.type : '';
    if (!Object.prototype.hasOwnProperty.call(TYPES, type)) return no('onbekend type');
    var T = TYPES[type];
    if (typeof x.product !== 'string' || !PRODUCT_RE.test(x.product)) return no(type + ': product');
    var session = x.session == null ? '' : String(x.session);
    if (!SESSION_RE.test(session)) return no(type + ': session');
    var c = x['class'] == null ? '' : String(x['class']).trim().toUpperCase();
    var cls = CODE_RE.test(c) ? c : 'GEEN';
    var version = (typeof x.version === 'string' && VERSION_RE.test(x.version)) ? x.version : 'onbekend';
    var d = (x.data && typeof x.data === 'object' && !Array.isArray(x.data)) ? x.data : {};
    var data = {};
    Object.keys(T.f).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) return;
      var v = T.f[k](d[k]);
      if (v !== undefined) data[k] = v;
    });
    for (var i = 0; i < T.need.length; i++) if (!Object.prototype.hasOwnProperty.call(data, T.need[i])) return no(type + ': ' + T.need[i]);
    return { type: type, product: x.product, version: version, 'class': cls, session: session, data: data };
  }

  // ---------- SHA-256 and HMAC (synchronous, plain JS: the same in the Worker, Node and a browser tab) ----------
  var K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
    0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70,
    0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function utf8(s) {
    s = String(s);
    if (typeof TextEncoder === 'function') return Array.prototype.slice.call(new TextEncoder().encode(s));
    var b = [], e = unescape(encodeURIComponent(s));
    for (var i = 0; i < e.length; i++) b.push(e.charCodeAt(i));
    return b;
  }
  // bytes (array of 0..255) -> 32 bytes
  function sha256Bytes(bytes) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var m = bytes.slice(), bitLen = bytes.length * 8;
    m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    for (var s = 7; s >= 0; s--) m.push(s >= 4 ? 0 : (bitLen >>> (s * 8)) & 0xff); // lengths below 2^32 bits
    var W = new Array(64);
    for (var off = 0; off < m.length; off += 64) {
      for (var i = 0; i < 16; i++) W[i] = (m[off + 4 * i] << 24) | (m[off + 4 * i + 1] << 16) | (m[off + 4 * i + 2] << 8) | m[off + 4 * i + 3];
      for (i = 16; i < 64; i++) {
        var x = W[i - 15], y = W[i - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var t1 = (h + S1 + ((e & f) ^ (~e & g)) + K256[i] + W[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = [];
    for (i = 0; i < 8; i++) out.push((H[i] >>> 24) & 0xff, (H[i] >>> 16) & 0xff, (H[i] >>> 8) & 0xff, H[i] & 0xff);
    return out;
  }
  function hex(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16); return s; }
  function sha256(str) { return hex(sha256Bytes(utf8(str))); }
  function hmacBytes(key, msg) {
    var k = utf8(key), b = 64;
    if (k.length > b) k = sha256Bytes(k);
    while (k.length < b) k.push(0);
    var ipad = k.map(function (x) { return x ^ 0x36; }), opad = k.map(function (x) { return x ^ 0x5c; });
    return sha256Bytes(opad.concat(sha256Bytes(ipad.concat(utf8(msg)))));
  }
  function hmac(key, msg) { return hex(hmacBytes(key, msg)); }
  // What the relay stores instead of a teacher key or a recovery code.
  function hashKey(s) { return sha256('e18-sleutel:' + String(s)); }
  // Constant-time compare of two hex strings.
  function sameHash(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return d === 0;
  }

  // ---------- ids ----------
  // Uniform random characters (rejection sampling, no modulo bias).
  function randomString(n, alphabet) {
    alphabet = alphabet || B62;
    var out = '', c = (typeof crypto !== 'undefined' && crypto && crypto.getRandomValues) ? crypto : null;
    var lim = 256 - (256 % alphabet.length);
    while (out.length < n) {
      var a = new Uint8Array(n * 2);
      if (c) c.getRandomValues(a); else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
      for (var j = 0; j < a.length && out.length < n; j++) if (a[j] < lim) out += alphabet[a[j] % alphabet.length];
    }
    return out;
  }
  function digits(c) { return (String(c || '').match(/[2-9]/g) || []).length; }
  // Two check characters from CODE_ALPH for `base`: HMAC-SHA256 with `secret` (class code), or a plain hash (secret '').
  function checkChars(kind, base, secret) {
    var h = secret ? hmacBytes(secret, kind + ':' + base) : sha256Bytes(utf8(kind + ':' + base));
    return CODE_ALPH[((h[0] << 8) | h[1]) % CODE_ALPH.length] + CODE_ALPH[((h[2] << 8) | h[3]) % CODE_ALPH.length];
  }
  // Valid class code format: 7 characters from CODE_ALPH; the first 5 have fewer than 4 digits (4+ digits = engine "no logging" code).
  // Whether the check characters are right needs the secret: checkClassCode.
  function isClassCode(c) { return typeof c === 'string' && CLASS_RE.test(c) && digits(c.slice(0, 5)) < 4; }
  function checkClassCode(c, secret) { return isClassCode(c) && c.slice(5) === checkChars('klas', c.slice(0, 5), secret || ''); }
  function newClassCode(secret, rand) {
    rand = rand || randomString;
    var b; do b = rand(5, CODE_ALPH); while (digits(b) >= 4);
    return b + checkChars('klas', b, secret || '');
  }
  // The class code that the lesson itself sees (?klas= and the 'class' field of its events): the first 5 characters.
  function lessonCode(c) { c = String(c || ''); return c.length === 7 ? c.slice(0, 5) : c; }
  // Recovery code (DO16): 8 random characters plus 2 check characters made with the same secret as class codes. Without the
  // secret nobody can make a code that passes the check, so random tries by someone who knows the class code are refused in
  // the Worker before they reach the class and never use up the teacher's 5 tries (F1 review). A typo by the teacher is refused
  // the same way and costs no try either.
  function newRecoveryCode(rand, secret) { var b = (rand || randomString)(8, CODE_ALPH); return b + checkChars('herstel', b, secret || ''); }
  function checkRecoveryCode(c, secret) { return typeof c === 'string' && RECOVERY_RE.test(c) && c.slice(8) === checkChars('herstel', c.slice(0, 8), secret || ''); }
  function classGoal(teams, rooms) { var n = Math.round((teams || 0) * (rooms || 0) * GOAL_FACTOR); return n < 1 ? 1 : n; }
  function newTeamId(rand) { return (rand || randomString)(10, B62); }
  function newKey(rand) { return (rand || randomString)(43, B62); }
  function normCode(s) { return String(s == null ? '' : s).toUpperCase().replace(/[\s.-]/g, ''); }
  function teamLabel(n) { return 'Team ' + n + ' ' + COLOURS[(n - 1) % COLOURS.length]; }
  function teamColour(n) { return COLOURS[(n - 1) % COLOURS.length]; }
  // Name for index i of TEAM_NAMES, or null for anything that is not a valid index (never coerces strings).
  function teamName(i) { return (typeof i === 'number' && Math.floor(i) === i && i >= 0 && i < TEAM_NAMES.length) ? TEAM_NAMES[i] : null; }

  // ---------- frames ----------
  // Parse a text frame (string) or accept an object. Returns {ok, msg, err}.
  function parseFrame(raw) {
    var msg = raw;
    if (typeof raw === 'string') {
      if (raw.length > MAX_FRAME) return { ok: false, err: 'bad-frame' };
      try { msg = JSON.parse(raw); } catch (e) { return { ok: false, err: 'bad-frame' }; }
    }
    if (!msg || typeof msg !== 'object' || Array.isArray(msg) || typeof msg.t !== 'string') return { ok: false, err: 'bad-frame' };
    return { ok: true, msg: msg };
  }
  function encodeFrame(msg) { return JSON.stringify(msg); }

  // Remaining ms of a timer object at server time serverNow.
  function timerLeft(timer, serverNow) {
    if (!timer) return 0;
    if (timer.running && typeof timer.endsAt === 'number') return Math.max(0, timer.endsAt - serverNow);
    return Math.max(0, timer.leftMs || 0);
  }

  return {
    V: V, ALPH: ALPH, B62: B62, CODE_RE: CODE_RE, TEAM_RE: TEAM_RE, KEY_RE: KEY_RE, SLUG_RE: SLUG_RE, PRODUCT_RE: PRODUCT_RE,
    CODE_ALPH: CODE_ALPH, CLASS_RE: CLASS_RE, RECOVERY_RE: RECOVERY_RE,
    MAX_FRAME: MAX_FRAME, MAX_TEAMS: MAX_TEAMS, MAX_TEAMS_UP: MAX_TEAMS_UP, MAX_BATCH: MAX_BATCH, VORMEN: VORMEN, PROEF_LESSEN: PROEF_LESSEN, MENING: MENING, MIN_MENING: MIN_MENING, GOAL_FACTOR: GOAL_FACTOR, classGoal: classGoal, ENDED_TTL_MS: ENDED_TTL_MS, HARD_TTL_MS: HARD_TTL_MS,
    STOP_GRACE_MS: STOP_GRACE_MS, LATE_MS: LATE_MS, HTTP_ONLINE_MS: HTTP_ONLINE_MS, RECOVERY_TRIES: RECOVERY_TRIES, RECOVERY_LOCK_MS: RECOVERY_LOCK_MS,
    COLOURS: COLOURS, MODES: MODES, TEAM_NAMES: TEAM_NAMES, STATES: STATES, TIMER_ACTIONS: TIMER_ACTIONS, MSG: MSG, ERRORS: ERRORS, TEACHER_ONLY: TEACHER_ONLY,
    EVENT_TYPES: Object.keys(TYPES), cleanEvent: cleanEvent, scrubText: scrubText,
    sha256: sha256, hmac: hmac, hashKey: hashKey, sameHash: sameHash,
    randomString: randomString, isClassCode: isClassCode, checkClassCode: checkClassCode, newClassCode: newClassCode, lessonCode: lessonCode,
    newRecoveryCode: newRecoveryCode, checkRecoveryCode: checkRecoveryCode, newTeamId: newTeamId, newKey: newKey,
    normCode: normCode, teamLabel: teamLabel, teamColour: teamColour, teamName: teamName, parseFrame: parseFrame, encodeFrame: encodeFrame, timerLeft: timerLeft
  };
});
