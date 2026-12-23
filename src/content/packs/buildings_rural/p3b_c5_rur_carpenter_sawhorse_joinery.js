/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_carpenter_sawhorse_joinery.js
 * Session 5 Unified Variant B Upgrade (Wave U1F03 Seat 5) - In-Place 6.25cm Refinement:
 * `c5_rur_carpenter_sawhorse_joinery` - 木匠锯马细木工坊 / 挑棚原木木匠锯木坊
 * (Cantilever-Canopy Timber Carpenter Sawhorse Joinery).
 *
 * Unified Variant B (0.0625m / 1/16m) Mastercraft Upgrades:
 *  1. 0.0625m (6.25cm) grid resolution (`S = 1.6x` from 0.10m) preserving exact metric
 *     footprint, dual hollowed South/North portals, continuous 58-step walkable oak
 *     staircase (`levels: [0, 3.625]`), grounded front sawhorse work-porch, East
 *     beam-storage shed with dry grindstone trough, and West hollow-flue brick chimney.
 *  2. ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) sculpted across
 *     stepped masonry/timber corner & bay piers, South workshop arched portal crown,
 *     diagonal timber knee-braces, exposed eaves rafter tails, deep-recessed shuttered
 *     windows with muntins & iron hinge straps, and iron reinforcement brackets.
 *  3. Full `paint()` surface craft across all plaster walls, damp stone plinths,
 *     half-timber framing, woodgrain planks, exposed log endgrain (`endgrain`),
 *     cedar-shingle roofs, brick chimney, and forged iron/brass fittings.
 *  4. 100% preservation of all 9 named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`,
 *     `default`), kinetic submeshes (`carpenter_handsaw_sign`, `carpenter_hoist_pulley`),
 *     5 interaction sockets, 14 glassPanes, and 4 bracketed canvas clothParts.
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c5_rur_carpenter_sawhorse_joinery';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B rural timber & masonry craft
const GRID_W = 218; // 13.625m width (West brick chimney + main workshop + East timber shed)
const GRID_H = 180; // 11.25m height (2 stories + steep cedar-shingle gable roof + chimney)
const GRID_D = 198; // 12.375m depth (Rear hood + main workshop + Front sawhorse work-porch)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 58; // Story 2 seasoned lumber drying loft elevation at 3.625m
const PLATE = 109; // Upper eaves wall plate at 6.8125m (3.1875m loft height)
const RIDGE_Y = 154; // Steep cedar-shingle roof ridge at 9.625m

// Main 2-story joinery hall footprint (8.75m x 7.00m)
const A = 32;
const B = 172;
const C = 35;
const D = 147;
const MID = 102;
const MID_Z = 91;

// Front (+Z) work-porch & East (+X) beam-storage shed extents
const PORCH_Z = D + 29; // 176
const SHED_X = B + 26; // 198

// Main South portal & Rear North lumber-cart portal clear dimensions
const DOOR_W = 32; // 2.00m clear width
const DOOR_H = 42; // 2.625m clear height
const REAR_DOOR_W = 28; // 1.75m clear width
const REAR_DOOR_H = 40; // 2.50m clear height

// Continuous walkable 58-step oak staircase along West interior wall (ascending South->North)
const STAIR_X = A + 6; // 38
const STAIR_W = 19; // 1.1875m clear stair width
const STAIR_Z_START = 118; // South bottom step
const STAIR_TREADS = 58; // 58 risers of 0.0625m = 3.625m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'carpenter_handsaw_sign';
const PULLEY_KEY = 'carpenter_hoist_pulley';
const SIGN_X = 131;
const SIGN_Y = 48;
const SIGN_Z = PORCH_Z + 3; // 179
const PULLEY_X = MID; // 102
const PULLEY_Y = PLATE + 19; // 128 (8.00m under front gable hoist beam)
const PULLEY_Z = D + 13; // 160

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
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.1875m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(PORCH_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(PORCH_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_rear_lumber_door',
      role: 'lumber_cart_delivery_door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 16) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 3) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 22) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_joinery_bench',
      role: 'carpenter_joinery_bench',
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
      id: 'sock_handsaw_sign',
      role: 'carpenter_handsaw_sign_control',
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
      id: 'sock_hoist_pulley',
      role: 'lumber_hoist_pulley_control',
      part: PULLEY_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PORCH_Z + 6) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PULLEY_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PULLEY_X), y: 0, z: toLocalZ(PORCH_Z + 13) }),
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
    amplitude: 0.14,
    speed: 0.85,
  }),
  Object.freeze({
    node: PULLEY_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(PULLEY_X), toLocalY(PULLEY_Y + 3), toLocalZ(PULLEY_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(21), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_lumber_cart_rear',
      kind: 'door',
      socket: 'sock_rear_lumber_door',
      at: Object.freeze([toLocalX(MID), toLocalY(19), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'station_carpenter_joinery',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sock_joinery_bench',
      at: Object.freeze([toLocalX(MID + 22), 0.85, toLocalZ(MID_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 6), toLocalZ(D + 3)]),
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

/**
 * Carves a deep-recessed shuttered workshop window on a Z-aligned wall (Front/Rear)
 * with stepped stone sill, drip molding, timber jambs, cross muntins, and iron hinge straps.
 */
function carveShutteredWindowZ(g, cx, y0, wallZ, halfW, totalH, timberCol, shutterCol, trimCol, ironCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(cx - halfW - 2, y0 - 2, sillZ0, cx + halfW + 2, y0, sillZ1, trimCol);
  g.box(cx - halfW - 1, y0 - 3, outDir > 0 ? wallZ + 1 : wallZ - 2, cx + halfW + 1, y0 - 3, outDir > 0 ? wallZ + 2 : wallZ - 1, trimCol);
  g.box(cx - halfW - 2, y0 + totalH + 1, sillZ0, cx + halfW + 2, y0 + totalH + 3, sillZ1, timberCol);
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, timberCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 2, y0 + totalH, wallZ + 1, timberCol);
  // Open flanking wooden shutters with forged-iron strap hinges
  const shZ = outDir > 0 ? wallZ + 1 : wallZ - 1;
  const shOut = outDir > 0 ? wallZ + 2 : wallZ - 2;
  g.box(cx - halfW - 6, y0, shZ, cx - halfW - 3, y0 + totalH, shZ, shutterCol);
  g.box(cx + halfW + 3, y0, shZ, cx + halfW + 6, y0 + totalH, shZ, shutterCol);
  for (const hy of [y0 + 3, y0 + totalH - 4]) {
    g.box(cx - halfW - 5, hy, shOut, cx - halfW - 2, hy, shOut, ironCol, 'metal');
    g.box(cx + halfW + 2, hy, shOut, cx + halfW + 5, hy, shOut, ironCol, 'metal');
  }
  // Recessed timber cross muntin
  const mullZ = wallZ - outDir;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, timberCol);
  g.box(cx - halfW + 1, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW - 1, y0 + Math.floor(totalH * 0.5), mullZ, timberCol);
}

/**
 * Carves a deep-recessed shuttered workshop window on an X-aligned wall (West/East)
 * with stepped stone sill, drip molding, timber jambs, cross muntins, and iron hinge straps.
 */
function carveShutteredWindowX(g, cz, y0, wallX, halfW, totalH, timberCol, shutterCol, trimCol, ironCol, outDir) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, cz - halfW - 2, sillX1, y0, cz + halfW + 2, trimCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 2, y0 - 3, cz - halfW - 1, outDir > 0 ? wallX + 2 : wallX - 1, y0 - 3, cz + halfW + 1, trimCol);
  g.box(sillX0, y0 + totalH + 1, cz - halfW - 2, sillX1, y0 + totalH + 3, cz + halfW + 2, timberCol);
  g.box(wallX - 1, y0, cz - halfW - 2, wallX + 1, y0 + totalH, cz - halfW - 1, timberCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 2, timberCol);
  const shX = outDir > 0 ? wallX + 1 : wallX - 1;
  const shOut = outDir > 0 ? wallX + 2 : wallX - 2;
  g.box(shX, y0, cz - halfW - 6, shX, y0 + totalH, cz - halfW - 3, shutterCol);
  g.box(shX, y0, cz + halfW + 3, shX, y0 + totalH, cz + halfW + 6, shutterCol);
  for (const hy of [y0 + 3, y0 + totalH - 4]) {
    g.box(shOut, hy, cz - halfW - 5, shOut, hy, cz - halfW - 2, ironCol, 'metal');
    g.box(shOut, hy, cz + halfW + 2, shOut, hy, cz + halfW + 5, ironCol, 'metal');
  }
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, timberCol);
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW + 1, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW - 1, timberCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Rural timber joinery surface-craft palette (100% paint())
  const plinthStone = paint('ashlar', 0x5c5750);
  const dampStone = paint('ashlar', 0x454a42);
  const quoinStone = paint('ashlar', 0x878178);
  const cobble = paint('tile', 0x6b645c);
  const plasterWall = paint('plaster', 0xd6c7b0);
  const timberFrame = paint('timber', 0x4a2f1d);
  const timberDark = paint('timber', 0x342013);
  const pinePlank = paint('timber', 0x8e613c);
  const oakTreadAlt = paint('timber', 0x7d5332);
  const peeledLog = paint('timber', 0xc28a58);
  const logEndgrain = paint('endgrain', 0xd8a872);
  const shingleRoof = paint('tile', 0x784d33);
  const shingleDark = paint('tile', 0x5c3924);
  const shutterWood = paint('timber', 0x6e3416);
  const brickRed = paint('ashlar', 0x824634);
  const brickDark = paint('ashlar', 0x663526);
  const ironDark = paint('metal', 0x2d3138);
  const brassGold = paint('metal', 0xcfa044);
  const warmLamp = paint('glaze', 0xffc85e);

  // Exterior wall frames for ArchitecturalRelief
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUND FLOOR SLAB (gy = 0) & TWO-STORY HALF-TIMBER JOINERY SHELL
  // =========================================================================
  // Flush ground slab strictly at gy = 0 (main hall + front porch + east shed)
  g.box(A - 3, 0, C - 3, B + 3, 0, PORCH_Z + 2, cobble);
  g.box(B, 0, 58, SHED_X + 2, 0, 125, cobble);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, pinePlank);

  // Perimeter plaster walls (6 voxels = 0.375m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 5, plasterWall);
  g.box(A, 1, D - 5, B, PLATE, D, plasterWall);
  g.box(A, 1, C, A + 5, PLATE, D, plasterWall);
  g.box(B - 5, 1, C, B, PLATE, D, plasterWall);

  // Fieldstone lower plinth dado (gy = 1..11) with damp base course (gy = 1..4) around all 4 exteriors
  for (const [frame, u0, u1] of [
    [frontWall, A - 1, B + 1],
    [rearWall, A - 1, B + 1],
    [leftWall, C - 1, D + 1],
    [rightWall, C - 1, D + 1],
  ]) {
    frame(u0, 1, 1, u1, 4, 2, dampStone);
    frame(u0, 5, 1, u1, 10, 2, plinthStone);
    frame(u0, 11, 1, u1, 11, 2, quoinStone);
  }

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 6, 1, C + 6, B - 6, FLOOR2 - 3, D - 6);
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Story 2 pine floor slab at gy = FLOOR2 - 2..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pinePlank);

  // ArchitecturalRelief.steppedPier stone-and-timber corner & bay piers (1F) + 2F timber framing & diagonal knee braces
  for (const px of [A + 3, 70, 134, B - 3]) {
    const half = (px === A + 3 || px === B - 3) ? 3 : 2;
    steppedPier(frontWall, { center: px, base: 1, spring: FLOOR2 - 1, half, stone: timberFrame, trim: quoinStone });
    steppedPier(rearWall, { center: px, base: 1, spring: FLOOR2 - 1, half, stone: timberFrame, trim: quoinStone });
    frontWall(px - 2, FLOOR2, 0, px + 2, PLATE, 2, timberFrame);
    rearWall(px - 2, FLOOR2, 0, px + 2, PLATE, 2, timberFrame);
    // 2F diagonal timber braces flanking upper bays
    for (let k = 0; k < 6; k += 1) {
      if (px < B - 10) {
        frontWall(px + 2 + k, FLOOR2 + 3 + k * 2, 1, px + 3 + k, FLOOR2 + 4 + k * 2, 1, timberDark);
        rearWall(px + 2 + k, FLOOR2 + 3 + k * 2, 1, px + 3 + k, FLOOR2 + 4 + k * 2, 1, timberDark);
      }
      if (px > A + 10) {
        frontWall(px - 3 - k, FLOOR2 + 3 + k * 2, 1, px - 2 - k, FLOOR2 + 4 + k * 2, 1, timberDark);
        rearWall(px - 3 - k, FLOOR2 + 3 + k * 2, 1, px - 2 - k, FLOOR2 + 4 + k * 2, 1, timberDark);
      }
    }
  }
  for (const pz of [C + 3, 74, 112, D - 3]) {
    const half = (pz === C + 3 || pz === D - 3) ? 3 : 2;
    steppedPier(leftWall, { center: pz, base: 1, spring: FLOOR2 - 1, half, stone: timberFrame, trim: quoinStone });
    steppedPier(rightWall, { center: pz, base: 1, spring: FLOOR2 - 1, half, stone: timberFrame, trim: quoinStone });
    leftWall(pz - 2, FLOOR2, 0, pz + 2, PLATE, 2, timberFrame);
    rightWall(pz - 2, FLOOR2, 0, pz + 2, PLATE, 2, timberFrame);
  }

  // Story 2 timber belt beams with iron corner reinforcement plates
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, C, timberDark);
  g.box(A - 3, FLOOR2 - 2, D, B + 3, FLOOR2 + 1, D + 3, timberDark);
  g.box(A - 3, FLOOR2 - 2, C - 3, A, FLOOR2 + 1, D + 3, timberDark);
  g.box(B, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, D + 3, timberDark);

  // Heavy eaves wall plates
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, C + 1, timberDark);
  g.box(A - 4, PLATE - 2, D - 1, B + 4, PLATE + 1, D + 4, timberDark);
  g.box(A - 4, PLATE - 2, C - 4, A + 1, PLATE + 1, D + 4, timberDark);
  g.box(B - 1, PLATE - 2, C - 4, B + 4, PLATE + 1, D + 4, timberDark);

  // Exposed timber eaves rafter tails projecting beneath West & East main roof eaves
  for (let rz = C; rz <= D; rz += 8) {
    g.box(A - 6, PLATE - 3, rz, A - 1, PLATE - 2, rz + 1, timberDark);
    g.box(B + 1, PLATE - 3, rz, B + 6, PLATE - 2, rz + 1, timberDark);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 58-STEP OAK STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  g.clearBox(STAIR_X - 2, FLOOR2 - 3, 59, STAIR_X + STAIR_W + 1, FLOOR2 + 3, STAIR_Z_START + 6);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..58 (top tread flush with FLOOR2 = 58)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 118 down to 61
    const treadCol = s % 2 === 0 ? pinePlank : oakTreadAlt;
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 44), sz);
  }
  // Story 2 stairwell oak balustrade (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 1, FLOOR2 + 1, 64, STAIR_X + STAIR_W + 2, FLOOR2 + 13, STAIR_Z_START + 3, timberFrame);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 4, STAIR_X + STAIR_W + 2, FLOOR2 + 13, STAIR_Z_START + 5, timberFrame);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS: MAIN SOUTH (+Z) & REAR LUMBER-CART (-Z)
  // =========================================================================
  // Main South (+Z = D) portal: 2.00m wide x 2.625m tall, zero glass in passage, crowned by archRing
  const doorHalf = Math.floor(DOOR_W / 2); // 16
  const doorSpring = 26; // 26 + 16 = 42 = DOOR_H
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorHalf * doorHalf - dx * dx)));
    g.clearBox(MID + dx, 1, D - 6, MID + dx, ah, D + 5);
  }
  g.box(MID - doorHalf - 3, 1, D - 1, MID - doorHalf - 1, doorSpring + 2, D + 3, timberDark);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 3, doorSpring + 2, D + 3, timberDark);
  archRing(frontWall, {
    center: MID,
    spring: doorSpring,
    radius: doorHalf,
    thickness: 3,
    depth: 4,
    stone: quoinStone,
    joint: plinthStone,
    key: timberDark,
  });
  // Warm brass workshop lanterns flanking main South doorway
  for (const lx of [80, 124]) {
    g.box(lx, 36, D + 3, lx + 2, 41, D + 5, warmLamp, 'emissive_lamp');
    g.box(lx - 1, 42, D + 2, lx + 3, 43, D + 6, ironDark, 'metal');
    g.box(lx - 1, 35, D + 2, lx + 3, 35, D + 6, ironDark, 'metal');
  }

  // Rear North (-Z = C) lumber-cart portal: 1.75m wide x 2.50m tall, zero glass in passage
  const rearHalf = Math.floor(REAR_DOOR_W / 2); // 14
  g.clearBox(MID - rearHalf, 1, C - 5, MID + rearHalf, REAR_DOOR_H, C + 6);
  g.box(MID - rearHalf - 3, 1, C - 3, MID - rearHalf - 1, REAR_DOOR_H + 3, C + 1, timberDark);
  g.box(MID + rearHalf + 1, 1, C - 3, MID + rearHalf + 3, REAR_DOOR_H + 3, C + 1, timberDark);
  g.box(MID - rearHalf - 4, REAR_DOOR_H + 1, C - 3, MID + rearHalf + 4, REAR_DOOR_H + 4, C + 1, timberDark);
  // Sloped cedar-shingle rear doorway weather hood with exposed timber rafters
  for (let dz = 0; dz <= 10; dz += 1) {
    const hy = REAR_DOOR_H + 9 - Math.floor(dz * 0.5);
    g.box(MID - rearHalf - 6, hy, C - 1 - dz, MID + rearHalf + 6, hy + 1, C - 1 - dz, dz % 3 === 0 ? shingleDark : shingleRoof);
  }

  // =========================================================================
  // 4. FRONT SAWHORSE WORK-PORCH (+Z) & EAST BEAM-STORAGE SHED (+X)
  // =========================================================================
  // Grounded heavy timber porch posts with stone plinth bases, knee braces & iron strap joints
  for (const px of [A + 3, 74, 131, B - 3]) {
    g.box(px - 2, 1, PORCH_Z - 3, px + 2, 53, PORCH_Z, timberFrame);
    g.box(px - 3, 1, PORCH_Z - 4, px + 3, 7, PORCH_Z + 1, plinthStone);
    g.box(px - 2, 1, PORCH_Z - 3, px + 2, 3, PORCH_Z, dampStone);
    // Forged-iron reinforcement collar straps at base & eaves beam joint
    g.box(px - 2, 8, PORCH_Z - 3, px + 2, 9, PORCH_Z, ironDark, 'metal');
    g.box(px - 2, 50, PORCH_Z - 3, px + 2, 51, PORCH_Z, ironDark, 'metal');
    // Diagonal knee braces connecting posts to overhead eaves beam
    g.box(px - 1, 44, PORCH_Z - 8, px + 1, 47, PORCH_Z - 5, timberDark);
    g.box(px - 1, 47, PORCH_Z - 6, px + 1, 51, PORCH_Z - 3, timberDark);
  }
  // Porch eaves beam, exposed rafter tails & sloped shingle work-canopy roof
  g.box(A, 51, PORCH_Z - 3, B, 54, PORCH_Z, timberDark);
  for (let rx = A + 4; rx <= B - 4; rx += 10) {
    g.box(rx, 50, PORCH_Z - 1, rx + 1, 51, PORCH_Z + 2, timberDark);
  }
  for (let dz = 0; dz <= 29; dz += 1) {
    const ry = 64 - Math.floor(dz * 0.36);
    const col = dz % 5 === 0 ? shingleDark : shingleRoof;
    g.box(A - 2, ry, D + 1 + dz, B + 2, ry + 1, D + 1 + dz, col);
  }

  // Grounded Twin X-Frame Sawhorses cradling a Peeled Pine Log under West Porch bay (gx = 42..67)
  for (const sx of [46, 62]) {
    g.box(sx, 1, 157, sx + 2, 13, 159, timberFrame);
    g.box(sx, 1, 166, sx + 2, 13, 168, timberFrame);
    g.box(sx, 13, 155, sx + 2, 15, 170, timberDark);
    g.box(sx, 13, 161, sx + 2, 14, 164, ironDark, 'metal');
  }
  // Peeled pine log resting horizontally across both sawhorses with exposed endgrain cuts
  g.box(43, 16, 160, 66, 19, 165, peeledLog);
  g.box(42, 16, 160, 42, 19, 165, logEndgrain);
  g.box(67, 16, 160, 67, 19, 165, logEndgrain);

  // Grounded Seasoned Lumber Stack under East Porch bay (gx = 138..163) with visible endgrain
  g.box(139, 1, 157, 162, 3, 168, timberDark);
  g.box(138, 4, 157, 163, 6, 168, pinePlank);
  g.box(139, 7, 158, 162, 9, 167, peeledLog);
  g.box(138, 10, 157, 163, 12, 168, pinePlank);
  g.box(138, 4, 157, 138, 12, 168, logEndgrain);
  g.box(163, 4, 157, 163, 12, 168, logEndgrain);

  // East (+X) Covered Beam-Storage Shed (gx = B..SHED_X, gz = 61..122)
  for (const pz of [61, 91, 122]) {
    g.box(SHED_X - 3, 1, pz - 2, SHED_X, 51, pz + 2, timberFrame);
    g.box(SHED_X - 4, 1, pz - 3, SHED_X + 1, 7, pz + 3, plinthStone);
    g.box(SHED_X - 3, 48, pz - 2, SHED_X, 49, pz + 2, ironDark, 'metal');
    g.box(B + 1, 50, pz - 2, SHED_X, 53, pz + 2, timberDark);
  }
  g.box(SHED_X - 3, 50, 59, SHED_X, 53, 123, timberDark);
  for (let dx = 0; dx <= 26; dx += 1) {
    const ry = 62 - Math.floor(dx * 0.36);
    const col = dx % 5 === 0 ? shingleDark : shingleRoof;
    g.box(B + 1 + dx, ry, 59, B + 1 + dx, ry + 1, 123, col);
  }
  // Dry-masonry chisel-sharpening grindstone stone trough under East shed (ZERO water voxels)
  g.box(B + 8, 1, 99, B + 19, 11, 115, plinthStone);
  g.clearBox(B + 10, 5, 101, B + 17, 13, 113);
  // Stone grindstone wheel mounted on grounded timber uprights & iron axle spanning trough walls
  g.box(B + 8, 11, 107, B + 9, 16, 108, timberFrame);
  g.box(B + 18, 11, 107, B + 19, 16, 108, timberFrame);
  g.box(B + 8, 14, 107, B + 19, 16, 108, ironDark, 'metal');
  g.box(B + 11, 11, 104, B + 16, 19, 110, quoinStone);

  // =========================================================================
  // 5. WEST (-X = A) HOLLOW-FLUE WARM-BRICK GLUE-POT CHIMNEY
  // =========================================================================
  const chimZ = MID_Z;
  g.box(A - 11, 0, chimZ - 10, A + 1, FLOOR2 + 6, chimZ + 10, brickRed);
  g.box(A - 11, 0, chimZ - 10, A + 1, 5, chimZ + 10, dampStone);
  g.box(A - 10, FLOOR2 + 7, chimZ - 8, A, PLATE + 13, chimZ + 8, brickDark);
  g.box(A - 8, PLATE + 14, chimZ - 6, A - 1, 163, chimZ + 6, brickRed);
  // Corbeled brick & stone chimney crown (gy = 162..167 -> 10.50m peak)
  g.box(A - 9, 162, chimZ - 7, A, 163, chimZ + 7, brickDark);
  g.box(A - 10, 164, chimZ - 8, A + 1, 167, chimZ + 8, quoinStone);
  // Genuine hollow vertical flue straight through chimney top
  g.clearBox(A - 6, 10, chimZ - 3, A - 3, 170, chimZ + 3);

  // =========================================================================
  // 6. SHUTTERED JOINERY WINDOWS ON ALL 4 FACADES (14 GLASS PANES)
  // =========================================================================
  // Front (+Z = D): 2 Story 1 + 2 Story 2 flanking windows = 4 panes
  for (const wx of [54, 150]) {
    carveShutteredWindowZ(g, wx, 18, D, 6, 22, timberFrame, shutterWood, quoinStone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(29), toLocalZ(D - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowZ(g, wx, FLOOR2 + 13, D, 6, 22, timberFrame, shutterWood, quoinStone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 24), toLocalZ(D - 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // Rear (-Z = C): 2 Story 1 + 2 Story 2 windows = 4 panes (facing -Z)
  for (const wx of [58, 147]) {
    carveShutteredWindowZ(g, wx, 18, C, 6, 22, timberFrame, shutterWood, quoinStone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(29), toLocalZ(C + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowZ(g, wx, FLOOR2 + 13, C, 6, 22, timberFrame, shutterWood, quoinStone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 24), toLocalZ(C + 2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // West (-X = A): 2 Story 1 + 2 Story 2 flanking windows = 4 panes (facing -X)
  for (const wz of [58, 125]) {
    carveShutteredWindowX(g, wz, 18, A, 6, 21, timberFrame, shutterWood, quoinStone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(28.5), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
    carveShutteredWindowX(g, wz, FLOOR2 + 13, A, 6, 21, timberFrame, shutterWood, quoinStone, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 23.5), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // East (+X = B): 2 Story 2 windows = 2 panes (facing +X)
  for (const wz of [67, 115]) {
    carveShutteredWindowX(g, wz, FLOOR2 + 13, B, 6, 21, timberFrame, shutterWood, quoinStone, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + 23.5), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb9d6e4,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 7. STEEP CEDAR-SHINGLE GABLE ROOF & FRONT 2F LUMBER HOIST BEAM
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 45
  const halfX = Math.floor((B - A) / 2); // 70
  for (let dy = 0; dy <= roofH; dy += 1) {
    const halfSpan = Math.max(3, halfX + 6 - Math.round((dy / roofH) * (halfX + 3)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 2;
    const col = isRidge ? timberDark : (dy % 5 === 0 ? shingleDark : shingleRoof);
    g.box(MID - halfSpan, gy, C - 5, MID - halfSpan + 3, gy, D + 5, col);
    g.box(MID + halfSpan - 3, gy, C - 5, MID + halfSpan, gy, D + 5, col);
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 5, MID + halfSpan, gy + 1, D + 5, timberDark);
    }
    // Front & Rear masonry/plaster gable triangles with dark timber verge bargeboards
    const gableW = Math.max(0, halfSpan - 4);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 3, MID + gableW, gy, D, plasterWall);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 3, plasterWall);
      g.box(MID - gableW - 2, gy, D, MID - gableW, gy, D + 2, timberDark);
      g.box(MID + gableW, gy, D, MID + gableW + 2, gy, D + 2, timberDark);
      g.box(MID - gableW - 2, gy, C - 2, MID - gableW, gy, C, timberDark);
      g.box(MID + gableW, gy, C - 2, MID + gableW + 2, gy, C, timberDark);
    }
  }
  // Projecting front gable timber hoist beam with iron reinforcement strap & endgrain face
  g.box(MID - 2, PULLEY_Y + 5, D - 3, MID + 2, PULLEY_Y + 8, PULLEY_Z + 3, timberDark);
  g.box(MID - 2, PULLEY_Y + 5, PULLEY_Z + 4, MID + 2, PULLEY_Y + 8, PULLEY_Z + 4, logEndgrain);
  g.box(MID - 2, PULLEY_Y + 4, PULLEY_Z - 1, MID + 2, PULLEY_Y + 9, PULLEY_Z + 1, ironDark, 'metal');

  // Re-ensure West hollow chimney flue pierces roof cleanly
  g.box(A - 8, PLATE + 14, chimZ - 6, A - 1, 163, chimZ + 6, brickRed);
  g.box(A - 9, 162, chimZ - 7, A, 163, chimZ + 7, brickDark);
  g.box(A - 10, 164, chimZ - 8, A + 1, 167, chimZ + 8, quoinStone);
  g.clearBox(A - 6, 10, chimZ - 3, A - 3, 170, chimZ + 3);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `PULLEY_KEY`)
  // =========================================================================
  // Submesh 1: `carpenter_handsaw_sign` (forged-iron & brass swinging handsaw sign)
  g.box(SIGN_X - 2, SIGN_Y + 5, PORCH_Z - 2, SIGN_X + 2, SIGN_Y + 6, SIGN_Z + 3, ironDark, 'metal');
  g.box(SIGN_X - 3, SIGN_Y, SIGN_Z, SIGN_X - 2, SIGN_Y + 5, SIGN_Z, ironDark, SIGN_KEY);
  g.box(SIGN_X + 2, SIGN_Y, SIGN_Z, SIGN_X + 3, SIGN_Y + 5, SIGN_Z, ironDark, SIGN_KEY);
  // Handsaw blade & brass handle silhouette
  g.box(SIGN_X - 6, SIGN_Y - 5, SIGN_Z, SIGN_X + 3, SIGN_Y, SIGN_Z + 1, ironDark, SIGN_KEY);
  g.box(SIGN_X + 3, SIGN_Y - 6, SIGN_Z, SIGN_X + 6, SIGN_Y, SIGN_Z + 1, brassGold, SIGN_KEY);

  // Submesh 2: `carpenter_hoist_pulley` (iron lumber-hoist pulley wheel under front gable beam)
  g.box(PULLEY_X, PULLEY_Y + 2, PULLEY_Z, PULLEY_X + 1, PULLEY_Y + 5, PULLEY_Z, ironDark, PULLEY_KEY);
  g.box(PULLEY_X - 2, PULLEY_Y - 3, PULLEY_Z - 3, PULLEY_X + 2, PULLEY_Y + 2, PULLEY_Z + 3, ironDark, PULLEY_KEY);
  g.box(PULLEY_X - 1, PULLEY_Y - 1, PULLEY_Z - 1, PULLEY_X + 1, PULLEY_Y, PULLEY_Z + 1, brassGold, PULLEY_KEY);
  g.box(PULLEY_X, PULLEY_Y - 10, PULLEY_Z, PULLEY_X + 1, PULLEY_Y - 3, PULLEY_Z, peeledLog, PULLEY_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED CANVAS DUST CURTAINS (4 CLOTH PARTS, ZERO CLIPPING)
  // =========================================================================
  // Front (+Z = PORCH_Z + 2) iron crossbars bolted to porch eaves beam (clear of central entry)
  for (const bx of [54, 150]) {
    g.box(bx - 6, 51, PORCH_Z + 2, bx + 6, 53, PORCH_Z + 2, ironDark, 'metal');
    g.box(bx - 5, 51, PORCH_Z - 1, bx - 4, 53, PORCH_Z + 2, ironDark, 'metal');
    g.box(bx + 4, 51, PORCH_Z - 1, bx + 5, 53, PORCH_Z + 2, ironDark, 'metal');
  }
  // East (+X = SHED_X + 2) iron crossbars bolted to shed eaves beam
  for (const bz of [75, 107]) {
    g.box(SHED_X + 2, 50, bz - 6, SHED_X + 2, 52, bz + 6, ironDark, 'metal');
    g.box(SHED_X - 1, 50, bz - 5, SHED_X + 2, 52, bz - 4, ironDark, 'metal');
    g.box(SHED_X - 1, 50, bz + 4, SHED_X + 2, 52, bz + 5, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(51), toLocalZ(PORCH_Z + 2)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8c8aa,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(150), toLocalY(51), toLocalZ(PORCH_Z + 2)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb87634,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X + 2), toLocalY(50), toLocalZ(75)]),
      size: Object.freeze([0.75, 1.60]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd8c8aa,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X + 2), toLocalY(50), toLocalZ(107)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.625]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.5,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.55,"hz":4,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c5_rur_carpenter_sawhorse_joinery_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_carpenter_sawhorse_joinery_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
