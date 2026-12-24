"""
Árboles de silueta orgánica: tronco retorcido con costillas, raíces que se agarran al suelo,
ramas que se bifurcan y copas en "almohadillas" repartidas a mano. Origen: base del tronco, y=0.

Cada árbol sale en dos nodos:
  "Trunk"  → tronco, ramas y raíces.
  "Canopy" → volumen oscuro interior de las copas. React siembra miles de hojas
             instanciadas sobre su superficie (src/scene/diorama/Foliage.tsx).
"""
import math
import random

import bmesh

from lib.core import catmull, group, mesh_obj, place, tube


def clump(name, r, loc, mat, seed, squash=0.8):
    rnd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    for v in bm.verts:
        v.co *= 1 + rnd.uniform(-0.12, 0.14)
        if v.co.z < 0:  # base más plana: las copas "descansan" en la rama
            v.co.z *= 0.55
    o = mesh_obj(name, bm, mat, 80)
    return place(o, loc, (0, rnd.uniform(0, 6.28), 0), (1.0, squash, 1.0))


def tree(bark, leaves, trunk_pts, radius, pads, seed, squash=0.7, samples=22):
    """
    trunk_pts: puntos de control del tronco. pads: [(centro, radio, t)] donde t (0..1) es
    la altura del tronco de la que nace la rama de esa copa.
    """
    rnd = random.Random(seed)
    curve = [p for p, _ in catmull(trunk_pts, samples)]
    radii = []
    for i in range(samples + 1):
        t = i / samples
        flare = 1 + 0.9 * max(0, 1 - t / 0.14) ** 2
        radii.append(radius * (1 - 0.78 * t) * flare * (1 + 0.07 * math.sin(i * 1.9 + seed)))
    wood = [tube("trunk", curve, radii, bark, seg=11, cap_start=False, wobble=0.1, seed=seed, smooth_angle=60)]

    for k in range(7):
        a = k * 2 * math.pi / 7 + rnd.uniform(-0.3, 0.3)
        L = radius * rnd.uniform(2.4, 4.2)
        ca, sa = math.cos(a), math.sin(a)
        pts = [p for p, _ in catmull([(ca * radius * 0.5, radius * 1.5, sa * radius * 0.5), (ca * radius * 1.3, radius * 0.5, sa * radius * 1.3), (ca * L * 0.7 + rnd.uniform(-0.1, 0.1), 0.06, sa * L * 0.7), (ca * L, -0.12, sa * L)], 7)]
        wood.append(tube(f"root{k}", pts, [radius * (0.42 - 0.05 * i) for i in range(8)], bark, seg=6, wobble=0.12, seed=seed + k, smooth_angle=60))

    canopy = []
    for k, (c, r, t) in enumerate(pads):
        start = curve[min(int(t * samples), samples - 1)]
        r0 = radii[min(int(t * samples), samples)] * 0.62
        end = (c[0], c[1] - r * squash * 0.35, c[2])
        mid1 = tuple(start[i] + (end[i] - start[i]) * 0.38 + (0.0 if i == 1 else rnd.uniform(-0.18, 0.18)) for i in range(3))
        mid2 = (start[0] + (end[0] - start[0]) * 0.72, end[1] - 0.12 + rnd.uniform(-0.08, 0.05), start[2] + (end[2] - start[2]) * 0.72)
        pts = [p for p, _ in catmull([start, mid1, mid2, end], 9)]
        wood.append(tube(f"branch{k}", pts, [r0 * (1 - 0.08 * i) for i in range(10)], bark, seg=7, wobble=0.1, seed=seed + 50 + k, smooth_angle=60))
        # ramitas que asoman entre la copa
        for j in range(3):
            a = rnd.uniform(0, 6.28)
            tip = (end[0] + math.cos(a) * r * 0.8, end[1] + r * rnd.uniform(0.05, 0.3), end[2] + math.sin(a) * r * 0.8)
            wood.append(tube(f"twig{k}{j}", [pts[-3], end, tip], [r0 * 0.35, r0 * 0.25, 0.012], bark, seg=5, seed=j))
        # cada almohadilla: un lóbulo central y varios alrededor (contorno festoneado)
        canopy.append(clump(f"pad{k}", r * 0.72, c, leaves, seed * 31 + k * 7, squash))
        lobes = 5
        for j in range(lobes):
            a = j * 2 * math.pi / lobes + rnd.uniform(-0.35, 0.35)
            d = r * rnd.uniform(0.5, 0.68)
            canopy.append(clump(f"pad{k}{j}", r * rnd.uniform(0.38, 0.52), (c[0] + math.cos(a) * d, c[1] + rnd.uniform(-0.16, 0.1) * r, c[2] + math.sin(a) * d), leaves, seed * 31 + k * 7 + j + 1, squash))
    return [group(wood, "Trunk"), group(canopy, "Canopy")]
