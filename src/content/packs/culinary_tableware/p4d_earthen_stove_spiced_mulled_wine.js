/**
 * @file src/content/packs/culinary_tableware/p4d_earthen_stove_spiced_mulled_wine.js
 * Session 5 Phase 4 (Wave P4F22 / Seat neon04) standalone culinary tableware module:
 * `c5_cul_earthen_stove_spiced_mulled_wine` (pack_c2_culinary_tableware_feasts).
 *
 * Earthen Stove Spiced Mulled Wine (陶炉香料热红酒壶):
 * - Compact vented rustic terracotta charcoal tabletop brazier stove strictly
 *   grounded at y = 0 (`glazed_ceramic`) with glowing incandescent ember coals
 *   visible through the arched firebox and side vents (`emissive_rune`), topped
 *   with a glazed terracotta wine-warming kettle with curved spout and handle
 *   filled with ruby spiced mulled wine (`translucent_crystal`), cinnamon
 *   sticks, and orange slices, paired with a matching grounded tasting mug,
 *   tabletop spice garnish, and continuous rising translucent steam wisps.
 */

import { grid, paint, strand, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';

export const ASSET_ID = 'c5_cul_earthen_stove_spiced_mulled_wine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 44;
const GRID_D = 40;
const STOVE_CX = 19;
const STOVE_CZ = 20;
const CUP_CX = 41;
const CUP_CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '陶炉香料热红酒壶',
  category: 'small_prop',
  subCategory: 'tavern_beverage_warmer',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.168 }),
  serving: Object.freeze({ portions: 4, style: 'brazier_kettle_and_cup' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'mulled_wine', 'stove', 'kettle', 'spiced', 'cup', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.24, 0.2]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.24, 0.2]),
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
 * Stamps the compact vented terracotta charcoal tabletop brazier stove strictly
 * grounded at gy = 0 (`glazed_ceramic`) with glowing ember coals (`emissive_rune`)
 * visible through the arched front firebox and side air vents.
 */
function buildClayBrazierStove(g, pal) {
  for (let y = 0; y <= 14; y += 1) {
    const t = y / 14;
    const rOut = y <= 1 ? 10.6 : (10.8 + Math.sin(t * Math.PI) * 0.9);
    const rIn = y <= 2 ? -1 : 8.2;

    for (let z = STOVE_CZ - 13; z <= STOVE_CZ + 13; z += 1) {
      for (let x = STOVE_CX - 13; x <= STOVE_CX + 13; x += 1) {
        const dx = x - STOVE_CX;
        const dz = z - STOVE_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        if (r > rOut) continue;

        // Top kettle-support lugs at gy = 13..14 (3 raised ceramic rests)
        if (y >= 13) {
          const lugWave = Math.cos(ang * 3 + 0.5);
          if (r >= 8.4 && r <= rOut && lugWave > 0.45) {
            g.set(x, y, z, pal.clayDark(x, y, z), 'glazed_ceramic');
          }
          continue;
        }

        if (rIn < 0 || r >= rIn) {
          // Arched front firebox window (+Z side, gy = 3..9)
          const isFrontVent = dz > 3 && y >= 3 && y <= 9 && Math.hypot(dx / 3.4, (y - 3) / 6.2) <= 1.0;
          // Three side draft vent holes around upper stove belly (gy = 7..10)
          const isSideVent = dz <= 3 && y >= 7 && y <= 10 && Math.abs(Math.sin(ang * 3)) < 0.25;
          if (isFrontVent || isSideVent) continue;

          const isBand = y === 2 || y === 12;
          let col = pal.clayMid(x, y, z);
          if (y === 0 || isBand) col = pal.clayDark(x, y, z);
          else if (hash3D(x, y, z, 17) > 0.62) col = pal.clayLight(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 3 && y <= 10) {
          // Glowing charcoal ember mound inside the brazier (`emissive_rune`)
          const moundH = 9.8 - (r / 8.2) * 3.8 + hash3D(x, 0, z, 29) * 1.4;
          if (y <= moundH) {
            const n = hash3D(x, y, z, 37);
            let col;
            if (n > 0.72) col = pal.emberCore(x, y, z);
            else if (n > 0.35) col = pal.emberHot(x, y, z);
            else col = pal.emberGlow(x, y, z);
            g.set(x, y, z, col, 'emissive_rune');
          }
        }
      }
    }
  }
}

/**
 * Computes outer and inner radius of the glazed terracotta wine-warming kettle
 * pot at height gy.
 */
function kettleProfile(gy) {
  if (gy <= 14) return { rOut: 8.2, rIn: -1 };
  if (gy <= 21) {
    const t = (gy - 14) / 7;
    const rOut = 8.2 + Math.sin(t * Math.PI * 0.5) * 2.4;
    return { rOut, rIn: rOut - 1.45 };
  }
  if (gy <= 27) {
    const t = (gy - 21) / 6;
    const rOut = 10.6 - t * 3.6;
    return { rOut, rIn: rOut - 1.35 };
  }
  const rOut = 7.0 + (gy - 27) * 0.35;
  return { rOut, rIn: rOut - 1.25 };
}

/**
 * Stamps the glazed terracotta wine-warming kettle pot (`glazed_ceramic`) with
 * curved pouring spout, loop handle, ruby spiced mulled wine (`translucent_crystal`),
 * steeped cinnamon sticks, and orange slice garnish.
 */
function buildTerracottaWineKettle(g, pal) {
  // 1. Kettle body & brimming ruby spiced wine
  for (let y = 14; y <= 29; y += 1) {
    const { rOut, rIn } = kettleProfile(y);
    for (let z = STOVE_CZ - 12; z <= STOVE_CZ + 12; z += 1) {
      for (let x = STOVE_CX - 12; x <= STOVE_CX + 12; x += 1) {
        const r = Math.hypot(x - STOVE_CX, z - STOVE_CZ);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          let col;
          if (y === 28 || y === 29) {
            col = pal.kettleCream(x, y, z);
          } else if (y >= 24 && y <= 26) {
            // Decorative cream-ochre shoulder glaze band
            col = y === 25 ? pal.kettleCream(x, y, z) : pal.kettleGlaze(x, y, z);
          } else if (y <= 16) {
            col = pal.kettleDark(x, y, z);
          } else {
            col = hash3D(x, y, z, 43) > 0.55 ? pal.kettleGlaze(x, y, z) : pal.kettleMid(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 16 && y <= 27) {
          // Ruby spiced mulled wine filling the kettle (`translucent_crystal`)
          const col = y <= 21
            ? pal.wineDeep(x, y, z)
            : (y <= 25 ? pal.wineRuby(x, y, z) : pal.wineGloss(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Curved pouring spout extending toward +X (gy = 18..29)
  strand(
    g,
    [
      [STOVE_CX + 9, 19, STOVE_CZ],
      [STOVE_CX + 12, 22, STOVE_CZ],
      [STOVE_CX + 14, 26, STOVE_CZ],
      [STOVE_CX + 15, 29, STOVE_CZ],
    ],
    (x, y, z) => (y >= 27 ? pal.kettleCream(x, y, z) : pal.kettleGlaze(x, y, z)),
    1,
    'glazed_ceramic'
  );

  // 3. Curved side loop handle on -X side (gy = 17..27)
  strand(
    g,
    [
      [STOVE_CX - 8, 27, STOVE_CZ],
      [STOVE_CX - 13, 26, STOVE_CZ],
      [STOVE_CX - 15, 22, STOVE_CZ],
      [STOVE_CX - 13, 18, STOVE_CZ],
      [STOVE_CX - 9, 17, STOVE_CZ],
    ],
    (x, y, z) => (y >= 23 ? pal.kettleGlaze(x, y, z) : pal.kettleDark(x, y, z)),
    1,
    'glazed_ceramic'
  );

  // 4. Steeped rolled cinnamon sticks poking out of the mulled wine kettle mouth
  strand(
    g,
    [
      [STOVE_CX - 2, 26, STOVE_CZ - 1],
      [STOVE_CX - 4, 30, STOVE_CZ - 2],
      [STOVE_CX - 5, 33, STOVE_CZ - 3],
    ],
    (x, y, z) => ((x + y) % 2 === 0 ? pal.cinnamonMid(x, y, z) : pal.cinnamonDark(x, y, z)),
    0,
    'glazed_ceramic'
  );
  strand(
    g,
    [
      [STOVE_CX + 1, 26, STOVE_CZ + 2],
      [STOVE_CX + 3, 29, STOVE_CZ + 3],
      [STOVE_CX + 4, 32, STOVE_CZ + 4],
    ],
    (x, y, z) => ((x + y) % 2 === 0 ? pal.cinnamonDark(x, y, z) : pal.cinnamonMid(x, y, z)),
    0,
    'glazed_ceramic'
  );

  // 5. Bright orange wheel slice floating/wedged at the kettle mouth (gy = 26..30)
  for (let u = -3; u <= 3; u += 1) {
    for (let v = -3; v <= 3; v += 1) {
      const d = Math.hypot(u, v);
      if (d > 3.2) continue;
      const gx = STOVE_CX + 2 + u;
      const gy = 27 + Math.round(v * 0.55);
      const gz = STOVE_CZ - 2 + Math.round(v * 0.8);
      if (Math.hypot(gx - STOVE_CX, gz - STOVE_CZ) > 6.6) continue;
      let col = pal.orangePulp(gx, gy, gz);
      if (d >= 2.4) col = pal.orangeRind(gx, gy, gz);
      else if (d >= 1.9) col = pal.orangePith(gx, gy, gz);
      g.set(gx, gy, gz, col, 'glazed_ceramic');
    }
  }
}

/**
 * Stamps the matching grounded glazed terracotta tasting cup (`glazed_ceramic`)
 * filled with ruby spiced wine (`translucent_crystal`), tabletop cinnamon
 * sticks & orange half-slice, and continuous rising steam wisps.
 */
function buildTastingCupSpiceAndSteam(g, pal) {
  // 1. Matching glazed terracotta tasting cup strictly grounded at gy = 0..11
  for (let y = 0; y <= 11; y += 1) {
    const t = y / 11;
    const rOut = 4.6 + t * 1.25;
    const rIn = y <= 2 ? -1 : rOut - 1.25;
    for (let z = CUP_CZ - 7; z <= CUP_CZ + 7; z += 1) {
      for (let x = CUP_CX - 7; x <= CUP_CX + 7; x += 1) {
        const r = Math.hypot(x - CUP_CX, z - CUP_CZ);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          let col;
          if (y >= 10) col = pal.kettleCream(x, y, z);
          else if (y <= 2) col = pal.kettleDark(x, y, z);
          else col = pal.kettleMid(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 3 && y <= 9) {
          const col = y <= 6 ? pal.wineRuby(x, y, z) : pal.wineGloss(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Petite matching cup handle on +X side (gy = 3..9)
  strand(
    g,
    [
      [CUP_CX + 5, 9, CUP_CZ],
      [CUP_CX + 8, 8, CUP_CZ],
      [CUP_CX + 8, 4, CUP_CZ],
      [CUP_CX + 5, 3, CUP_CZ],
    ],
    (x, y, z) => pal.kettleGlaze(x, y, z),
    0,
    'glazed_ceramic'
  );

  // 2. Tabletop garnish grounded at gy = 0: two rolled cinnamon sticks & fresh orange slice
  strand(
    g,
    [
      [31, 0, 31],
      [35, 0, 33],
      [39, 0, 34],
    ],
    (x, y, z) => pal.cinnamonDark(x, y, z),
    0,
    'glazed_ceramic'
  );
  strand(
    g,
    [
      [31, 1, 31],
      [35, 1, 33],
      [39, 1, 34],
    ],
    (x, y, z) => pal.cinnamonMid(x, y, z),
    0,
    'glazed_ceramic'
  );
  strand(
    g,
    [
      [32, 0, 34],
      [37, 0, 32],
    ],
    (x, y, z) => pal.cinnamonMid(x, y, z),
    0,
    'glazed_ceramic'
  );

  // Fresh orange half-slice resting flat at gy = 0..1 beside the cup
  const ocx = 43;
  const ocz = 32;
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (dz < 0) continue;
      const d = Math.hypot(dx, dz);
      if (d > 3.8) continue;
      const gx = ocx + dx;
      const gz = ocz + dz;
      let col = pal.orangePulp(gx, 1, gz);
      if (d >= 3.0) col = pal.orangeRind(gx, 1, gz);
      else if (d >= 2.4) col = pal.orangePith(gx, 1, gz);
      g.set(gx, 0, gz, pal.orangeRind(gx, 0, gz), 'glazed_ceramic');
      g.set(gx, 1, gz, col, 'glazed_ceramic');
    }
  }

  // 3. Continuous rising translucent steam wisps from the kettle & tasting cup
  const steamWisps = [
    [
      [STOVE_CX, 28, STOVE_CZ],
      [STOVE_CX - 1, 32, STOVE_CZ + 1],
      [STOVE_CX + 1, 36, STOVE_CZ],
      [STOVE_CX, 40, STOVE_CZ + 1],
    ],
    [
      [CUP_CX, 10, CUP_CZ],
      [CUP_CX + 1, 13, CUP_CZ - 1],
      [CUP_CX - 1, 16, CUP_CZ],
      [CUP_CX, 19, CUP_CZ - 1],
    ],
  ];
  for (const pts of steamWisps) {
    strand(
      g,
      pts,
      (x, y, z) => (y >= 36 || (x > 30 && y >= 16) ? pal.steamTip(x, y, z) : pal.steamCore(x, y, z)),
      0,
      'translucent_crystal'
    );
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    clayDark: paint('ashlar', 0x6b3a24),
    clayMid: paint('ashlar', 0x995636),
    clayLight: paint('ashlar', 0xb8704b),

    emberCore: paint('glaze', 0xffd24d),
    emberHot: paint('glaze', 0xff7a1a),
    emberGlow: paint('glaze', 0xd6330d),

    kettleDark: paint('glaze', 0x6e2a1b),
    kettleMid: paint('glaze', 0x9c4026),
    kettleGlaze: paint('glaze', 0xc25c36),
    kettleCream: paint('glaze', 0xeddcc0),

    wineDeep: paint('glaze', 0x590915),
    wineRuby: paint('glaze', 0x8c1222),
    wineGloss: paint('glaze', 0xbd2438),

    cinnamonDark: paint('timber', 0x522a11),
    cinnamonMid: paint('timber', 0x7d4420),
    orangeRind: paint('glaze', 0xf07a13),
    orangePith: paint('plaster', 0xfaf2dc),
    orangePulp: paint('glaze', 0xffa829),

    steamCore: paint('glaze', 0xe3f1fa),
    steamTip: paint('glaze', 0xffffff),
  };

  // 1. Vented clay charcoal tabletop brazier stove grounded at gy = 0 with glowing embers
  buildClayBrazierStove(g, pal);

  // 2. Glazed terracotta wine-warming kettle with ruby mulled wine, cinnamon & orange
  buildTerracottaWineKettle(g, pal);

  // 3. Matching grounded tasting cup, tabletop spice garnish & rising translucent steam
  buildTastingCupSpiceAndSteam(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.09 }),
  max: Object.freeze({ x: 0.144, y: 0.246, z: 0.09 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '陶炉香料热红酒壶',
  nameEn: 'Earthen Stove Spiced Mulled Wine',
  lore: '带拱形炉门与通风孔的粗陶炭火小炉稳贴桌面，炉膛炭火炽热微燃，炉上坐着红褐釉陶温酒壶，壶内盛满宝石红香料热红酒并浸有肉桂卷与鲜橙片，旁配同款釉陶小杯与袅袅热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'mulled_wine', 'stove', 'kettle', 'spiced', 'cup', 'small_prop']),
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
    "id": "c5_cul_earthen_stove_spiced_mulled_wine_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 3.065,
    "floorY": 0.044,
    "rimY": 0.209,
    "innerBoundsM": {
      "min": [
        -0.102,
        0.044,
        -0.058
      ],
      "max": [
        0.102,
        0.209,
        0.058
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.209,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.049
    },
    "pourPort": {
      "localPos": [
        0.092,
        0.209,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.02
    }
  }),
]);
