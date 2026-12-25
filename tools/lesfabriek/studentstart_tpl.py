#!/usr/bin/env python3
"""studentstart_tpl.py: write src/engine/studentstart.html.tpl from src/engine/nu-kopen-later-betalen.html.tpl.

The hidden lessons studentstart and en/studentstart are played by first-year students in teams of 2 to 4 and led by a student mentor,
not by pairs and a teacher. The shared engine has no lesson-level override for its interface text (only teacher.noun, which the lesson
data uses for leerling/pupil), so these two pages get their own template: a copy of nu-kopen-later-betalen.html.tpl in which only
visible interface strings change (review 11 Dec 2026, M2 and S17):
  - pairs (tweetallen, z'n tweeen, je buur, je maatje) -> teams (of 2 to 4); docent/teacher -> mentor;
  - "laptop of Chromebook" -> "telefoon of laptop"; the plan text no longer asks students to tell their plan to someone;
  - the inert meta e18-stop says 29, the stop minute of the lesson plan (the engine itself stops on the mentor's tap).
Polish 11 Dec 2026: the mentor screen gets a block "Materiaal voor de mentor" with links to the kit PDFs (including the paper backup kamers-op-papier.pdf) and the three explainer videos. The links
sit in a static <template id="e18-mat"> in the page body (so linkcheck.py checks them); matBlock() copies it into the mentor screen.
Only the engine strings of the nl and en tables change (not the site and privacy texts, not the code). The existing templates are
never edited. Run it again after a change to nu-kopen-later-betalen.html.tpl, then make.py build studentstart en/studentstart.
--list prints every string that changed (for the explainer videos)."""
import os, re, sys, base64, hashlib

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src/engine/nu-kopen-later-betalen.html.tpl'
OUT = f'{F}/src/engine/studentstart.html.tpl'
OUT_EN = f'{F}/src/engine/en__studentstart.html.tpl'

# (old, new) in order; plain substrings inside the engine part of each language table
NL = [
    ("Speel met z\\'n tweeën op één scherm en tik op Start.", 'Speel met je team van 2 tot 4 op één scherm en tik op Start.'),
    ("Speel met z\\'n tweeën op één scherm.", 'Speel met je team op één scherm.'),
    ("Werk met z\\'n tweeën.", 'Werk met je team.'),
    ("Werkt de link op één laptop niet? Laat dat tweetal meedoen met een ander tweetal: met z\\'n vieren op één scherm.",
     'Werkt de link op één telefoon of laptop niet? Laat dat team meedoen met een ander team op één scherm.'),
    ('laptop of Chromebook', 'telefoon of laptop'),
    (' · tweetallen · ', ' · teams van 2 tot 4 · '),
    ('Zeg je plan tegen je buur.', 'Je hoeft je plan aan niemand te laten zien.'),
    ('met je buur', 'met je team'),
    ('je maatje', 'je team'),
    ('Tweetallen', 'Teams'), ('tweetallen', 'teams'), ('tweetal', 'team'),
    ('docentlink uit het docentblad of de pilotmail', 'mentorlink uit het mentorblad'),
    ('docentenscherm', 'mentorscherm'), ('Docent?', 'Mentor?'), ('(docent)', '(mentor)'),
    ('de docent', 'de mentor'), ('je docent', 'je mentor'), ('Je docent', 'Je mentor'),
]
EN = [
    ('Play in pairs on one screen and tap Start.', 'Play with your team of 2 to 4 on one screen and tap Start.'),
    ('Play in pairs on one screen.', 'Play with your team on one screen.'),
    ('Work in pairs.', 'Work with your team.'),
    ('Link not working on one laptop? Let that pair join another pair: four on one screen.',
     'Link not working on one phone or laptop? Let that team join another team on one screen.'),
    ('laptop or Chromebook', 'phone or laptop'),
    (' · pairs · ', ' · teams of 2 to 4 · '),
    ('Tell your partner your plan.', 'You do not have to show your plan to anyone.'),
    ('your partner', 'your team'), ('your neighbour', 'your team'),
    ('Pairs', 'Teams'), ('pairs', 'teams'), ('A pair', 'A team'), ('The pair', 'The team'), ('the pair', 'the team'), ('per pair', 'per team'), ('(1 pair)', '(1 team)'),
    ('Teacher? Open the teacher link from the teacher sheet.', 'Mentor? Open the mentor link from the mentor sheet.'),
    ('teacher screen', 'mentor screen'), ('(teacher)', '(mentor)'), ('I am the teacher', 'I am the mentor'),
    ('the teacher', 'the mentor'), ('your teacher', 'your mentor'), ('Your teacher', 'Your mentor'),
]
LEFT = {'nl': re.compile(r"tweeën|tweetal|[Dd]ocent|buur|maatje|Chromebook"), 'en': re.compile(r"\b[Pp]airs?\b|[Tt]eacher|partner|neighbour|Chromebook")}

# Mentor materials: plain links (the CSP has no media-src, so a video link opens in the browser's own player). Paths are relative to the page
# (studentstart/ and en/studentstart/), which resolves the same on GitHub Pages and on a local server.
MAT = {
    'nl': dict(up='../', vid='assets/video/lessen/studentstart/', h='Materiaal voor de mentor',
               lead="Print de bladen vooraf. De video's openen in de videospeler van je browser, in een nieuw tabblad.",
               docs=[('mentor.pdf', 'Mentorblad'), ('mentorkaart.pdf', 'Mentorkaart'), ('scorebord.pdf', 'Scorebord'), ('turflijst.pdf', 'Turflijst'),
                     ('kamers-op-papier.pdf', 'Kamers op papier (reserve, pagina 6 alleen voor de mentor)'), ('organisatoren.pdf', 'Blad voor organisatoren')],
               vids=[('mentorvideo.mp4', 'Mentorvideo'), ('opbouwvideo.mp4', 'Opbouwvideo'), ('groepsvideo.mp4', 'Groepsvideo')], hd='Bladen (pdf)', hv="Video's (mp4)"),
    'en': dict(up='../../', vid='assets/video/lessen/studentstart/en/', h='Mentor materials',
               lead="Print the sheets beforehand. The videos open in your browser's own video player, in a new tab.",
               docs=[('mentor.pdf', 'Mentor sheet'), ('mentorkaart.pdf', 'Mentor card'), ('scorebord.pdf', 'Scoreboard'), ('turflijst.pdf', 'Tally sheet'),
                     ('rooms-on-paper.pdf', 'Rooms on paper (backup, page 6 for the mentor only)'), ('organisers.pdf', 'Sheet for organisers')],
               vids=[('mentorvideo.mp4', 'Mentor video'), ('opbouwvideo.mp4', 'Setup video'), ('groepsvideo.mp4', 'Group video')], hd='Sheets (pdf)', hv='Videos (mp4)'),
}


def mat_html(lang):
    m = MAT[lang]
    a = lambda href, name: f'<li><a href="{href}" target="_blank" rel="noopener">{name} ({href.rsplit("/", 1)[-1]})</a></li>'
    docs = ''.join(a(f, n) for f, n in m['docs'])
    vids = ''.join(a(m['up'] + m['vid'] + f, n) for f, n in m['vids'])
    return (f'<template id="e18-mat"><section class="t-card" id="tmat" aria-labelledby="tmat-h"><h2 id="tmat-h">{m["h"]}</h2><p>{m["lead"]}</p>'
            f'<h3 class="h3">{m["hd"]}</h3><ul class="esc-talk">{docs}</ul><h3 class="h3">{m["hv"]}</h3><ul class="esc-talk">{vids}</ul></section></template>\n')


def add_materials(s, lang):
    i = s.index('</noscript>\n') + len('</noscript>\n')
    s = s[:i] + mat_html(lang) + s[i:]
    old = '  function qsBlock() {'
    assert s.count(old) == 1
    s = s.replace(old, '  // Mentor materials: the links live in the static <template id="e18-mat"> of the page (linkcheck.py reads them there); mentor screen only.\n'
                       "  const matBlock = () => { const m = document.getElementById('e18-mat'); return m ? m.innerHTML : ''; };\n" + old, 1)
    assert s.count('${qsBlock()}') == 1
    return s.replace('${qsBlock()}', '${qsBlock()}${matBlock()}', 1)


def style_hashes(s):
    return ["'sha256-" + base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() + "'" for b in re.findall(r'<style>(.*?)</style>', s, re.S)]


def english(nl):
    """en__studentstart.html.tpl: the studentstart template for the English page. Differences: <html lang="en">, the highlight label "Look here"
    (a CSS ::before in the first <style> block, so its CSP hash is recomputed), the English loading and noscript text, and the English mentor materials."""
    s = nl.replace('<html lang="nl">', '<html lang="en">', 1)
    assert s.count('content:"Kijk hier"') == 3
    s = s.replace('content:"Kijk hier"', 'content:"Look here"')
    old_h, new_h = style_hashes(nl), style_hashes(s)
    for o, n in zip(old_h, new_h):
        if o != n:
            assert s.count(o) == 1, o
            s = s.replace(o, n)
    i = s.index('<main id="app"'); j = s.index('<template id="e18-mat">')
    s = s[:i] + ('<main id="app" class="wrap"><p class="e18-loading" role="status">Loading…</p><p class="e18-slow">Not working? Use Chrome or Edge. Still not working? '
                 '<a href="https://ollie0409.github.io/escape18/docenten/">The teacher page</a> has a paper version of each lesson (in Dutch).</p></main>\n'
                 '<noscript><p class="wrap">This lesson only works with JavaScript on. Not working? <a href="https://ollie0409.github.io/escape18/docenten/">The teacher page</a> '
                 'has a paper version of each lesson (in Dutch).</p></noscript>\n') + s[j:]
    a, b = s.index('<template id="e18-mat">'), s.index('</template>\n') + len('</template>\n')
    return s[:a] + mat_html('en') + s[b:]


def region(s, name):
    a = s.index(f'  const {name} = {{')
    return a, s.index('    site: {', a)


def lits(t):
    return re.findall(r"'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`", t)


def main():
    s = open(SRC, encoding='utf-8', newline='').read()
    changed = []
    for name, rules in (('en', EN), ('nl', NL)):  # en first: it comes after nl in the file, so the nl offsets stay valid
        a, b = region(s, name)
        part = s[a:b]
        before = lits(part)
        for old, new in rules:
            n = part.count(old)
            assert n, f'{name}: not found: {old!r}'
            part = part.replace(old, new)
        after = lits(part)
        assert len(before) == len(after), name
        changed += [(name, x, y) for x, y in zip(before, after) if x != y]
        left = sorted({m for x in after for m in LEFT[name].findall(x)})
        assert not left, f'{name}: left over: {left}'
        s = s[:a] + part + s[b:]
    old_meta = '<meta name="e18-stop" content="32">'
    assert s.count(old_meta) == 1
    s = s.replace(old_meta, '<meta name="e18-stop" content="29">')
    s = add_materials(s, 'nl')
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    open(OUT_EN, 'w', encoding='utf-8', newline='').write(english(s))
    print(f'{OUT_EN}: lang en, Look here, English mentor materials')
    print(f'{OUT}: {len(changed)} strings changed, e18-stop 29')
    if '--list' in sys.argv:
        for name, x, y in sorted(changed):
            print(f'[{name}] {x}\n  -> {y}')


if __name__ == '__main__':
    main()
