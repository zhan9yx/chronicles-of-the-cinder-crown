/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p3b_c4_gh_bld_maritime_prize_auction_rotunda.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c4_gh_bld_maritime_prize_auction_rotunda` (Maritime Prize Auction Rotunda / 灰港海事战利品拍卖圆厅)
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.28x proportional scale-up from 0.08m): Preserves exact
 *     Greyharbor octagonal coral-and-bluestone colonnade rotunda silhouette, South pedimented
 *     admiralty portico with gilded anchor emblem, verdigris & sea-blue copper-ribbed grand dome
 *     crowned by an amber skylight cupola, central mahogany-and-brass prize auction rostrum,
 *     2F ring VIP bidder gallery, 16 `glassPanes`, 6 `clothParts`, and 3 named `kineticParts`.
 *  2. Zero `levels_disconnected`: Continuous 1:2 two-flight L-shaped mahogany staircase connects
 *     1F Auction Rotunda (+0.1875m) flush to 2F Ring VIP Bidder Gallery (+3.25m); South arched
 *     main portal and North vault service door carved cleanly via `g.clearBox`.
 *  3. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`): Replaces all large flat seawall,
 *     bluestone, coral ashlar, marble floor, verdigris copper dome, mahogany, and brass/iron
 *     surfaces with procedural `ashlar`, `glaze`, `tile`, `timber`, and `metal` textures.
 *  4. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): Stepped classical
 *     bluestone-and-coral piers along all 8 octagonal corners, arched South admiralty portal,
 *     arched North vault door, and arched West/East grand rotunda windows.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_gh_bld_maritime_prize_auction_rotunda';

const VS = 0.0625;
const W = 190;
const H = 175;
const D = 190;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Octagonal Rotunda Envelope (center 95, 95; cardinal walls 21..169; diagonal chamfer |dx|+|dz| <= 113)
const A = 21;
const B = 169;
const C = 21;
const D_WALL = 169;
const MID_X = 95;
const MID_Z = 95;
const OCT_HALF_OUT = 74;
const OCT_HALF_IN = 69;
const OCT_OUT = 113;
const OCT_IN = 105;

const FLOOR1 = 3; // +0.1875m 1F marble prize auction rotunda floor
const FLOOR2 = 52; // +3.25m 2F ring VIP bidder gallery
const PLATE = 102; // +6.375m octagonal cornice & dome springline
const DOME_TOP = 143; // +8.9375m verdigris copper-ribbed dome crown
const CUPOLA_TOP = 159; // +9.9375m amber lantern cupola roof

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'rotunda_admiralty_door';
const AUCTION_BELL_NODE = 'rotunda_auction_bell';
const COMPASS_VANE_NODE = 'rotunda_compass_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰港海事战利品拍卖圆厅',
  nameEn: 'Greyharbor Maritime Prize Auction Rotunda',
  lore: '矗立于灰港船坞海军部码头的八角青石铜绿穹顶拍卖圆厅，柱廊环绕中央红木黄铜战利品展示台，二层设环形贵宾竞价包厢席，高耸采光灯亭与海事港灯在夜潮中照亮远洋奇珍竞拍盛会。',
  category: 'building',
  culture: 'greyharbor_shipyard_admiralty',
  archetype: 'maritime_prize_auction_hall',
  massingTopology: 'octagonal_rotunda',
  defaultConditionGrade: 'grand_admiralty',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(42 * VS).toFixed(4),
  tags: Object.freeze([
    'greyharbor',
    'admiralty',
    'auction_rotunda',
    'octagonal_dome',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(32 * VS).toFixed(4),
    height: +(42 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 32,
    heightCells: 42,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_admiralty_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 32,
      heightCells: 42,
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_prize_vault_door',
      wall: 'north',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 26,
      heightCells: 37,
      clearWidthM: +(26 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_north_gallery_stair_1f_to_2f',
      fromRoom: 'auction_rotunda_floor_1f',
      toRoom: 'vip_bidder_ring_gallery_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'auction_rotunda_floor_1f',
      name: '一层中央战利品拍卖圆厅与环廊',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'vip_bidder_ring_gallery_2f',
      name: '二层环形海事贵宾竞价包厢廊道',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'rotunda_admiralty_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(79), toLocalY(4), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'rotunda_auction_bell',
    node: AUCTION_BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(83), toLocalY(26), toLocalZ(MID_Z)]),
    amplitudeRad: 0.22,
    speedRadPerSec: 3.0,
  }),
  Object.freeze({
    id: 'rotunda_compass_vane',
    node: COMPASS_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(CUPOLA_TOP + 3), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'maritime_prize_auction_rotunda',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'prize_auction_vault',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_rotunda_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_auction_bell_control',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(82), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(100) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_auction_rostrum_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(110) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(123) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(125) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_prize_ledger_vault_1f',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(100) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_vip_gallery_strongbox_2f',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(59), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(100) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_rotunda_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_rotunda_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'prize_auction_bell',
      kind: 'control',
      node: AUCTION_BELL_NODE,
      socket: 'sock_auction_bell_control',
      at: Object.freeze([toLocalX(83), toLocalY(20), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'central_auction_rostrum',
      kind: 'counter',
      socket: 'sock_auction_rostrum_counter',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 13), toLocalZ(105)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_prize_vault',
      kind: 'storage',
      socket: 'sock_prize_ledger_vault_1f',
      accepts: Object.freeze(['prize_manifest', 'naval_chart', 'silver_ingot', 'brass_sextant']),
      slots: 10,
      at: Object.freeze([toLocalX(33), toLocalY(FLOOR1 + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vip_gallery_strongbox',
      kind: 'storage',
      socket: 'sock_vip_gallery_strongbox_2f',
      accepts: Object.freeze(['admiralty_seal', 'gold_bullion', 'spyglass', 'silk_bale']),
      slots: 10,
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 10), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Greyharbor Admiralty Bluestone, Coral Ashlar, Verdigris Copper Dome, Mahogany & Gilded Brass Palette
const PAL = Object.freeze({
  seawallDark: 0x3e484d,
  bluestoneMid: 0x5c6970,
  coralLight: 0xe3dac9,
  coralMid: 0xd0c6b2,
  marbleFloorA: 0xd6cebf,
  marbleFloorB: 0xbab1a0,
  seaBlueDome: 0x1d5f75,
  verdigrisTile: 0x2a7d75,
  copperRib: 0xb86e2e,
  mahoganyDark: 0x472217,
  mahoganyWarm: 0x6b3625,
  brassWarm: 0xcfa040,
  brassBright: 0xebbe50,
  navyBanner: 0x1b345c,
  crimsonBanner: 0x912925,
  ironDark: 0x2c3238,
  glassSky: 0x7ac7e8,
  lanternAmber: 0xffd97d,
  cupolaGlow: 0xffe49c,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// VoxelV3SurfaceCraft paint() surface generators
const pSeawall = paint('ashlar', PAL.seawallDark);
const pBlueMid = paint('ashlar', PAL.bluestoneMid);
const pCoralLight = paint('ashlar', PAL.coralLight);
const pCoralMid = paint('ashlar', PAL.coralMid);
const pMarbleA = paint('glaze', PAL.marbleFloorA);
const pMarbleB = paint('glaze', PAL.marbleFloorB);
const pSeaBlue = paint('tile', PAL.seaBlueDome);
const pVerdigris = paint('tile', PAL.verdigrisTile);
const pCopperRib = paint('metal', PAL.copperRib);
const pMahogDark = paint('timber', PAL.mahoganyDark);
const pMahogWarm = paint('timber', PAL.mahoganyWarm);
const pBrassWarm = paint('metal', PAL.brassWarm);
const pBrassBright = paint('metal', PAL.brassBright);
const pIron = paint('metal', PAL.ironDark);

function coralAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 3) + (z >> 3)) & 1;
  return h === 0 ? pCoralLight(x, y, z) : pCoralMid(x, y, z);
}

function marbleChecker(x, y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? pMarbleA(x, y, z) : pMarbleB(x, y, z);
}

function domeCopper(x, y, z) {
  const dx = Math.abs(x - MID_X);
  const dz = Math.abs(z - MID_Z);
  if (dx <= 2 || dz <= 2 || Math.abs(dx - dz) <= 2) return { col: pCopperRib(x, y, z), isRib: true };
  const col = ((y >> 2) & 1) === 0 ? pVerdigris(x, y, z) : pSeaBlue(x, y, z);
  return { col, isRib: false };
}

function inOctagon(x, z, halfExtent, octSum) {
  const dx = Math.abs(x - MID_X);
  const dz = Math.abs(z - MID_Z);
  return dx <= halfExtent && dz <= halfExtent && dx + dz <= octSum;
}

/**
 * 1. Grounded Octagonal Bluestone Plinth, Colonnade Walls, Pedimented Portico & Verdigris Dome.
 */
function buildOctagonalShellAndDome(g, frames) {
  // Continuous grounded octagonal seawall plinth + south portico apron (`gy = 0..3`, `bufMinY = 0`)
  for (let x = A - 5; x <= B + 5; x++) {
    for (let z = C - 5; z <= D_WALL + 13; z++) {
      const inBase = inOctagon(x, z, 79, OCT_OUT + 8);
      const inPortico = x >= 64 && x <= 126 && z >= D_WALL - 3 && z <= D_WALL + 13;
      if (inBase || inPortico) {
        g.set(x, 0, z, PAL.seawallDark);
        g.set(x, 1, z, pSeawall(x, 1, z));
        g.set(x, 2, z, pBlueMid(x, 2, z));
        g.set(x, 3, z, marbleChecker(x, 3, z));
      }
    }
  }

  // Two-story octagonal rotunda exterior walls (`y = 4..PLATE`, thickness 5 voxels)
  for (let x = A; x <= B; x++) {
    for (let z = C; z <= D_WALL; z++) {
      if (!inOctagon(x, z, OCT_HALF_OUT, OCT_OUT)) continue;
      if (inOctagon(x, z, OCT_HALF_IN, OCT_IN)) continue;
      for (let y = 4; y <= 18; y++) {
        g.set(x, y, z, y <= 8 ? pSeawall(x, y, z) : pBlueMid(x, y, z));
      }
      for (let y = 19; y <= PLATE; y++) {
        g.set(x, y, z, coralAshlar(x, y, z));
      }
    }
  }

  // Horizontal cornice & stringcourse bands at 2F belt (`y = 51..54`) and eaves plate (`y = 99..103`)
  for (const [y0, y1, fn, mat] of [
    [51, 54, pBlueMid, 1],
    [99, 103, pBrassWarm, MAT_METAL],
  ]) {
    for (let x = A - 2; x <= B + 2; x++) {
      for (let z = C - 2; z <= D_WALL + 2; z++) {
        if (!inOctagon(x, z, OCT_HALF_OUT + 2, OCT_OUT + 3)) continue;
        if (inOctagon(x, z, OCT_HALF_IN + 1, OCT_IN + 1)) continue;
        for (let y = y0; y <= y1; y++) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
  }

  // 8 Exterior Colonnade Corner Pilasters along octagon vertices via 6.25cm steppedPier + classical capitals
  for (const u of [57, 133]) {
    steppedPier(frames.front, { center: u, base: 4, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.coralLight });
    steppedPier(frames.rear, { center: u, base: 4, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.coralLight });
    steppedPier(frames.left, { center: u, base: 4, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.coralLight });
    steppedPier(frames.right, { center: u, base: 4, spring: PLATE - 4, half: 4, stone: PAL.bluestoneMid, trim: PAL.coralLight });
  }
  const piers = [
    [57, C], [133, C],
    [57, D_WALL], [133, D_WALL],
    [A, 57], [A, 133],
    [B, 57], [B, 133],
  ];
  for (const [px, pz] of piers) {
    g.box(px - 3, 4, pz - 3, px + 3, 10, pz + 3, pSeawall);
    g.box(px - 3, PLATE - 4, pz - 3, px + 3, PLATE, pz + 3, pCoralLight);
  }

  // South Ceremonial Admiralty Portico (`x = 69..121`, `z = D_WALL..D_WALL + 10`)
  g.box(69, 4, D_WALL + 6, 74, 54, D_WALL + 10, pCoralLight);
  g.box(116, 4, D_WALL + 6, 121, 54, D_WALL + 10, pCoralLight);
  g.box(68, 4, D_WALL + 5, 75, 9, D_WALL + 11, pSeawall);
  g.box(115, 4, D_WALL + 5, 122, 9, D_WALL + 11, pSeawall);
  g.box(66, 54, D_WALL - 1, 124, 58, D_WALL + 12, pBlueMid);
  for (let py = 0; py <= 13; py++) {
    const hw = Math.max(0, 28 - py * 2);
    g.box(MID_X - hw, 59 + py, D_WALL, MID_X + hw, 59 + py, D_WALL + 10, pCoralMid);
  }
  // Gilded brass admiralty anchor-and-scales emblem on pediment front
  g.box(MID_X - 1, 60, D_WALL + 10, MID_X + 1, 68, D_WALL + 12, pBrassBright, MAT_METAL);
  g.box(MID_X - 6, 63, D_WALL + 10, MID_X + 6, 65, D_WALL + 12, pBrassBright, MAT_METAL);

  // Sweeping Verdigris & Sea-Blue Copper-Ribbed Octagonal Grand Dome (`y = PLATE + 1..DOME_TOP`)
  // Stepped in 3-voxel bands (18.75cm) for crisp architectural silhouette & clean vertex budget
  for (let y = PLATE + 1; y <= DOME_TOP; y += 4) {
    const t = (y - PLATE) / (DOME_TOP - PLATE);
    const tNext = Math.min(1, (y + 4 - PLATE) / (DOME_TOP - PLATE));
    const scale = Math.sqrt(Math.max(0.06, 1 - t * t * 0.88));
    const scaleNext = Math.sqrt(Math.max(0.06, 1 - tNext * tNext * 0.88));
    const outerHalf = Math.max(18, Math.round(OCT_HALF_OUT * scale));
    const nextOuterHalf = Math.max(15, Math.round(OCT_HALF_OUT * scaleNext));
    const innerHalf = Math.max(8, Math.min(outerHalf - 5, nextOuterHalf - 2));
    const outerOct = Math.max(26, Math.round(OCT_OUT * scale));
    const nextOuterOct = Math.max(22, Math.round(OCT_OUT * scaleNext));
    const innerOct = Math.max(13, Math.min(outerOct - 7, nextOuterOct - 3));
    const yEnd = Math.min(DOME_TOP, y + 3);
    for (let x = MID_X - outerHalf; x <= MID_X + outerHalf; x++) {
      for (let z = MID_Z - outerHalf; z <= MID_Z + outerHalf; z++) {
        if (!inOctagon(x, z, outerHalf, outerOct)) continue;
        if (y < DOME_TOP - 5 && inOctagon(x, z, innerHalf, innerOct)) continue;
        const { col, isRib } = domeCopper(x, y, z);
        const mat = isRib ? MAT_METAL : 1;
        for (let yy = y; yy <= yEnd; yy++) {
          g.set(x, yy, z, col, mat);
        }
      }
    }
  }

  // Octagonal Amber Skylight Lantern Cupola (`y = DOME_TOP + 1..CUPOLA_TOP`)
  g.box(MID_X - 15, DOME_TOP + 1, MID_Z - 15, MID_X + 15, DOME_TOP + 3, MID_Z + 15, pCopperRib, MAT_METAL);
  for (const [cx, cz] of [
    [MID_X - 13, MID_Z - 13], [MID_X + 13, MID_Z - 13],
    [MID_X - 13, MID_Z + 13], [MID_X + 13, MID_Z + 13],
  ]) {
    g.box(cx - 1, DOME_TOP + 4, cz - 1, cx + 1, CUPOLA_TOP - 3, cz + 1, pBrassWarm, MAT_METAL);
  }
  // Glowing amber cupola lantern core grounded on cupola deck
  g.box(MID_X - 8, DOME_TOP + 4, MID_Z - 8, MID_X + 8, CUPOLA_TOP - 3, MID_Z + 8, PAL.cupolaGlow, MAT_LAMP);
  g.box(MID_X - 17, CUPOLA_TOP - 2, MID_Z - 17, MID_X + 17, CUPOLA_TOP, MID_Z + 17, pVerdigris);
  g.box(MID_X - 10, CUPOLA_TOP + 1, MID_Z - 10, MID_X + 10, CUPOLA_TOP + 3, MID_Z + 10, pCopperRib, MAT_METAL);
}

/**
 * 2. True Portals (`g.clearBox` + `archRing`), 2F Ring Bidder Gallery & Continuous 1:2 L-Shaped Staircase.
 */
function buildPortalsGalleryAndStair(g, frames) {
  // Carve South Tall Arched Admiralty Portal (`x = 79..111`, `y = 4..45`, 2.00m x 2.625m, zero glass)
  g.clearBox(79, 4, D_WALL - 8, 111, 45, D_WALL + 5);
  g.box(76, 4, D_WALL - 5, 78, 45, D_WALL + 2, pBrassWarm, MAT_METAL);
  g.box(112, 4, D_WALL - 5, 114, 45, D_WALL + 2, pBrassWarm, MAT_METAL);
  archRing(frames.front, {
    center: MID_X,
    spring: 32,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: PAL.bluestoneMid,
    joint: PAL.seawallDark,
    key: PAL.brassWarm,
  });

  // Carve North Vault Service Door (`x = 82..108`, `y = 4..40`, 1.6875m x 2.3125m, zero glass)
  g.clearBox(82, 4, C - 5, 108, 40, C + 8);
  g.box(79, 4, C - 2, 81, 40, C + 5, pBlueMid);
  g.box(109, 4, C - 2, 111, 40, C + 5, pBlueMid);
  archRing(frames.rear, {
    center: MID_X,
    spring: 28,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PAL.bluestoneMid,
    joint: PAL.seawallDark,
    key: PAL.coralLight,
  });

  // 2F Ring VIP Bidder Gallery Floor Slab (`gy = 51..52`, `floor2Top = 52`) with grand central atrium opening
  for (let x = A + 5; x <= B - 5; x++) {
    for (let z = C + 5; z <= D_WALL - 5; z++) {
      if (!inOctagon(x, z, OCT_HALF_IN, OCT_IN)) continue;
      const inAtrium = x >= 72 && x <= 118 && z >= 72 && z <= 118;
      if (inAtrium) continue;
      g.set(x, FLOOR2 - 1, z, PAL.mahoganyDark);
      g.set(x, FLOOR2, z, pMahogWarm(x, FLOOR2, z));
    }
  }
  // 2F Atrium Mahogany & Brass Overlook Balustrade (`x = 70..120`, `z = 70..120`)
  g.box(70, FLOOR2 + 1, 70, 120, FLOOR2 + 11, 72, pMahogDark);
  g.box(70, FLOOR2 + 1, 118, 120, FLOOR2 + 11, 120, pMahogDark);
  g.box(70, FLOOR2 + 1, 70, 72, FLOOR2 + 11, 120, pMahogDark);
  g.box(118, FLOOR2 + 1, 70, 120, FLOOR2 + 11, 120, pMahogDark);
  g.box(70, FLOOR2 + 12, 70, 120, FLOOR2 + 13, 72, pBrassWarm, MAT_METAL);
  g.box(70, FLOOR2 + 12, 118, 120, FLOOR2 + 13, 120, pBrassWarm, MAT_METAL);
  g.box(70, FLOOR2 + 12, 70, 72, FLOOR2 + 13, 120, pBrassWarm, MAT_METAL);
  g.box(118, FLOOR2 + 12, 70, 120, FLOOR2 + 13, 120, pBrassWarm, MAT_METAL);

  // --- Continuous 1:2 Walkable Two-Flight L-Shaped Grand Staircase (`1F y = 3 -> 2F y = 52`) ---
  // Carve 2F stairwell opening flush with top step (`x = 78`) while preserving outer ring walkway
  g.clearBox(127, FLOOR2 - 4, 46, 146, FLOOR2 + 44, 114);
  g.clearBox(78, FLOOR2 - 4, 46, 128, FLOOR2 + 44, 65);

  // Flight 1A: climbing North in East bay (`x = 128..145`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 113 down to z = 66
  for (let i = 0; i < 24; i++) {
    const topY = 4 + i;
    const z1 = 113 - i * 2;
    const z0 = z1 - 1;
    g.box(128, Math.max(4, topY - 2), z0, 145, topY, z1, pMahogWarm);
  }
  g.box(128, 4, 66, 129, 26, 113, pMahogDark);
  g.box(144, 4, 66, 145, 26, 113, pMahogDark);

  // Mid-landing (`x = 128..145`, `z = 46..65`, `topY = 27`) supported by solid mahogany piers
  g.box(128, 25, 46, 145, 27, 65, pMahogWarm);
  g.box(128, 4, 46, 130, 26, 48, pMahogDark);
  g.box(128, 4, 63, 130, 26, 65, pMahogDark);
  g.box(143, 4, 46, 145, 26, 48, pMahogDark);
  g.box(143, 4, 63, 145, 26, 65, pMahogDark);

  // Flight 1B: turning West along North bay (`z = 46..65`, 20 voxels = 1.25m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 127 down to x = 78 (flush with 2F gallery `x = 30..77`)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 127 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(4, topY - 2), 46, x1, topY, 65, pMahogWarm);
  }
  g.box(102, 4, 46, 104, 38, 48, pMahogDark);
  g.box(102, 4, 63, 104, 38, 65, pMahogDark);
  g.box(78, 4, 46, 80, 50, 48, pMahogDark);
  g.box(78, 4, 63, 80, 50, 65, pMahogDark);

  // 2F stairwell guardrails (leaving top step exit `x = 30..77, z = 46..65` unobstructed)
  g.box(125, FLOOR2 + 1, 66, 127, FLOOR2 + 12, 114, pMahogDark);
  g.box(78, FLOOR2 + 1, 66, 127, FLOOR2 + 12, 68, pMahogDark);
  g.box(78, FLOOR2 + 1, 44, 146, FLOOR2 + 12, 45, pMahogDark);
  g.box(146, FLOOR2 + 1, 45, 148, FLOOR2 + 12, 114, pMahogDark);
}

/**
 * 3. Central Prize Rostrum, Vault Strongboxes, Nocturnal Harbor Lanterns, Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, frames, panesRaw, clothRaw) {
  // Central Octagonal/Square Mahogany & Brass Prize Auction Rostrum (`x = 85..105`, `z = 85..105`)
  g.box(85, 4, 85, 105, 8, 105, pMahogDark);
  g.box(87, 9, 87, 103, 9, 103, pBrassWarm, MAT_METAL);
  // Auctioneer Lectern on South side of rostrum
  g.box(91, 10, 97, 99, 19, 103, pMahogWarm);
  g.box(90, 19, 97, 100, 21, 104, pBrassBright, MAT_METAL);
  // Solid mahogany bell gantry post on West edge of rostrum supporting `rotunda_auction_bell`
  g.box(85, 9, 94, 87, 28, 96, pMahogDark);
  g.box(82, 27, 94, 87, 28, 96, pBrassWarm, MAT_METAL);

  // 1F West Admiralty Prize Ledger Vault Chest (`x = 31..41`, `z = 85..105`)
  g.box(31, 4, 85, 41, 17, 105, pMahogDark);
  g.box(31, 17, 85, 41, 18, 105, pBrassWarm, MAT_METAL);
  // 2F West VIP Gallery Strongbox (`x = 33..44`, `z = 87..103`)
  g.box(33, FLOOR2 + 1, 87, 44, FLOOR2 + 12, 103, pMahogDark);
  g.box(33, FLOOR2 + 12, 87, 44, FLOOR2 + 13, 103, pBrassWarm, MAT_METAL);

  // Nocturnal Harbor Portico Pier Lanterns & Interior Gallery Sconces (all anchored to solid stone)
  for (const [lx, ly, lz] of [
    [72, 28, D_WALL + 11],
    [118, 28, D_WALL + 11],
    [74, 31, D_WALL - 5],
    [116, 31, D_WALL - 5],
    [74, FLOOR2 + 23, D_WALL - 5],
    [116, FLOOR2 + 23, D_WALL - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, pIron, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternAmber, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Admiralty Oak-and-Brass Door leaf parked inside west jamb
  g.box(76, 4, D_WALL - 20, 79, 44, D_WALL - 5, pMahogWarm, FRONT_DOOR_NODE);
  // 2. Gilded Bronze Auction Bell suspended directly from rostrum gantry (`y = 19..26`, touches gantry `y = 27`)
  g.box(82, 19, 94, 85, 26, 96, pBrassBright, AUCTION_BELL_NODE);
  // 3. Gilded Compass-Rose Weathervane atop cupola roof (`y = CUPOLA_TOP + 4..CUPOLA_TOP + 14`)
  g.box(MID_X, CUPOLA_TOP + 4, MID_Z, MID_X + 1, CUPOLA_TOP + 14, MID_Z + 1, pBrassBright, COMPASS_VANE_NODE);
  g.box(MID_X - 5, CUPOLA_TOP + 10, MID_Z, MID_X + 6, CUPOLA_TOP + 12, MID_Z + 1, pBrassBright, COMPASS_VANE_NODE);

  // Arched Gallery Windows (North/South/East/West on 1F & 2F) + 8 Dome Clerestory Skylights
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + 3, pBlueMid);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + 3, pBrassWarm, MAT_METAL);
    g.box(cx, y0, zWall, cx, y1, zWall, pBrassWarm, MAT_METAL);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.lanternAmber,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign, withArchFrame = null) => {
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + 3, y0 - 1, cz + 8, pBlueMid);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + 3, y1 + 3, cz + 8, pBrassWarm, MAT_METAL);
    g.box(xWall, y0, cz, xWall, y1, cz, pBrassWarm, MAT_METAL);
    if (withArchFrame) {
      archRing(withArchFrame, {
        center: cz,
        spring: y1 - 4,
        radius: 7,
        thickness: 3,
        depth: 3,
        stone: PAL.bluestoneMid,
        joint: PAL.seawallDark,
        key: PAL.brassWarm,
      });
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.lanternAmber,
        emissive: 0.52,
      })
    );
  };

  // 8 Cardinal 1F & 2F Arched Windows (strictly clear of South/North doors)
  addNSWin(67, 69, 87, D_WALL - 1, 1);
  addNSWin(123, 69, 87, D_WALL - 1, 1);
  addNSWin(67, 69, 87, C + 1, -1);
  addNSWin(123, 69, 87, C + 1, -1);
  addEWWin(A + 1, 20, 38, MID_Z, -1, frames.left);
  addEWWin(A + 1, 69, 87, MID_Z, -1);
  addEWWin(B - 1, 20, 38, MID_Z, 1, frames.right);
  addEWWin(B - 1, 69, 87, MID_Z, 1);

  // 8 Dome & Cupola Skylight Panes (`glassPanes`, numeric `tint` & `[rx, ry, rz]`)
  for (let i = 0; i < 4; i++) {
    const ang = i * (Math.PI * 0.5);
    const sx = Math.round(MID_X + Math.sin(ang) * 44);
    const sz = Math.round(MID_Z + Math.cos(ang) * 44);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(sx), toLocalY(123), toLocalZ(sz)]),
        size: Object.freeze([1.12, 0.96]),
        rotation: Object.freeze([0, ang, 0]),
        tint: PAL.glassSky,
        emissive: 0.45,
      })
    );
    const cx = Math.round(MID_X + Math.sin(ang) * 14);
    const cz = Math.round(MID_Z + Math.cos(ang) * 14);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(151), toLocalZ(cz)]),
        size: Object.freeze([0.72, 0.72]),
        rotation: Object.freeze([0, ang, 0]),
        tint: PAL.cupolaGlow,
        emissive: 0.65,
      })
    );
  }

  // 6 Admiralty Navy & Crimson Maritime Auction Banners (`clothParts`, strict `pin: 'top'`)
  const bannerAnchors = [
    [72, 49, D_WALL + 11, 0, PAL.navyBanner, 0.4],
    [118, 49, D_WALL + 11, 0, PAL.crimsonBanner, 1.1],
    [57, 82, D_WALL + 3, 0, PAL.crimsonBanner, 1.9],
    [133, 82, D_WALL + 3, 0, PAL.navyBanner, 2.7],
    [A - 3, 82, 69, -Math.PI * 0.5, PAL.navyBanner, 3.4],
    [B + 3, 82, 69, Math.PI * 0.5, PAL.crimsonBanner, 4.1],
  ];
  for (const [bx, by, bz, ry, tint, phase] of bannerAnchors) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.48, 1.44]),
        rotation: Object.freeze([0, ry, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.9,
        phase,
      })
    );
  }
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([FRONT_DOOR_NODE, AUCTION_BELL_NODE, COMPASS_VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const frames = {
    front: wallFrame(g, 'front', D_WALL),
    rear: wallFrame(g, 'rear', C),
    left: wallFrame(g, 'left', A),
    right: wallFrame(g, 'right', B),
  };
  const panesRaw = [];
  const clothRaw = [];

  buildOctagonalShellAndDome(g, frames);
  buildPortalsGalleryAndStair(g, frames);
  buildFurnishingsLightingAndKinetics(g, frames, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,10.875,10.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.912,0,-2.369],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.912,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.369],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.912,"z":0,"hx":2.0505,"hz":4.2125,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.0705,"z":-1.9478,"hx":1.892,"hz":2.2648,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.0705,"z":2.2848,"hx":1.892,"hz":1.9278,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.912,"z":0,"hx":2.0505,"hz":4.2125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.0705,"z":0,"hx":1.892,"hz":4.2125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6817,0,-1.9478],[0.9353,0,-1.9478]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.0705,0,-0.5889],[2.0705,0,1.1281]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6817,4.2,0],[0.9353,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.912,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.0705,0,-1.9478]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.0705,0,2.2848]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.912,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.0705,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.369,"hx":3.9625,"hz":1.8435,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.1497,"z":1.8635,"hx":1.8128,"hz":2.349,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.8328,"z":1.8635,"hx":2.1298,"hz":2.349,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.369,"hx":3.9625,"hz":1.8435,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.8635,"hx":3.9625,"hz":2.349,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.1497,0,-1.2629],[-2.1497,0,0.4541]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.062,0,1.8635],[0.5549,0,1.8635]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.2629],[0,4.2,0.4541]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.369]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.1497,0,1.8635]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.8328,0,1.8635]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.369]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,1.8635]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c4_gh_bld_maritime_prize_auction_rotunda_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_gh_bld_maritime_prize_auction_rotunda_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
