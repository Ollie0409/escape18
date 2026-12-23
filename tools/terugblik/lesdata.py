#!/usr/bin/env python3
"""lesdata.py: leest van elke les de checkvragen, regels, vragen en bronnen, ook van de twee lessen op de oude motor.

Alleen lezen. De 19 lessen met een lesdata-bestand komen uit tools/lesfabriek/src/lesdata/. eerste-maand en je-eerste-maand-vmbo staan alleen
in hun eigen pagina; oude_motor.mjs haalt daar de gegevens uit (node, geen browser)."""
import json, os, subprocess

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HIER))
OUD = ('eerste-maand', 'je-eerste-maand-vmbo')
_cache = {}


def slugs():
    return [l['slug'] for l in json.load(open(os.path.join(ROOT, 'lessons.json'), encoding='utf-8'))['lessons']]


def meta(slug):
    return next(l for l in json.load(open(os.path.join(ROOT, 'lessons.json'), encoding='utf-8'))['lessons'] if l['slug'] == slug)


def _opties(q):
    return [[str(o[0]), str(o[1])] for o in q.get('options') or [] if isinstance(o, (list, tuple))]


def les(slug):
    """{titel, checks:[{id, prompt, opties, goed}], regels:[(id, tekst, bronnen)], uitleg:[(id, vraag, tekst, bronnen)], bronnen:{sleutel:{naam,url,gecontroleerd}}, ruw}"""
    if slug in _cache:
        return _cache[slug]
    uit = {'slug': slug, 'titel': meta(slug)['title'], 'checks': [], 'regels': [], 'uitleg': [], 'bronnen': {}}
    if slug in OUD:
        d = json.loads(subprocess.run(['node', os.path.join(HIER, 'oude_motor.mjs'), os.path.join(ROOT, slug, 'index.html')],
                                      capture_output=True, text=True, check=True).stdout)
        for q in d['HCHECKS'] + [x for x in d['QS'] if x['id'] in d['CHECKIDS']]:
            uit['checks'].append({'id': q['id'], 'prompt': q.get('prompt') or q.get('q') or '', 'opties': _opties(q), 'goed': q.get('correct')})
        uit['regels'] = [(r['id'], r['text'], r['sources']) for r in d['RULES'] + d['HRULES'] + d['NEWS']]
        uit['uitleg'] = [(q['id'], q.get('prompt') or q.get('q') or '', q.get('explain') or q.get('why') or '', q.get('sources') or []) for q in d['QS'] + d['HERHAAL']]
        for groep in ('SRC', 'HSRC', 'NSRC'):
            for k, s in (d.get(groep) or {}).items():
                uit['bronnen'][k] = {'naam': s.get('title') or s.get('name'), 'url': s['url'], 'gecontroleerd': s.get('checked')}
        uit['ruw'] = json.dumps(d, ensure_ascii=False)
    else:
        d = json.load(open(os.path.join(ROOT, 'tools/lesfabriek/src/lesdata', slug + '.json'), encoding='utf-8'))
        for vorm in ('A', 'B'):
            for q in d['check'][vorm]:
                uit['checks'].append({'id': q['id'], 'prompt': q['prompt'], 'opties': _opties(q), 'goed': q['correct'], 'controle': bool(q.get('control'))})
        for r in d['rooms']:
            for l in (r.get('rules') or {}).get('lines', []):
                uit['regels'].append((r['id'] + '/' + l[0], l[1], []))
            if r.get('remember'):
                uit['regels'].append((r['id'] + '/onthoud', r['remember'], []))
            for q in r.get('questions', []):
                uit['uitleg'].append((q['id'], q.get('prompt') or '', q.get('explain') or '', q.get('sources') or []))
        for k, s in d['sources'].items():
            uit['bronnen'][k] = {'naam': s['name'], 'url': s['url'], 'gecontroleerd': s.get('checked')}
        d.pop('changes', None)
        uit['ruw'] = json.dumps(d, ensure_ascii=False)
    _cache[slug] = uit
    return uit
