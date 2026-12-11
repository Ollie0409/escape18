/** @OnlyCurrentDoc */
/* Escape 18 results endpoint, v2.12 (11 Dec 2026, counting the start pages; one deploy brings v2.8 to v2.12 live):
   - doPost {action:'start', page:'<path>', lesson:'<slug>'}: a teacher tapped the big button "Open de les" on one of the three start
     pages (/start/havo-vwo.html, /start/vmbo.html, /start/mbo.html). Stores one row in the new tab "start" with only the day
     (Europe/Amsterdam, no time), the page (allow-list START_PAGES) and the lesson slug (must be in lessons.json). No code, no IP address,
     no user agent, no free text, no person. Rows are deleted START_KEEP_MONTHS (12) months after that day by dailyJob. At most
     START_PER_DAY rows per day for everyone together; a filled honeypot (website) is answered like a success and not stored.
     Answers always carry action:'start'. The three start pages are also in VISIT_PAGES, so a letter code (?s=) on them is counted as before.
   v2.11 (11 Dec 2026, counting letter links for the March 2027 postal mailing):
   - doPost {action:'visit', s:'<CODE>', page:'<path>'}: someone came in through the code (?s=CODE) in a letter to a school or school
     board. Stores one row in the new tab "brieven" with only the day (Europe/Amsterdam, no time), the code (5 capitals or digits) and
     the page (short allow-list VISIT_PAGES). No IP address, no user agent, no free text, no person; a code names a school or board,
     never a person. Rows are deleted VISIT_KEEP_MONTHS (12) months after that day by dailyJob (its own wipe, like purgeInterest_).
     At most VISIT_PER_DAY rows per day for everyone together; a filled honeypot (website) is answered like a success and not stored.
     Answers always carry action:'visit', so the website can tell an older backend (ok:true, ignored:1) from this one.
   - doPost interest: optional field s (same code check); a valid code is stored in the new 7th column "code" of the tab interesse
     (a row without a code keeps its 6 cells). An invalid s is ignored, the request itself is handled as before.
   v2.10 (4 Dec 2026, pilot feedback; one deploy brings v2.8, v2.9 and v2.10 live):
   - Optional fixed choices, never text: feedback.second (what the teacher needs for a second lesson), feedback.colleague (which roles
     at the school might also use it), pupil_feedback.hard (the hardest part). Tabs Feedback and Lessen and the weekly digest show them.
     Older engines that do not send them keep working; pay and decider stay valid.
   - check.items[].choice (chosen option id) and check.items[].ctl (control question); type tally: class counts the teacher types in
     (pairs, 3-4 right before and after, control question), also under a Nee code and without teacher_start, tab Klasgetallen.
   - answer.right (final verdict, so "answer shown" becomes measurable) and room.clue (0 to 2 tries at the room clue) are kept for the
     item analysis after each lesson (pilot quality report, 4 Dec 2026). Stored in the events tab only; no tab changes.
   v2.9 (4 Dec 2026, privacy audit findings 3, 6, 7, 9 and 10):
   - Class summary (doGet action=class): every count under MIN_PAIRS is null (ended, lock.reached/opened, rooms[].started/finished,
     questions[].n, questions[].hints, questions[].wrong.n), so no count of 0, 1 or 2 pairs leaves the Sheet; the klasrapport shows
     "minder dan 3".
   - Pupil events (start, check, answer, room, lock, pupil_feedback, end) are refused without a valid Ja code (a code with four or more
     digits is a Nee code, no code is GEEN). They are stored only when a teacher_start for that code came in during the last 6 h
     (CacheService ts:CODE, script property TS as the fallback). Pupil events that come in before their teacher_start (for example when
     the teacher's first send got lost) wait at most HOLD_SEC in CacheService, never in the Sheet, and go into the Sheet when the
     teacher_start arrives; otherwise they expire. For now not for the Je eerste maand engines (START_LATE): they send teacher_start
     only when the class timer starts.
   - Limits per class code and per session beside the global ones: CLASS_MAX_SESSIONS pupil sessions per code, SESSION_MAX_ROWS rows per
     session, CLASS_ROWS_PER_MIN rows per code per minute. At most MAX_EVENTS (50) new events are written per request; an older engine
     that sends up to 200 at once gets ok:false error 'more' for the rest and sends them again (stored ones are dropped by eid), so nothing
     is lost. All rows of a request go into the Sheet with one setValues under the script lock (the lock every writer uses).
   - Teacher feedback: decider is either a value of the list DECIDERS or free text; names that maybeName_ finds in worked, notworked and
     a free-text decider are replaced by "[naam weggehaald]" before they are stored.
   - dailyJob: purgeText_ and purgeInterest_ each run in their own try before readAll_, so a slow or failing read never stops a wipe;
     the weekly digest shows the last wipe that worked and the last error.
   v2.8 (4 Dec 2026: teacher feedback also takes pay (150/300/niet/weetniet), decider (who decides about paying, a role,
   cleaned like free text and wiped after TEXT_DAYS) and quote (may the answer be used as a quote); tab Feedback and the digest show them, the digest
   without the decider text). v2.7 (3 Dec 2026: action "interest" for the button Ik wil meer weten on the website, tab interesse kept 12 months; privacy panel: class summary only up to CLASS_DAYS after the last row of a class; teacher free text
   wiped TEXT_DAYS after receipt by dailyJob; weekly digest without free text; receipt carries v). v2.6 (1 Dec 2026: duplicate events dropped by eid, in doPost via CacheService and when reading). v2.5 (1 Dec 2026: digest flags possible names in teacher feedback; delete reminder from 14 days before 31 Aug 2027). v2.4 (1 Dec 2026: appendRow only, no lost rows under load; delete date 31 Aug 2027). v2.3 (9 Nov 2026: own test events left out of tabs and digest). Google Apps Script bound to the results Sheet, deployed as a web app
   (Execute as: Me, Who has access: Anyone). Follows /home/claude/e18_dev/LOGGING_SPEC.md plus backend-v2/CLIENT_SPEC.md.

   What it does, all without the owner:
   - doPost: stores anonymous lesson events in the tab "events" (8 columns, eid since v2.6). Every event is checked against a
     whitelist per type; unknown types and unknown fields are dropped; teacher free text loses anything that looks like an
     e-mail address, phone number or (v2.9) name before it is stored. Pupil events only under a Ja code with a teacher_start (v2.9).
   - doGet?action=class&code=XXXXX[&product=escape18-...]: a JSON summary of one class for the teacher screen, only when at
     least MIN_PAIRS pupil sessions (pairs) took part; never session ids or raw rows, no count under MIN_PAIRS (v2.9). Cached
     CACHE_SEC seconds, rate limited.
   - doPost with {action:'interest'} (v2.7): a teacher asked for information about one lesson on the website. Checks the e-mail
     address and the lesson (a live slug in lessons.json on the site), stores one row in the tab "interesse" and sends one info
     mail. Never more than one info mail per address per 24 h, whatever the lesson (a request for another lesson within those 24 h
     is stored with mail_sent "overgeslagen" and answered with today:true, so the website shows the links itself), at most
     INTEREST_PER_HOUR info mails per hour and INTEREST_PER_DAY per 24 h in total (then busy: the website shows its mail button).
   - dailyJob (time trigger, every night): wipes teacher free text older than TEXT_DAYS and deletes rows in the tab interesse that
     are older than 12 months (each in its own try, first), then rewrites the tabs Klassen, Vragen, Lessen and Feedback, so the Sheet
     reads without formulas.
   - weeklyDigest (time trigger, Monday 08:00-09:00 Europe/Amsterdam): one plain e-mail to the owner.
   - installTriggers: run once by the owner from the editor (asks for the new permissions). removeTriggers undoes it.
   Functions ending in _ are private (Apps Script hides them from the Run menu). */

// ---------- settings ----------
const SHEET = 'events';
const HEAD = ['received', 'type', 'product', 'version', 'class', 'session', 'data', 'eid']; // eid: v2.6, random id per event from the engine
const EID_RE = /^[a-z0-9]{8}$/, EID_TTL = 21600; // 6 h, the CacheService maximum; older repeats are dropped when reading
const TZ = 'Europe/Amsterdam';
const MIN_PAIRS = 3;              // fewer pairs in a class: no summary; any number over fewer than this is left out of the summary
const CACHE_SEC = 60;             // class summaries are cached this long
const MAX_BODY = 200000, MAX_DATA = 5000, MAX_TEXT = 500;
const MAX_IN = 200;               // events read from one request (the engines send up to 200 at once); more are left out
const MAX_EVENTS = 50;            // v2.9: new events written per request; the rest of a bigger batch gets ok:false 'more' and comes again
const POST_ROWS_PER_MIN = 6000;   // all classes together; a normal class sends about 30 events per pair per lesson
// v2.9 limits per class code and per session (privacy audit 4 Dec 2026, findings 9 and 10). Counted in CacheService under the lock.
const TS_SEC = 21600;             // a teacher_start opens its class code for pupil events for 6 h (the CacheService maximum)
const HOLD_SEC = 7200;            // pupil events that come before their teacher_start wait at most 2 h in CacheService, never in the Sheet
const HOLD_CHARS = 90000;         // per session waiting (a CacheService value holds at most 100 kB)
const CLASS_MAX_SESSIONS = 80;    // pupil sessions per class code in 6 h (Je eerste maand: every pupil alone, a new session per mission)
const SESSION_MAX_ROWS = 300;     // rows per session in 6 h (a pair sends about 30 to 40 per lesson)
const CLASS_ROWS_PER_MIN = 1200;  // rows per class code per minute
const LOCK_MS = 10000;            // doPost waits at most this long for the script lock, then answers busy (the engine sends again)
// v2.9, for now: the Je eerste maand engines send teacher_start only when the teacher starts the class timer, not when the teacher
// chooses Ja, so a Ja class that never uses the timer has none. For these products pupil events under a Ja code are stored without a
// teacher_start (all other checks apply). Remove a product here once its engine sends teacher_start at the Ja choice.
const START_LATE = ['escape18-eerste-maand', 'escape18-je-eerste-maand-vmbo', 'escape18-je-eerste-maand-a2'];
const GET_PER_MIN = 600, GET_COMPUTES_PER_MIN = 60;
const LOW_PCT = 40, LOW_MIN_N = 5, ROOM_LOW_PCT = 30;
const DELETE_BY = '2027-08-31', DELETE_BY_IF_CONTINUED = '2027-08-31'; // as promised on privacy.html (B5, Olivier 1 Dec 2026: one date)
const REMIND_DAYS = 14; // the weekly digest shows the delete reminder from two weeks before DELETE_BY
const BACKEND_V = '2.12';  // in every doPost receipt, so the platform chat can see which version is deployed
const CLASS_DAYS = 30;   // v2.7: the class summary can be requested up to 30 days after the last row of that class, then not
const TEXT_DAYS = 90;    // v2.7: teacher free text (feedback worked/notworked, v2.8 also decider) is wiped 90 days after receipt (dailyJob)
const PAY = ['150', '300', 'niet', 'weetniet'];
const PAY_NL = { '150': '150 euro per jaar', '300': '300 euro per jaar', niet: 'niet', weetniet: 'weet ik niet' }; // v2.8 (4 Dec 2026): feedback.pay, "Zou uw school voor extra's iets willen betalen?" (euro per jaar)
// v2.9: feedback.decider, "Wie beslist dat op uw school?", as a choice list (the engines still send free text until the list is built;
// both are accepted, free text without names).
const DECIDERS = ['teamleider', 'sectie', 'directie', 'ict', 'weetniet'];
const DECIDER_NL = { teamleider: 'teamleider', sectie: 'sectie', directie: 'directie', ict: 'ICT', weetniet: 'weet ik niet' };
const SHEET_CELL_LIMIT = 10000000;
// Our own tests: events before DATA_FROM, class codes starting with TST, and codes listed in the script property TEST_CODES
// (comma separated) are left out of the tabs and the weekly digest. Nothing is deleted. Script property DATA_FROM overrides the date.
const DATA_FROM = '2026-11-09T12:00:00Z';
const LEVELS = ['pro', 'vmbo', 'havo', 'vwo', 'mbo', 'anders'];
const WHEN = ['deze week', 'deze maand', 'later'];
const SINCE = ['week', 'maand', 'langer'];
// v2.10 (pilot feedback, 4 Dec 2026): fixed choices, never text. feedback.second: what the teacher needs to give the lesson a second time;
// feedback.colleague: which roles at the school might also use it (roles, never names); pupil_feedback.hard: the hardest part for the pair.
const SECOND = ['niets', 'tijd', 'ict', 'aanpassing', 'akkoord', 'anders'];
const COLLEAGUES = ['mentoren', 'vak', 'lob', 'sectie', 'niemand', 'weetniet'];
const MOMENTS = ['les', 'terugblik', 'voormeting']; // tally.moment (v2.10): class counts the teacher types in, never pupil data
const HARD = ['uitleg', 'regels', 'rekenen', 'samen', 'techniek', 'niets'];
const SECOND_NL = { niets: 'niets, ik kan het zo', tijd: 'een lesuur in het rooster', ict: 'hulp van ICT', aanpassing: 'een aangepaste versie', akkoord: 'akkoord van sectie of leiding', anders: 'anders' };
const COLLEAGUES_NL = { mentoren: 'mentoren', vak: 'collega\'s van mijn vak', lob: 'decaan of LOB', sectie: 'een andere sectie', niemand: 'niemand', weetniet: 'weet ik niet' };
const WISHES = ['zorgverzekering', 'abonnementen', 'verzekeringen', 'belasting', 'budget', 'studiekeuze', 'studiefinanciering', 'wonen', 'werk', 'anders']; // pupil_feedback.wish: a fixed topic id, never text
const MONTHS_NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;
const SLUG_RE = /^escape18-[a-z0-9-]{1,40}$/;
const SESSION_RE = /^[A-Za-z0-9]{10}$/;
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const VERSION_RE = /^[A-Za-z0-9._-]{1,60}$/;
const PUPIL_TYPES = ['start', 'check', 'answer', 'room', 'lock', 'pupil_feedback', 'end'];

// ---------- what may be stored: per type the allowed fields (value or undefined) and the fields an event cannot do without ----------
const SEC = vInt_(0, 86400);
const TYPES = {
  teacher_start: { f: { variant: vId_, rooms: vRooms_, lang: vLang_ }, need: [] },
  start: { f: { variant: vId_, lang: vLang_ }, need: [] },
  check: { f: { phase: vOneOf_(['start', 'end']), form: vOneOf_(['A', 'B']), score: vInt_(0, 100), max: vInt_(1, 100), items: vItems_, ceil: vBool_ }, need: ['phase', 'score', 'max'] },
  answer: { f: { room: vId_, q: vId_, choice: vChoice_, first: vBool_, tries: vInt_(1, 20), hint: vBool_, sec: SEC, right: vBool_ }, need: ['room', 'q', 'first'] },
  room: { f: { room: vId_, sec: SEC, clue: vInt_(0, 2) }, need: ['room'] },
  lock: { f: { opened: vBool_, sec: SEC }, need: ['opened'] },
  pupil_feedback: { f: { fun: vInt_(1, 5), learned: vInt_(1, 5), wish: vOneOf_(WISHES), hard: vOneOf_(HARD) }, need: ['fun', 'learned'] },
  end: { f: { sec: SEC }, need: [] },
  feedback: { f: { again: vOrNull_(vOneOf_(['ja', 'twijfel', 'nee'])), used: vOneOf_(['heel', 'kort', 'deels']), pupils: vOrNull_(vInt_(0, 500)), minutes: vOrNull_(vInt_(0, 600)), worked: vText_, notworked: vText_, pay: vOneOf_(PAY), decider: vDecider_, quote: vBool_, second: vOneOf_(SECOND), colleague: vOneOf_(COLLEAGUES) }, need: [] },
  tally: { f: { moment: vOneOf_(MOMENTS), pairs: vInt_(1, 60), pre3: vInt_(0, 60), post3: vInt_(0, 60), xpre: vInt_(0, 60), xpost: vInt_(0, 60),
    days: vInt_(0, 120), read: vOneOf_(['alle', 'meer', 'minder']), both: vOneOf_(['ja', 'deels', 'nee']), tech: vInt_(0, 45), debrief: vInt_(0, 45),
    issue: vBool_ }, need: ['moment', 'pairs'] },
  plan: { f: { product: vSlug_, when: vOneOf_(WHEN), level: vOneOf_(LEVELS) }, need: ['product', 'when'] },
  reuse: { f: { product: vSlug_, times: vInt_(2, 5), since: vOneOf_(SINCE) }, need: ['product'] }
};

function vInt_(lo, hi) { return function (v) { return (typeof v === 'number' && Math.floor(v) === v && v >= lo && v <= hi) ? v : undefined; }; }
function vOneOf_(list) { return function (v) { return list.indexOf(v) >= 0 ? v : undefined; }; }
function vOrNull_(f) { return function (v) { return v === null ? null : f(v); }; }
function vBool_(v) { return typeof v === 'boolean' ? v : undefined; }
function vId_(v) { return (typeof v === 'string' && ID_RE.test(v)) ? v : undefined; }
function vLang_(v) { return (typeof v === 'string' && /^[a-z]{2}$/.test(v)) ? v : undefined; }
function vSlug_(v) { return (typeof v === 'string' && SLUG_RE.test(v)) ? v : undefined; }
function vText_(v) { return typeof v === 'string' ? scrubText_(v) : undefined; }
// v2.8: feedback.decider, who decides about paying at the school (a role, e.g. "teamleider"); cleaned like free text, at most 120 characters.
function vShort_(v) { return typeof v === 'string' ? scrubText_(v).slice(0, 120) : undefined; }
// v2.9: a value of DECIDERS (also typed as "Teamleider", "ICT" or "weet ik niet"), else free text as in v2.8.
function vDecider_(v) {
  if (typeof v !== 'string') return undefined;
  const k = v.trim().toLowerCase().replace(/\s+/g, ' ');
  if (DECIDERS.indexOf(k) >= 0) return k;
  if (k === 'weet ik niet') return 'weetniet';
  return vShort_(v);
}
function isDecider_(v) { return DECIDERS.indexOf(v) >= 0; }
// A Ja code: a valid class code with fewer than four digits (the engines: four or more digits is a Nee code, also after a typo).
function jaCode_(c) { return CODE_RE.test(c) && (c.match(/[2-9]/g) || []).length < 4; }
// An option id, ids (multi), or a number entered as an amount. Never free text.
function vChoice_(v) {
  if (typeof v === 'number') return (isFinite(v) && Math.abs(v) <= 1e7) ? v : undefined;
  if (typeof v === 'string') return vId_(v);
  if (Array.isArray(v) && v.length >= 1 && v.length <= 20 && v.every(function (x) { return vId_(x) !== undefined; })) return v.slice();
  return undefined;
}
// Engine: number of rooms. Lesson 1 (d34): list of room ids.
function vRooms_(v) {
  if (typeof v === 'number') return vInt_(1, 50)(v);
  if (Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every(function (x) { return vId_(x) !== undefined; })) return v.slice();
  return undefined;
}
function vItems_(v) {
  if (!Array.isArray(v) || v.length < 1 || v.length > 50) return undefined;
  const out = [];
  for (let i = 0; i < v.length; i++) {
    const x = v[i];
    if (!x || typeof x !== 'object' || vId_(x.q) === undefined || typeof x.right !== 'boolean') return undefined;
    const it = { q: x.q, right: x.right };
    if (x.conf === 1 || x.conf === 2 || x.conf === 3) it.conf = x.conf; // 1 gok, 2 een beetje, 3 heel zeker; anything else is dropped, the item stays
    if (vId_(x.choice) !== undefined) it.choice = x.choice;             // v2.10: the chosen option id, never text
    if (x.ctl === true) it.ctl = true;                                   // v2.10: control question, not taught in the lesson
    out.push(it);
  }
  return out;
}
// Teacher free text: no control characters, no e-mail addresses, no phone numbers (9 to 15 digits with spaces, dots, dashes,
// slashes or brackets between them). Amounts like 1.410,00, dates like 06-11-2026 and times like 10.30-11.20 stay.
function scrubText_(s) {
  let t = String(s).slice(0, 2000).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  t = t.replace(/[^\s@]+@[^\s@]+/g, '[e-mailadres weggehaald]');
  t = t.replace(/[A-Za-z0-9._%+-]+ ?[(\[]at[)\]] ?[A-Za-z0-9.-]+/gi, '[e-mailadres weggehaald]');
  t = t.replace(/(?:\+|00)?\d(?:[ ().\/-]{0,3}\d){8,16}/g, function (m) { const n = m.replace(/\D/g, '').length; return n >= 9 && n <= 15 ? '[telefoonnummer weggehaald]' : m; });
  return t.trim().slice(0, MAX_TEXT);
}

// v2.5: does a teacher's free text look like it holds a name? Two capitalised words in a row (not common words; de/van/der between
// them allowed), or a first name from a short list. v2.9 also: a title (mevrouw, mevr., meneer, dhr., juf, meester ...) or initials
// followed by a surname ("mevr. el Amrani", "J. de Vries"); the words of a name must be separated by spaces only.
// v2.5 only flagged (the digest says "mogelijk naam, handmatig wissen"); since v2.9 doPost replaces every name it finds by
// "[naam weggehaald]" before storing, and the flag is left for rows stored earlier. Pupils send no text.
const NAME_STOP = ('De Het Een Ik Wij We Zij Ze Hij Die Dit Dat Deze Er Ook Maar En Of Als Toen Want Dus Nog Wel Niet Geen Veel Goed Leuk Mooi Na Bij In ' +
  'Op Voor Met Van Naar Over Door Om Uit Tot Alle Sommige Meeste Leerlingen Klas Kamer Kamers Les Lessen Escape Route Verzekerd Google Chromebook ' +
  'Chromebooks Ja Nee Docent Docenten Havo Vwo Mbo Vmbo Hbo Wo Nederland Nederlands Engels Duits Frans Maandag Dinsdag Woensdag Donderdag Vrijdag ' +
  'Januari Februari Maart April Mei Juni Juli Augustus September Oktober November December Kamers Papier Week Volgende Eerste Tweede Derde Laatste').split(' ');
const FIRST_NAMES = ('Daan Sem Lucas Levi Finn Noah Liam Luuk Milan Jesse Bram Thijs Lars Ruben Tim Sven Thomas Jayden Mohammed Mohamed Adam Noud Julian ' +
  'Gijs Stijn Max Mats Jens Teun Hugo Owen Emma Julia Sophie Lotte Lisa Fleur Eva Sara Anna Tess Noor Lieke Isa Fenna Sanne Femke Iris Anouk Esmee ' +
  'Lynn Yara Fatima Amira Zoë Zoe Nina Mila Saar Evi Jasmijn Lina Sofie Elif Ayoub Youssef Ibrahim Rayan Kevin Dennis Mark Jan Pieter Kees Henk ' +
  'Marieke Linda Mariska Ingrid Annemiek').split(' ');
const NAME_TITLES = ('mevrouw mevr mw meneer mnr dhr heer juf juffrouw meester').split(' ');
const NAME_PARTICLES = ('de van der den ten ter te het el al ben bin da di du la le von').split(' '); // Anne de Vries, mevr. el Amrani
// The names in a text as [start, end] character spans, in order.
function nameSpans_(text) {
  const t = String(text || ''), toks = [], spans = [];
  if (!t) return spans;
  const re = /[A-Za-zÀ-ÖØ-öø-ÿ'-]+/g;
  let m;
  while ((m = re.exec(t))) toks.push({ w: m[0], a: m.index, b: m.index + m[0].length });
  const set = function (list) { const o = {}; list.forEach(function (w) { o[w] = true; }); return o; };
  const stop = set(NAME_STOP), first = set(FIRST_NAMES), title = set(NAME_TITLES), part = set(NAME_PARTICLES);
  const cap = function (w) { return /^[A-ZÀ-ÖØ-Þ][a-zß-öø-ÿ'-]+$/.test(w); };
  const gap = function (j) { return t.slice(toks[j - 1].b, toks[j].a); };
  const initial = function (j) { return /^[A-Z]$/.test(toks[j].w) && t.charAt(toks[j].b) === '.'; };
  // From token k on: particles and capitalised words separated by spaces. Returns the index of the last capitalised word, or -1.
  // mode 'title' or 'initial': right after a title or initials, so the first gap may hold the dot ("mevr. el Amrani"); after a title a
  // common word with a capital also counts ("meneer Goedhart", "juf Mei").
  const run = function (k, mode) {
    let last = -1;
    for (let j = k + 1; j < toks.length; j++) {
      const g = gap(j), w = toks[j].w, lw = w.toLowerCase();
      if (!(/^[ \t]{1,3}$/.test(g) || (mode !== 'plain' && j === k + 1 && /^\.[ \t]{0,3}$/.test(g)))) break;
      if (part[lw]) continue; // trailing particles do not move last
      if (cap(w) && (mode === 'title' || !stop[w])) { last = j; continue; }
      break;
    }
    return last;
  };
  let i = 0;
  while (i < toks.length) {
    const w = toks[i].w, lw = w.toLowerCase();
    let from = -1, to = -1;
    if (title[lw] && (i + 1 < toks.length)) { const e = run(i, 'title'); if (e >= 0) { from = i + 1; to = e; } }
    if (from < 0 && initial(i)) {
      let k = i;
      while (k + 1 < toks.length && initial(k + 1) && /^\.[ \t]?$/.test(gap(k + 1))) k++;
      const e = run(k, 'initial'); if (e >= 0) { from = i; to = e; }
    }
    if (from < 0 && first[w]) { const e = run(i, 'plain'); from = i; to = e >= 0 ? e : i; }
    if (from < 0 && cap(w) && !stop[w]) { const e = run(i, 'plain'); if (e >= 0) { from = i; to = e; } }
    if (from >= 0) { spans.push([toks[from].a, toks[to].b]); i = to + 1; } else i++;
  }
  return spans;
}
function maybeName_(text) { return nameSpans_(text).length > 0; }
// v2.9: every name nameSpans_ finds becomes "[naam weggehaald]".
function stripNames_(text) {
  const s = String(text || ''), spans = nameSpans_(s);
  let out = s;
  for (let k = spans.length - 1; k >= 0; k--) out = out.slice(0, spans[k][0]) + '[naam weggehaald]' + out.slice(spans[k][1]);
  return out;
}
// v2.9, doPost only (not when reading rows back, so a name in an older row keeps its flag in the digest): names out of the teacher's text.
function noNames_(d) {
  ['worked', 'notworked', 'decider'].forEach(function (k) {
    if (typeof d[k] !== 'string' || !d[k] || (k === 'decider' && isDecider_(d[k]))) return;
    d[k] = stripNames_(d[k]).slice(0, k === 'decider' ? 120 : MAX_TEXT);
  });
}

// One raw event (from a client, or a row read back) to a clean one, or null. why (optional) gets the reason.
function cleanEvent_(x, why) {
  const no = function (r) { if (why) why.r = r; return null; };
  if (!x || typeof x !== 'object' || Array.isArray(x)) return no('geen object');
  const type = typeof x.type === 'string' ? x.type : '';
  if (!Object.prototype.hasOwnProperty.call(TYPES, type)) return no('onbekend type');
  const T = TYPES[type];
  if (typeof x.product !== 'string' || !SLUG_RE.test(x.product)) return no(type + ': product');
  const session = x.session == null ? '' : String(x.session);
  if (!SESSION_RE.test(session)) return no(type + ': session');
  const c = x['class'] == null ? '' : String(x['class']).trim().toUpperCase();
  const cls = type === 'plan' ? 'GEEN' : CODE_RE.test(c) ? c : 'GEEN';
  const version = (typeof x.version === 'string' && VERSION_RE.test(x.version)) ? x.version : 'onbekend';
  const d = (x.data && typeof x.data === 'object' && !Array.isArray(x.data)) ? x.data : {};
  const data = {};
  Object.keys(T.f).forEach(function (k) {
    if (!Object.prototype.hasOwnProperty.call(d, k)) return;
    const v = T.f[k](d[k]);
    if (v !== undefined) data[k] = v;
  });
  for (let i = 0; i < T.need.length; i++) if (!Object.prototype.hasOwnProperty.call(data, T.need[i])) return no(type + ': ' + T.need[i]);
  if (type === 'check' && data.score > data.max) return no('check: score > max');
  if (type === 'tally' && ['pre3', 'post3', 'xpre', 'xpost'].some(function (k) { return data[k] > data.pairs; })) return no('tally: count > pairs');
  const eid = (typeof x.eid === 'string' && EID_RE.test(x.eid)) ? x.eid : '';
  return { type: type, product: x.product, version: version, cls: cls, session: session, data: data, eid: eid };
}

// ---------- web app ----------
function doPost(e) {
  const raw = (e && e.postData && typeof e.postData.contents === 'string') ? e.postData.contents : '';
  if (!raw) return json_({ ok: false, error: 'empty' });
  if (raw.length > MAX_BODY) return json_({ ok: false, error: 'too large' });
  let body;
  try { body = JSON.parse(raw); } catch (err) { return json_({ ok: false, error: 'bad json' }); }
  if (body && typeof body === 'object' && !Array.isArray(body) && body.action === 'interest') return json_(interest_(body)); // v2.7
  if (body && typeof body === 'object' && !Array.isArray(body) && body.action === 'visit') return json_(visit_(body)); // v2.11
  if (body && typeof body === 'object' && !Array.isArray(body) && body.action === 'start') return json_(start_(body)); // v2.12
  const list = (Array.isArray(body) ? body : [body]).slice(0, MAX_IN);
  const t = now_(), rows = [], ignored = {}, notes = {};
  const refuse = function (r, n) { ignored[r] = (ignored[r] || 0) + (n || 1); };
  const note = function (r, n) { notes[r] = (notes[r] || 0) + (n || 1); };
  list.forEach(function (x) {
    const why = {}, ev = cleanEvent_(x, why);
    if (!ev) return refuse(why.r);
    // v2.9: pupil events only under a Ja code. The engines never send them under a Nee code (four or more digits) or without a code;
    // the server now checks it too.
    if (PUPIL_TYPES.indexOf(ev.type) >= 0 && !jaCode_(ev.cls)) return refuse(ev.cls === 'GEEN' ? 'leerling zonder klascode' : 'leerling met Nee-code');
    if (ev.type === 'feedback') noNames_(ev.data); // v2.9
    const d = JSON.stringify(ev.data);
    if (d.length > MAX_DATA) return refuse(ev.type + ': te groot');
    rows.push([t, ev.type, ev.product, ev.version, ev.cls, ev.session, d, ev.eid]);
  });
  // v2.6: the engine keeps an event until a send is answered with ok:true and then sends it again, so a repeat arrives whenever an
  // answer got lost. Repeats are dropped by eid: here for 6 h (CacheService), and later when reading (rowsToEvents_ with seen).
  // The answer is the receipt for the whole batch: ok:true only when every new event is in the Sheet, waits for its teacher_start
  // (v2.9, held) or was refused for good (ignored). ok:false (busy, more) means: send the batch again.
  // v2.9 (4 Dec 2026): one setValues per request under the script lock, which every writer of the tab events uses (doPost,
  // purgeText_, scrubStoredText_). v2.4 went to appendRow because v2.3 mixed a locked writer with an unlocked appendRow fallback;
  // with one lock for all writers the locked getLastRow()+setValues is safe, and a request of 50 rows is one call instead of 50.
  let res;
  if (!rows.length) res = { ok: true, stored: 0, dup: 0 };
  else {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(LOCK_MS)) res = { ok: false, error: 'busy' };
    else { try { res = storeRows_(rows, refuse, note); } finally { lock.releaseLock(); } }
  }
  const nIgnored = Object.keys(ignored).reduce(function (a, k) { return a + ignored[k]; }, 0);
  if (nIgnored || Object.keys(notes).length) noteIgnored_(Object.assign({}, ignored, notes));
  res.ignored = nIgnored; res.v = BACKEND_V;
  return json_(res);
}

// Under the script lock. rows: clean rows of one request. Returns the receipt (without ignored and v).
function storeRows_(rows, refuse, note) {
  const cache = CacheService.getScriptCache(), m = minute_();
  const keys = rows.map(function (r) { return r[7] ? 'eid:' + r[7] : ''; }).filter(Boolean);
  const known = keys.length ? cache.getAll(keys) : {}, inBatch = {};
  let nDup = 0;
  const fresh = rows.filter(function (r) {
    const k = r[7]; if (!k) return true;
    if (known['eid:' + k] || inBatch[k]) { nDup++; return false; }
    inBatch[k] = true; return true;
  });
  // v2.9: at most MAX_EVENTS new events per request. The rest is answered with ok:false 'more'; the engine sends the batch again,
  // the events handled now are dropped as repeats, and the next MAX_EVENTS go in.
  const more = Math.max(0, fresh.length - MAX_EVENTS);
  if (more) fresh.splice(MAX_EVENTS);
  if (!fresh.length) return { ok: true, stored: 0, dup: nDup };
  const codes = uniq_(fresh.map(function (r) { return r[4]; }).filter(function (c) { return c !== 'GEEN'; }));
  const sessions = uniq_(fresh.map(function (r) { return r[5]; }));
  let want = sessions.map(function (s) { return 'sr:' + s; });
  codes.forEach(function (c) { want = want.concat(['ts:' + c, 'cs:' + c, 'cr:' + c + ':' + m, 'hs:' + c]); });
  const C = cache.getAll(want);
  // Per class code per minute: over the limit the request waits (busy), like the global limit.
  const perCode = {};
  fresh.forEach(function (r) { if (r[4] !== 'GEEN') perCode[r[4]] = (perCode[r[4]] || 0) + 1; });
  const over = Object.keys(perCode).filter(function (c) { return Number(C['cr:' + c + ':' + m] || 0) + perCode[c] > CLASS_ROWS_PER_MIN; });
  if (over.length) { note('te veel per klas per minuut', fresh.length); return { ok: false, error: 'busy', dup: nDup }; }
  // Codes open for pupil events: a teacher_start in the last TS_SEC, or one in this request. CacheService first; it may drop a key
  // early, so the script property TS (one read, only when a code with pupil events is not in the cache) is the fallback.
  const open = {}, nowMs = now_().getTime();
  codes.forEach(function (c) { if (C['ts:' + c]) open[c] = true; });
  fresh.forEach(function (r) { if (r[1] === 'teacher_start' && r[4] !== 'GEEN') open[r[4]] = true; });
  const late = function (r) { return START_LATE.indexOf(r[2]) >= 0; };
  const missing = uniq_(fresh.filter(function (r) { return PUPIL_TYPES.indexOf(r[1]) >= 0 && !open[r[4]] && !late(r); }).map(function (r) { return r[4]; }));
  if (missing.length) {
    const P = tsRead_();
    missing.forEach(function (c) {
      const left = Math.floor(((P[c] || 0) + TS_SEC * 1000 - nowMs) / 1000);
      if (left > 0) { open[c] = true; cache.put('ts:' + c, String(P[c]), left); }
    });
  }
  // Per session at most SESSION_MAX_ROWS rows, per class code at most CLASS_MAX_SESSIONS pupil sessions. Pupil events of a code that
  // is not open wait for its teacher_start (never in the Sheet before it).
  const sr = {}, cs = {}, take = [], wait = [];
  fresh.forEach(function (r) {
    const s = r[5], c = r[4], pupil = PUPIL_TYPES.indexOf(r[1]) >= 0;
    const n = sr[s] != null ? sr[s] : Number(C['sr:' + s] || 0);
    if (n >= SESSION_MAX_ROWS) return refuse('te veel regels per sessie');
    if (pupil) {
      const L = cs[c] || (cs[c] = listOf_(C['cs:' + c]));
      if (L.indexOf(s) < 0) { if (L.length >= CLASS_MAX_SESSIONS) return refuse('te veel sessies per klas'); L.push(s); }
    }
    sr[s] = n + 1;
    (pupil && !open[c] && !late(r) ? wait : take).push(r);
  });
  // A teacher_start in this request brings the pupil events that waited for it.
  const starts = uniq_(take.filter(function (r) { return r[1] === 'teacher_start' && r[4] !== 'GEEN'; }).map(function (r) { return r[4]; }));
  const rel = heldRows_(cache, C, starts);
  const out = take.concat(rel.rows);
  if (out.length && !allowRows_(out.length)) { note('te veel per minuut', out.length); return { ok: false, error: 'busy', dup: nDup }; }
  if (out.length) writeRows_(out);
  const held = wait.length ? holdRows_(cache, wait, refuse) : 0;
  // Remember what this request handled: every eid (stored, waiting or refused for good, so a resend never counts twice and never
  // blocks the next events), the teacher_starts and the counters.
  const put = {};
  fresh.forEach(function (r) { if (r[7]) put['eid:' + r[7]] = '1'; });
  Object.keys(sr).forEach(function (s) { put['sr:' + s] = String(sr[s]); });
  Object.keys(cs).forEach(function (c) { put['cs:' + c] = JSON.stringify(cs[c]); });
  cache.putAll(put, EID_TTL);
  if (starts.length) { const ts = {}; starts.forEach(function (c) { ts['ts:' + c] = String(nowMs); }); cache.putAll(ts, TS_SEC); tsWrite_(starts, nowMs); }
  Object.keys(perCode).forEach(function (c) { cache.put('cr:' + c + ':' + m, String(Number(C['cr:' + c + ':' + m] || 0) + perCode[c]), 120); });
  if (rel.keys.length) cache.removeAll(rel.keys);
  const res = { ok: !more, stored: out.length, held: held, dup: nDup };
  if (more) { res.error = 'more'; res.left = more; }
  return res;
}

// v2.9: pupil events that came before the teacher_start of their class code, per code and session in CacheService (HOLD_SEC), never
// in the Sheet. hs:CODE lists the sessions, h:CODE:SESSION holds the rows (time as ISO text). Returns how many rows wait now.
function holdRows_(cache, wait, refuse) {
  const by = {};
  wait.forEach(function (r) { const k = 'h:' + r[4] + ':' + r[5]; (by[k] = by[k] || []).push(r); });
  const ks = Object.keys(by), codes = uniq_(wait.map(function (r) { return r[4]; }));
  const old = cache.getAll(ks.concat(codes.map(function (c) { return 'hs:' + c; })));
  const put = {};
  let n = 0;
  ks.forEach(function (k) {
    const list = listOf_(old[k]);
    by[k].forEach(function (r) {
      const row = [r[0].toISOString()].concat(r.slice(1));
      if (JSON.stringify(list).length + JSON.stringify(row).length + 1 > HOLD_CHARS) return refuse('wachtrij docentstart vol');
      list.push(row); n++;
    });
    put[k] = JSON.stringify(list);
  });
  codes.forEach(function (c) {
    const L = listOf_(old['hs:' + c]);
    wait.forEach(function (r) { if (r[4] === c && L.indexOf(r[5]) < 0) L.push(r[5]); });
    put['hs:' + c] = JSON.stringify(L);
  });
  cache.putAll(put, HOLD_SEC);
  return n;
}
// The waiting rows of these class codes (C holds hs:CODE), as Sheet rows, and the cache keys to remove once they are written.
function heldRows_(cache, C, codes) {
  const out = { rows: [], keys: [] };
  codes.forEach(function (c) {
    const ss = listOf_(C['hs:' + c]);
    if (!ss.length) return;
    const ks = ss.map(function (s) { return 'h:' + c + ':' + s; }), vals = cache.getAll(ks);
    ks.forEach(function (k) {
      listOf_(vals[k]).forEach(function (row) {
        const d = Array.isArray(row) && row.length === HEAD.length ? toDate_(row[0]) : null;
        if (d) out.rows.push([d].concat(row.slice(1)));
      });
    });
    out.keys = out.keys.concat(ks, ['hs:' + c]);
  });
  return out;
}
// All rows of a request in one call, below the last row. Only under the script lock. Columns B:F and H are plain text
// (ensureTextColumns_), so class codes like 23456 and session ids stay text.
function writeRows_(rows) {
  const sh = eventsSheet_();
  ensureTextColumns_(sh);
  const from = sh.getLastRow() + 1, need = from + rows.length - 1, max = sh.getMaxRows();
  if (need > max) sh.insertRowsAfter(max, need - max);
  sh.getRange(from, 1, rows.length, HEAD.length).setValues(rows);
  SpreadsheetApp.flush(); // written before the lock is released, so the next writer sees the new last row
}
// Script property TS: {code: time of the last teacher_start} for the last TS_SEC, newest first within 8000 characters (a property holds
// 9 kB). The fallback for the ts:CODE keys in CacheService.
function tsRead_() {
  try { const o = JSON.parse(PropertiesService.getScriptProperties().getProperty('TS') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; }
}
function tsWrite_(codes, nowMs) {
  try {
    const o = tsRead_(), cut = nowMs - TS_SEC * 1000;
    Object.keys(o).forEach(function (k) { if (!(o[k] > cut)) delete o[k]; });
    codes.forEach(function (c) { o[c] = nowMs; });
    const keys = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
    while (keys.length && JSON.stringify(o).length > 8000) delete o[keys.pop()];
    PropertiesService.getScriptProperties().setProperty('TS', JSON.stringify(o));
  } catch (e) { /* the cache key is enough; the property is only a fallback */ }
}
function listOf_(s) { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function uniq_(xs) { const o = {}, out = []; xs.forEach(function (x) { if (!o[x]) { o[x] = true; out.push(x); } }); return out; }

function ensureTextColumns_(sh) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('TEXT_COLS_V26') === '1') return;
  if (sh.getMaxColumns() < HEAD.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEAD.length - sh.getMaxColumns());
  sh.getRange('B:F').setNumberFormat('@');
  sh.getRange('H:H').setNumberFormat('@');
  if (!sh.getRange(1, 8).getValue()) sh.getRange(1, 8).setValue('eid');
  props.setProperty('TEXT_COLS_V26', '1');
}

// ---------- v2.7: "Ik wil meer weten" (website) ----------
// Body: {action:'interest', lesson:'<slug>', email, school, newsletter:true|false, website:''}. website is a honeypot: people never
// see it, so a filled one is a bot (answered like a success, nothing stored, nothing sent). Title, text and links in the mail come
// from lessons.json on the site and from SITE, never from the client. Answers always carry action:'interest', so the website can tell
// this answer from an older backend that does not know the action (that one answers ok:true with ignored:1 and sends nothing).
const SITE = 'https://ollie0409.github.io/escape18/';
const LESSONS_URL = SITE + 'lessons.json';
const LESSONS_KEY = 'lessons:v1';                  // CacheService key for the whitelist (6 h); script property LESSONS_JSON keeps a backup
const INTEREST_SHEET = 'interesse';
const INTEREST_HEAD = ['received', 'email', 'school', 'lesson', 'newsletter', 'mail_sent', 'code']; // mail_sent: ja | nee (failed) | overgeslagen; code (v2.11): letter code, only when the browser had one
const INTEREST_PER_HOUR = 20;                      // info mails per hour, for everyone together
const INTEREST_PER_DAY = 40;                       // info mails per 24 h, for everyone together (counted in the tab interesse)
const INTEREST_REPEAT_H = 24;                      // one info mail per address per 24 h, whatever the lesson
const INTEREST_SKIPPED = 'overgeslagen';           // mail_sent when the address already got an info mail in the last 24 h
const INTEREST_KEEP_MONTHS = 12;                   // rows in the tab interesse are deleted after this (dailyJob), as on privacy.html
const INTEREST_MIN_QUOTA = 10;                     // leave this much of the daily mail quota for the weekly digest
const REPLY_TO = 'olivierrunge@gmail.com';
const LESSON_SLUG_RE = /^[a-z0-9-]{1,40}$/;
const EMAIL_RE = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/;

function interest_(x) {
  const out = function (o) { o.action = 'interest'; return o; };
  if (x.website != null && String(x.website).trim() !== '') return out({ ok: true, sent: true }); // honeypot
  const email = cleanEmail_(x.email);
  if (!email) return out({ ok: false, error: 'email' });
  const slug = (typeof x.lesson === 'string' && LESSON_SLUG_RE.test(x.lesson)) ? x.lesson : '';
  if (!slug) return out({ ok: false, error: 'lesson' });
  const lessons = lessons_();
  if (!lessons) return out({ ok: false, error: 'lessons' });
  if (!Object.prototype.hasOwnProperty.call(lessons, slug)) return out({ ok: false, error: 'lesson' });
  const L = lessons[slug], school = cleanSchool_(x.school), newsletter = x.newsletter === true;
  const code = (typeof x.s === 'string' && LETTER_CODE_RE.test(x.s)) ? x.s : ''; // v2.11: letter code, optional
  // Abuse limits (v2.7, 4 Dec 2026), so the form cannot be used to mail-bomb someone or to wear out the owner's Gmail:
  // - per recipient: at most one info mail per INTEREST_REPEAT_H hours, whatever the lesson. The address is compared in a canonical
  //   form (canonEmail_: no +tag, no dots in a Gmail name), so naam+1@... or n.a.a.m@gmail.com count as the same inbox. The mail
  //   itself goes to the address as typed. A request for another lesson within those hours is stored (mail_sent overgeslagen, so
  //   the owner sees it) but not mailed, and answered with today:true; the website then shows the links of that lesson itself.
  //   Once the hours since the last mail are over, a new request is mailed as usual, also for a lesson stored as overgeslagen.
  // - the same lesson again (mailed, or stored while the window is open): nothing stored, nothing sent, answered with repeat:true.
  // - for everyone together: at most INTEREST_PER_HOUR info mails per hour (CacheService) and INTEREST_PER_DAY per 24 h (counted
  //   in the tab, so it survives the 6 h cache), and never below INTEREST_MIN_QUOTA of the daily Gmail quota. Over a limit: busy,
  //   nothing stored; the website shows its mail button instead.
  const canon = canonEmail_(email);
  // CacheService keeps a key at most 6 h; the tab interesse covers the rest of the 24 h.
  const cache = CacheService.getScriptCache(), key = 'iq:' + hashKey_(canon + '|' + slug);
  const repeat = function () { return out({ ok: true, sent: false, repeat: true }); };
  if (cache.get(key)) return repeat();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, error: 'busy' });
  try {
    if (cache.get(key)) return repeat();
    const sh = interestSheet_(), seen = interestRecent_(sh, canon, slug);
    if (seen.sameMailed) { cache.put(key, '1', EID_TTL); return repeat(); }
    if (seen.mailed) { // within 24 h of an info mail to this inbox: store once per lesson, never mail (no cache: the window may end sooner)
      if (seen.sameSkipped) return repeat();
      sh.appendRow([now_(), safeCell_(email), safeCell_(school), slug, newsletter ? 'ja' : 'nee', INTEREST_SKIPPED].concat(code ? [code] : []));
      return out({ ok: true, sent: false, today: true });
    }
    const hourKey = 'im:' + Math.floor(now_().getTime() / 3600000), n = Number(cache.get(hourKey) || 0);
    if (n >= INTEREST_PER_HOUR || seen.sentDay >= INTEREST_PER_DAY || MailApp.getRemainingDailyQuota() < INTEREST_MIN_QUOTA) return out({ ok: false, error: 'busy' });
    cache.put(hourKey, String(n + 1), 3700);
    sh.appendRow([now_(), safeCell_(email), safeCell_(school), slug, newsletter ? 'ja' : 'nee', 'nee'].concat(code ? [code] : []));
    const row = sh.getLastRow(); // safe: only code under this lock writes to the tab interesse
    let sent = false;
    try {
      const M = interestMail_(slug, L, newsletter);
      MailApp.sendEmail({ to: email, subject: M.subject, body: M.body, name: 'Escape 18', replyTo: REPLY_TO });
      sent = true;
    } catch (err) { sent = false; }
    if (!sent) return out({ ok: false, error: 'mail' });
    sh.getRange(row, 6).setValue('ja');
    cache.put(key, '1', EID_TTL);
    return out({ ok: true, sent: true });
  } finally { lock.releaseLock(); }
}

// The inbox an address lands in, for the per-recipient limit: lower case, no +tag, and for Gmail no dots and gmail.com for
// googlemail.com. Only used to compare; the mail goes to the address as typed.
function canonEmail_(email) {
  const at = email.lastIndexOf('@');
  let local = email.slice(0, at), domain = email.slice(at + 1);
  const plus = local.indexOf('+');
  if (plus > 0) local = local.slice(0, plus);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return local + '@' + domain;
}

function cleanEmail_(v) {
  if (typeof v !== 'string') return '';
  const s = v.trim().toLowerCase();
  if (s.length < 6 || s.length > 254 || !EMAIL_RE.test(s)) return '';
  const local = s.slice(0, s.indexOf('@'));
  if (local.length > 64 || local.charAt(0) === '.' || local.charAt(local.length - 1) === '.' || s.indexOf('..') >= 0) return '';
  return s;
}
function cleanSchool_(v) { return typeof v === 'string' ? scrubText_(v).replace(/\s+/g, ' ').trim().slice(0, 120) : ''; }
function hashKey_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }

// Live lessons from lessons.json on the site: {slug: {title, description, niveau, minutes}}, or null if it cannot be read.
function lessons_() {
  const cache = CacheService.getScriptCache(), props = PropertiesService.getScriptProperties();
  const hit = cache.get(LESSONS_KEY);
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* read it again */ } }
  let map = null;
  try {
    const res = UrlFetchApp.fetch(LESSONS_URL, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() === 200) map = lessonMap_(JSON.parse(res.getContentText()));
  } catch (e) { map = null; }
  if (map && Object.keys(map).length) {
    const s = JSON.stringify(map);
    cache.put(LESSONS_KEY, s, EID_TTL);
    try { if (s.length < 9000) props.setProperty('LESSONS_JSON', s); } catch (e) { /* the backup is optional */ }
    return map;
  }
  try { const b = props.getProperty('LESSONS_JSON'); if (b) return JSON.parse(b); } catch (e) { /* no backup */ }
  return null;
}
function lessonMap_(j) {
  const out = {}, list = (j && Array.isArray(j.lessons)) ? j.lessons : [];
  const txt = function (v, n) { return typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : ''; };
  list.forEach(function (l) {
    if (!l || typeof l.slug !== 'string' || !LESSON_SLUG_RE.test(l.slug) || l.status !== 'live') return;
    const title = txt(l.title, 120);
    if (!title) return;
    out[l.slug] = { title: title, description: txt(l.description, 300), niveau: txt(l.niveau, 80),
      minutes: (typeof l.duur_minuten === 'number' && l.duur_minuten > 0 && l.duur_minuten < 200) ? l.duur_minuten : 45 };
  });
  return out;
}

// ---------- v2.11: letter links (?s=CODE) ----------
// Body: {action:'visit', s:'<CODE>', page:'<path>', website:''}. Counts which letters lead to a visit. Stored per row: the day, the code
// and the page, nothing else (no IP address, no user agent, no free text). The code names a school or a school board, never a person.
const VISIT_SHEET = 'brieven';
const VISIT_HEAD = ['date', 'code', 'page'];
const VISIT_PAGES = ['/', '/docenten/', '/lessen.html', '/pilot.html', '/start/havo-vwo.html', '/start/vmbo.html', '/start/mbo.html']; // paths on the site; the website sends the path without /escape18
const VISIT_KEEP_MONTHS = 12;                      // rows in the tab brieven are deleted after this (dailyJob), as on privacy.html
const VISIT_PER_DAY = 3000;                        // rows per day for everyone together (CacheService counter), against a flooded Sheet
const LETTER_CODE_RE = /^[A-Z0-9]{5}$/;               // letter code (not the class code CODE_RE)

function visit_(x) {
  const out = function (o) { o.action = 'visit'; return o; };
  if (x.website != null && String(x.website).trim() !== '') return out({ ok: true }); // honeypot
  if (typeof x.s !== 'string' || !LETTER_CODE_RE.test(x.s)) return out({ ok: false, error: 'code' });
  if (typeof x.page !== 'string' || VISIT_PAGES.indexOf(x.page) < 0) return out({ ok: false, error: 'page' });
  const day = Utilities.formatDate(now_(), TZ, 'yyyy-MM-dd');
  const cache = CacheService.getScriptCache(), key = 'vd:' + day;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, error: 'busy' });
  try {
    const n = Number(cache.get(key) || 0);
    if (n >= VISIT_PER_DAY) return out({ ok: true, counted: false });
    cache.put(key, String(n + 1), EID_TTL);
    visitSheet_().appendRow([day, x.s, x.page]);
  } finally { lock.releaseLock(); }
  return out({ ok: true, counted: true });
}
// ---------- v2.12: start pages (click on "Open de les") ----------
// Body: {action:'start', page:'<path>', lesson:'<slug>', website:''}. Counts how often the big button on a start page is used. Stored per row:
// the day, the page and the lesson slug, nothing else (no letter code, no IP address, no user agent, no free text, no person).
const START_SHEET = 'start';
const START_HEAD = ['date', 'page', 'lesson'];
const START_PAGES = ['/start/havo-vwo.html', '/start/vmbo.html', '/start/mbo.html'];
const START_KEEP_MONTHS = 12;                      // rows in the tab start are deleted after this (dailyJob), as on privacy.html
const START_PER_DAY = 3000;                        // rows per day for everyone together (CacheService counter), against a flooded Sheet

function start_(x) {
  const out = function (o) { o.action = 'start'; return o; };
  if (x.website != null && String(x.website).trim() !== '') return out({ ok: true }); // honeypot
  if (typeof x.page !== 'string' || START_PAGES.indexOf(x.page) < 0) return out({ ok: false, error: 'page' });
  const slug = (typeof x.lesson === 'string' && LESSON_SLUG_RE.test(x.lesson)) ? x.lesson : '';
  if (!slug) return out({ ok: false, error: 'lesson' });
  const lessons = lessons_();
  if (!lessons) return out({ ok: false, error: 'lessons' });
  if (!Object.prototype.hasOwnProperty.call(lessons, slug)) return out({ ok: false, error: 'lesson' });
  const day = Utilities.formatDate(now_(), TZ, 'yyyy-MM-dd');
  const cache = CacheService.getScriptCache(), key = 'sd:' + day;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, error: 'busy' });
  try {
    const n = Number(cache.get(key) || 0);
    if (n >= START_PER_DAY) return out({ ok: true, counted: false });
    cache.put(key, String(n + 1), EID_TTL);
    startSheet_().appendRow([day, x.page, slug]);
  } finally { lock.releaseLock(); }
  return out({ ok: true, counted: true });
}
function startSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(START_SHEET);
  if (!sh) {
    sh = ss.insertSheet(START_SHEET);
    sh.getRange(1, 1, 1, START_HEAD.length).setValues([START_HEAD]);
    sh.setFrozenRows(1);
    sh.getRange('A:C').setNumberFormat('@'); // the day stays text yyyy-mm-dd
  }
  return sh;
}
function visitSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(VISIT_SHEET);
  if (!sh) {
    sh = ss.insertSheet(VISIT_SHEET);
    sh.getRange(1, 1, 1, VISIT_HEAD.length).setValues([VISIT_HEAD]);
    sh.setFrozenRows(1);
    sh.getRange('A:C').setNumberFormat('@'); // the day stays text yyyy-mm-dd
  }
  return sh;
}

function interestSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(INTEREST_SHEET);
  if (!sh) {
    sh = ss.insertSheet(INTEREST_SHEET);
    sh.getRange(1, 1, 1, INTEREST_HEAD.length).setValues([INTEREST_HEAD]);
    sh.setFrozenRows(1);
    sh.getRange('B:G').setNumberFormat('@');
  } else if (sh.getRange(1, 7).getValue() === '') { // v2.11: sheet from before the column code
    sh.getRange(1, 7).setValue('code');
  }
  return sh;
}
// The last INTEREST_REPEAT_H hours of the tab interesse (the newest 2000 rows at most): did this inbox (canonical address) get an
// info mail (mailed), about this lesson (sameMailed), was this lesson already stored without a mail (sameSkipped), and how many
// info mails went out in total (sentDay).
function interestRecent_(sh, canon, slug) {
  const res = { mailed: false, sameMailed: false, sameSkipped: false, sentDay: 0 };
  const last = sh.getLastRow();
  if (last < 2) return res;
  const from = Math.max(2, last - 1999), since = now_().getTime() - INTEREST_REPEAT_H * 3600000;
  const vals = sh.getRange(from, 1, last - from + 1, INTEREST_HEAD.length).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    const r = vals[i], d = toDate_(r[0]);
    if (!d || d.getTime() < since) continue;
    const ja = r[5] === 'ja';
    if (ja) res.sentDay++;
    if (!ja && r[5] !== INTEREST_SKIPPED) continue;
    const a = String(r[1]).replace(/^'/, '').toLowerCase();
    if (a.indexOf('@') < 1 || canonEmail_(a) !== canon) continue;
    if (ja) res.mailed = true;
    if (r[3] === slug) { if (ja) res.sameMailed = true; else res.sameSkipped = true; }
  }
  return res;
}

// For the weekly digest: how many requests via Ik wil meer weten came in since a date, per lesson. Counts only, never addresses.
// Rows whose mail failed (mail_sent nee) are not counted; a request within 24 h of an earlier info mail (overgeslagen) is.
function interestCounts_(since) {
  const res = { total: 0, newsletter: 0, byLesson: {} };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INTEREST_SHEET);
  if (!sh) return res;
  const last = sh.getLastRow();
  if (last < 2) return res;
  const vals = sh.getRange(2, 1, last - 1, INTEREST_HEAD.length).getValues();
  vals.forEach(function (r) {
    const d = toDate_(r[0]);
    if (!d || d < since || (r[5] !== 'ja' && r[5] !== INTEREST_SKIPPED)) return;
    const slug = String(r[3]);
    res.total++;
    res.byLesson[slug] = (res.byLesson[slug] || 0) + 1;
    if (r[4] === 'ja') res.newsletter++;
  });
  return res;
}

function interestMail_(slug, L, newsletter) {
  const lines = [
    'Beste docent,',
    '',
    'Dank u voor uw interesse in de les ' + L.title + '.',
    '',
    'Wat het is',
    L.title + ' is een gratis escape-les van ' + L.minutes + ' minuten voor ' + L.niveau + '. Waar het over gaat: ' + L.description.replace(/^[A-Z](?=[a-z])/, function (c) { return c.toLowerCase(); }) +
      ' Leerlingen werken in tweetallen met verzonnen documenten; de regels zijn echt.',
    '',
    'Zo start u',
    'Open het docentenscherm op het digibord, kies Ja of Nee bij het delen van antwoorden en klik op Start de les.',
    '',
    'Wat u nodig hebt',
    '- een laptop of Chromebook per tweetal',
    '- een kwartier voorbereiding',
    '- geen accounts of namen van leerlingen',
    '',
    'Over de les: ' + SITE + 'les/' + slug + '.html',
    'Voor docenten: ' + SITE + 'docenten/',
    'Pilotpakket (pdf): ' + SITE + 'pilotpakket/' + slug + '.pdf',
    '',
    'Wilt u de les geven? Antwoord met de week en de klas. Een vraag? Beantwoord deze mail.',
    '',
    newsletter ? 'Verder krijgt u alleen de nieuwsbrief, 4 keer per jaar.' : 'Verder krijgt u geen mail van mij.',
    'Niet zelf aangevraagd? Antwoord met stop, dan wis ik uw adres.',
    '',
    'Met vriendelijke groet,',
    'Olivier Runge',
    'Escape 18, gratis escape-lessen voor het voortgezet onderwijs'
  ];
  return { subject: 'Escape 18: meer informatie over ' + L.title, body: lines.join('\n') };
}

// dailyJob: delete rows in the tab interesse older than INTEREST_KEEP_MONTHS months. Returns the number of rows deleted.
function purgeInterest_() { return purgeOld_(INTEREST_SHEET, INTEREST_KEEP_MONTHS); }
// v2.11: the same for the tab brieven (VISIT_KEEP_MONTHS).
function purgeVisits_() { return purgeOld_(VISIT_SHEET, VISIT_KEEP_MONTHS); }
// v2.12: the same for the tab start (START_KEEP_MONTHS).
function purgeStarts_() { return purgeOld_(START_SHEET, START_KEEP_MONTHS); }
// Deletes rows whose first cell (a date, or text yyyy-mm-dd) is older than `months` months.
function purgeOld_(sheetName, months) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sh) return 0;
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const last = sh.getLastRow();
    if (last < 2) return 0;
    const cut = new Date(now_().getTime());
    cut.setMonth(cut.getMonth() - months);
    const vals = sh.getRange(2, 1, last - 1, 1).getValues();
    let n = 0, i = vals.length - 1;
    while (i >= 0) { // from the bottom, in runs, so row numbers above stay valid
      const d = toDate_(vals[i][0]);
      if (!d || d >= cut) { i--; continue; }
      let j = i;
      while (j - 1 >= 0) { const e = toDate_(vals[j - 1][0]); if (e && e < cut) j--; else break; }
      sh.deleteRows(j + 2, i - j + 1);
      n += i - j + 1;
      i = j - 1;
    }
    return n;
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  // The version in the plain GET lets anyone check a deploy by opening the /exec URL (it reads and writes nothing).
  if (p.action !== 'class') return ContentService.createTextOutput('Escape 18 results endpoint v' + BACKEND_V);
  return json_(classResult_(p.code, p.product));
}

function classResult_(codeIn, productIn) {
  const code = String(codeIn == null ? '' : codeIn).toUpperCase().replace(/[\s.-]/g, '');
  if (!CODE_RE.test(code)) return { error: 'code' };
  const product = productIn == null ? '' : String(productIn);
  if (product && !SLUG_RE.test(product)) return { error: 'product' };
  const cache = CacheService.getScriptCache(), m = minute_();
  if (!bump_(cache, 'gq:' + m, GET_PER_MIN)) return { error: 'busy', retry: 30 };
  const key = 'cls:' + code + ':' + (product || '*');
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  if (!bump_(cache, 'gc:' + m, GET_COMPUTES_PER_MIN)) return { error: 'busy', retry: 30 };
  const res = computeClass_(code, product);
  cache.put(key, JSON.stringify(res), CACHE_SEC);
  return res;
}

// Reads only the class column, then the band of rows between the first and the last row of this class (a class runs within days).
function computeClass_(code, product) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh ? sh.getLastRow() : 0;
  if (last < 2) return { enough: false };
  const col = sh.getRange(2, 5, last - 1, 1).getValues();
  let lo = -1, hi = -1;
  for (let i = 0; i < col.length; i++) if (String(col[i][0]).trim().toUpperCase() === code) { if (lo < 0) lo = i; hi = i; }
  if (lo < 0) return { enough: false };
  const A = newAcc_(null);
  let lastT = 0;
  rowsToEvents_(sh.getRange(2 + lo, 1, hi - lo + 1, HEAD.length).getValues(), function (ev, t) { if (ev.cls === code) { addEvent_(A, ev, t); if (t.getTime() > lastT) lastT = t.getTime(); } }, {});
  if (lastT && now_().getTime() - lastT > CLASS_DAYS * 86400000) return { enough: false, expired: true, days: CLASS_DAYS }; // v2.7
  return classSummary_(A, code, product);
}

function classSummary_(A, code, product) {
  let C = null;
  A.classes.forEach(function (x) {
    if (x.cls !== code || (product && x.product !== product)) return;
    if (!C || x.sessions.size > C.sessions.size) C = x;
  });
  if (!C || C.sessions.size < MIN_PAIRS) return { enough: false };
  // v2.9 (privacy audit finding 3): no count under MIN_PAIRS leaves the Sheet, also not 0. cnt gives null, the klasrapport shows
  // "minder dan 3". Means, percentages and medians were already only given from MIN_PAIRS pairs.
  const s = classStats_(C), ok = function (n) { return n >= MIN_PAIRS; }, cnt = function (n) { return n >= MIN_PAIRS ? n : null; };
  const rooms = roomsOf_(A, C.product).map(function (R) {
    let started = 0, finished = 0;
    const secs = [];
    C.sessions.forEach(function (S) {
      if (S.touched.has(R.room)) started++;
      if (S.roomSec.has(R.room)) { finished++; const v = S.roomSec.get(R.room); if (v != null) secs.push(v); }
    });
    const qs = questionsOf_(A, C.product, R.room).map(function (Q) {
      const w = topWrong_(Q), k = ok(Q.n);
      return { q: Q.q, n: cnt(Q.n), firstRight: k ? pct_(Q.fr, Q.n) : null, wrong: k && w ? { choice: w.v, n: cnt(w.n) } : null, hints: k ? cnt(Q.hints) : null, medianSec: k ? median_(Q.secs) : null };
    });
    let hardest = null;
    qs.forEach(function (q) { if (q.firstRight != null && (hardest === null || q.firstRight < hardest.firstRight)) hardest = q; });
    const known = qs.filter(function (q) { return q.firstRight != null; });
    return { room: R.room, started: cnt(started), finished: cnt(finished), medianSec: ok(secs.length) ? median_(secs) : null, hardest: hardest ? hardest.q : null,
      firstRight: known.length ? Math.round(known.reduce(function (a, q) { return a + q.firstRight; }, 0) / known.length) : null, questions: qs };
  });
  let startWith = null;
  rooms.forEach(function (R) { if (R.firstRight != null && (startWith === null || R.firstRight < startWith.firstRight)) startWith = R; });
  return {
    enough: true, code: code, product: C.product, updated: now_().toISOString(), minPairs: MIN_PAIRS,
    pairs: s.pairs, ended: cnt(s.ended), lock: { reached: cnt(s.lockReached), opened: cnt(s.lockOpened) },
    check: {
      start: ok(s.nStart) ? { n: s.nStart, mean: s.startMean, max: s.max } : null,
      end: ok(s.nEnd) ? { n: s.nEnd, mean: s.endMean, max: s.max } : null,
      gain: ok(s.nGain) ? { n: s.nGain, mean: s.gain } : null
    },
    startWith: startWith ? startWith.room : null,
    endMedianSec: ok(s.endSecs.length) ? median_(s.endSecs) : null, // v2.4: for the klasrapport
    feedback: ok(s.nFb) ? { n: s.nFb, fun: s.fun, learned: s.learned } : null,
    rooms: rooms
  };
}

// ---------- aggregation (shared by doGet, dailyJob and weeklyDigest) ----------
function newAcc_(since) {
  return { since: since, classes: new Map(), questions: new Map(), checks: new Map(), rooms: new Map(), feedback: [], plans: [], reuse: [], tallies: [],
    events: 0, recent: 0, recentSessions: new Set(), seq: 0, firstAt: null, lastAt: null };
}
function classOf_(A, product, cls, t) {
  const k = product + '|' + cls;
  let C = A.classes.get(k);
  if (!C) { C = { product: product, cls: cls, first: t, last: t, versions: new Set(), sessions: new Map(), teacherStarts: 0, feedback: 0, again: [], reuse: 0 }; A.classes.set(k, C); }
  if (t < C.first) C.first = t;
  if (t > C.last) C.last = t;
  return C;
}
function sessOf_(C, s) {
  let S = C.sessions.get(s);
  if (!S) { S = { start: false, chk: {}, lockReached: false, lockOpened: false, ended: false, endSec: null, roomSec: new Map(), touched: new Set(), fb: null }; C.sessions.set(s, S); }
  return S;
}
function roomOf_(A, product, room) {
  const k = product + '|' + room;
  if (!A.rooms.has(k)) A.rooms.set(k, { product: product, room: room, order: A.seq++ });
}
function addEvent_(A, ev, t, row) {
  A.events++;
  if (!A.firstAt || t < A.firstAt) A.firstAt = t;
  if (!A.lastAt || t > A.lastAt) A.lastAt = t;
  if (A.since && t >= A.since) { A.recent++; if (PUPIL_TYPES.indexOf(ev.type) >= 0) A.recentSessions.add(ev.session); }
  const d = ev.data;
  if (ev.type === 'tally') { A.tallies.push({ t: t, product: ev.product, cls: ev.cls, d: d }); return; }
  if (ev.type === 'plan') { A.plans.push({ t: t, product: d.product, when: d.when, level: d.level || '' }); return; }
  const C = classOf_(A, ev.product, ev.cls, t);
  C.versions.add(ev.version);
  if (ev.type === 'teacher_start') { C.teacherStarts++; return; }
  if (ev.type === 'reuse') { C.reuse++; A.reuse.push({ t: t, product: d.product, times: d.times || '', since: d.since || '', cls: ev.cls }); return; }
  if (ev.type === 'feedback') {
    C.feedback++;
    if (d.again) C.again.push(d.again);
    A.feedback.push({ t: t, product: ev.product, cls: ev.cls, again: d.again == null ? '' : d.again, used: d.used || '', pupils: d.pupils == null ? '' : d.pupils,
      minutes: d.minutes == null ? '' : d.minutes, worked: d.worked || '', notworked: d.notworked || '', row: row || '',
      pay: d.pay || '', decider: d.decider || '', quote: d.quote === true, second: d.second || '', colleague: d.colleague || '',
      name: maybeName_(d.worked) || maybeName_(d.notworked) || maybeName_(d.decider) });
    return;
  }
  const S = sessOf_(C, ev.session);
  if (ev.type === 'start') S.start = true;
  else if (ev.type === 'check') {
    if (S.chk[d.phase]) return; // a repeated event of the same check counts once
    S.chk[d.phase] = { score: d.score, max: d.max };
    (d.items || []).forEach(function (it) {
      const k = ev.product + '|' + d.phase + '|' + it.q;
      let Q = A.checks.get(k);
      if (!Q) { Q = { product: ev.product, phase: d.phase, q: it.q, n: 0, right: 0, confN: 0, confSum: 0, order: A.seq++, classes: new Set() }; A.checks.set(k, Q); }
      Q.n++; if (it.right) Q.right++;
      if (it.conf) { Q.confN++; Q.confSum += it.conf; } if (ev.cls !== 'GEEN') Q.classes.add(ev.cls);
    });
  } else if (ev.type === 'answer') {
    roomOf_(A, ev.product, d.room);
    S.touched.add(d.room);
    const k = ev.product + '|' + d.room + '|' + d.q;
    let Q = A.questions.get(k);
    if (!Q) { Q = { product: ev.product, room: d.room, q: d.q, order: A.seq++, seen: new Set(), n: 0, fr: 0, hints: 0, secs: [], wrong: new Map(), classes: new Set() }; A.questions.set(k, Q); }
    if (Q.seen.has(ev.session)) return;
    Q.seen.add(ev.session);
    Q.n++;
    if (d.first && !d.hint) Q.fr++; // first-try right without a hint (engine round 3)
    if (d.hint) Q.hints++;
    if (typeof d.sec === 'number') Q.secs.push(d.sec);
    if (ev.cls !== 'GEEN') Q.classes.add(ev.cls);
    if (!d.first && d.choice !== undefined) {
      const ck = choiceKey_(d.choice);
      const w = Q.wrong.get(ck) || { v: Array.isArray(d.choice) ? d.choice.slice().sort() : d.choice, n: 0, order: Q.wrong.size };
      w.n++; Q.wrong.set(ck, w);
    }
  } else if (ev.type === 'room') {
    roomOf_(A, ev.product, d.room);
    S.touched.add(d.room);
    if (!S.roomSec.has(d.room)) S.roomSec.set(d.room, typeof d.sec === 'number' ? d.sec : null);
  } else if (ev.type === 'lock') { S.lockReached = true; if (d.opened) S.lockOpened = true; }
  else if (ev.type === 'end') { if (!S.ended) { S.ended = true; S.endSec = typeof d.sec === 'number' ? d.sec : null; } }
  else if (ev.type === 'pupil_feedback') { if (!S.fb) S.fb = { fun: d.fun, learned: d.learned, wish: d.wish || '', hard: d.hard || '' }; }
}
function choiceKey_(c) { return Array.isArray(c) ? 'm:' + c.slice().sort().join(',') : (typeof c) + ':' + String(c); }
function topWrong_(Q) {
  let best = null;
  Q.wrong.forEach(function (w) { if (!best || w.n > best.n || (w.n === best.n && w.order < best.order)) best = w; });
  return best;
}
function roomsOf_(A, product) {
  const out = [];
  A.rooms.forEach(function (R) { if (R.product === product) out.push(R); });
  return out.sort(function (a, b) { return a.order - b.order; });
}
function questionsOf_(A, product, room) {
  const out = [];
  A.questions.forEach(function (Q) { if (Q.product === product && Q.room === room) out.push(Q); });
  return out.sort(function (a, b) { return a.order - b.order; });
}
function classStats_(C) {
  const st = [], en = [], maxes = [], gains = [], fun = [], learned = [], endSecs = [];
  let started = 0, lockReached = 0, lockOpened = 0, ended = 0;
  C.sessions.forEach(function (S) {
    if (S.start) started++;
    if (S.lockReached) lockReached++;
    if (S.lockOpened) lockOpened++;
    if (S.ended) { ended++; if (S.endSec != null) endSecs.push(S.endSec); }
    if (S.chk.start) { st.push(S.chk.start.score); maxes.push(S.chk.start.max); }
    if (S.chk.end) { en.push(S.chk.end.score); maxes.push(S.chk.end.max); }
    if (S.chk.start && S.chk.end) gains.push(S.chk.end.score - S.chk.start.score);
    if (S.fb) { fun.push(S.fb.fun); learned.push(S.fb.learned); }
  });
  return { pairs: C.sessions.size, started: started, lockReached: lockReached, lockOpened: lockOpened, ended: ended,
    nStart: st.length, startMean: mean_(st), nEnd: en.length, endMean: mean_(en), max: mode_(maxes), nGain: gains.length, gain: mean_(gains),
    nFb: fun.length, fun: mean_(fun), learned: mean_(learned), endSecs: endSecs };
}

// ---------- reading the events tab ----------
function rowsToEvents_(values, fn, seen) {
  values.forEach(function (r, i) {
    const t = toDate_(r[0]);
    if (!t) return;
    let data = {};
    if (typeof r[6] === 'string' && r[6]) { try { data = JSON.parse(r[6]); } catch (e) { return; } }
    const ev = cleanEvent_({ type: r[1], product: r[2], version: r[3], 'class': r[4], session: r[5], data: data, eid: r[7] });
    if (!ev) return;
    if (seen && ev.eid) { if (seen[ev.eid]) { seen['#dup'] = (seen['#dup'] || 0) + 1; return; } seen[ev.eid] = true; } // a repeat of an event already read
    fn(ev, t, i);
  });
}
function testFilter_() {
  const props = PropertiesService.getScriptProperties();
  const from = new Date(props.getProperty('DATA_FROM') || DATA_FROM);
  const codes = {};
  String(props.getProperty('TEST_CODES') || '').toUpperCase().split(/[\s,;]+/).forEach(function (c) { if (c) codes[c] = true; });
  return function (ev, t) { const c = String(ev.cls || '').toUpperCase(); return t < from || c.indexOf('TST') === 0 || codes[c] === true; };
}
function readAll_(since) {
  const A = newAcc_(since || null), isTest = testFilter_();
  A.skipped = 0;
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh ? sh.getLastRow() : 0;
  const seen = {};
  for (let r = 2; r <= last; r += 5000) {
    const n = Math.min(5000, last - r + 1);
    rowsToEvents_(sh.getRange(r, 1, n, HEAD.length).getValues(), function (ev, t, i) { if (isTest(ev, t)) { A.skipped++; return; } addEvent_(A, ev, t, r + i); }, seen);
  }
  A.dups = seen['#dup'] || 0;
  A.rows = Math.max(0, last - 1);
  return A;
}

// ---------- daily job: readable tabs ----------
function dailyJob() {
  // v2.9: both wipes first, each in its own try. v2.8 ran purgeInterest_ after readAll_ and writeTabs_, so a read that hit the 6 minute
  // limit of a run silently skipped it. purgeText_ also runs before the Feedback tab is written, so that tab no longer shows wiped text.
  const props = PropertiesService.getScriptProperties();
  wipe_(props, 'wipeText', purgeText_);
  wipe_(props, 'wipeInterest', purgeInterest_);
  wipe_(props, 'wipeVisits', purgeVisits_); // v2.11
  wipe_(props, 'wipeStart', purgeStarts_); // v2.12
  const A = readAll_(null);
  writeTabs_(A);
  props.setProperty('lastDaily', now_().toISOString());
  return A;
}
// Runs one wipe; keeps the time and count of the last one that worked (<name>Ok) and the last error (<name>Err, '' after a success),
// for the weekly digest.
function wipe_(props, name, fn) {
  try {
    const n = fn();
    props.setProperty(name + 'Ok', now_().toISOString() + ' ' + n);
    props.setProperty(name + 'Err', '');
  } catch (e) {
    try { props.setProperty(name + 'Err', now_().toISOString() + ' ' + String(e && e.message || e).slice(0, 200)); } catch (e2) { /* nothing more to do */ }
    try { Logger.log(name + ': ' + e); } catch (e3) { /* no log in tests */ }
  }
}
// The wipe status for the digest: { text: {ok, err}, interest: {ok, err} } from the script properties.
function wipeStatus_(props) {
  const one = function (name) { return { ok: props.getProperty(name + 'Ok') || '', err: props.getProperty(name + 'Err') || '' }; };
  return { text: one('wipeText'), interest: one('wipeInterest'), visits: one('wipeVisits'), start: one('wipeStart') };
}

function writeTabs_(A) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), stamp = 'Bijgewerkt ' + fmtTime_(now_()) + ' door dailyJob (Code.gs). Niet zelf bewerken: elke nacht opnieuw geschreven.';
  const short = function (p) { return String(p).replace(/^escape18-/, ''); };
  const yn = function (b) { return b ? 'ja' : 'nee'; };
  const blank = function (v) { return v == null ? '' : v; };

  // Klassen: one row per class code and lesson; pupils without a code together as GEEN.
  const classes = [];
  A.classes.forEach(function (C) { classes.push(C); });
  classes.sort(function (a, b) { return b.last - a.last; });
  const kl = classes.map(function (C) {
    const s = classStats_(C);
    return [C.cls, short(C.product), C.first, C.last, s.pairs, s.started, s.lockReached, s.lockOpened, s.ended, blank(s.startMean), blank(s.endMean), blank(s.max),
      blank(s.gain), s.nGain, yn(C.teacherStarts > 0), yn(C.feedback > 0), C.again.join(', '), yn(C.reuse > 0), blank(s.fun), blank(s.learned), Array.from(C.versions).join(', ')];
  });
  writeTab_(ss, 'Klassen', ['klas', 'les', 'eerste event', 'laatste event', 'paren', 'gestart', 'slot bereikt', 'slot open', 'klaar', 'startcheck gem', 'eindcheck gem',
    'check max', 'winst gem (gepaard)', 'n gepaard', 'docent gestart', 'docent feedback', 'nog eens?', 'docent eerder gebruikt', 'plezier gem (1-5)', 'geleerd gem (1-5)', 'versie'], kl, [1, 2], stamp);

  // Vragen: item analysis per lesson, room and question; then the check items.
  const vr = [];
  productsOf_(A).forEach(function (p) {
    roomsOf_(A, p).forEach(function (R) {
      questionsOf_(A, p, R.room).forEach(function (Q) {
        const w = topWrong_(Q), pc = pct_(Q.fr, Q.n), all = [];
        Q.wrong.forEach(function (x) { all.push(x); });
        all.sort(function (a, b) { return b.n - a.n || a.order - b.order; });
        vr.push([short(p), R.room, Q.q, Q.n, pc, pct_(Q.hints, Q.n), blank(median_(Q.secs)), w ? choiceText_(w.v) : '', all.map(function (x) { return choiceText_(x.v) + ': ' + x.n; }).join('; '),
          Q.classes.size, Q.n >= LOW_MIN_N && pc < LOW_PCT ? 'onder ' + LOW_PCT + '%' : '', '']);
      });
    });
    const ch = [];
    A.checks.forEach(function (Q) { if (Q.product === p) ch.push(Q); });
    ch.sort(function (a, b) { return (a.phase === b.phase ? 0 : a.phase === 'start' ? -1 : 1) || a.order - b.order; });
    ch.forEach(function (Q) { vr.push([short(p), Q.phase === 'start' ? 'startcheck' : 'eindcheck', Q.q, Q.n, pct_(Q.right, Q.n), '', '', '', '', Q.classes.size, '', Q.confN >= MIN_PAIRS ? mean_([Q.confSum / Q.confN]) : '']); });
  });
  writeTab_(ss, 'Vragen', ['les', 'kamer', 'vraag', 'n', '% eerste keer goed', '% hint', 'mediaan sec', 'meest gekozen fout', 'foute keuzes (aantal)', 'klassen', 'let op', 'gem. zekerheid (1-3, eindcheck, vanaf 3)'], vr, [2, 3, 8, 9], stamp);

  // Lessen: per lesson.
  const ls = lessonRows_(A).map(function (L) {
    return [short(L.product), L.classes, L.classes3, L.pairs, L.pairsNoCode, blank(L.lockPct), blank(L.endPct), blank(L.startMean), blank(L.endMean), blank(L.max), blank(L.gain), L.nGain,
      blank(L.classGain), L.classGainN, L.lowRoom, L.feedback, L.again, L.plans, L.planWhen, L.reuse, blank(L.fun), blank(L.learned), blank(L.medianMin), L.wishN, L.wishTop, L.hardN, L.hardTop, L.last || ''];
  });
  writeTab_(ss, 'Lessen', ['les', 'klassen (met code)', 'klassen met 3+ paren', 'paren', 'paren zonder code', 'slot open %', 'klaar %', 'startcheck gem', 'eindcheck gem', 'check max',
    'winst gem (alle gepaarde paren)', 'n gepaard', 'winst gem per klas (3+ gepaard)', 'klassen in die winst', 'laagste kamer (% eerste keer goed)', 'docentfeedback', 'nog eens ja/twijfel/nee',
    'Ik ga dit geven', 'wanneer (week/maand/later)', 'opnieuw gebruikt', 'plezier gem', 'geleerd gem', 'mediaan minuten tot einde', 'Wensen (aantal)', 'meest gewenst', 'lastigst (aantal)', 'lastigst top 3', 'laatste event'], ls, [1], stamp);

  // Feedback: the teacher forms, newest first (texts were already cleaned of e-mail addresses and phone numbers).
  const fb = A.feedback.slice().sort(function (a, b) { return b.t - a.t; }).map(function (f) {
    return [f.t, short(f.product), f.cls, f.again, f.used, f.pupils, f.minutes, safeCell_(f.worked), safeCell_(f.notworked),
      PAY_NL[f.pay] || '', isDecider_(f.decider) ? DECIDER_NL[f.decider] : safeCell_(f.decider), SECOND_NL[f.second] || '', COLLEAGUES_NL[f.colleague] || '', f.quote ? 'ja' : '', f.name ? 'mogelijk naam, handmatig wissen (events rij ' + f.row + ')' : ''];
  });
  writeTab_(ss, 'Feedback', ['ontvangen', 'les', 'klas', 'nog eens?', 'gebruikt', 'leerlingen', 'minuten', 'wat werkte', 'wat werkte niet', 'betalen voor extra\'s', 'wie beslist', 'tweede les nodig', 'wie nog meer', 'citaat mag', 'controle'], fb, [3], stamp);

  // Klasgetallen (v2.10): counts for the whole class that the teacher types in (also under a Nee code), newest first.
  const tl = A.tallies.slice().sort(function (a, b) { return b.t - a.t; }).map(function (x) {
    const d = x.d;
    return [x.t, short(x.product), x.cls, d.moment, d.pairs, blank(d.pre3), blank(d.post3), blank(d.xpre), blank(d.xpost), blank(d.days),
      d.read || '', d.both || '', blank(d.tech), blank(d.debrief), d.issue === true ? 'ja' : ''];
  });
  writeTab_(ss, 'Klasgetallen', ['ontvangen', 'les', 'klas', 'moment', 'tweetallen', 'voor 3-4', 'na 3-4', 'extra voor', 'extra na', 'dagen na les',
    'gelezen', 'beiden mee', 'min techniek', 'min nabespreking', 'bijzonderheid'], tl, [2, 3, 4], stamp);
}

function lessonRows_(A) {
  return productsOf_(A).map(function (p) {
    const L = { product: p, classes: 0, classes3: 0, pairs: 0, pairsNoCode: 0, lockO: 0, ended: 0, st: [], en: [], maxes: [], gains: [], classGains: [], fun: [], learned: [], endSecs: [], wish: {}, hard: {},
      feedback: 0, againN: { ja: 0, twijfel: 0, nee: 0 }, reuse: 0, last: null };
    A.classes.forEach(function (C) {
      if (C.product !== p) return;
      if (!L.last || C.last > L.last) L.last = C.last;
      L.feedback += C.feedback; L.reuse += C.reuse;
      C.again.forEach(function (a) { L.againN[a]++; });
      const s = classStats_(C);
      if (C.cls === 'GEEN') L.pairsNoCode += s.pairs;
      else if (s.pairs > 0) { L.classes++; if (s.pairs >= MIN_PAIRS) L.classes3++; }
      if (C.cls !== 'GEEN' && s.nGain >= MIN_PAIRS) L.classGains.push(s.gain);
      L.pairs += s.pairs; L.lockO += s.lockOpened; L.ended += s.ended;
      C.sessions.forEach(function (S) {
        if (S.chk.start) { L.st.push(S.chk.start.score); L.maxes.push(S.chk.start.max); }
        if (S.chk.end) { L.en.push(S.chk.end.score); L.maxes.push(S.chk.end.max); }
        if (S.chk.start && S.chk.end) L.gains.push(S.chk.end.score - S.chk.start.score);
        if (S.fb) { L.fun.push(S.fb.fun); L.learned.push(S.fb.learned); if (S.fb.wish) L.wish[S.fb.wish] = (L.wish[S.fb.wish] || 0) + 1; if (S.fb.hard) L.hard[S.fb.hard] = (L.hard[S.fb.hard] || 0) + 1; }
      });
      L.endSecs = L.endSecs.concat(s.endSecs);
    });
    const plans = A.plans.filter(function (x) { return x.product === p; });
    const ms = median_(L.endSecs);
    const wishes = Object.keys(L.wish).sort(function (a, b) { return L.wish[b] - L.wish[a] || WISHES.indexOf(a) - WISHES.indexOf(b); });
    const hards = Object.keys(L.hard).sort(function (a, b) { return L.hard[b] - L.hard[a] || HARD.indexOf(a) - HARD.indexOf(b); });
    const rooms = roomPcts_(A, p);
    const enough = rooms.filter(function (r) { return r.n >= LOW_MIN_N; });
    const low = enough.length ? enough.sort(function (a, b) { return a.pct - b.pct; })[0] : null;
    return { product: p, classes: L.classes, classes3: L.classes3, pairs: L.pairs, pairsNoCode: L.pairsNoCode,
      lockPct: L.pairs ? pct_(L.lockO, L.pairs) : null, endPct: L.pairs ? pct_(L.ended, L.pairs) : null,
      startMean: mean_(L.st), endMean: mean_(L.en), max: mode_(L.maxes), gain: mean_(L.gains), nGain: L.gains.length, classGain: mean_(L.classGains), classGainN: L.classGains.length,
      lowRoom: low ? low.room + ' (' + low.pct + '%)' : '', rooms: rooms, feedback: L.feedback, again: L.againN.ja + '/' + L.againN.twijfel + '/' + L.againN.nee,
      plans: plans.length, planWhen: WHEN.map(function (w) { return plans.filter(function (x) { return x.when === w; }).length; }).join('/'),
      reuse: L.reuse, fun: mean_(L.fun), learned: mean_(L.learned), medianMin: ms == null ? null : Math.round(ms / 6) / 10, last: L.last,
      wishN: wishes.reduce(function (a, w) { return a + L.wish[w]; }, 0), wishTop: wishes.slice(0, 3).map(function (w) { return w + ' ' + L.wish[w]; }).join(', '),
      hardN: hards.reduce(function (a, h) { return a + L.hard[h]; }, 0), hardTop: hards.slice(0, 3).map(function (h) { return h + ' ' + L.hard[h]; }).join(', ') };
  });
}
// % right at first try per room, over all answers of all classes.
function roomPcts_(A, p) {
  return roomsOf_(A, p).map(function (R) {
    let n = 0, fr = 0;
    questionsOf_(A, p, R.room).forEach(function (Q) { n += Q.n; fr += Q.fr; });
    return { room: R.room, n: n, pct: pct_(fr, n) };
  }).filter(function (r) { return r.n > 0; });
}
function productsOf_(A) {
  const s = new Set();
  A.classes.forEach(function (C) { s.add(C.product); });
  A.plans.forEach(function (x) { s.add(x.product); });
  return Array.from(s).sort();
}

function writeTab_(ss, name, head, rows, textCols, note) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  const all = [head].concat(rows);
  const cols = head.length;
  (textCols || []).forEach(function (c) { sh.getRange(1, c, all.length, 1).setNumberFormat('@'); });
  sh.getRange(1, 1, all.length, cols).setValues(all);
  sh.setFrozenRows(1);
  if (note) sh.getRange(1, 1).setNote(note);
}
// Text that starts like a formula is shown as text.
function safeCell_(v) { const s = String(v == null ? '' : v); return /^[=+\-@]/.test(s) ? "'" + s : s; }

// ---------- weekly digest ----------
function weeklyDigest() { return sendDigest_(false); }
function sendTestDigest() { return sendDigest_(true); }

function sendDigest_(test) {
  const props = PropertiesService.getScriptProperties();
  const nowD = now_();
  const lastIso = props.getProperty('lastDigest');
  const since = lastIso ? new Date(lastIso) : new Date(nowD.getTime() - 7 * 864e5);
  const A = readAll_(since);
  writeTabs_(A);
  props.setProperty('lastDaily', nowD.toISOString());
  let to = props.getProperty('DIGEST_TO');
  if (!to) { to = Session.getEffectiveUser().getEmail(); if (to) props.setProperty('DIGEST_TO', to); }
  if (!to) throw new Error('Geen e-mailadres voor het weekoverzicht. Draai installTriggers opnieuw.');
  const D = digest_(A, since, nowD, test, readIgnored_(props, nowD), wipeStatus_(props), interestCounts_(since));
  MailApp.sendEmail({ to: to, subject: D.subject, body: D.body, name: 'Escape 18' });
  if (!test) props.setProperty('lastDigest', nowD.toISOString());
  return D;
}

function digest_(A, since, nowD, test, ignored, wipes, interest) {
  const short = function (p) { return String(p).replace(/^escape18-/, ''); };
  const L = [], newClasses = [], isNew = function (t) { return t >= since; };
  A.classes.forEach(function (C) { if (C.cls !== 'GEEN' && isNew(C.first)) newClasses.push(C); });
  newClasses.sort(function (a, b) { return a.first - b.first; });
  const fbNew = A.feedback.filter(function (f) { return isNew(f.t); }).sort(function (a, b) { return a.t - b.t; });
  const plansNew = A.plans.filter(function (x) { return isNew(x.t); });
  const reuseNew = A.reuse.filter(function (x) { return isNew(x.t); });
  const lessons = lessonRows_(A);
  const daysLeft = Math.ceil((new Date(DELETE_BY + 'T23:59:59Z').getTime() - nowD.getTime()) / 864e5);

  if (daysLeft <= REMIND_DAYS) L.push((daysLeft > 0 ? 'LET OP: volgens privacy.html verwijder je alle gegevens uiterlijk op ' + dateNl_(new Date(DELETE_BY + 'T12:00:00Z')) + ' (nog ' + daysLeft + ' dagen).'
    : 'LET OP: de bewaartermijn is voorbij (' + dateNl_(new Date(DELETE_BY + 'T12:00:00Z')) + '). Verwijder nu alles.') +
    ' Zo: draai removeTriggers, verwijder de hele Sheet (ook uit de prullenbak) en alle mails "Escape 18 weekoverzicht", en zet een regel in het statusdoc. Checklist: runbook, "Verwijderprocedure 31 augustus 2027".', '');
  L.push('Escape 18 weekoverzicht, ' + dateNl_(since) + ' tot ' + dateNl_(nowD) + (test ? ' (test, verstuurd door installTriggers)' : ''), '');

  L.push('NIEUW SINDS HET VORIGE OVERZICHT');
  L.push('- ' + newClasses.length + ' nieuwe ' + (newClasses.length === 1 ? 'klas' : 'klassen') + ', ' + A.recentSessions.size + ' tweetallen actief, ' + A.recent + ' events.');
  const tallyNew = A.tallies.filter(function (x) { return isNew(x.t); });
  if (tallyNew.length) L.push('- ' + tallyNew.length + ' klasstro' + (tallyNew.length === 1 ? 'ok' : 'ken') + ' (' + MOMENTS.map(function (m) { return tallyNew.filter(function (x) { return x.d.moment === m; }).length; }).join('/') + ' les/terugblik/voormeting).');
  L.push('- ' + fbNew.length + ' docentfeedback, ' + plansNew.length + ' keer "Ik ga dit geven", ' + reuseNew.length + ' keer een les opnieuw gestart.');
  if (interest) L.push('- ' + interest.total + ' ' + (interest.total === 1 ? 'aanvraag' : 'aanvragen') + ' via "Ik wil meer weten"' +
    (interest.total ? ' (' + Object.keys(interest.byLesson).sort(function (a, b) { return interest.byLesson[b] - interest.byLesson[a] || (a < b ? -1 : 1); })
      .map(function (k) { return k + ' ' + interest.byLesson[k]; }).join(', ') + ')' : '') + (interest.newsletter ? ', ' + interest.newsletter + ' met nieuwsbrief' : '') + '.');
  const looked = newClasses.filter(function (C) { return classStats_(C).pairs === 0; }).length;
  if (looked) L.push('- ' + looked + ' van de nieuwe klassen zonder leerlingen: meestal een docent die rondkeek en op Start tikte.');
  L.push('');
  if (newClasses.length) {
    L.push('NIEUWE KLASSEN');
    newClasses.forEach(function (C) {
      const s = classStats_(C);
      L.push('- ' + C.cls + ', ' + short(C.product) + ', ' + dateNl_(C.first) + ': ' + s.pairs + ' tweetallen, slot open ' + s.lockOpened + ', klaar ' + s.ended +
        (s.nGain ? ', check ' + num_(s.startMean) + ' naar ' + num_(s.endMean) + ' van ' + s.max + ' (winst ' + signed_(s.gain) + ', n=' + s.nGain + ')' : '') +
        (C.feedback ? ', docentfeedback: ' + (C.again.join('/') || 'ja') : '') + (C.reuse ? ', docent gebruikte de les eerder' : '') + (s.pairs === 0 ? ' (docent koos Nee of niemand begon)' : ''));
    });
    L.push('');
  }

  L.push('TOTAAL TOT NU TOE');
  if (!lessons.length) L.push('- Nog geen gegevens.');
  lessons.forEach(function (x) {
    L.push('- ' + short(x.product) + ': ' + x.classes + ' klassen (' + x.classes3 + ' met 3+ tweetallen), ' + x.pairs + ' tweetallen' + (x.pairsNoCode ? ' (' + x.pairsNoCode + ' zonder klascode)' : '') +
      (x.pairs ? ', slot open ' + x.lockPct + '%' : '') + (x.nGain ? ', check ' + num_(x.startMean) + ' naar ' + num_(x.endMean) + ' van ' + x.max + ', winst ' + signed_(x.gain) + ' (n=' + x.nGain + ')' : '') +
      (x.plans ? ', Ik ga dit geven: ' + x.plans : '') + (x.wishN ? ', wensen: ' + x.wishTop : '') + (x.hardN ? ', lastigst: ' + x.hardTop : '') + (x.feedback ? ', feedback: ' + x.feedback : '') + '.');
  });
  L.push('');

  // Success criteria of PLAN_v1.md (fixed before data).
  let lockClasses = 0, fbAll = A.feedback.length;
  A.classes.forEach(function (C) { if (C.cls !== 'GEEN' && classStats_(C).lockReached > 0) lockClasses++; });
  L.push('VOOR-REGISTRATIE v1.0 (december 2026, onderzoek/voorregistratie-v1.pdf)');
  L.push('- Klas telt mee vanaf 3 tweetallen met beide checks (Ja: tab Klassen; Nee: tab Klasgetallen).');
  L.push('- Uitspraak per les vanaf 3 klassen van 2 scholen; alle lessen samen vanaf 6 klassen van 3 scholen.');
  L.push('- Doel en stopsignaal (+25 pp en +10 pp op het aandeel met 3 van 4) toetst alleen tools/e18_analyse.py, op 12 februari 2027.');
  L.push('- Klassen met een slot-event: ' + lockClasses + ' (doel 3 of meer op 4 december).');
  L.push('- Feedbackformulieren van docenten: ' + fbAll + ' (doel 2 of meer).');
  lessons.forEach(function (x) {
    if (x.classGainN >= 2) L.push('- Winst ' + short(x.product) + ': ' + signed_(x.classGain) + ' gemiddeld over ' + x.classGainN + ' klassen (ter informatie; de drempels toetst alleen het analysescript).');
    else L.push('- Winst ' + short(x.product) + ': nog geen 2 klassen met 3+ gepaarde checks.');
  });
  const lowRooms = [];
  lessons.forEach(function (x) { x.rooms.forEach(function (r) { if (r.n >= LOW_MIN_N && r.pct < ROOM_LOW_PCT) lowRooms.push(short(x.product) + ' / ' + r.room + ' ' + r.pct + '%'); }); });
  L.push('- Kamers onder ' + ROOM_LOW_PCT + '% in een keer goed: ' + (lowRooms.length ? lowRooms.join(', ') : 'geen') + '.');
  L.push('');

  L.push('VRAGEN ONDER ' + LOW_PCT + '% IN EEN KEER GOED (minstens ' + LOW_MIN_N + ' antwoorden)');
  const low = [];
  A.questions.forEach(function (Q) { if (Q.n >= LOW_MIN_N && pct_(Q.fr, Q.n) < LOW_PCT) low.push(Q); });
  low.sort(function (a, b) { return pct_(a.fr, a.n) - pct_(b.fr, b.n); });
  if (!low.length) L.push('- Geen.');
  low.slice(0, 15).forEach(function (Q) {
    const w = topWrong_(Q);
    L.push('- ' + short(Q.product) + ' / ' + Q.room + ' / ' + Q.q + ': ' + pct_(Q.fr, Q.n) + '% (n=' + Q.n + ')' + (w ? ', meest gekozen fout: ' + choiceText_(w.v) + ' (' + w.n + 'x)' : ''));
  });
  if (low.length > 15) L.push('- en nog ' + (low.length - 15) + ', zie de tab Vragen.');
  L.push('');

  if (fbNew.length) {
    L.push('NIEUWE FEEDBACK VAN DOCENTEN');
    fbNew.forEach(function (f) {
      L.push('- ' + dateNl_(f.t) + ', ' + short(f.product) + (f.cls !== 'GEEN' ? ', klas ' + f.cls : '') + ': nog eens ' + (f.again || '?') + ', gebruikt ' + (f.used || '?') +
        (f.pupils !== '' ? ', ' + f.pupils + ' leerlingen' : '') + (f.minutes !== '' ? ', ' + f.minutes + ' minuten' : '') +
        (f.pay ? ', betalen: ' + PAY_NL[f.pay] : '') + (isDecider_(f.decider) ? ', beslist: ' + DECIDER_NL[f.decider] : '') + (f.quote ? ', citaat mag' : '') +
        (f.name ? ' [mogelijk naam, handmatig wissen: tab events, rij ' + f.row + ']' : ''));
      if (f.worked || f.notworked || (f.decider && !isDecider_(f.decider))) L.push('  Met tekst: lees die in de tab Feedback (wordt ' + TEXT_DAYS + ' dagen na ontvangst gewist).'); // v2.7: no free text in the mailbox
    });
    L.push('');
  }
  if (plansNew.length) {
    L.push('IK GA DIT GEVEN');
    plansNew.forEach(function (x) { L.push('- ' + short(x.product) + ': ' + x.when + (x.level ? ' (' + x.level + ')' : '')); });
    L.push('');
  }

  L.push('GEZONDHEID');
  L.push('- Tab events: ' + (A.rows || 0) + ' rijen (' + Math.round((A.rows || 0) * HEAD.length / SHEET_CELL_LIMIT * 1000) / 10 + '% van wat een Sheet aankan).');
  if (A.skipped) L.push('- Eigen testrijen niet meegeteld: ' + A.skipped + ' (van voor ' + dateNl_(new Date(PropertiesService.getScriptProperties().getProperty('DATA_FROM') || DATA_FROM)) + ', klascode TST... of in TEST_CODES).');
  if (A.dups) L.push('- Dubbel ontvangen (zelfde eid, niet meegeteld): ' + A.dups + '.');
  const named = A.feedback.filter(function (f) { return f.name; });
  L.push('- Docentfeedback met mogelijk een naam: ' + (named.length ? named.length + ' (tab events, rij ' + named.map(function (f) { return f.row; }).join(', ') + '); handmatig wissen.' : 'geen.'));
  const ign = Object.keys(ignored || {});
  L.push('- Geweigerde events, afgelopen 7 dagen: ' + (ign.length ? ign.map(function (k) { return k + ' ' + ignored[k]; }).join(', ') : 'geen') + '.');
  if (wipes) { // v2.9: did the nightly wipes run?
    const split = function (x) { const v = String(x || ''), i = v.indexOf(' '), d = toDate_(i < 0 ? v : v.slice(0, i)); return { d: d, rest: i < 0 ? '' : v.slice(i + 1) }; };
    const when = function (x) { const o = split(x); return o.d ? 'op ' + dateNl_(o.d) + ' (' + (o.rest || '0') + ' gewist)' : 'nog nooit'; };
    L.push('- Automatisch wissen, laatst gelukt: tekst ouder dan ' + TEXT_DAYS + ' dagen ' + when(wipes.text.ok) + '; tab interesse ouder dan ' + INTEREST_KEEP_MONTHS + ' maanden ' + when(wipes.interest.ok) + '.');
    [['de tekst', wipes.text.err], ['de tab interesse', wipes.interest.err], ['de tab brieven', wipes.visits && wipes.visits.err], ['de tab start', wipes.start && wipes.start.err]].forEach(function (x) {
      if (!x[1]) return;
      const o = split(x[1]);
      L.push('- LET OP: wissen van ' + x[0] + ' mislukte' + (o.d ? ' op ' + dateNl_(o.d) : '') + ': ' + (o.rest || x[1]) + '. Draai dailyJob in Apps Script en kijk bij Uitvoeringen.');
    });
  }
  if (daysLeft > REMIND_DAYS) L.push('- Bewaartermijn: alles verwijderen uiterlijk op ' + dateNl_(new Date(DELETE_BY + 'T12:00:00Z')) + ' (nog ' + daysLeft + ' dagen).');
  L.push('');
  L.push('Details: tabs Klassen, Vragen, Lessen en Feedback in ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  L.push('Dit overzicht komt elke maandag tussen 08:00 en 09:00. Stoppen: draai removeTriggers in Apps Script.');

  const subject = (test ? '[test] ' : '') + 'Escape 18 weekoverzicht ' + dateNl_(nowD) + ': ' + newClasses.length + ' nieuwe ' + (newClasses.length === 1 ? 'klas' : 'klassen') +
    ', ' + fbNew.length + ' feedback';
  return { subject: subject, body: L.join('\n') };
}

// ---------- setup (the owner runs installTriggers once from the editor) ----------
function installTriggers() {
  const handlers = ['dailyJob', 'weeklyDigest'];
  ScriptApp.getProjectTriggers().forEach(function (t) { if (handlers.indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyJob').timeBased().everyDays(1).atHour(3).inTimezone(TZ).create();
  ScriptApp.newTrigger('weeklyDigest').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).inTimezone(TZ).create();
  const me = Session.getEffectiveUser().getEmail();
  if (me) PropertiesService.getScriptProperties().setProperty('DIGEST_TO', me);
  const sh = eventsSheet_();
  sh.getRange(1, 2, sh.getMaxRows(), 5).setNumberFormat('@');
  const fixed = scrubStoredText_();
  sendDigest_(true);
  const msg = 'Klaar: dailyJob elke nacht rond 03:00, weeklyDigest elke maandag 08:00-09:00 (' + TZ + ') naar ' + me + '. ' + fixed + ' oude feedbackregels opgeschoond. Een testmail is verstuurd.';
  Logger.log(msg);
  return msg;
}
function removeTriggers() {
  let n = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['dailyJob', 'weeklyDigest'].indexOf(t.getHandlerFunction()) >= 0) { ScriptApp.deleteTrigger(t); n++; } });
  Logger.log(n + ' triggers verwijderd.');
  return n;
}
// v2.7: teacher free text (feedback worked/notworked, v2.8 decider) older than TEXT_DAYS is wiped in the tab events (safe to run again).
// v2.9: a decider from the list DECIDERS is a choice, not text, and stays.
function purgeText_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh ? sh.getLastRow() : 0;
  if (last < 2) return 0;
  const cutoff = now_().getTime() - TEXT_DAYS * 86400000;
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let wiped = 0;
  try {
    const head = sh.getRange(2, 1, last - 1, 2).getValues(), data = sh.getRange(2, 7, last - 1, 1).getValues();
    for (let i = 0; i < head.length; i++) {
      if (head[i][1] !== 'feedback' || typeof data[i][0] !== 'string' || (data[i][0].indexOf('worked') < 0 && data[i][0].indexOf('decider') < 0)) continue;
      const t = toDate_(head[i][0]);
      if (!t || t.getTime() > cutoff) continue;
      let d;
      try { d = JSON.parse(data[i][0]); } catch (e) { continue; }
      const free = function (k) { return typeof d[k] === 'string' && d[k] !== '' && !(k === 'decider' && isDecider_(d[k])); };
      if (!d || typeof d !== 'object' || !['worked', 'notworked', 'decider'].some(free)) continue;
      ['worked', 'notworked', 'decider'].forEach(function (k) { if (free(k)) d[k] = ''; });
      sh.getRange(2 + i, 7).setValue(JSON.stringify(d)); wiped++;
    }
  } finally { lock.releaseLock(); }
  if (wiped) PropertiesService.getScriptProperties().setProperty('lastPurge', now_().toISOString() + ' ' + wiped);
  return wiped;
}
// v1 stored teacher text as it came in: clean e-mail addresses and phone numbers out of those rows once (safe to run again).
function scrubStoredText_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh ? sh.getLastRow() : 0;
  if (last < 2) return 0;
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let fixed = 0;
  try {
    const types = sh.getRange(2, 2, last - 1, 1).getValues(), data = sh.getRange(2, 7, last - 1, 1).getValues();
    for (let i = 0; i < types.length; i++) {
      if (types[i][0] !== 'feedback' || typeof data[i][0] !== 'string') continue;
      let d;
      try { d = JSON.parse(data[i][0]); } catch (e) { continue; }
      if (!d || typeof d !== 'object') continue;
      let changed = false;
      ['worked', 'notworked', 'decider'].forEach(function (k) { if (typeof d[k] === 'string') { const c = scrubText_(d[k]); if (c !== d[k]) { d[k] = c; changed = true; } } });
      if (changed) { sh.getRange(2 + i, 7).setValue(JSON.stringify(d)); fixed++; }
    }
  } finally { lock.releaseLock(); }
  return fixed;
}

// ---------- helpers ----------
function now_() { return new Date(); }
function minute_() { return Math.floor(now_().getTime() / 60000); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function eventsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function bump_(cache, key, limit, by) {
  const n = Number(cache.get(key) || 0) + (by || 1);
  if (n > limit) return false;
  cache.put(key, String(n), 120);
  return true;
}
function allowRows_(n) { return bump_(CacheService.getScriptCache(), 'pr:' + minute_(), POST_ROWS_PER_MIN, n); }
// Counts of refused events per day and reason, for the digest. At most 200 property writes a day, so junk cannot use up the quota.
function noteIgnored_(counts) {
  try {
    const day = Utilities.formatDate(now_(), TZ, 'yyyy-MM-dd');
    if (!bump_(CacheService.getScriptCache(), 'iw:' + day, 200)) return;
    const props = PropertiesService.getScriptProperties();
    let all = {};
    try { all = JSON.parse(props.getProperty('ignored') || '{}') || {}; } catch (e) { all = {}; }
    const today = all[day] || {};
    Object.keys(counts).forEach(function (k) { const key = String(k).slice(0, 40); today[key] = (today[key] || 0) + counts[k]; });
    all[day] = today;
    Object.keys(all).sort().slice(0, -14).forEach(function (d) { delete all[d]; });
    props.setProperty('ignored', JSON.stringify(all));
  } catch (e) { /* counting refusals must never break storing */ }
}
function readIgnored_(props, nowD) {
  let all = {};
  try { all = JSON.parse(props.getProperty('ignored') || '{}') || {}; } catch (e) { all = {}; }
  const from = Utilities.formatDate(new Date(nowD.getTime() - 7 * 864e5), TZ, 'yyyy-MM-dd'), out = {};
  Object.keys(all).forEach(function (d) { if (d > from) Object.keys(all[d]).forEach(function (k) { out[k] = (out[k] || 0) + all[d][k]; }); });
  return out;
}
function toDate_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? null : v;
  if (typeof v === 'string' && v) { const d = new Date(v); return isNaN(d.getTime()) ? null : d; }
  return null;
}
function pct_(a, n) { return n ? Math.round(100 * a / n) : null; }
function mean_(xs) { return xs.length ? Math.round(100 * xs.reduce(function (a, b) { return a + b; }, 0) / xs.length) / 100 : null; }
function median_(xs) {
  if (!xs.length) return null;
  const s = xs.slice().sort(function (a, b) { return a - b; }), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}
function mode_(xs) {
  const c = {};
  let best = null;
  xs.forEach(function (x) { c[x] = (c[x] || 0) + 1; if (best === null || c[x] > c[best]) best = x; });
  return best === null ? null : Number(best);
}
function choiceText_(v) { return Array.isArray(v) ? v.join('+') : typeof v === 'number' ? num_(v) : String(v); }
function num_(x) { return x == null ? '?' : String(Math.round(x * 100) / 100).replace('.', ','); }
function signed_(x) { return x == null ? '?' : (x > 0 ? '+' : '') + num_(x); }
function fmtTime_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd HH:mm'); }
function dateNl_(d) {
  const p = Utilities.formatDate(d, TZ, 'yyyy-MM-dd').split('-');
  return Number(p[2]) + ' ' + MONTHS_NL[Number(p[1]) - 1] + ' ' + p[0];
}
