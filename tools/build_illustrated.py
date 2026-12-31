#!/usr/bin/env python3
"""Genera le collezioni illustrate (cani, gatti, Cina, Giappone) dai disegni in
tools/illustrated/. Serve solo per modificarli. Uso: python3 tools/build_illustrated.py"""
import importlib
import json
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "themes/tiles"

for kind in ("dogs", "cats", "china", "japan"):
    module = importlib.import_module(f"illustrated.{kind}")
    folder = OUT / kind
    folder.mkdir(parents=True, exist_ok=True)
    symbols = []
    for name, family, label, shapes in module.draw():
        (folder / f"{name}.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" width="160" height="200">'
            f'<g transform="translate(40 50) scale(.92) translate(-40 -50)">{shapes}</g></svg>\n')
        symbols.append({"id": name, "family": family, "image": f"{name}.svg", "label": label})
    assert len(symbols) == 42, (kind, len(symbols))
    (folder / "collection.json").write_text(json.dumps(
        {"id": kind, "name": module.NAME, "preview": module.PREVIEW, "symbols": symbols}, ensure_ascii=False, indent=1) + "\n")
