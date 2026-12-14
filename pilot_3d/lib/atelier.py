"""Freeport master surfaces. U crosses each lock or wing bay, V runs root to tip."""

import numpy as np
from PIL import ImageColor
from pbr_textures import bake as standard, png
from functools import lru_cache


def bell(x):
    return np.exp(-x * x)


def face(u, v):
    # Angular UV chart expands the front meridian. Positive V points to the crown.
    x = abs(u - 0.5)
    rgb = np.empty((*u.shape, 3), np.float32)
    rgb[:] = [249, 197, 162]

    def glaze(mask, color):
        rgb[:] += np.clip(mask, 0, 1)[:, :, None] * (color - rgb)

    def oval(a, b, w, h):
        return bell((x - a) / w) * bell((v - b) / h)

    glaze(0.48 * bell((v - 0.005) / 0.078) + 0.33 * bell((v - 0.79) / 0.19), [153, 73, 65])
    glaze(0.35 * oval(0.148, 0.343, 0.088, 0.063), [242, 99, 98])
    glaze(0.27 * oval(0.11, 0.482, 0.085, 0.07), [132, 60, 56])
    glaze(0.25 * oval(0, 0.304, 0.04, 0.033), [174, 64, 46])
    glaze(0.5 * oval(0.021, 0.304, 0.009, 0.006), [115, 42, 38])
    glaze(0.7 * oval(0, 0.348, 0.012, 0.009), [255, 234, 202])
    # Almond-shaped sclera, broad upper lash, lid crease and two-point catch light.
    q = (x - 0.114) / 0.067
    arch = np.maximum(0, 1 - q * q)
    line = 0.447 + 0.014 * q
    upper = line + 0.052 * arch**0.78
    lower = line - 0.033 * arch**0.86
    cut = abs(q) < 1
    glaze(0.59 * bell((v - upper - 0.019) / 0.004) * cut * arch, [135, 63, 51])
    inside = cut & (v < upper) & (v > lower)
    glaze(inside, [255, 247, 227])
    glaze(0.35 * inside * bell((v - upper) / 0.021), [111, 90, 112])
    r = np.hypot((x - 0.111) / 0.037, (v - 0.454) / 0.048)
    iris = inside & (r < 1)
    glaze(iris, [19, 28, 46])
    glaze(iris * (r < 0.87) * np.clip((0.491 - v) * 15, 0, 1), [41, 173, 166])
    glaze(0.82 * iris * oval(0.111, 0.425, 0.025, 0.01), [220, 185, 89])
    glaze(iris * (r < 0.47), [14, 21, 41])
    for dx, dy, rad in [(-0.014, 0.474, 0.009), (0.016, 0.434, 0.0045)]:
        glaze(
            inside * (np.hypot((u - 0.5) - np.sign(u - 0.5) * 0.111 - dx, (v - dy) * 0.84) < rad),
            [255, 255, 252],
        )
    glaze(bell((v - lower) / 0.003) * cut * np.clip(0.52 + q * 0.55, 0, 1), [87, 45, 42])
    glaze((v > upper - 0.004) * (v < upper + 0.011 + 0.004 * q) * cut, [49, 24, 34])
    glaze(
        (q > 0.86) * (q < 1.28) * (v > 0.45 + 0.092 * (q - 0.86)) * (v < 0.493 + 0.008 * (q - 0.86)),
        [49, 24, 34],
    )
    brow = 0.559 + 0.012 * q + 0.019 * (1 - q * q)
    glaze(
        (abs(q) < 1.1)
        * (abs(v - brow) < 0.009 * (1 - 0.54 * q) * np.maximum(0, 1 - (q / 1.1) ** 2) ** 0.33),
        [78, 35, 40],
    )
    lip = 0.181 + 0.013 * (x / 0.069) ** 2
    glaze(0.75 * oval(0, 0.18, 0.067, 0.019), [209, 83, 85])
    glaze(0.91 * bell((v - lip) / 0.0038) * bell((x / 0.065) ** 4), [113, 42, 47])
    glaze(0.69 * oval(0.009, 0.168, 0.025, 0.0038), [255, 226, 194])
    glaze(0.24 * oval(0, 0.144, 0.048, 0.008), [164, 69, 54])
    return rgb


@lru_cache(maxsize=22)
def bake(kind, color, size=512):
    roughness = {
        "silklock": 0.38,
        "portrait": 0.68,
        "hide": 0.65,
        "belly": 0.7,
        "keratin": 0.42,
        "glacier": 0.215,
        "patagium": 0.68,
        "quilt": 0.71,
    }
    if kind not in roughness:
        return standard(kind, color, size)
    v, u = np.mgrid[:size, :size].astype("f") / size

    def wave(x):
        return np.sin(2 * np.pi * x)

    def field(w, h):
        rng = np.random.default_rng(731 + w * 97 + h)
        g = rng.standard_normal((h, w)).astype("f")
        i, j = (u * w).astype(int), (v * h).astype(int)
        a, b = u * w - i, v * h - j
        return (
            (1 - b) * ((1 - a) * g[j, i] + a * g[j, (i + 1) % w])
            + b * ((1 - a) * g[(j + 1) % h, i] + a * g[(j + 1) % h, (i + 1) % w])
        ).astype("f")

    wash = field(8, 9)
    brush = field(72, 26)
    tint = np.array(ImageColor.getrgb(color), dtype="f")
    value = 0.034 * wash + 0.017 * brush
    relief = 0.038 * brush + 0.018 * field(144, 112)
    rough = roughness[kind] + 0.017 * wash
    extra = 0
    if kind == "portrait":
        rgb = face(u, v)
        rough = 0.68 + 0.014 * wave(3 * u + v) + 0.009 * wash
        relief = 0.021 * field(252, 252)
    elif kind == "silklock":
        strand = wave(27 * u + 0.2 * wave(2 * v) + 0.11 * brush)
        band = bell((v - 0.37 - 0.052 * wave(u * 2)) / 0.07) + 0.46 * bell(
            (v - 0.72 + 0.04 * wave(3 * u)) / 0.037
        )
        value += 0.075 * strand + 0.07 * field(76, 4) - 0.23 * bell(v / 0.16)
        extra = band[:, :, None] * [51, 32, 24] + v[:, :, None] * [17, 6, 0]
        relief += 0.06 * strand
        rough -= 0.085 * band
    elif kind in ("hide", "belly"):
        # Warp plate rows and vary their breadth along the flanks.
        a = 11 * u + 0.48 * wave(2 * u) + 0.08 * wash
        b = 12 * v + 0.13 * wave(2 * u + v) + 0.07 * wash
        d = 2 * ((a + 0.5 * (np.floor(b) % 2)) % 1) - 1
        seam = (b - 0.32 * (1 - d * d)) % 1
        groove = bell(seam / 0.077)
        lip = bell((seam - 0.12) / 0.076)
        relief += 0.26 * lip - 0.39 * groove + 0.08 * seam
        value += 0.035 * lip - 0.112 * groove
        extra = (lip * np.clip(0.51 + 0.34 * wash, 0, 1))[:, :, None] * [12, 17, 19]
    elif kind == "keratin":
        ridges = wave(14 * v + 0.18 * wave(5 * u))
        value += 0.021 * ridges + 0.025 * field(76, 4)
        relief += 0.048 * ridges
        extra = (1 - np.clip(v * 1.21, 0, 1) ** 0.75)[:, :, None] * ([31, 43, 55] - tint)
    elif kind == "glacier":
        value += 0.12 * wave(5 * u) + 0.08 * brush
        extra = (1 - v)[:, :, None] * [-86, -88, -68]
    elif kind == "patagium":
        t = u + 0.017 * wave(2 * v + u) + 0.004 * wash
        vein = bell(wave(3 * t + 0.16 * v) / 0.073) + 0.43 * bell(wave(9 * t + 1.13 * v) / 0.106)
        edge = v**3 * (0.78 + 0.22 * wave(2 * u))
        extra = edge[:, :, None] * [78, 105, 127] + v[:, :, None] * [8, 14, 22]
        relief += 0.153 * vein
        value += 0.195 * vein - 0.18 * bell((u - 0.5) / 0.31) + 0.06 * wash
    elif kind == "quilt":
        weave = wave(184 * u) * wave(171 * v)
        damask = bell((abs(wave(6 * u)) - 0.72 * abs(wave(4 * v))) / 0.12)
        value += 0.018 * weave + 0.051 * damask
        relief += 0.024 * weave + 0.058 * damask
    if kind != "portrait":
        rgb = (1 + value[:, :, None]) * tint + extra
    dx, dy = np.gradient(-relief)
    normals = np.stack((dy, dx, np.ones_like(u)), 2)
    normals /= np.linalg.norm(normals, axis=2, keepdims=True)
    ao = np.clip(0.984 - 1.16 * (abs(dx) + abs(dy)), 0.58, 1)
    return png(rgb), png(127.5 + 127.5 * normals), png(255 * np.stack((ao, rough, u * 0), 2))
