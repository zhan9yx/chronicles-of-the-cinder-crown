/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_quarry_t3.js
 * Unified Single Gold Version (Batch L2-Arch #34) — Territory Stone Quarry & Master Masonry Compound Tier 3:
 * `c7_town_quarry_t3` (采石石匠坊三阶 / Master Ashlar Masonry Compound T3).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `silk`,
 *   `emissive_lamp`).
 * - Preserves grounded dressed-granite podium (`minY = 0`), fully grounded North & South hauling ramps,
 *   stepped granite buttresses with bronze medallions, drive-through semicircular hauling archways,
 *   twin-arm riveted-iron overhead bridge gantry, West gear-driven stone-saw pavilion with dry closed-shell
 *   stone cooling trough (`fluidContainers` + `fluidSources`, ZERO static water voxels), East chisel-tempering
 *   forge with true hollow through-flue iron-banded granite chimney, solid interior stair to 2F drafting
 *   gallery, and raised 3rd-tier basilica sculpture clerestory lantern (`0` occluded glass panes).
 * - 4 separable canonical-material kinetic child groups (`quarry_main_gate_leaf`, `quarry_gantry_hoist`,
 *   `quarry_saw_wheel`, `quarry_chisel_chest`) with valid `SurfaceSpec` modes and exact
 *   `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero floating/dropped/shifted/declipped cloth (`0.00` vox pin gap on forged-iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, saw-pavilion dust valances tagged `kind: 'awning'`, RGB tint `<= 0xf0`).
 * - Reconciled 5-socket `interactionSockets` + `atomicSpec.ports`, `storageProfile.slots === 20`,
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_quarry_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16;
const ORIGIN_Y = 0;

const DIM_X = 208;
const DIM_Y = 196;
const DIM_Z = 152;

const CX = 104;
const CZ = 76;

const PLAN_A = 22;
const PLAN_B = 186;
const PLAN_C = 28;
const PLAN_D = 124;

const FLOOR1_Y = 20;
const FLOOR2_Y = 74;
const PLATE = 116;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const MAIN_GATE_NODE = 'quarry_main_gate_leaf';
const GANTRY_HOIST_NODE = 'quarry_gantry_hoist';
const SAW_WHEEL_NODE = 'quarry_saw_wheel';
const CHISEL_CHEST_NODE = 'quarry_chisel_chest';

// Nominal occupied center: X = 20..186 (cx = 103.5), Z = 17..135 (cz = 76.5), Y = 0..190
const NOMINAL_CX = 103.5;
const NOMINAL_CZ = 76.5;

const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (gx, cx = NOMINAL_CX) => r4((gx - cx) * VS);
const toWorldY = (gy) => r4(gy * VS);
const toWorldZ = (gz, cz = NOMINAL_CZ) => r4((gz - cz) * VS);

const F1_M = toWorldY(FLOOR1_Y);
const F2_M = toWorldY(FLOOR2_Y);
const PLATE_M = toWorldY(PLATE);

const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS);

// Dry-masonry stone-saw cooling & polishing trough (strictly ZERO static water voxels)
const COOLING_WATER_BASIN = Object.freeze({
  id: 'stone_saw_cooling_trough',
  kind: 'masonry_cooling_trough',
  shape: 'box',
  center: Object.freeze({ x: toWorldX(36.5), z: toWorldZ(92.5) }),
  floorY: toWorldY(23),
  rimY: toWorldY(30),
  waterLevelY: toWorldY(28.5),
  bounds: Object.freeze({
    min: Object.freeze({ x: toWorldX(30), y: toWorldY(23), z: toWorldZ(82) }),
    max: Object.freeze({ x: toWorldX(43), y: toWorldY(30), z: toWorldZ(103) }),
  }),
  spouts: Object.freeze([
    Object.freeze({ id: 'cooling_feed_pipe_w', x: toWorldX(29), y: toWorldY(32), z: toWorldZ(92), dir: Object.freeze([1, -0.4, 0]) }),
  ]),
  nozzles: Object.freeze([]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'stone_saw_cooling_trough',
    kind: 'masonry_cooling_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: toWorldY(30),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'stone_saw_cooling_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(36.5), y: toWorldY(30), z: toWorldZ(92.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.38,
      }),
      Object.freeze({
        id: 'stone_saw_cooling_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(29.5), y: toWorldY(32), z: toWorldZ(92.5) }),
        normal: Object.freeze({ x: 0.9, y: -0.44, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'stone_saw_cooling_trough_source',
    kind: 'spout_inlet',
    containerId: 'stone_saw_cooling_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: toWorldX(29.5), y: toWorldY(32), z: toWorldZ(92.5) }),
    normal: Object.freeze({ x: 0.9, y: -0.44, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.4375,
  depthM: 7.4375,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'grand_stone_hauling_arch_and_overhead_gantry_facade',
      planeCoordM: 3.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_stone_hauling_arch_and_gantry_facade',
      planeCoordM: -3.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_gear_saw_pavilion_and_cooling_trough_wing',
      planeCoordM: -5.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.4375,
      flushFace: false,
      cornerType: 'saw_shed_colonnade',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_chisel_tempering_forge_and_granite_chimney_wing',
      planeCoordM: 5.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.4375,
      flushFace: false,
      cornerType: 'chimney_breast_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_quarry_arch',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(41 * VS),
      clearHeightM: r4(48 * VS),
      localPos: Object.freeze([toWorldX(CX), F1_M, toWorldZ(118)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.2188, -3.7188]),
    Object.freeze([5.2188, -3.7188]),
    Object.freeze([5.2188, 3.7188]),
    Object.freeze([-5.2188, 3.7188]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'dressed_granite_podium' }),
    Object.freeze({ zone: 'main_wall', materialKey: MAT_ASHLAR, surfaceKit: 'master_granite_ashlar' }),
    Object.freeze({ zone: 'trim', materialKey: MAT_ASHLAR, surfaceKit: 'carved_marble_cornices' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'steep_blue_slate_roof' }),
    Object.freeze({ zone: 'clerestory_cap', materialKey: MAT_BRASS, surfaceKit: 'patinated_copper_ridge' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_gantry_hoist', kind: 'bridge_gantry', side: 'front', localPos: Object.freeze([toWorldX(CX), toWorldY(94), toWorldZ(131)]) }),
    Object.freeze({ id: 'fix_saw_flywheel', kind: 'saw_wheel', side: 'left', localPos: Object.freeze([toWorldX(26), toWorldY(40), toWorldZ(58)]) }),
    Object.freeze({ id: 'fix_cooling_trough', kind: 'fluid_container', side: 'left', localPos: Object.freeze([toWorldX(36.5), toWorldY(30), toWorldZ(92.5)]) }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_quarry_arch',
    kind: 'door',
    position: Object.freeze({ x: toWorldX(CX), y: F1_M, z: toWorldZ(118) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F1_M, z: toWorldZ(132) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F1_M, z: toWorldZ(118) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F1_M, z: toWorldZ(108) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_stone_saw',
    kind: 'station',
    position: Object.freeze({ x: toWorldX(36), y: F1_M, z: toWorldZ(58) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(22), y: F1_M, z: toWorldZ(58) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(28), y: F1_M, z: toWorldZ(58) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(20), y: F1_M, z: toWorldZ(58) }) }),
    facingDeg: 90,
  }),
  Object.freeze({
    id: 'sock_gantry_winch',
    kind: 'control',
    position: Object.freeze({ x: toWorldX(CX), y: F2_M, z: toWorldZ(112) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F2_M, z: toWorldZ(102) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F2_M, z: toWorldZ(110) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(CX), y: F2_M, z: toWorldZ(100) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_chisel_chest',
    kind: 'storage',
    position: Object.freeze({ x: toWorldX(74), y: F2_M, z: toWorldZ(59) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(84), y: F2_M, z: toWorldZ(59) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(80), y: F2_M, z: toWorldZ(59) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(86), y: F2_M, z: toWorldZ(59) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_cooling_trough',
    kind: 'water',
    position: Object.freeze({ x: toWorldX(36), y: F1_M, z: toWorldZ(92) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(22), y: F1_M, z: toWorldZ(92) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(28), y: F1_M, z: toWorldZ(92) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(20), y: F1_M, z: toWorldZ(92) }) }),
    facingDeg: 90,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_quarry_t3',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'mason_chisel_and_stone_vault',
    slots: 20,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_GATE_NODE,
    node: MAIN_GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(84), F1_M, toWorldZ(114)]),
    amplitude: 1.48,
    speed: 1.5,
  }),
  Object.freeze({
    id: GANTRY_HOIST_NODE,
    node: GANTRY_HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(CX + 0.5), toWorldY(94), toWorldZ(131.5)]),
    amplitude: 0.08,
    speed: 1.1,
    phase: 0.0,
  }),
  Object.freeze({
    id: SAW_WHEEL_NODE,
    node: SAW_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(26), toWorldY(40.5), toWorldZ(58.5)]),
    speed: 0.9,
  }),
  Object.freeze({
    id: CHISEL_CHEST_NODE,
    node: CHISEL_CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(74), toWorldY(FLOOR2_Y + 9), toWorldZ(54)]),
    amplitude: 1.2,
    speed: 1.45,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_hauling_arch',
      kind: 'door',
      socket: 'sock_quarry_arch',
      node: MAIN_GATE_NODE,
      at: Object.freeze([toWorldX(CX), toWorldY(FLOOR1_Y + 18), toWorldZ(118)]),
    }),
    Object.freeze({
      id: 'quarry_saw_station',
      kind: 'station',
      socket: 'sock_stone_saw',
      node: SAW_WHEEL_NODE,
      domain: 'stone_masonry',
      at: Object.freeze([toWorldX(36), toWorldY(FLOOR1_Y + 12), toWorldZ(58)]),
    }),
    Object.freeze({
      id: 'quarry_gantry_control',
      kind: 'control',
      socket: 'sock_gantry_winch',
      node: GANTRY_HOIST_NODE,
      at: Object.freeze([toWorldX(CX), toWorldY(FLOOR2_Y + 16), toWorldZ(112)]),
    }),
    Object.freeze({
      id: 'quarry_chisel_storage',
      kind: 'storage',
      socket: 'sock_chisel_chest',
      node: CHISEL_CHEST_NODE,
      accepts: Object.freeze(['granite_block', 'marble_slab', 'mason_chisel', 'blueprint']),
      slots: 20,
      at: Object.freeze([toWorldX(74), toWorldY(FLOOR2_Y + 8), toWorldZ(59)]),
    }),
    Object.freeze({
      id: 'quarry_cooling_water',
      kind: 'water',
      socket: 'sock_cooling_trough',
      at: Object.freeze([toWorldX(36.5), toWorldY(30), toWorldZ(92.5)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  buildingRole: 'territory_quarry_t3',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  name: '采石石匠坊三阶',
  nameEn: 'Master Ashlar Masonry Compound (Tier 3)',
  districtId: 'territory_town_mason_quarter',
  paletteKey: 'quarry_granite_iron_slate',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 41 / 16,
  doorH: 48 / 16,
  waterBasin: COOLING_WATER_BASIN,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_stone_hauling_arch', side: 'front', x: toWorldX(CX), y: F1_M, z: toWorldZ(118), clearWidthM: r4(41 * VS), clearHeightM: r4(48 * VS) }),
    Object.freeze({ id: 'north_stone_hauling_arch', side: 'rear', x: toWorldX(CX), y: F1_M, z: toWorldZ(34), clearWidthM: r4(41 * VS), clearHeightM: r4(48 * VS) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_stone_cutting_hall',
      name: '一层挑高切石大厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toWorldY(72),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toWorldX(50), y: F1_M, z: toWorldZ(38) }),
        max: Object.freeze({ x: toWorldX(158), y: toWorldY(72), z: toWorldZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'west_gear_saw_and_cooling_bay',
      name: '西翼齿轮切石与水磨槽坊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toWorldY(64),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toWorldX(24), y: F1_M, z: toWorldZ(44) }),
        max: Object.freeze({ x: toWorldX(48), y: toWorldY(64), z: toWorldZ(108) }),
      }),
    }),
    Object.freeze({
      id: 'upper_drafting_sculpture_gallery',
      name: '二层石雕制图回廊',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toWorldX(50), y: F2_M, z: toWorldZ(38) }),
        max: Object.freeze({ x: toWorldX(158), y: PLATE_M, z: toWorldZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'attic_clerestory_sculpture_loft',
      name: '三层采光石雕展廊',
      floor: 2,
      floorY: PLATE_M,
      ceilingY: toWorldY(156),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toWorldX(70), y: PLATE_M, z: toWorldZ(56) }),
        max: Object.freeze({ x: toWorldX(138), y: toWorldY(156), z: toWorldZ(96) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'cutting_hall_to_drafting_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toWorldX(60), y: F1_M, z: toWorldZ(98) }),
      end: Object.freeze({ x: toWorldX(60), y: F2_M, z: toWorldZ(48) }),
      widthM: r4(12 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_chisel_tempering_forge', role: 'forge', floor: 0, x: toWorldX(152), y: F1_M, z: toWorldZ(76) }),
    Object.freeze({ id: 'central_carving_trestle', role: 'workbench', floor: 0, x: toWorldX(134), y: F1_M, z: toWorldZ(76) }),
    Object.freeze({ id: 'upper_mason_drafting_desk', role: 'desk', floor: 1, x: toWorldX(136), y: F2_M, z: toWorldZ(76) }),
  ]),
  waterBasins: Object.freeze([COOLING_WATER_BASIN]),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function makePalette() {
  return {
    foundDarkXY: orthoPaint('ashlar', 0x454a52, 'xy', { courseH: 8, blockW: 16 }),
    foundDarkZY: orthoPaint('ashlar', 0x454a52, 'zy', { courseH: 8, blockW: 16 }),
    foundDarkFlat: 0x454a52,
    foundMidXY: orthoPaint('ashlar', 0x5c626b, 'xy', { courseH: 8, blockW: 16 }),
    foundMidZY: orthoPaint('ashlar', 0x5c626b, 'zy', { courseH: 8, blockW: 16 }),
    foundLightXZ: orthoPaint('ashlar', 0x767d87, 'xz', { blockW: 10, blockD: 10 }),
    graniteLowerXY: orthoPaint('ashlar', 0x828994, 'xy', { courseH: 8, blockW: 16 }),
    graniteLowerZY: orthoPaint('ashlar', 0x828994, 'zy', { courseH: 8, blockW: 16 }),
    graniteUpperXY: orthoPaint('ashlar', 0x979da6, 'xy', { courseH: 8, blockW: 16 }),
    graniteUpperZY: orthoPaint('ashlar', 0x979da6, 'zy', { courseH: 8, blockW: 16 }),
    graniteCXY: orthoPaint('ashlar', 0xb0b6bf, 'xy', { courseH: 8, blockW: 14 }),
    graniteCZY: orthoPaint('ashlar', 0xb0b6bf, 'zy', { courseH: 8, blockW: 14 }),
    graniteCFlat: 0xb0b6bf,
    marbleLight: orthoPaint('ashlar', 0xe2e0d8, 'xy', { courseH: 8, blockW: 14 }),
    marbleLightFlat: 0xe2e0d8,
    marbleTrimFlat: 0xd4d1c7,
    flagstoneXZ: orthoPaint('tile', 0x767d87, 'xz', { blockW: 10, blockD: 10 }),
    timberDarkFlat: 0x4a3626,
    timberMidFlat: 0x6b4f37,
    oakFloorXZ: orthoPaint('timber', 0x927656, 'xz'),
    slateRoofXZ: orthoPaint('tile', 0x3b4452, 'xz', { courseH: 6, blockW: 12 }),
    slateRoofAltXZ: orthoPaint('tile', 0x4e5969, 'xz', { courseH: 6, blockW: 12 }),
    copperTrim: paint('metal', 0x4e8074, { variance: 0.05 }),
    ironDark: paint('metal', 0x292e36, { variance: 0.05 }),
    ironDarkFlat: 0x292e36,
    ironMidFlat: 0x454c57,
    steelBrightFlat: 0x99a3b0,
    bronzeDarkFlat: 0x735628,
    bronzeGold: paint('metal', 0xcfa046, { variance: 0.05 }),
    bronzeGoldFlat: 0xcfa046,
    bronzeBrightFlat: 0xe4c268,
    lampWarm: 0xf0d684,
    emberGlow: 0xee742c,
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironDarkFlat, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironDarkFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironDarkFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.bronzeBrightFlat, MAT_BRASS);
  }
}

function addQuarryWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Marble sill, lintel & jambs FIRST
  wf(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 2, P.marbleLightFlat, MAT_ASHLAR);
  wf(u0 - 2, vTop + 1, -2, u1 + 2, vTop + 2, 2, P.marbleLightFlat, MAT_ASHLAR);
  wf(u0 - 1, vBase, -1, u0, vTop, 1, P.marbleTrimFlat, MAT_ASHLAR);
  wf(u1, vBase, -1, u1 + 1, vTop, 1, P.marbleTrimFlat, MAT_ASHLAR);

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase, u0 + 1] : [u0 + 1, vBase, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop, u1 - 1] : [u1 - 1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior iron cross-mullions at d = 0..1 (strictly separated from glass at d = -3.0)
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.ironDarkFlat, MAT_METAL);
  const vMid = vBase + Math.floor(winH * 0.5);
  wf(u0 + 1, vMid, 0, u1 - 1, vMid, 1, P.ironDarkFlat, MAT_METAL);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion!)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + winH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 2) * VS), r4((winH - 1) * VS)],
    tint: 0xeed498,
    opacity: 0.42,
  });
}

// Separable canonical-material kinetic submeshes
function buildMainGateSubGrid(P) {
  // Swung open inward along the left archway jamb so the South hauling archway is 100% clear
  const sg = new VoxelCraftGrid(4, 36, 15, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 35, 14, P.timberMidFlat, MAT_TIMBER);
  sg.box(0, 8, 0, 3, 10, 14, P.ironDarkFlat, MAT_METAL);
  sg.box(0, 24, 0, 3, 26, 14, P.ironDarkFlat, MAT_METAL);
  sg.box(0, 16, 10, 3, 19, 12, P.bronzeGoldFlat, MAT_BRASS);
  return sg;
}

function buildGantryHoistSubGrid(P) {
  // Compact 13 x 20 x 9 subgrid hanging from South gantry trolley (ox = CX-6 = 98, oy = 74, oz = 127)
  const sg = new VoxelCraftGrid(13, 20, 9, { voxelSizeMeters: VS });
  // Twin taut steel hoist chains (y = 10..19)
  sg.box(3, 10, 4, 3, 19, 4, P.steelBrightFlat, MAT_METAL);
  sg.box(9, 10, 4, 9, 19, 4, P.steelBrightFlat, MAT_METAL);
  // Forged-iron spreader bar
  sg.box(2, 10, 3, 10, 11, 5, P.ironMidFlat, MAT_METAL);
  // Suspended carved marble ashlar block + iron lifting straps (y = 0..9)
  sg.box(1, 0, 0, 11, 9, 8, P.marbleLight, MAT_ASHLAR);
  sg.box(0, 4, 0, 12, 5, 8, P.ironDarkFlat, MAT_METAL);
  sg.box(5, 0, 0, 7, 9, 8, P.ironDarkFlat, MAT_METAL);
  return sg;
}

function buildSawWheelSubGrid(P) {
  // Spoked bronze gear flywheel on West outer side of stone saw (ox = 24, oy = 34, oz = 52)
  const sg = new VoxelCraftGrid(4, 13, 13, { voxelSizeMeters: VS });
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 6.2 && (dist >= 4.4 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
        const col = dist >= 5.2 ? P.bronzeGoldFlat : P.bronzeDarkFlat;
        sg.box(1, 6 + dy, 6 + dz, 3, 6 + dy, 6 + dz, col, MAT_BRASS);
      }
    }
  }
  sg.box(0, 5, 5, 3, 7, 7, P.ironDarkFlat, MAT_METAL);
  return sg;
}

function buildChiselChestLidSubGrid(P) {
  const sg = new VoxelCraftGrid(12, 4, 10, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 11, 2, 9, P.timberMidFlat, MAT_TIMBER);
  sg.box(0, 1, 0, 11, 3, 1, P.ironDarkFlat, MAT_METAL);
  sg.box(0, 1, 8, 11, 3, 9, P.ironDarkFlat, MAT_METAL);
  sg.box(5, 0, 8, 6, 2, 9, P.bronzeGoldFlat, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function buildFoundationAndRamps(g, P) {
  // Solid dressed-granite podium y = 0..19 (grounded to y = 0)
  clampBox(g, 20, 0, 28, 186, GRADE - 1, 124, P.foundDarkXY, MAT_STONE);
  clampBox(g, 20, 0, 28, 22, GRADE - 1, 124, P.foundDarkZY, MAT_STONE);
  clampBox(g, 184, 0, 28, 186, GRADE - 1, 124, P.foundDarkZY, MAT_STONE);

  clampBox(g, 22, GRADE, 30, 184, 18, 122, P.foundMidXY, MAT_ASHLAR);
  clampBox(g, 22, 19, 30, 184, 19, 122, P.marbleTrimFlat, MAT_ASHLAR);
  clampBox(g, 24, FLOOR1_Y, 32, 182, FLOOR1_Y, 120, P.flagstoneXZ, MAT_TILE);

  // Wide South (z = 121..132) & North (z = 20..31) stone-hauling ramps (100% grounded to y = 0!)
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - 1 - s;
    clampBox(g, 78, 0, 121 + s * 3, 130, topY - 1, 123 + s * 3, P.foundMidXY, MAT_STONE);
    clampBox(g, 78, topY, 121 + s * 3, 130, topY, 123 + s * 3, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, 78, 0, 29 - s * 3, 130, topY - 1, 31 - s * 3, P.foundMidXY, MAT_STONE);
    clampBox(g, 78, topY, 29 - s * 3, 130, topY, 31 - s * 3, P.marbleTrimFlat, MAT_ASHLAR);
  }
  for (const bx of [76, 132]) {
    clampBox(g, bx - 1, 0, 121, bx + 1, 25, 132, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, bx - 1, 0, 20, bx + 1, 25, 31, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, bx, 26, 130, bx, 29, 131, P.ironDarkFlat, MAT_METAL);
    clampBox(g, bx, 26, 21, bx, 29, 22, P.ironDarkFlat, MAT_METAL);
  }
}

function buildMainMasonryHallAndGantry(g, P, glassSpecs, clothSpecs) {
  const x0 = 46;
  const x1 = 162;
  const z0 = 34;
  const z1 = 118;

  // Heavy dressed-granite perimeter walls y = 21..116 (4 voxels thick, orthogonal xy/zy painters)
  clampBox(g, x0, 21, z0, x1, 71, z0 + 3, P.graniteLowerXY, MAT_ASHLAR);
  clampBox(g, x0, 21, z1 - 3, x1, 71, z1, P.graniteLowerXY, MAT_ASHLAR);
  clampBox(g, x0, 21, z0, x0 + 3, 71, z1, P.graniteLowerZY, MAT_ASHLAR);
  clampBox(g, x1 - 3, 21, z0, x1, 71, z1, P.graniteLowerZY, MAT_ASHLAR);

  clampBox(g, x0, 72, z0, x1, 116, z0 + 3, P.graniteUpperXY, MAT_ASHLAR);
  clampBox(g, x0, 72, z1 - 3, x1, 116, z1, P.graniteUpperXY, MAT_ASHLAR);
  clampBox(g, x0, 72, z0, x0 + 3, 116, z1, P.graniteUpperZY, MAT_ASHLAR);
  clampBox(g, x1 - 3, 72, z0, x1, 116, z1, P.graniteUpperZY, MAT_ASHLAR);

  for (const by of [30, 72, 73, 113, 114]) {
    clampBox(g, x0, by, z0, x1, by, z0 + 3, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, x0, by, z1 - 3, x1, by, z1, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, x0, by, z0, x0 + 3, by, z1, P.marbleTrimFlat, MAT_ASHLAR);
    clampBox(g, x1 - 3, by, z0, x1, by, z1, P.marbleTrimFlat, MAT_ASHLAR);
  }

  // Carved stepped granite buttresses along South & North facades (y = 16..116)
  for (const bx of [52, 76, 132, 156]) {
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      clampBox(g, bx - 3, 16, zf, bx + 3, 43, zf + dir * 6, P.graniteCXY, MAT_ASHLAR);
      clampBox(g, bx - 3, 43, zf, bx + 3, 43, zf + dir * 6, P.marbleLightFlat, MAT_ASHLAR);
      clampBox(g, bx - 3, 44, zf, bx + 3, 79, zf + dir * 4, P.graniteCXY, MAT_ASHLAR);
      clampBox(g, bx - 3, 79, zf, bx + 3, 79, zf + dir * 4, P.marbleLightFlat, MAT_ASHLAR);
      clampBox(g, bx - 3, 80, zf, bx + 3, 115, zf + dir * 2, P.graniteCXY, MAT_ASHLAR);
      clampBox(g, bx - 4, 114, zf, bx + 4, 116, zf + dir * 4, P.marbleLightFlat, MAT_ASHLAR);
      clampBox(g, bx - 2, 54, zf + dir * 4, bx + 2, 62, zf + dir * 5, P.marbleLightFlat, MAT_ASHLAR);
      clampBox(g, bx - 1, 56, zf + dir * 5, bx + 1, 60, zf + dir * 5, P.bronzeGoldFlat, MAT_BRASS);
    }
  }
  clampBox(g, x0 - 2, 114, z0 - 3, x1 + 2, 116, z0, P.marbleLightFlat, MAT_ASHLAR);
  clampBox(g, x0 - 2, 114, z1, x1 + 2, 116, z1 + 3, P.marbleLightFlat, MAT_ASHLAR);

  // Grand North & South Semicircular Stone-Hauling Archways (x = 84..124, y = 21..68)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    g.clearBox(84, 21, zf - 4, 124, 52, zf + 4);
    for (let dx = -20; dx <= 20; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 400 - dx * dx)) * 0.8);
      g.clearBox(CX + dx, 52, zf - 4, CX + dx, 52 + h, zf + 4);
      for (let r = 1; r <= 4; r += 1) {
        const yRing = 52 + h + r;
        const col = r === 4 ? P.marbleLightFlat : ((Math.abs(dx) + r) % 3 === 0 ? P.foundLightXZ : P.graniteCFlat);
        clampBox(g, CX + dx, yRing, zf + dir, CX + dx, yRing, zf + dir * 2, col, MAT_ASHLAR);
      }
    }
    // Gilded-bronze mason's square-and-compass keystone crest
    clampBox(g, CX - 4, 68, zf + dir * 2, CX + 4, 75, zf + dir * 3, P.bronzeGoldFlat, MAT_BRASS);
    clampBox(g, CX - 2, 70, zf + dir * 3, CX + 2, 73, zf + dir * 3, P.bronzeBrightFlat, MAT_BRASS);

    // Twin-Arm Heavy Overhead Bridge Gantry Crane projecting from South & North facades
    const zTip = zf + dir * 16;
    for (const gx of [80, 128]) {
      clampBox(g, gx - 2, 96, zf, gx + 2, 100, zTip, P.ironDarkFlat, MAT_METAL);
      clampBox(g, gx - 1, 97, zf, gx + 1, 99, zTip + dir, P.bronzeGoldFlat, MAT_BRASS);
      for (let k = 0; k <= 12; k += 1) {
        clampBox(g, gx, 84 + k, zf + dir * (k + 2), gx, 84 + k, zf + dir * (k + 2), P.ironMidFlat, MAT_METAL);
        clampBox(g, gx, 112 - k, zf + dir * (k + 2), gx, 112 - k, zf + dir * (k + 2), P.ironDarkFlat, MAT_METAL);
      }
    }
    const zRail = zTip - dir * 3;
    clampBox(g, 78, 95, zRail - 2, 130, 99, zRail + 2, P.ironDarkFlat, MAT_METAL);
    clampBox(g, 78, 98, zRail, 130, 98, zRail, P.bronzeBrightFlat, MAT_BRASS);
    // Wheeled gantry trolley on South crane (kinetic `quarry_gantry_hoist` hangs cleanly beneath trolley!)
    if (dir > 0) {
      clampBox(g, CX - 5, 92, zRail - 3, CX + 5, 95, zRail + 3, P.ironMidFlat, MAT_METAL);
    }
  }

  // Floor 1 Upper Master-Mason Drafting & Sculpture Gallery deck y = 73..74
  clampBox(g, x0 + 4, 73, z0 + 4, x1 - 4, 73, z1 - 4, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + 4, FLOOR2_Y, z0 + 4, x1 - 4, FLOOR2_Y, z1 - 4, P.oakFloorXZ, MAT_TIMBER);

  // Solid stone interior staircase: Floor 0 (y = 20) -> Floor 1 (y = 74) along West hall wall
  g.clearBox(54, 73, 46, 66, 75, 76);
  for (let step = 0; step < 27; step += 1) {
    const sy = 21 + step * 2;
    const sz = 100 - Math.floor(step * 1.9);
    clampBox(g, 55, sy - 1, sz - 2, 65, sy, sz, P.graniteCFlat, MAT_ASHLAR);
  }

  // Interior carving trestles, marble column capital, Floor 1 drafting bench & chisel chest base
  clampBox(g, 128, 21, 68, 142, 29, 84, P.timberMidFlat, MAT_TIMBER);
  clampBox(g, 131, 30, 71, 139, 38, 81, P.marbleLight, MAT_ASHLAR);
  clampBox(g, 128, 75, 68, 144, 83, 84, P.timberMidFlat, MAT_TIMBER);
  // 2F Mason chisel chest body (kinetic `quarry_chisel_chest` lid sits directly on top at y = FLOOR2_Y+8)
  clampBox(g, 68, FLOOR2_Y + 1, 54, 79, FLOOR2_Y + 7, 63, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 68, FLOOR2_Y + 4, 54, 79, FLOOR2_Y + 5, 63, P.ironDarkFlat, MAT_METAL);

  // 10 Deep-recessed tall iron-framed workshop & gallery windows (South & North walls, 0% occlusion!)
  const hallWins = [
    { side: 'front', x: 64, y0: 34, h: 20, hw: 5 },
    { side: 'front', x: 144, y0: 34, h: 20, hw: 5 },
    { side: 'rear', x: 64, y0: 34, h: 20, hw: 5 },
    { side: 'rear', x: 144, y0: 34, h: 20, hw: 5 },
    { side: 'front', x: 64, y0: 84, h: 20, hw: 5 },
    { side: 'front', x: 104, y0: 84, h: 18, hw: 7 },
    { side: 'front', x: 144, y0: 84, h: 20, hw: 5 },
    { side: 'rear', x: 64, y0: 84, h: 20, hw: 5 },
    { side: 'rear', x: 104, y0: 84, h: 18, hw: 7 },
    { side: 'rear', x: 144, y0: 84, h: 20, hw: 5 },
  ];
  for (const w of hallWins) {
    addQuarryWindow(g, w.side, w.side === 'front' ? z1 : z0, w.x, w.y0, w.hw, w.h, P, glassSpecs);
  }

  // 4 Tall Masons Guild Banners on South & North Stepped Corner Buttresses (`bx = 52, 156`, between 1F/2F windows!)
  const banH = 1.0; // 16 vox -> y = 60..76 (strictly above 1F win y=34..54, strictly below 2F win y=84..104!)
  const banHalf = (banH * 0.5) / VS;
  const banRodY = 76;
  for (const [bx, phF, phR] of [[52, 0.0, 1.06], [156, 0.53, 1.59]]) {
    addBannerMount(g, 'front', z1 + 4, bx, banRodY, 3, 2, P);
    clothSpecs.push({
      pos: [bx + 0.5, banRodY + 0.5 - banHalf, z1 + 7.5],
      size: [0.375, banH],
      rotation: [0, 0, 0],
      tint: 0x2d4d73,
      phase: phF,
    });
    addBannerMount(g, 'rear', z0 - 4, bx, banRodY, 3, 2, P);
    clothSpecs.push({
      pos: [bx + 0.5, banRodY + 0.5 - banHalf, z0 - 6.5],
      size: [0.375, banH],
      rotation: [0, Math.PI, 0],
      tint: 0x2d4d73,
      phase: phR,
    });
  }
}

function buildWestSawAndCoolingBay(g, P, glassSpecs, clothSpecs) {
  // Open heavy-timber & stone colonnade shelter on West wing (x = 22..46, z = 40..112)
  for (const pz of [42, 64, 86, 110]) {
    clampBox(g, 23, 21, pz - 2, 27, 29, pz + 2, P.graniteCZY, MAT_ASHLAR);
    clampBox(g, 24, 30, pz - 1, 26, 66, pz + 1, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 24, 62, 40, 26, 65, 112, P.timberDarkFlat, MAT_TIMBER);
  // Sloped slate lean-to roof over West saw bay (y = 64..78)
  for (let dx = 0; dx <= 24; dx += 1) {
    const ry = 65 + Math.floor(dx * 0.52);
    clampBox(g, 22 + dx, ry - 1, 38, 22 + dx, ry, 114, dx % 4 === 0 ? P.slateRoofAltXZ : P.slateRoofXZ, MAT_TILE);
  }
  // Open archway connecting West saw bay to Central Cutting Hall
  g.clearBox(44, 21, 64, 52, 50, 88);

  // Gear-Driven Stone-Cutting Saw Frame (kinetic `quarry_saw_wheel` bronze flywheel mounts on West side!)
  clampBox(g, 30, 21, 50, 42, 28, 66, P.marbleLight, MAT_ASHLAR);
  clampBox(g, 29, 21, 47, 31, 54, 49, P.ironDarkFlat, MAT_METAL);
  clampBox(g, 41, 21, 47, 43, 54, 49, P.ironDarkFlat, MAT_METAL);
  clampBox(g, 29, 21, 67, 31, 54, 69, P.ironDarkFlat, MAT_METAL);
  clampBox(g, 41, 21, 67, 43, 54, 69, P.ironDarkFlat, MAT_METAL);
  clampBox(g, 29, 52, 47, 43, 55, 69, P.ironMidFlat, MAT_METAL);
  for (const sx of [33, 36, 39]) {
    clampBox(g, sx, 29, 49, sx, 33, 67, P.steelBrightFlat, MAT_METAL);
  }

  // Dry-Masonry Stone-Saw Cooling & Polishing Trough (x = 28..44, z = 80..104, y = 21..30) — ZERO WATER VOXELS!
  clampBox(g, 28, 21, 80, 44, 29, 104, P.graniteCZY, MAT_ASHLAR);
  clampBox(g, 28, 30, 80, 44, 30, 104, P.marbleLightFlat, MAT_ASHLAR);
  g.clearBox(30, 23, 82, 42, 31, 102);
  clampBox(g, 30, 0, 82, 42, 22, 102, P.foundDarkFlat, MAT_STONE);
  // Bronze cooling feed pipe mounted on West trough rim
  clampBox(g, 26, 30, 91, 30, 32, 93, P.bronzeGoldFlat, MAT_BRASS);

  // 2 West Saw-Pavilion Dust-Shield Canvas Valances (`kind: 'awning'`, 0.00 pin gap!)
  const valH = 0.625; // 10 vox
  const valHalf = (valH * 0.5) / VS;
  const valRodY = 63;
  for (const [vz, ph] of [[53, 2.12], [98, 2.65]]) {
    addBannerMount(g, 'left', 24, vz, valRodY, 8, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [22.5, valRodY + 0.5 - valHalf, vz + 0.5],
      size: [1.0, valH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: 0xdfd6c1,
      phase: ph,
    });
  }

  // 2 Upper West facade iron-framed gallery windows (0% occlusion!)
  for (const wz of [58, 94]) {
    addQuarryWindow(g, 'left', 46, wz, 84, 6, 20, P, glassSpecs);
  }
}

function buildEastForgeAndChimney(g, P, glassSpecs, clothSpecs) {
  // Lower forge hearth breast & sculpted stepped buttress bays (x = 160..182, z = 56..96, y = 16..68)
  clampBox(g, 160, 16, 56, 182, 68, 96, P.graniteLowerZY, MAT_ASHLAR);
  for (const rz of [58, 76, 94]) {
    clampBox(g, 182, 16, rz - 2, 185, 68, rz + 2, P.graniteCZY, MAT_ASHLAR);
    for (const cy of [34, 52, 68]) {
      clampBox(g, 182, cy, rz - 2, 185, cy, rz + 2, P.marbleLightFlat, MAT_ASHLAR);
    }
  }
  for (const bz of [67, 85]) {
    g.clearBox(180, 26, bz - 4, 184, 58, bz + 4);
    clampBox(g, 179, 26, bz - 4, 179, 58, bz + 4, P.foundDarkFlat, MAT_STONE);
    clampBox(g, 180, 38, bz - 2, 182, 46, bz + 2, P.bronzeGoldFlat, MAT_BRASS);
    clampBox(g, 181, 40, bz - 1, 182, 44, bz + 1, P.emberGlow, MAT_LAMP);
    clampBox(g, 180, 24, bz - 5, 184, 25, bz + 5, P.marbleLightFlat, MAT_ASHLAR);
    clampBox(g, 180, 59, bz - 5, 184, 60, bz + 5, P.marbleLightFlat, MAT_ASHLAR);
  }
  for (const by of [32, 50, 67, 88, 108]) {
    clampBox(g, 162, by, 55, 186, by + 1, 97, P.marbleLightFlat, MAT_ASHLAR);
  }
  // Open tempering forge firebox facing inside cutting hall + anvil
  g.clearBox(158, 21, 66, 172, 38, 86);
  clampBox(g, 165, 21, 70, 171, 25, 82, P.emberGlow, MAT_LAMP);
  clampBox(g, 153, 21, 73, 157, 27, 79, P.ironDarkFlat, MAT_METAL);

  // Towering tapered dressed-granite industrial chimney stack (y = 69..184) with REAL HOLLOW FLUE!
  for (let y = 69; y <= 184; y += 1) {
    const xOut = y < 120 ? 183 : 180;
    const zHalf = y < 120 ? 13 : 10;
    const isHoop = y === 88 || y === 118 || y === 148 || y === 174;
    const isCrown = y >= 180;
    clampBox(g, 162, y, CZ - zHalf, xOut, y, CZ + zHalf, isCrown ? P.marbleLightFlat : P.graniteUpperZY, MAT_ASHLAR);
    if (isHoop) {
      clampBox(g, 162, y, CZ - zHalf, xOut, y, CZ - zHalf, P.ironDarkFlat, MAT_METAL);
      clampBox(g, 162, y, CZ + zHalf, xOut, y, CZ + zHalf, P.ironDarkFlat, MAT_METAL);
      clampBox(g, xOut, y, CZ - zHalf, xOut, y, CZ + zHalf, P.ironDarkFlat, MAT_METAL);
    }
    g.clearBox(166, y, CZ - 4, xOut - 4, y, CZ + 4);
  }
  g.clearBox(166, 39, CZ - 4, 176, 68, CZ + 4);

  // Vented granite chimney crown piers & cap (y = 185..190)
  for (const [ox, oz] of [[163, CZ - 9], [178, CZ - 9], [163, CZ + 8], [178, CZ + 8]]) {
    clampBox(g, ox, 185, oz, ox + 2, 188, oz + 2, P.marbleTrimFlat, MAT_ASHLAR);
  }
  clampBox(g, 162, 189, CZ - 10, 180, 190, CZ + 10, P.marbleLightFlat, MAT_ASHLAR);

  // Flanking East outer sculpture display niches & upper gallery windows (0% occlusion!)
  for (const ez of [46, 106]) {
    clampBox(g, 162, 21, ez - 6, 174, 61, ez + 6, P.graniteCZY, MAT_ASHLAR);
    clampBox(g, 162, 62, ez - 6, 174, 62, ez + 6, P.marbleLightFlat, MAT_ASHLAR);
    g.clearBox(169, 28, ez - 4, 175, 52, ez + 4);
    clampBox(g, 170, 28, ez - 2, 173, 44, ez + 2, P.marbleLightFlat, MAT_ASHLAR);
    addQuarryWindow(g, 'right', 162, ez, 84, 5, 20, P, glassSpecs);
  }

  // 2 East Solid-Chimney-Shaft Guild Banners strictly on East outer chimney stack (`x = 183`, clear of windows!)
  const banH = 1.125; // 18 vox
  const banHalf = (banH * 0.5) / VS;
  const banRodY = 112;
  for (const [ez, ph] of [[CZ - 6, 3.18], [CZ + 6, 3.71]]) {
    addBannerMount(g, 'right', 183, ez, banRodY, 3, 2, P);
    clothSpecs.push({
      pos: [186.5, banRodY + 0.5 - banHalf, ez + 0.5],
      size: [0.375, banH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x2d4d73,
      phase: ph,
    });
  }
}

function buildRoofAndClerestoryGallery(g, P, glassSpecs) {
  // Lower main hall sloped slate roof (x = 42..164, z = 28..124, y = 116..138)
  for (let y = 116; y <= 138; y += 1) {
    const t = (y - 116) / 22;
    const zHalf = Math.max(22, Math.round(48 - t * 26));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const isEave = y <= 118;
    const slCol = isEave ? P.copperTrim : (y % 4 === 0 ? P.slateRoofAltXZ : P.slateRoofXZ);
    const slMat = isEave ? MAT_BRASS : MAT_TILE;
    const chHalf = y < 120 ? 13 : 10;
    // South & North slopes seamlessly meeting the East chimney shaft without roof gaps
    clampBox(g, 42, y, zMin, 161, y, zMin + 2, slCol, slMat);
    clampBox(g, 42, y, zMax - 2, 161, y, zMax, slCol, slMat);
    if (zMin < CZ - chHalf) clampBox(g, 161, y, zMin, 164, y, Math.min(zMin + 2, CZ - chHalf - 1), slCol, slMat);
    if (zMax > CZ + chHalf) clampBox(g, 161, y, Math.max(zMax - 2, CZ + chHalf + 1), 164, y, zMax, slCol, slMat);
    // West & East gable slope edges + attic deck infill sealing top around clerestory
    clampBox(g, 42, y, zMin, 45, y, zMax, slCol, slMat);
    if (zMin <= CZ - chHalf - 1) clampBox(g, 161, y, zMin, 164, y, CZ - chHalf - 1, slCol, slMat);
    if (zMax >= CZ + chHalf + 1) clampBox(g, 161, y, CZ + chHalf + 1, 164, y, zMax, slCol, slMat);
    if (y === 138) {
      clampBox(g, 45, y, zMin, 161, y, zMax, slCol, slMat);
    }
  }

  // Raised 3rd-Tier Basilica Sculpture Clerestory Gallery (x = 68..140, z = 54..98, y = 136..158)
  clampBox(g, 68, 136, 54, 140, 140, 98, P.marbleTrimFlat, MAT_ASHLAR);
  // Stamp corner & bay marble piers strictly OUTSIDE glazing planes (`z=55..56 / 96..97`, `x=69..70 / 138..139`)
  for (const px of [70, 86, 104, 122, 138]) {
    clampBox(g, px - 2, 141, 55, px + 2, 158, 56, P.marbleLightFlat, MAT_ASHLAR);
    clampBox(g, px - 2, 141, 96, px + 2, 158, 97, P.marbleLightFlat, MAT_ASHLAR);
  }
  for (const pz of [56, 76, 96]) {
    clampBox(g, 69, 141, pz - 2, 70, 158, pz + 2, P.marbleLightFlat, MAT_ASHLAR);
    clampBox(g, 138, 141, pz - 2, 139, 158, pz + 2, P.marbleLightFlat, MAT_ASHLAR);
  }
  // Upper Clerestory Copper-Edged Hip Roof & Gilded Mason Finials (y = 157..181)
  for (let y = 157; y <= 174; y += 1) {
    const t = (y - 157) / 17;
    const xHalf = Math.max(12, Math.round(38 - t * 24));
    const zHalf = Math.max(2, Math.round(24 * (1 - t)));
    const isRidge = y >= 173;
    const rCol = isRidge ? P.bronzeGoldFlat : P.copperTrim;
    const rMat = isRidge ? MAT_BRASS : MAT_TILE;
    clampBox(g, CX - xHalf, y, CZ - zHalf, CX + xHalf, y, CZ - zHalf + 2, rCol, rMat);
    clampBox(g, CX - xHalf, y, CZ + zHalf - 2, CX + xHalf, y, CZ + zHalf, rCol, rMat);
    clampBox(g, CX - xHalf, y, CZ - zHalf, CX - xHalf + 2, y, CZ + zHalf, rCol, rMat);
    clampBox(g, CX + xHalf - 2, y, CZ - zHalf, CX + xHalf, y, CZ + zHalf, rCol, rMat);
    if (isRidge) clampBox(g, CX - xHalf, y, CZ - zHalf, CX + xHalf, y, CZ + zHalf, rCol, rMat);
  }
  for (const fx of [CX - 12, CX + 12]) {
    clampBox(g, fx, 175, CZ, fx, 181, CZ, P.bronzeBrightFlat, MAT_BRASS);
  }

  // Clear full clerestory interior strictly AFTER piers & roof slopes, then place recessed glow + inset glass!
  g.clearBox(71, 141, 57, 137, 156, 95);
  clampBox(g, 80, 145, 65, 128, 151, 87, P.lampWarm, MAT_LAMP);

  // 4 tall clerestory skylight glass panes cleanly inset inside cleared cavity (0% occlusion!)
  glassSpecs.push(
    { face: 'front', plane: 96, u: CX + 0.5, v: 148.5, d: -2.0, size: [r4(56 * VS), r4(12 * VS)], tint: 0xeedca8, opacity: 0.44 },
    { face: 'rear', plane: 56, u: CX + 0.5, v: 148.5, d: -2.0, size: [r4(56 * VS), r4(12 * VS)], tint: 0xeedca8, opacity: 0.44 },
    { face: 'right', plane: 138, u: CZ + 0.5, v: 148.5, d: -2.0, size: [r4(32 * VS), r4(12 * VS)], tint: 0xeedca8, opacity: 0.44 },
    { face: 'left', plane: 70, u: CZ + 0.5, v: 148.5, d: -2.0, size: [r4(32 * VS), r4(12 * VS)], tint: 0xeedca8, opacity: 0.44 },
  );
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndRamps(g, P);
  buildMainMasonryHallAndGantry(g, P, glassSpecs, clothSpecs);
  buildWestSawAndCoolingBay(g, P, glassSpecs, clothSpecs);
  buildEastForgeAndChimney(g, P, glassSpecs, clothSpecs);
  buildRoofAndClerestoryGallery(g, P, glassSpecs);

  // Re-assert clear North/South stone-hauling archways & chimney flue
  g.clearBox(84, 21, 114, 124, 52, 122);
  g.clearBox(84, 21, 30, 124, 52, 38);
  g.clearBox(166, 39, CZ - 4, 176, 186, CZ + 4);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.08,
      phase: cs.phase,
    })),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Attach 4 separable canonical-material kinetic child groups with exact voxel offsets
  attachKineticChild(h, MAIN_GATE_NODE, buildMainGateSubGrid(P), kineticParts[0].pivot, [84, 21, 99], occ, effectiveCtx);
  attachKineticChild(h, GANTRY_HOIST_NODE, buildGantryHoistSubGrid(P), kineticParts[1].pivot, [CX - 6, 74, 127], occ, effectiveCtx);
  attachKineticChild(h, SAW_WHEEL_NODE, buildSawWheelSubGrid(P), kineticParts[2].pivot, [24, 34, 52], occ, effectiveCtx);
  attachKineticChild(h, CHISEL_CHEST_NODE, buildChiselChestLidSubGrid(P), kineticParts[3].pivot, [68, FLOOR2_Y + 8, 54], occ, effectiveCtx);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.4375, 11.9375, 7.4375], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.194, 1.25, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.882, 1.25, 0], yaw: 0, sizeM: [0.99, 4.35, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.194, 1.25, 0], yaw: 0, sizeM: [0.99, 4.35, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.375, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_foyer_hall', floorId: 0, kind: 'hall', x: -1.882, z: 0, hx: 2.018, hz: 2.7287, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f0_hearth_parlor', floorId: 0, kind: 'living', x: 2.038, z: -1.2652, hx: 1.862, hz: 1.4635, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f0_pantry_kitchen', floorId: 0, kind: 'kitchen', x: 2.038, z: 1.4835, hx: 1.862, hz: 1.2453, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f1_landing_hall', floorId: 1, kind: 'corridor', x: -1.882, z: 0, hx: 2.018, hz: 2.7287, floorY: 4.625, ceiling: 2.625 },
        { roomId: 'f1_master_bedroom', floorId: 1, kind: 'bedroom', x: 2.038, z: 0, hx: 1.862, hz: 2.7287, floorY: 4.625, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0_0_1', kind: 'doorway', from: 'f0_foyer_hall', to: 'f0_hearth_parlor', points: [[-0.6712, 1.25, -1.2652], [0.9208, 1.25, -1.2652]] },
        { id: 'door_plan_primary_f0_1_2', kind: 'doorway', from: 'f0_hearth_parlor', to: 'f0_pantry_kitchen', points: [[2.038, 1.25, -0.3871], [2.038, 1.25, 0.7363]] },
        { id: 'door_plan_primary_f1_0_1', kind: 'doorway', from: 'f1_landing_hall', to: 'f1_master_bedroom', points: [[-0.6712, 4.625, 0], [0.9208, 4.625, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_foyer_hall', to: 'f1_landing_hall' },
      ],
      targets: [
        { id: 'target_f0_foyer_hall', kind: 'room', at: [-1.882, 1.25, 0] },
        { id: 'target_f0_hearth_parlor', kind: 'room', at: [2.038, 1.25, -1.2652] },
        { id: 'target_f0_pantry_kitchen', kind: 'room', at: [2.038, 1.25, 1.4835] },
        { id: 'target_f1_landing_hall', kind: 'room', at: [-1.882, 4.625, 0] },
        { id: 'target_f1_master_bedroom', kind: 'room', at: [2.038, 4.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_foyer_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.375, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_foyer_hall', floorId: 0, kind: 'hall', x: -2.194, z: 0, hx: 1.706, hz: 2.7287, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f0_hearth_parlor', floorId: 0, kind: 'living', x: 1.726, z: -1.4835, hx: 2.174, hz: 1.2453, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f0_pantry_kitchen', floorId: 0, kind: 'kitchen', x: 1.726, z: 1.2652, hx: 2.174, hz: 1.4635, floorY: 1.25, ceiling: 3.375 },
        { roomId: 'f1_landing_hall', floorId: 1, kind: 'corridor', x: -2.194, z: 0, hx: 1.706, hz: 2.7287, floorY: 4.625, ceiling: 2.625 },
        { roomId: 'f1_master_bedroom', floorId: 1, kind: 'bedroom', x: 1.726, z: 0, hx: 2.174, hz: 2.7287, floorY: 4.625, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0_0_1', kind: 'doorway', from: 'f0_foyer_hall', to: 'f0_hearth_parlor', points: [[-1.1704, 1.25, -1.4835], [0.4216, 1.25, -1.4835]] },
        { id: 'door_plan_alt_f0_1_2', kind: 'doorway', from: 'f0_hearth_parlor', to: 'f0_pantry_kitchen', points: [[1.726, 1.25, -0.7363], [1.726, 1.25, 0.3871]] },
        { id: 'door_plan_alt_f1_0_1', kind: 'doorway', from: 'f1_landing_hall', to: 'f1_master_bedroom', points: [[-1.1704, 4.625, 0], [0.4216, 4.625, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_foyer_hall', to: 'f1_landing_hall' },
      ],
      targets: [
        { id: 'target_f0_foyer_hall', kind: 'room', at: [-2.194, 1.25, 0] },
        { id: 'target_f0_hearth_parlor', kind: 'room', at: [1.726, 1.25, -1.4835] },
        { id: 'target_f0_pantry_kitchen', kind: 'room', at: [1.726, 1.25, 1.2652] },
        { id: 'target_f1_landing_hall', kind: 'room', at: [-2.194, 4.625, 0] },
        { id: 'target_f1_master_bedroom', kind: 'room', at: [1.726, 4.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_foyer_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
