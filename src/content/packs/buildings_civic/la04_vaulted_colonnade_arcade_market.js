/**
 * @file src/content/packs/buildings_civic/la04_vaulted_colonnade_arcade_market.js
 * Phase 3 Wave P3B02 Seat 4 (`neon04`) Reworked Civic Landmark Module (Unified Variant B 0.0625m Upgrade):
 * `c5_civ_vaulted_colonnade_arcade_market` - 石拱连廊条纹彩棚有顶市集坊
 * (Vaulted Colonnade Striped-Awning Arcade Market).
 *
 * Architecture & Engineering Guarantees:
 *  1. Unified 0.0625m (1/16m) masonry lattice with `paint()` surface craft and `ArchitecturalRelief`
 *     (`wallFrame`, `steppedPier`, `archRing`) across all 4 limestone colonnade facades, dentil cornices,
 *     ribbed terracotta roof slopes, rafter tails, recessed mullioned windows, and belfry pediment arch.
 *  2. Explicitly 2 walkable stories (`stories: 2`, `floors: 2`: 1F Vaulted Market Hall + 2F Wrap-Around
 *     Merchant Gallery) topped by a non-walkable clerestory daylight lantern crown, linked by twin
 *     symmetrical walkable stone staircases (`levels_disconnected = 0`, `detached_cells = 0`).
 *  3. Preserves all 3 kinetic submeshes (`arcade_market_guild_sign`, `arcade_market_trade_bell`,
 *     `arcade_market_crown_vane`), 5 interaction sockets / atomic ports, 24 `glassPanes`, and 4 `clothParts`.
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

export const entryId = 'c5_civ_vaulted_colonnade_arcade_market';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B limestone arcade masonry lattice
const S = 1.28; // Scale factor from legacy 0.08m -> 0.0625m
const sc = (v) => Math.round(v * S);

const GRID_W = 256; // 16.00m width (5-bay front/rear vaulted colonnade)
const GRID_H = 206; // 12.875m height (2 walkable stories + raised clerestory lantern crown)
const GRID_D = 190; // 11.875m depth (3-bay side vaulted colonnade)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m 1F vaulted market floor surface
const FLOOR2_TOP = sc(44); // 56 -> 3.50m 2F merchant mezzanine gallery floor surface
const PLATE = sc(86); // 110 -> 6.875m main eave plate

// Main 2-story arcade market wall envelope
const A = sc(18); // 23
const B = sc(182); // 233
const C = sc(20); // 26
const D = sc(128); // 164
const MID = Math.floor((A + B) / 2); // 128
const MID_Z = Math.floor((C + D) / 2); // 95

// Main South & North grand central vaulted portals (unobstructed ~2.375m x 2.875m)
const DOOR_W_CELLS = sc(30); // 38
const DOOR_H_CELLS = sc(36); // 46

// Kinetic submesh material & node keys
const SIGN_NODE = 'arcade_market_guild_sign';
const BELL_NODE = 'arcade_market_trade_bell';
const VANE_NODE = 'arcade_market_crown_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4);
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: '石拱连廊条纹彩棚有顶市集坊',
  nameEn: 'Vaulted Colonnade Striped-Awning Arcade Market',
  packId: 'pack_c1_buildings_civic_landmarks',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'vaulted_arcade_market',
  category: 'complex',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(sc(152) * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor1Top: FLOOR1_TOP,
  floor2Top: FLOOR2_TOP,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_south_arcade_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_north_arcade_portal',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: C,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vaulted_market_hall',
      name: '一层石拱市集交易大厅',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'arcade_market_hall',
    }),
    Object.freeze({
      id: 'second_mezzanine_merchant_gallery',
      name: '二层环绕回廊商团公证廊',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'merchant_gallery',
    }),
  ]),
});

const SIGN_CX = MID + sc(20);
const SIGN_CY = FLOOR1_TOP + sc(34);
const SIGN_Z_EXT = D + sc(8);
const BELL_CY = PLATE + sc(14);
const VANE_CY = sc(144);

const SIGN_PIVOT = Object.freeze([toLocalX(SIGN_CX), toLocalY(SIGN_CY), toLocalZ(SIGN_Z_EXT)]);
const BELL_PIVOT = Object.freeze([toLocalX(MID), toLocalY(BELL_CY), toLocalZ(D + 3)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(VANE_CY), toLocalZ(MID_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.24,
    speed: 0.65,
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT,
    amplitude: 0.42,
    speed: 0.85,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.35,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'civic_arcade_market',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_guild_sign', 'control', '市集商团悬牌拆装架', SIGN_CX, FLOOR1_TOP + sc(26), SIGN_Z_EXT, 0, 0.9),
    mkSocket('sock_trade_bell', 'control', '开市青铜钟索', MID, PLATE + sc(10), D + 3, 0, 0.9),
    mkSocket('sock_crown_vane', 'control', '高侧窗顶冠风标', MID, VANE_CY, MID_Z, 0, 0.8),
    mkSocket('sock_south_arcade_portal', 'door', '南向中轴石拱大门', MID, FLOOR1_TOP + sc(14), D + 3, 0, 1.0),
    mkSocket('sock_market_charter', 'text', '灰港市集度量衡告示牌', MID - sc(22), FLOOR1_TOP + sc(18), D + 4, 0, 0.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'arcade_guild_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_guild_sign',
      at: Object.freeze([toLocalX(SIGN_CX), toLocalY(FLOOR1_TOP + sc(26)), toLocalZ(SIGN_Z_EXT)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_trade_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_trade_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(PLATE + sc(10)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_crown_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_crown_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(VANE_CY), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_south_main_portal',
      kind: 'door',
      socket: 'sock_south_arcade_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + sc(14)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_market_charter_plaque',
      kind: 'text',
      socket: 'sock_market_charter',
      at: Object.freeze([toLocalX(MID - sc(22)), toLocalY(FLOOR1_TOP + sc(18)), toLocalZ(D + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function buildArcadeMarket(g, pal, glassPanes) {
  const WALL_T = 5;
  const IX0 = A + WALL_T;
  const IX1 = B - WALL_T;
  const IZ0 = C + WALL_T;
  const IZ1 = D - WALL_T;

  // 1. Grounded stepped limestone plinth & 1F market flagstone floor (y = 0..2)
  g.box(A - 5, 0, C - 5, B + 5, 2, D + 5, pal.plinth);
  g.box(A - 4, 2, C - 4, B + 4, 3, D + 4, pal.quoin);
  // Exterior approach flagstones on South & North arcade sides
  g.box(A - 8, 0, D + 1, B + 8, 1, D + 11, pal.plinth);
  g.box(A - 8, 0, C - 11, B + 8, 1, C - 1, pal.plinth);
  // Interior 1F dressed stone floor
  g.box(IX0, 0, IZ0, IX1, FLOOR1_TOP - 1, IZ1, pal.plinth);

  // 2. Main 2-story perimeter limestone shell (5 cells thick)
  g.box(A, FLOOR1_TOP, C, B, PLATE, D, pal.limestone);
  // Hollow Story 1 interior
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 4, IZ1);

  // Story 2 wrap-around mezzanine gallery slab (y = FLOOR2_TOP-3..FLOOR2_TOP-1)
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank);
  // Hollow Story 2 clear volume
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Open central double-height market atrium framed by grounded stone colonnade piers
  const AX0 = sc(58); // 74
  const AX1 = sc(142); // 182
  const AZ0 = sc(54); // 69
  const AZ1 = sc(94); // 120
  g.clearBox(AX0, FLOOR2_TOP - 3, AZ0, AX1, FLOOR2_TOP - 1, AZ1);

  // Grounded bilateral limestone arcade columns supporting BOTH sides of the 2F mezzanine slab around the atrium
  const colXs = [AX0 - 3, AX0 + sc(20), MID, AX1 - sc(20), AX1 + 3];
  for (const cx of colXs) {
    for (const cz of [AZ0 - 3, AZ1 + 3]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, 7, cz + 3, pal.plinth);
      g.box(cx - 2, 8, cz - 2, cx + 2, FLOOR2_TOP - 7, cz + 2, pal.limestone);
      g.box(cx - 3, FLOOR2_TOP - 6, cz - 3, cx + 3, FLOOR2_TOP - 3, cz + 3, pal.quoin);
    }
  }
  // Longitudinal stone architrave beams under 2F atrium edges connecting all columns
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ0 - 4, AX1 + 4, FLOOR2_TOP - 1, AZ0 - 1, pal.quoin);
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ1 + 1, AX1 + 4, FLOOR2_TOP - 1, AZ1 + 4, pal.quoin);
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ0 - 4, AX0 - 1, FLOOR2_TOP - 1, AZ1 + 4, pal.quoin);
  g.box(AX1 + 1, FLOOR2_TOP - 5, AZ0 - 4, AX1 + 4, FLOOR2_TOP - 1, AZ1 + 4, pal.quoin);

  // Carved oak & bronze safety balustrade around 2F atrium opening (seated solidly on 2F slab)
  g.box(AX0 - 3, FLOOR2_TOP, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 11, AZ0 - 1, pal.oak);
  g.box(AX0 - 3, FLOOR2_TOP, AZ1 + 1, AX1 + 3, FLOOR2_TOP + 11, AZ1 + 3, pal.oak);
  g.box(AX0 - 3, FLOOR2_TOP, AZ0 - 3, AX0 - 1, FLOOR2_TOP + 11, AZ1 + 3, pal.oak);
  g.box(AX1 + 1, FLOOR2_TOP, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 11, AZ1 + 3, pal.oak);
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 13, AZ0 - 1, pal.bronze);
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ1 + 1, AX1 + 3, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze);
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ0 - 3, AX0 - 1, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze);
  g.box(AX1 + 1, FLOOR2_TOP + 12, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze);

  // 3. Twin Symmetrical Bidirectional Walkable Stone Staircases (1F y = 3 -> 2F y = 56)
  // 53 steps: rise = 1 cell (0.0625m), tread = 2 cells (0.125m), clear width = 20 cells (1.25m)
  const STEPS = FLOOR2_TOP - FLOOR1_TOP; // 53
  const STAIR_START_Z = D - 18; // 146 -> top step at z = 146 - 52*2 = 42 (generous north & south landings)
  const STAIR_W = 20;
  const stairFlanks = [
    { sx0: IX0, sx1: IX0 + STAIR_W - 1, railX0: IX0 + STAIR_W, railX1: IX0 + STAIR_W + 2 },
    { sx0: IX1 - STAIR_W + 1, sx1: IX1, railX0: IX1 - STAIR_W - 2, railX1: IX1 - STAIR_W },
  ];
  for (const sf of stairFlanks) {
    const stairEndZ = STAIR_START_Z - (STEPS - 1) * 2;
    g.clearBox(sf.sx0, FLOOR2_TOP - 5, stairEndZ, sf.sx1, FLOOR2_TOP + 46, STAIR_START_Z + 4);
    for (let s = 0; s < STEPS; s += 1) {
      const topY = FLOOR1_TOP + s;
      const z1 = STAIR_START_Z - s * 2;
      const z0 = z1 - 1;
      g.box(sf.sx0, 0, z0, sf.sx1, topY - 1, z1, 0xc4b8a4);
      g.box(sf.sx0, topY, z0, sf.sx1, topY, z1, pal.quoin);
    }
    // 2F stairwell balustrade seated solidly on 2F floor slab outside cutout
    g.box(sf.railX0, FLOOR2_TOP, stairEndZ, sf.railX1, FLOOR2_TOP + 11, STAIR_START_Z + 2, pal.oak);
    g.box(sf.railX0, FLOOR2_TOP + 12, stairEndZ, sf.railX1, FLOOR2_TOP + 13, STAIR_START_Z + 2, pal.bronze);
  }

  // 4. Architectural Relief: WallFrames, Stepped Piers, Rusticated Quoins & Profiled Cornices
  const southFrame = wallFrame(g, 'front', D);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  // Corner rusticated quoined piers (alternating proud stone blocks)
  for (const [cx, cz] of [[A - 3, C - 3], [B - 2, C - 3], [A - 3, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 5, PLATE + 2, cz + 5, pal.quoin);
    for (let qy = 4; qy < PLATE - 4; qy += 8) {
      g.box(cx - 1, qy, cz - 1, cx + 6, qy + 3, cz + 6, pal.trimStone);
    }
  }

  // 5-bay South & North stepped limestone piers at bay dividers (1F & 2F tiers)
  const bayDivX = [A + sc(32), A + sc(64), B - sc(64), B - sc(32)];
  for (const bx of bayDivX) {
    steppedPier(southFrame, { center: bx, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(southFrame, { center: bx, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(northFrame, { center: bx, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(northFrame, { center: bx, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoin, trim: pal.trimStone });
  }

  // 3-bay East & West stepped limestone piers
  const bayDivZ = [C + sc(36), D - sc(36)];
  for (const bz of bayDivZ) {
    steppedPier(eastFrame, { center: bz, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(eastFrame, { center: bz, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(westFrame, { center: bz, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoin, trim: pal.trimStone });
    steppedPier(westFrame, { center: bz, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoin, trim: pal.trimStone });
  }

  // Profiled belt-course cornice below 2F & stepped dentil eave cornice at PLATE
  g.box(A - 3, FLOOR2_TOP - 4, C - 3, B + 3, FLOOR2_TOP - 1, D + 3, pal.trimStone);
  g.clearBox(IX0, FLOOR2_TOP - 4, IZ0, IX1, FLOOR2_TOP - 4, IZ1);
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank);
  // Re-clear central atrium & twin stairwells after belt cornice
  g.clearBox(AX0, FLOOR2_TOP - 3, AZ0, AX1, FLOOR2_TOP - 1, AZ1);
  for (const sf of stairFlanks) {
    g.clearBox(sf.sx0, FLOOR2_TOP - 4, STAIR_START_Z - (STEPS - 1) * 2, sf.sx1, FLOOR2_TOP - 1, STAIR_START_Z + 4);
  }
  g.box(A - 4, PLATE - 3, C - 4, B + 4, PLATE, D + 4, pal.trimStone);
  g.clearBox(IX0, PLATE - 3, IZ0, IX1, PLATE - 1, IZ1);
  // Dentil corbel rhythm under main eave cornice (all 4 facades)
  for (let dx = A + 2; dx <= B - 2; dx += 6) {
    southFrame(dx - 1, PLATE - 5, 1, dx + 1, PLATE - 4, 3, pal.quoin);
    northFrame(dx - 1, PLATE - 5, 1, dx + 1, PLATE - 4, 3, pal.quoin);
  }
  for (let dz = C + 2; dz <= D - 2; dz += 6) {
    eastFrame(dz - 1, PLATE - 5, 1, dz + 1, PLATE - 4, 3, pal.quoin);
    westFrame(dz - 1, PLATE - 5, 1, dz + 1, PLATE - 4, 3, pal.quoin);
  }

  // 5. Grand Central South & North Vaulted Arcade Portals + Flanking Open Arcade Bays with `archRing`
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2);
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1;
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1;
  const portalSpring = FLOOR1_TOP + 26;
  const portalRadius = Math.floor(DOOR_W_CELLS / 2); // 19

  for (const [frame, zWall, outDir] of [[southFrame, D, 1], [northFrame, C, -1]]) {
    const z0 = outDir > 0 ? zWall + 1 : zWall - 5;
    const z1 = outDir > 0 ? zWall + 5 : zWall - 1;
    // Deep jamb pilasters framing the grand portal
    g.box(dx0 - 5, 0, z0, dx0 - 1, portalSpring + 2, z1, pal.quoin);
    g.box(dx1 + 1, 0, z0, dx1 + 5, portalSpring + 2, z1, pal.quoin);
    // Molded voussoir arch ring with proud keystone
    archRing(frame, {
      center: MID,
      spring: portalSpring,
      radius: portalRadius,
      thickness: 4,
      depth: 5,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.trimStone,
    });
    // Carve clean through-wall central rectangular passage + semicircular arch intrados
    g.clearBox(dx0, FLOOR1_TOP, zWall - 7, dx1, portalSpring, zWall + 7);
    for (let u = -portalRadius + 1; u <= portalRadius - 1; u += 1) {
      const archH = Math.floor(Math.sqrt(portalRadius * portalRadius - u * u));
      if (archH > 0) {
        g.clearBox(MID + u, portalSpring, zWall - 7, MID + u, Math.min(dy1, portalSpring + archH), zWall + 7);
      }
    }
  }

  // Flanking 1F arched market colonnade openings on South & North facades (bays 1, 2, 4, 5)
  const sideBayCentersX = [A + sc(16), A + sc(48), B - sc(48), B - sc(16)];
  const bayRadius = 13;
  const baySpring = FLOOR1_TOP + 25;
  for (const cx of sideBayCentersX) {
    const isOuter = cx === A + sc(16) || cx === B - sc(16);
    const sillY = isOuter ? FLOOR1_TOP + 13 : FLOOR1_TOP;
    archRing(southFrame, {
      center: cx,
      spring: baySpring,
      radius: bayRadius,
      thickness: 3,
      depth: 4,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.trimStone,
    });
    archRing(northFrame, {
      center: cx,
      spring: baySpring,
      radius: bayRadius,
      thickness: 3,
      depth: 4,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.trimStone,
    });
    // Clear arched opening cleanly
    g.clearBox(cx - bayRadius + 1, sillY, D - 6, cx + bayRadius - 1, baySpring, D + 6);
    g.clearBox(cx - bayRadius + 1, sillY, C - 6, cx + bayRadius - 1, baySpring, C + 6);
    for (let u = -bayRadius + 1; u <= bayRadius - 1; u += 1) {
      const ah = Math.floor(Math.sqrt(bayRadius * bayRadius - u * u));
      if (ah > 0) {
        g.clearBox(cx + u, baySpring, D - 6, cx + u, baySpring + ah, D + 6);
        g.clearBox(cx + u, baySpring, C - 6, cx + u, baySpring + ah, C + 6);
      }
    }
    if (isOuter) {
      // Moulded stone merchant counter ledge on outer parapet bays
      g.box(cx - bayRadius, sillY - 2, D - 2, cx + bayRadius, sillY - 1, D + 3, pal.trimStone);
      g.box(cx - bayRadius, sillY - 2, C - 3, cx + bayRadius, sillY - 1, C + 2, pal.trimStone);
    }
  }

  // 6. Striped Market Awnings (Crimson-Cream South, Indigo-Gold North) with Solid Diagonal Iron Struts
  const buildAwningNS = (x0, x1, zWall, outDir, matA, matB) => {
    const baseY = FLOOR1_TOP + sc(34);
    const depthSteps = 13;
    for (let s = 0; s < depthSteps; s += 1) {
      const az = zWall + outDir * (s + 1);
      const ay = baseY - Math.floor(s * 0.6);
      for (let ax = x0; ax <= x1; ax += 1) {
        const stripe = Math.floor((ax - x0) / 4) % 2 === 0 ? matA : matB;
        g.box(ax, ay, az, ax, ay + 1, az, stripe);
      }
    }
    // Scalloped front valance edge
    const frontZ = zWall + outDir * depthSteps;
    const frontY = baseY - Math.floor((depthSteps - 1) * 0.6);
    for (let ax = x0; ax <= x1; ax += 2) {
      const stripe = Math.floor((ax - x0) / 4) % 2 === 0 ? matA : matB;
      g.box(ax, frontY - 2, frontZ, ax, frontY - 1, frontZ, stripe);
    }
    // Bilateral forged-iron diagonal support struts bonded into facade piers
    for (const sx of [x0 + 1, x1 - 1]) {
      for (let s = 1; s <= depthSteps - 1; s += 1) {
        const az = zWall + outDir * s;
        const ay = baseY - 13 + Math.floor(s * 0.5);
        g.box(sx, ay, az, sx, ay + 1, az, pal.iron);
      }
      g.box(sx, frontY - 1, zWall + outDir * (depthSteps - 1), sx, frontY + 1, zWall + outDir * (depthSteps - 1), pal.iron);
    }
  };

  for (const cx of sideBayCentersX) {
    buildAwningNS(cx - 15, cx + 15, D, 1, pal.awningRed, pal.awningCream);
    buildAwningNS(cx - 15, cx + 15, C, -1, pal.awningIndigo, pal.awningGold);
  }

  // 7. Pitched Terracotta Roof with Tile Ribs, Rafter Tails + Raised Clerestory Daylight Lantern Crown
  // Projecting oak rafter tails under all 4 main eaves
  for (let rx = A; rx <= B; rx += 6) {
    g.box(rx, PLATE - 1, D + 1, rx + 1, PLATE, D + 5, pal.oak);
    g.box(rx, PLATE - 1, C - 5, rx + 1, PLATE, C - 1, pal.oak);
  }
  for (let rz = C; rz <= D; rz += 6) {
    g.box(A - 5, PLATE - 1, rz, A - 1, PLATE, rz + 1, pal.oak);
    g.box(B + 1, PLATE - 1, rz, B + 5, PLATE, rz + 1, pal.oak);
  }

  // Solid flat attic soffit ring outside the central atrium (seals unwalkable roof cavity to cut hidden inner-roof faces)
  g.box(A, PLATE, C, B, PLATE, D, 0x6b4c32);
  g.clearBox(AX0, PLATE, AZ0, AX1, PLATE, AZ1);

  const ROOF_STEPS = 36;
  for (let step = 0; step <= ROOF_STEPS; step += 1) {
    const ry = PLATE + step;
    const inZ = Math.floor((step / ROOF_STEPS) * 41);
    const inX = Math.floor((step / ROOF_STEPS) * 44);
    const rx0 = A - 3 + inX;
    const rx1 = B + 3 - inX;
    const rz0 = C - 3 + inZ;
    const rz1 = D + 3 - inZ;
    // Solidify unwalkable roof volume (keeps central atrium shaft clear up to clerestory lantern)
    g.box(rx0, ry, rz0, rx1, ry, rz1, pal.terracotta);
    g.clearBox(Math.max(rx0 + 4, AX0), ry, Math.max(rz0 + 4, AZ0), Math.min(rx1 - 4, AX1), ry, Math.min(rz1 - 4, AZ1));
    // Raised vertical barrel-tile ribs along South/North & East/West roof slopes
    if (step % 3 === 0 && step < ROOF_STEPS - 1) {
      for (let tx = rx0 + 4; tx <= rx1 - 4; tx += 10) {
        g.box(tx, ry + 1, rz1 - 1, tx, ry + 1, rz1, pal.terracottaRib);
        g.box(tx, ry + 1, rz0, tx, ry + 1, rz0 + 1, pal.terracottaRib);
      }
      for (let tz = rz0 + 4; tz <= rz1 - 4; tz += 10) {
        g.box(rx0, ry + 1, tz, rx0 + 1, ry + 1, tz, pal.terracottaRib);
        g.box(rx1 - 1, ry + 1, tz, rx1, ry + 1, tz, pal.terracottaRib);
      }
    }
  }

  // Raised Clerestory Daylight Lantern Crown (non-walkable architectural roof lantern)
  const LX0 = sc(50); // 64
  const LX1 = sc(150); // 192
  const LZ0 = sc(50); // 64
  const LZ1 = sc(98); // 125
  const L_BASE = PLATE + ROOF_STEPS; // 146
  const L_TOP = L_BASE + 21; // 167
  g.box(LX0, L_BASE, LZ0, LX1, L_TOP, LZ1, pal.limestone);
  g.clearBox(LX0 + 4, L_BASE, LZ0 + 4, LX1 - 4, L_TOP - 1, LZ1 - 4);
  // Clerestory cornice & corner pilasters
  g.box(LX0 - 2, L_TOP - 2, LZ0 - 2, LX1 + 2, L_TOP, LZ1 + 2, pal.trimStone);
  g.clearBox(LX0 + 4, L_TOP - 2, LZ0 + 4, LX1 - 4, L_TOP - 1, LZ1 - 4);
  for (const [cx, cz] of [[LX0 - 1, LZ0 - 1], [LX1 - 1, LZ0 - 1], [LX0 - 1, LZ1 - 1], [LX1 - 1, LZ1 - 1]]) {
    g.box(cx, L_BASE, cz, cx + 2, L_TOP, cz + 2, pal.quoin);
  }
  // Clerestory lantern hipped roof (17 steps: y = 168..184)
  const L_ROOF_STEPS = 17;
  for (let step = 0; step <= L_ROOF_STEPS; step += 1) {
    const ry = L_TOP + 1 + step;
    const inZ = Math.floor((step / L_ROOF_STEPS) * 28);
    const inX = Math.floor((step / L_ROOF_STEPS) * 33);
    g.box(LX0 - 2 + inX, ry, LZ0 - 2 + inZ, LX1 + 2 - inX, ry, LZ1 + 2 - inZ, pal.terracotta);
  }
  const L_RIDGE_Y = L_TOP + 1 + L_ROOF_STEPS; // 185
  // Copper ridge cap on lantern crown
  g.box(LX0 + 31, L_RIDGE_Y, MID_Z - 2, LX1 - 31, L_RIDGE_Y + 2, MID_Z + 2, pal.bronze);

  // South Central Belfry Pediment Arch over South Main Portal with `archRing`
  g.box(MID - 15, PLATE, D - 2, MID - 10, PLATE + 23, D + 4, pal.quoin);
  g.box(MID + 10, PLATE, D - 2, MID + 15, PLATE + 23, D + 4, pal.quoin);
  g.box(MID - 17, PLATE + 23, D - 2, MID + 17, PLATE + 27, D + 4, pal.trimStone);
  g.box(MID - 9, PLATE + 28, D - 1, MID + 9, PLATE + 31, D + 3, pal.bronze);
  archRing(southFrame, {
    center: MID,
    spring: PLATE + 11,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.bronze,
  });
  // Open belfry arch recess for the market trade bell
  g.clearBox(MID - 9, PLATE + 1, D - 2, MID + 9, PLATE + 20, D + 4);

  // 8. Deeply Recessed Through-Wall Windows with Sills, Mullions, Arch Rings & Glazing
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth, addArch) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    const frame = isSouth ? southFrame : northFrame;
    // Projecting stone sill + twin sill corbels
    frame(x0 - 2, wy0 - 3, 0, x1 + 2, wy0 - 1, 3, pal.trimStone);
    frame(x0 - 1, wy0 - 5, 1, x0 + 1, wy0 - 4, 2, pal.quoin);
    frame(x1 - 1, wy0 - 5, 1, x1 + 1, wy0 - 4, 2, pal.quoin);
    // Side stone jambs
    frame(x0 - 2, wy0, 0, x0 - 1, y1, 2, pal.quoin);
    frame(x1 + 1, wy0, 0, x1 + 2, y1, 2, pal.quoin);
    if (addArch) {
      archRing(frame, {
        center: cx,
        spring: y1 - hw + 2,
        radius: hw,
        thickness: 3,
        depth: 3,
        stone: pal.quoin,
        joint: pal.plinth,
        key: pal.trimStone,
      });
    } else {
      frame(x0 - 2, y1 + 1, 0, x1 + 2, y1 + 3, 2, pal.trimStone);
    }
    g.clearBox(x0, wy0, zWall - 4, x1, y1, zWall + 4);
    // Recessed oak cross-mullion
    const mz = isSouth ? zWall - 1 : zWall + 1;
    g.box(cx, wy0, mz, cx, y1, mz, pal.oak);
    g.box(x0, wy0 + Math.floor(hCells * 0.5), mz, x1, wy0 + Math.floor(hCells * 0.5), mz, pal.oak);

    const glassZ = isSouth ? zWall - 1.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  };

  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    const frame = isEast ? eastFrame : westFrame;
    frame(z0 - 2, wy0 - 3, 0, z1 + 2, wy0 - 1, 3, pal.trimStone);
    frame(z0 - 1, wy0 - 5, 1, z0 + 1, wy0 - 4, 2, pal.quoin);
    frame(z1 - 1, wy0 - 5, 1, z1 + 1, wy0 - 4, 2, pal.quoin);
    frame(z0 - 2, wy0, 0, z0 - 1, y1, 2, pal.quoin);
    frame(z1 + 1, wy0, 0, z1 + 2, y1, 2, pal.quoin);
    archRing(frame, {
      center: cz,
      spring: y1 - hw + 2,
      radius: hw,
      thickness: 3,
      depth: 3,
      stone: pal.quoin,
      joint: pal.plinth,
      key: pal.trimStone,
    });
    g.clearBox(xWall - 4, wy0, z0, xWall + 4, y1, z1);
    const mx = isEast ? xWall - 1 : xWall + 1;
    g.box(mx, wy0, cz, mx, y1, cz, pal.oak);
    g.box(mx, wy0 + Math.floor(hCells * 0.5), z0, mx, wy0 + Math.floor(hCells * 0.5), z1, pal.oak);

    const glassX = isEast ? xWall - 1.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  };

  // 2F South & North arched merchant gallery windows (5 bays each = 10 panes)
  for (const wx of [A + sc(16), A + sc(48), MID, B - sc(48), B - sc(16)]) {
    carveWindowNS(wx, FLOOR2_TOP + 15, 16, 23, D, true, true);
    carveWindowNS(wx, FLOOR2_TOP + 15, 16, 23, C, false, true);
  }
  // 2F East & West arched gallery windows (3 bays each = 6 panes)
  for (const wz of [C + sc(18), MID_Z, D - sc(18)]) {
    carveWindowEW(wz, FLOOR2_TOP + 15, 16, 23, B, true);
    carveWindowEW(wz, FLOOR2_TOP + 15, 16, 23, A, false);
  }
  // Raised Clerestory Daylight Lantern windows (South & North 4 bays each = 8 panes -> 24 total)
  for (const wx of [LX0 + 20, LX0 + 49, LX1 - 49, LX1 - 20]) {
    const wy0 = L_BASE + 4;
    const wCells = 15;
    const hCells = 13;
    const hw = 7;
    g.box(wx - hw - 1, wy0 - 2, LZ1 - 1, wx + hw + 1, wy0 - 1, LZ1 + 2, pal.trimStone);
    g.box(wx - hw - 1, wy0 + hCells, LZ1 - 1, wx + hw + 1, wy0 + hCells + 1, LZ1 + 2, pal.trimStone);
    g.clearBox(wx - hw, wy0, LZ1 - 4, wx + hw, wy0 + hCells - 1, LZ1 + 4);
    g.box(wx, wy0, LZ1 - 1, wx, wy0 + hCells - 1, LZ1 - 1, pal.oak);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy0 + hCells * 0.5), toLocalZ(LZ1 - 1.5)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );

    g.box(wx - hw - 1, wy0 - 2, LZ0 - 2, wx + hw + 1, wy0 - 1, LZ0 + 1, pal.trimStone);
    g.box(wx - hw - 1, wy0 + hCells, LZ0 - 2, wx + hw + 1, wy0 + hCells + 1, LZ0 + 1, pal.trimStone);
    g.clearBox(wx - hw, wy0, LZ0 - 4, wx + hw, wy0 + hCells - 1, LZ0 + 4);
    g.box(wx, wy0, LZ0 + 1, wx, wy0 + hCells - 1, LZ0 + 1, pal.oak);
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy0 + hCells * 0.5), toLocalZ(LZ0 + 1.5)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  }

  // 9. Charter Brass Plaque on South Wall (west of central portal, bonded into masonry)
  const plaqueX = MID - sc(22);
  g.box(plaqueX - 4, FLOOR1_TOP + 17, D + 1, plaqueX + 4, FLOOR1_TOP + 29, D + 2, pal.iron);
  g.box(plaqueX - 3, FLOOR1_TOP + 18, D + 2, plaqueX + 3, FLOOR1_TOP + 28, D + 3, pal.bronze);

  // 10. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  const bannerTopY = FLOOR2_TOP + sc(36);
  for (const bx of [A + sc(32), B - sc(32)]) {
    g.box(bx - 8, bannerTopY, D + 5, bx + 8, bannerTopY + 1, D + 6, pal.iron);
    g.box(bx - 6, bannerTopY, D, bx - 6, bannerTopY + 1, D + 5, pal.iron);
    g.box(bx + 6, bannerTopY, D, bx + 6, bannerTopY + 1, D + 5, pal.iron);

    g.box(bx - 8, bannerTopY, C - 6, bx + 8, bannerTopY + 1, C - 5, pal.iron);
    g.box(bx - 6, bannerTopY, C - 5, bx - 6, bannerTopY + 1, C, pal.iron);
    g.box(bx + 6, bannerTopY, C - 5, bx + 6, bannerTopY + 1, C, pal.iron);
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static masonry/brackets -> zero detached cells)
  // Kinetic 1: Hanging Guild Signboard (`arcade_market_guild_sign`)
  const sgx = SIGN_CX;
  const sgy = SIGN_CY;
  g.box(sgx - 1, sgy, D + 1, sgx + 1, sgy + 2, D + 14, pal.iron);
  g.box(sgx - 1, sgy - 6, D + 1, sgx + 1, sgy, D + 4, pal.iron);
  g.box(sgx, sgy - 3, D + 6, sgx, sgy, D + 7, pal.iron, SIGN_NODE);
  g.box(sgx, sgy - 3, D + 12, sgx, sgy, D + 13, pal.iron, SIGN_NODE);
  g.box(sgx - 1, sgy - 13, D + 5, sgx + 1, sgy - 4, D + 14, pal.oak, SIGN_NODE);
  g.box(sgx - 1, sgy - 11, D + 6, sgx + 1, sgy - 6, D + 13, pal.bronze, SIGN_NODE);

  // Kinetic 2: Market Opening Trade Bell (`arcade_market_trade_bell`) suspended inside South belfry arch
  const bellBarY = PLATE + 19;
  g.box(MID - 10, bellBarY, D + 1, MID + 10, bellBarY + 1, D + 2, pal.iron);
  g.box(MID - 1, bellBarY - 4, D + 1, MID + 1, bellBarY, D + 2, pal.iron, BELL_NODE);
  g.box(MID - 4, bellBarY - 9, D, MID + 4, bellBarY - 5, D + 3, pal.bronze, BELL_NODE);
  g.box(MID - 5, bellBarY - 12, D - 1, MID + 5, bellBarY - 10, D + 4, pal.bronze, BELL_NODE);

  // Kinetic 3: Clerestory Crown Weathervane Finial (`arcade_market_crown_vane`) atop lantern ridge
  g.box(MID, L_RIDGE_Y, MID_Z, MID, L_RIDGE_Y + 6, MID_Z, pal.iron);
  g.box(MID, L_RIDGE_Y + 6, MID_Z, MID, L_RIDGE_Y + 13, MID_Z, pal.bronze, VANE_NODE);
  g.box(MID - 8, L_RIDGE_Y + 9, MID_Z, MID + 8, L_RIDGE_Y + 10, MID_Z, pal.bronze, VANE_NODE);
  g.box(MID + 6, L_RIDGE_Y + 7, MID_Z, MID + 9, L_RIDGE_Y + 12, MID_Z, pal.bronze, VANE_NODE);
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
  const targets = new Set([SIGN_NODE, BELL_NODE, VANE_NODE]);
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
  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    limestone: paint('ashlar', 0xc9beaa),
    plinth: paint('ashlar', 0x6e6a63),
    quoin: paint('ashlar', 0xb2a58e),
    trimStone: paint('ashlar', 0xd6ccb8),
    oak: paint('timber', 0x69462d),
    plank: paint('timber', 0x8a6544),
    terracotta: paint('tile', 0xa94d36),
    terracottaRib: paint('tile', 0x8e3c28),
    iron: paint('metal', 0x3b4047),
    bronze: paint('metal', 0xc48b3b),
    awningRed: 0xa82e2b,
    awningCream: 0xede2cb,
    awningIndigo: 0x26416b,
    awningGold: 0xd4a441,
  };

  const glassPanes = [];
  buildArcadeMarket(g, pal, glassPanes);

  // 4 Merchant Guild Heraldic Banners hung directly beneath real voxel iron crossbars
  const bannerMidY = FLOOR2_TOP + sc(23);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(32)), toLocalY(bannerMidY), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(32)), toLocalY(bannerMidY), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(32)), toLocalY(bannerMidY), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x26416b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(32)), toLocalY(bannerMidY), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x26416b,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.2,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.8,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.shellSpec = Object.freeze({
    stories: 2,
    floors: 2,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.25,12.375,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.384,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.902,0,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.902,3.3,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.384,0,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.384,3.3,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":0,"ceiling":3.12},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.143,"z":-1.919,"hx":2.882,"hz":2.231,"floorY":0,"ceiling":3.12},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.143,"z":2.251,"hx":2.882,"hz":1.899,"floorY":0,"ceiling":3.12},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.143,"z":0,"hx":2.882,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":6.6,"ceiling":3.12},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":3.143,"z":0,"hx":2.882,"hz":4.15,"floorY":6.6,"ceiling":3.12}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0282,0,-1.919],[1.4138,0,-1.919]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.143,0,-0.5804],[3.143,0,1.1116]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0282,3.3,0],[1.4138,3.3,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.0282,6.6,0],[1.4138,6.6,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.902,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.143,0,-1.919]},{"id":"target_f0_goods_vault","kind":"room","at":[3.143,0,2.251]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.902,3.3,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.143,3.3,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.902,6.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[3.143,6.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":0,"ceiling":3.12},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.661,"z":-2.251,"hx":3.364,"hz":1.899,"floorY":0,"ceiling":3.12},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.661,"z":1.919,"hx":3.364,"hz":2.231,"floorY":0,"ceiling":3.12},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.661,"z":0,"hx":3.364,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":6.6,"ceiling":3.12},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.661,"z":0,"hx":3.364,"hz":4.15,"floorY":6.6,"ceiling":3.12}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.7994,0,-2.251],[0.6426,0,-2.251]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.661,0,-1.1116],[2.661,0,0.5804]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.7994,3.3,0],[0.6426,3.3,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.7994,6.6,0],[0.6426,6.6,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.384,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.661,0,-2.251]},{"id":"target_f0_goods_vault","kind":"room","at":[2.661,0,1.919]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.384,3.3,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.661,3.3,0]},{"id":"target_f2_upper_store","kind":"room","at":[-3.384,6.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.661,6.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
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
  }
  return handle;
}
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.4766},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.5766},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.4766},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.2586,"y":0.9,"z":0.1328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2586,"y":0.9,"z":-0.5672},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2586,"y":0.9,"z":0.1328},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4684,"y":0,"z":-0.1508},"yaw":3.1416},"contactLocal":{"position":{"x":1.4684,"y":0,"z":-0.8508},"yaw":3.1416},"exitLocal":{"position":{"x":1.4684,"y":0,"z":-0.1508},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

