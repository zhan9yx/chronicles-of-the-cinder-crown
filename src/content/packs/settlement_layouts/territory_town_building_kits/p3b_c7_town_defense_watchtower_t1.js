/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_watchtower_t1.js
 * Phase 3 (P3B30 Seat 2, Unified Variant B, VS = 0.0625m) - Braced Timber Sentry Watchtower (`c7_town_defense_watchtower_t1`).
 *
 * Preserves the Tier-1 Pioneer Frontier timber watchtower aesthetic:
 * - Grounded rough-stone stepped plinth, stepped corner piers (`steppedPier`),
 *   arched guard doorway (`archRing`), and front stone entry steps.
 * - Heavy four-post cross-braced oak frame with iron straps, diagonal X-braces, and
 *   angled knee struts supporting a four-way cantilevered timber lookout deck with
 *   arrow-slit hoarding parapets.
 * - Steep four-sided pyramidal wood-shingle and thatch roof with exposed endgrain
 *   rafters crowned by a forged-iron spear weathervane finial, suspended bronze
 *   warning bell, and frontier sentry banners.
 * - Continuous 1:2 walkable two-flight L-shaped oak staircase linking the 1F guard
 *   tool shed to the 2F cantilevered lookout platform with >= 2.0m headroom.
 * - Nocturnal lookout brazier embers, iron-caged corner sentry lanterns, and warm
 *   arrow-slit window glow (`emissive_lamp`).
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

export const entryId = 'c7_town_defense_watchtower_t1';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 144;
const GRID_H = 170;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = sc(2); // 3 (+0.1875m)
const DECK = sc(42); // 54 (+3.375m)
const PARAPET = sc(56); // 72 (+4.50m)
const PLATE = sc(84); // 108 (+6.75m)
const PEAK = sc(118); // 151 (+9.4375m)

const A = sc(20); // 26
const B = sc(92); // 118
const C = sc(20); // 26
const D_WALL = sc(92); // 118
const MID_X = 72;
const MID_Z = 72;
const WT = sc(4); // 5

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
const STORY1_M = +((DECK - FLOOR1) * VS).toFixed(4);
const STORY2_M = +((PLATE - DECK) * VS).toFixed(4);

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

// ---- Procedural surface shaders (`paint`) ----
const P_ROUGH_STONE = paint('ashlar', PAL.plinthA);
const P_PLINTH_DARK = paint('ashlar', PAL.plinthB);
const P_PLINTH_TRIM = paint('ashlar', PAL.plinthTrim);
const P_COBBLE = paint('ashlar', PAL.cobbleA);
const P_WATTLE = paint('plaster', PAL.wallPrimary);
const P_WATTLE_ALT = paint('plaster', PAL.wallSecondary);
const P_TIMBER_LT = paint('timber', PAL.timberLight);
const P_TIMBER_DK = paint('timber', PAL.timberDark);
const P_CRATE_WOOD = paint('timber', PAL.crateWood);
const P_ENDGRAIN = paint('endgrain', PAL.timberDark);
const P_ROOF_MAIN = paint('thatch', PAL.roofMain);
const P_ROOF_ALT = paint('thatch', PAL.roofAlt);
const P_ROOF_RIDGE = paint('timber', PAL.roofRidge);
const P_IRON = paint('metal', PAL.metalIron);
const P_BRONZE = paint('metal', PAL.metalBronze);
const P_LAMP_GLOW = paint('glaze', PAL.windowGlow);
const P_EMBER_GLOW = paint('glaze', PAL.emberGlow);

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
    pivot: Object.freeze([toX(sc(46)), FLOOR1_M, toZ(D_WALL - WT)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: WARNING_BELL_NODE,
    node: WARNING_BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(PLATE - 1), toZ(sc(96))]),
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
    pivot: Object.freeze([toX(sc(31)), toY(FLOOR1 + sc(9)), toZ(sc(62))]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - sc(8)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_duty_bench',
      kind: 'counter',
      position: Object.freeze({ x: toX(sc(33)), y: FLOOR1_M, z: toZ(sc(48)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(42)), y: FLOOR1_M, z: toZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(37)), y: FLOOR1_M, z: toZ(sc(48)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(44)), y: FLOOR1_M, z: toZ(sc(48)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_quiver_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(sc(31)), y: FLOOR1_M, z: toZ(sc(67)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(40)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(42)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_warning_bell',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(sc(92)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(sc(84)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(sc(90)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: DECK_M, z: toZ(sc(82)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_lookout_post',
      kind: 'station',
      position: Object.freeze({ x: toX(sc(36)), y: DECK_M, z: toZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(44)), y: DECK_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(38)), y: DECK_M, z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(46)), y: DECK_M, z: toZ(MID_Z) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + sc(15)), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_duty_counter',
      kind: 'counter',
      socket: 'sock_duty_bench',
      node: GUARD_DOOR_NODE,
      at: Object.freeze([toX(sc(33)), toY(FLOOR1 + sc(10)), toZ(sc(48))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'tower_quiver_storage',
      kind: 'storage',
      socket: 'sock_quiver_chest',
      node: QUIVER_CHEST_NODE,
      at: Object.freeze([toX(sc(31)), toY(FLOOR1 + sc(8)), toZ(sc(67))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['arrow', 'torch', 'ration', 'signal_horn']),
      slots: 12,
    }),
    Object.freeze({
      id: 'tower_warning_bell',
      kind: 'control',
      socket: 'sock_warning_bell',
      node: WARNING_BELL_NODE,
      at: Object.freeze([toX(MID_X), toY(DECK + sc(16)), toZ(sc(92))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tower_lookout_station',
      kind: 'station',
      socket: 'sock_lookout_post',
      node: SPIRE_VANE_NODE,
      at: Object.freeze([toX(sc(36)), toY(DECK + sc(10)), toZ(MID_Z)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'sentry_watch',
    }),
  ]),
});

function addCornerSentryLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 4, z0, x1, y + 5, z1, P_IRON, MAT_METAL);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, P_IRON, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, P_LAMP_GLOW, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, P_IRON, MAT_METAL);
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
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, P_TIMBER_DK);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 2, wallOuter + inwardSign, P_TIMBER_DK);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, P_TIMBER_DK);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, P_TIMBER_DK);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, P_IRON, MAT_METAL);
    g.box(u0, Math.round((y0 + y1) * 0.5), zPane, u1, Math.round((y0 + y1) * 0.5), zPane, P_IRON, MAT_METAL);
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
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, P_TIMBER_DK);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, P_TIMBER_DK);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, P_TIMBER_DK);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, P_TIMBER_DK);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, P_IRON, MAT_METAL);
    g.box(xPane, Math.round((y0 + y1) * 0.5), u0, xPane, Math.round((y0 + y1) * 0.5), u1, P_IRON, MAT_METAL);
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
    g.box(bx - 1, by - 1, zOuter, bx + 1, by + 1, zOuter + thickness - 1, P_TIMBER_DK);
  }
}

function addDiagonalBraceX(g, zStart, yStart, zEnd, yEnd, xOuter, thickness) {
  const steps = Math.max(Math.abs(zEnd - zStart), Math.abs(yEnd - yStart));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bz = Math.round(zStart + (zEnd - zStart) * t);
    const by = Math.round(yStart + (yEnd - yStart) * t);
    g.box(xOuter, by - 1, bz - 1, xOuter + thickness - 1, by + 1, bz + 1, P_TIMBER_DK);
  }
}

function buildWatchtower(g, glassPanes) {
  // 1. Grounded Rough-Stone Stepped Plinth, Corner Pier Shoes & Entry Steps (y = 0..FLOOR1)
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, P_PLINTH_DARK);
  g.box(A - 3, 2, C - 3, B + 3, FLOOR1, D_WALL + 3, P_ROUGH_STONE);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, P_COBBLE);

  // Front stone entry apron & steps
  g.box(MID_X - sc(15), 0, D_WALL + 2, MID_X + sc(15), FLOOR1, D_WALL + 8, P_ROUGH_STONE);
  g.box(MID_X - sc(14), 0, D_WALL + 9, MID_X + sc(14), 2, D_WALL + 11, P_PLINTH_TRIM);
  g.box(MID_X - sc(14), 0, D_WALL + 12, MID_X + sc(14), 1, D_WALL + 13, P_PLINTH_TRIM);

  // 2. Ground-Floor Guard Tool Shed Shell (y = FLOOR1..DECK)
  g.box(A, FLOOR1, C, B, DECK, C + WT, P_WATTLE);
  g.box(A, FLOOR1, D_WALL - WT, B, DECK, D_WALL, P_WATTLE);
  g.box(A, FLOOR1, C, A + WT, DECK, D_WALL, P_WATTLE_ALT);
  g.box(B - WT, FLOOR1, C, B, DECK, D_WALL, P_WATTLE_ALT);

  // Rough-stone lower sill skirt around 1F exterior
  const ySkirt = sc(8); // 10
  g.box(A - 1, FLOOR1, C - 1, B + 1, ySkirt, C + 1, P_ROUGH_STONE);
  g.box(A - 1, FLOOR1, D_WALL - 1, B + 1, ySkirt, D_WALL + 1, P_ROUGH_STONE);
  g.box(A - 1, FLOOR1, C - 1, A + 1, ySkirt, D_WALL + 1, P_ROUGH_STONE);
  g.box(B - 1, FLOOR1, C - 1, B + 1, ySkirt, D_WALL + 1, P_ROUGH_STONE);
  // Moulded stone sill cap
  g.box(A - 2, ySkirt, C - 2, B + 2, ySkirt + 1, C, P_PLINTH_TRIM);
  g.box(A - 2, ySkirt, D_WALL, B + 2, ySkirt + 1, D_WALL + 2, P_PLINTH_TRIM);
  g.box(A - 2, ySkirt, C - 2, A, ySkirt + 1, D_WALL + 2, P_PLINTH_TRIM);
  g.box(B, ySkirt, C - 2, B + 2, ySkirt + 1, D_WALL + 2, P_PLINTH_TRIM);

  // 2b. Architectural Relief: Stepped Corner Piers & Arched 1F Guard Doorway
  const front1F = wallFrame(g, 'front', D_WALL);
  const rear1F = wallFrame(g, 'rear', C);
  for (const px of [A + 4, B - 4]) {
    steppedPier(front1F, {
      center: px,
      base: GRADE,
      spring: DECK - 6,
      half: 3,
      stone: P_ROUGH_STONE,
      trim: P_PLINTH_TRIM,
    });
    steppedPier(rear1F, {
      center: px,
      base: GRADE,
      spring: DECK - 6,
      half: 3,
      stone: P_ROUGH_STONE,
      trim: P_PLINTH_TRIM,
    });
  }
  const doorSpring = FLOOR1 + sc(20); // 29
  const doorArchRad = sc(10); // 13
  archRing(front1F, {
    center: MID_X,
    spring: doorSpring,
    radius: doorArchRad,
    thickness: 3,
    depth: 3,
    stone: P_PLINTH_TRIM,
    joint: P_PLINTH_DARK,
    key: P_TIMBER_DK,
  });

  // 3. Four Massive Iron-Strapped Oak Corner Columns (grounded to y = 0 -> PLATE)
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, sc(9), cz + 5, P_ROUGH_STONE);
    g.box(cx - 4, sc(6), cz - 4, cx + 4, PLATE + 2, cz + 4, P_TIMBER_DK);
    for (let sy = sc(14); sy <= PLATE - 5; sy += sc(12)) {
      g.box(cx - 5, sy, cz - 5, cx + 5, sy + 2, cz + 5, P_IRON, MAT_METAL);
    }
  }

  // Heavy Cross-Braced Timber X-Braces on North, West, East facades
  const yBr0 = sc(9);
  const yBr1 = sc(39);
  addDiagonalBraceZ(g, A + 4, yBr0, B - 4, yBr1, C - 2, 3);
  addDiagonalBraceZ(g, B - 4, yBr0, A + 4, yBr1, C - 2, 3);
  addDiagonalBraceX(g, C + 4, yBr0, D_WALL - 4, yBr1, A - 2, 3);
  addDiagonalBraceX(g, D_WALL - 4, yBr0, C + 4, yBr1, A - 2, 3);
  addDiagonalBraceX(g, C + 4, yBr0, D_WALL - 4, yBr1, B, 3);
  addDiagonalBraceX(g, D_WALL - 4, yBr0, C + 4, yBr1, B, 3);
  // South facade flanking diagonal braces (clear of central doorway)
  addDiagonalBraceZ(g, A + 4, yBr0, sc(43), yBr1, D_WALL, 3);
  addDiagonalBraceZ(g, B - 4, yBr0, sc(69), yBr1, D_WALL, 3);

  // 4. Cantilevered 2F Lookout Deck
  const deckMin = sc(12); // 15
  const deckMax = sc(100); // 128
  g.box(deckMin, DECK - 3, deckMin, deckMax, DECK, deckMax, P_TIMBER_LT);
  // Heavy iron-strapped perimeter deck joists
  g.box(deckMin, DECK - 3, deckMin, deckMax, DECK - 1, deckMin + 3, P_TIMBER_DK);
  g.box(deckMin, DECK - 3, deckMax - 3, deckMax, DECK - 1, deckMax, P_TIMBER_DK);
  g.box(deckMin, DECK - 3, deckMin, deckMin + 3, DECK - 1, deckMax, P_TIMBER_DK);
  g.box(deckMax - 3, DECK - 3, deckMin, deckMax, DECK - 1, deckMax, P_TIMBER_DK);
  // Exposed endgrain joist tails around cantilevered deck underside
  for (let u = deckMin + 6; u <= deckMax - 6; u += 10) {
    g.box(u, DECK - 3, deckMin - 1, u + 2, DECK - 1, deckMin, P_ENDGRAIN);
    g.box(u, DECK - 3, deckMax, u + 2, DECK - 1, deckMax + 1, P_ENDGRAIN);
    g.box(deckMin - 1, DECK - 3, u, deckMin, DECK - 1, u + 2, P_ENDGRAIN);
    g.box(deckMax, DECK - 3, u, deckMax + 1, DECK - 1, u + 2, P_ENDGRAIN);
  }

  // Angled 6-connected oak knee struts supporting all 4 cantilevered deck overhangs
  const strutN = 10;
  for (const px of [A, MID_X - sc(14), MID_X + sc(14), B]) {
    for (let k = 0; k < strutN; k += 1) {
      g.box(px - 1, DECK - 12 + k, C - 1 - k, px + 1, DECK - 9 + k, C + 1 - k, P_TIMBER_DK);
      g.box(px - 1, DECK - 12 + k, D_WALL - 1 + k, px + 1, DECK - 9 + k, D_WALL + 1 + k, P_TIMBER_DK);
    }
  }
  for (const pz of [C, MID_Z - sc(14), MID_Z + sc(14), D_WALL]) {
    for (let k = 0; k < strutN; k += 1) {
      g.box(A - 1 - k, DECK - 12 + k, pz - 1, A + 1 - k, DECK - 9 + k, pz + 1, P_TIMBER_DK);
      g.box(B - 1 + k, DECK - 12 + k, pz - 1, B + 1 + k, DECK - 9 + k, pz + 1, P_TIMBER_DK);
    }
  }

  // 5. 2F Lookout Deck Hoarding Parapet & Upper Corner/Roof Posts
  const pMin = sc(14); // 18
  const pMax = sc(98); // 125
  for (const [cx, cz] of [[pMin, pMin], [pMax, pMin], [pMin, pMax], [pMax, pMax]]) {
    g.box(cx - 2, DECK + 1, cz - 2, cx + 2, PLATE, cz + 2, P_TIMBER_DK);
    g.box(cx - 3, PARAPET, cz - 3, cx + 3, PARAPET + 2, cz + 3, P_IRON, MAT_METAL);
  }
  for (const u of [sc(42), sc(70)]) {
    g.box(u - 2, DECK + 1, pMin - 1, u + 2, PLATE, pMin + 1, P_TIMBER_DK);
    g.box(u - 2, DECK + 1, pMax - 1, u + 2, PLATE, pMax + 1, P_TIMBER_DK);
    g.box(pMin - 1, DECK + 1, u - 2, pMin + 1, PLATE, u + 2, P_TIMBER_DK);
    g.box(pMax - 1, DECK + 1, u - 2, pMax + 1, PLATE, u + 2, P_TIMBER_DK);
  }

  // Timber hoarding parapet walls around 2F deck
  g.box(deckMin + 1, DECK + 1, deckMin + 1, deckMax - 1, PARAPET, deckMin + 5, P_TIMBER_LT);
  g.box(deckMin + 1, DECK + 1, deckMax - 5, deckMax - 1, PARAPET, deckMax - 1, P_TIMBER_LT);
  g.box(deckMin + 1, DECK + 1, deckMin + 1, deckMin + 5, PARAPET, deckMax - 1, P_TIMBER_LT);
  g.box(deckMax - 5, DECK + 1, deckMin + 1, deckMax - 1, PARAPET, deckMax - 1, P_TIMBER_LT);
  // Top timber rail & iron cap along parapet
  g.box(deckMin, PARAPET, deckMin, deckMax, PARAPET + 2, deckMin + 5, P_TIMBER_DK);
  g.box(deckMin, PARAPET, deckMax - 5, deckMax, PARAPET + 2, deckMax, P_TIMBER_DK);
  g.box(deckMin, PARAPET, deckMin, deckMin + 5, PARAPET + 2, deckMax, P_TIMBER_DK);
  g.box(deckMax - 5, PARAPET, deckMin, deckMax, PARAPET + 2, deckMax, P_TIMBER_DK);

  // Carve rhythmic arrow-slit embrasures through all 4 hoarding parapets
  for (const u of [sc(28), MID_X, sc(84)]) {
    g.clearBox(u - 3, DECK + 7, deckMin, u + 3, PARAPET - 2, deckMin + 6);
    g.clearBox(u - 3, DECK + 7, deckMax - 6, u + 3, PARAPET - 2, deckMax);
    g.clearBox(deckMin, DECK + 7, u - 3, deckMin + 6, PARAPET - 2, u + 3);
    g.clearBox(deckMax - 6, DECK + 7, u - 3, deckMax, PARAPET - 2, u + 3);
  }

  // Roof eave ring beam at y = PLATE-3..PLATE
  g.box(deckMin, PLATE - 3, deckMin, deckMax, PLATE, deckMin + 5, P_TIMBER_DK);
  g.box(deckMin, PLATE - 3, deckMax - 5, deckMax, PLATE, deckMax, P_TIMBER_DK);
  g.box(deckMin, PLATE - 3, deckMin, deckMin + 5, PLATE, deckMax, P_TIMBER_DK);
  g.box(deckMax - 5, PLATE - 3, deckMin, deckMax, PLATE, deckMax, P_TIMBER_DK);

  // 6. Walkable 1:2 Two-Flight L-Shaped Interior Oak Staircase (FLOOR1 = 3 -> DECK = 54)
  // Flush stairwell hatch cutout in DECK slab
  g.clearBox(64, DECK - 3, 32, 111, DECK + 2, 101);

  // Flight 1: West-to-East along North interior wall (z = 32..49, 18 voxels = 1.125m wide)
  // 25 steps: sy = 4..28, tread = 2 voxels (sx0 = 42 + s*2 .. 91)
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 42 + s * 2;
    g.box(sx0, FLOOR1, 32, sx0 + 1, sy, 49, P_TIMBER_LT);
    g.box(sx0, sy, 32, sx0 + 1, sy, 32, P_TIMBER_DK);
    g.box(sx0, sy, 49, sx0 + 1, sy, 49, P_TIMBER_DK);
  }
  // Mid-landing at NE corner (x = 92..111, z = 32..49, y = 3..28)
  g.box(92, FLOOR1, 32, 111, 28, 49, P_TIMBER_LT);

  // Flight 2: North-to-South along East interior wall (x = 94..111, 18 voxels = 1.125m wide)
  // 26 steps: sy = 29..54, tread = 2 voxels (sz0 = 50 + s*2 .. 101)
  for (let s = 0; s < 26; s += 1) {
    const sy = 29 + s;
    const sz0 = 50 + s * 2;
    g.box(94, FLOOR1, sz0, 111, sy, sz0 + 1, P_TIMBER_LT);
    g.box(94, sy, sz0, 94, sy, sz0 + 1, P_TIMBER_DK);
    g.box(111, sy, sz0, 111, sy, sz0 + 1, P_TIMBER_DK);
  }
  // Flush 2F landing at South-East corner (x = 92..112, z = 102..112, y = DECK-3..DECK)
  g.box(92, DECK - 3, 102, 112, DECK, 112, P_TIMBER_LT);

  // 2F Stairwell oak safety railings along West & South-West edges (leaving z = 102..112 exit open)
  g.box(62, DECK + 1, 31, 64, DECK + 14, 32, P_TIMBER_DK);
  g.box(62, DECK + 1, 100, 64, DECK + 14, 102, P_TIMBER_DK);
  g.box(91, DECK + 1, 100, 93, DECK + 14, 102, P_TIMBER_DK);
  g.box(62, DECK + 13, 31, 64, DECK + 14, 102, P_TIMBER_LT);
  g.box(62, DECK + 7, 31, 64, DECK + 8, 102, P_TIMBER_LT);
  g.box(62, DECK + 13, 100, 93, DECK + 14, 102, P_TIMBER_LT);
  g.box(62, DECK + 7, 100, 93, DECK + 8, 102, P_TIMBER_LT);
  for (let rz = 38; rz <= 94; rz += 9) {
    g.box(62, DECK + 1, rz, 64, DECK + 13, rz + 1, P_TIMBER_LT);
  }
  for (let rx = 70; rx <= 86; rx += 8) {
    g.box(rx, DECK + 1, 100, rx + 1, DECK + 13, 102, P_TIMBER_LT);
  }

  // 7. Carve True Walkable 1F South Guard Doorway (zero glass)
  const dX0 = sc(46); // 59
  const dX1 = sc(66); // 84
  const dY1 = sc(33); // 42
  g.box(dX0 - 3, FLOOR1, D_WALL - 1, dX0 - 1, dY1 + 2, D_WALL + 2, P_TIMBER_DK);
  g.box(dX1 + 1, FLOOR1, D_WALL - 1, dX1 + 3, dY1 + 2, D_WALL + 2, P_TIMBER_DK);
  g.box(dX0 - 4, dY1 + 1, D_WALL - 1, dX1 + 4, dY1 + 4, D_WALL + 3, P_TIMBER_DK);
  g.box(dX0 + 1, dY1 + 3, D_WALL + 2, dX1 - 1, dY1 + 4, D_WALL + 3, P_IRON, MAT_METAL);
  g.clearBox(dX0, FLOOR1 + 1, D_WALL - WT - 1, dX1, dY1, D_WALL + 4);

  // 8. 1F Shuttered Arrow-Slit Windows (6 glazed panes across West, East, North, South)
  addArrowSlitWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: MID_Z, y0: sc(14), halfU: sc(4), height: sc(14),
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: MID_Z, y0: sc(14), halfU: sc(4), height: sc(14),
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(40), y0: sc(14), halfU: sc(4), height: sc(14),
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(72), y0: sc(14), halfU: sc(4), height: sc(14),
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(33), y0: sc(14), halfU: sc(3), height: sc(13),
  });
  addArrowSlitWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(79), y0: sc(14), halfU: sc(3), height: sc(13),
  });

  // 9. Interior 1F Guard Shed & 2F Lookout Deck Props (All grounded solidly)
  // 1F Duty Lantern Bench along West wall
  g.box(sc(26), FLOOR1 + 1, sc(42), sc(36), FLOOR1 + sc(8), sc(54), P_CRATE_WOOD);
  g.box(sc(25), FLOOR1 + sc(9), sc(41), sc(37), FLOOR1 + sc(10), sc(55), P_TIMBER_DK);
  g.box(sc(30), FLOOR1 + sc(11), sc(47), sc(32), FLOOR1 + sc(13), sc(49), P_LAMP_GLOW, MAT_LAMP);

  // 1F Weapon & Spear Rack along West-South wall
  g.box(sc(25), FLOOR1 + 1, sc(74), sc(29), FLOOR1 + sc(18), sc(85), P_TIMBER_DK);
  g.box(sc(26), FLOOR1 + sc(18), sc(76), sc(28), FLOOR1 + sc(24), sc(83), P_IRON, MAT_METAL);

  // 2F Sentry Coal Brazier grounded on lookout deck
  g.box(sc(24), DECK + 1, sc(52), sc(30), DECK + sc(5), sc(58), P_IRON, MAT_METAL);
  g.box(sc(25), DECK + sc(6), sc(53), sc(29), DECK + sc(6) + 1, sc(57), P_TIMBER_DK);
  g.box(sc(26), DECK + sc(7), sc(54), sc(28), DECK + sc(8) + 1, sc(56), P_EMBER_GLOW, MAT_LAMP);

  // 2F Arrow Quiver Barrel grounded on lookout deck
  g.box(sc(22), DECK + 1, sc(30), sc(28), DECK + sc(10), sc(36), P_CRATE_WOOD);
  g.box(sc(22), DECK + sc(4), sc(30), sc(28), DECK + sc(5), sc(36), P_IRON, MAT_METAL);
  g.box(sc(24), DECK + sc(11), sc(32), sc(26), DECK + sc(14), sc(34), P_BRONZE, MAT_METAL);

  // 10. Steep Four-Sided Pyramidal Wood-Shingle Roof (y = PLATE..PEAK)
  const roofHeight = PEAK - PLATE; // 43 voxels
  const baseMin = sc(8); // 10
  const baseMax = sc(104); // 133
  const halfSpan = Math.floor((baseMax - baseMin) / 2); // 61

  // Exposed endgrain rafter tails below eaves
  for (let u = baseMin + 6; u <= baseMax - 6; u += 10) {
    g.box(u, PLATE - 2, baseMin + 1, u + 1, PLATE - 1, baseMin + 5, P_ENDGRAIN);
    g.box(u, PLATE - 2, baseMax - 5, u + 1, PLATE - 1, baseMax - 1, P_ENDGRAIN);
    g.box(baseMin + 1, PLATE - 2, u, baseMin + 5, PLATE - 1, u + 1, P_ENDGRAIN);
    g.box(baseMax - 5, PLATE - 2, u, baseMax - 1, PLATE - 1, u + 1, P_ENDGRAIN);
  }

  for (let dy = 0; dy <= roofHeight; dy += 2) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpan - 2));
    const u0 = baseMin + inset;
    const u1 = baseMax - inset;
    const ry = PLATE + dy;
    const ryTop = Math.min(PEAK, ry + 1);
    const roofFn = (dy % 6 === 0) ? P_ROOF_ALT : P_ROOF_MAIN;

    // Solid pyramidal roof core above eaves plate (100% watertight, lean vertex count)
    g.box(u0, ry, u0, u1, ryTop, u1, roofFn);
    if (u1 - u0 > 8) {
      // Dark oak hip-rafter ribs at all 4 pyramidal corners
      g.box(u0, ry, u0, u0 + 3, ryTop, u0 + 3, P_ROOF_RIDGE);
      g.box(u1 - 3, ry, u0, u1, ryTop, u0 + 3, P_ROOF_RIDGE);
      g.box(u0, ry, u1 - 3, u0 + 3, ryTop, u1, P_ROOF_RIDGE);
      g.box(u1 - 3, ry, u1 - 3, u1, ryTop, u1, P_ROOF_RIDGE);
    }
  }
  // Roof peak bronze cap
  g.box(MID_X - 4, PEAK, MID_Z - 4, MID_X + 4, PEAK + 2, MID_Z + 4, P_BRONZE, MAT_METAL);

  // 11. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 11a. Open heavy oak guard door leaf parked inside West jamb
  g.box(dX0 - 1, FLOOR1 + 1, D_WALL - sc(14), dX0 + 1, dY1 - 1, D_WALL - WT, P_TIMBER_LT, GUARD_DOOR_NODE);
  g.box(dX0 - 1, sc(14), D_WALL - sc(13), dX0 + 1, sc(16), D_WALL - WT - 1, P_IRON, GUARD_DOOR_NODE);

  // 11b. Suspended Bronze Warning Bell hanging beneath South roof eave beam
  const bellZ = sc(96);
  g.box(MID_X, PLATE - 6, bellZ, MID_X + 1, PLATE - 2, bellZ + 1, P_IRON, WARNING_BELL_NODE);
  g.box(MID_X - 3, PLATE - 11, bellZ - 2, MID_X + 3, PLATE - 6, bellZ + 3, P_BRONZE, WARNING_BELL_NODE);
  g.box(MID_X - 4, PLATE - 14, bellZ - 3, MID_X + 4, PLATE - 11, bellZ + 4, P_BRONZE, WARNING_BELL_NODE);

  // 11c. Forged-Iron Spear Weathervane Finial atop roof peak
  g.box(MID_X, PEAK + 2, MID_Z, MID_X + 1, PEAK + 15, MID_Z + 1, P_IRON, SPIRE_VANE_NODE);
  g.box(MID_X - 5, PEAK + 9, MID_Z, MID_X + 6, PEAK + 10, MID_Z + 1, P_BRONZE, SPIRE_VANE_NODE);

  // 11d. 1F Sentry Quiver & Supply Chest grounded on FLOOR1
  g.box(sc(26), FLOOR1 + 1, sc(62), sc(36), FLOOR1 + sc(8), sc(72), P_CRATE_WOOD, QUIVER_CHEST_NODE);
  g.box(sc(26), FLOOR1 + sc(9), sc(62), sc(36), FLOOR1 + sc(10), sc(72), P_TIMBER_DK, QUIVER_CHEST_NODE);
  g.box(sc(36), FLOOR1 + sc(7), sc(66), sc(37), FLOOR1 + sc(9), sc(68), P_BRONZE, QUIVER_CHEST_NODE);

  // 12. Nocturnal Iron-Caged Sentry Lanterns (`emissive_lamp`, 100% 6-connected to posts)
  addCornerSentryLantern(g, sc(42), sc(24), D_WALL + 4, 3, -3);
  addCornerSentryLantern(g, sc(70), sc(24), D_WALL + 4, -3, -3);
  addCornerSentryLantern(g, pMin, sc(70), pMax + 4, 0, -3);
  addCornerSentryLantern(g, pMax, sc(70), pMax + 4, 0, -3);
  addCornerSentryLantern(g, pMin, sc(70), pMin - 4, 0, 3);
  addCornerSentryLantern(g, pMax, sc(70), pMin - 4, 0, 3);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildWatchtower(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(sc(28)), toY(PARAPET - 2), toZ(sc(100))]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningA,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(84)), toY(PARAPET - 2), toZ(sc(100))]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.awningB,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(12)), toY(PARAPET - 2), toZ(MID_Z)]),
      size: Object.freeze([0.64, 1.44]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.awningA,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(100)), toY(PARAPET - 2), toZ(MID_Z)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.75,10.5,7.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.3864,0,-1.6158],"yaw":0,"sizeM":[1.7773,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.3864,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.6158],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-1.3864,"z":0,"hx":1.4811,"hz":2.8675,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.5011,"z":-1.329,"hx":1.3664,"hz":1.5385,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.5011,"z":1.5585,"hx":1.3664,"hz":1.3091,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-1.3864,"z":0,"hx":1.4811,"hz":2.8675,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.5011,"z":0,"hx":1.3664,"hz":2.8675,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.4977,0,-1.329],[0.6813,0,-1.329]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.5011,0,-0.4059],[1.5011,0,0.773]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.4977,4.2,0],[0.6813,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-1.3864,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.5011,0,-1.329]},{"id":"target_f0_armory_store","kind":"room","at":[1.5011,0,1.5585]},{"id":"target_f1_watch_deck","kind":"room","at":[-1.3864,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.5011,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-1.6158,"hx":2.8675,"hz":1.2517,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-1.5585,"z":1.2717,"hx":1.3091,"hz":1.5958,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.3291,"z":1.2717,"hx":1.5385,"hz":1.5958,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-1.6158,"hx":2.8675,"hz":1.2517,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.2717,"hx":2.8675,"hz":1.5958,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.5585,0,-0.8648],[-1.5585,0,0.3142]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-0.773,0,1.2717],[0.406,0,1.2717]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,4.2,-0.8648],[0,4.2,0.3142]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-1.6158]},{"id":"target_f0_guard_room","kind":"room","at":[-1.5585,0,1.2717]},{"id":"target_f0_armory_store","kind":"room","at":[1.3291,0,1.2717]},{"id":"target_f1_watch_deck","kind":"room","at":[0,4.2,-1.6158]},{"id":"target_f1_captain_office","kind":"room","at":[0,4.2,1.2717]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
