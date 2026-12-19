/* Escape 18 live mode: update the board in place (race to the exit, decision Olivier 19 December 2026).
   The board is drawn as an html string (live/docent/bord.js), in the teacher tab and in the board window (bord.html). Writing
   that string with innerHTML rebuilds every element, so a runner would jump instead of move and every lane animation would
   start again at each redraw. apply(el, html) changes only what differs: elements with the same tag (and the same data-key,
   one per lane) are kept and get the new attributes and text; anything else is replaced. A lane whose class gets fx-goed or
   fx-fout starts its animation once; a lane whose style --p changes moves with a CSS transition. No timers, no network. */
(function (root) {
  'use strict';
  function key(n) { return n && n.nodeType === 1 ? (n.getAttribute('data-key') || '') : ''; }
  function same(a, b) { return !!a && a.nodeType === b.nodeType && a.nodeName === b.nodeName && key(a) === key(b); }
  function attrs(a, b) {
    var i, n;
    for (i = a.attributes.length - 1; i >= 0; i--) { n = a.attributes[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    for (i = 0; i < b.attributes.length; i++) { n = b.attributes[i]; if (a.getAttribute(n.name) !== n.value) a.setAttribute(n.name, n.value); }
  }
  function patch(a, b) {
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    attrs(a, b);
    children(a, b);
  }
  function children(a, b) {
    var old = Array.prototype.slice.call(a.childNodes), want = Array.prototype.slice.call(b.childNodes), byKey = {};
    old.forEach(function (n) { var k = key(n); if (k) byKey[k] = n; });
    for (var i = 0; i < want.length; i++) {
      var nb = want[i], cur = a.childNodes[i] || null, k = key(nb), m = null;
      if (k && byKey[k] && byKey[k].nodeName === nb.nodeName) { m = byKey[k]; delete byKey[k]; }
      else if (!k && cur && same(cur, nb)) m = cur;
      if (m) {
        if (m !== cur) a.insertBefore(m, cur);
        patch(m, nb);
      } else {
        a.insertBefore(nb, cur); // nb leaves the template here; the snapshot in want keeps the loop right
      }
    }
    while (a.childNodes.length > want.length) a.removeChild(a.lastChild);
  }
  // el: the board element; html: the new board html (already cleaned where needed).
  function apply(el, html) {
    if (!el) return;
    var t = el.ownerDocument.createElement('template');
    t.innerHTML = html;
    children(el, t.content);
  }
  root.E18P_BoardMorph = { apply: apply };
})(window);
