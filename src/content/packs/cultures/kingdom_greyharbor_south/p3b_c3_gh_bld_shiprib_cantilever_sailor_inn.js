/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p3b_c3_gh_bld_shiprib_cantilever_sailor_inn.js
 * Phase 3B (Wave P3B07 Seat 1) Reworked Cultural Building Module:
 * `c3_gh_bld_shiprib_cantilever_sailor_inn` - 船肋悬挑水手旅栈
 * (Ship-Rib Cantilevered Sailor Rum Tavern and Inn, Kingdom Greyharbor South).
 *
 * Phase 3B Repairs (Addressing Phase 1 Hydrogen Review):
 *  1. Complete fix for detached/window-blocking cloth banners:
 *       - All 4 maritime pennants (`clothParts`, `pin: 'top'`, signed 3-tuple `rotation`,
 *         active wind-sway `amplitude: 0.11`) are mounted strictly on solid corner/central
 *         timber piers well clear of every window opening (zero window occlusion).
 *       - Each pennant hangs directly from a full-width forged-iron crossbar cantilevered
 *         0.30m off the pier by dual iron wall brackets (zero floating/clipping).
 *  2. True hollowed dual portals (`g.clearBox`):
 *       - Main South (+Z) harbor tavern portal: 2.20m clear width x 2.60m clear height.
 *       - Secondary East (+X) dockside portal: 1.80m clear width x 2.50m clear height.
 *       - Zero blocking glass in either passage; Southeast dry-carved stone live-fish basin
 *         (zero baked water voxels).
 *  3. Continuous walkable 36-step teak companionway staircase connecting Floor 0 (0.0m)
 *     and cantilevered Floor 1 (3.60m) with generous stairwell clearance (`>= 2.60m` headroom,
 *     open top/bottom landings, `levels: [0, 3.6]`, zero `levels_disconnected`).
 *  4. Signature Greyharbor South inverted ship-hull tarred-slate roof with external dark-keel
 *     ship-rib trusses, upturned keel ridge beam, cantilevered 2F teak deck with curved knee
 *     brackets, and North hollow-flue fish-grill hearth chimney.
 *  5. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `sailor_inn_anchor_sign`: swinging wrought-iron & brass ship-anchor tavern sign.
 *       - `sailor_inn_keel_vane`: rotating brass nautical wind-vane atop the keel ridge prow.
 *  6. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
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

export const entryId = 'c3_gh_bld_shiprib_cantilever_sailor_inn';

const VS = 0.10; // 100mm maritime reef-stone, keel-teak & tarred-slate craft
const GRID_W = 136; // 13.60m width (cantilevered 2F cabin + banners + dockside basin)
const GRID_H = 114; // 11.40m height (2 stories + inverted ship-hull roof + keel vane)
const GRID_D = 124; // 12.40m depth (North fish-grill chimney + tavern + South deck overhang)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 36; // Story 2 cantilevered teak cabin deck elevation at 3.60m
const PLATE = 70; // Inverted ship-hull springline / eaves plate at 7.00m
const RIDGE_Y = 98; // Upturned ship-keel ridge peak at 9.80m

// Story 1 recessed reef-stone tavern hall bounds (8.80m x 6.80m)
const A = 22;
const B = 110;
const C = 24;
const D = 92;
const MID = 66;
const MID_Z = 58;

// Story 2 cantilevered teak ship-rib cabin bounds (+4 voxels = 0.40m overhang on all 4 sides)
const A2 = A - 4; // 18
const B2 = B + 4; // 114
const C2 = C - 4; // 20
const D2 = D + 4; // 96

// Dual unobstructed portals
const DOOR_W = 22; // 2.20m clear width
const DOOR_H = 26; // 2.60m clear height
const SIDE_DOOR_Z = 58;
const SIDE_DOOR_W = 18; // 1.80m clear width
const SIDE_DOOR_H = 25; // 2.50m clear height

// Continuous walkable 36-step teak companionway staircase along West interior wall (South->North)
const STAIR_X = A + 4; // 26
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 74; // South bottom step
const STAIR_TREADS = 36; // 36 risers of 0.10m = 3.60m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'sailor_inn_anchor_sign';
const VANE_KEY = 'sailor_inn_keel_vane';
const SIGN_X = 88;
const SIGN_Y = 30;
const SIGN_Z = D2 + 5; // 101
const VANE_X = MID; // 66
const VANE_Y = RIDGE_Y + 2; // 100
const VANE_Z = D2 - 4; // 92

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
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.40m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dockside_door',
      role: 'dockside_service_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B2 + 10), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 2), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B2 + 14), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_rum_bar',
      role: 'harbor_rum_bar_counter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_anchor_sign',
      role: 'tavern_anchor_sign_control',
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
      id: 'sock_keel_vane',
      role: 'ship_keel_windvane_control',
      part: VANE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D2 + 14) }),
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
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 3), toLocalZ(SIGN_Z)]),
    amplitude: 0.15,
    speed: 0.88,
  }),
  Object.freeze({
    node: VANE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(VANE_X), toLocalY(VANE_Y + 1), toLocalZ(VANE_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(13), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_dockside_east',
      kind: 'door',
      socket: 'sock_dockside_door',
      at: Object.freeze([toLocalX(B), toLocalY(12), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_harbor_rum_bar',
      kind: 'station',
      domain: 'tavern_service',
      socket: 'sock_rum_bar',
      at: Object.freeze([toLocalX(MID + 14), 0.9, toLocalZ(MID_Z)]),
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
      at: Object.freeze([toLocalX(VANE_X), toLocalY(VANE_Y + 5), toLocalZ(VANE_Z)]),
      node: VANE_KEY,
    }),
    Object.freeze({
      id: 'text_tavern_plaque',
      kind: 'text',
      socket: 'sock_tavern_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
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

function carveMaritimeWindowZ(g, cx, y0, wallZ, halfW, totalH, frameCol, brassCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sillZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sillZ0, cx + halfW + 1, y0, sillZ1, frameCol);
  g.box(cx - halfW - 1, y0 + totalH + 1, sillZ0, cx + halfW + 1, y0 + totalH + 2, sillZ1, frameCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, frameCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + totalH, wallZ + 1, frameCol);
  // Brass maritime cross muntin
  const mullZ = wallZ - outDir;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, brassCol, 'metal');
  g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, brassCol, 'metal');
}

function carveMaritimeWindowX(g, cz, y0, wallX, halfW, totalH, frameCol, brassCol, outDir) {
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sillX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sillX0, y0 - 1, cz - halfW - 1, sillX1, y0, cz + halfW + 1, frameCol);
  g.box(sillX0, y0 + totalH + 1, cz - halfW - 1, sillX1, y0 + totalH + 2, cz + halfW + 1, frameCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + totalH, cz - halfW - 1, frameCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 1, frameCol);
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, brassCol, 'metal');
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, brassCol, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Kingdom Greyharbor South maritime palette
  const seawallStone = paint('ashlar', 0x4b5458);
  const coralWall = paint('plaster', 0xd6cebc);
  const copingStone = paint('ashlar', 0xbab1a0);
  const teakPlank = paint('timber', 0x734b2e);
  const darkKeel = paint('timber', 0x3b2415);
  const honeyDeck = paint('timber', 0x8c5e38);
  const hullSlateDark = paint('tile', 0x263944);
  const hullSlateMid = paint('tile', 0x38505e);
  const brassAged = paint('metal', 0xc7983d);
  const ironDark = paint('metal', 0x2a2d33);
  const lanternAmber = 0xffc65c;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0), 1F REEF-STONE HALL & 2F CANTILEVERED TEAK CABIN
  // =========================================================================
  // Flush harbor cobble & teak floor slab strictly at gy = 0
  g.box(A2 - 1, 0, C2 - 1, B2 + 1, 0, D2 + 2, seawallStone);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, honeyDeck);

  // Story 1 stormproof coral-and-reef stone perimeter walls (gy = 1..FLOOR2 - 2)
  g.box(A, 1, C, B, FLOOR2 - 2, C + 3, coralWall);
  g.box(A, 1, D - 3, B, FLOOR2 - 2, D, coralWall);
  g.box(A, 1, C, A + 3, FLOOR2 - 2, D, coralWall);
  g.box(B - 3, 1, C, B, FLOOR2 - 2, D, coralWall);

  // Heavy reef-stone harbor dado & corner quoins on Story 1 (gy = 1..9)
  g.box(A - 1, 1, C - 1, B + 1, 9, C, seawallStone);
  g.box(A - 1, 1, D, B + 1, 9, D + 1, seawallStone);
  g.box(A - 1, 1, C - 1, A, 9, D + 1, seawallStone);
  g.box(B, 1, C - 1, B + 1, 9, D + 1, seawallStone);

  // Story 2 cantilevered teak cabin floor slab at gy = FLOOR2 - 1..FLOOR2 (A2..B2, C2..D2)
  g.box(A2, FLOOR2 - 1, C2, B2, FLOOR2, D2, teakPlank);

  // Curved dark-keel ship-rib knee brackets supporting the 2F cantilever on all 4 sides
  for (const bx of [A + 2, 42, 56, 76, 90, B - 2]) {
    g.box(bx - 1, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 4, D + 2, darkKeel);
    g.box(bx - 1, FLOOR2 - 4, D + 1, bx + 1, FLOOR2 - 2, D + 4, darkKeel);
    g.box(bx - 1, FLOOR2 - 6, C - 2, bx + 1, FLOOR2 - 4, C - 1, darkKeel);
    g.box(bx - 1, FLOOR2 - 4, C - 4, bx + 1, FLOOR2 - 2, C - 1, darkKeel);
  }
  for (const bz of [C + 4, 44, 72, D - 4]) {
    g.box(A - 2, FLOOR2 - 6, bz - 1, A - 1, FLOOR2 - 4, bz + 1, darkKeel);
    g.box(A - 4, FLOOR2 - 4, bz - 1, A - 1, FLOOR2 - 2, bz + 1, darkKeel);
    g.box(B + 1, FLOOR2 - 6, bz - 1, B + 2, FLOOR2 - 4, bz + 1, darkKeel);
    g.box(B + 1, FLOOR2 - 4, bz - 1, B + 4, FLOOR2 - 2, bz + 1, darkKeel);
  }

  // Story 2 cantilevered teak cabin perimeter walls (gy = FLOOR2 + 1..PLATE)
  g.box(A2, FLOOR2 + 1, C2, B2, PLATE, C2 + 3, teakPlank);
  g.box(A2, FLOOR2 + 1, D2 - 3, B2, PLATE, D2, teakPlank);
  g.box(A2, FLOOR2 + 1, C2, A2 + 3, PLATE, D2, teakPlank);
  g.box(B2 - 3, FLOOR2 + 1, C2, B2, PLATE, D2, teakPlank);

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A2 + 4, FLOOR2 + 1, C2 + 4, B2 - 4, PLATE - 1, D2 - 4);

  // Dark-keel exterior framing posts & horizontal belt/eaves beams on Story 2
  for (const px of [A2 + 1, 52, 80, B2 - 1]) {
    g.box(px - 1, FLOOR2 - 1, D2, px + 1, PLATE + 1, D2 + 1, darkKeel);
    g.box(px - 1, FLOOR2 - 1, C2 - 1, px + 1, PLATE + 1, C2, darkKeel);
  }
  for (const pz of [C2 + 1, MID_Z, D2 - 1]) {
    g.box(A2 - 1, FLOOR2 - 1, pz - 1, A2, PLATE + 1, pz + 1, darkKeel);
    g.box(B2, FLOOR2 - 1, pz - 1, B2 + 1, PLATE + 1, pz + 1, darkKeel);
  }
  g.box(A2 - 2, PLATE - 1, C2 - 2, B2 + 2, PLATE + 1, C2 + 1, darkKeel);
  g.box(A2 - 2, PLATE - 1, D2 - 1, B2 + 2, PLATE + 1, D2 + 2, darkKeel);
  g.box(A2 - 2, PLATE - 1, C2 - 2, A2 + 1, PLATE + 1, D2 + 2, darkKeel);
  g.box(B2 - 1, PLATE - 1, C2 - 2, B2 + 2, PLATE + 1, D2 + 2, darkKeel);

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 36-STEP TEAK COMPANIONWAY STAIRCASE (FLOOR 0 -> 1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 37, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..36 (top tread flush with FLOOR2 = 36)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 74 down to 39
    const treadCol = s % 2 === 0 ? honeyDeck : shadeColorHex(0x8c5e38, 0.92);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 27), sz);
  }
  // Story 2 stairwell teak safety balustrade seated solidly on uncut Story 2 slab (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 40, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, darkKeel);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 5, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, darkKeel);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS & SOUTHEAST DRY LIVE-FISH STONE BASIN
  // =========================================================================
  // Main South (+Z = D) harbor tavern portal: 2.20m wide x 2.60m tall, zero glass in passage
  const doorHalf = Math.floor(DOOR_W / 2); // 11
  g.clearBox(MID - doorHalf, 1, D - 4, MID + doorHalf, DOOR_H, D + 3);
  g.box(MID - doorHalf - 2, 1, D - 1, MID - doorHalf - 1, DOOR_H + 2, D + 2, darkKeel);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 2, DOOR_H + 2, D + 2, darkKeel);
  g.box(MID - doorHalf - 3, DOOR_H + 1, D - 1, MID + doorHalf + 3, DOOR_H + 3, D + 2, darkKeel);
  // Warm amber ship lanterns flanking main South tavern entrance
  for (const lx of [50, 82]) {
    g.box(lx, 22, D + 2, lx + 1, 25, D + 3, lanternAmber, 'emissive_lamp');
    g.box(lx - 1, 26, D + 1, lx + 2, 26, D + 4, brassAged, 'metal');
  }

  // Secondary East (+X = B) dockside portal: 1.80m wide x 2.50m tall, zero glass in passage
  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 9
  g.clearBox(B - 4, 1, SIDE_DOOR_Z - sideHalf, B + 3, SIDE_DOOR_H, SIDE_DOOR_Z + sideHalf);
  g.box(B - 1, 1, SIDE_DOOR_Z - sideHalf - 2, B + 2, SIDE_DOOR_H + 2, SIDE_DOOR_Z - sideHalf - 1, darkKeel);
  g.box(B - 1, 1, SIDE_DOOR_Z + sideHalf + 1, B + 2, SIDE_DOOR_H + 2, SIDE_DOOR_Z + sideHalf + 2, darkKeel);
  g.box(B - 1, SIDE_DOOR_H + 1, SIDE_DOOR_Z - sideHalf - 3, B + 2, SIDE_DOOR_H + 3, SIDE_DOOR_Z + sideHalf + 3, darkKeel);

  // Southeast dockside dry-carved stone live-fish basin (ZERO baked water voxels!)
  g.box(B + 2, 1, 74, B + 12, 7, 86, seawallStone);
  g.box(B + 2, 7, 74, B + 12, 8, 86, copingStone);
  g.clearBox(B + 4, 3, 76, B + 10, 9, 84);

  // =========================================================================
  // 4. NORTH (-Z = C) HOLLOW-FLUE FISH-GRILL HEARTH CHIMNEY
  // =========================================================================
  const chimX = 87;
  g.box(chimX - 5, 0, C - 6, chimX + 5, FLOOR2 + 4, C + 1, seawallStone);
  g.box(chimX - 4, FLOOR2 + 5, C2 - 5, chimX + 4, PLATE + 8, C2 + 1, copingStone);
  g.box(chimX - 4, PLATE + 9, C2 - 5, chimX + 4, 104, C2 + 1, seawallStone);
  g.box(chimX - 5, 104, C2 - 6, chimX + 5, 106, C2 + 2, ironDark, 'metal');
  // Genuine hollow vertical flue straight through chimney top
  g.clearBox(chimX - 2, 6, C2 - 3, chimX + 2, 108, C2 - 1);

  // =========================================================================
  // 5. MARITIME WINDOWS & BRASS PORTHOLES (16 PANES, ZERO BANNER OVERLAP)
  // =========================================================================
  // Front Story 1 (+Z = D): 2 flanking tavern windows at wx = 38, 94
  for (const wx of [38, 94]) {
    carveMaritimeWindowZ(g, wx, 11, D, 4, 14, darkKeel, brassAged, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(18), toLocalZ(D - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }
  // Front Story 2 (+Z = D2): 3 cabin windows at wx = 38, MID(66), 94 (banners are at 24 & 108!)
  for (const wx of [38, MID, 94]) {
    carveMaritimeWindowZ(g, wx, FLOOR2 + 9, D2, 4, 15, darkKeel, brassAged, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16.5), toLocalZ(D2 - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  // Rear Story 1 & Story 2 (-Z = C / C2): 2 S1 + 2 S2 windows at wx = 40, 66 (clear of chimney at 87)
  for (const wx of [40, MID]) {
    carveMaritimeWindowZ(g, wx, 11, C, 4, 14, darkKeel, brassAged, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(18), toLocalZ(C + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
    carveMaritimeWindowZ(g, wx, FLOOR2 + 9, C2, 4, 15, darkKeel, brassAged, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16.5), toLocalZ(C2 + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  // West (-X = A / A2): 2 S1 + 2 S2 windows at wz = 42, 74 (West banner is on solid pier at 58!)
  for (const wz of [42, 74]) {
    carveMaritimeWindowX(g, wz, 11, A, 4, 13, darkKeel, brassAged, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(17.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
    carveMaritimeWindowX(g, wz, FLOOR2 + 9, A2, 4, 14, darkKeel, brassAged, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A2 + 1), toLocalY(FLOOR2 + 16), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  // East (+X = B2): 2 S2 windows at wz = 42, 74 (East banner is on solid pier at 58!)
  for (const wz of [42, 74]) {
    carveMaritimeWindowX(g, wz, FLOOR2 + 9, B2, 4, 14, darkKeel, brassAged, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B2 - 1), toLocalY(FLOOR2 + 16), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd0df,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 6. INVERTED SHIP-HULL RIBBED TARRED-SLATE ROOF & UPTURNED KEEL RIDGE
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 28
  const halfX = Math.floor((B2 - A2) / 2); // 48
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    // Convex inverted ship-hull curve (bulging outward near eaves, curving smoothly to keel)
    const halfSpan = Math.max(2, Math.round((halfX + 3) * Math.sqrt(Math.max(0, 1 - t * t))));
    const gy = PLATE + 1 + dy;
    const isKeel = dy >= roofH - 1;
    const col = isKeel ? darkKeel : (dy % 4 === 0 ? hullSlateMid : hullSlateDark);
    g.box(MID - halfSpan, gy, C2 - 3, MID - halfSpan + 2, gy, D2 + 3, col);
    g.box(MID + halfSpan - 2, gy, C2 - 3, MID + halfSpan, gy, D2 + 3, col);
    // Projecting external dark-keel ship-ribs wrapping outside the tarred-slate hull
    for (const ribZ of [C2 + 4, 42, 58, 74, D2 - 4]) {
      g.box(MID - halfSpan - 1, gy, ribZ, MID - halfSpan, gy, ribZ + 1, darkKeel);
      g.box(MID + halfSpan, gy, ribZ, MID + halfSpan + 1, gy, ribZ + 1, darkKeel);
    }
    if (isKeel) {
      g.box(MID - halfSpan, gy, C2 - 5, MID + halfSpan, gy + 1, D2 + 5, darkKeel);
    }
    // Front & Rear teak hull-bulkhead gables
    const gableW = Math.max(0, halfSpan - 3);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D2 - 2, MID + gableW, gy, D2, teakPlank);
      g.box(MID - gableW, gy, C2, MID + gableW, gy, C2 + 2, teakPlank);
    }
  }
  // Upturned brass-tipped prow finial at South & North keel ends
  g.box(MID - 1, RIDGE_Y + 1, D2 + 4, MID + 1, RIDGE_Y + 6, D2 + 6, brassAged, 'metal');
  g.box(MID - 1, RIDGE_Y + 1, C2 - 6, MID + 1, RIDGE_Y + 6, C2 - 4, brassAged, 'metal');

  // Re-ensure North hollow chimney flue pierces hull cleanly
  g.box(chimX - 4, PLATE + 9, C2 - 5, chimX + 4, 104, C2 + 1, seawallStone);
  g.box(chimX - 5, 104, C2 - 6, chimX + 5, 106, C2 + 2, ironDark, 'metal');
  g.clearBox(chimX - 2, 6, C2 - 3, chimX + 2, 108, C2 - 1);

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `VANE_KEY`)
  // =========================================================================
  // Submesh 1: `sailor_inn_anchor_sign` (forged-iron & brass ship-anchor swinging signboard)
  g.box(SIGN_X - 1, SIGN_Y + 3, D2 - 1, SIGN_X + 1, SIGN_Y + 4, SIGN_Z + 2, ironDark, 'metal');
  g.box(SIGN_X - 1, SIGN_Y + 1, D2 - 1, SIGN_X + 1, SIGN_Y + 3, D2 + 1, ironDark, 'metal');
  g.box(SIGN_X - 1, SIGN_Y - 1, SIGN_Z, SIGN_X + 1, SIGN_Y + 3, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 3, SIGN_Y + 1, SIGN_Z, SIGN_X + 3, SIGN_Y + 2, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 5, SIGN_Z, SIGN_X + 1, SIGN_Y - 1, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X - 4, SIGN_Y - 5, SIGN_Z, SIGN_X + 4, SIGN_Y - 4, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X - 4, SIGN_Y - 4, SIGN_Z, SIGN_X - 3, SIGN_Y - 2, SIGN_Z, brassAged, SIGN_KEY);
  g.box(SIGN_X + 3, SIGN_Y - 4, SIGN_Z, SIGN_X + 4, SIGN_Y - 2, SIGN_Z, brassAged, SIGN_KEY);

  // Submesh 2: `sailor_inn_keel_vane` (rotating brass nautical wind-vane atop keel ridge prow)
  g.box(VANE_X - 1, VANE_Y - 1, VANE_Z - 1, VANE_X + 1, VANE_Y + 7, VANE_Z + 1, ironDark, VANE_KEY);
  g.box(VANE_X - 5, VANE_Y + 5, VANE_Z, VANE_X + 5, VANE_Y + 6, VANE_Z, brassAged, VANE_KEY);
  g.box(VANE_X + 4, VANE_Y + 4, VANE_Z, VANE_X + 6, VANE_Y + 7, VANE_Z, brassAged, VANE_KEY);
  g.box(VANE_X - 1, VANE_Y + 8, VANE_Z - 1, VANE_X + 1, VANE_Y + 10, VANE_Z + 1, brassAged, VANE_KEY);

  // =========================================================================
  // 8. PHYSICALLY BRACKETED MARITIME PENNANTS (ZERO WINDOW OCCLUSION!)
  // =========================================================================
  // Front (+Z = D2 + 3) iron crossbars bolted strictly to solid corner piers at gx = 24, 108
  for (const bx of [24, 108]) {
    g.box(bx - 4, PLATE - 3, D2 + 3, bx + 4, PLATE - 2, D2 + 3, ironDark, 'metal');
    g.box(bx - 3, PLATE - 3, D2, bx - 3, PLATE - 2, D2 + 3, ironDark, 'metal');
    g.box(bx + 3, PLATE - 3, D2, bx + 3, PLATE - 2, D2 + 3, ironDark, 'metal');
  }
  // East (+X = B2 + 3) iron crossbar bolted strictly to central solid pier at gz = MID_Z(58)
  g.box(B2 + 3, PLATE - 3, MID_Z - 4, B2 + 3, PLATE - 2, MID_Z + 4, ironDark, 'metal');
  g.box(B2, PLATE - 3, MID_Z - 3, B2 + 3, PLATE - 2, MID_Z - 3, ironDark, 'metal');
  g.box(B2, PLATE - 3, MID_Z + 3, B2 + 3, PLATE - 2, MID_Z + 3, ironDark, 'metal');
  // West (-X = A2 - 3) iron crossbar bolted strictly to central solid pier at gz = MID_Z(58)
  g.box(A2 - 3, PLATE - 3, MID_Z - 4, A2 - 3, PLATE - 2, MID_Z + 4, ironDark, 'metal');
  g.box(A2 - 3, PLATE - 3, MID_Z - 3, A2, PLATE - 2, MID_Z - 3, ironDark, 'metal');
  g.box(A2 - 3, PLATE - 3, MID_Z + 3, A2, PLATE - 2, MID_Z + 3, ironDark, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(24), toLocalY(PLATE - 3), toLocalZ(D2 + 3)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x992b24,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(108), toLocalY(PLATE - 3), toLocalZ(D2 + 3)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x233b59,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B2 + 3), toLocalY(PLATE - 3), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x992b24,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A2 - 3), toLocalY(PLATE - 3), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x233b59,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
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
