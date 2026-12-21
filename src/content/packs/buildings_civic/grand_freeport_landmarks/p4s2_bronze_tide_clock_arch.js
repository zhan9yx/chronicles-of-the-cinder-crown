/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_bronze_tide_clock_arch.js
 * Phase 4 (Wave P4B07 Seat neon03) Building Upgrade (Variant B 6.25cm Refined):
 * `c9_fpt_bronze_tide_clock_arch` - Bronze Tide-Clock Harbor Archway (青铜潮汐钟拱).
 *
 * Architectural & Engineering Guarantees:
 *  - Monumental two-story Freeport harbor limestone & bronze triumphal tide-clock archway
 *    grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0` on both LOD0 and LOD1):
 *    full dark quay plinth with coastal tide-moss accents, bronze mooring bollards, and
 *    +Z/-Z stepped harbor thoroughfare approaches; central coffered barrel-vaulted through-
 *    archway with hanging whale-oil vault lanterns; flanking West Customs & Stair Hall and
 *    East Harbormaster Inspection Room; four-sided rusticated ashlar pilasters (`steppedPier`),
 *    triumphal arch rings (`archRing`), corner quoins, recessed bronze whale-oil lantern
 *    alcoves (`emissive_glow >= 2x2x2`), glazed mullioned windows (`glassPanes`), Freeport
 *    crimson/teal harbor banners (`clothParts`); monumental South (+Z) and North (-Z)
 *    toothed-bronze tide-clock dials with glowing cardinal tide markers; spanning 2F
 *    Clockwork Gear-Room Gallery connected via a wide 1:2 switchback oak staircase inside
 *    the West pier (`levels_disconnected = false`, `detached_cells = 0`); flanking solid
 *    blue-slate hipped pavilion roofs, central clock-attic pediment, open 4-arched bronze
 *    bell belfry, verdigris copper dome, and gilt sea-compass finial.
 *  - Three separable movable child submeshes (`tide_clock_hand_south` clock,
 *    `tide_clock_hand_north` clock, `harbor_tide_bell` oscillate) with strictly local vertices
 *    centered around pivot (zero double offset), `position`/`pivot`/`rotation`/`isBone`, and
 *    `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)`
 *    without calling `build()`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_bronze_tide_clock_arch';

// Exact 6.25cm grid lattice (scaled S = 1.28 from 0.08m baseline)
const VS = 0.0625; // 1/16m voxel scale (16 cells/m)
const GRID_W = 206; // 12.875m X
const GRID_H = 190; // 11.875m Y
const GRID_D = 166; // 10.375m Z

// Outer grounded quay plinth footprint (strictly occupied -> exact tight bbox)
// X spans 8..198 (191 cells = 11.9375m), Z spans 8..157 (150 cells = 9.375m), Y spans 0..185 (11.625m)
const EXT_X0 = 8;
const EXT_X1 = 198;
const EXT_Z0 = 8;
const EXT_Z1 = 157;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 103.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 83.0

// Main limestone archway envelope
const PLAN_A = 18;
const PLAN_B = 188;
const PLAN_C = 23;
const PLAN_D = 142;
const MID_X = 103;
const MID_Z = 82;
const WALL_T = 5;

// Central through-archway span (45 cells = 2.8125m clear width)
const ARCH_RADIUS = 23;
const ARCH_X0 = MID_X - ARCH_RADIUS; // 80
const ARCH_X1 = MID_X + ARCH_RADIUS; // 126
const ARCH_SPRING_Y = 36;

// Vertical levels (bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const FLOOR1_TOP = 8; // 0.50m quay harbor thoroughfare & pier hall floor
const FLOOR2_SLAB_Y0 = 64;
const FLOOR2_SLAB_Y1 = 65;
const FLOOR2_TOP = 66; // 4.125m 2F spanning clockwork gear-room gallery (3.50m clear 1F)
const PLATE = 120; // 7.50m classical dentil cornice eave plate (3.375m clear 2F)

// Clock dial center height
const CLOCK_CY = 93;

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

// Freeport Harbor Limestone & Bronze Palette (enriched Variant B sub-tones, zero colorHex=0)
const PAL = Object.freeze({
  plinthDark: 0x3b4048,
  plinthSlate: 0x454c56,
  plinthMid: 0x525963,
  plinthTrim: 0x6f767f,
  tideMossA: 0x3c6252,
  tideMossB: 0x4c7761,
  wallMain: 0xc8c1b2,
  wallWarm: 0xd0c8b7,
  wallMid: 0xb5ae9e,
  wallAsh: 0xa69f90,
  wallShadow: 0x5a5752,
  quoinLight: 0xd9d2c3,
  quoinDark: 0x9b9486,
  pilaster: 0xc0b8a8,
  cornice: 0xdfd8c9,
  oakDark: 0x462d1a,
  oak: 0x5c3c24,
  plank: 0x8f6642,
  plankLight: 0xb2875c,
  slateRoof: 0x3d5163,
  slateMid: 0x4b6276,
  slateSub: 0x314252,
  slateDark: 0x222e3a,
  dialNavy: 0x1c2838,
  iron: 0x2e343c,
  bronzeDark: 0x765028,
  bronze: 0x9c6d3b,
  bronzeBright: 0xb88647,
  gilt: 0xd4a24a,
  giltWarm: 0xe6b95c,
  verdigrisDark: 0x397060,
  verdigris: 0x4b8e7b,
  verdigrisLight: 0x62a894,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.50m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(44 * VS).toFixed(4), // 2.75m
    height: +(49 * VS).toFixed(4), // 3.0625m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 44,
    heightCells: 49,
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
      bounds: Object.freeze([toStaticX(136), toStaticZ(49), toStaticX(177), toStaticZ(115)]),
      tag: 'harbormaster_customs_counter',
    }),
    Object.freeze({
      id: 'clockwork_drafting_zone',
      floor: 1,
      bounds: Object.freeze([toStaticX(138), toStaticZ(62), toStaticX(177), toStaticZ(105)]),
      tag: 'tidal_chart_drafting_table',
    }),
  ]),
});

// Top-level lazy static kineticParts (pivots re-synced in build() to tight bbox)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: HAND_SOUTH_NODE,
    mode: 'clock', periodHours: 12,
    axis: Object.freeze([0, 0, -1]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(CLOCK_CY + 0.5), toStaticZ(PLAN_D + 4.5)]),
    speed: 0.25,
  }),
  Object.freeze({
    node: HAND_NORTH_NODE,
    mode: 'clock', periodHours: 12,
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(CLOCK_CY + 0.5), toStaticZ(PLAN_C - 3.5)]),
    speed: 0.25,
  }),
  Object.freeze({
    node: TIDE_BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toStaticX(MID_X + 0.5), toStaticY(160), toStaticZ(MID_Z + 0.5)]),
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
        position: Object.freeze({ x: toStaticX(144), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(154), y: toStaticY(FLOOR1_TOP + 13), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(141), y: toStaticY(FLOOR1_TOP), z: toStaticZ(MID_Z) }),
      }),
    }),
    Object.freeze({
      id: 'customs_strongbox_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(164), y: toStaticY(FLOOR1_TOP), z: toStaticZ(54) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(169), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(41) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(162), y: toStaticY(FLOOR1_TOP), z: toStaticZ(56) }),
      }),
    }),
    Object.freeze({
      id: 'tide_clock_regulator_socket',
      part: HAND_SOUTH_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP), z: toStaticZ(108) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP + 15), z: toStaticZ(121) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR2_TOP), z: toStaticZ(102) }),
      }),
    }),
    Object.freeze({
      id: 'harbor_arch_beacon_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 8) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(51), z: toStaticZ(MID_Z) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D + 10) }),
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
      at: Object.freeze([toStaticX(154), toStaticY(FLOOR1_TOP + 13), toStaticZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'customs_strongbox_storage',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['manifest', 'coin', 'chart', 'spice']),
      socket: 'customs_strongbox_socket',
      at: Object.freeze([toStaticX(169), toStaticY(FLOOR1_TOP + 8), toStaticZ(41)]),
    }),
    Object.freeze({
      id: 'tide_clock_regulator_station',
      kind: 'station',
      domain: 'crafting',
      node: HAND_SOUTH_NODE,
      socket: 'tide_clock_regulator_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR2_TOP + 15), toStaticZ(121)]),
    }),
    Object.freeze({
      id: 'harbor_arch_whale_oil_light',
      kind: 'light',
      socket: 'harbor_arch_beacon_socket',
      at: Object.freeze([toStaticX(MID_X), toStaticY(51), toStaticZ(MID_Z)]),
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
// Helper builders (immediate integer color evaluation + coarse lattice sampling)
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
  fillBox(g, cx - halfW - 3, y0 - 2, zWall, cx + halfW + 3, y0 + h + 2, zOut + dirZ, 'ashlar', PAL.pilaster);
  clearBox(g, cx - halfW, y0, Math.min(zIn, zOut + dirZ), cx + halfW, y0 + h - 1, Math.max(zIn, zOut + dirZ));
  fillBox(g, cx - halfW - 4, y0 - 3, zWall, cx + halfW + 4, y0 - 1, zOut + dirZ * 3, 'ashlar', PAL.cornice);
  fillBox(g, cx - halfW - 3, y0 - 5, zOut, cx - halfW - 1, y0 - 4, zOut + dirZ * 2, 'ashlar', PAL.quoinDark);
  fillBox(g, cx + halfW + 1, y0 - 5, zOut, cx + halfW + 3, y0 - 4, zOut + dirZ * 2, 'ashlar', PAL.quoinDark);
  fillBox(g, cx - halfW - 4, y0 + h + 1, zWall, cx + halfW + 4, y0 + h + 3, zOut + dirZ * 3, 'ashlar', PAL.cornice);
  fillBox(g, cx - 2, y0 + h + 1, zOut, cx + 2, y0 + h + 4, zOut + dirZ * 3, 'metal', PAL.bronzeBright, MAT_METAL);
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
  fillBox(g, xWall, y0 - 2, cz - halfW - 3, xOut + dirX, y0 + h + 2, cz + halfW + 3, 'ashlar', PAL.pilaster);
  clearBox(g, Math.min(xIn, xOut + dirX), y0, cz - halfW, Math.max(xIn, xOut + dirX), y0 + h - 1, cz + halfW);
  fillBox(g, xWall, y0 - 3, cz - halfW - 4, xOut + dirX * 3, y0 - 1, cz + halfW + 4, 'ashlar', PAL.cornice);
  fillBox(g, xOut, y0 - 5, cz - halfW - 3, xOut + dirX * 2, y0 - 4, cz - halfW - 1, 'ashlar', PAL.quoinDark);
  fillBox(g, xOut, y0 - 5, cz + halfW + 1, xOut + dirX * 2, y0 - 4, cz + halfW + 3, 'ashlar', PAL.quoinDark);
  fillBox(g, xWall, y0 + h + 1, cz - halfW - 4, xOut + dirX * 3, y0 + h + 3, cz + halfW + 4, 'ashlar', PAL.cornice);
  fillBox(g, xOut, y0 + h + 1, cz - 2, xOut + dirX * 3, y0 + h + 4, cz + 2, 'metal', PAL.bronzeBright, MAT_METAL);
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
  const halfW = 6;
  const h = 26;
  clearBox(g, cx - halfW, y0, Math.min(zWall - dirZ * 2, zWall + dirZ), cx + halfW, y0 + h - 5, Math.max(zWall - dirZ * 2, zWall + dirZ));
  fillBox(g, cx - halfW, y0, zWall - dirZ * 3, cx + halfW, y0 + h, zWall - dirZ * 3, 'ashlar', PAL.wallShadow);
  fillBox(g, cx - halfW - 3, y0 - 3, zWall, cx + halfW + 3, y0 - 1, zWall + dirZ * 3, 'ashlar', PAL.cornice);
  fillBox(g, cx - halfW - 3, y0, zWall, cx - halfW - 1, y0 + h - 3, zWall + dirZ * 3, 'ashlar', PAL.pilaster);
  fillBox(g, cx + halfW + 1, y0, zWall, cx + halfW + 3, y0 + h - 3, zWall + dirZ * 3, 'ashlar', PAL.pilaster);
  fillBox(g, cx - halfW - 3, y0 + h - 3, zWall - dirZ, cx + halfW + 3, y0 + h, zWall + dirZ * 3, 'ashlar', PAL.cornice);
  fillBox(g, cx - 2, y0 + h - 3, zWall + dirZ, cx + 2, y0 + h + 2, zWall + dirZ * 4, 'metal', PAL.giltWarm, MAT_METAL);
  // Suspended windproof whale-oil lantern strictly anchored to niche crown
  fillBox(g, cx, y0 + 17, zWall, cx, y0 + h - 3, zWall, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, cx - 3, y0 + 15, zWall - dirZ, cx + 3, y0 + 17, zWall + dirZ, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, cx - 2, y0 + 8, zWall - dirZ, cx + 2, y0 + 14, zWall + dirZ, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(g, cx - 3, y0 + 6, zWall - dirZ, cx + 3, y0 + 7, zWall + dirZ, 'metal', PAL.bronzeDark, MAT_METAL);
}

// Monumental toothed-bronze tide-clock dial (South +Z or North -Z, scaled to 6.25cm)
function stampTideClockDial(g, cx, cy, zWall, dirZ) {
  const outerR = 20;
  const bezelR = 18;
  const dialR = 14;
  const bronzeFn = getPainter('metal', PAL.bronze);
  const bronzeBrFn = getPainter('metal', PAL.bronzeBright);
  const giltFn = getPainter('metal', PAL.gilt);
  const giltWarmFn = getPainter('metal', PAL.giltWarm);
  const verdFn = getPainter('tile', PAL.verdigris);
  const verdDkFn = getPainter('tile', PAL.verdigrisDark);
  const darkFn = getPainter('tile', PAL.dialNavy);

  // Square classical stone surround frame
  fillBox(g, cx - outerR - 3, cy - outerR - 3, zWall, cx + outerR + 3, cy + outerR + 3, zWall + dirZ, 'ashlar', PAL.pilaster);
  fillBox(g, cx - outerR - 4, cy - outerR - 4, zWall, cx + outerR + 4, cy - outerR - 2, zWall + dirZ * 3, 'ashlar', PAL.cornice);
  fillBox(g, cx - outerR - 4, cy + outerR + 2, zWall, cx + outerR + 4, cy + outerR + 4, zWall + dirZ * 3, 'ashlar', PAL.cornice);

  // Corner verdigris & gilt bronze tide-scroll bosses
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      fillBox(g, cx + sx * 17 - 2, cy + sy * 17 - 2, zWall + dirZ, cx + sx * 17 + 2, cy + sy * 17 + 2, zWall + dirZ * 2, 'tile', PAL.verdigrisLight);
      fillBox(g, cx + sx * 17 - 1, cy + sy * 17 - 1, zWall + dirZ * 2, cx + sx * 17 + 1, cy + sy * 17 + 1, zWall + dirZ * 3, 'metal', PAL.giltWarm, MAT_METAL);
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
        const tooth = Math.cos(angle * 16) > 0.22;
        const depth = tooth ? 4 : 2;
        for (let d = 1; d <= depth; d += 1) {
          g.set(x, y, zWall + dirZ * d, tooth ? giltWarmFn(x, y, zWall) : bronzeFn(x, y, zWall), MAT_METAL);
        }
      } else if (r >= dialR) {
        const boss = Math.cos(angle * 12) > 0.74;
        const vCol = Math.floor(r) % 2 === 0 ? verdFn(x & ~1, y & ~1, zWall) : verdDkFn(x & ~1, y & ~1, zWall);
        g.set(x, y, zWall + dirZ, boss ? giltFn(x, y, zWall) : vCol, boss ? MAT_METAL : undefined);
        if (boss) g.set(x, y, zWall + dirZ * 2, giltFn(x, y, zWall), MAT_METAL);
      } else {
        // Deep midnight-navy recessed dial face
        g.set(x, y, zWall, darkFn(x & ~1, y & ~1, zWall));
        g.set(x, y, zWall + dirZ, darkFn(x & ~1, y & ~1, zWall));
        if (Math.abs(r - 9.5) < 0.9) {
          g.set(x, y, zWall + dirZ, bronzeBrFn(x, y, zWall), MAT_METAL);
        }
      }
    }
  }
  // Cardinal glowing tide-stage markers (High/Ebb/Low/Flood, emissive_glow)
  for (const [ox, oy] of [[0, 12], [12, 0], [0, -12], [-12, 0]]) {
    fillBox(g, cx + ox - 1, cy + oy - 1, zWall + dirZ, cx + ox + 1, cy + oy + 1, zWall + dirZ * 2, 'metal', PAL.dialGlow, MAT_GLOW);
  }
  // Raised central bronze gear-hub cap
  fillBox(g, cx - 2, cy - 2, zWall + dirZ, cx + 2, cy + 2, zWall + dirZ * 4, 'metal', PAL.gilt, MAT_METAL);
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
      const isRim = r >= radius - 3;
      const isToothGap = r >= radius - 1.5 && Math.cos(angle * 12) < 0;
      if (isToothGap) continue;
      const isHub = r <= 4;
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // Pre-cached evaluated painters for ArchitecturalRelief calls
  const pPilaster = getPainter('ashlar', PAL.pilaster);
  const pCornice = getPainter('ashlar', PAL.cornice);
  const pWallShadow = getPainter('ashlar', PAL.wallShadow);
  const pQuoinLight = getPainter('ashlar', PAL.quoinLight);
  const pGilt = getPainter('metal', PAL.gilt);

  // -------------------------------------------------------------------------
  // 1. GROUNDED QUAY PLINTH, MOORING BOLLARDS & +Z/-Z STEPS (y = 0..8)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 4, EXT_Z1, 'ashlar', PAL.plinthDark);
  fillBox(g, EXT_X0 + 3, 5, EXT_Z0 + 3, EXT_X1 - 3, 6, EXT_Z1 - 3, 'ashlar', PAL.plinthSlate);
  // Pier bastion foundations & central harbor cobblestone thoroughfare up to FLOOR1_TOP = 8
  fillBox(g, PLAN_A - 5, 6, PLAN_C - 5, PLAN_B + 5, FLOOR1_TOP, PLAN_D + 5, 'ashlar', PAL.plinthTrim);
  // Bronze drainage grates along central archway passage
  for (const gx of [ARCH_X0 + 6, ARCH_X1 - 7]) {
    fillBox(g, gx, FLOOR1_TOP, PLAN_C - 3, gx + 1, FLOOR1_TOP, PLAN_D + 3, 'metal', PAL.iron, MAT_METAL);
  }
  // Stepped +Z and -Z harbor approach stairs from quay deck (y = 5) to thoroughfare (y = 8)
  fillBox(g, ARCH_X0 - 5, 5, PLAN_D + 6, ARCH_X1 + 5, 7, PLAN_D + 10, 'ashlar', PAL.cornice);
  fillBox(g, ARCH_X0 - 5, 5, PLAN_D + 11, ARCH_X1 + 5, 6, EXT_Z1 - 3, 'ashlar', PAL.quoinLight);
  fillBox(g, ARCH_X0 - 5, 5, PLAN_C - 10, ARCH_X1 + 5, 7, PLAN_C - 6, 'ashlar', PAL.cornice);
  fillBox(g, ARCH_X0 - 5, 5, EXT_Z0 + 3, ARCH_X1 + 5, 6, PLAN_C - 11, 'ashlar', PAL.quoinLight);

  // Iron & bronze harbor mooring bollards flanking both approaches
  for (const bz of [EXT_Z0 + 6, EXT_Z1 - 6]) {
    for (const bx of [ARCH_X0 - 8, ARCH_X1 + 8]) {
      fillBox(g, bx - 2, 5, bz - 2, bx + 2, 6, bz + 2, 'ashlar', PAL.plinthMid);
      fillBox(g, bx - 1, 7, bz - 1, bx + 1, 14, bz + 1, 'metal', PAL.iron, MAT_METAL);
      fillBox(g, bx - 2, 15, bz - 2, bx + 2, 17, bz + 2, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }
  // Coastal tide moss along lower quay plinth mortar lines (y = 0..3)
  for (let x = EXT_X0; x <= EXT_X1; x += 15) {
    fillBox(g, x, 0, EXT_Z0, Math.min(EXT_X1, x + 5), 3, EXT_Z0 + 1, 'ashlar', x % 30 === 0 ? PAL.tideMossA : PAL.tideMossB);
    fillBox(g, x, 0, EXT_Z1 - 1, Math.min(EXT_X1, x + 5), 3, EXT_Z1, 'ashlar', x % 30 === 0 ? PAL.tideMossB : PAL.tideMossA);
  }

  // -------------------------------------------------------------------------
  // 2. TWO-STORY LIMESTONE ARCHWAY SHELL, BARREL VAULT & WALKABLE INTERIORS
  // -------------------------------------------------------------------------
  fillBox(g, PLAN_A, FLOOR1_TOP + 1, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0, PLAN_D, 'ashlar', PAL.wallMain);
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, 'ashlar', PAL.wallWarm);

  // Carve monumental central through-archway (x = 81..125, z = PLAN_C..PLAN_D, y = 9..59)
  clearBox(g, ARCH_X0 + 1, FLOOR1_TOP + 1, PLAN_C - 3, ARCH_X1 - 1, ARCH_SPRING_Y, PLAN_D + 3);
  for (let dx = -ARCH_RADIUS + 1; dx <= ARCH_RADIUS - 1; dx += 1) {
    const topY = ARCH_SPRING_Y + Math.floor(Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - dx * dx));
    clearBox(g, MID_X + dx, ARCH_SPRING_Y, PLAN_C - 3, MID_X + dx, topY, PLAN_D + 3);
  }

  // Coffered stone & bronze transverse arch ribs inside the through-archway barrel vault
  for (const rz of [PLAN_C + 8, MID_Z - 26, MID_Z, MID_Z + 26, PLAN_D - 8]) {
    for (let dx = -ARCH_RADIUS; dx <= ARCH_RADIUS; dx += 1) {
      const yInner = ARCH_SPRING_Y + Math.floor(Math.sqrt(ARCH_RADIUS * ARCH_RADIUS - dx * dx));
      fillBox(g, MID_X + dx, yInner - 1, rz - 1, MID_X + dx, yInner + 1, rz + 1, 'ashlar', PAL.cornice);
    }
    fillBox(g, ARCH_X0, FLOOR1_TOP + 1, rz - 1, ARCH_X0 + 1, ARCH_SPRING_Y, rz + 1, 'ashlar', PAL.pilaster);
    fillBox(g, ARCH_X1 - 1, FLOOR1_TOP + 1, rz - 1, ARCH_X1, ARCH_SPRING_Y, rz + 1, 'ashlar', PAL.pilaster);
    fillBox(g, ARCH_X0, ARCH_SPRING_Y - 2, rz - 2, ARCH_X0 + 2, ARCH_SPRING_Y, rz + 2, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, ARCH_X1 - 2, ARCH_SPRING_Y - 2, rz - 2, ARCH_X1, ARCH_SPRING_Y, rz + 2, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  // Hanging bronze harbor lanterns suspended from central vault crown (emissive_glow >= 2x2x2)
  for (const lz of [MID_Z - 26, MID_Z, MID_Z + 26]) {
    fillBox(g, MID_X, 54, lz, MID_X, 59, lz, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, MID_X - 2, 52, lz - 2, MID_X + 2, 54, lz + 2, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, MID_X - 1, 48, lz - 1, MID_X + 1, 51, lz + 1, 'metal', PAL.lanternGlow, MAT_GLOW);
    fillBox(g, MID_X - 2, 47, lz - 2, MID_X + 2, 47, lz + 2, 'metal', PAL.iron, MAT_METAL);
  }

  // Carve walkable 1F West Customs Hall & East Harbormaster Room
  clearBox(g, PLAN_A + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, ARCH_X0 - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  clearBox(g, ARCH_X1 + WALL_T, FLOOR1_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Carve walkable 2F Spanning Clockwork Gear-Room Gallery across both piers & central bridge
  clearBox(g, PLAN_A + WALL_T, FLOOR2_TOP + 1, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);
  // 2F oak plank deck (y = 64..66)
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP, PLAN_D - WALL_T, 'timber', PAL.plank);

  // Arched interior doorways connecting central passage into West & East 1F pier halls
  for (const dx0 of [ARCH_X0 - WALL_T, ARCH_X1]) {
    clearBox(g, dx0, FLOOR1_TOP + 1, MID_Z - 13, dx0 + WALL_T, 41, MID_Z + 13);
    for (let dz = -13; dz <= 13; dz += 1) {
      const topY = 41 + Math.floor(Math.sqrt(169 - dz * dz) * 0.7);
      clearBox(g, dx0, 41, MID_Z + dz, dx0 + WALL_T, topY, MID_Z + dz);
    }
    fillBox(g, dx0, FLOOR1_TOP, MID_Z - 13, dx0 + WALL_T, FLOOR1_TOP, MID_Z + 13, 'metal', PAL.bronze, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 3. CONTINUOUS 1:2 SWITCHBACK OAK STAIRCASE IN WEST PIER (y = 8 -> 66)
  // -------------------------------------------------------------------------
  clearBox(g, 26, FLOOR2_SLAB_Y0 - 1, 30, 50, FLOOR2_TOP + 38, 108);

  // Flight 1 (x = 26..37): rises 29 cells (y = 9..37) climbing North z = 108 -> 51
  for (let s = 0; s < 29; s += 1) {
    const sy = FLOOR1_TOP + 1 + s;
    const sz1 = 108 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 26, FLOOR1_TOP + 1, sz0, 37, sy, sz1, 'timber', PAL.oakDark);
    fillBox(g, 26, sy, sz0, 37, sy, sz1, 'timber', PAL.plankLight);
  }
  // Mid-landing at y = 37 (x = 26..50, z = 30..50), solidly grounded
  fillBox(g, 26, FLOOR1_TOP + 1, 30, 50, 36, 50, 'ashlar', PAL.plinthMid);
  fillBox(g, 26, 37, 30, 50, 37, 50, 'timber', PAL.plankLight);

  // Flight 2 (x = 38..50): rises 29 cells (y = 38..66) climbing South z = 51 -> 108
  for (let s = 0; s < 29; s += 1) {
    const sy = 38 + s;
    const sz0 = 51 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 38, FLOOR1_TOP + 1, sz0, 50, sy, sz1, 'timber', PAL.oak);
    fillBox(g, 38, sy, sz0, 50, sy, sz1, 'timber', PAL.plankLight);
  }
  // 2F stairwell safety balustrade along East edge
  fillBox(g, 51, FLOOR2_TOP + 1, 30, 52, FLOOR2_TOP + 9, 110, 'timber', PAL.oak);
  fillBox(g, 51, FLOOR2_TOP + 10, 30, 52, FLOOR2_TOP + 10, 110, 'timber', PAL.plankLight);

  // Interior 1F East Harbormaster Customs Counter & Bronze Strongbox
  fillBox(g, 151, FLOOR1_TOP + 1, 59, 164, FLOOR1_TOP + 13, 105, 'timber', PAL.oak);
  fillBox(g, 150, FLOOR1_TOP + 14, 58, 165, FLOOR1_TOP + 15, 106, 'timber', PAL.plankLight);
  fillBox(g, 164, FLOOR1_TOP + 1, 36, 177, FLOOR1_TOP + 10, 46, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 164, FLOOR1_TOP + 5, 36, 177, FLOOR1_TOP + 6, 46, 'metal', PAL.gilt, MAT_METAL);

  // Interior 2F Spanning Clockwork Gear Gallery: main bronze drive shaft, gears & chart table
  fillBox(g, MID_X - 1, CLOCK_CY - 1, PLAN_C + 5, MID_X + 1, CLOCK_CY + 1, PLAN_D - 5, 'metal', PAL.bronze, MAT_METAL);
  stampInteriorGear(g, MID_X, CLOCK_CY, MID_Z - 18, 15);
  stampInteriorGear(g, MID_X, CLOCK_CY, MID_Z + 18, 15);
  for (const gz of [MID_Z - 28, MID_Z + 28]) {
    fillBox(g, MID_X - 15, FLOOR2_TOP + 1, gz - 1, MID_X - 13, 105, gz + 1, 'timber', PAL.oak);
    fillBox(g, MID_X + 13, FLOOR2_TOP + 1, gz - 1, MID_X + 15, 105, gz + 1, 'timber', PAL.oak);
    fillBox(g, MID_X - 16, 104, gz - 1, MID_X + 16, 106, gz + 1, 'timber', PAL.oak);
  }
  fillBox(g, 149, FLOOR2_TOP + 1, 67, 172, FLOOR2_TOP + 11, 97, 'timber', PAL.oak);
  fillBox(g, 148, FLOOR2_TOP + 12, 66, 173, FLOOR2_TOP + 13, 98, 'plaster', PAL.chartIvory);

  // -------------------------------------------------------------------------
  // 4. FOUR-SIDED 6.25CM ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // -------------------------------------------------------------------------
  const fFront = wallFrame(g, 'front', PLAN_D);
  const fRear = wallFrame(g, 'rear', PLAN_C);
  const fLeft = wallFrame(g, 'left', PLAN_A);
  const fRight = wallFrame(g, 'right', PLAN_B);

  // Corner alternating limestone quoins on all 4 corners
  for (const [qx, sx] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    for (const [qz, sz] of [[PLAN_C, -1], [PLAN_D, 1]]) {
      for (let y = FLOOR1_TOP + 3; y <= PLATE - 5; y += 7) {
        const idx = Math.floor((y - FLOOR1_TOP) / 7);
        const lx = idx % 2 === 0 ? 6 : 4;
        const lz = idx % 2 === 0 ? 4 : 6;
        const xA = sx < 0 ? qx - 1 : qx - lx + 1;
        const xB = sx < 0 ? qx + lx - 1 : qx + 1;
        const zA = sz < 0 ? qz - 1 : qz - lz + 1;
        const zB = sz < 0 ? qz + lz - 1 : qz + 1;
        fillBox(g, xA, y, zA, xB, Math.min(PLATE - 5, y + 5), zB, 'ashlar', idx % 2 === 0 ? PAL.quoinLight : PAL.quoinDark);
      }
    }
  }

  // Exterior-only 2F stringcourse belt (y = 63..67) & heavy classical dentil cornice (y = 116..120)
  for (const [y0, y1, out, hex, mat] of [
    [63, 65, 3, PAL.cornice, null],
    [66, 67, 3, PAL.bronze, MAT_METAL],
    [116, 118, 4, PAL.cornice, null],
    [119, 120, 5, PAL.quoinLight, null],
  ]) {
    fillBox(g, PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y1, PLAN_C, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_A - out, y0, PLAN_D, PLAN_B + out, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_A - out, y0, PLAN_C - out, PLAN_A, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
    fillBox(g, PLAN_B, y0, PLAN_C - out, PLAN_B + out, y1, PLAN_D + out, mat ? 'metal' : 'ashlar', hex, mat);
  }
  // Dentil corbel blocks beneath main cornice (y = 113..115)
  for (let x = PLAN_A; x <= PLAN_B; x += 7) {
    fillBox(g, x, 113, PLAN_D + 1, x + 2, 115, PLAN_D + 3, 'ashlar', PAL.cornice);
    fillBox(g, x, 113, PLAN_C - 3, x + 2, 115, PLAN_C - 1, 'ashlar', PAL.cornice);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 7) {
    fillBox(g, PLAN_A - 3, 113, z, PLAN_A - 1, 115, z + 2, 'ashlar', PAL.cornice);
    fillBox(g, PLAN_B + 1, 113, z, PLAN_B + 3, 115, z + 2, 'ashlar', PAL.cornice);
  }

  // --- SOUTH (+Z) & NORTH (-Z) MONUMENTAL ARCHWAY & TIDE-CLOCK FACADES ---
  for (const [stamp, zWall, dirZ] of [[fFront, PLAN_D, 1], [fRear, PLAN_C, -1]]) {
    // True 3D stepped triumphal arch voussoir ring & gilt keystone via ArchitecturalRelief.archRing
    archRing(stamp, {
      center: MID_X,
      spring: ARCH_SPRING_Y,
      radius: ARCH_RADIUS,
      thickness: 4,
      depth: 5,
      stone: pCornice,
      joint: pWallShadow,
      key: pGilt,
    });
    // Triumphal paired stepped pilasters flanking the arch & clock drum via ArchitecturalRelief.steppedPier
    for (const px of [ARCH_X0 - 4, ARCH_X1 + 4, PLAN_A + 8, PLAN_B - 8]) {
      steppedPier(stamp, {
        center: px,
        base: FLOOR1_TOP + 1,
        spring: 62,
        half: 3,
        stone: pPilaster,
        trim: pQuoinLight,
      });
      steppedPier(stamp, {
        center: px,
        base: 68,
        spring: 114,
        half: 3,
        stone: pPilaster,
        trim: pCornice,
      });
    }
    // 1F flanking recessed whale-oil lantern alcoves (x = 48, 158)
    for (const ax of [48, 158]) {
      stampLanternAlcoveZ(g, ax, 22, zWall, dirZ);
    }
    // 2F flanking glazed clock-chamber windows (x = 48, 158)
    for (const wx of [48, 158]) {
      stampWindowZ(g, wx, 79, zWall, dirZ, 8, 23, glassSpecs, isFar);
    }
    // Monumental bronze tide-clock dial centered above the arch
    stampTideClockDial(g, MID_X, CLOCK_CY, zWall, dirZ);

    // Wrought-iron banner brackets flanking the central tide-clock drum (x = 73, 133)
    for (const bx of [73, 133]) {
      fillBox(g, bx - 4, 108, zWall, bx + 4, 109, zWall + dirZ * 5, 'metal', PAL.iron, MAT_METAL);
    }
  }

  // --- WEST (-X) & EAST (+X) 3-BAY CUSTOMS & CLOCK-CHAMBER FACADES ---
  for (const [stamp, xWall, dirX] of [[fLeft, PLAN_A, -1], [fRight, PLAN_B, 1]]) {
    for (const pz of [PLAN_C + 8, 62, 102, PLAN_D - 8]) {
      steppedPier(stamp, {
        center: pz,
        base: FLOOR1_TOP + 1,
        spring: 62,
        half: 3,
        stone: pPilaster,
        trim: pQuoinLight,
      });
      steppedPier(stamp, {
        center: pz,
        base: 68,
        spring: 114,
        half: 3,
        stone: pPilaster,
        trim: pCornice,
      });
    }
    for (const wz of [44, MID_Z, 121]) {
      stampWindowX(g, xWall, dirX, 23, wz, 6, 23, glassSpecs, isFar);
      stampWindowX(g, xWall, dirX, 79, wz, 6, 23, glassSpecs, isFar);
    }
  }

  // -------------------------------------------------------------------------
  // 5. FLANKING BLUE-SLATE HIPPED PAVILION ROOFS (y = 121..147)
  // -------------------------------------------------------------------------
  const roofH = 26;
  for (const [rx0, rx1] of [[PLAN_A - 4, ARCH_X0 + 1], [ARCH_X1 - 1, PLAN_B + 4]]) {
    const rz0 = PLAN_C - 4;
    const rz1 = PLAN_D + 4;
    for (let dy = 0; dy <= roofH; dy += 1) {
      const ix = Math.round(dy * 0.95);
      const iz = Math.round(dy * 1.45);
      const x0 = rx0 + ix;
      const x1 = rx1 - ix;
      const z0 = rz0 + iz;
      const z1 = rz1 - iz;
      if (x0 >= x1 || z0 >= z1) break;
      const y = PLATE + 1 + dy;
      const roofCol = dy % 3 === 0 ? PAL.slateSub : (dy % 3 === 1 ? PAL.slateRoof : PAL.slateMid);
      fillBox(g, x0, y, z0, x1, y, z1, 'tile', roofCol);
      if (dy > 1 && x1 - x0 > 10 && z1 - z0 > 10) {
        clearBox(g, x0 + 5, y, z0 + 5, x1 - 5, y, z1 - 5);
      }
      // Bronze hip-ridge corner ribs
      fillBox(g, x0, y, z0, x0 + 1, y, z0 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x1 - 1, y, z0, x1, y, z0 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x0, y, z1 - 1, x0 + 1, y, z1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, x1 - 1, y, z1 - 1, x1, y, z1, 'metal', PAL.bronze, MAT_METAL);
    }
    // Bronze ridge crest & twin verdigris/gilt roof finials
    const rcx = Math.round((rx0 + rx1) * 0.5);
    fillBox(g, rcx - 1, PLATE + roofH + 1, MID_Z - 20, rcx + 1, PLATE + roofH + 3, MID_Z + 20, 'metal', PAL.gilt, MAT_METAL);
    for (const fz of [MID_Z - 18, MID_Z + 18]) {
      fillBox(g, rcx - 1, PLATE + roofH + 4, fz - 1, rcx + 1, PLATE + roofH + 6, fz + 1, 'tile', PAL.verdigrisLight);
      fillBox(g, rcx, PLATE + roofH + 7, fz, rcx, PLATE + roofH + 9, fz, 'metal', PAL.giltWarm, MAT_METAL);
    }
  }

  // -------------------------------------------------------------------------
  // 6. CENTRAL CLOCK ATTIC, OPEN BRONZE BELL BELFRY & VERDIGRIS DOME (y = 121..185)
  // -------------------------------------------------------------------------
  fillBox(g, ARCH_X0 - 3, PLATE + 1, PLAN_C - 1, ARCH_X1 + 3, PLATE + 10, PLAN_D + 1, 'ashlar', PAL.wallMid);
  fillBox(g, ARCH_X0 - 4, PLATE + 11, PLAN_C - 2, ARCH_X1 + 4, PLATE + 13, PLAN_D + 2, 'ashlar', PAL.cornice);
  fillBox(g, ARCH_X0 - 3, PLATE + 14, PLAN_C - 1, ARCH_X1 + 3, PLATE + 14, PLAN_D + 1, 'tile', PAL.verdigris);

  // Sculpted South & North triumphal crest pediments crowning the tide clocks
  for (const pz of [PLAN_C - 2, PLAN_D + 1]) {
    for (let dy = 0; dy <= 9; dy += 1) {
      const hw = 23 - dy * 2;
      fillBox(
        g,
        MID_X - hw,
        PLATE + 1 + dy,
        pz,
        MID_X + hw,
        PLATE + 1 + dy,
        pz + 1,
        dy === 9 ? 'metal' : 'ashlar',
        dy === 9 ? PAL.giltWarm : PAL.cornice,
        dy === 9 ? MAT_METAL : null,
      );
    }
    fillBox(g, MID_X - 5, PLATE + 2, pz, MID_X + 5, PLATE + 7, pz + 1, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  // Corner bronze-capped stone urns on attic terrace
  for (const ux of [ARCH_X0 + 3, ARCH_X1 - 3]) {
    for (const uz of [PLAN_C + 4, PLAN_D - 4]) {
      fillBox(g, ux - 2, PLATE + 15, uz - 2, ux + 2, PLATE + 19, uz + 2, 'ashlar', PAL.pilaster);
      fillBox(g, ux - 1, PLATE + 20, uz - 1, ux + 1, PLATE + 22, uz + 1, 'metal', PAL.gilt, MAT_METAL);
    }
  }

  // Open 4-Arched Bronze-Ribbed Bell Belfry (x = 85..121, z = 64..100, y = 135..164)
  const bx0 = MID_X - 18;
  const bx1 = MID_X + 18;
  const bz0 = MID_Z - 18;
  const bz1 = MID_Z + 18;
  fillBox(g, bx0 - 3, 135, bz0 - 3, bx1 + 3, 138, bz1 + 3, 'ashlar', PAL.cornice);
  for (const [px0, px1] of [[bx0, bx0 + 5], [bx1 - 5, bx1]]) {
    for (const [pz0, pz1] of [[bz0, bz0 + 5], [bz1 - 5, bz1]]) {
      fillBox(g, px0, 139, pz0, px1, 160, pz1, 'ashlar', PAL.pilaster);
      fillBox(g, px0 - 1, 139, pz0 - 1, px1 + 1, 141, pz1 + 1, 'metal', PAL.bronze, MAT_METAL);
      fillBox(g, px0 - 1, 159, pz0 - 1, px1 + 1, 160, pz1 + 1, 'metal', PAL.gilt, MAT_METAL);
    }
  }
  // Belfry entablature cornice & oak bell-yoke beam (supports kinetic harbor tide bell)
  fillBox(g, bx0 - 3, 161, bz0 - 3, bx1 + 3, 164, bz1 + 3, 'ashlar', PAL.cornice);
  fillBox(g, bx0 + 3, 159, MID_Z - 1, bx1 - 3, 161, MID_Z + 1, 'timber', PAL.oak);

  // Verdigris copper dome with 4 sweeping gilt-bronze ribs (y = 165..176)
  const verdFn = getPainter('tile', PAL.verdigris);
  const verdLtFn = getPainter('tile', PAL.verdigrisLight);
  const giltFn = getPainter('metal', PAL.gilt);
  for (let dy = 0; dy <= 11; dy += 1) {
    const r = Math.max(3, Math.round(18 * Math.cos((dy / 11) * Math.PI * 0.46)));
    const y = 165 + dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const x = MID_X + dx;
          const z = MID_Z + dz;
          if (isRib) g.set(x, y, z, giltFn(x, y, z), MAT_METAL);
          else g.set(x, y, z, dy % 3 === 0 ? verdLtFn(x & ~1, y & ~1, z & ~1) : verdFn(x & ~1, y & ~1, z & ~1));
        }
      }
    }
  }
  // Gilt sea-compass spire finial crowning the dome (y = 177..185 -> 186 cells = 11.625m)
  fillBox(g, MID_X - 3, 177, MID_Z - 3, MID_X + 3, 179, MID_Z + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X, 180, MID_Z, MID_X, 185, MID_Z, 'metal', PAL.giltWarm, MAT_METAL);
  fillBox(g, MID_X - 4, 182, MID_Z, MID_X + 4, 182, MID_Z, 'metal', PAL.gilt, MAT_METAL);
  fillBox(g, MID_X, 182, MID_Z - 4, MID_X, 182, MID_Z + 4, 'metal', PAL.gilt, MAT_METAL);

  // Re-assert clear central through-archway (zero blockage)
  clearBox(g, ARCH_X0 + 1, FLOOR1_TOP + 1, PLAN_C - 3, ARCH_X1 - 1, ARCH_SPRING_Y, PLAN_D + 3);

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
      position: Object.freeze([mapper.toX(73.5), mapper.toY(95), mapper.toZ(PLAN_D + 4.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(133.5), mapper.toY(95), mapper.toZ(PLAN_D + 4.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(73.5), mapper.toY(95), mapper.toZ(PLAN_C - 4.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(133.5), mapper.toY(95), mapper.toZ(PLAN_C - 4.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
  ]);

  // Helper: sculpt a crisp gilt-bronze tidal clock pointer hand centered around hub (pivotGX=4, pivotGY=5)
  function sculptTideHandGrid() {
    const hg = new VoxelCraftGrid(8, 23, 2, { voxelSizeMeters: VS });
    fillBox(hg, 1, 3, 0, 6, 7, 1, 'metal', PAL.giltWarm, MAT_METAL);
    fillBox(hg, 3, 0, 0, 4, 2, 1, 'metal', PAL.bronzeDark, MAT_METAL);
    fillBox(hg, 3, 8, 0, 4, 20, 1, 'metal', PAL.gilt, MAT_METAL);
    fillBox(hg, 1, 17, 0, 6, 18, 1, 'metal', PAL.giltWarm, MAT_METAL);
    fillBox(hg, 2, 19, 0, 5, 20, 1, 'metal', PAL.gilt, MAT_METAL);
    fillBox(hg, 3, 21, 0, 4, 22, 1, 'metal', PAL.giltWarm, MAT_METAL);
    return hg;
  }

  // Child 1: South (+Z) tide-clock pointer hand (`mode: 'clock'`, pivot strictly at South dial hub)
  const handSouthPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(CLOCK_CY + 0.5),
    mapper.toZ(PLAN_D + 4.5),
  ]);
  const handSouthChild = buildKineticChild(HAND_SOUTH_NODE, sculptTideHandGrid(), 4, 5, 0.5, handSouthPos, lodLevel);

  // Child 2: North (-Z) tide-clock pointer hand (`mode: 'clock'`, pivot strictly at North dial hub)
  const handNorthPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(CLOCK_CY + 0.5),
    mapper.toZ(PLAN_C - 3.5),
  ]);
  const handNorthChild = buildKineticChild(HAND_NORTH_NODE, sculptTideHandGrid(), 4, 5, 1.5, handNorthPos, lodLevel);

  // Child 3: Monumental bronze harbor tide bell suspended inside the rooftop belfry (`mode: 'oscillate'`)
  const gBell = new VoxelCraftGrid(16, 18, 16, { voxelSizeMeters: VS });
  fillBox(gBell, 7, 14, 7, 8, 17, 8, 'metal', PAL.iron, MAT_METAL);
  fillBox(gBell, 4, 11, 4, 11, 13, 11, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(gBell, 3, 6, 3, 12, 10, 12, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gBell, 2, 4, 2, 13, 5, 13, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(gBell, 1, 2, 1, 14, 3, 14, 'metal', PAL.giltWarm, MAT_METAL);
  fillBox(gBell, 7, 0, 7, 8, 3, 8, 'metal', PAL.iron, MAT_METAL);
  const bellWorldPos = Object.freeze([
    mapper.toX(MID_X + 0.5),
    mapper.toY(159.5),
    mapper.toZ(MID_Z + 0.5),
  ]);
  const bellChild = buildKineticChild(TIDE_BELL_NODE, gBell, 8, 17, 8, bellWorldPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: handSouthPos }),
    Object.freeze({ ...kineticParts[1], pivot: handNorthPos }),
    Object.freeze({ ...kineticParts[2], pivot: bellWorldPos }),
  ]);

  // -------------------------------------------------------------------------
  // 8. FINALIZE STATIC MESH & ATTACH KINETIC CHILDREN + METADATA
  // -------------------------------------------------------------------------
  const handle = finish(effectiveId, g, { ...effectiveCtx, inspectGrid: undefined }, {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,11.625,9.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.754,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.754,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":3.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.558,"z":-1.6602,"hx":2.342,"hz":1.9273,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.558,"z":1.9473,"hx":2.342,"hz":1.6403,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.362,"z":0,"hx":2.538,"hz":3.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.558,"z":0,"hx":2.342,"hz":3.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8392,0,-1.6602],[1.1528,0,-1.6602]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.558,0,-0.5038],[2.558,0,0.9631]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8392,4.2,0],[1.1528,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.558,0,-1.6602]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.558,0,1.9473]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.362,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.558,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.754,"z":0,"hx":2.146,"hz":3.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.166,"z":-1.9472,"hx":2.734,"hz":1.6403,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.166,"z":1.6603,"hx":2.734,"hz":1.9273,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.754,"z":0,"hx":2.146,"hz":3.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.166,"z":0,"hx":2.734,"hz":3.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4664,0,-1.9472],[0.5256,0,-1.9472]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.166,0,-0.963],[2.166,0,0.5039]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4664,4.2,0],[0.5256,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.754,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.166,0,-1.9472]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.166,0,1.6603]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.754,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.166,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
