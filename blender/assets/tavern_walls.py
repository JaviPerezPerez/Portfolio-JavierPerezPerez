"""
Muros de la taberna: zócalo de sillares + entramado tudor con enlucido.
Muro trasero (z = -H) y muro izquierdo (x = -H), cara interior visible.
"""
import math

from lib.core import box, cull, cyl, group, palette

from assets._tavern import LEN, STONE_H, T, WH, stone_course, H


def wall(m, name, braces, skip_posts=(), lintel=None, seed=1):
    """Muro en local: a lo largo de X (-LEN/2..LEN/2), cara interior hacia +Z, centro del grosor en z=0."""
    parts = []
    # zócalo: mortero detrás + sillares de grosor completo (sobresale 5 cm hacia dentro)
    parts.append(box(f"{name}mortar", (LEN, STONE_H, T + 0.02), loc=(0, STONE_H / 2, 0.03), mat=m["mortar"], bev=0))
    parts += stone_course(f"{name}st", -LEN / 2, LEN / 2, 0.0, STONE_H, 0.06, T + 0.1, m["rock"], seed=seed)
    # cornisa de piedra sobre el zócalo
    parts.append(box(f"{name}ledge", (LEN, 0.1, T + 0.2), loc=(0, STONE_H + 0.03, 0.08), mat=m["rock_warm"], bev=0.03, jit=0.01, seed=seed + 5))

    upper = WH - STONE_H
    parts.append(box(f"{name}plaster", (LEN, upper, T), loc=(0, STONE_H + upper / 2, 0), mat=m["plaster"], bev=0.02, jit=0.01, seed=seed + 7))

    n = round(LEN / 1.6)
    posts = [-LEN / 2 + i * LEN / n for i in range(n + 1)]
    zf = T / 2
    for y, h in ((STONE_H + 0.16, 0.22), (WH - 0.12, 0.24)):
        parts.append(box(f"{name}beam{y}", (LEN + 0.1, h, 0.16), loc=(0, y, zf + 0.05), mat=m["beam"], bev=0.025, jit=0.01, seed=seed + int(y * 10)))
    for i, x in enumerate(posts):
        if i in skip_posts:
            continue
        parts.append(box(f"{name}post{i}", (0.2, upper - 0.2, 0.14), loc=(x, STONE_H + upper / 2, zf + 0.04), mat=m["beam_v"], bev=0.025, jit=0.01, seed=seed + 20 + i))
        # clavijas de madera en las uniones
        for y in (STONE_H + 0.16, WH - 0.12):
            parts.append(cyl(f"{name}peg{i}{y}", 0.022, 0.04, loc=(x, y, zf + 0.14), rot=(math.pi / 2, 0, 0), mat=m["wood_dark"], seg=6, bev=0))
    for i in braces:
        x0, x1 = posts[i], posts[i + 1]
        w, h = x1 - x0 - 0.2, upper - 0.5
        ang = math.atan2(h, w)
        for s in (1, -1):
            parts.append(box(f"{name}brace{i}{s}", (math.hypot(w, h), 0.13, 0.1), loc=((x0 + x1) / 2, STONE_H + 0.26 + h / 2, zf + 0.03), rot=(0, 0, s * ang), mat=m["beam"], bev=0.02))
    if lintel:
        a, b, y = lintel
        parts.append(box(f"{name}lintel", (b - a, 0.18, 0.15), loc=((a + b) / 2, y, zf + 0.05), mat=m["beam"], bev=0.025))
        for x in (a + 0.1, b - 0.1):
            parts.append(box(f"{name}stub{x}", (0.2, WH - 0.12 - y, 0.14), loc=(x, (y + WH - 0.12) / 2, zf + 0.04), mat=m["beam_v"], bev=0.02))
    return parts


def build():
    m = palette()
    # Muro trasero: el poste 2 queda tras la chimenea
    back = group(wall(m, "b", braces=[3], skip_posts=(2,), seed=11), "back", loc=(-T / 2, 0, -H - T / 2))
    cull(back, (0, 0, -1), (0, -1, 0))
    # Muro izquierdo (girado): los postes 2 y 3 cruzarían la ventana-luna → dintel sobre ella
    # (en local x = -z_mundo - T/2; la ventana va de z≈0.1 a 2.5 → x local de -2.7 a -0.3)
    left = group(wall(m, "l", braces=[4], skip_posts=(1, 2), lintel=(-2.95, -0.1, 3.62), seed=23), "left", loc=(-H - T / 2, 0, -T / 2), rot=(0, math.pi / 2, 0))
    cull(left, (-1, 0, 0), (0, -1, 0))
    return [group([back, left], "TavernWalls")], 2048
