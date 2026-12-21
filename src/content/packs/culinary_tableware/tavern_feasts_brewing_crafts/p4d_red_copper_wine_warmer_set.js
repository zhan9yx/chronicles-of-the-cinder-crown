/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_red_copper_wine_warmer_set.js
 * Session 5 Phase 4 (Wave P4F28 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_red_copper_wine_warmer_set` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Red Copper Wine Warmer Set (红铜温酒器组):
 * - Lacquered cedar rectangular serving tray strictly grounded at y = 0
 *   (`glazed_ceramic`), holding a cylindrical hammered red-copper hot-water
 *   jacket basin with riveted brass hoops and side ring-pulls (`metallic_forged`),
 *   a slender-necked red-copper wine flask (`zhi-hu`) with S-curved spout, high
 *   arched handle, and brass-knobbed lid nested inside the shimmering warm water
 *   bath (`translucent_crystal`), paired with two matching small red-copper
 *   drinking cups filled with warm amber rice wine and subtle rising steam wisps.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_red_copper_wine_warmer_set';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 52;
const GRID_D = 42;
const BASIN_CX = 20;
const BASIN_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红铜温酒器组',
  category: 'small_prop',
  subCategory: 'tavern_beverage_warmer',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.105 }),
  serving: Object.freeze({ portions: 2, style: 'copper_wine_warmer_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'wine_warmer', 'copper', 'flask', 'cups', 'tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.24, 0.18]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.24, 0.18]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              const score = dy === 0 ? (2 - oy) : (oy + 1);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the lacquered cedar rectangular serving tray strictly grounded at
 * gy = 0 (`glazed_ceramic`).
 */
function buildLacqueredCedarTray(g, pal) {
  const cx = 29;
  const cz = 21;

  for (let y = 0; y <= 3; y += 1) {
    const hx = y === 0 ? 25.2 : 26.0;
    const hz = y === 0 ? 15.6 : 16.4;
    for (let z = 3; z <= GRID_D - 4; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const d = roundedRectSDF(x, z, cx, cz, hx, hz, 3.0);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 3 && !isRim) continue;

        let col = pal.lacquerMid(x, y, z);
        if (y === 0) col = pal.lacquerDark(x, y, z);
        else if (y === 3 && d >= -0.9) col = pal.lacquerBright(x, y, z);
        else if (y === 2 && d >= -2.8 && d < -1.8) col = pal.lacquerGold(x, y, z);
        else if ((z + Math.floor(Math.sin(x * 0.14) * 1.5)) % 4 === 0) col = pal.lacquerDark(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Computes outer radius of the slender-necked copper wine flask (`zhi-hu`) at
 * height gy.
 */
function flaskProfile(gy) {
  if (gy < 5 || gy > 46) return 0;
  if (gy <= 18) {
    const t = (gy - 5) / 13;
    return 5.6 + Math.sin(t * Math.PI * 0.65) * 1.9;
  }
  if (gy <= 30) {
    const t = (gy - 18) / 12;
    return 7.3 - t * 4.2;
  }
  if (gy <= 36) return 3.1 + ((gy - 30) / 6) * 0.6;
  if (gy <= 39) return 3.7 + ((gy - 36) / 3) * 1.1;
  if (gy <= 43) {
    const t = (gy - 39) / 4;
    return Math.max(1.2, 4.4 * Math.cos(t * Math.PI * 0.45));
  }
  return gy <= 45 ? 1.5 : 0.9;
}

/**
 * Stamps the cylindrical hammered red-copper hot-water jacket basin with riveted
 * brass rings (`metallic_forged`), the shimmering warm water bath ring
 * (`translucent_crystal`), and the nested slender-necked copper wine flask
 * (`zhi-hu`, `metallic_forged`).
 */
function buildCopperBasinAndWineFlask(g, pal) {
  // 1. Cylindrical hammered red-copper hot-water jacket basin & water bath ring (gy = 3..23)
  for (let y = 3; y <= 23; y += 1) {
    const isBrassRing = (y >= 7 && y <= 9) || (y >= 19 && y <= 21);
    const rOut = 11.2 + (isBrassRing ? 0.5 : 0);
    const rIn = y <= 4 ? -1 : 9.8;

    for (let z = BASIN_CZ - 13; z <= BASIN_CZ + 13; z += 1) {
      for (let x = BASIN_CX - 13; x <= BASIN_CX + 13; x += 1) {
        const dx = x - BASIN_CX;
        const dz = z - BASIN_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          if (isBrassRing && r >= 10.6) {
            const isRivet = (y === 8 || y === 20) && Math.abs(Math.sin(ang * 4)) < 0.14;
            const col = isRivet
              ? pal.brassBright(x, y, z)
              : (y === 9 || y === 21 ? pal.brassMid(x, y, z) : pal.brassDark(x, y, z));
            g.set(x, y, z, col, 'metallic_forged');
          } else {
            // Arched charcoal warming firebox openings at gy = 4..6 (front, back, and sides)
            const inFrontVent = y >= 4 && y <= 6 && dz >= 8 && Math.abs(dx) <= (y === 6 ? 2 : 3);
            const inBackVent = y >= 4 && y <= 6 && dz <= -8 && Math.abs(dx) <= (y === 6 ? 2 : 3);
            const inSideVent = y >= 4 && y <= 5 && Math.abs(dx) >= 8 && Math.abs(dz) <= 2;
            if (inFrontVent || inBackVent || inSideVent) {
              const emberCore = y === 4 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
              const emberCol = emberCore ? 0xffcf52 : (y === 5 ? 0xff6e1a : 0xd93818);
              g.set(x, y, z, emberCol, 'emissive_glow');
            } else {
              const dimple = hash3D(x, y, z, 23);
              let col = dimple > 0.52 ? pal.copperMid(x, y, z) : pal.copperDark(x, y, z);
              if (y === 23 || dimple > 0.82) col = pal.copperBright(x, y, z);
              g.set(x, y, z, col, 'metallic_forged');
            }
          }
        // Dry hollow copper warming basin (zero baked static water; runtime fluidContainers)
        }
      }
    }
  }

  // Dual brass ring-pulls mounted on the -Z and +Z sides of the copper basin
  for (const side of [-1, 1]) {
    const rz = BASIN_CZ + side * 12;
    for (let y = 13; y <= 17; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const isRing = Math.abs(dx) === 2 || y === 13 || y === 17;
        if (!isRing) continue;
        g.set(BASIN_CX + dx, y, rz, y >= 16 ? pal.brassBright(BASIN_CX + dx, y, rz) : pal.brassMid(BASIN_CX + dx, y, rz), 'metallic_forged');
      }
    }
  }

  // 2. Nested slender-necked hammered red-copper wine flask (`zhi-hu`, gy = 5..46)
  for (let y = 5; y <= 46; y += 1) {
    const rOut = flaskProfile(y);
    if (rOut <= 0) continue;
    for (let z = BASIN_CZ - 9; z <= BASIN_CZ + 9; z += 1) {
      for (let x = BASIN_CX - 9; x <= BASIN_CX + 9; x += 1) {
        const r = Math.hypot(x - BASIN_CX, z - BASIN_CZ);
        if (r > rOut) continue;

        let col;
        if (y === 31 || y === 32 || y >= 43) {
          // Brass neck collar ring & turned brass lid finial knob
          col = y >= 45 || y === 32 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
        } else if (y === 39) {
          col = pal.copperBright(x, y, z);
        } else {
          const dimple = hash3D(x, y, z, 47);
          col = dimple > 0.6 ? pal.copperBright(x, y, z) : (dimple < 0.25 ? pal.copperDark(x, y, z) : pal.copperMid(x, y, z));
        }
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // High S-curved slender copper pouring spout extending toward +X (gy = 23..39)
  strand(
    g,
    [
      [BASIN_CX + 6, 24, BASIN_CZ],
      [BASIN_CX + 10, 27, BASIN_CZ],
      [BASIN_CX + 12, 33, BASIN_CZ],
      [BASIN_CX + 14, 39, BASIN_CZ],
    ],
    (x, y, z) => (y >= 36 ? pal.brassBright(x, y, z) : pal.copperBright(x, y, z)),
    0,
    'metallic_forged'
  );

  // Tall graceful arched copper loop handle on -X side (gy = 24..38)
  strand(
    g,
    [
      [BASIN_CX - 4, 37, BASIN_CZ],
      [BASIN_CX - 10, 38, BASIN_CZ],
      [BASIN_CX - 13, 33, BASIN_CZ],
      [BASIN_CX - 11, 27, BASIN_CZ],
      [BASIN_CX - 6, 24, BASIN_CZ],
    ],
    (x, y, z) => (y >= 34 ? pal.copperBright(x, y, z) : pal.copperDark(x, y, z)),
    0,
    'metallic_forged'
  );
}

/**
 * Stamps two matching small hammered red-copper drinking cups (`metallic_forged`)
 * filled with warm amber rice wine (`translucent_crystal`), plus continuous
 * rising translucent steam wisps from the warm water bath and front cup.
 */
function buildCopperCupsAndSteam(g, pal) {
  const cups = [
    { cx: 42, cz: 14 },
    { cx: 45, cz: 27 },
  ];

  for (const c of cups) {
    for (let y = 3; y <= 12; y += 1) {
      const t = (y - 3) / 9;
      const rOut = y <= 4 ? 3.8 : (4.3 + t * 1.4);
      const rIn = y <= 5 ? -1 : rOut - 1.15;

      for (let z = c.cz - 7; z <= c.cz + 7; z += 1) {
        for (let x = c.cx - 7; x <= c.cx + 7; x += 1) {
          const r = Math.hypot(x - c.cx, z - c.cz);
          if (r > rOut) continue;

          if (rIn < 0 || r >= rIn) {
            let col;
            if (y <= 4 || y === 12) {
              col = y === 12 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
            } else {
              col = hash3D(x, y, z, 61) > 0.5 ? pal.copperBright(x, y, z) : pal.copperMid(x, y, z);
            }
            g.set(x, y, z, col, 'metallic_forged');
          } else if (y >= 6 && y <= 10) {
            // Warm amber-gold rice wine inside the copper cups (`translucent_crystal`)
            const col = y >= 9 ? pal.wineGold(x, y, z) : pal.wineDeep(x, y, z);
            g.set(x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // Subtle continuous rising translucent steam wisps anchored to the hot-water bath & front cup
  const steamWisps = [
    [
      [BASIN_CX + 8, 22, BASIN_CZ - 3],
      [BASIN_CX + 9, 26, BASIN_CZ - 2],
      [BASIN_CX + 7, 30, BASIN_CZ - 3],
      [BASIN_CX + 8, 34, BASIN_CZ - 2],
    ],
    [
      [BASIN_CX - 7, 22, BASIN_CZ + 5],
      [BASIN_CX - 8, 26, BASIN_CZ + 4],
      [BASIN_CX - 6, 30, BASIN_CZ + 5],
      [BASIN_CX - 7, 33, BASIN_CZ + 4],
    ],
    [
      [45, 11, 27],
      [46, 14, 26],
      [44, 17, 27],
      [45, 20, 26],
    ],
  ];
  for (const pts of steamWisps) {
    strand(
      g,
      pts,
      (x, y, z) => (y >= 30 || (x > 35 && y >= 17) ? pal.steamTip(x, y, z) : pal.steamCore(x, y, z)),
      0,
      'translucent_crystal'
    );
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    lacquerDark: paint('glaze', 0x3b130f),
    lacquerMid: paint('glaze', 0x5e1f17),
    lacquerBright: paint('glaze', 0x802d20),
    lacquerGold: paint('glaze', 0xc99a3c),

    copperDark: paint('metal', 0x7d321c),
    copperMid: paint('metal', 0xb54e2e),
    copperBright: paint('metal', 0xe07048),

    brassDark: paint('metal', 0x8a641c),
    brassMid: paint('metal', 0xbd9134),
    brassBright: paint('metal', 0xe8c45e),

    waterDeep: paint('glaze', 0xa6d2de),
    waterSurface: paint('glaze', 0xdbf2fa),
    waterSheen: paint('glaze', 0xf5fcff),

    wineDeep: paint('glaze', 0xc78d1c),
    wineGold: paint('glaze', 0xebbd44),

    steamCore: paint('glaze', 0xe0f0f8),
    steamTip: paint('glaze', 0xffffff),
  };

  // 1. Lacquered cedar serving tray strictly grounded at gy = 0
  buildLacqueredCedarTray(g, pal);

  // 2. Hammered red-copper hot-water jacket basin, water bath ring & nested copper wine flask
  buildCopperBasinAndWineFlask(g, pal);

  // 3. Two matching small red-copper drinking cups & rising translucent steam wisps
  buildCopperCupsAndSteam(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.1325, y: 0, z: -0.085 }),
  max: Object.freeze({ x: 0.1325, y: 0.235, z: 0.085 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红铜温酒器组',
  nameEn: 'Red Copper Wine Warmer Set',
  lore: '深朱漆雪松木托盘稳贴桌面，盘上立着镶有双道铆钉黄铜箍与侧拉环的锤纹红铜圆筒温酒注碗，清澈热水浴环绕着一只修长鹅颈红铜执壶，旁配两只盛满琥珀暖酒的红铜小酒杯与袅袅热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'wine_warmer', 'copper', 'flask', 'cups', 'tray', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c7_tav_red_copper_wine_warmer_set_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.781,
    "floorY": 0.042,
    "rimY": 0.2,
    "innerBoundsM": {
      "min": [
        -0.095,
        0.042,
        -0.059
      ],
      "max": [
        0.095,
        0.2,
        0.059
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.2,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.05
    },
    "pourPort": {
      "localPos": [
        0.086,
        0.2,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.021
    }
  }),
]);
