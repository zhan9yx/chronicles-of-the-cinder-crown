/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_loom_indigo_dyeworks.js
 * Unified Single Gold Version (Batch L2-Arch #44) — Emerald Bough Capital Craft Workshop:
 * `c6_guild_loom_indigo_dyeworks` (Guild Loom & Indigo Dyeworks / 靛蓝织布染坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `fabric`, `silk`, `foliage`, `iron`, `brass`, `emissive_lamp`).
 * - Slope-ready dressed limestone foundation (`GRADE = 14`, `minY = -0.875m`, single guarded
 *   Y-shift), right side-yard stone terrace with twin dry closed-shell recessed indigo-stained
 *   stone dye & rinsing vats (`dyeworks_north_indigo_vat`, `dyeworks_south_rinse_vat`, `0`
 *   static water voxels, `fluidContainers[]` + `fluidSources[]`), overhead oak dipping frames,
 *   and NE stone copper-cauldron dye boiler with true continuous hollow brick chimney.
 * - Front & Left cantilevered 2F cloth-drying galleries with 12 brass-collared hanging dyed cloth
 *   bolts (`indigoCloth`, `moonWhite`, `ochreRed` — RGB strictly <= `0xf0`, `kind: 'bunting'`,
 *   `0.00` pin gap, `0/0/0` sanitizer), 28 unobstructed timber-lattice `glassPanes` across all
 *   4 elevations, 2 gables, and 4 grounded roof skylight dormers (`0` occluded glass).
 * - Walkable 2-story interior with 3 unobstructed arched portals (`>= 2.25m` clear), folded
 *   cloth-bolt racks, ledger counter, continuous west oak staircase, and 3 heavy timber weaving
 *   looms in the sunlit 2F weaving hall.
 * - Reconciled 12-socket/12-port union (`la13 + p3b`), 2-arg `_buildRoomKitBase(idArg, ctx)`,
 *   enterable `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_loom_indigo_dyeworks';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875m

const W = 208;
const H = 180;
const D = 208;

const A = 32;
const B = 160;
const C = 32;
const D_WALL = 176;
const MID_X = 96;
const MID_Z = 104;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 120;

// Twin open-air indigo dye vat cavities on Right side-yard terrace (ZERO static water voxels!)
const VAT_BED_Y = 8;
const VAT_RIM_Y = 20;
const VAT_WATER_Y = 16;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Reference occupied center (x = 16..192 -> cx = 104.5; z = 28..193 -> cz = 111.0)
const REF_CX = 104.5;
const REF_CZ = 111.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: refX(gx), y: refY(gy), z: refZ(gz) }),
    rotation: Object.freeze({ x: 0, y: +Math.sin(half).toFixed(6), z: 0, w: +Math.cos(half).toFixed(6) }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: GRADE,
  floor2: FLOOR2_Y,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const waterBasin = Object.freeze({
  bedY: refY(VAT_BED_Y),
  rimY: refY(VAT_RIM_Y),
  reservedWaterLevelY: refY(VAT_WATER_Y),
  northDyeVat: Object.freeze({
    minX: refX(168),
    maxX: refX(184),
    minZ: refZ(64),
    maxZ: refZ(96),
  }),
  southDyeVat: Object.freeze({
    minX: refX(168),
    maxX: refX(184),
    minZ: refZ(112),
    maxZ: refZ(144),
  }),
  hasBakedWaterVoxels: false,
});

// Blueprint 402B: pure-data dry closed-shell fluid containers (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dyeworks_north_indigo_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 780,
    spillRimY: refY(VAT_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dyeworks_north_indigo_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(176), y: refY(VAT_RIM_Y), z: refZ(80) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'dyeworks_south_rinse_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: 780,
    spillRimY: refY(VAT_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dyeworks_south_rinse_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(176), y: refY(VAT_RIM_Y), z: refZ(128) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'dyeworks_north_indigo_vat_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: refX(176), y: refY(VAT_RIM_Y + 4), z: refZ(80) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.15,
  }),
]);

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  // LA13 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 16) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(96), y: refY(FLOOR2_Y), z: refZ(80) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(96), y: refY(FLOOR2_Y + 12), z: refZ(66) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(96), y: refY(FLOOR2_Y), z: refZ(84) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(126), y: 0, z: refZ(148) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(142), y: 0.75, z: refZ(148) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(122), y: 0, z: refZ(148) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(126), y: 0, z: refZ(104) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(146), y: 0.75, z: refZ(104) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(122), y: 0, z: refZ(104) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(142), y: 0, z: refZ(58) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(142), y: 0.75, z: refZ(46) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(142), y: 0, z: refZ(62) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(162), y: 0, z: refZ(128) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(176), y: refY(VAT_RIM_Y), z: refZ(128) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(160), y: 0, z: refZ(128) }), yaw: 0 }),
  }),
  // P3B reconciled sockets
  Object.freeze({
    id: 'door_south_main',
    kind: 'door',
    label: '染坊正门',
    approachLocal: makePose(MID_X, FLOOR1_Y, D_WALL + 16, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1_Y, D_WALL, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1_Y, D_WALL - 14, Math.PI),
  }),
  Object.freeze({
    id: 'station_indigo_dye_vat',
    kind: 'station',
    label: '靛蓝浸染石缸',
    approachLocal: makePose(162, FLOOR1_Y, 80, Math.PI * 0.5),
    contactLocal: makePose(176, VAT_RIM_Y, 80, Math.PI * 0.5),
    exitLocal: makePose(160, FLOOR1_Y, 80, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'water_rinse_vat',
    kind: 'water',
    label: '庭院漂洗水槽',
    approachLocal: makePose(162, FLOOR1_Y, 128, Math.PI * 0.5),
    contactLocal: makePose(176, VAT_RIM_Y, 128, Math.PI * 0.5),
    exitLocal: makePose(160, FLOOR1_Y, 128, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_heavy_loom',
    kind: 'station',
    label: '二层重型织布机',
    approachLocal: makePose(96, FLOOR2_Y, 80, Math.PI),
    contactLocal: makePose(96, FLOOR2_Y + 12, 66, Math.PI),
    exitLocal: makePose(96, FLOOR2_Y, 84, 0),
  }),
  Object.freeze({
    id: 'light_dye_boiler',
    kind: 'light',
    label: '煮染炉灶与工坊提灯',
    approachLocal: makePose(142, FLOOR1_Y, 58, Math.PI),
    contactLocal: makePose(142, FLOOR1_Y + 12, 46, Math.PI),
    exitLocal: makePose(142, FLOOR1_Y, 62, 0),
  }),
  Object.freeze({
    id: 'text_dye_ledger',
    kind: 'text',
    label: '染缸配比与布匹账台',
    approachLocal: makePose(126, FLOOR1_Y, 148, 0),
    contactLocal: makePose(142, FLOOR1_Y + 12, 148, Math.PI * 0.5),
    exitLocal: makePose(122, FLOOR1_Y, 148, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'guild_indigo_dyeworks_and_loom_hall',
  stories: 2,
  floors: 2,
  interactionSockets,
  props: Object.freeze([
    'twin_indigo_dye_vats',
    'courtyard_timber_drying_racks',
    'ne_copper_dye_boiler_hearth',
    'dyed_cloth_bolt_racks',
    'dye_batch_ledger_counter',
    'heavy_timber_weaving_looms',
    'weaver_benches',
    'guild_hanging_chandeliers',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'weaving', socket: 'sock_primary_work_station', at: Object.freeze([refX(96), refY(FLOOR2_Y + 12), refZ(66)]) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([refX(142), 0.75, refZ(148)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: Object.freeze([refX(146), 0.75, refZ(104)]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([refX(142), 0.75, refZ(46)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([refX(176), refY(VAT_RIM_Y), refZ(128)]) }),
    Object.freeze({ id: 'door_south_main', kind: 'door', socket: 'door_south_main', at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]) }),
    Object.freeze({ id: 'station_indigo_dye_vat', kind: 'station', domain: 'dyeing', socket: 'station_indigo_dye_vat', at: Object.freeze([refX(176), refY(VAT_RIM_Y), refZ(80)]) }),
    Object.freeze({ id: 'water_rinse_vat', kind: 'water', socket: 'water_rinse_vat', at: Object.freeze([refX(176), refY(VAT_RIM_Y), refZ(128)]) }),
    Object.freeze({ id: 'station_heavy_loom', kind: 'station', domain: 'weaving', socket: 'station_heavy_loom', at: Object.freeze([refX(96), refY(FLOOR2_Y + 12), refZ(66)]) }),
    Object.freeze({ id: 'light_dye_boiler', kind: 'light', socket: 'light_dye_boiler', at: Object.freeze([refX(142), 0.75, refZ(46)]) }),
    Object.freeze({ id: 'text_dye_ledger', kind: 'text', socket: 'text_dye_ledger', at: Object.freeze([refX(142), 0.75, refZ(148)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0625,
  depthM: 10.4375,
  storeyHeightsM: Object.freeze([r4((FLOOR2_Y - FLOOR1_Y) * VS), r4((PLATE - FLOOR2_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'cantilevered_cloth_drying_gallery_and_portal',
      planeCoordM: 5.2188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'emerald_bough_timber_gallery',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'cloth_bale_loading_portal_elevation',
      planeCoordM: -5.2188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.0625,
      flushFace: false,
      cornerType: 'emerald_bough_stepped_stone_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_cloth_drying_gallery_elevation',
      planeCoordM: -5.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'emerald_bough_timber_gallery',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_dry_indigo_dye_vat_terrace_elevation',
      planeCoordM: 5.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'indigo_dye_vat_terrace',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_dyeworks_arched_portal',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_loom_indigo_dyeworks',
      minX: -5.5313,
      maxX: 5.5313,
      minZ: -5.2188,
      maxZ: 5.2188,
      baseY: MIN_Y,
      topY: 0,
      profile: 'slope_ready_dressed_stone_and_vat_terrace_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'limestone_dyeworks_hall_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_emerald_bough_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([MIN_Y, refY(FLOOR2_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_weaving_hall_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_emerald_bough_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([refY(FLOOR2_Y), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_front_gallery_lantern_west',
      kind: 'gallery_lantern',
      at: Object.freeze([refX(76), refY(FLOOR1_Y + 36), refZ(D_WALL + 15)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_front_gallery_lantern_east',
      kind: 'gallery_lantern',
      at: Object.freeze([refX(116), refY(FLOOR1_Y + 36), refZ(D_WALL + 15)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '靛蓝织布染坊',
  nameEn: 'Guild Loom & Indigo Dyeworks',
  shortName: 'loom_indigo_dyeworks',
  category: 'building',
  polityId: 'concord_emerald_bough',
  buildingRole: 'loom_indigo_dyeworks',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2_Y - FLOOR1_Y) * VS),
    r4((PLATE - FLOOR2_Y) * VS),
  ]),
  door: Object.freeze({
    x: refX(MID_X),
    y: 0,
    z: refZ(D_WALL),
    widthMeters: r4(22 * VS),
    heightMeters: r4(38 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_front_hall_and_cloth_store',
      name: '一层靛蓝浸染前厅与布匹堆栈',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'east_indigo_vat_and_drying_courtyard',
      name: '东侧石砌染缸与晾布庭院',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: refX(B + 2),
        maxX: refX(190),
        minZ: refZ(54),
        maxZ: refZ(154),
      }),
    }),
    Object.freeze({
      id: 'upper_heavy_loom_weaving_hall',
      name: '二层重型木织布机工坊大厅',
      story: 2,
      floorY: refY(FLOOR2_Y),
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.0625, 10.4375, 10.4375], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.3542, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.0178, 0, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.3542, 0, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.375, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_dye_hall', floorId: 0, kind: 'hall', x: -2.0, z: 0, hx: 2.1, hz: 3.9, floorY: 0, ceiling: 3.375 },
        { roomId: 'f0_cloth_vault', floorId: 0, kind: 'storage', x: 2.2, z: 0, hx: 1.9, hz: 3.9, floorY: 0, ceiling: 3.375 },
        { roomId: 'f1_loom_west', floorId: 1, kind: 'hall', x: -2.0, z: 0, hx: 2.1, hz: 3.9, floorY: 3.375, ceiling: 3.25 },
        { roomId: 'f1_loom_east', floorId: 1, kind: 'storage', x: 2.2, z: 0, hx: 1.9, hz: 3.9, floorY: 3.375, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_dye_hall', to: 'f0_cloth_vault', points: [[-0.9, 0, 0], [1.2, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_loom_west', to: 'f1_loom_east', points: [[-0.9, 3.375, 0], [1.2, 3.375, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_dye_hall', to: 'f1_loom_west' },
      ],
      targets: [
        { id: 'target_f0_dye_hall', kind: 'room', at: [-2.0, 0, 0] },
        { id: 'target_f0_cloth_vault', kind: 'room', at: [2.2, 0, 0] },
        { id: 'target_f1_loom_west', kind: 'room', at: [-2.0, 3.375, 0] },
        { id: 'target_f1_loom_east', kind: 'room', at: [2.2, 3.375, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_dye_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.375, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_dye_hall', floorId: 0, kind: 'hall', x: -2.3, z: 0, hx: 1.8, hz: 3.9, floorY: 0, ceiling: 3.375 },
        { roomId: 'f0_cloth_vault', floorId: 0, kind: 'storage', x: 1.9, z: 0, hx: 2.2, hz: 3.9, floorY: 0, ceiling: 3.375 },
        { roomId: 'f1_loom_west', floorId: 1, kind: 'hall', x: -2.3, z: 0, hx: 1.8, hz: 3.9, floorY: 3.375, ceiling: 3.25 },
        { roomId: 'f1_loom_east', floorId: 1, kind: 'storage', x: 1.9, z: 0, hx: 2.2, hz: 3.9, floorY: 3.375, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_dye_hall', to: 'f0_cloth_vault', points: [[-1.3, 0, 0], [0.7, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_loom_west', to: 'f1_loom_east', points: [[-1.3, 3.375, 0], [0.7, 3.375, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_dye_hall', to: 'f1_loom_west' },
      ],
      targets: [
        { id: 'target_f0_dye_hall', kind: 'room', at: [-2.3, 0, 0] },
        { id: 'target_f0_cloth_vault', kind: 'room', at: [1.9, 0, 0] },
        { id: 'target_f1_loom_west', kind: 'room', at: [-2.3, 3.375, 0] },
        { id: 'target_f1_loom_east', kind: 'room', at: [1.9, 3.375, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_dye_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Indigo Dyeworks Surface Craft Painters
// ============================================================================

const PAL = Object.freeze({
  foundation: 0x575652,
  stone: 0xc2b9a7,
  stoneAlt: 0xb1a896,
  trim: 0xddd4c2,
  darkStone: 0x6f6a62,
  indigoStone: 0x3b4a62,
  joint: 0x867f73,
  plaster: 0xe0d8c6,
  woodOak: 0x885b35,
  woodDark: 0x52361f,
  tileRoof: 0x455666,
  tileDark: 0x32404d,
  brickKiln: 0x8f4331,
  copper: 0xa8643a,
  indigoCloth: 0x24487c, // RGB <= 0xf0
  moonWhite: 0xe4dec8, // RGB <= 0xf0
  ochreRed: 0x9c3f30, // RGB <= 0xf0
  mossGreen: 0x4d7042,
  iron: 0x2e3237,
  gold: 0xcfa03e,
  lamp: 0xffd27a,
  ember: 0xff6c22,
  windowSky: 0xb4d6e8,
});

// Orthogonal thickness-quantized paint() wrappers: preserves >= 90% LOD0 detail & rich color while staying <= 4.5 MB GLB
function makeAshlar(baseHex, plane, { step = 1 } = {}) {
  const fn = paint('ashlar', baseHex, { plane });
  return (x, y, z) => {
    const qx = plane === 'zy' ? (x & ~3) : (step > 1 ? Math.floor(x / step) * step : x);
    const qy = step > 1 ? Math.floor(y / step) * step : y;
    const qz = plane === 'xy' ? (z & ~3) : (step > 1 ? Math.floor(z / step) * step : z);
    return fn(qx, qy, qz);
  };
}

function makePlaster(baseHex, plane) {
  const fn = paint('plaster', baseHex, { plane });
  return (x, y, z) => {
    const qx = plane === 'zy' ? (x & ~3) : x;
    const qz = plane === 'xy' ? (z & ~3) : z;
    return fn(qx, y, qz);
  };
}

function makeSlateBlueRoof(baseHex, altHex) {
  const fnA = paint('tile', baseHex);
  const fnB = paint('tile', altHex);
  return (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? fnA(x, y, z) : fnB(x, y, z));
}

function makeTimber(baseHex, plane = 'xy') {
  const fn = paint('timber', baseHex, { plane });
  return (x, y, z) => fn(x, y, z);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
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
  };
}

// Recessed arched timber-lattice window (`0` occluded glass on front/rear/left/right!)
function buildTimberLatticeWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, rawPanes, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const totalH = straightH + archR;

  // Projecting stone sill + timber corbels + jambs + radial archRing
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PAL.trim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PAL.woodDark, MAT_TIMBER);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PAL.woodDark, MAT_TIMBER);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PAL.trim, MAT_ASHLAR);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PAL.trim, MAT_ASHLAR);
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PAL.trim,
    joint: PAL.joint,
    key: PAL.indigoStone,
  });

  // Carve unobstructed through-wall arched cavity AFTER outer surround (`plane - sign*6 .. plane + sign*2`)
  for (let dy = 0; dy <= totalH; dy += 1) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      const xA = Math.min(plane - sign * 6, plane + sign * 2);
      const xB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(xA, gy, centerU - span, xB, gy, centerU + span);
    } else {
      const zA = Math.min(plane - sign * 6, plane + sign * 2);
      const zB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(centerU - span, gy, zA, centerU + span, gy, zB);
    }
  }

  // Exterior timber lattice muntins strictly at d = 0 (clear of recessed glass at d = -2.5!)
  const midY1 = y0 + Math.floor(straightH * 0.45);
  const midY2 = y0 + Math.floor(straightH * 0.85);
  stamp(centerU, y0, 0, centerU, y0 + straightH + archR - 2, 0, PAL.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY1, 0, centerU + halfW - 1, midY1, 0, PAL.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY2, 0, centerU + halfW - 1, midY2, 0, PAL.woodDark, MAT_TIMBER);

  // Recessed glass pane at exact `plane + 0.5 - sign * 2.5` (symmetric on all 4 faces)
  const glassPlane = plane + 0.5 - sign * 2.5;
  const paneY = y0 + (straightH + archR * 0.5) * 0.5;
  const rotY = isSide ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  if (isSide) {
    rawPanes.push({
      gx: glassPlane,
      gy: paneY,
      gz: centerU + 0.5,
      size: [r4((halfW * 2 - 1) * VS), r4((straightH + archR * 0.65) * VS)],
      rotY,
      tint: tint || PAL.windowSky,
    });
  } else {
    rawPanes.push({
      gx: centerU + 0.5,
      gy: paneY,
      gz: glassPlane,
      size: [r4((halfW * 2 - 1) * VS), r4((straightH + archR * 0.65) * VS)],
      rotY,
      tint: tint || PAL.windowSky,
    });
  }
}

function buildHeavyWeavingLoom(g, cx, cz, floorY, clothHex, pal) {
  g.box(cx - 10, floorY + 1, cz - 7, cx - 8, floorY + 22, cz - 5, pal.woodDark, MAT_TIMBER);
  g.box(cx + 8, floorY + 1, cz - 7, cx + 10, floorY + 22, cz - 5, pal.woodDark, MAT_TIMBER);
  g.box(cx - 10, floorY + 1, cz + 5, cx - 8, floorY + 22, cz + 7, pal.woodDark, MAT_TIMBER);
  g.box(cx + 8, floorY + 1, cz + 5, cx + 10, floorY + 22, cz + 7, pal.woodDark, MAT_TIMBER);
  g.box(cx - 10, floorY + 20, cz - 7, cx + 10, floorY + 22, cz + 7, pal.woodOak, MAT_TIMBER);
  g.clearBox(cx - 7, floorY + 20, cz - 4, cx + 7, floorY + 22, cz + 4);
  g.box(cx - 7, floorY + 8, cz - 5, cx + 7, floorY + 10, cz + 5, clothHex, MAT_SILK);
  g.box(cx - 8, floorY + 7, cz - 6, cx + 8, floorY + 9, cz - 5, pal.woodOak, MAT_TIMBER);
  g.box(cx - 8, floorY + 7, cz + 5, cx + 8, floorY + 9, cz + 6, pal.woodOak, MAT_TIMBER);
  g.box(cx - 6, floorY + 1, cz + 9, cx + 6, floorY + 5, cz + 12, pal.woodOak, MAT_TIMBER);
}

// Stamp 1x1x1 contrasting brass pin collars at t = -0.4, 0, +0.4 on exposed drying rail face (`pinGap = 0.00`)
function stampClothBoltCollars(g, bolt) {
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * bolt.wVox)));
  for (const off of collarOffsets) {
    if (bolt.axis === 'z') {
      g.set(bolt.u + off, bolt.rodY, bolt.barCoord, PAL.gold, MAT_BRASS);
      g.set(bolt.u + off, bolt.rodY + 1, bolt.barCoord, PAL.iron, MAT_IRON);
    } else {
      g.set(bolt.barCoord, bolt.rodY, bolt.u + off, PAL.gold, MAT_BRASS);
      g.set(bolt.barCoord, bolt.rodY + 1, bolt.u + off, PAL.iron, MAT_IRON);
    }
  }
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const pal = {
    foundationXY: makeAshlar(PAL.foundation, 'xy', { courseH: 6, blockW: 14 }),
    foundationZY: makeAshlar(PAL.foundation, 'zy', { courseH: 6, blockW: 14 }),
    stoneXY: makeAshlar(PAL.stone, 'xy', { courseH: 8, blockW: 16 }),
    stoneZY: makeAshlar(PAL.stone, 'zy', { courseH: 8, blockW: 16 }),
    stoneAltXY: makeAshlar(PAL.stoneAlt, 'xy', { courseH: 8, blockW: 16 }),
    trimAshlar: paint('ashlar', PAL.trim),
    darkAshlar: paint('ashlar', PAL.darkStone),
    plasterXY: makePlaster(PAL.plaster, 'xy'),
    plasterZY: makePlaster(PAL.plaster, 'zy'),
    indigoStoneXY: makeAshlar(PAL.indigoStone, 'xy', { courseH: 6, blockW: 12 }),
    woodOak: makeTimber(PAL.woodOak, 'xy'),
    woodOakXZ: makeTimber(PAL.woodOak, 'xz'),
    woodDark: makeTimber(PAL.woodDark, 'xy'),
    tileRoof: makeSlateBlueRoof(PAL.tileRoof, PAL.tileDark),
    brickKiln: makeAshlar(PAL.brickKiln, 'xy', { courseH: 4, blockW: 8 }),
    goldMetal: paint('metal', PAL.gold),
    moss: paint('plaster', PAL.mossGreen),
  };

  const rawPanes = [];

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Slope-Ready Dressed-Stone Base, Side-Yard Vat Terrace & Entry Steps (`y = 0..14`)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, pal.foundationXY, MAT_STONE);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, pal.darkAshlar, MAT_ASHLAR);

  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 18, 0, z0, MID_X + 18, sy, z0 + 1, pal.trimAshlar, MAT_ASHLAR);
  }

  // Right Side-Yard Twin Dry Closed-Shell Recessed Indigo Dye Vats (ZERO static water voxels!)
  g.box(B + 1, 0, 50, 192, FLOOR1_Y, 158, pal.foundationZY, MAT_STONE);
  g.box(B + 3, FLOOR1_Y + 1, 52, 190, FLOOR1_Y + 1, 156, pal.trimAshlar, MAT_ASHLAR);
  const clothSpecs = [];
  for (const [vz0, vz1] of [[60, 100], [108, 148]]) {
    g.box(164, 0, vz0, 188, VAT_RIM_Y, vz1, pal.indigoStoneXY, MAT_ASHLAR);
    g.box(163, VAT_RIM_Y - 1, vz0 - 1, 189, VAT_RIM_Y, vz1 + 1, PAL.trim, MAT_ASHLAR);
    g.clearBox(168, VAT_BED_Y + 1, vz0 + 4, 184, VAT_RIM_Y + 2, vz1 - 4);
    g.box(168, VAT_BED_Y, vz0 + 4, 184, VAT_BED_Y, vz1 - 4, PAL.indigoStone, MAT_STONE);
    // Overhead oak dipping rack frame straddling each vat
    g.box(166, VAT_RIM_Y + 1, vz0 + 2, 168, VAT_RIM_Y + 24, vz0 + 4, pal.woodDark, MAT_TIMBER);
    g.box(166, VAT_RIM_Y + 1, vz1 - 4, 168, VAT_RIM_Y + 24, vz1 - 2, pal.woodDark, MAT_TIMBER);
    g.box(184, VAT_RIM_Y + 1, vz0 + 2, 186, VAT_RIM_Y + 24, vz0 + 4, pal.woodDark, MAT_TIMBER);
    g.box(184, VAT_RIM_Y + 1, vz1 - 4, 186, VAT_RIM_Y + 24, vz1 - 2, pal.woodDark, MAT_TIMBER);
    g.box(165, VAT_RIM_Y + 22, vz0 + 2, 187, VAT_RIM_Y + 24, vz1 - 2, pal.woodOak, MAT_TIMBER);
    g.clearBox(169, VAT_RIM_Y + 22, vz0 + 5, 183, VAT_RIM_Y + 24, vz1 - 5);
    const vMidZ = Math.floor((vz0 + vz1) * 0.5);
    g.box(166, VAT_RIM_Y + 23, vMidZ, 186, VAT_RIM_Y + 24, vMidZ, pal.woodDark, MAT_TIMBER);
    clothSpecs.push({
      axis: 'z',
      u: 176,
      rodY: VAT_RIM_Y + 23,
      barCoord: vMidZ,
      outDir: 1,
      wVox: 12,
      hVox: 18,
      tint: vz0 < 100 ? PAL.indigoCloth : PAL.ochreRed,
    });
  }
  // Copper water fill spout feeding north indigo vat (`fluidSources`)
  g.box(161, FLOOR1_Y + 1, 78, 164, VAT_RIM_Y + 5, 82, PAL.copper, MAT_BRASS);
  g.box(164, VAT_RIM_Y + 3, 79, 171, VAT_RIM_Y + 5, 81, PAL.gold, MAT_BRASS);
  // Subtle Emerald Bough moss accents around vat terrace corners
  if (!isLod1) {
    for (const [mx, mz] of [[190, 52], [190, 155], [A - 3, D_WALL + 3], [A - 3, C - 3]]) {
      g.box(mx - 1, FLOOR1_Y + 1, mz - 1, mx + 1, FLOOR1_Y + 4, mz + 1, pal.moss, MAT_FOLIAGE);
    }
  }

  // 2. Main 2-Story Workshop Shell (1F Dressed Limestone, 2F Half-Timber Warm Plaster)
  const WT = 5;
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y - 1, C + WT - 1, pal.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, D_WALL - WT + 1, B, FLOOR2_Y - 1, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, C, A + WT - 1, FLOOR2_Y - 1, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - WT + 1, FLOOR1_Y + 1, C, B, FLOOR2_Y - 1, D_WALL, pal.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + WT - 1, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2_Y + 1, D_WALL - WT + 1, B, PLATE, D_WALL, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2_Y + 1, C, A + WT - 1, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);
  g.box(B - WT + 1, FLOOR2_Y + 1, C, B, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);

  // Story 1 limestone floor & Story 2 heavy oak plank deck
  g.box(A + WT, FLOOR1_Y, C + WT, B - WT, FLOOR1_Y, D_WALL - WT, pal.trimAshlar, MAT_STONE);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, pal.woodOakXZ, MAT_TIMBER);

  // 3. Projecting Belt Courses, Timber Eaves & Corbels on All 4 Facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, pal.trimAshlar, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, pal.trimAshlar, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, pal.trimAshlar, MAT_ASHLAR);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, pal.trimAshlar, MAT_ASHLAR);

  g.box(A - 5, PLATE - 1, C - 4, B + 5, PLATE + 2, C + 2, pal.woodDark, MAT_TIMBER);
  g.box(A - 5, PLATE - 1, D_WALL - 2, B + 5, PLATE + 2, D_WALL + 4, pal.woodDark, MAT_TIMBER);
  g.box(A - 6, PLATE - 1, C - 4, A + 2, PLATE + 2, D_WALL + 4, pal.woodDark, MAT_TIMBER);
  g.box(B - 2, PLATE - 1, C - 4, B + 6, PLATE + 2, D_WALL + 4, pal.woodDark, MAT_TIMBER);

  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 5, PLATE - 5, gz, A - 1, PLATE - 1, gz + 2, pal.woodOak, MAT_TIMBER);
    g.box(B + 1, PLATE - 5, gz, B + 5, PLATE - 1, gz + 2, pal.woodOak, MAT_TIMBER);
  }
  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 1, D_WALL + 4, pal.woodOak, MAT_TIMBER);
    g.box(gx, PLATE - 5, C - 4, gx + 2, PLATE - 1, C - 1, pal.woodOak, MAT_TIMBER);
  }

  // 4. Four-Sided Stepped Piers & Buttresses (grounded to y = 0, via 8-arg semanticWallFrame)
  for (const px of [36, 76, 116, 156]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(frontStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(rearStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PAL.stoneAlt, trim: PAL.trim });
  }
  for (const bz of [36, 80, 128, 172]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PAL.stoneAlt, trim: PAL.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PAL.stoneAlt, trim: PAL.trim });
  }

  // 5. Front Facade: Entrance Portal (`22` x `38` = `2.375m`), Windows & Elevated Drying Gallery
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 27 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 27,
    radius: 11,
    thickness: 3,
    depth: 2,
    stone: PAL.trim,
    joint: PAL.joint,
    key: PAL.gold,
  });

  for (const wx of [56, 136]) {
    buildTimberLatticeWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 12, halfW: 7, straightH: 20, archR: 7, rawPanes });
  }
  for (const wx of [56, 96, 136]) {
    buildTimberLatticeWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, rawPanes });
  }

  // 2nd-Story Front Cloth-Drying Gallery with Grounded Stone Column Plinths
  const frontGalZ = D_WALL + 14;
  g.box(A + 4, FLOOR2_Y - 2, D_WALL + 1, B - 4, FLOOR2_Y, frontGalZ, pal.woodOak, MAT_TIMBER);
  for (const px of [38, 76, 116, 154]) {
    g.box(px - 3, 0, frontGalZ - 4, px + 3, FLOOR1_Y + 6, frontGalZ + 1, pal.foundationXY, MAT_STONE);
    g.box(px - 3, FLOOR1_Y + 7, frontGalZ - 4, px + 3, FLOOR1_Y + 8, frontGalZ + 1, PAL.trim, MAT_ASHLAR);
    g.box(px - 2, FLOOR1_Y + 9, frontGalZ - 3, px + 2, PLATE - 2, frontGalZ, pal.woodDark, MAT_TIMBER);
    if (px === 76 || px === 116) {
      g.box(px - 1, FLOOR1_Y + 34, frontGalZ + 1, px + 1, FLOOR1_Y + 37, frontGalZ + 3, PAL.lamp, MAT_LAMP);
      g.box(px - 2, FLOOR1_Y + 38, frontGalZ, px + 2, FLOOR1_Y + 39, frontGalZ + 3, PAL.iron, MAT_IRON);
    }
  }
  g.box(A + 4, FLOOR2_Y + 12, frontGalZ - 1, B - 4, FLOOR2_Y + 13, frontGalZ, pal.woodDark, MAT_TIMBER);
  g.box(A + 4, PLATE - 6, frontGalZ - 1, B - 4, PLATE - 4, frontGalZ + 2, pal.woodOak, MAT_TIMBER);
  for (const [cx, tint] of [
    [48, PAL.indigoCloth],
    [66, PAL.moonWhite],
    [86, PAL.ochreRed],
    [106, PAL.indigoCloth],
    [126, PAL.moonWhite],
    [144, PAL.ochreRed],
  ]) {
    clothSpecs.push({ axis: 'z', u: cx, rodY: PLATE - 6, barCoord: frontGalZ + 2, outDir: 1, wVox: 9, hVox: 24, tint });
  }

  // 6. Left Cantilevered Cloth-Drying Gallery & 12 Side Windows
  const leftGalX = A - 14;
  g.box(leftGalX, FLOOR2_Y - 2, C + 8, A - 1, FLOOR2_Y, D_WALL - 8, pal.woodOak, MAT_TIMBER);
  for (const pz of [44, 84, 124, 164]) {
    g.box(leftGalX - 1, 0, pz - 3, leftGalX + 4, FLOOR1_Y + 6, pz + 3, pal.foundationZY, MAT_STONE);
    g.box(leftGalX - 1, FLOOR1_Y + 7, pz - 3, leftGalX + 4, FLOOR1_Y + 8, pz + 3, PAL.trim, MAT_ASHLAR);
    g.box(leftGalX, FLOOR1_Y + 9, pz - 2, leftGalX + 3, PLATE - 2, pz + 2, pal.woodDark, MAT_TIMBER);
  }
  g.box(leftGalX, FLOOR2_Y + 12, C + 8, leftGalX + 1, FLOOR2_Y + 13, D_WALL - 8, pal.woodDark, MAT_TIMBER);
  g.box(leftGalX - 2, PLATE - 6, C + 8, leftGalX + 1, PLATE - 4, D_WALL - 8, pal.woodOak, MAT_TIMBER);
  for (const [cz, tint] of [
    [58, PAL.indigoCloth],
    [88, PAL.moonWhite],
    [118, PAL.ochreRed],
    [148, PAL.indigoCloth],
  ]) {
    clothSpecs.push({ axis: 'x', u: cz, rodY: PLATE - 6, barCoord: leftGalX - 2, outDir: -1, wVox: 10, hVox: 24, tint });
  }

  // East courtyard side doorway (`z = 95..113`, clear of windows at 58 and 150)
  g.clearBox(B - 6, FLOOR1_Y + 1, 96, B + 3, FLOOR1_Y + 36, 112);
  archRing(rightStamp, { center: 104, spring: FLOOR1_Y + 28, radius: 8, thickness: 2, depth: 2, stone: PAL.trim, joint: PAL.joint, key: PAL.indigoStone });

  for (const wz of [58, 104, 150]) {
    buildTimberLatticeWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 12, halfW: 7, straightH: 20, archR: 7, rawPanes });
    buildTimberLatticeWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, rawPanes });
    if (wz !== 104) {
      buildTimberLatticeWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 12, halfW: 7, straightH: 20, archR: 7, rawPanes });
    }
    buildTimberLatticeWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, rawPanes });
  }

  // 7. Rear Facade: Cloth-Bale Portal (`22` x `38`) & 5 Tall Daylight Windows
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 27 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  archRing(rearStamp, { center: MID_X, spring: FLOOR1_Y + 27, radius: 11, thickness: 3, depth: 2, stone: PAL.trim, joint: PAL.joint, key: PAL.indigoStone });
  for (const wx of [56, 136]) {
    buildTimberLatticeWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 12, halfW: 7, straightH: 20, archR: 7, rawPanes });
  }
  for (const wx of [56, 96, 136]) {
    buildTimberLatticeWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, rawPanes });
  }

  // 8. Pitched Slate-Blue Tile Roof, Gable Windows (2) & 4 Grounded Skylight Dormers (4)
  const roofStartY = PLATE + 2;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 8 - Math.round(dy * 1.5));
    const gy = roofStartY + dy;
    g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, frontGalZ + 2, pal.tileRoof, MAT_TILE);
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 3, MID_X + halfW - 3, gy, D_WALL - 3);
    }
    const gableW = Math.max(0, halfW - 5);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, pal.stoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, pal.stoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, pal.woodDark, MAT_TIMBER);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, pal.woodDark, MAT_TIMBER);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, pal.woodDark, MAT_TIMBER);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, pal.woodDark, MAT_TIMBER);
    }
  }
  // Crisp narrow sculpted bronze/slate ridge cresting with gable end finials
  g.box(MID_X - 2, roofStartY + roofPeakH + 1, C - 4, MID_X + 2, roofStartY + roofPeakH + 2, frontGalZ + 2, PAL.tileDark, MAT_TILE);
  g.box(MID_X - 1, roofStartY + roofPeakH + 3, C - 4, MID_X + 1, roofStartY + roofPeakH + 3, frontGalZ + 2, pal.goldMetal, MAT_BRASS);
  for (const fz of [C - 3, frontGalZ + 1]) {
    g.box(MID_X - 1, roofStartY + roofPeakH + 4, fz - 1, MID_X + 1, roofStartY + roofPeakH + 6, fz + 1, pal.goldMetal, MAT_BRASS);
  }
  buildTimberLatticeWindow(g, { face: 'front', plane: D_WALL, centerU: MID_X, y0: roofStartY + 8, halfW: 5, straightH: 10, archR: 5, rawPanes });
  buildTimberLatticeWindow(g, { face: 'rear', plane: C, centerU: MID_X, y0: roofStartY + 8, halfW: 5, straightH: 10, archR: 5, rawPanes });

  // 4 Grounded Pitched Skylight Dormers (pediments explicitly grounded before cavity clear!)
  for (const dz of [74, 134]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 8, xHi, roofStartY + 23, dz + 8, PAL.trim, MAT_ASHLAR);
      for (let dy = 0; dy <= 7; dy += 1) {
        // Ground dormer pediment solid under pitched dormer cap
        g.box(xLo, roofStartY + 23, dz - 8 + dy, xHi, roofStartY + 23 + dy, dz + 8 - dy, PAL.trim, MAT_ASHLAR);
        g.box(xLo - 1, roofStartY + 23 + dy, dz - 9 + dy, xHi + 1, roofStartY + 24 + dy, dz + 9 - dy, PAL.tileDark, MAT_TILE);
      }
      g.clearBox(xLo - 1, roofStartY + 8, dz - 6, xHi + 1, roofStartY + 19, dz + 6);
      // Exterior center dormer mullion at xOuter
      g.box(xOuter, roofStartY + 8, dz, xOuter, roofStartY + 19, dz, pal.woodDark, MAT_TIMBER);
      rawPanes.push({
        gx: xOuter + 0.5 - outDir * 2.5,
        gy: roofStartY + 14.0,
        gz: dz + 0.5,
        size: [r4(10 * VS), r4(10 * VS)],
        rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tint: PAL.windowSky,
      });
    }
  }

  // 9. NE Stone Copper-Cauldron Dye Boiler & Continuous Hollow Brick Chimney
  g.box(134, FLOOR1_Y + 1, 38, 152, FLOOR1_Y + 16, 52, PAL.darkStone, MAT_ASHLAR);
  g.clearBox(138, FLOOR1_Y + 2, 44, 148, FLOOR1_Y + 11, 53);
  g.box(138, FLOOR1_Y + 2, 44, 148, FLOOR1_Y + 4, 48, PAL.ember, MAT_LAMP);
  g.box(138, FLOOR1_Y + 16, 40, 148, FLOOR1_Y + 23, 50, PAL.copper, MAT_BRASS);
  g.clearBox(140, FLOOR1_Y + 19, 42, 146, FLOOR1_Y + 23, 48);
  g.box(138, FLOOR1_Y + 23, 38, 148, 168, 48, pal.brickKiln, MAT_TILE);
  g.box(137, 165, 37, 149, 168, 49, PAL.trim, MAT_ASHLAR);
  g.clearBox(141, FLOOR1_Y + 23, 41, 145, 170, 45);

  // 10. Walkable 2-Story Interior (1F Cloth Store + West Oak Staircase + 2F 3 Heavy Looms)
  for (const cz of [74, 134]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 67, PLATE - 2, cz + 2, pal.woodOak, MAT_TIMBER);
    g.box(125, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, pal.woodOak, MAT_TIMBER);
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, pal.woodDark, MAT_TIMBER);
  }
  for (const [mz, col] of [[60, PAL.indigoCloth], [148, PAL.ochreRed]]) {
    g.box(B - 14, FLOOR1_Y + 1, mz - 10, B - 6, FLOOR1_Y + 16, mz + 10, pal.woodDark, MAT_TIMBER);
    g.box(B - 13, FLOOR1_Y + 6, mz - 8, B - 7, FLOOR1_Y + 10, mz + 8, col, MAT_SILK);
    g.box(B - 13, FLOOR1_Y + 12, mz - 8, B - 7, FLOOR1_Y + 15, mz + 8, PAL.moonWhite, MAT_FABRIC);
  }
  // Continuous solid oak staircase along West wall (1F -> 2F)
  for (let step = 0; step < 27; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, pal.woodOak, MAT_TIMBER);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 70, A + 17, FLOOR2_Y + 1, 100);
  g.box(A + 18, FLOOR2_Y + 1, 70, A + 19, FLOOR2_Y + 10, 100, pal.woodDark, MAT_TIMBER);

  // Story 2: 3 Heavy Timber Weaving Looms
  buildHeavyWeavingLoom(g, 96, 62, FLOOR2_Y, PAL.indigoCloth, pal);
  buildHeavyWeavingLoom(g, 134, 104, FLOOR2_Y, PAL.ochreRed, pal);
  buildHeavyWeavingLoom(g, 96, 144, FLOOR2_Y, PAL.moonWhite, pal);

  // Warm interior chandeliers
  for (const lz of [76, 132]) {
    g.box(MID_X, FLOOR2_Y - 10, lz, MID_X, FLOOR2_Y - 2, lz, PAL.iron, MAT_IRON);
    g.box(MID_X - 2, FLOOR2_Y - 12, lz - 2, MID_X + 2, FLOOR2_Y - 10, lz + 2, PAL.lamp, MAT_LAMP);
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, PAL.iron, MAT_IRON);
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PAL.lamp, MAT_LAMP);
  }

  // Stamp 1x1x1 brass pin collars for all 12 hanging dyed cloth bolts (`pinGap = 0.00`)
  for (const cs of clothSpecs) {
    stampClothBoltCollars(g, cs);
  }

  // Exact post-sculpt occupied bounds for 0.0000m glass & cloth parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ]);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        rawPanes.map((p) =>
          Object.freeze({
            position: toLocal(p.gx, p.gy, p.gz),
            size: Object.freeze([r4(p.size[0]), r4(p.size[1])]),
            rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
            tint: p.tint,
          }),
        ),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        clothSpecs.map((cs, idx) => {
          const rotY = cs.axis === 'z'
            ? (cs.outDir > 0 ? 0 : Math.PI)
            : (cs.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          return Object.freeze({
            kind: 'bunting',
            position: toLocal(
              cs.axis === 'x' ? cs.barCoord + 0.5 : cs.u + 0.5,
              cs.rodY - cs.hVox * 0.5,
              cs.axis === 'z' ? cs.barCoord + 0.5 : cs.u + 0.5,
            ),
            size: Object.freeze([r4(cs.wVox * VS), r4(cs.hVox * VS)]),
            rotation: Object.freeze([0, Number(rotY.toFixed(6)), 0]),
            tint: cs.tint,
            pin: 'top',
            amplitude: 0.06,
            phase: +(idx * 0.55).toFixed(3),
          });
        }),
      );

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: r4(GRADE * VS),
    skirtStyle: 'dressed_stone_dyeworks_and_vat_terrace',
    recessedDyeVats: true,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Strict single guarded Y-shift by MIN_Y (-0.875m)
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += MIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + MIN_Y).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + MIN_Y).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y + MIN_Y).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +(handle.bounds.max.y + MIN_Y).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
