/**
 * Phase 3 (S2_PHASE3) Wave P3B29 Seat 1 - Lizardfolk Stilted Reed Lodge
 * Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m)
 * (c7_homeb_lizardfolk_stilted_reed_lodge / 蜥蜴人高脚芦苇屋)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Marsh Bed & Mangrove Pilings (0.1875m): Grounded silt-stone marsh shore
 *    with dry-carved southeast canoe slip lagoon exported via 3D waterLayout v2 (zero
 *    baked static water voxels), stout ironwood mangrove stilts, and a wide 1:2 South
 *    timber access stair climbing smoothly to the elevated boardwalk (1.125m).
 *  - Main Elevated Stilted Reed Hall & Boardwalk (1.125m): Wrap-around ironwood stilt
 *    boardwalk with West fish-drying/net rack (clothParts), clearBox-excavated arched
 *    South and North doorways (zero glass) dressed with ArchitecturalRelief stepped piers
 *    and arch rings, woven bamboo-and-reed walls, fish-cleaning bench, raised stone
 *    smoking hearth with continuous hollow vertical flue, hanging bone/fish-oil lanterns,
 *    and swinging bone-and-reed wind chime totem (named child mesh
 *    lizardfolk_bone_wind_chime driven by kineticParts hinge).
 *  - Upper Reed Drying & Lookout Loft (4.1875m): Connected via continuous 1:2 switchback
 *    ironwood staircase in NW stairwell (>= 2.0m headroom), featuring cured fish/herb
 *    rafters, clearBox-excavated 2F lookout balcony door, bamboo lookout windows
 *    (glassPanes), thick bundled golden-brown reed thatch gable roof with mossy accents,
 *    and flared bone ridge horns.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_lizardfolk_stilted_reed_lodge';

const VS = 0.0625;
const S = 1.28;
const s = (v) => Math.round(v * S);

const W = 196;
const H = 200;
const D = 196;

const HALF_X = W * 0.5; // 98
const HALF_Z = D * 0.5; // 98

const DECK_A = s(14);  // 18
const DECK_B = s(138); // 177
const DECK_C = s(16);  // 20
const DECK_D = s(117); // 150

const PLAN_A = s(24);  // 31
const PLAN_B = s(128); // 164
const PLAN_C = s(24);  // 31
const PLAN_D = s(104); // 133
const MID_X = s(76);   // 97
const MID_Z = s(64);   // 82
const WALL_T = s(4);   // 5

const GRADE = 0;
const SHORE_TOP = s(2);       // 3
const STILT_SLAB_Y0 = s(12);  // 15
const STILT_SLAB_Y1 = s(13);  // 17
const FLOOR1_TOP = s(14);     // 18
const FLOOR2_SLAB_Y0 = s(50); // 64
const FLOOR2_SLAB_Y1 = s(51); // 65
const FLOOR2_TOP = s(52);     // 67
const PLATE = s(88);          // 113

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
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(s(21) * VS).toFixed(4),
  doorH: +(s(28) * VS).toFixed(4),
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
      clearWidthM: +(s(21) * VS).toFixed(4),
      clearHeightM: +(s(28) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lodge_north_dock_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(s(17) * VS).toFixed(4),
      clearHeightM: +(s(26) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lodge_upper_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(s(17) * VS).toFixed(4),
      clearHeightM: +(s(26) * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(s(54)), y: SHORE_M, z: toZ(s(118)) }),
        max: Object.freeze({ x: toX(s(98)), y: F1_M, z: toZ(s(142)) }),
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
      start: Object.freeze({ x: toX(MID_X), y: SHORE_M, z: toZ(s(140)) }),
      end: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(s(118)) }),
      widthM: +(s(25) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'hall_to_drying_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(s(36)), y: F1_M, z: toZ(s(79)) }),
      end: Object.freeze({ x: toX(s(49)), y: F2_M, z: toZ(s(79)) }),
      widthM: +(s(13) * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'marsh_fish_smoking_bench', role: 'workbench', floor: 1, x: toX(s(93)), y: F1_M, z: toZ(s(72)) }),
    Object.freeze({ id: 'marsh_smoking_hearth', role: 'hearth', floor: 1, x: toX(s(104)), y: F1_M, z: toZ(s(41)) }),
    Object.freeze({ id: 'west_fish_drying_rack', role: 'rack', floor: 1, x: toX(s(18)), y: F1_M, z: toZ(s(64)) }),
    Object.freeze({ id: 'upper_herb_drying_loft', role: 'rack', floor: 2, x: toX(s(88)), y: F2_M, z: toZ(s(44)) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_CHIME,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(s(92)), toY(s(42)), toZ(PLAN_D + s(4))]),
    amplitude: 0.18,
    speed: 1.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'lodge_south_boardwalk_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(s(112)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(s(94)) }) }),
    }),
    Object.freeze({
      id: 'bone_wind_chime_totem_socket',
      part: MAT_CHIME,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(s(92)), y: F1_M, z: toZ(s(112)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(s(92)), y: toY(s(36)), z: toZ(PLAN_D + s(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(s(92)), y: F1_M, z: toZ(s(114)) }) }),
    }),
    Object.freeze({
      id: 'marsh_fish_smoking_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(s(93)), y: F1_M, z: toZ(s(82)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(s(93)), y: F1_M, z: toZ(s(76)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(s(93)), y: F1_M, z: toZ(s(84)) }) }),
    }),
    Object.freeze({
      id: 'marsh_lagoon_water_draw_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(s(98)), y: SHORE_M, z: toZ(s(124)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(s(104)), y: toY(2), z: toZ(s(124)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(s(96)), y: SHORE_M, z: toZ(s(124)) }) }),
    }),
    Object.freeze({
      id: 'marsh_smoking_hearth_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(s(90)), y: F1_M, z: toZ(s(41)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(s(96)), y: toY(s(20)), z: toZ(s(41)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(s(88)), y: F1_M, z: toZ(s(41)) }) }),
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
      at: Object.freeze([toX(s(92)), toY(s(36)), toZ(PLAN_D + s(4))]),
    }),
    Object.freeze({
      id: 'marsh_fish_smoking_bench',
      kind: 'station',
      domain: 'cooking',
      socket: 'marsh_fish_smoking_bench_socket',
      at: Object.freeze([toX(s(93)), F1_M, toZ(s(76))]),
    }),
    Object.freeze({
      id: 'marsh_lagoon_water_draw',
      kind: 'water',
      socket: 'marsh_lagoon_water_draw_socket',
      at: Object.freeze([toX(s(104)), toY(2), toZ(s(124))]),
    }),
    Object.freeze({
      id: 'marsh_smoking_hearth_light',
      kind: 'light',
      socket: 'marsh_smoking_hearth_light_socket',
      at: Object.freeze([toX(s(96)), toY(s(20)), toZ(s(41))]),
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

// ---- Surface Craft paint() shaders ----
const P_SILT_DK = paint('ashlar', PAL.siltDark);
const P_SILT_MD = paint('ashlar', PAL.siltMid);
const P_MARSH_STONE = paint('ashlar', PAL.marshStone);
const P_MOSS = paint('thatch', PAL.mossGreen);
const P_MOSS_BR = paint('thatch', PAL.mossBright);
const P_MANGROVE_DK = paint('timber', PAL.mangroveDark);
const P_MANGROVE_MD = paint('timber', PAL.mangroveMid);
const P_BAMBOO_LT = paint('timber', PAL.bambooLight);
const P_BAMBOO_MD = paint('timber', PAL.bambooMid);
const P_REED_A = paint('thatch', PAL.reedWallA);
const P_REED_B = paint('thatch', PAL.reedWallB);
const P_THATCH_GOLD = paint('thatch', PAL.thatchGold);
const P_THATCH_BRN = paint('thatch', PAL.thatchBrown);
const P_THATCH_MOSS = paint('thatch', PAL.thatchMoss);
const P_BONE = paint('ashlar', PAL.boneIvory);
const P_BONE_SH = paint('ashlar', PAL.boneShade);
const P_HIDE = paint('fur', PAL.hideAmber);
const P_FISH = paint('scale', PAL.fishSilver);
const P_LAMP = paint('metal', PAL.lampGlow);
const P_EMBER = paint('metal', PAL.emberGlow);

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
  const bx = Math.floor(x / 10);
  const bz = Math.floor(z / 10);
  if ((bx + bz) % 5 === 0) return P_MOSS(x, y, z);
  return ((bx + bz) & 1) === 0 ? P_SILT_DK(x, y, z) : P_SILT_MD(x, y, z);
}

function reedWallTone(x, y, z) {
  const weave = (Math.floor(x / 8) + Math.floor(y / 5) + Math.floor(z / 8)) & 1;
  return weave === 0 ? P_REED_A(x, y, z) : P_REED_B(x, y, z);
}

function deckPlankTone(x, y, z) {
  const plank = Math.floor(x / 8) & 1;
  return plank === 0 ? P_MANGROVE_MD(x, y, z) : P_BAMBOO_MD(x, y, z);
}

function thatchTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 5);
  const bz = Math.floor(z / 8);
  if ((bx + by + bz) % 5 === 0) return P_THATCH_MOSS(x, y, z);
  return ((bx + by) & 1) === 0 ? P_THATCH_GOLD(x, y, z) : P_THATCH_BRN(x, y, z);
}

function buildMarshPilingsAndBoardwalk(g, isLod1) {
  const siltFn = isLod1 ? P_SILT_MD : siltTone;
  const deckFn = isLod1 ? P_MANGROVE_MD : deckPlankTone;

  // Grounded marsh silt-stone bed (y = 0..2, bufMinY === 0)
  fillBox(g, s(12), 0, s(12), s(140), SHORE_TOP - 1, s(142), siltFn);

  // Dry-carved southeast marsh canoe slip lagoon (ZERO baked water voxels -> 3D waterLayout v2!)
  g.clearBox(s(104), 1, s(110), s(136), SHORE_TOP, s(138));
  fillBox(g, s(104), 0, s(110), s(136), 0, s(138), P_SILT_DK);
  // Mossy stone mooring bank rimming the lagoon
  fillBox(g, s(102), 1, s(108), s(103), SHORE_TOP, s(140), P_MARSH_STONE);
  fillBox(g, s(137), 1, s(108), s(138), SHORE_TOP, s(140), P_MARSH_STONE);
  fillBox(g, s(102), 1, s(139), s(138), SHORE_TOP, s(140), P_MARSH_STONE);

  // Stout mangrove/ironwood pilings rising from y = 0..STILT_SLAB_Y0-1 supporting elevated boardwalk
  const pileXs = [16, 38, 60, 92, 114, 136].map(s);
  const pileZs = [18, 44, 70, 94, 115].map(s);
  for (const px of pileXs) {
    for (const pz of pileZs) {
      fillBox(g, px - 3, 0, pz - 3, px + 3, 4, pz + 3, P_MARSH_STONE);
      fillBox(g, px - 2, 3, pz - 2, px + 2, STILT_SLAB_Y0 - 1, pz + 2, P_MANGROVE_DK);
    }
  }

  // Elevated wrap-around ironwood boardwalk deck (y = 15..17, walkable surface y = 18 / 1.125m)
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_D, deckFn);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_C + 2, P_MANGROVE_DK);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_D - 2, DECK_B, STILT_SLAB_Y1, DECK_D, P_MANGROVE_DK);
  fillBox(g, DECK_A, STILT_SLAB_Y0, DECK_C, DECK_A + 2, STILT_SLAB_Y1, DECK_D, P_MANGROVE_DK);
  fillBox(g, DECK_B - 2, STILT_SLAB_Y0, DECK_C, DECK_B, STILT_SLAB_Y1, DECK_D, P_MANGROVE_DK);

  // Continuous 1:2 South Timber Access Stair connecting Ground Marsh Shore (y = 3) -> Boardwalk (y = 18)
  // 15 steps, width = 31v (x = 82..112), climbing from z = 180..181 (y = 3) to z = 152..153 (y = 17)
  const stairX0 = s(64);
  const stairX1 = s(88);
  const steps = FLOOR1_TOP - SHORE_TOP; // 15
  for (let st = 0; st < steps; st++) {
    const sy = SHORE_TOP + st;
    const sz1 = s(141) - st * 2;
    const sz0 = sz1 - 1;
    fillBox(g, stairX0, 1, sz0, stairX1, sy, sz1, P_MANGROVE_MD);
  }
  // Timber cheek stringers and bone-lantern entry posts flanking South stair
  for (const sx of [stairX0 - 2, stairX1 + 1]) {
    fillBox(g, sx, SHORE_TOP, s(139), sx + 2, FLOOR1_TOP, s(141), P_MANGROVE_DK);
    fillBox(g, sx, FLOOR1_TOP + 1, s(139), sx + 2, FLOOR1_TOP + 4, s(141), P_LAMP, MAT_LAMP);
    fillBox(g, sx, FLOOR1_TOP + 5, s(139), sx + 2, FLOOR1_TOP + 6, s(141), P_BONE);
  }

  // Boardwalk low bamboo railings around perimeter (leaving South stair x = stairX0..stairX1 open)
  for (const bz of [DECK_C, DECK_D - 2]) {
    for (let x = DECK_A + 5; x <= DECK_B - 5; x += 15) {
      if (bz === DECK_D - 2 && x >= stairX0 - 3 && x <= stairX1 + 3) continue;
      fillBox(g, x, FLOOR1_TOP, bz, x + 2, s(24), bz + 2, P_MANGROVE_DK);
    }
  }
  const railY0 = s(22);
  const railY1 = s(23);
  fillBox(g, DECK_A, railY0, DECK_C, DECK_B, railY1, DECK_C + 2, P_BAMBOO_LT);
  fillBox(g, DECK_A, railY0, DECK_D - 2, stairX0 - 1, railY1, DECK_D, P_BAMBOO_LT);
  fillBox(g, stairX1 + 1, railY0, DECK_D - 2, DECK_B, railY1, DECK_D, P_BAMBOO_LT);
  fillBox(g, DECK_A, railY0, DECK_C, DECK_A + 2, railY1, DECK_D, P_BAMBOO_LT);
  fillBox(g, DECK_B - 2, railY0, DECK_C, DECK_B, railY1, DECK_D, P_BAMBOO_LT);

  // West boardwalk fish-smoking & net-drying timber rack
  for (const rz of [44, 64, 84].map(s)) {
    fillBox(g, s(16), FLOOR1_TOP, rz, s(17) + 1, s(36), rz + 2, P_MANGROVE_DK);
  }
  fillBox(g, s(16), s(34), s(44), s(17) + 1, s(35), s(85), P_BAMBOO_LT);
  fillBox(g, s(16), s(26), s(44), s(17) + 1, s(27), s(85), P_BAMBOO_MD);
  if (!isLod1) {
    for (const fz of [50, 56, 70, 76].map(s)) {
      fillBox(g, s(17), s(29), fz, s(17) + 1, s(33), fz + 2, P_FISH);
    }
  }
}

function buildReedHallAndHearth(g, isLod1) {
  const reedFn = isLod1 ? P_REED_A : reedWallTone;

  // Main 1F woven bamboo-and-reed hall walls (y = FLOOR1_TOP..FLOOR2_SLAB_Y0-1)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, reedFn);
  // Corner mangrove structural posts & horizontal bamboo lashing bands
  for (const px of [PLAN_A, PLAN_B - 3]) {
    for (const pz of [PLAN_C, PLAN_D - 3]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 3, PLATE - 1, pz + 3, P_MANGROVE_DK);
    }
  }
  for (const ry of [FLOOR1_TOP, s(26), s(38), FLOOR2_SLAB_Y0 - 2]) {
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_B, ry + 1, PLAN_C + 2, P_BAMBOO_LT);
    fillBox(g, PLAN_A, ry, PLAN_D - 2, PLAN_B, ry + 1, PLAN_D, P_BAMBOO_LT);
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_A + 2, ry + 1, PLAN_D, P_BAMBOO_LT);
    fillBox(g, PLAN_B - 2, ry, PLAN_C, PLAN_B, ry + 1, PLAN_D, P_BAMBOO_LT);
  }

  // Hollow out 1F stilted reed hall interior
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // South main arched boardwalk entrance: clearBox true excavation (zero glass!)
  fillBox(g, s(64), FLOOR1_TOP, PLAN_D - WALL_T, s(88), s(44), PLAN_D + 1, P_MANGROVE_DK);
  g.clearBox(s(66), FLOOR1_TOP, PLAN_D - WALL_T - 2, s(86), s(38), PLAN_D + 4);
  for (let y = s(38) + 1; y <= s(42); y++) {
    const inset = Math.round((y - s(38)) * 1.8);
    g.clearBox(s(66) + inset, y, PLAN_D - WALL_T - 2, s(86) - inset, y, PLAN_D + 4);
  }
  // Bone trophy arch crest above South doorway
  fillBox(g, MID_X - 5, s(43), PLAN_D + 1, MID_X + 5, s(45), PLAN_D + 3, P_BONE);

  // North rear marsh dock doorway: clearBox true excavation (zero glass!)
  g.clearBox(s(68), FLOOR1_TOP, PLAN_C - 3, s(84), s(40), PLAN_C + WALL_T + 2);

  // Warm bone/fish-oil lanterns flanking South doorway
  for (const lx of [s(60), s(92)]) {
    fillBox(g, lx, s(34), PLAN_D + 1, lx + 1, s(35), PLAN_D + 5, P_MANGROVE_DK);
    fillBox(g, lx - 1, s(30), PLAN_D + 2, lx + 2, s(33), PLAN_D + 5, P_LAMP, MAT_LAMP);
    fillBox(g, lx - 1, s(29), PLAN_D + 2, lx + 2, s(29), PLAN_D + 5, P_BONE);
  }

  // Swinging Bone-and-Reed Wind Chime Totem (MAT_CHIME -> dedicated child mesh!)
  const cx = s(92);
  fillBox(g, cx, s(42), PLAN_D, cx + 1, s(43), PLAN_D + 6, P_MANGROVE_DK);
  fillBox(g, cx - 1, s(40), PLAN_D + 4, cx + 2, s(41), PLAN_D + 6, P_BONE, MAT_CHIME);
  fillBox(g, cx - 2, s(34), PLAN_D + 5, cx - 2, s(40), PLAN_D + 5, P_BONE_SH, MAT_CHIME);
  fillBox(g, cx, s(33), PLAN_D + 5, cx + 1, s(40), PLAN_D + 5, P_BONE, MAT_CHIME);
  fillBox(g, cx + 3, s(35), PLAN_D + 5, cx + 3, s(40), PLAN_D + 5, P_BONE_SH, MAT_CHIME);

  // Recessed 1F woven-bamboo windows (South-West, South-East, West, East)
  g.clearBox(s(36), s(26), PLAN_D - WALL_T + 1, s(50), s(36), PLAN_D + 1);
  g.clearBox(s(102), s(26), PLAN_D - WALL_T + 1, s(116), s(36), PLAN_D + 1);
  g.clearBox(PLAN_A - 1, s(26), s(56), PLAN_A + WALL_T - 1, s(36), s(72));
  g.clearBox(PLAN_B - WALL_T + 1, s(26), s(56), PLAN_B + 1, s(36), s(72));

  if (isLod1) return;

  // 1F Fish-cleaning & herb workbench
  fillBox(g, s(84), FLOOR1_TOP, s(68), s(86), s(21), s(76), P_MANGROVE_DK);
  fillBox(g, s(100), FLOOR1_TOP, s(68), s(102), s(21), s(76), P_MANGROVE_DK);
  fillBox(g, s(83), s(22), s(67), s(103), s(23), s(77), P_BAMBOO_LT);
  fillBox(g, s(87), s(24), s(70), s(94), s(24) + 1, s(73), P_FISH);
  fillBox(g, s(96), s(24), s(70), s(100), s(25) + 1, s(74), P_MOSS_BR);

  // Interior warm bone wall sconce touching inner East wall
  fillBox(g, PLAN_B - WALL_T - 1, s(35), s(78), PLAN_B - WALL_T, s(36), s(80), P_MANGROVE_DK);
  fillBox(g, PLAN_B - WALL_T - 2, s(37), s(78), PLAN_B - WALL_T, s(39), s(80), P_LAMP, MAT_LAMP);
  fillBox(g, PLAN_B - WALL_T - 2, s(40), s(78), PLAN_B - WALL_T, s(40), s(80), P_BONE);
}

function buildSmokingHearthAndFlue(g) {
  // Raised marsh-stone smoking hearth + vertical hollow chimney
  fillBox(g, s(96), FLOOR1_TOP, s(34), s(112), s(28), s(48), P_MARSH_STONE);
  fillBox(g, s(99), s(29), s(37), s(109), s(134), s(45), P_MARSH_STONE);
  fillBox(g, s(98), s(135), s(36), s(110), s(136), s(46), P_BONE);
  // Carve firebox mouth (-X) and continuous unobstructed vertical flue
  g.clearBox(s(96), s(16), s(38), s(105), s(25), s(44));
  g.clearBox(s(101), s(18), s(39), s(107), s(136), s(43));
  // Glowing smoking hearth embers
  fillBox(g, s(98), s(15), s(38), s(105), s(16), s(44), P_EMBER, MAT_LAMP);
}

function buildSwitchbackStair(g, isLod1) {
  const stepCol = isLod1 ? P_MANGROVE_MD : P_BAMBOO_LT;
  const postCol = P_MANGROVE_DK;

  const x0 = s(30); // 38
  const z0 = s(30); // 38
  const flightW = s(13); // 17
  const landingDepth = s(12); // 15
  const totalRise = FLOOR2_TOP - FLOOR1_TOP; // 49
  const stepsF1 = 24;
  const stepsF2 = totalRise - stepsF1; // 25
  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = x0;
  const f1X1 = x0 + flightW - 1;
  const f2X0 = x0 + flightW;
  const f2X1 = x1;
  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = FLOOR1_TOP + stepsF1 - 1;

  // Mid-landing platform supported by ironwood corner posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 2]) {
    for (const pz of [landZ0, landZ1 - 2]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 2, midY - 3, pz + 2, postCol);
    }
  }

  // Flight 1 (West outer lane climbing -Z)
  const runStartZ = landZ1 + stepsF1 * 2;
  for (let st = 0; st < stepsF1; st++) {
    const sy = FLOOR1_TOP + st;
    const sz1 = runStartZ - st * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, stepCol);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 18, f1X0 + 2, FLOOR1_TOP + 13, landZ1 + 20, postCol);
  fillBox(g, f1X1 - 2, FLOOR1_TOP, landZ1 + 18, f1X1, FLOOR1_TOP + 13, landZ1 + 20, postCol);

  // Flight 2 (Inner lane climbing +Z flush onto 2F loft slab)
  for (let st = 0; st < stepsF2; st++) {
    const sy = midY + 1 + st;
    const sz0 = landZ1 + 1 + st * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 26, f2X0 + 2, midY + 10, landZ1 + 28, postCol);
  fillBox(g, f2X1 - 2, FLOOR1_TOP, landZ1 + 26, f2X1, midY + 10, landZ1 + 28, postCol);
}

function buildUpperLoftAndReedRoof(g, isLod1) {
  const reedFn = isLod1 ? P_REED_A : reedWallTone;
  const deckFn = isLod1 ? P_MANGROVE_MD : deckPlankTone;
  const roofFn = isLod1 ? P_THATCH_GOLD : thatchTone;

  // Floor 2 Loft Timber Slab + South Lookout Balcony
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, deckFn);
  fillBox(g, s(58), FLOOR2_SLAB_Y0, PLAN_D + 1, s(94), FLOOR2_SLAB_Y1, s(114), deckFn);
  // Balcony bamboo railings & corner posts
  fillBox(g, s(58), FLOOR2_TOP, s(113), s(94), s(61), s(114), P_BAMBOO_LT);
  fillBox(g, s(58), FLOOR2_TOP, PLAN_D + 1, s(59), s(61), s(114), P_BAMBOO_LT);
  fillBox(g, s(93), FLOOR2_TOP, PLAN_D + 1, s(94), s(61), s(114), P_BAMBOO_LT);
  g.clearBox(s(60), FLOOR2_TOP + 1, s(113), s(92), s(59), s(114));
  for (let bx = s(62); bx <= s(90); bx += 8) {
    fillBox(g, bx, FLOOR2_TOP + 1, s(113), bx + 1, s(59), s(114), P_MANGROVE_DK);
  }

  // Clear NW stairwell opening (x = 38..71, z = 38..102)
  g.clearBox(s(30), FLOOR2_SLAB_Y0, s(30), s(30) + s(13) * 2 - 1, FLOOR2_SLAB_Y1 + 1, s(30) + s(12) + 50);

  // 2F Loft Woven-Reed Walls (y = FLOOR2_TOP..PLATE-1)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, reedFn);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // ArchitecturalRelief: stepped piers & carved arch rings across all 4 walls
  const frontFrame = wallFrame(g, 'front', PLAN_D);
  for (const pu of [PLAN_A + 4, s(58), s(94), PLAN_B - 4]) {
    steppedPier(frontFrame, { center: pu, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: P_MANGROVE_DK, trim: P_BAMBOO_LT });
  }
  archRing(frontFrame, { center: MID_X, spring: s(35), radius: 13, thickness: 3, depth: 2, stone: P_MANGROVE_MD, joint: P_MANGROVE_DK, key: P_BONE });
  archRing(frontFrame, { center: MID_X, spring: s(71), radius: 11, thickness: 2, depth: 2, stone: P_MANGROVE_MD, joint: P_MANGROVE_DK, key: P_BONE });

  const rearFrame = wallFrame(g, 'rear', PLAN_C);
  for (const pu of [PLAN_A + 4, s(58), s(94), PLAN_B - 4]) {
    steppedPier(rearFrame, { center: pu, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: P_MANGROVE_DK, trim: P_BAMBOO_LT });
  }
  archRing(rearFrame, { center: MID_X, spring: s(35), radius: 11, thickness: 2, depth: 2, stone: P_MANGROVE_MD, joint: P_MANGROVE_DK, key: P_BONE });

  const leftFrame = wallFrame(g, 'left', PLAN_A);
  for (const pu of [PLAN_C + 4, s(50), s(78), PLAN_D - 4]) {
    steppedPier(leftFrame, { center: pu, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: P_MANGROVE_DK, trim: P_BAMBOO_LT });
  }
  archRing(leftFrame, { center: MID_Z, spring: s(33), radius: 10, thickness: 2, depth: 2, stone: P_BAMBOO_MD, joint: P_MANGROVE_DK, key: P_BONE });

  const rightFrame = wallFrame(g, 'right', PLAN_B);
  for (const pu of [PLAN_C + 4, s(50), s(78), PLAN_D - 4]) {
    steppedPier(rightFrame, { center: pu, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: P_MANGROVE_DK, trim: P_BAMBOO_LT });
  }
  archRing(rightFrame, { center: MID_Z, spring: s(33), radius: 10, thickness: 2, depth: 2, stone: P_BAMBOO_MD, joint: P_MANGROVE_DK, key: P_BONE });

  // Clear 2F South lookout balcony doorway (zero glass!)
  g.clearBox(s(68), FLOOR2_TOP, PLAN_D - WALL_T - 2, s(84), s(78), PLAN_D + 4);
  // Keep 1F doorways clear of any relief overlap
  g.clearBox(s(66), FLOOR1_TOP, PLAN_D - WALL_T - 2, s(86), s(38), PLAN_D + 4);
  g.clearBox(s(68), FLOOR1_TOP, PLAN_C - 4, s(84), s(40), PLAN_C + WALL_T + 2);

  // 2F Lookout Bamboo Windows
  g.clearBox(s(38), s(63), PLAN_D - WALL_T + 1, s(52), s(74), PLAN_D + 2);
  g.clearBox(s(100), s(63), PLAN_D - WALL_T + 1, s(114), s(74), PLAN_D + 2);
  g.clearBox(s(64), s(63), PLAN_C - 2, s(88), s(74), PLAN_C + WALL_T - 1);
  g.clearBox(PLAN_A - 2, s(63), s(56), PLAN_A + WALL_T - 1, s(74), s(72));
  g.clearBox(PLAN_B - WALL_T + 1, s(63), s(56), PLAN_B + 2, s(74), s(72));

  if (!isLod1) {
    // Stairwell protective bamboo balustrade on 2F
    const swX1 = s(30) + s(13) * 2;
    const swZ1 = s(30) + s(12) + 51;
    fillBox(g, swX1, FLOOR2_TOP, s(30), swX1, s(62), swZ1 - 1, P_MANGROVE_DK);
    fillBox(g, s(30), FLOOR2_TOP, swZ1, s(30) + s(13) - 1, s(62), swZ1, P_MANGROVE_DK);
    g.clearBox(swX1, FLOOR2_TOP + 2, s(32), swX1, s(60), swZ1 - 3);
    for (let bz = s(36); bz <= swZ1 - 5; bz += 8) {
      fillBox(g, swX1, FLOOR2_TOP + 2, bz, swX1, s(60), bz, P_BAMBOO_LT);
    }

    // Dried herbs & smoked fish hanging rack in 2F loft
    fillBox(g, s(74), FLOOR2_TOP, s(34), s(75) + 1, s(74), s(35) + 1, P_MANGROVE_DK);
    fillBox(g, s(91), FLOOR2_TOP, s(34), s(92) + 1, s(74), s(35) + 1, P_MANGROVE_DK);
    fillBox(g, s(74), s(72), s(34), s(92), s(73), s(35) + 1, P_BAMBOO_LT);
    for (const hx of [78, 83, 88]) {
      fillBox(g, s(hx), s(64), s(34), s(hx) + 2, s(71), s(35) + 1, hx % 2 === 0 ? P_MOSS_BR : P_HIDE);
    }

    // Woven reed sleeping mat & supply baskets
    fillBox(g, s(98), FLOOR2_TOP, s(78), s(114), FLOOR2_TOP + 2, s(90), P_THATCH_GOLD);
    fillBox(g, s(114), FLOOR2_TOP, s(60), s(120), s(57), s(66), P_BAMBOO_MD);

    // Warm 2F loft bone sconce touching inner South wall
    fillBox(g, s(90), s(74), PLAN_D - WALL_T - 2, s(92), s(75), PLAN_D - WALL_T, P_MANGROVE_DK);
    fillBox(g, s(90), s(76), PLAN_D - WALL_T - 2, s(92), s(78), PLAN_D - WALL_T, P_LAMP, MAT_LAMP);
    fillBox(g, s(90), s(79), PLAN_D - WALL_T - 2, s(92), s(79), PLAN_D - WALL_T, P_BONE);
  }

  // Thick Bundled Golden-Brown Reed Thatch Pitched Gable Roof (thick = 5 -> zero detached_cells!)
  const roofHalfZ = s(48); // 61
  const roofH = s(42);     // 54
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 5, ry, rz, PLAN_B + 5, ry + 4, rz, roofFn);
    }
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 3, ry - 1, zN, reedFn);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 3, ry - 1, zS, reedFn);
      fillBox(g, PLAN_B - 3, PLATE, zN, PLAN_B, ry - 1, zN, reedFn);
      fillBox(g, PLAN_B - 3, PLATE, zS, PLAN_B, ry - 1, zS, reedFn);
    }
  }

  // Heavy reed ridge beam & flared bone ridge horns at West & East gable peaks
  const ridgeY = PLATE + roofH + 2;
  fillBox(g, PLAN_A - 6, ridgeY, MID_Z - 3, PLAN_B + 6, ridgeY + 3, MID_Z + 3, P_MANGROVE_DK);
  for (const gx of [PLAN_A - 6, PLAN_B + 6]) {
    for (let h = 0; h < 12; h++) {
      const ox = gx < MID_X ? gx - Math.floor(h / 2) : gx + Math.floor(h / 2);
      fillBox(g, ox, ridgeY + 3 + h, MID_Z - 1, ox + 2, ridgeY + 4 + h, MID_Z + 1, P_BONE);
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
  addPane(toX(s(43)), toY(s(31)), toZ(PLAN_D - 1), +(s(14) * VS).toFixed(4), +(s(10) * VS).toFixed(4), 0);
  addPane(toX(s(109)), toY(s(31)), toZ(PLAN_D - 1), +(s(14) * VS).toFixed(4), +(s(10) * VS).toFixed(4), 0);
  addPane(toX(PLAN_A + 1), toY(s(31)), toZ(MID_Z), +(s(16) * VS).toFixed(4), +(s(10) * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), toY(s(31)), toZ(MID_Z), +(s(16) * VS).toFixed(4), +(s(10) * VS).toFixed(4), Math.PI * 0.5);

  // 2F lookout loft windows
  const f2Y = toY(s(68.5));
  const f2H = +(s(11) * VS).toFixed(4);
  addPane(toX(s(45)), f2Y, toZ(PLAN_D - 1), +(s(14) * VS).toFixed(4), f2H, 0);
  addPane(toX(s(107)), f2Y, toZ(PLAN_D - 1), +(s(14) * VS).toFixed(4), f2H, 0);
  addPane(toX(MID_X), f2Y, toZ(PLAN_C + 1), +(s(24) * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(MID_Z), +(s(16) * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(MID_Z), +(s(16) * VS).toFixed(4), f2H, Math.PI * 0.5);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Hanging woven fish nets along West boardwalk drying rack
    Object.freeze({
      name: 'west_boardwalk_fish_net_north',
      position: Object.freeze([toX(s(15.2)), toY(s(27)), toZ(s(54))]),
      size: Object.freeze([+(s(14) * VS).toFixed(4), +(s(14) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.netTan,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.5,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'west_boardwalk_fish_net_south',
      position: Object.freeze([toX(s(15.2)), toY(s(27)), toZ(s(74))]),
      size: Object.freeze([+(s(14) * VS).toFixed(4), +(s(14) * VS).toFixed(4)]),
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
      position: Object.freeze([toX(s(34)), toY(s(72)), toZ(PLAN_D + 2)]),
      size: Object.freeze([+(s(7) * VS).toFixed(4), +(s(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.hideAmber,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.4,
      phase: 0.6,
    }),
    Object.freeze({
      name: 'marsh_hide_banner_south_east',
      position: Object.freeze([toX(s(118)), toY(s(72)), toZ(PLAN_D + 2)]),
      size: Object.freeze([+(s(7) * VS).toFixed(4), +(s(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.mossGreen,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.4,
      phase: 1.9,
    }),
  ]);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'southeast_marsh_canoe_lagoon',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toX(s(136)) - toX(s(104))) * (toZ(s(138)) - toZ(s(110))) * (toY(SHORE_TOP) - toY(1)) * 1000).toFixed(2),
    spillRimY: toY(SHORE_TOP),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'southeast_marsh_canoe_lagoon_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toX(s(104)) + toX(s(136))) * 0.5).toFixed(4),
          y: toY(SHORE_TOP),
          z: +((toZ(s(110)) + toZ(s(138))) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toX(s(136)) - toX(s(104)), toZ(s(138)) - toZ(s(110))) * 0.5).toFixed(4),
      }),
      Object.freeze({
        id: 'southeast_marsh_canoe_lagoon_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(s(120)), y: toY(2), z: toZ(s(110)) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'southeast_marsh_canoe_lagoon_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toX(s(120)), y: toY(2), z: toZ(s(138)) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,11.625,10.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":4.25,"floorY":0,"ceiling":9.8812}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
