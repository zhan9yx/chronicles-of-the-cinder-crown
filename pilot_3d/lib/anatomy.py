"""Reusable quadruped and wyvern surface helpers. Metres, local muzzle faces +Z."""

import numpy as np
from mesh_builder import catmull


def polar_palette(m):
    for mat, kind, col in [
        ("Storm", "hide", "#2f4556"),
        ("Mantle", "hide", "#1c2a36"),
        ("Strata", "hide", "#435e70"),
        ("Frost", "belly", "#b8c8d4"),
        ("Gorge", "belly", "#74899a"),
        ("Rime", "glacier", "#9ce0ef"),
        ("Spur", "keratin", "#e7debd"),
        ("Cinder", "leather", "#1e1423"),
    ]:
        m.material(mat, kind, col)
    m.material("Sail", "patagium", "#1a2634", double=True, alphaMode="BLEND", opacity=0.94)
    m.material("Amber", "glass", "#ffa231", emit=[1, 0.54, 0.09])


def sweep(m, sign, origin=(0, 0, 0), scale=1):
    """Return a mirrored loft in a local frame without reversing face orientation."""

    def part(mat, path, r, n=12, steps=3, **kwargs):
        pts = np.array(origin) + np.asarray(path) * [sign, 1, 1] * scale
        m.loft(
            mat,
            pts,
            [np.asarray(x) * scale if not np.isscalar(x) else x * scale for x in r],
            n,
            steps,
            **kwargs,
        )

    return part


def skull(m, origin, size, head, jaw):
    """Muzzle width decreases while brow sweeps up and back. Fit to a 0.3 m neck."""
    m.bone = head
    mid = sweep(m, 1, origin, size)
    mid(
        "Storm",
        [
            (0, 0.02, -0.22),
            (0, 0.052, -0.102),
            (0, 0.038, 0.015),
            (0, 0.01, 0.127),
            (0, -0.026, 0.229),
            (0, -0.051, 0.341),
            (0, -0.068, 0.414),
        ],
        [
            (0.122, 0.117),
            (0.185, 0.153),
            (0.184, 0.132),
            (0.15, 0.089),
            (0.116, 0.061),
            (0.09, 0.051),
            (0.062, 0.029),
        ],
        20,
        3,
    )
    mid(
        "Mantle",
        [(0, 0.139, -0.161), (0, 0.18, -0.068), (0, 0.13, 0.057), (0, 0.069, 0.186), (0, -0.016, 0.349)],
        [(0.073, 0.04), (0.101, 0.042), (0.064, 0.03), (0.045, 0.022), (0.025, 0.008)],
        8,
        3,
        crease=43,
    )
    mid(
        "Cinder",
        [(0, -0.049, -0.028), (0, -0.081, 0.135), (0, -0.097, 0.271), (0, -0.102, 0.391)],
        [(0.151, 0.036), (0.138, 0.024), (0.111, 0.018), (0.068, 0.012)],
        14,
        3,
    )
    m.bone = jaw
    mid(
        "Strata",
        [
            (0, -0.076, -0.103),
            (0, -0.111, 0.033),
            (0, -0.134, 0.184),
            (0, -0.131, 0.32),
            (0, -0.116, 0.398),
        ],
        [(0.122, 0.067), (0.14, 0.061), (0.117, 0.043), (0.091, 0.028), (0.049, 0.01)],
        16,
        3,
    )
    mid(
        "Gorge",
        [(0, -0.116, -0.105), (0, -0.165, 0.012), (0, -0.17, 0.122), (0, -0.147, 0.291)],
        [(0.096, 0.054), (0.085, 0.029), (0.069, 0.02), (0.034, 0.007)],
        10,
        2,
    )
    m.bone = head
    for s in (-1, 1):
        side = sweep(m, s, origin, size)
        side(
            "Spur",
            [
                (0.098, 0.119, -0.089),
                (0.145, 0.185, -0.209),
                (0.191, 0.218, -0.365),
                (0.247, 0.27, -0.474),
                (0.299, 0.377, -0.646),
            ],
            [(0.073, 0.077), (0.064, 0.057), (0.043, 0.041), (0.025, 0.024), (0.001, 0.001)],
            12,
            4,
            crease=41,
        )
        side(
            "Cinder",
            [(0.188, 0.065, -0.018), (0.167, 0.049, 0.07), (0.126, 0.01, 0.181)],
            [(0.012, 0.007), (0.026, 0.044), (0.008, 0.007)],
            10,
            3,
        )
        # A recessed luminous wedge framed by both lids, with a thin vertical pupil.
        side(
            "Amber",
            [(0.193, 0.07, 0.019), (0.181, 0.051, 0.082), (0.15, 0.027, 0.137)],
            [(0.004, 0.003), (0.017, 0.019), (0.002, 0.002)],
            10,
            3,
        )
        side(
            "Cinder",
            [(0.189, 0.033, 0.09), (0.196, 0.052, 0.086), (0.191, 0.068, 0.08)],
            [0.001, 0.005, 0.001],
            7,
            2,
        )
        side(
            "Mantle",
            [
                (0.109, 0.045, 0.206),
                (0.149, 0.078, 0.117),
                (0.187, 0.112, 0.007),
                (0.211, 0.152, -0.142),
                (0.234, 0.171, -0.245),
            ],
            [(0.018, 0.009), (0.035, 0.028), (0.047, 0.039), (0.03, 0.029), (0.002, 0.001)],
            10,
            3,
            crease=48,
        )
        side(
            "Strata",
            [(0.115, 0.062, 0.184), (0.166, 0.11, 0.075), (0.192, 0.14, -0.038), (0.219, 0.162, -0.176)],
            [0.007, 0.015, 0.017, 0.002],
            8,
            2,
        )
        for i in range(3):
            side(
                "Strata" if i != 1 else "Storm",
                [
                    (0.128, 0.015 - 0.04 * i, 0.145 - 0.042 * i),
                    (0.185, 0.035 - 0.049 * i, -0.02),
                    (0.205, 0.064 - 0.059 * i, -0.155),
                    (0.313 - 0.015 * i, 0.139 - 0.083 * i, -0.379 + 0.029 * i),
                ],
                [(0.009, 0.018), (0.036, 0.047), (0.022, 0.039), (0.001, 0.001)],
                9,
                3,
                crease=48,
            )
        side(
            "Mantle",
            [(0.137, -0.044, 0.082), (0.144, -0.066, 0.154), (0.1, -0.081, 0.297), (0.065, -0.086, 0.405)],
            [0.017, 0.017, 0.014, 0.006],
            9,
            3,
        )
        side(
            "Cinder",
            [(0.066, -0.023, 0.337), (0.072, -0.033, 0.366), (0.061, -0.049, 0.398)],
            [0.002, 0.012, 0.002],
            8,
            3,
        )
        for x, y, z, h in [(0.133, -0.071, 0.19, 0.054), (0.094, -0.084, 0.31, 0.032)]:
            side(
                "Spur",
                [(x, y, z), (x + 0.003, y - 0.016, z + 0.004), (x - 0.012, y - h, z - 0.011)],
                [0.014, 0.011, 0.001],
                8,
                3,
            )


def wing(m, s, k):
    """The same Catmull-Rom samples define the four spars and the adjoining bays."""
    side = sweep(m, s)
    m.bone = "Wing" + k
    side(
        "Storm",
        [(0.213, 0.89, 0.194), (0.36, 1.02, 0.038), (0.508, 1.135, -0.198), (0.624, 1.16, -0.373)],
        [(0.172, 0.166), (0.155, 0.153), (0.123, 0.109), (0.087, 0.095)],
        16,
        4,
    )
    m.bone = "Wrist" + k
    side(
        "Mantle",
        [(0.565, 1.163, -0.353), (0.738, 1.229, -0.214), (0.918, 1.381, 0.056), (1.108, 1.491, 0.273)],
        [0.097, 0.101, 0.077, 0.067],
        16,
        4,
    )
    side(
        "Strata",
        [(0.629, 1.203, -0.356), (0.801, 1.341, -0.144), (0.966, 1.446, 0.125), (1.106, 1.528, 0.26)],
        [0.024, 0.056, 0.038, 0.02],
        9,
        3,
    )
    side(
        "Spur",
        [(1.07, 1.465, 0.221), (1.131, 1.551, 0.337), (1.148, 1.579, 0.458), (1.129, 1.55, 0.534)],
        [0.067, 0.049, 0.024, 0.001],
        10,
        3,
    )
    for i in range(3):
        x = 0.705 + i * 0.134
        y = 1.25 + i * 0.079
        z = -0.251 + i * 0.176
        side(
            "Strata",
            [
                (x - 0.073, y - 0.066, z - 0.083),
                (x + 0.021, y, z + 0.031),
                (x + 0.066, y + 0.088, z - 0.019),
                (x + 0.072, y + 0.219, z - 0.178),
            ],
            [(0.04, 0.059), (0.071, 0.048), (0.043, 0.033), (0.001, 0.001)],
            8,
            2,
            crease=38,
        )
    m.bone = "Fingers" + k
    hub = np.array([s * 1.11, 1.49, 0.268])
    fan = []
    for i, (x, y, z) in enumerate(
        [
            (2.384, 2.268, -0.693),
            (2.291, 1.56, -1.062),
            (1.949, 1.03, -1.316),
            (1.414, 0.754, -1.489),
            (0.305, 0.809, -0.576),
        ]
    ):
        tip = np.array([s * x, y + s * 0.114 * (1 - i / 4), z - s * 0.067 * (1 - i / 4)])
        mid = tip - hub
        a = hub + 0.28 * mid + [s * (0.112 if i < 4 else -0.105), 0.153, -0.112]
        b = hub + 0.704 * mid + [s * (0.121 if i < 4 else -0.088), 0.167, -0.116]
        path = catmull([hub, a, b, tip], 6)
        fan.append(path)
        if i < 4:
            m.loft(
                "Storm" if i == 0 else "Mantle", path, np.linspace(0.071 if not i else 0.037, 0.006, 19), 10
            )
            m.loft(
                "Spur",
                [path[-3], path[-1], path[-1] + (path[-1] - path[-2]) * 0.63],
                [0.022, 0.012, 0.001],
                8,
            )
    u, t = np.meshgrid(np.linspace(0, 1, 16), np.linspace(0, 1, 19))
    for a, b in zip(fan, fan[1:]):
        cloth = a[:, None] * (1 - u[:, :, None]) + b[:, None] * u[:, :, None]
        cloth[0] += 0.075 * (cloth[1] - cloth[0])
        arch = np.sin(np.pi * u)
        cloth += (0.173 * t**4 * arch)[:, :, None] * (hub - cloth)
        cloth[:, :, 2] -= 0.092 * arch * np.sin(np.pi * t)
        m.grid("Sail", cloth, flip=s < 0)
    # Broad proximal web keeps the shoulder and the last finger in one silhouette.
    inner = catmull(
        [hub, [s * 0.896, 1.355, 0.054], [s * 0.56, 1.147, -0.301], [s * 0.269, 0.91, 0.143]], 6
    )
    web = inner[:, None] * (1 - u[:, :, None]) + fan[-1][:, None] * u[:, :, None]
    web[0] += 0.1 * (web[1] - web[0])
    web[:, :, 1] -= 0.035 * arch * t
    m.grid("Sail", web, flip=s > 0)
