"""
Atril del grimorio. Origen: centro de la base a ras de suelo, frente a +Z.
El libro abierto queda a ~1.1 m inclinado 0.38 rad (igual que Grimoire.tsx).
Runas, chispas y velas los pinta React.
"""
import math

from lib.core import box, cyl, flat_quad, group, lathe, palette, sphere


def build():
    m = palette()
    parts = [
        box("base0", (0.82, 0.1, 0.82), loc=(0, 0.05, 0), mat=m["wood_dark"], bev=0.03, jit=0.004, seed=2),
        box("base1", (0.58, 0.09, 0.58), loc=(0, 0.145, 0), mat=m["lacquer_purple"], bev=0.025),
        box("base2", (0.36, 0.06, 0.36), loc=(0, 0.22, 0), mat=m["wood"], bev=0.02),
    ]
    # garras doradas en las esquinas
    for sx in (-1, 1):
        for sz in (-1, 1):
            parts.append(sphere(f"claw{sx}{sz}", 0.05, loc=(sx * 0.37, 0.04, sz * 0.37), scale=(1, 0.7, 1), mat=m["gold"], seg=8, rings=6))

    # columna torneada
    parts.append(
        lathe(
            "column",
            [(0.11, 0), (0.09, 0.04), (0.06, 0.1), (0.075, 0.2), (0.11, 0.26), (0.075, 0.32), (0.055, 0.46), (0.07, 0.56), (0.1, 0.6), (0.07, 0.66), (0.06, 0.74), (0.12, 0.8), (0.15, 0.84)],
            loc=(0, 0.25, 0),
            mat=m["wood"],
            seg=10,
            wobble=0.02,
            seed=5,
        )
    )
    for y in (0.51, 0.85):
        parts.append(cyl(f"band{y}", 0.085 if y < 0.6 else 0.13, 0.025, loc=(0, y, 0), mat=m["gold"], seg=10, bev=0.004))

    # tablero inclinado + libro (modelado en local, luego inclinado)
    top = [
        box("board", (0.82, 0.06, 0.58), loc=(0, 0, 0), mat=m["wood_dark"], bev=0.02),
        box("lip", (0.82, 0.06, 0.04), loc=(0, 0.05, 0.29), mat=m["wood"], bev=0.012),
        box("cover", (0.74, 0.035, 0.52), loc=(0, 0.048, 0), mat=m["leather"], bev=0.012),
        box("spine", (0.06, 0.05, 0.53), loc=(0, 0.06, 0), mat=m["leather_dark"], bev=0.015),
    ]
    for sx in (-1, 1):
        for sz in (-1, 1):
            top.append(box(f"cc{sx}{sz}", (0.07, 0.04, 0.07), loc=(sx * 0.35, 0.05, sz * 0.245), mat=m["gold"], bev=0.008))
        # bloque de páginas abombado + página superior curvada
        top.append(box(f"pages{sx}", (0.33, 0.04, 0.47), loc=(sx * 0.175, 0.08, 0), rot=(0, 0, -sx * 0.07), mat=m["paper_plain"], bev=0.012, taper=(0.96, 1.0)))
        top.append(flat_quad(f"page{sx}", 0.31, 0.45, loc=(sx * 0.17, 0.104, 0), rot=(-math.pi / 2, 0, 0), mat=m["paper_flat"], curl=0.025))
    top.append(box("ribbon", (0.03, 0.006, 0.2), loc=(0.03, 0.09, 0.33), rot=(0.4, 0, 0), mat=m["wax_red"], bev=0))
    parts.append(group(top, "top", loc=(0, 1.1, 0), rot=(0.38, 0, 0)))

    return [group(parts, "Lectern")], 1024
