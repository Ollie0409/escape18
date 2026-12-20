# src/vormen: interactive forms for the eindbaas and for lesson puzzles

Concept-afwijking 11 (20 December 2026). Three views, one source, copied into every engine template that uses them:

| View | What the pupil does | Data shape (an existing puzzle type) | Touch | Mouse | Keyboard and screen reader |
|---|---|---|---|---|---|
| **Veeg** (`swipeHtml`, `swipeInit`, `swipeFly`) | Swipes a card right or left, or taps one of two buttons | true or false, or a sort with two buckets | sideways swipe (up and down still scroll) | drag | the two buttons (Tab, Enter or Space) and the arrow keys; the card text is the heading |
| **Tijdlijn** (`lineState`, `lineHtml`, `lineAct`, `lineCheck`, `lineUpdate`, `lineInit`) | Puts cards on dated pins along a line | sort: `rows`, `buckets` (in time order), `correct`; plus `end` (a label after the last pin) | tap a pin for the card that is up, tap a card to move it | the same, or drag a card onto a pin | cards and pins are buttons; the card that is up has `aria-pressed="true"`; the caller says each move in its live region |
| **Schuif** (`sliderHtml`, `sliderShow`, `sliderStep`, `sliderGrade`, `sliderReveal`, `sliderPlace`) | Sets a number on a slider | number: `min`, `max`, `step`, `answer`, plus `tol`, `near`, `unit`, `start` | drag | drag or the - and + buttons | a native range input (arrows, Home, End) named by the question heading, with `aria-valuetext` ("21 jaar") |

A view draws HTML and handles input. It sends nothing, keeps nothing and knows nothing about points, time or events: the caller keeps the
state (plain objects, saved as JSON) and decides what an answer is worth. Because the data shapes are those of existing puzzle types, a lesson
puzzle can use a view and keep its event shape (Veeg and Tijdlijn send what a sort sends: a list of short codes; Schuif sends a number).

## Rules the views keep

- No inline `style` attributes (the pages have a strict CSP): positions are set with the CSSOM after a render (`sliderPlace`, drag ghosts).
- Meaning never rests on colour: tags and badges carry a sign and a word, the card that is up has a pointer sign and `aria-pressed`.
- Motion 150 to 600 ms, never blocks a tap; nothing fades (contrast stays). With `prefers-reduced-motion: reduce` nothing moves: no flying
  card, no drag ghost, no sliding cards, the reveal marker stands at once.
- A finger drags a Tijdlijn card only on a screen of 641 px or more; on a phone a finger taps (the page must scroll).
- No syntax newer than Chrome 90; targets at least 44 px high; no sideways scroll at 360 px or at 200 % zoom.

## Keep the copies equal

```
python3 tools/lesfabriek/vormen.py check             # every template with the markers holds exactly vormen.js and vormen.css; CSP hashes fit
python3 tools/lesfabriek/vormen.py sync zaken.html.tpl   # put the blocks into another template (and set its style-src hashes)
```

Edit only `vormen.js` and `vormen.css`, then `sync` each template that has them and rebuild the pages (`make.py build`). A template change
changes the event version of every lesson on that template (see the factory README).

## Using a view in another engine (for example `zaken.html.tpl`, vmbo and mbo)

The eindbaas glue in `route-18.html.tpl` is the worked example (search for `bossLine`, `bossSlider`, `VORM.swipeHtml`):

1. Run `vormen.py sync <template>`. The JS block goes before the eindbaas section, the CSS block before the first `</style>`.
2. Render: `VORM.swipeHtml({ id, head, act, left, right, hint })`, `VORM.lineHtml(Q, VORM.lineState(Q, st), o)` or
   `VORM.sliderHtml(Q, value, o)` inside your own section, with your own heading (`id="bq"` in the boss) and your own Controleer button.
3. Clicks: your delegated click handler calls `VORM.lineAct(Q, st, 'pick' | 'put', value)` and then `VORM.lineUpdate(Q, st, o, move)`
   (no full render, so the focus can stay where the pupil is); for Schuif `VORM.sliderShow(Q, VORM.sliderStep(Q, v, dir), o)`.
4. Once per page: `VORM.swipeInit(app, pick)`, `VORM.lineInit(app, drop)` and an `input` listener for `[data-vs]` that calls `sliderShow`.
5. Check: `VORM.lineCheck(Q, st)` gives `{ all, ok, wrong }`; `VORM.sliderGrade(Q, v)` gives `exact`, `near` or `off`.
6. For a lesson puzzle (not the boss), send what the puzzle type already sends: the sort codes of `st.put`, or the number.
