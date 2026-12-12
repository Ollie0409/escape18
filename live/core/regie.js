/* Escape 18 live mode: teacher control ("docentregie", PLAN v3 F3). Pure functions, no DOM, no I/O.
   - playMinutes (DO1): play time from the end time of the lesson: end time minus now minus 8 minutes for the debrief, rounded
     down, between 15 and 30 minutes; without an end time 25. Under 20 minutes the teacher sees a warning.
   - heatmap (DO3): per question the share of teams right at the first try, right after a hint or a second try, and with 0
     points, from 3 answers on, rounded to 10 percent; never team names. Anti-spoiler rule (DO3, DO6, P8: the class may see the
     teacher screen): the distribution per option and the right answer only once at least 80 percent of the teams are past the
     question, or after the end. Never "the most chosen wrong option" (control room decision, 12 December: not until an
     engine hook after the pilot): no option is singled out other than the right one.
   - debrief (DO7): the three questions with the lowest share right at the first try (from 3 answers), each as a concept with
     one explanation sentence and one discussion question from the lesson file. Under 5 teams the block is called "Om nog even
     te bespreken".
   - boardRows, boardDebrief (IF2, F4): the board route, where the whole class plays one lesson on the board: per question
     right at the first try or not, and up to three questions to discuss.
   - lessonData: the lesson data block (window.E18_LESSON = {...}) from the text of a lesson file, or null (an engine without
     that block). The teacher page reads it from the same origin when the class starts, so the debrief works without a relay.
   Team states are the relay's (core/relay-core.js): qs ('room/q' -> points in units of 15), ch ('room/q' -> first choice),
   roomsDone, finished, weg (taken out by the teacher, DO9: counts for nothing). */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./score.js')); else root.E18P_Regie = f(root.E18P_Score); })(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  var DEBRIEF_MIN = 8;        // DO1: minutes kept for the debrief
  var PLAY_DEFAULT = 25, PLAY_MIN = 15, PLAY_MAX = 30, PLAY_SHORT = 20;
  var MIN_ANSWERS = 3;        // DO3, DO7: a question shows numbers from 3 answers on
  var OPEN_PCT = 80;          // DO3, DO6: options and the right answer once 80 percent of the teams are past the question
  var FEW_TEAMS = 5;          // DO7: under 5 teams the debrief is "Om nog even te bespreken"
  var hasOwn = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };

  // ---------- DO1 play time ----------
  // end: 'HH:MM' (local time of the teacher device) or ''/null. now: ms. -> {minutes, raw, short, err}
  //   raw: whole minutes before clamping (null without an end time); short: raw under 20 (warning); err: 'tijd' (not a time)
  //   or 'voorbij' (the end time has passed): then the default 25.
  function playMinutes(end, now) {
    if (end == null || end === '') return { minutes: PLAY_DEFAULT, raw: null, short: false, err: null };
    var m = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(String(end).trim());
    if (!m) return { minutes: PLAY_DEFAULT, raw: null, short: false, err: 'tijd' };
    var d = new Date(now);
    d.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (d.getTime() <= now) return { minutes: PLAY_DEFAULT, raw: null, short: false, err: 'voorbij' };
    var raw = Math.floor((d.getTime() - now) / 60000) - DEBRIEF_MIN;
    return { minutes: Math.max(PLAY_MIN, Math.min(PLAY_MAX, raw)), raw: raw, short: raw < PLAY_SHORT, err: null };
  }

  // ---------- lesson data ----------
  function lessonData(src) {
    src = String(src || '');
    var at = src.indexOf('window.E18_LESSON=');
    if (at < 0) return null;
    var i = at + 'window.E18_LESSON='.length, depth = 0, inStr = false, esc = false, end = -1;
    for (var j = i; j < src.length; j++) {
      var c = src[j];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
    }
    if (end < 0) return null;
    try { var d = JSON.parse(src.slice(i, end)); return d && Array.isArray(d.rooms) ? d : null; } catch (e) { return null; }
  }
  // One question of the lesson data: {room, q, prompt, short, type, options: [[id, text]], correct, explain, discuss, roomTitle}
  // or a bare entry for an engine without data.
  function questionMeta(data, roomId, qid) {
    var R = null, Q = null;
    if (data && Array.isArray(data.rooms)) {
      for (var i = 0; i < data.rooms.length; i++) if (data.rooms[i] && data.rooms[i].id === roomId) { R = data.rooms[i]; break; }
      if (R && Array.isArray(R.questions)) for (var k = 0; k < R.questions.length; k++) if (R.questions[k] && R.questions[k].id === qid) { Q = R.questions[k]; break; }
    }
    return {
      room: roomId, q: qid, roomTitle: R && typeof R.title === 'string' ? R.title : null,
      prompt: Q && typeof Q.prompt === 'string' ? Q.prompt : null, short: Q && typeof Q.short === 'string' ? Q.short : null,
      type: Q && typeof Q.type === 'string' ? Q.type : null,
      options: Q && Array.isArray(Q.options) ? Q.options.filter(function (o) { return Array.isArray(o) && typeof o[0] === 'string'; }).map(function (o) { return [o[0], String(o[1] == null ? '' : o[1])]; }) : [],
      correct: Q ? Q.correct : undefined, unit: Q && typeof Q.unit === 'string' ? Q.unit : null,
      explain: Q && typeof Q.explain === 'string' ? Q.explain : null,
      discuss: R && Array.isArray(R.discuss) && typeof R.discuss[0] === 'string' ? R.discuss[0] : null
    };
  }

  // ---------- DO3 heatmap ----------
  function round10(x) { return Math.round(x / 10) * 10; }
  function roomsOf(lessonRooms) {
    return (Array.isArray(lessonRooms) ? lessonRooms : []).filter(function (r) { return r && typeof r.id === 'string' && Array.isArray(r.questions); });
  }
  function active(teams) { return (Array.isArray(teams) ? teams : []).filter(function (T) { return T && T.weg !== true; }); }
  function picked(v, id) { return Array.isArray(v) ? v.indexOf(id) >= 0 : v === id; }
  function isRight(meta, id) { return Array.isArray(meta.correct) ? meta.correct.indexOf(id) >= 0 : meta.correct === id; }

  // teams: relay team states. lessonRooms: catalog rooms [{id, title, questions}]. opts: {data (lessonData), ended}.
  // -> {teams, rows: [{room, q, nr, label, roomTitle, answered, past, pastPct, open, enough, first, later, zero, options}]}
  //   first/later/zero: percent of the answering teams (rounded to 10) or null under 3 answers.
  //   open: options and the right answer may show (80 percent past, or the end). options: null, or [{id, letter, text, pct,
  //   right}] for a choice question with at least 3 recorded choices (pct rounded to 10).
  function heatmap(teams, lessonRooms, opts) {
    opts = opts || {};
    var list = active(teams), N = list.length, rows = [], nr = 0;
    roomsOf(lessonRooms).forEach(function (R) {
      R.questions.forEach(function (qid) {
        nr++;
        var k = R.id + '/' + qid, meta = questionMeta(opts.data, R.id, qid);
        var answered = 0, n30 = 0, n15 = 0, n0 = 0, past = 0, choices = [];
        list.forEach(function (T) {
          var has = hasOwn(T.qs, k);
          if (has) {
            answered++;
            var p = S.asPoints(T.qs[k]);
            if (p === 30) n30++; else if (p === 15) n15++; else n0++;
            if (hasOwn(T.ch, k)) choices.push(T.ch[k]);
          }
          if (has || T.finished === true || (Array.isArray(T.roomsDone) && T.roomsDone.indexOf(R.id) >= 0)) past++;
        });
        var enough = answered >= MIN_ANSWERS;
        var open = opts.ended === true || (N > 0 && past * 100 >= OPEN_PCT * N);
        var options = null;
        if (open && meta.options.length && choices.length >= MIN_ANSWERS) {
          options = meta.options.map(function (o, i) {
            var n = choices.filter(function (c) { return picked(c, o[0]); }).length;
            return { id: o[0], letter: String.fromCharCode(65 + i), text: o[1], pct: round10(n * 100 / choices.length), right: isRight(meta, o[0]) };
          });
        }
        rows.push({
          room: R.id, q: qid, nr: nr, label: meta.short || ('Vraag ' + nr), roomTitle: meta.roomTitle || R.title || R.id,
          answered: answered, past: past, pastPct: N ? Math.round(past * 100 / N) : 0, open: open, enough: enough,
          first: enough ? round10(n30 * 100 / answered) : null, later: enough ? round10(n15 * 100 / answered) : null, zero: enough ? round10(n0 * 100 / answered) : null,
          options: options
        });
      });
    });
    return { teams: N, rows: rows };
  }

  // DO6: what the board shows for one highlighted question. Under the 80 percent rule only the question and the discussion
  // prompt; with it (or after the end) also the distribution per option and the right answer. Never who chose what.
  // -> {room, q, label, prompt, open, options, answer (text of the right answer for a number question, when open), ask}
  function spotlight(teams, lessonRooms, opts, roomId, qid) {
    opts = opts || {};
    var hm = heatmap(teams, lessonRooms, opts), row = null;
    for (var i = 0; i < hm.rows.length; i++) if (hm.rows[i].room === roomId && hm.rows[i].q === qid) { row = hm.rows[i]; break; }
    if (!row) return null;
    var meta = questionMeta(opts.data, roomId, qid), answer = null;
    if (row.open && meta.correct !== undefined && !meta.options.length) answer = meta.unit === '€' ? '€ ' + meta.correct : String(meta.correct) + (meta.unit ? ' ' + meta.unit : '');
    if (row.open && meta.options.length && !row.options) {
      // Open, but fewer than 3 recorded choices: the right option without a distribution.
      answer = meta.options.filter(function (o) { return isRight(meta, o[0]); }).map(function (o) { return o[1]; }).join(', ') || null;
    }
    return {
      room: roomId, q: qid, label: row.label, roomTitle: row.roomTitle, prompt: meta.prompt || row.label, open: row.open,
      options: row.open ? row.options : null, answer: row.open ? answer : null, explain: row.open ? meta.explain : null,
      ask: 'Bespreek: wat zou jij kiezen, en waarom?'
    };
  }

  // ---------- DO7 debrief ----------
  function firstSentence(t) {
    if (typeof t !== 'string' || !t) return null;
    var parts = t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t];
    var out = parts[0].trim();
    // A first sentence with hardly any words (a sum such as "€ 640 - € 215 = € 425.") or a very short one gets the next one too.
    var words = (out.match(/[A-Za-z\u00C0-\u024F]{2,}/g) || []).length;
    if ((words < 3 || out.split(/\s+/).length < 6) && parts[1]) out += ' ' + parts[1].trim();
    return out;
  }
  // F5 (PLAN v3 IF3): the debrief file of the lesson (live/nabespreking/<slug>.json) gives per question a concept, one
  // explanation sentence, one discussion question and a source. Without a file, or for a question it lacks, the text comes
  // from the lesson file itself (short, explain, discuss). -> {concept, explain, ask, bron} or null.
  function nabItem(nab, room, q) {
    var v = nab && nab.vragen && typeof nab.vragen === 'object' ? nab.vragen[room + '/' + q] : null;
    if (!v || typeof v.begrip !== 'string' || typeof v.uitleg !== 'string' || typeof v.vraag !== 'string') return null;
    var b = nab.bronnen && typeof v.bron === 'string' ? nab.bronnen[v.bron] : null;
    return { concept: v.begrip, explain: v.uitleg, ask: v.vraag, bron: b && typeof b.naam === 'string' ? b.naam.split(',')[0] : null };
  }
  function extraQuestions(data, nab) {
    var src = nab && Array.isArray(nab.algemeen) ? nab.algemeen : data && Array.isArray(data.debrief) ? data.debrief : [];
    return src.filter(function (x) { return typeof x === 'string'; });
  }
  function askFrom(used, extra) {
    return function (meta, own) {
      var pool = (own ? [own] : []).concat(meta.discuss ? [meta.discuss] : []).concat(extra);
      for (var k = 0; k < pool.length; k++) if (used.indexOf(pool[k]) < 0) { used.push(pool[k]); return pool[k]; }
      return 'Wat had je nodig om dit in één keer goed te hebben?';
    };
  }
  function concept(r, opts, askFor) {
    var meta = questionMeta(opts.data, r.room, r.q), nb = nabItem(opts.nab, r.room, r.q);
    return { room: r.room, q: r.q, label: r.label, concept: nb ? nb.concept : meta.short || r.label,
      explain: nb ? nb.explain : firstSentence(meta.explain), ask: askFor(meta, nb && nb.ask), bron: nb ? nb.bron : null };
  }
  // -> {title, few, items: [{room, q, label, pct, answered, concept, explain, ask, bron}]}; items has at most 3 entries.
  //    Without 3 questions with enough answers, the general debrief questions (nab.algemeen, else data.debrief) fill the rest.
  //    opts: {data (lesson file), nab (debrief file, F5)}.
  function debrief(teams, lessonRooms, opts) {
    opts = opts || {};
    var hm = heatmap(teams, lessonRooms, { data: opts.data, ended: true });
    var few = hm.teams < FEW_TEAMS;
    var rows = hm.rows.filter(function (r) { return r.first != null; });
    rows.sort(function (a, b) { return (a.first - b.first) || (a.nr - b.nr); });
    var extra = extraQuestions(opts.data, opts.nab);
    var used = [];
    // The discussion question: the one of the debrief file, else the one of the question's room; never the same twice, the
    // general questions fill in.
    var askFor = askFrom(used, extra);
    var items = rows.slice(0, 3).map(function (r) {
      return Object.assign(concept(r, opts, askFor), { pct: r.first, answered: r.answered });
    });
    for (var i = 0; items.length < 3 && i < extra.length; i++) if (used.indexOf(extra[i]) < 0) { used.push(extra[i]); items.push({ room: null, q: null, label: null, pct: null, answered: 0, concept: null, explain: null, ask: extra[i] }); }
    return { title: few ? 'Om nog even te bespreken' : 'Drie begrippen om te bespreken', few: few, items: items, teams: hm.teams };
  }

  // ---------- IF2 board route (one class, one shared lesson on the board) ----------
  // Per question: right at the first try or not ('ja', 'nee'), or not done yet ('open'). One team: no percentages (IF2).
  // T: a team state (score.js newState/track: qs 'room/q' -> points in units of 15, roomsDone, finished).
  // -> [{room, q, nr, label, roomTitle, state}]
  function boardRows(T, lessonRooms, data) {
    var rows = [], nr = 0, qs = T && T.qs ? T.qs : {};
    roomsOf(lessonRooms).forEach(function (R) {
      R.questions.forEach(function (qid) {
        nr++;
        var k = R.id + '/' + qid, meta = questionMeta(data, R.id, qid);
        rows.push({ room: R.id, q: qid, nr: nr, label: meta.short || ('Vraag ' + nr), roomTitle: meta.roomTitle || R.title || R.id,
          state: hasOwn(qs, k) ? (S.asPoints(qs[k]) === 30 ? 'ja' : 'nee') : 'open' });
      });
    });
    return rows;
  }
  // The debrief of the board route: up to three questions the class did not have right at the first try, in lesson order,
  // each as a concept with one explanation sentence and one discussion question; the lesson's own debrief questions fill the
  // rest. Always "Om nog even te bespreken": one class is fewer than 5 teams (DO7). Never a percentage.
  function boardDebrief(T, lessonRooms, data, nab) {
    var extra = extraQuestions(data, nab);
    var used = [];
    var askFor = askFrom(used, extra);
    var items = boardRows(T, lessonRooms, data).filter(function (r) { return r.state === 'nee'; }).slice(0, 3).map(function (r) {
      return Object.assign(concept(r, { data: data, nab: nab }, askFor), { pct: null, answered: 1 });
    });
    for (var i = 0; items.length < 3 && i < extra.length; i++) if (used.indexOf(extra[i]) < 0) { used.push(extra[i]); items.push({ room: null, q: null, label: null, pct: null, answered: 0, concept: null, explain: null, ask: extra[i] }); }
    return { title: 'Om nog even te bespreken', few: true, items: items, teams: 1 };
  }

  return {
    boardRows: boardRows, boardDebrief: boardDebrief,
    DEBRIEF_MIN: DEBRIEF_MIN, PLAY_DEFAULT: PLAY_DEFAULT, PLAY_MIN: PLAY_MIN, PLAY_MAX: PLAY_MAX, PLAY_SHORT: PLAY_SHORT,
    MIN_ANSWERS: MIN_ANSWERS, OPEN_PCT: OPEN_PCT, FEW_TEAMS: FEW_TEAMS,
    playMinutes: playMinutes, lessonData: lessonData, nabItem: nabItem, questionMeta: questionMeta, heatmap: heatmap, spotlight: spotlight, debrief: debrief, firstSentence: firstSentence
  };
});
