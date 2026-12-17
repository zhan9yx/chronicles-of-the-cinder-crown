/**
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 1 - Heavy Timberworks and Kiln Mill (Tier 3)
 * (c7_town_lumber_t3 / 领地重型水力大锯木厂三阶)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Grounded Cut-Granite Plinth & Dry-Carved West Waterwheel Flume (0.16m):
 *    Solid granite foundation (minY = 0, groundOffsetY = 0) with a dry-carved
 *    West-flank millrace channel exported via 3D waterLayout v2 (zero baked
 *    static water voxels) and stepped channel ends.
 *  - Rotating Cast-Iron & Oak Drive Waterwheel (kineticParts): Spoked waterwheel
 *    (named child mesh lumber_t3_drive_waterwheel driven by kineticParts spin)
 *    coupled via a forged-iron axle through the West stone bearing wall into
 *    the 1F heavy gang-saw hall.
 *  - Continuous 1:2 Switchback Timber Staircase (0.16m -> 3.36m): Wide 0.96m
 *    switchback staircase in the NW stairwell connecting the 1F sawmill floor
 *    (0.16m) via a mid-landing (1.76m) to the 2F kiln-drying and overseer loft
 *    (3.36m) with >= 2.0m headroom throughout.
 *  - Cantilevered South Log-Hoist Gantry, East Kiln Chimney & Verdigris Roof:
 *    clearBox-excavated South log-rail portal, North lumber-outfeed archway,
 *    East yard door, and 2F overseer catwalk doorway (zero glass in passages);
 *    tall iron-banded red-brick boiler chimney with continuous hollow smoke flue;
 *    verdigris-slate gable roof with clerestory monitor; night flume pier lamps,
 *    gang-saw work lights, recessed warm-gold industrial windows (glassPanes),
 *    and forestry guild banners (clothParts).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lumber_t3';

const VS = 0.08;
const W = 160;
const H = 152;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const FLUME_X0 = 14;
const FLUME_X1 = 30;
const FLUME_Z0 = 18;
const FLUME_Z1 = 108;

const PLAN_A = 34;
const PLAN_B = 138;
const PLAN_C = 22;
const PLAN_D = 98;
const MID_X = 86;
const MID_Z = 60;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m cut-granite sawmill floor
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m 2F kiln-drying loft & overseer catwalk
const PLATE = 80;           // 6.40m main hall roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_WHEEL = 'lumber_t3_drive_waterwheel';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

// 3D waterLayout v2: Dry-carved West waterwheel millrace flume (zero baked static water voxels)
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'west_sawmill_waterwheel_flume',
      shape: 'rect',
      minX: toX(FLUME_X0),
      maxX: toX(FLUME_X1),
      minZ: toZ(FLUME_Z0),
      maxZ: toZ(FLUME_Z1),
      floorY: toY(1),
      rimY: toY(2),
      surfaceY: toY(1.65),
      inlet: Object.freeze({ x: toX(22), y: toY(1.65), z: toZ(FLUME_Z0) }),
      outlet: Object.freeze({ x: toX(22), y: toY(1.65), z: toZ(FLUME_Z1) }),
    }),
  ]),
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

export const spec = Object.freeze({
  id: entryId,
  name: '领地重型水力大锯木厂三阶',
  nameEn: 'Heavy Timberworks and Kiln Mill (Tier 3)',
  districtId: 'territory_town_industrial_lumber',
  buildingRole: 'territory_lumber_t3',
  tier: 3,
  paletteKey: 'lumber_granite_oak_redpine_iron',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(25 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_log_rail_portal',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_lumber_outfeed_arch',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_kiln_yard_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(78),
      clearWidthM: +(15 * VS).toFixed(4),
      clearHeightM: +(26 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_gantry_catwalk_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'sawmill_hall_to_kiln_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(44), y: F1_M, z: toZ(84) }),
      end: Object.freeze({ x: toX(56), y: F2_M, z: toZ(84) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_sawmill_hall_1f',
      name: '一层水力重型锯木车间',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'kiln_drying_loft_2f',
      name: '二层烘干贮木阁楼与调度室',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: PLATE_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_gantry_overseer_catwalk',
      name: '二层龙门起吊监工栈桥',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(48), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(124), y: PLATE_M, z: toZ(108) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'heavy_gang_saw_frame', role: 'workbench', floor: 0, x: toX(MID_X), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_seasoned_lumber_rack', role: 'storage', floor: 0, x: toX(120), y: F1_M, z: toZ(66) }),
    Object.freeze({ id: 'overseer_dispatch_desk', role: 'desk', floor: 1, x: toX(116), y: F2_M, z: toZ(56) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_WHEEL,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(24), toY(20), toZ(MID_Z)]),
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sawmill_south_log_portal_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 8) }) }),
    }),
    Object.freeze({
      id: 'sawmill_east_yard_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B + 6), y: F1_M, z: toZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: F1_M, z: toZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 8), y: F1_M, z: toZ(78) }) }),
    }),
    Object.freeze({
      id: 'sawmill_waterwheel_drive_socket',
      part: MAT_WHEEL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(10), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(24), y: toY(20), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(8), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sawmill_gang_saw_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(102), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(94), y: F1_M, z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(104), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sawmill_lumber_stockpile_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: F1_M, z: toZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(118), y: F1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(110), y: F1_M, z: toZ(66) }) }),
    }),
    Object.freeze({
      id: 'sawmill_flume_water_draw_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(10), y: F1_M, z: toZ(36) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(14), y: toY(1.65), z: toZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(8), y: F1_M, z: toZ(36) }) }),
    }),
    Object.freeze({
      id: 'sawmill_work_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(70), y: F1_M, z: toZ(PLAN_D + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(70), y: toY(26), z: toZ(PLAN_D + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(70), y: F1_M, z: toZ(PLAN_D + 8) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sawmill_south_log_portal',
      kind: 'door',
      socket: 'sawmill_south_log_portal_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'sawmill_east_yard_door',
      kind: 'door',
      socket: 'sawmill_east_yard_door_socket',
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(78)]),
    }),
    Object.freeze({
      id: 'sawmill_waterwheel_drive',
      kind: 'control',
      socket: 'sawmill_waterwheel_drive_socket',
      node: MAT_WHEEL,
      at: Object.freeze([toX(24), toY(20), toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'sawmill_gang_saw_station',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sawmill_gang_saw_station_socket',
      at: Object.freeze([toX(94), F1_M, toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'sawmill_lumber_stockpile',
      kind: 'storage',
      socket: 'sawmill_lumber_stockpile_socket',
      accepts: Object.freeze(['wood', 'plank', 'timber', 'material']),
      slots: 20,
      at: Object.freeze([toX(118), F1_M, toZ(66)]),
    }),
    Object.freeze({
      id: 'sawmill_flume_water_draw',
      kind: 'water',
      socket: 'sawmill_flume_water_draw_socket',
      at: Object.freeze([toX(14), toY(1.65), toZ(36)]),
    }),
    Object.freeze({
      id: 'sawmill_work_lanterns',
      kind: 'light',
      socket: 'sawmill_work_lanterns_socket',
      at: Object.freeze([toX(70), toY(26), toZ(PLAN_D + 2)]),
    }),
  ]),
});

// Tier-3 Heavy Timberworks & Kiln Mill Palette (granite, dark oak, red pine, cold iron, verdigris slate, kiln brick)
const PAL = Object.freeze({
  plinthA: 0x595f6b,
  plinthB: 0x474c57,
  plinthTrim: 0x858d9c,
  cobbleA: 0x78756e,
  cobbleB: 0x636059,
  wallPrimary: 0xe8e2d5,
  wallSecondary: 0xc9c1b0,
  wallQuoin: 0x8a857b,
  timberDark: 0x453020,
  timberLight: 0x6b4c35,
  redPine: 0x8c5234,
  lumberFresh: 0x9c744c,
  lumberPale: 0xba9266,
  roofMain: 0x3b5c58,
  roofAlt: 0x2f4a47,
  roofRidge: 0xc79b4b,
  chimneyBrick: 0x7d4939,
  chimneyBrickAlt: 0x693b2d,
  bannerRed: 0x8f2d30,
  bannerGold: 0xd9a84c,
  metalIron: 0x363c45,
  metalBronze: 0xd9aa4c,
  windowGlow: 0xffe08a,
  hearthGlow: 0xff6e26,
});

function graniteTone(x, y, z) {
  return ((((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.plinthA : PAL.plinthB;
}

function cobbleTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.cobbleA : PAL.cobbleB;
}

function plasterTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3) === 0 ? PAL.wallSecondary : PAL.wallPrimary;
}

function roofTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
}

function brickTone(x, y, z) {
  return ((((x / 4) | 0) + ((y / 2) | 0) + ((z / 4) | 0)) & 1) === 0 ? PAL.chimneyBrick : PAL.chimneyBrickAlt;
}

/**
 * 1. Grounded Cut-Granite Plinth, Dry-Carved West Millrace Flume & Rotating Waterwheel.
 */
function buildPlinthFlumeAndWaterwheel(g) {
  // Full grounded granite apron (`y = 0..1`, minY = 0)
  g.box(8, 0, 14, 154, 0, 114, PAL.plinthB);
  g.box(10, 1, 16, 152, 1, 112, cobbleTone);

  // Dry-carved West waterwheel millrace channel (`x = 14..30, z = 18..108, floor y = 0, top = 1`)
  g.clearBox(FLUME_X0, 1, FLUME_Z0, FLUME_X1, 1, FLUME_Z1);
  // Low stone flume curbs on West edge with open ends & waterwheel stone pier lanterns
  g.box(FLUME_X0 - 3, 2, FLUME_Z0 + 6, FLUME_X0 - 1, 5, FLUME_Z1 - 6, graniteTone);
  g.box(FLUME_X0 - 3, 6, FLUME_Z0 + 6, FLUME_X0 - 1, 6, FLUME_Z1 - 6, PAL.plinthTrim);
  // Two stone pier lanterns along the West millrace bank (`z = 36`, `z = 84`)
  for (const lz of [36, 84]) {
    g.box(FLUME_X0 - 3, 7, lz - 1, FLUME_X0 - 1, 13, lz + 1, PAL.plinthTrim);
    g.box(FLUME_X0 - 3, 14, lz - 1, FLUME_X0 - 1, 17, lz + 1, PAL.metalIron, MAT_METAL);
    g.box(FLUME_X0 - 2, 15, lz, FLUME_X0 - 2, 16, lz, PAL.windowGlow, MAT_LAMP);
  }
  // Outer stone axle bearing pier in the West flume bank (`x = 12..15, z = 58..62, y = 2..22`)
  g.box(12, 2, MID_Z - 2, 15, 22, MID_Z + 2, graniteTone);
  g.box(12, 23, MID_Z - 2, 15, 24, MID_Z + 2, PAL.plinthTrim);

  // Spoked Oak & Cast-Iron Drive Waterwheel (`MAT_WHEEL`, centered at `x = 24, y = 20, z = MID_Z`, radius 15v)
  // Forged-iron drive axle connecting outer bearing pier (`x = 15`) through wheel into West hall wall (`x = 36`)
  g.box(15, 19, MID_Z - 1, 36, 21, MID_Z + 1, PAL.metalIron, MAT_WHEEL);
  // Heavy solid hub collar overlapping axle (`x = 20..28, y = 17..23, z = MID_Z-3..MID_Z+3`)
  g.box(20, 17, MID_Z - 3, 28, 23, MID_Z + 3, PAL.timberDark, MAT_WHEEL);
  // Wheel rim & paddle buckets (2x2 contiguous ring at radius 13..15, `x = 21..27`)
  for (let a = 0; a < 64; a += 1) {
    const theta = (a / 64) * Math.PI * 2;
    const dy = Math.round(Math.sin(theta) * 14);
    const dz = Math.round(Math.cos(theta) * 14);
    g.box(21, 20 + dy - 1, MID_Z + dz - 1, 27, 20 + dy + 1, MID_Z + dz + 1, PAL.redPine, MAT_WHEEL);
    if (a % 4 === 0) {
      const py = Math.round(Math.sin(theta) * 16);
      const pz = Math.round(Math.cos(theta) * 16);
      g.box(20, 20 + py - 1, MID_Z + pz - 1, 28, 20 + py + 1, MID_Z + pz + 1, PAL.timberDark, MAT_WHEEL);
    }
  }
  // Eight thick radial spokes connecting hub (`r = 3`) to rim (`r = 14`) cleanly face-to-face
  for (let s = 0; s < 8; s += 1) {
    const theta = (s / 8) * Math.PI * 2;
    for (let r = 3; r <= 14; r += 1) {
      const dy = Math.round(Math.sin(theta) * r);
      const dz = Math.round(Math.cos(theta) * r);
      g.box(23, 20 + dy - 1, MID_Z + dz - 1, 25, 20 + dy + 1, MID_Z + dz + 1, PAL.timberLight, MAT_WHEEL);
    }
  }
}

/**
 * 2. 1F Heavy Sawmill Hall, Log Carriage Rails, Gang-Saw Frame, East Yard Portico & Brick Chimney.
 */
function buildSawmillGroundFloorAndChimney(g, isLod1) {
  // 1F Perimeter Walls (`y = 2..39`): cut granite lower masonry (`y = 2..16`) + warm plaster & dark oak upper
  // South wall (`z = PLAN_D - WALL_T + 1..PLAN_D`)
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, 15, PLAN_D, graniteTone);
  g.box(PLAN_A, 16, PLAN_D - WALL_T + 1, PLAN_B, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  // North wall (`z = PLAN_C..PLAN_C + WALL_T - 1`)
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 15, PLAN_C + WALL_T - 1, graniteTone);
  g.box(PLAN_A, 16, PLAN_C, PLAN_B, 17, PLAN_C + WALL_T - 1, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);
  // West wall (`x = PLAN_A..PLAN_A + WALL_T - 1`)
  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, 15, PLAN_D, graniteTone);
  g.box(PLAN_A, 16, PLAN_C, PLAN_A + WALL_T - 1, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  // East wall (`x = PLAN_B - WALL_T + 1..PLAN_B`)
  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, 15, PLAN_D, graniteTone);
  g.box(PLAN_B - WALL_T + 1, 16, PLAN_C, PLAN_B, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_B - WALL_T + 1, 18, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Corner cut-stone quoins & heavy oak timber pilasters
  for (const qx of [PLAN_A, PLAN_B - 4]) {
    for (const qz of [PLAN_C, PLAN_D - 4]) {
      g.box(qx, 2, qz, qx + 4, FLOOR2_SLAB_Y0 - 1, qz + 4, PAL.wallQuoin);
    }
  }
  for (const tx of [54, 70, 102, 118]) {
    g.box(tx, 18, PLAN_C, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_C + 1, PAL.timberDark);
    g.box(tx, 18, PLAN_D - 1, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D, PAL.timberDark);
  }

  // Clear South Log-Rail Main Archway (`x = 74..98, y = 2..31`, 25v = 2.00m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 12, 31, PLAN_D + 2);
  g.box(MID_X - 14, 2, PLAN_D - 1, MID_X - 13, 32, PLAN_D + 1, PAL.plinthTrim);
  g.box(MID_X + 13, 2, PLAN_D - 1, MID_X + 14, 32, PLAN_D + 1, PAL.plinthTrim);
  g.box(MID_X - 14, 32, PLAN_D - 1, MID_X + 14, 34, PLAN_D + 1, PAL.timberDark);

  // Clear North Lumber-Outfeed Archway (`x = 78..94, y = 2..29`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR1_TOP, PLAN_C - 2, MID_X + 8, 29, PLAN_C + WALL_T + 1);
  g.box(MID_X - 10, 2, PLAN_C - 1, MID_X - 9, 30, PLAN_C + 1, PAL.plinthTrim);
  g.box(MID_X + 9, 2, PLAN_C - 1, MID_X + 10, 30, PLAN_C + 1, PAL.plinthTrim);
  g.box(MID_X - 10, 30, PLAN_C - 1, MID_X + 10, 32, PLAN_C + 1, PAL.timberDark);

  // Clear East Kiln-Yard Side Doorway (`z = 71..85, y = 2..27`, 15v = 1.20m wide, 26v = 2.08m tall)
  g.clearBox(PLAN_B - WALL_T - 1, FLOOR1_TOP, 71, PLAN_B + 2, 27, 85);
  g.box(PLAN_B - 1, 28, 70, PLAN_B + 1, 30, 86, PAL.timberDark);

  // 1F Recessed Industrial Windows (North, South flanking portal, West & East)
  for (const wx of [54, 108]) {
    g.clearBox(wx, 18, PLAN_C - 1, wx + 10, 31, PLAN_C + WALL_T);
    g.box(wx - 1, 17, PLAN_C, wx + 11, 17, PLAN_C + 3, PAL.plinthTrim);
  }
  for (const wx of [52, 110]) {
    g.clearBox(wx, 18, PLAN_D - WALL_T, wx + 10, 31, PLAN_D + 1);
    g.box(wx - 1, 17, PLAN_D - 3, wx + 11, 17, PLAN_D, PAL.plinthTrim);
  }

  // Twin Forged-Iron Log Carriage Rails running South-to-North through the 1F hall (`x = 80, 92`)
  g.box(80, 1, PLAN_C - 4, 81, 1, PLAN_D + 10, PAL.metalIron, MAT_METAL);
  g.box(91, 1, PLAN_C - 4, 92, 1, PLAN_D + 10, PAL.metalIron, MAT_METAL);
  // Heavy Timber Gang-Saw Frame astride the rails (`x = 76..96, z = 56..64, y = 2..36`, open underneath for log feed)
  g.box(76, 2, 56, 78, 36, 64, PAL.timberDark);
  g.box(94, 2, 56, 96, 36, 64, PAL.timberDark);
  g.box(76, 30, 56, 96, 34, 64, PAL.redPine);
  // Cold-iron vertical saw blades & brass flywheel on East side of gang-saw
  g.box(83, 8, 60, 83, 29, 60, PAL.metalIron, MAT_METAL);
  g.box(86, 8, 60, 86, 29, 60, PAL.metalIron, MAT_METAL);
  g.box(89, 8, 60, 89, 29, 60, PAL.metalIron, MAT_METAL);
  // Freshly sawn red-pine siege beam resting on log carriage (`x = 83..89, z = 50..72, y = 2..7`)
  g.box(83, 2, 50, 89, 7, 72, PAL.lumberFresh);
  g.box(84, 3, 49, 88, 6, 73, PAL.lumberPale);
  // Gang-saw work lantern mounted on East saw post (`x = 97, y = 22..26, z = 60`)
  g.box(96, 25, 59, 98, 26, 61, PAL.metalIron, MAT_METAL);
  g.box(97, 22, 59, 98, 24, 61, PAL.windowGlow, MAT_LAMP);

  // Interior East Seasoned Lumber Stockpile Rack (`x = 118..130, z = 54..72, y = 2..20`)
  g.box(118, 2, 54, 130, 10, 70, PAL.lumberFresh);
  g.box(119, 11, 55, 129, 17, 69, PAL.lumberPale);
  g.box(118, 6, 54, 130, 7, 70, PAL.metalIron, MAT_METAL);

  // Covered East Lumber-Stacking Portico (`x = 138..150, z = 60..96, y = 2..36`)
  for (const pz of [62, 78, 94]) {
    g.box(147, 2, pz, 149, 32, pz + 2, PAL.timberDark);
  }
  g.box(138, 32, 60, 150, 34, 96, PAL.roofMain);
  g.box(138, 35, 60, 145, 36, 96, PAL.roofAlt);
  // Stacked planks under East portico (`z = 62..70`)
  g.box(140, 2, 63, 146, 8, 70, PAL.lumberPale);

  // East-Rear Tall Red-Brick Steam Boiler & Kiln Chimney (`x = 138..148, z = 28..40, y = 2..144`)
  g.box(138, 2, 28, 148, 32, 40, graniteTone);
  g.box(139, 33, 29, 147, 142, 39, brickTone);
  g.box(138, 143, 28, 148, 145, 40, PAL.plinthTrim);
  // Iron reinforcement bands around red-brick chimney shaft
  if (!isLod1) {
    for (const cy of [52, 78, 104, 128]) {
      g.box(138, cy, 28, 148, cy + 1, 40, PAL.metalIron, MAT_METAL);
    }
  }
  // Genuine continuous hollow smoke flue (`x = 141..145, z = 32..36, y = 6..145`)
  g.clearBox(141, 6, 32, 145, 145, 36);
  // Interior boiler firebox arch facing West into 1F hall (`x = 134..141, z = 32..36, y = 3..14`)
  g.clearBox(134, 3, 32, 141, 14, 36);
  g.box(141, 3, 32, 144, 4, 36, PAL.hearthGlow, MAT_LAMP);

  // South Log-Portal Flanking Forged-Iron Work Lanterns (`x = 70`, `x = 102`, `z = PLAN_D + 1..3`)
  for (const lx of [70, 102]) {
    g.box(lx, 27, PLAN_D, lx + 2, 28, PLAN_D + 3, PAL.metalIron, MAT_METAL);
    g.box(lx, 22, PLAN_D + 1, lx + 2, 27, PLAN_D + 3, PAL.metalIron, MAT_METAL);
    g.box(lx + 1, 23, PLAN_D + 2, lx + 1, 25, PLAN_D + 2, PAL.windowGlow, MAT_LAMP);
  }
}

/**
 * 3. Floor 2 Kiln-Drying Loft, Cantilevered South Gantry Catwalk, Hoist Beam & Verdigris Roof.
 */
function buildUpperKilnLoftGantryAndRoof(g, isLod1) {
  // Floor 2 Heavy Timber Deck (`y = 40..41`)
  g.box(PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, PAL.timberLight);

  // 2F Half-Timbered Warm Plaster & Red-Pine Walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Heavy oak half-timbering bands & corner posts on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.timberDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.timberDark);
  for (const tx of [PLAN_A, 54, 70, 102, 118, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.timberDark);
  }

  // Clear 2F South Gantry Catwalk Archway (`x = 76..96, y = 42..69`, 21v = 1.68m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 10, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 10, 69, PLAN_D + 2);
  g.box(MID_X - 12, FLOOR2_TOP, PLAN_D - 1, MID_X - 11, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X + 11, FLOOR2_TOP, PLAN_D - 1, MID_X + 12, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X - 12, 70, PLAN_D - 1, MID_X + 12, 72, PLAN_D + 1, PAL.timberDark);

  // 2F Recessed Industrial Windows (South flanking catwalk, North, West & East)
  for (const wx of [52, 110]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 10, 66, PLAN_D + 1);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 10, 66, PLAN_C + WALL_T);
  }
  for (const wz of [38, 72]) {
    g.clearBox(PLAN_A - 1, 52, wz, PLAN_A + WALL_T, 65, wz + 9);
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 65, wz + 9);
  }

  // Cantilevered South Overseer Catwalk (`x = 48..124, z = 98..108, y = 40..41`) supported on oak corbels
  g.box(48, FLOOR2_SLAB_Y0, PLAN_D, 124, FLOOR2_SLAB_Y1, 108, PAL.timberLight);
  for (const bx of [50, 70, 102, 122]) {
    g.box(bx, 34, PLAN_D + 1, bx + 2, 39, PLAN_D + 3, PAL.timberDark);
    g.box(bx, 37, PLAN_D + 4, bx + 2, 39, PLAN_D + 7, PAL.timberDark);
  }
  // Catwalk timber safety balustrade (`y = 42..53`)
  g.box(48, 51, 107, 124, 53, 108, PAL.timberDark);
  g.box(48, 51, PLAN_D, 49, 53, 108, PAL.timberDark);
  g.box(123, 51, PLAN_D, 124, 53, 108, PAL.timberDark);
  for (let px = 48; px <= 124; px += 8) {
    g.box(px, FLOOR2_TOP, 107, px + 1, 51, 108, PAL.timberDark);
  }
  // Catwalk night work lanterns (`x = 70`, `x = 102`, `z = 107`)
  for (const lx of [70, 102]) {
    g.box(lx, 54, 107, lx + 1, 59, 108, PAL.metalIron, MAT_METAL);
    g.box(lx, 56, 107, lx + 1, 58, 108, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered Overhead Timber-and-Brass Log Hoist Gantry Beam (`x = 83..89, y = 74..78, z = 92..116`)
  g.box(MID_X - 3, 74, PLAN_D - 6, MID_X + 3, 78, 116, PAL.redPine);
  g.box(MID_X - 4, 73, 110, MID_X + 4, 79, 113, PAL.metalBronze, MAT_METAL);
  // Diagonal brace struts from gable wall to gantry beam
  for (let k = 0; k < 8; k += 1) {
    g.box(MID_X - 2, 79 + k, 108 - k, MID_X + 2, 81 + k, 110 - k, PAL.timberDark);
  }
  // Hanging forged-iron hoist chain & brass pulley block (`z = 111..112, y = 58..73`)
  g.box(MID_X, 62, 111, MID_X + 1, 73, 112, PAL.metalIron, MAT_METAL);
  g.box(MID_X - 2, 58, 110, MID_X + 2, 62, 113, PAL.metalBronze, MAT_METAL);

  // Interior 2F Kiln-Drying Slatted Timber Racks & Overseer Dispatch Desk (East half, clear of NW stairwell)
  g.box(112, FLOOR2_TOP, 48, 124, 51, 62, PAL.timberDark);
  g.box(114, 52, 50, 122, 53, 60, PAL.lumberPale);
  g.box(122, FLOOR2_TOP, 70, 132, 64, 90, PAL.redPine);
  g.box(120, 50, 72, 130, 54, 88, PAL.lumberFresh);

  // Verdigris-Slate Steep Gable Roof (`z = 18..104`, ridge along `z = 61`, thick = 3)
  const roofHalfZ = 43;
  const roofRise = 34;
  const roofMidZ = 61;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, roofTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, roofTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 2, ry, zN, plasterTone);
      g.box(PLAN_B - 2, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 2, ry, zS, plasterTone);
      g.box(PLAN_B - 2, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 5, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_A - 5, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 5, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 5, ry + 3, zS, PAL.timberDark);
    }
  }
  // Raised Clerestory Monitor Vent along roof ridge (`x = 56..116, z = 54..68, y = 112..126`)
  g.box(56, 110, 54, 116, 120, 68, PAL.timberDark);
  g.box(54, 121, 52, 118, 123, 70, PAL.roofMain);
  g.box(56, 124, 55, 116, 125, 67, PAL.roofAlt);
  // Gilded bronze ridge cresting (`y = 126..127`)
  g.box(54, 126, 60, 118, 127, 62, PAL.roofRidge, MAT_METAL);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Timber Staircase in NW Stairwell (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 38..62, z = 28..83, y = 40..41`) for >= 2.0m headroom
  g.clearBox(38, FLOOR2_SLAB_Y0, 28, 62, FLOOR2_SLAB_Y1, 83);

  // Flight 1: West run ascending South-to-North (`x = 38..49`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z1 = 84 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(2, sy - 3);
    g.box(38, baseY, z0, 49, Math.max(baseY, sy - 1), z1, PAL.timberLight);
    g.box(38, sy, z0, 49, sy, z1, PAL.lumberFresh);
  }

  // Mid-Landing (`x = 38..62, z = 28..44, y = 20..21`, top = 22 = 1.76m)
  g.box(38, 19, 28, 62, 20, 44, PAL.timberDark);
  g.box(38, 21, 28, 62, 21, 44, PAL.lumberFresh);
  for (const [px, pz] of [[38, 28], [60, 28], [38, 42], [60, 42]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.timberDark);
  }

  // Flight 2: East run ascending North-to-South (`x = 51..62`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z0 = 44 + s * 2;
    const z1 = z0 + 2;
    const sy = 22 + s;
    const baseY = Math.max(20, sy - 3);
    g.box(51, baseY, z0, 62, Math.max(baseY, sy - 1), z1, PAL.timberLight);
    g.box(51, sy, z0, 62, sy, z1, PAL.lumberFresh);
  }

  // Divider post & 2F stairwell safety balustrades (leaving top landing `x = 51..62, z = 84` open)
  g.box(50, 2, 44, 50, 52, 45, PAL.timberDark);
  g.box(63, FLOOR2_TOP, 28, 63, 52, 83, PAL.timberDark);
  g.box(38, FLOOR2_TOP, 84, 50, 52, 84, PAL.timberDark);
  g.box(63, 51, 28, 64, 52, 84, PAL.timberLight);
  g.box(38, 51, 84, 50, 52, 85, PAL.timberLight);
}

function buildGlassPanes() {
  const panes = [];
  // 1F South & North warm industrial workshop windows
  for (const wx of [57, 115]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(24.5), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  for (const wx of [59, 113]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(24.5), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  // 2F South & North kiln-loft windows
  for (const wx of [57, 115]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe096,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe096,
      })
    );
  }
  // 2F West & East tall industrial windows
  for (const wz of [42.5, 76.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffe096,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffe096,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'lumber_guild_banner_south_west',
      position: Object.freeze([toX(70), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.5, 1.35]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.3,
      phase: 0.4,
    }),
    Object.freeze({
      name: 'lumber_guild_banner_south_east',
      position: Object.freeze([toX(102), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.5, 1.35]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.3,
      phase: 1.9,
    }),
    Object.freeze({
      name: 'lumber_kiln_banner_east',
      position: Object.freeze([toX(PLAN_B + 1.2), toY(68), toZ(56)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([0.46, 1.25]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.2,
      phase: 1.1,
    }),
    Object.freeze({
      name: 'lumber_flume_banner_west',
      position: Object.freeze([toX(PLAN_A - 1.2), toY(68), toZ(56)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([0.46, 1.25]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.2,
      phase: 2.5,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildPlinthFlumeAndWaterwheel(g);
  buildSawmillGroundFloorAndChimney(g, isLod1);
  buildUpperKilnLoftGantryAndRoof(g, isLod1);
  buildSwitchbackStaircase(g);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.redPine, 1.0);

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  WATER_LAYOUT_V2,
  build,
};
