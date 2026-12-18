/**
 * @file src/content/packs/labyrinth_structures/p4s2_sunken_crown_cistern_ward.js
 * Phase 4 (Wave P4B01 Seat neon03) + Unified Variant B (0.0625m) Complex Building Upgrade:
 * `c1_lab_enclave_sunken_crown_cistern_ward` - Sunken-Crown Remnant Wardens Karst Cistern Ward
 * (沉冠遗民古蓄水池守望聚落).
 *
 * Architectural & Engineering Guarantees:
 *  - Multi-wing 2-story Imperial subterranean cistern complex with plan setbacks at 0.0625m (1/16m):
 *    South crowned portico & stepped causeway, central sunken dry-carved cistern colonnade hall,
 *    North aqueduct sluice-gate wing, West eternal-hearth watch annex with continuous hollow flue,
 *    East relic barter & archive wing, and 2F wraparound hydrological overlook gallery + balcony.
 *  - Grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`) on both LOD0 and LOD1.
 *  - Continuous even-aligned 1:2 switchback stone staircase connecting 1F (0.75m) to 2F (4.00m)
 *    with >= 3.0m clear headroom, unobstructed clearBox doorways (zero glass in passages),
 *    `levels_disconnected = false`, `detached_cells = 0`.
 *  - WaterLayout v2 (`version: 2`, convex `pools` + unit-span `cascade` `flows`) passing `readWaterLayout`.
 *  - Two separable movable child submeshes (`cistern_sluice_gate_wheel` actuator,
 *    `cistern_crown_weathervane` oscillate) with purely local vertices around pivot (zero double offset),
 *    `position`/`pivot`/`rotation`/`isBone`, and `buf.name = buf.materialKey`.
 *  - Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *    `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_sunken_crown_cistern_ward';

// Exact grid lattice & even-aligned architectural datums at 0.0625m (S = 1.28 from 0.08m)
const VS = 0.0625;
const GRID_W = 206; // 12.875m X
const GRID_H = 192; // 12.00m Y
const GRID_D = 196; // 12.25m Z

// Main hall outer envelope (scaled by 1.28 and even-aligned for clean LOD1 2x downsampling)
const PLAN_A = 20;
const PLAN_B = 184;
const PLAN_C = 24;
const PLAN_D = 156;
const MID_X = 102;
const MID_Z = 90;
const WALL_T = 5;

// Outer complex footprint extremes (strictly occupied by plinth & wings -> exact tight bbox)
// X spans 8..197 (190 cells = 11.875m), Z spans 8..177 (170 cells = 10.625m)
const EXT_X0 = 8;
const EXT_X1 = 197;
const EXT_Z0 = 8;
const EXT_Z1 = 177;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 103.0
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 93.0

// Vertical levels (even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const BASIN_FLOOR_Y = 3; // Solid basin floor y=0..3 -> top surface 0.25m
const FLOOR1_TOP = 12; // 1F colonnade gallery top y=12 -> 0.75m
const BASIN_RIM_Y = 16; // Stone coping rim y=12..16 -> top 1.0625m
const FLOOR2_SLAB_Y0 = 62;
const FLOOR2_SLAB_Y1 = 63;
const FLOOR2_TOP = 64; // 2F gallery floor top -> 4.00m (3.125m clear 1F ceiling)
const PLATE = 116; // 2F cornice plate -> 7.25m (3.25m clear 2F ceiling)

// Central sunken dry-carved cistern cavity (strictly inside colonnade)
const BASIN_X0 = 66;
const BASIN_X1 = 138;
const BASIN_Z0 = 56;
const BASIN_Z1 = 120;

// Material keys
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Named kinetic child nodes
const SLUICE_WHEEL_NODE = 'cistern_sluice_gate_wheel';
const CROWN_VANE_NODE = 'cistern_crown_weathervane';

// Static coordinate helpers aligned with exact occupied bbox center
const toStaticX = (gx) => +((gx - STATIC_CX) * VS).toFixed(4);
const toStaticY = (gy) => +(gy * VS).toFixed(4);
const toStaticZ = (gz) => +((gz - STATIC_CZ) * VS).toFixed(4);

// Palette hex constants (distinctColorCount >> 6, zero colorHex=0)
const PAL = Object.freeze({
  foundationStone: 0x52575c,
  wetLimestone: 0x767c80,
  limestoneWall: 0x9c9684,
  limestoneTrim: 0xbcb6a6,
  flagstone: 0x7f796b,
  vaultStone: 0x626c74,
  timberDark: 0x56402a,
  timberMid: 0x74583c,
  verdigris: 0x487a70,
  bronze: 0x8f6e40,
  crownGold: 0xd4a442,
  mossAccent: 0x587046,
  bannerNavy: 0x244668,
  bannerGold: 0xc99b3b,
  canvasCream: 0xd8cfb8,
  glowCyan: 0x9ef0f4,
  glowAmber: 0xffc864,
  hearthEmber: 0xf07830,
  parchment: 0xede0c2,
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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.125m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.25m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(4), // 1.875m
    height: +(42 * VS).toFixed(4), // 2.625m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 30,
    heightCells: 42,
  }),
  footprintMeters: Object.freeze([
    +((EXT_X1 - EXT_X0 + 1) * VS).toFixed(4),
    +((EXT_Z1 - EXT_Z0 + 1) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_cistern_colonnade_hall',
      name: '沉冠中庭连拱蓄水池回廊',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'imperial_cistern_hall',
    }),
    Object.freeze({
      id: 'west_warden_hearth_alcove',
      name: '西翼长明火塘与守望休息龛',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'rest_hearth_bunk',
    }),
    Object.freeze({
      id: 'east_relic_barter_alcove',
      name: '东翼净水补给与圣遗物易物台',
      floor: 0,
      floorY: toStaticY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'trade_counter',
    }),
    Object.freeze({
      id: 'upper_hydrological_gallery',
      name: '二层水文校勘环廊与南向眺台',
      floor: 1,
      floorY: toStaticY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'balcony',
    }),
  ]),
});

// Static WaterLayout v2 (recomputed from tight center in build() as well, matching STATIC_CX/CZ)
function createWaterLayout(toX, toZ) {
  const px0 = toX(BASIN_X0 + 3);
  const px1 = toX(BASIN_X1 - 2);
  const pz0 = toZ(BASIN_Z0 + 3);
  const pz1 = toZ(BASIN_Z1 - 2);
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'sunken_crown_cistern_pool',
        outlineXZ: Object.freeze([
          Object.freeze([px0, pz0]),
          Object.freeze([px0, pz1]),
          Object.freeze([px1, pz1]),
          Object.freeze([px1, pz0]),
        ]),
        bottomY: 0.25,
        levelY: 0.72,
        rimY: 1.0625,
        waveM: 0.03,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'north_aqueduct_sluice_cascade',
        kind: 'cascade',
        source: Object.freeze([toX(MID_X + 0.5), 1.60, toZ(BASIN_Z0 + 1.5)]),
        receiver: 'sunken_crown_cistern_pool',
        landingXZ: Object.freeze([toX(MID_X + 0.5), toZ(BASIN_Z0 + 9.5)]),
        widthM: 1.25,
        spanXZ: Object.freeze([1, 0]),
      }),
    ]),
  });
}



const SLUICE_PIVOT_STATIC = Object.freeze([
  toStaticX(MID_X + 0.5),
  toStaticY(41),
  toStaticZ(40.5),
]);

const VANE_PIVOT_STATIC = Object.freeze([
  toStaticX(MID_X + 0.5),
  toStaticY(174),
  toStaticZ(MID_Z + 0.5),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SLUICE_WHEEL_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SLUICE_PIVOT_STATIC,
    amplitude: 3.14159,
    speed: 0.9,
    cycleSeconds: 4.0,
  }),
  Object.freeze({
    node: CROWN_VANE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT_STATIC,
    amplitude: 0.45,
    speed: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'south_crowned_portal_entry',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: 0, z: toStaticZ(EXT_Z1 + 4) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D - 13) }) }),
    }),
    Object.freeze({
      id: 'northeast_service_postern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(154), y: 0, z: toStaticZ(EXT_Z0 - 3) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(154), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(154), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_C + 13) }) }),
    }),
    Object.freeze({
      id: 'central_cistern_draw_well',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(BASIN_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(BASIN_RIM_Y), z: toStaticZ(BASIN_Z1 + 1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(BASIN_Z1 + 13) }) }),
    }),
    Object.freeze({
      id: 'north_bronze_sluice_actuator',
      part: SLUICE_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(47) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(41), z: toStaticZ(41) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(50) }) }),
    }),
    Object.freeze({
      id: 'east_barter_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(164), y: toStaticY(FLOOR1_TOP), z: toStaticZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(172), y: toStaticY(FLOOR1_TOP + 13), z: toStaticZ(92) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(161), y: toStaticY(FLOOR1_TOP), z: toStaticZ(92) }) }),
    }),
    Object.freeze({
      id: 'east_supply_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(159), y: toStaticY(FLOOR2_TOP), z: toStaticZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(169), y: toStaticY(FLOOR2_TOP + 8), z: toStaticZ(95) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(156), y: toStaticY(FLOOR2_TOP), z: toStaticZ(95) }) }),
    }),
    Object.freeze({
      id: 'west_eternal_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(41), y: toStaticY(FLOOR1_TOP), z: toStaticZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(28), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(44), y: toStaticY(FLOOR1_TOP), z: toStaticZ(110) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_portal',
      kind: 'door',
      socket: 'south_crowned_portal_entry',
      at: Object.freeze([toStaticX(MID_X), toStaticY(FLOOR1_TOP), toStaticZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'door_ne_postern',
      kind: 'door',
      socket: 'northeast_service_postern',
      at: Object.freeze([toStaticX(154), toStaticY(FLOOR1_TOP), toStaticZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'water_cistern_basin',
      kind: 'water',
      socket: 'central_cistern_draw_well',
      at: Object.freeze([toStaticX(MID_X), toStaticY(BASIN_RIM_Y), toStaticZ(BASIN_Z1 + 1)]),
    }),
    Object.freeze({
      id: 'control_sluice_winch',
      kind: 'control',
      node: SLUICE_WHEEL_NODE,
      socket: 'north_bronze_sluice_actuator',
      at: Object.freeze([toStaticX(MID_X), toStaticY(41), toStaticZ(40.5)]),
    }),
    Object.freeze({
      id: 'counter_east_barter',
      kind: 'counter',
      socket: 'east_barter_counter_socket',
      at: Object.freeze([toStaticX(172), toStaticY(FLOOR1_TOP + 13), toStaticZ(92)]),
    }),
    Object.freeze({
      id: 'storage_cistern_vault',
      kind: 'storage',
      socket: 'east_supply_vault_socket',
      slots: 16,
      accepts: Object.freeze(['water_flask', 'relic_rubbing', 'scroll', 'ration', 'lantern_oil']),
      at: Object.freeze([toStaticX(169), toStaticY(FLOOR2_TOP + 8), toStaticZ(95)]),
    }),
    Object.freeze({
      id: 'light_eternal_hearth',
      kind: 'light',
      socket: 'west_eternal_hearth_socket',
      at: Object.freeze([toStaticX(28), toStaticY(FLOOR1_TOP + 10), toStaticZ(110)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_sunken_crown_cistern_ward',
  name: '沉冠遗民古蓄水池守望聚落',
  nameEn: 'Sunken-Crown Remnant Wardens Karst Cistern Ward',
  category: 'building',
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

// Helper: clamp & fill box with immediate color function or integer hex
function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const hex = isFn ? colorOrFn(x, y, z) : colorOrFn;
        if (mat) g.set(x, y, z, hex, mat);
        else g.set(x, y, z, hex);
      }
    }
  }
}

// Helper: bronze sconce with >= 2x2x2 emissive_glow core
function placeBronzeSconce(g, x, y, z, bronzeFn, verdigrisFn, glowHex) {
  fillBox(g, x - 1, y - 3, z - 1, x + 1, y - 1, z + 1, verdigrisFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 3, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, bronzeFn, MAT_METAL);
}

// Helper: recessed arched clerestory window along Z-wall
function carveWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, trimFn, wetFn, bronzeFn, verdigrisFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  const zOut1 = zWall + dirZ;
  const springY = wy + height - 4;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    g.clearBox(wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Moulded limestone sill, corbels, jambs & verdigris drip hood
  fillBox(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, trimFn);
  fillBox(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, wetFn);
  fillBox(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, wetFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut1, trimFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut1, trimFn);
  fillBox(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 2, zWall + dirZ * 3, trimFn);
  fillBox(g, wx - halfW - 4, wy + height + 3, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 4, verdigrisFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height - 1, zWall, bronzeFn, MAT_METAL);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, bronzeFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: Math.max(2, halfW * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirZ > 0 ? 0 : +Math.PI.toFixed(6), 0],
    tint: 0xcbe8f0,
  });
}

// Helper: recessed arched clerestory window along X-wall
function carveWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, trimFn, wetFn, bronzeFn, verdigrisFn, glassSpecs, isLod1 } = opts;
  const xIn0 = dirX > 0 ? xWall - WALL_T - 1 : xWall - 1;
  const xIn1 = dirX > 0 ? xWall + 1 : xWall + WALL_T + 1;
  const xOut1 = xWall + dirX;
  const springY = wy + height - 4;

  g.clearBox(xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    g.clearBox(xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  fillBox(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, trimFn);
  fillBox(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, wetFn);
  fillBox(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, wetFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xOut1, springY + 1, wz - halfD - 1, trimFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xOut1, springY + 1, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 3, wy + height + 2, wz + halfD + 3, trimFn);
  fillBox(g, xWall, wy + height + 3, wz - halfD - 4, xWall + dirX * 4, wy + height + 4, wz + halfD + 4, verdigrisFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height - 1, wz, bronzeFn, MAT_METAL);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, bronzeFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: Math.max(2, halfD * 2 - 1),
    hCells: Math.max(2, height - 1),
    rot: [0, dirX > 0 ? +(Math.PI * 0.5).toFixed(6) : -(Math.PI * 0.5).toFixed(6), 0],
    tint: 0xcbe8f0,
  });
}

// Compute exact non-empty tight bounding box center of a VoxelCraftGrid
function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx,
    cz,
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +(gy * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

// Build a separable kinetic child submesh whose vertices are strictly LOCAL around (0,0,0)
// and whose world placement is given solely by `position`/`pivot` (ZERO double offset!).
function buildLocalKineticChild(name, subGrid, worldPivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let bMinX = Infinity;
  let bMaxX = -Infinity;
  let bMinY = Infinity;
  let bMaxY = -Infinity;
  let bMinZ = Infinity;
  let bMaxZ = -Infinity;
  for (const buf of rawBufs) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < bMinX) bMinX = pos[i];
      if (pos[i] > bMaxX) bMaxX = pos[i];
      if (pos[i + 1] < bMinY) bMinY = pos[i + 1];
      if (pos[i + 1] > bMaxY) bMaxY = pos[i + 1];
      if (pos[i + 2] < bMinZ) bMinZ = pos[i + 2];
      if (pos[i + 2] > bMaxZ) bMaxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(bMinX) ? (bMinX + bMaxX) * 0.5 : 0;
  const oy = Number.isFinite(bMinY) ? (bMinY + bMaxY) * 0.5 : 0;
  const oz = Number.isFinite(bMinZ) ? (bMinZ + bMaxZ) * 0.5 : 0;

  for (const buf of rawBufs) {
    if (buf.materialKey) buf.name = buf.materialKey;
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: +(buf.bounds.min.x - ox).toFixed(5),
          y: +(buf.bounds.min.y - oy).toFixed(5),
          z: +(buf.bounds.min.z - oz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x - ox).toFixed(5),
          y: +(buf.bounds.max.y - oy).toFixed(5),
          z: +(buf.bounds.max.z - oz).toFixed(5),
        },
      };
    }
  }

  const [px, py, pz] = worldPivot;
  return {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: px, y: py, z: pz },
    pivot: { x: px, y: py, z: pz },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: rawBufs,
    children: [],
    userData: {
      kineticNode: name,
      pivotLocal: worldPivot,
    },
  };
}

function sculptComplex(g, glassSpecs, isLod1) {
  // Immediate paint() calls with integer hex values
  const darkStone = paint('ashlar', PAL.foundationStone);
  const wetStone = paint('ashlar', PAL.wetLimestone);
  const wallStone = paint('ashlar', PAL.limestoneWall);
  const trimStone = paint('ashlar', PAL.limestoneTrim);
  const flagstone = paint('ashlar', PAL.flagstone);
  const vaultStone = paint('tile', PAL.vaultStone);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const verdigris = paint('metal', PAL.verdigris);
  const bronze = paint('metal', PAL.bronze);
  const crownGold = paint('metal', PAL.crownGold);
  const mossTrim = paint('plaster', PAL.mossAccent);
  const parchmentFn = paint('plaster', PAL.parchment);
  const dampStone = paint('ashlar', 0x606e6a);
  const warmTravertine = paint('ashlar', 0xcac0aa);
  const agedVaultTile = paint('tile', 0x50696a);
  const sandAshlar = paint('ashlar', 0xaea48e);
  const patinaBronze = paint('metal', 0x3a6c62);

  // =========================================================================
  // 1. GROUNDED IMPERIAL RESERVOIR PODIUM (y = 0..11) & DRY-CARVED SUNKEN CISTERN
  // =========================================================================
  fillBox(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 4, PLAN_D + 5, dampStone);
  fillBox(g, PLAN_A - 3, 5, PLAN_C - 3, PLAN_B + 3, FLOOR1_TOP - 2, PLAN_D + 3, wetStone);
  fillBox(g, PLAN_A - 4, FLOOR1_TOP - 1, PLAN_C - 4, PLAN_B + 4, FLOOR1_TOP - 1, PLAN_D + 4, trimStone);
  // Interior 1F flagstone gallery deck
  fillBox(g, PLAN_A, FLOOR1_TOP - 1, PLAN_C, PLAN_B, FLOOR1_TOP - 1, PLAN_D, flagstone);

  // Dry-carved central sunken cistern cavity (y = BASIN_FLOOR_Y + 1 .. FLOOR1_TOP + 8)
  g.clearBox(BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, FLOOR1_TOP + 8, BASIN_Z1 - 3);
  fillBox(g, BASIN_X0 + 3, 0, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_FLOOR_Y, BASIN_Z1 - 3, darkStone);
  // Moulded limestone coping parapet rim around sunken cistern (y = FLOOR1_TOP .. BASIN_RIM_Y)
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z0 + 2, trimStone);
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z1 - 2, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, trimStone);
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z0, BASIN_X0 + 2, BASIN_RIM_Y, BASIN_Z1, trimStone);
  fillBox(g, BASIN_X1 - 2, FLOOR1_TOP, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, trimStone);

  // Dry-carved North aqueduct spillway channel from sluice gate into cistern
  g.clearBox(MID_X - 8, FLOOR1_TOP - 5, PLAN_C + 8, MID_X + 8, FLOOR1_TOP + 5, BASIN_Z0 + 3);
  fillBox(g, MID_X - 9, FLOOR1_TOP - 5, PLAN_C + 8, MID_X - 9, FLOOR1_TOP + 1, BASIN_Z0 + 2, trimStone);
  fillBox(g, MID_X + 9, FLOOR1_TOP - 5, PLAN_C + 8, MID_X + 9, FLOOR1_TOP + 1, BASIN_Z0 + 2, trimStone);

  // =========================================================================
  // 2. MULTI-WING COMPLEX SETBACKS: SOUTH PORTICO, NORTH SLUICE, WEST & EAST WINGS
  // =========================================================================
  // 2A. South Stepped Imperial Causeway & Crowned Sentinel Plinths (z = PLAN_D+1 .. EXT_Z1)
  fillBox(g, 74, 0, PLAN_D + 1, 130, FLOOR1_TOP - 1, PLAN_D + 10, wetStone);
  // 11 continuous wide exterior steps climbing from y=0 (z=177) to y=11 (z=157)
  for (let s = 0; s < 11; s += 1) {
    const sy = s + 1;
    const sz = EXT_Z1 - s * 2 + 1;
    fillBox(g, 79, 0, sz - 2, 125, sy, sz, s % 2 === 0 ? wetStone : trimStone);
  }
  // Flanking crowned sentinel cheek piers at South steps (grounded to y = 0, reaching EXT_Z1)
  fillBox(g, 72, 0, PLAN_D + 6, 78, FLOOR1_TOP + 10, EXT_Z1, trimStone);
  fillBox(g, 126, 0, PLAN_D + 6, 132, FLOOR1_TOP + 10, EXT_Z1, trimStone);
  // Sentinel night braziers (emissive_glow >= 2x2x2)
  for (const bx of [74, 128]) {
    fillBox(g, bx - 1, FLOOR1_TOP + 11, EXT_Z1 - 5, bx + 3, FLOOR1_TOP + 13, EXT_Z1 - 1, bronze, MAT_METAL);
    fillBox(g, bx, FLOOR1_TOP + 14, EXT_Z1 - 4, bx + 2, FLOOR1_TOP + 17, EXT_Z1 - 2, PAL.glowAmber, MAT_GLOW);
  }
  // South 2F Portico Terrace columns (grounded to podium) supporting 2F South overlook balcony
  for (const px of [77, 127]) {
    fillBox(g, px - 3, FLOOR1_TOP, PLAN_D + 6, px + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D + 11, trimStone);
    fillBox(g, px - 3, FLOOR2_SLAB_Y0 - 4, PLAN_D + 6, px + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D + 11, crownGold, MAT_METAL);
  }

  // 2B. North Sluice-Gate Aqueduct Wing (x = 79..125, z = EXT_Z0..PLAN_C-1, grounded to y = 0)
  fillBox(g, 79, 0, EXT_Z0, 125, FLOOR2_TOP + 10, PLAN_C - 1, wetStone);
  fillBox(g, 77, FLOOR2_TOP + 11, EXT_Z0, 127, FLOOR2_TOP + 14, PLAN_C, trimStone);
  fillBox(g, 78, FLOOR2_TOP + 15, EXT_Z0 + 1, 126, FLOOR2_TOP + 17, PLAN_C, verdigris, MAT_METAL);
  // Carve North aqueduct intake arch & install riveted bronze intake grille
  g.clearBox(92, FLOOR1_TOP - 5, EXT_Z0 - 1, 112, FLOOR1_TOP + 20, PLAN_C - 2);
  for (let gx = 94; gx <= 110; gx += 4) {
    fillBox(g, gx, FLOOR1_TOP - 6, EXT_Z0 + 1, gx + 1, FLOOR1_TOP + 21, EXT_Z0 + 2, bronze, MAT_METAL);
  }
  // North-East exterior steps leading down from NE service postern (x = 144..162, z = EXT_Z0..PLAN_C-1)
  for (let s = 0; s < 11; s += 1) {
    const sy = s + 1;
    const sz = EXT_Z0 + s;
    fillBox(g, 144, 0, sz, 162, sy, PLAN_C - 1, s % 2 === 0 ? wetStone : trimStone);
  }

  // 2C. West Watch-Alcove & Hearth Annex (x = EXT_X0..PLAN_A-1, z = 69..118, grounded to y = 0)
  fillBox(g, EXT_X0, 0, 69, PLAN_A - 1, FLOOR2_SLAB_Y1, 118, wetStone);
  g.clearBox(EXT_X0 + 5, FLOOR1_TOP, 74, PLAN_A + 5, FLOOR2_SLAB_Y0 - 2, 113);
  // Stepped verdigris-bronze lean-to roof over West wing
  for (let dx = 0; dx < 12; dx += 1) {
    const ry = FLOOR2_SLAB_Y0 + Math.floor(dx * 0.75);
    fillBox(g, EXT_X0 + dx, ry, 68, EXT_X0 + dx, ry + 2, 119, dx % 3 === 0 ? verdigris : vaultStone, dx % 3 === 0 ? MAT_METAL : null);
  }
  // West Chimney Stack (continuous hollow flue rising cleanly to y = 174) with stepped stone crown
  fillBox(g, EXT_X0 + 1, 0, 100, EXT_X0 + 11, 170, 113, darkStone);
  fillBox(g, EXT_X0, 170, 99, EXT_X0 + 12, 172, 114, trimStone);
  fillBox(g, EXT_X0 - 1 < 0 ? 0 : EXT_X0, 173, 98, EXT_X0 + 12, 175, 115, wetStone);
  g.clearBox(EXT_X0 + 4, FLOOR1_TOP + 10, 103, EXT_X0 + 8, 177, 110);
  // Eternal Warden Hearth mouth opening into West alcove + glowing embers
  g.clearBox(EXT_X0 + 5, FLOOR1_TOP, 102, PLAN_A + 3, FLOOR1_TOP + 16, 110);
  fillBox(g, EXT_X0 + 5, FLOOR1_TOP, 103, EXT_X0 + 9, FLOOR1_TOP + 4, 109, PAL.hearthEmber, MAT_GLOW);

  // 2D. East Barter & Archive Wing (x = PLAN_B+1..EXT_X1, z = 69..118, grounded to y = 0)
  fillBox(g, PLAN_B + 1, 0, 69, EXT_X1, FLOOR2_SLAB_Y1, 118, wetStone);
  g.clearBox(PLAN_B - 5, FLOOR1_TOP, 74, EXT_X1 - 5, FLOOR2_SLAB_Y0 - 2, 113);
  for (let dx = 0; dx < 12; dx += 1) {
    const ry = FLOOR2_SLAB_Y0 + Math.floor(dx * 0.75);
    fillBox(g, EXT_X1 - dx, ry, 68, EXT_X1 - dx, ry + 2, 119, dx % 3 === 0 ? verdigris : vaultStone, dx % 3 === 0 ? MAT_METAL : null);
  }

  // =========================================================================
  // 3. MAIN 2-STORY IMPERIAL LIMESTONE SHELL, STRINGCOURSES & STEPPED BUTTRESSES
  // =========================================================================
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStone);
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, wallStone);
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStone);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStone);
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_D - WALL_T + 1, PLAN_B, PLATE, PLAN_D, sandAshlar);
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, PLATE, PLAN_C + WALL_T - 1, sandAshlar);
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_A + WALL_T - 1, PLATE, PLAN_D, sandAshlar);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, PLATE, PLAN_D, sandAshlar);

  // Re-clear West & East wing interior archways piercing main side walls (1F)
  g.clearBox(PLAN_A - 2, FLOOR1_TOP, 76, PLAN_A + WALL_T + 1, FLOOR1_TOP + 34, 110);
  g.clearBox(PLAN_B - WALL_T - 1, FLOOR1_TOP, 76, PLAN_B + 2, FLOOR1_TOP + 34, 110);

  // Projecting stone stringcourses & verdigris bronze frieze belts around all 4 facades
  for (const by of [FLOOR2_SLAB_Y0 - 2, PLATE - 4]) {
    const isFrieze = by === PLATE - 4;
    const colFn = isFrieze ? patinaBronze : warmTravertine;
    const mat = isFrieze ? MAT_METAL : null;
    fillBox(g, PLAN_A - 2, by, PLAN_D, PLAN_B + 2, by + 3, PLAN_D + 2, colFn, mat);
    fillBox(g, PLAN_A - 2, by, PLAN_C - 2, PLAN_B + 2, by + 3, PLAN_C, colFn, mat);
    fillBox(g, PLAN_A - 2, by, PLAN_C - 2, PLAN_A, by + 3, PLAN_D + 2, colFn, mat);
    fillBox(g, PLAN_B, by, PLAN_C - 2, PLAN_B + 2, by + 3, PLAN_D + 2, colFn, mat);
  }

  // Mossy subterranean water-stain accents along lower plinth corners
  if (!isLod1) {
    for (const [mx, mz] of [[PLAN_A - 3, PLAN_C - 3], [PLAN_B + 3, PLAN_C - 3], [PLAN_A - 3, PLAN_D + 3], [PLAN_B + 3, PLAN_D + 3]]) {
      fillBox(g, mx - 1, 2, mz - 1, mx + 1, 9, mz + 1, mossTrim);
    }
  }

  // Stepped imperial buttresses grounded to y = 0 on all 4 facades via ArchitecturalRelief
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const fx of [PLAN_A, PLAN_A + 41, PLAN_B - 41, PLAN_B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 3, half: 4, stone: trimStone, trim: wetStone });
  }
  for (const rx of [PLAN_A, PLAN_A + 41, PLAN_B - 41, PLAN_B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 3, half: 4, stone: trimStone, trim: wetStone });
  }
  for (const lz of [PLAN_C, PLAN_C + 36, PLAN_D - 36, PLAN_D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 3, half: 4, stone: trimStone, trim: wetStone });
  }
  for (const rz of [PLAN_C, PLAN_C + 36, PLAN_D - 36, PLAN_D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 3, half: 4, stone: trimStone, trim: wetStone });
  }

  // =========================================================================
  // 4. UNOBSTRUCTED CLEARBOX PORTALS (ZERO GLASS IN PASSAGES) & CROWNED ARCH
  // =========================================================================
  // Main South Crowned Entrance Portal (x = 87..117, y = 12..54, 1.875m x 2.625m)
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 15, FLOOR1_TOP + 42, PLAN_D + 7);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + 28,
    radius: 15,
    thickness: 5,
    depth: 6,
    stone: trimStone,
    joint: darkStone,
    key: crownGold,
  });
  // Gilded Sunken Crown relief crest above South 2F balcony lintel
  fillBox(g, MID_X - 13, PLATE - 12, PLAN_D + 1, MID_X + 13, PLATE - 9, PLAN_D + 4, crownGold, MAT_METAL);
  for (const cx of [MID_X - 10, MID_X, MID_X + 10]) {
    fillBox(g, cx - 2, PLATE - 8, PLAN_D + 1, cx + 2, PLATE - 4, PLAN_D + 4, crownGold, MAT_METAL);
  }

  // North-East Service Postern Doorway (x = 144..162, y = 12..48)
  g.clearBox(144, FLOOR1_TOP, PLAN_C - 4, 162, FLOOR1_TOP + 36, PLAN_C + WALL_T + 2);
  fillBox(g, 141, FLOOR1_TOP, PLAN_C - 1, 143, FLOOR1_TOP + 37, PLAN_C + 1, trimStone);
  fillBox(g, 163, FLOOR1_TOP, PLAN_C - 1, 165, FLOOR1_TOP + 37, PLAN_C + 1, trimStone);
  fillBox(g, 141, FLOOR1_TOP + 37, PLAN_C - 2, 165, FLOOR1_TOP + 40, PLAN_C + 1, trimStone);

  // =========================================================================
  // 5. 2F GALLERY SLAB, ATRIUM VOID, BALCONY & CONTINUOUS 1:2 SWITCHBACK STAIR
  // =========================================================================
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, flagstone);
  // Central atrium void over sunken cistern (x = 68..136, z = 56..120)
  g.clearBox(68, FLOOR2_SLAB_Y0, 56, 136, FLOOR2_SLAB_Y1, 120);
  // 2F atrium stone balustrades framing the cistern overlook
  fillBox(g, 66, FLOOR2_TOP, 54, 138, FLOOR2_TOP + 10, 55, warmTravertine);
  fillBox(g, 66, FLOOR2_TOP, 121, 138, FLOOR2_TOP + 10, 122, warmTravertine);
  fillBox(g, 66, FLOOR2_TOP, 54, 67, FLOOR2_TOP + 10, 122, trimStone);
  fillBox(g, 137, FLOOR2_TOP, 54, 138, FLOOR2_TOP + 10, 122, trimStone);

  // 2F South Overlook Balcony (x = 74..130, z = PLAN_D+1..PLAN_D+12) + clearBox balcony door
  fillBox(g, 74, FLOOR2_SLAB_Y0, PLAN_D + 1, 130, FLOOR2_SLAB_Y1, PLAN_D + 12, trimStone);
  fillBox(g, 74, FLOOR2_TOP, PLAN_D + 10, 130, FLOOR2_TOP + 10, PLAN_D + 12, warmTravertine);
  fillBox(g, 74, FLOOR2_TOP, PLAN_D + 1, 76, FLOOR2_TOP + 10, PLAN_D + 12, trimStone);
  fillBox(g, 128, FLOOR2_TOP, PLAN_D + 1, 130, FLOOR2_TOP + 10, PLAN_D + 12, trimStone);
  // Carve 2F South Balcony Doorway (x = 90..114, y = 64..100, zero glass!)
  g.clearBox(90, FLOOR2_TOP, PLAN_D - WALL_T - 2, 114, FLOOR2_TOP + 36, PLAN_D + 5);
  fillBox(g, 87, FLOOR2_TOP, PLAN_D - 1, 89, FLOOR2_TOP + 37, PLAN_D + 1, trimStone);
  fillBox(g, 115, FLOOR2_TOP, PLAN_D - 1, 117, FLOOR2_TOP + 37, PLAN_D + 1, trimStone);
  fillBox(g, 87, FLOOR2_TOP + 37, PLAN_D - 1, 117, FLOOR2_TOP + 40, PLAN_D + 2, trimStone);

  // Continuous Even-Aligned 1:2 Switchback Stone Staircase in West Bay (x = 28..56, z = 29..91)
  // Clear stairwell opening in 2F slab (leaving z >= 92 uncut for smooth 2F exit!)
  g.clearBox(28, FLOOR2_SLAB_Y0, 29, 56, FLOOR2_SLAB_Y1, 91);
  // Flight 1 (West outer lane x=28..41): 26 steps climbing North from z=91 (y=13) to z=40 (y=38)
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + 1 + s;
    const sz1 = 91 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 28, FLOOR1_TOP, sz0, 41, sy, sz1, s % 2 === 0 ? wetStone : trimStone);
  }
  // Mid-Landing (x = 28..56, z = 29..39, y = 12..38)
  fillBox(g, 28, FLOOR1_TOP, 29, 56, 37, 39, wetStone);
  fillBox(g, 28, 38, 29, 56, 38, 39, trimStone);
  // Flight 2 (East inner lane x=43..56): 26 steps climbing South from z=40 (y=39) to z=91 (y=64)
  for (let s = 0; s < 26; s += 1) {
    const sy = 39 + s;
    const sz0 = 40 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 43, FLOOR1_TOP, sz0, 56, sy, sz1, s % 2 === 0 ? wetStone : trimStone);
  }
  // 2F stairwell guardrails seated on uncut 2F slab (keeping Flight 2 exit x=43..56, z=92 open)
  fillBox(g, 57, FLOOR2_TOP, 29, 59, FLOOR2_TOP + 10, 92, trimStone);
  fillBox(g, 28, FLOOR2_TOP, 92, 42, FLOOR2_TOP + 10, 94, trimStone);

  // =========================================================================
  // 6. INTERIOR COLONNADE, SLUICE GATE FRAME, GAUGE PILLAR & ENCLAVE FURNISHINGS
  // =========================================================================
  for (const [cx, cz] of [
    [BASIN_X0 - 3, BASIN_Z0 - 3],
    [BASIN_X1 + 3, BASIN_Z0 - 3],
    [BASIN_X0 - 3, MID_Z],
    [BASIN_X1 + 3, MID_Z],
    [BASIN_X0 - 3, BASIN_Z1 + 3],
    [BASIN_X1 + 3, BASIN_Z1 + 3],
  ]) {
    fillBox(g, cx - 3, FLOOR1_TOP, cz - 3, cx + 3, FLOOR1_TOP + 5, cz + 3, trimStone);
    fillBox(g, cx - 2, FLOOR1_TOP + 6, cz - 2, cx + 2, PLATE - 6, cz + 2, wallStone);
    fillBox(g, cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 1, cz + 3, crownGold, MAT_METAL);
  }

  // Hydrological Depth Gauge Pillar rising from sunken cistern floor
  fillBox(g, MID_X - 3, BASIN_FLOOR_Y, BASIN_Z0 + 10, MID_X + 3, FLOOR1_TOP + 28, BASIN_Z0 + 16, trimStone);
  for (let my = BASIN_FLOOR_Y + 6; my <= FLOOR1_TOP + 24; my += 6) {
    fillBox(g, MID_X - 4, my, BASIN_Z0 + 9, MID_X + 4, my + 1, BASIN_Z0 + 17, bronze, MAT_METAL);
  }
  fillBox(g, MID_X - 2, FLOOR1_TOP + 29, BASIN_Z0 + 11, MID_X + 2, FLOOR1_TOP + 34, BASIN_Z0 + 15, crownGold, MAT_METAL);

  // North Interior Bronze Sluice Gate Frame & Vertical Screw-Spindle (wheel is separate kinetic child!)
  const slZ = 36;
  fillBox(g, MID_X - 11, FLOOR1_TOP - 3, slZ, MID_X + 11, FLOOR1_TOP + 18, slZ + 2, verdigris, MAT_METAL);
  fillBox(g, MID_X - 14, FLOOR1_TOP, slZ - 1, MID_X - 11, FLOOR1_TOP + 41, slZ + 3, bronze, MAT_METAL);
  fillBox(g, MID_X + 11, FLOOR1_TOP, slZ - 1, MID_X + 14, FLOOR1_TOP + 41, slZ + 3, bronze, MAT_METAL);
  fillBox(g, MID_X - 14, FLOOR1_TOP + 38, slZ - 1, MID_X + 14, FLOOR1_TOP + 42, slZ + 3, bronze, MAT_METAL);
  fillBox(g, MID_X - 1, FLOOR1_TOP + 19, slZ, MID_X + 1, FLOOR1_TOP + 48, slZ + 2, crownGold, MAT_METAL);

  if (!isLod1) {
    // East 1F Relic & Water Barter Counter (x = 171..183, z = 79..105)
    fillBox(g, 172, FLOOR1_TOP, 79, 182, FLOOR1_TOP + 11, 105, timberDark);
    fillBox(g, 170, FLOOR1_TOP + 12, 78, 183, FLOOR1_TOP + 14, 106, trimStone);
    fillBox(g, 175, FLOOR1_TOP + 15, 90, 178, FLOOR1_TOP + 18, 93, PAL.glowAmber, MAT_GLOW);

    // West 1F Warden Rest Bunk inside West Alcove (x = 13..26, z = 77..95)
    fillBox(g, 13, FLOOR1_TOP, 77, 26, FLOOR1_TOP + 5, 95, timberMid);
    fillBox(g, 14, FLOOR1_TOP + 6, 78, 25, FLOOR1_TOP + 8, 94, parchmentFn);

    // 2F East Archive Scriptorium Shelves & 16-Slot Supply Chest
    fillBox(g, 171, FLOOR2_TOP, 69, 178, FLOOR2_TOP + 28, 84, timberDark);
    fillBox(g, 171, FLOOR2_TOP, 105, 178, FLOOR2_TOP + 28, 120, timberDark);
    for (const sy of [FLOOR2_TOP + 6, FLOOR2_TOP + 15, FLOOR2_TOP + 23]) {
      fillBox(g, 170, sy, 71, 172, sy + 3, 82, parchmentFn);
      fillBox(g, 170, sy, 107, 172, sy + 3, 118, parchmentFn);
    }
    fillBox(g, 166, FLOOR2_TOP, 90, 176, FLOOR2_TOP + 9, 100, timberDark);
    fillBox(g, 166, FLOOR2_TOP + 5, 90, 176, FLOOR2_TOP + 6, 100, bronze, MAT_METAL);
  }

  // =========================================================================
  // 7. RECESSED ARCHED CLERESTORY WINDOWS ACROSS ALL 4 FACADES (14 glassPanes)
  // =========================================================================
  const wOpts = { trimFn: trimStone, wetFn: wetStone, bronzeFn: bronze, verdigrisFn: verdigris, glassSpecs, isLod1 };
  for (const wx of [PLAN_A + 20, PLAN_B - 20]) {
    carveWindowZ(g, { ...wOpts, zWall: PLAN_D, wx, wy: FLOOR1_TOP + 15, dirZ: 1, halfW: 8, height: 20 });
    carveWindowZ(g, { ...wOpts, zWall: PLAN_D, wx, wy: FLOOR2_TOP + 15, dirZ: 1, halfW: 8, height: 20 });
  }
  for (const wx of [PLAN_A + 20, PLAN_B - 20]) {
    carveWindowZ(g, { ...wOpts, zWall: PLAN_C, wx, wy: FLOOR2_TOP + 15, dirZ: -1, halfW: 8, height: 20 });
  }
  for (const wz of [PLAN_C + 18, MID_Z, PLAN_D - 18]) {
    carveWindowX(g, { ...wOpts, xWall: PLAN_A, wy: FLOOR2_TOP + 15, wz, dirX: -1, halfD: 8, height: 20 });
  }
  for (const wz of [PLAN_C + 18, MID_Z, PLAN_D - 18]) {
    carveWindowX(g, { ...wOpts, xWall: PLAN_B, wy: FLOOR2_TOP + 15, wz, dirX: 1, halfD: 8, height: 20 });
  }

  // =========================================================================
  // 8. SOLID IMPERIAL BARREL-VAULT ROOF & CLERESTORY LANTERN MONITOR
  // =========================================================================
  const overX = 6;
  const overZ = 6;
  const vaultRise = 36;

  function vaultY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (PLAN_D - PLAN_C) * 0.5 + overZ;
    const u = Math.min(1, dist / halfSpan);
    return PLATE + 1 + Math.round(vaultRise * Math.sqrt(Math.max(0, 1 - u * u * 0.86)));
  }

  for (let z = PLAN_C - overZ; z <= PLAN_D + overZ; z += 1) {
    const h = vaultY(z);
    const low = Math.min(h - 3, vaultY(z - 1) - 1, vaultY(z + 1) - 1);
    const isEave = z === PLAN_C - overZ || z === PLAN_D + overZ;
    for (let x = PLAN_A - overX; x <= PLAN_B + overX; x += 1) {
      const isRib = (x - PLAN_A) % 30 === 0 || x === PLAN_A - overX || x === PLAN_B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) {
          g.set(x, y, z, verdigris(x, y, z), MAT_METAL);
        } else if (isEave) {
          g.set(x, y, z, trimStone(x, y, z));
        } else if (((z - PLAN_C) >> 2) % 2 === 0) {
          g.set(x, y, z, agedVaultTile(x, y, z));
        } else {
          g.set(x, y, z, vaultStone(x, y, z));
        }
      }
    }
  }

  // Fill West & East semicircular gable walls cleanly up to barrel vault
  for (let z = PLAN_C; z <= PLAN_D; z += 1) {
    const h = vaultY(z) - 1;
    fillBox(g, PLAN_A, PLATE + 1, z, PLAN_A + WALL_T - 1, h, z, wallStone);
    fillBox(g, PLAN_B - WALL_T + 1, PLATE + 1, z, PLAN_B, h, z, wallStone);
  }

  // Raised Central Clerestory Monitor (+2 glassPanes -> 14 total)
  const monX0 = MID_X - 26;
  const monX1 = MID_X + 26;
  const monZ0 = MID_Z - 13;
  const monZ1 = MID_Z + 13;
  const monY0 = PLATE + 30;
  const monY1 = PLATE + 48;
  fillBox(g, monX0, monY0, monZ0, monX1, monY1, monZ1, trimStone);
  g.clearBox(monX0 + 5, monY0 + 3, monZ0 - 1, monX1 - 5, monY1 - 3, monZ1 + 1);
  fillBox(g, MID_X - 3, monY0 + 3, MID_Z - 3, MID_X + 3, monY0 + 10, MID_Z + 3, PAL.glowCyan, MAT_GLOW);
  fillBox(g, monX0 - 3, monY1 + 1, monZ0 - 3, monX1 + 3, monY1 + 4, monZ1 + 3, verdigris, MAT_METAL);
  // Finial mast base supporting the separate rotating crown weathervane
  fillBox(g, MID_X - 1, monY1 + 5, MID_Z - 1, MID_X + 1, 171, MID_Z + 1, crownGold, MAT_METAL);

  glassSpecs.push(
    {
      cellX: MID_X + 0.5,
      cellY: monY0 + 9.5,
      cellZ: monZ1 - 0.5,
      wCells: 38,
      hCells: 11,
      rot: [0, 0, 0],
      tint: 0xcbe8f0,
    },
    {
      cellX: MID_X + 0.5,
      cellY: monY0 + 9.5,
      cellZ: monZ0 + 0.5,
      wCells: 38,
      hCells: 11,
      rot: [0, +Math.PI.toFixed(6), 0],
      tint: 0xcbe8f0,
    },
  );

  // =========================================================================
  // 9. BRONZE NIGHT SCONCES (emissive_glow >= 2x2x2) & BANNER WALL BRACKETS
  // =========================================================================
  placeBronzeSconce(g, MID_X - 20, FLOOR1_TOP + 28, PLAN_D + 3, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, MID_X + 20, FLOOR1_TOP + 28, PLAN_D + 3, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_A + 41, FLOOR2_TOP + 23, PLAN_D + 3, bronze, verdigris, PAL.glowAmber);
  placeBronzeSconce(g, PLAN_B - 41, FLOOR2_TOP + 23, PLAN_D + 3, bronze, verdigris, PAL.glowAmber);
  placeBronzeSconce(g, MID_X, FLOOR2_TOP + 23, PLAN_C - 3, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_A - 3, FLOOR2_TOP + 23, MID_Z, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_B + 3, FLOOR2_TOP + 23, MID_Z, bronze, verdigris, PAL.glowCyan);

  // Solid iron banner brackets anchoring all 10 clothParts
  for (const bx of [PLAN_A + 41, PLAN_B - 41]) {
    fillBox(g, bx - 5, PLATE - 9, PLAN_D + 1, bx + 5, PLATE - 8, PLAN_D + 5, bronze, MAT_METAL);
    fillBox(g, bx - 5, PLATE - 9, PLAN_C - 5, bx + 5, PLATE - 8, PLAN_C - 1, bronze, MAT_METAL);
  }
  for (const bx of [MID_X - 23, MID_X + 23]) {
    fillBox(g, bx - 4, PLATE - 14, PLAN_D + 1, bx + 4, PLATE - 13, PLAN_D + 5, bronze, MAT_METAL);
  }
  for (const bz of [PLAN_C + 36, PLAN_D - 36]) {
    fillBox(g, PLAN_A - 5, PLATE - 9, bz - 5, PLAN_A - 1, PLATE - 8, bz + 5, bronze, MAT_METAL);
    fillBox(g, PLAN_B + 1, PLATE - 9, bz - 5, PLAN_B + 5, PLATE - 8, bz + 5, bronze, MAT_METAL);
  }

  // Final pass guaranteeing both doorways stay 100% clear
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 15, FLOOR1_TOP + 42, PLAN_D + 7);
  g.clearBox(144, FLOOR1_TOP, PLAN_C - 4, 162, FLOOR1_TOP + 36, PLAN_C + WALL_T + 2);
}

function sculptSluiceWheelGrid() {
  const wg = new VoxelCraftGrid(24, 24, 10, { voxelSizeMeters: VS });
  const bronze = paint('metal', PAL.bronze);
  const gold = paint('metal', PAL.crownGold);
  const cx = 12;
  const cy = 12;
  const cz = 4;
  for (let y = 2; y <= 22; y += 1) {
    for (let x = 2; x <= 22; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r >= 7.0 && r <= 9.2) {
        wg.set(x, y, cz, bronze(x, y, cz), MAT_METAL);
        wg.set(x, y, cz + 1, bronze(x, y, cz + 1), MAT_METAL);
      }
    }
  }
  fillBox(wg, 4, cy - 1, cz, 20, cy + 1, cz + 1, bronze, MAT_METAL);
  fillBox(wg, cx - 1, 4, cz, cx + 1, 20, cz + 1, bronze, MAT_METAL);
  fillBox(wg, cx - 3, cy - 3, cz - 1, cx + 3, cy + 3, cz + 2, gold, MAT_METAL);
  return wg;
}

function sculptCrownVaneGrid() {
  const vg = new VoxelCraftGrid(20, 14, 8, { voxelSizeMeters: VS });
  const gold = paint('metal', PAL.crownGold);
  const verdigris = paint('metal', PAL.verdigris);
  fillBox(vg, 9, 1, 3, 10, 11, 4, gold, MAT_METAL);
  fillBox(vg, 1, 5, 3, 18, 7, 4, gold, MAT_METAL);
  fillBox(vg, 14, 4, 3, 18, 8, 4, verdigris, MAT_METAL);
  fillBox(vg, 2, 3, 3, 5, 9, 4, gold, MAT_METAL);
  return vg;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sunken_crown_cistern_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 12546,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sunken_crown_cistern_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.0625,
          z: -0.2813,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.475,
      }),
      Object.freeze({
        id: "sunken_crown_cistern_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.2125,
          z: -1.975,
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
    id: "sunken_crown_cistern_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.0313,
      y: 1.3125,
      z: -0.2813,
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
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptComplex(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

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

  const clothRaw = [
    { gx: PLAN_A + 41, gy: PLATE - 9, gz: PLAN_D + 5, size: [0.76, 1.95], rot: [0, 0, 0], tint: PAL.bannerNavy, phase: 0.1 },
    { gx: PLAN_B - 41, gy: PLATE - 9, gz: PLAN_D + 5, size: [0.76, 1.95], rot: [0, 0, 0], tint: PAL.bannerNavy, phase: 0.9 },
    { gx: MID_X - 23, gy: PLATE - 14, gz: PLAN_D + 5, size: [0.64, 1.65], rot: [0, 0, 0], tint: PAL.bannerGold, phase: 0.5 },
    { gx: MID_X + 23, gy: PLATE - 14, gz: PLAN_D + 5, size: [0.64, 1.65], rot: [0, 0, 0], tint: PAL.bannerGold, phase: 1.4 },
    { gx: PLAN_A + 41, gy: PLATE - 9, gz: PLAN_C - 5, size: [0.76, 1.85], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerNavy, phase: 0.3 },
    { gx: PLAN_B - 41, gy: PLATE - 9, gz: PLAN_C - 5, size: [0.76, 1.85], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerNavy, phase: 1.2 },
    { gx: PLAN_A - 5, gy: PLATE - 9, gz: PLAN_C + 36, size: [0.72, 1.80], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.canvasCream, phase: 0.6 },
    { gx: PLAN_A - 5, gy: PLATE - 9, gz: PLAN_D - 36, size: [0.72, 1.80], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.bannerGold, phase: 1.5 },
    { gx: PLAN_B + 5, gy: PLATE - 9, gz: PLAN_C + 36, size: [0.72, 1.80], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.bannerGold, phase: 0.8 },
    { gx: PLAN_B + 5, gy: PLATE - 9, gz: PLAN_D - 36, size: [0.72, 1.80], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.canvasCream, phase: 2.0 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.12,
        phase: cp.phase,
      }),
    ),
  );

  const builtWaterLayout = createWaterLayout(mapper.toX, mapper.toZ);

  const sluicePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(41), mapper.toZ(40.5)]);
  const vanePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(174), mapper.toZ(MID_Z + 0.5)]);
  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: sluicePivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
  ]);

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

  const sluiceChild = buildLocalKineticChild(SLUICE_WHEEL_NODE, sculptSluiceWheelGrid(), sluicePivot, lodLevel);
  const vaneChild = buildLocalKineticChild(CROWN_VANE_NODE, sculptCrownVaneGrid(), vanePivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(sluiceChild, vaneChild);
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,11,10.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":4.3,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
