"""
Tablón de misiones con tejadillo pandaren. Origen: centro inferior, frente a +Z
(misma huella que QuestBoard.tsx: 1.75 × 1.4 m, tejado hasta ~1.75 m).
"""
import math

from lib.core import box, cyl, flat_quad, group, palette, sphere


def build():
    m = palette()
    parts = []
    # tablas verticales irregulares
    for i in range(7):
        x = -0.66 + i * 0.22
        parts.append(box(f"board{i}", (0.215, 1.16 + (i % 3) * 0.02, 0.05), loc=(x, 0.8, 0.0), mat=m["wood_v"], bev=0.012, jit=0.005, seed=40 + i))
    # marco
    for name, size, loc in (
        ("top", (1.8, 0.13, 0.11), (0, 1.41, 0.04)),
        ("bot", (1.8, 0.13, 0.11), (0, 0.2, 0.04)),
        ("l", (0.13, 1.42, 0.11), (-0.84, 0.8, 0.04)),
        ("r", (0.13, 1.42, 0.11), (0.84, 0.8, 0.04)),
    ):
        parts.append(box(name, size, loc=loc, mat=m["wood_dark"], bev=0.025, jit=0.004, seed=len(name)))
    for sx in (-1, 1):
        for sy in (0.2, 1.41):
            parts.append(box(f"bracket{sx}{sy}", (0.16, 0.16, 0.02), loc=(sx * 0.84, sy, 0.1), mat=m["iron"], bev=0.008))
            parts.append(sphere(f"nail{sx}{sy}", 0.018, loc=(sx * 0.84, sy, 0.115), mat=m["gold"], seg=8, rings=5))
    # ménsulas bajo el tejado
    for sx in (-1, 1):
        parts.append(box(f"corbel{sx}", (0.1, 0.22, 0.32), loc=(sx * 0.84, 1.55, 0.14), mat=m["lacquer"], bev=0.02, taper=(1.0, 1.0)))

    # tejadillo de tejas curvas (en local, luego inclinado)
    roof = [box("slab", (2.0, 0.05, 0.62), loc=(0, 0, 0), mat=m["lacquer"], bev=0.012)]
    for k in range(11):
        x = -0.9 + k * 0.18
        roof.append(cyl(f"tilerow{k}", 0.045, 0.6, loc=(x, 0.04, 0), rot=(math.pi / 2, 0, 0), mat=m["tile"], seg=8, bev=0.004))
    roof.append(cyl("ridge", 0.06, 2.1, loc=(0, 0.07, -0.3), rot=(0, 0, math.pi / 2), mat=m["tile"], seg=8, bev=0.006))
    roof.append(box("eave", (2.04, 0.05, 0.06), loc=(0, 0.0, 0.31), mat=m["gold"], bev=0.01))
    parts.append(group(roof, "roof", loc=(0, 1.62, 0.2), rot=(0.55, 0, 0)))
    for sx in (-1, 1):
        parts.append(cyl(f"horn{sx}", 0.06, 0.32, r2=0.008, loc=(sx * 1.04, 1.66, 0.38), rot=(0, 0, -sx * 0.9), mat=m["tile"], seg=6, bev=0))
        parts.append(sphere(f"hornball{sx}", 0.03, loc=(sx * 1.17, 1.77, 0.38), mat=m["gold"], seg=8, rings=5))

    # pergaminos clavados con sello de cera
    notes = ((-0.42, 1.05, 0.06, 1.0), (0.1, 1.12, -0.04, 0.9), (0.52, 0.98, 0.1, 0.8), (-0.2, 0.5, -0.08, 0.85), (0.35, 0.48, 0.05, 0.95))
    for i, (x, y, r, s) in enumerate(notes):
        parts.append(flat_quad(f"note{i}", 0.36 * s, 0.45 * s, loc=(x, y, 0.03 + i * 0.004), rot=(0, 0, r), mat=m["paper"], curl=0.03))
        parts.append(cyl(f"seal{i}", 0.024 * s, 0.012, loc=(x - math.sin(r) * 0.19 * s, y + math.cos(r) * 0.19 * s, 0.045 + i * 0.004), rot=(math.pi / 2, 0, 0), mat=m["wax_red"], seg=10, bev=0.003))

    return [group(parts, "QuestBoard")], 1024
