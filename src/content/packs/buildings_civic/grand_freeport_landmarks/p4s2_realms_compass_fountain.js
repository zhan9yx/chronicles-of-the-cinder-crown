/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_realms_compass_fountain.js
 * Phase 4 (Wave P4B08 Seat neon03) Building Upgrade:
 * `c9_fpt_realms_compass_fountain` - Four-Realms Compass Fountain Pergola (罗盘喷泉花廊).
 *
 * Architectural & Engineering Guarantees:
 *  - Monumental Freeport Harbor Garden Walk marble-and-verdigris compass fountain pergola
 *    grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    full coastal slate plinth with tide-moss water-table and four cardinal ceremonial step
 *    flights leading onto a walkable white marble promenade inlaid with bronze Four-Realms
 *    compass rays; central dry-masonry three-tier octagonal compass fountain (ZERO baked water
 *    voxels) backed by strict `waterLayout` v2 (two concentric octagonal pools + four cardinal
 *    cascading overflow jets) and glowing golden compass-core orb (`emissive_glow >= 2x2x2`);
 *    four corner marble-and-verdigris pavilions with arched glazed lantern niches (`glassPanes`),
 *    four cardinal walk-through triumphal arches (`+Z` main face) with Freeport teal/gold
 *    harbor banners (`clothParts`), rhythmic Tuscan colonnade, carved flower planters with
 *    Mediterranean blossoms, marble benches, and overhead cypress-timber vine trellises
 *    (`detached_cells = 0`).
 *  - Two separable movable child submeshes (`compass_rose_needle` oscillate,
 *    `armillary_ring_outer` rotate) with strictly local vertices centered around pivot (zero
 *    double offset), `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `waterLayout`, `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing
 *    `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_realms_compass_fountain';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 148; // 11.84m X
const GRID_H = 104; // 8.32m Y
const GRID_D = 148; // 11.84m Z

// Outer grounded coastal slate plinth & cardinal step bounds (strictly occupied -> exact tight bbox)
// X spans 8..140 (center = 74.5), Z spans 8..140 (center = 74.5), Y spans 0..84
const EXT_X0 = 8;
const EXT_X1 = 140;
const EXT_Z0 = 8;
const EXT_Z1 = 140;
const MID_X = 74;
const MID_Z = 74;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 74.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 74.5

// Main marble pergola square perimeter (even-aligned)
const PLAN_A = 16;
const PLAN_B = 132;
const PLAN_C = 16;
const PLAN_D = 132;

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m walkable marble compass court
const PLATE = 56; // 4.48m pergola entablature cornice & cypress vine trellis crown

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const COMPASS_NEEDLE_NODE = 'compass_rose_needle';
const ARMILLARY_RING_NODE = 'armillary_ring_outer';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Freeport Garden Marble & Cypress Palette (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  foundA: 0x56615f,
  foundB: 0x6b7775,
  foundTrim: 0x86928f,
  tideMossA: 0x2f5938,
  tideMossB: 0x41754b,
  marbleA: 0xe3e0d8,
  marbleB: 0xcfcbc0,
  marbleC: 0xbab5a8,
  quoinDark: 0x74807d,
  quoinLight: 0x8f9c99,
  pilaster: 0xedeae2,
  cornice: 0xf7f5ef,
  basinSlateA: 0x3f4e4e,
  basinSlateB: 0x4f605f,
  timberDark: 0x4a3625,
  timberMid: 0x73563d,
  timberLight: 0x916f51,
  verdigrisA: 0x3f6f68,
  verdigrisB: 0x305752,
  ridgeGold: 0xb68e42,
  iron: 0x303838,
  bronze: 0x9e7b38,
  gilt: 0xd4a64a,
  needleCrimson: 0xb23b32,
  vineDark: 0x2a563a,
  vineMid: 0x3b734e,
  vineBright: 0x538f5f,
  blossomCoral: 0xcf6058,
  blossomGold: 0xe5b855,
  bannerTeal: 0x2e6f7b,
  bannerGold: 0xd49a3f,
  lampGlow: 0xffe49e,
  coreGlow: 0xffc652,
  lanternGlass: 0xdff4e8,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - FLOOR1_TOP) * VS).toFixed(4); // 4.00m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(28 * VS).toFixed(4), // 2.24m
    height: +(34 * VS).toFixed(4), // 2.72m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 28,
    heightCells: 34,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'compass_fountain_promenade_court',
      name: '中央罗盘喷泉水景庭院与四向花廊',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'fountain_pergola_court',
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({
      id: 'sw_garden_bench_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(26), toStaticZ(104), toStaticX(46), toStaticZ(122)]),
      tag: 'marble_garden_bench',
    }),
    Object.freeze({
      id: 'se_garden_bench_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(102), toStaticZ(104), toStaticX(122), toStaticZ(122)]),
      tag: 'marble_garden_bench',
    }),
  ]),
});

// Helper: convex 8-vertex octagon outlineXZ in local meters
function makeOctagonOutlineXZ(cxM, czM, rM) {
  const k = +(rM * 0.4142).toFixed(4);
  const r = +rM.toFixed(4);
  return Object.freeze([
    Object.freeze([+(cxM - k).toFixed(4), +(czM - r).toFixed(4)]),
    Object.freeze([+(cxM + k).toFixed(4), +(czM - r).toFixed(4)]),
    Object.freeze([+(cxM + r).toFixed(4), +(czM - k).toFixed(4)]),
    Object.freeze([+(cxM + r).toFixed(4), +(czM + k).toFixed(4)]),
    Object.freeze([+(cxM + k).toFixed(4), +(czM + r).toFixed(4)]),
    Object.freeze([+(cxM - k).toFixed(4), +(czM + r).toFixed(4)]),
    Object.freeze([+(cxM - r).toFixed(4), +(czM + k).toFixed(4)]),
    Object.freeze([+(cxM - r).toFixed(4), +(czM - k).toFixed(4)]),
  ]);
}

// Strict WaterLayout v2 (two concentric dry-masonry octagonal fountain pools + 4 cardinal cascades)
function createWaterLayout(toX, toZ) {
  const cxM = toX(MID_X + 0.5);
  const czM = toZ(MID_Z + 0.5);
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'main_octagonal_compass_basin',
        outlineXZ: makeOctagonOutlineXZ(cxM, czM, 1.66),
        bottomY: 0.32,
        levelY: 0.92,
        rimY: 1.12,
        waveM: 0.03,
      }),
      Object.freeze({
        id: 'upper_compass_catch_basin',
        outlineXZ: makeOctagonOutlineXZ(cxM, czM, 0.70),
        bottomY: 2.72,
        levelY: 3.04,
        rimY: 3.20,
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'compass_cascade_south',
        kind: 'cascade',
        source: Object.freeze([cxM, 3.04, +(czM + 0.86).toFixed(4)]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([cxM, +(czM + 1.32).toFixed(4)]),
        widthM: 0.28,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'compass_cascade_north',
        kind: 'cascade',
        source: Object.freeze([cxM, 3.04, +(czM - 0.86).toFixed(4)]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([cxM, +(czM - 1.32).toFixed(4)]),
        widthM: 0.28,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'compass_cascade_east',
        kind: 'cascade',
        source: Object.freeze([+(cxM + 0.86).toFixed(4), 3.04, czM]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([+(cxM + 1.32).toFixed(4), czM]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'compass_cascade_west',
        kind: 'cascade',
        source: Object.freeze([+(cxM - 0.86).toFixed(4), 3.04, czM]),
        receiver: 'main_octagonal_compass_basin',
        landingXZ: Object.freeze([+(cxM - 1.32).toFixed(4), czM]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}

export const waterLayout = createWaterLayout(toStaticX, toStaticZ);

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: COMPASS_NEEDLE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(69), toStaticZ(MID_Z + 0.5)]),
    amplitude: 0.35,
    speed: 0.55,
  }),
  Object.freeze({
    node: ARMILLARY_RING_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(63), toStaticZ(MID_Z + 0.5)]),
    speed: 0.45,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'garden_offering_coffer',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'compass_fountain_rally_socket',
      part: COMPASS_NEEDLE_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 32) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(14), z: toStaticZ(MID_Z + 26) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + 36) }),
      }),
    }),
    Object.freeze({
      id: 'sw_pergola_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(40), y: toStaticY(FLOOR1_TOP), z: toStaticZ(106) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(36), y: toStaticY(FLOOR1_TOP + 5), z: toStaticZ(112) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(42), y: toStaticY(FLOOR1_TOP), z: toStaticZ(104) }),
      }),
    }),
    Object.freeze({
      id: 'fountain_offering_coffer_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(108), y: toStaticY(FLOOR1_TOP), z: toStaticZ(106) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(112), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(112) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(106), y: toStaticY(FLOOR1_TOP), z: toStaticZ(104) }),
      }),
    }),
    Object.freeze({
      id: 'compass_crown_lantern_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z - 32) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(14), z: toStaticZ(MID_Z - 26) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z - 36) }),
      }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'compass_fountain_rally_station',
      kind: 'station',
      domain: 'trade',
      node: COMPASS_NEEDLE_NODE,
      socket: 'compass_fountain_rally_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(14), toStaticZ(MID_Z + 26)]),
    }),
    Object.freeze({
      id: 'sw_pergola_rest_seat',
      kind: 'seat',
      socket: 'sw_pergola_bench_socket',
      at: Object.freeze([toStaticX(36), toStaticY(FLOOR1_TOP + 5), toStaticZ(112)]),
    }),
    Object.freeze({
      id: 'fountain_offering_coffer_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['coin', 'blossom', 'chart', 'spice']),
      socket: 'fountain_offering_coffer_socket',
      at: Object.freeze([toStaticX(112), toStaticY(FLOOR1_TOP + 6), toStaticZ(112)]),
    }),
    Object.freeze({
      id: 'compass_crown_beacon_light',
      kind: 'light',
      socket: 'compass_crown_lantern_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(64), toStaticZ(MID_Z)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'fpt_realms_compass_fountain',
  name: '罗盘喷泉花廊',
  nameEn: 'Four-Realms Compass Fountain Pergola',
  category: 'building',
  districtId: 'freeport_harbor_garden_walk',
  paletteKey: 'garden_marble_cypress',
  silhouetteType: 'fountain_pergola',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: 0,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  facadePlan,
  interiorMeta,
  waterLayout,
  palette: PAL,
});

// =========================================================================
// Helper builders (immediate integer color evaluation + 2x2x2 lattice sampling)
// =========================================================================

const PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
  const key = `${surface}:${hex}`;
  let fn = PAINTER_CACHE.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    PAINTER_CACHE.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile';
  for (let y = ya; y <= yb; y += 1) {
    const sy = quant ? (y & ~1) : y;
    for (let z = za; z <= zb; z += 1) {
      const sz = quant ? (z & ~1) : z;
      for (let x = xa; x <= xb; x += 1) {
        const c = fn(quant ? (x & ~1) : x, sy, sz);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function octMetric(dx, dz, cut) {
  return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - cut);
}

function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build separable kinetic child submesh strictly centered around local (0, 0, 0) - ZERO double offset
function buildKineticChild(name, gChild, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = +(pivotGX * VS);
  const offY = +(pivotGY * VS);
  const offZ = +(pivotGZ * VS);

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COASTAL PLINTH, MARBLE COURT, 4-WAY STEPS & INLAID COMPASS RAYS
  // -------------------------------------------------------------------------
  // Base slate plinth spanning x=12..136, z=12..136, y=0..5
  fillBox(g, 12, GRADE, 12, 136, 2, 136, 'ashlar', PAL.foundA);
  fillBox(g, 12, 3, 12, 136, 4, 136, 'ashlar', PAL.foundB);
  fillBox(g, 13, 5, 13, 135, 5, 135, 'ashlar', PAL.foundTrim);
  // Coastal tide moss along lower plinth edge (y = 0..1)
  for (let i = 14; i <= 134; i += 10) {
    fillBox(g, i, 0, 12, Math.min(134, i + 4), 1, 12, 'ashlar', i % 20 === 0 ? PAL.tideMossA : PAL.tideMossB);
    fillBox(g, i, 0, 136, Math.min(134, i + 4), 1, 136, 'ashlar', i % 20 === 0 ? PAL.tideMossB : PAL.tideMossA);
    fillBox(g, 12, 0, i, 12, 1, Math.min(134, i + 4), 'ashlar', PAL.tideMossA);
    fillBox(g, 136, 0, i, 136, 1, Math.min(134, i + 4), 'ashlar', PAL.tideMossB);
  }
  // Walkable white marble promenade court at FLOOR1_TOP = 6
  fillBox(g, PLAN_A - 1, FLOOR1_TOP, PLAN_C - 1, PLAN_B + 1, FLOOR1_TOP, PLAN_D + 1, 'ashlar', PAL.marbleA);
  fillBox(g, 28, FLOOR1_TOP, 28, 120, FLOOR1_TOP, 120, 'ashlar', PAL.marbleB);
  fillBox(g, 34, FLOOR1_TOP, 34, 114, FLOOR1_TOP, 114, 'ashlar', PAL.pilaster);

  // Inlaid bronze Four-Realms compass rays radiating across the court floor
  fillBox(g, MID_X - 1, FLOOR1_TOP, PLAN_C, MID_X + 1, FLOOR1_TOP, PLAN_D, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PLAN_A, FLOOR1_TOP, MID_Z - 1, PLAN_B, FLOOR1_TOP, MID_Z + 1, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X, FLOOR1_TOP, PLAN_C, MID_X, FLOOR1_TOP, PLAN_D, 'metal', PAL.gilt, MAT_METAL);
  fillBox(g, PLAN_A, FLOOR1_TOP, MID_Z, PLAN_B, FLOOR1_TOP, MID_Z, 'metal', PAL.gilt, MAT_METAL);
  for (let d = 28; d <= 44; d += 1) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      fillBox(g, MID_X + sx * d - 1, FLOOR1_TOP, MID_Z + sz * d - 1, MID_X + sx * d + 1, FLOOR1_TOP, MID_Z + sz * d + 1, 'metal', PAL.bronze, MAT_METAL);
    }
  }

  // Four cardinal ceremonial marble step flights descending from FLOOR1_TOP (6) to y = 0
  // Strictly ground EXT_X0 = 8, EXT_X1 = 140, EXT_Z0 = 8, EXT_Z1 = 140!
  for (let st = 0; st < 3; st += 1) {
    const sy = 1 + st * 2;
    const span = 18 - st * 2;
    const out = 140 - st * 2;
    const inn = 8 + st * 2;
    // South (+Z) & North (-Z)
    fillBox(g, MID_X - span, GRADE, out - 1, MID_X + span, sy, out, 'ashlar', PAL.pilaster);
    fillBox(g, MID_X - span, GRADE, inn, MID_X + span, sy, inn + 1, 'ashlar', PAL.pilaster);
    // West (-X) & East (+X)
    fillBox(g, inn, GRADE, MID_Z - span, inn + 1, sy, MID_Z + span, 'ashlar', PAL.pilaster);
    fillBox(g, out - 1, GRADE, MID_Z - span, out, sy, MID_Z + span, 'ashlar', PAL.pilaster);
  }
  // Low cheek-wall plinths flanking all 4 cardinal step flights
  for (const side of [-20, 18]) {
    fillBox(g, MID_X + side, GRADE, 134, MID_X + side + 2, 10, 140, 'ashlar', PAL.quoinDark);
    fillBox(g, MID_X + side, 11, 134, MID_X + side + 2, 11, 140, 'ashlar', PAL.cornice);
    fillBox(g, MID_X + side, GRADE, 8, MID_X + side + 2, 10, 14, 'ashlar', PAL.quoinDark);
    fillBox(g, MID_X + side, 11, 8, MID_X + side + 2, 11, 14, 'ashlar', PAL.cornice);
    fillBox(g, 8, GRADE, MID_Z + side, 14, 10, MID_Z + side + 2, 'ashlar', PAL.quoinDark);
    fillBox(g, 8, 11, MID_Z + side, 14, 11, MID_Z + side + 2, 'ashlar', PAL.cornice);
    fillBox(g, 134, GRADE, MID_Z + side, 140, 10, MID_Z + side + 2, 'ashlar', PAL.quoinDark);
    fillBox(g, 134, 11, MID_Z + side, 140, 11, MID_Z + side + 2, 'ashlar', PAL.cornice);
  }

  // -------------------------------------------------------------------------
  // 2. THREE-TIER DRY-MASONRY OCTAGONAL COMPASS FOUNTAIN (ZERO baked water!)
  // -------------------------------------------------------------------------
  const slateAFn = getPainter('ashlar', PAL.basinSlateA);
  const slateBFn = getPainter('ashlar', PAL.basinSlateB);
  // Tier 1: Main octagonal basin (inner cavity R = 22, floor y = 4, rim y = 14)
  for (let dx = -27; dx <= 27; dx += 1) {
    for (let dz = -27; dz <= 27; dz += 1) {
      const oct = octMetric(dx, dz, 15);
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (oct <= 22) {
        clearBox(g, gx, 5, gz, gx, 16, gz);
        const checker = ((dx >> 2) + (dz >> 2)) & 1;
        g.set(gx, 4, gz, checker === 0 ? slateAFn(gx & ~1, 4, gz & ~1) : slateBFn(gx & ~1, 4, gz & ~1));
      } else if (oct <= 26) {
        fillBox(g, gx, 4, gz, gx, 9, gz, 'ashlar', PAL.quoinLight);
        fillBox(g, gx, 10, gz, gx, 13, gz, 'ashlar', PAL.pilaster);
        fillBox(g, gx, 14, gz, gx, 14, gz, 'ashlar', PAL.cornice);
      } else if (oct === 27) {
        fillBox(g, gx, 6, gz, gx, 8, gz, 'ashlar', PAL.marbleC);
      }
    }
  }
  // Inlaid bronze Four-Realms compass star on the dry basin floor (y = 4)
  for (let i = -18; i <= 18; i += 1) {
    const w = Math.max(0, Math.floor((19 - Math.abs(i)) / 6));
    fillBox(g, MID_X + i, 4, MID_Z - w, MID_X + i, 4, MID_Z + w, 'metal', PAL.gilt, MAT_METAL);
    fillBox(g, MID_X - w, 4, MID_Z + i, MID_X + w, 4, MID_Z + i, 'metal', PAL.gilt, MAT_METAL);
  }
  // Four cardinal underwater/rim glow jewels (2x2x2 emissive_glow) & 8 octagonal rim finials
  for (const [jx, jz] of [[0, -16], [0, 16], [-16, 0], [16, 0]]) {
    fillBox(g, MID_X + jx - 1, 4, MID_Z + jz - 1, MID_X + jx, 5, MID_Z + jz, 'metal', PAL.lampGlow, MAT_GLOW);
  }
  for (const [vx, vz] of [[-25, -10], [-25, 10], [25, -10], [25, 10], [-10, -25], [10, -25], [-10, 25], [10, 25]]) {
    fillBox(g, MID_X + vx - 1, 15, MID_Z + vz - 1, MID_X + vx + 1, 17, MID_Z + vz + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, MID_X + vx, 18, MID_Z + vz, MID_X + vx, 19, MID_Z + vz, 'metal', PAL.gilt, MAT_METAL);
  }

  // Central fluted marble-and-bronze fountain pedestal (y = 5..33)
  for (let y = 5; y <= 33; y += 1) {
    const rad = y <= 10 ? 9 : y <= 16 ? 7 : y <= 28 ? 6 : 8;
    const isBand = y === 11 || y === 17 || y === 29;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (octMetric(dx, dz, Math.floor(rad * 0.55)) <= rad) {
          fillBox(g, MID_X + dx, y, MID_Z + dz, MID_X + dx, y, MID_Z + dz, isBand ? 'metal' : 'ashlar', isBand ? PAL.bronze : PAL.pilaster, isBand ? MAT_METAL : null);
        }
      }
    }
  }

  // Tier 2: Middle octagonal catch bowl (y = 34..40, inner cavity R = 10, rim y = 40)
  for (let dx = -13; dx <= 13; dx += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      const oct = octMetric(dx, dz, 7);
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (oct <= 9) {
        fillBox(g, gx, 33, gz, gx, 34, gz, 'ashlar', PAL.basinSlateA);
      } else if (oct <= 12) {
        fillBox(g, gx, 34, gz, gx, 39, gz, 'ashlar', PAL.pilaster);
        fillBox(g, gx, 40, gz, gx, 40, gz, 'metal', PAL.gilt, MAT_METAL);
      }
    }
  }
  // 4 Cardinal bronze overflow spout lips on Tier 2 rim (y = 38..39)
  for (const [sx, sz] of [[0, -12], [0, 12], [-12, 0], [12, 0]]) {
    fillBox(g, MID_X + sx - 1, 38, MID_Z + sz - 1, MID_X + sx + 1, 39, MID_Z + sz + 1, 'metal', PAL.gilt, MAT_METAL);
  }

  // Tier 3: Sculpted bronze upper column, astrolabe cup & glowing compass-core orb (y = 35..70)
  fillBox(g, MID_X - 3, 35, MID_Z - 3, MID_X + 3, 42, MID_Z + 3, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X - 2, 43, MID_Z - 2, MID_X + 2, 56, MID_Z + 2, 'metal', PAL.bronze, MAT_METAL);
  // Upper astrolabe bronze catch cup (y = 56..60)
  fillBox(g, MID_X - 5, 56, MID_Z - 5, MID_X + 5, 58, MID_Z + 5, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X - 6, 59, MID_Z - 6, MID_X + 6, 60, MID_Z + 6, 'metal', PAL.gilt, MAT_METAL);
  clearBox(g, MID_X - 4, 59, MID_Z - 4, MID_X + 4, 60, MID_Z + 4);
  // Central bronze mounting stem rising from cup floor (y=58) into compass-core orb (zero detached cells)
  fillBox(g, MID_X - 1, 58, MID_Z - 1, MID_X + 1, 61, MID_Z + 1, 'metal', PAL.bronze, MAT_METAL);
  // Glowing golden compass-core orb (4x4x4 emissive_glow at y = 61..64) + finial spindle to y = 70
  fillBox(g, MID_X - 2, 61, MID_Z - 2, MID_X + 1, 64, MID_Z + 1, 'metal', PAL.coreGlow, MAT_GLOW);
  fillBox(g, MID_X - 1, 65, MID_Z - 1, MID_X + 1, 69, MID_Z + 1, 'metal', PAL.gilt, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. FOUR CORNER MARBLE & VERDIGRIS PAVILIONS WITH GLAZED LANTERN NICHES
  // -------------------------------------------------------------------------
  const corners = [
    { x0: PLAN_A, z0: PLAN_C, sx: -1, sz: -1 },
    { x0: PLAN_B - 18, z0: PLAN_C, sx: 1, sz: -1 },
    { x0: PLAN_A, z0: PLAN_D - 18, sx: -1, sz: 1 },
    { x0: PLAN_B - 18, z0: PLAN_D - 18, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    const x1 = c.x0 + 18;
    const z1 = c.z0 + 18;
    const cx = c.x0 + 9;
    const cz = c.z0 + 9;
    // 4 Corner marble piers
    for (const [px, pz] of [[c.x0, c.z0], [x1 - 3, c.z0], [c.x0, z1 - 3], [x1 - 3, z1 - 3]]) {
      fillBox(g, px, FLOOR1_TOP + 1, pz, px + 3, PLATE - 1, pz + 3, 'ashlar', PAL.marbleA);
      fillBox(g, px - 1, FLOOR1_TOP + 1, pz - 1, px + 4, FLOOR1_TOP + 3, pz + 4, 'ashlar', PAL.cornice);
      fillBox(g, px - 1, PLATE - 2, pz - 1, px + 4, PLATE, pz + 4, 'ashlar', PAL.cornice);
    }
    // Two outer solid walls with arched glowing lantern niches + glassPanes
    const outerX = c.sx < 0 ? c.x0 : x1 - 3;
    const outerZ = c.sz < 0 ? c.z0 : z1 - 3;
    fillBox(g, outerX, FLOOR1_TOP + 1, c.z0 + 4, outerX + 3, PLATE - 1, z1 - 4, 'ashlar', PAL.marbleB);
    clearBox(g, outerX + (c.sx < 0 ? 0 : 1), 20, cz - 3, outerX + (c.sx < 0 ? 2 : 3), 38, cz + 3);
    fillBox(g, outerX + (c.sx < 0 ? 2 : 1), 24, cz - 1, outerX + (c.sx < 0 ? 2 : 1), 32, cz + 1, 'metal', PAL.lampGlow, MAT_GLOW);
    fillBox(g, outerX + (c.sx < 0 ? -1 : 3), 18, cz - 4, outerX + (c.sx < 0 ? 1 : 4), 19, cz + 4, 'ashlar', PAL.cornice);
    fillBox(g, outerX + (c.sx < 0 ? -1 : 3), 39, cz - 4, outerX + (c.sx < 0 ? 1 : 4), 40, cz + 4, 'ashlar', PAL.cornice);
    glassSpecs.push({
      cellX: outerX + (c.sx < 0 ? 0.5 : 3.5),
      cellY: 29,
      cellZ: cz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      wCells: 6,
      hCells: 16,
      tint: PAL.lanternGlass,
    });

    fillBox(g, c.x0 + 4, FLOOR1_TOP + 1, outerZ, x1 - 4, PLATE - 1, outerZ + 3, 'ashlar', PAL.marbleB);
    clearBox(g, cx - 3, 20, outerZ + (c.sz < 0 ? 0 : 1), cx + 3, 38, outerZ + (c.sz < 0 ? 2 : 3));
    fillBox(g, cx - 1, 24, outerZ + (c.sz < 0 ? 2 : 1), cx + 1, 32, outerZ + (c.sz < 0 ? 2 : 1), 'metal', PAL.lampGlow, MAT_GLOW);
    fillBox(g, cx - 4, 18, outerZ + (c.sz < 0 ? -1 : 3), cx + 4, 19, outerZ + (c.sz < 0 ? 1 : 4), 'ashlar', PAL.cornice);
    fillBox(g, cx - 4, 39, outerZ + (c.sz < 0 ? -1 : 3), cx + 4, 40, outerZ + (c.sz < 0 ? 1 : 4), 'ashlar', PAL.cornice);
    glassSpecs.push({
      cellX: cx + 0.5,
      cellY: 29,
      cellZ: outerZ + (c.sz < 0 ? 0.5 : 3.5),
      rot: [0, 0, 0],
      wCells: 6,
      hCells: 16,
      tint: PAL.lanternGlass,
    });

    // Pavilion marble cornice & solid pyramidal verdigris copper roof (y = 56..74)
    fillBox(g, c.x0 - 2, PLATE, c.z0 - 2, x1 + 2, PLATE + 2, z1 + 2, 'ashlar', PAL.cornice);
    for (let dy = 0; dy <= 13; dy += 1) {
      const rx0 = c.x0 - 1 + dy;
      const rx1 = x1 + 1 - dy;
      const rz0 = c.z0 - 1 + dy;
      const rz1 = z1 + 1 - dy;
      if (rx0 > rx1 || rz0 > rz1) break;
      const y = PLATE + 3 + dy;
      fillBox(g, rx0, y, rz0, rx1, y, rz1, 'tile', dy % 2 === 0 ? PAL.verdigrisA : PAL.verdigrisB);
      if (dy > 1 && rx1 - rx0 > 6) {
        clearBox(g, rx0 + 3, y, rz0 + 3, rx1 - 3, y, rz1 - 3);
      }
      // Gilt corner hip ribs
      fillBox(g, rx0, y, rz0, rx0, y, rz0, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx1, y, rz0, rx1, y, rz0, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx0, y, rz1, rx0, y, rz1, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx1, y, rz1, rx1, y, rz1, 'metal', PAL.gilt, MAT_METAL);
    }
    // Gilt finial spire on each corner pavilion
    fillBox(g, cx - 1, PLATE + 14, cz - 1, cx + 1, PLATE + 15, cz + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, cx, PLATE + 16, cz, cx, PLATE + 19, cz, 'metal', PAL.gilt, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. FOUR CARDINAL TRIUMPHAL ARCHES, TUSCAN COLONNADE, PLANTERS & VINE TRELLIS
  // -------------------------------------------------------------------------
  // Continuous perimeter marble entablature beam (y = 50..56) connecting all 4 pavilions
  fillBox(g, PLAN_A, 50, PLAN_C, PLAN_B, 54, PLAN_C + 4, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_A, 50, PLAN_D - 4, PLAN_B, 54, PLAN_D, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_A, 50, PLAN_C, PLAN_A + 4, 54, PLAN_D, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_B - 4, 50, PLAN_C, PLAN_B, 54, PLAN_D, 'ashlar', PAL.marbleA);
  // Projecting marble cornice cap & bronze frieze band
  fillBox(g, PLAN_A - 1, 55, PLAN_C - 1, PLAN_B + 1, 56, PLAN_C + 5, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_A - 1, 55, PLAN_D - 5, PLAN_B + 1, 56, PLAN_D + 1, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_A - 1, 55, PLAN_C - 1, PLAN_A + 5, 56, PLAN_D + 1, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_B - 5, 55, PLAN_C - 1, PLAN_B + 1, 56, PLAN_D + 1, 'ashlar', PAL.cornice);

  // Cardinal triumphal gateway piers & sculpted pediments on all 4 sides (clear span 28 cells)
  const archHalf = 14;
  for (const [z0, z1, dirZ] of [[PLAN_D - 4, PLAN_D, 1], [PLAN_C, PLAN_C + 4, -1]]) {
    for (const px of [MID_X - archHalf - 4, MID_X + archHalf + 1]) {
      fillBox(g, px, FLOOR1_TOP + 1, z0 - 1, px + 3, 54, z1 + 1, 'ashlar', PAL.pilaster);
      fillBox(g, px - 1, FLOOR1_TOP + 1, z0 - 1, px + 4, 10, z1 + 1, 'ashlar', PAL.cornice);
      // Banner wrought-iron arm beside arch piers
      fillBox(g, px + 1, 46, z0, px + 2, 47, dirZ > 0 ? z1 + 3 : z0 - 3, 'metal', PAL.iron, MAT_METAL);
    }
    // Arched gateway voussoir head & gilt keystone
    for (let dx = -archHalf; dx <= archHalf; dx += 1) {
      const arcY = 34 + Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dx * dx)) * 0.65);
      fillBox(g, MID_X + dx, arcY, z0, MID_X + dx, 50, z1, 'ashlar', PAL.marbleA);
      const isKey = Math.abs(dx) <= 1;
      fillBox(g, MID_X + dx, arcY, dirZ > 0 ? z1 : z0 - 1, MID_X + dx, arcY + 2, dirZ > 0 ? z1 + 1 : z0, isKey ? 'metal' : 'ashlar', isKey ? PAL.gilt : PAL.cornice, isKey ? MAT_METAL : null);
    }
    // Crown pediment over each cardinal arch
    for (let dy = 0; dy <= 6; dy += 1) {
      const hw = 18 - dy * 2;
      fillBox(g, MID_X - hw, 57 + dy, z0, MID_X + hw, 57 + dy, z1, dy === 6 ? 'metal' : 'ashlar', dy === 6 ? PAL.gilt : PAL.cornice, dy === 6 ? MAT_METAL : null);
    }
  }
  for (const [x0, x1, dirX] of [[PLAN_A, PLAN_A + 4, -1], [PLAN_B - 4, PLAN_B, 1]]) {
    for (const pz of [MID_Z - archHalf - 4, MID_Z + archHalf + 1]) {
      fillBox(g, x0 - 1, FLOOR1_TOP + 1, pz, x1 + 1, 54, pz + 3, 'ashlar', PAL.pilaster);
      fillBox(g, x0 - 1, FLOOR1_TOP + 1, pz - 1, x1 + 1, 10, pz + 4, 'ashlar', PAL.cornice);
      fillBox(g, dirX > 0 ? x0 : x0 - 3, 46, pz + 1, dirX > 0 ? x1 + 3 : x1, 47, pz + 2, 'metal', PAL.iron, MAT_METAL);
    }
    for (let dz = -archHalf; dz <= archHalf; dz += 1) {
      const arcY = 34 + Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dz * dz)) * 0.65);
      fillBox(g, x0, arcY, MID_Z + dz, x1, 50, MID_Z + dz, 'ashlar', PAL.marbleA);
      const isKey = Math.abs(dz) <= 1;
      fillBox(g, dirX > 0 ? x1 : x0 - 1, arcY, MID_Z + dz, dirX > 0 ? x1 + 1 : x0, arcY + 2, MID_Z + dz, isKey ? 'metal' : 'ashlar', isKey ? PAL.gilt : PAL.cornice, isKey ? MAT_METAL : null);
    }
    for (let dy = 0; dy <= 6; dy += 1) {
      const hw = 18 - dy * 2;
      fillBox(g, x0, 57 + dy, MID_Z - hw, x1, 57 + dy, MID_Z + hw, dy === 6 ? 'metal' : 'ashlar', dy === 6 ? PAL.gilt : PAL.cornice, dy === 6 ? MAT_METAL : null);
    }
  }

  // Rhythmic Tuscan colonnade columns, carved garden flower planters & cypress vine trellises
  const colPositions = [44, 104];
  for (const p of colPositions) {
    // South & North columns + flower planters
    for (const zc of [PLAN_C + 2, PLAN_D - 2]) {
      fillBox(g, p - 1, FLOOR1_TOP + 1, zc - 1, p + 1, 49, zc + 1, 'ashlar', PAL.pilaster);
      fillBox(g, p - 2, FLOOR1_TOP + 1, zc - 2, p + 2, 9, zc + 2, 'ashlar', PAL.cornice);
      fillBox(g, p - 2, 48, zc - 2, p + 2, 49, zc + 2, 'ashlar', PAL.cornice);
    }
    // West & East columns
    for (const xc of [PLAN_A + 2, PLAN_B - 2]) {
      fillBox(g, xc - 1, FLOOR1_TOP + 1, p - 1, xc + 1, 49, p + 1, 'ashlar', PAL.pilaster);
      fillBox(g, xc - 2, FLOOR1_TOP + 1, p - 2, xc + 2, 9, p + 2, 'ashlar', PAL.cornice);
      fillBox(g, xc - 2, 48, p - 2, xc + 2, 49, p + 2, 'ashlar', PAL.cornice);
    }
  }

  // Carved marble flower planters with lush Mediterranean foliage & coral/gold blossoms along colonnade bays
  const planterSegs = [[35, 53], [95, 113]];
  for (const [s0, s1] of planterSegs) {
    // South & North planters
    for (const zp of [PLAN_C + 1, PLAN_D - 3]) {
      fillBox(g, s0, FLOOR1_TOP + 1, zp, s1, 13, zp + 2, 'ashlar', PAL.marbleB);
      fillBox(g, s0, 14, zp, s1, 16, zp + 2, 'plaster', PAL.vineMid);
      for (let bx = s0 + 2; bx <= s1 - 2; bx += 5) {
        fillBox(g, bx, 16, zp, bx + 1, 17, zp + 1, 'plaster', bx % 2 === 0 ? PAL.blossomCoral : PAL.blossomGold);
      }
    }
    // West & East planters
    for (const xp of [PLAN_A + 1, PLAN_B - 3]) {
      fillBox(g, xp, FLOOR1_TOP + 1, s0, xp + 2, 13, s1, 'ashlar', PAL.marbleB);
      fillBox(g, xp, 14, s0, xp + 2, 16, s1, 'plaster', PAL.vineMid);
      for (let bz = s0 + 2; bz <= s1 - 2; bz += 5) {
        fillBox(g, xp, 16, bz, xp + 1, 17, bz + 1, 'plaster', bz % 2 === 0 ? PAL.blossomGold : PAL.blossomCoral);
      }
    }
  }

  // Overhead cypress-timber pergola trellis rafters draped with Mediterranean vines (y = 55..59)
  for (const [s0, s1] of [[34, 54], [94, 114]]) {
    for (let u = s0; u <= s1; u += 4) {
      fillBox(g, u, 55, PLAN_C - 2, u + 1, 56, PLAN_C + 10, 'timber', PAL.timberMid);
      fillBox(g, u, 55, PLAN_D - 10, u + 1, 56, PLAN_D + 2, 'timber', PAL.timberMid);
      fillBox(g, PLAN_A - 2, 55, u, PLAN_A + 10, 56, u + 1, 'timber', PAL.timberMid);
      fillBox(g, PLAN_B - 10, 55, u, PLAN_B + 2, 56, u + 1, 'timber', PAL.timberMid);
    }
    // Continuous cypress vine foliage canopy resting directly on rafters
    fillBox(g, s0, 57, PLAN_C, s1, 58, PLAN_C + 8, 'plaster', PAL.vineDark);
    fillBox(g, s0, 57, PLAN_D - 8, s1, 58, PLAN_D, 'plaster', PAL.vineDark);
    fillBox(g, PLAN_A, 57, s0, PLAN_A + 8, 58, s1, 'plaster', PAL.vineBright);
    fillBox(g, PLAN_B - 8, 57, s0, PLAN_B, 58, s1, 'plaster', PAL.vineBright);
  }

  // Marble garden benches & bronze offering coffer tucked inside the 4 corner pergola bays
  fillBox(g, 32, FLOOR1_TOP + 1, 110, 42, FLOOR1_TOP + 5, 114, 'ashlar', PAL.cornice);
  fillBox(g, 32, FLOOR1_TOP + 1, 34, 42, FLOOR1_TOP + 5, 38, 'ashlar', PAL.cornice);
  fillBox(g, 106, FLOOR1_TOP + 1, 34, 116, FLOOR1_TOP + 5, 38, 'ashlar', PAL.cornice);
  // SE bronze offering coffer
  fillBox(g, 108, FLOOR1_TOP + 1, 109, 116, FLOOR1_TOP + 6, 115, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 108, FLOOR1_TOP + 4, 109, 116, FLOOR1_TOP + 5, 115, 'metal', PAL.gilt, MAT_METAL);

  // Required inspection hook BEFORE meshWithBakedAO
  effectiveCtx.inspectGrid?.(g, 'root');

  // -------------------------------------------------------------------------
  // 5. TIGHT-BBOX ALIGNED OVERLAYS, WATERLAYOUT V2 & KINETIC CHILDREN
  // -------------------------------------------------------------------------
  const mapper = computeTightMapper(g);
  const builtWaterLayout = createWaterLayout(mapper.toX, mapper.toZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([+(gs.wCells * VS).toFixed(4), +(gs.hCells * VS).toFixed(4)]),
        tint: gs.tint,
      }),
    ),
  );

  // 8 Freeport teal & gold harbor banners flanking all 4 cardinal arches
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([mapper.toX(58), mapper.toY(38), mapper.toZ(PLAN_D + 2.8)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(91), mapper.toY(38), mapper.toZ(PLAN_D + 2.8)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([mapper.toX(58), mapper.toY(38), mapper.toZ(PLAN_C - 2.2)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.4 }),
    Object.freeze({ position: Object.freeze([mapper.toX(91), mapper.toY(38), mapper.toZ(PLAN_C - 2.2)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 1.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_A - 2.2), mapper.toY(38), mapper.toZ(58)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_A - 2.2), mapper.toY(38), mapper.toZ(91)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.0 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_B + 2.8), mapper.toY(38), mapper.toZ(58)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.6 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_B + 2.8), mapper.toY(38), mapper.toZ(91)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  ]);

  // Child 1: `compass_rose_needle` (oscillate around Y at crown finial, strictly centered at local pivot)
  const gNeedle = new VoxelCraftGrid(8, 4, 24, { voxelSizeMeters: VS });
  // Central gilt hub
  fillBox(gNeedle, 2, 0, 10, 5, 3, 13, 'metal', PAL.gilt, MAT_METAL);
  // Crimson-tipped North/South pointer shaft
  fillBox(gNeedle, 3, 1, 2, 4, 2, 21, 'metal', PAL.gilt, MAT_METAL);
  fillBox(gNeedle, 2, 1, 18, 5, 2, 20, 'metal', PAL.needleCrimson, MAT_METAL);
  fillBox(gNeedle, 3, 1, 21, 4, 2, 23, 'metal', PAL.needleCrimson, MAT_METAL);
  fillBox(gNeedle, 2, 1, 0, 5, 2, 2, 'metal', PAL.bronze, MAT_METAL);
  const needlePos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(69),
    mapper.toZ(MID_Z + 0.5),
  ]);
  const needleChild = buildKineticChild(COMPASS_NEEDLE_NODE, gNeedle, 4, 1.5, 12, needlePos, lodLevel);

  // Child 2: `armillary_ring_outer` (rotate around Y encircling the glowing golden compass-core orb)
  const gRing = new VoxelCraftGrid(18, 18, 18, { voxelSizeMeters: VS });
  const rMid = 8.5;
  const ringR = 7;
  for (let deg = 0; deg < 360; deg += 10) {
    const a = (deg * Math.PI) / 180;
    const c = Math.round(Math.cos(a) * ringR);
    const s = Math.round(Math.sin(a) * ringR);
    fillBox(gRing, Math.round(rMid + c), Math.round(rMid + s), Math.round(rMid), Math.round(rMid + c), Math.round(rMid + s), Math.round(rMid), 'metal', PAL.gilt, MAT_METAL);
    fillBox(gRing, Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), 'metal', PAL.bronze, MAT_METAL);
    fillBox(gRing, Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), 'metal', PAL.gilt, MAT_METAL);
  }
  const ringPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(63),
    mapper.toZ(MID_Z + 0.5),
  ]);
  const ringChild = buildKineticChild(ARMILLARY_RING_NODE, gRing, rMid, rMid, rMid, ringPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: needlePos }),
    Object.freeze({ ...kineticParts[1], pivot: ringPos }),
  ]);

  // -------------------------------------------------------------------------
  // 6. FINALIZE STATIC MESH & ATTACH KINETIC CHILDREN + METADATA
  // -------------------------------------------------------------------------
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout: builtWaterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(needleChild, ringChild);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.waterLayout = builtWaterLayout;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}
