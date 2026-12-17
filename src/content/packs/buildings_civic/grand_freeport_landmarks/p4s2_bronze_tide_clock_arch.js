/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_bronze_tide_clock_arch.js
 * Phase 4 (Wave P4B07 Seat neon03) Building Upgrade:
 * `c9_fpt_bronze_tide_clock_arch` - Bronze Tide-Clock Harbor Archway (青铜潮汐钟拱).
 *
 * Architectural & Engineering Guarantees:
 *  - Monumental two-story Freeport harbor limestone & bronze triumphal tide-clock archway
 *    grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    full dark quay plinth with coastal tide-moss accents, bronze mooring bollards, and
 *    +Z/-Z stepped harbor thoroughfare approaches; central coffered barrel-vaulted through-
 *    archway with hanging whale-oil vault lanterns; flanking West Customs & Stair Hall and
 *    East Harbormaster Inspection Room; four-sided rusticated ashlar pilasters, corner quoins,
 *    recessed bronze whale-oil lantern alcoves (`emissive_glow >= 2x2x2`), glazed mullioned
 *    windows (`glassPanes`), Freeport crimson/teal harbor banners (`clothParts`); monumental
 *    South (+Z) and North (-Z) toothed-bronze tide-clock dials with glowing cardinal tide
 *    markers; spanning 2F Clockwork Gear-Room Gallery connected via a wide 1:2 switchback
 *    oak staircase inside the West pier (`levels_disconnected = false`, `detached_cells = 0`);
 *    flanking solid blue-slate hipped pavilion roofs, central clock-attic pediment, open
 *    4-arched bronze bell belfry, verdigris copper dome, and gilt sea-compass finial.
 *  - Three separable movable child submeshes (`tide_clock_hand_south` clock,
 *    `tide_clock_hand_north` clock, `harbor_tide_bell` oscillate) with strictly local vertices
 *    centered around pivot (zero double offset), `position`/`pivot`/`rotation`/`isBone`, and
 *    `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)`
 *    without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_bronze_tide_clock_arch';

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 160; // 12.80m X
const GRID_H = 148; // 11.84m Y
const GRID_D = 128; // 10.24m Z

// Outer grounded quay plinth footprint (strictly occupied -> exact tight bbox)
// X spans 6..154 (center = 80.5), Z spans 6..122 (center = 64.5), Y spans 0..144
const EXT_X0 = 6;
const EXT_X1 = 154;
const EXT_Z0 = 6;
const EXT_Z1 = 122;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 80.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 64.5

// Main limestone archway envelope (even-aligned for clean LOD1 downsampling)
const PLAN_A = 14;
const PLAN_B = 146;
const PLAN_C = 18;
const PLAN_D = 110;
const MID_X = 80;
const MID_Z = 64;
const WALL_T = 4;

// Central through-archway span (36 cells = 2.88m clear width)
const ARCH_X0 = 62;
const ARCH_X1 = 98;
const ARCH_SPRING_Y = 28;
const ARCH_RADIUS = 18;

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 6; // 0.48m quay harbor thoroughfare & pier hall floor
const FLOOR2_SLAB_Y0 = 50;
const FLOOR2_SLAB_Y1 = 51;
const FLOOR2_TOP = 52; // 4.16m 2F spanning clockwork gear-room gallery (3.52m clear 1F)
const PLATE = 94; // 7.52m classical dentil cornice eave plate (3.36m clear 2F)

// Clock dial center height
const CLOCK_CY = 73;

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const HAND_SOUTH_NODE = 'tide_clock_hand_south';
const HAND_NORTH_NODE = 'tide_clock_hand_north';
const TIDE_BELL_NODE = 'harbor_tide_bell';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Freeport Harbor Limestone & Bronze Palette (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  plinthDark: 0x3b4048,
  plinthMid: 0x525963,
  plinthTrim: 0x6f767f,
  tideMossA: 0x3c6252,
  tideMossB: 0x4c7761,
  wallMain: 0xc8c1b2,
  wallMid: 0xb5ae9e,
  wallShadow: 0x5a5752,
  quoinLight: 0xd9d2c3,
  quoinDark: 0x9b9486,
  pilaster: 0xc0b8a8,
  cornice: 0xdfd8c9,
  oak: 0x5c3c24,
  plank: 0x8f6642,
  plankLight: 0xb2875c,
  slateRoof: 0x3d5163,
  slateSub: 0x314252,
  slateDark: 0x222e3a,
  iron: 0x2e343c,
  bronze: 0x9c6d3b,
  gilt: 0xd4a24a,
  verdigris: 0x4b8e7b,
  bannerCrimson: 0x9e3229,
  bannerTeal: 0x2f6d7a,
  chartIvory: 0xede3cc,
  lanternGlow: 0xffb84d,
  dialGlow: 0xffe082,
  harborGlass: 0x88bac4,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.52m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.36m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(34 * VS).toFixed(4), // 2.72m
    height: +(38 * VS).toFixed(4), // 3.04m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 34,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_harbor_archway_passage_1f',
      name: '一层中央双券青石通港门拱通道',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'harbor_archway_passage',
    }),
    Object.freeze({
      id: 'west_customs_guard_stair_hall_1f',
      name: '一层西墩港务守卫与折返楼梯厅',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'customs_guard_hall',
    }),
    Object.freeze({
      id: 'east_harbormaster_customs_room_1f',
      name: '一层东墩港务官查验与税箱室',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'harbormaster_customs_room',
    }),
    Object.freeze({
      id: 'clockwork_gear_gallery_2f',
      name: '二层跨拱青铜潮汐齿轮机房长廊',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'clockwork_gear_gallery',
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({
      id: 'east_customs_counter_zone',
      floor: 0,
      bounds: Object.freeze([toStaticX(106), toStaticZ(38), toStaticX(138), toStaticZ(90)]),
      tag: 'harbormaster_customs_counter',
    }),
    Object.freeze({
      id: 'clockwork_drafting_zone',
      floor: 1,
      bounds: Object.freeze([toStaticX(108), toStaticZ(48), toStaticX(138), toStaticZ(82)]),
      tag: 'tidal_chart_drafting_table',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: HAND_SOUTH_NODE,
    mode: 'clock',
    axis: Object.freeze([0, 0, -1]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(CLOCK_CY + 0.5), toStaticZ(PLAN_D + 3.5)]),
    speed: 0.25,
  }),
  Object.freeze({
    node: HAND_NORTH_NODE,
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(CLOCK_CY + 0.5), toStaticZ(PLAN_C - 2.5)]),
    speed: 0.25,
  }),
  Object.freeze({
    node: TIDE_BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(125), toStaticZ(MID_Z + 0.5)]),
    amplitude: 0.22,
    speed: 1.35,
  }),
]);

// Top-level lazy static furnishingMeta (strictly aligned with atomicSpec sockets)
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'customs_strongbox',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'east_customs_desk_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(112), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(120), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(110), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
    }),
    Object.freeze({
      id: 'customs_strongbox_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(128), y: toStaticY(FLOOR1_TOP), z: toStaticZ(42) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(132), y: toStaticY(FLOOR1_TOP + 6), z: toStaticZ(32) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(126), y: toStaticY(FLOOR1_TOP), z: toStaticZ(44) }),
      }),
    }),
    Object.freeze({
      id: 'tide_clock_regulator_socket',
      part: HAND_SOUTH_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP), z: toStaticZ(84) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP + 12), z: toStaticZ(94) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP), z: toStaticZ(80) }),
      }),
    }),
    Object.freeze({
      id: 'harbor_arch_beacon_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 6) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(40), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 8) }),
      }),
    }),
  ]),
});

// Top-level lazy static atomicSpec v1 (passes readAtomicSpec without calling build())
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'harbormaster_customs_station',
      kind: 'station',
      domain: 'trade',
      socket: 'east_customs_desk_socket',
      at: Object.freeze([toStaticX(120), toStaticY(FLOOR1_TOP + 10), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'customs_strongbox_storage',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['manifest', 'coin', 'chart', 'spice']),
      socket: 'customs_strongbox_socket',
      at: Object.freeze([toStaticX(132), toStaticY(FLOOR1_TOP + 6), toStaticZ(32)]),
    }),
    Object.freeze({
      id: 'tide_clock_regulator_station',
      kind: 'station',
      domain: 'crafting',
      node: HAND_SOUTH_NODE,
      socket: 'tide_clock_regulator_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR2_TOP + 12), toStaticZ(94)]),
    }),
    Object.freeze({
      id: 'harbor_arch_whale_oil_light',
      kind: 'light',
      socket: 'harbor_arch_beacon_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(40), toStaticZ(MID_Z)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'fpt_bronze_tide_clock_arch',
  name: '青铜潮汐钟拱',
  nameEn: 'Bronze Tide-Clock Harbor Archway',
  category: 'building',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'clock_archway',
  stories: 2,
  floors: 2,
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

// Recessed glazed harbor window on Z-facing wall (South +Z or North -Z)
function stampWindowZ(g, cx, y0, zWall, dirZ, halfW, h, glassSpecs, isFar) {
  const zOut = zWall + dirZ;
  const zIn = zWall - dirZ * (WALL_T - 1);
  fillBox(g, cx - halfW - 2, y0 - 2, zWall, cx + halfW + 2, y0 + h + 1, zOut + dirZ, 'ashlar', PAL.pilaster);
  clearBox(g, cx - halfW, y0, Math.min(zIn, zOut + dirZ), cx + halfW, y0 + h - 1, Math.max(zIn, zOut + dirZ));
  fillBox(g, cx - halfW - 3, y0 - 2, zWall, cx + halfW + 3, y0 - 1, zOut + dirZ * 2, 'ashlar', PAL.cornice);
  fillBox(g, cx - halfW - 3, y0 + h + 1, zWall, cx + halfW + 3, y0 + h + 2, zOut + dirZ * 2, 'ashlar', PAL.cornice);
  fillBox(g, cx - 1, y0 + h + 1, zOut, cx + 1, y0 + h + 3, zOut + dirZ * 2, 'metal', PAL.bronze, MAT_METAL);
  if (!isFar) {
    fillBox(g, cx, y0, zWall - dirZ, cx, y0 + h - 1, zWall - dirZ, 'metal', PAL.bronze, MAT_METAL);
    const midY = y0 + Math.floor(h * 0.5);
    fillBox(g, cx - halfW, midY, zWall - dirZ, cx + halfW, midY, zWall - dirZ, 'metal', PAL.gilt, MAT_METAL);
  }
  glassSpecs.push({
    cellX: cx + 0.5,
    cellY: y0 + h * 0.5,
    cellZ: zWall - dirZ * 0.5 + 0.5,
    rot: [0, 0, 0],
    wCells: halfW * 2,
    hCells: h,
    tint: PAL.harborGlass,
  });
}

// Recessed glazed harbor window on X-facing wall (West -X or East +X)
function stampWindowX(g, xWall, dirX, y0, cz, halfW, h, glassSpecs, isFar) {
  const xOut = xWall + dirX;
  const xIn = xWall - dirX * (WALL_T - 1);
  fillBox(g, xWall, y0 - 2, cz - halfW - 2, xOut + dirX, y0 + h + 1, cz + halfW + 2, 'ashlar', PAL.pilaster);
  clearBox(g, Math.min(xIn, xOut + dirX), y0, cz - halfW, Math.max(xIn, xOut + dirX), y0 + h - 1, cz + halfW);
  fillBox(g, xWall, y0 - 2, cz - halfW - 3, xOut + dirX * 2, y0 - 1, cz + halfW + 3, 'ashlar', PAL.cornice);
  fillBox(g, xWall, y0 + h + 1, cz - halfW - 3, xOut + dirX * 2, y0 + h + 2, cz + halfW + 3, 'ashlar', PAL.cornice);
  fillBox(g, xOut, y0 + h + 1, cz - 1, xOut + dirX * 2, y0 + h + 3, cz + 1, 'metal', PAL.bronze, MAT_METAL);
  if (!isFar) {
    fillBox(g, xWall - dirX, y0, cz, xWall - dirX, y0 + h - 1, cz, 'metal', PAL.bronze, MAT_METAL);
    const midY = y0 + Math.floor(h * 0.5);
    fillBox(g, xWall - dirX, midY, cz - halfW, xWall - dirX, midY, cz + halfW, 'metal', PAL.gilt, MAT_METAL);
  }
  glassSpecs.push({
    cellX: xWall - dirX * 0.5 + 0.5,
    cellY: y0 + h * 0.5,
    cellZ: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: halfW * 2,
    hCells: h,
    tint: PAL.harborGlass,
  });
}

// Recessed stone alcove housing a windproof bronze whale-oil lantern (>=2x2x2 emissive_glow)
function stampLanternAlcoveZ(g, cx, y0, zWall, dirZ) {
  const halfW = 5;
  const h = 20;
  // Clear shallow niche in outer wall skin (2 cells deep, leaving inner wall intact)
  clearBox(g, cx - halfW, y0, Math.min(zWall - dirZ, zWall + dirZ), cx + halfW, y0 + h - 4, Math.max(zWall - dirZ, zWall + dirZ));
  // Dark shadow backplate
  fillBox(g, cx - halfW, y0, zWall - dirZ * 2, cx + halfW, y0 + h, zWall - dirZ * 2, 'ashlar', PAL.wallShadow);
  // Projecting stone sill, flanking pilasters & bronze-keyed hood
  fillBox(g, cx - halfW - 2, y0 - 2, zWall, cx + halfW + 2, y0 - 1, zWall + dirZ * 2, 'ashlar', PAL.cornice);
  fillBox(g, cx - halfW - 2, y0, zWall, cx - halfW - 1, y0 + h - 2, zWall + dirZ * 2, 'ashlar', PAL.pilaster);
  fillBox(g, cx + halfW + 1, y0, zWall, cx + halfW + 2, y0 + h - 2, zWall + dirZ * 2, 'ashlar', PAL.pilaster);
  fillBox(g, cx - halfW - 2, y0 + h - 2, zWall - dirZ, cx + halfW + 2, y0 + h, zWall + dirZ * 2, 'ashlar', PAL.cornice);
  fillBox(g, cx - 1, y0 + h - 2, zWall + dirZ, cx + 1, y0 + h + 1, zWall + dirZ * 3, 'metal', PAL.gilt, MAT_METAL);
  // Suspended windproof whale-oil lantern strictly anchored to niche crown (zero detached cells)
  fillBox(g, cx, y0 + 13, zWall, cx, y0 + h - 2, zWall, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, cx - 2, y0 + 12, zWall - dirZ, cx + 2, y0 + 13, zWall + dirZ, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, cx - 2, y0 + 6, zWall - dirZ, cx + 2, y0 + 11, zWall + dirZ, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, cx - 2, y0 + 4, zWall - dirZ, cx + 2, y0 + 5, zWall + dirZ, 'metal', PAL.bronze, MAT_METAL);
}

// Monumental toothed-bronze tide-clock dial (South +Z or North -Z)
function stampTideClockDial(g, cx, cy, zWall, dirZ) {
  const outerR = 16;
  const bezelR = 14;
  const dialR = 11;
  const bronzeFn = getPainter('metal', PAL.bronze);
  const giltFn = getPainter('metal', PAL.gilt);
  const verdFn = getPainter('tile', PAL.verdigris);
  const darkFn = getPainter('tile', PAL.slateDark);

  // Square classical stone surround frame
  fillBox(g, cx - outerR - 2, cy - outerR - 2, zWall, cx + outerR + 2, cy + outerR + 2, zWall + dirZ, 'ashlar', PAL.pilaster);
  fillBox(g, cx - outerR - 3, cy - outerR - 3, zWall, cx + outerR + 3, cy - outerR - 2, zWall + dirZ * 2, 'ashlar', PAL.cornice);
  fillBox(g, cx - outerR - 3, cy + outerR + 2, zWall, cx + outerR + 3, cy + outerR + 3, zWall + dirZ * 2, 'ashlar', PAL.cornice);

  // Corner verdigris & gilt bronze tide-scroll bosses
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      fillBox(g, cx + sx * 13 - 1, cy + sy * 13 - 1, zWall + dirZ, cx + sx * 13 + 1, cy + sy * 13 + 1, zWall + dirZ * 2, 'tile', PAL.verdigris);
      fillBox(g, cx + sx * 13, cy + sy * 13, zWall + dirZ * 2, cx + sx * 13, cy + sy * 13, zWall + dirZ * 3, 'metal', PAL.gilt, MAT_METAL);
    }
  }

  for (let dy = -outerR; dy <= outerR; dy += 1) {
    for (let dx = -outerR; dx <= outerR; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > outerR) continue;
      const angle = Math.atan2(dy, dx);
      const x = cx + dx;
      const y = cy + dy;
      if (r >= bezelR - 0.5) {
        const tooth = Math.cos(angle * 16) > 0.25;
        const depth = tooth ? 3 : 2;
        for (let d = 1; d <= depth; d += 1) {
          g.set(x, y, zWall + dirZ * d, tooth ? giltFn(x, y, zWall) : bronzeFn(x, y, zWall), MAT_METAL);
        }
      } else if (r >= dialR) {
        const boss = Math.cos(angle * 12) > 0.72;
        g.set(x, y, zWall + dirZ, boss ? giltFn(x, y, zWall) : verdFn(x & ~1, y & ~1, zWall), boss ? MAT_METAL : undefined);
        if (boss) g.set(x, y, zWall + dirZ * 2, giltFn(x, y, zWall), MAT_METAL);
      } else {
        // Midnight-slate recessed dial face
        g.set(x, y, zWall, darkFn(x & ~1, y & ~1, zWall));
        g.set(x, y, zWall + dirZ, darkFn(x & ~1, y & ~1, zWall));
        if (Math.abs(r - 7.5) < 0.85) {
          g.set(x, y, zWall + dirZ, bronzeFn(x, y, zWall), MAT_METAL);
        }
      }
    }
  }
  // Cardinal glowing tide-stage markers (High/Ebb/Low/Flood, 2x2x2 emissive_glow)
  for (const [ox, oy] of [[0, 9], [9, 0], [0, -9], [-9, 0]]) {
    fillBox(g, cx + ox - 1, cy + oy - 1, zWall + dirZ, cx + ox, cy + oy, zWall + dirZ * 2, 'metal', PAL.dialGlow, MAT_GLOW);
  }
  // Raised central bronze gear-hub cap
  fillBox(g, cx - 1, cy - 1, zWall + dirZ, cx + 1, cy + 1, zWall + dirZ * 3, 'metal', PAL.gilt, MAT_METAL);
}

// Interior monumental bronze clockwork gear wheel in 2F gear gallery
function stampInteriorGear(g, gx, gy, gz, radius) {
  const bronzeFn = getPainter('metal', PAL.bronze);
  const giltFn = getPainter('metal', PAL.gilt);
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > radius) continue;
      const angle = Math.atan2(dy, dx);
      const isRim = r >= radius - 2.5;
      const isToothGap = r >= radius - 1.2 && Math.cos(angle * 12) < 0;
      if (isToothGap) continue;
      const isHub = r <= 3;
      const isSpoke = !isRim && !isHub && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isRim || isHub || isSpoke) {
        const c = isHub ? giltFn(gx + dx, gy + dy, gz) : bronzeFn(gx + dx, gy + dy, gz);
        g.set(gx + dx, gy + dy, gz - 1, c, MAT_METAL);
        g.set(gx + dx, gy + dy, gz, c, MAT_METAL);
        g.set(gx + dx, gy + dy, gz + 1, c, MAT_METAL);
      }
    }
  }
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
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED QUAY PLINTH, MOORING BOLLARDS & +Z/-Z STEPS (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 3, EXT_Z1, 'ashlar', PAL.plinthDark);
  fillBox(g, EXT_X0 + 2, 4, EXT_Z0 + 2, EXT_X1 - 2, 5, EXT_Z1 - 2, 'ashlar', PAL.plinthMid);
  // Pier bastion foundations & central harbor cobblestone thoroughfare up to FLOOR1_TOP = 6
  fillBox(g, PLAN_A - 4, 5, PLAN_C - 4, PLAN_B + 4, FLOOR1_TOP, PLAN_D + 4, 'ashlar', PAL.plinthTrim);
  // Bronze drainage grates along central archway passage
  for (const gx of [ARCH_X0 + 5, ARCH_X1 - 5]) {
    fillBox(g, gx, FLOOR1_TOP, PLAN_C - 2, gx + 1, FLOOR1_TOP, PLAN_D + 2, 'metal', PAL.iron, MAT_METAL);
  }
  // Stepped +Z and -Z harbor approach stairs from quay deck (y = 4) to thoroughfare (y = 6)
  fillBox(g, ARCH_X0 - 4, 4, PLAN_D + 5, ARCH_X1 + 4, 5, EXT_Z1 - 2, 'ashlar', PAL.cornice);
  fillBox(g, ARCH_X0 - 4, 4, EXT_Z0 + 2, ARCH_X1 + 4, 5, PLAN_C - 5, 'ashlar', PAL.cornice);

  // Iron & bronze harbor mooring bollards flanking both approaches
  for (const bz of [EXT_Z0 + 5, EXT_Z1 - 5]) {
    for (const bx of [ARCH_X0 - 6, ARCH_X1 + 6]) {
      fillBox(g, bx - 1, 5, bz - 1, bx + 1, 11, bz + 1, 'metal', PAL.iron, MAT_METAL);
      fillBox(g, bx - 2, 12, bz - 2, bx + 2, 13, bz + 2, 'metal', PAL.bronze, MAT_METAL);
    }
  }
  // Coastal tide moss along lower quay plinth mortar lines (y = 0..2)
  for (let x = EXT_X0; x <= EXT_X1; x += 12) {
    fillBox(g, x, 0, EXT_Z0, Math.min(EXT_X1, x + 4), 2, EXT_Z0 + 1, 'ashlar', x % 24 === 0 ? PAL.tideMossA : PAL.tideMossB);
    fillBox(g, x, 0, EXT_Z1 - 1, Math.min(EXT_X1, x + 4), 2, EXT_Z1, 'ashlar', x % 24 === 0 ? PAL.tideMossB : PAL.tideMossA);
  }

  // -------------------------------------------------------------------------
  // 2. TWO-STORY LIMESTONE ARCHWAY SHELL, BARREL VAULT & WALKABLE INTERIORS
  // -------------------------------------------------------------------------
  // West and East Pier Bastions + Central Bridge Mass above arch
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, 'ashlar', PAL.wallMain);

  // Carve monumental central through-archway (x = 63..97, z = PLAN_C..PLAN_D, y = 7..46)
  clearBox(g, ARCH_X0 + 1, FLOOR1_TOP + 1, PLAN_C - 2, ARCH_X1 - 1, ARCH_SPRING_Y, PLAN_D + 2);
  for (let dx = -ARCH_RADIUS + 1; dx <= ARCH_RADIUS - 1; dx += 1) {
    const topY = ARCH_SPRING_Y + Math.floor(Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - dx * dx));
    clearBox(g, MID_X + dx, ARCH_SPRING_Y, PLAN_C - 2, MID_X + dx, topY, PLAN_D + 2);
  }

  // Coffered stone & bronze transverse arch ribs inside the through-archway barrel vault
  for (const rz of [PLAN_C + 6, MID_Z - 20, MID_Z, MID_Z + 20, PLAN_D - 6]) {
    for (let dx = -ARCH_RADIUS; dx <= ARCH_RADIUS; dx += 1) {
      const yInner = ARCH_SPRING_Y + Math.floor(Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - dx * dx));
      fillBox(g, MID_X + dx, yInner - 1, rz - 1, MID_X + dx, yInner + 1, rz + 1, 'ashlar', PAL.cornice);
    }
    fillBox(g, ARCH_X0, FLOOR1_TOP + 1, rz - 1, ARCH_X0 + 1, ARCH_SPRING_Y, rz + 1, 'ashlar', PAL.pilaster);
    fillBox(g, ARCH_X1 - 1, FLOOR1_TOP + 1, rz - 1, ARCH_X1, ARCH_SPRING_Y, rz + 1, 'ashlar', PAL.pilaster);
    fillBox(g, ARCH_X0, ARCH_SPRING_Y - 1, rz - 2, ARCH_X0 + 2, ARCH_SPRING_Y, rz + 2, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, ARCH_X1 - 2, ARCH_SPRING_Y - 1, rz - 2, ARCH_X1, ARCH_SPRING_Y, rz + 2, 'metal', PAL.bronze, MAT_METAL);
  }
  // Hanging bronze harbor lanterns suspended from central vault crown (emissive_glow >= 2x2x2)
  for (const lz of [MID_Z - 20, MID_Z, MID_Z + 20]) {
    fillBox(g, MID_X, 42, lz, MID_X, 46, lz, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, MID_X - 2, 41, lz - 2, MID_X + 2, 42, lz + 2, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, MID_X - 1, 38, lz - 1, MID_X + 1, 40, lz + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
    fillBox(g, MID_X - 2, 37, lz - 2, MID_X + 2, 37, lz + 2, 'metal', PAL.iron, MAT_METAL);
  }

  // Carve walkable 1F West Customs Hall & East Harbormaster Room
  clearBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, ARCH_X0 - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  clearBox(g, ARCH_X1 + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Carve walkable 2F Spanning Clockwork Gear-Room Gallery across both piers & central bridge
  clearBox(g, PLAN_A + WALL_T, FLOOR2_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);
  // 2F oak plank deck (y = 50..52)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, 'timber', PAL.plank);

  // Arched interior doorways connecting central passage into West & East 1F pier halls
  for (const dx0 of [ARCH_X0 - WALL_T, ARCH_X1]) {
    clearBox(g, dx0, FLOOR1_TOP + 1, MID_Z - 10, dx0 + WALL_T, 32, MID_Z + 10);
    for (let dz = -10; dz <= 10; dz += 1) {
      const topY = 32 + Math.floor(Math.sqrt(100 - dz * dz) * 0.7);
      clearBox(g, dx0, 32, MID_Z + dz, dx0 + WALL_T, topY, MID_Z + dz);
    }
    fillBox(g, dx0, FLOOR1_TOP, MID_Z - 10, dx0 + WALL_T, FLOOR1_TOP, MID_Z + 10, 'metal', PAL.bronze, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 3. CONTINUOUS 1:2 SWITCHBACK OAK STAIRCASE IN WEST PIER (y = 6 -> 52)
  // -------------------------------------------------------------------------
  // Carve 2F stairwell cutout FIRST (x = 20..39, z = 24..85; z >= 86 stays uncut for wide 2F exit!)
  clearBox(g, 20, FLOOR2_SLAB_Y0 - 1, 24, 39, FLOOR2_TOP + 30, 85);

  // Flight 1 (x = 20..29, 10 cells wide): rises 23 cells (y = 7..29) climbing North z = 85 -> 40
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR1_TOP + 1 + s; // 7..29
    const sz1 = 85 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 20, FLOOR1_TOP + 1, sz0, 29, sy, sz1, 'timber', PAL.oak);
    fillBox(g, 20, sy, sz0, 29, sy, sz1, 'timber', PAL.plankLight);
  }
  // Generous 16-cell-deep Mid-landing at y = 29 (x = 20..39, z = 24..39), solidly grounded
  fillBox(g, 20, FLOOR1_TOP + 1, 24, 39, 28, 39, 'ashlar', PAL.plinthMid);
  fillBox(g, 20, 29, 24, 39, 29, 39, 'timber', PAL.plankLight);

  // Flight 2 (x = 30..39, 10 cells wide): rises 23 cells (y = 30..52) climbing South z = 40 -> 85
  for (let s = 0; s < 23; s += 1) {
    const sy = 30 + s; // 30..52
    const sz0 = 40 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 30, FLOOR1_TOP + 1, sz0, 39, sy, sz1, 'timber', PAL.oak);
    fillBox(g, 30, sy, sz0, 39, sy, sz1, 'timber', PAL.plankLight);
  }
  // 2F stairwell safety balustrade along East edge (x = 40, z = 24..86)
  fillBox(g, 40, FLOOR2_TOP + 1, 24, 41, FLOOR2_TOP + 7, 86, 'timber', PAL.oak);
  fillBox(g, 40, FLOOR2_TOP + 8, 24, 41, FLOOR2_TOP + 8, 86, 'timber', PAL.plankLight);

  // Interior 1F East Harbormaster Customs Counter & Bronze Strongbox
  fillBox(g, 118, FLOOR1_TOP + 1, 46, 128, FLOOR1_TOP + 10, 82, 'timber', PAL.oak);
  fillBox(g, 117, FLOOR1_TOP + 11, 45, 129, FLOOR1_TOP + 12, 83, 'timber', PAL.plankLight);
  fillBox(g, 128, FLOOR1_TOP + 1, 28, 138, FLOOR1_TOP + 8, 36, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 128, FLOOR1_TOP + 4, 28, 138, FLOOR1_TOP + 5, 36, 'metal', PAL.gilt, MAT_METAL);

  // Interior 2F Spanning Clockwork Gear Gallery: main bronze drive shaft, gears & chart table
  fillBox(g, MID_X - 1, CLOCK_CY - 1, PLAN_C + 4, MID_X + 1, CLOCK_CY + 1, PLAN_D - 4, 'metal', PAL.bronze, MAT_METAL);
  stampInteriorGear(g, MID_X, CLOCK_CY, MID_Z - 14, 12);
  stampInteriorGear(g, MID_X, CLOCK_CY, MID_Z + 14, 12);
  for (const gz of [MID_Z - 22, MID_Z + 22]) {
    fillBox(g, MID_X - 12, FLOOR2_TOP + 1, gz - 1, MID_X - 10, 82, gz + 1, 'timber', PAL.oak);
    fillBox(g, MID_X + 10, FLOOR2_TOP + 1, gz - 1, MID_X + 12, 82, gz + 1, 'timber', PAL.oak);
    fillBox(g, MID_X - 13, 81, gz - 1, MID_X + 13, 83, gz + 1, 'timber', PAL.oak);
  }
  fillBox(g, 116, FLOOR2_TOP + 1, 52, 134, FLOOR2_TOP + 9, 76, 'timber', PAL.oak);
  fillBox(g, 115, FLOOR2_TOP + 10, 51, 135, FLOOR2_TOP + 11, 77, 'plaster', PAL.chartIvory);

  // -------------------------------------------------------------------------
  // 4. FOUR-SIDED CLASSICAL STONEWORK, QUOINS, BELTCOURSES, DIALS & BANNERS
  // -------------------------------------------------------------------------
  // Corner alternating limestone quoins on all 4 corners
  for (const [qx, sx] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    for (const [qz, sz] of [[PLAN_C, -1], [PLAN_D, 1]]) {
      for (let y = FLOOR1_TOP + 2; y <= PLATE - 4; y += 6) {
        const idx = Math.floor((y - FLOOR1_TOP) / 6);
        const lx = idx % 2 === 0 ? 5 : 3;
        const lz = idx % 2 === 0 ? 3 : 5;
        const xA = sx < 0 ? qx - 1 : qx - lx + 1;
        const xB = sx < 0 ? qx + lx - 1 : qx + 1;
        const zA = sz < 0 ? qz - 1 : qz - lz + 1;
        const zB = sz < 0 ? qz + lz - 1 : qz + 1;
        fillBox(g, xA, y, zA, xB, Math.min(PLATE - 4, y + 4), zB, 'ashlar', idx % 2 === 0 ? PAL.quoinLight : PAL.quoinDark);
      }
    }
  }

  // Exterior-only 2F stringcourse belt (y = 49..52) & heavy classical dentil cornice (y = 91..94)
  for (const [y0, y1, out, hex, mat] of [
    [49, 51, 2, PAL.cornice, null],
    [52, 52, 2, PAL.bronze, MAT_METAL],
    [91, 93, 3, PAL.cornice, null],
    [94, 94, 4, PAL.cornice, null],
  ]) {
    fillBox(g, PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y1, PLAN_C, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_A - out, y0, PLAN_D, PLAN_B + out, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_A - out, y0, PLAN_C - out, PLAN_A, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_B, y0, PLAN_C - out, PLAN_B + out, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
  }
  // Dentil corbel blocks beneath main cornice (y = 89..90)
  for (let x = PLAN_A; x <= PLAN_B; x += 6) {
    fillBox(g, x, 89, PLAN_D + 1, x + 2, 90, PLAN_D + 2, 'ashlar', PAL.cornice);
    fillBox(g, x, 89, PLAN_C - 2, x + 2, 90, PLAN_C - 1, 'ashlar', PAL.cornice);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 6) {
    fillBox(g, PLAN_A - 2, 89, z, PLAN_A - 1, 90, z + 2, 'ashlar', PAL.cornice);
    fillBox(g, PLAN_B + 1, 89, z, PLAN_B + 2, 90, z + 2, 'ashlar', PAL.cornice);
  }

  // --- SOUTH (+Z) & NORTH (-Z) MONUMENTAL ARCHWAY & TIDE-CLOCK FACADES ---
  for (const [zWall, dirZ] of [[PLAN_D, 1], [PLAN_C, -1]]) {
    // Stepped triumphal arch voussoir surround & gilt keystone
    for (let dx = -ARCH_RADIUS - 3; dx <= ARCH_RADIUS + 3; dx += 1) {
      const outerY = Math.floor(Math.sqrt(Math.max(0, (ARCH_RADIUS + 3) * (ARCH_RADIUS + 3) - dx * dx)));
      const innerY = Math.abs(dx) <= ARCH_RADIUS ? Math.floor(Math.sqrt(Math.max(0, ARCH_RADIUS * ARCH_RADIUS - dx * dx))) : -1;
      for (let dy = Math.max(0, innerY + 1); dy <= outerY; dy += 1) {
        const isKey = Math.abs(dx) <= 2 && dy >= outerY - 3;
        const hex = isKey ? PAL.gilt : (Math.abs(dx) & 2) === 0 ? PAL.cornice : PAL.quoinDark;
        fillBox(g, MID_X + dx, ARCH_SPRING_Y + dy, zWall, MID_X + dx, ARCH_SPRING_Y + dy, zWall + dirZ * 2, isKey ? 'metal' : 'ashlar', hex, isKey ? MAT_METAL : null);
      }
    }
    // Triumphal paired pilasters flanking the arch & clock drum
    for (const px of [ARCH_X0 - 3, ARCH_X1 + 3, PLAN_A + 6, PLAN_B - 6]) {
      fillBox(g, px - 2, FLOOR1_TOP + 1, zWall, px + 2, 48, zWall + dirZ * 2, 'ashlar', PAL.pilaster);
      fillBox(g, px - 2, 53, zWall, px + 2, 90, zWall + dirZ * 2, 'ashlar', PAL.pilaster);
    }
    // 1F flanking recessed whale-oil lantern alcoves (x = 37, 123)
    for (const ax of [37, 123]) {
      stampLanternAlcoveZ(g, ax, 17, zWall, dirZ);
    }
    // 2F flanking glazed clock-chamber windows (x = 37, 123)
    for (const wx of [37, 123]) {
      stampWindowZ(g, wx, 62, zWall, dirZ, 6, 18, glassSpecs, isFar);
    }
    // Monumental bronze tide-clock dial centered above the arch!
    stampTideClockDial(g, MID_X, CLOCK_CY, zWall, dirZ);

    // Wrought-iron banner brackets flanking the central tide-clock drum (x = 57, 103)
    for (const bx of [57, 103]) {
      fillBox(g, bx - 3, 84, zWall, bx + 3, 85, zWall + dirZ * 4, 'metal', PAL.iron, MAT_METAL);
    }
  }

  // --- WEST (-X) & EAST (+X) 3-BAY CUSTOMS & CLOCK-CHAMBER FACADES ---
  for (const [xWall, dirX] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    for (const pz of [PLAN_C + 6, 48, 80, PLAN_D - 6]) {
      fillBox(g, xWall, FLOOR1_TOP + 1, pz - 2, xWall + dirX * 2, 48, pz + 2, 'ashlar', PAL.pilaster);
      fillBox(g, xWall, 53, pz - 2, xWall + dirX * 2, 90, pz + 2, 'ashlar', PAL.pilaster);
    }
    for (const wz of [34, MID_Z, 94]) {
      stampWindowX(g, xWall, dirX, 18, wz, 5, 18, glassSpecs, isFar);
      stampWindowX(g, xWall, dirX, 62, wz, 5, 18, glassSpecs, isFar);
    }
  }

  // -------------------------------------------------------------------------
  // 5. FLANKING BLUE-SLATE HIPPED PAVILION ROOFS (y = 95..116)
  // -------------------------------------------------------------------------
  const roofH = 20;
  for (const [rx0, rx1] of [[PLAN_A - 3, ARCH_X0 + 1], [ARCH_X1 - 1, PLAN_B + 3]]) {
    const rz0 = PLAN_C - 3;
    const rz1 = PLAN_D + 3;
    for (let dy = 0; dy <= roofH; dy += 1) {
      const ix = Math.round(dy * 0.95);
      const iz = Math.round(dy * 1.45);
      const x0 = rx0 + ix;
      const x1 = rx1 - ix;
      const z0 = rz0 + iz;
      const z1 = rz1 - iz;
      if (x0 >= x1 || z0 >= z1) break;
      const y = PLATE + 1 + dy;
      fillBox(g, x0, y, z0, x1, y, z1, 'tile', dy % 3 === 0 ? PAL.slateSub : PAL.slateRoof);
      if (dy > 1 && x1 - x0 > 8 && z1 - z0 > 8) {
        clearBox(g, x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
      }
      // Bronze hip-ridge corner ribs
      fillBox(g, x0, y, z0, x0 + 1, y, z0 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x1 - 1, y, z0, x1, y, z0 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x0, y, z1 - 1, x0 + 1, y, z1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x1 - 1, y, z1 - 1, x1, y, z1, 'metal', PAL.bronze, MAT_METAL);
    }
    // Bronze ridge crest & twin verdigris/gilt roof finials
    const rcx = Math.round((rx0 + rx1) * 0.5);
    fillBox(g, rcx - 1, PLATE + roofH + 1, MID_Z - 16, rcx + 1, PLATE + roofH + 2, MID_Z + 16, 'metal', PAL.gilt, MAT_METAL);
    for (const fz of [MID_Z - 14, MID_Z + 14]) {
      fillBox(g, rcx - 1, PLATE + roofH + 3, fz - 1, rcx + 1, PLATE + roofH + 5, fz + 1, 'tile', PAL.verdigris);
      fillBox(g, rcx, PLATE + roofH + 6, fz, rcx, PLATE + roofH + 7, fz, 'metal', PAL.gilt, MAT_METAL);
    }
  }

  // -------------------------------------------------------------------------
  // 6. CENTRAL CLOCK ATTIC, OPEN BRONZE BELL BELFRY & VERDIGRIS DOME (y = 95..144)
  // -------------------------------------------------------------------------
  // Central clock-entablature attic drum bridging the two slate pavilions
  fillBox(g, ARCH_X0 - 2, PLATE + 1, PLAN_C - 1, ARCH_X1 + 2, PLATE + 8, PLAN_D + 1, 'ashlar', PAL.wallMid);
  fillBox(g, ARCH_X0 - 3, PLATE + 9, PLAN_C - 2, ARCH_X1 + 3, PLATE + 10, PLAN_D + 2, 'ashlar', PAL.cornice);
  fillBox(g, ARCH_X0 - 2, PLATE + 11, PLAN_C - 1, ARCH_X1 + 2, PLATE + 11, PLAN_D + 1, 'tile', PAL.verdigris);

  // Sculpted South & North triumphal crest pediments crowning the tide clocks
  for (const pz of [PLAN_C - 2, PLAN_D + 1]) {
    for (let dy = 0; dy <= 7; dy += 1) {
      const hw = 18 - dy * 2;
      fillBox(g, MID_X - hw, PLATE + 1 + dy, pz, MID_X + hw, PLATE + 1 + dy, pz + 1, dy === 7 ? 'metal' : 'ashlar', dy === 7 ? PAL.gilt : PAL.cornice, dy === 7 ? MAT_METAL : null);
    }
    fillBox(g, MID_X - 4, PLATE + 2, pz, MID_X + 4, PLATE + 5, pz + 1, 'metal', PAL.bronze, MAT_METAL);
  }
  // Corner bronze-capped stone urns on attic terrace
  for (const ux of [ARCH_X0 + 2, ARCH_X1 - 2]) {
    for (const uz of [PLAN_C + 3, PLAN_D - 3]) {
      fillBox(g, ux - 1, PLATE + 12, uz - 1, ux + 1, PLATE + 15, uz + 1, 'ashlar', PAL.pilaster);
      fillBox(g, ux - 1, PLATE + 16, uz - 1, ux + 1, PLATE + 17, uz + 1, 'metal', PAL.gilt, MAT_METAL);
    }
  }

  // Open 4-Arched Bronze-Ribbed Bell Belfry (x = 66..94, z = 50..78, y = 106..128)
  const bx0 = MID_X - 14;
  const bx1 = MID_X + 14;
  const bz0 = MID_Z - 14;
  const bz1 = MID_Z + 14;
  fillBox(g, bx0 - 2, 106, bz0 - 2, bx1 + 2, 108, bz1 + 2, 'ashlar', PAL.cornice);
  for (const [px0, px1] of [[bx0, bx0 + 4], [bx1 - 4, bx1]]) {
    for (const [pz0, pz1] of [[bz0, bz0 + 4], [bz1 - 4, bz1]]) {
      fillBox(g, px0, 109, pz0, px1, 125, pz1, 'ashlar', PAL.pilaster);
      fillBox(g, px0 - 1, 109, pz0 - 1, px1 + 1, 110, pz1 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, px0 - 1, 124, pz0 - 1, px1 + 1, 125, pz1 + 1, 'metal', PAL.gilt, MAT_METAL);
    }
  }
  // Belfry entablature cornice & oak bell-yoke beam (supports kinetic harbor tide bell)
  fillBox(g, bx0 - 2, 126, bz0 - 2, bx1 + 2, 128, bz1 + 2, 'ashlar', PAL.cornice);
  fillBox(g, bx0 + 2, 124, MID_Z - 1, bx1 - 2, 126, MID_Z + 1, 'timber', PAL.oak);

  // Verdigris copper dome with 4 sweeping gilt-bronze ribs (y = 129..137)
  const verdFn = getPainter('tile', PAL.verdigris);
  const giltFn = getPainter('metal', PAL.gilt);
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = Math.max(2, Math.round(14 * Math.cos((dy / 8) * Math.PI * 0.46)));
    const y = 129 + dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const x = MID_X + dx;
          const z = MID_Z + dz;
          if (isRib) g.set(x, y, z, giltFn(x, y, z), MAT_METAL);
          else g.set(x, y, z, verdFn(x & ~1, y & ~1, z & ~1));
        }
      }
    }
  }
  // Gilt sea-compass spire finial crowning the dome (y = 138..144)
  fillBox(g, MID_X - 2, 138, MID_Z - 2, MID_X + 2, 139, MID_Z + 2, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, MID_X, 140, MID_Z, MID_X, 144, MID_Z, 'metal', PAL.gilt, MAT_METAL);
  fillBox(g, MID_X - 3, 142, MID_Z, MID_X + 3, 142, MID_Z, 'metal', PAL.gilt, MAT_METAL);
  fillBox(g, MID_X, 142, MID_Z - 3, MID_X, 142, MID_Z + 3, 'metal', PAL.gilt, MAT_METAL);

  // Required inspection hook BEFORE meshWithBakedAO
  effectiveCtx.inspectGrid?.(g, 'root');

  // -------------------------------------------------------------------------
  // 7. TIGHT-BBOX ALIGNED OVERLAYS & SEPARABLE KINETIC CHILDREN
  // -------------------------------------------------------------------------
  const mapper = computeTightMapper(g);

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

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(57.5), mapper.toY(74), mapper.toZ(PLAN_D + 3.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(103.5), mapper.toY(74), mapper.toZ(PLAN_D + 3.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(57.5), mapper.toY(74), mapper.toZ(PLAN_C - 3.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(103.5), mapper.toY(74), mapper.toZ(PLAN_C - 3.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
  ]);

  // Helper: sculpt a crisp gilt-bronze tidal clock pointer hand centered around hub (pivotGX=3, pivotGY=4, pivotGZ=1)
  function sculptTideHandGrid() {
    const hg = new VoxelCraftGrid(6, 18, 2, { voxelSizeMeters: VS });
    // Central circular hub boss around (2..3, 3..4)
    fillBox(hg, 1, 2, 0, 4, 5, 1, 'metal', PAL.gilt, MAT_METAL);
    // Counterweight tail (y = 0..1)
    fillBox(hg, 2, 0, 0, 3, 1, 1, 'metal', PAL.bronze, MAT_METAL);
    // Main gilt tidal needle rising upward to y = 16
    fillBox(hg, 2, 6, 0, 3, 15, 1, 'metal', PAL.gilt, MAT_METAL);
    // Arrowhead pointer tip
    fillBox(hg, 1, 13, 0, 4, 14, 1, 'metal', PAL.gilt, MAT_METAL);
    fillBox(hg, 2, 16, 0, 3, 17, 1, 'metal', PAL.gilt, MAT_METAL);
    return hg;
  }

  // Child 1: South (+Z) tide-clock pointer hand (`mode: 'clock'`, pivot strictly at South dial hub)
  const handSouthPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(CLOCK_CY + 0.5),
    mapper.toZ(PLAN_D + 3.5),
  ]);
  const handSouthChild = buildKineticChild(HAND_SOUTH_NODE, sculptTideHandGrid(), 3, 4, 0.5, handSouthPos, lodLevel);

  // Child 2: North (-Z) tide-clock pointer hand (`mode: 'clock'`, pivot strictly at North dial hub)
  const handNorthPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(CLOCK_CY + 0.5),
    mapper.toZ(PLAN_C - 2.5),
  ]);
  const handNorthChild = buildKineticChild(HAND_NORTH_NODE, sculptTideHandGrid(), 3, 4, 1.5, handNorthPos, lodLevel);

  // Child 3: Monumental bronze harbor tide bell suspended inside the rooftop belfry (`mode: 'oscillate'`)
  const gBell = new VoxelCraftGrid(12, 14, 12, { voxelSizeMeters: VS });
  // Iron hanger strap at top (pivot y = 13)
  fillBox(gBell, 5, 11, 5, 6, 13, 6, 'metal', PAL.iron, MAT_METAL);
  // Bell crown, waist & flared gilt lip
  fillBox(gBell, 3, 8, 3, 8, 10, 8, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gBell, 2, 4, 2, 9, 7, 9, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gBell, 1, 2, 1, 10, 3, 10, 'metal', PAL.gilt, MAT_METAL);
  // Hanging iron clapper
  fillBox(gBell, 5, 0, 5, 6, 2, 6, 'metal', PAL.iron, MAT_METAL);
  const bellWorldPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(124.5),
    mapper.toZ(MID_Z + 0.5),
  ]);
  const bellChild = buildKineticChild(TIDE_BELL_NODE, gBell, 6, 13, 6, bellWorldPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: handSouthPos }),
    Object.freeze({ ...kineticParts[1], pivot: handNorthPos }),
    Object.freeze({ ...kineticParts[2], pivot: bellWorldPos }),
  ]);

  // -------------------------------------------------------------------------
  // 8. FINALIZE STATIC MESH & ATTACH KINETIC CHILDREN + METADATA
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
    handle.object3D.children.push(handSouthChild, handNorthChild, bellChild);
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
