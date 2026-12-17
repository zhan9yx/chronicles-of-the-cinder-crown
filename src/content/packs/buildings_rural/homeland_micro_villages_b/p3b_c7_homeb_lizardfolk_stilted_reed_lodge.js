/**
 * Phase 3 (S2_PHASE3) Wave P3B29 Seat 1 - Lizardfolk Stilted Reed Lodge
 * (c7_homeb_lizardfolk_stilted_reed_lodge / 蜥蜴人高脚芦苇屋)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Marsh Bed & Mangrove Pilings (0.16m): Grounded silt-stone marsh shore
 *    with dry-carved southeast canoe slip lagoon exported via 3D waterLayout v2 (zero
 *    baked static water voxels), stout ironwood mangrove stilts, and a wide 1:2 South
 *    timber access stair climbing smoothly to the elevated boardwalk (1.12m).
 *  - Main Elevated Stilted Reed Hall & Boardwalk (1.12m): Wrap-around ironwood stilt
 *    boardwalk with West fish-drying/net rack (clothParts), clearBox-excavated arched
 *    South and North doorways (zero glass), woven bamboo-and-reed walls, fish-cleaning
 *    bench, raised stone smoking hearth with continuous hollow vertical flue, hanging
 *    bone/fish-oil lanterns, and swinging bone-and-reed wind chime totem (named child
 *    mesh lizardfolk_bone_wind_chime driven by kineticParts hinge).
 *  - Upper Reed Drying & Lookout Loft (4.16m): Connected via continuous 1:2 switchback
 *    ironwood staircase in NW stairwell (>= 2.0m headroom), featuring cured fish/herb
 *    rafters, clearBox-excavated 2F lookout balcony door, bamboo lookout windows
 *    (glassPanes), thick bundled golden-brown reed thatch gable roof with mossy accents,
 *    and flared bone ridge horns.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_lizardfolk_stilted_reed_lodge';

const VS = 0.08;
const W = 152;
const H = 156;
const D = 152;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const DECK_A = 14;
const DECK_B = 138;
const DECK_C = 16;
const DECK_D = 117;

const PLAN_A = 24;
const PLAN_B = 128;
const PLAN_C = 24;
const PLAN_D = 104;
const MID_X = 76;
const MID_Z = 64;
const WALL_T = 4;

const GRADE = 0;
const SHORE_TOP = 2;
const STILT_SLAB_Y0 = 12;
const STILT_SLAB_Y1 = 13;
const FLOOR1_TOP = 14;
const FLOOR2_SLAB_Y0 = 50;
const FLOOR2_SLAB_Y1 = 51;
const FLOOR2_TOP = 52;
const PLATE = 88;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_CHIME = 'lizardfolk_bone_wind_chime';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const SHORE_M = toY(SHORE_TOP);
const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

// 3D waterLayout v2: Dry-carved southeast marsh canoe slip lagoon (zero baked static water voxels)
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'southeast_marsh_canoe_lagoon',
      shape: 'rect',
      minX: toX(104),
      maxX: toX(136),
      minZ: toZ(110),
      maxZ: toZ(138),
      floorY: toY(1),
      rimY: toY(2),
      surfaceY: toY(1.6),
      inlet: Object.freeze({ x: toX(120), y: toY(1.6), z: toZ(110) }),
      outlet: Object.freeze({ x: toX(120), y: toY(1.6), z: toZ(138) }),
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
  name: '蜥蜴人高脚芦苇屋',
  nameEn: 'Lizardfolk Stilted Reed Lodge',
  districtId: 'homeland_micro_villages_b_lizardfolk',
  paletteKey: 'lizardfolk_marsh_mangrove_reed_moss',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(21 * VS).toFixed(4),
  doorH: +(28 * VS).toFixed(4),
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
      id: 'lodge_south_boardwalk_door',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lodge_north_dock_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(26 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lodge_upper_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(26 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_marsh_shore_landing',
      name: '地面浅滩桩基区',
      floor: 0,
      floorY: SHORE_M,
      ceilingY: F1_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: SHORE_M, z: toZ(118) }),
        max: Object.freeze({ x: toX(98), y: F1_M, z: toZ(142) }),
      }),
    }),
    Object.freeze({
      id: 'stilted_reed_living_hall',
      name: '主架空吊脚芦苇居室',
      floor: 1,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_reed_drying_lookout_loft',
      name: '上层晾晒与望风阁楼',
      floor: 2,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: PLATE_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_marsh_stilt_access_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(MID_X), y: SHORE_M, z: toZ(140) }),
      end: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(118) }),
      widthM: +(25 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'hall_to_drying_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(36), y: F1_M, z: toZ(79) }),
      end: Object.freeze({ x: toX(49), y: F2_M, z: toZ(79) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'marsh_fish_smoking_bench', role: 'workbench', floor: 1, x: toX(93), y: F1_M, z: toZ(72) }),
    Object.freeze({ id: 'marsh_smoking_hearth', role: 'hearth', floor: 1, x: toX(104), y: F1_M, z: toZ(41) }),
    Object.freeze({ id: 'west_fish_drying_rack', role: 'rack', floor: 1, x: toX(18), y: F1_M, z: toZ(64) }),
    Object.freeze({ id: 'upper_herb_drying_loft', role: 'rack', floor: 2, x: toX(88), y: F2_M, z: toZ(44) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_CHIME,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(92), toY(42), toZ(PLAN_D + 4)]),
    amplitude: 0.18,
    speed: 1.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'lodge_south_boardwalk_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(94) }) }),
    }),
    Object.freeze({
      id: 'bone_wind_chime_totem_socket',
      part: MAT_CHIME,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: toY(36), z: toZ(PLAN_D + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(114) }) }),
    }),
    Object.freeze({
      id: 'marsh_fish_smoking_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: F1_M, z: toZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: F1_M, z: toZ(76) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: F1_M, z: toZ(84) }) }),
    }),
    Object.freeze({
      id: 'marsh_lagoon_water_draw_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(98), y: SHORE_M, z: toZ(124) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(104), y: toY(1.6), z: toZ(124) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: SHORE_M, z: toZ(124) }) }),
    }),
    Object.freeze({
      id: 'marsh_smoking_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(41) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: toY(20), z: toZ(41) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(88), y: F1_M, z: toZ(41) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lodge_south_boardwalk_door',
      kind: 'door',
      socket: 'lodge_south_boardwalk_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'bone_wind_chime_totem',
      kind: 'control',
      socket: 'bone_wind_chime_totem_socket',
      node: MAT_CHIME,
      at: Object.freeze([toX(92), toY(36), toZ(PLAN_D + 4)]),
    }),
    Object.freeze({
      id: 'marsh_fish_smoking_bench',
      kind: 'station',
      domain: 'cooking',
      socket: 'marsh_fish_smoking_bench_socket',
      at: Object.freeze([toX(93), F1_M, toZ(76)]),
    }),
    Object.freeze({
      id: 'marsh_lagoon_water_draw',
      kind: 'water',
      socket: 'marsh_lagoon_water_draw_socket',
      at: Object.freeze([toX(104), toY(1.6), toZ(124)]),
    }),
    Object.freeze({
      id: 'marsh_smoking_hearth_light',
      kind: 'light',
      socket: 'marsh_smoking_hearth_light_socket',
      at: Object.freeze([toX(96), toY(20), toZ(41)]),
    }),
  ]),
});

const PAL = Object.freeze({
  siltDark: 0x2f3831,
  siltMid: 0x3f4a42,
  marshStone: 0x5e6958,
  mossGreen: 0x456944,
  mossBright: 0x5c8552,
  mangroveDark: 0x473828,
  mangroveMid: 0x5e4a35,
  bambooLight: 0xb59e6b,
  bambooMid: 0x9c8657,
  reedWallA: 0xa6936c,
  reedWallB: 0x877656,
  thatchGold: 0xba9c5a,
  thatchBrown: 0x8f7440,
  thatchMoss: 0x586e45,
  boneIvory: 0xe3dac5,
  boneShade: 0xc2b69d,
  netTan: 0xb09668,
  hideAmber: 0xa86c39,
  iron: 0x2c3034,
  lampGlow: 0xffc966,
  emberGlow: 0xff7a2e,
  fishSilver: 0x8ca2ad,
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

function siltTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const bz = Math.floor(z / 8);
  if ((bx + bz) % 5 === 0) return PAL.mossGreen;
  return ((bx + bz) & 1) === 0 ? PAL.siltDark : PAL.siltMid;
}

function reedWallTone(x, y, z) {
  const weave = (Math.floor(x / 6) + Math.floor(y / 4) + Math.floor(z / 6)) & 1;
  const base = weave === 0 ? PAL.reedWallA : PAL.reedWallB;
  return blockTone(base, x, y, z, 0.04, 6, 4, 6);
}

function deckPlankTone(x, y, z) {
  const plank = Math.floor(x / 6) & 1;
  return plank === 0 ? PAL.mangroveMid : PAL.bambooMid;
}

function thatchTone(x, y, z) {
  const bx = Math.floor(x / 6);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 6);
  if ((bx + by + bz) % 5 === 0) return PAL.thatchMoss;
  return ((bx + by) & 1) === 0 ? PAL.thatchGold : PAL.thatchBrown;
}

function buildMarshPilingsAndBoardwalk(g, isLod1) {
  const siltFn = isLod1 ? PAL.siltMid : siltTone;
  const deckFn = isLod1 ? PAL.mangroveMid : deckPlankTone;

  // Grounded marsh silt-stone bed (y = 0..1, bufMinY === 0)
  fillBox(g, 12, 0, 12, 140, 1, 142, siltFn);

  // Dry-carved southeast marsh canoe slip lagoon (ZERO baked water voxels -> 3D waterLayout v2!)
  g.clearBox(104, 1, 110, 136, 2, 138);
  fillBox(g, 104, 0, 110, 136, 0, 138, PAL.siltDark);
  // Mossy stone mooring bank rimming the lagoon
  fillBox(g, 102, 1, 108, 103, 2, 140, PAL.marshStone);
  fillBox(g, 137, 1, 108, 138, 2, 140, PAL.marshStone);
  fillBox(g, 102, 1, 139, 138, 2, 140, PAL.marshStone);

  // Stout mangrove/ironwood pilings rising from y = 0..11 supporting elevated boardwalk
  const pileXs = [16, 38, 60, 92, 114, 136];
  const pileZs = [18, 44, 70, 94, 115];
  for (const px of pileXs) {
    for (const pz of pileZs) {
      fillBox(g, px - 2, 0, pz - 2, px + 2, 3, pz + 2, PAL.marshStone);
      fillBox(g, px - 1, 2, pz - 1, px + 1, STILT_SLAB_Y0 - 1, pz + 1, PAL.mangroveDark);
    }
  }

  // Elevated wrap-around ironwood boardwalk deck (y = 12..13, walkable surface y = 14 / 1.12m)
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_D, deckFn);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_C + 1, PAL.mangroveDark);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_D - 1, DECK_B, STILT_SLAB_Y1, DECK_D, PAL.mangroveDark);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_A + 1, STILT_SLAB_Y1, DECK_D, PAL.mangroveDark);
  fillBox(g, DECK_B - 1, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_D, PAL.mangroveDark);

  // Continuous 1:2 South Timber Access Stair connecting Ground Marsh Shore (y = 2) -> Boardwalk (y = 14)
  // 12 steps, width = 25v (x = 64..88), climbing from z = 140..141 (y = 2) to z = 118..119 (y = 13)
  for (let s = 0; s < 12; s++) {
    const sy = SHORE_TOP + s;
    const sz1 = 141 - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 64, 1, sz0, 88, sy, sz1, PAL.mangroveMid);
  }
  // Timber cheek stringers and bone-lantern entry posts flanking South stair
  for (const sx of [63, 89]) {
    fillBox(g, sx, 2, 139, sx + 1, 14, 141, PAL.mangroveDark);
    fillBox(g, sx, 15, 139, sx + 1, 17, 141, PAL.lampGlow, MAT_LAMP);
    fillBox(g, sx, 18, 139, sx + 1, 19, 141, PAL.boneIvory);
  }

  // Boardwalk low bamboo railings around perimeter (leaving South stair x = 64..88 open)
  for (const bz of [DECK_C, DECK_D - 1]) {
    for (let x = DECK_A + 4; x <= DECK_B - 4; x += 12) {
      if (bz === DECK_D - 1 && x >= 62 && x <= 90) continue;
      fillBox(g, x, FLOOR1_TOP, bz, x + 1, 24, bz + 1, PAL.mangroveDark);
    }
  }
  fillBox(g, DECK_A, 22, DECK_C, DECK_B, 23, DECK_C + 1, PAL.bambooLight);
  fillBox(g, DECK_A, 22, DECK_D - 1, 63, 23, DECK_D, PAL.bambooLight);
  fillBox(g, 89, 22, DECK_D - 1, DECK_B, 23, DECK_D, PAL.bambooLight);
  fillBox(g, DECK_A, 22, DECK_C, DECK_A + 1, 23, DECK_D, PAL.bambooLight);
  fillBox(g, DECK_B - 1, 22, DECK_C, DECK_B, 23, DECK_D, PAL.bambooLight);

  // West boardwalk fish-smoking & net-drying timber rack (x = 16..20, z = 44..84)
  for (const rz of [44, 64, 84]) {
    fillBox(g, 16, FLOOR1_TOP, rz, 17, 36, rz + 1, PAL.mangroveDark);
  }
  fillBox(g, 16, 34, 44, 17, 35, 85, PAL.bambooLight);
  fillBox(g, 16, 26, 44, 17, 27, 85, PAL.bambooMid);
  if (!isLod1) {
    for (const fz of [50, 56, 70, 76]) {
      fillBox(g, 17, 29, fz, 17, 33, fz + 1, PAL.fishSilver);
    }
  }
}

function buildReedHallAndHearth(g, isLod1) {
  const reedFn = isLod1 ? PAL.reedWallA : reedWallTone;

  // Main 1F woven bamboo-and-reed hall walls (y = 14..49)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, reedFn);
  // Corner mangrove structural posts & horizontal bamboo lashing bands
  for (const px of [PLAN_A, PLAN_B - 2]) {
    for (const pz of [PLAN_C, PLAN_D - 2]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 2, PLATE - 1, pz + 2, PAL.mangroveDark);
    }
  }
  for (const ry of [FLOOR1_TOP, 26, 38, FLOOR2_SLAB_Y0 - 2]) {
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_B, ry + 1, PLAN_C + 1, PAL.bambooLight);
    fillBox(g, PLAN_A, ry, PLAN_D - 1, PLAN_B, ry + 1, PLAN_D, PAL.bambooLight);
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_A + 1, ry + 1, PLAN_D, PAL.bambooLight);
    fillBox(g, PLAN_B - 1, ry, PLAN_C, PLAN_B, ry + 1, PLAN_D, PAL.bambooLight);
  }

  // Hollow out 1F stilted reed hall interior (y = 14..49)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // South main arched boardwalk entrance: clearBox true excavation (zero glass!)
  fillBox(g, 64, FLOOR1_TOP, PLAN_D - WALL_T, 88, 44, PLAN_D + 1, PAL.mangroveDark);
  g.clearBox(66, FLOOR1_TOP, PLAN_D - WALL_T - 2, 86, 38, PLAN_D + 3);
  for (let y = 39; y <= 42; y++) {
    const inset = (y - 38) * 2;
    g.clearBox(66 + inset, y, PLAN_D - WALL_T - 2, 86 - inset, y, PLAN_D + 3);
  }
  // Bone trophy arch crest above South doorway
  fillBox(g, MID_X - 4, 43, PLAN_D + 1, MID_X + 4, 45, PLAN_D + 2, PAL.boneIvory);

  // North rear marsh dock doorway: clearBox true excavation (zero glass!)
  g.clearBox(68, FLOOR1_TOP, PLAN_C - 2, 84, 40, PLAN_C + WALL_T + 2);

  // Warm bone/fish-oil lanterns flanking South doorway
  for (const lx of [60, 92]) {
    fillBox(g, lx, 34, PLAN_D + 1, lx, 35, PLAN_D + 4, PAL.mangroveDark);
    fillBox(g, lx - 1, 30, PLAN_D + 2, lx + 1, 33, PLAN_D + 4, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 1, 29, PLAN_D + 2, lx + 1, 29, PLAN_D + 4, PAL.boneIvory);
  }

  // Swinging Bone-and-Reed Wind Chime Totem (MAT_CHIME -> dedicated child mesh!)
  // Connected directly to projecting South eave beam at z = PLAN_D..PLAN_D+5, y = 42..43 -> zero detached_cells
  fillBox(g, 92, 42, PLAN_D, 92, 43, PLAN_D + 5, PAL.mangroveDark);
  fillBox(g, 91, 40, PLAN_D + 3, 93, 41, PLAN_D + 5, PAL.boneIvory, MAT_CHIME);
  fillBox(g, 90, 34, PLAN_D + 4, 90, 40, PLAN_D + 4, PAL.boneShade, MAT_CHIME);
  fillBox(g, 92, 33, PLAN_D + 4, 92, 40, PLAN_D + 4, PAL.boneIvory, MAT_CHIME);
  fillBox(g, 94, 35, PLAN_D + 4, 94, 40, PLAN_D + 4, PAL.boneShade, MAT_CHIME);

  // Recessed 1F woven-bamboo windows (South-West, South-East, West, East)
  g.clearBox(36, 26, PLAN_D - WALL_T + 1, 50, 36, PLAN_D);
  g.clearBox(102, 26, PLAN_D - WALL_T + 1, 116, 36, PLAN_D);
  g.clearBox(PLAN_A, 26, 56, PLAN_A + WALL_T - 1, 36, 72);
  g.clearBox(PLAN_B - WALL_T + 1, 26, 56, PLAN_B, 36, 72);

  if (isLod1) return;

  // 1F Fish-cleaning & herb workbench (x = 84..102, z = 68..76)
  fillBox(g, 84, FLOOR1_TOP, 68, 86, 21, 76, PAL.mangroveDark);
  fillBox(g, 100, FLOOR1_TOP, 68, 102, 21, 76, PAL.mangroveDark);
  fillBox(g, 83, 22, 67, 103, 23, 77, PAL.bambooLight);
  fillBox(g, 87, 24, 70, 94, 24, 73, PAL.fishSilver);
  fillBox(g, 96, 24, 70, 100, 25, 74, PAL.mossBright);

  // Interior warm bone wall sconce touching inner East wall (x = 124)
  fillBox(g, 123, 35, 78, 124, 36, 80, PAL.mangroveDark);
  fillBox(g, 122, 37, 78, 124, 39, 80, PAL.lampGlow, MAT_LAMP);
  fillBox(g, 122, 40, 78, 124, 40, 80, PAL.boneIvory);
}

function buildSmokingHearthAndFlue(g) {
  // Raised marsh-stone smoking hearth (x = 96..112, z = 34..48, y = 14..28) + vertical hollow chimney
  fillBox(g, 96, FLOOR1_TOP, 34, 112, 28, 48, PAL.marshStone);
  fillBox(g, 99, 29, 37, 109, 134, 45, PAL.marshStone);
  fillBox(g, 98, 135, 36, 110, 136, 46, PAL.boneIvory);
  // Carve firebox mouth (-X) and continuous unobstructed vertical flue
  g.clearBox(96, 16, 38, 105, 25, 44);
  g.clearBox(101, 18, 39, 107, 136, 43);
  // Glowing smoking hearth embers
  fillBox(g, 98, 15, 38, 105, 16, 44, PAL.emberGlow, MAT_LAMP);
}

function buildSwitchbackStair(g, isLod1) {
  const stepCol = isLod1 ? PAL.mangroveMid : PAL.bambooLight;
  const postCol = PAL.mangroveDark;

  const x0 = 30;
  const z0 = 30;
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

  // Mid-landing platform supported by ironwood corner posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 1, midY - 3, pz + 1, postCol);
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
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 14, f1X0 + 1, FLOOR1_TOP + 10, landZ1 + 15, postCol);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 14, f1X1, FLOOR1_TOP + 10, landZ1 + 15, postCol);

  // Flight 2 (Inner lane climbing +Z flush onto 2F loft slab at z = 80)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, postCol);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, postCol);
}

function buildUpperLoftAndReedRoof(g, isLod1) {
  const reedFn = isLod1 ? PAL.reedWallA : reedWallTone;
  const deckFn = isLod1 ? PAL.mangroveMid : deckPlankTone;
  const roofFn = isLod1 ? () => PAL.thatchGold : thatchTone;

  // Floor 2 Loft Timber Slab (y = 50..51) + South Lookout Balcony (x = 58..94, z = PLAN_D..114)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, deckFn);
  fillBox(g, 58, FLOOR2_SLAB_Y0, PLAN_D + 1, 94, FLOOR2_SLAB_Y1, 114, deckFn);
  // Balcony bamboo railings & corner posts
  fillBox(g, 58, FLOOR2_TOP, 113, 94, 61, 114, PAL.bambooLight);
  fillBox(g, 58, FLOOR2_TOP, PLAN_D + 1, 59, 61, 114, PAL.bambooLight);
  fillBox(g, 93, FLOOR2_TOP, PLAN_D + 1, 94, 61, 114, PAL.bambooLight);
  g.clearBox(60, 53, 113, 92, 59, 114);
  for (let bx = 62; bx <= 90; bx += 6) {
    fillBox(g, bx, 53, 113, bx + 1, 59, 114, PAL.mangroveDark);
  }

  // Clear NW stairwell opening (x = 30..55, z = 30..79)
  g.clearBox(30, FLOOR2_SLAB_Y0, 30, 55, FLOOR2_SLAB_Y1, 79);

  // 2F Loft Woven-Reed Walls (y = 52..87)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, reedFn);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // Clear 2F South lookout balcony doorway (x = 68..84, y = 52..78, zero glass!)
  g.clearBox(68, FLOOR2_TOP, PLAN_D - WALL_T - 2, 84, 78, PLAN_D + 3);

  // 2F Lookout Bamboo Windows (y = 63..74)
  g.clearBox(38, 63, PLAN_D - WALL_T + 1, 52, 74, PLAN_D);
  g.clearBox(100, 63, PLAN_D - WALL_T + 1, 114, 74, PLAN_D);
  g.clearBox(64, 63, PLAN_C, 88, 74, PLAN_C + WALL_T - 1);
  g.clearBox(PLAN_A, 63, 56, PLAN_A + WALL_T - 1, 74, 72);
  g.clearBox(PLAN_B - WALL_T + 1, 63, 56, PLAN_B, 74, 72);

  if (!isLod1) {
    // Stairwell protective bamboo balustrade on 2F (keeping South exit x = 43..55, z = 80 open)
    fillBox(g, 56, FLOOR2_TOP, 30, 56, 62, 79, PAL.mangroveDark);
    fillBox(g, 30, FLOOR2_TOP, 80, 42, 62, 80, PAL.mangroveDark);
    g.clearBox(56, 54, 32, 56, 60, 77);
    for (let bz = 36; bz <= 75; bz += 6) {
      fillBox(g, 56, 54, bz, 56, 60, bz, PAL.bambooLight);
    }

    // Dried herbs & smoked fish hanging rack in 2F loft (x = 74..92, z = 34..46)
    fillBox(g, 74, FLOOR2_TOP, 34, 75, 74, 35, PAL.mangroveDark);
    fillBox(g, 91, FLOOR2_TOP, 34, 92, 74, 35, PAL.mangroveDark);
    fillBox(g, 74, 72, 34, 92, 73, 35, PAL.bambooLight);
    for (const hx of [78, 83, 88]) {
      fillBox(g, hx, 64, 34, hx + 1, 71, 35, hx % 2 === 0 ? PAL.mossBright : PAL.hideAmber);
    }

    // Woven reed sleeping mat & supply baskets (x = 96..118, z = 74..92)
    fillBox(g, 98, FLOOR2_TOP, 78, 114, 53, 90, PAL.thatchGold);
    fillBox(g, 114, FLOOR2_TOP, 60, 120, 57, 66, PAL.bambooMid);

    // Warm 2F loft bone sconce touching inner South wall (z = PLAN_D - WALL_T)
    fillBox(g, 90, 74, PLAN_D - WALL_T - 2, 92, 75, PLAN_D - WALL_T, PAL.mangroveDark);
    fillBox(g, 90, 76, PLAN_D - WALL_T - 2, 92, 78, PLAN_D - WALL_T, PAL.lampGlow, MAT_LAMP);
    fillBox(g, 90, 79, PLAN_D - WALL_T - 2, 92, 79, PLAN_D - WALL_T, PAL.boneIvory);
  }

  // Thick Bundled Golden-Brown Reed Thatch Pitched Gable Roof (y = 88..134, thick = 4 -> zero detached_cells!)
  const roofHalfZ = 48;
  const roofH = 42;
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 4, ry, rz, PLAN_B + 4, ry + 3, rz, (x, y, z) => roofFn(x, y, z));
    }
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 2, ry - 1, zN, reedFn);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 2, ry - 1, zS, reedFn);
      fillBox(g, PLAN_B - 2, PLATE, zN, PLAN_B, ry - 1, zN, reedFn);
      fillBox(g, PLAN_B - 2, PLATE, zS, PLAN_B, ry - 1, zS, reedFn);
    }
  }

  // Heavy reed ridge beam & flared bone ridge horns at West & East gable peaks
  const ridgeY = PLATE + roofH + 2;
  fillBox(g, PLAN_A - 5, ridgeY, MID_Z - 2, PLAN_B + 5, ridgeY + 2, MID_Z + 2, PAL.mangroveDark);
  for (const gx of [PLAN_A - 5, PLAN_B + 5]) {
    for (let h = 0; h < 9; h++) {
      const ox = gx < MID_X ? gx - Math.floor(h / 2) : gx + Math.floor(h / 2);
      fillBox(g, ox, ridgeY + 2 + h, MID_Z - 1, ox + 1, ridgeY + 3 + h, MID_Z + 1, PAL.boneIvory);
    }
  }
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0, tint = 0xffe4a0) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint,
      }),
    );
  };
  // 1F warm reed-hall windows
  addPane(toX(43), toY(31), toZ(PLAN_D - 1), +(14 * VS).toFixed(4), +(10 * VS).toFixed(4), 0);
  addPane(toX(109), toY(31), toZ(PLAN_D - 1), +(14 * VS).toFixed(4), +(10 * VS).toFixed(4), 0);
  addPane(toX(PLAN_A + 1), toY(31), toZ(64), +(16 * VS).toFixed(4), +(10 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), toY(31), toZ(64), +(16 * VS).toFixed(4), +(10 * VS).toFixed(4), Math.PI * 0.5);

  // 2F lookout loft windows
  const f2Y = toY(68.5);
  const f2H = +(11 * VS).toFixed(4);
  addPane(toX(45), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0);
  addPane(toX(107), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0);
  addPane(toX(76), f2Y, toZ(PLAN_C + 1), +(24 * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(64), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(64), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Hanging woven fish nets along West boardwalk drying rack
    Object.freeze({
      name: 'west_boardwalk_fish_net_north',
      position: Object.freeze([toX(15.2), toY(27), toZ(54)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.netTan,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.5,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'west_boardwalk_fish_net_south',
      position: Object.freeze([toX(15.2), toY(27), toZ(74)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.netTan,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.5,
      phase: 1.4,
    }),
    // Woven reed-and-hide sun-awnings & marsh pennants on South facade
    Object.freeze({
      name: 'marsh_hide_banner_south_west',
      position: Object.freeze([toX(34), toY(72), toZ(PLAN_D + 1.2)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.hideAmber,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.4,
      phase: 0.6,
    }),
    Object.freeze({
      name: 'marsh_hide_banner_south_east',
      position: Object.freeze([toX(118), toY(72), toZ(PLAN_D + 1.2)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.mossGreen,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.4,
      phase: 1.9,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildMarshPilingsAndBoardwalk(g, isLod1);
  buildReedHallAndHearth(g, isLod1);
  buildUpperLoftAndReedRoof(g, isLod1);
  buildSmokingHearthAndFlue(g);
  buildSwitchbackStair(g, isLod1);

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
  handle.paletteAccentHex = shadeColorHex(PAL.thatchGold, 1.0);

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
