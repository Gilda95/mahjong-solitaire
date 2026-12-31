"""Forme e inchiostri comuni ai set illustrati. Area di disegno: 80x100."""
import math

IV, INK, RED, GOLD, OR = "#fbf1e1", "#1d3a47", "#c23b2e", "#d9a23b", "#d9722e"
BR, DB, TAN, CREAM = "#7d4527", "#4e2a1a", "#e6b478", "#f3dcb6"
GR, LG, BL, SK, PK, PU = "#3f8060", "#8fb35c", "#3f7fa3", "#9cc6d0", "#dc8a92", "#7b5a94"
GY, LGY, WH, BK = "#6d7a84", "#aab4ba", "#fffaf0", "#2b2a30"


def P(d, c, w=2):
    """Forma piena con il bordo chiaro che la stacca dalle altre."""
    return f'<path d="{d}" fill="{c}" stroke="{IV}" stroke-width="{w}" stroke-linejoin="round"/>'


def D(d, c):
    return f'<path d="{d}" fill="{c}"/>'


def L(d, c, w=2.4):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def O(d, c=INK, w=2.6, fill=WH):
    """Forma chiara: sull'avorio serve un contorno scuro."""
    return f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>'


def el(x, y, rx, ry=None):
    ry = rx if ry is None else ry
    return f"M{x - rx:g} {y:g}a{rx:g} {ry:g} 0 1 0 {2 * rx:g} 0a{rx:g} {ry:g} 0 1 0 {-2 * rx:g} 0Z"


def rr(x, y, w, h, r=0):
    return (f"M{x + r:g} {y:g}h{w - 2 * r:g}a{r:g} {r:g} 0 0 1 {r:g} {r:g}v{h - 2 * r:g}a{r:g} {r:g} 0 0 1 {-r:g} {r:g}"
            f"h{2 * r - w:g}a{r:g} {r:g} 0 0 1 {-r:g} {-r:g}v{2 * r - h:g}a{r:g} {r:g} 0 0 1 {r:g} {-r:g}Z")


def G(shape, t):
    return f'<g transform="{t}">{shape}</g>'


def two(shape, axis=40):
    return shape + G(shape, f"matrix(-1 0 0 1 {2 * axis:g} 0)")


def around(shape, n, x, y, start=0):
    return "".join(G(shape, f"rotate({start + 360 * i / n:g} {x:g} {y:g})") for i in range(n))


_clips = 0


def clip(d, shape):
    global _clips
    _clips += 1
    return f'<clipPath id="c{_clips}"><path d="{d}"/></clipPath><g clip-path="url(#c{_clips})">{shape}</g>'


def scallop(cx, cy, rx, ry, n, start=0):
    """Ovale dal bordo a ricci."""
    pts = [(cx + rx * math.cos(math.radians(start + 360 * i / n)), cy + ry * math.sin(math.radians(start + 360 * i / n))) for i in range(n)]
    r = math.dist(pts[0], pts[1]) * .56
    r = max(r, math.dist(pts[n // 4], pts[n // 4 + 1]) * .56)
    return "M%.1f %.1f" % pts[0] + "".join("A%.1f %.1f 0 0 1 %.1f %.1f" % (r, r, *p) for p in pts[1:] + pts[:1]) + "Z"


def spikes(cx, cy, rx, ry, n, depth=.86, start=-90):
    """Ovale dal pelo a ciuffi."""
    out = []
    for i in range(2 * n):
        k = 1 if i % 2 == 0 else depth
        a = math.radians(start + 180 * i / n)
        out.append("%.1f %.1f" % (cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return "M" + "L".join(out) + "Z"


def eye(x, y, r=3.6, iris=None):
    if iris:
        return D(el(x, y, r + 2.2, r + 2.4), IV) + D(el(x, y, r + .9, r + 1.1), iris) + D(el(x, y, r * .55, r * .62), INK) + D(el(x + 1.2, y - 1.5, 1), IV)
    return D(el(x, y, r + 1.6, r + 2), IV) + D(el(x, y, r, r * 1.12), INK) + D(el(x + 1.2, y - 1.4, 1.1), IV)


def mouth(y, w=7, c=INK):
    return L(f"M40 {y}V{y + 2}M40 {y + 2}Q{40 - w * .45} {y + 6} {40 - w} {y + 4}M40 {y + 2}Q{40 + w * .45} {y + 6} {40 + w} {y + 4}", c, 2.2)


def nose(y, w=4.5, c=INK):
    return D(f"M{40 - w} {y}Q40 {y - 2.5} {40 + w} {y}Q{40 + w * .7} {y + 4.5} 40 {y + 5}Q{40 - w * .7} {y + 4.5} {40 - w} {y}Z", c)


def cute(x, y, gap=9, r=2.6):
    """Faccina semplice per animali e oggetti: occhi, sorriso, guance."""
    return "".join(D(el(x + k * gap, y, r, r * 1.15), INK) + D(el(x + k * gap + .8, y - 1, .8), IV) + D(el(x + k * (gap + 5), y + 5, 2.8, 1.9), PK) for k in (-1, 1)) \
        + L(f"M{x - 3.5} {y + 4}Q{x} {y + 8} {x + 3.5} {y + 4}", INK, 2)


# Caratteri semplici tracciati a mano in un quadrato 20x20.
GLYPHS = {
    "吉": "M3 4H17M10 0V9M5 9H15M5 13H15V20H5Z",  # fortuna
    "大": "M2 7H18M10 0C10 10 7 16 2 20M10 8C12 14 14 17 18 20",  # grande
    "山": "M10 1V18M2 8V18H18V8",  # montagna
    "千": "M15 1Q10 3 4 4M2 10H18M10 3V20",  # mille
    "守": "M10 0V3M2 8V4H18V8M4 11H16M12 8V18Q12 20 9 19M6 13L8 16",  # proteggere
}


def glyph(char, x, y, size, c, w=2.4):
    k = size / 20
    return G(L(GLYPHS[char], c, w / k), f"translate({x - size / 2:g} {y - size / 2:g}) scale({k:g})")
