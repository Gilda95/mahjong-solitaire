#!/usr/bin/env python3
"""Genera gli avatar del profilo e themes/avatars/avatars.json. Serve solo per
modificarne il disegno, non per giocare. Uso: python3 tools/build_avatars.py"""
import json
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "themes/avatars"
INK, WHITE = "#2a2f36", "#fdf6ea"


def p(d, fill, extra=""):
    return f'<path d="{d}" fill="{fill}"{extra}/>'


def e(x, y, rx, ry, fill, extra=""):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}"{extra}/>'


def line(d, color=INK, width=2.6):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def two(shape):
    """Elemento e il suo riflesso rispetto all'asse del volto."""
    return shape + f'<g transform="matrix(-1 0 0 1 100 0)">{shape}</g>'


def eyes(x=38, y=52, r=4):
    return two(e(x, y, r, r * 1.15, INK) + e(x + 1.3, y - 1.6, r * .32, r * .32, WHITE))


def muzzle(y=64, color=INK, w=5):
    return (p(f"M{50 - w} {y}Q50 {y - 3} {50 + w} {y}Q{50 + w * .5} {y + 5} 50 {y + 5.5}Q{50 - w * .5} {y + 5} {50 - w} {y}Z", color)
            + line(f"M50 {y + 5}V{y + 8}M50 {y + 8}Q46 {y + 13} 41 {y + 10}M50 {y + 8}Q54 {y + 13} 59 {y + 10}"))


def head(fill, rx=30, ry=27, y=56):
    return e(50, y, rx, ry, fill)


AVATARS = [
    ("cat", "Gatto", "#8fb8c9", two(p("M22 52L24 20L46 34Z", "#5b6470") + p("M27 42L28.500 28L39 35Z", "#e8a9a0")) + head("#5b6470")
     + e(50, 68, 13, 10, "#e9e4dc") + eyes() + muzzle(63, "#d9807a", 4) + two(line("M22 62L34 64M23 70L34 68", "#e9e4dc", 1.8))),
    ("dog", "Cane", "#e6b566", head("#f3e3c8", 27, 29) + two(p("M34 30C18 24 12 44 18 66C28 70 33 54 36 40Z", "#8a5230"))
     + p("M50 28C62 28 74 40 70 58C62 62 54 52 54 40Z", "#c98a56") + e(50, 69, 14, 11, WHITE) + eyes() + muzzle(62)
     + p("M46 74.500Q50 77 54 74.500V79Q50 84 46 79Z", "#d9707a")),
    ("fox", "Volpe", "#4f8a7a", two(p("M18 50L22 16L46 34Z", "#d9702f") + p("M25 38L26.500 25L37 33Z", INK))
     + p("M50 28C72 28 82 42 80 54C70 62 60 84 50 86C40 84 30 62 20 54C18 42 28 28 50 28Z", "#d9702f")
     + two(p("M20 54C32 52 44 58 50 86C40 84 30 62 20 54Z", WHITE)) + eyes(37, 51) + e(50, 80, 5.5, 4.2, INK)),
    ("panda", "Panda", "#7fae74", two(e(26, 32, 11, 11, INK)) + head(WHITE, 32, 29)
     + two(e(37, 53, 8.500, 10.500, INK, ' transform="rotate(28 37 53)"') + e(38.500, 52, 3.600, 4, WHITE) + e(39, 52.500, 1.900, 2.200, INK)) + muzzle(65)),
    ("rabbit", "Coniglio", "#d99aa8", two(e(37, 24, 8.500, 23, WHITE, ' transform="rotate(-8 37 24)"') + e(37, 25, 4, 16, "#eab5b5", ' transform="rotate(-8 37 25)"'))
     + head(WHITE, 27, 25, 62) + eyes(39, 59) + muzzle(67, "#d9807a", 4) + two(e(31, 69, 5, 3.200, "#f0c4c0"))),
    ("owl", "Gufo", "#5d6a9c", p("M22 24Q34 32 50 32Q66 32 78 24Q82 46 78 64Q70 88 50 88Q30 88 22 64Q18 46 22 24Z", "#8a5f3c")
     + p("M50 88Q32 86 30 66Q50 56 70 66Q68 86 50 88Z", "#d9b98a") + two(e(36, 50, 14, 14, WHITE) + e(37, 50, 7.500, 7.500, "#e0a52f") + e(37.500, 50, 4.200, 4.200, INK))
     + p("M45 58L50 69L55 58Q50 55 45 58Z", "#d9812f") + line("M41 76Q43.500 79 46 76M54 76Q56.500 79 59 76M47 81Q50 84 53 81", "#8a5f3c", 2)),
    ("frog", "Rana", "#e2c05a", two(e(32, 34, 13, 13, "#5b9a4c")) + e(50, 60, 34, 26, "#5b9a4c") + two(e(32, 33, 8.500, 8.500, WHITE) + e(33, 34, 4.600, 4.600, INK))
     + e(50, 74, 24, 11, "#a9cf85") + line("M28 62Q50 78 72 62", "#2f5f2c", 3) + two(e(46, 55, 1.500, 1.500, "#2f5f2c"))),
    ("bear", "Orso", "#c97a5a", two(e(27, 34, 11, 11, "#7a4b2e") + e(27, 34, 5.500, 5.500, "#c79a6e")) + head("#7a4b2e", 32, 29) + e(50, 69, 15, 12, "#d9b48a") + eyes(37, 53) + muzzle(63, INK, 6)),
    ("penguin", "Pinguino", "#9ccbdc", e(50, 58, 33, 34, "#2f3d4f") + p("M50 44C42 32 24 38 25 58C26 78 38 90 50 90C62 90 74 78 75 58C76 38 58 32 50 44Z", WHITE)
     + eyes(38, 55) + p("M42 64Q50 58 58 64Q50 76 42 64Z", "#e39a2f") + two(e(32, 67, 4.500, 3, "#f0c4c0"))),
    ("koala", "Koala", "#b7a3cf", two(e(21, 42, 15, 15, "#8d97a3") + e(22, 43, 8.500, 8.500, "#e3c9cf")) + head("#8d97a3", 29, 29, 57) + eyes(37, 53) + e(50, 62, 6.500, 10, INK) + line("M43 77Q50 81 57 77")),
    ("lion", "Leone", "#6fa0b8", "".join(f'<ellipse cx="50" cy="22" rx="9.500" ry="13" fill="#b5652b" transform="rotate({a} 50 54)"/>' for a in range(0, 360, 30))
     + e(50, 54, 30, 30, "#b5652b") + head("#e6b25c", 24, 24, 56) + e(50, 67, 11, 8.500, WHITE) + eyes(41, 53, 3.600) + muzzle(61, "#7a3f24", 5)),
    ("tiger", "Tigre", "#5f8f6a", two(e(27, 33, 10, 10, "#e08a35") + e(27, 33, 5, 5, WHITE)) + head("#e08a35", 32, 29)
     + two(e(41, 69, 10.500, 9, WHITE)) + line("M50 29V40", INK, 4) + two(line("M41 30L43 38M19 52L28 54M20 62L28 62M25 72L31 69", INK, 3.600)) + eyes(37, 53) + muzzle(63, "#c9605a", 5)),
    # Premi degli obiettivi (js/data/achievements.js)
    ("raccoon", "Procione", "#c9a35f", two(p("M22 46L24 22L43 34Z", "#6f767f") + p("M27 38L28 28L37 34Z", WHITE)) + head("#8b929b", 32, 28)
     + two(p("M20 58C24 44 40 42 46 54C44 66 30 70 22 66Z", "#343a42") + line("M27 43Q35 38 43 43", WHITE, 4)) + e(50, 69, 12, 9.5, WHITE)
     + two(e(37, 55, 4.4, 5, WHITE) + e(37.4, 55.4, 2.8, 3.3, INK)) + muzzle(63, INK, 5)),
    ("hedgehog", "Riccio", "#8aa86a", "".join(f'<path d="M43 26L50 8L57 26Z" fill="#6b4a35" transform="rotate({a} 50 55)"/>' for a in range(-130, 131, 20))
     + e(50, 55, 32, 31, "#6b4a35") + p("M50 40C60 32 76 44 74 60C72 76 60 84 50 84C40 84 28 76 26 60C24 44 40 32 50 40Z", "#f0d3a8")
     + eyes(39, 58) + muzzle(67, INK, 5) + two(e(33, 69, 4.5, 3, "#e8a890"))),
    ("cheetah", "Ghepardo", "#b8604f", two(e(27, 35, 9, 9, "#dba143") + e(27, 35, 4.5, 4.5, INK)) + head("#e8b553", 30, 29) + e(50, 70, 14, 10.5, WHITE)
     + two(line("M41 58Q36 66 38 76", INK, 3.2) + e(38, 38, 2.6, 2.2, INK) + e(46, 34, 2.4, 2, INK) + e(29, 47, 2.4, 2.4, INK) + e(25, 57, 2.2, 2.6, INK)
           + e(28, 67, 2.2, 2.4, INK) + e(46, 42, 2, 1.8, INK)) + eyes(38, 53) + muzzle(64, "#7a3f24", 5)),
    ("dragon", "Drago", "#2f3f63", two(p("M36 34C30 26 28 16 32 8C36 16 42 22 45 31Z", "#e0b858") + p("M20 54L6 44L20 40L12 28L32 38Z", "#c8433a"))
     + p("M50 28C68 28 78 40 76 54C75 62 70 66 68 74C64 86 58 90 50 90C42 90 36 86 32 74C30 66 25 62 24 54C22 40 32 28 50 28Z", "#2f8f63")
     + p("M50 62C60 62 68 68 66 76C62 87 57 90 50 90C43 90 38 87 34 76C32 68 40 62 50 62Z", "#8fcf9a")
     + two(e(37, 50, 6.5, 6.5, "#f6d778") + e(38, 50, 2.2, 5.4, INK) + line("M28 42Q36 37 44 44", "#1d5c40", 4) + e(44, 71, 2, 2.6, "#1d5c40") + line("M34 76Q22 78 18 70", "#e0b858", 2.6))
     + line("M41 80Q50 85 59 80", "#1d5c40", 2.6) + p("M50 32L54 39L50 46L46 39Z", "#e0b858")),
    ("capybara", "Capibara", "#6fa3a0", two(e(28, 33, 7, 7.5, "#7d5230") + e(28.5, 34, 3.6, 4, "#c49a75"))
     + p("M50 26C68 26 75 36 75 50C75 58 77 64 77 71C77 84 66 89 50 89C34 89 23 84 23 71C23 64 25 58 25 50C25 36 32 26 50 26Z", "#a87447")
     + p("M50 55C64 55 71 61 71 71C71 81 62 85 50 85C38 85 29 81 29 71C29 61 38 55 50 55Z", "#8a5a37")
     + two(e(34, 47, 4, 4.4, INK) + e(35.2, 45.6, 1.3, 1.3, WHITE) + line("M28.500 43.500Q34 39.500 39.500 43.500", "#7d5230", 3) + e(43, 64, 2.4, 3.2, INK, ' transform="rotate(20 43 64)"'))
     + line("M50 69V75M50 75Q45 80 39 77M50 75Q55 80 61 77", "#4a2f1d")
     + e(50, 19, 10, 9, "#e8913a") + p("M50 11Q54 4 61 7Q58 13 50 11Z", "#4f8a4c")),
    ("robin", "Pettirosso", "#a9c4d4", e(50, 56, 32, 32, "#7a6a55") + p("M50 88C36 88 26 78 24 66Q50 74 76 66C74 78 64 88 50 88Z", WHITE)
     + p("M50 36C58 28 74 36 74 52C74 68 62 76 50 76C38 76 26 68 26 52C26 36 42 28 50 36Z", "#d9622f")
     + eyes(37, 50, 4.4) + p("M43 56Q50 51 57 56L50 66Z", "#3b3f45") + line("M45 57.500Q50 59.500 55 57.500", "#6b7078", 1.6)
     + p("M46 25Q44 16 38 14Q48 12 52 18Q55 14 60 15Q56 19 55 25Z", "#7a6a55")),
    ("monkey", "Scimmia", "#d6b94f", two(e(19, 54, 12, 13, "#6b4430") + e(20, 54, 7, 8, "#e3b48c")) + e(50, 53, 31, 31, "#6b4430")
     + p("M50 42C56 32 73 36 72 50C72 55 69 58 69 63C71 76 62 83 50 83C38 83 29 76 31 63C31 58 28 55 28 50C27 36 44 32 50 42Z", "#e3b48c")
     + eyes(40, 52, 4.2) + two(e(47, 63, 1.500, 2, "#6b4430")) + line("M38 70Q50 80 62 70", "#6b4430", 2.8)
     + p("M42 24Q44 14 52 13Q50 17 53 18Q58 15 61 18Q56 20 57 25Z", "#6b4430")),
    ("unicorn", "Unicorno", "#7a6aa8", p("M44 30L50 3L56 30Z", "#e3b95b") + line("M46.500 21L54 17.500M48 13.500L52.500 11", "#b98a2f", 2)
     + two(p("M32 30C16 36 12 54 20 78C28 78 32 70 33 58Z", "#e39ab4") + p("M30 34C20 42 19 56 24 68C30 66 33 58 34 48Z", "#b79be0")
           + p("M27 38L27 17L42 30Z", WHITE) + p("M30.500 33L30.500 24L37 30Z", "#eab5b5"))
     + p("M50 25C66 25 74 36 72 50C71 58 67 63 66 72C64 84 58 89 50 89C42 89 36 84 34 72C33 63 29 58 28 50C26 36 34 25 50 25Z", WHITE)
     + p("M50 67C60 67 66 70 65 76C63 85 57 89 50 89C43 89 37 85 35 76C34 70 40 67 50 67Z", "#f0c4c0")
     + p("M50 24C40 22 32 30 33 41C40 41 45 38 49 32C53 39 60 42 67 41C67 30 60 22 50 24Z", "#b79be0") + p("M50 24C44 24 39 30 40 38C45 36 48 33 49 30C52 34 55 36 59 37C60 29 56 24 50 24Z", "#e39ab4")
     + eyes(38, 53) + two(line("M34 50.500L30.500 48.500M34 53.500L30.500 53.500", INK, 1.8) + e(44, 74, 1.800, 2.400, "#b0707a")) + line("M43 80.500Q50 85 57 80.500", "#b0707a", 2.4)),
]

OUT.mkdir(parents=True, exist_ok=True)
for name, _, background, body in AVATARS:
    (OUT / f"{name}.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">'
                                     f'<rect width="100" height="100" fill="{background}"/>{body}</svg>\n')
(OUT / "avatars.json").write_text(json.dumps(
    [{"id": name, "image": f"{name}.svg", "label": label} for name, label, *_ in AVATARS], ensure_ascii=False, indent=1) + "\n")
