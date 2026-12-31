"""Gatti: 21 razze e mantelli, ciascuno con muso e figura intera."""
from .common import *

EARS = {"std": "M12 47L14 15L37 32Z", "big": "M10 50L4 12C18 14 32 22 38 34Z", "fold": "M14 40C13 30 20 25 32 28L25 40Z", "tuft": "M12 48L11 12L18 19L37 32Z"}
INNER = {"std": "M18.5 35L19.5 24L28 31Z", "big": "M13 38L10 19C18 21 26 26 31 33Z", "tuft": "M18 35L17.5 23L28 31Z"}
OVAL, SLIM = el(40, 54, 29, 26), "M40 27C58 27 67 38 65 52C63 66 52 80 40 81C28 80 17 66 15 52C13 38 22 27 40 27Z"
FLUFF, RUFF = spikes(40, 55, 33, 29, 14, .88), spikes(40, 57, 36, 32, 12, .82)


def shape(d, c):
    return O(d, GY, 2.4, c) if c == WH else P(d, c)


def stripes(c):
    return L("M40 28V41", c, 3.6) + two(L("M31 30L33.500 40M11 52L22 54M12 62L22 62", c, 3.2))


def head(b, asleep=False):
    c, ears, face = b["c"], b.get("ears", "std"), b.get("face", OVAL)
    ear = shape(EARS[ears], b.get("ec", c)) + (D(INNER[ears], b.get("in", PK)) if ears in INNER else "")
    right = shape(EARS[ears], b.get("ec2", b.get("ec", c))) + (D(INNER[ears], b.get("in", PK)) if ears in INNER else "")
    pair = ear + G(right, "matrix(-1 0 0 1 80 0)")
    g = b.get("back", "") + ("" if ears == "fold" else pair) + shape(face, c)
    if "marks" in b:
        g += clip(face, b["marks"])
        if c == WH:
            g += f'<path d="{face}" fill="none" stroke="{GY}" stroke-width="2.4"/>'
    if ears == "fold":
        g += pair
    if b.get("muzzle"):
        g += D(el(40, 67, 14, 10), b["muzzle"])
    y = 52
    if asleep:
        g += two(L(f"M22 {y}Q28 {y + 6} 34 {y}", b.get("lash", INK), 2.6))
    else:
        i1, i2 = b.get("iris", GOLD), b.get("iris2", b.get("iris", GOLD))
        one = lambda x, i: D(el(x, y, 7.2, 7.4), IV) + D(el(x, y, 5.6, 5.8), i) + D(el(x, y, 2.1, 4.6), INK) + D(el(x + 1.5, y - 2.2, 1.2), IV)
        g += one(28, i1) + one(52, i2)
    dark = b.get("dark")
    if b.get("whiskers", True):
        g += two(L("M23 66L10 64M23 70L11 73", IV if dark else INK, 1.4))
    return g + mouth(66, 6, b.get("mc", IV if dark else INK)) + D("M36 62.500Q40 60.500 44 62.500L40 67Z", b.get("nose", RED)) + b.get("top", "")


def ribbon(c):
    return P("M23 78Q40 88 57 78L58.500 84Q40 95 21.500 84Z", c) + D(el(40, 89, 4.2), GOLD if c != GOLD else RED)


def portrait(b):
    return G(head(b) + (ribbon(b["collar"]) if b.get("collar") else ""), "translate(40 48) scale(1.08) translate(-40 -52)")


def tail(d, c, tip=None):
    line = GY if c == WH else IV
    return L(d, line, 12) + L(d, c, 8)


def sit(b):
    c = b.get("coat", b["c"])
    body = "M40 44C57 48 66 70 62 92H18C14 70 23 48 40 44Z"
    g = tail("M58 88C74 88 76 72 68 62", b.get("tc", c)) + shape(body, c)
    if "body" in b:
        g += clip(body, b["body"]) + (f'<path d="{body}" fill="none" stroke="{GY}" stroke-width="2.4"/>' if c == WH else "")
    if b.get("paw"):
        g += two(D("M27 92C25 85 38 85 38 92Z", b["paw"]))
    g += L("M40 92V82", IV if c != WH and c != CREAM else GY, 2)
    return g + G(head(b), "translate(40 32) scale(.74) translate(-40 -53)") + (G(P("M23 46Q40 55 57 46L58 51.500Q40 61 22 51.500Z", b["collar"], 1.6), "translate(0 5)") if b.get("collar") else "")


def loaf(b):
    """A pagnotta, addormentato."""
    c = b.get("coat", b["c"])
    body = "M6 76C6 56 22 48 42 48C64 48 76 58 76 76C76 86 70 90 62 90H20C12 90 6 86 6 76Z"
    g = shape(body, c)
    if "body" in b:
        g += clip(body, b["body"]) + (f'<path d="{body}" fill="none" stroke="{GY}" stroke-width="2.4"/>' if c == WH else "")
    g += tail("M66 86C54 92 40 91 32 87", b.get("tc", c))
    return g + G(head(b, True), "translate(29 46) scale(.7) translate(-40 -53)") + L("M56 30H64L56 39H64M66 14H72L66 21H72", BL, 2.2)


def walk(b):
    c = b.get("coat", b["c"])
    body = rr(8, 50, 54, 23, 11)
    g = tail("M13 56C3 48 4 32 12 24C15 20 20 22 18 27", b.get("tc", c))
    for x in (18, 45, 9, 53):
        g += shape(rr(x, 62, 8.5, 29, 3.5), c) + (D(rr(x + 1, 82, 6.5, 8, 2.5), b["paw"]) if b.get("paw") else "")
    g += shape(body, c)
    if "body" in b:
        g += clip(body, b["body"]) + (f'<path d="{body}" fill="none" stroke="{GY}" stroke-width="2.4"/>' if c == WH else "")
    return g + G(head(b), "translate(52 38) scale(.62) translate(-40 -53)")


bars = lambda c: L("M16 48V62M25 48V64M34 48V62M43 48V60", c, 3.4) + L("M20 74H30M60 74H50M18 82H28M62 82H52", c, 3)
dots = lambda pts, c, r=3: "".join(D(el(x, y, r, r * .8), c) for x, y in pts)
MASK = lambda c: D("M40 34C52 36 56 48 53 60C50 74 46 80 40 82C34 80 30 74 27 60C24 48 28 36 40 34Z", c) + two(D(el(28, 53, 11, 9), c))
WCHEEK = two(D("M41 44C34 56 24 62 12 62V86H41Z", IV))
ROS = [(20, 40), (31, 34), (49, 34), (60, 40), (16, 58), (64, 58), (22, 72), (58, 72)]
BROS = [(14, 56), (23, 62), (32, 55), (41, 62), (50, 56), (18, 70), (36, 70), (56, 68), (28, 80), (48, 82)]

CATS = [
    ("ginger", "Soriano rosso", dict(c=GOLD, marks=stripes(BR), muzzle=IV, iris=LG, body=bars(BR), paw=IV, collar=RED), walk),
    ("black", "Nero", dict(c=BK, dark=1, nose=PK, collar=RED), sit),
    ("siamese", "Siamese", dict(c=CREAM, ec=DB, face=SLIM, marks=MASK(DB), dark=1, iris=SK, nose=PK, tc=DB, paw=DB, collar=BL), sit),
    ("calico", "Tricolore", dict(c=WH, ec=OR, ec2=BK, marks=D("M4 20H36Q38 42 14 48H4Z", OR) + D("M76 20H46Q44 46 62 60H76Z", BK), iris=LG, body=D(el(22, 56, 14, 12), OR) + D(el(56, 74, 13, 13), BK), tc=BK, collar=GR), sit),
    ("tuxedo", "Smoking", dict(c=BK, marks=D("M40 40C46 54 60 60 58 74C56 84 24 84 22 74C20 60 34 54 40 40Z", IV), iris=LG, nose=PK, whiskers=False, body=D("M40 40C54 56 50 78 40 80C30 78 26 56 40 40Z", IV), paw=IV, collar=None, top=G(two(P("M40 86L28 80V93Z", RED)) + P(el(40, 86.5, 3.4), RED), "translate(0 1)")), sit),
    ("white", "Bianco", dict(c=WH, iris=BL, iris2=GOLD, collar=PK), loaf),
    ("chartreux", "Certosino", dict(c=GY, dark=1, iris=OR, nose=INK, collar=GOLD), loaf),
    ("persian", "Persiano", dict(c="#eec896", face=FLUFF, ears="fold", ec="#e0b076", muzzle=IV, iris=OR, collar=None, tc="#e0b076"), loaf),
    ("mainecoon", "Maine Coon", dict(c=BR, ears="tuft", back=P(RUFF, TAN), marks=stripes(DB), muzzle=CREAM, iris=LG, body=bars(DB) + D("M40 40C56 56 52 76 40 80C28 76 24 56 40 40Z", TAN)), sit),
    ("sphynx", "Sphynx", dict(c="#e8aea0", ears="big", **{"in": "#c97a72"}, face=SLIM, marks=L("M30 34Q40 30 50 34M32 39Q40 36 48 39", "#c97a72", 2), iris=SK, whiskers=False, nose="#b5564f", body=L("M20 52Q24 60 20 68M28 52Q32 60 28 70", "#c97a72", 1.8), collar=PU), walk),
    ("bengal", "Bengala", dict(c="#dd9a45", marks=dots(ROS, DB, 3.4) + stripes(DB).split('<g')[0], muzzle=IV, iris=GR, body=dots(BROS, DB, 3.8), collar=None), walk),
    ("fold", "Scottish Fold", dict(c=LGY, ears="fold", ec=GY, marks=stripes(GY), muzzle=WH, iris=GOLD, body=bars(GY), collar=RED), sit),
    ("silver", "Soriano grigio", dict(c=LGY, marks=stripes(INK), muzzle=WH, iris=GR, body=L("M36 50Q34 62 40 72M48 50Q46 62 52 72M60 52Q58 64 64 74", INK, 3.4), collar=OR), loaf),
    ("tortie", "Tartarugato", dict(c=BK, ec2=OR, marks=D("M40 20H76V60Q58 66 40 56Z", OR) + dots([(22, 38), (18, 62), (30, 74)], OR, 4.5) + dots([(58, 40), (62, 52)], BK, 3.6), iris=GOLD, dark=1, nose=PK, body=dots([(24, 60), (34, 52), (52, 58), (62, 72), (46, 80)], OR, 6), collar=SK), loaf),
    ("birman", "Birmano", dict(c=CREAM, ec=BR, face=FLUFF, marks=MASK(BR), dark=1, iris=BL, nose=PK, tc=BR, paw=BR, collar=None), walk),
    ("abyssinian", "Abissino", dict(c="#c4683a", ears="big", face=SLIM, marks=L("M34 32L36 42M46 32L44 42M40 30V40", DB, 2.4), muzzle=CREAM, iris=LG, tc=DB, collar=None, body=D("M40 46C48 58 48 74 40 80C32 74 32 58 40 46Z", TAN)), sit),
    ("ragdoll", "Ragdoll", dict(c=GY, ec=INK, face=FLUFF, marks=D("M40 34C46 52 60 58 62 86H18C20 58 34 52 40 34Z", WH), iris=BL, nose=PK, coat=CREAM, tc=GY, collar=PK), loaf),
    ("norwegian", "Norvegese", dict(c="#8a7a68", ears="tuft", back=O(RUFF, GY, 2.2), marks=stripes(DB) + WCHEEK, iris=GOLD, body=bars(DB), paw=IV), walk),
    ("devon", "Devon Rex", dict(c=TAN, ears="big", **{"in": PK}, face=SLIM, marks=L("M26 36Q30 32 33 36T40 36T47 36T54 36M28 42Q31 39 34 42T40 42T46 42T52 42", BR, 2), iris=GR, body=L("M26 60Q30 56 34 60T42 60T50 60M24 70Q28 66 32 70T40 70T48 70T56 70", BR, 2), collar=BL), sit),
    ("cow", "Pezzato", dict(c=WH, ec=BK, ec2=WH, marks=D("M4 16H34Q42 40 24 58H4Z", BK) + D(el(60, 74, 8, 8), BK), iris=GOLD, body=D(el(16, 54, 11, 12), BK) + D(el(40, 68, 9, 8), BK) + D(el(58, 56, 6, 8), BK), tc=BK, collar=RED), walk),
    ("havana", "Havana", dict(c=DB, face=SLIM, dark=1, iris=LG, nose=PK, collar=GOLD), walk),
]


def draw():
    out = []
    for key, name, b, pose in CATS:
        out += [(f"{key}-face", key, f"{name}, muso", portrait(b)), (key, key, name, pose(b))]
    return out


NAME, PREVIEW = "Gatti", ["ginger-face", "black", "siamese-face", "white", "calico-face"]
