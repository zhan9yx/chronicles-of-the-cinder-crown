"""The Copper Gull. Front +Z. Dimensions include the steps and eaves."""

from studio import Model, np, cord, stud, export

m = Model()
for name, kind, col in [
    ("Lime", "plaster", "#ffe2b7"),
    ("Piers", "stone", "#8e8890"),
    ("Trim", "plaster", "#d6b89a"),
    ("Oak", "oak", "#63372a"),
    ("Honey", "oak", "#ae6034"),
    ("Roof", "slate", "#33506c"),
    ("Patina", "iron", "#318686"),
    ("Tile", "ceramic", "#bc4b2c"),
    ("Iron", "iron", "#343443"),
    ("Leaf", "cloth", "#5a9244"),
    ("Rose", "velvet", "#ef4255"),
    ("Gold", "brass", "#e7a342"),
]:
    m.material(name, kind, col, double=name in ("Roof", "Leaf", "Rose"))
m.material("Amber", "glass", "#ffad48", emit=[1, 0.65, 0.28])
m.material("Flame", "glass", "#ffd675", emit=[1, 1, 0.7])


def block(mat, c, size):
    """Square-edged timber infill, mullions or masonry backing, 12 triangles."""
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
        / 2
        + c
    )
    quads = [(0, 1, 2, 3), (5, 4, 7, 6), (3, 2, 6, 7), (4, 5, 1, 0), (1, 5, 6, 2), (4, 0, 3, 7)]
    m.add(mat, p, [t for a, b, c, d in quads for t in [(a, b, c), (a, c, d)]], scale=0.57)


def timber(a, b, w=0.144, d=0.16):
    m.beam("Oak", a, b, w, d, 0.018, scale=0.39)


def shell():
    m.box("Piers", (0, 0.32, 0), (7.53, 0.64, 5.35), 0.076, scale=0.59)
    m.box("Trim", (0, 0.636, 0), (7.62, 0.141, 5.43), 0.033)
    block("Lime", (0, 2.905, -0.14), (7.25, 4.55, 4.75))
    # Leave a clear 1.42 m opening through the front wall to the inset door.
    for s in (-1, 1):
        block("Lime", (s * 2.167, 2.915, 2.349), (2.914, 4.56, 0.25))
    block("Lime", (0, 4.11, 2.35), (1.42, 2.19, 0.25))
    for s in (-1, 1):
        x = 3.625 * s
        m.add("Lime", [(x, 5, -2.51), (x, 7.875, 0), (x, 5, 2.51)], [(0, 1, 2)], flip=s < 0)
        for z in [-2.46, 2.46]:
            m.box("Oak", (x, 2.915, z), (0.235, 4.4, 0.245), 0.023)
            for i in range(5):
                m.box(
                    "Piers",
                    (x, 0.855 + i * 0.306, z),
                    (0.455 if i % 2 else 0.36, 0.287, 0.36 if i % 2 else 0.455),
                    0.024,
                )
        for z in (-1.74, 0, 1.74):
            block("Oak", (x, 2.95, z), (0.168, 4.59, 0.186))
        timber((x, 5.03, 0), (x, 7.86, 0), 0.17, 0.19)
        for z in [-2.23, 2.23]:
            timber((x, 5.04, z), (x, 6.57, 0))
        for y in (2.975, 5.01):
            block("Oak", (x, y, 0), (0.25, 0.232, 5.21))
    for s in (-1, 1):
        z = 2.49 * s
        for y in (2.97, 5.02):
            m.box("Oak", (0, y, z), (7.59, 0.245, 0.26), 0.024, scale=0.32)
        for x in [-3.25, -1.05, 1.05, 3.25]:
            block("Oak", (x, 2.923, z), (0.177, 4.52, 0.19))
            for t in (-1, 1):
                if abs(x + t * 0.65) < 3.52:
                    timber((x, 4.22, z), (x + t * 0.65, 4.88, z), 0.126, 0.167)
    # Double saltire marks the guild hall on the rear wall.
    for y in (1.826, 3.978):
        for s in (-1, 1):
            timber((-0.97, y - s * 0.935, -2.574), (0.97, y + s * 0.935, -2.574), 0.133, 0.116)
    for i in range(3):
        m.box(
            "Piers",
            (0, 0.114 + i * 0.228, 3.223 - 0.25 * i),
            (2.35 - i * 0.17, 0.228, 1.45 - 0.5 * i),
            0.035,
            scale=0.66,
        )


def roof():
    # Broad curved roof, end grain fascia, gilded ridge finials.
    for s in (-1, 1):
        x, t = np.meshgrid(np.linspace(-4.21, 4.21, 13), np.linspace(0, 1, 10))
        y = 7.93 - 3.25 * t - 0.26 * np.sin(np.pi * t) + 0.168 * (x / 4.21) ** 4
        g = np.stack((x, y, s * t * 3.22), 2)
        m.grid("Roof", g, repeat=(3, 1.8), flip=s > 0)
        m.grid("Oak", g - [0, 0.119, 0], repeat=(4, 2), flip=s < 0)
        for i in (0, -1):
            edge = g[:, i]
            m.grid("Honey", [edge, edge - [0, 0.21, 0]], flip=(i == 0) == (s > 0))
            cord(m, "Oak", edge - [0, 0.105, 0], 0.111, 7)
            cord(m, "Patina", edge + [0, 0.025, 0], 0.053, 7)
        cord(m, "Oak", g[-1] - [0, 0.09, 0], 0.122, 8)
        cord(m, "Patina", g[-1] + [0, 0.015, 0], 0.058, 8)
        for x0 in np.linspace(-3.49, 3.49, 9):
            timber((x0, 4.817, 2.49 * s), (x0, 4.48, 3.174 * s), 0.126, 0.117)
    cord(m, "Patina", g[0], 0.116, 10)
    for s in (-1, 1):
        m.lathe("Gold", [(8.035, 0.11), (8.142, 0.087), (8.28, 0.013)], 8, (s * 4.136, 0))
    # Cross gable set into the front slope.
    for x, w, h in [(-1.84, 1.07, 1.26), (1.93, 0.841, 1.02)]:
        peak = 5.66 + h
        block("Lime", (x, 5.119, 2.39), (w * 2, 1.12, 1.302))
        m.add("Lime", [(x - w, 5.66, 3.04), (x + w, 5.66, 3.04), (x, peak, 3.04)], [(0, 1, 2)])
        for s in (-1, 1):
            timber((x + s * w, 4.578, 3.054), (x + s * w, 5.726, 3.054))
            timber((x + s * w, 5.66, 3.064), (x, peak, 3.064))
            g = [[[x, peak + 0.09, z], [x + s * w * 1.21, 5.515, z]] for z in (1.056, 3.307)]
            uv = [[[0, 0], [0, 0.76]], [[0.87, 0], [0.87, 0.76]]]
            m.grid("Roof", g, uv=uv, flip=s > 0)
            m.beam("Honey", *g[-1], 0.178, 0.217, 0.018)
            timber(g[0][-1], g[1][-1], 0.132)
        timber((x, 5.564, 3.1), (x, peak, 3.1), 0.116)
        cord(m, "Patina", [(x, peak + 0.106, 1.05), (x, peak + 0.106, 3.375)], 0.078, 8)
        window(x, 5.26, 3.07, 0.849, 0.963, False)
    m.box("Piers", (-2.59, 6.807, -1.207), (0.874, 1.866, 0.842), 0.038)
    for y in (7.476, 7.712):
        m.box("Trim", (-2.59, y, -1.207), (1.039, 0.125, 0.985), 0.019)
    for x in (-2.818, -2.362):
        m.lathe(
            "Tile",
            [(7.735, 0.202), (7.89, 0.165), (8.129, 0.162), (8.153, 0.195), (8.239, 0.19)],
            10,
            (x, -1.207),
        )
        m.lathe("Iron", [(8.24, 0.131), (8.244, 0.13)], 10, (x, -1.207))


def window(x, y, z, w=1.063, h=1.318, garden=True, side=0, back=False):
    def part(mat, dx, dy, dz, a, b, c, bevel=False):
        center, size = (x + dx, y + dy, z + dz), (a, b, c)
        if back:
            center = (x + dx, y + dy, z - dz)
        if side:
            center, size = (x + side * dz, y + dy, z + dx), (c, b, a)
        (m.box if bevel else block)(mat, center, size)

    part("Iron", 0, 0, 0, w + 0.25, h + 0.21, 0.123)
    part("Amber", 0, 0, 0.065, w, h, 0.037)
    for s in (-1, 1):
        part("Oak", s * (w / 2 + 0.048), 0, 0.107, 0.102, h + 0.216, 0.235)
        part("Honey", 0, s * (h / 2 + 0.05), 0.138, w + 0.361, 0.126, 0.31, True)
        part("Oak", 0, h * s / 6, 0.12, w, 0.045, 0.074)
        if garden:
            at = s * (w / 2 + 0.319)
            part("Patina", at, 0, 0.084, 0.38, h, 0.115)
            for r in (-1, 1):
                part("Oak", at, h * r * 0.314, 0.156, 0.405, 0.08, 0.072)
    part("Oak", 0, 0, 0.118, 0.062, h, 0.091)
    if garden and not side:
        part("Honey", 0, -h / 2 - 0.233, 0.276, w + 0.17, 0.244, 0.407, True)
        for i in range(9):
            px = x + (i - 4) * 0.128
            py = y - h / 2 - 0.121
            pz = z + 0.32 + 0.057 * np.sin(i * 7)
            m.loft(
                "Leaf",
                [(px, py, pz), (px + 0.046, py + 0.087, pz + 0.019), (px + 0.069, py + 0.164, pz + 0.093)],
                [0.067, 0.089, 0.005],
                5,
            )
            stud(
                m,
                "Rose" if i % 3 else "Gold",
                px,
                py + 0.102 + 0.057 * np.cos(i * 7),
                pz + 0.073,
                0.066,
                0.067,
                6,
            )


def porch():
    # Voussoirs and hinges around the boarded arch.
    block("Oak", (0, 1.591, 2.319), (1.41, 1.837, 0.129))
    arc = np.linspace(0, np.pi, 13)
    for i in range(12):
        a, b = arc[i : i + 2]
        m.add(
            "Honey",
            [
                (0, 2.494, 2.399),
                (0.706 * np.cos(a), 2.494 + 0.706 * np.sin(a), 2.399),
                (0.706 * np.cos(b), 2.494 + 0.706 * np.sin(b), 2.399),
            ],
            [(0, 1, 2)],
        )
        m.beam(
            "Trim",
            (0.82 * np.cos(a), 2.488 + 0.82 * np.sin(a), 2.53),
            (0.82 * np.cos(b), 2.488 + 0.82 * np.sin(b), 2.53),
            0.219,
            0.368,
            0.019,
        )
    for s in (-1, 1):
        m.box("Trim", (0.809 * s, 1.581, 2.53), (0.216, 1.841, 0.367), 0.02)
        for y in (1.09, 2.246):
            block("Iron", (s * 0.478, y, 2.411), (0.451, 0.079, 0.052))
            stud(m, "Gold", s * 0.354, y, 2.438, 0.024, 0.023, 6)
    for i in range(-3, 4):
        block("Honey", (i * 0.193, 1.577, 2.392), (0.18, 1.808, 0.026))
    stud(m, "Gold", 0.46, 1.624, 2.412, 0.076, 0.105)
    for s in (-1, 1):
        x = s * 1.06
        cord(
            m, "Oak", [(x, 2.341, 2.57), (x, 2.878, 2.717), (x, 3.137, 3.073), (x, 3.22, 3.48)], 0.09, 8, 3
        )
    timber((-1.37, 3.173, 3.419), (1.37, 3.173, 3.419), 0.172, 0.197)
    m.beam("Roof", (0, 3.759, 2.427), (0, 3.257, 3.568), 2.85, 0.129, 0.02, axis=(0, 1, 0))
    for x in (-1.335, 1.335):
        timber((x, 3.766, 2.413), (x, 3.248, 3.608))
    # Suspended copper compass sign on the sunny side of the entrance.
    timber((1.228, 3.12, 2.641), (1.228, 3.12, 3.518), 0.084)
    for x in (1.092, 1.364):
        cord(m, "Iron", [(x, 3.12, 3.41), (x, 2.836, 3.41)], 0.016, 5)
    stud(m, "Gold", 1.228, 2.623, 3.36, 0.341, 0.081, 10)
    stud(m, "Patina", 1.228, 2.623, 3.44, 0.295, 0.035, 10)
    stud(m, "Gold", 1.228, 2.623, 3.477, 0.19, 0.027, 4)
    stud(m, "Patina", 1.228, 2.623, 3.505, 0.101, 0.027, 4)
    x, z = -1.208, 3.39
    cord(m, "Iron", [(x, 3.157, z), (x, 2.857, z)], 0.022)
    m.lathe("Flame", [(2.318, 0.117), (2.746, 0.192)], 6, (x, z))
    for y, r in [(2.297, 0.148), (2.751, 0.216)]:
        m.lathe("Iron", [(y - 0.051, r), (y, r + 0.025), (y + 0.103, r * 0.426)], 6, (x, z))
    for a in np.linspace(0, 2 * np.pi, 7)[:-1]:
        cord(
            m,
            "Iron",
            [(x + r * np.sin(a), y, z + r * np.cos(a)) for y, r in ((2.301, 0.132), (2.748, 0.201))],
            0.017,
            5,
        )


def cargo():
    for x, z in [(2.943, 3.024), (2.14, 3.227)]:
        m.lathe(
            "Honey",
            [(0, 0.328), (0.137, 0.367), (0.503, 0.413), (0.868, 0.358), (0.97, 0.334)],
            14,
            (x, z),
            repeat=(3, 1),
        )
        for y, r in [(0.108, 0.377), (0.509, 0.425), (0.856, 0.379)]:
            m.lathe("Iron", [(y - 0.032, r), (y + 0.032, r)], 14, (x, z), caps=False)
    for x, y, z in [(-2.867, 0.422, 3.052), (-2.107, 0.365, 3.241), (-2.818, 1.18, 3.047)]:
        w = 0.419 if y == 0.422 else 0.36 if y == 0.365 else 0.336
        m.box("Honey", (x, y, z), (w * 2, w * 2, w * 2))
        for s in (-1, 1):
            block("Oak", (x + s * (w - 0.037), y, z + w), (0.082, 2 * w, 0.075))
            block("Oak", (x, y + s * (w - 0.041), z + w), (2 * w, 0.082, 0.075))
        timber((x - w + 0.077, y - w + 0.077, z + w), (x + w - 0.077, y + w - 0.077, z + w), 0.087, 0.089)


shell()
roof()
for sign in (-1, 1):
    for y in (1.91, 3.939):
        window(sign * 2.117, y, 2.522, h=1.234)
        window(sign * 2.117, y, -2.548, h=1.234, garden=False, back=True)
        for z in (-1.064, 1.064):
            window(sign * 3.658, y, z, 0.881, 1.167, False, sign)
porch()
cargo()
export(m, "building_freeport_harbor_cottage", "铜鸥港湾客栈", "房子")
