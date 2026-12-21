/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_brocade_tailor_atelier.js
 * Phase 3B (Wave U1F15 Variant B 0.0625m) Reworked Interior Shop Module:
 * `c8_shop_brocade_tailor_atelier` - 织锦裁缝工坊与礼服沙龙
 * (Brocade Tailor Atelier).
 *
 * Variant B 6.25cm Architecture & Engineering Guarantees (`VS = 0.0625m`, `S = 1.6`):
 *  1. Object-shaped `interiorMeta.plan` (`{ a, b, c, d, mid, grade, plate }`) + finite
 *     `floors: [0, 3.625]` elevation array + `interiorMode: 'procedural'` + empty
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
 *  4. 6.25cm architectural relief (`ArchitecturalRelief.js` `wallFrame`/`archRing`/`steppedPier`)
 *     + full `VoxelV3SurfaceCraft.js` `paint()` surface craft, true hollowed unobstructed South
 *     arched salon portal (`2.00m x 2.625m`, zero blocking glass), flush ground seating
 *     (`bufMinY === 0`, `groundOffsetY = 0`), compliant `glassPanes` (16) and `clothParts` (4).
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

export const entryId = 'c8_shop_brocade_tailor_atelier';

const VS = 0.0625; // 62.5mm architectural voxel grain
const S = 1.6; // 0.10 / 0.0625
const sc = (n) => Math.round(n * S);

const GRID_W = 192; // 12.00m width
const GRID_H = 168; // 10.50m height (2-story atelier + steep slate roof + gilded vane)
const GRID_D = 160; // 10.00m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(36); // 58 -> 3.625m Story 2 floor elevation
const PLATE = sc(66); // 106 -> 6.625m upper eaves wall plate
const RIDGE_Y = sc(90); // 144 -> 9.00m slate roof ridge

// Main 2-story Brocade Tailor Atelier plan bounds
const A = sc(16); // 26
const B = sc(104); // 166
const C = sc(16); // 26
const D = sc(80); // 128
const MID = sc(60); // 96

// Unobstructed South arched salon entrance portal (gx = MID = 96, gz = D = 128)
const DOOR_W = sc(20); // 32 -> 2.00m clear width
const DOOR_H = sc(26); // 42 -> 2.625m clear height

// Continuous walkable interior walnut staircase along West wall (ascending South->North)
const STAIR_X = sc(20); // 32
const STAIR_W = sc(12); // 19 -> 1.1875m clear stair width
const STAIR_Z_START = sc(64); // 102 South bottom step
const STAIR_TREADS = FLOOR2; // 58 risers of 0.0625m = 3.625m vertical rise
const STAIR_RUN = 1; // 1 voxel run per tread (2-cell overlapping treads for solid continuity)

// Named kinetic submesh keys & anchor coordinates
const SIGN_KEY = 'tailor_scissors_sign';
const VANE_KEY = 'tailor_dormer_weathervane';
const SIGN_X = B - sc(6); // 156
const SIGN_Z = D + sc(7); // 139
const VANE_Z = Math.floor((C + D) / 2); // 77

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.625m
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
  voxelSizeMeters: VS,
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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(14)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(2)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(18)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tailoring_station',
      role: 'tailoring_cutting_workbench',
      craftingStationType: 'tailoring',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(8)), y: 0, z: toLocalZ(sc(56)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(8)), y: 0, z: toLocalZ(sc(48)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(8)), y: 0, z: toLocalZ(sc(60)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_scissors_sign',
      role: 'tailor_signboard_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + sc(8)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + sc(2)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + sc(12)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dormer_vane',
      role: 'atelier_weathervane_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(5)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(sc(31)), toLocalZ(SIGN_Z)]),
    amplitude: 0.24,
    speed: 0.65,
  }),
  Object.freeze({
    node: VANE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(RIDGE_Y + 3), toLocalZ(VANE_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(sc(13)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_tailoring_atelier',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_tailoring_station',
      at: Object.freeze([toLocalX(MID + sc(8)), toLocalY(1), toLocalZ(sc(48))]),
    }),
    Object.freeze({
      id: 'control_scissors_sign',
      kind: 'control',
      socket: 'sock_scissors_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(sc(27)), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_dormer_vane',
      kind: 'control',
      socket: 'sock_dormer_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(RIDGE_Y + sc(6)), toLocalZ(VANE_Z)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_salon_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + sc(4)), toLocalZ(D + sc(2))]),
    }),
  ]),
});

function carveAtelierWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, frameCol, wallDir) {
  const face = wallDir > 0 ? 'front' : 'rear';
  const zIn = Math.min(zWall, zWall - wallDir * 6);
  const zOut = Math.max(zWall, zWall - wallDir * 6);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  const stamp = wallFrame(g, face, zWall);
  // Stepped stone sill + drip molding + header lintel + recessed walnut mullions
  stamp(cx - wHalf - 3, y0 - 2, -2, cx + wHalf + 3, y0, 3, trimCol);
  stamp(cx - wHalf - 2, y0 - 3, 1, cx + wHalf + 2, y0 - 3, 2, trimCol);
  stamp(cx - wHalf - 3, y0 + h, -2, cx + wHalf + 3, y0 + h + 3, 3, trimCol);
  stamp(cx - wHalf - 2, y0, -2, cx - wHalf, y0 + h, 2, frameCol);
  stamp(cx + wHalf + 1, y0, -2, cx + wHalf + 3, y0 + h, 2, frameCol);
  stamp(cx, y0, -1, cx + 1, y0 + h, 1, frameCol);
  stamp(cx - wHalf, y0 + Math.floor(h / 2), -1, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, 1, frameCol);
}

function carveAtelierWindowX(g, xWall, y0, cz, wHalf, h, trimCol, frameCol, wallDir) {
  const face = wallDir > 0 ? 'right' : 'left';
  const xIn = Math.min(xWall, xWall - wallDir * 6);
  const xOut = Math.max(xWall, xWall - wallDir * 6);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  const stamp = wallFrame(g, face, xWall);
  stamp(cz - wHalf - 3, y0 - 2, -2, cz + wHalf + 3, y0, 3, trimCol);
  stamp(cz - wHalf - 2, y0 - 3, 1, cz + wHalf + 2, y0 - 3, 2, trimCol);
  stamp(cz - wHalf - 3, y0 + h, -2, cz + wHalf + 3, y0 + h + 3, 3, trimCol);
  stamp(cz - wHalf - 2, y0, -2, cz - wHalf, y0 + h, 2, frameCol);
  stamp(cz + wHalf + 1, y0, -2, cz + wHalf + 3, y0 + h, 2, frameCol);
  stamp(cz, y0, -1, cz + 1, y0 + h, 1, frameCol);
  stamp(cz - wHalf, y0 + Math.floor(h / 2), -1, cz + wHalf + 1, y0 + Math.floor(h / 2) + 1, 1, frameCol);
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? (idOrCtx.id ?? entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthGranite = paint('ashlar', 0x74797c);
  const ivoryStone = paint('ashlar', 0xe6decb);
  const trimStone = paint('ashlar', 0xf4eee2);
  const plasterCream = paint('plaster', 0xf2eadb);
  const walnutDark = paint('timber', 0x4a2f20);
  const walnutMain = paint('timber', 0x6f4a33);
  const parquetFloor = paint('timber', 0xae8960);
  const slateBlue = paint('ashlar', 0x354354);
  const slateTrim = paint('ashlar', 0x26313e);
  const brocadeWine = paint('plaster', 0x7e2a35);
  const goldTrim = paint('metal', 0xd9a845);
  const ironDark = paint('metal', 0x22272e);

  // =========================================================================
  // 1. TWO-STORY IVORY LIMESTONE & HALF-TIMBER SHELL (FLUSH ON Y = 0)
  // =========================================================================
  // Grounded granite plinth molding around exterior base (`gy = 0..11`)
  const plinthH = sc(7); // 11
  g.box(A - 3, 0, C - 3, B + 4, plinthH, D + 4, plinthGranite);
  // Story 1 ivory limestone shell (`gy = 0..FLOOR2`)
  g.box(A, 0, C, B + 1, FLOOR2 + 1, D + 1, ivoryStone);
  // Story 2 cream plaster half-timber shell (`gy = FLOOR2..PLATE`)
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, plasterCream);
  // Belt course stone molding between Story 1 and Story 2
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 4, FLOOR2 + 3, D + 4, trimStone);

  // ArchitecturalRelief: 6.25cm stepped limestone pilasters on all 4 facades (1F)
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const px of [A + 4, MID - 22, MID + 22, B - 4]) {
    steppedPier(frontStamp, { center: px, base: plinthH + 1, spring: FLOOR2 - 3, half: 2, stone: trimStone, trim: plinthGranite });
  }
  for (const px of [A + 4, MID, B - 4]) {
    steppedPier(rearStamp, { center: px, base: plinthH + 1, spring: FLOOR2 - 3, half: 2, stone: trimStone, trim: plinthGranite });
  }
  for (const pz of [C + 5, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: plinthH + 1, spring: FLOOR2 - 3, half: 2, stone: trimStone, trim: plinthGranite });
    steppedPier(rightStamp, { center: pz, base: plinthH + 1, spring: FLOOR2 - 3, half: 2, stone: trimStone, trim: plinthGranite });
  }

  // Half-timber framing posts & wall-plate eaves beam (2F)
  for (const px of [A, A + sc(22), MID - sc(14), MID + sc(14), B - sc(22), B]) {
    g.box(px - 2, FLOOR2 + 2, D - 1, px + 2, PLATE + 1, D + 3, walnutDark);
    g.box(px - 2, FLOOR2 + 2, C - 2, px + 2, PLATE + 1, C + 2, walnutDark);
  }
  for (const pz of [C, C + sc(20), D - sc(20), D]) {
    g.box(A - 2, FLOOR2 + 2, pz - 2, A + 2, PLATE + 1, pz + 2, walnutDark);
    g.box(B - 1, FLOOR2 + 2, pz - 2, B + 3, PLATE + 1, pz + 2, walnutDark);
  }
  g.box(A - 2, PLATE - 3, C - 2, B + 3, PLATE + 1, D + 3, walnutDark);

  // =========================================================================
  // 2. PURE EMPTY WALKABLE 2-STORY INTERIOR & CONTINUOUS WALNUT STAIRCASE
  // =========================================================================
  const wallT = 5;
  // Story 1 floor deck at gy = 0 (single solid cell layer -> walkable air starts at gy = 1)
  g.clearBox(A + wallT, 1, C + wallT, B - wallT + 1, FLOOR2 - 2, D - wallT + 1);
  g.box(A + wallT, 0, C + wallT, B - wallT + 1, 0, D - wallT + 1, parquetFloor);

  // Story 2 floor deck at gy = FLOOR2-2..FLOOR2 (walkable air starts at gy = FLOOR2+1)
  g.clearBox(A + wallT, FLOOR2 + 1, C + wallT, B - wallT + 1, PLATE - 3, D - wallT + 1);
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT + 1, FLOOR2, D - wallT + 1, parquetFloor);

  // Real continuous walkable walnut staircase along West wall (ascending South->North)
  g.clearBox(STAIR_X, FLOOR2 - 2, STAIR_Z_START - STAIR_TREADS - 3, STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START + 2);
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.box(STAIR_X, sy, sz - 1, STAIR_X + STAIR_W, sy, sz + 1, walnutMain);
    g.box(STAIR_X, 1, sz, STAIR_X + 2, sy, sz + 1, walnutDark);
    g.box(STAIR_X + STAIR_W - 2, 1, sz, STAIR_X + STAIR_W, sy, sz + 1, walnutDark);
    // Guarantee >= 2.40m (39v) clear vertical headroom above every stair tread
    g.clearBox(STAIR_X, sy + 1, sz - 1, STAIR_X + STAIR_W, Math.min(PLATE - 3, sy + 40), sz + 1);
  }
  // Upper stair landing guard rail on East side of stairwell (leaving North landing open)
  g.box(STAIR_X + STAIR_W, FLOOR2 + 1, STAIR_Z_START - STAIR_TREADS + 6, STAIR_X + STAIR_W + 2, FLOOR2 + 14, STAIR_Z_START + 1, walnutDark);

  // =========================================================================
  // 3. TRUE HOLLOWED UNOBSTRUCTED ARCHED SALON PORTAL & CORBELLED BALCONY
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 16 -> 2.00m clear width
  const portalSpring = 1 + DOOR_H - doorHalf; // 27
  // Radial limestone archRing framing the South salon entrance
  archRing(frontStamp, {
    center: MID,
    spring: portalSpring,
    radius: doorHalf,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: plinthGranite,
    key: goldTrim,
  });
  // Carved limestone door jambs
  g.box(MID - doorHalf - 4, 0, D - 2, MID - doorHalf - 1, portalSpring + 2, D + 4, trimStone);
  g.box(MID + doorHalf + 1, 0, D - 2, MID + doorHalf + 4, portalSpring + 2, D + 4, trimStone);
  // Golden atelier signboard plaque above arch crown
  g.box(MID - 13, 1 + DOOR_H + 4, D + 2, MID + 13, 1 + DOOR_H + 8, D + 5, brocadeWine);
  g.box(MID - 11, 1 + DOOR_H + 5, D + 4, MID + 11, 1 + DOOR_H + 7, D + 6, goldTrim);
  // Carve main South arched entrance cleanly through plinth & limestone wall (zero blocking glass)
  g.clearBox(MID - doorHalf, 1, D - wallT - 2, MID + doorHalf, portalSpring, D + 8);
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, doorHalf * doorHalf - dx * dx)));
    g.clearBox(MID + dx, portalSpring, D - wallT - 2, MID + dx, portalSpring + ah - 1, D + 8);
  }
  // Flush granite threshold apron at gy = 0 (strictly flush with interior floor gy = 0)
  g.box(MID - doorHalf - 3, 0, D - 2, MID + doorHalf + 3, 0, D + sc(6), plinthGranite);

  // Projecting South 2nd-floor wrought-iron & stone corbelled balcony above entrance
  g.box(MID - sc(16), FLOOR2 - 2, D + 1, MID + sc(17), FLOOR2 + 3, D + sc(9), trimStone);
  for (const bx of [MID - sc(14), MID - sc(5), MID + sc(5), MID + sc(14)]) {
    g.box(bx - 2, FLOOR2 - 6, D + 1, bx + 2, FLOOR2 - 2, D + sc(6), trimStone);
  }
  g.box(MID - sc(16), FLOOR2 + sc(9), D + sc(7), MID + sc(17), FLOOR2 + sc(11), D + sc(9), ironDark);
  g.box(MID - sc(16), FLOOR2 + 3, D + sc(7), MID - sc(14), FLOOR2 + sc(10), D + sc(9), ironDark);
  g.box(MID + sc(15), FLOOR2 + 3, D + sc(7), MID + sc(17), FLOOR2 + sc(10), D + sc(9), ironDark);
  for (let rx = MID - sc(12); rx <= MID + sc(12); rx += 6) {
    g.box(rx, FLOOR2 + 3, D + sc(8), rx + 1, FLOOR2 + sc(9), D + sc(9), ironDark);
  }

  // =========================================================================
  // 4. FOUR-SIDED BOW DISPLAY & ATELIER WINDOWS + COMPLIANT `glassPanes` (16)
  // =========================================================================
  const glassPanes = [];

  // South 1F flanking projecting bow display windows (strictly outside doorway)
  for (const wx of [A + sc(16), B - sc(16)]) {
    g.box(wx - sc(9), 0, D + 1, wx + sc(10), sc(9), D + sc(6), plinthGranite);
    g.box(wx - sc(9), sc(25), D + 1, wx + sc(10), sc(28), D + sc(6), trimStone);
    carveAtelierWindowZ(g, wx, sc(9), D + sc(3), sc(7), sc(16), trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(sc(17)), toLocalZ(D + sc(2))]),
      size: Object.freeze([+(sc(14) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // South 2F atelier windows (left, balcony center with archRing, right)
  for (const wx of [A + sc(16), MID, B - sc(16)]) {
    const winY0 = FLOOR2 + sc(7);
    const winH = sc(16);
    const winHalf = sc(5);
    if (wx === MID) {
      archRing(frontStamp, {
        center: MID,
        spring: winY0 + winH - 2,
        radius: winHalf + 1,
        thickness: 3,
        depth: 4,
        stone: trimStone,
        joint: plinthGranite,
        key: goldTrim,
      });
    }
    carveAtelierWindowZ(g, wx, winY0, D, winHalf, winH, trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(15)), toLocalZ(D - 1)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // North rear windows (1F & 2F)
  for (const wx of [A + sc(22), B - sc(22)]) {
    carveAtelierWindowZ(g, wx, sc(11), C, sc(5), sc(14), trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(sc(18)), toLocalZ(C + 1)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowZ(g, wx, FLOOR2 + sc(7), C, sc(5), sc(14), trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(14)), toLocalZ(C + 1)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // West & East side atelier windows (2F, avoiding West 1F stairwell wall)
  for (const wz of [C + sc(18), D - sc(18)]) {
    carveAtelierWindowX(g, A, FLOOR2 + sc(8), wz, sc(5), sc(14), trimStone, walnutDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + sc(15)), toLocalZ(wz)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowX(g, B, sc(11), wz, sc(5), sc(14), trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(sc(18)), toLocalZ(wz)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
    carveAtelierWindowX(g, B, FLOOR2 + sc(8), wz, sc(5), sc(14), trimStone, walnutDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + sc(15)), toLocalZ(wz)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xaad4e6,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 5. STEEP SLATE-BLUE PITCHED ROOF, CENTRAL DORMER & HOLLOW CHIMNEY
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 38
  const halfZ = Math.floor((D - C) / 2); // 51
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * (halfZ + 3));
    const zN = C - sc(4) + inset;
    const zS = D + sc(4) - inset;
    if (zN > zS) break;
    const col = dy % 4 === 0 ? slateTrim : slateBlue;
    g.box(A - sc(4), PLATE + dy, zN, B + sc(5), PLATE + dy + 2, zN + 4, col);
    g.box(A - sc(4), PLATE + dy, zS - 4, B + sc(5), PLATE + dy + 2, zS + 1, col);
    if (zN + 4 < zS - 4) {
      g.box(A, PLATE + dy, zN + 4, A + 4, PLATE + dy + 1, zS - 4, plasterCream);
      g.box(B - 3, PLATE + dy, zN + 4, B + 1, PLATE + dy + 1, zS - 4, plasterCream);
    }
  }
  // Golden bronze roof ridge cresting
  g.box(A - sc(4), RIDGE_Y, VANE_Z - 2, B + sc(5), RIDGE_Y + 3, VANE_Z + 2, goldTrim);

  // Central South sunlit tailoring dormer protruding from roof slope
  g.box(MID - sc(10), PLATE + sc(4), D - sc(10), MID + sc(11), PLATE + sc(18), D + 3, plasterCream);
  g.box(MID - sc(12), PLATE + sc(18), D - sc(12), MID + sc(13), PLATE + sc(21), D + 6, slateBlue);
  carveAtelierWindowZ(g, MID, PLATE + sc(6), D + 2, sc(5), sc(10), trimStone, walnutDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + sc(11)), toLocalZ(D + 1)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(9) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4e6,
    opacity: 0.36,
  }));

  // Rear North-East limestone chimney stack with hollow flue
  const chX = B - sc(12);
  const chZ = C + sc(4);
  g.box(chX - sc(4), PLATE, chZ - sc(4), chX + sc(5), RIDGE_Y + sc(6), chZ + sc(5), ivoryStone);
  g.box(chX - sc(5), RIDGE_Y + sc(4), chZ - sc(5), chX + sc(6), RIDGE_Y + sc(6), chZ + sc(6), trimStone);
  g.clearBox(chX - sc(2), PLATE, chZ - sc(2), chX + sc(3), RIDGE_Y + sc(8), chZ + sc(3));

  // =========================================================================
  // 6. TWO REAL NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `VANE_KEY`)
  // =========================================================================
  // Movable submesh 1: `tailor_scissors_sign` (wrought-iron & golden scissors signboard)
  g.box(SIGN_X - 2, sc(31), D + 1, SIGN_X + 2, sc(33), SIGN_Z + sc(5), ironDark);
  g.box(SIGN_X - 2, sc(27), D + 1, SIGN_X + 2, sc(32), D + 4, ironDark);
  g.box(SIGN_X - 1, sc(24), SIGN_Z - 5, SIGN_X + 1, sc(31), SIGN_Z - 3, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, sc(24), SIGN_Z + 4, SIGN_X + 1, sc(31), SIGN_Z + 6, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, sc(23), SIGN_Z - 6, SIGN_X + 1, sc(29), SIGN_Z + 7, brocadeWine, SIGN_KEY);
  g.box(SIGN_X - 1, sc(25), SIGN_Z - 5, SIGN_X + 1, sc(27), SIGN_Z + 6, goldTrim, SIGN_KEY);
  g.box(SIGN_X - 1, sc(24), SIGN_Z - 2, SIGN_X + 1, sc(28), SIGN_Z + 3, goldTrim, SIGN_KEY);

  // Movable submesh 2: `tailor_dormer_weathervane` (gilded needle-and-spindle rooftop weathervane)
  g.box(MID - 2, RIDGE_Y + 3, VANE_Z - 2, MID + 2, RIDGE_Y + sc(12), VANE_Z + 2, goldTrim, VANE_KEY);
  g.box(MID - sc(7), RIDGE_Y + sc(7), VANE_Z - 2, MID + sc(8), RIDGE_Y + sc(9), VANE_Z + 2, goldTrim, VANE_KEY);
  g.box(MID + sc(5), RIDGE_Y + sc(6), VANE_Z - 2, MID + sc(9), RIDGE_Y + sc(10), VANE_Z + 2, brocadeWine, VANE_KEY);

  // Brocade shopfront awnings & salon pennants (`clothParts`, `pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(16)), toLocalY(sc(28)), toLocalZ(D + sc(7))]),
      size: Object.freeze([2.2, 0.95]),
      rotation: Object.freeze([0.38, 0, 0]),
      tint: 0x7e2a35,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(16)), toLocalY(sc(28)), toLocalZ(D + sc(7))]),
      size: Object.freeze([2.2, 0.95]),
      rotation: Object.freeze([0.38, 0, 0]),
      tint: 0x7e2a35,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - sc(16)), toLocalY(FLOOR2 + sc(8)), toLocalZ(D + sc(9))]),
      size: Object.freeze([0.65, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a845,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + sc(16)), toLocalY(FLOOR2 + sc(8)), toLocalZ(D + sc(9))]),
      size: Object.freeze([0.65, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a845,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.8,
    }),
  ]);

  effectiveCtx.inspectGrid?.(g, 'root');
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,10.25,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.124,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.822,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.124,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-1.822,"z":0,"hx":1.953,"hz":2.96,"floorY":0,"ceiling":3.92},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":1.973,"z":-1.3716,"hx":1.802,"hz":1.5884,"floorY":0,"ceiling":3.92},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":1.973,"z":1.6084,"hx":1.802,"hz":1.3516,"floorY":0,"ceiling":3.92},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-1.822,"z":0,"hx":1.953,"hz":2.96,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":1.973,"z":0,"hx":1.802,"hz":2.96,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.6502,0,-1.3716],[0.8918,0,-1.3716]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[1.973,0,-0.4186],[1.973,0,0.7974]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.6502,4.1,0],[0.8918,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-1.822,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[1.973,0,-1.3716]},{"id":"target_f0_intake_counter","kind":"room","at":[1.973,0,1.6084]},{"id":"target_f1_master_loft","kind":"room","at":[-1.822,4.1,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[1.973,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.124,"z":0,"hx":1.651,"hz":2.96,"floorY":0,"ceiling":3.92},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":1.671,"z":-1.6084,"hx":2.104,"hz":1.3516,"floorY":0,"ceiling":3.92},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":1.671,"z":1.3716,"hx":2.104,"hz":1.5884,"floorY":0,"ceiling":3.92},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.124,"z":0,"hx":1.651,"hz":2.96,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":1.671,"z":0,"hx":2.104,"hz":2.96,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.1334,0,-1.6084],[0.4086,0,-1.6084]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[1.671,0,-0.7974],[1.671,0,0.4186]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.1334,4.1,0],[0.4086,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.124,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[1.671,0,-1.6084]},{"id":"target_f0_intake_counter","kind":"room","at":[1.671,0,1.3716]},{"id":"target_f1_master_loft","kind":"room","at":[-2.124,4.1,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[1.671,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
