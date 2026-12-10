"""
Mesa redonda de taberna con jarras, plato con pan y manzana, y tres taburetes.
Origen: centro de la mesa a ras de suelo. La vela (en (0.1, 0.83, 0.05)) la pone React.
"""
import math

from lib.core import box, cyl, group, lathe, mat_flat, palette, sphere, torus

PI = math.pi


def mug(m, name, loc, foam=True, ry=0.0):
    parts = [
        lathe(f"{name}body", [(0.065, 0), (0.072, 0.02), (0.075, 0.14), (0.07, 0.16)], mat=m["wood_light"], seg=10, cap_top=not foam),
        torus(f"{name}h1", 0.068, 0.008, loc=(0, 0.03, 0), mat=m["iron"], seg=12, rseg=4),
        torus(f"{name}h2", 0.074, 0.008, loc=(0, 0.13, 0), mat=m["iron"], seg=12, rseg=4),
        torus(f"{name}handle", 0.045, 0.013, loc=(0.085, 0.08, 0), rot=(PI / 2, 0, 0), mat=m["wood_dark"], seg=10, rseg=5),
    ]
    if foam:
        parts.append(sphere(f"{name}foam", 0.074, loc=(0, 0.16, 0), scale=(1, 0.45, 1), mat=m["foam"], seg=10, rings=6))
        parts.append(sphere(f"{name}drip", 0.025, loc=(-0.06, 0.15, 0.04), scale=(0.8, 1.4, 0.8), mat=m["foam"], seg=6, rings=4))
    return group(parts, name, loc=loc, rot=(0, ry, 0))


def stool(m, name, loc):
    parts = [
        cyl(f"{name}seat", 0.24, 0.08, r2=0.22, loc=(0, 0.53, 0), mat=m["wood"], seg=12, bev=0.02),
        torus(f"{name}ring", 0.15, 0.015, loc=(0, 0.2, 0), mat=m["wood_dark"], seg=12, rseg=5),
    ]
    for i in range(3):
        a = i * 2 * PI / 3
        leg = [cyl(f"{name}leg{i}", 0.032, 0.52, r2=0.036, loc=(0.15, 0.25, 0), rot=(0, 0, 0.16), mat=m["wood_dark"], seg=6, bev=0.005)]
        parts.append(group(leg, f"{name}legg{i}", rot=(0, a, 0)))
    return group(parts, name, loc=loc)


def build():
    m = palette()
    m["foam"] = mat_flat("#f4ead2", 0.08, key="foam", edge=0.1)
    m["bread"] = mat_flat("#c08a3a", 0.25, key="bread", edge=0.3)
    m["apple"] = mat_flat("#a82a1a", 0.15, key="apple", edge=0.4)
    m["plate"] = mat_flat("#c8b89a", 0.1, key="plate", edge=0.3)
    parts = [
        cyl("top", 0.85, 0.09, loc=(0, 0.78, 0), mat=m["wood"], seg=24, bev=0.025),
        torus("band", 0.855, 0.022, loc=(0, 0.78, 0), mat=m["iron"], seg=32, rseg=6),
        lathe("pedestal", [(0.16, 0.06), (0.1, 0.18), (0.08, 0.35), (0.12, 0.42), (0.08, 0.5), (0.1, 0.66), (0.2, 0.74)], mat=m["wood_dark"], seg=8, wobble=0.02, seed=3),
    ]
    for k in range(8):
        a = k * PI / 4
        parts.append(sphere(f"rivet{k}", 0.016, loc=(math.cos(a) * 0.875, 0.78, math.sin(a) * 0.875), mat=m["gold"], seg=6, rings=4))
    # pies tallados en cruz
    for k in range(4):
        foot = [box(f"foot{k}", (0.55, 0.12, 0.12), loc=(0.27, 0.06, 0), mat=m["wood_dark"], bev=0.02, taper=(0.7, 0.8))]
        foot.append(sphere(f"toe{k}", 0.06, loc=(0.52, 0.05, 0), mat=m["gold"], seg=8, rings=5))
        parts.append(group(foot, f"footg{k}", rot=(0, k * PI / 2 + PI / 4, 0)))
    # sobre la mesa
    parts += [mug(m, "mugA", (0.3, 0.825, 0.15), ry=0.4), mug(m, "mugB", (-0.25, 0.825, 0.3), ry=2.1), mug(m, "mugC", (0.05, 0.825, -0.35), foam=False, ry=-1.2)]
    parts.append(lathe("plate", [(0.0, 0.825), (0.16, 0.825), (0.2, 0.845), (0.19, 0.85)], loc=(-0.2, 0, -0.1), mat=m["plate"], seg=16, cap_bottom=False, cap_top=False))
    parts.append(sphere("bread", 0.08, loc=(-0.22, 0.87, -0.1), scale=(1.4, 0.75, 1.0), mat=m["bread"], seg=12, rings=8))
    for k in range(3):
        parts.append(box(f"score{k}", (0.012, 0.01, 0.1), loc=(-0.3 + k * 0.07, 0.925, -0.1), rot=(0, 0.3, 0), mat=m["wood_dark"], bev=0))
    parts.append(sphere("apple", 0.05, loc=(-0.06, 0.895, -0.02), mat=m["apple"], seg=10, rings=8))
    parts.append(cyl("stem", 0.006, 0.04, loc=(-0.06, 0.955, -0.02), mat=m["wood_dark"], seg=4, bev=0))
    # taburetes
    for i in range(3):
        a = i * 2 * PI / 3 + 0.5
        parts.append(stool(m, f"stool{i}", (math.cos(a) * 1.15, 0, math.sin(a) * 1.15)))
    return [group(parts, "TableSet")], 1024
