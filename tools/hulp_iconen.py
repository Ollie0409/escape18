#!/usr/bin/env python3
"""18 Hulp: app-iconen (PNG en SVG) uit één vaste vorm, zonder lettertype. Alleen de standaardbibliotheek.

Het merk is '18' in donkere inkt op de zonkleur van Escape 18. De cijfers zijn vaste vormen (een balk, een vlag en
twee ringen), zodat elke computer exact dezelfde bestanden maakt. De PNG's staan vast in tools/hulp_iconen/ en de
build kopieert ze naar hulp/. Opnieuw maken (alleen nodig als de vorm verandert):

  python3 tools/hulp_iconen.py            schrijft tools/hulp_iconen/*.png
  python3 tools/hulp_iconen.py --controle geeft fout als de vastgelegde bestanden niet kloppen
"""
import struct
import sys
import zlib
from pathlib import Path

MAP = Path(__file__).resolve().parent / 'hulp_iconen'
ZON = (0xf2, 0xb4, 0x3c)
INKT = (0x2a, 0x1d, 0x00)
DX = 4.75  # alles horizontaal in het midden

# Vormen in een vlak van 100 bij 100. Het hele merk past in een cirkel met straal 40 rond het midden
# (veilige zone voor 'maskable' iconen).
STAM = (28 + DX, 28, 35 + DX, 72)                                   # rechthoek x1, y1, x2, y2
VLAG = [(28 + DX, 28), (35 + DX, 28), (35 + DX, 36), (20 + DX, 41)]  # bolle vierhoek, met de klok mee
RINGEN = [((58 + DX, 39.0), 11.5, 5.5), ((58 + DX, 60.5), 12.5, 6.5)]  # midden, buiten, binnen

GROOTTES = {
    'icoon-192.png': (192, True),        # afgeronde hoeken
    'icoon-512.png': (512, True),
    'icoon-maskable-512.png': (512, False),  # volle vlakken: het toestel maakt zelf de vorm
    'apple-touch-icon.png': (180, False),
}


def in_vlag(x, y):
    n = len(VLAG)
    for i in range(n):
        (x1, y1), (x2, y2) = VLAG[i], VLAG[(i + 1) % n]
        if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) < 0:
            return False
    return True


def inkt(x, y):
    if STAM[0] <= x <= STAM[2] and STAM[1] <= y <= STAM[3]:
        return True
    for (cx, cy), r1, r2 in RINGEN:
        d = (x - cx) ** 2 + (y - cy) ** 2
        if r2 * r2 <= d <= r1 * r1:
            return True
    return in_vlag(x, y)


def in_vlak(x, y, rond):
    if not rond:
        return True
    r = 22.0
    cx = min(max(x, r), 100 - r)
    cy = min(max(y, r), 100 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def png(grootte, rond, ss=3):
    rijen = []
    stap = 100.0 / grootte
    sub = [(i + 0.5) / ss for i in range(ss)]
    n = ss * ss
    for py in range(grootte):
        rij = bytearray([0])
        for px in range(grootte):
            vlak = ink = 0
            for sy in sub:
                y = (py + sy) * stap
                for sx in sub:
                    x = (px + sx) * stap
                    if in_vlak(x, y, rond):
                        vlak += 1
                        if inkt(x, y):
                            ink += 1
            if not vlak:
                rij += b'\0\0\0\0'
                continue
            # kleur: menging van zon en inkt binnen het vlak; dekking: deel van het vlak
            a = ink / vlak
            rij += bytes(round(ZON[k] * (1 - a) + INKT[k] * a) for k in range(3)) + bytes([round(255 * vlak / n)])
        rijen.append(bytes(rij))

    def blok(soort, data):
        return struct.pack('>I', len(data)) + soort + data + struct.pack('>I', zlib.crc32(soort + data) & 0xffffffff)
    return (b'\x89PNG\r\n\x1a\n' + blok(b'IHDR', struct.pack('>IIBBBBB', grootte, grootte, 8, 6, 0, 0, 0))
            + blok(b'IDAT', zlib.compress(b''.join(rijen), 9)) + blok(b'IEND', b''))


def svg():
    """Dezelfde vorm als SVG (geen tekst, dus geen lettertype nodig)."""
    f = lambda v: ('%.2f' % (v * 5.12)).rstrip('0').rstrip('.')
    ringen = ''.join(
        '<path fill-rule="evenodd" d="M%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0 -%s 0ZM%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0 -%s 0Z"/>' % (
            f(cx - r1), f(cy), f(r1), f(r1), f(2 * r1), f(r1), f(r1), f(2 * r1),
            f(cx - r2), f(cy), f(r2), f(r2), f(2 * r2), f(r2), f(r2), f(2 * r2)) for (cx, cy), r1, r2 in RINGEN)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="%s" fill="#f2b43c"/>'
            '<g fill="#2a1d00"><rect x="%s" y="%s" width="%s" height="%s"/><polygon points="%s"/>%s</g></svg>\n') % (
                f(22), f(STAM[0]), f(STAM[1]), f(STAM[2] - STAM[0]), f(STAM[3] - STAM[1]),
                ' '.join('%s,%s' % (f(x), f(y)) for x, y in VLAG), ringen)


def alles():
    return {naam: png(g, rond) for naam, (g, rond) in GROOTTES.items()}


def main(argv):
    nieuw = alles()
    if '--controle' in argv:
        fout = [n for n, data in nieuw.items() if not (MAP / n).is_file() or (MAP / n).read_bytes() != data]
        if fout:
            print('Niet gelijk aan de vorm: %s. Draai python3 tools/hulp_iconen.py' % ', '.join(fout), file=sys.stderr)
            return 1
        return 0
    MAP.mkdir(exist_ok=True)
    for n, data in nieuw.items():
        (MAP / n).write_bytes(data)
    print('Geschreven: %s' % ', '.join(sorted(nieuw)))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
