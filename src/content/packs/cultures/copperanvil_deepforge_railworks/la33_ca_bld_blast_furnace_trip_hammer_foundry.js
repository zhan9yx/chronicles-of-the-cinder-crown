/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/la33_ca_bld_blast_furnace_trip_hammer_foundry.js
 * Unified Single Gold Version (Batch L2-Arch #41) — Copperanvil Deepforge Railworks Landmark:
 * `c4_ca_bld_blast_furnace_trip_hammer_foundry` (鼓风高炉水力落锤锻造厂 / Copperanvil Waterwheel Trip-Hammer Blast Foundry).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `tile`,
 *   `timber`, `endgrain`, `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`) across dark basalt courses,
 *   firebrick refractory lining (`tile`), verdigris-patina slate monitor gable roof, copper
 *   seismic bands, hot-blast return manifolds, and riveted iron compression hoops.
 * - Slope-ready dark-basalt foundation skirt (`GRADE = 20`, `ORIGIN_Y = -1.25m`), single-shift
 *   `handle.bounds` guard, and proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling.
 * - Two 100% dry-carved closed-shell stone vessels (SE quenching trough & West millrace flume,
 *   zero baked water voxels, registered in `fluidContainers` + `interiorMeta.waterBasins`).
 * - Rear battered iron-hooped blast furnace stack with molten-slag tapping hearth and continuous
 *   unobstructed `6x6` vertical hollow flue through the flared iron spark-arrestor crown (`+10.375m`).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0` on all armored forge windows & raised
 *   monitor clerestory), zero floating/shifted/dropped cloth (`clothParts` RGB <= `0xf0`,
 *   `1x1x1` brass pin voxels at `t = -0.4, 0, +0.4` on crossbars projected to `d = +5` outside
 *   `steppedPier`, `0.00 vox` pin gap).
 * - Two separable canonical-material kinetic submeshes (`foundry_millrace_waterwheel` rotating
 *   without `amplitude`, `foundry_trip_hammer_arm` oscillating over the master copper anvil).
 * - Reconciled 7-socket set with strict `AtomicSpec` socket-to-port `part` symmetry,
 *   `storageProfile.slots === 12`, `roomKit`, and frozen 10-field `frontageSpec` on all 5 sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ca_bld_blast_furnace_trip_hammer_foundry';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m dark-basalt industrial foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const DIM_X = 216;
const DIM_Y = 200;
const DIM_Z = 196;

// Occupied envelope X = 16..188 (173 vox = 10.8125m, cx = 102.5), Z = 9..184 (176 vox = 11.0m, cz = 97.0)
const REF_CX = 102.5;
const REF_CZ = 97.0;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => r4((gx - REF_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - REF_CZ) * VS);

// Main two-story basalt forging hall bounds
const A = 44;
const B = 178;
const C = 44;
const D = 150;
const WALL_T = 5;
const MID_X = 111;
const MID_Z = 97;

const FLOOR1_Y = 24; // +0.25m basalt forging hall floor
const FLOOR2_Y = 74; // +3.375m 2F overhead crane & charging catwalk
const PLATE_Y = 118; // +6.125m main eaves plate
const RIDGE_Y = 154; // +8.375m verdigris-slate roof ridge

// Rear towering iron-hooped blast furnace & continuous vertical flue (6x6 clear shaft)
const FURNACE_CX = MID_X;
const FURNACE_CZ = 28;
const FLUE_TOP_Y = 186; // +10.375m flared iron spark-arrestor crown

// West octagonal iron-bound waterwheel center (separable kinetic submesh)
const WHEEL_NODE = 'foundry_millrace_waterwheel';
const HAMMER_NODE = 'foundry_trip_hammer_arm';
const WHEEL_X = 28;
const WHEEL_CY = 48;
const WHEEL_CZ = 96;
const HAMMER_PIVOT_X = A + 31; // 75
const HAMMER_PIVOT_Y = FLOOR1_Y + 23; // 47
const HAMMER_PIVOT_Z = WHEEL_CZ; // 96

// Primary Dry-Carved Basalt & Forged-Iron Quenching Trough (STRICTLY ZERO BAKED WATER VOXELS)
const QUENCH_BASIN = Object.freeze({
  x0: 140,
  x1: 166,
  z0: 106,
  z1: 124,
  floorY: 21, // +0.0625m dry basalt trough floor
  rimY: 31, // +0.6875m iron-rimmed stone curb
});

// Secondary West Dry-Carved Millrace Raceway Channel under Waterwheel (STRICTLY ZERO BAKED WATER VOXELS)
const MILLRACE_BASIN = Object.freeze({
  x0: 18,
  x1: 38,
  z0: 54,
  z1: 136,
  floorY: 16, // -0.25m recessed dry stone millrace floor
  rimY: 25, // +0.3125m basalt raceway coping
});

// Canonical semantic material keys (0 matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  basaltDeep: 0x252d38,
  basaltMid: 0x3b4757,
  basaltUpper: 0x4f5d70,
  firebrick: 0x6e4a3d,
  ironDark: 0x262a30,
  steelBright: 0x9aaaba,
  copperRed: 0xb8581a,
  copperBright: 0xd97a2b,
  brassTrim: 0xd49b32,
  oakDark: 0x4d321d,
  oakWarm: 0x704a2c,
  verdigrisDark: 0x164a46,
  verdigrisMid: 0x206862,
  guildCrimson: 0x8a2c24, // RGB <= 0xf0
  guildOchre: 0xb88636, // RGB <= 0xf0
  forgeAmber: 0xffa638,
  moltenSlag: 0xff6a1a,
});

const quenchBasinDescriptor = Object.freeze({
  id: 'copperanvil_foundry_quenching_trough',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(QUENCH_BASIN.x0 + 2),
    maxX: toLocalX(QUENCH_BASIN.x1 - 2),
    minZ: toLocalZ(QUENCH_BASIN.z0 + 2),
    maxZ: toLocalZ(QUENCH_BASIN.z1 - 2),
  }),
  minX: toLocalX(QUENCH_BASIN.x0 + 2),
  maxX: toLocalX(QUENCH_BASIN.x1 - 2),
  minZ: toLocalZ(QUENCH_BASIN.z0 + 2),
  maxZ: toLocalZ(QUENCH_BASIN.z1 - 2),
  floorY: toLocalY(QUENCH_BASIN.floorY),
  rimY: toLocalY(QUENCH_BASIN.rimY),
  waterLevelY: toLocalY(QUENCH_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(QUENCH_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(QUENCH_BASIN.x0 + 2),
    y: toLocalY(QUENCH_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(QUENCH_BASIN.x1 - 2),
    y: toLocalY(QUENCH_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
  }),
});

const millraceBasinDescriptor = Object.freeze({
  id: 'copperanvil_west_waterwheel_millrace',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(MILLRACE_BASIN.x0 + 2),
    maxX: toLocalX(MILLRACE_BASIN.x1 - 2),
    minZ: toLocalZ(MILLRACE_BASIN.z0 + 2),
    maxZ: toLocalZ(MILLRACE_BASIN.z1 - 2),
  }),
  minX: toLocalX(MILLRACE_BASIN.x0 + 2),
  maxX: toLocalX(MILLRACE_BASIN.x1 - 2),
  minZ: toLocalZ(MILLRACE_BASIN.z0 + 2),
  maxZ: toLocalZ(MILLRACE_BASIN.z1 - 2),
  floorY: toLocalY(MILLRACE_BASIN.floorY),
  rimY: toLocalY(MILLRACE_BASIN.rimY),
  waterLevelY: toLocalY(MILLRACE_BASIN.rimY - 3),
  suggestedWaterSurfaceY: toLocalY(MILLRACE_BASIN.rimY - 3),
  inlet: Object.freeze({
    x: toLocalX(WHEEL_X),
    y: toLocalY(MILLRACE_BASIN.floorY + 3),
    z: toLocalZ(MILLRACE_BASIN.z0 + 2),
  }),
  outlet: Object.freeze({
    x: toLocalX(WHEEL_X),
    y: toLocalY(MILLRACE_BASIN.floorY + 1),
    z: toLocalZ(MILLRACE_BASIN.z1 - 2),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c4_ca_bld_blast_furnace_trip_hammer_foundry_basin',
    kind: 'foundry_quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: toLocalY(QUENCH_BASIN.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c4_ca_bld_blast_furnace_trip_hammer_foundry_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((QUENCH_BASIN.x0 + QUENCH_BASIN.x1) * 0.5),
          y: toLocalY(QUENCH_BASIN.rimY),
          z: toLocalZ((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'copperanvil_foundry_quenching_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(QUENCH_BASIN.x0 + 2),
          y: toLocalY(QUENCH_BASIN.rimY),
          z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'copperanvil_foundry_quenching_outlet',
        kind: 'outlet',
        localPos: Object.freeze({
          x: toLocalX(QUENCH_BASIN.x1 - 2),
          y: toLocalY(QUENCH_BASIN.floorY + 1),
          z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'copperanvil_west_waterwheel_millrace',
    kind: 'waterwheel_millrace_channel',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1650,
    spillRimY: toLocalY(MILLRACE_BASIN.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'copperanvil_west_millrace_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX(WHEEL_X),
          y: toLocalY(MILLRACE_BASIN.rimY),
          z: toLocalZ(WHEEL_CZ),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: 'copperanvil_west_millrace_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(WHEEL_X),
          y: toLocalY(MILLRACE_BASIN.floorY + 3),
          z: toLocalZ(MILLRACE_BASIN.z0 + 2),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'copperanvil_west_millrace_outlet',
        kind: 'outlet',
        localPos: Object.freeze({
          x: toLocalX(WHEEL_X),
          y: toLocalY(MILLRACE_BASIN.floorY + 1),
          z: toLocalZ(MILLRACE_BASIN.z1 - 2),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

const hearthFlueDescriptor = Object.freeze({
  id: 'copperanvil_blast_furnace_main_hearth',
  room: 'forging_hall_1f',
  hearthPos: Object.freeze([toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 6), toLocalZ(FURNACE_CZ + 10)]),
  flueAxis: 'vertical',
  flueClearWidthM: r4(6 * VS),
  flueStartY: toLocalY(FLOOR1_Y + 12),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(WHEEL_X + 0.5), toLocalY(WHEEL_CY + 0.5), toLocalZ(WHEEL_CZ + 0.5)]),
    speed: 0.45,
  }),
  Object.freeze({
    node: HAMMER_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(HAMMER_PIVOT_X + 0.5), toLocalY(HAMMER_PIVOT_Y + 0.5), toLocalZ(HAMMER_PIVOT_Z + 0.5)]),
    amplitude: 0.18,
    speed: 1.35,
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      ...(opts.exitYaw !== undefined ? { yaw: opts.exitYaw } : {}),
    }),
  };
  if (opts.kind) rec.kind = opts.kind;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PORTAL_X = toLocalX(MID_X);
const PORTAL_Z = toLocalZ(D);

export const interactionSockets = Object.freeze([
  makeSocket('sock_main_threshold_door', [PORTAL_X, toLocalY(FLOOR1_Y), toLocalZ(D + 22)], [PORTAL_X, toLocalY(FLOOR1_Y), PORTAL_Z], [PORTAL_X, toLocalY(FLOOR1_Y), toLocalZ(D + 22)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toLocalX(90), toLocalY(FLOOR1_Y), toLocalZ(WHEEL_CZ + 16)], [toLocalX(90), toLocalY(FLOOR1_Y), toLocalZ(WHEEL_CZ + 6)], [toLocalX(90), toLocalY(FLOOR1_Y), toLocalZ(WHEEL_CZ + 16)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toLocalX(B - 19), toLocalY(FLOOR1_Y), toLocalZ(D + 22)], [toLocalX(B - 19), toLocalY(FLOOR1_Y), toLocalZ(D + 12)], [toLocalX(B - 19), toLocalY(FLOOR1_Y), toLocalZ(D + 22)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 14), toLocalZ(C + 16)], [toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 14), toLocalZ(C + 4)], [toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 14), toLocalZ(C + 16)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toLocalX(153), toLocalY(QUENCH_BASIN.rimY), toLocalZ(134)], [toLocalX(153), toLocalY(QUENCH_BASIN.rimY), toLocalZ(115)], [toLocalX(153), toLocalY(QUENCH_BASIN.rimY), toLocalZ(134)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  category: 'trip_hammer_blast_foundry',
  storageProfile: Object.freeze({
    kind: 'foundry_ingot_rack',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([PORTAL_X, toLocalY(FLOOR1_Y), PORTAL_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toLocalX(90), toLocalY(FLOOR1_Y), toLocalZ(WHEEL_CZ + 6)]), domain: 'smithing' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toLocalX(B - 19), toLocalY(FLOOR1_Y), toLocalZ(D + 12)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 14), toLocalZ(C + 4)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toLocalX(153), toLocalY(QUENCH_BASIN.rimY), toLocalZ(115)]) }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 2,
  floors: 2,
  style: 'copperanvil_deepforge_blast_furnace_foundry',
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.8125,
  depthM: 11.0,
  storeyHeightsM: Object.freeze([r3((FLOOR2_Y - FLOOR1_Y) * VS), r3((PLATE_Y - FLOOR2_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ore_cart_rail_portal_and_guild_anvil_pylon_facade',
      planeCoordM: 5.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'basalt_bastion_pier_and_copper_seismic_band',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'iron_hooped_blast_furnace_tower_and_tuyere_facade',
      planeCoordM: -5.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.8125,
      flushFace: false,
      cornerType: 'basalt_bastion_pier_and_copper_seismic_band',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_millrace_flume_and_ironwood_waterwheel_elevation',
      planeCoordM: -5.4063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'basalt_bastion_pier_and_copper_seismic_band',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_hot_blast_copper_manifold_and_vessel_elevation',
      planeCoordM: 5.4063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'basalt_bastion_pier_and_copper_seismic_band',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_ore_cart_portal',
      at: Object.freeze([PORTAL_X, toLocalY(FLOOR1_Y), PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(44 * VS),
      thresholdY: toLocalY(FLOOR1_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_copperanvil_trip_hammer_foundry',
      minX: -5.4063,
      maxX: 5.4063,
      minZ: -5.5,
      maxZ: 5.5,
      baseY: ORIGIN_Y,
      topY: toLocalY(FLOOR1_Y),
      profile: 'deepforge_basalt_industrial_caisson_and_millrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'lower_basalt_forging_hall_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_basalt_crane_gallery_masonry',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_copperanvil_basalt_upper',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([3.375, 6.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portal_pylon_lantern_west',
      kind: 'forged_iron_blast_pylon_lantern',
      at: Object.freeze([toLocalX(MID_X - 21), toLocalY(FLOOR1_Y + 38), toLocalZ(D + 11)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_portal_pylon_lantern_east',
      kind: 'forged_iron_blast_pylon_lantern',
      at: Object.freeze([toLocalX(MID_X + 20), toLocalY(FLOOR1_Y + 38), toLocalZ(D + 11)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_east_hot_blast_manifold',
      kind: 'riveted_copper_hot_blast_header',
      at: Object.freeze([toLocalX(B + 4), toLocalY(FLOOR2_Y + 4), toLocalZ(MID_Z)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 3.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 4031,
  name: '鼓风高炉水力落锤锻造厂',
  nameEn: 'Copperanvil Waterwheel Trip-Hammer Blast Foundry',
  lore: '铜砧深炉轨工兴筑的玄武岩与铆接红铜重型锻造总坊，南面窄轨矿车斜坡直入拱门，西侧干雕引水石渠驱动可旋转八角铁木水轮与室中水力落锤，北翼高耸铁箍鼓风高炉贯通六格空心竖直烟道，屋顶覆立缝铜绿石板与高位采光排热天窗。',
  culture: 'copperanvil_deepforge_railworks',
  polityId: 'commonwealth_copperanvil',
  category: 'building',
  archetype: 'trip_hammer_foundry',
  buildingRole: 'trip_hammer_foundry',
  massingTopology: 'T_junction',
  stories: 2,
  floors: 2,
  doorClearWidthM: r4(36 * VS),
  doorClearHeightM: r4(44 * VS),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FLUE_TOP_Y,
  span: Object.freeze([173, 189, 176]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: quenchBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  fluidContainers,
  frontageSpec,
  palette: PAL,
  tags: Object.freeze(['cultures', 'copperanvil_deepforge_railworks', 'building', 'foundry', 'blast_furnace']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: spec.polityId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  entry: Object.freeze({
    side: 'front',
    centerX: PORTAL_X,
    thresholdZ: PORTAL_Z,
    clearWidthM: r4(36 * VS),
    clearHeightM: r4(44 * VS),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Trip-Hammer Forging Hall and Blast-Furnace Tap Floor',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Overhead Crane Catwalk and Ore-Charging Gallery',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2_Y - FLOOR1_Y) * VS),
    r4((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(122),
      maxX: toLocalX(170),
      minZ: toLocalZ(C + 12),
      maxZ: toLocalZ(C + 23),
    }),
  ]),
  waterBasins: Object.freeze([quenchBasinDescriptor, millraceBasinDescriptor]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    forgingMachinery: Object.freeze([
      Object.freeze({
        id: 'waterwheel_cam_trip_hammer',
        level: 1,
        position: Object.freeze([toLocalX(HAMMER_PIVOT_X), toLocalY(HAMMER_PIVOT_Y), toLocalZ(WHEEL_CZ)]),
      }),
      Object.freeze({
        id: 'giant_red_copper_master_anvil',
        level: 1,
        position: Object.freeze([toLocalX(90), toLocalY(FLOOR1_Y + 6), toLocalZ(WHEEL_CZ)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Orthogonal Face-Tangent Surface Craft Painters
 * ========================================================================== */

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const basaltDeepXY = orthoPaint('ashlar', PAL.basaltDeep, 'xy', 16, 8);
  const basaltDeepZY = orthoPaint('ashlar', PAL.basaltDeep, 'zy', 16, 8);
  const basaltDeepXZ = orthoPaint('ashlar', PAL.basaltDeep, 'xz', 8, 8);
  const basaltMidXY = orthoPaint('ashlar', PAL.basaltMid, 'xy', 16, 8);
  const basaltMidZY = orthoPaint('ashlar', PAL.basaltMid, 'zy', 16, 8);
  const basaltMidXZ = orthoPaint('ashlar', PAL.basaltMid, 'xz', 8, 8);
  const basaltUpXY = orthoPaint('ashlar', PAL.basaltUpper, 'xy', 16, 8);
  const basaltUpZY = orthoPaint('ashlar', PAL.basaltUpper, 'zy', 16, 8);
  const firebrickXY = orthoPaint('ashlar', PAL.firebrick, 'xy', 8, 4);
  const verdigrisA = orthoPaint('tile', PAL.verdigrisDark, 'xz', 6, 14);
  const verdigrisB = orthoPaint('tile', PAL.verdigrisMid, 'xz', 6, 14);
  const oakDarkXY = orthoPaint('timber', PAL.oakDark, 'xy', 8, 4);
  const oakWarmXZ = orthoPaint('timber', PAL.oakWarm, 'xz', 12, 4);
  const copperXY = orthoPaint('metal', PAL.copperRed, 'xy', 4, 4);

  return {
    basaltDeepXY,
    basaltDeepZY,
    basaltDeepXZ,
    basaltMidXY: (x, y, z) => (y < FLOOR1_Y + 8 ? shadeColorHex(basaltMidXY(x, y, z), 0.84) : basaltMidXY(x, y, z)),
    basaltMidZY: (x, y, z) => (y < FLOOR1_Y + 8 ? shadeColorHex(basaltMidZY(x, y, z), 0.84) : basaltMidZY(x, y, z)),
    basaltMidXZ,
    basaltUpXY,
    basaltUpZY,
    firebrickXY,
    verdigrisRoof: (x, y, z) => ((Math.floor(y / 4) & 1) === 0 ? verdigrisA(x, y, z) : verdigrisB(x, y, z)),
    oakDarkXY,
    oakWarmXZ,
    copperXY,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

// Zero-occlusion armored industrial forge window (surround FIRST -> clearBox d=-8..+2 -> iron bars d=-1..0 -> glass d=-3.0)
function buildArmoredForgeWindow(g, face, plane, uCenter, y0, y1, halfW, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Iron sill, jambs & riveted copper hood FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 2, PAL.ironDark, MAT_IRON);
  stamp(u0 - 2, y1 + 1, -2, u1 + 2, y1 + 3, 2, PAL.copperRed, MAT_BRASS);
  stamp(u0 - 2, y0, -2, u0 - 1, y1, 1, PAL.ironDark, MAT_IRON);
  stamp(u1 + 1, y0, -2, u1 + 2, y1, 1, PAL.ironDark, MAT_IRON);

  // 2. Deep unobstructed clearBox strictly AFTER surround
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior vertical iron security bars at d = -1..0
  for (let bu = u0 + 2; bu <= u1 - 2; bu += 3) {
    stamp(bu, y0, -1, bu, y1, 0, PAL.ironDark, MAT_IRON);
  }

  // 4. Warm forge-amber glass strictly inside open air cavity (asymmetric +0.5 center offset)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xf4a846,
    opacity: 0.42,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, banWVox) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Brackets strictly at v = rodY..rodY + 1 (zero downward overhang into rodY - 1)
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, PAL.ironDark, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.ironDark, MAT_IRON);
  // Iron crossbar at d = outD..outD + 1
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.ironDark, MAT_IRON);
  // 1x1x1 contrasting brass pin voxels strictly at (cu, rodY, outD + 1) -> 0.00 vox pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * banWVox);
    wf(cu, rodY, outD + 1, cu, rodY, outD + 1, PAL.brassTrim, MAT_BRASS);
  }
}

/* ============================================================================
 * Stage 1: Basalt Plinth, Ore-Cart Rail Ramp, Dry Millrace & Quenching Trough
 * ========================================================================== */

function buildPlinthRailsMillraceAndQuench(g, P) {
  // 1. Heavy submerged dark-basalt foundation skirt (y = 0..23)
  fillBox(g, A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 6, P.basaltMidXY, MAT_STONE);
  fillBox(g, FURNACE_CX - 28, 0, 12, FURNACE_CX + 28, FLOOR1_Y - 1, C - 1, P.basaltMidXY, MAT_STONE);

  // West dry-carved millrace channel foundation (x = 16..A-1, z = 52..138)
  fillBox(g, 16, 0, 52, A - 1, MILLRACE_BASIN.rimY, 138, P.basaltMidZY, MAT_STONE);
  clearBox(g, MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.rimY + 4, MILLRACE_BASIN.z1);
  fillBox(g, MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.floorY, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.floorY, MILLRACE_BASIN.z1, P.basaltDeepXZ, MAT_STONE);
  // Iron sluice-gate frame at North millrace inlet
  fillBox(g, MILLRACE_BASIN.x0 + 1, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.rimY + 16, MILLRACE_BASIN.z0 + 2, PAL.ironDark, MAT_IRON);
  fillBox(g, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 1, MILLRACE_BASIN.rimY + 16, MILLRACE_BASIN.z0 + 2, PAL.ironDark, MAT_IRON);
  fillBox(g, MILLRACE_BASIN.x0 + 1, MILLRACE_BASIN.rimY + 14, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 1, MILLRACE_BASIN.rimY + 17, MILLRACE_BASIN.z0 + 2, PAL.copperRed, MAT_BRASS);

  // 2. Exterior Narrow-Gauge Ore-Cart Rail Ramp (South +Z, z = D+1..184)
  fillBox(g, MID_X - 20, 0, D + 1, MID_X + 20, FLOOR1_Y - 1, 184, P.basaltMidXY, MAT_STONE);
  fillBox(g, MID_X - 18, FLOOR1_Y - 1, D + 1, MID_X + 18, FLOOR1_Y, 182, P.basaltMidXZ, MAT_ASHLAR);
  for (let rz = C + 28; rz <= 182; rz += 6) {
    fillBox(g, MID_X - 11, FLOOR1_Y, rz, MID_X + 11, FLOOR1_Y, rz + 2, P.oakDarkXY, MAT_TIMBER);
  }
  fillBox(g, MID_X - 8, FLOOR1_Y + 1, C + 28, MID_X - 7, FLOOR1_Y + 1, 183, PAL.steelBright, MAT_METAL);
  fillBox(g, MID_X + 7, FLOOR1_Y + 1, C + 28, MID_X + 8, FLOOR1_Y + 1, 183, PAL.steelBright, MAT_METAL);

  // Main 1F basalt forging floor
  fillBox(g, A + 2, FLOOR1_Y - 2, C + 2, B - 2, FLOOR1_Y, D - 2, P.basaltDeepXZ, MAT_STONE);

  // 3. Southeast Dry-Carved Closed-Shell Basalt & Forged-Iron Quenching Trough (0 baked water voxels!)
  fillBox(g, QUENCH_BASIN.x0, QUENCH_BASIN.floorY - 2, QUENCH_BASIN.z0, QUENCH_BASIN.x1, QUENCH_BASIN.rimY, QUENCH_BASIN.z1, P.basaltMidXY, MAT_ASHLAR);
  fillBox(g, QUENCH_BASIN.x0, QUENCH_BASIN.rimY, QUENCH_BASIN.z0, QUENCH_BASIN.x1, QUENCH_BASIN.rimY + 1, QUENCH_BASIN.z1, PAL.ironDark, MAT_IRON);
  clearBox(g, QUENCH_BASIN.x0 + 2, QUENCH_BASIN.floorY + 1, QUENCH_BASIN.z0 + 2, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.rimY + 4, QUENCH_BASIN.z1 - 2);
  fillBox(g, QUENCH_BASIN.x0 + 2, QUENCH_BASIN.floorY, QUENCH_BASIN.z0 + 2, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.floorY, QUENCH_BASIN.z1 - 2, P.basaltDeepXZ, MAT_STONE);
  const midQZ = Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2);
  fillBox(g, QUENCH_BASIN.x0 - 1, QUENCH_BASIN.rimY + 1, midQZ - 1, QUENCH_BASIN.x0 + 3, QUENCH_BASIN.rimY + 2, midQZ + 1, PAL.copperRed, MAT_BRASS);
  fillBox(g, QUENCH_BASIN.x1 - 3, QUENCH_BASIN.floorY, midQZ - 1, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.floorY, midQZ + 1, PAL.ironDark, MAT_IRON);
}

/* ============================================================================
 * Stage 2: Heavy Basalt Arched Foundry Walls, Armored Windows, Manifolds & Banners
 * ========================================================================== */

function buildFoundryWallsAndManifolds(g, P, glassSpecs, clothSpecs) {
  // 1. Main Two-Story Hollow Basalt Forging Hall (orthogonal xy/zy skins, 5 vox thick)
  fillBox(g, A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + WALL_T - 1, P.basaltMidXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1_Y + 1, D - WALL_T + 1, B, FLOOR2_Y, D, P.basaltMidXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1_Y + 1, C, A + WALL_T - 1, FLOOR2_Y, D, P.basaltMidZY, MAT_ASHLAR);
  fillBox(g, B - WALL_T + 1, FLOOR1_Y + 1, C, B, FLOOR2_Y, D, P.basaltMidZY, MAT_ASHLAR);

  fillBox(g, A, FLOOR2_Y + 1, C, B, PLATE_Y, C + WALL_T - 1, P.basaltUpXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR2_Y + 1, D - WALL_T + 1, B, PLATE_Y, D, P.basaltUpXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR2_Y + 1, C, A + WALL_T - 1, PLATE_Y, D, P.basaltUpZY, MAT_ASHLAR);
  fillBox(g, B - WALL_T + 1, FLOOR2_Y + 1, C, B, PLATE_Y, D, P.basaltUpZY, MAT_ASHLAR);

  // Heavy riveted copper seismic bands & iron eaves girders around all 4 facades
  for (const bandY of [FLOOR1_Y + 8, FLOOR2_Y - 1, PLATE_Y - 3]) {
    const isCopper = bandY === FLOOR2_Y - 1;
    const col = isCopper ? PAL.copperRed : PAL.ironDark;
    const mat = isCopper ? MAT_BRASS : MAT_IRON;
    fillBox(g, A - 2, bandY, C - 2, B + 2, bandY + 2, C, col, mat);
    fillBox(g, A - 2, bandY, D, B + 2, bandY + 2, D + 2, col, mat);
    fillBox(g, A - 2, bandY, C - 2, A, bandY + 2, D + 2, col, mat);
    fillBox(g, B, bandY, C - 2, B + 2, bandY + 2, D + 2, col, mat);
  }

  // Heavy stepped basalt piers via semanticWallFrame + steppedPier on all 4 facades
  const frontW = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearW = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const px of [A + 3, A + 40, B - 40, B - 3]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 3, stone: P.basaltMidXY, trim: P.basaltDeepXY });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 3, stone: P.basaltMidXY, trim: P.basaltDeepXY });
  }
  for (const pz of [C + 4, MID_Z - 24, MID_Z + 24, D - 4]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: P.basaltMidZY, trim: P.basaltDeepZY });
    steppedPier(rightW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: P.basaltMidZY, trim: P.basaltDeepZY });
  }

  // 2. Front (+Z) Industrial Arched Ore-Cart Portal (36 cells = 2.25m clear width x 44 cells tall)
  clearBox(g, MID_X - 18, FLOOR1_Y + 1, D - 6, MID_X + 18, FLOOR1_Y + 38, D + 5);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(6, 18 - dy * 2);
    clearBox(g, MID_X - span, FLOOR1_Y + 38 + dy, D - 6, MID_X + span, FLOOR1_Y + 38 + dy, D + 5);
  }
  archRing(frontW, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 18,
    thickness: 3,
    depth: 3,
    stone: P.basaltUpXY,
    joint: PAL.ironDark,
    key: PAL.brassTrim,
  });
  // Re-clear arched portal opening cleanly
  clearBox(g, MID_X - 18, FLOOR1_Y + 1, D - 6, MID_X + 18, FLOOR1_Y + 38, D + 5);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(6, 18 - dy * 2);
    clearBox(g, MID_X - span, FLOOR1_Y + 38 + dy, D - 6, MID_X + span, FLOOR1_Y + 38 + dy, D + 5);
  }
  // Projecting iron-riveted portal pylon piers & copper guild anvil crest above arch
  for (const px of [MID_X - 23, MID_X + 18]) {
    fillBox(g, px, FLOOR1_Y + 1, D + 1, px + 5, FLOOR2_Y + 4, D + 9, P.basaltDeepXY, MAT_STONE);
    fillBox(g, px + 1, FLOOR1_Y + 34, D + 9, px + 4, FLOOR1_Y + 42, D + 12, PAL.ironDark, MAT_IRON);
    fillBox(g, px + 2, FLOOR1_Y + 36, D + 10, px + 3, FLOOR1_Y + 40, D + 11, PAL.forgeAmber, MAT_LAMP);
  }
  fillBox(g, MID_X - 24, FLOOR2_Y + 4, D + 1, MID_X + 24, FLOOR2_Y + 8, D + 10, P.copperXY, MAT_BRASS);
  // Stylized Red-Copper Anvil Relief Crest over portal lintel
  fillBox(g, MID_X - 10, FLOOR2_Y + 9, D + 3, MID_X + 10, FLOOR2_Y + 11, D + 6, PAL.copperBright, MAT_BRASS);
  fillBox(g, MID_X - 5, FLOOR2_Y + 12, D + 3, MID_X + 5, FLOOR2_Y + 15, D + 6, PAL.copperRed, MAT_BRASS);
  fillBox(g, MID_X - 13, FLOOR2_Y + 16, D + 2, MID_X + 13, FLOOR2_Y + 19, D + 6, PAL.brassTrim, MAT_BRASS);

  // Asymmetric Front Industrial Features: West Copper Steam-Condenser Standpipe vs East Steel Ingot Dock
  fillBox(g, A + 10, FLOOR1_Y + 1, D + 1, A + 16, FLOOR2_Y + 20, D + 7, P.copperXY, MAT_BRASS);
  fillBox(g, A + 9, FLOOR2_Y + 21, D + 1, A + 17, FLOOR2_Y + 24, D + 8, PAL.brassTrim, MAT_BRASS);
  fillBox(g, B - 28, FLOOR1_Y + 1, D + 1, B - 10, FLOOR1_Y + 9, D + 12, P.basaltDeepXY, MAT_STONE);
  fillBox(g, B - 26, FLOOR1_Y + 10, D + 3, B - 12, FLOOR1_Y + 12, D + 10, PAL.steelBright, MAT_METAL);

  // 3. East (+X) External Hot-Blast Copper Return Manifolds & Corner Pressure Vessels (strictly clear of windows!)
  fillBox(g, B + 1, FLOOR1_Y + 6, C + 10, B + 6, FLOOR1_Y + 11, D - 10, P.copperXY, MAT_BRASS);
  fillBox(g, B + 1, FLOOR2_Y + 1, C + 10, B + 6, FLOOR2_Y + 6, D - 10, P.copperXY, MAT_BRASS);
  for (const vz of [C + 10, D - 10]) {
    fillBox(g, B + 1, FLOOR1_Y + 1, vz - 4, B + 9, PLATE_Y - 12, vz + 4, PAL.ironDark, MAT_IRON);
    fillBox(g, B + 1, FLOOR2_Y - 4, vz - 5, B + 10, FLOOR2_Y, vz + 5, PAL.brassTrim, MAT_BRASS);
  }

  // 4. Armored Forging Hall Windows across all 4 facades (strictly clear of pipes, stairs & chimney!)
  for (const wx of [A + 22, B - 22]) {
    buildArmoredForgeWindow(g, 'front', D, wx, FLOOR1_Y + 15, FLOOR1_Y + 34, 5, glassSpecs);
    buildArmoredForgeWindow(g, 'front', D, wx, FLOOR2_Y + 10, FLOOR2_Y + 32, 5, glassSpecs);
    buildArmoredForgeWindow(g, 'rear', C, wx, FLOOR1_Y + 15, FLOOR1_Y + 34, 5, glassSpecs);
    buildArmoredForgeWindow(g, 'rear', C, wx, FLOOR2_Y + 10, FLOOR2_Y + 32, 5, glassSpecs);
  }
  buildArmoredForgeWindow(g, 'front', D, MID_X, FLOOR2_Y + 23, PLATE_Y - 8, 5, glassSpecs);
  for (const wz of [C + 28, D - 28]) {
    buildArmoredForgeWindow(g, 'left', A, wz, FLOOR2_Y + 10, FLOOR2_Y + 32, 5, glassSpecs);
    buildArmoredForgeWindow(g, 'right', B, wz, FLOOR2_Y + 10, FLOOR2_Y + 32, 5, glassSpecs);
  }
  buildArmoredForgeWindow(g, 'right', B, MID_Z, FLOOR1_Y + 15, FLOOR1_Y + 34, 5, glassSpecs);

  // 5. Four Solid-Backed Copperanvil Guild Forge Banners on stepped piers (`d = +5`, RGB <= 0xf0, 0.00 pin gap)
  const banWVox = 8; // 0.50m
  const banHVox = 22; // 1.375m
  const banW = r4(banWVox * VS);
  const banH = r4(banHVox * VS);
  const banRodY = PLATE_Y - 10; // 108 -> bottom at y = 86 (strictly above copper belt at 73..75 & portal lintel!)
  const outD = 4; // clears steppedPier (d = +4)
  for (const [bId, face, plane, uC, tint, phase] of [
    ['south_west_guild_banner', 'front', D, A + 40, PAL.guildCrimson, 0.25],
    ['south_east_guild_banner', 'front', D, B - 40, PAL.guildCrimson, 1.55],
    ['north_west_guild_banner', 'rear', C, A + 40, PAL.guildOchre, 2.85],
    ['north_east_guild_banner', 'rear', C, B - 40, PAL.guildOchre, 4.15],
  ]) {
    const sign = face === 'rear' ? -1 : 1;
    addBannerMount(g, face, plane, uC, banRodY, 4, outD, banWVox);
    clothSpecs.push({
      id: bId,
      pos: [uC + 0.5, banRodY - banHVox * 0.5, plane + 0.5 + sign * (outD + 1.5)],
      rotation: [0, face === 'rear' ? Math.PI : 0, 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.045,
      phase,
    });
  }
}

/* ============================================================================
 * Stage 3: Blast Furnace Stack, Anvil, Verdigris Monitor Roof & Catwalk
 * ========================================================================== */

function buildFurnaceAnvilRoofAndCatwalk(g, P, glassSpecs) {
  // 1. Rear Towering Iron-Hooped Blast Furnace & TRUE Unobstructed 6x6 Vertical Flue (y = 24..186)
  for (let y = FLOOR1_Y + 1; y <= FLUE_TOP_Y; y += 1) {
    const t = (y - FLOOR1_Y) / (FLUE_TOP_Y - FLOOR1_Y);
    const half = Math.max(8, Math.round(18 - t * 9));
    fillBox(g, FURNACE_CX - half, y, FURNACE_CZ - half, FURNACE_CX + half, y, FURNACE_CZ + half, P.basaltMidXY, MAT_STONE);
    if ((y - FLOOR1_Y) % 16 === 0 || (y - FLOOR1_Y) % 16 === 1) {
      fillBox(g, FURNACE_CX - half - 1, y, FURNACE_CZ - half - 1, FURNACE_CX + half + 1, y, FURNACE_CZ + half + 1, PAL.ironDark, MAT_IRON);
    }
  }
  // Copper hot-blast tuyere pipes feeding into the blast furnace flanks
  for (const sx of [-1, 1]) {
    fillBox(g, FURNACE_CX + sx * 16, FLOOR1_Y + 18, FURNACE_CZ - 3, FURNACE_CX + sx * 24, FLOOR1_Y + 24, C + 2, P.copperXY, MAT_BRASS);
  }
  // Open molten-slag tapping hearth mouth facing South (+Z) into 1F forging hall (firebrick liner on MAT_TILE)
  fillBox(g, FURNACE_CX - 8, FLOOR1_Y + 1, FURNACE_CZ + 4, FURNACE_CX + 8, FLOOR1_Y + 21, C + 5, P.firebrickXY, MAT_TILE);
  clearBox(g, FURNACE_CX - 6, FLOOR1_Y + 2, FURNACE_CZ - 3, FURNACE_CX + 6, FLOOR1_Y + 18, C + 8);
  fillBox(g, FURNACE_CX - 5, FLOOR1_Y + 2, FURNACE_CZ - 2, FURNACE_CX + 5, FLOOR1_Y + 6, FURNACE_CZ + 4, PAL.moltenSlag, MAT_LAMP);
  fillBox(g, FURNACE_CX - 7, FLOOR1_Y + 18, FURNACE_CZ + 6, FURNACE_CX + 7, FLOOR1_Y + 21, C + 6, PAL.ironDark, MAT_IRON);
  // Flared iron spark-arrestor crown at FLUE_TOP_Y
  fillBox(g, FURNACE_CX - 11, FLUE_TOP_Y - 3, FURNACE_CZ - 11, FURNACE_CX + 11, FLUE_TOP_Y, FURNACE_CZ + 11, PAL.ironDark, MAT_IRON);
  fillBox(g, FURNACE_CX - 10, FLUE_TOP_Y + 1, FURNACE_CZ - 10, FURNACE_CX + 10, FLUE_TOP_Y + 2, FURNACE_CZ + 10, P.copperXY, MAT_BRASS);
  // Continuous unobstructed 6x6 vertical hollow flue straight to open sky
  clearBox(g, FURNACE_CX - 3, FLOOR1_Y + 12, FURNACE_CZ - 3, FURNACE_CX + 2, FLUE_TOP_Y + 5, FURNACE_CZ + 2);

  // 2. Stationary Drive-Axle Bearing Stanchion, Trip-Hammer Fulcrum & Giant Master Anvil
  // (Waterwheel & Trip-Hammer Arm are attached as separable canonical-material kinetic submeshes!)
  fillBox(g, WHEEL_X - 2, WHEEL_CY - 2, WHEEL_CZ - 2, A + 32, WHEEL_CY + 2, WHEEL_CZ + 2, PAL.ironDark, MAT_IRON);
  fillBox(g, A + 16, FLOOR1_Y + 1, WHEEL_CZ - 6, A + 22, WHEEL_CY + 6, WHEEL_CZ + 6, PAL.ironDark, MAT_IRON);
  fillBox(g, A + 28, FLOOR1_Y + 1, WHEEL_CZ - 5, A + 34, FLOOR1_Y + 24, WHEEL_CZ + 5, P.oakDarkXY, MAT_TIMBER);
  // Giant Red-Copper & Bright-Steel Master Anvil directly beneath kinetic hammerhead
  const anvX = A + 46;
  fillBox(g, anvX - 7, FLOOR1_Y + 1, WHEEL_CZ - 6, anvX + 7, FLOOR1_Y + 4, WHEEL_CZ + 6, P.basaltMidXY, MAT_STONE);
  fillBox(g, anvX - 5, FLOOR1_Y + 5, WHEEL_CZ - 4, anvX + 5, FLOOR1_Y + 10, WHEEL_CZ + 4, P.copperXY, MAT_BRASS);
  fillBox(g, anvX - 8, FLOOR1_Y + 11, WHEEL_CZ - 5, anvX + 8, FLOOR1_Y + 14, WHEEL_CZ + 5, PAL.steelBright, MAT_METAL);

  // 3. Verdigris-Patina Slate Gable Roof & Raised Monitor Clerestory Heat-Vent Ridge
  const roofH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D - C) * 0.5) + 4;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE_Y + dy;
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const z0 = MID_Z - halfSpanZ + inset;
    const z1 = MID_Z + halfSpanZ - inset;
    if (z0 <= z1) {
      fillBox(g, A - 3, y, z0, B + 3, y, z0 + 3, P.verdigrisRoof, MAT_TILE);
      fillBox(g, A - 3, y, z1 - 3, B + 3, y, z1, P.verdigrisRoof, MAT_TILE);
      for (let rx = A; rx <= B; rx += 20) {
        fillBox(g, rx, y, z0 - 1, rx + 1, y, z0 + 1, P.copperXY, MAT_BRASS);
        fillBox(g, rx, y, z1 - 1, rx + 1, y, z1 + 1, P.copperXY, MAT_BRASS);
      }
      if (z0 + 4 <= z1 - 4) {
        fillBox(g, A, y, z0 + 4, A + 3, y, z1 - 4, P.basaltUpZY, MAT_ASHLAR);
        fillBox(g, B - 3, y, z0 + 4, B, y, z1 - 4, P.basaltUpZY, MAT_ASHLAR);
      }
    }
  }
  // Raised Industrial Monitor Clerestory along the ridge (y = RIDGE_Y-2..RIDGE_Y+14)
  fillBox(g, A + 14, RIDGE_Y - 4, MID_Z - 12, B - 14, RIDGE_Y + 10, MID_Z + 12, PAL.ironDark, MAT_IRON);
  fillBox(g, A + 12, RIDGE_Y + 11, MID_Z - 14, B - 12, RIDGE_Y + 14, MID_Z + 14, P.verdigrisRoof, MAT_TILE);
  // Clear full monitor clerestory cavity strictly AFTER monitor walls & cap roof
  clearBox(g, A + 18, RIDGE_Y, MID_Z - 13, B - 18, RIDGE_Y + 9, MID_Z + 13);
  // Structural vertical iron clerestory mullions strictly OUTSIDE glazing bays
  for (const px of [A + 16, A + 50, B - 50, B - 16]) {
    fillBox(g, px, RIDGE_Y - 2, MID_Z - 12, px + 1, RIDGE_Y + 11, MID_Z - 11, PAL.ironDark, MAT_IRON);
    fillBox(g, px, RIDGE_Y - 2, MID_Z + 11, px + 1, RIDGE_Y + 11, MID_Z + 12, PAL.ironDark, MAT_IRON);
  }
  for (const mx of [A + 34, MID_X, B - 34]) {
    glassSpecs.push({
      face: 'front',
      plane: MID_Z + 12,
      u: mx + 0.5,
      v: RIDGE_Y + 4.5,
      d: -2.5,
      size: [r4(16 * VS), r4(8 * VS)],
      tint: 0xf4a846,
      opacity: 0.42,
    });
    glassSpecs.push({
      face: 'rear',
      plane: MID_Z - 12,
      u: mx + 0.5,
      v: RIDGE_Y + 4.5,
      d: -2.5,
      size: [r4(16 * VS), r4(8 * VS)],
      tint: 0xf4a846,
      opacity: 0.42,
    });
  }

  // 4. Walkable 2F Overhead Crane Catwalk & Solid 6-Connected Iron-Oak Staircase (inset clear of North windows!)
  fillBox(g, A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, C + 32, P.oakWarmXZ, MAT_TIMBER);
  fillBox(g, B - 28, FLOOR2_Y - 2, C + 32, B - 5, FLOOR2_Y, D - 5, P.oakWarmXZ, MAT_TIMBER);
  fillBox(g, A + 5, FLOOR2_Y - 2, D - 24, B - 5, FLOOR2_Y, D - 5, P.oakWarmXZ, MAT_TIMBER);
  fillBox(g, A + 5, FLOOR2_Y + 1, C + 32, B - 28, FLOOR2_Y + 6, C + 33, PAL.ironDark, MAT_IRON);
  fillBox(g, B - 29, FLOOR2_Y + 1, C + 32, B - 28, FLOOR2_Y + 6, D - 24, PAL.ironDark, MAT_IRON);
  fillBox(g, A + 5, FLOOR2_Y + 1, D - 25, B - 28, FLOOR2_Y + 6, D - 24, PAL.ironDark, MAT_IRON);

  const stairZ0 = C + 12; // 56 (12 vox clear of North wall C = 44 -> zero window occlusion!)
  const stairZ1 = C + 23; // 67
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 122 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    fillBox(g, sx0, FLOOR1_Y + 1, stairZ0, sx1, sy - 1, stairZ1, P.basaltMidXY, MAT_STONE);
    fillBox(g, sx0, sy, stairZ0, sx1, sy, stairZ1, P.oakWarmXZ, MAT_TIMBER);
    clearBox(g, sx0, sy + 1, stairZ0 - 1, sx1, FLOOR2_Y + 16, stairZ1 + 1);
  }
}

/* ============================================================================
 * Separable Canonical-Material Kinetic Submeshes (Waterwheel & Trip-Hammer)
 * ========================================================================== */

function buildWaterwheelSubGrid() {
  const rOut = 20;
  const rIn = 15;
  const sg = new VoxelCraftGrid(13, 41, 41, { voxelSizeMeters: VS });
  const cx = 6;
  const cy = 20;
  const cz = 20;
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dy = -rOut; dy <= rOut; dy += 1) {
      const dist = Math.hypot(dy, dz);
      const isOct = Math.abs(dy) + Math.abs(dz) <= rOut * 1.42;
      if (isOct && dist <= rOut && dist >= rIn) {
        const isRim = dist > rOut - 2;
        sg.box(cx - 4, cy + dy, cz + dz, cx + 4, cy + dy, cz + dz, isRim ? PAL.ironDark : PAL.oakDark, isRim ? MAT_IRON : MAT_TIMBER);
      } else if (dist < rIn && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)) {
        sg.box(cx - 2, cy + dy, cz + dz, cx + 2, cy + dy, cz + dz, PAL.oakWarm, MAT_TIMBER);
      }
    }
  }
  // Copper central drive hub
  sg.box(cx - 6, cy - 4, cz - 4, cx + 6, cy + 4, cz + 4, PAL.copperRed, MAT_BRASS);
  return sg;
}

function buildTripHammerSubGrid() {
  const sg = new VoxelCraftGrid(34, 14, 9, { voxelSizeMeters: VS });
  // Heavy oak cam beam arm (x = 0..28, y = 5..10, z = 2..6)
  sg.box(0, 5, 2, 28, 10, 6, PAL.oakWarm, MAT_TIMBER);
  // Iron fulcrum collar around pivot
  sg.box(11, 4, 1, 15, 11, 7, PAL.brassTrim, MAT_BRASS);
  // Massive forged-iron hammerhead striking anvil at +X end
  sg.box(24, 0, 0, 33, 13, 8, PAL.ironDark, MAT_METAL);
  sg.box(25, 0, 1, 32, 2, 7, PAL.steelBright, MAT_METAL);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, rootOcc, voxelOffset, pivotMeters, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const [ox, oy, oz] = voxelOffset;
  const dx = r4((ox + subOcc.cx - rootOcc.cx) * VS);
  const dy = r4((oy + subOcc.minVY - rootOcc.minVY) * VS + ORIGIN_Y);
  const dz = r4((oz + subOcc.cz - rootOcc.cz) * VS);

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + dx);
      buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      buf.bounds.min.z = r4(buf.bounds.min.z + dz);
      buf.bounds.max.x = r4(buf.bounds.max.x + dx);
      buf.bounds.max.y = r4(buf.bounds.max.y + dy);
      buf.bounds.max.z = r4(buf.bounds.max.z + dz);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotMeters },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

/* ============================================================================
 * Main 2-Arg RoomKit Builder (`_buildRoomKitBase(idArg, ctx)`)
 * ========================================================================== */

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthRailsMillraceAndQuench(g, P);
  buildFoundryWallsAndManifolds(g, P, glassSpecs, clothSpecs);
  buildFurnaceAnvilRoofAndCatwalk(g, P, glassSpecs);

  // Final safety re-clear on ore-cart portal, furnace flue & dry basins
  clearBox(g, MID_X - 18, FLOOR1_Y + 1, D - 6, MID_X + 18, FLOOR1_Y + 38, D + 5);
  clearBox(g, FURNACE_CX - 3, FLOOR1_Y + 12, FURNACE_CZ - 3, FURNACE_CX + 2, FLUE_TOP_Y + 5, FURNACE_CZ + 2);
  clearBox(g, QUENCH_BASIN.x0 + 2, QUENCH_BASIN.floorY + 1, QUENCH_BASIN.z0 + 2, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.rimY + 4, QUENCH_BASIN.z1 - 2);
  clearBox(g, MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.rimY + 4, MILLRACE_BASIN.z1);

  const occ = measureOccupiedBounds(g);
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occ.cx) * VS),
      r4((vy - occ.minVY) * VS + ORIGIN_Y),
      r4((vz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const halfWM = r4(((occ.maxVX - occ.minVX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxVZ - occ.minVZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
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
    kineticParts,
    fluidContainers,
  });

  // Single-shift vertex Y buffers & bounds by ORIGIN_Y (-1.25m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
      buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
    }
  }
  h.groundOffsetY = 0;
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  // Attach separable canonical-material kinetic submeshes
  attachKineticChild(
    h,
    WHEEL_NODE,
    buildWaterwheelSubGrid(),
    occ,
    [WHEEL_X - 6, WHEEL_CY - 20, WHEEL_CZ - 20],
    local(WHEEL_X + 0.5, WHEEL_CY + 0.5, WHEEL_CZ + 0.5),
    effectiveCtx,
  );
  attachKineticChild(
    h,
    HAMMER_NODE,
    buildTripHammerSubGrid(),
    occ,
    [A + 18, FLOOR1_Y + 15, WHEEL_CZ - 4],
    local(HAMMER_PIVOT_X + 0.5, HAMMER_PIVOT_Y + 0.5, HAMMER_PIVOT_Z + 0.5),
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.copperRed, 0.94);
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.8125, 11.8125, 11.0], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'chamber', x: 0, z: 0, hx: 4.35, hz: 4.45, floorY: 0, ceiling: 9.0313 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
