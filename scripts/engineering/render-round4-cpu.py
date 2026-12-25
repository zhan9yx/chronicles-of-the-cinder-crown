"""Headless offline CPU PBR material & lighting diagnostic replay runner.

Consumes either:
  - V5-04 `seed_v5_cpu_pbr_stream_v2` (368-byte triangles + 24-layer PBR mip pack)
  - Legacy `seed_round4_cpu_triangle_stream_v1` (116-byte triangles)

Burns the mandatory two-line non-native watermark onto every `beauty` render,
outputs the requested diagnostic AOV suite (`beauty, albedo, normal, roughness,
kit_id, owner_id, depth`), and emits honest non-native provenance JSON.
"""
import argparse
import hashlib
import json
import math
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, PngImagePlugin

WATERMARK_LINE_1 = "OFFLINE CPU MATERIAL REPLAY"
WATERMARK_LINE_2 = "APPROXIMATE LIGHTING / NOT NATIVE GODOT GPU"
WATERMARK_LINES = [WATERMARK_LINE_1, WATERMARK_LINE_2]

ALL_AOVS = ("beauty", "albedo", "normal", "roughness", "kit_id", "owner_id", "depth")
AOV_BITS = {name: (1 << idx) for idx, name in enumerate(ALL_AOVS)}
DISCRETE_AOVS = {"kit_id", "owner_id"}

FONT_CANDIDATES = (
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "C:/Windows/Fonts/arial.ttf",
)

HONEST_LIMITATIONS = [
    "Offline CPU material & lighting diagnostic replay only; NOT native Godot Forward+ GPU output",
    "Approximate GGX microfacet BRDF, hemisphere sky IBL, 3-cascade directional soft shadow map, and depth contact AO",
    "No native GPU shader execution, no SSR, no SSIL/SDFGI, no volumetric fog pass, no Decal pass, and no GPU frame timing",
    "Cannot satisfy native GPU delivery or performance acceptance gates",
]


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_watermark_font(size: int):
    for candidate in FONT_CANDIDATES:
        if Path(candidate).is_file():
            try:
                return ImageFont.truetype(candidate, size)
            except OSError:
                continue
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


def burn_mandatory_watermark(image: Image.Image) -> tuple[Image.Image, list[int]]:
    """Burn the exact two-line non-native watermark onto the top-left of every beauty render."""
    w, h = image.size
    rgba = image.convert("RGBA")
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Choose crisp deterministic font size scaled to frame, guaranteed to fit width
    font_size = max(10, min(20, round(min(w, h) * 0.0175)))
    font = load_watermark_font(font_size)
    while font_size > 8:
        max_w = max(draw.textlength(WATERMARK_LINE_1, font=font), draw.textlength(WATERMARK_LINE_2, font=font))
        if max_w + 28 <= w:
            break
        font_size -= 1
        font = load_watermark_font(font_size)

    pad_x = max(6, round(font_size * 0.65))
    pad_y = max(5, round(font_size * 0.45))
    line_gap = max(2, round(font_size * 0.30))
    margin = max(6, round(min(w, h) * 0.014))

    bbox1 = draw.textbbox((0, 0), WATERMARK_LINE_1, font=font)
    bbox2 = draw.textbbox((0, 0), WATERMARK_LINE_2, font=font)
    w1, h1 = bbox1[2] - bbox1[0], max(font_size, bbox1[3] - bbox1[1])
    w2, h2 = bbox2[2] - bbox2[0], max(font_size, bbox2[3] - bbox2[1])
    box_w = min(w - margin * 2, math.ceil(max(w1, w2)) + pad_x * 2)
    box_h = min(h - margin * 2, h1 + h2 + line_gap + pad_y * 2)

    rect = [margin, margin, margin + box_w, margin + box_h]
    draw.rounded_rectangle(
        tuple(rect),
        radius=max(3, round(font_size * 0.25)),
        fill=(8, 16, 24, 228),
        outline=(218, 178, 112, 220),
        width=1,
    )
    tx = rect[0] + pad_x
    ty1 = rect[1] + pad_y
    ty2 = ty1 + h1 + line_gap
    draw.text((tx, ty1), WATERMARK_LINE_1, font=font, fill=(244, 248, 250, 255))
    draw.text((tx, ty2), WATERMARK_LINE_2, font=font, fill=(255, 209, 138, 255))

    composited = Image.alpha_composite(rgba, overlay).convert("RGB")
    return composited, rect


def parse_aovs(raw: str) -> list[str]:
    if not raw or raw.strip().lower() == "all":
        return list(ALL_AOVS)
    out = []
    seen = set()
    for token in raw.split(","):
        name = token.strip().lower()
        if not name:
            continue
        if name == "all":
            for aov in ALL_AOVS:
                if aov not in seen:
                    seen.add(aov)
                    out.append(aov)
            continue
        if name not in AOV_BITS:
            raise ValueError(f"Unknown AOV '{name}'. Expected one of: {', '.join(ALL_AOVS)}, all")
        if name not in seen:
            seen.add(name)
            out.append(name)
    return out or list(ALL_AOVS)


def make_png_info(data: dict, aov_name: str, is_beauty: bool) -> PngImagePlugin.PngInfo:
    info = PngImagePlugin.PngInfo()
    info.add_text("RenderBackend", "offline_cpu_material_replay")
    info.add_text("Renderer", "Offline CPU PBR material diagnostic replay, approximate lighting, NOT native Godot GPU")
    info.add_text("IsNativeGodotGpu", "false")
    info.add_text("NativeGodotForwardPlus", "false")
    info.add_text("ForwardPlusEquivalent", "false")
    info.add_text("IsCpuReplay", "true")
    info.add_text("AOV", aov_name)
    info.add_text("Scene", str(data.get("sceneDigest", "")))
    info.add_text("GeometryDigest", str(data.get("geometryDigest", "")))
    if is_beauty:
        info.add_text("WatermarkLine1", WATERMARK_LINE_1)
        info.add_text("WatermarkLine2", WATERMARK_LINE_2)
    return info


def render_legacy_v1(exe: Path, src: Path, out: Path, scale: float, data: dict):
    tri = src.with_suffix(".tri")
    if tri.stat().st_size != 116 * data["geometry"]["written"]:
        raise ValueError(f"Invalid legacy v1 triangle stream: {src}")
    width, height = int(data["width"]), int(data["height"])
    rw, rh = round(width * scale), round(height * scale)
    values = [rw, rh]
    for key in ("eye", "forward", "up", "fov", "near", "far", "sun", "sunColor",
                "energy", "ambientColor", "ambientEnergy", "skyTop", "skyHorizon",
                "tonemapExposure"):
        value = data[key]
        values.extend(value if isinstance(value, list) else [value])
    values.extend([data.get("sunAngularDistanceDeg", 0.53), int(bool(data.get("isNight", False)))])
    air = data.get("aerial") or {}
    values.extend(air.get("aerial_air_color", [0.62, 0.74, 0.88]))
    values.append(air.get("aerial_beta0", 0) if air.get("aerial_fog_enabled", False) else 0)
    mask = data.get("horizonResidency") or {}
    tiles = mask.get("near_resident_tiles") or []
    origin = mask.get("near_tile_origin") or [0, 0]
    values.extend([mask.get("near_tile_size_m", 0), origin[0], origin[1], len(tiles)])
    for xy in tiles:
        values.extend(xy)
    lights = data.get("lights") or []
    values.append(len(lights))
    for light in lights:
        energy = light["energy"] * (-1 if light.get("negative") else 1)
        values.extend([*light["pos"], *light["color"], energy, light["range"]])
    rgb = subprocess.run(
        [str(exe), str(tri)],
        input=" ".join(map(str, values)).encode(),
        stdout=subprocess.PIPE,
        check=True,
    ).stdout
    image = Image.frombytes("RGB", (rw, rh), rgb)
    if scale != 1:
        image = image.resize((width, height), Image.Resampling.LANCZOS)
    image, wm_rect = burn_mandatory_watermark(image)
    info = make_png_info(data, "beauty", True)
    path = out / (src.stem + ".png")
    image.save(path, format="PNG", pnginfo=info, compress_level=6)
    provenance = {
        "schema": "seed_v5_offline_cpu_replay_provenance_v1",
        "shot": src.stem,
        "source_stream_schema": data["schema"],
        "render_backend": "offline_cpu_material_replay",
        "proof_backend": "offline_cpu_material_replay",
        "is_native_godot_gpu": False,
        "native_godot_forward_plus": False,
        "forward_plus_equivalent": False,
        "is_native_gpu_verified": False,
        "is_cpu_replay": True,
        "ssr_simulated": False,
        "gpu_frame_time_available": False,
        "watermark_required_on_beauty": True,
        "watermark_burned": True,
        "watermark_lines": list(WATERMARK_LINES),
        "watermark_rect": wm_rect,
        "dimensions": [width, height],
        "supersample_scale": scale,
        "scene_digest": data.get("sceneDigest", ""),
        "geometry_digest": data.get("geometryDigest", ""),
        "aovs": {
            "beauty": {
                "file": path.name,
                "sha256": sha256_file(path),
                "width": width,
                "height": height,
            }
        },
        "limitations": list(HONEST_LIMITATIONS),
    }
    (out / f"{src.stem}.provenance.json").write_text(json.dumps(provenance, indent=2) + "\n")
    print(path, flush=True)


def render_v5_pbr(exe: Path, src: Path, out: Path, scale: float, aovs: list[str], tex_pack_override: Path | None, data: dict):
    tri = src.with_suffix(".tri")
    expected_bytes = int(data.get("triangleBytes", 368)) * int(data["geometry"]["written"])
    if tri.stat().st_size != expected_bytes:
        raise ValueError(f"Invalid V5 triangle stream size for {src}: {tri.stat().st_size} != {expected_bytes}")

    tex_pack = tex_pack_override if tex_pack_override is not None else (src.parent / data["texPackFile"])
    if not tex_pack.is_file():
        raise FileNotFoundError(f"Missing surface kit binary pack: {tex_pack}")

    width, height = int(data["width"]), int(data["height"])
    rw, rh = max(1, round(width * scale)), max(1, round(height * scale))
    aov_mask = 0
    for name in aovs:
        aov_mask |= AOV_BITS[name]

    env = data.get("sceneEnvironment") or {}
    sun = env.get("sun") or {}
    sky = env.get("sky") or {}
    wet = env.get("wetness") or {}
    sa = env.get("surface_array") or {}
    air = env.get("aerial_fog") or {}
    exp = env.get("exposure") or {}
    mask = data.get("horizonResidency") or env.get("horizonResidency") or {}
    tiles = mask.get("near_resident_tiles") or []
    origin = mask.get("near_tile_origin") or [0, 0]
    local_lights = (env.get("local_fixtures") or {}).get("lights") or []

    values = [
        rw, rh, aov_mask,
        *data["eye"], *data["forward"], *data["up"], data["fov"], data["near"], data["far"],
        *sun.get("direction", data["sun"]),
        *sun.get("color", data["sunColor"]),
        sun.get("energy", data["energy"]),
        sun.get("angular_distance_deg", data.get("sunAngularDistanceDeg", 0.53)),
        int(bool(sun.get("shadow_enabled", True))),
        sun.get("shadow_max_distance_m", 600.0),
        *sky.get("top_color", data["skyTop"]),
        *sky.get("horizon_color", data["skyHorizon"]),
        *sky.get("ground_horizon_color", [0.46, 0.49, 0.46]),
        *sky.get("ambient_color", data["ambientColor"]),
        sky.get("ambient_energy", data["ambientEnergy"]),
        sky.get("ambient_sky_contribution", 0.72),
        sky.get("daylight_factor", data.get("daylightFactor", 1.0)),
        int(bool(sky.get("is_night", data.get("isNight", False)))),
        wet.get("wetness_global", 0.0),
        wet.get("rain_intensity", 0.0),
        wet.get("snow_intensity", 0.0),
        wet.get("puddle_fill_01", 0.0),
        sa.get("tile_m", 4.0),
        sa.get("blend_strength", 1.0),
        sa.get("normal_strength", 1.0),
        sa.get("lod_start_m", 36.0),
        sa.get("lod_end_m", 48.0),
        sa.get("triplanar_ny_threshold", 0.70),
        *(sa.get("plaza_center_xz") or [0.0, 0.0]),
        int(bool(sa.get("plaza_use_world_center", False))),
        sa.get("plaza_radial_scale", 1.0),
        sa.get("plaza_apron_radius_m", 18.0),
        sa.get("plaza_polar_blend", 0.88),
        int(bool(air.get("enabled", False))),
        air.get("beta0", 0.0),
        air.get("scale_height_m", 320.0),
        air.get("near_start_m", 180.0),
        *(air.get("air_color") or [0.62, 0.74, 0.88]),
        *(air.get("sun_inscatter_color") or [0.98, 0.86, 0.68]),
        exp.get("tonemap_exposure", data.get("tonemapExposure", 1.0)),
        exp.get("tonemap_white", 6.0),
        exp.get("contrast", 1.0),
        exp.get("saturation", 1.0),
        mask.get("near_tile_size_m", 0.0), origin[0], origin[1], len(tiles),
    ]
    for xy in tiles:
        values.extend(xy)
    values.append(len(local_lights))
    for l in local_lights:
        ltype = 1 if l.get("lightType") == "spot" else 0
        ldir = l.get("direction") or [0.0, -1.0, 0.0]
        values.extend([
            ltype,
            *l["pos"],
            *ldir,
            *l["color"],
            l["energy"],
            l["range"],
            l.get("attenuation", 1.0),
            l.get("spotAngleDeg", 45.0),
            l.get("spotAngleAttenuation", 1.0),
            int(bool(l.get("negative", False))),
        ])

    with tempfile.TemporaryDirectory(prefix="v5_aov_") as raw_tmp:
        raw_prefix = Path(raw_tmp) / src.stem
        subprocess.run(
            [str(exe), "--v5", str(tri), str(tex_pack), str(raw_prefix)],
            input=" ".join(map(str, values)).encode(),
            check=True,
        )

        aov_receipts = {}
        wm_rect = None
        for aov in aovs:
            raw_path = Path(f"{raw_prefix}.{aov}.rgb")
            rgb = raw_path.read_bytes()
            expected_rgb = rw * rh * 3
            if len(rgb) != expected_rgb:
                raise RuntimeError(f"AOV {aov} raw byte count mismatch: {len(rgb)} != {expected_rgb}")
            img = Image.frombytes("RGB", (rw, rh), rgb)
            if scale != 1:
                resample = Image.Resampling.NEAREST if aov in DISCRETE_AOVS else Image.Resampling.LANCZOS
                img = img.resize((width, height), resample)
            is_beauty = (aov == "beauty")
            if is_beauty:
                img, wm_rect = burn_mandatory_watermark(img)
            out_png = out / f"{src.stem}.{aov}.png"
            info = make_png_info(data, aov, is_beauty)
            img.save(out_png, format="PNG", pnginfo=info, compress_level=6)
            digest = sha256_file(out_png)
            aov_receipts[aov] = {
                "file": out_png.name,
                "sha256": digest,
                "width": width,
                "height": height,
            }
            if is_beauty:
                compat_png = out / f"{src.stem}.png"
                compat_png.write_bytes(out_png.read_bytes())
                aov_receipts[aov]["compat_alias"] = compat_png.name
            print(out_png, flush=True)

    provenance = {
        "schema": "seed_v5_offline_cpu_replay_provenance_v1",
        "shot": src.stem,
        "source_stream_schema": data["schema"],
        "render_backend": "offline_cpu_material_replay",
        "proof_backend": "offline_cpu_material_replay",
        "is_native_godot_gpu": False,
        "native_godot_forward_plus": False,
        "forward_plus_equivalent": False,
        "is_native_gpu_verified": False,
        "is_cpu_replay": True,
        "ssr_simulated": False,
        "gpu_frame_time_available": False,
        "watermark_required_on_beauty": True,
        "watermark_burned": "beauty" in aov_receipts,
        "watermark_lines": list(WATERMARK_LINES),
        "watermark_rect": wm_rect,
        "dimensions": [width, height],
        "supersample_scale": scale,
        "scene_digest": data.get("sceneDigest", ""),
        "geometry_digest": data.get("geometryDigest", ""),
        "snapshot_sha256": data.get("snapshotSha256", ""),
        "world_dump_sha256": data.get("worldDumpSha256", ""),
        "binary_sha256": data.get("binarySha256", ""),
        "surface_kit_binding": data.get("surfaceKitSummary"),
        "surface_metadata": {
            "surface_channels_schema": (data.get("surfaceMetadata") or {}).get("surface_channels_schema", "legacy_v1"),
            "is_v2_channels": bool((data.get("surfaceMetadata") or {}).get("is_v2_channels", False)),
            "material_binding_count": len((data.get("surfaceMetadata") or {}).get("material_bindings") or []),
        },
        "aovs": aov_receipts,
        "geometry_summary": data.get("geometry"),
        "environment_summary": {
            "source_schema": env.get("sourceSchema", "legacy_v1_fallback"),
            "sun_energy": sun.get("energy", data.get("energy")),
            "tonemap_exposure": exp.get("tonemap_exposure", data.get("tonemapExposure")),
            "wetness_global": wet.get("wetness_global", 0.0),
            "aerial_enabled": bool(air.get("enabled", False)),
            "local_fixture_count": len(local_lights),
        },
        "kit_id_palette": data.get("kitPalette"),
        "owner_id_legend": data.get("ownerLegend"),
        "limitations": list(HONEST_LIMITATIONS),
    }
    prov_path = out / f"{src.stem}.provenance.json"
    prov_path.write_text(json.dumps(provenance, indent=2) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--scale", default=None, type=float)
    parser.add_argument("--aovs", default=None, type=str,
                        help="Comma-separated AOVs: beauty,albedo,normal,roughness,kit_id,owner_id,depth or all")
    parser.add_argument("--pass", dest="pass_alias", default=None, type=str,
                        help="Alias for --aovs")
    parser.add_argument("--tex-pack", default=None, type=Path)
    parser.add_argument("shots", nargs="*")
    args = parser.parse_args()

    if args.scale is not None and not (1.0 <= args.scale <= 3.0):
        parser.error("expected --scale between 1 and 3")
    raw_aovs = args.aovs if args.aovs is not None else args.pass_alias
    aovs = parse_aovs(raw_aovs if raw_aovs is not None else "all")

    args.out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp) / "render"
        code = Path(__file__).parent / "lib" / "round4-cpu.cpp"
        subprocess.run(["c++", "-std=c++17", "-O3", "-pthread", str(code), "-o", str(exe)], check=True)
        inputs = ([args.input / (name + ".json") for name in args.shots]
                  or sorted(args.input.glob("*.json")))
        if not inputs:
            parser.error("no capture inputs")
        for src in inputs:
            data = json.loads(src.read_text())
            schema = data.get("schema")
            if schema == "seed_v5_cpu_pbr_stream_v2":
                scale = 1.0 if args.scale is None else args.scale
                render_v5_pbr(exe, src, args.out, scale, aovs, args.tex_pack, data)
            elif schema == "seed_round4_cpu_triangle_stream_v1":
                scale = 1.5 if args.scale is None else args.scale
                render_legacy_v1(exe, src, args.out, scale, data)
            else:
                raise ValueError(f"Unsupported triangle stream schema '{schema}' in {src}")


if __name__ == "__main__":
    main()
