"""
Cima de la isla (coordenadas del mundo): césped con canto de tierra, camino de
adoquines, escalones, rocas, matas de hierba y flores.
"""
import math
import random

from lib.core import blades, box, catmull, group, mat_blade, mat_flat, mat_grass, mat_rock, mesh_from, orient, palette, rock

from assets._island import PATH, TOP, radius, scatter


def top_mesh(mat):
    seg, rings = 56, 9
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
            y = TOP + (0 if house or k == rings else rnd.uniform(-0.03, 0.04))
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
    cobble = mat_rock("#8e867c", moss=False, key="cobble")
    dirt = mat_flat("#5a4230", 0.25, key="dirt", edge=0.0, scale=4)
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
    for k, (x, z, r_) in enumerate(scatter(99, 16)):
        s = r_.uniform(0.18, 0.42)
        parts.append(rock(f"rock{k}", s, loc=(x, TOP + s * 0.2, z), scale=(1.3, 0.7, 1.0), mat=m["rock"], seed=200 + k, jit=0.25))
        # matita al pie de cada roca
    # ── matas de hierba y flores (una sola malla de briznas) ──
    items = []
    for x, z, r_ in scatter(7, 170, margin=1.1):
        s = r_.uniform(0.6, 1.4)
        for b in range(7):
            ay = r_.uniform(0, 6.28)
            d = r_.uniform(0, 0.12) * s
            items.append(((x + math.cos(ay) * d, TOP - 0.02, z + math.sin(ay) * d), r_.uniform(0.25, 0.5) * s, 0.035 * s, ay, r_.uniform(0.15, 0.45)))
    # matas pegadas a la casa y a las rocas: rompen las líneas rectas
    rnd = random.Random(21)
    for _ in range(70):
        side = rnd.choice(((1, 0), (0, 1)))
        t = rnd.uniform(-4.4, 4.6)
        x, z = (4.62, t) if side == (1, 0) else (t, 4.62)
        if 0.2 < x < 2.2 and z > 4:  # escalones
            continue
        for b in range(5):
            ay = rnd.uniform(0, 6.28)
            items.append(((x + rnd.uniform(-0.12, 0.12), TOP - 0.02, z + rnd.uniform(-0.12, 0.12)), rnd.uniform(0.2, 0.4), 0.03, ay, rnd.uniform(0.2, 0.5)))
    parts.append(blades("tufts", items, mat_blade(z0=TOP - 0.02, z1=TOP + 0.5)))

    petals = [mat_flat(c, 0.1, key=f"petal{c}", edge=0.2) for c in ("#f2a7c8", "#ffd86b", "#c9a3ff", "#f4f0e8")]
    stems = []
    for k, (x, z, r_) in enumerate(scatter(55, 70, margin=1.0)):
        h = r_.uniform(0.16, 0.28)
        stems.append(((x, TOP - 0.01, z), h, 0.012, r_.uniform(0, 6.28), 0.1))
        parts.append(rock(f"fl{k}", 0.055, loc=(x, TOP + h, z), scale=(1, 0.6, 1), mat=petals[k % 4], seed=k, subdiv=1, jit=0.25))
    parts.append(blades("stems", stems, mat_blade("#3a6a20", "#5a9432", TOP, TOP + 0.3, key="stem")))

    return [group(parts, "IslandTop")], 2048
