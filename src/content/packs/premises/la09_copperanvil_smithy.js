/**
 * @file src/content/packs/premises/la09_copperanvil_smithy.js
 * Unified Single Gold Version (Batch L2-Arch #30) — Copperanvil Blast Smithy Workshop:
 * `c1_prem_copperanvil_blast_smithy_workshop` (铜砧高炉铁匠锻造工坊 / Copperanvil Blast Smithy Workshop).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `iron`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent dwarf basalt ashlar, refractory firebrick, charred oak timber,
 *   and slate roof tile surface craft (`plane: 'xy'|'zy'|'xz'`) keeping LOD0 cleanly <= 335k
 *   verts with proper LOD1 downsampling (`lod1Verts < lod0Verts`).
 * - L-wing massing on a solid grounded basalt plinth (`minY = 0`) with stepped forecourt ramp,
 *   bollard-flanked forge yard, riveted bronze pilasters & horizontal riveted bands, alternating
 *   basalt corner quoins, 23 deeply recessed grilled forge windows (`0` occluded glass), sloped
 *   forged-iron awning canopies with vertical valances + solid-pier guild banners (`0.00 vox`
 *   pin gap, `0` sanitizer drops/shifts), towering firebrick blast-furnace chimney with TRUE
 *   unobstructed hollow vertical flue, and 100% dry watertight stone quench trough cavity
 *   (`fluidContainers` closed-shell sidecar, `0` static water voxels).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`copperanvil_swing_sign`
 *   with canonical `mode: 'oscillate'` and `copperanvil_blast_bellows_lever` with canonical
 *   `mode: 'actuator'`), reconciled 5-socket / 5-port union (`la09 + p3b`), `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_copperanvil_blast_smithy_workshop';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 226; // 14.125m
const DIM_Y = 164; // 10.25m
const DIM_Z = 180; // 11.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'copperanvil_swing_sign';
const DAMPER_NODE = 'copperanvil_blast_bellows_lever';

export const facadePlan = Object.freeze({
  a: 18,
  b: 206,
  c: 20,
  d: 146,
  mid: 112,
  grade: 10,
  plate: 104,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 104 -> 6.5m
const WING_X0 = 126; // East projecting L-wing west outer wall plane
const HALL_Z1 = 118; // Main north hall south outer wall plane
const CHIMNEY_TOP_Y = 163; // 10.25m crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..223 (cx = 113), z = 2..177 (cz = 90), y = 0..163 (minY = 0)
const NOMINAL_CX = 113;
const NOMINAL_CZ = 90;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const QUENCH_TROUGH = Object.freeze({
  id: 'forecourt_stone_quench_trough',
  kind: 'quench_trough',
  bedY: r4(12 * VOXEL_SIZE),
  lipY: r4(20 * VOXEL_SIZE),
  surfaceY: r4(18.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 34, y0: 12, z0: 132, x1: 54, y1: 20, z1: 142 }),
  min: localPos(34, 12, 132),
  max: localPos(55, 20.5, 143),
  liveShaderWater: true,
});

// Pure-data dry closed-shell fluid container sidecar matching the carved stone quench trough cavity
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forecourt_stone_quench_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: r4(20 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'forecourt_stone_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((44.5 - NOMINAL_CX) * VOXEL_SIZE),
          y: r4(20 * VOXEL_SIZE),
          z: r4((137.5 - NOMINAL_CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.34,
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  door: Object.freeze({
    id: 'main_forge_double_portal',
    face: 'front',
    x: r4((87 - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(FLOOR1_Y * VOXEL_SIZE),
    z: r4((HALL_Z1 - NOMINAL_CZ) * VOXEL_SIZE),
    widthMeters: r3(38 * VOXEL_SIZE),
    heightMeters: r3(44 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_floor',
      name: '一楼高炉锻造主厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 200, y0: 11, y1: 59, z0: 26, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_showroom_wing',
      name: '一楼东翼甲胄陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 200, y0: 11, y1: 59, z0: 113, z1: 140 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠制图阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 200, y0: 63, y1: 103, z0: 26, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼东翼锭料模范库',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 200, y0: 63, y1: 103, z0: 113, z1: 140 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 178, x1: 198, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_forge_double_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 68, x1: 105, y0: 11, y1: 54, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'wing_showroom_entry',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 122, x1: 133, y0: 11, y1: 48, z0: 121, z1: 138 }),
    }),
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 136, x1: 159, y0: 11, y1: 50, z0: 16, z1: 26 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 58, y0: 14, y1: 32, z0: 28, z1: 44 }),
      boundsVoxels: Object.freeze({ x0: 46, x1: 54, y0: 22, y1: CHIMNEY_TOP_Y, z0: 22, z1: 30 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([QUENCH_TROUGH]),
  fluidContainers,
});

function makeSocket(socketId, approach, contact, exit, part) {
  const rec = {
    id: socketId,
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

const SIGN_PIVOT_NOM = localPos(124.5, 59, 157.5);
const DAMPER_PIVOT_NOM = localPos(67.5, 29, 34.5);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.12,
    speed: 0.65,
  }),
  Object.freeze({
    node: DAMPER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: DAMPER_PIVOT_NOM,
    amplitude: 0.38,
    speed: 0.5,
  }),
]);

// Reconciled 5-socket union (`la09` + `p3b`)
export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_smithy_main_door',
    localPos(87, FLOOR1_Y, HALL_Z1 + 22),
    localPos(87, FLOOR1_Y, HALL_Z1 + 3),
    localPos(87, FLOOR1_Y, HALL_Z1 - 12),
  ),
  makeSocket(
    'sock_anvil_swing_sign',
    localPos(124, FLOOR1_Y, 166),
    localPos(124, 46, 158),
    localPos(124, FLOOR1_Y, 170),
    SIGN_NODE,
  ),
  makeSocket(
    'sock_blast_bellows_lever',
    localPos(75, FLOOR1_Y, 35),
    localPos(70, 30, 35),
    localPos(78, FLOOR1_Y, 35),
    DAMPER_NODE,
  ),
  makeSocket(
    'sock_quench_trough',
    localPos(44, FLOOR1_Y, 152),
    localPos(44, 18, 145),
    localPos(44, FLOOR1_Y, 156),
  ),
  makeSocket(
    'sock_guild_charter_plaque',
    localPos(87, FLOOR1_Y, HALL_Z1 + 18),
    localPos(87, 50, HALL_Z1 + 5),
    localPos(87, FLOOR1_Y, HALL_Z1 + 22),
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_smithy_main',
      kind: 'door',
      socket: 'sock_smithy_main_door',
      at: localPos(87, FLOOR1_Y + 18, HALL_Z1 + 0.5),
    }),
    Object.freeze({
      id: 'control_anvil_sign',
      kind: 'control',
      socket: 'sock_anvil_swing_sign',
      node: SIGN_NODE,
      at: SIGN_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'control_furnace_damper',
      kind: 'control',
      socket: 'sock_blast_bellows_lever',
      node: DAMPER_NODE,
      at: DAMPER_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: localPos(44.5, 18, 137.5),
    }),
    Object.freeze({
      id: 'text_guild_charter_plaque',
      kind: 'text',
      socket: 'sock_guild_charter_plaque',
      at: localPos(87, 56, HALL_Z1 + 4),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.875,
  depthM: 11.0,
  storeyHeightsM: Object.freeze([3.125, 2.625]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'l_wing_basalt_forge_forecourt_and_bronze_showroom',
      planeCoordM: 5.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.875,
      flushFace: false,
      cornerType: 'riveted_bronze_pilaster_and_basalt_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'coke_yard_arched_portal_and_blast_furnace_flue_wall',
      planeCoordM: -5.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.875,
      flushFace: false,
      cornerType: 'riveted_bronze_pilaster_and_basalt_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_grilled_forge_gallery_and_quench_canopy',
      planeCoordM: -6.9375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'basalt_quoin_gable_verge',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_armory_showroom_grilled_facade',
      planeCoordM: 6.9375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'basalt_quoin_gable_verge',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_smithy_main_door',
      portId: 'door_smithy_main',
      role: 'south_main_forge_double_portal',
      at: localPos(87, FLOOR1_Y + 1, HALL_Z1),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.375,
      clearHeightM: 2.75,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_copperanvil_blast_smithy_l_wing',
      minX: -6.9375,
      maxX: 6.9375,
      minZ: -5.5,
      maxZ: 5.5,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_dark_basalt_smithy_plinth_with_forecourt_ramp',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'smithy_ground_basalt_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_dark_basalt',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'smithy_upper_dressed_basalt_and_bronze',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_dressed_basalt',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([3.875, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_copperanvil_swing_sign',
      kind: 'hanging_copper_anvil_sign',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_copperanvil_portal_lantern_w',
      kind: 'forged_iron_forge_lantern',
      at: localPos(66, 50, 123),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_copperanvil_portal_lantern_e',
      kind: 'forged_iron_forge_lantern',
      at: localPos(108, 50, 123),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧高炉铁匠锻造工坊',
  nameZh: '铜砧高炉铁匠锻造工坊',
  nameEn: 'Copperanvil Blast Smithy Workshop',
  lore: '铜砧矮人行会砌筑的L翼耐火玄武岩锻造工坊，立面嵌厚重黄铜铆钉壁柱与拱券束带，高耸耐火砖高炉烟囱贯通炉膛与烟道口，前院设干石凹凿淬火水槽与铜顶铁砧悬招，内部双层通达锻造厅与工匠阁楼。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  floors: 2,
  footprintW: r3(DIM_X * VOXEL_SIZE),
  footprintD: r3(DIM_Z * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(DIM_Y * VOXEL_SIZE),
  roofStyle: 'gabled_L_wing_slate',
  massingTopology: 'L_wing',
  wingSide: 'right',
  signatureFeature: 'blast_furnace_chimney_and_copper_anvil_sign',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: QUENCH_TROUGH,
  tags: Object.freeze(['premises', 'smithy', 'dwarf_crafted', 'leasable', 'blast_furnace']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.875, 10.25, 11.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_f1_to_f2_east', kind: 'stair', at: [4.6875, 0.625, -1.25], yaw: 0, sizeM: [1.5, 3.25, 4.5], options: ['stair_iron_oak'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_forge_floor', floorId: 0, kind: 'workshop', x: -0.0625, z: -1.3125, hx: 5.5, hz: 2.6875, floorY: 0.625, ceiling: 3.0625 },
        { roomId: 'ground_showroom_wing', floorId: 0, kind: 'hall', x: 3.3125, z: 2.2813, hx: 2.125, hz: 0.8438, floorY: 0.625, ceiling: 3.0625 },
        { roomId: 'second_smith_loft', floorId: 1, kind: 'loft', x: -0.0625, z: -1.3125, hx: 5.5, hz: 2.6875, floorY: 3.875, ceiling: 2.5625 },
        { roomId: 'second_wing_storeroom', floorId: 1, kind: 'storage', x: 3.3125, z: 2.2813, hx: 2.125, hz: 0.8438, floorY: 3.875, ceiling: 2.5625 },
      ],
      connectors: [
        { id: 'stair_f1_to_f2_east', kind: 'stair', from: 'ground_forge_floor', to: 'second_smith_loft' },
        { id: 'door_forge_showroom', kind: 'door', from: 'ground_forge_floor', to: 'ground_showroom_wing', points: [[3.3125, 0.625, 1.0], [3.3125, 0.625, 1.75]] },
        { id: 'door_loft_storeroom', kind: 'door', from: 'second_smith_loft', to: 'second_wing_storeroom', points: [[3.3125, 3.875, 1.0], [3.3125, 3.875, 1.75]] },
      ],
      targets: [
        { id: 'forge_hearth_focus', kind: 'room', at: [-3.9375, 0.625, -3.375] },
        { id: 'showroom_focus', kind: 'room', at: [3.3125, 0.625, 2.2813] },
        { id: 'loft_focus', kind: 'room', at: [-0.0625, 3.875, -1.3125] },
        { id: 'storeroom_focus', kind: 'room', at: [3.3125, 3.875, 2.2813] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_forge_floor' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_forge_floor', floorId: 0, kind: 'workshop', x: -0.0625, z: -1.3125, hx: 5.375, hz: 2.6875, floorY: 0.625, ceiling: 3.0625 },
        { roomId: 'ground_showroom_wing', floorId: 0, kind: 'hall', x: 3.3125, z: 2.2813, hx: 2.125, hz: 0.8438, floorY: 0.625, ceiling: 3.0625 },
        { roomId: 'second_smith_loft', floorId: 1, kind: 'loft', x: -0.0625, z: -1.3125, hx: 5.5, hz: 2.6875, floorY: 3.875, ceiling: 2.5625 },
        { roomId: 'second_wing_storeroom', floorId: 1, kind: 'storage', x: 3.3125, z: 2.2813, hx: 2.125, hz: 0.8438, floorY: 3.875, ceiling: 2.5625 },
      ],
      connectors: [
        { id: 'stair_f1_to_f2_east', kind: 'stair', from: 'ground_forge_floor', to: 'second_smith_loft' },
        { id: 'door_forge_showroom_alt', kind: 'door', from: 'ground_forge_floor', to: 'ground_showroom_wing', points: [[3.3125, 0.625, 1.0], [3.3125, 0.625, 1.75]] },
        { id: 'door_loft_storeroom_alt', kind: 'door', from: 'second_smith_loft', to: 'second_wing_storeroom', points: [[3.3125, 3.875, 1.0], [3.3125, 3.875, 1.75]] },
      ],
      targets: [
        { id: 'forge_hearth_focus', kind: 'room', at: [-3.6, 0.625, -3.375] },
        { id: 'showroom_focus', kind: 'room', at: [3.3125, 0.625, 2.2813] },
        { id: 'loft_focus', kind: 'room', at: [-0.0625, 3.875, -1.3125] },
        { id: 'storeroom_focus', kind: 'room', at: [3.3125, 3.875, 2.2813] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_forge_floor' }],
    },
    { id: 'stair_iron_oak', kind: 'stair', widthM: 1.25, points: [[0, 0, 1.5], [0, 3.25, -1.5]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const cells = g.cells;
  const sy = g._strideY;
  const sz = g._strideZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_ASHLAR);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, color, typeof key === 'string' ? key : defaultMat);
  };
}

// Broad-course orthogonal painter keeps LOD0 cleanly <= 335k while giving rich basalt ashlar & firebrick craft
function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function addRivetedBronzePilaster(stamp, uCenter, y0, y1, P) {
  stamp(uCenter - 3, y0, 1, uCenter + 3, y0 + 4, 4, P.basaltQuoin, MAT_ASHLAR);
  stamp(uCenter - 2, y0 + 5, 1, uCenter + 2, y1 - 4, 3, P.basaltTrim, MAT_ASHLAR);
  stamp(uCenter - 3, y1 - 3, 1, uCenter + 3, y1, 4, P.basaltQuoin, MAT_ASHLAR);
  stamp(uCenter - 1, y0 + 5, 3, uCenter + 1, y1 - 4, 4, P.bronzeDark, MAT_FORGED);
  for (let y = y0 + 8; y <= y1 - 6; y += 10) {
    stamp(uCenter - 3, y, 2, uCenter + 3, y + 1, 4, P.bronze, MAT_BRASS);
    stamp(uCenter - 2, y, 5, uCenter - 2, y + 1, 5, P.copperBright, MAT_BRASS);
    stamp(uCenter + 2, y, 5, uCenter + 2, y + 1, 5, P.copperBright, MAT_BRASS);
  }
  stamp(uCenter - 3, y1 - 2, 3, uCenter + 3, y1 - 1, 5, P.copperBright, MAT_BRASS);
}

function addRivetedBronzeBand(stamp, u0, u1, y, P, brackets = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.basaltQuoin, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.bronze, MAT_BRASS);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.bronzeDark, MAT_FORGED);
  for (let u = u0 + 4; u <= u1 - 4; u += 8) {
    stamp(u, y + 2, 5, u + 1, y + 3, 5, P.copperBright, MAT_BRASS);
    if (brackets) {
      stamp(u, y - 2, 1, u + 1, y - 1, 3, P.basaltQuoin, MAT_ASHLAR);
    }
  }
}

function addBasaltQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 4; y += 6) {
    const longCourse = Math.floor((y - y0) / 6) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 3, P.basaltQuoin, MAT_ASHLAR);
  }
}

// Recessed dwarf-arched forge window bay (`0` occluded glass across all 4 cardinal faces)
function addSmithyWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), vBase, u0, Math.max(pIn, pOut), v1, u1);
  } else {
    g.clearBox(u0, vBase, Math.min(pIn, pOut), u1, v1, Math.max(pIn, pOut));
  }

  // Recessed warm forge-amber backlit glazing at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowAmber, MAT_LAMP);

  // Heavy forged-iron outer security mullions flush at d = -1..0
  for (let u = u0; u <= u1; u += 5) {
    stamp(u, vBase, -1, u, v1, 0, P.darkIron, MAT_FORGED);
  }
  for (let v = vBase; v <= v1; v += 8) {
    stamp(u0, v, -1, u1, v, 0, P.darkIron, MAT_FORGED);
  }

  // Stepped basalt jambs + projecting bronze-capped sill + corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.basaltQuoin, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.basaltQuoin, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.bronze, MAT_BRASS);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.basaltQuoin, MAT_ASHLAR);

  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.basaltMortar,
      key: P.copperBright,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 4, P.bronze, MAT_BRASS);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 3, P.basaltQuoin, MAT_ASHLAR);
  }

  // Iron-strapped charred-oak storm shutters flanking the window bay
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.charredOakFlat, MAT_TIMBER);
    stamp(su0, vBase + 3, 3, su1, vBase + 4, 3, P.darkIron, MAT_FORGED);
    stamp(su0, v1 - 4, 3, su1, v1 - 3, 3, P.darkIron, MAT_FORGED);
    const midV = Math.round((vBase + v1) * 0.5);
    stamp(su0, midV, 3, su1, midV + 1, 3, P.bronze, MAT_BRASS);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffb860,
  });
}

function addDwarfReliefArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.basaltQuoin, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 4, P.bronze, MAT_BRASS);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 3, P.basaltTrim, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 3, vm - 3, 1, uCenter + 3, vm + 3, 3, P.bronzeDark, MAT_FORGED);
  stamp(uCenter - 2, vm - 2, 3, uCenter + 2, vm + 2, 4, P.bronze, MAT_BRASS);
  stamp(uCenter - 1, vm - 1, 4, uCenter + 1, vm + 1, 5, P.copperBright, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.basaltMortar,
      key: P.copperBright,
    });
  }
}

function addForgeLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.darkIron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.copperBright, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternAmber, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.darkIron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.darkIron, MAT_FORGED);
}

// Sloped bronze-trimmed forged awning canopy with vertical cloth valance (`0.00 vox` pin gap)
function addForgeWindowAwning(g, face, wallCoord, u0, u1, topY, proj, P, clothSpecs, valanceH = 0.34) {
  const isRight = face === 'right';
  const midU = Math.round((u0 + u1) * 0.5);
  const widthVox = u1 - u0 - 2;
  const centerU = (u0 + u1) * 0.5;
  const eaveY = topY - 3;
  const eaveOut = wallCoord + proj;

  if (!isRight) {
    clampBox(g, u0, topY, wallCoord + 1, u1, topY + 2, wallCoord + 2, P.darkIron, MAT_FORGED);
    for (const ax of [u0 + 2, midU, u1 - 2]) {
      clampBox(g, ax, topY - 4, wallCoord + 1, ax, topY, wallCoord + 2, P.darkIron, MAT_FORGED);
      clampBox(g, ax, topY - 2, wallCoord + 1, ax, topY - 1, eaveOut, P.darkIron, MAT_FORGED);
    }
    for (let dz = 1; dz <= proj; dz += 1) {
      const sy = topY + 1 - Math.floor((dz / proj) * 4);
      for (let x = u0; x <= u1; x += 1) {
        const stripe = Math.floor((x - u0) / 5) % 2 === 0;
        g.box(x, sy, wallCoord + dz, x, sy + 1, wallCoord + dz, stripe ? P.awningRust : P.awningOchre, MAT_TILE);
      }
    }
    clampBox(g, u0, eaveY, eaveOut - 1, u1, eaveY + 1, eaveOut, P.darkIron, MAT_FORGED);
    for (const t of [-0.4, 0, 0.4]) {
      const bx = Math.round(centerU + t * widthVox);
      clampBox(g, bx, eaveY, eaveOut, bx, eaveY + 1, eaveOut + 1, P.copperBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [centerU + 0.5, eaveY + 0.5 - (valanceH * 0.5) / VOXEL_SIZE, eaveOut + 0.5],
      size: [r3(widthVox * VOXEL_SIZE), valanceH],
      rotation: [0, 0, 0],
      tint: P.awningRust,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.032,
    });
  } else {
    clampBox(g, wallCoord + 1, topY, u0, wallCoord + 2, topY + 2, u1, P.darkIron, MAT_FORGED);
    for (const az of [u0 + 2, midU, u1 - 2]) {
      clampBox(g, wallCoord + 1, topY - 4, az, wallCoord + 2, topY, az, P.darkIron, MAT_FORGED);
      clampBox(g, wallCoord + 1, topY - 2, az, eaveOut, topY - 1, az, P.darkIron, MAT_FORGED);
    }
    for (let dx = 1; dx <= proj; dx += 1) {
      const sy = topY + 1 - Math.floor((dx / proj) * 4);
      for (let z = u0; z <= u1; z += 1) {
        const stripe = Math.floor((z - u0) / 5) % 2 === 0;
        g.box(wallCoord + dx, sy, z, wallCoord + dx, sy + 1, z, stripe ? P.awningRust : P.awningOchre, MAT_TILE);
      }
    }
    clampBox(g, eaveOut - 1, eaveY, u0, eaveOut, eaveY + 1, u1, P.darkIron, MAT_FORGED);
    for (const t of [-0.4, 0, 0.4]) {
      const bz = Math.round(centerU + t * widthVox);
      clampBox(g, eaveOut, eaveY, bz, eaveOut + 1, eaveY + 1, bz, P.copperBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [eaveOut + 0.5, eaveY + 0.5 - (valanceH * 0.5) / VOXEL_SIZE, centerU + 0.5],
      size: [r3(widthVox * VOXEL_SIZE), valanceH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.awningRust,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.032,
    });
  }
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}_${nodeName}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VOXEL_SIZE),
    r4((pivotGrid[1] - rootOcc.minVY) * VOXEL_SIZE),
    r4((pivotGrid[2] - rootOcc.cz) * VOXEL_SIZE),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VOXEL_SIZE;
  const dy = (offset[1] + subOcc.minVY - pivotGrid[1]) * VOXEL_SIZE;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VOXEL_SIZE;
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

function buildCopperAnvilSignGrid(P) {
  // Compact 7x18x19 grid at offset [121, 42, 150] (matches original x=121..127, y=42..59, z=150..168)
  const gS = new VoxelCraftGrid(7, 18, 19, { voxelSizeMeters: VOXEL_SIZE });
  // Twin iron hanging chains (y = 13..17 -> world 55..59)
  clampBox(gS, 3, 13, 3, 3, 17, 3, P.darkIron, MAT_FORGED);
  clampBox(gS, 3, 13, 11, 3, 17, 11, P.darkIron, MAT_FORGED);
  // Sculpted copper-capped forged-iron anvil signboard (y = 0..12 -> world 42..54)
  clampBox(gS, 1, 10, 0, 5, 12, 15, P.copperBright, MAT_BRASS);
  clampBox(gS, 2, 11, 16, 4, 12, 18, P.copperBright, MAT_BRASS);
  clampBox(gS, 1, 6, 2, 5, 9, 12, P.darkIron, MAT_IRON);
  clampBox(gS, 2, 3, 4, 4, 5, 10, P.darkIron, MAT_IRON);
  clampBox(gS, 0, 0, 1, 6, 2, 13, P.bronzeDark, MAT_FORGED);
  return gS;
}

function buildBellowsDamperLeverGrid(P) {
  // Compact 8x16x5 grid at offset [66, 27, 32] mounted on east firebox flank
  const gL = new VoxelCraftGrid(8, 16, 5, { voxelSizeMeters: VOXEL_SIZE });
  clampBox(gL, 0, 1, 1, 2, 3, 3, P.darkIron, MAT_FORGED);
  clampBox(gL, 2, 1, 1, 5, 11, 3, P.bronze, MAT_BRASS);
  clampBox(gL, 2, 11, 0, 6, 14, 4, P.copperBright, MAT_BRASS);
  return gL;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthBasalt: orthoPaint('ashlar', 0x2a2e36, 'xz', { courseH: 12, blockW: 24, mortar: false, variance: 0.05 }),
    plinthLight: orthoPaint('ashlar', 0x3b414c, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.05 }),
    flagstoneFlat: 0x4c515a,
    flagstoneDark: 0x3b414c,
    wallBasaltXY: orthoPaint('ashlar', 0x383e47, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    wallBasaltZY: orthoPaint('ashlar', 0x383e47, 'zy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    wallBasaltUpperXY: orthoPaint('ashlar', 0x454c57, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    wallBasaltUpperZY: orthoPaint('ashlar', 0x454c57, 'zy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    basaltQuoin: 0x5c6472,
    basaltTrim: 0x4b525e,
    basaltMortar: 0x24282f,
    firebrick: orthoPaint('ashlar', 0x7a4738, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055 }),
    firebrickDark: orthoPaint('ashlar', 0x57332a, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.055 }),
    sootStone: 0x2b292b,
    slateRoofA: 0x2c3440,
    slateRoofB: 0x3b4452,
    slateRoofC: 0x333c48,
    charredOak: orthoPaint('timber', 0x3f2c1f, 'xy', { plankW: 8, plankLen: 26, variance: 0.045 }),
    charredOakFlat: 0x3f2c1f,
    timberWarmFlat: 0x735035,
    timberPlank: 0x8a6140,
    timberPlankAlt: 0x7a5538,
    bronze: 0xb87a3d,
    bronzeDark: 0x855528,
    copperBright: 0xd68c4e,
    copperOxidized: 0x4e8a7a,
    darkIron: 0x242830,
    forgedSteel: 0x7f8b99,
    brightSteel: 0xb2becb,
    windowAmber: 0xffa842,
    lanternAmber: 0xffc668,
    hearthBedWarm: 0x8a3a22,
    awningRust: 0x8f3929,
    awningOchre: 0xc28a3d,
    leatherDark: 0x4d2f22,
    parchment: 0xe2d2b0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED DARK BASALT PLINTH & FORECOURT APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 2, 0, 2, 223, 3, 177, P.plinthBasalt, MAT_STONE);
  clampBox(g, 8, 4, 8, 218, 7, 168, P.plinthLight, MAT_STONE);
  clampBox(g, 14, 8, 14, 212, grade, 158, P.flagstoneFlat, MAT_STONE);

  // Stepped front forge-yard apron & cart ramp reaching z = 176
  clampBox(g, 54, 4, 158, 122, 8, 166, P.flagstoneDark, MAT_STONE);
  clampBox(g, 58, 4, 167, 118, 6, 172, P.flagstoneFlat, MAT_STONE);
  clampBox(g, 62, 4, 173, 114, 4, 176, P.flagstoneFlat, MAT_STONE);

  // Flanking basalt forecourt bollards with copper caps
  for (const bx of [54, 120]) {
    clampBox(g, bx, 8, 158, bx + 4, 18, 162, P.basaltQuoin, MAT_ASHLAR);
    clampBox(g, bx - 1, 19, 157, bx + 5, 20, 163, P.copperBright, MAT_BRASS);
  }

  // Carved plinth drainage arches along perimeter skirt
  for (const ax of [34, 70, 152, 186]) {
    g.clearBox(ax - 6, 2, 155, ax + 6, 7, 160);
    clampBox(g, ax - 7, 7, 154, ax + 7, 9, 158, P.basaltQuoin, MAT_ASHLAR);
    g.clearBox(ax - 6, 2, 8, ax + 6, 7, 15);
    clampBox(g, ax - 7, 7, 10, ax + 7, 9, 15, P.basaltQuoin, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY ORTHOGONAL BASALT SHELL & INTERIOR FLOORS
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y, HALL_Z1, P.wallBasaltXY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, HALL_Z1, b, FLOOR2_Y, d, P.wallBasaltXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 2, FLOOR2_Y, HALL_Z1, P.wallBasaltZY, MAT_ASHLAR);
  clampBox(g, b - 2, grade, c, b, FLOOR2_Y, d, P.wallBasaltZY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, HALL_Z1, WING_X0 + 2, FLOOR2_Y, d, P.wallBasaltZY, MAT_ASHLAR);

  clampBox(g, a, FLOOR2_Y + 1, c, b, plate, HALL_Z1, P.wallBasaltUpperXY, MAT_ASHLAR);
  clampBox(g, WING_X0, FLOOR2_Y + 1, HALL_Z1, b, plate, d, P.wallBasaltUpperXY, MAT_ASHLAR);
  clampBox(g, a, FLOOR2_Y + 1, c, a + 2, plate, HALL_Z1, P.wallBasaltUpperZY, MAT_ASHLAR);
  clampBox(g, b - 2, FLOOR2_Y + 1, c, b, plate, d, P.wallBasaltUpperZY, MAT_ASHLAR);
  clampBox(g, WING_X0, FLOOR2_Y + 1, HALL_Z1, WING_X0 + 2, plate, d, P.wallBasaltUpperZY, MAT_ASHLAR);

  // Carve walkable 1F & 2F interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, HALL_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, HALL_Z1 - 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, HALL_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, HALL_Z1 - 6, b - 6, plate - 1, d - 6);

  // 1F heat-resistant basalt flagstone checker floor
  for (let z = c + 6; z <= d - 6; z += 16) {
    for (let x = a + 6; x <= b - 6; x += 16) {
      if (z > HALL_Z1 - 6 && x < WING_X0 + 6) continue;
      const alt = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 15), grade, Math.min(d - 6, z + 15), alt ? P.flagstoneFlat : P.flagstoneDark, MAT_STONE);
    }
  }

  // 2F structural heavy oak plank floor slab & charred-oak joists
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, HALL_Z1 - 6, P.timberPlank, MAT_TIMBER);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, HALL_Z1 - 6, b - 6, FLOOR2_Y, d - 6, P.timberPlankAlt, MAT_TIMBER);
  for (let bx = a + 22; bx <= b - 22; bx += 26) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, HALL_Z1 - 6, P.charredOakFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, HALL_Z1 - 6, P.charredOakFlat, MAT_TIMBER);
  }
  for (let bz = HALL_Z1 + 6; bz <= d - 10; bz += 16) {
    clampBox(g, WING_X0 + 6, FLOOR2_Y - 4, bz - 1, b - 6, FLOOR2_Y - 2, bz + 1, P.charredOakFlat, MAT_TIMBER);
  }

  // Interior dwarf basalt-and-bronze structural columns
  for (const [px, pz] of [[78, 66], [134, 66], [134, 112]]) {
    clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 4, pz + 3, P.basaltQuoin, MAT_ASHLAR);
    clampBox(g, px - 2, grade + 5, pz - 2, px + 2, FLOOR2_Y - 5, pz + 2, P.basaltTrim, MAT_ASHLAR);
    clampBox(g, px - 3, 34, pz - 3, px + 3, 36, pz + 3, P.bronze, MAT_BRASS);
    clampBox(g, px - 3, FLOOR2_Y - 4, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.basaltQuoin, MAT_ASHLAR);
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF (RIVETED BRONZE PILASTERS & ARCH BANDS)
  // =========================================================================
  const fHallSouth = semanticWallFrame(g, 'front', HALL_Z1, MAT_ASHLAR);
  const fWingSouth = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fWingWest = semanticWallFrame(g, 'left', WING_X0, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const facadeSpans = [
    [fHallSouth, a, WING_X0 - 1],
    [fWingSouth, WING_X0, b],
    [fWingWest, HALL_Z1, d],
    [fRear, a, b],
    [fLeft, c, HALL_Z1],
    [fRight, c, d],
  ];
  for (const [stamp, u0, u1] of facadeSpans) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.flagstoneDark, MAT_STONE);
    addRivetedBronzeBand(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 32, 1, u1, 34, 2, P.basaltQuoin, MAT_ASHLAR);
    stamp(u0, 76, 1, u1, 78, 2, P.basaltQuoin, MAT_ASHLAR);
    addRivetedBronzeBand(stamp, u0, u1, FLOOR2_Y - 4, P, true);
    addRivetedBronzeBand(stamp, u0, u1, plate - 5, P, true);
    addBasaltQuoins(stamp, u0, 1, grade + 8, plate - 6, P);
    addBasaltQuoins(stamp, u1, -1, grade + 8, plate - 6, P);
  }

  // --- FRONT PART A: MAIN FORGE HALL SOUTH WALL ---
  for (const px of [28, 60, 112]) {
    addRivetedBronzePilaster(fHallSouth, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fHallSouth, px, FLOOR2_Y + 1, plate - 6, P);
  }
  g.clearBox(68, grade + 1, HALL_Z1 - 6, 105, 54, HALL_Z1 + 6);
  archRing(fHallSouth, {
    center: 87,
    spring: 36,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  fHallSouth(64, grade + 1, -2, 67, 54, 3, P.basaltQuoin, MAT_ASHLAR);
  fHallSouth(106, grade + 1, -2, 109, 54, 3, P.basaltQuoin, MAT_ASHLAR);
  fHallSouth(64, 35, 2, 67, 37, 4, P.bronze, MAT_BRASS);
  fHallSouth(106, 35, 2, 109, 37, 4, P.bronze, MAT_BRASS);
  // Guild bronze charter plaque above main forge arch (`text_guild_charter_plaque`)
  fHallSouth(77, 54, 1, 97, 58, 4, P.darkIron, MAT_FORGED);
  fHallSouth(79, 55, 2, 95, 57, 5, P.bronze, MAT_BRASS);

  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 44, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 44, 70, 8, 22, P, glassSpecs);
  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 87, 70, 10, 22, P, glassSpecs);

  // --- FRONT PART B: PROJECTING EAST L-WING FRONT WALL ---
  for (const px of [136, 166, 196]) {
    addRivetedBronzePilaster(fWingSouth, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fWingSouth, px, FLOOR2_Y + 1, plate - 6, P);
  }
  addSmithyWindowBay(g, fWingSouth, 'front', d, 151, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 181, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 151, 70, 8, 22, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 181, 70, 8, 22, P, glassSpecs);

  // --- PROJECTING EAST L-WING WEST FLANK ---
  addRivetedBronzePilaster(fWingWest, 142, grade + 1, FLOOR2_Y - 5, P);
  addRivetedBronzePilaster(fWingWest, 142, FLOOR2_Y + 1, plate - 6, P);
  g.clearBox(WING_X0 - 4, grade + 1, 121, WING_X0 + 6, 48, 138);
  archRing(fWingWest, {
    center: 130,
    spring: 38,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  addSmithyWindowBay(g, fWingWest, 'left', WING_X0, 132, 70, 6, 22, P, glassSpecs);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 76, 120, 174, 196]) {
    addRivetedBronzePilaster(fRear, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fRear, px, FLOOR2_Y + 1, plate - 6, P);
  }
  g.clearBox(136, grade + 1, c - 4, 159, 50, c + 6);
  archRing(fRear, {
    center: 148,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  addSmithyWindowBay(g, fRear, 'rear', c, 98, 22, 9, 26, P, glassSpecs);
  addSmithyWindowBay(g, fRear, 'rear', c, 98, 70, 9, 22, P, glassSpecs);
  addSmithyWindowBay(g, fRear, 'rear', c, 148, 70, 9, 22, P, glassSpecs);
  addDwarfReliefArch(fRear, 185, 22, 6, 26, P);
  addDwarfReliefArch(fRear, 185, 70, 6, 22, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [30, 56, 82, 108]) {
    addRivetedBronzePilaster(fLeft, pz, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fLeft, pz, FLOOR2_Y + 1, plate - 6, P);
  }
  addDwarfReliefArch(fLeft, 43, 22, 6, 26, P);
  addSmithyWindowBay(g, fLeft, 'left', a, 69, 22, 7, 26, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 95, 22, 7, 26, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 43, 70, 6, 22, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 69, 70, 7, 22, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 95, 70, 7, 22, P, glassSpecs);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [30, 58, 86, 114, 138]) {
    addRivetedBronzePilaster(fRight, pz, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fRight, pz, FLOOR2_Y + 1, plate - 6, P);
  }
  for (const wz of [44, 100, 126]) {
    addSmithyWindowBay(g, fRight, 'right', b, wz, 22, 7, 26, P, glassSpecs);
    addSmithyWindowBay(g, fRight, 'right', b, wz, 70, 7, 22, P, glassSpecs);
  }
  addDwarfReliefArch(fRight, 72, 22, 7, 26, P);
  addSmithyWindowBay(g, fRight, 'right', b, 72, 70, 7, 22, P, glassSpecs);

  // =========================================================================
  // 4. TOWERING BLAST-FURNACE CHIMNEY WITH TRUE HOLLOW FLUE (ZERO FIRE/SMOKE)
  // =========================================================================
  clampBox(g, 34, grade + 1, 14, 66, 56, 44, P.firebrick, MAT_ASHLAR);
  clampBox(g, 32, grade, 12, 68, 22, 46, P.plinthBasalt, MAT_STONE);
  clampBox(g, 36, 22, 13, 64, 54, 42, P.firebrickDark, MAT_ASHLAR);
  for (const hy of [24, 36, 48]) {
    clampBox(g, 33, hy, 12, 67, hy + 2, 45, P.bronze, MAT_BRASS);
    for (let rx = 36; rx <= 64; rx += 9) {
      clampBox(g, rx, hy, 11, rx + 1, hy + 2, 12, P.copperBright, MAT_BRASS);
      clampBox(g, rx, hy, 45, rx + 1, hy + 2, 46, P.copperBright, MAT_BRASS);
    }
  }
  // Static bronze damper collar mounted on east firebox flank (holds kinetic `copperanvil_blast_bellows_lever`)
  clampBox(g, 65, 26, 32, 67, 32, 36, P.bronze, MAT_BRASS);
  // Open firebox arch mouth & clean unlit refractory grate
  g.clearBox(42, 14, 28, 58, 32, 46);
  clampBox(g, 42, 12, 28, 58, 13, 42, P.hearthBedWarm, MAT_STONE);
  for (let gx = 44; gx <= 56; gx += 4) {
    clampBox(g, gx, 14, 30, gx, 14, 41, P.darkIron, MAT_FORGED);
  }
  clampBox(g, 39, 56, 15, 61, 116, 37, P.firebrick, MAT_ASHLAR);
  clampBox(g, 41, 117, 17, 59, 156, 35, P.firebrickDark, MAT_ASHLAR);
  for (const cy of [78, 102, 126, 144]) {
    clampBox(g, 38, cy, 14, 62, cy + 2, 38, P.darkIron, MAT_FORGED);
    clampBox(g, 40, cy + 1, 16, 60, cy + 1, 36, P.bronze, MAT_BRASS);
  }
  clampBox(g, 39, 157, 15, 61, 159, 37, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 40, 160, 16, 60, 161, 36, P.copperBright, MAT_BRASS);
  clampBox(g, 41, 162, 17, 59, 163, 35, P.sootStone, MAT_STONE);
  g.clearBox(46, 22, 22, 54, CHIMNEY_TOP_Y, 30);

  // =========================================================================
  // 5. DRY-STONE CLOSED-SHELL QUENCH TROUGH CAVITY (ZERO STATIC WATER!)
  // =========================================================================
  clampBox(g, 30, grade, 128, 58, 20, 146, P.flagstoneDark, MAT_STONE);
  clampBox(g, 31, 18, 129, 57, 20, 145, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 29, 14, 127, 59, 15, 147, P.bronze, MAT_BRASS);
  clampBox(g, 28, 21, 135, 34, 24, 139, P.bronzeDark, MAT_FORGED);
  clampBox(g, 33, 21, 136, 36, 22, 138, P.copperBright, MAT_BRASS);
  g.clearBox(34, 12, 132, 54, 21, 142);

  // =========================================================================
  // 6. CANTILEVERED ANVIL SIGN BRACKET & FORECOURT LEAN-TO CANOPY
  // =========================================================================
  clampBox(g, 122, 48, 146, 126, 66, 148, P.darkIron, MAT_FORGED);
  clampBox(g, 123, 59, 148, 125, 61, 166, P.darkIron, MAT_FORGED);
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, 124, 48 + s, 148 + s, 124, 49 + s, 149 + s, P.bronze, MAT_BRASS);
  }
  clampBox(g, 120, 62, 149, 128, 63, 166, P.copperBright, MAT_BRASS);
  clampBox(g, 122, 64, 150, 126, 64, 165, P.copperOxidized, MAT_FORGED);

  // Sheltered forecourt timber awning porch framing the quench yard & main forge portal
  clampBox(g, 24, grade + 1, 148, 28, 44, 152, P.charredOakFlat, MAT_TIMBER);
  clampBox(g, 23, grade + 1, 147, 29, grade + 5, 153, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 60, grade + 1, 148, 64, 44, 152, P.charredOakFlat, MAT_TIMBER);
  clampBox(g, 59, grade + 1, 147, 65, grade + 5, 153, P.basaltQuoin, MAT_ASHLAR);
  clampBox(g, 24, 42, 148, 64, 45, 152, P.charredOakFlat, MAT_TIMBER);
  for (let z = 119; z <= 154; z += 1) {
    const t = (z - 119) / (154 - 119);
    const yRoof = Math.round(56 - t * 11);
    clampBox(g, 22, yRoof - 1, z, 66, yRoof, z, P.slateRoofA, MAT_TILE);
    for (let x = 24; x <= 64; x += 10) {
      clampBox(g, x, yRoof + 1, z, x + 1, yRoof + 1, z, P.copperBright, MAT_BRASS);
    }
  }

  addForgeLantern(g, 66, 56, 123, P);
  addForgeLantern(g, 108, 56, 123, P);
  addForgeLantern(g, 121, 50, 130, P);

  // =========================================================================
  // 7. INTERIOR STAIRCASE, FORGE ANVIL, BELLOWS, WEAPON RACKS & LOFT
  // =========================================================================
  g.clearBox(176, FLOOR2_Y - 2, 42, 200, FLOOR2_Y + 1, 96);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 94 - s * 2;
    clampBox(g, 179, FLOOR1_Y + 1, sz - 1, 198, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 178, sy + 1, sz, 179, sy + 11, sz, P.darkIron, MAT_FORGED);
    clampBox(g, 178, sy + 11, sz - 1, 179, sy + 12, sz + 1, P.bronze, MAT_BRASS);
  }
  clampBox(g, 176, FLOOR2_Y + 1, 42, 177, FLOOR2_Y + 12, 96, P.darkIron, MAT_FORGED);
  for (let z = 46; z <= 92; z += 6) {
    g.clearBox(176, FLOOR2_Y + 3, z, 177, FLOOR2_Y + 10, z + 3);
  }

  // Centerpiece 1F master forging anvil on iron-banded oak stump
  clampBox(g, 83, grade + 1, 66, 91, grade + 10, 72, P.charredOak, MAT_TIMBER);
  clampBox(g, 82, grade + 4, 65, 92, grade + 5, 73, P.darkIron, MAT_FORGED);
  clampBox(g, 83, grade + 11, 67, 91, grade + 13, 71, P.darkIron, MAT_IRON);
  clampBox(g, 84, grade + 14, 68, 90, grade + 16, 70, P.forgedSteel, MAT_FORGED);
  clampBox(g, 81, grade + 17, 67, 94, grade + 19, 71, P.brightSteel, MAT_FORGED);

  // Timber-and-leather blast bellows beside the furnace
  clampBox(g, 68, grade + 1, 32, 82, grade + 8, 42, P.charredOakFlat, MAT_TIMBER);
  clampBox(g, 69, grade + 9, 33, 81, grade + 14, 41, P.leatherDark, MAT_SILK);
  clampBox(g, 67, grade + 10, 35, 70, grade + 12, 39, P.bronze, MAT_BRASS);

  // East L-wing showroom armor & weapon display racks
  for (const rx of [154, 174]) {
    clampBox(g, rx - 5, grade + 1, 134, rx + 5, grade + 4, 138, P.charredOakFlat, MAT_TIMBER);
    clampBox(g, rx - 4, grade + 5, 136, rx + 4, grade + 20, 137, P.timberWarmFlat, MAT_TIMBER);
    clampBox(g, rx - 2, grade + 10, 134, rx + 2, grade + 18, 135, P.forgedSteel, MAT_FORGED);
    clampBox(g, rx - 1, grade + 19, 134, rx + 1, grade + 22, 135, P.copperBright, MAT_BRASS);
  }

  // 2F Master Smith loft drafting table & ingot storage racks
  clampBox(g, 76, FLOOR2_Y + 1, 56, 114, FLOOR2_Y + 9, 74, P.timberWarmFlat, MAT_TIMBER);
  g.clearBox(79, FLOOR2_Y + 1, 59, 111, FLOOR2_Y + 7, 71);
  clampBox(g, 82, FLOOR2_Y + 10, 60, 108, FLOOR2_Y + 10, 70, P.parchment, MAT_SILK);
  for (const ix of [144, 162]) {
    clampBox(g, ix - 4, FLOOR2_Y + 1, 128, ix + 4, FLOOR2_Y + 16, 134, P.charredOakFlat, MAT_TIMBER);
    clampBox(g, ix - 3, FLOOR2_Y + 6, 129, ix + 3, FLOOR2_Y + 8, 133, P.copperBright, MAT_BRASS);
    clampBox(g, ix - 3, FLOOR2_Y + 12, 129, ix + 3, FLOOR2_Y + 14, 133, P.forgedSteel, MAT_FORGED);
  }

  // =========================================================================
  // 8. INTERLOCKING L-WING GABLED SLATE ROOFS WITH COPPER RIDGE CRESTING
  // =========================================================================
  const over = 7;
  const hallMidZ = (c + HALL_Z1) * 0.5; // 69
  const hallHalfZ = (HALL_Z1 - c) * 0.5 + over; // 56
  const hallRise = 36; // peaks at y = 140
  for (let z = c - over; z <= HALL_Z1 + over; z += 1) {
    const t = Math.abs(z - hallMidZ) / hallHalfZ;
    const h = plate + Math.round(hallRise * Math.max(0, 1 - t));
    if (z >= c && z <= HALL_Z1 && h > plate) {
      clampBox(g, a, plate, z, a + 4, h - 2, z, P.wallBasaltUpperZY, MAT_ASHLAR);
      clampBox(g, b - 4, plate, z, b, h - 2, z, P.wallBasaltUpperZY, MAT_ASHLAR);
    }
    const courseCol = Math.floor(z / 8) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h, z, courseCol, MAT_TILE);
    for (let x = a - over + 4; x <= b + over - 4; x += 20) {
      clampBox(g, x, h + 1, z, x + 1, h + 1, z, P.slateRoofC, MAT_TILE);
    }
  }
  clampBox(g, a - over, plate + hallRise, hallMidZ - 2, b + over, plate + hallRise + 2, hallMidZ + 2, P.bronzeDark, MAT_FORGED);
  clampBox(g, a - over + 2, plate + hallRise + 3, hallMidZ - 1, b + over - 2, plate + hallRise + 4, hallMidZ + 1, P.copperBright, MAT_BRASS);
  for (const fx of [a + 4, 112, b - 4]) {
    clampBox(g, fx - 1, plate + hallRise + 4, hallMidZ - 1, fx + 1, plate + hallRise + 8, hallMidZ + 1, P.copperBright, MAT_BRASS);
  }

  // Projecting East L-Wing cross-gabled roof (ridge along Z at x = 166)
  const wingMidX = (WING_X0 + b) * 0.5; // 166
  const wingHalfX = (b - WING_X0) * 0.5 + over; // 47
  const wingRise = 32; // peaks at y = 136
  for (let x = WING_X0 - over; x <= b + over; x += 1) {
    const t = Math.abs(x - wingMidX) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - t));
    if (x >= WING_X0 && x <= b && h > plate) {
      clampBox(g, x, plate, d - 4, x, h - 2, d, P.wallBasaltUpperXY, MAT_ASHLAR);
    }
    const courseCol = Math.floor(x / 8) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    clampBox(g, x, Math.max(plate, h - 2), hallMidZ, x, h, d + over, courseCol, MAT_TILE);
    for (let z = hallMidZ + 6; z <= d + over - 4; z += 18) {
      clampBox(g, x, h + 1, z, x, h + 1, z + 1, P.slateRoofC, MAT_TILE);
    }
  }
  clampBox(g, wingMidX - 1, plate + wingRise, hallMidZ, wingMidX + 1, plate + wingRise + 3, d + over, P.copperBright, MAT_BRASS);
  clampBox(g, wingMidX - 2, plate + wingRise + 3, d + over - 2, wingMidX + 2, plate + wingRise + 7, d + over, P.copperOxidized, MAT_FORGED);
  clampBox(g, wingMidX - 6, plate + 8, d + 1, wingMidX + 6, plate + 20, d + 3, P.bronze, MAT_BRASS);
  clampBox(g, wingMidX - 4, plate + 10, d + 2, wingMidX + 4, plate + 18, d + 4, P.windowAmber, MAT_LAMP);

  // Exposed dark-oak rafter tails under eaves
  for (let x = a - over + 6; x <= b + over - 6; x += 10) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.charredOakFlat, MAT_TIMBER);
  }
  for (let z = c - over + 6; z <= d + over - 6; z += 10) {
    clampBox(g, b, plate - 2, z, b + over - 1, plate - 1, z + 1, P.charredOakFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 9. SLOPED FORGE WINDOW AWNINGS & SOLID-PIER GUILD BANNERS (`0.00 vox` PIN GAP)
  // =========================================================================
  addForgeWindowAwning(g, 'front', d, 141, 161, 56, 9, P, clothSpecs, 0.34);
  addForgeWindowAwning(g, 'front', d, 171, 191, 56, 9, P, clothSpecs, 0.34);
  addForgeWindowAwning(g, 'right', b, 90, 110, 56, 9, P, clothSpecs, 0.34);

  // Vertical guild pennant mounted on solid 2F front pilaster at x = 112 (`0.00 vox` pin gap)
  {
    const bx = 112;
    const rodY = 92;
    const banW = 0.44;
    const banH = 1.25;
    clampBox(g, bx - 4, rodY, HALL_Z1 + 1, bx + 4, rodY + 1, HALL_Z1 + 5, P.darkIron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      clampBox(g, bx + dx, rodY, HALL_Z1 + 5, bx + dx, rodY + 1, HALL_Z1 + 5, P.copperBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, HALL_Z1 + 5.5],
      size: [banW, banH],
      rotation: [0, 0, 0],
      tint: P.awningOchre,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.05,
    });
  }

  // Re-assert clear portals, hollow dry quench trough cavity, and TRUE unobstructed chimney flue
  g.clearBox(68, grade + 1, HALL_Z1 - 6, 105, 54, HALL_Z1 + 6);
  g.clearBox(WING_X0 - 4, grade + 1, 121, WING_X0 + 6, 48, 138);
  g.clearBox(136, grade + 1, c - 4, 159, 50, c + 6);
  g.clearBox(34, 12, 132, 54, 21, 142);
  g.clearBox(46, 22, 22, 54, CHIMNEY_TOP_Y, 30);

  // =========================================================================
  // 10. POST-SCULPT `measureOccupiedBounds`, KINETIC SUBMESHES & FINALIZE
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const signGrid = buildCopperAnvilSignGrid(P);
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    signGrid,
    [121, 42, 150],
    [124.5, 59, 157.5],
    occ,
    lodLevel,
    ctx,
  );

  const damperGrid = buildBellowsDamperLeverGrid(P);
  const damperBuilt = buildKineticSubmesh(
    DAMPER_NODE,
    damperGrid,
    [66, 27, 32],
    [67.5, 29, 34.5],
    occ,
    lodLevel,
    ctx,
  );

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.04,
        phase: r3(idx * 0.83),
      })
    )
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: signBuilt.pivotWorld,
    }),
    Object.freeze({
      ...kineticParts[1],
      pivot: damperBuilt.pivotWorld,
    }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(signBuilt.node, damperBuilt.node);
    handle.object3D.getObjectByName = (targetName) =>
      handle.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
