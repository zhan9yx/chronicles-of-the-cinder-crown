/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_catfolk_canopy_walkway_house.js
 * Unified Single Gold Version - Catfolk Canopy Walkway House (`c7_homeb_catfolk_canopy_walkway_house`, 0.0625m).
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
 * - Continuous 1:2 walkable two-flight L-shaped timber staircase linking 1F to 2F
 *   canopy loft and walkway gallery with >= 2.0m headroom and zero floating voxels.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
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

export const id = 'c7_homeb_catfolk_canopy_walkway_house';
export const entryId = id;

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;
const GRID_W = 164;
const GRID_H = 162;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = sc(2); // +0.1875m
const FLOOR2 = sc(41); // +3.25m
const PLATE = sc(78); // +6.25m
const RIDGE = sc(112); // +8.9375m

const A = sc(20);
const B = sc(108);
const C = sc(18);
const D_WALL = sc(86);
const MID_X = sc(64);
const WT = 5;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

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
  floors: Object.freeze([0.25, 3.3125]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(21) * VS).toFixed(4),
    height: +(sc(31) * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(21),
    heightCells: sc(31),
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
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(sc(54)), FLOOR1_M, toZ(D_WALL - WT)]),
    amplitude: 1.45,
    speed: 1.6,
    bounds: Object.freeze({
      min: Object.freeze([
        +(toX(sc(54)) - 1.5 * VS).toFixed(4),
        +(toY(FLOOR1 + 19) - 18 * VS).toFixed(4),
        +(toZ(D_WALL - WT - 7) - 7 * VS).toFixed(4),
      ]),
      max: Object.freeze([
        +(toX(sc(54)) + 1.5 * VS).toFixed(4),
        +(toY(FLOOR1 + 19) + 18 * VS).toFixed(4),
        +(toZ(D_WALL - WT - 7) + 7 * VS).toFixed(4),
      ]),
    }),
  }),
  Object.freeze({
    id: WINDCHIME_NODE,
    node: WINDCHIME_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(MID_X), toY(PLATE - sc(4)), toZ(sc(96))]),
    amplitude: 0.14,
    speed: 1.4,
  }),
  Object.freeze({
    id: HAMMOCK_NODE,
    node: HAMMOCK_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(36)), toY(FLOOR2 + sc(9)), toZ(sc(35))]),
    amplitude: 0.11,
    speed: 1.1,
  }),
  Object.freeze({
    id: CHEST_NODE,
    node: CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(30)), toY(FLOOR1 + sc(9)), toZ(sc(24))]),
    amplitude: 1.25,
    speed: 1.5,
    bounds: Object.freeze({
      min: Object.freeze([
        +(toX(sc(30)) - 7 * VS).toFixed(4),
        +(toY(FLOOR1 + 6) - 6 * VS).toFixed(4),
        +(toZ(sc(28)) - 6 * VS).toFixed(4),
      ]),
      max: Object.freeze([
        +(toX(sc(30)) + 7 * VS).toFixed(4),
        +(toY(FLOOR1 + 6) + 6 * VS).toFixed(4),
        +(toZ(sc(28)) + 6 * VS).toFixed(4),
      ]),
    }),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - sc(8)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'reception_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(65)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(74)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(76)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'tea_hearth',
      kind: 'station',
      position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(54)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(46)), y: FLOOR1_M, z: toZ(sc(54)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(41)), y: FLOOR1_M, z: toZ(sc(54)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(48)), y: FLOOR1_M, z: toZ(sc(54)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'rattan_storage',
      kind: 'storage',
      position: Object.freeze({ x: toX(sc(30)), y: FLOOR1_M, z: toZ(sc(29)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(30)), y: FLOOR1_M, z: toZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(30)), y: FLOOR1_M, z: toZ(sc(34)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(30)), y: FLOOR1_M, z: toZ(sc(40)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'hammock_loft',
      kind: 'rest',
      position: Object.freeze({ x: toX(sc(36)), y: FLOOR2_M, z: toZ(sc(35)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: FLOOR2_M, z: toZ(sc(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: FLOOR2_M, z: toZ(sc(38)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: FLOOR2_M, z: toZ(sc(46)) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const interactionSockets = furnishingMeta.interactionSockets;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'canopy_entry_door',
      kind: 'door',
      socket: 'entry_front',
      node: FRONT_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + sc(15)), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'canopy_reception_counter',
      kind: 'counter',
      socket: 'reception_counter',
      node: WINDCHIME_NODE,
      at: Object.freeze([toX(sc(37)), toY(FLOOR1 + sc(11)), toZ(sc(65))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'canopy_tea_station',
      kind: 'station',
      socket: 'tea_hearth',
      node: WINDCHIME_NODE,
      at: Object.freeze([toX(sc(37)), toY(FLOOR1 + sc(6)), toZ(sc(54))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'woodland_tea',
    }),
    Object.freeze({
      id: 'canopy_rattan_chest',
      kind: 'storage',
      socket: 'rattan_storage',
      node: CHEST_NODE,
      at: Object.freeze([toX(sc(30)), toY(FLOOR1 + sc(8)), toZ(sc(29))]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['herb', 'fish', 'woven_cloth', 'provision']),
      slots: 12,
    }),
    Object.freeze({
      id: 'canopy_hammock_rest',
      kind: 'rest',
      socket: 'hammock_loft',
      node: HAMMOCK_NODE,
      at: Object.freeze([toX(sc(36)), toY(FLOOR2 + sc(8)), toZ(sc(35))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeMossStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = paint('ashlar', shadeColorHex(loHex, 0.88));
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 11) + 11) % 11;
    if (y % 6 === 0 || seam === 0) return dark(x, y, z);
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

function makeFoliage(hexA, hexB, hexC) {
  const pA = paint('tile', hexA);
  const pB = paint('tile', hexB);
  const pC = paint('tile', hexC);
  return (x, y, z) => {
    const h = (((x * 13 + y * 7 + z * 17) % 7) + 7) % 7;
    if (h === 0 || h === 1) return pC(x, y, z);
    if (h === 5 || h === 6) return pB(x, y, z);
    return pA(x, y, z);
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
    cedarShade,
    rattan,
    barkPlaster,
    floorTimber,
    mossShingle,
    woodShingle,
    lichenShingle,
    foliage,
    brass,
    hammockCloth,
    ochreCloth,
    lamp,
  } = pal;

  // 1. Grounded Moss-Boulder & Stilt Platform Plinth (y = 0..FLOOR1)
  g.box(A - sc(3), 0, C - sc(3), B + sc(3), 1, D_WALL + sc(3), boulderFoot);
  g.box(A - sc(2), 1, C - sc(2), B + sc(2), FLOOR1, D_WALL + sc(2), mossStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, floorTimber);

  // Front grounded timber stilt porch deck + entry steps
  g.box(A - sc(6), 0, D_WALL + 2, B + sc(6), 1, sc(100), boulderFoot);
  g.box(A - sc(6), FLOOR1, D_WALL + 2, B + sc(6), FLOOR1, sc(100), floorTimber);
  g.box(MID_X - sc(14), 0, sc(101), MID_X + sc(14), 1, sc(102), mossStone);
  g.box(MID_X - sc(14), 0, sc(103), MID_X + sc(14), 0, sc(104), mossStone);

  // 2. Four Gnarled Root-Buttress Trunk Columns grounded solidly down to y = 0
  const corners = [
    [A - sc(2), C - sc(2), -1, -1],
    [B + sc(2), C - sc(2), 1, -1],
    [A - sc(2), D_WALL + sc(2), -1, 1],
    [B + sc(2), D_WALL + sc(2), 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    g.box(cx - sc(4), 0, cz - sc(4), cx + sc(4), sc(7), cz + sc(4), boulderFoot);
    g.box(cx - sc(3), sc(4), cz - sc(3), cx + sc(3), PLATE + sc(4), cz + sc(3), barkLog);
    g.box(cx + sx * sc(3), 0, cz - sc(2), cx + sx * sc(6), sc(10), cz + sc(2), barkLog);
    g.box(cx - sc(2), 0, cz + sz * sc(3), cx + sc(2), sc(10), cz + sz * sc(6), barkLog);
  }

  // 3. Main 2-Story Hollow Walkable Shell
  g.box(A, FLOOR1, C, B, FLOOR2, C + WT, honeyCedar);
  g.box(A, FLOOR1, D_WALL - WT, B, FLOOR2, D_WALL, honeyCedar);
  g.box(A, FLOOR1, C, A + WT, FLOOR2, D_WALL, honeyCedar);
  g.box(B - WT, FLOOR1, C, B, FLOOR2, D_WALL, honeyCedar);

  // 2F Floor Slab + Wrap-Around Cantilevered Canopy Walkway Gallery
  g.box(sc(12), FLOOR2 - 2, C - sc(2), B + sc(8), FLOOR2, sc(98), floorTimber);
  g.clearBox(A + WT + 1, FLOOR2 + 1, C + WT + 1, B - WT - 1, PLATE - 2, D_WALL - WT - 1);

  // 2F cream-bark plaster walls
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

  for (let tx = A + sc(14); tx <= B - sc(14); tx += sc(15)) {
    g.box(tx - 1, FLOOR1 + 1, D_WALL - 1, tx + 1, PLATE, D_WALL + 1, barkLog);
    g.box(tx - 1, FLOOR1 + 1, C - 1, tx + 1, PLATE, C + 1, barkLog);
  }
  for (let tz = C + sc(14); tz <= D_WALL - sc(14); tz += sc(16)) {
    g.box(A - 1, FLOOR1 + 1, tz - 1, A + 1, PLATE, tz + 1, barkLog);
    g.box(B - 1, FLOOR1 + 1, tz - 1, B + 1, PLATE, tz + 1, barkLog);
  }

  // 3b. 6.25cm ArchitecturalRelief: molded sill/plinth courses, stepped woodland piers & portal arches
  const front = wallFrame(g, 'front', D_WALL);
  const rear = wallFrame(g, 'rear', C);
  const left = wallFrame(g, 'left', A);
  const right = wallFrame(g, 'right', B);

  for (const [st, u0, u1] of [
    [front, A, B],
    [rear, A, B],
    [left, C, D_WALL],
    [right, C, D_WALL],
  ]) {
    st(u0, FLOOR1 + 1, 1, u1, FLOOR1 + 4, 1, mossStone);
    st(u0, FLOOR1 + 5, 1, u1, FLOOR1 + 5, 1, cedarShade);
    st(u0, PLATE - 4, 1, u1, PLATE - 3, 1, rattan);
  }
  steppedPier(front, { center: A + 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(front, { center: B - 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(rear, { center: A + 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(rear, { center: B - 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(left, { center: C + 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(left, { center: D_WALL - 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(right, { center: C + 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });
  steppedPier(right, { center: D_WALL - 6, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: mossStone, trim: boulderFoot });

  // 6.25cm timber eave dentils, wainscot battens & 2F half-timbered cornice ribs
  for (const [st, u0, u1] of [
    [front, A + 4, B - 4],
    [rear, A + 4, B - 4],
    [left, C + 4, D_WALL - 4],
    [right, C + 4, D_WALL - 4],
  ]) {
    for (let u = u0; u <= u1 - 1; u += 4) {
      st(u, FLOOR2 - 4, 1, u + 1, FLOOR2 - 3, 2, cedarShade);
      st(u, PLATE - 5, 1, u + 1, PLATE - 4, 2, barkLog);
      st(u, FLOOR1 + 6, 1, u, FLOOR1 + 11, 1, cedarShade);
    }
    st(u0, FLOOR1 + 12, 1, u1, FLOOR1 + 12, 1, rattan);
    st(u0, FLOOR2 + 2, 1, u1, FLOOR2 + 3, 1, cedarShade);
  }

  // 4. Grounded Woodland Stilt Pilings & Corbels Supporting Canopy Walkway Gallery
  const frontPostsX = [sc(14), sc(34), sc(50), sc(78), sc(94), sc(114)];
  for (const px of frontPostsX) {
    g.box(px - 2, 0, sc(95), px + 2, sc(4), sc(99), boulderFoot);
    g.box(px - 1, 2, sc(96), px + 1, PLATE - 2, sc(98), barkLog);
  }
  for (const pz of [sc(22), sc(44), sc(66), sc(84)]) {
    g.box(sc(12), 0, pz - 2, sc(16), sc(4), pz + 2, boulderFoot);
    g.box(sc(13), 2, pz - 1, sc(15), FLOOR2 + sc(12), pz + 1, barkLog);
    g.box(sc(112), 0, pz - 2, sc(116), sc(4), pz + 2, boulderFoot);
    g.box(sc(113), 2, pz - 1, sc(115), FLOOR2 + sc(12), pz + 1, barkLog);
  }

  for (const px of [sc(24), sc(42), sc(86), sc(104)]) {
    for (let k = 0; k < sc(10); k += 1) {
      g.box(px - 1, FLOOR2 - sc(12) + k, D_WALL + 1 + k, px + 1, FLOOR2 - sc(10) + k, D_WALL + 3 + k, barkLog);
    }
  }
  g.box(sc(12), PLATE - sc(4), sc(95), sc(116), PLATE - 2, sc(99), barkLog);
  for (const px of frontPostsX) {
    g.box(px - 1, PLATE - sc(4), D_WALL, px + 1, PLATE - 2, sc(98), barkLog);
  }

  // Woven-rattan & bamboo walkway railings around the 2F canopy gallery
  g.box(sc(13), FLOOR2 + sc(10), sc(97), sc(115), FLOOR2 + sc(11), sc(98), rattan);
  g.box(sc(13), FLOOR2 + sc(5), sc(97), sc(115), FLOOR2 + sc(6), sc(98), rattan);
  g.box(sc(13), FLOOR2 + 1, sc(97), sc(115), FLOOR2 + 2, sc(98), barkLog);
  for (let rx = sc(15); rx <= sc(113); rx += 4) {
    g.box(rx, FLOOR2 + 1, sc(97), rx + 1, FLOOR2 + sc(10), sc(98), (rx % 8 === 0) ? barkLog : rattan);
    if (rx + 2 <= sc(113)) {
      g.box(rx + 2, FLOOR2 + 3, sc(97), rx + 2, FLOOR2 + 4, sc(97), cedarShade);
      g.box(rx + 2, FLOOR2 + 8, sc(97), rx + 2, FLOOR2 + 9, sc(97), cedarShade);
    }
  }
  g.box(sc(13), FLOOR2 + sc(10), sc(18), sc(14), FLOOR2 + sc(11), sc(97), rattan);
  g.box(sc(13), FLOOR2 + sc(5), sc(18), sc(14), FLOOR2 + sc(6), sc(97), rattan);
  g.box(sc(13), FLOOR2 + 1, sc(18), sc(14), FLOOR2 + 2, sc(97), barkLog);
  for (let rz = sc(19); rz <= sc(95); rz += 4) {
    g.box(sc(13), FLOOR2 + 1, rz, sc(14), FLOOR2 + sc(10), rz + 1, (rz % 8 === 0) ? barkLog : rattan);
  }
  g.box(sc(114), FLOOR2 + sc(10), sc(18), sc(115), FLOOR2 + sc(11), sc(97), rattan);
  g.box(sc(114), FLOOR2 + sc(5), sc(18), sc(115), FLOOR2 + sc(6), sc(97), rattan);
  g.box(sc(114), FLOOR2 + 1, sc(18), sc(115), FLOOR2 + 2, sc(97), barkLog);
  for (let rz = sc(19); rz <= sc(95); rz += 4) {
    g.box(sc(114), FLOOR2 + 1, rz, sc(115), FLOOR2 + sc(10), rz + 1, (rz % 8 === 0) ? barkLog : rattan);
  }

  // 5. Walkable 1:2 L-Shaped Interior Timber Staircase (FLOOR1 -> FLOOR2)
  const stZ0 = C + WT + 1;
  const stZ1 = sc(35);
  const stXEnd = B - WT - 1;
  const f1Steps = 26;
  const midY = FLOOR1 + f1Steps; // 29
  const f2Steps = FLOOR2 - midY; // 23
  const f1XStart = sc(40);
  const midX0 = f1XStart + f1Steps * 2; // 103
  const f2ZStart = stZ1 + 1;
  const f2ZEnd = f2ZStart + f2Steps * 2 - 1;

  g.clearBox(sc(58), FLOOR2 - 2, stZ0, stXEnd, FLOOR2 + 2, f2ZEnd);

  for (let s = 0; s < f1Steps; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = f1XStart + s * 2;
    g.box(sx0, FLOOR1, stZ0, sx0 + 1, sy, stZ1, floorTimber);
    g.box(sx0, sy, stZ0, sx0 + 1, sy, stZ0, barkLog);
    g.box(sx0, sy, stZ1, sx0 + 1, sy, stZ1, barkLog);
  }
  g.box(midX0, FLOOR1, stZ0, stXEnd, midY, f2ZStart - 1, floorTimber);
  for (let s = 0; s < f2Steps; s += 1) {
    const sy = midY + 1 + s;
    const sz0 = f2ZStart + s * 2;
    g.box(sc(89), FLOOR1, sz0, stXEnd, sy, sz0 + 1, floorTimber);
    g.box(sc(89), sy, sz0, sc(89), sy, sz0 + 1, barkLog);
    g.box(stXEnd, sy, sz0, stXEnd, sy, sz0 + 1, barkLog);
  }
  g.box(sc(86), FLOOR2 - 2, f2ZEnd + 1, stXEnd, FLOOR2, D_WALL - WT - 1, floorTimber);

  g.box(sc(57), FLOOR2 + 1, stZ0, sc(58), FLOOR2 + sc(11), stZ0 + 1, barkLog);
  g.box(sc(57), FLOOR2 + 1, f2ZEnd, sc(58), FLOOR2 + sc(11), f2ZEnd + 1, barkLog);
  g.box(sc(82), FLOOR2 + 1, f2ZEnd, sc(83), FLOOR2 + sc(11), f2ZEnd + 1, barkLog);
  g.box(sc(57), FLOOR2 + sc(10), stZ0, sc(58), FLOOR2 + sc(11), f2ZEnd + 1, rattan);
  g.box(sc(57), FLOOR2 + sc(5), stZ0, sc(58), FLOOR2 + sc(6), f2ZEnd + 1, rattan);
  g.box(sc(57), FLOOR2 + sc(10), f2ZEnd, sc(83), FLOOR2 + sc(11), f2ZEnd + 1, rattan);
  g.box(sc(57), FLOOR2 + sc(5), f2ZEnd, sc(83), FLOOR2 + sc(6), f2ZEnd + 1, rattan);
  for (let rz = stZ0 + 6; rz <= f2ZEnd - 4; rz += sc(7)) {
    g.box(sc(57), FLOOR2 + 1, rz, sc(58), FLOOR2 + sc(10), rz + 1, rattan);
  }
  for (let rx = sc(64); rx <= sc(79); rx += sc(6)) {
    g.box(rx, FLOOR2 + 1, f2ZEnd, rx + 1, FLOOR2 + sc(10), f2ZEnd + 1, rattan);
  }

  // 6. Carve True Walkable Doorways + ArchitecturalRelief Arch Rings (Zero glass in passage)
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + sc(18),
    radius: sc(11),
    thickness: 3,
    depth: 3,
    stone: barkLog,
    joint: boulderFoot,
    key: brass,
  });
  g.box(sc(52), FLOOR1, D_WALL - 1, sc(53), sc(35), D_WALL + 2, barkLog);
  g.box(sc(75), FLOOR1, D_WALL - 1, sc(76), sc(35), D_WALL + 2, barkLog);
  g.clearBox(sc(54), FLOOR1 + 1, D_WALL - WT - 1, sc(74), FLOOR1 + sc(31), D_WALL + 4);

  archRing(front, {
    center: MID_X,
    spring: FLOOR2 + sc(17),
    radius: sc(9),
    thickness: 2,
    depth: 2,
    stone: barkLog,
    joint: boulderFoot,
    key: brass,
  });
  g.box(sc(54), FLOOR2 + 1, D_WALL - 1, sc(55), FLOOR2 + sc(29), D_WALL + 2, barkLog);
  g.box(sc(73), FLOOR2 + 1, D_WALL - 1, sc(74), FLOOR2 + sc(29), D_WALL + 2, barkLog);
  g.clearBox(sc(56), FLOOR2 + 1, D_WALL - WT - 1, sc(72), FLOOR2 + sc(27), D_WALL + 4);

  // 7. Timber-Lattice Windows with Warm Nocturnal Glass Panes (12 panes)
  const hw6 = sc(6);
  const hw7 = sc(7);
  const wh15 = sc(15);
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(36), y0: sc(14), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(92), y0: sc(14), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: sc(52), y0: sc(14), halfU: hw7, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: sc(60), y0: sc(14), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(36), y0: sc(14), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(88), y0: sc(14), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(36), y0: FLOOR2 + sc(11), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(92), y0: FLOOR2 + sc(11), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: sc(52), y0: FLOOR2 + sc(11), halfU: hw7, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: sc(52), y0: FLOOR2 + sc(11), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(40), y0: FLOOR2 + sc(11), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });
  addWindowCutout(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(84), y0: FLOOR2 + sc(11), halfU: hw6, height: wh15, frameFn: barkLog, mullionFn: rattan,
  });

  // 8. Interior Furnishings (All grounded solidly on FLOOR1 or FLOOR2)
  g.box(sc(46), FLOOR1, sc(56), sc(80), FLOOR1, sc(76), ochreCloth);
  g.box(sc(50), FLOOR1, sc(60), sc(76), FLOOR1, sc(72), hammockCloth);

  g.box(sc(29), FLOOR1 + 1, sc(43), sc(31), FLOOR2 - 3, sc(45), barkLog);
  g.box(sc(25), sc(11), sc(41), sc(33), sc(12), sc(47), rattan);
  g.box(sc(28), sc(21), sc(40), sc(36), sc(22), sc(47), rattan);
  g.box(sc(25), sc(30), sc(42), sc(33), sc(31), sc(48), rattan);

  g.box(sc(26), FLOOR1 + 1, sc(63), sc(46), FLOOR1 + sc(10), sc(68), honeyCedar);
  g.box(sc(25), FLOOR1 + sc(11), sc(62), sc(47), FLOOR1 + sc(12), sc(69), rattan);

  g.box(sc(34), FLOOR1 + 1, sc(51), sc(40), FLOOR1 + sc(5), sc(57), mossStone);
  g.box(sc(35), FLOOR1 + sc(6), sc(52), sc(39), FLOOR1 + sc(6), sc(56), barkLog);
  g.box(sc(36), FLOOR1 + sc(7), sc(53), sc(38), FLOOR1 + sc(7), sc(55), lamp, 'emissive_lamp');

  g.box(sc(26), FLOOR2 + 1, sc(33), sc(28), FLOOR2 + sc(14), sc(37), barkLog);
  g.box(sc(44), FLOOR2 + 1, sc(33), sc(46), FLOOR2 + sc(14), sc(37), barkLog);
  g.box(sc(26), FLOOR2 + 1, sc(34), sc(46), FLOOR2 + sc(3), sc(36), barkLog);

  g.box(sc(28), FLOOR2, sc(56), sc(44), FLOOR2, sc(68), ochreCloth);
  g.box(sc(32), FLOOR2 + 1, sc(59), sc(40), FLOOR2 + sc(5), sc(65), honeyCedar);
  g.box(sc(31), FLOOR2 + sc(6), sc(58), sc(41), FLOOR2 + sc(6), sc(66), rattan);

  // 9. Named Kinetic & Interactive Submeshes are attached as separable child Object3D groups in _buildRoomKitBase
  // so doorway jambs remain clean and FixtureBindings binds every movable node cleanly.

  // 10. Swept-Eave Wood-Shingle & Moss-Shingle Pitched Roof (y = PLATE..RIDGE)
  const ridgeZ = sc(56);
  const roofMinZ = sc(10);
  const roofMaxZ = sc(102);
  const halfSpanZ = sc(46);
  const roofHeight = RIDGE - PLATE;

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const xPad = Math.max(0, Math.floor((1 - t) * sc(4)));
    const x0 = sc(12) - xPad;
    const x1 = sc(116) + xPad;

    const slopeFn = (dy % 7 === 0) ? lichenShingle : ((dy % 5 === 0 || dy < 5) ? mossShingle : woodShingle);
    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 5), slopeFn);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 5), x1, ry, z1, slopeFn);

    if (dy >= 2 && dy <= roofHeight - 3) {
      const ribFn = (dy % 6 === 0) ? lichenShingle : barkLog;
      for (let rx = x0 + 4; rx <= x1 - 4; rx += 7) {
        g.box(rx, ry + 1, z0 + 1, rx + 1, ry + 1, Math.min(ridgeZ - 1, z0 + 3), ribFn);
        g.box(rx, ry + 1, Math.max(ridgeZ + 1, z1 - 3), rx + 1, ry + 1, z1 - 1, ribFn);
      }
    }

    if (z0 + 5 < z1 - 5 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 5), A + WT, ry, Math.min(D_WALL, z1 - 5), rattan);
      g.box(B - WT, ry, Math.max(C, z0 + 5), B, ry, Math.min(D_WALL, z1 - 5), rattan);
    }
  }

  g.box(sc(10), RIDGE - 2, ridgeZ - 2, sc(118), RIDGE + 1, ridgeZ + 2, barkLog);
  g.box(sc(10), RIDGE + 1, ridgeZ - 1, sc(118), RIDGE + 2, ridgeZ + 1, brass);
  for (const fx of [sc(11), sc(115)]) {
    g.box(fx, RIDGE + 1, ridgeZ - 2, fx + 2, RIDGE + sc(7), ridgeZ + 2, barkLog);
    g.box(fx, RIDGE + sc(7), ridgeZ - 1, fx + 2, RIDGE + sc(9), ridgeZ + 1, brass);
  }

  // 11. 6-Connected Woodland Canopy Foliage Clusters (hugging solid corner trunks & roof eaves)
  const canopyAnchors = [
    [A - sc(2), PLATE - 2, C - sc(2)],
    [B + sc(2), PLATE - 2, C - sc(2)],
    [A - sc(2), PLATE - 2, D_WALL + sc(2)],
    [B + sc(2), PLATE - 2, D_WALL + sc(2)],
  ];
  for (const [cx, cy, cz] of canopyAnchors) {
    g.box(cx - sc(7), cy - sc(3), cz - sc(7), cx + sc(7), cy + sc(4), cz + sc(7), foliage);
    g.box(cx - sc(5), cy + sc(4), cz - sc(5), cx + sc(5), cy + sc(7), cz + sc(5), foliage);
  }

  // 12. Nocturnal Vine-Basket Warm Lanterns (`emissive_lamp`, 100% 6-connected)
  addWallBasketLantern(g, sc(50), sc(26), sc(94), 0, 3, rattan, lamp);
  addWallBasketLantern(g, sc(78), sc(26), sc(94), 0, 3, rattan, lamp);
  addWallBasketLantern(g, sc(34), FLOOR2 + sc(22), sc(94), 0, 3, rattan, lamp);
  addWallBasketLantern(g, sc(94), FLOOR2 + sc(22), sc(94), 0, 3, rattan, lamp);
  addWallBasketLantern(g, sc(17), FLOOR2 + sc(20), sc(66), -3, 0, rattan, lamp);
  addWallBasketLantern(g, sc(111), FLOOR2 + sc(20), sc(66), 3, 0, rattan, lamp);
  addCeilingBasketLantern(g, sc(48), sc(30), FLOOR2 - 2, sc(72), rattan, lamp);
  addCeilingBasketLantern(g, sc(42), sc(30), FLOOR2 - 2, sc(46), rattan, lamp);
  addCeilingBasketLantern(g, sc(40), FLOOR2 + sc(25), RIDGE - 2, ridgeZ, rattan, lamp);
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

function attachKineticSubmesh(handle, nodeName, subGrid, centerMeters, ctx) {
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = centerMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: centerMeters },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    mossStone: makeMossStone(0x5c6454, 0x808a76),
    boulderFoot: makeMossStone(0x464c42, 0x626a5c),
    barkLog: makeTimber(0x543420),
    honeyCedar: makeTimber(0x9a6d3c),
    cedarShade: makeTimber(0x7c542c),
    rattan: makeTimber(0xc49c5e),
    barkPlaster: makePlaster(0xe2d4b7),
    floorTimber: makeTimber(0x785230),
    mossShingle: makeShingle(0x3e6244),
    woodShingle: makeShingle(0x6e4a2e),
    lichenShingle: makeShingle(0x5a7852),
    foliage: makeFoliage(0x3a643d, 0x52824c, 0x2a4e2e),
    brass: makeMetal(0xd4a442),
    hammockCloth: paint('silk', 0xb84034),
    ochreCloth: paint('silk', 0xd9962c),
    lamp: () => 0xffd984,
  };

  const palMatMap = new WeakMap([
    [pal.mossStone, 'stone'],
    [pal.boulderFoot, 'stone'],
    [pal.barkLog, 'timber'],
    [pal.honeyCedar, 'timber'],
    [pal.cedarShade, 'timber'],
    [pal.rattan, 'timber'],
    [pal.barkPlaster, 'plaster'],
    [pal.floorTimber, 'timber'],
    [pal.mossShingle, 'thatch'],
    [pal.woodShingle, 'timber'],
    [pal.lichenShingle, 'thatch'],
    [pal.foliage, 'foliage'],
    [pal.brass, 'brass'],
    [pal.hammockCloth, 'silk'],
    [pal.ochreCloth, 'silk'],
    [pal.lamp, 'emissive_lamp'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const resolvedMat = mat ?? palMatMap.get(colorOrFn) ?? 'timber';
    return _origBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };

  const glassPanes = [];
  buildMainStructure(g, pal, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(MID_X - sc(15)), toY(PLATE - sc(14)), toZ(sc(99))]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([toX(MID_X + sc(15)), toY(PLATE - sc(14)), toZ(sc(99))]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.85,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(24)), toY(FLOOR2 - sc(12)), toZ(sc(99))]),
      size: Object.freeze([0.8, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c6e49,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(104)), toY(FLOOR2 - sc(12)), toZ(sc(99))]),
      size: Object.freeze([0.8, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2d7e82,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(12)), toY(FLOOR2 - sc(10)), toZ(sc(54))]),
      size: Object.freeze([0.76, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.65,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(116)), toY(FLOOR2 - sc(10)), toZ(sc(54))]),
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

  const doorSg = new VoxelCraftGrid(3, 36, 14, { voxelSizeMeters: VS });
  doorSg.box(0, 0, 0, 2, 35, 13, pal.honeyCedar, 'timber');
  doorSg.box(0, 14, 1, 2, 17, 11, pal.brass, 'brass');
  attachKineticSubmesh(handle, FRONT_DOOR_NODE, doorSg, [toX(sc(54)), toY(FLOOR1 + 19), toZ(D_WALL - WT - 7)], effectiveCtx);

  const chimeSg = new VoxelCraftGrid(12, 14, 4, { voxelSizeMeters: VS });
  chimeSg.box(0, 10, 1, 11, 13, 2, pal.barkLog, 'timber');
  chimeSg.box(2, 2, 1, 3, 9, 2, pal.brass, 'brass');
  chimeSg.box(5, 0, 1, 6, 9, 2, pal.brass, 'brass');
  chimeSg.box(8, 3, 1, 9, 9, 2, pal.brass, 'brass');
  attachKineticSubmesh(handle, WINDCHIME_NODE, chimeSg, [toX(MID_X), toY(PLATE - sc(9)), toZ(sc(96))], effectiveCtx);

  const hammockSg = new VoxelCraftGrid(22, 6, 6, { voxelSizeMeters: VS });
  hammockSg.box(0, 2, 1, 21, 5, 4, pal.hammockCloth, 'silk');
  hammockSg.box(4, 0, 0, 17, 2, 5, pal.hammockCloth, 'silk');
  attachKineticSubmesh(handle, HAMMOCK_NODE, hammockSg, [toX(sc(36)), toY(FLOOR2 + sc(8)), toZ(sc(35))], effectiveCtx);

  const chestSg = new VoxelCraftGrid(14, 12, 12, { voxelSizeMeters: VS });
  chestSg.box(0, 0, 0, 13, 9, 11, pal.rattan, 'timber');
  chestSg.box(0, 10, 0, 13, 11, 11, pal.barkLog, 'timber');
  chestSg.box(5, 7, 10, 8, 10, 11, pal.brass, 'brass');
  attachKineticSubmesh(handle, CHEST_NODE, chestSg, [toX(sc(30)), toY(FLOOR1 + 6), toZ(sc(28))], effectiveCtx);

  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.kineticParts = kineticParts;
  handle.architecture = architecture;
  handle.buildingMeta = buildingMeta;
  handle.colliders = colliders;
  handle.groundOffsetY = 0;

  return handle;
}

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c7_homeb_catfolk_canopy_walkway_house_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.875, y: 0.0, z: -3.375 }),
      max: Object.freeze({ x: 3.875, y: 0.1875, z: 3.25 }),
    }),
  }),
  Object.freeze({
    id: 'c7_homeb_catfolk_canopy_walkway_house_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'shingle_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.25, y: 6.25, z: -3.75 }),
      max: Object.freeze({ x: 4.25, y: 9.75, z: 3.625 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 97691,
      domainId: 0,
      floorId: 0,
      ownerId: 9769,
      bottomY: 0,
      topY: 0.25,
      y: 0.25,
      minX: -3.125,
      maxX: 3.125,
      minZ: -2.625,
      maxZ: 2.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 97692,
      domainId: 0,
      floorId: 1,
      ownerId: 9769,
      bottomY: 3.125,
      topY: 3.3125,
      y: 3.3125,
      minX: -3.125,
      maxX: 3.125,
      minZ: -2.625,
      maxZ: 3.125,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_canopy_approach',
      kind: 'street',
      at: Object.freeze([0.03125, 0.25, 3.4375]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'reception_counter_top',
      kind: 'decorative',
      at: Object.freeze([-1.5, 1.1875, 0.75]),
    }),
    Object.freeze({
      id: 'south_porch_apron',
      kind: 'decorative',
      at: Object.freeze([0.71875, 0.25, 3.3125]),
    }),
    Object.freeze({
      id: 'canopy_catwalk_balcony',
      kind: 'decorative',
      at: Object.freeze([0.03125, 3.3125, 2.6875]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.375, 0.5, -2.0]),
            Object.freeze([-3.375, 0.5, 0.0]),
            Object.freeze([-3.375, 0.5, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([3.375, 0.5, -2.0]),
            Object.freeze([3.375, 0.5, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-2.0, 0.5, -2.9375]),
            Object.freeze([2.0, 0.5, -2.9375]),
          ]),
        }),
      ]),
    }),
  ]),
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.25, 3.3125]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.0, 9.75, 7.75], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [0, 0.25, 0], yaw: 0, sizeM: [7.5, 3.5, 6.0], options: ['canopy_l_stair'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'woodland_perch_reception_hall', floorId: 0, kind: 'hall', x: 0, z: -0.25, hx: 3.25, hz: 2.375, floorY: 0.25, ceiling: 3.0625 },
        { roomId: 'canopy_walkway_hammock_loft', floorId: 1, kind: 'bedroom', x: 0, z: -0.25, hx: 3.25, hz: 2.375, floorY: 3.3125, ceiling: 3.0 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'woodland_perch_reception_hall', to: 'canopy_walkway_hammock_loft' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [0.03125, 0.25, 0.5] },
        { id: 'stair_f0_focus', kind: 'room', at: [-2.25, 0.25, -2.0] },
        { id: 'loft_focus', kind: 'room', at: [-1.5, 3.3125, -0.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'woodland_perch_reception_hall' }],
    },
    { id: 'canopy_l_stair', kind: 'stair', widthM: 1.0, points: [[-2.25, 0, -2.0], [2.25, 1.625, -2.0], [2.25, 3.0625, 1.625]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export default Object.freeze({
  id,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  atomicSpec,
  furnishingMeta,
  interactionSockets,
  kineticParts,
  build,
  buildVisual: build,
});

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors: _ROOMKIT_FLOORS, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
  }
  return handle;
}
export const buildVisual = build;
