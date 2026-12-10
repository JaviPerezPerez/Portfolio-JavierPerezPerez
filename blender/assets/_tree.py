"""
Árbol estilo WoW: tronco torcido con raíces que se agarran al suelo, ramas que
llegan a cada copa y copas en "nubes" facetadas. Origen: base del tronco, y=0.
"""
import math
import random

import bmesh

from lib.core import mesh_obj, place, tube


def clump(name, r, loc, mat, seed, squash=0.8):
    rnd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    for v in bm.verts:
        v.co *= 1 + rnd.uniform(-0.1, 0.12)
    o = mesh_obj(name, bm, mat, 32)
    return place(o, loc, (0, rnd.uniform(0, 6.28), 0), (1.0, squash, 1.0))


def tree(bark, leaves, height, radius, bend, seed, n_clumps, spread, size):
    rnd = random.Random(seed)
    parts = []
    # tronco: polilínea con curva en S, más ancho en la base
    pts, radii = [], []
    steps = 9
    for i in range(steps + 1):
        t = i / steps
        x = math.sin(t * math.pi * 0.9) * bend * height * 0.35 + t * t * bend * height * 0.25
        z = math.sin(t * math.pi * 1.3 + seed) * 0.12
        pts.append((x, t * height, z))
        radii.append(radius * (1.45 - 0.75 * t) * (1.25 if i == 0 else 1))
    parts.append(tube("trunk", pts, radii, bark, seg=9, cap_start=False, wobble=0.08, seed=seed))
    tip = pts[-1]

    # raíces
    for k in range(5):
        a = k * 2 * math.pi / 5 + rnd.uniform(-0.3, 0.3)
        L = radius * rnd.uniform(2.2, 3.2)
        rp = [(math.cos(a) * radius * 0.4, 0.45 * radius * 1.6, math.sin(a) * radius * 0.4)]
        rp.append((math.cos(a) * L * 0.5, 0.12, math.sin(a) * L * 0.5))
        rp.append((math.cos(a) * L, -0.08, math.sin(a) * L))
        parts.append(tube(f"root{k}", rp, [radius * 0.5, radius * 0.3, 0.02], bark, seg=6, wobble=0.1, seed=seed + k))

    # copas alrededor de la punta + ramas hasta cada una
    cx, cy, cz = tip[0], tip[1] + size * 0.3, tip[2]
    for k in range(n_clumps):
        a = k * 2.39996 + rnd.uniform(-0.3, 0.3)  # ángulo áureo: reparto uniforme
        d = spread * math.sqrt((k + 0.5) / n_clumps)
        y = cy + rnd.uniform(-0.35, 0.6) * spread * (1 - d / spread * 0.6)
        p = (cx + math.cos(a) * d, y, cz + math.sin(a) * d)
        s = size * rnd.uniform(0.75, 1.15) * (1.15 - 0.3 * d / spread)
        parts.append(clump(f"clump{k}", s, p, leaves, seed * 31 + k))
        if d > spread * 0.35:
            # rama desde el tronco hacia la copa (queda medio escondida dentro)
            t0 = pts[-3]
            mid = ((t0[0] + p[0]) / 2, (t0[1] + p[1]) / 2 - 0.15, (t0[2] + p[2]) / 2)
            parts.append(tube(f"branch{k}", [t0, mid, p], [radius * 0.45, radius * 0.3, radius * 0.15], bark, seg=6, wobble=0.1, seed=seed + 50 + k))
    return parts
