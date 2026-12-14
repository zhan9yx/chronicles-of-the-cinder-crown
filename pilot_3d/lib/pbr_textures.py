"""Repeatable periodic brush fields, tangent normals and linear ORM from one relief."""

from functools import lru_cache
from io import BytesIO
from math import pi
import numpy as np
from PIL import Image, ImageDraw, ImageColor


def png(rgb):
    buf = BytesIO()
    Image.fromarray(np.clip(rgb, 0, 255).astype("uint8")).save(buf, "PNG", compress_level=4)
    return buf.getvalue()


def portrait(rgb):
    """Full cylindrical head chart. Front meridian at .5, chin at row zero."""
    image = Image.fromarray(rgb.astype("uint8"))
    d = ImageDraw.Draw(image)
    scale = image.width / 512
    for sign in (-1, 1):

        def poly(points, color):
            d.polygon(
                [
                    ((256 + sign * x) * scale, (227 + 1.34 * (y - 227) if 212 <= y <= 250 else y) * scale)
                    for x, y in points
                ],
                fill=color,
            )

        def oval(x, y, w, h, col):
            x = 256 + sign * x
            d.ellipse(tuple(n * scale for n in (x - w, y - h, x + w, y + h)), fill=col)

        poly([(10, 226), (17, 240), (35, 250), (53, 248), (48, 231), (31, 219)], "#a15843")
        poly([(10, 222), (22, 242), (39, 245), (54, 250), (48, 223), (32, 214), (18, 215)], "#392131")
        poly([(12, 222), (23, 235), (39, 238), (47, 231), (43, 220), (27, 217)], "#fff4d9")
        oval(30, 227, 11, 14, "#253033")
        oval(30, 226, 8, 12, "#328581")
        oval(30, 229, 5, 10, "#151b28")
        oval(27, 234, 3, 3, "white")
        poly([(9, 256), (33, 269), (50, 264), (58, 257), (36, 260), (12, 248)], "#48252a")
        poly([(2, 156), (9, 151), (13, 155), (8, 157)], "#a35540")
        poly([(0, 97), (13, 100), (24, 111), (11, 106), (0, 105)], "#7e3830")
        poly([(0, 92), (10, 97), (0, 96)], "#e58b73")
        for x, y in [(43, 191), (50, 195), (39, 197), (56, 188)]:
            oval(x, y, 1, 2, "#b87251")
    return np.asarray(image)


@lru_cache(maxsize=24)
def bake(kind, color, size=512):
    rng = np.random.default_rng(1703)
    v, u = np.mgrid[:size, :size].astype("float32") / size

    def noise(w, h):
        # Tileable bilinear value noise.
        knots = rng.standard_normal((h, w)).astype("float32")
        x, y = u * w, v * h
        i, j = x.astype(int), y.astype(int)
        a, b = x - i, y - j
        return (
            ((1 - a) * knots[j, i] + a * knots[j, (i + 1) % w]) * (1 - b)
            + ((1 - a) * knots[(j + 1) % h, i] + a * knots[(j + 1) % h, (i + 1) % w]) * b
        ).astype("float32")

    def wave(t):
        return np.sin(2 * pi * t)

    wash = noise(7, 7)
    brush = noise(86, 19)
    fleck = noise(170, 160)
    pigment = 0.054 * wash + 0.033 * brush + 0.014 * fleck
    height = 0.045 * brush + 0.023 * fleck
    rough, metal, strength = 0.78, 0, 1.2
    tint = np.zeros((size, size, 3), "float32")
    if kind in ("cloth", "velvet", "brocade", "membrane"):
        threads = wave(128 * u + 0.12 * wave(64 * v)) * wave(128 * v)
        height += 0.047 * threads
        pigment += 0.034 * threads + 0.045 * noise(34, 6)
        if kind == "velvet":
            pigment += 0.06 * wave(9 * u + 0.17 * wash)
        if kind == "brocade":
            embroidery = np.abs(np.abs(wave(6 * u)) - (0.24 + 0.52 * wave(3 * v))) < 0.12
            pigment += np.where(embroidery, 0.13, -0.09)
            height += embroidery * 0.17
            metal, rough = 0.45, 0.51
        if kind == "membrane":
            ray = u * (14 + 4 * v) + 0.14 * wave(v) + 0.08 * wash
            vein = np.exp(-45 * wave(ray) ** 2)
            height += vein * 0.25
            pigment += 0.25 * vein + 0.19 * wave(3 * u + v) - 0.22 * v
            tint[:, :, 2] += 34 * (1 - v)
    elif kind in ("skin", "face"):
        pigment *= 0.43
        strength = 0.36
        rough = 0.66
        if kind == "face":
            cheek = np.exp(-(((abs(u - 0.5) - 0.09) / 0.056) ** 2) - ((v - 0.355) / 0.09) ** 2)
            tint += cheek[:, :, None] * [4, -32, -20]
            pigment -= 0.17 * np.clip((v - 0.56) * 6, 0, 1)
    elif kind in ("oak", "hair", "leather", "fur"):
        grain = u + 0.009 * wash + 0.002 * brush
        streak = wave(32 * grain + 0.34 * wave(8 * grain))
        rough = 0.61
        if kind == "leather":
            height += 0.09 * noise(102, 90)
            pigment += 0.04 * noise(30, 30)
        else:
            pigment += 0.115 * streak + 0.064 * noise(100, 5)
            height += 0.11 * streak
            if kind == "oak":
                seam = (u * 5) % 1 < 0.032
                pigment -= 0.31 * seam
                height -= 0.45 * seam
    elif kind in ("brass", "iron"):
        metal, rough = 0.87, 0.35 if kind == "brass" else 0.53
        scratch = noise(8, 220)
        pigment += 0.047 * scratch
        height = 0.031 * scratch + 0.018 * fleck
        tint[:, :, 0] -= 18 * np.maximum(0, wash - 1)
    elif kind in ("slate", "stone", "scale"):
        cols, rows = {"slate": (8, 9), "stone": (4, 6), "scale": (14, 16)}[kind]
        y = v * rows + wash * 0.035
        x = u * cols + 0.5 * (np.floor(y) % 2) + brush * 0.012
        if kind != "stone":
            y = y + (0.43 if kind == "scale" else 0.14) * (1 - (2 * (x % 1) - 1) ** 2)
            x = u * cols + 0.5 * (np.floor(y) % 2) + brush * 0.012
        tile = rng.normal(0, 0.092, (rows, cols))[
            np.floor(y).astype(int) % rows, np.floor(x).astype(int) % cols
        ]
        edge = np.minimum(0.5 - abs(x % 1 - 0.5), 0.5 - abs(y % 1 - 0.5))
        lip = np.clip((edge - 0.014) * 16, 0, 1)
        height += 0.75 * lip + 0.28 * (y % 1) + 0.09 * wash
        pigment += tile - 0.36 * (1 - lip) + 0.18 * ((y % 1) - 0.5) + 0.1 * ((edge > 0.05) & (edge < 0.085))
        if kind == "scale":
            metal, rough, strength = 0.21, 0.43, 1.65
            tint[:, :, 1] += 18 * wave(u * 3 + v * 2)
            tint[:, :, 2] += 22 * wave(v * 2 - u)
    elif kind in ("plaster", "ceramic"):
        pigment *= 0.63
        height += 0.067 * noise(78, 78)
    elif kind == "glass":
        pigment += 0.12 * wave(u * 2 + v)
        rough = 0.29
    else:
        raise ValueError(kind)
    rgb = np.clip(np.array(ImageColor.getrgb(color)) * (1 + pigment[:, :, None]) + tint, 0, 255)
    if kind == "face":
        rgb = portrait(rgb)
    dx, dy = (np.roll(height, 1, i) - np.roll(height, -1, i) for i in (1, 0))
    n = np.stack((dx * strength, dy * strength, np.ones_like(dx)), 2)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    ao = 1 - np.clip(0.12 * (height.mean() - height) + 0.28 * (abs(dx) + abs(dy)), 0, 0.49)
    orm = np.stack((ao, np.clip(rough - 0.16 * pigment - 0.055 * height, 0.15, 1), u * 0 + metal), 2)
    return png(rgb), png(127.5 + 127.5 * n), png(255 * orm)
