/**
 * Phase 3 (S2_PHASE3) Wave P3B27 Seat 2 - Catfolk Treetop Lookout Lodge
 * (c7_homeb_catfolk_treetop_lookout_lodge / 猫人林梢瞭望舍)
 *
 * Independent standalone Voxel V3 architecture module (Unified Variant B, 6.25cm):
 *  - Ground Floor (0.1875m): Grounded woodland boulder footings and mossy stone plinth
 *    gripping four corner ancient tree-trunk buttress columns, warm honey-cedar and
 *    woven-rattan timber walls with ArchitecturalRelief stepped piers & arched portal ring,
 *    clearBox-excavated arched South entrance (zero glass), 1F ranger archery and patrol
 *    gear room with bow-fletching workbench, quiver rack, and warm wall lantern.
 *  - Second Floor (3.1875m): Corbel-and-knee-brace cantilevered wrap-around timber
 *    lookout gallery with carved cedar railings, projecting South Scout Launch Deck
 *    with overhead zipline crossbar and rotating gilded-brass pulley (named child mesh
 *    catfolk_zipline_pulley driven by kineticParts spin), clearBox-excavated 2F gallery
 *    doorway, panoramic lookout watchroom with central patrol map table, through-wall
 *    observation windows (glassPanes), wind-signal ranger banners (clothParts), and
 *    guiding treetop lanterns.
 *  - Crowned by a steep swept-eave bark-shingle and forest-moss hipped roof with a
 *    glazed treetop observation cupola and warm night beacon.
 *  - Continuous 1:2 switchback cedar staircase in NW stairwell connects 1F (0.1875m)
 *    to 2F panoramic watchroom and wrap-around lookout gallery (3.1875m) with >= 2.0m
 *    headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_catfolk_treetop_lookout_lodge';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = 180;
const H = 195;
const D = 180;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 90;
const CZ = 90;

const PLAN_A = 36;
const PLAN_B = 144;
const PLAN_C = 36;
const PLAN_D = 144;
const WALL_T = 5;

const GAL_A = 23;
const GAL_B = 157;
const GAL_C = 23;
const GAL_D = 157;
const WALL2_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 3;
const FLOOR2_SLAB_Y0 = 49;
const FLOOR2_SLAB_Y1 = 50;
const FLOOR2_TOP = 51;
const PLATE = 97;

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
  doorW: +(sc(19) * VS).toFixed(4),
  doorH: +(sc(29) * VS).toFixed(4),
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
      clearWidthM: +(sc(19) * VS).toFixed(4),
      clearHeightM: +(sc(29) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lookout_gallery_south_door',
      side: 'front',
      x: toX(CX),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(19) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(GAL_A + 3), y: F2_M, z: toZ(GAL_C + 3) }),
        max: Object.freeze({ x: toX(GAL_B - 3), y: PLATE_M, z: toZ(GAL_D - 3) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'gear_room_to_lookout_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(sc(39)), y: F1_M, z: toZ(sc(82)) }),
      end: Object.freeze({ x: toX(sc(52)), y: F2_M, z: toZ(sc(82)) }),
      widthM: +(17 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ranger_archery_workbench', role: 'workbench', floor: 0, x: toX(sc(90)), y: F1_M, z: toZ(sc(66)) }),
    Object.freeze({ id: 'bow_quiver_rack', role: 'rack', floor: 0, x: toX(sc(84)), y: F1_M, z: toZ(sc(35)) }),
    Object.freeze({ id: 'lookout_patrol_map_table', role: 'table', floor: 1, x: toX(sc(82)), y: F2_M, z: toZ(sc(64)) }),
    Object.freeze({ id: 'scout_launch_deck', role: 'zipline', floor: 1, x: toX(CX), y: F2_M, z: toZ(sc(124)) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_PULLEY,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(CX), toY(sc(64)), toZ(sc(126))]),
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'lodge_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(sc(122)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(sc(100)) }) }),
    }),
    Object.freeze({
      id: 'scout_zipline_pulley_control_socket',
      part: MAT_PULLEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(sc(120)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(sc(64)), z: toZ(sc(126)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(sc(118)) }) }),
    }),
    Object.freeze({
      id: 'ranger_archery_workbench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(90)), y: F1_M, z: toZ(sc(78)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(90)), y: F1_M, z: toZ(sc(70)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(90)), y: F1_M, z: toZ(sc(80)) }) }),
    }),
    Object.freeze({
      id: 'lookout_patrol_map_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(82)), y: F2_M, z: toZ(sc(76)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(82)), y: toY(sc(50)), z: toZ(sc(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(82)), y: F2_M, z: toZ(sc(78)) }) }),
    }),
    Object.freeze({
      id: 'treetop_guiding_beacon_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(sc(116)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(sc(56)), z: toZ(sc(122)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F2_M, z: toZ(sc(114)) }) }),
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
      at: Object.freeze([toX(CX), toY(sc(64)), toZ(sc(126))]),
    }),
    Object.freeze({
      id: 'ranger_archery_workbench',
      kind: 'station',
      domain: 'fletching',
      socket: 'ranger_archery_workbench_socket',
      at: Object.freeze([toX(sc(90)), F1_M, toZ(sc(70))]),
    }),
    Object.freeze({
      id: 'lookout_patrol_map_table',
      kind: 'clue',
      socket: 'lookout_patrol_map_table_socket',
      at: Object.freeze([toX(sc(82)), toY(sc(50)), toZ(sc(66))]),
    }),
    Object.freeze({
      id: 'treetop_guiding_beacon',
      kind: 'light',
      socket: 'treetop_guiding_beacon_socket',
      at: Object.freeze([toX(CX), toY(sc(56)), toZ(sc(122))]),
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

function q2Weather(paintFn, maxY = H) {
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const hex = paintFn(qx, qy, qz);
    const band = Math.min(1, Math.max(0, qy / maxY));
    const lift = 0.94 + band * 0.12 + (((qx + qz) >> 3) & 1) * 0.025;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * lift)));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * (lift + (band < 0.18 ? 0.02 : 0)))));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift - 0.01))));
    return (r << 16) | (g << 8) | b;
  };
}

const P_BOULDER_DK = q2Weather(paint('ashlar', PAL.boulderDark));
const P_BOULDER_LT = q2Weather(paint('ashlar', PAL.boulderLight));
const P_MOSS = q2Weather(paint('ashlar', PAL.mossDark));
const P_BARK_DK = q2Weather(paint('timber', PAL.barkDark));
const P_BARK_MID = q2Weather(paint('timber', PAL.barkMid));
const P_HONEY_CEDAR = q2Weather(paint('timber', PAL.honeyCedar));
const P_CEDAR_WARM = q2Weather(paint('timber', PAL.cedarWarm));
const P_RATTAN_LT = q2Weather(paint('plaster', PAL.rattanLight));
const P_RATTAN_WARM = q2Weather(paint('plaster', PAL.rattanWarm));
const P_FLOOR_A = q2Weather(paint('timber', PAL.floorA));
const P_FLOOR_B = q2Weather(paint('timber', PAL.floorB));
const P_SHINGLE_BARK = q2Weather(paint('tile', PAL.shingleBark));
const P_SHINGLE_MOSS = q2Weather(paint('tile', PAL.shingleMoss));
const P_SHINGLE_CAP = q2Weather(paint('tile', PAL.shingleCap));
const P_IRON = paint('metal', PAL.iron);
const P_BRASS = paint('metal', PAL.brass);
const P_BRASS_BRIGHT = paint('metal', PAL.brassBright);

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
  const c = typeof color === 'function' ? color(x, y, z) : color;
  g.set(x, y, z, c, mat);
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
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 6);
  const bz = Math.floor(z / 8);
  return ((bx + by + bz) & 1) === 0 ? P_BOULDER_DK(x, y, z) : P_BOULDER_LT(x, y, z);
}

function barkTone(x, y, z) {
  const stripe = (Math.floor(x / 4) + Math.floor(z / 4)) & 1;
  return stripe === 0 ? P_BARK_DK(x, y, z) : P_BARK_MID(x, y, z);
}

function rattanTone(x, y, z) {
  const weave = (Math.floor(x / 6) + Math.floor(y / 4) + Math.floor(z / 6)) & 1;
  return weave === 0 ? P_RATTAN_LT(x, y, z) : P_RATTAN_WARM(x, y, z);
}

function floorPlankTone(x, y, z) {
  const plank = Math.floor(x / 6) & 1;
  return plank === 0 ? P_FLOOR_A(x, y, z) : P_FLOOR_B(x, y, z);
}

function shingleTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 6);
  const bz = Math.floor(z / 8);
  if ((bx + by + bz) % 4 === 0) return P_SHINGLE_MOSS(x, y, z);
  return ((bx + bz) & 1) === 0 ? P_SHINGLE_BARK(x, y, z) : P_SHINGLE_CAP(x, y, z);
}

function buildGroundLodgeAndTrunks(g, isLod1) {
  const stoneFn = isLod1 ? PAL.boulderDark : boulderTone;
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const rattanFn = isLod1 ? PAL.rattanLight : rattanTone;
  const floorFn = isLod1 ? PAL.floorA : floorPlankTone;
  const honeyFn = isLod1 ? PAL.honeyCedar : P_HONEY_CEDAR;
  const cedarFn = isLod1 ? PAL.cedarWarm : P_CEDAR_WARM;

  // Grounded mossy stone plinth & front entry stone steps (y = 0..2)
  fillBox(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 2, PLAN_D + 5, stoneFn);
  fillBox(g, sc(52), 0, PLAN_D + 1, sc(88), 1, PLAN_D + sc(12), P_BOULDER_LT);
  fillBox(g, sc(58), 2, PLAN_D + 1, sc(82), 2, PLAN_D + sc(6), P_FLOOR_B);

  // Woodland corner boulders gripping the four tree-trunk buttresses (y = 0..12)
  const trunkCorners = [
    [PLAN_A - 1, PLAN_C - 1],
    [PLAN_B + 1, PLAN_C - 1],
    [PLAN_A - 1, PLAN_D + 1],
    [PLAN_B + 1, PLAN_D + 1],
  ];
  for (const [tx, tz] of trunkCorners) {
    fillBox(g, tx - 6, 0, tz - 6, tx + 6, 8, tz + 6, stoneFn);
    fillBox(g, tx - 5, 9, tz - 5, tx + 5, 11, tz + 5, P_MOSS);
    // Ancient tree-trunk corner buttress column rising continuously from y = 0 up to 2F gallery
    fillBox(g, tx - 4, 0, tz - 4, tx + 4, PLATE - 1, tz + 4, barkFn);
  }

  // Main 1F woven-rattan and honey-cedar walls (y = FLOOR1_TOP..FLOOR2_SLAB_Y0-1)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, rattanFn);

  // ArchitecturalRelief stepped piers & arched entrance surround on all 4 facades
  const stampS = wallFrame(g, 'front', PLAN_D);
  const stampN = wallFrame(g, 'rear', PLAN_C);
  const stampW = wallFrame(g, 'left', PLAN_A);
  const stampE = wallFrame(g, 'right', PLAN_B);

  for (const px of [PLAN_A + 18, PLAN_B - 18]) {
    steppedPier(stampS, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: barkFn, trim: honeyFn });
    steppedPier(stampN, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: barkFn, trim: honeyFn });
  }
  for (const pz of [PLAN_C + 18, PLAN_D - 18]) {
    steppedPier(stampW, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: barkFn, trim: honeyFn });
    steppedPier(stampE, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 2, half: 3, stone: barkFn, trim: honeyFn });
  }

  // Heavy honey-cedar timber framing posts and sill/header beams on 1F exterior
  for (const ry of [FLOOR1_TOP, sc(14), sc(28), FLOOR2_SLAB_Y0 - 3]) {
    fillBox(g, PLAN_A - 1, ry, PLAN_C - 1, PLAN_B + 1, ry + 2, PLAN_C + 1, honeyFn);
    fillBox(g, PLAN_A - 1, ry, PLAN_D - 1, PLAN_B + 1, ry + 2, PLAN_D + 1, honeyFn);
    fillBox(g, PLAN_A - 1, ry, PLAN_C - 1, PLAN_A + 1, ry + 2, PLAN_D + 1, honeyFn);
    fillBox(g, PLAN_B - 1, ry, PLAN_C - 1, PLAN_B + 1, ry + 2, PLAN_D + 1, honeyFn);
  }

  // Angled timber knee-braces supporting 2F cantilevered wrap-around gallery
  const braceOffsets = [PLAN_A + sc(16), CX - 2, PLAN_B - sc(18)];
  for (const bo of braceOffsets) {
    for (let s = 0; s < 11; s++) {
      fillBox(g, bo, FLOOR2_SLAB_Y0 - 11 + s, PLAN_C - 1 - s, bo + 3, FLOOR2_SLAB_Y0 - 9 + s, PLAN_C - s, barkFn);
      fillBox(g, bo, FLOOR2_SLAB_Y0 - 11 + s, PLAN_D + s, bo + 3, FLOOR2_SLAB_Y0 - 9 + s, PLAN_D + 1 + s, barkFn);
      fillBox(g, PLAN_A - 1 - s, FLOOR2_SLAB_Y0 - 11 + s, bo, PLAN_A - s, FLOOR2_SLAB_Y0 - 9 + s, bo + 3, barkFn);
      fillBox(g, PLAN_B + s, FLOOR2_SLAB_Y0 - 11 + s, bo, PLAN_B + 1 + s, FLOOR2_SLAB_Y0 - 9 + s, bo + 3, barkFn);
    }
  }

  // Hollow out 1F interior & lay cedar plank floor (y = 2)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, floorFn);

  // South arched ranger entrance: ArchitecturalRelief archRing + clearBox true excavation (zero glass!)
  fillBox(g, sc(59), FLOOR1_TOP, PLAN_D - WALL_T, sc(81), sc(33), PLAN_D + 1, barkFn);
  archRing(stampS, {
    center: CX,
    spring: sc(24),
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: honeyFn,
    joint: barkFn,
    key: P_BRASS,
  });
  g.clearBox(sc(61), FLOOR1_TOP, PLAN_D - WALL_T - 2, sc(79), sc(27), PLAN_D + 4);
  for (let y = sc(28); y <= sc(31); y++) {
    const inset = Math.round(((y - sc(27)) * 2));
    g.clearBox(sc(61) + inset, y, PLAN_D - WALL_T - 2, sc(79) - inset, y, PLAN_D + 4);
  }
  fillBox(g, sc(61), 2, PLAN_D - WALL_T, sc(79), 2, PLAN_D, P_FLOOR_B);

  // Guiding treetop entry lantern posts flanking South steps (seated on connected stone apron)
  for (const lx of [sc(54), sc(86)]) {
    fillBox(g, lx - 1, 1, PLAN_D + sc(9), lx + 1, sc(20), PLAN_D + sc(11), barkFn);
    fillBox(g, lx - 1, sc(21), PLAN_D + sc(9), lx + 1, sc(24), PLAN_D + sc(11), PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 2, sc(25), PLAN_D + sc(8), lx + 2, sc(26), PLAN_D + sc(12), P_SHINGLE_BARK);
  }

  // Recessed 1F observation windows with timber mullions & stone/wood sills (West, North, East)
  g.clearBox(PLAN_A, sc(15), sc(62), PLAN_A + WALL_T - 1, sc(25), sc(76));
  fillBox(g, PLAN_A - 2, sc(14), sc(61), PLAN_A + WALL_T - 1, sc(14) + 1, sc(77), honeyFn);
  fillBox(g, PLAN_A - 2, sc(26), sc(61), PLAN_A + WALL_T - 1, sc(27), sc(77), barkFn);
  fillBox(g, PLAN_A + 1, sc(15), sc(69), PLAN_A + 2, sc(25), sc(69), barkFn);

  g.clearBox(sc(72), sc(15), PLAN_C, sc(86), sc(25), PLAN_C + WALL_T - 1);
  fillBox(g, sc(71), sc(14), PLAN_C - 2, sc(87), sc(14) + 1, PLAN_C + WALL_T - 1, honeyFn);
  fillBox(g, sc(71), sc(26), PLAN_C - 2, sc(87), sc(27), PLAN_C + WALL_T - 1, barkFn);
  fillBox(g, sc(79), sc(15), PLAN_C + 1, sc(79), sc(25), PLAN_C + 2, barkFn);

  g.clearBox(PLAN_B - WALL_T + 1, sc(15), sc(58), PLAN_B, sc(25), sc(72));
  fillBox(g, PLAN_B - WALL_T + 1, sc(14), sc(57), PLAN_B + 2, sc(14) + 1, sc(73), honeyFn);
  fillBox(g, PLAN_B - WALL_T + 1, sc(26), sc(57), PLAN_B + 2, sc(27), sc(73), barkFn);
  fillBox(g, PLAN_B - 2, sc(15), sc(65), PLAN_B - 1, sc(25), sc(65), barkFn);

  if (isLod1) return;

  // 1F Ranger Archery & Patrol Gear Room furnishings
  fillBox(g, sc(82), FLOOR1_TOP, sc(62), sc(84), sc(10), sc(70), barkFn);
  fillBox(g, sc(96), FLOOR1_TOP, sc(62), sc(98), sc(10), sc(70), barkFn);
  fillBox(g, sc(81), sc(11), sc(61), sc(99), sc(12), sc(71), honeyFn);
  fillBox(g, sc(85), sc(13), sc(64), sc(92), sc(13), sc(66), cedarFn);
  fillBox(g, sc(93), sc(13), sc(64), sc(96), sc(14), sc(68), PAL.featherRed);

  // Bow & quiver rack along North wall
  fillBox(g, sc(74), FLOOR1_TOP, sc(33), sc(94), sc(4), sc(37), barkFn);
  fillBox(g, sc(74), FLOOR1_TOP, sc(33), sc(75), sc(20), sc(34), barkFn);
  fillBox(g, sc(93), FLOOR1_TOP, sc(33), sc(94), sc(20), sc(34), barkFn);
  fillBox(g, sc(74), sc(16), sc(33), sc(94), sc(17), sc(34), honeyFn);
  for (const bx of [sc(78), sc(84), sc(90)]) {
    fillBox(g, bx, sc(5), sc(35), bx + 1, sc(19), sc(36), cedarFn);
    fillBox(g, bx, sc(18), sc(35), bx + 1, sc(20), sc(36), PAL.featherRed);
  }

  // Interior warm wall lantern touching inner East wall (x = PLAN_B - WALL_T)
  const inE = PLAN_B - WALL_T;
  fillBox(g, inE - 1, sc(23), sc(82), inE, sc(24), sc(84), P_IRON, MAT_METAL);
  fillBox(g, inE - 2, sc(25), sc(82), inE, sc(27), sc(84), PAL.lampGlow, MAT_LAMP);
  fillBox(g, inE - 2, sc(28), sc(82), inE, sc(28), sc(84), P_BRASS, MAT_METAL);
}

function buildSwitchbackStair(g, isLod1) {
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const stepCol = isLod1 ? PAL.honeyCedar : P_FLOOR_A;

  const x0 = 42;
  const z0 = 42;
  const flightW = 17;
  const landingDepth = 15;
  const stepsPerFlight = 24;
  const x1 = x0 + flightW * 2 - 1; // 75
  const f1X0 = x0;
  const f1X1 = x0 + flightW - 1; // 58
  const f2X0 = x0 + flightW; // 59
  const f2X1 = x1; // 75
  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1; // 56
  const midY = FLOOR1_TOP + stepsPerFlight - 1; // 26

  // Mid-landing platform supported by sturdy cedar corner posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 2]) {
    for (const pz of [landZ0, landZ1 - 2]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 2, midY - 3, pz + 2, barkFn);
    }
  }

  // Flight 1 (West outer lane climbing -Z)
  const runStartZ = landZ1 + stepsPerFlight * 2; // 104
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = FLOOR1_TOP + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, stepCol);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 18, f1X0 + 2, FLOOR1_TOP + 13, landZ1 + 20, barkFn);
  fillBox(g, f1X1 - 2, FLOOR1_TOP, landZ1 + 18, f1X1, FLOOR1_TOP + 13, landZ1 + 20, barkFn);

  // Flight 2 (Inner lane climbing +Z flush onto 2F floor at z = 105)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s; // 27..50
    const sz0 = landZ1 + 1 + s * 2; // 57..103
    const sz1 = sz0 + 1; // 58..104
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 26, f2X0 + 2, midY + 10, landZ1 + 28, barkFn);
  fillBox(g, f2X1 - 2, FLOOR1_TOP, landZ1 + 26, f2X1, midY + 10, landZ1 + 28, barkFn);
}

function buildUpperLookoutGalleryAndRoof(g, isLod1) {
  const barkFn = isLod1 ? PAL.barkDark : barkTone;
  const rattanFn = isLod1 ? PAL.rattanLight : rattanTone;
  const floorFn = isLod1 ? PAL.floorA : floorPlankTone;
  const roofFn = isLod1 ? () => PAL.shingleBark : shingleTone;
  const honeyFn = isLod1 ? PAL.honeyCedar : P_HONEY_CEDAR;
  const cedarFn = isLod1 ? PAL.cedarWarm : P_CEDAR_WARM;

  // 2F Cantilevered Wrap-Around Lookout Gallery Deck (y = 49..50)
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_D, floorFn);
  // Projecting South Scout Launch Deck
  fillBox(g, sc(56), FLOOR2_SLAB_Y0, GAL_D + 1, sc(84), FLOOR2_SLAB_Y1, sc(128), floorFn);
  // Outer cedar rim beam around gallery
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_C + 2, barkFn);
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_D - 2, GAL_B, FLOOR2_SLAB_Y1, GAL_D, barkFn);
  fillBox(g, GAL_A, FLOOR2_SLAB_Y0, GAL_C, GAL_A + 2, FLOOR2_SLAB_Y1, GAL_D, barkFn);
  fillBox(g, GAL_B - 2, FLOOR2_SLAB_Y0, GAL_C, GAL_B, FLOOR2_SLAB_Y1, GAL_D, barkFn);

  // Clear NW stairwell opening in 2F slab (x = 42..75, z = 42..104)
  g.clearBox(42, FLOOR2_SLAB_Y0, 42, 75, FLOOR2_SLAB_Y1, 104);

  // Gallery perimeter cedar balustrade & corner/mid timber posts up to eave
  const railY0 = sc(48);
  const railY1 = sc(50);
  fillBox(g, GAL_A, railY0, GAL_C, GAL_B, railY1, GAL_C + 2, honeyFn);
  fillBox(g, GAL_A, railY0, GAL_D - 2, sc(56), railY1, GAL_D, honeyFn);
  fillBox(g, sc(84), railY0, GAL_D - 2, GAL_B, railY1, GAL_D, honeyFn);
  fillBox(g, GAL_A, railY0, GAL_C, GAL_A + 2, railY1, GAL_D, honeyFn);
  fillBox(g, GAL_B - 2, railY0, GAL_C, GAL_B, railY1, GAL_D, honeyFn);

  const galPosts = [GAL_A, GAL_A + sc(26), CX - 2, GAL_B - sc(28), GAL_B - 3];
  for (const gp of galPosts) {
    fillBox(g, gp, FLOOR2_TOP, GAL_C, gp + 3, PLATE - 1, GAL_C + 3, barkFn);
    fillBox(g, gp, FLOOR2_TOP, GAL_D - 3, gp + 3, PLATE - 1, GAL_D, barkFn);
    fillBox(g, GAL_A, FLOOR2_TOP, gp, GAL_A + 3, PLATE - 1, gp + 3, barkFn);
    fillBox(g, GAL_B - 3, FLOOR2_TOP, gp, GAL_B, PLATE - 1, gp + 3, barkFn);
  }
  // Baluster pickets along gallery perimeter
  for (let b = GAL_A + 8; b <= GAL_B - 8; b += 8) {
    fillBox(g, b, FLOOR2_TOP, GAL_C, b + 1, railY0 - 1, GAL_C + 1, cedarFn);
    if (b < sc(56) || b > sc(84)) fillBox(g, b, FLOOR2_TOP, GAL_D - 1, b + 1, railY0 - 1, GAL_D, cedarFn);
    fillBox(g, GAL_A, FLOOR2_TOP, b, GAL_A + 1, railY0 - 1, b + 1, cedarFn);
    fillBox(g, GAL_B - 1, FLOOR2_TOP, b, GAL_B, railY0 - 1, b + 1, cedarFn);
  }

  // South Scout Launch Deck side railings, overhead zipline gantry & rotating brass pulley
  fillBox(g, sc(56), FLOOR2_TOP, GAL_D, sc(58), sc(70), GAL_D + 3, barkFn);
  fillBox(g, sc(82), FLOOR2_TOP, GAL_D, sc(84), sc(70), GAL_D + 3, barkFn);
  fillBox(g, sc(56), FLOOR2_TOP, sc(126), sc(58), sc(70), sc(128), barkFn);
  fillBox(g, sc(82), FLOOR2_TOP, sc(126), sc(84), sc(70), sc(128), barkFn);
  fillBox(g, sc(56), railY0, GAL_D, sc(57), railY1, sc(128), honeyFn);
  fillBox(g, sc(83), railY0, GAL_D, sc(84), railY1, sc(128), honeyFn);
  // Overhead zipline timber crossbar connecting the two launch gantry posts
  fillBox(g, sc(56), sc(68), sc(125), sc(84), sc(70), sc(127), barkFn);
  fillBox(g, sc(56), sc(68), GAL_D, sc(58), sc(70), sc(127), barkFn);
  fillBox(g, sc(82), sc(68), GAL_D, sc(84), sc(70), sc(127), barkFn);
  // Rotating Gilded-Brass Scout Zipline Pulley (MAT_PULLEY -> dedicated child mesh!)
  const pulY = sc(64);
  const pulZ = sc(126);
  fillBox(g, CX - 2, sc(66), pulZ - 1, CX + 2, sc(68), pulZ + 1, P_IRON, MAT_METAL);
  for (let dy = -4; dy <= 4; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 4.1) {
        setVox(g, CX, pulY + dy, pulZ + dz, dist > 3.0 ? P_BRASS_BRIGHT : P_BRASS, MAT_PULLEY);
      }
    }
  }
  fillBox(g, CX - 1, pulY, pulZ, CX + 1, pulY, pulZ, P_BRASS_BRIGHT, MAT_PULLEY);

  // Corner guiding treetop lanterns mounted directly against gallery corner posts
  const galLanterns = [
    [GAL_A + 4, GAL_C + 3],
    [GAL_B - 6, GAL_C + 3],
    [GAL_A + 4, GAL_D - 5],
    [GAL_B - 6, GAL_D - 5],
  ];
  for (const [lx, lz] of galLanterns) {
    fillBox(g, lx, sc(62), lz, lx + 2, sc(63), lz + 2, P_IRON, MAT_METAL);
    fillBox(g, lx, sc(64), lz, lx + 2, sc(67), lz + 2, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx, sc(68), lz, lx + 2, sc(68) + 1, lz + 2, P_BRASS, MAT_METAL);
  }

  // 2F Panoramic Lookout Watchroom enclosure
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, rattanFn);
  g.clearBox(PLAN_A + WALL2_T, FLOOR2_TOP, PLAN_C + WALL2_T, PLAN_B - WALL2_T, PLATE - 1, PLAN_D - WALL2_T);

  // 2F decorative timber belt & eaves cornice
  fillBox(g, PLAN_A - 1, PLATE - 3, PLAN_C - 1, PLAN_B + 1, PLATE - 1, PLAN_C + 1, barkFn);
  fillBox(g, PLAN_A - 1, PLATE - 3, PLAN_D - 1, PLAN_B + 1, PLATE - 1, PLAN_D + 1, barkFn);
  fillBox(g, PLAN_A - 1, PLATE - 3, PLAN_C - 1, PLAN_A + 1, PLATE - 1, PLAN_D + 1, barkFn);
  fillBox(g, PLAN_B - 1, PLATE - 3, PLAN_C - 1, PLAN_B + 1, PLATE - 1, PLAN_D + 1, barkFn);

  // Clear South 2F doorway opening onto wrap-around gallery & Scout Launch Deck (zero glass!)
  g.clearBox(sc(61), FLOOR2_TOP, PLAN_D - WALL2_T - 1, sc(79), sc(68), PLAN_D + 2);
  fillBox(g, sc(59), FLOOR2_TOP, PLAN_D - 2, sc(60), sc(69), PLAN_D + 1, barkFn);
  fillBox(g, sc(80), FLOOR2_TOP, PLAN_D - 2, sc(81), sc(69), PLAN_D + 1, barkFn);
  fillBox(g, sc(59), sc(69), PLAN_D - 2, sc(81), sc(70) + 1, PLAN_D + 1, honeyFn);

  // Wide panoramic 2F observation windows on all 4 walls
  const w2Y0 = sc(51);
  const w2Y1 = sc(64);
  g.clearBox(sc(36), w2Y0, PLAN_D - WALL2_T + 1, sc(52), w2Y1, PLAN_D);
  g.clearBox(sc(88), w2Y0, PLAN_D - WALL2_T + 1, sc(104), w2Y1, PLAN_D);
  g.clearBox(sc(58), w2Y0, PLAN_C, sc(82), w2Y1, PLAN_C + WALL2_T - 1);
  g.clearBox(PLAN_A, w2Y0, sc(58), PLAN_A + WALL2_T - 1, w2Y1, sc(82));
  g.clearBox(PLAN_B - WALL2_T + 1, w2Y0, sc(58), PLAN_B, w2Y1, sc(82));

  // Recessed 2F window sills & mullions
  for (const [x0, x1] of [[sc(36), sc(52)], [sc(88), sc(104)]]) {
    fillBox(g, x0 - 1, w2Y0 - 2, PLAN_D - 2, x1 + 1, w2Y0 - 1, PLAN_D + 1, honeyFn);
    fillBox(g, x0 - 1, w2Y1 + 1, PLAN_D - 2, x1 + 1, w2Y1 + 2, PLAN_D + 1, barkFn);
  }
  fillBox(g, sc(57), w2Y0 - 2, PLAN_C - 1, sc(83), w2Y0 - 1, PLAN_C + 2, honeyFn);
  fillBox(g, PLAN_A - 1, w2Y0 - 2, sc(57), PLAN_A + 2, w2Y0 - 1, sc(83), honeyFn);
  fillBox(g, PLAN_B - 2, w2Y0 - 2, sc(57), PLAN_B + 1, w2Y0 - 1, sc(83), honeyFn);

  if (!isLod1) {
    // Stairwell protective cedar balustrade on 2F (keeping South exit x = 59..75, z = 105 open)
    fillBox(g, 76, FLOOR2_TOP, 42, 77, FLOOR2_TOP + 13, 104, barkFn);
    fillBox(g, 42, FLOOR2_TOP, 105, 58, FLOOR2_TOP + 13, 106, barkFn);
    g.clearBox(76, FLOOR2_TOP + 3, 45, 77, FLOOR2_TOP + 10, 101);
    for (let bz = 49; bz <= 98; bz += 7) {
      fillBox(g, 76, FLOOR2_TOP + 3, bz, 77, FLOOR2_TOP + 10, bz, honeyFn);
    }

    // Central 2F patrol map table
    fillBox(g, sc(76), FLOOR2_TOP, sc(58), sc(77), sc(48), sc(59), barkFn);
    fillBox(g, sc(91), FLOOR2_TOP, sc(58), sc(92), sc(48), sc(59), barkFn);
    fillBox(g, sc(76), FLOOR2_TOP, sc(69), sc(77), sc(48), sc(70), barkFn);
    fillBox(g, sc(91), FLOOR2_TOP, sc(69), sc(92), sc(48), sc(70), barkFn);
    fillBox(g, sc(75), sc(49), sc(57), sc(93), sc(50), sc(71), honeyFn);
    fillBox(g, sc(78), sc(51), sc(60), sc(90), sc(51), sc(68), P_RATTAN_LT);
    fillBox(g, sc(83), sc(52), sc(63), sc(85), sc(53), sc(65), P_BRASS_BRIGHT, MAT_METAL);

    // Interior 2F warm lantern touching inner North wall
    fillBox(g, CX - 1, sc(65), PLAN_C + WALL2_T, CX + 1, sc(66), PLAN_C + WALL2_T + 2, P_IRON, MAT_METAL);
    fillBox(g, CX - 1, sc(67), PLAN_C + WALL2_T, CX + 1, sc(69), PLAN_C + WALL2_T + 2, PAL.lampGlow, MAT_LAMP);
    fillBox(g, CX - 1, sc(70), PLAN_C + WALL2_T, CX + 1, sc(70), PLAN_C + WALL2_T + 2, P_BRASS, MAT_METAL);
  }

  // Swept-Eave Bark-Shingle & Forest-Moss Hipped Roof (y = PLATE..151)
  const roofH = 54;
  for (let dy = 0; dy <= roofH; dy++) {
    const y = PLATE + dy;
    const half = Math.max(18, Math.round(72 - (dy * 54) / roofH));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = 4;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 2) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 2;
        setVox(g, x, y, z, isRidge ? honeyFn : roofFn);
      }
    }
  }

  // Glazed Treetop Observation Cupola & Warm Night Beacon (y = 151..189)
  const cupBase = PLATE + roofH; // 151
  const cupTop = cupBase + 20; // 171
  fillBox(g, CX - 18, cupBase, CZ - 18, CX + 18, cupTop, CZ + 18, barkFn);
  g.clearBox(CX - 14, cupBase + 4, CZ - 18, CX + 14, cupTop - 4, CZ + 18);
  g.clearBox(CX - 18, cupBase + 4, CZ - 14, CX + 18, cupTop - 4, CZ + 14);
  // Central glowing treetop beacon column inside cupola
  fillBox(g, CX - 4, cupBase, CZ - 4, CX + 4, cupBase + 5, CZ + 4, barkFn);
  fillBox(g, CX - 3, cupBase + 6, CZ - 3, CX + 3, cupTop - 5, CZ + 3, PAL.lampGlow, MAT_LAMP);
  fillBox(g, CX - 4, cupTop - 4, CZ - 4, CX + 4, cupTop - 1, CZ + 4, P_BRASS, MAT_METAL);

  // Peaked cupola bark-shingle cap (y = 171..189)
  const capH = 18;
  for (let dy = 0; dy <= capH; dy++) {
    const y = cupTop + dy;
    const half = Math.max(1, Math.round(20 - (dy * 19) / capH));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + 3 || x > x1 - 3 || z < z0 + 3 || z > z1 - 3;
        if (!onEdge && dy > 1) continue;
        setVox(g, x, y, z, roofFn);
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
  addPane(toX(PLAN_A + 2), toY(sc(20)), toZ(sc(69)), +(sc(14) * VS).toFixed(4), +(sc(11) * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(sc(79)), toY(sc(20)), toZ(PLAN_C + 2), +(sc(14) * VS).toFixed(4), +(sc(11) * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(sc(20)), toZ(sc(65)), +(sc(14) * VS).toFixed(4), +(sc(11) * VS).toFixed(4), Math.PI * 0.5);

  // 2F panoramic lookout windows (2x South, 1x North, 1x West, 1x East)
  const f2Y = toY(sc(57.5));
  const f2H = +(sc(13) * VS).toFixed(4);
  addPane(toX(sc(44)), f2Y, toZ(PLAN_D - 1), +(sc(16) * VS).toFixed(4), f2H, 0);
  addPane(toX(sc(96)), f2Y, toZ(PLAN_D - 1), +(sc(16) * VS).toFixed(4), f2H, 0);
  addPane(toX(CX), f2Y, toZ(PLAN_C + 1), +(sc(24) * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(CZ), +(sc(24) * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(CZ), +(sc(24) * VS).toFixed(4), f2H, Math.PI * 0.5);

  // Glazed rooftop cupola windows (4 sides)
  const cupY = toY(161);
  const cupW = +(sc(20) * VS).toFixed(4);
  const cupH = +(sc(10) * VS).toFixed(4);
  addPane(toX(CX), cupY, toZ(CZ + 16), cupW, cupH, 0, 0xfff0c4);
  addPane(toX(CX), cupY, toZ(CZ - 16), cupW, cupH, 0, 0xfff0c4);
  addPane(toX(CX - 16), cupY, toZ(CZ), cupW, cupH, Math.PI * 0.5, 0xfff0c4);
  addPane(toX(CX + 16), cupY, toZ(CZ), cupW, cupH, Math.PI * 0.5, 0xfff0c4);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'catfolk_wind_banner_south_west',
      position: Object.freeze([toX(sc(36)), toY(sc(38)), toZ(GAL_D + 1)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.55,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_south_east',
      position: Object.freeze([toX(sc(104)), toY(sc(38)), toZ(GAL_D + 1)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.55,
      phase: 1.3,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_west',
      position: Object.freeze([toX(GAL_A - 1), toY(sc(38)), toZ(CZ)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.075,
      frequency: 1.65,
      phase: 0.8,
    }),
    Object.freeze({
      name: 'catfolk_wind_banner_east',
      position: Object.freeze([toX(GAL_B + 1), toY(sc(38)), toZ(CZ)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(16) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.075,
      frequency: 1.65,
      phase: 2.1,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,11.875,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.65,"hz":3.7,"floorY":0,"ceiling":10.0938}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
