/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_carpenter_sawhorse_joinery.js
 * Phase 3B (Wave P3B06 Seat 1) Reworked Rural Building Module:
 * `c5_rur_carpenter_sawhorse_joinery` - 木匠锯马细木工坊 / 挑棚原木木匠锯木坊
 * (Cantilever-Canopy Timber Carpenter Sawhorse Joinery).
 *
 * Phase 3B Repairs (Addressing Phase 1 Hydrogen Rejections):
 *  1. True hollowed dual portals (`g.clearBox`):
 *       - Main South (+Z) workshop entrance: 2.00m clear width x 2.60m clear height.
 *       - Rear North (-Z) lumber-cart doorway: 1.80m clear width x 2.50m clear height.
 *       - Zero blocking glass in either passage; wide open 3.00m front porch approach.
 *  2. Continuous walkable 36-step oak staircase connecting Floor 0 (0.0m) and Floor 1 (3.60m)
 *     along the West interior wall with full stairwell cut, >= 2.60m clear headroom, and open
 *     top/bottom landings (`levels: [0, 3.6]`, zero `levels_disconnected`).
 *  3. Grounded timber work-porch (+Z) with twin X-frame sawhorses cradling a peeled pine log,
 *     grounded East beam-storage shed (+X) with dry-masonry grindstone trough (zero baked water
 *     voxels), West hollow-flue brick glue-pot chimney, and physically bracketed canvas dust
 *     curtains (`clothParts`, `pin: 'top'`, signed 3-tuple `rotation`, zero clipping/floating).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `carpenter_handsaw_sign`: forged-iron & brass swinging handsaw signboard.
 *       - `carpenter_hoist_pulley`: gable lumber-hoist pulley wheel under the 2F hoist beam.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`,
 *     plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_rur_carpenter_sawhorse_joinery';

const VS = 0.10; // 100mm rural timber, fieldstone & shingle craft
const GRID_W = 136; // 13.60m width (West brick chimney + main workshop + East timber shed)
const GRID_H = 112; // 11.20m height (2 stories + steep cedar-shingle gable roof + chimney)
const GRID_D = 124; // 12.40m depth (Rear hood + main workshop + Front sawhorse work-porch)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 36; // Story 2 seasoned lumber drying loft elevation at 3.60m
const PLATE = 68; // Upper eaves wall plate at 6.80m (3.20m loft height)
const RIDGE_Y = 96; // Steep cedar-shingle roof ridge at 9.60m

// Main 2-story joinery hall footprint (8.80m x 7.00m)
const A = 20;
const B = 108;
const C = 22;
const D = 92;
const MID = 64;
const MID_Z = 57;

// Front (+Z) work-porch & East (+X) beam-storage shed extents
const PORCH_Z = D + 18; // 110
const SHED_X = B + 16; // 124

// Main South portal & Rear North lumber-cart portal clear dimensions
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 26; // 2.60m clear height
const REAR_DOOR_W = 18; // 1.80m clear width
const REAR_DOOR_H = 25; // 2.50m clear height

// Continuous walkable 36-step oak staircase along West interior wall (ascending South->North)
const STAIR_X = A + 4; // 24
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 74; // South bottom step
const STAIR_TREADS = 36; // 36 risers of 0.10m = 3.60m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'carpenter_handsaw_sign';
const PULLEY_KEY = 'carpenter_hoist_pulley';
const SIGN_X = 82;
const SIGN_Y = 30;
const SIGN_Z = PORCH_Z + 2; // 112
const PULLEY_X = MID; // 64
const PULLEY_Y = PLATE + 12; // 80 (8.00m under front gable hoist beam)
const PULLEY_Z = D + 8; // 100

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
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.20m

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
  interiorRoomType: 'carpenter_joinery',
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
      id: 'carpenter_joinery_floor_1f',
      name: '一层细木榫卯工坊与前檐锯木廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'joinery_workshop',
      walkable: true,
    }),
    Object.freeze({
      id: 'seasoned_lumber_loft_2f',
      name: '二层阴干板材与木料吊运阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'lumber_loft',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'carpenter_joinery',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_joinery_entrance',
      role: 'joinery_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(PORCH_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(PORCH_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_rear_lumber_door',
      role: 'lumber_cart_delivery_door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 10) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 2) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 14) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_joinery_bench',
      role: 'carpenter_joinery_bench',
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
      id: 'sock_handsaw_sign',
      role: 'carpenter_handsaw_sign_control',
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
      id: 'sock_hoist_pulley',
      role: 'lumber_hoist_pulley_control',
      part: PULLEY_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PORCH_Z + 4) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PULLEY_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PORCH_Z + 8) }),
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
    amplitude: 0.14,
    speed: 0.85,
  }),
  Object.freeze({
    node: PULLEY_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(PULLEY_X), toLocalY(PULLEY_Y + 2), toLocalZ(PULLEY_Z)]),
    amplitude: 0.18,
    speed: 0.65,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_joinery_main',
      kind: 'door',
      socket: 'sock_joinery_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(13), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_lumber_cart_rear',
      kind: 'door',
      socket: 'sock_rear_lumber_door',
      at: Object.freeze([toLocalX(MID), toLocalY(12), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'station_carpenter_joinery',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sock_joinery_bench',
      at: Object.freeze([toLocalX(MID + 14), 0.85, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_handsaw_sign',
      kind: 'control',
      socket: 'sock_handsaw_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_hoist_pulley',
      kind: 'control',
      socket: 'sock_hoist_pulley',
      at: Object.freeze([toLocalX(PULLEY_X), toLocalY(PULLEY_Y), toLocalZ(PULLEY_Z)]),
      node: PULLEY_KEY,
    }),
    Object.freeze({
      id: 'text_joinery_plaque',
      kind: 'text',
      socket: 'sock_joinery_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'carpenter_sawhorse_joinery',
  name: '木匠锯马细木工坊',
  nameEn: 'Cantilever-Canopy Timber Carpenter Sawhorse Joinery',
  lore: '双层半木灰泥与松杉木构细木工坊，前檐由落地斜撑木柱承托宽大锯木雨棚，廊下设双人锯木马架与刨削板材垛，前后贯通大门直通室内细木车间与连续通达二层阴干板材阁楼的橡木楼梯，西侧立中空热胶砖灶烟囱，东侧接木料储棚与干砌磨刀石槽。',
  category: 'building',
  domain: 'buildings_rural_massing',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'carpenter_sawhorse_joinery',
  massingTopology: 'T_junction',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'rural',
    'c5_rework',
    'carpenter_joinery',
    'T_junction',
    'p3b06',
  ]),
});

function carveShutteredWindowZ(g, cx, y0, wallZ, halfW, totalH, timberCol, shutterCol, trimCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sillZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sillZ0, cx + halfW + 1, y0, sillZ1, trimCol);
  g.box(cx - halfW - 1, y0 + totalH + 1, sillZ0, cx + halfW + 1, y0 + totalH + 2, sillZ1, timberCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, timberCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + totalH, wallZ + 1, timberCol);
  // Open flanking wooden shutters pinned to exterior wall
  const shZ = outDir > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 4, y0, shZ, cx - halfW - 2, y0 + totalH, shZ, shutterCol);
  g.box(cx + halfW + 2, y0, shZ, cx + halfW + 4, y0 + totalH, shZ, shutterCol);
  // Recessed timber cross muntin
  const mullZ = wallZ - outDir;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, timberCol);
  g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, timberCol);
}

function carveShutteredWindowX(g, cz, y0, wallX, halfW, totalH, timberCol, shutterCol, trimCol, outDir) {
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sillX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sillX0, y0 - 1, cz - halfW - 1, sillX1, y0, cz + halfW + 1, trimCol);
  g.box(sillX0, y0 + totalH + 1, cz - halfW - 1, sillX1, y0 + totalH + 2, cz + halfW + 1, timberCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + totalH, cz - halfW - 1, timberCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 1, timberCol);
  const shX = outDir > 0 ? wallX + 1 : wallX - 1;
  g.box(shX, y0, cz - halfW - 4, shX, y0 + totalH, cz - halfW - 2, shutterCol);
  g.box(shX, y0, cz + halfW + 2, shX, y0 + totalH, cz + halfW + 4, shutterCol);
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, timberCol);
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, timberCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Rural timber joinery palette
  const plinthStone = paint('ashlar', 0x5c5750);
  const quoinStone = paint('ashlar', 0x878178);
  const cobble = paint('tile', 0x6b645c);
  const plasterWall = paint('plaster', 0xd6c7b0);
  const timberFrame = paint('timber', 0x4a2f1d);
  const timberDark = paint('timber', 0x342013);
  const pinePlank = paint('timber', 0x8e613c);
  const peeledLog = paint('timber', 0xc28a58);
  const shingleRoof = paint('tile', 0x784d33);
  const shingleDark = paint('tile', 0x5c3924);
  const shutterWood = paint('timber', 0x6e3416);
  const brickRed = paint('ashlar', 0x824634);
  const brickDark = paint('ashlar', 0x663526);
  const ironDark = paint('metal', 0x2d3138);
  const brassGold = paint('metal', 0xcfa044);
  const warmLamp = 0xffc85e;

  // =========================================================================
  // 1. GROUND FLOOR SLAB (gy = 0) & TWO-STORY HALF-TIMBER JOINERY SHELL
  // =========================================================================
  // Flush ground slab strictly at gy = 0 (main hall + front porch + east shed)
  g.box(A - 2, 0, C - 2, B + 2, 0, PORCH_Z + 1, cobble);
  g.box(B, 0, 36, SHED_X + 1, 0, 78, cobble);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, pinePlank);

  // Perimeter plaster walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, plasterWall);
  g.box(A, 1, D - 3, B, PLATE, D, plasterWall);
  g.box(A, 1, C, A + 3, PLATE, D, plasterWall);
  g.box(B - 3, 1, C, B, PLATE, D, plasterWall);

  // Fieldstone lower plinth dado (gy = 1..7) around all 4 exterior faces
  g.box(A - 1, 1, C - 1, B + 1, 7, C, plinthStone);
  g.box(A - 1, 1, D, B + 1, 7, D + 1, plinthStone);
  g.box(A - 1, 1, C - 1, A, 7, D + 1, plinthStone);
  g.box(B, 1, C - 1, B + 1, 7, D + 1, plinthStone);

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Story 2 pine floor slab at gy = FLOOR2 - 1..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, pinePlank);

  // Half-timber vertical posts, belt beams & eaves plates
  for (const px of [A, 44, 84, B]) {
    g.box(px - 1, 1, D, px + 1, PLATE, D + 1, timberFrame);
    g.box(px - 1, 1, C - 1, px + 1, PLATE, C, timberFrame);
  }
  for (const pz of [C, 46, 70, D]) {
    g.box(A - 1, 1, pz - 1, A, PLATE, pz + 1, timberFrame);
    g.box(B, 1, pz - 1, B + 1, PLATE, pz + 1, timberFrame);
  }
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C, timberDark);
  g.box(A - 2, FLOOR2 - 1, D, B + 2, FLOOR2 + 1, D + 2, timberDark);
  g.box(A - 2, FLOOR2 - 1, C - 2, A, FLOOR2 + 1, D + 2, timberDark);
  g.box(B, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, timberDark);

  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE + 1, C + 1, timberDark);
  g.box(A - 3, PLATE - 1, D - 1, B + 3, PLATE + 1, D + 3, timberDark);
  g.box(A - 3, PLATE - 1, C - 3, A + 1, PLATE + 1, D + 3, timberDark);
  g.box(B - 1, PLATE - 1, C - 3, B + 3, PLATE + 1, D + 3, timberDark);

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 36-STEP OAK STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 37, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..36 (top tread flush with FLOOR2 = 36)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 74 down to 39
    const treadCol = s % 2 === 0 ? pinePlank : shadeColorHex(0x8e613c, 0.92);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 27), sz);
  }
  // Story 2 stairwell oak balustrade (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 1, FLOOR2 + 1, 40, STAIR_X + STAIR_W + 1, FLOOR2 + 8, STAIR_Z_START + 2, timberFrame);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 3, STAIR_X + STAIR_W + 1, FLOOR2 + 8, STAIR_Z_START + 3, timberFrame);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS: MAIN SOUTH (+Z) & REAR LUMBER-CART (-Z)
  // =========================================================================
  // Main South (+Z = D) portal: 2.00m wide x 2.60m tall, zero glass in passage
  const doorHalf = Math.floor(DOOR_W / 2); // 10
  g.clearBox(MID - doorHalf, 1, D - 4, MID + doorHalf, DOOR_H, D + 3);
  g.box(MID - doorHalf - 2, 1, D - 1, MID - doorHalf - 1, DOOR_H + 2, D + 2, timberDark);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 2, DOOR_H + 2, D + 2, timberDark);
  g.box(MID - doorHalf - 3, DOOR_H + 1, D - 1, MID + doorHalf + 3, DOOR_H + 3, D + 2, timberDark);
  // Warm brass workshop lanterns flanking main South doorway
  for (const lx of [50, 78]) {
    g.box(lx, 23, D + 2, lx + 1, 26, D + 3, warmLamp, 'emissive_lamp');
    g.box(lx - 1, 27, D + 1, lx + 2, 27, D + 4, ironDark, 'metal');
  }

  // Rear North (-Z = C) lumber-cart portal: 1.80m wide x 2.50m tall, zero glass in passage
  const rearHalf = Math.floor(REAR_DOOR_W / 2); // 9
  g.clearBox(MID - rearHalf, 1, C - 3, MID + rearHalf, REAR_DOOR_H, C + 4);
  g.box(MID - rearHalf - 2, 1, C - 2, MID - rearHalf - 1, REAR_DOOR_H + 2, C + 1, timberDark);
  g.box(MID + rearHalf + 1, 1, C - 2, MID + rearHalf + 2, REAR_DOOR_H + 2, C + 1, timberDark);
  g.box(MID - rearHalf - 3, REAR_DOOR_H + 1, C - 2, MID + rearHalf + 3, REAR_DOOR_H + 3, C + 1, timberDark);
  // Sloped cedar-shingle rear doorway weather hood
  for (let dz = 0; dz <= 6; dz += 1) {
    const hy = REAR_DOOR_H + 6 - Math.floor(dz * 0.5);
    g.box(MID - rearHalf - 4, hy, C - 1 - dz, MID + rearHalf + 4, hy + 1, C - 1 - dz, shingleRoof);
  }

  // =========================================================================
  // 4. FRONT SAWHORSE WORK-PORCH (+Z) & EAST BEAM-STORAGE SHED (+X)
  // =========================================================================
  // Grounded heavy timber porch posts (down to gy = 0), wide 3.0m clear central walkway
  for (const px of [A + 2, 46, 82, B - 2]) {
    g.box(px - 1, 1, PORCH_Z - 2, px + 1, 33, PORCH_Z, timberFrame);
    g.box(px - 1, 1, PORCH_Z - 2, px + 1, 4, PORCH_Z, plinthStone);
    // Diagonal knee braces connecting posts to overhead eaves beam
    g.box(px - 1, 28, PORCH_Z - 5, px + 1, 30, PORCH_Z - 3, timberDark);
    g.box(px - 1, 30, PORCH_Z - 4, px + 1, 32, PORCH_Z - 2, timberDark);
  }
  // Porch eaves beam & sloped shingle work-canopy roof (gy = 32..41)
  g.box(A, 32, PORCH_Z - 2, B, 34, PORCH_Z, timberDark);
  for (let dz = 0; dz <= 18; dz += 1) {
    const ry = 40 - Math.floor(dz * 0.36);
    const col = dz % 4 === 0 ? shingleDark : shingleRoof;
    g.box(A - 1, ry, D + 1 + dz, B + 1, ry + 1, D + 1 + dz, col);
  }

  // Grounded Twin X-Frame Sawhorses cradling a Peeled Pine Log under West Porch bay (gx = 26..42)
  for (const sx of [29, 39]) {
    g.box(sx, 1, 98, sx + 1, 8, 99, timberFrame);
    g.box(sx, 1, 104, sx + 1, 8, 105, timberFrame);
    g.box(sx, 8, 97, sx + 1, 9, 106, timberDark);
  }
  // Peeled pine log resting horizontally across both sawhorses
  g.box(26, 10, 100, 42, 12, 103, peeledLog);

  // Grounded Seasoned Lumber Stack under East Porch bay (gx = 86..102)
  g.box(87, 1, 98, 101, 2, 105, timberDark);
  g.box(86, 3, 98, 102, 4, 105, pinePlank);
  g.box(87, 5, 99, 101, 6, 104, peeledLog);
  g.box(86, 7, 98, 102, 8, 105, pinePlank);

  // East (+X) Covered Beam-Storage Shed (gx = B..SHED_X, gz = 38..76)
  for (const pz of [38, 57, 76]) {
    g.box(SHED_X - 2, 1, pz - 1, SHED_X, 32, pz + 1, timberFrame);
    g.box(SHED_X - 2, 1, pz - 1, SHED_X, 4, pz + 1, plinthStone);
    g.box(B + 1, 31, pz - 1, SHED_X, 33, pz + 1, timberDark);
  }
  g.box(SHED_X - 2, 31, 37, SHED_X, 33, 77, timberDark);
  for (let dx = 0; dx <= 16; dx += 1) {
    const ry = 39 - Math.floor(dx * 0.36);
    const col = dx % 4 === 0 ? shingleDark : shingleRoof;
    g.box(B + 1 + dx, ry, 37, B + 1 + dx, ry + 1, 77, col);
  }
  // Dry-masonry chisel-sharpening grindstone stone trough under East shed (ZERO water voxels!)
  g.box(B + 5, 1, 62, B + 12, 7, 72, plinthStone);
  g.clearBox(B + 6, 3, 63, B + 11, 8, 71);
  // Stone grindstone wheel mounted on grounded timber uprights & iron axle spanning trough walls
  g.box(B + 5, 7, 67, B + 5, 10, 67, timberFrame);
  g.box(B + 12, 7, 67, B + 12, 10, 67, timberFrame);
  g.box(B + 5, 9, 67, B + 12, 10, 67, ironDark, 'metal');
  g.box(B + 7, 7, 65, B + 10, 12, 69, quoinStone);

  // =========================================================================
  // 5. WEST (-X = A) HOLLOW-FLUE WARM-BRICK GLUE-POT CHIMNEY
  // =========================================================================
  const chimZ = MID_Z;
  g.box(A - 7, 0, chimZ - 6, A + 1, FLOOR2 + 4, chimZ + 6, brickRed);
  g.box(A - 6, FLOOR2 + 5, chimZ - 5, A, PLATE + 8, chimZ + 5, brickDark);
  g.box(A - 5, PLATE + 9, chimZ - 4, A - 1, 102, chimZ + 4, brickRed);
  g.box(A - 6, 102, chimZ - 5, A, 104, chimZ + 5, quoinStone);
  // Genuine hollow vertical flue straight through chimney top
  g.clearBox(A - 4, 6, chimZ - 2, A - 2, 106, chimZ + 2);

  // =========================================================================
  // 6. SHUTTERED JOINERY WINDOWS ON ALL 4 FACADES (14 GLASS PANES)
  // =========================================================================
  // Front (+Z = D): 2 Story 1 + 2 Story 2 flanking windows = 4 panes
  for (const wx of [34, 94]) {
    carveShutteredWindowZ(g, wx, 11, D, 4, 14, timberFrame, shutterWood, quoinStone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(18), toLocalZ(D - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowZ(g, wx, FLOOR2 + 8, D, 4, 14, timberFrame, shutterWood, quoinStone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // Rear (-Z = C): 2 Story 1 + 2 Story 2 windows = 4 panes (facing -Z)
  for (const wx of [36, 92]) {
    carveShutteredWindowZ(g, wx, 11, C, 4, 14, timberFrame, shutterWood, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(18), toLocalZ(C + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowZ(g, wx, FLOOR2 + 8, C, 4, 14, timberFrame, shutterWood, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(C + 1)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // West (-X = A): 2 Story 1 + 2 Story 2 flanking windows = 4 panes (facing -X)
  for (const wz of [36, 78]) {
    carveShutteredWindowX(g, wz, 11, A, 4, 13, timberFrame, shutterWood, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(17.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowX(g, wz, FLOOR2 + 8, A, 4, 13, timberFrame, shutterWood, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 14.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // East (+X = B): 2 Story 2 windows = 2 panes (facing +X)
  for (const wz of [42, 72]) {
    carveShutteredWindowX(g, wz, FLOOR2 + 8, B, 4, 13, timberFrame, shutterWood, quoinStone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 14.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 7. STEEP CEDAR-SHINGLE GABLE ROOF & FRONT 2F LUMBER HOIST BEAM
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 28
  const halfX = Math.floor((B - A) / 2); // 44
  for (let dy = 0; dy <= roofH; dy += 1) {
    const halfSpan = Math.max(2, halfX + 4 - Math.round((dy / roofH) * (halfX + 2)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 1;
    const col = isRidge ? timberDark : (dy % 4 === 0 ? shingleDark : shingleRoof);
    g.box(MID - halfSpan, gy, C - 3, MID - halfSpan + 2, gy, D + 3, col);
    g.box(MID + halfSpan - 2, gy, C - 3, MID + halfSpan, gy, D + 3, col);
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 3, MID + halfSpan, gy + 1, D + 3, timberDark);
    }
    // Front & Rear masonry/plaster gable triangles
    const gableW = Math.max(0, halfSpan - 3);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 2, MID + gableW, gy, D, plasterWall);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 2, plasterWall);
      g.box(MID - gableW - 1, gy, D, MID - gableW, gy, D + 1, timberDark);
      g.box(MID + gableW, gy, D, MID + gableW + 1, gy, D + 1, timberDark);
      g.box(MID - gableW - 1, gy, C - 1, MID - gableW, gy, C, timberDark);
      g.box(MID + gableW, gy, C - 1, MID + gableW + 1, gy, C, timberDark);
    }
  }
  // Projecting front gable timber hoist beam (supporting `carpenter_hoist_pulley`)
  g.box(MID - 1, PULLEY_Y + 3, D - 2, MID + 1, PULLEY_Y + 5, PULLEY_Z + 2, timberDark);
  // Re-ensure West hollow chimney flue pierces roof cleanly
  g.box(A - 5, PLATE + 9, chimZ - 4, A - 1, 102, chimZ + 4, brickRed);
  g.box(A - 6, 102, chimZ - 5, A, 104, chimZ + 5, quoinStone);
  g.clearBox(A - 4, 6, chimZ - 2, A - 2, 106, chimZ + 2);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `PULLEY_KEY`)
  // =========================================================================
  // Submesh 1: `carpenter_handsaw_sign` (forged-iron & brass swinging handsaw sign)
  g.box(SIGN_X - 1, SIGN_Y + 3, PORCH_Z - 1, SIGN_X + 1, SIGN_Y + 4, SIGN_Z + 2, ironDark, 'metal');
  g.box(SIGN_X - 2, SIGN_Y, SIGN_Z, SIGN_X - 2, SIGN_Y + 3, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X + 2, SIGN_Y, SIGN_Z, SIGN_X + 2, SIGN_Y + 3, SIGN_Z, ironDark, SIGN_KEY);
  // Handsaw blade & brass handle silhouette
  g.box(SIGN_X - 4, SIGN_Y - 3, SIGN_Z, SIGN_X + 2, SIGN_Y, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X + 2, SIGN_Y - 4, SIGN_Z, SIGN_X + 4, SIGN_Y, SIGN_Z, brassGold, SIGN_KEY);

  // Submesh 2: `carpenter_hoist_pulley` (iron lumber-hoist pulley wheel under front gable beam)
  g.box(PULLEY_X, PULLEY_Y + 1, PULLEY_Z, PULLEY_X, PULLEY_Y + 3, PULLEY_Z, ironDark, PULLEY_KEY);
  g.box(PULLEY_X - 1, PULLEY_Y - 2, PULLEY_Z - 2, PULLEY_X + 1, PULLEY_Y + 1, PULLEY_Z + 2, ironDark, PULLEY_KEY);
  g.box(PULLEY_X, PULLEY_Y - 1, PULLEY_Z, PULLEY_X, PULLEY_Y, PULLEY_Z, brassGold, PULLEY_KEY);
  g.box(PULLEY_X, PULLEY_Y - 6, PULLEY_Z, PULLEY_X, PULLEY_Y - 2, PULLEY_Z, peeledLog, PULLEY_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED CANVAS DUST CURTAINS (ZERO CLIPPING / FLOATING)
  // =========================================================================
  // Front (+Z = PORCH_Z + 1) iron crossbars bolted to porch eaves beam (clear of central entry)
  for (const bx of [34, 94]) {
    g.box(bx - 4, 32, PORCH_Z + 1, bx + 4, 33, PORCH_Z + 1, ironDark, 'metal');
    g.box(bx - 3, 32, PORCH_Z - 1, bx - 3, 33, PORCH_Z + 1, ironDark, 'metal');
    g.box(bx + 3, 32, PORCH_Z - 1, bx + 3, 33, PORCH_Z + 1, ironDark, 'metal');
  }
  // East (+X = SHED_X + 1) iron crossbars bolted to shed eaves beam
  for (const bz of [47, 67]) {
    g.box(SHED_X + 1, 31, bz - 4, SHED_X + 1, 32, bz + 4, ironDark, 'metal');
    g.box(SHED_X - 1, 31, bz - 3, SHED_X + 1, 32, bz - 3, ironDark, 'metal');
    g.box(SHED_X - 1, 31, bz + 3, SHED_X + 1, 32, bz + 3, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(34), toLocalY(32), toLocalZ(PORCH_Z + 1)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8c8aa,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(32), toLocalZ(PORCH_Z + 1)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb87634,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X + 1), toLocalY(31), toLocalZ(47)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd8c8aa,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X + 1), toLocalY(31), toLocalZ(67)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb87634,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.0,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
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
      if (buf && (buf.materialKey === SIGN_KEY || buf.materialKey === PULLEY_KEY)) {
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
