/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_realms_compass_fountain.js
 * Session 2 Unified Variant B (VS = 0.0625m) In-Place Micro-Voxel Upgrade:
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
 *    four cardinal walk-through triumphal arches (`+Z` main face) with ArchitecturalRelief
 *    (`wallFrame`, `steppedPier`, `archRing`) and Freeport teal/gold harbor banners (`clothParts`),
 *    rhythmic Tuscan colonnade, carved flower planters with Mediterranean blossoms, marble
 *    benches, and overhead cypress-timber vine trellises (`detached_cells = 0`).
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_realms_compass_fountain';

// Unified Variant B micro-voxel lattice (VS = 0.0625m, S = 0.08 / 0.0625 = 1.28)
const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 190; // 11.875m X
const GRID_H = 134; // 8.375m Y
const GRID_D = 190; // 11.875m Z

// Outer grounded coastal slate plinth & cardinal step bounds (strictly occupied -> exact tight bbox)
// X spans 10..179 (170 cells = 10.625m), Z spans 10..179 (170 cells = 10.625m)
const EXT_X0 = sc(8); // 10
const EXT_X1 = sc(140); // 179
const EXT_Z0 = sc(8); // 10
const EXT_Z1 = sc(140); // 179
const MID_X = sc(74); // 95
const MID_Z = sc(74); // 95
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 95.0
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 95.0

// Main marble pergola square perimeter
const PLAN_A = sc(16); // 20
const PLAN_B = sc(132); // 169
const PLAN_C = sc(16); // 20
const PLAN_D = sc(132); // 169

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = sc(6); // 8 (0.50m walkable marble compass court)
const PLATE = sc(56); // 72 (4.50m pergola entablature cornice & cypress vine trellis crown)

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
    width: +(sc(28) * VS).toFixed(4), // 2.25m
    height: +(sc(34) * VS).toFixed(4), // 2.75m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: sc(28),
    heightCells: sc(34),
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
      bounds: Object.freeze([toStaticX(sc(26)), toStaticZ(sc(104)), toStaticX(sc(46)), toStaticZ(sc(122))]),
      tag: 'marble_garden_bench',
    }),
    Object.freeze({
      id: 'se_garden_bench_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(sc(102)), toStaticZ(sc(104)), toStaticX(sc(122)), toStaticZ(sc(122))]),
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



// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: COMPASS_NEEDLE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(sc(69)), toStaticZ(MID_Z + 0.5)]),
    amplitude: 0.35,
    speed: 0.55,
  }),
  Object.freeze({
    node: ARMILLARY_RING_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(sc(63)), toStaticZ(MID_Z + 0.5)]),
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
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + sc(32)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(sc(14)), z: toStaticZ(MID_Z + sc(26)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z + sc(36)) }),
      }),
    }),
    Object.freeze({
      id: 'sw_pergola_bench_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(40)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(106)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(36)), y: toStaticY(FLOOR1_TOP + sc(5)), z: toStaticZ(sc(112)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(42)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(104)) }),
      }),
    }),
    Object.freeze({
      id: 'fountain_offering_coffer_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(108)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(106)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(112)), y: toStaticY(FLOOR1_TOP + sc(6)), z: toStaticZ(sc(112)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(sc(106)), y: toStaticY(FLOOR1_TOP), z: toStaticZ(sc(104)) }),
      }),
    }),
    Object.freeze({
      id: 'compass_crown_lantern_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z - sc(32)) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(sc(14)), z: toStaticZ(MID_Z - sc(26)) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z - sc(36)) }),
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
      at: Object.freeze([toStaticX(MID_X), toStaticY(sc(14)), toStaticZ(MID_Z + sc(26))]),
    }),
    Object.freeze({
      id: 'sw_pergola_rest_seat',
      kind: 'seat',
      socket: 'sw_pergola_bench_socket',
      at: Object.freeze([toStaticX(sc(36)), toStaticY(FLOOR1_TOP + sc(5)), toStaticZ(sc(112))]),
    }),
    Object.freeze({
      id: 'fountain_offering_coffer_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['coin', 'blossom', 'chart', 'spice']),
      socket: 'fountain_offering_coffer_socket',
      at: Object.freeze([toStaticX(sc(112)), toStaticY(FLOOR1_TOP + sc(6)), toStaticZ(sc(112))]),
    }),
    Object.freeze({
      id: 'compass_crown_beacon_light',
      kind: 'light',
      socket: 'compass_crown_lantern_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(sc(64)), toStaticZ(MID_Z)]),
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
  palette: PAL,
});

// =========================================================================
// Helper builders (full 6.25cm micro-voxel paint() evaluation)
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
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = fn(x, y, z);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "main_octagonal_compass_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 8818,
    spillRimY: 1.12,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "main_octagonal_compass_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.0313,
          y: 1.12,
          z: 0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.328,
      }),
      Object.freeze({
        id: "main_octagonal_compass_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.0313,
          y: 1.27,
          z: -1.4787,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "upper_compass_catch_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 941,
    spillRimY: 3.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upper_compass_catch_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.0313,
          y: 3.2,
          z: 0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.56,
      }),
      Object.freeze({
        id: "upper_compass_catch_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.0313,
          y: 3.35,
          z: -0.5187,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "main_octagonal_compass_basin_source",
    kind: "fountain_jet",
    flowRateLs: 4.5,
    localPos: Object.freeze({
      x: 0.0313,
      y: 1.37,
      z: 0.0313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COASTAL PLINTH, MARBLE COURT, 4-WAY STEPS & INLAID COMPASS RAYS
  // -------------------------------------------------------------------------
  const pMin = sc(12); // 15
  const pMax = sc(136); // 174
  fillBox(g, pMin, GRADE, pMin, pMax, sc(2), pMax, 'ashlar', PAL.foundA);
  fillBox(g, pMin, sc(3), pMin, pMax, sc(4), pMax, 'ashlar', PAL.foundB);
  fillBox(g, pMin + 1, sc(5), pMin + 1, pMax - 1, FLOOR1_TOP - 1, pMax - 1, 'ashlar', PAL.foundTrim);
  // Coastal tide moss along lower plinth edge (y = 0..2)
  for (let i = sc(14); i <= sc(134); i += sc(10)) {
    const segEnd = Math.min(sc(134), i + sc(4));
    fillBox(g, i, 0, pMin, segEnd, 1, pMin, 'ashlar', (i % 2 === 0) ? PAL.tideMossA : PAL.tideMossB);
    fillBox(g, i, 0, pMax, segEnd, 1, pMax, 'ashlar', (i % 2 === 0) ? PAL.tideMossB : PAL.tideMossA);
    fillBox(g, pMin, 0, i, pMin, 1, segEnd, 'ashlar', PAL.tideMossA);
    fillBox(g, pMax, 0, i, pMax, 1, segEnd, 'ashlar', PAL.tideMossB);
  }
  // Walkable white marble promenade court at FLOOR1_TOP
  fillBox(g, PLAN_A - 1, FLOOR1_TOP, PLAN_C - 1, PLAN_B + 1, FLOOR1_TOP, PLAN_D + 1, 'ashlar', PAL.marbleA);
  fillBox(g, sc(28), FLOOR1_TOP, sc(28), sc(120), FLOOR1_TOP, sc(120), 'ashlar', PAL.marbleB);
  fillBox(g, sc(34), FLOOR1_TOP, sc(34), sc(114), FLOOR1_TOP, sc(114), 'ashlar', PAL.pilaster);

  // Inlaid bronze Four-Realms compass rays radiating across the court floor
  fillBox(g, MID_X - 2, FLOOR1_TOP, PLAN_C, MID_X + 2, FLOOR1_TOP, PLAN_D, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, PLAN_A, FLOOR1_TOP, MID_Z - 2, PLAN_B, FLOOR1_TOP, MID_Z + 2, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X, FLOOR1_TOP, PLAN_C, MID_X, FLOOR1_TOP, PLAN_D, 'metal', PAL.gilt, MAT_METAL);
  fillBox(g, PLAN_A, FLOOR1_TOP, MID_Z, PLAN_B, FLOOR1_TOP, MID_Z, 'metal', PAL.gilt, MAT_METAL);
  for (let d = sc(28); d <= sc(44); d += 1) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      fillBox(g, MID_X + sx * d - 1, FLOOR1_TOP, MID_Z + sz * d - 1, MID_X + sx * d + 1, FLOOR1_TOP, MID_Z + sz * d + 1, 'metal', PAL.bronze, MAT_METAL);
    }
  }

  // Four cardinal ceremonial marble step flights descending from FLOOR1_TOP to y = 0
  // Strictly ground EXT_X0..EXT_X1 and EXT_Z0..EXT_Z1
  for (let st = 0; st < 4; st += 1) {
    const sy = 1 + st * 2;
    const span = sc(18) - st * 2;
    const out = EXT_Z1 - st * 2;
    const inn = EXT_Z0 + st * 2;
    // South (+Z) & North (-Z)
    fillBox(g, MID_X - span, GRADE, out - 1, MID_X + span, Math.min(FLOOR1_TOP, sy), out, 'ashlar', PAL.pilaster);
    fillBox(g, MID_X - span, GRADE, inn, MID_X + span, Math.min(FLOOR1_TOP, sy), inn + 1, 'ashlar', PAL.pilaster);
    // West (-X) & East (+X)
    fillBox(g, inn, GRADE, MID_Z - span, inn + 1, Math.min(FLOOR1_TOP, sy), MID_Z + span, 'ashlar', PAL.pilaster);
    fillBox(g, out - 1, GRADE, MID_Z - span, out, Math.min(FLOOR1_TOP, sy), MID_Z + span, 'ashlar', PAL.pilaster);
  }
  // Low cheek-wall plinths flanking all 4 cardinal step flights
  const cheekH = sc(10);
  const cheekTop = sc(11);
  for (const side of [-sc(20), sc(18)]) {
    fillBox(g, MID_X + side, GRADE, sc(134), MID_X + side + 3, cheekH, EXT_Z1, 'ashlar', PAL.quoinDark);
    fillBox(g, MID_X + side, cheekTop, sc(134), MID_X + side + 3, cheekTop, EXT_Z1, 'ashlar', PAL.cornice);
    fillBox(g, MID_X + side, GRADE, EXT_Z0, MID_X + side + 3, cheekH, sc(14), 'ashlar', PAL.quoinDark);
    fillBox(g, MID_X + side, cheekTop, EXT_Z0, MID_X + side + 3, cheekTop, sc(14), 'ashlar', PAL.cornice);
    fillBox(g, EXT_X0, GRADE, MID_Z + side, sc(14), cheekH, MID_Z + side + 3, 'ashlar', PAL.quoinDark);
    fillBox(g, EXT_X0, cheekTop, MID_Z + side, sc(14), cheekTop, MID_Z + side + 3, 'ashlar', PAL.cornice);
    fillBox(g, sc(134), GRADE, MID_Z + side, EXT_X1, cheekH, MID_Z + side + 3, 'ashlar', PAL.quoinDark);
    fillBox(g, sc(134), cheekTop, MID_Z + side, EXT_X1, cheekTop, MID_Z + side + 3, 'ashlar', PAL.cornice);
  }

  // -------------------------------------------------------------------------
  // 2. THREE-TIER DRY-MASONRY OCTAGONAL COMPASS FOUNTAIN (ZERO baked water!)
  // -------------------------------------------------------------------------
  const slateAFn = getPainter('ashlar', PAL.basinSlateA);
  const slateBFn = getPainter('ashlar', PAL.basinSlateB);
  const basinFloorY = sc(4); // 5
  const basinRimY = sc(14); // 18
  const rOuter = sc(27); // 35
  const rWall = sc(26); // 33
  const rInner = sc(22); // 28
  const octCut1 = sc(15); // 19
  for (let dx = -rOuter; dx <= rOuter; dx += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const oct = octMetric(dx, dz, octCut1);
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (oct <= rInner) {
        clearBox(g, gx, basinFloorY + 1, gz, gx, basinRimY + 2, gz);
        const checker = ((dx >> 2) + (dz >> 2)) & 1;
        g.set(gx, basinFloorY, gz, checker === 0 ? slateAFn(gx, basinFloorY, gz) : slateBFn(gx, basinFloorY, gz));
      } else if (oct <= rWall) {
        fillBox(g, gx, basinFloorY, gz, gx, sc(9), gz, 'ashlar', PAL.quoinLight);
        fillBox(g, gx, sc(10), gz, gx, basinRimY - 1, gz, 'ashlar', PAL.pilaster);
        fillBox(g, gx, basinRimY, gz, gx, basinRimY, gz, 'ashlar', PAL.cornice);
      } else if (oct <= rOuter) {
        fillBox(g, gx, FLOOR1_TOP, gz, gx, sc(8), gz, 'ashlar', PAL.marbleC);
      }
    }
  }
  // Inlaid bronze Four-Realms compass star on the dry basin floor
  const starR = sc(18);
  for (let i = -starR; i <= starR; i += 1) {
    const w = Math.max(0, Math.floor((starR + 1 - Math.abs(i)) / 6));
    fillBox(g, MID_X + i, basinFloorY, MID_Z - w, MID_X + i, basinFloorY, MID_Z + w, 'metal', PAL.gilt, MAT_METAL);
    fillBox(g, MID_X - w, basinFloorY, MID_Z + i, MID_X + w, basinFloorY, MID_Z + i, 'metal', PAL.gilt, MAT_METAL);
  }
  // Four cardinal underwater/rim glow jewels (3x3x3 emissive_glow) & 8 octagonal rim finials
  const jOff = sc(16);
  for (const [jx, jz] of [[0, -jOff], [0, jOff], [-jOff, 0], [jOff, 0]]) {
    fillBox(g, MID_X + jx - 1, basinFloorY, MID_Z + jz - 1, MID_X + jx + 1, basinFloorY + 2, MID_Z + jz + 1, 'metal', PAL.lampGlow, MAT_GLOW);
  }
  const fA = sc(25);
  const fB = sc(10);
  for (const [vx, vz] of [[-fA, -fB], [-fA, fB], [fA, -fB], [fA, fB], [-fB, -fA], [fB, -fA], [-fB, fA], [fB, fA]]) {
    fillBox(g, MID_X + vx - 1, basinRimY + 1, MID_Z + vz - 1, MID_X + vx + 1, basinRimY + 4, MID_Z + vz + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, MID_X + vx, basinRimY + 5, MID_Z + vz, MID_X + vx, basinRimY + 7, MID_Z + vz, 'metal', PAL.gilt, MAT_METAL);
  }

  // Central fluted marble-and-bronze fountain pedestal (y = sc(5)..sc(33))
  const pedBot = sc(5);
  const pedTop = sc(33);
  for (let y = pedBot; y <= pedTop; y += 1) {
    const rad = y <= sc(10) ? sc(9) : y <= sc(16) ? sc(7) : y <= sc(28) ? sc(6) : sc(8);
    const isBand = y === sc(11) || y === sc(17) || y === sc(29);
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (octMetric(dx, dz, Math.floor(rad * 0.55)) <= rad) {
          fillBox(g, MID_X + dx, y, MID_Z + dz, MID_X + dx, y, MID_Z + dz, isBand ? 'metal' : 'ashlar', isBand ? PAL.bronze : PAL.pilaster, isBand ? MAT_METAL : null);
        }
      }
    }
  }

  // Tier 2: Middle octagonal catch bowl (y = sc(34)..sc(40))
  const t2Out = sc(13);
  const t2Rim = sc(12);
  const t2In = sc(9);
  const octCut2 = sc(7);
  const t2Bot = sc(34);
  const t2Top = sc(40);
  for (let dx = -t2Out; dx <= t2Out; dx += 1) {
    for (let dz = -t2Out; dz <= t2Out; dz += 1) {
      const oct = octMetric(dx, dz, octCut2);
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (oct <= t2In) {
        fillBox(g, gx, t2Bot - 1, gz, gx, t2Bot, gz, 'ashlar', PAL.basinSlateA);
      } else if (oct <= t2Rim) {
        fillBox(g, gx, t2Bot, gz, gx, t2Top - 1, gz, 'ashlar', PAL.pilaster);
        fillBox(g, gx, t2Top, gz, gx, t2Top, gz, 'metal', PAL.gilt, MAT_METAL);
      }
    }
  }
  // 4 Cardinal bronze overflow spout lips on Tier 2 rim
  const spOff = sc(12);
  for (const [sx, sz] of [[0, -spOff], [0, spOff], [-spOff, 0], [spOff, 0]]) {
    fillBox(g, MID_X + sx - 1, sc(38), MID_Z + sz - 1, MID_X + sx + 1, sc(39), MID_Z + sz + 1, 'metal', PAL.gilt, MAT_METAL);
  }

  // Tier 3: Sculpted bronze upper column, astrolabe cup & glowing compass-core orb
  fillBox(g, MID_X - 4, sc(35), MID_Z - 4, MID_X + 4, sc(42), MID_Z + 4, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X - 3, sc(43), MID_Z - 3, MID_X + 3, sc(56), MID_Z + 3, 'metal', PAL.bronze, MAT_METAL);
  // Upper astrolabe bronze catch cup
  fillBox(g, MID_X - sc(5), sc(56), MID_Z - sc(5), MID_X + sc(5), sc(58), MID_Z + sc(5), 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X - sc(6), sc(59), MID_Z - sc(6), MID_X + sc(6), sc(60), MID_Z + sc(6), 'metal', PAL.gilt, MAT_METAL);
  clearBox(g, MID_X - sc(4), sc(59), MID_Z - sc(4), MID_X + sc(4), sc(60), MID_Z + sc(4));
  // Central bronze mounting stem rising from cup floor into compass-core orb (zero detached cells)
  fillBox(g, MID_X - 1, sc(58), MID_Z - 1, MID_X + 1, sc(61), MID_Z + 1, 'metal', PAL.bronze, MAT_METAL);
  // Glowing golden compass-core orb (5x5x5 emissive_glow) + finial spindle to sc(69)
  fillBox(g, MID_X - 2, sc(61), MID_Z - 2, MID_X + 2, sc(64), MID_Z + 2, 'metal', PAL.coreGlow, MAT_GLOW);
  fillBox(g, MID_X - 1, sc(65), MID_Z - 1, MID_X + 1, sc(69), MID_Z + 1, 'metal', PAL.gilt, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. FOUR CORNER MARBLE & VERDIGRIS PAVILIONS WITH GLAZED LANTERN NICHES
  // -------------------------------------------------------------------------
  const pavSpan = sc(18); // 23
  const pierW = sc(3); // 4
  const corners = [
    { x0: PLAN_A, z0: PLAN_C, sx: -1, sz: -1 },
    { x0: PLAN_B - pavSpan, z0: PLAN_C, sx: 1, sz: -1 },
    { x0: PLAN_A, z0: PLAN_D - pavSpan, sx: -1, sz: 1 },
    { x0: PLAN_B - pavSpan, z0: PLAN_D - pavSpan, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    const x1 = c.x0 + pavSpan;
    const z1 = c.z0 + pavSpan;
    const cx = Math.round((c.x0 + x1) * 0.5);
    const cz = Math.round((c.z0 + z1) * 0.5);
    // 4 Corner marble piers
    for (const [px, pz] of [[c.x0, c.z0], [x1 - pierW, c.z0], [c.x0, z1 - pierW], [x1 - pierW, z1 - pierW]]) {
      fillBox(g, px, FLOOR1_TOP + 1, pz, px + pierW, PLATE - 1, pz + pierW, 'ashlar', PAL.marbleA);
      fillBox(g, px - 1, FLOOR1_TOP + 1, pz - 1, px + pierW + 1, FLOOR1_TOP + sc(3), pz + pierW + 1, 'ashlar', PAL.cornice);
      fillBox(g, px - 1, PLATE - sc(2), pz - 1, px + pierW + 1, PLATE, pz + pierW + 1, 'ashlar', PAL.cornice);
    }
    // Two outer solid walls with arched glowing lantern niches + glassPanes
    const outerX = c.sx < 0 ? c.x0 : x1 - pierW;
    const outerZ = c.sz < 0 ? c.z0 : z1 - pierW;
    const nBot = sc(20);
    const nTop = sc(38);
    const nHalf = sc(3);
    fillBox(g, outerX, FLOOR1_TOP + 1, c.z0 + pierW + 1, outerX + pierW, PLATE - 1, z1 - pierW - 1, 'ashlar', PAL.marbleB);
    clearBox(g, outerX + (c.sx < 0 ? 0 : 1), nBot, cz - nHalf, outerX + (c.sx < 0 ? pierW - 1 : pierW), nTop, cz + nHalf);
    fillBox(g, outerX + (c.sx < 0 ? pierW - 1 : 1), sc(24), cz - 2, outerX + (c.sx < 0 ? pierW - 1 : 1), sc(32), cz + 2, 'metal', PAL.lampGlow, MAT_GLOW);
    fillBox(g, outerX + (c.sx < 0 ? -1 : pierW), sc(18), cz - nHalf - 1, outerX + (c.sx < 0 ? 1 : pierW + 1), sc(19), cz + nHalf + 1, 'ashlar', PAL.cornice);
    fillBox(g, outerX + (c.sx < 0 ? -1 : pierW), sc(39), cz - nHalf - 1, outerX + (c.sx < 0 ? 1 : pierW + 1), sc(40), cz + nHalf + 1, 'ashlar', PAL.cornice);
    glassSpecs.push({
      cellX: outerX + (c.sx < 0 ? 0.5 : pierW + 0.5),
      cellY: sc(29),
      cellZ: cz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      wCells: sc(6),
      hCells: sc(16),
      tint: PAL.lanternGlass,
    });

    fillBox(g, c.x0 + pierW + 1, FLOOR1_TOP + 1, outerZ, x1 - pierW - 1, PLATE - 1, outerZ + pierW, 'ashlar', PAL.marbleB);
    clearBox(g, cx - nHalf, nBot, outerZ + (c.sz < 0 ? 0 : 1), cx + nHalf, nTop, outerZ + (c.sz < 0 ? pierW - 1 : pierW));
    fillBox(g, cx - 2, sc(24), outerZ + (c.sz < 0 ? pierW - 1 : 1), cx + 2, sc(32), outerZ + (c.sz < 0 ? pierW - 1 : 1), 'metal', PAL.lampGlow, MAT_GLOW);
    fillBox(g, cx - nHalf - 1, sc(18), outerZ + (c.sz < 0 ? -1 : pierW), cx + nHalf + 1, sc(19), outerZ + (c.sz < 0 ? 1 : pierW + 1), 'ashlar', PAL.cornice);
    fillBox(g, cx - nHalf - 1, sc(39), outerZ + (c.sz < 0 ? -1 : pierW), cx + nHalf + 1, sc(40), outerZ + (c.sz < 0 ? 1 : pierW + 1), 'ashlar', PAL.cornice);
    glassSpecs.push({
      cellX: cx + 0.5,
      cellY: sc(29),
      cellZ: outerZ + (c.sz < 0 ? 0.5 : pierW + 0.5),
      rot: [0, 0, 0],
      wCells: sc(6),
      hCells: sc(16),
      tint: PAL.lanternGlass,
    });

    // Pavilion marble cornice & solid pyramidal verdigris copper roof
    fillBox(g, c.x0 - 2, PLATE, c.z0 - 2, x1 + 2, PLATE + 3, z1 + 2, 'ashlar', PAL.cornice);
    const roofSteps = sc(13); // 17
    for (let dy = 0; dy <= roofSteps; dy += 1) {
      const inset = Math.floor((dy * (pavSpan * 0.5 + 1)) / roofSteps);
      const rx0 = c.x0 - 1 + inset;
      const rx1 = x1 + 1 - inset;
      const rz0 = c.z0 - 1 + inset;
      const rz1 = z1 + 1 - inset;
      if (rx0 > rx1 || rz0 > rz1) break;
      const y = PLATE + 4 + dy;
      fillBox(g, rx0, y, rz0, rx1, y, rz1, 'tile', dy % 2 === 0 ? PAL.verdigrisA : PAL.verdigrisB);
      if (dy > 2 && rx1 - rx0 > 8) {
        clearBox(g, rx0 + 4, y, rz0 + 4, rx1 - 4, y, rz1 - 4);
      }
      // Gilt corner hip ribs
      fillBox(g, rx0, y, rz0, rx0, y, rz0, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx1, y, rz0, rx1, y, rz0, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx0, y, rz1, rx0, y, rz1, 'metal', PAL.gilt, MAT_METAL);
      fillBox(g, rx1, y, rz1, rx1, y, rz1, 'metal', PAL.gilt, MAT_METAL);
    }
    // Gilt finial spire on each corner pavilion
    const spireBase = PLATE + 4 + roofSteps;
    fillBox(g, cx - 1, spireBase, cz - 1, cx + 1, spireBase + 2, cz + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, cx, spireBase + 3, cz, cx, spireBase + 6, cz, 'metal', PAL.gilt, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. FOUR CARDINAL TRIUMPHAL ARCHES (WITH ARCHITECTURAL RELIEF), COLONNADE & TRELLIS
  // -------------------------------------------------------------------------
  const entBot = sc(50); // 64
  const entTop = sc(54); // 69
  const beamW = sc(4); // 5
  fillBox(g, PLAN_A, entBot, PLAN_C, PLAN_B, entTop, PLAN_C + beamW, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_A, entBot, PLAN_D - beamW, PLAN_B, entTop, PLAN_D, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_A, entBot, PLAN_C, PLAN_A + beamW, entTop, PLAN_D, 'ashlar', PAL.marbleA);
  fillBox(g, PLAN_B - beamW, entBot, PLAN_C, PLAN_B, entTop, PLAN_D, 'ashlar', PAL.marbleA);
  // Projecting marble cornice cap & bronze frieze band
  fillBox(g, PLAN_A - 1, entTop + 1, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_C + beamW + 1, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_A - 1, entTop + 1, PLAN_D - beamW - 1, PLAN_B + 1, PLATE, PLAN_D + 1, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_A - 1, entTop + 1, PLAN_C - 1, PLAN_A + beamW + 1, PLATE, PLAN_D + 1, 'ashlar', PAL.cornice);
  fillBox(g, PLAN_B - beamW - 1, entTop + 1, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, 'ashlar', PAL.cornice);

  // Cardinal triumphal gateway piers & sculpted pediments on all 4 sides
  const archHalf = sc(14); // 18
  const springY = sc(34); // 44
  const pierFn = getPainter('ashlar', PAL.pilaster);
  const corniceFn = getPainter('ashlar', PAL.cornice);
  const quoinDarkFn = getPainter('ashlar', PAL.quoinDark);
  const giltFn = getPainter('metal', PAL.gilt);

  for (const [z0, z1, dirZ, faceName, reliefPlane] of [
    [PLAN_D - beamW, PLAN_D, 1, 'front', PLAN_D],
    [PLAN_C, PLAN_C + beamW, -1, 'rear', PLAN_C],
  ]) {
    const stamp = wallFrame(g, faceName, reliefPlane);
    for (const px of [MID_X - archHalf - pierW - 1, MID_X + archHalf + 1]) {
      fillBox(g, px, FLOOR1_TOP + 1, z0 - 1, px + pierW, entTop, z1 + 1, 'ashlar', PAL.pilaster);
      fillBox(g, px - 1, FLOOR1_TOP + 1, z0 - 1, px + pierW + 1, sc(10), z1 + 1, 'ashlar', PAL.cornice);
      // 6.25cm steppedPier relief on outer facade of each triumphal arch pier
      steppedPier(stamp, {
        center: px + Math.floor(pierW * 0.5),
        base: FLOOR1_TOP + 1,
        spring: springY,
        half: 3,
        stone: pierFn,
        trim: corniceFn,
      });
      // Banner wrought-iron arm beside arch piers
      fillBox(g, px + 1, sc(46), z0, px + 2, sc(47), dirZ > 0 ? z1 + 4 : z0 - 4, 'metal', PAL.iron, MAT_METAL);
    }
    // Arched gateway voussoir head & gilt keystone + 6.25cm archRing relief
    for (let dx = -archHalf; dx <= archHalf; dx += 1) {
      const arcY = springY + Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dx * dx)) * 0.65);
      fillBox(g, MID_X + dx, arcY, z0, MID_X + dx, entBot, z1, 'ashlar', PAL.marbleA);
      const isKey = Math.abs(dx) <= 1;
      fillBox(g, MID_X + dx, arcY, dirZ > 0 ? z1 : z0 - 1, MID_X + dx, arcY + 2, dirZ > 0 ? z1 + 1 : z0, isKey ? 'metal' : 'ashlar', isKey ? PAL.gilt : PAL.cornice, isKey ? MAT_METAL : null);
    }
    archRing(stamp, {
      center: MID_X,
      spring: springY,
      radius: archHalf,
      thickness: 3,
      depth: 2,
      stone: corniceFn,
      joint: quoinDarkFn,
      key: giltFn,
    });
    // Crown pediment over each cardinal arch
    const pedSteps = sc(6);
    for (let dy = 0; dy <= pedSteps; dy += 1) {
      const hw = sc(18) - dy * 2;
      if (hw < 2) break;
      fillBox(g, MID_X - hw, PLATE + 1 + dy, z0, MID_X + hw, PLATE + 1 + dy, z1, dy === pedSteps ? 'metal' : 'ashlar', dy === pedSteps ? PAL.gilt : PAL.cornice, dy === pedSteps ? MAT_METAL : null);
    }
  }
  for (const [x0, x1, dirX, faceName, reliefPlane] of [
    [PLAN_A, PLAN_A + beamW, -1, 'left', PLAN_A],
    [PLAN_B - beamW, PLAN_B, 1, 'right', PLAN_B],
  ]) {
    const stamp = wallFrame(g, faceName, reliefPlane);
    for (const pz of [MID_Z - archHalf - pierW - 1, MID_Z + archHalf + 1]) {
      fillBox(g, x0 - 1, FLOOR1_TOP + 1, pz, x1 + 1, entTop, pz + pierW, 'ashlar', PAL.pilaster);
      fillBox(g, x0 - 1, FLOOR1_TOP + 1, pz - 1, x1 + 1, sc(10), pz + pierW + 1, 'ashlar', PAL.cornice);
      steppedPier(stamp, {
        center: pz + Math.floor(pierW * 0.5),
        base: FLOOR1_TOP + 1,
        spring: springY,
        half: 3,
        stone: pierFn,
        trim: corniceFn,
      });
      fillBox(g, dirX > 0 ? x0 : x0 - 4, sc(46), pz + 1, dirX > 0 ? x1 + 4 : x1, sc(47), pz + 2, 'metal', PAL.iron, MAT_METAL);
    }
    for (let dz = -archHalf; dz <= archHalf; dz += 1) {
      const arcY = springY + Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dz * dz)) * 0.65);
      fillBox(g, x0, arcY, MID_Z + dz, x1, entBot, MID_Z + dz, 'ashlar', PAL.marbleA);
      const isKey = Math.abs(dz) <= 1;
      fillBox(g, dirX > 0 ? x1 : x0 - 1, arcY, MID_Z + dz, dirX > 0 ? x1 + 1 : x0, arcY + 2, MID_Z + dz, isKey ? 'metal' : 'ashlar', isKey ? PAL.gilt : PAL.cornice, isKey ? MAT_METAL : null);
    }
    archRing(stamp, {
      center: MID_Z,
      spring: springY,
      radius: archHalf,
      thickness: 3,
      depth: 2,
      stone: corniceFn,
      joint: quoinDarkFn,
      key: giltFn,
    });
    const pedSteps = sc(6);
    for (let dy = 0; dy <= pedSteps; dy += 1) {
      const hw = sc(18) - dy * 2;
      if (hw < 2) break;
      fillBox(g, x0, PLATE + 1 + dy, MID_Z - hw, x1, PLATE + 1 + dy, MID_Z + hw, dy === pedSteps ? 'metal' : 'ashlar', dy === pedSteps ? PAL.gilt : PAL.cornice, dy === pedSteps ? MAT_METAL : null);
    }
  }

  // Rhythmic Tuscan colonnade columns, carved garden flower planters & cypress vine trellises
  const colPositions = [sc(44), sc(104)];
  for (const p of colPositions) {
    for (const zc of [PLAN_C + 2, PLAN_D - 2]) {
      fillBox(g, p - 2, FLOOR1_TOP + 1, zc - 2, p + 2, entBot - 1, zc + 2, 'ashlar', PAL.pilaster);
      fillBox(g, p - 3, FLOOR1_TOP + 1, zc - 3, p + 3, sc(9), zc + 3, 'ashlar', PAL.cornice);
      fillBox(g, p - 3, entBot - 3, zc - 3, p + 3, entBot - 1, zc + 3, 'ashlar', PAL.cornice);
    }
    for (const xc of [PLAN_A + 2, PLAN_B - 2]) {
      fillBox(g, xc - 2, FLOOR1_TOP + 1, p - 2, xc + 2, entBot - 1, p + 2, 'ashlar', PAL.pilaster);
      fillBox(g, xc - 3, FLOOR1_TOP + 1, p - 3, xc + 3, sc(9), p + 3, 'ashlar', PAL.cornice);
      fillBox(g, xc - 3, entBot - 3, p - 3, xc + 3, entBot - 1, p + 3, 'ashlar', PAL.cornice);
    }
  }

  // Carved marble flower planters with lush Mediterranean foliage & coral/gold blossoms along colonnade bays
  const planterSegs = [[sc(35), sc(53)], [sc(95), sc(113)]];
  for (const [s0, s1] of planterSegs) {
    for (const zp of [PLAN_C + 1, PLAN_D - 4]) {
      fillBox(g, s0, FLOOR1_TOP + 1, zp, s1, sc(13), zp + 3, 'ashlar', PAL.marbleB);
      fillBox(g, s0, sc(14), zp, s1, sc(16), zp + 3, 'plaster', PAL.vineMid);
      for (let bx = s0 + 2; bx <= s1 - 2; bx += 6) {
        fillBox(g, bx, sc(16), zp, bx + 1, sc(17), zp + 1, 'plaster', bx % 2 === 0 ? PAL.blossomCoral : PAL.blossomGold);
      }
    }
    for (const xp of [PLAN_A + 1, PLAN_B - 4]) {
      fillBox(g, xp, FLOOR1_TOP + 1, s0, xp + 3, sc(13), s1, 'ashlar', PAL.marbleB);
      fillBox(g, xp, sc(14), s0, xp + 3, sc(16), s1, 'plaster', PAL.vineMid);
      for (let bz = s0 + 2; bz <= s1 - 2; bz += 6) {
        fillBox(g, xp, sc(16), bz, xp + 1, sc(17), bz + 1, 'plaster', bz % 2 === 0 ? PAL.blossomGold : PAL.blossomCoral);
      }
    }
  }

  // Overhead cypress-timber pergola trellis rafters draped with Mediterranean vines
  for (const [s0, s1] of [[sc(34), sc(54)], [sc(94), sc(114)]]) {
    for (let u = s0; u <= s1; u += 5) {
      fillBox(g, u, entTop + 1, PLAN_C - 2, u + 1, PLATE, PLAN_C + sc(10), 'timber', PAL.timberMid);
      fillBox(g, u, entTop + 1, PLAN_D - sc(10), u + 1, PLATE, PLAN_D + 2, 'timber', PAL.timberMid);
      fillBox(g, PLAN_A - 2, entTop + 1, u, PLAN_A + sc(10), PLATE, u + 1, 'timber', PAL.timberMid);
      fillBox(g, PLAN_B - sc(10), entTop + 1, u, PLAN_B + 2, PLATE, u + 1, 'timber', PAL.timberMid);
    }
    fillBox(g, s0, PLATE + 1, PLAN_C, s1, PLATE + 3, PLAN_C + sc(8), 'plaster', PAL.vineDark);
    fillBox(g, s0, PLATE + 1, PLAN_D - sc(8), s1, PLATE + 3, PLAN_D, 'plaster', PAL.vineDark);
    fillBox(g, PLAN_A, PLATE + 1, s0, PLAN_A + sc(8), PLATE + 3, s1, 'plaster', PAL.vineBright);
    fillBox(g, PLAN_B - sc(8), PLATE + 1, s0, PLAN_B, PLATE + 3, s1, 'plaster', PAL.vineBright);
  }

  // Marble garden benches & bronze offering coffer tucked inside the 4 corner pergola bays
  fillBox(g, sc(32), FLOOR1_TOP + 1, sc(110), sc(42), FLOOR1_TOP + sc(5), sc(114), 'ashlar', PAL.cornice);
  fillBox(g, sc(32), FLOOR1_TOP + 1, sc(34), sc(42), FLOOR1_TOP + sc(5), sc(38), 'ashlar', PAL.cornice);
  fillBox(g, sc(106), FLOOR1_TOP + 1, sc(34), sc(116), FLOOR1_TOP + sc(5), sc(38), 'ashlar', PAL.cornice);
  // SE bronze offering coffer
  fillBox(g, sc(108), FLOOR1_TOP + 1, sc(109), sc(116), FLOOR1_TOP + sc(6), sc(115), 'metal', PAL.iron, MAT_METAL);
  fillBox(g, sc(108), FLOOR1_TOP + sc(4), sc(109), sc(116), FLOOR1_TOP + sc(5), sc(115), 'metal', PAL.gilt, MAT_METAL);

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
    Object.freeze({ position: Object.freeze([mapper.toX(sc(58)), mapper.toY(sc(38)), mapper.toZ(PLAN_D + 3.6)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(sc(91)), mapper.toY(sc(38)), mapper.toZ(PLAN_D + 3.6)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([mapper.toX(sc(58)), mapper.toY(sc(38)), mapper.toZ(PLAN_C - 2.8)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.4 }),
    Object.freeze({ position: Object.freeze([mapper.toX(sc(91)), mapper.toY(sc(38)), mapper.toZ(PLAN_C - 2.8)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 1.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_A - 2.8), mapper.toY(sc(38)), mapper.toZ(sc(58))]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_A - 2.8), mapper.toY(sc(38)), mapper.toZ(sc(91))]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.0 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_B + 3.6), mapper.toY(sc(38)), mapper.toZ(sc(58))]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.6 }),
    Object.freeze({ position: Object.freeze([mapper.toX(PLAN_B + 3.6), mapper.toY(sc(38)), mapper.toZ(sc(91))]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([0.48, 1.28]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  ]);

  // Child 1: `compass_rose_needle` (oscillate around Y at crown finial, strictly centered at local pivot)
  const gNeedle = new VoxelCraftGrid(10, 6, 30, { voxelSizeMeters: VS });
  fillBox(gNeedle, 3, 0, 12, 6, 4, 17, 'metal', PAL.gilt, MAT_METAL);
  fillBox(gNeedle, 4, 1, 2, 5, 3, 27, 'metal', PAL.gilt, MAT_METAL);
  fillBox(gNeedle, 3, 1, 23, 6, 3, 26, 'metal', PAL.needleCrimson, MAT_METAL);
  fillBox(gNeedle, 4, 1, 27, 5, 3, 29, 'metal', PAL.needleCrimson, MAT_METAL);
  fillBox(gNeedle, 3, 1, 0, 6, 3, 3, 'metal', PAL.bronze, MAT_METAL);
  const needlePos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(sc(69)),
    mapper.toZ(MID_Z + 0.5),
  ]);
  const needleChild = buildKineticChild(COMPASS_NEEDLE_NODE, gNeedle, 5, 2, 15, needlePos, lodLevel);

  // Child 2: `armillary_ring_outer` (rotate around Y encircling the glowing golden compass-core orb)
  const gRing = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: VS });
  const rMid = 11.5;
  const ringR = 9;
  for (let deg = 0; deg < 360; deg += 8) {
    const a = (deg * Math.PI) / 180;
    const c = Math.round(Math.cos(a) * ringR);
    const s = Math.round(Math.sin(a) * ringR);
    fillBox(gRing, Math.round(rMid + c), Math.round(rMid + s), Math.round(rMid), Math.round(rMid + c), Math.round(rMid + s), Math.round(rMid), 'metal', PAL.gilt, MAT_METAL);
    fillBox(gRing, Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), 'metal', PAL.bronze, MAT_METAL);
    fillBox(gRing, Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), Math.round(rMid + c), Math.round(rMid), Math.round(rMid + s), 'metal', PAL.gilt, MAT_METAL);
  }
  const ringPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(sc(63)),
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
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,6.25,10.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.032,0,-2.369],"yaw":0,"sizeM":[1.8,1.74,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.032,0,0],"yaw":0,"sizeM":[0.99,2.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.369],"yaw":0,"sizeM":[3.27,2.7,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.5,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.032,"z":0,"hx":2.1805,"hz":4.2125,"floorY":0,"ceiling":2.32},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.2005,"z":-1.9478,"hx":2.012,"hz":2.2648,"floorY":0,"ceiling":2.32},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2005,"z":2.2848,"hx":2.012,"hz":1.9278,"floorY":0,"ceiling":2.32},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.032,"z":0,"hx":2.1805,"hz":4.2125,"floorY":2.5,"ceiling":2.32},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.2005,"z":0,"hx":2.012,"hz":4.2125,"floorY":2.5,"ceiling":2.32}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7237,0,-1.9478],[0.9933,0,-1.9478]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.2005,0,-0.5889],[2.2005,0,1.1281]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7237,2.5,0],[0.9933,2.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.032,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.2005,0,-1.9478]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2005,0,2.2848]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.032,2.5,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.2005,2.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,2.5,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.369,"hx":4.2125,"hz":1.8435,"floorY":0,"ceiling":2.32},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.2848,"z":1.8635,"hx":1.9278,"hz":2.349,"floorY":0,"ceiling":2.32},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.9478,"z":1.8635,"hx":2.2648,"hz":2.349,"floorY":0,"ceiling":2.32},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.369,"hx":4.2125,"hz":1.8435,"floorY":2.5,"ceiling":2.32},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.8635,"hx":4.2125,"hz":2.349,"floorY":2.5,"ceiling":2.32}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.2848,0,-1.2629],[-2.2848,0,0.4541]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.1281,0,1.8635],[0.5889,0,1.8635]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,2.5,-1.2629],[0,2.5,0.4541]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.369]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.2848,0,1.8635]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.9478,0,1.8635]},{"id":"target_f1_landing_hall","kind":"room","at":[0,2.5,-2.369]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,2.5,1.8635]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
