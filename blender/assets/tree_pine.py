"""
Pino negro japonés (kuromatsu): tronco en zigzag y copas en almohadillas horizontales
separadas, con aire entre ellas. Origen: base del tronco.
"""
from lib.core import mat_flat, mat_wood

from assets._tree import tree


def build():
    bark = mat_wood("#3a2a22", "#150d0a", "#624a3a", axis="Z", scale=7, key="bark_pine")
    leaves = mat_flat("#14251f", 0.3, key="pine_core", edge=0.0, scale=3)
    trunk = [(0, -0.1, 0), (0.35, 0.9, 0.05), (0.05, 2.0, -0.15), (0.55, 3.1, 0.05), (0.25, 4.2, 0.1), (0.45, 5.0, 0.0)]
    pads = [
        ((0.45, 5.5, 0.0), 0.95, 0.96),
        ((-0.75, 4.5, 0.35), 0.85, 0.78),
        ((1.6, 4.1, -0.3), 0.95, 0.68),
        ((0.3, 3.7, -1.25), 0.8, 0.6),
        ((0.9, 3.1, 1.15), 0.9, 0.5),
        ((-1.25, 2.85, -0.3), 0.95, 0.42),
        ((1.95, 2.3, 0.4), 0.8, 0.34),
    ]
    return tree(bark, leaves, trunk, 0.34, pads, seed=8, squash=0.42), 1024
