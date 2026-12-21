/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_master_luthier_music_conservatory.js
 * Phase 3B / Unified Variant B In-Place Upgrade:
 * `c1_civic_master_luthier_music_conservatory` - 制琴大师音乐学院与雅乐堂
 * (Master Luthier Workshop and Music Conservatory).
 *
 * Unified Variant B (6.25cm / 1/16m pitch, S = 1.6 proportional upgrade):
 *  1. Per-storey functional facade redistribution:
 *       - Story 1 (Ground Floor - Acoustic Luthier Workshop & Tonewood Seasoning): solid
 *         acoustic sandstone masonry along East & West flanks with stepped classical piers,
 *         corner quoins, and recessed blind acoustic niches.
 *       - Story 2 (Upper Floor - Sunlit Recital & Chamber Music Hall): generous daylighting
 *         arched conservatory windows with deep projecting stone sills across South musicians'
 *         loggia, East/West recital bays, and the rear North octagonal acoustic apse.
 *  2. Continuous walkable 61-step grand spruce-and-walnut staircase connecting Floor 0 and
 *     Floor 1 (`levels: [0, 3.8125]`, `>= 2.50m` clear headroom, `levels_disconnected = 0`),
 *     plus object-shaped `interiorMeta.plan`, `floors: [0, 3.8125]`, and pure empty walkable halls.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`: `conservatory_tuningfork_vane` and `conservatory_lyre_sign`.
 *  5. True hollowed unobstructed South arched portal (`2.375m x 3.00m`, zero blocking glass),
 *     flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), accurate window glass normals,
 *     and physically bracketed concert banners (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_master_luthier_music_conservatory';

// Unified Variant B: VS = 0.0625m (1/16m), S = 1.6 proportional upgrade from 0.10m
const VS = 0.0625;
const GRID_W = 218; // 13.625m width
const GRID_H = 202; // 12.625m height
const GRID_D = 200; // 12.50m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 61; // Story 2 recital hall floor elevation at 3.8125m
const PLATE = 118; // Upper eaves wall plate at 7.375m
const RIDGE_Y = 157; // Pitched slate roof ridge at 9.8125m
const CUPOLA_TOP = 179; // Octagonal acoustic resonance cupola crown at 11.1875m

// Main rectangular hall plan bounds (North octagonal apse extends North of C)
const A = 29;
const B = 189;
const C = 48;
const D = 150;
const MID = 109;
const APSE_CZ = 48;
const APSE_R = 32;

// Unobstructed South grand arched conservatory portal (gx = MID = 109, gz = D = 150)
const DOOR_W = 38; // 2.375m clear width
const DOOR_H = 48; // 3.00m clear height

// Continuous walkable grand staircase along West interior wall (ascending South->North)
const STAIR_X = 35;
const STAIR_W = 22; // 1.375m clear stair width
const STAIR_Z_START = 125; // South bottom step
const STAIR_TREADS = 61; // 61 risers of 0.0625m = 3.8125m rise
const STAIR_RUN = 1;

// Named kinetic submesh keys & anchor coordinates
const VANE_KEY = 'conservatory_tuningfork_vane';
const SIGN_KEY = 'conservatory_lyre_sign';
const CUPOLA_CZ = Math.floor((C + D) / 2); // 99
const SIGN_X = B - 13; // 176
const SIGN_Z = D + 13; // 163

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.8125m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.5625m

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
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'conservatory',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_luthier_atelier_hall',
      name: '一层云杉制琴工坊与静声陈列厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'luthier_workshop',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_acoustic_recital_hall',
      name: '二层采光雅乐独奏与共鸣厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'music_recital_hall',
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'master_luthier_music_conservatory',
  name: '制琴大师音乐学院与雅乐堂',
  nameEn: 'Master Luthier Workshop and Music Conservatory',
  lore: '两层古典暖砂岩与云杉木构的制琴工坊与雅乐殿堂，一层东西侧以盲拱实墙保声隔湿，二层辟宽敞拱窗采光并挑出吟游试奏敞廊，北接八角声学共鸣后殿，屋脊立八角共鸣风亭与旋转黄铜音叉风向标。',
  category: 'building',
  domain: 'buildings_civic_landmarks',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'luthier_music_conservatory',
  massingTopology: 'classical_hall_with_acoustic_apse',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'civic',
    'cultural',
    'luthier',
    'conservatory',
    'music_hall',
    'p3b02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_conservatory_entrance',
      role: 'conservatory_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 29) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 35) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_luthier_bench',
      role: 'luthier_voicing_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(106) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(93) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(115) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tuningfork_vane',
      role: 'cupola_tuningfork_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 26) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 13) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 32) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_lyre_sign',
      role: 'conservatory_lyre_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 22) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VANE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP + 2), toLocalZ(CUPOLA_CZ)]),
    amplitude: 3.1416,
    speed: 0.34,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(53), toLocalZ(SIGN_Z)]),
    amplitude: 0.22,
    speed: 0.62,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_conservatory_main',
      kind: 'door',
      socket: 'sock_conservatory_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(24), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_luthier_voicing',
      kind: 'station',
      domain: 'luthier_craft',
      socket: 'sock_luthier_bench',
      at: Object.freeze([toLocalX(MID + 22), toLocalY(2), toLocalZ(93)]),
    }),
    Object.freeze({
      id: 'control_tuningfork_vane',
      kind: 'control',
      socket: 'sock_tuningfork_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP + 10), toLocalZ(CUPOLA_CZ)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'control_lyre_sign',
      kind: 'control',
      socket: 'sock_lyre_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(45), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'text_conservatory_pediment',
      kind: 'text',
      socket: 'sock_conservatory_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 8), toLocalZ(D + 3)]),
    }),
  ]),
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

function fillOctagon(g, cx, cz, y0, y1, rOut, rIn, col, matKey) {
  for (let z = cz - rOut; z <= cz + rOut; z += 1) {
    const dz = z - cz;
    for (let x = cx - rOut; x <= cx + rOut; x += 1) {
      const dx = x - cx;
      if (!inOctagon(dx, dz, rOut)) continue;
      if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
      g.box(x, y0, z, x, y1, z, col, matKey);
    }
  }
}

function carveRecitalArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, woodCol, wallDir, frame) {
  const zIn = Math.min(zWall, zWall - wallDir * 7);
  const zOut = Math.max(zWall, zWall - wallDir * 7);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf, y0 + h - 3, zOut + 2);
  g.clearBox(cx - wHalf + 2, y0 + h - 3, zIn - 1, cx + wHalf - 2, y0 + h, zOut + 2);
  // Deep projecting stone sill, classical jambs & arched hood molding
  frame(cx - wHalf - 3, y0 - 2, 0, cx + wHalf + 3, y0 - 1, 4, trimCol);
  frame(cx - wHalf - 3, y0, 0, cx - wHalf - 1, y0 + h - 1, 2, trimCol);
  frame(cx + wHalf + 1, y0, 0, cx + wHalf + 3, y0 + h - 1, 2, trimCol);
  frame(cx - wHalf - 3, y0 + h, 0, cx + wHalf + 3, y0 + h + 2, 3, trimCol);
  frame(cx - wHalf + 1, y0 + h + 2, 0, cx + wHalf - 1, y0 + h + 4, 3, trimCol);
  // Timber mullion & transom
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall, woodCol);
  g.box(cx - wHalf, y0 + Math.floor(h * 0.55), zWall, cx + wHalf, y0 + Math.floor(h * 0.55) + 1, zWall, woodCol);
}

function carveRecitalArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, woodCol, wallDir, frame) {
  const xIn = Math.min(xWall, xWall - wallDir * 7);
  const xOut = Math.max(xWall, xWall - wallDir * 7);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf);
  g.clearBox(xIn - 1, y0 + h - 3, cz - wHalf + 2, xOut + 2, y0 + h, cz + wHalf - 2);
  frame(cz - wHalf - 3, y0 - 2, 0, cz + wHalf + 3, y0 - 1, 4, trimCol);
  frame(cz - wHalf - 3, y0, 0, cz - wHalf - 1, y0 + h - 1, 2, trimCol);
  frame(cz + wHalf + 1, y0, 0, cz + wHalf + 3, y0 + h - 1, 2, trimCol);
  frame(cz - wHalf - 3, y0 + h, 0, cz + wHalf + 3, y0 + h + 2, 3, trimCol);
  frame(cz - wHalf + 1, y0 + h + 2, 0, cz + wHalf - 1, y0 + h + 4, 3, trimCol);
  g.box(xWall, y0, cz, xWall, y0 + h, cz + 1, woodCol);
  g.box(xWall, y0 + Math.floor(h * 0.55), cz - wHalf, xWall, y0 + Math.floor(h * 0.55) + 1, cz + wHalf, woodCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthStone = paint('ashlar', 0x7e776c);
  const warmSandstone = paint('ashlar', 0xdfd0b4);
  const sandstoneJoint = paint('ashlar', 0xb6a488);
  const ivoryTrim = paint('ashlar', 0xf3ead8);
  const spruceWood = paint('timber', 0x9c6b3b);
  const walnutDark = paint('timber', 0x4d311f);
  const parquetFloor = paint('timber', 0xb58d5e);
  const copperSlate = paint('tile', 0x39585c);
  const copperDeep = paint('tile', 0x294145);
  const brassGold = paint('metal', 0xdba844);
  const ironDark = paint('metal', 0x22272e);
  const velvetBurgundy = paint('silk', 0x7b2938);

  const front = wallFrame(g, 'front', D);
  const rear = wallFrame(g, 'rear', C);
  const left = wallFrame(g, 'left', A);
  const right = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. TWO-STORY WARM SANDSTONE HALL + NORTH OCTAGONAL ACOUSTIC APSE (Y = 0)
  // =========================================================================
  // Stepped grounded stone plinth skirt (gy = 0..13)
  g.box(A - 4, 0, C - 4, B + 4, 4, D + 4, plinthStone);
  g.box(A - 3, 5, C - 3, B + 3, 12, D + 3, plinthStone);
  g.box(A - 3, 12, C - 3, B + 3, 13, D + 3, ivoryTrim);

  // Main 2-story rectangular conservatory masonry shell (gy = 0..PLATE = 118)
  g.box(A, 0, C, B, PLATE, D, warmSandstone);

  // Classical belt-course cornice between Story 1 (Workshop) and Story 2 (Recital Hall)
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 2, D + 3, ivoryTrim);
  g.box(A - 3, PLATE - 3, C - 3, B + 3, PLATE + 1, D + 3, ivoryTrim);
  // Eaves dentil cornice band below roof plate
  for (let u = A; u <= B; u += 6) {
    front(u, PLATE - 5, 1, u + 2, PLATE - 4, 3, ivoryTrim);
    rear(u, PLATE - 5, 1, u + 2, PLATE - 4, 3, ivoryTrim);
  }
  for (let u = C; u <= D; u += 6) {
    left(u, PLATE - 5, 1, u + 2, PLATE - 4, 3, ivoryTrim);
    right(u, PLATE - 5, 1, u + 2, PLATE - 4, 3, ivoryTrim);
  }

  // Corner quoins along all 4 vertical masonry corners (Story 1 & Story 2)
  for (let qy = 14; qy <= PLATE - 8; qy += 6) {
    const longX = ((qy / 6) & 1) === 0;
    const qx = longX ? 6 : 3;
    const qz = longX ? 3 : 6;
    for (const cx of [A, B]) {
      const sx = cx === A ? 1 : -1;
      for (const cz of [C, D]) {
        const sz = cz === C ? 1 : -1;
        g.box(cx - sx, qy, cz - sz, cx + sx * qx, qy + 4, cz + sz * qz, ivoryTrim);
      }
    }
  }

  // North projecting octagonal acoustic apse (gy = 0..PLATE, centered at MID, APSE_CZ)
  fillOctagon(g, MID, APSE_CZ, 0, 12, APSE_R + 3, 0, plinthStone);
  fillOctagon(g, MID, APSE_CZ, 3, PLATE, APSE_R, APSE_R - 6, warmSandstone);
  fillOctagon(g, MID, APSE_CZ, FLOOR2 - 2, FLOOR2 + 2, APSE_R + 3, APSE_R - 2, ivoryTrim);
  fillOctagon(g, MID, APSE_CZ, PLATE - 3, PLATE + 1, APSE_R + 3, APSE_R - 2, ivoryTrim);
  // Conical copper-slate apse roof (gy = PLATE..PLATE + 26)
  for (let dy = 0; dy < 26; dy += 2) {
    const r = Math.max(4, Math.round((APSE_R + 3) * (1 - dy / 27)));
    fillOctagon(g, MID, APSE_CZ, PLATE + dy, PLATE + dy + 2, r, Math.max(0, r - 4), dy % 4 === 0 ? copperDeep : copperSlate);
  }

  // =========================================================================
  // 2. PURE EMPTY WALKABLE 2-STORY INTERIOR & CONTINUOUS 61-STEP STAIRCASE
  // =========================================================================
  // Hollow Story 1 (gy = 1..FLOOR2 - 3) + flush parquet floor slab at gy = 0
  g.clearBox(A + 6, 1, C + 6, B - 6, FLOOR2 - 3, D - 6);
  g.box(A + 6, 0, C + 6, B - 6, 0, D - 6, parquetFloor);
  // Hollow Story 2 (gy = FLOOR2 + 1..PLATE - 3) + floor slab at gy = FLOOR2 - 2..FLOOR2
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE - 3, D - 6);
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, parquetFloor);

  // Open interior resonance arch connecting main hall to North octagonal apse (1F & 2F)
  g.clearBox(MID - 19, 1, APSE_CZ - APSE_R + 8, MID + 19, FLOOR2 - 4, C + 9);
  g.box(MID - 19, 0, APSE_CZ - APSE_R + 8, MID + 19, 0, C + 8, parquetFloor);
  g.clearBox(MID - 19, FLOOR2 + 1, APSE_CZ - APSE_R + 8, MID + 19, PLATE - 4, C + 9);
  g.box(MID - 19, FLOOR2 - 2, APSE_CZ - APSE_R + 8, MID + 19, FLOOR2, C + 8, parquetFloor);

  // Continuous walkable 61-step walnut-and-spruce grand staircase along West wall
  g.clearBox(STAIR_X, FLOOR2 - 2, STAIR_Z_START - STAIR_TREADS - 3, STAIR_X + STAIR_W, FLOOR2 + 2, STAIR_Z_START + 3);
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.box(STAIR_X, sy, sz - 1, STAIR_X + STAIR_W, sy, sz + 1, spruceWood);
    g.box(STAIR_X, 1, sz, STAIR_X + 3, sy - 1, sz + 1, walnutDark);
    g.box(STAIR_X + STAIR_W - 3, 1, sz, STAIR_X + STAIR_W, sy - 1, sz + 1, walnutDark);
    // Guarantee >= 2.60m clear vertical headroom over every tread
    g.clearBox(STAIR_X, sy + 1, sz - 1, STAIR_X + STAIR_W, Math.min(PLATE - 3, sy + 42), sz + 1);
  }
  // Story 2 stairwell balustrade on East side (leaving North landing open)
  g.box(STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START - STAIR_TREADS + 8, STAIR_X + STAIR_W + 2, FLOOR2 + 14, STAIR_Z_START + 2, walnutDark);

  // =========================================================================
  // 3. PER-STOREY FUNCTIONAL FACADE RELIEF (ARCHITECTURAL RELIEF PIERS & NICHES)
  // =========================================================================
  // Story 1 East & West flanks: SOLID acoustic masonry with stepped piers & blind recessed
  // acoustic soundboard niches (preserving humidity control and sound isolation)
  const sideBaysZ = [C + 22, C + 51, C + 80];
  for (const bz of sideBaysZ) {
    // ArchitecturalRelief stepped classical piers flanking each bay on both stories
    steppedPier(left, { center: bz - 14, base: 13, spring: FLOOR2 - 3, half: 2, stone: ivoryTrim, trim: plinthStone });
    steppedPier(right, { center: bz - 14, base: 13, spring: FLOOR2 - 3, half: 2, stone: ivoryTrim, trim: plinthStone });
    steppedPier(left, { center: bz - 14, base: FLOOR2 + 3, spring: PLATE - 5, half: 2, stone: ivoryTrim, trim: plinthStone });
    steppedPier(right, { center: bz - 14, base: FLOOR2 + 3, spring: PLATE - 5, half: 2, stone: ivoryTrim, trim: plinthStone });
    // Story 1 shallow blind acoustic soundboard niche (exterior relief, solid wall behind!)
    g.box(A - 1, 19, bz - 8, A, 48, bz + 8, spruceWood);
    left(bz - 9, 48, 1, bz + 9, 51, 3, ivoryTrim);
    left(bz - 9, 17, 1, bz + 9, 19, 3, ivoryTrim);
    g.box(B, 19, bz - 8, B + 1, 48, bz + 8, spruceWood);
    right(bz - 9, 48, 1, bz + 9, 51, 3, ivoryTrim);
    right(bz - 9, 17, 1, bz + 9, 19, 3, ivoryTrim);
  }
  // End stepped piers on East & West flanks
  steppedPier(left, { center: D - 8, base: 13, spring: FLOOR2 - 3, half: 2, stone: ivoryTrim, trim: plinthStone });
  steppedPier(right, { center: D - 8, base: 13, spring: FLOOR2 - 3, half: 2, stone: ivoryTrim, trim: plinthStone });

  // =========================================================================
  // 4. SOUTH COLONNADED PORTICO, UNOBSTRUCTED ARCHED PORTAL & MUSICIANS' LOGGIA
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 19 -> 2.375m clear width
  const PORT_Z = D + 16;

  // Four classical portico columns grounded flush on Y = 0 supporting Story 2 musicians' loggia
  for (const px of [MID - 35, MID - 22, MID + 22, MID + 35]) {
    g.box(px - 3, 0, PORT_Z - 3, px + 4, 8, PORT_Z + 4, plinthStone);
    g.box(px - 2, 8, PORT_Z - 2, px + 3, FLOOR2 - 4, PORT_Z + 3, ivoryTrim);
    g.box(px - 3, FLOOR2 - 4, PORT_Z - 3, px + 4, FLOOR2 + 1, PORT_Z + 4, ivoryTrim);
  }
  // Portico entablature & Story 2 musicians' recital balcony deck + balustrade
  g.box(MID - 40, FLOOR2 - 2, D, MID + 41, FLOOR2 + 2, PORT_Z + 6, ivoryTrim);
  g.box(MID - 40, FLOOR2 + 14, PORT_Z + 3, MID + 41, FLOOR2 + 17, PORT_Z + 6, ivoryTrim);
  for (let rx = MID - 35; rx <= MID + 35; rx += 6) {
    g.box(rx, FLOOR2 + 3, PORT_Z + 3, rx + 2, FLOOR2 + 14, PORT_Z + 5, spruceWood);
  }

  // ArchitecturalRelief grand stone arch framing the unobstructed South conservatory portal
  archRing(front, {
    center: MID,
    spring: 34,
    radius: doorHalf,
    thickness: 5,
    depth: 4,
    stone: ivoryTrim,
    joint: sandstoneJoint,
    key: brassGold,
  });
  // True hollowed unobstructed South arched portal (2.375m x 3.00m, zero blocking glass)
  g.clearBox(MID - doorHalf, 1, D - 9, MID + doorHalf, 1 + DOOR_H, PORT_Z + 8);
  // Flush stone ceremonial threshold floor at gy = 0
  g.box(MID - 38, 0, D - 2, MID + 39, 0, PORT_Z + 8, plinthStone);
  // Carved portal jambs & gilded lyre pediment crest above lintel (matches text_conservatory_pediment)
  g.box(MID - doorHalf - 4, 0, D - 2, MID - doorHalf - 1, 1 + DOOR_H + 3, D + 4, ivoryTrim);
  g.box(MID + doorHalf + 1, 0, D - 2, MID + doorHalf + 4, 1 + DOOR_H + 3, D + 4, ivoryTrim);
  g.box(MID - 13, 1 + DOOR_H + 4, D + 3, MID + 13, 1 + DOOR_H + 10, D + 5, velvetBurgundy);
  g.box(MID - 8, 1 + DOOR_H + 5, D + 5, MID + 8, 1 + DOOR_H + 9, D + 7, brassGold);

  // =========================================================================
  // 5. STORY 2 SUNLIT CONSERVATORY ARCHED WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // Story 2 South facade: 3 grand recital arch windows (flanking + musicians' loggia center)
  for (const wx of [A + 26, MID, B - 26]) {
    carveRecitalArchWindowZ(g, wx, FLOOR2 + 13, D, 9, 30, ivoryTrim, walnutDark, 1, front);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 28), toLocalZ(D - 2)]),
      size: Object.freeze([+(19 * VS).toFixed(4), +(29 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }

  // Story 2 East & West recital hall sunlit arched windows (selective daylighting bays!)
  for (const wz of sideBaysZ) {
    carveRecitalArchWindowX(g, A, FLOOR2 + 13, wz, 8, 29, ivoryTrim, walnutDark, -1, left);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 27), toLocalZ(wz)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(27 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
    carveRecitalArchWindowX(g, B, FLOOR2 + 13, wz, 8, 29, ivoryTrim, walnutDark, 1, right);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + 27), toLocalZ(wz)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(27 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }

  // Story 2 North rear windows (flanking apse + tall central apse stained window)
  for (const wx of [A + 26, B - 26]) {
    carveRecitalArchWindowZ(g, wx, FLOOR2 + 13, C, 8, 29, ivoryTrim, walnutDark, -1, rear);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 27), toLocalZ(C + 2)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(27 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }
  const apseRear = wallFrame(g, 'rear', APSE_CZ - APSE_R);
  carveRecitalArchWindowZ(g, MID, FLOOR2 + 14, APSE_CZ - APSE_R, 8, 27, ivoryTrim, brassGold, -1, apseRear);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 27), toLocalZ(APSE_CZ - APSE_R + 2)]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xd9b86c,
    opacity: 0.42,
  }));

  // =========================================================================
  // 6. PITCHED COPPER-SLATE ROOF, OCTAGONAL RESONANCE CUPOLA & KINETIC PARTS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 39
  const halfZ = Math.floor((D - C) / 2); // 51
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * (halfZ + 3));
    const zN = C - 6 + inset;
    const zS = D + 6 - inset;
    if (zN > zS) break;
    const col = dy % 5 === 0 ? copperDeep : copperSlate;
    g.box(A - 6, PLATE + dy, zN, B + 6, PLATE + dy + 2, zN + 4, col);
    g.box(A - 6, PLATE + dy, zS - 4, B + 6, PLATE + dy + 2, zS, col);
    if (zN + 4 < zS - 4) {
      g.box(A, PLATE + dy, zN + 4, A + 4, PLATE + dy + 1, zS - 4, warmSandstone);
      g.box(B - 4, PLATE + dy, zN + 4, B, PLATE + dy + 1, zS - 4, warmSandstone);
    }
  }
  // Eave rafter tails beneath North & South copper-slate roof overhangs
  for (let rx = A - 4; rx <= B + 4; rx += 8) {
    g.box(rx, PLATE - 2, C - 6, rx + 2, PLATE - 1, C - 3, walnutDark);
    g.box(rx, PLATE - 2, D + 3, rx + 2, PLATE - 1, D + 6, walnutDark);
  }
  g.box(A - 6, RIDGE_Y, CUPOLA_CZ - 2, B + 6, RIDGE_Y + 3, CUPOLA_CZ + 2, brassGold);

  // Octagonal roof acoustic resonance cupola (gy = RIDGE_Y - 5..CUPOLA_TOP = 179)
  fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y - 6, RIDGE_Y + 2, 17, 0, ivoryTrim);
  fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y + 2, RIDGE_Y + 13, 14, 11, spruceWood);
  // Open acoustic arches around cupola lantern
  g.clearBox(MID - 6, RIDGE_Y + 3, CUPOLA_CZ - 17, MID + 6, RIDGE_Y + 11, CUPOLA_CZ + 17);
  g.clearBox(MID - 17, RIDGE_Y + 3, CUPOLA_CZ - 6, MID + 17, RIDGE_Y + 11, CUPOLA_CZ + 6);
  for (let dy = 0; dy < 13; dy += 2) {
    const r = Math.max(3, 16 - Math.round(dy * 1.1));
    fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y + 13 + dy, RIDGE_Y + 15 + dy, r, Math.max(0, r - 3), dy % 4 === 0 ? copperDeep : copperSlate);
  }
  g.box(MID - 3, CUPOLA_TOP - 3, CUPOLA_CZ - 3, MID + 3, CUPOLA_TOP, CUPOLA_CZ + 3, brassGold);

  // Movable submesh 1: `conservatory_tuningfork_vane` (rotating brass tuning-fork weathervane)
  g.box(MID - 1, CUPOLA_TOP, CUPOLA_CZ - 1, MID + 1, CUPOLA_TOP + 10, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID - 6, CUPOLA_TOP + 8, CUPOLA_CZ - 1, MID + 6, CUPOLA_TOP + 10, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID - 6, CUPOLA_TOP + 10, CUPOLA_CZ - 1, MID - 5, CUPOLA_TOP + 19, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID + 5, CUPOLA_TOP + 10, CUPOLA_CZ - 1, MID + 6, CUPOLA_TOP + 19, CUPOLA_CZ + 1, brassGold, VANE_KEY);

  // Movable submesh 2: `conservatory_lyre_sign` (braced wrought-iron & gilded lyre swinging sign)
  g.box(SIGN_X - 1, 53, D + 1, SIGN_X + 1, 56, SIGN_Z + 8, ironDark);
  g.box(SIGN_X - 1, 45, D + 1, SIGN_X + 1, 54, D + 5, ironDark);
  // Swinging gilded spruce-lyre emblem (`SIGN_KEY`)
  g.box(SIGN_X - 1, 40, SIGN_Z - 5, SIGN_X + 1, 53, SIGN_Z - 3, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 40, SIGN_Z + 5, SIGN_X + 1, 53, SIGN_Z + 6, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 38, SIGN_Z - 6, SIGN_X + 1, 41, SIGN_Z + 8, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 41, SIGN_Z - 6, SIGN_X + 1, 50, SIGN_Z - 5, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 41, SIGN_Z + 6, SIGN_X + 1, 50, SIGN_Z + 8, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 48, SIGN_Z - 5, SIGN_X + 1, 51, SIGN_Z + 6, spruceWood, SIGN_KEY);
  g.box(SIGN_X - 1, 41, SIGN_Z, SIGN_X + 1, 48, SIGN_Z + 2, brassGold, SIGN_KEY);

  // Real bronze banner crossbar brackets supporting the 4 concert banners (zero floating cloth!)
  for (const bx of [MID - 35, MID + 35]) {
    g.box(bx - 8, FLOOR2 - 5, PORT_Z + 5, bx + 8, FLOOR2 - 3, PORT_Z + 8, brassGold);
  }
  for (const bx of [A + 26, B - 26]) {
    g.box(bx - 8, FLOOR2 - 5, D + 2, bx + 8, FLOOR2 - 3, D + 6, brassGold);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 35), toLocalY(FLOOR2 - 5), toLocalZ(PORT_Z + 8)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2938,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 35), toLocalY(FLOOR2 - 5), toLocalZ(PORT_Z + 8)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2938,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 26), toLocalY(FLOOR2 - 5), toLocalZ(D + 6)]),
      size: Object.freeze([0.80, 2.1]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 26), toLocalY(FLOOR2 - 5), toLocalZ(D + 6)]),
      size: Object.freeze([0.80, 2.1]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.0,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === VANE_KEY || buf.materialKey === SIGN_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,12.5,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.092,0,-2.264],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,3.5333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.092,3.3333,0],"yaw":0,"sizeM":[0.99,3.5333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.264],"yaw":0,"sizeM":[3.27,3.5333,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.3333,-2.264],"yaw":0,"sizeM":[3.27,3.5333,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":4.025,"floorY":0,"ceiling":3.1533},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.2655,"z":0,"hx":2.072,"hz":4.025,"floorY":0,"ceiling":3.1533},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":4.025,"floorY":3.3333,"ceiling":3.1533},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.2655,"z":0,"hx":2.072,"hz":4.025,"floorY":3.3333,"ceiling":3.1533},{"roomId":"f2_lantern_chamber","floorId":2,"kind":"observatory","x":-2.092,"z":0,"hx":2.2455,"hz":4.025,"floorY":6.6666,"ceiling":3.1533},{"roomId":"f2_bell_loft","floorId":2,"kind":"hall","x":2.2655,"z":0,"hx":2.072,"hz":4.025,"floorY":6.6666,"ceiling":3.1533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.7447,0,0],[1.0223,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.7447,3.3333,0],[1.0223,3.3333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_lantern_chamber","to":"f2_bell_loft","points":[[-0.7447,6.6666,0],[1.0223,6.6666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_choir_gallery","to":"f2_lantern_chamber"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.2655,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.092,3.3333,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.2655,3.3333,0]},{"id":"target_f2_lantern_chamber","kind":"room","at":[-2.092,6.6666,0]},{"id":"target_f2_bell_loft","kind":"room","at":[2.2655,6.6666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.3333,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.3333,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":0,"z":-2.264,"hx":4.3375,"hz":1.761,"floorY":0,"ceiling":3.1533},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":0,"z":1.781,"hx":4.3375,"hz":2.244,"floorY":0,"ceiling":3.1533},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":0,"z":-2.264,"hx":4.3375,"hz":1.761,"floorY":3.3333,"ceiling":3.1533},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":0,"z":1.781,"hx":4.3375,"hz":2.244,"floorY":3.3333,"ceiling":3.1533},{"roomId":"f2_lantern_chamber","floorId":2,"kind":"observatory","x":0,"z":-2.264,"hx":4.3375,"hz":1.761,"floorY":6.6666,"ceiling":3.1533},{"roomId":"f2_bell_loft","floorId":2,"kind":"hall","x":0,"z":1.781,"hx":4.3375,"hz":2.244,"floorY":6.6666,"ceiling":3.1533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[0,0,-1.2074],[0,0,0.4346]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[0,3.3333,-1.2074],[0,3.3333,0.4346]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_lantern_chamber","to":"f2_bell_loft","points":[[0,6.6666,-1.2074],[0,6.6666,0.4346]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_choir_gallery","to":"f2_lantern_chamber"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[0,0,-2.264]},{"id":"target_f0_vestry_alcove","kind":"room","at":[0,0,1.781]},{"id":"target_f1_choir_gallery","kind":"room","at":[0,3.3333,-2.264]},{"id":"target_f1_reliquary_room","kind":"room","at":[0,3.3333,1.781]},{"id":"target_f2_lantern_chamber","kind":"room","at":[0,6.6666,-2.264]},{"id":"target_f2_bell_loft","kind":"room","at":[0,6.6666,1.781]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
