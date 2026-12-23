/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p3b_c10_frm_tool_thatch_shed.js
 * Session 5 Unified Variant B In-Place 6.25cm Craft Upgrade (Wave U1F01 / Seat 4):
 * `c10_frm_tool_thatch_shed` - 农田茅草农具棚 / 农具茅草棚
 * (Thick-Thatched Heavy-Timber Farm Tool and Forage Shed).
 *
 * Preserves 100% of original silhouette, dual portals, 2-story loft staircase,
 * east lean-to forge porch, west dry rainwater trough, 12 glassPanes, 2 clothParts,
 * 2 movable kineticParts (`thatch_shed_tool_sign`, `thatch_shed_hoist_hook`),
 * all 5 interactionSockets, and top-level static exports (`entryId`, `spec`,
 * `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`).
 * Upgraded in-place from 0.10m to 0.0625m (1/16m) with `ArchitecturalRelief`
 * (`wallFrame`, `steppedPier`, `archRing`) and layered `paint()` surface craft.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  steppedPier,
  archRing,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_frm_tool_thatch_shed';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B micro-architectural craft
const GRID_W = 218; // 13.625m width (West dry trough + main barn + East lean-to forge porch)
const GRID_H = 173; // 10.8125m height (2 stories + thick thatched roof + forge chimney)
const GRID_D = 186; // 11.625m depth (North hoist beam + main barn + South thatch hood)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 54; // Story 2 hay & forage storage loft at 3.375m
const PLATE = 102; // Eaves wall plate at 6.375m (3.00m hayloft height)
const RIDGE_Y = 150; // Thick golden-straw thatched ridge at 9.375m

// Main timber barn footprint (8.625m x 6.625m)
const A = 32;
const B = 170;
const C = 35;
const D = 141;
const MID = 101;
const MID_Z = 88;

// East open lean-to tool-repair porch extent
const PORCH_X = B + 29; // 199

// Dual unobstructed portals
const DOOR_W = 35; // 2.1875m clear width
const DOOR_H = 42; // 2.625m clear height
const SIDE_DOOR_Z = 102;
const SIDE_DOOR_W = 26; // 1.625m clear width
const SIDE_DOOR_H = 38; // 2.375m clear height

// Continuous walkable 54-step cedar staircase along West interior wall (ascending South->North)
const STAIR_X = A + 6; // 38
const STAIR_W = 19; // 1.1875m clear stair width
const STAIR_Z_START = 112; // South bottom step
const STAIR_TREADS = 54; // 54 risers of 0.0625m = 3.375m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'thatch_shed_tool_sign';
const HOIST_KEY = 'thatch_shed_hoist_hook';
const SIGN_X = 128;
const SIGN_Y = 45;
const SIGN_Z = D + 8; // 149
const HOIST_X = MID; // 101
const HOIST_Y = PLATE + 19; // 121 (7.5625m under North gable hayloft hoist beam)
const HOIST_Z = C - 10; // 25

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.375m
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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 19) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 26) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_repair_porch_door',
      role: 'tool_repair_porch_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PORCH_X + 10), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 5), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PORCH_X + 16), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_tool_mending_bench',
      role: 'farm_tool_repair_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 16), y: 0, z: toLocalZ(86) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 16), y: 0, z: toLocalZ(77) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 16), y: 0, z: toLocalZ(93) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_tool_sign',
      role: 'tool_shed_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_hayloft_hoist',
      role: 'hayloft_hoist_hook_control',
      part: HOIST_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z - 10) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(HOIST_X), y: 0, z: toLocalZ(HOIST_Z - 16) }),
        facingRad: 0,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 5), toLocalZ(SIGN_Z)]),
    amplitude: 0.14,
    speed: 0.85,
  }),
  Object.freeze({
    node: HOIST_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(HOIST_X), toLocalY(HOIST_Y + 3), toLocalZ(HOIST_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(21), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_shed_repair_porch',
      kind: 'door',
      socket: 'sock_repair_porch_door',
      at: Object.freeze([toLocalX(B), toLocalY(19), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_tool_mending',
      kind: 'station',
      domain: 'farm_tool_repair',
      socket: 'sock_tool_mending_bench',
      at: Object.freeze([toLocalX(B + 16), 0.85, toLocalZ(77)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 6), toLocalZ(D + 3)]),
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
    'variant_b_625',
  ]),
});

function stampDiagonalBrace(stamp, u0, v0, u1, v1, col) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v - 1, 0, u + 1, v + 1, 1, col);
  }
}

function carveBarnWindowZ(g, cx, y0, wallZ, halfW, totalH, timberCol, darkTimber, shutterCol, shutterDark, stoneCol, ironCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);

  // Deep projecting beveled bluestone window sill & timber lintel
  const sZ0 = outDir > 0 ? wallZ - 2 : wallZ - 3;
  const sZ1 = outDir > 0 ? wallZ + 3 : wallZ + 2;
  g.box(cx - halfW - 2, y0 - 2, sZ0, cx + halfW + 2, y0, sZ1, stoneCol);
  g.box(cx - halfW - 1, y0 - 3, outDir > 0 ? wallZ + 1 : wallZ - 2, cx + halfW + 1, y0 - 2, outDir > 0 ? wallZ + 2 : wallZ - 1, stoneCol);
  g.box(cx - halfW - 2, y0 + totalH + 1, sZ0, cx + halfW + 2, y0 + totalH + 3, sZ1, darkTimber);
  // Window side jambs
  g.box(cx - halfW - 2, y0, wallZ - 2, cx - halfW - 1, y0 + totalH, wallZ + 1, timberCol);
  g.box(cx + halfW + 1, y0, wallZ - 2, cx + halfW + 2, y0 + totalH, wallZ + 1, timberCol);

  // Slatted oak shutters with forged-iron strap hinges
  const shZ = outDir > 0 ? wallZ + 1 : wallZ - 1;
  const shZOut = outDir > 0 ? wallZ + 2 : wallZ - 2;
  g.box(cx - halfW - 6, y0, shZ, cx - halfW - 3, y0 + totalH, shZOut, shutterCol);
  g.box(cx + halfW + 3, y0, shZ, cx + halfW + 6, y0 + totalH, shZOut, shutterCol);
  // Shutter cross-battens & iron strap hinges
  for (const hy of [y0 + 3, y0 + totalH - 4]) {
    g.box(cx - halfW - 6, hy, shZOut, cx - halfW - 2, hy + 1, shZOut, ironCol, 'metal');
    g.box(cx + halfW + 2, hy, shZOut, cx + halfW + 6, hy + 1, shZOut, ironCol, 'metal');
  }
  g.box(cx - halfW - 5, y0 + 5, shZOut, cx - halfW - 4, y0 + totalH - 5, shZOut, shutterDark);
  g.box(cx + halfW + 4, y0 + 5, shZOut, cx + halfW + 5, y0 + totalH - 5, shZOut, shutterDark);

  // Deep-set cross mullions
  const mullZ = wallZ - outDir * 2;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, darkTimber);
  g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, darkTimber);
}

function carveBarnWindowX(g, cz, y0, wallX, halfW, totalH, timberCol, darkTimber, shutterCol, shutterDark, stoneCol, ironCol, outDir) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);

  const sX0 = outDir > 0 ? wallX - 2 : wallX - 3;
  const sX1 = outDir > 0 ? wallX + 3 : wallX + 2;
  g.box(sX0, y0 - 2, cz - halfW - 2, sX1, y0, cz + halfW + 2, stoneCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 2, y0 - 3, cz - halfW - 1, outDir > 0 ? wallX + 2 : wallX - 1, y0 - 2, cz + halfW + 1, stoneCol);
  g.box(sX0, y0 + totalH + 1, cz - halfW - 2, sX1, y0 + totalH + 3, cz + halfW + 2, darkTimber);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 1, y0 + totalH, cz - halfW - 1, timberCol);
  g.box(wallX - 2, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 2, timberCol);

  const shX = outDir > 0 ? wallX + 1 : wallX - 1;
  const shXOut = outDir > 0 ? wallX + 2 : wallX - 2;
  g.box(shX, y0, cz - halfW - 6, shXOut, y0 + totalH, cz - halfW - 3, shutterCol);
  g.box(shX, y0, cz + halfW + 3, shXOut, y0 + totalH, cz + halfW + 6, shutterCol);
  for (const hy of [y0 + 3, y0 + totalH - 4]) {
    g.box(shXOut, hy, cz - halfW - 6, shXOut, hy + 1, cz - halfW - 2, ironCol, 'metal');
    g.box(shXOut, hy, cz + halfW + 2, shXOut, hy + 1, cz + halfW + 6, ironCol, 'metal');
  }
  g.box(shXOut, y0 + 5, cz - halfW - 5, shXOut, y0 + totalH - 5, cz - halfW - 4, shutterDark);
  g.box(shXOut, y0 + 5, cz + halfW + 4, shXOut, y0 + totalH - 5, cz + halfW + 5, shutterDark);

  const mullX = wallX - outDir * 2;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, darkTimber);
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, darkTimber);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Rich Variant B 6.25cm pastoral timber, damp bluestone & layered thatch palette
  const bluestoneDamp = paint('ashlar', 0x454e54);
  const bluestone = paint('ashlar', 0x596268);
  const bluestoneLight = paint('ashlar', 0x768087);
  const mortarJoint = paint('plaster', 0x999387);
  const earthCobble = paint('tile', 0x6b6052);
  const earthCobbleWet = paint('tile', 0x52493d);
  const mudPlaster = paint('plaster', 0xd8c7a8);
  const mudPlasterDamp = paint('plaster', 0xbaa889);
  const cedarTimber = paint('timber', 0x5c3c24);
  const cedarDark = paint('timber', 0x3f2716);
  const cedarEndgrain = paint('endgrain', 0x785334);
  const barnPlank = paint('timber', 0x8b623d);
  const barnPlankAlt = paint('timber', 0x7c5634);
  const shutterOak = paint('timber', 0x734222);
  const shutterOakDark = paint('timber', 0x573018);
  const thatchGold = paint('thatch', 0xc9a354);
  const thatchMid = paint('thatch', 0xb89246);
  const thatchDeep = paint('thatch', 0xa68139);
  const thatchShadow = paint('thatch', 0x87672c);
  const forgeBrick = paint('ashlar', 0x874b3a);
  const forgeBrickDark = paint('ashlar', 0x69372a);
  const ironDark = paint('metal', 0x2f333a);
  const ironHighlight = paint('metal', 0x545a66);
  const brassGold = paint('metal', 0xd1a345);
  const warmLamp = 0xffcf6e;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & TWO-STORY CEDAR HALF-TIMBER BARN SHELL
  // =========================================================================
  // Flush ground slab strictly at gy = 0 (main barn + East porch + West trough apron)
  g.box(A - 16, 0, C - 3, PORCH_X + 2, 0, D + 6, earthCobble);
  g.box(A - 16, 0, 68, A, 0, 108, earthCobbleWet);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, barnPlank);

  // Perimeter warm mud-plaster walls (6 voxels = 0.375m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 5, mudPlaster);
  g.box(A, 1, D - 5, B, PLATE, D, mudPlaster);
  g.box(A, 1, C, A + 5, PLATE, D, mudPlaster);
  g.box(B - 5, 1, C, B, PLATE, D, mudPlaster);

  // Subtle damp splash plaster band directly above the bluestone plinth (gy = 12..17)
  g.box(A, 12, C, B, 17, C + 1, mudPlasterDamp);
  g.box(A, 12, D - 1, B, 17, D, mudPlasterDamp);
  g.box(A, 12, C, A + 1, 17, D, mudPlasterDamp);
  g.box(B - 1, 12, C, B, 17, D, mudPlasterDamp);

  // Layered bluestone lower plinth dado (gy = 1..11) with damp base & dressed water-table cap
  g.box(A - 2, 1, C - 2, B + 2, 5, C, bluestoneDamp);
  g.box(A - 2, 1, D, B + 2, 5, D + 2, bluestoneDamp);
  g.box(A - 2, 1, C - 2, A, 5, D + 2, bluestoneDamp);
  g.box(B, 1, C - 2, B + 2, 5, D + 2, bluestoneDamp);

  g.box(A - 1, 6, C - 1, B + 1, 10, C, bluestone);
  g.box(A - 1, 6, D, B + 1, 10, D + 1, bluestone);
  g.box(A - 1, 6, C - 1, A, 10, D + 1, bluestone);
  g.box(B, 6, C - 1, B + 1, 10, D + 1, bluestone);

  g.box(A - 2, 11, C - 2, B + 2, 11, C, bluestoneLight);
  g.box(A - 2, 11, D, B + 2, 11, D + 2, bluestoneLight);
  g.box(A - 2, 11, C - 2, A, 11, D + 2, bluestoneLight);
  g.box(B, 11, C - 2, B + 2, 11, D + 2, bluestoneLight);

  // Clear Story 1 tool barn & Story 2 forage hayloft cleanly
  g.clearBox(A + 6, 1, C + 6, B - 6, FLOOR2 - 3, D - 6);
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Story 2 hayloft plank floor slab at gy = FLOOR2 - 2..FLOOR2
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, barnPlank);

  // =========================================================================
  // 1B. ARCHITECTURAL RELIEF: WALL FRAMES, STEPPED PIERS & TIMBER BRACING
  // =========================================================================
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  // Stepped corner stone-and-timber piers + intermediate bay pilasters (Story 1 & Story 2)
  for (const px of [A + 2, 70, 132, B - 2]) {
    steppedPier(frontWall, {
      center: px,
      base: 1,
      spring: FLOOR2 - 2,
      half: 2,
      stone: px === A + 2 || px === B - 2 ? bluestone : cedarTimber,
      trim: px === A + 2 || px === B - 2 ? bluestoneLight : cedarDark,
    });
    steppedPier(frontWall, {
      center: px,
      base: FLOOR2 + 2,
      spring: PLATE - 2,
      half: 2,
      stone: cedarTimber,
      trim: cedarDark,
    });
    steppedPier(rearWall, {
      center: px,
      base: 1,
      spring: FLOOR2 - 2,
      half: 2,
      stone: px === A + 2 || px === B - 2 ? bluestone : cedarTimber,
      trim: px === A + 2 || px === B - 2 ? bluestoneLight : cedarDark,
    });
    steppedPier(rearWall, {
      center: px,
      base: FLOOR2 + 2,
      spring: PLATE - 2,
      half: 2,
      stone: cedarTimber,
      trim: cedarDark,
    });
  }

  for (const pz of [C + 2, 74, 112, D - 2]) {
    steppedPier(westWall, {
      center: pz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 2,
      stone: pz === C + 2 || pz === D - 2 ? bluestone : cedarTimber,
      trim: pz === C + 2 || pz === D - 2 ? bluestoneLight : cedarDark,
    });
    steppedPier(westWall, {
      center: pz,
      base: FLOOR2 + 2,
      spring: PLATE - 2,
      half: 2,
      stone: cedarTimber,
      trim: cedarDark,
    });
    steppedPier(eastWall, {
      center: pz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 2,
      stone: pz === C + 2 || pz === D - 2 ? bluestone : cedarTimber,
      trim: pz === C + 2 || pz === D - 2 ? bluestoneLight : cedarDark,
    });
    steppedPier(eastWall, {
      center: pz,
      base: FLOOR2 + 2,
      spring: PLATE - 2,
      half: 2,
      stone: cedarTimber,
      trim: cedarDark,
    });
  }

  // Diagonal half-timber knee-braces framing upper wall bays
  for (const wf of [frontWall, rearWall]) {
    stampDiagonalBrace(wf, A + 4, PLATE - 14, A + 14, PLATE - 3, cedarTimber);
    stampDiagonalBrace(wf, B - 4, PLATE - 14, B - 14, PLATE - 3, cedarTimber);
    stampDiagonalBrace(wf, 72, PLATE - 14, 82, PLATE - 3, cedarTimber);
    stampDiagonalBrace(wf, 130, PLATE - 14, 120, PLATE - 3, cedarTimber);
  }
  for (const wf of [westWall, eastWall]) {
    stampDiagonalBrace(wf, C + 4, PLATE - 14, C + 14, PLATE - 3, cedarTimber);
    stampDiagonalBrace(wf, D - 4, PLATE - 14, D - 14, PLATE - 3, cedarTimber);
  }

  // Horizontal story-2 timber belt course & eaves wall plates
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, C, cedarDark);
  g.box(A - 3, FLOOR2 - 2, D, B + 3, FLOOR2 + 1, D + 3, cedarDark);
  g.box(A - 3, FLOOR2 - 2, C - 3, A, FLOOR2 + 1, D + 3, cedarDark);
  g.box(B, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, D + 3, cedarDark);

  g.box(A - 5, PLATE - 2, C - 5, B + 5, PLATE + 1, C + 1, cedarDark);
  g.box(A - 5, PLATE - 2, D - 1, B + 5, PLATE + 1, D + 5, cedarDark);
  g.box(A - 5, PLATE - 2, C - 5, A + 1, PLATE + 1, D + 5, cedarDark);
  g.box(B - 1, PLATE - 2, C - 5, B + 5, PLATE + 1, D + 5, cedarDark);

  // Exposed eaves rafter tails with cut end-grain tips along North & South eaves
  for (let rx = A - 4; rx <= B + 4; rx += 9) {
    g.box(rx, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 6, cedarTimber);
    g.box(rx, PLATE - 3, D + 6, rx + 1, PLATE - 1, D + 6, cedarEndgrain);
    g.box(rx, PLATE - 3, C - 6, rx + 1, PLATE - 1, C - 1, cedarTimber);
    g.box(rx, PLATE - 3, C - 6, rx + 1, PLATE - 1, C - 6, cedarEndgrain);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 54-STEP CEDAR LOFT STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  g.clearBox(STAIR_X - 2, FLOOR2 - 3, 55, STAIR_X + STAIR_W + 2, FLOOR2 + 3, STAIR_Z_START + 6);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..54 (top tread flush with FLOOR2 = 54)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 112 down to 59
    const treadCol = s % 2 === 0 ? barnPlank : barnPlankAlt;
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 3, sy + 42), sz);
  }
  // Story 2 hayloft cedar safety balustrade with corner newel posts
  g.box(STAIR_X + STAIR_W + 3, FLOOR2 + 1, 59, STAIR_X + STAIR_W + 4, FLOOR2 + 13, STAIR_Z_START + 8, cedarTimber);
  g.box(STAIR_X + STAIR_W + 3, FLOOR2 + 13, 59, STAIR_X + STAIR_W + 4, FLOOR2 + 14, STAIR_Z_START + 8, cedarDark);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 7, STAIR_X + STAIR_W + 4, FLOOR2 + 13, STAIR_Z_START + 8, cedarTimber);
  g.box(STAIR_X, FLOOR2 + 13, STAIR_Z_START + 7, STAIR_X + STAIR_W + 4, FLOOR2 + 14, STAIR_Z_START + 8, cedarDark);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS, ARCH RING & WARM NIGHT-GLOW LANTERNS
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 17
  // Decorative bluestone relieving arch crowning the South cart-bay entrance
  archRing(frontWall, {
    center: MID,
    spring: DOOR_H - 9,
    radius: 17,
    thickness: 3,
    depth: 3,
    stone: bluestone,
    joint: mortarJoint,
    key: bluestoneLight,
  });

  // Main South (+Z = D) cart-bay double doorway: 2.1875m wide x 2.625m tall, zero glass
  g.clearBox(MID - doorHalf, 1, D - 6, MID + doorHalf, DOOR_H, D + 5);
  g.box(MID - doorHalf - 3, 1, D - 2, MID - doorHalf - 1, DOOR_H + 3, D + 3, cedarDark);
  g.box(MID + doorHalf + 1, 1, D - 2, MID + doorHalf + 3, DOOR_H + 3, D + 3, cedarDark);
  g.box(MID - doorHalf - 5, DOOR_H + 1, D - 2, MID + doorHalf + 5, DOOR_H + 4, D + 3, cedarDark);
  // Forged-iron door hinge straps & bolt plates on both cart-bay jambs
  for (const hy of [10, 24, 36]) {
    g.box(MID - doorHalf - 3, hy, D + 3, MID - doorHalf - 1, hy + 1, D + 4, ironDark, 'metal');
    g.box(MID + doorHalf + 1, hy, D + 3, MID + doorHalf + 3, hy + 1, D + 4, ironDark, 'metal');
  }
  // Overhanging thatched cart-bay doorway porch hood with timber bracket corbels
  for (const bx of [MID - doorHalf - 5, MID + doorHalf + 4]) {
    g.box(bx, DOOR_H + 2, D + 2, bx + 1, DOOR_H + 9, D + 8, cedarDark);
    g.box(bx, DOOR_H + 2, D + 8, bx + 1, DOOR_H + 5, D + 9, cedarEndgrain);
  }
  for (let dz = 0; dz <= 10; dz += 1) {
    const hy = DOOR_H + 12 - Math.floor(dz * 0.5);
    const col = dz % 3 === 0 ? thatchDeep : (dz % 2 === 0 ? thatchGold : thatchMid);
    g.box(MID - doorHalf - 6, hy, D + 1 + dz, MID + doorHalf + 6, hy + 2, D + 1 + dz, col);
  }
  // Warm night-glow wrought-iron lanterns flanking South cart-bay entrance
  for (const lx of [77, 124]) {
    g.box(lx, 35, D + 3, lx + 2, 40, D + 5, warmLamp, 'emissive_lamp');
    g.box(lx - 1, 41, D + 2, lx + 3, 42, D + 6, ironDark, 'metal');
    g.box(lx, 33, D + 2, lx + 2, 34, D + 5, ironDark, 'metal');
    g.box(lx + 1, 42, D + 1, lx + 1, 44, D + 4, ironHighlight, 'metal');
  }

  // Secondary East (+X = B) repair-porch doorway: 1.625m wide x 2.375m tall, zero glass
  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 13
  g.clearBox(B - 6, 1, SIDE_DOOR_Z - sideHalf, B + 5, SIDE_DOOR_H, SIDE_DOOR_Z + sideHalf);
  g.box(B - 2, 1, SIDE_DOOR_Z - sideHalf - 3, B + 3, SIDE_DOOR_H + 3, SIDE_DOOR_Z - sideHalf - 1, cedarDark);
  g.box(B - 2, 1, SIDE_DOOR_Z + sideHalf + 1, B + 3, SIDE_DOOR_H + 3, SIDE_DOOR_Z + sideHalf + 3, cedarDark);
  g.box(B - 2, SIDE_DOOR_H + 1, SIDE_DOOR_Z - sideHalf - 5, B + 3, SIDE_DOOR_H + 4, SIDE_DOOR_Z + sideHalf + 5, cedarDark);
  for (const hy of [9, 22, 32]) {
    g.box(B + 3, hy, SIDE_DOOR_Z - sideHalf - 3, B + 4, hy + 1, SIDE_DOOR_Z - sideHalf - 1, ironDark, 'metal');
    g.box(B + 3, hy, SIDE_DOOR_Z + sideHalf + 1, B + 4, hy + 1, SIDE_DOOR_Z + sideHalf + 3, ironDark, 'metal');
  }

  // =========================================================================
  // 4. EAST LEAN-TO TOOL-REPAIR PORCH, FORGE FLUE & WEST DRY RAINWATER TROUGH
  // =========================================================================
  // Grounded cedar lean-to porch posts with stone plinth blocks & knee-braces
  for (const pz of [45, 83, 131]) {
    g.box(PORCH_X - 3, 1, pz - 2, PORCH_X, 50, pz + 2, cedarTimber);
    g.box(PORCH_X - 4, 1, pz - 3, PORCH_X + 1, 7, pz + 3, bluestone);
    g.box(PORCH_X - 4, 7, pz - 3, PORCH_X + 1, 8, pz + 3, bluestoneLight);
    g.box(B + 1, 48, pz - 2, PORCH_X + 1, 51, pz + 2, cedarDark);
    g.box(PORCH_X + 1, 48, pz - 2, PORCH_X + 1, 51, pz + 2, cedarEndgrain);
  }
  g.box(PORCH_X - 3, 48, 43, PORCH_X, 51, 133, cedarDark);
  // Exposed lean-to rafters beneath East porch thatch roof
  for (let rz = 46; rz <= 130; rz += 12) {
    for (let dx = 0; dx <= 29; dx += 1) {
      const ry = 60 - Math.floor(dx * 0.42);
      g.box(B + 1 + dx, ry, rz, B + 1 + dx, ry + 1, rz + 1, cedarTimber);
    }
  }
  // Sloped thick golden-straw lean-to roof over East tool-repair porch
  for (let dx = 0; dx <= 29; dx += 1) {
    const ry = 62 - Math.floor(dx * 0.42);
    const col = dx % 4 === 0 ? thatchDeep : (dx % 2 === 0 ? thatchGold : thatchMid);
    g.box(B + 1 + dx, ry, 43, B + 1 + dx, ry + 3, 133, col);
  }
  // Warm night lantern hung under East repair porch beam
  g.box(PORCH_X - 6, 41, 102, PORCH_X - 4, 46, 104, warmLamp, 'emissive_lamp');
  g.box(PORCH_X - 7, 46, 101, PORCH_X - 3, 48, 105, ironDark, 'metal');

  // Compact bluestone-and-brick tool-mending forge with continuous hollow vertical flue
  g.box(B + 1, 1, 48, B + 16, 51, 67, forgeBrick);
  g.box(B + 1, 1, 48, B + 16, 8, 67, bluestoneDamp);
  g.box(B + 2, 14, 52, B + 17, 24, 63, forgeBrickDark);
  g.box(B + 3, 52, 50, B + 14, 150, 65, bluestone);
  g.box(B + 2, 150, 48, B + 15, 154, 67, bluestoneLight);
  g.clearBox(B + 6, 10, 54, B + 11, 156, 61);
  // Forge hearth mouth opening & iron grate
  g.clearBox(B + 9, 15, 55, B + 17, 23, 60);
  g.box(B + 12, 15, 55, B + 15, 16, 60, ironDark, 'metal');
  // Grounded oak-stump blacksmith mending anvil beside forge
  g.box(B + 18, 1, 74, B + 23, 10, 79, cedarTimber);
  g.box(B + 18, 10, 74, B + 23, 10, 79, cedarEndgrain);
  g.box(B + 17, 11, 72, B + 24, 14, 81, ironDark, 'metal');
  g.box(B + 18, 14, 73, B + 23, 15, 80, ironHighlight, 'metal');

  // West (-X) dry-masonry bluestone rainwater tool-washing trough (ZERO baked water voxels!)
  g.box(A - 14, 1, 70, A - 1, 13, 106, bluestone);
  g.box(A - 14, 1, 70, A - 1, 4, 106, bluestoneDamp);
  g.box(A - 14, 13, 70, A - 1, 14, 106, bluestoneLight);
  g.clearBox(A - 11, 5, 74, A - 4, 16, 102);
  // Projecting thatched tool-rack hood above West trough with bracket rafters
  for (const bz of [70, 88, 106]) {
    g.box(A - 12, 42, bz - 1, A - 1, 44, bz + 1, cedarDark);
  }
  for (let dx = 0; dx <= 13; dx += 1) {
    const hy = 50 - Math.floor(dx * 0.45);
    const col = dx % 3 === 0 ? thatchDeep : thatchGold;
    g.box(A - 1 - dx, hy, 67, A - 1 - dx, hy + 2, 109, col);
  }

  // =========================================================================
  // 5. SHUTTERED BARN WINDOWS WITH WARM NIGHT GLOW (12 GLASS PANES)
  // =========================================================================
  // Front (+Z = D): 2 Story 1 + 2 Story 2 windows = 4 panes
  for (const wx of [54, 147]) {
    carveBarnWindowZ(g, wx, 18, D, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(28.5), toLocalZ(D - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
    carveBarnWindowZ(g, wx, FLOOR2 + 11, D, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 21.5), toLocalZ(D - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // Rear (-Z = C): 2 Story 1 + 2 Story 2 windows = 4 panes (facing -Z)
  for (const wx of [61, 141]) {
    carveBarnWindowZ(g, wx, 18, C, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(28.5), toLocalZ(C + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
    carveBarnWindowZ(g, wx, FLOOR2 + 11, C, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 21.5), toLocalZ(C + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // West (-X = A): 2 Story 2 hayloft windows = 2 panes (facing -X)
  for (const wz of [61, 115]) {
    carveBarnWindowX(g, wz, FLOOR2 + 11, A, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 21.5), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }
  // East (+X = B): 2 Story 2 hayloft windows = 2 panes (facing +X)
  for (const wz of [86, 118]) {
    carveBarnWindowX(g, wz, FLOOR2 + 11, B, 6, 21, cedarTimber, cedarDark, shutterOak, shutterOakDark, bluestoneLight, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + 21.5), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xdcb878,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. THICK GOLDEN-STRAW THATCHED GABLE ROOF & NORTH HAYLOFT HOIST BEAM
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 48
  const halfX = Math.floor((B - A) / 2); // 69
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    // Softly rounded thick layered rural thatch profile with subtle tier steps
    const tierStep = (dy % 8 === 0 && dy > 0 && dy < roofH - 4) ? 1 : 0;
    const halfSpan = Math.max(5, Math.round((halfX + 8) * Math.pow(1 - t, 0.85)) + tierStep);
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 3;
    const col = isRidge ? thatchDeep
      : (dy <= 4 ? thatchShadow
        : (dy % 5 === 0 ? thatchDeep : (dy % 2 === 0 ? thatchGold : thatchMid)));
    g.box(MID - halfSpan, gy, C - 6, MID - halfSpan + 5, gy, D + 6, col);
    g.box(MID + halfSpan - 5, gy, C - 6, MID + halfSpan, gy, D + 6, col);
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 6, MID + halfSpan, gy + 2, D + 6, thatchDeep);
    }
    // Front & Rear warm mud-plaster gable walls with timber gable studs
    const gableW = Math.max(0, halfSpan - 6);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 3, MID + gableW, gy, D, mudPlaster);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 3, mudPlaster);
      if (gableW >= 18 && dy % 16 < 2) {
        g.box(MID - gableW + 2, gy, D, MID + gableW - 2, gy, D + 1, cedarTimber);
        g.box(MID - gableW + 2, gy, C - 1, MID + gableW - 2, gy, C, cedarTimber);
      }
    }
  }

  // Cedar ridge pole, crossed wooden thatch-pressing poles (`压杆`) & brass tie-pegs
  g.box(MID - 2, RIDGE_Y + 3, C - 6, MID + 2, RIDGE_Y + 5, D + 6, cedarDark);
  g.box(MID - 2, RIDGE_Y + 3, C - 6, MID + 2, RIDGE_Y + 5, C - 6, cedarEndgrain);
  g.box(MID - 2, RIDGE_Y + 3, D + 6, MID + 2, RIDGE_Y + 5, D + 6, cedarEndgrain);
  for (const rz of [C + 6, 67, 109, D - 6]) {
    g.box(MID - 5, RIDGE_Y + 3, rz - 1, MID + 5, RIDGE_Y + 6, rz + 1, brassGold, 'metal');
    // Crossed cedar thatch-pressing scissor rods gripping the crown
    for (let k = 0; k <= 6; k += 1) {
      g.box(MID - 3 - k, RIDGE_Y + 5 - k, rz, MID - 2 - k, RIDGE_Y + 6 - k, rz, cedarDark);
      g.box(MID + 2 + k, RIDGE_Y + 5 - k, rz, MID + 3 + k, RIDGE_Y + 6 - k, rz, cedarDark);
    }
  }

  // Projecting North gable hayloft timber hoist beam (supporting `thatch_shed_hoist_hook`)
  g.box(MID - 2, HOIST_Y + 5, HOIST_Z - 3, MID + 2, HOIST_Y + 8, C + 3, cedarDark);
  g.box(MID - 2, HOIST_Y + 5, HOIST_Z - 3, MID + 2, HOIST_Y + 8, HOIST_Z - 3, cedarEndgrain);
  // Warm interior hayloft gable lantern
  g.box(MID - 1, PLATE + 13, D - 6, MID + 1, PLATE + 16, D - 4, warmLamp, 'emissive_lamp');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `HOIST_KEY`)
  // =========================================================================
  // Submesh 1: `thatch_shed_tool_sign` (swinging iron & oak sickle-and-hoe signboard)
  g.box(SIGN_X - 1, SIGN_Y + 5, D, SIGN_X + 1, SIGN_Y + 7, SIGN_Z + 3, ironDark, 'metal');
  g.box(SIGN_X - 3, SIGN_Y, SIGN_Z, SIGN_X - 3, SIGN_Y + 5, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X + 3, SIGN_Y, SIGN_Z, SIGN_X + 3, SIGN_Y + 5, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 5, SIGN_Y - 6, SIGN_Z, SIGN_X + 5, SIGN_Y, SIGN_Z + 1, shutterOak, SIGN_KEY);
  g.box(SIGN_X - 3, SIGN_Y - 5, SIGN_Z, SIGN_X + 2, SIGN_Y - 1, SIGN_Z + 1, brassGold, SIGN_KEY);

  // Submesh 2: `thatch_shed_hoist_hook` (iron hayloft hoist pulley & bale hook)
  g.box(HOIST_X, HOIST_Y + 2, HOIST_Z, HOIST_X, HOIST_Y + 5, HOIST_Z, ironDark, HOIST_KEY);
  g.box(HOIST_X - 2, HOIST_Y - 3, HOIST_Z - 3, HOIST_X + 2, HOIST_Y + 2, HOIST_Z + 3, ironDark, HOIST_KEY);
  g.box(HOIST_X - 1, HOIST_Y - 2, HOIST_Z - 1, HOIST_X + 1, HOIST_Y, HOIST_Z + 1, brassGold, HOIST_KEY);
  g.box(HOIST_X, HOIST_Y - 8, HOIST_Z, HOIST_X, HOIST_Y - 3, HOIST_Z, ironDark, HOIST_KEY);
  g.box(HOIST_X - 2, HOIST_Y - 10, HOIST_Z, HOIST_X + 2, HOIST_Y - 8, HOIST_Z, ironHighlight, HOIST_KEY);

  // =========================================================================
  // 8. PHYSICALLY BRACKETED WEATHER CURTAINS ON EAST PORCH (2 CLOTH PARTS)
  // =========================================================================
  for (const bz of [74, 122]) {
    g.box(PORCH_X + 1, 48, bz - 6, PORCH_X + 2, 50, bz + 6, ironDark, 'metal');
    g.box(PORCH_X - 1, 48, bz - 5, PORCH_X + 1, 50, bz - 5, ironDark, 'metal');
    g.box(PORCH_X - 1, 48, bz + 5, PORCH_X + 1, 50, bz + 5, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(PORCH_X + 2), toLocalY(48), toLocalZ(74)]),
      size: Object.freeze([0.75, 1.55]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xc9a354,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PORCH_X + 2), toLocalY(48), toLocalZ(122)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.375]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,9.875,8.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.65,"hz":3.3,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c10_frm_tool_thatch_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_frm_tool_thatch_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
