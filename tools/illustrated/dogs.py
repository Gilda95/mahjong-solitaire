"""Cani: 21 razze, ciascuna con muso e figura intera."""
from .common import *

EARS = {
    "prick": "M12 47L14 16L37 31Z", "big": "M12 48C8 34 5 20 8 8C20 12 32 22 38 32Z",
    "bat": "M14 44C8 26 10 9 19 7C29 8 35 20 36 32Z", "drop": "M31 29C16 21 7 36 9 58C19 62 27 50 33 38Z",
    "long": "M28 27C12 25 3 47 7 70C11 81 26 76 28 61C30 49 33 37 28 27Z", "fold": "M14 43L12 25L33 27L24 43Z",
    "semi": "M14 46L11 19L25 16L25 26L37 31Z", "rose": "M16 40C8 38 7 28 12 25C20 22 29 25 33 30Z",
}
INNER = {"prick": "M18.5 35L19.5 25L28 31Z", "big": "M15 36C13 28 12 22 13 16C20 20 26 25 30 31Z", "bat": "M19 36C15 26 16 16 20 14C26 17 29 25 30 32Z"}
ROUND, WIDE = "M40 26C59 26 69 38 68 53C67 70 55 80 40 80C25 80 13 70 12 53C11 38 21 26 40 26Z", "M40 28C62 26 73 38 72 56C71 74 56 80 40 80C24 80 9 74 8 56C7 38 18 26 40 28Z"
SLIM = "M40 22C56 21 63 33 61 47C59 59 53 66 51 76C49 86 31 86 29 76C27 66 21 59 19 47C17 33 24 21 40 22Z"
CHEEKS = two(D("M12 60C20 55 33 56 40 65V82C26 82 13 74 12 60Z", IV))
BLAZE = "M40 20C47 34 46 48 53 60C58 70 52 84 40 84C28 84 22 70 27 60C34 48 33 34 40 20Z"


def pale(c):
    return c in (WH, CREAM)


def shape(d, c, line=GY):
    return O(d, line, 2.4, c) if c == WH else P(d, c)


def head(b):
    c, ears = b["c"], b.get("ears", "drop")
    ec, face = b.get("ec", c), b.get("face", ROUND)
    ear = shape(EARS[ears], ec)
    if ears in INNER:
        ear += D(INNER[ears], b.get("in", PK))
    front = ears in ("drop", "long", "fold", "rose")
    g = b.get("back", "") + ("" if front else two(ear)) + shape(face, c)
    if "marks" in b:
        g += clip(face, b["marks"])
        if c == WH:
            g += f'<path d="{face}" fill="none" stroke="{GY}" stroke-width="2.4"/>'
    if front:
        g += two(ear)
    y, x = b.get("ey", 50), b.get("ex", 28.5)
    g += two(eye(x, y, b.get("er", 3.6), b.get("iris")))
    if b.get("blush", True):
        g += two(D(el(x - 5.5, y + 12.5, 3.8, 2.5), PK))
    m = b.get("my", 64)
    g += b.get("muzzle", "") + mouth(m + 5, b.get("mw", 7), b.get("mc", INK)) + nose(m, b.get("nw", 5))
    return g + b.get("top", "")


COLLAR = lambda c: P("M22 78Q40 89 58 78L60 84Q40 97 20 84Z", c) + D(el(40, 89.5, 4), GOLD if c != GOLD else RED)


def portrait(b):
    return G(head(b) + (COLLAR(b["collar"]) if b.get("collar") else ""), "translate(40 48) scale(1.08) translate(-40 -52)")


def tail(kind, c, x, y):
    w = {"curl": f"M{x} {y}C{x - 12} {y - 4} {x - 10} {y - 20} {x + 1} {y - 18}C{x + 8} {y - 16} {x + 5} {y - 8} {x} {y - 10}",
         "up": f"M{x + 2} {y}C{x - 5} {y - 6} {x - 7} {y - 14} {x - 5} {y - 22}", "stub": f"M{x + 2} {y}L{x - 3} {y - 7}",
         "low": f"M{x + 2} {y}C{x - 6} {y + 4} {x - 7} {y + 14} {x - 3} {y + 21}"}[kind if kind != "plume" else "up"]
    k = 11 if kind == "plume" else 6
    line = GY if c == WH else None
    return (L(w, line, k + 4) if line else L(w, IV, k + 3)) + L(w, c, k)


def stand(b):
    """Di fianco, con il muso verso chi guarda."""
    c, leg = b["c"], b.get("leg", 18)
    top = 92 - leg - 24
    paw = b.get("paw", c)
    body = rr(8, top, 54, 25, 12)
    g = tail(b.get("tail", "up"), b.get("tc", b.get("coat", c)), 12, top + 9)
    for x, far in ((18, 1), (44, 1), (10, 0), (51, 0)):
        g += shape(rr(x, top + 12, 9, leg + 12, 3.5), b.get("far", b.get("coat", c)) if far else b.get("coat", c))
        if paw != c:
            g += D(rr(x + 1, 84, 7, 7, 2.5), paw)
    g += shape(body, b.get("coat", c))
    if "body" in b:
        g += clip(body, G(b["body"], f"translate(0 {top - 50})"))
        if b.get("coat", c) == WH:
            g += f'<path d="{body}" fill="none" stroke="{GY}" stroke-width="2.4"/>'
    return g + G(head(b), f"translate(50 {top - 8}) scale(.64) translate(-40 -53)")


def sit(b):
    c, coat = b["c"], b.get("coat", b["c"])
    body = "M40 46C57 48 65 70 61 93H19C15 70 23 48 40 46Z"
    g = tail(b.get("tail", "up"), b.get("tc", coat), 60, 88) if b.get("tail") != "none" else ""
    g = G(g, "matrix(-1 0 0 1 121 0)") + shape(body, coat)
    if "chest" in b:
        g += clip(body, D("M40 40C52 52 52 72 46 82H34C28 72 28 52 40 40Z", b["chest"]))
    paw = b.get("paw", c)
    g += two(shape("M21 93C18 85 26 80 33 84C38 86 38 93 36 93Z", paw))
    return g + G(head(b), "translate(40 35) scale(.76) translate(-40 -53)") + b.get("extra", "")


def dachshund():
    """Bassotto nero focato: corpo lunghissimo, muso affusolato, zampe corte."""
    k = BK
    foot = lambda x: P(f"M{x} 66H{x + 9}V76C{x + 13} 76 {x + 13} 82 {x + 9} 82H{x}Z", k) + D(f"M{x + 1} 73H{x + 8}V77Q{x + 11.5} 77.5 {x + 9} 81H{x + 1}Z", OR)
    return (P("M9 60C1 55 -3 45 -1 34C0 31 4 31 4 35C4 45 8 51 15 55Z", k) + foot(12) + foot(3) + foot(53) + foot(44)
            + P("M1 62C1 54 7 52 15 53C28 55 40 54 50 53C52 46 50 38 54 32L66 42C66 52 65 60 62 67C60 72 55 73 49 72C35 70 25 72 12 73C4 73 1 69 1 62Z", k)
            + D("M61 53C65 55 64 63 60 69C56 71 52 69 53 64C54 58 57 54 61 53Z", OR)
            + P("M48 33C48 23 57 19 64 23C68 26 71 30 77 32C82 34 84 37 82 40C79 44 70 44 63 44C54 45 48 41 48 33Z", k)
            + D("M66 34.5C72 34 80 35.5 81.5 37.5C80 42 71 42.500 62 42.500C62 38 63 35 66 34.5Z", OR) + D(el(81, 34.5, 3, 2.6), INK)
            + L("M77 39.500Q72 41.500 68 39", BK, 1.7) + D(el(63.500, 25.500, 2.4, 1.7), OR) + D(el(64, 30.500, 3.3, 3.5), IV) + D(el(64.600, 30.800, 2.2, 2.5), INK) + D(el(65.300, 29.900, .8), IV)
            + P("M54 22C46 21 41 32 42 44C43 52 51 54 54 47C56 40 60 30 54 22Z", "#474550") + P("M49 49C54 53 60 54 65 51L65 56C60 59 53 58 48 54Z", RED))


spot = lambda *s: "".join(D(el(x, y, r, r * .9), c) for x, y, r, c in s)
BROWS = two(D(el(29, 41, 4, 2.7), OR))
SADDLE = lambda c: D("M4 40H50V60Q30 70 14 58Z", c)
long_hair = lambda c, d: two(P("M34 26C16 24 6 46 9 84L18 78L22 88L30 74Z", c) + L("M20 44Q15 58 16 74M27 52Q22 64 23 78", d, 1.8))
bow = lambda c, y=22: two(P(f"M40 {y}L26 {y - 8}V{y + 7}Z", c)) + P(el(40, y, 4), c)

BREEDS = [
    ("shiba", "Shiba", dict(c=OR, ears="prick", **{"in": BR}, marks=CHEEKS + two(D(el(29, 40.5, 4.2, 2.6), IV)), collar=GR, tail="curl", tc=OR, body=D("M4 67H70V80H4Z", CREAM), paw=CREAM), stand),
    ("dachshund", "Bassotto", dict(c=BK, ears="long", ec="#474550", face=SLIM, marks=BROWS + D("M22 64C30 56 50 56 58 64V90H22Z", OR), ex=30.5, ey=48, my=68, collar=RED, blush=False), None),
    ("dalmatian", "Dalmata", dict(c=WH, ears="drop", ec=BK, marks=spot((40, 34, 4, BK), (49, 42, 2.8, BK), (24, 66, 3.2, BK), (57, 64, 3.6, BK), (31, 75, 2.6, BK), (52, 75, 2.2, BK), (33, 40, 2.2, BK)), collar=RED, tail="up",
                                   body=spot((20, 57, 4, BK), (31, 66, 3.4, BK), (38, 55, 3, BK), (13, 67, 2.8, BK), (45, 69, 3.4, BK), (27, 53, 2, BK)), blush=True), stand),
    ("husky", "Husky", dict(c=GY, ears="prick", ec=GY, marks=two(D("M41 46C32 34 18 38 16 50C14 62 20 82 41 84Z", WH)) + D("M37 24H43L41 48H39Z", IV), iris=BL, collar=BL, chest=WH, paw=WH, tail="curl"), sit),
    ("corgi", "Corgi", dict(c=OR, ears="big", marks=D(BLAZE, IV), collar=BL, leg=8, tail="stub", body=D("M4 67H70V80H4ZM46 44H70V80H50Z", CREAM), paw=CREAM), stand),
    ("pug", "Carlino", dict(c=TAN, ears="fold", ec=BK, face=WIDE, marks=D(el(40, 67, 20, 16), BK) + two(D(el(27, 51, 9, 9), BK)) + L("M33 36Q40 32 47 36M35 41Q40 38 45 41", BR, 2), my=62, mc=TAN, er=4.2, collar=RED, tail="curl", blush=False), sit),
    ("poodle", "Barboncino", dict(c="#d9976a", ears="long", ec="#b9744a", face=ROUND, back="", top=P(scallop(40, 25, 17, 11, 9), "#b9744a"), collar=PK, ey=52, tail="up",
                                 muzzle=P(scallop(40, 70, 11, 7, 9), "#e8b48c", 1)), sit),
    ("beagle", "Beagle", dict(c=OR, ears="long", ec=BR, marks=D(BLAZE, IV), collar=GOLD, coat=WH, tail="up", tc=BR, body=SADDLE(BK) + D("M46 44H70V66H50Z", OR), paw=WH), stand),
    ("golden", "Golden retriever", dict(c=GOLD, ears="drop", ec="#b97f22", marks=D(el(40, 70, 15, 13), CREAM), collar=RED, tail="plume", chest=CREAM), sit),
    ("collie", "Border collie", dict(c=BK, ears="semi", **{"in": PK}, marks=D(BLAZE, IV), collar=GR, tail="plume", body=D("M44 44H70V80H44Z", IV), paw=IV), stand),
    ("frenchie", "Bulldog francese", dict(c=GY, ears="bat", face=WIDE, marks=D(el(40, 68, 21, 13), LGY) + L("M34 40Q40 36 46 40", INK, 2), my=60, mw=11, collar=OR, chest=LGY, tail="none"), sit),
    ("chihuahua", "Chihuahua", dict(c=CREAM, ears="big", ec=TAN, face=ROUND, er=4.8, my=63, nw=4, marks=two(D("M8 30H36Q32 50 10 58Z", TAN)), collar=PU, coat=TAN, far="#c98f52", leg=16, tail="up"), stand),
    ("yorkie", "Yorkshire", dict(c=TAN, ears="prick", ec=BR, top=bow(RED, 24), back=long_hair(GOLD, BR), marks=L("M27 62Q24 72 26 82M53 62Q56 72 54 82", BR, 2), coat=GY, far=GY, leg=10, tail="up", paw=TAN, body=L("M14 64V74M20 60V74M26 64V74M32 60V74M38 64V74", LGY, 1.8)), stand),
    ("maltese", "Maltese", dict(c=WH, ears="drop", ec=WH, back="", marks=L("M28 62Q24 72 28 82M52 62Q56 72 52 82M36 28Q30 32 28 40M44 28Q50 32 52 40", LGY, 2), top=bow(BL, 24), collar=None, tail="plume"), sit),
    ("schnauzer", "Schnauzer", dict(c=GY, ears="semi", ec=INK, **{"in": GY}, muzzle=P("M40 58C52 56 62 62 62 72L57 84L51 80L46 90L40 84L34 90L29 80L23 84L18 72C18 62 28 56 40 58Z", LGY), my=62, top=two(P("M38 42L20 38L18 45L34 49Z", LGY, 1.4)), blush=False, collar=None, leg=20, tail="stub", paw=LGY, mc=INK), stand),
    ("shepherd", "Pastore tedesco", dict(c="#c98a45", ears="big", ec=BK, marks=D("M12 20H68V40Q54 36 40 46Q26 36 12 40Z", BK) + D("M40 54C54 54 56 66 54 84H26C24 66 26 54 40 54Z", BK), mc=TAN, collar=BL, blush=False, tail="low", tc=BK, body=SADDLE(BK), leg=20), stand),
    ("samoyed", "Samoiedo", dict(c=WH, ears="prick", face=spikes(40, 54, 33, 30, 13, .88), my=60, mw=10, er=3.4, collar=None, tail="plume",
                                muzzle=D("M34 69Q40 80 46 69Q40 73 34 69Z", PK)), sit),
    ("bulldog", "Bulldog inglese", dict(c=WH, ears="rose", ec=OR, face=WIDE, marks=D("M4 20H36Q38 44 26 60H4Z", OR), muzzle=two(D("M40 60C28 58 18 64 18 74C22 82 34 80 40 74Z", CREAM)) + L("M22 78C18 68 28 58 40 62C52 58 62 68 58 78", BR, 2), my=58, mw=12, collar=RED, leg=10, tail="stub", body=D("M4 40H34Q32 62 18 66H4Z", OR)), stand),
    ("cocker", "Cocker spaniel", dict(c="#b5562b", ears="long", ec="#8c3b1c", top=P(scallop(40, 27, 12, 6, 8), "#b5562b", 1.4), marks=D(el(40, 70, 13, 12), "#d9854f"), collar=SK, tail="stub", chest="#d9854f"), sit),
    ("bernese", "Bovaro del Bernese", dict(c=BK, ears="drop", marks=two(D("M10 58C18 52 26 58 30 66L26 84H8Z", OR)) + BROWS + D("M40 22C44 36 45 50 51 62C56 74 50 84 40 84C30 84 24 74 29 62C35 50 36 36 40 22Z", IV), collar=GOLD, chest=IV, paw=OR, tail="plume"), sit),
    ("greyhound", "Levriero", dict(c=LGY, ears="rose", ec=GY, face=SLIM, ex=30, ey=46, my=70, marks=D("M40 40C46 52 48 66 48 88H32C32 66 34 52 40 40Z", WH), collar=PU, leg=28, tail="low", body=D("M14 70Q34 58 50 80H14Z", IV)), stand),
]


def draw():
    out = []
    for key, name, b, pose in BREEDS:
        full = dachshund() if pose is None else pose(b)
        out += [(f"{key}-face", key, f"{name}, muso", portrait(b)), (key, key, name, full)]
    return out


NAME, PREVIEW = "Cani", ["shiba-face", "dachshund", "dalmatian-face", "corgi", "husky-face"]
