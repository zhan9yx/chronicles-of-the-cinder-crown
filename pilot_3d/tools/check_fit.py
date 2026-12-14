"""Detect non-coplanar triangle crossings in the shared, unposed bind frame."""

from pathlib import Path
import sys
import numpy as np
from validate_glb import read, meshes


def surfaces(path):
    doc, arrays, _ = read(path)
    for mat, attrs, f, _ in meshes(doc, arrays):
        yield mat["name"], attrs["POSITION"][f].astype(float)


def candidates(a, b):
    # Sweep broad phase on Y, then prune overlapping boxes on all axes.
    lo, hi = b.min(1), b.max(1)
    left, right = a.min(1), a.max(1)
    order = np.argsort(lo[:, 1])
    limits = np.searchsorted(lo[order, 1], right[:, 1], side="right")
    for i, limit in enumerate(limits):
        idx = order[:limit]
        idx = idx[hi[idx, 1] >= left[i, 1]]
        matches = idx[((hi[idx] >= left[i]) & (lo[idx] <= right[i])).all(1)]
        if len(matches):
            yield np.column_stack((np.full(len(matches), i), matches))


def hits(a, b):
    # Moller-Trumbore tests for all three finite edges against another face.
    sub = np.roll(a, -1, axis=1) - a
    edge, other = b[:, 1:2] - b[:, :1], b[:, 2:] - b[:, :1]
    h = np.cross(sub, other)
    det = (edge * h).sum(2)
    inv = np.divide(1, det, out=np.zeros_like(det), where=abs(det) > 1e-14)
    s = a - b[:, :1]
    q = np.cross(s, edge)
    u, v, t = ((x * y).sum(2) * inv for x, y in ((s, h), (sub, q), (other, q)))
    return ((u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < 1)).any(1)


def check(hero, cape):
    body = list(surfaces(hero))
    names = np.concatenate([np.repeat(name, len(p)) for name, p in body])
    full = np.concatenate([p for _, p in body])
    count = 0
    for name, tri in surfaces(cape):
        pairs = list(candidates(tri, full))
        if not pairs:
            continue
        i, j = np.concatenate(pairs).T
        crossing = hits(tri[i], full[j]) | hits(full[j], tri[i])
        count += crossing.sum()
        for other in np.unique(names[j[crossing]]):
            region = tri[i[crossing & (names[j] == other)]]
            print(name, other, len(region), region.min((0, 1)).round(3), region.max((0, 1)).round(3))
    print("Bind pose intersecting face pairs:", count)
    return int(count > 0)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2] / "public/pilot-3d/models"
    raise SystemExit(
        check(
            *(
                sys.argv[1:]
                or [root / "hero_freeport_wayfarer.glb", root / "garment_crimson_corsair_cloak.glb"]
            )
        )
    )
