/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_brocade_tailor_atelier.js
 * Phase 3B (Wave P3B01 Seat 1) Reworked Interior Shop Module:
 * `c8_shop_brocade_tailor_atelier` - 织锦裁缝工坊与礼服沙龙
 * (Brocade Tailor Atelier).
 *
 * Phase 3B Architecture & Engineering Guarantees:
 *  1. Object-shaped `interiorMeta.plan` (`{ a, b, c, d, mid, grade, plate }`) + finite
 *     `floors: [0, 3.6]` elevation array + `interiorMode: 'procedural'` + empty
 *     `furnitureZones: []` + continuous walkable voxel staircase (`levels_disconnected = 0`,
 *     headroom `>= 2.4m`), ensuring `captureShellRooms` and `InteriorFurnishingAndFurnitureInteraction`
 *     produce `session.plan.walkable === true` and bind a `tailoring` crafting station cleanly.
 *  2. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`.
 *  3. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `tailor_scissors_sign`: wrought-iron & gilded golden-scissors swinging shop signboard
 *         mounted beside the South-East bow display window (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `tailor_dormer_weathervane`: gilded needle-and-spindle rotating rooftop weathervane
 *         atop the central slate roof ridge (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *  4. True hollowed unobstructed South arched salon portal (`2.00m x 2.60m`, zero blocking glass),
 *     flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), compliant
 *     `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_brocade_tailor_atelier';

const VS = 0.10; // 100mm human-scale architectural voxel grain
const GRID_W = 120; // 12.00m width
const GRID_H = 104; // 10.40m height (2-story atelier + steep slate roof + gilded vane)
const GRID_D = 100; // 10.00m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 36; // Story 2 floor elevation at 3.60m (clear 1F height = 3.50m)
const PLATE = 66; // Upper eaves wall plate at 6.60m (clear 2F height = 3.00m)
const RIDGE_Y = 90; // Slate roof ridge at 9.00m

// Main 2-story Brocade Tailor Atelier plan bounds
const A = 16;
const B = 104;
const C = 16;
const D = 80;
const MID = 60;

// Unobstructed South arched salon entrance portal (gx = MID = 60, gz = D = 80)
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 26; // 2.60m clear height

// Continuous walkable interior walnut staircase along West wall (gx = 20..32, ascending South->North)
const STAIR_X = 20;
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 64; // South bottom step
const STAIR_TREADS = 36; // 36 risers of 0.10m = 3.60m vertical rise
const STAIR_RUN = 1; // 0.10m run per tread (2-cell overlapping treads for solid continuity)

// Named kinetic submesh keys & anchor coordinates
const SIGN_KEY = 'tailor_scissors_sign';
const VANE_KEY = 'tailor_dormer_weathervane';
const SIGN_X = B - 6; // 98
const SIGN_Z = D + 7; // 87
const VANE_Z = Math.floor((C + D) / 2); // 48

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.60m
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
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'tailor',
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
      id: 'ground_brocade_salon',
      name: '一层织锦礼服沙龙与量体厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'tailor',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_tailoring_atelier',
      name: '二层裁缝打版与刺绣工坊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'tailor',
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'brocade_tailor_atelier',
  name: '织锦裁缝工坊与礼服沙龙',
  nameEn: 'Brocade Tailor Atelier',
  lore: '两层象牙白石与半木构锦缎裁缝工坊，底层设拱形礼服橱窗与条纹锦缎雨棚，门侧悬鎏金剪刀摇摆招牌，二层为采光裁缝工坊与铁艺阳台，室内贯通实木阶梯并保留纯空可布置裁缝工站空间。',
  category: 'building',
  domain: 'interior_shops_and_guild_rooms',
  polityId: 'kingdom_dawncrest',
  buildingRole: 'shop_brocade_tailor_atelier',
  interiorRoomType: 'tailor',
  massingTopology: 'two_story_bow_window_shop',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'shop',
    'tailor',
    'brocade',
    'atelier',
    'premises',
    'p3b01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  craftingStationType: 'tailoring',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_salon_entrance',
      role: 'tailor_shop_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tailoring_station',
      role: 'tailoring_cutting_workbench',
      craftingStationType: 'tailoring',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(56) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(48) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(60) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_scissors_sign',
      role: 'tailor_signboard_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dormer_vane',
      role: 'atelier_weathervane_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(31), toLocalZ(SIGN_Z)]),
    amplitude: 0.24,
    speed: 0.65,
  }),
  Object.freeze({
    node: VANE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(RIDGE_Y + 2), toLocalZ(VANE_Z)]),
    amplitude: 3.1416,
    speed: 0.36,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_salon_main',
      kind: 'door',
      socket: 'sock_salon_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(13), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_tailoring_atelier',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_tailoring_station',
      at: Object.freeze([toLocalX(MID + 8), toLocalY(1), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'control_scissors_sign',
      kind: 'control',
      socket: 'sock_scissors_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(27), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_dormer_vane',
      kind: 'control',
      socket: 'sock_dormer_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(RIDGE_Y + 6), toLocalZ(VANE_Z)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_salon_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeLimestoneCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.92);
  const mid = shadeColorHex(hiHex, 0.97);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveAtelierWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, frameCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0 + h, fZ0, cx + wHalf + 3, y0 + h + 2, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h, fZ1, frameCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h, fZ1, frameCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, frameCol);
}

function carveAtelierWindowX(g, xWall, y0, cz, wHalf, h, trimCol, frameCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h, cz - wHalf - 2, fX1, y0 + h + 2, cz + wHalf + 3, trimCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h, cz - wHalf, frameCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, frameCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthGranite = makeLimestoneCourse(0x696d70, 0x7e8386);
  const ivoryStone = makeLimestoneCourse(0xdcd3c2, 0xede5d6);
  const trimStone = paint('ashlar', 0xf4eee2);
  const plasterCream = paint('plaster', 0xf2eadb);
  const walnutDark = 0x4a2f20;
  const walnutMain = 0x6f4a33;
  const parquetFloor = 0xae8960;
  const slateBlue = 0x354354;
  const slateTrim = 0x26313e;
  const brocadeWine = 0x7e2a35;
  const goldTrim = paint('metal', 0xd9a845);
  const ironDark = 0x22272e;

  // =========================================================================
  // 1. TWO-STORY IVORY LIMESTONE & HALF-TIMBER SHELL (FLUSH ON Y = 0)
  // =========================================================================
  // Grounded granite plinth molding around exterior base (gy = 0..7)
  g.box(A - 2, 0, C - 2, B + 3, 7, D + 3, plinthGranite);
  // Story 1 ivory limestone shell (gy = 0..FLOOR2 = 36)
  g.box(A, 0, C, B + 1, FLOOR2 + 1, D + 1, ivoryStone);
  // Story 2 cream plaster half-timber shell (gy = FLOOR2..PLATE = 66)
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, plasterCream);
  // Belt course stone molding between Story 1 and Story 2
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 3, FLOOR2 + 2, D + 3, trimStone);

  // Corner limestone quoins (1F) & half-timber framing posts/braces (2F)
  for (let qy = 7; qy < FLOOR2; qy += 5) {
    g.box(A - 1, qy, C - 1, A + 3, qy + 3, C + 3, trimStone);
    g.box(B - 2, qy, C - 1, B + 2, qy + 3, C + 3, trimStone);
    g.box(A - 1, qy, D - 2, A + 3, qy + 3, D + 2, trimStone);
    g.box(B - 2, qy, D - 2, B + 2, qy + 3, D + 2, trimStone);
  }
  for (const px of [A, A + 22, MID - 14, MID + 14, B - 22, B]) {
    g.box(px - 1, FLOOR2 + 1, D - 1, px + 2, PLATE + 1, D + 2, walnutDark);
    g.box(px - 1, FLOOR2 + 1, C - 1, px + 2, PLATE + 1, C + 2, walnutDark);
  }
  for (const pz of [C, C + 20, D - 20, D]) {
    g.box(A - 1, FLOOR2 + 1, pz - 1, A + 2, PLATE + 1, pz + 2, walnutDark);
    g.box(B - 1, FLOOR2 + 1, pz - 1, B + 2, PLATE + 1, pz + 2, walnutDark);
  }
  g.box(A - 1, PLATE - 2, C - 1, B + 2, PLATE + 1, D + 2, walnutDark);

  // =========================================================================
  // 2. PURE EMPTY WALKABLE 2-STORY INTERIOR & CONTINUOUS WALNUT STAIRCASE
  // =========================================================================
  // Story 1 floor deck at gy = 0 (single solid cell layer -> walkable air starts at gy = 1!)
  g.clearBox(A + 4, 1, C + 4, B - 3, FLOOR2 - 1, D - 3);
  g.box(A + 4, 0, C + 4, B - 3, 0, D - 3, parquetFloor);

  // Story 2 floor deck at gy = 35..36 (top at gy = 36 -> walkable air starts at gy = 37!)
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D - 3);
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 3, FLOOR2, D - 3, parquetFloor);

  // Real continuous walkable walnut staircase along West wall (gx = 20..32, ascending South->North)
  // Open stairwell cutout in Story 2 slab with >= 2.40m clear headroom over every tread
  g.clearBox(STAIR_X, FLOOR2 - 1, STAIR_Z_START - STAIR_TREADS - 2, STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START + 2);
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    // Solid continuous tread & under-stair stringer block
    g.box(STAIR_X, sy, sz - 1, STAIR_X + STAIR_W, sy, sz + 1, walnutMain);
    g.box(STAIR_X, 1, sz, STAIR_X + 2, sy, sz + 1, walnutDark);
    g.box(STAIR_X + STAIR_W - 2, 1, sz, STAIR_X + STAIR_W, sy, sz + 1, walnutDark);
    // Guarantee >= 2.40m clear vertical headroom above every stair tread
    g.clearBox(STAIR_X, sy + 1, sz - 1, STAIR_X + STAIR_W, Math.min(PLATE - 2, sy + 25), sz + 1);
  }
  // Upper stair landing guard rail on East side of stairwell (gy = 37..44, leaving North landing open!)
  g.box(STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START - STAIR_TREADS + 4, STAIR_X + STAIR_W + 1, FLOOR2 + 9, STAIR_Z_START + 1, walnutDark);

  // =========================================================================
  // 3. TRUE HOLLOWED UNOBSTRUCTED ARCHED SALON PORTAL & BOW DISPLAY WINDOWS
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 10 -> 2.00m clear width
  // Carve main South entrance cleanly through plinth & limestone wall (gy = 1..27, zero blocking glass)
  g.clearBox(MID - doorHalf, 1, D - 5, MID + doorHalf, 1 + DOOR_H, D + 6);
  // Flush granite threshold apron at gy = 0 (strictly flush with interior floor gy = 0!)
  g.box(MID - doorHalf - 2, 0, D - 1, MID + doorHalf + 2, 0, D + 6, plinthGranite);
  // Carved ivory-limestone arch portal frame & golden atelier signboard plaque above lintel
  g.box(MID - doorHalf - 3, 0, D - 1, MID - doorHalf, 1 + DOOR_H + 2, D + 3, trimStone);
  g.box(MID + doorHalf, 0, D - 1, MID + doorHalf + 3, 1 + DOOR_H + 2, D + 3, trimStone);
  g.box(MID - doorHalf - 4, 1 + DOOR_H, D - 1, MID + doorHalf + 4, 1 + DOOR_H + 3, D + 3, trimStone);
  g.box(MID - 8, 1 + DOOR_H + 2, D + 2, MID + 8, 1 + DOOR_H + 5, D + 4, brocadeWine);
  g.box(MID - 7, 1 + DOOR_H + 3, D + 3, MID + 7, 1 + DOOR_H + 4, D + 5, goldTrim);

  // Projecting South 2nd-floor wrought-iron & stone corbelled balcony above entrance
  g.box(MID - 16, FLOOR2 - 1, D + 1, MID + 17, FLOOR2 + 2, D + 9, trimStone);
  for (const bx of [MID - 14, MID - 5, MID + 5, MID + 14]) {
    g.box(bx - 1, FLOOR2 - 4, D + 1, bx + 2, FLOOR2 - 1, D + 6, trimStone);
  }
  g.box(MID - 16, FLOOR2 + 9, D + 7, MID + 17, FLOOR2 + 11, D + 9, ironDark);
  g.box(MID - 16, FLOOR2 + 2, D + 7, MID - 14, FLOOR2 + 10, D + 9, ironDark);
  g.box(MID + 15, FLOOR2 + 2, D + 7, MID + 17, FLOOR2 + 10, D + 9, ironDark);
  for (let rx = MID - 12; rx <= MID + 12; rx += 4) {
    g.box(rx, FLOOR2 + 2, D + 8, rx + 1, FLOOR2 + 9, D + 9, ironDark);
  }

  // =========================================================================
  // 4. FOUR-SIDED BOW DISPLAY & ATELIER WINDOWS + COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South 1F flanking projecting bow display windows (strictly outside doorway!)
  for (const wx of [A + 16, B - 16]) {
    g.box(wx - 9, 0, D + 1, wx + 10, 9, D + 6, plinthGranite);
    g.box(wx - 9, 25, D + 1, wx + 10, 28, D + 6, trimStone);
    carveAtelierWindowZ(g, wx, 9, D + 3, 7, 16, trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17), toLocalZ(D + 2)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // South 2F atelier windows (left, balcony center, right)
  for (const wx of [A + 16, MID, B - 16]) {
    carveAtelierWindowZ(g, wx, FLOOR2 + 7, D, 5, 16, trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // North rear windows (1F & 2F)
  for (const wx of [A + 22, B - 22]) {
    carveAtelierWindowZ(g, wx, 11, C, 5, 14, trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(18), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowZ(g, wx, FLOOR2 + 7, C, 5, 14, trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // West & East side atelier windows (2F, avoiding West 1F stairwell wall)
  for (const wz of [C + 18, D - 18]) {
    carveAtelierWindowX(g, A, FLOOR2 + 8, wz, 5, 14, trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 15), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowX(g, B, 11, wz, 5, 14, trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(18), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowX(g, B, FLOOR2 + 8, wz, 5, 14, trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 15), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 5. STEEP SLATE-BLUE PITCHED ROOF, CENTRAL DORMER & HOLLOW CHIMNEY
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 24
  const halfZ = Math.floor((D - C) / 2); // 32
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * (halfZ + 2));
    const zN = C - 4 + inset;
    const zS = D + 4 - inset;
    if (zN > zS) break;
    const col = dy % 3 === 0 ? slateTrim : slateBlue;
    g.box(A - 4, PLATE + dy, zN, B + 5, PLATE + dy + 2, zN + 3, col);
    g.box(A - 4, PLATE + dy, zS - 3, B + 5, PLATE + dy + 2, zS + 1, col);
    if (zN + 3 < zS - 3) {
      g.box(A, PLATE + dy, zN + 3, A + 3, PLATE + dy + 1, zS - 3, plasterCream);
      g.box(B - 2, PLATE + dy, zN + 3, B + 1, PLATE + dy + 1, zS - 3, plasterCream);
    }
  }
  // Golden bronze roof ridge cresting
  g.box(A - 4, RIDGE_Y, VANE_Z - 1, B + 5, RIDGE_Y + 2, VANE_Z + 2, goldTrim);

  // Central South sunlit tailoring dormer protruding from roof slope
  g.box(MID - 10, PLATE + 4, D - 10, MID + 11, PLATE + 18, D + 2, plasterCream);
  g.box(MID - 12, PLATE + 18, D - 12, MID + 13, PLATE + 21, D + 4, slateBlue);
  carveAtelierWindowZ(g, MID, PLATE + 6, D + 1, 5, 10, trimStone, walnutDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + 11), toLocalZ(D)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4e6,
    opacity: 0.36,
  }));

  // Rear North-East limestone chimney stack with hollow flue
  const chX = B - 12;
  const chZ = C + 4;
  g.box(chX - 4, PLATE, chZ - 4, chX + 5, RIDGE_Y + 6, chZ + 5, ivoryStone);
  g.box(chX - 5, RIDGE_Y + 4, chZ - 5, chX + 6, RIDGE_Y + 6, chZ + 6, trimStone);
  g.clearBox(chX - 2, PLATE, chZ - 2, chX + 3, RIDGE_Y + 8, chZ + 3);

  // =========================================================================
  // 6. TWO REAL NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `VANE_KEY`)
  // =========================================================================
  // Movable submesh 1: `tailor_scissors_sign` (wrought-iron & golden scissors signboard)
  // Static wrought-iron wall scroll bracket at South-East corner
  g.box(SIGN_X - 1, 31, D + 1, SIGN_X + 1, 33, SIGN_Z + 5, ironDark);
  g.box(SIGN_X - 1, 27, D + 1, SIGN_X + 1, 32, D + 3, ironDark);
  // Swinging brocade plaque & crossed golden tailor's scissors (`SIGN_KEY`)
  g.box(SIGN_X - 1, 24, SIGN_Z - 3, SIGN_X + 1, 31, SIGN_Z - 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 24, SIGN_Z + 3, SIGN_X + 1, 31, SIGN_Z + 4, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 23, SIGN_Z - 4, SIGN_X + 1, 29, SIGN_Z + 5, brocadeWine, SIGN_KEY);
  g.box(SIGN_X - 1, 25, SIGN_Z - 3, SIGN_X + 1, 27, SIGN_Z + 4, goldTrim, SIGN_KEY);
  g.box(SIGN_X - 1, 24, SIGN_Z - 1, SIGN_X + 1, 28, SIGN_Z + 2, goldTrim, SIGN_KEY);

  // Movable submesh 2: `tailor_dormer_weathervane` (gilded needle-and-spindle rooftop weathervane)
  g.box(MID - 1, RIDGE_Y + 2, VANE_Z - 1, MID + 2, RIDGE_Y + 12, VANE_Z + 2, goldTrim, VANE_KEY);
  g.box(MID - 7, RIDGE_Y + 7, VANE_Z - 1, MID + 8, RIDGE_Y + 9, VANE_Z + 2, goldTrim, VANE_KEY);
  g.box(MID + 5, RIDGE_Y + 6, VANE_Z - 1, MID + 9, RIDGE_Y + 10, VANE_Z + 2, brocadeWine, VANE_KEY);

  // Brocade shopfront awnings & salon pennants (`clothParts`, `pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 16), toLocalY(28), toLocalZ(D + 7)]),
      size: Object.freeze([2.2, 0.95]),
      rotation: Object.freeze([0.38, 0, 0]),
      tint: 0x7e2a35,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 16), toLocalY(28), toLocalZ(D + 7)]),
      size: Object.freeze([2.2, 0.95]),
      rotation: Object.freeze([0.38, 0, 0]),
      tint: 0x7e2a35,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 16), toLocalY(FLOOR2 + 8), toLocalZ(D + 9)]),
      size: Object.freeze([0.65, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a845,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 16), toLocalY(FLOOR2 + 8), toLocalZ(D + 9)]),
      size: Object.freeze([0.65, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a845,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.8,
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
      if (buf && (buf.materialKey === SIGN_KEY || buf.materialKey === VANE_KEY)) {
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
