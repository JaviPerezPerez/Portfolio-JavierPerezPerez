"""
Detalles de la taberna (coordenadas del mundo):
remates de tejas pandaren, pilares lacados, chimenea de sillares, marco de la
ventana-luna y brazos de los farolillos.
Fuego, cristal, luces, estandartes y farolillos siguen en React (se animan o brillan).
"""
import math
import random

from lib.core import box, catmull, cull, cyl, group, lathe, mat_rock, mesh_from, orient, palette, sphere, torus, tube

from assets._tavern import LEN, H, T, WH, stone_course

PI = math.pi


def horn(m, s, name):
    """Punta de alero curvada hacia arriba (tubo que se afila) con perla de bronce. Local: nace en el origen."""
    pts = [p for p, _ in catmull([(0, 0, 0), (s * 0.3, 0.05, 0), (s * 0.58, 0.24, 0), (s * 0.72, 0.56, 0), (s * 0.68, 0.8, 0)], 9)]
    parts = [tube(f"{name}h", pts, [0.13 - 0.0125 * i for i in range(10)], m["tile"], seg=8, wobble=0.04, seed=len(name))]
    parts.append(sphere(f"{name}pearl", 0.055, loc=(s * 0.68, 0.84, 0), mat=m["gold"], seg=10, rings=6))
    return parts


def eave_lift(x, L):
    """El alero no es recto: sube hacia las esquinas (perfil de tejado oriental)."""
    return 0.26 * abs(x / (L / 2)) ** 3.2


def coping(m, name):
    """
    Remate de tejas sobre un muro (local: a lo largo de X, centrado en z=0, base en y=WH).
    Faldón cóncavo de tejas sueltas solapadas, cada una con su giro, tamaño y tono.
    """
    L = LEN
    rnd = random.Random(len(name) * 97 + ord(name[-1]))
    parts = [box(f"{name}eave", (L + 0.3, 0.16, T + 0.4), loc=(0, WH + 0.08, 0), mat=m["ebony"], bev=0.03)]
    # canecillos con punta de bronce bajo el alero
    k = 0
    x = -L / 2
    while x <= L / 2 + 0.01:
        for s in (1, -1):
            parts.append(box(f"{name}raft{k}{s}", (0.09, 0.1, 0.3), loc=(x, WH - 0.01, s * (T / 2 + 0.24)), mat=m["lacquer"], bev=0.015, segs=1))
            parts.append(box(f"{name}rtip{k}{s}", (0.1, 0.11, 0.025), loc=(x, WH - 0.01, s * (T / 2 + 0.395)), mat=m["gold"], bev=0.008, segs=1))
        x += 0.6
        k += 1

    # perfil del faldón: (distancia al eje, altura) de cumbrera a alero, cóncavo
    ridge_y = WH + 0.72
    prof = [(0.05, 0.0), (0.24, -0.19), (0.46, -0.34), (0.72, -0.44)]
    half = L / 2 + 0.32
    n = int(half * 2 / 0.2)
    for s in (1, -1):
        # tablero oscuro bajo las tejas (sigue la curva del alero)
        verts, faces = [], []
        cols = 24
        for i in range(cols + 1):
            xi = -half + 2 * half * i / cols
            for d, y in prof:
                verts.append((xi, ridge_y + y - 0.05 + eave_lift(xi, L) * d / 0.72, s * d))
        q = len(prof)
        for i in range(cols):
            for j in range(q - 1):
                a = i * q + j
                faces.append((a, a + 1, a + q + 1, a + q))
        parts.append(orient(mesh_from(f"{name}deck{s}", verts, faces, m["tile_dark"], 60), (0, 1, s * 0.6)))
        # canto del alero
        edge = [(-half + 2 * half * i / cols, ridge_y - 0.52 + eave_lift(-half + 2 * half * i / cols, L), s * 0.71) for i in range(cols + 1)]
        parts.append(tube(f"{name}lip{s}", edge, [0.045] * (cols + 1), m["ebony"], seg=5))
        for i in range(n):
            xi = -half + (i + 0.5) * 2 * half / n
            lift = eave_lift(xi, L)
            for j in range(q - 1):
                (d0, y0), (d1, y1) = prof[j], prof[j + 1]
                y0, y1 = ridge_y + y0 + lift * d0 / 0.72, ridge_y + y1 + lift * d1 / 0.72
                over = 1.2 + rnd.uniform(0, 0.14)
                dx = rnd.uniform(-0.014, 0.014)
                p0 = (xi, y0 + 0.012, s * d0)
                p1 = (xi + dx, y0 + (y1 - y0) * over + 0.035, s * (d0 + (d1 - d0) * over))
                r = 0.074 + rnd.uniform(-0.005, 0.007)
                # más ancha abajo: el escalón entre tejas se ve de lejos
                parts.append(tube(f"{name}t{s}{i}{j}", [p0, p1], [r * 0.8, r * 1.12], m["tile"], seg=7, cap_start=False))
            if i % 2 == 0:  # disco de remate en el alero
                d, y = prof[-1]
                parts.append(cyl(f"{name}cap{s}{i}", 0.07, 0.03, loc=(xi, ridge_y + y + lift + 0.0, s * (d + 0.1)), rot=(PI / 2, 0, 0), mat=m["gold"] if i % 6 == 0 else m["tile_dark"], seg=8, bev=0))
    # cumbrera: caballete que también se comba, con aros
    steps = 14
    rp = [(-half + 2 * half * i / steps, ridge_y + 0.06 + 0.1 * abs(2 * i / steps - 1) ** 3, 0) for i in range(steps + 1)]
    parts.append(tube(f"{name}ridge", rp, [0.12] * (steps + 1), m["tile"], seg=10, wobble=0.03, seed=5))
    for i in range(1, steps, 2):
        parts.append(torus(f"{name}ring{i}", 0.125, 0.022, loc=rp[i], rot=(0, 0, PI / 2), mat=m["tile_dark"], seg=12, rseg=5))
    for s in (1, -1):
        parts.append(cyl(f"{name}ridgecap{s}", 0.16, 0.09, loc=(s * half, ridge_y + 0.16, 0), rot=(0, 0, PI / 2), mat=m["gold"], seg=10, bev=0.01))
        parts.append(group(horn(m, s, f"{name}{s}"), f"{name}horn{s}", loc=(s * half, ridge_y + 0.1, 0)))
    return parts


def pillar(m, name):
    parts = [
        box(f"{name}plinth", (0.78, 0.42, 0.78), loc=(0, 0.21, 0), mat=m["rock"], bev=0.05, jit=0.015, seed=len(name)),
        box(f"{name}plinth2", (0.62, 0.1, 0.62), loc=(0, 0.47, 0), mat=m["rock_warm"], bev=0.03),
    ]
    prof = []
    for i in range(9):
        t = i / 8
        prof.append((0.3 - 0.05 * t + 0.02 * math.sin(PI * t), 0.52 + t * (WH - 0.55)))
    parts.append(lathe(f"{name}shaft", prof, mat=m["lacquer"], seg=8, wobble=0.01, seed=len(name)))
    for y in (0.62, WH - 0.25):
        parts.append(torus(f"{name}band{y}", 0.3 if y < 1 else 0.27, 0.045, loc=(0, y, 0), mat=m["gold"], seg=16, rseg=6))
    parts.append(box(f"{name}cap", (0.82, 0.26, 0.82), loc=(0, WH + 0.02, 0), mat=m["ebony"], bev=0.04, taper=(1.12, 1.12)))
    parts.append(box(f"{name}capgold", (0.94, 0.06, 0.94), loc=(0, WH + 0.17, 0), mat=m["gold"], bev=0.02))
    return parts


def fireplace(m):
    """Local: centro de la base contra el muro trasero, frente a +Z (se coloca en (-1.4, 0, -H-0.1))."""
    parts = []
    mouth = lambda x, y: abs(x) < 0.68 and y < 1.42  # noqa: E731

    # pecho de sillares hasta por encima del tejado
    parts.append(box("fpcore", (2.2, WH + 0.5, 0.45), loc=(0, (WH + 0.5) / 2, 0.08), mat=m["mortar"], bev=0))
    parts += stone_course("fp", -1.15, 1.15, 0.0, WH + 0.6, 0.12, 0.5, m["rock_warm"], seed=31, row_h=0.32, min_l=0.38, max_l=0.7, skip=mouth, bulge=0.06)
    # caperuza de la chimenea
    parts.append(box("fptop", (2.4, 0.18, 0.75), loc=(0, WH + 0.68, 0.12), mat=m["rock_dark"], bev=0.04, jit=0.01, seed=9))
    parts.append(box("fpstack", (1.0, 0.7, 0.55), loc=(0, WH + 1.1, 0.05), mat=m["rock_warm"], bev=0.04, jit=0.012, seed=10))
    parts.append(box("fpstackcap", (1.2, 0.12, 0.7), loc=(0, WH + 1.5, 0.05), mat=m["rock_dark"], bev=0.03))

    # hogar: fondo y laterales tiznados
    parts.append(box("fback", (1.36, 1.42, 0.06), loc=(0, 0.71, -0.12), mat=m["soot"], bev=0))
    for sx in (-1, 1):
        parts.append(box(f"fside{sx}", (0.06, 1.42, 0.5), loc=(sx * 0.68, 0.71, 0.12), mat=m["soot"], bev=0))
    parts.append(box("froof", (1.36, 0.06, 0.5), loc=(0, 1.42, 0.12), mat=m["soot"], bev=0))
    # jambas y dintel de sillares grandes
    for sx in (-1, 1):
        parts.append(box(f"jamb{sx}", (0.44, 1.5, 0.6), loc=(sx * 0.86, 0.75, 0.55), mat=m["rock"], bev=0.06, jit=0.02, seed=40 + sx))
        parts.append(box(f"jambbase{sx}", (0.54, 0.2, 0.7), loc=(sx * 0.86, 0.1, 0.55), mat=m["rock_dark"], bev=0.04))
        parts.append(box(f"corbel{sx}", (0.3, 0.26, 0.5), loc=(sx * 0.9, 1.45, 0.75), mat=m["wood_dark"], bev=0.03, taper=(1.0, 1.25)))
    parts.append(box("mantel", (2.3, 0.22, 0.72), loc=(0, 1.66, 0.62), mat=m["beam"], bev=0.04, jit=0.012, seed=44))
    for x in (-0.9, -0.3, 0.3, 0.9):
        parts.append(sphere(f"mstud{x}", 0.03, loc=(x, 1.66, 0.985), mat=m["gold"], seg=8, rings=5))
    # solera de losas
    parts.append(box("hearthbase", (2.5, 0.1, 1.0), loc=(0, 0.04, 0.9), mat=m["rock_dark"], bev=0.02))
    rnd = random.Random(5)
    for i in range(6):
        for j in range(2):
            w = 2.4 / 6
            parts.append(box(f"slab{i}{j}", (w - 0.03, 0.05, 0.44), loc=(-1.2 + w * (i + 0.5) + (j * 0.1), 0.11 + rnd.uniform(-0.008, 0.008), 0.66 + j * 0.46), mat=m["rock"], bev=0.02, jit=0.008, seed=60 + i * 2 + j))
    # morillos de hierro y troncos
    for sx in (-1, 1):
        parts.append(box(f"andiron{sx}", (0.05, 0.22, 0.5), loc=(sx * 0.4, 0.2, 0.55), mat=m["iron"], bev=0.01))
        parts.append(sphere(f"andknob{sx}", 0.04, loc=(sx * 0.4, 0.33, 0.8), mat=m["gold"], seg=8, rings=5))
    for k, ry in enumerate((0.4, -0.4, 0.0)):
        log = [cyl(f"log{k}", 0.085, 0.8, r2=0.075, loc=(0, 0, 0), rot=(0, 0, PI / 2), mat=m["wood_dark"], seg=7, bev=0.01)]
        parts.append(group(log, f"logg{k}", loc=(0, 0.24 + (k == 2) * 0.13, 0.55), rot=(0, ry, 0)))
    # jarras y un cuenco en la repisa
    for i, (x, h, col) in enumerate(((-0.75, 0.22, "wood"), (-0.5, 0.28, "tile"), (0.62, 0.24, "cloth_blue"))):
        parts.append(lathe(f"jug{i}", [(0.05, 0), (0.075, h * 0.25), (0.08, h * 0.55), (0.05, h * 0.85), (0.06, h)], loc=(x, 1.77, 0.62), mat=m[col], seg=10, cap_top=False))
    parts.append(lathe("bowl", [(0.05, 0), (0.12, 0.05), (0.14, 0.09)], loc=(0.2, 1.77, 0.6), mat=m["gold"], seg=12, cap_top=False))
    return parts


def moon_window(m):
    """
    Local: centro del círculo, frente a +Z (se coloca en (-H+0.2, 2.25, 1.3) girado π/2).
    React pone detrás el cielo (z≈0.01); aquí van el derrame, el emplomado en relieve y la repisa.
    """
    # derrame cónico: da grosor de muro al hueco
    reveal = lathe("reveal", [(0.93, 0.0), (1.0, 0.2), (1.1, 0.26)], rot=(PI / 2, 0, 0), mat=m["wood_dark"], seg=44, cap_bottom=False, cap_top=False)
    parts = [
        orient_in(reveal),
        torus("wframe", 1.1, 0.11, loc=(0, 0, 0.2), rot=(PI / 2, 0, 0), mat=m["lacquer"], seg=44, rseg=8),
        torus("wgold", 1.2, 0.03, loc=(0, 0, 0.25), rot=(PI / 2, 0, 0), mat=m["gold"], seg=44, rseg=6),
        torus("winner", 0.99, 0.022, loc=(0, 0, 0.21), rot=(PI / 2, 0, 0), mat=m["gold"], seg=44, rseg=6),
        # repisa honda, de una pieza, con canto de bronce
        box("sill", (2.3, 0.1, 0.72), loc=(0, -1.02, 0.36), mat=m["wood_dark"], bev=0.03, jit=0.006, seed=3),
        box("sillgold", (2.34, 0.03, 0.03), loc=(0, -1.05, 0.725), mat=m["gold"], bev=0.008),
    ]
    # emplomado: varilla fina con flor central y pétalos (relieve real, no pintado)
    parts.append(torus("lead0", 0.2, 0.013, loc=(0, 0, 0.05), rot=(PI / 2, 0, 0), mat=m["iron"], seg=24, rseg=5))
    parts.append(torus("lead1", 0.62, 0.013, loc=(0, 0, 0.05), rot=(PI / 2, 0, 0), mat=m["iron"], seg=36, rseg=5))
    for k in range(8):
        a = k * PI / 4 + PI / 8
        c0, s0 = math.cos(a), math.sin(a)
        parts.append(tube(f"spoke{k}", [(c0 * 0.62, s0 * 0.62, 0.05), (c0 * 0.95, s0 * 0.95, 0.05)], [0.013, 0.016], m["iron"], seg=5))
        b0, b1 = a - PI / 8, a + PI / 8
        petal = catmull([(math.cos(b0) * 0.2, math.sin(b0) * 0.2, 0.05), (math.cos(b0 + 0.06) * 0.44, math.sin(b0 + 0.06) * 0.44, 0.05), (c0 * 0.62, s0 * 0.62, 0.05), (math.cos(b1 - 0.06) * 0.44, math.sin(b1 - 0.06) * 0.44, 0.05), (math.cos(b1) * 0.2, math.sin(b1) * 0.2, 0.05)], 12)
        parts.append(tube(f"petal{k}", [p for p, _ in petal], [0.011] * 13, m["iron"], seg=4))
        parts.append(sphere(f"solder{k}", 0.024, loc=(c0 * 0.62, s0 * 0.62, 0.055), mat=m["gold"], seg=6, rings=4))
    for sx in (-1, 1):
        parts.append(box(f"sillcorbel{sx}", (0.13, 0.34, 0.5), loc=(sx * 0.82, -1.24, 0.25), mat=m["ebony"], bev=0.02, taper=(1.0, 1.35)))
    # nubes talladas en la clave del arco
    for k, (x, r) in enumerate(((-0.15, 0.08), (0.0, 0.11), (0.15, 0.08))):
        parts.append(sphere(f"cloud{k}", r, loc=(x, 1.24, 0.24), scale=(1, 0.75, 0.5), mat=m["gold"], seg=10, rings=6))
    return parts


def orient_in(o):
    """Normales hacia el eje: el derrame se ve por dentro."""
    for p in o.data.polygons:
        c = p.center
        if p.normal.x * c.x + p.normal.y * c.y > 0:
            p.flip()
    return o


def lantern_arm(m, name):
    return [
        box(f"{name}beam", (0.09, 0.09, 0.8), loc=(0, 0, 0.36), mat=m["beam"], bev=0.015),
        box(f"{name}brace", (0.07, 0.07, 0.5), loc=(0, -0.2, 0.05), rot=(0.8, 0, 0), mat=m["beam"], bev=0.012),
        box(f"{name}plate", (0.2, 0.3, 0.03), loc=(0, -0.08, 0.0), mat=m["iron"], bev=0.008),
        cyl(f"{name}hook", 0.012, 0.12, loc=(0, -0.08, 0.68), mat=m["iron"], seg=5, bev=0),
        box(f"{name}cap", (0.11, 0.11, 0.04), loc=(0, 0, 0.77), mat=m["gold"], bev=0.01),
    ]


def build():
    m = palette()
    m["rock"] = mat_rock("#514e58", key="rock_trim", moss_z=(0.0, 0.5), var=0.3)
    parts = []
    back = group(coping(m, "cb"), "copeback", loc=(-T / 2, 0, -H - T / 2))
    left = group(coping(m, "cl"), "copeleft", loc=(-H - T / 2, 0, -T / 2), rot=(0, PI / 2, 0))
    parts += [back, left]
    for name, pos in (("pa", (-H - T / 2, 0, -H - T / 2)), ("pb", (H + 0.1, 0, -H - T / 2)), ("pc", (-H - T / 2, 0, H + 0.1))):
        parts.append(group(pillar(m, name), name, loc=pos))
    fp = group(fireplace(m), "fireplace", loc=(-1.4, 0, -H - 0.1))
    cull(fp, (0, 0, -1))
    parts.append(fp)
    parts.append(group(moon_window(m), "moonwin", loc=(-H + 0.2, 2.25, 1.3), rot=(0, PI / 2, 0)))
    parts.append(group(lantern_arm(m, "la"), "arm1", loc=(3.2, 3.6, -H)))
    parts.append(group(lantern_arm(m, "lb"), "arm2", loc=(-H, 3.6, -0.3), rot=(0, PI / 2, 0)))
    trim = group(parts, "TavernTrim")
    return [trim], 2048
