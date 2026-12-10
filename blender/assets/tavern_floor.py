"""Suelo de tablones y cimentación de sillares de la taberna (coordenadas del mundo)."""
import random

from lib.core import box, cull, cyl, group, palette

from assets._tavern import H, T, stone_course


def build():
    m = palette()
    rnd = random.Random(7)
    parts = []

    # ── tablones (corren a lo largo de X, juntas escalonadas) ──
    W = 0.25
    rows = int(H * 2 / W)
    for r in range(rows):
        z = -H + W * (r + 0.5)
        x = -H - rnd.uniform(0, 1.4)
        while x < H:
            ln = rnd.uniform(1.5, 3.0)
            a, b = max(x, -H), min(x + ln, H)
            if b - a > 0.15:
                y = 0.0 + rnd.uniform(-0.006, 0.006)
                parts.append(box(f"plank{r}_{len(parts)}", (b - a - 0.012, 0.08, W - 0.014), loc=((a + b) / 2, y - 0.02, z), mat=m["floor"], bev=0.012, segs=1, jit=0.004, seed=r * 50 + len(parts)))
                # clavos en los extremos
                for ex in (a + 0.06, b - 0.06):
                    if -H + 0.1 < ex < H - 0.1:
                        for dz in (-0.06, 0.06):
                            parts.append(cyl(f"nail{len(parts)}", 0.012, 0.01, loc=(ex, 0.021, z + dz), mat=m["iron"], seg=6, bev=0))
            x += ln

    # ── cimentación: núcleo + sillares en las caras visibles (frente y derecha) ──
    cx, cz, size = -T / 2, -T / 2, H * 2 + T + 0.3
    half = size / 2
    parts.append(box("core", (size - 0.1, 0.5, size - 0.1), loc=(cx, -0.27, cz), mat=m["rock_dark"], bev=0.02))
    front = stone_course("ff", cx - half, cx + half, -0.52, -0.02, 0, 0.22, m["rock"], seed=3, row_h=0.25, min_l=0.5, max_l=0.95)
    parts.append(group(front, "foundfront", loc=(0, 0, cz + half - 0.08)))
    # girado π/2: x local → z mundo = -x, así que el tramo va invertido
    side = stone_course("fs", -(cz + half), -(cz - half), -0.52, -0.02, 0, 0.22, m["rock"], seed=4, row_h=0.25, min_l=0.5, max_l=0.95)
    parts.append(group(side, "foundside", loc=(cx + half - 0.08, 0, 0), rot=(0, 1.5707963, 0)))

    floor = group(parts, "TavernFloor")
    cull(floor, (0, -1, 0), (0, 0, -1), (-1, 0, 0))
    return [floor], 2048
