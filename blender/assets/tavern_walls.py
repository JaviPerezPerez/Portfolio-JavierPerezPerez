"""
Muros de la taberna: zócalo de sillares con musgo + entramado oriental de ébano
con celosía (kumiko) sobre enlucido envejecido.
Muro trasero (z = -H) y muro izquierdo (x = -H), cara interior visible.
"""
import math

from lib.core import box, cull, cyl, group, mat_rock, palette

from assets._tavern import LEN, STONE_H, T, WH, stone_course, H


def lattice(m, name, x0, x1, y0, y1, z, cols=4, rows=5):
    """Celosía de listones finos: rejilla abierta con el cuadro central libre (como una puerta shoji)."""
    parts = []
    w, h = x1 - x0, y1 - y0
    for y in (y0 + 0.03, y1 - 0.03):
        parts.append(box(f"{name}h{y}", (w, 0.06, 0.05), loc=((x0 + x1) / 2, y, z), mat=m["ebony"], bev=0.01, segs=1))
    for x in (x0 + 0.03, x1 - 0.03):
        parts.append(box(f"{name}v{x}", (0.06, h, 0.05), loc=(x, (y0 + y1) / 2, z), mat=m["ebony"], bev=0.01, segs=1))
    for i in range(1, cols):
        parts.append(box(f"{name}c{i}", (0.026, h - 0.08, 0.03), loc=(x0 + w * i / cols, (y0 + y1) / 2, z), mat=m["beam_v"], bev=0.005, segs=1))
    for j in range(1, rows):
        parts.append(box(f"{name}r{j}", (w - 0.08, 0.026, 0.034), loc=((x0 + x1) / 2, y0 + h * j / rows, z), mat=m["beam"], bev=0.005, segs=1))
    # rombos en las esquinas
    for sx in (0, 1):
        for sy in (0, 1):
            cx = x0 + w * (0.5 / cols if sx == 0 else 1 - 0.5 / cols)
            cy = y0 + h * (0.5 / rows if sy == 0 else 1 - 0.5 / rows)
            parts.append(box(f"{name}d{sx}{sy}", (0.13, 0.13, 0.028), loc=(cx, cy, z), rot=(0, 0, math.pi / 4), mat=m["beam"], bev=0.006, segs=1))
    return parts


def wall(m, name, panels, skip_posts=(), lintel=None, seed=1):
    """Muro en local: a lo largo de X (-LEN/2..LEN/2), cara interior hacia +Z, centro del grosor en z=0."""
    parts = []
    # zócalo: mortero detrás + sillares de grosor completo, con relieve irregular
    parts.append(box(f"{name}mortar", (LEN, STONE_H, T + 0.02), loc=(0, STONE_H / 2, 0.02), mat=m["mortar"], bev=0))
    parts += stone_course(f"{name}st", -LEN / 2, LEN / 2, 0.0, STONE_H, 0.06, T + 0.1, m["rock_wall"], seed=seed, bulge=0.05)
    parts.append(box(f"{name}ledge", (LEN, 0.1, T + 0.2), loc=(0, STONE_H + 0.03, 0.08), mat=m["beam"], bev=0.03, jit=0.008, seed=seed + 5))

    upper = WH - STONE_H
    parts.append(box(f"{name}plaster", (LEN, upper, T), loc=(0, STONE_H + upper / 2, 0), mat=m["plaster"], bev=0.02, jit=0.01, seed=seed + 7))

    n = round(LEN / 1.6)
    posts = [-LEN / 2 + i * LEN / n for i in range(n + 1)]
    zf = T / 2
    for y, h in ((STONE_H + 0.16, 0.2), (WH - 0.12, 0.26)):
        parts.append(box(f"{name}beam{y}", (LEN + 0.1, h, 0.18), loc=(0, y, zf + 0.05), mat=m["ebony"], bev=0.03, jit=0.008, seed=seed + int(y * 10)))
    # friso bajo la viga alta
    parts.append(box(f"{name}frieze", (LEN, 0.05, 0.1), loc=(0, WH - 0.42, zf + 0.03), mat=m["lacquer"], bev=0.01))
    for i, x in enumerate(posts):
        if i in skip_posts:
            continue
        parts.append(box(f"{name}post{i}", (0.2, upper - 0.2, 0.16), loc=(x, STONE_H + upper / 2, zf + 0.04), mat=m["beam_v"], bev=0.03, jit=0.008, seed=seed + 20 + i))
        # herrajes de bronce en las uniones
        for y in (STONE_H + 0.16, WH - 0.12):
            parts.append(box(f"{name}plate{i}{y}", (0.24, 0.12, 0.03), loc=(x, y, zf + 0.145), mat=m["gold"], bev=0.008, segs=1))
            parts.append(cyl(f"{name}peg{i}{y}", 0.028, 0.03, loc=(x, y, zf + 0.17), rot=(math.pi / 2, 0, 0), mat=m["iron"], seg=6, bev=0))
    for i in panels:
        parts += lattice(m, f"{name}lat{i}", posts[i] + 0.12, posts[i + 1] - 0.12, STONE_H + 0.28, WH - 0.46, zf + 0.025)
    if lintel:
        a, b, y = lintel
        parts.append(box(f"{name}lintel", (b - a, 0.18, 0.15), loc=((a + b) / 2, y, zf + 0.05), mat=m["ebony"], bev=0.025))
        for x in (a + 0.1, b - 0.1):
            parts.append(box(f"{name}stub{x}", (0.2, WH - 0.12 - y, 0.14), loc=(x, (y + WH - 0.12) / 2, zf + 0.04), mat=m["beam_v"], bev=0.02))
    return parts


def build():
    m = palette()
    m["rock_wall"] = mat_rock("#514e58", key="rock_wall", moss_z=(0.0, 0.75), var=0.32)
    # Muro trasero: el poste 2 queda tras la chimenea
    back = group(wall(m, "b", panels=[0, 3, 4], skip_posts=(2,), seed=11), "back", loc=(-T / 2, 0, -H - T / 2))
    cull(back, (0, 0, -1), (0, -1, 0))
    # Muro izquierdo (girado): los postes 2 y 3 cruzarían la ventana-luna → dintel sobre ella
    # (en local x = -z_mundo - T/2; la ventana va de z≈0.1 a 2.5 → x local de -2.7 a -0.3)
    left = group(wall(m, "l", panels=[2, 3, 4], skip_posts=(1, 2), lintel=(-2.95, -0.1, 3.62), seed=23), "left", loc=(-H - T / 2, 0, -T / 2), rot=(0, math.pi / 2, 0))
    cull(left, (-1, 0, 0), (0, -1, 0))
    return [group([back, left], "TavernWalls")], 2048
