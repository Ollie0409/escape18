#!/usr/bin/env python3
"""Escape 18 lesson factory, one command (audit blok 4 item 1, 5 Dec 2026). Run from anywhere; paths are relative to this repository.

  python3 tools/lesfabriek/make.py check              all checks, writes nothing:
                                                      1. every topic-engine page rebuilt from tools/lesfabriek/src in a temporary
                                                         folder is byte-identical to the page in the repository;
                                                      2. the lesson data of the new-format lessons passes validate.py (STRICT below;
                                                         the older lessons predate those rules and are listed, not failed);
                                                      3. every page with a CSP meta tag passes tools/csp.py, and every les/ page has one;
                                                      4. every relative href and src in the site resolves (linkcheck.py);
                                                      5. Route 18 and Verzekerd: no room text takes over 5 or more words of a
                                                         check question (checkoverlap.py, pilotafwijking 4 and concept-afwijking 8).
  python3 tools/lesfabriek/make.py build [page ...]   build topic-engine pages from src into the repository (all pages if none
                                                      given), then run the CSP check on them.
  python3 tools/lesfabriek/gemeente.py <id>           build the gemeente-editie of src/gemeenten/<id>.json (g/<id>/...); check
                                                      (step 1b) fails when an edition no longer matches its national lessons.
  python3 tools/lesfabriek/make.py pdf <slug> ...     rebuild docent.pdf, and for a listed lesson also the checklist dag 1 and the
                                                      pilot pack, then stamp them (stamp.py) and compress the pack with qpdf
                                                      (squeeze below). Needs Python Playwright with Chromium, pypdf, reportlab and qpdf. Older-engine lessons (eerste-maand, je-eerste-maand-vmbo,
                                                      je-eerste-maand-a2) have their own scripts here: make_vmbo_eerste_maand.py,
                                                      make_a2_eerste_maand.py, vmbo_docentpdf.py, vmbo_pack_2026_12_05.py.

After any change to lesson data or an engine template: build, pdf for every lesson that changed, check, then the e2e tests
(tests/e2e, `npx playwright test --project=chromium`). dates.spec.mjs fails when a PDF stamp no longer matches its lesson."""
import sys, os, json, glob, subprocess

F = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(F))
PY = sys.executable
# lessons whose data meet validate.py today; a regression here fails the check (the others are older and only listed)
STRICT = {'bankzaken', 'en__studentstart', 'g__rotterdam__rekening-blijft-liggen', 'g__voorne-aan-zee__rekening-blijft-liggen',
          'huurder-rechten', 'je-eerste-papieren', 'je-eerste-stem', 'kopen-onder-druk', 'lenen-en-rood-staan', 'maandbudget',
          'mag-ik-werken', 'niet-te-koop', 'nu-kopen-later-betalen', 'rekening-blijft-liggen', 'samenwonen', 'studentstart',
          'studieschuld', 'toeslag-terugbetalen', 'veilig-op-stage', 'verzekerd-a2', 'zorgpremie-achterstand'}


def run(cmd, env=None, quiet=False):
    r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, env={**os.environ, **(env or {})})
    if not quiet or r.returncode:
        out = (r.stdout + r.stderr).strip().splitlines()
        print('\n'.join(out[-8:]))
    return r.returncode


def html_files():
    for d, dirs, files in os.walk(REPO):
        dirs[:] = [x for x in dirs if x not in {'.git', 'node_modules', 'tools', 'tests', 'test-results', 'playwright-report'}]
        for f in files:
            if f.endswith('.html'):
                yield os.path.join(d, f)


def check():
    bad = 0
    print('1. rebuild from src (temporary folder) equals the repository')
    bad += run([PY, f'{F}/build_all.py', '--verify'], quiet=True) != 0
    for g in sorted(glob.glob(f'{F}/src/gemeenten/*.json')):  # werkorder deel 2 item 3: editions follow their national lessons
        print(f'1b. gemeente-editie {os.path.basename(g)[:-5]}: lesson data equal national lesson + local texts')
        bad += run([PY, f'{F}/gemeente.py', os.path.basename(g)[:-5], '--check'], quiet=True) != 0
    print('2. validate.py on the new-format lessons')
    older = []
    for f in sorted(glob.glob(f'{F}/src/lesdata/*.json')):
        k = os.path.basename(f)[:-5]
        r = subprocess.run([PY, f'{F}/validate.py', f], capture_output=True, text=True)
        n = (r.stdout + r.stderr).count('\nERROR') + (r.stdout + r.stderr).startswith('ERROR')
        if k in STRICT and n:
            print(f'   {k}: {n} errors'); bad += 1
        elif n:
            older.append(k)
    print(f'   {len(STRICT)} strict lessons checked; older format, not checked: {", ".join(older)}')
    print('3. CSP of every page with a CSP meta tag; every les/ page has one')
    pages = [p for p in html_files() if 'http-equiv="Content-Security-Policy"' in open(p, encoding='utf-8', errors='replace').read()]
    les = [p for p in glob.glob(f'{REPO}/les/*.html')]
    missing = [os.path.relpath(p, REPO) for p in les if p not in pages]
    if missing:
        print('   les/ pages without CSP:', missing); bad += 1
    bad += run([PY, f'{REPO}/tools/csp.py'] + pages, quiet=True) != 0
    print(f'   {len(pages)} pages')
    print('4. relative links')
    bad += run([PY, f'{F}/linkcheck.py', REPO]) != 0
    print('5. no lesson on the test (Route 18 and Verzekerd, pilotafwijking 4 and 8): no room text takes over 5 or more words of a check question')
    for k in ('route-18', 'verzekerd'):
        bad += run([PY, f'{F}/checkoverlap.py', f'{F}/src/lesdata/{k}.json', '--quiet']) != 0
    print('check: ' + ('OK' if not bad else f'{bad} problem(s)'))
    return 1 if bad else 0


def build(pages):
    rc = run([PY, f'{F}/build_all.py', '--out', REPO] + pages)
    man = json.load(open(f'{F}/src/pages.json', encoding='utf-8'))
    built = [f'{REPO}/{p}/index.html' for p in (pages or [k for k in man if not k.startswith('_')])]
    return rc or run([PY, f'{REPO}/tools/csp.py'] + built, quiet=True)


def pdf(slugs):
    listed = {l['slug'] for l in json.load(open(f'{REPO}/lessons.json', encoding='utf-8'))['lessons']}
    rc = 0
    for s in slugs:
        data = f'{F}/src/lesdata/{s}.json'
        if not os.path.exists(data):
            print(f'{s}: no lesson data in src (older engine? see the scripts named in the help)'); rc = 1; continue
        rc |= run([PY, f'{F}/docentpdf.py', s, data, f'{REPO}/{s}/docent.pdf'])
        if s in listed:
            rc |= run([PY, f'{F}/checklist.py', s], env={'CL_REPO': REPO, 'CL_OUT': f'{REPO}/docenten'})
            rc |= run([PY, f'{F}/pilotpack.py', s, '--out', f'{REPO}/pilotpakket/{s}.pdf'], env={'PP_REPO': REPO})
        rc |= run([PY, f'{F}/stamp.py', REPO, s])
        if s in listed: rc |= squeeze(f'{REPO}/pilotpakket/{s}.pdf')
    return rc


def squeeze(pack):
    """PR #100 (8 Dec 2026): a pilot pack rewritten by qpdf (object streams, flate level 9) is less than half the size, with the same text and
    look. Runs after stamp.py, so the stamp is inside; the new file replaces the pack only if the page count and the stamp
    (/Keywords e18stamp=...) are unchanged, else the pack stays as it was and the run fails."""
    import shutil
    from pypdf import PdfReader
    name = os.path.relpath(pack, REPO)
    if not os.path.exists(pack): return 0
    if not shutil.which('qpdf'):
        print(f'{name}: qpdf not found (apt install qpdf or brew install qpdf); the pack is not compressed'); return 1
    tmp = pack + '.qpdf.tmp'
    r = subprocess.run(['qpdf', '--object-streams=generate', '--compression-level=9', '--recompress-flate', pack, tmp], capture_output=True, text=True)
    if r.returncode not in (0, 3) or not os.path.exists(tmp):  # 3: qpdf wrote the file, with warnings
        print(f'{name}: qpdf failed: {(r.stdout + r.stderr).strip()[-300:]}')
        if os.path.exists(tmp): os.remove(tmp)
        return 1
    def info(f):
        R = PdfReader(f)
        return len(R.pages), str((R.metadata or {}).get('/Keywords', ''))
    before, after = info(pack), info(tmp)
    if not before[1].startswith('e18stamp=') or after != before:
        print(f'{name}: qpdf output differs (pages, stamp) {before} -> {after}; pack left as it was')
        os.remove(tmp); return 1
    a, b = os.path.getsize(pack), os.path.getsize(tmp)
    if b >= a:
        os.remove(tmp); print(f'{name}: qpdf {a // 1024} KB, already compressed'); return 0
    os.replace(tmp, pack)
    print(f'{name}: qpdf {a // 1024} KB -> {b // 1024} KB, {before[0]} pages, stamp kept')
    return 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        sys.exit(__doc__)
    sys.exit({'check': lambda: check(), 'build': lambda: build(a[1:]), 'pdf': lambda: pdf(a[1:])}[a[0]]())
