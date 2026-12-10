"""
Escritorio del archimago programador + silla.
Origen: centro del escritorio a ras de suelo, frente a +Z (coincide con Desk.tsx).
Lo luminoso (pantalla, gema, pociones, vela, runas del teclado) lo pinta React.
"""
import math

from lib.core import box, cyl, flat_quad, group, lathe, palette, sphere


def build():
    m = palette()
    parts = []

    # ── tablero de tablones gruesos ──
    for i, z in enumerate((-0.375, -0.125, 0.125, 0.375)):
        parts.append(box(f"plank{i}", (2.1, 0.11, 0.245), loc=(0, 0.8 + (i % 2) * 0.006, z), mat=m["wood"], bev=0.018, jit=0.004, seed=10 + i))
    # travesaños de hierro remachados sobre el canto
    for x in (-0.95, 0.95):
        parts.append(box(f"strap{x}", (0.06, 0.02, 1.04), loc=(x, 0.86, 0), mat=m["iron"], bev=0.006))
        for z in (-0.4, 0, 0.4):
            parts.append(sphere(f"rv{x}{z}", 0.014, loc=(x, 0.872, z), mat=m["gold"], seg=8, rings=5))

    # ── cajoneras ──
    for x in (-0.78, 0.78):
        parts.append(box(f"cab{x}", (0.5, 0.74, 0.9), loc=(x, 0.37, 0), mat=m["wood_dark"], bev=0.03, jit=0.004, seed=int(x * 10) + 30))
        # zócalo y pies tallados
        parts.append(box(f"plinth{x}", (0.56, 0.08, 0.96), loc=(x, 0.04, 0), mat=m["wood"], bev=0.02))
        for y in (0.55, 0.2):
            parts.append(box(f"drawer{x}{y}", (0.42, 0.27, 0.04), loc=(x, y, 0.46), mat=m["lacquer"], bev=0.012))
            parts.append(box(f"dtrim{x}{y}", (0.32, 0.17, 0.02), loc=(x, y, 0.48), mat=m["wood_dark"], bev=0.006))
            parts.append(sphere(f"knob{x}{y}", 0.032, loc=(x, y, 0.505), mat=m["gold"], seg=10, rings=6))
    # faldón frontal lacado con volutas
    parts.append(box("apron", (1.06, 0.12, 0.05), loc=(0, 0.68, 0.43), mat=m["lacquer"], bev=0.015))
    for x in (-0.3, 0, 0.3):
        parts.append(sphere(f"apronstud{x}", 0.025, loc=(x, 0.68, 0.46), mat=m["gold"], seg=8, rings=5))
    parts.append(box("backpanel", (1.06, 0.5, 0.04), loc=(0, 0.5, -0.42), mat=m["wood_dark"], bev=0.01))

    # ── monitor de marco tallado ──
    parts.append(lathe("mbase", [(0.23, 0), (0.22, 0.03), (0.17, 0.05), (0.08, 0.07)], loc=(0, 0.855, -0.22), mat=m["gold"], seg=8))
    parts.append(box("mneck", (0.09, 0.32, 0.06), loc=(0, 1.03, -0.25), mat=m["wood_dark"], bev=0.015))
    fy, fz = 1.36, -0.22
    parts.append(box("mback", (1.16, 0.66, 0.05), loc=(0, fy, fz - 0.025), mat=m["dark"], bev=0.01))
    for name, size, loc in (
        ("ftop", (1.26, 0.09, 0.1), (0, fy + 0.34, fz)),
        ("fbot", (1.26, 0.09, 0.1), (0, fy - 0.34, fz)),
        ("fl", (0.09, 0.74, 0.1), (-0.6, fy, fz)),
        ("fr", (0.09, 0.74, 0.1), (0.6, fy, fz)),
    ):
        parts.append(box(name, size, loc=loc, mat=m["lacquer"], bev=0.02))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box(f"corner{sx}{sy}", (0.1, 0.1, 0.03), loc=(sx * 0.6, fy + sy * 0.34, fz + 0.055), rot=(0, 0, math.pi / 4), mat=m["gold"], bev=0.01))
    # cresta superior estilo tejado pandaren con cuernos dorados
    parts.append(box("crest", (0.7, 0.06, 0.12), loc=(0, fy + 0.41, fz), mat=m["lacquer"], bev=0.015, taper=(0.8, 0.9)))
    parts.append(box("crestcap", (0.82, 0.03, 0.15), loc=(0, fy + 0.45, fz), mat=m["tile"], bev=0.01))
    for sx in (-1, 1):
        parts.append(cyl(f"horn{sx}", 0.03, 0.16, r2=0.004, loc=(sx * 0.44, fy + 0.49, fz), rot=(0, 0, -sx * 0.95), mat=m["gold"], seg=6, bev=0))
    parts.append(lathe("gemseat", [(0.05, 0), (0.07, 0.02), (0.04, 0.04)], loc=(0, fy + 0.46, fz), mat=m["gold"], seg=8))

    # ── teclado con teclas ──
    parts.append(box("kbd", (0.6, 0.03, 0.2), loc=(-0.05, 0.875, 0.2), mat=m["leather_dark"], bev=0.01))
    for r in range(3):
        for c in range(10):
            parts.append(box(f"key{r}{c}", (0.042, 0.016, 0.042), loc=(-0.31 + c * 0.052 + (r % 2) * 0.012, 0.896, 0.14 + r * 0.055), mat=m["wood_dark"], bev=0.006, segs=1))
    parts.append(sphere("mouse", 0.05, loc=(0.42, 0.88, 0.22), scale=(1, 0.5, 1.3), mat=m["leather_dark"], seg=10, rings=6))

    # ── pergaminos y libros ──
    parts.append(flat_quad("note", 0.3, 0.38, loc=(0.62, 0.867, 0.12), rot=(-math.pi / 2, 0, 0), mat=m["paper_flat"], curl=0.02))
    parts.append(cyl("scroll", 0.04, 0.4, loc=(0.82, 0.9, -0.25), rot=(0, 0, math.pi / 2), mat=m["paper_plain"], seg=10, bev=0.004))
    for sx in (-1, 1):
        parts.append(cyl(f"scrollend{sx}", 0.025, 0.04, loc=(0.82 + sx * 0.22, 0.9, -0.25), rot=(0, 0, math.pi / 2), mat=m["wood_dark"], seg=8, bev=0))
    for i, (w, col) in enumerate(((0.3, "leather"), (0.27, "cloth_blue"), (0.24, "cloth_red"))):
        parts.append(box(f"book{i}", (w, 0.05, 0.21), loc=(0.88, 0.885 + i * 0.05, 0.33), rot=(0, 0.15 * (i - 1), 0), mat=m[col], bev=0.008))

    # ── silla de respaldo alto (local → colocada) ──
    chair = [
        box("seat", (0.55, 0.08, 0.52), loc=(0, 0.5, 0), mat=m["wood"], bev=0.025),
        box("cushion", (0.47, 0.05, 0.44), loc=(0, 0.56, -0.01), mat=m["cloth_blue"], bev=0.02),
        box("back", (0.55, 0.85, 0.07), loc=(0, 0.95, 0.24), mat=m["lacquer"], bev=0.02),
        box("backpad", (0.4, 0.5, 0.03), loc=(0, 1.0, 0.2), mat=m["cloth_blue"], bev=0.01),
        box("backtop", (0.66, 0.07, 0.11), loc=(0, 1.4, 0.24), mat=m["wood_dark"], bev=0.02),
    ]
    for sx in (-1, 1):
        chair.append(cyl(f"fin{sx}", 0.035, 0.1, r2=0.005, loc=(sx * 0.33, 1.47, 0.24), mat=m["gold"], seg=6, bev=0))
        for z in (-0.2, 0.2):
            chair.append(lathe(f"leg{sx}{z}", [(0.035, 0), (0.03, 0.15), (0.042, 0.25), (0.03, 0.35), (0.034, 0.48)], loc=(sx * 0.23, 0, z), mat=m["wood_dark"], seg=8))
    parts.append(group(chair, "chair", loc=(0.55, 0, 0.95), rot=(0, 0.75, 0)))

    return [group(parts, "Desk")], 2048
