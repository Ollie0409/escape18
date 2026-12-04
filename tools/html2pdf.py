#!/usr/bin/env python3
"""Print one HTML template to PDF with headless Chromium, like the other PDFs on the site (Chromium, Skia/PDF).
Usage, from the repo root: python3 tools/html2pdf.py <template.html> <out.pdf>
The repo root is served on 127.0.0.1 for the run, so a template in tools/ can load ../assets/fonts. Page size and margins come from
the template's @page rule. Needs Python Playwright and /usr/bin/google-chrome (or set E18_CHROME). Nothing leaves the machine."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

src, out = sys.argv[1], sys.argv[2]
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/%s' % (srv.server_address[1], os.path.relpath(os.path.abspath(src), root).replace(os.sep, '/'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('E18_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    page = b.new_page()
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
    page.goto(url, wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    page.pdf(path=out, prefer_css_page_size=True, print_background=True)
    b.close()
srv.shutdown()
print('pdf', out)
