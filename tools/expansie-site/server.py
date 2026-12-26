"""server.py: zet een pakket op http://127.0.0.1:POORT/ in de hoofdmap, met Apache als die er is (dan telt .htaccess mee), anders met Python."""
import contextlib, functools, http.server, os, shutil, subprocess, tempfile, threading, time, urllib.request
from pathlib import Path

CONF = """ServerRoot {t}
PidFile {t}/pid
Listen 127.0.0.1:{p}
ServerName 127.0.0.1
User nobody
Group nogroup
ErrorLog {t}/error.log
{mods}
TypesConfig /etc/mime.types
DocumentRoot {d}
<Directory {d}>
  AllowOverride All
  Require all granted
</Directory>
"""


class Stil(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_error(self, code, *a, **k):
        if code != 404: return super().send_error(code, *a, **k)
        b = (Path(self.directory) / '404.html').read_bytes(); self.send_response(404); self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)


@contextlib.contextmanager
def start(map_, poort):
    """Geeft (basis, apache: bool)."""
    mod = next((d for d in ('/usr/lib/apache2/modules', '/usr/lib64/httpd/modules') if os.path.isdir(d)), None)
    ap = shutil.which('apache2') or shutil.which('httpd')
    t = Path(tempfile.mkdtemp(prefix='e18-apache-')); basis = f'http://127.0.0.1:{poort}/'
    if ap and mod:
        d = t / 'www'; shutil.copytree(map_, d); subprocess.run(['chmod', '-R', 'a+rX', str(t)])
        namen = ['mpm_event', 'authz_core', 'dir', 'mime', 'rewrite', 'headers', 'deflate', 'filter', 'env', 'setenvif']
        mods = '\n'.join(f'LoadModule {n}_module {mod}/mod_{n}.so' for n in namen if os.path.exists(f'{mod}/mod_{n}.so'))
        (t / 'c.conf').write_text(CONF.format(t=t, p=poort, d=d, mods=mods))
        pr = subprocess.Popen([ap, '-f', str(t / 'c.conf'), '-DFOREGROUND'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        stop = lambda: (pr.terminate(), pr.wait())
    else:
        s = http.server.ThreadingHTTPServer(('127.0.0.1', poort), functools.partial(Stil, directory=str(map_)))
        threading.Thread(target=s.serve_forever, daemon=True).start(); stop = s.shutdown
    for _ in range(50):
        try: urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request(basis, headers={'X-Forwarded-Proto': 'https'}), timeout=2); break
        except OSError as e:
            if getattr(e, 'code', 0) == 500: raise SystemExit('Apache geeft 500: ' + (t / 'error.log').read_text()[-600:])
            time.sleep(.1)
    else: raise SystemExit('server start niet: ' + ((t / 'error.log').read_text()[-600:] if (t / 'error.log').exists() else ''))
    try: yield basis, bool(ap and mod)
    finally: stop(); shutil.rmtree(t, ignore_errors=True)
