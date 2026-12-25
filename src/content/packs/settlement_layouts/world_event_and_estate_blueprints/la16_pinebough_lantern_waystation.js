/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_pinebough_lantern_waystation.js
 * Unified Single Gold Version (Batch L2-Arch #52) — Pinebough Lantern Winter Waystation:
 * `c9_blp_pinebough_lantern_waystation` (松枝灯笼冬节驿亭 / Pinebough Lantern Winter Waystation).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `snow`, `foliage`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Slope-ready 1.00m solid subterranean stone foundation (`GRADE = 16`, `ORIGIN_Y = -1.00m`,
 *   single-shift `handle.bounds` guard), snow-cleared North & South stone stairs, stepped corner
 *   ashlar buttresses, and flanking snow-capped step bollards.
 * - Ground floor winter tea hall, colonnaded South wayfarer resting veranda with bench & copper
 *   soup cauldron, East sheltered firewood & hay portico, and massive West-wall stone hearth
 *   fireplace with glowing embers and a continuous hollow through-flue chimney rising cleanly to
 *   the snow-capped crown.
 * - Continuous even-aligned 2-flight L-shaped solid oak staircase (`rise = 2, run = 4`, 23 steps
 *   total, inset >= 9-11 vox behind East & North glazed perimeter walls so zero windows occlude)
 *   linking 1F tea hall (`FLOOR1_Y = 20`) cleanly to jettied 2F courier & traveler loft
 *   (`FLOOR2_Y = 66`) in both LOD0 and LOD1.
 * - Zero occluded glass across all 14 recessed wall windows (sills extended inward to `d = -5`
 *   grounding 6-connected `emissive_lamp` backings; mullions at `d = -1..0`; panes at
 *   `plane + 0.5 + sign * (-3.0)`) and 6 hanging copper storm lanterns (4-vox clear chambers,
 *   1-vox core, panes at `lz + 0.5 +/- 1.6`).
 * - Zero floating/dropped/shifted/declipped cloth across 6 festive winter solstice banners &
 *   veranda awning valances (`0.00` pin gap via `1x1x1` brass pin collars at `t = -0.4, 0, +0.4`,
 *   all RGB channels `<= 0xf0`).
 * - Reconciled 5-socket / 5-port union (`la16 + p4b`), `storageProfile` (`slots: 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_pinebough_lantern_waystation';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_SNOW = 'snow';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 140;

const CX = 94;
const CZ = 70;

const PLAN_A = 26;
const PLAN_B = 162;
const PLAN_C = 30;
const PLAN_D = 110;

const FLOOR1_Y = 20; // +0.250m ground tea hall & veranda floor
const FLOOR2_Y = 66; // +3.125m upper courier & traveler loft floor (46 vox = 23 even steps of rise=2)
const PLATE = 108; // +5.750m heavy-timber roof eave plate

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 18..170 (153 vox -> cx = 94.5), Z = 22..118 (97 vox -> cz = 70.5)
const NOM_CX = 94.5;
const NOM_CZ = 70.5;
const toNomX = (gx) => r4((gx - NOM_CX) * VS);
const toNomY = (gy) => r4((gy - GRADE) * VS);
const toNomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = toNomY(FLOOR1_Y); // +0.25m
const F2_M = toNomY(FLOOR2_Y); // +3.125m
const PLATE_M = toNomY(PLATE); // +5.75m
const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 2.875m
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS); // 2.625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.5625,
  depthM: 6.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'winter_veranda_lantern_and_balcony_facade',
      planeCoordM: 3.0313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_frost_ashlar_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_courier_service_stair_facade',
      planeCoordM: -3.0313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_frost_ashlar_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_stone_hearth_and_chimney_facade',
      planeCoordM: -4.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.0625,
      flushFace: false,
      cornerType: 'stepped_frost_ashlar_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_firewood_and_hay_portico_facade',
      planeCoordM: 4.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.0625,
      flushFace: false,
      cornerType: 'stepped_frost_ashlar_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(28 * VS),
      clearHeightM: r3(36 * VS),
      localPos: Object.freeze([toNomX(CX), F1_M, toNomZ(92)]),
    }),
    Object.freeze({
      socketId: 'waystation_south_veranda',
      kind: 'veranda_station',
      side: 'front',
      clearWidthM: r3(34 * VS),
      clearHeightM: r3(40 * VS),
      localPos: Object.freeze([toNomX(CX), F1_M, toNomZ(110)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.7813, -3.0313]),
    Object.freeze([4.7813, -3.0313]),
    Object.freeze([4.7813, 3.0313]),
    Object.freeze([-4.7813, 3.0313]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'ironthorn_frost_rubble_plinth' }),
    Object.freeze({ zone: 'dado_and_chimney', materialKey: MAT_ASHLAR, surfaceKit: 'ironthorn_grey_ashlar' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_winter_lime_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'heavy_dark_pine_timber' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'snow_capped_mountain_slate' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_veranda_lantern_center', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([toNomX(CX), toNomY(57), toNomZ(108)]) }),
    Object.freeze({ id: 'fix_veranda_cauldron', kind: 'soup_cauldron', side: 'front', localPos: Object.freeze([toNomX(128), F1_M, toNomZ(101)]) }),
    Object.freeze({ id: 'fix_west_chimney_flue', kind: 'hearth_flue', side: 'left', localPos: Object.freeze([toNomX(25), toNomY(165), toNomZ(65)]) }),
    Object.freeze({ id: 'fix_east_portico_lantern', kind: 'hanging_lantern', side: 'right', localPos: Object.freeze([toNomX(165), toNomY(48), toNomZ(66)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'marches_ironthorn',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  floors: Object.freeze([F1_M, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_waystation_arch', side: 'front', x: toNomX(CX), y: F1_M, z: toNomZ(92), clearWidthM: r4(28 * VS), clearHeightM: r4(36 * VS) }),
    Object.freeze({ id: 'north_courier_door', side: 'rear', x: toNomX(54), y: F1_M, z: toNomZ(34), clearWidthM: r4(20 * VS), clearHeightM: r4(34 * VS) }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_waystation_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 80, x1: 108, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: 88, z1: 94 }),
    }),
    Object.freeze({
      id: 'north_courier_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 44, x1: 64, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 34, z0: 32, z1: 38 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_winter_tea_hall',
      name: '一层暖炉驿站茶亭',
      floor: 0,
      floorY: F1_M,
      floorYMeters: F1_M,
      ceilingY: toNomY(FLOOR2_Y - 2),
      openAir: false,
      walkable: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toNomX(34), y: F1_M, z: toNomZ(38) }),
        max: Object.freeze({ x: toNomX(154), y: toNomY(FLOOR2_Y - 2), z: toNomZ(88) }),
      }),
    }),
    Object.freeze({
      id: 'south_wayfarer_veranda',
      name: '南向旅人歇脚长廊',
      floor: 0,
      floorY: F1_M,
      floorYMeters: F1_M,
      ceilingY: toNomY(FLOOR2_Y - 3),
      openAir: true,
      walkable: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toNomX(28), y: F1_M, z: toNomZ(92) }),
        max: Object.freeze({ x: toNomX(160), y: toNomY(FLOOR2_Y - 3), z: toNomZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'upper_courier_traveler_loft',
      name: '二层值守与旅人阁楼',
      floor: 1,
      floorY: F2_M,
      floorYMeters: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      walkable: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toNomX(30), y: F2_M, z: toNomZ(34) }),
        max: Object.freeze({ x: toNomX(158), y: PLATE_M, z: toNomZ(94) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tea_hall_to_loft_stair_l_turn',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toNomX(141), y: F1_M, z: toNomZ(80) }),
      end: Object.freeze({ x: toNomX(68), y: F2_M, z: toNomZ(48) }),
      widthM: r4(12 * VS),
      direction: 'north_then_west',
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stone_hearth', role: 'hearth', floor: 0, x: toNomX(40), y: F1_M, z: toNomZ(64) }),
    Object.freeze({ id: 'central_tea_table', role: 'table', floor: 0, x: toNomX(94), y: F1_M, z: toNomZ(66) }),
    Object.freeze({ id: 'veranda_soup_cauldron', role: 'cauldron', floor: 0, x: toNomX(128), y: F1_M, z: toNomZ(101) }),
    Object.freeze({ id: 'loft_courier_bunk', role: 'bed', floor: 1, x: toNomX(64), y: F2_M, z: toNomZ(64) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '松枝灯笼冬节驿亭',
  nameZh: '松枝灯笼冬节驿亭',
  nameEn: 'Pinebough Lantern Winter Waystation',
  districtId: 'marches_ironthorn_winter_pass',
  paletteKey: 'winter_pinebough_hearth',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([153, 170, 97]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: r4(28 * VS),
  doorH: r4(36 * VS),
  facadePlan,
  interiorMeta,
  frontageSpec,
});

export const kineticParts = Object.freeze([]);

// Reconciled 5-socket / 5-port union (la16 + p4b) with exact storageProfile.slots parity (12)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'waystation_south_veranda',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 3.45 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 2.35 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 3.85 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 3.55 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 2.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: F1_M, z: 3.55 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8606, y: 1.4, z: 0.3062 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8606, y: 1.4, z: -0.3938 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8606, y: 1.4, z: 0.3062 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0041, y: F1_M, z: 0.1094 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0041, y: F1_M, z: -0.5906 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0041, y: F1_M, z: 0.1094 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lantern_waystation',
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'waystation_station',
      kind: 'station',
      domain: 'hospitality',
      socket: 'waystation_south_veranda',
      at: Object.freeze([0, F1_M, 2.35]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, F1_M, 2.45]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-0.8606, 1.4, -0.3938]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.0041, F1_M, -0.5906]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.85, 0]),
    }),
  ]),
});

const PAL = Object.freeze({
  foundDark: 0x484e57,
  foundMid: 0x5f6772,
  foundLight: 0x7b8490,
  stoneTrim: 0x9aa3ad,
  mortarDark: 0x434952,
  plasterWarm: 0xe6dfd0,
  plasterMid: 0xd1c8b6,
  timberDark: 0x4c3422,
  timberMid: 0x6b4b32,
  timberLight: 0x8c6747,
  floorOakA: 0xa6835c,
  floorOakB: 0x896a48,
  roofSlateA: 0x3b4552,
  roofSlateB: 0x4e5b6b,
  snowBright: 0xebf0f5,
  snowShade: 0xd0dce8,
  pineDark: 0x264d2c,
  pineMid: 0x356e3c,
  pineLight: 0x4b8750,
  hollyRed: 0xc23232,
  copperDark: 0x7d3d26,
  copperMid: 0xb8623d,
  copperBright: 0xd98456,
  brassGold: 0xd6a546,
  ironDark: 0x2a2f36,
  lampAmber: 0xffe094,
  windowWarm: 0xffd57c,
  emberGlow: 0xff7b2e,
  bannerRed: 0x9c2828, // RGB <= 0xf0
  bannerGold: 0xd8ad4b, // RGB <= 0xf0
  hayGold: 0xc9a857,
  shutterGreen: 0x2c4a38,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function makePalette() {
  return {
    plinthXY: orthoPaint('ashlar', PAL.foundDark, 'xy', { courseH: 6, blockW: 14, step: 2 }),
    plinthZY: orthoPaint('ashlar', PAL.foundDark, 'zy', { courseH: 6, blockW: 14, step: 2 }),
    plinthXZ: orthoPaint('ashlar', PAL.foundMid, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    stoneMidXY: orthoPaint('ashlar', PAL.foundMid, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    stoneMidZY: orthoPaint('ashlar', PAL.foundMid, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    stoneLightXY: orthoPaint('ashlar', PAL.foundLight, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    stoneLightZY: orthoPaint('ashlar', PAL.foundLight, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    stoneTrimXY: orthoPaint('ashlar', PAL.stoneTrim, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    stoneTrimXZ: orthoPaint('ashlar', PAL.stoneTrim, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    plasterXY: orthoPaint('plaster', PAL.plasterWarm, 'xy', { step: 2, variance: 0.06 }),
    plasterZY: orthoPaint('plaster', PAL.plasterWarm, 'zy', { step: 2, variance: 0.06 }),
    plasterShadeXY: orthoPaint('plaster', PAL.plasterMid, 'xy', { step: 2, variance: 0.06 }),
    timberDarkXY: orthoPaint('timber', PAL.timberDark, 'xy', { step: 2 }),
    timberDarkZY: orthoPaint('timber', PAL.timberDark, 'zy', { step: 2 }),
    timberDarkXZ: orthoPaint('timber', PAL.timberDark, 'xz', { step: 2 }),
    timberMidXY: orthoPaint('timber', PAL.timberMid, 'xy', { step: 2 }),
    timberMidZY: orthoPaint('timber', PAL.timberMid, 'zy', { step: 2 }),
    timberMidXZ: orthoPaint('timber', PAL.timberMid, 'xz', { step: 2 }),
    timberLightZY: orthoPaint('timber', PAL.timberLight, 'zy', { step: 2 }),
    floorOakXZ: orthoPaint('timber', PAL.floorOakA, 'xz', { step: 2, variance: 0.07 }),
    floorOakAltXZ: orthoPaint('timber', PAL.floorOakB, 'xz', { step: 2, variance: 0.07 }),
    roofSlateA: orthoPaint('tile', PAL.roofSlateA, 'xy', { courseH: 5, blockW: 10, step: 2 }),
    roofSlateB: orthoPaint('tile', PAL.roofSlateB, 'xy', { courseH: 5, blockW: 10, step: 2 }),
    roofSlateZY: orthoPaint('tile', PAL.roofSlateA, 'zy', { courseH: 5, blockW: 10, step: 2 }),
    snowBright: orthoPaint('plaster', PAL.snowBright, 'xz', { step: 2, variance: 0.035 }),
    snowShade: orthoPaint('plaster', PAL.snowShade, 'xz', { step: 2, variance: 0.035 }),
    shutterXY: orthoPaint('timber', PAL.shutterGreen, 'xy', { step: 2 }),
    shutterZY: orthoPaint('timber', PAL.shutterGreen, 'zy', { step: 2 }),
    hayGold: orthoPaint('thatch', PAL.hayGold, 'zy', { step: 2 }),
    copperMid: orthoPaint('metal', PAL.copperMid, 'xy', { step: 2 }),
    copperBright: orthoPaint('metal', PAL.copperBright, 'xy', { step: 2 }),
    copperDark: orthoPaint('metal', PAL.copperDark, 'xy', { step: 2 }),
    brassGold: orthoPaint('metal', PAL.brassGold, 'xy', { step: 2 }),
    ironDark: orthoPaint('metal', PAL.ironDark, 'xy', { step: 2 }),
    pineDark: PAL.pineDark,
    pineMid: PAL.pineMid,
    pineLight: PAL.pineLight,
    hollyRed: PAL.hollyRed,
    lampAmber: PAL.lampAmber,
    windowWarm: PAL.windowWarm,
    emberGlow: PAL.emberGlow,
    bannerRed: PAL.bannerRed,
    bannerGold: PAL.bannerGold,
    mortarDark: PAL.mortarDark,
  };
}

function setVox(g, x, y, z, color, mat = MAT_STONE) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_STONE) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  g.box(xa, ya, za, xb, yb, zb, colorFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xa, ya, za, xb, yb, zb);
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

function paintPineGarland(g, cx, cy, cz, rx, ry, rz, P) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (ry * ry + 0.1) + (dz * dz) / (rz * rz + 0.1);
        if (d > 1.05) continue;
        const h = hash3(cx + dx, cy + dy, cz + dz);
        if (d > 0.72 && h < 0.28) continue;
        if (dy >= ry - 1 && h > 0.74) {
          setVox(g, cx + dx, cy + dy, cz + dz, P.snowBright, MAT_SNOW);
        } else {
          const col = h > 0.87
            ? P.hollyRed
            : h > 0.48
              ? P.pineMid
              : h > 0.22
                ? P.pineLight
                : P.pineDark;
          setVox(g, cx + dx, cy + dy, cz + dz, col, MAT_FOLIAGE);
        }
      }
    }
  }
}

/**
 * Recessed winter mullioned window with inward sill grounding (`d = -5`), warm `emissive_lamp`
 * backing (`d = -5`), separated mullions (`d = -1..0`), flanking green shutters, snow-capped hood,
 * and zero-occlusion glass pane at `plane + 0.5 + sign * (-3.0)`.
 */
function addWinterWindowBay(g, stamp, face, plane, uCenter, y0, y1, hw, P, rawPanes, withShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const timDark = side ? P.timberDarkZY : P.timberDarkXY;
  const timMid = side ? P.timberMidZY : P.timberMidXY;
  const shutCol = side ? P.shutterZY : P.shutterXY;

  // 1. Outer jambs, deep sill extended inward to d = -5 (grounds emissive backing!), & snow-capped hood
  stamp(u0 - 2, y0, -2, u0 - 1, y1, 2, timDark, MAT_TIMBER);
  stamp(u1 + 1, y0, -2, u1 + 2, y1, 2, timDark, MAT_TIMBER);
  stamp(u0 - 2, y0 - 2, -5, u1 + 2, y0 - 1, 3, timDark, MAT_TIMBER);
  stamp(u0 - 2, y1 + 1, -2, u1 + 2, y1 + 3, 3, timDark, MAT_TIMBER);
  stamp(u0 - 2, y1 + 4, 1, u1 + 2, y1 + 4, 3, P.snowBright, MAT_SNOW);

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -5..+2)
  const c0 = side ? [plane + sign * -5, y0, u0] : [u0, y0, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(
    g,
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. 6-connected warm interior glow at d = -5 seated directly on extended sill y0 - 1
  stamp(u0 + 1, y0, -5, u1 - 1, y1 - 1, -5, P.windowWarm, MAT_LAMP);

  // 4. Exterior mullions strictly at d = -1..0 (clear of d = -3.0 glass pane!)
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(uCenter, y0, -1, uCenter, y1, 0, timMid, MAT_TIMBER);
  stamp(u0, yMid, -1, u1, yMid, 0, timMid, MAT_TIMBER);

  // 5. Flanking evergreen timber shutters with brass strap hinges
  if (withShutters) {
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 5 : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 5;
      stamp(su0, y0, 1, su1, y1, 2, shutCol, MAT_TIMBER);
      stamp(su0, y0 + 2, 2, su1, y0 + 2, 2, P.brassGold, MAT_BRASS);
      stamp(su0, y1 - 2, 2, su1, y1 - 2, 2, P.brassGold, MAT_BRASS);
    }
  }

  // 6. Zero-occlusion glass pane strictly in empty air at d = -3.0 with +0.5 center offset
  const gx = side ? plane + 0.5 + sign * -3.0 : uCenter + 0.5;
  const gz = side ? uCenter + 0.5 : plane + 0.5 + sign * -3.0;
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  rawPanes.push({
    gx,
    gy: (y0 + y1 + 1) * 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r4((hw * 2 - 2) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xffe4a8,
  });
}

/**
 * Mount a solid-pier vertical banner with a 2x2 iron crossbar + 1x1x1 contrasting brass collars
 * at t = -0.4, 0, +0.4 on the exposed outer face (parity-invariant 0.00 vox pin gap).
 */
function addPierBanner(g, face, wallPlane, uCenter, rodY, projD, wVox, hVox, tint, phase, P, rawCloths) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = Math.floor(wVox / 2);
  const barInner = wallPlane + sign * (projD - 1);
  const barOuter = wallPlane + sign * projD;
  const collarOffsets = [
    Math.round(-0.4 * wVox),
    0,
    Math.round(0.4 * wVox),
  ];

  // Anchor brackets at rodY..rodY+1 (zero downward overhang into rodY-1)
  for (const bu of [uCenter - halfW + 1, uCenter + halfW - 1]) {
    if (!side) {
      fillBox(g, bu, rodY, Math.min(wallPlane, barOuter), bu, rodY + 1, Math.max(wallPlane, barOuter), P.ironDark, MAT_IRON);
    } else {
      fillBox(g, Math.min(wallPlane, barOuter), rodY, bu, Math.max(wallPlane, barOuter), rodY + 1, bu, P.ironDark, MAT_IRON);
    }
  }
  // 2x2 horizontal iron crossbar
  if (!side) {
    fillBox(g, uCenter - halfW - 1, rodY, Math.min(barInner, barOuter), uCenter + halfW + 1, rodY + 1, Math.max(barInner, barOuter), P.ironDark, MAT_IRON);
  } else {
    fillBox(g, Math.min(barInner, barOuter), rodY, uCenter - halfW - 1, Math.max(barInner, barOuter), rodY + 1, uCenter + halfW + 1, P.ironDark, MAT_IRON);
  }
  // 1x1x1 contrasting brass pin collars strictly on exposed outer face at t = -0.4, 0, +0.4
  for (const du of collarOffsets) {
    const cu = uCenter + du;
    if (!side) {
      setVox(g, cu, rodY, barOuter, P.brassGold, MAT_BRASS);
    } else {
      setVox(g, barOuter, rodY, cu, P.brassGold, MAT_BRASS);
    }
  }

  const outCoord = barOuter + (sign > 0 ? 1.05 : 0.05);
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  rawCloths.push({
    kind: 'banner',
    gx: side ? outCoord : uCenter + 0.5,
    gy: rodY - hVox * 0.5,
    gz: side ? uCenter + 0.5 : outCoord,
    rot: [0, r4(rotY), 0],
    size: [r4(wVox * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amp: 0.058,
    phase: r3(phase),
  });
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function _buildRoomKitBase(idArg = entryId, ctxArg = {}) {
  const resolvedId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const ctx = typeof idArg === 'object' && idArg !== null ? idArg : (ctxArg || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePalette();
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. SOLID SUBTERRANEAN STONE FOUNDATION (minY = -1.0m), STEPS & BUTTRESSES
  // =========================================================================
  fillBox(g, 22, 0, 26, 166, GRADE - 1, 114, P.plinthXY, MAT_STONE);
  // Anti-snow raised ashlar deck y = 16..19
  fillBox(g, 24, 16, 28, 164, 18, 112, P.stoneMidXY, MAT_ASHLAR);
  fillBox(g, 24, 19, 28, 164, 19, 112, P.stoneTrimXZ, MAT_ASHLAR);
  // Ground floor & veranda oak plank deck y = 20
  for (let gx = 26; gx <= 162; gx += 12) {
    for (let gz = 30; gz <= 110; gz += 10) {
      const alt = ((Math.floor(gx / 12) + Math.floor(gz / 10)) & 1) === 0;
      fillBox(g, gx, FLOOR1_Y, gz, Math.min(162, gx + 11), FLOOR1_Y, Math.min(110, gz + 9), alt ? P.floorOakXZ : P.floorOakAltXZ, MAT_TIMBER);
    }
  }

  // South wide stone entry steps (z = 111..118) & North courier steps (z = 22..29) grounded to y = 0
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 68, 0, 111 + s * 2, 120, topY - 1, 112 + s * 2, P.stoneMidXY, MAT_STONE);
    fillBox(g, 68, topY, 111 + s * 2, 120, topY, 112 + s * 2, P.stoneTrimXZ, MAT_ASHLAR);
    fillBox(g, 42, 0, 28 - s * 2, 66, topY - 1, 29 - s * 2, P.stoneMidXY, MAT_STONE);
    fillBox(g, 42, topY, 28 - s * 2, 66, topY, 29 - s * 2, P.stoneTrimXZ, MAT_ASHLAR);
  }
  // Flanking snow-dusted step bollards at South steps
  for (const bx of [65, 123]) {
    fillBox(g, bx - 2, 0, 111, bx + 2, 25, 117, P.stoneLightXY, MAT_ASHLAR);
    fillBox(g, bx - 2, 26, 111, bx + 2, 26, 117, P.snowBright, MAT_SNOW);
    fillBox(g, bx - 1, 27, 113, bx + 1, 29, 115, P.copperMid, MAT_METAL);
    setVox(g, bx, 30, 114, P.brassGold, MAT_BRASS);
  }

  // Four stepped stone corner buttresses rising y = 0..62
  const corners = [
    { x: 30, z: 34, sx: -1, sz: -1 },
    { x: 158, z: 34, sx: 1, sz: -1 },
    { x: 30, z: 92, sx: -1, sz: 1 },
    { x: 158, z: 92, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 0; y <= 62; y += 1) {
      const reach = y < 30 ? 5 : y < 48 ? 3 : 2;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 1;
      const x1 = c.sx < 0 ? c.x + 1 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 1;
      const z1 = c.sz < 0 ? c.z + 1 : c.z + reach;
      const isSnowCap = y === 29 || y === 47 || y === 62;
      fillBox(g, x0, y, z0, x1, y, z1, isSnowCap ? P.snowBright : P.stoneLightXY, isSnowCap ? MAT_SNOW : MAT_ASHLAR);
    }
  }

  // =========================================================================
  // 2. FLOOR 1: WINTER TEA HALL, SOUTH WAYFARER VERANDA & EAST PORTICO
  // =========================================================================
  const hx0 = 30;
  const hx1 = 158;
  const hz0 = 34;
  const hz1 = 92;

  // Ground stone dado (y = 21..34) & warm lime plaster walls (y = 35..64)
  fillBox(g, hx0, 21, hz0, hx1, 34, hz0 + 3, P.stoneLightXY, MAT_ASHLAR);
  fillBox(g, hx0, 21, hz1 - 3, hx1, 34, hz1, P.stoneLightXY, MAT_ASHLAR);
  fillBox(g, hx0, 21, hz0, hx0 + 3, 34, hz1, P.stoneLightZY, MAT_ASHLAR);
  fillBox(g, hx1 - 3, 21, hz0, hx1, 34, hz1, P.stoneLightZY, MAT_ASHLAR);

  fillBox(g, hx0, 35, hz0, hx1, 64, hz0 + 3, P.plasterXY, MAT_PLASTER);
  fillBox(g, hx0, 35, hz1 - 3, hx1, 64, hz1, P.plasterXY, MAT_PLASTER);
  fillBox(g, hx0, 35, hz0, hx0 + 3, 64, hz1, P.plasterZY, MAT_PLASTER);
  fillBox(g, hx1 - 3, 35, hz0, hx1, 64, hz1, P.plasterZY, MAT_PLASTER);

  // Horizontal heavy-timber belt rails
  for (const by of [35, 62, 63]) {
    fillBox(g, hx0 - 1, by, hz0 - 1, hx1 + 1, by, hz0, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, hx0 - 1, by, hz1, hx1 + 1, by, hz1 + 1, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, hx0 - 1, by, hz0 - 1, hx0, by, hz1 + 1, P.timberDarkZY, MAT_TIMBER);
    fillBox(g, hx1, by, hz0 - 1, hx1 + 1, by, hz1 + 1, P.timberDarkZY, MAT_TIMBER);
  }
  // Proud external timber pilasters
  for (const px of [30, 52, 74, 114, 136, 158]) {
    fillBox(g, px - 1, 21, hz0 - 1, px + 1, 64, hz0 + 1, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, px - 1, 21, hz1 - 1, px + 1, 64, hz1 + 1, P.timberDarkXY, MAT_TIMBER);
  }
  for (const pz of [34, 54, 74, 92]) {
    fillBox(g, hx1 - 1, 21, pz - 1, hx1 + 1, 64, pz + 1, P.timberDarkZY, MAT_TIMBER);
  }

  // Semantic ArchitecturalRelief frames & stepped piers on all 4 facades
  const frontFace1 = semanticWallFrame(g, 'front', hz1, MAT_ASHLAR);
  const rearFace1 = semanticWallFrame(g, 'rear', hz0, MAT_ASHLAR);
  const rightFace1 = semanticWallFrame(g, 'right', hx1, MAT_ASHLAR);

  for (const px of [76, 112]) {
    steppedPier(frontFace1, { center: px, base: 21, spring: 60, half: 2, stone: P.stoneLightXY, trim: P.stoneTrimXY });
  }
  for (const px of [38, 69, 114, 140]) {
    steppedPier(rearFace1, { center: px, base: 21, spring: 60, half: 2, stone: P.stoneLightXY, trim: P.stoneTrimXY });
  }
  for (const pz of [46, 82]) {
    steppedPier(rightFace1, { center: pz, base: 21, spring: 60, half: 2, stone: P.stoneLightZY, trim: P.stoneTrimXY });
  }

  // Wide arched South Tea Hall doorway (x = 80..108, y = 21..56)
  archRing(frontFace1, {
    center: CX,
    spring: 48,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrimXY,
    joint: P.mortarDark,
    key: P.timberDarkXY,
  });
  clearBox(g, 80, 21, hz1 - 4, 108, 48, hz1 + 2);
  for (let dx = -14; dx <= 14; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.6);
    clearBox(g, CX + dx, 48, hz1 - 4, CX + dx, 48 + h, hz1 + 2);
    fillBox(g, CX + dx, 49 + h, hz1, CX + dx, 51 + h, hz1 + 2, P.timberDarkXY, MAT_TIMBER);
  }

  // North courier back door (x = 44..64, y = 21..54, strictly west of staircase)
  clearBox(g, 44, 21, hz0 - 2, 64, 54, hz0 + 4);
  fillBox(g, 42, 21, hz0 - 1, 43, 56, hz0 + 1, P.timberDarkXY, MAT_TIMBER);
  fillBox(g, 65, 21, hz0 - 1, 66, 56, hz0 + 1, P.timberDarkXY, MAT_TIMBER);
  fillBox(g, 41, 55, hz0 - 2, 67, 58, hz0 + 1, P.timberDarkXY, MAT_TIMBER);

  // Floor 1 recessed windows (zero occlusion, grounded d = -5 backings)
  addWinterWindowBay(g, frontFace1, 'front', hz1, 60, 36, 51, 6, P, rawPanes, true);
  addWinterWindowBay(g, frontFace1, 'front', hz1, 128, 36, 51, 6, P, rawPanes, true);
  addWinterWindowBay(g, rearFace1, 'rear', hz0, 94, 36, 51, 6, P, rawPanes, true);
  addWinterWindowBay(g, rearFace1, 'rear', hz0, 128, 36, 51, 6, P, rawPanes, true);
  addWinterWindowBay(g, rightFace1, 'right', hx1, 64, 36, 51, 7, P, rawPanes, true);

  // South Colonnaded Wayfarer Veranda (z = 92..110, x = 28..160)
  for (const vx of [30, 54, 76, 112, 134, 158]) {
    fillBox(g, vx - 2, 21, 106, vx + 2, 26, 110, P.stoneLightXY, MAT_ASHLAR);
    fillBox(g, vx - 1, 27, 107, vx + 1, 64, 109, P.timberDarkXY, MAT_TIMBER);
    for (let k = 0; k <= 5; k += 1) {
      fillBox(g, vx - k, 56 + k, 108, vx - k + 1, 57 + k, 108, P.timberMidXY, MAT_TIMBER);
      fillBox(g, vx + k - 1, 56 + k, 108, vx + k, 57 + k, 108, P.timberMidXY, MAT_TIMBER);
    }
  }
  fillBox(g, 26, 61, 106, 162, 65, 110, P.timberDarkXY, MAT_TIMBER);
  for (const [xa, xb] of [[32, 74], [114, 156]]) {
    fillBox(g, xa, 32, 107, xb, 33, 109, P.timberMidXY, MAT_TIMBER);
    for (let rx = xa + 2; rx <= xb - 2; rx += 5) {
      fillBox(g, rx, 21, 108, rx, 31, 108, P.timberDarkXY, MAT_TIMBER);
    }
  }
  // Veranda resting bench & hot-soup copper cauldron stand
  fillBox(g, 38, 21, 95, 64, 27, 101, P.timberMidXZ, MAT_TIMBER);
  clearBox(g, 41, 21, 95, 61, 25, 101);
  fillBox(g, 124, 21, 98, 132, 26, 104, P.ironDark, MAT_IRON);
  fillBox(g, 125, 27, 99, 131, 31, 103, P.copperMid, MAT_BRASS);
  clearBox(g, 126, 29, 100, 130, 31, 102);
  fillBox(g, 126, 22, 100, 130, 24, 102, P.emberGlow, MAT_LAMP);

  // East side sheltered firewood & hay bale portico
  fillBox(g, 160, 21, 46, 165, 31, 58, P.hayGold, MAT_THATCH);
  fillBox(g, 160, 21, 74, 165, 32, 86, P.timberLightZY, MAT_TIMBER);
  for (let dx = 0; dx <= 8; dx += 1) {
    const ry = 60 - Math.floor(dx * 0.6);
    fillBox(g, 159 + dx, ry - 1, 42, 159 + dx, ry, 90, P.roofSlateZY, MAT_TILE);
    fillBox(g, 159 + dx, ry + 1, 42, 159 + dx, ry + 1, 90, P.snowBright, MAT_SNOW);
  }
  for (const pz of [44, 66, 88]) {
    fillBox(g, 165, 21, pz - 1, 166, 54, pz + 1, P.timberDarkZY, MAT_TIMBER);
  }

  // Interior central long tea table & lantern
  fillBox(g, 74, 21, 61, 114, 29, 67, P.timberMidXZ, MAT_TIMBER);
  clearBox(g, 78, 21, 61, 110, 27, 67);
  fillBox(g, 92, 30, 63, 96, 33, 65, P.lampAmber, MAT_LAMP);

  // =========================================================================
  // 3. WEST-WALL MASSIVE STONE HEARTH & CONTINUOUS HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  fillBox(g, 18, 0, 52, 34, 64, 78, P.stoneMidZY, MAT_ASHLAR);
  clearBox(g, 25, 21, 58, 35, 38, 72);
  fillBox(g, 26, 21, 61, 30, 24, 69, P.emberGlow, MAT_LAMP);
  fillBox(g, 26, 21, 60, 31, 22, 60, P.ironDark, MAT_IRON);
  fillBox(g, 26, 21, 70, 31, 22, 70, P.ironDark, MAT_IRON);
  fillBox(g, 33, 39, 56, 36, 41, 74, P.timberDarkZY, MAT_TIMBER);

  for (let y = 65; y <= 164; y += 1) {
    const xOut = y < 108 ? 19 : 21;
    const zHalf = y < 108 ? 11 : 8;
    const isBand = y === 66 || y === 108 || y === 156 || y === 162;
    fillBox(g, xOut, y, 65 - zHalf, 31, y, 65 + zHalf, isBand ? P.stoneTrimXY : P.stoneLightZY, MAT_ASHLAR);
    clearBox(g, xOut + 3, y, 62, 28, y, 68);
  }
  clearBox(g, 22, 39, 62, 28, 64, 68);
  for (const [ox, oz] of [[21, 58], [29, 58], [21, 70], [29, 70]]) {
    fillBox(g, ox, 165, oz, ox + 1, 167, oz + 1, P.stoneTrimXY, MAT_ASHLAR);
  }
  fillBox(g, 20, 168, 57, 32, 168, 73, P.stoneTrimXZ, MAT_ASHLAR);
  fillBox(g, 20, 169, 57, 32, 169, 73, P.snowBright, MAT_SNOW);

  // =========================================================================
  // 4. FLOOR 2: JETTIED LOFT + CONTINUOUS EVEN-ALIGNED L-SHAPED OAK STAIRCASE
  //    (Inset >= 9-11 vox behind East & North walls so ZERO windows occlude!)
  // =========================================================================
  const lx0 = 26;
  const lx1 = 162;
  const lz0 = 30;
  const lz1 = 108;

  // Heavy timber corbel brackets supporting Floor 2 overhang
  for (let i = 34; i <= 154; i += 14) {
    for (let s = 0; s < 5; s += 1) {
      fillBox(g, i - 1, 59 + s, 34 - s - 1, i + 1, 59 + s, 34, P.timberDarkXY, MAT_TIMBER);
    }
  }
  for (let j = 38; j <= 86; j += 14) {
    for (let s = 0; s < 5; s += 1) {
      fillBox(g, 158, 59 + s, j - 1, 158 + s + 1, 59 + s, j + 1, P.timberDarkZY, MAT_TIMBER);
    }
  }

  // Floor 2 oak deck y = 64..66
  fillBox(g, lx0, 64, lz0, lx1, 65, lz1, P.timberDarkXZ, MAT_TIMBER);
  fillBox(g, lx0, FLOOR2_Y, lz0, lx1, FLOOR2_Y, lz1, P.floorOakXZ, MAT_TIMBER);

  // Carve wide unobstructed stairwell opening through Floor 2 deck
  clearBox(g, 136, 64, 43, 147, PLATE - 2, 80);
  clearBox(g, 68, 64, 43, 135, PLATE - 2, 54);

  // Flight 1 (6 steps, rise = 2, run = 4, y = 22..32, x = 136..147, z = 80..57)
  for (let s = 0; s < 6; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 80 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 136, FLOOR1_Y + 1, sz0, 147, syTop - 1, sz1, P.timberDarkZY, MAT_TIMBER);
    fillBox(g, 136, syTop, sz0, 147, syTop, sz1, P.floorOakXZ, MAT_TIMBER);
    clearBox(g, 136, syTop + 1, sz0, 147, Math.min(PLATE - 2, syTop + 42), sz1);
  }
  // Mid-landing at NE inboard corner (x = 136..147, z = 43..56, y = 32)
  fillBox(g, 136, FLOOR1_Y + 1, 43, 147, 31, 56, P.timberDarkZY, MAT_TIMBER);
  fillBox(g, 136, 32, 43, 147, 32, 56, P.floorOakXZ, MAT_TIMBER);
  clearBox(g, 136, 33, 43, 147, PLATE - 2, 56);

  // Flight 2 (17 steps, rise = 2, run = 4, y = 34..66, x = 135..68, z = 43..54)
  for (let s = 0; s < 17; s += 1) {
    const syTop = 32 + (s + 1) * 2;
    const sx1 = 135 - s * 4;
    const sx0 = sx1 - 3;
    fillBox(g, sx0, FLOOR1_Y + 1, 43, sx1, syTop - 1, 54, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, sx0, syTop, 43, sx1, syTop, 54, P.floorOakXZ, MAT_TIMBER);
    clearBox(g, sx0, syTop + 1, 43, sx1, PLATE - 2, 54);
  }
  // 2F stairwell protective timber balustrades
  fillBox(g, 135, FLOOR2_Y + 1, 55, 135, FLOOR2_Y + 11, 80, P.timberDarkZY, MAT_TIMBER);
  for (let z = 59; z <= 76; z += 6) {
    clearBox(g, 135, FLOOR2_Y + 3, z, 135, FLOOR2_Y + 9, z + 3);
  }
  fillBox(g, 68, FLOOR2_Y + 1, 55, 135, FLOOR2_Y + 11, 55, P.timberDarkXY, MAT_TIMBER);
  for (let x = 72; x <= 130; x += 8) {
    clearBox(g, x, FLOOR2_Y + 3, 55, x + 4, FLOOR2_Y + 9, 55);
  }

  // Loft half-timbered walls y = 67..107 (z = 30..94 enclosed; z = 95..108 balcony)
  const wallZ1 = 94;
  fillBox(g, lx0 + 1, 67, lz0 + 1, lx1 - 1, 107, lz0 + 3, P.plasterXY, MAT_PLASTER);
  fillBox(g, lx0 + 1, 67, wallZ1 - 3, lx1 - 1, 107, wallZ1 - 1, P.plasterXY, MAT_PLASTER);
  fillBox(g, lx0 + 1, 67, lz0 + 1, lx0 + 3, 107, wallZ1 - 1, P.plasterZY, MAT_PLASTER);
  fillBox(g, lx1 - 3, 67, lz0 + 1, lx1 - 1, 107, wallZ1 - 1, P.plasterZY, MAT_PLASTER);

  // Proud external timber posts, horizontal rails & X-braces
  for (const px of [26, 48, 70, 94, 118, 140, 162]) {
    fillBox(g, px - 1, 66, lz0 - 1, px + 1, 108, lz0 + 1, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, px - 1, 66, wallZ1 - 1, px + 1, 108, wallZ1 + 1, P.timberDarkXY, MAT_TIMBER);
  }
  for (const pz of [30, 48, 66, 84, 94]) {
    if (pz < 52 || pz > 78) {
      fillBox(g, lx0 - 1, 66, pz - 1, lx0 + 1, 108, pz + 1, P.timberDarkZY, MAT_TIMBER);
    }
    fillBox(g, lx1 - 1, 66, pz - 1, lx1 + 1, 108, pz + 1, P.timberDarkZY, MAT_TIMBER);
  }
  for (const [ya, yb] of [[66, 68], [84, 85], [105, 108]]) {
    fillBox(g, lx0 - 1, ya, lz0 - 1, lx1 + 1, yb, lz0, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, lx0 - 1, ya, wallZ1, lx1 + 1, yb, wallZ1 + 1, P.timberDarkXY, MAT_TIMBER);
    fillBox(g, lx0 - 1, ya, lz0 - 1, lx0, yb, wallZ1 + 1, P.timberDarkZY, MAT_TIMBER);
    fillBox(g, lx1, ya, lz0 - 1, lx1 + 1, yb, wallZ1 + 1, P.timberDarkZY, MAT_TIMBER);
  }
  // Connected 2-vox X-braces in lower loft bays (y = 69..83)
  for (let k = 0; k < 15; k += 1) {
    const y = 69 + k;
    for (const bx of [28, 142]) {
      fillBox(g, bx + k, y, lz0 - 1, bx + k + 1, y, lz0, P.timberMidXY, MAT_TIMBER);
      fillBox(g, bx + 17 - k, y, lz0 - 1, bx + 18 - k, y, lz0, P.timberMidXY, MAT_TIMBER);
      fillBox(g, bx + k, y, wallZ1, bx + k + 1, y, wallZ1 + 1, P.timberMidXY, MAT_TIMBER);
      fillBox(g, bx + 17 - k, y, wallZ1, bx + 18 - k, y, wallZ1 + 1, P.timberMidXY, MAT_TIMBER);
    }
    for (const bz of [32, 78]) {
      fillBox(g, lx1, y, bz + k, lx1 + 1, y, bz + k + 1, P.timberMidZY, MAT_TIMBER);
      fillBox(g, lx1, y, bz + 13 - k, lx1 + 1, y, bz + 14 - k, P.timberMidZY, MAT_TIMBER);
    }
  }

  // South Loft Lookout Balcony railings & posts
  for (const bx of [28, 54, 76, 112, 134, 160]) {
    fillBox(g, bx - 1, 67, 106, bx + 1, 108, 108, P.timberDarkXY, MAT_TIMBER);
  }
  fillBox(g, 28, 79, 106, 160, 81, 108, P.timberMidXY, MAT_TIMBER);
  for (let rx = 32; rx <= 156; rx += 5) {
    fillBox(g, rx, 67, 107, rx, 78, 107, P.timberDarkXY, MAT_TIMBER);
  }
  // Balcony access doorway from Loft
  clearBox(g, 84, 67, wallZ1 - 4, 104, 98, wallZ1 + 2);

  // Recessed Floor 2 mullioned windows on all 4 facades
  const frontFace2 = semanticWallFrame(g, 'front', wallZ1, MAT_ASHLAR);
  const rearFace2 = semanticWallFrame(g, 'rear', lz0, MAT_ASHLAR);
  const rightFace2 = semanticWallFrame(g, 'right', lx1, MAT_ASHLAR);
  const leftFace2 = semanticWallFrame(g, 'left', lx0, MAT_ASHLAR);

  addWinterWindowBay(g, frontFace2, 'front', wallZ1, 59, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, frontFace2, 'front', wallZ1, 129, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, rearFace2, 'rear', lz0, 59, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, rearFace2, 'rear', lz0, 94, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, rearFace2, 'rear', lz0, 129, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, rightFace2, 'right', lx1, 57, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, rightFace2, 'right', lx1, 75, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, leftFace2, 'left', lx0, 39, 86, 100, 5, P, rawPanes, true);
  addWinterWindowBay(g, leftFace2, 'left', lx0, 86, 86, 100, 5, P, rawPanes, true);

  // =========================================================================
  // 5. STEEP SNOW-CAPPED HEAVY-TIMBER ROOF, PINE GARLANDS & COPPER LANTERNS
  // =========================================================================
  for (let y = PLATE; y <= 154; y += 1) {
    const t = (y - PLATE) / 46;
    const zHalf = Math.max(2, Math.round(48 * (1 - t)));
    const xHalf = Math.max(40, Math.round(76 - t * 28));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const xMin = CX - xHalf;
    const xMax = CX + xHalf;
    const isEave = y <= PLATE + 3;
    const isRidge = y >= 153;

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        // Leave clear chimney cutout on West wall
        if (x >= 19 && x <= 31 && z >= 57 && z <= 73) continue;
        const onOuter = z <= zMin + 2 || z >= zMax - 2 || x <= xMin + 2 || x >= xMax - 2;
        if (!onOuter && y < 153) continue;
        const isSnow = !isEave && !isRidge && (
          y >= 136 ||
          ((z === zMin || z === zMax || x === xMin || x === xMax) && ((x + z + y) % 5 !== 0))
        );
        if (isRidge) {
          setVox(g, x, y, z, P.copperBright, MAT_BRASS);
        } else if (isEave) {
          setVox(g, x, y, z, P.timberDarkXY, MAT_TIMBER);
        } else if (isSnow) {
          setVox(g, x, y, z, y % 4 === 0 ? P.snowShade : P.snowBright, MAT_SNOW);
        } else {
          setVox(g, x, y, z, Math.floor((y - PLATE) / 4) % 2 === 0 ? P.roofSlateA : P.roofSlateB, MAT_TILE);
        }
      }
    }
  }
  // Copper ridge finials
  for (const fx of [CX - 46, CX + 46]) {
    fillBox(g, fx - 1, 155, CZ - 1, fx + 1, 158, CZ + 1, P.copperBright, MAT_METAL);
    fillBox(g, fx, 159, CZ, fx, 160, CZ, P.brassGold, MAT_BRASS);
  }

  // Evergreen Pine-Bough & Crimson Holly-Berry Garlands solidly touching eaves & veranda beam
  for (let gx = 32; gx <= 156; gx += 14) {
    paintPineGarland(g, gx, PLATE - 1, 112, 6, 3, 3, P);
    paintPineGarland(g, gx, PLATE - 1, 26, 6, 3, 3, P);
    paintPineGarland(g, gx, 64, 110, 5, 2, 2, P);
  }
  for (let gz = 36; gz <= 104; gz += 14) {
    paintPineGarland(g, 165, PLATE - 1, gz, 3, 3, 6, P);
    if (gz < 52 || gz > 78) {
      paintPineGarland(g, 23, PLATE - 1, gz, 3, 3, 6, P);
    }
  }

  // 6 Red-Copper Warm-Glow Storm Lanterns anchored solidly to beams/eaves
  // (4-vox clear chamber, 1-vox emissive core, glass panes at z+0.5 +/- 1.6 -> 0 occlusion!)
  const lanternSpots = [
    { x: 42, y: 54, z: 108, topY: 61 },
    { x: 66, y: 54, z: 108, topY: 61 },
    { x: 94, y: 55, z: 108, topY: 61 },
    { x: 122, y: 54, z: 108, topY: 61 },
    { x: 146, y: 54, z: 108, topY: 61 },
    { x: 165, y: 47, z: 56, topY: 56 },
  ];
  for (const lp of lanternSpots) {
    fillBox(g, lp.x, lp.y + 4, lp.z, lp.x, lp.topY, lp.z, P.ironDark, MAT_IRON);
    fillBox(g, lp.x - 2, lp.y + 3, lp.z - 2, lp.x + 2, lp.y + 4, lp.z + 2, P.copperMid, MAT_METAL);
    fillBox(g, lp.x - 1, lp.y - 2, lp.z - 1, lp.x + 1, lp.y - 2, lp.z + 1, P.copperDark, MAT_METAL);
    fillBox(g, lp.x, lp.y - 1, lp.z, lp.x, lp.y + 2, lp.z, P.lampAmber, MAT_LAMP);
    rawPanes.push(
      { gx: lp.x + 0.5, gy: lp.y + 1.0, gz: lp.z + 0.5 + 1.6, rot: [0, 0, 0], size: [r4(2.4 * VS), r4(2.4 * VS)], tint: 0xffe4a0 },
      { gx: lp.x + 0.5, gy: lp.y + 1.0, gz: lp.z + 0.5 - 1.6, rot: [0, Math.PI, 0], size: [r4(2.4 * VS), r4(2.4 * VS)], tint: 0xffe4a0 },
    );
  }

  // =========================================================================
  // 6. ZERO-FLOATING FESTIVE VERANDA VALANCES & SOLID-PIER SOLSTICE BANNERS
  // =========================================================================
  // 2 Veranda festive crimson awning valances (width = 20 vox = 1.25m, height = 6 vox = 0.375m)
  // Mounted on exposed outer face z = 110 of veranda beam (y = 61..62) with 1x1x1 brass collars at +/-8, 0
  for (const [idx, vcx] of [42, 146].entries()) {
    fillBox(g, vcx - 10, 61, 110, vcx + 10, 62, 111, P.ironDark, MAT_IRON);
    for (const du of [-8, 0, 8]) {
      setVox(g, vcx + du, 61, 111, P.brassGold, MAT_BRASS);
    }
    rawCloths.push({
      kind: 'awning',
      gx: vcx + 0.5,
      gy: 61.0 - 3.0,
      gz: 112.05,
      rot: [0, 0, 0],
      size: [r4(20 * VS), r4(6 * VS)],
      tint: P.bannerRed,
      pin: 'top',
      amp: 0.048,
      phase: r3(idx * 0.8),
    });
  }

  // 4 Solid-pier winter solstice crimson & gold vertical banners on window-free 2F wall piers
  // Strictly on solid wall backing (away from windows/balcony rails/lanterns), 0.00 vox pin gap
  addPierBanner(g, 'rear', lz0, 38, 102, 3, 8, 16, P.bannerGold, 0.4, P, rawCloths);
  addPierBanner(g, 'rear', lz0, 150, 102, 3, 8, 16, P.bannerRed, 1.1, P, rawCloths);
  addPierBanner(g, 'right', lx1, 39, 102, 3, 8, 16, P.bannerRed, 1.8, P, rawCloths);
  addPierBanner(g, 'left', hx0, 44, 58, 3, 8, 16, P.bannerGold, 2.5, P, rawCloths);

  // Re-assert clear portals, chimney flue & prune any stray detached voxels
  clearBox(g, 80, 21, hz1 - 4, 108, 48, hz1 + 2);
  clearBox(g, 44, 21, hz0 - 2, 64, 54, hz0 + 4);
  clearBox(g, 24, 65, 62, 28, 167, 68);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - GRADE) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        kind: c.kind,
        position: toLocal(c.gx, c.gy, c.gz),
        rotation: Object.freeze([...c.rot]),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amp,
        phase: c.phase,
      }),
    ),
  );

  const h = finish(resolvedId, g, { ...ctx, lodLevel: lod, inspectGrid: undefined }, {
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
    interactionSockets,
    furnishingMeta,
    atomicSpec,
  });

  // Single-shift vertex buffers & bounds directly by ORIGIN_Y (-1.0m) without double-shifting alias
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { ...buf.bounds.min, y: r4(buf.bounds.min.y + ORIGIN_Y) },
        max: { ...buf.bounds.max, y: r4(buf.bounds.max.y + ORIGIN_Y) },
      };
    }
  }
  const shiftedBounds = {
    min: { ...h.bounds.min, y: ORIGIN_Y },
    max: { ...h.bounds.max, y: r4(h.bounds.max.y + ORIGIN_Y) },
  };
  h.groundOffsetY = 0;
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.57, 9.63, 6.07], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'ground_winter_tea_hall', floorId: 0, floorY: 0, ceiling: 3.2, kind: 'tea_hall', x: 0, z: 0, hx: 3.4, hz: 2.2 }],
      connectors: [],
      targets: [{ id: 'target_waystation_tea_hall', kind: 'hospitality', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_winter_tea_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_winter_tea_hall', floorId: 0, floorY: 0, ceiling: 3.2, kind: 'tea_hall', x: -1.5585, z: 0, hx: 1.8415, hz: 2.2 },
        { roomId: 'ground_winter_tea_hall_alcove', floorId: 0, floorY: 0, ceiling: 3.2, kind: 'alcove', x: 1.9665, z: 0, hx: 1.4335, hz: 2.2 },
      ],
      connectors: [{ id: 'door_alt_ground_winter_tea_hall_alcove', kind: 'doorway', from: 'ground_winter_tea_hall', to: 'ground_winter_tea_hall_alcove', points: [[-0.4536, 0, 0], [1.1064, 0, 0]] }],
      targets: [
        { id: 'target_waystation_tea_hall', kind: 'hospitality', at: [-1.5585, 0, 0] },
        { id: 'ground_winter_tea_hall_alcove_target', kind: 'room', at: [1.9665, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_winter_tea_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => (s?.id === 'plan' || s?.id === 'plan_slot') && s?.variantId === 'plan_alt'));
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
