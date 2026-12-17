/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_watchtower_t1.js
 * Phase 3 (P3B30 Seat 2) - Braced Timber Sentry Watchtower (`c7_town_defense_watchtower_t1`).
 *
 * Preserves the Tier-1 Pioneer Frontier timber watchtower aesthetic:
 * - Grounded rough-stone stepped plinth, corner pier shoes, and front stone entry steps.
 * - Heavy four-post cross-braced oak frame with iron straps, diagonal X-braces, and
 *   angled knee struts supporting a four-way cantilevered timber lookout deck with
 *   arrow-slit hoarding parapets.
 * - Steep four-sided pyramidal wood-shingle and thatch roof crowned by a forged-iron
 *   spear weathervane finial, suspended bronze warning bell, and frontier sentry banners.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable two-flight L-shaped
 *   oak staircase linking the 1F guard tool shed (+0.16m) to the 2F cantilevered
 *   lookout platform (+3.36m) with >= 2.0m headroom and zero floating voxels.
 * - Nocturnal lookout brazier embers, iron-caged corner sentry lanterns, and warm
 *   arrow-slit window glow (`emissive_lamp`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_watchtower_t1';

const VS = 0.08;
const GRID_W = 112;
const GRID_H = 132;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const DECK = 42; // +3.36m (40 voxels = 3.20m rise)
const PARAPET = 56; // +4.48m arrow-slit wooden hoarding top
const PLATE = 84; // +6.72m roof eave plate (42 voxels = 3.36m lookout deck height)
const PEAK = 118; // +9.44m pyramidal roof apex

const A = 20;
const B = 92;
const C = 20;
const D_WALL = 92;
const MID_X = 56;
const MID_Z = 56;
const WT = 4;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const GUARD_DOOR_NODE = 'watchtower_guard_door';
const WARNING_BELL_NODE = 'watchtower_warning_bell';
const SPIRE_VANE_NODE = 'watchtower_spire_vane';
const QUIVER_CHEST_NODE = 'watchtower_quiver_chest';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const DECK_M = toY(DECK);
const STORY1_M = +((DECK - FLOOR1) * VS).toFixed(4); // 3.20m
const STORY2_M = +((PLATE - DECK) * VS).toFixed(4); // 3.36m

const PAL = Object.freeze({
  plinthA: 0x5c5044,
  plinthB: 0x4a4036,
  plinthTrim: 0x736556,
  cobbleA: 0x6e604f,
  cobbleB: 0x5c4f40,
  wallPrimary: 0xc8b496,
  wallSecondary: 0xab9474,
  wallQuoin: 0x6b4c32,
  timberDark: 0x543a24,
  timberLight: 0x7d5939,
  crateWood: 0x8f6943,
  roofMain: 0xb8924a,
  roofAlt: 0x9e7b3b,
  roofWeather: 0xc9a55b,
  roofRidge: 0x5e4322,
  awningA: 0x9c5a34,
  awningB: 0xd9c29c,
  metalIron: 0x454a52,
  metalBronze: 0x9e7b42,
  windowGlow: 0xffbf66,
  emberGlow: 0xff8c33,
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
  shortName: 'town_defense_watchtower_t1',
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
      id: 'guard_tool_shed_1f',
      name: '一层守卫值守与兵械棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'guard_shed',
    }),
    Object.freeze({
      id: 'cantilevered_lookout_platform_2f',
      name: '二层挑空箭垛瞭望台',
      floor: 1,
      floorY: DECK_M,
      ceilingM: STORY2_M,
      kind: 'lookout_deck',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GUARD_DOOR_NODE,
    node: GUARD_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(46), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: WARNING_BELL_NODE,
    node: WARNING_BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(PLATE - 1), toZ(96)]),
    amplitudeRad: 0.22,
    speedRadPerSec: 2.1,
  }),
  Object.freeze({
    id: SPIRE_VANE_NODE,
    node: SPIRE_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(MID_X), toY(PEAK), toZ(MID_Z)]),
    speedRadPerSec: 0.45,
  }),
  Object.freeze({
    id: QUIVER_CHEST_NODE,
    node: QUIVER_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(31), toY(FLOOR1 + 9), toZ(62)]),
    minAngleRad: 0,
    maxAngleRad: 1.25,
    speedRadPerSec: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_defense_watchtower_t1',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'sentry_quiver_and_supply_chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tower_door',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_duty_bench',
      kind: 'counter',
      position: Object.freeze({ x: toX(33), y: FLOOR1_M, z: toZ(48) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: FLOOR1_M, z: toZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(37), y: FLOOR1_M, z: toZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: FLOOR1_M, z: toZ(48) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_quiver_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(31), y: FLOOR1_M, z: toZ(67) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: FLOOR1_M, z: toZ(67) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: FLOOR1_M, z: toZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: FLOOR1_M, z: toZ(67) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_warning_bell',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(92) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(90) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(82) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_lookout_post',
      kind: 'station',
      position: Object.freeze({ x: toX(36), y: DECK_M, z: toZ(56) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: DECK_M, z: toZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(38), y: DECK_M, z: toZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: DECK_M, z: toZ(56) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tower_guard_door',
      kind: 'door',
      socket: 'sock_tower_door',
      node: GUARD_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 15), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_duty_counter',
      kind: 'counter',
      socket: 'sock_duty_bench',
      node: GUARD_DOOR_NODE,
      at: Object.freeze([toX(33), toY(FLOOR1 + 10), toZ(48)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'tower_quiver_storage',
      kind: 'storage',
      socket: 'sock_quiver_chest',
      node: QUIVER_CHEST_NODE,
      at: Object.freeze([toX(31), toY(FLOOR1 + 8), toZ(67)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['arrow', 'torch', 'ration', 'signal_horn']),
      slots: 12,
    }),
    Object.freeze({
      id: 'tower_warning_bell',
      kind: 'control',
      socket: 'sock_warning_bell',
      node: WARNING_BELL_NODE,
      at: Object.freeze([toX(MID_X), toY(DECK + 16), toZ(92)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_lookout_station',
      kind: 'station',
      socket: 'sock_lookout_post',
      node: SPIRE_VANE_NODE,
      at: Object.freeze([toX(36), toY(DECK + 10), toZ(56)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'sentry_watch',
    }),
  ]),
});

function makeRoughStone(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 6) + Math.floor(z / 6) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makeWattlePlaster(hiHex, loHex) {
  return (x, y, z) => {
    const band = Math.floor(y / 8);
    return (((Math.floor(x / 8) + Math.floor(z / 8) + band) & 1) === 0) ? hiHex : loHex;
  };
}

function makeRoofShingle(mainHex, altHex, weatherHex) {
  return (x, y) => {
    if (y % 7 === 0) return weatherHex;
    return (y & 1) === 0 ? mainHex : altHex;
  };
}

function addCornerSentryLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, PAL.metalIron, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, PAL.metalIron, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.windowGlow, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.metalIron, MAT_METAL);
}

function addArrowSlitWindow(g, glassPanes, opts) {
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
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.timberDark);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, PAL.timberDark);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.timberDark);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.timberDark);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.metalIron, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.windowGlow,
      emissive: 0.48,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.timberDark);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, PAL.timberDark);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.timberDark);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.timberDark);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.metalIron, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.windowGlow,
      emissive: 0.48,
    }));
  }
}

function addDiagonalBraceZ(g, xStart, yStart, xEnd, yEnd, zOuter, thickness) {
  const steps = Math.max(Math.abs(xEnd - xStart), Math.abs(yEnd - yStart));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(xStart + (xEnd - xStart) * t);
    const by = Math.round(yStart + (yEnd - yStart) * t);
    g.box(bx - 1, by - 1, zOuter, bx + 1, by + 1, zOuter + thickness - 1, PAL.timberDark);
  }
}

function addDiagonalBraceX(g, zStart, yStart, zEnd, yEnd, xOuter, thickness) {
  const steps = Math.max(Math.abs(zEnd - zStart), Math.abs(yEnd - yStart));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bz = Math.round(zStart + (zEnd - zStart) * t);
    const by = Math.round(yStart + (yEnd - yStart) * t);
    g.box(xOuter, by - 1, bz - 1, xOuter + thickness - 1, by + 1, bz + 1, PAL.timberDark);
  }
}

function buildWatchtower(g, glassPanes) {
  const roughStone = makeRoughStone(PAL.plinthA, PAL.plinthB);
  const cobbleFloor = makeRoughStone(PAL.cobbleA, PAL.cobbleB);
  const wattleWall = makeWattlePlaster(PAL.wallPrimary, PAL.wallSecondary);
  const oakTimber = paint('timber', PAL.timberLight);
  const darkTimber = paint('timber', PAL.timberDark);
  const roofShingle = makeRoofShingle(PAL.roofMain, PAL.roofAlt, PAL.roofWeather);

  // 1. Grounded Rough-Stone Stepped Plinth, Corner Pier Shoes & Entry Steps (y = 0..FLOOR1)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 4, roughStone);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, roughStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, cobbleFloor);

  // Front stone entry apron & steps (z = D_WALL+2..100)
  g.box(MID_X - 15, 0, D_WALL + 2, MID_X + 15, FLOOR1, D_WALL + 6, roughStone);
  g.box(MID_X - 14, 0, D_WALL + 7, MID_X + 14, 1, D_WALL + 8, PAL.plinthTrim);
  g.box(MID_X - 14, 0, D_WALL + 9, MID_X + 14, 0, D_WALL + 10, PAL.plinthTrim);

  // 2. Ground-Floor Guard Tool Shed Shell (y = FLOOR1..DECK)
  g.box(A, FLOOR1, C, B, DECK, C + WT, wattleWall);
  g.box(A, FLOOR1, D_WALL - WT, B, DECK, D_WALL, wattleWall);
  g.box(A, FLOOR1, C, A + WT, DECK, D_WALL, wattleWall);
  g.box(B - WT, FLOOR1, C, B, DECK, D_WALL, wattleWall);

  // Rough-stone lower sill skirt around 1F exterior (y = 2..8)
  g.box(A - 1, FLOOR1, C - 1, B + 1, 8, C + 1, roughStone);
  g.box(A - 1, FLOOR1, D_WALL - 1, B + 1, 8, D_WALL + 1, roughStone);
  g.box(A - 1, FLOOR1, C - 1, A + 1, 8, D_WALL + 1, roughStone);
  g.box(B - 1, FLOOR1, C - 1, B + 1, 8, D_WALL + 1, roughStone);

  // 3. Four Massive Iron-Strapped Oak Corner Columns (grounded to y = 0 -> PLATE = 84)
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 4, 0, cz - 4, cx + 4, 9, cz + 4, roughStone);
    g.box(cx - 3, 6, cz - 3, cx + 3, PLATE + 2, cz + 3, darkTimber);
    for (let sy = 14; sy <= PLATE - 4; sy += 12) {
      g.box(cx - 4, sy, cz - 4, cx + 4, sy + 1, cz + 4, PAL.metalIron, MAT_METAL);
    }
  }

  // Heavy Cross-Braced Timber X-Braces on North, West, East facades (y = 9..39)
  addDiagonalBraceZ(g, A + 3, 9, B - 3, 39, C - 2, 3);
  addDiagonalBraceZ(g, B - 3, 9, A + 3, 39, C - 2, 3);
  addDiagonalBraceX(g, C + 3, 9, D_WALL - 3, 39, A - 2, 3);
  addDiagonalBraceX(g, D_WALL - 3, 9, C + 3, 39, A - 2, 3);
  addDiagonalBraceX(g, C + 3, 9, D_WALL - 3, 39, B, 3);
  addDiagonalBraceX(g, D_WALL - 3, 9, C + 3, 39, B, 3);
  // South facade flanking diagonal braces (clear of central doorway x = 46..66)
  addDiagonalBraceZ(g, A + 3, 9, 43, 39, D_WALL, 3);
  addDiagonalBraceZ(g, B - 3, 9, 69, 39, D_WALL, 3);

  // 4. Cantilevered 2F Lookout Deck (x = 12..100, z = 12..100, y = 40..42)
  g.box(12, DECK - 2, 12, 100, DECK, 100, oakTimber);
  // Heavy iron-strapped perimeter deck joists
  g.box(12, DECK - 2, 12, 100, DECK - 1, 14, darkTimber);
  g.box(12, DECK - 2, 98, 100, DECK - 1, 100, darkTimber);
  g.box(12, DECK - 2, 12, 14, DECK - 1, 100, darkTimber);
  g.box(98, DECK - 2, 12, 100, DECK - 1, 100, darkTimber);

  // Angled 6-connected oak knee struts supporting all 4 cantilevered deck overhangs
  for (const px of [A, MID_X - 14, MID_X + 14, B]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(px - 1, DECK - 10 + k, C - 1 - k, px + 1, DECK - 8 + k, C + 1 - k, darkTimber);
      g.box(px - 1, DECK - 10 + k, D_WALL - 1 + k, px + 1, DECK - 8 + k, D_WALL + 1 + k, darkTimber);
    }
  }
  for (const pz of [C, MID_Z - 14, MID_Z + 14, D_WALL]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(A - 1 - k, DECK - 10 + k, pz - 1, A + 1 - k, DECK - 8 + k, pz + 1, darkTimber);
      g.box(B - 1 + k, DECK - 10 + k, pz - 1, B + 1 + k, DECK - 8 + k, pz + 1, darkTimber);
    }
  }

  // 5. 2F Lookout Deck Hoarding Parapet (y = 43..PARAPET) & Upper Corner/Roof Posts (y = 43..PLATE)
  // Four outer deck corner posts rising from cantilevered deck up to roof eave plate
  for (const [cx, cz] of [[14, 14], [98, 14], [14, 98], [98, 98]]) {
    g.box(cx - 2, DECK + 1, cz - 2, cx + 2, PLATE, cz + 2, darkTimber);
    g.box(cx - 2, PARAPET, cz - 2, cx + 2, PARAPET + 1, cz + 2, PAL.metalIron, MAT_METAL);
  }
  // Intermediate upper lookout posts supporting roof eaves
  for (const u of [42, 70]) {
    g.box(u - 1, DECK + 1, 13, u + 1, PLATE, 15, darkTimber);
    g.box(u - 1, DECK + 1, 97, u + 1, PLATE, 99, darkTimber);
    g.box(13, DECK + 1, u - 1, 15, PLATE, u + 1, darkTimber);
    g.box(97, DECK + 1, u - 1, 99, PLATE, u + 1, darkTimber);
  }

  // Timber hoarding parapet walls around 2F deck (y = DECK+1..PARAPET)
  g.box(13, DECK + 1, 13, 99, PARAPET, 16, oakTimber);
  g.box(13, DECK + 1, 96, 99, PARAPET, 99, oakTimber);
  g.box(13, DECK + 1, 13, 16, PARAPET, 99, oakTimber);
  g.box(96, DECK + 1, 13, 99, PARAPET, 99, oakTimber);
  // Top timber rail & iron cap along parapet
  g.box(12, PARAPET, 12, 100, PARAPET + 1, 16, darkTimber);
  g.box(12, PARAPET, 96, 100, PARAPET + 1, 100, darkTimber);
  g.box(12, PARAPET, 12, 16, PARAPET + 1, 100, darkTimber);
  g.box(96, PARAPET, 12, 100, PARAPET + 1, 100, darkTimber);

  // Carve rhythmic arrow-slit embrasures through all 4 hoarding parapets
  for (const u of [28, 56, 84]) {
    g.clearBox(u - 2, DECK + 6, 12, u + 2, PARAPET - 2, 17);
    g.clearBox(u - 2, DECK + 6, 95, u + 2, PARAPET - 2, 100);
    g.clearBox(12, DECK + 6, u - 2, 17, PARAPET - 2, u + 2);
    g.clearBox(95, DECK + 6, u - 2, 100, PARAPET - 2, u + 2);
  }

  // Roof eave ring beam at y = PLATE-2..PLATE
  g.box(12, PLATE - 2, 12, 100, PLATE, 16, darkTimber);
  g.box(12, PLATE - 2, 96, 100, PLATE, 100, darkTimber);
  g.box(12, PLATE - 2, 12, 16, PLATE, 100, darkTimber);
  g.box(96, PLATE - 2, 12, 100, PLATE, 100, darkTimber);

  // 6. Walkable 1:2 Two-Flight L-Shaped Interior Oak Staircase (FLOOR1 = 2 -> DECK = 42)
  // Flush stairwell hatch cutout in DECK slab (x = 50..87, z = 25..78)
  g.clearBox(50, DECK - 2, 25, 87, DECK + 2, 78);

  // Flight 1: West-to-East along North interior wall (z = 25..38, 14 voxels = 1.12m wide)
  // 20 steps: sy = 3..22, tread = 2 voxels (sx0 = 33 + s*2 .. 71)
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 33 + s * 2;
    g.box(sx0, FLOOR1, 25, sx0 + 1, sy, 38, oakTimber);
    g.box(sx0, sy, 25, sx0 + 1, sy, 25, darkTimber);
    g.box(sx0, sy, 38, sx0 + 1, sy, 38, darkTimber);
  }
  // Mid-landing at NE corner (x = 73..87, z = 25..38, y = 2..22)
  g.box(73, FLOOR1, 25, 87, 22, 38, oakTimber);

  // Flight 2: North-to-South along East interior wall (x = 74..87, 14 voxels = 1.12m wide)
  // 20 steps: sy = 23..42, tread = 2 voxels (sz0 = 39 + s*2 .. 77)
  for (let s = 0; s < 20; s += 1) {
    const sy = 23 + s;
    const sz0 = 39 + s * 2;
    g.box(74, FLOOR1, sz0, 87, sy, sz0 + 1, oakTimber);
    g.box(74, sy, sz0, 74, sy, sz0 + 1, darkTimber);
    g.box(87, sy, sz0, 87, sy, sz0 + 1, darkTimber);
  }
  // Flush 2F landing at South-East corner (x = 72..88, z = 79..88, y = DECK-2..DECK)
  g.box(72, DECK - 2, 79, 88, DECK, 88, oakTimber);

  // 2F Stairwell oak safety railings along West & South-West edges (leaving z = 79..88 exit open)
  g.box(49, DECK + 1, 24, 50, DECK + 11, 25, darkTimber);
  g.box(49, DECK + 1, 78, 50, DECK + 11, 79, darkTimber);
  g.box(72, DECK + 1, 78, 73, DECK + 11, 79, darkTimber);
  g.box(49, DECK + 10, 24, 50, DECK + 11, 79, oakTimber);
  g.box(49, DECK + 5, 24, 50, DECK + 6, 79, oakTimber);
  g.box(49, DECK + 10, 78, 73, DECK + 11, 79, oakTimber);
  g.box(49, DECK + 5, 78, 73, DECK + 6, 79, oakTimber);
  for (let rz = 30; rz <= 72; rz += 7) {
    g.box(49, DECK + 1, rz, 50, DECK + 10, rz + 1, oakTimber);
  }
  for (let rx = 55; rx <= 67; rx += 6) {
    g.box(rx, DECK + 1, 78, rx + 1, DECK + 10, 79, oakTimber);
  }

  // 7. Carve True Walkable 1F South Guard Doorway (x = 46..66, y = 3..33, zero glass)
  g.box(44, FLOOR1, D_WALL - 1, 45, 35, D_WALL + 2, darkTimber);
  g.box(67, FLOOR1, D_WALL - 1, 68, 35, D_WALL + 2, darkTimber);
  g.box(43, 34, D_WALL - 1, 69, 37, D_WALL + 3, darkTimber);
  g.box(47, 36, D_WALL + 2, 65, 37, D_WALL + 3, PAL.metalIron, MAT_METAL);
  g.clearBox(46, FLOOR1 + 1, D_WALL - WT - 1, 66, 33, D_WALL + 3);

  // 8. 1F Shuttered Arrow-Slit Windows (6 glazed panes across West, East, North, South)
  addArrowSlitWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 56, y0: 14, halfU: 4, height: 14,
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 56, y0: 14, halfU: 4, height: 14,
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 40, y0: 14, halfU: 4, height: 14,
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 72, y0: 14, halfU: 4, height: 14,
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 33, y0: 14, halfU: 3, height: 13,
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 79, y0: 14, halfU: 3, height: 13,
  });

  // 9. Interior 1F Guard Shed & 2F Lookout Deck Props (All grounded solidly)
  // 1F Duty Lantern Bench along West wall (x = 26..36, z = 42..54, y = 3..11)
  g.box(26, FLOOR1 + 1, 42, 36, FLOOR1 + 8, 54, PAL.crateWood);
  g.box(25, FLOOR1 + 9, 41, 37, FLOOR1 + 10, 55, darkTimber);
  g.box(30, FLOOR1 + 11, 47, 32, FLOOR1 + 13, 49, PAL.windowGlow, MAT_LAMP);

  // 1F Weapon & Spear Rack along West-South wall (x = 25..29, z = 74..85, y = 3..24)
  g.box(25, FLOOR1 + 1, 74, 29, FLOOR1 + 18, 85, darkTimber);
  g.box(26, FLOOR1 + 18, 76, 28, FLOOR1 + 24, 83, PAL.metalIron, MAT_METAL);

  // 2F Sentry Coal Brazier grounded on lookout deck (x = 24..30, z = 52..58, y = DECK+1..DECK+8)
  g.box(24, DECK + 1, 52, 30, DECK + 5, 58, PAL.metalIron, MAT_METAL);
  g.box(25, DECK + 6, 53, 29, DECK + 6, 57, darkTimber);
  g.box(26, DECK + 7, 54, 28, DECK + 8, 56, PAL.emberGlow, MAT_LAMP);

  // 2F Arrow Quiver Barrel grounded on lookout deck (x = 22..28, z = 30..36)
  g.box(22, DECK + 1, 30, 28, DECK + 10, 36, PAL.crateWood);
  g.box(22, DECK + 4, 30, 28, DECK + 5, 36, PAL.metalIron, MAT_METAL);
  g.box(24, DECK + 11, 32, 26, DECK + 14, 34, PAL.metalBronze, MAT_METAL);

  // 10. Steep Four-Sided Pyramidal Wood-Shingle Roof (y = PLATE..PEAK)
  const roofHeight = PEAK - PLATE; // 34 voxels
  const baseMin = 8;
  const baseMax = 104;
  const halfSpan = 48;

  for (let dy = 0; dy <= roofHeight; dy += 2) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpan - 2));
    const u0 = baseMin + inset;
    const u1 = baseMax - inset;
    const ry = PLATE + dy;
    const ryTop = Math.min(PEAK, ry + 1);

    // Solid pyramidal roof core above eaves plate (100% watertight, zero slits)
    g.box(u0, ry, u0, u1, ryTop, u1, roofShingle);
    if (u1 - u0 > 6) {
      // Dark oak hip-rafter ribs at all 4 pyramidal corners
      g.box(u0, ry, u0, u0 + 2, ryTop, u0 + 2, PAL.roofRidge);
      g.box(u1 - 2, ry, u0, u1, ryTop, u0 + 2, PAL.roofRidge);
      g.box(u0, ry, u1 - 2, u0 + 2, ryTop, u1, PAL.roofRidge);
      g.box(u1 - 2, ry, u1 - 2, u1, ryTop, u1, PAL.roofRidge);
    }
  }
  // Roof peak bronze cap
  g.box(MID_X - 3, PEAK, MID_Z - 3, MID_X + 3, PEAK + 1, MID_Z + 3, PAL.metalBronze, MAT_METAL);

  // 11. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 11a. Open heavy oak guard door leaf parked inside West jamb (touches floor y = 2 & wall z = D_WALL-4)
  g.box(45, FLOOR1 + 1, D_WALL - 14, 47, 32, D_WALL - 4, PAL.timberLight, GUARD_DOOR_NODE);
  g.box(45, 14, D_WALL - 13, 47, 16, D_WALL - 5, PAL.metalIron, GUARD_DOOR_NODE);

  // 11b. Suspended Bronze Warning Bell hanging beneath South roof eave beam (touches y = PLATE-2 at z = 96..97)
  g.box(MID_X, PLATE - 5, 96, MID_X, PLATE - 2, 97, PAL.metalIron, WARNING_BELL_NODE);
  g.box(MID_X - 2, PLATE - 9, 95, MID_X + 2, PLATE - 5, 98, PAL.metalBronze, WARNING_BELL_NODE);
  g.box(MID_X - 3, PLATE - 11, 94, MID_X + 3, PLATE - 9, 99, PAL.metalBronze, WARNING_BELL_NODE);

  // 11c. Forged-Iron Spear Weathervane Finial atop roof peak (touches y = PEAK+1)
  g.box(MID_X, PEAK + 1, MID_Z, MID_X + 1, PEAK + 12, MID_Z + 1, PAL.metalIron, SPIRE_VANE_NODE);
  g.box(MID_X - 4, PEAK + 7, MID_Z, MID_X + 5, PEAK + 8, MID_Z + 1, PAL.metalBronze, SPIRE_VANE_NODE);

  // 11d. 1F Sentry Quiver & Supply Chest grounded on FLOOR1 (x = 26..36, z = 62..72)
  g.box(26, FLOOR1 + 1, 62, 36, FLOOR1 + 8, 72, PAL.crateWood, QUIVER_CHEST_NODE);
  g.box(26, FLOOR1 + 9, 62, 36, FLOOR1 + 10, 72, PAL.timberDark, QUIVER_CHEST_NODE);
  g.box(36, FLOOR1 + 7, 66, 37, FLOOR1 + 9, 68, PAL.metalBronze, QUIVER_CHEST_NODE);

  // 12. Nocturnal Iron-Caged Sentry Lanterns (`emissive_lamp`, 100% 6-connected to posts)
  // 2 ground-floor entry lanterns mounted onto front flanking doorway piers
  addCornerSentryLantern(g, 42, 24, D_WALL + 3, 2, -2);
  addCornerSentryLantern(g, 70, 24, D_WALL + 3, -2, -2);
  // 4 upper lookout corner sentry lanterns mounted directly onto the 4 cantilevered corner posts
  addCornerSentryLantern(g, 14, 70, 101, 0, -2);
  addCornerSentryLantern(g, 98, 70, 101, 0, -2);
  addCornerSentryLantern(g, 14, 70, 11, 0, 2);
  addCornerSentryLantern(g, 98, 70, 11, 0, 2);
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
    GUARD_DOOR_NODE,
    WARNING_BELL_NODE,
    SPIRE_VANE_NODE,
    QUIVER_CHEST_NODE,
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

  buildWatchtower(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(28), toY(PARAPET - 2), toZ(100)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningA,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(84), toY(PARAPET - 2), toZ(100)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningB,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(12), toY(PARAPET - 2), toZ(56)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.awningA,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(100), toY(PARAPET - 2), toZ(56)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.awningB,
      pin: 'top',
      amplitude: 0.12,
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
  fixInvertedWinding(handle.object3D);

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


function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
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
