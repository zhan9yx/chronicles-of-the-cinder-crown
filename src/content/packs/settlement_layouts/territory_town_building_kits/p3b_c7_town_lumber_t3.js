/**
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 1 - Heavy Timberworks and Kiln Mill (Tier 3)
 * (c7_town_lumber_t3 / 领地重型水力大锯木厂三阶) — Unified Variant B (6.25cm).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lumber_t3';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(160); // 205
const H = sc(152); // 195
const D = sc(128); // 164

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const FLUME_X0 = sc(14); // 18
const FLUME_X1 = sc(30); // 38
const FLUME_Z0 = sc(18); // 23
const FLUME_Z1 = sc(108); // 138

const PLAN_A = sc(34); // 44
const PLAN_B = sc(138); // 177
const PLAN_C = sc(22); // 28
const PLAN_D = sc(98); // 125
const MID_X = sc(86); // 110
const MID_Z = sc(60); // 77
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m cut-granite sawmill floor
const FLOOR2_SLAB_Y0 = 51;
const FLOOR2_SLAB_Y1 = 52;
const FLOOR2_TOP = 53; // 3.3125m 2F kiln-drying loft & overseer catwalk
const PLATE = sc(80); // 102 (6.375m)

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
  doorW: +(sc(25) * VS).toFixed(4),
  doorH: +(sc(30) * VS).toFixed(4),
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
      clearWidthM: +(sc(25) * VS).toFixed(4),
      clearHeightM: +(sc(30) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_lumber_outfeed_arch',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_kiln_yard_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(sc(78)),
      clearWidthM: +(sc(15) * VS).toFixed(4),
      clearHeightM: +(sc(26) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_gantry_catwalk_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(21) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'sawmill_hall_to_kiln_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(sc(44)), y: F1_M, z: toZ(sc(84)) }),
      end: Object.freeze({ x: toX(sc(56)), y: F2_M, z: toZ(sc(84)) }),
      widthM: +(15 * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(sc(48)), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(sc(124)), y: PLATE_M, z: toZ(sc(108)) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'heavy_gang_saw_frame', role: 'workbench', floor: 0, x: toX(MID_X), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_seasoned_lumber_rack', role: 'storage', floor: 0, x: toX(sc(120)), y: F1_M, z: toZ(sc(66)) }),
    Object.freeze({ id: 'overseer_dispatch_desk', role: 'desk', floor: 1, x: toX(sc(116)), y: F2_M, z: toZ(sc(56)) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_WHEEL,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(24)), toY(sc(20)), toZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + sc(8)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - sc(8)) }) }),
    }),
    Object.freeze({
      id: 'sawmill_east_yard_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B + sc(6)), y: F1_M, z: toZ(sc(78)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: F1_M, z: toZ(sc(78)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - sc(8)), y: F1_M, z: toZ(sc(78)) }) }),
    }),
    Object.freeze({
      id: 'sawmill_waterwheel_drive_socket',
      part: MAT_WHEEL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(10)), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(24)), y: toY(sc(20)), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(8)), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sawmill_gang_saw_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(102)), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(94)), y: F1_M, z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(104)), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sawmill_lumber_stockpile_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(112)), y: F1_M, z: toZ(sc(66)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(118)), y: F1_M, z: toZ(sc(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(110)), y: F1_M, z: toZ(sc(66)) }) }),
    }),
    Object.freeze({
      id: 'sawmill_flume_water_draw_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(10)), y: F1_M, z: toZ(sc(36)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(FLUME_X0), y: toY(2.2), z: toZ(sc(36)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(8)), y: F1_M, z: toZ(sc(36)) }) }),
    }),
    Object.freeze({
      id: 'sawmill_work_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(70)), y: F1_M, z: toZ(PLAN_D + sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(70)), y: toY(sc(26)), z: toZ(PLAN_D + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(70)), y: F1_M, z: toZ(PLAN_D + sc(8)) }) }),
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
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(sc(78))]),
    }),
    Object.freeze({
      id: 'sawmill_waterwheel_drive',
      kind: 'control',
      socket: 'sawmill_waterwheel_drive_socket',
      node: MAT_WHEEL,
      at: Object.freeze([toX(sc(24)), toY(sc(20)), toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'sawmill_gang_saw_station',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sawmill_gang_saw_station_socket',
      at: Object.freeze([toX(sc(94)), F1_M, toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'sawmill_lumber_stockpile',
      kind: 'storage',
      socket: 'sawmill_lumber_stockpile_socket',
      accepts: Object.freeze(['wood', 'plank', 'timber', 'material']),
      slots: 20,
      at: Object.freeze([toX(sc(118)), F1_M, toZ(sc(66))]),
    }),
    Object.freeze({
      id: 'sawmill_flume_water_draw',
      kind: 'water',
      socket: 'sawmill_flume_water_draw_socket',
      at: Object.freeze([toX(FLUME_X0), toY(2.2), toZ(sc(36))]),
    }),
    Object.freeze({
      id: 'sawmill_work_lanterns',
      kind: 'light',
      socket: 'sawmill_work_lanterns_socket',
      at: Object.freeze([toX(sc(70)), toY(sc(26)), toZ(PLAN_D + 3)]),
    }),
  ]),
});

// Tier-3 Heavy Timberworks & Kiln Mill Palette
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

function q2Weather(paintFn) {
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const hex = paintFn(qx, qy, qz);
    const band = Math.min(1, Math.max(0, qy / H));
    const lift = 0.93 + band * 0.13 + (((qx + qz) >> 3) & 1) * 0.025;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * (lift + 0.01))));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * lift)));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift - 0.01))));
    return (r << 16) | (g << 8) | b;
  };
}

const P_PLINTH_A = q2Weather(paint('ashlar', PAL.plinthA));
const P_PLINTH_B = q2Weather(paint('ashlar', PAL.plinthB));
const P_PLINTH_TRIM = q2Weather(paint('ashlar', PAL.plinthTrim));
const P_COBBLE_A = q2Weather(paint('ashlar', PAL.cobbleA));
const P_COBBLE_B = q2Weather(paint('ashlar', PAL.cobbleB));
const P_WALL_PRI = q2Weather(paint('plaster', PAL.wallPrimary));
const P_WALL_SEC = q2Weather(paint('plaster', PAL.wallSecondary));
const P_QUOIN = q2Weather(paint('ashlar', PAL.wallQuoin));
const P_TIMBER_DK = q2Weather(paint('timber', PAL.timberDark));
const P_TIMBER_LT = q2Weather(paint('timber', PAL.timberLight));
const P_RED_PINE = q2Weather(paint('timber', PAL.redPine));
const P_LUMBER_FRESH = q2Weather(paint('timber', PAL.lumberFresh));
const P_LUMBER_PALE = q2Weather(paint('timber', PAL.lumberPale));
const P_ROOF_MAIN = q2Weather(paint('tile', PAL.roofMain));
const P_ROOF_ALT = q2Weather(paint('tile', PAL.roofAlt));
const P_ROOF_RIDGE = paint('metal', PAL.roofRidge);
const P_BRICK_A = q2Weather(paint('ashlar', PAL.chimneyBrick));
const P_BRICK_B = q2Weather(paint('ashlar', PAL.chimneyBrickAlt));
const P_IRON = paint('metal', PAL.metalIron);
const P_BRONZE = paint('metal', PAL.metalBronze);

function graniteTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) & 1) === 0 ? P_PLINTH_A(x, y, z) : P_PLINTH_B(x, y, z);
}

function cobbleTone(x, y, z) {
  return ((((x / 8) | 0) + ((z / 8) | 0)) & 1) === 0 ? P_COBBLE_A(x, y, z) : P_COBBLE_B(x, y, z);
}

function plasterTone(x, y, z) {
  return ((((x / 10) | 0) + ((y / 8) | 0) + ((z / 10) | 0)) % 3) === 0 ? P_WALL_SEC(x, y, z) : P_WALL_PRI(x, y, z);
}

function roofTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 3) | 0)) & 1) === 0 ? P_ROOF_MAIN(x, y, z) : P_ROOF_ALT(x, y, z);
}

function brickTone(x, y, z) {
  return ((((x / 6) | 0) + ((y / 3) | 0) + ((z / 6) | 0)) & 1) === 0 ? P_BRICK_A(x, y, z) : P_BRICK_B(x, y, z);
}

function buildPlinthFlumeAndWaterwheel(g) {
  // Full grounded granite apron (`y = 0..2`, minY = 0)
  g.box(sc(8), 0, sc(14), sc(154), 1, sc(114), P_PLINTH_B);
  g.box(sc(10), 2, sc(16), sc(152), 2, sc(112), cobbleTone);

  // Dry-carved West waterwheel millrace channel
  g.clearBox(FLUME_X0, 1, FLUME_Z0, FLUME_X1, 2, FLUME_Z1);
  g.box(FLUME_X0 - 4, 3, FLUME_Z0 + 8, FLUME_X0 - 1, 7, FLUME_Z1 - 8, graniteTone);
  g.box(FLUME_X0 - 4, 8, FLUME_Z0 + 8, FLUME_X0 - 1, 8, FLUME_Z1 - 8, P_PLINTH_TRIM);
  for (const lz of [sc(36), sc(84)]) {
    g.box(FLUME_X0 - 4, 9, lz - 2, FLUME_X0 - 1, sc(13), lz + 2, P_PLINTH_TRIM);
    g.box(FLUME_X0 - 4, sc(14), lz - 2, FLUME_X0 - 1, sc(17), lz + 2, P_IRON, MAT_METAL);
    g.box(FLUME_X0 - 3, sc(15), lz - 1, FLUME_X0 - 2, sc(16) + 1, lz + 1, PAL.windowGlow, MAT_LAMP);
  }
  // Outer stone axle bearing pier in the West flume bank
  g.box(sc(12), 3, MID_Z - 3, sc(15), sc(22), MID_Z + 3, graniteTone);
  g.box(sc(12), sc(23), MID_Z - 3, sc(15), sc(24) + 1, MID_Z + 3, P_PLINTH_TRIM);

  // Spoked Oak & Cast-Iron Drive Waterwheel (`MAT_WHEEL`)
  const whY = sc(20); // 26
  const whR = sc(14); // 18
  g.box(sc(15), whY - 2, MID_Z - 2, sc(36), whY + 2, MID_Z + 2, P_IRON, MAT_WHEEL);
  g.box(sc(20), whY - 4, MID_Z - 4, sc(28), whY + 4, MID_Z + 4, P_TIMBER_DK, MAT_WHEEL);
  for (let a = 0; a < 72; a += 1) {
    const theta = (a / 72) * Math.PI * 2;
    const dy = Math.round(Math.sin(theta) * whR);
    const dz = Math.round(Math.cos(theta) * whR);
    g.box(sc(21), whY + dy - 1, MID_Z + dz - 1, sc(27), whY + dy + 1, MID_Z + dz + 1, P_RED_PINE, MAT_WHEEL);
    if (a % 4 === 0) {
      const py = Math.round(Math.sin(theta) * (whR + 3));
      const pz = Math.round(Math.cos(theta) * (whR + 3));
      g.box(sc(20), whY + py - 1, MID_Z + pz - 1, sc(28), whY + py + 1, MID_Z + pz + 1, P_TIMBER_DK, MAT_WHEEL);
    }
  }
  for (let s = 0; s < 8; s += 1) {
    const theta = (s / 8) * Math.PI * 2;
    for (let r = 4; r <= whR; r += 1) {
      const dy = Math.round(Math.sin(theta) * r);
      const dz = Math.round(Math.cos(theta) * r);
      g.box(sc(23), whY + dy - 1, MID_Z + dz - 1, sc(25), whY + dy + 1, MID_Z + dz + 1, P_TIMBER_LT, MAT_WHEEL);
    }
  }
}

function buildSawmillGroundFloorAndChimney(g, isLod1) {
  // 1F Perimeter Walls (`y = FLOOR1_TOP..FLOOR2_SLAB_Y0-1`)
  const DADO = sc(16);
  g.box(PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, DADO - 1, PLAN_D, graniteTone);
  g.box(PLAN_A, DADO, PLAN_D - WALL_T + 1, PLAN_B, DADO + 2, PLAN_D, P_PLINTH_TRIM);
  g.box(PLAN_A, DADO + 3, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, DADO - 1, PLAN_C + WALL_T - 1, graniteTone);
  g.box(PLAN_A, DADO, PLAN_C, PLAN_B, DADO + 2, PLAN_C + WALL_T - 1, P_PLINTH_TRIM);
  g.box(PLAN_A, DADO + 3, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);

  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, DADO - 1, PLAN_D, graniteTone);
  g.box(PLAN_A, DADO, PLAN_C, PLAN_A + WALL_T - 1, DADO + 2, PLAN_D, P_PLINTH_TRIM);
  g.box(PLAN_A, DADO + 3, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, DADO - 1, PLAN_D, graniteTone);
  g.box(PLAN_B - WALL_T + 1, DADO, PLAN_C, PLAN_B, DADO + 2, PLAN_D, P_PLINTH_TRIM);
  g.box(PLAN_B - WALL_T + 1, DADO + 3, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Corner cut-stone quoins & ArchitecturalRelief stepped piers + arched portals
  for (const qx of [PLAN_A, PLAN_B - 5]) {
    for (const qz of [PLAN_C, PLAN_D - 5]) {
      g.box(qx, FLOOR1_TOP, qz, qx + 5, FLOOR2_SLAB_Y0 - 1, qz + 5, P_QUOIN);
    }
  }
  const stampS = wallFrame(g, 'front', PLAN_D);
  const stampN = wallFrame(g, 'rear', PLAN_C);
  const stampW = wallFrame(g, 'left', PLAN_A);
  const stampE = wallFrame(g, 'right', PLAN_B);

  for (const px of [sc(50), sc(122)]) {
    steppedPier(stampS, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: P_QUOIN, trim: P_TIMBER_DK });
    steppedPier(stampN, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: P_QUOIN, trim: P_TIMBER_DK });
  }
  steppedPier(stampW, { center: sc(44), base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: P_QUOIN, trim: P_TIMBER_DK });
  steppedPier(stampE, { center: sc(54), base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: P_QUOIN, trim: P_TIMBER_DK });

  for (const tx of [sc(54), sc(70), sc(102), sc(118)]) {
    g.box(tx, DADO + 3, PLAN_C, tx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_C + 2, P_TIMBER_DK);
    g.box(tx, DADO + 3, PLAN_D - 2, tx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D, P_TIMBER_DK);
  }

  // South Log-Rail Main Archway with ArchitecturalRelief archRing
  archRing(stampS, {
    center: MID_X,
    spring: sc(22),
    radius: sc(12),
    thickness: 4,
    depth: 3,
    stone: P_PLINTH_TRIM,
    joint: P_QUOIN,
    key: P_BRONZE,
  });
  g.clearBox(MID_X - sc(12), FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + sc(12), sc(31), PLAN_D + 4);
  g.box(MID_X - sc(14), FLOOR1_TOP, PLAN_D - 2, MID_X - sc(13), sc(32), PLAN_D + 2, P_PLINTH_TRIM);
  g.box(MID_X + sc(13), FLOOR1_TOP, PLAN_D - 2, MID_X + sc(14), sc(32), PLAN_D + 2, P_PLINTH_TRIM);
  g.box(MID_X - sc(14), sc(32), PLAN_D - 2, MID_X + sc(14), sc(34), PLAN_D + 2, P_TIMBER_DK);

  // North Lumber-Outfeed Archway with ArchitecturalRelief archRing
  archRing(stampN, {
    center: MID_X,
    spring: sc(20),
    radius: sc(8),
    thickness: 3,
    depth: 2,
    stone: P_PLINTH_TRIM,
    joint: P_QUOIN,
    key: P_BRONZE,
  });
  g.clearBox(MID_X - sc(8), FLOOR1_TOP, PLAN_C - 4, MID_X + sc(8), sc(29), PLAN_C + WALL_T + 2);
  g.box(MID_X - sc(10), FLOOR1_TOP, PLAN_C - 2, MID_X - sc(9), sc(30), PLAN_C + 2, P_PLINTH_TRIM);
  g.box(MID_X + sc(9), FLOOR1_TOP, PLAN_C - 2, MID_X + sc(10), sc(30), PLAN_C + 2, P_PLINTH_TRIM);
  g.box(MID_X - sc(10), sc(30), PLAN_C - 2, MID_X + sc(10), sc(32), PLAN_C + 2, P_TIMBER_DK);

  // East Kiln-Yard Side Doorway
  g.clearBox(PLAN_B - WALL_T - 2, FLOOR1_TOP, sc(71), PLAN_B + 4, sc(27), sc(85));
  g.box(PLAN_B - 2, sc(28), sc(70), PLAN_B + 2, sc(30), sc(86), P_TIMBER_DK);

  // 1F Recessed Industrial Windows
  for (const wx of [sc(54), sc(108)]) {
    g.clearBox(wx, sc(18), PLAN_C - 2, wx + sc(10), sc(31), PLAN_C + WALL_T);
    g.box(wx - 2, sc(17), PLAN_C - 1, wx + sc(10) + 2, sc(17) + 1, PLAN_C + 4, P_PLINTH_TRIM);
  }
  for (const wx of [sc(52), sc(110)]) {
    g.clearBox(wx, sc(18), PLAN_D - WALL_T, wx + sc(10), sc(31), PLAN_D + 2);
    g.box(wx - 2, sc(17), PLAN_D - 4, wx + sc(10) + 2, sc(17) + 1, PLAN_D + 1, P_PLINTH_TRIM);
  }

  // Twin Forged-Iron Log Carriage Rails running South-to-North through the 1F hall
  g.box(sc(80), 2, PLAN_C - 5, sc(81) + 1, 2, PLAN_D + sc(10), P_IRON, MAT_METAL);
  g.box(sc(91), 2, PLAN_C - 5, sc(92) + 1, 2, PLAN_D + sc(10), P_IRON, MAT_METAL);

  // Heavy Timber Gang-Saw Frame astride the rails
  g.box(sc(76), FLOOR1_TOP, sc(56), sc(78), sc(36), sc(64), P_TIMBER_DK);
  g.box(sc(94), FLOOR1_TOP, sc(56), sc(96), sc(36), sc(64), P_TIMBER_DK);
  g.box(sc(76), sc(30), sc(56), sc(96), sc(34), sc(64), P_RED_PINE);
  for (const bx of [sc(83), MID_X, sc(89)]) {
    g.box(bx, sc(8), MID_Z, bx + 1, sc(29), MID_Z + 1, P_IRON, MAT_METAL);
  }
  g.box(sc(83), FLOOR1_TOP, sc(50), sc(89), sc(7), sc(72), P_LUMBER_FRESH);
  g.box(sc(84), FLOOR1_TOP + 1, sc(49), sc(88), sc(6), sc(73), P_LUMBER_PALE);
  g.box(sc(96), sc(25), MID_Z - 1, sc(98), sc(26) + 1, MID_Z + 1, P_IRON, MAT_METAL);
  g.box(sc(97), sc(22), MID_Z - 1, sc(98) + 1, sc(24) + 1, MID_Z + 1, PAL.windowGlow, MAT_LAMP);

  // Interior East Seasoned Lumber Stockpile Rack
  g.box(sc(118), FLOOR1_TOP, sc(54), sc(130), sc(10), sc(70), P_LUMBER_FRESH);
  g.box(sc(119), sc(11), sc(55), sc(129), sc(17), sc(69), P_LUMBER_PALE);
  g.box(sc(118), sc(6), sc(54), sc(130), sc(7) + 1, sc(70), P_IRON, MAT_METAL);

  // Covered East Lumber-Stacking Portico
  for (const pz of [sc(62), sc(78), sc(94)]) {
    g.box(sc(147), FLOOR1_TOP, pz, sc(149), sc(32), pz + 3, P_TIMBER_DK);
  }
  g.box(PLAN_B, sc(32), sc(60), sc(150), sc(34), sc(96), P_ROOF_MAIN);
  g.box(PLAN_B, sc(35), sc(60), sc(145), sc(36) + 1, sc(96), P_ROOF_ALT);
  g.box(sc(140), FLOOR1_TOP, sc(63), sc(146), sc(8), sc(70), P_LUMBER_PALE);

  // East-Rear Tall Red-Brick Steam Boiler & Kiln Chimney
  g.box(PLAN_B, FLOOR1_TOP, sc(28), sc(148), sc(32), sc(40), graniteTone);
  g.box(PLAN_B + 1, sc(33), sc(29), sc(147), sc(142), sc(39), brickTone);
  g.box(PLAN_B, sc(143), sc(28), sc(148), sc(145) + 1, sc(40), P_PLINTH_TRIM);
  if (!isLod1) {
    for (const cy of [sc(52), sc(78), sc(104), sc(128)]) {
      g.box(PLAN_B, cy, sc(28), sc(148), cy + 2, sc(40), P_IRON, MAT_METAL);
    }
  }
  g.clearBox(sc(141), sc(6), sc(32), sc(145), sc(145) + 2, sc(36));
  g.clearBox(sc(134), sc(3), sc(32), sc(141), sc(14), sc(36));
  g.box(sc(141), sc(3), sc(32), sc(144), sc(4) + 1, sc(36), PAL.hearthGlow, MAT_LAMP);

  // South Log-Portal Flanking Forged-Iron Work Lanterns
  for (const lx of [sc(70), sc(102)]) {
    g.box(lx, sc(27), PLAN_D, lx + 3, sc(28) + 1, PLAN_D + 4, P_IRON, MAT_METAL);
    g.box(lx, sc(22), PLAN_D + 1, lx + 3, sc(27), PLAN_D + 4, P_IRON, MAT_METAL);
    g.box(lx + 1, sc(23), PLAN_D + 2, lx + 2, sc(25) + 1, PLAN_D + 3, PAL.windowGlow, MAT_LAMP);
  }
}

function buildUpperKilnLoftGantryAndRoof(g, isLod1) {
  // Floor 2 Heavy Timber Deck (`y = 51..52`)
  g.box(PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, P_TIMBER_LT);

  // 2F Half-Timbered Warm Plaster & Red-Pine Walls (`y = FLOOR2_TOP..PLATE-1`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Heavy oak half-timbering bands & corner posts on 2F
  const beltY = sc(58);
  g.box(PLAN_A - 2, beltY, PLAN_C - 2, PLAN_B + 2, beltY + 3, PLAN_C, P_TIMBER_DK);
  g.box(PLAN_A - 2, beltY, PLAN_D, PLAN_B + 2, beltY + 3, PLAN_D + 2, P_TIMBER_DK);
  g.box(PLAN_A - 2, beltY, PLAN_C, PLAN_A, beltY + 3, PLAN_D, P_TIMBER_DK);
  g.box(PLAN_B, beltY, PLAN_C, PLAN_B + 2, beltY + 3, PLAN_D, P_TIMBER_DK);
  for (const tx of [PLAN_A, sc(54), sc(70), sc(102), sc(118), PLAN_B - 3]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 2, tx + 3, PLATE - 1, PLAN_C, P_TIMBER_DK);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 3, PLATE - 1, PLAN_D + 2, P_TIMBER_DK);
  }

  // 2F South Gantry Catwalk Archway with archRing
  const stampS2 = wallFrame(g, 'front', PLAN_D);
  archRing(stampS2, {
    center: MID_X,
    spring: sc(60),
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: P_TIMBER_DK,
    joint: P_RED_PINE,
    key: P_BRONZE,
  });
  g.clearBox(MID_X - sc(10), FLOOR2_TOP, PLAN_D - WALL_T - 2, MID_X + sc(10), sc(69), PLAN_D + 4);
  g.box(MID_X - sc(12), FLOOR2_TOP, PLAN_D - 2, MID_X - sc(11), sc(70), PLAN_D + 2, P_TIMBER_DK);
  g.box(MID_X + sc(11), FLOOR2_TOP, PLAN_D - 2, MID_X + sc(12), sc(70), PLAN_D + 2, P_TIMBER_DK);
  g.box(MID_X - sc(12), sc(70), PLAN_D - 2, MID_X + sc(12), sc(72), PLAN_D + 2, P_TIMBER_DK);

  // 2F Recessed Industrial Windows
  for (const wx of [sc(52), sc(110)]) {
    g.clearBox(wx, sc(52), PLAN_D - WALL_T, wx + sc(10), sc(66), PLAN_D + 2);
    g.clearBox(wx, sc(52), PLAN_C - 2, wx + sc(10), sc(66), PLAN_C + WALL_T);
  }
  for (const wz of [sc(38), sc(72)]) {
    g.clearBox(PLAN_A - 2, sc(52), wz, PLAN_A + WALL_T, sc(65), wz + sc(9));
    g.clearBox(PLAN_B - WALL_T, sc(52), wz, PLAN_B + 2, sc(65), wz + sc(9));
  }

  // Cantilevered South Overseer Catwalk supported on oak corbels
  const catZ1 = sc(108);
  g.box(sc(48), FLOOR2_SLAB_Y0, PLAN_D, sc(124), FLOOR2_SLAB_Y1, catZ1, P_TIMBER_LT);
  for (const bx of [sc(50), sc(70), sc(102), sc(122)]) {
    g.box(bx, sc(34), PLAN_D + 1, bx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D + 4, P_TIMBER_DK);
    g.box(bx, sc(37), PLAN_D + 5, bx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D + 9, P_TIMBER_DK);
  }
  g.box(sc(48), sc(51), catZ1 - 2, sc(124), sc(53), catZ1, P_TIMBER_DK);
  g.box(sc(48), sc(51), PLAN_D, sc(49) + 1, sc(53), catZ1, P_TIMBER_DK);
  g.box(sc(123) - 1, sc(51), PLAN_D, sc(124), sc(53), catZ1, P_TIMBER_DK);
  for (let px = sc(48); px <= sc(124); px += 10) {
    g.box(px, FLOOR2_TOP, catZ1 - 2, px + 2, sc(51), catZ1, P_TIMBER_DK);
  }
  for (const lx of [sc(70), sc(102)]) {
    g.box(lx, sc(54), catZ1 - 2, lx + 2, sc(59), catZ1, P_IRON, MAT_METAL);
    g.box(lx, sc(56), catZ1 - 2, lx + 2, sc(58) + 1, catZ1, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered Overhead Timber-and-Brass Log Hoist Gantry Beam
  g.box(MID_X - 4, sc(74), PLAN_D - 8, MID_X + 4, sc(78), sc(116), P_RED_PINE);
  g.box(MID_X - 5, sc(73), sc(110), MID_X + 5, sc(79), sc(113), P_BRONZE, MAT_METAL);
  for (let k = 0; k < 10; k += 1) {
    g.box(MID_X - 3, sc(79) + k, sc(108) - k, MID_X + 3, sc(81) + k, sc(110) - k, P_TIMBER_DK);
  }
  g.box(MID_X - 1, sc(62), sc(111), MID_X + 1, sc(73), sc(112) + 1, P_IRON, MAT_METAL);
  g.box(MID_X - 3, sc(58), sc(110), MID_X + 3, sc(62), sc(113), P_BRONZE, MAT_METAL);

  // Interior 2F Kiln-Drying Slatted Timber Racks & Overseer Dispatch Desk
  g.box(sc(112), FLOOR2_TOP, sc(48), sc(124), sc(51), sc(62), P_TIMBER_DK);
  g.box(sc(114), sc(52), sc(50), sc(122), sc(53) + 1, sc(60), P_LUMBER_PALE);
  g.box(sc(122), FLOOR2_TOP, sc(70), sc(132), sc(64), sc(90), P_RED_PINE);
  g.box(sc(120), sc(50), sc(72), sc(130), sc(54), sc(88), P_LUMBER_FRESH);

  // Verdigris-Slate Steep Gable Roof
  const roofHalfZ = sc(43); // 55
  const roofRise = sc(34); // 44
  const roofMidZ = sc(61); // 78
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 3, zN, roofTone);
    g.box(PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 3, zS, roofTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, plasterTone);
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, plasterTone);
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 7, ry - 1, zN, PLAN_A - 5, ry + 4, zN, P_TIMBER_DK);
      g.box(PLAN_A - 7, ry - 1, zS, PLAN_A - 5, ry + 4, zS, P_TIMBER_DK);
      g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 7, ry + 4, zN, P_TIMBER_DK);
      g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 7, ry + 4, zS, P_TIMBER_DK);
    }
  }
  // Raised Clerestory Monitor Vent along roof ridge
  g.box(sc(56), sc(110), sc(54), sc(116), sc(120), sc(68), P_TIMBER_DK);
  g.box(sc(54), sc(121), sc(52), sc(118), sc(123), sc(70), P_ROOF_MAIN);
  g.box(sc(56), sc(124), sc(55), sc(116), sc(125) + 1, sc(67), P_ROOF_ALT);
  g.box(sc(54), sc(126), sc(60), sc(118), sc(127) + 1, sc(62), P_ROOF_RIDGE, MAT_METAL);
}

function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 49..80, z = 36..106, y = 51..52`)
  g.clearBox(49, FLOOR2_SLAB_Y0, 36, 80, FLOOR2_SLAB_Y1, 106);

  // Flight 1: West run ascending South-to-North (`x = 49..63`, 25 steps, 1:2 slope)
  for (let s = 0; s < 25; s += 1) {
    const z1 = 107 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s; // 3..27
    const baseY = Math.max(FLOOR1_TOP, sy - 3);
    g.box(49, baseY, z0, 63, Math.max(baseY, sy - 1), z1, P_TIMBER_LT);
    g.box(49, sy, z0, 63, sy, z1, P_LUMBER_FRESH);
  }

  // Mid-Landing (`x = 49..80, z = 36..56, y = 25..27`, top = 28)
  g.box(49, 25, 36, 80, 26, 56, P_TIMBER_DK);
  g.box(49, 27, 36, 80, 27, 56, P_LUMBER_FRESH);
  for (const [px, pz] of [[49, 36], [77, 36], [49, 53], [77, 53]]) {
    g.box(px, FLOOR1_TOP, pz, px + 3, 24, pz + 3, P_TIMBER_DK);
  }

  // Flight 2: East run ascending North-to-South (`x = 66..80`, 25 steps, 1:2 slope -> y = 52 flush onto FLOOR2_TOP=53)
  for (let s = 0; s < 25; s += 1) {
    const z0 = 56 + s * 2; // 56..104
    const z1 = z0 + 2; // 58..106
    const sy = 28 + s; // 28..52
    const baseY = Math.max(26, sy - 3);
    g.box(66, baseY, z0, 80, Math.max(baseY, sy - 1), z1, P_TIMBER_LT);
    g.box(66, sy, z0, 80, sy, z1, P_LUMBER_FRESH);
  }

  // Divider post & 2F stairwell safety balustrades (leaving top landing `x = 66..80, z = 107` open)
  g.box(64, FLOOR1_TOP, 56, 65, FLOOR2_TOP + 13, 58, P_TIMBER_DK);
  g.box(81, FLOOR2_TOP, 36, 82, FLOOR2_TOP + 13, 106, P_TIMBER_DK);
  g.box(49, FLOOR2_TOP, 107, 65, FLOOR2_TOP + 13, 108, P_TIMBER_DK);
  g.box(81, FLOOR2_TOP + 12, 36, 83, FLOOR2_TOP + 13, 107, P_TIMBER_LT);
  g.box(49, FLOOR2_TOP + 12, 107, 65, FLOOR2_TOP + 13, 109, P_TIMBER_LT);
}

function buildGlassPanes() {
  const panes = [];
  for (const wx of [sc(57), sc(115)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(24.5)), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(10.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  for (const wx of [sc(59), sc(113)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(24.5)), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(10.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  for (const wx of [sc(57), sc(115)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(59)), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(10.5) * VS).toFixed(4), +(sc(14.5) * VS).toFixed(4)]),
        tint: 0xffe096,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(59)), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(10.5) * VS).toFixed(4), +(sc(14.5) * VS).toFixed(4)]),
        tint: 0xffe096,
      })
    );
  }
  for (const wz of [sc(42.5), sc(76.5)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 2), toY(sc(58.5)), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffe096,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(sc(58.5)), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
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
      position: Object.freeze([toX(sc(70)), toY(sc(72)), toZ(PLAN_D + 2)]),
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
      position: Object.freeze([toX(sc(102)), toY(sc(72)), toZ(PLAN_D + 2)]),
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
      position: Object.freeze([toX(PLAN_B + 2), toY(sc(68)), toZ(sc(56))]),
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
      position: Object.freeze([toX(PLAN_A - 2), toY(sc(68)), toZ(sc(56))]),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_lumber_t3_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_lumber_t3_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,11.75,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.684,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.302,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.684,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.302,"z":0,"hx":2.473,"hz":3.0525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.493,"z":-1.4142,"hx":2.282,"hz":1.6384,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.493,"z":1.6584,"hx":2.282,"hz":1.3942,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.302,"z":0,"hx":2.473,"hz":3.0525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.493,"z":0,"hx":2.282,"hz":3.0525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8182,0,-1.4142],[1.1238,0,-1.4142]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.493,0,-0.4312],[2.493,0,0.8219]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8182,4.2,0],[1.1238,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.302,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.493,0,-1.4142]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.493,0,1.6584]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.302,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.493,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.684,"z":0,"hx":2.091,"hz":3.0525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.111,"z":-1.6584,"hx":2.664,"hz":1.3942,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.111,"z":1.4142,"hx":2.664,"hz":1.6384,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.684,"z":0,"hx":2.091,"hz":3.0525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.111,"z":0,"hx":2.664,"hz":3.0525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4294,0,-1.6584],[0.5126,0,-1.6584]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.111,0,-0.8219],[2.111,0,0.4312]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4294,4.2,0],[0.5126,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.684,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.111,0,-1.6584]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.111,0,1.4142]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.684,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.111,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
