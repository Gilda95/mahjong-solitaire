#!/usr/bin/env python3
"""Genera le 42 illustrazioni SVG della collezione tradizionale e il relativo
collection.json. Serve solo per modificarne il disegno, non per giocare.

Uso: python3 tools/build_tiles.py <NotoSerifTC-Bold.(woff2|otf|ttf)>
Richiede: pip install fonttools brotli
I caratteri cinesi diventano tracciati: nessun font necessario sul telefono.
"""
import json
import math
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).resolve().parent.parent / "themes/tiles/traditional"
W, H = 80, 100
RED, GREEN, BLUE, INK, GOLD = "#c8433a", "#2f7d4f", "#2563a6", "#22333b", "#c08a2e"

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def char(c, cx, cy, size, color):
    """Carattere centrato in (cx, cy), scalato perché il lato maggiore sia size."""
    g = glyphs[cmap[ord(c)]]
    bp = BoundsPen(glyphs)
    g.draw(bp)
    x0, y0, x1, y1 = bp.bounds
    s = size / max(x1 - x0, y1 - y0, 620)
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
    g.draw(pen)
    tx, ty = cx - s * (x0 + x1) / 2, cy + s * (y0 + y1) / 2
    return (f'<path fill="{color}" transform="translate({n(tx)} {n(ty)}) '
            f'scale({s:.4f} {-s:.4f})" d="{pen.getCommands()}"/>')


def circle(x, y, r, fill, extra=""):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}"{extra}/>'


def dot(x, y, r, color):
    return (circle(x, y, r, color)
            + circle(x, y, r * .66, "none", f' stroke="#fdf6ea" stroke-width="{n(r * .16)}"')
            + circle(x, y, r * .26, "#fdf6ea"))


def dots(k):
    if k == 1:
        petals = "".join(
            f'<ellipse cx="40" cy="31" rx="4.6" ry="8" fill="{GREEN}" '
            f'transform="rotate({a} 40 50)"/>' for a in range(0, 360, 45))
        return (circle(40, 50, 33, RED) + circle(40, 50, 29, "#fdf6ea") + petals
                + circle(40, 50, 10, BLUE) + circle(40, 50, 4, "#fdf6ea"))
    L, C, R = 21, 40, 59
    spots = {
        2: [(C, 27, BLUE), (C, 73, GREEN)],
        3: [(19, 21, BLUE), (C, 50, RED), (61, 79, GREEN)],
        4: [(L, 28, BLUE), (R, 28, GREEN), (L, 72, GREEN), (R, 72, BLUE)],
        5: [(L, 22, BLUE), (R, 22, GREEN), (C, 50, RED), (L, 78, GREEN), (R, 78, BLUE)],
        6: [(L, 20, GREEN), (R, 20, GREEN), (L, 52, RED), (R, 52, RED), (L, 81, RED), (R, 81, RED)],
        7: [(17, 15, GREEN), (C, 25, GREEN), (63, 35, GREEN),
            (L + 3, 60, RED), (R - 3, 60, RED), (L + 3, 84, RED), (R - 3, 84, RED)],
        8: [(x, y, BLUE) for y in (15, 38, 62, 85) for x in (L + 3, R - 3)],
        9: [(x, y, c) for y, c in ((20, BLUE), (50, RED), (80, GREEN)) for x in (16, C, 64)],
    }[k]
    r = {2: 18, 3: 14.5, 4: 16, 5: 13.5, 6: 13, 7: 10.5, 8: 10.8, 9: 11}[k]
    return "".join(dot(x, y, r, c) for x, y, c in spots)


def stick(x, y, h, color, angle=0):
    w = 8.5
    t = f' transform="rotate({angle} {n(x)} {n(y)})"' if angle else ""
    top = y - h / 2
    return (f'<g{t}><rect x="{n(x - w / 2)}" y="{n(top)}" width="{w}" height="{n(h)}" rx="3.6" fill="{color}"/>'
            f'<rect x="{n(x - w / 2 - 1.3)}" y="{n(y - 1.7)}" width="{n(w + 2.6)}" height="3.4" rx="1.7" fill="{color}"/>'
            f'<path d="M{n(x)} {n(top + 4)}V{n(y - 4)}M{n(x)} {n(y + 4)}V{n(top + h - 4)}" '
            f'stroke="#fdf6ea" stroke-width="1.7" stroke-linecap="round"/></g>')


def bamboo(k):
    if k == 1:  # tradizionalmente un uccello
        return (
            f'<path d="M42 58C50 70 58 82 66 92" stroke="{GREEN}" stroke-width="6" stroke-linecap="round" fill="none"/>'
            f'<path d="M38 60C44 74 48 84 52 94" stroke="{BLUE}" stroke-width="6" stroke-linecap="round" fill="none"/>'
            f'<path d="M34 60C35 74 36 84 37 93" stroke="{RED}" stroke-width="6" stroke-linecap="round" fill="none"/>'
            f'<path d="M22 24C10 40 16 66 36 68C58 70 68 50 62 34C56 44 46 44 40 36C38 24 34 16 28 15C24 15 22 18 22 24Z" fill="{GREEN}"/>'
            f'<path d="M34 46C42 54 54 52 62 36C64 52 54 64 42 62C36 60 33 54 34 46Z" fill="{BLUE}"/>'
            + circle(28, 20, 10, RED) + circle(26, 18.5, 2.6, "#fdf6ea") + circle(26, 18.5, 1.3, INK)
            + f'<path d="M19 18L8 23L19 25Z" fill="{GOLD}"/>'
            f'<path d="M30 11C31 6 35 4 39 5M33 13C36 9 40 9 43 11" stroke="{RED}" stroke-width="2.4" stroke-linecap="round" fill="none"/>')
    a, b, c = 18, 40, 62
    G, B, R = GREEN, BLUE, RED
    rows = {
        2: [(b, 27, B), (b, 73, G)],
        3: [(b, 27, B), (24, 73, G), (56, 73, G)],
        4: [(24, 27, B), (56, 27, G), (24, 73, G), (56, 73, B)],
        5: [(a, 27, G), (c, 27, B), (b, 50, R), (a, 73, B), (c, 73, G)],
        6: [(x, 27, G) for x in (a, b, c)] + [(x, 73, B) for x in (a, b, c)],
        7: [(b, 19, R)] + [(x, 51, G) for x in (a, b, c)] + [(x, 82, B) for x in (a, b, c)],
        9: [(x, y, k2) for y, k2 in ((19, R), (50, B), (81, G)) for x in (a, b, c)],
    }
    if k == 8:
        return "".join([
            stick(13, 27, 36, G), stick(67, 27, 36, G), stick(31, 27, 36, G, -28), stick(49, 27, 36, G, 28),
            stick(13, 73, 36, B), stick(67, 73, 36, B), stick(31, 73, 36, B, 28), stick(49, 73, 36, B, -28)])
    h = 27 if k in (7, 9) else 38
    return "".join(stick(x, y, h, col) for x, y, col in rows[k])


def petals(cx, cy, count, rx, ry, dist, fill, start=0):
    return "".join(
        f'<ellipse cx="{n(cx)}" cy="{n(cy - dist)}" rx="{rx}" ry="{ry}" fill="{fill}" '
        f'transform="rotate({n(start + i * 360 / count)} {n(cx)} {n(cy)})"/>' for i in range(count))


def leaf(x, y, length, angle, fill):
    return (f'<path d="M0 0C{n(length * .3)} {n(-length * .24)} {n(length * .75)} {n(-length * .2)} {n(length)} 0'
            f'C{n(length * .75)} {n(length * .2)} {n(length * .3)} {n(length * .24)} 0 0Z" fill="{fill}" '
            f'transform="translate({x} {y}) rotate({angle})"/>')


def framed(color, c, art):
    """Cornice comune al gruppo: segnala che le quattro varianti si abbinano."""
    return (f'<rect x="4" y="4" width="72" height="92" rx="8" fill="{color}" fill-opacity=".13" '
            f'stroke="{color}" stroke-width="3"/>' + art + char(c, 40, 80, 22, color))


FLOWER, SEASON = "#b8447a", "#2563a6"


def flowers(i):
    stem = f'stroke="{GREEN}" stroke-width="3.4" stroke-linecap="round" fill="none"'
    if i == 0:
        art = petals(40, 37, 5, 9, 10.5, 12.5, "#d9577f") + circle(40, 37, 6, "#f3c65a")
    elif i == 1:
        art = (leaf(40, 62, 32, -150, GREEN) + leaf(40, 62, 32, -30, GREEN) + f'<path d="M40 62V34" {stem}/>'
               + petals(40, 32, 3, 6.5, 12, 11, "#8a5bb5") + petals(40, 32, 3, 4.5, 9, 8, "#b48ad6", 60)
               + circle(40, 32, 4, "#f3c65a"))
    elif i == 2:
        art = (petals(40, 37, 14, 4, 11, 15, "#d99a2b") + petals(40, 37, 10, 3.6, 8, 8, "#f0bf55", 18)
               + circle(40, 37, 5, "#b9741a"))
    else:
        art = (f'<path d="M34 65V13M48 65V21" stroke="{GREEN}" stroke-width="5.5" stroke-linecap="round"/>'
               f'<path d="M30 31H38M30 48H38M44 38H52M44 53H52" stroke="#fdf6ea" stroke-width="2"/>'
               + leaf(36, 30, 22, -160, "#4f9d68") + leaf(49, 36, 21, -25, "#4f9d68") + leaf(49, 52, 20, 15, "#4f9d68"))
    return framed(FLOWER, "梅蘭菊竹"[i], art)


def seasons(i):
    if i == 0:
        art = (f'<path d="M40 64V36" stroke="{GREEN}" stroke-width="4" stroke-linecap="round"/>'
               + leaf(40, 40, 27, -145, "#4f9d68") + leaf(40, 40, 27, -35, GREEN) + leaf(40, 56, 18, -20, "#4f9d68"))
    elif i == 1:
        rays = "".join(f'<path d="M40 11V18" stroke="{GOLD}" stroke-width="4.4" stroke-linecap="round" '
                       f'transform="rotate({a} 40 38)"/>' for a in range(0, 360, 45))
        art = rays + circle(40, 38, 14, "#e2a02f")
    elif i == 2:
        art = ('<path d="M40 11L45 23L54 18L52 30L64 31L56 40L62 47L48 50L41 56L32 50L18 47L24 40L16 31L28 30L26 18L35 23Z" '
               'fill="#c9602b"/><path d="M40 24V66M40 44L51 33M40 44L29 33" stroke="#7d3514" stroke-width="2.4" '
               'stroke-linecap="round" fill="none"/>')
    else:
        art = "".join(
            f'<path d="M40 38V13M40 22L33 16M40 22L47 16" stroke="#3f86c9" stroke-width="3.8" '
            f'stroke-linecap="round" fill="none" transform="rotate({a} 40 38)"/>' for a in range(0, 360, 60))
    return framed(SEASON, "春夏秋冬"[i], art)


def main():
    symbols = []

    def add(family, name, *variants):
        out = []
        for file, label, index, body in variants:
            (OUT / f"{file}.svg").write_text(
                f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W * 2}" height="{H * 2}">{body}</svg>\n')
            v = {"image": f"{file}.svg", "label": label}
            if index:
                v["index"] = index
            out.append(v)
        symbols.append({"id": name, "family": family, "variants": out})

    OUT.mkdir(parents=True, exist_ok=True)
    for k in range(1, 10):
        add("dots", f"dots-{k}", (f"dots-{k}", f"{k} di Cerchi", None, dots(k)))
    for k in range(1, 10):
        add("bamboo", f"bamboo-{k}", (f"bamboo-{k}", f"{k} di Bambù", None, bamboo(k)))
    for k, c in enumerate("一二三四五六七八九", 1):
        body = char(c, 42, 28, 36, INK) + char("萬", 40, 72, 40, RED)
        add("characters", f"characters-{k}", (f"characters-{k}", f"{k} di Caratteri", str(k), body))
    for key, c, label, idx in (("east", "東", "Vento dell'Est", "E"), ("south", "南", "Vento del Sud", "S"),
                               ("west", "西", "Vento dell'Ovest", "O"), ("north", "北", "Vento del Nord", "N")):
        add("winds", f"wind-{key}", (f"wind-{key}", label, idx, char(c, 42, 54, 58, INK)))
    white = (f'<rect x="13" y="14" width="54" height="72" rx="5" fill="none" stroke="{BLUE}" stroke-width="5"/>'
             f'<rect x="22" y="23" width="36" height="54" rx="2" fill="none" stroke="{BLUE}" stroke-width="2.4"/>')
    add("dragons", "dragon-red", ("dragon-red", "Drago Rosso", None, char("中", 40, 50, 66, RED)))
    add("dragons", "dragon-green", ("dragon-green", "Drago Verde", None, char("發", 40, 50, 64, GREEN)))
    add("dragons", "dragon-white", ("dragon-white", "Drago Bianco", None, white))
    add("flowers", "flowers", *[(f"flower-{i + 1}", f"Fiore: {x}", None, flowers(i))
                                for i, x in enumerate(("prugno", "orchidea", "crisantemo", "bambù"))])
    add("seasons", "seasons", *[(f"season-{i + 1}", f"Stagione: {x}", None, seasons(i))
                                for i, x in enumerate(("primavera", "estate", "autunno", "inverno"))])
    (OUT / "collection.json").write_text(json.dumps(
        {"id": "traditional", "name": "Mahjong tradizionale", "symbols": symbols}, ensure_ascii=False, indent=1) + "\n")


main()
