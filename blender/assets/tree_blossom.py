"""Cerezo pandaren en flor, con pétalos caídos alrededor. Origen: base del tronco."""
import math
import random

from lib.core import group, mat_flat, mat_leaf, mat_wood, rock

from assets._tree import tree


def build():
    bark = mat_wood("#4a2e22", "#22140e", "#6e4a38", axis="Z", scale=9, key="bark_cherry")
    leaves = mat_leaf("#ffd0e2", "#ef94b8", "#b85a84", key="blossom")
    parts = tree(bark, leaves, 4.0, 0.3, -0.38, seed=5, n_clumps=10, spread=1.45, size=1.0)
    petal = mat_flat("#f2a2c0", 0.2, key="petal_fallen", edge=0.1)
    rnd = random.Random(4)
    for k in range(40):
        a = rnd.uniform(0, 6.28)
        d = rnd.uniform(0.5, 2.4)
        parts.append(rock(f"petal{k}", 0.05, loc=(math.cos(a) * d - 0.6, 0.01, math.sin(a) * d), scale=(1.2, 0.15, 0.8), mat=petal, seed=k, subdiv=1, jit=0.2))
    return [group(parts, "TreeBlossom")], 1024
