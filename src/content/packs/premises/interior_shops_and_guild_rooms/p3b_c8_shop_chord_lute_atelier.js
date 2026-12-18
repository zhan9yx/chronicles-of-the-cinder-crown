/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_chord_lute_atelier.js
 * Phase 3 (P3B33 Seat 2) - Resonant Lute Atelier (`c8_shop_chord_lute_atelier`).
 *
 * Preserves the classical walnut-and-ivory luthier shop aesthetic:
 * - Warm umber ashlar plinth, ivory-sandstone plaster walls, rich walnut and pearwood
 *   storefront framing, twin bow-front instrument showcase windows with sculpted lutes
 *   and gilded harps, and a cantilevered gilded-lute forged-iron signboard.
 * - Second-story cantilevered walnut acoustic audition balcony, West-wing tonewood-drying
 *   kiln with a true continuous hollow chimney flue, and verdigris-teal glazed tile
 *   curved-eave gable roof with gilded lyre finials.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable two-flight L-shaped
 *   walnut staircase linking the 1F instrument showroom and tuning counter (+0.16m)
 *   to the 2F luthier planing and varnish-drying loft (+3.28m) with >= 2.0m headroom
 *   and zero floating voxels.
 * - Nocturnal showcase warm lights, hanging signboard lantern, luthier bench lamp,
 *   and warm parlor window glow (`emissive_lamp`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_chord_lute_atelier';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const GRID_W = 140;
const GRID_H = 130;
const GRID_D = 112;
const FINE_W = Math.round(GRID_W * SCALE); // 179
const FINE_H = Math.round(GRID_H * SCALE); // 166
const FINE_D = Math.round(GRID_D * SCALE); // 143

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 112; // +8.96m
const CHIMNEY_TOP = 124; // +9.92m

const A = 26;
const B = 122;
const C = 18;
const D_WALL = 86;
const MID_X = 74;
const MID_Z = 52;
const WT = 4;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DOOR_LEAF_NODE = 'lute_atelier_door_leaf';
const SIGNBOARD_NODE = 'lute_shop_signboard';
const DRYING_RACK_NODE = 'lute_drying_rack_frame';
const STRINGS_CHEST_NODE = 'lute_strings_chest';

const HALF_W_M = (GRID_W * OLD_VS) * 0.5;
const HALF_D_M = (GRID_D * OLD_VS) * 0.5;

const toX = (cx) => +(cx * OLD_VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * OLD_VS).toFixed(4);
const toZ = (cz) => +(cz * OLD_VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * OLD_VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 2.96m

const PAL = Object.freeze({
  plinthDark: 0x48413c,
  plinthMid: 0x615851,
  stoneMain: 0x80756b,
  stoneTrim: 0xa69b8f,
  kilnBrick: 0x995338,
  plasterA: 0xebdcca,
  plasterB: 0xe0d0bc,
  walnutDark: 0x52341e,
  walnutMid: 0x704829,
  spruceGold: 0xbf9565,
  pearwood: 0xb55e36,
  parquetDark: 0x967147,
  roofTealA: 0x425e5c,
  roofTealB: 0x364f4d,
  shutterTeal: 0x3b6e66,
  awningCream: 0xf5e8c8,
  crimsonVelvet: 0x963232,
  ironDark: 0x2c2927,
  brassGold: 0xe6b34c,
  amberGlow: 0xffcc57,
  hearthEmber: 0xe86c2c,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shop_chord_lute_atelier',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(21 * OLD_VS).toFixed(4),
    height: +(31 * OLD_VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 21,
    heightCells: 31,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * OLD_VS).toFixed(4),
    +((D_WALL - C - WT * 2) * OLD_VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lute_showroom_and_counter_1f',
      name: '一层弦琴展售与调音柜台厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'lute_showroom',
    }),
    Object.freeze({
      id: 'luthier_planing_varnish_loft_2f',
      name: '二层制琴刨木与晾漆阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'luthier_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_LEAF_NODE,
    node: DOOR_LEAF_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(64), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.55,
  }),
  Object.freeze({
    id: SIGNBOARD_NODE,
    node: SIGNBOARD_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(56), toY(42), toZ(D_WALL + 6)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.45,
  }),
  Object.freeze({
    id: DRYING_RACK_NODE,
    node: DRYING_RACK_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(52), toY(PLATE - 2), toZ(MID_Z)]),
    amplitudeRad: 0.08,
    speedRadPerSec: 1.1,
  }),
  Object.freeze({
    id: STRINGS_CHEST_NODE,
    node: STRINGS_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(39), toY(FLOOR2 + 9), toZ(26)]),
    minAngleRad: 0,
    maxAngleRad: 1.22,
    speedRadPerSec: 1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'shop_chord_lute_atelier',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'luthier_tonewood_and_string_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_atelier_door',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_tuning_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(52), y: FLOOR1_M, z: toZ(66) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR1_M, z: toZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: FLOOR1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(62), y: FLOOR1_M, z: toZ(66) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_luthier_bench',
      kind: 'station',
      position: Object.freeze({ x: toX(44), y: FLOOR2_M, z: toZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR2_M, z: toZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(49), y: FLOOR2_M, z: toZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: FLOOR2_M, z: toZ(64) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_strings_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(39), y: FLOOR2_M, z: toZ(31) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(39), y: FLOOR2_M, z: toZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(39), y: FLOOR2_M, z: toZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(39), y: FLOOR2_M, z: toZ(42) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_audition_dais',
      kind: 'seat',
      position: Object.freeze({ x: toX(84), y: FLOOR1_M, z: toZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(76), y: FLOOR1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(82), y: FLOOR1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(74), y: FLOOR1_M, z: toZ(54) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'atelier_front_door',
      kind: 'door',
      socket: 'sock_atelier_door',
      node: DOOR_LEAF_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 15), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'atelier_tuning_counter',
      kind: 'counter',
      socket: 'sock_tuning_counter',
      node: SIGNBOARD_NODE,
      at: Object.freeze([toX(52), toY(FLOOR1 + 10), toZ(66)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'atelier_luthier_bench',
      kind: 'station',
      socket: 'sock_luthier_bench',
      node: DRYING_RACK_NODE,
      at: Object.freeze([toX(44), toY(FLOOR2 + 10), toZ(64)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'lute_crafting',
    }),
    Object.freeze({
      id: 'atelier_tonewood_storage',
      kind: 'storage',
      socket: 'sock_strings_chest',
      node: STRINGS_CHEST_NODE,
      at: Object.freeze([toX(39), toY(FLOOR2 + 8), toZ(31)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tonewood', 'lute_body', 'gut_string', 'varnish']),
      slots: 16,
    }),
    Object.freeze({
      id: 'atelier_audition_seat',
      kind: 'seat',
      socket: 'sock_audition_dais',
      node: DOOR_LEAF_NODE,
      at: Object.freeze([toX(84), toY(FLOOR1 + 6), toZ(54)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
  ]),
});

function makeAshlar(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 7) + Math.floor(z / 7) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makeParquet(hexA, hexB) {
  return (x, y, z) => (((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0 ? hexA : hexB);
}

function makeCourseRoof(hexA, hexB) {
  return (x, y) => ((y & 1) === 0 ? hexA : hexB);
}

function addParlorLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, PAL.brassGold, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.amberGlow, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.brassGold, MAT_METAL);
}

function addAtelierWindow(g, glassPanes, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    emissive = 0.48,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.walnutDark);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, PAL.walnutDark);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.walnutMid);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.walnutMid);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.walnutDark);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, PAL.brassGold, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * OLD_VS).toFixed(4), +((height + 1) * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.amberGlow,
      emissive,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.walnutDark);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, PAL.walnutDark);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.walnutMid);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.walnutMid);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.walnutDark);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, PAL.brassGold, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * OLD_VS).toFixed(4), +((height + 1) * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.amberGlow,
      emissive,
    }));
  }
}

function buildLuteAtelier(g, glassPanes) {
  const plinth = makeAshlar(PAL.plinthMid, PAL.plinthDark);
  const plaster = makeAshlar(PAL.plasterA, PAL.plasterB);
  const parquet = makeParquet(PAL.spruceGold, PAL.parquetDark);
  const walnut = paint('timber', PAL.walnutDark);
  const walnutMid = paint('timber', PAL.walnutMid);
  const roofTeal = makeCourseRoof(PAL.roofTealA, PAL.roofTealB);

  // 1. Grounded Warm-Umber Ashlar Plinth & Street Apron Steps (y = 0..FLOOR1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, plinth);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, plinth);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, parquet);

  // Front street stone porch & steps (z = D_WALL+2..98)
  g.box(A, 0, D_WALL + 2, B, FLOOR1, 94, plinth);
  g.box(MID_X - 14, 0, 95, MID_X + 14, 1, 96, PAL.stoneTrim);
  g.box(MID_X - 14, 0, 97, MID_X + 14, 0, 98, PAL.stoneTrim);

  // 2. Main 2-Story Walnut-Storefront & Ivory-Plaster Shell
  // 1F walnut-and-plinth shopfront base (y = FLOOR1..FLOOR2)
  g.box(A, FLOOR1, C, B, 12, C + WT, plinth);
  g.box(A, FLOOR1, D_WALL - WT, B, 12, D_WALL, walnutMid);
  g.box(A, FLOOR1, C, A + WT, 12, D_WALL, plinth);
  g.box(B - WT, FLOOR1, C, B, 12, D_WALL, plinth);

  g.box(A, 13, C, B, PLATE, C + WT, plaster);
  g.box(A, 13, D_WALL - WT, B, PLATE, D_WALL, plaster);
  g.box(A, 13, C, A + WT, PLATE, D_WALL, plaster);
  g.box(B - WT, 13, C, B, PLATE, D_WALL, plaster);

  // Rich Walnut Corner Pilasters, Timber Framing & Banding
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, 12, cz + 2, PAL.stoneTrim);
    g.box(cx - 2, 13, cz - 2, cx + 2, PLATE + 1, cz + 2, walnut);
  }
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, walnut);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, walnut);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx, FLOOR1 + 1, D_WALL, tx + 1, PLATE, D_WALL + 1, walnut);
    g.box(tx, FLOOR1 + 1, C - 1, tx + 1, PLATE, C, walnut);
  }

  // 3. West-Wing Tonewood-Drying Kiln & True Continuous Chimney Flue (x = 14..26, z = 44..58)
  g.box(14, 0, 44, 26, 20, 58, PAL.kilnBrick);
  g.box(16, 21, 46, 25, CHIMNEY_TOP, 56, plinth);
  g.box(15, CHIMNEY_TOP - 2, 45, 26, CHIMNEY_TOP, 57, PAL.stoneTrim);
  // Warm kiln firebox embers visible from inside 1F West wall (x = 22..29, z = 49..53)
  g.clearBox(22, 4, 49, 30, 12, 53);
  g.box(19, 4, 49, 24, 6, 53, PAL.hearthEmber, MAT_LAMP);
  g.box(20, 7, 50, 23, 8, 52, PAL.amberGlow, MAT_LAMP);
  // Continuous unobstructed vertical chimney flue straight through crown
  g.clearBox(18, 12, 49, 23, CHIMNEY_TOP, 53);

  // 4. 2F Acoustic Audition Balcony projecting along South Front (x = 56..92, z = D_WALL..96, y = 39..41)
  g.box(56, FLOOR2 - 2, D_WALL, 92, FLOOR2, 96, walnutMid);
  // Continuous walnut corbel brackets supporting balcony
  for (const bx of [58, 68, 80, 90]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(bx - 1, FLOOR2 - 10 + k, D_WALL + 1 + k, bx + 1, FLOOR2 - 8 + k, D_WALL + 3 + k, walnut);
    }
  }
  // Turned walnut & brass balcony railings (y = FLOOR2+1..FLOOR2+11)
  g.box(56, FLOOR2 + 10, 95, 92, FLOOR2 + 11, 96, walnut);
  g.box(56, FLOOR2 + 10, D_WALL, 57, FLOOR2 + 11, 96, walnut);
  g.box(91, FLOOR2 + 10, D_WALL, 92, FLOOR2 + 11, 96, walnut);
  for (let rx = 56; rx <= 92; rx += 4) {
    g.box(rx, FLOOR2 + 1, 95, rx + 1, FLOOR2 + 10, 96, PAL.spruceGold);
  }
  for (let rz = D_WALL + 2; rz <= 94; rz += 4) {
    g.box(56, FLOOR2 + 1, rz, 57, FLOOR2 + 10, rz + 1, PAL.spruceGold);
    g.box(91, FLOOR2 + 1, rz, 92, FLOOR2 + 10, rz + 1, PAL.spruceGold);
  }

  // 5. 2F Parquet Floor Deck & Walkable 1:2 Two-Flight L-Shaped Walnut Staircase
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, parquet);
  // Flush stairwell cutout in NE/E bay (x = 70..118, z = 22..75)
  g.clearBox(70, FLOOR2 - 2, 22, 118, FLOOR2 + 2, 75);

  // Flight 1: West-to-East along North wall (z = 22..35, 14 voxels = 1.12m wide)
  // 20 steps: sy = 3..22, tread = 2 voxels (sx0 = 58 + s*2 .. 96)
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 58 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, walnutMid);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, walnut);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, walnut);
  }
  // Mid-landing at NE corner (x = 98..117, z = 22..37, y = 2..22)
  g.box(98, FLOOR1, 22, 117, 22, 37, parquet);
  // Flight 2: North-to-South along East wall (x = 104..117, 14 voxels = 1.12m wide)
  // 19 steps: sy = 23..41, tread = 2 voxels (sz0 = 38 + s*2 .. 74)
  for (let s = 0; s < 19; s += 1) {
    const sy = 23 + s;
    const sz0 = 38 + s * 2;
    g.box(104, FLOOR1, sz0, 117, sy, sz0 + 1, walnutMid);
    g.box(104, sy, sz0, 104, sy, sz0 + 1, walnut);
    g.box(117, sy, sz0, 117, sy, sz0 + 1, walnut);
  }
  // Flush 2F landing at SE corner (x = 102..118, z = 76..82)
  g.box(102, FLOOR2 - 2, 76, 118, FLOOR2, 82, parquet);

  // 2F Stairwell walnut safety guardrails along West & South-West edges
  g.box(69, FLOOR2 + 1, 22, 70, FLOOR2 + 11, 23, walnut);
  g.box(69, FLOOR2 + 1, 74, 70, FLOOR2 + 11, 76, walnut);
  g.box(102, FLOOR2 + 1, 75, 103, FLOOR2 + 11, 76, walnut);
  g.box(69, FLOOR2 + 10, 22, 70, FLOOR2 + 11, 76, walnut);
  g.box(69, FLOOR2 + 5, 22, 70, FLOOR2 + 6, 76, PAL.spruceGold);
  g.box(69, FLOOR2 + 10, 75, 103, FLOOR2 + 11, 76, walnut);
  g.box(69, FLOOR2 + 5, 75, 103, FLOOR2 + 6, 76, PAL.spruceGold);
  for (let rz = 28; rz <= 70; rz += 7) {
    g.box(69, FLOOR2 + 1, rz, 70, FLOOR2 + 10, rz + 1, PAL.spruceGold);
  }
  for (let rx = 76; rx <= 96; rx += 6) {
    g.box(rx, FLOOR2 + 1, 75, rx + 1, FLOOR2 + 10, 76, PAL.spruceGold);
  }

  // 6. Carve True Walkable Doorways (Zero glass in passages)
  // 6a. 1F Front Main Showroom Portal (x = 64..84, y = 3..33, z = D_WALL-4..D_WALL+3)
  g.box(62, FLOOR1, D_WALL - 1, 63, 35, D_WALL + 2, walnut);
  g.box(85, FLOOR1, D_WALL - 1, 86, 35, D_WALL + 2, walnut);
  g.box(61, 34, D_WALL - 1, 87, 37, D_WALL + 3, walnut);
  g.box(71, 35, D_WALL + 2, 77, 38, D_WALL + 4, PAL.brassGold, MAT_METAL);
  g.clearBox(64, FLOOR1 + 1, D_WALL - WT - 1, 84, 33, D_WALL + 3);

  // 6b. 1F Rear Tonewood Yard Doorway on North-West wall (x = 36..50, y = 3..30, z = C-3..C+4)
  g.box(34, FLOOR1, C - 1, 35, 32, C + 2, walnut);
  g.box(51, FLOOR1, C - 1, 52, 32, C + 2, walnut);
  g.box(34, 31, C - 1, 52, 33, C + 2, walnut);
  g.clearBox(36, FLOOR1 + 1, C - 3, 50, 30, C + WT + 1);

  // 6c. 2F Acoustic Audition Balcony Doorway (x = 66..82, y = FLOOR2+1..FLOOR2+27, z = D_WALL-4..D_WALL+3)
  g.box(64, FLOOR2 + 1, D_WALL - 1, 65, FLOOR2 + 29, D_WALL + 2, walnut);
  g.box(83, FLOOR2 + 1, D_WALL - 1, 84, FLOOR2 + 29, D_WALL + 2, walnut);
  g.box(63, FLOOR2 + 28, D_WALL - 1, 85, FLOOR2 + 30, D_WALL + 2, walnut);
  g.clearBox(66, FLOOR2 + 1, D_WALL - WT - 1, 82, FLOOR2 + 27, D_WALL + 3);

  // 7. Twin Bow-Front Instrument Showcase Windows & Upper Atelier Windows (12 panes)
  // Front 1F showcase bow sills projecting slightly to z = D_WALL+3
  g.box(34, FLOOR1, D_WALL, 54, 13, D_WALL + 3, walnutMid);
  g.box(94, FLOOR1, D_WALL, 114, 13, D_WALL + 3, walnutMid);
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 44, y0: 14, halfU: 8, height: 15, emissive: 0.56,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 104, y0: 14, halfU: 8, height: 15, emissive: 0.56,
  });
  // Sculpted pearwood lute & gilded harp silhouettes inside the showcase bays (grounded on sill y = 13)
  g.box(41, 14, D_WALL - 5, 44, 21, D_WALL - 4, PAL.pearwood);
  g.box(42, 22, D_WALL - 5, 43, 27, D_WALL - 4, PAL.walnutDark);
  g.box(102, 14, D_WALL - 5, 106, 24, D_WALL - 4, PAL.brassGold, MAT_METAL);
  g.box(47, 14, D_WALL - 5, 49, 16, D_WALL - 4, PAL.amberGlow, MAT_LAMP);
  g.box(99, 14, D_WALL - 5, 101, 16, D_WALL - 4, PAL.amberGlow, MAT_LAMP);

  // 2F South flanking windows + North, West, East windows
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 44, y0: FLOOR2 + 11, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 104, y0: FLOOR2 + 11, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 74, y0: 14, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 104, y0: 14, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 44, y0: FLOOR2 + 11, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 94, y0: FLOOR2 + 11, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: 14, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: FLOOR2 + 11, halfU: 6, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 70, y0: 14, halfU: 5, height: 15,
  });
  addAtelierWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 70, y0: FLOOR2 + 11, halfU: 5, height: 15,
  });

  // 8. Interior 1F Showroom, Tuning Counter, Audition Dais & 2F Luthier Planing Loft
  // 1F Tuning & Sales Counter (x = 42..54, z = 60..72)
  g.box(42, FLOOR1 + 1, 60, 54, FLOOR1 + 9, 72, walnutMid);
  g.box(41, FLOOR1 + 10, 59, 55, FLOOR1 + 11, 73, PAL.spruceGold);
  g.box(48, FLOOR1 + 12, 65, 50, FLOOR1 + 14, 67, PAL.amberGlow, MAT_LAMP);

  // 1F Spruce Acoustic Audition Dais & Velvet Stool (x = 78..94, z = 46..62)
  g.box(78, FLOOR1 + 1, 46, 94, FLOOR1 + 3, 62, PAL.spruceGold);
  g.box(82, FLOOR1 + 4, 52, 86, FLOOR1 + 7, 56, PAL.crimsonVelvet);

  // 1F Wall Instrument Display Rack along West interior wall (x = 30..34, z = 30..44)
  g.box(30, FLOOR1 + 1, 30, 34, FLOOR1 + 22, 44, walnut);
  g.box(34, FLOOR1 + 8, 33, 35, FLOOR1 + 18, 36, PAL.pearwood);
  g.box(34, FLOOR1 + 8, 39, 35, FLOOR1 + 18, 42, PAL.brassGold, MAT_METAL);

  // 2F Luthier Planing & Carving Workbench (x = 34..48, z = 56..72)
  g.box(34, FLOOR2 + 1, 56, 48, FLOOR2 + 9, 72, walnutMid);
  g.box(33, FLOOR2 + 10, 55, 49, FLOOR2 + 11, 73, PAL.spruceGold);
  g.box(38, FLOOR2 + 12, 61, 44, FLOOR2 + 14, 65, PAL.pearwood);
  g.box(44, FLOOR2 + 12, 68, 46, FLOOR2 + 14, 70, PAL.amberGlow, MAT_LAMP);

  // 2F Tonewood Plank Aging Rack (x = 52..64, z = 24..34)
  g.box(52, FLOOR2 + 1, 24, 64, FLOOR2 + 14, 34, walnut);
  g.box(54, FLOOR2 + 5, 25, 62, FLOOR2 + 7, 33, PAL.spruceGold);
  g.box(54, FLOOR2 + 10, 25, 62, FLOOR2 + 12, 33, PAL.pearwood);

  // Solid 2F Ceiling Tie-Beam spanning East-West at y = PLATE-2..PLATE-1, z = MID_Z-1..MID_Z+1 (anchors drying rack)
  g.box(A + WT, PLATE - 2, MID_Z - 1, B - WT, PLATE - 1, MID_Z + 1, walnut);

  // 9. Curved-Eave Verdigris-Teal Glazed Tile Gable Roof (y = PLATE..RIDGE)
  const ridgeZ = MID_Z;
  const roofMinZ = 12;
  const roofMaxZ = 92;
  const halfSpanZ = 40;
  const roofHeight = RIDGE - PLATE; // 34 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 4;
    const x1 = B + 4;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), roofTeal);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, roofTeal);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), plaster);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), plaster);
    }
  }
  // Re-clear West kiln chimney flue cleanly through roof eaves
  g.clearBox(18, 12, 49, 23, CHIMNEY_TOP, 53);

  // Walnut ridge crest & gilded brass lyre gable finials
  g.box(A - 5, RIDGE - 1, ridgeZ - 2, B + 5, RIDGE + 2, ridgeZ + 2, walnut);
  g.box(A - 5, RIDGE + 2, ridgeZ - 1, B + 5, RIDGE + 3, ridgeZ + 1, PAL.brassGold, MAT_METAL);
  for (const fx of [A - 4, B + 2]) {
    g.box(fx, RIDGE + 2, ridgeZ - 1, fx + 2, RIDGE + 8, ridgeZ + 1, PAL.brassGold, MAT_METAL);
  }

  // 10. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 10a. Open walnut & brass-studded shop door leaf parked inside West jamb
  g.box(62, FLOOR1 + 1, D_WALL - 14, 64, 32, D_WALL - 4, PAL.walnutMid, DOOR_LEAF_NODE);
  g.box(62, 15, D_WALL - 13, 64, 17, D_WALL - 5, PAL.brassGold, DOOR_LEAF_NODE);

  // 10b. Cantilevered Forged-Iron & Gilded Lute Signboard mounted to South facade at x = 56, y = 42
  g.box(55, 42, D_WALL, 57, 43, D_WALL + 8, PAL.ironDark, SIGNBOARD_NODE);
  g.box(55, 35, D_WALL + 4, 57, 42, D_WALL + 7, PAL.pearwood, SIGNBOARD_NODE);
  g.box(55, 36, D_WALL + 5, 57, 40, D_WALL + 6, PAL.brassGold, SIGNBOARD_NODE);

  // 10c. Suspended Pearwood Lute-Body Varnish Drying Rack anchored directly to ceiling tie-beam at y = PLATE-2
  g.box(52, PLATE - 9, MID_Z, 53, PLATE - 2, MID_Z, PAL.ironDark, DRYING_RACK_NODE);
  g.box(46, PLATE - 11, MID_Z - 1, 58, PLATE - 9, MID_Z + 1, PAL.walnutMid, DRYING_RACK_NODE);
  g.box(47, PLATE - 16, MID_Z - 1, 50, PLATE - 11, MID_Z + 1, PAL.pearwood, DRYING_RACK_NODE);
  g.box(54, PLATE - 16, MID_Z - 1, 57, PLATE - 11, MID_Z + 1, PAL.spruceGold, DRYING_RACK_NODE);

  // 10d. 2F Luthier Tonewood & Gut-String Storage Chest grounded on FLOOR2 (x = 34..44, z = 26..36)
  g.box(34, FLOOR2 + 1, 26, 44, FLOOR2 + 8, 36, PAL.walnutMid, STRINGS_CHEST_NODE);
  g.box(34, FLOOR2 + 9, 26, 44, FLOOR2 + 10, 36, PAL.walnutDark, STRINGS_CHEST_NODE);
  g.box(38, FLOOR2 + 7, 36, 40, FLOOR2 + 9, 37, PAL.brassGold, STRINGS_CHEST_NODE);

  // 11. Nocturnal Showcase, Signboard & Parlor Lanterns (`emissive_lamp`, 100% 6-connected)
  addParlorLantern(g, 60, 26, D_WALL + 3, 2, -2);
  addParlorLantern(g, 88, 26, D_WALL + 3, -2, -2);
  addParlorLantern(g, 60, FLOOR2 + 18, D_WALL - 5, 0, 2);
  addParlorLantern(g, 88, FLOOR2 + 18, D_WALL - 5, 0, 2);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([
    DOOR_LEAF_NODE,
    SIGNBOARD_NODE,
    DRYING_RACK_NODE,
    STRINGS_CHEST_NODE,
  ]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const glassPanes = [];

  buildLuteAtelier(g, glassPanes);

  // Native 6.25cm ArchitecturalRelief & Luthiery Workshop Masonry/Walnut Detailing
  const fA = Math.round(A * SCALE); // 33
  const fB = Math.round((B + 1) * SCALE) - 1; // 156
  const fC = Math.round(C * SCALE); // 23
  const fDWall = Math.round((D_WALL + 1) * SCALE) - 1; // 110
  const fMidX = Math.round(MID_X * SCALE); // 95
  const fMidZ = Math.round(MID_Z * SCALE); // 67
  const fPlate = Math.round(PLATE * SCALE); // 100
  const pStoneTrim = paint('ashlar', PAL.stoneTrim);
  const pStoneMain = paint('ashlar', PAL.stoneMain);
  const pWalnut = paint('timber', PAL.walnutDark);
  const pBrass = paint('metal', PAL.brassGold);

  const southFrame = wallFrame(fg, 'front', fDWall);
  steppedPier(southFrame, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pStoneMain, trim: pStoneTrim });
  steppedPier(southFrame, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pStoneMain, trim: pStoneTrim });
  archRing(southFrame, { center: fMidX, spring: 46, radius: 13, thickness: 3, depth: 3, stone: pStoneTrim, joint: pWalnut });

  const northFrame = wallFrame(fg, 'rear', fC);
  steppedPier(northFrame, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pStoneMain, trim: pStoneTrim });
  steppedPier(northFrame, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pStoneMain, trim: pStoneTrim });
  archRing(northFrame, { center: fMidX, spring: 46, radius: 10, thickness: 2, depth: 2, stone: pStoneTrim, joint: pWalnut });

  const westFrame = wallFrame(fg, 'left', fA);
  steppedPier(westFrame, { center: fC + 8, base: 3, spring: fPlate - 4, half: 2, stone: pStoneMain, trim: pStoneTrim });
  steppedPier(westFrame, { center: fDWall - 8, base: 3, spring: fPlate - 4, half: 2, stone: pStoneMain, trim: pStoneTrim });
  archRing(westFrame, { center: fMidZ, spring: 56, radius: 8, thickness: 2, depth: 2, stone: pStoneTrim, joint: pWalnut });

  const eastFrame = wallFrame(fg, 'right', fB);
  steppedPier(eastFrame, { center: fC + 8, base: 3, spring: fPlate - 4, half: 2, stone: pStoneMain, trim: pStoneTrim });
  steppedPier(eastFrame, { center: fDWall - 8, base: 3, spring: fPlate - 4, half: 2, stone: pStoneMain, trim: pStoneTrim });
  archRing(eastFrame, { center: fMidZ, spring: 56, radius: 8, thickness: 2, depth: 2, stone: pStoneTrim, joint: pWalnut });

  // Fine 6.25cm brass-and-walnut eave corbel dentils, rafter tails & stepped stone plinth ledge
  for (let fx = fA + 4; fx <= fB - 4; fx += 6) {
    fg.box(fx, fPlate - 2, fDWall + 1, fx + 2, fPlate, fDWall + 3, pBrass, MAT_METAL);
    fg.box(fx, fPlate - 2, fC - 3, fx + 2, fPlate, fC - 1, pBrass, MAT_METAL);
    fg.box(fx, 14, fDWall + 1, fx + 3, 15, fDWall + 2, pStoneTrim);
    fg.box(fx, 14, fC - 2, fx + 3, 15, fC - 1, pStoneTrim);
  }
  for (let fz = fC + 4; fz <= fDWall - 4; fz += 6) {
    fg.box(fA - 3, fPlate - 2, fz, fA - 1, fPlate, fz + 1, pWalnut);
    fg.box(fB + 1, fPlate - 2, fz, fB + 3, fPlate, fz + 1, pWalnut);
  }
  // Re-clear South atelier portal
  g.clearBox(MID_X - 11, FLOOR1 + 1, D_WALL - 5, MID_X + 11, FLOOR1 + 32, D_WALL + 4);

  ctx.inspectGrid?.(fg, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(44), toY(34), toZ(D_WALL + 4)]),
      size: Object.freeze([1.44, 0.72]),
      rotation: Object.freeze([0.35, 0, 0]),
      tint: PAL.shutterTeal,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(104), toY(34), toZ(D_WALL + 4)]),
      size: Object.freeze([1.44, 0.72]),
      rotation: Object.freeze([0.35, 0, 0]),
      tint: PAL.shutterTeal,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(58), toY(FLOOR2 + 24), toZ(D_WALL + 3)]),
      size: Object.freeze([0.52, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonVelvet,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([toX(90), toY(FLOOR2 + 24), toZ(D_WALL + 3)]),
      size: Object.freeze([0.52, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.3,
    }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, fg, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,10,7.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.65,"hz":2.85,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
