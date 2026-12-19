#!/usr/bin/env python3
# Leest per les de slotcode en de controledatum UIT de gedrukte pilotpakket-PDF en schrijft expected.json voor smoke.mjs.
# Gebruik: python3 expected-from-pack.py <repo> > expected.json   (vereist pdftotext)
import json,re,subprocess,sys,os
repo=sys.argv[1]; out={}
MONTHS=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']
for l in json.load(open(repo+'/lessons.json'))['lessons']:
    s=l['slug']; p=f'{repo}/pilotpakket/{s}.pdf'
    if not os.path.exists(p): continue
    t=re.sub(r'\s+',' ',subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout)
    c=re.search(r'Code van (?:het slot|de archiefkast): (\d{4})',t) or re.search(r'\bCode (\d{4})\b',t)
    d=re.search(r'[Gg]econtroleerd op (\d{1,2}) ('+'|'.join(MONTHS)+r') (20\d\d)',t)
    # eerste datum na 'De les is gecontroleerd op' (lesdatum), niet de privacy-datum
    d2=re.search(r'De les is gecontroleerd op (\d{1,2}) ('+'|'.join(MONTHS)+r') (20\d\d)',t)
    d=d2
    b=re.search(r'Les-build (\S+) · slotcode',t)  # bouwstempel (lesfabriek P0c): moet gelijk zijn aan window.E18_BUILD.version van de live les
    out[s]={'build':b.group(1) if b else None,'code':c.group(1) if c else None,'checked':f'{d.group(3)}-{MONTHS.index(d.group(2))+1:02d}-{int(d.group(1)):02d}' if d else None}
print(json.dumps(out,indent=1))
