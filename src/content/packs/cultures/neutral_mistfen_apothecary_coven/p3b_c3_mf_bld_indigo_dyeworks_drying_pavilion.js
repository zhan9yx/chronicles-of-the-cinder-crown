/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3b_c3_mf_bld_indigo_dyeworks_drying_pavilion.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c3_mf_bld_indigo_dyeworks_drying_pavilion` - 蓼蓝植物染坊与晒布披屋院
 * (Mistfen Polygonum-Indigo Dyeworks and Cloth-Drying Lean-To Pavilion).
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.6x proportional scale-up from 0.10m): Preserves exact
 *     compound silhouette (West dye-boiling hall + East open bitter-bamboo cloth-drying lean-to
 *     pavilion), unobstructed 1.81m x 2.625m South main portal and internal passage, high
 *     overhead drying poles with 6 top-pinned dyed cloth lengths (`clothParts`), 5 bamboo-lattice
 *     glazed windows (`glassPanes`), hollow cauldron chimney flue, and dry-carved North
 *     bluestone rinse trough.
 *  2. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`): Replaces all large flat marsh-bluestone,
 *     warm lime plaster, bitter/purple bamboo, slatted timber deck, reed-thatch roof, and forged
 *     iron/bronze surfaces with procedural `ashlar`, `plaster`, `timber`, `endgrain`, `thatch`,
 *     and `metal` textures, damp plinth-base shading, and subtle eave shadow gradation.
 *  3. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): Stepped marsh-
 *     bluestone corner piers, arched South portal and East pavilion passage hoods, projecting
 *     dado water-table ledge, diagonal bamboo knee-braces, exposed endgrain rafter/purlin tails,
 *     stepped reed-thatch wind-battens, and deep-recessed lattice windows with bronze clasps.
 *  4. Preserves 100% of top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts: []`, `atomicSpec`, `build`, `default`), zero top-level
 *     sync build, zero spaced middle-dots, and zero emoji.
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
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_mf_bld_indigo_dyeworks_drying_pavilion';

const VS = 0.0625; // 62.5mm Mistfen marsh bluestone, bitter bamboo & reed-thatch craft
const GRID_W = 224; // 14.00m width (West dye-boiling hall + East open bamboo drying pavilion)
const GRID_H = 157; // 9.8125m height (reed-thatch pitched roof + hollow cauldron chimney flue)
const GRID_D = 182; // 11.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 67; // Main hall eave plate = 4.1875m

// Compound bounds: West boiling hall (A..SPLIT_X) + East open bamboo drying pavilion (SPLIT_X..B)
const A = 26; // West outer wall
const SPLIT_X = 122; // Partition wall between West hall & East drying pavilion
const B = 198; // East pavilion outer post line
const C = 32; // North outer wall
const D = 150; // South outer wall
const MID = 112;

// Unobstructed main South entrance portal into West dye-boiling hall (gx = 74, gz = D)
const DOOR_CX = 74;
const DOOR_W_CELLS = 29; // 1.8125m clear width (>= 1.60m)
const DOOR_H_CELLS = 42; // 2.625m clear height (>= 2.40m)

// Unobstructed internal passage from West hall into East drying pavilion (gx = SPLIT_X, gz = 93)
const PASS_CZ = 93;
const PASS_W_CELLS = 29; // 1.8125m clear width
const PASS_H_CELLS = 42; // 2.625m clear height

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 4.1875m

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
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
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
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 16), Math.PI),
  }),
  Object.freeze({
    id: 'sock_drying_pavilion_passage',
    kind: 'door',
    label: '穿行至东侧苦竹晾布披屋',
    approachLocal: makeSocketPose(toLocalX(SPLIT_X - 13), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(SPLIT_X), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(SPLIT_X + 13), 0, toLocalZ(PASS_CZ), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_indigo_formula_board',
    kind: 'text',
    label: '查阅三十六色草木染液配比木牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 24), 0, toLocalZ(D + 14), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 24), 1.45, toLocalZ(D + 3), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 24), 0, toLocalZ(D + 19), 0),
  }),
  Object.freeze({
    id: 'sock_dye_boiling_station',
    kind: 'station',
    label: '在青石灶台调配煎煮蓼蓝染液',
    approachLocal: makeSocketPose(toLocalX(58), 0, toLocalZ(77), 0),
    contactLocal: makeSocketPose(toLocalX(51), 0, toLocalZ(67), 0),
    exitLocal: makeSocketPose(toLocalX(64), 0, toLocalZ(80), Math.PI),
  }),
  Object.freeze({
    id: 'sock_bluestone_rinse_trough',
    kind: 'water',
    label: '在青石漂洗槽浸润漂洗染布',
    approachLocal: makeSocketPose(toLocalX(160), 0, toLocalZ(70), 0),
    contactLocal: makeSocketPose(toLocalX(160), 0.8, toLocalZ(61), 0),
    exitLocal: makeSocketPose(toLocalX(160), 0, toLocalZ(77), Math.PI),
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
      at: Object.freeze([toLocalX(DOOR_CX - 24), 1.45, toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'dye_boiling_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_dye_boiling_station',
      at: Object.freeze([toLocalX(51), 0, toLocalZ(67)]),
    }),
    Object.freeze({
      id: 'bluestone_rinse_trough',
      kind: 'water',
      socket: 'sock_bluestone_rinse_trough',
      at: Object.freeze([toLocalX(160), 0.8, toLocalZ(61)]),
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

// VoxelV3SurfaceCraft paint() material generators
const pBlueDeep = paint('ashlar', PAL.bluestoneDeep);
const pBlueMid = paint('ashlar', PAL.bluestoneMid);
const pStoneDeck = paint('ashlar', PAL.stoneDeck);
const pLimeA = paint('plaster', PAL.warmLimeA);
const pLimeB = paint('plaster', PAL.warmLimeB);
const pBamboo = paint('timber', PAL.bambooCulm);
const pBambooLight = paint('timber', PAL.bambooLight);
const pPurpleBamboo = paint('timber', PAL.purpleBamboo);
const pEndgrain = paint('endgrain', PAL.purpleBamboo);
const pDeckPlank = paint('timber', PAL.deckPlank);
const pReedDark = paint('thatch', PAL.reedDark);
const pReedMid = paint('thatch', PAL.reedMid);
const pBronze = paint('metal', PAL.bronzeRim);
const pIron = paint('metal', PAL.ironDark);

function bluestoneBand(x, y, z) {
  if (y <= 8) return pBlueDeep(x, y, z);
  return Math.floor(y / 6) % 2 === 0 ? pBlueMid(x, y, z) : pBlueDeep(x, y, z);
}

function limeBand(x, y, z) {
  const base = Math.floor(y / 9) % 2 === 0 ? pLimeA(x, y, z) : pLimeB(x, y, z);
  if (y >= PLATE - 5 && y <= PLATE) return shadeColorHex(base, 0.9);
  return base;
}

function deckPlankBand(x, y, z) {
  return ((z >> 2) & 1) === 0 ? pDeckPlank(x, y, z) : shadeColorHex(pDeckPlank(x, y, z), 0.9);
}

/**
 * Carve a deep-recessed bamboo-lattice window on a North/South hall wall.
 */
function carveBambooWindowNS(g, cx, y0, y1, wallZ, halfW, isLod1) {
  const ym = (y0 + y1) >> 1;
  g.clearBox(cx - halfW, y0, wallZ - 5, cx + halfW, y1, wallZ + 5);
  // Projecting marsh-bluestone drip sill & purple-bamboo lintel
  g.box(cx - halfW - 2, y0 - 2, wallZ - 2, cx + halfW + 2, y0, wallZ + 3, pBlueMid);
  g.box(cx - halfW - 2, y1, wallZ - 2, cx + halfW + 2, y1 + 2, wallZ + 3, pPurpleBamboo);
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW, y1, wallZ + 2, pPurpleBamboo);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 2, y1, wallZ + 2, pPurpleBamboo);
  // Bitter-bamboo vertical & horizontal lattice bars
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, pBamboo);
  g.box(cx - halfW + 1, ym, wallZ, cx + halfW - 1, ym, wallZ, pBamboo);
  if (!isLod1) {
    g.set(cx - halfW - 1, y1 + 1, wallZ + 3, pBronze(cx - halfW - 1, y1 + 1, wallZ + 3));
    g.set(cx + halfW + 1, y1 + 1, wallZ + 3, pBronze(cx + halfW + 1, y1 + 1, wallZ + 3));
  }
}

/**
 * Carve a deep-recessed bamboo-lattice window on a West wall.
 */
function carveBambooWindowEW(g, wallX, y0, y1, cz, halfW, isLod1) {
  const ym = (y0 + y1) >> 1;
  g.clearBox(wallX - 5, y0, cz - halfW, wallX + 5, y1, cz + halfW);
  g.box(wallX - 3, y0 - 2, cz - halfW - 2, wallX + 2, y0, cz + halfW + 2, pBlueMid);
  g.box(wallX - 3, y1, cz - halfW - 2, wallX + 2, y1 + 2, cz + halfW + 2, pPurpleBamboo);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 1, y1, cz - halfW, pPurpleBamboo);
  g.box(wallX - 2, y0, cz + halfW, wallX + 1, y1, cz + halfW + 2, pPurpleBamboo);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, pBamboo);
  g.box(wallX, ym, cz - halfW + 1, wallX, ym, cz + halfW - 1, pBamboo);
  if (!isLod1) {
    g.set(wallX - 3, y1 + 1, cz - halfW - 1, pBronze(wallX - 3, y1 + 1, cz - halfW - 1));
    g.set(wallX - 3, y1 + 1, cz + halfW + 1, pBronze(wallX - 3, y1 + 1, cz + halfW + 1));
  }
}

/**
 * Lazy builder for `c3_mf_bld_indigo_dyeworks_drying_pavilion`.
 */
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.85,
  });

  const frames = {
    front: wallFrame(g, 'front', D),
    rear: wallFrame(g, 'rear', C),
    left: wallFrame(g, 'left', A),
    split: wallFrame(g, 'right', SPLIT_X),
  };

  // =========================================================================
  // 1. FLUSH MARSH-BLUESTONE PLINTH & SLATTED TIMBER DRYING DECK (Y = 0..2)
  // =========================================================================
  // West dye-boiling hall bluestone floor
  g.box(A, 0, C, SPLIT_X, 0, D, pBlueDeep);
  g.box(A, 1, C, SPLIT_X, 2, D, pStoneDeck);
  // East open bamboo drying pavilion honey-timber deck
  g.box(SPLIT_X, 0, C, B, 0, D, pBlueDeep);
  g.box(SPLIT_X, 1, C, B, 2, D, deckPlankBand);
  // Grounded stone approach apron at South main entrance (Y = 0..1)
  g.box(DOOR_CX - 22, 0, D, DOOR_CX + 22, 1, D + 14, pBlueDeep);
  g.box(DOOR_CX - 20, 1, D + 1, DOOR_CX + 20, 1, D + 12, pStoneDeck);

  // =========================================================================
  // 2. WEST BLUESTONE & LIME-PLASTER DYE-BOILING HALL (GX = A..SPLIT_X)
  // =========================================================================
  const T = 5; // 312.5mm thick walls
  // Damp-proof marsh-bluestone dado (y = 2..22)
  g.box(A, 2, C, SPLIT_X, 22, C + T, bluestoneBand);
  g.box(A, 2, D - T, SPLIT_X, 22, D, bluestoneBand);
  g.box(A, 2, C, A + T, 22, D, bluestoneBand);
  g.box(SPLIT_X - T, 2, C, SPLIT_X, 22, D, bluestoneBand);

  // Projecting bluestone dado water-table ledge (y = 22..23)
  g.box(A - 1, 22, C - 1, SPLIT_X + 1, 23, C + T, pBlueMid);
  g.box(A - 1, 22, D - T, SPLIT_X + 1, 23, D + 1, pBlueMid);
  g.box(A - 1, 22, C - 1, A + T, 23, D + 1, pBlueMid);

  // Warm lime-plaster upper walls (y = 24..PLATE)
  g.box(A, 24, C, SPLIT_X, PLATE, C + T, limeBand);
  g.box(A, 24, D - T, SPLIT_X, PLATE, D, limeBand);
  g.box(A, 24, C, A + T, PLATE, D, limeBand);
  g.box(SPLIT_X - T, 24, C, SPLIT_X, PLATE, D, limeBand);

  // Hollow pure empty dye-boiling hall interior
  g.clearBox(A + T + 1, 3, C + T + 1, SPLIT_X - T - 1, PLATE - 1, D - T - 1);

  // 6.25cm ArchitecturalRelief steppedPier marsh-bluestone corner & bay piers
  for (const cx of [A + 6, SPLIT_X - 6]) {
    steppedPier(frames.front, { center: cx, base: 3, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
    steppedPier(frames.rear, { center: cx, base: 3, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
  }
  for (const cz of [C + 6, D - 6]) {
    steppedPier(frames.left, { center: cz, base: 3, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
    steppedPier(frames.split, { center: cz, base: 3, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
  }

  // Purple-bamboo structural corner posts, perimeter eave beams & exposed endgrain rafter tails
  for (const [px, pz] of [[A, C], [SPLIT_X - 3, C], [A, D - 3], [SPLIT_X - 3, D - 3]]) {
    g.box(px - 1, 0, pz - 1, px + 4, 9, pz + 4, pBlueDeep);
    g.box(px, 9, pz, px + 3, PLATE + 1, pz + 3, pPurpleBamboo);
  }
  g.box(A - 2, PLATE - 2, C - 2, SPLIT_X + 2, PLATE + 1, C + 3, pPurpleBamboo);
  g.box(A - 2, PLATE - 2, D - 3, SPLIT_X + 2, PLATE + 1, D + 2, pPurpleBamboo);
  g.box(A - 2, PLATE - 2, C - 2, A + 3, PLATE + 1, D + 2, pPurpleBamboo);
  g.box(SPLIT_X - 3, PLATE - 2, C - 2, SPLIT_X + 2, PLATE + 1, D + 2, pPurpleBamboo);
  // Exposed endgrain rafter tails projecting beneath West & East hall eaves
  for (let rz = C + 6; rz <= D - 6; rz += 12) {
    g.box(A - 5, PLATE - 3, rz, A - 2, PLATE - 1, rz + 2, pEndgrain);
    g.box(SPLIT_X + 2, PLATE - 3, rz, SPLIT_X + 5, PLATE - 1, rz + 2, pEndgrain);
  }

  // Swept Reed-Thatch Pitched Roof over West Hall (y = PLATE..107)
  const HALL_MID_X = Math.floor((A + SPLIT_X) / 2); // 74
  const HALL_HALF_X = Math.floor((SPLIT_X - A) / 2) + 8; // 56
  for (let step = 0; step <= HALL_HALF_X; step++) {
    const ry = PLATE + Math.floor(step * 0.72);
    const xW = A - 8 + step;
    const xE = SPLIT_X + 8 - step;
    if (xW > xE) break;
    const colFn = step % 4 === 0 ? pReedDark : pReedMid;
    g.box(xW, ry, C - 8, xW + 3, ry + 2, D + 8, colFn);
    g.box(xE - 3, ry, C - 8, xE, ry + 2, D + 8, colFn);
    // Raised bamboo wind-battens along reed-thatch slope (LOD0)
    if (!isLod1 && step % 8 === 0 && step > 4) {
      g.box(xW, ry + 3, C - 7, xW + 1, ry + 3, D + 7, pBamboo);
      g.box(xE - 1, ry + 3, C - 7, xE, ry + 3, D + 7, pBamboo);
    }
    if (step >= 8 && xW + 3 < xE - 3) {
      g.box(xW + 3, ry, C, xE - 3, ry + 1, C + T, limeBand);
      g.box(xW + 3, ry, D - T, xE - 3, ry + 1, D, limeBand);
    }
  }
  const HALL_RIDGE_Y = PLATE + Math.floor(HALL_HALF_X * 0.72); // 107
  g.box(HALL_MID_X - 2, HALL_RIDGE_Y, C - 10, HALL_MID_X + 2, HALL_RIDGE_Y + 4, D + 10, pPurpleBamboo);
  // Endgrain ridge pole caps at North & South gable peaks
  g.box(HALL_MID_X - 2, HALL_RIDGE_Y, C - 10, HALL_MID_X + 2, HALL_RIDGE_Y + 4, C - 10, pEndgrain);
  g.box(HALL_MID_X - 2, HALL_RIDGE_Y, D + 10, HALL_MID_X + 2, HALL_RIDGE_Y + 4, D + 10, pEndgrain);

  // Northwest Dye-Boiling Stone Hearth & Uninterrupted Hollow Vertical Chimney Flue (gx = 35..58, gz = 38..61)
  g.box(35, 2, 38, 58, 26, 61, bluestoneBand);
  g.box(38, 26, 42, 54, 134, 58, bluestoneBand);
  g.clearBox(43, 10, 46, 50, 136, 53); // True hollow vertical smoke flue
  g.box(42, 6, 45, 51, 8, 54, PAL.hearthEmber); // Glowing cauldron hearth ember bed
  for (const by of [70, 99, 122]) {
    g.box(37, by, 41, 55, by + 2, 59, pIron);
  }
  // Flared slate smoke hood at chimney crown (y = 135..140 -> 8.8125m total height)
  g.box(35, 135, 38, 58, 140, 61, pBlueDeep);
  g.clearBox(43, 135, 46, 50, 144, 53);

  // =========================================================================
  // 3. EAST OPEN BAMBOO DRYING LEAN-TO PAVILION (GX = SPLIT_X..B, ZERO BLOCKING BEAMS)
  // =========================================================================
  // Grounded stepped stone plinth pads, tall purple-bamboo posts & diagonal knee-braces
  for (const gz of [C, 72, 112, D - 3]) {
    g.box(B - 5, 0, gz - 2, B + 2, 5, gz + 5, pBlueDeep);
    g.box(B - 4, 5, gz - 1, B + 1, 8, gz + 4, pBlueMid);
    g.box(B - 3, 8, gz, B, 59, gz + 3, pPurpleBamboo);
    if (!isLod1) {
      for (let b = 0; b < 6; b += 1) {
        g.set(B - 4 - b, 51 + b, gz + 1, pBamboo(B - 4 - b, 51 + b, gz + 1));
      }
    }
  }
  // High overhead East eave tie-beam at y = 58..61 (well above 2.6m headroom!)
  g.box(B - 3, 58, C - 3, B + 1, 61, D + 3, pPurpleBamboo);
  // High transverse tie beams spanning from SPLIT_X to East posts at y = 58..61
  for (const gz of [C, 72, 112, D - 3]) {
    g.box(SPLIT_X, 58, gz, B, 61, gz + 3, pBamboo);
    g.box(B + 1, 58, gz, B + 3, 61, gz + 3, pEndgrain);
  }

  // Single-slope bamboo-ribbed reed-thatch lean-to roof sloping West (y=77) -> East (y=59)
  const LEAN_SPAN = B + 8 - SPLIT_X; // 84
  for (let dx = 0; dx <= LEAN_SPAN; dx += 2) {
    const ry = 77 - Math.floor((dx / LEAN_SPAN) * 18);
    const colFn = dx % 6 === 0 ? pReedDark : pReedMid;
    g.box(SPLIT_X + dx, ry, C - 6, SPLIT_X + dx + 2, ry + 3, D + 6, colFn);
  }

  // HIGH OVERHEAD SOLID BITTER-BAMBOO DRYING POLES (y = 56 = 3.50m, zero waist obstruction!)
  // Two long North-South bamboo poles bolted directly into the transverse tie-beams at gz = 72 & 112
  g.box(147, 56, C + 2, 149, 57, D - 2, pBambooLight);
  g.box(173, 56, C + 2, 175, 57, D - 2, pBambooLight);

  // Grounded Dry-Masonry Bluestone Rinse Trough tucked cleanly along North edge (gz = 38..58, ZERO baked water)
  g.box(141, 2, 38, 182, 16, 58, bluestoneBand);
  g.box(140, 15, 37, 183, 16, 59, pBlueMid); // Moulded stone rim coping
  g.clearBox(145, 6, 43, 178, 18, 53); // Empty dry carved stone cavity

  // =========================================================================
  // 4. TRUE HOLLOWED UNOBSTRUCTED PORTALS & RECESSED BAMBOO WINDOWS
  // =========================================================================
  // Main South Entrance Portal into West Hall (1.8125m wide x 2.625m tall, ZERO blocking beam!)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2); // 60
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 88
  g.clearBox(doorX0, 3, D - 8, doorX1, 2 + DOOR_H_CELLS, D + 8);
  g.box(doorX0 - 3, 2, D - 3, doorX0 - 1, 3 + DOOR_H_CELLS, D + 3, pPurpleBamboo);
  g.box(doorX1 + 1, 2, D - 3, doorX1 + 3, 3 + DOOR_H_CELLS, D + 3, pPurpleBamboo);
  g.box(doorX0 - 4, 3 + DOOR_H_CELLS, D - 3, doorX1 + 4, 7 + DOOR_H_CELLS, D + 4, pPurpleBamboo);
  archRing(frames.front, {
    center: DOOR_CX,
    spring: 33,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: PAL.bluestoneMid,
    joint: PAL.bluestoneDeep,
    key: PAL.purpleBamboo,
  });

  // Indigo dye formula notice board beside main entrance (matched to text port) with bamboo hood
  g.box(DOOR_CX - 29, 19, D, DOOR_CX - 19, 30, D + 3, pDeckPlank);
  g.box(DOOR_CX - 30, 31, D, DOOR_CX - 18, 32, D + 5, pPurpleBamboo);
  g.box(DOOR_CX - 29, 19, D + 3, DOOR_CX - 28, 20, D + 3, pBronze);
  g.box(DOOR_CX - 20, 19, D + 3, DOOR_CX - 19, 20, D + 3, pBronze);

  // Internal Wide Passage connecting West Hall to East Drying Pavilion (1.8125m wide x 2.625m tall)
  const passZ0 = PASS_CZ - Math.floor(PASS_W_CELLS / 2); // 79
  const passZ1 = passZ0 + PASS_W_CELLS - 1; // 107
  g.clearBox(SPLIT_X - 8, 3, passZ0, SPLIT_X + 8, 2 + PASS_H_CELLS, passZ1);
  g.box(SPLIT_X - 3, 2, passZ0 - 3, SPLIT_X + 2, 3 + PASS_H_CELLS, passZ0 - 1, pPurpleBamboo);
  g.box(SPLIT_X - 3, 2, passZ1 + 1, SPLIT_X + 2, 3 + PASS_H_CELLS, passZ1 + 3, pPurpleBamboo);
  g.box(SPLIT_X - 3, 3 + PASS_H_CELLS, passZ0 - 3, SPLIT_X + 2, 7 + PASS_H_CELLS, passZ1 + 3, pPurpleBamboo);
  archRing(frames.split, {
    center: PASS_CZ,
    spring: 33,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: PAL.bluestoneMid,
    joint: PAL.bluestoneDeep,
    key: PAL.purpleBamboo,
  });

  // Deep-recessed bamboo-lattice glazed windows on West, North & South walls (strictly away from doorways)
  carveBambooWindowNS(g, 42, 26, 45, D, 6, isLod1);
  carveBambooWindowNS(g, 104, 26, 45, D, 6, isLod1);
  carveBambooWindowNS(g, 83, 26, 45, C, 8, isLod1);
  carveBambooWindowEW(g, A, 26, 45, 83, 8, isLod1);
  carveBambooWindowEW(g, A, 26, 45, 122, 8, isLod1);

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & HIGH-MOUNTED INDIGO DRYING CLOTHS (ZERO CLIPPING)
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(42), toLocalY(35.5), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(104), toLocalY(35.5), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(83), toLocalY(35.5), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(35.5), toLocalZ(83)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa6c8c0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(35.5), toLocalZ(122)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa6c8c0, opacity: 0.36 }),
  ]);

  // Six dyed cloth lengths pinned cleanly to high overhead bamboo poles at y = 3.50m (bottom at 2.15m)
  const clothParts = Object.freeze([
    // West drying pole (gx = 148 -> 3 cloths spaced cleanly between transverse beams)
    Object.freeze({
      position: Object.freeze([toLocalX(148), toLocalY(45.2), toLocalZ(85)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoDeep,
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(148), toLocalY(45.2), toLocalZ(101)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoMid,
      amplitude: 0.13,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(148), toLocalY(45.2), toLocalZ(128)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.batikCream,
      amplitude: 0.12,
      phase: 1.8,
    }),
    // East drying pole (gx = 174 -> 3 cloths spaced cleanly between transverse beams)
    Object.freeze({
      position: Object.freeze([toLocalX(174), toLocalY(45.2), toLocalZ(85)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.indigoMist,
      amplitude: 0.13,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(174), toLocalY(45.2), toLocalZ(101)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.madderRed,
      amplitude: 0.13,
      phase: 3.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(174), toLocalY(45.2), toLocalZ(128)]),
      size: Object.freeze([0.70, 1.35]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.turmericGold,
      amplitude: 0.12,
      phase: 3.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8.875,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.8,"hz":3.6,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"mistfen_indigo_bluestone_rinse_trough","closedShell":true,"initialMass":0,"capacityL":160,"spillRimY":0.6875,"allowedKinds":["water"],"ports":[{"id":"mistfen_indigo_bluestone_rinse_trough_open_top","kind":"open_top","localPos":{"x":-2.75,"y":0.6875,"z":1.75},"normal":{"x":0,"y":1,"z":0},"radiusM":0.42}]}]);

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
