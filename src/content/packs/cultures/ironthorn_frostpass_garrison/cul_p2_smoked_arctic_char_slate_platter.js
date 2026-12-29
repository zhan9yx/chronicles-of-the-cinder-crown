/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/cul_p2_smoked_arctic_char_slate_platter.js
 * Ironthorn Frostpass Smoked Arctic Char Slate Platter: chiseled dark-blue-grey frost-slate
 * slab grounded on blackened-iron corner grips at gy = 0 with riveted iron end handles;
 * thick wood-smoked crimson-coral Arctic char fillet scored into overlapping slabs with
 * glossy smoky amber glaze, dark-blue juniper berries, pine needles, pickled pearl onions,
 * coarse rye-crisp wafers, and a small pewter pot of horseradish-mustard cream.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_dish_smoked_arctic_char_slate_platter';

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘熏红点鲑石板盘',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 4, style: 'chilled_platter' }),
});

export const furnishingMeta = Object.freeze({
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'horseradish_mustard_cream',
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'pewter_mustard_pot',
      closedShell: true,
      initialMass: 0,
      initialVolumeLiters: 0,
      defaultRecipe: 'horseradish_mustard_cream',
    }),
  ]),
  interactionSockets: Object.freeze([]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.09, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.09, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 89) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildSlatePlatter(g, isLod1) {
  const slate = paint('ashlar', 0x3b4452);
  const darkSlate = paint('ashlar', 0x2c333f);
  const iron = paint('metal', 0x2a2d36);
  const gunmetal = paint('metal', 0x424754);
  const rivetSteel = 0x676f80;

  // Chiseled dark-blue-grey frost-slate slab (gy = 0..3, strictly flat at gy = 0)
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 6; z <= 41; z += 1) {
      for (let x = 6; x <= 63; x += 1) {
        // Subtle chiseled rock bevel on perimeter
        const onEdge = x <= 7 || x >= 62 || z <= 7 || z >= 40;
        if (y === 0 && onEdge) continue;
        if (y >= 2 && onEdge && hash01(x, y, z, 17) > 0.72) continue;
        const h = hash01(x, y, z, 23);
        let col = y <= 1 ? darkSlate(x, y, z) : slate(x, y, z);
        if (y === 3 && h > 0.91) col = 0x556070;
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Four grounded blackened-iron corner grips at gy = 0..4 (bufMinY = 0)
  const grips = [
    [5, 11, 5, 10],
    [58, 64, 5, 10],
    [5, 11, 37, 42],
    [58, 64, 37, 42],
  ];
  for (const [x0, x1, z0, z1] of grips) {
    g.box(x0, 0, z0, x1, 3, z1, iron, 'iron');
    // Raised iron corner lip clamping the slate
    const lx0 = x0 < 35 ? x0 : x1 - 2;
    const lx1 = x0 < 35 ? x0 + 2 : x1;
    const lz0 = z0 < 24 ? z0 : z1 - 2;
    const lz1 = z0 < 24 ? z0 + 2 : z1;
    g.box(lx0, 4, lz0, lx1, 4, lz1, gunmetal, 'iron');
  }

  // Twin blackened-iron riveted end handles on -X and +X ends
  for (const side of [-1, 1]) {
    const plateX = side < 0 ? 6 : 63;
    const armX = side < 0 ? 3 : 66;
    const gripX = side < 0 ? 1 : 68;

    // Mounting strap bolted onto slate ends
    g.box(
      Math.min(plateX, plateX - side * 2),
      3,
      16,
      Math.max(plateX, plateX - side * 2),
      4,
      31,
      gunmetal,
      'iron'
    );

    // Forged arched bar handle
    strand(
      g,
      [
        [plateX, 4, 18],
        [armX, 5, 18],
        [gripX, 5.5, 20],
        [gripX, 5.5, 27],
        [armX, 5, 29],
        [plateX, 4, 29],
      ],
      iron,
      0.85,
      'iron'
    );

    if (!isLod1) {
      for (const rz of [18, 23, 29]) {
        g.set(plateX - side, 5, rz, rivetSteel, 'iron');
      }
    }
  }
}

function buildSmokedArcticChar(g, isLod1) {
  // 6 thick overlapping wood-smoked crimson-coral Arctic char slabs (x = 13..49, z = 13..31, y = 4..10)
  const slabs = [
    { x0: 13, x1: 20, z0: 15, z1: 30, topY: 9 },
    { x0: 19, x1: 26, z0: 14, z1: 30, topY: 10 },
    { x0: 25, x1: 32, z0: 14, z1: 30, topY: 10 },
    { x0: 31, x1: 38, z0: 15, z1: 29, topY: 9 },
    { x0: 37, x1: 43, z0: 16, z1: 28, topY: 8 },
    { x0: 42, x1: 49, z0: 18, z1: 27, topY: 7 },
  ];

  for (let si = 0; si < slabs.length; si += 1) {
    const s = slabs[si];
    const cz = (s.z0 + s.z1) / 2;
    const halfZ = (s.z1 - s.z0) / 2;
    for (let x = s.x0; x <= s.x1; x += 1) {
      const u = (x - s.x0) / Math.max(1, s.x1 - s.x0);
      for (let z = s.z0; z <= s.z1; z += 1) {
        const dz = (z - cz) / halfZ;
        const arch = Math.sqrt(Math.max(0, 1 - dz * dz * 0.82));
        const hMax = Math.max(5, Math.round(4 + (s.topY - 4) * arch));
        // Slight score crevice between overlapping slabs
        const isGap = x === s.x0 && si > 0;
        const colTop = isGap ? hMax - 1 : hMax;

        for (let y = 4; y <= colTop; y += 1) {
          // Dark wood-smoked silvery skin layer on bottom (y = 4)
          if (y === 4) {
            g.set(x, y, z, (x + z) % 2 === 0 ? 0x353a42 : 0x4b535e, 'scale');
            continue;
          }

          const rnd = hash01(x, y, z, 41 + si * 7);
          // Glossy smoky amber-crimson glaze on top surface of each slab
          if (y === colTop && !isGap) {
            let glazeCol = 0xc44820;
            if (rnd > 0.72) glazeCol = 0xdb6628;
            else if (rnd < 0.25) glazeCol = 0x912c14;
            else if (Math.abs(dz) > 0.75) glazeCol = 0x732312;
            g.set(x, y, z, glazeCol, 'glaze');
            continue;
          }

          // Rich crimson-coral Arctic char flesh with pale-peach fat striations
          const stripe = (x + Math.round(z * 0.7) + y) % 4 === 0;
          let fleshCol = 0xdb4e37;
          if (stripe) fleshCol = rnd > 0.5 ? 0xf2a182 : 0xf5baa0;
          else if (rnd > 0.6) fleshCol = 0xe86448;
          else if (rnd < 0.25) fleshCol = 0xc23c29;
          g.set(x, y, z, fleshCol, 'plaster');
        }

        // Fine cracked pepper & herb flecks atop glaze (LOD0 only)
        if (!isLod1 && !isGap && u > 0.15 && u < 0.85 && Math.abs(dz) < 0.65) {
          const fh = hash01(x, colTop + 1, z, 103 + si * 5);
          if (fh > 0.88) {
            g.set(x, colTop + 1, z, fh > 0.94 ? 0x3b7a32 : 0x29211d, 'foliage');
          }
        }
      }
    }
  }
}

function buildGarnishesAndSides(g, isLod1) {
  // Northern pine needle sprays tucked around the char fillet
  const pineSprays = [
    [[12, 4.5, 13], [16, 4.5, 11], [21, 4.5, 10]],
    [[11, 4.5, 29], [14, 4.5, 32], [18, 4.5, 34]],
    [[45, 4.5, 15], [49, 4.5, 12], [52, 4.5, 10]],
    [[47, 4.5, 27], [51, 4.5, 29], [55, 4.5, 31]],
  ];
  for (let i = 0; i < pineSprays.length; i += 1) {
    const pts = pineSprays[i];
    strand(g, pts, 0x2c5433, 0, 'foliage');
    for (const [px, py, pz] of pts) {
      const rx = Math.round(px);
      const ry = Math.round(py);
      const rz = Math.round(pz);
      g.set(rx + 1, ry, rz - 1, 0x3d6e45, 'foliage');
      g.set(rx - 1, ry, rz + 1, 0x204026, 'foliage');
      if (!isLod1) {
        g.set(rx, ry + 1, rz, 0x4b8254, 'foliage');
      }
    }
  }

  // Dark-blue frosted juniper berries (full scatter in LOD0, simplified in LOD1)
  const berries = isLod1
    ? [
        [15, 5, 12],
        [48, 5, 14],
        [28, 10, 22],
      ]
    : [
        [15, 5, 12],
        [18, 5, 11],
        [24, 5, 11],
        [46, 5, 14],
        [50, 5, 12],
        [23, 11, 20],
        [29, 11, 22],
        [35, 10, 21],
        [41, 9, 23],
        [50, 5, 28],
        [15, 5, 32],
      ];
  for (const [jx, jy, jz] of berries) {
    g.set(jx, jy, jz, 0x2e3b5c, 'foliage');
    g.set(jx + 1, jy, jz, 0x455780, 'foliage');
    if (!isLod1) {
      g.set(jx, jy + 1, jz, 0x6b7fa8, 'foliage');
    }
  }

  // Pickled rosy pearl onions along front-left of slate (x = 14..28, z = 34..39)
  const onions = [
    [15, 5, 36],
    [19, 5, 38],
    [23, 5, 35],
    [27, 5, 37],
    [21, 5.5, 36],
  ];
  for (const [ox, oy, oz] of onions) {
    g.ellipsoid(
      ox,
      oy,
      oz,
      1.7,
      1.4,
      1.6,
      (x, y, z) => (y >= 6 ? 0xf5e8ee : (x + z) % 2 === 0 ? 0xd9a8bc : 0xb36d89),
      'plaster'
    );
  }

  // Coarse Nordic rye-crisp wafers stacked along front-right (x = 32..51, z = 33..40)
  const wafers = [
    { x0: 32, z0: 34, y: 4, w: 8, d: 6 },
    { x0: 37, z0: 33, y: 5, w: 8, d: 6 },
    { x0: 42, z0: 34, y: 4, w: 8, d: 6 },
    { x0: 45, z0: 33, y: 5, w: 7, d: 6 },
  ];
  for (let wi = 0; wi < wafers.length; wi += 1) {
    const w = wafers[wi];
    for (let z = w.z0; z < w.z0 + w.d; z += 1) {
      for (let x = w.x0; x < w.x0 + w.w; x += 1) {
        const h = hash01(x, w.y, z, 139 + wi * 7);
        const dimple = (x - w.x0) % 2 === 1 && (z - w.z0) % 2 === 1;
        let col = dimple ? 0x52341d : h > 0.5 ? 0x7d5535 : 0x6b462a;
        if (!isLod1 && !dimple && h > 0.88) col = 0xc9b082;
        g.set(x, w.y, z, col, 'plaster');
      }
    }
  }
}

function buildPewterMustardPot(g, isLod1) {
  const cx = 56;
  const cz = 19;
  const pewter = paint('metal', 0x8a929e);
  const brightPewter = 0xb4bcc8;

  // Lathed small hammered pewter pot for horseradish-mustard cream
  lathe(
    g,
    cx,
    cz,
    [
      [4, 3.6],
      [5, 4.6],
      [7, 5.0],
      [9, 4.9],
      [10, 5.2],
    ],
    pewter,
    'iron'
  );

  // Small forged pewter thumb-handle loop on +X side
  strand(
    g,
    [
      [cx + 5, 9, cz],
      [cx + 7, 9, cz],
      [cx + 7, 6, cz],
      [cx + 5, 6, cz],
    ],
    pewter,
    0.55,
    'iron'
  );

  // Rule #9: keep pewter mustard pot cavity 100% dry hollow (no baked static cream fill)
  for (let y = 6; y <= 11; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 3.7) {
          g.clear(x, y, z);
        } else if (y === 10 && r <= 5.3) {
          g.set(x, y, z, brightPewter, 'metal');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(70, 16, 48, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  buildSlatePlatter(g, isLod1);
  buildSmokedArcticChar(g, isLod1);
  buildGarnishesAndSides(g, isLod1);
  buildPewterMustardPot(g, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
