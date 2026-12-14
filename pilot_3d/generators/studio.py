"""Shared bind coordinates, materials and decorative fittings."""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
import numpy as np
from mesh_builder import Model, blend, catmull, catenary, drape
from gltf_writer import export

__all__ = [
    "Model",
    "np",
    "blend",
    "catmull",
    "catenary",
    "drape",
    "export",
    "HERO",
    "CLOAK",
    "SOCKET",
    "SIDES",
    "human",
    "stud",
    "cord",
]

HERO = "hero_freeport_wayfarer"
CLOAK = "garment_crimson_corsair_cloak"
SOCKET = (0, 1.42, 0)
SIDES = [(-1, "R"), (1, "L")]


def human():
    m = Model()
    m.joint("Root", None, (0, 0, 0))
    for parent, name, y in [
        ("Root", "Pelvis", 0.89),
        ("Pelvis", "Spine", 1.05),
        ("Spine", "Chest", 1.25),
        ("Chest", "Neck", 1.435),
        ("Neck", "Head", 1.515),
    ]:
        m.joint(name, parent, (0, y, 0))
    for s, key in SIDES:
        for parent, name, x, y, z in [
            ("Chest", "Shoulder", 0.135, 1.392, 0),
            ("Shoulder", "UpperArm", 0.205, 1.355, 0),
            ("UpperArm", "Forearm", 0.342, 1.105, 0.012),
            ("Forearm", "Hand", 0.455, 0.91, 0.062),
            ("Pelvis", "Thigh", 0.099, 0.88, 0),
            ("Thigh", "Shin", 0.123, 0.509, 0.024),
            ("Shin", "Foot", 0.138, 0.115, 0),
        ]:
            m.joint(
                name + "_" + key,
                parent if parent in ("Chest", "Pelvis") else parent + "_" + key,
                (s * x, y, z),
            )
    m.bone = "Chest"
    m.material("Gold", "brass", "#eca94d")
    m.material("Piping", "brocade", "#ffcf72")
    m.material("Ocean", "glass", "#18bcbd")
    return m


def stud(m, mat, x, y, z, r, depth=0.012, n=10):
    m.loft(mat, [(x, y, z), (x, y, z + depth * 0.65), (x, y, z + depth)], [r, r, r * 0.76], n)


def cord(m, mat, path, r=0.004, n=6, steps=1):
    m.loft(mat, path, [r] * len(path), n, steps)
