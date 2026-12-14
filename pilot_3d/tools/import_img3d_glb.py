"""Normalize local Hunyuan3D-Swift MLX GLBs for side-by-side comparison in 3d-pilot-viewer.

Operations per GLB:
1. Prune stray disconnected border components (keeps largest welded triangle component).
2. Rotate around +Y so the model faces +Z, center X/Z, ground minY = 0, and scale to real meters.
3. Fix Hunyuan3D RGB export's metallicFactor=1 chrome bug -> natural matte PBR (metallic=0.05, roughness=0.80).
4. Re-encode embedded 2 MB PNG texture to high-quality JPEG (q=92) to keep web preview fast.
5. Export to public/pilot-3d/models-img3d/ and update public/pilot-3d/manifest.json without
   disturbing the strict bind-space models in public/pilot-3d/models/.
"""

import json
import math
import struct
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public/pilot-3d"
OUT_DIR = PUBLIC / "models-img3d"

SRC_DIR = Path(
    "/Users/yixuan.zhang/.gemini/antigravity/brain/"
    "d9b72b3c-9d6d-4266-981f-92a902c7d546/scratch/hy3d_mlx_local/outputs"
)

SPECS = [
    dict(
        src="img3d_hero_wayfarer.glb",
        id="img3d_hero_wayfarer",
        title="潮汐引路人 (MLX)",
        category="人物",
        target_height=1.75,
        yaw_deg=0.0,
        keep_largest_component=True,
        prune_corner_strip=True,
    ),
    dict(
        src="img3d_frostwing_wyvern.glb",
        id="img3d_frostwing_wyvern",
        title="霜翼海崖龙 (MLX)",
        category="生物",
        target_height=2.45,
        yaw_deg=90.0,
        keep_largest_component=True,
    ),
    dict(
        src="img3d_stormhorn_direwolf.glb",
        id="img3d_stormhorn_direwolf",
        title="霜角荒原巨狼 (MLX)",
        category="生物",
        target_height=1.38,
        yaw_deg=-90.0,
        keep_largest_component=True,
    ),
]


def read_glb(path: Path):
    raw = path.read_bytes()
    magic, version, length, jlen, kind = struct.unpack_from("<4s4I", raw)
    assert magic == b"glTF" and version == 2 and kind == 0x4E4F534A
    doc = json.loads(raw[20 : 20 + jlen])
    blen, btag = struct.unpack_from("<I4s", raw, 20 + jlen)
    assert btag == b"BIN\0"
    bin_data = raw[28 + jlen : 28 + jlen + blen]
    return doc, bin_data


def get_accessor(doc, bin_data, idx):
    acc = doc["accessors"][idx]
    bv = doc["bufferViews"][acc["bufferView"]]
    dtype = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[acc["componentType"]]
    dims = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    arr = np.frombuffer(bin_data, dtype=dtype, count=acc["count"] * dims, offset=off)
    return arr.reshape(acc["count"], dims).copy()


def keep_largest_component(pos, norm, uv, faces):
    # Weld by quantized vertex position (0.5 mm precision) so UV seams stay connected
    q = np.round(pos * 2000.0).astype(np.int64)
    _, weld = np.unique(q, axis=0, return_inverse=True)
    n_w = int(weld.max()) + 1
    parent = np.arange(n_w, dtype=np.int32)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    wf = weld[faces]
    for a, b, c in wf:
        ra, rb, rc = find(a), find(b), find(c)
        if ra != rb:
            parent[rb] = ra
        if ra != rc:
            parent[rc] = ra

    # Path compress all
    roots = np.array([find(i) for i in range(n_w)], dtype=np.int32)
    face_roots = roots[wf[:, 0]]
    uniq, counts = np.unique(face_roots, return_counts=True)
    main_root = uniq[np.argmax(counts)]
    keep_f = face_roots == main_root
    removed = int((~keep_f).sum())
    faces_kept = faces[keep_f]

    # Compact referenced vertices
    used_verts, inv = np.unique(faces_kept.ravel(), return_inverse=True)
    new_pos = pos[used_verts]
    new_norm = norm[used_verts] if norm is not None else None
    new_uv = uv[used_verts] if uv is not None else None
    new_faces = inv.reshape(-1, 3).astype(np.uint32)
    return new_pos, new_norm, new_uv, new_faces, removed


def rotate_y(arr, yaw_deg):
    if abs(yaw_deg) < 1e-6:
        return arr
    rad = math.radians(yaw_deg)
    c, s = math.cos(rad), math.sin(rad)
    out = arr.copy()
    x, z = arr[:, 0], arr[:, 2]
    out[:, 0] = x * c + z * s
    out[:, 2] = -x * s + z * c
    return out


def recompute_normals(pos, faces):
    tri = pos[faces]
    fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    vn = np.zeros_like(pos, dtype=np.float64)
    np.add.at(vn, faces[:, 0], fn)
    np.add.at(vn, faces[:, 1], fn)
    np.add.at(vn, faces[:, 2], fn)
    lens = np.linalg.norm(vn, axis=1, keepdims=True)
    vn /= np.where(lens > 1e-12, lens, 1.0)
    return vn.astype(np.float32)


def pack_glb(pos, norm, uv, faces, jpg_bytes, entry):
    data = bytearray()
    buffer_views = []
    accessors = []

    def add_view(raw: bytes, target=None):
        pad = (-len(data)) % 4
        if pad:
            data.extend(b"\x00" * pad)
        bv = dict(buffer=0, byteOffset=len(data), byteLength=len(raw))
        if target is not None:
            bv["target"] = target
        buffer_views.append(bv)
        data.extend(raw)
        return len(buffer_views) - 1

    def add_acc(arr, dtype, typ, target=None, bounds=False):
        a = np.asarray(arr, dtype=dtype)
        bv_idx = add_view(a.tobytes(), target)
        desc = dict(
            bufferView=bv_idx,
            count=len(a),
            type=typ,
            componentType={"<f4": 5126, "<u2": 5123, "<u4": 5125}[dtype],
        )
        if bounds:
            desc["min"] = a.min(0).astype(float).tolist()
            desc["max"] = a.max(0).astype(float).tolist()
        accessors.append(desc)
        return len(accessors) - 1

    pos_i = add_acc(pos, "<f4", "VEC3", 34962, bounds=True)
    norm_i = add_acc(norm, "<f4", "VEC3", 34962)
    uv_i = add_acc(uv, "<f4", "VEC2", 34962)
    idx_dtype = "<u2" if len(pos) < 65536 else "<u4"
    idx_i = add_acc(faces.reshape(-1, 1), idx_dtype, "SCALAR", 34963)
    img_bv = add_view(jpg_bytes)

    doc = dict(
        asset=dict(version="2.0", generator="Freeport Image-to-3D MLX Importer"),
        scene=0,
        scenes=[dict(nodes=[0])],
        nodes=[dict(name=entry["id"], mesh=0)],
        meshes=[
            dict(
                primitives=[
                    dict(
                        attributes=dict(POSITION=pos_i, NORMAL=norm_i, TEXCOORD_0=uv_i),
                        indices=idx_i,
                        material=0,
                    )
                ]
            )
        ],
        materials=[
            dict(
                name=entry["id"] + "_painted_mat",
                doubleSided=True,
                pbrMetallicRoughness=dict(
                    baseColorTexture=dict(index=0, texCoord=0),
                    metallicFactor=0.05,
                    roughnessFactor=0.80,
                ),
            )
        ],
        images=[dict(bufferView=img_bv, mimeType="image/jpeg")],
        textures=[dict(source=0, sampler=0)],
        samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)],
        accessors=accessors,
        bufferViews=buffer_views,
        buffers=[dict(byteLength=len(data))],
        extras=dict(pilot=entry),
    )

    jblob = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode("utf8")
    jblob += b" " * ((-len(jblob)) % 4)
    data.extend(b"\x00" * ((-len(data)) % 4))
    total = 12 + 8 + len(jblob) + 8 + len(data)
    return (
        struct.pack("<4s4I", b"glTF", 2, total, len(jblob), 0x4E4F534A)
        + jblob
        + struct.pack("<I4s", len(data), b"BIN\0")
        + bytes(data)
    )


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    imported_entries = []
    for spec in SPECS:
        src_path = SRC_DIR / spec["src"]
        doc, bin_data = read_glb(src_path)
        prim = doc["meshes"][0]["primitives"][0]
        attrs = prim["attributes"]
        pos = get_accessor(doc, bin_data, attrs["POSITION"]).astype(np.float32)
        norm = (
            get_accessor(doc, bin_data, attrs["NORMAL"]).astype(np.float32)
            if "NORMAL" in attrs
            else None
        )
        uv = get_accessor(doc, bin_data, attrs["TEXCOORD_0"]).astype(np.float32)
        faces = get_accessor(doc, bin_data, prim["indices"]).reshape(-1, 3).astype(np.uint32)

        removed = 0
        if spec.get("prune_corner_strip"):
            # Trim raw image-edge border artifact touching bottom-left boot before component pass
            lo0, hi0 = pos.min(0), pos.max(0)
            y_cut = lo0[1] + (hi0[1] - lo0[1]) * 0.24
            x_cut = lo0[0] + (hi0[0] - lo0[0]) * 0.36
            fc = pos[faces].mean(axis=1)
            bad = (fc[:, 1] < y_cut) & (fc[:, 0] < x_cut)
            faces = faces[~bad]
            removed += int(bad.sum())
        if spec.get("keep_largest_component"):
            pos, norm, uv, faces, rem2 = keep_largest_component(pos, norm, uv, faces)
            removed += rem2

        pos = rotate_y(pos, spec["yaw_deg"])
        if norm is not None:
            norm = rotate_y(norm, spec["yaw_deg"])
        else:
            norm = recompute_normals(pos, faces)

        # Normalize scale to target height, center X/Z, ground minY = 0
        lo, hi = pos.min(0), pos.max(0)
        h = float(hi[1] - lo[1])
        scale = spec["target_height"] / max(h, 1e-6)
        pos[:, 0] = (pos[:, 0] - 0.5 * (lo[0] + hi[0])) * scale
        pos[:, 1] = (pos[:, 1] - lo[1]) * scale
        pos[:, 2] = (pos[:, 2] - 0.5 * (lo[2] + hi[2])) * scale

        # Extract texture and re-encode PNG -> JPEG q=92
        img_desc = doc["images"][0]
        bv = doc["bufferViews"][img_desc["bufferView"]]
        img_raw = bin_data[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
        im = Image.open(BytesIO(img_raw)).convert("RGB")
        buf = BytesIO()
        im.save(buf, format="JPEG", quality=92, optimize=True)
        jpg_bytes = buf.getvalue()

        entry = dict(
            id=spec["id"],
            title=spec["title"],
            category=spec["category"],
            file="models-img3d/" + spec["id"] + ".glb",
            source="hunyuan3d_mlx_local",
        )
        out_path = OUT_DIR / (spec["id"] + ".glb")
        glb_bytes = pack_glb(pos, norm, uv, faces, jpg_bytes, entry)
        out_path.write_bytes(glb_bytes)
        imported_entries.append(entry)
        dims = np.round(pos.max(0) - pos.min(0), 2).tolist()
        print(
            f"{spec['id']}: tris={len(faces):,} (pruned_border_faces={removed:,}) "
            f"dims={dims}m tex={len(img_raw)//1024}KB->{len(jpg_bytes)//1024}KB "
            f"glb={len(glb_bytes)/1e6:.2f}MB"
        )

    # Update manifest.json preserving all Code-3D entries and interleaving Image-to-3D entries cleanly
    manifest_path = PUBLIC / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf8"))
    base_assets = [a for a in manifest["assets"] if not a["id"].startswith("img3d_")]
    combined = base_assets + imported_entries
    cat_order = ["人物", "生物", "房子", "服装"]
    combined.sort(key=lambda item: (cat_order.index(item["category"]), 1 if item["id"].startswith("img3d_") else 0, item["id"]))
    manifest["assets"] = combined
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(f"Updated {manifest_path} with {len(combined)} total assets.")


if __name__ == "__main__":
    main()
