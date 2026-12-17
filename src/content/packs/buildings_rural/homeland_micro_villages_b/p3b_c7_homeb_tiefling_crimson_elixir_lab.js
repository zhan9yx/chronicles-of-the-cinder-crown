/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_tiefling_crimson_elixir_lab.js
 * Phase 3 (P3B29 Seat 2) - Tiefling Crimson Elixir Lab (`c7_homeb_tiefling_crimson_elixir_lab`).
 *
 * Preserves the Tiefling Cinder-Vein crimson alchemy atelier aesthetic:
 * - Volcanic basalt and obsidian plinth, stepped piers, glazed crimson brick walls,
 *   forged black-iron ribs, pointed-arch stained Gothic windows, and horned-iron eaves.
 * - Steep dark-slate and crimson-glazed pitched roof with crimson ridge crest,
 *   towering iron-banded copper alembic chimney with true vertical flue, and a West
 *   dry-carved basalt condenser cooling trough registered via 3D `waterLayout` v2.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable two-flight L-shaped
 *   iron-and-timber staircase linking the 1F distillation hall (+0.16m) to the 2F
 *   reagent and herbarium loft (+3.28m) with >= 2.0m headroom and zero floating voxels.
 * - Nocturnal crimson furnace firebox embers, brass wall sconces, glowing elixir retorts,
 *   and warm crimson-amber stained glass glow.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_tiefling_crimson_elixir_lab';

const VS = 0.08;
const GRID_W = 136;
const GRID_H = 134;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 112; // +8.96m
const CHIMNEY_TOP = 126; // +10.08m

const A = 22;
const B = 114;
const C = 18;
const D_WALL = 86;
const MID_X = 68;
const WT = 4;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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

export const waterLayout = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'west_basalt_condenser_cooling_trough',
      kind: 'cooling_trough',
      waterLevelY: toY(8),
      floorY: toY(3),
      rimY: toY(10),
      bounds: Object.freeze({
        minX: toX(10),
        maxX: toX(18),
        minZ: toZ(42),
        maxZ: toZ(65),
      }),
      tint: 0x3b8c8a,
      opacity: 0.72,
      flowSpeed: 0.25,
    }),
  ]),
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
  waterLayout,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(21 * VS).toFixed(4),
    height: +(32 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 21,
    heightCells: 32,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  waterLayout,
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
    pivot: Object.freeze([toX(58), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.5,
    speedRadPerSec: 1.65,
  }),
  Object.freeze({
    id: FLASK_SIGN_NODE,
    node: FLASK_SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(42), toZ(95)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.45,
  }),
  Object.freeze({
    id: ALEMBIC_COWL_NODE,
    node: ALEMBIC_COWL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(32), toY(CHIMNEY_TOP), toZ(50)]),
    speedRadPerSec: 0.55,
  }),
  Object.freeze({
    id: REAGENT_CABINET_NODE,
    node: REAGENT_CABINET_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(31), toY(FLOOR2 + 10), toZ(24)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_alembic_furnace',
      kind: 'station',
      position: Object.freeze({ x: toX(39), y: FLOOR1_M, z: toZ(50) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(45), y: FLOOR1_M, z: toZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: FLOOR1_M, z: toZ(50) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR1_M, z: toZ(50) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_retort_bench',
      kind: 'counter',
      position: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(62) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(71) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(73) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_reagent_cabinet',
      kind: 'storage',
      position: Object.freeze({ x: toX(31), y: FLOOR2_M, z: toZ(34) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(31), y: FLOOR2_M, z: toZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(31), y: FLOOR2_M, z: toZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(31), y: FLOOR2_M, z: toZ(44) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_condenser_trough',
      kind: 'water',
      position: Object.freeze({ x: toX(14), y: FLOOR1_M, z: toZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(4), y: FLOOR1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(8), y: FLOOR1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(3), y: FLOOR1_M, z: toZ(54) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 16), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lab_alembic_station',
      kind: 'station',
      socket: 'sock_alembic_furnace',
      node: ALEMBIC_COWL_NODE,
      at: Object.freeze([toX(39), toY(FLOOR1 + 10), toZ(50)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'crimson_alchemy',
    }),
    Object.freeze({
      id: 'lab_retort_counter',
      kind: 'counter',
      socket: 'sock_retort_bench',
      node: FLASK_SIGN_NODE,
      at: Object.freeze([toX(54), toY(FLOOR1 + 11), toZ(62)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lab_reagent_storage',
      kind: 'storage',
      socket: 'sock_reagent_cabinet',
      node: REAGENT_CABINET_NODE,
      at: Object.freeze([toX(31), toY(FLOOR2 + 8), toZ(34)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['elixir', 'herb', 'reagent', 'scroll']),
      slots: 16,
    }),
    Object.freeze({
      id: 'lab_condenser_water',
      kind: 'water',
      socket: 'sock_condenser_trough',
      node: ALEMBIC_COWL_NODE,
      at: Object.freeze([toX(14), toY(8), toZ(54)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeBasalt(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    const seam = (((x + z + course * 5) % 11) + 11) % 11;
    if (y % 5 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeCrimsonBrick(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 6) + Math.floor(z / 6) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makeCheckeredFloor(hexA, hexB) {
  return (x, y, z) => {
    const tile = ((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0;
    return tile ? hexA : hexB;
  };
}

function makeRoofSlate(hexA, hexB, ridgeHex) {
  return (x, y) => {
    if (y % 6 === 0) return ridgeHex;
    return (y & 1) === 0 ? hexA : hexB;
  };
}

function addWallSconce(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 2, z0, x1, y + 3, z1, PAL.iron, MAT_METAL);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 2, z + 1, PAL.copper, MAT_METAL);
  g.box(x, y, z, x, y + 1, z, PAL.lanternGlow, MAT_LAMP);
}

function addPointedWindow(g, glassPanes, opts) {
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
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    // Basalt sill + copper-iron pointed arch frame
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.quoin);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.iron, MAT_METAL);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.iron, MAT_METAL);
    g.box(u0 - 1, y1 + 1, wallOuter - inwardSign, u1 + 1, y1 + 2, wallOuter + inwardSign, PAL.copper, MAT_METAL);
    g.box(u0 + 2, y1 + 3, wallOuter - inwardSign, u1 - 2, y1 + 4, wallOuter + inwardSign, PAL.copper, MAT_METAL);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.iron, MAT_METAL);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, PAL.copper, MAT_METAL);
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
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.quoin);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.iron, MAT_METAL);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.iron, MAT_METAL);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 1, wallOuter + inwardSign, y1 + 2, u1 + 1, PAL.copper, MAT_METAL);
    g.box(wallOuter - inwardSign, y1 + 3, u0 + 2, wallOuter + inwardSign, y1 + 4, u1 - 2, PAL.copper, MAT_METAL);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.iron, MAT_METAL);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, PAL.copper, MAT_METAL);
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

  // 1. Grounded Volcanic-Basalt Plinth, Front Portico Deck & Entry Steps (y = 0..FLOOR1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, basalt);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, basalt);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, floorCheck);

  // Front gothic portico platform (x = 50..86, z = D_WALL+2..98) + steps (z = 99..102)
  g.box(50, 0, D_WALL + 2, 86, FLOOR1, 98, basalt);
  g.box(54, 0, 99, 82, 1, 100, basalt);
  g.box(54, 0, 101, 82, 0, 102, basalt);

  // 2. West Dry-Carved Basalt Condenser Cooling Trough (strictly zero baked water voxels)
  // Solid basalt base down to y = 0, rim y = 10, interior dry-carved x = 10..17, z = 42..64, y = 4..10
  g.box(8, 0, 40, 21, 10, 66, basalt);
  g.clearBox(10, 4, 42, 17, 11, 64);
  g.box(8, 10, 40, 19, 10, 41, PAL.quoin);
  g.box(8, 10, 65, 19, 10, 66, PAL.quoin);
  g.box(8, 10, 40, 9, 10, 66, PAL.quoin);

  // East Exterior Herb-Drying Rack grounded to y = 0 (x = 115..123, z = 36..68)
  g.box(114, 0, 36, 123, 2, 68, basalt);
  for (const rz of [38, 52, 66]) {
    g.box(116, 2, rz, 117, 22, rz + 1, PAL.iron, MAT_METAL);
    g.box(121, 2, rz, 122, 22, rz + 1, PAL.iron, MAT_METAL);
    g.box(114, 20, rz, 122, 21, rz + 1, PAL.iron, MAT_METAL);
  }
  g.box(116, 10, 38, 122, 11, 66, PAL.copper, MAT_METAL);
  g.box(117, 12, 40, 121, 13, 64, PAL.herbGreen);
  g.box(116, 17, 38, 122, 18, 66, PAL.copper, MAT_METAL);
  g.box(117, 19, 40, 121, 20, 64, PAL.herbDark);

  // 3. Main 2-Story Volcanic-Basalt Base & Glazed Crimson-Brick Shell
  // Basalt lower dado (y = FLOOR1..14)
  g.box(A, FLOOR1, C, B, 14, C + WT, basalt);
  g.box(A, FLOOR1, D_WALL - WT, B, 14, D_WALL, basalt);
  g.box(A, FLOOR1, C, A + WT, 14, D_WALL, basalt);
  g.box(B - WT, FLOOR1, C, B, 14, D_WALL, basalt);

  // Glazed crimson brick walls (y = 15..PLATE)
  g.box(A, 15, C, B, PLATE, C + WT, crimsonBrick);
  g.box(A, 15, D_WALL - WT, B, PLATE, D_WALL, crimsonBrick);
  g.box(A, 15, C, A + WT, PLATE, D_WALL, crimsonBrick);
  g.box(B - WT, 15, C, B, PLATE, D_WALL, crimsonBrick);

  // Stepped Basalt Corner Quoin Piers & Forged Black-Iron Facade Ribs
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, PLATE + 2, cz + 2, basalt);
    g.box(cx - 3, 0, cz - 3, cx + 3, 14, cz + 3, PAL.quoin);
  }
  // Horizontal iron cornice bands at FLOOR2 and PLATE
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, PAL.iron, MAT_METAL);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 1, C - 2, B + 2, PLATE + 1, D_WALL + 2, PAL.iron, MAT_METAL);
  g.clearBox(A + WT + 1, PLATE - 1, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 18) {
    g.box(tx, FLOOR1 + 1, D_WALL, tx + 1, PLATE, D_WALL + 1, PAL.iron, MAT_METAL);
    g.box(tx, FLOOR1 + 1, C - 1, tx + 1, PLATE, C, PAL.iron, MAT_METAL);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 18) {
    g.box(A - 1, FLOOR1 + 1, tz, A, PLATE, tz + 1, PAL.iron, MAT_METAL);
    g.box(B, FLOOR1 + 1, tz, B + 1, PLATE, tz + 1, PAL.iron, MAT_METAL);
  }

  // Front Gothic Iron-Ribbed Entry Portico (x = 52..84, z = D_WALL..97, y = 2..44)
  g.box(52, FLOOR1, 94, 55, 43, 97, basalt);
  g.box(81, FLOOR1, 94, 84, 43, 97, basalt);
  g.box(51, 41, D_WALL, 85, 44, 98, PAL.iron, MAT_METAL);
  g.box(53, 44, D_WALL, 83, 46, 97, PAL.roofRidge);
  // Portico iron arch bracket
  g.box(55, 38, 95, 60, 41, 96, PAL.iron, MAT_METAL);
  g.box(76, 38, 95, 81, 41, 96, PAL.iron, MAT_METAL);

  // 4. 2F Floor Slab & Walkable 1:2 Two-Flight L-Shaped Iron-Timber Staircase
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, darkTimber);
  // Flush stairwell cutout along North-East (x = 64..110, z = 22..75)
  g.clearBox(64, FLOOR2 - 2, 22, 110, FLOOR2 + 2, 75);

  // Flight 1: West-to-East along North wall (z = 22..35, 14 voxels = 1.12m wide)
  // 20 steps (sy = 3..22, tread = 2 voxels: sx0 = 48 + s*2)
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 48 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, darkTimber);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, PAL.iron, MAT_METAL);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, PAL.iron, MAT_METAL);
  }
  // Mid-landing (x = 88..109, z = 22..37, y = 2..22)
  g.box(88, FLOOR1, 22, 109, 22, 37, darkTimber);
  // Flight 2: North-to-South along East wall (x = 95..109, 15 voxels = 1.20m wide)
  // 19 steps (sy = 23..41, tread = 2 voxels: sz0 = 38 + s*2)
  for (let s = 0; s < 19; s += 1) {
    const sy = 23 + s;
    const sz0 = 38 + s * 2;
    g.box(95, FLOOR1, sz0, 109, sy, sz0 + 1, darkTimber);
    g.box(95, sy, sz0, 95, sy, sz0 + 1, PAL.iron, MAT_METAL);
    g.box(109, sy, sz0, 109, sy, sz0 + 1, PAL.iron, MAT_METAL);
  }
  // Flush 2F landing connection at z = 76..82
  g.box(92, FLOOR2 - 2, 76, 110, FLOOR2, 82, darkTimber);

  // 2F Forged-Iron Stairwell Guardrails (West x = 63..64, South-West z = 75..76)
  g.box(63, FLOOR2 + 1, 22, 64, FLOOR2 + 11, 23, PAL.iron, MAT_METAL);
  g.box(63, FLOOR2 + 1, 74, 64, FLOOR2 + 11, 76, PAL.iron, MAT_METAL);
  g.box(92, FLOOR2 + 1, 75, 93, FLOOR2 + 11, 76, PAL.iron, MAT_METAL);
  g.box(63, FLOOR2 + 10, 22, 64, FLOOR2 + 11, 76, PAL.copper, MAT_METAL);
  g.box(63, FLOOR2 + 5, 22, 64, FLOOR2 + 6, 76, PAL.iron, MAT_METAL);
  g.box(63, FLOOR2 + 10, 75, 93, FLOOR2 + 11, 76, PAL.copper, MAT_METAL);
  g.box(63, FLOOR2 + 5, 75, 93, FLOOR2 + 6, 76, PAL.iron, MAT_METAL);
  for (let rz = 28; rz <= 70; rz += 7) {
    g.box(63, FLOOR2 + 1, rz, 64, FLOOR2 + 10, rz + 1, PAL.iron, MAT_METAL);
  }
  for (let rx = 70; rx <= 88; rx += 6) {
    g.box(rx, FLOOR2 + 1, 75, rx + 1, FLOOR2 + 10, 76, PAL.iron, MAT_METAL);
  }

  // 5. Carve Main Pointed-Arch Entry Portal (x = 58..78, y = 3..34, zero glass)
  g.box(56, FLOOR1, D_WALL - 1, 57, 36, D_WALL + 2, PAL.quoin);
  g.box(79, FLOOR1, D_WALL - 1, 80, 36, D_WALL + 2, PAL.quoin);
  g.box(55, 35, D_WALL - 1, 81, 38, D_WALL + 2, PAL.iron, MAT_METAL);
  g.box(60, 38, D_WALL - 1, 76, 40, D_WALL + 2, PAL.copper, MAT_METAL);
  g.clearBox(58, FLOOR1 + 1, D_WALL - WT - 1, 78, 34, D_WALL + 3);

  // 6. West Alchemy Distillation Furnace, Copper Alembic Dome, Condenser Coil & Towering Chimney
  // Grounded basalt furnace hearth (x = 26..38, z = 44..56, y = 2..18)
  g.box(26, FLOOR1, 44, 38, 18, 56, basalt);
  // Carve firebox mouth on East face (x = 34..38, z = 48..52, y = 4..12) with crimson embers
  g.clearBox(34, 4, 48, 38, 12, 52);
  g.box(31, 4, 48, 35, 6, 52, PAL.elixirRed, MAT_LAMP);
  g.box(32, 7, 49, 34, 9, 51, PAL.lanternGlow, MAT_LAMP);
  // Copper alembic boiler dome sitting atop furnace (y = 19..27)
  g.box(28, 19, 46, 36, 25, 54, PAL.copper, MAT_METAL);
  g.box(29, 26, 47, 35, 28, 53, PAL.copper, MAT_METAL);
  // Copper condenser distillation pipe exiting West wall into dry-carved condenser trough
  g.box(14, 15, 49, 28, 16, 51, PAL.copper, MAT_METAL);
  g.box(14, 9, 49, 15, 16, 51, PAL.copper, MAT_METAL);

  // Towering Iron-Banded Alembic Chimney Shaft rising through 2F & roof (y = 28..CHIMNEY_TOP)
  g.box(28, 28, 46, 36, CHIMNEY_TOP, 54, basalt);
  for (let cy = 36; cy <= CHIMNEY_TOP - 4; cy += 12) {
    g.box(27, cy, 45, 37, cy + 1, 55, PAL.iron, MAT_METAL);
    g.box(27, cy + 2, 45, 37, cy + 2, 55, PAL.copper, MAT_METAL);
  }
  // Chimney crown rim
  g.box(27, CHIMNEY_TOP - 2, 45, 37, CHIMNEY_TOP, 55, PAL.iron, MAT_METAL);
  // True continuous vertical flue unobstructed from firebox up to CHIMNEY_TOP
  g.clearBox(30, 14, 48, 34, CHIMNEY_TOP, 52);

  // 7. Interior 1F & 2F Alchemy Furnishings (All grounded solidly on FLOOR1 / FLOOR2)
  // 1F Central Glass-Retort Workbench (x = 46..62, z = 54..64, y = 3..12)
  g.box(46, FLOOR1 + 1, 54, 62, FLOOR1 + 9, 64, darkTimber);
  g.box(45, FLOOR1 + 10, 53, 63, FLOOR1 + 11, 65, PAL.quoin);
  // Glowing crimson & amber elixir retorts resting on workbench (y = 14..16)
  g.box(48, FLOOR1 + 12, 56, 50, FLOOR1 + 14, 58, PAL.elixirRed, MAT_LAMP);
  g.box(54, FLOOR1 + 12, 57, 56, FLOOR1 + 15, 59, PAL.copper, MAT_METAL);
  g.box(58, FLOOR1 + 12, 56, 60, FLOOR1 + 14, 58, PAL.windowAmber, MAT_LAMP);

  // 1F South-West Apothecary Bottle Shelf (x = 26..34, z = 66..80)
  g.box(26, FLOOR1 + 1, 66, 34, FLOOR1 + 20, 80, darkTimber);
  g.box(34, FLOOR1 + 8, 68, 35, FLOOR1 + 10, 78, PAL.elixirRed, MAT_LAMP);
  g.box(34, FLOOR1 + 15, 68, 35, FLOOR1 + 17, 78, PAL.copper, MAT_METAL);

  // 2F Herbarium & Grimoire Study Desk (x = 42..58, z = 25..35)
  g.box(42, FLOOR2 + 1, 25, 58, FLOOR2 + 9, 35, darkTimber);
  g.box(41, FLOOR2 + 10, 24, 59, FLOOR2 + 10, 36, PAL.parchmentGold);
  g.box(49, FLOOR2 + 11, 29, 51, FLOOR2 + 13, 31, PAL.lanternGlow, MAT_LAMP);

  // 2F Herbarium Bottle & Dried-Herb Rack along West wall (x = 26..34, z = 62..78)
  g.box(26, FLOOR2 + 1, 62, 34, FLOOR2 + 19, 78, darkTimber);
  g.box(34, FLOOR2 + 7, 64, 35, FLOOR2 + 9, 76, PAL.herbGreen);
  g.box(34, FLOOR2 + 14, 64, 35, FLOOR2 + 16, 76, PAL.elixirRed, MAT_LAMP);

  // 8. Pointed-Arch Gothic Stained Windows (14 panes: crimson & warm amber)
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 38, y0: 15, halfU: 5, height: 15, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 98, y0: 15, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 38, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: MID_X, y0: FLOOR2 + 11, halfU: 6, height: 16, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 98, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 38, y0: 15, halfU: 5, height: 15, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 94, y0: 15, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 42, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 92, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: 15, halfU: 6, height: 15, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: FLOOR2 + 11, halfU: 6, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 70, y0: 15, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 34, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowAmber,
  });
  addPointedWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 70, y0: FLOOR2 + 11, halfU: 5, height: 15, tint: PAL.windowCrimson,
  });

  // 9. Steep Crimson-Glazed & Volcanic-Slate Pitched Roof with Horned Black-Iron Eaves
  const ridgeZ = 52;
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
    const x0 = A - 5;
    const x1 = B + 5;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), roofSlate);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, roofSlate);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), crimsonBrick);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), crimsonBrick);
    }
  }
  // Re-clear chimney flue through roof slope so chimney stays cleanly unobstructed
  g.clearBox(30, 14, 48, 34, CHIMNEY_TOP, 52);

  // Crimson glazed ridge crest & upturned horned black-iron eave finials at all 4 corners + ridge peaks
  g.box(A - 6, RIDGE - 1, ridgeZ - 2, B + 6, RIDGE + 2, ridgeZ + 2, PAL.roofRidge);
  g.box(A - 6, RIDGE + 2, ridgeZ - 1, B + 6, RIDGE + 3, ridgeZ + 1, PAL.copper, MAT_METAL);
  for (const fx of [A - 6, B + 4]) {
    g.box(fx, RIDGE + 2, ridgeZ - 1, fx + 2, RIDGE + 9, ridgeZ + 1, PAL.iron, MAT_METAL);
    g.box(fx, RIDGE + 9, ridgeZ - 1, fx + 2, RIDGE + 11, ridgeZ + 1, PAL.copper, MAT_METAL);
  }
  for (const [ex, ez] of [[A - 5, roofMinZ], [B + 4, roofMinZ], [A - 5, roofMaxZ - 1], [B + 4, roofMaxZ - 1]]) {
    g.box(ex, PLATE, ez, ex + 1, PLATE + 6, ez + 1, PAL.iron, MAT_METAL);
    g.box(ex, PLATE + 6, ez, ex + 1, PLATE + 8, ez + 1, PAL.copper, MAT_METAL);
  }

  // 10. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 10a. Open iron-studded door leaf parked inside West jamb (touches floor y = 2 & wall z = D_WALL-4)
  g.box(57, FLOOR1 + 1, D_WALL - 14, 59, 33, D_WALL - 4, PAL.timberIron, PORTAL_DOOR_NODE);
  g.box(57, 15, D_WALL - 13, 59, 17, D_WALL - 5, PAL.copper, PORTAL_DOOR_NODE);

  // 10b. Hanging Horned-Flask Iron Signboard suspended directly beneath portico lintel (y = 41)
  g.box(MID_X, 39, 95, MID_X, 41, 96, PAL.iron, FLASK_SIGN_NODE);
  g.box(MID_X - 4, 34, 95, MID_X + 4, 39, 96, PAL.iron, FLASK_SIGN_NODE);
  g.box(MID_X - 2, 35, 95, MID_X + 2, 38, 96, PAL.elixirRed, FLASK_SIGN_NODE);

  // 10c. Rotating Copper Exhaust Cowl mounted atop chimney rim (touches y = CHIMNEY_TOP at x = 28..36)
  g.box(28, CHIMNEY_TOP, 46, 29, CHIMNEY_TOP + 4, 47, PAL.copper, ALEMBIC_COWL_NODE);
  g.box(35, CHIMNEY_TOP, 46, 36, CHIMNEY_TOP + 4, 47, PAL.copper, ALEMBIC_COWL_NODE);
  g.box(28, CHIMNEY_TOP, 53, 29, CHIMNEY_TOP + 4, 54, PAL.copper, ALEMBIC_COWL_NODE);
  g.box(35, CHIMNEY_TOP, 53, 36, CHIMNEY_TOP + 4, 54, PAL.copper, ALEMBIC_COWL_NODE);
  g.box(27, CHIMNEY_TOP + 4, 45, 37, CHIMNEY_TOP + 6, 55, PAL.copper, ALEMBIC_COWL_NODE);

  // 10d. 2F Reagent Storage Cabinet grounded on FLOOR2 (x = 26..36, z = 24..33, y = 42..52)
  g.box(26, FLOOR2 + 1, 24, 36, FLOOR2 + 9, 33, PAL.timberIron, REAGENT_CABINET_NODE);
  g.box(26, FLOOR2 + 10, 24, 36, FLOOR2 + 11, 33, PAL.copper, REAGENT_CABINET_NODE);
  g.box(30, FLOOR2 + 7, 33, 32, FLOOR2 + 9, 34, PAL.elixirRed, REAGENT_CABINET_NODE);

  // 11. Nocturnal Brass Wall Sconces (`emissive_lamp`, 100% 6-connected to piers & walls)
  addWallSconce(g, 53, 24, 98, 0, -2);
  addWallSconce(g, 83, 24, 98, 0, -2);
  addWallSconce(g, 50, 24, D_WALL - 5, 0, 2);
  addWallSconce(g, 86, 24, D_WALL - 5, 0, 2);
  addWallSconce(g, 50, FLOOR2 + 18, D_WALL - 5, 0, 2);
  addWallSconce(g, 86, FLOOR2 + 18, D_WALL - 5, 0, 2);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildLabStructure(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(53), toY(36), toZ(98)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(83), toY(36), toZ(98)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toX(38), toY(FLOOR2 + 28), toZ(D_WALL + 2)]),
      size: Object.freeze([0.64, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.parchmentGold,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toX(98), toY(FLOOR2 + 28), toZ(D_WALL + 2)]),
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
    waterLayout,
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  kineticParts,
  build,
});
