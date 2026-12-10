"""Roca colgante bajo la isla, con estratos y salientes, más las rocas flotantes (mundo)."""
import math
import random

from lib.core import group, mat_cliff, mesh_from, orient, rock

from assets._island import TOP, radius

BOTTOM = TOP - 6.4


def build():
    rock_mat = mat_cliff(z_top=TOP, z_bottom=BOTTOM)
    rnd = random.Random(77)
    seg, levels = 44, 13
    verts, faces = [], []
    for k in range(levels):
        t = k / (levels - 1)  # 0 arriba · 1 abajo
        y = TOP - 0.45 - t * (TOP - 0.45 - BOTTOM - 0.4)
        base = (1 - t) ** 0.75 * 0.97 + 0.06
        # repisas: cada pocos niveles el perfil se mete de golpe (estratos)
        ledge = 1.0 if k % 3 else 0.93
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = radius(a) * base * ledge * (1 + (rnd.uniform(-0.07, 0.07) if 0 < k else 0))
            verts.append((math.cos(a) * r, y + (rnd.uniform(-0.12, 0.12) if 0 < k < levels - 1 else 0), math.sin(a) * r))
    for k in range(levels - 1):
        for i in range(seg):
            j = (i + 1) % seg
            a, b = k * seg, (k + 1) * seg
            faces.append((a + i, b + i, b + j, a + j))
    tip = len(verts)
    verts.append((0.4, BOTTOM - 0.3, -0.2))
    a = (levels - 1) * seg
    for i in range(seg):
        faces.append((a + i, tip, a + (i + 1) % seg))
    parts = [orient(mesh_from("cliff", verts, faces, rock_mat, smooth_angle=18), (0, -1, 0))]

    # salientes de roca incrustados en la pared
    for n in range(26):
        t = rnd.uniform(0.08, 0.75)
        a = rnd.uniform(0, 2 * math.pi)
        y = TOP - 0.45 - t * (TOP - 0.45 - BOTTOM)
        r = radius(a) * ((1 - t) ** 0.75 * 0.97 + 0.06)
        s = rnd.uniform(0.35, 0.85) * (1.2 - t)
        parts.append(rock(f"out{n}", s, loc=(math.cos(a) * r, y, math.sin(a) * r), scale=(1.3, 0.8, 1.1), mat=rock_mat, seed=n, jit=0.3))

    # rocas flotantes (mismas posiciones que antes)
    for n, (x, y, z, s) in enumerate(((-6.5, -5.2, 3.5, 0.75), (7.2, -4.2, -2.5, 0.55), (3.5, -6.8, 6.2, 0.45))):
        parts.append(rock(f"float{n}", s, loc=(x, y, z), scale=(1.2, 0.9, 1.0), mat=rock_mat, seed=300 + n, jit=0.3))
        parts.append(rock(f"floatb{n}", s * 0.45, loc=(x + s * 0.3, y - s * 0.6, z - s * 0.2), mat=rock_mat, seed=310 + n, jit=0.3))

    return [group(parts, "IslandCliff")], 2048
