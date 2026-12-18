# Escape 18: lesson schema and embedding

For a platform or publisher that wants to list or embed the lessons (for example a publisher's method site or Qompas). Status: 4 December 2026.
Everything below is read from the code and data in this repository (`lessons.json`, the lesson pages, `config.js`, `en/config.js`,
`docenten/klasrapport.html`, `backend/Code.gs`). Nothing here is an agreement or an API promise: the site is a free test version, the
files are static (GitHub Pages) and can change. Field values are in Dutch.

Licences: see `LICENSE`. Lesson content, teacher sheets, PDFs and the explainer video are CC BY-NC-SA 4.0 (attribution text in
`LICENSE`); the source code (lesson engine, scripts, backend, tools) is not under that licence, all rights reserved.

## 1. `lessons.json`

Address: `https://ollie0409.github.io/escape18/lessons.json`. One JSON object, UTF-8.

### Top level

| Field | Type | Meaning |
|---|---|---|
| `schema` | string | Format id, now `escape18-lessons/1`. |
| `generated` | string (date) | Value `2026-11-15`. The file has been edited since (some lessons have a later `last_checked`), so use the per-lesson dates. |
| `site` | string (URL) | Base address of the site, ends in `/`. |
| `provider` | object | `name`, `contact_email`, `contact_note` (who runs Escape 18 and where to write). |
| `status_note` | string | Status of the project (free, new, pilot in school year 2026-2027, no effect study yet). The note asks to mention this in every listing. |
| `licence` | object | `name` (`CC BY-NC-SA 4.0`) and `url`. |
| `cost` | string | `Gratis`. |
| `language` | string | Languages of the lessons. |
| `format` | string | How a lesson runs (browser escape, pairs on one screen, teacher screen for the board, paper backup). |
| `materials_needed` | array of strings | What a class needs. |
| `where_to_get` | string | How to get a lesson (open online, no order, no account). |
| `privacy` | string (URL) | The privacy page. |
| `walkthrough_video` | string (URL) | The explainer video (mp4). |
| `nibud_themes_note` | string | What `nibud_status` values mean. |
| `curriculum_status_note` | string | What `curriculum[].status` values mean. |
| `lessons` | array | 21 lesson objects, below. |

### One lesson (`lessons[]`)

All 21 lessons have every field.

| Field | Type | Meaning |
|---|---|---|
| `slug` | string | Id of the lesson, `[a-z0-9-]`. Folder name on the site; also in the results id `escape18-<slug>`. |
| `status` | string | `live` for all 21. |
| `title` | string | Title as shown to pupils and teachers. |
| `url` | string (URL) | The lesson: `<site><slug>/`. Pupil start screen; see section 3 for the teacher screen. |
| `teacher_sheet_pdf` | string (URL) | Teacher sheet: `<site><slug>/docent.pdf`. |
| `summary_400` | string | Listing text, at most 400 characters (longest now 349). |
| `description` | string | One sentence: what pupils practise. |
| `pupils_can_afterwards` | string | One sentence: what pupils can do afterwards. |
| `niveau` | string | Level in words, for example `havo en vwo`, `havo, vwo en mbo`, `mbo niveau 3 en 4, vmbo 3-4`. |
| `leerjaren` | string | Years the lesson is meant for, for example `havo 4-5, vwo 5-6`. Free text, sometimes with a note in brackets. |
| `vak_moment` | array of strings | Subject or slot: `Mentoruur`, `LOB`, `Economie`, `Burgerschap`, `Maatschappijleer`. |
| `onderwerpen` | array of strings | Topics, for example `Werk en loon`, `Oplichting herkennen`, `Studie en keuze`, `Schulden en betalen`, `Belasting`, `Wonen`. |
| `duur_minuten` | number | Length of the lesson: 45 for all. |
| `escape_minuten` | number | Minutes of escape inside the lesson (22 to 28). |
| `korte_versie_30_min` | boolean | A 30-minute version exists (true for `eerste-maand`, `eerste-bijbaan-mbo`, `studiefinanciering-mbo`). |
| `werkvorm` | string | Working form (escape in pairs, start and end check of 4 questions, discussion led by the teacher). |
| `leerdoelen` | array of strings | Learning goals of the lesson (4 for 14 lessons, 6 or 7 for the others). |
| `curriculum_anchor_short` | string | One line: where the lesson fits (subject parts, slot). |
| `curriculum` | array of objects | Per framework: `kader` (framework, for example `Economie havo 2027`), `onderdeel` (part), `status` (`gecontroleerd` or `voorstel`, see `curriculum_status_note`). |
| `nibud_leerdoelen` | array of strings | Nibud themes, for example `Inkomsten verwerven`, `Geldzaken organiseren`. |
| `nibud_status` | string | `gecontroleerd`, `voorstel` or `n.v.t.` (see `nibud_themes_note`). |
| `licence` | string | `CC BY-NC-SA 4.0`. |
| `cost` | string | `Gratis`. |
| `last_checked` | string (date) | Date the facts in the lesson were checked. |
| `valid_until` | string (date) | Last date the facts are valid; after it the lesson should not be used without a new check. |
| `source_of_metadata` | string | Where the metadata of this lesson came from (internal note). |

### Files per lesson that `lessons.json` does not list

Derived from `slug`; every one exists for all 21 lessons unless stated.

| Path | What |
|---|---|
| `les/<slug>.html` | Information page about the lesson. |
| `docenten/checklist-dag-1-<slug>.pdf` | Checklist for the day of the lesson. |
| `pilotpakket/<slug>.pdf` | Pilot pack (everything in one PDF). |
| `docenten/leerdoelenkaart-<slug>.html` and `.pdf` | Learning goals map, only for `eerste-maand`, `route-18`, `verzekerd`. |
| `en/<slug>/` | English version, only for `belasting-terug`, `eerste-bijbaan`, `op-kamers`, `rekening-blijft-liggen`, `studiefinanciering`, `verzekerd`. `en/<slug>/teacher.pdf` exists for four of them (not `op-kamers`, `studiefinanciering`). |

The lesson content itself (rooms, questions, documents, sources, teacher notes) is inline in each lesson page as `window.E18_LESSON`
(top-level keys such as `slug`, `title`, `lead`, `minutes`, `checked`, `validUntil`, `check`, `rooms`, `debrief`, `teacher`, `sources`; optional `fast` {q, a} for Snel klaar?, `lessonVersion` and `changes` [{v, date, text}]; with `lessonVersion` the version in every event is `<slug>-v<lessonVersion>-<yyyymmdd>-<hash>`). Route 18 only (engine variant `route-18.html.tpl`, since v1.1 of 18 Dec 2026): optional `accuracy` {gold, silver, readSec} (stars in the HUD, a rank on the share right first time, `readSec` seconds of reading after a wrong answer, "Kijk hier" only after "Toon waar het staat", which counts as a hint) and `guideMin` (the board's guide time per room in minutes).
That format is internal to the engine and not described here.

## 2. Two engines

- 16 lessons run on the topic engine (one HTML file per lesson, `<slug>/index.html`).
- `eerste-maand` runs on an older engine (`eerste-maand/index.html`). Its URL options differ, see the table below.

Both load `../config.js` (relative to the lesson folder) and keep everything else inline: the lesson CSP allows fonts only as `data:`,
images only as `data:` (`eerste-maand` also `blob:`), and network requests only to `https://script.google.com` and
`https://script.googleusercontent.com`. The 16 topic-engine pages set `<meta name="referrer" content="no-referrer">`.

## 3. URL patterns

| Pattern | Topic engine (16 lessons) | `eerste-maand` |
|---|---|---|
| `<slug>/` | Pupil start screen. No teacher button, no answers. | Same. |
| `<slug>/#docent` | Teacher screen: sharing choice Ja or Nee, class code with link and QR code, timer, lesson plan, answer sheet, paper version, discussion questions, feedback form. The teacher screen and answers exist only with `#docent` or `#bord`. | Same (`#docent`). |
| `<slug>/#bord` | Board (projection) view of the teacher screen. A reload on the board stays on the board. | Same. |
| `?klas=CODE` | Class code from the link. A valid code (5 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, case-insensitive) is shown on the start screen and the pupil does not type it. Anything else is ignored and the pupil types the code. | Same; also read from the hash. |
| `&log=0` (or `?log=0`) | This tab never sends results, whatever the code. | Same; also read from the hash. |
| `&tijd=N` | Escape minutes for the pupil's "time is up" notice, from the teacher's timer choice. Accepted from 5 to 90; otherwise the lesson's own minutes. | Same (5 to 90). |
| `?lang=en` (or `&lang=en`) | Chooses a language only if the lesson data has it. The 16 Dutch pages have Dutch only, so it is ignored there. The six pages under `en/<slug>/` are English only (English is their default). | Not read. |
| `?les=kort` | Not read. | Opens the 30-minute version. |
| `?herhaling=1` | Not read. | Opens the short review (herhaling) of the lesson; the teacher screen builds this link. |

The pupil link the teacher screen shows and puts in the QR code is built as:
`<lesson address>?klas=<code>` + `&log=0` (when the teacher chose Nee, or when no results endpoint is set) + `&tijd=<minutes>` (when the
teacher changed the timer) + `&lang=<lang>` (when the lesson runs in a language other than Dutch).

Other pages: `docenten/klasrapport.html?klas=CODE` (also `?code=`) opens the class report for that code; `docenten/?les=<slug>` selects
the lesson on the teacher page.

### Class codes: Ja and Nee

The sharing choice travels in the code itself, so a pupil device that only has the code knows it:

- A Ja code has letters: 5 characters from the alphabet above with at most three digits.
- A Nee code is five digits from 2 to 9. Any code with four or more digits counts as Nee, so one mistyped digit still sends nothing.

A pupil device of the topic engine sends results only when all of these hold: an endpoint is configured, the link has no `log=0`, the
code is a Ja code, and the tab was not switched to the pupil screen from a teacher screen without Ja. So a platform that builds pupil links itself decides the data flow by the code
it puts in the link: a Ja-format code without `log=0` sends results under that code; `&log=0` or a Nee code sends nothing.

## 4. Embedding in an iframe

What the code does when a lesson page runs in an iframe on another site:

- The topic engine does not check whether it is framed (it never reads `window.top`). The `eerste-maand` teacher screen does: when it
  runs in a frame, it opens "Andere link gebruiken" with the note that the page is in a frame of another site, so the teacher can paste
  the pupil link. Neither engine posts anything to its parent. The CSP is a
  `<meta>` tag without `frame-ancestors` (a CSP in a meta tag cannot carry that directive), and the repository sets no
  `X-Frame-Options`. HTTP response headers come from GitHub Pages and are not in this repository.
- `config.js` behaves exactly as on a top-level page for any parent that is not the same-origin platform shell of this repository (a
  cross-origin parent, an LMS iframe): `window.E18_CONFIG = { endpoint, contact }` with the normal results endpoint. A Ja class in an
  embedded lesson therefore sends its results from inside the iframe straight to the backend, and the embedding page receives no events.
- Only a same-origin parent with `window.E18P_SHELL === true` (the `platform/` prototype in this repository) gets the events: the lesson
  hands each batch to the parent with `postMessage({ e18p: 'events', batch }, location.origin)` instead of sending it, unless the lesson
  URL has `&r=1` (then it does both). A parent on another origin can never qualify. The English pages load `en/config.js`, which has no
  such bridge.
- Storage: the topic engine uses `sessionStorage` and `localStorage` inside `try`/`catch`. If the browser blocks storage in the iframe, the
  lesson still runs from memory; what is lost is what storage gives: resuming after a reload ("Verder waar je was", kept 60 minutes), the
  teacher screen state (kept 3 hours) and the queue of unsent results across reloads.
- Printing in the topic engine (lesson plan, answer sheet, paper version) calls `window.print()` in the lesson document.
- In the topic engine, links to sources open in a new tab (`target="_blank" rel="noopener noreferrer"`); the teacher's "Open het leerlingscherm" opens the
  lesson with `?log=0` in a new tab.
- The topic engine rewrites its own address with `history.replaceState` (to add or drop `lang`, and to add `log=0` after a teacher screen
  without Ja); in an iframe that changes only the iframe's address.
- To show the teacher screen in an embed, the iframe URL needs `#docent` (or `#bord`). A pupil embed uses the plain lesson URL, with
  `?klas=` if the code should be filled in.

## 5. What flows to the backend for a Ja class

Backend: one Google Apps Script web app with a Google Sheet (`backend/Code.gs`, v2.7). Nothing flows for a Nee class: pupils send
nothing, the teacher screen sends no start event and no reuse event. The only exception is the teacher's own feedback form, which the
teacher can still send under Nee after ticking a box.

### Sending

- Each event is checked against a whitelist per type on the device before it is queued; an event with an unknown type, an unknown field or
  an invalid value is dropped. The backend checks the same whitelist again and keeps only allowed fields.
- Envelope: `type`, `product` (`escape18-<slug>`, the same for the Dutch and English page of a lesson), `version` (build id), `class`
  (the code, or `GEEN`), `session` (random 10 characters per pair run, or per teacher screen), `eid` (random 8 characters per event, so a
  repeat is dropped), `data`.
- Transport: `fetch` POST of a JSON array as `text/plain`, `mode: cors`, `credentials: omit`, `keepalive` for batches up to about 60 kB;
  an event leaves the queue only when the reply is JSON with `ok: true`. Flush every 15 seconds, after a room, at the end, when the page
  is hidden, when the device comes back online and on page load; after a failed send it waits 15, 30, then 60 seconds. On `pagehide` the
  queue goes once more with `sendBeacon`. The queue is mirrored in `localStorage['e18q']` (at most 500 events).

### Event types sent by the topic engine

| Type | From | Fields in `data` |
|---|---|---|
| `teacher_start` | teacher screen, at start (Ja only) | `variant`, `rooms` (number), `lang` |
| `reuse` | teacher screen, when the same device starts the lesson again on another day (Ja only) | `product`, `times` (2 to 5), `since` (`week`, `maand`, `langer`) |
| `feedback` | teacher form | `again` (`ja`, `twijfel`, `nee`) and `used` (`heel`, `kort`, `deels`), the only required fields; optional `pupils`, `minutes`, `worked` and `notworked` (teacher free text, at most 500 characters), `second` (what the teacher needs for a second lesson: `niets`, `tijd`, `ict`, `aanpassing`, `akkoord`, `anders`), `colleague` (a role, never a name: `mentoren`, `vak`, `lob`, `sectie`, `niemand`, `weetniet`), `quote` |
| `start` | pupil, at start | `variant`, `lang` |
| `check` | pupil, start and end check | `phase` (`start`, `end`), `form` (`A`, `B`), `score`, `max`, `items` (per question: id, right or not, `choice` (the chosen option id), optional confidence 1 to 3, `ctl: true` for the control question), `ceil` (start check only). A check question with `control: true` in the lesson data (id XA or XB, always last) is a rule from outside the lesson: it is logged as an item, but `score`, `max` and `ceil` count only the lesson questions |
| `answer` | pupil, per question | `room`, `q` (ids), `choice` (first answer: an option id, ids, or a typed number; a number above 10,000,000 is never sent), `first` (right the first time), `tries`, `hint`, `sec`, `right` (final verdict: false when the answer was shown) |
| `room` | pupil, room done | `room`, `sec`, `clue` (tries at the room's digit: 1 or 2, 0 when it was not found) |
| `lock` | pupil, final lock (or stopped early) | `opened`, `sec` |
| `end` | pupil, end | `sec` |
| `pupil_feedback` | pupil, optional taps | `fun` (1 to 5), `learned` (1 to 5), `wish` (optional topic id from a fixed list), `hard` (optional: `uitleg`, `regels`, `rekenen`, `samen`, `techniek`, `niets`) |

`plan` is in both whitelists; the topic engine does not send it.

Never sent: names, e-mail addresses, anything a pupil types (the if-then plan and the plan slip stay in the page's memory), and no
device id. The stored row has the columns `received`, `type`, `product`, `version`, `class`, `session`, `data`, `eid`: no IP address and
no user agent. Teacher free text is cleaned of e-mail addresses and phone numbers before it is stored.

### Reading

- The teacher screen asks for the class summary (`GET <endpoint>?action=class&code=<code>&product=escape18-<slug>`) only after the
  teacher stops the class, only for a Ja code, for up to 15 minutes and when the teacher presses refresh.
- `docenten/klasrapport.html` asks the same summary for a typed or linked code (`?action=class&code=<code>`), then reads the lesson page
  from this site for the room and question texts. No other request.
- The summary holds class totals only: pairs, pairs that ended, final lock reached and opened, start and end check averages and the
  average gain for pairs that did both, per room and per question the share right the first time and the most chosen wrong answer,
  median times, pupil feedback averages. Nothing per pair, no session ids. No summary below 3 pairs, and any number over fewer than 3
  pairs is left out. A summary is cached 60 seconds and can be read up to 30 days after the last row of that class.

### Keeping

- Teacher free text is wiped 90 days after receipt (nightly job).
- `privacy.html` promises that all data is deleted by 31 August 2027; the backend reminds the owner in the weekly digest from two weeks
  before that date. The deletion itself is not automatic in the code.
