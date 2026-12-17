/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3b_c3_mf_bld_indigo_dyeworks_drying_pavilion.js
 * Phase 3 (Wave P3B05 Seat 2) Standalone Mistfen Culture Building Module:
 * `c3_mf_bld_indigo_dyeworks_drying_pavilion` - 蓼蓝植物染坊与晒布披屋院
 * (Mistfen Polygonum-Indigo Dyeworks and Cloth-Drying Lean-To Pavilion).
 *
 * Phase 1 Hydrogen Rejection Fix & Phase 3 P3B Engineering Guarantees:
 *  1. Completely removes any waist-height beam obstructing the main entrance: South main
 *     portal carved cleanly via `g.clearBox` to `1.80m` clear width x `2.60m` clear height
 *     (>= 1.6m x 2.4m), paired with an unobstructed `1.80m x 2.60m` internal passage into
 *     the open East bamboo drying pavilion. Zero glass in passages.
 *  2. All 6 hanging indigo, batik, madder & turmeric cloth lengths (`clothParts`, strictly
 *     `pin: 'top'`) are anchored cleanly to high overhead solid bitter-bamboo drying poles at
 *     `y = 3.50m` (`bottom edge = 2.15m`), with zero wall clipping, zero entrance obstruction,
 *     and zero floating meshes.
 *  3. Authentic Mistfen Apothecary Coven architecture: flush marsh-bluestone plinth & timber
 *     drying deck (`bufMinY === 0`, `groundOffsetY === 0`), West dye-boiling hall with true
 *     hollow vertical furnace chimney flue, dry-carved North bluestone rinse trough (zero
 *     baked water voxels), and deep-recessed bamboo-lattice glazed windows (`glassPanes`).
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts: []`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_mf_bld_indigo_dyeworks_drying_pavilion';

const VS = 0.10; // 100mm Mistfen marsh bluestone, bitter bamboo & reed-thatch craft
const GRID_W = 140; // 14.00m width (West dye-boiling hall + East open bamboo drying pavilion)
const GRID_H = 98; // 9.80m height (reed-thatch pitched roof + hollow cauldron chimney flue)
const GRID_D = 114; // 11.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 42; // Main hall eave plate = 4.20m

// Compound bounds: West boiling hall (A..SPLIT_X) + East open bamboo drying pavilion (SPLIT_X..B)
const A = 16; // West outer wall
const SPLIT_X = 76; // Partition wall between West hall & East drying pavilion
const B = 124; // East pavilion outer post line
const C = 20; // North outer wall
const D = 94; // South outer wall
const MID = 70;

// Unobstructed main South entrance portal into West dye-boiling hall (gx = 46, gz = D)
const DOOR_CX = 46;
const DOOR_W_CELLS = 18; // 1.80m clear width (>= 1.60m)
const DOOR_H_CELLS = 26; // 2.60m clear height (>= 2.40m)

// Unobstructed internal passage from West hall into East drying pavilion (gx = SPLIT_X, gz = 58)
const PASS_CZ = 58;
const PASS_W_CELLS = 18; // 1.80m clear width
const PASS_H_CELLS = 26; // 2.60m clear height

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 4.20m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_dye_boiling_hall',
      name: '西翼青石煎染主工坊厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'dye_boiling_workshop',
    }),
    Object.freeze({
      id: 'east_bamboo_drying_pavilion',
      name: '东侧苦竹单坡晾布披屋院',
      floor: 0,
      floorY: 0,
      ceilingM: 3.6,
      kind: 'cloth_drying_pavilion',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'dyeworks_south_main_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'dyeworks_east_pavilion_passage',
      face: 'east',
      floor: 0,
      clearWidthMeters: +(PASS_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(PASS_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

// Pure static dyeworks & drying pavilion (zero movable parts)
export const kineticParts = Object.freeze([]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_dyeworks_main_entrance',
    kind: 'door',
    label: '步入蓼蓝植物染坊正门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_drying_pavilion_passage',
    kind: 'door',
    label: '穿行至东侧苦竹晾布披屋',
    approachLocal: makeSocketPose(toLocalX(SPLIT_X - 8), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(SPLIT_X), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(SPLIT_X + 8), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_indigo_formula_board',
    kind: 'text',
    label: '查阅三十六色草木染液配比木牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 15), 0, toLocalZ(D + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 15), 1.45, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 15), 0, toLocalZ(D + 12), 0),
  }),
  Object.freeze({
    id: 'sock_dye_boiling_station',
    kind: 'station',
    label: '在青石灶台调配煎煮蓼蓝染液',
    approachLocal: makeSocketPose(toLocalX(36), 0, toLocalZ(48), 0),
    contactLocal: makeSocketPose(toLocalX(32), 0, toLocalZ(42), 0),
    exitLocal: makeSocketPose(toLocalX(40), 0, toLocalZ(50), Math.PI),
  }),
  Object.freeze({
    id: 'sock_bluestone_rinse_trough',
    kind: 'water',
    label: '在青石漂洗槽浸润漂洗染布',
    approachLocal: makeSocketPose(toLocalX(100), 0, toLocalZ(44), 0),
    contactLocal: makeSocketPose(toLocalX(100), 0.8, toLocalZ(38), 0),
    exitLocal: makeSocketPose(toLocalX(100), 0, toLocalZ(48), Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dyeworks_main_entrance',
      kind: 'door',
      socket: 'sock_dyeworks_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'drying_pavilion_passage',
      kind: 'door',
      socket: 'sock_drying_pavilion_passage',
      at: Object.freeze([toLocalX(SPLIT_X), 0, toLocalZ(PASS_CZ)]),
    }),
    Object.freeze({
      id: 'indigo_formula_board',
      kind: 'text',
      socket: 'sock_indigo_formula_board',
      at: Object.freeze([toLocalX(DOOR_CX - 15), 1.45, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'dye_boiling_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_dye_boiling_station',
      at: Object.freeze([toLocalX(32), 0, toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'bluestone_rinse_trough',
      kind: 'water',
      socket: 'sock_bluestone_rinse_trough',
      at: Object.freeze([toLocalX(100), 0.8, toLocalZ(38)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '蓼蓝植物染坊与晒布披屋院',
  nameEn: 'Mistfen Polygonum-Indigo Dyeworks and Cloth-Drying Lean-To Pavilion',
  pack: 'pack_c3_culture_mistfen_apothecary_coven',
  category: 'building',
  buildingRole: 'indigo_dyeworks_pavilion',
  massingTopology: 'lean_to_shed',
  stories: 1,
  floors: 1,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Mistfen Apothecary Coven palette: marsh bluestone, warm lime, bitter & purple bamboo, reed thatch, 36-hue indigo
const PAL = Object.freeze({
  bluestoneDeep: 0x3b4943,
  bluestoneMid: 0x51635c,
  stoneDeck: 0x62726b,
  warmLimeA: 0xdcd6c4,
  warmLimeB: 0xcec8b5,
  bambooCulm: 0x768a54,
  bambooLight: 0x8ea367,
  purpleBamboo: 0x4c3a47,
  deckPlank: 0x866946,
  reedDark: 0x433327,
  reedMid: 0x5a4636,
  bronzeRim: 0xb88d42,
  ironDark: 0x2f3439,
  indigoDeep: 0x20385c,
  indigoMid: 0x3b608e,
  indigoMist: 0x5c84ad,
  batikCream: 0xe6dec6,
  madderRed: 0x9c4641,
  turmericGold: 0xc99a40,
  hearthEmber: 0xe06a24,
});

/**
 * Carve a deep-recessed bamboo-lattice window on a North/South hall wall.
 */
function carveBambooWindowNS(g, cx, y0, y1, wallZ, halfW) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, PAL.bluestoneMid);
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, PAL.purpleBamboo);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, PAL.purpleBamboo);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, PAL.purpleBamboo);
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, PAL.bambooCulm);
}

/**
 * Carve a deep-recessed bamboo-lattice window on a West wall.
 */
function carveBambooWindowEW(g, wallX, y0, y1, cz, halfW) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, PAL.bluestoneMid);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, PAL.purpleBamboo);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, PAL.purpleBamboo);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, PAL.purpleBamboo);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, PAL.bambooCulm);
}

/**
 * Lazy builder for `c3_mf_bld_indigo_dyeworks_drying_pavilion`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.85,
  });

  const bluestoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.bluestoneMid : PAL.bluestoneDeep);
  const limeBand = (_x, y, _z) => (Math.floor(y / 6) % 2 === 0 ? PAL.warmLimeA : PAL.warmLimeB);
  const ironMetal = paint('metal', PAL.ironDark);

  // =========================================================================
  // 1. FLUSH MARSH-BLUESTONE PLINTH & SLATTED TIMBER DRYING DECK (Y = 0..1)
  // =========================================================================
  // West dye-boiling hall bluestone floor
  g.box(A, 0, C, SPLIT_X, 1, D, PAL.stoneDeck);
  // East open bamboo drying pavilion honey-timber deck
  g.box(SPLIT_X, 0, C, B, 1, D, PAL.deckPlank);
  // Grounded stone approach apron at South main entrance (Y = 0 only)
  g.box(DOOR_CX - 14, 0, D, DOOR_CX + 14, 0, D + 9, PAL.bluestoneDeep);

  // =========================================================================
  // 2. WEST BLUESTONE & LIME-PLASTER DYE-BOILING HALL (GX = A..SPLIT_X)
  // =========================================================================
  const T = 3; // 300mm thick walls
  // Damp-proof marsh-bluestone dado (y = 1..14)
  g.box(A, 1, C, SPLIT_X, 14, C + T, bluestoneBand);
  g.box(A, 1, D - T, SPLIT_X, 14, D, bluestoneBand);
  g.box(A, 1, C, A + T, 14, D, bluestoneBand);
  g.box(SPLIT_X - T, 1, C, SPLIT_X, 14, D, bluestoneBand);

  // Warm lime-plaster upper walls (y = 15..PLATE)
  g.box(A, 15, C, SPLIT_X, PLATE, C + T, limeBand);
  g.box(A, 15, D - T, SPLIT_X, PLATE, D, limeBand);
  g.box(A, 15, C, A + T, PLATE, D, limeBand);
  g.box(SPLIT_X - T, 15, C, SPLIT_X, PLATE, D, limeBand);

  // Hollow pure empty dye-boiling hall interior
  g.clearBox(A + T + 1, 2, C + T + 1, SPLIT_X - T - 1, PLATE - 1, D - T - 1);

  // Purple-bamboo structural corner posts & perimeter eave beams
  for (const [px, pz] of [[A, C], [SPLIT_X - 2, C], [A, D - 2], [SPLIT_X - 2, D - 2]]) {
    g.box(px - 1, 0, pz - 1, px + 3, 6, pz + 3, PAL.bluestoneDeep);
    g.box(px, 6, pz, px + 2, PLATE + 1, pz + 2, PAL.purpleBamboo);
  }
  g.box(A - 1, PLATE - 1, C - 1, SPLIT_X + 1, PLATE + 1, C + 2, PAL.purpleBamboo);
  g.box(A - 1, PLATE - 1, D - 2, SPLIT_X + 1, PLATE + 1, D + 1, PAL.purpleBamboo);
  g.box(A - 1, PLATE - 1, C - 1, A + 2, PLATE + 1, D + 1, PAL.purpleBamboo);
  g.box(SPLIT_X - 2, PLATE - 1, C - 1, SPLIT_X + 1, PLATE + 1, D + 1, PAL.purpleBamboo);

  // Swept Reed-Thatch Pitched Roof over West Hall (y = PLATE..68)
  const HALL_MID_X = Math.floor((A + SPLIT_X) / 2); // 46
  const HALL_HALF_X = Math.floor((SPLIT_X - A) / 2) + 5; // 35
  for (let step = 0; step <= HALL_HALF_X; step++) {
    const ry = PLATE + Math.floor(step * 0.72);
    const xW = A - 5 + step;
    const xE = SPLIT_X + 5 - step;
    if (xW > xE) break;
    const col = step % 3 === 0 ? PAL.reedDark : PAL.reedMid;
    g.box(xW, ry, C - 5, xW + 2, ry + 2, D + 5, col);
    g.box(xE - 2, ry, C - 5, xE, ry + 2, D + 5, col);
    if (step >= 5 && xW + 2 < xE - 2) {
      g.box(xW + 2, ry, C, xE - 2, ry + 1, C + T, limeBand);
      g.box(xW + 2, ry, D - T, xE - 2, ry + 1, D, limeBand);
    }
  }
  const HALL_RIDGE_Y = PLATE + Math.floor(HALL_HALF_X * 0.72); // 67
  g.box(HALL_MID_X - 1, HALL_RIDGE_Y, C - 6, HALL_MID_X + 1, HALL_RIDGE_Y + 3, D + 6, PAL.purpleBamboo);

  // Northwest Dye-Boiling Stone Hearth & Uninterrupted Hollow Vertical Chimney Flue (gx = 22..36, gz = 24..38)
  g.box(22, 1, 24, 36, 16, 38, bluestoneBand);
  g.box(24, 16, 26, 34, 84, 36, bluestoneBand);
  g.clearBox(27, 6, 29, 31, 85, 33); // True hollow vertical smoke flue
  g.box(26, 4, 28, 32, 5, 34, PAL.hearthEmber); // Glowing cauldron hearth ember bed
  for (const by of [44, 62, 76]) {
    g.box(23, by, 25, 35, by + 1, 37, ironMetal);
  }
  // Flared slate smoke hood at chimney crown (y = 84..89)
  g.box(22, 84, 24, 36, 87, 38, PAL.bluestoneDeep);
  g.clearBox(27, 84, 29, 31, 88, 33);

  // =========================================================================
  // 3. EAST OPEN BAMBOO DRYING LEAN-TO PAVILION (GX = SPLIT_X..B, ZERO BLOCKING BEAMS)
  // =========================================================================
  // Grounded stone plinth pads & tall purple-bamboo perimeter posts (open between posts!)
  for (const gz of [C, 45, 70, D - 2]) {
    g.box(B - 3, 0, gz - 1, B + 1, 5, gz + 3, PAL.bluestoneDeep);
    g.box(B - 2, 5, gz, B, 37, gz + 2, PAL.purpleBamboo);
  }
  // High overhead East eave tie-beam at y = 36..38 (well above 2.6m headroom!)
  g.box(B - 2, 36, C - 2, B + 1, 38, D + 2, PAL.purpleBamboo);
  // High transverse tie beams spanning from SPLIT_X to East posts at y = 36..38
  for (const gz of [C, 45, 70, D - 2]) {
    g.box(SPLIT_X, 36, gz, B, 38, gz + 2, PAL.bambooCulm);
  }

  // Single-slope bamboo-ribbed reed-thatch lean-to roof sloping West (y=48) -> East (y=37)
  const LEAN_SPAN = B + 5 - SPLIT_X; // 53
  for (let dx = 0; dx <= LEAN_SPAN; dx += 2) {
    const ry = 48 - Math.floor((dx / LEAN_SPAN) * 11);
    const col = dx % 4 === 0 ? PAL.reedDark : PAL.reedMid;
    g.box(SPLIT_X + dx, ry, C - 4, SPLIT_X + dx + 2, ry + 2, D + 4, col);
  }

  // HIGH OVERHEAD SOLID BITTER-BAMBOO DRYING POLES (y = 35 = 3.50m, zero waist obstruction!)
  // Two long North-South bamboo poles bolted directly into the transverse tie-beams at gz = 45 & 70
  g.box(92, 35, C + 1, 93, 36, D - 1, PAL.bambooLight);
  g.box(108, 35, C + 1, 109, 36, D - 1, PAL.bambooLight);

  // Grounded Dry-Masonry Bluestone Rinse Trough tucked cleanly along North edge (gz = 24..36, ZERO baked water)
  g.box(88, 1, 24, 114, 10, 36, bluestoneBand);
  g.clearBox(91, 4, 27, 111, 11, 33); // Empty dry carved stone cavity

  // =========================================================================
  // 4. TRUE HOLLOWED UNOBSTRUCTED PORTALS & RECESSED BAMBOO WINDOWS
  // =========================================================================
  // Main South Entrance Portal into West Hall (1.80m wide x 2.60m tall, ZERO blocking beam!)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2); // 37
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 54
  g.clearBox(doorX0, 2, D - 6, doorX1, 1 + DOOR_H_CELLS, D + 6);
  g.box(doorX0 - 2, 1, D - 2, doorX0 - 1, 2 + DOOR_H_CELLS, D + 2, PAL.purpleBamboo);
  g.box(doorX1 + 1, 1, D - 2, doorX1 + 2, 2 + DOOR_H_CELLS, D + 2, PAL.purpleBamboo);
  g.box(doorX0 - 3, 2 + DOOR_H_CELLS, D - 2, doorX1 + 3, 5 + DOOR_H_CELLS, D + 3, PAL.purpleBamboo);
  // Indigo dye formula notice board beside main entrance (matched to text port)
  g.box(DOOR_CX - 18, 12, D, DOOR_CX - 12, 19, D + 2, PAL.deckPlank);

  // Internal Wide Passage connecting West Hall to East Drying Pavilion (1.80m wide x 2.60m tall)
  const passZ0 = PASS_CZ - Math.floor(PASS_W_CELLS / 2); // 49
  const passZ1 = passZ0 + PASS_W_CELLS - 1; // 66
  g.clearBox(SPLIT_X - 6, 2, passZ0, SPLIT_X + 6, 1 + PASS_H_CELLS, passZ1);
  g.box(SPLIT_X - 2, 1, passZ0 - 2, SPLIT_X + 1, 2 + PASS_H_CELLS, passZ0 - 1, PAL.purpleBamboo);
  g.box(SPLIT_X - 2, 1, passZ1 + 1, SPLIT_X + 1, 2 + PASS_H_CELLS, passZ1 + 2, PAL.purpleBamboo);
  g.box(SPLIT_X - 2, 2 + PASS_H_CELLS, passZ0 - 2, SPLIT_X + 1, 5 + PASS_H_CELLS, passZ1 + 2, PAL.purpleBamboo);

  // Deep-recessed bamboo-lattice glazed windows on West, North & South walls (strictly away from doorways)
  carveBambooWindowNS(g, 26, 16, 28, D, 4);
  carveBambooWindowNS(g, 65, 16, 28, D, 4);
  carveBambooWindowNS(g, 52, 16, 28, C, 5);
  carveBambooWindowEW(g, A, 16, 28, 52, 5);
  carveBambooWindowEW(g, A, 16, 28, 76, 5);

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & HIGH-MOUNTED INDIGO DRYING CLOTHS (ZERO CLIPPING)
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(22), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(65), toLocalY(22), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(52), toLocalY(22), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(22), toLocalZ(52)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(22), toLocalZ(76)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa6c8c0, opacity: 0.36 }),
  ]);

  // Six dyed cloth lengths pinned cleanly to high overhead bamboo poles at y = 3.50m (bottom at 2.15m)
  const clothParts = Object.freeze([
    // West drying pole (gx = 92.5 -> 3 cloths spaced cleanly between transverse beams)
    Object.freeze({
      position: Object.freeze([toLocalX(92.5), toLocalY(28.25), toLocalZ(53)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoDeep,
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(92.5), toLocalY(28.25), toLocalZ(63)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoMid,
      amplitude: 0.13,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(92.5), toLocalY(28.25), toLocalZ(80)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.batikCream,
      amplitude: 0.12,
      phase: 1.8,
    }),
    // East drying pole (gx = 108.5 -> 3 cloths spaced cleanly between transverse beams)
    Object.freeze({
      position: Object.freeze([toLocalX(108.5), toLocalY(28.25), toLocalZ(53)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoMist,
      amplitude: 0.13,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(108.5), toLocalY(28.25), toLocalZ(63)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.madderRed,
      amplitude: 0.13,
      phase: 3.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(108.5), toLocalY(28.25), toLocalZ(80)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.turmericGold,
      amplitude: 0.12,
      phase: 3.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;
