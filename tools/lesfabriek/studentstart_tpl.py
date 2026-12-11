#!/usr/bin/env python3
"""studentstart_tpl.py: write src/engine/studentstart.html.tpl from src/engine/nu-kopen-later-betalen.html.tpl.

The hidden lessons studentstart and en/studentstart are played by first-year students in teams of 2 to 4 and led by a student mentor,
not by pairs and a teacher. The shared engine has no lesson-level override for its interface text (only teacher.noun, which the lesson
data uses for leerling/pupil), so these two pages get their own template: a copy of nu-kopen-later-betalen.html.tpl in which only
visible interface strings change (review 11 Dec 2026, M2 and S17):
  - pairs (tweetallen, z'n tweeen, je buur, je maatje) -> teams (of 2 to 4); docent/teacher -> mentor;
  - "laptop of Chromebook" -> "telefoon of laptop"; the plan text no longer asks students to tell their plan to someone;
  - the inert meta e18-stop says 29, the stop minute of the lesson plan (the engine itself stops on the mentor's tap).
Only the engine strings of the nl and en tables change (not the site and privacy texts, not the code). The existing templates are
never edited. Run it again after a change to nu-kopen-later-betalen.html.tpl, then make.py build studentstart en/studentstart.
--list prints every string that changed (for the explainer videos)."""
import os, re, sys

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src/engine/nu-kopen-later-betalen.html.tpl'
OUT = f'{F}/src/engine/studentstart.html.tpl'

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
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    print(f'{OUT}: {len(changed)} strings changed, e18-stop 29')
    if '--list' in sys.argv:
        for name, x, y in sorted(changed):
            print(f'[{name}] {x}\n  -> {y}')


if __name__ == '__main__':
    main()
