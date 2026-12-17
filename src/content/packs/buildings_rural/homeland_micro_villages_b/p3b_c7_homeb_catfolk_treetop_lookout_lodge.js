/**
 * Phase 3 (S2_PHASE3) Wave P3B27 Seat 2 - Catfolk Treetop Lookout Lodge
 * (c7_homeb_catfolk_treetop_lookout_lodge / 猫人林梢瞭望舍)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.16m): Grounded woodland boulder footings and mossy stone plinth
 *    gripping four corner ancient tree-trunk buttress columns, warm honey-cedar and
 *    woven-rattan timber walls, clearBox-excavated arched South entrance (zero glass),
 *    1F ranger archery and patrol gear room with bow-fletching workbench, quiver rack,
 *    and warm wall lantern.
 *  - Second Floor (3.20m): Corbel-and-knee-brace cantilevered wrap-around timber
 *    lookout gallery with carved cedar railings, projecting South Scout Launch Deck
 *    with overhead zipline crossbar and rotating gilded-brass pulley (named child mesh
 *    catfolk_zipline_pulley driven by kineticParts spin), clearBox-excavated 2F gallery
 *    doorway, panoramic lookout watchroom with central patrol map table, through-wall
 *    observation windows (glassPanes), wind-signal ranger banners (clothParts), and
 *    guiding treetop lanterns.
 *  - Crowned by a steep swept-eave bark-shingle and forest-moss hipped roof with a
 *    glazed treetop observation cupola and warm night beacon.
 *  - Continuous 1:2 switchback cedar staircase in NW stairwell connects 1F (0.16m)
 *    to 2F panoramic watchroom and wrap-around lookout gallery (3.20m) with >= 2.0m
 *    headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_catfolk_treetop_lookout_lodge';

const VS = 0.08;
const W = 140;
const H = 152;
const D = 140;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 70;
const CZ = 70;

const PLAN_A = 28;
const PLAN_B = 112;
const PLAN_C = 28;
const PLAN_D = 112;
const WALL_T = 4;

const GAL_A = 18;
const GAL_B = 122;
const GAL_C = 18;
const GAL_D = 122;
const WALL2_T = 3;

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2_SLAB_Y0 = 38;
const FLOOR2_SLAB_Y1 = 39;
const FLOOR2_TOP = 40;
const PLATE = 76;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_PULLEY = 'catfolk_zipline_pulley';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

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
  name: '猫人林梢瞭望舍',
  nameEn: 'Catfolk Treetop Lookout Lodge',
  districtId: 'homeland_micro_villages_b_catfolk',
  paletteKey: 'catfolk_cedar_bark_moss_rattan',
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
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'lodge_south_archway',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lookout_gallery_south_door',
      side: 'front',
      x: toX(CX),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ranger_archery_gear_room',
      name: '一层弓箭与巡林整备室',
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
      id: 'panoramic_treetop_lookout_chamber',
      name: '二层四向林梢瞭望哨室与环廊',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(GAL_A + 2), y: F2_M, z: toZ(GAL_C + 2) }),
        max: Object.freeze({ x: toX(GAL_B - 2), y: PLATE_M, z: toZ(GAL_D - 2) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'gear_room_to_lookout_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(39), y: F1_M, z: toZ(82) }),
      end: Object.freeze({ x: toX(52), y: F2_M, z: toZ(82) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ranger_archery_workbench', role: 'workbench', floor: 0, x: toX(90), y: F1_M, z: toZ(66) }),
    Object.freeze({ id: 'bow_quiver_rack', role: 'rack', floor: 0, x: toX(84), y: F1_M, z: toZ(35) }),
    Object.freeze({ id: 'lookout_patrol_map_table', role: 'table', floor: 1, x: toX(82), y: F2_M, z: toZ(64) }),
    Object.freeze({ id: 'scout_launch_deck', role: 'zipline', floor: 1, x: toX(CX), y: F2_M, z: toZ(124) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_PULLEY,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(CX), toY(64), toZ(126)]),
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'lodge_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(122) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(100) }) }),
    }),
    Object.freeze({
      id: 'scout_zipline_pulley_control_socket',
      part: MAT_PULLEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(120) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(64), z: toZ(126) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'ranger_archery_workbench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(70) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(80) }) }),
    }),
    Object.freeze({
      id: 'lookout_patrol_map_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(82), y: F2_M, z: toZ(76) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(82), y: toY(50), z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(82), y: F2_M, z: toZ(78) }) }),
    }),
    Object.freeze({
      id: 'treetop_guiding_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(56), z: toZ(122) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(114) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lodge_south_arch_door',
      kind: 'door',
      socket: 'lodge_south_arch_door_socket',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'scout_zipline_pulley_control',
      kind: 'control',
      socket: 'scout_zipline_pulley_control_socket',
      node: MAT_PULLEY,
      at: Object.freeze([toX(CX), toY(64), toZ(126)]),
    }),
    Object.freeze({
      id: 'ranger_archery_workbench',
      kind: 'station',
      domain: 'fletching',
      socket: 'ranger_archery_workbench_socket',
      at: Object.freeze([toX(90), F1_M, toZ(70)]),
    }),
    Object.freeze({
      id: 'lookout_patrol_map_table',
      kind: 'clue',
      socket: 'lookout_patrol_map_table_socket',
      at: Object.freeze([toX(82), toY(50), toZ(66)]),
    }),
    Object.freeze({
      id: 'treetop_guiding_beacon',
      kind: 'light',
      socket: 'treetop_guiding_beacon_socket',
      at: Object.freeze([toX(CX), toY(56), toZ(122)]),
    }),
  ]),
});

const PAL = Object.freeze({
  boulderDark: 0x4d524c,
  boulderLight: 0x62675f,
  mossDark: 0x45633d,
  mossBright: 0x5d7e4e,
  barkDark: 0x4a3524,
  barkMid: 0x634832,
  honeyCedar: 0xb5834e,
  cedarWarm: 0x9c6d3d,
  rattanLight: 0xd9bc87,
  rattanWarm: 0xc6a068,
  floorA: 0xa67c50,
  floorB: 0x87623d,
  shingleBark: 0x5c412d,
  shingleMoss: 0x4b5c3c,
  shingleCap: 0x3e4c32,
  bannerGreen: 0x3a6e4c,
  bannerGold: 0xc98d3a,
  brass: 0xd9b359,
  brassBright: 0xf0cf78,
  iron: 0x2c3035,
  lampGlow: 0xffd26a,
  ropeTan: 0xc2a26b,
  featherRed: 0xa33e32,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.05, sx = 8, sy = 4, sz = 8) {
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

function boulderTone(x, y, z) {
  const bx = Math.floor(x / 6);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 6);
  const base = ((bx + by + bz) & 1) === 0 ? PAL.boulderDark : PAL.boulderLight;
  return blockTone(base, x, y, z, 0.06, 6, 4, 6);
}

function barkTone(x, y, z) {
  const stripe = (Math.floor(x / 4) + Math.floor(z / 4)) & 1;
  const base = stripe === 0 ? PAL.barkDark : PAL.barkMid;
  return blockTone(base, x, y, z, 0.05, 4, 8, 4);
}

function rattanTone(x, y, z) {
  const weave = (Math.floor(x / 6) + Math.floor(y / 4) + Math.floor(z / 6)) & 1;
  const base = weave === 0 ? PAL.rattanLight : PAL.rattanWarm;
  return blockTone(base, x, y, z, 0.04, 6, 4, 6);
}

function floorPlankTone(x, y, z) {
  const plank = Math.floor(x / 6) & 1;
  return plank === 0 ? PAL.floorA : PAL.floorB;
}

function shingleTone(x, y, z) {
  const bx = Math.floor(x / 6);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 6);
  if ((bx + by + bz) % 4 === 0) return PAL.shingleMoss;
  return ((bx + bz) & 1) === 0 ? PAL.shingleBark : PAL.shingleCap;
}

function buildGroundLodgeAndTrunks(g, isLod1) {
  const stoneFn = isLod1 ? PAL.boulderDark : boulderTone;
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const rattanFn = isLod1 ? PAL.rattanLight : rattanTone;
  const floorFn = isLod1 ? PAL.floorA : floorPlankTone;

  // Grounded mossy stone plinth & front entry stone steps (y = 0..1)
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 1, PLAN_D + 4, stoneFn);
  fillBox(g, 52, 0, PLAN_D + 1, 88, 0, PLAN_D + 12, PAL.boulderLight);
  fillBox(g, 58, 1, PLAN_D + 1, 82, 1, PLAN_D + 6, PAL.floorB);

  // Woodland corner boulders gripping the four tree-trunk buttresses (y = 0..10)
  const trunkCorners = [
    [PLAN_A - 1, PLAN_C - 1],
    [PLAN_B + 1, PLAN_C - 1],
    [PLAN_A - 1, PLAN_D + 1],
    [PLAN_B + 1, PLAN_D + 1],
  ];
  for (const [tx, tz] of trunkCorners) {
    fillBox(g, tx - 5, 0, tz - 5, tx + 5, 6, tz + 5, stoneFn);
    fillBox(g, tx - 4, 7, tz - 4, tx + 4, 9, tz + 4, PAL.mossDark);
    // Ancient tree-trunk corner buttress column rising continuously from y = 0 up to 2F gallery
    fillBox(g, tx - 3, 0, tz - 3, tx + 3, PLATE - 1, tz + 3, barkFn);
  }

  // Main 1F woven-rattan and honey-cedar walls (y = 2..37)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, rattanFn);

  // Heavy honey-cedar timber framing posts and sill/header beams on 1F exterior
  for (const ry of [FLOOR1_TOP, 14, 28, FLOOR2_SLAB_Y0 - 2]) {
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_B, ry + 1, PLAN_C + 1, PAL.honeyCedar);
    fillBox(g, PLAN_A, ry, PLAN_D - 1, PLAN_B, ry + 1, PLAN_D, PAL.honeyCedar);
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_A + 1, ry + 1, PLAN_D, PAL.honeyCedar);
    fillBox(g, PLAN_B - 1, ry, PLAN_C, PLAN_B, ry + 1, PLAN_D, PAL.honeyCedar);
  }

  // Angled timber knee-braces supporting 2F cantilevered wrap-around gallery (y = 30..37)
  const braceOffsets = [PLAN_A + 16, CX - 1, PLAN_B - 18];
  for (const bo of braceOffsets) {
    for (let s = 0; s < 8; s++) {
      fillBox(g, bo, 30 + s, PLAN_C - 1 - s, bo + 2, 31 + s, PLAN_C - s, barkFn);
      fillBox(g, bo, 30 + s, PLAN_D + s, bo + 2, 31 + s, PLAN_D + 1 + s, barkFn);
      fillBox(g, PLAN_A - 1 - s, 30 + s, bo, PLAN_A - s, 31 + s, bo + 2, barkFn);
      fillBox(g, PLAN_B + s, 30 + s, bo, PLAN_B + 1 + s, 31 + s, bo + 2, barkFn);
    }
  }

  // Hollow out 1F interior (y = 2..37) & lay cedar plank floor (y = 1)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, floorFn);

  // South arched ranger entrance: clearBox true excavation (zero glass!)
  fillBox(g, 59, FLOOR1_TOP, PLAN_D - WALL_T, 81, 33, PLAN_D + 1, barkFn);
  g.clearBox(61, FLOOR1_TOP, PLAN_D - WALL_T - 2, 79, 27, PLAN_D + 3);
  for (let y = 28; y <= 31; y++) {
    const inset = (y - 27) * 2;
    g.clearBox(61 + inset, y, PLAN_D - WALL_T - 2, 79 - inset, y, PLAN_D + 3);
  }
  fillBox(g, 61, 1, PLAN_D - WALL_T, 79, 1, PLAN_D, PAL.floorB);

  // Guiding treetop entry lantern posts flanking South steps (seated on connected stone apron)
  for (const lx of [54, 86]) {
    fillBox(g, lx - 1, 1, PLAN_D + 9, lx + 1, 20, PLAN_D + 11, barkFn);
    fillBox(g, lx - 1, 21, PLAN_D + 9, lx + 1, 24, PLAN_D + 11, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 2, 25, PLAN_D + 8, lx + 2, 26, PLAN_D + 12, PAL.shingleBark);
  }

  // Recessed 1F observation windows (West, North, East)
  g.clearBox(PLAN_A, 15, 62, PLAN_A + WALL_T - 1, 25, 76);
  fillBox(g, PLAN_A - 1, 14, 61, PLAN_A + WALL_T - 1, 14, 77, PAL.honeyCedar);
  fillBox(g, PLAN_A - 1, 26, 61, PLAN_A + WALL_T - 1, 27, 77, barkFn);

  g.clearBox(72, 15, PLAN_C, 86, 25, PLAN_C + WALL_T - 1);
  fillBox(g, 71, 14, PLAN_C - 1, 87, 14, PLAN_C + WALL_T - 1, PAL.honeyCedar);
  fillBox(g, 71, 26, PLAN_C - 1, 87, 27, PLAN_C + WALL_T - 1, barkFn);

  g.clearBox(PLAN_B - WALL_T + 1, 15, 58, PLAN_B, 25, 72);
  fillBox(g, PLAN_B - WALL_T + 1, 14, 57, PLAN_B + 1, 14, 73, PAL.honeyCedar);
  fillBox(g, PLAN_B - WALL_T + 1, 26, 57, PLAN_B + 1, 27, 73, barkFn);

  if (isLod1) return;

  // 1F Ranger Archery & Patrol Gear Room furnishings
  // Bow-fletching workbench (x = 82..98, z = 62..70)
  fillBox(g, 82, FLOOR1_TOP, 62, 84, 10, 70, barkFn);
  fillBox(g, 96, FLOOR1_TOP, 62, 98, 10, 70, barkFn);
  fillBox(g, 81, 11, 61, 99, 12, 71, PAL.honeyCedar);
  fillBox(g, 85, 13, 64, 92, 13, 66, PAL.cedarWarm);
  fillBox(g, 93, 13, 64, 96, 14, 68, PAL.featherRed);

  // Bow & quiver rack along North wall (x = 74..94, z = 33..37)
  fillBox(g, 74, FLOOR1_TOP, 33, 94, 4, 37, barkFn);
  fillBox(g, 74, FLOOR1_TOP, 33, 75, 20, 34, barkFn);
  fillBox(g, 93, FLOOR1_TOP, 33, 94, 20, 34, barkFn);
  fillBox(g, 74, 16, 33, 94, 17, 34, PAL.honeyCedar);
  for (const bx of [78, 84, 90]) {
    fillBox(g, bx, 5, 35, bx + 1, 19, 36, PAL.cedarWarm);
    fillBox(g, bx, 18, 35, bx + 1, 20, 36, PAL.featherRed);
  }

  // Interior warm wall lantern touching inner East wall (x = 108)
  fillBox(g, 107, 23, 82, 108, 24, 84, PAL.iron, MAT_METAL);
  fillBox(g, 106, 25, 82, 108, 27, 84, PAL.lampGlow, MAT_LAMP);
  fillBox(g, 106, 28, 82, 108, 28, 84, PAL.brass, MAT_METAL);
}

function buildSwitchbackStair(g, isLod1) {
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const stepCol = isLod1 ? PAL.honeyCedar : PAL.floorA;

  const x0 = 33;
  const z0 = 33;
  const flightW = 13;
  const landingDepth = 12;
  const stepsPerFlight = 19;
  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = x0;
  const f1X1 = x0 + flightW - 1;
  const f2X0 = x0 + flightW;
  const f2X1 = x1;
  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = FLOOR1_TOP + stepsPerFlight - 1;

  // Mid-landing platform supported by sturdy cedar corner posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 1, midY - 3, pz + 1, barkFn);
    }
  }

  // Flight 1 (West outer lane climbing -Z)
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = FLOOR1_TOP + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, stepCol);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 14, f1X0 + 1, FLOOR1_TOP + 10, landZ1 + 15, barkFn);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 14, f1X1, FLOOR1_TOP + 10, landZ1 + 15, barkFn);

  // Flight 2 (Inner lane climbing +Z flush onto 2F floor at z = 83)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, barkFn);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, barkFn);
}

function buildUpperLookoutGalleryAndRoof(g, isLod1) {
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const rattanFn = isLod1 ? PAL.rattanLight : rattanTone;
  const floorFn = isLod1 ? PAL.floorA : floorPlankTone;
  const roofFn = isLod1 ? () => PAL.shingleBark : shingleTone;

  // 2F Cantilevered Wrap-Around Lookout Gallery Deck (y = 38..39)
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_D, floorFn);
  // Projecting South Scout Launch Deck (x = 56..84, z = GAL_D..128)
  fillBox(g, 56, FLOOR2_SLAB_Y0, GAL_D + 1, 84, FLOOR2_SLAB_Y1, 128, floorFn);
  // Outer cedar rim beam around gallery
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_C + 1, barkFn);
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_D - 1, GAL_B, FLOOR2_SLAB_Y1, GAL_D, barkFn);
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_A + 1, FLOOR2_SLAB_Y1, GAL_D, barkFn);
  fillBox(g, GAL_B - 1, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_D, barkFn);

  // Clear NW stairwell opening in 2F slab (x = 33..58, z = 33..82)
  g.clearBox(33, FLOOR2_SLAB_Y0, 33, 58, FLOOR2_SLAB_Y1, 82);

  // Gallery perimeter cedar balustrade (y = 40..50) & corner/mid timber posts up to eave (y = 40..75)
  fillBox(g, GAL_A, 48, GAL_C, GAL_B, 50, GAL_C + 1, PAL.honeyCedar);
  fillBox(g, GAL_A, 48, GAL_D - 1, 56, 50, GAL_D, PAL.honeyCedar);
  fillBox(g, 84, 48, GAL_D - 1, GAL_B, 50, GAL_D, PAL.honeyCedar);
  fillBox(g, GAL_A, 48, GAL_C, GAL_A + 1, 50, GAL_D, PAL.honeyCedar);
  fillBox(g, GAL_B - 1, 48, GAL_C, GAL_B, 50, GAL_D, PAL.honeyCedar);

  const galPosts = [GAL_A, GAL_A + 26, CX - 1, GAL_B - 28, GAL_B - 2];
  for (const gp of galPosts) {
    fillBox(g, gp, FLOOR2_TOP, GAL_C, gp + 2, PLATE - 1, GAL_C + 2, barkFn);
    fillBox(g, gp, FLOOR2_TOP, GAL_D - 2, gp + 2, PLATE - 1, GAL_D, barkFn);
    fillBox(g, GAL_A, FLOOR2_TOP, gp, GAL_A + 2, PLATE - 1, gp + 2, barkFn);
    fillBox(g, GAL_B - 2, FLOOR2_TOP, gp, GAL_B, PLATE - 1, gp + 2, barkFn);
  }
  // Baluster pickets along gallery perimeter
  for (let b = GAL_A + 6; b <= GAL_B - 6; b += 6) {
    fillBox(g, b, FLOOR2_TOP, GAL_C, b + 1, 47, GAL_C + 1, PAL.cedarWarm);
    if (b < 56 || b > 84) fillBox(g, b, FLOOR2_TOP, GAL_D - 1, b + 1, 47, GAL_D, PAL.cedarWarm);
    fillBox(g, GAL_A, FLOOR2_TOP, b, GAL_A + 1, 47, b + 1, PAL.cedarWarm);
    fillBox(g, GAL_B - 1, FLOOR2_TOP, b, GAL_B, 47, b + 1, PAL.cedarWarm);
  }

  // South Scout Launch Deck side railings, overhead zipline gantry & rotating brass pulley
  fillBox(g, 56, FLOOR2_TOP, GAL_D, 58, 70, GAL_D + 2, barkFn);
  fillBox(g, 82, FLOOR2_TOP, GAL_D, 84, 70, GAL_D + 2, barkFn);
  fillBox(g, 56, FLOOR2_TOP, 126, 58, 70, 128, barkFn);
  fillBox(g, 82, FLOOR2_TOP, 126, 84, 70, 128, barkFn);
  fillBox(g, 56, 48, GAL_D, 57, 50, 128, PAL.honeyCedar);
  fillBox(g, 83, 48, GAL_D, 84, 50, 128, PAL.honeyCedar);
  // Overhead zipline timber crossbar connecting the two launch gantry posts (y = 68..70)
  fillBox(g, 56, 68, 125, 84, 70, 127, barkFn);
  fillBox(g, 56, 68, GAL_D, 58, 70, 127, barkFn);
  fillBox(g, 82, 68, GAL_D, 84, 70, 127, barkFn);
  // Rotating Gilded-Brass Scout Zipline Pulley (MAT_PULLEY -> dedicated child mesh!)
  // Connected directly to overhead crossbar at y = 67..68 -> zero detached_cells
  fillBox(g, CX - 1, 66, 125, CX + 1, 68, 127, PAL.iron, MAT_METAL);
  for (let dy = -3; dy <= 3; dy++) {
    for (let dz = -3; dz <= 3; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 3.2) {
        setVox(g, CX, 64 + dy, 126 + dz, dist > 2.4 ? PAL.brassBright : PAL.brass, MAT_PULLEY);
      }
    }
  }
  fillBox(g, CX - 1, 64, 126, CX + 1, 64, 126, PAL.brassBright, MAT_PULLEY);

  // Corner guiding treetop lanterns mounted directly against gallery corner posts (face-touching!)
  const galLanterns = [
    [GAL_A + 3, GAL_C + 2],
    [GAL_B - 5, GAL_C + 2],
    [GAL_A + 3, GAL_D - 4],
    [GAL_B - 5, GAL_D - 4],
  ];
  for (const [lx, lz] of galLanterns) {
    fillBox(g, lx, 62, lz, lx + 2, 63, lz + 2, PAL.iron, MAT_METAL);
    fillBox(g, lx, 64, lz, lx + 2, 67, lz + 2, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx, 68, lz, lx + 2, 68, lz + 2, PAL.brass, MAT_METAL);
  }

  // 2F Panoramic Lookout Watchroom enclosure (PLAN_A..PLAN_B, PLAN_C..PLAN_D, y = 40..75)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, rattanFn);
  g.clearBox(PLAN_A + WALL2_T, FLOOR2_TOP, PLAN_C + WALL2_T, PLAN_B - WALL2_T, PLATE - 1, PLAN_D - WALL2_T);

  // Clear South 2F doorway opening onto wrap-around gallery & Scout Launch Deck (zero glass!)
  g.clearBox(61, FLOOR2_TOP, PLAN_D - WALL2_T - 1, 79, 68, PLAN_D + 2);
  fillBox(g, 59, FLOOR2_TOP, PLAN_D - 1, 60, 69, PLAN_D, barkFn);
  fillBox(g, 80, FLOOR2_TOP, PLAN_D - 1, 81, 69, PLAN_D, barkFn);
  fillBox(g, 59, 69, PLAN_D - 1, 81, 70, PLAN_D, barkFn);

  // Wide panoramic 2F observation windows on all 4 walls (y = 51..64)
  g.clearBox(36, 51, PLAN_D - WALL2_T + 1, 52, 64, PLAN_D);
  g.clearBox(88, 51, PLAN_D - WALL2_T + 1, 104, 64, PLAN_D);
  g.clearBox(58, 51, PLAN_C, 82, 64, PLAN_C + WALL2_T - 1);
  g.clearBox(PLAN_A, 51, 58, PLAN_A + WALL2_T - 1, 64, 82);
  g.clearBox(PLAN_B - WALL2_T + 1, 51, 58, PLAN_B, 64, 82);

  if (!isLod1) {
    // Stairwell protective cedar balustrade on 2F (keeping South exit x = 46..58, z = 83 open)
    fillBox(g, 59, FLOOR2_TOP, 33, 59, 50, 82, barkFn);
    fillBox(g, 33, FLOOR2_TOP, 83, 45, 50, 83, barkFn);
    g.clearBox(59, 42, 35, 59, 48, 80);
    for (let bz = 38; bz <= 78; bz += 6) {
      fillBox(g, 59, 42, bz, 59, 48, bz, PAL.honeyCedar);
    }

    // Central 2F patrol map table (x = 76..92, z = 58..70)
    fillBox(g, 76, FLOOR2_TOP, 58, 77, 48, 59, barkFn);
    fillBox(g, 91, FLOOR2_TOP, 58, 92, 48, 59, barkFn);
    fillBox(g, 76, FLOOR2_TOP, 69, 77, 48, 70, barkFn);
    fillBox(g, 91, FLOOR2_TOP, 69, 92, 48, 70, barkFn);
    fillBox(g, 75, 49, 57, 93, 50, 71, PAL.honeyCedar);
    fillBox(g, 78, 51, 60, 90, 51, 68, PAL.rattanLight);
    fillBox(g, 83, 52, 63, 85, 53, 65, PAL.brassBright, MAT_METAL);

    // Interior 2F warm lantern touching inner North wall (z = PLAN_C + WALL2_T)
    fillBox(g, 69, 65, PLAN_C + WALL2_T, 71, 66, PLAN_C + WALL2_T + 2, PAL.iron, MAT_METAL);
    fillBox(g, 69, 67, PLAN_C + WALL2_T, 71, 69, PLAN_C + WALL2_T + 2, PAL.lampGlow, MAT_LAMP);
    fillBox(g, 69, 70, PLAN_C + WALL2_T, 71, 70, PLAN_C + WALL2_T + 2, PAL.brass, MAT_METAL);
  }

  // Swept-Eave Bark-Shingle & Forest-Moss Hipped Roof (y = 76..118, thick = 3 -> zero detached_cells!)
  for (let dy = 0; dy <= 42; dy++) {
    const y = PLATE + dy;
    const half = Math.max(14, Math.round(56 - (dy * 42) / 42));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = 3;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 2) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 1;
        setVox(g, x, y, z, isRidge ? PAL.honeyCedar : roofFn(x, y, z));
      }
    }
  }

  // Glazed Treetop Observation Cupola & Warm Night Beacon (y = 118..148)
  fillBox(g, CX - 14, 118, CZ - 14, CX + 14, 134, CZ + 14, barkFn);
  g.clearBox(CX - 11, 121, CZ - 14, CX + 11, 131, CZ + 14);
  g.clearBox(CX - 14, 121, CZ - 11, CX + 14, 131, CZ + 11);
  // Central glowing treetop beacon column inside cupola (grounded on roof deck y = 118..120)
  fillBox(g, CX - 3, 118, CZ - 3, CX + 3, 122, CZ + 3, barkFn);
  fillBox(g, CX - 2, 123, CZ - 2, CX + 2, 130, CZ + 2, PAL.lampGlow, MAT_LAMP);
  fillBox(g, CX - 3, 131, CZ - 3, CX + 3, 133, CZ + 3, PAL.brass, MAT_METAL);

  // Peaked cupola bark-shingle cap (y = 134..148, thick = 3)
  for (let dy = 0; dy <= 14; dy++) {
    const y = 134 + dy;
    const half = Math.max(1, Math.round(16 - (dy * 15) / 14));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + 3 || x > x1 - 3 || z < z0 + 3 || z > z1 - 3;
        if (!onEdge && dy > 1) continue;
        setVox(g, x, y, z, roofFn(x, y, z));
      }
    }
  }
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0, tint = 0xffe6ab) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint,
      }),
    );
  };
  // 1F warm observation windows (West, North, East)
  addPane(toX(PLAN_A + 2), toY(20), toZ(69), +(14 * VS).toFixed(4), +(11 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(79), toY(20), toZ(PLAN_C + 2), +(14 * VS).toFixed(4), +(11 * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(20), toZ(65), +(14 * VS).toFixed(4), +(11 * VS).toFixed(4), Math.PI * 0.5);

  // 2F panoramic lookout windows (2x South, 1x North, 1x West, 1x East)
  const f2Y = toY(57.5);
  const f2H = +(13 * VS).toFixed(4);
  addPane(toX(44), f2Y, toZ(PLAN_D - 1), +(16 * VS).toFixed(4), f2H, 0);
  addPane(toX(96), f2Y, toZ(PLAN_D - 1), +(16 * VS).toFixed(4), f2H, 0);
  addPane(toX(70), f2Y, toZ(PLAN_C + 1), +(24 * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(70), +(24 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(70), +(24 * VS).toFixed(4), f2H, Math.PI * 0.5);

  // Glazed rooftop cupola windows (4 sides)
  const cupY = toY(126);
  const cupW = +(20 * VS).toFixed(4);
  const cupH = +(10 * VS).toFixed(4);
  addPane(toX(CX), cupY, toZ(CZ + 13), cupW, cupH, 0, 0xfff0c4);
  addPane(toX(CX), cupY, toZ(CZ - 13), cupW, cupH, 0, 0xfff0c4);
  addPane(toX(CX - 13), cupY, toZ(CZ), cupW, cupH, Math.PI * 0.5, 0xfff0c4);
  addPane(toX(CX + 13), cupY, toZ(CZ), cupW, cupH, Math.PI * 0.5, 0xfff0c4);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Catfolk wind-signal ranger banners hanging from 2F lookout gallery rails
    Object.freeze({
      name: 'catfolk_wind_banner_south_west',
      position: Object.freeze([toX(36), toY(38), toZ(GAL_D + 0.8)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.55,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_south_east',
      position: Object.freeze([toX(104), toY(38), toZ(GAL_D + 0.8)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.55,
      phase: 1.3,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_west',
      position: Object.freeze([toX(GAL_A - 0.8), toY(38), toZ(70)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.075,
      frequency: 1.65,
      phase: 0.8,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_east',
      position: Object.freeze([toX(GAL_B + 0.8), toY(38), toZ(70)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.075,
      frequency: 1.65,
      phase: 2.1,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundLodgeAndTrunks(g, isLod1);
  buildUpperLookoutGalleryAndRoof(g, isLod1);
  buildSwitchbackStair(g, isLod1);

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
  handle.paletteAccentHex = shadeColorHex(PAL.honeyCedar, 1.0);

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
