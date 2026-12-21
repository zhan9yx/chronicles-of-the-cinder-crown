/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_spiced_mulled_wine_pewter_cup.js
 * Spiced Mulled Wine Pewter Cup: turned walnut coaster grounded at gy = 0 beneath a
 * hammered pewter tankard-goblet with embossed brass waist rings and curved scroll handle;
 * filled with deep ruby-garnet mulled red wine, a clove-studded floating orange wheel,
 * a curled cinnamon stick leaning against the lip, and a dark star anise on top.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_spiced_mulled_wine_pewter_cup';

export const spec = Object.freeze({
  id: entryId,
  name: '香料热红酒锡杯',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 1, style: 'single_cup' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cup', 'mug', 'tankard', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.16, 0.17, 0.14]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.16, 0.17, 0.14]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 61) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildWalnutCoaster(g, cx, cz) {
  const walnut = paint('timber', 0x5c361e);
  const darkWalnut = paint('timber', 0x422412);

  // Strictly flat grounded turned walnut coaster at gy = 0..2 (bufMinY = 0)
  lathe(g, cx, cz, [[0, 10.4], [1, 10.9], [2, 10.8]], walnut, 1);

  // Shallow recessed coaster seat on y = 2 so the pewter pedestal sits snugly
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    for (let x = cx - 11; x <= cx + 11; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 8.4) {
        g.clear(x, 2, z);
        g.set(x, 1, z, darkWalnut(x, 1, z), 1);
      } else if (r >= 9.6 && r <= 10.9) {
        g.set(x, 2, z, darkWalnut(x, 2, z), 1);
      }
    }
  }
}

function buildPewterTankard(g, isLod1, cx, cz) {
  const pewter = paint('metal', 0x8c939e);
  const darkPewter = paint('metal', 0x676d78);
  const brightPewter = paint('metal', 0xb3bac6);
  const brass = paint('metal', 0xd1a044);
  const brightBrass = 0xebc872;

  const pewterColor = (x, y, z) => {
    if (y <= 5) return darkPewter(x, y, z);
    if (y >= 20) return brightPewter(x, y, z);
    if (!isLod1) {
      const h = hash01(x, y, z, 23);
      if (h > 0.86) return 0xb8c0cc;
      if (h < 0.14) return 0x606670;
    }
    return pewter(x, y, z);
  };

  // Pedestal foot & tulip tankard-goblet silhouette (y = 2..22)
  lathe(
    g,
    cx,
    cz,
    [
      [2, 7.6],
      [3, 7.2],
      [4, 5.4],
      [5, 4.9],
      [6, 5.7],
      [7, 6.7],
      [9, 8.0],
      [12, 8.6],
      [15, 8.5],
      [18, 8.5],
      [20, 8.9],
      [21, 9.3],
      [22, 9.5],
    ],
    pewterColor,
    'hammered_pewter'
  );

  // Embossed brass collar & waist rings (y = 6, 11..12, 18..19)
  lathe(g, cx, cz, [[6, 5.9]], brass, 'hammered_pewter');
  lathe(g, cx, cz, [[11, 8.9], [12, 9.0]], brass, 'hammered_pewter');
  lathe(g, cx, cz, [[18, 8.8], [19, 8.9]], brass, 'hammered_pewter');

  // Fine bright brass rim beading & waist-band studs (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      g.set(Math.round(cx + Math.cos(a) * 9.1), 11, Math.round(cz + Math.sin(a) * 9.1), brightBrass, 'hammered_pewter');
      g.set(Math.round(cx + Math.cos(a) * 9.0), 19, Math.round(cz + Math.sin(a) * 9.0), brightBrass, 'hammered_pewter');
      if (i % 2 === 0) {
        g.set(Math.round(cx + Math.cos(a) * 9.5), 22, Math.round(cz + Math.sin(a) * 9.5), brightBrass, 'hammered_pewter');
      }
    }
  }

  // Deep dry hollow interior of the goblet (y = 9..23, closed floor at y = 8)
  for (let y = 9; y <= 23; y += 1) {
    const innerR = y <= 11 ? 5.6 : y <= 20 ? 7.0 : y === 21 ? 7.5 : 8.0;
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      for (let x = cx - 10; x <= cx + 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= innerR) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Curved pewter scroll handle on +X side (x = 20..26, y = 8..22, z = cz)
  strand(
    g,
    [
      [cx + 8, 20.5, cz],
      [cx + 11.5, 21.0, cz],
      [cx + 13.5, 19.0, cz],
      [cx + 14.0, 15.0, cz],
      [cx + 12.8, 11.0, cz],
      [cx + 10.5, 9.2, cz],
      [cx + 8.0, 9.8, cz],
    ],
    pewter,
    1.15,
    'hammered_pewter'
  );

  // Lower scroll volute curl and brass thumb-rest finial
  g.ellipsoid(cx + 10.5, 8.6, cz, 1.2, 1.0, 1.2, darkPewter, 'hammered_pewter');
  g.ellipsoid(cx + 10.2, 22.0, cz, 1.2, 1.0, 1.2, brass, 'hammered_pewter');
  if (!isLod1) {
    g.set(cx + 10, 23, cz, brightBrass, 'hammered_pewter');
    g.set(cx + 14, 15, cz, brightBrass, 'hammered_pewter');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(28, 30, 26, VS);
  const cx = 12;
  const cz = 13;

  buildWalnutCoaster(g, cx, cz);
  buildPewterTankard(g, isLod1, cx, cz);
  // 100% dry hollow pewter goblet (zero baked mulled wine or floating garnishes)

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c6_feast_spiced_mulled_wine_pewter_cup_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 0.926,
    "floorY": 0.031,
    "rimY": 0.148,
    "innerBoundsM": {
      "min": [
        -0.056,
        0.031,
        -0.045
      ],
      "max": [
        0.056,
        0.148,
        0.045
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.148,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.038
    },
    "pourPort": {
      "localPos": [
        0.05,
        0.148,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.016
    }
  }),
]);
