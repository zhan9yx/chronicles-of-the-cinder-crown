/**
 * Phase 3 (S2_PHASE3) Wave P3B35 Seat 2 / U1F16 Seat 5 Mastercraft Upgrade
 * Striped-Awning Spice and Dried-Fruit Arcade
 * (c8_str_spice_driedfruit_arcade / 香料干果拱廊市集)
 *
 * Independent standalone Voxel V3 architecture module (0.0625m high-resolution):
 *  - Grounded Sandstone Plinth & Three-Bay Vaulted Arcade (0.1875m): Grounded
 *    cobbled street apron (minY = 0, groundOffsetY = 0), three clearBox-excavated
 *    front sandstone arches framed with steppedPier pilasters and archRing voussoirs,
 *    plus twin side end-arches forming a fully walkable bazaar colonnade (zero glass
 *    in passages), lined with heaped spice hoppers (saffron turmeric, crimson paprika,
 *    pistachio, raisin), celadon and terracotta amphorae, burlap sacks, hanging
 *    chili-and-garlic garlands, and striped silk awnings (clothParts).
 *  - Swinging Filigreed Brass Bazaar Lantern & Rear Spice Shop: Three hanging
 *    warm brass arcade lanterns (central lantern named child mesh
 *    spice_arcade_brass_lantern driven by kineticParts hinge), clearBox-excavated
 *    shopfront portal and North courtyard door, brass balance weighing counter,
 *    and 16-slot spice storeroom sacks.
 *  - Continuous 1:2 Switchback Cedar Staircase (0.1875m -> 3.375m): Wide ~1.0m
 *    East-West switchback cedar staircase climbing smoothly from the 1F spice
 *    storeroom via a mid-landing to the 2F spice-merchant drying loft (>= 2.0m headroom).
 *  - Cantilevered 2F Drying Loft & Terracotta Gable Roof (3.375m): Slatted herb
 *    and dried-fruit drying racks, merchant ledger desk, clearBox-excavated 2F
 *    South balcony doorway opening onto the sunlit fruit-drying terrace, warm
 *    recessed bazaar windows (glassPanes) with louvered azure shutters, half-timbered
 *    relief framing, and ribbed terracotta gable roof with gilded bronze ridge cresting.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_spice_driedfruit_arcade';

const VS = 0.0625; // 1 / 16 m (upgraded from 0.08m, S = 1.28)
const W = 196;     // 12.25m canvas (occupied ~9.8m)
const H = 180;     // 11.25m canvas (occupied ~9.4m)
const D = 164;     // 10.25m canvas (occupied ~7.7m)

const HALF_X = W * 0.5; // 98
const HALF_Z = D * 0.5; // 82

const PLAN_A = 26;
const PLAN_B = 170;
const PLAN_C = 28;
const ARCADE_BACK_Z = 92;
const PLAN_D = 130;
const MID_X = 98;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3;       // 0.1875m sandstone arcade & storeroom floor
const FLOOR2_SLAB_Y0 = 51;
const FLOOR2_SLAB_Y1 = 53;
const FLOOR2_TOP = 54;      // 3.375m 2F spice-merchant drying loft
const PLATE = 102;          // 6.375m terracotta roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_LANTERN = 'spice_arcade_brass_lantern';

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
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '香料干果拱廊市集',
  nameEn: 'Striped-Awning Spice and Dried-Fruit Arcade',
  districtRole: 'bazaar_street',
  paletteKey: 'bazaar_sandstone_saffron_ochre_gold',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(27 * VS).toFixed(4),
  doorH: +(38 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'arcade_center_arch_entry',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'arcade_shopfront_door',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(ARCADE_BACK_Z),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_spice_courtyard_door',
      side: 'rear',
      x: toX(56),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_drying_terrace_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'storeroom_to_drying_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(84), y: F1_M, z: toZ(56) }),
      end: Object.freeze({ x: toX(84), y: F2_M, z: toZ(41) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_spice_arcade_colonnade_1f',
      name: '一层香料干果拱廊市集',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(ARCADE_BACK_Z) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'rear_spice_storeroom_1f',
      name: '一层后部香料库房与称量间',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(ARCADE_BACK_Z - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_merchant_drying_loft_2f',
      name: '二层干果晾晒与香料阁楼',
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
      id: 'upper_fruit_drying_terrace_2f',
      name: '二层南向干果晾晒露台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(70), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(126), y: PLATE_M, z: toZ(141) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'arcade_spice_bins_west', role: 'stall', floor: 0, x: toX(56), y: F1_M, z: toZ(97) }),
    Object.freeze({ id: 'arcade_spice_bins_east', role: 'stall', floor: 0, x: toX(138), y: F1_M, z: toZ(97) }),
    Object.freeze({ id: 'rear_weighing_counter', role: 'counter', floor: 0, x: toX(56), y: F1_M, z: toZ(69) }),
    Object.freeze({ id: 'upper_drying_racks', role: 'rack', floor: 1, x: toX(49), y: F2_M, z: toZ(97) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_LANTERN,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(47), toZ(120)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'spice_arcade_shop_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z - 10) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_north_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(PLAN_C - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(PLAN_C + 10) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_brass_lantern_socket',
      part: MAT_LANTERN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(115) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(38), z: toZ(120) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(112) }) }),
    }),
    Object.freeze({
      id: 'spice_weighing_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(69), y: F1_M, z: toZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(61), y: F1_M, z: toZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: F1_M, z: toZ(69) }) }),
    }),
    Object.freeze({
      id: 'spice_burlap_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(49), y: F1_M, z: toZ(51) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(41), y: F1_M, z: toZ(49) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(51), y: F1_M, z: toZ(51) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_lights_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(52), y: F1_M, z: toZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(52), y: toY(38), z: toZ(120) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(52), y: F1_M, z: toZ(115) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spice_arcade_shop_door',
      kind: 'door',
      socket: 'spice_arcade_shop_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(ARCADE_BACK_Z)]),
    }),
    Object.freeze({
      id: 'spice_arcade_north_door',
      kind: 'door',
      socket: 'spice_arcade_north_door_socket',
      at: Object.freeze([toX(56), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'spice_arcade_brass_lantern',
      kind: 'control',
      socket: 'spice_arcade_brass_lantern_socket',
      node: MAT_LANTERN,
      at: Object.freeze([toX(MID_X), toY(38), toZ(120)]),
    }),
    Object.freeze({
      id: 'spice_weighing_counter',
      kind: 'counter',
      socket: 'spice_weighing_counter_socket',
      at: Object.freeze([toX(61), F1_M, toZ(69)]),
    }),
    Object.freeze({
      id: 'spice_burlap_storage',
      kind: 'storage',
      socket: 'spice_burlap_storage_socket',
      accepts: Object.freeze(['spice', 'fruit', 'food', 'ingredient']),
      slots: 16,
      at: Object.freeze([toX(41), F1_M, toZ(49)]),
    }),
    Object.freeze({
      id: 'spice_arcade_lights',
      kind: 'light',
      socket: 'spice_arcade_lights_socket',
      at: Object.freeze([toX(52), toY(38), toZ(120)]),
    }),
  ]),
});

// Warm Sandstone & Exotic Bazaar Spice Palette (sandstone, saffron orange, ochre red, gilded bronze)
const PAL = Object.freeze({
  plinthA: 0x6b6154,
  plinthB: 0x544b40,
  plinthTrim: 0x877b6c,
  cobbleA: 0x706c64,
  cobbleB: 0x5c5851,
  sandstoneA: 0xd6c4a3,
  sandstoneB: 0xbfa986,
  sandstoneTrim: 0xe6d7bc,
  mortarJoint: 0x8f7c5e,
  wallPrimary: 0xded6c6,
  wallSecondary: 0xc8bea9,
  timberDark: 0x473120,
  timberLight: 0x75543a,
  crateWood: 0x946d49,
  wickerStraw: 0xcca85c,
  terracotta: 0xab593b,
  roofAlt: 0x8c452c,
  roofRidge: 0xc99a47,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  shutterDark: 0x284052,
  clothRed: 0x9c3b36,
  clothCream: 0xe8dec7,
  clothIndigo: 0x374e78,
  clothOchre: 0xcc8c3b,
  spiceTurmeric: 0xe6a825,
  spicePaprika: 0xb83728,
  spicePistachio: 0x5c8f4a,
  spiceRaisin: 0x63334d,
  metalIron: 0x383d47,
  metalBronze: 0xc99a47,
  windowGlow: 0xffcc73,
});

// Coarse-quantized paint wrapper keeps rich multi-tone masonry/timber grain with tight greedy meshing
function makePainter(kind, baseHex, step = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

const MAT_PAINTS = Object.freeze({
  plinth: makePainter('ashlar', PAL.plinthA, 3),
  cobble: makePainter('ashlar', PAL.cobbleA, 3),
  sandstone: makePainter('ashlar', PAL.sandstoneA, 3),
  sandstoneDeep: makePainter('ashlar', PAL.sandstoneB, 3),
  plaster: makePainter('plaster', PAL.wallPrimary, 4),
  timberDark: makePainter('timber', PAL.timberDark, 3),
  timberLight: makePainter('timber', PAL.timberLight, 3),
  crateWood: makePainter('timber', PAL.crateWood, 3),
  terracotta: makePainter('tile', PAL.terracotta, 3),
  terracottaAlt: makePainter('tile', PAL.roofAlt, 3),
  wicker: makePainter('thatch', PAL.wickerStraw, 2),
  bronze: makePainter('metal', PAL.metalBronze, 2),
  celadon: makePainter('glaze', PAL.celadon, 2),
});

function addSpiceHopper(g, x0, z0, spiceColor) {
  // Staggered oak display bin with timber corner posts and heaped conical spice mound
  g.box(x0, FLOOR1_TOP, z0, x0 + 11, FLOOR1_TOP + 6, z0 + 8, MAT_PAINTS.crateWood);
  // Corner iron straps and timber lip
  g.box(x0, FLOOR1_TOP, z0, x0, FLOOR1_TOP + 6, z0, PAL.timberDark);
  g.box(x0 + 11, FLOOR1_TOP, z0, x0 + 11, FLOOR1_TOP + 6, z0, PAL.timberDark);
  g.box(x0, FLOOR1_TOP, z0 + 8, x0, FLOOR1_TOP + 6, z0 + 8, PAL.timberDark);
  g.box(x0 + 11, FLOOR1_TOP, z0 + 8, x0 + 11, FLOOR1_TOP + 6, z0 + 8, PAL.timberDark);
  g.box(x0, FLOOR1_TOP + 6, z0, x0 + 11, FLOOR1_TOP + 6, z0 + 8, PAL.timberLight);
  // Heaped spice pyramid
  const spiceHi = shadeColorHex(spiceColor, 1.12);
  g.box(x0 + 1, FLOOR1_TOP + 6, z0 + 1, x0 + 10, FLOOR1_TOP + 8, z0 + 7, spiceColor);
  g.box(x0 + 2, FLOOR1_TOP + 9, z0 + 2, x0 + 9, FLOOR1_TOP + 10, z0 + 6, spiceHi);
  g.box(x0 + 4, FLOOR1_TOP + 11, z0 + 3, x0 + 7, FLOOR1_TOP + 11, z0 + 5, spiceColor);
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, stoneCol, trimCol) {
  for (let y = y0; y <= y1 - 4; y += 6) {
    const longCourse = Math.floor((y - y0) / 6) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 4, 2, longCourse ? trimCol : stoneCol);
  }
}

function addStringcourse(stamp, u0, u1, y, stoneCol, trimCol, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, stoneCol);
  stamp(u0, y + 2, 1, u1, y + 3, 3, trimCol);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      stamp(u, y - 2, 1, u + 1, y - 1, 2, stoneCol);
    }
  }
}

function addBazaarWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, isLod1, withShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -WALL_T, vBase, u0] : [u0, vBase, plane + sign * -WALL_T];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed timber frame & mullions
  stamp(u0, vBase, -3, u0, v1, -2, PAL.timberDark);
  stamp(u1, vBase, -3, u1, v1, -2, PAL.timberDark);
  stamp(u0, vBase, -3, u1, vBase, -2, PAL.timberDark);
  stamp(u0, v1, -3, u1, v1, -2, PAL.timberDark);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, PAL.timberDark);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vMid, -3, u1, vMid, -2, PAL.timberDark);

  // Projecting sandstone jambs, sill, and corbels
  stamp(u0 - 2, vBase, -1, u0 - 1, v1, 2, PAL.sandstoneTrim);
  stamp(u1 + 1, vBase, -1, u1 + 2, v1, 2, PAL.sandstoneTrim);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, PAL.sandstoneTrim);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, PAL.sandstoneB);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, PAL.sandstoneB);

  // Arched sandstone hood or corbelled terracotta lintel
  if (halfW >= 6 && !isLod1) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 2,
      depth: 3,
      stone: PAL.sandstoneTrim,
      joint: PAL.mortarJoint,
      key: PAL.terracotta,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 2, PAL.terracotta);
  }

  // Louvered azure bazaar shutters with forged-iron hinges
  if (withShutters && !isLod1) {
    const sw = 5;
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - sw : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + sw;
      stamp(su0, vBase, 1, su1, v1, 1, PAL.shutterDark);
      stamp(su0, vBase, 2, su0, v1, 2, PAL.shutterBlue);
      stamp(su1, vBase, 2, su1, v1, 2, PAL.shutterBlue);
      stamp(su0, vBase, 2, su1, vBase + 1, 2, PAL.shutterBlue);
      stamp(su0, v1 - 1, 2, su1, v1, 2, PAL.shutterBlue);
      for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
        stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, PAL.shutterBlue);
      }
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, PAL.metalIron, MAT_METAL);
      stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, PAL.metalIron, MAT_METAL);
    }
  }
}

/**
 * 1. Grounded Sandstone Plinth, Three-Bay Front Arcade, Spice Stalls & Rear Storeroom.
 */
function buildGroundArcadeAndShop(g, isLod1) {
  // Grounded sandstone & cobble street apron (`y = 0..2`, minY = 0)
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 0, PLAN_D + 13, MAT_PAINTS.plinth);
  g.box(PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 10, MAT_PAINTS.cobble);
  // Warm sandstone arcade colonnade paving (`z = ARCADE_BACK_Z..PLAN_D`)
  g.box(PLAN_A, 1, ARCADE_BACK_Z, PLAN_B, 2, PLAN_D, MAT_PAINTS.sandstone);
  // Subtle patterned bazaar paving inlay in rear shop
  g.box(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, ARCADE_BACK_Z - WALL_T, MAT_PAINTS.sandstoneDeep);

  // Front Three-Bay Sandstone Arcade Wall (`z = PLAN_D - WALL_T + 1..PLAN_D`, `y = 3..50`)
  g.box(PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, MAT_PAINTS.sandstone);

  const fFront = wallFrame(g, 'front', PLAN_D);
  const fRear = wallFrame(g, 'rear', PLAN_C);
  const fLeft = wallFrame(g, 'left', PLAN_A);
  const fRight = wallFrame(g, 'right', PLAN_B);

  // Four front sandstone arcade piers with stepped bases & capitals (`steppedPier`)
  for (const px of [31, 75, 121, 165]) {
    steppedPier(fFront, {
      center: px,
      base: FLOOR1_TOP,
      spring: 44,
      half: 3,
      stone: PAL.sandstoneTrim,
      trim: PAL.terracotta,
    });
  }

  // Carve Three Wide Walkable Front Sandstone Arches (`x = 38..68, 82..114, 128..158, y = 3..40`)
  // and crown each opening with carved radial voussoirs (`archRing`)
  for (const [ax0, ax1, radius] of [
    [38, 68, 14],
    [82, 114, 15],
    [128, 158, 14],
  ]) {
    const center = Math.round((ax0 + ax1) * 0.5);
    g.clearBox(ax0, FLOOR1_TOP, PLAN_D - WALL_T - 2, ax1, 40, PLAN_D + 3);
    archRing(fFront, {
      center,
      spring: 28,
      radius,
      thickness: 3,
      depth: 4,
      stone: PAL.sandstoneTrim,
      joint: PAL.mortarJoint,
      key: PAL.terracotta,
    });
  }

  // West & East Side End-Arches of the Arcade (`z = 92..130, y = 3..50`)
  g.box(PLAN_A, FLOOR1_TOP, ARCADE_BACK_Z, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, MAT_PAINTS.sandstone);
  g.box(PLAN_B - WALL_T + 1, FLOOR1_TOP, ARCADE_BACK_Z, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, MAT_PAINTS.sandstone);
  // Carve side end-arches cleanly for full East-West arcade walkability (`z = 98..122, y = 3..40`)
  g.clearBox(PLAN_A - 2, FLOOR1_TOP, 98, PLAN_A + WALL_T + 2, 40, 122);
  g.clearBox(PLAN_B - WALL_T - 2, FLOOR1_TOP, 98, PLAN_B + 2, 40, 122);
  archRing(fLeft, {
    center: 110,
    spring: 29,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: PAL.sandstoneTrim,
    joint: PAL.mortarJoint,
    key: PAL.terracotta,
  });
  archRing(fRight, {
    center: 110,
    spring: 29,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: PAL.sandstoneTrim,
    joint: PAL.mortarJoint,
    key: PAL.terracotta,
  });

  // Hanging Filigreed Brass Arcade Lanterns under the 3 Front Arches (`x = 53, 98, 143, z = 120`)
  for (const lx of [53, 143]) {
    g.box(lx, 44, 120, lx + 1, 50, 121, PAL.metalIron, MAT_METAL);
    g.box(lx - 2, 37, 118, lx + 3, 43, 123, MAT_PAINTS.bronze, MAT_METAL);
    g.box(lx - 1, 38, 119, lx + 2, 42, 122, PAL.windowGlow, MAT_LAMP);
    g.box(lx, 35, 120, lx + 1, 36, 121, PAL.metalBronze, MAT_METAL);
  }
  // Central Swinging Filigreed Brass Bazaar Lantern (`MAT_LANTERN`, kinetic hinge)
  g.box(MID_X, 44, 120, MID_X + 1, 50, 121, PAL.metalIron, MAT_LANTERN);
  g.box(MID_X - 2, 36, 118, MID_X + 3, 43, 123, PAL.metalBronze, MAT_LANTERN);
  g.box(MID_X - 1, 37, 119, MID_X + 2, 41, 122, PAL.windowGlow, MAT_LANTERN);
  g.box(MID_X, 34, 120, MID_X + 1, 35, 121, PAL.metalBronze, MAT_LANTERN);

  // Hanging Dried Chili & Garlic Garlands under West & East arcade beams (`y = 43..49`)
  if (!isLod1) {
    for (const gx of [44, 58, 136, 150]) {
      g.box(gx, 44, PLAN_D - 5, gx + 1, 50, PLAN_D - 4, PAL.spicePaprika);
      g.box(gx + 4, 45, PLAN_D - 5, gx + 5, 50, PLAN_D - 4, PAL.clothCream);
    }
  }

  // Shopfront Dividing Wall (`z = ARCADE_BACK_Z - WALL_T + 1..ARCADE_BACK_Z`) & Rear Storeroom Perimeter
  g.box(PLAN_A, FLOOR1_TOP, ARCADE_BACK_Z - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, MAT_PAINTS.sandstone);
  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, MAT_PAINTS.sandstone);
  g.box(PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, MAT_PAINTS.sandstone);
  g.box(PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, MAT_PAINTS.sandstone);

  // 1F Stepped piers & quoins on rear, left, and right elevations
  for (const px of [34, 86, 126, 162]) {
    steppedPier(fRear, { center: px, base: FLOOR1_TOP, spring: 46, half: 3, stone: PAL.sandstoneTrim, trim: PAL.terracotta });
  }
  for (const pz of [34, 62, 90]) {
    steppedPier(fLeft, { center: pz, base: FLOOR1_TOP, spring: 46, half: 3, stone: PAL.sandstoneTrim, trim: PAL.terracotta });
    steppedPier(fRight, { center: pz, base: FLOOR1_TOP, spring: 46, half: 3, stone: PAL.sandstoneTrim, trim: PAL.terracotta });
  }
  addCornerQuoins(fRear, PLAN_A, 1, FLOOR1_TOP + 2, 48, PAL.sandstoneB, PAL.sandstoneTrim);
  addCornerQuoins(fRear, PLAN_B, -1, FLOOR1_TOP + 2, 48, PAL.sandstoneB, PAL.sandstoneTrim);

  // Clear Shopfront Main Doorway (`x = 85..111, y = 3..40`, 27v = 1.6875m wide, 38v = 2.375m tall)
  const fShopFront = wallFrame(g, 'front', ARCADE_BACK_Z);
  g.clearBox(MID_X - 13, FLOOR1_TOP, ARCADE_BACK_Z - WALL_T - 2, MID_X + 13, 40, ARCADE_BACK_Z + 2);
  g.box(MID_X - 16, FLOOR1_TOP, ARCADE_BACK_Z - 1, MID_X - 14, 41, ARCADE_BACK_Z + 2, MAT_PAINTS.timberDark);
  g.box(MID_X + 14, FLOOR1_TOP, ARCADE_BACK_Z - 1, MID_X + 16, 41, ARCADE_BACK_Z + 2, MAT_PAINTS.timberDark);
  g.box(MID_X - 16, 41, ARCADE_BACK_Z - 1, MID_X + 16, 44, ARCADE_BACK_Z + 2, MAT_PAINTS.timberDark);
  archRing(fShopFront, {
    center: MID_X,
    spring: 30,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: PAL.sandstoneTrim,
    joint: PAL.mortarJoint,
    key: PAL.terracotta,
  });

  // Clear North Rear Courtyard Doorway (`x = 46..67, y = 3..38`, West of East-West stairwell)
  g.clearBox(46, FLOOR1_TOP, PLAN_C - 3, 67, 38, PLAN_C + WALL_T + 2);
  g.box(43, FLOOR1_TOP, PLAN_C - 2, 45, 39, PLAN_C + 1, PAL.sandstoneTrim);
  g.box(68, FLOOR1_TOP, PLAN_C - 2, 70, 39, PLAN_C + 1, PAL.sandstoneTrim);
  archRing(fRear, {
    center: 56,
    spring: 29,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: PAL.sandstoneTrim,
    joint: PAL.mortarJoint,
    key: PAL.terracotta,
  });

  // Shopfront Display Windows flanking the shop doorway (`x = 46..64` & `x = 128..146`)
  for (const wx of [55, 137]) {
    addBazaarWindowBay(g, fShopFront, 'front', ARCADE_BACK_Z, wx, 18, 9, 18, isLod1, false);
  }

  // Heaped Colorful Spice & Dried-Fruit Hoppers lining the Arcade Shopfront (`z = ARCADE_BACK_Z + 3..103`)
  addSpiceHopper(g, 41, ARCADE_BACK_Z + 3, PAL.spiceTurmeric);
  addSpiceHopper(g, 56, ARCADE_BACK_Z + 3, PAL.spicePaprika);
  addSpiceHopper(g, 123, ARCADE_BACK_Z + 3, PAL.spicePistachio);
  addSpiceHopper(g, 138, ARCADE_BACK_Z + 3, PAL.spiceRaisin);

  // Celadon & Terracotta Glazed Spice Amphorae flanking the shop door (`x = 77, 117`)
  for (const ax of [77, 117]) {
    g.box(ax - 2, FLOOR1_TOP, ARCADE_BACK_Z + 3, ax + 2, FLOOR1_TOP + 9, ARCADE_BACK_Z + 7, ax < MID_X ? MAT_PAINTS.celadon : MAT_PAINTS.terracotta);
    g.box(ax - 1, FLOOR1_TOP + 10, ARCADE_BACK_Z + 4, ax + 1, FLOOR1_TOP + 13, ARCADE_BACK_Z + 6, ax < MID_X ? MAT_PAINTS.celadon : MAT_PAINTS.terracotta);
    g.box(ax, FLOOR1_TOP + 14, ARCADE_BACK_Z + 5, ax, FLOOR1_TOP + 15, ARCADE_BACK_Z + 5, PAL.metalBronze, MAT_METAL);
  }

  // Rear 1F Spice Storeroom Furnishings (West half, clear of East-West stairwell `x = 85..158, z = 34..64`)
  // Brass Balance Weighing Counter (`x = 44..69, z = 64..72`)
  g.box(44, FLOOR1_TOP, 64, 69, 14, 72, MAT_PAINTS.timberDark);
  g.box(43, 15, 63, 70, 17, 73, MAT_PAINTS.crateWood);
  g.box(55, 18, 67, 57, 24, 69, PAL.metalBronze, MAT_METAL);
  g.box(51, 23, 68, 61, 23, 68, PAL.metalBronze, MAT_METAL);
  // Stacked Burlap Spice Sacks & Wicker Baskets (`x = 33..43, z = 41..59`)
  g.box(33, FLOOR1_TOP, 41, 42, 13, 56, MAT_PAINTS.wicker);
  g.box(34, 14, 43, 41, 20, 54, MAT_PAINTS.sandstone);
}

/**
 * 2. Cantilevered 2F Spice-Merchant Drying Loft, Sunlit Balcony & Terracotta Gable Roof.
 */
function buildUpperDryingLoftAndRoof(g, isLod1) {
  // Floor 2 Cedar Deck (`y = 51..53`) + South Fruit-Drying Terrace Balcony (`x = 70..126, z = 130..141`)
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, MAT_PAINTS.timberLight);
  g.box(70, FLOOR2_SLAB_Y0, PLAN_D, 126, FLOOR2_SLAB_Y1, 141, MAT_PAINTS.sandstone);
  // Carved cedar jetty corbels along front & rear
  for (const cx of [36, 68, 98, 126, 158]) {
    g.box(cx - 1, 47, PLAN_D + 1, cx + 1, 50, PLAN_D + 3, MAT_PAINTS.timberDark);
    g.box(cx - 1, 47, PLAN_C - 3, cx + 1, 50, PLAN_C - 1, MAT_PAINTS.timberDark);
  }

  // 2F Warm-Sandstone & Cream-Plaster Half-Timbered Walls (`y = 54..101`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, MAT_PAINTS.plaster);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, MAT_PAINTS.plaster);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, MAT_PAINTS.plaster);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, MAT_PAINTS.plaster);

  const fFront = wallFrame(g, 'front', PLAN_D);
  const fRear = wallFrame(g, 'rear', PLAN_C);
  const fLeft = wallFrame(g, 'left', PLAN_A);
  const fRight = wallFrame(g, 'right', PLAN_B);

  // Continuous belt stringcourses, mid-wall timber girt rails, eave cornices & corner quoins on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, PLAN_A, PLAN_B],
    [fRear, PLAN_A, PLAN_B],
    [fLeft, PLAN_C, PLAN_D],
    [fRight, PLAN_C, PLAN_D],
  ]) {
    addStringcourse(stamp, u0, u1, FLOOR2_SLAB_Y0, PAL.sandstoneTrim, PAL.timberDark, true);
    stamp(u0, 74, 1, u1, 76, 2, PAL.timberDark);
    addStringcourse(stamp, u0, u1, PLATE - 4, PAL.sandstoneTrim, PAL.terracotta, true);
    addCornerQuoins(stamp, u0, 1, FLOOR2_TOP + 2, PLATE - 6, PAL.sandstoneB, PAL.sandstoneTrim);
    addCornerQuoins(stamp, u1, -1, FLOOR2_TOP + 2, PLATE - 6, PAL.sandstoneB, PAL.sandstoneTrim);
  }

  // Dark cedar half-timber framing vertical posts on 2F
  for (const tx of [PLAN_A + 2, 62, 82, 114, 134, PLAN_B - 2]) {
    fFront(tx - 1, FLOOR2_TOP, 1, tx + 1, PLATE - 1, 2, PAL.timberDark);
    fRear(tx - 1, FLOOR2_TOP, 1, tx + 1, PLATE - 1, 2, PAL.timberDark);
  }
  for (const tz of [PLAN_C + 2, 79, PLAN_D - 2]) {
    fLeft(tz - 1, FLOOR2_TOP, 1, tz + 1, PLATE - 1, 2, PAL.timberDark);
    fRight(tz - 1, FLOOR2_TOP, 1, tz + 1, PLATE - 1, 2, PAL.timberDark);
  }

  // Clear 2F South Fruit-Drying Terrace Doorway (`x = 87..109, y = 54..89`, 22v = 1.375m wide, 36v = 2.25m tall)
  g.clearBox(MID_X - 11, FLOOR2_TOP, PLAN_D - WALL_T - 2, MID_X + 11, 89, PLAN_D + 3);
  fFront(MID_X - 13, FLOOR2_TOP, -1, MID_X - 12, 90, 2, PAL.timberDark);
  fFront(MID_X + 12, FLOOR2_TOP, -1, MID_X + 13, 90, 2, PAL.timberDark);
  archRing(fFront, {
    center: MID_X,
    spring: 80,
    radius: 11,
    thickness: 2,
    depth: 3,
    stone: PAL.sandstoneTrim,
    joint: PAL.mortarJoint,
    key: PAL.terracotta,
  });

  // 2F South Fruit-Drying Terrace Balustrade & Night Brass Lanterns (`x = 70..126, z = 139..141`)
  g.box(70, 65, 139, 126, 67, 141, MAT_PAINTS.timberDark);
  g.box(70, 65, PLAN_D, 72, 67, 141, MAT_PAINTS.timberDark);
  g.box(124, 65, PLAN_D, 126, 67, 141, MAT_PAINTS.timberDark);
  for (let px = 70; px <= 126; px += 7) {
    g.box(px, FLOOR2_TOP, 139, px + 1, 64, 140, PAL.sandstoneTrim);
  }
  for (const lx of [80, 116]) {
    g.box(lx, 68, 139, lx + 2, 75, 141, PAL.metalBronze, MAT_METAL);
    g.box(lx, 70, 139, lx + 1, 73, 141, PAL.windowGlow, MAT_LAMP);
  }

  // 2F Recessed Bazaar Windows with Louvered Azure Shutters (South, North, West & East)
  for (const wx of [45, 149]) {
    addBazaarWindowBay(g, fFront, 'front', PLAN_D, wx, 66, 6, 18, isLod1, true);
    addBazaarWindowBay(g, fRear, 'rear', PLAN_C, wx, 66, 6, 18, isLod1, true);
  }
  for (const wz of [54, 103]) {
    addBazaarWindowBay(g, fLeft, 'left', PLAN_A, wz, 66, 6, 17, isLod1, true);
    addBazaarWindowBay(g, fRight, 'right', PLAN_B, wz, 66, 6, 17, isLod1, true);
  }

  // 2F Interior Dried-Fruit & Herb Drying Racks + Merchant Ledger Desk (South/West half, clear of NE stairwell)
  // Slatted herb & apricot/raisin drying racks (`x = 36..54, z = 79..110`)
  g.box(36, FLOOR2_TOP, 79, 54, 79, 110, MAT_PAINTS.timberDark);
  g.clearBox(38, FLOOR2_TOP, 81, 52, 77, 108);
  g.box(37, 61, 80, 53, 63, 109, paint('plaster', PAL.spiceTurmeric));
  g.box(37, 70, 80, 53, 72, 109, paint('plaster', PAL.spicePaprika));
  g.box(37, 78, 80, 53, 79, 109, paint('plaster', PAL.spicePistachio));
  // Merchant Ledger Desk with warm brass lamp (`x = 123..151, z = 92..105`)
  g.box(123, FLOOR2_TOP, 92, 151, 64, 105, MAT_PAINTS.timberDark);
  g.box(122, 65, 91, 152, 67, 106, MAT_PAINTS.crateWood);
  g.box(136, 68, 97, 139, 71, 100, PAL.metalBronze, MAT_METAL);
  g.box(137, 72, 98, 138, 73, 99, PAL.windowGlow, MAT_LAMP);

  // Steep Ribbed Terracotta Tile Gable Roof (`z = 21..137`, ridge along `z = 79`, rise = 42)
  const roofHalfZ = 58;
  const roofRise = 42;
  const roofMidZ = 79;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    // Tile courses with subtle rib modulation every 6 voxels
    for (const zRow of [zN, zS]) {
      g.box(PLAN_A - 5, ry, zRow, PLAN_B + 5, ry + 3, zRow, dz % 5 === 0 ? MAT_PAINTS.terracottaAlt : MAT_PAINTS.terracotta);
      if (zRow >= PLAN_C && zRow <= PLAN_D) {
        g.box(PLAN_A, PLATE, zRow, PLAN_A + 3, ry, zRow, MAT_PAINTS.plaster);
        g.box(PLAN_B - 3, PLATE, zRow, PLAN_B, ry, zRow, MAT_PAINTS.plaster);
      }
      if (!isLod1) {
        // Carved cedar bargeboards at West & East gables
        g.box(PLAN_A - 6, ry - 1, zRow, PLAN_A - 5, ry + 4, zRow, MAT_PAINTS.timberDark);
        g.box(PLAN_B + 5, ry - 1, zRow, PLAN_B + 6, ry + 4, zRow, MAT_PAINTS.timberDark);
      }
    }
  }
  // Exposed cedar rafter tails along South & North eaves
  if (!isLod1) {
    for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 7) {
      g.box(rx, PLATE - 2, PLAN_C - 5, rx + 1, PLATE, PLAN_C, PAL.timberDark);
      g.box(rx, PLATE - 2, PLAN_D, rx + 1, PLATE, PLAN_D + 5, PAL.timberDark);
    }
    // Gable king-post timber truss relief on West & East gables
    for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
      g.box(gx, PLATE + 2, roofMidZ - 1, gx, PLATE + roofRise - 2, roofMidZ + 1, PAL.timberDark);
      g.box(gx, PLATE + 16, roofMidZ - 24, gx, PLATE + 18, roofMidZ + 24, PAL.timberDark);
    }
  }
  // Gilded bronze ridge cresting (`y = 145..149`)
  g.box(PLAN_A - 6, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 6, PLATE + roofRise + 5, roofMidZ + 2, MAT_PAINTS.bronze, MAT_METAL);
}

/**
 * 3. Continuous Walkable 1:2 East-West Switchback Cedar Staircase (0.1875m -> 3.375m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 85..158, z = 34..64, y = 51..53`) for >= 2.0m headroom
  g.clearBox(85, FLOOR2_SLAB_Y0, 34, 158, FLOOR2_SLAB_Y1, 64);

  // Flight 1: South run ascending West-to-East (`z = 50..64`, 15v = 0.9375m wide, 25 steps, 1:2 slope)
  for (let s = 0; s < 25; s += 1) {
    const x0 = 84 + s * 2;
    const x1 = x0 + 2;
    const sy = FLOOR1_TOP + s; // s=0 at y=3 .. s=24 at y=27
    const baseY = Math.max(FLOOR1_TOP, sy - 3);
    g.box(x0, baseY, 50, x1, Math.max(baseY, sy - 1), 64, MAT_PAINTS.timberDark);
    g.box(x0, sy, 50, x1, sy, 64, MAT_PAINTS.crateWood);
  }

  // East Mid-Landing (`x = 135..158, z = 34..64, y = 26..27`, top = 28 = 1.75m)
  g.box(135, 25, 34, 158, 26, 64, MAT_PAINTS.timberDark);
  g.box(135, 27, 34, 158, 27, 64, MAT_PAINTS.crateWood);
  for (const [px, pz] of [[135, 34], [156, 34], [135, 62], [156, 62]]) {
    g.box(px, FLOOR1_TOP, pz, px + 2, 24, pz + 2, MAT_PAINTS.timberDark);
  }

  // Flight 2: North run ascending East-to-West (`z = 34..48`, 15v = 0.9375m wide, 26 steps, 1:2 slope)
  for (let s = 0; s < 26; s += 1) {
    const x1 = 135 - s * 2;
    const x0 = x1 - 2; // s=25 reaches x=83, y=53 (flush with FLOOR2_SLAB_Y1)
    const sy = 28 + s;
    const baseY = Math.max(26, sy - 3);
    g.box(x0, baseY, 34, x1, Math.max(baseY, sy - 1), 48, MAT_PAINTS.timberDark);
    g.box(x0, sy, 34, x1, sy, 48, MAT_PAINTS.crateWood);
  }

  // Divider newel post & 2F stairwell safety balustrades (leaving top landing `x = 84, z = 34..48` open)
  g.box(134, FLOOR1_TOP, 49, 135, 66, 49, PAL.timberDark);
  g.box(85, FLOOR2_TOP, 65, 158, 66, 65, PAL.timberDark);
  g.box(84, FLOOR2_TOP, 49, 84, 66, 65, PAL.timberDark);
  g.box(84, 65, 65, 158, 67, 66, PAL.timberLight);
  g.box(83, 65, 49, 84, 67, 65, PAL.timberLight);
}

function buildGlassPanes() {
  const panes = [];
  // 1F Shopfront warm bazaar display windows (`x = 55, 137, z = ARCADE_BACK_Z - 2`)
  for (const wx of [55, 137]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(27), toZ(ARCADE_BACK_Z - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(18 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffd078,
      })
    );
  }
  // 2F South & North warm merchant windows
  for (const wx of [45, 149]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(12.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffd98a,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(12.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  // 2F West & East gallery windows
  for (const wz of [54, 103]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 2), toY(74.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
        tint: 0xffd98a,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(74.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'spice_arcade_awning_west',
      position: Object.freeze([toX(53), toY(44), toZ(PLAN_D + 2.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothRed,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'spice_arcade_awning_center',
      position: Object.freeze([toX(MID_X), toY(44), toZ(PLAN_D + 2.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothOchre,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 1.35,
    }),
    Object.freeze({
      name: 'spice_arcade_awning_east',
      position: Object.freeze([toX(143), toY(44), toZ(PLAN_D + 2.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothIndigo,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 2.5,
    }),
    Object.freeze({
      name: 'spice_bazaar_pennant_west',
      position: Object.freeze([toX(72), toY(92), toZ(PLAN_D + 1.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.32]),
      tint: PAL.clothRed,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'spice_bazaar_pennant_east',
      position: Object.freeze([toX(124), toY(92), toZ(PLAN_D + 1.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.32]),
      tint: PAL.clothCream,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 2.1,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (typeof id === 'object' && id !== null) {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundArcadeAndShop(g, isLod1);
  buildUpperDryingLoftAndRoof(g, isLod1);
  buildSwitchbackStaircase(g);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, effectiveCtx, {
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
  handle.paletteAccentHex = shadeColorHex(PAL.spiceTurmeric, 1.0);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,9.375,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.95,"hz":3.1,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
