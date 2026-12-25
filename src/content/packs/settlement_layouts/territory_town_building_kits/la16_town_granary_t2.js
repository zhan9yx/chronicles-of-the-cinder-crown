/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_granary_t2.js
 * Unified Single Gold Version (Batch L2-Arch #48) — Twin-Bay Masonry & Silo Granary Tier 2:
 * `c7_town_granary_t2` (领地谷仓二阶 / Twin-Bay Masonry & Silo Granary).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `silk`, `fabric`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent ashlar, weathered Ironthorn kiln-brick (`MAT_TILE` with `ashlar`
 *   brush), warm ochre lime plaster, seasoned dark oak, and slate-blue roof tiling with pure
 *   vertical course parity (`Math.floor(y / 3) % 2`), damp plinth weathering, >= 85% LOD0
 *   retention, <= 5 MB strict Atlas GLB, and true LOD1 downsampling.
 * - Slope-ready 0.875m solid rough-stone foundation skirt (`GRADE = 14`, `ORIGIN_Y = -0.875m`
 *   with single-shift guard), East octagonal cut-stone grain silo tower with wrought-iron hoops,
 *   front & west heavy-timber wagon unloading canopies, 2F cantilevered pulley hoist dormer with
 *   grounded pediment, ventilated clerestory ridge monitor, and strictly DRY closed-shell East
 *   forecourt carved stone rainwater cistern (`fluidContainers` `capacityL: 1504` + `fluidSources`,
 *   zero static water voxels).
 * - Zero occluded glass across all 19 recessed shuttered, silo lookout, and ridge-monitor windows
 *   (`plane + 0.5 + sign * d` offset), zero floating/dropped/shifted/declipped cloth across 4 solid-pier
 *   banners + 2 canopy valances (`<= 0xf0` RGB channels, `1x1x1` brass pin rings on `d = +5` bars),
 *   and 3 separable compact `VoxelCraftGrid` kinetic submeshes (`granary_main_gate_leaf`,
 *   `granary_hoist_pulley`, `granary_cupola_vane` using `mode: 'rotate'`).
 * - Reconciled 9-socket / 9-port union (`la16 + p4s2`), `storageProfile` (`slots: 36` = 24 + 12),
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto
 *   `atomicSpec`).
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

export const id = 'c7_town_granary_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const DIM_X = 224;
const DIM_Y = 204;
const DIM_Z = 188;
const GRADE = 14; // 0.875m solid damp-proof rough-stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GATE_NODE = 'granary_main_gate_leaf';
const HOIST_NODE = 'granary_hoist_pulley';
const VANE_NODE = 'granary_cupola_vane';

const A = 30;
const B = 158;
const C = 34;
const D = 146;
const MID_X = 94;
const FLOOR1_Y = GRADE + 4; // 18 (+0.25m)
const FLOOR2 = 66; // +3.25m
const PLATE = 114; // +6.25m
const RISE = 36;
const RIDGE_Y = PLATE + RISE; // 150 (+8.50m)

const SILO_CX = 176;
const SILO_CZ = 90;
const SILO_R = 24;
const SILO_IN = 18;
const SILO_TOP = 132;

const MON_X0 = MID_X - 24; // 70
const MON_X1 = MID_X + 24; // 118
const MON_Z0 = 78;
const MON_Z1 = 102;
const MON_Y0 = RIDGE_Y - 4; // 146
const MON_Y1 = RIDGE_Y + 14; // 164

// Strictly DRY East forecourt carved stone rainwater cistern (zero baked water voxels)
const CISTERN = Object.freeze({
  x0: 162,
  x1: 194,
  z0: 128,
  z1: 146,
  floorY: GRADE + 4, // 18 (+0.25m)
  rimY: GRADE + 14, // 28 (+0.875m)
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; aligned to X=6..203 -> 105.0, Z=25..175 -> 100.5)
const NOM_CX = 105.0;
const NOM_CZ = 100.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.25m
const F2_M = nomY(FLOOR2 + 3); // +3.4375m
const STORY1_M = r4((FLOOR2 - FLOOR1_Y) * VS); // 3.0m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.0m

const PAL = Object.freeze({
  stoneDeep: 0x4d555f,
  plinth: 0x646d77,
  quoin: 0x868f9b,
  dado: 0x737b86,
  siloStone: 0x6d7681,
  siloTrim: 0x9199a4,
  brickA: 0x8d4a3a,
  brickB: 0x743c2f,
  wallA: 0xddd2ba,
  wallB: 0xcbc0a8,
  timberDark: 0x3b2618,
  timberMid: 0x523724,
  plankA: 0xa67349,
  plankB: 0x875a35,
  floorTileA: 0x83796b,
  floorTileB: 0x6e665a,
  pavingA: 0x6c737b,
  pavingB: 0x596068,
  slateMain: 0x465867,
  slateDark: 0x354450,
  slateLight: 0x5b7080,
  copperRoof: 0x427c6e,
  shutter: 0x365769,
  iron: 0x333942,
  bronze: 0xc79540,
  grainA: 0xd9ad4a,
  grainB: 0xc89a3b,
  sackA: 0xc3a36d,
  sackB: 0xa58653,
  bannerBlue: 0x355e73, // RGB <= 0xf0
  bannerCrimson: 0x8c342d, // RGB <= 0xf0
  bannerGold: 0xc2922e, // RGB <= 0xf0
  valanceCanvas: 0xd8c7a0, // RGB <= 0xf0
  lanternGlow: 0xffd27a,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'granary_forecourt_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 1504,
    spillRimY: nomY(CISTERN.rimY),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(CISTERN.x0 + 2), y: nomY(CISTERN.floorY), z: nomZ(CISTERN.z0 + 2) }),
      max: Object.freeze({ x: nomX(CISTERN.x1 - 2), y: nomY(CISTERN.rimY), z: nomZ(CISTERN.z1 - 2) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'granary_forecourt_cistern_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: nomX((CISTERN.x0 + CISTERN.x1) * 0.5),
          y: nomY(CISTERN.rimY),
          z: nomZ((CISTERN.z0 + CISTERN.z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'granary_forecourt_cistern_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: nomX(CISTERN.x0 + 4),
          y: nomY(CISTERN.rimY + 2),
          z: nomZ(CISTERN.z0 + 3),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'granary_forecourt_cistern_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: nomX(CISTERN.x0 + 4),
      y: nomY(CISTERN.rimY + 3),
      z: nomZ(CISTERN.z0 + 3),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.15,
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.375,
  depthM: 9.4375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'wagon_canopy_arched_cartway_and_silo_forecourt',
      planeCoordM: 4.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.375,
      flushFace: false,
      cornerType: 'stepped_ironthorn_ashlar_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'buttressed_masonry_loading_rear_elevation',
      planeCoordM: -4.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.375,
      flushFace: false,
      cornerType: 'stepped_ironthorn_ashlar_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_covered_wagon_unloading_dock',
      planeCoordM: -6.1875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'timber_unloading_canopy',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_octagonal_stone_grain_silo_and_dry_cistern',
      planeCoordM: 6.1875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'iron_hooped_octagonal_silo',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'granary_south_portal',
      portId: 'granary_south_portal',
      role: 'south_wagon_cartway_arch',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.5,
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'granary_north_loading_door',
      portId: 'granary_north_loading_door',
      role: 'north_cart_loading_portal',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.75,
      clearHeightM: 2.25,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_granary_t2',
      minX: -6.1875,
      maxX: 6.1875,
      minZ: -4.7188,
      maxZ: 4.7188,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'damp_proof_ironthorn_rough_stone_plinth_with_silo_and_dry_cistern',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'granary_rough_stone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'granary_brick_and_silo_masonry_1f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_coursed_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'granary_half_timber_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_granary_hoist_pulley',
      kind: 'cantilever_hoist_pulley',
      at: Object.freeze([nomX(MID_X + 0.5), nomY(PLATE + 1), nomZ(D + 24)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(FLOOR2 + 2),
    }),
    Object.freeze({
      id: 'fix_granary_ridge_vane',
      kind: 'rooftop_weathervane',
      at: Object.freeze([nomX(MID_X + 0.5), nomY(MON_Y1 + 11), nomZ(90.5)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: nomY(MON_Y1 + 11),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 705,
  name: '领地谷仓二阶',
  nameEn: 'Twin-Bay Masonry & Silo Granary',
  lore: '粗石防潮底座配阶梯扶壁与防鼠石槽的双跨砖石大谷仓，东翼附建铁箍八角石砌储粮筒仓塔与无静水蓄水石槽，正西双侧设马车卸粮雨棚与二层吊粮木臂滑轮阁楼，屋脊立通风天窗脊亭，储粮容积与防潮等级远超一阶木仓。',
  category: 'building',
  subCategory: 'territory_agricultural_storage',
  polityId: 'marches_ironthorn',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_granary_t2',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 3.0,
  doorClearHeightM: 2.5,
  tags: Object.freeze(['territory_kit', 'granary_barn', 'tier_2', 'agriculture', 'storage']),
  kit: Object.freeze({
    upgradeLineId: 'granary_barn',
    tier: 2,
    maxTier: 3,
    prerequisiteId: 'c7_town_granary_t1',
    buildCostGp: 240,
    timberUnits: 45,
    stoneUnits: 38,
    ironUnits: 10,
    residentBeds: 2,
    jobSlots: 4,
    jobRoleTag: 'farmer',
    defenseRating: 14,
  }),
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
  passable: true,
  floors: Object.freeze([0, F2_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 2.5 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 24,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'granary_main_hall_1f',
      name: '一层双跨主粮仓与计量厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: nomX(A + 5), maxX: nomX(B - 5), minY: F1_M, maxY: nomY(FLOOR2), minZ: nomZ(C + 5), maxZ: nomZ(D - 5) }),
      features: Object.freeze(['双跨承重木柱廊', '分格储麦木仓', '过秤账台与麻袋垛', '通向东翼石筒仓拱门']),
    }),
    Object.freeze({
      id: 'silo_vault_1f',
      name: '东翼八角石砌储粮筒仓下室',
      floor: 1,
      boundsMeters: Object.freeze({ minX: nomX(B), maxX: nomX(SILO_CX + SILO_IN), minY: F1_M, maxY: nomY(FLOOR2), minZ: nomZ(SILO_CZ - SILO_IN), maxZ: nomZ(SILO_CZ + SILO_IN) }),
      features: Object.freeze(['防潮条石底仓', '铁箍八角筒壁', '分级粮斗与取粮闸口']),
    }),
    Object.freeze({
      id: 'sorting_hoist_loft_2f',
      name: '二层过秤分拣与吊粮阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: nomX(A + 5), maxX: nomX(B - 5), minY: F2_M, maxY: nomY(PLATE), minZ: nomZ(C + 5), maxZ: nomZ(D - 5) }),
      features: Object.freeze(['实心木楼梯直达', '吊粮双开阁楼门', '过秤分拣长案', '通向筒仓上层检修口']),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X - 22.5), F1_M, nomZ(D - 3.5)]),
    range: 1.45,
    speed: 1.7,
    defaultState: 'open',
    description: '南正门西侧铁箍橡木卸粮大门扉',
  }),
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(PLATE + 1), nomZ(D + 24)]),
    amplitude: 0.14,
    speed: 1.25,
    phase: 0.0,
    description: '二层吊粮木臂锻铁滑轮与麻袋吊索',
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(MON_Y1 + 11), nomZ(90.5)]),
    speed: 0.45,
    description: '屋脊通风天窗亭顶青铜麦穗风向标',
  }),
]);

function makeSocket(sid, kind, label, pos, facing, part = null) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  const rec = {
    id: sid,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx), y, z: r3(z + dz) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r3(x + dx * 1.2), y, z: r3(z + dz * 1.2) }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('granary_t2_station', 'station', '领地谷仓计量工位', [nomX(MID_X), F1_M, nomZ(D - 10)], '+Z'),
  makeSocket('granary_south_portal', 'door', '双谷仓卸粮主门', [nomX(MID_X), F1_M, nomZ(D)], '+Z'),
  makeSocket('granary_north_loading_door', 'door', '北侧装车后门', [nomX(MID_X), F1_M, nomZ(C)], '-Z'),
  makeSocket('west_bulk_grain_bins', 'storage', '一层西跨橡木大粮槽', [nomX(A + 20), F1_M, nomZ(D - 22)], '+X'),
  makeSocket('grain_sorting_sieve', 'station', '谷物过筛分拣案', [nomX(MID_X), F2_M, nomZ(90)], '+Z'),
  makeSocket('harvest_tally_counter', 'counter', '仓管收粮过磅台', [nomX(B - 22), F1_M, nomZ(C + 18)], '-X'),
  makeSocket('twin_bay_grain_vault', 'storage', '东翼石砌筒仓封存粮库', [nomX(SILO_CX), F1_M, nomZ(SILO_CZ)], '-X'),
  makeSocket('west_hoist_loft_2f', 'control', '二层吊粮滑轮装卸口', [nomX(MID_X), F2_M, nomZ(D + 2)], '+Z', HOIST_NODE),
  makeSocket('forecourt_cistern_trough', 'water', '前庭防鼠蓄水石槽', [nomX((CISTERN.x0 + CISTERN.x1) * 0.5), F1_M, nomZ(CISTERN.z1 + 4)], '+Z'),
]);

export const furnishingMeta = Object.freeze({
  style: 'ironthorn_masonry_silo_granary',
  interactionSockets,
  storageProfile: Object.freeze({
    id: 'twin_bay_grain_vault',
    kind: 'granary_vault',
    containerType: 'twin_bay_masonry_granary_vault',
    slots: 36,
    tags: Object.freeze(['wheat_sacks', 'seed_grain', 'flour_barrels', 'harvest_ledgers']),
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_grain_intake',
      kind: 'station',
      domain: 'storage',
      socket: 'granary_t2_station',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D - 10)]),
    }),
    Object.freeze({
      id: 'granary_south_portal',
      kind: 'door',
      socket: 'granary_south_portal',
      node: GATE_NODE,
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
    }),
    Object.freeze({
      id: 'granary_north_loading_door',
      kind: 'door',
      socket: 'granary_north_loading_door',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(C)]),
    }),
    Object.freeze({
      id: 'west_bulk_grain_bins',
      kind: 'storage',
      socket: 'west_bulk_grain_bins',
      at: Object.freeze([nomX(A + 20), F1_M, nomZ(D - 22)]),
      slots: 24,
      accepts: Object.freeze(['wheat_sacks', 'seed_grain', 'flour_barrels']),
    }),
    Object.freeze({
      id: 'grain_sorting_sieve',
      kind: 'station',
      domain: 'grain_milling',
      socket: 'grain_sorting_sieve',
      at: Object.freeze([nomX(MID_X), F2_M, nomZ(90)]),
    }),
    Object.freeze({
      id: 'harvest_tally_counter',
      kind: 'counter',
      socket: 'harvest_tally_counter',
      at: Object.freeze([nomX(B - 22), F1_M, nomZ(C + 18)]),
    }),
    Object.freeze({
      id: 'twin_bay_grain_vault',
      kind: 'storage',
      socket: 'twin_bay_grain_vault',
      at: Object.freeze([nomX(SILO_CX), F1_M, nomZ(SILO_CZ)]),
      slots: 12,
      accepts: Object.freeze(['seed_grain', 'harvest_ledgers']),
    }),
    Object.freeze({
      id: 'west_hoist_loft_2f',
      kind: 'control',
      socket: 'west_hoist_loft_2f',
      node: HOIST_NODE,
      at: Object.freeze([nomX(MID_X), F2_M, nomZ(D + 2)]),
    }),
    Object.freeze({
      id: 'forecourt_cistern_trough',
      kind: 'water',
      socket: 'forecourt_cistern_trough',
      at: Object.freeze([nomX((CISTERN.x0 + CISTERN.x1) * 0.5), F1_M, nomZ(CISTERN.z1 + 4)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Ironthorn Ashlar, Brick, Plaster, Slate)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeGranaryPainters() {
  const ashlarBrush = paint('ashlar', PAL.plinth);
  const brickBrush = paint('ashlar', PAL.brickA);
  const plasterBrush = paint('plaster', PAL.wallA);
  const slateBrush = paint('tile', PAL.slateMain);

  const makeAshlar = (plane, hexA, hexB, blockW = 14, courseH = 7) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.90 + 0.10 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 11 : 29) * 3) / 3) * 0.10;
    if ((cx + cy) % 7 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makeBrick = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / 5);
    const shift = (cy & 1) * 5;
    const cx = Math.floor((u + shift) / 10);
    const base = ((cx + cy) & 1) === 0 ? PAL.brickA : PAL.brickB;
    const damp = y <= GRADE + 16 ? 0.93 + 0.07 * Math.max(0, (y - GRADE - 10) / 6) : 1.0;
    if ((cx + cy) % 6 === 0) return shadeColorHex(brickBrush(cx * 2, cy * 2, 0), damp);
    return shadeColorHex(base, (0.94 + hash3(cx, cy, plane === 'xy' ? 17 : 37) * 0.11) * damp);
  };

  const makePlaster = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / 16);
    const by = Math.floor(y / 14);
    const base = ((bu + by) & 1) === 0 ? PAL.wallA : PAL.wallB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 13 : 43) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  return {
    stoneDeepXY: makeAshlar('xy', PAL.stoneDeep, PAL.plinth, 14, 7),
    stoneDeepZY: makeAshlar('zy', PAL.stoneDeep, PAL.plinth, 14, 7),
    plinthXY: makeAshlar('xy', PAL.plinth, PAL.dado, 14, 7),
    plinthZY: makeAshlar('zy', PAL.plinth, PAL.dado, 14, 7),
    pavingXZ: makeAshlar('xz', PAL.pavingA, PAL.pavingB, 10, 10),
    floorTileXZ: makeAshlar('xz', PAL.floorTileA, PAL.floorTileB, 10, 10),
    quoin: (x, y, z) => shadeColorHex(PAL.quoin, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.10),
    dado: (x, y, z) => shadeColorHex(PAL.dado, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.10),
    siloStone: (x, y, z) => {
      const cy = Math.floor(y / 6);
      const ca = Math.floor((x + z) / 10);
      const base = ((cy + ca) & 1) === 0 ? PAL.siloStone : PAL.dado;
      return shadeColorHex(base, 0.94 + hash3(ca, cy, 59) * 0.11);
    },
    siloTrim: (x, y, z) => shadeColorHex(PAL.siloTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    brickXY: makeBrick('xy'),
    brickZY: makeBrick('zy'),
    plasterXY: makePlaster('xy'),
    plasterZY: makePlaster('zy'),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    timberMid: (x, y, z) => shadeColorHex(PAL.timberMid, 0.94 + hash3(x >> 3, y >> 3, z >> 3) * 0.11),
    plank: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 14);
      return shadeColorHex(((px + pz) & 1) === 0 ? PAL.plankA : PAL.plankB, 0.95 + hash3(px, y >> 3, pz) * 0.09);
    },
    plankDark: (x, y, z) => shadeColorHex(PAL.plankB, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    // Pure vertical course parity (Math.floor(y / 3) % 2) eliminates checkerboard roof gables
    slateRoof: (x, y, z) => {
      const course = Math.floor(y / 3);
      const colIdx = Math.floor(x / 12) + Math.floor(z / 12);
      const base = (course & 1) === 0 ? PAL.slateMain : PAL.slateDark;
      if (course % 5 === 0) return shadeColorHex(PAL.slateLight, 0.95 + hash3(colIdx, course, 19) * 0.09);
      if ((course + colIdx) % 9 === 0) return shadeColorHex(slateBrush(colIdx * 2, course * 2, 0), 0.96);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 23) * 0.10);
    },
    slateDark: (x, y, z) => shadeColorHex(PAL.slateDark, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.10),
    copperRoof: (x, y, z) => shadeColorHex(PAL.copperRoof, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    shutter: (x, y, z) => shadeColorHex(PAL.shutter, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    iron: (x, y, z) => shadeColorHex(PAL.iron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronze: (x, y, z) => shadeColorHex(PAL.bronze, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    grain: (x, y, z) => shadeColorHex(((x + z) & 2) === 0 ? PAL.grainA : PAL.grainB, 0.94 + hash3(x >> 1, y >> 1, z >> 1) * 0.11),
    sack: (x, y, z) => shadeColorHex(((x >> 2) + (z >> 2)) % 2 === 0 ? PAL.sackA : PAL.sackB, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    lanternGlow: PAL.lanternGlow,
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

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const diag = Math.floor(r * 1.42);
  return ax <= r && az <= r && (ax + az) <= diag;
}

function fillOctagonDisk(g, cx, cz, y0, y1, r, col, mat) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (inOctagon(dx, dz, r)) {
          if (col === 0) {
            g.clearBox(cx + dx, y, cz + dz, cx + dx, y, cz + dz);
          } else {
            g.set(cx + dx, y, cz + dz, typeof col === 'function' ? col(cx + dx, y, cz + dz) : col, mat);
          }
        }
      }
    }
  }
}

function fillOctagonRing(g, cx, cz, y0, y1, rOut, rIn, col, mat) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (inOctagon(dx, dz, rOut) && !inOctagon(dx, dz, rIn)) {
          g.set(cx + dx, y, cz + dz, typeof col === 'function' ? col(cx + dx, y, cz + dz) : col, mat);
        }
      }
    }
  }
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, col, mat) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, col, mat);
  g.box(x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, col, mat);
  g.box(x0 - proj, y, z0, x0, y + 1, z1, col, mat);
  g.box(x1, y, z0, x1 + proj, y + 1, z1, col, mat);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function addHangingLantern(g, cx, cy, cz, topY, P) {
  g.box(cx, cy + 5, cz, cx, Math.max(cy + 9, topY), cz, P.iron, MAT_FORGED);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, P.bronze, MAT_BRASS);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, P.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, P.iron, MAT_FORGED);
  g.box(cx - 2, cy + 1, cz - 2, cx - 2, cy + 3, cz - 2, P.iron, MAT_IRON);
  g.box(cx + 2, cy + 1, cz - 2, cx + 2, cy + 3, cz - 2, P.iron, MAT_IRON);
  g.box(cx - 2, cy + 1, cz + 2, cx - 2, cy + 3, cz + 2, P.iron, MAT_IRON);
  g.box(cx + 2, cy + 1, cz + 2, cx + 2, cy + 3, cz + 2, P.iron, MAT_IRON);
}

/**
 * Recessed shuttered granary window: outer frame first, clear cavity strictly after,
 * 6-connected recessed warm backing at d=-5 resting on interior sill, flush mullion at d=0, glass at d=-2.8.
 */
function carveGranaryWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs, opts = {}) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const withShutters = opts.shutters !== false;
  const withLouvers = opts.louvers !== false;

  // Outer dressed-stone sill (extending to d=-5 so recessed backing stays 6-connected) + corbels + lintel + timber jambs
  stampStone(center - wHalf - 2, sillY - 2, -5, center + wHalf + 2, sillY - 1, 3, P.quoin, MAT_ASHLAR);
  stampStone(center - wHalf - 1, sillY - 4, 0, center - wHalf + 1, sillY - 3, 2, P.dado, MAT_ASHLAR);
  stampStone(center + wHalf - 1, sillY - 4, 0, center + wHalf + 1, sillY - 3, 2, P.dado, MAT_ASHLAR);
  stampStone(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 3, P.quoin, MAT_ASHLAR);
  stampTimber(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.timberMid, MAT_TIMBER);
  stampTimber(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.timberMid, MAT_TIMBER);

  // Carve full recessed opening AFTER outer frame (d = -4..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -4, center + wHalf, topY, 2);

  // Warm recessed amber interior backing at d = -5 (6-connected to sillY-1, strictly behind glass at d = -2.8)
  stampStone(center - wHalf + 1, sillY, -5, center + wHalf - 1, topY - 1, -5, P.lanternGlow, MAT_LAMP);

  // Flush exterior dark-oak mullion & upper ventilation louvers at d = 0 (strictly proud of glass)
  stampTimber(center, sillY, 0, center, topY, 0, P.timberDark, MAT_TIMBER);
  if (withLouvers) {
    for (let ly = topY - 4; ly <= topY - 2; ly += 2) {
      stampTimber(center - wHalf, ly, 0, center + wHalf, ly, 0, P.timberDark, MAT_TIMBER);
    }
  } else {
    stampTimber(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 0, P.timberDark, MAT_TIMBER);
  }

  if (withShutters) {
    stampTimber(center - wHalf - 5, sillY, 1, center - wHalf - 3, topY, 2, P.shutter, MAT_TIMBER);
    stampTimber(center + wHalf + 3, sillY, 1, center + wHalf + 5, topY, 2, P.shutter, MAT_TIMBER);
    for (const hy of [sillY + 3, topY - 3]) {
      stampStone(center - wHalf - 4, hy, 2, center - wHalf - 2, hy, 2, P.iron, MAT_IRON);
      stampStone(center + wHalf + 2, hy, 2, center + wHalf + 4, hy, 2, P.iron, MAT_IRON);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.8,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint: 0x9ec8d9,
  });
}

/**
 * Mount a solid-pier vertical banner with `1x1x1` brass pin collars on a crossbar projected
 * to `d = +5` (clear of `steppedPier` d <= +4), zero downward bracket overhang, parity-invariant
 * cloth pin coordinates (`sign > 0 ? outerVox + 1.05 : outerVox + 0.05`).
 */
function mountPierBanner(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerD = 5;
  const outerVox = plane + sign * outerD;

  // Wrought-iron crossbar at d = +4..+5, y = rodY..rodY+1 (ZERO downward overhang into rodY-1)
  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.iron, MAT_FORGED);
  // Wall support arms strictly at y = rodY..rodY+1
  stamp(centerU - 2, rodY, 0, centerU - 1, rodY + 1, outerD - 1, P.iron, MAT_FORGED);
  stamp(centerU + 1, rodY, 0, centerU + 2, rodY + 1, outerD - 1, P.iron, MAT_FORGED);

  // Contrasting 1x1x1 MAT_BRASS pin rings strictly on exposed outerVox at t = -0.4, 0, +0.4
  const banWM = r4(banWCells * VS);
  const banHM = r4(banHCells * VS);
  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * banWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.bronze(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.bronze(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - banHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [banWM, banHM],
    tint,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.06,
    phase,
  });
}

/**
 * Mount a canopy valance (`kind: 'awning'`) sized as a multiple of 5 voxels with `1x1x1` brass
 * pin collars at `t = -0.4, 0, +0.4` on the outer canopy fascia beam.
 */
function mountCanopyValance(g, face, outerVox, centerU, rodY, valWCells, valHCells, tint, phase, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * valWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.bronze(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.bronze(cu, rodY, outerVox), MAT_BRASS);
    }
  }
  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - valHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(valWCells * VS), r4(valHCells * VS)],
    tint,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.04,
    phase,
  });
}

function buildGranaryVoxels(P) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. DAMP-PROOF ROUGH-STONE FOUNDATION, UNLOADING APRONS & DRY CISTERN
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, P.stoneDeepXY, MAT_STONE);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, P.plinthXY, MAT_ASHLAR);
  g.box(A, GRADE + 5, C, B, GRADE + 10, D, P.plinthXY, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, GRADE + 10, 2, P.quoin, MAT_ASHLAR);

  // Front (+Z) wagon unloading apron & stepped stone threshold
  g.box(A + 16, 0, D + 1, B - 16, GRADE - 1, D + 30, P.stoneDeepXY, MAT_STONE);
  g.box(A + 18, GRADE, D + 1, B - 18, GRADE + 2, D + 28, P.pavingXZ, MAT_STONE);
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 24, GRADE + s, D + 1, MID_X + 24, GRADE + s + 1, D + 24 - s * 5, P.pavingXZ, MAT_ASHLAR);
  }

  // Front-left & front-right rat-guard stone grain sampling troughs (dry golden grain mounds)
  for (const [tx0, tx1] of [[A + 6, A + 22], [B - 22, B - 6]]) {
    g.box(tx0, 0, D + 1, tx1, GRADE + 2, D + 14, P.stoneDeepXY, MAT_STONE);
    g.box(tx0 + 2, GRADE + 3, D + 3, tx1 - 2, GRADE + 9, D + 12, P.plinthXY, MAT_ASHLAR);
    g.clearBox(tx0 + 4, GRADE + 6, D + 5, tx1 - 4, GRADE + 9, D + 10);
    g.box(tx0 + 4, GRADE + 6, D + 5, tx1 - 4, GRADE + 7, D + 10, P.grain, MAT_THATCH);
  }

  // West (-X) covered wagon unloading dock foundation & steps
  g.box(A - 24, 0, C + 18, A - 1, GRADE - 1, D - 18, P.stoneDeepZY, MAT_STONE);
  g.box(A - 22, GRADE, C + 20, A - 1, GRADE + 4, D - 20, P.plinthZY, MAT_ASHLAR);
  g.box(A - 21, GRADE + 5, C + 21, A - 1, GRADE + 6, D - 21, P.plank, MAT_TIMBER);
  for (let s = 0; s < 3; s += 1) {
    g.box(A - 18, GRADE, D - 19 + s * 3, A - 4, GRADE + 5 - s * 2, D - 17 + s * 3, P.quoin, MAT_ASHLAR);
    g.box(A - 18, GRADE, C + 17 - s * 3, A - 4, GRADE + 5 - s * 2, C + 19 - s * 3, P.quoin, MAT_ASHLAR);
  }

  // East forecourt strictly DRY closed-shell stone cistern & copper roof-gutter downspout
  g.box(CISTERN.x0 - 2, 0, CISTERN.z0 - 2, CISTERN.x1 + 2, GRADE + 2, CISTERN.z1 + 2, P.stoneDeepXY, MAT_STONE);
  g.box(CISTERN.x0, GRADE + 3, CISTERN.z0, CISTERN.x1, CISTERN.rimY - 1, CISTERN.z1, P.plinthXY, MAT_ASHLAR);
  g.box(CISTERN.x0 - 1, CISTERN.rimY, CISTERN.z0 - 1, CISTERN.x1 + 1, CISTERN.rimY, CISTERN.z1 + 1, P.quoin, MAT_ASHLAR);
  g.clearBox(CISTERN.x0 + 2, CISTERN.floorY + 1, CISTERN.z0 + 2, CISTERN.x1 - 2, CISTERN.rimY + 2, CISTERN.z1 - 2);
  // Copper downspout running from East hall eave into cistern inlet
  g.box(B + 1, CISTERN.rimY + 3, D - 6, B + 3, PLATE - 1, D - 4, P.copperRoof, MAT_BRASS);
  g.box(B + 1, CISTERN.rimY + 2, CISTERN.z0 + 2, CISTERN.x0 + 5, CISTERN.rimY + 4, CISTERN.z0 + 4, P.copperRoof, MAT_BRASS);

  // =========================================================================
  // 2. MAIN TWIN-BAY GRANARY WALLS (1F KILN-BRICK + 2F HALF-TIMBER PLASTER)
  // =========================================================================
  // 1F orthogonal brick exterior walls (MAT_TILE with ashlar brick brush)
  g.box(A, GRADE + 11, C, B, FLOOR2, C + 4, P.brickXY, MAT_TILE);
  g.box(A, GRADE + 11, D - 4, B, FLOOR2, D, P.brickXY, MAT_TILE);
  g.box(A, GRADE + 11, C, A + 4, FLOOR2, D, P.brickZY, MAT_TILE);
  g.box(B - 4, GRADE + 11, C, B, FLOOR2, D, P.brickZY, MAT_TILE);
  // Subtle darker brick soldier belt courses
  for (const by of [GRADE + 20, GRADE + 34]) {
    g.box(A, by, C, B, by + 1, C + 4, P.dado, MAT_ASHLAR);
    g.box(A, by, D - 4, B, by + 1, D, P.dado, MAT_ASHLAR);
    g.box(A, by, C, A + 4, by + 1, D, P.dado, MAT_ASHLAR);
    g.box(B - 4, by, C, B, by + 1, D, P.dado, MAT_ASHLAR);
  }

  // 2F orthogonal warm ochre lime-plaster walls
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D - 4, B, PLATE, D, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D, P.plasterZY, MAT_PLASTER);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D, P.plasterZY, MAT_PLASTER);

  // Timber girdle & stone water-table belt bands
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 2, P.timberMid, MAT_TIMBER);
  addCorniceBand(g, A, B, C, D, FLOOR2 + 2, 1, P.quoin, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, P.timberDark, MAT_TIMBER);

  // Hollow 1F & 2F floor decks
  g.clearBox(A + 5, GRADE + 5, C + 5, B - 5, FLOOR2 - 1, D - 5);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D - 5, P.floorTileXZ, MAT_TILE);
  g.clearBox(A + 5, FLOOR2 + 4, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 3, D - 5, P.plank, MAT_TIMBER);

  // =========================================================================
  // 3. CORNER QUOINS, ARCHITECTURAL RELIEF STEPPED PIERS & HALF-TIMBERING
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, FLOOR2, -1, -1, P.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, FLOOR2, 1, -1, P.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, FLOOR2, -1, 1, P.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, FLOOR2, 1, 1, P.quoin);

  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // Corner & bay stepped masonry piers on front & rear
  for (const bx of [A + 5, MID_X - 28, MID_X + 28, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: P.plinthXY, trim: P.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 8, half: 3, stone: P.plinthXY, trim: P.quoin });
  }
  steppedPier(rearStamp, { center: MID_X - 18, base: GRADE, spring: GRADE + 34, half: 3, stone: P.plinthXY, trim: P.quoin });
  steppedPier(rearStamp, { center: MID_X + 18, base: GRADE, spring: GRADE + 34, half: 3, stone: P.plinthXY, trim: P.quoin });

  for (const bz of [C + 8, C + 40, D - 40, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: P.plinthZY, trim: P.quoin });
  }
  for (const bz of [C + 8, D - 8]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 8, half: 3, stone: P.plinthZY, trim: P.quoin });
  }

  // 2F exterior projecting half-timber posts, horizontal mid-rails & diagonal braces
  for (const tx of [A + 2, A + 36, MID_X - 24, MID_X + 24, B - 36, B - 2]) {
    g.box(tx - 1, FLOOR2 + 1, D, tx + 1, PLATE, D + 1, P.timberMid, MAT_TIMBER);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C, P.timberMid, MAT_TIMBER);
  }
  g.box(A, FLOOR2 + 22, D, B, FLOOR2 + 24, D + 1, P.timberMid, MAT_TIMBER);
  g.box(A, FLOOR2 + 22, C - 1, B, FLOOR2 + 24, C, P.timberMid, MAT_TIMBER);

  for (const tz of [C + 2, C + 36, C + 56, D - 36, D - 2]) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A, PLATE, tz + 1, P.timberMid, MAT_TIMBER);
    g.box(B, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, P.timberMid, MAT_TIMBER);
  }
  g.box(A - 1, FLOOR2 + 22, C, A, FLOOR2 + 24, D, P.timberMid, MAT_TIMBER);
  g.box(B, FLOOR2 + 22, C, B + 1, FLOOR2 + 24, D, P.timberMid, MAT_TIMBER);

  for (let i = 0; i < 16; i += 1) {
    const t = Math.floor(i * 1.1);
    g.box(A - 1, FLOOR2 + 4 + i, C + 8 + t, A, FLOOR2 + 5 + i, C + 9 + t, P.timberDark, MAT_TIMBER);
    g.box(A - 1, FLOOR2 + 4 + i, D - 8 - t, A, FLOOR2 + 5 + i, D - 9 - t, P.timberDark, MAT_TIMBER);
  }

  // =========================================================================
  // 4. ATTACHED EAST (+X) OCTAGONAL STONE GRAIN SILO TOWER
  // =========================================================================
  fillOctagonDisk(g, SILO_CX, SILO_CZ, 0, GRADE - 1, SILO_R + 3, P.stoneDeepXY, MAT_STONE);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE, GRADE + 4, SILO_R + 2, P.plinthXY, MAT_ASHLAR);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE + 5, GRADE + 10, SILO_R + 1, P.dado, MAT_ASHLAR);
  fillOctagonRing(g, SILO_CX, SILO_CZ, GRADE + 10, GRADE + 11, SILO_R + 2, SILO_R - 1, P.quoin, MAT_ASHLAR);

  fillOctagonRing(g, SILO_CX, SILO_CZ, GRADE + 11, SILO_TOP, SILO_R, SILO_IN, P.siloStone, MAT_ASHLAR);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, GRADE + 5, SILO_TOP - 2, SILO_IN, 0);
  fillOctagonDisk(g, SILO_CX, SILO_CZ, FLOOR1_Y, FLOOR1_Y, SILO_IN, P.floorTileXZ, MAT_TILE);
  fillOctagonRing(g, SILO_CX, SILO_CZ, FLOOR2, FLOOR2 + 2, SILO_IN, SILO_IN - 6, P.plank, MAT_TIMBER);

  // 3 Projecting wrought-iron tension hoops & stone masonry stringcourses
  for (const hy of [44, 78, 112]) {
    fillOctagonRing(g, SILO_CX, SILO_CZ, hy, hy + 2, SILO_R + 1, SILO_R - 1, P.iron, MAT_FORGED);
  }
  for (const cy of [30, 62, 96]) {
    fillOctagonRing(g, SILO_CX, SILO_CZ, cy, cy + 1, SILO_R + 1, SILO_R, P.siloTrim, MAT_ASHLAR);
  }
  fillOctagonRing(g, SILO_CX, SILO_CZ, SILO_TOP - 4, SILO_TOP - 2, SILO_R + 2, SILO_R - 2, P.quoin, MAT_ASHLAR);
  fillOctagonRing(g, SILO_CX, SILO_CZ, SILO_TOP - 1, SILO_TOP + 1, SILO_R + 3, SILO_R - 2, P.timberMid, MAT_TIMBER);

  // Stepped conical blue-grey slate tile roof on silo (pure vertical course parity)
  for (let step = 0; step <= 32; step += 1) {
    const r = Math.max(1, Math.round((SILO_R + 4) * (1 - step / 34)));
    fillOctagonDisk(g, SILO_CX, SILO_CZ, SILO_TOP + 2 + step, SILO_TOP + 2 + step, r, P.slateRoof, MAT_TILE);
  }
  // Bronze grain-sheaf finial atop silo
  g.box(SILO_CX - 1, SILO_TOP + 35, SILO_CZ - 1, SILO_CX + 1, SILO_TOP + 42, SILO_CZ + 1, P.bronze, MAT_BRASS);
  g.box(SILO_CX - 2, SILO_TOP + 38, SILO_CZ - 2, SILO_CX + 2, SILO_TOP + 39, SILO_CZ + 2, P.bronze, MAT_BRASS);

  // Silo exterior recessed lookout windows (+X, +Z, -Z) & barred lower vent slits
  carveGranaryWindow(g, 'right', SILO_CX + SILO_R, SILO_CZ, 86, 5, 16, P, glassSpecs, { shutters: false });
  carveGranaryWindow(g, 'front', SILO_CZ + SILO_R, SILO_CX, 86, 5, 16, P, glassSpecs, { shutters: false });
  carveGranaryWindow(g, 'rear', SILO_CZ - SILO_R, SILO_CX, 86, 5, 16, P, glassSpecs, { shutters: false });

  for (const vy of [34, 52]) {
    g.clearBox(SILO_CX + SILO_R - 4, vy, SILO_CZ - 2, SILO_CX + SILO_R + 1, vy + 7, SILO_CZ + 2);
    g.box(SILO_CX + SILO_R - 1, vy, SILO_CZ, SILO_CX + SILO_R - 1, vy + 7, SILO_CZ, P.iron, MAT_IRON);
  }

  // Interior arched doorways connecting main granary East wall into Silo (1F & 2F)
  g.clearBox(B - 6, GRADE + 5, SILO_CZ - 9, SILO_CX - SILO_IN + 2, GRADE + 38, SILO_CZ + 9);
  g.box(B - 4, GRADE + 39, SILO_CZ - 11, B + 2, GRADE + 41, SILO_CZ + 11, P.timberMid, MAT_TIMBER);
  g.clearBox(B - 6, FLOOR2 + 4, SILO_CZ - 7, SILO_CX - SILO_IN + 2, FLOOR2 + 34, SILO_CZ + 7);
  g.box(B - 4, FLOOR2 + 35, SILO_CZ - 9, B + 2, FLOOR2 + 37, SILO_CZ + 9, P.timberMid, MAT_TIMBER);

  // Golden grain mound & oak grain chute inside Silo 1F
  fillOctagonDisk(g, SILO_CX + 4, SILO_CZ, GRADE + 5, GRADE + 16, 10, P.grain, MAT_THATCH);
  fillOctagonDisk(g, SILO_CX + 5, SILO_CZ, GRADE + 17, GRADE + 23, 6, P.grain, MAT_THATCH);
  g.box(SILO_CX - 12, GRADE + 5, SILO_CZ - 10, SILO_CX - 4, GRADE + 15, SILO_CZ - 6, P.plankDark, MAT_TIMBER);

  // =========================================================================
  // 5. MAIN PITCHED SLATE GABLE ROOF & VENTILATED CLERESTORY RIDGE MONITOR
  // =========================================================================
  const halfDepth = Math.floor((D - C) / 2); // 56
  const zCenter = Math.floor((C + D) / 2); // 90
  for (let dy = 0; dy <= RISE; dy += 1) {
    const y = PLATE + dy;
    const zSpan = Math.max(2, Math.round((halfDepth + 6) * (1 - dy / RISE)));
    const zSouth = zCenter + zSpan;
    const zNorth = zCenter - zSpan;
    // Left & right sloped 4-vox slate roof shells (strictly leaving gable ends crisp)
    g.box(A - 6, y, Math.max(zCenter, zSouth - 4), B + 6, y, zSouth, P.slateRoof, MAT_TILE);
    g.box(A - 6, y, zNorth, B + 6, y, Math.min(zCenter, zNorth + 4), P.slateRoof, MAT_TILE);
    // West & East triangular plaster gable walls up under slope
    if (zSpan > 6 && dy < RISE - 1) {
      const zW0 = Math.max(C, zNorth + 4);
      const zW1 = Math.min(D, zSouth - 4);
      if (zW1 > zW0) {
        g.box(A, y, zW0, A + 4, y, zW1, P.plasterZY, MAT_PLASTER);
        g.box(B - 4, y, zW0, B, y, zW1, P.plasterZY, MAT_PLASTER);
      }
    }
    // Dark oak gable bargeboards at A-6 and B+6
    g.box(A - 6, y, Math.max(zCenter, zSouth - 2), A - 5, y, zSouth, P.timberDark, MAT_TIMBER);
    g.box(A - 6, y, zNorth, A - 5, y, Math.min(zCenter, zNorth + 2), P.timberDark, MAT_TIMBER);
    g.box(B + 5, y, Math.max(zCenter, zSouth - 2), B + 6, y, zSouth, P.timberDark, MAT_TIMBER);
    g.box(B + 5, y, zNorth, B + 6, y, Math.min(zCenter, zNorth + 2), P.timberDark, MAT_TIMBER);
  }
  // Crown slate ridge cap
  g.box(A - 7, RIDGE_Y, zCenter - 3, B + 7, RIDGE_Y + 2, zCenter + 3, P.slateDark, MAT_TILE);

  // Exposed rafter tails along front & rear eaves + gable collar beams
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 5, P.timberDark, MAT_TIMBER);
    g.box(rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, P.timberDark, MAT_TIMBER);
  }
  g.box(A - 1, PLATE + 14, C + 18, A, PLATE + 16, D - 18, P.timberMid, MAT_TIMBER);
  g.box(B, PLATE + 14, C + 18, B + 1, PLATE + 16, D - 18, P.timberMid, MAT_TIMBER);

  // Central Rooftop Ventilated Clerestory Ridge Monitor Pavilion
  g.box(MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, P.timberMid, MAT_TIMBER);
  // Hip roof over ridge monitor
  for (let dy = 0; dy <= 10; dy += 1) {
    const ix = Math.round((dy / 10) * 14);
    const iz = Math.round((dy / 10) * 11);
    g.box(MON_X0 - 4 + ix, MON_Y1 + dy, MON_Z0 - 4 + iz, MON_X1 + 4 - ix, MON_Y1 + dy, MON_Z1 + 4 - iz, P.slateRoof, MAT_TILE);
  }
  // Clear full monitor interior strictly AFTER roof & post stamping so clerestory panes have 0 occlusion!
  g.clearBox(MON_X0 + 3, MON_Y0 + 3, MON_Z0 + 3, MON_X1 - 3, MON_Y1 - 2, MON_Z1 - 3);
  for (const mx of [MID_X - 14, MID_X, MID_X + 14]) {
    g.clearBox(mx - 4, MON_Y0 + 5, MON_Z1 - 4, mx + 4, MON_Y1 - 3, MON_Z1 + 1);
    g.clearBox(mx - 4, MON_Y0 + 5, MON_Z0 - 1, mx + 4, MON_Y1 - 3, MON_Z0 + 4);
    g.box(mx - 4, MON_Y0 + 9, MON_Z1, mx + 4, MON_Y0 + 9, MON_Z1, P.timberDark, MAT_TIMBER);
    g.box(mx - 4, MON_Y0 + 9, MON_Z0, mx + 4, MON_Y0 + 9, MON_Z0, P.timberDark, MAT_TIMBER);
    // Warm recessed clerestory glow strips grounded to monitor floor
    g.box(mx, MON_Y0 + 2, 90, mx, MON_Y0 + 6, 90, P.iron, MAT_FORGED);
    g.box(mx - 2, MON_Y0 + 6, 90, mx + 2, MON_Y1 - 5, 90, P.lanternGlow, MAT_LAMP);
    glassSpecs.push({
      face: 'front',
      plane: MON_Z1,
      u: mx + 0.5,
      v: (MON_Y0 + 5 + MON_Y1 - 3) * 0.5,
      d: -2.2,
      size: [r4(8 * VS), r4(9 * VS)],
      tint: 0xaad4e6,
    });
    glassSpecs.push({
      face: 'rear',
      plane: MON_Z0,
      u: mx + 0.5,
      v: (MON_Y0 + 5 + MON_Y1 - 3) * 0.5,
      d: -2.2,
      size: [r4(8 * VS), r4(9 * VS)],
      tint: 0xaad4e6,
    });
  }
  // Bronze ridge-monitor end finials
  for (const fx of [MON_X0 + 10, MON_X1 - 10]) {
    g.box(fx, MON_Y1 + 10, 90, fx, MON_Y1 + 15, 90, P.bronze, MAT_BRASS);
  }

  // =========================================================================
  // 6. FRONT (+Z) ARCHED CARTWAY, WAGON CANOPY & 2F HOIST DORMER
  // =========================================================================
  // Wide 3.0m x 2.5m clear front cartway arch (x = MID_X-24..MID_X+24, y = GRADE+5..GRADE+45)
  g.clearBox(MID_X - 24, GRADE + 5, D - 6, MID_X + 24, GRADE + 45, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 22,
    thickness: 4,
    depth: 3,
    stone: P.quoin,
    joint: P.dado,
    key: P.bronze,
  });
  g.box(MID_X - 26, GRADE + 5, D - 2, MID_X - 24, GRADE + 42, D + 2, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 24, GRADE + 5, D - 2, MID_X + 26, GRADE + 42, D + 2, P.timberDark, MAT_TIMBER);
  // East gate leaf static open inside East jamb (West leaf is separable kinetic submesh GATE_NODE!)
  g.box(MID_X + 21, GRADE + 5, D - 18, MID_X + 23, GRADE + 38, D - 3, P.plankDark, MAT_TIMBER);
  for (const hy of [GRADE + 12, GRADE + 28]) {
    g.box(MID_X + 20, hy, D - 17, MID_X + 24, hy + 1, D - 4, P.iron, MAT_FORGED);
  }

  // Rear (-Z) arched cart loading doorway (clear 1.75m x 2.25m: x = MID_X-14..MID_X+14, y = GRADE+5..GRADE+41)
  g.clearBox(MID_X - 14, GRADE + 5, C - 4, MID_X + 14, GRADE + 41, C + 6);
  archRing(rearStamp, {
    center: MID_X,
    spring: GRADE + 28,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.dado,
    key: P.bronze,
  });
  g.box(MID_X - 16, GRADE + 5, C - 2, MID_X - 14, GRADE + 39, C + 2, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 14, GRADE + 5, C - 2, MID_X + 16, GRADE + 39, C + 2, P.timberDark, MAT_TIMBER);

  // Front Heavy-Timber Wagon Unloading Canopy
  for (const px of [MID_X - 34, MID_X - 18, MID_X + 18, MID_X + 34]) {
    g.box(px - 2, GRADE + 2, D + 22, px + 2, GRADE + 8, D + 26, P.quoin, MAT_ASHLAR);
    g.box(px - 1, GRADE + 9, D + 23, px + 1, FLOOR2 - 8, D + 25, P.timberMid, MAT_TIMBER);
    for (let k = 0; k < 7; k += 1) {
      g.box(px - 1, FLOOR2 - 14 + k, D + 23 - k, px + 1, FLOOR2 - 13 + k, D + 24 - k, P.timberDark, MAT_TIMBER);
    }
  }
  g.box(MID_X - 36, FLOOR2 - 10, D + 22, MID_X + 36, FLOOR2 - 7, D + 26, P.timberDark, MAT_TIMBER);
  for (let dz = 0; dz <= 28; dz += 1) {
    const cy = FLOOR2 + 4 - Math.floor((dz * 11) / 28);
    g.box(MID_X - 38, cy, D + dz, MID_X + 38, cy + 2, D + dz, P.slateRoof, MAT_TILE);
  }
  g.box(MID_X - 38, FLOOR2 - 8, D + 27, MID_X + 38, FLOOR2 - 6, D + 29, P.timberDark, MAT_TIMBER);

  addHangingLantern(g, MID_X - 28, GRADE + 32, D + 16, FLOOR2 - 1, P);
  addHangingLantern(g, MID_X + 28, GRADE + 32, D + 16, FLOOR2 - 1, P);

  // 2F Front Projecting Grain Hoist Dormer & Grounded Gable Pediment + Cantilevered Oak Jib
  const HX0 = MID_X - 16;
  const HX1 = MID_X + 16;
  g.box(HX0, FLOOR2 + 4, D + 1, HX1, PLATE + 8, D + 10, P.plasterXY, MAT_PLASTER);
  // Explicitly fill dormer gable pediment triangle BEFORE roof & pruneFloatingVoxels
  for (let step = 0; step <= 13; step += 1) {
    const pw = Math.max(1, 16 - Math.round((step * 16) / 13));
    g.box(MID_X - pw, PLATE + 6 + step, D - 2, MID_X + pw, PLATE + 6 + step, D + 10, P.plasterXY, MAT_PLASTER);
  }
  g.clearBox(HX0 + 3, FLOOR2 + 4, D - 5, HX1 - 3, FLOOR2 + 36, D + 11);
  g.box(HX0, FLOOR2 + 4, D + 1, HX0 + 2, PLATE + 8, D + 10, P.timberMid, MAT_TIMBER);
  g.box(HX1 - 2, FLOOR2 + 4, D + 1, HX1, PLATE + 8, D + 10, P.timberMid, MAT_TIMBER);
  // Open outward-swung hoist loft shutter doors
  g.box(HX0 + 3, FLOOR2 + 4, D + 10, HX0 + 5, FLOOR2 + 34, D + 16, P.plankDark, MAT_TIMBER);
  g.box(HX1 - 5, FLOOR2 + 4, D + 10, HX1 - 3, FLOOR2 + 34, D + 16, P.plankDark, MAT_TIMBER);
  // Gable hood roof over 2F hoist dormer (solidly grounded into pediment + main roof)
  for (let step = 0; step <= 14; step += 1) {
    const hw = Math.max(1, 20 - Math.round((step * 20) / 14));
    g.box(MID_X - hw, PLATE + 5 + step, D - 4, MID_X + hw, PLATE + 6 + step, D + 20, P.slateRoof, MAT_TILE);
  }
  // Cantilevered heavy oak pulley jib beam (HOIST_NODE hangs directly beneath at z = D + 24!)
  g.box(MID_X - 2, PLATE + 2, D - 4, MID_X + 2, PLATE + 6, D + 28, P.timberDark, MAT_TIMBER);
  g.box(MID_X - 2, PLATE + 1, D + 22, MID_X + 2, PLATE + 6, D + 26, P.iron, MAT_FORGED);

  // =========================================================================
  // 7. WEST (-X) COVERED WAGON UNLOADING CANOPY & SIDE LOADING DOOR
  // =========================================================================
  g.clearBox(A - 3, GRADE + 6, 78, A + 6, GRADE + 40, 102);
  g.box(A - 2, GRADE + 41, 76, A + 2, GRADE + 43, 104, P.timberDark, MAT_TIMBER);
  for (const pz of [C + 22, C + 54, D - 22]) {
    g.box(A - 20, GRADE + 6, pz - 1, A - 18, FLOOR2 - 10, pz + 1, P.timberMid, MAT_TIMBER);
    for (let k = 0; k < 6; k += 1) {
      g.box(A - 19 + k, FLOOR2 - 15 + k, pz - 1, A - 18 + k, FLOOR2 - 14 + k, pz + 1, P.timberDark, MAT_TIMBER);
    }
  }
  g.box(A - 21, FLOOR2 - 11, C + 20, A - 17, FLOOR2 - 8, D - 20, P.timberDark, MAT_TIMBER);
  for (let dx = 0; dx <= 22; dx += 1) {
    const cy = FLOOR2 + 2 - Math.floor((dx * 10) / 22);
    g.box(A - dx, cy, C + 18, A - dx, cy + 2, D - 18, P.slateRoof, MAT_TILE);
  }
  // Outer fascia beam on West canopy for valance mounting
  g.box(A - 22, FLOOR2 - 9, C + 18, A - 20, FLOOR2 - 7, D - 18, P.timberDark, MAT_TIMBER);
  // Staged grain sacks & timber grain crate on West unloading dock
  g.box(A - 14, GRADE + 7, C + 26, A - 4, GRADE + 14, C + 40, P.sack, MAT_FABRIC);
  g.box(A - 12, GRADE + 15, C + 28, A - 6, GRADE + 20, C + 38, P.sack, MAT_SILK);
  g.box(A - 14, GRADE + 7, D - 40, A - 4, GRADE + 15, D - 26, P.plankDark, MAT_TIMBER);
  g.box(A - 12, GRADE + 16, D - 38, A - 6, GRADE + 18, D - 28, P.grain, MAT_THATCH);

  // =========================================================================
  // 8. RECESSED LOUVER-AND-GLASS WINDOWS ON ALL 4 FACADES (0 OCCLUSION)
  // =========================================================================
  // Front (+Z) 1F & 2F flanking bays (centers x = 56 and x = 132 -> >= 13 vox clear from corner piers at 35 & 153!)
  carveGranaryWindow(g, 'front', D, 56, GRADE + 18, 6, 20, P, glassSpecs);
  carveGranaryWindow(g, 'front', D, 132, GRADE + 18, 6, 20, P, glassSpecs);
  carveGranaryWindow(g, 'front', D, 56, FLOOR2 + 12, 6, 22, P, glassSpecs);
  carveGranaryWindow(g, 'front', D, 132, FLOOR2 + 12, 6, 22, P, glassSpecs);

  // Rear (-Z) 1F & 2F bays (centers x = 60 and x = 128 -> >= 15 vox clear from corner piers at 35 & 153)
  carveGranaryWindow(g, 'rear', C, 60, GRADE + 18, 6, 20, P, glassSpecs);
  carveGranaryWindow(g, 'rear', C, 128, GRADE + 18, 6, 20, P, glassSpecs);
  carveGranaryWindow(g, 'rear', C, 60, FLOOR2 + 12, 6, 22, P, glassSpecs);
  carveGranaryWindow(g, 'rear', C, 128, FLOOR2 + 12, 6, 22, P, glassSpecs);

  // West (-X) 2F windows above loading canopy
  carveGranaryWindow(g, 'left', A, C + 24, FLOOR2 + 12, 6, 22, P, glassSpecs);
  carveGranaryWindow(g, 'left', A, D - 24, FLOOR2 + 12, 6, 22, P, glassSpecs);

  // =========================================================================
  // 9. CLOTH PARTS: 4 SOLID-PIER BANNERS + 2 CANOPY VALANCES (RGB <= 0xf0)
  // =========================================================================
  // Front & Rear 2F corner pier banners (pier centers 35 & 153, >= 13 vox from x=56/132 windows!)
  mountPierBanner(g, 'front', D, A + 5, FLOOR2 + 34, 8, 20, PAL.bannerBlue, 0.3, P, clothSpecs);
  mountPierBanner(g, 'front', D, B - 5, FLOOR2 + 34, 8, 20, PAL.bannerCrimson, 1.1, P, clothSpecs);
  mountPierBanner(g, 'rear', C, A + 5, FLOOR2 + 34, 8, 20, PAL.bannerGold, 1.8, P, clothSpecs);
  mountPierBanner(g, 'rear', C, B - 5, FLOOR2 + 34, 8, 20, PAL.bannerBlue, 2.4, P, clothSpecs);

  // Front & West wagon canopy dustproof valances (multiple-of-5 width: 30 vox = 1.875m, height: 5 vox = 0.3125m)
  mountCanopyValance(g, 'front', D + 29, MID_X, FLOOR2 - 8, 30, 5, PAL.valanceCanvas, 0.6, P, clothSpecs);
  mountCanopyValance(g, 'left', A - 22, 90, FLOOR2 - 9, 30, 5, PAL.valanceCanvas, 1.5, P, clothSpecs);

  // =========================================================================
  // 10. ENTERABLE TWO-STORY INTERIOR: ARCADE, SOLID STAIRS & GRAIN PROPS
  // =========================================================================
  for (const cz of [C + 36, D - 36]) {
    g.box(MID_X - 3, GRADE + 5, cz - 3, MID_X + 3, GRADE + 10, cz + 3, P.quoin, MAT_ASHLAR);
    g.box(MID_X - 2, GRADE + 11, cz - 2, MID_X + 2, FLOOR2 - 1, cz + 2, P.timberMid, MAT_TIMBER);
  }
  g.box(MID_X - 2, FLOOR2 - 4, C + 5, MID_X + 2, FLOOR2 - 1, D - 5, P.timberDark, MAT_TIMBER);

  // Solid passable wooden staircase inset 10 vox from rear wall (z = C + 14..C + 30) so rear windows stay 100% clear!
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C + 14;
  const STAIR_Z1 = C + 30;
  g.clearBox(STAIR_X0 - 4, FLOOR2, STAIR_Z0 - 1, STAIR_X0 + 68, FLOOR2 + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 16; t += 1) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plankDark, MAT_TIMBER);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plank, MAT_TIMBER);
  }
  g.box(STAIR_X0 - 4, FLOOR2 + 4, STAIR_Z1 + 2, STAIR_X0 + 66, FLOOR2 + 16, STAIR_Z1 + 3, P.timberMid, MAT_TIMBER);
  g.clearBox(STAIR_X0 - 2, FLOOR2 + 6, STAIR_Z1 + 2, STAIR_X0 + 64, FLOOR2 + 13, STAIR_Z1 + 3);
  for (let px = STAIR_X0; px <= STAIR_X0 + 62; px += 8) {
    g.box(px, FLOOR2 + 4, STAIR_Z1 + 2, px + 1, FLOOR2 + 16, STAIR_Z1 + 3, P.timberDark, MAT_TIMBER);
  }

  // 1F bulk oak grain bins, stacked burlap sacks & weighing tally counter (inset >= 10 vox from glazed walls)
  g.box(A + 10, GRADE + 5, D - 34, A + 32, GRADE + 20, D - 14, P.plankDark, MAT_TIMBER);
  g.clearBox(A + 12, GRADE + 7, D - 32, A + 30, GRADE + 21, D - 16);
  g.box(A + 12, GRADE + 7, D - 32, A + 30, GRADE + 16, D - 16, P.grain, MAT_THATCH);

  g.box(B - 34, GRADE + 5, D - 32, B - 12, GRADE + 14, D - 14, P.sack, MAT_FABRIC);
  g.box(B - 30, GRADE + 15, D - 30, B - 16, GRADE + 21, D - 16, P.sack, MAT_SILK);

  g.box(B - 34, GRADE + 5, C + 16, B - 12, GRADE + 17, C + 28, P.timberMid, MAT_TIMBER);
  g.box(B - 35, GRADE + 18, C + 15, B - 11, GRADE + 19, C + 29, P.plank, MAT_TIMBER);
  g.box(B - 24, GRADE + 20, C + 21, B - 22, GRADE + 28, C + 23, P.bronze, MAT_BRASS);
  g.box(B - 28, GRADE + 26, C + 22, B - 18, GRADE + 27, C + 22, P.bronze, MAT_BRASS);

  // 2F sorting table, grain bins, warm hanging interior lanterns & tie beams
  g.box(MID_X - 18, FLOOR2 + 4, 84, MID_X + 18, FLOOR2 + 16, 98, P.plank, MAT_TIMBER);
  g.clearBox(MID_X - 15, FLOOR2 + 4, 86, MID_X + 15, FLOOR2 + 13, 96);
  g.box(A + 12, FLOOR2 + 4, D - 30, A + 32, FLOOR2 + 15, D - 14, P.sack, MAT_FABRIC);
  g.box(B - 32, FLOOR2 + 4, D - 30, B - 12, FLOOR2 + 15, D - 14, P.grain, MAT_THATCH);
  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, P.timberDark, MAT_TIMBER);
  }
  g.box(MID_X, FLOOR2 - 6, 90, MID_X, FLOOR2, 90, P.iron, MAT_FORGED);
  g.box(MID_X - 2, FLOOR2 - 9, 88, MID_X + 2, FLOOR2 - 6, 92, P.lanternGlow, MAT_LAMP);
  g.box(MID_X, PLATE - 6, 90, MID_X, PLATE, 90, P.iron, MAT_FORGED);
  g.box(MID_X - 2, PLATE - 9, 88, MID_X + 2, PLATE - 6, 92, P.lanternGlow, MAT_LAMP);

  return { g, glassSpecs, clothSpecs };
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const Dg = g.dimZ;
  const WD = W * Dg;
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

function buildGateLeafGrid(P) {
  // Root coords: x = MID_X - 23..MID_X - 21 (3), y = GRADE + 5..GRADE + 38 (34), z = D - 18..D - 3 (16)
  const sg = new VoxelCraftGrid(3, 34, 16, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 33, 15, P.plankDark, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 33, 2, P.timberDark, MAT_TIMBER);
  sg.box(0, 0, 13, 2, 33, 15, P.timberDark, MAT_TIMBER);
  for (const hy of [7, 23]) {
    sg.box(0, hy, 1, 2, hy + 1, 14, P.iron, MAT_FORGED);
  }
  sg.box(0, 15, 3, 2, 18, 5, P.bronze, MAT_BRASS);
  return sg;
}

function buildHoistPulleyGrid(P) {
  // Root coords: x = MID_X - 5..MID_X + 5 (11), y = FLOOR2 + 4..PLATE (45), z = D + 20..D + 28 (9)
  const sg = new VoxelCraftGrid(11, 45, 9, { voxelSizeMeters: VS });
  // Iron pulley yoke & brass sheave wheel at top
  sg.box(3, 39, 2, 7, 44, 6, P.iron, MAT_FORGED);
  sg.box(4, 37, 3, 6, 41, 5, P.bronze, MAT_BRASS);
  // Suspension chain/rope down to grain sack
  sg.box(5, 11, 4, 5, 37, 4, P.iron, MAT_FORGED);
  // Slung burlap grain sack with timber cinch strap
  sg.box(0, 0, 0, 10, 10, 8, P.sack, MAT_FABRIC);
  sg.box(1, 10, 1, 9, 12, 7, P.sack, MAT_SILK);
  sg.box(0, 5, 0, 10, 6, 8, P.timberDark, MAT_TIMBER);
  return sg;
}

function buildCupolaVaneGrid(P) {
  // Root coords: x = MID_X - 9..MID_X + 9 (19), y = MON_Y1 + 11..MON_Y1 + 26 (16), z = 88..92 (5)
  const sg = new VoxelCraftGrid(19, 16, 5, { voxelSizeMeters: VS });
  sg.box(8, 0, 2, 10, 15, 2, P.iron, MAT_FORGED);
  sg.box(0, 10, 2, 18, 11, 2, P.bronze, MAT_BRASS);
  sg.box(0, 8, 1, 5, 13, 3, P.grain, MAT_BRASS);
  sg.box(14, 10, 1, 18, 13, 3, P.bronze, MAT_BRASS);
  sg.box(8, 14, 1, 10, 15, 3, P.bronze, MAT_BRASS);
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
    topWorldY: r4((offset[1] + subOcc.maxY + 1 - GRADE) * VS),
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,8.5],"options":["plan_primary","plan_alt"]},{"id":"granary_loft_stair","kind":"stair","at":[-1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-1.125,0.25,-0.25],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"granary_loft_stair_alt","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1.8,6.5,4],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"granary_main_hall_1f","floorId":0,"kind":"hall","x":-1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":0.25,"ceiling":3},{"roomId":"silo_vault_1f","floorId":0,"kind":"hall","x":4.1875,"z":-0.5,"hx":1.3125,"hz":1.5,"floorY":0.25,"ceiling":3},{"roomId":"sorting_hoist_loft_2f","floorId":1,"kind":"gallery","x":-1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"silo_arch_passage","kind":"door","from":"granary_main_hall_1f","to":"silo_vault_1f","points":[[2,0.25,-0.5],[4,0.25,-0.5]]},{"id":"granary_loft_stair","kind":"stair","from":"granary_main_hall_1f","to":"sorting_hoist_loft_2f"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[-1.125,0.25,-0.25]},{"id":"silo_1f_focus","kind":"room","at":[4.1875,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[-1.125,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"granary_main_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"granary_main_hall_1f","floorId":0,"kind":"hall","x":1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":0.25,"ceiling":3},{"roomId":"silo_vault_1f","floorId":0,"kind":"hall","x":-4.1875,"z":-0.5,"hx":1.3125,"hz":1.5,"floorY":0.25,"ceiling":3},{"roomId":"sorting_hoist_loft_2f","floorId":1,"kind":"gallery","x":1.125,"z":-0.25,"hx":4,"hz":3.5,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"silo_arch_passage_alt","kind":"door","from":"granary_main_hall_1f","to":"silo_vault_1f","points":[[-2,0.25,-0.5],[-4,0.25,-0.5]]},{"id":"granary_loft_stair_alt","kind":"stair","from":"granary_main_hall_1f","to":"sorting_hoist_loft_2f"}],"targets":[{"id":"hall_1f_focus","kind":"room","at":[1.125,0.25,-0.25]},{"id":"silo_1f_focus","kind":"room","at":[-4.1875,0.25,-0.5]},{"id":"loft_2f_focus","kind":"room","at":[1.125,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"granary_main_hall_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.5],[0,3.5,1.5]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.5],[0,3.5,1.5]]}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeGranaryPainters();
  const { g, glassSpecs, clothSpecs } = buildGranaryVoxels(P);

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

  const gateBuilt = buildKineticSubmesh(
    GATE_NODE,
    buildGateLeafGrid(P),
    [MID_X - 23, GRADE + 5, D - 18],
    [MID_X - 22.5, GRADE + 5, D - 3.5],
    occ,
    lodLevel,
    ctx,
  );
  const hoistBuilt = buildKineticSubmesh(
    HOIST_NODE,
    buildHoistPulleyGrid(P),
    [MID_X - 5, FLOOR2 + 4, D + 20],
    [MID_X + 0.5, PLATE + 1.5, D + 24.5],
    occ,
    lodLevel,
    ctx,
  );
  const vaneBuilt = buildKineticSubmesh(
    VANE_NODE,
    buildCupolaVaneGrid(P),
    [MID_X - 9, MON_Y1 + 11, 88],
    [MID_X + 0.5, MON_Y1 + 11, 90.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: hoistBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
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
    const shiftedMaxY = r4(Math.max(h.bounds.max.y + ORIGIN_Y, vaneBuilt.topWorldY));
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: shiftedMaxY, z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(gateBuilt.node, hoistBuilt.node, vaneBuilt.node);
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
  h.paletteAccentHex = shadeColorHex(PAL.slateMain, 0.96);
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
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
    handle.fluidSources = fluidSources;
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
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
