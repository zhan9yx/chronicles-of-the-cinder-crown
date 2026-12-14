"""Stormhorn Direwolf / stalking northern apex wolf with swept obsidian-frost antler crests."""

from studio import Model, np, blend, catmull, SIDES
from anatomy import sweep
from gltf_writer import encode, PUBLIC

SLUG = "creature_stormhorn_direwolf"
TITLE = "霜角荒原巨狼"
CATEGORY = "生物"

m = Model()

# Cohesive dark-fantasy northern wolf PBR palette (10 materials, 20 unique PNGs via deduplication).
for mat, kind, col in [
    ("DarkFur", "fur", "#222933"),       # deep charcoal-slate dorsal mantle, mask, ears, hackles
    ("MidFur", "fur", "#3a4756"),        # weathered slate main coat, shoulders, thighs, mid-tail
    ("SilverFur", "fur", "#7b8c9c"),     # frost-silver lower coat, cheeks, lower legs, inner ear
    ("RuffFur", "fur", "#bcc8d2"),       # pale silver-grey chest mane, throat ruff, belly, tail brush
    ("HideDark", "leather", "#1b2028"),  # matte pebble leather nose, paw pads, sockets, mouth, pupils
    ("ClawDark", "keratin", "#444d58"),  # dark charcoal-to-pewter curved claws
    ("Obsidian", "keratin", "#2b3b4c"),  # dark obsidian-slate striated antler-horn beams
    ("FrostIce", "glacier", "#9ee0f5"),  # glossy frost-crystal horn tips & tines
    ("Fang", "keratin", "#d6ceb9"),      # subtle muted ivory-bone canines
]:
    m.material(mat, kind, col)
m.material("EyeGlow", "glass", "#ffc654", emit=[1.0, 0.76, 0.26])

# Declare complete quadruped skeleton before adding geometry.
m.joint("Root", None, (0.0, 0.0, 0.0))
for name, parent, pos in [
    ("Hips", "Root", (0.0, 0.94, -0.46)),
    ("Spine", "Hips", (0.0, 0.98, -0.06)),
    ("Chest", "Spine", (0.0, 0.95, 0.34)),
    ("Neck", "Chest", (0.0, 1.03, 0.64)),
    ("Head", "Neck", (0.0, 1.01, 0.90)),
    ("Jaw", "Head", (0.0, 0.91, 0.98)),
    ("TailBase", "Hips", (0.0, 0.88, -0.60)),
    ("TailMid", "TailBase", (-0.08, 0.56, -0.86)),
    ("TailTip", "TailMid", (-0.17, 0.38, -1.04)),
]:
    m.joint(name, parent, pos)

# Staggered stalking-stride limb anchor coordinates (wide load-bearing stance, crisp diagonal angles):
# Front-Left reaching forward; Front-Right braced under chest;
# Hind-Right coiled forward ready to spring; Hind-Left extended back pushing off.
FORE_LEGS = {
    "L": dict(
        s=1,
        scapula=(0.145, 1.13, 0.24),
        shoulder=(0.210, 0.86, 0.45),
        elbow=(0.205, 0.56, 0.30),
        wrist=(0.180, 0.22, 0.49),
        paw=(0.170, 0.055, 0.60),
    ),
    "R": dict(
        s=-1,
        scapula=(-0.145, 1.11, 0.19),
        shoulder=(-0.210, 0.84, 0.39),
        elbow=(-0.205, 0.55, 0.19),
        wrist=(-0.188, 0.21, 0.27),
        paw=(-0.180, 0.055, 0.37),
    ),
}

HIND_LEGS = {
    "R": dict(
        s=-1,
        hip=(-0.160, 0.93, -0.41),
        knee=(-0.218, 0.63, -0.19),
        hock=(-0.192, 0.33, -0.53),
        paw=(-0.182, 0.055, -0.35),
    ),
    "L": dict(
        s=1,
        hip=(0.160, 0.92, -0.49),
        knee=(0.218, 0.62, -0.30),
        hock=(0.200, 0.32, -0.66),
        paw=(0.190, 0.055, -0.52),
    ),
}

for k in ("R", "L"):
    fl = FORE_LEGS[k]
    m.joint("Shoulder_" + k, "Chest", fl["shoulder"])
    m.joint("Elbow_" + k, "Shoulder_" + k, fl["elbow"])
    m.joint("Wrist_" + k, "Elbow_" + k, fl["wrist"])
    m.joint("FrontPaw_" + k, "Wrist_" + k, fl["paw"])

    hl = HIND_LEGS[k]
    m.joint("Hip_" + k, "Hips", hl["hip"])
    m.joint("Knee_" + k, "Hip_" + k, hl["knee"])
    m.joint("Hock_" + k, "Knee_" + k, hl["hock"])
    m.joint("HindPaw_" + k, "Hock_" + k, hl["paw"])


def wolf_torso_profile(a):
    """Deep keel-shaped canid ribcage: broader upper ribs, tapered brisket keel (+cos), rounded spine (-cos)."""
    sa, ca = np.sin(a), np.cos(a)
    x = sa * (1.0 - 0.18 * np.maximum(0.0, ca) - 0.08 * np.maximum(0.0, -ca))
    z = ca * (1.0 + 0.07 * np.maximum(0.0, ca))
    return x, z


def wolf_skull_profile(a):
    """Sculpted flat-bridged lupine skull/muzzle cross-section."""
    sa, ca = np.sin(a), np.cos(a)
    x = sa * (1.0 - 0.16 * np.maximum(0.0, -ca) + 0.04 * np.maximum(0.0, ca))
    z = ca * (1.0 - 0.09 * np.maximum(0.0, -ca) ** 2)
    return x, z


def ear_cup_profile(a):
    """Cupped triangular wolf auricle cross-section with hollow front face."""
    sa, ca = np.sin(a), np.cos(a)
    cup = np.where(ca > 0.0, 0.16 * ca, ca * 1.18)
    return sa, cup


def hex_crystal_profile(a):
    """Crisp faceted ice-blade cross-section for glossy frost-crystal horn tips."""
    sa, ca = np.sin(a), np.cos(a)
    return sa * 0.88, ca * 1.14


def spine_blend(p):
    z = p[2]
    if z <= -0.06:
        t = np.clip((z - (-0.46)) / 0.40, 0.0, 1.0)
        return {"Hips": 1.0 - t, "Spine": t}
    if z <= 0.34:
        t = np.clip((z - (-0.06)) / 0.40, 0.0, 1.0)
        return {"Spine": 1.0 - t, "Chest": t}
    t = np.clip((z - 0.34) / 0.30, 0.0, 1.0)
    return {"Chest": 1.0 - t, "Neck": t}


def limb_chain_blend(names, ys):
    """Smooth piecewise vertical weight blending along a continuous limb loft."""
    def weights(p):
        y = p[1]
        for i in range(len(ys) - 1):
            if y >= ys[i + 1]:
                t = np.clip((ys[i] - y) / max(ys[i] - ys[i + 1], 1e-4), 0.0, 1.0)
                return {names[i]: 1.0 - t, names[i + 1]: t}
        return {names[-1]: 1.0}
    return weights


def build_torso_and_neck():
    # Core athletic wolf trunk (deep chest, tucked waist, sloped croup).
    m.bone = spine_blend
    m.loft(
        "MidFur",
        [
            (0.0, 0.85, -0.66),
            (0.0, 0.94, -0.47),
            (0.0, 0.95, -0.22),
            (0.0, 0.92, 0.06),
            (0.0, 0.93, 0.33),
            (0.0, 0.95, 0.55),
        ],
        [
            (0.115, 0.105),
            (0.192, 0.165),
            (0.150, 0.132),  # lean tucked wolf flank
            (0.200, 0.226),  # athletic arched ribcage
            (0.238, 0.270),  # deep broad barrel chest
            (0.202, 0.222),
        ],
        n=24,
        steps=4,
        profile=wolf_torso_profile,
        repeat=(1.6, 1.8),
    )

    # Cohesive deep charcoal-slate dorsal saddle & shoulder cape (unbroken flow from skull to tail).
    m.loft(
        "DarkFur",
        [
            (0.0, 0.92, -0.64),
            (0.0, 1.04, -0.44),
            (0.0, 1.05, -0.18),
            (0.0, 1.09, 0.08),
            (0.0, 1.17, 0.36),  # elevated muscular withers cape
            (0.0, 1.16, 0.58),
            (0.0, 1.12, 0.78),
        ],
        [
            (0.108, 0.062),
            (0.172, 0.090),
            (0.146, 0.078),
            (0.190, 0.108),
            (0.230, 0.142),
            (0.202, 0.128),
            (0.148, 0.090),
        ],
        n=18,
        steps=4,
        repeat=(1.4, 2.0),
    )

    # Pale silver-grey underbelly hugging the chest keel & tucked abdomen.
    m.loft(
        "SilverFur",
        [
            (0.0, 0.835, -0.48),
            (0.0, 0.840, -0.22),
            (0.0, 0.722, 0.06),
            (0.0, 0.672, 0.32),
            (0.0, 0.735, 0.54),
        ],
        [
            (0.095, 0.036),
            (0.105, 0.042),
            (0.138, 0.062),
            (0.160, 0.074),
            (0.148, 0.068),
        ],
        n=14,
        steps=3,
        repeat=(1.2, 1.5),
    )

    # Thick muscular stalking neck (buried deep into chest, thrusting head forward and low).
    m.bone = blend("Chest", "Neck", 2, 0.34, 0.68)
    m.loft(
        "MidFur",
        [
            (0.0, 0.94, 0.34),
            (0.0, 1.00, 0.52),
            (0.0, 1.03, 0.69),
            (0.0, 1.02, 0.84),
            (0.0, 1.00, 0.94),
        ],
        [
            (0.220, 0.240),
            (0.198, 0.214),
            (0.168, 0.178),
            (0.146, 0.152),
            (0.125, 0.125),
        ],
        n=20,
        steps=4,
        repeat=(1.5, 1.4),
    )

    # Flowing, sleek dorsal mane & withers hackles (massive over neck/withers ~1.34m, sleek over loin/croup!).
    hackles = [
        # (z_root, y_root, length, rise, width, thick, bone)
        (0.84, 1.15, 0.24, 0.044, 0.094, 0.046, "Neck"),
        (0.68, 1.21, 0.30, 0.080, 0.114, 0.056, "Neck"),
        (0.50, 1.25, 0.36, 0.092, 0.124, 0.060, "Chest"),  # peaks ~1.34m at withers
        (0.32, 1.23, 0.34, 0.068, 0.112, 0.052, "Chest"),
        (0.12, 1.16, 0.28, 0.032, 0.092, 0.042, "Spine"),
        (-0.10, 1.11, 0.23, 0.018, 0.078, 0.035, "Spine"),
        (-0.32, 1.09, 0.19, 0.012, 0.068, 0.030, "Hips"),
    ]
    for z, y, length, rise, w, th, bone in hackles:
        m.bone = bone
        m.loft(
            "DarkFur",
            [
                (0.0, y - 0.052, z + 0.085),
                (0.0, y + rise * 0.68, z - length * 0.24),
                (0.0, y + rise * 0.85, z - length * 0.68),
                (0.0, y + rise * 0.15, z - length),
            ],
            [(w, th), (w * 0.78, th * 0.80), (w * 0.42, th * 0.44), (0.003, 0.002)],
            n=10,
            steps=2,
            crease=58,
        )

    # Lush pale silver-grey chest brisket & throat winter ruff (smooth cascading V-plumes, zero shelf creases!).
    chest_locks = [
        # (z_root, y_root, drop, back, w, mat, bone)
        (0.84, 0.89, 0.11, 0.16, 0.088, "RuffFur", "Neck"),
        (0.75, 0.86, 0.15, 0.19, 0.110, "RuffFur", "Neck"),
        (0.65, 0.81, 0.19, 0.22, 0.128, "RuffFur", "Chest"),
        (0.55, 0.75, 0.19, 0.23, 0.132, "RuffFur", "Chest"),
        (0.44, 0.69, 0.15, 0.22, 0.124, "SilverFur", "Chest"),
    ]
    for z, y, drop, back, w, mat, bone in chest_locks:
        m.bone = bone
        m.loft(
            mat,
            [
                (0.0, y + 0.055, z + 0.055),
                (0.0, y - drop * 0.28, z - back * 0.18),
                (0.0, y - drop * 0.75, z - back * 0.62),
                (0.0, y - drop, z - back),
            ],
            [(w * 0.84, 0.048), (w * 0.92, 0.054), (w * 0.48, 0.030), (0.002, 0.002)],
            n=12,
            steps=2,
            crease=58,
        )
    # Flanking twin chest-brisket plumes creating a rich tapered V-mane silhouette from front & 3/4!
    for s, _ in SIDES:
        side = sweep(m, s)
        m.bone = "Chest"
        for i in range(2):
            side(
                "RuffFur",
                [
                    (0.068 + 0.025 * i, 0.84 - 0.05 * i, 0.70 - 0.08 * i),
                    (0.092 + 0.022 * i, 0.74 - 0.05 * i, 0.60 - 0.08 * i),
                    (0.072 + 0.015 * i, 0.64 - 0.04 * i, 0.48 - 0.08 * i),
                    (0.032 + 0.010 * i, 0.58 - 0.03 * i, 0.38 - 0.08 * i),
                ],
                [(0.045, 0.052), (0.056, 0.064), (0.036, 0.042), (0.002, 0.002)],
                n=9,
                steps=2,
                crease=56,
            )

    # Cohesive lateral neck mane & shoulder ruff (tight overlapping winter wolf coat).
    for s, _ in SIDES:
        side = sweep(m, s)
        # Upper charcoal-to-slate mane shoulder locks hugging the neck & upper shoulder smoothly.
        for i in range(5):
            m.bone = "Neck" if i < 2 else "Chest"
            t = i / 4.0
            x = 0.118 + 0.086 * t
            y = 1.145 - 0.068 * t + 0.032 * np.sin(np.pi * t)
            z = 0.80 - 0.115 * i
            mat = "DarkFur" if i < 3 else "MidFur"
            side(
                mat,
                [
                    (x - 0.045, y - 0.015, z + 0.075),
                    (x + 0.020, y + 0.022, z - 0.045),
                    (x + 0.044, y + 0.010, z - 0.175),
                    (x + 0.026, y - 0.028, z - 0.295),
                ],
                [(0.044, 0.064), (0.055, 0.082), (0.035, 0.052), (0.002, 0.002)],
                n=9,
                steps=2,
                crease=54,
            )

        # Lower pale silver-grey ruff tucked cleanly into the front chest/neck (never poking behind shoulder!).
        for i in range(3):
            m.bone = "Neck" if i < 2 else "Chest"
            t = i / 2.0
            x = 0.122 + 0.052 * t
            y = 0.945 - 0.088 * t
            z = 0.78 - 0.085 * i
            side(
                "RuffFur",
                [
                    (x - 0.042, y + 0.032, z + 0.055),
                    (x + 0.022, y - 0.015, z - 0.032),
                    (x + 0.026, y - 0.062, z - 0.128),
                    (x - 0.012, y - 0.095, z - 0.205),
                ],
                [(0.040, 0.054), (0.050, 0.068), (0.030, 0.042), (0.002, 0.002)],
                n=9,
                steps=2,
                crease=54,
            )


def build_lupine_skull():
    """Fierce, sleek northern direwolf skull: tapered muzzle, glowing pale-amber eyes
    beneath sharp scowling brows, alert cupped ears, subtle canines, and swept obsidian-frost antlers."""
    origin = (0.0, 1.01, 0.90)
    mid = sweep(m, 1, origin, 1.0)
    m.bone = "Head"

    # Primary cranium -> distinct wolf stop -> sleek narrow tapered muzzle.
    mid(
        "MidFur",
        [
            (0.0, 0.028, -0.14),   # occiput anchored deeply in neck
            (0.0, 0.068, -0.02),   # broad muscular cranial dome
            (0.0, 0.060, 0.072),   # frontal brow plane
            (0.0, 0.008, 0.155),   # crisp wolf stop drop
            (0.0, -0.024, 0.245),  # lean upper muzzle
            (0.0, -0.050, 0.335),  # tapered whisker plane
            (0.0, -0.062, 0.388),  # narrow nose end
        ],
        [
            (0.132, 0.126),
            (0.148, 0.132),
            (0.114, 0.102),
            (0.085, 0.070),
            (0.064, 0.051),
            (0.049, 0.040),
            (0.031, 0.025),
        ],
        n=22,
        steps=3,
        profile=wolf_skull_profile,
        repeat=(1.4, 1.3),
    )

    # Dark charcoal-slate dorsal facial mask running from crown down the nasal bridge.
    mid(
        "DarkFur",
        [
            (0.0, 0.122, -0.12),
            (0.0, 0.152, -0.01),
            (0.0, 0.124, 0.082),
            (0.0, 0.056, 0.168),
            (0.0, 0.012, 0.258),
            (0.0, -0.020, 0.354),
            (0.0, -0.044, 0.390),
        ],
        [
            (0.095, 0.040),
            (0.112, 0.044),
            (0.076, 0.034),
            (0.052, 0.026),
            (0.041, 0.022),
            (0.032, 0.018),
            (0.021, 0.011),
        ],
        n=14,
        steps=3,
        crease=54,
    )

    # Pale frost-silver muzzle cheeks & lower orbital highlights (classic wolf facial contrast).
    for s in (-1, 1):
        side = sweep(m, s, origin, 1.0)
        side(
            "SilverFur",
            [
                (0.104, -0.012, 0.02),
                (0.086, -0.028, 0.125),
                (0.060, -0.047, 0.235),
                (0.042, -0.064, 0.338),
                (0.026, -0.072, 0.382),
            ],
            [(0.046, 0.036), (0.043, 0.033), (0.034, 0.026), (0.026, 0.021), (0.012, 0.012)],
            n=10,
            steps=2,
        )

    # Sculpted matte dark leather wolf nose (rhinarium).
    mid(
        "HideDark",
        [
            (0.0, -0.046, 0.362),
            (0.0, -0.054, 0.392),
            (0.0, -0.064, 0.412),
            (0.0, -0.074, 0.404),
        ],
        [(0.026, 0.019), (0.033, 0.023), (0.027, 0.018), (0.012, 0.008)],
        n=14,
        steps=2,
        crease=48,
    )

    # Subtle dark mouth cavity / upper palate shadow break.
    mid(
        "HideDark",
        [
            (0.0, -0.044, 0.05),
            (0.0, -0.068, 0.165),
            (0.0, -0.084, 0.275),
            (0.0, -0.089, 0.368),
        ],
        [(0.094, 0.030), (0.074, 0.024), (0.052, 0.018), (0.030, 0.011)],
        n=12,
        steps=2,
    )

    # Lean, powerful lower mandible (Jaw bone) with pale silver chin.
    m.bone = "Jaw"
    mid(
        "SilverFur",
        [
            (0.0, -0.064, -0.03),
            (0.0, -0.094, 0.095),
            (0.0, -0.110, 0.215),
            (0.0, -0.112, 0.320),
            (0.0, -0.104, 0.376),
        ],
        [(0.096, 0.048), (0.084, 0.042), (0.062, 0.032), (0.044, 0.023), (0.024, 0.012)],
        n=14,
        steps=3,
    )
    mid(
        "RuffFur",
        [
            (0.0, -0.098, -0.06),
            (0.0, -0.126, 0.055),
            (0.0, -0.130, 0.175),
            (0.0, -0.118, 0.295),
        ],
        [(0.080, 0.040), (0.068, 0.030), (0.050, 0.021), (0.026, 0.010)],
        n=10,
        steps=2,
    )

    # Paired head landmarks: fiery glowing amber eyes, fierce brow, canines, ears, obsidian-frost antlers.
    m.bone = "Head"
    for s in (-1, 1):
        side = sweep(m, s, origin, 1.0)

        # Crisp dark upper lip line (sleek canine flews).
        side(
            "HideDark",
            [
                (0.094, -0.048, 0.078),
                (0.078, -0.064, 0.178),
                (0.055, -0.074, 0.288),
                (0.034, -0.080, 0.376),
            ],
            [0.011, 0.011, 0.009, 0.006],
            n=8,
            steps=2,
        )

        # Subtle nested upper canine fang + tiny secondary fang peek (NO picket-fence teeth!).
        side(
            "Fang",
            [
                (0.043, -0.076, 0.332),
                (0.044, -0.095, 0.330),
                (0.038, -0.116, 0.319),
            ],
            [0.010, 0.0072, 0.0016],
            n=8,
            steps=2,
        )
        side(
            "Fang",
            [
                (0.057, -0.070, 0.262),
                (0.057, -0.081, 0.260),
                (0.053, -0.092, 0.254),
            ],
            [0.0068, 0.0046, 0.0016],
            n=7,
            steps=2,
        )

        # Recessed dark orbital rim/eyelids framing the eye from behind/around.
        # Carefully layered outward along the ~40-deg front-angled orbital normal:
        #   1) Dark socket rim sits slightly recessed (center x=0.088, z=0.130)
        #   2) Glowing amber almond lens sits +0.014m PROUD in front of socket (clearly visible from 0/25/90 deg!)
        #   3) Crisp dark vertical slit pupil sits +0.012m in front of lens center!
        side(
            "HideDark",
            [
                (0.052, 0.010, 0.172),
                (0.088, 0.032, 0.130),
                (0.118, 0.052, 0.074),
            ],
            [(0.009, 0.009), (0.019, 0.028), (0.009, 0.009)],
            n=10,
            steps=3,
        )

        # Luminous pale-amber wolf almond eye lens (protrudes cleanly out of the dark eyeliner socket!).
        side(
            "EyeGlow",
            [
                (0.064, 0.017, 0.176),
                (0.099, 0.033, 0.143),
                (0.122, 0.048, 0.096),
            ],
            [(0.004, 0.004), (0.014, 0.016), (0.004, 0.004)],
            n=10,
            steps=3,
        )

        # Razor-sharp vertical dark slit pupil centered on the outer amber surface.
        side(
            "HideDark",
            [
                (0.106, 0.020, 0.153),
                (0.111, 0.033, 0.152),
                (0.106, 0.045, 0.147),
            ],
            [0.0018, 0.0042, 0.0018],
            n=7,
            steps=2,
        )

        # Fierce overhanging brow shelf casting a sharp scowl ABOVE the glowing eye!
        side(
            "DarkFur",
            [
                (0.038, 0.048, 0.190),
                (0.084, 0.070, 0.144),
                (0.126, 0.092, 0.068),
                (0.140, 0.104, -0.022),
            ],
            [(0.012, 0.011), (0.024, 0.018), (0.028, 0.020), (0.014, 0.012)],
            n=10,
            steps=3,
            crease=46,
        )
        side(
            "SilverFur",
            [
                (0.052, 0.062, 0.172),
                (0.095, 0.084, 0.118),
                (0.128, 0.098, 0.042),
            ],
            [0.006, 0.011, 0.005],
            n=8,
            steps=2,
        )

        # Tight layered wolf cheek ruffs sweeping back smoothly into the winter collar.
        for i in range(3):
            mat = "MidFur" if i == 0 else ("SilverFur" if i == 1 else "RuffFur")
            side(
                mat,
                [
                    (0.100 - 0.008 * i, -0.004 - 0.032 * i, 0.072 - 0.016 * i),
                    (0.146 - 0.006 * i, 0.002 - 0.038 * i, -0.025 - 0.012 * i),
                    (0.180 - 0.010 * i, 0.006 - 0.044 * i, -0.130 - 0.010 * i),
                    (0.202 - 0.014 * i, 0.004 - 0.052 * i, -0.225 + 0.015 * i),
                ],
                [(0.018, 0.026), (0.034, 0.046), (0.024, 0.034), (0.002, 0.002)],
                n=9,
                steps=2,
                crease=50,
            )

        # Alert, slightly swept-back triangular wolf ears standing PROUD above the skull silhouette!
        side(
            "DarkFur",
            [
                (0.084, 0.102, -0.020),
                (0.118, 0.168, -0.045),
                (0.146, 0.232, -0.078),
                (0.164, 0.285, -0.110),
            ],
            [(0.048, 0.042), (0.046, 0.032), (0.028, 0.018), (0.003, 0.002)],
            n=12,
            steps=3,
            profile=ear_cup_profile,
            crease=44,
        )
        # Recessed dark inner ear cavity + subtle frosted-silver inner fuzz (NO bright white dots!).
        side(
            "HideDark",
            [
                (0.092, 0.114, -0.006),
                (0.124, 0.176, -0.032),
                (0.148, 0.232, -0.064),
            ],
            [(0.026, 0.012), (0.022, 0.009), (0.004, 0.003)],
            n=8,
            steps=2,
        )
        side(
            "SilverFur",
            [
                (0.088, 0.110, 0.000),
                (0.112, 0.152, -0.024),
                (0.130, 0.188, -0.048),
            ],
            [(0.018, 0.010), (0.014, 0.008), (0.002, 0.002)],
            n=8,
            steps=2,
        )

        # Swept obsidian-frost antler/horn crests emerging naturally from supraorbital brow ridges,
        # sweeping majestically UP, BACK, and OUTWARD behind/between the ears (ZERO metal rings!).
        side(
            "Obsidian",
            [
                (0.052, 0.086, 0.064),    # fused smoothly down into supraorbital brow ridge
                (0.070, 0.166, -0.026),   # arches over cranium medial to ear
                (0.112, 0.242, -0.160),   # sleek swept obsidian main shaft
                (0.162, 0.304, -0.312),   # sweeps along dorsal mane rhythm
                (0.204, 0.348, -0.435),
            ],
            [(0.036, 0.040), (0.029, 0.032), (0.023, 0.025), (0.017, 0.018), (0.009, 0.009)],
            n=12,
            steps=4,
            crease=36,
        )
        # Sleek faceted glossy frost-crystal main tip wrapping seamlessly over upper obsidian shaft.
        side(
            "FrostIce",
            [
                (0.144, 0.282, -0.258),
                (0.194, 0.338, -0.402),
                (0.238, 0.382, -0.520),
                (0.264, 0.412, -0.598),
            ],
            [(0.015, 0.017), (0.019, 0.022), (0.012, 0.014), (0.002, 0.002)],
            n=8,
            steps=3,
            profile=hex_crystal_profile,
            crease=28,
        )
        # Swept dorsal secondary antler tine (obsidian fork -> slender frost-crystal spear).
        side(
            "Obsidian",
            [
                (0.095, 0.214, -0.105),
                (0.118, 0.282, -0.188),
                (0.140, 0.336, -0.265),
            ],
            [(0.019, 0.021), (0.015, 0.016), (0.008, 0.008)],
            n=9,
            steps=3,
            crease=36,
        )
        side(
            "FrostIce",
            [
                (0.120, 0.286, -0.195),
                (0.148, 0.350, -0.282),
                (0.168, 0.402, -0.358),
            ],
            [(0.011, 0.013), (0.012, 0.014), (0.002, 0.002)],
            n=7,
            steps=3,
            profile=hex_crystal_profile,
            crease=28,
        )
        # Subtle sleek lateral crown tine off the mid-obsidian shaft.
        side(
            "Obsidian",
            [
                (0.142, 0.274, -0.242),
                (0.188, 0.296, -0.318),
                (0.222, 0.314, -0.378),
            ],
            [(0.015, 0.016), (0.011, 0.012), (0.006, 0.006)],
            n=8,
            steps=2,
            crease=36,
        )
        side(
            "FrostIce",
            [
                (0.190, 0.298, -0.322),
                (0.230, 0.318, -0.392),
                (0.260, 0.334, -0.448),
            ],
            [(0.009, 0.010), (0.009, 0.011), (0.002, 0.002)],
            n=7,
            steps=2,
            profile=hex_crystal_profile,
            crease=28,
        )


def wolf_paw(s, paw_center, bone_name, is_front=True):
    """Sculpted 4-toed snow-wolf paw grounded cleanly at y = 0 with matte pads & curved dark claws."""
    cx, _, cz = paw_center
    m.bone = bone_name
    scale = 1.0 if is_front else 0.92

    # Grounded metacarpal/heel pad (matte leather, exact y = 0.000 ground contact!).
    m.lathe(
        "HideDark",
        [
            (0.000, 0.036 * scale, 0.042 * scale),
            (0.012, 0.056 * scale, 0.064 * scale),
            (0.030, 0.062 * scale, 0.070 * scale),
            (0.046, 0.048 * scale, 0.052 * scale),
        ],
        n=14,
        center=(cx, cz - 0.015 * scale),
    )

    # Furred upper paw arch covering the knuckles smoothly.
    m.lathe(
        "SilverFur",
        [
            (0.022, 0.052 * scale, 0.058 * scale),
            (0.042, 0.068 * scale, 0.078 * scale),
            (0.066, 0.062 * scale, 0.068 * scale),
            (0.090, 0.044 * scale, 0.046 * scale),
        ],
        n=14,
        center=(cx, cz - 0.008 * scale),
    )

    # 4 distinct arched canine toes: outer pair shorter & splayed, middle pair longer.
    toes = [
        (-1.45, 0.072, -0.020, 0.88),
        (-0.48, 0.096, 0.006, 1.00),
        (0.48, 0.096, 0.006, 1.00),
        (1.45, 0.072, -0.020, 0.88),
    ]
    for lat, reach, z_off, tscale in toes:
        tx0 = cx + lat * 0.024 * scale
        tx1 = cx + lat * 0.034 * scale
        tx2 = cx + lat * 0.040 * scale
        tz0 = cz + (-0.005 + z_off) * scale
        tz1 = cz + (reach * 0.56 + z_off) * scale
        tz2 = cz + (reach + z_off) * scale
        r0 = 0.023 * scale * tscale
        r1 = 0.020 * scale * tscale
        r2 = 0.015 * scale * tscale

        m.loft(
            "SilverFur",
            [
                (tx0, 0.048 * scale, tz0),
                (tx1, 0.040 * scale, tz1),
                (tx2, 0.025 * scale, tz2),
            ],
            [(r0, r0 * 0.88), (r1, r1 * 0.90), (r2, r2 * 0.85)],
            n=9,
            steps=2,
        )
        m.lathe(
            "HideDark",
            [
                (0.000, r2 * 0.72, r2 * 0.95),
                (0.009, r2 * 0.95, r2 * 1.15),
                (0.020, r2 * 0.75, r2 * 0.90),
            ],
            n=8,
            center=(tx2 - (tx2 - tx1) * 0.25, tz2 - 0.012 * scale),
        )
        dx = (tx2 - tx1) * 0.35
        m.loft(
            "ClawDark",
            [
                (tx2 - dx * 0.3, 0.027 * scale, tz2 - 0.010 * scale),
                (tx2 + dx * 0.4, 0.028 * scale, tz2 + 0.012 * scale),
                (tx2 + dx * 0.9, 0.017 * scale, tz2 + 0.034 * scale),
                (tx2 + dx * 1.1, 0.003, tz2 + 0.048 * scale),
            ],
            [0.010 * scale, 0.0095 * scale, 0.0055 * scale, 0.0016],
            n=8,
            steps=2,
        )

    # Subtle inner dewclaw on front pastern.
    if is_front:
        dx_in = -s * 0.034
        m.loft(
            "ClawDark",
            [
                (cx + dx_in * 0.6, 0.115, cz - 0.052),
                (cx + dx_in * 1.1, 0.108, cz - 0.065),
                (cx + dx_in * 1.35, 0.090, cz - 0.060),
            ],
            [0.008, 0.0058, 0.0016],
            n=7,
            steps=2,
        )


def build_foreleg(k):
    """Single continuous anatomical foreleg loft (ZERO flat cap seams at shoulder, elbow, or wrist!)."""
    fl = FORE_LEGS[k]
    s = fl["s"]
    sc = np.array(fl["scapula"])
    sh = np.array(fl["shoulder"])
    el = np.array(fl["elbow"])
    wr = np.array(fl["wrist"])
    pw = np.array(fl["paw"])

    # Continuous multi-station loft from scapula -> shoulder -> elbow -> forearm -> wrist -> pastern!
    m.bone = limb_chain_blend(
        ["Shoulder_" + k, "Elbow_" + k, "Wrist_" + k, "FrontPaw_" + k],
        [sh[1], el[1], wr[1], pw[1]],
    )
    m.loft(
        "MidFur",
        [
            sc,
            0.38 * sc + 0.62 * sh + np.array([s * 0.018, 0.0, 0.016]),
            sh + np.array([s * 0.010, -0.01, 0.014]),
            0.48 * sh + 0.52 * el + np.array([s * 0.008, -0.01, -0.006]),
            el + np.array([0.0, 0.006, -0.008]),
            0.66 * el + 0.34 * wr + np.array([s * 0.005, 0.0, 0.008]),
            0.30 * el + 0.70 * wr + np.array([0.0, 0.0, 0.004]),
            wr + np.array([0.0, 0.004, -0.004]),
            0.48 * wr + 0.52 * pw + np.array([0.0, 0.004, -0.004]),
            pw + np.array([0.0, 0.008, -0.006]),
        ],
        [
            (0.082, 0.106),
            (0.112, 0.132),
            (0.106, 0.120),
            (0.088, 0.098),
            (0.072, 0.078),
            (0.065, 0.070),
            (0.049, 0.053),
            (0.038, 0.040),
            (0.034, 0.036),
            (0.040, 0.042),
        ],
        n=16,
        steps=3,
        repeat=(1.2, 2.4),
    )

    # Organic frost-silver lower leg fur cleanly sheathing wrist & pastern (zero poke-through!).
    m.bone = limb_chain_blend(["Elbow_" + k, "Wrist_" + k, "FrontPaw_" + k], [el[1], wr[1], pw[1]])
    m.loft(
        "SilverFur",
        [
            0.34 * el + 0.66 * wr + np.array([0.0, 0.010, 0.004]),
            0.12 * el + 0.88 * wr + np.array([0.0, 0.006, 0.002]),
            wr + np.array([0.0, 0.004, -0.004]),
            0.48 * wr + 0.52 * pw + np.array([0.0, 0.004, -0.004]),
            pw + np.array([0.0, 0.008, -0.006]),
        ],
        [
            (0.035, 0.037),  # embedded softly inside MidFur forearm
            (0.047, 0.050),
            (0.046, 0.048),
            (0.042, 0.044),
            (0.049, 0.051),
        ],
        n=14,
        steps=3,
        repeat=(1.1, 1.4),
    )

    # Sleek continuous posterior elbow-to-forearm fur feathering (clean MidFur, zero floating specks!).
    m.bone = "Elbow_" + k
    m.loft(
        "MidFur",
        [
            0.35 * sh + 0.65 * el + np.array([0.0, 0.02, -0.02]),
            el + np.array([s * 0.005, -0.015, -0.046]),
            0.55 * el + 0.45 * wr + np.array([s * 0.006, -0.015, -0.038]),
            0.22 * el + 0.78 * wr + np.array([0.0, -0.01, -0.012]),
        ],
        [(0.024, 0.036), (0.032, 0.050), (0.022, 0.032), (0.003, 0.003)],
        n=9,
        steps=2,
        crease=52,
    )

    # Grounded 4-toed wolf paw.
    wolf_paw(s, pw, "FrontPaw_" + k, is_front=True)


def build_hindleg(k):
    """Single continuous anatomical hindleg loft (ZERO flat cap seams at knee or hock!)."""
    hl = HIND_LEGS[k]
    s = hl["s"]
    hp = np.array(hl["hip"])
    kn = np.array(hl["knee"])
    hk = np.array(hl["hock"])
    pw = np.array(hl["paw"])

    # Continuous multi-station loft: hip -> haunch -> stifle/knee -> crus -> hock -> metatarsus!
    m.bone = limb_chain_blend(
        ["Hip_" + k, "Knee_" + k, "Hock_" + k, "HindPaw_" + k],
        [hp[1], kn[1], hk[1], pw[1]],
    )
    m.loft(
        "MidFur",
        [
            hp + np.array([-s * 0.035, 0.045, -0.03]),
            hp + np.array([s * 0.015, 0.00, 0.01]),
            0.48 * hp + 0.52 * kn + np.array([s * 0.020, 0.01, 0.022]),
            kn + np.array([s * 0.006, 0.005, 0.010]),
            0.62 * kn + 0.38 * hk + np.array([s * 0.008, 0.010, -0.008]),
            0.28 * kn + 0.72 * hk + np.array([0.0, 0.005, -0.014]),
            hk + np.array([0.0, 0.004, -0.012]),
            0.48 * hk + 0.52 * pw + np.array([0.0, 0.004, -0.006]),
            pw + np.array([0.0, 0.008, -0.006]),
        ],
        [
            (0.115, 0.132),
            (0.136, 0.162),
            (0.120, 0.142),
            (0.088, 0.098),
            (0.075, 0.086),
            (0.054, 0.062),
            (0.039, 0.046),
            (0.033, 0.037),
            (0.038, 0.041),
        ],
        n=16,
        steps=3,
        repeat=(1.2, 2.5),
    )

    # Organic frost-silver lower hind fur sleeve cleanly sheathing hock & metatarsus (zero poke-through!).
    m.bone = limb_chain_blend(["Knee_" + k, "Hock_" + k, "HindPaw_" + k], [kn[1], hk[1], pw[1]])
    m.loft(
        "SilverFur",
        [
            0.32 * kn + 0.68 * hk + np.array([0.0, 0.008, -0.008]),
            0.12 * kn + 0.88 * hk + np.array([0.0, 0.005, -0.011]),
            hk + np.array([0.0, 0.004, -0.012]),
            0.48 * hk + 0.52 * pw + np.array([0.0, 0.004, -0.006]),
            pw + np.array([0.0, 0.008, -0.006]),
        ],
        [
            (0.038, 0.042),  # embedded softly inside MidFur shin
            (0.050, 0.058),
            (0.049, 0.058),
            (0.042, 0.046),
            (0.048, 0.050),
        ],
        n=14,
        steps=3,
        repeat=(1.1, 1.4),
    )

    # Tight muscular haunch fur contour hugging the actual thigh-to-crus outer curve (ZERO dangling air spike!).
    m.bone = "Hip_" + k
    m.loft(
        "MidFur",
        [
            hp + np.array([s * 0.025, 0.02, -0.03]),
            0.55 * hp + 0.45 * kn + np.array([s * 0.040, 0.01, -0.07]),
            0.70 * kn + 0.30 * hk + np.array([s * 0.015, 0.02, -0.04]),
        ],
        [(0.048, 0.064), (0.044, 0.058), (0.003, 0.003)],
        n=9,
        steps=2,
        crease=54,
    )

    # Crisp Achilles tendon / hock heel fur contour.
    m.bone = "Hock_" + k
    m.loft(
        "SilverFur",
        [
            hk + np.array([0.0, 0.055, 0.018]),
            hk + np.array([s * 0.004, 0.004, -0.034]),
            hk + np.array([s * 0.005, -0.044, -0.046]),
        ],
        [(0.026, 0.032), (0.022, 0.028), (0.002, 0.002)],
        n=8,
        steps=2,
        crease=50,
    )

    # Grounded 4-toed hind wolf paw.
    wolf_paw(s, pw, "HindPaw_" + k, is_front=False)


def tail_blend(p):
    z = p[2]
    if z >= -0.86:
        t = np.clip((-0.56 - z) / 0.30, 0.0, 1.0)
        return {"TailBase": 1.0 - t, "TailMid": t}
    t = np.clip((-0.86 - z) / 0.24, 0.0, 1.0)
    return {"TailMid": 1.0 - t, "TailTip": t}


def build_bushy_tail():
    """Lush, unified sweeping bushy northern wolf tail with seamless croup join & cohesive brush tip."""
    m.bone = tail_blend
    # Start deep inside the pelvis (-0.48) so there is ZERO ring seam at the tail base!
    path = [
        (0.00, 0.92, -0.48),
        (-0.01, 0.85, -0.64),
        (-0.04, 0.71, -0.78),
        (-0.09, 0.54, -0.90),
        (-0.15, 0.40, -1.00),
        (-0.19, 0.36, -1.07),
        (-0.21, 0.39, -1.12),
    ]
    radii = [
        (0.110, 0.100),
        (0.088, 0.092),
        (0.098, 0.112),
        (0.104, 0.126),  # thick full mid-tail brush
        (0.084, 0.102),
        (0.048, 0.056),
        (0.003, 0.003),
    ]
    m.loft("MidFur", path, radii, n=16, steps=4, repeat=(1.4, 2.0))

    # Continuous dark charcoal dorsal tail stripe flowing unbroken out of the croup saddle to the dark tip!
    m.loft(
        "DarkFur",
        [
            (0.00, 0.99, -0.48),
            (-0.01, 0.91, -0.64),
            (-0.04, 0.78, -0.78),
            (-0.09, 0.62, -0.91),
            (-0.15, 0.47, -1.01),
            (-0.19, 0.41, -1.09),
            (-0.215, 0.43, -1.14),
        ],
        [
            (0.102, 0.055),
            (0.086, 0.054),
            (0.084, 0.060),
            (0.082, 0.064),
            (0.066, 0.054),
            (0.038, 0.036),
            (0.002, 0.002),
        ],
        n=12,
        steps=4,
        repeat=(1.2, 1.8),
    )

    # Lush pale silver-grey ventral brush plume sweeping cleanly to a single cohesive upturned point!
    m.loft(
        "RuffFur",
        [
            (-0.01, 0.78, -0.65),
            (-0.04, 0.60, -0.80),
            (-0.09, 0.41, -0.93),
            (-0.15, 0.29, -1.03),
            (-0.19, 0.31, -1.09),
            (-0.210, 0.38, -1.128),
        ],
        [
            (0.052, 0.036),
            (0.078, 0.064),
            (0.088, 0.080),
            (0.068, 0.062),
            (0.036, 0.034),
            (0.002, 0.002),
        ],
        n=12,
        steps=4,
        repeat=(1.2, 1.8),
    )

    # Soft feathered lateral-ventral tufts along the mid-tail ONLY (kept well clear of the tip!).
    samples = catmull(np.column_stack((path, [r[0] for r in radii])), 2)
    for i in range(2, len(samples) - 6):
        pt = samples[i, :3]
        r = samples[i, 3]
        tan = samples[i + 1, :3] - samples[i - 1, :3]
        tan /= max(np.linalg.norm(tan), 1e-6)
        m.loft(
            "SilverFur",
            [
                pt + np.array([0.0, -r * 0.45, 0.0]),
                pt + np.array([0.0, -r * 0.95, 0.0]) + tan * 0.07,
                pt + np.array([0.0, -r * 1.02, 0.0]) + tan * 0.14,
            ],
            [(r * 0.66, r * 0.44), (r * 0.44, r * 0.30), (0.002, 0.002)],
            n=8,
            steps=2,
            crease=52,
        )


def write_glb_isolated():
    """Write only this asset's GLB atomically without touching shared manifest.json."""
    entry = dict(id=SLUG, title=TITLE, category=CATEGORY, file="models/" + SLUG + ".glb")
    blob = encode(m, entry)
    target = PUBLIC / entry["file"]
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = target.with_suffix(".tmp")
    temp.write_bytes(blob)
    temp.replace(target)
    tris = sum(len(f) for parts in m.parts.values() for _, f in parts)
    print(f"{SLUG}: {tris} tris, {len(blob)} bytes -> {target}")


build_torso_and_neck()
build_lupine_skull()
for side_key in ("R", "L"):
    build_foreleg(side_key)
    build_hindleg(side_key)
build_bushy_tail()
write_glb_isolated()
