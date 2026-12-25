/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_tavern_t2.js
 * Unified Single Gold Version (Batch L2-Arch #37) — Warm-Hearth Timber Inn Tier 2:
 * `c7_town_tavern_t2` (暖炉大酒馆 / Warm-Hearth Timber Inn).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent masonry, warm lime plaster, dark-oak half-timbering, terracotta/slate
 *   roofing, and red-brick hearth chimney (`MAT_TILE` with `ashlar` brush) tuned for rich color
 *   depth, >= 85% LOD0 retention, <= 5 MB strict Atlas GLB, and true LOD1 downsampling.
 * - Slope-ready 1.0m solid bluestone foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.0m` with
 *   single-shift guard), cobbled forecourt apron, oak hitching rail, and a strictly DRY closed-shell
 *   carved stone horse watering trough (`fluidContainers` `capacityL: 380`, zero baked water).
 * - Vaulted south tavern portal (`2.0m x 2.25m` clear walkthrough) framed by `ArchitecturalRelief`
 *   (`steppedPier`, `archRing` via 8-arg `semanticWallFrame`), gabled porch portico, West battered
 *   hearth & brick chimney with TRUE continuous `7x7` hollow flue out crown at +10.25m, East
 *   ale-cask porch & 2F guest balcony, 4-way jettied 2F half-timber lodging floor, 4 pitched
 *   dormers carved strictly after roof assembly, and passable 2-story interior with oak staircase.
 * - Zero occluded glass across all 22 shuttered/dormer windows (`+0.5 + sign * d` offset), zero
 *   floating/dropped/shifted/declipped cloth across 4 solid-pier banners (`<= 0xf0` RGB channels),
 *   and 2 separable compact `VoxelCraftGrid` kinetic submeshes (`tavern_tankard_signboard`,
 *   `tavern_balcony_lantern`).
 * - Reconciled 7-socket / 7-port union (`la17 + p3b`), `storageProfile` (`slots: 28`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_tavern_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const GRADE = 16; // 1.00m solid bluestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'tavern_tankard_signboard';
const LANTERN_NODE = 'tavern_balcony_lantern';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 176;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 136;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 84

const FLOOR1_Y = 18; // +0.125m flagged tavern floor
const FLOOR2_Y = 70; // +3.375m 2F guest lodging deck
const PLATE_Y = 116; // +6.25m eave plate
const RIDGE_Y = 152; // +8.50m terracotta gable ridge
const CHIMNEY_TOP_Y = 180; // +10.25m red-brick tavern chimney crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// West (-X) tavern hearth & chimney stack with continuous hollow flue
const CHIM = Object.freeze({
  cx: 28,
  cz: 84,
  flueHalf: 3, // 7x7 clear unobstructed hollow smoke bore
});

// Front-east dry-carved stone horse watering trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 146,
  x1: 170,
  z0: 144,
  z1: 154,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Nominal occupied center: X = 17..198 (182 vox -> cx = 108.0), Z = 19..156 (138 vox -> cz = 88.0)
const NOM_CX = 108.0;
const NOM_CZ = 88.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.125m
const F2_M = nomY(FLOOR2_Y); // +3.375m
const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_M = r4((PLATE_Y - FLOOR2_Y) * VS); // 2.875m

const DOOR_HALF = 16; // 32 vox = 2.0m clear width
const DOOR_H = 36; // 36 vox = 2.25m clear height

const PAL = Object.freeze({
  plinthA: 0x5d646e,
  plinthB: 0x4b5159,
  plinthTrim: 0x7e8794,
  cobbleA: 0x6e7175,
  cobbleB: 0x595d62,
  wallPrimary: 0xdcd4c4,
  wallSecondary: 0xc2b9a7,
  wallQuoin: 0x767d87,
  timberDark: 0x4a3423,
  timberLight: 0x6e4f37,
  crateWood: 0x8a6646,
  plankDeck: 0xa27950,
  roofMain: 0x8c4734,
  roofAlt: 0x733828,
  roofWeather: 0x495866,
  roofRidge: 0x454e59,
  chimneyBrick: 0x844b3b,
  chimneyBrickAlt: 0x6b3a2d,
  shutterHex: 0x3b596e,
  bannerBlue: 0x3f647a, // RGB <= 0xf0
  bannerLinen: 0xe0d8c6, // RGB <= 0xf0
  bannerCrimson: 0x983028, // RGB <= 0xf0
  metalIron: 0x343a44,
  metalBronze: 0xc29542,
  windowGlow: 0xffca73,
  hearthGlow: 0xff621f,
  emberCore: 0xffbc4c,
  quiltBlue: 0x3f647a,
  quiltCream: 0xe0d8c6,
  quiltCrimson: 0x96322c,
});

const waterBasinDescriptor = Object.freeze({
  id: 'tavern_front_stone_horse_trough',
  bakedWaterVoxels: false,
  minX: nomX(TROUGH.x0 + 2),
  maxX: nomX(TROUGH.x1 - 1),
  minZ: nomZ(TROUGH.z0 + 2),
  maxZ: nomZ(TROUGH.z1 - 1),
  floorY: nomY(TROUGH.floorY),
  rimY: nomY(TROUGH.rimY),
  suggestedWaterSurfaceY: nomY(TROUGH.rimY - 1),
  inlet: Object.freeze({
    x: nomX(TROUGH.x0 + 3),
    y: nomY(TROUGH.rimY + 1),
    z: nomZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: nomX(TROUGH.x1 - 2),
    y: nomY(TROUGH.floorY + 1),
    z: nomZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tavern_horse_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 380,
    bounds: Object.freeze({
      min: Object.freeze({ x: waterBasinDescriptor.minX, y: waterBasinDescriptor.floorY, z: waterBasinDescriptor.minZ }),
      max: Object.freeze({ x: waterBasinDescriptor.maxX, y: waterBasinDescriptor.rimY, z: waterBasinDescriptor.maxZ }),
    }),
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.375,
  depthM: 8.625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'stepped_inn_porch_and_trough_forecourt',
      planeCoordM: 4.3125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'rusticated_bluestone_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'kitchen_yard_service_porch_rear',
      planeCoordM: -4.3125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'rusticated_bluestone_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_roasting_hearth_chimney_flank',
      planeCoordM: -5.6875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'battered_hearth_chimney',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_ale_cellar_porch_and_guest_balcony',
      planeCoordM: 5.6875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.625,
      flushFace: false,
      cornerType: 'timber_barrel_gallery',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_tavern_south_door',
      portId: 'door_tavern_main_south',
      role: 'south_tavern_main_portal',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_tavern_t2',
      minX: -5.6875,
      maxX: 5.6875,
      minZ: -4.3125,
      maxZ: 4.3125,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_cut_bluestone_plinth_with_dry_trough',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tavern_bluestone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_masonry_ground_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.0, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_half_timber_lodging_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tankard_signboard',
      kind: 'hanging_signboard',
      at: Object.freeze([nomX(79.5), nomY(64.0), nomZ(149.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(52),
    }),
    Object.freeze({
      id: 'fix_porch_balcony_lantern',
      kind: 'hanging_lantern',
      at: Object.freeze([nomX(PLAN_MID + 0.5), nomY(62.0), nomZ(149.5)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(52),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 714,
  name: '暖炉大酒馆',
  nameEn: 'Warm-Hearth Timber Inn',
  category: 'building',
  buildingRole: 'territory_tavern_t2',
  upgradeLineId: 'town_tavern',
  tier: 2,
  stories: 2,
  residentBeds: 6,
  doorClearWidthM: r4(DOOR_HALF * 2 * VS),
  doorClearHeightM: r4(DOOR_H * VS),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  voxelSizeMeters: VS,
  span: Object.freeze([182, 181, 138]),
  minY: ORIGIN_Y,
  waterBasin: waterBasinDescriptor,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: nomX(CHIM.cx),
    centerZ: nomZ(CHIM.cz),
    intakeY: nomY(24),
    exhaustY: nomY(CHIMNEY_TOP_Y),
    boreWidthMeters: r4((CHIM.flueHalf * 2 + 1) * VS),
  }),
  tags: Object.freeze(['territory_kit', 'town_tavern', 'tier_2', 'hearth_inn', 'recruitment']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: FLOOR1_Y,
    cellZ: PLAN_D,
    widthCells: DOOR_HALF * 2,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    minX: nomX(PLAN_A + 4),
    maxX: nomX(PLAN_B - 4),
    minZ: nomZ(PLAN_C + 4),
    maxZ: nomZ(PLAN_D - 4),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: PLAN_MID,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'tavern_t2_west_roasting_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 7,
      }),
    ]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_common_room_1f',
      name: '一层暖炉酒馆大堂',
      floor: 1,
      floorY: F1_M,
      ceilingY: nomY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: nomX(PLAN_A + 4),
        maxX: nomX(PLAN_B - 4),
        minZ: nomZ(PLAN_C + 4),
        maxZ: nomZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'west_stone_roasting_hearth',
        'oak_taproom_bar_and_ale_casks',
        'banquet_tables_and_benches',
        'interior_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'guest_lodging_hall_2f',
      name: '二层六床旅舍客房',
      floor: 2,
      floorY: F2_M,
      ceilingY: nomY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: nomX(PLAN_A + 4),
        maxX: nomX(PLAN_B - 4),
        minZ: nomZ(PLAN_C + 4),
        maxZ: nomZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'six_craftsman_guest_bunks',
        'central_walkable_corridor',
        'east_guest_balcony_door',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.15,
    amplitude: 0.16,
    phase: 0.0,
    pivot: Object.freeze([nomX(79.5), nomY(64.0), nomZ(149.5)]),
    description: '前廊西角锻铁悬臂鎏金酒爵招牌',
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.12,
    phase: 0.45,
    pivot: Object.freeze([nomX(PLAN_MID + 0.5), nomY(62.0), nomZ(149.5)]),
    description: '正门门廊人字屋檐青铜暖光吊灯',
  }),
]);

function makeSocket(sid, approach, contact, exit, part) {
  const rec = {
    id: sid,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_tavern_south_door',
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 16)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 20)],
  ),
  makeSocket(
    'tavern_t2_taproom_station',
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 14)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 20)],
    [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 10)],
  ),
  makeSocket(
    'sock_taproom_bar_counter',
    [nomX(88), F1_M, nomZ(64)],
    [nomX(88), F1_M, nomZ(54)],
    [nomX(88), F1_M, nomZ(68)],
  ),
  makeSocket(
    'sock_roasting_hearth',
    [nomX(52), F1_M, nomZ(CHIM.cz)],
    [nomX(42), F1_M, nomZ(CHIM.cz)],
    [nomX(56), F1_M, nomZ(CHIM.cz)],
  ),
  makeSocket(
    'sock_tavern_ale_pantry',
    [nomX(62), F1_M, nomZ(56)],
    [nomX(54), F1_M, nomZ(44)],
    [nomX(66), F1_M, nomZ(58)],
  ),
  makeSocket(
    'sock_tankard_signboard',
    [nomX(79.5), F1_M, nomZ(154)],
    [nomX(79.5), nomY(58), nomZ(149.5)],
    [nomX(79.5), F1_M, nomZ(156)],
    SIGN_NODE,
  ),
  makeSocket(
    'sock_balcony_lantern',
    [nomX(PLAN_MID), F1_M, nomZ(152)],
    [nomX(PLAN_MID), nomY(58), nomZ(149.5)],
    [nomX(PLAN_MID), F1_M, nomZ(155)],
    LANTERN_NODE,
  ),
]);

export const furnishingMeta = Object.freeze({
  category: 'territory_town_tavern_t2',
  storageProfile: Object.freeze({
    kind: 'tavern_ale_cellar_pantry',
    slots: 28,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tavern_main_south',
      kind: 'door',
      socket: 'sock_tavern_south_door',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'tavern_lodging_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'tavern_t2_taproom_station',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 20)]),
    }),
    Object.freeze({
      id: 'counter_taproom_bar',
      kind: 'counter',
      socket: 'sock_taproom_bar_counter',
      at: Object.freeze([nomX(88), F1_M, nomZ(54)]),
    }),
    Object.freeze({
      id: 'station_roasting_hearth',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_roasting_hearth',
      at: Object.freeze([nomX(42), F1_M, nomZ(CHIM.cz)]),
    }),
    Object.freeze({
      id: 'storage_tavern_ale_pantry',
      kind: 'storage',
      socket: 'sock_tavern_ale_pantry',
      at: Object.freeze([nomX(54), F1_M, nomZ(44)]),
      slots: 28,
      accepts: Object.freeze(['food', 'drink', 'consumable']),
    }),
    Object.freeze({
      id: 'control_tankard_signboard',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_tankard_signboard',
      at: Object.freeze([nomX(79.5), nomY(58), nomZ(149.5)]),
    }),
    Object.freeze({
      id: 'control_balcony_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_balcony_lantern',
      at: Object.freeze([nomX(PLAN_MID), nomY(58), nomZ(149.5)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (step = 2 / 6x12-8x16 micro-grain)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeTavernPainters() {
  const ashlarBrush = paint('ashlar', PAL.plinthA);
  const plasterBrush = paint('plaster', PAL.wallPrimary);
  const brickBrush = paint('ashlar', PAL.chimneyBrick);
  const roofBrush = paint('tile', PAL.roofMain);
  const slateBrush = paint('tile', PAL.roofWeather);

  const makeAshlar = (plane, hexA, hexB, blockW = 16, courseH = 8) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.91 + 0.09 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.1;
    if ((cx + cy) % 7 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane, hexA, hexB, band = 18) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / band);
    const by = Math.floor(y / band);
    const base = ((bu + by) & 1) === 0 ? hexA : hexB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 23 : 41) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  const makeBrick = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / 6);
    const shift = (cy & 1) * 5;
    const cx = Math.floor((u + shift) / 10);
    const base = ((cx + cy) & 1) === 0 ? PAL.chimneyBrick : PAL.chimneyBrickAlt;
    const soot = y >= CHIMNEY_TOP_Y - 12 ? 0.85 + 0.13 * ((CHIMNEY_TOP_Y - y) / 12) : 1.0;
    if ((cx + cy) % 6 === 0) return shadeColorHex(brickBrush(cx * 2, cy * 2, 0), soot);
    return shadeColorHex(base, (0.94 + hash3(cx, cy, 53) * 0.12) * soot);
  };

  return {
    plinthXY: makeAshlar('xy', PAL.plinthA, PAL.plinthB, 16, 8),
    plinthZY: makeAshlar('zy', PAL.plinthA, PAL.plinthB, 16, 8),
    cobbleXZ: makeAshlar('xz', PAL.cobbleA, PAL.cobbleB, 10, 10),
    plinthTrim: (x, y, z) => shadeColorHex(PAL.plinthTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    wallQuoin: (x, y, z) => shadeColorHex(PAL.wallQuoin, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    plasterXY: makePlaster('xy', PAL.wallPrimary, PAL.wallSecondary, 18),
    plasterZY: makePlaster('zy', PAL.wallPrimary, PAL.wallSecondary, 18),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    timberLight: (x, y, z) => shadeColorHex(PAL.timberLight, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    crateWood: (x, y, z) => shadeColorHex(PAL.crateWood, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    plankDeck: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 16);
      const base = ((px + pz) & 1) === 0 ? PAL.plankDeck : PAL.crateWood;
      return shadeColorHex(base, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    roofTile: (x, y, z) => {
      const course = Math.floor(y / 6);
      const colIdx = Math.floor((x - PLAN_A) / 14);
      const base = ((course + colIdx) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
      if ((course + colIdx) % 7 === 0) return shadeColorHex(roofBrush(colIdx * 2, course * 2, 0), 0.96);
      if ((course + colIdx) % 11 === 0) return shadeColorHex(slateBrush(colIdx * 2, course * 2, 0), 0.95);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 17) * 0.11);
    },
    roofSlate: (x, y, z) => shadeColorHex(PAL.roofWeather, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.11),
    roofRidge: (x, y, z) => shadeColorHex(PAL.roofRidge, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    brickXY: makeBrick('xy'),
    brickZY: makeBrick('zy'),
    shutter: (x, y, z) => shadeColorHex(PAL.shutterHex, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    iron: (x, y, z) => shadeColorHex(PAL.metalIron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronze: (x, y, z) => shadeColorHex(PAL.metalBronze, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    quiltBlue: (x, y, z) => shadeColorHex(PAL.quiltBlue, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    quiltCream: (x, y, z) => shadeColorHex(PAL.quiltCream, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.07),
    quiltCrimson: (x, y, z) => shadeColorHex(PAL.quiltCrimson, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    windowGlow: PAL.windowGlow,
    hearthGlow: PAL.hearthGlow,
    emberCore: PAL.emberCore,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function carveRecessedWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Outer dressed-stone sill + corbels + lintel + timber jambs
  stampStone(center - wHalf - 2, sillY - 2, -1, center + wHalf + 2, sillY - 1, 3, P.plinthTrim, MAT_ASHLAR);
  stampStone(center - wHalf - 1, sillY - 4, 0, center - wHalf + 1, sillY - 3, 2, P.wallQuoin, MAT_ASHLAR);
  stampStone(center + wHalf - 1, sillY - 4, 0, center + wHalf + 1, sillY - 3, 2, P.wallQuoin, MAT_ASHLAR);
  stampStone(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 3, P.plinthTrim, MAT_ASHLAR);
  stampTimber(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.timberDark, MAT_TIMBER);
  stampTimber(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.timberDark, MAT_TIMBER);

  // Carve full recessed window opening strictly AFTER outer frame (d = -5..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -5, center + wHalf, topY, 2);

  // Warm recessed interior amber glow backing at d = -5 (strictly behind glass at d = -2.6)
  stampStone(center - wHalf + 1, sillY + 1, -5, center + wHalf - 1, topY - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush exterior dark-oak cruciform mullion at d = 0 (strictly proud of glass at d = -2.6)
  stampTimber(center, sillY, 0, center, topY, 0, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 0, P.timberDark, MAT_TIMBER);

  // Louvered slate-blue shutters flanking outside jambs
  stampTimber(center - wHalf - 6, sillY, 1, center - wHalf - 3, topY, 2, P.shutter, MAT_TIMBER);
  stampTimber(center + wHalf + 3, sillY, 1, center + wHalf + 6, topY, 2, P.shutter, MAT_TIMBER);
  // Forged iron shutter strap hinges
  for (const hy of [sillY + 3, topY - 3]) {
    stampStone(center - wHalf - 4, hy, 2, center - wHalf - 2, hy, 2, P.iron, MAT_IRON);
    stampStone(center + wHalf + 2, hy, 2, center + wHalf + 4, hy, 2, P.iron, MAT_IRON);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.6,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint: 0xffd98a,
  });
}

function buildFoundationAndHorseTrough(g, P) {
  // 1. Deep solid cut-bluestone foundation skirt (y = 0..FLOOR1_Y) + cobble forecourt apron
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 14, GRADE - 1, PLAN_D + 20, P.plinthXY, MAT_STONE);
  g.box(PLAN_A - 6, GRADE, PLAN_C - 6, PLAN_B + 14, GRADE, PLAN_D + 20, P.cobbleXZ, MAT_STONE);
  g.box(PLAN_A - 3, GRADE, PLAN_C - 3, PLAN_B + 14, FLOOR1_Y, PLAN_D + 3, P.plinthXY, MAT_ASHLAR);
  g.box(PLAN_A + 3, FLOOR1_Y, PLAN_C + 3, PLAN_B - 3, FLOOR1_Y, PLAN_D - 3, P.plankDeck, MAT_TIMBER);

  // Stepped bluestone plinth & water-table molding around main tavern walls
  g.box(PLAN_A - 3, GRADE, PLAN_C - 3, PLAN_B + 3, GRADE + 14, PLAN_C + 2, P.plinthXY, MAT_ASHLAR);
  g.box(PLAN_A - 3, GRADE, PLAN_D - 2, PLAN_B + 3, GRADE + 14, PLAN_D + 3, P.plinthXY, MAT_ASHLAR);
  g.box(PLAN_A - 3, GRADE, PLAN_C - 3, PLAN_A + 2, GRADE + 14, PLAN_D + 3, P.plinthZY, MAT_ASHLAR);
  g.box(PLAN_B - 2, GRADE, PLAN_C - 3, PLAN_B + 3, GRADE + 14, PLAN_D + 3, P.plinthZY, MAT_ASHLAR);

  g.box(PLAN_A - 4, GRADE + 14, PLAN_C - 4, PLAN_B + 4, GRADE + 16, PLAN_C + 1, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_A - 4, GRADE + 14, PLAN_D - 1, PLAN_B + 4, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_A - 4, GRADE + 14, PLAN_C - 4, PLAN_A + 1, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_B - 1, GRADE + 14, PLAN_C - 4, PLAN_B + 4, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);

  // 2. Strictly DRY closed-shell carved bluestone horse watering trough + bronze filler spout
  g.box(TROUGH.x0, GRADE + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY - 1, TROUGH.z1, P.plinthXY, MAT_ASHLAR);
  g.box(TROUGH.x0, TROUGH.rimY, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, P.plinthTrim, MAT_ASHLAR);
  // Clean dry recessed stone cavity strictly above TROUGH.floorY (zero static water)
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  // Oak post & bronze filler spout on West end of trough
  g.box(TROUGH.x0 - 2, GRADE + 1, TROUGH.z0 + 4, TROUGH.x0, TROUGH.rimY + 5, TROUGH.z0 + 6, P.timberDark, MAT_TIMBER);
  g.box(TROUGH.x0, TROUGH.rimY + 1, TROUGH.z0 + 4, TROUGH.x0 + 3, TROUGH.rimY + 2, TROUGH.z0 + 6, P.bronze, MAT_BRASS);

  // Oak hitching posts & tie rail on front-west forecourt
  g.box(PLAN_A + 10, GRADE + 1, PLAN_D + 14, PLAN_A + 12, GRADE + 15, PLAN_D + 16, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A + 34, GRADE + 1, PLAN_D + 14, PLAN_A + 36, GRADE + 15, PLAN_D + 16, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A + 10, GRADE + 12, PLAN_D + 14, PLAN_A + 36, GRADE + 14, PLAN_D + 16, P.timberLight, MAT_TIMBER);
  g.box(PLAN_A + 10, GRADE + 15, PLAN_D + 14, PLAN_A + 12, GRADE + 16, PLAN_D + 16, P.iron, MAT_IRON);
  g.box(PLAN_A + 34, GRADE + 15, PLAN_D + 14, PLAN_A + 36, GRADE + 16, PLAN_D + 16, P.iron, MAT_IRON);
}

function buildTavernShellAndEastPorch(g, P) {
  // 1F Warm Lime Plaster Walls with Rusticated Bluestone Corner Quoins & Timber Belt Courses
  g.box(PLAN_A, GRADE + 17, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + 4, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, GRADE + 17, PLAN_D - 4, PLAN_B, FLOOR2_Y, PLAN_D, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, GRADE + 17, PLAN_C, PLAN_A + 4, FLOOR2_Y, PLAN_D, P.plasterZY, MAT_PLASTER);
  g.box(PLAN_B - 4, GRADE + 17, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, P.plasterZY, MAT_PLASTER);

  // Horizontal 1F timber sill & lintel belt bands
  for (const ty of [GRADE + 17, FLOOR2_Y - 1]) {
    g.box(PLAN_A, ty, PLAN_C, PLAN_B, ty, PLAN_C + 4, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A, ty, PLAN_D - 4, PLAN_B, ty, PLAN_D, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A, ty, PLAN_C, PLAN_A + 4, ty, PLAN_D, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B - 4, ty, PLAN_C, PLAN_B, ty, PLAN_D, P.timberDark, MAT_TIMBER);
  }

  // Alternating long-short rusticated bluestone corner quoins on 1F
  for (const [qx, qz, dxS, dzS] of [
    [PLAN_A, PLAN_C, 1, 1],
    [PLAN_B, PLAN_C, -1, 1],
    [PLAN_A, PLAN_D, 1, -1],
    [PLAN_B, PLAN_D, -1, -1],
  ]) {
    for (let y = GRADE + 17; y <= FLOOR2_Y - 4; y += 6) {
      const longX = ((y / 6) & 1) === 0;
      const lenX = longX ? 7 : 4;
      const lenZ = longX ? 4 : 7;
      g.box(
        Math.min(qx - dxS, qx + dxS * lenX),
        y,
        Math.min(qz - dzS, qz + dzS * lenZ),
        Math.max(qx - dxS, qx + dxS * lenX),
        y + 4,
        Math.max(qz - dzS, qz + dzS * lenZ),
        P.wallQuoin,
        MAT_ASHLAR,
      );
    }
  }

  // 2F 4-Way Jettied Overhang Timber Deck & Carved Oak Corbels (projects 4 voxels on all 4 sides)
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  g.box(jA, FLOOR2_Y - 3, jC, jB, FLOOR2_Y, jD, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A + 5, FLOOR2_Y, PLAN_C + 5, PLAN_B - 5, FLOOR2_Y, PLAN_D - 5, P.plankDeck, MAT_TIMBER);

  // Carved oak corbel brackets supporting the 4-way 2F jetty
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        g.box(x - 1, FLOOR2_Y - 8 + k, Math.min(zBase, zBase + side * proj), x + 1, FLOOR2_Y - 8 + k, Math.max(zBase, zBase + side * proj), P.timberDark, MAT_TIMBER);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        g.box(Math.min(xBase, xBase + side * proj), FLOOR2_Y - 8 + k, z - 1, Math.max(xBase, xBase + side * proj), FLOOR2_Y - 8 + k, z + 1, P.timberDark, MAT_TIMBER);
      }
    }
  }

  // 2F Half-Timbered Walls (plaster infill + proud dark-oak posts, rails & diagonal braces)
  g.box(jA, FLOOR2_Y + 1, jC, jB, PLATE_Y, jC + 3, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 1, jD - 3, jB, PLATE_Y, jD, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 1, jC, jA + 3, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);
  g.box(jB - 3, FLOOR2_Y + 1, jC, jB, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);

  // Horizontal timber wall rails at sill, mid-girt, and eave plate
  for (const ry of [FLOOR2_Y + 1, FLOOR2_Y + 22, PLATE_Y - 2]) {
    g.box(jA, ry, jC, jB, ry + 1, jC + 1, P.timberDark, MAT_TIMBER);
    g.box(jA, ry, jD - 1, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
    g.box(jA, ry, jC, jA + 1, ry + 1, jD, P.timberDark, MAT_TIMBER);
    g.box(jB - 1, ry, jC, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
  }
  // Vertical 2F oak corner & bay studs
  for (let x = jA; x <= jB; x += 18) {
    const x1 = Math.min(jB, x + 2);
    g.box(x, FLOOR2_Y + 1, jC, x1, PLATE_Y, jC + 1, P.timberDark, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, jD - 1, x1, PLATE_Y, jD, P.timberDark, MAT_TIMBER);
  }
  for (let z = jC; z <= jD; z += 16) {
    const z1 = Math.min(jD, z + 2);
    g.box(jA, FLOOR2_Y + 1, z, jA + 1, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
    g.box(jB - 1, FLOOR2_Y + 1, z, jB, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
  }
  // Upper diagonal oak knee braces in corner bays
  for (const [bx, dir] of [[jA + 2, 1], [jB - 2, -1]]) {
    for (let k = 0; k <= 10; k += 1) {
      g.box(bx + dir * k, PLATE_Y - 12 + k, jD - 1, bx + dir * k + 1, PLATE_Y - 11 + k, jD, P.timberDark, MAT_TIMBER);
      g.box(bx + dir * k, PLATE_Y - 12 + k, jC, bx + dir * k + 1, PLATE_Y - 11 + k, jC + 1, P.timberDark, MAT_TIMBER);
    }
  }

  // Clear interior air volumes for 1F taproom and 2F guest lodging hall
  g.clearBox(PLAN_A + 5, FLOOR1_Y + 1, PLAN_C + 5, PLAN_B - 5, FLOOR2_Y - 4, PLAN_D - 5);
  g.clearBox(jA + 4, FLOOR2_Y + 1, jC + 4, jB - 4, PLATE_Y - 2, jD - 4);

  // Heavy oak ceiling beams on 1F
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    g.box(PLAN_A + 5, FLOOR2_Y - 5, z - 1, PLAN_B - 5, FLOOR2_Y - 3, z + 1, P.timberDark, MAT_TIMBER);
  }

  // East (+X) Ale-Cellar Barrel Porch (1F) & Projecting Guest Balcony (2F)
  const ex1 = PLAN_B + 14;
  g.box(PLAN_B + 1, FLOOR2_Y - 2, 54, ex1, FLOOR2_Y + 1, 114, P.timberDark, MAT_TIMBER);
  g.box(PLAN_B + 1, FLOOR2_Y + 1, 55, ex1 - 1, FLOOR2_Y + 1, 113, P.plankDeck, MAT_TIMBER);
  for (const pz of [56, 84, 112]) {
    g.box(ex1 - 3, FLOOR1_Y + 1, pz - 2, ex1, FLOOR2_Y - 2, pz + 2, P.timberDark, MAT_TIMBER);
    g.box(ex1 - 4, FLOOR1_Y + 1, pz - 3, ex1 + 1, FLOOR1_Y + 6, pz + 3, P.plinthTrim, MAT_ASHLAR);
  }
  for (let bz = 56; bz <= 112; bz += 4) {
    g.box(ex1 - 1, FLOOR2_Y + 2, bz, ex1, FLOOR2_Y + 12, bz + 1, P.timberLight, MAT_TIMBER);
  }
  g.box(ex1 - 2, FLOOR2_Y + 12, 54, ex1, FLOOR2_Y + 14, 114, P.timberDark, MAT_TIMBER);
  g.box(PLAN_B + 1, FLOOR2_Y + 12, 54, ex1, FLOOR2_Y + 14, 56, P.timberDark, MAT_TIMBER);
  g.box(PLAN_B + 1, FLOOR2_Y + 12, 112, ex1, FLOOR2_Y + 14, 114, P.timberDark, MAT_TIMBER);
  for (const pz of [56, 84, 112]) {
    g.box(ex1 - 2, FLOOR2_Y + 14, pz - 1, ex1, PLATE_Y - 8, pz + 1, P.timberDark, MAT_TIMBER);
  }
  for (let step = 0; step <= 14; step += 1) {
    const ry = PLATE_Y - 2 - Math.floor(step * 0.6);
    g.box(jB + step, ry, 51, jB + step, ry + 1, 117, P.roofTile, MAT_TILE);
  }
  // Stacked oak ale casks on timber stillage under the East 1F porch
  for (const cz of [64, 78, 94, 106]) {
    g.box(PLAN_B + 3, FLOOR1_Y + 1, cz - 4, PLAN_B + 10, FLOOR1_Y + 2, cz + 4, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B + 3, FLOOR1_Y + 2, cz - 4, PLAN_B + 10, FLOOR1_Y + 10, cz + 4, P.crateWood, MAT_TIMBER);
    g.box(PLAN_B + 3, FLOOR1_Y + 4, cz - 4, PLAN_B + 10, FLOOR1_Y + 5, cz + 4, P.iron, MAT_FORGED);
    g.box(PLAN_B + 3, FLOOR1_Y + 8, cz - 4, PLAN_B + 10, FLOOR1_Y + 9, cz + 4, P.iron, MAT_FORGED);
  }
}

function buildWestHearthChimneyWithHollowFlue(g, P) {
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  // Battered cut-bluestone tavern hearth breast on West wall
  for (let y = 0; y <= 72; y += 1) {
    const halfX = y < 34 ? 11 : y < 56 ? 10 : 9;
    const halfZ = y < 34 ? 14 : y < 56 ? 12 : 10;
    const isStepCap = y === 34 || y === 56 || y === 72;
    g.box(
      cx - halfX,
      y,
      cz - halfZ,
      cx + halfX,
      y,
      cz + halfZ,
      isStepCap ? P.plinthTrim : P.plinthZY,
      MAT_ASHLAR,
    );
  }

  // Tapered iron-banded red-brick chimney shaft rising to CHIMNEY_TOP_Y = 180 (+10.25m)
  // Brick uses canonical MAT_TILE with ashlar brick brush
  for (let y = 73; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 120 ? 8 : y < 172 ? 7 : 8;
    const isBand = y === 96 || y === 128 || y === 156;
    const isCrownCap = y === CHIMNEY_TOP_Y;
    g.box(
      cx - half,
      y,
      cz - half,
      cx + half,
      y,
      cz + half,
      isCrownCap ? P.plinthTrim : P.brickZY,
      isCrownCap ? MAT_ASHLAR : MAT_TILE,
    );
    if (isBand) {
      g.box(cx - half, y, cz - half, cx + half, y, cz - half, P.iron, MAT_FORGED);
      g.box(cx - half, y, cz + half, cx + half, y, cz + half, P.iron, MAT_FORGED);
      g.box(cx - half, y, cz - half, cx - half, y, cz + half, P.iron, MAT_FORGED);
      g.box(cx + half, y, cz - half, cx + half, y, cz + half, P.iron, MAT_FORGED);
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED 7x7 HOLLOW SMOKE FLUE from 1F hearth out open crown
  g.clearBox(cx - CHIM.flueHalf, 24, cz - CHIM.flueHalf, cx + CHIM.flueHalf, CHIMNEY_TOP_Y + 2, cz + CHIM.flueHalf);

  // 1F Interior roasting hearth opening on East face of chimney breast
  g.clearBox(cx + 2, FLOOR1_Y + 2, cz - 8, PLAN_A + 8, FLOOR1_Y + 22, cz + 8);
  g.box(cx - 2, FLOOR1_Y + 2, cz - 5, cx + 5, FLOOR1_Y + 5, cz + 5, P.hearthGlow, MAT_LAMP);
  g.box(cx, FLOOR1_Y + 5, cz - 3, cx + 3, FLOOR1_Y + 6, cz + 3, P.emberCore, MAT_LAMP);
  g.box(cx + 4, FLOOR1_Y + 9, cz - 7, cx + 5, FLOOR1_Y + 10, cz + 7, P.iron, MAT_FORGED);
  // Carved oak mantelpiece beam above interior hearth
  g.box(PLAN_A + 4, FLOOR1_Y + 23, cz - 11, PLAN_A + 9, FLOOR1_Y + 26, cz + 11, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A + 4, FLOOR1_Y + 26, cz - 12, PLAN_A + 10, FLOOR1_Y + 27, cz + 12, P.timberLight, MAT_TIMBER);
}

function buildTerracottaRoofAndDormers(g, P, glassSpecs) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    const isEaveSlate = dist >= halfSpanZ - 6;
    const roofMatFn = isEaveSlate ? P.roofSlate : P.roofTile;
    for (let x = eaveA; x <= eaveB; x += 1) {
      if (x >= CHIM.cx - 9 && x <= CHIM.cx + 9 && z >= CHIM.cz - 9 && z <= CHIM.cz + 9) continue;
      g.set(x, roofY, z, roofMatFn(x, roofY, z), MAT_TILE);
      g.set(x, roofY - 1, z, P.timberDark(x, roofY - 1, z), MAT_TIMBER);
      g.set(x, roofY - 2, z, P.timberDark(x, roofY - 2, z), MAT_TIMBER);
    }
    // West & East half-timber gable triangles
    if (z >= jC && z <= jD && roofY - 2 > PLATE_Y) {
      g.box(jA, PLATE_Y + 1, z, jA + 2, roofY - 2, z, P.plasterZY, MAT_PLASTER);
      g.box(jB - 2, PLATE_Y + 1, z, jB, roofY - 2, z, P.plasterZY, MAT_PLASTER);
      if (Math.abs((z - PLAN_ZMID) % 14) <= 1) {
        g.box(jA, PLATE_Y + 1, z, jA, roofY - 2, z, P.timberDark, MAT_TIMBER);
        g.box(jB, PLATE_Y + 1, z, jB, roofY - 2, z, P.timberDark, MAT_TIMBER);
      }
      if (roofY - 2 >= PLATE_Y + 15) {
        g.box(jA, PLATE_Y + 14, z, jA, PLATE_Y + 15, z, P.timberDark, MAT_TIMBER);
        g.box(jB, PLATE_Y + 14, z, jB, PLATE_Y + 15, z, P.timberDark, MAT_TIMBER);
      }
    }
  }

  // Exposed dark-oak eave rafter tails along front & rear overhangs
  for (let rx = eaveA + 4; rx <= eaveB - 4; rx += 10) {
    g.box(rx, PLATE_Y - 2, eaveC + 1, rx + 1, PLATE_Y, jC, P.timberDark, MAT_TIMBER);
    g.box(rx, PLATE_Y - 2, jD, rx + 1, PLATE_Y, eaveD - 1, P.timberDark, MAT_TIMBER);
  }

  // Blue-slate ridge cap beam & wrought-iron/bronze roof finials
  g.box(eaveA - 1, RIDGE_Y, PLAN_ZMID - 1, eaveB + 1, RIDGE_Y + 2, PLAN_ZMID + 1, P.roofRidge, MAT_TILE);
  for (const fx of [eaveA, eaveB]) {
    g.box(fx - 1, RIDGE_Y + 3, PLAN_ZMID - 1, fx + 1, RIDGE_Y + 9, PLAN_ZMID + 1, P.iron, MAT_FORGED);
    g.box(fx, RIDGE_Y + 9, PLAN_ZMID, fx, RIDGE_Y + 11, PLAN_ZMID, P.bronze, MAT_BRASS);
  }

  // Twin Front (+Z) & Twin Rear (-Z) Pitched Roof Dormers carved strictly AFTER roof loop
  for (const side of [-1, 1]) {
    const face = side > 0 ? 'front' : 'rear';
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 20 : jC + 20;
    const za = Math.min(faceZ, innerZ);
    const zb = Math.max(faceZ, innerZ);
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 20;
      g.box(dx - 9, yBase, za, dx + 9, yTop, zb, P.plasterXY, MAT_PLASTER);
      g.box(dx - 9, yBase, Math.min(faceZ, faceZ + side), dx - 8, yTop, Math.max(faceZ, faceZ + side), P.timberDark, MAT_TIMBER);
      g.box(dx + 8, yBase, Math.min(faceZ, faceZ + side), dx + 9, yTop, Math.max(faceZ, faceZ + side), P.timberDark, MAT_TIMBER);
      g.box(dx - 7, yBase + 1, Math.min(faceZ, faceZ + side * 2), dx + 7, yBase + 2, Math.max(faceZ, faceZ + side * 2), P.plinthTrim, MAT_ASHLAR);
      // Solid dormer pediment gable & pitched slate-edged terracotta roof (grounded to yTop, never pruned)
      const zRoof0 = Math.min(faceZ + side * 3, innerZ);
      const zRoof1 = Math.max(faceZ + side * 3, innerZ);
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 6 - Math.round(Math.abs(rx) * 0.6);
        if (Math.abs(rx) <= 9 && dy > yTop) {
          g.box(dx + rx, yTop, za, dx + rx, dy - 1, zb, P.plasterXY, MAT_PLASTER);
        }
        const roofCol = Math.abs(rx) <= 1 ? P.roofRidge : P.roofSlate;
        g.box(dx + rx, dy, zRoof0, dx + rx, dy + 1, zRoof1, roofCol, MAT_TILE);
      }
      // Timber bargeboard framing dormer gable face
      for (let rx = -10; rx <= 10; rx += 1) {
        const dy = yTop + 6 - Math.round(Math.abs(rx) * 0.6);
        g.box(dx + rx, dy - 1, faceZ + side * 2, dx + rx, dy, faceZ + side * 2, P.timberDark, MAT_TIMBER);
      }
      // Clear dormer cavity strictly AFTER dormer shell & roof (>= 5 vox behind faceZ)
      clearWall(g, face, faceZ, dx - 5, yBase + 3, -5, dx + 5, yTop - 3, 2);
      // Warm interior glow backing at d = -5 & flush mullion at d = 0
      const dStamp = semanticWallFrame(g, face, faceZ, MAT_TIMBER);
      dStamp(dx - 4, yBase + 4, -5, dx + 4, yTop - 4, -5, P.windowGlow, MAT_LAMP);
      dStamp(dx, yBase + 3, 0, dx, yTop - 3, 0, P.timberDark, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: faceZ,
        u: dx + 0.5,
        v: (yBase + yTop) * 0.5,
        d: -2.4,
        size: [r4(10 * VS), r4(10 * VS)],
        tint: 0xffd98a,
      });
    }
  }
}

function buildFrontPorchAndSignboard(g, P, clothSpecs) {
  // Vaulted front tavern portal (clear 2.0m wide x 2.25m tall)
  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  steppedPier(frontStamp, { center: PLAN_MID - 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 28,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 5,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.bronze,
  });

  // Carve portal strictly AFTER archRing so walkthrough is >= 2.25m clear
  g.clearBox(PLAN_MID - DOOR_HALF, FLOOR1_Y + 1, PLAN_D - 6, PLAN_MID + DOOR_HALF, FLOOR1_Y + 28, PLAN_D + 5);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.55);
    g.clearBox(PLAN_MID + dx, FLOOR1_Y + 28, PLAN_D - 6, PLAN_MID + dx, FLOOR1_Y + 28 + ah, PLAN_D + 5);
  }

  // Open heavy oak tavern double doors with forged iron strap hinges
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? PLAN_MID - DOOR_HALF : PLAN_MID + DOOR_HALF - 2;
    const x1 = s < 0 ? PLAN_MID - DOOR_HALF + 2 : PLAN_MID + DOOR_HALF;
    g.box(x0, FLOOR1_Y + 2, PLAN_D + 1, x1, FLOOR1_Y + 27, PLAN_D + 10, P.timberDark, MAT_TIMBER);
    g.box(x0, FLOOR1_Y + 8, PLAN_D + 2, x1, FLOOR1_Y + 9, PLAN_D + 9, P.iron, MAT_FORGED);
    g.box(x0, FLOOR1_Y + 20, PLAN_D + 2, x1, FLOOR1_Y + 21, PLAN_D + 9, P.iron, MAT_FORGED);
  }

  // Projecting stone-stepped timber porch portico (z = PLAN_D..PLAN_D + 18)
  g.box(PLAN_MID - 24, GRADE + 1, PLAN_D + 1, PLAN_MID + 24, FLOOR1_Y, PLAN_D + 14, P.plinthXY, MAT_ASHLAR);
  g.box(PLAN_MID - 20, GRADE, PLAN_D + 15, PLAN_MID + 20, GRADE + 1, PLAN_D + 18, P.plinthTrim, MAT_ASHLAR);
  for (const px of [PLAN_MID - 22, PLAN_MID + 22]) {
    g.box(px - 2, FLOOR1_Y + 1, PLAN_D + 11, px + 2, FLOOR2_Y - 12, PLAN_D + 15, P.timberDark, MAT_TIMBER);
    g.box(px - 3, FLOOR1_Y + 1, PLAN_D + 10, px + 3, FLOOR1_Y + 6, PLAN_D + 16, P.plinthTrim, MAT_ASHLAR);
  }
  // Porch header beam supporting central hanging kinetic lantern (`LANTERN_NODE`)
  g.box(PLAN_MID - 22, FLOOR2_Y - 12, PLAN_D + 12, PLAN_MID + 22, FLOOR2_Y - 10, PLAN_D + 14, P.timberDark, MAT_TIMBER);
  g.box(PLAN_MID, 62, 149, PLAN_MID + 1, FLOOR2_Y - 10, 150, P.iron, MAT_FORGED);

  // Gabled terracotta timber porch roof
  for (let dx = -26; dx <= 26; dx += 1) {
    const py = FLOOR2_Y + 2 - Math.round(Math.abs(dx) * 0.52);
    g.box(PLAN_MID + dx, py, PLAN_D, PLAN_MID + dx, py, PLAN_D + 18, P.roofTile, MAT_TILE);
    g.box(PLAN_MID + dx, py - 1, PLAN_D, PLAN_MID + dx, py - 1, PLAN_D + 18, P.timberDark, MAT_TIMBER);
  }
  g.box(PLAN_MID - 1, FLOOR2_Y + 2, PLAN_D, PLAN_MID + 1, FLOOR2_Y + 4, PLAN_D + 19, P.roofRidge, MAT_TILE);

  // Cantilevered wrought-iron bracket arm at front-west porch corner (holds separable kinetic `SIGN_NODE`)
  const sx = PLAN_MID - 26; // 82
  const sy = FLOOR2_Y - 6; // 64
  g.box(sx - 8, sy, 149, sx + 4, sy + 1, 150, P.iron, MAT_FORGED);
  g.box(sx + 2, sy - 6, 149, sx + 4, sy, 150, P.iron, MAT_FORGED);
  g.box(sx - 3, sy - 1, 149, sx - 2, sy, 150, P.bronze, MAT_BRASS);

  // Warm porch wall lanterns flanking entrance
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    g.box(lx - 1, FLOOR1_Y + 22, PLAN_D + 15, lx + 1, FLOOR1_Y + 26, PLAN_D + 17, P.windowGlow, MAT_LAMP);
    g.box(lx - 2, FLOOR1_Y + 26, PLAN_D + 14, lx + 2, FLOOR1_Y + 27, PLAN_D + 18, P.iron, MAT_FORGED);
    g.box(lx - 2, FLOOR1_Y + 21, PLAN_D + 14, lx + 2, FLOOR1_Y + 21, PLAN_D + 18, P.bronze, MAT_BRASS);
  }

  // Rear (-Z) service doorway to kitchen yard
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  archRing(rearStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 24,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.bronze,
  });
  g.clearBox(PLAN_MID - 10, FLOOR1_Y + 1, PLAN_C - 5, PLAN_MID + 10, FLOOR1_Y + 34, PLAN_C + 6);

  // 4 Striped Tavern Banners mounted strictly on solid window-free 2F wall piers
  // Crossbar at wallZ + dir * 1 with brass collars at dx = -3, 0, +3; top flush at rodY -> 0.00 pin gap & declipped: 0
  const jC = PLAN_C - 4; // 28
  const jD = PLAN_D + 4; // 140
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(22 * VS); // 1.375m
  const bannerSpecs = [
    { gx: 84, rodY: PLATE_Y - 12, wallZ: jD, dir: 1, tint: PAL.bannerBlue },
    { gx: 132, rodY: PLATE_Y - 12, wallZ: jD, dir: 1, tint: PAL.bannerLinen },
    { gx: 82, rodY: PLATE_Y - 10, wallZ: jC, dir: -1, tint: PAL.bannerBlue },
    { gx: 134, rodY: PLATE_Y - 10, wallZ: jC, dir: -1, tint: PAL.bannerCrimson },
  ];
  bannerSpecs.forEach((b, idx) => {
    const barZ = b.wallZ + b.dir * 1;
    const backingOuterZ = b.dir > 0 ? b.wallZ + 1 : b.wallZ;
    g.box(b.gx - 4, b.rodY, barZ, b.gx + 4, b.rodY + 1, barZ, P.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      g.box(b.gx + dx, b.rodY, barZ, b.gx + dx, b.rodY + 1, barZ, P.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [b.gx + 0.5, b.rodY - (banH * 0.5) / VS, backingOuterZ + b.dir * 0.72],
      rotation: [0, b.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
      phase: r3(idx * 0.85 + 0.2),
    });
  });
}

function buildFourFacadeRelief(g, P, glassSpecs) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped corner stone piers on all 4 facades (1F)
  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  }
  for (const px of [PLAN_A + 38, PLAN_B - 38]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.plinthXY, trim: P.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
  }

  // Front (+Z) 1F & 2F shuttered mullioned windows
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveRecessedWindow(g, 'front', PLAN_D, wx, GRADE + 20, 7, 20, P, glassSpecs);
    carveRecessedWindow(g, 'front', jD, wx, FLOOR2_Y + 10, 7, 22, P, glassSpecs);
  }
  carveRecessedWindow(g, 'front', jD, PLAN_MID, FLOOR2_Y + 10, 9, 22, P, glassSpecs);

  // Rear (-Z) 1F & 2F shuttered mullioned windows
  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    carveRecessedWindow(g, 'rear', PLAN_C, wx, GRADE + 20, 7, 20, P, glassSpecs);
    carveRecessedWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, P, glassSpecs);
  }
  carveRecessedWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, P, glassSpecs);

  // Rear (-Z) 2F timber pilasters, stringcourses, 1F kitchen porch hood & 2F balcony
  for (const px of [PLAN_A + 4, PLAN_A + 44, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 44, PLAN_B - 4]) {
    g.box(px - 2, FLOOR2_Y + 1, jC - 3, px + 2, PLATE_Y, jC - 1, P.timberDark, MAT_TIMBER);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    g.box(jA, sy, jC - 2, jB, sy + 1, jC - 1, P.timberLight, MAT_TIMBER);
  }
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    g.box(px - 2, FLOOR1_Y + 1, PLAN_C - 12, px + 2, FLOOR2_Y - 12, PLAN_C - 9, P.timberDark, MAT_TIMBER);
    g.box(px - 3, FLOOR1_Y + 1, PLAN_C - 13, px + 3, FLOOR1_Y + 6, PLAN_C - 8, P.plinthTrim, MAT_ASHLAR);
  }
  for (let step = 0; step <= 13; step += 1) {
    const py = FLOOR2_Y - 4 - Math.floor(step * 0.55);
    g.box(PLAN_MID - 20, py, PLAN_C - step, PLAN_MID + 20, py + 1, PLAN_C - step, P.roofTile, MAT_TILE);
  }
  g.box(PLAN_MID - 18, FLOOR2_Y - 1, jC - 8, PLAN_MID + 18, FLOOR2_Y + 1, jC - 1, P.timberDark, MAT_TIMBER);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    g.box(bx, FLOOR2_Y + 2, jC - 8, bx + 1, FLOOR2_Y + 11, jC - 7, P.timberLight, MAT_TIMBER);
  }
  g.box(PLAN_MID - 18, FLOOR2_Y + 11, jC - 8, PLAN_MID + 18, FLOOR2_Y + 13, jC - 6, P.timberDark, MAT_TIMBER);

  // West (-X) 1F & 2F shuttered mullioned windows flanking great chimney breast
  for (const wz of [54, 114]) {
    carveRecessedWindow(g, 'left', PLAN_A, wz, GRADE + 20, 6, 20, P, glassSpecs);
    carveRecessedWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, P, glassSpecs);
  }
  // East (+X) 1F & 2F shuttered windows + 2F balcony doorway
  for (const wz of [54, 114]) {
    carveRecessedWindow(g, 'right', PLAN_B, wz, GRADE + 20, 6, 20, P, glassSpecs);
    carveRecessedWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, P, glassSpecs);
  }
  g.clearBox(jB - 4, FLOOR2_Y + 1, PLAN_ZMID - 8, jB + 2, FLOOR2_Y + 32, PLAN_ZMID + 8);
  g.box(jB - 1, FLOOR2_Y + 32, PLAN_ZMID - 10, jB + 1, FLOOR2_Y + 34, PLAN_ZMID + 10, P.timberDark, MAT_TIMBER);

  // Projecting 2F oak half-timber pilasters & horizontal stringcourses on West & East facades
  for (const pz of [34, 68, 100, 134]) {
    g.box(jA - 3, FLOOR2_Y + 1, pz - 2, jA - 1, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
    g.box(jB + 1, FLOOR2_Y + 1, pz - 2, jB + 3, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    g.box(jA - 2, sy, jC, jA - 1, sy + 1, jD, P.timberLight, MAT_TIMBER);
    g.box(jB + 1, sy, jC, jB + 2, sy + 1, jD, P.timberLight, MAT_TIMBER);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    const zMid = side < 0 ? PLAN_ZMID + 18 : PLAN_ZMID;
    g.box(gx0, PLATE_Y + 2, zMid - 10, gx1, PLATE_Y + 16, zMid + 10, P.timberDark, MAT_TIMBER);
    g.clearBox(side < 0 ? gx0 : gx0 + 1, PLATE_Y + 5, zMid - 7, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 13, zMid + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 12; ly += 3) {
      g.box(gx0 + 1, ly, zMid - 7, gx1 - 1, ly, zMid + 7, P.timberLight, MAT_TIMBER);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 23 - Math.round(Math.abs(dz) * 0.58);
      g.box(gx0 - (side < 0 ? 1 : 0), hy, zMid + dz, gx1 + (side > 0 ? 1 : 0), hy + 1, zMid + dz, P.roofTile, MAT_TILE);
    }
  }
}

function buildInteriorTaproomAndLodging(g, P) {
  // 1. 1F Taproom Bar Counter along North wall + brass ale taps + racked casks
  g.box(58, FLOOR1_Y + 1, 52, 116, FLOOR1_Y + 13, 56, P.timberDark, MAT_TIMBER);
  g.box(56, FLOOR1_Y + 13, 50, 118, FLOOR1_Y + 15, 58, P.plankDeck, MAT_TIMBER);
  for (const bx of [66, 82, 98]) {
    g.box(bx - 1, FLOOR1_Y + 16, 53, bx + 1, FLOOR1_Y + 18, 54, P.bronze, MAT_BRASS);
    g.box(bx - 4, FLOOR1_Y + 2, 40, bx + 4, FLOOR1_Y + 10, 47, P.crateWood, MAT_TIMBER);
    g.box(bx - 4, FLOOR1_Y + 5, 40, bx + 4, FLOOR1_Y + 6, 47, P.iron, MAT_FORGED);
  }
  // 1F Ale Pantry iron-banded strongbox west of bar
  g.box(46, FLOOR1_Y + 1, 40, 56, FLOOR1_Y + 9, 48, P.timberLight, MAT_TIMBER);
  g.box(46, FLOOR1_Y + 4, 40, 56, FLOOR1_Y + 5, 48, P.iron, MAT_FORGED);
  g.box(50, FLOOR1_Y + 6, 48, 52, FLOOR1_Y + 7, 49, P.bronze, MAT_BRASS);

  // Two oak banquet tables & benches in 1F common hall
  for (const tx of [74, 126]) {
    g.box(tx - 12, FLOOR1_Y + 1, 86, tx + 12, FLOOR1_Y + 10, 98, P.timberDark, MAT_TIMBER);
    g.box(tx - 14, FLOOR1_Y + 10, 84, tx + 14, FLOOR1_Y + 11, 100, P.plankDeck, MAT_TIMBER);
    g.box(tx - 11, FLOOR1_Y + 1, 76, tx + 11, FLOOR1_Y + 6, 80, P.crateWood, MAT_TIMBER);
    g.box(tx - 11, FLOOR1_Y + 1, 104, tx + 11, FLOOR1_Y + 6, 108, P.crateWood, MAT_TIMBER);
    g.box(tx - 1, FLOOR1_Y + 12, 91, tx + 1, FLOOR1_Y + 15, 93, P.windowGlow, MAT_LAMP);
  }

  // 2. Solid interior oak staircase along North-East wall (x = 150..170, z = 40..84)
  g.clearBox(146, FLOOR2_Y - 4, 40, 172, FLOOR2_Y + 2, 84);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    g.box(150, FLOOR1_Y + 1, sz - 2, 170, sy - 1, sz, P.timberDark, MAT_TIMBER);
    g.box(150, sy, sz - 2, 170, sy, sz, P.plankDeck, MAT_TIMBER);
  }
  for (let bz = 40; bz <= 84; bz += 4) {
    g.box(145, FLOOR2_Y + 1, bz, 146, FLOOR2_Y + 11, bz, P.timberDark, MAT_TIMBER);
  }
  g.box(145, FLOOR2_Y + 11, 40, 147, FLOOR2_Y + 12, 84, P.timberLight, MAT_TIMBER);

  // 3. 2F Six-Bed Craftsman Guest Lodging Hall (3 North bunks + 3 South bunks)
  const bunkXs = [54, 86, 118];
  bunkXs.forEach((bx, bi) => {
    const qN = bi % 2 === 0 ? P.quiltBlue : P.quiltCrimson;
    const qS = bi % 2 === 0 ? P.quiltCrimson : P.quiltBlue;
    // North bunk
    g.box(bx - 9, FLOOR2_Y + 1, PLAN_C + 6, bx + 9, FLOOR2_Y + 7, PLAN_C + 24, P.timberDark, MAT_TIMBER);
    g.box(bx - 7, FLOOR2_Y + 7, PLAN_C + 8, bx + 7, FLOOR2_Y + 9, PLAN_C + 22, qN, MAT_SILK);
    g.box(bx - 6, FLOOR2_Y + 9, PLAN_C + 8, bx + 6, FLOOR2_Y + 10, PLAN_C + 13, P.quiltCream, MAT_FABRIC);
    // South bunk
    g.box(bx - 9, FLOOR2_Y + 1, PLAN_D - 24, bx + 9, FLOOR2_Y + 7, PLAN_D - 6, P.timberDark, MAT_TIMBER);
    g.box(bx - 7, FLOOR2_Y + 7, PLAN_D - 22, bx + 7, FLOOR2_Y + 9, PLAN_D - 8, qS, MAT_SILK);
    g.box(bx - 6, FLOOR2_Y + 9, PLAN_D - 13, bx + 6, FLOOR2_Y + 10, PLAN_D - 8, P.quiltCream, MAT_FABRIC);
  });
  // Warm hallway lantern on 2F central timber post
  g.box(PLAN_MID - 1, FLOOR2_Y + 16, PLAN_ZMID - 1, PLAN_MID + 1, FLOOR2_Y + 20, PLAN_ZMID + 1, P.windowGlow, MAT_LAMP);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildTankardSignboardGrid(P) {
  // Root coords: x = 74..84 (11), y = 52..63 (12), z = 148..151 (4) -> offset [74, 52, 148]
  const sg = new VoxelCraftGrid(11, 12, 4, { voxelSizeMeters: VS });
  // Iron hanger chains at top
  sg.box(2, 9, 1, 2, 11, 2, P.iron, MAT_FORGED);
  sg.box(8, 9, 1, 8, 11, 2, P.iron, MAT_FORGED);
  // Carved oak signboard plank + wrought-iron border
  sg.box(0, 1, 1, 10, 9, 2, P.timberDark, MAT_TIMBER);
  sg.box(0, 1, 1, 10, 1, 2, P.iron, MAT_FORGED);
  sg.box(0, 9, 1, 10, 9, 2, P.iron, MAT_FORGED);
  // Embossed gilded bronze tankard emblem on both faces
  sg.box(3, 3, 0, 7, 7, 3, P.bronze, MAT_BRASS);
  sg.box(7, 4, 1, 8, 6, 2, P.bronze, MAT_BRASS);
  return sg;
}

function buildPorchLanternGrid(P) {
  // Root coords: x = 106..110 (5), y = 52..61 (10), z = 147..151 (5) -> offset [106, 52, 147]
  const sg = new VoxelCraftGrid(5, 10, 5, { voxelSizeMeters: VS });
  sg.box(2, 7, 2, 2, 9, 2, P.iron, MAT_FORGED);
  sg.box(0, 6, 0, 4, 6, 4, P.bronze, MAT_BRASS);
  sg.box(1, 2, 1, 3, 5, 3, P.windowGlow, MAT_LAMP);
  sg.box(0, 1, 0, 4, 1, 4, P.iron, MAT_FORGED);
  sg.box(2, 0, 2, 2, 0, 2, P.bronze, MAT_BRASS);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,11.3125,8.625],"options":["plan_primary","plan_alt"]},{"id":"tavern_oak_stair","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"tavern_oak_stair_alt","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,6.5,4],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_room_1f","floorId":0,"kind":"hall","x":0,"z":-0.25,"hx":4.25,"hz":3,"floorY":0.125,"ceiling":3.125},{"roomId":"guest_lodging_hall_2f","floorId":1,"kind":"gallery","x":0,"z":-0.25,"hx":4.25,"hz":3,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"tavern_oak_stair","kind":"stair","from":"tavern_common_room_1f","to":"guest_lodging_hall_2f"}],"targets":[{"id":"common_room_focus","kind":"room","at":[0,0.125,0]},{"id":"lodging_hall_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_room_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_room_1f","floorId":0,"kind":"hall","x":0,"z":0.25,"hx":4.25,"hz":3,"floorY":0.125,"ceiling":3.125},{"roomId":"guest_lodging_hall_2f","floorId":1,"kind":"gallery","x":0,"z":0.25,"hx":4.25,"hz":3,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"tavern_oak_stair_alt","kind":"stair","from":"tavern_common_room_1f","to":"guest_lodging_hall_2f"}],"targets":[{"id":"common_room_focus","kind":"room","at":[0,0.125,0]},{"id":"lodging_hall_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_room_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0.125,-1.4],[0,3.375,1.4]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0.125,1.4],[0,3.375,-1.4]]}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeTavernPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndHorseTrough(g, P);
  buildTavernShellAndEastPorch(g, P);
  buildWestHearthChimneyWithHollowFlue(g, P);
  buildTerracottaRoofAndDormers(g, P, glassSpecs);
  buildFrontPorchAndSignboard(g, P, clothSpecs);
  buildFourFacadeRelief(g, P, glassSpecs);
  buildInteriorTaproomAndLodging(g, P);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const signBuilt = buildKineticSubmesh(SIGN_NODE, buildTankardSignboardGrid(P), [74, 52, 148], [79.5, 64.0, 149.5], occ, lodLevel, ctx);
  const lanternBuilt = buildKineticSubmesh(LANTERN_NODE, buildPorchLanternGrid(P), [106, 52, 147], [PLAN_MID + 0.5, 62.0, 149.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: lanternBuilt.pivotWorld }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(signBuilt.node, lanternBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);
  h.fluidContainers = fluidContainers;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
