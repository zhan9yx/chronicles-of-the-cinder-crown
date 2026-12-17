/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_air_dried_sausage_board.js
 * Session 5 Phase 4 - Wave P4F24 (Air-Dried Sausage Board).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_air_dried_sausage_board` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Rustic rectangular ashwood charcuterie board with rounded corners and an
 *   inset perimeter groove (`matte_voxel`), grounded strictly flush at y = 0
 *   across both LOD0 and LOD1.
 * - Two white-bloom-dusted cured air-dried salami sausages tied at their
 *   tapered ends with butcher's twine (one whole, one half-sliced exposing
 *   crimson-and-fat marbling), six overlapping diagonal cut salami slices with
 *   cured oil sheen (`translucent_crystal`), three bumpy pickled gherkins, a
 *   stoneware grainy mustard crock (`glazed_ceramic`) with a tiny wooden
 *   spreader, and a forged iron paring knife (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_air_dried_sausage_board';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 24;
const GRID_D = 44;
const CX = 33;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '风干香肠木盘',
  nameEn: 'Air-Dried Sausage Board',
  category: 'small_prop',
  subCategory: 'culinary_tavern_platter',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.024 }),
  serving: Object.freeze({ portions: 3, style: 'ashwood_sausage_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'charcuterie', 'sausage', 'salami', 'ashwood_board', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.09, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.09, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the rustic rectangular ashwood charcuterie board with rounded corners
 * and an inset top groove grounded strictly flush at gy = 0..3 across both
 * LOD0 and LOD1.
 */
function buildAshwoodBoard(g, pal, isLod1) {
  const halfW = 24;
  const halfD = 15;
  const cornerR = 3.6;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const cx = Math.max(0, Math.abs(dx) - (halfW - cornerR));
      const cz = Math.max(0, Math.abs(dz) - (halfD - cornerR));
      if (Math.hypot(cx, cz) > cornerR) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const isGroove =
        !isLod1 &&
        ((Math.abs(dx) === halfW - 3 && Math.abs(dz) <= halfD - 3) ||
          (Math.abs(dz) === halfD - 3 && Math.abs(dx) <= halfW - 3));

      for (let y = 0; y <= 3; y += 1) {
        if (y === 3 && isGroove) continue;
        if (!inBounds(x, y, z)) continue;
        const isEdge = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1;
        const grainStreak = ((dz + 18) % 6 === 0);
        let col;
        if (isEdge) {
          col = pal.ashEdge(x, y, z);
        } else if (y === 3) {
          col = grainStreak ? pal.ashGrain(x, y, z) : pal.ashTop(x, y, z);
        } else {
          col = pal.ashSide(x, y, z);
        }
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Builds two white-bloom-dusted cured air-dried salami sausages tied at their
 * ends with butcher's twine (`gy = 4..10`): one whole salami in back-left and
 * one half-sliced salami in front-left exposing a marbled crimson cut face.
 */
function buildAirDriedSausages(g, pal, isLod1) {
  const sausages = [
    // Whole cured salami tied at both ends
    { xStart: CX - 19, xEnd: CX + 2, zCenter: CZ - 8, yaw: 0.10, slicedEnd: false },
    // Half-sliced salami tied on left, cut diagonally on right
    { xStart: CX - 19, xEnd: CX - 5, zCenter: CZ - 1, yaw: 0.16, slicedEnd: true },
  ];

  for (const s of sausages) {
    const len = s.xEnd - s.xStart;
    for (let i = 0; i <= len; i += 1) {
      const t = i / Math.max(1, len);
      const cx = s.xStart + i;
      const cz = Math.round(s.zCenter + (i - len * 0.5) * Math.sin(s.yaw));

      // Taper at tied ends (both ends for whole, left end only for half-sliced)
      let rMax = 3.15;
      if (i <= 2) rMax = 1.4 + i * 0.72;
      if (!s.slicedEnd && i >= len - 2) rMax = 1.4 + (len - i) * 0.72;

      const isTwineTie = i === 2 || (!s.slicedEnd && i === len - 2);
      const isCutFace = s.slicedEnd && i >= len - 1;

      for (let dy = 0; dy <= 6; dy += 1) {
        const ly = dy - 3.0;
        for (let dz = -4; dz <= 4; dz += 1) {
          const r = Math.hypot(ly, dz);
          if (r > rMax) continue;
          const x = cx;
          const y = 4 + dy;
          const z = cz + dz;
          if (!inBounds(x, y, z)) continue;

          if (isTwineTie && r >= rMax - 0.95) {
            g.set(x, y, z, pal.twineHemp(x, y, z), 'matte_voxel');
            continue;
          }

          if (isCutFace) {
            const isRind = r >= rMax - 0.8;
            const isFatCube = !isLod1 && ((dy * 19 + dz * 23 + i * 7) % 5 === 0);
            if (isRind) {
              g.set(x, y, z, pal.bloomWhite(x, y, z), 'matte_voxel');
            } else if (isFatCube) {
              g.set(x, y, z, pal.salamiFat(x, y, z), 'glazed_ceramic');
            } else {
              g.set(x, y, z, pal.salamiCrimson(x, y, z), 'glazed_ceramic');
            }
            continue;
          }

          // White artisanal bloom dusted over dark cured burgundy casing
          const bloomHash = ((x * 29 + y * 17 + z * 37) & 7);
          const isBloom = bloomHash < 5;
          const col = isBloom ? pal.bloomWhite(x, y, z) : pal.casingDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }

    // Small butcher's twine hanging loop at the left tied tip
    if (!isLod1) {
      const lx = s.xStart - 1;
      const lz = Math.round(s.zCenter - len * 0.5 * Math.sin(s.yaw));
      for (const [dx, dy, dz] of [[0, 6, 0], [-1, 6, 1], [-1, 5, 0], [0, 5, -1]]) {
        if (inBounds(lx + dx, dy, lz + dz)) {
          g.set(lx + dx, dy, lz + dz, pal.twineHemp(lx + dx, dy, lz + dz), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Builds six overlapping diagonal crimson-and-fat-marbled salami cut slices
 * fanned across the center-front of the board (`gy = 4..7`).
 */
function buildSalamiSlices(g, pal, isLod1) {
  const slices = [
    { cx: CX - 2, cz: CZ + 2, yBase: 4, tilt: 0 },
    { cx: CX + 1, cz: CZ + 3, yBase: 4, tilt: 1 },
    { cx: CX + 4, cz: CZ + 4, yBase: 4, tilt: 1 },
    { cx: CX + 6, cz: CZ + 6, yBase: 4, tilt: 0 },
    { cx: CX + 3, cz: CZ + 7, yBase: 4, tilt: 1 },
    { cx: CX + 0, cz: CZ + 8, yBase: 4, tilt: 0 },
  ];

  for (let idx = 0; idx < slices.length; idx += 1) {
    const sl = slices[idx];
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        // Diagonal oval cut slice
        const ell = (dx * dx) / (3.8 * 3.8) + (dz * dz) / (2.7 * 2.7);
        if (ell > 1.0) continue;
        const x = sl.cx + dx;
        const z = sl.cz + dz;
        const lift = sl.tilt && dx > 0 ? 1 : 0;
        const y = sl.yBase + lift;
        if (!inBounds(x, y, z)) continue;

        const isRind = ell > 0.78;
        const isFat = ((dx * 17 + dz * 31 + idx * 13) & 7) < 2;
        const isOilSheen = !isLod1 && ell < 0.55 && ((dx * 11 + dz * 7 + idx) & 7) === 0;

        if (isRind) {
          g.set(x, y, z, pal.bloomWhite(x, y, z), 'matte_voxel');
        } else if (isOilSheen) {
          g.set(x, y, z, pal.salamiGlaze(x, y, z), 'translucent_crystal');
        } else if (isFat) {
          g.set(x, y, z, pal.salamiFat(x, y, z), 'glazed_ceramic');
        } else {
          g.set(x, y, z, pal.salamiCrimson(x, y, z), 'glazed_ceramic');
        }
        // Solidify underside under tilted edge so slices rest naturally
        if (lift === 1 && inBounds(x, y - 1, z)) {
          g.set(x, y - 1, z, pal.salamiCrimson(x, y - 1, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Builds three bumpy brine-glossy pickled gherkins nestled in the front-left
 * corner of the ashwood board (`gy = 4..7`).
 */
function buildPickledGherkins(g, pal, isLod1) {
  const gherkins = [
    { cx: CX - 15, cz: CZ + 8, yaw: 0.22, len: 8 },
    { cx: CX - 13, cz: CZ + 11, yaw: -0.18, len: 7 },
    { cx: CX - 8, cz: CZ + 9, yaw: 0.55, len: 7 },
  ];

  for (const gh of gherkins) {
    const cosY = Math.cos(gh.yaw);
    const sinY = Math.sin(gh.yaw);
    const halfL = Math.floor(gh.len / 2);
    for (let s = -halfL; s <= halfL; s += 1) {
      const endCurve = 1 - Math.pow(s / (halfL + 1.1), 2);
      const rSec = 1.15 + endCurve * 0.7;
      for (let dy = 0; dy <= 2; dy += 1) {
        for (let w = -2; w <= 2; w += 1) {
          if (Math.hypot(dy - 1.0, w) > rSec) continue;
          const x = Math.round(gh.cx + s * cosY - w * sinY);
          const y = 4 + dy;
          const z = Math.round(gh.cz + s * sinY + w * cosY);
          if (!inBounds(x, y, z)) continue;
          const isBump = !isLod1 && dy === 2 && ((s * 13 + w * 7) & 3) === 0;
          const isBrine = !isLod1 && dy === 2 && ((s * 5 + w * 11) & 7) === 1;
          if (isBrine) {
            g.set(x, y, z, pal.brineSheen(x, y, z), 'translucent_crystal');
          } else {
            const col = isBump ? pal.gherkinBump(x, y, z) : pal.gherkinGreen(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Builds the rustic stoneware grainy mustard crock (`gy = 4..12`) in the
 * back-right corner, filled with whole-grain mustard and a small wooden
 * spreader resting on its rim.
 */
function buildMustardCrock(g, pal, isLod1) {
  const mx = CX + 15;
  const mz = CZ - 7;

  // Two-tone stoneware crock body (`gy = 4..11`)
  lathe(
    g,
    mx,
    mz,
    [
      [4, 4.1],
      [5, 4.7],
      [6, 4.9],
      [7, 4.8],
      [8, 4.5],
      [9, 4.3],
      [10, 4.5],
    ],
    pal.crockCream,
    'glazed_ceramic',
  );

  // Dark brown dipped stoneware lower band (`gy = 4..6`) + coarse mustard fill (`gy = 9..11`)
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      const x = mx + dx;
      const z = mz + dz;
      if (r >= 4.0 && r <= 5.0) {
        if (inBounds(x, 4, z)) g.set(x, 4, z, pal.crockBrown(x, 4, z), 'glazed_ceramic');
        if (inBounds(x, 5, z)) g.set(x, 5, z, pal.crockBrown(x, 5, z), 'glazed_ceramic');
        if (inBounds(x, 6, z)) g.set(x, 6, z, pal.crockBrown(x, 6, z), 'glazed_ceramic');
      }
      // Coarse whole-grain mustard mound inside rim (`gy = 9..11`)
      if (r <= 3.3) {
        const moundTop = r < 1.9 ? 11 : 10;
        for (let y = 9; y <= moundTop; y += 1) {
          if (!inBounds(x, y, z)) continue;
          const isSeed = !isLod1 && ((dx * 23 + dz * 37 + y * 11) & 7) === 0;
          const col = isSeed ? pal.mustardSeed(x, y, z) : pal.mustardGold(x, y, z);
          g.set(x, y, z, col, isSeed ? 'matte_voxel' : 'glazed_ceramic');
        }
      }
    }
  }

  // Petite wooden mustard spreader sticking out of the crock (`gy = 10..15`)
  for (let s = 0; s <= 5; s += 1) {
    const sx = mx + Math.round(s * 0.85);
    const sy = 10 + s;
    const sz = mz + Math.round(s * 0.45);
    if (inBounds(sx, sy, sz)) {
      g.set(sx, sy, sz, pal.ashTop(sx, sy, sz), 'matte_voxel');
    }
  }
}

/**
 * Builds the forged iron paring knife resting diagonally along the right-front
 * edge of the ashwood board (`gy = 4..6`, `metallic_forged` + `matte_voxel`).
 */
function buildForgedParingKnife(g, pal) {
  const kx0 = CX + 16;
  const kz0 = CZ + 7;
  const yaw = -0.68;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Handle (-7..-2), forged iron bolster (-1..0), tapered iron blade (1..8)
  for (let s = -7; s <= 8; s += 1) {
    const halfW = s <= 0 ? 1 : s <= 5 ? 1 : 0;
    for (let w = -halfW; w <= halfW; w += 1) {
      const x = Math.round(kx0 + s * cosY - w * sinY);
      const z = Math.round(kz0 + s * sinY + w * cosY);
      if (s <= -2) {
        for (let y = 4; y <= 5; y += 1) {
          if (!inBounds(x, y, z)) continue;
          const isRivet = y === 5 && w === 0 && (s === -6 || s === -3);
          g.set(
            x,
            y,
            z,
            isRivet ? pal.ironEdge(x, y, z) : pal.handleWood(x, y, z),
            isRivet ? 'metallic_forged' : 'matte_voxel',
          );
        }
      } else if (s <= 0) {
        for (let y = 4; y <= 5; y += 1) {
          if (inBounds(x, y, z)) g.set(x, y, z, pal.ironForged(x, y, z), 'metallic_forged');
        }
      } else {
        if (inBounds(x, 4, z)) {
          const col = w === -1 || s >= 6 ? pal.ironEdge(x, 4, z) : pal.ironForged(x, 4, z);
          g.set(x, 4, z, col, 'metallic_forged');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    ashTop: paint('timber', 0xc9a87c),
    ashSide: paint('timber', 0xb08d5f),
    ashGrain: paint('endgrain', 0x997447),
    ashEdge: paint('endgrain', 0x825f36),
    bloomWhite: paint('plaster', 0xe2dcd0),
    casingDark: paint('plaster', 0x6b2824),
    twineHemp: paint('silk', 0xc5a874),
    salamiCrimson: paint('glaze', 0x8e1f26),
    salamiFat: paint('glaze', 0xf3e5d8),
    salamiGlaze: paint('glaze', 0xb8383c),
    gherkinGreen: paint('glaze', 0x456b2e),
    gherkinBump: paint('plaster', 0x638c3e),
    brineSheen: paint('glaze', 0x8eb55c),
    crockCream: paint('glaze', 0xe6dcc8),
    crockBrown: paint('glaze', 0x633c24),
    mustardGold: paint('glaze', 0xd49c2a),
    mustardSeed: paint('plaster', 0x4d2f16),
    ironForged: paint('metal', 0x464b52),
    ironEdge: paint('metal', 0x9aa2ab),
    handleWood: paint('endgrain', 0x422a1b),
  };

  // 1. Rustic rectangular ashwood charcuterie board grounded at gy = 0..3
  buildAshwoodBoard(g, pal, isLod1);

  // 2. Two white-bloom-dusted cured air-dried sausages tied with twine
  buildAirDriedSausages(g, pal, isLod1);

  // 3. Six overlapping diagonal crimson-and-fat-marbled salami cut slices
  buildSalamiSlices(g, pal, isLod1);

  // 4. Three pickled gherkins
  buildPickledGherkins(g, pal, isLod1);

  // 5. Stoneware grainy mustard crock with wooden spreader
  buildMustardCrock(g, pal, isLod1);

  // 6. Forged iron paring knife
  buildForgedParingKnife(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.150, y: 0, z: -0.095 }),
  max: Object.freeze({ x: 0.150, y: 0.095, z: 0.095 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '风干香肠木盘',
  nameEn: 'Air-Dried Sausage Board',
  lore: '质朴的白蜡木长方冷切盘上横卧两根裹满白霜、两端麻绳扎口的风干萨拉米香肠，盘中斜叠多片红白大理石纹油亮香肠切面，旁配脆腌小酸黄瓜、粗粒芥末籽釉陶罐与锻铁削皮刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'charcuterie', 'sausage', 'salami', 'feast']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
