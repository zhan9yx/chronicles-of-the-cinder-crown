/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_catfolk_canopy_walkway_house.js
 * Phase 3 (P3B27 Seat 1) - Catfolk Canopy Walkway House (`c7_homeb_catfolk_canopy_walkway_house`).
 *
 * Preserves the woodland Catfolk canopy walkway house aesthetic:
 * - Moss-streaked forest boulder footings, gnarled root-buttress corner trunk columns,
 *   and sturdy timber stilt pilings grounded solidly to y = 0.
 * - Warm cedar-plank 1F reception and climbing-perch hall, cream-bark plaster 2F living
 *   loft with dark-bark timber framing, and wrap-around cantilevered bamboo-rattan
 *   canopy walkway gallery supported by continuous branch corbels.
 * - Swept-eave wood-shingle and moss-shingle pitched roof with woven-mat gables,
 *   6-connected canopy bough foliage clusters, hanging woven banners and wind-chimes,
 *   and nocturnal vine-basket warm lanterns (`emissive_lamp`).
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable two-flight L-shaped
 *   timber staircase linking 1F (+0.16m) to 2F canopy loft and walkway gallery (+3.28m)
 *   with >= 2.0m headroom and zero floating voxels.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_catfolk_canopy_walkway_house';

const VS = 0.08;
const GRID_W = 128;
const GRID_H = 126;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 112; // +8.96m

const A = 20;
const B = 108;
const C = 18;
const D_WALL = 86;
const MID_X = 64;
const WT = 4;

const FRONT_DOOR_NODE = 'catfolk_entry_door_leaf';
const WINDCHIME_NODE = 'catfolk_windchime_frame';
const HAMMOCK_NODE = 'catfolk_loft_hammock';
const CHEST_NODE = 'catfolk_rattan_chest';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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
  shortName: 'catfolk_canopy_walkway_house',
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
    width: +(21 * VS).toFixed(4),
    height: +(31 * VS).toFixed(4),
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
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'woodland_perch_reception_hall',
      name: '一层林间接待与攀爬栖木厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'catfolk_reception',
    }),
    Object.freeze({
      id: 'canopy_walkway_hammock_loft',
      name: '二层树冠栈道起居与吊床阁',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'catfolk_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FRONT_DOOR_NODE,
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(54), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.45,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: WINDCHIME_NODE,
    node: WINDCHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(MID_X), toY(PLATE - 4), toZ(96)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: HAMMOCK_NODE,
    node: HAMMOCK_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(36), toY(FLOOR2 + 9), toZ(35)]),
    amplitudeRad: 0.11,
    speedRadPerSec: 1.1,
  }),
  Object.freeze({
    id: CHEST_NODE,
    node: CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(30), toY(FLOOR1 + 9), toZ(24)]),
    minAngleRad: 0,
    maxAngleRad: 1.25,
    speedRadPerSec: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'catfolk_canopy_walkway_house',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'rattan_basket_chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'entry_front',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'reception_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(65) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(76) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'tea_hearth',
      kind: 'station',
      position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(41), y: FLOOR1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(48), y: FLOOR1_M, z: toZ(54) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'rattan_storage',
      kind: 'storage',
      position: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(29) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(40) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'hammock_loft',
      kind: 'rest',
      position: Object.freeze({ x: toX(36), y: FLOOR2_M, z: toZ(35) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: FLOOR2_M, z: toZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: FLOOR2_M, z: toZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: FLOOR2_M, z: toZ(46) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'canopy_entry_door',
      kind: 'door',
      socket: 'entry_front',
      node: FRONT_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 15), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'canopy_reception_counter',
      kind: 'counter',
      socket: 'reception_counter',
      node: WINDCHIME_NODE,
      at: Object.freeze([toX(37), toY(FLOOR1 + 11), toZ(65)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'canopy_tea_station',
      kind: 'station',
      socket: 'tea_hearth',
      node: WINDCHIME_NODE,
      at: Object.freeze([toX(37), toY(FLOOR1 + 6), toZ(54)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'woodland_tea',
    }),
    Object.freeze({
      id: 'canopy_rattan_chest',
      kind: 'storage',
      socket: 'rattan_storage',
      node: CHEST_NODE,
      at: Object.freeze([toX(30), toY(FLOOR1 + 8), toZ(29)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb', 'fish', 'woven_cloth', 'provision']),
      slots: 12,
    }),
    Object.freeze({
      id: 'canopy_hammock_rest',
      kind: 'rest',
      socket: 'hammock_loft',
      node: HAMMOCK_NODE,
      at: Object.freeze([toX(36), toY(FLOOR2 + 8), toZ(35)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeMossStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    const seam = (((x + z + course * 5) % 11) + 11) % 11;
    if (y % 5 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makePlaster(hex) {
  const base = paint('plaster', hex);
  return (x, y, z) => base(x, y, z);
}

function makeShingle(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function makeFoliage(hexA, hexB) {
  const dark = shadeColorHex(hexA, 0.9);
  const light = shadeColorHex(hexB, 1.05);
  return (x, y, z) => {
    const h = (((x * 13 + y * 7 + z * 17) % 5) + 5) % 5;
    if (h === 0) return dark;
    if (h === 4) return light;
    return hexA;
  };
}

function addWallBasketLantern(g, x, y, z, mountDx, mountDz, rattan, lamp) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, rattan);
  g.box(x, y + 2, z, x, y + 3, z, rattan);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, rattan);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, rattan);
}

function addCeilingBasketLantern(g, x, yBottom, yCeiling, z, rattan, lamp) {
  g.box(x, yBottom + 3, z, x, yCeiling, z, rattan);
  g.box(x - 1, yBottom + 2, z - 1, x + 1, yBottom + 2, z + 1, rattan);
  g.box(x - 1, yBottom, z - 1, x + 1, yBottom + 1, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, yBottom - 1, z - 1, x + 1, yBottom - 1, z + 1, rattan);
}

function addWindowCutout(g, glassPanes, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    mullionFn,
    tint = 0xffe4b2,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFn);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFn);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint,
      emissive: 0.45,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, frameFn);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameFn);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameFn);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFn);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFn);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint,
      emissive: 0.45,
    }));
  }
}

function buildMainStructure(g, pal, glassPanes) {
  const {
    mossStone,
    boulderFoot,
    barkLog,
    honeyCedar,
    rattan,
    barkPlaster,
    floorTimber,
    mossShingle,
    woodShingle,
    foliage,
    brass,
    hammockCloth,
    ochreCloth,
    lamp,
  } = pal;

  // 1. Grounded Moss-Boulder & Stilt Platform Plinth (y = 0..FLOOR1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, boulderFoot);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, mossStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, floorTimber);

  // Front grounded timber stilt porch deck (z = D_WALL+2..100) + entry steps (z = 101..104)
  g.box(A - 6, 0, D_WALL + 2, B + 6, 1, 100, boulderFoot);
  g.box(A - 6, FLOOR1, D_WALL + 2, B + 6, FLOOR1, 100, floorTimber);
  g.box(MID_X - 14, 0, 101, MID_X + 14, 1, 102, mossStone);
  g.box(MID_X - 14, 0, 103, MID_X + 14, 0, 104, mossStone);

  // 2. Four Gnarled Root-Buttress Trunk Columns grounded solidly down to y = 0
  const corners = [
    [A - 2, C - 2, -1, -1],
    [B + 2, C - 2, 1, -1],
    [A - 2, D_WALL + 2, -1, 1],
    [B + 2, D_WALL + 2, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    g.box(cx - 4, 0, cz - 4, cx + 4, 7, cz + 4, boulderFoot);
    g.box(cx - 3, 4, cz - 3, cx + 3, PLATE + 4, cz + 3, barkLog);
    g.box(cx + sx * 3, 0, cz - 2, cx + sx * 6, 10, cz + 2, barkLog);
    g.box(cx - 2, 0, cz + sz * 3, cx + 2, 10, cz + sz * 6, barkLog);
  }

  // 3. Main 2-Story Hollow Walkable Shell
  g.box(A, FLOOR1, C, B, FLOOR2, C + WT, honeyCedar);
  g.box(A, FLOOR1, D_WALL - WT, B, FLOOR2, D_WALL, honeyCedar);
  g.box(A, FLOOR1, C, A + WT, FLOOR2, D_WALL, honeyCedar);
  g.box(B - WT, FLOOR1, C, B, FLOOR2, D_WALL, honeyCedar);

  // 2F Floor Slab + Wrap-Around Cantilevered Canopy Walkway Gallery (y = 39..41)
  g.box(12, FLOOR2 - 2, C - 2, B + 8, FLOOR2, 98, floorTimber);
  g.clearBox(A + WT + 1, FLOOR2 + 1, C + WT + 1, B - WT - 1, PLATE - 2, D_WALL - WT - 1);

  // 2F cream-bark plaster walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, barkPlaster);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, barkPlaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, barkPlaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, barkPlaster);

  // Dark-bark timber ring tie-beams and exterior framing studs
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, barkLog);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, floorTimber);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, barkLog);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  for (let tx = A + 14; tx <= B - 14; tx += 15) {
    g.box(tx - 1, FLOOR1 + 1, D_WALL - 1, tx + 1, PLATE, D_WALL + 1, barkLog);
    g.box(tx - 1, FLOOR1 + 1, C - 1, tx + 1, PLATE, C + 1, barkLog);
  }
  for (let tz = C + 14; tz <= D_WALL - 14; tz += 16) {
    g.box(A - 1, FLOOR1 + 1, tz - 1, A + 1, PLATE, tz + 1, barkLog);
    g.box(B - 1, FLOOR1 + 1, tz - 1, B + 1, PLATE, tz + 1, barkLog);
  }

  // 4. Grounded Woodland Stilt Pilings & Corbels Supporting Canopy Walkway Gallery
  const frontPostsX = [14, 34, 50, 78, 94, 114];
  for (const px of frontPostsX) {
    g.box(px - 2, 0, 95, px + 2, 4, 99, boulderFoot);
    g.box(px - 1, 2, 96, px + 1, PLATE - 2, 98, barkLog);
  }
  for (const pz of [22, 44, 66, 84]) {
    g.box(12, 0, pz - 2, 16, 4, pz + 2, boulderFoot);
    g.box(13, 2, pz - 1, 15, FLOOR2 + 12, pz + 1, barkLog);
    g.box(112, 0, pz - 2, 116, 4, pz + 2, boulderFoot);
    g.box(113, 2, pz - 1, 115, FLOOR2 + 12, pz + 1, barkLog);
  }

  for (const px of [24, 42, 86, 104]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(px - 1, FLOOR2 - 12 + k, D_WALL + 1 + k, px + 1, FLOOR2 - 10 + k, D_WALL + 3 + k, barkLog);
    }
  }
  g.box(12, PLATE - 4, 95, 116, PLATE - 2, 99, barkLog);
  for (const px of frontPostsX) {
    g.box(px - 1, PLATE - 4, D_WALL, px + 1, PLATE - 2, 98, barkLog);
  }

  // Woven-rattan & bamboo walkway railings around the 2F canopy gallery
  g.box(13, FLOOR2 + 10, 97, 115, FLOOR2 + 11, 98, rattan);
  g.box(13, FLOOR2 + 5, 97, 115, FLOOR2 + 6, 98, rattan);
  g.box(13, FLOOR2 + 1, 97, 115, FLOOR2 + 2, 98, barkLog);
  for (let rx = 16; rx <= 112; rx += 6) {
    g.box(rx, FLOOR2 + 1, 97, rx + 1, FLOOR2 + 10, 98, rattan);
  }
  g.box(13, FLOOR2 + 10, 18, 14, FLOOR2 + 11, 97, rattan);
  g.box(13, FLOOR2 + 5, 18, 14, FLOOR2 + 6, 97, rattan);
  g.box(13, FLOOR2 + 1, 18, 14, FLOOR2 + 2, 97, barkLog);
  for (let rz = 20; rz <= 94; rz += 6) {
    g.box(13, FLOOR2 + 1, rz, 14, FLOOR2 + 10, rz + 1, rattan);
  }
  g.box(114, FLOOR2 + 10, 18, 115, FLOOR2 + 11, 97, rattan);
  g.box(114, FLOOR2 + 5, 18, 115, FLOOR2 + 6, 97, rattan);
  g.box(114, FLOOR2 + 1, 18, 115, FLOOR2 + 2, 97, barkLog);
  for (let rz = 20; rz <= 94; rz += 6) {
    g.box(114, FLOOR2 + 1, rz, 115, FLOOR2 + 10, rz + 1, rattan);
  }

  // 5. Walkable 1:2 L-Shaped Interior Timber Staircase (FLOOR1 = 2 -> FLOOR2 = 41)
  g.clearBox(58, FLOOR2 - 2, 22, 104, FLOOR2 + 2, 75);

  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 42 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, floorTimber);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, barkLog);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, barkLog);
  }
  g.box(82, FLOOR1, 22, 103, 22, 37, floorTimber);
  for (let s = 0; s < 19; s += 1) {
    const sy = 23 + s;
    const sz0 = 38 + s * 2;
    g.box(89, FLOOR1, sz0, 103, sy, sz0 + 1, floorTimber);
    g.box(89, sy, sz0, 89, sy, sz0 + 1, barkLog);
    g.box(103, sy, sz0, 103, sy, sz0 + 1, barkLog);
  }
  g.box(86, FLOOR2 - 2, 76, 104, FLOOR2, 82, floorTimber);

  g.box(57, FLOOR2 + 1, 22, 58, FLOOR2 + 11, 23, barkLog);
  g.box(57, FLOOR2 + 1, 74, 58, FLOOR2 + 11, 76, barkLog);
  g.box(86, FLOOR2 + 1, 75, 87, FLOOR2 + 11, 76, barkLog);
  g.box(57, FLOOR2 + 10, 22, 58, FLOOR2 + 11, 76, rattan);
  g.box(57, FLOOR2 + 5, 22, 58, FLOOR2 + 6, 76, rattan);
  g.box(57, FLOOR2 + 10, 75, 87, FLOOR2 + 11, 76, rattan);
  g.box(57, FLOOR2 + 5, 75, 87, FLOOR2 + 6, 76, rattan);
  for (let rz = 28; rz <= 70; rz += 7) {
    g.box(57, FLOOR2 + 1, rz, 58, FLOOR2 + 10, rz + 1, rattan);
  }
  for (let rx = 64; rx <= 82; rx += 6) {
    g.box(rx, FLOOR2 + 1, 75, rx + 1, FLOOR2 + 10, 76, rattan);
  }

  // 6. Carve True Walkable Doorways (Zero glass in passage)
  g.box(52, FLOOR1, D_WALL - 1, 53, 35, D_WALL + 2, barkLog);
  g.box(75, FLOOR1, D_WALL - 1, 76, 35, D_WALL + 2, barkLog);
  g.box(51, 34, D_WALL - 1, 77, 37, D_WALL + 3, barkLog);
  g.box(55, 36, D_WALL + 2, 73, 37, D_WALL + 3, brass);
  g.clearBox(54, FLOOR1 + 1, D_WALL - WT - 1, 74, 33, D_WALL + 3);

  g.box(54, FLOOR2 + 1, D_WALL - 1, 55, FLOOR2 + 29, D_WALL + 2, barkLog);
  g.box(73, FLOOR2 + 1, D_WALL - 1, 74, FLOOR2 + 29, D_WALL + 2, barkLog);
  g.box(53, FLOOR2 + 28, D_WALL - 1, 75, FLOOR2 + 30, D_WALL + 2, barkLog);
  g.clearBox(56, FLOOR2 + 1, D_WALL - WT - 1, 72, FLOOR2 + 27, D_WALL + 3);

  // 7. Timber-Lattice Windows with Warm Nocturnal Glass Panes (12 panes)
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 36, y0: 14, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 92, y0: 14, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 52, y0: 14, halfU: 7, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 60, y0: 14, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 36, y0: 14, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 88, y0: 14, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 36, y0: FLOOR2 + 11, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 92, y0: FLOOR2 + 11, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 52, y0: FLOOR2 + 11, halfU: 7, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: FLOOR2 + 11, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 40, y0: FLOOR2 + 11, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 84, y0: FLOOR2 + 11, halfU: 6, height: 15, frameFn: barkLog, mullionFn: rattan,
  });

  // 8. Interior Furnishings (All grounded solidly on FLOOR1 or FLOOR2)
  g.box(46, FLOOR1, 56, 80, FLOOR1, 76, ochreCloth);
  g.box(50, FLOOR1, 60, 76, FLOOR1, 72, hammockCloth);

  g.box(29, FLOOR1 + 1, 43, 31, FLOOR2 - 3, 45, barkLog);
  g.box(25, 11, 41, 33, 12, 47, rattan);
  g.box(28, 21, 40, 36, 22, 47, rattan);
  g.box(25, 30, 42, 33, 31, 48, rattan);

  g.box(26, FLOOR1 + 1, 63, 46, FLOOR1 + 10, 68, honeyCedar);
  g.box(25, FLOOR1 + 11, 62, 47, FLOOR1 + 12, 69, rattan);

  g.box(34, FLOOR1 + 1, 51, 40, FLOOR1 + 5, 57, mossStone);
  g.box(35, FLOOR1 + 6, 52, 39, FLOOR1 + 6, 56, barkLog);
  g.box(36, FLOOR1 + 7, 53, 38, FLOOR1 + 7, 55, lamp, 'emissive_lamp');

  g.box(26, FLOOR2 + 1, 33, 28, FLOOR2 + 14, 37, barkLog);
  g.box(44, FLOOR2 + 1, 33, 46, FLOOR2 + 14, 37, barkLog);
  g.box(26, FLOOR2 + 1, 34, 46, FLOOR2 + 3, 36, barkLog);

  g.box(28, FLOOR2, 56, 44, FLOOR2, 68, ochreCloth);
  g.box(32, FLOOR2 + 1, 59, 40, FLOOR2 + 5, 65, honeyCedar);
  g.box(31, FLOOR2 + 6, 58, 41, FLOOR2 + 6, 66, rattan);

  // 9. Named Kinetic & Interactive Submeshes (100% 6-connected to main structure)
  g.box(53, FLOOR1 + 1, D_WALL - 14, 55, 32, D_WALL - 4, honeyCedar, FRONT_DOOR_NODE);
  g.box(53, 15, D_WALL - 13, 55, 17, D_WALL - 5, brass, FRONT_DOOR_NODE);

  g.box(MID_X - 4, PLATE - 6, 96, MID_X + 4, PLATE - 4, 97, barkLog, WINDCHIME_NODE);
  g.box(MID_X - 3, PLATE - 12, 96, MID_X - 2, PLATE - 7, 97, brass, WINDCHIME_NODE);
  g.box(MID_X, PLATE - 14, 96, MID_X + 1, PLATE - 7, 97, brass, WINDCHIME_NODE);
  g.box(MID_X + 3, PLATE - 11, 96, MID_X + 4, PLATE - 7, 97, brass, WINDCHIME_NODE);

  g.box(28, FLOOR2 + 7, 34, 44, FLOOR2 + 9, 36, hammockCloth, HAMMOCK_NODE);
  g.box(31, FLOOR2 + 6, 33, 41, FLOOR2 + 7, 37, hammockCloth, HAMMOCK_NODE);

  g.box(25, FLOOR1 + 1, 24, 35, FLOOR1 + 8, 33, rattan, CHEST_NODE);
  g.box(25, FLOOR1 + 9, 24, 35, FLOOR1 + 10, 33, barkLog, CHEST_NODE);
  g.box(29, FLOOR1 + 7, 33, 31, FLOOR1 + 9, 34, brass, CHEST_NODE);

  // 10. Swept-Eave Wood-Shingle & Moss-Shingle Pitched Roof (y = PLATE..RIDGE)
  const ridgeZ = 56;
  const roofMinZ = 10;
  const roofMaxZ = 102;
  const halfSpanZ = 46;
  const roofHeight = RIDGE - PLATE;

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const xPad = Math.max(0, Math.floor((1 - t) * 4));
    const x0 = 12 - xPad;
    const x1 = 116 + xPad;

    const slopeFn = (dy % 5 === 0 || dy < 4) ? mossShingle : woodShingle;
    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), slopeFn);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, slopeFn);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), rattan);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), rattan);
    }
  }

  g.box(10, RIDGE - 2, ridgeZ - 2, 118, RIDGE + 1, ridgeZ + 2, barkLog);
  g.box(10, RIDGE + 1, ridgeZ - 1, 118, RIDGE + 2, ridgeZ + 1, brass);
  for (const fx of [11, 115]) {
    g.box(fx, RIDGE + 1, ridgeZ - 2, fx + 2, RIDGE + 7, ridgeZ + 2, barkLog);
    g.box(fx, RIDGE + 7, ridgeZ - 1, fx + 2, RIDGE + 9, ridgeZ + 1, brass);
  }

  // 11. 6-Connected Woodland Canopy Foliage Clusters (hugging solid corner trunks & roof eaves)
  const canopyAnchors = [
    [A - 2, PLATE - 2, C - 2],
    [B + 2, PLATE - 2, C - 2],
    [A - 2, PLATE - 2, D_WALL + 2],
    [B + 2, PLATE - 2, D_WALL + 2],
  ];
  for (const [cx, cy, cz] of canopyAnchors) {
    g.box(cx - 7, cy - 3, cz - 7, cx + 7, cy + 4, cz + 7, foliage);
    g.box(cx - 5, cy + 4, cz - 5, cx + 5, cy + 7, cz + 5, foliage);
  }

  // 12. Nocturnal Vine-Basket Warm Lanterns (`emissive_lamp`, 100% 6-connected)
  addWallBasketLantern(g, 50, 26, 94, 0, 3, rattan, lamp);
  addWallBasketLantern(g, 78, 26, 94, 0, 3, rattan, lamp);
  addWallBasketLantern(g, 34, FLOOR2 + 22, 94, 0, 3, rattan, lamp);
  addWallBasketLantern(g, 94, FLOOR2 + 22, 94, 0, 3, rattan, lamp);
  addWallBasketLantern(g, 17, FLOOR2 + 20, 66, -3, 0, rattan, lamp);
  addWallBasketLantern(g, 111, FLOOR2 + 20, 66, 3, 0, rattan, lamp);
  // 1F ceiling lanterns anchored directly beneath solid 2F slab (outside stairwell x = 58..104)
  addCeilingBasketLantern(g, 48, 30, FLOOR2 - 2, 72, rattan, lamp);
  addCeilingBasketLantern(g, 42, 30, FLOOR2 - 2, 46, rattan, lamp);
  // 2F ceiling lantern anchored directly beneath solid ridge beam at z = 56
  addCeilingBasketLantern(g, 40, FLOOR2 + 25, RIDGE - 2, 56, rattan, lamp);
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
  const targets = new Set([FRONT_DOOR_NODE, WINDCHIME_NODE, HAMMOCK_NODE, CHEST_NODE]);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    mossStone: makeMossStone(0x5c6454, 0x808a76),
    boulderFoot: makeMossStone(0x464c42, 0x626a5c),
    barkLog: makeTimber(0x543420),
    honeyCedar: makeTimber(0x9a6d3c),
    rattan: makeTimber(0xc49c5e),
    barkPlaster: makePlaster(0xe2d4b7),
    floorTimber: makeTimber(0x785230),
    mossShingle: makeShingle(0x3e6244),
    woodShingle: makeShingle(0x6e4a2e),
    foliage: makeFoliage(0x3a643d, 0x52824c),
    brass: makeMetal(0xd4a442),
    hammockCloth: () => 0xb84034,
    ochreCloth: () => 0xd9962c,
    lamp: () => 0xffd984,
  };

  const glassPanes = [];
  buildMainStructure(g, pal, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(MID_X - 15), toY(PLATE - 14), toZ(99)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([toX(MID_X + 15), toY(PLATE - 14), toZ(99)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.85,
    }),
    Object.freeze({
      position: Object.freeze([toX(24), toY(FLOOR2 - 12), toZ(99)]),
      size: Object.freeze([0.8, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c6e49,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toX(104), toY(FLOOR2 - 12), toZ(99)]),
      size: Object.freeze([0.8, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2d7e82,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(12), toY(FLOOR2 - 10), toZ(54)]),
      size: Object.freeze([0.76, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.65,
    }),
    Object.freeze({
      position: Object.freeze([toX(116), toY(FLOOR2 - 10), toZ(54)]),
      size: Object.freeze([0.76, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.45,
    }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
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
