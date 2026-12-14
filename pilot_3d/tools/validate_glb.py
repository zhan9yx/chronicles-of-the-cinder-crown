"""Strict Freeport bind-space GLB profile. Use from the repository root.
Open sheets are checked against their authored normals. For closed components
we also require positive signed volume after welding UV and normal seams.
"""

import argparse
import json
import struct
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image

LIMITS = {
    "人物": (50000, 1.75, 1.77),
    "生物": (50000, 0.1, 40),
    "房子": (20000, 2, 80),
    "服装": (9000, 0.1, 1.7),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    raw = Path(path).read_bytes()
    magic, version, length, jlen, kind = struct.unpack_from("<4s4I", raw)
    require((magic, version, length, kind) == (b"glTF", 2, len(raw), 0x4E4F534A) and not jlen % 4, "header")
    doc = json.loads(raw[20 : 20 + jlen])
    length, tag = struct.unpack_from("<I4s", raw, 20 + jlen)
    data = raw[28 + jlen :]
    require(tag == b"BIN\0" and len(data) == length and not length % 4, "BIN chunk")
    require(doc["asset"]["version"] == "2.0" and len(doc["buffers"]) == 1, "glTF version or buffers")
    end = doc["buffers"][0]["byteLength"]
    require(0 <= length - end <= 3 and "uri" not in doc["buffers"][0], "buffer length")
    views = []
    for v in doc["bufferViews"]:
        a, size = v.get("byteOffset", 0), v["byteLength"]
        require(v["buffer"] == 0 and a >= 0 and size > 0 and a + size <= end and a % 4 == 0, "bufferView")
        require("byteStride" not in v, "profile requires packed views")
        views.append(data[a : a + size])
    arrays = []
    for a in doc["accessors"]:
        dtype = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
        dims = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]
        require(a["count"] > 0 and a["bufferView"] >= 0 and not a.get("byteOffset", 0), "accessor range")
        arr = np.frombuffer(views[a["bufferView"]], dtype).reshape(a["count"], dims)
        require(np.isfinite(arr).all(), "nonfinite accessor")
        arrays.append(arr)
    images = []
    for desc in doc["images"]:
        require(
            desc["mimeType"] == "image/png" and "uri" not in desc and desc["bufferView"] >= 0,
            "embedded PNG",
        )
        with Image.open(BytesIO(views[desc["bufferView"]])) as image:
            require(image.format == "PNG" and image.size in ((512, 512), (1024, 1024)), "texture size")
            images.append(np.array(image.convert("RGB")))
    return doc, arrays, images


def meshes(doc, arrays):
    for mesh in doc["meshes"]:
        for piece in mesh["primitives"]:
            require(piece.get("mode", 4) == 4 and piece["indices"] >= 0, "indexed triangles")
            f = arrays[piece["indices"]]
            require(f.dtype.kind == "u" and f.shape[1] == 1, "unsigned indices")
            attrs = piece["attributes"]
            require(all(i >= 0 for i in attrs.values()) and piece["material"] >= 0, "indices")
            yield (
                doc["materials"][piece["material"]],
                {k: arrays[i] for k, i in attrs.items()},
                f.reshape(-1, 3),
                attrs,
            )


def winding(p, f, n, label):
    tri = p[f].astype(float)
    a, b, c = tri.transpose(1, 0, 2)
    normal = np.cross(b - a, c - a)
    require(np.all(np.linalg.norm(normal, axis=1) > 1.0e-11), label + " degenerate")
    require(np.all((normal * n[f].mean(1)).sum(1) > 0), label + " reversed face")
    _, weld = np.unique(p, axis=0, return_inverse=True)
    parents = list(range(len(f)))

    def root(i):
        while parents[i] != i:
            parents[i] = parents[parents[i]]
            i = parents[i]
        return i

    edges = {}
    for i, (a, b, c) in enumerate(weld[f].tolist()):
        for x, y in [(a, b), (b, c), (c, a)]:
            key = (min(x, y), max(x, y))
            edges.setdefault(key, []).append((i, x < y))
    for pairs in edges.values():
        if len(pairs) == 2:
            (i, u), (j, v) = pairs
            require(u != v, label + " inconsistent winding")
            parents[root(i)] = root(j)
    opened = {root(i) for pairs in edges.values() if len(pairs) != 2 for i, _ in pairs}
    volumes = np.bincount([root(i) for i in range(len(f))], weights=(normal * tri[:, 0]).sum(1))
    require(
        all(volumes[i] > 0 for i in set(parents) - opened if parents[i] == i), label + " inside-out shell"
    )


def validate(path):
    doc, arrays, images = read(path)
    meta = doc["extras"]["pilot"]
    category = meta["category"]
    budget, lower, upper = LIMITS[category]
    require(meta["id"] == path.stem and meta["file"] == "models/" + path.name, "filename")
    nodes = doc["nodes"]
    require(
        doc["scenes"][doc["scene"]]["nodes"][0] == 0 and nodes[0]["mesh"] == 0 and len(doc["meshes"]) == 1,
        "scene",
    )
    require(
        not set(nodes[0]).intersection(("translation", "rotation", "scale", "matrix")),
        "identity bind transform",
    )
    joints = []
    if "skins" in doc:
        skin = doc["skins"][nodes[0]["skin"]]
        joints = skin["joints"]
        require(len(set(joints)) == len(joints) and skin["skeleton"] in joints, "skin hierarchy")
        bind = arrays[skin["inverseBindMatrices"]].reshape(len(joints), 4, 4)
        positions = {}

        def walk(i, offset):
            require(i not in positions and 0 <= i < len(nodes), "joint cycle or index")
            pos = offset + nodes[i]["translation"]
            positions[i] = pos
            for child in nodes[i].get("children", []):
                walk(child, pos)

        walk(skin["skeleton"], np.zeros(3))
        require(set(joints) <= positions.keys(), "unconnected joints")
        for i, j in enumerate(joints):
            expected = np.eye(4)
            expected[3, :3] = -positions[j]
            require(np.allclose(expected, bind[i]), "inverse bind mismatch")
        if category in ("服装", "人物"):
            require(meta.get("socket") == [0, 1.42, 0], "cape socket")
            sockets = [p for j, p in positions.items() if nodes[j]["name"] == "cape.root"]
            require(
                len(sockets) == 1 and np.allclose(sockets[0], meta["socket"], atol=1e-6, rtol=0),
                "cape.root elevation",
            )
            require(
                any(
                    nodes[j]["name"] == "Neck" and np.allclose(positions[j], [0, 1.435, 0]) for j in joints
                ),
                "neck anchor",
            )
    elif category != "房子":
        raise ValueError("missing skeleton")

    def texture(ref):
        i = ref["index"]
        require(0 <= i < len(doc["textures"]), "texture index")
        source = doc["textures"][i]["source"]
        require(0 <= source < len(images), "image index")
        return images[source]

    total, points = 0, []
    for mat, a, f, ids in meshes(doc, arrays):
        name = mat["name"]
        p, n = a["POSITION"], a["NORMAL"]
        for key, width in [
            ("POSITION", 3),
            ("NORMAL", 3),
            ("TANGENT", 4),
            ("TEXCOORD_0", 2),
            ("COLOR_0", 3),
        ]:
            require(a[key].shape == (len(p), width) and a[key].dtype.kind == "f", name + " " + key)
        require(
            f.max() < len(p) and np.allclose(np.linalg.norm(n, axis=1), 1, atol=0.0001),
            name + " indices or normals",
        )
        t = a["TANGENT"]
        require(
            np.allclose(np.linalg.norm(t[:, :3], axis=1), 1, atol=0.0001)
            and np.all(abs(t[:, 3]) == 1)
            and np.max(abs((t[:, :3] * n).sum(1))) < 0.001,
            name + " tangents",
        )
        require(np.ptp(a["TEXCOORD_0"], axis=0).min() > 0.00001, name + " UV extent")
        bounds = doc["accessors"][ids["POSITION"]]
        require(
            np.allclose(bounds["min"], p.min(0)) and np.allclose(bounds["max"], p.max(0)), name + " bounds"
        )
        winding(p, f, n, name)
        if joints:
            j, w = a["JOINTS_0"], a["WEIGHTS_0"]
            require(
                j.shape == w.shape == (len(p), 4)
                and j.dtype == np.uint16
                and j.max() < len(joints)
                and w.min() >= 0
                and np.allclose(w.sum(1), 1),
                name + " weights",
            )
        pbr = mat["pbrMetallicRoughness"]
        base = texture(pbr["baseColorTexture"])
        normal = texture(mat["normalTexture"])
        orm = texture(pbr["metallicRoughnessTexture"])
        ao = texture(mat["occlusionTexture"])
        require(
            base.std((0, 1)).max() > 1
            and normal[:, :, 0].std() > 0.5
            and orm[:, :, 1].std() > 0.5
            and ao[:, :, 0].std() > 0.5,
            name + " flat PBR texture",
        )
        if "emissiveTexture" in mat:
            texture(mat["emissiveTexture"])
        total += len(f)
        points.append(p)
    require(0 < total <= budget, "triangle budget")
    p = np.concatenate(points)
    low, high = p.min(0), p.max(0)
    size = high - low
    require(np.all(size > 0.02) and np.all(size < 120) and lower - 0.005 <= size[1] <= upper, "metre scale")
    if category == "人物":
        require(abs(size[1] - 1.75) < 1.0e-4, "character must be 1.75 m tall")
    if category == "服装" and meta.get("mount"):
        mount = meta["mount"]
        matches = [j for j in joints if nodes[j]["name"] == mount]
        require(len(matches) == 1, "unknown module anchor")
        anchor = positions[matches[0]]
        require(np.linalg.norm(np.clip(anchor, low, high) - anchor) < 0.32, "module off anchor")
        require(-0.02 <= low[1] and high[1] <= 2.1, "module height")
    elif category == "服装":
        require(
            0.18 < low[1] < 0.72 and 1.42 <= high[1] < 1.8 and np.any(np.abs(p[:, 1] - 1.42) < 0.005),
            "garment elevation",
        )
    else:
        require(abs(low[1]) <= 0.02, "ground plane")
    print(
        f"PASS {path.name}: {total} tris, {len(doc['materials'])} materials, {len(images)} textures, "
        f"{path.stat().st_size} bytes, {len(joints)} joints, min={low.round(5)} max={high.round(5)} size={size.round(5)}"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+", type=Path)
    args = parser.parse_args()
    failures = 0
    for path in args.files:
        try:
            validate(path)
        except Exception as error:
            print("FAIL", path, type(error).__name__, error)
            failures += 1
    print(f"{len(args.files) - failures}/{len(args.files)} PASS")
    raise SystemExit(int(failures > 0))
