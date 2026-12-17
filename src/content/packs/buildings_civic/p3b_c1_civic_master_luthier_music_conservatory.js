/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_master_luthier_music_conservatory.js
 * Phase 3B (Wave P3B02 Seat 1) Reworked Civic Landmark Module:
 * `c1_civic_master_luthier_music_conservatory` - 制琴大师音乐学院与雅乐堂
 * (Master Luthier Workshop and Music Conservatory).
 *
 * Phase 3B Architecture & Batch 3 Review Repairs:
 *  1. Per-storey functional facade redistribution (Batch 3 `per_storey_facade` repair):
 *       - Story 1 (Ground Floor - Acoustic Luthier Workshop & Tonewood Seasoning): solid
 *         acoustic sandstone masonry along East & West flanks with rhythmic stepped pilasters
 *         and recessed blind acoustic niches (eliminating the repetitive ground-floor window
 *         row), preserving workshop humidity control and sound isolation.
 *       - Story 2 (Upper Floor - Sunlit Recital & Chamber Music Hall): generous daylighting
 *         arched conservatory windows selectively placed across South musicians' loggia,
 *         East/West recital bays, and the rear North octagonal acoustic apse.
 *  2. Continuous walkable 38-step grand spruce-and-walnut staircase connecting Floor 0 and
 *     Floor 1 (`levels: [0, 3.8]`, `>= 2.50m` clear headroom, `levels_disconnected = 0`),
 *     plus object-shaped `interiorMeta.plan`, `floors: [0, 3.8]`, and pure empty walkable halls.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `conservatory_tuningfork_vane`: gilded brass tuning-fork rotating weathervane atop
 *         the octagonal roof resonance cupola (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `conservatory_lyre_sign`: wrought-iron & gilded spruce-lyre swinging conservatory
 *         emblem hung on a braced South portico bracket (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  5. True hollowed unobstructed South arched portal (`2.40m x 3.00m`, zero blocking glass),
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

export const entryId = 'c1_civic_master_luthier_music_conservatory';

const VS = 0.10; // 100mm classical civic masonry & acoustic timber craft
const GRID_W = 136; // 13.60m width
const GRID_H = 124; // 12.40m height (2 grand stories + pitched roof + octagonal cupola + vane)
const GRID_D = 124; // 12.40m depth (North acoustic apse + main hall + South colonnaded portico)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 38; // Story 2 recital hall floor elevation at 3.80m
const PLATE = 74; // Upper eaves wall plate at 7.40m (3.60m clear recital hall height)
const RIDGE_Y = 98; // Pitched slate roof ridge at 9.80m
const CUPOLA_TOP = 112; // Octagonal acoustic resonance cupola crown at 11.20m

// Main rectangular hall plan bounds (North octagonal apse extends North of C)
const A = 18;
const B = 118;
const C = 30;
const D = 94;
const MID = 68;
const APSE_CZ = 30;
const APSE_R = 20;

// Unobstructed South grand arched conservatory portal (gx = MID = 68, gz = D = 94)
const DOOR_W = 24; // 2.40m clear width
const DOOR_H = 30; // 3.00m clear height

// Continuous walkable grand staircase along West interior wall (ascending South->North)
const STAIR_X = 22;
const STAIR_W = 14; // 1.40m clear stair width
const STAIR_Z_START = 78; // South bottom step
const STAIR_TREADS = 38; // 38 risers of 0.10m = 3.80m rise
const STAIR_RUN = 1;

// Named kinetic submesh keys & anchor coordinates
const VANE_KEY = 'conservatory_tuningfork_vane';
const SIGN_KEY = 'conservatory_lyre_sign';
const CUPOLA_CZ = Math.floor((C + D) / 2); // 62
const SIGN_X = B - 8; // 110
const SIGN_Z = D + 8; // 102

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.80m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.60m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_luthier_bench',
      role: 'luthier_voicing_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(72) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tuningfork_vane',
      role: 'cupola_tuningfork_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_lyre_sign',
      role: 'conservatory_lyre_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 14) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VANE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP + 1), toLocalZ(CUPOLA_CZ)]),
    amplitude: 3.1416,
    speed: 0.34,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(33), toLocalZ(SIGN_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(15), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_luthier_voicing',
      kind: 'station',
      domain: 'luthier_craft',
      socket: 'sock_luthier_bench',
      at: Object.freeze([toLocalX(MID + 14), toLocalY(1), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'control_tuningfork_vane',
      kind: 'control',
      socket: 'sock_tuningfork_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP + 6), toLocalZ(CUPOLA_CZ)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'control_lyre_sign',
      kind: 'control',
      socket: 'sock_lyre_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(28), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'text_conservatory_pediment',
      kind: 'text',
      socket: 'sock_conservatory_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 5), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeSandstoneCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.92);
  const mid = shadeColorHex(hiHex, 0.97);
  return (_x, y, _z) => {
    const r = y % 6;
    if (r === 0) return seam;
    return Math.floor(y / 6) % 2 === 0 ? hiHex : mid;
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

function fillOctagon(g, cx, cz, y0, y1, rOut, rIn, col, matKey) {
  for (let x = cx - rOut; x <= cx + rOut; x += 1) {
    const dx = x - cx;
    for (let z = cz - rOut; z <= cz + rOut; z += 1) {
      const dz = z - cz;
      if (!inOctagon(dx, dz, rOut)) continue;
      if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
      g.box(x, y0, z, x + 1, y1, z + 1, col, matKey);
    }
  }
}

function carveRecitalArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, woodCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 5);
  const zOut = Math.max(zWall, zWall - wallDir * 5);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  g.clearBox(cx - wHalf + 1, y0 + h - 2, zIn - 1, cx + wHalf, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h - 1, fZ1, trimCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h - 1, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0 + h - 1, fZ0, cx + wHalf + 3, y0 + h + 1, fZ1, trimCol);
  g.box(cx - wHalf, y0 + h + 1, fZ0, cx + wHalf + 1, y0 + h + 3, fZ1, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, woodCol);
  g.box(cx - wHalf, y0 + Math.floor(h * 0.55), zWall, cx + wHalf + 1, y0 + Math.floor(h * 0.55) + 1, zWall + 1, woodCol);
}

function carveRecitalArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, woodCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 5);
  const xOut = Math.max(xWall, xWall - wallDir * 5);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  g.clearBox(xIn - 1, y0 + h - 2, cz - wHalf + 1, xOut + 2, y0 + h, cz + wHalf);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, trimCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h - 1, cz - wHalf, trimCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h - 1, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h - 1, cz - wHalf - 2, fX1, y0 + h + 1, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h + 1, cz - wHalf, fX1, y0 + h + 3, cz + wHalf + 1, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, woodCol);
  g.box(xWall, y0 + Math.floor(h * 0.55), cz - wHalf, xWall + 1, y0 + Math.floor(h * 0.55) + 1, cz + wHalf + 1, woodCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthStone = makeSandstoneCourse(0x746d63, 0x898175);
  const warmSandstone = makeSandstoneCourse(0xd6c5a8, 0xe7d8be);
  const ivoryTrim = paint('ashlar', 0xf3ead8);
  const spruceWood = 0x9c6b3b;
  const walnutDark = 0x4d311f;
  const parquetFloor = 0xb58d5e;
  const copperSlate = 0x39585c;
  const copperDeep = 0x294145;
  const brassGold = paint('metal', 0xdba844);
  const ironDark = 0x22272e;
  const velvetBurgundy = 0x7b2938;

  // =========================================================================
  // 1. TWO-STORY WARM SANDSTONE HALL + NORTH OCTAGONAL ACOUSTIC APSE (Y = 0)
  // =========================================================================
  // Grounded stone plinth skirt (gy = 0..8)
  g.box(A - 2, 0, C - 2, B + 3, 8, D + 3, plinthStone);
  // Main 2-story rectangular conservatory masonry shell (gy = 0..PLATE = 74)
  g.box(A, 0, C, B + 1, PLATE + 1, D + 1, warmSandstone);
  // Classical belt-course cornice between Story 1 (Workshop) and Story 2 (Recital Hall)
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 3, FLOOR2 + 2, D + 3, ivoryTrim);
  g.box(A - 2, PLATE - 2, C - 2, B + 3, PLATE + 1, D + 3, ivoryTrim);

  // North projecting octagonal acoustic apse (gy = 0..PLATE, centered at MID, APSE_CZ)
  fillOctagon(g, MID, APSE_CZ, 0, 8, APSE_R + 2, 0, plinthStone);
  fillOctagon(g, MID, APSE_CZ, 2, PLATE, APSE_R, APSE_R - 4, warmSandstone);
  fillOctagon(g, MID, APSE_CZ, FLOOR2 - 1, FLOOR2 + 2, APSE_R + 2, APSE_R - 1, ivoryTrim);
  fillOctagon(g, MID, APSE_CZ, PLATE - 2, PLATE + 1, APSE_R + 2, APSE_R - 1, ivoryTrim);
  // Conical copper-slate apse roof (gy = PLATE..PLATE + 16)
  for (let dy = 0; dy < 16; dy += 2) {
    const r = Math.max(3, Math.round((APSE_R + 2) * (1 - dy / 17)));
    fillOctagon(g, MID, APSE_CZ, PLATE + dy, PLATE + dy + 2, r, Math.max(0, r - 3), dy % 4 === 0 ? copperDeep : copperSlate);
  }

  // =========================================================================
  // 2. PURE EMPTY WALKABLE 2-STORY INTERIOR & CONTINUOUS 38-STEP STAIRCASE
  // =========================================================================
  // Hollow Story 1 (gy = 1..FLOOR2 - 2) + single-cell inclusive floor slab at gy = 0
  g.clearBox(A + 4, 1, C + 4, B - 3, FLOOR2 - 2, D - 3);
  g.box(A + 4, 0, C + 4, B - 3, 0, D - 3, parquetFloor);
  // Hollow Story 2 (gy = FLOOR2 + 1..PLATE - 2) + floor slab at gy = FLOOR2 - 1..FLOOR2
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D - 3);
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 3, FLOOR2, D - 3, parquetFloor);

  // Open interior resonance arch connecting main hall to North octagonal apse (1F & 2F)
  g.clearBox(MID - 12, 1, APSE_CZ - APSE_R + 5, MID + 12, FLOOR2 - 3, C + 6);
  g.box(MID - 12, 0, APSE_CZ - APSE_R + 5, MID + 12, 0, C + 5, parquetFloor);
  g.clearBox(MID - 12, FLOOR2 + 1, APSE_CZ - APSE_R + 5, MID + 12, PLATE - 3, C + 6);
  g.box(MID - 12, FLOOR2 - 1, APSE_CZ - APSE_R + 5, MID + 12, FLOOR2, C + 5, parquetFloor);

  // Continuous walkable 38-step walnut-and-spruce grand staircase along West wall
  g.clearBox(STAIR_X, FLOOR2 - 1, STAIR_Z_START - STAIR_TREADS - 2, STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START + 2);
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.box(STAIR_X, sy, sz - 1, STAIR_X + STAIR_W, sy, sz + 1, spruceWood);
    g.box(STAIR_X, 1, sz, STAIR_X + 2, sy - 1, sz + 1, walnutDark);
    g.box(STAIR_X + STAIR_W - 2, 1, sz, STAIR_X + STAIR_W, sy - 1, sz + 1, walnutDark);
    // Guarantee >= 2.50m clear vertical headroom over every tread
    g.clearBox(STAIR_X, sy + 1, sz - 1, STAIR_X + STAIR_W, Math.min(PLATE - 2, sy + 26), sz + 1);
  }
  // Story 2 stairwell balustrade on East side (leaving North landing open)
  g.box(STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START - STAIR_TREADS + 5, STAIR_X + STAIR_W + 1, FLOOR2 + 9, STAIR_Z_START + 1, walnutDark);

  // =========================================================================
  // 3. PER-STOREY FUNCTIONAL FACADE RELIEF (BATCH 3 `per_storey_facade` FIX)
  // =========================================================================
  // Story 1 East & West flanks: SOLID acoustic masonry with rhythmic pilasters & blind recessed
  // acoustic soundboard niches (ZERO repetitive row of ground-floor side windows!)
  const sideBaysZ = [C + 14, C + 32, C + 50];
  for (const bz of sideBaysZ) {
    // Stepped pilasters framing each bay from plinth to eaves (both stories)
    g.box(A - 2, 8, bz - 9, A, PLATE, bz - 7, ivoryTrim);
    g.box(B + 1, 8, bz - 9, B + 3, PLATE, bz - 7, ivoryTrim);
    // Story 1 shallow blind acoustic stone niche (1 cell deep exterior relief, solid wall behind!)
    g.box(A - 1, 12, bz - 5, A, 30, bz + 5, spruceWood);
    g.box(A - 2, 30, bz - 6, A, 32, bz + 6, ivoryTrim);
    g.box(B + 1, 12, bz - 5, B + 2, 30, bz + 5, spruceWood);
    g.box(B + 1, 30, bz - 6, B + 3, 32, bz + 6, ivoryTrim);
  }
  // Corner end pilasters on East & West flanks
  for (const pz of [C + 2, D - 4]) {
    g.box(A - 2, 8, pz, A, PLATE, pz + 3, ivoryTrim);
    g.box(B + 1, 8, pz, B + 3, PLATE, pz + 3, ivoryTrim);
  }

  // =========================================================================
  // 4. SOUTH COLONNADED PORTICO, UNOBSTRUCTED PORTAL & MUSICIANS' LOGGIA
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 12 -> 2.40m clear width
  const PORT_Z = D + 10;

  // Four classical portico columns grounded flush on Y = 0 supporting Story 2 musicians' loggia
  for (const px of [MID - 22, MID - 14, MID + 14, MID + 22]) {
    g.box(px - 2, 0, PORT_Z - 2, px + 3, 5, PORT_Z + 3, plinthStone);
    g.box(px - 1, 5, PORT_Z - 1, px + 2, FLOOR2 - 2, PORT_Z + 2, ivoryTrim);
    g.box(px - 2, FLOOR2 - 2, PORT_Z - 2, px + 3, FLOOR2 + 1, PORT_Z + 3, ivoryTrim);
  }
  // Portico entablature & Story 2 musicians' recital balcony deck + balustrade
  g.box(MID - 25, FLOOR2 - 1, D, MID + 26, FLOOR2 + 2, PORT_Z + 4, ivoryTrim);
  g.box(MID - 25, FLOOR2 + 9, PORT_Z + 2, MID + 26, FLOOR2 + 11, PORT_Z + 4, ivoryTrim);
  for (let rx = MID - 22; rx <= MID + 22; rx += 4) {
    g.box(rx, FLOOR2 + 2, PORT_Z + 2, rx + 2, FLOOR2 + 9, PORT_Z + 4, spruceWood);
  }

  // True hollowed unobstructed South arched portal (2.40m x 3.00m, zero blocking glass)
  g.clearBox(MID - doorHalf, 1, D - 6, MID + doorHalf, 1 + DOOR_H, PORT_Z + 5);
  // Flush stone ceremonial threshold floor at gy = 0
  g.box(MID - 24, 0, D - 1, MID + 25, 0, PORT_Z + 5, plinthStone);
  // Carved portal architrave & gilded lyre pediment relief above doorway
  g.box(MID - doorHalf - 3, 0, D - 1, MID - doorHalf, 1 + DOOR_H + 2, D + 3, ivoryTrim);
  g.box(MID + doorHalf, 0, D - 1, MID + doorHalf + 3, 1 + DOOR_H + 2, D + 3, ivoryTrim);
  g.box(MID - doorHalf - 4, 1 + DOOR_H, D - 1, MID + doorHalf + 4, 1 + DOOR_H + 3, D + 3, ivoryTrim);
  // Sculpted gilded lyre crest above lintel (matches text_conservatory_pediment)
  g.box(MID - 8, 1 + DOOR_H + 2, D + 2, MID + 8, 1 + DOOR_H + 6, D + 4, velvetBurgundy);
  g.box(MID - 5, 1 + DOOR_H + 3, D + 3, MID + 5, 1 + DOOR_H + 5, D + 5, brassGold);

  // =========================================================================
  // 5. STORY 2 SUNLIT CONSERVATORY ARCHED WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // Story 2 South facade: 3 grand recital arch windows (flanking + musicians' loggia center)
  for (const wx of [A + 16, MID, B - 16]) {
    carveRecitalArchWindowZ(g, wx, FLOOR2 + 8, D, 6, 19, ivoryTrim, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 17), toLocalZ(D - 1)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }

  // Story 2 East & West recital hall sunlit arched windows (selective daylighting bays!)
  for (const wz of [C + 14, C + 32, C + 50]) {
    carveRecitalArchWindowX(g, A, FLOOR2 + 8, wz, 5, 18, ivoryTrim, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 17), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
    carveRecitalArchWindowX(g, B, FLOOR2 + 8, wz, 5, 18, ivoryTrim, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 17), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }

  // Story 2 North rear windows (flanking apse + tall central apse stained window)
  for (const wx of [A + 16, B - 16]) {
    carveRecitalArchWindowZ(g, wx, FLOOR2 + 8, C, 5, 18, ivoryTrim, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 17), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9ecbe0,
      opacity: 0.38,
    }));
  }
  carveRecitalArchWindowZ(g, MID, FLOOR2 + 9, APSE_CZ - APSE_R, 5, 17, ivoryTrim, brassGold, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 17), toLocalZ(APSE_CZ - APSE_R + 1)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xd9b86c,
    opacity: 0.42,
  }));

  // =========================================================================
  // 6. PITCHED COPPER-SLATE ROOF, OCTAGONAL RESONANCE CUPOLA & KINETIC PARTS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 24
  const halfZ = Math.floor((D - C) / 2); // 32
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * (halfZ + 2));
    const zN = C - 4 + inset;
    const zS = D + 4 - inset;
    if (zN > zS) break;
    const col = dy % 4 === 0 ? copperDeep : copperSlate;
    g.box(A - 4, PLATE + dy, zN, B + 5, PLATE + dy + 2, zN + 3, col);
    g.box(A - 4, PLATE + dy, zS - 3, B + 5, PLATE + dy + 2, zS + 1, col);
    if (zN + 3 < zS - 3) {
      g.box(A, PLATE + dy, zN + 3, A + 3, PLATE + dy + 1, zS - 3, warmSandstone);
      g.box(B - 2, PLATE + dy, zN + 3, B + 1, PLATE + dy + 1, zS - 3, warmSandstone);
    }
  }
  g.box(A - 4, RIDGE_Y, CUPOLA_CZ - 1, B + 5, RIDGE_Y + 2, CUPOLA_CZ + 2, brassGold);

  // Octagonal roof acoustic resonance cupola (gy = RIDGE_Y - 2..CUPOLA_TOP = 112)
  fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y - 4, RIDGE_Y + 1, 11, 0, ivoryTrim);
  fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y + 1, RIDGE_Y + 8, 9, 7, spruceWood);
  // Open acoustic arches around cupola lantern
  g.clearBox(MID - 4, RIDGE_Y + 2, CUPOLA_CZ - 11, MID + 4, RIDGE_Y + 7, CUPOLA_CZ + 11);
  g.clearBox(MID - 11, RIDGE_Y + 2, CUPOLA_CZ - 4, MID + 11, RIDGE_Y + 7, CUPOLA_CZ + 4);
  for (let dy = 0; dy < 8; dy += 2) {
    const r = Math.max(2, 10 - dy);
    fillOctagon(g, MID, CUPOLA_CZ, RIDGE_Y + 8 + dy, RIDGE_Y + 10 + dy, r, Math.max(0, r - 2), copperSlate);
  }
  g.box(MID - 2, CUPOLA_TOP - 2, CUPOLA_CZ - 2, MID + 2, CUPOLA_TOP, CUPOLA_CZ + 2, brassGold);

  // Movable submesh 1: `conservatory_tuningfork_vane` (rotating brass tuning-fork weathervane)
  g.box(MID - 1, CUPOLA_TOP, CUPOLA_CZ - 1, MID + 1, CUPOLA_TOP + 6, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID - 4, CUPOLA_TOP + 5, CUPOLA_CZ - 1, MID + 4, CUPOLA_TOP + 6, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID - 4, CUPOLA_TOP + 6, CUPOLA_CZ - 1, MID - 3, CUPOLA_TOP + 12, CUPOLA_CZ + 1, brassGold, VANE_KEY);
  g.box(MID + 3, CUPOLA_TOP + 6, CUPOLA_CZ - 1, MID + 4, CUPOLA_TOP + 12, CUPOLA_CZ + 1, brassGold, VANE_KEY);

  // Movable submesh 2: `conservatory_lyre_sign` (braced wrought-iron & gilded lyre swinging sign)
  // Real braced wrought-iron wall bracket mounted on South-East facade
  g.box(SIGN_X - 1, 33, D + 1, SIGN_X + 1, 35, SIGN_Z + 5, ironDark);
  g.box(SIGN_X - 1, 28, D + 1, SIGN_X + 1, 34, D + 3, ironDark);
  // Swinging gilded spruce-lyre emblem (`SIGN_KEY`)
  g.box(SIGN_X - 1, 25, SIGN_Z - 3, SIGN_X + 1, 33, SIGN_Z - 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 25, SIGN_Z + 3, SIGN_X + 1, 33, SIGN_Z + 4, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 24, SIGN_Z - 4, SIGN_X + 1, 26, SIGN_Z + 5, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 26, SIGN_Z - 4, SIGN_X + 1, 31, SIGN_Z - 3, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 26, SIGN_Z + 4, SIGN_X + 1, 31, SIGN_Z + 5, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, 30, SIGN_Z - 3, SIGN_X + 1, 32, SIGN_Z + 4, spruceWood, SIGN_KEY);
  g.box(SIGN_X - 1, 26, SIGN_Z, SIGN_X + 1, 30, SIGN_Z + 1, brassGold, SIGN_KEY);

  // Real bronze banner crossbar brackets supporting the 4 concert banners (zero floating cloth!)
  for (const bx of [MID - 22, MID + 22]) {
    g.box(bx - 5, FLOOR2 - 3, PORT_Z + 3, bx + 5, FLOOR2 - 2, PORT_Z + 5, brassGold);
  }
  for (const bx of [A + 16, B - 16]) {
    g.box(bx - 5, FLOOR2 - 3, D + 1, bx + 5, FLOOR2 - 2, D + 4, brassGold);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR2 - 3), toLocalZ(PORT_Z + 5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2938,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 22), toLocalY(FLOOR2 - 3), toLocalZ(PORT_Z + 5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2938,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 16), toLocalY(FLOOR2 - 3), toLocalZ(D + 4)]),
      size: Object.freeze([0.80, 2.1]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdba844,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 16), toLocalY(FLOOR2 - 3), toLocalZ(D + 4)]),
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
