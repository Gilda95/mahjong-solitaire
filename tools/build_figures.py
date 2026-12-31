#!/usr/bin/env python3
"""Genera la collezione "Numeri e figure": 27 numeri grandi su tre forme e 15
figure, per chi vuole tessere riconoscibili a colpo d'occhio. Serve solo per
modificarne il disegno, non per giocare.

Uso: python3 tools/build_figures.py <Inter-Bold.(otf|ttf)>
Richiede: pip install fonttools
"""
import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).resolve().parent.parent / "themes/tiles/figures"
RED, GREEN, BLUE, GOLD = "#c8433a", "#2f7d4f", "#2563a6", "#c98a1b"
VIOLET, TEAL, BROWN, PALE = "#7d4fa8", "#1f8a92", "#8a5230", "#fdf6ea"

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()


def digit(k, cx, cy, height):
    g = glyphs[cmap[ord(str(k))]]
    box = BoundsPen(glyphs)
    g.draw(box)
    x0, y0, x1, y1 = box.bounds
    s = height / (y1 - y0)
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
    g.draw(pen)
    return (f'<path fill="{PALE}" transform="translate({cx - s * (x0 + x1) / 2:.2f} {cy + s * (y0 + y1) / 2:.2f}) '
            f'scale({s:.4f} {-s:.4f})" d="{pen.getCommands()}"/>')


def path(d, fill, extra=""):
    return f'<path d="{d}" fill="{fill}"{extra}/>'


def line(d, color, width):
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" '
            'stroke-linecap="round" stroke-linejoin="round"/>')


def circle(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'


def ellipses(count, rx, ry, dist, fill, cx=40, cy=50):
    return "".join(f'<ellipse cx="{cx}" cy="{cy - dist}" rx="{rx}" ry="{ry}" fill="{fill}" '
                   f'transform="rotate({i * 360 / count:g} {cx} {cy})"/>' for i in range(count))


SHAPES = {
    "circle": ("cerchio", BLUE, circle(40, 50, 35, BLUE), 40),
    "square": ("quadrato", GREEN, f'<rect x="8" y="14" width="64" height="72" rx="10" fill="{GREEN}"/>', 46),
    "diamond": ("rombo", RED, path("M40 5L75 50L40 95L5 50Z", RED, f' stroke="{RED}" stroke-width="5" stroke-linejoin="round"'), 36),
}

FIGURES = [
    ("star", "Stella", path("M40 12L51 38L79 40L57 58L64 86L40 71L16 86L23 58L1 40L29 38Z", GOLD)),
    ("heart", "Cuore", path("M40 85C8 60 6 44 8 34C12 16 33 15 40 32C47 15 68 16 72 34C74 44 72 60 40 85Z", RED)),
    ("moon", "Luna", path("M52 13C22 16 10 42 20 63C30 85 58 90 72 73C46 74 33 42 52 13Z", VIOLET)),
    ("sun", "Sole", "".join(f'<path d="M40 11V21" stroke="{GOLD}" stroke-width="7" stroke-linecap="round" '
                            f'transform="rotate({a} 40 50)"/>' for a in range(0, 360, 45)) + circle(40, 50, 20, GOLD)),
    ("drop", "Goccia", path("M40 9C52 32 67 46 67 63C67 79 55 90 40 90C25 90 13 79 13 63C13 46 28 32 40 9Z", BLUE)
     + line("M25 64C26 72 31 77 38 78", PALE, 4.5)),
    ("leaf", "Foglia", path("M69 14C70 58 58 84 26 82C5 62 20 24 69 14Z", GREEN) + line("M12 92C24 68 36 52 55 33", PALE, 4)
     + line("M12 92L25 71", GREEN, 5)),
    ("flower", "Fiore", ellipses(6, 11, 15, 19, "#c94f86") + circle(40, 50, 11, "#f3c65a")),
    ("bell", "Campana", path("M40 14C56 14 62 27 62 42C62 58 65 66 73 72H7C15 66 18 58 18 42C18 27 24 14 40 14Z", GOLD)
     + circle(40, 13, 5.5, GOLD) + path("M30 77H50A10 10 0 0130 77Z", BROWN)),
    ("key", "Chiave", '<circle cx="40" cy="29" r="15" fill="none" stroke="#8a5230" stroke-width="10"/>'
     + line("M40 48V88M42 68H56M42 84H58", BROWN, 9)),
    ("crown", "Corona", path("M8 30L25 48L40 19L55 48L72 30L66 72H14Z", VIOLET, f' stroke="{VIOLET}" stroke-width="4" stroke-linejoin="round"')
     + path("M14 78H66V85H14Z", VIOLET) + circle(40, 60, 6, "#f3c65a")),
    ("umbrella", "Ombrello", path("M6 51A34 34 0 0174 51C66 45 58 45 51 51C44 45 36 45 29 51C22 45 13 45 6 51Z", RED)
     + line("M40 12V16M40 50V78C40 90 56 90 56 79", BROWN, 5.5)),
    ("anchor", "Ancora", '<circle cx="40" cy="20" r="8" fill="none" stroke="#1f8a92" stroke-width="7"/>'
     + line("M40 30V86M24 42H56M10 60C13 78 25 86 40 86C55 86 67 78 70 60", TEAL, 8)),
    ("fish", "Pesce", path("M4 50C16 27 42 27 57 45L75 30V70L57 55C42 73 16 73 4 50Z", TEAL) + circle(20, 46, 4.2, PALE)
     + line("M34 38C40 46 40 54 34 62", PALE, 4)),
    ("house", "Casa", path("M40 15L75 47H66V84H14V47H5Z", BROWN, f' stroke="{BROWN}" stroke-width="3" stroke-linejoin="round"')
     + path("M32 84V60H48V84Z", PALE)),
    ("apple", "Mela", path("M40 35C52 25 72 32 70 54C68 76 53 92 40 85C27 92 12 76 10 54C8 32 28 25 40 35Z", "#5b9a3c")
     + line("M40 34C39 25 41 18 46 13", BROWN, 5)),
]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    symbols = []

    def add(family, name, label, body):
        (OUT / f"{name}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="160" height="200">{body}</svg>\n')
        symbols.append({"id": name, "family": family, "image": f"{name}.svg", "label": label})

    for shape, (label, _, body, height) in SHAPES.items():
        for k in range(1, 10):
            mark = f'<path d="M30 {50 + height / 2 + 5:g}H50" stroke="{PALE}" stroke-width="3.5" stroke-linecap="round"/>' if k in (6, 9) else ""
            add(shape, f"{shape}-{k}", f"{k} nel {label}", body + digit(k, 40, 50, height) + mark)
    for name, label, body in FIGURES:
        add("figures", name, label, body)
    (OUT / "collection.json").write_text(json.dumps(
        {"id": "figures", "name": "Numeri e figure",
         "preview": ["circle-1", "square-5", "diamond-8", "star", "leaf"],
         "symbols": symbols}, ensure_ascii=False, indent=1) + "\n")


main()
