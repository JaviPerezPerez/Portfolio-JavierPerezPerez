"""
Estantería de taberna con remate pandaren, libros, pergaminos y una calavera.
Origen: centro de la base, frente a +Z. La vela sobre la calavera (0.3, 2.3, 0) la pone React.
"""
import math
import random

from lib.core import box, cyl, group, mat_flat, palette, sphere

PI = math.pi


def build():
    m = palette()
    m["book_green"] = mat_flat("#26352a", 0.25, key="book_green", rough=0.6, scale=20, var=0.3)
    m["book_purple"] = mat_flat("#2d2434", 0.25, key="book_purple", rough=0.6, scale=20, var=0.3)
    m["book_ochre"] = mat_flat("#5c4526", 0.25, key="book_ochre", rough=0.65, scale=20, var=0.3)
    m["bone"] = mat_flat("#a89a7e", 0.2, key="bone", edge=0.3)
    m["book_teal"] = mat_flat("#1f3438", 0.25, key="book_teal", rough=0.6, scale=20, var=0.3)
    m["book_brown"] = mat_flat("#3b271c", 0.25, key="book_brown", rough=0.55, scale=20, var=0.35)
    covers = ["book_brown", "leather", "book_teal", "book_green", "leather_dark", "book_brown", "book_purple", "book_ochre", "leather"]
    parts = []
    for x in (-0.58, 0.58):
        parts.append(box(f"side{x}", (0.1, 2.0, 0.42), loc=(x, 1.0, 0), mat=m["wood_v"], bev=0.025, jit=0.006, seed=int(x * 10) + 7))
    for y in (0.34, 0.89, 1.44, 1.96):
        parts.append(box(f"shelf{y}", (1.2, 0.05, 0.42), loc=(0, y, 0), mat=m["wood"], bev=0.012))
    parts.append(box("back", (1.1, 1.95, 0.03), loc=(0, 1.0, -0.2), mat=m["wood_dark"], bev=0.005))
    parts.append(box("plinth", (1.3, 0.12, 0.48), loc=(0, 0.06, 0.01), mat=m["wood_dark"], bev=0.02))
    # remate lacado con cuernos dorados
    parts.append(box("crown", (1.36, 0.1, 0.5), loc=(0, 2.05, 0), mat=m["ebony"], bev=0.02))
    for s in (-1, 1):
        parts.append(cyl(f"horn{s}", 0.04, 0.2, r2=0.005, loc=(s * 0.7, 2.14, 0.15), rot=(0, 0, -s * 0.95), mat=m["gold"], seg=6, bev=0))
    # libros
    rnd = random.Random(14)
    for shelf in range(3):
        base = 0.365 + shelf * 0.55
        x = -0.5
        while x < 0.47:
            w = rnd.uniform(0.055, 0.11)
            h = rnd.uniform(0.24, 0.38)
            if rnd.random() < 0.06:  # hueco con libro tumbado
                if x + 0.3 < 0.5:
                    for k in range(rnd.randint(1, 3)):
                        parts.append(box(f"lay{shelf}{k}{x}", (0.28, 0.05, 0.24), loc=(x + 0.15, base + 0.025 + k * 0.05, 0.02), rot=(0, rnd.uniform(-0.15, 0.15), 0), mat=m[rnd.choice(covers)], bev=0.008))
                    x += 0.32
                    continue
            tilt = 0.28 if rnd.random() > 0.88 else 0.0
            cx = x + w / 2 + (h * math.sin(tilt) / 2 if tilt else 0)
            cy = base + h / 2 * (math.cos(tilt) if tilt else 1)
            col = m[rnd.choice(covers)]
            depth = 0.24 + rnd.uniform(-0.04, 0.03)
            front = -0.12 + depth  # cada lomo asoma distinto
            parts.append(box(f"b{shelf}_{x:.3f}", (w, h, depth), loc=(cx, cy, front - depth / 2), rot=(0, 0, -tilt), mat=col, bev=0.006, segs=1))
            parts.append(box(f"pg{shelf}_{x:.3f}", (w - 0.016, 0.012, depth - 0.02), loc=(cx + math.sin(tilt) * h / 2, cy + h / 2 * math.cos(tilt), front - depth / 2), rot=(0, 0, -tilt), mat=m["paper_edge"], bev=0))
            if not tilt:
                parts.append(cyl(f"sp{shelf}_{x:.3f}", w * 0.5, h * 0.985, loc=(cx, cy, front - 0.004), mat=col, seg=10, bev=0))
                gilded = rnd.random() > 0.55
                for yy in rnd.choice(((0.2, 0.8), (0.15, 0.3, 0.7, 0.85), (0.5,), (0.12, 0.5, 0.88))):
                    parts.append(cyl(f"gb{shelf}_{x:.3f}{yy}", w * 0.5 + 0.004, 0.01, loc=(cx, base + h * yy, front - 0.004), mat=m["gold"] if gilded else col, seg=10, bev=0))
                if rnd.random() > 0.6:  # tejuelo
                    parts.append(box(f"lb{shelf}_{x:.3f}", (w * 0.6, h * 0.16, 0.004), loc=(cx, base + h * 0.62, front + w * 0.46), mat=m["paper_plain"], bev=0))
            x += w + (h * math.sin(tilt) if tilt else 0.006)
    # pergaminos enrollados en la balda de arriba
    for k in range(3):
        parts.append(cyl(f"scroll{k}", 0.035, 0.36, loc=(-0.3 + k * 0.03, 2.045 + 0.01 * k, 0.05 - k * 0.08), rot=(0, 0, PI / 2), mat=m["paper_plain"], seg=8, bev=0.003))
    # calavera
    parts += [
        sphere("skull", 0.1, loc=(0.3, 2.19, 0), scale=(0.9, 0.9, 1.05), mat=m["bone"], seg=12, rings=10),
        box("jaw", (0.12, 0.05, 0.08), loc=(0.3, 2.13, 0.05), mat=m["bone"], bev=0.015),
    ]
    for s in (-1, 1):
        parts.append(sphere(f"eye{s}", 0.025, loc=(0.3 + s * 0.035, 2.2, 0.085), mat=m["dark"], seg=6, rings=4))
    parts.append(cyl("wax", 0.07, 0.03, loc=(0.3, 2.29, 0), mat=m["paper_plain"], seg=8, bev=0.01))
    return [group(parts, "Bookshelf")], 1024
