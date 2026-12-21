/**
 * Unified Variant B (VS = 0.0625m) Architecture Module - Frontier Guild Belltower Sentry Post
 * (c6_guild_belltower_sentry_post / 公会钟楼哨卡)
 *
 * Independent standalone Voxel V3 architecture module upgraded in-place to 6.25cm precision:
 *  - Ground Floor (0.1875m): Ashlar limestone sentry guardhouse base with battered plinth,
 *    corner quoins, stepped piers (`ArchitecturalRelief`), clearBox-excavated arched South
 *    sentry doorway with stone voussoir `archRing`, cantilevered timber rain-canopy with
 *    red-and-cream striped valance (`clothParts`), forged-iron checkpoint lantern posts,
 *    East-wall hearth fireplace with glowing embers and exterior continuous hollow chimney
 *    flue with corbeled crown, halberd rack, and duty desk.
 *  - Middle Floor (3.1875m): Corbel-supported jettied half-timbered watchroom and gear
 *    platform with dark oak X-bracing over painted cream plaster, shuttered & mullioned
 *    watch windows (`glassPanes`), blue guild vigilance banners (`clothParts`), patrol map
 *    table, armory workbench, sentry rest cot, and patrol wall lantern.
 *  - Top Floor (6.1875m): Open heavy-timber belfry gallery with crenellated patrol
 *    battlements, four-sided arched timber colonnade, corner night signal lanterns, heavy
 *    oak bell-frame bents and headstock yoke suspending a sculpted hollow cast-bronze great
 *    alarm bell (named child mesh `guild_bronze_alarm_bell` with `kineticParts` hinge sway),
 *    and steep pyramidal slate-tile spire roof with gilded ridge ribs and bronze finial.
 *  - Continuous 1:2 switchback staircases connect Floor 0 -> Floor 1 (West stairwell)
 *    and Floor 1 -> Floor 2 (East stairwell) with >= 2.0m clear headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_belltower_sentry_post';

const VS = 0.0625;
const W = 164;
const H = 254;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 82;
const CZ = 82;

const PLAN_A = 31;
const PLAN_B = 133;
const PLAN_C = 31;
const PLAN_D = 133;
const WALL_T = 5;

const JET_A = 26;
const JET_B = 138;
const JET_C = 26;
const JET_D = 138;
const WALL2_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 3;
const FLOOR2_SLAB_Y0 = 49;
const FLOOR2_SLAB_Y1 = 50;
const FLOOR2_TOP = 51;
const FLOOR3_SLAB_Y0 = 97;
const FLOOR3_SLAB_Y1 = 98;
const FLOOR3_TOP = 99;
const PLATE = 156;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_BELL = 'guild_bronze_alarm_bell';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const F3_M = toY(FLOOR3_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((FLOOR3_TOP - FLOOR2_TOP) * VS).toFixed(4);
const STORY3_H = +((PLATE - FLOOR3_TOP) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '公会钟楼哨卡',
  nameEn: 'Frontier Guild Belltower Sentry Post',
  districtId: 'kingdom_morningstar_frontier_guild',
  paletteKey: 'guild_stone_timber_slate',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(25 * VS).toFixed(4),
  doorH: +(37 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'sentry_south_archway',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_sentry_guardhouse',
      name: '底层值守哨厅',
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
      id: 'mid_watchroom_gear_deck',
      name: '中层休整与装备值守室',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(FLOOR3_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(JET_A + WALL2_T), y: F2_M, z: toZ(JET_C + WALL2_T) }),
        max: Object.freeze({ x: toX(JET_B - WALL2_T), y: toY(FLOOR3_SLAB_Y0), z: toZ(JET_D - WALL2_T) }),
      }),
    }),
    Object.freeze({
      id: 'top_belfry_lookout_deck',
      name: '顶层敲钟瞭望台',
      floor: 2,
      floorY: F3_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(JET_A + WALL2_T), y: F3_M, z: toZ(JET_C + WALL2_T) }),
        max: Object.freeze({ x: toX(JET_B - WALL2_T), y: PLATE_M, z: toZ(JET_D - WALL2_T) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardhouse_to_watchroom_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(45), y: F1_M, z: toZ(99) }),
      end: Object.freeze({ x: toX(61), y: F2_M, z: toZ(99) }),
      widthM: +(16 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'watchroom_to_belfry_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(121), y: F2_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(105), y: F3_M, z: toZ(98) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'checkpoint_duty_desk', role: 'desk', floor: 0, x: toX(108), y: F1_M, z: toZ(78) }),
    Object.freeze({ id: 'hearth_warming_zone', role: 'hearth', floor: 0, x: toX(120), y: F1_M, z: toZ(113) }),
    Object.freeze({ id: 'watchroom_map_table', role: 'table', floor: 1, x: toX(84), y: F2_M, z: toZ(67) }),
    Object.freeze({ id: 'watchroom_gear_bench', role: 'workbench', floor: 1, x: toX(83), y: F2_M, z: toZ(128) }),
    Object.freeze({ id: 'belfry_rope_station', role: 'bell_pull', floor: 2, x: toX(CX), y: F3_M, z: toZ(100) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_BELL,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(CX), toY(150), toZ(CZ)]),
    amplitude: 0.24,
    speed: 1.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sentry_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'belfry_alarm_bell_pull_socket',
      part: MAT_BELL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(100) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(113) }) }),
    }),
    Object.freeze({
      id: 'checkpoint_duty_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(97) }) }),
    }),
    Object.freeze({
      id: 'watchroom_gear_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(125) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(115) }) }),
    }),
    Object.freeze({
      id: 'belfry_signal_lantern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(123) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(123), z: toZ(133) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(120) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sentry_south_arch_door',
      kind: 'door',
      socket: 'sentry_south_arch_door_socket',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'belfry_alarm_bell_pull',
      kind: 'control',
      socket: 'belfry_alarm_bell_pull_socket',
      node: MAT_BELL,
      at: Object.freeze([toX(CX), F3_M, toZ(100)]),
    }),
    Object.freeze({
      id: 'checkpoint_duty_desk',
      kind: 'counter',
      socket: 'checkpoint_duty_desk_socket',
      at: Object.freeze([toX(108), F1_M, toZ(84)]),
    }),
    Object.freeze({
      id: 'watchroom_gear_bench',
      kind: 'station',
      domain: 'armory',
      socket: 'watchroom_gear_bench_socket',
      at: Object.freeze([toX(83), F2_M, toZ(125)]),
    }),
    Object.freeze({
      id: 'belfry_signal_lantern',
      kind: 'light',
      socket: 'belfry_signal_lantern_socket',
      at: Object.freeze([toX(CX), toY(123), toZ(133)]),
    }),
  ]),
});

const PAL = Object.freeze({
  foundMain: 0x545963,
  foundAlt: 0x41464f,
  mossPlinth: 0x4e614d,
  quoinStone: 0x878d99,
  stoneLight: 0xa2a8b3,
  wallCream: 0xdfd8c8,
  wallWarm: 0xc4bba8,
  timberDark: 0x543c29,
  timberMid: 0x6c4f37,
  floorA: 0xb59c7b,
  floorB: 0x8c7558,
  threshold: 0x6b707a,
  shutter: 0x3b4d63,
  awningRed: 0x87322b,
  awningCream: 0xebe3d2,
  lanternGlow: 0xffc44f,
  emberGlow: 0xff7e33,
  bronzeDark: 0x7a5c28,
  bronzeMid: 0xb48836,
  bronzeBright: 0xd9a848,
  steel: 0x8c96a1,
  roofMain: 0x465261,
  roofAlt: 0x586678,
  roofRidge: 0x9e8452,
  iron: 0x2c3038,
  bannerBlue: 0x2a4569,
  ropeTan: 0xb89b6a,
  clothRed: 0x963932,
});

function makeShaders(isLod1) {
  const stoneMain = paint('ashlar', PAL.foundMain);
  const stoneAlt = paint('ashlar', PAL.foundAlt);
  const mossPlinth = paint('ashlar', PAL.mossPlinth);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const stoneLight = paint('ashlar', PAL.stoneLight);
  const threshold = paint('ashlar', PAL.threshold);
  const plasterCream = paint('plaster', PAL.wallCream);
  const plasterWarm = paint('plaster', PAL.wallWarm);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const floorPlankA = paint('timber', PAL.floorA);
  const floorPlankB = paint('timber', PAL.floorB);
  const shutter = paint('timber', PAL.shutter);
  const roofMain = paint('tile', PAL.roofMain);
  const roofAlt = paint('tile', PAL.roofAlt);
  const roofRidge = paint('metal', PAL.roofRidge);
  const iron = paint('metal', PAL.iron);
  const steel = paint('metal', PAL.steel);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeMid = paint('metal', PAL.bronzeMid);
  const bronzeBright = paint('metal', PAL.bronzeBright);
  const clothRed = paint('plaster', PAL.clothRed);
  const ropeTan = paint('timber', PAL.ropeTan);

  const stoneFn = isLod1
    ? stoneMain
    : (x, y, z) => {
      if (y <= 7 && (((x >> 3) + (z >> 3)) % 3 === 0)) return mossPlinth(x, y, z);
      return (((x >> 3) + (y >> 2) + (z >> 3)) & 1) === 0 ? stoneMain(x, y, z) : stoneAlt(x, y, z);
    };

  const plasterFn = isLod1
    ? plasterCream
    : (x, y, z) => ((((x >> 4) + (y >> 3) + (z >> 4)) & 1) === 0 ? plasterCream(x, y, z) : plasterWarm(x, y, z));

  const woodFloorFn = isLod1
    ? floorPlankA
    : (x, y, z) => ((((x >> 3) & 1) === 0) ? floorPlankA(x, y, z) : floorPlankB(x, y, z));

  const roofFn = isLod1
    ? roofMain
    : (x, y, z) => ((((Math.floor(x / 8) + Math.floor(y / 5) + Math.floor(z / 8)) & 1) === 0) ? roofMain(x, y, z) : roofAlt(x, y, z));

  return {
    stoneFn,
    stoneMain,
    stoneAlt,
    mossPlinth,
    quoinStone,
    stoneLight,
    threshold,
    plasterFn,
    plasterCream,
    timberDark,
    timberMid,
    woodFloorFn,
    shutter,
    roofFn,
    roofMain,
    roofAlt,
    roofRidge,
    iron,
    steel,
    bronzeDark,
    bronzeMid,
    bronzeBright,
    clothRed,
    ropeTan,
  };
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function buildGroundGuardhouse(g, S, isLod1) {
  // Grounded stone plinth and battered anti-ram base skirt (y = 0..2)
  fillBox(g, PLAN_A - 3, 0, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 3, S.stoneFn);

  // Corner stone buttresses (y = 0..23)
  const corners = [
    [PLAN_A - 4, PLAN_A + 4, PLAN_C - 4, PLAN_C + 4],
    [PLAN_B - 4, PLAN_B + 4, PLAN_C - 4, PLAN_C + 4],
    [PLAN_A - 4, PLAN_A + 4, PLAN_D - 4, PLAN_D + 4],
    [PLAN_B - 4, PLAN_B + 4, PLAN_D - 4, PLAN_D + 4],
  ];
  for (const [bx0, bx1, bz0, bz1] of corners) {
    fillBox(g, bx0, 0, bz0, bx1, 15, bz1, S.stoneFn);
    fillBox(g, bx0 + 1, 16, bz0 + 1, bx1 - 1, 23, bz1 - 1, S.quoinStone);
  }

  // Front approach stone threshold steps and checkpoint apron connecting lantern posts
  fillBox(g, 58, 0, PLAN_D + 1, 106, 1, PLAN_D + 15, S.threshold);
  fillBox(g, 67, 2, PLAN_D + 1, 97, 2, PLAN_D + 8, S.threshold);

  // Main ground-floor ashlar stone walls (y = 3..48)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, S.stoneFn);

  // ArchitecturalRelief on 1F limestone facades: stepped piers & stringcourse
  const f1Front = wallFrame(g, 'front', PLAN_D);
  const f1Rear = wallFrame(g, 'rear', PLAN_C);
  const f1Left = wallFrame(g, 'left', PLAN_A);
  const f1Right = wallFrame(g, 'right', PLAN_B);
  for (const stamp of [f1Front, f1Rear, f1Left, f1Right]) {
    stamp(PLAN_A, FLOOR1_TOP, 0, PLAN_B, FLOOR1_TOP + 3, 2, S.stoneAlt);
    stamp(PLAN_A, FLOOR2_SLAB_Y0 - 3, 0, PLAN_B, FLOOR2_SLAB_Y0 - 1, 2, S.quoinStone);
    steppedPier(stamp, { center: PLAN_A + 4, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 3, half: 3, stone: S.quoinStone, trim: S.stoneLight });
    steppedPier(stamp, { center: PLAN_B - 4, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 3, half: 3, stone: S.quoinStone, trim: S.stoneLight });
  }

  // Corner quoins & corbelled timber jetty brackets (LOD0 detail)
  if (!isLod1) {
    for (let y = FLOOR1_TOP; y <= FLOOR2_SLAB_Y0 - 1; y++) {
      const band = Math.floor(y / 5) & 1;
      const qCol = band === 0 ? S.quoinStone : S.stoneLight;
      const longX = band === 0 ? 6 : 4;
      const longZ = band === 0 ? 4 : 6;
      fillBox(g, PLAN_A, y, PLAN_C, PLAN_A + longX, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_C, PLAN_B, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_A, y, PLAN_D - longZ, PLAN_A + longX, y, PLAN_D, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_D - longZ, PLAN_B, y, PLAN_D, qCol);
    }

    // Corbelled timber jetty brackets (y = 44..48) supporting 2F overhang
    for (let gx = JET_A + 3; gx <= JET_B - 3; gx += 12) {
      fillBox(g, gx, 44, JET_C, gx + 2, 48, PLAN_C - 1, S.timberDark);
      fillBox(g, gx, 44, PLAN_D + 1, gx + 2, 48, JET_D, S.timberDark);
    }
    for (let gz = JET_C + 3; gz <= JET_D - 3; gz += 12) {
      fillBox(g, JET_A, 44, gz, PLAN_A - 1, 48, gz + 2, S.timberDark);
      fillBox(g, PLAN_B + 1, 44, gz, JET_B, 48, gz + 2, S.timberDark);
    }
  }

  // Hollow out ground-floor interior (y = 3..48)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Interior timber plank overlay on 1F stone slab (y = 2)
  fillBox(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, S.woodFloorFn);

  // South arched sentry entrance: clearBox true excavation (zero glass!) + stone archRing
  fillBox(g, 68, FLOOR1_TOP, PLAN_D - WALL_T, 96, 41, PLAN_D, S.stoneLight);
  g.clearBox(70, FLOOR1_TOP, PLAN_D - WALL_T - 2, 94, 35, PLAN_D + 4);
  for (let y = 36; y <= 40; y++) {
    const inset = (y - 35) * 2;
    g.clearBox(70 + inset, y, PLAN_D - WALL_T - 2, 94 - inset, y, PLAN_D + 4);
  }
  archRing(f1Front, {
    center: CX,
    spring: 28,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: S.quoinStone,
    joint: S.stoneAlt,
    key: S.stoneLight,
  });
  fillBox(g, 70, 2, PLAN_D - WALL_T, 94, 2, PLAN_D, S.threshold);

  // Cantilevered timber rain-canopy above South entrance (z = 134..146, y = 41..47)
  for (let dz = 0; dz <= 12; dz++) {
    const cy = 46 - Math.floor(dz / 3);
    fillBox(g, 60, cy, PLAN_D + 1 + dz, 104, cy + 1, PLAN_D + 1 + dz, S.roofFn);
  }
  for (const bx of [63, 101]) {
    fillBox(g, bx, 33, PLAN_D + 1, bx + 2, 45, PLAN_D + 3, S.timberDark);
    if (!isLod1) {
      for (let s = 0; s < 9; s++) {
        fillBox(g, bx, 36 + s, PLAN_D + 3 + s, bx + 2, 37 + s, PLAN_D + 4 + s, S.timberDark);
      }
    }
  }

  // Forged-iron checkpoint lantern posts flanking South entrance
  for (const lx of [60, 104]) {
    fillBox(g, lx - 2, 0, PLAN_D + 11, lx + 2, 3, PLAN_D + 15, S.stoneFn);
    fillBox(g, lx, 4, PLAN_D + 13, lx + 1, 28, PLAN_D + 13, S.iron, MAT_METAL);
    fillBox(g, lx - 1, 29, PLAN_D + 12, lx + 2, 33, PLAN_D + 14, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 1, 34, PLAN_D + 12, lx + 2, 36, PLAN_D + 14, S.iron, MAT_METAL);
  }

  // Recessed 1F watch windows (West, North, East) with stone sills, mullions & timber lintels
  g.clearBox(PLAN_A, 18, 70, PLAN_A + WALL_T - 1, 32, 83);
  fillBox(g, PLAN_A - 2, 16, 69, PLAN_A + WALL_T - 1, 17, 84, S.stoneLight);
  fillBox(g, PLAN_A - 2, 33, 69, PLAN_A + WALL_T - 1, 35, 84, S.timberDark);
  fillBox(g, PLAN_A + 1, 18, 76, PLAN_A + 1, 32, 77, S.timberDark);

  g.clearBox(86, 18, PLAN_C, 99, 32, PLAN_C + WALL_T - 1);
  fillBox(g, 85, 16, PLAN_C - 2, 100, 17, PLAN_C + WALL_T - 1, S.stoneLight);
  fillBox(g, 85, 33, PLAN_C - 2, 100, 35, PLAN_C + WALL_T - 1, S.timberDark);
  fillBox(g, 92, 18, PLAN_C + 1, 93, 32, PLAN_C + 1, S.timberDark);

  g.clearBox(PLAN_B - WALL_T + 1, 18, 58, PLAN_B, 32, 70);
  fillBox(g, PLAN_B - WALL_T + 1, 16, 57, PLAN_B + 2, 17, 71, S.stoneLight);
  fillBox(g, PLAN_B - WALL_T + 1, 33, 57, PLAN_B + 2, 35, 71, S.timberDark);
  fillBox(g, PLAN_B - 1, 18, 64, PLAN_B - 1, 32, 64, S.timberDark);
}

function buildHearthAndChimney(g, S) {
  // East-wall hearth fireplace (z = 105..120) + exterior continuous through-flue chimney stack
  fillBox(g, 123, FLOOR1_TOP, 104, PLAN_B, 23, 122, S.stoneFn);
  fillBox(g, PLAN_B + 1, 0, 106, PLAN_B + 11, 184, 119, S.stoneFn);
  // Corbeled chimney crown at y = 183..187
  fillBox(g, PLAN_B, 183, 105, PLAN_B + 12, 184, 120, S.quoinStone);
  fillBox(g, PLAN_B - 1, 185, 104, PLAN_B + 13, 187, 121, S.stoneLight);

  // Carve firebox mouth and continuous hollow vertical flue
  g.clearBox(123, 4, 108, 131, 15, 118);
  g.clearBox(PLAN_B + 4, 8, 110, PLAN_B + 8, 187, 115);
  g.clearBox(129, 9, 110, PLAN_B + 5, 18, 115);

  // Glowing hearth embers at base of firebox
  fillBox(g, 125, 3, 109, 129, 3, 116, S.stoneAlt);
  fillBox(g, 127, 4, 110, 129, 5, 115, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 122, 23, 102, 128, 25, 123, S.timberDark);
}

function buildGuardhouseInterior(g, S, isLod1) {
  if (isLod1) return;

  // Sentry duty desk (x = 97..118, z = 74..84, y = 3..15)
  fillBox(g, 97, FLOOR1_TOP, 74, 100, 13, 84, S.timberDark);
  fillBox(g, 115, FLOOR1_TOP, 74, 118, 13, 84, S.timberDark);
  fillBox(g, 97, FLOOR1_TOP, 74, 118, 13, 76, S.timberMid);
  fillBox(g, 96, 14, 73, 119, 15, 86, S.timberMid);
  fillBox(g, 102, 16, 77, 109, 16, 82, S.plasterCream);
  fillBox(g, 113, 16, 77, 115, 19, 79, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 113, 20, 77, 115, 20, 79, S.iron, MAT_METAL);

  // Duty stool behind desk
  fillBox(g, 105, FLOOR1_TOP, 65, 110, 9, 70, S.timberDark);

  // Halberd & spear weapon rack along North wall (x = 82..110, z = 37..41, y = 3..28)
  fillBox(g, 82, FLOOR1_TOP, 37, 110, 4, 41, S.timberDark);
  fillBox(g, 82, FLOOR1_TOP, 37, 84, 23, 39, S.timberDark);
  fillBox(g, 108, FLOOR1_TOP, 37, 110, 23, 39, S.timberDark);
  fillBox(g, 82, 18, 37, 110, 19, 39, S.timberDark);
  for (const hx of [87, 92, 97, 102]) {
    fillBox(g, hx, 5, 38, hx, 27, 38, S.timberMid);
    fillBox(g, hx, 28, 38, hx + 1, 32, 38, S.steel, MAT_METAL);
  }

  // Interior East wall lantern directly touching inner wall (x = 128)
  fillBox(g, 126, 29, 84, 128, 31, 87, S.iron, MAT_METAL);
  fillBox(g, 125, 32, 84, 128, 35, 87, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 125, 36, 84, 128, 36, 87, S.iron, MAT_METAL);
}

function buildSwitchbackStair(g, S, cfg) {
  const {
    x0,
    z0,
    baseY,
    flight1OnWest,
    flightW = 16,
    landingDepth = 15,
    stepsPerFlight = 24,
  } = cfg;

  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = flight1OnWest ? x0 : x0 + flightW;
  const f1X1 = f1X0 + flightW - 1;
  const f2X0 = flight1OnWest ? x0 + flightW : x0;
  const f2X1 = f2X0 + flightW - 1;

  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = baseY + stepsPerFlight - 1;

  // Mid-landing platform supported by sturdy corner oak posts down to baseY
  fillBox(g, x0, midY - 3, landZ0, x1, midY, landZ1, S.timberMid);
  for (const px of [x0, x1 - 2]) {
    for (const pz of [landZ0, landZ1 - 2]) {
      fillBox(g, px, baseY, pz, px + 2, midY - 4, pz + 2, S.timberDark);
    }
  }

  // Flight 1: climbing toward -Z from runStartZ to landZ1 + 1
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = baseY + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    const supportY = Math.max(baseY, sy - 3);
    fillBox(g, f1X0, supportY, sz0, f1X1, sy, sz1, S.timberMid);
  }
  fillBox(g, f1X0, baseY, landZ1 + 18, f1X0 + 2, baseY + 13, landZ1 + 20, S.timberDark);
  fillBox(g, f1X1 - 2, baseY, landZ1 + 18, f1X1, baseY + 13, landZ1 + 20, S.timberDark);

  // Flight 2: climbing toward +Z from landZ1 + 1 to runStartZ
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    const supportY = Math.max(baseY, sy - 3);
    fillBox(g, f2X0, supportY, sz0, f2X1, sy, sz1, S.timberMid);
  }
  fillBox(g, f2X0, baseY, landZ1 + 26, f2X0 + 2, midY + 10, landZ1 + 28, S.timberDark);
  fillBox(g, f2X1 - 2, baseY, landZ1 + 26, f2X1, midY + 10, landZ1 + 28, S.timberDark);
}

function buildMiddleWatchroom(g, S, isLod1) {
  // Floor 1 timber slab (y = 49..50)
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, S.woodFloorFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_C + 3, S.timberDark);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_D - 3, JET_B, FLOOR2_SLAB_Y1, JET_D, S.timberDark);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_A + 3, FLOOR2_SLAB_Y1, JET_D, S.timberDark);
  fillBox(g, JET_B - 3, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, S.timberDark);

  // Clear Staircase 1 stairwell opening in Floor 2 slab (x = 37..68, z = 37..99)
  g.clearBox(37, FLOOR2_SLAB_Y0, 37, 68, FLOOR2_SLAB_Y1, 99);

  // Jettied 2F walls: cream plaster infill (y = 51..96)
  fillBox(g, JET_A, FLOOR2_TOP, JET_C, JET_B, FLOOR3_SLAB_Y0 - 1, JET_D, S.plasterFn);

  // ArchitecturalRelief on 2F jettied half-timbered facades
  const f2Front = wallFrame(g, 'front', JET_D);
  const f2Rear = wallFrame(g, 'rear', JET_C);
  const f2Left = wallFrame(g, 'left', JET_A);
  const f2Right = wallFrame(g, 'right', JET_B);
  const jetPiers = [JET_A + 2, JET_A + 29, CX, JET_B - 29, JET_B - 2];

  for (const stamp of [f2Front, f2Rear, f2Left, f2Right]) {
    stamp(JET_A, FLOOR2_TOP, 0, JET_B, FLOOR2_TOP + 2, 2, S.timberDark);
    stamp(JET_A, 67, 0, JET_B, 68, 2, S.timberDark);
    stamp(JET_A, 83, 0, JET_B, 84, 2, S.timberDark);
    stamp(JET_A, FLOOR3_SLAB_Y0 - 3, 0, JET_B, FLOOR3_SLAB_Y0 - 1, 2, S.timberDark);
    for (const u of jetPiers) {
      steppedPier(stamp, { center: u, base: FLOOR2_TOP, spring: FLOOR3_SLAB_Y0 - 3, half: 2, stone: S.timberDark, trim: S.timberMid });
    }
  }

  if (!isLod1) {
    for (let i = 0; i < 14; i++) {
      setVox(g, JET_A + 4 + i, 53 + i, JET_D, S.timberDark(JET_A + 4 + i, 53 + i, JET_D));
      setVox(g, JET_A + 17 - i, 53 + i, JET_D, S.timberDark(JET_A + 17 - i, 53 + i, JET_D));
      setVox(g, JET_B - 17 + i, 53 + i, JET_D, S.timberDark(JET_B - 17 + i, 53 + i, JET_D));
      setVox(g, JET_B - 4 - i, 53 + i, JET_D, S.timberDark(JET_B - 4 - i, 53 + i, JET_D));
      setVox(g, JET_A + 4 + i, 53 + i, JET_C, S.timberDark(JET_A + 4 + i, 53 + i, JET_C));
      setVox(g, JET_A + 17 - i, 53 + i, JET_C, S.timberDark(JET_A + 17 - i, 53 + i, JET_C));
      setVox(g, JET_B - 17 + i, 53 + i, JET_C, S.timberDark(JET_B - 17 + i, 53 + i, JET_C));
      setVox(g, JET_B - 4 - i, 53 + i, JET_C, S.timberDark(JET_B - 4 - i, 53 + i, JET_C));
    }
  }

  // Hollow out 2F watchroom interior (y = 51..96)
  g.clearBox(JET_A + WALL2_T, FLOOR2_TOP, JET_C + WALL2_T, JET_B - WALL2_T, FLOOR3_SLAB_Y0 - 1, JET_D - WALL2_T);

  // Shuttered & mullioned watch windows on all 4 facades (y = 68..82)
  const addWindowZ = (x0, x1, zFace) => {
    const zMin = Math.min(zFace, zFace === JET_D ? JET_D - WALL2_T + 1 : JET_C);
    const zMax = Math.max(zFace, zFace === JET_D ? JET_D : JET_C + WALL2_T - 1);
    g.clearBox(x0, 68, zMin, x1, 82, zMax);
    const xm = Math.round((x0 + x1) * 0.5);
    fillBox(g, xm, 68, zFace, xm, 82, zFace, S.timberDark);
    if (!isLod1) {
      const outZ = zFace === JET_D ? JET_D + 1 : JET_C - 1;
      fillBox(g, x0 - 5, 68, outZ, x0 - 1, 82, outZ, S.shutter);
      fillBox(g, x1 + 1, 68, outZ, x1 + 5, 82, outZ, S.shutter);
      fillBox(g, x0 - 1, 66, outZ, x1 + 1, 67, outZ, S.timberMid);
    }
  };
  const addWindowX = (z0, z1, xFace) => {
    const xMin = Math.min(xFace, xFace === JET_B ? JET_B - WALL2_T + 1 : JET_A);
    const xMax = Math.max(xFace, xFace === JET_B ? JET_B : JET_A + WALL2_T - 1);
    g.clearBox(xMin, 68, z0, xMax, 82, z1);
    const zm = Math.round((z0 + z1) * 0.5);
    fillBox(g, xFace, 68, zm, xFace, 82, zm, S.timberDark);
    if (!isLod1) {
      const outX = xFace === JET_B ? JET_B + 1 : JET_A - 1;
      fillBox(g, outX, 68, z0 - 5, outX, 82, z0 - 1, S.shutter);
      fillBox(g, outX, 68, z1 + 1, outX, 82, z1 + 5, S.shutter);
      fillBox(g, outX, 66, z0 - 1, outX, 67, z1 + 1, S.timberMid);
    }
  };
  addWindowZ(56, 69, JET_D);
  addWindowZ(95, 108, JET_D);
  addWindowZ(74, 90, JET_C);
  addWindowX(72, 87, JET_A);
  addWindowX(59, 74, JET_B);

  if (isLod1) return;

  // Stairwell 1 protective oak balustrade on 2F (keeping South exit x = 53..68, z = 100 open)
  fillBox(g, 69, FLOOR2_TOP, 37, 70, 64, 99, S.timberDark);
  fillBox(g, 37, FLOOR2_TOP, 100, 52, 64, 101, S.timberDark);
  g.clearBox(69, 54, 40, 70, 61, 96);
  for (let bz = 44; bz <= 94; bz += 8) {
    fillBox(g, 69, 54, bz, 70, 61, bz, S.timberMid);
  }

  // 2F Furnishings: patrol map table (x = 77..91, z = 56..74)
  fillBox(g, 77, FLOOR2_TOP, 56, 79, 61, 58, S.timberDark);
  fillBox(g, 89, FLOOR2_TOP, 56, 91, 61, 58, S.timberDark);
  fillBox(g, 77, FLOOR2_TOP, 72, 79, 61, 74, S.timberDark);
  fillBox(g, 89, FLOOR2_TOP, 72, 91, 61, 74, S.timberDark);
  fillBox(g, 76, 62, 55, 92, 64, 75, S.timberMid);
  fillBox(g, 79, 65, 59, 88, 65, 72, S.plasterCream);

  // Armory & gear workbench against South wall (x = 74..92, z = 125..133)
  fillBox(g, 74, FLOOR2_TOP, 125, 92, 61, 133, S.timberDark);
  fillBox(g, 73, 62, 124, 93, 64, 133, S.timberMid);
  fillBox(g, 77, 65, 128, 82, 67, 131, S.steel, MAT_METAL);
  fillBox(g, 86, 65, 128, 90, 68, 131, S.bronzeMid, MAT_METAL);

  // Sentry rest cot in SW corner (x = 31..46, z = 119..132)
  fillBox(g, 31, FLOOR2_TOP, 119, 46, 56, 132, S.timberDark);
  fillBox(g, 32, 57, 120, 45, 59, 131, S.clothRed);
  fillBox(g, 32, 60, 120, 36, 60, 131, S.plasterCream);

  // Interior 2F patrol wall lantern touching inner South wall (z = 134)
  fillBox(g, 81, 79, 132, 83, 81, 134, S.iron, MAT_METAL);
  fillBox(g, 81, 82, 132, 83, 85, 134, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 81, 86, 132, 83, 86, 134, S.iron, MAT_METAL);
}

function buildTopBelfryAndSpire(g, S, isLod1) {
  // Floor 3 (Belfry) heavy timber deck (y = 97..98)
  fillBox(g, JET_A, FLOOR3_SLAB_Y0, JET_C, JET_B, FLOOR3_SLAB_Y1, JET_D, S.woodFloorFn);
  g.clearBox(97, FLOOR3_SLAB_Y0, 36, 128, FLOOR3_SLAB_Y1, 98);

  // Perimeter crenellated patrol parapet & battlements (y = 99..114, merlons y = 115..120)
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_B, 114, JET_C + 3, S.stoneFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_D - 3, JET_B, 114, JET_D, S.stoneFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_A + 3, 114, JET_D, S.stoneFn);
  fillBox(g, JET_B - 3, FLOOR3_TOP, JET_C, JET_B, 114, JET_D, S.stoneFn);

  for (let m = JET_A + 8; m <= JET_B - 13; m += 15) {
    fillBox(g, m, 115, JET_C, m + 6, 120, JET_C + 3, S.quoinStone);
    fillBox(g, m, 115, JET_D - 3, m + 6, 120, JET_D, S.quoinStone);
    fillBox(g, JET_A, 115, m, JET_A + 3, 120, m + 6, S.quoinStone);
    fillBox(g, JET_B - 3, 115, m, JET_B, 120, m + 6, S.quoinStone);
  }

  // Heavy-timber corner piers & intermediate belfry arcade columns (y = 99..155)
  const belfryPosts = [JET_A, JET_A + 36, JET_B - 39, JET_B - 3];
  for (const bp of belfryPosts) {
    fillBox(g, bp, FLOOR3_TOP, JET_C, bp + 3, PLATE - 1, JET_C + 3, S.timberDark);
    fillBox(g, bp, FLOOR3_TOP, JET_D - 3, bp + 3, PLATE - 1, JET_D, S.timberDark);
    fillBox(g, JET_A, FLOOR3_TOP, bp, JET_A + 3, PLATE - 1, bp + 3, S.timberDark);
    fillBox(g, JET_B - 3, FLOOR3_TOP, bp, JET_B, PLATE - 1, bp + 3, S.timberDark);
  }

  // Upper eave timber ring beam (y = 152..155) & belfry arcade arches
  fillBox(g, JET_A, PLATE - 4, JET_C, JET_B, PLATE - 1, JET_C + 3, S.timberDark);
  fillBox(g, JET_A, PLATE - 4, JET_D - 3, JET_B, PLATE - 1, JET_D, S.timberDark);
  fillBox(g, JET_A, PLATE - 4, JET_C, JET_A + 3, PLATE - 1, JET_D, S.timberDark);
  fillBox(g, JET_B - 3, PLATE - 4, JET_C, JET_B, PLATE - 1, JET_D, S.timberDark);

  const bFront = wallFrame(g, 'front', JET_D);
  const bRear = wallFrame(g, 'rear', JET_C);
  const bLeft = wallFrame(g, 'left', JET_A);
  const bRight = wallFrame(g, 'right', JET_B);
  for (const stamp of [bFront, bRear, bLeft, bRight]) {
    archRing(stamp, {
      center: CX,
      spring: 138,
      radius: 14,
      thickness: 3,
      depth: 2,
      stone: S.timberDark,
      joint: S.timberMid,
      key: S.roofRidge,
    });
    // Eave rafter tails around spire base
    for (let ru = JET_A + 4; ru <= JET_B - 4; ru += 10) {
      stamp(ru, PLATE - 3, 1, ru + 2, PLATE - 1, 4, S.timberMid);
    }
  }

  // Stairwell 2 safety balustrade on Belfry deck (LOD0 detail)
  if (!isLod1) {
    fillBox(g, 95, FLOOR3_TOP, 36, 96, 113, 98, S.timberDark);
    fillBox(g, 113, FLOOR3_TOP, 99, 128, 113, 100, S.timberDark);
    g.clearBox(95, 102, 39, 96, 110, 95);
    for (let bz = 44; bz <= 94; bz += 8) {
      fillBox(g, 95, 102, bz, 96, 110, bz, S.timberMid);
    }
  }

  // Four corner night patrol signal lanterns mounted directly on belfry corner piers
  const lanternCorners = [
    [JET_A + 4, JET_C + 3],
    [JET_B - 7, JET_C + 3],
    [JET_A + 4, JET_D - 6],
    [JET_B - 7, JET_D - 6],
  ];
  for (const [lx, lz] of lanternCorners) {
    fillBox(g, lx, 123, lz, lx + 3, 125, lz + 3, S.iron, MAT_METAL);
    fillBox(g, lx, 126, lz, lx + 3, 130, lz + 3, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx, 131, lz, lx + 3, 132, lz + 3, S.iron, MAT_METAL);
  }
  // South belfry signal beacon lantern on South central parapet
  fillBox(g, CX - 2, 115, JET_D - 3, CX + 2, 120, JET_D, S.iron, MAT_METAL);
  fillBox(g, CX - 2, 121, JET_D - 3, CX + 2, 126, JET_D, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, CX - 2, 127, JET_D - 3, CX + 2, 128, JET_D, S.iron, MAT_METAL);

  // Heavy oak bell-frame bents & headstock yoke (y = 151..155)
  fillBox(g, 63, FLOOR3_TOP, 79, 66, PLATE - 1, 85, S.timberDark);
  fillBox(g, 98, FLOOR3_TOP, 79, 101, PLATE - 1, 85, S.timberDark);
  fillBox(g, 63, 151, 79, 101, 155, 85, S.timberDark);

  // Bell-pull oak bollard & hemp pull rope joined to overhead yoke beam
  fillBox(g, CX - 2, FLOOR3_TOP, 99, CX + 2, 110, 101, S.timberDark);
  fillBox(g, CX, 111, 100, CX, 151, 100, S.ropeTan);
  fillBox(g, CX - 2, 151, 85, CX + 2, 154, 101, S.timberDark);

  // Sculpted Hollow Cast-Bronze Great Alarm Bell (dedicated materialKey -> real child mesh!)
  for (let y = 133; y <= 150; y++) {
    const t = (150 - y) / 17;
    const outerR = 3.3 + Math.pow(t, 1.45) * 5.6;
    const innerR = y <= 146 ? Math.max(0, outerR - 2.0) : 0;
    const rCeil = Math.ceil(outerR);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist <= outerR && dist >= innerR) {
          const bandFn = (y === 134 || y === 143)
            ? S.bronzeBright
            : (y >= 147 ? S.bronzeDark : S.bronzeMid);
          setVox(g, CX + dx, y, CZ + dz, bandFn(CX + dx, y, CZ + dz), MAT_BELL);
        }
      }
    }
  }
  fillBox(g, CX, 134, CZ, CX, 147, CZ, S.bronzeDark, MAT_BELL);
  fillBox(g, CX - 2, 132, CZ - 2, CX + 2, 134, CZ + 2, S.bronzeBright, MAT_BELL);

  // Steep Pyramidal Slate-Tile Spire Roof (y = 156..236)
  for (let dy = 0; dy <= 80; dy++) {
    const y = PLATE + dy;
    const half = Math.max(1, Math.round(61 - (dy * 59) / 80));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = dy <= 3 ? 4 : 2;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 3) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 1;
        const col = isRidge ? S.roofRidge(x, y, z) : S.roofFn(x, y, z);
        setVox(g, x, y, z, col);
      }
    }
  }

  // Gilded bronze spire finial & wind-vane crossbar (y = 237..249)
  fillBox(g, CX - 2, 237, CZ - 2, CX + 2, 240, CZ + 2, S.bronzeMid, MAT_METAL);
  fillBox(g, CX, 241, CZ, CX, 249, CZ, S.bronzeBright, MAT_METAL);
  fillBox(g, CX - 6, 245, CZ, CX + 6, 246, CZ, S.bronzeBright, MAT_METAL);
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint: 0xd8eaf2,
      }),
    );
  };
  // 1F watch windows (West, North, East)
  addPane(toX(PLAN_A + 2), toY(25), toZ(76.5), +(14 * VS).toFixed(4), +(15 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(92.5), toY(25), toZ(PLAN_C + 2), +(14 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(25), toZ(64), +(13 * VS).toFixed(4), +(15 * VS).toFixed(4), Math.PI * 0.5);

  // 2F shuttered watch windows (2x South, 1x North, 1x West, 1x East, each double-casement)
  const f2WinY = toY(75);
  const f2H = +(15 * VS).toFixed(4);
  const f2HalfW = +(6.5 * VS).toFixed(4);
  for (const wx of [59.5, 66, 98, 104.5]) {
    addPane(toX(wx), f2WinY, toZ(JET_D - 1), f2HalfW, f2H, 0);
  }
  for (const wx of [78, 86]) {
    addPane(toX(wx), f2WinY, toZ(JET_C + 1), +(8 * VS).toFixed(4), f2H, 0);
  }
  for (const wz of [75.5, 83.5]) {
    addPane(toX(JET_A + 1), f2WinY, toZ(wz), +(8 * VS).toFixed(4), f2H, Math.PI * 0.5);
  }
  for (const wz of [62.5, 70.5]) {
    addPane(toX(JET_B - 1), f2WinY, toZ(wz), +(8 * VS).toFixed(4), f2H, Math.PI * 0.5);
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'sentry_canopy_valance_left',
      position: Object.freeze([toX(71), toY(41.5), toZ(PLAN_D + 13.5)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningRed,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.8,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'sentry_canopy_valance_right',
      position: Object.freeze([toX(93), toY(41.5), toZ(PLAN_D + 13.5)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.8,
      phase: 1.1,
    }),
    Object.freeze({
      name: 'guild_vigilance_banner_south_west',
      position: Object.freeze([toX(44), toY(79), toZ(JET_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.5,
      phase: 0.4,
    }),
    Object.freeze({
      name: 'guild_vigilance_banner_south_east',
      position: Object.freeze([toX(120), toY(79), toZ(JET_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(23 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.5,
      phase: 1.6,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const S = makeShaders(isLod1);

  buildGroundGuardhouse(g, S, isLod1);
  buildHearthAndChimney(g, S);
  buildGuardhouseInterior(g, S, isLod1);
  buildMiddleWatchroom(g, S, isLod1);
  buildTopBelfryAndSpire(g, S, isLod1);

  // Continuous 1:2 switchback staircases linking all 3 walkable levels
  buildSwitchbackStair(
    g,
    S,
    {
      x0: 37,
      z0: 37,
      baseY: FLOOR1_TOP,
      flight1OnWest: true,
      flightW: 16,
      landingDepth: 15,
      stepsPerFlight: 24,
    },
  );

  buildSwitchbackStair(
    g,
    S,
    {
      x0: 97,
      z0: 36,
      baseY: FLOOR2_TOP,
      flight1OnWest: false,
      flightW: 16,
      landingDepth: 15,
      stepsPerFlight: 24,
    },
  );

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
  handle.paletteAccentHex = shadeColorHex(PAL.quoinStone, 1.0);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8,15.625,8.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.4308,0,-1.6935],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4308,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.6935],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.4308,"z":0,"hx":1.5292,"hz":3.0063,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.5492,"z":0,"hx":1.4108,"hz":3.0063,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.4308,"z":0,"hx":1.5292,"hz":3.0063,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.5492,"z":0,"hx":1.4108,"hz":3.0063,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.5133,0,0],[0.7027,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.5133,4.2,0],[0.7027,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.4308,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.5492,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.4308,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.5492,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-1.6935,"hx":2.96,"hz":1.3128,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.3328,"hx":2.96,"hz":1.6735,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-1.6935,"hx":2.96,"hz":1.3128,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.3328,"hx":2.96,"hz":1.6735,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-0.9058],[0,0,0.3287]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-0.9058],[0,4.2,0.3287]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-1.6935]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.3328]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-1.6935]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.3328]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
