"""
Detalles de la taberna (coordenadas del mundo):
remates de tejas pandaren, pilares lacados, chimenea de sillares, marco de la
ventana-luna y brazos de los farolillos.
Fuego, cristal, luces, estandartes y farolillos siguen en React (se animan o brillan).
"""
import math
import random

from lib.core import box, cull, cyl, group, lathe, palette, sphere, torus

from assets._tavern import LEN, H, T, WH, stone_course

PI = math.pi


def horn(m, s, name):
    """Punta de alero curvada hacia arriba (tres conos encadenados) con perla dorada. Local: nace en el origen."""
    parts, x, y = [], 0.0, 0.0
    for k, (ang, r0, r1, ln) in enumerate(((1.35, 0.14, 0.11, 0.32), (0.95, 0.11, 0.07, 0.3), (0.45, 0.07, 0.015, 0.3))):
        dx, dy = math.sin(ang) * ln, math.cos(ang) * ln
        parts.append(cyl(f"{name}h{k}", r0, ln, r2=r1, loc=(x + s * dx / 2, y + dy / 2, 0), rot=(0, 0, -s * ang), mat=m["tile"], seg=7, bev=0))
        x, y = x + s * dx, y + dy
    parts.append(sphere(f"{name}pearl", 0.07, loc=(x, y + 0.04, 0), mat=m["gold"], seg=10, rings=6))
    return parts


def coping(m, name):
    """Remate de tejas sobre un muro (local: a lo largo de X, centrado en z=0, base en y=WH)."""
    L = LEN
    parts = [box(f"{name}eave", (L + 0.5, 0.16, T + 0.5), loc=(0, WH + 0.08, 0), mat=m["lacquer"], bev=0.03)]
    # canecillos lacados con punta dorada bajo el alero (detalle pandaren)
    k = 0
    x = -L / 2
    while x <= L / 2 + 0.01:
        for s in (1, -1):
            parts.append(box(f"{name}raft{k}{s}", (0.1, 0.1, 0.22), loc=(x, WH - 0.02, s * (T / 2 + 0.2)), mat=m["lacquer"], bev=0.015, segs=1))
            parts.append(box(f"{name}rtip{k}{s}", (0.11, 0.11, 0.03), loc=(x, WH - 0.02, s * (T / 2 + 0.32)), mat=m["gold"], bev=0.01, segs=1))
        x += 0.6
        k += 1
    for s in (1, -1):
        slope = [box(f"{name}slab{s}", (L + 0.7, 0.06, 0.98), loc=(0, 0, 0), mat=m["tile_dark"], bev=0.015)]
        n = int((L + 0.6) / 0.19)
        for i in range(n):
            xi = -(L + 0.6) / 2 + (i + 0.5) * (L + 0.6) / n
            slope.append(cyl(f"{name}roll{s}{i}", 0.055, 0.98, loc=(xi, 0.05, 0), rot=(PI / 2, 0, 0), mat=m["tile"], seg=6, bev=0))
        # teja de borde (gotera) con disco al final de cada fila
        for i in range(n):
            xi = -(L + 0.6) / 2 + (i + 0.5) * (L + 0.6) / n
            slope.append(cyl(f"{name}cap{s}{i}", 0.065, 0.03, loc=(xi, 0.05, 0.5), rot=(PI / 2, 0, 0), mat=m["gold"] if i % 4 == 0 else m["tile_dark"], seg=6, bev=0))
        g = group(slope, f"{name}slope{s}", loc=(0, 0, 0), rot=(0, PI if s < 0 else 0, 0))
        parts.append(group([g], f"{name}slopeT{s}", loc=(0, WH + 0.36, s * 0.34), rot=(s * 0.55, 0, 0)))
    parts.append(cyl(f"{name}ridge", 0.11, L + 0.6, loc=(0, WH + 0.62, 0), rot=(0, 0, PI / 2), mat=m["tile"], seg=10, bev=0.01))
    for s in (1, -1):
        parts.append(cyl(f"{name}ridgecap{s}", 0.14, 0.08, loc=(s * (L / 2 + 0.3), WH + 0.62, 0), rot=(0, 0, PI / 2), mat=m["gold"], seg=10, bev=0.01))
        parts.append(group(horn(m, s, f"{name}{s}"), f"{name}horn{s}", loc=(s * (L / 2 + 0.32), WH + 0.5, 0)))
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
    parts.append(box(f"{name}cap", (0.82, 0.26, 0.82), loc=(0, WH + 0.02, 0), mat=m["lacquer"], bev=0.04, taper=(1.12, 1.12)))
    parts.append(box(f"{name}capgold", (0.94, 0.06, 0.94), loc=(0, WH + 0.17, 0), mat=m["gold"], bev=0.02))
    return parts


def fireplace(m):
    """Local: centro de la base contra el muro trasero, frente a +Z (se coloca en (-1.4, 0, -H-0.1))."""
    parts = []
    mouth = lambda x, y: abs(x) < 0.68 and y < 1.42  # noqa: E731

    # pecho de sillares hasta por encima del tejado
    parts.append(box("fpcore", (2.2, WH + 0.5, 0.45), loc=(0, (WH + 0.5) / 2, 0.08), mat=m["mortar"], bev=0))
    parts += stone_course("fp", -1.15, 1.15, 0.0, WH + 0.6, 0.12, 0.5, m["rock_warm"], seed=31, row_h=0.32, min_l=0.38, max_l=0.7, skip=mouth)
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
    """Local: centro del círculo, frente a +Z (se coloca en (-H+0.2, 2.25, 1.3) girado π/2; React pone el cristal ahí)."""
    parts = [
        torus("wframe", 1.02, 0.15, loc=(0, 0, 0.06), rot=(PI / 2, 0, 0), mat=m["lacquer"], seg=40, rseg=8),
        torus("wgold", 1.19, 0.045, loc=(0, 0, 0.1), rot=(PI / 2, 0, 0), mat=m["gold"], seg=40, rseg=6),
        torus("winner", 0.88, 0.03, loc=(0, 0, 0.1), rot=(PI / 2, 0, 0), mat=m["gold"], seg=40, rseg=6),
        box("sill", (1.8, 0.12, 0.52), loc=(0, -1.03, 0.25), mat=m["lacquer"], bev=0.03),
        box("sillgold", (1.84, 0.045, 0.03), loc=(0, -1.03, 0.52), mat=m["gold"], bev=0.01),  # canto frontal (encima se posa el cuervo)
    ]
    for sx in (-1, 1):
        parts.append(box(f"sillcorbel{sx}", (0.14, 0.3, 0.36), loc=(sx * 0.6, -1.23, 0.18), mat=m["wood_dark"], bev=0.02, taper=(1.0, 1.4)))
    # nubes talladas doradas en la clave del arco
    for k, (x, r) in enumerate(((-0.14, 0.09), (0.0, 0.12), (0.14, 0.09))):
        parts.append(sphere(f"cloud{k}", r, loc=(x, 1.2, 0.16), scale=(1, 0.75, 0.5), mat=m["gold"], seg=10, rings=6))
    return parts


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
