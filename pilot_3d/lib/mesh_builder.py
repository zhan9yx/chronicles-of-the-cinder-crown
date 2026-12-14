"""Right handed metres. Surface rows run along a path, columns around it.
All geometry is baked in bind space. Split seams keep independent UVs.
"""

from collections import defaultdict
import math
import numpy as np


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-15)


def catmull(points, steps=3):
    p = np.asarray(points, float)
    a, b, c, d = (np.pad(p, ((1, 1), (0, 0)), mode="edge")[i : i + len(p) - 1] for i in range(4))
    t = np.arange(steps)[None, :, None] / steps
    vals = [x[:, None] for x in (b, (c - a) / 2, a - 2.5 * b + 2 * c - d / 2, (-a + 3 * b - 3 * c + d) / 2)]
    return np.vstack(
        ((vals[0] + t * (vals[1] + t * (vals[2] + t * vals[3]))).reshape(-1, p.shape[1]), p[-1])
    )


def catmull_clark(vertices, polygons, iterations=1):
    """Return refined vertices and quads. Use boundary edges for pinned seams.
    Triangulate each output quad (a,b,c,d) as (a,b,c) and (a,c,d) after refinement.
    """
    p = np.asarray(vertices, float)
    faces = [list(face) for face in polygons]

    def edge(a, b):
        return (min(a, b), max(a, b))

    for _ in range(iterations):
        centroids = [p[face].mean(0) for face in faces]
        owners, around, adj = defaultdict(list), defaultdict(list), defaultdict(set)
        for i, face in enumerate(faces):
            for j, a in enumerate(face):
                b = face[j - 1]
                owners[edge(a, b)].append(i)
                around[a].append(i)
                adj[a].add(b)
                adj[b].add(a)
        out = list(p) + centroids
        points, boundary = {}, defaultdict(list)
        for (a, b), ids in owners.items():
            points[a, b] = len(out)
            if len(ids) == 2:
                out.append((p[a] + p[b] + centroids[ids[0]] + centroids[ids[1]]) / 4)
            elif len(ids) == 1:
                out.append((p[a] + p[b]) / 2)
                boundary[a].append(b)
                boundary[b].append(a)
            else:
                raise ValueError("Non-manifold Catmull-Clark edge")
        for i, ids in around.items():
            n = len(ids)
            if boundary[i]:
                if len(boundary[i]) != 2:
                    raise ValueError("Non-manifold boundary")
                out[i] = (6 * p[i] + p[boundary[i]].sum(0)) / 8
            else:
                face_mean = np.mean([centroids[k] for k in ids], 0)
                neighbour_mean = p[list(adj[i])].mean(0)
                out[i] = (face_mean + neighbour_mean + (n - 2) * p[i]) / n
        refined = []
        for i, face in enumerate(faces):
            for k, a in enumerate(face):
                refined.append(
                    [
                        a,
                        points[edge(a, face[(k + 1) % len(face)])],
                        len(p) + i,
                        points[edge(face[k - 1], a)],
                    ]
                )
        p, faces = np.array(out), refined
    return p, np.asarray(faces, int)


def loop_subdivide(vertices, triangles, iterations=1):
    """Warren's Loop weights, including open boundary masks. Subdivide before UVs."""
    p, f = np.asarray(vertices, float), np.asarray(triangles, int)
    for _ in range(iterations):
        opposite, neighbours = defaultdict(list), defaultdict(set)
        for face in f:
            for a, b, c in (face, np.roll(face, 1), np.roll(face, 2)):
                opposite[tuple(sorted((a, b)))].append(c)
                neighbours[a].add(b)
                neighbours[b].add(a)
        q, ids, boundary = list(p), {}, defaultdict(list)
        for (a, b), other in opposite.items():
            ids[a, b] = ids[b, a] = len(q)
            if len(other) == 1:
                q.append((p[a] + p[b]) / 2)
                boundary[a].append(b)
                boundary[b].append(a)
            elif len(other) == 2:
                q.append((3 * (p[a] + p[b]) + p[other].sum(0)) / 8)
            else:
                raise ValueError("Non-manifold Loop edge")
        for i, adj in neighbours.items():
            n = len(adj)
            beta = 3 / 16 if n == 3 else 3 / (8 * n)
            if boundary[i]:
                q[i] = 0.75 * p[i] + 0.125 * p[boundary[i]].sum(0)
            else:
                q[i] = (1 - n * beta) * p[i] + beta * p[list(adj)].sum(0)
        out = []
        for a, b, c in f:
            x, y, z = ids[a, b], ids[b, c], ids[c, a]
            out.extend([(a, x, z), (x, b, y), (z, y, c), (x, y, z)])
        p, f = np.array(q), np.array(out)
    return p, f


def planar(p, axes=(0, 1), scale=1):
    return np.asarray(p)[:, axes] * scale


def cylindrical(p):
    x, y, z = np.asarray(p).T
    return np.stack((0.5 + np.arctan2(x, z) / (2 * np.pi), y), 1)


def box_uv(p, f, scale=1):
    """Dominant-axis projection, with UV cuts between projection charts."""
    tri = np.asarray(p)[f]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    axis = np.argmax(abs(n), axis=1)
    uv = np.empty((len(f), 3, 2))
    for i in range(3):
        uv[axis == i] = tri[axis == i][:, :, [(i + 1) % 3, (i + 2) % 3]]
    return uv * scale


def split_normals(p, f, uv, crease, sharp):
    """Join corners only across smooth shared edges. UV cuts share normals."""
    a, b, c = p[f].transpose(1, 0, 2)
    raw = np.cross(b - a, c - a)
    if np.any(np.linalg.norm(raw, axis=1) < 1e-11):
        raise ValueError("Degenerate surface")
    fn = unit(raw)
    # Reunite the seam of closed parametric rings before testing creases.
    _, weld = np.unique(p.round(8), axis=0, return_inverse=True)
    wf = weld[f]
    parents = list(range(f.size))

    def root(i):
        while parents[i] != i:
            parents[i] = parents[parents[i]]
            i = parents[i]
        return i

    edges = {}
    threshold = math.cos(math.radians(crease))
    cuts = {tuple(sorted(weld[[a, b]])) for a, b in sharp}
    for i, face in enumerate(wf):
        for j in range(3):
            k = (j + 1) % 3
            a, b = face[j], face[k]
            key = (min(a, b), max(a, b))
            x, y = (3 * i + j, 3 * i + k) if a < b else (3 * i + k, 3 * i + j)
            if key in edges and key not in cuts:
                h, left, right = edges[key]
                if fn[i] @ fn[h] >= threshold:
                    parents[root(x)] = root(left)
                    parents[root(y)] = root(right)
            edges[key] = (i, x, y)
    group = np.array([root(i) for i in range(f.size)])
    tri = p[f]
    e1, e2 = (unit(np.roll(tri, i, 1) - tri) for i in (1, -1))
    angles = np.arccos(np.clip((e1 * e2).sum(2), -1, 1))
    sums = np.zeros((f.size, 3))
    np.add.at(sums, group, (angles[:, :, None] * fn[:, None]).reshape(-1, 3))
    coords = uv[f] if uv.ndim == 2 else uv
    _, first, idx = np.unique(
        np.column_stack((group, coords.reshape(-1, 2))), axis=0, return_index=True, return_inverse=True
    )
    return (
        tri.reshape(-1, 3)[first],
        idx.reshape(-1, 3),
        unit(sums[group[first]]),
        coords.reshape(-1, 2)[first],
    )


def tangents(p, f, n, uv):
    a, b, c = p[f].transpose(1, 0, 2)
    i, j, k = uv[f].transpose(1, 0, 2)
    u, v = (j - i).T
    s, t = (k - i).T
    det = u * t - s * v
    inv = np.divide(1, det, out=np.zeros_like(det), where=abs(det) > 1e-12)[:, None]

    def accum(x):
        r = np.zeros_like(p)
        for col in f.T:
            np.add.at(r, col, x)
        return r

    tan = accum(((b - a) * t[:, None] - (c - a) * v[:, None]) * inv)
    bit = accum(((c - a) * u[:, None] - (b - a) * s[:, None]) * inv)
    tan -= n * (n * tan).sum(1, keepdims=True)
    bad = np.linalg.norm(tan, axis=1) < 1e-9
    tan[bad] = np.cross(n[bad], np.eye(3)[abs(n[bad]).argmin(1)])
    tan = unit(tan)
    return np.column_stack((tan, np.where((np.cross(n, tan) * bit).sum(1) < 0, -1, 1)))


def cavity(p, f, n):
    """Local horizon estimate. Concave one-ring edges occlude more light."""
    score, count = np.zeros((2, len(p)))
    for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)):
        i, j = f[:, a], f[:, b]
        np.add.at(score, i, np.maximum(0, (unit(p[j] - p[i]) * n[i]).sum(1)))
        np.add.at(count, i, 1)
    return np.clip(0.96 - 0.62 * score / np.maximum(count, 1) + 0.04 * n[:, 1], 0.48, 1)


def blend(a, b, axis, start, end):
    """Linearly cross-fade joint names between two bind-space planes."""

    def weights(p):
        t = np.clip((p[axis] - start) / (end - start), 0, 1)
        return {a: 1 - t, b: t}

    return weights


def frames(path, axis=(1, 0, 0)):
    t = unit(np.gradient(path, axis=0))
    u = np.array(axis, float)
    for i, d in enumerate(t):
        if i:
            # Rotation-minimising transport by the shortest arc.
            prev = t[i - 1]
            u = u - (prev + d) * (u @ d) / max(1 + prev @ d, 1e-10)
        if abs(u @ d) > 0.999:
            u = np.eye(3)[abs(d).argmin()]
        u = unit(u - d * (u @ d))
        yield u, np.cross(u, d)


def catenary(u, sag=0.1):
    """Symmetric suspension, negative maximum deflection at u=.5."""
    return sag * (np.cosh(2 * np.asarray(u) - 1) - np.cosh(1)) / (np.cosh(1) - 1)


def drape(top, width, length, folds=7, sag=0.07, flare=0.3, depth=0.04, cols=40, rows=22):
    u, v = np.meshgrid(np.linspace(0, 1, cols + 1), np.linspace(0, 1, rows + 1))
    return (
        np.stack(
            (
                (u - 0.5) * (width + v * flare),
                -v * length + catenary(u, sag),
                depth * (0.3 + 0.7 * v) * np.sin(2 * np.pi * folds * u),
            ),
            2,
        )
        + top
    )


class Model:
    def __init__(self):
        self.parts = defaultdict(list)
        self.materials = {}
        self.bones = {}
        self.bone = None

    def material(self, name, kind, color, **options):
        self.materials[name] = (kind, color, options)
        return name

    def joint(self, name, parent, position):
        if parent is not None and parent not in self.bones:
            raise KeyError(parent)
        self.bones[name] = (parent, np.array(position, float))

    def add(self, mat, p, f, uv=None, crease=68, sharp=(), bone=None, scale=1, flip=False):
        p, f = np.asarray(p, float), np.asarray(f, int)
        if flip:
            f = f[:, ::-1]
        uv = box_uv(p, f, scale) if uv is None else np.asarray(uv, float)
        p, f, n, uv = split_normals(p, f, uv, crease, sharp)
        shade = cavity(p, f, n)
        arrays = dict(
            POSITION=p,
            NORMAL=n,
            TEXCOORD_0=uv,
            TANGENT=tangents(p, f, n, uv),
            COLOR_0=np.repeat(shade[:, None], 3, axis=1),
        )
        if self.bones:
            ids = {name: i for i, name in enumerate(self.bones)}
            j = np.zeros((len(p), 4), int)
            w = np.zeros_like(j, float)
            bind = bone or self.bone
            if callable(bind):
                for i, point in enumerate(p):
                    for k, (name, weight) in enumerate(bind(point).items()):
                        j[i, k], w[i, k] = ids[name], weight
            else:
                j[:, 0], w[:, 0] = ids[bind], 1
            if np.any(w < 0) or np.any(w.sum(1) <= 0):
                raise ValueError("Weights must be nonnegative and not all zero")
            j[w == 0] = 0
            arrays.update(JOINTS_0=j, WEIGHTS_0=w / w.sum(1, keepdims=True))
        self.parts[mat].append((arrays, f))

    def grid(self, mat, grid, repeat=(1, 1), caps=False, uv=None, **opts):
        g = np.asarray(grid, float)
        rows, cols = g.shape[:2]
        if rows < 2 or cols < 2 or g.shape[2:] != (3,):
            raise ValueError("A grid needs at least 2 by 2 XYZ points")
        if uv is None:
            uv = np.stack(np.meshgrid(np.linspace(0, repeat[0], cols), np.linspace(0, repeat[1], rows)), 2)
        a = np.arange(rows * cols).reshape(rows, cols)[:-1, :-1].ravel()
        f = np.vstack((np.stack((a, a + 1, a + cols), 1), np.stack((a + cols, a + 1, a + cols + 1), 1)))
        self.add(mat, g.reshape(-1, 3), f, np.array(uv).reshape(-1, 2), **opts)
        if caps:
            for end in (0, -1):
                ring = g[end, :-1]
                cap = np.vstack((ring, ring.mean(0)))
                i = np.arange(len(ring))
                faces = np.stack((i, (i + 1) % len(i), i * 0 + len(i)), 1)
                self.add(mat, cap, faces if end else faces[:, ::-1], **opts)

    def loft(self, mat, path, radii, n=12, steps=1, axis=(1, 0, 0), profile=None, caps=True, **opts):
        """Radii per station are scalars or (lateral,depth). Profile receives radians."""
        r = np.array([[x, x] if np.isscalar(x) else x for x in radii])
        curve = catmull(np.column_stack((path, r)), steps)
        a = np.linspace(-np.pi, np.pi, n + 1)
        x, z = (np.sin(a), np.cos(a)) if profile is None else profile(a)
        g = [
            pt[:3] + u * x[:, None] * max(pt[3], 0.0004) + v * z[:, None] * max(pt[4], 0.0004)
            for pt, (u, v) in zip(curve, frames(curve[:, :3], axis))
        ]
        self.grid(mat, g, caps=caps, **opts)

    def lathe(self, mat, stations, n=16, center=(0, 0), power=1, warp=None, caps=True, **opts):
        """Ascending (y,rx[,rz[,offsetZ[,offsetX]]]) rings, seam along -Z."""
        a = np.linspace(-np.pi, np.pi, n + 1)
        x, z = (np.sign(x) * abs(x) ** power for x in (np.sin(a), np.cos(a)))
        rings = []
        for row in stations:
            y, w, d, dz, dx = (list(row) + [row[1]] * (len(row) == 2) + [0, 0])[:5]
            g = np.stack((center[0] + dx + x * w, a * 0 + y, center[1] + dz + z * d), 1)
            rings.append(warp(g, a) if warp else g)
        self.grid(mat, rings, caps=caps, **opts)

    def box(self, mat, center, size, bevel=0.015, basis=None, **opts):
        """Chamfered rectangular extrusion, local axes in rows of basis."""
        x, y, z = np.array(size) * 0.5
        b = min(bevel, 0.45 * min(x, y, z))
        rings = []
        for h, inset in [(-y, b), (-y + b, 0), (y - b, 0), (y, b)]:
            w, d = x - inset, z - inset
            c = b - 0.55 * inset
            rings.extend(
                [
                    (w - c, h, d),
                    (w, h, d - c),
                    (w, h, -d + c),
                    (w - c, h, -d),
                    (-w + c, h, -d),
                    (-w, h, -d + c),
                    (-w, h, d - c),
                    (-w + c, h, d),
                ]
            )
        f = []
        for i in range(24):
            j = (i // 8) * 8 + (i + 1) % 8
            f.extend([(i, j, i + 8), (i + 8, j, j + 8)])
        for i in range(1, 7):
            f.extend([(0, i + 1, i), (24, 24 + i, 25 + i)])
        p = np.array(rings)
        if basis is not None:
            p = p @ np.asarray(basis)
        self.add(mat, p + center, f, crease=32, **opts)

    def beam(self, mat, a, b, w, d=None, bevel=0.012, axis=(0, 0, 1), **opts):
        y = unit(np.subtract(b, a))
        if abs(y @ axis) > 0.999:
            axis = (1, 0, 0)
        x = unit(np.cross(y, axis))
        self.box(
            mat,
            np.add(a, b) / 2,
            (w, np.linalg.norm(np.subtract(b, a)), d or w),
            bevel,
            [x, y, np.cross(x, y)],
            **opts,
        )
