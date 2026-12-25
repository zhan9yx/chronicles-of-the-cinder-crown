/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_tavern_t3.js
 * Unified Single Gold Version (Batch L2-Arch #37) — Golden Wheat-Sheaf Grand Tavern Tier 3:
 * `c7_town_tavern_t3` (黄金麦穗大酒馆 / Golden Wheat-Sheaf Grand Tavern).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent bluestone ashlar, warm cream plaster, oak half-timbering, terracotta
 *   and slate roofing, and iron-banded brick hearth chimney (`MAT_TILE`) tuned for >= 85% LOD0
 *   retention, <= 5 MB strict Atlas GLB, and true LOD1 downsampling (`lod1Verts < lod0Verts`).
 * - Slope-ready 1.0m solid bluestone foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.0m` with
 *   single-shift guard), ~119 m^2 footprint (>= 110 m^2 monotonic T3 > T2), grand south tavern
 *   steps, strictly DRY closed-shell stone horse watering trough (`fluidContainers` `capacityL: 420`,
 *   zero baked water), West ale-cask brewing yard, and East banquet casks.
 * - Grand 3-story tavern shell: vaulted south bluestone portal (`2.25m x 2.375m` clear) + rear
 *   service arch + West brew-yard side door framed via `ArchitecturalRelief` (`steppedPier`,
 *   `archRing` with 8-arg `semanticWallFrame`), projecting 2F Front & East timber banquet balconies
 *   with knee braces, jettied 3F half-timber artisan suite story, bronze stringcourses, terracotta
 *   and slate gable roof with 4 carved dormers, central glowing gilded lantern cupola, and West
 *   roasting hearth chimney with TRUE continuous `5x5` hollow vertical flue to +12.25m.
 * - Zero occluded glass across all 30 windows/dormers/cupola (`+0.5 + sign * d` offset), zero
 *   floating/dropped/shifted/declipped cloth across 6 solid-pier crimson/gold banners (`<= 0xf0`
 *   RGB channels), and 3 separable compact `VoxelCraftGrid` kinetic submeshes (`tavern_front_oak_door`,
 *   `tavern_wheat_signboard`, `tavern_cupola_weathervane`).
 * - Reconciled 6-socket / 6-port union (`la28 + p3b`), `storageProfile` (`slots: 16`), `roomKit`,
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

export const id = 'c7_town_tavern_t3';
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

const FRONT_DOOR_NODE = 'tavern_front_oak_door';
const SIGNBOARD_NODE = 'tavern_wheat_signboard';
const WEATHERVANE_NODE = 'tavern_cupola_weathervane';

const DIM_X = 232;
const DIM_Y = 228;
const DIM_Z = 176;

// Main 3-story tavern footprint: 177 x 101 vox; occupied foundation 210 x 145 vox (~118.9 m^2 >= 110 m^2)
const A = 28;
const B = 204;
const C = 32;
const D = 132;
const MID_X = 116;
const MID_Z = 82;

const FLOOR1_Y = 20; // +0.25m flagged taproom banquet floor
const FLOOR2_Y = 70; // +3.375m 2F banquet gallery floor
const FLOOR3_Y = 116; // +6.25m 3F artisan guest suite floor
const PLATE_Y = 154; // +8.625m copper-trimmed roof eave plate
const RIDGE_Y = 192; // +11.00m grand roof ridge
const CHIMNEY_TOP_Y = 212; // +12.25m iron-banded brick hearth chimney crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Front-East dry-carved stone horse watering trough (strictly zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 158,
  x1: 190,
  z0: 146,
  z1: 156,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Nominal occupied center: X = 12..221 (210 vox -> cx = 117.0), Z = 18..162 (145 vox -> cz = 90.5)
const NOM_CX = 117.0;
const NOM_CZ = 90.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.25m
const F2_M = nomY(FLOOR2_Y); // +3.375m
const F3_M = nomY(FLOOR3_Y); // +6.25m
const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.125m
const STORY2_M = r4((FLOOR3_Y - FLOOR2_Y) * VS); // 2.875m
const STORY3_M = r4((PLATE_Y - FLOOR3_Y) * VS); // 2.375m

const DOOR_HALF = 18; // 36 vox = 2.25m clear width
const DOOR_H = 38; // 38 vox = 2.375m clear height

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
  bannerCrimson: 0x9c2f36, // RGB <= 0xf0
  bannerGold: 0xdcb85e, // RGB <= 0xf0
  bannerCream: 0xe4dcc8, // RGB <= 0xf0
  metalIron: 0x333943,
  metalBronze: 0xc99c47,
  goldWheat: 0xe8bc40,
  windowGlow: 0xffcc70,
  hearthGlow: 0xff6624,
  emberCore: 0xffbe4a,
  quiltBlue: 0x3a5d75,
  quiltCrimson: 0x99353c,
});

const waterBasinDescriptor = Object.freeze({
  id: 'tavern_t3_front_horse_trough',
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
    x: nomX(TROUGH.x1 - 3),
    y: nomY(TROUGH.floorY + 1),
    z: nomZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tavern_t3_front_horse_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    bounds: Object.freeze({
      min: Object.freeze({ x: waterBasinDescriptor.minX, y: waterBasinDescriptor.floorY, z: waterBasinDescriptor.minZ }),
      max: Object.freeze({ x: waterBasinDescriptor.maxX, y: waterBasinDescriptor.rimY, z: waterBasinDescriptor.maxZ }),
    }),
  }),
]);

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'tavern_t3_west_roasting_hearth',
    room: 'grand_taproom_banquet_hall_1f',
    throughFlue: true,
    flueClearVoxels: 5,
    fireboxCenter: Object.freeze({ x: nomX(26), y: nomY(FLOOR1_Y + 7), z: nomZ(MID_Z) }),
    flueBounds: Object.freeze({
      minX: nomX(21),
      maxX: nomX(25),
      minZ: nomZ(MID_Z - 2),
      maxZ: nomZ(MID_Z + 2),
      baseY: nomY(FLOOR1_Y + 4),
      topY: nomY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 3,
  floors: 3,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.125,
  depthM: 9.0625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'grand_vaulted_tavern_portal_and_2f_banquet_balcony',
      planeCoordM: 4.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.125,
      flushFace: false,
      cornerType: 'stepped_bluestone_buttresses',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'brewery_service_arch_rear',
      planeCoordM: -4.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.125,
      flushFace: false,
      cornerType: 'stepped_bluestone_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_brewing_yard_and_roasting_chimney_flank',
      planeCoordM: -6.5625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'battered_hearth_chimney',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_guest_balcony_and_cask_terrace',
      planeCoordM: 6.5625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'cantilevered_banquet_balcony',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_tavern_portal',
      portId: 'main_tavern_portal',
      role: 'south_grand_tavern_portal',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_tavern_t3',
      minX: -6.5625,
      maxX: 6.5625,
      minZ: -4.5313,
      maxZ: 4.5313,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_cut_bluestone_podium_with_dry_trough_and_brew_yard',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tavern_t3_bluestone_podium',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_t3_bluestone_ground_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_civic_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([F1_M, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_t3_half_timber_upper_storeys',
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
      id: 'fix_tavern_wheat_signboard',
      kind: 'hanging_signboard',
      at: Object.freeze([nomX(MID_X + 27.5), nomY(FLOOR2_Y - 6), nomZ(D + 13.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(FLOOR2_Y - 19),
    }),
    Object.freeze({
      id: 'fix_tavern_cupola_weathervane',
      kind: 'rooftop_weathervane',
      at: Object.freeze([nomX(MID_X + 0.5), nomY(RIDGE_Y + 21), nomZ(MID_Z + 0.5)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: nomY(RIDGE_Y + 21),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 715,
  name: '黄金麦穗大酒馆',
  nameEn: 'Golden Wheat-Sheaf Grand Tavern',
  lore: '精工条石底座托起铜饰飞檐三层回廊酒楼，外挂镀金麦穗锻铁酒爵招牌并设酿酒侧院与饮马石槽，可同席款待十四名各地名匠。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  buildingRole: 'territory_tavern_t3',
  stories: 3,
  doorClearWidthM: r4(DOOR_HALF * 2 * VS),
  doorClearHeightM: r4(DOOR_H * VS),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([210, 224, 145]),
  minY: ORIGIN_Y,
  waterBasin: waterBasinDescriptor,
  tags: Object.freeze(['territory_kit', 'town_tavern', 'tier_3', 'banquet_hall', 'recruitment']),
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
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, F2_M, F3_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_Y,
    cellZ: D,
    widthCells: DOOR_HALF * 2,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    minX: nomX(A + 5),
    maxX: nomX(B - 5),
    minZ: nomZ(C + 5),
    maxZ: nomZ(D - 5),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_taproom_banquet_hall_1f',
      name: '一层大堂烤炉酒肆与宴会厅',
      floor: 1,
      floorY: F1_M,
      ceilingY: nomY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: nomX(A + 5),
        maxX: nomX(B - 5),
        minZ: nomZ(C + 5),
        maxZ: nomZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['west_roasting_hearth_with_true_flue', 'oak_taproom_bar_and_kegs', 'twin_banquet_tables', 'first_flight_oak_staircase']),
    }),
    Object.freeze({
      id: 'banquet_gallery_hall_2f',
      name: '二层回廊宴会与雅座厅',
      floor: 2,
      floorY: F2_M,
      ceilingY: nomY(FLOOR3_Y - 2),
      bounds: Object.freeze({
        minX: nomX(A + 5),
        maxX: nomX(B - 5),
        minZ: nomZ(C + 5),
        maxZ: nomZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['front_and_east_timber_balconies', 'gallery_banquet_tables', 'second_flight_oak_staircase']),
    }),
    Object.freeze({
      id: 'artisan_lodging_suites_3f',
      name: '三层名匠旅宿套间层',
      floor: 3,
      floorY: F3_M,
      ceilingY: nomY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: nomX(A + 5),
        maxX: nomX(B - 5),
        minZ: nomZ(C + 5),
        maxZ: nomZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['four_double_artisan_beds', 'travel_trunks_and_lanterns', 'dormer_alcoves']),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FRONT_DOOR_NODE,
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X - 16.5), nomY(FLOOR1_Y + 1), nomZ(D - 6.0)]),
    range: 1.55,
    speed: 1.8,
    defaultState: 'open',
    description: '南正门西侧重型橡木铁饰门扉',
  }),
  Object.freeze({
    id: SIGNBOARD_NODE,
    node: SIGNBOARD_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(MID_X + 27.5), nomY(FLOOR2_Y - 6), nomZ(D + 13.5)]),
    amplitude: 0.14,
    speed: 1.6,
    phase: 0.25,
    description: '正立面镀金麦穗锻铁悬垂酒馆招牌',
  }),
  Object.freeze({
    id: WEATHERVANE_NODE,
    node: WEATHERVANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(RIDGE_Y + 21), nomZ(MID_Z + 0.5)]),
    speed: 0.4,
    description: '中央天窗灯亭顶鎏金麦穗风向标',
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
    'sock_south_tavern_portal',
    [nomX(MID_X), F1_M, nomZ(D + 16)],
    [nomX(MID_X), F1_M, nomZ(D)],
    [nomX(MID_X), F1_M, nomZ(D - 12)],
  ),
  makeSocket(
    'tavern_t3_banquet_station',
    [nomX(MID_X), F1_M, nomZ(D - 18)],
    [nomX(MID_X), F1_M, nomZ(D - 24)],
    [nomX(MID_X), F1_M, nomZ(D - 14)],
  ),
  makeSocket(
    'sock_signboard_lantern',
    [nomX(MID_X + 27), F1_M, nomZ(D + 18)],
    [nomX(MID_X + 27), nomY(FLOOR2_Y - 12), nomZ(D + 13.5)],
    [nomX(MID_X + 27), F1_M, nomZ(D + 20)],
    SIGNBOARD_NODE,
  ),
  makeSocket(
    'sock_west_roasting_hearth',
    [nomX(48), F1_M, nomZ(MID_Z)],
    [nomX(38), F1_M, nomZ(MID_Z)],
    [nomX(52), F1_M, nomZ(MID_Z)],
  ),
  makeSocket(
    'sock_taproom_ale_counter',
    [nomX(88), F1_M, nomZ(56)],
    [nomX(88), F1_M, nomZ(48)],
    [nomX(88), F1_M, nomZ(60)],
  ),
  makeSocket(
    'sock_cellar_keg_storage',
    [nomX(22), F1_M, nomZ(118)],
    [nomX(20), F1_M, nomZ(108)],
    [nomX(24), F1_M, nomZ(122)],
  ),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_tavern_t3',
  stories: 3,
  floors: 3,
  storageProfile: Object.freeze({
    kind: 'tavern_cellar_keg_vault',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_tavern_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_tavern_portal',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
    }),
    Object.freeze({
      id: 'tavern_grand_lodging',
      kind: 'station',
      domain: 'rest',
      socket: 'tavern_t3_banquet_station',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D - 24)]),
    }),
    Object.freeze({
      id: 'tavern_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_signboard_lantern',
      at: Object.freeze([nomX(MID_X + 27), nomY(FLOOR2_Y - 12), nomZ(D + 13.5)]),
    }),
    Object.freeze({
      id: 'west_roasting_hearth',
      kind: 'fuel',
      socket: 'sock_west_roasting_hearth',
      accepts: Object.freeze(['firewood', 'oak_log', 'coal']),
      slots: 6,
      at: Object.freeze([nomX(38), F1_M, nomZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'taproom_ale_counter',
      kind: 'counter',
      socket: 'sock_taproom_ale_counter',
      at: Object.freeze([nomX(88), F1_M, nomZ(48)]),
    }),
    Object.freeze({
      id: 'cellar_keg_storage',
      kind: 'storage',
      socket: 'sock_cellar_keg_storage',
      accepts: Object.freeze(['ale_keg', 'grain_sack', 'wine_cask']),
      slots: 16,
      at: Object.freeze([nomX(20), F1_M, nomZ(108)]),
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

function makeTavernT3Painters() {
  const ashlarBrush = paint('ashlar', PAL.plinthA);
  const plasterBrush = paint('plaster', PAL.wallPrimary);
  const brickBrush = paint('ashlar', PAL.chimneyBrick);
  const roofBrush = paint('tile', PAL.roofMain);
  const slateBrush = paint('tile', PAL.roofSlate);

  const makeAshlar = (plane, hexA, hexB, blockW = 18, courseH = 8) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.91 + 0.09 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 5 : 17) * 3) / 3) * 0.09;
    if ((cx + cy) % 8 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane, hexA, hexB, band = 20) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / band);
    const by = Math.floor(y / band);
    const base = ((bu + by) & 1) === 0 ? hexA : hexB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 29 : 43) * 0.06;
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
    return shadeColorHex(base, (0.94 + hash3(cx, cy, 61) * 0.11) * soot);
  };

  return {
    plinthXY: makeAshlar('xy', PAL.plinthA, PAL.plinthB, 18, 8),
    plinthZY: makeAshlar('zy', PAL.plinthA, PAL.plinthB, 18, 8),
    cobbleXZ: makeAshlar('xz', PAL.cobbleA, PAL.cobbleB, 12, 12),
    plinthTrim: (x, y, z) => shadeColorHex(PAL.plinthTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    plasterXY: makePlaster('xy', PAL.wallPrimary, PAL.wallSecondary, 20),
    plasterZY: makePlaster('zy', PAL.wallPrimary, PAL.wallSecondary, 20),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    timberLight: (x, y, z) => shadeColorHex(PAL.timberLight, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    plankWood: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 18);
      const base = ((px + pz) & 1) === 0 ? PAL.plankWood : PAL.timberLight;
      return shadeColorHex(base, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    roofTile: (x, y, z) => {
      const course = Math.floor(y / 6);
      const colIdx = Math.floor((x - A) / 16);
      const base = ((course + colIdx) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
      if ((course + colIdx) % 7 === 0) return shadeColorHex(roofBrush(colIdx * 2, course * 2, 0), 0.97);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 19) * 0.1);
    },
    roofSlate: (x, y, z) => {
      const c = Math.floor(y / 6);
      const k = Math.floor((x - A) / 16);
      if ((c + k) % 6 === 0) return shadeColorHex(slateBrush(k * 2, c * 2, 0), 0.97);
      return shadeColorHex(PAL.roofSlate, 0.94 + hash3(k, c, 31) * 0.11);
    },
    brickZY: makeBrick('zy'),
    shutterBlue: (x, y, z) => shadeColorHex(PAL.shutterBlue, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    iron: (x, y, z) => shadeColorHex(PAL.metalIron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronze: (x, y, z) => shadeColorHex(PAL.metalBronze, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    goldWheat: (x, y, z) => shadeColorHex(PAL.goldWheat, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    quiltBlue: (x, y, z) => shadeColorHex(PAL.quiltBlue, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    quiltCrimson: (x, y, z) => shadeColorHex(PAL.quiltCrimson, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    quiltCream: (x, y, z) => shadeColorHex(PAL.bannerCream, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.07),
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

function carveTavernWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Outer dressed-stone sill + timber header + corbels
  stampStone(center - wHalf - 2, sillY - 2, -1, center + wHalf + 2, sillY - 1, 3, P.plinthTrim, MAT_ASHLAR);
  stampTimber(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 3, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.timberDark, MAT_TIMBER);
  stampTimber(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.timberDark, MAT_TIMBER);

  // Clear full window cavity strictly AFTER outer frame (d = -5..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -5, center + wHalf, topY, 2);

  // Recessed warm amber interior glow at d = -5 (strictly behind glass at d = -2.6)
  stampStone(center - wHalf + 1, sillY + 1, -5, center + wHalf - 1, topY - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush oak mullion & transom at d = 0
  stampTimber(center, sillY, 0, center, topY, 0, P.timberLight, MAT_TIMBER);
  stampTimber(center - wHalf, sillY + Math.floor(h * 0.52), 0, center + wHalf, sillY + Math.floor(h * 0.52), 0, P.timberDark, MAT_TIMBER);

  // Shuttered slate-blue flank panels at d = +1..+2
  stampTimber(center - wHalf - 5, sillY, 1, center - wHalf - 3, topY, 2, P.shutterBlue, MAT_TIMBER);
  stampTimber(center + wHalf + 3, sillY, 1, center + wHalf + 5, topY, 2, P.shutterBlue, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.6,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint: 0xffcc70,
  });
}

function buildFoundationTroughAndBrewYard(g, P) {
  // 1. Cut-bluestone foundation skirt (y = 0..GRADE): x = 12..221 (210 vox), z = 18..162 (145 vox) -> 118.9 m^2
  g.box(12, 0, 18, 221, GRADE - 1, 162, P.plinthXY, MAT_STONE);
  g.box(12, GRADE, 18, 221, GRADE, 162, P.cobbleXZ, MAT_STONE);

  // Raised tavern podium & flagged interior floor (y = GRADE + 1..FLOOR1_Y)
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR1_Y - 1, D + 6, P.plinthXY, MAT_ASHLAR);
  g.box(A - 3, FLOOR1_Y, C - 3, B + 3, FLOOR1_Y, D + 6, P.cobbleXZ, MAT_STONE);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D - 5, P.plankWood, MAT_TIMBER);

  // Broad Front grand tavern steps
  g.box(MID_X - 28, GRADE + 1, D + 11, MID_X + 28, GRADE + 2, D + 18, P.plinthXY, MAT_ASHLAR);
  g.box(MID_X - 24, GRADE + 3, D + 5, MID_X + 24, FLOOR1_Y, D + 11, P.plinthTrim, MAT_ASHLAR);

  // 2. Front-East Dry-Carved Stone Horse Watering Trough (STRICTLY ZERO BAKED WATER)
  g.box(TROUGH.x0, GRADE + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY - 1, TROUGH.z1, P.plinthXY, MAT_ASHLAR);
  g.box(TROUGH.x0, TROUGH.rimY, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, P.plinthTrim, MAT_ASHLAR);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  // Forged-iron hitching rail beside horse trough
  for (const hx of [TROUGH.x0 + 2, TROUGH.x1 - 2]) {
    g.box(hx, GRADE + 1, TROUGH.z1 + 3, hx + 1, GRADE + 16, TROUGH.z1 + 4, P.iron, MAT_FORGED);
  }
  g.box(TROUGH.x0 + 1, GRADE + 14, TROUGH.z1 + 3, TROUGH.x1 - 1, GRADE + 15, TROUGH.z1 + 4, P.iron, MAT_FORGED);

  // 3. West (-X) Side Ale-Cask Brewing Yard (low bluestone enclosure + iron-hooped oak casks)
  g.box(13, GRADE + 1, 44, 15, GRADE + 13, 122, P.plinthZY, MAT_ASHLAR);
  g.box(13, GRADE + 14, 44, 15, GRADE + 15, 122, P.plinthTrim, MAT_ASHLAR);
  for (const bz of [56, 108]) {
    g.box(17, GRADE + 1, bz - 5, 25, GRADE + 11, bz + 5, P.timberLight, MAT_TIMBER);
    g.box(17, GRADE + 4, bz - 5, 25, GRADE + 5, bz + 5, P.iron, MAT_FORGED);
    g.box(17, GRADE + 8, bz - 5, 25, GRADE + 9, bz + 5, P.iron, MAT_FORGED);
  }
  // East (+X) Outdoor Banquet Ale Barrels
  for (const bz of [56, 108]) {
    g.box(B + 6, GRADE + 1, bz - 4, B + 14, GRADE + 11, bz + 4, P.timberLight, MAT_TIMBER);
    g.box(B + 6, GRADE + 4, bz - 4, B + 14, GRADE + 5, bz + 4, P.bronze, MAT_BRASS);
    g.box(B + 6, GRADE + 8, bz - 4, B + 14, GRADE + 9, bz + 4, P.bronze, MAT_BRASS);
  }
}

function buildThreeStoryTavernShell(g, P, glassSpecs, clothSpecs) {
  // 1. 1F Cut-Bluestone Masonry Ground Story (y = FLOOR1_Y + 1..FLOOR2_Y)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + 4, P.plinthXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, D - 4, B, FLOOR2_Y, D, P.plinthXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, C, A + 4, FLOOR2_Y, D, P.plinthZY, MAT_ASHLAR);
  g.box(B - 4, FLOOR1_Y + 1, C, B, FLOOR2_Y, D, P.plinthZY, MAT_ASHLAR);

  // Front (+Z) Grand Vaulted Bluestone Tavern Portal (`archRing` + clear 2.25m x 2.375m walkthrough)
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 5,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.goldWheat,
  });
  for (let d = -DOOR_HALF; d <= DOOR_HALF; d += 1) {
    const arch = Math.round(10 * Math.sqrt(Math.max(0, 1 - (d / DOOR_HALF) * (d / DOOR_HALF))));
    g.clearBox(MID_X + d, FLOOR1_Y + 1, D - 7, MID_X + d, FLOOR1_Y + 28 + arch, D + 3);
  }
  // East heavy oak double door leaf swung inward statically (West leaf is separable kinetic `FRONT_DOOR_NODE`)
  g.box(MID_X + 15, FLOOR1_Y + 1, D - 18, MID_X + 17, FLOOR1_Y + 32, D - 6, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 15, FLOOR1_Y + 9, D - 17, MID_X + 17, FLOOR1_Y + 10, D - 7, P.iron, MAT_FORGED);
  g.box(MID_X + 15, FLOOR1_Y + 24, D - 17, MID_X + 17, FLOOR1_Y + 25, D - 7, P.iron, MAT_FORGED);

  // Cantilevered wrought-iron signboard arm (holds separable kinetic `SIGNBOARD_NODE`)
  g.box(MID_X + 26, FLOOR2_Y - 6, D + 1, MID_X + 28, FLOOR2_Y - 4, D + 17, P.iron, MAT_FORGED);
  g.box(MID_X + 26, FLOOR2_Y - 10, D + 1, MID_X + 28, FLOOR2_Y - 6, D + 4, P.iron, MAT_FORGED);
  g.box(MID_X + 26, FLOOR2_Y - 7, D + 13, MID_X + 28, FLOOR2_Y - 6, D + 14, P.bronze, MAT_BRASS);

  // Twin warm portal lanterns flanking entry arch
  for (const lx of [MID_X - 24, MID_X + 24]) {
    g.box(lx - 1, FLOOR1_Y + 26, D + 2, lx + 1, FLOOR1_Y + 31, D + 4, P.windowGlow, MAT_LAMP);
    g.box(lx - 2, FLOOR1_Y + 32, D + 1, lx + 2, FLOOR1_Y + 33, D + 5, P.iron, MAT_FORGED);
    g.box(lx - 2, FLOOR1_Y + 25, D + 1, lx + 2, FLOOR1_Y + 25, D + 5, P.bronze, MAT_BRASS);
  }

  // Rear (-Z) Service & Brewery Arched Doorway
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 24,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.bronze,
  });
  g.clearBox(MID_X - 12, FLOOR1_Y + 1, C - 3, MID_X + 12, FLOOR1_Y + 34, C + 6);

  // West (-X) Brew-Yard Side Doorway
  archRing(leftStamp, {
    center: 108,
    spring: FLOOR1_Y + 24,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: P.plinthTrim,
    joint: P.plinthZY,
    key: P.bronze,
  });
  g.clearBox(A - 3, FLOOR1_Y + 1, 99, A + 6, FLOOR1_Y + 32, 117);

  // 2. 2F Banquet Gallery Story (y = FLOOR2_Y..FLOOR3_Y) + Projecting Front & East Balconies
  const j2A = A - 2;
  const j2B = B + 2;
  const j2C = C - 2;
  const j2D = D + 2;
  g.box(j2A, FLOOR2_Y - 3, j2C, j2B, FLOOR2_Y, j2D, P.timberDark, MAT_TIMBER);
  g.box(A + 5, FLOOR2_Y, C + 5, B - 5, FLOOR2_Y, D - 5, P.plankWood, MAT_TIMBER);

  g.box(j2A, FLOOR2_Y + 1, j2C, j2B, FLOOR3_Y, j2C + 3, P.plasterXY, MAT_PLASTER);
  g.box(j2A, FLOOR2_Y + 1, j2D - 3, j2B, FLOOR3_Y, j2D, P.plasterXY, MAT_PLASTER);
  g.box(j2A, FLOOR2_Y + 1, j2C, j2A + 3, FLOOR3_Y, j2D, P.plasterZY, MAT_PLASTER);
  g.box(j2B - 3, FLOOR2_Y + 1, j2C, j2B, FLOOR3_Y, j2D, P.plasterZY, MAT_PLASTER);

  for (const ry of [FLOOR2_Y + 1, FLOOR2_Y + 20, FLOOR3_Y - 2]) {
    g.box(j2A, ry, j2C, j2B, ry + 1, j2C + 1, P.timberDark, MAT_TIMBER);
    g.box(j2A, ry, j2D - 1, j2B, ry + 1, j2D, P.timberDark, MAT_TIMBER);
    g.box(j2A, ry, j2C, j2A + 1, ry + 1, j2D, P.timberDark, MAT_TIMBER);
    g.box(j2B - 1, ry, j2C, j2B, ry + 1, j2D, P.timberDark, MAT_TIMBER);
  }
  for (let x = j2A; x <= j2B; x += 22) {
    const x1 = Math.min(j2B, x + 2);
    g.box(x, FLOOR2_Y + 1, j2C, x1, FLOOR3_Y, j2C + 1, P.timberDark, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, j2D - 1, x1, FLOOR3_Y, j2D, P.timberDark, MAT_TIMBER);
  }
  for (let z = j2C; z <= j2D; z += 18) {
    const z1 = Math.min(j2D, z + 2);
    g.box(j2A, FLOOR2_Y + 1, z, j2A + 1, FLOOR3_Y, z1, P.timberDark, MAT_TIMBER);
    g.box(j2B - 1, FLOOR2_Y + 1, z, j2B, FLOOR3_Y, z1, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(j2A + 4, FLOOR2_Y + 1, j2C + 4, j2B - 4, FLOOR3_Y - 2, j2D - 4);

  // Projecting 2F Front (+Z) Banquet Balcony
  g.box(MID_X - 42, FLOOR2_Y - 2, j2D + 1, MID_X + 42, FLOOR2_Y, j2D + 11, P.timberDark, MAT_TIMBER);
  g.box(MID_X - 41, FLOOR2_Y, j2D + 1, MID_X + 41, FLOOR2_Y, j2D + 10, P.plankWood, MAT_TIMBER);
  for (let bx = MID_X - 40; bx <= MID_X + 40; bx += 6) {
    g.box(bx, FLOOR2_Y + 1, j2D + 10, bx + 1, FLOOR2_Y + 11, j2D + 11, P.timberLight, MAT_TIMBER);
  }
  g.box(MID_X - 42, FLOOR2_Y + 11, j2D + 9, MID_X + 42, FLOOR2_Y + 13, j2D + 11, P.timberDark, MAT_TIMBER);
  g.box(MID_X - 42, FLOOR2_Y + 11, j2D + 1, MID_X - 40, FLOOR2_Y + 13, j2D + 11, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 40, FLOOR2_Y + 11, j2D + 1, MID_X + 42, FLOOR2_Y + 13, j2D + 11, P.timberDark, MAT_TIMBER);
  for (const px of [MID_X - 40, MID_X - 18, MID_X + 18, MID_X + 40]) {
    g.box(px - 1, FLOOR1_Y + 1, j2D + 8, px + 1, FLOOR2_Y - 2, j2D + 10, P.timberDark, MAT_TIMBER);
    g.box(px - 2, FLOOR1_Y + 1, j2D + 7, px + 2, FLOOR1_Y + 5, j2D + 11, P.plinthTrim, MAT_ASHLAR);
  }
  // 2F Front balcony doorway opening
  g.clearBox(MID_X - 9, FLOOR2_Y + 1, j2D - 5, MID_X + 9, FLOOR2_Y + 34, j2D + 2);
  g.box(MID_X - 10, FLOOR2_Y + 34, j2D - 1, MID_X + 10, FLOOR2_Y + 36, j2D + 2, P.timberDark, MAT_TIMBER);

  // Projecting 2F East (+X) Guest Balcony
  g.box(j2B + 1, FLOOR2_Y - 2, MID_Z - 26, j2B + 10, FLOOR2_Y, MID_Z + 26, P.timberDark, MAT_TIMBER);
  g.box(j2B + 1, FLOOR2_Y, MID_Z - 25, j2B + 9, FLOOR2_Y, MID_Z + 25, P.plankWood, MAT_TIMBER);
  for (let bz = MID_Z - 24; bz <= MID_Z + 24; bz += 6) {
    g.box(j2B + 9, FLOOR2_Y + 1, bz, j2B + 10, FLOOR2_Y + 11, bz + 1, P.timberLight, MAT_TIMBER);
  }
  g.box(j2B + 8, FLOOR2_Y + 11, MID_Z - 26, j2B + 10, FLOOR2_Y + 13, MID_Z + 26, P.timberDark, MAT_TIMBER);
  for (const pz of [MID_Z - 24, MID_Z, MID_Z + 24]) {
    g.box(j2B + 7, FLOOR1_Y + 1, pz - 1, j2B + 9, FLOOR2_Y - 2, pz + 1, P.timberDark, MAT_TIMBER);
    g.box(j2B + 6, FLOOR1_Y + 1, pz - 2, j2B + 10, FLOOR1_Y + 5, pz + 2, P.plinthTrim, MAT_ASHLAR);
  }

  // 3. 3F Jettied Half-Timber Master Guest Suite Story (y = FLOOR3_Y..PLATE_Y)
  const j3A = A - 6;
  const j3B = B + 6;
  const j3C = C - 6;
  const j3D = D + 6;
  g.box(j3A, FLOOR3_Y - 3, j3C, j3B, FLOOR3_Y, j3D, P.timberDark, MAT_TIMBER);
  g.box(A + 4, FLOOR3_Y, C + 4, B - 4, FLOOR3_Y, D - 4, P.plankWood, MAT_TIMBER);
  for (let x = A + 6; x <= B - 6; x += 18) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? j2C : j2D;
      g.box(x - 1, FLOOR3_Y - 7, Math.min(zBase, zBase + side * 4), x + 1, FLOOR3_Y - 3, Math.max(zBase, zBase + side * 4), P.timberLight, MAT_TIMBER);
    }
  }
  g.box(j3A, FLOOR3_Y + 1, j3C, j3B, PLATE_Y, j3C + 3, P.plasterXY, MAT_PLASTER);
  g.box(j3A, FLOOR3_Y + 1, j3D - 3, j3B, PLATE_Y, j3D, P.plasterXY, MAT_PLASTER);
  g.box(j3A, FLOOR3_Y + 1, j3C, j3A + 3, PLATE_Y, j3D, P.plasterZY, MAT_PLASTER);
  g.box(j3B - 3, FLOOR3_Y + 1, j3C, j3B, PLATE_Y, j3D, P.plasterZY, MAT_PLASTER);

  for (const ry of [FLOOR3_Y + 1, FLOOR3_Y + 18, PLATE_Y - 2]) {
    g.box(j3A, ry, j3C, j3B, ry + 1, j3C + 1, P.timberDark, MAT_TIMBER);
    g.box(j3A, ry, j3D - 1, j3B, ry + 1, j3D, P.timberDark, MAT_TIMBER);
    g.box(j3A, ry, j3C, j3A + 1, ry + 1, j3D, P.timberDark, MAT_TIMBER);
    g.box(j3B - 1, ry, j3C, j3B, ry + 1, j3D, P.timberDark, MAT_TIMBER);
  }
  for (let x = j3A; x <= j3B; x += 20) {
    const x1 = Math.min(j3B, x + 2);
    g.box(x, FLOOR3_Y + 1, j3C, x1, PLATE_Y, j3C + 1, P.timberDark, MAT_TIMBER);
    g.box(x, FLOOR3_Y + 1, j3D - 1, x1, PLATE_Y, j3D, P.timberDark, MAT_TIMBER);
  }
  for (let z = j3C; z <= j3D; z += 16) {
    const z1 = Math.min(j3D, z + 2);
    g.box(j3A, FLOOR3_Y + 1, z, j3A + 1, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
    g.box(j3B - 1, FLOOR3_Y + 1, z, j3B, PLATE_Y, z1, P.timberDark, MAT_TIMBER);
  }
  g.clearBox(j3A + 4, FLOOR3_Y + 1, j3C + 4, j3B - 4, PLATE_Y - 2, j3D - 4);

  // 4. Four-Facade Stepped Bluestone Piers & Shuttered Mullioned Windows
  for (const px of [A + 4, 86, 146, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  }
  for (const pz of [C + 5, 62, 102, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
  }

  // 1F, 2F & 3F recessed shuttered windows across all 4 facades
  for (const wx of [58, 174]) {
    carveTavernWindow(g, 'front', D, wx, FLOOR1_Y + 16, 8, 22, P, glassSpecs);
    carveTavernWindow(g, 'rear', C, wx, FLOOR1_Y + 16, 8, 22, P, glassSpecs);
    carveTavernWindow(g, 'front', j2D, wx, FLOOR2_Y + 10, 7, 20, P, glassSpecs);
  }
  for (const wx of [58, 116, 174]) {
    carveTavernWindow(g, 'rear', j2C, wx, FLOOR2_Y + 10, 7, 20, P, glassSpecs);
    carveTavernWindow(g, 'front', j3D, wx, FLOOR3_Y + 9, 7, 19, P, glassSpecs);
    carveTavernWindow(g, 'rear', j3C, wx, FLOOR3_Y + 9, 7, 19, P, glassSpecs);
  }
  for (const wz of [56, 108]) {
    if (wz === 56) carveTavernWindow(g, 'left', A, wz, FLOOR1_Y + 16, 6, 20, P, glassSpecs);
    carveTavernWindow(g, 'right', B, wz, FLOOR1_Y + 16, 6, 20, P, glassSpecs);
    carveTavernWindow(g, 'left', j2A, wz, FLOOR2_Y + 10, 6, 20, P, glassSpecs);
    carveTavernWindow(g, 'right', j2B, wz, FLOOR2_Y + 10, 6, 20, P, glassSpecs);
    carveTavernWindow(g, 'left', j3A, wz, FLOOR3_Y + 9, 6, 19, P, glassSpecs);
    carveTavernWindow(g, 'right', j3B, wz, FLOOR3_Y + 9, 6, 19, P, glassSpecs);
  }

  // Projecting bronze-trimmed stringcourses at 2F, 3F & eaves
  for (const [sy, wA, wB, wC, wD] of [
    [FLOOR2_Y + 2, j2A, j2B, j2C, j2D],
    [FLOOR3_Y + 2, j3A, j3B, j3C, j3D],
    [PLATE_Y - 2, j3A, j3B, j3C, j3D],
  ]) {
    g.box(wA, sy, wC - 1, wB, sy + 1, wC - 1, P.bronze, MAT_BRASS);
    g.box(wA, sy, wD + 1, wB, sy + 1, wD + 1, P.bronze, MAT_BRASS);
    g.box(wA - 1, sy, wC, wA - 1, sy + 1, wD, P.bronze, MAT_BRASS);
    g.box(wB + 1, sy, wC, wB + 1, sy + 1, wD, P.bronze, MAT_BRASS);
  }

  // 6 Crimson & Golden Wheat-Sheaf Banners mounted strictly on solid window-free 2F/3F piers
  // Solid piers at x = 87 & x = 145 (between windows at 58 [46..70], 116 [104..128], 174 [162..186])
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(22 * VS); // 1.375m
  const banners = [
    { gx: 87, rodY: PLATE_Y - 10, wallZ: j3D, dir: 1, tint: PAL.bannerCrimson },
    { gx: 145, rodY: PLATE_Y - 10, wallZ: j3D, dir: 1, tint: PAL.bannerGold },
    { gx: 87, rodY: FLOOR3_Y - 10, wallZ: j2C, dir: -1, tint: PAL.bannerGold },
    { gx: 145, rodY: FLOOR3_Y - 10, wallZ: j2C, dir: -1, tint: PAL.bannerCrimson },
    { gx: 87, rodY: PLATE_Y - 10, wallZ: j3C, dir: -1, tint: PAL.bannerCrimson },
    { gx: 145, rodY: PLATE_Y - 10, wallZ: j3C, dir: -1, tint: PAL.bannerGold },
  ];
  banners.forEach((b, idx) => {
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
      amplitude: 0.05,
      phase: r3(idx * 0.72 + 0.15),
    });
  });
}

function buildGrandRoofCupolaAndHearthChimney(g, P, glassSpecs) {
  // 1. Copper-Trimmed Terracotta & Slate Grand Gable Roof
  const rA = 14;
  const rB = 218;
  const rC = 20;
  const rD = 144;
  const halfZ = Math.floor((rD - rC) / 2); // 62
  const rise = RIDGE_Y - PLATE_Y; // 38

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const isSlateBand = dz < 6 || dz > halfZ - 5;
    const tileFn = isSlateBand ? P.roofSlate : P.roofTile;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      g.box(rA, roofY, z, rB, roofY + 1, z, tileFn, MAT_TILE);
      g.box(rA, roofY - 1, z, rB, roofY - 1, z, P.timberDark, MAT_TIMBER);
      // Fill West & East half-timbered 3F gable tympanum walls
      if (roofY > PLATE_Y + 1 && z >= C - 6 && z <= D + 6) {
        g.box(A - 6, PLATE_Y + 1, z, A - 3, roofY - 1, z, P.plasterZY, MAT_PLASTER);
        g.box(B + 3, PLATE_Y + 1, z, B + 6, roofY - 1, z, P.plasterZY, MAT_PLASTER);
        if (Math.abs(z - MID_Z) <= 1 || Math.abs((z - MID_Z) % 16) <= 1) {
          g.box(A - 6, PLATE_Y + 1, z, A - 6, roofY - 1, z, P.timberDark, MAT_TIMBER);
          g.box(B + 6, PLATE_Y + 1, z, B + 6, roofY - 1, z, P.timberDark, MAT_TIMBER);
        }
      }
    }
  }
  // Exposed dark-oak eave rafter tails
  for (let rx = rA + 4; rx <= rB - 4; rx += 10) {
    g.box(rx, PLATE_Y - 2, rC + 1, rx + 1, PLATE_Y, C - 6, P.timberDark, MAT_TIMBER);
    g.box(rx, PLATE_Y - 2, D + 6, rx + 1, PLATE_Y, rD - 1, P.timberDark, MAT_TIMBER);
  }
  // Copper-bronze roof ridge beam & gilded wheat-sheaf finials
  g.box(rA - 1, RIDGE_Y + 1, MID_Z - 2, rB + 1, RIDGE_Y + 4, MID_Z + 2, P.bronze, MAT_BRASS);
  for (const gx of [rA - 2, rB + 1]) {
    g.box(gx, RIDGE_Y + 4, MID_Z - 1, gx + 1, RIDGE_Y + 12, MID_Z + 1, P.goldWheat, MAT_BRASS);
  }

  // Twin Front & Twin Rear Gabled Roof Dormers carved strictly AFTER roof loop
  for (const dx of [70, 162]) {
    for (const side of [-1, 1]) {
      const face = side > 0 ? 'front' : 'rear';
      const faceZ = side > 0 ? D + 4 : C - 4;
      const innerZ = side > 0 ? D - 10 : C + 10;
      const za = Math.min(faceZ, innerZ);
      const zb = Math.max(faceZ, innerZ);
      g.box(dx - 10, PLATE_Y + 4, za, dx + 10, PLATE_Y + 20, zb, P.plasterXY, MAT_PLASTER);
      g.box(dx - 10, PLATE_Y + 4, faceZ, dx - 9, PLATE_Y + 20, faceZ, P.timberDark, MAT_TIMBER);
      g.box(dx + 9, PLATE_Y + 4, faceZ, dx + 10, PLATE_Y + 20, faceZ, P.timberDark, MAT_TIMBER);
      for (let k = 0; k < 8; k += 1) {
        g.box(dx - 12 + k, PLATE_Y + 20 + k, Math.min(faceZ + side * 2, innerZ), dx + 12 - k, PLATE_Y + 21 + k, Math.max(faceZ + side * 2, innerZ), P.roofSlate, MAT_TILE);
      }
      // Carve dormer cavity strictly AFTER shell & roof
      clearWall(g, face, faceZ, dx - 6, PLATE_Y + 7, -5, dx + 6, PLATE_Y + 17, 2);
      const dStamp = semanticWallFrame(g, face, faceZ, MAT_TIMBER);
      dStamp(dx - 5, PLATE_Y + 8, -5, dx + 5, PLATE_Y + 16, -5, P.windowGlow, MAT_LAMP);
      dStamp(dx, PLATE_Y + 7, 0, dx, PLATE_Y + 17, 0, P.timberDark, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane: faceZ,
        u: dx + 0.5,
        v: PLATE_Y + 12.0,
        d: -2.4,
        size: [r4(11 * VS), r4(9 * VS)],
        tint: 0xffcc70,
      });
    }
  }

  // Central Rooftop Gilded Wheat-Sheaf Lantern Cupola (posts strictly outside glazing envelope)
  g.box(MID_X - 10, RIDGE_Y - 2, MID_Z - 9, MID_X + 10, RIDGE_Y + 3, MID_Z + 9, P.timberDark, MAT_TIMBER);
  for (const cx of [MID_X - 9, MID_X + 8]) {
    for (const cz of [MID_Z - 8, MID_Z + 7]) {
      g.box(cx, RIDGE_Y + 3, cz, cx + 1, RIDGE_Y + 13, cz + 1, P.timberDark, MAT_TIMBER);
    }
  }
  // Cupola roof cap (with solid base for 6-connectivity beneath kinetic weathervane)
  g.box(MID_X - 12, RIDGE_Y + 13, MID_Z - 11, MID_X + 12, RIDGE_Y + 15, MID_Z + 11, P.bronze, MAT_BRASS);
  g.box(MID_X - 7, RIDGE_Y + 16, MID_Z - 6, MID_X + 7, RIDGE_Y + 18, MID_Z + 6, P.roofSlate, MAT_TILE);
  g.box(MID_X - 3, RIDGE_Y + 19, MID_Z - 3, MID_X + 3, RIDGE_Y + 21, MID_Z + 3, P.bronze, MAT_BRASS);
  // Clear full cupola interior AFTER posts & roof, then place glowing core strictly centered
  g.clearBox(MID_X - 7, RIDGE_Y + 4, MID_Z - 8, MID_X + 7, RIDGE_Y + 12, MID_Z + 8);
  g.box(MID_X - 3, RIDGE_Y + 5, MID_Z - 3, MID_X + 3, RIDGE_Y + 10, MID_Z + 3, P.windowGlow, MAT_LAMP);
  glassSpecs.push({ face: 'front', plane: MID_Z + 7, u: MID_X + 0.5, v: RIDGE_Y + 8.0, d: -1.6, size: [r4(12 * VS), r4(7 * VS)], tint: 0xffcc70 });
  glassSpecs.push({ face: 'rear', plane: MID_Z - 7, u: MID_X + 0.5, v: RIDGE_Y + 8.0, d: -1.6, size: [r4(12 * VS), r4(7 * VS)], tint: 0xffcc70 });

  // 2. Great West Roasting Hearth & Soaring Iron-Banded Brick Chimney with TRUE 5x5 Hollow Flue
  const hx0 = 16;
  const hx1 = 35;
  const hz0 = MID_Z - 10;
  const hz1 = MID_Z + 10;
  g.box(hx0, GRADE + 1, hz0, hx1, FLOOR2_Y + 8, hz1, P.plinthZY, MAT_ASHLAR);
  g.box(hx0 - 1, FLOOR2_Y + 8, hz0 - 1, hx1 + 1, FLOOR2_Y + 9, hz1 + 1, P.plinthTrim, MAT_ASHLAR);

  // Tapered iron-banded red-brick chimney shaft (MAT_TILE)
  for (let y = FLOOR2_Y + 10; y <= CHIMNEY_TOP_Y; y += 1) {
    const isHoop = y % 16 === 0 || y === CHIMNEY_TOP_Y - 3;
    const isCrown = y === CHIMNEY_TOP_Y;
    const pad = isHoop || isCrown ? 1 : 0;
    g.box(
      18 - pad,
      y,
      MID_Z - 5 - pad,
      28 + pad,
      y,
      MID_Z + 5 + pad,
      isCrown ? P.plinthTrim : isHoop ? P.iron : P.brickZY,
      isCrown ? MAT_ASHLAR : isHoop ? MAT_FORGED : MAT_TILE,
    );
  }
  // Firebox opening East into 1F banquet hall + TRUE 5x5 unobstructed hollow flue straight to sky
  g.clearBox(21, FLOOR1_Y + 1, MID_Z - 6, hx1 + 2, FLOOR1_Y + 20, MID_Z + 6);
  g.clearBox(21, FLOOR1_Y + 4, MID_Z - 2, 25, CHIMNEY_TOP_Y + 4, MID_Z + 2);
  g.box(22, FLOOR1_Y + 1, MID_Z - 5, 32, FLOOR1_Y + 4, MID_Z + 5, P.hearthGlow, MAT_LAMP);
  g.box(24, FLOOR1_Y + 4, MID_Z - 3, 29, FLOOR1_Y + 5, MID_Z + 3, P.emberCore, MAT_LAMP);
  g.box(hx1, FLOOR1_Y + 22, hz0 - 1, hx1 + 2, FLOOR1_Y + 25, hz1 + 1, P.timberDark, MAT_TIMBER);
}

function buildThreeStoryInteriorAndStairs(g, P) {
  // 1. 1F Taproom Bar Counter, Ale Kegs & Twin Banquet Tables
  g.box(52, FLOOR1_Y + 1, C + 10, 118, FLOOR1_Y + 13, C + 18, P.timberDark, MAT_TIMBER);
  g.box(50, FLOOR1_Y + 13, C + 9, 120, FLOOR1_Y + 14, C + 20, P.plankWood, MAT_TIMBER);
  for (const kx of [62, 84, 106]) {
    g.box(kx - 3, FLOOR1_Y + 1, C + 5, kx + 3, FLOOR1_Y + 10, C + 9, P.timberLight, MAT_TIMBER);
    g.box(kx - 3, FLOOR1_Y + 5, C + 5, kx + 3, FLOOR1_Y + 6, C + 9, P.bronze, MAT_BRASS);
  }
  for (const tx of [74, 138]) {
    g.box(tx - 14, FLOOR1_Y + 10, 76, tx + 14, FLOOR1_Y + 12, 92, P.plankWood, MAT_TIMBER);
    g.box(tx - 12, FLOOR1_Y + 1, 70, tx + 12, FLOOR1_Y + 6, 74, P.timberDark, MAT_TIMBER);
    g.box(tx - 12, FLOOR1_Y + 1, 94, tx + 12, FLOOR1_Y + 6, 98, P.timberDark, MAT_TIMBER);
  }

  // 2. Twin-Flight Solid 6-Connected Oak Staircases along East Wall (1F->2F & 2F->3F)
  g.clearBox(176, FLOOR2_Y - 4, 42, 198, FLOOR2_Y + 2, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    g.box(178, FLOOR1_Y + 1, sz - 2, 196, sy - 1, sz, P.timberDark, MAT_TIMBER);
    g.box(178, sy, sz - 2, 196, sy, sz, P.plankWood, MAT_TIMBER);
  }
  g.box(176, FLOOR2_Y + 1, 42, 177, FLOOR2_Y + 10, 84, P.timberDark, MAT_TIMBER);

  g.clearBox(176, FLOOR3_Y - 4, 86, 198, FLOOR3_Y + 2, 122);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR2_Y + 1 + s * 2;
    const sz = 88 + Math.floor(s * 1.45);
    g.box(178, FLOOR2_Y + 1, sz, 196, sy - 1, sz + 2, P.timberDark, MAT_TIMBER);
    g.box(178, sy, sz, 196, sy, sz + 2, P.plankWood, MAT_TIMBER);
  }
  g.box(176, FLOOR3_Y + 1, 86, 177, FLOOR3_Y + 10, 122, P.timberDark, MAT_TIMBER);

  // 3. 2F Banquet Gallery Tables
  for (const tx of [74, 134]) {
    g.box(tx - 14, FLOOR2_Y + 10, 72, tx + 14, FLOOR2_Y + 12, 88, P.plankWood, MAT_TIMBER);
    g.box(tx - 12, FLOOR2_Y + 1, 66, tx + 12, FLOOR2_Y + 6, 70, P.timberDark, MAT_TIMBER);
    g.box(tx - 12, FLOOR2_Y + 1, 90, tx + 12, FLOOR2_Y + 6, 94, P.timberDark, MAT_TIMBER);
  }

  // 4. 3F Four Double-Occupancy Artisan Lodging Beds
  for (const [bx0, bx1, quilt] of [
    [48, 72, P.quiltCrimson],
    [82, 106, P.quiltBlue],
    [118, 142, P.quiltCrimson],
    [148, 170, P.quiltBlue],
  ]) {
    g.box(bx0, FLOOR3_Y + 1, C + 12, bx1, FLOOR3_Y + 6, C + 28, P.timberDark, MAT_TIMBER);
    g.box(bx0 + 1, FLOOR3_Y + 7, C + 13, bx1 - 1, FLOOR3_Y + 9, C + 27, quilt, MAT_SILK);
    g.box(bx0 + 2, FLOOR3_Y + 9, C + 13, bx1 - 2, FLOOR3_Y + 11, C + 17, P.quiltCream, MAT_FABRIC);
  }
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

function buildFrontOakDoorGrid(P) {
  // West swung-open oak door leaf inside South grand portal: x = 99..101 (3), y = 21..52 (32), z = 114..126 (13)
  const sg = new VoxelCraftGrid(3, 32, 13, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 31, 12, P.timberDark, MAT_TIMBER);
  sg.box(0, 8, 1, 2, 9, 11, P.iron, MAT_FORGED);
  sg.box(0, 22, 1, 2, 23, 11, P.iron, MAT_FORGED);
  sg.box(0, 14, 2, 2, 16, 3, P.bronze, MAT_BRASS);
  return sg;
}

function buildWheatSignboardGrid(P) {
  // Gilded golden wheat-sheaf tavern signboard: x = 141..145 (5), y = 51..63 (13), z = 142..149 (8)
  const sg = new VoxelCraftGrid(5, 13, 8, { voxelSizeMeters: VS });
  sg.box(2, 10, 1, 2, 12, 1, P.iron, MAT_FORGED);
  sg.box(2, 10, 6, 2, 12, 6, P.iron, MAT_FORGED);
  sg.box(1, 1, 0, 3, 10, 7, P.timberDark, MAT_TIMBER);
  sg.box(0, 2, 1, 4, 9, 6, P.goldWheat, MAT_BRASS);
  sg.box(1, 0, 2, 3, 1, 5, P.bronze, MAT_BRASS);
  return sg;
}

function buildCupolaWeathervaneGrid(P) {
  // Gilded bronze weathervane atop central rooftop lantern cupola: x = 110..122 (13), y = 214..223 (10), z = 81..83 (3)
  const sg = new VoxelCraftGrid(13, 10, 3, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 6, 9, 1, P.bronze, MAT_BRASS);
  sg.box(0, 5, 1, 12, 6, 1, P.goldWheat, MAT_BRASS);
  sg.box(10, 4, 1, 11, 7, 1, P.goldWheat, MAT_BRASS);
  sg.box(0, 4, 0, 2, 7, 2, P.bronze, MAT_BRASS);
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.125,13.9375,9.0625],"options":["plan_primary","plan_alt"]},{"id":"tavern_stair_1_2","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2"]},{"id":"tavern_stair_2_3","kind":"stair","at":[2,0,0],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"tavern_stair_1_2_alt","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2_alt"]},{"id":"tavern_stair_2_3_alt","kind":"stair","at":[2,0,0],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_taproom_banquet_hall_1f","floorId":0,"kind":"hall","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":0.25,"ceiling":3},{"roomId":"banquet_gallery_hall_2f","floorId":1,"kind":"gallery","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":3.375,"ceiling":2.75},{"roomId":"artisan_lodging_suites_3f","floorId":2,"kind":"gallery","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":6.25,"ceiling":2.25}],"connectors":[{"id":"tavern_stair_1_2","kind":"stair","from":"grand_taproom_banquet_hall_1f","to":"banquet_gallery_hall_2f"},{"id":"tavern_stair_2_3","kind":"stair","from":"banquet_gallery_hall_2f","to":"artisan_lodging_suites_3f"}],"targets":[{"id":"taproom_1f_focus","kind":"room","at":[0,0.25,0]},{"id":"gallery_2f_focus","kind":"room","at":[0,3.375,0]},{"id":"suites_3f_focus","kind":"room","at":[0,6.25,0]}],"parts":[{"id":"finish_trim","roomId":"grand_taproom_banquet_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_taproom_banquet_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":0.25,"ceiling":3},{"roomId":"banquet_gallery_hall_2f","floorId":1,"kind":"gallery","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":3.375,"ceiling":2.75},{"roomId":"artisan_lodging_suites_3f","floorId":2,"kind":"gallery","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":6.25,"ceiling":2.25}],"connectors":[{"id":"tavern_stair_1_2_alt","kind":"stair","from":"grand_taproom_banquet_hall_1f","to":"banquet_gallery_hall_2f"},{"id":"tavern_stair_2_3_alt","kind":"stair","from":"banquet_gallery_hall_2f","to":"artisan_lodging_suites_3f"}],"targets":[{"id":"taproom_1f_focus","kind":"room","at":[0,0.25,0]},{"id":"gallery_2f_focus","kind":"room","at":[0,3.375,0]},{"id":"suites_3f_focus","kind":"room","at":[0,6.25,0]}],"parts":[{"id":"finish_trim","roomId":"grand_taproom_banquet_hall_1f"}]},{"id":"stair_1_2","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.4],[0,3.375,1.4]]},{"id":"stair_2_3","kind":"stair","widthM":0.75,"points":[[0,3.375,-1.4],[0,6.25,1.4]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_1_2_alt","kind":"stair","widthM":0.75,"points":[[0,0.25,1.4],[0,3.375,-1.4]]},{"id":"stair_2_3_alt","kind":"stair","widthM":0.75,"points":[[0,3.375,1.4],[0,6.25,-1.4]]}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeTavernT3Painters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationTroughAndBrewYard(g, P);
  buildThreeStoryTavernShell(g, P, glassSpecs, clothSpecs);
  buildGrandRoofCupolaAndHearthChimney(g, P, glassSpecs);
  buildThreeStoryInteriorAndStairs(g, P);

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

  const doorBuilt = buildKineticSubmesh(FRONT_DOOR_NODE, buildFrontOakDoorGrid(P), [99, 21, 114], [MID_X - 16.5, FLOOR1_Y + 1, D - 6.0], occ, lodLevel, ctx);
  const signBuilt = buildKineticSubmesh(SIGNBOARD_NODE, buildWheatSignboardGrid(P), [141, 51, 142], [MID_X + 27.5, FLOOR2_Y - 6, D + 13.5], occ, lodLevel, ctx);
  const vaneBuilt = buildKineticSubmesh(WEATHERVANE_NODE, buildCupolaWeathervaneGrid(P), [110, 214, 81], [MID_X + 0.5, RIDGE_Y + 21, MID_Z + 0.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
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
    h.object3D.children.push(doorBuilt.node, signBuilt.node, vaneBuilt.node);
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
  h.kineticParts = runtimeKineticParts;
  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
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
