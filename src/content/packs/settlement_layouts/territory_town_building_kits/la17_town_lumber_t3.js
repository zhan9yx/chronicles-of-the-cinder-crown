/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_lumber_t3.js
 * Unified Single Gold Version (Batch L2-Arch #49) — Heavy Timberworks and Kiln Mill Tier 3:
 * `c7_town_lumber_t3` (重型木材厂 / Heavy Timberworks and Kiln Mill).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `endgrain`,
 *   `emissive_lamp`).
 * - Strictly DRY watertight closed-shell West granite twin-waterwheel millrace flume (`closedShell: true`,
 *   `initialMass: 0`, zero static water voxels), co-exported with `fluidContainers[]`, `fluidSources[]`,
 *   and `hydroRotors[]` (`native_hydroRotors`).
 * - 4 separable compact canonical `VoxelCraftGrid` kinetic submeshes (`lumber_t3_drive_waterwheel`,
 *   `lumber_t3_north_waterwheel`, `front_gantry_hoist_winch`, `interior_saw_flywheel`) with exact
 *   integer voxel offsets forwarded to `ctx.inspectGrid` and single `root` inspectGrid capture.
 * - Slope-ready 1.00m solid cut-granite plinth (`GRADE = 16`, `ORIGIN_Y = -1.00m` with single-shift
 *   guard), red-brick boiler chimney with continuous `7x7` hollow flue out crown (+11.375m), East
 *   brick kiln annex & covered lumber portico with `endgrain` timber stacks, cantilevered front rail
 *   log hoist gantry, raised verdigris-slate clerestory monitor roof with pure vertical course parity.
 * - Zero occluded glass across all 22 recessed industrial & clerestory monitor windows (`+0.5 + sign * d`,
 *   sills extended inward to `d = -5` for 6-connected `emissive_lamp` backings, interior stair inset >= 12 vox),
 *   zero floating/dropped/shifted/declipped cloth across 4 solid-pier guild banners (`<= 0xf0` RGB,
 *   `1x1x1` brass collars on `d = +5` iron crossbars).
 * - Reconciled 9-socket / 8-port union (`la17 + p3b`, `storageProfile` slots: 20, exact `part` symmetry),
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites (never attached to `atomicSpec`).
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

export const id = 'c7_town_lumber_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m micro-voxel grain
const GRADE = 16; // 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_ENDGRAIN = 'endgrain';
const MAT_LAMP = 'emissive_lamp';

const SOUTH_WHEEL_NODE = 'lumber_t3_drive_waterwheel';
const NORTH_WHEEL_NODE = 'lumber_t3_north_waterwheel';
const WINCH_NODE = 'front_gantry_hoist_winch';
const FLYWHEEL_NODE = 'interior_saw_flywheel';

const DIM_X = 240;
const DIM_Y = 204;
const DIM_Z = 188;

const PLAN_A = 44;
const PLAN_B = 196;
const PLAN_C = 32;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 120
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 92

const FLOOR1_Y = 18; // +0.125m cut-granite sawmill floor
const FLOOR2_Y = 74; // +3.625m 2F kiln-drying loft & dispatch deck
const PLATE_Y = 124; // +6.75m eave plate
const RIDGE_Y = 156; // +8.75m main gable ridge
const MONITOR_TOP_Y = 170; // +9.625m clerestory monitor ridge
const CHIMNEY_TOP_Y = 198; // +11.375m red-brick boiler chimney crown

// Strictly DRY watertight closed-shell West granite twin-waterwheel flume (zero static water voxels)
const FLUME = Object.freeze({
  x0: 18,
  x1: 38,
  z0: 22,
  z1: 162,
  floorY: 10, // -0.375m
  rimY: 20, // +0.25m
});

const WHEEL_X0 = FLUME.x0 + 4; // 22
const WHEEL_X1 = FLUME.x1 - 4; // 34
const WHEEL_MID_X = Math.floor((WHEEL_X0 + WHEEL_X1) / 2); // 28
const WHEEL_CY = GRADE + 18; // 34 (+1.125m)
const WHEEL_R = 20; // 1.25m radius
const WHEEL_NORTH_Z = 62;
const WHEEL_SOUTH_Z = 122;

const WINCH_Y = PLATE_Y - 15; // 109
const WINCH_Z = PLAN_D + 20; // 172

const FLY_X = PLAN_A + 22; // 66
const FLY_Y = GRADE + 18; // 34
const FLY_Z = 92;

// East-rear red-brick steam boiler & kiln chimney (continuous 7x7 hollow flue)
const CHIM = Object.freeze({
  cx: 204,
  cz: 54,
  flueHalf: 3,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; X=7..220 -> 114.0, Z=18..181 -> 100.0)
const NOM_CX = 114.0;
const NOM_CZ = 100.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.125m
const F2_M = nomY(FLOOR2_Y); // +3.625m
const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.5m
const STORY2_H = r4((PLATE_Y - FLOOR2_Y) * VS); // 3.125m
const FLUME_FLOOR_M = nomY(FLUME.floorY); // -0.375m
const FLUME_RIM_M = nomY(FLUME.rimY); // +0.25m

const PAL = Object.freeze({
  plinthA: 0x595f6b,
  plinthB: 0x474c57,
  plinthTrim: 0x858d9c,
  flumeBed: 0x3a3f48,
  cobbleA: 0x78756e,
  cobbleB: 0x636059,
  wallPrimary: 0xe8e2d5,
  wallSecondary: 0xc9c1b0,
  wallQuoin: 0x8a857b,
  timberDark: 0x453020,
  timberLight: 0x6b4c35,
  redPine: 0x8c5234,
  lumberFresh: 0x9c744c,
  lumberPale: 0xba9266,
  endgrain: 0xd4ae76,
  roofMain: 0x3b5c58,
  roofAlt: 0x2f4a47,
  roofWeather: 0x527872,
  roofRidge: 0xc79b4b,
  chimneyBrick: 0x7d4939,
  chimneyBrickAlt: 0x693b2d,
  shutterHex: 0x6b3d3d,
  bannerRed: 0x8f2d30, // RGB <= 0xf0
  bannerGold: 0xd8a848, // RGB <= 0xf0
  metalIron: 0x363c45,
  metalSteel: 0x8a939e,
  metalBronze: 0xd9aa4c,
  windowGlow: 0xffe08a,
  hearthGlow: 0xff6e26,
});

const waterBasinDescriptor = Object.freeze({
  id: 'west_sawmill_waterwheel_flume',
  bakedWaterVoxels: false,
  dryCarved: true,
  minX: nomX(FLUME.x0),
  maxX: nomX(FLUME.x1 + 1),
  minZ: nomZ(FLUME.z0),
  maxZ: nomZ(FLUME.z1 + 1),
  floorY: FLUME_FLOOR_M,
  rimY: FLUME_RIM_M,
  suggestedWaterSurfaceY: nomY(FLUME.floorY + 6),
  inlet: Object.freeze({
    x: nomX(WHEEL_MID_X + 0.5),
    y: nomY(FLUME.floorY + 5),
    z: nomZ(FLUME.z0 + 1),
  }),
  outlet: Object.freeze({
    x: nomX(WHEEL_MID_X + 0.5),
    y: nomY(FLUME.floorY + 4),
    z: nomZ(FLUME.z1 - 1),
  }),
  flowAxis: '+z',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_sawmill_waterwheel_flume',
    kind: 'granite_millrace_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 6400,
    shape: 'sawmill_waterwheel_flume',
    floorY: FLUME_FLOOR_M,
    rimY: FLUME_RIM_M,
    spillRimY: FLUME_RIM_M,
    maxFillY: r4(FLUME_RIM_M - 0.0625),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(FLUME.x0), y: FLUME_FLOOR_M, z: nomZ(FLUME.z0) }),
      max: Object.freeze({ x: nomX(FLUME.x1 + 1), y: FLUME_RIM_M, z: nomZ(FLUME.z1 + 1) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(WHEEL_MID_X + 0.5), y: FLUME_RIM_M, z: nomZ(PLAN_ZMID) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'west_flume_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nomX(WHEEL_MID_X + 0.5), y: nomY(FLUME.floorY + 5), z: nomZ(FLUME.z0 + 1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'west_flume_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: nomX(WHEEL_MID_X + 0.5), y: nomY(FLUME.floorY + 4), z: nomZ(FLUME.z1 - 1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_flume_north_sluice_source',
    kind: 'millrace_sluice_gate',
    flowRateLs: 12.0,
    localPos: Object.freeze({ x: nomX(WHEEL_MID_X + 0.5), y: nomY(FLUME.floorY + 6), z: nomZ(FLUME.z0 + 2) }),
    normal: Object.freeze({ x: 0, y: -0.2, z: 0.9798 }),
    radiusM: 0.45,
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: SOUTH_WHEEL_NODE,
    sourceSchema: 'native_hydroRotors',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_SOUTH_Z + 0.5)]),
    bladeShapes: Object.freeze([
      Object.freeze({ kind: 'paddle_ring', count: 12, radiusM: r4(WHEEL_R * VS), widthM: r4((WHEEL_X1 - WHEEL_X0) * VS) }),
    ]),
    inertia: 22.0,
    load: Object.freeze({ kind: 'heavy_gang_saw', torqueNm: 165 }),
  }),
  Object.freeze({
    id: NORTH_WHEEL_NODE,
    sourceSchema: 'native_hydroRotors',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_NORTH_Z + 0.5)]),
    bladeShapes: Object.freeze([
      Object.freeze({ kind: 'paddle_ring', count: 12, radiusM: r4(WHEEL_R * VS), widthM: r4((WHEEL_X1 - WHEEL_X0) * VS) }),
    ]),
    inertia: 22.0,
    load: Object.freeze({ kind: 'kiln_blower_shaft', torqueNm: 120 }),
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
  frontageWidthM: 13.375,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'vaulted_log_rail_portal_and_cantilevered_hoist_gantry',
      planeCoordM: 5.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.375,
      flushFace: false,
      cornerType: 'ironthorn_granite_and_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'arched_lumber_outfeed_portal_and_2f_inspection_balcony',
      planeCoordM: -5.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.375,
      flushFace: false,
      cornerType: 'stepped_granite_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_dry_granite_twin_waterwheel_millrace_flume',
      planeCoordM: -6.6875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'hydraulic_stone_flume_wing',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_brick_kiln_annex_boiler_chimney_and_lumber_portico',
      planeCoordM: 6.6875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'industrial_kiln_wing',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sawmill_south_log_portal_socket',
      portId: 'sawmill_south_log_portal',
      role: 'south_vaulted_log_rail_portal',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.625,
      clearHeightM: 2.625,
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'sawmill_east_yard_door_socket',
      portId: 'sawmill_east_yard_door',
      role: 'east_kiln_yard_portico_access',
      at: Object.freeze([nomX(PLAN_B), F1_M, nomZ(126)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_lumber_t3',
      minX: -6.6875,
      maxX: 6.6875,
      minZ: -5.125,
      maxZ: 5.125,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'grounded_cut_granite_sawmill_plinth_with_dry_waterwheel_flume',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'sawmill_granite_plinth_and_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'sawmill_jettied_half_timber_2f',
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
      id: 'fix_lumber_t3_south_waterwheel',
      kind: 'hydraulic_drive_waterwheel',
      at: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_SOUTH_Z + 0.5)]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: nomY(WHEEL_CY - WHEEL_R),
    }),
    Object.freeze({
      id: 'fix_lumber_t3_north_waterwheel',
      kind: 'hydraulic_auxiliary_waterwheel',
      at: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_NORTH_Z + 0.5)]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: nomY(WHEEL_CY - WHEEL_R),
    }),
    Object.freeze({
      id: 'fix_lumber_t3_front_gantry_winch',
      kind: 'log_hoist_winch_drum',
      at: Object.freeze([nomX(PLAN_MID + 0.5), nomY(WINCH_Y + 0.5), nomZ(WINCH_Z + 0.5)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(FLOOR1_Y + 42),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'town_lumber_t3',
  ownerNum: 709,
  name: '重型木材厂',
  nameEn: 'Heavy Timberworks and Kiln Mill',
  category: 'building',
  polityId: 'marches_ironthorn',
  buildingRole: 'territory_lumber_t3',
  upgradeLineId: 'lumber_mill',
  tier: 3,
  stories: 2,
  doorClearWidthM: 2.625,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  voxelSizeMeters: VS,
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
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_sawmill_hall_1f',
      name: '一层重型锯木大厅',
      floor: 0,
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
        'log_carriage_iron_rails',
        'twin_waterwheel_transmission_shaft',
        'heavy_gang_saw_frame',
        'interior_stone_timber_staircase',
      ]),
    }),
    Object.freeze({
      id: 'kiln_loft_and_dispatch_2f',
      name: '二层精木窑干室与调度室',
      floor: 1,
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
        'kiln_drying_slatted_timber_racks',
        'master_sawyer_dispatch_desk',
        'front_gantry_hoist_winch_deck',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SOUTH_WHEEL_NODE,
    node: SOUTH_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_SOUTH_Z + 0.5)]),
    speed: 1.05,
    description: '西侧干石水槽南主驱动橡木铸铁水轮',
  }),
  Object.freeze({
    id: NORTH_WHEEL_NODE,
    node: NORTH_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(WHEEL_MID_X + 0.5), nomY(WHEEL_CY + 0.5), nomZ(WHEEL_NORTH_Z + 0.5)]),
    speed: 1.05,
    description: '西侧干石水槽北副驱动橡木铸铁水轮',
  }),
  Object.freeze({
    id: WINCH_NODE,
    node: WINCH_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(PLAN_MID + 0.5), nomY(WINCH_Y + 0.5), nomZ(WINCH_Z + 0.5)]),
    speed: 0.75,
    description: '前悬挑龙门起吊梁青铜绞盘卷筒',
  }),
  Object.freeze({
    id: FLYWHEEL_NODE,
    node: FLYWHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(FLY_X + 0.5), nomY(FLY_Y + 0.5), nomZ(FLY_Z + 0.5)]),
    speed: 1.85,
    description: '一层重型框锯传动青铜大飞轮',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket('sock_lumber_t3_entry', [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 22)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 4)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 26)], { role: 'entry' }),
  makeSocket('sock_lumber_t3_station', [nomX(PLAN_MID), F1_M, nomZ(PLAN_ZMID + 20)], [nomX(PLAN_MID), nomY(FLOOR1_Y + 12), nomZ(PLAN_ZMID + 8)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_ZMID + 26)], { role: 'station' }),
  makeSocket('sawmill_south_log_portal_socket', [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 12)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 10)], { kind: 'portal' }),
  makeSocket('sawmill_east_yard_door_socket', [nomX(PLAN_B + 14), F1_M, nomZ(126)], [nomX(PLAN_B), F1_M, nomZ(126)], [nomX(PLAN_B - 10), F1_M, nomZ(126)], { kind: 'portal' }),
  makeSocket('sawmill_waterwheel_drive_socket', [nomX(FLUME.x0 - 8), F1_M, nomZ(WHEEL_SOUTH_Z)], [nomX(WHEEL_MID_X), nomY(WHEEL_CY), nomZ(WHEEL_SOUTH_Z)], [nomX(FLUME.x0 - 12), F1_M, nomZ(WHEEL_SOUTH_Z)], { kind: 'control', part: SOUTH_WHEEL_NODE }),
  makeSocket('sawmill_gang_saw_station_socket', [nomX(PLAN_MID + 22), F1_M, nomZ(PLAN_ZMID)], [nomX(PLAN_MID + 14), F1_M, nomZ(PLAN_ZMID)], [nomX(PLAN_MID + 26), F1_M, nomZ(PLAN_ZMID)], { kind: 'station' }),
  makeSocket('sawmill_lumber_stockpile_socket', [nomX(PLAN_B - 28), F2_M, nomZ(114)], [nomX(PLAN_B - 20), F2_M, nomZ(114)], [nomX(PLAN_B - 32), F2_M, nomZ(114)], { kind: 'storage' }),
  makeSocket('sawmill_flume_water_draw_socket', [nomX(FLUME.x0 - 8), F1_M, nomZ(40)], [nomX(FLUME.x0), FLUME_RIM_M, nomZ(40)], [nomX(FLUME.x0 - 12), F1_M, nomZ(40)], { kind: 'water' }),
  makeSocket('sawmill_work_lanterns_socket', [nomX(PLAN_MID - 28), F1_M, nomZ(PLAN_D + 10)], [nomX(PLAN_MID - 28), nomY(FLOOR1_Y + 24), nomZ(PLAN_D + 5)], [nomX(PLAN_MID - 28), F1_M, nomZ(PLAN_D + 14)], { kind: 'light' }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 20,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_lumber_t3_station',
      kind: 'station',
      domain: 'lumber_sawmill',
      socket: 'sock_lumber_t3_station',
      at: Object.freeze([nomX(PLAN_MID), nomY(FLOOR1_Y + 12), nomZ(PLAN_ZMID + 8)]),
    }),
    Object.freeze({
      id: 'sawmill_south_log_portal',
      kind: 'door',
      socket: 'sawmill_south_log_portal_socket',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'sawmill_east_yard_door',
      kind: 'door',
      socket: 'sawmill_east_yard_door_socket',
      at: Object.freeze([nomX(PLAN_B), F1_M, nomZ(126)]),
    }),
    Object.freeze({
      id: 'sawmill_waterwheel_drive',
      kind: 'control',
      socket: 'sawmill_waterwheel_drive_socket',
      node: SOUTH_WHEEL_NODE,
      at: Object.freeze([nomX(WHEEL_MID_X), nomY(WHEEL_CY), nomZ(WHEEL_SOUTH_Z)]),
    }),
    Object.freeze({
      id: 'sawmill_gang_saw_station',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sawmill_gang_saw_station_socket',
      at: Object.freeze([nomX(PLAN_MID + 14), F1_M, nomZ(PLAN_ZMID)]),
    }),
    Object.freeze({
      id: 'sawmill_lumber_stockpile',
      kind: 'storage',
      socket: 'sawmill_lumber_stockpile_socket',
      accepts: Object.freeze(['wood', 'plank', 'timber', 'material']),
      slots: 20,
      at: Object.freeze([nomX(PLAN_B - 20), F2_M, nomZ(114)]),
    }),
    Object.freeze({
      id: 'sawmill_flume_water_draw',
      kind: 'water',
      socket: 'sawmill_flume_water_draw_socket',
      at: Object.freeze([nomX(FLUME.x0), FLUME_RIM_M, nomZ(40)]),
    }),
    Object.freeze({
      id: 'sawmill_work_lanterns',
      kind: 'light',
      socket: 'sawmill_work_lanterns_socket',
      at: Object.freeze([nomX(PLAN_MID - 28), nomY(FLOOR1_Y + 24), nomZ(PLAN_D + 5)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Tier-3 Granite, Brick, Plaster, Oak, Slate)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeLumberPainters() {
  const plinthA = paint('ashlar', PAL.plinthA, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const plinthB = paint('ashlar', PAL.plinthB, { plane: 'zy', courseH: 6, blockW: 12, variance: 0.08 });
  const plinthTrim = paint('ashlar', PAL.plinthTrim, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const wallPriXY = paint('ashlar', PAL.wallPrimary, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.07 });
  const wallSecXY = paint('ashlar', PAL.wallSecondary, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.07 });
  const wallPriZY = paint('ashlar', PAL.wallPrimary, { plane: 'zy', courseH: 7, blockW: 14, variance: 0.07 });
  const wallSecZY = paint('ashlar', PAL.wallSecondary, { plane: 'zy', courseH: 7, blockW: 14, variance: 0.07 });
  const plasterXY = paint('plaster', PAL.wallPrimary, { plane: 'xy', variance: 0.07 });
  const plasterZY = paint('plaster', PAL.wallPrimary, { plane: 'zy', variance: 0.07 });
  const plasterSec = paint('plaster', PAL.wallSecondary, { plane: 'xy', variance: 0.06 });
  const cobbleA = paint('ashlar', PAL.cobbleA, { plane: 'xz', courseH: 8, blockW: 8, variance: 0.08 });
  const cobbleB = paint('ashlar', PAL.cobbleB, { plane: 'xz', courseH: 8, blockW: 8, variance: 0.08 });
  const brickA = paint('ashlar', PAL.chimneyBrick, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.09 });
  const brickB = paint('ashlar', PAL.chimneyBrickAlt, { plane: 'zy', courseH: 3, blockW: 7, variance: 0.09 });
  const timberDk = paint('timber', PAL.timberDark, { plankW: 4, plankLen: 20, variance: 0.08 });
  const timberLt = paint('timber', PAL.timberLight, { plankW: 4, plankLen: 20, variance: 0.08 });
  const redPine = paint('timber', PAL.redPine, { plankW: 4, plankLen: 18, variance: 0.08 });
  const lumberFresh = paint('timber', PAL.lumberFresh, { plankW: 3, plankLen: 18, variance: 0.07 });
  const lumberPale = paint('timber', PAL.lumberPale, { plankW: 3, plankLen: 18, variance: 0.07 });
  const endgrainBrush = paint('endgrain', PAL.endgrain);
  const roofMain = paint('tile', PAL.roofMain, { courseH: 4, blockW: 10, variance: 0.08 });
  const roofAlt = paint('tile', PAL.roofAlt, { courseH: 4, blockW: 10, variance: 0.08 });
  const roofWeather = paint('tile', PAL.roofWeather, { courseH: 4, blockW: 10, variance: 0.09 });
  const shutterBrush = paint('timber', PAL.shutterHex, { plankW: 3, plankLen: 14, variance: 0.06 });
  const ironBrush = paint('metal', PAL.metalIron, { variance: 0.07 });
  const steelBrush = paint('metal', PAL.metalSteel, { variance: 0.06 });
  const bronzeBrush = paint('metal', PAL.metalBronze, { variance: 0.07 });

  const liftByY = (hex, y, dampEnd = GRADE + 10) => {
    const damp = y <= dampEnd ? 0.90 + 0.10 * Math.max(0, (y - (GRADE - 4)) / (dampEnd - (GRADE - 4))) : 1.0;
    const hLift = 0.96 + Math.min(1, Math.max(0, y / DIM_Y)) * 0.08;
    return shadeColorHex(hex, damp * hLift);
  };

  return {
    plinthXY: (x, y, z) => {
      const qz = z & ~3;
      const c = Math.floor(y / 6);
      const b = Math.floor((x + (c & 1) * 6) / 12);
      const base = ((c + b) & 1) === 0 ? plinthA(x, y, qz) : plinthB(x, y, qz);
      return liftByY(base, y);
    },
    plinthZY: (x, y, z) => {
      const qx = x & ~3;
      const c = Math.floor(y / 6);
      const b = Math.floor((z + (c & 1) * 6) / 12);
      const base = ((c + b) & 1) === 0 ? plinthB(qx, y, z) : plinthA(qx, y, z);
      return liftByY(base, y);
    },
    plinthTrim: (x, y, z) => shadeColorHex(plinthTrim(x & ~1, y & ~1, z & ~1), 0.98),
    flumeBedXZ: (x, y, z) => {
      const qy = y & ~3;
      const h = ((Math.floor(x / 6) + Math.floor(z / 8)) & 1) === 0 ? PAL.flumeBed : PAL.plinthB;
      return shadeColorHex(h, 0.92 + hash3(x >> 2, qy, z >> 2) * 0.12);
    },
    cobbleXZ: (x, y, z) => {
      const qy = y & ~3;
      const gx = Math.floor(x / 5);
      const gz = Math.floor(z / 5);
      return ((gx + gz) & 1) === 0 ? cobbleA(x, qy, z) : cobbleB(x, qy, z);
    },
    ashlarXY: (x, y, z) => {
      const qz = z & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((x + (c & 1) * 7) / 14);
      const h = (c * 31 + b * 17) & 7;
      const col = h === 0 ? plinthTrim(x, y, qz) : h < 4 ? wallPriXY(x, y, qz) : wallSecXY(x, y, qz);
      return liftByY(col, y, GRADE + 18);
    },
    ashlarZY: (x, y, z) => {
      const qx = x & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((z + (c & 1) * 7) / 14);
      const h = (c * 31 + b * 17) & 7;
      const col = h === 0 ? plinthTrim(qx, y, z) : h < 4 ? wallPriZY(qx, y, z) : wallSecZY(qx, y, z);
      return liftByY(col, y, GRADE + 18);
    },
    plasterXY: (x, y, z) => {
      const qz = z & ~3;
      const band = (((x >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterSec(x, y, qz) : plasterXY(x, y, qz), y, FLOOR2_Y + 6);
    },
    plasterZY: (x, y, z) => {
      const qx = x & ~3;
      const band = (((z >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterSec(qx, y, z) : plasterZY(qx, y, z), y, FLOOR2_Y + 6);
    },
    plasterIn: (x, y, z) => plasterSec(x & ~1, y & ~1, z & ~1),
    brick: (x, y, z) => {
      const c = Math.floor(y / 3);
      const b = Math.floor((x + z + (c & 1) * 3) / 6);
      const h = (c * 19 + b * 11) & 3;
      const col = h === 0 ? brickB(x & ~1, y, z & ~1) : brickA(x & ~1, y, z & ~1);
      return liftByY(col, y, FLOOR1_Y + 12);
    },
    timberDark: (x, y, z) => timberDk(x & ~1, y & ~1, z & ~1),
    timberLight: (x, y, z) => timberLt(x & ~1, y & ~1, z & ~1),
    redPine: (x, y, z) => redPine(x & ~1, y & ~1, z & ~1),
    plankXZ: (x, y, z) => {
      const qy = y & ~3;
      const stripe = ((z >> 2) & 1) === 0;
      return stripe ? timberDk(x, qy, z) : timberLt(x, qy, z);
    },
    lumberFresh: (x, y, z) => lumberFresh(x & ~1, y & ~1, z & ~1),
    lumberPale: (x, y, z) => lumberPale(x & ~1, y & ~1, z & ~1),
    endgrain: (x, y, z) => endgrainBrush(x & ~1, y & ~1, z & ~1),
    shutter: (x, y, z) => shutterBrush(x & ~1, y & ~1, z & ~1),
    // Pure vertical course parity eliminates gable checkerboards
    roofTile: (x, y, z) => {
      const course = Math.floor(y / 3);
      const seg = (Math.floor(x / 10) + Math.floor(z / 10)) % 6;
      if ((course & 1) === 0) return roofAlt(x & ~1, y, z & ~1);
      if (seg === 0) return roofWeather(x & ~1, y, z & ~1);
      return roofMain(x & ~1, y, z & ~1);
    },
    roofRidge: (x, y, z) => bronzeBrush(x & ~1, y & ~1, z & ~1),
    iron: (x, y, z) => ironBrush(x & ~1, y & ~1, z & ~1),
    steel: (x, y, z) => steelBrush(x & ~1, y & ~1, z & ~1),
    bronze: (x, y, z) => bronzeBrush(x & ~1, y & ~1, z & ~1),
    windowGlow: PAL.windowGlow,
    hearthGlow: PAL.hearthGlow,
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

function sBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function sClear(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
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

function buildFoundationAndDryFlume(g, P) {
  // 1. Solid granite foundation skirt (y = 0..GRADE) + main sawmill 1F cut-stone slab (y = 0..FLOOR1_Y)
  sBox(g, PLAN_A - 2, 0, PLAN_C - 8, PLAN_B + 22, GRADE - 1, PLAN_D + 22, P.plinthXY, MAT_STONE);
  sBox(g, PLAN_A - 2, GRADE, PLAN_C - 8, PLAN_B + 22, GRADE, PLAN_D + 22, P.cobbleXZ, MAT_STONE);
  sBox(g, PLAN_A - 2, GRADE + 1, PLAN_C - 2, PLAN_B + 20, FLOOR1_Y, PLAN_D + 2, P.plinthXY, MAT_ASHLAR);
  // Front cobbled log-rail loading apron
  sBox(g, PLAN_A + 12, 0, PLAN_D + 2, PLAN_B - 12, GRADE - 1, PLAN_D + 24, P.plinthXY, MAT_STONE);
  sBox(g, PLAN_A + 12, GRADE, PLAN_D + 2, PLAN_B - 12, GRADE, PLAN_D + 24, P.cobbleXZ, MAT_STONE);

  // 2. Strictly DRY Watertight Closed-Shell West Granite Flume (zero static water voxels)
  // Solid granite sub-bed under flume (y = 0..FLUME.floorY)
  sBox(g, FLUME.x0 - 6, 0, FLUME.z0 - 4, PLAN_A, FLUME.floorY - 1, FLUME.z1 + 4, P.plinthZY, MAT_STONE);
  sBox(g, FLUME.x0 - 6, FLUME.floorY, FLUME.z0 - 4, PLAN_A, FLUME.floorY, FLUME.z1 + 4, P.flumeBedXZ, MAT_STONE);
  // Outer West wall, inner East cheek, AND solid watertight North & South end headwalls up to rimY + 2
  sBox(g, FLUME.x0 - 6, FLUME.floorY + 1, FLUME.z0 - 4, FLUME.x0 - 1, FLUME.rimY, FLUME.z1 + 4, P.plinthZY, MAT_ASHLAR);
  sBox(g, FLUME.x0 - 6, FLUME.rimY + 1, FLUME.z0 - 4, FLUME.x0 - 1, FLUME.rimY + 2, FLUME.z1 + 4, P.plinthTrim, MAT_ASHLAR);
  sBox(g, FLUME.x1 + 1, FLUME.floorY + 1, FLUME.z0 - 4, PLAN_A, FLUME.rimY, FLUME.z1 + 4, P.plinthZY, MAT_ASHLAR);
  sBox(g, FLUME.x1 + 1, FLUME.rimY + 1, FLUME.z0 - 4, PLAN_A, FLUME.rimY + 2, FLUME.z1 + 4, P.plinthTrim, MAT_ASHLAR);
  // Watertight North & South headwall weirs closing the basin up to FLUME.rimY
  sBox(g, FLUME.x0, FLUME.floorY + 1, FLUME.z0 - 4, FLUME.x1, FLUME.rimY, FLUME.z0 - 1, P.plinthXY, MAT_ASHLAR);
  sBox(g, FLUME.x0, FLUME.rimY + 1, FLUME.z0 - 4, FLUME.x1, FLUME.rimY + 1, FLUME.z0 - 1, P.plinthTrim, MAT_ASHLAR);
  sBox(g, FLUME.x0, FLUME.floorY + 1, FLUME.z1 + 1, FLUME.x1, FLUME.rimY, FLUME.z1 + 4, P.plinthXY, MAT_ASHLAR);
  sBox(g, FLUME.x0, FLUME.rimY + 1, FLUME.z1 + 1, FLUME.x1, FLUME.rimY + 1, FLUME.z1 + 4, P.plinthTrim, MAT_ASHLAR);

  // Stepped outer stone buttresses along West flume retaining wall
  for (const bz of [34, 62, 92, 122, 150]) {
    sBox(g, FLUME.x0 - 10, 0, bz - 4, FLUME.x0 - 6, FLUME.rimY + 1, bz + 4, P.plinthZY, MAT_ASHLAR);
    sBox(g, FLUME.x0 - 11, 0, bz - 5, FLUME.x0 - 7, GRADE - 2, bz + 5, P.plinthZY, MAT_STONE);
    sBox(g, FLUME.x0 - 10, FLUME.rimY + 2, bz - 4, FLUME.x0 - 6, FLUME.rimY + 3, bz + 4, P.plinthTrim, MAT_ASHLAR);
  }
  // Strictly dry open-top cavity inside watertight granite trough
  sClear(g, FLUME.x0, FLUME.floorY + 1, FLUME.z0, FLUME.x1, FLUME.rimY + 6, FLUME.z1);

  // Forged-iron sluice gate frame & brass hoist screw atop North headwall (z = FLUME.z0 - 3 .. FLUME.z0 - 1)
  sBox(g, FLUME.x0 - 2, FLUME.rimY + 2, FLUME.z0 - 3, FLUME.x0 - 1, FLUME.rimY + 22, FLUME.z0 - 1, P.iron, MAT_FORGED);
  sBox(g, FLUME.x1 + 1, FLUME.rimY + 2, FLUME.z0 - 3, FLUME.x1 + 2, FLUME.rimY + 22, FLUME.z0 - 1, P.iron, MAT_FORGED);
  sBox(g, FLUME.x0 - 2, FLUME.rimY + 20, FLUME.z0 - 3, FLUME.x1 + 2, FLUME.rimY + 23, FLUME.z0 - 1, P.timberDark, MAT_TIMBER);
  sBox(g, FLUME.x0 + 8, FLUME.rimY + 23, FLUME.z0 - 3, FLUME.x1 - 8, FLUME.rimY + 27, FLUME.z0 - 1, P.bronze, MAT_BRASS);

  // Dressed granite plinth chamfer belt & beveled water-table coping around main mill
  sBox(g, PLAN_A - 3, GRADE, PLAN_C - 3, PLAN_B + 3, GRADE + 14, PLAN_C + 2, P.plinthXY, MAT_ASHLAR);
  sBox(g, PLAN_A - 3, GRADE, PLAN_D - 2, PLAN_B + 3, GRADE + 14, PLAN_D + 3, P.plinthXY, MAT_ASHLAR);
  sBox(g, PLAN_A - 3, GRADE, PLAN_C - 3, PLAN_A + 2, GRADE + 14, PLAN_D + 3, P.plinthZY, MAT_ASHLAR);
  sBox(g, PLAN_B - 2, GRADE, PLAN_C - 3, PLAN_B + 3, GRADE + 14, PLAN_D + 3, P.plinthZY, MAT_ASHLAR);
  sBox(g, PLAN_A - 4, GRADE + 14, PLAN_C - 4, PLAN_B + 4, GRADE + 16, PLAN_C + 1, P.plinthTrim, MAT_ASHLAR);
  sBox(g, PLAN_A - 4, GRADE + 14, PLAN_D - 1, PLAN_B + 4, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);
  sBox(g, PLAN_A - 4, GRADE + 14, PLAN_C - 4, PLAN_A + 1, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);
  sBox(g, PLAN_B - 1, GRADE + 14, PLAN_C - 4, PLAN_B + 4, GRADE + 16, PLAN_D + 4, P.plinthTrim, MAT_ASHLAR);
}

function buildMainShellAndEastAnnex(g, P) {
  // 1F Cut-Ashlar Masonry Walls (y = GRADE + 16 .. FLOOR2_Y)
  sBox(g, PLAN_A, GRADE + 16, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + 4, P.ashlarXY, MAT_ASHLAR);
  sBox(g, PLAN_A, GRADE + 16, PLAN_D - 4, PLAN_B, FLOOR2_Y, PLAN_D, P.ashlarXY, MAT_ASHLAR);
  sBox(g, PLAN_A, GRADE + 16, PLAN_C, PLAN_A + 4, FLOOR2_Y, PLAN_D, P.ashlarZY, MAT_ASHLAR);
  sBox(g, PLAN_B - 4, GRADE + 16, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, P.ashlarZY, MAT_ASHLAR);

  // 2F 4-Way Jettied Overhang Bressummer & Oak Corbels
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  sBox(g, jA, FLOOR2_Y - 3, jC, jB, FLOOR2_Y, jD, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_A + 5, FLOOR2_Y, PLAN_C + 5, PLAN_B - 5, FLOOR2_Y, PLAN_D - 5, P.plankXZ, MAT_TIMBER);

  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        sBox(g, x - 1, FLOOR2_Y - 8 + k, zBase, x + 1, FLOOR2_Y - 8 + k, zBase + side * proj, P.timberDark, MAT_TIMBER);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        sBox(g, xBase, FLOOR2_Y - 8 + k, z - 1, xBase + side * proj, FLOOR2_Y - 8 + k, z + 1, P.timberDark, MAT_TIMBER);
      }
    }
  }

  // 2F Half-Timbered Walls (plaster core + proud semantic oak studs, rails & diagonal braces)
  sBox(g, jA, FLOOR2_Y + 1, jC, jB, PLATE_Y, jC + 3, P.plasterXY, MAT_PLASTER);
  sBox(g, jA, FLOOR2_Y + 1, jD - 3, jB, PLATE_Y, jD, P.plasterXY, MAT_PLASTER);
  sBox(g, jA, FLOOR2_Y + 1, jC, jA + 3, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);
  sBox(g, jB - 3, FLOOR2_Y + 1, jC, jB, PLATE_Y, jD, P.plasterZY, MAT_PLASTER);

  // Horizontal oak rails & vertical half-timber posts on all 4 2F elevations
  for (const ry of [FLOOR2_Y + 1, FLOOR2_Y + 24, PLATE_Y - 2]) {
    sBox(g, jA, ry, jC, jB, ry + 1, jC + 1, P.timberDark, MAT_TIMBER);
    sBox(g, jA, ry, jD - 1, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
    sBox(g, jA, ry, jC, jA + 1, ry + 1, jD, P.timberDark, MAT_TIMBER);
    sBox(g, jB - 1, ry, jC, jB, ry + 1, jD, P.timberDark, MAT_TIMBER);
  }
  for (let x = jA; x <= jB; x += 19) {
    sBox(g, x, FLOOR2_Y + 1, jC, Math.min(jB, x + 2), PLATE_Y, jC + 1, P.timberDark, MAT_TIMBER);
    sBox(g, x, FLOOR2_Y + 1, jD - 1, Math.min(jB, x + 2), PLATE_Y, jD, P.timberDark, MAT_TIMBER);
  }
  for (let z = jC; z <= jD; z += 16) {
    sBox(g, jA, FLOOR2_Y + 1, z, jA + 1, PLATE_Y, Math.min(jD, z + 2), P.timberDark, MAT_TIMBER);
    sBox(g, jB - 1, FLOOR2_Y + 1, z, jB, PLATE_Y, Math.min(jD, z + 2), P.timberDark, MAT_TIMBER);
  }

  // Clear interior air volumes for 1F and 2F
  sClear(g, PLAN_A + 5, FLOOR1_Y + 1, PLAN_C + 5, PLAN_B - 5, FLOOR2_Y - 4, PLAN_D - 5);
  sClear(g, jA + 4, FLOOR2_Y + 1, jC + 4, jB - 4, PLATE_Y - 2, jD - 4);

  // Heavy 1F interior ceiling oak joists & central king-post columns
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    sBox(g, PLAN_A + 5, FLOOR2_Y - 5, z - 1, PLAN_B - 5, FLOOR2_Y - 3, z + 1, P.timberDark, MAT_TIMBER);
  }
  for (const cx of [PLAN_A + 34, PLAN_B - 34]) {
    for (const cz of [PLAN_C + 34, PLAN_D - 34]) {
      sBox(g, cx - 2, FLOOR1_Y + 1, cz - 2, cx + 2, FLOOR2_Y - 4, cz + 2, P.timberDark, MAT_TIMBER);
      sBox(g, cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, FLOOR1_Y + 5, cz + 3, P.plinthTrim, MAT_ASHLAR);
    }
  }

  // East (+X) Brick Kiln-Drying Annex & Covered Lumber-Stacking Portico (x = PLAN_B..PLAN_B+20, z = 80..144)
  const ex0 = PLAN_B;
  const ex1 = PLAN_B + 20;
  const ez0 = 80;
  const ez1 = 144;
  // Brick kiln chamber (z = 80..110, MAT_TILE with ashlar brick painter)
  sBox(g, ex1 - 3, FLOOR1_Y + 1, ez0, ex1, FLOOR2_Y - 6, 110, P.brick, MAT_TILE);
  sBox(g, ex0, FLOOR1_Y + 1, ez0, ex1, FLOOR2_Y - 6, ez0 + 3, P.brick, MAT_TILE);
  sBox(g, ex0, FLOOR1_Y + 1, 107, ex1, FLOOR2_Y - 6, 110, P.brick, MAT_TILE);
  // Arched brick kiln door & brass latch on East wall
  sClear(g, ex1 - 4, FLOOR1_Y + 4, 88, ex1 + 1, FLOOR1_Y + 26, 102);
  sBox(g, ex1 - 2, FLOOR1_Y + 4, 89, ex1 - 1, FLOOR1_Y + 24, 101, P.iron, MAT_FORGED);
  sBox(g, ex1 - 1, FLOOR1_Y + 12, 93, ex1, FLOOR1_Y + 16, 97, P.bronze, MAT_BRASS);

  // East yard pass-through doorway into 1F sawmill hall (z = 118..134)
  sClear(g, PLAN_B - 5, FLOOR1_Y + 1, 119, PLAN_B + 2, FLOOR1_Y + 34, 133);
  sBox(g, PLAN_B - 2, FLOOR1_Y + 34, 118, PLAN_B + 1, FLOOR1_Y + 36, 134, P.timberDark, MAT_TIMBER);

  // Sloped verdigris-slate lean-to roof over East kiln chamber & lumber portico
  for (let step = 0; step <= 24; step += 1) {
    const ry = FLOOR2_Y - 2 - Math.floor(step * 0.72);
    const rx = ex0 + step;
    if (rx <= ex1 + 5) {
      sBox(g, rx, ry, ez0 - 3, rx, ry, ez1 + 3, P.roofTile, MAT_TILE);
      sBox(g, rx, ry - 1, ez0 - 3, rx, ry - 1, ez1 + 3, P.timberDark, MAT_TIMBER);
    }
  }
  // Heavy oak posts supporting open lumber-stacking portico
  for (const pz of [114, 128, 142]) {
    sBox(g, ex1 - 2, FLOOR1_Y + 1, pz - 2, ex1 + 1, FLOOR2_Y - 18, pz + 2, P.timberDark, MAT_TIMBER);
    sBox(g, ex1 - 3, FLOOR1_Y + 1, pz - 3, ex1 + 2, FLOOR1_Y + 6, pz + 3, P.plinthTrim, MAT_ASHLAR);
  }
  // Stacked dressed timber beams curing under East portico with semantic endgrain cut faces
  for (let row = 0; row < 4; row += 1) {
    const ly = FLOOR1_Y + 2 + row * 4;
    for (let colIdx = 0; colIdx < 4; colIdx += 1) {
      const lx = ex0 + 4 + colIdx * 3;
      const colFn = (row + colIdx) % 2 === 0 ? P.lumberFresh : P.lumberPale;
      sBox(g, lx, ly, 115, lx + 2, ly + 2, 139, colFn, MAT_TIMBER);
      sBox(g, lx, ly, 114, lx + 2, ly + 2, 114, P.endgrain, MAT_ENDGRAIN);
      sBox(g, lx, ly, 140, lx + 2, ly + 2, 140, P.endgrain, MAT_ENDGRAIN);
    }
  }
}

function buildBoilerChimneyWithHollowFlue(g, P) {
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  // Battered cut-granite boiler base (y = 0..58)
  sBox(g, cx - 12, 0, cz - 12, cx + 12, 21, cz + 12, P.plinthXY, MAT_STONE);
  sBox(g, cx - 12, 22, cz - 12, cx + 12, 22, cz + 12, P.plinthTrim, MAT_ASHLAR);
  sBox(g, cx - 11, 23, cz - 11, cx + 11, 39, cz + 11, P.plinthXY, MAT_ASHLAR);
  sBox(g, cx - 11, 40, cz - 11, cx + 11, 40, cz + 11, P.plinthTrim, MAT_ASHLAR);
  sBox(g, cx - 10, 41, cz - 10, cx + 10, 57, cz + 10, P.plinthXY, MAT_ASHLAR);
  sBox(g, cx - 10, 58, cz - 10, cx + 10, 58, cz + 10, P.plinthTrim, MAT_ASHLAR);

  // Tapered iron-banded red-brick chimney shaft (y = 59..CHIMNEY_TOP_Y)
  sBox(g, cx - 9, 59, cz - 9, cx + 9, 103, cz + 9, P.brick, MAT_TILE);
  sBox(g, cx - 8, 104, cz - 8, cx + 8, 149, cz + 8, P.brick, MAT_TILE);
  sBox(g, cx - 7, 150, cz - 7, cx + 7, 187, cz + 7, P.brick, MAT_TILE);
  sBox(g, cx - 8, 188, cz - 8, cx + 8, CHIMNEY_TOP_Y - 4, cz + 8, P.brick, MAT_TILE);
  sBox(g, cx - 8, CHIMNEY_TOP_Y - 3, cz - 8, cx + 8, CHIMNEY_TOP_Y - 1, cz + 8, P.plinthTrim, MAT_ASHLAR);
  sBox(g, cx - 8, CHIMNEY_TOP_Y, cz - 8, cx + 8, CHIMNEY_TOP_Y, cz + 8, P.bronze, MAT_BRASS);

  // Forged-iron tension bands around chimney shaft
  for (const [iy, half] of [[78, 9], [104, 8], [132, 8], [158, 7], [182, 7]]) {
    sBox(g, cx - half - 1, iy, cz - half - 1, cx + half + 1, iy + 1, cz + half + 1, P.iron, MAT_FORGED);
  }
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      sBox(g, cx + dx, CHIMNEY_TOP_Y + 1, cz + dz, cx + dx, CHIMNEY_TOP_Y + 4, cz + dz, P.bronze, MAT_BRASS);
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED 7x7 HOLLOW SMOKE FLUE from firebox (y = 24) out open crown
  sClear(g, cx - CHIM.flueHalf, 24, cz - CHIM.flueHalf, cx + CHIM.flueHalf, CHIMNEY_TOP_Y + 2, cz + CHIM.flueHalf);

  // Arched boiler firebox opening on East face with glowing ember bed & iron grate bars
  sClear(g, cx + 4, 22, cz - 4, cx + 12, 33, cz + 4);
  sBox(g, cx - 3, 21, cz - 3, cx + 4, 23, cz + 3, P.hearthGlow, MAT_LAMP);
  for (let gz = cz - 3; gz <= cz + 3; gz += 2) {
    sBox(g, cx + 9, 22, gz, cx + 10, 33, gz, P.iron, MAT_FORGED);
  }
  sBox(g, cx + 9, 33, cz - 5, cx + 11, 35, cz + 5, P.plinthTrim, MAT_ASHLAR);
  // Interior flue intake arch from 1F kiln hearth into chimney base
  sClear(g, PLAN_B - 5, 24, cz - 3, cx - 2, 34, cz + 3);
}

function buildVerdigrisRoofAndMonitor(g, P, glassSpecs) {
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
    for (let x = eaveA; x <= eaveB; x += 1) {
      if (x >= CHIM.cx - 10 && x <= CHIM.cx + 10 && z >= CHIM.cz - 10 && z <= CHIM.cz + 10) continue;
      if (x >= 78 && x <= 162 && z >= 80 && z <= 104) continue;
      g.set(x, roofY, z, P.roofTile(x, roofY, z), MAT_TILE);
      g.set(x, roofY - 1, z, P.timberDark(x, roofY - 1, z), MAT_TIMBER);
      g.set(x, roofY - 2, z, P.timberDark(x, roofY - 2, z), MAT_TIMBER);
    }
    if (z >= jC && z <= jD) {
      for (let y = PLATE_Y + 1; y < roofY - 1; y += 1) {
        const isPost = Math.abs((z - PLAN_ZMID) % 14) <= 1;
        const isCollar = y === PLATE_Y + 14 || y === PLATE_Y + 15;
        for (let t = 0; t < 3; t += 1) {
          if (t === 0 && (isPost || isCollar)) {
            g.set(jA + t, y, z, P.timberDark(jA + t, y, z), MAT_TIMBER);
            g.set(jB - t, y, z, P.timberDark(jB - t, y, z), MAT_TIMBER);
          } else {
            g.set(jA + t, y, z, P.plasterZY(jA + t, y, z), MAT_PLASTER);
            g.set(jB - t, y, z, P.plasterZY(jB - t, y, z), MAT_PLASTER);
          }
        }
      }
    }
  }

  // Exposed rafter tails along South & North eaves
  for (let x = eaveA + 2; x <= eaveB - 2; x += 8) {
    sBox(g, x, PLATE_Y - 2, jD + 1, x + 1, PLATE_Y - 1, eaveD - 1, P.timberDark, MAT_TIMBER);
    sBox(g, x, PLATE_Y - 2, eaveC + 1, x + 1, PLATE_Y - 1, jC - 1, P.timberDark, MAT_TIMBER);
  }

  // Gilded bronze main roof ridge beam & end finials
  sBox(g, eaveA - 1, RIDGE_Y, PLAN_ZMID - 1, eaveB + 1, RIDGE_Y + 2, PLAN_ZMID + 1, P.roofRidge, MAT_BRASS);
  for (const fx of [eaveA, eaveB]) {
    sBox(g, fx - 1, RIDGE_Y + 3, PLAN_ZMID - 1, fx + 1, RIDGE_Y + 10, PLAN_ZMID + 1, P.bronze, MAT_BRASS);
  }

  // Raised Clerestory Saw-Monitor Lantern (x = 76..164, z = 78..106)
  const monBaseY = RIDGE_Y - 4;
  const monEaveY = RIDGE_Y + 8;
  // Base sill & top header beams
  sBox(g, 76, monBaseY, 78, 164, monBaseY + 2, 79, P.timberDark, MAT_TIMBER);
  sBox(g, 76, monBaseY, 105, 164, monBaseY + 2, 106, P.timberDark, MAT_TIMBER);
  sBox(g, 76, monEaveY - 1, 78, 164, monEaveY, 79, P.timberDark, MAT_TIMBER);
  sBox(g, 76, monEaveY - 1, 105, 164, monEaveY, 106, P.timberDark, MAT_TIMBER);
  // End walls of monitor
  sBox(g, 76, monBaseY, 78, 77, monEaveY, 106, P.timberDark, MAT_TIMBER);
  sBox(g, 163, monBaseY, 78, 164, monEaveY, 106, P.timberDark, MAT_TIMBER);
  // Vertical mullions every 11 vox
  for (let x = 76; x <= 164; x += 11) {
    sBox(g, x, monBaseY, 78, Math.min(164, x + 1), monEaveY, 79, P.timberDark, MAT_TIMBER);
    sBox(g, x, monBaseY, 105, Math.min(164, x + 1), monEaveY, 106, P.timberDark, MAT_TIMBER);
  }
  // Monitor roof & gilded ridge
  for (let z = 74; z <= 110; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const my = Math.round(MONITOR_TOP_Y - (dist / 18) * (MONITOR_TOP_Y - monEaveY));
    sBox(g, 72, my, z, 168, my, z, P.roofTile, MAT_TILE);
    sBox(g, 72, my - 1, z, 168, my - 1, z, P.timberDark, MAT_TIMBER);
  }
  sBox(g, 71, MONITOR_TOP_Y, PLAN_ZMID - 1, 169, MONITOR_TOP_Y + 2, PLAN_ZMID + 1, P.roofRidge, MAT_BRASS);

  // Clear entire monitor interior strictly AFTER roof & frame stamping (zero clerestory occlusion)
  sClear(g, 78, monBaseY + 3, 80, 162, monEaveY - 2, 104);

  // 8 clerestory monitor glassPanes (4 South + 4 North), cleanly centered in bays between mullions
  for (const bx of [82.5, 104.5, 126.5, 148.5]) {
    glassSpecs.push({
      face: 'front',
      plane: 106,
      u: bx,
      v: monBaseY + 7.0,
      d: -3.2,
      size: [r4(8 * VS), r4(7 * VS)],
      tint: 0xffe8a3,
    });
    glassSpecs.push({
      face: 'rear',
      plane: 78,
      u: bx,
      v: monBaseY + 7.0,
      d: -3.2,
      size: [r4(8 * VS), r4(7 * VS)],
      tint: 0xffe8a3,
    });
  }
}

function buildFrontGantryAndPortals(g, P) {
  // 1. Front (+Z) grand vaulted log-rail portal (clear width 2.625m, height 2.625m+)
  sClear(g, PLAN_MID - 21, FLOOR1_Y + 1, PLAN_D - 6, PLAN_MID + 21, FLOOR1_Y + 34, PLAN_D + 5);
  for (let dx = -21; dx <= 21; dx += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, 21 * 21 - dx * dx)) * 0.55);
    sClear(g, PLAN_MID + dx, FLOOR1_Y + 34, PLAN_D - 6, PLAN_MID + dx, FLOOR1_Y + 34 + archH, PLAN_D + 5);
  }

  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  steppedPier(frontStamp, { center: PLAN_MID - 24, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 24, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 33,
    radius: 21,
    thickness: 5,
    depth: 5,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.bronze,
  });

  // Heavy oak double workshop doors swung open at portal flanks + iron strap hinges
  sBox(g, PLAN_MID - 21, FLOOR1_Y + 2, PLAN_D + 1, PLAN_MID - 19, FLOOR1_Y + 32, PLAN_D + 12, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_MID + 19, FLOOR1_Y + 2, PLAN_D + 1, PLAN_MID + 21, FLOOR1_Y + 32, PLAN_D + 12, P.timberDark, MAT_TIMBER);
  for (const hy of [FLOOR1_Y + 8, FLOOR1_Y + 18, FLOOR1_Y + 28]) {
    sBox(g, PLAN_MID - 22, hy, PLAN_D + 1, PLAN_MID - 18, hy + 1, PLAN_D + 11, P.iron, MAT_FORGED);
    sBox(g, PLAN_MID + 18, hy, PLAN_D + 1, PLAN_MID + 22, hy + 1, PLAN_D + 11, P.iron, MAT_FORGED);
  }

  // 2. Cantilevered Front Overhead Rail Log Hoist Gantry (stationary frame; pulley drum is separable kinetic submesh)
  for (let step = 0; step < 22; step += 1) {
    const gy = FLOOR2_Y + 4 + step;
    const gz = PLAN_D + 2 + step;
    sBox(g, PLAN_MID - 18, gy, gz, PLAN_MID - 15, gy + 2, gz + 2, P.timberDark, MAT_TIMBER);
    sBox(g, PLAN_MID + 15, gy, gz, PLAN_MID + 18, gy + 2, gz + 2, P.timberDark, MAT_TIMBER);
  }
  sBox(g, PLAN_MID - 20, PLATE_Y - 12, PLAN_D - 2, PLAN_MID + 20, PLATE_Y - 8, PLAN_D + 24, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_MID - 3, PLATE_Y - 10, PLAN_D - 2, PLAN_MID + 3, PLATE_Y - 4, PLAN_D + 28, P.timberLight, MAT_TIMBER);
  sBox(g, PLAN_MID - 4, PLATE_Y - 11, PLAN_D + 2, PLAN_MID + 4, PLATE_Y - 10, PLAN_D + 28, P.iron, MAT_FORGED);
  // Twin iron pillow hangers gripping winch axle (connected solidly to gantry beam)
  sBox(g, PLAN_MID - 8, WINCH_Y - 1, WINCH_Z - 1, PLAN_MID - 7, PLATE_Y - 11, WINCH_Z + 1, P.iron, MAT_FORGED);
  sBox(g, PLAN_MID + 7, WINCH_Y - 1, WINCH_Z - 1, PLAN_MID + 8, PLATE_Y - 11, WINCH_Z + 1, P.iron, MAT_FORGED);

  // Gabled verdigris roof hood sheltering hoist gantry
  for (let dx = -22; dx <= 22; dx += 1) {
    const hy = PLATE_Y + 12 - Math.round(Math.abs(dx) * 0.58);
    sBox(g, PLAN_MID + dx, hy, PLAN_D - 2, PLAN_MID + dx, hy, PLAN_D + 28, P.roofTile, MAT_TILE);
    sBox(g, PLAN_MID + dx, hy - 1, PLAN_D - 2, PLAN_MID + dx, hy - 1, PLAN_D + 28, P.timberDark, MAT_TIMBER);
  }
  sBox(g, PLAN_MID - 1, PLATE_Y + 12, PLAN_D - 2, PLAN_MID + 1, PLATE_Y + 14, PLAN_D + 29, P.roofRidge, MAT_BRASS);

  // Twin forged-iron chains anchored straight into solid gantry beam (`PLATE_Y - 11`) holding dressed siege timber
  sBox(g, PLAN_MID - 10, FLOOR1_Y + 46, WINCH_Z, PLAN_MID - 9, PLATE_Y - 11, WINCH_Z + 1, P.iron, MAT_FORGED);
  sBox(g, PLAN_MID + 9, FLOOR1_Y + 46, WINCH_Z, PLAN_MID + 10, PLATE_Y - 11, WINCH_Z + 1, P.iron, MAT_FORGED);
  sBox(g, PLAN_MID - 17, FLOOR1_Y + 42, WINCH_Z - 2, PLAN_MID + 17, FLOOR1_Y + 47, WINCH_Z + 3, P.lumberFresh, MAT_TIMBER);
  sBox(g, PLAN_MID - 18, FLOOR1_Y + 42, WINCH_Z - 2, PLAN_MID - 18, FLOOR1_Y + 47, WINCH_Z + 3, P.endgrain, MAT_ENDGRAIN);
  sBox(g, PLAN_MID + 18, FLOOR1_Y + 42, WINCH_Z - 2, PLAN_MID + 18, FLOOR1_Y + 47, WINCH_Z + 3, P.endgrain, MAT_ENDGRAIN);
  sBox(g, PLAN_MID - 11, FLOOR1_Y + 41, WINCH_Z - 3, PLAN_MID - 8, FLOOR1_Y + 48, WINCH_Z + 4, P.iron, MAT_FORGED);
  sBox(g, PLAN_MID + 8, FLOOR1_Y + 41, WINCH_Z - 3, PLAN_MID + 11, FLOOR1_Y + 48, WINCH_Z + 4, P.iron, MAT_FORGED);

  // 3. Rear (-Z) Arched Lumber Outfeed Portal + Projecting 2F Inspection Balcony
  sClear(g, PLAN_MID - 15, FLOOR1_Y + 1, PLAN_C - 5, PLAN_MID + 15, FLOOR1_Y + 32, PLAN_C + 6);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  steppedPier(rearStamp, { center: PLAN_MID - 18, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  steppedPier(rearStamp, { center: PLAN_MID + 18, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  archRing(rearStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 26,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: P.plinthTrim,
    joint: P.plinthXY,
    key: P.bronze,
  });

  sBox(g, PLAN_MID - 20, FLOOR2_Y - 2, PLAN_C - 13, PLAN_MID + 20, FLOOR2_Y + 1, PLAN_C - 4, P.timberDark, MAT_TIMBER);
  for (let bx = PLAN_MID - 19; bx <= PLAN_MID + 19; bx += 4) {
    sBox(g, bx, FLOOR2_Y + 2, PLAN_C - 13, bx + 1, FLOOR2_Y + 12, PLAN_C - 12, P.timberLight, MAT_TIMBER);
  }
  sBox(g, PLAN_MID - 20, FLOOR2_Y + 12, PLAN_C - 13, PLAN_MID + 20, FLOOR2_Y + 14, PLAN_C - 11, P.timberDark, MAT_TIMBER);
  for (const bx of [PLAN_MID - 16, PLAN_MID, PLAN_MID + 16]) {
    for (let k = 0; k < 8; k += 1) {
      sBox(g, bx - 1, FLOOR2_Y - 10 + k, PLAN_C - 4 - k, bx + 1, FLOOR2_Y - 10 + k, PLAN_C - 4, P.timberDark, MAT_TIMBER);
    }
  }
}

function buildWaterwheelBearingsAndSplashHood(g, P) {
  // Stationary stone axle pillow-blocks, outer flume bearing piers, and wall-entry iron transmission axles
  // (The rotating oak-and-iron waterwheels themselves are built as compact separable kinetic submeshes!)
  for (const wz of [WHEEL_NORTH_Z, WHEEL_SOUTH_Z]) {
    sBox(g, FLUME.x1 + 1, GRADE, wz - 6, PLAN_A + 2, WHEEL_CY + 6, wz + 6, P.plinthZY, MAT_ASHLAR);
    sBox(g, FLUME.x1, WHEEL_CY + 6, wz - 7, PLAN_A + 2, WHEEL_CY + 8, wz + 7, P.plinthTrim, MAT_ASHLAR);
    sBox(g, FLUME.x0 - 6, FLUME.rimY + 1, wz - 5, FLUME.x0 - 1, WHEEL_CY + 4, wz + 5, P.plinthZY, MAT_ASHLAR);
    sBox(g, FLUME.x0 - 7, WHEEL_CY + 4, wz - 6, FLUME.x0, WHEEL_CY + 6, wz + 6, P.plinthTrim, MAT_ASHLAR);
    // Stationary outer & inner bearing collars + transmission shaft entering 1F sawmill pit
    sBox(g, FLUME.x0 - 4, WHEEL_CY - 2, wz - 2, WHEEL_X0 - 1, WHEEL_CY + 2, wz + 2, P.iron, MAT_FORGED);
    sBox(g, WHEEL_X1 + 1, WHEEL_CY - 2, wz - 2, PLAN_A + 18, WHEEL_CY + 2, wz + 2, P.iron, MAT_FORGED);
  }

  // Timber splash-hood & overhead belt-housing shelter bridging above twin waterwheels
  for (let step = 0; step <= 18; step += 1) {
    const ry = FLOOR2_Y - 4 - Math.floor(step * 0.55);
    const rx = PLAN_A - 1 - step;
    sBox(g, rx, ry, 44, rx, ry, 140, P.roofTile, MAT_TILE);
    sBox(g, rx, ry - 1, 44, rx, ry - 1, 140, P.timberDark, MAT_TIMBER);
  }
}

function carveMillWindow(g, face, plane, centerU, sillY, wHalf, h, P, glassSpecs) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Outer dressed-stone sill extended inward to d = -5 (keeps emissive_lamp backing 6-connected to ground!)
  stampStone(centerU - wHalf - 2, sillY - 2, -5, centerU + wHalf + 2, sillY - 1, 2, P.plinthTrim, MAT_ASHLAR);
  stampStone(centerU - wHalf - 2, topY + 1, -1, centerU + wHalf + 2, topY + 2, 2, P.plinthTrim, MAT_ASHLAR);
  stampTimber(centerU - wHalf - 1, sillY, -1, centerU - wHalf, topY, 1, P.timberDark, MAT_TIMBER);
  stampTimber(centerU + wHalf, sillY, -1, centerU + wHalf + 1, topY, 1, P.timberDark, MAT_TIMBER);
  // Hinged crimson-timber shutters on outer flanks
  stampTimber(centerU - wHalf - 5, sillY, 1, centerU - wHalf - 2, topY, 2, P.shutter, MAT_TIMBER);
  stampTimber(centerU + wHalf + 2, sillY, 1, centerU + wHalf + 5, topY, 2, P.shutter, MAT_TIMBER);

  // Carve recessed window opening strictly AFTER outer frame (d = -4..+2)
  clearWall(g, face, plane, centerU - wHalf + 1, sillY, -4, centerU + wHalf - 1, topY, 2);

  // Grounded warm workshop emissive_lamp backing at d = -5 (seated directly on sillY - 1)
  stampStone(centerU - wHalf + 2, sillY, -5, centerU + wHalf - 2, topY - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush exterior cruciform oak mullion at d = 0 (strictly proud of glass at d = -2.8)
  stampTimber(centerU, sillY, 0, centerU, topY, 0, P.timberDark, MAT_TIMBER);
  stampTimber(centerU - wHalf + 1, sillY + Math.floor(h * 0.5), 0, centerU + wHalf - 1, sillY + Math.floor(h * 0.5), 0, P.timberDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: sillY + h * 0.5,
    d: -2.8,
    size: [r4((wHalf * 2 - 2) * VS), r4(h * VS)],
    tint: 0xffe4a0,
  });
}

function mountGuildBanner(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerD = 5;
  const outerVox = plane + sign * outerD;

  // Iron crossbar strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.iron, MAT_FORGED);
  stamp(centerU - 1, rodY, 0, centerU + 1, rodY + 1, outerD - 1, P.iron, MAT_FORGED);

  // 1x1x1 contrasting brass pin collars strictly on exposed outer face at t = -0.4, 0, +0.4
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
    size: [r4(banWCells * VS), r4(banHCells * VS)],
    tint,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.055,
    phase,
  });
}

function buildFourFacadeRelief(g, P, glassSpecs, clothSpecs) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthXY, trim: P.plinthTrim });
  }
  for (const px of [PLAN_A + 40, PLAN_B - 40]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.plinthXY, trim: P.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_ZMID, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, 76, PLAN_D - 5]) {
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: P.plinthZY, trim: P.plinthTrim });
  }

  // Front (+Z) 1F & 2F recessed industrial tall windows (spaced cleanly outside gantry & piers)
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    carveMillWindow(g, 'front', PLAN_D, wx, GRADE + 22, 7, 22, P, glassSpecs);
    carveMillWindow(g, 'front', jD, wx, FLOOR2_Y + 12, 7, 24, P, glassSpecs);
  }
  // Rear (-Z) 1F & 2F recessed industrial tall windows + 2F central double balcony window
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    carveMillWindow(g, 'rear', PLAN_C, wx, GRADE + 22, 7, 22, P, glassSpecs);
    carveMillWindow(g, 'rear', jC, wx, FLOOR2_Y + 12, 7, 24, P, glassSpecs);
  }
  carveMillWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 9, 26, P, glassSpecs);

  // West (-X) 2F recessed tall windows overlooking twin waterwheels
  for (const wz of [56, 92, 128]) {
    carveMillWindow(g, 'left', jA, wz, FLOOR2_Y + 12, 7, 24, P, glassSpecs);
  }
  // East (+X) 2F recessed tall windows overlooking kiln annex & lumber yard
  for (const wz of [92, 128]) {
    carveMillWindow(g, 'right', jB, wz, FLOOR2_Y + 12, 7, 24, P, glassSpecs);
  }

  // West & East 2F projecting timber pilasters & stringcourses
  for (const pz of [36, 74, 110, 148]) {
    sBox(g, jA - 3, FLOOR2_Y + 1, pz - 2, jA - 1, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
    sBox(g, jB + 1, FLOOR2_Y + 1, pz - 2, jB + 3, PLATE_Y, pz + 2, P.timberDark, MAT_TIMBER);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 38, PLATE_Y - 2]) {
    sBox(g, jA - 2, sy, jC, jA - 1, sy + 1, jD, P.timberLight, MAT_TIMBER);
    sBox(g, jB + 1, sy, jC, jB + 2, sy + 1, jD, P.timberLight, MAT_TIMBER);
  }

  // Projecting 2F East kiln-vent timber gallery hood & brackets
  sBox(g, jB + 1, FLOOR2_Y + 40, 78, jB + 6, FLOOR2_Y + 42, 142, P.timberDark, MAT_TIMBER);
  for (let step = 0; step < 6; step += 1) {
    sBox(g, jB + 1 + step, FLOOR2_Y + 43 - Math.floor(step * 0.5), 78, jB + 1 + step, FLOOR2_Y + 44 - Math.floor(step * 0.5), 142, P.roofTile, MAT_TILE);
  }
  for (const bz of [82, 108, 138]) {
    for (let k = 0; k < 5; k += 1) {
      sBox(g, jB + 1, FLOOR2_Y + 35 + k, bz - 1, jB + 1 + k, FLOOR2_Y + 35 + k, bz + 1, P.timberDark, MAT_TIMBER);
    }
  }

  // Stepped brick pilasters on East kiln annex wall
  for (const kz of [82, 108]) {
    sBox(g, PLAN_B + 21, FLOOR1_Y + 1, kz - 2, PLAN_B + 23, FLOOR2_Y - 12, kz + 2, P.brick, MAT_TILE);
    sBox(g, PLAN_B + 21, FLOOR1_Y + 1, kz - 3, PLAN_B + 24, FLOOR1_Y + 8, kz + 3, P.plinthTrim, MAT_ASHLAR);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    sBox(g, gx0, PLATE_Y + 2, PLAN_ZMID - 12, gx1, PLATE_Y + 18, PLAN_ZMID + 12, P.timberDark, MAT_TIMBER);
    sClear(g, side < 0 ? gx0 : gx0 + 1, PLATE_Y + 5, PLAN_ZMID - 9, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 15, PLAN_ZMID + 9);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 14; ly += 3) {
      sBox(g, gx0 + 1, ly, PLAN_ZMID - 9, gx1 - 1, ly, PLAN_ZMID + 9, P.timberLight, MAT_TIMBER);
    }
    for (let dz = -14; dz <= 14; dz += 1) {
      const hy = PLATE_Y + 26 - Math.round(Math.abs(dz) * 0.6);
      sBox(g, gx0 - (side < 0 ? 1 : 0), hy, PLAN_ZMID + dz, gx1 + (side > 0 ? 1 : 0), hy + 1, PLAN_ZMID + dz, P.roofTile, MAT_TILE);
    }
  }

  // Gilded bronze wall lanterns flanking Front & Rear portals
  for (const lx of [PLAN_MID - 28, PLAN_MID + 28]) {
    sBox(g, lx - 1, FLOOR1_Y + 26, PLAN_D + 2, lx + 1, FLOOR1_Y + 28, PLAN_D + 6, P.iron, MAT_FORGED);
    sBox(g, lx - 1, FLOOR1_Y + 21, PLAN_D + 4, lx + 1, FLOOR1_Y + 25, PLAN_D + 6, P.windowGlow, MAT_LAMP);
    sBox(g, lx - 2, FLOOR1_Y + 25, PLAN_D + 3, lx + 2, FLOOR1_Y + 26, PLAN_D + 7, P.bronze, MAT_BRASS);
  }
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    sBox(g, lx - 1, FLOOR1_Y + 24, PLAN_C - 6, lx + 1, FLOOR1_Y + 26, PLAN_C - 2, P.iron, MAT_FORGED);
    sBox(g, lx - 1, FLOOR1_Y + 19, PLAN_C - 6, lx + 1, FLOOR1_Y + 23, PLAN_C - 4, P.windowGlow, MAT_LAMP);
  }

  // 4 Crimson & Gold Tier-3 Forestry Guild Banners on wide window-free solid 2F wall piers
  // Front 2F windows at x=66 (shutters 54..78) & x=174 (shutters 162..186); gantry hood spans x=98..142
  // -> Solid pier centers at x=88 & x=152 (banW=10 vox = 83..93 & 147..157, >= 5 vox clear of shutters & gantry!)
  mountGuildBanner(g, 'front', jD, 88, FLOOR2_Y + 38, 10, 26, PAL.bannerRed, 0.3, P, clothSpecs);
  mountGuildBanner(g, 'front', jD, 152, FLOOR2_Y + 38, 10, 26, PAL.bannerGold, 1.1, P, clothSpecs);
  // Rear 2F windows at x=66 (shutters 54..78), x=120 (shutters 106..134), x=174 (shutters 162..186)
  // -> Solid pier centers at x=92 & x=148 (banW=10 vox = 87..97 & 143..153, >= 9 vox clear on both sides!)
  mountGuildBanner(g, 'rear', jC, 92, FLOOR2_Y + 38, 10, 26, PAL.bannerRed, 1.9, P, clothSpecs);
  mountGuildBanner(g, 'rear', jC, 148, FLOOR2_Y + 38, 10, 26, PAL.bannerGold, 2.7, P, clothSpecs);
}

function buildInteriorMachineryAndStairs(g, P) {
  // 1. Forged-iron log-carriage rails running from front loading apron through 1F sawpit
  for (const rx of [PLAN_MID - 10, PLAN_MID + 10]) {
    sBox(g, rx - 1, FLOOR1_Y + 1, PLAN_C + 10, rx, FLOOR1_Y + 2, PLAN_D + 22, P.iron, MAT_FORGED);
  }
  for (let tz = PLAN_C + 12; tz <= PLAN_D + 20; tz += 6) {
    sBox(g, PLAN_MID - 13, FLOOR1_Y, tz, PLAN_MID + 13, FLOOR1_Y + 1, tz + 1, P.timberDark, MAT_TIMBER);
  }

  // Heavy iron & oak gang-saw frame straddling rail bed at center
  sBox(g, PLAN_MID - 16, FLOOR1_Y + 1, PLAN_ZMID - 3, PLAN_MID - 12, FLOOR1_Y + 34, PLAN_ZMID + 3, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_MID + 12, FLOOR1_Y + 1, PLAN_ZMID - 3, PLAN_MID + 16, FLOOR1_Y + 34, PLAN_ZMID + 3, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_MID - 16, FLOOR1_Y + 32, PLAN_ZMID - 3, PLAN_MID + 16, FLOOR1_Y + 36, PLAN_ZMID + 3, P.iron, MAT_FORGED);
  for (const bx of [PLAN_MID - 3, PLAN_MID + 3]) {
    sBox(g, bx, FLOOR1_Y + 8, PLAN_ZMID, bx, FLOOR1_Y + 32, PLAN_ZMID, P.steel, MAT_IRON);
  }
  // Log carriage resting on rails with fresh timber log being milled
  sBox(g, PLAN_MID - 9, FLOOR1_Y + 3, PLAN_ZMID + 6, PLAN_MID + 9, FLOOR1_Y + 5, PLAN_ZMID + 28, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_MID - 5, FLOOR1_Y + 6, PLAN_ZMID + 5, PLAN_MID + 5, FLOOR1_Y + 14, PLAN_ZMID + 29, P.lumberFresh, MAT_TIMBER);
  sBox(g, PLAN_MID - 5, FLOOR1_Y + 6, PLAN_ZMID + 4, PLAN_MID + 5, FLOOR1_Y + 14, PLAN_ZMID + 4, P.endgrain, MAT_ENDGRAIN);
  sBox(g, PLAN_MID - 5, FLOOR1_Y + 6, PLAN_ZMID + 30, PLAN_MID + 5, FLOOR1_Y + 14, PLAN_ZMID + 30, P.endgrain, MAT_ENDGRAIN);

  // Stationary horizontal transmission shaft connecting West waterwheels to interior gang-saw pit
  // (The bronze flywheel at FLY_X is built as a separable kinetic submesh!)
  sBox(g, PLAN_A + 5, FLY_Y - 1, FLY_Z - 1, FLY_X - 3, FLY_Y + 1, FLY_Z + 1, P.iron, MAT_FORGED);
  sBox(g, FLY_X + 3, FLY_Y - 1, FLY_Z - 1, PLAN_MID - 16, FLY_Y + 1, FLY_Z + 1, P.iron, MAT_FORGED);
  sBox(g, FLY_X - 4, FLOOR1_Y + 1, FLY_Z - 2, FLY_X - 3, FLY_Y + 2, FLY_Z + 2, P.plinthTrim, MAT_ASHLAR);
  sBox(g, FLY_X + 3, FLOOR1_Y + 1, FLY_Z - 2, FLY_X + 4, FLY_Y + 2, FLY_Z + 2, P.plinthTrim, MAT_ASHLAR);

  // 2. Solid interior oak staircase inset >= 12 vox from East & North walls (zero window occlusion)
  // x = 160..178 (18 vox from PLAN_B=196), z = 44..84 (12 vox from PLAN_C=32)
  sClear(g, 156, FLOOR2_Y - 4, 42, 180, FLOOR2_Y + 2, 86);
  const steps = 28;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - Math.floor(s * 1.42);
    sBox(g, 160, FLOOR1_Y + 1, sz - 2, 178, sy, sz, s % 2 === 0 ? P.timberLight : P.timberDark, MAT_TIMBER);
  }
  for (let bz = 44; bz <= 84; bz += 4) {
    sBox(g, 157, FLOOR2_Y + 1, bz, 158, FLOOR2_Y + 11, bz, P.timberDark, MAT_TIMBER);
  }
  sBox(g, 157, FLOOR2_Y + 11, 44, 159, FLOOR2_Y + 12, 84, P.timberLight, MAT_TIMBER);

  // 3. 2F Kiln-Drying Slatted Timber Racks (East side, inset >= 12 vox from jB=200) & Dispatch Desk (West side)
  for (const rz of [96, 114, 130]) {
    sBox(g, PLAN_B - 34, FLOOR2_Y + 1, rz - 4, PLAN_B - 12, FLOOR2_Y + 3, rz + 4, P.timberDark, MAT_TIMBER);
    sBox(g, PLAN_B - 32, FLOOR2_Y + 4, rz - 3, PLAN_B - 14, FLOOR2_Y + 12, rz + 3, P.lumberPale, MAT_TIMBER);
  }
  sBox(g, PLAN_A + 14, FLOOR2_Y + 1, 74, PLAN_A + 34, FLOOR2_Y + 11, 90, P.timberDark, MAT_TIMBER);
  sBox(g, PLAN_A + 13, FLOOR2_Y + 11, 73, PLAN_A + 35, FLOOR2_Y + 12, 91, P.timberLight, MAT_TIMBER);
  sBox(g, PLAN_A + 20, FLOOR2_Y + 13, 80, PLAN_A + 24, FLOOR2_Y + 16, 84, P.windowGlow, MAT_LAMP);
}

// =========================================================================
// Compact Separable Canonical Kinetic Submesh Grids (Zero Node-Name Materials)
// =========================================================================

function buildWaterwheelSubGrid(P) {
  const sw = WHEEL_X1 - WHEEL_X0 + 1; // 13
  const sd = WHEEL_R * 2 + 5; // 45
  const sg = new VoxelCraftGrid(sw, sd, sd, { voxelSizeMeters: VS });
  const cy = Math.floor(sd / 2); // 22
  const cz = Math.floor(sd / 2); // 22

  // Forged-iron hub axle + bronze hub collar
  sg.box(0, cy - 2, cz - 2, sw - 1, cy + 2, cz + 2, P.iron, MAT_FORGED);
  sg.box(2, cy - 3, cz - 3, sw - 3, cy + 3, cz + 3, P.bronze, MAT_BRASS);

  // Twin iron-shrouded oak rims
  for (let a = 0; a < 80; a += 1) {
    const ang = (a / 80) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * WHEEL_R);
    const pz = Math.round(cz + Math.cos(ang) * WHEEL_R);
    if (py >= 1 && py < sd - 1 && pz >= 1 && pz < sd - 1) {
      sg.set(0, py, pz, P.iron(0, py, pz), MAT_FORGED);
      sg.set(1, py, pz, P.timberDark(1, py, pz), MAT_TIMBER);
      sg.set(sw - 2, py, pz, P.timberDark(sw - 2, py, pz), MAT_TIMBER);
      sg.set(sw - 1, py, pz, P.iron(sw - 1, py, pz), MAT_FORGED);
    }
    const pyIn = Math.round(cy + Math.sin(ang) * (WHEEL_R - 3));
    const pzIn = Math.round(cz + Math.cos(ang) * (WHEEL_R - 3));
    if (pyIn >= 1 && pyIn < sd - 1 && pzIn >= 1 && pzIn < sd - 1) {
      sg.set(0, pyIn, pzIn, P.timberDark(0, pyIn, pzIn), MAT_TIMBER);
      sg.set(1, pyIn, pzIn, P.redPine(1, pyIn, pzIn), MAT_TIMBER);
      sg.set(sw - 2, pyIn, pzIn, P.redPine(sw - 2, pyIn, pzIn), MAT_TIMBER);
      sg.set(sw - 1, pyIn, pzIn, P.timberDark(sw - 1, pyIn, pzIn), MAT_TIMBER);
    }
  }
  // 12 broad oak waterwheel paddles
  for (let p = 0; p < 12; p += 1) {
    const ang = (p / 12) * Math.PI * 2;
    for (let r = WHEEL_R - 3; r <= WHEEL_R + 1; r += 1) {
      const py = Math.round(cy + Math.sin(ang) * r);
      const pz = Math.round(cz + Math.cos(ang) * r);
      if (py >= 0 && py < sd && pz >= 0 && pz < sd) {
        sg.box(1, py, pz, sw - 2, py, pz, P.timberLight, MAT_TIMBER);
      }
    }
  }
  // 8 radial oak spokes
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    for (let r = 3; r <= WHEEL_R - 2; r += 1) {
      const py = Math.round(cy + Math.sin(ang) * r);
      const pz = Math.round(cz + Math.cos(ang) * r);
      if (py >= 0 && py < sd && pz >= 0 && pz < sd) {
        sg.set(1, py, pz, P.timberDark(1, py, pz), MAT_TIMBER);
        sg.set(sw - 2, py, pz, P.timberDark(sw - 2, py, pz), MAT_TIMBER);
      }
    }
  }
  return sg;
}

function buildWinchDrumSubGrid(P) {
  // x = PLAN_MID-6..PLAN_MID+6 (13), y = WINCH_Y-3..WINCH_Y+3 (7), z = WINCH_Z-3..WINCH_Z+3 (7)
  const sg = new VoxelCraftGrid(13, 7, 7, { voxelSizeMeters: VS });
  sg.box(0, 2, 2, 12, 4, 4, P.iron, MAT_FORGED);
  sg.box(1, 0, 0, 11, 6, 6, P.bronze, MAT_BRASS);
  sg.box(2, 1, 1, 10, 5, 5, P.timberDark, MAT_TIMBER);
  sg.box(1, 0, 0, 2, 6, 6, P.bronze, MAT_BRASS);
  sg.box(10, 0, 0, 11, 6, 6, P.bronze, MAT_BRASS);
  return sg;
}

function buildFlywheelSubGrid(P) {
  // x = FLY_X-2..FLY_X+2 (5), y = FLY_Y-12..FLY_Y+12 (25), z = FLY_Z-12..FLY_Z+12 (25)
  const sg = new VoxelCraftGrid(5, 25, 25, { voxelSizeMeters: VS });
  const c = 12;
  sg.box(0, c - 2, c - 2, 4, c + 2, c + 2, P.iron, MAT_FORGED);
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const py = Math.round(c + Math.sin(ang) * 11);
    const pz = Math.round(c + Math.cos(ang) * 11);
    sg.box(1, py, pz, 3, py, pz, P.bronze, MAT_BRASS);
  }
  for (let s = 0; s < 6; s += 1) {
    const ang = (s / 6) * Math.PI * 2;
    for (let r = 2; r <= 10; r += 1) {
      const py = Math.round(c + Math.sin(ang) * r);
      const pz = Math.round(c + Math.cos(ang) * r);
      sg.box(2, py, pz, 2, py, pz, P.bronze, MAT_BRASS);
    }
  }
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.375,12.6875,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.8,0.125,0],"yaw":0,"sizeM":[1.2,3.5,3.75],"options":["stair_plan_primary_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":1.125,"points":[[0,0,1.2],[0,3.5,-1.2]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_sawmill_hall_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":0.125,"ceiling":3.5},{"roomId":"kiln_loft_and_dispatch_2f","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":3.625,"ceiling":3.125}],"connectors":[{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"heavy_sawmill_hall_1f","to":"kiln_loft_and_dispatch_2f"}],"targets":[{"id":"primary_focus","kind":"room","at":[0,0.125,0]},{"id":"kiln_loft_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"heavy_sawmill_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_sawmill_hall_1f","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3.2,"floorY":0.125,"ceiling":3.5},{"roomId":"heavy_sawmill_hall_1f_alcove","floorId":0,"floorY":0.125,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3.2},{"roomId":"kiln_loft_and_dispatch_2f","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":3.625,"ceiling":3.125}],"connectors":[{"id":"door_alt_heavy_sawmill_hall_1f_alcove","kind":"doorway","from":"heavy_sawmill_hall_1f","to":"heavy_sawmill_hall_1f_alcove","points":[[-0.516,0.125,0],[1.284,0.125,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"heavy_sawmill_hall_1f","to":"kiln_loft_and_dispatch_2f"}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0.125,0]},{"id":"heavy_sawmill_hall_1f_alcove_target","kind":"room","at":[2.3025,0.125,0]},{"id":"kiln_loft_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"heavy_sawmill_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeLumberPainters();
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndDryFlume(g, P);
  buildMainShellAndEastAnnex(g, P);
  buildBoilerChimneyWithHollowFlue(g, P);
  buildVerdigrisRoofAndMonitor(g, P, glassSpecs);
  buildFrontGantryAndPortals(g, P);
  buildWaterwheelBearingsAndSplashHood(g, P);
  buildFourFacadeRelief(g, P, glassSpecs, clothSpecs);
  buildInteriorMachineryAndStairs(g, P);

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

  const southWheelBuilt = buildKineticSubmesh(
    SOUTH_WHEEL_NODE,
    buildWaterwheelSubGrid(P),
    [WHEEL_X0, WHEEL_CY - WHEEL_R - 2, WHEEL_SOUTH_Z - WHEEL_R - 2],
    [(WHEEL_X0 + WHEEL_X1 + 1) * 0.5, WHEEL_CY + 0.5, WHEEL_SOUTH_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const northWheelBuilt = buildKineticSubmesh(
    NORTH_WHEEL_NODE,
    buildWaterwheelSubGrid(P),
    [WHEEL_X0, WHEEL_CY - WHEEL_R - 2, WHEEL_NORTH_Z - WHEEL_R - 2],
    [(WHEEL_X0 + WHEEL_X1 + 1) * 0.5, WHEEL_CY + 0.5, WHEEL_NORTH_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const winchBuilt = buildKineticSubmesh(
    WINCH_NODE,
    buildWinchDrumSubGrid(P),
    [PLAN_MID - 6, WINCH_Y - 3, WINCH_Z - 3],
    [PLAN_MID + 0.5, WINCH_Y + 0.5, WINCH_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const flywheelBuilt = buildKineticSubmesh(
    FLYWHEEL_NODE,
    buildFlywheelSubGrid(P),
    [FLY_X - 2, FLY_Y - 12, FLY_Z - 12],
    [FLY_X + 0.5, FLY_Y + 0.5, FLY_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: southWheelBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: northWheelBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: winchBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: flywheelBuilt.pivotWorld }),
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
    h.object3D.children.push(
      southWheelBuilt.node,
      northWheelBuilt.node,
      winchBuilt.node,
      flywheelBuilt.node,
    );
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
  h.fluidSources = fluidSources;
  h.hydroRotors = hydroRotors;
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
    handle.hydroRotors = hydroRotors;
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
  hydroRotors,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
