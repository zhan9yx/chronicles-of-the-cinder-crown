/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_gnome_cogwheel_horology.js
 * Phase 3 (Wave P3B01 Seat 2) Standalone Architectural Module:
 * `c7_homeb_gnome_cogwheel_horology` - 侏儒齿轮钟表工坊
 * (Gnome Cogwheel Horology Shop).
 *
 * Phase 3 P3B Engineering Guarantees:
 *  1. Real separable named movable child submesh `cogwheel_main_dial` built from its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, ensuring
 *     `handle.object3D.getObjectByName('cogwheel_main_dial')` returns real geometry buffers.
 *  2. True continuous walkable interior oak staircase connecting Story 1 and Story 2 with
 *     >= 2.0m clear headroom along every step and both landings (`levels_disconnected = 0`),
 *     plus pure empty walkable 2-story workshop shell (zero baked indoor clutter).
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 *  4. Flush ground seating (`bufMinY === 0`, `groundOffsetY === 0`), `0 < LOD1 < LOD0 <= 300k`,
 *     true hollowed unobstructed entrances (`g.clearBox`, zero blocking glass), compliant
 *     `glassPanes` and `clothParts`, zero detached cells.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_gnome_cogwheel_horology';

const VS = 0.10; // 100mm gnome brass-and-copper clockwork horology craft
const GRID_W = 132; // 13.20m width
const GRID_H = 122; // 12.20m height (2-story horology shop + verdigris roof + bell spire)
const GRID_D = 114; // 11.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 ceiling = 3.40m
const PLATE = 64; // Story 2 eave plate = 6.40m

// Main building footprint bounds
const A = 20; // West outer wall
const B = 112; // East outer wall
const C = 16; // North rear wall
const D = 98; // South street wall
const MID = Math.floor((A + B) / 2); // 66

// Unobstructed main South entrance portal (gx = MID, gz = D)
const DOOR_CX = MID;
const DOOR_W_CELLS = 16; // 1.60m clear width
const DOOR_H_CELLS = 24; // 2.40m clear height

// Unobstructed rear North service doorway (gx = MID, gz = C)
const REAR_DOOR_W_CELLS = 14; // 1.40m clear width
const REAR_DOOR_H_CELLS = 23; // 2.30m clear height

// Rotating brass cogwheel main dial center on South gable (gx = MID, gy = 76, gz = D + 3)
const DIAL_NODE = 'cogwheel_main_dial';
const DIAL_VX = MID;
const DIAL_VY = 76;
const DIAL_VZ = D + 3;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const DIAL_PIVOT_WORLD = Object.freeze([
  toLocalX(DIAL_VX),
  toLocalY(DIAL_VY),
  toLocalZ(DIAL_VZ),
]);

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'horology_ground_workshop',
      name: '侏儒钟表工坊底层精密装配厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'horology_workshop_hall',
    }),
    Object.freeze({
      id: 'horology_upper_calibration_loft',
      name: '二层星盘校时与齿轮检修阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'calibration_loft',
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'horology_east_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'horology_main_front_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'horology_rear_service_door',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(REAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(REAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DIAL_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: DIAL_PIVOT_WORLD,
    amplitude: 6.2832,
    speed: 0.42,
  }),
]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_cogwheel_main_dial',
    kind: 'control',
    label: '校准巨型黄铜齿轮主表盘发条',
    part: DIAL_NODE,
    approachLocal: makeSocketPose(toLocalX(MID + 14), 0, toLocalZ(D + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID + 14), 1.35, toLocalZ(D + 3), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID + 14), 0, toLocalZ(D + 12), 0),
  }),
  Object.freeze({
    id: 'sock_horology_front_portal',
    kind: 'door',
    label: '步入侏儒齿轮钟表工坊正门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 9), Math.PI),
  }),
  Object.freeze({
    id: 'sock_horology_rear_door',
    kind: 'door',
    label: '穿过钟表工坊后院检修门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C - 9), 0),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C + 9), 0),
  }),
  Object.freeze({
    id: 'sock_horology_timetable_plaque',
    kind: 'text',
    label: '查阅钟表工坊报时与修表价目牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 0, toLocalZ(D + 8), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 1.4, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 0, toLocalZ(D + 11), 0),
  }),
  Object.freeze({
    id: 'sock_horology_bench_station',
    kind: 'station',
    label: '使用齿轮擒纵精密校时工位',
    approachLocal: makeSocketPose(toLocalX(MID - 22), 0, toLocalZ(56), 0),
    contactLocal: makeSocketPose(toLocalX(MID - 26), 0, toLocalZ(56), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(MID - 18), 0, toLocalZ(56), Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cogwheel_main_dial_control',
      kind: 'control',
      socket: 'sock_cogwheel_main_dial',
      node: DIAL_NODE,
      at: DIAL_PIVOT_WORLD,
    }),
    Object.freeze({
      id: 'horology_front_entrance',
      kind: 'door',
      socket: 'sock_horology_front_portal',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'horology_rear_entrance',
      kind: 'door',
      socket: 'sock_horology_rear_door',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'horology_timetable_plaque',
      kind: 'text',
      socket: 'sock_horology_timetable_plaque',
      at: Object.freeze([toLocalX(DOOR_CX - 14), 1.4, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'horology_calibration_station',
      kind: 'station',
      domain: 'horology',
      socket: 'sock_horology_bench_station',
      at: Object.freeze([toLocalX(MID - 26), 0, toLocalZ(56)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '侏儒齿轮钟表工坊',
  nameEn: 'Gnome Cogwheel Horology Shop',
  pack: 'pack_c7_homeland_micro_villages_b',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'gnome_horology_workshop',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Gnome clockwork brass, verdigris copper, sandstone ashlar & warm oak palette
const PAL = Object.freeze({
  plinthStone: 0x616366,
  sandStoneA: 0x9c8e78,
  sandStoneB: 0x8d806b,
  quoinStone: 0xb2a58e,
  plasterMain: 0xe0d5be,
  plasterWarm: 0xd3c6ac,
  oakDark: 0x4c3423,
  oakMid: 0x6b4b32,
  oakStep: 0x7c593c,
  verdigrisRoof: 0x487a6e,
  verdigrisDark: 0x355e54,
  brassGold: 0xd1a345,
  bronzeMid: 0x9c6d36,
  copperWarm: 0xb86a3d,
  ironDark: 0x32373d,
  clockFace: 0xebe3cf,
  furnaceBrick: 0x874538,
  floorStone: 0x75736e,
  tealAwning: 0x2c6e72,
});

/**
 * Carve a recessed copper-and-oak horology window on a North/South facade.
 */
function carveWindowNS(g, cx, y0, y1, wallZ, halfW, matFrame, matTrim) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, matTrim);
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, matTrim);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, matFrame);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, matFrame);
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, matFrame);
}

/**
 * Carve a recessed copper-and-oak horology window on an East/West facade.
 */
function carveWindowEW(g, wallX, y0, y1, cz, halfW, matFrame, matTrim) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, matTrim);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, matTrim);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, matFrame);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, matFrame);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, matFrame);
}

/**
 * Build the dedicated separable `cogwheel_main_dial` voxel grid (12-tooth brass cogwheel clock).
 */
function buildCogwheelMainDialGrid() {
  const S = 32; // 3.20m diameter
  const D_DIAL = 6;
  const dg = new VoxelCraftGrid(S, S, D_DIAL, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.42,
  });
  const cx = 16;
  const cy = 16;
  const rInner = 9.5;
  const rRim = 12.2;
  const rTooth = 15.2;

  for (let x = 0; x < S; x++) {
    for (let y = 0; y < S; y++) {
      const dx = x - cx + 0.5;
      const dy = y - cy + 0.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      // Central ivory clock face backing plate
      if (r <= rInner) {
        dg.set(x, y, 2, PAL.clockFace);
      }
      // Brass toothed cogwheel rim (12 crisp gear teeth)
      const toothWave = Math.cos(ang * 12);
      if (r >= rInner && r <= rRim) {
        dg.set(x, y, 1, PAL.bronzeMid);
        dg.set(x, y, 2, PAL.brassGold);
        dg.set(x, y, 3, PAL.brassGold);
      } else if (r > rRim && r <= rTooth && toothWave > 0.25) {
        dg.set(x, y, 1, PAL.bronzeMid);
        dg.set(x, y, 2, PAL.brassGold);
        dg.set(x, y, 3, PAL.brassGold);
      }
      // 6 radial brass spokes + central hub boss
      const spokeWave = Math.abs(Math.sin(ang * 3));
      if (r <= rInner && (r <= 2.6 || spokeWave < 0.16)) {
        dg.set(x, y, 3, r <= 2.6 ? PAL.copperWarm : PAL.brassGold);
      }
    }
  }
  // Forged-iron minute hand (pointing up) & hour hand (pointing right-up)
  dg.box(cx - 1, cy, 4, cx, cy + 9, 4, PAL.ironDark);
  dg.box(cx, cy - 1, 4, cx + 6, cy, 4, PAL.ironDark);
  dg.box(cx - 1, cy - 1, 4, cx + 1, cy + 1, 5, PAL.copperWarm);
  return dg;
}

/**
 * Lazy builder for `c7_homeb_gnome_cogwheel_horology`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.82,
  });

  const sandStoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.sandStoneA : PAL.sandStoneB);
  const plasterBand = (_x, y, _z) => (Math.floor(y / 6) % 2 === 0 ? PAL.plasterMain : PAL.plasterWarm);
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. FLUSH COBBLESTONE PLINTH & GROUND FLOOR SLAB (Y = 0..1)
  // =========================================================================
  g.box(A, 0, C, B, 1, D, PAL.floorStone);
  // Grounded stone aprons at front & rear entrances (Y = 0 only)
  g.box(A + 4, 0, D, B - 4, 0, D + 9, PAL.plinthStone);
  g.box(MID - 12, 0, C - 8, MID + 12, 0, C, PAL.plinthStone);

  // =========================================================================
  // 2. TWO-STORY HOROLOGY SHOP SHELL (STONE 1F + HALF-TIMBER 2F)
  // =========================================================================
  const T = 3; // 300mm thick exterior walls
  // Ground floor walls (y = 1..FLOOR2)
  g.box(A, 1, C, B, FLOOR2, C + T, sandStoneBand);
  g.box(A, 1, D - T, B, FLOOR2, D, sandStoneBand);
  g.box(A, 1, C, A + T, FLOOR2, D, sandStoneBand);
  g.box(B - T, 1, C, B, FLOOR2, D, sandStoneBand);

  // Stepped stone plinth & corner buttresses (y = 0..6)
  g.box(A - 1, 0, C - 1, B + 1, 5, C + 1, PAL.plinthStone);
  g.box(A - 1, 0, D - 1, B + 1, 5, D + 1, PAL.plinthStone);
  g.box(A - 1, 0, C - 1, A + 1, 5, D + 1, PAL.plinthStone);
  g.box(B - 1, 0, C - 1, B + 1, 5, D + 1, PAL.plinthStone);

  // Corner stone quoins on 1F
  for (let y = 2; y < FLOOR2; y += 6) {
    g.box(A - 1, y, C - 1, A + 3, y + 3, C + 3, quoinAshlar);
    g.box(B - 3, y, C - 1, B + 1, y + 3, C + 3, quoinAshlar);
    g.box(A - 1, y, D - 3, A + 3, y + 3, D + 1, quoinAshlar);
    g.box(B - 3, y, D - 3, B + 1, y + 3, D + 1, quoinAshlar);
  }

  // Oak belt-course & 2nd floor loft slab (y = FLOOR2-1..FLOOR2)
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, PAL.oakDark);
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, FLOOR2 - 1, D - T - 1);
  g.box(A + T, FLOOR2 - 1, C + T, B - T, FLOOR2, D - T, PAL.oakStep);

  // Second story half-timbered plaster walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + T, plasterBand);
  g.box(A, FLOOR2 + 1, D - T, B, PLATE, D, plasterBand);
  g.box(A, FLOOR2 + 1, C, A + T, PLATE, D, plasterBand);
  g.box(B - T, FLOOR2 + 1, C, B, PLATE, D, plasterBand);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE + 8, D - T - 1);

  // Half-timber posts & copper eave cornice trim
  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE + 1, C + 2, PAL.oakDark);
  g.box(A - 1, PLATE - 1, D - 2, B + 1, PLATE + 1, D + 1, PAL.oakDark);
  g.box(A - 1, PLATE - 1, C - 1, A + 2, PLATE + 1, D + 1, PAL.oakDark);
  g.box(B - 2, PLATE - 1, C - 1, B + 1, PLATE + 1, D + 1, PAL.oakDark);
  g.box(A - 1, FLOOR2 + 1, D, B + 1, FLOOR2 + 2, D + 1, PAL.copperWarm);
  for (let gx = A; gx <= B; gx += 18) {
    g.box(gx - 1, FLOOR2 + 1, C - 1, gx + 1, PLATE, C + 1, PAL.oakMid);
    g.box(gx - 1, FLOOR2 + 1, D - 1, gx + 1, PLATE, D + 1, PAL.oakMid);
  }
  for (let gz = C; gz <= D; gz += 16) {
    g.box(A - 1, FLOOR2 + 1, gz - 1, A + 1, PLATE, gz + 1, PAL.oakMid);
    g.box(B - 1, FLOOR2 + 1, gz - 1, B + 1, PLATE, gz + 1, PAL.oakMid);
  }

  // =========================================================================
  // 3. CONTINUOUS WALKABLE OAK STAIRCASE (1F -> 2F, HEADROOM >= 2.0M)
  // =========================================================================
  // Runs South-to-North along East interior wall: gx = B - 16 .. B - 4 (1.20m wide)
  // 17 steps: each step rises 2 voxels (0.20m) with tread depth 3 voxels (0.30m)
  // Start gz = 81 (South lower landing at gz = 82..94), top step ends at gz = 31 (North upper landing at gz = 20..30)
  const STAIR_X0 = B - 16; // 96
  const STAIR_X1 = B - 4; // 108
  const STAIR_START_Z = 81;
  // Carve generous stairwell opening through Floor 2 slab (guaranteed >= 2.6m headroom over every step)
  g.clearBox(STAIR_X0 - 1, FLOOR2 - 1, 31, STAIR_X1, PLATE - 2, STAIR_START_Z + 4);
  for (let s = 0; s < 17; s++) {
    const stepTopY = 2 + s * 2; // 2, 4, 6, ..., 34 (flush with Floor 2 deck at y = 34)
    const zHi = STAIR_START_Z - s * 3;
    const zLo = zHi - 2;
    g.box(STAIR_X0, 1, zLo, STAIR_X1, stepTopY, zHi, PAL.oakStep);
  }
  // Low protective timber guardrail along West edge of upper stairwell opening (not blocking landing!)
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 33, STAIR_X0 - 1, FLOOR2 + 9, STAIR_START_Z + 4, PAL.oakDark);

  // =========================================================================
  // 4. VERDIGRIS COPPER GABLE ROOF, OBSERVATION DOME & BELL SPIRE
  // =========================================================================
  const ROOF_HALF_X = Math.floor((B - A) / 2) + 4; // 50
  for (let step = 0; step <= ROOF_HALF_X; step++) {
    const ry = PLATE + Math.floor(step * 0.56);
    const xW = A - 4 + step;
    const xE = B + 4 - step;
    if (xW > xE) break;
    const roofCol = step % 4 === 0 ? PAL.verdigrisDark : PAL.verdigrisRoof;
    g.box(xW, ry, C - 4, xW + 2, ry + 2, D + 4, roofCol);
    g.box(xE - 2, ry, C - 4, xE, ry + 2, D + 4, roofCol);
    // North & South gable infill walls
    if (step >= 4 && xW + 2 < xE - 2) {
      g.box(xW + 2, ry, C, xE - 2, ry + 1, C + T, plasterBand);
      g.box(xW + 2, ry, D - T, xE - 2, ry + 1, D, plasterBand);
    }
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_X * 0.56); // 92
  g.box(MID - 1, RIDGE_Y, C - 5, MID + 1, RIDGE_Y + 3, D + 5, PAL.brassGold);

  // Brass axle spindle housing protruding on South gable behind `cogwheel_main_dial`
  g.box(DIAL_VX - 2, DIAL_VY - 2, D - 2, DIAL_VX + 2, DIAL_VY + 2, D + 2, brassMetal);

  // Rooftop Clockwork Observation Dome & Chiming Bronze Bell Spire (centered at MID, gz = 57)
  const DOME_CZ = 57;
  g.box(MID - 9, RIDGE_Y - 2, DOME_CZ - 9, MID + 9, RIDGE_Y + 4, DOME_CZ + 9, PAL.copperWarm);
  g.box(MID - 7, RIDGE_Y + 4, DOME_CZ - 7, MID + 7, RIDGE_Y + 12, DOME_CZ + 7, PAL.verdigrisRoof);
  // Open chiming belfry posts & bronze bell
  g.box(MID - 5, RIDGE_Y + 12, DOME_CZ - 5, MID - 4, RIDGE_Y + 20, DOME_CZ - 4, PAL.oakDark);
  g.box(MID + 4, RIDGE_Y + 12, DOME_CZ - 5, MID + 5, RIDGE_Y + 20, DOME_CZ - 4, PAL.oakDark);
  g.box(MID - 5, RIDGE_Y + 12, DOME_CZ + 4, MID - 4, RIDGE_Y + 20, DOME_CZ + 5, PAL.oakDark);
  g.box(MID + 4, RIDGE_Y + 12, DOME_CZ + 4, MID + 5, RIDGE_Y + 20, DOME_CZ + 5, PAL.oakDark);
  g.box(MID - 2, RIDGE_Y + 14, DOME_CZ - 2, MID + 2, RIDGE_Y + 18, DOME_CZ + 2, brassMetal);
  g.box(MID - 1, RIDGE_Y + 18, DOME_CZ - 1, MID + 1, RIDGE_Y + 20, DOME_CZ + 1, ironMetal);
  // Spire cap & finial
  g.box(MID - 6, RIDGE_Y + 20, DOME_CZ - 6, MID + 6, RIDGE_Y + 22, DOME_CZ + 6, PAL.verdigrisDark);
  g.box(MID - 3, RIDGE_Y + 22, DOME_CZ - 3, MID + 3, RIDGE_Y + 25, DOME_CZ + 3, PAL.verdigrisRoof);
  g.box(MID - 1, RIDGE_Y + 25, DOME_CZ - 1, MID + 1, RIDGE_Y + 29, DOME_CZ + 1, brassMetal);

  // =========================================================================
  // 5. WEST BRASS-SMELTING FURNACE CHIMNEY & EAST EXTERNAL DRIVE-GEAR RELIEF
  // =========================================================================
  // West (-X) brass-smelting precision furnace & hollow vertical through-flue chimney
  g.box(A - 12, 0, 48, A, 28, 66, PAL.furnaceBrick);
  g.box(A - 10, 28, 50, A, 104, 64, PAL.furnaceBrick);
  g.clearBox(A - 7, 3, 53, A - 3, 105, 61); // True hollow vertical flue
  for (const by of [36, 56, 76, 94]) {
    g.box(A - 11, by, 49, A, by + 1, 65, ironMetal);
  }
  g.box(A - 11, 103, 49, A + 1, 106, 65, PAL.plinthStone);
  g.clearBox(A - 7, 103, 53, A - 3, 107, 61);

  // East (+X) external interlocking bronze drive-gear relief & winding crank housing
  g.box(B, 14, 52, B + 4, 28, 66, PAL.copperWarm);
  g.box(B + 1, 16, 54, B + 5, 26, 64, brassMetal);
  g.box(B, 28, 56, B + 3, 46, 62, ironMetal);

  // =========================================================================
  // 6. TRUE HOLLOWED UNOBSTRUCTED ENTRANCES & FOUR-SIDED WINDOWS
  // =========================================================================
  // Main South Street Portal (1.60m wide x 2.40m tall, zero glass, zero obstruction)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2); // 58
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 73
  g.clearBox(doorX0, 2, D - 6, doorX1, 1 + DOOR_H_CELLS, D + 6);
  g.box(doorX0 - 2, 1, D - 2, doorX0 - 1, 2 + DOOR_H_CELLS, D + 2, PAL.oakDark);
  g.box(doorX1 + 1, 1, D - 2, doorX1 + 2, 2 + DOOR_H_CELLS, D + 2, PAL.oakDark);
  g.box(doorX0 - 3, 2 + DOOR_H_CELLS, D - 2, doorX1 + 3, 5 + DOOR_H_CELLS, D + 3, PAL.copperWarm);
  // Timetable & repair rate plaque beside main entrance (matched to text port)
  g.box(DOOR_CX - 17, 11, D, DOOR_CX - 11, 17, D + 2, PAL.oakMid);

  // Rear North Service Doorway (1.40m wide x 2.30m tall, zero glass, zero obstruction)
  const rearX0 = DOOR_CX - Math.floor(REAR_DOOR_W_CELLS / 2); // 59
  const rearX1 = rearX0 + REAR_DOOR_W_CELLS - 1; // 72
  g.clearBox(rearX0, 2, C - 6, rearX1, 1 + REAR_DOOR_H_CELLS, C + 6);
  g.box(rearX0 - 2, 1, C - 2, rearX0 - 1, 2 + REAR_DOOR_H_CELLS, C + 2, PAL.oakDark);
  g.box(rearX1 + 1, 1, C - 2, rearX1 + 2, 2 + REAR_DOOR_H_CELLS, C + 2, PAL.oakDark);
  g.box(rearX0 - 3, 2 + REAR_DOOR_H_CELLS, C - 2, rearX1 + 3, 5 + REAR_DOOR_H_CELLS, C + 2, PAL.copperWarm);

  // Four-sided deep-recessed copper-and-oak windows (strictly away from doorways)
  // South street facade (1F display bays + 2F flanking windows)
  carveWindowNS(g, 38, 11, 23, D, 6, PAL.oakDark, PAL.copperWarm);
  carveWindowNS(g, 92, 11, 23, D, 6, PAL.oakDark, PAL.copperWarm);
  carveWindowNS(g, 38, 42, 54, D, 5, PAL.oakDark, PAL.brassGold);
  carveWindowNS(g, 92, 42, 54, D, 5, PAL.oakDark, PAL.brassGold);

  // North rear facade (1F & 2F)
  carveWindowNS(g, 38, 11, 23, C, 5, PAL.oakDark, PAL.copperWarm);
  carveWindowNS(g, 92, 11, 23, C, 5, PAL.oakDark, PAL.copperWarm);
  carveWindowNS(g, 38, 42, 54, C, 5, PAL.oakDark, PAL.brassGold);
  carveWindowNS(g, 66, 42, 54, C, 5, PAL.oakDark, PAL.brassGold);

  // West facade (2F flanking smelting chimney)
  carveWindowEW(g, A, 42, 54, 34, 5, PAL.oakDark, PAL.brassGold);
  carveWindowEW(g, A, 42, 54, 80, 5, PAL.oakDark, PAL.brassGold);

  // East facade (2F flanking external drive gears)
  carveWindowEW(g, B, 42, 54, 34, 5, PAL.oakDark, PAL.brassGold);
  carveWindowEW(g, B, 42, 54, 80, 5, PAL.oakDark, PAL.brassGold);

  // =========================================================================
  // 7. COMPLIANT GLASS PANES & CLOTH PARTS
  // =========================================================================
  const glassPanes = Object.freeze([
    // South facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(17), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe3c284, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(92), toLocalY(17), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe3c284, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(48), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(92), toLocalY(48), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    // North facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(17), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(92), toLocalY(17), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(66), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    // West facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(48), toLocalZ(34)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(48), toLocalZ(80)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    // East facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(48), toLocalZ(34)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(48), toLocalZ(80)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
  ]);

  // Teal-and-brass horology shop awnings flanking the South display bays
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(38), toLocalY(28), toLocalZ(D + 2)]),
      size: Object.freeze([1.65, 0.90]),
      rotation: Object.freeze([-0.38, 0, 0]),
      pin: 'top',
      tint: PAL.tealAwning,
      amplitude: 0.08,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(92), toLocalY(28), toLocalZ(D + 2)]),
      size: Object.freeze([1.65, 0.90]),
      rotation: Object.freeze([-0.38, 0, 0]),
      pin: 'top',
      tint: PAL.tealAwning,
      amplitude: 0.08,
      phase: 1.5,
    }),
  ]);

  const dialGrid = buildCogwheelMainDialGrid();
  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(dialGrid, DIAL_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable rotating `cogwheel_main_dial` child mesh with real buffers
  const dialHandle = buildCraftAssetHandle(DIAL_NODE, dialGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = DIAL_PIVOT_WORLD;
  // Translate dial buffer vertices to world position so combined buffer minY stays >= 0
  for (const buf of dialHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const dialGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: DIAL_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(),
    buffers: dialHandle.object3D.buffers,
    bounds: dialHandle.bounds,
    children: dialHandle.object3D.children ?? [],
    userData: {
      kineticNode: DIAL_NODE,
      pivot: DIAL_PIVOT_WORLD,
    },
    updateMatrix() {},
  };

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(dialGroup);

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  if (typeof handle.dispose === 'function' && typeof dialHandle.dispose === 'function') {
    const baseDispose = handle.dispose.bind(handle);
    handle.dispose = () => {
      dialHandle.dispose();
      baseDispose();
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;
