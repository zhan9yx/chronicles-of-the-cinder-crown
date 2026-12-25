/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_granary_t3.js
 * Unified Single Gold Version (Batch L2-Arch #33) — Territory Great Granary Tier 3:
 * `c7_town_granary_t3` (领地谷仓三阶 / Abundant Harvest Great Granary Tier 3).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `fabric`, `silk`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent masonry/timber/slate painters (`plane: 'xy' | 'zy' | 'xz'`) with
 *   dressed limestone ashlar courses, darker anti-damp granite plinth (`GRADE = 16`,
 *   `ORIGIN_Y = -1.0m` slope-ready single-shift), stepped stone buttresses, corner quoins,
 *   exposed dark-oak eave rafter tails, and two-tone roof slate + verdigris-copper ribs.
 * - Flagship twin octagonal dressed-stone grain silo towers banded by riveted forged-iron
 *   tension hoops with brass studs, stepped outer buttresses, inspection balconies, carved
 *   interior portals into the central hall, and steep conical verdigris-copper spires.
 * - Central 2-story drive-through wagon unloading hall with wide N/S semicircular stone
 *   voussoir archways (`2.3125m x 2.875m` clear walkthrough, `blockedDoorCount: 0`),
 *   gilded wheat-sheaf keystones, cantilevered upper timber grain-hoist lofts with oak crane
 *   booms, interior oak stair, weighing scale counter, tally desk, and rooftop louvered
 *   ventilation clerestory cupola with curved ogee copper dome.
 * - Zero occluded glass (`0` occluded across all 20 windows + cupola lantern panes via
 *   asymmetric `+0.5 + sign * d` placement, flush timber/iron mullions, and recessed warm glow).
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap via iron crossbars + contrasting
 *   `brass` collars at `t = -0.4, 0, +0.4`; `kind: 'awning'` on N/S porch valances and
 *   `kind: 'banner'` on solid stepped masonry buttresses).
 * - 4 separable compact `VoxelCraftGrid` kinetic submeshes (`granary_main_gate_leaf`,
 *   `granary_hoist_pulley`, `granary_cupola_vane`, `granary_grain_bin_lid`) with canonical
 *   materials, valid `SurfaceSpec` + pack modes, and exact integer voxel offsets to
 *   `ctx.inspectGrid`.
 * - Reconciled 5-socket / 5-port union (`storageProfile.slots = 24 === sum(storage ports)`),
 *   `roomKit`, and frozen 10-field `frontageSpec` across all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

function semanticWallFrame(g, face, plane, defaultMat) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

export const id = 'c7_town_granary_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural craft grain
const GRADE = 16; // 1.00m solid subterranean dressed-granite plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const MAIN_GATE_NODE = 'granary_main_gate_leaf';
const HOIST_PULLEY_NODE = 'granary_hoist_pulley';
const CUPOLA_VANE_NODE = 'granary_cupola_vane';
const GRAIN_BIN_NODE = 'granary_grain_bin_lid';

const DIM_X = 212;
const DIM_Y = 198;
const DIM_Z = 148;

const CX = 106;
const CZ = 74;

const PLAN_A = 20;
const PLAN_B = 192;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 20; // +0.250m main wagon hall & twin silo floor
const FLOOR2_Y = 72; // +3.500m upper weighing & accounting gallery floor
const PLATE = 114; // +6.125m main hall eave plate

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Symmetric occupied footprint: X = 12..200 (189 vox -> cx = 106.5), Z = 12..136 (125 vox -> cz = 74.5)
const NOMINAL_CX = 106.5;
const NOMINAL_CZ = 74.5;
const nomX = (gx) => r4((gx - NOMINAL_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOMINAL_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.25m
const F2_M = nomY(FLOOR2_Y); // +3.50m
const PLATE_M = nomY(PLATE); // +6.125m
const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS); // 2.625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.8125,
  depthM: 7.8125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'wagon_unloading_arch_and_hoist_loft_front',
      planeCoordM: 3.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'octagonal_grain_silo_flanks',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'wagon_exit_arch_and_hoist_loft_rear',
      planeCoordM: -3.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'octagonal_grain_silo_flanks',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_cylindrical_grain_silo_buttress',
      planeCoordM: -5.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'iron_hooped_octagonal_silo',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_cylindrical_grain_silo_buttress',
      planeCoordM: 5.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'iron_hooped_octagonal_silo',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_granary_main_arch',
      portId: 'granary_main_arch',
      role: 'south_wagon_unloading_arch',
      at: Object.freeze([0, F1_M, nomZ(114)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(37 * VS),
      clearHeightM: r4(46 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_great_granary_t3',
      minX: -5.9063,
      maxX: 5.9063,
      minZ: -3.9063,
      maxZ: 3.9063,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_dressed_granite_plinth_with_wagon_ramps',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'granary_anti_damp_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'granary_dressed_limestone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_civic_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_granary_hoist_pulley',
      kind: 'hoist_pulley',
      at: Object.freeze([0, nomY(112), nomZ(134)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(112),
    }),
    Object.freeze({
      id: 'fix_granary_cupola_vane',
      kind: 'weathervane',
      at: Object.freeze([0, nomY(186), 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: nomY(186),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地谷仓三阶',
  nameEn: 'Abundant Harvest Great Granary (Tier 3)',
  shortName: 'town_granary_t3',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  districtId: 'territory_town_civic_granary',
  paletteKey: 'granary_ashlar_verdigris_copper',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([189, 194, 125]),
  minY: ORIGIN_Y,
  doorW: r4(37 * VS),
  doorH: r4(46 * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorClearanceMeters: Object.freeze({
    width: r4(37 * VS),
    height: r4(46 * VS),
  }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: CX,
    cellY: FLOOR1_Y,
    cellZ: 114,
    widthCells: 37,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    r4((156 - 56 - 8) * VS),
    r4((114 - 34 - 8) * VS),
  ]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_wagon_unloading_arch',
      side: 'front',
      x: nomX(CX),
      y: F1_M,
      z: nomZ(114),
      clearWidthM: r4(37 * VS),
      clearHeightM: r4(46 * VS),
    }),
    Object.freeze({
      id: 'north_wagon_unloading_arch',
      side: 'rear',
      x: nomX(CX),
      y: F1_M,
      z: nomZ(34),
      clearWidthM: r4(37 * VS),
      clearHeightM: r4(46 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_wagon_granary_hall',
      name: '一层贯通卸粮主厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: nomY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(60), y: F1_M, z: nomZ(38) }),
        max: Object.freeze({ x: nomX(152), y: nomY(70), z: nomZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'west_cylindrical_grain_silo',
      name: '西侧石砌主粮筒仓',
      floor: 0,
      floorY: F1_M,
      ceilingY: nomY(128),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(22), y: F1_M, z: nomZ(58) }),
        max: Object.freeze({ x: nomX(54), y: nomY(128), z: nomZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'east_cylindrical_grain_silo',
      name: '东侧石砌主粮筒仓',
      floor: 0,
      floorY: F1_M,
      ceilingY: nomY(128),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(158), y: F1_M, z: nomZ(58) }),
        max: Object.freeze({ x: nomX(190), y: nomY(128), z: nomZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'upper_weighing_accounting_gallery',
      name: '二层过秤账房回廊',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(60), y: F2_M, z: nomZ(38) }),
        max: Object.freeze({ x: nomX(152), y: PLATE_M, z: nomZ(110) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'granary_hall_to_accounting_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nomX(70), y: F1_M, z: nomZ(94) }),
      end: Object.freeze({ x: nomX(70), y: F2_M, z: nomZ(48) }),
      widthM: r4(12 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_grain_sack_bay', role: 'storage', floor: 0, x: nomX(138), y: F1_M, z: nomZ(74) }),
    Object.freeze({ id: 'west_grain_sack_bay', role: 'storage', floor: 0, x: nomX(74), y: F1_M, z: nomZ(74) }),
    Object.freeze({ id: 'accounting_weigh_scale', role: 'desk', floor: 1, x: nomX(134), y: F2_M, z: nomZ(74) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_GATE_NODE,
    node: MAIN_GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(88), F1_M, nomZ(110)]),
    range: 1.48,
    speed: 1.5,
    defaultState: 'open',
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(CX), nomY(112), nomZ(134)]),
    amplitude: 0.16,
    speed: 1.35,
    phase: 0.2,
  }),
  Object.freeze({
    id: CUPOLA_VANE_NODE,
    node: CUPOLA_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(CX), nomY(186), nomZ(CZ)]),
    speed: 0.4,
  }),
  Object.freeze({
    id: GRAIN_BIN_NODE,
    node: GRAIN_BIN_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(88), nomY(FLOOR2_Y + 9), nomZ(50)]),
    range: 1.2,
    speed: 1.45,
    defaultState: 'closed',
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_granary_main_arch',
    kind: 'portal',
    position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(114) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(126) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(114) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(104) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_weigh_counter',
    kind: 'counter',
    position: Object.freeze({ x: nomX(82), y: F1_M, z: nomZ(74) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(92), y: F1_M, z: nomZ(74) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(86), y: F1_M, z: nomZ(74) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(94), y: F1_M, z: nomZ(74) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_hoist_loft',
    kind: 'control',
    part: HOIST_PULLEY_NODE,
    position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(108) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(100) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(106) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(98) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_grain_bin',
    kind: 'storage',
    part: GRAIN_BIN_NODE,
    position: Object.freeze({ x: nomX(88), y: F2_M, z: nomZ(56) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(98), y: F2_M, z: nomZ(56) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(94), y: F2_M, z: nomZ(56) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(100), y: F2_M, z: nomZ(56) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_tally_desk',
    kind: 'station',
    position: Object.freeze({ x: nomX(134), y: F2_M, z: nomZ(74) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(124), y: F2_M, z: nomZ(74) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(128), y: F2_M, z: nomZ(74) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(122), y: F2_M, z: nomZ(74) }) }),
    facingDeg: 90,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_granary_t3',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'great_granary_bulk_vault',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_main_arch',
      kind: 'door',
      socket: 'sock_granary_main_arch',
      node: MAIN_GATE_NODE,
      at: Object.freeze([nomX(CX), nomY(FLOOR1_Y + 20), nomZ(114)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_weigh_counter',
      kind: 'counter',
      socket: 'sock_weigh_counter',
      node: MAIN_GATE_NODE,
      at: Object.freeze([nomX(82), nomY(FLOOR1_Y + 12), nomZ(74)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'granary_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_loft',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([nomX(CX), nomY(FLOOR2_Y + 18), nomZ(108)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_bulk_storage',
      kind: 'storage',
      socket: 'sock_grain_bin',
      node: GRAIN_BIN_NODE,
      at: Object.freeze([nomX(88), nomY(FLOOR2_Y + 8), nomZ(56)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['grain', 'flour', 'barley', 'seed_sack']),
      slots: 24,
    }),
    Object.freeze({
      id: 'granary_tally_station',
      kind: 'station',
      socket: 'sock_tally_desk',
      node: CUPOLA_VANE_NODE,
      at: Object.freeze([nomX(134), nomY(FLOOR2_Y + 10), nomZ(74)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
      domain: 'grain_stewardship',
    }),
  ]),
});

// Flagship Tier-3 Granary palette: dressed limestone ashlar, warm sandstone trim, heavy oak, verdigris copper & wheat gold
const PAL = Object.freeze({
  foundDark: 0x4b5158,
  foundMid: 0x626a73,
  foundLight: 0x7c858f,
  ashlarA: 0xbcb8ad,
  ashlarB: 0xa8a499,
  ashlarC: 0xcfcbbd,
  stoneTrim: 0xe3dfd2,
  flagstoneA: 0x8a8f96,
  flagstoneB: 0x757b82,
  timberDark: 0x4f3825,
  timberMid: 0x6e5034,
  timberLight: 0x8f6b47,
  floorOakA: 0xb08d63,
  floorOakB: 0x94734d,
  copperRoofDark: 0x3b695e,
  copperRoofMid: 0x4e8577,
  copperRoofLight: 0x67a191,
  slateRoofA: 0x404c59,
  slateRoofB: 0x526070,
  bronzeDark: 0x785928,
  bronzeGold: 0xd1a247,
  bronzeBright: 0xebca6e,
  ironDark: 0x2c3138,
  ironMid: 0x464e57,
  lampWarm: 0xffe08a,
  sackTan: 0xc4a46c,
  sackDark: 0x9e804e,
  bannerGold: 0xdba942,
  bannerGreen: 0x386646,
  tarpCream: 0xe6dcc5,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeOrthogonalPainters() {
  const ashlarBrush = paint('ashlar', PAL.ashlarA);
  const plinthBrush = paint('ashlar', PAL.foundMid);
  const timberBrush = paint('timber', PAL.timberMid);
  const slateBrush = paint('tile', PAL.slateRoofA);

  const ashlarWall = (plane, baseHex, courseH = 8, blockW = 16, amp = 0.065) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const row = Math.floor(v / courseH);
    const col = Math.floor((u + (row & 1) * (blockW >> 1)) / blockW);
    const isMortarV = v % courseH === 0;
    const damp = plane !== 'xz' && y <= 28 ? 0.91 + 0.09 * Math.max(0, (y - 18) / 10) : 1.0;
    const tone = 1 + (Math.round(hash3(col, row, plane === 'xy' ? 11 : plane === 'zy' ? 23 : 37) * 4) / 4 - 0.5) * amp * 2;
    const micro = ashlarBrush(col * 3, row * 2, 0);
    const base = isMortarV ? shadeColorHex(baseHex, 0.88 * damp) : shadeColorHex(baseHex, tone * damp);
    return (col + row) % 7 === 0 ? shadeColorHex(micro, damp * 0.96) : base;
  };

  return {
    plinthXY: ashlarWall('xy', PAL.foundMid, 6, 14, 0.07),
    plinthZY: ashlarWall('zy', PAL.foundMid, 6, 14, 0.07),
    plinthDark: (x, y, z) => shadeColorHex(plinthBrush(x & ~3, y & ~3, z & ~3), 0.78),
    ashlarXY: ashlarWall('xy', PAL.ashlarA, 8, 16, 0.06),
    ashlarZY: ashlarWall('zy', PAL.ashlarA, 8, 16, 0.06),
    ashlarLowerXY: ashlarWall('xy', PAL.ashlarB, 8, 16, 0.065),
    ashlarLowerZY: ashlarWall('zy', PAL.ashlarB, 8, 16, 0.065),
    ashlarTrim: (x, y, z) => shadeColorHex(PAL.stoneTrim, 0.96 + (Math.round(hash3(x >> 3, y >> 2, z >> 3) * 3) / 3) * 0.07),
    flagstoneXZ: (x, y, z) => {
      const tx = Math.floor(x / 6);
      const tz = Math.floor(z / 6);
      const base = ((tx + tz) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
      return shadeColorHex(base, 0.95 + hash3(tx, 1, tz) * 0.1);
    },
    oakFloorXZ: (x, y, z) => {
      const px = Math.floor(x / 4);
      const pz = Math.floor(z / 14);
      const base = ((px + pz) & 1) === 0 ? PAL.floorOakA : PAL.floorOakB;
      return shadeColorHex(base, 0.95 + hash3(px, 2, pz) * 0.09);
    },
    timberDark: (x, y, z) => shadeColorHex(timberBrush(x & ~1, y & ~3, z & ~1), 0.74),
    timberMid: (x, y, z) => timberBrush(x & ~1, y & ~3, z & ~1),
    slateSlope: (x, y, z) => {
      const course = Math.floor(y / 4);
      const tile = Math.floor((x + (course & 1) * 5) / 10);
      const base = (course & 1) === 0 ? PAL.slateRoofA : PAL.slateRoofB;
      return (tile + course) % 5 === 0
        ? shadeColorHex(slateBrush(tile * 2, course * 2, 0), 0.98)
        : shadeColorHex(base, 0.94 + hash3(tile, course, 9) * 0.12);
    },
    copperMid: (x, y, z) => shadeColorHex(PAL.copperRoofMid, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.12),
    copperDark: (x, y, z) => shadeColorHex(PAL.copperRoofDark, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.11),
    copperLight: (x, y, z) => shadeColorHex(PAL.copperRoofLight, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    ironDark: (x, y, z) => shadeColorHex(PAL.ironDark, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    bronzeGold: (x, y, z) => shadeColorHex(PAL.bronzeGold, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    bronzeBright: (x, y, z) => shadeColorHex(PAL.bronzeBright, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.08),
    sack: (x, y, z) => {
      const sx = Math.floor(x / 4);
      const sy = Math.floor(y / 3);
      const sz = Math.floor(z / 4);
      const base = ((sx + sy + sz) & 1) === 0 ? PAL.sackTan : PAL.sackDark;
      return shadeColorHex(base, 0.94 + hash3(sx, sy, sz) * 0.12);
    },
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.floor(r * 1.4142 + 0.5);
}

function setVox(g, x, y, z, color, mat = MAT_ASHLAR) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  const c = typeof color === 'function' ? color(x, y, z) : color;
  g.set(x, y, z, c, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  const isFn = typeof colorFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

/**
 * 1. Solid dressed-granite foundation (`minY = -1.0m`), anti-damp platform & North/South wagon ramps
 */
function buildFoundationAndRamps(g, P) {
  // Solid subterranean stone plinth under central hall y = 0..15
  fillBox(g, 52, 0, 28, 160, GRADE - 1, 120, (x, y, z) => {
    if (x <= 54 || x >= 158) return P.plinthZY(x, y, z);
    if (z <= 30 || z >= 118) return P.plinthXY(x, y, z);
    return PAL.foundDark;
  }, MAT_STONE);

  // Octagonal silo subterranean stone footings at x = 38 and x = 174 (R = 23)
  for (const sx of [38, 174]) {
    for (let y = 0; y <= 19; y += 1) {
      const r = y < GRADE ? 23 : 22;
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (!inOctagon(dx, dz, r)) continue;
          const isOuter = !inOctagon(dx, dz, r - 2);
          const mat = y === 19 ? MAT_ASHLAR : MAT_STONE;
          const col = isOuter
            ? (y === 19 ? P.ashlarTrim(sx + dx, y, CZ + dz) : (Math.abs(dx) >= Math.abs(dz) ? P.plinthZY(sx + dx, y, CZ + dz) : P.plinthXY(sx + dx, y, CZ + dz)))
            : PAL.foundDark;
          setVox(g, sx + dx, y, CZ + dz, col, mat);
        }
      }
    }
  }

  // Central hall raised anti-damp stone platform y = 16..19
  fillBox(g, 54, 16, 30, 158, 18, 118, P.plinthXY, MAT_STONE);
  fillBox(g, 54, 19, 30, 158, 19, 118, P.ashlarTrim, MAT_ASHLAR);

  // Ground floor flagstone wagon lane & oak side decks at y = 20
  fillBox(g, 56, FLOOR1_Y, 32, 156, FLOOR1_Y, 116, P.oakFloorXZ, MAT_TIMBER);
  fillBox(g, CX - 20, FLOOR1_Y, 32, CX + 20, FLOOR1_Y, 116, P.flagstoneXZ, MAT_STONE);

  // Gentle North (z = 20..31) & South (z = 117..128) stone wagon approach ramps grounded to y = 0
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 82, 0, 117 + s * 3, 130, topY - 1, 119 + s * 3, P.plinthXY, MAT_STONE);
    fillBox(g, 82, topY, 117 + s * 3, 130, topY, 119 + s * 3, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, 82, 0, 29 - s * 3, 130, topY - 1, 31 - s * 3, P.plinthXY, MAT_STONE);
    fillBox(g, 82, topY, 29 - s * 3, 130, topY, 31 - s * 3, P.ashlarTrim, MAT_ASHLAR);
  }
  for (const bx of [80, 132]) {
    fillBox(g, bx - 1, 0, 117, bx + 1, GRADE - 1, 128, P.plinthDark, MAT_STONE);
    fillBox(g, bx - 1, GRADE, 117, bx + 1, 24, 128, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, bx - 1, 0, 20, bx + 1, GRADE - 1, 31, P.plinthDark, MAT_STONE);
    fillBox(g, bx - 1, GRADE, 20, bx + 1, 24, 31, P.ashlarTrim, MAT_ASHLAR);
    // Forged-iron wagon wheel bollards with brass caps
    fillBox(g, bx, 25, 126, bx, 28, 127, P.ironDark, MAT_FORGED);
    fillBox(g, bx, 29, 126, bx, 29, 127, P.bronzeGold, MAT_BRASS);
    fillBox(g, bx, 25, 21, bx, 28, 22, P.ironDark, MAT_FORGED);
    fillBox(g, bx, 29, 21, bx, 29, 22, P.bronzeGold, MAT_BRASS);
  }
}

/**
 * 2. Symmetric Twin Octagonal Stone Grain Silo Towers with riveted iron tension hoops & conical copper spires
 */
function buildTwinSiloTowers(g, P, glassSpecs) {
  const siloXs = [38, 174];
  const rOut = 21;
  const rIn = 16;
  const hoopYs = [44, 78, 112];

  for (const sx of siloXs) {
    // Silo interior flagstone floor at y = 20
    for (let dz = -rIn; dz <= rIn; dz += 1) {
      for (let dx = -rIn; dx <= rIn; dx += 1) {
        if (inOctagon(dx, dz, rIn)) {
          setVox(g, sx + dx, FLOOR1_Y, CZ + dz, P.flagstoneXZ, MAT_STONE);
        }
      }
    }

    // Octagonal ashlar masonry drum y = 21..134 with 2-voxel riveted iron hoops & corbelled stone cornice
    for (let y = 21; y <= 134; y += 1) {
      const isHoop = hoopYs.some((hy) => Math.abs(y - hy) <= 1);
      const isCornice = y >= 129;
      const rCur = isCornice ? rOut + (y >= 132 ? 2 : 1) : isHoop ? rOut + 1 : rOut;
      for (let dz = -rCur; dz <= rCur; dz += 1) {
        for (let dx = -rCur; dx <= rCur; dx += 1) {
          if (!inOctagon(dx, dz, rCur)) continue;
          if (inOctagon(dx, dz, rIn)) continue;
          const isOuter = !inOctagon(dx, dz, rOut - 1);
          if (isHoop && !inOctagon(dx, dz, rOut)) {
            const isRivet = (Math.abs(dx) + Math.abs(dz)) % 6 === 0 && y % 2 === 1;
            setVox(g, sx + dx, y, CZ + dz, isRivet ? P.bronzeGold : P.ironDark, isRivet ? MAT_BRASS : MAT_FORGED);
          } else if (isCornice) {
            setVox(g, sx + dx, y, CZ + dz, P.ashlarTrim, MAT_ASHLAR);
          } else {
            const sideFace = Math.abs(dx) >= Math.abs(dz);
            const col = isOuter
              ? (y < 70
                  ? (sideFace ? P.ashlarLowerZY : P.ashlarLowerXY)
                  : (sideFace ? P.ashlarZY : P.ashlarXY))
              : PAL.ashlarB;
            setVox(g, sx + dx, y, CZ + dz, col, MAT_ASHLAR);
          }
        }
      }
    }

    // Stepped stone corner buttresses on outer silo flanks for deep East/West facade relief
    const dirToCenter = sx < CX ? 1 : -1;
    const dirOut = -dirToCenter;
    for (const bz of [CZ - 10, CZ + 10]) {
      for (let y = 16; y <= 116; y += 1) {
        const reach = y < 48 ? 4 : y < 84 ? 3 : 2;
        const bx0 = sx + dirOut * rOut;
        const bx1 = sx + dirOut * (rOut + reach);
        const isCap = y === 47 || y === 83 || y === 116;
        const mat = y < 22 ? MAT_STONE : MAT_ASHLAR;
        fillBox(g, bx0, y, bz - 2, bx1, y, bz + 2, isCap ? P.ashlarTrim : P.ashlarZY, mat);
      }
    }

    // Projecting outer silo grain inspection balcony & copper-capped chute hood
    const wxOut = sx + dirOut * rOut;
    fillBox(g, wxOut, 60, CZ - 7, wxOut + dirOut * 5, 62, CZ + 7, P.timberDark, MAT_TIMBER);
    fillBox(g, wxOut + dirOut * 4, 63, CZ - 7, wxOut + dirOut * 5, 70, CZ + 7, P.timberMid, MAT_TIMBER);
    clearBox(g, wxOut + dirOut, 63, CZ - 5, wxOut + dirOut * 3, 70, CZ + 5);
    fillBox(g, wxOut, 106, CZ - 8, wxOut + dirOut * 5, 108, CZ + 8, P.copperMid, MAT_BRASS);

    // Arched interior portal connecting silo to Central Granary Hall (y = 21..50)
    const px0 = sx + dirToCenter * 14;
    const px1 = sx + dirToCenter * 24;
    clearBox(g, px0, 21, CZ - 9, px1, 44, CZ + 9);
    for (let dz = -9; dz <= 9; dz += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 81 - dz * dz)) * 0.7);
      clearBox(g, px0, 44, CZ + dz, px1, 44 + h, CZ + dz);
    }

    // Stacked golden burlap grain sacks inside each silo base
    fillBox(g, sx - 8, 21, CZ - 10, sx + 8, 31, CZ - 3, P.sack, MAT_FABRIC);

    // Recessed ventilation & observation windows on outer 3 cardinal faces (asymmetric +0.5 + sign * d glazing!)
    const winDirs = [
      { face: dirOut > 0 ? 'right' : 'left', dx: dirOut, dz: 0, y0: 86, y1: 102 },
      { face: dirOut > 0 ? 'right' : 'left', dx: dirOut, dz: 0, y0: 34, y1: 48 },
      { face: 'front', dx: 0, dz: 1, y0: 86, y1: 102 },
      { face: 'rear', dx: 0, dz: -1, y0: 86, y1: 102 },
    ];
    for (const wd of winDirs) {
      const wx = sx + wd.dx * rOut;
      const wz = CZ + wd.dz * rOut;
      const midY = Math.floor((wd.y0 + wd.y1) * 0.5);
      if (wd.dx !== 0) {
        const s = wd.dx;
        // Outer stone surround first, then clear cavity strictly past inner face
        fillBox(g, wx - s, wd.y0 - 2, wz - 5, wx + s * 2, wd.y0 - 1, wz + 5, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx - s, wd.y1 + 1, wz - 5, wx + s * 2, wd.y1 + 2, wz + 5, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx, wd.y0, wz - 5, wx + s, wd.y1, wz - 5, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx, wd.y0, wz + 5, wx + s, wd.y1, wz + 5, P.ashlarTrim, MAT_ASHLAR);
        clearBox(g, wx - s * 4, wd.y0, wz - 4, wx + s * 2, wd.y1, wz + 4);
        // Warm interior luminous backing at d = -4, flush iron mullion at d = 0, glassPane at d = -2.6
        fillBox(g, wx - s * 4, wd.y0 + 1, wz - 3, wx - s * 4, wd.y1 - 1, wz + 3, PAL.lampWarm, MAT_LAMP);
        fillBox(g, wx, wd.y0, wz, wx, wd.y1, wz, P.ironDark, MAT_IRON);
        fillBox(g, wx, midY, wz - 4, wx, midY, wz + 4, P.ironDark, MAT_IRON);
        glassSpecs.push({
          face: wd.face,
          plane: wx,
          u: wz + 0.5,
          v: (wd.y0 + wd.y1 + 1) * 0.5,
          d: -2.6,
          size: [r4(8 * VS), r4((wd.y1 - wd.y0) * VS)],
          tint: 0xffe4a8,
        });
      } else {
        const s = wd.dz;
        fillBox(g, wx - 5, wd.y0 - 2, wz - s, wx + 5, wd.y0 - 1, wz + s * 2, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx - 5, wd.y1 + 1, wz - s, wx + 5, wd.y1 + 2, wz + s * 2, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx - 5, wd.y0, wz, wx - 5, wd.y1, wz + s, P.ashlarTrim, MAT_ASHLAR);
        fillBox(g, wx + 5, wd.y0, wz, wx + 5, wd.y1, wz + s, P.ashlarTrim, MAT_ASHLAR);
        clearBox(g, wx - 4, wd.y0, wz - s * 4, wx + 4, wd.y1, wz + s * 2);
        fillBox(g, wx - 3, wd.y0 + 1, wz - s * 4, wx + 3, wd.y1 - 1, wz - s * 4, PAL.lampWarm, MAT_LAMP);
        fillBox(g, wx, wd.y0, wz, wx, wd.y1, wz, P.ironDark, MAT_IRON);
        fillBox(g, wx - 4, midY, wz, wx + 4, midY, wz, P.ironDark, MAT_IRON);
        glassSpecs.push({
          face: wd.face,
          plane: wz,
          u: wx + 0.5,
          v: (wd.y0 + wd.y1 + 1) * 0.5,
          d: -2.6,
          size: [r4(8 * VS), r4((wd.y1 - wd.y0) * VS)],
          tint: 0xffe4a8,
        });
      }
    }

    // Steep octagonal verdigris-copper spire roof (y = 135..178) with gilded meridian ribs & finial
    for (let y = 135; y <= 178; y += 1) {
      const t = (y - 135) / 43;
      const rCone = Math.max(2, Math.round(24 * (1 - t) + 2 * Math.pow(1 - t, 3)));
      const rHollow = y >= 172 ? 0 : Math.max(0, rCone - 3);
      for (let dz = -rCone; dz <= rCone; dz += 1) {
        for (let dx = -rCone; dx <= rCone; dx += 1) {
          if (!inOctagon(dx, dz, rCone)) continue;
          if (rHollow > 0 && inOctagon(dx, dz, rHollow)) continue;
          const isRib = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && !inOctagon(dx, dz, rCone - 2);
          const col = isRib ? P.bronzeGold : (y % 5 === 0 ? P.copperLight : P.copperMid);
          setVox(g, sx + dx, y, CZ + dz, col, isRib ? MAT_BRASS : MAT_TILE);
        }
      }
    }
    fillBox(g, sx - 1, 179, CZ - 1, sx + 1, 181, CZ + 1, P.bronzeGold, MAT_BRASS);
    fillBox(g, sx, 182, CZ, sx, 186, CZ, P.bronzeBright, MAT_BRASS);
  }
}

/**
 * 3. Central 2-Story Granary Hall, Drive-Through Wagon Archways, Cantilevered Hoist Lofts & Interior Stairs
 */
function buildCentralGranaryHall(g, P, glassSpecs, clothSpecs) {
  const x0 = 56;
  const x1 = 156;
  const z0 = 34;
  const z1 = 114;

  // Perimeter orthogonal ashlar stone walls y = 21..114 (4 voxels thick)
  fillBox(g, x0, 21, z0, x1, 69, z0 + 3, P.ashlarLowerXY, MAT_ASHLAR);
  fillBox(g, x0, 70, z0, x1, 114, z0 + 3, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, x0, 21, z1 - 3, x1, 69, z1, P.ashlarLowerXY, MAT_ASHLAR);
  fillBox(g, x0, 70, z1 - 3, x1, 114, z1, P.ashlarXY, MAT_ASHLAR);
  fillBox(g, x0, 21, z0, x0 + 3, 69, z1, P.ashlarLowerZY, MAT_ASHLAR);
  fillBox(g, x0, 70, z0, x0 + 3, 114, z1, P.ashlarZY, MAT_ASHLAR);
  fillBox(g, x1 - 3, 21, z0, x1, 69, z1, P.ashlarLowerZY, MAT_ASHLAR);
  fillBox(g, x1 - 3, 70, z0, x1, 114, z1, P.ashlarZY, MAT_ASHLAR);

  // Projecting dressed limestone belt & eave stringcourses
  for (const by of [30, 70, 111]) {
    const bh = by === 30 ? 0 : 1;
    fillBox(g, x0 - 1, by, z0 - 1, x1 + 1, by + bh, z0 + 3, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, x0 - 1, by, z1 - 3, x1 + 1, by + bh, z1 + 1, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, x0 - 1, by, z0 - 1, x0 + 3, by + bh, z1 + 1, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, x1 - 3, by, z0 - 1, x1 + 1, by + bh, z1 + 1, P.ashlarTrim, MAT_ASHLAR);
  }

  // Re-open the arched silo portals through the central hall East/West end walls (y = 21..50)
  clearBox(g, x0 - 2, 21, CZ - 9, x0 + 5, 48, CZ + 9);
  clearBox(g, x1 - 5, 21, CZ - 9, x1 + 2, 48, CZ + 9);

  // Heavy stepped stone buttresses along South (z = 114) & North (z = 34) walls
  const frontStamp = semanticWallFrame(g, 'front', z1, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', z0, MAT_ASHLAR);
  const buttressXs = [62, 82, 130, 150];
  for (const bx of buttressXs) {
    steppedPier(frontStamp, { center: bx, base: 16, spring: 112, half: 3, stone: P.ashlarXY, trim: P.ashlarTrim });
    steppedPier(rearStamp, { center: bx, base: 16, spring: 112, half: 3, stone: P.ashlarXY, trim: P.ashlarTrim });
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      for (let y = 16; y <= 112; y += 1) {
        const reach = y < 44 ? 6 : y < 78 ? 4 : 2;
        const isCap = y === 43 || y === 77 || y === 112;
        const mat = y < 22 ? MAT_STONE : MAT_ASHLAR;
        fillBox(g, bx - 3, y, zf, bx + 3, y, zf + dir * reach, isCap ? P.ashlarTrim : P.ashlarXY, mat);
      }
    }
  }

  // Grand North & South Semicircular Drive-Through Wagon Unloading Archways (x = 88..124, y = 21..66)
  for (const [dir, stamp] of [[-1, rearStamp], [1, frontStamp]]) {
    const zf = dir > 0 ? z1 : z0;
    archRing(stamp, { center: CX, spring: 50, radius: 18, thickness: 3, depth: 2, stone: P.ashlarTrim, joint: P.ashlarDark, key: P.bronzeGold });
    clearBox(g, 88, 21, zf - 4, 124, 52, zf + 4);
    for (let dx = -18; dx <= 18; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 324 - dx * dx)) * 0.78);
      clearBox(g, CX + dx, 52, zf - 4, CX + dx, 52 + h, zf + 4);
      // Molded projecting stone voussoirs
      for (let r = 1; r <= 4; r += 1) {
        const yRing = 52 + h + r;
        const col = r === 4 ? P.ashlarTrim : ((Math.abs(dx) + r) % 3 === 0 ? PAL.ashlarB : PAL.ashlarC);
        setVox(g, CX + dx, yRing, zf + dir, col, MAT_ASHLAR);
        setVox(g, CX + dx, yRing, zf + dir * 2, col, MAT_ASHLAR);
      }
    }
    // Gilded bronze wheat-sheaf keystone emblem
    fillBox(g, CX - 3, 66, zf + dir * 2, CX + 3, 72, zf + dir * 3, P.bronzeGold, MAT_BRASS);
    fillBox(g, CX - 1, 68, zf + dir * 3, CX + 1, 70, zf + dir * 3, P.bronzeBright, MAT_BRASS);

    // Flanking portico forged-iron wall lanterns (`emissive_lamp`, 100% 6-connected to buttresses)
    for (const lx of [84, 128]) {
      const lz = zf + dir * 5;
      fillBox(g, lx, 50, zf + dir * 2, lx, 51, lz, P.ironDark, MAT_FORGED);
      fillBox(g, lx - 1, 49, lz - 1, lx + 1, 49, lz + 1, P.bronzeGold, MAT_BRASS);
      fillBox(g, lx - 1, 46, lz - 1, lx + 1, 48, lz + 1, PAL.lampWarm, MAT_LAMP);
      fillBox(g, lx - 1, 45, lz - 1, lx + 1, 45, lz + 1, P.ironDark, MAT_FORGED);
    }

    // Projecting copper wagon unloading porch canopy flanking arch (z = zf + dir*1..10, y = 69..74)
    for (let dz = 1; dz <= 10; dz += 1) {
      const z = zf + dir * dz;
      const ry = 74 - Math.floor(dz * 0.5);
      fillBox(g, 82, ry - 1, z, 130, ry, z, dz % 2 === 0 ? P.copperMid : P.copperDark, MAT_TILE);
    }
    // Iron front eave rod + contrasting brass collars at t = -0.4, 0, +0.4 for 0.00 vox awning valance pin gap!
    const rodZ = zf + dir * 10;
    const rodY = 69;
    fillBox(g, 84, rodY, rodZ, 128, rodY, rodZ, P.ironDark, MAT_FORGED);
    for (const cxCollar of [CX - 18, CX, CX + 18]) {
      fillBox(g, cxCollar, rodY, rodZ, cxCollar, rodY, rodZ, P.bronzeGold, MAT_BRASS);
    }
    const awH = r4(5 * VS);
    clothSpecs.push({
      pos: [CX + 0.5, rodY + 0.5 - (awH * 0.5) / VS, rodZ + 0.5 + dir * 0.5],
      rotation: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [r4(44 * VS), awH],
      tint: PAL.tarpCream,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
      phase: dir > 0 ? 0.1 : 1.2,
    });
  }

  // Floor 1 Upper Weighing & Accounting Gallery deck y = 71..72
  fillBox(g, x0 + 4, 71, z0 + 4, x1 - 4, 71, z1 - 4, P.timberDark, MAT_TIMBER);
  fillBox(g, x0 + 4, FLOOR2_Y, z0 + 4, x1 - 4, FLOOR2_Y, z1 - 4, P.oakFloorXZ, MAT_TIMBER);

  // Solid interior oak staircase: Floor 0 (y = 20) -> Floor 1 (y = 72) along West hall bay
  clearBox(g, 64, 71, 46, 76, 73, 74);
  for (let step = 0; step < 26; step += 1) {
    const sy = 21 + step * 2;
    const sz = 96 - Math.floor(step * 1.85);
    fillBox(g, 65, sy - 1, sz - 2, 75, sy, sz, P.timberMid, MAT_TIMBER);
  }
  // 2F stairwell handrail
  fillBox(g, 76, FLOOR2_Y + 1, 46, 77, FLOOR2_Y + 12, 74, P.timberDark, MAT_TIMBER);
  clearBox(g, 76, FLOOR2_Y + 3, 49, 77, FLOOR2_Y + 10, 71);

  // Interior grain sack stacks, 1F weighing scale counter, 2F tally desk & bulk oak grain bin body
  fillBox(g, 132, 21, 50, 148, 33, 66, P.sack, MAT_FABRIC);
  fillBox(g, 132, 21, 82, 148, 31, 98, P.sack, MAT_FABRIC);
  // 1F Weighing Scale Counter (West bay clear of wagon lane)
  fillBox(g, 76, 21, 68, 86, 29, 80, P.timberMid, MAT_TIMBER);
  fillBox(g, 75, 30, 67, 87, 31, 81, P.timberDark, MAT_TIMBER);
  fillBox(g, 80, 32, 73, 82, 38, 75, P.bronzeGold, MAT_BRASS);
  fillBox(g, 78, 36, 73, 84, 37, 75, P.bronzeBright, MAT_BRASS);
  fillBox(g, 83, 32, 77, 85, 34, 79, PAL.lampWarm, MAT_LAMP);
  // 2F Accounting Tally Desk
  fillBox(g, 128, 73, 68, 142, 81, 80, P.timberMid, MAT_TIMBER);
  fillBox(g, 127, 82, 67, 143, 83, 81, P.timberDark, MAT_TIMBER);
  fillBox(g, 134, 84, 73, 136, 86, 75, PAL.lampWarm, MAT_LAMP);
  // 2F Bulk Grain Bin Body (static chest base; lid is separable kinetic `GRAIN_BIN_NODE`!)
  fillBox(g, 83, 73, 50, 93, 80, 62, P.timberMid, MAT_TIMBER);
  fillBox(g, 83, 76, 50, 93, 77, 62, P.ironDark, MAT_FORGED);

  // Cantilevered Heavy-Timber Grain Hoist Lofts & Oak Crane Booms on South & North Upper Gables (y = 74..128)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    const zOut = zf + dir * 12;
    // Heavy corbel brackets under cantilevered hoist loft
    for (const hx of [92, 106, 120]) {
      for (let s = 0; s < 6; s += 1) {
        fillBox(g, hx - 1, 75 + s, zf, hx + 1, 75 + s, zf + dir * (s * 2 + 2), P.timberDark, MAT_TIMBER);
      }
    }
    // Hoist loft timber bay walls (x = 90..122, y = 81..116)
    fillBox(g, 90, 81, zf, 122, 116, zOut, P.timberDark, MAT_TIMBER);
    clearBox(g, 94, 83, zf - dir * 3, 118, 112, zOut + dir * 2);
    fillBox(g, 90, 81, zf, 122, 82, zOut, P.timberMid, MAT_TIMBER);
    // Protruding oak crane hoist boom at y = 113..116
    fillBox(g, CX - 2, 113, zf, CX + 2, 116, zOut + dir * 10, P.timberDark, MAT_TIMBER);
    fillBox(g, CX - 2, 112, zOut + dir * 6, CX + 2, 117, zOut + dir * 8, P.ironDark, MAT_FORGED);
    // North boom keeps static iron pulley & rope; South boom holds separable kinetic `HOIST_PULLEY_NODE`!
    if (dir < 0) {
      fillBox(g, CX - 1, 108, zOut + dir * 7, CX + 1, 112, zOut + dir * 9, P.ironDark, MAT_FORGED);
      fillBox(g, CX, 92, zOut + dir * 8, CX, 108, zOut + dir * 8, P.sack, MAT_FABRIC);
      fillBox(g, CX - 1, 89, zOut + dir * 7, CX + 1, 91, zOut + dir * 9, P.bronzeGold, MAT_BRASS);
    }
    // Gabled copper roof cap over hoist loft (y = 117..128)
    for (let dy = 0; dy <= 11; dy += 1) {
      const hw = Math.max(2, 18 - Math.floor(dy * 1.4));
      fillBox(
        g,
        CX - hw,
        117 + dy,
        zf,
        CX + hw,
        117 + dy,
        zOut + dir * 3,
        dy >= 10 ? P.bronzeGold : P.copperMid,
        dy >= 10 ? MAT_BRASS : MAT_TILE,
      );
    }
  }

  // Deep-recessed multi-pane windows on Floor 0 & Floor 1 (South & North walls -> 8 windows, 0 occluded glass)
  const hallWins = [
    { side: 'front', x: 75, y0: 36, y1: 52, hw: 5 },
    { side: 'front', x: 137, y0: 36, y1: 52, hw: 5 },
    { side: 'rear', x: 75, y0: 36, y1: 52, hw: 5 },
    { side: 'rear', x: 137, y0: 36, y1: 52, hw: 5 },
    { side: 'front', x: 75, y0: 84, y1: 102, hw: 5 },
    { side: 'front', x: 137, y0: 84, y1: 102, hw: 5 },
    { side: 'rear', x: 75, y0: 84, y1: 102, hw: 5 },
    { side: 'rear', x: 137, y0: 84, y1: 102, hw: 5 },
  ];
  for (const w of hallWins) {
    const dir = w.side === 'front' ? 1 : -1;
    const zf = dir > 0 ? z1 : z0;
    const midY = Math.floor((w.y0 + w.y1) * 0.5);
    // Stone sills, lintels & side jambs first, then clear full recess d = -4..+2
    fillBox(g, w.x - w.hw - 2, w.y0 - 2, zf - dir, w.x + w.hw + 2, w.y0 - 1, zf + dir * 2, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, w.x - w.hw - 2, w.y1 + 1, zf - dir, w.x + w.hw + 2, w.y1 + 2, zf + dir * 2, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, w.x - w.hw - 2, w.y0, zf, w.x - w.hw - 1, w.y1, zf + dir, P.ashlarTrim, MAT_ASHLAR);
    fillBox(g, w.x + w.hw + 1, w.y0, zf, w.x + w.hw + 2, w.y1, zf + dir, P.ashlarTrim, MAT_ASHLAR);
    clearBox(g, w.x - w.hw, w.y0, zf - dir * 4, w.x + w.hw, w.y1, zf + dir * 2);
    // Warm interior backing at d = -4, flush dark timber mullions at d = 0, glassPane at d = -2.6
    fillBox(g, w.x - w.hw + 1, w.y0 + 1, zf - dir * 4, w.x + w.hw - 1, w.y1 - 1, zf - dir * 4, PAL.lampWarm, MAT_LAMP);
    fillBox(g, w.x, w.y0, zf, w.x, w.y1, zf, P.timberDark, MAT_TIMBER);
    fillBox(g, w.x - w.hw, midY, zf, w.x + w.hw, midY, zf, P.timberDark, MAT_TIMBER);
    glassSpecs.push({
      face: w.side,
      plane: zf,
      u: w.x + 0.5,
      v: (w.y0 + w.y1 + 1) * 0.5,
      d: -2.6,
      size: [r4(w.hw * 2 * VS), r4((w.y1 - w.y0) * VS)],
      tint: 0xffe4a8,
    });
  }

  // Four territory grain-stewardship heraldic banners (`clothParts`) mounted on solid corner buttresses (bx = 62, 150)
  // Buttresses are 7 vox wide (bx - 3..bx + 3) and project to zf + dir * 2 at y = 78..112.
  const banW = r4(6 * VS); // 0.375m <= pier width (0.4375m) -> 100% solid pier backing!
  const banH = r4(16 * VS); // 1.00m (y = 87..103, flush beneath rodY = 103 crossbar & above y = 77 buttress step)
  const rodY = 103;
  const bannerSpecs = [
    { x: 62, zf: z1, dir: 1, tint: PAL.bannerGreen },
    { x: 150, zf: z1, dir: 1, tint: PAL.bannerGold },
    { x: 62, zf: z0, dir: -1, tint: PAL.bannerGold },
    { x: 150, zf: z0, dir: -1, tint: PAL.bannerGreen },
  ];
  bannerSpecs.forEach((b, idx) => {
    const barZ = b.zf + b.dir * 3;
    const buttressOuterZ = b.zf + 0.5 + b.dir * 2.5;
    // Iron crossbar anchored directly into buttress face + contrasting brass collars at t = -0.4, 0, +0.4
    fillBox(g, b.x - 3, rodY, b.zf + b.dir * 2, b.x + 3, rodY + 1, barZ, P.ironDark, MAT_FORGED);
    for (const dx of [-2, 0, 2]) {
      fillBox(g, b.x + dx, rodY, barZ, b.x + dx, rodY + 1, barZ, P.bronzeGold, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [b.x + 0.5, rodY - (banH * 0.5) / VS, buttressOuterZ + b.dir * 0.72],
      rotation: [0, b.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
      phase: r3(idx * 0.59 + 0.2),
    });
  });
}

/**
 * 4. Steep Copper-Trimmed Slate Main Roof, Exposed Rafter Tails & Rooftop Louvered Ventilation Cupola Lantern
 */
function buildRoofAndVentilationCupola(g, P, glassSpecs) {
  // Exposed dark-oak rafter tails beneath North & South eaves
  for (let rx = 56; rx <= 156; rx += 8) {
    fillBox(g, rx, PLATE - 2, 27, rx + 1, PLATE - 1, 34, P.timberDark, MAT_TIMBER);
    fillBox(g, rx, PLATE - 2, 114, rx + 1, PLATE - 1, 121, P.timberDark, MAT_TIMBER);
  }

  // Steep gable slate roof over central hall (x = 52..160, z = 26..122, y = 114..156)
  for (let y = 114; y <= 156; y += 1) {
    const t = (y - 114) / 42;
    const zHalf = Math.max(2, Math.round(48 * (1 - t)));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const isEave = y <= 116;
    const isRidge = y >= 154;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = 52; x <= 160; x += 1) {
        const onSlope = z <= zMin + 2 || z >= zMax - 2 || x <= 55 || x >= 157;
        if (!onSlope && !isRidge) continue;
        if (isRidge) {
          setVox(g, x, y, z, P.copperLight, MAT_BRASS);
        } else if (isEave) {
          setVox(g, x, y, z, P.copperDark, MAT_TILE);
        } else {
          setVox(g, x, y, z, P.slateSlope, MAT_TILE);
        }
      }
    }
  }

  // Central Rooftop Louvered Ventilation Clerestory Cupola & Ogee Copper Dome (x = 92..120, z = 60..88, y = 152..185)
  fillBox(g, 92, 152, 60, 120, 158, 88, P.ashlarTrim, MAT_ASHLAR);
  for (const cxp of [94, 106, 118]) {
    for (const czp of [62, 74, 86]) {
      if (cxp === 106 && czp === 74) continue;
      fillBox(g, cxp - 1, 159, czp - 1, cxp + 1, 174, czp + 1, P.timberDark, MAT_TIMBER);
    }
  }
  fillBox(g, CX - 4, 161, CZ - 4, CX + 4, 169, CZ + 4, PAL.lampWarm, MAT_LAMP);

  // 4 glazed clerestory cupola lantern panes recessed cleanly inside posts (zero mullion occlusion!)
  glassSpecs.push(
    { face: 'front', plane: 88, u: CX + 0.5, v: 165.5, d: -2.4, size: [r4(16 * VS), r4(11 * VS)], tint: 0xffefc2 },
    { face: 'rear', plane: 60, u: CX + 0.5, v: 165.5, d: -2.4, size: [r4(16 * VS), r4(11 * VS)], tint: 0xffefc2 },
    { face: 'right', plane: 120, u: CZ + 0.5, v: 165.5, d: -2.4, size: [r4(16 * VS), r4(11 * VS)], tint: 0xffefc2 },
    { face: 'left', plane: 92, u: CZ + 0.5, v: 165.5, d: -2.4, size: [r4(16 * VS), r4(11 * VS)], tint: 0xffefc2 },
  );

  // Sculpted verdigris-copper ogee cupola dome (y = 173..183, solid top courses for 6-connectivity) & brass pedestal
  for (let y = 173; y <= 183; y += 1) {
    const t = (y - 173) / 10;
    const hw = Math.max(2, Math.round(15 * Math.cos(t * Math.PI * 0.48)));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.hypot(dx, dz) > hw + 0.5) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        setVox(g, CX + dx, y, CZ + dz, isRib ? P.bronzeGold : P.copperMid, isRib ? MAT_BRASS : MAT_TILE);
      }
    }
  }
  // Base pedestal supporting separable rotating `CUPOLA_VANE_NODE` at y = 186
  fillBox(g, CX - 1, 184, CZ - 1, CX + 1, 185, CZ + 1, P.bronzeGold, MAT_BRASS);
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes (Exact 0.0000m Parity)
// =========================================================================

function buildMainGateGrid(P) {
  // Iron-strapped heavy oak gate leaf parked open along West jamb inside South archway
  // Root grid coords: x = 86..88 (3), y = 21..61 (41), z = 96..110 (15) -> offset [86, 21, 96]
  const sg = new VoxelCraftGrid(3, 41, 15, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 40, 14, P.timberMid, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 40, 1, P.timberDark, MAT_TIMBER);
  sg.box(0, 0, 13, 2, 40, 14, P.timberDark, MAT_TIMBER);
  for (const hy of [6, 20, 34]) {
    sg.box(0, hy, 1, 2, hy + 2, 13, P.ironDark, MAT_FORGED);
    sg.box(2, hy + 1, 3, 2, hy + 1, 4, P.bronzeGold, MAT_BRASS);
    sg.box(2, hy + 1, 10, 2, hy + 1, 11, P.bronzeGold, MAT_BRASS);
  }
  return sg;
}

function buildHoistPulleyGrid(P) {
  // Forged-iron pulley wheel, hemp rope & gilded bronze hook suspended beneath South crane boom
  // Root grid coords: x = 104..108 (5), y = 89..112 (24), z = 132..136 (5) -> offset [104, 89, 132]
  const sg = new VoxelCraftGrid(5, 24, 5, { voxelSizeMeters: VS });
  sg.box(1, 19, 1, 3, 23, 3, P.ironDark, MAT_FORGED);
  sg.box(2, 20, 0, 2, 22, 4, P.bronzeGold, MAT_BRASS);
  sg.box(2, 4, 2, 2, 19, 2, P.sack, MAT_FABRIC);
  sg.box(1, 0, 1, 3, 3, 3, P.bronzeGold, MAT_BRASS);
  return sg;
}

function buildCupolaVaneGrid(P) {
  // Gilded wheat-sheaf weathervane crowning cupola dome
  // Root grid coords: x = 100..112 (13), y = 186..195 (10), z = 71..77 (7) -> offset [100, 186, 71]
  const sg = new VoxelCraftGrid(13, 10, 7, { voxelSizeMeters: VS });
  sg.box(6, 0, 3, 6, 9, 3, P.bronzeBright, MAT_BRASS);
  sg.box(1, 5, 3, 11, 6, 3, P.bronzeGold, MAT_BRASS);
  sg.box(0, 4, 3, 2, 7, 3, P.bronzeBright, MAT_BRASS);
  sg.box(10, 5, 2, 12, 6, 4, P.bronzeBright, MAT_BRASS);
  sg.box(6, 3, 1, 6, 3, 5, P.ironDark, MAT_FORGED);
  return sg;
}

function buildGrainBinLidGrid(P) {
  // Hinged iron-strapped oak lid on 2F bulk grain storage chest
  // Root grid coords: x = 83..93 (11), y = 81..82 (2), z = 50..62 (13) -> offset [83, 81, 50]
  const sg = new VoxelCraftGrid(11, 2, 13, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 1, 12, P.timberDark, MAT_TIMBER);
  sg.box(2, 1, 0, 3, 1, 12, P.ironDark, MAT_FORGED);
  sg.box(7, 1, 0, 8, 1, 12, P.ironDark, MAT_FORGED);
  sg.box(4, 0, 11, 6, 1, 12, P.bronzeGold, MAT_BRASS);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeOrthogonalPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndRamps(g, P);
  buildTwinSiloTowers(g, P, glassSpecs);
  buildCentralGranaryHall(g, P, glassSpecs, clothSpecs);
  buildRoofAndVentilationCupola(g, P, glassSpecs);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const gateBuilt = buildKineticSubmesh(MAIN_GATE_NODE, buildMainGateGrid(P), [86, 21, 96], [87.5, 21, 110.5], occ, lodLevel, ctx);
  const pulleyBuilt = buildKineticSubmesh(HOIST_PULLEY_NODE, buildHoistPulleyGrid(P), [104, 89, 132], [106.5, 112.5, 134.5], occ, lodLevel, ctx);
  const vaneBuilt = buildKineticSubmesh(CUPOLA_VANE_NODE, buildCupolaVaneGrid(P), [100, 186, 71], [106.5, 186.5, 74.5], occ, lodLevel, ctx);
  const binBuilt = buildKineticSubmesh(GRAIN_BIN_NODE, buildGrainBinLidGrid(P), [83, 81, 50], [88.5, 81.5, 50.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: pulleyBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: binBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(gateBuilt.node, pulleyBuilt.node, vaneBuilt.node, binBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8125,12.125,7.8125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.684,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.302,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.684,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.302,"z":0,"hx":2.473,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.493,"z":-1.2652,"hx":2.282,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.493,"z":1.4835,"hx":2.282,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.302,"z":0,"hx":2.473,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.493,"z":0,"hx":2.282,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8182,0,-1.2652],[1.1238,0,-1.2652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.493,0,-0.3871],[2.493,0,0.7363]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8182,4.2,0],[1.1238,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.302,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.493,0,-1.2652]},{"id":"target_f0_goods_vault","kind":"room","at":[2.493,0,1.4835]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.302,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.493,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.684,"z":0,"hx":2.091,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.111,"z":-1.4835,"hx":2.664,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.111,"z":1.2652,"hx":2.664,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.684,"z":0,"hx":2.091,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.111,"z":0,"hx":2.664,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.4294,0,-1.4835],[0.5126,0,-1.4835]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.111,0,-0.7363],[2.111,0,0.3871]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.4294,4.2,0],[0.5126,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.684,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.111,0,-1.4835]},{"id":"target_f0_goods_vault","kind":"room","at":[2.111,0,1.2652]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.684,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.111,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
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
  build,
  buildVisual,
});
