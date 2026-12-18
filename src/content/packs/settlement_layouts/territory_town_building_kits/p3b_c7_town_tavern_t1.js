/**
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 4 -> U1F15 Variant B In-Place 0.0625m Precision Upgrade:
 * Warm-Timber Country Tavern (Tier 1) (`c7_town_tavern_t1` / 城镇一级原木酒馆)
 *
 * Independent standalone Voxel V3 architecture module (6.25cm micro-voxel grade):
 *  - Grounded Fieldstone Plinth & Rain-Sheltered Front Porch (minY = 0, groundOffsetY = 0):
 *    Fieldstone base (`paint('ashlar', ...)`), timber front porch with oak ale barrels,
 *    striped crimson-and-gold awning (`clothParts`), and cantilevered forged-iron swinging
 *    ale-barrel signboard (`tavern_t1_ale_signboard` driven by `kineticParts` hinge).
 *  - Taproom Hearth Hall & Continuous-Flue West Fireplace: `clearBox`-excavated South main
 *    tavern portal and North kitchen/cellar doorway (zero glass) framed with ArchitecturalRelief
 *    `archRing` voussoirs and `steppedPier` masonry pilasters, monumental West fieldstone hearth
 *    with glowing embers and continuous hollow chimney flue rising past the brick-red clay-shingle
 *    roof, oak taproom bar counter with brass taps & candle lamps, ale larder (12 storage slots),
 *    and communal dining tables.
 *  - Continuous 1:2 Switchback Oak Staircase (`0.1875m -> 3.375m`): Wide switchback oak staircase
 *    climbing smoothly from the 1F taproom via a mid-landing to the 2F traveler guest loft.
 *  - Upper Half-Timbered Guest Loft & Balcony: Jettied warm-cream plaster (`paint('plaster', ...)`)
 *    and dark oak half-timber upper story with forest-green shutters, terracotta flower boxes,
 *    12 warm-amber recessed windows (`glassPanes`), traveler beds, `clearBox`-excavated 2F South
 *    balcony doorway, and warm night porch/bar/hearth lighting.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_tavern_t1';

const VS = 0.0625; // 62.5mm warm-timber country tavern craft (S = 1.28x from 0.08m)
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 190;
const H = 186;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = sc(24); // 31
const PLAN_B = sc(128); // 164
const PLAN_C = sc(20); // 26
const PLAN_D = sc(96); // 123
const PORCH_D = sc(110); // 141
const MID_X = sc(76); // 97
const MID_Z = sc(58); // 74
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = sc(2); // 3 -> 0.1875m fieldstone & oak taproom floor
const FLOOR2_SLAB_Y0 = sc(40); // 51
const FLOOR2_SLAB_Y1 = sc(41); // 52
const FLOOR2_TOP = sc(42); // 54 -> 3.375m 2F traveler guest corridor & loft
const PLATE = sc(80); // 102 -> 6.375m roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SIGN = 'tavern_t1_ale_signboard';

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
  d: PORCH_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '城镇一级原木酒馆',
  nameEn: 'Warm-Timber Country Tavern (Tier 1)',
  districtId: 'territory_town_hospitality_tavern',
  buildingRole: 'territory_tavern_t1',
  tier: 1,
  paletteKey: 'tavern_warm_timber_amber_brick',
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PORCH_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(sc(23) * VS).toFixed(4),
  doorH: +(sc(30) * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PORCH_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_tavern_main_portal',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(23) * VS).toFixed(4),
      clearHeightM: +(sc(30) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_tavern_kitchen_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_guest_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'taproom_to_guest_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(sc(38)), y: F1_M, z: toZ(sc(82)) }),
      end: Object.freeze({ x: toX(sc(50)), y: F2_M, z: toZ(sc(82)) }),
      widthM: +(sc(12) * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_hearth_taproom_1f',
      name: '一层壁炉吧台饮酒大厅',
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
      id: 'front_rain_porch_entry_1f',
      name: '南向遮雨木构门廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(sc(46)), y: F1_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(sc(106)), y: toY(FLOOR2_SLAB_Y0), z: toZ(PORCH_D) }),
      }),
    }),
    Object.freeze({
      id: 'traveller_guest_loft_2f',
      name: '二层旅人客房阁楼与走廊',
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
      id: 'upper_porch_balcony_2f',
      name: '二层木栏观景阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(sc(54)), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(sc(98)), y: PLATE_M, z: toZ(sc(106)) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'tavern_taproom_bar_counter', role: 'counter', floor: 0, x: toX(sc(100)), y: F1_M, z: toZ(sc(38)) }),
    Object.freeze({ id: 'west_stone_hearth', role: 'hearth', floor: 0, x: toX(sc(26)), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_ale_keg_larder', role: 'storage', floor: 0, x: toX(sc(118)), y: F1_M, z: toZ(sc(34)) }),
    Object.freeze({ id: 'upper_traveler_bed_east', role: 'bed', floor: 1, x: toX(sc(108)), y: F2_M, z: toZ(sc(42)) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(sc(112)), toY(sc(34)), toZ(sc(106))]),
    amplitude: 0.16,
    speed: 1.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tavern_south_main_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PORCH_D + 5) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 10) }) }),
    }),
    Object.freeze({
      id: 'tavern_north_kitchen_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 10) }) }),
    }),
    Object.freeze({
      id: 'tavern_ale_signboard_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(112)), y: F1_M, z: toZ(sc(112)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(112)), y: toY(sc(28)), z: toZ(sc(106)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(112)), y: F1_M, z: toZ(sc(114)) }) }),
    }),
    Object.freeze({
      id: 'tavern_taproom_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(100)), y: F1_M, z: toZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(100)), y: F1_M, z: toZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(100)), y: F1_M, z: toZ(sc(50)) }) }),
    }),
    Object.freeze({
      id: 'tavern_ale_larder_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(114)), y: F1_M, z: toZ(sc(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(118)), y: F1_M, z: toZ(sc(36)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(112)), y: F1_M, z: toZ(sc(46)) }) }),
    }),
    Object.freeze({
      id: 'tavern_guest_bed_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(98)), y: F2_M, z: toZ(sc(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(106)), y: F2_M, z: toZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(96)), y: F2_M, z: toZ(sc(44)) }) }),
    }),
    Object.freeze({
      id: 'tavern_porch_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(60)), y: F1_M, z: toZ(PORCH_D) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(60)), y: toY(sc(26)), z: toZ(PORCH_D - 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(60)), y: F1_M, z: toZ(PORCH_D + 3) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tavern_south_main_door',
      kind: 'door',
      socket: 'tavern_south_main_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'tavern_north_kitchen_door',
      kind: 'door',
      socket: 'tavern_north_kitchen_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'tavern_ale_signboard',
      kind: 'control',
      socket: 'tavern_ale_signboard_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(sc(112)), toY(sc(28)), toZ(sc(106))]),
    }),
    Object.freeze({
      id: 'tavern_taproom_counter',
      kind: 'counter',
      socket: 'tavern_taproom_counter_socket',
      at: Object.freeze([toX(sc(100)), F1_M, toZ(sc(42))]),
    }),
    Object.freeze({
      id: 'tavern_ale_larder',
      kind: 'storage',
      socket: 'tavern_ale_larder_socket',
      accepts: Object.freeze(['food', 'drink', 'ingredient', 'supply']),
      slots: 12,
      at: Object.freeze([toX(sc(118)), F1_M, toZ(sc(36))]),
    }),
    Object.freeze({
      id: 'tavern_guest_bed',
      kind: 'rest',
      socket: 'tavern_guest_bed_socket',
      at: Object.freeze([toX(sc(106)), F2_M, toZ(sc(42))]),
    }),
    Object.freeze({
      id: 'tavern_porch_lanterns',
      kind: 'light',
      socket: 'tavern_porch_lanterns_socket',
      at: Object.freeze([toX(sc(60)), toY(sc(26)), toZ(PORCH_D - 3)]),
    }),
  ]),
});

// Warm Country Tavern Palette (fieldstone, cream plaster, aged oak, brick-red clay shingle, forest shutters, amber glow)
const PAL = Object.freeze({
  plinthDark: 0x57524b,
  plinthMid: 0x6f685f,
  stoneMain: 0x867e72,
  stoneLight: 0x9e9587,
  stoneTrim: 0xb1a898,
  plasterBase: 0xe3d6bd,
  plasterWarm: 0xd5c6a8,
  timberDark: 0x452d1d,
  timberMid: 0x66442a,
  timberLight: 0x875d3b,
  plankA: 0x7c5737,
  plankB: 0x6c4a2e,
  shingleA: 0x7d3b2b,
  shingleB: 0x693022,
  shingleC: 0x8c4632,
  shingleRidge: 0x4d2217,
  shutterGreen: 0x3b5941,
  flowerBox: 0x8f4c32,
  foliage: 0x4b7438,
  blossom: 0xd47d3e,
  ironDark: 0x2c2f34,
  brassGold: 0xc29346,
  amberGlow: 0xffc668,
  hearthEmber: 0xe86b2c,
  clothCrimson: 0x98302a,
  clothCream: 0xe4d5b2,
  clothGold: 0xc89a42,
});

// 6.25cm Surface-Craft Paint Brushes (VoxelV3SurfaceCraft.paint)
const BRUSH = Object.freeze({
  plinthDark: paint('ashlar', PAL.plinthDark),
  plinthMid: paint('ashlar', PAL.plinthMid),
  stoneMain: paint('ashlar', PAL.stoneMain),
  stoneLight: paint('ashlar', PAL.stoneLight),
  stoneTrim: paint('ashlar', PAL.stoneTrim),
  plasterBase: paint('plaster', PAL.plasterBase),
  plasterWarm: paint('plaster', PAL.plasterWarm),
  timberDark: paint('timber', PAL.timberDark),
  timberMid: paint('timber', PAL.timberMid),
  timberLight: paint('timber', PAL.timberLight),
  plankA: paint('timber', PAL.plankA),
  plankB: paint('timber', PAL.plankB),
  shingleA: paint('tile', PAL.shingleA),
  shingleB: paint('tile', PAL.shingleB),
  shingleC: paint('tile', PAL.shingleC),
  shingleRidge: paint('tile', PAL.shingleRidge),
  shutterGreen: paint('timber', PAL.shutterGreen),
  flowerBox: paint('ashlar', PAL.flowerBox),
  foliage: paint('plaster', PAL.foliage),
  blossom: paint('plaster', PAL.blossom),
  ironDark: paint('metal', PAL.ironDark),
  brassGold: paint('metal', PAL.brassGold),
  amberGlow: paint('glaze', PAL.amberGlow),
  hearthEmber: paint('glaze', PAL.hearthEmber),
  clothCrimson: paint('silk', PAL.clothCrimson),
  clothCream: paint('silk', PAL.clothCream),
});

function stoneTone(x, y, z) {
  const h = (((x / 8) | 0) + ((y / 5) | 0) + ((z / 8) | 0)) % 3;
  if (h === 0) return BRUSH.plinthMid(x, y, z);
  if (h === 1) return BRUSH.stoneMain(x, y, z);
  return BRUSH.stoneLight(x, y, z);
}

function plasterTone(x, y, z) {
  return ((((x / 10) | 0) + ((y / 8) | 0) + ((z / 10) | 0)) % 3) === 0
    ? BRUSH.plasterWarm(x, y, z)
    : BRUSH.plasterBase(x, y, z);
}

function plankTone(x, y, z) {
  return ((((x / 8) | 0) + ((z / 5) | 0)) & 1) === 0
    ? BRUSH.plankA(x, y, z)
    : BRUSH.plankB(x, y, z);
}

function shingleTone(x, y, z) {
  const h = (((x / 8) | 0) + ((y / 3) | 0)) % 3;
  if (h === 0) return BRUSH.shingleA(x, y, z);
  if (h === 1) return BRUSH.shingleB(x, y, z);
  return BRUSH.shingleC(x, y, z);
}

function makeReliefFrame(g, face, plane, defaultKey = undefined) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultKey) => {
    raw(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function addOakBarrel(g, cx, y0, cz) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 9, cz + 3, BRUSH.timberMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 7, cz + 3, BRUSH.timberLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 7, cz + 4, BRUSH.timberLight);
  g.box(cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 3, cz + 4, BRUSH.ironDark, MAT_METAL);
  g.box(cx - 4, y0 + 6, cz - 4, cx + 4, y0 + 7, cz + 4, BRUSH.ironDark, MAT_METAL);
}

/**
 * 1. Grounded Fieldstone Plinth, 1F Taproom Hall, Front Rain Porch & Swinging Ale Signboard.
 */
function buildTaproomAndPorch(g, isLod1) {
  // Grounded fieldstone foundation apron (`y = 0..2`, minY = 0)
  g.box(PLAN_A - sc(8), 0, PLAN_C - sc(4), PLAN_B + sc(4), 0, PORCH_D + sc(6), BRUSH.plinthDark);
  g.box(PLAN_A - sc(6), 1, PLAN_C - sc(2), PLAN_B + sc(2), FLOOR1_TOP - 1, PORCH_D + sc(4), stoneTone);
  // Inner warm oak plank taproom floor (`y = 1..FLOOR1_TOP-1`)
  g.box(PLAN_A + WALL_T, FLOOR1_TOP - 1, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR1_TOP - 1, PLAN_D - WALL_T, plankTone);

  // 1F Perimeter Walls (`y = FLOOR1_TOP .. FLOOR2_SLAB_Y0-1`): fieldstone dado + warm cream plaster upper
  const dadoY = sc(14); // 18
  const trimY = sc(16); // 20
  g.box(PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, dadoY, PLAN_D, stoneTone);
  g.box(PLAN_A, dadoY + 1, PLAN_D - WALL_T + 1, PLAN_B, trimY, PLAN_D, BRUSH.stoneTrim);
  g.box(PLAN_A, trimY + 1, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, dadoY, PLAN_C + WALL_T - 1, stoneTone);
  g.box(PLAN_A, dadoY + 1, PLAN_C, PLAN_B, trimY, PLAN_C + WALL_T - 1, BRUSH.stoneTrim);
  g.box(PLAN_A, trimY + 1, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);

  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, dadoY, PLAN_D, stoneTone);
  g.box(PLAN_A, dadoY + 1, PLAN_C, PLAN_A + WALL_T - 1, trimY, PLAN_D, BRUSH.stoneTrim);
  g.box(PLAN_A, trimY + 1, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, dadoY, PLAN_D, stoneTone);
  g.box(PLAN_B - WALL_T + 1, dadoY + 1, PLAN_C, PLAN_B, trimY, PLAN_D, BRUSH.stoneTrim);
  g.box(PLAN_B - WALL_T + 1, trimY + 1, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // ArchitecturalRelief steppedPier fieldstone-and-timber pilasters on all 4 facades (1F)
  const front1F = makeReliefFrame(g, 'front', PLAN_D);
  const rear1F = makeReliefFrame(g, 'rear', PLAN_C);
  const east1F = makeReliefFrame(g, 'right', PLAN_B);
  const west1F = makeReliefFrame(g, 'left', PLAN_A);

  for (const pxRaw of [30, 56, 96, 122]) {
    steppedPier(front1F, {
      center: sc(pxRaw),
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 3,
      half: 2,
      stone: BRUSH.stoneTrim,
      trim: BRUSH.timberDark,
    });
    steppedPier(rear1F, {
      center: sc(pxRaw),
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 3,
      half: 2,
      stone: BRUSH.stoneTrim,
      trim: BRUSH.timberDark,
    });
  }
  for (const pzRaw of [28, 58, 88]) {
    steppedPier(east1F, {
      center: sc(pzRaw),
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 3,
      half: 2,
      stone: BRUSH.stoneTrim,
      trim: BRUSH.timberDark,
    });
  }
  for (const pzRaw of [32, 84]) {
    steppedPier(west1F, {
      center: sc(pzRaw),
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 3,
      half: 2,
      stone: BRUSH.stoneTrim,
      trim: BRUSH.timberDark,
    });
  }

  // Half-timber corner posts & vertical studs on 1F
  for (const txRaw of [24, 46, 62, 90, 106, 126]) {
    const tx = sc(txRaw);
    g.box(tx, trimY + 1, PLAN_C - 1, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_C, BRUSH.timberDark);
    g.box(tx, trimY + 1, PLAN_D, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D + 1, BRUSH.timberDark);
  }
  for (const tzRaw of [20, 38, 76, 94]) {
    const tz = sc(tzRaw);
    g.box(PLAN_A - 1, trimY + 1, tz, PLAN_A, FLOOR2_SLAB_Y0 - 1, tz + 2, BRUSH.timberDark);
    g.box(PLAN_B, trimY + 1, tz, PLAN_B + 1, FLOOR2_SLAB_Y0 - 1, tz + 2, BRUSH.timberDark);
  }

  // Clear South Main Tavern Portal (`width 29v = 1.81m, height 38v = 2.38m`) + ArchitecturalRelief archRing
  const southDoorTop = sc(31); // 40
  g.clearBox(MID_X - sc(11), FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + sc(11), southDoorTop, PLAN_D + 3);
  g.box(MID_X - sc(13), FLOOR1_TOP, PLAN_D - 1, MID_X - sc(11) - 1, southDoorTop + 1, PLAN_D + 2, BRUSH.timberDark);
  g.box(MID_X + sc(11) + 1, FLOOR1_TOP, PLAN_D - 1, MID_X + sc(13), southDoorTop + 1, PLAN_D + 2, BRUSH.timberDark);
  archRing(front1F, {
    center: MID_X,
    spring: southDoorTop - 8,
    radius: sc(11),
    thickness: 3,
    depth: 3,
    stone: BRUSH.stoneTrim,
    joint: BRUSH.timberDark,
    key: BRUSH.brassGold,
  });

  // Clear North Kitchen/Cellar Rear Doorway + ArchitecturalRelief archRing
  const northDoorTop = sc(29); // 37
  g.clearBox(MID_X - sc(8), FLOOR1_TOP, PLAN_C - 3, MID_X + sc(8), northDoorTop, PLAN_C + WALL_T + 2);
  g.box(MID_X - sc(10), FLOOR1_TOP, PLAN_C - 2, MID_X - sc(8) - 1, northDoorTop + 1, PLAN_C + 1, BRUSH.timberDark);
  g.box(MID_X + sc(8) + 1, FLOOR1_TOP, PLAN_C - 2, MID_X + sc(10), northDoorTop + 1, PLAN_C + 1, BRUSH.timberDark);
  archRing(rear1F, {
    center: MID_X,
    spring: northDoorTop - 6,
    radius: sc(8),
    thickness: 3,
    depth: 3,
    stone: BRUSH.stoneTrim,
    joint: BRUSH.timberDark,
    key: BRUSH.timberMid,
  });

  // 1F Recessed Mullioned Windows with forest-green hinged shutters & arched stone hoods
  const winW = sc(9); // 12
  const winY0 = sc(18); // 23
  const winY1 = sc(30); // 38
  for (const wxRaw of [34, 108]) {
    const wx = sc(wxRaw);
    g.clearBox(wx, winY0, PLAN_D - WALL_T - 1, wx + winW, winY1, PLAN_D + 2);
    g.box(wx - 2, winY0 - 2, PLAN_D - 1, wx + winW + 2, winY0 - 1, PLAN_D + 3, BRUSH.stoneTrim);
    archRing(front1F, {
      center: wx + Math.round(winW * 0.5),
      spring: winY1 - 2,
      radius: Math.round(winW * 0.5),
      thickness: 2,
      depth: 2,
      stone: BRUSH.stoneTrim,
      joint: BRUSH.timberDark,
      key: BRUSH.timberMid,
    });
    g.clearBox(wx, winY0, PLAN_C - 2, wx + winW, winY1, PLAN_C + WALL_T + 1);
    g.box(wx - 2, winY0 - 2, PLAN_C - 3, wx + winW + 2, winY0 - 1, PLAN_C + 1, BRUSH.stoneTrim);
    archRing(rear1F, {
      center: wx + Math.round(winW * 0.5),
      spring: winY1 - 2,
      radius: Math.round(winW * 0.5),
      thickness: 2,
      depth: 2,
      stone: BRUSH.stoneTrim,
      joint: BRUSH.timberDark,
      key: BRUSH.timberMid,
    });
    if (!isLod1) {
      g.box(wx - 4, winY0, PLAN_D + 1, wx - 1, winY1, PLAN_D + 2, BRUSH.shutterGreen);
      g.box(wx + winW + 1, winY0, PLAN_D + 1, wx + winW + 4, winY1, PLAN_D + 2, BRUSH.shutterGreen);
      // Fine timber window mullion crossbars
      const wmx = wx + Math.round(winW * 0.5);
      const wmy = Math.round((winY0 + winY1) * 0.5);
      g.box(wmx, winY0, PLAN_D - 2, wmx, winY1, PLAN_D - 2, BRUSH.timberDark);
      g.box(wx, wmy, PLAN_D - 2, wx + winW, wmy, PLAN_D - 2, BRUSH.timberDark);
    }
  }
  for (const wzRaw of [34, 72]) {
    const wz = sc(wzRaw);
    g.clearBox(PLAN_B - WALL_T - 1, winY0, wz, PLAN_B + 2, winY1, wz + winW);
    g.box(PLAN_B - 1, winY0 - 2, wz - 2, PLAN_B + 3, winY0 - 1, wz + winW + 2, BRUSH.stoneTrim);
    archRing(east1F, {
      center: wz + Math.round(winW * 0.5),
      spring: winY1 - 2,
      radius: Math.round(winW * 0.5),
      thickness: 2,
      depth: 2,
      stone: BRUSH.stoneTrim,
      joint: BRUSH.timberDark,
      key: BRUSH.timberMid,
    });
  }

  // Front Rain-Sheltered Timber Porch (`x = sc(46..106), z = PLAN_D..PORCH_D`)
  for (const pxRaw of [46, 62, 90, 106]) {
    const px = sc(pxRaw);
    g.box(px, FLOOR1_TOP, PORCH_D - 3, px + 3, sc(7), PORCH_D, BRUSH.stoneTrim);
    g.box(px, sc(7) + 1, PORCH_D - 3, px + 3, FLOOR2_SLAB_Y0 - 1, PORCH_D, BRUSH.timberDark);
  }
  g.box(sc(46), sc(36), PORCH_D - 3, sc(108), FLOOR2_SLAB_Y0 - 1, PORCH_D, BRUSH.timberDark);
  // Porch side oak ale barrels
  addOakBarrel(g, sc(52), FLOOR1_TOP, PLAN_D + sc(5));
  addOakBarrel(g, sc(100), FLOOR1_TOP, PLAN_D + sc(5));
  // Porch hanging iron lanterns flanking entrance
  for (const lxRaw of [62, 90]) {
    const lx = sc(lxRaw);
    g.box(lx, sc(29), PORCH_D - 5, lx + 3, sc(30) + 1, PORCH_D - 2, BRUSH.ironDark, MAT_METAL);
    g.box(lx, sc(24), PORCH_D - 5, lx + 3, sc(28) + 1, PORCH_D - 2, BRUSH.ironDark, MAT_METAL);
    g.box(lx + 1, sc(25), PORCH_D - 4, lx + 2, sc(27) + 1, PORCH_D - 3, BRUSH.amberGlow, MAT_LAMP);
  }

  // Cantilevered Forged-Iron Swinging Ale-Barrel Tavern Signboard (`MAT_SIGN`, kinetic hinge)
  const signZ = sc(106);
  g.box(sc(108), sc(34), signZ, sc(116), sc(35) + 1, signZ + 2, BRUSH.ironDark, MAT_METAL);
  g.box(sc(111), sc(31), signZ, sc(113), sc(34), signZ + 2, BRUSH.ironDark, MAT_SIGN);
  g.box(sc(109), sc(25), signZ, sc(115), sc(30), signZ + 2, BRUSH.timberLight, MAT_SIGN);
  g.box(sc(110), sc(26), signZ - 1, sc(114), sc(29), signZ + 3, BRUSH.brassGold, MAT_SIGN);

  // 1F Taproom Interior Furnishings (East half, clear of NW stairwell)
  g.box(sc(88), FLOOR1_TOP, sc(36), sc(116), sc(11), sc(42), BRUSH.timberDark);
  g.box(sc(87), sc(12), sc(35), sc(117), sc(13) + 1, sc(43), BRUSH.timberLight);
  g.box(sc(94), sc(14), sc(38), sc(96), sc(17), sc(40), BRUSH.brassGold, MAT_METAL);
  g.box(sc(106), sc(14), sc(38), sc(108), sc(15) + 1, sc(40), BRUSH.brassGold, MAT_METAL);
  g.box(sc(107), sc(16), sc(39), sc(107) + 1, sc(17) + 1, sc(39) + 1, BRUSH.amberGlow, MAT_LAMP);
  // Stacked ale kegs & larder barrels behind bar
  addOakBarrel(g, sc(118), FLOOR1_TOP, sc(30));
  addOakBarrel(g, sc(118), FLOOR1_TOP, sc(50));
  // Cozy taproom communal oak table & benches
  g.box(sc(94), FLOOR1_TOP, sc(66), sc(96), sc(10), sc(72), BRUSH.timberDark);
  g.box(sc(108), FLOOR1_TOP, sc(66), sc(110), sc(10), sc(72), BRUSH.timberDark);
  g.box(sc(92), sc(11), sc(64), sc(112), sc(12) + 1, sc(74), BRUSH.plankA);
  g.box(sc(101), sc(13), sc(68), sc(102) + 1, sc(14) + 1, sc(69) + 1, BRUSH.amberGlow, MAT_LAMP);
  g.box(sc(94), FLOOR1_TOP, sc(60), sc(110), sc(6), sc(62), BRUSH.timberMid);
  g.box(sc(94), FLOOR1_TOP, sc(76), sc(110), sc(6), sc(78), BRUSH.timberMid);
}

/**
 * 2. Monumental West Fieldstone Hearth Fireplace & Continuous Hollow Chimney Flue.
 */
function buildWestHearthAndChimney(g) {
  const cz0 = MID_Z - sc(7);
  const cz1 = MID_Z + sc(7);
  // Lower fieldstone fireplace massif
  g.box(sc(16), FLOOR1_TOP, cz0, PLAN_A, sc(46), cz1, stoneTone);
  g.box(sc(15), FLOOR1_TOP, cz0 - 1, PLAN_A + 2, sc(14), cz1 + 1, BRUSH.plinthMid);
  g.box(sc(15), sc(15), cz0 - 1, PLAN_A + 2, sc(16) + 1, cz1 + 1, BRUSH.stoneTrim);
  // Tapered upper stone chimney stack rising cleanly past roof (`y = sc(47)..sc(131)`)
  g.box(sc(17), sc(47), cz0 + 3, PLAN_A - 1, sc(128), cz1 - 3, stoneTone);
  g.box(sc(16), sc(129), cz0 + 1, PLAN_A, sc(131), cz1 - 1, BRUSH.stoneTrim);
  // Continuous hollow smoke flue
  g.clearBox(sc(19), sc(6), MID_Z - 3, sc(21), sc(132), MID_Z + 3);
  // 1F Taproom fireplace firebox arch opening East
  g.clearBox(sc(20), FLOOR1_TOP + 1, MID_Z - 4, PLAN_A + 4, sc(14), MID_Z + 4);
  // Glowing hearth fire embers
  g.box(sc(19), FLOOR1_TOP + 1, MID_Z - 3, sc(22), FLOOR1_TOP + 3, MID_Z + 3, BRUSH.hearthEmber, MAT_LAMP);
}

/**
 * 3. Jettied 2F Half-Timbered Guest Loft, South Balcony & Brick-Red Clay-Shingle Roof.
 */
function buildUpperGuestLoftAndRoof(g, isLod1) {
  // Floor 2 oak deck, slightly jettied on North/East/South + upper porch balcony
  g.box(PLAN_A - 2, FLOOR2_SLAB_Y0, PLAN_C - 2, PLAN_B + 2, FLOOR2_SLAB_Y1, PLAN_D + 2, plankTone);
  g.box(sc(54), FLOOR2_SLAB_Y0, PLAN_D, sc(98), FLOOR2_SLAB_Y1, sc(106), plankTone);
  // Carved oak jetty corbels supporting 2F overhang
  for (const cxRaw of [32, 54, 98, 120]) {
    const cx = sc(cxRaw);
    g.box(cx, sc(37), PLAN_D + 1, cx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D + 3, BRUSH.timberDark);
    g.box(cx, sc(37), PLAN_C - 3, cx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_C - 1, BRUSH.timberDark);
  }

  // 2F Warm-Cream Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2_TOP .. PLATE-1`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Horizontal mid-rail & vertical half-timber studs on 2F
  const midRailY = sc(58);
  g.box(PLAN_A - 1, midRailY, PLAN_C - 1, PLAN_B + 1, midRailY + 2, PLAN_C, BRUSH.timberDark);
  g.box(PLAN_A - 1, midRailY, PLAN_D, PLAN_B + 1, midRailY + 2, PLAN_D + 1, BRUSH.timberDark);
  g.box(PLAN_A - 1, midRailY, PLAN_C, PLAN_A, midRailY + 2, PLAN_D, BRUSH.timberDark);
  g.box(PLAN_B, midRailY, PLAN_C, PLAN_B + 1, midRailY + 2, PLAN_D, BRUSH.timberDark);
  for (const txRaw of [24, 46, 62, 90, 106, 126]) {
    const tx = sc(txRaw);
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, BRUSH.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, BRUSH.timberDark);
  }

  // Clear 2F South Balcony Doorway + ArchitecturalRelief archRing
  const balDoorTop = sc(69); // 88
  const front2F = makeReliefFrame(g, 'front', PLAN_D);
  g.clearBox(MID_X - sc(8), FLOOR2_TOP, PLAN_D - WALL_T - 2, MID_X + sc(8), balDoorTop, PLAN_D + 3);
  g.box(MID_X - sc(10), FLOOR2_TOP, PLAN_D - 1, MID_X - sc(8) - 1, balDoorTop + 1, PLAN_D + 2, BRUSH.timberDark);
  g.box(MID_X + sc(8) + 1, FLOOR2_TOP, PLAN_D - 1, MID_X + sc(10), balDoorTop + 1, PLAN_D + 2, BRUSH.timberDark);
  archRing(front2F, {
    center: MID_X,
    spring: balDoorTop - 6,
    radius: sc(8),
    thickness: 3,
    depth: 3,
    stone: BRUSH.timberDark,
    joint: BRUSH.stoneTrim,
    key: BRUSH.brassGold,
  });

  // 2F South Balcony Timber Balustrade
  const balZ = sc(106);
  const railY = sc(51);
  g.box(sc(54), railY, balZ - 2, sc(98), railY + 2, balZ, BRUSH.timberDark);
  g.box(sc(54), railY, PLAN_D, sc(55) + 1, railY + 2, balZ, BRUSH.timberDark);
  g.box(sc(97) - 1, railY, PLAN_D, sc(98), railY + 2, balZ, BRUSH.timberDark);
  for (let px = sc(54); px <= sc(98); px += 8) {
    g.box(px, FLOOR2_TOP, balZ - 2, px + 1, railY, balZ, BRUSH.timberMid);
  }

  // 2F Recessed Warm-Amber Windows with terracotta flower boxes & shutters
  const winW = sc(9); // 12
  const w2Y0 = sc(52); // 67
  const w2Y1 = sc(65); // 83
  for (const wxRaw of [34, 108]) {
    const wx = sc(wxRaw);
    g.clearBox(wx, w2Y0, PLAN_D - WALL_T - 1, wx + winW, w2Y1, PLAN_D + 2);
    g.clearBox(wx, w2Y0, PLAN_C - 2, wx + winW, w2Y1, PLAN_C + WALL_T + 1);
    if (!isLod1) {
      g.box(wx, w2Y0 - 4, PLAN_D + 1, wx + winW, w2Y0 - 1, PLAN_D + 4, BRUSH.flowerBox);
      g.box(wx + 1, w2Y0, PLAN_D + 1, wx + winW - 1, w2Y0 + 1, PLAN_D + 4, BRUSH.foliage);
      g.box(wx + 2, w2Y0 + 1, PLAN_D + 2, wx + 4, w2Y0 + 3, PLAN_D + 4, BRUSH.blossom);
      g.box(wx + 8, w2Y0 + 1, PLAN_D + 2, wx + 10, w2Y0 + 3, PLAN_D + 4, BRUSH.clothCream);
    }
  }
  for (const wzRaw of [34, 72]) {
    const wz = sc(wzRaw);
    g.clearBox(PLAN_B - WALL_T - 1, w2Y0, wz, PLAN_B + 2, w2Y1, wz + winW);
  }

  // Interior 2F Traveler Guest Beds & Bedside Lanterns (East half, clear of NW stairwell)
  for (const bzRaw of [34, 68]) {
    const bz = sc(bzRaw);
    g.box(sc(102), FLOOR2_TOP, bz, sc(120), sc(47), bz + sc(12), BRUSH.timberDark);
    g.box(sc(103), sc(48), bz + 1, sc(119), sc(49) + 1, bz + sc(12) - 1, BRUSH.clothCream);
    g.box(sc(108), sc(48), bz + 1, sc(119), sc(50) + 1, bz + sc(12) - 1, BRUSH.clothCrimson);
    g.box(sc(112), FLOOR2_TOP, bz - sc(6), sc(118), sc(48), bz - 2, BRUSH.timberMid);
    g.box(sc(115), sc(49), bz - sc(4), sc(115) + 1, sc(51), bz - sc(4) + 1, BRUSH.amberGlow, MAT_LAMP);
  }

  // Steep Brick-Red Clay-Shingle Gable Roof (ridge along `z = MID_Z`, thick = 4)
  const roofHalfZ = sc(44); // 56
  const roofRise = sc(34); // 44
  const roofMidZ = MID_Z;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 3, zN, shingleTone);
    g.box(PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 3, zS, shingleTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, plasterTone);
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, plasterTone);
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 6, ry - 1, zN, PLAN_A - 5, ry + 4, zN, BRUSH.timberDark);
      g.box(PLAN_A - 6, ry - 1, zS, PLAN_A - 5, ry + 4, zS, BRUSH.timberDark);
      g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 6, ry + 4, zN, BRUSH.timberDark);
      g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 6, ry + 4, zS, BRUSH.timberDark);
    }
  }
  g.box(PLAN_A - 6, PLATE + roofRise + 1, roofMidZ - 3, PLAN_B + 6, PLATE + roofRise + 5, roofMidZ + 3, BRUSH.shingleRidge);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Oak Staircase in NW Taproom (0.1875m -> 3.375m).
 */
function buildSwitchbackStaircase(g) {
  const sx0 = sc(32); // 41
  const sxMidL = sc(43); // 55
  const sxDiv = sc(44); // 56
  const sxMidR = sc(45); // 58
  const sx1 = sc(56); // 72
  const szMin = sc(26); // 33
  const szLand = sc(42); // 54
  const szMax = sc(81); // 104

  // Carve full Floor 2 stairwell opening for >= 2.0m headroom
  g.clearBox(sx0, FLOOR2_SLAB_Y0, szMin, sx1, FLOOR2_SLAB_Y1, szMax);

  // Flight 1: West run ascending South-to-North (25 steps, 1:2 slope)
  const midLandY = 28;
  for (let s = 0; s < 25; s += 1) {
    const z1 = szMax + 1 - s * 2;
    const z0 = Math.max(szLand, z1 - 2);
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(FLOOR1_TOP, sy - 4);
    g.box(sx0, baseY, z0, sxMidL, Math.max(baseY, sy - 1), z1, BRUSH.timberMid);
    g.box(sx0, sy, z0, sxMidL, sy, z1, BRUSH.plankA);
  }

  // Mid-Landing (`y = 26..28`)
  g.box(sx0, midLandY - 2, szMin, sx1, midLandY - 1, szLand, BRUSH.timberDark);
  g.box(sx0, midLandY, szMin, sx1, midLandY, szLand, BRUSH.plankA);
  for (const [px, pz] of [[sx0, szMin], [sx1 - 2, szMin], [sx0, szLand - 2], [sx1 - 2, szLand - 2]]) {
    g.box(px, FLOOR1_TOP, pz, px + 2, midLandY - 2, pz + 2, BRUSH.timberDark);
  }

  // Flight 2: East run ascending North-to-South (26 steps, 1:2 slope up to FLOOR2_TOP = 54)
  for (let s = 0; s < 26; s += 1) {
    const z0 = szLand + s * 2;
    const z1 = Math.min(szMax + 2, z0 + 2);
    const sy = midLandY + 1 + s;
    const baseY = Math.max(midLandY - 2, sy - 4);
    g.box(sxMidR, baseY, z0, sx1, Math.max(baseY, sy - 1), z1, BRUSH.timberMid);
    g.box(sxMidR, sy, z0, sx1, sy, z1, BRUSH.plankA);
  }

  // Divider post & 2F stairwell safety balustrades (leaving top landing open)
  const guardTop = FLOOR2_TOP + 12;
  g.box(sxDiv, FLOOR1_TOP, szLand, sxDiv + 1, guardTop, szLand + 1, BRUSH.timberDark);
  g.box(sx1 + 1, FLOOR2_TOP, szMin, sx1 + 2, guardTop, szMax, BRUSH.timberDark);
  g.box(sx0, FLOOR2_TOP, szMax + 1, sxDiv + 1, guardTop, szMax + 2, BRUSH.timberDark);
  g.box(sx1 + 1, guardTop - 1, szMin, sx1 + 3, guardTop, szMax + 1, BRUSH.timberLight);
  g.box(sx0, guardTop - 1, szMax + 1, sxDiv + 1, guardTop, szMax + 3, BRUSH.timberLight);
}

function buildGlassPanes() {
  const panes = [];
  // 1F South & North warm amber mullioned windows
  for (const wxRaw of [38.5, 112.5]) {
    const wx = sc(wxRaw);
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(24)), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(12.5) * VS).toFixed(4)]),
        tint: 0xf5c874,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(24)), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(12.5) * VS).toFixed(4)]),
        tint: 0xf5c874,
      })
    );
  }
  // 1F East taproom windows
  for (const wzRaw of [38.5, 76.5]) {
    const wz = sc(wzRaw);
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(sc(24)), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(12.5) * VS).toFixed(4)]),
        tint: 0xf5c874,
      })
    );
  }
  // 2F South & North guest-loft warm windows
  for (const wxRaw of [38.5, 112.5]) {
    const wx = sc(wxRaw);
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(58.5)), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffd785,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(sc(58.5)), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffd785,
      })
    );
  }
  // 2F East guest windows
  for (const wzRaw of [38.5, 76.5]) {
    const wz = sc(wzRaw);
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(sc(58.5)), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(sc(9.5) * VS).toFixed(4), +(sc(13.5) * VS).toFixed(4)]),
        tint: 0xffd785,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'tavern_porch_awning_west',
      position: Object.freeze([toX(sc(55)), toY(sc(35)), toZ(PORCH_D + 1)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.25, 0.55]),
      tint: PAL.clothCrimson,
      pin: 'top',
      amplitude: 0.045,
      frequency: 1.25,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'tavern_porch_awning_east',
      position: Object.freeze([toX(sc(97)), toY(sc(35)), toZ(PORCH_D + 1)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.25, 0.55]),
      tint: PAL.clothGold,
      pin: 'top',
      amplitude: 0.045,
      frequency: 1.25,
      phase: 1.6,
    }),
    Object.freeze({
      name: 'tavern_ale_pennant_west',
      position: Object.freeze([toX(sc(48)), toY(sc(68)), toZ(PLAN_D + 2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.22]),
      tint: PAL.clothCrimson,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 0.85,
    }),
    Object.freeze({
      name: 'tavern_ale_pennant_east',
      position: Object.freeze([toX(sc(104)), toY(sc(68)), toZ(PLAN_D + 2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.22]),
      tint: PAL.clothGold,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 2.25,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const effectiveCtx = { ...rawCtx, lodLevel };
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildTaproomAndPorch(g, isLod1);
  buildWestHearthAndChimney(g);
  buildUpperGuestLoftAndRoof(g, isLod1);
  buildSwitchbackStaircase(g);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, effectiveCtx, {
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
  handle.paletteAccentHex = shadeColorHex(PAL.shingleA, 1.0);

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,10.625,8.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.85,"hz":3.3,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
