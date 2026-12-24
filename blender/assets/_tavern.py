"""
Medidas compartidas de la taberna. Deben coincidir con ROOM en src/scene/layout.ts
(muro trasero en z = -H, muro izquierdo en x = -H, frente y derecha abiertos).
Todas las piezas se generan ya en coordenadas del mundo: los .glb se colocan en (0,0,0).
"""
import random

from lib.core import box

H = 4.0  # ROOM.half
T = 0.4  # ROOM.wallT
WH = 4.2  # ROOM.wallH
STONE_H = 1.5  # zócalo de piedra
LEN = H * 2 + T  # largo de cada muro


def stone_course(name, x0, x1, y0, y1, z, depth, mat, seed, row_h=0.3, min_l=0.42, max_l=0.8, gap=0.025, skip=None, bulge=0.03):
    """
    Hilada de sillares tallados a mano en el plano XY (frente a +Z) entre x0..x1 e y0..y1.
    `skip(x, y)` → True para dejar hueco (p. ej. la boca de la chimenea).
    """
    rnd = random.Random(seed)
    out = []
    rows = max(1, round((y1 - y0) / row_h))
    rh = (y1 - y0) / rows
    for r in range(rows):
        y = y0 + rh * (r + 0.5)
        x = x0 - rnd.uniform(0, max_l * 0.5) if r % 2 else x0
        while x < x1 - 0.05:
            ln = rnd.uniform(min_l, max_l)
            a, b = max(x, x0), min(x + ln, x1)
            cx = (a + b) / 2
            if b - a > 0.08 and not (skip and skip(cx, y)):
                out.append(
                    box(
                        f"{name}{len(out)}",
                        (b - a - gap, rh - gap, depth + rnd.uniform(-bulge, bulge)),
                        loc=(cx, y, z + rnd.uniform(-0.015, 0.015)),
                        mat=mat,
                        bev=0.035,
                        segs=1,
                        jit=0.012,
                        seed=seed * 1000 + len(out),
                    )
                )
            x += ln
    return out
