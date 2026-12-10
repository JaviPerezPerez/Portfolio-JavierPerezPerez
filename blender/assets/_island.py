"""Forma compartida de la isla (coincide con src/scene/diorama/Island.tsx: R=8.2, césped a y=-0.45)."""
import math
import random

R = 8.2
TOP = -0.45
HOUSE = 4.0 + 0.9  # medio lado de la zona ocupada por la taberna
PATH = [(1.2, TOP + 0.02, 5.0), (1.8, TOP + 0.02, 5.6), (3.6, TOP + 0.02, 6.6), (5.2, TOP + 0.02, 6.1)]


def radius(a):
    """Contorno irregular, determinista."""
    return R * (0.95 + 0.03 * math.sin(a * 3) + 0.025 * math.sin(a * 7 + 1.3) + 0.015 * math.sin(a * 13 + 0.4))


def is_free(x, z, margin=1.3):
    if -HOUSE < x < HOUSE and -HOUSE < z < HOUSE:
        return False
    return all(math.hypot(px - x, pz - z) >= margin for px, _, pz in PATH)


def scatter(seed, n, min_r=0.0, max_r=R - 0.7, margin=1.3):
    rnd = random.Random(seed)
    out, guard = [], 0
    while len(out) < n and guard < n * 60:
        guard += 1
        a = rnd.uniform(0, 2 * math.pi)
        d = math.sqrt(rnd.uniform((min_r / R) ** 2, 1)) * max_r
        x, z = math.cos(a) * d, math.sin(a) * d
        if d < radius(a) - 0.7 and is_free(x, z, margin):
            out.append((x, z, rnd))
    return out
