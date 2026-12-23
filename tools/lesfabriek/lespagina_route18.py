#!/usr/bin/env python3
"""lespagina_route18.py [--check]: de oude naam van lespagina.py voor les/route-18.html (route18-v12.spec.mjs roept hem zo aan).
Zie lespagina.py; dit is hetzelfde als `lespagina.py route-18 [--check]`."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lespagina

if __name__ == '__main__':
    sys.exit(lespagina.main(['route-18'] + sys.argv[1:]))
