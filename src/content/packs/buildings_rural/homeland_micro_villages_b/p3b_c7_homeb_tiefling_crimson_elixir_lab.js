/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_tiefling_crimson_elixir_lab.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * Tiefling Crimson Elixir Lab (`c7_homeb_tiefling_crimson_elixir_lab`).
 *
 * In-place S = 1.28 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 * - Volcanic basalt and obsidian plinth, stepped piers, glazed crimson brick walls,
 *   forged black-iron ribs, pointed-arch stained Gothic windows, and horned-iron eaves.
 * - Steep dark-slate and crimson-glazed pitched roof with crimson ridge crest, eaves
 *   rafter tails, towering iron-banded copper alembic chimney with corbeled crown and
 *   true vertical flue, and West dry-carved basalt condenser cooling trough (`waterLayout` v2).
 * - Continuous 1:2 walkable two-flight L-shaped iron-and-timber staircase linking 1F
 *   distillation hall (+0.1875m) to 2F reagent and herbarium loft (+3.25m).
 * - Zero top-level build/grid side effects; 100% preserved exports, kinetic nodes & sockets.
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

export const entryId = 'c7_homeb_tiefling_crimson_elixir_lab';

const VS = 0.0625;
const GRID_W = 174;
const GRID_H = 172;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = 3; // +0.1875m
const FLOOR2 = 52; // +3.25m (49 voxels = 3.0625m rise)
const PLATE = 100; // +6.25m (48 voxels = 3.00m 2F height)
const RIDGE = 143; // +8.9375m
const CHIMNEY_TOP = 161; // +10.0625m

const A = 28;
const B = 146;
const C = 23;
const D_WALL = 110;
const MID_X = 87;
const WT = 5;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PORTAL_DOOR_NODE = 'tiefling_lab_portal_door';
const FLASK_SIGN_NODE = 'tiefling_horned_flask_sign';
const ALEMBIC_COWL_NODE = 'tiefling_alembic_cowl';
const REAGENT_CABINET_NODE = 'tiefling_reagent_cabinet';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.0625m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

const PAL = Object.freeze({
  plinthA: 0x3b2f32,
  plinthB: 0x292023,
  quoin: 0x694c4f,
  wallPrimary: 0xad5247,
  wallSecondary: 0x8c3f37,
  timberIron: 0x332c30,
  iron: 0x222026,
  floorA: 0x7d5852,
  floorB: 0x5e413d,
  windowAmber: 0xf7a948,
  windowCrimson: 0xe05544,
  lanternGlow: 0xff9633,
  crimsonBanner: 0x9c2c38,
  parchmentGold: 0xe6ca9c,
  copper: 0xe0a643,
  elixirRed: 0xd9483b,
  roofMain: 0x2e2c33,
  roofAlt: 0x3f3c47,
  roofRidge: 0xa8383d,
  herbGreen: 0x616e44,
  herbDark: 0x424c2e,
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
  shortName: 'tiefling_crimson_elixir_lab',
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
    width: +(27 * VS).toFixed(4),
    height: +(41 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 27,
    heightCells: 41,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'crimson_distillation_hall_1f',
      name: '一层绯红灵药蒸馏实验厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'alchemy_lab',
    }),
    Object.freeze({
      id: 'herbarium_reagent_loft_2f',
      name: '二层药草秘卷与药瓶阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'reagent_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: PORTAL_DOOR_NODE,
    node: PORTAL_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(74), FLOOR1_M, toZ(D_WALL - 5)]),
    minAngleRad: 0,
    maxAngleRad: 1.5,
    speedRadPerSec: 1.65,
  }),
  Object.freeze({
    id: FLASK_SIGN_NODE,
    node: FLASK_SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(54), toZ(122)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.45,
  }),
  Object.freeze({
    id: ALEMBIC_COWL_NODE,
    node: ALEMBIC_COWL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(41), toY(CHIMNEY_TOP), toZ(64)]),
    speedRadPerSec: 0.55,
  }),
  Object.freeze({
    id: REAGENT_CABINET_NODE,
    node: REAGENT_CABINET_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(40), toY(FLOOR2 + 13), toZ(31)]),
    minAngleRad: 0,
    maxAngleRad: 1.2,
    speedRadPerSec: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'tiefling_crimson_elixir_lab',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'alchemy_reagent_cabinet',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lab_portal',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_alembic_furnace',
      kind: 'station',
      position: Object.freeze({ x: toX(50), y: FLOOR1_M, z: toZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(58), y: FLOOR1_M, z: toZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(51), y: FLOOR1_M, z: toZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR1_M, z: toZ(64) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_retort_bench',
      kind: 'counter',
      position: Object.freeze({ x: toX(69), y: FLOOR1_M, z: toZ(79) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(69), y: FLOOR1_M, z: toZ(91) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(69), y: FLOOR1_M, z: toZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(69), y: FLOOR1_M, z: toZ(93) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_reagent_cabinet',
      kind: 'storage',
      position: Object.freeze({ x: toX(40), y: FLOOR2_M, z: toZ(44) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: FLOOR2_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: FLOOR2_M, z: toZ(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: FLOOR2_M, z: toZ(56) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_condenser_trough',
      kind: 'water',
      position: Object.freeze({ x: toX(18), y: FLOOR1_M, z: toZ(69) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(5), y: FLOOR1_M, z: toZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(10), y: FLOOR1_M, z: toZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(4), y: FLOOR1_M, z: toZ(69) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lab_entry_portal',
      kind: 'door',
      socket: 'sock_lab_portal',
      node: PORTAL_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 20), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lab_alembic_station',
      kind: 'station',
      socket: 'sock_alembic_furnace',
      node: ALEMBIC_COWL_NODE,
      at: Object.freeze([toX(50), toY(FLOOR1 + 13), toZ(64)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'crimson_alchemy',
    }),
    Object.freeze({
      id: 'lab_retort_counter',
      kind: 'counter',
      socket: 'sock_retort_bench',
      node: FLASK_SIGN_NODE,
      at: Object.freeze([toX(69), toY(FLOOR1 + 14), toZ(79)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lab_reagent_storage',
      kind: 'storage',
      socket: 'sock_reagent_cabinet',
      node: REAGENT_CABINET_NODE,
      at: Object.freeze([toX(40), toY(FLOOR2 + 10), toZ(44)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['elixir', 'herb', 'reagent', 'scroll']),
      slots: 16,
    }),
    Object.freeze({
      id: 'lab_condenser_water',
      kind: 'water',
      socket: 'sock_condenser_trough',
      node: ALEMBIC_COWL_NODE,
      at: Object.freeze([toX(18), toY(10), toZ(69)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeBasalt(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = paint('ashlar', shadeColorHex(loHex, 0.88));
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 6) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark(x, y, z);
    return base(x, y, z);
  };
}

function makeCrimsonBrick(hiHex, loHex) {
  const hi = paint('ashlar', hiHex);
  const lo = paint('ashlar', loHex);
  const mortar = paint('ashlar', shadeColorHex(loHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    if (y % 6 === 0) return mortar(x, y, z);
    return (((Math.floor(x / 8) + Math.floor(z / 8) + course) & 1) === 0)
      ? hi(x, y, z)
      : lo(x, y, z);
  };
}

function makeCheckeredFloor(hexA, hexB) {
  const pa = paint('ashlar', hexA);
  const pb = paint('ashlar', hexB);
  return (x, y, z) => {
    const tile = ((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0;
    return tile ? pa(x, y, z) : pb(x, y, z);
  };
}

function makeRoofSlate(hexA, hexB, ridgeHex) {
  const pa = paint('tile', hexA);
  const pb = paint('tile', hexB);
  const pr = paint('tile', ridgeHex);
  return (x, y, z) => {
    if (y % 7 === 0) return pr(x, y, z);
    return ((Math.floor(y / 2) + Math.floor(x / 6)) & 1) === 0 ? pa(x, y, z) : pb(x, y, z);
  };
}

function addWallSconce(g, x, y, z, mountDx, mountDz, ironPaint, copperPaint) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 2, z0, x1, y + 4, z1, ironPaint, MAT_METAL);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 3, z + 1, copperPaint, MAT_METAL);
  g.box(x, y, z, x, y + 2, z, PAL.lanternGlow, MAT_LAMP);
}

function addPointedWindow(g, glassPanes, opts, mats) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    tint,
  } = opts;
  const { quoinPaint, ironPaint, copperPaint } = mats;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    // Deep recessed basalt sill + corbel + copper-iron pointed arch frame
    g.box(u0 - 3, y0 - 3, wallOuter - inwardSign * 2, u1 + 3, y0 - 1, wallOuter + inwardSign, quoinPaint);
    g.box(u0 - 2, y0 - 4, wallOuter - inwardSign, u0, y0 - 3, wallOuter, quoinPaint);
    g.box(u1, y0 - 4, wallOuter - inwardSign, u1 + 2, y0 - 3, wallOuter, quoinPaint);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, ironPaint, MAT_METAL);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, ironPaint, MAT_METAL);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, copperPaint, MAT_METAL);
    g.box(u0 + 2, y1 + 4, wallOuter - inwardSign * 2, u1 - 2, y1 + 5, wallOuter + inwardSign, copperPaint, MAT_METAL);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, ironPaint, MAT_METAL);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, copperPaint, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint,
      emissive: 0.54,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 3, u0 - 3, wallOuter + inwardSign, y0 - 1, u1 + 3, quoinPaint);
    g.box(wallOuter - inwardSign, y0 - 4, u0 - 2, wallOuter, y0 - 3, u0, quoinPaint);
    g.box(wallOuter - inwardSign, y0 - 4, u1, wallOuter, y0 - 3, u1 + 2, quoinPaint);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, ironPaint, MAT_METAL);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, ironPaint, MAT_METAL);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, copperPaint, MAT_METAL);
    g.box(wallOuter - inwardSign * 2, y1 + 4, u0 + 2, wallOuter + inwardSign, y1 + 5, u1 - 2, copperPaint, MAT_METAL);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, ironPaint, MAT_METAL);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, copperPaint, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint,
      emissive: 0.54,
    }));
  }
}

function buildLabStructure(g, glassPanes) {
  const basalt = makeBasalt(PAL.plinthB, PAL.plinthA);
  const crimsonBrick = makeCrimsonBrick(PAL.wallPrimary, PAL.wallSecondary);
  const floorCheck = makeCheckeredFloor(PAL.floorA, PAL.floorB);
  const darkTimber = paint('timber', PAL.timberIron);
  const roofSlate = makeRoofSlate(PAL.roofMain, PAL.roofAlt, PAL.roofRidge);
  const quoinPaint = paint('ashlar', PAL.quoin);
  const ironPaint = paint('metal', PAL.iron);
  const copperPaint = paint('metal', PAL.copper);
  const ridgePaint = paint('tile', PAL.roofRidge);
  const herbPaint = paint('thatch', PAL.herbGreen);
  const herbDarkPaint = paint('thatch', PAL.herbDark);
  const parchmentPaint = paint('plaster', PAL.parchmentGold);
  const winMats = { quoinPaint, ironPaint, copperPaint };

  // 1. Grounded Volcanic-Basalt Plinth, Front Portico Deck & Entry Steps (y = 0..FLOOR1)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 4, basalt);
  g.box(A - 3, 1, C - 3, B + 3, FLOOR1, D_WALL + 3, basalt);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, floorCheck);

  // Front gothic portico platform (x = 64..110, z = D_WALL+2..125) + steps (z = 126..131)
  g.box(64, 0, D_WALL + 2, 110, FLOOR1, 125, basalt);
  g.box(69, 0, 126, 105, 2, 128, basalt);
  g.box(69, 0, 129, 105, 1, 131, basalt);

  // 2. West Dry-Carved Basalt Condenser Cooling Trough (strictly zero baked water voxels)
  g.box(10, 0, 51, 27, 13, 85, basalt);
  g.clearBox(13, 5, 54, 22, 14, 82);
  g.box(10, 13, 51, 24, 13, 53, quoinPaint);
  g.box(10, 13, 83, 24, 13, 85, quoinPaint);
  g.box(10, 13, 51, 12, 13, 85, quoinPaint);

  // East Exterior Herb-Drying Rack grounded to y = 0 (x = 147..157, z = 46..87)
  g.box(146, 0, 46, 157, 3, 87, basalt);
  for (const rz of [49, 67, 84]) {
    g.box(148, 3, rz, 150, 28, rz + 1, ironPaint, MAT_METAL);
    g.box(155, 3, rz, 156, 28, rz + 1, ironPaint, MAT_METAL);
    g.box(146, 26, rz, 156, 27, rz + 1, ironPaint, MAT_METAL);
  }
  g.box(148, 13, 49, 156, 14, 85, copperPaint, MAT_METAL);
  g.box(150, 15, 51, 154, 17, 83, herbPaint);
  g.box(148, 22, 49, 156, 23, 85, copperPaint, MAT_METAL);
  g.box(150, 24, 51, 154, 26, 83, herbDarkPaint);

  // 3. Main 2-Story Volcanic-Basalt Base & Glazed Crimson-Brick Shell
  g.box(A, FLOOR1, C, B, 18, C + WT, basalt);
  g.box(A, FLOOR1, D_WALL - WT, B, 18, D_WALL, basalt);
  g.box(A, FLOOR1, C, A + WT, 18, D_WALL, basalt);
  g.box(B - WT, FLOOR1, C, B, 18, D_WALL, basalt);

  g.box(A, 19, C, B, PLATE, C + WT, crimsonBrick);
  g.box(A, 19, D_WALL - WT, B, PLATE, D_WALL, crimsonBrick);
  g.box(A, 19, C, A + WT, PLATE, D_WALL, crimsonBrick);
  g.box(B - WT, 19, C, B, PLATE, D_WALL, crimsonBrick);

  // Stepped Basalt Corner Quoin Piers (ArchitecturalRelief) & Forged Black-Iron Facade Ribs
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, PLATE + 3, cz + 3, basalt);
    g.box(cx - 4, 0, cz - 4, cx + 4, 18, cz + 4, quoinPaint);
  }

  // ArchitecturalRelief: wallFrame + steppedPier pilasters on all 4 facades
  const frontWall = wallFrame(g, 'front', D_WALL);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);
  for (const px of [A + 22, B - 22]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: PLATE - 2, half: 2, stone: basalt, trim: quoinPaint });
    steppedPier(rearWall, { center: px, base: GRADE, spring: PLATE - 2, half: 2, stone: basalt, trim: quoinPaint });
  }
  for (const pz of [C + 22, D_WALL - 22]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: PLATE - 2, half: 2, stone: basalt, trim: quoinPaint });
    steppedPier(rightWall, { center: pz, base: GRADE, spring: PLATE - 2, half: 2, stone: basalt, trim: quoinPaint });
  }
  // Forged vertical ribs & copper stringcourses via wallFrame
  for (const tx of [A + 40, B - 40]) {
    frontWall(tx, FLOOR1 + 1, 0, tx + 1, PLATE, 2, ironPaint, MAT_METAL);
    rearWall(tx, FLOOR1 + 1, 0, tx + 1, PLATE, 2, ironPaint, MAT_METAL);
  }

  // Horizontal iron cornice bands at FLOOR2 and PLATE (carved hollow inside)
  g.box(A - 3, FLOOR2 - 1, C - 3, B + 3, FLOOR2 + 1, D_WALL + 3, ironPaint, MAT_METAL);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE + 1, D_WALL + 3, ironPaint, MAT_METAL);
  g.clearBox(A + WT + 1, PLATE - 1, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  // Front Gothic Iron-Ribbed Entry Portico (x = 66..108, z = D_WALL..124, y = 3..56)
  g.box(66, FLOOR1, 120, 70, 55, 124, basalt);
  g.box(104, FLOOR1, 120, 108, 55, 124, basalt);
  g.box(65, 52, D_WALL, 109, 56, 125, ironPaint, MAT_METAL);
  g.box(68, 56, D_WALL, 106, 59, 124, ridgePaint);
  // Portico iron arch brackets & relief archRing
  g.box(70, 48, 121, 77, 52, 123, ironPaint, MAT_METAL);
  g.box(97, 48, 121, 104, 52, 123, ironPaint, MAT_METAL);
  const porticoWall = wallFrame(g, 'front', 124);
  archRing(porticoWall, {
    center: MID_X, spring: 36, radius: 15, thickness: 3, depth: 2,
    stone: copperPaint, joint: ironPaint, key: quoinPaint,
  });

  // 4. 2F Floor Slab & Walkable 1:2 Two-Flight L-Shaped Iron-Timber Staircase
  g.box(A + WT, FLOOR2 - 3, C + WT, B - WT, FLOOR2, D_WALL - WT, darkTimber);
  // Flush stairwell cutout along North-East (x = 82..140, z = 28..95)
  g.clearBox(82, FLOOR2 - 3, 28, 140, FLOOR2 + 3, 95);

  // Flight 1: West-to-East along North wall (z = 28..45, 18 voxels = 1.125m wide)
  // 25 steps (sy = 4..28, tread = 2 voxels: sx0 = 61 + s*2 -> 61..110)
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 61 + s * 2;
    g.box(sx0, FLOOR1, 28, sx0 + 1, sy, 45, darkTimber);
    g.box(sx0, sy, 28, sx0 + 1, sy, 28, ironPaint, MAT_METAL);
    g.box(sx0, sy, 45, sx0 + 1, sy, 45, ironPaint, MAT_METAL);
  }
  // Mid-landing (x = 111..140, z = 28..47, y = FLOOR1..28)
  g.box(111, FLOOR1, 28, 140, 28, 47, darkTimber);
  // Flight 2: North-to-South along East wall (x = 122..140, 19 voxels = 1.1875m wide)
  // 24 steps (sy = 29..52, tread = 2 voxels: sz0 = 48 + s*2 -> 48..95)
  for (let s = 0; s < 24; s += 1) {
    const sy = 29 + s;
    const sz0 = 48 + s * 2;
    g.box(122, FLOOR1, sz0, 140, sy, sz0 + 1, darkTimber);
    g.box(122, sy, sz0, 122, sy, sz0 + 1, ironPaint, MAT_METAL);
    g.box(140, sy, sz0, 140, sy, sz0 + 1, ironPaint, MAT_METAL);
  }
  // Flush 2F landing connection at z = 96..105
  g.box(118, FLOOR2 - 3, 96, 140, FLOOR2, 105, darkTimber);

  // 2F Forged-Iron Stairwell Guardrails
  g.box(80, FLOOR2 + 1, 28, 82, FLOOR2 + 14, 30, ironPaint, MAT_METAL);
  g.box(80, FLOOR2 + 1, 94, 82, FLOOR2 + 14, 96, ironPaint, MAT_METAL);
  g.box(118, FLOOR2 + 1, 95, 120, FLOOR2 + 14, 96, ironPaint, MAT_METAL);
  g.box(80, FLOOR2 + 13, 28, 82, FLOOR2 + 14, 96, copperPaint, MAT_METAL);
  g.box(80, FLOOR2 + 6, 28, 82, FLOOR2 + 8, 96, ironPaint, MAT_METAL);
  g.box(80, FLOOR2 + 13, 95, 120, FLOOR2 + 14, 96, copperPaint, MAT_METAL);
  g.box(80, FLOOR2 + 6, 95, 120, FLOOR2 + 8, 96, ironPaint, MAT_METAL);
  for (let rz = 36; rz <= 89; rz += 9) {
    g.box(80, FLOOR2 + 1, rz, 82, FLOOR2 + 13, rz + 1, ironPaint, MAT_METAL);
  }
  for (let rx = 89; rx <= 113; rx += 8) {
    g.box(rx, FLOOR2 + 1, 95, rx + 1, FLOOR2 + 13, 96, ironPaint, MAT_METAL);
  }

  // 5. Carve Main Pointed-Arch Entry Portal (x = 74..100, y = 4..44, zero glass) + archRing relief
  g.box(71, FLOOR1, D_WALL - 1, 73, 46, D_WALL + 3, quoinPaint);
  g.box(101, FLOOR1, D_WALL - 1, 103, 46, D_WALL + 3, quoinPaint);
  g.box(70, 45, D_WALL - 1, 104, 48, D_WALL + 3, ironPaint, MAT_METAL);
  archRing(frontWall, {
    center: MID_X, spring: 32, radius: 13, thickness: 3, depth: 3,
    stone: copperPaint, joint: ironPaint, key: quoinPaint,
  });
  g.clearBox(74, FLOOR1 + 1, D_WALL - WT - 1, 100, 44, D_WALL + 4);

  // 6. West Alchemy Distillation Furnace, Copper Alembic Dome, Condenser Coil & Towering Chimney
  g.box(33, FLOOR1, 56, 49, 23, 72, basalt);
  g.clearBox(43, 5, 61, 49, 15, 67);
  g.box(40, 5, 61, 45, 8, 67, PAL.elixirRed, MAT_LAMP);
  g.box(41, 9, 63, 44, 12, 65, PAL.lanternGlow, MAT_LAMP);
  // Copper alembic boiler dome sitting atop furnace
  g.box(36, 24, 59, 46, 32, 69, copperPaint, MAT_METAL);
  g.box(37, 33, 60, 45, 36, 68, copperPaint, MAT_METAL);
  // Copper condenser distillation pipe exiting West wall into dry-carved condenser trough
  g.box(18, 19, 63, 36, 21, 65, copperPaint, MAT_METAL);
  g.box(18, 12, 63, 20, 21, 65, copperPaint, MAT_METAL);

  // Towering Iron-Banded Alembic Chimney Shaft with Corbeled Crown (y = 36..CHIMNEY_TOP)
  g.box(36, 36, 59, 46, CHIMNEY_TOP, 69, basalt);
  for (let cy = 46; cy <= CHIMNEY_TOP - 6; cy += 15) {
    g.box(35, cy, 58, 47, cy + 1, 70, ironPaint, MAT_METAL);
    g.box(35, cy + 2, 58, 47, cy + 3, 70, copperPaint, MAT_METAL);
  }
  // Stepped corbel chimney cap
  g.box(35, CHIMNEY_TOP - 5, 58, 47, CHIMNEY_TOP - 3, 70, quoinPaint);
  g.box(34, CHIMNEY_TOP - 2, 57, 48, CHIMNEY_TOP, 71, ironPaint, MAT_METAL);
  // True continuous vertical flue unobstructed from firebox up to CHIMNEY_TOP
  g.clearBox(38, 18, 61, 44, CHIMNEY_TOP, 67);

  // 7. Interior 1F & 2F Alchemy Furnishings
  g.box(59, FLOOR1 + 1, 69, 79, FLOOR1 + 12, 82, darkTimber);
  g.box(58, FLOOR1 + 13, 68, 80, FLOOR1 + 14, 83, quoinPaint);
  g.box(61, FLOOR1 + 15, 72, 64, FLOOR1 + 18, 74, PAL.elixirRed, MAT_LAMP);
  g.box(69, FLOOR1 + 15, 73, 72, FLOOR1 + 19, 76, copperPaint, MAT_METAL);
  g.box(74, FLOOR1 + 15, 72, 77, FLOOR1 + 18, 74, PAL.windowAmber, MAT_LAMP);

  g.box(33, FLOOR1 + 1, 84, 44, FLOOR1 + 26, 102, darkTimber);
  g.box(44, FLOOR1 + 10, 87, 45, FLOOR1 + 13, 100, PAL.elixirRed, MAT_LAMP);
  g.box(44, FLOOR1 + 19, 87, 45, FLOOR1 + 22, 100, copperPaint, MAT_METAL);

  g.box(54, FLOOR2 + 1, 32, 74, FLOOR2 + 12, 45, darkTimber);
  g.box(52, FLOOR2 + 13, 31, 76, FLOOR2 + 13, 46, parchmentPaint);
  g.box(63, FLOOR2 + 14, 37, 65, FLOOR2 + 17, 40, PAL.lanternGlow, MAT_LAMP);

  g.box(33, FLOOR2 + 1, 79, 44, FLOOR2 + 24, 100, darkTimber);
  g.box(44, FLOOR2 + 9, 82, 45, FLOOR2 + 12, 97, herbPaint);
  g.box(44, FLOOR2 + 18, 82, 45, FLOOR2 + 21, 97, PAL.elixirRed, MAT_LAMP);

  // 8. Pointed-Arch Gothic Stained Windows (14 panes: crimson & warm amber)
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 49, y0: 19, halfU: 6, height: 19, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 125, y0: 19, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 49, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: MID_X, y0: FLOOR2 + 14, halfU: 8, height: 20, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 125, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 49, y0: 19, halfU: 6, height: 19, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 120, y0: 19, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 54, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 118, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 67, y0: 19, halfU: 8, height: 19, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 67, y0: FLOOR2 + 14, halfU: 8, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 90, y0: 19, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 44, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowAmber,
  }, winMats);
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 90, y0: FLOOR2 + 14, halfU: 6, height: 19, tint: PAL.windowCrimson,
  }, winMats);

  // 9. Steep Crimson-Glazed & Volcanic-Slate Pitched Roof with Eaves Rafter Tails & Horned Iron Finials
  const ridgeZ = 67;
  const roofMinZ = 15;
  const roofMaxZ = 118;
  const halfSpanZ = 51;
  const roofHeight = RIDGE - PLATE; // 43 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 6;
    const x1 = B + 6;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 5), roofSlate);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 5), x1, ry, z1, roofSlate);

    if (z0 + 5 < z1 - 5 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 5), A + WT, ry, Math.min(D_WALL, z1 - 5), crimsonBrick);
      g.box(B - WT, ry, Math.max(C, z0 + 5), B, ry, Math.min(D_WALL, z1 - 5), crimsonBrick);
    }
  }
  // Eaves rafter tails along North & South overhangs
  for (let rx = A - 4; rx <= B + 4; rx += 9) {
    g.box(rx, PLATE - 2, roofMinZ, rx + 1, PLATE - 1, C, darkTimber);
    g.box(rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, roofMaxZ, darkTimber);
  }
  // Re-clear chimney flue through roof slope
  g.clearBox(38, 18, 61, 44, CHIMNEY_TOP, 67);

  // Crimson glazed ridge crest & upturned horned black-iron eave finials
  g.box(A - 8, RIDGE - 1, ridgeZ - 2, B + 8, RIDGE + 3, ridgeZ + 2, ridgePaint);
  g.box(A - 8, RIDGE + 3, ridgeZ - 1, B + 8, RIDGE + 4, ridgeZ + 1, copperPaint, MAT_METAL);
  for (const fx of [A - 8, B + 5]) {
    g.box(fx, RIDGE + 3, ridgeZ - 1, fx + 3, RIDGE + 11, ridgeZ + 1, ironPaint, MAT_METAL);
    g.box(fx, RIDGE + 11, ridgeZ - 1, fx + 3, RIDGE + 14, ridgeZ + 1, copperPaint, MAT_METAL);
  }
  for (const [ex, ez] of [[A - 6, roofMinZ], [B + 5, roofMinZ], [A - 6, roofMaxZ - 1], [B + 5, roofMaxZ - 1]]) {
    g.box(ex, PLATE, ez, ex + 1, PLATE + 8, ez + 1, ironPaint, MAT_METAL);
    g.box(ex, PLATE + 8, ez, ex + 1, PLATE + 10, ez + 1, copperPaint, MAT_METAL);
  }

  // 10. Named Kinetic Submeshes (100% 6-connected to main structure)
  g.box(73, FLOOR1 + 1, D_WALL - 18, 75, 42, D_WALL - 5, darkTimber, PORTAL_DOOR_NODE);
  g.box(73, 19, D_WALL - 17, 75, 22, D_WALL - 6, copperPaint, PORTAL_DOOR_NODE);

  g.box(MID_X, 50, 122, MID_X, 52, 123, ironPaint, FLASK_SIGN_NODE);
  g.box(MID_X - 5, 44, 122, MID_X + 5, 50, 123, ironPaint, FLASK_SIGN_NODE);
  g.box(MID_X - 3, 45, 122, MID_X + 3, 49, 123, PAL.elixirRed, FLASK_SIGN_NODE);

  g.box(36, CHIMNEY_TOP, 59, 37, CHIMNEY_TOP + 5, 60, copperPaint, ALEMBIC_COWL_NODE);
  g.box(45, CHIMNEY_TOP, 59, 46, CHIMNEY_TOP + 5, 60, copperPaint, ALEMBIC_COWL_NODE);
  g.box(36, CHIMNEY_TOP, 68, 37, CHIMNEY_TOP + 5, 69, copperPaint, ALEMBIC_COWL_NODE);
  g.box(45, CHIMNEY_TOP, 68, 46, CHIMNEY_TOP + 5, 69, copperPaint, ALEMBIC_COWL_NODE);
  g.box(35, CHIMNEY_TOP + 5, 58, 47, CHIMNEY_TOP + 8, 70, copperPaint, ALEMBIC_COWL_NODE);

  g.box(33, FLOOR2 + 1, 31, 46, FLOOR2 + 12, 42, darkTimber, REAGENT_CABINET_NODE);
  g.box(33, FLOOR2 + 13, 31, 46, FLOOR2 + 14, 42, copperPaint, REAGENT_CABINET_NODE);
  g.box(38, FLOOR2 + 9, 42, 41, FLOOR2 + 12, 43, PAL.elixirRed, REAGENT_CABINET_NODE);

  // 11. Nocturnal Brass Wall Sconces (`emissive_lamp`, 100% 6-connected)
  addWallSconce(g, 68, 31, 125, 0, -2, ironPaint, copperPaint);
  addWallSconce(g, 106, 31, 125, 0, -2, ironPaint, copperPaint);
  addWallSconce(g, 64, 31, D_WALL - 6, 0, 2, ironPaint, copperPaint);
  addWallSconce(g, 110, 31, D_WALL - 6, 0, 2, ironPaint, copperPaint);
  addWallSconce(g, 64, FLOOR2 + 23, D_WALL - 6, 0, 2, ironPaint, copperPaint);
  addWallSconce(g, 110, FLOOR2 + 23, D_WALL - 6, 0, 2, ironPaint, copperPaint);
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
    PORTAL_DOOR_NODE,
    FLASK_SIGN_NODE,
    ALEMBIC_COWL_NODE,
    REAGENT_CABINET_NODE,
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_basalt_condenser_cooling_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toX(23) - toX(13)) * (toZ(83) - toZ(54)) * (toY(13) - toY(4)) * 1000).toFixed(2),
    spillRimY: toY(13),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_basalt_condenser_cooling_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toX(13) + toX(23)) * 0.5).toFixed(4),
          y: toY(13),
          z: +((toZ(54) + toZ(83)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toX(23) - toX(13), toZ(83) - toZ(54)) * 0.5).toFixed(4),
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildLabStructure(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(68), toY(46), toZ(125)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(106), toY(46), toZ(125)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toX(49), toY(FLOOR2 + 36), toZ(D_WALL + 3)]),
      size: Object.freeze([0.64, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.parchmentGold,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toX(125), toY(FLOOR2 + 36), toZ(D_WALL + 3)]),
      size: Object.freeze([0.64, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.parchmentGold,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.6,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,10.625,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.7,"hz":2.95,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
