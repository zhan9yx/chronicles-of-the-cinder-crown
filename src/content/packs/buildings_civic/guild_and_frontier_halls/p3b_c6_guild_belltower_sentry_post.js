/**
 * Phase 3 (S2_PHASE3) Wave P3B23 Seat 3 - Frontier Guild Belltower Sentry Post
 * (c6_guild_belltower_sentry_post / 公会钟楼哨卡)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.16m): Ashlar limestone sentry guardhouse base with battered plinth,
 *    corner quoins and stone buttresses, clearBox-excavated arched South sentry doorway,
 *    cantilevered timber rain-canopy with red-and-cream striped valance (clothParts),
 *    forged-iron checkpoint lantern posts, East-wall hearth fireplace with glowing embers
 *    and exterior continuous hollow chimney flue, halberd rack, and duty desk.
 *  - Middle Floor (3.20m): Corbel-supported jettied half-timbered watchroom and gear
 *    platform with dark oak X-bracing over cream plaster, shuttered watch windows
 *    (glassPanes), blue guild vigilance banners (clothParts), patrol map table, armory
 *    workbench, sentry rest cot, and patrol wall lantern.
 *  - Top Floor (6.24m): Open heavy-timber belfry gallery with crenellated patrol
 *    battlements, four-sided arched timber colonnade, corner night signal lanterns,
 *    heavy oak bell-frame bents and headstock yoke suspending a sculpted hollow
 *    cast-bronze great alarm bell (named child mesh guild_bronze_alarm_bell with
 *    kineticParts hinge sway), and steep pyramidal slate-tile spire roof with gilded
 *    ridge ribs and bronze finial.
 *  - Continuous 1:2 switchback staircases connect Floor 0 -> Floor 1 (West stairwell)
 *    and Floor 1 -> Floor 2 (East stairwell) with >= 2.0m clear headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_belltower_sentry_post';

const VS = 0.08;
const W = 128;
const H = 198;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 64;
const CZ = 64;

const PLAN_A = 24;
const PLAN_B = 104;
const PLAN_C = 24;
const PLAN_D = 104;
const WALL_T = 4;

const JET_A = 20;
const JET_B = 108;
const JET_C = 20;
const JET_D = 108;
const WALL2_T = 3;

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2_SLAB_Y0 = 38;
const FLOOR2_SLAB_Y1 = 39;
const FLOOR2_TOP = 40;
const FLOOR3_SLAB_Y0 = 76;
const FLOOR3_SLAB_Y1 = 77;
const FLOOR3_TOP = 78;
const PLATE = 122;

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
  doorW: +(19 * VS).toFixed(4),
  doorH: +(29 * VS).toFixed(4),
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
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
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
      start: Object.freeze({ x: toX(35), y: F1_M, z: toZ(78) }),
      end: Object.freeze({ x: toX(48), y: F2_M, z: toZ(78) }),
      widthM: +(13 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'watchroom_to_belfry_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(95), y: F2_M, z: toZ(77) }),
      end: Object.freeze({ x: toX(82), y: F3_M, z: toZ(77) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'checkpoint_duty_desk', role: 'desk', floor: 0, x: toX(84), y: F1_M, z: toZ(61) }),
    Object.freeze({ id: 'hearth_warming_zone', role: 'hearth', floor: 0, x: toX(94), y: F1_M, z: toZ(88) }),
    Object.freeze({ id: 'watchroom_map_table', role: 'table', floor: 1, x: toX(66), y: F2_M, z: toZ(52) }),
    Object.freeze({ id: 'watchroom_gear_bench', role: 'workbench', floor: 1, x: toX(65), y: F2_M, z: toZ(100) }),
    Object.freeze({ id: 'belfry_rope_station', role: 'bell_pull', floor: 2, x: toX(CX), y: F3_M, z: toZ(78) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_BELL,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(CX), toY(117), toZ(CZ)]),
    amplitude: 0.24,
    speed: 1.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sentry_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(92) }) }),
    }),
    Object.freeze({
      id: 'belfry_alarm_bell_pull_socket',
      part: MAT_BELL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(86) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(88) }) }),
    }),
    Object.freeze({
      id: 'checkpoint_duty_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(76) }) }),
    }),
    Object.freeze({
      id: 'watchroom_gear_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(98) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(90) }) }),
    }),
    Object.freeze({
      id: 'belfry_signal_lantern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(96) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(96), z: toZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(94) }) }),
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
      at: Object.freeze([toX(CX), F3_M, toZ(78)]),
    }),
    Object.freeze({
      id: 'checkpoint_duty_desk',
      kind: 'counter',
      socket: 'checkpoint_duty_desk_socket',
      at: Object.freeze([toX(84), F1_M, toZ(66)]),
    }),
    Object.freeze({
      id: 'watchroom_gear_bench',
      kind: 'station',
      domain: 'armory',
      socket: 'watchroom_gear_bench_socket',
      at: Object.freeze([toX(65), F2_M, toZ(98)]),
    }),
    Object.freeze({
      id: 'belfry_signal_lantern',
      kind: 'light',
      socket: 'belfry_signal_lantern_socket',
      at: Object.freeze([toX(CX), toY(96), toZ(104)]),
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

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.08, sx = 4, sy = 3, sz = 4) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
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

function stoneTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 8);
  const base = ((bx + by + bz) & 1) === 0 ? PAL.foundMain : PAL.foundAlt;
  if (y <= 5 && hash3(bx, by, bz) > 0.72) {
    return blockTone(PAL.mossPlinth, x, y, z, 0.06, 8, 4, 8);
  }
  return blockTone(base, x, y, z, 0.06, 8, 4, 8);
}

function plasterTone(x, y, z) {
  const base = hash3(Math.floor(x / 8), Math.floor(y / 6), Math.floor(z / 8)) > 0.5
    ? PAL.wallCream
    : PAL.wallWarm;
  return blockTone(base, x, y, z, 0.04, 8, 6, 8);
}

function woodFloorTone(x, y, z) {
  const plank = Math.floor(x / 6);
  const base = (plank & 1) === 0 ? PAL.floorA : PAL.floorB;
  return blockTone(base, x, y, z, 0.05, 6, 2, 16);
}

function timberTone(x, y, z, dark = true) {
  return blockTone(dark ? PAL.timberDark : PAL.timberMid, x, y, z, 0.05, 6, 6, 6);
}

function buildGroundGuardhouse(g, isLod1) {
  const stoneFn = isLod1 ? PAL.foundMain : stoneTone;
  const woodFn = isLod1 ? PAL.floorA : woodFloorTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);

  // Grounded stone plinth and battered anti-ram base skirt (y = 0..1)
  fillBox(g, PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 2, stoneFn);

  // Corner stone buttresses (y = 0..18)
  const corners = [
    [PLAN_A - 3, PLAN_A + 3, PLAN_C - 3, PLAN_C + 3],
    [PLAN_B - 3, PLAN_B + 3, PLAN_C - 3, PLAN_C + 3],
    [PLAN_A - 3, PLAN_A + 3, PLAN_D - 3, PLAN_D + 3],
    [PLAN_B - 3, PLAN_B + 3, PLAN_D - 3, PLAN_D + 3],
  ];
  for (const [bx0, bx1, bz0, bz1] of corners) {
    fillBox(g, bx0, 0, bz0, bx1, 12, bz1, stoneFn);
    fillBox(g, bx0 + 1, 13, bz0 + 1, bx1 - 1, 18, bz1 - 1, PAL.quoinStone);
  }

  // Front approach stone threshold steps and checkpoint apron connecting lantern posts
  fillBox(g, 45, 0, PLAN_D + 1, 83, 0, PLAN_D + 12, PAL.threshold);
  fillBox(g, 52, 1, PLAN_D + 1, 76, 1, PLAN_D + 6, PAL.threshold);

  // Main ground-floor ashlar stone walls (y = 2..37)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, stoneFn);

  // Corner quoins along vertical edges (LOD0 detail)
  if (!isLod1) {
    for (let y = FLOOR1_TOP; y <= FLOOR2_SLAB_Y0 - 1; y++) {
      const band = Math.floor(y / 4) & 1;
      const qCol = band === 0 ? PAL.quoinStone : PAL.stoneLight;
      const longX = band === 0 ? 5 : 3;
      const longZ = band === 0 ? 3 : 5;
      fillBox(g, PLAN_A, y, PLAN_C, PLAN_A + longX, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_C, PLAN_B, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_A, y, PLAN_D - longZ, PLAN_A + longX, y, PLAN_D, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_D - longZ, PLAN_B, y, PLAN_D, qCol);
    }

    // Corbelled timber jetty brackets (y = 35..37) supporting 2F overhang
    for (let gx = JET_A + 2; gx <= JET_B - 2; gx += 10) {
      fillBox(g, gx, 35, JET_C, gx + 2, 37, PLAN_C - 1, timberDarkFn);
      fillBox(g, gx, 35, PLAN_D + 1, gx + 2, 37, JET_D, timberDarkFn);
    }
    for (let gz = JET_C + 2; gz <= JET_D - 2; gz += 10) {
      fillBox(g, JET_A, 35, gz, PLAN_A - 1, 37, gz + 2, timberDarkFn);
      fillBox(g, PLAN_B + 1, 35, gz, JET_B, 37, gz + 2, timberDarkFn);
    }
  }

  // Hollow out ground-floor interior (y = 2..37)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Interior timber plank overlay on 1F stone slab (y = 1)
  fillBox(g, PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, woodFn);

  // South arched sentry entrance: clearBox true excavation (zero glass!)
  fillBox(g, 53, FLOOR1_TOP, PLAN_D - WALL_T, 75, 32, PLAN_D, PAL.stoneLight);
  g.clearBox(55, FLOOR1_TOP, PLAN_D - WALL_T - 2, 73, 27, PLAN_D + 3);
  for (let y = 28; y <= 31; y++) {
    const inset = (y - 27) * 2;
    g.clearBox(55 + inset, y, PLAN_D - WALL_T - 2, 73 - inset, y, PLAN_D + 3);
  }
  fillBox(g, 55, 1, PLAN_D - WALL_T, 73, 1, PLAN_D, PAL.threshold);

  // Cantilevered timber rain-canopy above South entrance (z = 105..114, y = 32..36)
  for (let dz = 0; dz <= 9; dz++) {
    const cy = 36 - Math.floor(dz / 3);
    fillBox(g, 47, cy, PLAN_D + 1 + dz, 81, cy + 1, PLAN_D + 1 + dz, (x) =>
      (isLod1 || (Math.floor(x / 4) & 1) === 0 ? PAL.roofMain : PAL.roofAlt));
  }
  for (const bx of [49, 79]) {
    fillBox(g, bx, 26, PLAN_D + 1, bx + 1, 35, PLAN_D + 2, timberDarkFn);
    if (!isLod1) {
      for (let s = 0; s < 7; s++) {
        fillBox(g, bx, 28 + s, PLAN_D + 2 + s, bx + 1, 29 + s, PLAN_D + 3 + s, timberDarkFn);
      }
    }
  }

  // Forged-iron checkpoint lantern posts flanking South entrance
  for (const lx of [47, 81]) {
    fillBox(g, lx - 1, 0, PLAN_D + 9, lx + 1, 2, PLAN_D + 11, stoneFn);
    fillBox(g, lx, 3, PLAN_D + 10, lx, 22, PLAN_D + 10, PAL.iron, MAT_METAL);
    fillBox(g, lx - 1, 23, PLAN_D + 9, lx + 1, 26, PLAN_D + 11, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 1, 27, PLAN_D + 9, lx + 1, 28, PLAN_D + 11, PAL.iron, MAT_METAL);
  }

  // Recessed 1F watch windows (West, North, East) with stone sills and timber lintels
  g.clearBox(PLAN_A, 14, 55, PLAN_A + WALL_T - 1, 25, 65);
  fillBox(g, PLAN_A - 1, 13, 54, PLAN_A + WALL_T - 1, 13, 66, PAL.stoneLight);
  fillBox(g, PLAN_A - 1, 26, 54, PLAN_A + WALL_T - 1, 27, 66, timberDarkFn);

  g.clearBox(67, 14, PLAN_C, 77, 25, PLAN_C + WALL_T - 1);
  fillBox(g, 66, 13, PLAN_C - 1, 78, 13, PLAN_C + WALL_T - 1, PAL.stoneLight);
  fillBox(g, 66, 26, PLAN_C - 1, 78, 27, PLAN_C + WALL_T - 1, timberDarkFn);

  g.clearBox(PLAN_B - WALL_T + 1, 14, 45, PLAN_B, 25, 55);
  fillBox(g, PLAN_B - WALL_T + 1, 13, 44, PLAN_B + 1, 13, 56, PAL.stoneLight);
  fillBox(g, PLAN_B - WALL_T + 1, 26, 44, PLAN_B + 1, 27, 56, timberDarkFn);
}

function buildHearthAndChimney(g, isLod1) {
  const stoneFn = isLod1 ? PAL.foundMain : stoneTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);

  // East-wall hearth fireplace (z = 82..94) + exterior continuous through-flue chimney stack
  fillBox(g, 96, FLOOR1_TOP, 81, PLAN_B, 18, 95, stoneFn);
  fillBox(g, PLAN_B + 1, 0, 83, PLAN_B + 9, 144, 93, stoneFn);
  fillBox(g, PLAN_B, 145, 82, PLAN_B + 10, 146, 94, PAL.quoinStone);

  // Carve firebox mouth and continuous hollow vertical flue
  g.clearBox(96, 3, 84, 102, 12, 92);
  g.clearBox(PLAN_B + 3, 6, 86, PLAN_B + 7, 146, 90);
  g.clearBox(101, 7, 86, PLAN_B + 4, 14, 90);

  // Glowing hearth embers at base of firebox
  fillBox(g, 98, 2, 85, 101, 2, 91, PAL.foundAlt);
  fillBox(g, 99, 3, 86, 101, 4, 90, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 95, 18, 80, 100, 19, 96, timberDarkFn);
}

function buildGuardhouseInterior(g, isLod1) {
  if (isLod1) return;
  const timberDarkFn = (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = (x, y, z) => timberTone(x, y, z, false);

  // Sentry duty desk (x = 76..92, z = 58..66, y = 2..11)
  fillBox(g, 76, FLOOR1_TOP, 58, 78, 10, 66, timberDarkFn);
  fillBox(g, 90, FLOOR1_TOP, 58, 92, 10, 66, timberDarkFn);
  fillBox(g, 76, FLOOR1_TOP, 58, 92, 10, 59, timberMidFn);
  fillBox(g, 75, 11, 57, 93, 12, 67, timberMidFn);
  fillBox(g, 80, 13, 60, 85, 13, 64, PAL.wallCream);
  fillBox(g, 88, 13, 60, 90, 15, 62, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 88, 16, 60, 90, 16, 62, PAL.iron, MAT_METAL);

  // Duty stool behind desk
  fillBox(g, 82, FLOOR1_TOP, 51, 86, 7, 55, timberDarkFn);

  // Halberd & spear weapon rack along North wall (x = 64..86, z = 29..32, y = 2..22)
  fillBox(g, 64, FLOOR1_TOP, 29, 86, 3, 32, timberDarkFn);
  fillBox(g, 64, FLOOR1_TOP, 29, 65, 18, 30, timberDarkFn);
  fillBox(g, 85, FLOOR1_TOP, 29, 86, 18, 30, timberDarkFn);
  fillBox(g, 64, 14, 29, 86, 15, 30, timberDarkFn);
  for (const hx of [68, 72, 76, 80]) {
    fillBox(g, hx, 4, 30, hx, 21, 30, timberMidFn);
    fillBox(g, hx, 22, 30, hx + 1, 25, 30, PAL.steel, MAT_METAL);
  }

  // Interior East wall lantern directly touching inner wall (x = 100)
  fillBox(g, 99, 23, 66, 100, 24, 68, PAL.iron, MAT_METAL);
  fillBox(g, 98, 25, 66, 100, 27, 68, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 98, 28, 66, 100, 28, 68, PAL.iron, MAT_METAL);
}

function buildSwitchbackStair(g, cfg, isLod1) {
  const {
    x0,
    z0,
    baseY,
    flight1OnWest,
    flightW = 13,
    landingDepth = 12,
    stepsPerFlight = 19,
  } = cfg;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = isLod1 ? PAL.timberMid : (x, y, z) => timberTone(x, y, z, false);

  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = flight1OnWest ? x0 : x0 + flightW;
  const f1X1 = f1X0 + flightW - 1;
  const f2X0 = flight1OnWest ? x0 + flightW : x0;
  const f2X1 = f2X0 + flightW - 1;

  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = baseY + stepsPerFlight - 1;

  // Mid-landing platform supported by sturdy corner oak posts down to baseY
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, timberMidFn);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, baseY, pz, px + 1, midY - 3, pz + 1, timberDarkFn);
    }
  }

  // Flight 1: climbing toward -Z from runStartZ to landZ1 + 1
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = baseY + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    const supportY = Math.max(baseY, sy - 2);
    fillBox(g, f1X0, supportY, sz0, f1X1, sy, sz1, timberMidFn);
  }
  fillBox(g, f1X0, baseY, landZ1 + 14, f1X0 + 1, baseY + 10, landZ1 + 15, timberDarkFn);
  fillBox(g, f1X1 - 1, baseY, landZ1 + 14, f1X1, baseY + 10, landZ1 + 15, timberDarkFn);

  // Flight 2: climbing toward +Z from landZ1 + 1 to runStartZ
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    const supportY = Math.max(baseY, sy - 2);
    fillBox(g, f2X0, supportY, sz0, f2X1, sy, sz1, timberMidFn);
  }
  fillBox(g, f2X0, baseY, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, timberDarkFn);
  fillBox(g, f2X1 - 1, baseY, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, timberDarkFn);
}

function buildMiddleWatchroom(g, isLod1) {
  const woodFn = isLod1 ? PAL.floorA : woodFloorTone;
  const plasterFn = isLod1 ? PAL.wallCream : plasterTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = isLod1 ? PAL.timberMid : (x, y, z) => timberTone(x, y, z, false);

  // Floor 1 timber slab (y = 38..39)
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, woodFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_C + 2, timberDarkFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_D - 2, JET_B, FLOOR2_SLAB_Y1, JET_D, timberDarkFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_A + 2, FLOOR2_SLAB_Y1, JET_D, timberDarkFn);
  fillBox(g, JET_B - 2, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, timberDarkFn);

  // Clear Staircase 1 stairwell opening in Floor 1 slab (x = 29..54, z = 29..78)
  g.clearBox(29, FLOOR2_SLAB_Y0, 29, 54, FLOOR2_SLAB_Y1, 78);

  // Jettied 2F walls: cream plaster infill (y = 40..75)
  fillBox(g, JET_A, FLOOR2_TOP, JET_C, JET_B, FLOOR3_SLAB_Y0 - 1, JET_D, plasterFn);

  // Dark oak half-timber posts, rails, and X-bracing on outer wall faces
  const posts = [JET_A, JET_A + 22, CX - 1, JET_B - 22, JET_B - 2];
  for (const p of posts) {
    fillBox(g, p, FLOOR2_TOP, JET_C, p + 2, FLOOR3_SLAB_Y0 - 1, JET_C + 1, timberDarkFn);
    fillBox(g, p, FLOOR2_TOP, JET_D - 1, p + 2, FLOOR3_SLAB_Y0 - 1, JET_D, timberDarkFn);
    fillBox(g, JET_A, FLOOR2_TOP, p, JET_A + 1, FLOOR3_SLAB_Y0 - 1, p + 2, timberDarkFn);
    fillBox(g, JET_B - 1, FLOOR2_TOP, p, JET_B, FLOOR3_SLAB_Y0 - 1, p + 2, timberDarkFn);
  }
  for (const ry of [FLOOR2_TOP, 52, 65, FLOOR3_SLAB_Y0 - 2]) {
    fillBox(g, JET_A, ry, JET_C, JET_B, ry + 1, JET_C + 1, timberDarkFn);
    fillBox(g, JET_A, ry, JET_D - 1, JET_B, ry + 1, JET_D, timberDarkFn);
    fillBox(g, JET_A, ry, JET_C, JET_A + 1, ry + 1, JET_D, timberDarkFn);
    fillBox(g, JET_B - 1, ry, JET_C, JET_B, ry + 1, JET_D, timberDarkFn);
  }
  if (!isLod1) {
    for (let i = 0; i < 11; i++) {
      setVox(g, JET_A + 3 + i, 41 + i, JET_D, PAL.timberDark);
      setVox(g, JET_A + 13 - i, 41 + i, JET_D, PAL.timberDark);
      setVox(g, JET_B - 13 + i, 41 + i, JET_D, PAL.timberDark);
      setVox(g, JET_B - 3 - i, 41 + i, JET_D, PAL.timberDark);
      setVox(g, JET_A + 3 + i, 41 + i, JET_C, PAL.timberDark);
      setVox(g, JET_A + 13 - i, 41 + i, JET_C, PAL.timberDark);
      setVox(g, JET_B - 13 + i, 41 + i, JET_C, PAL.timberDark);
      setVox(g, JET_B - 3 - i, 41 + i, JET_C, PAL.timberDark);
    }
  }

  // Hollow out 2F watchroom interior (y = 40..75)
  g.clearBox(JET_A + WALL2_T, FLOOR2_TOP, JET_C + WALL2_T, JET_B - WALL2_T, FLOOR3_SLAB_Y0 - 1, JET_D - WALL2_T);

  // Shuttered watch windows on all 4 facades (y = 53..64)
  const addWindowZ = (x0, x1, zFace) => {
    const zMin = Math.min(zFace, zFace === JET_D ? JET_D - WALL2_T + 1 : JET_C);
    const zMax = Math.max(zFace, zFace === JET_D ? JET_D : JET_C + WALL2_T - 1);
    g.clearBox(x0, 53, zMin, x1, 64, zMax);
    if (!isLod1) {
      const outZ = zFace === JET_D ? JET_D + 1 : JET_C - 1;
      fillBox(g, x0 - 4, 53, outZ, x0 - 1, 64, outZ, PAL.shutter);
      fillBox(g, x1 + 1, 53, outZ, x1 + 4, 64, outZ, PAL.shutter);
    }
  };
  const addWindowX = (z0, z1, xFace) => {
    const xMin = Math.min(xFace, xFace === JET_B ? JET_B - WALL2_T + 1 : JET_A);
    const xMax = Math.max(xFace, xFace === JET_B ? JET_B : JET_A + WALL2_T - 1);
    g.clearBox(xMin, 53, z0, xMax, 64, z1);
    if (!isLod1) {
      const outX = xFace === JET_B ? JET_B + 1 : JET_A - 1;
      fillBox(g, outX, 53, z0 - 4, outX, 64, z0 - 1, PAL.shutter);
      fillBox(g, outX, 53, z1 + 1, outX, 64, z1 + 4, PAL.shutter);
    }
  };
  addWindowZ(44, 54, JET_D);
  addWindowZ(74, 84, JET_D);
  addWindowZ(58, 70, JET_C);
  addWindowX(56, 68, JET_A);
  addWindowX(46, 58, JET_B);

  if (isLod1) return;

  // Stairwell 1 protective oak balustrade on 2F (keeping South exit x = 42..54, z = 79 open)
  fillBox(g, 55, FLOOR2_TOP, 29, 55, 50, 78, timberDarkFn);
  fillBox(g, 29, FLOOR2_TOP, 79, 41, 50, 79, timberDarkFn);
  g.clearBox(55, 42, 31, 55, 48, 76);
  for (let bz = 34; bz <= 74; bz += 6) {
    fillBox(g, 55, 42, bz, 55, 48, bz, timberMidFn);
  }

  // 2F Furnishings: patrol map table (x = 60..71, z = 44..58)
  fillBox(g, 60, FLOOR2_TOP, 44, 61, 48, 45, timberDarkFn);
  fillBox(g, 70, FLOOR2_TOP, 44, 71, 48, 45, timberDarkFn);
  fillBox(g, 60, FLOOR2_TOP, 57, 61, 48, 58, timberDarkFn);
  fillBox(g, 70, FLOOR2_TOP, 57, 71, 48, 58, timberDarkFn);
  fillBox(g, 59, 49, 43, 72, 50, 59, timberMidFn);
  fillBox(g, 62, 51, 46, 69, 51, 56, PAL.awningCream);

  // Armory & gear workbench against South wall (x = 58..72, z = 98..104)
  fillBox(g, 58, FLOOR2_TOP, 98, 72, 48, 104, timberDarkFn);
  fillBox(g, 57, 49, 97, 73, 50, 104, timberMidFn);
  fillBox(g, 60, 51, 100, 64, 52, 102, PAL.steel, MAT_METAL);
  fillBox(g, 67, 51, 100, 70, 53, 102, PAL.bronzeMid, MAT_METAL);

  // Sentry rest cot in SW corner (x = 24..36, z = 93..103)
  fillBox(g, 24, FLOOR2_TOP, 93, 36, 44, 103, timberDarkFn);
  fillBox(g, 25, 45, 94, 35, 46, 102, PAL.clothRed);
  fillBox(g, 25, 47, 94, 28, 47, 102, PAL.wallCream);

  // Interior 2F patrol wall lantern touching inner South wall (z = 105)
  fillBox(g, 63, 62, 103, 65, 63, 105, PAL.iron, MAT_METAL);
  fillBox(g, 63, 64, 103, 65, 66, 105, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 63, 67, 103, 65, 67, 105, PAL.iron, MAT_METAL);
}

function buildTopBelfryAndSpire(g, isLod1) {
  const stoneFn = isLod1 ? PAL.foundMain : stoneTone;
  const woodFn = isLod1 ? PAL.floorA : woodFloorTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = isLod1 ? PAL.timberMid : (x, y, z) => timberTone(x, y, z, false);

  // Floor 2 (Belfry) heavy timber deck (y = 76..77)
  fillBox(g, JET_A, FLOOR3_SLAB_Y0, JET_C, JET_B, FLOOR3_SLAB_Y1, JET_D, woodFn);
  g.clearBox(76, FLOOR3_SLAB_Y0, 28, 101, FLOOR3_SLAB_Y1, 77);

  // Perimeter crenellated patrol parapet & battlements (y = 78..89, merlons y = 90..94)
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_B, 89, JET_C + 2, stoneFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_D - 2, JET_B, 89, JET_D, stoneFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_A + 2, 89, JET_D, stoneFn);
  fillBox(g, JET_B - 2, FLOOR3_TOP, JET_C, JET_B, 89, JET_D, stoneFn);

  for (let m = JET_A + 6; m <= JET_B - 10; m += 12) {
    fillBox(g, m, 90, JET_C, m + 5, 94, JET_C + 2, PAL.quoinStone);
    fillBox(g, m, 90, JET_D - 2, m + 5, 94, JET_D, PAL.quoinStone);
    fillBox(g, JET_A, 90, m, JET_A + 2, 94, m + 5, PAL.quoinStone);
    fillBox(g, JET_B - 2, 90, m, JET_B, 94, m + 5, PAL.quoinStone);
  }

  // Heavy-timber corner piers & intermediate belfry arcade columns (y = 78..121)
  const belfryPosts = [JET_A, JET_A + 28, JET_B - 30, JET_B - 2];
  for (const bp of belfryPosts) {
    fillBox(g, bp, FLOOR3_TOP, JET_C, bp + 2, PLATE - 1, JET_C + 2, timberDarkFn);
    fillBox(g, bp, FLOOR3_TOP, JET_D - 2, bp + 2, PLATE - 1, JET_D, timberDarkFn);
    fillBox(g, JET_A, FLOOR3_TOP, bp, JET_A + 2, PLATE - 1, bp + 2, timberDarkFn);
    fillBox(g, JET_B - 2, FLOOR3_TOP, bp, JET_B, PLATE - 1, bp + 2, timberDarkFn);
  }

  // Upper eave timber ring beam (y = 119..121)
  fillBox(g, JET_A, PLATE - 3, JET_C, JET_B, PLATE - 1, JET_C + 2, timberDarkFn);
  fillBox(g, JET_A, PLATE - 3, JET_D - 2, JET_B, PLATE - 1, JET_D, timberDarkFn);
  fillBox(g, JET_A, PLATE - 3, JET_C, JET_A + 2, PLATE - 1, JET_D, timberDarkFn);
  fillBox(g, JET_B - 2, PLATE - 3, JET_C, JET_B, PLATE - 1, JET_D, timberDarkFn);

  // Stairwell 2 safety balustrade on Belfry deck (LOD0 detail)
  if (!isLod1) {
    fillBox(g, 75, FLOOR3_TOP, 28, 75, 88, 77, timberDarkFn);
    fillBox(g, 89, FLOOR3_TOP, 78, 101, 88, 78, timberDarkFn);
    g.clearBox(75, 80, 30, 75, 86, 75);
    for (let bz = 34; bz <= 74; bz += 6) {
      fillBox(g, 75, 80, bz, 75, 86, bz, timberMidFn);
    }
  }

  // Four corner night patrol signal lanterns mounted directly on belfry corner piers
  const lanternCorners = [
    [JET_A + 3, JET_C + 2],
    [JET_B - 5, JET_C + 2],
    [JET_A + 3, JET_D - 4],
    [JET_B - 5, JET_D - 4],
  ];
  for (const [lx, lz] of lanternCorners) {
    fillBox(g, lx, 96, lz, lx + 2, 97, lz + 2, PAL.iron, MAT_METAL);
    fillBox(g, lx, 98, lz, lx + 2, 101, lz + 2, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx, 102, lz, lx + 2, 102, lz + 2, PAL.iron, MAT_METAL);
  }
  // South belfry signal beacon lantern on South central parapet
  fillBox(g, CX - 1, 90, JET_D - 2, CX + 1, 94, JET_D, PAL.iron, MAT_METAL);
  fillBox(g, CX - 1, 95, JET_D - 2, CX + 1, 98, JET_D, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, CX - 1, 99, JET_D - 2, CX + 1, 99, JET_D, PAL.iron, MAT_METAL);

  // Heavy oak bell-frame bents & headstock yoke (y = 118..121)
  fillBox(g, 49, FLOOR3_TOP, 62, 51, PLATE - 1, 66, timberDarkFn);
  fillBox(g, 77, FLOOR3_TOP, 62, 79, PLATE - 1, 66, timberDarkFn);
  fillBox(g, 49, 118, 62, 79, 121, 66, timberDarkFn);

  // Bell-pull oak bollard & hemp pull rope joined to overhead yoke beam
  fillBox(g, CX - 1, FLOOR3_TOP, 77, CX + 1, 86, 79, timberDarkFn);
  fillBox(g, CX, 87, 78, CX, 118, 78, PAL.ropeTan);
  fillBox(g, CX - 1, 118, 66, CX + 1, 120, 79, timberDarkFn);

  // Sculpted Hollow Cast-Bronze Great Alarm Bell (dedicated materialKey -> real child mesh!)
  for (let y = 104; y <= 117; y++) {
    const t = (117 - y) / 13;
    const outerR = 2.6 + Math.pow(t, 1.45) * 4.4;
    const innerR = y <= 114 ? Math.max(0, outerR - 1.55) : 0;
    const rCeil = Math.ceil(outerR);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist <= outerR && dist >= innerR) {
          const bandCol = (y === 105 || y === 112)
            ? PAL.bronzeBright
            : (y >= 115 ? PAL.bronzeDark : PAL.bronzeMid);
          const col = isLod1 ? bandCol : blockTone(bandCol, CX + dx, y, CZ + dz, 0.05, 2, 2, 2);
          setVox(g, CX + dx, y, CZ + dz, col, MAT_BELL);
        }
      }
    }
  }
  fillBox(g, CX, 105, CZ, CX, 115, CZ, PAL.bronzeDark, MAT_BELL);
  fillBox(g, CX - 1, 103, CZ - 1, CX + 1, 105, CZ + 1, PAL.bronzeBright, MAT_BELL);

  // Steep Pyramidal Slate-Tile Spire Roof (y = 122..184)
  for (let dy = 0; dy <= 62; dy++) {
    const y = PLATE + dy;
    const half = Math.max(1, Math.round(48 - (dy * 46) / 62));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = dy <= 2 ? 3 : 2;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 2) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 1;
        const col = isRidge
          ? PAL.roofRidge
          : (isLod1
            ? PAL.roofMain
            : (((Math.floor(x / 6) + Math.floor(y / 4) + Math.floor(z / 6)) & 1) === 0 ? PAL.roofMain : PAL.roofAlt));
        setVox(g, x, y, z, isLod1 ? col : blockTone(col, x, y, z, 0.05, 6, 4, 6));
      }
    }
  }

  // Gilded bronze spire finial & wind-vane crossbar (y = 185..194)
  fillBox(g, CX - 1, 185, CZ - 1, CX + 1, 187, CZ + 1, PAL.bronzeMid, MAT_METAL);
  fillBox(g, CX, 188, CZ, CX, 194, CZ, PAL.bronzeBright, MAT_METAL);
  fillBox(g, CX - 5, 191, CZ, CX + 5, 192, CZ, PAL.bronzeBright, MAT_METAL);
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
  addPane(toX(PLAN_A + 2), toY(19.5), toZ(60), +(11 * VS).toFixed(4), +(12 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(72), toY(19.5), toZ(PLAN_C + 2), +(11 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(19.5), toZ(50), +(11 * VS).toFixed(4), +(12 * VS).toFixed(4), Math.PI * 0.5);

  // 2F shuttered watch windows (2x South, 1x North, 1x West, 1x East, each double-casement)
  const f2WinY = toY(58.5);
  const f2H = +(12 * VS).toFixed(4);
  const f2HalfW = +(5 * VS).toFixed(4);
  for (const wx of [46.5, 51.5, 76.5, 81.5]) {
    addPane(toX(wx), f2WinY, toZ(JET_D - 1), f2HalfW, f2H, 0);
  }
  for (const wx of [61, 67]) {
    addPane(toX(wx), f2WinY, toZ(JET_C + 1), +(6 * VS).toFixed(4), f2H, 0);
  }
  for (const wz of [59, 65]) {
    addPane(toX(JET_A + 1), f2WinY, toZ(wz), +(6 * VS).toFixed(4), f2H, Math.PI * 0.5);
  }
  for (const wz of [49, 55]) {
    addPane(toX(JET_B - 1), f2WinY, toZ(wz), +(6 * VS).toFixed(4), f2H, Math.PI * 0.5);
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'sentry_canopy_valance_left',
      position: Object.freeze([toX(55.5), toY(32.5), toZ(PLAN_D + 10.5)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningRed,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.8,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'sentry_canopy_valance_right',
      position: Object.freeze([toX(72.5), toY(32.5), toZ(PLAN_D + 10.5)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.8,
      phase: 1.1,
    }),
    Object.freeze({
      name: 'guild_vigilance_banner_south_west',
      position: Object.freeze([toX(34), toY(62), toZ(JET_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.5,
      phase: 0.4,
    }),
    Object.freeze({
      name: 'guild_vigilance_banner_south_east',
      position: Object.freeze([toX(94), toY(62), toZ(JET_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.5,
      phase: 1.6,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundGuardhouse(g, isLod1);
  buildHearthAndChimney(g, isLod1);
  buildGuardhouseInterior(g, isLod1);
  buildMiddleWatchroom(g, isLod1);
  buildTopBelfryAndSpire(g, isLod1);

  // Continuous 1:2 switchback staircases linking all 3 walkable levels
  buildSwitchbackStair(
    g,
    {
      x0: 29,
      z0: 29,
      baseY: FLOOR1_TOP,
      flight1OnWest: true,
      flightW: 13,
      landingDepth: 12,
      stepsPerFlight: 19,
    },
    isLod1,
  );

  buildSwitchbackStair(
    g,
    {
      x0: 76,
      z0: 28,
      baseY: FLOOR2_TOP,
      flight1OnWest: false,
      flightW: 13,
      landingDepth: 12,
      stepsPerFlight: 19,
    },
    isLod1,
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
