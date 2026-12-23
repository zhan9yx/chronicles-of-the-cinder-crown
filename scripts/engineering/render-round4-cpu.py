"""Headless diagnostic only. Use captured meshes, camera, sun and lights, no new geometry."""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, PngImagePlugin


def render(exe, src, out, scale):
    data = json.loads(src.read_text())
    tri = src.with_suffix(".tri")
    if (data["schema"] != "seed_round4_cpu_triangle_stream_v1"
            or tri.stat().st_size != 116 * data["geometry"]["written"]):
        raise ValueError(f"Invalid triangle stream: {src}")
    width, height = data["width"], data["height"]
    values = [round(width * scale), round(height * scale)]
    for key in ("eye", "forward", "up", "fov", "near", "far", "sun", "sunColor",
                "energy", "ambientColor", "ambientEnergy", "skyTop", "skyHorizon",
                "tonemapExposure"):
        value = data[key]
        values.extend(value if isinstance(value, list) else [value])
    values.extend([data.get("sunAngularDistanceDeg", 0.53), int(data["isNight"])])
    air = data["aerial"]
    values.extend(air["aerial_air_color"])
    values.append(air["aerial_beta0"] if air["aerial_fog_enabled"] else 0)
    mask = data["horizonResidency"]
    tiles = mask["near_resident_tiles"]
    values.extend([mask["near_tile_size_m"], *mask["near_tile_origin"], len(tiles)])
    for xy in tiles:
        values.extend(xy)
    values.append(len(data["lights"]))
    for light in data["lights"]:
        energy = light["energy"] * (-1 if light.get("negative") else 1)
        values.extend([*light["pos"], *light["color"], energy, light["range"]])
    rgb = subprocess.run([exe, tri], input=" ".join(map(str, values)).encode(),
                         stdout=subprocess.PIPE, check=True).stdout
    image = Image.frombytes("RGB", tuple(values[:2]), rgb)
    if scale != 1:
        image = image.resize((width, height), Image.Resampling.LANCZOS)
    info = PngImagePlugin.PngInfo()
    info.add_text("Renderer", "Offline CPU geometry diagnostic, approximate shading, no Godot GPU")
    info.add_text("Scene", data["sceneDigest"])
    path = out / (src.stem + ".png")
    image.save(path, pnginfo=info)
    print(path, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--scale", default=1.5, type=float)
    parser.add_argument("shots", nargs="*")
    args = parser.parse_args()
    if not 1 <= args.scale <= 3:
        parser.error("expected 1 to 3 samples per axis")
    args.out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp) / "render"
        code = Path(__file__).parent / "lib" / "round4-cpu.cpp"
        subprocess.run(["c++", "-std=c++17", "-O3", code, "-o", exe], check=True)
        inputs = ([args.input / (name + ".json") for name in args.shots]
                  or sorted(args.input.glob("*.json")))
        if not inputs:
            parser.error("no capture inputs")
        for src in inputs:
            render(exe, src, args.out, args.scale)


if __name__ == "__main__":
    main()
