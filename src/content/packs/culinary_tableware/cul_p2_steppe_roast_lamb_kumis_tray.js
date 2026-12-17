/**
 * @file src/content/packs/culinary_tableware/cul_p2_steppe_roast_lamb_kumis_tray.js
 * Steppe Nomad Feast Tray: hardwood platter with hammered-brass rim, corner studs,
 * and twin side ring handles; spiced roasted lamb rack/leg with exposed bone tip,
 * charred onions, flatbread wedges, brass salt-spice dish, leather-banded stoneware
 * kumis pitcher, and two turned-wood kumis bowls.
 */

import { grid, paint, lathe, strand, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_dish_feast_steppe_roast_lamb_kumis_tray';

export const spec = Object.freeze({
  id: entryId,
  name: '草原烤羊配马奶酒盘',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.108 }),
  serving: Object.freeze({ portions: 4, style: 'shared_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.20, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.20, 0.34]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 17) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildTray(g, isLod1, wood, darkWood, brass, brightBrass) {
  // Four strictly flat grounded feet at gy = 0..1 (hardwood core + hammered-brass outer caps)
  const feet = [
    [8, 15, 6, 12],
    [64, 71, 6, 12],
    [8, 15, 45, 51],
    [64, 71, 45, 51],
  ];
  for (const [x0, x1, z0, z1] of feet) {
    g.box(x0, 0, z0, x1, 1, z1, darkWood, 1);
    const bx0 = x0 < 40 ? x0 : x1 - 1;
    const bx1 = x0 < 40 ? x0 + 1 : x1;
    const bz0 = z0 < 28 ? z0 : z1 - 1;
    const bz1 = z0 < 28 ? z0 + 1 : z1;
    g.box(bx0, 0, bz0, bx1, 1, bz1, brass, 'hammered_brass');
  }

  // Low hardwood under-stretchers at gy = 1 connecting feet
  g.box(16, 1, 8, 63, 1, 10, darkWood, 1);
  g.box(16, 1, 47, 63, 1, 49, darkWood, 1);

  // Main rectangular hardwood platter deck (gy = 2..4)
  g.box(6, 2, 4, 73, 4, 53, wood, 1);

  // Plank joinery seams across the platter surface
  for (const sz of [16, 28, 41]) {
    g.box(8, 4, sz, 71, 4, sz, darkWood, 1);
  }

  // Subtle oiled carving well under the roast lamb zone
  g.box(11, 4, 15, 46, 4, 42, (x, y, z) => ((x + z) % 5 === 0 ? 0x522e18 : 0x5d351d), 1);

  // Inner hardwood bevelled lip (gy = 5)
  g.box(7, 5, 6, 72, 5, 6, darkWood, 1);
  g.box(7, 5, 51, 72, 5, 51, darkWood, 1);
  g.box(7, 5, 6, 7, 5, 51, darkWood, 1);
  g.box(72, 5, 6, 72, 5, 51, darkWood, 1);

  // Raised hammered-brass rim around perimeter (gy = 4..7)
  g.box(5, 4, 4, 74, 7, 5, brass, 'hammered_brass');
  g.box(5, 4, 52, 74, 7, 53, brass, 'hammered_brass');
  g.box(5, 4, 4, 6, 7, 53, brass, 'hammered_brass');
  g.box(73, 4, 4, 74, 7, 53, brass, 'hammered_brass');

  // Reinforced hammered-brass corner clasps (gy = 3..8)
  const corners = [
    [5, 9, 4, 8],
    [70, 74, 4, 8],
    [5, 9, 49, 53],
    [70, 74, 49, 53],
  ];
  for (const [x0, x1, z0, z1] of corners) {
    g.box(x0, 4, z0, x1, 7, z1, brass, 'hammered_brass');
    // Raised corner crest
    const cx0 = x0 < 40 ? x0 : x1 - 2;
    const cx1 = x0 < 40 ? x0 + 2 : x1;
    const cz0 = z0 < 28 ? z0 : z1 - 2;
    const cz1 = z0 < 28 ? z0 + 2 : z1;
    g.box(cx0, 8, cz0, cx1, 8, cz1, brightBrass, 'hammered_brass');
  }

  // Fine brass corner & perimeter studs (LOD0 only for clear LOD1 reduction)
  if (!isLod1) {
    for (let x = 12; x <= 67; x += 5) {
      g.set(x, 8, 4, brightBrass, 'hammered_brass');
      g.set(x, 8, 53, brightBrass, 'hammered_brass');
      g.set(x, 6, 3, brightBrass, 'hammered_brass');
      g.set(x, 6, 54, brightBrass, 'hammered_brass');
    }
    for (let z = 11; z <= 46; z += 5) {
      g.set(5, 8, z, brightBrass, 'hammered_brass');
      g.set(74, 8, z, brightBrass, 'hammered_brass');
      if (z < 20 || z > 37) {
        g.set(4, 6, z, brightBrass, 'hammered_brass');
        g.set(75, 6, z, brightBrass, 'hammered_brass');
      }
    }
  }

  // Twin side hammered-brass ring handles (left x=1..5, right x=74..78)
  for (const side of [-1, 1]) {
    const plateX = side < 0 ? 4 : 75;
    const lugX = side < 0 ? 3 : 76;
    const midX = side < 0 ? 2 : 77;
    const outX = side < 0 ? 1 : 78;

    // Mounting escutcheon plate
    g.box(plateX, 5, 22, plateX, 7, 35, brass, 'hammered_brass');
    // Twin hinge lugs
    g.box(lugX, 6, 23, plateX, 7, 25, brightBrass, 'hammered_brass');
    g.box(lugX, 6, 32, plateX, 7, 34, brightBrass, 'hammered_brass');

    // Arched ring handle
    strand(
      g,
      [
        [lugX, 6, 24],
        [midX, 6, 22],
        [outX, 5, 25],
        [outX, 5, 32],
        [midX, 6, 35],
        [lugX, 6, 33],
      ],
      brass,
      0.8,
      'hammered_brass'
    );
  }
}

function buildRoastLamb(g, isLod1) {
  const roastColor = (x, y, z, t, dx, dy, dz) => {
    const h = hash01(x, y, z, 31);
    const ribRidge = Math.sin(x * 0.85 + z * 0.25);
    const scoreCut = Math.abs((x + z) % 7 - 3) === 0 && dy > 0.35;
    if (scoreCut) {
      return h > 0.45 ? 0xa64a2e : 0x8f3b22;
    }
    if (dy > 0.58 && (ribRidge > 0.45 || h > 0.62)) {
      return h > 0.78 ? 0x3b1b0f : 0x4e2313;
    }
    if (dy > 0.25 && h < 0.22) {
      return 0xc9823c;
    }
    if (t > 0.72) {
      return h > 0.5 ? 0x612a14 : 0x763419;
    }
    return h > 0.55 ? 0x7e391b : h > 0.25 ? 0x924722 : 0x6b2e15;
  };

  // Main roasted lamb leg / rack tapered spine resting firmly on platter (y >= 5, peak y = 18 -> 0.108m)
  g.sculptTaperedSpine(
    [
      { x: 16, y: 11, z: 26, rx: 6.8, ry: 5.8, rz: 7.4 },
      { x: 22, y: 12, z: 27, rx: 7.8, ry: 6.4, rz: 8.2 },
      { x: 29, y: 11.5, z: 28, rx: 6.6, ry: 5.6, rz: 6.8 },
      { x: 35, y: 10.5, z: 29, rx: 4.8, ry: 4.3, rz: 4.8 },
      { x: 40, y: 10, z: 30, rx: 3.1, ry: 2.8, rz: 3.1 },
    ],
    {
      stepsPerSeg: 14,
      matKey: 1,
      colorFn: roastColor,
    }
  );

  // Roasted rack rib ridges along back shoulder for unmistakable roast silhouette
  for (let i = 0; i < 4; i += 1) {
    const rx = 17 + i * 5;
    strand(
      g,
      [
        [rx, 9, 20],
        [rx + 1, 14, 21],
        [rx + 1, 17, 24],
        [rx, 18, 27],
      ],
      (x, y, z) => (y >= 17 ? 0x421e11 : (x + y) % 2 === 0 ? 0x8a411e : 0xb36a30),
      1.6,
      1
    );
  }

  // Glossy rendered roast glaze highlights on upper crown
  for (let i = 0; i < 6; i += 1) {
    const gx = 18 + i * 3;
    const gz = 26 + (i % 2) * 2;
    g.ellipsoid(gx, 17, gz, 1.4, 0.8, 1.2, 0xb86d2e, 'glazed_ceramic');
  }

  // Ground underside cleanly to platter surface (y = 5) so roast sits flat without floating
  g.box(13, 5, 21, 39, 6, 34, (x, y, z) => {
    const dx = (x - 25) / 14;
    const dz = (z - 27.5) / 7;
    return dx * dx + dz * dz <= 1.0 ? 0x5c2712 : 0x5d351d;
  }, 1);

  // Charred meat-to-bone collar
  g.ellipsoid(40.5, 10.5, 30, 2.2, 2.2, 2.2, (x, y, z) => (hash01(x, y, z, 5) > 0.5 ? 0x3f1d11 : 0x592917), 1);

  // Exposed lamb bone shaft extending cleanly from shank (x = 41..47)
  strand(
    g,
    [
      [41, 10.5, 30],
      [44, 11, 30.5],
      [47, 11.5, 31],
    ],
    (x, y, z) => (x < 43 ? 0xcab898 : (y + z) % 2 === 0 ? 0xe8dec6 : 0xdad0b4),
    1.25,
    1
  );

  // Double-condyle bone knuckle tip
  g.ellipsoid(47.5, 12.2, 30.2, 1.5, 1.3, 1.3, 0xeee6d2, 1);
  g.ellipsoid(47.5, 10.8, 31.8, 1.5, 1.3, 1.3, 0xe4dac0, 1);
  if (!isLod1) {
    g.set(48, 11.5, 31, 0x9e7d62, 1);
    g.set(47, 11.5, 31, 0xb59578, 1);
  }

  // Tiny cumin, crushed chili, and steppe herb spice flakes (LOD0 only)
  if (!isLod1) {
    const spicePalette = [0xc2331b, 0xd94b26, 0xc99a42, 0x4f6d31, 0x3b1c10, 0xe3b85b];
    for (let x = 13; x <= 39; x += 1) {
      for (let z = 20; z <= 35; z += 1) {
        const r = hash01(x, 19, z, 97);
        if (r > 0.84) {
          // Find top occupied voxel of the lamb at (x, z)
          for (let y = 19; y >= 11; y -= 1) {
            if (g.isSolid(x, y, z)) {
              const col = spicePalette[Math.floor(hash01(x, y, z, 131) * spicePalette.length)];
              g.set(x, Math.min(20, y + 1), z, col, 1);
              break;
            }
          }
        }
      }
    }
    // Light cumin & chili dusting on platter beside the roast
    for (let i = 0; i < 28; i += 1) {
      const sx = 12 + Math.floor(hash01(i, 1, 7, 43) * 32);
      const sz = 35 + Math.floor(hash01(i, 2, 11, 59) * 6);
      if (!g.isSolid(sx, 5, sz)) {
        g.set(sx, 5, sz, i % 3 === 0 ? 0xb8351c : 0xb5863a, 1);
      }
    }
  }
}

function buildCharredOnions(g, isLod1) {
  const rings = [
    { cx: 16, cz: 43, rx: 4.0, rz: 3.4, y0: 5 },
    { cx: 23, cz: 44, rx: 4.2, rz: 3.5, y0: 5 },
    { cx: 29, cz: 41, rx: 3.6, rz: 3.2, y0: 5 },
  ];

  for (const ring of rings) {
    for (let z = Math.floor(ring.cz - ring.rz); z <= Math.ceil(ring.cz + ring.rz); z += 1) {
      for (let x = Math.floor(ring.cx - ring.rx); x <= Math.ceil(ring.cx + ring.rx); x += 1) {
        const dx = (x - ring.cx) / ring.rx;
        const dz = (z - ring.cz) / ring.rz;
        const d = Math.hypot(dx, dz);
        if (d > 1.0) continue;
        let col = 0xeee4ec;
        if (d > 0.84) {
          col = (x + z) % 3 === 0 ? 0x3b2117 : 0x7d4c6b;
        } else if (d > 0.62) {
          col = 0xd8c6db;
        } else if (d > 0.42) {
          col = 0xede3ee;
        } else if (d > 0.25) {
          col = 0xc5a9c9;
        }
        g.set(x, ring.y0, z, col, 1);
        if (d > 0.28 && d < 0.94) {
          const topCol = d > 0.8 ? 0x452519 : col;
          g.set(x, ring.y0 + 1, z, topCol, 1);
        }
        if (!isLod1 && d > 0.72 && d < 0.88 && hash01(x, ring.y0 + 2, z, 71) > 0.68) {
          g.set(x, ring.y0 + 2, z, 0x361c12, 1);
        }
      }
    }
  }
}

function buildFlatbreadWedges(g, isLod1) {
  // Three fanned steppe flatbread wedges tucked along the back-left (x = 10..35, z = 7..18)
  const wedges = [
    { x0: 10, z0: 8, len: 13, w: 9, yBase: 5, tilt: 0 },
    { x0: 19, z0: 7, len: 13, w: 9, yBase: 6, tilt: 0.14 },
    { x0: 27, z0: 8, len: 10, w: 8, yBase: 5, tilt: 0.22 },
  ];

  for (let wi = 0; wi < wedges.length; wi += 1) {
    const wdg = wedges[wi];
    for (let u = 0; u <= wdg.len; u += 1) {
      const span = Math.max(1, Math.round(wdg.w * (1 - u / (wdg.len + 2))));
      for (let v = 0; v <= span; v += 1) {
        const x = wdg.x0 + u;
        const z = wdg.z0 + v;
        const y = wdg.yBase + Math.round((wdg.w - v) * wdg.tilt);
        const isEdge = v === 0 || u === 0 || v === span;
        const blister = hash01(x, y, z, 19 + wi * 7);
        let col = isEdge ? 0xb57634 : 0xdca75e;
        if (!isEdge && blister > 0.84) {
          col = 0x5c361c;
        } else if (!isEdge && blister < 0.22) {
          col = 0xe8be78;
        }
        g.set(x, y, z, col, 1);
        if (isEdge) {
          g.set(x, y + 1, z, 0xc48640, 1);
        }
        if (!isLod1 && !isEdge && blister > 0.91) {
          g.set(x, y + 1, z, blister > 0.955 ? 0x2c221b : 0xf2e4c4, 1);
        }
      }
    }
  }
}

function buildSpiceDish(g, isLod1, brass, brightBrass) {
  const cx = 43;
  const cz = 14;
  // Lathed small hammered-brass salt-spice dish
  lathe(
    g,
    cx,
    cz,
    [
      [5, 3.0],
      [6, 4.1],
      [8, 4.6],
      [9, 4.4],
    ],
    brass,
    'hammered_brass'
  );

  // Hollow interior and fill with coarse steppe salt + chili-cumin spice blend
  for (let y = 7; y <= 10; y += 1) {
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 3.3) {
          g.clear(x, y, z);
          if (y === 7 || (y === 8 && r <= 2.6) || (!isLod1 && y === 9 && r <= 1.5)) {
            const isSaltSide = x <= cx;
            const h = hash01(x, y, z, 83);
            const col = isSaltSide
              ? h > 0.45 ? 0xf2eee2 : 0xdfd8c8
              : h > 0.55 ? 0xb8361c : h > 0.25 ? 0xc96828 : 0x9c2814;
            g.set(x, y, z, col, 1);
          }
        } else if (y === 9 && r <= 4.5) {
          g.set(x, y, z, brightBrass, 'hammered_brass');
        }
      }
    }
  }
}

function buildKumisPitcher(g, isLod1, brass, brightBrass) {
  const cx = 61;
  const cz = 18;
  const stoneware = paint('plaster', 0x8f7d68);
  const darkStoneware = paint('plaster', 0x6f5f4e);
  const glazedShoulder = paint('glaze', 0x9b866d);
  const leather = paint('fur', 0x4a2c1b);

  // Lower stoneware body & foot ring (y = 5..17)
  lathe(
    g,
    cx,
    cz,
    [
      [5, 6.2],
      [6, 6.6],
      [8, 7.9],
      [11, 8.7],
      [14, 8.6],
      [17, 7.6],
    ],
    stoneware,
    1
  );

  // Glazed tapered upper shoulder and neck (y = 18..31)
  lathe(
    g,
    cx,
    cz,
    [
      [18, 7.1],
      [21, 5.5],
      [24, 4.5],
      [27, 4.5],
      [29, 4.9],
      [31, 5.4],
    ],
    glazedShoulder,
    'glazed_ceramic'
  );

  // Dark foot-ring shadow trim
  lathe(g, cx, cz, [[5, 6.3], [6, 6.4]], darkStoneware, 1);

  // Two leather bands wrapping the belly (y = 11..13) and neck base (y = 22..24)
  lathe(g, cx, cz, [[11, 9.2], [12, 9.3], [13, 9.2]], leather, 1);
  lathe(g, cx, cz, [[22, 5.6], [23, 5.4], [24, 5.2]], leather, 1);

  // Brass clasp rivets & leather band stitching (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      g.set(Math.round(cx + Math.cos(a) * 9.3), 12, Math.round(cz + Math.sin(a) * 9.3), i % 3 === 0 ? brightBrass : 0x734b30, i % 3 === 0 ? 'hammered_brass' : 1);
    }
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      g.set(Math.round(cx + Math.cos(a) * 5.5), 23, Math.round(cz + Math.sin(a) * 5.5), i % 2 === 0 ? brightBrass : 0x734b30, i % 2 === 0 ? 'hammered_brass' : 1);
    }
  }

  // Pinched pouring spout facing -X toward the roast
  strand(
    g,
    [
      [cx - 4, 29, cz],
      [cx - 6, 30, cz],
      [cx - 7, 31, cz],
    ],
    glazedShoulder,
    1.4,
    'glazed_ceramic'
  );

  // Hollow neck interior and creamy kumis milk-wine rim
  for (let y = 26; y <= 32; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 7; x <= cx + 5; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        const inSpoutChannel = x <= cx - 3 && x >= cx - 7 && Math.abs(z - cz) <= 1 && y >= 30;
        if (r <= 3.3 || inSpoutChannel) {
          g.clear(x, y, z);
          if (y === 26 || y === 27) {
            if (r <= 3.3) {
              g.set(x, y, z, (x + z) % 2 === 0 ? 0xf5f0e0 : 0xe9e0ca, 'glazed_ceramic');
            }
          }
        }
      }
    }
  }

  // Creamy milk-wine foam/drip ring along the lip (y = 31)
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 4.4);
    const rz = Math.round(cz + Math.sin(a) * 4.4);
    g.set(rx, 31, rz, i % 3 === 0 ? 0xf8f5ea : 0xede5d0, 'glazed_ceramic');
  }
  // Spout lip cream highlight
  g.set(cx - 7, 31, cz, 0xf8f5ea, 'glazed_ceramic');

  // Curved stoneware & leather-wrapped handle on +X side
  strand(
    g,
    [
      [cx + 4, 28, cz],
      [cx + 8, 27, cz],
      [cx + 10, 23, cz],
      [cx + 10, 17, cz],
      [cx + 8, 13, cz],
    ],
    stoneware,
    1.1,
    1
  );
  // Leather wrap grip on mid-handle
  g.box(cx + 9, 19, cz - 1, cx + 11, 22, cz + 1, leather, 1);
  if (!isLod1) {
    g.set(cx + 11, 20, cz, brass, 'hammered_brass');
    g.set(cx + 11, 21, cz, brightBrass, 'hammered_brass');
  }
}

function buildKumisBowls(g, isLod1, brass) {
  const bowls = [
    { cx: 55, cz: 39, woodBase: 0x7c4b29 },
    { cx: 65, cz: 42, woodBase: 0x8a5632 },
  ];

  for (let bi = 0; bi < bowls.length; bi += 1) {
    const { cx, cz, woodBase } = bowls[bi];
    const bowlWood = paint('timber', woodBase);

    // Turned-wood exterior with carved foot ring
    lathe(
      g,
      cx,
      cz,
      [
        [5, 3.0],
        [6, 4.3],
        [8, 5.2],
        [10, 5.6],
        [11, 5.6],
      ],
      bowlWood,
      1
    );

    // Hollow interior and fill with pale creamy kumis
    for (let y = 7; y <= 11; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        for (let x = cx - 6; x <= cx + 6; x += 1) {
          const r = Math.hypot(x - cx, z - cz);
          const innerR = y <= 7 ? 3.2 : y <= 8 ? 3.8 : 4.2;
          if (r <= innerR) {
            g.clear(x, y, z);
            if (y <= 9) {
              const h = hash01(x, y, z, 151 + bi * 13);
              const col = y === 9
                ? (r < 1.6 || h > 0.72 ? 0xfaf7ec : h > 0.35 ? 0xf3ede0 : 0xe8dfc8)
                : 0xeae2ce;
              g.set(x, y, z, col, 'glazed_ceramic');
            }
          } else if (y === 11 && r <= 5.7 && r >= 4.4) {
            // Subtle hammered-brass rim band on turned-wood bowl
            if (!isLod1 || (x + z) % 2 === 0) {
              g.set(x, y, z, brass, 'hammered_brass');
            }
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(80, 36, 58, VS);

  const wood = paint('timber', 0x6c4024);
  const darkWood = paint('timber', 0x4f2d18);
  const brass = paint('metal', 0xc4943e);
  const brightBrass = 0xe3bc64;

  buildTray(g, isLod1, wood, darkWood, brass, brightBrass);
  buildRoastLamb(g, isLod1);
  buildCharredOnions(g, isLod1);
  buildFlatbreadWedges(g, isLod1);
  buildSpiceDish(g, isLod1, brass, brightBrass);
  buildKumisPitcher(g, isLod1, brass, brightBrass);
  buildKumisBowls(g, isLod1, brass);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
