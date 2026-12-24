"""
Cima de la isla (coordenadas del mundo): césped con canto de tierra, camino de
adoquines, escalones y rocas.
"""
import math
import random

from lib.core import box, catmull, group, mat_flat, mat_grass, mat_rock, mesh_from, orient, palette, rock

from assets._island import PATH, TOP, radius, scatter


def top_mesh(mat):
    seg, rings = 72, 12
    verts, faces = [(0.0, TOP, 0.0)], []
    rnd = random.Random(3)
    # anillos interiores (ligeras ondulaciones fuera de la casa)
    for k in range(1, rings + 1):
        f = k / rings
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = radius(a) * f * 0.97
            x, z = math.cos(a) * r, math.sin(a) * r
            house = abs(x) < 5 and abs(z) < 5
            y = TOP + (0 if house or k == rings else rnd.uniform(-0.04, 0.05))
            verts.append((x, y, z))
    # canto redondeado de tierra
    for dr, dy in ((1.0, -0.06), (1.03, -0.22), (1.02, -0.42), (0.99, -0.62)):
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = radius(a) * dr * (1 + rnd.uniform(-0.008, 0.008))
            verts.append((math.cos(a) * r, TOP + dy, math.sin(a) * r))
    total = rings + 4
    for i in range(seg):
        faces.append((0, 1 + (i + 1) % seg, 1 + i))
    for k in range(total - 1):
        a0, a1 = 1 + k * seg, 1 + (k + 1) * seg
        for i in range(seg):
            j = (i + 1) % seg
            faces.append((a0 + i, a0 + j, a1 + j, a1 + i))
    return orient(mesh_from("grass", verts, faces, mat, smooth_angle=35), (0, 1, 0))


def build():
    m = palette()
    grass = mat_grass()
    cobble = mat_rock("#5c5a62", moss=True, key="cobble")
    dirt = mat_flat("#2e2219", 0.3, key="dirt", edge=0.0, scale=4)
    parts = [top_mesh(grass)]

    # ── camino: franja de tierra + adoquines redondeados ──
    curve = catmull([p for p in PATH], 60)
    W = 1.5
    dv, df = [], []
    for k, (p, t) in enumerate(curve):
        side = (-t.z, 0, t.x)
        for s in (-1, 1):
            dv.append((p.x + side[0] * s * (W / 2 + 0.12), TOP + 0.012, p.z + side[2] * s * (W / 2 + 0.12)))
        if k:
            a = 2 * (k - 1)
            df.append((a, a + 1, a + 3, a + 2))
    parts.append(orient(mesh_from("dirt", dv, df, dirt, smooth_angle=60), (0, 1, 0)))
    rnd = random.Random(11)
    dist = 0.0
    last = curve[0][0]
    for p, t in curve:
        dist += (p - last).length
        last = p
        if dist < 0.2:
            continue
        dist = 0.0
        side = (-t.z, 0, t.x)
        for c in range(6):
            o = -W / 2 + 0.13 + c * (W - 0.26) / 5 + rnd.uniform(-0.04, 0.04)
            r = rnd.uniform(0.09, 0.125)
            parts.append(rock(f"cob{len(parts)}", r, loc=(p.x + side[0] * o, TOP + 0.03, p.z + side[2] * o), scale=(1, 0.38, 1), mat=cobble, seed=len(parts), jit=0.12))

    # ── escalones hacia la taberna ──
    for i in range(2):
        y, z = -0.15 - i * 0.18, 4.55 + i * 0.35
        for j, (x0, x1) in enumerate(((0.3, 0.95), (0.95, 1.55), (1.55, 2.1))):
            parts.append(box(f"step{i}{j}", (x1 - x0 - 0.03, 0.2, 0.4), loc=((x0 + x1) / 2, y, z), mat=m["rock"], bev=0.04, jit=0.015, seed=70 + i * 3 + j))

    # ── rocas sueltas ──
    for k, (x, z, r_) in enumerate(scatter(99, 22)):
        s = r_.uniform(0.18, 0.42)
        parts.append(rock(f"rock{k}", s, loc=(x, TOP + s * 0.2, z), scale=(1.3, 0.7, 1.0), mat=m["rock"], seed=200 + k, jit=0.25))
    # La hierba y las flores son instancias con viento: src/scene/diorama/Grass.tsx
    return [group(parts, "IslandTop")], 2048
