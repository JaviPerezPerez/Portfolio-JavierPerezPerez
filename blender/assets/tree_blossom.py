"""Cerezo viejo de copa ancha, inclinado hacia fuera de la isla. Origen: base del tronco."""
from lib.core import mat_flat, mat_wood

from assets._tree import tree


def build():
    bark = mat_wood("#33241f", "#130c0a", "#5a443a", axis="Z", scale=9, key="bark_cherry")
    leaves = mat_flat("#5a2a44", 0.3, key="blossom_core", edge=0.0, scale=3)
    trunk = [(0, -0.1, 0), (0.12, 1.1, 0.08), (-0.3, 2.3, 0.0), (-0.1, 3.5, 0.2), (0.15, 4.6, 0.1)]
    pads = [
        ((0.3, 6.3, 0.1), 1.55, 0.95),
        ((-1.9, 5.5, 0.7), 1.35, 0.72),
        ((1.9, 5.7, -0.9), 1.3, 0.8),
        ((0.5, 5.4, 1.9), 1.2, 0.7),
        ((-0.9, 5.0, -1.6), 1.2, 0.62),
        ((-2.3, 4.0, -0.5), 0.95, 0.5),
        ((-1.2, 3.9, 2.1), 0.9, 0.52),
    ]
    return tree(bark, leaves, trunk, 0.42, pads, seed=5, squash=0.66), 1024
