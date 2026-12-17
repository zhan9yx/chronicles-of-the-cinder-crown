/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_vaulted_colonnade_arcade_market.js
 * Phase 3 Wave P3B02 Seat 4 (`neon04`) Reworked Civic Landmark Module:
 * `c5_civ_vaulted_colonnade_arcade_market` - 石拱连廊条纹彩棚有顶市集坊
 * (Vaulted Colonnade Striped-Awning Arcade Market).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Batch 3 Review Fixes (`upper_route`, `slab_support`, `sign_swap`):
 *     - Explicitly 2 walkable stories (`stories: 2`, `floors: 2`: 1F Vaulted Market Hall
 *       at `y = 0.16m` + 2F Wrap-Around Merchant Gallery at `y = 3.52m`), topped by a
 *       non-walkable architectural clerestory daylight lantern crown.
 *     - Bidirectional walkable upper route (`levels_disconnected = 0`): twin symmetrical
 *       wide stone staircases (East and West interior flanks, 1.28m clear width, 42 steps,
 *       0.08m rise / 0.16m tread) with full stairwell cutouts (`>= 2.5m` headroom) and
 *       balustrades seated solidly on the 2F gallery slab (`detached_cells = 0`).
 *     - Full bilateral slab & canopy support: every 2F gallery edge rests on grounded
 *       limestone colonnade piers and masonry spandrels; every striped market awning rests
 *       on real iron-and-oak struts bonded into the facade piers.
 *     - Independent swappable/movable hanging merchant guild signboard (`arcade_market_guild_sign`,
 *       `mode: 'pendulum'`) on a forged-iron bracket, plus market trade bell (`arcade_market_trade_bell`)
 *       and clerestory weathervane finial (`arcade_market_crown_vane`).
 *  2. Compliant Glass & Cloth Channels:
 *     - All 2F gallery and clerestory `glassPanes` use explicit `rotation: [rx, ry, rz]`
 *       and numeric `tint`, zero legacy `axis`/`rotationY`, zero glass obstructing passages.
 *     - All 4 heraldic merchant banners (`clothParts`, `pin: 'top'`, explicit `rotation`)
 *       hang directly beneath real voxel iron crossbars bonded to the limestone piers.
 *  3. Top-Level Static Exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`, `build`) passing `readAtomicSpec(entry)` without
 *     calling `build()`, `bufMinY === 0`, `groundOffsetY = 0`, `0 < LOD1 < LOD0 <= 300,000`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_vaulted_colonnade_arcade_market';

const VS = 0.08; // 80mm Greyharbor South limestone arcade masonry lattice
const GRID_W = 200; // 16.00m width (5-bay front/rear vaulted colonnade)
const GRID_H = 160; // 12.80m height (2 walkable stories + raised clerestory lantern crown)
const GRID_D = 148; // 11.84m depth (3-bay side vaulted colonnade)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // 0.16m 1F vaulted market floor surface
const FLOOR2_TOP = 44; // 3.52m 2F merchant mezzanine gallery floor surface (Story 1 = 3.36m)
const PLATE = 86; // 6.88m main eave plate (Story 2 = 3.36m)

// Main 2-story arcade market wall envelope
const A = 18;
const B = 182;
const C = 20;
const D = 128;
const MID = Math.floor((A + B) / 2); // 100
const MID_Z = Math.floor((C + D) / 2); // 74

// Main South & North grand central vaulted portals (unobstructed 2.40m x 2.88m)
const DOOR_W_CELLS = 30;
const DOOR_H_CELLS = 36;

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

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.36m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.36m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 8.00m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 5.92m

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
  maxTopY: +(152 * VS).toFixed(4),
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
    +((B - A - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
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

const SIGN_PIVOT = Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR1_TOP + 34), toLocalZ(D + 8)]);
const BELL_PIVOT = Object.freeze([toLocalX(MID), toLocalY(PLATE + 14), toLocalZ(D + 2)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(144), toLocalZ(MID_Z)]);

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
    mkSocket('sock_guild_sign', 'control', '市集商团悬牌拆装架', MID + 20, FLOOR1_TOP + 26, D + 8, 0, 0.9),
    mkSocket('sock_trade_bell', 'control', '开市青铜钟索', MID, PLATE + 10, D + 2, 0, 0.9),
    mkSocket('sock_crown_vane', 'control', '高侧窗顶冠风标', MID, 144, MID_Z, 0, 0.8),
    mkSocket('sock_south_arcade_portal', 'door', '南向中轴石拱大门', MID, FLOOR1_TOP + 14, D + 2, 0, 1.0),
    mkSocket('sock_market_charter', 'text', '灰港市集度量衡告示牌', MID - 22, FLOOR1_TOP + 18, D + 3, 0, 0.8),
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
      at: Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR1_TOP + 26), toLocalZ(D + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_trade_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_trade_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(PLATE + 10), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_crown_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_crown_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(144), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_south_main_portal',
      kind: 'door',
      socket: 'sock_south_arcade_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_market_charter_plaque',
      kind: 'text',
      socket: 'sock_market_charter',
      at: Object.freeze([toLocalX(MID - 22), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const block = Math.floor((x + z + (course % 2) * 3) / 6);
    const h = ((course * 29 + block * 13) & 7) / 7;
    if (y % 4 === 0) return shadeColorHex(baseHex, 0.88);
    return h > 0.5 ? shadeColorHex(lightHex, 0.94 + h * 0.08) : shadeColorHex(baseHex, 0.94 + h * 0.1);
  };
}

function makeTimber(baseHex) {
  return (x, y, z) => {
    const grain = ((x * 5 + y * 11 + z * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.9 + grain * 0.16);
  };
}

function makeTile(baseHex) {
  return (x, y, z) => {
    const tile = ((Math.floor(x / 3) * 7 + y * 17 + Math.floor(z / 3) * 11) & 7) / 7;
    return shadeColorHex(baseHex, 0.88 + tile * 0.2);
  };
}

function makeMetal(baseHex) {
  return (x, y, z) => {
    const sheen = ((x * 3 + y * 7 + z * 5) & 3) / 3;
    return shadeColorHex(baseHex, 0.92 + sheen * 0.14);
  };
}

function buildArcadeMarket(g, pal, glassPanes) {
  const IX0 = A + 4; // 22
  const IX1 = B - 4; // 178
  const IZ0 = C + 4; // 24
  const IZ1 = D - 4; // 124

  // 1. Grounded stepped limestone plinth & 1F market flagstone floor (y = 0..1)
  g.box(A - 4, 0, C - 4, B + 4, 1, D + 4, pal.plinth(A, 0, C));
  // Exterior approach flagstones on all 4 arcade sides
  g.box(A - 6, 0, D + 1, B + 6, 1, D + 9, pal.plinth(MID, 0, D + 5));
  g.box(A - 6, 0, C - 9, B + 6, 1, C - 1, pal.plinth(MID, 0, C - 5));

  // 2. Main 2-story perimeter limestone shell (4 cells thick)
  g.box(A, 2, C, B, PLATE, D, pal.limestone(MID, 24, MID_Z));
  // Hollow Story 1 interior (y = 2..41)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 3, IZ1);

  // Story 2 wrap-around mezzanine gallery slab (y = 42..43) with central vaulted atrium open above
  // Full 2F floor slab first, then open central atrium (leaving wide 2.4m+ walkways on all 4 sides)
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP - 1, MID_Z));
  // Hollow Story 2 clear volume (y = 44..85)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Open central double-height market atrium (x = 58..142, z = 54..94) framed by grounded stone colonnade piers!
  const AX0 = 58;
  const AX1 = 142;
  const AZ0 = 54;
  const AZ1 = 94;
  g.clearBox(AX0, FLOOR2_TOP - 2, AZ0, AX1, FLOOR2_TOP - 1, AZ1);

  // Grounded bilateral limestone arcade columns supporting BOTH sides of the 2F mezzanine slab around the atrium
  const colXs = [AX0 - 2, AX0 + 20, MID, AX1 - 20, AX1 + 2];
  for (const cx of colXs) {
    for (const cz of [AZ0 - 2, AZ1 + 2]) {
      // Plinth base + fluted shaft + corbel capital bonded directly into 2F slab & upper arcade beam
      g.box(cx - 2, 0, cz - 2, cx + 2, 5, cz + 2, pal.quoin(cx, 2, cz));
      g.box(cx - 1, 6, cz - 1, cx + 1, FLOOR2_TOP - 2, cz + 1, pal.limestone(cx, 22, cz));
      g.box(cx - 2, FLOOR2_TOP - 5, cz - 2, cx + 2, FLOOR2_TOP - 2, cz + 2, pal.quoin(cx, FLOOR2_TOP - 3, cz));
    }
  }
  // Longitudinal stone architrave beams under 2F atrium edges connecting all columns
  g.box(AX0 - 3, FLOOR2_TOP - 4, AZ0 - 3, AX1 + 3, FLOOR2_TOP - 1, AZ0 - 1, pal.quoin(MID, FLOOR2_TOP - 2, AZ0));
  g.box(AX0 - 3, FLOOR2_TOP - 4, AZ1 + 1, AX1 + 3, FLOOR2_TOP - 1, AZ1 + 3, pal.quoin(MID, FLOOR2_TOP - 2, AZ1));
  g.box(AX0 - 3, FLOOR2_TOP - 4, AZ0 - 3, AX0 - 1, FLOOR2_TOP - 1, AZ1 + 3, pal.quoin(AX0, FLOOR2_TOP - 2, MID_Z));
  g.box(AX1 + 1, FLOOR2_TOP - 4, AZ0 - 3, AX1 + 3, FLOOR2_TOP - 1, AZ1 + 3, pal.quoin(AX1, FLOOR2_TOP - 2, MID_Z));

  // Carved oak & bronze safety balustrade around 2F atrium opening (seated solidly on the 2F slab!)
  g.box(AX0 - 2, FLOOR2_TOP, AZ0 - 2, AX1 + 2, FLOOR2_TOP + 9, AZ0 - 1, pal.oak(MID, FLOOR2_TOP + 4, AZ0));
  g.box(AX0 - 2, FLOOR2_TOP, AZ1 + 1, AX1 + 2, FLOOR2_TOP + 9, AZ1 + 2, pal.oak(MID, FLOOR2_TOP + 4, AZ1));
  g.box(AX0 - 2, FLOOR2_TOP, AZ0 - 2, AX0 - 1, FLOOR2_TOP + 9, AZ1 + 2, pal.oak(AX0, FLOOR2_TOP + 4, MID_Z));
  g.box(AX1 + 1, FLOOR2_TOP, AZ0 - 2, AX1 + 2, FLOOR2_TOP + 9, AZ1 + 2, pal.oak(AX1, FLOOR2_TOP + 4, MID_Z));
  g.box(AX0 - 2, FLOOR2_TOP + 10, AZ0 - 2, AX1 + 2, FLOOR2_TOP + 10, AZ0 - 1, pal.bronze(MID, FLOOR2_TOP + 10, AZ0));
  g.box(AX0 - 2, FLOOR2_TOP + 10, AZ1 + 1, AX1 + 2, FLOOR2_TOP + 10, AZ1 + 2, pal.bronze(MID, FLOOR2_TOP + 10, AZ1));
  g.box(AX0 - 2, FLOOR2_TOP + 10, AZ0 - 2, AX0 - 1, FLOOR2_TOP + 10, AZ1 + 2, pal.bronze(AX0, FLOOR2_TOP + 10, MID_Z));
  g.box(AX1 + 1, FLOOR2_TOP + 10, AZ0 - 2, AX1 + 2, FLOOR2_TOP + 10, AZ1 + 2, pal.bronze(AX1, FLOOR2_TOP + 10, MID_Z));

  // 3. Twin Symmetrical Bidirectional Walkable Stone Staircases (1F y = 2 -> 2F y = 44)
  // West flank (x = IX0..IX0+15) and East flank (x = IX1-15..IX1), each 1.28m wide, 42 steps (rise 0.08m, tread 0.16m)
  const STEPS = 42;
  const STAIR_START_Z = 114; // Bottom step facing South (leaving generous lower landing at z = 115..124)
  const stairFlanks = [
    { sx0: IX0, sx1: IX0 + 15, railX0: IX0 + 16, railX1: IX0 + 17 },
    { sx0: IX1 - 15, sx1: IX1, railX0: IX1 - 17, railX1: IX1 - 16 },
  ];
  for (const sf of stairFlanks) {
    // Carve stairwell opening strictly over [sx0..sx1] up to Step 41 (z = 32..33) so upper landing meets flush!
    g.clearBox(sf.sx0, FLOOR2_TOP - 4, STAIR_START_Z - (STEPS - 1) * 2, sf.sx1, FLOOR2_TOP + 36, STAIR_START_Z + 4);
    for (let s = 0; s < STEPS; s += 1) {
      const topY = FLOOR1_TOP + s; // Step 0 top = 2 (surf y=3), Step 41 top = 43 (surf y=44 = FLOOR2_TOP)
      const z1 = STAIR_START_Z - s * 2;
      const z0 = z1 - 1;
      g.box(sf.sx0, 0, z0, sf.sx1, topY, z1, pal.limestone(sf.sx0, topY, z0));
      g.box(sf.sx0, topY, z0, sf.sx1, topY, z1, pal.quoin(sf.sx0, topY, z0));
    }
    // 2F stairwell balustrade seated solidly on the 2F floor slab outside the cutout (`railX0..railX1`)
    g.box(sf.railX0, FLOOR2_TOP, STAIR_START_Z - (STEPS - 1) * 2, sf.railX1, FLOOR2_TOP + 9, STAIR_START_Z + 2, pal.oak(sf.railX0, FLOOR2_TOP + 4, 74));
    g.box(sf.railX0, FLOOR2_TOP + 10, STAIR_START_Z - (STEPS - 1) * 2, sf.railX1, FLOOR2_TOP + 10, STAIR_START_Z + 2, pal.bronze(sf.railX0, FLOOR2_TOP + 10, 74));
  }

  // 4. Exterior Limestone Colonnade Piers, Cornices & 5-Bay Front/Rear + 3-Bay Side Vaulted Arcades
  // Corner quoined piers
  for (const [cx, cz] of [[A - 2, C - 2], [B - 2, C - 2], [A - 2, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 4, PLATE + 2, cz + 4, pal.quoin(cx, 24, cz));
  }
  // 5-bay South & North facade pilasters at bay dividers
  const bayDivX = [A + 32, A + 64, B - 64, B - 32];
  for (const bx of bayDivX) {
    g.box(bx - 2, 0, D + 1, bx + 2, PLATE + 1, D + 4, pal.quoin(bx, 24, D + 2));
    g.box(bx - 2, 0, C - 4, bx + 2, PLATE + 1, C - 1, pal.quoin(bx, 24, C - 2));
  }
  // 3-bay East & West facade pilasters
  const bayDivZ = [C + 36, D - 36];
  for (const bz of bayDivZ) {
    g.box(B + 1, 0, bz - 2, B + 4, PLATE + 1, bz + 2, pal.quoin(B + 2, 24, bz));
    g.box(A - 4, 0, bz - 2, A - 1, PLATE + 1, bz + 2, pal.quoin(A - 2, 24, bz));
  }
  // Projecting belt cornice (strictly below FLOOR2_TOP so it never intrudes on 2F floor) & eave cornice
  g.box(A - 2, FLOOR2_TOP - 3, C - 2, B + 2, FLOOR2_TOP - 1, D + 2, pal.quoin(MID, FLOOR2_TOP - 2, D));
  g.clearBox(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP - 1, MID_Z));
  // Re-clear central atrium & twin stairwells after belt cornice
  g.clearBox(AX0, FLOOR2_TOP - 2, AZ0, AX1, FLOOR2_TOP - 1, AZ1);
  for (const sf of stairFlanks) {
    g.clearBox(sf.sx0, FLOOR2_TOP - 3, STAIR_START_Z - (STEPS - 1) * 2, sf.sx1, FLOOR2_TOP - 1, STAIR_START_Z + 4);
  }
  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE, D + 3, pal.quoin(MID, PLATE - 1, D));
  g.clearBox(IX0, PLATE - 2, IZ0, IX1, PLATE - 1, IZ1);

  // 5. Grand Central South & North Vaulted Arcade Portals (unobstructed 2.40m x 2.88m) + Flanking Open Arcade Bays
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 85
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 114
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1; // 37
  // South & North central grand arch surrounds
  for (const [zWall, outDir] of [[D, 1], [C, -1]]) {
    const z0 = outDir > 0 ? zWall + 1 : zWall - 4;
    const z1 = outDir > 0 ? zWall + 4 : zWall - 1;
    g.box(dx0 - 4, 0, z0, dx0 - 1, dy1 + 4, z1, pal.quoin(dx0, 18, zWall));
    g.box(dx1 + 1, 0, z0, dx1 + 4, dy1 + 4, z1, pal.quoin(dx1, 18, zWall));
    g.box(dx0 - 5, dy1 + 1, z0, dx1 + 5, dy1 + 4, z1, pal.quoin(MID, dy1 + 2, zWall));
    // Carve clean through-wall central portal
    g.clearBox(dx0, FLOOR1_TOP, zWall - 6, dx1, dy1, zWall + 6);
  }
  // Flanking 1F arched market colonnade openings on South & North facades (bays 1, 2, 4, 5)
  const sideBayCentersX = [A + 16, A + 48, B - 48, B - 16];
  for (const cx of sideBayCentersX) {
    // Open vaulted colonnade bays on South & North (leaving 4-cell high stone stall parapet on outer bays 1 & 5, open arches on 2 & 4)
    const isOuter = cx === A + 16 || cx === B - 16;
    const sillY = isOuter ? FLOOR1_TOP + 10 : FLOOR1_TOP;
    g.clearBox(cx - 10, sillY, D - 5, cx + 10, FLOOR1_TOP + 30, D + 5);
    g.clearBox(cx - 10, sillY, C - 5, cx + 10, FLOOR1_TOP + 30, C + 5);
    // Arch voussoir lintel
    g.box(cx - 11, FLOOR1_TOP + 31, D + 1, cx + 11, FLOOR1_TOP + 33, D + 2, pal.quoin(cx, FLOOR1_TOP + 32, D));
    g.box(cx - 11, FLOOR1_TOP + 31, C - 2, cx + 11, FLOOR1_TOP + 33, C - 1, pal.quoin(cx, FLOOR1_TOP + 32, C));
  }

  // 6. Striped Market Awnings (Crimson-Cream on South/East, Indigo-Gold on North/West) with Solid Diagonal Struts
  const buildAwningNS = (x0, x1, zWall, outDir, colA, colB) => {
    const baseY = FLOOR1_TOP + 34;
    // Project 10 cells outward sloping downward by 6 cells (bonded flush to wall at step 0)
    for (let s = 0; s < 10; s += 1) {
      const az = zWall + outDir * (s + 1);
      const ay = baseY - Math.floor(s * 0.6);
      for (let ax = x0; ax <= x1; ax += 1) {
        const stripe = Math.floor((ax - x0) / 3) % 2 === 0 ? colA : colB;
        g.box(ax, ay, az, ax, ay + 1, az, stripe);
      }
    }
    // Bilateral iron-and-oak diagonal support struts connecting outer awning edge back into facade wall
    for (const sx of [x0 + 1, x1 - 1]) {
      for (let s = 1; s <= 9; s += 1) {
        const az = zWall + outDir * s;
        const ay = baseY - 10 + Math.floor(s * 0.5);
        g.box(sx, ay, az, sx, ay + 1, az, pal.iron(sx, ay, az));
      }
      // Vertical tie at outer edge connecting strut to awning rim
      g.box(sx, baseY - 6, zWall + outDir * 9, sx, baseY - 4, zWall + outDir * 9, pal.iron(sx, baseY - 5, zWall));
    }
  };

  for (const cx of sideBayCentersX) {
    buildAwningNS(cx - 12, cx + 12, D, 1, 0xa82e2b, 0xede2cb);
    buildAwningNS(cx - 12, cx + 12, C, -1, 0x26416b, 0xd4a441);
  }

  // 7. Pitched Terracotta Roof + Non-Walkable Raised Clerestory Daylight Lantern Crown
  // Main roof rises from y = PLATE (86) to y = 114 (slope inward from North/South & East/West)
  for (let step = 0; step <= 28; step += 1) {
    const ry = PLATE + step;
    const inZ = Math.floor((step / 28) * 32); // C-2..D+2 -> C+30..D-30
    const inX = Math.floor((step / 28) * 34); // A-2..B+2 -> A+32..B-32
    const rx0 = A - 2 + inX;
    const rx1 = B + 2 - inX;
    const rz0 = C - 2 + inZ;
    const rz1 = D + 2 - inZ;
    // Hollow hipped roof shell (3 cells thick perimeter ring)
    g.box(rx0, ry, rz0, rx1, ry, rz0 + 3, pal.terracotta(MID, ry, rz0));
    g.box(rx0, ry, rz1 - 3, rx1, ry, rz1, pal.terracotta(MID, ry, rz1));
    g.box(rx0, ry, rz0, rx0 + 3, ry, rz1, pal.terracotta(rx0, ry, MID_Z));
    g.box(rx1 - 3, ry, rz0, rx1, ry, rz1, pal.terracotta(rx1, ry, MID_Z));
  }

  // Raised Clerestory Daylight Lantern Crown (non-walkable architectural roof lantern: x = 50..150, z = 50..98, y = 114..136)
  const LX0 = 50;
  const LX1 = 150;
  const LZ0 = 50;
  const LZ1 = 98;
  g.box(LX0, 114, LZ0, LX1, 130, LZ1, pal.limestone(MID, 122, MID_Z));
  g.clearBox(LX0 + 3, 114, LZ0 + 3, LX1 - 3, 129, LZ1 - 3);
  // Clerestory lantern hipped copper-trimmed roof (y = 131..144)
  for (let step = 0; step <= 13; step += 1) {
    const ry = 131 + step;
    const inZ = Math.floor((step / 13) * 22);
    const inX = Math.floor((step / 13) * 26);
    g.box(LX0 - 2 + inX, ry, LZ0 - 2 + inZ, LX1 + 2 - inX, ry, LZ1 + 2 - inZ, pal.terracotta(MID, ry, MID_Z));
  }
  // Copper ridge cap on lantern crown
  g.box(LX0 + 24, 144, MID_Z - 2, LX1 - 24, 145, MID_Z + 2, pal.bronze(MID, 144, MID_Z));

  // South Central Belfry Pediment Arch over South Main Portal (y = PLATE..PLATE+22, z = D-1..D+3)
  g.box(MID - 12, PLATE, D - 1, MID - 8, PLATE + 18, D + 3, pal.quoin(MID - 10, PLATE + 8, D));
  g.box(MID + 8, PLATE, D - 1, MID + 12, PLATE + 18, D + 3, pal.quoin(MID + 10, PLATE + 8, D));
  g.box(MID - 13, PLATE + 18, D - 1, MID + 13, PLATE + 21, D + 3, pal.quoin(MID, PLATE + 19, D));
  g.box(MID - 7, PLATE + 22, D, MID + 7, PLATE + 24, D + 2, pal.bronze(MID, PLATE + 23, D));
  // Open belfry arch recess for the market trade bell
  g.clearBox(MID - 7, PLATE + 1, D - 1, MID + 7, PLATE + 17, D + 3);

  // 8. Through-Wall Recessed Windows & Clerestory Glazing (`rotation: [rx, ry, rz]`, zero `axis`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 1, wy0 - 2, isSouth ? zWall : zWall - 2, x1 + 1, wy0 - 1, isSouth ? zWall + 2 : zWall, pal.quoin(cx, wy0, zWall));
    g.box(x0 - 1, y1 + 1, isSouth ? zWall : zWall - 2, x1 + 1, y1 + 2, isSouth ? zWall + 2 : zWall, pal.quoin(cx, y1 + 1, zWall));
    g.clearBox(x0, wy0, zWall - 3, x1, y1, zWall + 3);
    const glassZ = isSouth ? zWall - 0.5 : zWall + 1.5;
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
    g.box(isEast ? xWall : xWall - 2, wy0 - 2, z0 - 1, isEast ? xWall + 2 : xWall, wy0 - 1, z1 + 1, pal.quoin(xWall, wy0, cz));
    g.box(isEast ? xWall : xWall - 2, y1 + 1, z0 - 1, isEast ? xWall + 2 : xWall, y1 + 2, z1 + 1, pal.quoin(xWall, y1 + 1, cz));
    g.clearBox(xWall - 3, wy0, z0, xWall + 3, y1, z1);
    const glassX = isEast ? xWall - 0.5 : xWall + 1.5;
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

  // 2F South & North arched merchant gallery windows (5 bays each)
  for (const wx of [A + 16, A + 48, MID, B - 48, B - 16]) {
    carveWindowNS(wx, FLOOR2_TOP + 12, 12, 18, D, true);
    carveWindowNS(wx, FLOOR2_TOP + 12, 12, 18, C, false);
  }
  // 2F East & West arched gallery windows (3 bays each)
  for (const wz of [C + 18, MID_Z, D - 18]) {
    carveWindowEW(wz, FLOOR2_TOP + 12, 12, 18, B, true);
    carveWindowEW(wz, FLOOR2_TOP + 12, 12, 18, A, false);
  }
  // Raised Clerestory Daylight Lantern windows (South & North 4 bays each)
  for (const wx of [LX0 + 16, LX0 + 38, LX1 - 38, LX1 - 16]) {
    carveWindowNS(wx, 117, 12, 10, LZ1, true);
    carveWindowNS(wx, 117, 12, 10, LZ0, false);
  }

  // 9. Charter Brass Plaque on South Wall (west of central portal, bonded into masonry)
  g.box(MID - 25, FLOOR1_TOP + 14, D + 1, MID - 19, FLOOR1_TOP + 22, D + 2, pal.bronze(MID - 22, 18, D + 2));

  // 10. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  for (const bx of [A + 32, B - 32]) {
    g.box(bx - 6, FLOOR2_TOP + 36, D + 4, bx + 6, FLOOR2_TOP + 37, D + 5, pal.iron(bx, FLOOR2_TOP + 36, D + 4));
    g.box(bx - 5, FLOOR2_TOP + 36, D, bx - 5, FLOOR2_TOP + 37, D + 4, pal.iron(bx - 5, FLOOR2_TOP + 36, D + 2));
    g.box(bx + 5, FLOOR2_TOP + 36, D, bx + 5, FLOOR2_TOP + 37, D + 4, pal.iron(bx + 5, FLOOR2_TOP + 36, D + 2));

    g.box(bx - 6, FLOOR2_TOP + 36, C - 5, bx + 6, FLOOR2_TOP + 37, C - 4, pal.iron(bx, FLOOR2_TOP + 36, C - 4));
    g.box(bx - 5, FLOOR2_TOP + 36, C - 4, bx - 5, FLOOR2_TOP + 37, C, pal.iron(bx - 5, FLOOR2_TOP + 36, C - 2));
    g.box(bx + 5, FLOOR2_TOP + 36, C - 4, bx + 5, FLOOR2_TOP + 37, C, pal.iron(bx + 5, FLOOR2_TOP + 36, C - 2));
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static masonry/brackets -> zero detached cells)
  // Kinetic 1: Independent detachable/movable hanging Guild Signboard (`arcade_market_guild_sign`)
  const sgx = MID + 20;
  const sgy = FLOOR1_TOP + 34;
  // Static iron bracket arm protruding from South pier to z = D + 11
  g.box(sgx - 1, sgy, D + 1, sgx + 1, sgy + 1, D + 11, pal.iron(sgx, sgy, D + 6));
  g.box(sgx - 1, sgy - 4, D + 1, sgx + 1, sgy, D + 3, pal.iron(sgx, sgy - 2, D + 2));
  // Movable iron hanging rings & carved oak-and-bronze guild signboard (touches bracket at sgy -> zero detached cells)
  g.box(sgx, sgy - 2, D + 5, sgx, sgy, D + 5, pal.iron(sgx, sgy - 1, D + 5), SIGN_NODE);
  g.box(sgx, sgy - 2, D + 10, sgx, sgy, D + 10, pal.iron(sgx, sgy - 1, D + 10), SIGN_NODE);
  g.box(sgx - 1, sgy - 10, D + 4, sgx + 1, sgy - 3, D + 11, pal.oak(sgx, sgy - 6, D + 8), SIGN_NODE);
  g.box(sgx - 1, sgy - 8, D + 5, sgx + 1, sgy - 5, D + 10, pal.bronze(sgx, sgy - 6, D + 8), SIGN_NODE);

  // Kinetic 2: Market Opening Trade Bell (`arcade_market_trade_bell`) suspended inside South belfry arch
  // Static iron crossbar spanning belfry arch at y = PLATE + 15
  g.box(MID - 8, PLATE + 15, D + 1, MID + 8, PLATE + 16, D + 2, pal.iron(MID, PLATE + 15, D + 1));
  // Movable cast-bronze trade bell hanging directly from crossbar (touches y = PLATE + 15 -> zero detached cells)
  g.box(MID - 1, PLATE + 12, D + 1, MID + 1, PLATE + 15, D + 2, pal.iron(MID, PLATE + 14, D + 1), BELL_NODE);
  g.box(MID - 3, PLATE + 8, D, MID + 3, PLATE + 11, D + 3, pal.bronze(MID, PLATE + 10, D + 1), BELL_NODE);
  g.box(MID - 4, PLATE + 6, D - 1, MID + 4, PLATE + 7, D + 4, pal.bronze(MID, PLATE + 6, D + 1), BELL_NODE);

  // Kinetic 3: Clerestory Crown Weathervane Finial (`arcade_market_crown_vane`) atop lantern ridge
  // Static iron spire mast rising from copper ridge at y = 145..148
  g.box(MID, 144, MID_Z, MID, 148, MID_Z, pal.iron(MID, 146, MID_Z));
  // Movable gilded compass arrow & crescent vane seated on mast at y = 148..153 (touches mast -> zero detached cells)
  g.box(MID, 148, MID_Z, MID, 153, MID_Z, pal.bronze(MID, 150, MID_Z), VANE_NODE);
  g.box(MID - 6, 150, MID_Z, MID + 6, 151, MID_Z, pal.bronze(MID, 150, MID_Z), VANE_NODE);
  g.box(MID + 5, 149, MID_Z, MID + 7, 152, MID_Z, pal.bronze(MID + 6, 150, MID_Z), VANE_NODE);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    limestone: makeStone(0xc9beaa, 0xddd4c3),
    plinth: makeStone(0x6e6a63, 0x847f77),
    quoin: makeStone(0xb2a58e, 0xc7bba4),
    oak: makeTimber(0x69462d),
    plank: makeTimber(0x8a6544),
    terracotta: makeTile(0xa94d36),
    iron: makeMetal(0x3b4047),
    bronze: makeMetal(0xc48b3b),
  };

  const glassPanes = [];
  buildArcadeMarket(g, pal, glassPanes);

  // 4 Merchant Guild Heraldic Banners hung directly beneath real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 32), toLocalY(FLOOR2_TOP + 23), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 32), toLocalY(FLOOR2_TOP + 23), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 32), toLocalY(FLOOR2_TOP + 23), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x26416b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 32), toLocalY(FLOOR2_TOP + 23), toLocalZ(C - 4.5)]),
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
