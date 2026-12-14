"""Corsair mantle. Outer and inner panels share a tailored hem and bind origin."""

from studio import human, drape, catenary, cord, stud, export, np, HERO, CLOAK, SOCKET

m = human()
m.material("Ruby", "velvet", "#a41230", double=True)
m.material("Wine", "cloth", "#60122c", double=True)
m.material("Silk", "cloth", "#de6137", double=True)
m.material("Orphrey", "brocade", "#e6a040", double=True)
m.material("Braid", "brocade", "#ffe295", double=True)


def cape():
    # Rows run downwards, front-facing lining is offset towards the wearer.
    u, v = np.meshgrid(np.linspace(0, 1, 49), np.linspace(0, 1, 25))
    g = drape((0, 1.405, -0.169), 0.46, 1.01, 7, 0.03, 0.52, 0.045, 48, 24)
    g[:, :, 0] *= 0.66 + 0.34 * np.minimum(v * 3, 1)
    g[:, :, 0] += 0.08 * v * v + 0.033 * np.sin(5 * v) * v
    g[:, :, 1] += v**3 * (0.089 * (u - 0.42) + 0.026 * np.sin(13 * u) + 0.01 * np.sin(35 * u))
    g[:, :, 2] += (
        -0.31 * v - 0.065 * v**3 + 0.095 * (2 * u - 1) ** 2 * v + 0.014 * np.sin(10 * np.pi * u + v * 4)
    )
    # The gathered top sits underneath both tiers and opens out below their hem.
    tuck = np.clip(1 - (v - 0.14) * 6, 0, 1)
    g[:, :, 2] = (
        g[:, :, 2] * (1 - tuck)
        + (-0.161 + 0.032 * (2 * u - 1) ** 2 + 0.005 * np.sin(14 * np.pi * u)) * tuck
    )

    def panel(name, grid, offset=0, **opts):
        m.grid(name, np.asarray(grid) + [0, 0, offset], **opts)

    panel("Ruby", g, repeat=(2, 2))
    panel("Silk", g, 0.005, flip=True, repeat=(2, 2))
    for edge in (g[:, 0], g[::-1, -1], g[-1]):
        m.grid("Orphrey", [edge, edge + [0, 0, 0.005]])
    panel("Orphrey", g[-2:], -0.002, repeat=(6, 1))
    for i in (0, 47):
        panel("Orphrey", g[:-1, i : i + 2], -0.002, repeat=(1, 6))
    for r, width in [(-3, 0.12), (-2, 0.09)]:
        panel("Braid", [g[r], g[r] * (1 - width) + g[r + 1] * width], -0.003)
    for i in (2, 46):
        panel("Braid", np.stack((g[:, i], 0.85 * g[:, i] + 0.15 * g[:, i + 1]), 1), -0.003)

    # A stitched eight-point compass rose, evaluated directly on fabric triangles.
    def stitch(x, y):
        i, j = int(x), int(y)
        a, b = x - i, y - j
        if a + b <= 1:
            p = g[j, i] * (1 - a - b) + g[j, i + 1] * a + g[j + 1, i] * b
        else:
            p = g[j + 1, i + 1] * (a + b - 1) + g[j + 1, i] * (1 - a) + g[j, i + 1] * (1 - b)
        return p - [0, 0, 0.004]

    for q in range(8):
        a = q * np.pi / 4
        length = 1 if q % 2 == 0 else 0.56
        for side in (-1, 1):
            patch = []
            for t in np.linspace(0, 0.98, 9):
                x = np.array([0.02, 0.02 + side * (1 - t) * 1.45])
                y = 0.15 + length * 8.3 * t
                patch.append(
                    [
                        stitch(
                            24 + r * np.cos(a) + y * np.sin(a), 10 + (y * np.cos(a) - r * np.sin(a)) * 0.39
                        )
                        for r in x
                    ]
                )
            panel("Braid" if side == 1 else "Orphrey", patch, flip=side < 0)


def shoulder():
    # Open front, darker lower tier, fluted velvet, turned collar.
    a = np.linspace(0.34, 2 * np.pi - 0.34, 45)

    def row(y, w, d, pleat=0):
        k = 1 + pleat * np.cos(12 * a)
        return np.stack(
            (w * np.sin(a) * k, y - 0.02 * np.cos(a) + pleat * 0.22 * np.cos(12 * a), d * np.cos(a) * k), 1
        )

    for extra, mat in [(0, "Wine"), (0.012, "Ruby")]:
        r = [
            row(1.238 + 5 * extra, 0.407 + extra, 0.215 + extra, 0.036),
            row(1.293 + 3 * extra, 0.401 + extra, 0.201 + extra, 0.022),
            row(1.388 + extra, 0.367 + extra, 0.181 + extra, 0.016),
            row(1.462 + extra, 0.281 + extra, 0.158 + extra, 0.008),
            row(1.474 + extra, 0.162 + extra, 0.154 + extra),
        ]
        m.grid(mat, r, repeat=(3, 1))
        m.grid(
            "Orphrey",
            [r[0] * [1.009, 1, 1.009], (0.72 * r[0] + 0.28 * r[1]) * [1.009, 1, 1.009]],
            repeat=(8, 1),
        )
        for i in (0, -1):
            cord(m, "Gold", [pt[i] for pt in r], 0.005)
    collar = [row(1.465, 0.173, 0.157), row(1.499, 0.175, 0.16), row(1.516, 0.19, 0.175)]
    for i, r in enumerate(collar):
        r[:, 1] -= i * 0.033 * (np.cos(a) + 1) / 2
    m.grid("Wine", collar)
    m.grid("Orphrey", [collar[-1] * [1.01, 1, 1.01] - [0, 0.009, 0], collar[-1] * [1.01, 1, 1.01]])
    for sign in (-1, 1):
        x = sign * 0.122
        stud(m, "Gold", x, 1.352, 0.164, 0.044, 0.02, 16)
        stud(m, "Wine", x, 1.352, 0.183, 0.033, 0.004, 16)
        stud(m, "Gold", x, 1.352, 0.187, 0.029, 0.005, 4)
        stud(m, "Ocean", x, 1.352, 0.192, 0.014, 0.008, 8)
    for sag in (0.045, 0.081):
        path = [
            (x, 1.35 + catenary(t, sag), 0.193 + 0.009 * np.sin(np.pi * t))
            for t, x in zip(np.linspace(0, 1, 21), np.linspace(-0.122, 0.122, 21))
        ]
        cord(m, "Gold", path, 0.0038, 6)
        for x, y, z in path[2:-2:2]:
            stud(m, "Gold", x, y, z - 0.004, 0.006, 0.01, 6)
    stud(m, "Gold", 0, 1.253, 0.199, 0.021, 0.009, 4)
    stud(m, "Ocean", 0, 1.253, 0.207, 0.011, 0.007, 4)


cape()
shoulder()
export(m, CLOAK, "赤帆船长披风", "服装", pair=HERO, socket=SOCKET)
