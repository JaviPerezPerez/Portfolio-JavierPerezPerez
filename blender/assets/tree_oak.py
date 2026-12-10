"""Roble del bosque (tipo Elwynn). Origen: base del tronco."""
from lib.core import group, mat_leaf, mat_wood

from assets._tree import tree


def build():
    bark = mat_wood("#5a3a24", "#2a1a0e", "#7a5434", axis="Z", scale=9, key="bark")
    leaves = mat_leaf("#8cc24a", "#4f8a2c", "#2a5418", key="oak_leaf")
    return [group(tree(bark, leaves, 3.4, 0.36, 0.22, seed=8, n_clumps=11, spread=1.55, size=1.05), "TreeOak")], 1024
