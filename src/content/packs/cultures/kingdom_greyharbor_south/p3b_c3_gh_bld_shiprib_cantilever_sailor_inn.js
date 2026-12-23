/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p3b_c3_gh_bld_shiprib_cantilever_sailor_inn.js
 * Unified Variant B Upgrade:
 * `c3_gh_bld_shiprib_cantilever_sailor_inn` - 船肋悬挑水手旅栈
 * (Ship-Rib Cantilevered Sailor Rum Tavern and Inn, Kingdom Greyharbor South) at 0.0625m (1/16m) pitch.
 *
 * Preserved Cultural Architecture & Variant B Sculptural Upgrades:
 *  1. True hollowed dual portals (`g.clearBox`): Main South (+Z) harbor tavern portal & Secondary
 *     East (+X) dockside portal; Southeast dry-carved stone live-fish basin.
 *  2. Continuous walkable 58-step teak companionway staircase connecting Floor 0 (0.0m) and
 *     cantilevered Floor 1 (3.625m) with open landings (`levels_disconnected = 0`).
 *  3. Full `paint()` surface craft & `ArchitecturalRelief` (`wallFrame`/`steppedPier`/`archRing`):
 *     1F stepped reef-stone piers, relieving arches crowning 1F tavern windows & 2F cabin windows,
 *     inverted ship-hull ribbed tarred-slate roof, cantilevered teak knee brackets, and North
 *     hollow-flue fish-grill hearth chimney with corbelled stone crown.
 *  4. Two named movable child submeshes (`sailor_inn_anchor_sign`, `sailor_inn_keel_vane`),
 *     4 bracketed maritime pennants (`clothParts`), 16 `glassPanes`, and full static exports.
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
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_gh_bld_shiprib_cantilever_sailor_inn';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.6 vs 0.10m baseline)
const S = (v) => Math.round(v * 1.6);

const GRID_W = 218; // 13.625m width
const GRID_H = 182; // 11.375m height
const GRID_D = 198; // 12.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 58; // Story 2 cantilevered teak cabin deck elevation at 3.625m
const PLATE = 112; // Inverted ship-hull springline / eaves plate at 7.00m
const RIDGE_Y = 157; // Upturned ship-keel ridge peak at 9.8125m

// Story 1 recessed reef-stone tavern hall bounds (8.81m x 6.81m)
const A = 35;
const B = 176;
const C = 38;
const D = 147;
const MID = 106;
const MID_Z = 93;

// Story 2 cantilevered teak ship-rib cabin bounds (+6 voxels = 0.375m overhang on all 4 sides)
const A2 = A - 6; // 29
const B2 = B + 6; // 182
const C2 = C - 6; // 32
const D2 = D + 6; // 153

// Dual unobstructed portals
const DOOR_W = 35; // 2.1875m clear width
const DOOR_H = 42; // 2.625m clear height
const SIDE_DOOR_Z = 93;
const SIDE_DOOR_W = 29; // 1.8125m clear width
const SIDE_DOOR_H = 40; // 2.50m clear height

// Continuous walkable 58-step teak companionway staircase along West interior wall (South->North)
const STAIR_X = A + 6; // 41
const STAIR_W = 19; // 1.1875m clear stair width
const STAIR_Z_START = 118; // South bottom step
const STAIR_TREADS = 58; // 58 risers of 0.0625m = 3.625m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'sailor_inn_anchor_sign';
const VANE_KEY = 'sailor_inn_keel_vane';
const SIGN_X = S(88); // 141
const SIGN_Y = 48;
const SIGN_Z = D2 + 8; // 161
const VANE_X = MID; // 106
const VANE_Y = RIDGE_Y + 3; // 160
const VANE_Z = D2 - 6; // 147

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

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
  interiorRoomType: 'sailor_tavern_inn',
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
      id: 'sailor_rum_taproom_1f',
      name: '一层黑朗姆酒馆大堂与烤鱼石灶厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'harbor_tavern',
      walkable: true,
    }),
    Object.freeze({
      id: 'cantilever_hammock_cabins_2f',
      name: '二层船肋悬挑水手吊床客舱',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'sailor_inn_cabins',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'sailor_tavern_inn',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tavern_entrance',
      role: 'sailor_tavern_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 19) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 26) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dockside_door',
      role: 'dockside_service_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B2 + 16), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 3), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B2 + 22), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_rum_bar',
      role: 'harbor_rum_bar_counter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_anchor_sign',
      role: 'tavern_anchor_sign_control',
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
      id: 'sock_keel_vane',
      role: 'ship_keel_windvane_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 22) }),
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
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 5), toLocalZ(SIGN_Z)]),
    amplitude: 0.15,
    speed: 0.88,
  }),
  Object.freeze({
    node: VANE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(VANE_X), toLocalY(VANE_Y + 2), toLocalZ(VANE_Z)]),
    amplitude: 3.1416,
    speed: 0.42,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tavern_main',
      kind: 'door',
      socket: 'sock_tavern_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(21), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_dockside_east',
      kind: 'door',
      socket: 'sock_dockside_door',
      at: Object.freeze([toLocalX(B), toLocalY(19), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_harbor_rum_bar',
      kind: 'station',
      domain: 'tavern_service',
      socket: 'sock_rum_bar',
      at: Object.freeze([toLocalX(MID + 22), 0.9, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_anchor_sign',
      kind: 'control',
      socket: 'sock_anchor_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_keel_vane',
      kind: 'control',
      socket: 'sock_keel_vane',
      at: Object.freeze([toLocalX(VANE_X), toLocalY(VANE_Y + 8), toLocalZ(VANE_Z)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'text_tavern_plaque',
      kind: 'text',
      socket: 'sock_tavern_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 6), toLocalZ(D + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shiprib_cantilever_sailor_inn',
  name: '船肋悬挑水手旅栈',
  nameEn: 'Teak Ship-Rib Cantilevered Sailor Rum Tavern and Inn',
  lore: '灰港南王国码头区标志性的倒扣船壳柚木悬挑水手酒馆与旅栈，一层耐风暴礁石大厅辟南北贯通酒馆门洞与东侧码头侧门，二层由弧形深色龙骨船肋托梁四向悬挑柚木客舱，倒扣柏油页岩船壳屋顶立黄铜航海风向标，全部海事旗幔均锚于实心角柱横杆且严避窗洞。',
  category: 'building',
  domain: 'cultures',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'harbor_sailor_tavern_inn',
  massingTopology: 'jettied_upper',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'cultures',
    'kingdom_greyharbor_south',
    'building',
    'tavern',
    'inn',
    'shiprib',
    'p3b07',
  ]),
});

function carveMaritimeWindowZ(g, cx, y0, wallZ, halfW, totalH, frameCol, brassCol, outDir, isFar) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(cx - halfW - 2, y0 - 2, sillZ0, cx + halfW + 2, y0, sillZ1, frameCol);
  g.box(cx - halfW - 2, y0 + totalH + 1, sillZ0, cx + halfW + 2, y0 + totalH + 3, sillZ1, frameCol);
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, frameCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 2, y0 + totalH, wallZ + 1, frameCol);
  if (!isFar) {
    const mullZ = wallZ - outDir;
    g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, brassCol, 'metal');
    g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, brassCol, 'metal');
  }
}

function carveMaritimeWindowX(g, cz, y0, wallX, halfW, totalH, frameCol, brassCol, outDir, isFar) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, cz - halfW - 2, sillX1, y0, cz + halfW + 2, frameCol);
  g.box(sillX0, y0 + totalH + 1, cz - halfW - 2, sillX1, y0 + totalH + 3, cz + halfW + 2, frameCol);
  g.box(wallX - 1, y0, cz - halfW - 2, wallX + 1, y0 + totalH, cz - halfW - 1, frameCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 2, frameCol);
  if (!isFar) {
    const mullX = wallX - outDir;
    g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, brassCol, 'metal');
    g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, brassCol, 'metal');
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Kingdom Greyharbor South maritime palette
  const seawallStone = paint('ashlar', 0x4b5458);
  const coralWall = paint('plaster', 0xd6cebc);
  const copingStone = paint('ashlar', 0xbab1a0);
  const teakPlank = paint('timber', 0x734b2e);
  const darkKeel = paint('timber', 0x3b2415);
  const honeyDeck = paint('timber', 0x8c5e38);
  const honeyDeckAlt = paint('timber', shadeColorHex(0x8c5e38, 0.92));
  const hullSlateDark = paint('tile', 0x263944);
  const hullSlateMid = paint('tile', 0x38505e);
  const brassAged = paint('metal', 0xc7983d);
  const ironDark = paint('metal', 0x2a2d33);
  const lanternAmber = 0xffc65c;

  const wallT = 6;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0), 1F REEF-STONE HALL & 2F CANTILEVERED TEAK CABIN
  // =========================================================================
  g.box(A2 - 2, 0, C2 - 2, B2 + 2, 0, D2 + 3, seawallStone);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, honeyDeck);

  // Story 1 stormproof coral-and-reef stone perimeter walls (gy = 1..FLOOR2 - 2)
  g.box(A, 1, C, B, FLOOR2 - 2, C + wallT - 1, coralWall);
  g.box(A, 1, D - wallT + 1, B, FLOOR2 - 2, D, coralWall);
  g.box(A, 1, C, A + wallT - 1, FLOOR2 - 2, D, coralWall);
  g.box(B - wallT + 1, 1, C, B, FLOOR2 - 2, D, coralWall);

  // Heavy reef-stone harbor dado & corner quoins on Story 1 (gy = 1..14)
  g.box(A - 2, 1, C - 2, B + 2, 14, C, seawallStone);
  g.box(A - 2, 1, D, B + 2, 14, D + 2, seawallStone);
  g.box(A - 2, 1, C - 2, A, 14, D + 2, seawallStone);
  g.box(B, 1, C - 2, B + 2, 14, D + 2, seawallStone);

  // Story 2 cantilevered teak cabin floor slab at gy = FLOOR2 - 1..FLOOR2
  g.box(A2, FLOOR2 - 1, C2, B2, FLOOR2, D2, teakPlank);

  // Curved dark-keel ship-rib knee brackets supporting the 2F cantilever on all 4 sides
  for (const bx of [A + 3, S(42), S(56), S(76), S(90), B - 3]) {
    g.box(bx - 2, FLOOR2 - 10, D + 1, bx + 1, FLOOR2 - 6, D + 3, darkKeel);
    g.box(bx - 2, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 2, D + 6, darkKeel);
    g.box(bx - 2, FLOOR2 - 10, C - 3, bx + 1, FLOOR2 - 6, C - 1, darkKeel);
    g.box(bx - 2, FLOOR2 - 6, C - 6, bx + 1, FLOOR2 - 2, C - 1, darkKeel);
  }
  for (const bz of [C + 6, S(44), S(72), D - 6]) {
    g.box(A - 3, FLOOR2 - 10, bz - 2, A - 1, FLOOR2 - 6, bz + 1, darkKeel);
    g.box(A - 6, FLOOR2 - 6, bz - 2, A - 1, FLOOR2 - 2, bz + 1, darkKeel);
    g.box(B + 1, FLOOR2 - 10, bz - 2, B + 3, FLOOR2 - 6, bz + 1, darkKeel);
    g.box(B + 1, FLOOR2 - 6, bz - 2, B + 6, FLOOR2 - 2, bz + 1, darkKeel);
  }

  // Story 2 cantilevered teak cabin perimeter walls (gy = FLOOR2 + 1..PLATE)
  g.box(A2, FLOOR2 + 1, C2, B2, PLATE, C2 + wallT - 1, teakPlank);
  g.box(A2, FLOOR2 + 1, D2 - wallT + 1, B2, PLATE, D2, teakPlank);
  g.box(A2, FLOOR2 + 1, C2, A2 + wallT - 1, PLATE, D2, teakPlank);
  g.box(B2 - wallT + 1, FLOOR2 + 1, C2, B2, PLATE, D2, teakPlank);

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + wallT, 1, C + wallT, B - wallT, FLOOR2 - 2, D - wallT);
  g.clearBox(A2 + wallT, FLOOR2 + 1, C2 + wallT, B2 - wallT, PLATE - 1, D2 - wallT);

  // Dark-keel exterior framing posts & horizontal belt/eaves beams on Story 2
  for (const px of [A2 + 2, S(52), S(80), B2 - 2]) {
    g.box(px - 2, FLOOR2 - 1, D2, px + 2, PLATE + 1, D2 + 2, darkKeel);
    g.box(px - 2, FLOOR2 - 1, C2 - 2, px + 2, PLATE + 1, C2, darkKeel);
  }
  for (const pz of [C2 + 2, MID_Z, D2 - 2]) {
    g.box(A2 - 2, FLOOR2 - 1, pz - 2, A2, PLATE + 1, pz + 2, darkKeel);
    g.box(B2, FLOOR2 - 1, pz - 2, B2 + 2, PLATE + 1, pz + 2, darkKeel);
  }
  g.box(A2 - 3, PLATE - 2, C2 - 3, B2 + 3, PLATE + 1, C2 + 1, darkKeel);
  g.box(A2 - 3, PLATE - 2, D2 - 1, B2 + 3, PLATE + 1, D2 + 3, darkKeel);
  g.box(A2 - 3, PLATE - 2, C2 - 3, A2 + 1, PLATE + 1, D2 + 3, darkKeel);
  g.box(B2 - 1, PLATE - 2, C2 - 3, B2 + 3, PLATE + 1, D2 + 3, darkKeel);

  // ArchitecturalRelief: stepped reef-stone piers & relieving arches on 6.25cm facades
  const fFront1 = wallFrame(g, 'front', D);
  const fRear1 = wallFrame(g, 'rear', C);
  const fLeft1 = wallFrame(g, 'left', A);
  const fRight1 = wallFrame(g, 'right', B);
  const fFront2 = wallFrame(g, 'front', D2);
  const fRear2 = wallFrame(g, 'rear', C2);

  if (!isFar) {
    for (const u of [A + 8, B - 8]) {
      steppedPier(fFront1, { center: u, base: 1, spring: FLOOR2 - 4, half: 3, stone: seawallStone, trim: copingStone });
      steppedPier(fRear1, { center: u, base: 1, spring: FLOOR2 - 4, half: 3, stone: seawallStone, trim: copingStone });
    }
    for (const u of [C + 8, D - 8]) {
      steppedPier(fLeft1, { center: u, base: 1, spring: FLOOR2 - 4, half: 3, stone: seawallStone, trim: copingStone });
      steppedPier(fRight1, { center: u, base: 1, spring: FLOOR2 - 4, half: 3, stone: seawallStone, trim: copingStone });
    }
    // Relieving arches crowning 2F South & North central cabin windows
    archRing(fFront2, {
      center: MID,
      spring: FLOOR2 + 40,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: darkKeel,
      joint: brassAged,
    });
    archRing(fRear2, {
      center: MID,
      spring: FLOOR2 + 40,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: darkKeel,
      joint: brassAged,
    });
    // Relieving stone arches over 1F flanking South tavern windows
    for (const wx of [S(38), S(94)]) {
      archRing(fFront1, {
        center: wx,
        spring: 43,
        radius: 7,
        thickness: 2,
        depth: 2,
        stone: copingStone,
        joint: seawallStone,
      });
    }
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 58-STEP TEAK COMPANIONWAY STAIRCASE (FLOOR 0 -> 1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 59, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 6);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..58 (top tread flush with FLOOR2 = 58)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 118 down to 61
    const treadCol = s % 2 === 0 ? honeyDeck : honeyDeckAlt;
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 3, sy + 43), sz);
  }
  // Story 2 stairwell teak safety balustrade seated solidly on uncut Story 2 slab
  g.box(STAIR_X + STAIR_W + 3, FLOOR2 + 1, 64, STAIR_X + STAIR_W + 3, FLOOR2 + 13, STAIR_Z_START + 8, darkKeel);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 8, STAIR_X + STAIR_W + 3, FLOOR2 + 13, STAIR_Z_START + 8, darkKeel);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS & SOUTHEAST DRY LIVE-FISH STONE BASIN
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 17
  g.clearBox(MID - doorHalf, 1, D - 6, MID + doorHalf, DOOR_H, D + 5);
  g.box(MID - doorHalf - 3, 1, D - 2, MID - doorHalf - 1, DOOR_H + 3, D + 3, darkKeel);
  g.box(MID + doorHalf + 1, 1, D - 2, MID + doorHalf + 3, DOOR_H + 3, D + 3, darkKeel);
  g.box(MID - doorHalf - 5, DOOR_H + 1, D - 2, MID + doorHalf + 5, DOOR_H + 4, D + 3, darkKeel);
  for (const lx of [S(50), S(82)]) {
    g.box(lx, S(22), D + 3, lx + 2, S(25), D + 5, lanternAmber, 'emissive_lamp');
    g.box(lx - 1, S(26), D + 2, lx + 3, S(26) + 1, D + 6, brassAged, 'metal');
  }

  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 14
  g.clearBox(B - 6, 1, SIDE_DOOR_Z - sideHalf, B + 5, SIDE_DOOR_H, SIDE_DOOR_Z + sideHalf);
  g.box(B - 2, 1, SIDE_DOOR_Z - sideHalf - 3, B + 3, SIDE_DOOR_H + 3, SIDE_DOOR_Z - sideHalf - 1, darkKeel);
  g.box(B - 2, 1, SIDE_DOOR_Z + sideHalf + 1, B + 3, SIDE_DOOR_H + 3, SIDE_DOOR_Z + sideHalf + 3, darkKeel);
  g.box(B - 2, SIDE_DOOR_H + 1, SIDE_DOOR_Z - sideHalf - 5, B + 3, SIDE_DOOR_H + 4, SIDE_DOOR_Z + sideHalf + 5, darkKeel);

  // Southeast dockside dry-carved stone live-fish basin (ZERO baked water voxels!)
  g.box(B + 3, 1, S(74), B + 19, 11, S(86), seawallStone);
  g.box(B + 3, 11, S(74), B + 19, 13, S(86), copingStone);
  g.clearBox(B + 6, 5, S(76), B + 16, 14, S(84));

  // =========================================================================
  // 4. NORTH (-Z = C) HOLLOW-FLUE FISH-GRILL HEARTH CHIMNEY
  // =========================================================================
  const chimX = S(87); // 139
  const chimTop = S(104); // 166
  g.box(chimX - 8, 0, C - 10, chimX + 8, FLOOR2 + 6, C + 2, seawallStone);
  g.box(chimX - 6, FLOOR2 + 7, C2 - 8, chimX + 6, PLATE + 13, C2 + 2, copingStone);
  g.box(chimX - 6, PLATE + 14, C2 - 8, chimX + 6, chimTop, C2 + 2, seawallStone);
  // Corbelled chimney cap
  g.box(chimX - 7, chimTop - 3, C2 - 9, chimX + 7, chimTop - 1, C2 + 2, copingStone);
  g.box(chimX - 8, chimTop, C2 - 10, chimX + 8, chimTop + 3, C2 + 3, ironDark, 'metal');
  g.clearBox(chimX - 3, 10, C2 - 5, chimX + 3, chimTop + 6, C2 - 2);

  // =========================================================================
  // 5. MARITIME WINDOWS & BRASS PORTHOLES (16 PANES, ZERO BANNER OVERLAP)
  // =========================================================================
  for (const wx of [S(38), S(94)]) {
    carveMaritimeWindowZ(g, wx, S(11), D, 6, 22, darkKeel, brassAged, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(S(18)), toLocalZ(D - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }
  for (const wx of [S(38), MID, S(94)]) {
    carveMaritimeWindowZ(g, wx, FLOOR2 + 14, D2, 6, 24, darkKeel, brassAged, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 26), toLocalZ(D2 - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  for (const wx of [S(40), MID]) {
    carveMaritimeWindowZ(g, wx, S(11), C, 6, 22, darkKeel, brassAged, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(S(18)), toLocalZ(C + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
    carveMaritimeWindowZ(g, wx, FLOOR2 + 14, C2, 6, 24, darkKeel, brassAged, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 26), toLocalZ(C2 + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  for (const wz of [S(42), S(74)]) {
    carveMaritimeWindowX(g, wz, S(11), A, 6, 21, darkKeel, brassAged, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(S(17.5)), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
    carveMaritimeWindowX(g, wz, FLOOR2 + 14, A2, 6, 22, darkKeel, brassAged, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A2 + 2), toLocalY(FLOOR2 + 25), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  for (const wz of [S(42), S(74)]) {
    carveMaritimeWindowX(g, wz, FLOOR2 + 14, B2, 6, 22, darkKeel, brassAged, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B2 - 2), toLocalY(FLOOR2 + 25), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 6. INVERTED SHIP-HULL RIBBED TARRED-SLATE ROOF & UPTURNED KEEL RIDGE
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 45
  const halfX = Math.floor((B2 - A2) / 2); // 76
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const halfSpan = Math.max(3, Math.round((halfX + 5) * Math.sqrt(Math.max(0, 1 - t * t))));
    const gy = PLATE + 1 + dy;
    const isKeel = dy >= roofH - 1;
    const col = isKeel ? darkKeel : (dy % 6 === 0 ? hullSlateMid : hullSlateDark);
    g.box(MID - halfSpan, gy, C2 - 5, MID - halfSpan + 3, gy, D2 + 5, col);
    g.box(MID + halfSpan - 3, gy, C2 - 5, MID + halfSpan, gy, D2 + 5, col);
    // Projecting external dark-keel ship-ribs wrapping outside the tarred-slate hull
    if (!isFar) {
      for (const ribZ of [C2 + 6, S(42), MID_Z, S(74), D2 - 6]) {
        g.box(MID - halfSpan - 2, gy, ribZ, MID - halfSpan, gy, ribZ + 2, darkKeel);
        g.box(MID + halfSpan, gy, ribZ, MID + halfSpan + 2, gy, ribZ + 2, darkKeel);
      }
    }
    if (isKeel) {
      g.box(MID - halfSpan, gy, C2 - 8, MID + halfSpan, gy + 2, D2 + 8, darkKeel);
    }
    const gableW = Math.max(0, halfSpan - 4);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D2 - 3, MID + gableW, gy, D2, teakPlank);
      g.box(MID - gableW, gy, C2, MID + gableW, gy, C2 + 3, teakPlank);
    }
  }
  // Upturned brass-tipped prow finial at South & North keel ends
  g.box(MID - 2, RIDGE_Y + 2, D2 + 6, MID + 2, RIDGE_Y + 9, D2 + 9, brassAged, 'metal');
  g.box(MID - 2, RIDGE_Y + 2, C2 - 9, MID + 2, RIDGE_Y + 9, C2 - 6, brassAged, 'metal');

  // Re-ensure North hollow chimney flue pierces hull cleanly
  g.box(chimX - 6, PLATE + 14, C2 - 8, chimX + 6, chimTop, C2 + 2, seawallStone);
  g.box(chimX - 8, chimTop, C2 - 10, chimX + 8, chimTop + 3, C2 + 3, ironDark, 'metal');
  g.clearBox(chimX - 3, 10, C2 - 5, chimX + 3, chimTop + 6, C2 - 2);

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `VANE_KEY`)
  // =========================================================================
  g.box(SIGN_X - 2, SIGN_Y + 5, D2 - 1, SIGN_X + 2, SIGN_Y + 6, SIGN_Z + 3, ironDark, 'metal');
  g.box(SIGN_X - 2, SIGN_Y + 2, D2 - 1, SIGN_X + 2, SIGN_Y + 5, D2 + 2, ironDark, 'metal');
  g.box(SIGN_X - 2, SIGN_Y - 2, SIGN_Z, SIGN_X + 2, SIGN_Y + 5, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 5, SIGN_Y + 2, SIGN_Z, SIGN_X + 5, SIGN_Y + 3, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X - 2, SIGN_Y - 8, SIGN_Z, SIGN_X + 2, SIGN_Y - 2, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 6, SIGN_Y - 8, SIGN_Z, SIGN_X + 6, SIGN_Y - 6, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X - 6, SIGN_Y - 6, SIGN_Z, SIGN_X - 5, SIGN_Y - 3, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X + 5, SIGN_Y - 6, SIGN_Z, SIGN_X + 6, SIGN_Y - 3, SIGN_Z, brassAged, SIGN_KEY);

  g.box(VANE_X - 2, VANE_Y - 2, VANE_Z - 2, VANE_X + 2, VANE_Y + 11, VANE_Z + 2, ironDark, VANE_KEY);
  g.box(VANE_X - 8, VANE_Y + 8, VANE_Z, VANE_X + 8, VANE_Y + 10, VANE_Z, brassAged, VANE_KEY);
  g.box(VANE_X + 6, VANE_Y + 6, VANE_Z, VANE_X + 10, VANE_Y + 11, VANE_Z, brassAged, VANE_KEY);
  g.box(VANE_X - 2, VANE_Y + 13, VANE_Z - 2, VANE_X + 2, VANE_Y + 16, VANE_Z + 2, brassAged, VANE_KEY);

  // =========================================================================
  // 8. PHYSICALLY BRACKETED MARITIME PENNANTS (ZERO WINDOW OCCLUSION!)
  // =========================================================================
  for (const bx of [S(24), S(108)]) {
    g.box(bx - 6, PLATE - 5, D2 + 5, bx + 6, PLATE - 3, D2 + 5, ironDark, 'metal');
    g.box(bx - 5, PLATE - 5, D2, bx - 5, PLATE - 3, D2 + 5, ironDark, 'metal');
    g.box(bx + 5, PLATE - 5, D2, bx + 5, PLATE - 3, D2 + 5, ironDark, 'metal');
  }
  g.box(B2 + 5, PLATE - 5, MID_Z - 6, B2 + 5, PLATE - 3, MID_Z + 6, ironDark, 'metal');
  g.box(B2, PLATE - 5, MID_Z - 5, B2 + 5, PLATE - 3, MID_Z - 5, ironDark, 'metal');
  g.box(B2, PLATE - 5, MID_Z + 5, B2 + 5, PLATE - 3, MID_Z + 5, ironDark, 'metal');

  g.box(A2 - 5, PLATE - 5, MID_Z - 6, A2 - 5, PLATE - 3, MID_Z + 6, ironDark, 'metal');
  g.box(A2 - 5, PLATE - 5, MID_Z - 5, A2, PLATE - 3, MID_Z - 5, ironDark, 'metal');
  g.box(A2 - 5, PLATE - 5, MID_Z + 5, A2, PLATE - 3, MID_Z + 5, ironDark, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(S(24)), toLocalY(PLATE - 5), toLocalZ(D2 + 5)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x992b24,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(108)), toLocalY(PLATE - 5), toLocalZ(D2 + 5)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x233b59,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B2 + 5), toLocalY(PLATE - 5), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x992b24,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A2 - 5), toLocalY(PLATE - 5), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x233b59,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,11.125,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.404,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.062,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.404,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.062,"z":0,"hx":2.213,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.233,"z":-1.574,"hx":2.042,"hz":1.826,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.233,"z":1.846,"hx":2.042,"hz":1.554,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.062,"z":0,"hx":2.213,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.233,"z":0,"hx":2.042,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.7342,0,-1.574],[1.0078,0,-1.574]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.233,0,-0.4784],[2.233,0,0.9136]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.7342,4.2,0],[1.0078,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.062,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.233,0,-1.574]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.233,0,1.846]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.062,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.233,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.404,"z":0,"hx":1.871,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":1.891,"z":-1.846,"hx":2.384,"hz":1.554,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":1.891,"z":1.574,"hx":2.384,"hz":1.826,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.404,"z":0,"hx":1.871,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":1.891,"z":0,"hx":2.384,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.2814,0,-1.846],[0.4606,0,-1.846]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[1.891,0,-0.9136],[1.891,0,0.4784]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.2814,4.2,0],[0.4606,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.404,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[1.891,0,-1.846]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[1.891,0,1.574]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.404,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[1.891,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c3_gh_bld_shiprib_cantilever_sailor_inn_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_gh_bld_shiprib_cantilever_sailor_inn_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
