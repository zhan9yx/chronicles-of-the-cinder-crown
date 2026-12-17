/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_granary_t3.js
 * Phase 3 (P3B31 Seat 1) - Territory Great Granary Tier 3 (`c7_town_granary_t3`).
 *
 * Preserves the flagship Tier-3 dressed-ashlar great granary aesthetic:
 * - Heavy anti-damp dressed-limestone plinth, stepped stone buttresses, and South
 *   wagon unloading apron grounded solidly to y = 0.
 * - Symmetric flanking octagonal stone grain silo towers banded with riveted
 *   forged-iron hoops, corbelled cornices, and conical verdigris-copper spires,
 *   both connected to the central hall via true carved stone archways.
 * - Steep slate gabled roof with copper ridge flashing, central louvered ventilation
 *   cupola with gilded wheat-sheaf weathervane, and South gable grain-hoist loft
 *   with projecting oak crane boom and iron pulley wheel.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable straight oak staircase
 *   along the North interior wall linking the 1F wagon unloading and weighing hall
 *   (+0.16m) to the 2F dry-grain storage and hoist gallery (+3.28m) with >= 2.0m
 *   headroom and zero floating voxels.
 * - Nocturnal portico iron lanterns, weighing-counter warm lamp, and clerestory glow.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_granary_t3';

const VS = 0.08;
const GRID_W = 160;
const GRID_H = 138;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 110; // +8.80m
const CUPOLA_TOP = 126; // +10.08m

const A = 32;
const B = 128;
const C = 18;
const D_WALL = 88;
const MID_X = 80;
const MID_Z = 53;
const WT = 4;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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
    width: +(27 * VS).toFixed(4),
    height: +(32 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 27,
    heightCells: 32,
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
    pivot: Object.freeze([toX(67), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(73), toZ(D_WALL + 7)]),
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
    pivot: Object.freeze([toX(47), toY(FLOOR2 + 9), toZ(44)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_weigh_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(52), y: FLOOR1_M, z: toZ(66) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR1_M, z: toZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: FLOOR1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(62), y: FLOOR1_M, z: toZ(66) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_hoist_loft',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 6) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 16) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_grain_bin',
      kind: 'storage',
      position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(49) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: FLOOR2_M, z: toZ(49) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(52), y: FLOOR2_M, z: toZ(49) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(58), y: FLOOR2_M, z: toZ(49) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_tally_desk',
      kind: 'station',
      position: Object.freeze({ x: toX(106), y: FLOOR2_M, z: toZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(98), y: FLOOR2_M, z: toZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(102), y: FLOOR2_M, z: toZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: FLOOR2_M, z: toZ(64) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 16), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_weigh_counter',
      kind: 'counter',
      socket: 'sock_weigh_counter',
      node: MAIN_GATE_NODE,
      at: Object.freeze([toX(52), toY(FLOOR1 + 10), toZ(66)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'granary_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_loft',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR2 + 16), toZ(D_WALL - 6)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_bulk_storage',
      kind: 'storage',
      socket: 'sock_grain_bin',
      node: GRAIN_BIN_NODE,
      at: Object.freeze([toX(47), toY(FLOOR2 + 8), toZ(49)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['grain', 'flour', 'barley', 'seed_sack']),
      slots: 24,
    }),
    Object.freeze({
      id: 'granary_tally_station',
      kind: 'station',
      socket: 'sock_tally_desk',
      node: CUPOLA_VANE_NODE,
      at: Object.freeze([toX(106), toY(FLOOR2 + 10), toZ(64)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
      domain: 'grain_stewardship',
    }),
  ]),
});

function makeAshlar(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.92);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 7) + Math.floor(z / 7) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makeCourseRoof(hexA, hexB) {
  return (x, y) => ((y & 1) === 0 ? hexA : hexB);
}

function addIronWallLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.lampWarm, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.ironDark, MAT_METAL);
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
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.stoneTrim);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, PAL.stoneTrim);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.stoneTrim);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.stoneTrim);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.ironDark, MAT_METAL);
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
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.stoneTrim);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, PAL.stoneTrim);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.stoneTrim);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.stoneTrim);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  }
}

function buildFlankingSilo(g, cx, cz, ashlar, plinthStone, copperRoof) {
  // Grounded stone silo base (x = cx-12..cx+12, z = cz-14..cz+14, y = 0..FLOOR1)
  g.box(cx - 12, 0, cz - 14, cx + 12, FLOOR1, cz + 14, plinthStone);
  // Hollow stone silo cylinder/prism (y = FLOOR1..80, 4-voxel thick walls)
  g.box(cx - 11, FLOOR1 + 1, cz - 13, cx + 11, 80, cz + 13, ashlar);
  g.clearBox(cx - 7, FLOOR1 + 1, cz - 9, cx + 7, 78, cz + 9);
  // Chamfered corner trim pilasters & 3 riveted forged-iron tension hoops
  for (const hy of [22, 46, 68]) {
    g.box(cx - 12, hy, cz - 14, cx + 12, hy + 1, cz + 14, PAL.ironDark, MAT_METAL);
    g.clearBox(cx - 7, hy, cz - 9, cx + 7, hy + 1, cz + 9);
  }
  // Corbelled limestone cornice ring at y = 78..81
  g.box(cx - 12, 78, cz - 14, cx + 12, 81, cz + 14, PAL.stoneTrim);
  // Steep pyramidal/conical verdigris-copper spire roof (y = 82..110)
  for (let dy = 0; dy <= 28; dy += 1) {
    const t = dy / 28;
    const rx = Math.max(1, Math.round(13 * (1 - t)));
    const rz = Math.max(1, Math.round(15 * (1 - t)));
    const ry = 82 + dy;
    g.box(cx - rx, ry, cz - rz, cx + rx, ry, cz + rz, copperRoof);
    if (rx > 4 && rz > 4) {
      g.clearBox(cx - rx + 3, ry, cz - rz + 3, cx + rx - 3, ry, cz + rz - 3);
    }
  }
  // Gilded bronze finial atop silo spire
  g.box(cx - 1, 111, cz - 1, cx + 1, 116, cz + 1, PAL.bronzeGold, MAT_METAL);
}

function buildGranary(g, glassPanes) {
  const plinthStone = makeAshlar(PAL.foundMid, PAL.foundDark);
  const ashlar = makeAshlar(PAL.ashlarA, PAL.ashlarB);
  const flagFloor = makeAshlar(PAL.flagstoneA, PAL.flagstoneB);
  const oakFloor = makeAshlar(PAL.floorOakA, PAL.floorOakB);
  const darkTimber = paint('timber', PAL.timberDark);
  const slateRoof = makeCourseRoof(PAL.slateRoofA, PAL.slateRoofB);
  const copperRoof = makeCourseRoof(PAL.copperRoofMid, PAL.copperRoofDark);

  // 1. Grounded Anti-Damp Dressed-Stone Plinth & South Wagon Unloading Apron (y = 0..FLOOR1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, plinthStone);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, plinthStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, flagFloor);

  // South wagon unloading stone apron & gentle ramp (z = D_WALL+2..102)
  g.box(MID_X - 20, 0, D_WALL + 2, MID_X + 20, FLOOR1, 98, plinthStone);
  g.box(MID_X - 18, 0, 99, MID_X + 18, 1, 100, PAL.stoneTrim);
  g.box(MID_X - 18, 0, 101, MID_X + 18, 0, 102, PAL.stoneTrim);

  // 2. Symmetric Flanking Stone Grain Silos (West cx = 21, East cx = 139, cz = 58)
  buildFlankingSilo(g, 21, 58, ashlar, plinthStone, copperRoof);
  buildFlankingSilo(g, 139, 58, ashlar, plinthStone, copperRoof);

  // 3. Main 2-Story Thick Ashlar Granary Hall Shell
  // Anti-damp dark stone dado (y = FLOOR1..12)
  g.box(A, FLOOR1, C, B, 12, C + WT, plinthStone);
  g.box(A, FLOOR1, D_WALL - WT, B, 12, D_WALL, plinthStone);
  g.box(A, FLOOR1, C, A + WT, 12, D_WALL, plinthStone);
  g.box(B - WT, FLOOR1, C, B, 12, D_WALL, plinthStone);

  // Dressed limestone ashlar walls (y = 13..PLATE)
  g.box(A, 13, C, B, PLATE, C + WT, ashlar);
  g.box(A, 13, D_WALL - WT, B, PLATE, D_WALL, ashlar);
  g.box(A, 13, C, A + WT, PLATE, D_WALL, ashlar);
  g.box(B - WT, 13, C, B, PLATE, D_WALL, ashlar);

  // Symmetric Stepped Stone Buttresses along South & North Facades
  for (const bx of [A + 2, 54, 106, B - 2]) {
    g.box(bx - 2, 0, D_WALL, bx + 2, 24, D_WALL + 4, plinthStone);
    g.box(bx - 2, 25, D_WALL, bx + 2, PLATE - 2, D_WALL + 2, PAL.stoneTrim);
    g.box(bx - 2, 0, C - 4, bx + 2, 24, C, plinthStone);
    g.box(bx - 2, 25, C - 2, bx + 2, PLATE - 2, C, PAL.stoneTrim);
  }
  // Limestone stringcourse & eave cornice bands
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, PAL.stoneTrim);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, PAL.stoneTrim);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  // 4. 2F Oak Floor Deck & Continuous 1:2 Straight Oak Staircase along North Wall
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, oakFloor);
  // Flush stairwell cutout along North wall (x = 50..115, z = 22..35)
  g.clearBox(50, FLOOR2 - 2, 22, 115, FLOOR2 + 2, 35);

  // Single-run straight 1:2 oak staircase (39 steps: sy = 3..41, tread = 2 voxels: sx0 = 38 + s*2 .. 114..115)
  // Width = 14 voxels (z = 22..35 = 1.12m), flush with 2F floor deck at x = 116..124 and z = 36..84
  for (let s = 0; s < 39; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 38 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, oakFloor);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, darkTimber);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, darkTimber);
  }
  // 2F Stairwell safety guardrail along South edge of stairwell (x = 49..115, z = 36..37)
  g.box(49, FLOOR2 + 1, 22, 50, FLOOR2 + 11, 37, darkTimber);
  g.box(114, FLOOR2 + 1, 36, 115, FLOOR2 + 11, 37, darkTimber);
  g.box(49, FLOOR2 + 10, 36, 115, FLOOR2 + 11, 37, darkTimber);
  g.box(49, FLOOR2 + 5, 36, 115, FLOOR2 + 6, 37, PAL.timberMid);
  for (let rx = 56; rx <= 108; rx += 8) {
    g.box(rx, FLOOR2 + 1, 36, rx + 1, FLOOR2 + 10, 37, PAL.timberMid);
  }

  // 5. Carve True Walkable Archways & Silo Portals (Zero glass in passages)
  // 5a. Grand South Main Wagon Unloading Archway (x = 67..93, y = 3..34, z = D_WALL-4..D_WALL+3)
  g.box(64, FLOOR1, D_WALL - 1, 66, 36, D_WALL + 2, PAL.stoneTrim);
  g.box(94, FLOOR1, D_WALL - 1, 96, 36, D_WALL + 2, PAL.stoneTrim);
  g.box(64, 35, D_WALL - 1, 96, 38, D_WALL + 3, PAL.stoneTrim);
  // Gilded wheat-sheaf keystone centered above arch
  g.box(MID_X - 3, 35, D_WALL + 2, MID_X + 3, 39, D_WALL + 4, PAL.bronzeGold, MAT_METAL);
  g.clearBox(67, FLOOR1 + 1, D_WALL - WT - 1, 93, 34, D_WALL + 3);

  // 5b. Open Arched Portals linking 1F Central Hall into West & East Cylindrical Stone Silos
  g.clearBox(27, FLOOR1 + 1, 51, 39, 28, 65);
  g.clearBox(121, FLOOR1 + 1, 51, 133, 28, 65);
  // West exterior side wagon loading doorway through West silo outer wall (x = 8..16, z = 53..63, y = 3..26)
  g.clearBox(8, FLOOR1 + 1, 53, 16, 26, 63);
  g.box(7, 0, 52, 10, FLOOR1, 64, plinthStone);

  // 5c. 2F South Gable Grain-Hoist Loft Doorway (x = 72..88, y = FLOOR2+1..FLOOR2+27, z = D_WALL-4..D_WALL+3)
  g.box(70, FLOOR2 + 1, D_WALL - 1, 71, FLOOR2 + 29, D_WALL + 2, darkTimber);
  g.box(89, FLOOR2 + 1, D_WALL - 1, 90, FLOOR2 + 29, D_WALL + 2, darkTimber);
  g.box(69, FLOOR2 + 28, D_WALL - 1, 91, FLOOR2 + 30, D_WALL + 2, darkTimber);
  g.clearBox(72, FLOOR2 + 1, D_WALL - WT - 1, 88, FLOOR2 + 27, D_WALL + 3);

  // Projecting Heavy-Oak Grain Hoist Crane Boom above 2F Hoist Doorway (z = D_WALL-2..D_WALL+10, y = 73..76)
  g.box(MID_X - 2, 73, D_WALL - 4, MID_X + 2, 76, D_WALL + 10, darkTimber);
  g.box(MID_X - 2, 72, D_WALL + 6, MID_X + 2, 77, D_WALL + 8, PAL.ironDark, MAT_METAL);
  // Diagonal timber brace under crane boom
  for (let k = 0; k < 5; k += 1) {
    g.box(MID_X - 1, 68 + k, D_WALL + k, MID_X + 1, 70 + k, D_WALL + 2 + k, darkTimber);
  }

  // 6. Clerestory & Granary Ventilation Windows (12 glazed panes)
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 44, y0: 16, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 116, y0: 16, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 44, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 116, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 44, y0: 16, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 80, y0: 16, halfU: 5, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 116, y0: 16, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 44, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 80, y0: FLOOR2 + 12, halfU: 5, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 116, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 30, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addClerestoryWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 30, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });

  // 7. Interior 1F Grain Sacks, Weighing Scale Counter & 2F Accounting Gallery Props
  // 1F Grain Sack Stacks (East bay x = 102..118, z = 68..80 & inside East silo)
  g.box(102, FLOOR1 + 1, 68, 118, FLOOR1 + 9, 80, PAL.sackTan);
  g.box(104, FLOOR1 + 10, 70, 116, FLOOR1 + 15, 78, PAL.sackDark);
  g.box(134, FLOOR1 + 1, 64, 144, FLOOR1 + 11, 70, PAL.sackTan);
  g.box(16, FLOOR1 + 1, 46, 26, FLOOR1 + 11, 51, PAL.sackDark);

  // 1F Weighing Scale & Receiving Counter (x = 44..56, z = 60..72)
  g.box(44, FLOOR1 + 1, 60, 56, FLOOR1 + 9, 72, PAL.timberMid);
  g.box(43, FLOOR1 + 10, 59, 57, FLOOR1 + 11, 73, darkTimber);
  // Brass weighing balance post & warm counter lamp
  g.box(49, FLOOR1 + 12, 65, 51, FLOOR1 + 19, 67, PAL.bronzeGold, MAT_METAL);
  g.box(46, FLOOR1 + 17, 65, 54, FLOOR1 + 18, 67, PAL.bronzeGold, MAT_METAL);
  g.box(53, FLOOR1 + 12, 69, 55, FLOOR1 + 14, 71, PAL.lampWarm, MAT_LAMP);

  // 2F Accounting Tally Desk & Dry-Grain Sack Crates (x = 100..114, z = 58..70)
  g.box(100, FLOOR2 + 1, 58, 114, FLOOR2 + 9, 70, PAL.timberMid);
  g.box(99, FLOOR2 + 10, 57, 115, FLOOR2 + 11, 71, darkTimber);
  g.box(106, FLOOR2 + 12, 63, 108, FLOOR2 + 14, 65, PAL.lampWarm, MAT_LAMP);
  g.box(40, FLOOR2 + 1, 64, 58, FLOOR2 + 10, 78, PAL.sackTan);
  g.box(42, FLOOR2 + 11, 66, 56, FLOOR2 + 16, 76, PAL.sackDark);

  // 8. Steep Gabled Slate Roof with Copper Ridge Flashing & Central Louvered Ventilation Cupola
  const ridgeZ = MID_Z;
  const roofMinZ = 12;
  const roofMaxZ = 94;
  const halfSpanZ = 41;
  const roofHeight = RIDGE - PLATE; // 32 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 3;
    const x1 = B + 3;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), slateRoof);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, slateRoof);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), ashlar);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), ashlar);
    }
  }
  // Verdigris-copper ridge flashing beam
  g.box(A - 4, RIDGE - 1, ridgeZ - 2, B + 4, RIDGE + 2, ridgeZ + 2, copperRoof);

  // Central Louvered Ventilation Cupola atop Ridge (x = 70..90, z = 45..61, y = RIDGE-2..CUPOLA_TOP)
  g.box(70, RIDGE - 2, 45, 90, RIDGE + 6, 61, ashlar);
  g.box(71, RIDGE + 6, 46, 89, RIDGE + 12, 60, darkTimber);
  // Warm cupola lantern glow windows inside louvered vents
  g.box(74, RIDGE + 7, 45, 86, RIDGE + 10, 46, PAL.lampWarm, MAT_LAMP);
  g.box(74, RIDGE + 7, 60, 86, RIDGE + 10, 61, PAL.lampWarm, MAT_LAMP);
  // Verdigris-copper cupola dome (y = RIDGE+12..CUPOLA_TOP)
  g.box(69, RIDGE + 12, 44, 91, RIDGE + 13, 62, PAL.stoneTrim);
  g.box(72, RIDGE + 14, 47, 88, RIDGE + 16, 59, copperRoof);
  g.box(75, RIDGE + 17, 50, 85, CUPOLA_TOP, 56, copperRoof);

  // 9. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 9a. Open heavy iron-strapped oak gate leaf parked inside West jamb (touches floor y = 2 & wall z = D_WALL-4)
  g.box(65, FLOOR1 + 1, D_WALL - 14, 67, 33, D_WALL - 4, PAL.timberMid, MAIN_GATE_NODE);
  g.box(65, 14, D_WALL - 13, 67, 16, D_WALL - 5, PAL.ironDark, MAIN_GATE_NODE);

  // 9b. Grain Hoist Iron Pulley Wheel & Sling suspended directly beneath crane boom (touches y = 73)
  g.box(MID_X, 68, D_WALL + 7, MID_X, 73, D_WALL + 7, PAL.ironDark, HOIST_PULLEY_NODE);
  g.box(MID_X - 2, 64, D_WALL + 6, MID_X + 2, 68, D_WALL + 8, PAL.bronzeGold, HOIST_PULLEY_NODE);

  // 9c. Gilded Wheat-Sheaf Weathervane atop Cupola Dome (touches y = CUPOLA_TOP)
  g.box(MID_X, CUPOLA_TOP, MID_Z, MID_X + 1, CUPOLA_TOP + 10, MID_Z + 1, PAL.bronzeGold, CUPOLA_VANE_NODE);
  g.box(MID_X - 4, CUPOLA_TOP + 6, MID_Z, MID_X + 5, CUPOLA_TOP + 7, MID_Z + 1, PAL.bronzeGold, CUPOLA_VANE_NODE);

  // 9d. 2F Oak Grain-Sample & Bulk Vault Chest grounded on FLOOR2 (x = 42..52, z = 44..54)
  g.box(42, FLOOR2 + 1, 44, 52, FLOOR2 + 8, 54, PAL.timberMid, GRAIN_BIN_NODE);
  g.box(42, FLOOR2 + 9, 44, 52, FLOOR2 + 10, 54, PAL.timberDark, GRAIN_BIN_NODE);
  g.box(52, FLOOR2 + 7, 48, 53, FLOOR2 + 9, 50, PAL.bronzeGold, GRAIN_BIN_NODE);

  // 10. Nocturnal Portico & Interior Iron Wall Lanterns (`emissive_lamp`, 100% 6-connected)
  addIronWallLantern(g, 62, 26, D_WALL + 3, 2, -2);
  addIronWallLantern(g, 98, 26, D_WALL + 3, -2, -2);
  addIronWallLantern(g, 62, FLOOR2 + 18, D_WALL - 5, 0, 2);
  addIronWallLantern(g, 98, FLOOR2 + 18, D_WALL - 5, 0, 2);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildGranary(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(54), toY(36), toZ(D_WALL + 4)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(106), toY(36), toZ(D_WALL + 4)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(66), toY(FLOOR2 + 26), toZ(D_WALL + 3)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCream,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(94), toY(FLOOR2 + 26), toZ(D_WALL + 3)]),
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
