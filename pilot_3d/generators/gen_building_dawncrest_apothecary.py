"""Dawncrest Herbalist Apothecary (晨辉药草工坊). Front +Z.
Warm limestone & terracotta-roofed fantasy apothecary (~7.5m x 6.8m x 8.6m) with:
- Asymmetric octagonal herb-drying tower with steep terracotta spire & brass weathervane
- Main curved-eave terracotta tiled roof, timber rafters, dormer & stone chimney
- Protruding wooden bay display window with glowing green & amber potion flasks
- Overhanging striped canvas/timber shop awning & wrought-iron mortar-and-pestle sign
- Recessed arched oak door (>= 1.20m x 2.10m clear opening even at +/-0.60m) & stone steps
- Herb-filled planter troughs, woven herb baskets, and finished 4-sided joinery.
"""

import sys
from studio import Model, np, cord, stud
from mesh_builder import unit
from gltf_writer import encode, PUBLIC, register

SLUG = "building_dawncrest_apothecary"
TITLE = "晨辉药草工坊"

m = Model()
# 15 materials, 30 unique PNGs (strictly within 16 materials / 32 unique PNG planning cap)
for name, kind, col in [
    ("Limestone", "stone", "#d8c8ab"),
    ("PlinthStone", "stone", "#968b7a"),
    ("Plaster", "plaster", "#f4e6ca"),
    ("Pottery", "plaster", "#c66942"),
    ("Oak", "oak", "#593726"),
    ("HoneyWood", "oak", "#a26537"),
    ("Terracotta", "slate", "#b85031"),
    ("Iron", "iron", "#333640"),
    ("Verdigris", "iron", "#3d867b"),
    ("Brass", "brass", "#e0a242"),
    ("CanvasSage", "cloth", "#477851"),
    ("CanvasCream", "cloth", "#f0e1bf"),
    ("Lavender", "cloth", "#8d63a8"),
]:
    m.material(
        name,
        kind,
        col,
        double=name in ("Terracotta", "CanvasSage", "CanvasCream", "Lavender"),
    )
# Glowing practical glass materials (emissive factors strictly below [1, 1, 1])
m.material("ShopGlow", "glass", "#ffbd58", emit=[0.92, 0.66, 0.28])
m.material("PotionGreen", "glass", "#48e27c", emit=[0.26, 0.90, 0.44])


def save_glb(model, slug, title, category, **metadata):
    entry = dict(id=slug, title=title, category=category, file="models/" + slug + ".glb", **metadata)
    blob = encode(model, entry)
    target = PUBLIC / entry["file"]
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = target.with_suffix(".tmp")
    temp.write_bytes(blob)
    temp.replace(target)
    if "--register" in sys.argv:
        register()
    tris = sum(len(f) for parts in model.parts.values() for _, f in parts)
    print(slug, tris, "tris", len(blob), "bytes")


def block(mat, c, size, scale=0.58, basis=None):
    """Square-edged masonry infill, mullions, or trim, 12 triangles."""
    p = (
        np.array(
            [
                (-1, -1, 1),
                (1, -1, 1),
                (1, 1, 1),
                (-1, 1, 1),
                (-1, -1, -1),
                (1, -1, -1),
                (1, 1, -1),
                (-1, 1, -1),
            ]
        )
        * np.array(size)
        / 2.0
    )
    if basis is not None:
        p = p @ np.asarray(basis)
    p = p + c
    quads = [(0, 1, 2, 3), (5, 4, 7, 6), (3, 2, 6, 7), (4, 5, 1, 0), (1, 5, 6, 2), (4, 0, 3, 7)]
    m.add(mat, p, [t for a, b, c_, d in quads for t in [(a, b, c_), (a, c_, d)]], scale=scale)


def strut(mat, a, b, w=0.13, d=None, axis=(0, 0, 1), scale=0.40):
    """Square-edged structural brace or rafter (12 triangles) for crisp timber rhythm."""
    y = unit(np.subtract(b, a))
    if abs(y @ axis) > 0.999:
        axis = (1, 0, 0)
    x = unit(np.cross(y, axis))
    block(
        mat,
        np.add(a, b) / 2.0,
        (w, float(np.linalg.norm(np.subtract(b, a))), d or w),
        scale=scale,
        basis=[x, y, np.cross(x, y)],
    )


def timber(a, b, w=0.14, d=0.16):
    m.beam("Oak", a, b, w, d, 0.016, scale=0.40)


def main_hall():
    """Two-story warm-limestone & jettied half-timber apothecary main hall."""
    # Main hall footprint: X in [-3.15, +1.55] (width 4.70), Z in [-2.35, +2.05] (depth 4.40)
    cx, cz = -0.80, -0.15

    # 1. Chamfered stone plinth grounded cleanly at Y = 0
    m.box("PlinthStone", (cx, 0.27, cz), (4.96, 0.54, 4.66), 0.065, scale=0.58)
    m.box("Limestone", (cx, 0.545, cz), (5.04, 0.11, 4.74), 0.028, scale=0.55)

    # 2. Ground floor warm-limestone ashlar shell (Y = 0.54 -> 3.30)
    # Recessed opening around X = +0.28 (X in [-0.45, +1.01]) for the arched oak door
    block("Limestone", (cx, 1.92, -0.295), (4.70, 2.76, 4.11), scale=0.48)
    block("Limestone", (-1.80, 1.92, 1.905), (2.70, 2.76, 0.29), scale=0.48)
    block("Limestone", (1.28, 1.92, 1.905), (0.54, 2.76, 0.29), scale=0.48)
    # Recessed stone header spandrel behind top of door arch so arch cutout is solid stone
    block("Limestone", (0.28, 3.16, 1.88), (1.50, 0.30, 0.24), scale=0.48)

    # 3. Upper floor jettied warm cream-plaster herb-drying loft (Y = 3.30 -> 5.26)
    block("Plaster", (-0.85, 4.28, cz), (4.86, 1.96, 4.60), scale=0.45)

    # Left gable wall triangle (-X = -3.28) up to ridge Y = 7.36
    gx = -3.28
    m.add("Plaster", [(gx, 5.24, -2.45), (gx, 7.36, cz), (gx, 5.24, 2.15)], [(0, 1, 2)], flip=True, scale=0.45)

    # 4. Projecting alternating limestone corner quoins on exposed left corners
    for zc in (-2.35, 2.05):
        for i in range(7):
            w_q = 0.42 if i % 2 == 0 else 0.31
            d_q = 0.31 if i % 2 == 0 else 0.42
            m.box("Limestone", (-3.14, 0.74 + i * 0.37, zc), (w_q, 0.33, d_q), 0.022, scale=0.52)

    # 5. Oak jetty bressummer beams (Y = 3.34 — sits cleanly ABOVE arched door keystone!) & wall plates
    m.box("Oak", (-0.82, 3.34, 2.12), (5.06, 0.20, 0.24), 0.020, scale=0.36)
    m.box("Oak", (-0.82, 3.34, -2.42), (5.06, 0.20, 0.24), 0.020, scale=0.36)
    m.box("Oak", (-3.26, 3.34, cz), (0.24, 0.20, 4.78), 0.020, scale=0.36)
    # Upper wall-plate beams at Y = 5.24
    m.box("Oak", (-0.82, 5.24, 2.14), (5.02, 0.20, 0.22), 0.018, scale=0.36)
    m.box("Oak", (-0.82, 5.24, -2.44), (5.02, 0.20, 0.22), 0.018, scale=0.36)
    m.box("Oak", (-3.28, 5.24, cz), (0.22, 0.20, 4.76), 0.018, scale=0.36)

    # Carved jetty corbels supporting front, rear, and left overhang (skip right over door apex!)
    for x0 in (-2.95, -2.05, -0.95, 1.18):
        block("Oak", (x0, 3.16, 2.10), (0.14, 0.22, 0.24), scale=0.38)
    for x0 in (-2.95, -2.05, -0.95, 0.28, 1.15):
        block("Oak", (x0, 3.16, -2.40), (0.14, 0.22, 0.24), scale=0.38)
    for z0 in (-2.05, -1.05, -0.15, 0.85, 1.75):
        block("Oak", (-3.20, 3.16, z0), (0.22, 0.22, 0.14), scale=0.38)

    # 6. Half-timber posts & diagonal knee braces on upper floor (front, rear, and left gable)
    for zf in (2.15, -2.45):
        for xp in (-3.22, -2.42, -1.08, -0.32, 0.98):
            block("Oak", (xp, 4.29, zf), (0.15, 1.94, 0.15), scale=0.38)
        for xa, xb in [(-3.16, -2.68), (-1.02, -0.58), (-0.26, 0.22), (0.92, 0.48)]:
            strut("Oak", (xa, 4.60, zf), (xb, 5.16, zf), 0.105, 0.12)
        if zf < 0:
            for xp in (-2.30, -0.80, 0.70):
                block("Oak", (xp, 1.92, -2.38), (0.16, 2.72, 0.16), scale=0.38)
            strut("Oak", (-2.36, 3.44, -2.46), (-1.14, 5.14, -2.46), 0.105, 0.105)
            strut("Oak", (-1.14, 3.44, -2.46), (-2.36, 5.14, -2.46), 0.105, 0.105)
            strut("Oak", (-0.26, 3.44, -2.46), (0.92, 5.14, -2.46), 0.105, 0.105)
            strut("Oak", (0.92, 3.44, -2.46), (-0.26, 5.14, -2.46), 0.105, 0.105)

    # Left gable vertical king-post, collar beam & diagonal queen struts
    for zp in (-2.40, -1.25, -0.15, 0.95, 2.10):
        block("Oak", (-3.28, 4.29, zp), (0.15, 1.94, 0.15), scale=0.38)
    strut("Oak", (gx, 5.26, cz), (gx, 7.30, cz), 0.15, 0.16)
    strut("Oak", (gx, 6.24, -1.28), (gx, 6.24, 0.98), 0.13, 0.15)
    for zs in (-1.92, 1.62):
        strut("Oak", (gx, 5.26, zs), (gx, 6.30, cz), 0.12, 0.14)


def octagonal_tower():
    """Asymmetric octagonal limestone & timber apothecary tower on the +X side
    topped by a steep flared terracotta shingle spire & sculpted brass weathervane."""
    tx, tz = 2.08, -0.10

    def oct_lathe(mat, stations, repeat=(4, 2), caps=True):
        ang = np.linspace(-np.pi, np.pi, 9) + np.pi / 8.0
        rings = []
        for y, r in stations:
            rings.append(np.stack((tx + r * np.sin(ang), np.full_like(ang, y), tz + r * np.cos(ang)), axis=1))
        m.grid(mat, rings, repeat=repeat, caps=caps, crease=32)

    # 1. Chamfered octagonal stone plinth grounded at Y = 0
    oct_lathe("PlinthStone", [(0.0, 1.46), (0.50, 1.44), (0.60, 1.35)], repeat=(4, 1))
    # 2. Lower limestone ashlar tower shaft (Y = 0.58 -> 3.36)
    oct_lathe("Limestone", [(0.58, 1.31), (3.28, 1.29), (3.38, 1.38)], repeat=(4, 2.2))
    oct_lathe("PlinthStone", [(3.26, 1.37), (3.34, 1.43), (3.42, 1.38)], repeat=(4, 0.5))

    # 3. Upper jettied octagonal cream-plaster herb observatory (Y = 3.38 -> 5.70)
    oct_lathe("Plaster", [(3.38, 1.36), (5.70, 1.39)], repeat=(4, 1.6))
    for yb, rb in [(3.42, 1.43), (4.10, 1.41), (5.62, 1.45)]:
        oct_lathe("Oak", [(yb - 0.08, rb), (yb + 0.08, rb)], repeat=(4, 0.3), caps=False)

    # 8 Vertical oak corner posts, corbel brackets & diagonal half-timber bracing
    for k in range(8):
        a = k * np.pi / 4.0 + np.pi / 8.0
        ca, sa = np.cos(a), np.sin(a)
        strut("Oak", (tx + 1.39 * sa, 3.36, tz + 1.39 * ca), (tx + 1.41 * sa, 5.68, tz + 1.41 * ca), 0.13, 0.13)
        strut("Oak", (tx + 1.25 * sa, 2.94, tz + 1.25 * ca), (tx + 1.42 * sa, 3.42, tz + 1.42 * ca), 0.11, 0.13)
        strut("Oak", (tx + 1.34 * sa, 5.40, tz + 1.34 * ca), (tx + 1.66 * sa, 5.64, tz + 1.66 * ca), 0.10, 0.12)
        if sa > -0.45:
            a2 = (k + 1) * np.pi / 4.0 + np.pi / 8.0
            strut(
                "Oak",
                (tx + 1.38 * sa, 3.48, tz + 1.38 * ca),
                (tx + 1.38 * np.sin(a2), 4.08, tz + 1.38 * np.cos(a2)),
                0.085,
                0.085,
            )

    # 4. Steep flared octagonal terracotta shingle spire roof (Y = 5.52 -> 8.00)
    t_vals = np.linspace(0.0, 1.0, 9)
    spire_stations = []
    for t in t_vals:
        y = 5.52 + 2.48 * (t**0.94)
        r = 1.68 * ((1.0 - t) ** 1.28) + 0.08 * (1.0 - t) + 0.04
        spire_stations.append((y, r))
    oct_lathe("Terracotta", spire_stations, repeat=(4.0, 2.4), caps=True)
    oct_lathe("Oak", [(5.48, 1.62), (5.56, 1.36)], repeat=(4, 1), caps=False)

    # Verdigris copper hip ribs running down all 8 ridges of the spire
    for k in range(8):
        a = k * np.pi / 4.0 + np.pi / 8.0
        sa, ca = np.sin(a), np.cos(a)
        hip_path = [(tx + (r + 0.020) * sa, y + 0.015, tz + (r + 0.020) * ca) for y, r in spire_stations[::2]]
        cord(m, "Verdigris", hip_path, r=0.040, n=5, steps=1)

    # 5. Sculpted Brass Weathervane Finial crowning the tower (Y = 7.96 -> 8.64m!)
    m.lathe("Verdigris", [(7.92, 0.155), (8.00, 0.125), (8.07, 0.075)], 8, (tx, tz))
    m.lathe(
        "Brass",
        [(8.05, 0.072), (8.13, 0.112), (8.21, 0.082), (8.27, 0.030), (8.56, 0.022), (8.64, 0.004)],
        8,
        (tx, tz),
    )
    cord(m, "Brass", [(tx - 0.35, 8.36, tz), (tx + 0.35, 8.36, tz)], r=0.014, n=5)
    cord(m, "Brass", [(tx, 8.36, tz - 0.35), (tx, 8.36, tz + 0.35)], r=0.014, n=5)
    for dx, dz in [(-0.35, 0), (0.35, 0), (0, -0.35), (0, 0.35)]:
        m.lathe("Brass", [(8.33, 0.024), (8.36, 0.035), (8.39, 0.024)], 6, (tx + dx, tz + dz))
    # Sweeping brass botanical weathervane arrow & crescent tail
    cord(m, "Brass", [(tx - 0.40, 8.50, tz + 0.15), (tx + 0.44, 8.50, tz - 0.17)], r=0.015, n=5)
    m.loft(
        "Brass",
        [(tx + 0.24, 8.50, tz - 0.09), (tx + 0.37, 8.50, tz - 0.14), (tx + 0.50, 8.50, tz - 0.19)],
        [(0.011, 0.011), (0.011, 0.072), (0.003, 0.004)],
        5,
        1,
    )
    m.loft(
        "Brass",
        [(tx - 0.20, 8.50, tz + 0.08), (tx - 0.34, 8.50, tz + 0.13), (tx - 0.46, 8.50, tz + 0.18)],
        [(0.010, 0.042), (0.010, 0.090), (0.005, 0.018)],
        5,
        1,
    )

    # 6. Tall glowing apothecary tower windows on the 5 visible outer facets (lean 12-tri frames + beveled sill)
    def tower_window(facet_idx, y_mid, w, h, arched=True):
        ang = facet_idx * np.pi / 4.0
        sa, ca = np.sin(ang), np.cos(ang)
        nx, nz = sa, ca
        tx_v, tz_v = ca, -sa
        r_surf = 1.30 if y_mid < 3.3 else 1.38
        basis = np.array([[tx_v, 0.0, tz_v], [0.0, 1.0, 0.0], [nx, 0.0, nz]])

        def tpart(mat, lx, ly, lz, sx, sy, sz, bevel=False):
            pos = np.array([tx + (r_surf + lz) * nx + lx * tx_v, y_mid + ly, tz + (r_surf + lz) * nz + lx * tz_v])
            if bevel:
                m.box(mat, pos, (sx, sy, sz), 0.014, basis=basis)
            else:
                block(mat, pos, (sx, sy, sz), scale=0.48, basis=basis)

        tpart("Oak", 0, 0, -0.02, w + 0.18, h + 0.18, 0.10)
        tpart("ShopGlow", 0, 0, 0.025, w, h, 0.04)
        tpart("HoneyWood", 0, -h / 2 - 0.06, 0.075, w + 0.28, 0.11, 0.22, bevel=True)
        tpart("Oak", 0, h / 2 + 0.06, 0.06, w + 0.24, 0.10, 0.18)
        tpart("Oak", 0, 0, 0.055, 0.055, h, 0.05)
        tpart("Oak", 0, 0.08, 0.055, w, 0.045, 0.05)
        if arched:
            tpart("Oak", 0, h / 2 + 0.14, 0.055, w * 0.72, 0.11, 0.14)

    for fi in (0, 1, 2, 3, 4):
        tower_window(fi, 4.74, 0.62, 1.00, arched=True)
    for fi in (1, 2, 3):
        tower_window(fi, 2.08, 0.56, 0.96, arched=False)


def main_roof_and_chimney():
    """Main pitched terracotta tiled roof with curved eaves, timber rafters, front dormer,
    and warm-limestone hearth chimney with twin terracotta flue pots."""
    cz = -0.15

    # 1. Main curved-eave terracotta roof spanning X in [-3.72, +1.86]
    for s in (-1, 1):
        x, t = np.meshgrid(np.linspace(-3.72, 1.86, 12), np.linspace(0.0, 1.0, 9))
        x_norm = np.clip((-x - 0.80) / 2.92, 0.0, 1.0)
        y = 7.42 - 2.48 * t - 0.24 * np.sin(np.pi * t) + 0.14 * (x_norm**3)
        z = cz + s * t * 2.92
        g = np.stack((x, y, z), axis=2)

        m.grid("Terracotta", g, repeat=(2.8, 1.9), flip=s > 0)
        m.grid("Oak", g - [0.0, 0.11, 0.0], repeat=(3.5, 2.0), flip=s < 0)

        # Exposed left gable verge fascia, bargeboard & verdigris copper flashing
        edge = g[:, 0]
        m.grid("HoneyWood", [edge, edge - [0.0, 0.19, 0.0]], flip=s > 0)
        cord(m, "Oak", edge - [0.0, 0.095, 0.0], r=0.095, n=6)
        cord(m, "Verdigris", edge + [0.0, 0.022, 0.0], r=0.048, n=5)

        # Eave gutter fascia & copper trim
        cord(m, "Oak", g[-1] - [0.0, 0.08, 0.0], r=0.105, n=6)
        cord(m, "Verdigris", g[-1] + [0.0, 0.015, 0.0], r=0.046, n=5)

        # Exposed projecting oak rafters underneath front and rear eaves
        for xr in np.linspace(-3.20, 1.02, 7):
            strut("Oak", (xr, 5.20, cz + s * 2.26), (xr, 4.82, cz + s * 2.88), 0.11, 0.11)

    ridge = g[0]
    cord(m, "Verdigris", ridge + [0.0, 0.03, 0.0], r=0.112, n=8)
    m.lathe(
        "Brass",
        [(7.50, 0.092), (7.62, 0.076), (7.74, 0.102), (7.88, 0.025), (7.98, 0.005)],
        8,
        (-3.66, cz),
    )

    # 2. Front Herbalist Loft Dormer aligned above bay/shopfront (X = -1.75)
    dx, dw, dh = -1.75, 0.86, 1.02
    peak = 5.94 + dh
    block("Plaster", (dx, 5.42, 2.02), (dw * 2.0, 1.08, 1.24))
    m.add("Plaster", [(dx - dw, 5.94, 2.64), (dx + dw, 5.94, 2.64), (dx, peak, 2.64)], [(0, 1, 2)])
    for s in (-1, 1):
        strut("Oak", (dx + s * dw, 4.92, 2.66), (dx + s * dw, 5.98, 2.66), 0.11, 0.12)
        strut("Oak", (dx + s * dw, 5.94, 2.67), (dx, peak, 2.67), 0.11, 0.12)
        dg = [[[dx, peak + 0.08, z], [dx + s * dw * 1.24, 5.80, z]] for z in (0.95, 2.94)]
        duv = [[[0, 0], [0, 0.85]], [[0.9, 0], [0.9, 0.85]]]
        m.grid("Terracotta", dg, uv=duv, flip=s > 0)
        m.beam("HoneyWood", *dg[-1], 0.14, 0.18, 0.016)
        strut("Oak", dg[0][-1], dg[1][-1], 0.11, 0.11)
    strut("Oak", (dx, 5.84, 2.70), (dx, peak, 2.70), 0.10, 0.10)
    cord(m, "Verdigris", [(dx, peak + 0.095, 0.92), (dx, peak + 0.095, 3.00)], r=0.066, n=6)
    standard_window(dx, 5.50, 2.65, w=0.82, h=0.88, shutters=False, flower_box=False)

    # 3. Warm-Limestone Hearth Chimney rising cleanly through rear-left roof slope + twin terracotta pots
    chx, chz = -2.28, -1.28
    m.box("Limestone", (chx, 6.46, chz), (0.86, 2.25, 0.82), 0.036, scale=0.50)
    for cy, cw, cd in [(7.42, 0.98, 0.94), (7.62, 1.06, 1.02)]:
        m.box("PlinthStone", (chx, cy, chz), (cw, 0.14, cd), 0.020, scale=0.55)
    for fx in (chx - 0.21, chx + 0.21):
        m.lathe(
            "Pottery",
            [(7.68, 0.182), (7.82, 0.146), (8.06, 0.144), (8.10, 0.175), (8.20, 0.168)],
            9,
            (fx, chz),
        )
        m.lathe("Iron", [(8.20, 0.112), (8.21, 0.110)], 8, (fx, chz))


def standard_window(x, y, z, w=0.96, h=1.14, shutters=True, flower_box=True, side=0, back=False):
    """Framed mullioned apothecary window with deep reveal, optional sage shutters & herb box."""

    def part(mat, dx, dy, dz, a, b, c, bevel=False):
        center, size = (x + dx, y + dy, z + dz), (a, b, c)
        if back:
            center = (x + dx, y + dy, z - dz)
        if side:
            center, size = (x + side * dz, y + dy, z + dx), (c, b, a)
        (m.box if bevel else block)(mat, center, size)

    part("Iron", 0, 0, 0, w + 0.22, h + 0.18, 0.11)
    part("ShopGlow", 0, 0, 0.055, w, h, 0.035)
    for s in (-1, 1):
        part("Oak", s * (w / 2 + 0.045), 0, 0.095, 0.095, h + 0.20, 0.21)
        part("HoneyWood", 0, s * (h / 2 + 0.045), 0.125, w + 0.34, 0.115, 0.28, s < 0)
        part("Oak", 0, h * s / 6.0, 0.105, w, 0.042, 0.065)
        if shutters:
            at = s * (w / 2 + 0.285)
            part("CanvasSage", at, 0, 0.075, 0.34, h, 0.09)
            for r in (-1, 1):
                part("Oak", at, h * r * 0.32, 0.132, 0.36, 0.068, 0.055)
    part("Oak", 0, 0, 0.105, 0.055, h, 0.078)

    if flower_box and not side:
        part("HoneyWood", 0, -h / 2 - 0.19, 0.24, w + 0.16, 0.20, 0.34, True)
        for i in range(5):
            px = x + (i - 2.0) * 0.18
            py = y - h / 2 - 0.10
            pz = z + (0.28 if not back else -0.28) + 0.032 * np.sin(i * 5)
            m.loft(
                "CanvasSage",
                [(px, py, pz), (px + 0.03, py + 0.08, pz + (0.04 if not back else -0.04)), (px + 0.05, py + 0.16, pz + (0.07 if not back else -0.07))],
                [0.055, 0.068, 0.008],
                5,
            )
            if i % 2 == 0:
                stud(m, "Lavender", px, py + 0.12, pz + (0.05 if not back else -0.05), 0.048, 0.060, 5)


def bay_window_and_awning():
    """Protruding wooden apothecary bay display window brimming with glowing green & amber
    potion bottles, topped by an overhanging striped sage-and-cream canvas shop awning."""
    bx = -1.78
    z_wall = 2.05
    z_front = 2.66
    bw = 1.92
    y_sill = 1.16
    y_top = 2.58

    # 1. Limestone masonry apron & oak support corbels under bay
    m.box("Limestone", (bx, 0.85, 2.34), (bw + 0.06, 0.62, 0.62), 0.03, scale=0.52)
    m.box("HoneyWood", (bx, y_sill, 2.38), (bw + 0.26, 0.13, 0.78), 0.022, scale=0.38)
    for dx in (-0.82, 0.0, 0.82):
        strut("Oak", (bx + dx, 0.70, 2.08), (bx + dx, 1.12, 2.64), 0.12, 0.13)

    # 2. Recessed warm interior display alcove & two wooden potion shelves
    block("Oak", (bx, (y_sill + y_top) / 2, z_wall + 0.05), (bw - 0.14, y_top - y_sill - 0.10, 0.08))
    block("ShopGlow", (bx, (y_sill + y_top) / 2 + 0.03, z_wall + 0.12), (bw - 0.24, y_top - y_sill - 0.20, 0.04))
    block("HoneyWood", (bx, y_sill + 0.09, 2.36), (bw - 0.14, 0.07, 0.56))
    block("HoneyWood", (bx, y_sill + 0.70, 2.34), (bw - 0.16, 0.06, 0.48))

    # 3. Sculpted glowing Green & Amber Potion Bottles & Alchemical Flasks on BOTH display shelves!
    bottles_lower = [
        (-0.62, "PotionGreen", 0.105, 0.32),
        (-0.34, "ShopGlow", 0.088, 0.28),
        (-0.08, "PotionGreen", 0.118, 0.36),
        (0.22, "ShopGlow", 0.095, 0.30),
        (0.50, "PotionGreen", 0.092, 0.27),
        (0.72, "Pottery", 0.100, 0.25),
    ]
    for dx, mat, rad, h_b in bottles_lower:
        px, py, pz = bx + dx, y_sill + 0.13, 2.48
        m.lathe(
            mat,
            [
                (py, rad * 0.65),
                (py + h_b * 0.28, rad),
                (py + h_b * 0.58, rad * 0.88),
                (py + h_b * 0.76, rad * 0.30),
                (py + h_b * 0.96, rad * 0.34),
            ],
            8,
            (px, pz),
        )
        m.lathe("HoneyWood", [(py + h_b * 0.95, rad * 0.26), (py + h_b * 1.10, rad * 0.31)], 6, (px, pz))

    bottles_upper = [
        (-0.56, "ShopGlow", 0.084, 0.27),
        (-0.22, "PotionGreen", 0.100, 0.32),
        (0.14, "Pottery", 0.090, 0.25),
        (0.48, "PotionGreen", 0.090, 0.29),
    ]
    for dx, mat, rad, h_b in bottles_upper:
        px, py, pz = bx + dx, y_sill + 0.73, 2.46
        m.lathe(
            mat,
            [
                (py, rad * 0.72),
                (py + h_b * 0.35, rad),
                (py + h_b * 0.68, rad * 0.32),
                (py + h_b * 0.95, rad * 0.36),
            ],
            8,
            (px, pz),
        )
        m.lathe("HoneyWood", [(py + h_b * 0.94, rad * 0.25), (py + h_b * 1.08, rad * 0.29)], 6, (px, pz))

    # 4. Oak timber bay corner posts, front/side mullions, and header cornice
    for sx in (-1, 1):
        block("Oak", (bx + sx * (bw / 2), (y_sill + y_top) / 2, z_front), (0.13, y_top - y_sill, 0.13), scale=0.38)
        block("Oak", (bx + sx * (bw / 2), (y_sill + y_top) / 2, z_wall + 0.06), (0.12, y_top - y_sill, 0.12))
        block("ShopGlow", (bx + sx * (bw / 2 - 0.02), (y_sill + y_top) / 2, 2.35), (0.035, y_top - y_sill - 0.16, 0.50))
        block("Oak", (bx + sx * (bw / 2), (y_sill + y_top) / 2, 2.35), (0.075, 0.055, 0.56))
    for mx in (-0.32, 0.32):
        block("Oak", (bx + mx, (y_sill + y_top) / 2, z_front), (0.055, y_top - y_sill, 0.075))
    block("Oak", (bx, y_sill + 0.70, z_front), (bw, 0.055, 0.075))
    m.box("HoneyWood", (bx, y_top + 0.06, 2.38), (bw + 0.28, 0.13, 0.78), 0.020)

    # 5. Overhanging Striped Sage-and-Cream Canvas Shop Awning (raised cleanly above upper potion shelf!)
    aw_x0, aw_x1 = -2.92, -0.58
    n_stripes = 9
    xs = np.linspace(aw_x0, aw_x1, n_stripes + 1)
    ts = np.linspace(0.0, 1.0, 5)
    z_aw = 2.06 + 1.32 * ts
    y_aw = 3.26 - 0.48 * ts - 0.065 * np.sin(np.pi * ts)

    for i in range(n_stripes):
        mat = "CanvasSage" if i % 2 == 0 else "CanvasCream"
        xa, xb = xs[i], xs[i + 1]
        stripe = np.array([[(xa, y_aw[k], z_aw[k]), (xb, y_aw[k], z_aw[k])] for k in range(len(ts))])
        m.grid(mat, stripe, repeat=(1, 1.5), flip=False)
        xm = 0.5 * (xa + xb)
        val = np.array(
            [
                [(xa, y_aw[-1], z_aw[-1]), (xm, y_aw[-1], z_aw[-1]), (xb, y_aw[-1], z_aw[-1])],
                [(xa, y_aw[-1] - 0.16, z_aw[-1] + 0.01), (xm, y_aw[-1] - 0.22, z_aw[-1] + 0.015), (xb, y_aw[-1] - 0.16, z_aw[-1] + 0.01)],
            ]
        )
        m.grid(mat, val, repeat=(1, 1), flip=False)

    strut("Oak", (aw_x0 - 0.04, 2.77, 3.37), (aw_x1 + 0.04, 2.77, 3.37), 0.075, 0.075)
    for sx in (aw_x0 + 0.04, aw_x1 - 0.04):
        strut("Oak", (sx, 3.24, 2.08), (sx, 2.77, 3.36), 0.080, 0.080)
        cord(m, "Iron", [(sx, 2.12, 2.06), (sx, 2.77, 3.24)], r=0.020, n=5)
        stud(m, "Brass", sx, 2.77, 3.38, 0.042, 0.036, 6)


def entrance_door_and_sign():
    """Recessed arched oak entrance door (1.34m wide x >= 2.14m clear height even at +/-0.60m),
    individual projecting stone steps, hanging iron lantern, and brass mortar-and-pestle sign."""
    dx = 0.28
    # Clear opening: X in [dx - 0.67, dx + 0.67] (1.34m wide), threshold Y = 0.54,
    # straight stone jambs up to arch spring Y = 2.66 (2.12m clear even at +/-0.67m; >=2.24m at +/-0.60m!),
    # unobstructed semicircular limestone voussoir arch rising to apex Y = 3.04 (2.50m clear at center!),
    # limestone keystone crowns cleanly at Y = 3.21, right beneath the oak jetty beam (Y = 3.24..3.44)!

    z_door = 1.82
    block("Oak", (dx, 1.60, z_door), (1.34, 2.12, 0.11), scale=0.40)
    for i in range(-3, 4):
        block("HoneyWood", (dx + i * 0.185, 1.60, z_door + 0.06), (0.168, 2.08, 0.024), scale=0.40)

    arc = np.linspace(0.0, np.pi, 11)
    rx_door, ry_door = 0.67, 0.38
    rx_vous, ry_vous = 0.78, 0.48
    for i in range(10):
        a, b = arc[i], arc[i + 1]
        m.add(
            "HoneyWood",
            [
                (dx, 2.66, z_door + 0.068),
                (dx + rx_door * np.cos(a), 2.66 + ry_door * np.sin(a), z_door + 0.068),
                (dx + rx_door * np.cos(b), 2.66 + ry_door * np.sin(b), z_door + 0.068),
            ],
            [(0, 1, 2)],
        )
        m.beam(
            "Limestone" if i % 2 == 0 else "PlinthStone",
            (dx + rx_vous * np.cos(a), 2.65 + ry_vous * np.sin(a), 2.02),
            (dx + rx_vous * np.cos(b), 2.65 + ry_vous * np.sin(b), 2.02),
            0.22,
            0.34,
            0.018,
            scale=0.55,
        )
    # Prominent keystone cleanly visible beneath the jetty beam
    m.box("Limestone", (dx, 3.15, 2.08), (0.24, 0.28, 0.38), 0.022, scale=0.55)

    for s in (-1, 1):
        m.box("Limestone", (dx + s * 0.78, 1.60, 2.02), (0.22, 2.12, 0.34), 0.020, scale=0.52)

    # Centered glowing amber peek-window in upper oak door + iron grille
    block("Oak", (dx, 2.38, z_door + 0.082), (0.44, 0.46, 0.05))
    block("ShopGlow", (dx, 2.38, z_door + 0.095), (0.32, 0.34, 0.03))
    block("Iron", (dx, 2.38, z_door + 0.114), (0.028, 0.34, 0.02))
    block("Iron", (dx, 2.38, z_door + 0.114), (0.32, 0.028, 0.02))

    # Wrought-iron strap hinges & brass studs on left side, brass ring pull on right side
    for hy in (1.00, 2.02):
        block("Iron", (dx - 0.38, hy, z_door + 0.082), (0.56, 0.075, 0.035))
        for rx_s in (-0.54, -0.34, -0.16):
            stud(m, "Brass", dx + rx_s, hy, z_door + 0.098, 0.020, 0.016, 6)
    stud(m, "Iron", dx + 0.44, 1.54, z_door + 0.078, 0.052, 0.024, 8)
    stud(m, "Brass", dx + 0.44, 1.54, z_door + 0.098, 0.036, 0.032, 6)
    ring_a = np.linspace(0, 2 * np.pi, 11)
    cord(
        m,
        "Brass",
        [(dx + 0.44 + 0.050 * np.cos(a), 1.47 + 0.050 * np.sin(a), z_door + 0.122) for a in ring_a],
        r=0.010,
        n=5,
    )

    # 2. Three individual projecting limestone entry steps (even 0.18m risers, Y=0 -> 0.54, Z out to 3.55!)
    for i in range(3):
        y_top = (i + 1) * 0.18
        z_depth = 1.50 - i * 0.36
        z_ctr = 2.05 + z_depth / 2.0
        w_step = 2.08 - i * 0.14
        block("PlinthStone", (dx, y_top - 0.11, z_ctr - 0.03), (w_step - 0.06, 0.14, z_depth - 0.04))
        m.box("Limestone", (dx, y_top - 0.025, z_ctr), (w_step, 0.058, z_depth + 0.05), 0.016, scale=0.55)
    for s in (-1, 1):
        m.box("Limestone", (dx + s * 1.04, 0.34, 2.54), (0.22, 0.68, 0.98), 0.025, scale=0.55)
        m.box("PlinthStone", (dx + s * 1.04, 0.70, 2.54), (0.27, 0.08, 1.04), 0.018, scale=0.55)

    # 3. Wrought-Iron Hanging Apothecary Lantern beside entrance (X = -0.54, Z = 2.58)
    lx, lz = -0.54, 2.58
    cord(m, "Iron", [(lx, 3.04, 2.05), (lx, 3.10, 2.36), (lx, 3.02, lz)], r=0.022, n=5)
    cord(m, "Iron", [(lx, 2.74, 2.05), (lx, 3.02, 2.38)], r=0.015, n=5)
    cord(m, "Iron", [(lx, 3.02, lz), (lx, 2.78, lz)], r=0.013, n=5)
    m.lathe("ShopGlow", [(2.38, 0.095), (2.68, 0.148)], 6, (lx, lz))
    for ly, lr in [(2.36, 0.118), (2.69, 0.168)]:
        m.lathe("Iron", [(ly - 0.042, lr), (ly, lr + 0.022), (ly + 0.082, lr * 0.40)], 6, (lx, lz))
    for a in np.linspace(0, 2 * np.pi, 7)[:-1]:
        cord(
            m,
            "Iron",
            [(lx + r * np.sin(a), y, lz + r * np.cos(a)) for y, r in ((2.36, 0.106), (2.69, 0.158))],
            r=0.011,
            n=4,
        )

    # 4. Ornate Wrought-Iron Hanging Mortar-and-Pestle Shop Sign (X = +1.22, Z out to 3.30)
    sx = 1.22
    cord(m, "Iron", [(sx, 3.38, 2.05), (sx, 3.38, 3.30)], r=0.025, n=5)
    cord(m, "Iron", [(sx, 2.90, 2.05), (sx, 3.38, 2.76)], r=0.019, n=5)
    stud(m, "Brass", sx, 3.38, 3.32, 0.036, 0.034, 6)
    scroll = [
        (sx, 3.39, 2.26),
        (sx, 3.56, 2.44),
        (sx, 3.60, 2.68),
        (sx, 3.46, 2.86),
        (sx, 3.39, 3.08),
    ]
    cord(m, "Iron", scroll, r=0.013, n=5, steps=1)
    for cz_s in (2.54, 3.08):
        cord(m, "Iron", [(sx, 3.38, cz_s), (sx, 3.06, cz_s)], r=0.013, n=5)
    m.box("Iron", (sx, 2.78, 2.81), (0.065, 0.56, 0.72), 0.016)
    block("HoneyWood", (sx, 2.78, 2.81), (0.082, 0.46, 0.62))
    for side_s in (-1, 1):
        block("Brass", (sx + side_s * 0.046, 2.78, 2.81), (0.014, 0.24, 0.32))
        block("CanvasSage", (sx + side_s * 0.056, 2.78, 2.81), (0.010, 0.14, 0.20))

    # Sculpted 3D Brass Mortar-and-Pestle hanging beneath the signboard
    mx, my, mz = sx, 2.26, 2.81
    cord(m, "Iron", [(sx, 2.50, 2.81), (sx, 2.40, 2.81)], r=0.012, n=5)
    m.lathe(
        "Brass",
        [
            (my - 0.14, 0.105),
            (my - 0.10, 0.082),
            (my - 0.04, 0.128),
            (my + 0.08, 0.175),
            (my + 0.14, 0.195),
            (my + 0.16, 0.165),
            (my + 0.06, 0.115),
        ],
        10,
        (mx, mz),
    )
    m.loft(
        "Brass",
        [(mx - 0.01, my + 0.04, mz - 0.02), (mx + 0.02, my + 0.18, mz + 0.07), (mx + 0.04, my + 0.34, mz + 0.16)],
        [0.032, 0.026, 0.044],
        7,
        1,
    )


def planters_and_herb_baskets():
    """Grounded herb-filled planter troughs, woven herb baskets, and terracotta crocks."""

    def herb_cluster(cx, cy, cz, rx=0.22, rz=0.16, count=5, with_lavender=True):
        for i in range(count):
            ang = i * (2.0 * np.pi / count) + 0.3
            px = cx + rx * 0.55 * np.cos(ang)
            pz = cz + rz * 0.55 * np.sin(ang)
            tip_x = px + 0.085 * np.cos(ang)
            tip_z = pz + 0.085 * np.sin(ang)
            m.loft(
                "CanvasSage",
                [(px, cy, pz), (0.5 * (px + tip_x), cy + 0.14, 0.5 * (pz + tip_z)), (tip_x, cy + 0.25, tip_z)],
                [0.044, 0.060, 0.008],
                5,
            )
            if with_lavender and i % 2 == 0:
                m.loft(
                    "Lavender",
                    [(px, cy + 0.10, pz), (tip_x * 0.98 + 0.02 * px, cy + 0.23, tip_z * 0.98 + 0.02 * pz), (tip_x, cy + 0.33, tip_z)],
                    [0.024, 0.036, 0.008],
                    4,
                )

    # 1. Grounded wooden herb planter trough tucked below the bay window (X = -1.78, Z = 2.98)
    m.box("Oak", (-1.78, 0.22, 2.98), (1.76, 0.44, 0.50), 0.018)
    m.box("HoneyWood", (-1.78, 0.44, 2.98), (1.84, 0.075, 0.56), 0.014)
    block("PlinthStone", (-1.78, 0.43, 2.98), (1.66, 0.04, 0.40))
    herb_cluster(-2.24, 0.44, 2.98, 0.24, 0.15, 5, True)
    herb_cluster(-1.78, 0.44, 2.98, 0.26, 0.15, 5, True)
    herb_cluster(-1.32, 0.44, 2.98, 0.24, 0.15, 5, True)

    # 2. Second herb trough along front-right tower base (X = 2.38, Z = 1.56)
    m.box("Oak", (2.38, 0.21, 1.56), (1.02, 0.42, 0.44), 0.018)
    m.box("HoneyWood", (2.38, 0.42, 1.56), (1.10, 0.07, 0.50), 0.014)
    herb_cluster(2.12, 0.43, 1.56, 0.20, 0.14, 4, True)
    herb_cluster(2.64, 0.43, 1.56, 0.20, 0.14, 4, True)

    # 3. Woven wicker herb baskets cleanly separated beside steps & corners (all grounded at Y = 0!)
    baskets = [
        (-3.04, 2.52, 0.29, 0.46),
        (-0.84, 3.22, 0.25, 0.40),
        (1.66, 2.32, 0.28, 0.46),
    ]
    for bx, bz, rad, bh in baskets:
        m.lathe(
            "HoneyWood",
            [(0.0, rad * 0.78), (bh * 0.35, rad * 0.94), (bh * 0.85, rad), (bh, rad * 1.05)],
            10,
            (bx, bz),
            repeat=(3, 1.5),
        )
        m.lathe("Oak", [(bh * 0.46, rad * 0.99), (bh * 0.54, rad * 0.99)], 10, (bx, bz), caps=False)
        m.lathe("Oak", [(bh - 0.03, rad * 1.07), (bh + 0.03, rad * 1.07)], 10, (bx, bz), caps=False)
        herb_cluster(bx, bh - 0.02, bz, rad * 0.72, rad * 0.72, 4, True)

    # 4. Fired terracotta apothecary crock & oak stopper cleanly separated beside right step bollard
    m.lathe(
        "Pottery",
        [(0.0, 0.17), (0.14, 0.26), (0.34, 0.28), (0.48, 0.17), (0.56, 0.20), (0.60, 0.18)],
        10,
        (1.68, 2.94),
    )
    m.lathe("Oak", [(0.60, 0.16), (0.65, 0.18)], 8, (1.68, 2.94))

    # 5. Grounded coopered apothecary barrel at rear-left corner for 360-degree silhouette
    m.lathe(
        "HoneyWood",
        [(0.0, 0.29), (0.18, 0.34), (0.46, 0.37), (0.76, 0.33), (0.88, 0.30)],
        10,
        (-3.46, -1.62),
        repeat=(3, 1),
    )
    for hy, hr in [(0.14, 0.35), (0.46, 0.38), (0.74, 0.34)]:
        m.lathe("Iron", [(hy - 0.028, hr), (hy + 0.028, hr)], 10, (-3.46, -1.62), caps=False)


def facade_windows():
    """Glowing apothecary windows across all 4 facades for balanced architectural rhythm."""
    # Upper front windows: one centered over the bay/awning, one over the arched entrance
    standard_window(-1.75, 4.30, 2.15, w=0.88, h=1.08, shutters=False, flower_box=True)
    standard_window(0.28, 4.30, 2.15, w=0.92, h=1.08, shutters=True, flower_box=True)
    # Rear ground & upper windows
    standard_window(-1.78, 1.94, -2.35, w=1.02, h=1.16, shutters=True, flower_box=False, back=True)
    standard_window(0.25, 1.94, -2.35, w=0.92, h=1.16, shutters=False, flower_box=False, back=True)
    standard_window(-1.78, 4.30, -2.45, w=0.96, h=1.10, shutters=True, flower_box=False, back=True)
    standard_window(0.25, 4.30, -2.45, w=0.90, h=1.10, shutters=False, flower_box=False, back=True)
    # Left (-X) gable ground & upper windows
    standard_window(-3.16, 1.94, -0.15, w=0.94, h=1.16, shutters=True, flower_box=False, side=-1)
    standard_window(-3.28, 4.30, -0.15, w=0.92, h=1.10, shutters=False, flower_box=False, side=-1)


main_hall()
octagonal_tower()
main_roof_and_chimney()
bay_window_and_awning()
entrance_door_and_sign()
facade_windows()
planters_and_herb_baskets()

save_glb(m, SLUG, TITLE, "房子")
