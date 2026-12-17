/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_tavern_t3.js
 * Phase 3 Wave P3B15 Seat 4 Dedicated Architecture Module:
 * `c7_town_tavern_t3` (Golden Wheat-Sheaf Grand Tavern T3 / 黄金麦穗大酒馆)
 *
 * Signature Tier-3 Three-Story Banquet Inn & Tavern Architecture:
 *  1. Preserves the cut-bluestone ground masonry plinth with stepped corner buttresses,
 *     jettied cream-plaster and dark-oak half-timber 2F/3F upper stories, projecting South
 *     and East 2F banquet gallery balconies, terracotta and slate-trimmed pitched gable roof
 *     with dormers and central glowing lantern cupola, gilded wheat-sheaf tavern signboard,
 *     West projecting roasting hearth with true vertical unobstructed through-flue, West
 *     ale-cask brewing yard, and dry-carved stone horse watering trough (`waterLayout` v2,
 *     zero baked water voxels).
 *  2. Fixes `levels_disconnected`: carves unobstructed South main portal, West brewing-yard
 *     side door, and 2F South balcony doorway via `g.clearBox` (zero glass in passage), and
 *     builds continuous walkable oak staircases linking 1F Taproom (`+0.16m`) -> 2F Banquet
 *     Gallery (`+3.28m`) -> 3F Artisan Lodging Suites (`+6.40m`) with flush stairwell top
 *     edges and >= 2.0m headroom throughout.
 *  3. Nocturnal warm amber window glow, hearth embers, signboard and cupola lanterns
 *     (`emissive_lamp`), 16 shuttered `glassPanes`, 6 crimson-gold banners and canopies
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, and full top-level
 *     static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_tavern_t3';

const VS = 0.08;
const W = 192;
const H = 160;
const D = 144;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main 3-story tavern footprint
const A = 28;
const B = 164;
const C = 24;
const D_WALL = 106;
const MID_X = 96;
const MID_Z = 65;

const FLOOR1 = 2; // +0.16m flagged taproom banquet floor
const FLOOR2 = 41; // +3.28m 2F banquet gallery floor
const FLOOR3 = 80; // +6.40m 3F artisan lodging suites floor
const PLATE = 114; // +9.12m roof eave plate
const RIDGE_Y = 144; // +11.52m grand roof ridge
const CHIMNEY_TOP = 156; // +12.48m brick hearth chimney crown

// West projecting roasting hearth flue (true unobstructed vertical smoke bore)
const FLUE = Object.freeze({ x0: 21, x1: 24, z0: 63, z1: 67, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);
const FLOOR3_M = toLocalY(FLOOR3);

const FRONT_DOOR_NODE = 'tavern_front_oak_door';
const SIGNBOARD_NODE = 'tavern_wheat_signboard';
const WEATHERVANE_NODE = 'tavern_cupola_weathervane';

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
  floor3Top: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'tavern_t3_front_horse_trough',
      kind: 'horse_watering_trough',
      dryCarved: true,
      floorY: toLocalY(5),
      rimY: toLocalY(9),
      waterLevelY: toLocalY(8),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(130), y: toLocalY(5), z: toLocalZ(116) }),
        max: Object.freeze({ x: toLocalX(152), y: toLocalY(9), z: toLocalZ(122) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'tavern_t3_west_roasting_hearth',
  roomId: 'grand_taproom_banquet_hall_1f',
  positionMeters: Object.freeze([toLocalX(27), toLocalY(6), toLocalZ(MID_Z)]),
  flueExitMeters: Object.freeze([toLocalX(23), toLocalY(FLUE.topY), toLocalZ(MID_Z)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 715,
  name: '黄金麦穗大酒馆',
  nameEn: 'Golden Wheat-Sheaf Grand Tavern',
  lore: '精工条石底座托起悬挑半木三层回廊酒楼，红陶瓦斜坡顶配暖光天窗亭与镀金麦穗招牌，设西侧酿酒院与饮马石槽，贯通三层橡木阶连接大堂酒肆、二层宴会回廊与三层名匠旅宿套间。',
  category: 'complex',
  domain: 'settlement_layouts',
  baseClass: 'ArchitecturalComplexBase',
  buildingRole: 'territory_tavern_t3',
  massingTopology: 'three_story_half_timber_tavern',
  defaultConditionGrade: 'prosperous_civic',
  stories: 3,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(29 * VS).toFixed(4),
  doorClearHeightM: +(32 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  tags: Object.freeze([
    'territory_kit',
    'town_tavern',
    'tier_3',
    'banquet_hall',
    'p3b',
  ]),
  kit: Object.freeze({
    upgradeLineId: 'town_tavern',
    tier: 3,
    maxTier: 3,
    prerequisiteId: 'c7_town_tavern_t2',
    buildCostGp: 780,
    timberUnits: 88,
    stoneUnits: 105,
    ironUnits: 32,
    residentBeds: 14,
    jobSlots: 8,
    jobRoleTag: 'innkeeper',
    defenseRating: 30,
  }),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 3,
  floors: 3,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((FLOOR3 - FLOOR2) * VS).toFixed(4),
    +((PLATE - FLOOR3) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(29 * VS).toFixed(4),
    height: +(32 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 29,
    heightCells: 32,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_tavern_grand_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 29,
      heightCells: 32,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_brewing_yard_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 88,
      widthCells: 17,
      heightCells: 29,
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'south_2f_balcony_door',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR2,
      cellZ: D_WALL,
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
      id: 'east_l_oak_stair_1f_to_2f',
      fromRoom: 'grand_taproom_banquet_hall_1f',
      toRoom: 'banquet_gallery_hall_2f',
      clearWidthM: +(13 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_straight_oak_stair_2f_to_3f',
      fromRoom: 'banquet_gallery_hall_2f',
      toRoom: 'artisan_lodging_suites_3f',
      clearWidthM: +(13 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'tavern_west_roasting_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(23), y: toLocalY(6), z: toLocalZ(MID_Z) }),
    outlet: Object.freeze({ x: toLocalX(23), y: toLocalY(FLUE.topY), z: toLocalZ(MID_Z) }),
  }),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_taproom_banquet_hall_1f',
      name: '一层大堂烤炉酒肆与宴会厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'banquet_gallery_hall_2f',
      name: '二层回廊宴会与雅座厅',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR3_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'artisan_lodging_suites_3f',
      name: '三层名匠旅宿套间层',
      floor: 3,
      floorY: FLOOR3_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR3_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'tavern_front_oak_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(82), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'tavern_wheat_signboard',
    node: SIGNBOARD_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(120), toLocalY(39), toLocalZ(D_WALL + 8)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'tavern_cupola_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(154), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_tavern_t3',
  stories: 3,
  floors: 3,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_tavern_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(96) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_signboard_lantern',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(112) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(111) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(116) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_west_roasting_hearth',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_taproom_ale_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(42) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(50) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cellar_keg_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(20), y: FLOOR1_M, z: toLocalZ(92) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(24), y: FLOOR1_M, z: toLocalZ(98) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(20), y: FLOOR1_M, z: toLocalZ(92) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(24), y: FLOOR1_M, z: toLocalZ(98) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_tavern_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_tavern_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tavern_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_signboard_lantern',
      at: Object.freeze([toLocalX(120), toLocalY(34), toLocalZ(D_WALL + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'west_roasting_hearth',
      kind: 'fuel',
      socket: 'sock_west_roasting_hearth',
      accepts: Object.freeze(['firewood', 'oak_log', 'coal']),
      slots: 6,
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR1 + 6), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'taproom_ale_counter',
      kind: 'counter',
      socket: 'sock_taproom_ale_counter',
      at: Object.freeze([toLocalX(84), toLocalY(FLOOR1 + 13), toLocalZ(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_keg_storage',
      kind: 'storage',
      socket: 'sock_cellar_keg_storage',
      accepts: Object.freeze(['ale_keg', 'grain_sack', 'wine_cask']),
      slots: 16,
      at: Object.freeze([toLocalX(18), toLocalY(FLOOR1 + 8), toLocalZ(88)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Tier-3 Golden Wheat-Sheaf Grand Tavern Palette
const PAL = Object.freeze({
  plinthA: 0x58606b,
  plinthB: 0x454c54,
  plinthTrim: 0x7b8491,
  cobbleA: 0x6b7078,
  cobbleB: 0x565b63,
  wallPrimary: 0xe3dac8,
  wallSecondary: 0xc4baa6,
  timberDark: 0x473120,
  timberLight: 0x6e4f35,
  plankWood: 0x8f6642,
  roofMain: 0x8f4332,
  roofAlt: 0x733325,
  roofSlate: 0x435361,
  chimneyBrick: 0x8a4738,
  chimneyBrickAlt: 0x6e372b,
  shutterBlue: 0x355369,
  bannerCrimson: 0x9c2f36,
  bannerGold: 0xe8c468,
  metalIron: 0x353b45,
  metalBronze: 0xc99c47,
  goldWheat: 0xf0c243,
  windowGlow: 0xffcc70,
  hearthGlow: 0xff6624,
  quiltBlue: 0x3a5d75,
  quiltCrimson: 0x99353c,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function bluestoneMasonry(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.plinthA;
  if (h === 1) return PAL.plinthB;
  return PAL.plinthTrim;
}

function terracottaRoof(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
}

function cobblePlinth(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.cobbleA : PAL.cobbleB;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankWood : shadeColorHex(PAL.plankWood, 0.92);
}

/**
 * 1. Continuous Grounded Cut-Bluestone Plinth, Front Cobble Plaza, Horse Trough & Brewing Yard.
 */
function buildFoundationAndYard(g) {
  // Main tavern + East balcony footing + South cobble plaza (`gy = 0..2`)
  g.box(A - 3, 0, C - 3, B + 12, 1, D_WALL + 22, PAL.plinthB);
  g.box(A - 3, 2, C - 3, B + 12, 2, D_WALL + 22, cobblePlinth);

  // West brewing yard plinth (`x = 10..A`, `z = 36..106`)
  g.box(10, 0, 36, A, 1, D_WALL + 2, PAL.plinthB);
  g.box(10, 2, 36, A, 2, D_WALL + 2, cobblePlinth);

  // Low bluestone wall enclosing West brewing yard with South open entry
  g.box(10, 3, 36, 12, 16, D_WALL, bluestoneMasonry);
  g.box(10, 3, 36, A, 16, 38, bluestoneMasonry);
  g.box(10, 17, 36, 12, 18, D_WALL, PAL.plinthTrim);
  g.box(10, 17, 36, A, 18, 38, PAL.plinthTrim);

  // Stacked oak ale casks in West brewing yard
  for (const [cx, cz] of [[15, 44], [15, 56], [15, 86], [15, 96]]) {
    g.box(cx, 3, cz, cx + 6, 10, cz + 6, PAL.timberLight);
    g.box(cx, 5, cz, cx + 6, 5, cz + 6, PAL.metalIron, MAT_METAL);
    g.box(cx, 8, cz, cx + 6, 8, cz + 6, PAL.metalIron, MAT_METAL);
  }

  // Front-East dry-carved stone horse watering trough (ZERO baked water voxels)
  g.box(128, 3, 114, 154, 9, 124, PAL.plinthA);
  g.clearBox(130, 5, 116, 152, 10, 122);
  // Forged-iron hitching rail beside horse trough
  g.box(130, 3, 126, 131, 14, 127, PAL.metalIron, MAT_METAL);
  g.box(151, 3, 126, 152, 14, 127, PAL.metalIron, MAT_METAL);
  g.box(130, 13, 126, 152, 14, 127, PAL.metalIron, MAT_METAL);
}

/**
 * 2. Three-Story Masonry + Jettied Half-Timber Shell, 2F Balconies & West Roasting Chimney.
 */
function buildThreeStoryShellAndChimney(g) {
  // 1F Cut-Bluestone Masonry Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, bluestoneMasonry);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, bluestoneMasonry);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, bluestoneMasonry);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, bluestoneMasonry);

  // Stepped corner bluestone buttresses (grounded cleanly at gy = 0)
  const corners = [
    [A - 2, C - 2, A + 3, C + 3],
    [B - 3, C - 2, B + 2, C + 3],
    [A - 2, D_WALL - 3, A + 3, D_WALL + 2],
    [B - 3, D_WALL - 3, B + 2, D_WALL + 2],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 0, z0, x1, 22, z1, PAL.plinthB);
    g.box(x0, 23, z0, x1, FLOOR2, z1, PAL.plinthTrim);
  }

  // 2F & 3F Cream Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.wallPrimary);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.wallPrimary);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.wallPrimary);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.wallPrimary);

  // Horizontal jettied timber belt courses at 2F (`y = 40..42`), 3F (`y = 79..81`), & eaves (`y = 112..114`)
  for (const [by, ov] of [[FLOOR2 - 1, 1], [FLOOR3 - 1, 2], [PLATE - 2, 2]]) {
    g.box(A - ov, by, C - ov, B + ov, by + 2, C + 1, PAL.timberDark);
    g.box(A - ov, by, D_WALL - 1, B + ov, by + 2, D_WALL + ov, PAL.timberDark);
    g.box(A - ov, by, C - ov, A + 1, by + 2, D_WALL + ov, PAL.timberDark);
    g.box(B - 1, by, C - ov, B + ov, by + 2, D_WALL + ov, PAL.timberDark);
  }

  // Vertical & diagonal half-timber stud framing on 2F & 3F exteriors
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.timberDark);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // 2F Projecting South Banquet Gallery Balcony (`x = 52..140`, `z = D_WALL + 1..D_WALL + 12`)
  g.box(52, FLOOR2 - 1, D_WALL + 1, 140, FLOOR2, D_WALL + 12, oakPlank);
  // Grounded oak support columns beneath South balcony down to plaza (`gy = 2`)
  for (const px of [54, 78, 114, 138]) {
    g.box(px, 3, D_WALL + 9, px + 2, FLOOR2 - 1, D_WALL + 11, PAL.timberDark);
  }
  // Carved oak balcony railing
  g.box(52, FLOOR2 + 1, D_WALL + 11, 140, FLOOR2 + 10, D_WALL + 12, PAL.timberLight);
  g.box(52, FLOOR2 + 1, D_WALL + 1, 53, FLOOR2 + 10, D_WALL + 12, PAL.timberLight);
  g.box(139, FLOOR2 + 1, D_WALL + 1, 140, FLOOR2 + 10, D_WALL + 12, PAL.timberLight);
  g.clearBox(55, FLOOR2 + 3, D_WALL + 11, 137, FLOOR2 + 8, D_WALL + 12);
  for (let bx = 58; bx <= 134; bx += 6) {
    g.box(bx, FLOOR2 + 1, D_WALL + 11, bx + 1, FLOOR2 + 10, D_WALL + 12, PAL.timberDark);
  }

  // 2F Projecting East Gallery Balcony (`x = B + 1..B + 10`, `z = 38..92`)
  g.box(B + 1, FLOOR2 - 1, 38, B + 10, FLOOR2, 92, oakPlank);
  for (const pz of [40, 65, 90]) {
    g.box(B + 8, 3, pz, B + 10, FLOOR2 - 1, pz + 2, PAL.timberDark);
  }
  g.box(B + 9, FLOOR2 + 1, 38, B + 10, FLOOR2 + 10, 92, PAL.timberLight);
  g.box(B + 1, FLOOR2 + 1, 38, B + 10, FLOOR2 + 10, 39, PAL.timberLight);
  g.box(B + 1, FLOOR2 + 1, 91, B + 10, FLOOR2 + 10, 92, PAL.timberLight);
  g.clearBox(B + 9, FLOOR2 + 3, 42, B + 10, FLOOR2 + 8, 88);
  for (let bz = 44; bz <= 86; bz += 6) {
    g.box(B + 9, FLOOR2 + 1, bz, B + 10, FLOOR2 + 10, bz + 1, PAL.timberDark);
  }

  // West Projecting Great Roasting Hearth & Brick Chimney Stack (`x = 18..28`, `z = 59..71`)
  g.box(18, 0, 59, 29, 44, 71, bluestoneMasonry);
  g.box(19, 45, 60, 28, 114, 70, PAL.chimneyBrick);
  g.box(19, 115, 60, 27, CHIMNEY_TOP, 70, PAL.chimneyBrickAlt);
  // Corbelled stone & iron chimney crown
  g.box(18, CHIMNEY_TOP - 2, 59, 28, CHIMNEY_TOP, 71, PAL.plinthTrim);
  g.box(18, CHIMNEY_TOP - 6, 59, 28, CHIMNEY_TOP - 5, 71, PAL.metalIron, MAT_METAL);
  // 1F Roasting Hearth Firebox opening inside West wall + TRUE vertical unobstructed flue
  g.clearBox(22, 3, 60, 33, 21, 70);
  g.clearBox(FLUE.x0, 14, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Timber hearth mantel & glowing roasting ember bed
  g.box(27, 22, 58, 33, 25, 72, PAL.timberDark);
  g.box(26, 3, 59, 34, 4, 71, PAL.plinthB);
  g.box(23, 4, 62, 27, 6, 68, PAL.timberDark);
  g.box(24, 6, 63, 27, 8, 67, PAL.hearthGlow, MAT_LAMP);
}

/**
 * 3. Terracotta & Slate-Trimmed Gable Roof, Twin South Dormers & Glowing Lantern Cupola.
 */
function buildRoofAndCupola(g) {
  // East & West half-timber gable triangles up to RIDGE_Y
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.wallSecondary);
      g.box(B - 3, y, z0, B, y, z1, PAL.wallSecondary);
    }
  }

  // Pitched terracotta gable roof planes with copper/slate trim overhang
  const overhangX = 4;
  const overhangZ = 4;
  const maxHalfSpan = MID_Z - C + overhangZ;
  for (let dz = 0; dz <= maxHalfSpan; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBottom = Math.max(PLATE - 3, yRoof);
    const zNorth = MID_Z - dz;
    const zSouth = MID_Z + dz;
    const isTrim = dz <= 1 || dz >= maxHalfSpan - 1;
    const matFn = isTrim ? PAL.roofSlate : terracottaRoof;
    if (zNorth >= C - overhangZ) {
      g.box(A - overhangX, yBottom, zNorth, B + overhangX, yBottom + 2, zNorth, matFn);
    }
    if (zSouth <= D_WALL + overhangZ) {
      g.box(A - overhangX, yBottom, zSouth, B + overhangX, yBottom + 2, zSouth, matFn);
    }
  }

  // Bronze ridge cresting along roof peak
  g.box(A - overhangX, RIDGE_Y + 1, MID_Z - 1, B + overhangX, RIDGE_Y + 3, MID_Z + 1, PAL.metalBronze, MAT_METAL);

  // Twin South roof dormers
  for (const dx of [64, 128]) {
    g.box(dx - 8, 92, D_WALL - 2, dx - 6, 114, D_WALL + 2, PAL.timberDark);
    g.box(dx + 6, 92, D_WALL - 2, dx + 8, 114, D_WALL + 2, PAL.timberDark);
    g.box(dx - 9, 113, D_WALL - 3, dx + 9, 116, D_WALL + 3, PAL.roofSlate);
    g.box(dx - 6, 117, D_WALL - 2, dx + 6, 119, D_WALL + 3, PAL.roofMain);
    g.box(dx - 3, 120, D_WALL - 1, dx + 3, 121, D_WALL + 3, PAL.metalBronze, MAT_METAL);
  }

  // Central bronze-and-slate roof lantern cupola emitting nocturnal amber beacon glow
  g.box(MID_X - 8, RIDGE_Y - 4, MID_Z - 6, MID_X + 8, RIDGE_Y + 3, MID_Z + 6, PAL.roofSlate);
  g.box(MID_X - 7, RIDGE_Y + 4, MID_Z - 5, MID_X - 6, RIDGE_Y + 10, MID_Z - 4, PAL.timberDark);
  g.box(MID_X + 6, RIDGE_Y + 4, MID_Z - 5, MID_X + 7, RIDGE_Y + 10, MID_Z - 4, PAL.timberDark);
  g.box(MID_X - 7, RIDGE_Y + 4, MID_Z + 4, MID_X - 6, RIDGE_Y + 10, MID_Z + 5, PAL.timberDark);
  g.box(MID_X + 6, RIDGE_Y + 4, MID_Z + 4, MID_X + 7, RIDGE_Y + 10, MID_Z + 5, PAL.timberDark);
  g.box(MID_X - 4, RIDGE_Y + 4, MID_Z - 3, MID_X + 4, RIDGE_Y + 9, MID_Z + 3, PAL.windowGlow, MAT_LAMP);
  g.box(MID_X - 8, RIDGE_Y + 10, MID_Z - 6, MID_X + 8, RIDGE_Y + 11, MID_Z + 6, PAL.metalBronze, MAT_METAL);
  g.box(MID_X - 5, RIDGE_Y + 12, MID_Z - 4, MID_X + 5, RIDGE_Y + 13, MID_Z + 4, PAL.roofSlate);
  g.box(MID_X - 2, RIDGE_Y + 14, MID_Z - 2, MID_X + 2, RIDGE_Y + 15, MID_Z + 2, PAL.metalBronze, MAT_METAL);

  // Re-clear chimney flue cleanly
  g.clearBox(FLUE.x0, 14, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 4. True Portals (`g.clearBox`), 2F & 3F Floors & Continuous Three-Story Oak Staircases.
 */
function buildFloorsPortalsAndStairs(g) {
  // 1F South Grand Tavern Portal (`x = 82..110`, `y = 3..34`, zero glass)
  g.clearBox(82, 3, D_WALL - 4, 110, 34, D_WALL + 4);
  g.box(80, 35, D_WALL - 3, 112, 38, D_WALL + 2, PAL.plinthTrim);
  g.box(80, 3, D_WALL - 3, 81, 34, D_WALL + 2, PAL.plinthTrim);
  g.box(111, 3, D_WALL - 3, 112, 34, D_WALL + 2, PAL.plinthTrim);

  // 1F West Brewing-Yard Side Door (`z = 80..96`, `y = 3..31`, zero glass)
  g.clearBox(A - 3, 3, 80, A + 5, 31, 96);
  g.box(A - 1, 32, 78, A + 3, 35, 98, PAL.timberDark);
  g.box(A - 1, 3, 78, A + 3, 31, 79, PAL.plinthTrim);
  g.box(A - 1, 3, 97, A + 3, 31, 98, PAL.plinthTrim);

  // 2F South Banquet Balcony Doorway (`x = 86..106`, `y = 42..70`, zero glass)
  g.clearBox(86, FLOOR2 + 1, D_WALL - 4, 106, FLOOR2 + 29, D_WALL + 4);
  g.box(84, FLOOR2 + 30, D_WALL - 3, 108, FLOOR2 + 32, D_WALL + 1, PAL.timberDark);

  // 2F Banquet Gallery Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);
  for (let jz = C + 12; jz <= D_WALL - 12; jz += 16) {
    g.box(A + 4, FLOOR2 - 3, jz, B - 4, FLOOR2 - 2, jz + 1, PAL.timberDark);
  }

  // 3F Artisan Lodging Suites Floor Slab (`gy = 79..80`, `floor3Top = 80`)
  g.box(A + 4, FLOOR3 - 1, C + 4, B - 4, FLOOR3, D_WALL - 4, oakPlank);
  for (let jz = C + 12; jz <= D_WALL - 12; jz += 16) {
    g.box(A + 4, FLOOR3 - 3, jz, B - 4, FLOOR3 - 2, jz + 1, PAL.timberDark);
  }

  // --- STAIR 1 (1F y = 2 -> 2F y = 41): East Two-Flight L-Shaped Oak Stair ---
  // Carve 2F stairwell opening flush with Flight 1B top step (`x = 106..107`)
  g.clearBox(144, FLOOR2 - 3, 43, 160, FLOOR2 + 33, 97);
  g.clearBox(108, FLOOR2 - 3, 43, 144, FLOOR2 + 33, 56);

  // Flight 1A: climbing North along East interior wall (`x = 147..159`, 13 voxels = 1.04m wide)
  for (let i = 0; i < 20; i++) {
    const topY = 3 + i;
    const z1 = 96 - i * 2;
    const z0 = z1 - 1;
    g.box(147, Math.max(3, topY - 2), z0, 159, topY, z1, PAL.plankWood);
  }
  g.box(147, 3, 57, 148, 21, 96, PAL.timberDark);
  g.box(158, 3, 57, 159, 21, 96, PAL.timberDark);

  // Mid-landing 1 (`x = 144..159`, `z = 43..56`, `topY = 22`)
  g.box(144, 20, 43, 159, 22, 56, oakPlank);
  g.box(144, 3, 43, 146, 21, 45, PAL.timberDark);
  g.box(144, 3, 54, 146, 21, 56, PAL.timberDark);
  g.box(157, 3, 43, 159, 21, 45, PAL.timberDark);

  // Flight 1B: turning West along `z = 43..55` (`x = 143` down to `x = 106`, flush with 2F slab `x <= 105`)
  for (let j = 0; j < 19; j++) {
    const topY = 23 + j;
    const x1 = 143 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, topY - 2, 43, x1, topY, 55, PAL.plankWood);
  }
  g.box(124, 3, 43, 126, 31, 45, PAL.timberDark);
  g.box(124, 3, 53, 126, 31, 55, PAL.timberDark);
  g.box(106, 3, 43, 108, 40, 45, PAL.timberDark);
  g.box(106, 3, 53, 108, 40, 55, PAL.timberDark);

  // 2F stairwell guardrails (leaving top exit `x = 105, z = 43..55` open)
  g.box(143, FLOOR2 + 1, 56, 144, FLOOR2 + 10, 97, PAL.timberLight);
  g.box(107, FLOOR2 + 1, 56, 143, FLOOR2 + 10, 57, PAL.timberLight);
  g.box(107, FLOOR2 + 1, 42, 159, FLOOR2 + 10, 42, PAL.timberLight);

  // --- STAIR 2 (2F y = 41 -> 3F y = 80): North Straight Grand Oak Stair ---
  // Carve 3F stairwell opening flush with top step (`x = 116..117`)
  g.clearBox(38, FLOOR3 - 3, 29, 115, FLOOR3 + 32, 42);

  // 39 steps climbing East along `z = 29..41` (13 voxels = 1.04m wide), `x = 40..117`, `topY = 42..80`
  for (let k = 0; k < 39; k++) {
    const topY = FLOOR2 + 1 + k;
    const x0 = 40 + k * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(FLOOR2 + 1, topY - 2), 29, x1, topY, 41, PAL.plankWood);
  }
  // Solid oak support piers beneath Stair 2 grounded onto 2F slab (`y = FLOOR2`)
  for (const [sx, sh] of [[60, 51], [80, 61], [100, 71], [116, 79]]) {
    g.box(sx, FLOOR2 + 1, 29, sx + 1, sh, 30, PAL.timberDark);
    g.box(sx, FLOOR2 + 1, 40, sx + 1, sh, 41, PAL.timberDark);
  }

  // 3F stairwell guardrail along South edge (`z = 42`, leaving East top exit `x = 118, z = 29..41` open)
  g.box(38, FLOOR3 + 1, 42, 116, FLOOR3 + 10, 43, PAL.timberLight);
  g.box(38, FLOOR3 + 1, 29, 39, FLOOR3 + 10, 42, PAL.timberLight);
}

/**
 * 5. Furnishings, Nocturnal Amber Glow, Shuttered Windows, Banners & Named Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw) {
  // 1F Taproom Bar Counter & Ale Kegs along North bay (`x = 64..108`, `z = 32..40`)
  g.box(64, 3, 36, 108, 14, 40, PAL.timberDark);
  g.box(63, 14, 35, 109, 15, 41, PAL.plankWood);
  for (const kx of [68, 80, 92, 102]) {
    g.box(kx, 3, 29, kx + 5, 11, 34, PAL.timberLight);
    g.box(kx, 5, 29, kx + 5, 5, 34, PAL.metalIron, MAT_METAL);
  }

  // 1F Twin Banquet Tables & Benches (clear of portal and stair entry)
  for (const [tx, tz] of [[54, 66], [104, 72]]) {
    g.box(tx, 3, tz, tx + 22, 10, tz + 10, PAL.timberLight);
    g.box(tx, 10, tz - 1, tx + 22, 11, tz + 11, PAL.plankWood);
    g.box(tx + 2, 3, tz - 5, tx + 20, 7, tz - 2, PAL.timberDark);
    g.box(tx + 2, 3, tz + 12, tx + 20, 7, tz + 15, PAL.timberDark);
  }

  // 2F Banquet Gallery Tables (`x = 50..74`, `z = 66..80`)
  g.box(50, FLOOR2 + 1, 68, 74, FLOOR2 + 10, 78, PAL.plankWood);
  g.box(114, FLOOR2 + 1, 68, 134, FLOOR2 + 10, 78, PAL.plankWood);

  // 3F Artisan Lodging Beds with Blue & Crimson Quilts (clear of stair exit `x = 118, z = 29..41`)
  const beds = [
    [42, 62, PAL.quiltCrimson],
    [42, 84, PAL.quiltBlue],
    [130, 62, PAL.quiltBlue],
    [130, 84, PAL.quiltCrimson],
  ];
  for (const [bx, bz, quilt] of beds) {
    g.box(bx, FLOOR3 + 1, bz, bx + 18, FLOOR3 + 6, bz + 12, PAL.timberDark);
    g.box(bx + 2, FLOOR3 + 6, bz + 1, bx + 17, FLOOR3 + 9, bz + 11, quilt);
    g.box(bx + 1, FLOOR3 + 6, bz + 2, bx + 5, FLOOR3 + 10, bz + 10, PAL.wallPrimary);
  }

  // Nocturnal warm forged-iron sconces (anchored into solid wall spans clear of windows)
  const sconces = [
    [78, 22, D_WALL + 1],
    [114, 22, D_WALL + 1],
    [82, FLOOR2 + 18, D_WALL + 1],
    [110, FLOOR2 + 18, D_WALL + 1],
    [96, 22, C + 4],
    [96, FLOOR2 + 18, C + 4],
    [96, FLOOR3 + 16, D_WALL - 4],
  ];
  for (const [lx, ly, lz] of sconces) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.metalIron, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered iron signboard bracket embedded in South masonry wall (`x = 119..121`, `z = D_WALL..D_WALL + 10`)
  g.box(119, 38, D_WALL - 1, 121, 40, D_WALL + 10, PAL.metalIron, MAT_METAL);
  g.box(119, 34, D_WALL, 121, 38, D_WALL + 2, PAL.metalIron, MAT_METAL);

  // Named Kinetic Submeshes baked as dedicated material buffers (grounded/connected cleanly)
  // 1. Open South Oak Tavern Door leaf parked inside west jamb
  g.box(80, 3, D_WALL - 14, 82, 33, D_WALL - 3, PAL.plankWood, FRONT_DOOR_NODE);
  // 2. Hanging Gilded Golden Wheat-Sheaf Signboard suspended from iron bracket (`y = 30..38`)
  g.box(119, 30, D_WALL + 4, 121, 38, D_WALL + 10, PAL.goldWheat, SIGNBOARD_NODE);
  // 3. Forged-iron Cupola Weathervane atop central lantern cupola (`y = 154..159`)
  g.box(MID_X, RIDGE_Y + 15, MID_Z, MID_X + 1, RIDGE_Y + 19, MID_Z + 1, PAL.metalBronze, WEATHERVANE_NODE);
  g.box(MID_X - 4, RIDGE_Y + 17, MID_Z, MID_X + 5, RIDGE_Y + 18, MID_Z + 1, PAL.metalBronze, WEATHERVANE_NODE);

  // Helper for shuttered glowing tavern windows (`glassPanes`)
  const addSouthNorthWindow = (cx, y0, y1, zWall, facingSign, addCanopy) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.plinthTrim);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    const sz = facingSign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.shutterBlue);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowGlow,
        emissive: 0.52,
      })
    );
    if (addCanopy) {
      g.box(cx - 7, y1 + 2, zWall, cx + 7, y1 + 3, zWall + 3, PAL.timberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 2.5), toLocalZ(zWall + 2.8)]),
          size: Object.freeze([+(14 * VS).toFixed(4), 0.56]),
          rotation: Object.freeze([-0.42, 0, 0]),
          pin: 'top',
          tint: PAL.bannerCrimson,
          amplitude: 0.06,
          frequency: 1.8,
          phase: 0.8,
        })
      );
    }
  };

  const addEastWestWindow = (xWall, y0, y1, cz, facingSign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.plinthTrim);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    const sx = facingSign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.shutterBlue);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowGlow,
        emissive: 0.48,
      })
    );
  };

  // South 1F windows with crimson tavern canopies
  addSouthNorthWindow(56, 16, 28, D_WALL - 1, 1, true);
  addSouthNorthWindow(136, 16, 28, D_WALL - 1, 1, true);

  // South 2F windows flanking balcony doorway
  addSouthNorthWindow(62, 54, 66, D_WALL - 1, 1, false);
  addSouthNorthWindow(130, 54, 66, D_WALL - 1, 1, false);

  // South 3F lodging suite dormer windows
  addSouthNorthWindow(64, 92, 104, D_WALL - 1, 1, false);
  addSouthNorthWindow(128, 92, 104, D_WALL - 1, 1, false);

  // North 1F, 2F, 3F windows
  addSouthNorthWindow(60, 16, 28, C + 1, -1, false);
  addSouthNorthWindow(132, 16, 28, C + 1, -1, false);
  addSouthNorthWindow(60, 54, 66, C + 1, -1, false);
  addSouthNorthWindow(132, 54, 66, C + 1, -1, false);
  addSouthNorthWindow(60, 92, 104, C + 1, -1, false);
  addSouthNorthWindow(132, 92, 104, C + 1, -1, false);

  // East 1F & 2F windows
  addEastWestWindow(B - 1, 16, 28, 52, 1);
  addEastWestWindow(B - 1, 54, 66, 78, 1);

  // West 2F & 3F windows (clear of chimney breast z = 59..71)
  addEastWestWindow(A + 1, 54, 66, 44, -1);
  addEastWestWindow(A + 1, 92, 104, 86, -1);

  // 4 Crimson-Gold Tavern Heraldic Banners hung from grounded 2F balcony beam arms
  for (const [bx, tint, phase] of [
    [66, PAL.bannerCrimson, 0.5],
    [82, PAL.bannerGold, 1.4],
    [110, PAL.bannerGold, 2.2],
    [126, PAL.bannerCrimson, 3.1],
  ]) {
    g.box(bx - 2, FLOOR2, D_WALL + 11, bx + 2, FLOOR2 + 1, D_WALL + 13, PAL.timberDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 0.5), toLocalZ(D_WALL + 13.2)]),
        size: Object.freeze([0.48, 1.18]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 2.0,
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
  const targets = new Set([FRONT_DOOR_NODE, SIGNBOARD_NODE, WEATHERVANE_NODE]);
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

  buildFoundationAndYard(g);
  buildThreeStoryShellAndChimney(g);
  buildRoofAndCupola(g);
  buildFloorsPortalsAndStairs(g);
  buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw);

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
  handle.waterLayout = WATER_LAYOUT_V2;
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
