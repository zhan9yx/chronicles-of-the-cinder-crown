/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p3b_c10_frm_tool_thatch_shed.js
 * Phase 3B (Wave P3B09 Seat 1) Reworked Rural Farmland Module:
 * `c10_frm_tool_thatch_shed` - 农田茅草农具棚 / 农具茅草棚
 * (Thick-Thatched Heavy-Timber Farm Tool and Forage Shed).
 *
 * Phase 3B Repairs & Pastoral Craft Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous walkable 34-step cedar loft staircase along the West interior wall
 *         connecting Story 1 tool barn (Floor 0, 0.0m) and Story 2 hay/forage loft
 *         (Floor 1, 3.40m) with generous stairwell cut, >= 2.60m clear headroom, solidly
 *         seated cedar balustrade, and open top/bottom landings (`levels: [0, 3.4]`).
 *  2. True hollowed dual portals (`g.clearBox`):
 *       - Main South (+Z) cart-bay double doorway: 2.20m clear width x 2.60m clear height.
 *       - Secondary East (+X) tool-repair porch doorway: 1.60m clear width x 2.40m clear height.
 *       - Zero blocking glass in either passage; warm amber night-glow hanging lanterns.
 *  3. Authentic pastoral thatch-shed architecture:
 *       - Heavy cedar half-timber framing, warm mud-plaster bays, bluestone plinth & quoins,
 *         thick golden-straw thatched gable roof with ridge pole & brass tie-pegs.
 *       - East open lean-to tool-repair porch with grounded cedar posts, oak-stump mending
 *         anvil, and brick-and-bluestone tool forge with continuous hollow vertical flue.
 *       - West dry-masonry bluestone rainwater tool-washing trough (zero baked water voxels).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `thatch_shed_tool_sign`: swinging wrought-iron & oak sickle-and-hoe signboard.
 *       - `thatch_shed_hoist_hook`: swinging iron hayloft hoist pulley & bale hook.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`,
 *     plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_tool_thatch_shed';

const VS = 0.10; // 100mm rural heavy-timber, bluestone & thatch craft
const GRID_W = 136; // 13.60m width (West dry trough + main barn + East lean-to forge porch)
const GRID_H = 108; // 10.80m height (2 stories + thick thatched roof + forge chimney)
const GRID_D = 116; // 11.60m depth (North hoist beam + main barn + South thatch hood)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 2 hay & forage storage loft at 3.40m
const PLATE = 64; // Eaves wall plate at 6.40m (3.00m hayloft height)
const RIDGE_Y = 94; // Thick golden-straw thatched ridge at 9.40m

// Main timber barn footprint (8.60m x 6.60m)
const A = 20;
const B = 106;
const C = 22;
const D = 88;
const MID = 63;
const MID_Z = 55;

// East open lean-to tool-repair porch extent
const PORCH_X = B + 18; // 124

// Dual unobstructed portals
const DOOR_W = 22; // 2.20m clear width
const DOOR_H = 26; // 2.60m clear height
const SIDE_DOOR_Z = 64;
const SIDE_DOOR_W = 16; // 1.60m clear width
const SIDE_DOOR_H = 24; // 2.40m clear height

// Continuous walkable 34-step cedar staircase along West interior wall (ascending South->North)
const STAIR_X = A + 4; // 24
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 70; // South bottom step
const STAIR_TREADS = 34; // 34 risers of 0.10m = 3.40m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'thatch_shed_tool_sign';
const HOIST_KEY = 'thatch_shed_hoist_hook';
const SIGN_X = 80;
const SIGN_Y = 28;
const SIGN_Z = D + 5; // 93
const HOIST_X = MID; // 63
const HOIST_Y = PLATE + 12; // 76 (7.60m under North gable hayloft hoist beam)
const HOIST_Z = C - 6; // 16

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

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
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'farm_tool_shed',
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
      id: 'ground_tool_barn',
      name: '一层农具整备通堂与独轮车库',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'farm_tool_barn',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_forage_hayloft',
      name: '二层干草饲草与农具储物阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'forage_hayloft',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'farm_tool_shed',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shed_cart_entrance',
      role: 'tool_shed_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_repair_porch_door',
      role: 'tool_repair_porch_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PORCH_X + 6), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 3), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PORCH_X + 10), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_tool_mending_bench',
      role: 'farm_tool_repair_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 10), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 10), y: 0, z: toLocalZ(48) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 10), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tool_sign',
      role: 'tool_shed_sign_control',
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
      id: 'sock_hayloft_hoist',
      role: 'hayloft_hoist_hook_control',
      part: HOIST_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z - 6) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z - 10) }),
        facingRad: 0,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 3), toLocalZ(SIGN_Z)]),
    amplitude: 0.14,
    speed: 0.85,
  }),
  Object.freeze({
    node: HOIST_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(HOIST_X), toLocalY(HOIST_Y + 2), toLocalZ(HOIST_Z)]),
    amplitude: 0.18,
    speed: 0.62,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_shed_cart_bay',
      kind: 'door',
      socket: 'sock_shed_cart_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(13), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_shed_repair_porch',
      kind: 'door',
      socket: 'sock_repair_porch_door',
      at: Object.freeze([toLocalX(B), toLocalY(12), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_tool_mending',
      kind: 'station',
      domain: 'farm_tool_repair',
      socket: 'sock_tool_mending_bench',
      at: Object.freeze([toLocalX(B + 10), 0.85, toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'control_tool_sign',
      kind: 'control',
      socket: 'sock_tool_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_hayloft_hoist',
      kind: 'control',
      socket: 'sock_hayloft_hoist',
      at: Object.freeze([toLocalX(HOIST_X), toLocalY(HOIST_Y), toLocalZ(HOIST_Z)]),
      node: HOIST_KEY,
    }),
    Object.freeze({
      id: 'text_shed_plaque',
      kind: 'text',
      socket: 'sock_shed_cart_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'tool_thatch_shed',
  name: '农田茅草农具棚',
  nameEn: 'Thick-Thatched Heavy-Timber Farm Tool and Forage Shed',
  lore: '青石矮基撑起粗壮杉木梁柱、暖泥灰墙与厚实金黄茅草坡顶的双层农具棚，南向双开马车大门与东侧修具敞廊贯通室内，内设连续通达二层干草储物阁楼的实木楼梯，檐下悬暖黄铁艺挂灯与农具招牌，西侧置干砌青石接雨洗具石槽。',
  category: 'building',
  domain: 'buildings_rural',
  polityId: 'kingdom_morningstar',
  buildingRole: 'farm_tool_shed',
  massingTopology: 'lean_to_barn',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'c10',
    'rural_building',
    'tool_shed',
    'thatch_roof',
    'slow_life',
    'p3b09',
  ]),
});

function carveBarnWindowZ(g, cx, y0, wallZ, halfW, totalH, timberCol, shutterCol, stoneCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sZ0, cx + halfW + 1, y0, sZ1, stoneCol);
  g.box(cx - halfW - 1, y0 + totalH + 1, sZ0, cx + halfW + 1, y0 + totalH + 2, sZ1, timberCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, timberCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + totalH, wallZ + 1, timberCol);
  const shZ = outDir > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 3, y0, shZ, cx - halfW - 2, y0 + totalH, shZ, shutterCol);
  g.box(cx + halfW + 2, y0, shZ, cx + halfW + 3, y0 + totalH, shZ, shutterCol);
  const mullZ = wallZ - outDir;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, timberCol);
  g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, timberCol);
}

function carveBarnWindowX(g, cz, y0, wallX, halfW, totalH, timberCol, shutterCol, stoneCol, outDir) {
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sX0, y0 - 1, cz - halfW - 1, sX1, y0, cz + halfW + 1, stoneCol);
  g.box(sX0, y0 + totalH + 1, cz - halfW - 1, sX1, y0 + totalH + 2, cz + halfW + 1, timberCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + totalH, cz - halfW - 1, timberCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 1, timberCol);
  const shX = outDir > 0 ? wallX + 1 : wallX - 1;
  g.box(shX, y0, cz - halfW - 3, shX, y0 + totalH, cz - halfW - 2, shutterCol);
  g.box(shX, y0, cz + halfW + 2, shX, y0 + totalH, cz + halfW + 3, shutterCol);
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, timberCol);
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, timberCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Pastoral farmland timber, bluestone & golden-thatch palette
  const bluestone = paint('ashlar', 0x596268);
  const bluestoneLight = paint('ashlar', 0x768087);
  const earthCobble = paint('tile', 0x6b6052);
  const mudPlaster = paint('plaster', 0xd8c7a8);
  const cedarTimber = paint('timber', 0x5c3c24);
  const cedarDark = paint('timber', 0x3f2716);
  const barnPlank = paint('timber', 0x8b623d);
  const shutterOak = paint('timber', 0x734222);
  const thatchGold = paint('thatch', 0xc9a354);
  const thatchDeep = paint('thatch', 0xa68139);
  const forgeBrick = paint('ashlar', 0x874b3a);
  const ironDark = paint('metal', 0x2f333a);
  const brassGold = paint('metal', 0xd1a345);
  const warmLamp = 0xffcf6e;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & TWO-STORY CEDAR HALF-TIMBER BARN SHELL
  // =========================================================================
  // Flush ground slab strictly at gy = 0 (main barn + East porch + West trough apron)
  g.box(A - 10, 0, C - 2, PORCH_X + 1, 0, D + 4, earthCobble);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, barnPlank);

  // Perimeter warm mud-plaster walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, mudPlaster);
  g.box(A, 1, D - 3, B, PLATE, D, mudPlaster);
  g.box(A, 1, C, A + 3, PLATE, D, mudPlaster);
  g.box(B - 3, 1, C, B, PLATE, D, mudPlaster);

  // Bluestone lower plinth dado (gy = 1..7) around all 4 exterior faces
  g.box(A - 1, 1, C - 1, B + 1, 7, C, bluestone);
  g.box(A - 1, 1, D, B + 1, 7, D + 1, bluestone);
  g.box(A - 1, 1, C - 1, A, 7, D + 1, bluestone);
  g.box(B, 1, C - 1, B + 1, 7, D + 1, bluestone);

  // Clear Story 1 tool barn & Story 2 forage hayloft cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Story 2 hayloft plank floor slab at gy = FLOOR2 - 1..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, barnPlank);

  // Heavy cedar corner posts, intermediate timber studs & horizontal belt/eaves plates
  for (const px of [A, 44, 82, B]) {
    g.box(px - 1, 1, D, px + 1, PLATE, D + 1, cedarTimber);
    g.box(px - 1, 1, C - 1, px + 1, PLATE, C, cedarTimber);
  }
  for (const pz of [C, 46, 70, D]) {
    g.box(A - 1, 1, pz - 1, A, PLATE, pz + 1, cedarTimber);
    g.box(B, 1, pz - 1, B + 1, PLATE, pz + 1, cedarTimber);
  }
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C, cedarDark);
  g.box(A - 2, FLOOR2 - 1, D, B + 2, FLOOR2 + 1, D + 2, cedarDark);
  g.box(A - 2, FLOOR2 - 1, C - 2, A, FLOOR2 + 1, D + 2, cedarDark);
  g.box(B, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, cedarDark);

  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE + 1, C + 1, cedarDark);
  g.box(A - 3, PLATE - 1, D - 1, B + 3, PLATE + 1, D + 3, cedarDark);
  g.box(A - 3, PLATE - 1, C - 3, A + 1, PLATE + 1, D + 3, cedarDark);
  g.box(B - 1, PLATE - 1, C - 3, B + 3, PLATE + 1, D + 3, cedarDark);

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 34-STEP CEDAR LOFT STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 35, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..34 (top tread flush with FLOOR2 = 34)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 70 down to 37
    const treadCol = s % 2 === 0 ? barnPlank : shadeColorHex(0x8b623d, 0.92);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 26), sz);
  }
  // Story 2 hayloft cedar safety balustrade seated solidly on uncut Story 2 slab
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 37, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, cedarTimber);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 5, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, cedarTimber);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS & WARM NIGHT-GLOW LANTERNS
  // =========================================================================
  // Main South (+Z = D) cart-bay double doorway: 2.20m wide x 2.60m tall, zero glass
  const doorHalf = Math.floor(DOOR_W / 2); // 11
  g.clearBox(MID - doorHalf, 1, D - 4, MID + doorHalf, DOOR_H, D + 3);
  g.box(MID - doorHalf - 2, 1, D - 1, MID - doorHalf - 1, DOOR_H + 2, D + 2, cedarDark);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 2, DOOR_H + 2, D + 2, cedarDark);
  g.box(MID - doorHalf - 3, DOOR_H + 1, D - 1, MID + doorHalf + 3, DOOR_H + 3, D + 2, cedarDark);
  // Overhanging thatched cart-bay doorway porch hood (grounded bracketed rafters)
  for (let dz = 0; dz <= 6; dz += 1) {
    const hy = DOOR_H + 8 - Math.floor(dz * 0.5);
    g.box(MID - doorHalf - 4, hy, D + 1 + dz, MID + doorHalf + 4, hy + 1, D + 1 + dz, dz % 2 === 0 ? thatchGold : thatchDeep);
  }
  // Warm night-glow wrought-iron lanterns flanking South cart-bay entrance
  for (const lx of [48, 78]) {
    g.box(lx, 22, D + 2, lx + 1, 25, D + 3, warmLamp, 'emissive_lamp');
    g.box(lx - 1, 26, D + 1, lx + 2, 26, D + 4, ironDark, 'metal');
    g.box(lx, 21, D + 1, lx + 1, 21, D + 3, ironDark, 'metal');
  }

  // Secondary East (+X = B) repair-porch doorway: 1.60m wide x 2.40m tall, zero glass
  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 8
  g.clearBox(B - 4, 1, SIDE_DOOR_Z - sideHalf, B + 3, SIDE_DOOR_H, SIDE_DOOR_Z + sideHalf);
  g.box(B - 1, 1, SIDE_DOOR_Z - sideHalf - 2, B + 2, SIDE_DOOR_H + 2, SIDE_DOOR_Z - sideHalf - 1, cedarDark);
  g.box(B - 1, 1, SIDE_DOOR_Z + sideHalf + 1, B + 2, SIDE_DOOR_H + 2, SIDE_DOOR_Z + sideHalf + 2, cedarDark);
  g.box(B - 1, SIDE_DOOR_H + 1, SIDE_DOOR_Z - sideHalf - 3, B + 2, SIDE_DOOR_H + 3, SIDE_DOOR_Z + sideHalf + 3, cedarDark);

  // =========================================================================
  // 4. EAST LEAN-TO TOOL-REPAIR PORCH, FORGE FLUE & WEST DRY RAINWATER TROUGH
  // =========================================================================
  // Grounded cedar lean-to porch posts (down to gy = 0)
  for (const pz of [28, 52, 82]) {
    g.box(PORCH_X - 2, 1, pz - 1, PORCH_X, 31, pz + 1, cedarTimber);
    g.box(PORCH_X - 2, 1, pz - 1, PORCH_X, 4, pz + 1, bluestone);
    g.box(B + 1, 30, pz - 1, PORCH_X, 32, pz + 1, cedarDark);
  }
  g.box(PORCH_X - 2, 30, 27, PORCH_X, 32, 83, cedarDark);
  // Sloped thick golden-straw lean-to roof over East tool-repair porch
  for (let dx = 0; dx <= 18; dx += 1) {
    const ry = 39 - Math.floor(dx * 0.42);
    const col = dx % 3 === 0 ? thatchDeep : thatchGold;
    g.box(B + 1 + dx, ry, 27, B + 1 + dx, ry + 2, 83, col);
  }
  // Warm night lantern hung under East repair porch beam
  g.box(PORCH_X - 4, 26, 64, PORCH_X - 3, 29, 65, warmLamp, 'emissive_lamp');
  g.box(PORCH_X - 4, 29, 64, PORCH_X - 3, 30, 65, ironDark, 'metal');

  // Compact bluestone-and-brick tool-mending forge with continuous hollow vertical flue
  g.box(B + 1, 1, 30, B + 10, 32, 42, forgeBrick);
  g.box(B + 2, 33, 31, B + 9, 94, 41, bluestone);
  g.box(B + 1, 94, 30, B + 10, 96, 42, bluestoneLight);
  g.clearBox(B + 4, 6, 34, B + 7, 98, 38);
  // Grounded oak-stump blacksmith mending anvil beside forge
  g.box(B + 11, 1, 46, B + 14, 6, 49, cedarTimber);
  g.box(B + 11, 7, 45, B + 14, 9, 50, ironDark, 'metal');

  // West (-X) dry-masonry bluestone rainwater tool-washing trough (ZERO baked water voxels!)
  g.box(A - 9, 1, 44, A - 1, 8, 66, bluestone);
  g.box(A - 9, 8, 44, A - 1, 9, 66, bluestoneLight);
  g.clearBox(A - 7, 3, 46, A - 3, 10, 64);
  // Projecting thatched tool-rack hood above West trough
  for (let dx = 0; dx <= 8; dx += 1) {
    const hy = 31 - Math.floor(dx * 0.45);
    g.box(A - 1 - dx, hy, 42, A - 1 - dx, hy + 1, 68, dx % 2 === 0 ? thatchGold : thatchDeep);
  }

  // =========================================================================
  // 5. SHUTTERED BARN WINDOWS WITH WARM NIGHT GLOW (12 GLASS PANES)
  // =========================================================================
  // Front (+Z = D): 2 Story 1 + 2 Story 2 windows = 4 panes
  for (const wx of [34, 92]) {
    carveBarnWindowZ(g, wx, 11, D, 4, 13, cedarTimber, shutterOak, bluestoneLight, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17.5), toLocalZ(D - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
    carveBarnWindowZ(g, wx, FLOOR2 + 7, D, 4, 13, cedarTimber, shutterOak, bluestoneLight, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13.5), toLocalZ(D - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // Rear (-Z = C): 2 Story 1 + 2 Story 2 windows = 4 panes (facing -Z)
  for (const wx of [38, 88]) {
    carveBarnWindowZ(g, wx, 11, C, 4, 13, cedarTimber, shutterOak, bluestoneLight, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
    carveBarnWindowZ(g, wx, FLOOR2 + 7, C, 4, 13, cedarTimber, shutterOak, bluestoneLight, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // West (-X = A): 2 Story 2 hayloft windows = 2 panes (facing -X)
  for (const wz of [38, 72]) {
    carveBarnWindowX(g, wz, FLOOR2 + 7, A, 4, 13, cedarTimber, shutterOak, bluestoneLight, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 13.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // East (+X = B): 2 Story 2 hayloft windows = 2 panes (facing +X)
  for (const wz of [54, 74]) {
    carveBarnWindowX(g, wz, FLOOR2 + 7, B, 4, 13, cedarTimber, shutterOak, bluestoneLight, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 13.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. THICK GOLDEN-STRAW THATCHED GABLE ROOF & NORTH HAYLOFT HOIST BEAM
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 30
  const halfX = Math.floor((B - A) / 2); // 43
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    // Softly rounded thick rural thatch profile
    const halfSpan = Math.max(3, Math.round((halfX + 5) * Math.pow(1 - t, 0.85)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 2;
    const col = isRidge ? thatchDeep : (dy % 3 === 0 ? thatchDeep : thatchGold);
    g.box(MID - halfSpan, gy, C - 4, MID - halfSpan + 3, gy, D + 4, col);
    g.box(MID + halfSpan - 3, gy, C - 4, MID + halfSpan, gy, D + 4, col);
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 4, MID + halfSpan, gy + 1, D + 4, thatchDeep);
    }
    // Front & Rear warm mud-plaster gable walls
    const gableW = Math.max(0, halfSpan - 4);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 2, MID + gableW, gy, D, mudPlaster);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 2, mudPlaster);
    }
  }
  // Cedar ridge pole & brass tie-pegs along thatched crown
  g.box(MID - 1, RIDGE_Y + 2, C - 4, MID + 1, RIDGE_Y + 3, D + 4, cedarDark);
  for (const rz of [C + 4, 42, 68, D - 4]) {
    g.box(MID - 3, RIDGE_Y + 2, rz, MID + 3, RIDGE_Y + 4, rz, brassGold, 'metal');
  }
  // Projecting North gable hayloft timber hoist beam (supporting `thatch_shed_hoist_hook`)
  g.box(MID - 1, HOIST_Y + 3, HOIST_Z - 2, MID + 1, HOIST_Y + 5, C + 2, cedarDark);
  // Warm interior hayloft gable lantern
  g.box(MID, PLATE + 8, D - 4, MID + 1, PLATE + 10, D - 3, warmLamp, 'emissive_lamp');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `HOIST_KEY`)
  // =========================================================================
  // Submesh 1: `thatch_shed_tool_sign` (swinging iron & oak sickle-and-hoe signboard)
  g.box(SIGN_X - 1, SIGN_Y + 3, D, SIGN_X + 1, SIGN_Y + 4, SIGN_Z + 2, ironDark, 'metal');
  g.box(SIGN_X - 2, SIGN_Y, SIGN_Z, SIGN_X - 2, SIGN_Y + 3, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X + 2, SIGN_Y, SIGN_Z, SIGN_X + 2, SIGN_Y + 3, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 3, SIGN_Y - 4, SIGN_Z, SIGN_X + 3, SIGN_Y, SIGN_Z, shutterOak, SIGN_KEY);
  g.box(SIGN_X - 2, SIGN_Y - 3, SIGN_Z, SIGN_X + 1, SIGN_Y - 1, SIGN_Z, brassGold, SIGN_KEY);

  // Submesh 2: `thatch_shed_hoist_hook` (iron hayloft hoist pulley & bale hook)
  g.box(HOIST_X, HOIST_Y + 1, HOIST_Z, HOIST_X, HOIST_Y + 3, HOIST_Z, ironDark, HOIST_KEY);
  g.box(HOIST_X - 1, HOIST_Y - 2, HOIST_Z - 2, HOIST_X + 1, HOIST_Y + 1, HOIST_Z + 2, ironDark, HOIST_KEY);
  g.box(HOIST_X, HOIST_Y - 1, HOIST_Z, HOIST_X, HOIST_Y, HOIST_Z, brassGold, HOIST_KEY);
  g.box(HOIST_X, HOIST_Y - 5, HOIST_Z, HOIST_X, HOIST_Y - 2, HOIST_Z, ironDark, HOIST_KEY);
  g.box(HOIST_X - 1, HOIST_Y - 6, HOIST_Z, HOIST_X + 1, HOIST_Y - 5, HOIST_Z, ironDark, HOIST_KEY);

  // =========================================================================
  // 8. PHYSICALLY BRACKETED WEATHER CURTAINS ON EAST PORCH (2 CLOTH PARTS)
  // =========================================================================
  for (const bz of [46, 76]) {
    g.box(PORCH_X + 1, 30, bz - 4, PORCH_X + 1, 31, bz + 4, ironDark, 'metal');
    g.box(PORCH_X - 1, 30, bz - 3, PORCH_X + 1, 31, bz - 3, ironDark, 'metal');
    g.box(PORCH_X - 1, 30, bz + 3, PORCH_X + 1, 31, bz + 3, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(PORCH_X + 1), toLocalY(30), toLocalZ(46)]),
      size: Object.freeze([0.75, 1.55]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xc9a354,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PORCH_X + 1), toLocalY(30), toLocalZ(76)]),
      size: Object.freeze([0.75, 1.55]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8b623d,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.8,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.14,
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
      if (buf && (buf.materialKey === SIGN_KEY || buf.materialKey === HOIST_KEY)) {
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
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
