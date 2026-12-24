"""
Estación arcana del archimago programador + silla.
Origen: centro del escritorio a ras de suelo, frente a +Z (coincide con Desk.tsx).
Lo que brilla o es transparente (pantalla, gema, frascos, vela, luz del teclado) lo pinta React.
"""
import math

from lib.core import box, catmull, cyl, flat_quad, group, lathe, mat_flat, palette, sphere, torus, tube

PI = math.pi
FY, FZ = 1.38, -0.22  # centro de la pantalla: igual que SCREEN en Desk.tsx


def scroll_bracket(m, name, sx, sy):
    """Esquinera de bronce: voluta que abraza el marco (sustituye a los rombos)."""
    pts = [p for p, _ in catmull([(-0.17, 0.0, 0), (-0.05, 0.012, 0.01), (0.012, 0.012, 0.012), (0.012, -0.05, 0.01), (0.0, -0.17, 0)], 14)]
    parts = [tube(f"{name}a", pts, [0.008 + 0.012 * math.sin(PI * i / 14) for i in range(15)], m["gold"], seg=6)]
    curl = [(0.045 + math.cos(t * 0.6) * (0.036 - t * 0.0035), 0.045 + math.sin(t * 0.6) * (0.036 - t * 0.0035), 0.006) for t in range(9)]
    parts.append(tube(f"{name}b", curl, [0.011 - 0.0008 * i for i in range(9)], m["gold"], seg=5))
    parts.append(sphere(f"{name}r", 0.014, loc=(-0.02, -0.02, 0.018), mat=m["gold"], seg=8, rings=5))
    o = group(parts, name)
    for v in o.data.vertices:  # espejo a cada esquina
        v.co.x *= sx
        v.co.z *= sy
    if sx * sy < 0:
        o.data.flip_normals()
    return group([o], name + "g", loc=(sx * 0.605, FY + sy * 0.345, FZ + 0.05))


def build():
    m = palette()
    m["key"] = mat_flat("#2a2422", 0.2, key="key", edge=0.7, rough=0.38, var=0.25)
    parts = []

    # ── tablero de tablones gruesos con canto vivo ──
    for i, z in enumerate((-0.375, -0.125, 0.125, 0.375)):
        parts.append(box(f"plank{i}", (2.1 + (i % 3) * 0.012, 0.11, 0.243), loc=(0, 0.8 + (i % 2) * 0.005, z), mat=m["wood"], bev=0.016, jit=0.005, seed=10 + i))
    for x in (-0.98, 0.98):
        parts.append(box(f"strap{x}", (0.05, 0.014, 1.04), loc=(x, 0.86, 0), mat=m["iron"], bev=0.005))
        parts.append(box(f"strapf{x}", (0.05, 0.13, 0.014), loc=(x, 0.8, 0.515), mat=m["iron"], bev=0.005))
        for z in (-0.4, 0, 0.4):
            parts.append(sphere(f"rv{x}{z}", 0.012, loc=(x, 0.868, z), mat=m["gold"], seg=8, rings=5))

    # ── cajoneras ──
    for x in (-0.78, 0.78):
        parts.append(box(f"cab{x}", (0.5, 0.74, 0.9), loc=(x, 0.37, 0), mat=m["wood_dark"], bev=0.03, jit=0.004, seed=int(x * 10) + 30))
        parts.append(box(f"plinth{x}", (0.56, 0.08, 0.96), loc=(x, 0.04, 0), mat=m["ebony"], bev=0.02))
        for y in (0.55, 0.2):
            parts.append(box(f"drawer{x}{y}", (0.42, 0.28, 0.035), loc=(x, y, 0.455), mat=m["wood"], bev=0.012))
            parts.append(box(f"dtrim{x}{y}", (0.33, 0.18, 0.02), loc=(x, y, 0.472), mat=m["lacquer"], bev=0.007))
            # tirador de argolla
            parts.append(cyl(f"rose{x}{y}", 0.03, 0.012, loc=(x, y + 0.02, 0.487), rot=(PI / 2, 0, 0), mat=m["gold"], seg=10, bev=0.003))
            parts.append(torus(f"ring{x}{y}", 0.036, 0.006, loc=(x, y - 0.014, 0.497), rot=(PI / 2, 0, 0), mat=m["gold"], seg=14, rseg=5))
    # faldón tallado: arco rebajado con nudo central
    arch = [p for p, _ in catmull([(-0.52, 0.6, 0.45), (-0.3, 0.69, 0.45), (0, 0.72, 0.45), (0.3, 0.69, 0.45), (0.52, 0.6, 0.45)], 16)]
    parts.append(box("apron", (1.06, 0.1, 0.04), loc=(0, 0.7, 0.43), mat=m["wood_dark"], bev=0.012))
    parts.append(tube("arch", arch, [0.018] * 17, m["ebony"], seg=6))
    parts.append(torus("knot", 0.035, 0.009, loc=(0, 0.7, 0.465), rot=(PI / 2, 0, 0), mat=m["gold"], seg=14, rseg=5))
    parts.append(box("backpanel", (1.06, 0.5, 0.04), loc=(0, 0.5, -0.42), mat=m["wood_dark"], bev=0.01))

    # ── monitor: marco de ébano con junquillo de bronce, sobre pie torneado ──
    parts.append(lathe("mbase", [(0.2, 0), (0.205, 0.012), (0.17, 0.03), (0.08, 0.05), (0.045, 0.1), (0.055, 0.15), (0.035, 0.2)], loc=(0, 0.857, -0.24), mat=m["iron"], seg=20))
    parts.append(torus("mbasering", 0.19, 0.009, loc=(0, 0.875, -0.24), mat=m["gold"], seg=24, rseg=5))
    parts.append(torus("mneckring", 0.055, 0.012, loc=(0, 1.0, -0.24), mat=m["gold"], seg=14, rseg=5))
    for sx in (-1, 1):  # dos brazos forjados que suben al marco
        arm = [p for p, _ in catmull([(0, 0.98, -0.25), (sx * 0.16, 1.0, -0.26), (sx * 0.3, 0.97, -0.25), (sx * 0.38, 1.06, -0.24)], 10)]
        parts.append(tube(f"arm{sx}", arm, [0.018 - 0.0007 * i for i in range(11)], m["iron"], seg=6))
    parts.append(box("mback", (1.18, 0.66, 0.05), loc=(0, FY, FZ - 0.03), mat=m["dark"], bev=0.01))
    for name, size, loc in (
        ("ftop", (1.29, 0.085, 0.09), (0, FY + 0.345, FZ)),
        ("fbot", (1.29, 0.085, 0.09), (0, FY - 0.345, FZ)),
        ("fl", (0.085, 0.72, 0.09), (-0.605, FY, FZ)),
        ("fr", (0.085, 0.72, 0.09), (0.605, FY, FZ)),
    ):
        parts.append(box(name, size, loc=loc, mat=m["wood_dark"], bev=0.022, segs=3, jit=0.002, seed=3))
    x0, y0 = 0.552, 0.292  # junquillo interior
    for sy in (-1, 1):
        parts.append(cyl(f"bead{sy}", 0.008, x0 * 2, loc=(0, FY + sy * y0, FZ + 0.042), rot=(0, 0, PI / 2), mat=m["gold"], seg=6, bev=0))
    for sx in (-1, 1):
        parts.append(cyl(f"beadv{sx}", 0.008, y0 * 2, loc=(sx * x0, FY, FZ + 0.042), mat=m["gold"], seg=6, bev=0))
        for sy in (-1, 1):
            parts.append(scroll_bracket(m, f"br{sx}{sy}", sx, sy))
    # cresta: dos dragones de bronce estilizados (volutas en S) que sostienen la gema
    for sx in (-1, 1):
        s = [p for p, _ in catmull([(sx * 0.46, FY + 0.39, FZ), (sx * 0.36, FY + 0.43, FZ), (sx * 0.24, FY + 0.4, FZ), (sx * 0.12, FY + 0.43, FZ), (sx * 0.07, FY + 0.5, FZ), (sx * 0.1, FY + 0.545, FZ), (sx * 0.135, FY + 0.52, FZ)], 22)]
        parts.append(tube(f"wyrm{sx}", s, [0.007 + 0.017 * math.sin(PI * min(i / 16, 1) * 0.62) - (0.0021 * max(i - 15, 0)) for i in range(23)], m["gold"], seg=7))
        for q in (5, 9, 13):
            p = s[q]
            parts.append(cyl(f"sp{sx}{q}", 0.009, 0.035, r2=0.001, loc=(p[0], p[1] + 0.028, p[2]), rot=(0, 0, sx * 0.4), mat=m["gold"], seg=5, bev=0))
    parts.append(lathe("gemseat", [(0.05, 0), (0.055, 0.015), (0.03, 0.03), (0.045, 0.055)], loc=(0, FY + 0.385, FZ), mat=m["gold"], seg=12, cap_top=False))

    # ── teclado: caja de madera con teclas cóncavas en filas escalonadas ──
    kb = [box("kbd", (0.64, 0.032, 0.25), loc=(0, 0, 0), mat=m["ebony"], bev=0.012)]
    for sx in (-1, 1):
        kb.append(box(f"kbend{sx}", (0.022, 0.044, 0.26), loc=(sx * 0.326, 0.004, 0), mat=m["gold"], bev=0.006))
    rows = (([1] * 12), ([1.4] + [1] * 10 + [0.6]), ([1.7] + [1] * 9 + [1.3]), ([1.2, 1.2, 5.6, 1.2, 1.2, 1.6]))
    for r, row in enumerate(rows):
        unit = 0.6 / sum(row)
        x = -0.3
        for c, w in enumerate(row):
            kw = unit * w
            kb.append(box(f"key{r}{c}", (kw - 0.008, 0.024, 0.044), loc=(x + kw / 2, 0.026 - r * 0.0015, -0.086 + r * 0.056), mat=m["key"], bev=0.006, segs=1, taper=(0.86, 0.8)))
            x += kw
    parts.append(group(kb, "kb", loc=(-0.05, 0.88, 0.21), rot=(0.05, 0, 0)))
    parts.append(sphere("mouse", 0.048, loc=(0.42, 0.878, 0.23), scale=(0.95, 0.5, 1.4), mat=m["ebony"], seg=14, rings=8))
    parts.append(box("mousegold", (0.006, 0.006, 0.05), loc=(0.42, 0.901, 0.205), mat=m["gold"], bev=0))

    # ── papeles, tintero y libros ──
    parts.append(flat_quad("note", 0.26, 0.34, loc=(0.66, 0.867, 0.14), rot=(-PI / 2, 0, 0), mat=m["paper_flat"], curl=0.025))
    parts.append(cyl("scroll", 0.034, 0.36, loc=(0.76, 0.897, -0.12), rot=(0, 0, PI / 2), mat=m["paper_plain"], seg=12, bev=0.004))
    for sx in (-1, 1):
        parts.append(lathe(f"scrollend{sx}", [(0.012, 0), (0.024, 0.01), (0.014, 0.03), (0.02, 0.045)], loc=(0.76 + sx * 0.18, 0.897, -0.12), rot=(0, 0, -sx * PI / 2), mat=m["wood_dark"], seg=8))
    for i, (w, h, col, ry) in enumerate(((0.3, 0.055, "leather", -0.12), (0.27, 0.045, "cloth_blue", 0.08), (0.24, 0.05, "leather_dark", 0.24))):
        y = 0.86 + sum((0.055, 0.045, 0.05)[:i])
        bk = [
            box("c", (w, h, 0.21), loc=(0, h / 2, 0), mat=m[col], bev=0.007),
            box("p", (w - 0.018, h - 0.016, 0.205), loc=(0.004, h / 2, 0.008), mat=m["paper_edge"], bev=0.002),
        ]
        for q in (-0.3, 0.3):
            bk.append(box(f"b{q}", (0.012, h + 0.004, 0.02), loc=(w * q, h / 2, -0.098), mat=m["gold"], bev=0))
        parts.append(group(bk, f"book{i}", loc=(0.84, y, -0.36), rot=(0, ry, 0)))

    # ── silla baja de respaldo curvo (no tapa la pantalla) ──
    chair = [
        box("seat", (0.52, 0.06, 0.5), loc=(0, 0.5, 0), mat=m["wood_dark"], bev=0.022),
        box("cushion", (0.45, 0.055, 0.42), loc=(0, 0.55, -0.01), mat=m["cloth_red"], bev=0.025, segs=3),
    ]
    back = [p for p, _ in catmull([(-0.27, 0.92, 0.08), (-0.2, 0.96, 0.24), (0, 0.98, 0.29), (0.2, 0.96, 0.24), (0.27, 0.92, 0.08)], 14)]
    chair.append(tube("rail", back, [0.032] * 15, m["ebony"], seg=8))
    for k, i in enumerate((1, 4, 7, 10, 13)):
        p = back[i]
        chair.append(tube(f"spindle{k}", [(p[0] * 0.86, 0.52, p[2] * 0.82), (p[0] * 0.95, 0.75, p[2] * 0.94), tuple(p)], [0.015, 0.02, 0.013], m["wood_dark"], seg=6))
    for sx in (-1, 1):
        chair.append(sphere(f"fin{sx}", 0.038, loc=(sx * 0.27, 0.92, 0.075), mat=m["gold"], seg=10, rings=6))
        for z in (-0.2, 0.2):
            chair.append(lathe(f"leg{sx}{z}", [(0.022, 0), (0.028, 0.15), (0.036, 0.25), (0.026, 0.35), (0.03, 0.48)], loc=(sx * 0.21, 0, z), mat=m["wood_dark"], seg=8))
    parts.append(group(chair, "chair", loc=(0.62, 0, 1.0), rot=(0, 0.7, 0)))

    return [group(parts, "Desk")], 2048
