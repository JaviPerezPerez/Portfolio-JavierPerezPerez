"""
Roca colgante bajo la isla: estratos esculpidos en columnas y repisas, raíces y enredaderas
que cuelgan del borde, y rocas satélite con su propio césped y vetas de cristal.
Nodos: "IslandCliff" + "Float0..4" (origen en su centro: React los hace flotar).
"""
import math
import random

from lib.core import blades, catmull, group, mat_blade, mat_cliff, mat_flat, mat_rock, mat_wood, mesh_from, orient, rock, set_pivot, slab, tube

from assets._island import TOP, radius

BOTTOM = TOP - 6.8
FLOATS = ((-7.4, -3.6, 4.6, 0.95), (8.6, -3.2, -1.6, 0.85), (4.6, -5.6, 6.6, 0.7), (-9.2, -1.6, -1.2, 0.6), (9.0, -1.0, 4.4, 0.42))


def crag(a, t):
    """Radio relativo de la pared: masas grandes + columnas verticales + repisas."""
    mass = 0.1 * math.sin(a * 2 + 0.7) + 0.09 * math.sin(a * 5 + t * 2.2) + 0.05 * math.sin(a * 9 - t * 3)
    column = 0.055 * abs(math.sin(a * 11 + math.sin(t * 5)))
    return 1 + (mass - column) * min(t * 3, 1)


def build():
    rock_mat = mat_cliff(z_top=TOP, z_bottom=BOTTOM)
    bark = mat_wood("#33251c", "#140d09", "#5a4433", axis="Z", scale=9, key="root")
    leaf = mat_flat("#2f4522", 0.35, key="vine_leaf", edge=0.1, scale=5, var=0.35)
    crystal = mat_flat("#7fe6da", 0.2, key="crystal", edge=0.6)
    rnd = random.Random(77)
    seg, levels = 72, 22
    verts, faces = [], []
    for k in range(levels):
        t = k / (levels - 1)  # 0 arriba · 1 abajo
        y = TOP - 0.45 - t * (TOP - 0.45 - BOTTOM - 0.4)
        base = (1 - t) ** 0.8 * 0.97 + 0.05
        # estratos: escalones de alto irregular; el labio sobresale y debajo se mete
        ledge = (1.035, 0.985, 0.93, 0.955, 1.02, 0.94, 0.9)[k % 7] if k else 1.0
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = radius(a) * base * ledge * crag(a, t) * (1 + (rnd.uniform(-0.022, 0.022) if k else 0))
            verts.append((math.cos(a) * r, y + (0.16 * math.sin(a * 4 + k) + rnd.uniform(-0.05, 0.05) if 0 < k < levels - 1 else 0), math.sin(a) * r))
    for k in range(levels - 1):
        for i in range(seg):
            j = (i + 1) % seg
            a, b = k * seg, (k + 1) * seg
            faces.append((a + i, b + i, b + j, a + j))
    tip = len(verts)
    verts.append((0.4, BOTTOM - 0.5, -0.2))
    a = (levels - 1) * seg
    for i in range(seg):
        faces.append((a + i, tip, a + (i + 1) % seg))
    parts = [orient(mesh_from("cliff", verts, faces, rock_mat, smooth_angle=24), (0, -1, 0))]

    def wall_r(ang, t):
        return radius(ang) * ((1 - t) ** 0.8 * 0.97 + 0.05) * crag(ang, t)

    # agujas y lajas incrustadas en la pared
    for n in range(34):
        t = rnd.uniform(0.06, 0.8)
        a = rnd.uniform(0, 2 * math.pi)
        y = TOP - 0.45 - t * (TOP - 0.45 - BOTTOM)
        r = wall_r(a, t) * 0.97
        s = rnd.uniform(0.35, 0.8) * (1.25 - t)
        parts.append(rock(f"out{n}", s, loc=(math.cos(a) * r, y, math.sin(a) * r), scale=(1.15, rnd.uniform(0.7, 1.7), 1.0), mat=rock_mat, seed=n, jit=0.26))

    # raíces que salen de la tierra y cuelgan
    for n in range(26):
        a = rnd.uniform(0, 2 * math.pi)
        r = radius(a) * 0.985
        L = rnd.uniform(0.7, 2.6)
        w = rnd.uniform(-0.25, 0.25)
        pts = [p for p, _ in catmull([
            (math.cos(a) * r * 0.97, TOP - 0.35, math.sin(a) * r * 0.97),
            (math.cos(a) * r * 1.035, TOP - 0.6, math.sin(a) * r * 1.035),
            (math.cos(a + w * 0.1) * r * 1.0, TOP - 0.6 - L * 0.5, math.sin(a + w * 0.1) * r * 1.0),
            (math.cos(a + w * 0.2) * r * 0.97, TOP - 0.6 - L, math.sin(a + w * 0.2) * r * 0.97)], 8)]
        r0 = rnd.uniform(0.035, 0.085)
        parts.append(tube(f"root{n}", pts, [r0 * (1 - 0.105 * i) for i in range(9)], bark, seg=5, wobble=0.15, seed=n))

    # enredaderas: tallo fino con hojas alternas, en grupos
    for g in range(11):
        a0 = rnd.uniform(0, 2 * math.pi)
        for q in range(rnd.randint(2, 4)):
            a = a0 + q * 0.045 + rnd.uniform(-0.01, 0.01)
            r = radius(a) * 1.04
            L = rnd.uniform(0.8, 2.4)
            sway = rnd.uniform(-0.05, 0.05)
            pts = [p for p, _ in catmull([(math.cos(a) * r * 0.95, TOP - 0.02, math.sin(a) * r * 0.95), (math.cos(a) * r * 1.01, TOP - 0.2, math.sin(a) * r * 1.01), (math.cos(a + sway) * r * 1.02, TOP - 0.2 - L * 0.5, math.sin(a + sway) * r * 1.02), (math.cos(a) * r, TOP - 0.2 - L, math.sin(a) * r)], 12)]
            parts.append(tube(f"vine{g}{q}", pts, [0.014] * 13, leaf, seg=3))
            for i in range(1, 13):
                p = pts[i]
                s = rnd.uniform(0.07, 0.13) * (1.15 - i * 0.045)
                side = 1 if i % 2 else -1
                l = slab(f"leaf{g}{q}{i}", [(0, 0), (s * 0.55, s * 0.5), (0, s * 1.5), (-s * 0.55, s * 0.5)], 0.008, mat=leaf, bev=0)
                parts.append(group([l], f"leafg{g}{q}{i}", loc=(p[0], p[1], p[2]), rot=(0, math.pi / 2 - a + side * 0.7, 0)))
    cliff = group(parts, "IslandCliff")

    nodes = [cliff]
    sat = mat_rock("#57535c", key="float_rock", moss=True)
    grass = mat_flat("#33491f", 0.3, key="float_grass", edge=0.1, scale=4)
    blade = mat_blade("#26381a", "#5f7434", -0.2, 0.6, key="float_blade")
    for n, (x, y, z, s) in enumerate(FLOATS):
        r2 = random.Random(900 + n)
        fp = [
            rock(f"f{n}", s, loc=(0, -s * 0.3, 0), scale=(1.25, 1.0, 1.1), mat=sat, seed=300 + n, subdiv=2, jit=0.16),
            rock(f"f{n}b", s * 0.62, loc=(s * 0.15, -s * 1.05, -s * 0.1), scale=(0.95, 1.2, 0.9), mat=sat, seed=310 + n, subdiv=2, jit=0.16),
            rock(f"f{n}c", s * 0.3, loc=(-s * 0.1, -s * 1.9, s * 0.1), scale=(0.8, 1.4, 0.8), mat=sat, seed=320 + n, jit=0.2),
            rock(f"f{n}g", s * 0.98, loc=(0, s * 0.42, 0), scale=(1.12, 0.24, 1.0), mat=grass, seed=330 + n, subdiv=2, jit=0.08),
        ]
        items = [((math.cos(q) * d, s * 0.55, math.sin(q) * d), r2.uniform(0.14, 0.32), 0.022, r2.uniform(0, 6.28), 0.35) for q, d in ((r2.uniform(0, 6.28), r2.uniform(0, s * 0.75)) for _ in range(34))]
        fp.append(blades(f"f{n}t", items, blade))
        # vetas de cristal: la luz inferior de cada roca
        for q in range(4):
            a = r2.uniform(0, 6.28)
            c = slab(f"cr{n}{q}", [(-0.05, 0), (0.05, 0), (0.035, -0.2), (0, -0.34), (-0.035, -0.2)], 0.07, mat=crystal, bev=0)
            fp.append(group([c], f"crg{n}{q}", loc=(math.cos(a) * s * 0.55, -s * r2.uniform(0.95, 1.3), math.sin(a) * s * 0.5), rot=(0, a, 0)))
        g = group(fp, f"Float{n}")
        g.data.transform(__import__("mathutils").Matrix.Translation((x, -z, y)))
        nodes.append(set_pivot(g, (x, y, z)))
    return nodes, 2048
