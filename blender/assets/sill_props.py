"""
Escritorio improvisado del mensajero sobre la repisa de la ventana-luna: fajos de cartas atadas,
tintero, pluma, barra de lacre, sello y palmatoria.
Origen: centro del círculo de la ventana (repisa en y = -0.97, canto en z = 0.72).
La vela de la palmatoria (en (-0.72, -0.94, 0.42)) la pone React.
"""
import math
import random

from lib.core import box, catmull, cyl, flat_quad, group, lathe, mesh_from, palette, sphere, torus, tube

PI = math.pi
Y = -0.97


def bundle(m, name, n, loc, ry, seed):
    """Fajo de sobres descuadrados, atado con cordel en cruz y lacrado."""
    rnd = random.Random(seed)
    parts, y = [], 0.0
    for k in range(n):
        h = rnd.uniform(0.012, 0.018)
        e = [box("e", (0.27 + rnd.uniform(-0.03, 0.02), h, 0.18 + rnd.uniform(-0.015, 0.015)), loc=(0, h / 2, 0), mat=m["paper_plain" if k % 3 else "paper_flat"], bev=0.003, segs=1)]
        parts.append(group(e, f"{name}{k}", loc=(rnd.uniform(-0.01, 0.01), y, rnd.uniform(-0.01, 0.01)), rot=(0, rnd.uniform(-0.1, 0.1), 0)))
        y += h
    for w, d in ((0.29, 0.007), (0.007, 0.205)):
        parts.append(box(f"{name}s{w}", (w, y + 0.008, d), loc=(0, y / 2, 0), mat=m["leather"], bev=0.002, segs=1))
    parts.append(cyl(f"{name}seal", 0.028, 0.012, loc=(0, y + 0.007, 0), mat=m["wax_red"], seg=14, bev=0.004))
    parts.append(torus(f"{name}sealr", 0.016, 0.003, loc=(0, y + 0.013, 0), mat=m["wax_red"], seg=12, rseg=4))
    return group(parts, name, loc=loc, rot=(0, ry, 0))


def build():
    m = palette()
    parts = [
        bundle(m, "b1", 7, (0.52, Y, 0.3), 0.35, 3),
        bundle(m, "b2", 4, (0.86, Y, 0.38), -0.5, 5),
        bundle(m, "b3", 3, (0.55, Y + 0.105, 0.29), -0.15, 9),
    ]
    # carta suelta, abierta, que asoma por el canto
    parts.append(group([flat_quad("open", 0.2, 0.27, mat=m["paper_flat"], rot=(-PI / 2, 0, 0), curl=0.035)], "openg", loc=(-0.36, Y + 0.004, 0.52), rot=(0, 0.35, 0)))
    # tintero de vidrio oscuro con pluma
    parts.append(lathe("ink", [(0.05, 0), (0.056, 0.012), (0.056, 0.045), (0.03, 0.062), (0.024, 0.072), (0.031, 0.08)], loc=(-0.5, Y, 0.3), mat=m["dark"], seg=8, cap_top=False))
    parts.append(torus("inkr", 0.029, 0.005, loc=(-0.5, Y + 0.08, 0.3), mat=m["gold"], seg=12, rseg=5))
    q = [p for p, _ in catmull([(-0.5, Y + 0.05, 0.3), (-0.53, Y + 0.2, 0.28), (-0.6, Y + 0.36, 0.25), (-0.7, Y + 0.46, 0.22)], 12)]
    parts.append(tube("quill", q, [0.0045 - 0.0003 * i for i in range(13)], m["paper_plain"], seg=5))
    verts, faces = [], []
    for i in range(4, 13):  # barbas de la pluma
        p = q[i]
        w = 0.036 * math.sin(PI * (i - 3) / 10.5) ** 0.6
        verts += [(p[0] - w * 0.8, p[1] - w, p[2]), (p[0], p[1], p[2] + 0.004), (p[0] + w * 0.8, p[1] + w, p[2]), (p[0], p[1], p[2] - 0.004)]
    for i in range(8):
        a, b = i * 4, i * 4 + 4
        faces += [(a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k) for k in range(4)]
    parts.append(mesh_from("vane", verts, faces, m["feather"], 40))
    # barra de lacre y sello de mango torneado
    parts.append(group([cyl("wax", 0.011, 0.15, mat=m["wax_red"], seg=8, rot=(0, 0, PI / 2), bev=0.002)], "waxg", loc=(0.2, Y + 0.012, 0.5), rot=(0, 0.5, 0)))
    parts.append(lathe("stamp", [(0.026, 0), (0.026, 0.012), (0.012, 0.022), (0.017, 0.05), (0.022, 0.07), (0.014, 0.088), (0.004, 0.092)], loc=(0.29, Y, 0.38), mat=m["gold"], seg=12))
    # palmatoria
    parts.append(lathe("dish", [(0.05, 0), (0.085, 0.008), (0.1, 0.026), (0.094, 0.027), (0.05, 0.014)], loc=(-0.72, Y, 0.42), mat=m["gold"], seg=18, cap_top=True))
    parts.append(torus("dishring", 0.028, 0.006, loc=(-0.72, Y + 0.022, 0.545), mat=m["gold"], seg=12, rseg=5))
    parts.append(sphere("drip", 0.05, loc=(-0.72, Y + 0.016, 0.42), scale=(1, 0.35, 1), mat=m["paper_plain"], seg=10, rings=6))
    return [group(parts, "SillProps")], 1024
