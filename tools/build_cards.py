#!/usr/bin/env python3
"""Genera la collezione "Carte da gioco": dall'asso al 10 in quattro semi di
colore diverso, più due jolly. Serve solo per modificarne il disegno.

Uso: python3 tools/build_cards.py <Inter-Bold.(otf|ttf)>
Richiede: pip install fonttools
"""
import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).resolve().parent.parent / "themes/tiles/cards"
font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()


def draw(text, pen):
    x = 0
    for c in text:
        g = glyphs[cmap[ord(c)]]
        g.draw(TransformPen(pen, (1, 0, 0, 1, x, 0)))
        x += g.width * (0.9 if len(text) > 1 else 1)


def label(text, cx, cy, height, color):
    box = BoundsPen(None)
    draw(text, box)
    x0, y0, x1, y1 = box.bounds
    s = height / (y1 - y0)
    pen = SVGPathPen(None, ntos=lambda v: str(round(v)))
    draw(text, pen)
    return (f'<path fill="{color}" transform="translate({cx - s * (x0 + x1) / 2:.2f} {cy + s * (y0 + y1) / 2:.2f}) '
            f'scale({s:.4f} {-s:.4f})" d="{pen.getCommands()}"/>')


# Semi disegnati in un quadrato 40x40; quattro colori per distinguerli subito.
SUITS = [
    ("hearts", "Cuori", "#c8433a", "M20 37C4 25 2 17 3 11C5 2 16 2 20 11C24 2 35 2 37 11C38 17 36 25 20 37Z"),
    ("diamonds", "Quadri", "#2563a6", "M20 1L35 20L20 39L5 20Z"),
    ("clubs", "Fiori", "#2f7d4f", "M20 2A8.5 8.500 0 0127.500 14.500A8.500 8.500 0 1123.500 28L26 38H14L16.500 28A8.500 8.500 0 1112.500 14.500A8.500 8.500 0 0120 2Z"),
    ("spades", "Picche", "#2a2f36", "M20 1C28 12 37 17 37 25C37 33 27 35 23 28.500L26 39H14L17 28.500C13 35 3 33 3 25C3 17 12 12 20 1Z"),
]
STAR = "M20 1L25.500 14L39 15L28.500 24L32 38L20 30.500L8 38L11.500 24L1 15L14.500 14Z"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    symbols = []

    def add(family, name, text, body):
        (OUT / f"{name}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="160" height="200">{body}</svg>\n')
        symbols.append({"id": name, "family": family, "image": f"{name}.svg", "label": text})

    for suit, title, color, path in SUITS:
        for k in range(1, 11):
            rank = "A" if k == 1 else str(k)
            mark = f'<path fill="{color}" transform="translate(18 52) scale(1.1)" d="{path}"/>'
            add(suit, f"{suit}-{k}", f"{'Asso' if k == 1 else k} di {title}", label(rank, 40, 27, 40, color) + mark)
    for name, text, color in (("red", "Jolly rosso", "#c8433a"), ("violet", "Jolly viola", "#7d4fa8")):
        add("jokers", f"joker-{name}", text,
            f'<rect x="5" y="5" width="70" height="90" rx="9" fill="{color}"/>'
            f'<path fill="#fdf6ea" transform="translate(10 20) scale(1.5)" d="{STAR}"/>')
    (OUT / "collection.json").write_text(json.dumps(
        {"id": "cards", "name": "Carte da gioco",
         "preview": ["hearts-1", "spades-7", "diamonds-10", "clubs-5", "joker-red"],
         "symbols": symbols}, ensure_ascii=False, indent=1) + "\n")


main()
