"""Subset of core glTF 2.0. One draw primitive per material, no external URIs."""

import fcntl
import json
import struct
from pathlib import Path
import numpy as np
from atelier import bake

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public/pilot-3d"


def encode(model, entry):
    doc = dict(
        asset=dict(version="2.0", generator="Freeport Atelier"),
        scene=0,
        scenes=[dict(nodes=[0])],
        nodes=[dict(name=entry["id"], mesh=0)],
        meshes=[dict(primitives=[])],
        materials=[],
        images=[],
        textures=[],
        accessors=[],
        bufferViews=[],
        extras=dict(pilot=entry),
    )
    data = bytearray()

    def view(raw, target=None):
        data.extend(bytes(-len(data) % 4))
        desc = dict(buffer=0, byteOffset=len(data), byteLength=len(raw))
        if target:
            desc["target"] = target
        doc["bufferViews"].append(desc)
        data.extend(raw)
        return len(doc["bufferViews"]) - 1

    def accessor(array, dtype="<f4", target=None, bounds=False):
        a = np.asarray(array, dtype=dtype)
        desc = dict(
            bufferView=view(a.tobytes(), target),
            count=len(a),
            type={1: "SCALAR", 2: "VEC2", 3: "VEC3", 4: "VEC4", 16: "MAT4"}[a.shape[1]],
            componentType={"<f4": 5126, "<u2": 5123, "<u4": 5125}[dtype],
        )
        if bounds:
            desc.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        doc["accessors"].append(desc)
        return len(doc["accessors"]) - 1

    seen = {}

    def texture(raw):
        if raw not in seen:
            seen[raw] = len(seen)
            doc["images"].append(dict(bufferView=view(raw), mimeType="image/png"))
            doc["textures"].append(dict(source=seen[raw]))
        return dict(index=seen[raw])

    if model.bones:
        indices = {name: i + 1 for i, name in enumerate(model.bones)}
        inverse = []
        for name, (parent, pos) in model.bones.items():
            offset = pos.copy()
            if parent:
                offset -= model.bones[parent][1]
                doc["nodes"][indices[parent]].setdefault("children", []).append(indices[name])
            else:
                doc["scenes"][0]["nodes"].append(indices[name])
            doc["nodes"].append(dict(name=name, translation=offset.tolist()))
            m = np.eye(4)
            m[:3, 3] = -pos
            inverse.append(m.T.ravel())
        doc["skins"] = [
            dict(joints=list(indices.values()), skeleton=1, inverseBindMatrices=accessor(inverse))
        ]
        doc["nodes"][0]["skin"] = 0
        if "socket" in entry:
            parent = indices["Chest"]
            doc["nodes"][parent].setdefault("children", []).append(len(doc["nodes"]))
            delta = np.subtract(entry["socket"], model.bones["Chest"][1])
            doc["nodes"].append(dict(name="cape.root", translation=delta.tolist()))

    for name, parts in model.parts.items():
        kind, color, options = model.materials[name]
        base, normal, orm = map(texture, bake(kind, color, options.get("size", 512)))
        pbr = dict(
            baseColorTexture=base,
            metallicRoughnessTexture=orm,
            baseColorFactor=[1, 1, 1, options.get("opacity", 1)],
        )
        mat = dict(
            name=name,
            pbrMetallicRoughness=pbr,
            normalTexture=normal,
            occlusionTexture=orm,
            doubleSided=options.get("double", False),
            alphaMode=options.get("alphaMode", "OPAQUE"),
        )
        if "emit" in options:
            mat.update(emissiveTexture=base, emissiveFactor=options["emit"])
        doc["materials"].append(mat)
        attrs = {}
        for key in parts[0][0]:
            arr = np.concatenate([a[key] for a, _ in parts])
            attrs[key] = accessor(arr, "<u2" if key == "JOINTS_0" else "<f4", 34962, key == "POSITION")
        offset, faces = 0, []
        for a, f in parts:
            faces.append(f + offset)
            offset += len(a["POSITION"])
        ix = accessor(np.concatenate(faces).reshape(-1, 1), "<u2" if offset < 65536 else "<u4", 34963)
        doc["meshes"][0]["primitives"].append(
            dict(attributes=attrs, indices=ix, material=len(doc["materials"]) - 1)
        )

    doc["buffers"] = [dict(byteLength=len(data))]
    blob = json.dumps(doc, separators=(",", ":"), allow_nan=False).encode()
    blob += b" " * (-len(blob) % 4)
    data.extend(bytes(-len(data) % 4))
    return (
        struct.pack("<4s4I", b"glTF", 2, 28 + len(blob) + len(data), len(blob), 0x4E4F534A)
        + blob
        + struct.pack("<I4s", len(data), b"BIN\0")
        + data
    )


def register():
    """Single coordinator may also run this after merging independent GLBs."""
    rows = []
    for file in sorted((PUBLIC / "models").glob("*.glb")):
        with file.open("rb") as stream:
            stream.seek(12)
            length = struct.unpack("<I", stream.read(4))[0]
            stream.seek(20)
            row = json.loads(stream.read(length))["extras"]["pilot"]
            assert row["id"] == file.stem
            rows.append(row)
    rows.sort(key=lambda item: ["人物", "生物", "房子", "服装"].index(item["category"]))
    target = PUBLIC / "manifest.json"
    temp = target.with_suffix(".tmp")
    temp.write_text(
        json.dumps(dict(version=1, assets=rows), ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    temp.replace(target)


def export(model, slug, title, category, **metadata):
    entry = dict(id=slug, title=title, category=category, file="models/" + slug + ".glb", **metadata)
    blob = encode(model, entry)
    target = PUBLIC / entry["file"]
    target.parent.mkdir(parents=True, exist_ok=True)
    # Advisory lock on a stable file, shared across local macOS/Linux writers.
    with open(__file__, "rb") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        temp = target.with_suffix(".tmp")
        temp.write_bytes(blob)
        temp.replace(target)
        register()
    print(slug, sum(len(f) for parts in model.parts.values() for _, f in parts), "tris", len(blob), "bytes")


if __name__ == "__main__":
    register()
