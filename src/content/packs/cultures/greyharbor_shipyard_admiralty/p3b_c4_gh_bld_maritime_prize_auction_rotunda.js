/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p3b_c4_gh_bld_maritime_prize_auction_rotunda.js
 * Phase 3 Wave P3B21 Seat 3 Dedicated Architecture Module:
 * `c4_gh_bld_maritime_prize_auction_rotunda` (Maritime Prize Auction Rotunda / 灰港海事战利品拍卖圆厅)
 *
 * Greyharbor Shipyard Admiralty Octagonal Bluestone, Verdigris Copper Dome & Gilded Brass Rotunda:
 *  1. Preserves the signature Greyharbor octagonal coral-and-bluestone colonnade rotunda,
 *     South pedimented admiralty portico with harbor lanterns, verdigris & sea-blue copper-ribbed
 *     grand dome crowned by an amber skylight cupola, central mahogany-and-brass prize auction
 *     rostrum, 2F ring VIP bidder gallery, and admiralty navy/crimson maritime banners.
 *  2. Fixes `levels_disconnected`: carves unobstructed tall South arched main portal and North
 *     vault service door via `g.clearBox` (zero glass in passage), and builds a continuous 1:2
 *     walkable two-flight L-shaped stone-and-mahogany staircase with flush stairwell top edge
 *     linking 1F Auction Rotunda (`+0.16m`) to 2F Ring Bidder Gallery (`+3.28m`) with >= 2.0m
 *     headroom throughout while staying comfortably under the 300k LOD0 vertex budget.
 *  3. Nocturnal warm harbor portico lanterns, dome cupola glow, suspended chandelier ring
 *     (`emissive_lamp`), 16 arched gallery & dome skylight `glassPanes`, 6 admiralty `clothParts`
 *     (strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile` (`kind` + exact
 *     `slots` sum = 20), and full top-level static exports passing `readAtomicSpec(entry)`
 *     without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_bld_maritime_prize_auction_rotunda';

const VS = 0.08;
const W = 148;
const H = 136;
const D = 148;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Octagonal Rotunda Envelope (center 74, 74; cardinal walls 16..132; diagonal chamfer |dx|+|dz| <= 88)
const A = 16;
const B = 132;
const C = 16;
const D_WALL = 132;
const MID_X = 74;
const MID_Z = 74;
const OCT_OUT = 88;
const OCT_IN = 82;

const FLOOR1 = 2; // +0.16m 1F marble prize auction rotunda floor
const FLOOR2 = 41; // +3.28m 2F ring VIP bidder gallery
const PLATE = 80; // +6.40m octagonal cornice & dome springline
const DOME_TOP = 112; // +8.96m verdigris copper-ribbed dome crown
const CUPOLA_TOP = 124; // +9.92m amber lantern cupola roof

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
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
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
    width: +(25 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_admiralty_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_prize_vault_door',
      wall: 'north',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 21,
      heightCells: 29,
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_north_gallery_stair_1f_to_2f',
      fromRoom: 'auction_rotunda_floor_1f',
      toRoom: 'vip_bidder_ring_gallery_2f',
      clearWidthM: +(14 * VS).toFixed(4),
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
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'vip_bidder_ring_gallery_2f',
      name: '二层环形海事贵宾竞价包厢廊道',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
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
    pivot: Object.freeze([toLocalX(62), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'rotunda_auction_bell',
    node: AUCTION_BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(65), toLocalY(20), toLocalZ(74)]),
    amplitudeRad: 0.22,
    speedRadPerSec: 3.0,
  }),
  Object.freeze({
    id: 'rotunda_compass_vane',
    node: COMPASS_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(CUPOLA_TOP + 2), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_auction_bell_control',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(64), y: FLOOR1_M, z: toLocalZ(74) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: FLOOR1_M, z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(78) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_auction_rostrum_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(86) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(96) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(98) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_prize_ledger_vault_1f',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(74) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: FLOOR1_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(78) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_vip_gallery_strongbox_2f',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(74) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(78) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'prize_auction_bell',
      kind: 'control',
      node: AUCTION_BELL_NODE,
      socket: 'sock_auction_bell_control',
      at: Object.freeze([toLocalX(65), toLocalY(16), toLocalZ(74)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'central_auction_rostrum',
      kind: 'counter',
      socket: 'sock_auction_rostrum_counter',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 10), toLocalZ(82)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_prize_vault',
      kind: 'storage',
      socket: 'sock_prize_ledger_vault_1f',
      accepts: Object.freeze(['prize_manifest', 'naval_chart', 'silver_ingot', 'brass_sextant']),
      slots: 10,
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 10), toLocalZ(74)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vip_gallery_strongbox',
      kind: 'storage',
      socket: 'sock_vip_gallery_strongbox_2f',
      accepts: Object.freeze(['admiralty_seal', 'gold_bullion', 'spyglass', 'silk_bale']),
      slots: 10,
      at: Object.freeze([toLocalX(30), toLocalY(FLOOR2 + 8), toLocalZ(74)]),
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

function coralAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 3) + (z >> 3)) & 1;
  return h === 0 ? PAL.coralLight : PAL.coralMid;
}

function marbleChecker(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.marbleFloorA : PAL.marbleFloorB;
}

function domeCopper(x, y, z) {
  const dx = Math.abs(x - MID_X);
  const dz = Math.abs(z - MID_Z);
  if (dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1) return PAL.copperRib;
  return ((y >> 2) & 1) === 0 ? PAL.verdigrisTile : PAL.seaBlueDome;
}

function inOctagon(x, z, halfExtent, octSum) {
  const dx = Math.abs(x - MID_X);
  const dz = Math.abs(z - MID_Z);
  return dx <= halfExtent && dz <= halfExtent && dx + dz <= octSum;
}

/**
 * 1. Grounded Octagonal Bluestone Plinth, Colonnade Walls, Pedimented Portico & Verdigris Dome.
 */
function buildOctagonalShellAndDome(g) {
  // Continuous grounded octagonal seawall plinth + south portico apron (`gy = 0..2`, `bufMinY = 0`)
  for (let x = A - 4; x <= B + 4; x++) {
    for (let z = C - 4; z <= D_WALL + 10; z++) {
      const inBase = inOctagon(x, z, 62, OCT_OUT + 6);
      const inPortico = x >= 50 && x <= 98 && z >= D_WALL - 2 && z <= D_WALL + 10;
      if (inBase || inPortico) {
        g.set(x, 0, z, PAL.seawallDark);
        g.set(x, 1, z, PAL.bluestoneMid);
        g.set(x, 2, z, marbleChecker(x, 2, z));
      }
    }
  }

  // Two-story octagonal rotunda exterior walls (`y = 3..PLATE`, thickness 4 voxels)
  for (let x = A; x <= B; x++) {
    for (let z = C; z <= D_WALL; z++) {
      if (!inOctagon(x, z, 58, OCT_OUT)) continue;
      if (inOctagon(x, z, 54, OCT_IN)) continue;
      const col = coralAshlar(x, 0, z);
      for (let y = 3; y <= 14; y++) {
        g.set(x, y, z, PAL.bluestoneMid);
      }
      for (let y = 15; y <= PLATE; y++) {
        g.set(x, y, z, col);
      }
    }
  }

  // Horizontal cornice & stringcourse bands at 2F belt (`y = 40..42`) and eaves plate (`y = 78..81`)
  for (const [y0, y1, col] of [
    [40, 42, PAL.bluestoneMid],
    [78, 81, PAL.brassWarm],
  ]) {
    for (let x = A - 2; x <= B + 2; x++) {
      for (let z = C - 2; z <= D_WALL + 2; z++) {
        if (!inOctagon(x, z, 60, OCT_OUT + 2)) continue;
        if (inOctagon(x, z, 55, OCT_IN + 1)) continue;
        for (let y = y0; y <= y1; y++) {
          g.set(x, y, z, col, y0 === 78 ? MAT_METAL : 1);
        }
      }
    }
  }

  // 8 Exterior Colonnade Corner Pilasters along octagon vertices
  const piers = [
    [44, 16], [104, 16],
    [44, 132], [104, 132],
    [16, 44], [16, 104],
    [132, 44], [132, 104],
  ];
  for (const [px, pz] of piers) {
    g.box(px - 2, 3, pz - 2, px + 2, PLATE, pz + 2, PAL.bluestoneMid);
    g.box(px - 3, 3, pz - 3, px + 3, 8, pz + 3, PAL.seawallDark);
    g.box(px - 3, PLATE - 3, pz - 3, px + 3, PLATE, pz + 3, PAL.coralLight);
  }

  // South Ceremonial Admiralty Portico (`x = 54..94`, `z = D_WALL..D_WALL + 8`)
  g.box(54, 3, D_WALL + 5, 58, 42, D_WALL + 8, PAL.coralLight);
  g.box(90, 3, D_WALL + 5, 94, 42, D_WALL + 8, PAL.coralLight);
  g.box(52, 42, D_WALL - 1, 96, 45, D_WALL + 9, PAL.bluestoneMid);
  for (let py = 0; py <= 10; py++) {
    const hw = Math.max(0, 22 - py * 2);
    g.box(MID_X - hw, 46 + py, D_WALL, MID_X + hw, 46 + py, D_WALL + 8, PAL.coralMid);
  }
  // Gilded brass admiralty anchor-and-scales emblem on pediment front
  g.box(MID_X - 1, 47, D_WALL + 8, MID_X + 1, 53, D_WALL + 9, PAL.brassBright, MAT_METAL);
  g.box(MID_X - 5, 49, D_WALL + 8, MID_X + 5, 50, D_WALL + 9, PAL.brassBright, MAT_METAL);

  // Sweeping Verdigris & Sea-Blue Copper-Ribbed Octagonal Grand Dome (`y = PLATE + 1..DOME_TOP`)
  // Stepped in 2-voxel bands for crisp architectural silhouette and low vertex budget
  for (let y = PLATE + 1; y <= DOME_TOP; y += 2) {
    const t = (y - PLATE) / (DOME_TOP - PLATE);
    const tNext = Math.min(1, (y + 2 - PLATE) / (DOME_TOP - PLATE));
    const scale = Math.sqrt(Math.max(0.06, 1 - t * t * 0.88));
    const scaleNext = Math.sqrt(Math.max(0.06, 1 - tNext * tNext * 0.88));
    const outerHalf = Math.max(14, Math.round(58 * scale));
    const nextOuterHalf = Math.max(12, Math.round(58 * scaleNext));
    const innerHalf = Math.max(6, Math.min(outerHalf - 4, nextOuterHalf - 2));
    const outerOct = Math.max(20, Math.round(OCT_OUT * scale));
    const nextOuterOct = Math.max(18, Math.round(OCT_OUT * scaleNext));
    const innerOct = Math.max(10, Math.min(outerOct - 6, nextOuterOct - 3));
    const yEnd = Math.min(DOME_TOP, y + 1);
    for (let x = MID_X - outerHalf; x <= MID_X + outerHalf; x++) {
      for (let z = MID_Z - outerHalf; z <= MID_Z + outerHalf; z++) {
        if (!inOctagon(x, z, outerHalf, outerOct)) continue;
        if (y < DOME_TOP - 4 && inOctagon(x, z, innerHalf, innerOct)) continue;
        const col = domeCopper(x, y, z);
        const mat = col === PAL.copperRib ? MAT_METAL : 1;
        for (let yy = y; yy <= yEnd; yy++) {
          g.set(x, yy, z, col, mat);
        }
      }
    }
  }

  // Octagonal Amber Skylight Lantern Cupola (`y = DOME_TOP + 1..CUPOLA_TOP`)
  g.box(MID_X - 12, DOME_TOP + 1, MID_Z - 12, MID_X + 12, DOME_TOP + 2, MID_Z + 12, PAL.copperRib, MAT_METAL);
  for (const [cx, cz] of [
    [MID_X - 10, MID_Z - 10], [MID_X + 10, MID_Z - 10],
    [MID_X - 10, MID_Z + 10], [MID_X + 10, MID_Z + 10],
  ]) {
    g.box(cx - 1, DOME_TOP + 3, cz - 1, cx + 1, CUPOLA_TOP - 2, cz + 1, PAL.brassWarm, MAT_METAL);
  }
  // Glowing amber cupola lantern core grounded on cupola deck
  g.box(MID_X - 6, DOME_TOP + 3, MID_Z - 6, MID_X + 6, CUPOLA_TOP - 2, MID_Z + 6, PAL.cupolaGlow, MAT_LAMP);
  g.box(MID_X - 13, CUPOLA_TOP - 1, MID_Z - 13, MID_X + 13, CUPOLA_TOP, MID_Z + 13, PAL.verdigrisTile);
  g.box(MID_X - 8, CUPOLA_TOP + 1, MID_Z - 8, MID_X + 8, CUPOLA_TOP + 2, MID_Z + 8, PAL.copperRib, MAT_METAL);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Ring Bidder Gallery & Continuous 1:2 L-Shaped Staircase.
 */
function buildPortalsGalleryAndStair(g) {
  // Carve South Tall Arched Admiralty Portal (`x = 62..86`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(62, 3, D_WALL - 6, 86, 35, D_WALL + 4);
  g.box(60, 3, D_WALL - 4, 61, 35, D_WALL + 2, PAL.brassWarm, MAT_METAL);
  g.box(87, 3, D_WALL - 4, 88, 35, D_WALL + 2, PAL.brassWarm, MAT_METAL);
  g.box(60, 36, D_WALL - 4, 88, 38, D_WALL + 2, PAL.bluestoneMid);

  // Carve North Vault Service Door (`x = 64..84`, `y = 3..31`, 1.68m x 2.32m, zero glass)
  g.clearBox(64, 3, C - 4, 84, 31, C + 6);
  g.box(62, 3, C - 1, 63, 31, C + 4, PAL.bluestoneMid);
  g.box(85, 3, C - 1, 86, 31, C + 4, PAL.bluestoneMid);
  g.box(62, 32, C - 1, 86, 34, C + 4, PAL.bluestoneMid);

  // 2F Ring VIP Bidder Gallery Floor Slab (`gy = 40..41`, `floor2Top = 41`) with grand central atrium opening
  for (let x = A + 4; x <= B - 4; x++) {
    for (let z = C + 4; z <= D_WALL - 4; z++) {
      if (!inOctagon(x, z, 54, OCT_IN)) continue;
      const inAtrium = x >= 56 && x <= 92 && z >= 56 && z <= 92;
      if (inAtrium) continue;
      g.set(x, FLOOR2 - 1, z, PAL.mahoganyDark);
      g.set(x, FLOOR2, z, PAL.mahoganyWarm);
    }
  }
  // 2F Atrium Mahogany & Brass Overlook Balustrade (`x = 55..93`, `z = 55..93`)
  g.box(55, FLOOR2 + 1, 55, 93, FLOOR2 + 9, 56, PAL.mahoganyDark);
  g.box(55, FLOOR2 + 1, 92, 93, FLOOR2 + 9, 93, PAL.mahoganyDark);
  g.box(55, FLOOR2 + 1, 55, 56, FLOOR2 + 9, 93, PAL.mahoganyDark);
  g.box(92, FLOOR2 + 1, 55, 93, FLOOR2 + 9, 93, PAL.mahoganyDark);
  g.box(55, FLOOR2 + 10, 55, 93, FLOOR2 + 10, 56, PAL.brassWarm, MAT_METAL);
  g.box(55, FLOOR2 + 10, 92, 93, FLOOR2 + 10, 93, PAL.brassWarm, MAT_METAL);
  g.box(55, FLOOR2 + 10, 55, 56, FLOOR2 + 10, 93, PAL.brassWarm, MAT_METAL);
  g.box(92, FLOOR2 + 10, 55, 93, FLOOR2 + 10, 93, PAL.brassWarm, MAT_METAL);

  // --- Continuous 1:2 Walkable Two-Flight L-Shaped Grand Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with top step (`x = 60..61`) while preserving outer ring walkway
  g.clearBox(99, FLOOR2 - 3, 36, 114, FLOOR2 + 34, 89);
  g.clearBox(62, FLOOR2 - 3, 36, 100, FLOOR2 + 34, 50);

  // Flight 1A: climbing North in East bay (`x = 100..113`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 88 down to z = 51
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 88 - i * 2;
    const z0 = z1 - 1;
    g.box(100, Math.max(3, topY - 2), z0, 113, topY, z1, PAL.mahoganyWarm);
  }
  g.box(100, 3, 51, 101, 20, 88, PAL.mahoganyDark);
  g.box(112, 3, 51, 113, 20, 88, PAL.mahoganyDark);

  // Mid-landing (`x = 100..113`, `z = 36..50`, `topY = 21`) supported by solid stone/mahogany piers
  g.box(100, 19, 36, 113, 21, 50, PAL.mahoganyWarm);
  g.box(100, 3, 36, 102, 20, 38, PAL.mahoganyDark);
  g.box(100, 3, 48, 102, 20, 50, PAL.mahoganyDark);
  g.box(111, 3, 36, 113, 20, 38, PAL.mahoganyDark);
  g.box(111, 3, 48, 113, 20, 50, PAL.mahoganyDark);

  // Flight 1B: turning West along North bay (`z = 36..50`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 99 down to x = 60 (flush with 2F gallery `x = 24..61`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 99 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 36, x1, topY, 50, PAL.mahoganyWarm);
  }
  g.box(80, 3, 36, 82, 30, 38, PAL.mahoganyDark);
  g.box(80, 3, 48, 82, 30, 50, PAL.mahoganyDark);
  g.box(60, 3, 36, 62, 40, 38, PAL.mahoganyDark);
  g.box(60, 3, 48, 62, 40, 50, PAL.mahoganyDark);

  // 2F stairwell guardrails (leaving top step exit `x = 24..61, z = 36..50` unobstructed)
  g.box(98, FLOOR2 + 1, 51, 99, FLOOR2 + 10, 89, PAL.mahoganyDark);
  g.box(62, FLOOR2 + 1, 51, 99, FLOOR2 + 10, 52, PAL.mahoganyDark);
  g.box(62, FLOOR2 + 1, 34, 114, FLOOR2 + 10, 35, PAL.mahoganyDark);
  g.box(114, FLOOR2 + 1, 35, 115, FLOOR2 + 10, 89, PAL.mahoganyDark);
}

/**
 * 3. Central Prize Rostrum, Vault Strongboxes, Nocturnal Harbor Lanterns, Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw) {
  // Central Circular/Octagonal Mahogany & Brass Prize Auction Rostrum (`x = 66..82`, `z = 66..82`)
  g.box(66, 3, 66, 82, 6, 82, PAL.mahoganyDark);
  g.box(68, 7, 68, 80, 7, 80, PAL.brassWarm, MAT_METAL);
  // Auctioneer Lectern on South side of rostrum
  g.box(71, 8, 76, 77, 15, 80, PAL.mahoganyWarm);
  g.box(70, 15, 76, 78, 16, 81, PAL.brassBright, MAT_METAL);
  // Solid mahogany bell gantry post on West edge of rostrum supporting `rotunda_auction_bell`
  g.box(66, 7, 73, 68, 22, 75, PAL.mahoganyDark);
  g.box(64, 21, 73, 68, 22, 75, PAL.brassWarm, MAT_METAL);

  // 1F West Admiralty Prize Ledger Vault Chest (`x = 24..32`, `z = 66..82`)
  g.box(24, 3, 66, 32, 13, 82, PAL.mahoganyDark);
  g.box(24, 13, 66, 32, 14, 82, PAL.brassWarm, MAT_METAL);
  // 2F West VIP Gallery Strongbox (`x = 26..34`, `z = 68..80`)
  g.box(26, FLOOR2 + 1, 68, 34, FLOOR2 + 9, 80, PAL.mahoganyDark);
  g.box(26, FLOOR2 + 9, 68, 34, FLOOR2 + 10, 80, PAL.brassWarm, MAT_METAL);

  // Nocturnal Harbor Portico Pier Lanterns & Interior Gallery Sconces (all anchored to solid stone)
  for (const [lx, ly, lz] of [
    [56, 22, D_WALL + 9],
    [92, 22, D_WALL + 9],
    [58, 24, D_WALL - 4],
    [90, 24, D_WALL - 4],
    [58, FLOOR2 + 18, D_WALL - 4],
    [90, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternAmber, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Admiralty Oak-and-Brass Door leaf parked inside west jamb
  g.box(60, 3, D_WALL - 16, 62, 34, D_WALL - 4, PAL.mahoganyWarm, FRONT_DOOR_NODE);
  // 2. Gilded Bronze Auction Bell suspended directly from rostrum gantry (`y = 15..20`, touches gantry `y = 21`)
  g.box(64, 15, 73, 66, 20, 75, PAL.brassBright, AUCTION_BELL_NODE);
  // 3. Gilded Compass-Rose Weathervane atop cupola roof (`y = CUPOLA_TOP + 3..CUPOLA_TOP + 11`)
  g.box(MID_X, CUPOLA_TOP + 3, MID_Z, MID_X + 1, CUPOLA_TOP + 11, MID_Z + 1, PAL.brassBright, COMPASS_VANE_NODE);
  g.box(MID_X - 4, CUPOLA_TOP + 8, MID_Z, MID_X + 5, CUPOLA_TOP + 9, MID_Z + 1, PAL.brassBright, COMPASS_VANE_NODE);

  // Arched Gallery Windows (North/South/East/West on 1F & 2F) + 8 Dome Clerestory Skylights
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.bluestoneMid);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.brassWarm, MAT_METAL);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.lanternAmber,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.bluestoneMid);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.brassWarm, MAT_METAL);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.lanternAmber,
        emissive: 0.52,
      })
    );
  };

  // 8 Cardinal 1F & 2F Arched Windows (strictly clear of South/North doors)
  addNSWin(52, 54, 68, D_WALL - 1, 1);
  addNSWin(96, 54, 68, D_WALL - 1, 1);
  addNSWin(52, 54, 68, C + 1, -1);
  addNSWin(96, 54, 68, C + 1, -1);
  addEWWin(A + 1, 16, 30, 74, -1);
  addEWWin(A + 1, 54, 68, 74, -1);
  addEWWin(B - 1, 16, 30, 74, 1);
  addEWWin(B - 1, 54, 68, 74, 1);

  // 8 Dome & Cupola Skylight Panes (`glassPanes`, numeric `tint` & `[rx, ry, rz]`)
  for (let i = 0; i < 4; i++) {
    const ang = i * (Math.PI * 0.5);
    const sx = Math.round(MID_X + Math.sin(ang) * 34);
    const sz = Math.round(MID_Z + Math.cos(ang) * 34);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(sx), toLocalY(96), toLocalZ(sz)]),
        size: Object.freeze([1.12, 0.96]),
        rotation: Object.freeze([0, ang, 0]),
        tint: PAL.glassSky,
        emissive: 0.45,
      })
    );
    const cx = Math.round(MID_X + Math.sin(ang) * 11);
    const cz = Math.round(MID_Z + Math.cos(ang) * 11);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(118), toLocalZ(cz)]),
        size: Object.freeze([0.72, 0.72]),
        rotation: Object.freeze([0, ang, 0]),
        tint: PAL.cupolaGlow,
        emissive: 0.65,
      })
    );
  }

  // 6 Admiralty Navy & Crimson Maritime Auction Banners (`clothParts`, strict `pin: 'top'`)
  const bannerAnchors = [
    [56, 38, D_WALL + 9, 0, PAL.navyBanner, 0.4],
    [92, 38, D_WALL + 9, 0, PAL.crimsonBanner, 1.1],
    [44, 64, D_WALL + 2, 0, PAL.crimsonBanner, 1.9],
    [104, 64, D_WALL + 2, 0, PAL.navyBanner, 2.7],
    [A - 2, 64, 54, -Math.PI * 0.5, PAL.navyBanner, 3.4],
    [B + 2, 64, 54, Math.PI * 0.5, PAL.crimsonBanner, 4.1],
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildOctagonalShellAndDome(g);
  buildPortalsGalleryAndStair(g);
  buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw);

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
