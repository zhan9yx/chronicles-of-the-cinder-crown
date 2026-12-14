"""Silverleaf Ranger Mantle. Layered forest-green and moss-olive hooded mantle with
asymmetric sculpted leather left shoulder pauldron, silver-leaf clasp, and split-tail cloak.
Fits hero_freeport_wayfarer at cape.root with zero bind-pose intersections.
"""

import sys
from studio import human, blend, catenary, cord, stud, np, HERO, SOCKET
from gltf_writer import encode, PUBLIC, register

SLUG = "garment_silverleaf_ranger_mantle"
TITLE = "银叶游侠披肩"

m = human()
# 7 materials, 16 unique PNGs (strictly within 8 materials / 20 unique PNG planning cap)
m.material("Forest", "velvet", "#1a4834", double=True)
m.material("Moss", "cloth", "#47653b", double=True)
m.material("Charcoal", "cloth", "#272a2f", double=True)
m.material("Bark", "leather", "#4a2c20", double=True)
m.material("TanLeather", "leather", "#805236", double=True)
m.material("Silver", "iron", "#cfd8e0")
m.material("SilverVine", "brocade", "#a8bdb0", double=True)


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


def split_cloak():
    """Split-tail wind-draped emerald-bough wool cloak with charcoal lining & silver-vine border."""
    m.bone = "Chest"

    # Two asymmetric wind-swept swallowtail panels joined at upper back down to v=0.35,
    # then parting in a sleek arched riding split with S-curved wind billow.
    nu, nv = 14, 17
    u_lin = np.linspace(0.0, 1.0, nu)  # 0 = center spine / split edge, 1 = outer side edge
    v_lin = np.linspace(0.0, 1.0, nv)  # 0 = upper shoulder anchor, 1 = hem tip

    panels = {}
    for side in (-1, 1):
        u, v = np.meshgrid(u_lin, v_lin)

        # Tailored upper back width flaring naturally into twin leaf-cut tails
        half_w = 0.182 + 0.255 * (v**0.88)
        split_t = np.clip((v - 0.35) / 0.65, 0.0, 1.0)
        gap = 0.132 * (split_t**1.42)

        # Gentle wind sweep toward -X (right) with flowing organic motion
        wind_x = -0.075 * (v**1.9) - 0.018 * np.sin(np.pi * v) * (1.0 + 0.25 * side)
        x = side * (gap + u * (half_w - 0.30 * gap)) + wind_x

        # Tail lengths: left tail sweeps slightly lower, scalloped leaf-pointed silhouette
        tail_len = 1.005 if side > 0 else 0.945
        hem_curve = (
            -0.075 * np.sin(np.pi * np.clip(u, 0, 1)) ** 1.25
            + 0.058 * (u**2.1)
            + 0.048 * ((1 - u) ** 2.3) * split_t
        )
        y = 1.416 - v * tail_len - (v**2.1) * hem_curve + 0.010 * np.sin(2.5 * np.pi * u) * (v**2)

        # Living S-curve drape in side profile: hugs closer behind waist (clearing skirt -0.246),
        # then swells backward gracefully on a breeze toward the split hems.
        arch_wrap = 0.072 * (u**1.75) * (0.45 + 0.55 * v)
        s_billow = -0.155 - 0.195 * v - 0.165 * (v**2.4) + 0.032 * np.sin(np.pi * v)
        ripple = (
            0.019 * (0.20 + 0.80 * v) * np.sin(4.5 * np.pi * u + side * 0.4 + 1.8 * v)
            + 0.010 * (v**1.4) * np.cos(8.0 * np.pi * u - 2.0 * v)
        )
        z = s_billow + arch_wrap + ripple

        # Tucked top anchors cleanly beneath resting hood & shoulder mantle
        tuck = np.clip(1.0 - (v - 0.10) * 6.5, 0.0, 1.0)
        z_top = -0.152 + 0.036 * (u**1.7) + 0.004 * np.sin(6 * np.pi * u)
        z = z * (1.0 - tuck) + z_top * tuck

        g = np.stack((x, y, z), axis=2)
        if side < 0:
            g = g[:, ::-1, :]

        panels[side] = g

        # Outer forest velvet & inner warm charcoal lining (5.5mm depth toward wearer)
        lining_off = np.array([0.0, 0.0, 0.0055])
        m.grid("Forest", g, repeat=(1.4, 2.2), flip=False)
        m.grid("Charcoal", g + lining_off, repeat=(1.4, 2.2), flip=True)

        # Continuous perimeter binding strip (uniform winding around outer -> hem -> split)
        if side < 0:
            perim = np.vstack((g[:, 0], g[-1, 1:], g[-2:5:-1, -1]))
        else:
            perim = np.vstack((g[6:, 0], g[-1, 1:], g[-2::-1, -1]))
        m.grid("SilverVine", [perim, perim + lining_off], repeat=(10, 1))

        # Refined silver-embroidered leaf-vine border bands (crisp ~3.5 cm width)
        hem_inner = 0.48 * g[-2] + 0.52 * g[-1]
        m.grid("SilverVine", [hem_inner - [0, 0, 0.0020], g[-1] - [0, 0, 0.0020]], repeat=(5.0, 1.0), flip=False)
        piping_row = 0.20 * g[-2] + 0.80 * g[-1] - np.array([0.0, 0.0, 0.0032])
        cord(m, "Silver", piping_row[::2], r=0.0022, n=5, steps=1)

        if side < 0:
            edge_a = np.stack((g[:-1, 0], 0.45 * g[:-1, 0] + 0.55 * g[:-1, 1]), axis=1) - [0, 0, 0.0026]
            edge_b = np.stack((0.55 * g[6:-1, -2] + 0.45 * g[6:-1, -1], g[6:-1, -1]), axis=1) - [0, 0, 0.0026]
        else:
            edge_a = np.stack((0.55 * g[:-1, -2] + 0.45 * g[:-1, -1], g[:-1, -1]), axis=1) - [0, 0, 0.0026]
            edge_b = np.stack((g[6:-1, 0], 0.45 * g[6:-1, 0] + 0.55 * g[6:-1, 1]), axis=1) - [0, 0, 0.0026]
        m.grid("SilverVine", edge_a, repeat=(1.0, 6.0), flip=False)
        m.grid("SilverVine", edge_b, repeat=(1.0, 3.5), flip=False)

    # Sculpted Silver-Leaf Sprig emblem embroidered onto the upper back below the resting hood
    def sample_cloak(side, ui, vi):
        g = panels[side]
        col_f = (1.0 - ui) * (nu - 1) if side < 0 else ui * (nu - 1)
        row_f = vi * (nv - 1)
        i0 = min(int(col_f), nu - 2)
        j0 = min(int(row_f), nv - 2)
        a, b = col_f - i0, row_f - j0
        p = (
            (1 - a) * (1 - b) * g[j0, i0]
            + a * (1 - b) * g[j0, i0 + 1]
            + (1 - a) * b * g[j0 + 1, i0]
            + a * b * g[j0 + 1, i0 + 1]
        )
        return p - np.array([0.0, 0.0, 0.0040])

    # Central tapered silverleaf spine + paired broad embroidered leaf blades
    stem = [sample_cloak(1, 0.01, v) for v in np.linspace(0.20, 0.365, 6)]
    m.loft("Silver", stem, [(0.0032, 0.0022), (0.0075, 0.0030), (0.011, 0.0032), (0.0085, 0.0028), (0.0045, 0.0022), (0.0018, 0.0015)], 6, 1)
    for side in (-1, 1):
        for v0, span, w_leaf in [(0.235, 0.28, 0.011), (0.285, 0.34, 0.012), (0.335, 0.24, 0.009)]:
            leaf_pts = [
                sample_cloak(side, 0.015 + span * t, v0 - 0.025 * np.sin(np.pi * t) + 0.022 * t)
                for t in np.linspace(0.0, 1.0, 5)
            ]
            rads = [(max(w_leaf * np.sin(np.pi * (t**0.72)), 0.0014), 0.0024) for t in np.linspace(0.0, 1.0, 5)]
            m.loft("SilverVine", leaf_pts, rads, 6, 1)


def ranger_mantle():
    """Tailored asymmetric emerald & moss-olive shoulder mantle; tucks tightly under left pauldron
    and sweeps gracefully over the right bow shoulder."""
    m.bone = "Chest"

    n_ang = 37
    a = np.linspace(0.46, 2.0 * np.pi - 0.46, n_ang)

    def mantle_ring(y_base, rx_right, rx_left, rz_front, rz_back, asym_drop, pleat_amp, scallop_amp=0.0):
        right_w = np.clip(-np.sin(a), 0.0, 1.0)
        left_w = np.clip(np.sin(a), 0.0, 1.0)
        front_w = np.clip(np.cos(a), 0.0, 1.0)
        back_w = np.clip(-np.cos(a), 0.0, 1.0)

        # Asymmetric tailored radius: wider drape over right shoulder, tucked snugly inside left pauldron
        rx = rx_right * (right_w**0.7 + 0.5 * (1.0 - abs(np.sin(a)))) + rx_left * (
            left_w**0.7 + 0.5 * (1.0 - abs(np.sin(a)))
        )
        # Smooth interpolation between right_w and left_w
        blend_lr = 0.5 * (1.0 + np.sin(a))  # 0 at right (-X), 1 at left (+X)
        rx = rx_right * (1.0 - blend_lr) + rx_left * blend_lr
        rz = rz_back * (1.0 - 0.5 * (1.0 + np.cos(a))) + rz_front * (0.5 * (1.0 + np.cos(a)))

        pleat = 1.0 + pleat_amp * np.cos(10.0 * a + 0.3) * (0.35 + 0.65 * (1.0 - left_w))
        x = rx * np.sin(a) * pleat
        z = rz * np.cos(a) * pleat

        # Natural tapered slope: drops longer over right arm & back V-point, lifts cleanly on left
        y = (
            y_base
            - asym_drop * (0.82 * (right_w**1.1) + 0.95 * (back_w**1.5) - 0.58 * (left_w**1.1))
            - 0.015 * front_w
            + scallop_amp * np.cos(7.0 * a) * (1.0 - 0.7 * left_w)
        )
        return np.stack((x, y, z), axis=1)

    # Lower deeper emerald-bough under-mantle tier + charcoal inner lining
    lower_g = np.array(
        [
            mantle_ring(1.276, 0.376, 0.285, 0.194, 0.205, 0.072, 0.022, 0.012),
            mantle_ring(1.334, 0.352, 0.278, 0.186, 0.192, 0.048, 0.014, 0.006),
            mantle_ring(1.394, 0.306, 0.258, 0.172, 0.174, 0.024, 0.008, 0.0),
            mantle_ring(1.442, 0.228, 0.208, 0.152, 0.152, 0.008, 0.003, 0.0),
            mantle_ring(1.460, 0.138, 0.136, 0.134, 0.134, 0.0, 0.0, 0.0),
        ]
    )
    left_mask = np.clip(np.sin(a), 0.0, 1.0)[None, :]
    lower_g[:, :, 1] += 0.036 * left_mask * np.array([[1.0], [0.75], [0.35], [0.10], [0.0]])
    m.grid("Forest", lower_g, repeat=(3.0, 1.0))
    inner_lower = lower_g.copy()
    inner_lower[:, :, 0] *= 0.985
    inner_lower[:, :, 2] *= 0.985
    inner_lower[:, :, 1] -= 0.003
    m.grid("Charcoal", inner_lower, repeat=(3.0, 1.0), flip=True)
    m.grid(
        "SilverVine",
        [lower_g[0] * [1.007, 1.0, 1.007], (0.76 * lower_g[0] + 0.24 * lower_g[1]) * [1.007, 1.0, 1.007]],
        repeat=(9.0, 1.0),
    )

    # Upper moss-olive layered ranger mantle (shorter tailored overshoulder capelet)
    upper_g = np.array(
        [
            mantle_ring(1.332, 0.368, 0.268, 0.198, 0.208, 0.064, 0.018, 0.010),
            mantle_ring(1.384, 0.334, 0.256, 0.186, 0.192, 0.038, 0.010, 0.005),
            mantle_ring(1.426, 0.272, 0.228, 0.168, 0.170, 0.016, 0.005, 0.0),
            mantle_ring(1.454, 0.194, 0.184, 0.148, 0.148, 0.004, 0.002, 0.0),
            mantle_ring(1.468, 0.134, 0.132, 0.132, 0.132, 0.0, 0.0, 0.0),
        ]
    )
    upper_g[:, :, 1] += 0.032 * left_mask * np.array([[1.0], [0.70], [0.30], [0.08], [0.0]])
    m.grid("Moss", upper_g, repeat=(3.0, 1.0))
    m.grid(
        "SilverVine",
        [upper_g[0] * [1.008, 1.0, 1.008], (0.78 * upper_g[0] + 0.22 * upper_g[1]) * [1.008, 1.0, 1.008]],
        repeat=(9.0, 1.0),
    )
    for col_idx in (0, -1):
        cord(m, "TanLeather", upper_g[:, col_idx] * [1.01, 1.0, 1.01], r=0.0044, n=5, steps=1)
        cord(m, "Silver", lower_g[:, col_idx] * [1.008, 1.0, 1.008], r=0.0030, n=5, steps=1)


def folded_cowl():
    """Folded travel cowl / hood resting snugly behind the neck, clear of ponytail & scarf."""
    m.bone = "Chest"

    n_u = 25
    a = np.linspace(0.62, 2.0 * np.pi - 0.62, n_u)
    back_w = np.clip(-np.cos(a), 0.0, 1.0)

    # 1. Snug rolled travel cowl collar clearing hero scarf (r <= 0.109)
    collar_stations = [
        (1.448, 0.124, 0.124, 0.004, 0.005),
        (1.476, 0.132, 0.132, 0.000, 0.014),
        (1.498, 0.140, 0.142, -0.004, 0.025),
        (1.490, 0.152, 0.155, 0.012, 0.040),
        (1.466, 0.158, 0.164, 0.028, 0.052),
    ]
    collar_grid = []
    for y0, rx, rz, b_drop, b_push in collar_stations:
        ripple = 0.004 * np.cos(8.0 * a) * back_w
        x = (rx + ripple) * np.sin(a)
        z = (rz + ripple) * np.cos(a) - b_push * (back_w**1.3)
        y = y0 - b_drop * back_w - 0.024 * np.clip(np.cos(a), 0.0, 1.0)
        collar_grid.append(np.stack((x, y, z), axis=1))
    collar_grid = np.array(collar_grid)
    m.grid("Moss", collar_grid, repeat=(2.5, 1.0), flip=True)
    collar_in = collar_grid[:3].copy()
    collar_in[:, :, 0] *= 0.955
    collar_in[:, :, 2] += 0.005 * np.where(collar_in[:, :, 2] < 0, 1.0, -1.0)
    m.grid("Charcoal", collar_in, repeat=(2.0, 1.0), flip=False)

    # 2. Folded resting hood with deep soft pleats & drooping pointed ranger tail behind neck
    # Stays safely below hero ponytail (Y >= 1.51) and clear of ponytail tip (Z < -0.28)
    n_hu, n_hv = 17, 10
    u_lin = np.linspace(-1.0, 1.0, n_hu)
    v_lin = np.linspace(0.0, 1.0, n_hv)
    u, v = np.meshgrid(u_lin, v_lin)

    half_width = 0.164 * ((1.0 - v) ** 0.78) + 0.010
    x_h = u * half_width

    # Rich 3-fold collapsed fabric ripples
    fold_wave = 0.014 * np.sin(3.0 * np.pi * v) * (1.0 - 0.30 * u * u)
    y_h = (
        1.484
        - 0.205 * (v**1.05)
        - 0.032 * (u**2) * (1.0 - 0.55 * v)
        + 0.016 * np.sin(np.pi * v) * (1.0 - u * u)
        + 0.55 * fold_wave
    )
    z_h = (
        -0.162
        - 0.095 * np.sin(0.85 * np.pi * v) * (1.0 - 0.25 * u * u)
        - 0.024 * v
        + 0.044 * (u**2) * (1.0 - 0.45 * v)
        - fold_wave
    )

    hood_outer = np.stack((x_h, y_h, z_h), axis=2)
    hood_inner = hood_outer.copy()
    hood_inner[:, :, 1] -= 0.009 * (1.0 - 0.5 * v)
    hood_inner[:, :, 2] += 0.013 * (1.0 - 0.4 * v)

    m.grid("Moss", hood_outer, repeat=(1.6, 1.6), flip=False)
    m.grid("Charcoal", hood_inner, repeat=(1.5, 1.5), flip=True)
    # Fine silver-vine hood rim edge
    rim = [hood_outer[0], 0.65 * hood_outer[0] + 0.35 * hood_outer[1]]
    m.grid("SilverVine", np.array(rim) - np.array([0.0, -0.002, 0.002]), repeat=(3.5, 1.0), flip=False)

    peak = hood_outer[-1, n_hu // 2]
    m.loft(
        "TanLeather",
        [peak, peak + [0.0, -0.020, -0.008], peak + [0.0, -0.044, -0.012]],
        [0.010, 0.007, 0.002],
        6,
        1,
    )
    stud(m, "Silver", peak[0], peak[1] - 0.008, peak[2] - 0.010, 0.0065, 0.006, 6)


def left_pauldron():
    """Prominent asymmetric sculpted layered leather pauldron mounted OVER the LEFT (+X) shoulder
    mantle: 4 overlapping curved cuir-bouilli leather plates, stitched welts, silver ridge & rivets."""
    m.bone = blend("Chest", "Shoulder_L", 0, 0.16, 0.28)

    def leather_plate(
        y_top,
        y_bot,
        x_in,
        x_out,
        z_span,
        arch_y,
        thickness,
        leaf_point=0.0,
        nu=13,
        nv=5,
    ):
        u_lin = np.linspace(-1.0, 1.0, nu)
        v_lin = np.linspace(0.0, 1.0, nv)
        u, v = np.meshgrid(u_lin, v_lin)

        ang = u * 1.28
        point_drop = leaf_point * (np.cos(0.5 * np.pi * u) ** 1.5) * (v**1.35)

        # Bold dome arching cleanly ABOVE & OUTSIDE the moss mantle on +X shoulder
        x_mid = x_in + (x_out - x_in) * (v**0.80)
        bulge = 0.028 * np.sin(np.pi * v) * (np.cos(ang) ** 0.7)
        x = x_mid + bulge - (0.052 + 0.042 * v) * (1.0 - np.cos(ang))
        z = (z_span * (0.84 + 0.24 * v)) * np.sin(ang)
        y = (
            y_top * (1.0 - v)
            + y_bot * v
            + arch_y * np.sin(np.pi * v) * np.cos(ang)
            - 0.028 * (u**2) * (1.0 - 0.35 * v)
            - point_drop
        )

        outer = np.stack((x, y, z), axis=2)
        center = np.array([0.175, 1.325, 0.0])
        inward = center - outer
        inward /= np.maximum(np.linalg.norm(inward, axis=2, keepdims=True), 1e-9)
        inner = outer + inward * thickness

        m.grid("Bark", outer, repeat=(1.4, 1.0), flip=True)
        m.grid("TanLeather", inner, repeat=(1.4, 1.0), flip=False)
        perim_out = np.vstack((outer[:, 0], outer[-1, 1:], outer[-2::-1, -1]))
        perim_in = np.vstack((inner[:, 0], inner[-1, 1:], inner[-2::-1, -1]))
        m.grid("TanLeather", [perim_out, perim_in], repeat=(5, 1), flip=True)

        # Raised stitched TanLeather welt cord along lower lip
        lip = outer[-1] - inward[-1] * 0.003
        cord(m, "TanLeather", lip[::2], r=0.0052, n=5, steps=1)

        return outer, inward

    # Plate 0: Heroic crown shoulder cope rising visibly ABOVE the moss mantle (Y=1.500 -> 1.400)
    p0, in0 = leather_plate(1.500, 1.400, 0.132, 0.314, 0.150, 0.028, 0.0085, 0.022)
    # Plate 1: Upper articulated deltoid lame overlapping cleanly over the moss hem
    p1, in1 = leather_plate(1.418, 1.334, 0.268, 0.348, 0.132, 0.018, 0.0075, 0.024)
    # Plate 2: Mid-arm overlapping lame following the arm angle
    p2, in2 = leather_plate(1.348, 1.274, 0.304, 0.370, 0.114, 0.014, 0.0068, 0.026)
    # Plate 3: Lower leaf-pointed guard lame (stays cleanly clear above/outside hero arm)
    p3, in3 = leather_plate(1.288, 1.224, 0.334, 0.386, 0.096, 0.010, 0.0062, 0.028)

    # Raised sculpted silver leaf-spine ridge cascading down the pauldron center
    mid_col = 6
    ridge_pts = [
        p0[0, mid_col] - in0[0, mid_col] * 0.004,
        p0[2, mid_col] - in0[2, mid_col] * 0.005,
        p0[4, mid_col] - in0[4, mid_col] * 0.005,
        p1[2, mid_col] - in1[2, mid_col] * 0.005,
        p2[2, mid_col] - in2[2, mid_col] * 0.005,
        p3[2, mid_col] - in3[2, mid_col] * 0.005,
        p3[4, mid_col] - in3[4, mid_col] * 0.005,
    ]
    cord(m, "Silver", ridge_pts, r=0.0052, n=6, steps=1)

    # Upper curved silver crest trim along the crown collar edge of Plate 0
    crown_edge = p0[0] - in0[0] * 0.0035
    cord(m, "Silver", crown_edge[::2], r=0.0042, n=5, steps=1)

    # Silver dome rivets across all 4 plates
    for plate, inw in [(p0, in0), (p1, in1), (p2, in2), (p3, in3)]:
        for col in (2, mid_col, 10):
            pt = plate[1, col]
            out_dir = -inw[1, col]
            m.loft(
                "Silver",
                [pt, pt + out_dir * 0.005, pt + out_dir * 0.008],
                [0.0070, 0.0062, 0.0024],
                6,
                1,
            )

    # Twin TanLeather articulation straps linking the layered plates
    for col in (3, 9):
        strap = [
            p0[2, col] - in0[2, col] * 0.004,
            p1[2, col] - in1[2, col] * 0.004,
            p2[2, col] - in2[2, col] * 0.004,
            p3[2, col] - in3[2, col] * 0.004,
        ]
        m.loft("TanLeather", strap, [(0.009, 0.0035)] * len(strap), 6, 1)


def silver_leaf_clasp():
    """Sculpted 3D silver-leaf clasp fastening the leather pauldron & mantle across the chest."""
    m.bone = "Chest"

    # Diagonal leather harness strap anchored visibly onto the front of the left pauldron
    chest_strap = [
        (0.222, 1.434, 0.114),
        (0.178, 1.410, 0.150),
        (0.122, 1.384, 0.172),
        (0.036, 1.370, 0.183),
        (-0.048, 1.372, 0.181),
        (-0.114, 1.384, 0.168),
        (-0.168, 1.406, 0.138),
    ]
    m.loft("Bark", chest_strap, [(0.013, 0.0048)] * len(chest_strap), 8, 2)
    cord(m, "TanLeather", [(x, y + 0.011, z + 0.002) for x, y, z in chest_strap], r=0.0026, n=5, steps=1)
    cord(m, "TanLeather", [(x, y - 0.011, z + 0.002) for x, y, z in chest_strap], r=0.0026, n=5, steps=1)

    def sculpted_leaf(origin, angle_xy, length, width, z_lift=0.013):
        ox, oy, oz = origin
        ca, sa = np.cos(angle_xy), np.sin(angle_xy)
        pts, rads = [], []
        for t in np.linspace(0.0, 1.0, 6):
            lx = t * length
            ly = 0.007 * np.sin(np.pi * t)
            lz = z_lift * np.sin(0.85 * np.pi * t)
            pts.append((ox + lx * ca - ly * sa, oy + lx * sa + ly * ca, oz + lz))
            w_t = width * np.sin(np.pi * (t**0.70))
            rads.append((max(w_t, 0.0014), max(0.0042 * np.sin(np.pi * t), 0.0012)))
        m.loft("Silver", pts, rads, 6, 1, axis=(0, 0, 1))
        vein = [(p[0], p[1], p[2] + 0.0034) for p in pts[:-1]]
        cord(m, "SilverVine", vein, r=0.0017, n=4, steps=1)

    # Primary Heroic Silver-Leaf Clasp at Left Pauldron Front Anchor (+X)
    lx, ly, lz = 0.132, 1.390, 0.174
    stud(m, "Silver", lx, ly, lz - 0.004, 0.030, 0.011, 10)
    stud(m, "Forest", lx, ly, lz + 0.006, 0.017, 0.007, 10)
    stud(m, "Silver", lx, ly, lz + 0.011, 0.0085, 0.005, 6)
    sculpted_leaf((lx - 0.004, ly + 0.004, lz + 0.003), np.radians(150), 0.078, 0.018, 0.009)
    sculpted_leaf((lx + 0.008, ly + 0.008, lz + 0.003), np.radians(48), 0.068, 0.016, 0.008)
    sculpted_leaf((lx + 0.004, ly - 0.006, lz + 0.003), np.radians(-42), 0.060, 0.014, 0.007)

    # Secondary twin silver-leaf fibula on Right Lapel (-X)
    rx, ry, rz = -0.114, 1.384, 0.170
    stud(m, "Silver", rx, ry, rz - 0.004, 0.023, 0.009, 10)
    stud(m, "Forest", rx, ry, rz + 0.004, 0.013, 0.006, 8)
    sculpted_leaf((rx + 0.004, ry + 0.002, rz + 0.002), np.radians(24), 0.060, 0.014, 0.008)
    sculpted_leaf((rx - 0.004, ry - 0.005, rz + 0.002), np.radians(-135), 0.048, 0.012, 0.007)

    # Braided silver chain swags draped between the twin leaf clasps
    for sag, rad in [(0.044, 0.0034), (0.080, 0.0027)]:
        t_vals = np.linspace(0.0, 1.0, 13)
        x_vals = np.linspace(rx, lx, 13)
        swag = [
            (x, 1.384 + catenary(t, sag), 0.184 + 0.012 * np.sin(np.pi * t))
            for t, x in zip(t_vals, x_vals)
        ]
        cord(m, "Silver", swag, r=rad, n=5, steps=1)
        for sx, sy, sz in swag[2:-2:2]:
            stud(m, "Silver", sx, sy, sz - 0.002, 0.0048, 0.006, 5)

    # Central hanging silver-leaf drop pendant
    sculpted_leaf((0.008, 1.304, 0.195), np.radians(-90), 0.048, 0.014, 0.006)


split_cloak()
ranger_mantle()
folded_cowl()
left_pauldron()
silver_leaf_clasp()

save_glb(m, SLUG, TITLE, "服装", pair=HERO, socket=SOCKET)
