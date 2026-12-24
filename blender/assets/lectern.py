"""
Atril del grimorio. Origen: centro de la base a ras de suelo, frente a +Z.
El libro abierto queda a ~1.1 m inclinado 0.38 rad (igual que BOOK en Grimoire.tsx).
Las dos páginas ilustradas, el círculo rúnico y las velas los pone React; aquí, los
candelabros de hierro (platillo a CANDLES[i].y, igual que en Grimoire.tsx).
"""
import math

from lib.core import box, catmull, cyl, group, lathe, palette, sphere, torus, tube

PI = math.pi
CANDLES = ((-0.66, 0.98, 0.12), (0.66, 0.8, 0.12))


def page_y(u):
    """Altura del pliego según la distancia al lomo (0..1): sube rápido, se comba y cae al borde."""
    return 0.052 * math.sin(PI * min(u * 1.12, 1) ** 0.55) + 0.034 * (1 - u)


def candlestick(m, name, x, h, z):
    parts = []
    for k in range(3):  # trípode de garras
        a = k * 2 * PI / 3 + 0.5
        leg = [p for p, _ in catmull([(0, 0.2, 0), (math.cos(a) * 0.08, 0.15, math.sin(a) * 0.08), (math.cos(a) * 0.15, 0.05, math.sin(a) * 0.15), (math.cos(a) * 0.2, 0.015, math.sin(a) * 0.2)], 8)]
        parts.append(tube(f"{name}leg{k}", leg, [0.02, 0.019, 0.018, 0.016, 0.015, 0.014, 0.014, 0.016, 0.02], m["iron"], seg=6))
    parts.append(lathe(f"{name}shaft", [(0.03, 0.17), (0.036, 0.2), (0.018, 0.24), (0.014, h * 0.45), (0.034, h * 0.5), (0.014, h * 0.55), (0.013, h - 0.1), (0.03, h - 0.06), (0.05, h - 0.03), (0.1, h - 0.012), (0.105, h)], mat=m["iron"], seg=12))
    parts.append(torus(f"{name}knob", 0.028, 0.012, loc=(0, h * 0.5, 0), mat=m["gold"], seg=12, rseg=6))
    parts.append(torus(f"{name}rim", 0.104, 0.007, loc=(0, h, 0), mat=m["gold"], seg=18, rseg=5))
    # zarcillos forjados bajo el platillo
    for k in range(4):
        a = k * PI / 2
        c = [(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((0.016, h - 0.22), (0.05, h - 0.2), (0.075, h - 0.14), (0.06, h - 0.09), (0.04, h - 0.11))]
        parts.append(tube(f"{name}curl{k}", [p for p, _ in catmull(c, 9)], [0.007] * 10, m["iron"], seg=5))
    # cera derramada sobre el platillo
    parts.append(lathe(f"{name}wax", [(0.085, h - 0.002), (0.075, h + 0.012), (0.05, h + 0.02)], mat=m["wax"], seg=12, wobble=0.14, seed=int(h * 100)))
    for k in range(3):
        a = k * 2.2 + h
        parts.append(tube(f"{name}drip{k}", [(math.cos(a) * 0.08, h + 0.01, math.sin(a) * 0.08), (math.cos(a) * 0.112, h, math.sin(a) * 0.112), (math.cos(a) * 0.114, h - 0.05 - k * 0.02, math.sin(a) * 0.114)], [0.014, 0.012, 0.009], m["wax"], seg=6))
    return group(parts, name, loc=(x, 0, z))


def build():
    from lib.core import mat_flat

    m = palette()
    m["wax"] = mat_flat("#b7a37c", 0.12, key="wax", edge=0.3, rough=0.45, scale=20)
    parts = [
        lathe("base0", [(0.43, 0), (0.43, 0.07), (0.39, 0.1)], mat=m["wood_dark"], seg=8),
        lathe("base1", [(0.31, 0.1), (0.31, 0.15), (0.26, 0.19)], mat=m["lacquer_purple"], seg=8),
        torus("basering", 0.33, 0.012, loc=(0, 0.11, 0), mat=m["gold"], seg=8, rseg=5),
        lathe("base2", [(0.2, 0.19), (0.18, 0.24), (0.12, 0.26)], mat=m["wood"], seg=12),
    ]
    for k in range(4):  # garras
        a = k * PI / 2 + PI / 8
        parts.append(sphere(f"claw{k}", 0.05, loc=(math.cos(a) * 0.4, 0.035, math.sin(a) * 0.4), scale=(1, 0.7, 1), mat=m["gold"], seg=8, rings=6))
    parts.append(lathe("column", [(0.11, 0), (0.09, 0.04), (0.06, 0.1), (0.075, 0.2), (0.11, 0.26), (0.075, 0.32), (0.055, 0.46), (0.07, 0.56), (0.1, 0.6), (0.07, 0.66), (0.06, 0.74), (0.12, 0.8), (0.15, 0.84)], loc=(0, 0.25, 0), mat=m["wood"], seg=14, wobble=0.012, seed=5))
    # enredadera de bronce que sube por la columna
    helix = [(math.cos(t * 0.55) * (0.1 + 0.015 * math.sin(t)), 0.3 + t * 0.027, math.sin(t * 0.55) * (0.1 + 0.015 * math.sin(t))) for t in range(28)]
    parts.append(tube("helix", helix, [0.009] * 28, m["gold"], seg=5))
    for y, r in ((0.51, 0.085), (0.85, 0.105)):
        parts.append(torus(f"band{y}", r, 0.014, loc=(0, y, 0), mat=m["gold"], seg=16, rseg=6))

    # ── tablero + libro (modelado en local, luego inclinado) ──
    top = [
        box("board", (0.86, 0.05, 0.6), loc=(0, 0, 0), mat=m["wood_dark"], bev=0.02),
        box("lip", (0.86, 0.06, 0.035), loc=(0, 0.045, 0.3), mat=m["wood"], bev=0.012),
        box("cover", (0.78, 0.022, 0.54), loc=(0, 0.036, 0), mat=m["leather"], bev=0.009),
        cyl("spine", 0.035, 0.55, loc=(0, 0.034, 0), rot=(PI / 2, 0, 0), mat=m["leather_dark"], seg=10, bev=0.006),
    ]
    for z in (-0.2, -0.07, 0.07, 0.2):
        top.append(torus(f"rib{z}", 0.036, 0.007, loc=(0, 0.034, z), rot=(PI / 2, 0, 0), mat=m["gold"], seg=12, rseg=5))
    for sx in (-1, 1):
        for sz in (-1, 1):
            # cantonera calada: escuadra con bola
            top.append(box(f"ca{sx}{sz}", (0.11, 0.03, 0.026), loc=(sx * 0.34, 0.037, sz * 0.262), mat=m["gold"], bev=0.006))
            top.append(box(f"cb{sx}{sz}", (0.026, 0.03, 0.11), loc=(sx * 0.382, 0.037, sz * 0.22), mat=m["gold"], bev=0.006))
            top.append(sphere(f"cs{sx}{sz}", 0.018, loc=(sx * 0.382, 0.052, sz * 0.262), mat=m["gold"], seg=8, rings=5))
        # bloque de hojas con la comba real del pliego
        n = 10
        verts, faces = [], []
        for i in range(n + 1):
            u = i / n
            x = sx * (0.006 + 0.345 * u)
            for z in (-0.245, 0.245):
                verts += [(x, 0.047, z), (x, 0.052 + page_y(u), z)]
        for i in range(n):
            a = i * 4
            b = a + 4
            faces += [(a + 1, b + 1, b + 3, a + 3), (a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3)]
        e = n * 4
        faces.append((e, e + 1, e + 3, e + 2))
        from lib.core import mesh_from

        top.append(mesh_from(f"pages{sx}", verts, faces, m["paper_edge"], 40))
        # cierre metálico que cuelga abierto
        top.append(box(f"clasp{sx}", (0.05, 0.012, 0.04), loc=(sx * 0.41, 0.035, 0.0), mat=m["gold"], bev=0.004))
    ribbon = [p for p, _ in catmull([(0.03, 0.09, 0.2), (0.035, 0.075, 0.27), (0.03, 0.05, 0.335), (0.045, -0.05, 0.35), (0.03, -0.16, 0.345)], 10)]
    top.append(tube("ribbon", ribbon, [0.011] * 11, m["wax_red"], seg=4))
    parts.append(group(top, "top", loc=(0, 1.1, 0), rot=(0.38, 0, 0)))
    for i, (x, h, z) in enumerate(CANDLES):
        parts.append(candlestick(m, f"cs{i}", x, h, z))

    return [group(parts, "Lectern")], 2048
