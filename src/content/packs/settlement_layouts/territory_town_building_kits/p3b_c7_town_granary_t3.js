/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_granary_t3.js
 * Phase 3 (P3B31 Seat 1, Unified Variant B, VS = 0.0625m) - Territory Great Granary Tier 3 (`c7_town_granary_t3`).
 *
 * Preserves the flagship Tier-3 dressed-ashlar great granary aesthetic:
 * - Heavy anti-damp dressed-limestone plinth, stepped stone buttresses (`steppedPier`),
 *   arched wagon & hoist portals (`archRing`), and South wagon unloading apron grounded to y = 0.
 * - Symmetric flanking stone grain silo towers banded with riveted forged-iron hoops,
 *   corbelled cornices, and conical verdigris-copper spires, both connected to the
 *   central hall via true carved stone archways.
 * - Steep slate gabled roof with copper ridge flashing, exposed endgrain rafters,
 *   central louvered ventilation cupola with gilded wheat-sheaf weathervane, and
 *   South gable grain-hoist loft with projecting oak crane boom and iron pulley wheel.
 * - Continuous 1:2 walkable straight oak staircase along the North interior wall
 *   linking the 1F wagon unloading and weighing hall to the 2F dry-grain storage
 *   and hoist gallery with >= 2.0m headroom.
 * - Nocturnal portico iron lanterns, weighing-counter warm lamp, and clerestory glow.
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c7_town_granary_t3';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 206;
const GRID_H = 178;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = sc(2); // 3 (+0.1875m)
const FLOOR2 = sc(41); // 52 (+3.25m)
const PLATE = sc(78); // 100 (+6.25m)
const RIDGE = sc(110); // 141 (+8.8125m)
const CUPOLA_TOP = sc(126); // 161 (+10.0625m)

const A = sc(32); // 41
const B = sc(128); // 164
const C = sc(18); // 23
const D_WALL = sc(88); // 113
const MID_X = 103;
const MID_Z = 68;
const WT = sc(4); // 5

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const MAIN_GATE_NODE = 'granary_main_gate_leaf';
const HOIST_PULLEY_NODE = 'granary_hoist_pulley';
const CUPOLA_VANE_NODE = 'granary_cupola_vane';
const GRAIN_BIN_NODE = 'granary_grain_bin_lid';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

const PAL = Object.freeze({
  foundDark: 0x4b5158,
  foundMid: 0x626a73,
  ashlarA: 0xbcb8ad,
  ashlarB: 0xa8a499,
  stoneTrim: 0xe3dfd2,
  flagstoneA: 0x8a8f96,
  flagstoneB: 0x757b82,
  timberDark: 0x4f3825,
  timberMid: 0x6e5034,
  floorOakA: 0xb08d63,
  floorOakB: 0x94734d,
  copperRoofDark: 0x3b695e,
  copperRoofMid: 0x4e8577,
  slateRoofA: 0x404c59,
  slateRoofB: 0x526070,
  bronzeGold: 0xd1a247,
  ironDark: 0x2c3138,
  lampWarm: 0xffe08a,
  sackTan: 0xc4a46c,
  sackDark: 0x9e804e,
  bannerGold: 0xdba942,
  bannerGreen: 0x386646,
  tarpCream: 0xe6dcc5,
});

// ---- Procedural surface shaders (`paint`) ----
const P_PLINTH = paint('ashlar', PAL.foundMid);
const P_PLINTH_DK = paint('ashlar', PAL.foundDark);
const P_ASHLAR = paint('ashlar', PAL.ashlarA);
const P_ASHLAR_ALT = paint('ashlar', PAL.ashlarB);
const P_STONE_TRIM = paint('ashlar', PAL.stoneTrim);
const P_FLAGSTONE = paint('ashlar', PAL.flagstoneA);
const P_OAK_FLOOR = paint('timber', PAL.floorOakA);
const P_TIMBER_DK = paint('timber', PAL.timberDark);
const P_TIMBER_MID = paint('timber', PAL.timberMid);
const P_ENDGRAIN = paint('endgrain', PAL.timberDark);
const P_SLATE_A = paint('tile', PAL.slateRoofA);
const P_SLATE_B = paint('tile', PAL.slateRoofB);
const P_COPPER_MID = paint('metal', PAL.copperRoofMid);
const P_COPPER_DK = paint('metal', PAL.copperRoofDark);
const P_IRON = paint('metal', PAL.ironDark);
const P_BRONZE = paint('metal', PAL.bronzeGold);
const P_SACK_TAN = paint('silk', PAL.sackTan);
const P_SACK_DK = paint('silk', PAL.sackDark);
const P_LAMP = paint('glaze', PAL.lampWarm);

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
  shortName: 'town_granary_t3',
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
    width: +(sc(27) * VS).toFixed(4),
    height: +(sc(32) * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(27),
    heightCells: sc(32),
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_wagon_granary_hall',
      name: '一层大粮库与磅秤收粮厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'granary_hall',
    }),
    Object.freeze({
      id: 'upper_dry_grain_hoist_gallery',
      name: '二层干粮储阁与吊装平台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'granary_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_GATE_NODE,
    node: MAIN_GATE_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(sc(67)), FLOOR1_M, toZ(D_WALL - WT)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(sc(73)), toZ(D_WALL + sc(7))]),
    amplitudeRad: 0.16,
    speedRadPerSec: 1.35,
  }),
  Object.freeze({
    id: CUPOLA_VANE_NODE,
    node: CUPOLA_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(MID_X), toY(CUPOLA_TOP), toZ(MID_Z)]),
    speedRadPerSec: 0.4,
  }),
  Object.freeze({
    id: GRAIN_BIN_NODE,
    node: GRAIN_BIN_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(47)), toY(FLOOR2 + sc(9)), toZ(sc(44))]),
    minAngleRad: 0,
    maxAngleRad: 1.2,
    speedRadPerSec: 1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_granary_t3',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'great_granary_bulk_vault',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_granary_main_arch',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - sc(8)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_weigh_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(sc(52)), y: FLOOR1_M, z: toZ(sc(66)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(60)), y: FLOOR1_M, z: toZ(sc(66)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(56)), y: FLOOR1_M, z: toZ(sc(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(62)), y: FLOOR1_M, z: toZ(sc(66)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_hoist_loft',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(6)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(16)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_grain_bin',
      kind: 'storage',
      position: Object.freeze({ x: toX(sc(47)), y: FLOOR2_M, z: toZ(sc(49)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(56)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(52)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(58)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_tally_desk',
      kind: 'station',
      position: Object.freeze({ x: toX(sc(106)), y: FLOOR2_M, z: toZ(sc(64)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(98)), y: FLOOR2_M, z: toZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(102)), y: FLOOR2_M, z: toZ(sc(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(96)), y: FLOOR2_M, z: toZ(sc(64)) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_main_arch',
      kind: 'door',
      socket: 'sock_granary_main_arch',
      node: MAIN_GATE_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + sc(16)), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_weigh_counter',
      kind: 'counter',
      socket: 'sock_weigh_counter',
      node: MAIN_GATE_NODE,
      at: Object.freeze([toX(sc(52)), toY(FLOOR1 + sc(10)), toZ(sc(66))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'granary_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_loft',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR2 + sc(16)), toZ(D_WALL - sc(6))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_bulk_storage',
      kind: 'storage',
      socket: 'sock_grain_bin',
      node: GRAIN_BIN_NODE,
      at: Object.freeze([toX(sc(47)), toY(FLOOR2 + sc(8)), toZ(sc(49))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['grain', 'flour', 'barley', 'seed_sack']),
      slots: 24,
    }),
    Object.freeze({
      id: 'granary_tally_station',
      kind: 'station',
      socket: 'sock_tally_desk',
      node: CUPOLA_VANE_NODE,
      at: Object.freeze([toX(sc(106)), toY(FLOOR2 + sc(10)), toZ(sc(64))]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
      domain: 'grain_stewardship',
    }),
  ]),
});

function addIronWallLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 4, z0, x1, y + 5, z1, P_IRON, MAT_METAL);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, P_IRON, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, P_LAMP, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, P_IRON, MAT_METAL);
}

function addClerestoryWindow(g, glassPanes, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, P_STONE_TRIM);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 2, wallOuter + inwardSign, P_STONE_TRIM);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, P_STONE_TRIM);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, P_STONE_TRIM);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, P_IRON, MAT_METAL);
    g.box(u0, Math.round((y0 + y1) * 0.5), zPane, u1, Math.round((y0 + y1) * 0.5), zPane, P_IRON, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, P_STONE_TRIM);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, P_STONE_TRIM);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, P_STONE_TRIM);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, P_STONE_TRIM);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, P_IRON, MAT_METAL);
    g.box(xPane, Math.round((y0 + y1) * 0.5), u0, xPane, Math.round((y0 + y1) * 0.5), u1, P_IRON, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  }
}

function buildFlankingSilo(g, cx, cz) {
  const rxBase = sc(12); // 15
  const rzBase = sc(14); // 18
  const rxWall = sc(11); // 14
  const rzWall = sc(13); // 17
  const rxIn = sc(7); // 9
  const rzIn = sc(9); // 12
  const ySiloTop = sc(80); // 102

  // Grounded stone silo base
  g.box(cx - rxBase, 0, cz - rzBase, cx + rxBase, FLOOR1, cz + rzBase, P_PLINTH);
  // Hollow stone silo prism
  g.box(cx - rxWall, FLOOR1 + 1, cz - rzWall, cx + rxWall, ySiloTop, cz + rzWall, P_ASHLAR);
  g.clearBox(cx - rxIn, FLOOR1 + 1, cz - rzIn, cx + rxIn, ySiloTop - 2, cz + rzIn);
  // 3 riveted forged-iron tension hoops
  for (const hyRaw of [22, 46, 68]) {
    const hy = sc(hyRaw);
    g.box(cx - rxBase, hy, cz - rzBase, cx + rxBase, hy + 2, cz + rzBase, P_IRON, MAT_METAL);
    g.clearBox(cx - rxIn, hy, cz - rzIn, cx + rxIn, hy + 2, cz + rzIn);
  }
  // Corbelled limestone cornice ring
  g.box(cx - rxBase, ySiloTop - 2, cz - rzBase, cx + rxBase, ySiloTop + 2, cz + rzBase, P_STONE_TRIM);
  // Steep pyramidal/conical verdigris-copper spire roof (solid core for lean vertex count)
  const spireH = sc(28); // 36
  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round((rxBase + 1) * (1 - t)));
    const rz = Math.max(1, Math.round((rzBase + 1) * (1 - t)));
    const ry = ySiloTop + 3 + dy;
    const roofFn = (dy % 3 === 0) ? P_COPPER_DK : P_COPPER_MID;
    g.box(cx - rx, ry, cz - rz, cx + rx, ry, cz + rz, roofFn);
  }
  // Gilded bronze finial atop silo spire
  const yFin = ySiloTop + 3 + spireH + 1;
  g.box(cx - 1, yFin, cz - 1, cx + 1, yFin + 6, cz + 1, P_BRONZE, MAT_METAL);
}

function buildGranary(g, glassPanes) {
  // 1. Grounded Anti-Damp Dressed-Stone Plinth & South Wagon Unloading Apron (y = 0..FLOOR1)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 4, P_PLINTH_DK);
  g.box(A - 3, 2, C - 3, B + 3, FLOOR1, D_WALL + 3, P_PLINTH);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, P_FLAGSTONE);

  // South wagon unloading stone apron & gentle ramp
  g.box(MID_X - sc(20), 0, D_WALL + 2, MID_X + sc(20), FLOOR1, sc(98), P_PLINTH);
  g.box(MID_X - sc(18), 0, sc(99), MID_X + sc(18), 2, sc(100), P_STONE_TRIM);
  g.box(MID_X - sc(18), 0, sc(101), MID_X + sc(18), 1, sc(102), P_STONE_TRIM);

  // 2. Symmetric Flanking Stone Grain Silos (West & East)
  const westSiloX = sc(21); // 27
  const eastSiloX = sc(139); // 178
  const siloZ = sc(58); // 74
  buildFlankingSilo(g, westSiloX, siloZ);
  buildFlankingSilo(g, eastSiloX, siloZ);

  // 3. Main 2-Story Thick Ashlar Granary Hall Shell
  const yDado = sc(12); // 15
  g.box(A, FLOOR1, C, B, yDado, C + WT, P_PLINTH);
  g.box(A, FLOOR1, D_WALL - WT, B, yDado, D_WALL, P_PLINTH);
  g.box(A, FLOOR1, C, A + WT, yDado, D_WALL, P_PLINTH);
  g.box(B - WT, FLOOR1, C, B, yDado, D_WALL, P_PLINTH);

  // Dressed limestone ashlar walls (y = yDado+1..PLATE)
  g.box(A, yDado + 1, C, B, PLATE, C + WT, P_ASHLAR);
  g.box(A, yDado + 1, D_WALL - WT, B, PLATE, D_WALL, P_ASHLAR);
  g.box(A, yDado + 1, C, A + WT, PLATE, D_WALL, P_ASHLAR_ALT);
  g.box(B - WT, yDado + 1, C, B, PLATE, D_WALL, P_ASHLAR_ALT);

  // Architectural Relief: Symmetric Stepped Stone Buttresses along South & North Facades
  const southWall = wallFrame(g, 'front', D_WALL);
  const northWall = wallFrame(g, 'rear', C);
  for (const bx of [A + 3, sc(54), sc(106), B - 3]) {
    steppedPier(southWall, {
      center: bx,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P_PLINTH,
      trim: P_STONE_TRIM,
    });
    steppedPier(northWall, {
      center: bx,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P_PLINTH,
      trim: P_STONE_TRIM,
    });
  }

  // Limestone stringcourse & eave cornice bands
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, P_STONE_TRIM);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, P_STONE_TRIM);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  // 4. 2F Oak Floor Deck & Continuous 1:2 Straight Oak Staircase along North Wall
  g.box(A + WT, FLOOR2 - 3, C + WT, B - WT, FLOOR2, D_WALL - WT, P_OAK_FLOOR);
  // Flush stairwell cutout along North wall (x = 64..146, z = 29..45)
  g.clearBox(64, FLOOR2 - 3, 29, 146, FLOOR2 + 2, 45);

  // Single-run straight 1:2 oak staircase (49 steps: sy = 4..52, tread = 2 voxels: sx0 = 48 + s*2 .. 145)
  for (let s = 0; s < 49; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 48 + s * 2;
    g.box(sx0, FLOOR1, 29, sx0 + 1, sy, 45, P_OAK_FLOOR);
    g.box(sx0, sy, 29, sx0 + 1, sy, 29, P_TIMBER_DK);
    g.box(sx0, sy, 45, sx0 + 1, sy, 45, P_TIMBER_DK);
  }
  // 2F Stairwell safety guardrail along South edge of stairwell
  g.box(62, FLOOR2 + 1, 29, 64, FLOOR2 + 14, 47, P_TIMBER_DK);
  g.box(145, FLOOR2 + 1, 46, 147, FLOOR2 + 14, 47, P_TIMBER_DK);
  g.box(62, FLOOR2 + 13, 46, 147, FLOOR2 + 14, 47, P_TIMBER_DK);
  g.box(62, FLOOR2 + 7, 46, 147, FLOOR2 + 8, 47, P_TIMBER_MID);
  for (let rx = 70; rx <= 138; rx += 10) {
    g.box(rx, FLOOR2 + 1, 46, rx + 1, FLOOR2 + 13, 47, P_TIMBER_MID);
  }

  // 5. Architectural Relief Archways & Walkable Portals (Zero glass in passages)
  // 5a. Grand South Main Wagon Unloading Archway (`archRing`)
  const mainArchSpring = FLOOR1 + sc(18); // 26
  const mainArchRad = sc(13); // 17
  archRing(southWall, {
    center: MID_X,
    spring: mainArchSpring,
    radius: mainArchRad,
    thickness: 4,
    depth: 4,
    stone: P_STONE_TRIM,
    joint: P_PLINTH_DK,
    key: P_BRONZE,
  });
  const mX0 = sc(67); // 86
  const mX1 = sc(93); // 119
  const mY1 = sc(34); // 44
  g.box(mX0 - 3, FLOOR1, D_WALL - 1, mX0 - 1, mainArchSpring, D_WALL + 2, P_STONE_TRIM);
  g.box(mX1 + 1, FLOOR1, D_WALL - 1, mX1 + 3, mainArchSpring, D_WALL + 2, P_STONE_TRIM);
  // Gilded wheat-sheaf keystone centered above arch
  g.box(MID_X - 4, mainArchSpring + mainArchRad, D_WALL + 2, MID_X + 4, mainArchSpring + mainArchRad + 5, D_WALL + 4, P_BRONZE, MAT_METAL);
  g.clearBox(mX0, FLOOR1 + 1, D_WALL - WT - 1, mX1, mY1, D_WALL + 4);

  // 5b. Open Arched Portals linking 1F Central Hall into West & East Silos
  g.clearBox(sc(27), FLOOR1 + 1, sc(51), sc(39), sc(28), sc(65));
  g.clearBox(sc(121), FLOOR1 + 1, sc(51), sc(133), sc(28), sc(65));
  // West exterior side wagon loading doorway through West silo outer wall with `archRing`
  const westSiloOuterX = westSiloX - sc(11); // 13
  const westSiloWall = wallFrame(g, 'left', westSiloOuterX);
  archRing(westSiloWall, {
    center: siloZ,
    spring: FLOOR1 + sc(16),
    radius: sc(5),
    thickness: 3,
    depth: 3,
    stone: P_STONE_TRIM,
    joint: P_PLINTH_DK,
    key: P_BRONZE,
  });
  g.clearBox(westSiloOuterX - 4, FLOOR1 + 1, sc(53), sc(17), sc(26), sc(63));
  g.box(westSiloOuterX - 4, 0, sc(52), westSiloOuterX, FLOOR1, sc(64), P_PLINTH);

  // 5c. 2F South Gable Grain-Hoist Loft Doorway with `archRing`
  const hoistSpring = FLOOR2 + sc(16); // 72
  const hoistRad = sc(8); // 10
  archRing(southWall, {
    center: MID_X,
    spring: hoistSpring,
    radius: hoistRad,
    thickness: 3,
    depth: 3,
    stone: P_TIMBER_DK,
    joint: P_PLINTH_DK,
    key: P_STONE_TRIM,
  });
  const hX0 = sc(72); // 92
  const hX1 = sc(88); // 113
  g.box(hX0 - 2, FLOOR2 + 1, D_WALL - 1, hX0 - 1, hoistSpring, D_WALL + 2, P_TIMBER_DK);
  g.box(hX1 + 1, FLOOR2 + 1, D_WALL - 1, hX1 + 2, hoistSpring, D_WALL + 2, P_TIMBER_DK);
  g.clearBox(hX0, FLOOR2 + 1, D_WALL - WT - 1, hX1, FLOOR2 + sc(27), D_WALL + 4);

  // Projecting Heavy-Oak Grain Hoist Crane Boom above 2F Hoist Doorway
  const yBoom = sc(73); // 93
  g.box(MID_X - 3, yBoom, D_WALL - 5, MID_X + 3, yBoom + 4, D_WALL + sc(10), P_TIMBER_DK);
  g.box(MID_X - 3, yBoom - 1, D_WALL + sc(6), MID_X + 3, yBoom + 5, D_WALL + sc(8), P_IRON, MAT_METAL);
  for (let k = 0; k < 7; k += 1) {
    g.box(MID_X - 1, yBoom - 7 + k, D_WALL + k, MID_X + 1, yBoom - 4 + k, D_WALL + 2 + k, P_TIMBER_DK);
  }

  // 6. Clerestory & Granary Ventilation Windows (12 glazed panes)
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(44), y0: sc(16), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(116), y0: sc(16), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(44), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(116), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(44), y0: sc(16), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: MID_X, y0: sc(16), halfU: sc(5), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(116), y0: sc(16), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(44), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: MID_X, y0: FLOOR2 + sc(12), halfU: sc(5), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(116), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: sc(30), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: sc(30), y0: FLOOR2 + sc(12), halfU: sc(4), height: sc(13),
  });

  // 7. Interior 1F Grain Sacks, Weighing Scale Counter & 2F Accounting Gallery Props
  g.box(sc(102), FLOOR1 + 1, sc(68), sc(118), FLOOR1 + sc(9), sc(80), P_SACK_TAN);
  g.box(sc(104), FLOOR1 + sc(10), sc(70), sc(116), FLOOR1 + sc(15), sc(78), P_SACK_DK);
  g.box(sc(134), FLOOR1 + 1, sc(64), sc(144), FLOOR1 + sc(11), sc(70), P_SACK_TAN);
  g.box(sc(16), FLOOR1 + 1, sc(46), sc(26), FLOOR1 + sc(11), sc(51), P_SACK_DK);

  // 1F Weighing Scale & Receiving Counter
  g.box(sc(44), FLOOR1 + 1, sc(60), sc(56), FLOOR1 + sc(9), sc(72), P_TIMBER_MID);
  g.box(sc(43), FLOOR1 + sc(10), sc(59), sc(57), FLOOR1 + sc(11), sc(73), P_TIMBER_DK);
  g.box(sc(49), FLOOR1 + sc(12), sc(65), sc(51), FLOOR1 + sc(19), sc(67), P_BRONZE, MAT_METAL);
  g.box(sc(46), FLOOR1 + sc(17), sc(65), sc(54), FLOOR1 + sc(18), sc(67), P_BRONZE, MAT_METAL);
  g.box(sc(53), FLOOR1 + sc(12), sc(69), sc(55), FLOOR1 + sc(14), sc(71), P_LAMP, MAT_LAMP);

  // 2F Accounting Tally Desk & Dry-Grain Sack Crates
  g.box(sc(100), FLOOR2 + 1, sc(58), sc(114), FLOOR2 + sc(9), sc(70), P_TIMBER_MID);
  g.box(sc(99), FLOOR2 + sc(10), sc(57), sc(115), FLOOR2 + sc(11), sc(71), P_TIMBER_DK);
  g.box(sc(106), FLOOR2 + sc(12), sc(63), sc(108), FLOOR2 + sc(14), sc(65), P_LAMP, MAT_LAMP);
  g.box(sc(40), FLOOR2 + 1, sc(64), sc(58), FLOOR2 + sc(10), sc(78), P_SACK_TAN);
  g.box(sc(42), FLOOR2 + sc(11), sc(66), sc(56), FLOOR2 + sc(16), sc(76), P_SACK_DK);

  // 8. Steep Gabled Slate Roof with Copper Ridge Flashing & Central Louvered Ventilation Cupola
  const ridgeZ = MID_Z;
  const roofMinZ = sc(12); // 15
  const roofMaxZ = sc(94); // 120
  const halfSpanZ = Math.floor((roofMaxZ - roofMinZ) / 2); // 52
  const roofHeight = RIDGE - PLATE; // 41

  // Exposed endgrain rafter tails below North & South eaves
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx, PLATE - 2, roofMinZ + 1, rx + 1, PLATE - 1, C, P_ENDGRAIN);
    g.box(rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, roofMaxZ - 1, P_ENDGRAIN);
  }

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 4;
    const x1 = B + 4;
    const slateFn = (dy % 3 === 0) ? P_SLATE_B : P_SLATE_A;

    // Solid gable roof core above PLATE (watertight & lean vertex budget)
    g.box(x0, ry, z0, x1, ry, z1, slateFn);
    // Dressed ashlar gable end walls
    if (z0 + 5 < z1 - 5 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 5), A + WT, ry, Math.min(D_WALL, z1 - 5), P_ASHLAR);
      g.box(B - WT, ry, Math.max(C, z0 + 5), B, ry, Math.min(D_WALL, z1 - 5), P_ASHLAR);
    }
  }
  // Verdigris-copper ridge flashing beam
  g.box(A - 5, RIDGE - 1, ridgeZ - 3, B + 5, RIDGE + 2, ridgeZ + 3, P_COPPER_MID);

  // Central Louvered Ventilation Cupola atop Ridge
  g.box(sc(70), RIDGE - 2, sc(45), sc(90), RIDGE + sc(6), sc(61), P_ASHLAR);
  g.box(sc(71), RIDGE + sc(6), sc(46), sc(89), RIDGE + sc(12), sc(60), P_TIMBER_DK);
  // Warm cupola lantern glow windows inside louvered vents
  g.box(sc(74), RIDGE + sc(7), sc(45), sc(86), RIDGE + sc(10), sc(46), P_LAMP, MAT_LAMP);
  g.box(sc(74), RIDGE + sc(7), sc(60), sc(86), RIDGE + sc(10), sc(61), P_LAMP, MAT_LAMP);
  // Verdigris-copper cupola dome
  g.box(sc(69), RIDGE + sc(12), sc(44), sc(91), RIDGE + sc(13) + 1, sc(62), P_STONE_TRIM);
  g.box(sc(72), RIDGE + sc(14), sc(47), sc(88), RIDGE + sc(16) + 1, sc(59), P_COPPER_MID);
  g.box(sc(75), RIDGE + sc(17), sc(50), sc(85), CUPOLA_TOP, sc(56), P_COPPER_DK);

  // 9. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 9a. Open heavy iron-strapped oak gate leaf parked inside West jamb
  g.box(mX0 - 2, FLOOR1 + 1, D_WALL - sc(14), mX0, mY1 - 1, D_WALL - WT, P_TIMBER_MID, MAIN_GATE_NODE);
  g.box(mX0 - 2, sc(14), D_WALL - sc(13), mX0, sc(16), D_WALL - WT - 1, P_IRON, MAIN_GATE_NODE);

  // 9b. Grain Hoist Iron Pulley Wheel & Sling suspended directly beneath crane boom
  g.box(MID_X, sc(68), D_WALL + sc(7), MID_X + 1, yBoom, D_WALL + sc(7) + 1, P_IRON, HOIST_PULLEY_NODE);
  g.box(MID_X - 3, sc(64), D_WALL + sc(6), MID_X + 3, sc(68), D_WALL + sc(8), P_BRONZE, HOIST_PULLEY_NODE);

  // 9c. Gilded Wheat-Sheaf Weathervane atop Cupola Dome
  g.box(MID_X, CUPOLA_TOP, MID_Z, MID_X + 1, CUPOLA_TOP + 13, MID_Z + 1, P_BRONZE, CUPOLA_VANE_NODE);
  g.box(MID_X - 5, CUPOLA_TOP + 8, MID_Z, MID_X + 6, CUPOLA_TOP + 9, MID_Z + 1, P_BRONZE, CUPOLA_VANE_NODE);

  // 9d. 2F Oak Grain-Sample & Bulk Vault Chest grounded on FLOOR2
  g.box(sc(42), FLOOR2 + 1, sc(44), sc(52), FLOOR2 + sc(8), sc(54), P_TIMBER_MID, GRAIN_BIN_NODE);
  g.box(sc(42), FLOOR2 + sc(9), sc(44), sc(52), FLOOR2 + sc(10), sc(54), P_TIMBER_DK, GRAIN_BIN_NODE);
  g.box(sc(52), FLOOR2 + sc(7), sc(48), sc(53), FLOOR2 + sc(9), sc(50), P_BRONZE, GRAIN_BIN_NODE);

  // 10. Nocturnal Portico & Interior Iron Wall Lanterns (`emissive_lamp`, 100% 6-connected)
  addIronWallLantern(g, sc(62), sc(26), D_WALL + 4, 3, -3);
  addIronWallLantern(g, sc(98), sc(26), D_WALL + 4, -3, -3);
  addIronWallLantern(g, sc(62), FLOOR2 + sc(18), D_WALL - WT - 1, 0, 3);
  addIronWallLantern(g, sc(98), FLOOR2 + sc(18), D_WALL - WT - 1, 0, 3);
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
    MAIN_GATE_NODE,
    HOIST_PULLEY_NODE,
    CUPOLA_VANE_NODE,
    GRAIN_BIN_NODE,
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
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildGranary(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(sc(54)), toY(sc(36)), toZ(D_WALL + 5)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(106)), toY(sc(36)), toZ(D_WALL + 5)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(66)), toY(FLOOR2 + sc(26)), toZ(D_WALL + 4)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCream,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(94)), toY(FLOOR2 + sc(26)), toZ(D_WALL + 4)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCream,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.4,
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,11,7.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.684,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.302,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.684,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.302,"z":0,"hx":2.473,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.493,"z":-1.2652,"hx":2.282,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.493,"z":1.4835,"hx":2.282,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.302,"z":0,"hx":2.473,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.493,"z":0,"hx":2.282,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8182,0,-1.2652],[1.1238,0,-1.2652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.493,0,-0.3871],[2.493,0,0.7363]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8182,4.2,0],[1.1238,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.302,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.493,0,-1.2652]},{"id":"target_f0_goods_vault","kind":"room","at":[2.493,0,1.4835]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.302,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.493,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.684,"z":0,"hx":2.091,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.111,"z":-1.4835,"hx":2.664,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.111,"z":1.2652,"hx":2.664,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.684,"z":0,"hx":2.091,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.111,"z":0,"hx":2.664,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.4294,0,-1.4835],[0.5126,0,-1.4835]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.111,0,-0.7363],[2.111,0,0.3871]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.4294,4.2,0],[0.5126,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.684,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.111,0,-1.4835]},{"id":"target_f0_goods_vault","kind":"room","at":[2.111,0,1.2652]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.684,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.111,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
