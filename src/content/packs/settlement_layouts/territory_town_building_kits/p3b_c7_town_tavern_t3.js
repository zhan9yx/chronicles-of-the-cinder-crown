/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_tavern_t3.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade:
 * `c7_town_tavern_t3` (Golden Wheat-Sheaf Grand Tavern T3 / 黄金麦穗大酒馆)
 *
 * Signature Tier-3 Three-Story Banquet Inn & Tavern Architecture:
 *  1. Preserves the cut-bluestone ground masonry plinth with stepped corner buttresses
 *     (`steppedPier`), jettied cream-plaster and dark-oak half-timber 2F/3F upper stories,
 *     projecting South and East 2F banquet gallery balconies with timber knee braces,
 *     terracotta and slate-trimmed pitched gable roof with exposed eave rafters, twin dormers
 *     and central glowing lantern cupola, gilded wheat-sheaf tavern signboard, West projecting
 *     roasting hearth with true vertical unobstructed through-flue, West ale-cask brewing yard,
 *     and dry-carved stone horse watering trough (`waterLayout` v2, zero baked water voxels).
 *  2. Carves unobstructed South main portal (`archRing`), West brewing-yard side door
 *     (`archRing`), and 2F South balcony doorway (`archRing`) via `g.clearBox`, and builds
 *     continuous walkable oak staircases linking 1F Taproom -> 2F Banquet Gallery -> 3F Artisan
 *     Lodging Suites with flush stairwell top edges and >= 2.0m headroom throughout.
 *  3. Nocturnal warm amber window glow, hearth embers, signboard and cupola lanterns
 *     (`emissive_lamp`), 16 shuttered `glassPanes`, 6 crimson-gold banners and canopies
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, and full top-level
 *     static exports.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_tavern_t3';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 246;
const H = 205;
const D = 184;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main 3-story tavern footprint
const A = sc(28); // 36
const B = sc(164); // 210
const C = sc(24); // 31
const D_WALL = sc(106); // 136
const MID_X = sc(96); // 123
const MID_Z = sc(65); // 83

const FLOOR1 = 3; // +0.1875m flagged taproom banquet floor
const FLOOR2 = 52; // +3.25m 2F banquet gallery floor
const FLOOR3 = 102; // +6.375m 3F artisan lodging suites floor
const PLATE = 146; // +9.125m roof eave plate
const RIDGE_Y = 184; // +11.50m grand roof ridge
const CHIMNEY_TOP = 200; // +12.50m brick hearth chimney crown

// West projecting roasting hearth flue (true unobstructed vertical smoke bore)
const FLUE = Object.freeze({ x0: sc(21), x1: sc(24), z0: sc(63), z1: sc(67), topY: CHIMNEY_TOP + 2 });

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



const HEARTH_FACILITY = Object.freeze({
  id: 'tavern_t3_west_roasting_hearth',
  roomId: 'grand_taproom_banquet_hall_1f',
  positionMeters: Object.freeze([toLocalX(sc(27)), toLocalY(sc(6)), toLocalZ(MID_Z)]),
  flueExitMeters: Object.freeze([toLocalX(sc(23)), toLocalY(FLUE.topY), toLocalZ(MID_Z)]),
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
  doorClearWidthM: +(sc(29) * VS).toFixed(4),
  doorClearHeightM: +(sc(32) * VS).toFixed(4),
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
    width: +(sc(29) * VS).toFixed(4),
    height: +(sc(32) * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(29),
    heightCells: sc(32),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_tavern_grand_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: sc(29),
      heightCells: sc(32),
      clearWidthM: +(sc(29) * VS).toFixed(4),
      clearHeightM: +(sc(32) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_brewing_yard_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: sc(88),
      widthCells: sc(17),
      heightCells: sc(29),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(29) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'south_2f_balcony_door',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR2,
      cellZ: D_WALL,
      widthCells: sc(21),
      heightCells: sc(29),
      clearWidthM: +(sc(21) * VS).toFixed(4),
      clearHeightM: +(sc(29) * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_stair_1f_to_2f',
      fromRoom: 'grand_taproom_banquet_hall_1f',
      toRoom: 'banquet_gallery_hall_2f',
      clearWidthM: +(17 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_straight_oak_stair_2f_to_3f',
      fromRoom: 'banquet_gallery_hall_2f',
      toRoom: 'artisan_lodging_suites_3f',
      clearWidthM: +(17 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'tavern_west_roasting_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(sc(23)), y: toLocalY(sc(6)), z: toLocalZ(MID_Z) }),
    outlet: Object.freeze({ x: toLocalX(sc(23)), y: toLocalY(FLUE.topY), z: toLocalZ(MID_Z) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_taproom_banquet_hall_1f',
      name: '一层大堂烤炉酒肆与宴会厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'banquet_gallery_hall_2f',
      name: '二层回廊宴会与雅座厅',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR3_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'artisan_lodging_suites_3f',
      name: '三层名匠旅宿套间层',
      floor: 3,
      floorY: FLOOR3_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR3_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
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
    pivot: Object.freeze([toLocalX(sc(82)), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'tavern_wheat_signboard',
    node: SIGNBOARD_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sc(120)), toLocalY(sc(39)), toLocalZ(D_WALL + sc(8))]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'tavern_cupola_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + sc(10)), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(sc(96)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_signboard_lantern',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(sc(120)), y: FLOOR1_M, z: toLocalZ(sc(112)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(120)), y: FLOOR1_M, z: toLocalZ(sc(116)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(120)), y: FLOOR1_M, z: toLocalZ(sc(111)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(120)), y: FLOOR1_M, z: toLocalZ(sc(116)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_west_roasting_hearth',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(sc(36)), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_taproom_ale_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR1_M, z: toLocalZ(sc(42)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR1_M, z: toLocalZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR1_M, z: toLocalZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR1_M, z: toLocalZ(sc(50)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cellar_keg_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(20)), y: FLOOR1_M, z: toLocalZ(sc(92)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(24)), y: FLOOR1_M, z: toLocalZ(sc(98)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(20)), y: FLOOR1_M, z: toLocalZ(sc(92)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(24)), y: FLOOR1_M, z: toLocalZ(sc(98)) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(15)), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'tavern_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_signboard_lantern',
      at: Object.freeze([toLocalX(sc(120)), toLocalY(sc(34)), toLocalZ(D_WALL + sc(8))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'west_roasting_hearth',
      kind: 'fuel',
      socket: 'sock_west_roasting_hearth',
      accepts: Object.freeze(['firewood', 'oak_log', 'coal']),
      slots: 6,
      at: Object.freeze([toLocalX(sc(32)), toLocalY(FLOOR1 + sc(6)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'taproom_ale_counter',
      kind: 'counter',
      socket: 'sock_taproom_ale_counter',
      at: Object.freeze([toLocalX(sc(84)), toLocalY(FLOOR1 + sc(13)), toLocalZ(sc(38))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_keg_storage',
      kind: 'storage',
      socket: 'sock_cellar_keg_storage',
      accepts: Object.freeze(['ale_keg', 'grain_sack', 'wine_cask']),
      slots: 16,
      at: Object.freeze([toLocalX(sc(18)), toLocalY(FLOOR1 + sc(8)), toLocalZ(sc(88))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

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

function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function makeBrushes() {
  return {
    plinthB: qPaint(paint('ashlar', PAL.plinthB), 2),
    plinthA: qPaint(paint('ashlar', PAL.plinthA), 2),
    plinthTrim: paint('ashlar', PAL.plinthTrim),
    cobblePlinth: qPaint(paint('ashlar', PAL.cobbleA), 2),
    bluestoneMasonry: qPaint(paint('ashlar', PAL.plinthA), 2),
    wallPrimary: qPaint(paint('plaster', PAL.wallPrimary), 2),
    wallSecondary: qPaint(paint('plaster', PAL.wallSecondary), 2),
    timberDark: paint('timber', PAL.timberDark),
    timberLight: paint('timber', PAL.timberLight),
    oakPlank: qPaint(paint('timber', PAL.plankWood), 2),
    terracottaRoof: qPaint(paint('tile', PAL.roofMain), 2),
    roofSlate: paint('tile', PAL.roofSlate),
    chimneyBrick: paint('ashlar', PAL.chimneyBrick),
    chimneyBrickAlt: paint('ashlar', PAL.chimneyBrickAlt),
    shutterBlue: paint('timber', PAL.shutterBlue),
    metalIron: paint('metal', PAL.metalIron),
    metalBronze: paint('metal', PAL.metalBronze),
    goldWheat: paint('metal', PAL.goldWheat),
    quiltBlue: paint('silk', PAL.quiltBlue),
    quiltCrimson: paint('silk', PAL.quiltCrimson),
  };
}

/**
 * 1. Continuous Grounded Cut-Bluestone Plinth, Front Cobble Plaza, Horse Trough & Brewing Yard.
 */
function buildFoundationAndYard(g, B_MAT) {
  g.box(A - 4, 0, C - 4, B + sc(12), 1, D_WALL + sc(22), B_MAT.plinthB);
  g.box(A - 4, 2, C - 4, B + sc(12), FLOOR1, D_WALL + sc(22), B_MAT.cobblePlinth);

  // West brewing yard plinth
  const yardX0 = sc(10); // 13
  g.box(yardX0, 0, sc(36), A, 1, D_WALL + 3, B_MAT.plinthB);
  g.box(yardX0, 2, sc(36), A, FLOOR1, D_WALL + 3, B_MAT.cobblePlinth);

  // Low bluestone wall enclosing West brewing yard with South open entry
  g.box(yardX0, FLOOR1 + 1, sc(36), yardX0 + 3, sc(16), D_WALL, B_MAT.bluestoneMasonry);
  g.box(yardX0, FLOOR1 + 1, sc(36), A, sc(16), sc(38), B_MAT.bluestoneMasonry);
  g.box(yardX0, sc(17), sc(36), yardX0 + 3, sc(18) + 1, D_WALL, B_MAT.plinthTrim);
  g.box(yardX0, sc(17), sc(36), A, sc(18) + 1, sc(38), B_MAT.plinthTrim);

  // Stacked oak ale casks in West brewing yard
  for (const [cxRaw, czRaw] of [[15, 44], [15, 56], [15, 86], [15, 96]]) {
    const cx = sc(cxRaw);
    const cz = sc(czRaw);
    g.box(cx, FLOOR1 + 1, cz, cx + 8, sc(10), cz + 8, B_MAT.timberLight);
    g.box(cx, sc(5), cz, cx + 8, sc(5) + 1, cz + 8, B_MAT.metalIron, MAT_METAL);
    g.box(cx, sc(8), cz, cx + 8, sc(8) + 1, cz + 8, B_MAT.metalIron, MAT_METAL);
  }

  // Front-East dry-carved stone horse watering trough (ZERO baked water voxels)
  g.box(sc(128), FLOOR1 + 1, sc(114), sc(154), sc(9), sc(124), B_MAT.plinthA);
  g.clearBox(sc(130), sc(5), sc(116), sc(152), sc(10), sc(122));
  g.box(sc(128), sc(9), sc(114), sc(154), sc(9), sc(115), B_MAT.plinthTrim);
  g.box(sc(128), sc(9), sc(123), sc(154), sc(9), sc(124), B_MAT.plinthTrim);
  // Forged-iron hitching rail beside horse trough
  g.box(sc(130), FLOOR1 + 1, sc(126), sc(131), sc(14), sc(127), B_MAT.metalIron, MAT_METAL);
  g.box(sc(151), FLOOR1 + 1, sc(126), sc(152), sc(14), sc(127), B_MAT.metalIron, MAT_METAL);
  g.box(sc(130), sc(13), sc(126), sc(152), sc(14), sc(127), B_MAT.metalIron, MAT_METAL);
}

/**
 * 2. Three-Story Masonry + Jettied Half-Timber Shell, 2F Balconies & West Roasting Chimney.
 */
function buildThreeStoryShellAndChimney(g, B_MAT) {
  const WT = 4;
  // 1F Cut-Bluestone Masonry Walls
  g.box(A, FLOOR1 + 1, C, B, FLOOR2, C + WT, B_MAT.bluestoneMasonry);
  g.box(A, FLOOR1 + 1, D_WALL - WT, B, FLOOR2, D_WALL, B_MAT.bluestoneMasonry);
  g.box(A, FLOOR1 + 1, C, A + WT, FLOOR2, D_WALL, B_MAT.bluestoneMasonry);
  g.box(B - WT, FLOOR1 + 1, C, B, FLOOR2, D_WALL, B_MAT.bluestoneMasonry);

  // ArchitecturalRelief: Stepped corner bluestone buttresses (grounded cleanly at gy = 0)
  const frontWall = wallFrame(g, 'front', D_WALL);
  const backWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  for (const ux of [A + 3, B - 3]) {
    steppedPier(frontWall, { center: ux, base: 0, spring: FLOOR2, half: 3, stone: B_MAT.plinthB, trim: B_MAT.plinthTrim });
    steppedPier(backWall, { center: ux, base: 0, spring: FLOOR2, half: 3, stone: B_MAT.plinthB, trim: B_MAT.plinthTrim });
  }
  for (const uz of [C + 3, D_WALL - 3]) {
    steppedPier(leftWall, { center: uz, base: 0, spring: FLOOR2, half: 3, stone: B_MAT.plinthB, trim: B_MAT.plinthTrim });
    steppedPier(rightWall, { center: uz, base: 0, spring: FLOOR2, half: 3, stone: B_MAT.plinthB, trim: B_MAT.plinthTrim });
  }

  // 2F & 3F Cream Plaster & Dark-Oak Half-Timber Walls
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, B_MAT.wallPrimary);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, B_MAT.wallPrimary);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, B_MAT.wallPrimary);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, B_MAT.wallPrimary);

  // Horizontal jettied timber belt courses at 2F, 3F, & eaves
  for (const [by, ov] of [[FLOOR2 - 1, 2], [FLOOR3 - 1, 3], [PLATE - 3, 3]]) {
    g.box(A - ov, by, C - ov, B + ov, by + 3, C + 1, B_MAT.timberDark);
    g.box(A - ov, by, D_WALL - 1, B + ov, by + 3, D_WALL + ov, B_MAT.timberDark);
    g.box(A - ov, by, C - ov, A + 1, by + 3, D_WALL + ov, B_MAT.timberDark);
    g.box(B - 1, by, C - ov, B + ov, by + 3, D_WALL + ov, B_MAT.timberDark);
  }

  // Vertical half-timber stud framing on 2F & 3F exteriors
  for (let tx = A + sc(16); tx <= B - sc(16); tx += sc(16)) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 3, PLATE, D_WALL + 2, B_MAT.timberDark);
    g.box(tx, FLOOR2 + 1, C - 2, tx + 3, PLATE, C + 1, B_MAT.timberDark);
  }
  for (let tz = C + sc(16); tz <= D_WALL - sc(16); tz += sc(16)) {
    g.box(A - 2, FLOOR2 + 1, tz, A + 1, PLATE, tz + 3, B_MAT.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 2, PLATE, tz + 3, B_MAT.timberDark);
  }

  // 2F Projecting South Banquet Gallery Balcony
  const sbX0 = sc(52);
  const sbX1 = sc(140);
  const sbZ1 = D_WALL + sc(12);
  g.box(sbX0, FLOOR2 - 2, D_WALL + 1, sbX1, FLOOR2, sbZ1, B_MAT.oakPlank);
  for (const pxRaw of [54, 78, 114, 138]) {
    const px = sc(pxRaw);
    g.box(px, FLOOR1 + 1, sbZ1 - 3, px + 3, FLOOR2 - 2, sbZ1 - 1, B_MAT.timberDark);
    g.box(px - 1, FLOOR1 + 1, sbZ1 - 4, px + 4, FLOOR1 + 5, sbZ1, B_MAT.plinthTrim);
    // Knee braces supporting balcony
    for (let k = 0; k < 5; k += 1) {
      g.box(px, FLOOR2 - 7 + k, sbZ1 - 4 - k, px + 3, FLOOR2 - 6 + k, sbZ1 - 3 - k, B_MAT.timberDark);
    }
  }
  // Carved oak balcony railing
  g.box(sbX0, FLOOR2 + 1, sbZ1 - 1, sbX1, FLOOR2 + 13, sbZ1, B_MAT.timberLight);
  g.box(sbX0, FLOOR2 + 1, D_WALL + 1, sbX0 + 1, FLOOR2 + 13, sbZ1, B_MAT.timberLight);
  g.box(sbX1 - 1, FLOOR2 + 1, D_WALL + 1, sbX1, FLOOR2 + 13, sbZ1, B_MAT.timberLight);
  g.clearBox(sbX0 + 4, FLOOR2 + 4, sbZ1 - 1, sbX1 - 4, FLOOR2 + 10, sbZ1);
  for (let bx = sbX0 + 8; bx <= sbX1 - 8; bx += 8) {
    g.box(bx, FLOOR2 + 1, sbZ1 - 1, bx + 1, FLOOR2 + 13, sbZ1, B_MAT.timberDark);
  }

  // 2F Projecting East Gallery Balcony
  const ebX1 = B + sc(10);
  const ebZ0 = sc(38);
  const ebZ1 = sc(92);
  g.box(B + 1, FLOOR2 - 2, ebZ0, ebX1, FLOOR2, ebZ1, B_MAT.oakPlank);
  for (const pzRaw of [40, 65, 90]) {
    const pz = sc(pzRaw);
    g.box(ebX1 - 3, FLOOR1 + 1, pz, ebX1 - 1, FLOOR2 - 2, pz + 3, B_MAT.timberDark);
    g.box(ebX1 - 4, FLOOR1 + 1, pz - 1, ebX1, FLOOR1 + 5, pz + 4, B_MAT.plinthTrim);
  }
  g.box(ebX1 - 1, FLOOR2 + 1, ebZ0, ebX1, FLOOR2 + 13, ebZ1, B_MAT.timberLight);
  g.box(B + 1, FLOOR2 + 1, ebZ0, ebX1, FLOOR2 + 13, ebZ0 + 1, B_MAT.timberLight);
  g.box(B + 1, FLOOR2 + 1, ebZ1 - 1, ebX1, FLOOR2 + 13, ebZ1, B_MAT.timberLight);
  g.clearBox(ebX1 - 1, FLOOR2 + 4, ebZ0 + 5, ebX1, FLOOR2 + 10, ebZ1 - 5);
  for (let bz = ebZ0 + 8; bz <= ebZ1 - 8; bz += 8) {
    g.box(ebX1 - 1, FLOOR2 + 1, bz, ebX1, FLOOR2 + 13, bz + 1, B_MAT.timberDark);
  }

  // West Projecting Great Roasting Hearth & Brick Chimney Stack
  g.box(sc(18), 0, sc(59), sc(29), sc(44), sc(71), B_MAT.bluestoneMasonry);
  g.box(sc(19), sc(45), sc(60), sc(28), PLATE, sc(70), B_MAT.chimneyBrick);
  g.box(sc(19), PLATE + 1, sc(60), sc(27), CHIMNEY_TOP, sc(70), B_MAT.chimneyBrickAlt);
  // Corbelled stone & iron chimney crown
  g.box(sc(18) - 1, CHIMNEY_TOP - 3, sc(59) - 1, sc(28) + 1, CHIMNEY_TOP, sc(71) + 1, B_MAT.plinthTrim);
  g.box(sc(18), CHIMNEY_TOP - 8, sc(59), sc(28), CHIMNEY_TOP - 6, sc(71), B_MAT.metalIron, MAT_METAL);
  // 1F Roasting Hearth Firebox opening inside West wall + TRUE vertical unobstructed flue
  g.clearBox(sc(22), FLOOR1 + 1, sc(60), sc(33), sc(21), sc(70));
  g.clearBox(FLUE.x0, sc(14), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Timber hearth mantel & glowing roasting ember bed
  g.box(sc(27), sc(22), sc(58), sc(33), sc(25), sc(72), B_MAT.timberDark);
  g.box(sc(26), FLOOR1 + 1, sc(59), sc(34), FLOOR1 + 2, sc(71), B_MAT.plinthB);
  g.box(sc(23), FLOOR1 + 2, sc(62), sc(27), sc(6), sc(68), B_MAT.timberDark);
  g.box(sc(24), sc(6), sc(63), sc(27), sc(8), sc(67), PAL.hearthGlow, MAT_LAMP);
}

/**
 * 3. Terracotta & Slate-Trimmed Gable Roof, Twin South Dormers & Glowing Lantern Cupola.
 */
function buildRoofAndCupola(g, B_MAT) {
  const WT = 4;
  // East & West half-timber gable triangles up to RIDGE_Y
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + WT, y, z1, B_MAT.wallSecondary);
      g.box(B - WT, y, z0, B, y, z1, B_MAT.wallSecondary);
    }
  }

  // Pitched terracotta gable roof planes with copper/slate trim overhang
  const overhangX = 5;
  const overhangZ = 5;
  const maxHalfSpan = MID_Z - C + overhangZ;
  for (let dz = 0; dz <= maxHalfSpan; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBottom = Math.max(PLATE - 4, yRoof);
    const zNorth = MID_Z - dz;
    const zSouth = MID_Z + dz;
    const isTrim = dz <= 1 || dz >= maxHalfSpan - 2;
    const matFn = isTrim ? B_MAT.roofSlate : B_MAT.terracottaRoof;
    if (zNorth >= C - overhangZ) {
      g.box(A - overhangX, yBottom, zNorth, B + overhangX, yBottom + 3, zNorth, matFn);
    }
    if (zSouth <= D_WALL + overhangZ) {
      g.box(A - overhangX, yBottom, zSouth, B + overhangX, yBottom + 3, zSouth, matFn);
    }
  }

  // Exposed dark-oak eave rafters under North & South roof overhangs
  for (let rx = A - 4; rx <= B + 4; rx += 8) {
    g.box(rx, PLATE - 5, C - overhangZ + 1, rx + 1, PLATE - 4, C, B_MAT.timberDark);
    g.box(rx, PLATE - 5, D_WALL, rx + 1, PLATE - 4, D_WALL + overhangZ - 1, B_MAT.timberDark);
  }

  // Bronze ridge cresting along roof peak
  g.box(A - overhangX, RIDGE_Y + 2, MID_Z - 1, B + overhangX, RIDGE_Y + 4, MID_Z + 1, B_MAT.metalBronze, MAT_METAL);

  // Twin South roof dormers
  for (const dxRaw of [64, 128]) {
    const dx = sc(dxRaw);
    g.box(dx - 10, sc(92), D_WALL - 2, dx - 8, PLATE, D_WALL + 3, B_MAT.timberDark);
    g.box(dx + 8, sc(92), D_WALL - 2, dx + 10, PLATE, D_WALL + 3, B_MAT.timberDark);
    g.box(dx - 11, PLATE - 1, D_WALL - 4, dx + 11, PLATE + 3, D_WALL + 4, B_MAT.roofSlate);
    g.box(dx - 8, PLATE + 4, D_WALL - 3, dx + 8, PLATE + 6, D_WALL + 4, B_MAT.terracottaRoof);
    g.box(dx - 4, PLATE + 7, D_WALL - 2, dx + 4, PLATE + 9, D_WALL + 4, B_MAT.metalBronze, MAT_METAL);
  }

  // Central bronze-and-slate roof lantern cupola emitting nocturnal amber beacon glow
  g.box(MID_X - 10, RIDGE_Y - 5, MID_Z - 8, MID_X + 10, RIDGE_Y + 4, MID_Z + 8, B_MAT.roofSlate);
  g.box(MID_X - 9, RIDGE_Y + 5, MID_Z - 6, MID_X - 7, RIDGE_Y + 13, MID_Z - 5, B_MAT.timberDark);
  g.box(MID_X + 7, RIDGE_Y + 5, MID_Z - 6, MID_X + 9, RIDGE_Y + 13, MID_Z - 5, B_MAT.timberDark);
  g.box(MID_X - 9, RIDGE_Y + 5, MID_Z + 5, MID_X - 7, RIDGE_Y + 13, MID_Z + 6, B_MAT.timberDark);
  g.box(MID_X + 7, RIDGE_Y + 5, MID_Z + 5, MID_X + 9, RIDGE_Y + 13, MID_Z + 6, B_MAT.timberDark);
  g.box(MID_X - 5, RIDGE_Y + 5, MID_Z - 4, MID_X + 5, RIDGE_Y + 11, MID_Z + 4, PAL.windowGlow, MAT_LAMP);
  g.box(MID_X - 10, RIDGE_Y + 13, MID_Z - 8, MID_X + 10, RIDGE_Y + 14, MID_Z + 8, B_MAT.metalBronze, MAT_METAL);
  g.box(MID_X - 6, RIDGE_Y + 15, MID_Z - 5, MID_X + 6, RIDGE_Y + 16, MID_Z + 5, B_MAT.roofSlate);
  g.box(MID_X - 3, RIDGE_Y + 17, MID_Z - 3, MID_X + 3, RIDGE_Y + 18, MID_Z + 3, B_MAT.metalBronze, MAT_METAL);

  // Re-clear chimney flue cleanly
  g.clearBox(FLUE.x0, sc(14), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 4. True Portals (`g.clearBox`), Arched Surrounds, 2F & 3F Floors & Continuous Three-Story Oak Staircases.
 */
function buildFloorsPortalsAndStairs(g, B_MAT) {
  const frontWall = wallFrame(g, 'front', D_WALL);
  const leftWall = wallFrame(g, 'left', A);

  // 1F South Grand Tavern Portal (`x = 105..141`, `y = 4..44`, zero glass)
  const pX0 = sc(82);
  const pX1 = sc(110);
  const pY1 = sc(34);
  g.box(pX0 - 3, pY1 + 1, D_WALL - 4, pX1 + 3, pY1 + 5, D_WALL + 3, B_MAT.plinthTrim);
  g.box(pX0 - 3, FLOOR1 + 1, D_WALL - 4, pX0 - 1, pY1, D_WALL + 3, B_MAT.plinthTrim);
  g.box(pX1 + 1, FLOOR1 + 1, D_WALL - 4, pX1 + 3, pY1, D_WALL + 3, B_MAT.plinthTrim);
  archRing(frontWall, {
    center: MID_X,
    spring: pY1 - 15,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: B_MAT.plinthTrim,
    joint: B_MAT.plinthB,
    key: B_MAT.metalBronze,
  });
  g.clearBox(pX0, FLOOR1 + 1, D_WALL - 6, pX1, pY1, D_WALL + 5);

  // 1F West Brewing-Yard Side Door
  const wZ0 = sc(80);
  const wZ1 = sc(96);
  const wY1 = sc(31);
  g.box(A - 2, wY1 + 1, wZ0 - 3, A + 4, wY1 + 5, wZ1 + 3, B_MAT.timberDark);
  g.box(A - 2, FLOOR1 + 1, wZ0 - 3, A + 4, wY1, wZ0 - 1, B_MAT.plinthTrim);
  g.box(A - 2, FLOOR1 + 1, wZ1 + 1, A + 4, wY1, wZ1 + 3, B_MAT.plinthTrim);
  archRing(leftWall, {
    center: sc(88),
    spring: wY1 - 10,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: B_MAT.plinthTrim,
    joint: B_MAT.plinthB,
    key: B_MAT.metalBronze,
  });
  g.clearBox(A - 4, FLOOR1 + 1, wZ0, A + 6, wY1, wZ1);

  // 2F South Banquet Balcony Doorway
  const bX0 = sc(86);
  const bX1 = sc(106);
  const bY1 = FLOOR2 + sc(29);
  g.box(bX0 - 3, bY1 + 1, D_WALL - 4, bX1 + 3, bY1 + 4, D_WALL + 2, B_MAT.timberDark);
  archRing(frontWall, {
    center: MID_X,
    spring: bY1 - 12,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: B_MAT.timberDark,
    joint: B_MAT.plinthB,
    key: B_MAT.metalBronze,
  });
  g.clearBox(bX0, FLOOR2 + 1, D_WALL - 6, bX1, bY1, D_WALL + 5);

  // 2F Banquet Gallery Floor Slab
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, B_MAT.oakPlank);
  for (let jz = C + sc(12); jz <= D_WALL - sc(12); jz += sc(16)) {
    g.box(A + 5, FLOOR2 - 4, jz, B - 5, FLOOR2 - 2, jz + 2, B_MAT.timberDark);
  }

  // 3F Artisan Lodging Suites Floor Slab
  g.box(A + 5, FLOOR3 - 1, C + 5, B - 5, FLOOR3, D_WALL - 5, B_MAT.oakPlank);
  for (let jz = C + sc(12); jz <= D_WALL - sc(12); jz += sc(16)) {
    g.box(A + 5, FLOOR3 - 4, jz, B - 5, FLOOR3 - 2, jz + 2, B_MAT.timberDark);
  }

  // --- STAIR 1 (1F y = 3 -> 2F y = 52): East Two-Flight L-Shaped Oak Stair (49 risers) ---
  // Carve 2F stairwell opening flush with Flight 1B top step (`x = 136..137`)
  g.clearBox(184, FLOOR2 - 4, 55, 205, FLOOR2 + 42, 124);
  g.clearBox(138, FLOOR2 - 4, 55, 184, FLOOR2 + 42, 72);

  // Flight 1A: 25 steps climbing North along East interior wall (`x = 188..204`, 17 voxels = 1.06m wide)
  for (let i = 0; i < 25; i++) {
    const topY = FLOOR1 + 1 + i; // 4..28
    const z1 = 123 - i * 2;
    const z0 = z1 - 1;
    g.box(188, Math.max(FLOOR1 + 1, topY - 2), z0, 204, topY, z1, B_MAT.oakPlank);
  }
  g.box(188, FLOOR1 + 1, 74, 189, 27, 123, B_MAT.timberDark);
  g.box(203, FLOOR1 + 1, 74, 204, 27, 123, B_MAT.timberDark);

  // Mid-landing 1 (`x = 184..204`, `z = 55..73`, `topY = 28`)
  g.box(184, 26, 55, 204, 28, 73, B_MAT.oakPlank);
  g.box(184, FLOOR1 + 1, 55, 186, 27, 57, B_MAT.timberDark);
  g.box(184, FLOOR1 + 1, 71, 186, 27, 73, B_MAT.timberDark);
  g.box(202, FLOOR1 + 1, 55, 204, 27, 57, B_MAT.timberDark);

  // Flight 1B: 24 steps turning West along `z = 55..71` (`x = 183` down to `x = 136`, flush with 2F slab `x <= 135`)
  for (let j = 0; j < 24; j++) {
    const topY = 29 + j; // 29..52
    const x1 = 183 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, topY - 2, 55, x1, topY, 71, B_MAT.oakPlank);
  }
  g.box(158, FLOOR1 + 1, 55, 160, 40, 57, B_MAT.timberDark);
  g.box(158, FLOOR1 + 1, 69, 160, 40, 71, B_MAT.timberDark);
  g.box(136, FLOOR1 + 1, 55, 138, 51, 57, B_MAT.timberDark);
  g.box(136, FLOOR1 + 1, 69, 138, 51, 71, B_MAT.timberDark);

  // 2F stairwell guardrails (leaving top exit `x = 135, z = 55..71` open)
  g.box(183, FLOOR2 + 1, 72, 184, FLOOR2 + 13, 124, B_MAT.timberLight);
  g.box(137, FLOOR2 + 1, 72, 183, FLOOR2 + 13, 73, B_MAT.timberLight);
  g.box(137, FLOOR2 + 1, 54, 204, FLOOR2 + 13, 54, B_MAT.timberLight);

  // --- STAIR 2 (2F y = 52 -> 3F y = 102): North Straight Grand Oak Stair (50 risers) ---
  // Carve 3F stairwell opening flush with top step (`x = 148..149`)
  g.clearBox(48, FLOOR3 - 4, 37, 147, FLOOR3 + 41, 54);

  // 50 steps climbing East along `z = 37..53` (17 voxels = 1.06m wide), `x = 50..149`, `topY = 53..102`
  for (let k = 0; k < 50; k++) {
    const topY = FLOOR2 + 1 + k;
    const x0 = 50 + k * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(FLOOR2 + 1, topY - 2), 37, x1, topY, 53, B_MAT.oakPlank);
  }
  // Solid oak support piers beneath Stair 2 grounded onto 2F slab
  for (const [sx, sh] of [[76, 65], [102, 78], [128, 91], [148, 101]]) {
    g.box(sx, FLOOR2 + 1, 37, sx + 2, sh, 39, B_MAT.timberDark);
    g.box(sx, FLOOR2 + 1, 51, sx + 2, sh, 53, B_MAT.timberDark);
  }

  // 3F stairwell guardrail along South edge (`z = 54`, leaving East top exit `x = 150, z = 37..53` open)
  g.box(48, FLOOR3 + 1, 54, 148, FLOOR3 + 13, 55, B_MAT.timberLight);
  g.box(48, FLOOR3 + 1, 37, 49, FLOOR3 + 13, 54, B_MAT.timberLight);
}

/**
 * 5. Furnishings, Nocturnal Amber Glow, Shuttered Windows, Banners & Named Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw, B_MAT) {
  // 1F Taproom Bar Counter & Ale Kegs along North bay
  g.box(sc(64), FLOOR1 + 1, sc(36), sc(108), sc(14), sc(40), B_MAT.timberDark);
  g.box(sc(63), sc(14), sc(35), sc(109), sc(15) + 1, sc(41), B_MAT.oakPlank);
  for (const kxRaw of [68, 80, 92, 102]) {
    const kx = sc(kxRaw);
    g.box(kx, FLOOR1 + 1, sc(29), kx + 6, sc(11), sc(34), B_MAT.timberLight);
    g.box(kx, sc(5), sc(29), kx + 6, sc(5) + 1, sc(34), B_MAT.metalIron, MAT_METAL);
  }

  // 1F Twin Banquet Tables & Benches (clear of portal and stair entry)
  for (const [txRaw, tzRaw] of [[54, 66], [104, 72]]) {
    const tx = sc(txRaw);
    const tz = sc(tzRaw);
    g.box(tx, FLOOR1 + 1, tz, tx + sc(22), sc(10), tz + sc(10), B_MAT.timberLight);
    g.box(tx, sc(10), tz - 1, tx + sc(22), sc(11) + 1, tz + sc(11), B_MAT.oakPlank);
    g.box(tx + 3, FLOOR1 + 1, tz - sc(5), tx + sc(20), sc(7), tz - 2, B_MAT.timberDark);
    g.box(tx + 3, FLOOR1 + 1, tz + sc(12), tx + sc(20), sc(7), tz + sc(15), B_MAT.timberDark);
  }

  // 2F Banquet Gallery Tables
  g.box(sc(50), FLOOR2 + 1, sc(68), sc(74), FLOOR2 + sc(10), sc(78), B_MAT.oakPlank);
  g.box(sc(114), FLOOR2 + 1, sc(68), sc(134), FLOOR2 + sc(10), sc(78), B_MAT.oakPlank);

  // 3F Artisan Lodging Beds with Blue & Crimson Quilts
  const beds = [
    [sc(42), sc(62), B_MAT.quiltCrimson],
    [sc(42), sc(84), B_MAT.quiltBlue],
    [sc(130), sc(62), B_MAT.quiltBlue],
    [sc(130), sc(84), B_MAT.quiltCrimson],
  ];
  for (const [bx, bz, quilt] of beds) {
    g.box(bx, FLOOR3 + 1, bz, bx + sc(18), FLOOR3 + sc(6), bz + sc(12), B_MAT.timberDark);
    g.box(bx + 3, FLOOR3 + sc(6), bz + 1, bx + sc(17), FLOOR3 + sc(9), bz + sc(11), quilt);
    g.box(bx + 1, FLOOR3 + sc(6), bz + 3, bx + sc(5), FLOOR3 + sc(10), bz + sc(10), B_MAT.wallPrimary);
  }

  // Nocturnal warm forged-iron sconces
  const sconces = [
    [sc(78), sc(22), D_WALL + 2],
    [sc(114), sc(22), D_WALL + 2],
    [sc(82), FLOOR2 + sc(18), D_WALL + 2],
    [sc(110), FLOOR2 + sc(18), D_WALL + 2],
    [MID_X, sc(22), C + 5],
    [MID_X, FLOOR2 + sc(18), C + 5],
    [MID_X, FLOOR3 + sc(16), D_WALL - 5],
  ];
  for (const [lx, ly, lz] of sconces) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, B_MAT.metalIron, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered iron signboard bracket embedded in South masonry wall
  const sbX = sc(120);
  g.box(sbX - 1, sc(38), D_WALL - 1, sbX + 1, sc(40), D_WALL + sc(10), B_MAT.metalIron, MAT_METAL);
  g.box(sbX - 1, sc(34), D_WALL, sbX + 1, sc(38), D_WALL + 3, B_MAT.metalIron, MAT_METAL);

  // Named Kinetic Submeshes baked as dedicated material buffers (grounded/connected cleanly)
  g.box(sc(80), FLOOR1 + 1, D_WALL - sc(14), sc(82), sc(33), D_WALL - 4, B_MAT.oakPlank, FRONT_DOOR_NODE);
  g.box(sbX - 1, sc(30), D_WALL + sc(4), sbX + 1, sc(38), D_WALL + sc(10), B_MAT.goldWheat, SIGNBOARD_NODE);
  g.box(MID_X, RIDGE_Y + 18, MID_Z, MID_X + 1, RIDGE_Y + 20, MID_Z + 1, B_MAT.metalBronze, WEATHERVANE_NODE);
  g.box(MID_X - 5, RIDGE_Y + 19, MID_Z, MID_X + 6, RIDGE_Y + 20, MID_Z + 1, B_MAT.metalBronze, WEATHERVANE_NODE);

  // Helper for shuttered glowing tavern windows (`glassPanes`)
  const addSouthNorthWindow = (cx, y0, y1, zWall, facingSign, addCanopy) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + 3, B_MAT.plinthTrim);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + 3, B_MAT.timberDark);
    const sz = facingSign > 0 ? zWall + 2 : zWall - 2;
    g.box(cx - 10, y0, sz, cx - 7, y1, sz, B_MAT.shutterBlue);
    g.box(cx + 7, y0, sz, cx + 10, y1, sz, B_MAT.shutterBlue);
    // Mullion cross
    g.box(cx, y0, zWall, cx, y1, zWall, B_MAT.timberDark);
    g.box(cx - 6, Math.round((y0 + y1) * 0.5), zWall, cx + 6, Math.round((y0 + y1) * 0.5), zWall, B_MAT.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowGlow,
        emissive: 0.52,
      })
    );
    if (addCanopy) {
      g.box(cx - 9, y1 + 3, zWall, cx + 9, y1 + 4, zWall + 4, B_MAT.timberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 3.5), toLocalZ(zWall + 3.6)]),
          size: Object.freeze([+(18 * VS).toFixed(4), 0.56]),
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
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + 3, y0 - 1, cz + 8, B_MAT.plinthTrim);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + 3, y1 + 3, cz + 8, B_MAT.timberDark);
    const sx = facingSign > 0 ? xWall + 2 : xWall - 2;
    g.box(sx, y0, cz - 10, sx, y1, cz - 7, B_MAT.shutterBlue);
    g.box(sx, y0, cz + 7, sx, y1, cz + 10, B_MAT.shutterBlue);
    g.box(xWall, y0, cz, xWall, y1, cz, B_MAT.timberDark);
    g.box(xWall, Math.round((y0 + y1) * 0.5), cz - 6, xWall, Math.round((y0 + y1) * 0.5), cz + 6, B_MAT.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowGlow,
        emissive: 0.48,
      })
    );
  };

  // South 1F windows with crimson tavern canopies
  addSouthNorthWindow(sc(56), sc(16), sc(28), D_WALL - 1, 1, true);
  addSouthNorthWindow(sc(136), sc(16), sc(28), D_WALL - 1, 1, true);

  // South 2F windows flanking balcony doorway
  addSouthNorthWindow(sc(62), sc(54), sc(66), D_WALL - 1, 1, false);
  addSouthNorthWindow(sc(130), sc(54), sc(66), D_WALL - 1, 1, false);

  // South 3F lodging suite dormer windows
  addSouthNorthWindow(sc(64), sc(92), sc(104), D_WALL - 1, 1, false);
  addSouthNorthWindow(sc(128), sc(92), sc(104), D_WALL - 1, 1, false);

  // North 1F, 2F, 3F windows
  addSouthNorthWindow(sc(60), sc(16), sc(28), C + 1, -1, false);
  addSouthNorthWindow(sc(132), sc(16), sc(28), C + 1, -1, false);
  addSouthNorthWindow(sc(60), sc(54), sc(66), C + 1, -1, false);
  addSouthNorthWindow(sc(132), sc(54), sc(66), C + 1, -1, false);
  addSouthNorthWindow(sc(60), sc(92), sc(104), C + 1, -1, false);
  addSouthNorthWindow(sc(132), sc(92), sc(104), C + 1, -1, false);

  // East 1F & 2F windows
  addEastWestWindow(B - 1, sc(16), sc(28), sc(52), 1);
  addEastWestWindow(B - 1, sc(54), sc(66), sc(78), 1);

  // West 2F & 3F windows
  addEastWestWindow(A + 1, sc(54), sc(66), sc(44), -1);
  addEastWestWindow(A + 1, sc(92), sc(104), sc(86), -1);

  // 4 Crimson-Gold Tavern Heraldic Banners hung from grounded 2F balcony beam arms
  const sbZ1 = D_WALL + sc(12);
  for (const [bxRaw, tint, phase] of [
    [66, PAL.bannerCrimson, 0.5],
    [82, PAL.bannerGold, 1.4],
    [110, PAL.bannerGold, 2.2],
    [126, PAL.bannerCrimson, 3.1],
  ]) {
    const bx = sc(bxRaw);
    g.box(bx - 2, FLOOR2, sbZ1 - 1, bx + 2, FLOOR2 + 1, sbZ1 + 2, B_MAT.timberDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 0.5), toLocalZ(sbZ1 + 2.2)]),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_tavern_t3_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_tavern_t3_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];
  const B_MAT = makeBrushes();

  buildFoundationAndYard(g, B_MAT);
  buildThreeStoryShellAndChimney(g, B_MAT);
  buildRoofAndCupola(g, B_MAT);
  buildFloorsPortalsAndStairs(g, B_MAT);
  buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw, B_MAT);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.375,12.875,8.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.139,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.692,0,0],"yaw":0,"sizeM":[0.99,3.6333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.692,3.4333,0],"yaw":0,"sizeM":[0.99,3.6333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.139,0,0],"yaw":0,"sizeM":[0.99,3.6333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.139,3.4333,0],"yaw":0,"sizeM":[0.99,3.6333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.4333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.4333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.692,"z":0,"hx":2.8955,"hz":3.275,"floorY":0,"ceiling":3.2533},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.9155,"z":-1.5165,"hx":2.672,"hz":1.7585,"floorY":0,"ceiling":3.2533},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.9155,"z":1.7785,"hx":2.672,"hz":1.4965,"floorY":0,"ceiling":3.2533},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.692,"z":0,"hx":2.8955,"hz":3.275,"floorY":3.4333,"ceiling":3.2533},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.9155,"z":0,"hx":2.672,"hz":3.275,"floorY":3.4333,"ceiling":3.2533},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-2.692,"z":0,"hx":2.8955,"hz":3.275,"floorY":6.8666,"ceiling":3.2533},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":2.9155,"z":0,"hx":2.672,"hz":3.275,"floorY":6.8666,"ceiling":3.2533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.9547,0,-1.5165],[1.3123,0,-1.5165]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.9155,0,-0.4614],[2.9155,0,0.8806]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.9547,3.4333,0],[1.3123,3.4333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-0.9547,6.8666,0],[1.3123,6.8666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.692,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.9155,0,-1.5165]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.9155,0,1.7785]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.692,3.4333,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.9155,3.4333,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-2.692,6.8666,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[2.9155,6.8666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.4333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.4333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.139,"z":0,"hx":2.4485,"hz":3.275,"floorY":0,"ceiling":3.2533},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.4685,"z":-1.7785,"hx":3.119,"hz":1.4965,"floorY":0,"ceiling":3.2533},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.4685,"z":1.5165,"hx":3.119,"hz":1.7585,"floorY":0,"ceiling":3.2533},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.139,"z":0,"hx":2.4485,"hz":3.275,"floorY":3.4333,"ceiling":3.2533},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.4685,"z":0,"hx":3.119,"hz":3.275,"floorY":3.4333,"ceiling":3.2533},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-3.139,"z":0,"hx":2.4485,"hz":3.275,"floorY":6.8666,"ceiling":3.2533},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":2.4685,"z":0,"hx":3.119,"hz":3.275,"floorY":6.8666,"ceiling":3.2533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.6699,0,-1.7785],[0.5971,0,-1.7785]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.4685,0,-0.8806],[2.4685,0,0.4614]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.6699,3.4333,0],[0.5971,3.4333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-1.6699,6.8666,0],[0.5971,6.8666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.139,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.4685,0,-1.7785]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.4685,0,1.5165]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.139,3.4333,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.4685,3.4333,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-3.139,6.8666,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[2.4685,6.8666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
