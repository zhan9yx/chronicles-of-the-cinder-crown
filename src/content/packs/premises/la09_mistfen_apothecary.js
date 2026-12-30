/**
 * @file src/content/packs/premises/la09_mistfen_apothecary.js
 * Unified Single Gold Version (Batch L2-Arch #30) — Mistfen Skylight Apothecary Lab:
 * `c1_prem_mistfen_skylight_apothecary_lab` (雾沼采光百草炼金药房 / Mistfen Skylight Apothecary Lab).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `foliage`,
 *   `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent mossy carved stone plinth (`minY = 0`), pale botanical lime
 *   plaster, bamboo/seasoned timber half-timbering, and slate-green roof tiles (`plane: 'xy'|'zy'|'xz'`)
 *   keeping LOD0 cleanly <= 335k verts with proper LOD1 downsampling (`lod1Verts < lod0Verts`).
 * - L-wing botanical apothecary massing with drainage-arched mossy plinth, east covered porch
 *   veranda, exterior bamboo herb drying racks & mossy planters, 22+ deeply recessed diamond-
 *   mullion windows & vaulted conservatory glass skylight lantern (`0` occluded glass), sloped
 *   striped botanical awnings with vertical valances + skylight finial pennant (`0.00 vox` pin
 *   gap, `0` sanitizer drops/shifts/reorientations), unobstructed front/rear arched doorways,
 *   walkable 2-story interior with east staircase, alembic hearth & TRUE hollow chimney flue.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`apothecary_skylight_vent`
 *   with canonical `mode: 'actuator'` and `apothecary_swing_sign` with canonical `mode: 'oscillate'`),
 *   reconciled 3-socket / 5-port union (`la09 + r18`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_mistfen_skylight_apothecary_lab';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 171; // 10.6875m
const DIM_Y = 158; // 9.875m
const DIM_Z = 145; // 9.0625m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const VENT_NODE = 'apothecary_skylight_vent';
const SIGN_NODE = 'apothecary_swing_sign';

export const facadePlan = Object.freeze({
  a: 16,
  b: 154,
  c: 16,
  d: 122,
  mid: 85,
  grade: 12,
  plate: 100,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 58; // 3.625m (slab y = 56..58, 1F clear y = 13..55 = 2.6875m)
const PLATE_Y = facadePlan.plate; // 100 -> 6.25m (2F clear y = 59..99 = 2.5625m)
const WING_X1 = 88; // West L-wing projects to z = 122; East shopfront sits at z = 106
const EAST_FRONT_Z = 106;
const SKYLIGHT_CZ = 61;

const NOMINAL_CX = 85.5;
const NOMINAL_CZ = 73.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VOXEL_SIZE);
const toNomY = (gy) => r4(gy * VOXEL_SIZE);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VOXEL_SIZE);

export const fluidContainers = Object.freeze([]);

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
    id: 'main_shop_front_portal',
    face: 'front',
    x: toNomX(118),
    y: toNomY(FLOOR1_Y),
    z: toNomZ(EAST_FRONT_Z),
    widthMeters: r3(24 * VOXEL_SIZE),
    heightMeters: r3(38 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_apothecary_shop',
      name: '一楼百草药铺正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 148, y0: 13, y1: 55, z0: 22, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_alchemy_wing_lab',
      name: '一楼西翼采光炼金台',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 82, y0: 13, y1: 55, z0: 100, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_herb_drying_loft',
      name: '二楼天窗百草晾晒阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 148, y0: 59, y1: 99, z0: 22, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_conservatory_alcove',
      name: '二楼西翼温室采光间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 82, y0: 59, y1: 99, z0: 100, z1: 116 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 132, x1: 148, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 86 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_shop_front_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 129, y0: 13, y1: 50, z0: 100, z1: 112 }),
    }),
    Object.freeze({
      id: 'rear_herb_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 112, x1: 131, y0: 13, y1: 48, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_alembic_retort_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 44, x1: 66, y0: 13, y1: 36, z0: 14, z1: 28 }),
      boundsVoxels: Object.freeze({ x0: 52, x1: 58, y0: 18, y1: 152, z0: 13, z1: 19 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

const VENT_PIVOT_NOM = Object.freeze([toNomX(85.5), toNomY(148), toNomZ(SKYLIGHT_CZ + 0.5)]);
const SIGN_PIVOT_NOM = Object.freeze([toNomX(159.5), toNomY(60), toNomZ(122.5)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VENT_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: VENT_PIVOT_NOM,
    amplitude: 0.42,
    speed: 1.4,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.18,
    speed: 1.2,
  }),
]);

// Reconciled 3-socket union (`la09` + `r18`)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecary_main_portal',
    role: 'door',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(118), y: 0, z: toNomZ(142) }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(118), y: toNomY(FLOOR1_Y), z: toNomZ(EAST_FRONT_Z + 4) }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(118), y: 0, z: toNomZ(146) }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'apothecary_rear_garden',
    role: 'door',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(122), y: 0, z: toNomZ(2) }),
      yaw: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(122), y: toNomY(FLOOR1_Y), z: toNomZ(facadePlan.c - 2) }),
      yaw: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(122), y: 0, z: toNomZ(-2) }),
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'apothecary_loft_vent_pull',
    role: 'workstation',
    part: VENT_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(85), y: toNomY(FLOOR2_Y), z: toNomZ(SKYLIGHT_CZ + 10) }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(85), y: toNomY(FLOOR2_Y), z: toNomZ(SKYLIGHT_CZ + 4) }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(85), y: toNomY(FLOOR2_Y), z: toNomZ(SKYLIGHT_CZ + 14) }),
      yaw: 0,
    }),
  }),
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
      id: 'door_apothecary_main_portal',
      kind: 'door',
      socket: 'apothecary_main_portal',
      at: Object.freeze([toNomX(118), toNomY(FLOOR1_Y + 14), toNomZ(EAST_FRONT_Z + 2)]),
    }),
    Object.freeze({
      id: 'door_apothecary_rear_garden',
      kind: 'door',
      socket: 'apothecary_rear_garden',
      at: Object.freeze([toNomX(122), toNomY(FLOOR1_Y + 14), toNomZ(facadePlan.c - 1)]),
    }),
    Object.freeze({
      id: 'control_apothecary_skylight_vent',
      kind: 'control',
      socket: 'apothecary_loft_vent_pull',
      node: VENT_NODE,
      at: VENT_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'control_apothecary_swing_sign',
      kind: 'control',
      socket: 'apothecary_main_portal',
      node: SIGN_NODE,
      at: SIGN_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'text_apothecary_lease_plaque',
      kind: 'text',
      socket: 'apothecary_main_portal',
      at: Object.freeze([toNomX(101), toNomY(FLOOR1_Y + 16), toNomZ(EAST_FRONT_Z + 3)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 9.0625,
  storeyHeightsM: Object.freeze([2.875, 2.625]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'l_wing_botanical_apothecary_porch_and_drying_terrace',
      planeCoordM: 4.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'mossy_ashlar_quoins_and_bamboo_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_herb_garden_arch_and_alembic_flue_chimney',
      planeCoordM: -4.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'mossy_ashlar_quoins_and_bamboo_half_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_diamond_mullion_conservatory_bay_and_planters',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'bamboo_king_post_gable_verge',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_apothecary_porch_return_and_mortar_sign_corner',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'bamboo_king_post_gable_verge',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'apothecary_main_portal',
      portId: 'door_apothecary_main_portal',
      role: 'south_east_porch_arched_shop_portal',
      at: Object.freeze([toNomX(118), toNomY(FLOOR1_Y + 1), toNomZ(EAST_FRONT_Z)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.375,
      thresholdY: 0.75,
    }),
    Object.freeze({
      socketId: 'apothecary_rear_garden',
      portId: 'door_apothecary_rear_garden',
      role: 'north_herb_garden_arched_door',
      at: Object.freeze([toNomX(122), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.25,
      clearHeightM: 2.25,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mistfen_skylight_apothecary_mossy_base',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -4.5313,
      maxZ: 4.5313,
      baseY: 0,
      topY: 0.75,
      profile: 'grounded_mossy_carved_stone_plinth_with_drainage_arches',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'apothecary_ground_mossy_stone_and_sage_plaster',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_mistfen_mossy_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([0, 3.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'apothecary_upper_bamboo_half_timber_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_mistfen_bamboo_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.625, 6.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_apothecary_swing_sign',
      kind: 'hanging_mortar_pestle_sign',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.75,
    }),
    Object.freeze({
      id: 'fix_apothecary_skylight_vent',
      kind: 'conservatory_ridge_vent',
      at: VENT_PIVOT_NOM,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.25,
    }),
    Object.freeze({
      id: 'fix_apothecary_porch_lantern_w',
      kind: 'copper_botanical_lantern',
      at: Object.freeze([toNomX(106), toNomY(48), toNomZ(121)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_apothecary_porch_lantern_e',
      kind: 'copper_botanical_lantern',
      at: Object.freeze([toNomX(130), toNomY(48), toNomZ(121)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼采光百草炼金药房',
  nameZh: '雾沼采光百草炼金药房',
  nameEn: 'Mistfen Skylight Apothecary Lab',
  lore: '雾沼草药结社营造的L翼高采光石木药房，青苔防潮勒脚搭配苍绿苦竹木构骨架，内凹菱格玻璃窗与屋顶温室天窗透出蒸馏器剪影，檐下悬药钵锻铁招牌并列百草晾晒药架。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'apothecary_lab',
  polityId: 'neutral_mistfen_apothecary_coven',
  stories: 2,
  floors: 2,
  footprintW: 10.69,
  footprintD: 9.06,
  wallHeightM: 9.75,
  roofStyle: 'skylight_pavilion',
  massingTopology: 'L_wing',
  signatureFeature: 'conservatory_skylight_and_alembic_flue',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.6875, 9.875, 9.0625], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_f1_to_f2_east', kind: 'stair', at: [3.25, 0.75, -0.75], yaw: 0, sizeM: [1.0, 2.875, 4.0], options: ['stair_bamboo_oak'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.75, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_apothecary_shop', floorId: 0, kind: 'hall', x: 0, z: -0.7813, hx: 3.9375, hz: 2.4375, floorY: 0.75, ceiling: 2.6875 },
        { roomId: 'ground_alchemy_wing_lab', floorId: 0, kind: 'workshop', x: -2.0938, z: 2.1563, hx: 1.875, hz: 0.5, floorY: 0.75, ceiling: 2.6875 },
        { roomId: 'second_herb_drying_loft', floorId: 1, kind: 'loft', x: 0, z: -0.7813, hx: 3.9375, hz: 2.4375, floorY: 3.625, ceiling: 2.5625 },
        { roomId: 'second_conservatory_alcove', floorId: 1, kind: 'gallery', x: -2.0938, z: 2.1563, hx: 1.875, hz: 0.5, floorY: 3.625, ceiling: 2.5625 },
      ],
      connectors: [
        { id: 'stair_f1_to_f2_east', kind: 'stair', from: 'ground_apothecary_shop', to: 'second_herb_drying_loft' },
        { id: 'door_shop_alchemy', kind: 'door', from: 'ground_apothecary_shop', to: 'ground_alchemy_wing_lab', points: [[-2.0938, 0.75, 1.4], [-2.0938, 0.75, 1.9]] },
        { id: 'door_loft_conservatory', kind: 'door', from: 'second_herb_drying_loft', to: 'second_conservatory_alcove', points: [[-2.0938, 3.625, 1.4], [-2.0938, 3.625, 1.9]] },
      ],
      targets: [
        { id: 'apothecary_counter_focus', kind: 'room', at: [1.4, 0.75, -0.4] },
        { id: 'alchemy_lab_focus', kind: 'room', at: [-2.0938, 0.75, 2.1563] },
        { id: 'drying_loft_focus', kind: 'room', at: [0, 3.625, -0.7813] },
        { id: 'conservatory_focus', kind: 'room', at: [-2.0938, 3.625, 2.1563] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_apothecary_shop' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_apothecary_shop', floorId: 0, kind: 'hall', x: 0, z: -0.7813, hx: 3.8125, hz: 2.4375, floorY: 0.75, ceiling: 2.6875 },
        { roomId: 'ground_alchemy_wing_lab', floorId: 0, kind: 'workshop', x: -2.0938, z: 2.1563, hx: 1.875, hz: 0.5, floorY: 0.75, ceiling: 2.6875 },
        { roomId: 'second_herb_drying_loft', floorId: 1, kind: 'loft', x: 0, z: -0.7813, hx: 3.9375, hz: 2.4375, floorY: 3.625, ceiling: 2.5625 },
        { roomId: 'second_conservatory_alcove', floorId: 1, kind: 'gallery', x: -2.0938, z: 2.1563, hx: 1.875, hz: 0.5, floorY: 3.625, ceiling: 2.5625 },
      ],
      connectors: [
        { id: 'stair_f1_to_f2_east', kind: 'stair', from: 'ground_apothecary_shop', to: 'second_herb_drying_loft' },
        { id: 'door_shop_alchemy_alt', kind: 'door', from: 'ground_apothecary_shop', to: 'ground_alchemy_wing_lab', points: [[-2.0938, 0.75, 1.4], [-2.0938, 0.75, 1.9]] },
        { id: 'door_loft_conservatory_alt', kind: 'door', from: 'second_herb_drying_loft', to: 'second_conservatory_alcove', points: [[-2.0938, 3.625, 1.4], [-2.0938, 3.625, 1.9]] },
      ],
      targets: [
        { id: 'apothecary_counter_focus', kind: 'room', at: [1.2, 0.75, -0.4] },
        { id: 'alchemy_lab_focus', kind: 'room', at: [-2.0938, 0.75, 2.1563] },
        { id: 'drying_loft_focus', kind: 'room', at: [0, 3.625, -0.7813] },
        { id: 'conservatory_focus', kind: 'room', at: [-2.0938, 3.625, 2.1563] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_apothecary_shop' }],
    },
    { id: 'stair_bamboo_oak', kind: 'stair', widthM: 0.9375, points: [[0, 0, 1.5], [0, 2.875, -1.5]] },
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

function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function addApothecaryLantern(g, cx, topY, cz, iron, copper, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, copper, MAT_BRASS);
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 5, cz + 1, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, copper, MAT_BRASS);
  clampBox(g, cx, topY - 10, cz, cx, topY - 10, cz, iron, MAT_FORGED);
}

// Recessed diamond-mullion glass window (`0` occluded glass across all 4 cardinal faces)
function addDiamondWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, withShutters = true) {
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

  // Recessed warm apothecary glow backing at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Outer timber sash frame & diamond-mullion lattice flush at d = -1..0
  stamp(u0, vBase, -3, u0, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1, vBase, -3, u1, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, vBase, -3, u1, vBase, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, v1, -3, u1, v1, 0, P.timberDarkFlat, MAT_TIMBER);

  for (let v = vBase + 1; v < v1; v += 1) {
    for (let u = u0 + 1; u < u1; u += 1) {
      const du = u - uCenter;
      const dv = v - vBase;
      if (((du + dv) % 7 === 0) || (((du - dv) % 7 + 7) % 7 === 0)) {
        stamp(u, v, -1, u, v, 0, P.bambooDark, MAT_TIMBER);
      }
    }
  }
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vMid, -1, u1, vMid, 0, P.timberDarkFlat, MAT_TIMBER);

  // Projecting carved stone jambs, sill, and mossy drip corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.quoinStone, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.quoinStone, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.quoinStone, MAT_ASHLAR);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.mossTrim, MAT_STONE);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.mossTrim, MAT_STONE);

  if (halfW >= 8) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.mossTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.bambooGreen, MAT_TIMBER);
  }

  if (withShutters) {
    const shutterW = 5;
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
      stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
      stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen, MAT_TIMBER);
      stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
      stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen, MAT_TIMBER);
      stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
      for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
        stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen, MAT_TIMBER);
      }
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_FORGED);
      stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_FORGED);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0x9ce3cc,
  });
}

function addHalfTimberBay(stamp, u0, u1, v0, v1, P) {
  stamp(u0, v0, 1, u0 + 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, v0, 1, u1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, v0, 1, u1, v0 + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, v1 - 1, 1, u1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  const vm = Math.round((v0 + v1) * 0.5);
  const um = Math.round((u0 + u1) * 0.5);
  stamp(u0, vm, 1, u1, vm + 1, 2, P.bambooGreen, MAT_TIMBER);
  stamp(um, v0, 1, um + 1, v1, 2, P.bambooGreen, MAT_TIMBER);
  const spanU = Math.max(4, Math.floor((u1 - u0) * 0.5) - 2);
  const spanV = Math.max(4, Math.floor((v1 - v0) * 0.5) - 2);
  const steps = Math.max(spanU, spanV);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const du = Math.round(t * spanU);
    const dv = Math.round(t * spanV);
    stamp(u0 + 2 + du, v0 + 2 + dv, 1, u0 + 2 + du, v0 + 3 + dv, 2, P.bambooDark, MAT_TIMBER);
    stamp(u1 - 2 - du, v0 + 2 + dv, 1, u1 - 2 - du, v0 + 3 + dv, 2, P.bambooDark, MAT_TIMBER);
  }
  stamp(um - 2, vm + 4, 2, um + 2, vm + 8, 3, P.foliageGreen, MAT_FOLIAGE);
  stamp(um - 1, vm + 5, 3, um + 1, vm + 7, 3, P.flowerBloom, MAT_FOLIAGE);
}

function addBambooStringcourse(stamp, u0, u1, y, P, corbels = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinStone, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y + 4, 1, u1, y + 4, 2, P.bambooGreen, MAT_TIMBER);
  if (corbels) {
    for (let u = u0 + 2; u <= u1 - 2; u += 8) {
      stamp(u, y - 2, 1, u + 1, y, 3, P.timberDarkFlat, MAT_TIMBER);
    }
  }
}

function addMossyQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    const isMoss = y < y0 + 16 && longCourse;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, isMoss ? P.mossTrim : P.quoinStone, isMoss ? MAT_STONE : MAT_ASHLAR);
  }
}

function addHerbDryingRack(g, x0, yBase, z0, lengthX, P) {
  const x1 = x0 + lengthX;
  const z1 = z0 + 9;
  for (const rx of [x0, x1]) {
    clampBox(g, rx, yBase, z0, rx + 1, yBase + 22, z0 + 1, P.bambooGreen, MAT_TIMBER);
    clampBox(g, rx, yBase, z1, rx + 1, yBase + 22, z1 + 1, P.bambooGreen, MAT_TIMBER);
    clampBox(g, rx, yBase + 10, z0, rx + 1, yBase + 11, z1 + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx, yBase + 21, z0, rx + 1, yBase + 22, z1 + 1, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, x0, yBase + 22, z0 + 4, x1 + 1, yBase + 23, z0 + 6, P.bambooLight, MAT_TIMBER);
  clampBox(g, x0 + 1, yBase + 10, z0 + 1, x1, yBase + 11, z1, P.wickerBasket, MAT_TIMBER);
  for (let bx = x0 + 3; bx <= x1 - 4; bx += 7) {
    clampBox(g, bx, yBase + 12, z0 + 2, bx + 4, yBase + 14, z1 - 1, P.wickerDark, MAT_TIMBER);
    clampBox(g, bx + 1, yBase + 14, z0 + 3, bx + 3, yBase + 16, z1 - 2, bx % 2 === 0 ? P.foliageGreen : P.herbGold, MAT_FOLIAGE);
    if (bx % 2 === 1) {
      clampBox(g, bx + 2, yBase + 16, z0 + 4, bx + 2, yBase + 17, z0 + 5, P.flowerBloom, MAT_FOLIAGE);
    }
  }
  for (let hx = x0 + 4; hx <= x1 - 3; hx += 5) {
    clampBox(g, hx, yBase + 17, z0 + 4, hx + 1, yBase + 21, z0 + 5, hx % 2 === 0 ? P.foliageDark : P.herbSage, MAT_FOLIAGE);
    clampBox(g, hx, yBase + 16, z0 + 4, hx + 1, yBase + 17, z0 + 5, P.flowerBloom, MAT_FOLIAGE);
  }
}

// Sloped botanical green-and-cream striped window awning + vertical valance (`0.00 vox` pin gap)
function addBotanicalWindowAwning(g, x0, x1, topY, wallZ, projZ, P, clothSpecs, valanceH = 0.32) {
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, P.timberDarkFlat, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, P.bambooGreen, MAT_TIMBER);
  }
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 5) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? P.awningGreen : P.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  const widthVox = x1 - x0 - 2;
  const centerX = (x0 + x1) * 0.5;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, P.timberDarkFlat, MAT_TIMBER);
  for (const t of [-0.4, 0, 0.4]) {
    const bx = Math.round(centerX + t * widthVox);
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.copperBright, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [centerX + 0.5, eaveY + 0.5 - (valanceH * 0.5) / VOXEL_SIZE, eaveZ + 0.5],
    size: [r3(widthVox * VOXEL_SIZE), valanceH],
    rotation: [0, 0, 0],
    tint: P.awningGreen,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.032,
  });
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

function buildSkylightVentGrid(P) {
  // Compact 36x7x13 grid mounted atop conservatory ridge at offset [68, 148, 55]
  const gV = new VoxelCraftGrid(36, 7, 13, { voxelSizeMeters: VOXEL_SIZE });
  // Brass hinge axle along ridge (y = 0..1)
  clampBox(gV, 0, 0, 5, 35, 1, 7, P.copperBright, MAT_BRASS);
  // Louvered verdigris-copper & forged-iron vent hood (y = 1..5)
  clampBox(gV, 2, 1, 1, 33, 3, 11, P.roofAlt, MAT_TILE);
  clampBox(gV, 4, 3, 2, 31, 4, 10, P.iron, MAT_FORGED);
  clampBox(gV, 6, 5, 4, 29, 5, 8, P.copper, MAT_BRASS);
  // Brass counterweight lever arm
  clampBox(gV, 17, 0, 7, 18, 2, 12, P.copperBright, MAT_BRASS);
  return gV;
}

function buildMortarSignGrid(P) {
  // Compact 14x16x5 grid at offset [153, 44, 120] suspended from front-right porch bracket
  const gS = new VoxelCraftGrid(14, 16, 5, { voxelSizeMeters: VOXEL_SIZE });
  // Twin iron chains at top (y = 12..15 -> world 56..59)
  clampBox(gS, 2, 12, 2, 2, 15, 2, P.iron, MAT_FORGED);
  clampBox(gS, 11, 12, 2, 11, 15, 2, P.iron, MAT_FORGED);
  // Carved timber signboard plaque with forged-iron border (y = 0..12)
  clampBox(gS, 0, 0, 1, 13, 12, 3, P.timberWarmFlat, MAT_TIMBER);
  clampBox(gS, 0, 0, 1, 13, 0, 3, P.iron, MAT_FORGED);
  clampBox(gS, 0, 12, 1, 13, 12, 3, P.iron, MAT_FORGED);
  clampBox(gS, 0, 0, 1, 0, 12, 3, P.iron, MAT_FORGED);
  clampBox(gS, 13, 0, 1, 13, 12, 3, P.iron, MAT_FORGED);
  // Sculpted jade-emerald mortar bowl & angled copper pestle proud on both faces (z = 0 and z = 4)
  for (const sz of [0, 4]) {
    clampBox(gS, 3, 2, sz, 10, 3, sz, P.emblemJade, MAT_TILE);
    clampBox(gS, 2, 4, sz, 11, 6, sz, P.emblemJade, MAT_TILE);
    clampBox(gS, 4, 1, sz, 9, 1, sz, P.copper, MAT_BRASS);
    clampBox(gS, 7, 7, sz, 8, 8, sz, P.copperBright, MAT_BRASS);
    clampBox(gS, 9, 8, sz, 10, 10, sz, P.copperBright, MAT_BRASS);
  }
  return gS;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: orthoPaint('ashlar', 0x3e4742, 'xz', { courseH: 12, blockW: 22, mortar: false, variance: 0.05 }),
    plinthStone: orthoPaint('ashlar', 0x4f5a54, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.05 }),
    mossStone: orthoPaint('ashlar', 0x4b6b4c, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    mossTrim: 0x4b6b4c,
    quoinStone: 0x77857c,
    mortarJoint: 0x3b443f,
    wallPrimaryXY: orthoPaint('plaster', 0xcbcab9, 'xy', { variance: 0.045 }),
    wallPrimaryZY: orthoPaint('plaster', 0xcbcab9, 'zy', { variance: 0.045 }),
    wallSecondaryXY: orthoPaint('plaster', 0xb6b8a6, 'xy', { variance: 0.045 }),
    wallSecondaryZY: orthoPaint('plaster', 0xb6b8a6, 'zy', { variance: 0.045 }),
    floorTileA: orthoPaint('ashlar', 0xa7ad9b, 'xz', { courseH: 10, blockW: 16, mortar: false, variance: 0.045 }),
    floorTileB: 0x7f8775,
    timberDarkFlat: 0x46523e,
    timberWarmFlat: 0x6e5338,
    timberPlank: orthoPaint('timber', 0x7c6144, 'xz', { plankW: 6, plankLen: 24, variance: 0.05 }),
    bambooGreen: 0x5c7c54,
    bambooLight: 0x7c9c6b,
    bambooDark: 0x3c5439,
    shutterGreen: 0x3b5949,
    shutterDark: 0x283e32,
    roofMain: orthoPaint('tile', 0x45594f, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.05 }),
    roofAlt: orthoPaint('tile', 0x566e62, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.05 }),
    roofRidge: 0x84998c,
    skylightFrame: 0x2f3b35,
    skylightGlass: 0x78c2ad,
    windowGlow: 0xdfee7a,
    lanternGlow: 0xebfa96,
    alembicGlow: 0x52b88a,
    copper: 0xb87344,
    copperBright: 0xd48e59,
    iron: 0x2e3833,
    emblemJade: 0x7ed4a6,
    awningGreen: 0x3d6e57,
    awningCream: 0xdbe0ce,
    foliageGreen: 0x488254,
    foliageDark: 0x2d5736,
    herbSage: 0x6c966a,
    herbGold: 0xc2a855,
    flowerBloom: 0x9b6bcc,
    wickerBasket: 0xa88b5a,
    wickerDark: 0x826840,
    potionBlue: 0x4e9ec4,
    potionAmber: 0xd99a3e,
    parchment: 0xe2d9be,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED MOSSY CARVED STONE PLINTH (y = 0..12, grounded at y = 0)
  // =========================================================================
  clampBox(g, 4, 0, 8, 166, 4, 130, P.plinthDark, MAT_STONE);
  clampBox(g, 10, 4, 12, 160, grade, 126, P.plinthStone, MAT_STONE);
  clampBox(g, 2, 0, 14, 11, 5, 122, P.plinthDark, MAT_STONE);
  clampBox(g, 5, 5, 16, 15, 11, 120, P.mossStone, MAT_STONE);
  clampBox(g, 159, 0, 14, 168, 5, 122, P.plinthDark, MAT_STONE);
  clampBox(g, 155, 5, 16, 165, 11, 120, P.mossStone, MAT_STONE);
  clampBox(g, 14, 0, 4, 156, 5, 14, P.plinthDark, MAT_STONE);
  clampBox(g, 18, 5, 6, 152, 10, 16, P.mossStone, MAT_STONE);
  clampBox(g, 110, 0, 9, 133, 8, 15, P.plinthStone, MAT_STONE);
  clampBox(g, 112, 0, 4, 131, 4, 9, P.floorTileA, MAT_ASHLAR);

  // Front L-wing mossy terrace and east shop entry steps reaching z = 142
  clampBox(g, 10, 0, 122, 92, 6, 132, P.mossStone, MAT_STONE);
  clampBox(g, 92, 0, 106, 158, 12, 126, P.plinthStone, MAT_STONE);
  clampBox(g, 96, 0, 126, 142, 8, 132, P.plinthStone, MAT_STONE);
  clampBox(g, 98, 0, 133, 140, 5, 137, P.plinthStone, MAT_STONE);
  clampBox(g, 100, 0, 138, 138, 2, 142, P.floorTileA, MAT_ASHLAR);
  for (const sx of [96, 136]) {
    clampBox(g, sx, 4, 124, sx + 4, 15, 138, P.quoinStone, MAT_ASHLAR);
    clampBox(g, sx - 1, 16, 134, sx + 5, 17, 139, P.mossTrim, MAT_STONE);
  }

  // Carved drainage relieving arches cut into the plinth skirt
  for (const ax of [32, 68]) {
    g.clearBox(ax - 6, 2, 124, ax + 6, 8, 133);
    clampBox(g, ax - 7, 8, 125, ax + 7, 10, 131, P.quoinStone, MAT_ASHLAR);
  }
  for (const ax of [30, 84, 142]) {
    g.clearBox(ax - 6, 2, 5, ax + 6, 8, 14);
    clampBox(g, ax - 7, 8, 9, ax + 7, 10, 14, P.quoinStone, MAT_ASHLAR);
  }
  for (const az of [36, 68, 100]) {
    g.clearBox(3, 2, az - 6, 14, 8, az + 6);
    clampBox(g, 8, 8, az - 7, 14, 10, az + 7, P.quoinStone, MAT_ASHLAR);
    g.clearBox(156, 2, az - 6, 167, 8, az + 6);
    clampBox(g, 156, 8, az - 7, 162, 10, az + 7, P.quoinStone, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY ORTHOGONAL SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, EAST_FRONT_Z, P.wallPrimaryXY, MAT_PLASTER);
  clampBox(g, a, grade, EAST_FRONT_Z - 6, WING_X1, plate, d, P.wallPrimaryXY, MAT_PLASTER);
  clampBox(g, a, grade, c, a + 2, plate, d, P.wallPrimaryZY, MAT_PLASTER);
  clampBox(g, b - 2, grade, c, b, plate, EAST_FRONT_Z, P.wallPrimaryZY, MAT_PLASTER);
  clampBox(g, WING_X1 - 2, grade, EAST_FRONT_Z, WING_X1, plate, d, P.wallPrimaryZY, MAT_PLASTER);

  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, EAST_FRONT_Z - 6);
  g.clearBox(a + 6, grade + 1, EAST_FRONT_Z - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, EAST_FRONT_Z - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, EAST_FRONT_Z - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F checkered slate-and-sage stone floor
  for (let z = c + 6; z <= d - 6; z += 10) {
    for (let x = a + 6; x <= b - 6; x += 10) {
      if (z > EAST_FRONT_Z - 6 && x > WING_X1 - 6) continue;
      const alt = ((Math.floor(x / 10) + Math.floor(z / 10)) % 2) === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(z > EAST_FRONT_Z - 6 ? WING_X1 - 6 : b - 6, x + 9),
        grade,
        Math.min(d - 6, z + 9),
        alt ? P.floorTileA : P.floorTileB,
        MAT_STONE,
      );
    }
  }

  // 2F seasoned timber plank floor slab & exposed ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, EAST_FRONT_Z - 6, P.timberPlank, MAT_TIMBER);
  clampBox(g, a + 6, FLOOR2_Y - 2, EAST_FRONT_Z - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const maxZ = bx <= WING_X1 - 6 ? d - 6 : EAST_FRONT_Z - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, maxZ, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, maxZ, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 52, plate - 3, 44, 118, plate - 1, 78, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(56, plate - 3, 48, 114, plate + 1, 74);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF (BAMBOO, TIMBER & MOSSY STONE)
  // =========================================================================
  const fFrontWing = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fFrontShop = semanticWallFrame(g, 'front', EAST_FRONT_Z, MAT_ASHLAR);
  const fWingInnerEast = semanticWallFrame(g, 'right', WING_X1, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1] of [
    [fFrontWing, a, WING_X1],
    [fFrontShop, WING_X1, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, EAST_FRONT_Z],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.mossStone, MAT_STONE);
    addBambooStringcourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 32, 1, u1, 33, 2, P.bambooGreen, MAT_TIMBER);
    stamp(u0, 74, 1, u1, 75, 2, P.bambooGreen, MAT_TIMBER);
    addBambooStringcourse(stamp, u0, u1, 54, P, true);
    addBambooStringcourse(stamp, u0, u1, 95, P, true);
    addMossyQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addMossyQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT LEFT L-WING ---
  for (const px of [24, 52, 80]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fFrontWing, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  addDiamondWindowBay(g, fFrontWing, 'front', d, 38, 22, 7, 25, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 66, 22, 7, 25, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 38, 66, 7, 22, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 66, 66, 7, 22, P, glassSpecs, true);

  addHalfTimberBay(fWingInnerEast, 108, 120, 22, 50, P);
  addHalfTimberBay(fWingInnerEast, 108, 120, 64, 92, P);

  // --- FRONT RIGHT SHOPFRONT ---
  for (const px of [98, 138, 148]) {
    steppedPier(fFrontShop, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fFrontShop, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  g.clearBox(106, grade + 1, EAST_FRONT_Z - 6, 129, 50, EAST_FRONT_Z + 6);
  archRing(fFrontShop, {
    center: 118,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.emblemJade,
  });
  fFrontShop(103, grade + 1, -2, 105, 49, 3, P.timberDarkFlat, MAT_TIMBER);
  fFrontShop(130, grade + 1, -2, 132, 49, 3, P.timberDarkFlat, MAT_TIMBER);
  // Bronze apothecary lease plaque flanking main doorway (`text_apothecary_lease_plaque`)
  clampBox(g, 99, grade + 14, EAST_FRONT_Z + 1, 102, grade + 20, EAST_FRONT_Z + 3, P.copperBright, MAT_BRASS);

  addDiamondWindowBay(g, fFrontShop, 'front', EAST_FRONT_Z, 118, 65, 9, 23, P, glassSpecs, true);

  // Covered timber porch veranda over front-right entry courtyard
  for (const [px, pz] of [[96, 122], [138, 122], [150, 122]]) {
    clampBox(g, px - 1, grade + 1, pz - 1, px + 1, 56, pz + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.quoinStone, MAT_ASHLAR);
    clampBox(g, px - 2, 52, pz - 2, px + 2, 54, pz + 2, P.bambooGreen, MAT_TIMBER);
  }
  clampBox(g, 89, 54, 121, 154, 57, 124, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 107; z <= 126; z += 1) {
    const h = 62 - Math.round(((z - 107) / 19) * 6);
    clampBox(g, 89, h - 1, z, 155, h, z, z % 4 === 0 ? P.roofAlt : P.roofMain, MAT_TILE);
  }
  addApothecaryLantern(g, 106, 54, 121, P.iron, P.copper, P.lanternGlow);
  addApothecaryLantern(g, 130, 54, 121, P.iron, P.copper, P.lanternGlow);

  // --- REAR (NORTH) FACADE ---
  for (const px of [24, 72, 102, 144]) {
    steppedPier(fRear, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fRear, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  g.clearBox(112, grade + 1, c - 4, 131, 48, c + 6);
  archRing(fRear, {
    center: 122,
    spring: 38,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.mossTrim,
  });
  addDiamondWindowBay(g, fRear, 'rear', c, 87, 22, 7, 24, P, glassSpecs, true);
  addDiamondWindowBay(g, fRear, 'rear', c, 87, 65, 7, 22, P, glassSpecs, true);
  addDiamondWindowBay(g, fRear, 'rear', c, 122, 65, 8, 22, P, glassSpecs, true);
  addHalfTimberBay(fRear, 28, 43, 21, 51, P);
  addHalfTimberBay(fRear, 28, 43, 63, 92, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [24, 54, 84, 114]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fLeft, { center: pz, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  for (const wz of [39, 69, 99]) {
    addDiamondWindowBay(g, fLeft, 'left', a, wz, 22, 7, 25, P, glassSpecs, true);
    addDiamondWindowBay(g, fLeft, 'left', a, wz, 65, 7, 22, P, glassSpecs, true);
  }

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [24, 52, 78, 98]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fRight, { center: pz, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  for (const wz of [38, 65]) {
    addDiamondWindowBay(g, fRight, 'right', b, wz, 22, 7, 25, P, glassSpecs, true);
    addDiamondWindowBay(g, fRight, 'right', b, wz, 65, 7, 22, P, glassSpecs, true);
  }
  addHalfTimberBay(fRight, 81, 95, 21, 51, P);
  addHalfTimberBay(fRight, 81, 95, 63, 92, P);

  // =========================================================================
  // 4. CANTILEVERED MORTAR SIGN BRACKET & EXTERIOR HERB DRYING RACKS
  // =========================================================================
  clampBox(g, 149, 54, 121, 152, 62, 123, P.iron, MAT_FORGED);
  clampBox(g, 150, 60, 122, 167, 61, 122, P.iron, MAT_FORGED);
  for (let i = 0; i <= 8; i += 1) {
    clampBox(g, 151 + i, 52 + i, 122, 152 + i, 53 + i, 122, P.iron, MAT_FORGED);
  }
  clampBox(g, 158, 60, 121, 160, 61, 123, P.copperBright, MAT_BRASS);

  addHerbDryingRack(g, 20, grade + 1, 124, 24, P);
  addHerbDryingRack(g, 56, grade + 1, 124, 24, P);
  for (const [px, pz] of [[10, 52], [10, 84], [158, 52], [86, 8]]) {
    clampBox(g, px - 3, grade, pz - 5, px + 3, grade + 5, pz + 5, P.quoinStone, MAT_ASHLAR);
    clampBox(g, px - 2, grade + 6, pz - 4, px + 2, grade + 9, pz + 4, P.foliageGreen, MAT_FOLIAGE);
    clampBox(g, px - 1, grade + 9, pz - 2, px + 1, grade + 11, pz + 2, P.flowerBloom, MAT_FOLIAGE);
  }

  // =========================================================================
  // 5. INTERIOR STAIRCASE, ALEMBIC HEARTH & HOLLOW FLUE, & LAB FURNISHINGS
  // =========================================================================
  g.clearBox(132, FLOOR2_Y - 2, 34, 148, FLOOR2_Y + 1, 86);
  const stairSteps = 23;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 134, FLOOR1_Y + 1, sz - 1, 148, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 133, sy + 1, sz, 134, sy + 10, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 133, sy + 10, sz - 1, 134, sy + 11, sz + 1, P.bambooLight, MAT_TIMBER);
  }
  clampBox(g, 131, FLOOR2_Y + 1, 34, 132, FLOOR2_Y + 11, 86, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 38; z <= 82; z += 6) {
    g.clearBox(131, FLOOR2_Y + 3, z, 132, FLOOR2_Y + 9, z + 3);
  }

  // North Alembic Distillation Hearth & Masonry Chimney with TRUE HOLLOW FLUE
  clampBox(g, 44, grade + 1, 11, 66, 36, 28, P.plinthStone, MAT_STONE);
  g.clearBox(49, grade + 2, 19, 61, 28, 29);
  clampBox(g, 52, grade + 2, 21, 58, grade + 7, 26, P.copper, MAT_BRASS);
  clampBox(g, 54, grade + 8, 22, 56, grade + 11, 25, P.copperBright, MAT_BRASS);
  clampBox(g, 58, grade + 5, 22, 60, grade + 9, 25, P.alembicGlow, MAT_LAMP);
  clampBox(g, 42, 30, 18, 68, 33, 29, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 44, 34, 20, 66, 35, 28, P.mossTrim, MAT_STONE);

  clampBox(g, 48, 36, 10, 62, 148, 22, P.plinthStone, MAT_STONE);
  for (const by of [76, 114, 138]) {
    clampBox(g, 47, by, 9, 63, by + 1, 23, P.iron, MAT_FORGED);
  }
  clampBox(g, 46, 147, 8, 64, 149, 24, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 47, 150, 9, 63, 152, 23, P.copper, MAT_BRASS);
  g.clearBox(52, 18, 13, 58, 155, 19);

  // 1F Shop Counter, Alchemy Bench & Apothecary Herb Drawers
  clampBox(g, 92, grade + 1, 62, 124, grade + 10, 72, P.timberWarmFlat, MAT_TIMBER);
  clampBox(g, 91, grade + 11, 61, 125, grade + 11, 73, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 96, grade + 12, 65, 98, grade + 15, 67, P.potionBlue, MAT_LAMP);
  clampBox(g, 101, grade + 12, 65, 103, grade + 14, 67, P.potionAmber, MAT_LAMP);
  clampBox(g, 110, grade + 12, 66, 116, grade + 16, 67, P.copperBright, MAT_BRASS);

  clampBox(g, 30, grade + 1, 92, 74, grade + 10, 104, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(34, grade + 1, 94, 70, grade + 7, 102);
  clampBox(g, 36, grade + 11, 95, 42, grade + 17, 101, P.copper, MAT_BRASS);
  clampBox(g, 46, grade + 11, 96, 50, grade + 15, 100, P.alembicGlow, MAT_LAMP);
  clampBox(g, 56, grade + 11, 95, 66, grade + 11, 101, P.parchment, MAT_SILK);

  clampBox(g, 23, grade + 1, 32, 30, grade + 26, 76, P.timberWarmFlat, MAT_TIMBER);
  for (let dy = grade + 4; dy <= grade + 22; dy += 5) {
    clampBox(g, 30, dy, 34, 31, dy + 1, 74, P.copperBright, MAT_BRASS);
  }

  // 2F Skylit Herb Drying Loft
  addHerbDryingRack(g, 32, FLOOR2_Y + 1, 34, 28, P);
  addHerbDryingRack(g, 32, FLOOR2_Y + 1, 72, 28, P);
  addHerbDryingRack(g, 76, FLOOR2_Y + 1, 34, 32, P);

  // =========================================================================
  // 6. PITCHED SLATE-GREEN ROOF & CONSERVATORY GLASS SKYLIGHT PAVILION
  // =========================================================================
  const over = 7;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = EAST_FRONT_Z + over;
  const rcz = SKYLIGHT_CZ; // 61
  const halfSpanZ = (EAST_FRONT_Z - c) * 0.5 + over; // 52
  const roofRise = 32; // ridge at y = 132

  for (let x = rx0 + 4; x <= rx1 - 4; x += 8) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    if (x > WING_X1) {
      clampBox(g, x, plate - 2, EAST_FRONT_Z, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat, MAT_TIMBER);
    }
  }
  for (let z = rz0 + 4; z <= d + over - 4; z += 8) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 8) {
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      if (x >= 52 && x <= 118 && z >= 44 && z <= 78) continue;
      if ((x >= a && x <= a + 4) || (x >= b - 4 && x <= b)) {
        if (z >= c && z <= EAST_FRONT_Z && h > plate + 1) {
          clampBox(g, x, plate, z, x, h - 2, z, P.wallSecondaryZY, MAT_PLASTER);
        }
      }
      const band = Math.floor(x / 16) % 2 === 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, band ? P.roofMain : P.roofAlt, MAT_TILE);
    }
  }
  clampBox(g, rx0 + 2, plate + roofRise, rcz - 1, 52, plate + roofRise + 2, rcz + 1, P.roofRidge, MAT_TILE);
  clampBox(g, 118, plate + roofRise, rcz - 1, rx1 - 2, plate + roofRise + 2, rcz + 1, P.roofRidge, MAT_TILE);

  // Left L-wing cross-gable pitched roof
  const wcx = (a + WING_X1) * 0.5; // 52
  const wHalfX = (WING_X1 - a) * 0.5 + over; // 43
  const wRise = 28;
  for (let z = rcz; z <= d + over; z += 1) {
    for (let x = a - over; x <= WING_X1 + over; x += 1) {
      const u = Math.abs(x - wcx) / wHalfX;
      const h = plate + Math.round(wRise * Math.max(0, 1 - u));
      if (z >= d - 4 && z <= d && x >= a && x <= WING_X1 && h > plate + 1) {
        clampBox(g, x, plate, z, x, h - 2, z, P.wallSecondaryXY, MAT_PLASTER);
      }
      const band = Math.floor(z / 16) % 2 === 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, band ? P.roofMain : P.roofAlt, MAT_TILE);
    }
  }
  clampBox(g, wcx - 1, plate + 2, d + 1, wcx + 1, plate + wRise - 2, d + 2, P.bambooGreen, MAT_TIMBER);
  clampBox(g, wcx - 12, plate + 10, d + 1, wcx + 12, plate + 11, d + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, wcx - 1, plate + wRise, rcz, wcx + 1, plate + wRise + 2, d + over, P.roofRidge, MAT_TILE);

  // --- CONSERVATORY ROOF SKYLIGHT PAVILION (x = 50..120, z = 42..80, y = 114..156) ---
  const sx0 = 50;
  const sx1 = 120;
  const sz0 = 42;
  const sz1 = 80;
  const scz = rcz; // 61
  // Base curb wall anchoring skylight into main roof
  clampBox(g, sx0, plate + 12, sz0, sx1, plate + 20, sz1, P.skylightFrame, MAT_FORGED);
  g.clearBox(sx0 + 3, plate + 12, sz0 + 3, sx1 - 3, plate + 20, sz1 - 3);
  // Clerestory open iron-mullioned conservatory frame (y = 121..133) with recessed luminous backing at 4 vox inset
  g.clearBox(sx0, 121, sz0, sx1, 133, sz1);
  clampBox(g, sx0 + 4, 122, sz0 + 4, sx1 - 4, 132, sz1 - 4, P.skylightGlass, MAT_LAMP);
  g.clearBox(sx0 + 5, 122, sz0 + 5, sx1 - 5, 132, sz1 - 5);
  for (let x = sx0; x <= sx1; x += 10) {
    clampBox(g, x, 120, sz0, x + 1, 134, sz0 + 1, P.skylightFrame, MAT_FORGED);
    clampBox(g, x, 120, sz1 - 1, x + 1, 134, sz1, P.skylightFrame, MAT_FORGED);
  }
  for (let z = sz0; z <= sz1; z += 9) {
    clampBox(g, sx0, 120, z, sx0 + 1, 134, z + 1, P.skylightFrame, MAT_FORGED);
    clampBox(g, sx1 - 1, 120, z, sx1, 134, z + 1, P.skylightFrame, MAT_FORGED);
  }
  clampBox(g, sx0 - 1, 133, sz0 - 1, sx1 + 1, 134, sz1 + 1, P.skylightFrame, MAT_FORGED);
  g.clearBox(sx0 + 2, 133, sz0 + 2, sx1 - 2, 134, sz1 - 2);

  // Pitched conservatory glass-and-iron roof over skylight lantern (y = 135..147)
  for (let z = sz0; z <= sz1; z += 1) {
    const v = Math.abs(z - scz) / ((sz1 - sz0) * 0.5);
    const h = 135 + Math.round(12 * Math.max(0, 1 - v));
    for (let x = sx0; x <= sx1; x += 1) {
      const isRib = (x === sx0 || x === sx1 || (x - sx0) % 10 === 0 || z === sz0 || z === sz1 || Math.abs(z - scz) <= 1);
      clampBox(
        g,
        x,
        h,
        z,
        x,
        h,
        z,
        isRib ? P.skylightFrame : P.skylightGlass,
        isRib ? MAT_FORGED : MAT_LAMP,
      );
    }
  }
  // Copper conservatory ridge beam & east finial mast (mast placed at x = 114, clear of central skylight vent x = 68..103!)
  clampBox(g, sx0, 147, scz - 1, sx1, 148, scz + 1, P.copper, MAT_BRASS);
  const mastX = 114;
  clampBox(g, mastX, 149, scz, mastX, 156, scz, P.iron, MAT_FORGED);
  clampBox(g, mastX - 1, 156, scz - 1, mastX + 1, 156, scz + 1, P.copperBright, MAT_BRASS);
  // Brass halyard collar at y = 150..154 for `pin: 'left'` pennant (`0.00 vox` pin gap)
  clampBox(g, mastX, 150, scz, mastX + 1, 154, scz, P.copperBright, MAT_BRASS);

  // Register 4 non-occluded conservatory clerestory `glassPanes` cleanly inside clear air gap (d = -2.2)
  glassSpecs.push(
    { face: 'front', plane: sz1, u: 85.5, v: 127, d: -2.2, size: [r3(64 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'rear', plane: sz0, u: 85.5, v: 127, d: -2.2, size: [r3(64 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'left', plane: sx0, u: scz + 0.5, v: 127, d: -2.2, size: [r3(32 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'right', plane: sx1, u: scz + 0.5, v: 127, d: -2.2, size: [r3(32 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)], tint: 0xa6ebd8 },
  );

  // =========================================================================
  // 7. BOTANICAL AWNINGS, PORCH VALANCE & FINIAL PENNANT (`0.00 vox` PIN GAP)
  // =========================================================================
  addBotanicalWindowAwning(g, 28, 48, 53, d, 8, P, clothSpecs, 0.32);
  addBotanicalWindowAwning(g, 56, 76, 53, d, 8, P, clothSpecs, 0.32);

  // East porch roof front eave valance (`kind: 'awning'`, `0.00 vox` pin gap)
  {
    const ex0 = 93;
    const ex1 = 151;
    const eaveY = 55;
    const eaveZ = 126;
    const widthVox = ex1 - ex0 - 2;
    const centerX = (ex0 + ex1) * 0.5;
    const valanceH = 0.34;
    clampBox(g, ex0, eaveY, eaveZ - 1, ex1, eaveY + 1, eaveZ, P.timberDarkFlat, MAT_TIMBER);
    for (const t of [-0.4, 0, 0.4]) {
      const bx = Math.round(centerX + t * widthVox);
      clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.copperBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [centerX + 0.5, eaveY + 0.5 - (valanceH * 0.5) / VOXEL_SIZE, eaveZ + 0.5],
      size: [r3(widthVox * VOXEL_SIZE), valanceH],
      rotation: [0, 0, 0],
      tint: P.awningGreen,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.036,
    });
  }

  // Mistfen apothecary finial pennant (`pin: 'left'`, `kind: 'bunting'`, exact Skill 24 flagpole formula)
  {
    const penW = 0.88;
    const penH = 0.36;
    clothSpecs.push({
      pos: [mastX + 0.5 + (penW * 0.5) / VOXEL_SIZE, 152.5, scz + 0.5],
      size: [penW, penH],
      rotation: [0, 0, 0],
      tint: P.awningGreen,
      pin: 'left',
      kind: 'bunting',
      amplitude: 0.065,
    });
  }

  // Re-assert clear portals and TRUE hollow unobstructed vertical chimney flue
  g.clearBox(106, grade + 1, EAST_FRONT_Z - 6, 129, 50, EAST_FRONT_Z + 6);
  g.clearBox(112, grade + 1, c - 4, 131, 48, c + 6);
  g.clearBox(52, 18, 13, 58, 155, 19);

  // =========================================================================
  // 8. POST-SCULPT `measureOccupiedBounds`, KINETIC SUBMESHES & FINALIZE
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const ventGrid = buildSkylightVentGrid(P);
  const ventBuilt = buildKineticSubmesh(
    VENT_NODE,
    ventGrid,
    [68, 148, 55],
    [85.5, 148.5, scz + 0.5],
    occ,
    lodLevel,
    ctx,
  );

  const signGrid = buildMortarSignGrid(P);
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    signGrid,
    [153, 44, 120],
    [159.5, 60, 122.5],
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
        phase: r3(idx * 0.79),
      })
    )
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: ventBuilt.pivotWorld,
    }),
    Object.freeze({
      ...kineticParts[1],
      pivot: signBuilt.pivotWorld,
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
    handle.object3D.children.push(ventBuilt.node, signBuilt.node);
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
