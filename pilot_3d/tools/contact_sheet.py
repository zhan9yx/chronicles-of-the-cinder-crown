"""Headless orthographic proofing from actual GLB indices/UVs, no GPU or browser.
This deliberately uses simple diffuse lighting. Final PBR approval belongs in the viewer.
"""

from argparse import ArgumentParser
import numpy as np
from PIL import Image
from validate_glb import read, meshes


def render(models, angle, res, tilt):
    rot = np.radians(angle)
    x = np.array([np.cos(rot), 0, -np.sin(rot)])
    z = np.array([np.sin(rot) * np.cos(tilt), np.sin(tilt), np.cos(rot) * np.cos(tilt)])
    transform = np.stack((x, np.cross(x, z), z), 1)
    cloud = np.concatenate([a["POSITION"] for _, a, _, _ in models]) @ transform
    scale = 0.93 * res / np.ptp(cloud[:, :2], axis=0).max()
    center = (cloud.max(0) + cloud.min(0)) / 2
    frame = np.full((res, res, 3), [31, 55, 63], np.uint8)
    depth = np.full((res, res), -np.inf)
    for mat, a, f, texture in models:
        p = (a["POSITION"] @ transform - center) * scale + res / 2
        n = a["NORMAL"] @ transform
        tri = p[f]
        lo = np.ceil(tri.min(1)).astype(int)
        hi = np.floor(tri.max(1)).astype(int)
        area = (hi[:, 0] - lo[:, 0] + 1) * (hi[:, 1] - lo[:, 1] + 1)
        # Process bounded batches of pixel candidates to limit peak RSS.
        for ids in np.array_split(np.arange(len(f)), max(1, int(area.sum() / 140000))):
            idx = np.repeat(ids, area[ids])
            if not len(idx):
                continue
            k = np.arange(len(idx)) - np.repeat(np.cumsum(area[ids]) - area[ids], area[ids])
            v, u = np.divmod(k, hi[idx, 0] - lo[idx, 0] + 1)
            u += lo[idx, 0]
            v += lo[idx, 1]
            qa, qb, qc = tri[idx].transpose(1, 0, 2)
            dx, dy = u - qa[:, 0], v - qa[:, 1]
            ax, ay = (qb - qa)[:, :2].T
            bx, by = (qc - qa)[:, :2].T
            det = ax * by - bx * ay
            inv = np.divide(1, det, out=np.zeros_like(det), where=abs(det) > 1.0e-10)
            b, c = (dx * by - dy * bx) * inv, (ax * dy - ay * dx) * inv
            use = (b >= 0) & (c >= 0) & (b + c <= 1) & (det != 0)
            if not mat.get("doubleSided"):
                use &= det < 0
            u, v, idx, b, c = (t[use] for t in (u, v, idx, b, c))
            weights = np.stack((1 - b - c, b, c), 1)
            distance = (tri[idx, :, 2] * weights).sum(1)
            np.maximum.at(depth, (v, u), distance)
            use = depth[v, u] == distance
            idx, u, v, weights = idx[use], u[use], v[use], weights[use]

            def interp(values):
                return (values[f[idx]] * weights[:, :, None]).sum(1)

            uv = (interp(a["TEXCOORD_0"]) % 1 * len(texture)).astype(int) % len(texture)
            normal = interp(n)
            normal[normal[:, 2] < 0] *= -1
            light = (
                0.52
                + 0.65 * np.clip(normal @ [-0.42, -0.55, 0.72], 0, 1)
                + 0.28 * np.maximum(0, normal[:, 0])
            )
            light += 0.4 * int("emissiveTexture" in mat)
            pixels = texture[uv[:, 1], uv[:, 0]] * light[:, None] * interp(a["COLOR_0"]) ** 0.45
            frame[v, u] = np.clip(pixels, 0, 255)
    return frame


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("files", nargs="+")
    cli.add_argument("--angles", type=float, nargs="+", default=[18, 90, 192])
    cli.add_argument("--size", type=int, default=500)
    cli.add_argument("--tilt", type=float, default=0.13)
    cli.add_argument("--out", required=True)
    args = cli.parse_args()
    parts = []
    for path in args.files:
        doc, arrays, images = read(path)
        for mat, a, f, _ in meshes(doc, arrays):
            ref = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
            parts.append((mat, a, f, images[doc["textures"][ref]["source"]]))
    Image.fromarray(np.hstack([render(parts, a, args.size, args.tilt) for a in args.angles])).save(args.out)
