/**
 * @file src/content/packs/labyrinth_structures/p4s2_sunken_crown_cistern_ward.js
 * Phase 4 (Wave P4B01 Seat neon03) Complex Building Upgrade:
 * `c1_lab_enclave_sunken_crown_cistern_ward` - Sunken-Crown Remnant Wardens Karst Cistern Ward
 * (沉冠遗民古蓄水池守望聚落).
 *
 * Architectural & Engineering Guarantees:
 *  - Multi-wing 2-story Imperial subterranean cistern complex with plan setbacks:
 *    South crowned portico & stepped causeway, central sunken dry-carved cistern colonnade hall,
 *    North aqueduct sluice-gate wing, West eternal-hearth watch annex with continuous hollow flue,
 *    East relic barter & archive wing, and 2F wraparound hydrological overlook gallery + balcony.
 *  - Grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`) on both LOD0 and LOD1.
 *  - Continuous even-aligned 1:2 switchback stone staircase connecting 1F (0.80m) to 2F (4.00m)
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
  shadeColorHex,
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

// Exact grid lattice & even-aligned architectural datums
const VS = 0.08; // 0.08m voxel scale (12.5 cells/m)
const GRID_W = 160; // 12.80m X
const GRID_H = 148; // 11.84m Y
const GRID_D = 152; // 12.16m Z

// Main hall outer envelope (even-aligned for clean LOD1 2x downsampling)
const PLAN_A = 16;
const PLAN_B = 144;
const PLAN_C = 18;
const PLAN_D = 122;
const MID_X = 80;
const MID_Z = 70;
const WALL_T = 4;

// Outer complex footprint extremes (strictly occupied by plinth & wings -> exact tight bbox)
// X spans 6..154 (center = 80.5), Z spans 6..138 (center = 72.5), Y spans 0..140
const EXT_X0 = 6;
const EXT_X1 = 154;
const EXT_Z0 = 6;
const EXT_Z1 = 138;
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 80.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 72.5

// Vertical levels (all even-aligned, bufMinY === 0, groundOffsetY === 0)
const GRADE = 0;
const BASIN_FLOOR_Y = 2; // Solid basin floor y=0..2 -> top surface 0.24m
const FLOOR1_TOP = 10; // 1F colonnade gallery top y=10 -> 0.80m (0.56m above basin floor)
const BASIN_RIM_Y = 12; // Stone coping rim y=10..12 -> top 1.04m
const FLOOR2_SLAB_Y0 = 48;
const FLOOR2_SLAB_Y1 = 49;
const FLOOR2_TOP = 50; // 2F gallery floor top -> 4.00m (3.04m clear 1F ceiling)
const PLATE = 90; // 2F cornice plate -> 7.20m (3.20m clear 2F ceiling)

// Central sunken dry-carved cistern cavity (strictly inside colonnade)
const BASIN_X0 = 52;
const BASIN_X1 = 108;
const BASIN_Z0 = 44;
const BASIN_Z1 = 94;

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

const STORY1_M = +((FLOOR2_SLAB_Y0 - FLOOR1_TOP) * VS).toFixed(4); // 3.04m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.20m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(4), // 1.92m
    height: +(32 * VS).toFixed(4), // 2.56m
  }),
  doorBaseY: toStaticY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: PLAN_D,
    widthCells: 24,
    heightCells: 32,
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
  const px0 = toX(BASIN_X0 + 2);
  const px1 = toX(BASIN_X1 - 1);
  const pz0 = toZ(BASIN_Z0 + 2);
  const pz1 = toZ(BASIN_Z1 - 1);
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
        bottomY: 0.24,
        levelY: 0.72,
        rimY: 1.04,
        waveM: 0.03,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'north_aqueduct_sluice_cascade',
        kind: 'cascade',
        source: Object.freeze([toX(MID_X + 0.5), 1.60, toZ(BASIN_Z0 + 1.0)]),
        receiver: 'sunken_crown_cistern_pool',
        landingXZ: Object.freeze([toX(MID_X + 0.5), toZ(BASIN_Z0 + 7.5)]),
        widthM: 1.28,
        spanXZ: Object.freeze([1, 0]),
      }),
    ]),
  });
}

export const waterLayout = createWaterLayout(toStaticX, toStaticZ);

const SLUICE_PIVOT_STATIC = Object.freeze([
  toStaticX(MID_X + 0.5),
  toStaticY(32),
  toStaticZ(31.5),
]);

const VANE_PIVOT_STATIC = Object.freeze([
  toStaticX(MID_X + 0.5),
  toStaticY(136),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: 0, z: toStaticZ(EXT_Z1 + 3) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_D - 10) }) }),
    }),
    Object.freeze({
      id: 'northeast_service_postern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(120), y: 0, z: toStaticZ(EXT_Z0 - 2) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(120), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(120), y: toStaticY(FLOOR1_TOP), z: toStaticZ(PLAN_C + 10) }) }),
    }),
    Object.freeze({
      id: 'central_cistern_draw_well',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(BASIN_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(BASIN_RIM_Y), z: toStaticZ(BASIN_Z1 + 1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(BASIN_Z1 + 10) }) }),
    }),
    Object.freeze({
      id: 'north_bronze_sluice_actuator',
      part: SLUICE_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(37) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(32), z: toStaticZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(MID_X), y: toStaticY(FLOOR1_TOP), z: toStaticZ(39) }) }),
    }),
    Object.freeze({
      id: 'east_barter_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(128), y: toStaticY(FLOOR1_TOP), z: toStaticZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(134), y: toStaticY(FLOOR1_TOP + 10), z: toStaticZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(126), y: toStaticY(FLOOR1_TOP), z: toStaticZ(72) }) }),
    }),
    Object.freeze({
      id: 'east_supply_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(124), y: toStaticY(FLOOR2_TOP), z: toStaticZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(132), y: toStaticY(FLOOR2_TOP + 6), z: toStaticZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(122), y: toStaticY(FLOOR2_TOP), z: toStaticZ(74) }) }),
    }),
    Object.freeze({
      id: 'west_eternal_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(32), y: toStaticY(FLOOR1_TOP), z: toStaticZ(86) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(22), y: toStaticY(FLOOR1_TOP + 8), z: toStaticZ(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toStaticX(34), y: toStaticY(FLOOR1_TOP), z: toStaticZ(86) }) }),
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
      at: Object.freeze([toStaticX(120), toStaticY(FLOOR1_TOP), toStaticZ(PLAN_C)]),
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
      at: Object.freeze([toStaticX(MID_X), toStaticY(32), toStaticZ(31.5)]),
    }),
    Object.freeze({
      id: 'counter_east_barter',
      kind: 'counter',
      socket: 'east_barter_counter_socket',
      at: Object.freeze([toStaticX(134), toStaticY(FLOOR1_TOP + 10), toStaticZ(72)]),
    }),
    Object.freeze({
      id: 'storage_cistern_vault',
      kind: 'storage',
      socket: 'east_supply_vault_socket',
      slots: 16,
      accepts: Object.freeze(['water_flask', 'relic_rubbing', 'scroll', 'ration', 'lantern_oil']),
      at: Object.freeze([toStaticX(132), toStaticY(FLOOR2_TOP + 6), toStaticZ(74)]),
    }),
    Object.freeze({
      id: 'light_eternal_hearth',
      kind: 'light',
      socket: 'west_eternal_hearth_socket',
      at: Object.freeze([toStaticX(22), toStaticY(FLOOR1_TOP + 8), toStaticZ(86)]),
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
  waterLayout,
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
  fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, verdigrisFn, MAT_METAL);
  fillBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, glowHex, MAT_GLOW);
  fillBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, bronzeFn, MAT_METAL);
}

// Helper: recessed arched clerestory window along Z-wall
function carveWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, trimFn, wetFn, bronzeFn, verdigrisFn, glassSpecs, isLod1 } = opts;
  const zIn0 = dirZ > 0 ? zWall - WALL_T - 1 : zWall - 1;
  const zIn1 = dirZ > 0 ? zWall + 1 : zWall + WALL_T + 1;
  const zOut1 = zWall + dirZ;
  const springY = wy + height - 3;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 3; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 4) * (dy / 4)))));
    g.clearBox(wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Moulded limestone sill, corbels, jambs & verdigris drip hood
  fillBox(g, wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zWall + dirZ * 2, trimFn);
  fillBox(g, wx - halfW - 1, wy - 4, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, wetFn);
  fillBox(g, wx + halfW, wy - 4, zWall, wx + halfW + 1, wy - 3, zWall + dirZ * 2, wetFn);
  fillBox(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut1, trimFn);
  fillBox(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut1, trimFn);
  fillBox(g, wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zWall + dirZ * 3, trimFn);
  fillBox(g, wx - halfW - 3, wy + height + 3, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 3, verdigrisFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, wx, wy, zWall, wx, wy + height - 1, zWall, bronzeFn, MAT_METAL);
    fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zWall, bronzeFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zWall - dirZ * 1.2,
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
  const springY = wy + height - 3;

  g.clearBox(xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 3; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 4) * (dy / 4)))));
    g.clearBox(xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  fillBox(g, xWall, wy - 2, wz - halfD - 2, xWall + dirX * 2, wy - 1, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy - 4, wz - halfD - 1, xWall + dirX * 2, wy - 3, wz - halfD, wetFn);
  fillBox(g, xWall, wy - 4, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 1, wetFn);
  fillBox(g, xWall, wy, wz - halfD - 2, xOut1, springY + 1, wz - halfD - 1, trimFn);
  fillBox(g, xWall, wy, wz + halfD + 1, xOut1, springY + 1, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy + height + 1, wz - halfD - 2, xWall + dirX * 3, wy + height + 2, wz + halfD + 2, trimFn);
  fillBox(g, xWall, wy + height + 3, wz - halfD - 3, xWall + dirX * 3, wy + height + 3, wz + halfD + 3, verdigrisFn, MAT_METAL);

  if (!isLod1) {
    fillBox(g, xWall, wy, wz, xWall, wy + height - 1, wz, bronzeFn, MAT_METAL);
    fillBox(g, xWall, wy + Math.floor(height * 0.5), wz - halfD, xWall, wy + Math.floor(height * 0.5), wz + halfD, bronzeFn, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.2,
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
  // Measure tight center of subGrid mesh and recenter vertices strictly around (0, 0, 0)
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

  // =========================================================================
  // 1. GROUNDED IMPERIAL RESERVOIR PODIUM (y = 0..9) & DRY-CARVED SUNKEN CISTERN
  // =========================================================================
  // Outer plinth apron seated flush at y = 0 (EXT_X0..EXT_X1, EXT_Z0..EXT_Z1)
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 3, PLAN_D + 4, darkStone);
  fillBox(g, PLAN_A - 2, 4, PLAN_C - 2, PLAN_B + 2, FLOOR1_TOP - 2, PLAN_D + 2, wetStone);
  fillBox(g, PLAN_A - 3, FLOOR1_TOP - 1, PLAN_C - 3, PLAN_B + 3, FLOOR1_TOP - 1, PLAN_D + 3, trimStone);
  // Interior 1F flagstone gallery deck
  fillBox(g, PLAN_A, FLOOR1_TOP - 1, PLAN_C, PLAN_B, FLOOR1_TOP - 1, PLAN_D, flagstone);

  // Dry-carved central sunken cistern cavity (y = BASIN_FLOOR_Y + 1 .. FLOOR1_TOP + 6)
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, FLOOR1_TOP + 6, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 + 2, 0, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, darkStone);
  // Moulded limestone coping parapet rim around sunken cistern (y = FLOOR1_TOP .. BASIN_RIM_Y)
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z0 + 1, trimStone);
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z1 - 1, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, trimStone);
  fillBox(g, BASIN_X0, FLOOR1_TOP, BASIN_Z0, BASIN_X0 + 1, BASIN_RIM_Y, BASIN_Z1, trimStone);
  fillBox(g, BASIN_X1 - 1, FLOOR1_TOP, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, trimStone);

  // Dry-carved North aqueduct spillway channel from sluice gate into cistern
  g.clearBox(MID_X - 6, FLOOR1_TOP - 4, PLAN_C + 6, MID_X + 6, FLOOR1_TOP + 4, BASIN_Z0 + 2);
  fillBox(g, MID_X - 7, FLOOR1_TOP - 4, PLAN_C + 6, MID_X - 7, FLOOR1_TOP + 1, BASIN_Z0 + 1, trimStone);
  fillBox(g, MID_X + 7, FLOOR1_TOP - 4, PLAN_C + 6, MID_X + 7, FLOOR1_TOP + 1, BASIN_Z0 + 1, trimStone);

  // =========================================================================
  // 2. MULTI-WING COMPLEX SETBACKS: SOUTH PORTICO, NORTH SLUICE, WEST & EAST WINGS
  // =========================================================================
  // 2A. South Stepped Imperial Causeway & Crowned Sentinel Plinths (z = PLAN_D+1 .. EXT_Z1)
  fillBox(g, 58, 0, PLAN_D + 1, 102, FLOOR1_TOP - 1, PLAN_D + 8, wetStone);
  // 9 continuous wide exterior steps climbing from y=0 (z=138) to y=9 (z=123)
  for (let s = 0; s < 9; s += 1) {
    const sy = s + 1;
    const sz = EXT_Z1 - s * 2 + 1;
    fillBox(g, 62, 0, sz - 2, 98, sy, sz, s % 2 === 0 ? wetStone : trimStone);
  }
  // Flanking crowned sentinel cheek piers at South steps (grounded to y = 0, reaching EXT_Z1)
  fillBox(g, 56, 0, PLAN_D + 5, 61, FLOOR1_TOP + 8, EXT_Z1, trimStone);
  fillBox(g, 99, 0, PLAN_D + 5, 104, FLOOR1_TOP + 8, EXT_Z1, trimStone);
  // Sentinel night braziers (emissive_glow >= 2x2x2)
  for (const bx of [58, 101]) {
    fillBox(g, bx - 1, FLOOR1_TOP + 9, EXT_Z1 - 4, bx + 2, FLOOR1_TOP + 10, EXT_Z1 - 1, bronze, MAT_METAL);
    fillBox(g, bx, FLOOR1_TOP + 11, EXT_Z1 - 3, bx + 1, FLOOR1_TOP + 13, EXT_Z1 - 2, PAL.glowAmber, MAT_GLOW);
  }
  // South 2F Portico Terrace columns (grounded to podium) supporting 2F South overlook balcony
  for (const px of [60, 100]) {
    fillBox(g, px - 2, FLOOR1_TOP, PLAN_D + 5, px + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D + 8, trimStone);
    fillBox(g, px - 2, FLOOR2_SLAB_Y0 - 3, PLAN_D + 5, px + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D + 8, crownGold, MAT_METAL);
  }

  // 2B. North Sluice-Gate Aqueduct Wing (x = 62..98, z = EXT_Z0..PLAN_C-1, grounded to y = 0)
  fillBox(g, 62, 0, EXT_Z0, 98, FLOOR2_TOP + 8, PLAN_C - 1, wetStone);
  fillBox(g, 60, FLOOR2_TOP + 9, EXT_Z0, 100, FLOOR2_TOP + 11, PLAN_C, trimStone);
  fillBox(g, 61, FLOOR2_TOP + 12, EXT_Z0 + 1, 99, FLOOR2_TOP + 13, PLAN_C, verdigris, MAT_METAL);
  // Carve North aqueduct intake arch & install riveted bronze intake grille
  g.clearBox(72, FLOOR1_TOP - 4, EXT_Z0 - 1, 88, FLOOR1_TOP + 16, PLAN_C - 2);
  for (let gx = 74; gx <= 86; gx += 4) {
    fillBox(g, gx, FLOOR1_TOP - 5, EXT_Z0 + 1, gx, FLOOR1_TOP + 17, EXT_Z0 + 1, bronze, MAT_METAL);
  }
  // North-East exterior steps leading down from NE service postern (x = 112..126, z = EXT_Z0..PLAN_C-1)
  for (let s = 0; s < 9; s += 1) {
    const sy = s + 1;
    const sz = EXT_Z0 + s;
    fillBox(g, 112, 0, sz, 126, sy, PLAN_C - 1, s % 2 === 0 ? wetStone : trimStone);
  }

  // 2C. West Watch-Alcove & Hearth Annex (x = EXT_X0..PLAN_A-1, z = 54..92, grounded to y = 0)
  fillBox(g, EXT_X0, 0, 54, PLAN_A - 1, FLOOR2_SLAB_Y1, 92, wetStone);
  g.clearBox(EXT_X0 + 4, FLOOR1_TOP, 58, PLAN_A + 4, FLOOR2_SLAB_Y0 - 2, 88);
  // Stepped verdigris-bronze lean-to roof over West wing
  for (let dx = 0; dx < 10; dx += 1) {
    const ry = FLOOR2_SLAB_Y0 + Math.floor(dx * 0.7);
    fillBox(g, EXT_X0 + dx, ry, 53, EXT_X0 + dx, ry + 2, 93, dx % 3 === 0 ? verdigris : vaultStone, dx % 3 === 0 ? MAT_METAL : null);
  }
  // West Chimney Stack (continuous hollow flue rising cleanly to y = 136)
  fillBox(g, EXT_X0 + 1, 0, 78, EXT_X0 + 9, 134, 88, darkStone);
  fillBox(g, EXT_X0, 134, 77, EXT_X0 + 10, 136, 89, trimStone);
  g.clearBox(EXT_X0 + 3, FLOOR1_TOP + 8, 80, EXT_X0 + 7, 138, 86);
  // Eternal Warden Hearth mouth opening into West alcove + glowing embers
  g.clearBox(EXT_X0 + 4, FLOOR1_TOP, 80, PLAN_A + 2, FLOOR1_TOP + 12, 86);
  fillBox(g, EXT_X0 + 4, FLOOR1_TOP, 81, EXT_X0 + 7, FLOOR1_TOP + 3, 85, PAL.hearthEmber, MAT_GLOW);

  // 2D. East Barter & Archive Wing (x = PLAN_B+1..EXT_X1, z = 54..92, grounded to y = 0)
  fillBox(g, PLAN_B + 1, 0, 54, EXT_X1, FLOOR2_SLAB_Y1, 92, wetStone);
  g.clearBox(PLAN_B - 4, FLOOR1_TOP, 58, EXT_X1 - 4, FLOOR2_SLAB_Y0 - 2, 88);
  for (let dx = 0; dx < 10; dx += 1) {
    const ry = FLOOR2_SLAB_Y0 + Math.floor(dx * 0.7);
    fillBox(g, EXT_X1 - dx, ry, 53, EXT_X1 - dx, ry + 2, 93, dx % 3 === 0 ? verdigris : vaultStone, dx % 3 === 0 ? MAT_METAL : null);
  }

  // =========================================================================
  // 3. MAIN 2-STORY IMPERIAL LIMESTONE SHELL, STRINGCOURSES & STEPPED BUTTRESSES
  // =========================================================================
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE, PLAN_D, wallStone);
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_C + WALL_T - 1, wallStone);
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE, PLAN_D, wallStone);
  fillBox(g, PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_D, wallStone);

  // Re-clear West & East wing interior archways piercing main side walls (1F)
  g.clearBox(PLAN_A - 2, FLOOR1_TOP, 60, PLAN_A + WALL_T + 1, FLOOR1_TOP + 26, 86);
  g.clearBox(PLAN_B - WALL_T - 1, FLOOR1_TOP, 60, PLAN_B + 2, FLOOR1_TOP + 26, 86);

  // Projecting stone stringcourses & verdigris bronze frieze belts around all 4 facades
  for (const by of [FLOOR2_SLAB_Y0 - 1, PLATE - 3]) {
    const isFrieze = by === PLATE - 3;
    const colFn = isFrieze ? verdigris : trimStone;
    const mat = isFrieze ? MAT_METAL : null;
    fillBox(g, PLAN_A - 2, by, PLAN_D, PLAN_B + 2, by + 2, PLAN_D + 2, colFn, mat);
    fillBox(g, PLAN_A - 2, by, PLAN_C - 2, PLAN_B + 2, by + 2, PLAN_C, colFn, mat);
    fillBox(g, PLAN_A - 2, by, PLAN_C - 2, PLAN_A, by + 2, PLAN_D + 2, colFn, mat);
    fillBox(g, PLAN_B, by, PLAN_C - 2, PLAN_B + 2, by + 2, PLAN_D + 2, colFn, mat);
  }

  // Mossy subterranean water-stain accents along lower plinth corners
  if (!isLod1) {
    for (const [mx, mz] of [[PLAN_A - 2, PLAN_C - 2], [PLAN_B + 2, PLAN_C - 2], [PLAN_A - 2, PLAN_D + 2], [PLAN_B + 2, PLAN_D + 2]]) {
      fillBox(g, mx - 1, 2, mz - 1, mx + 1, 7, mz + 1, mossTrim);
    }
  }

  // Stepped imperial buttresses grounded to y = 0 on all 4 facades via ArchitecturalRelief
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  const stoneHex = PAL.limestoneTrim;
  const trimHex = PAL.wetLimestone;
  const jointHex = PAL.foundationStone;
  const crownHex = PAL.crownGold;

  for (const fx of [PLAN_A, PLAN_A + 32, PLAN_B - 32, PLAN_B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [PLAN_A, PLAN_A + 32, PLAN_B - 32, PLAN_B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [PLAN_C, PLAN_C + 28, PLAN_D - 28, PLAN_D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [PLAN_C, PLAN_C + 28, PLAN_D - 28, PLAN_D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // =========================================================================
  // 4. UNOBSTRUCTED CLEARBOX PORTALS (ZERO GLASS IN PASSAGES) & CROWNED ARCH
  // =========================================================================
  // Main South Crowned Entrance Portal (x = 68..92, y = 10..42, 1.92m x 2.56m)
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 12, FLOOR1_TOP + 32, PLAN_D + 6);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + 22,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: stoneHex,
    joint: jointHex,
    key: crownHex,
  });
  // Gilded Sunken Crown relief crest above South 2F balcony lintel
  fillBox(g, MID_X - 10, PLATE - 9, PLAN_D + 1, MID_X + 10, PLATE - 7, PLAN_D + 3, crownGold, MAT_METAL);
  for (const cx of [MID_X - 8, MID_X, MID_X + 8]) {
    fillBox(g, cx - 2, PLATE - 6, PLAN_D + 1, cx + 2, PLATE - 3, PLAN_D + 3, crownGold, MAT_METAL);
  }

  // North-East Service Postern Doorway (x = 114..124, y = 10..36, 0.88m..1.0m -> make 1.28m = 16 cells!)
  g.clearBox(112, FLOOR1_TOP, PLAN_C - 3, 126, FLOOR1_TOP + 28, PLAN_C + WALL_T + 2);
  fillBox(g, 110, FLOOR1_TOP, PLAN_C - 1, 111, FLOOR1_TOP + 29, PLAN_C + 1, trimStone);
  fillBox(g, 127, FLOOR1_TOP, PLAN_C - 1, 128, FLOOR1_TOP + 29, PLAN_C + 1, trimStone);
  fillBox(g, 110, FLOOR1_TOP + 29, PLAN_C - 2, 128, FLOOR1_TOP + 31, PLAN_C + 1, trimStone);

  // =========================================================================
  // 5. 2F GALLERY SLAB, ATRIUM VOID, BALCONY & CONTINUOUS 1:2 SWITCHBACK STAIR
  // =========================================================================
  fillBox(g, PLAN_A + WALL_T, FLOOR2_SLAB_Y0, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y1, PLAN_D - WALL_T, flagstone);
  // Central atrium void over sunken cistern (x = 54..106, z = 44..94)
  g.clearBox(54, FLOOR2_SLAB_Y0, 44, 106, FLOOR2_SLAB_Y1, 94);
  // 2F atrium stone balustrades framing the cistern overlook
  fillBox(g, 52, FLOOR2_TOP, 42, 108, FLOOR2_TOP + 8, 43, trimStone);
  fillBox(g, 52, FLOOR2_TOP, 95, 108, FLOOR2_TOP + 8, 96, trimStone);
  fillBox(g, 52, FLOOR2_TOP, 42, 53, FLOOR2_TOP + 8, 96, trimStone);
  fillBox(g, 107, FLOOR2_TOP, 42, 108, FLOOR2_TOP + 8, 96, trimStone);

  // 2F South Overlook Balcony (x = 58..102, z = PLAN_D+1..PLAN_D+9) + clearBox balcony door
  fillBox(g, 58, FLOOR2_SLAB_Y0, PLAN_D + 1, 102, FLOOR2_SLAB_Y1, PLAN_D + 9, trimStone);
  fillBox(g, 58, FLOOR2_TOP, PLAN_D + 8, 102, FLOOR2_TOP + 8, PLAN_D + 9, trimStone);
  fillBox(g, 58, FLOOR2_TOP, PLAN_D + 1, 59, FLOOR2_TOP + 8, PLAN_D + 9, trimStone);
  fillBox(g, 101, FLOOR2_TOP, PLAN_D + 1, 102, FLOOR2_TOP + 8, PLAN_D + 9, trimStone);
  // Carve 2F South Balcony Doorway (x = 70..90, y = 50..78, zero glass!)
  g.clearBox(70, FLOOR2_TOP, PLAN_D - WALL_T - 2, 90, FLOOR2_TOP + 28, PLAN_D + 4);
  fillBox(g, 68, FLOOR2_TOP, PLAN_D - 1, 69, FLOOR2_TOP + 29, PLAN_D + 1, trimStone);
  fillBox(g, 91, FLOOR2_TOP, PLAN_D - 1, 92, FLOOR2_TOP + 29, PLAN_D + 1, trimStone);
  fillBox(g, 68, FLOOR2_TOP + 29, PLAN_D - 1, 92, FLOOR2_TOP + 31, PLAN_D + 2, trimStone);

  // Continuous Even-Aligned 1:2 Switchback Stone Staircase in West Bay (x = 22..44, z = 22..72)
  // Clear stairwell opening in 2F slab (leaving z >= 72 uncut for smooth 2F exit!)
  g.clearBox(22, FLOOR2_SLAB_Y0, 22, 44, FLOOR2_SLAB_Y1, 71);
  // Flight 1 (West outer lane x=22..32): climbs North from z=71 (y=11) to z=32 (y=30)
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1_TOP + 1 + s;
    const sz1 = 71 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 22, FLOOR1_TOP, sz0, 32, sy, sz1, s % 2 === 0 ? wetStone : trimStone);
  }
  // Mid-Landing (x = 22..44, z = 22..31, y = 29..30, supported to 1F floor)
  fillBox(g, 22, FLOOR1_TOP, 22, 44, 30, 31, wetStone);
  fillBox(g, 22, 30, 22, 44, 30, 31, trimStone);
  // Flight 2 (East inner lane x=34..44): climbs South from z=32 (y=31) to z=71 (y=50)
  for (let s = 0; s < 20; s += 1) {
    const sy = 31 + s;
    const sz0 = 32 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 34, FLOOR1_TOP, sz0, 44, sy, sz1, s % 2 === 0 ? wetStone : trimStone);
  }
  // 2F stairwell guardrails seated on uncut 2F slab (keeping Flight 2 exit x=34..44, z=72 open)
  fillBox(g, 45, FLOOR2_TOP, 22, 46, FLOOR2_TOP + 8, 72, trimStone);
  fillBox(g, 22, FLOOR2_TOP, 72, 33, FLOOR2_TOP + 8, 73, trimStone);

  // =========================================================================
  // 6. INTERIOR COLONNADE, SLUICE GATE FRAME, GAUGE PILLAR & ENCLAVE FURNISHINGS
  // =========================================================================
  // 8 Full-Height Colonnade Pillars framing the sunken cistern & supporting 2F atrium
  for (const [cx, cz] of [
    [BASIN_X0 - 2, BASIN_Z0 - 2],
    [BASIN_X1 + 2, BASIN_Z0 - 2],
    [BASIN_X0 - 2, MID_Z],
    [BASIN_X1 + 2, MID_Z],
    [BASIN_X0 - 2, BASIN_Z1 + 2],
    [BASIN_X1 + 2, BASIN_Z1 + 2],
  ]) {
    fillBox(g, cx - 2, FLOOR1_TOP, cz - 2, cx + 2, FLOOR1_TOP + 4, cz + 2, trimStone);
    fillBox(g, cx - 1, FLOOR1_TOP + 5, cz - 1, cx + 1, PLATE - 5, cz + 1, wallStone);
    fillBox(g, cx - 2, PLATE - 4, cz - 2, cx + 2, PLATE - 1, cz + 2, crownGold, MAT_METAL);
  }

  // Hydrological Depth Gauge Pillar rising from sunken cistern floor
  fillBox(g, MID_X - 2, BASIN_FLOOR_Y, BASIN_Z0 + 8, MID_X + 2, FLOOR1_TOP + 22, BASIN_Z0 + 12, trimStone);
  for (let my = BASIN_FLOOR_Y + 4; my <= FLOOR1_TOP + 18; my += 5) {
    fillBox(g, MID_X - 3, my, BASIN_Z0 + 7, MID_X + 3, my, BASIN_Z0 + 13, bronze, MAT_METAL);
  }
  fillBox(g, MID_X - 1, FLOOR1_TOP + 23, BASIN_Z0 + 9, MID_X + 1, FLOOR1_TOP + 27, BASIN_Z0 + 11, crownGold, MAT_METAL);

  // North Interior Bronze Sluice Gate Frame & Vertical Screw-Spindle (wheel is separate kinetic child!)
  const slZ = 28;
  fillBox(g, MID_X - 9, FLOOR1_TOP - 2, slZ, MID_X + 9, FLOOR1_TOP + 14, slZ + 1, verdigris, MAT_METAL);
  fillBox(g, MID_X - 11, FLOOR1_TOP, slZ - 1, MID_X - 9, FLOOR1_TOP + 32, slZ + 2, bronze, MAT_METAL);
  fillBox(g, MID_X + 9, FLOOR1_TOP, slZ - 1, MID_X + 11, FLOOR1_TOP + 32, slZ + 2, bronze, MAT_METAL);
  fillBox(g, MID_X - 11, FLOOR1_TOP + 30, slZ - 1, MID_X + 11, FLOOR1_TOP + 33, slZ + 2, bronze, MAT_METAL);
  fillBox(g, MID_X - 1, FLOOR1_TOP + 15, slZ, MID_X + 1, FLOOR1_TOP + 38, slZ + 1, crownGold, MAT_METAL);

  if (!isLod1) {
    // East 1F Relic & Water Barter Counter (x = 132..144, z = 62..82)
    fillBox(g, 134, FLOOR1_TOP, 62, 142, FLOOR1_TOP + 9, 82, timberDark);
    fillBox(g, 133, FLOOR1_TOP + 10, 61, 143, FLOOR1_TOP + 11, 83, trimStone);
    // Warm lantern resting flush on barter counter (y = FLOOR1_TOP + 12)
    fillBox(g, 137, FLOOR1_TOP + 12, 71, 139, FLOOR1_TOP + 14, 73, PAL.glowAmber, MAT_GLOW);

    // West 1F Warden Rest Bunk inside West Alcove (x = 10..20, z = 60..74)
    fillBox(g, 10, FLOOR1_TOP, 60, 20, FLOOR1_TOP + 4, 74, timberMid);
    fillBox(g, 11, FLOOR1_TOP + 5, 61, 19, FLOOR1_TOP + 6, 73, PAL.parchment);

    // 2F East Archive Scriptorium Shelves & 16-Slot Supply Chest (x = 126..138, z = 54..90)
    fillBox(g, 134, FLOOR2_TOP, 54, 139, FLOOR2_TOP + 22, 66, timberDark);
    fillBox(g, 134, FLOOR2_TOP, 82, 139, FLOOR2_TOP + 22, 94, timberDark);
    for (const sy of [FLOOR2_TOP + 5, FLOOR2_TOP + 12, FLOOR2_TOP + 18]) {
      fillBox(g, 133, sy, 56, 134, sy + 2, 64, PAL.parchment);
      fillBox(g, 133, sy, 84, 134, sy + 2, 92, PAL.parchment);
    }
    // 16-slot vaulted supply chest (x = 130..138, z = 70..78)
    fillBox(g, 130, FLOOR2_TOP, 70, 138, FLOOR2_TOP + 7, 78, timberDark);
    fillBox(g, 130, FLOOR2_TOP + 4, 70, 138, FLOOR2_TOP + 5, 78, bronze, MAT_METAL);
  }

  // =========================================================================
  // 7. RECESSED ARCHED CLERESTORY WINDOWS ACROSS ALL 4 FACADES (14 glassPanes)
  // =========================================================================
  const wOpts = { trimFn: trimStone, wetFn: wetStone, bronzeFn: bronze, verdigrisFn: verdigris, glassSpecs, isLod1 };
  // South facade (2 on 1F flanking portal + 2 on 2F flanking balcony)
  for (const wx of [PLAN_A + 16, PLAN_B - 16]) {
    carveWindowZ(g, { ...wOpts, zWall: PLAN_D, wx, wy: FLOOR1_TOP + 12, dirZ: 1, halfW: 6, height: 16 });
    carveWindowZ(g, { ...wOpts, zWall: PLAN_D, wx, wy: FLOOR2_TOP + 12, dirZ: 1, halfW: 6, height: 16 });
  }
  // North facade (2 on 2F)
  for (const wx of [PLAN_A + 16, PLAN_B - 16]) {
    carveWindowZ(g, { ...wOpts, zWall: PLAN_C, wx, wy: FLOOR2_TOP + 12, dirZ: -1, halfW: 6, height: 16 });
  }
  // West facade (3 on 2F clear of West wing roof)
  for (const wz of [PLAN_C + 14, MID_Z, PLAN_D - 14]) {
    carveWindowX(g, { ...wOpts, xWall: PLAN_A, wy: FLOOR2_TOP + 12, wz, dirX: -1, halfD: 6, height: 16 });
  }
  // East facade (3 on 2F clear of East wing roof)
  for (const wz of [PLAN_C + 14, MID_Z, PLAN_D - 14]) {
    carveWindowX(g, { ...wOpts, xWall: PLAN_B, wy: FLOOR2_TOP + 12, wz, dirX: 1, halfD: 6, height: 16 });
  }

  // =========================================================================
  // 8. SOLID IMPERIAL BARREL-VAULT ROOF & CLERESTORY LANTERN MONITOR
  // =========================================================================
  const overX = 5;
  const overZ = 5;
  const vaultRise = 28;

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
      const isRib = (x - PLAN_A) % 24 === 0 || x === PLAN_A - overX || x === PLAN_B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) {
          g.set(x, y, z, verdigris(x, y, z), MAT_METAL);
        } else if (isEave) {
          g.set(x, y, z, trimStone(x, y, z));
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
  const monX0 = MID_X - 20;
  const monX1 = MID_X + 20;
  const monZ0 = MID_Z - 10;
  const monZ1 = MID_Z + 10;
  const monY0 = PLATE + 24;
  const monY1 = PLATE + 38;
  fillBox(g, monX0, monY0, monZ0, monX1, monY1, monZ1, trimStone);
  g.clearBox(monX0 + 4, monY0 + 2, monZ0 - 1, monX1 - 4, monY1 - 2, monZ1 + 1);
  // Warm interior lantern core inside monitor (emissive_glow >= 2x2x2)
  fillBox(g, MID_X - 2, monY0 + 2, MID_Z - 2, MID_X + 2, monY0 + 8, MID_Z + 2, PAL.glowCyan, MAT_GLOW);
  fillBox(g, monX0 - 2, monY1 + 1, monZ0 - 2, monX1 + 2, monY1 + 3, monZ1 + 2, verdigris, MAT_METAL);
  // Finial mast base supporting the separate rotating crown weathervane
  fillBox(g, MID_X - 1, monY1 + 4, MID_Z - 1, MID_X + 1, 134, MID_Z + 1, crownGold, MAT_METAL);

  glassSpecs.push(
    {
      cellX: MID_X + 0.5,
      cellY: monY0 + 7.5,
      cellZ: monZ1 - 0.5,
      wCells: 30,
      hCells: 9,
      rot: [0, 0, 0],
      tint: 0xcbe8f0,
    },
    {
      cellX: MID_X + 0.5,
      cellY: monY0 + 7.5,
      cellZ: monZ0 + 0.5,
      wCells: 30,
      hCells: 9,
      rot: [0, +Math.PI.toFixed(6), 0],
      tint: 0xcbe8f0,
    },
  );

  // =========================================================================
  // 9. BRONZE NIGHT SCONCES (emissive_glow >= 2x2x2) & BANNER WALL BRACKETS
  // =========================================================================
  placeBronzeSconce(g, MID_X - 16, FLOOR1_TOP + 22, PLAN_D + 2, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, MID_X + 16, FLOOR1_TOP + 22, PLAN_D + 2, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_A + 32, FLOOR2_TOP + 18, PLAN_D + 2, bronze, verdigris, PAL.glowAmber);
  placeBronzeSconce(g, PLAN_B - 32, FLOOR2_TOP + 18, PLAN_D + 2, bronze, verdigris, PAL.glowAmber);
  placeBronzeSconce(g, MID_X, FLOOR2_TOP + 18, PLAN_C - 2, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_A - 2, FLOOR2_TOP + 18, MID_Z, bronze, verdigris, PAL.glowCyan);
  placeBronzeSconce(g, PLAN_B + 2, FLOOR2_TOP + 18, MID_Z, bronze, verdigris, PAL.glowCyan);

  // Solid iron banner brackets anchoring all 10 clothParts
  for (const bx of [PLAN_A + 32, PLAN_B - 32]) {
    fillBox(g, bx - 4, PLATE - 7, PLAN_D + 1, bx + 4, PLATE - 6, PLAN_D + 4, bronze, MAT_METAL);
    fillBox(g, bx - 4, PLATE - 7, PLAN_C - 4, bx + 4, PLATE - 6, PLAN_C - 1, bronze, MAT_METAL);
  }
  for (const bx of [MID_X - 18, MID_X + 18]) {
    fillBox(g, bx - 3, PLATE - 11, PLAN_D + 1, bx + 3, PLATE - 10, PLAN_D + 4, bronze, MAT_METAL);
  }
  for (const bz of [PLAN_C + 28, PLAN_D - 28]) {
    fillBox(g, PLAN_A - 4, PLATE - 7, bz - 4, PLAN_A - 1, PLATE - 6, bz + 4, bronze, MAT_METAL);
    fillBox(g, PLAN_B + 1, PLATE - 7, bz - 4, PLAN_B + 4, PLATE - 6, bz + 4, bronze, MAT_METAL);
  }

  // Final pass guaranteeing both doorways stay 100% clear
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 12, FLOOR1_TOP + 32, PLAN_D + 6);
  g.clearBox(112, FLOOR1_TOP, PLAN_C - 3, 126, FLOOR1_TOP + 28, PLAN_C + WALL_T + 2);
}

function sculptSluiceWheelGrid() {
  const wg = new VoxelCraftGrid(18, 18, 8, { voxelSizeMeters: VS });
  const bronze = paint('metal', PAL.bronze);
  const gold = paint('metal', PAL.crownGold);
  const cx = 9;
  const cy = 9;
  const cz = 4;
  // Rim ring (radius 6..7)
  for (let y = 1; y <= 16; y += 1) {
    for (let x = 1; x <= 16; x += 1) {
      const r = Math.hypot(x - cx, y - cy);
      if (r >= 5.5 && r <= 7.2) {
        wg.set(x, y, cz, bronze(x, y, cz), MAT_METAL);
        wg.set(x, y, cz + 1, bronze(x, y, cz + 1), MAT_METAL);
      }
    }
  }
  // Cross spokes & central hub
  fillBox(wg, 3, cy - 1, cz, 15, cy + 1, cz + 1, bronze, MAT_METAL);
  fillBox(wg, cx - 1, 3, cz, cx + 1, 15, cz + 1, bronze, MAT_METAL);
  fillBox(wg, cx - 2, cy - 2, cz - 1, cx + 2, cy + 2, cz + 2, gold, MAT_METAL);
  return wg;
}

function sculptCrownVaneGrid() {
  const vg = new VoxelCraftGrid(16, 10, 6, { voxelSizeMeters: VS });
  const gold = paint('metal', PAL.crownGold);
  const verdigris = paint('metal', PAL.verdigris);
  // Central spindle & Sunken-Crown arrow bar
  fillBox(vg, 7, 1, 2, 8, 8, 3, gold, MAT_METAL);
  fillBox(vg, 1, 4, 2, 14, 5, 3, gold, MAT_METAL);
  fillBox(vg, 11, 3, 2, 14, 6, 3, verdigris, MAT_METAL);
  fillBox(vg, 2, 2, 2, 4, 7, 3, gold, MAT_METAL);
  return vg;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];
  sculptComplex(g, glassSpecs, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  // Align all overlays & movable children strictly to the actual non-empty tight bounding box center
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
    { gx: PLAN_A + 32, gy: PLATE - 7, gz: PLAN_D + 4, size: [0.76, 1.95], rot: [0, 0, 0], tint: PAL.bannerNavy, phase: 0.1 },
    { gx: PLAN_B - 32, gy: PLATE - 7, gz: PLAN_D + 4, size: [0.76, 1.95], rot: [0, 0, 0], tint: PAL.bannerNavy, phase: 0.9 },
    { gx: MID_X - 18, gy: PLATE - 11, gz: PLAN_D + 4, size: [0.64, 1.65], rot: [0, 0, 0], tint: PAL.bannerGold, phase: 0.5 },
    { gx: MID_X + 18, gy: PLATE - 11, gz: PLAN_D + 4, size: [0.64, 1.65], rot: [0, 0, 0], tint: PAL.bannerGold, phase: 1.4 },
    { gx: PLAN_A + 32, gy: PLATE - 7, gz: PLAN_C - 4, size: [0.76, 1.85], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerNavy, phase: 0.3 },
    { gx: PLAN_B - 32, gy: PLATE - 7, gz: PLAN_C - 4, size: [0.76, 1.85], rot: [0, +Math.PI.toFixed(6), 0], tint: PAL.bannerNavy, phase: 1.2 },
    { gx: PLAN_A - 4, gy: PLATE - 7, gz: PLAN_C + 28, size: [0.72, 1.80], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.canvasCream, phase: 0.6 },
    { gx: PLAN_A - 4, gy: PLATE - 7, gz: PLAN_D - 28, size: [0.72, 1.80], rot: [0, -(Math.PI * 0.5).toFixed(6), 0], tint: PAL.bannerGold, phase: 1.5 },
    { gx: PLAN_B + 4, gy: PLATE - 7, gz: PLAN_C + 28, size: [0.72, 1.80], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.bannerGold, phase: 0.8 },
    { gx: PLAN_B + 4, gy: PLATE - 7, gz: PLAN_D - 28, size: [0.72, 1.80], rot: [0, +(Math.PI * 0.5).toFixed(6), 0], tint: PAL.canvasCream, phase: 2.0 },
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

  const sluicePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(32), mapper.toZ(31.5)]);
  const vanePivot = Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(136), mapper.toZ(MID_Z + 0.5)]);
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
    waterLayout: builtWaterLayout,
  });

  // Tag root buffers with buf.name = buf.materialKey
  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  // Attach the 2 real separable movable child submeshes (strictly local vertices -> ZERO double offset)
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
  handle.waterLayout = builtWaterLayout;
  return handle;
}
