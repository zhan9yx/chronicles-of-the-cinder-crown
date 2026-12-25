/**
 * @file src/content/packs/premises/la09_emeraldbough_florist.js
 * Unified Single Gold Version (Batch L2-Arch #27) — Concord of the Emerald Bough Boutique:
 * `c1_prem_emeraldbough_silk_florist_pavilion` (翠环曲木花艺锦衣雅轩 / Emeraldbough Silk Florist Pavilion).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `silk`,
 *   `foliage`, `emissive_lamp`).
 * - Orthogonal face-tangent pale travertine, ivory plaster, bentwood ash-timber & emerald tile
 *   surface craft (`plane: 'xy'|'zy'|'xz'`): grounded travertine plinth (`minY = 0`) with arched
 *   cellar grilles, forecourt terraces & carved entry steps, T-wing two-story pale travertine &
 *   curved ash-wood bentwood pavilion, floral lattice storefront windows (`0` occluded glass),
 *   lush terrace planters & tiered flower buckets, sloped emerald-and-ivory striped awning canopies
 *   with vertical eave valances (`0.00 vox` pin gap), intersecting curved emerald-tiled pavilion
 *   roofs with exposed rafters, glazed botanical skylight lantern cupola, and true 2-story walkable
 *   interior with curved sales counter, silk bolt racks, east staircase, and west hearth with
 *   continuous unobstructed hollow chimney flue.
 * - Separable compact `VoxelCraftGrid` kinetic hanging flower-branch signboard
 *   (`florist_flower_branch_sign`, canonical `mode: 'oscillate'`) suspended from the cantilevered
 *   forged-iron corner scroll bracket.
 * - Reconciled 6-socket / 6-port union (`la09 + p3b`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_emeraldbough_silk_florist_pavilion';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 187; // 11.6875m
const DIM_Y = 166; // 10.375m
const DIM_Z = 147; // 9.1875m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'florist_flower_branch_sign';

export const facadePlan = Object.freeze({
  a: 16,
  b: 170,
  c: 16,
  d: 126,
  mid: 93,
  grade: 10,
  plate: 106,
  stories: 2,
  floors: 2,
});

// T-wing coordinates:
// Main transverse hall: x = 16..170, z = 16..88
// Central south-projecting pavilion wing: x = 56..130, z = 88..126
const WING_X0 = 56;
const WING_X1 = 130;
const MAIN_Z1 = 88;
const WING_CX = 93;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height y = 11..57 = 2.9375m)
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m

const NOMINAL_CX = DIM_X * 0.5; // 93.5
const NOMINAL_CZ = DIM_Z * 0.5; // 73.5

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
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_floral_silk_showroom',
      name: '一楼花艺锦衣正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 164, y0: 11, y1: 57, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_pavilion_display_bay',
      name: '一楼南翼曲木花艺展厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 124, y0: 11, y1: 57, z0: 83, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_silk_atelier_hall',
      name: '二楼裁锦绘样工坊正厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 164, y0: 61, y1: 105, z0: 22, z1: 82 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_botanical_conservatory_bay',
      name: '二楼南翼花艺调香雅室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 124, y0: 61, y1: 105, z0: 83, z1: 120 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 142, x1: 162, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 78 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_pavilion_entrance',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 77, x1: 108, y0: 11, y1: 52, z0: 120, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 120, x1: 143, y0: 11, y1: 50, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: 11, y1: 36, z0: 16, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 40, x1: 46, y0: 16, y1: 158, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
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

const SIGN_PIVOT = Object.freeze([toNomX(WING_X1 + 17), toNomY(79), toNomZ(facadePlan.d)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.08,
    speed: 1.1,
  }),
]);

// Reconciled 6-socket union (`la09` primary + `p3b` legacy)
export const interactionSockets = Object.freeze([
  makeSocket(
    'florist_pavilion_station',
    [0, 0.625, 4.1875],
    [0, 0.625, 3.25],
    [0, 0.625, 4.5],
  ),
  makeSocket(
    'sock_florist_main_entrance',
    [toNomX(WING_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d + 16)],
    [toNomX(WING_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)],
    [toNomX(WING_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d - 14)],
  ),
  makeSocket(
    'sock_florist_rear_door',
    [toNomX(131.5), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c - 12)],
    [toNomX(131.5), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c)],
    [toNomX(131.5), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c + 12)],
  ),
  makeSocket(
    'sock_florist_flower_sign',
    [SIGN_PIVOT[0], toNomY(FLOOR1_Y), toNomZ(facadePlan.d + 12)],
    [SIGN_PIVOT[0], toNomY(66), SIGN_PIVOT[2]],
    [SIGN_PIVOT[0], toNomY(FLOOR1_Y), toNomZ(facadePlan.d + 16)],
    SIGN_NODE,
  ),
  makeSocket(
    'sock_florist_silk_counter',
    [toNomX(59), toNomY(FLOOR1_Y + 1), toNomZ(58)],
    [toNomX(59), toNomY(FLOOR1_Y + 14), toNomZ(48)],
    [toNomX(59), toNomY(FLOOR1_Y + 1), toNomZ(62)],
  ),
  makeSocket(
    'sock_florist_botanical_hearth',
    [toNomX(43), toNomY(FLOOR1_Y + 1), toNomZ(34)],
    [toNomX(43), toNomY(FLOOR1_Y + 6), toNomZ(24)],
    [toNomX(43), toNomY(FLOOR1_Y + 1), toNomZ(38)],
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'florist_silk_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'florist_pavilion_station',
      at: Object.freeze([0, 0.625, 3.25]),
    }),
    Object.freeze({
      id: 'main_pavilion_entrance',
      kind: 'door',
      socket: 'sock_florist_main_entrance',
      at: Object.freeze([toNomX(WING_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      kind: 'door',
      socket: 'sock_florist_rear_door',
      at: Object.freeze([toNomX(131.5), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c)]),
    }),
    Object.freeze({
      id: 'flower_branch_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_florist_flower_sign',
      at: Object.freeze([SIGN_PIVOT[0], toNomY(66), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'silk_florist_counter',
      kind: 'counter',
      socket: 'sock_florist_silk_counter',
      at: Object.freeze([toNomX(59), toNomY(FLOOR1_Y + 14), toNomZ(48)]),
    }),
    Object.freeze({
      id: 'botanical_hearth_light',
      kind: 'light',
      socket: 'sock_florist_botanical_hearth',
      at: Object.freeze([toNomX(43), toNomY(FLOOR1_Y + 6), toNomZ(24)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.6875,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([3.0, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 't_wing_travertine_florist_storefront_and_botanical_terraces',
      planeCoordM: 4.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'pale_travertine_quoins_and_bentwood_pilasters',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'garden_service_arch_and_atelier_casements',
      planeCoordM: -4.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'pale_travertine_quoins_and_bentwood_pilasters',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_floral_lattice_gallery_and_hearth_chimney',
      planeCoordM: -5.8438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'bentwood_pavilion_verge_gable',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_floral_niche_and_signboard_corner_return',
      planeCoordM: 5.8438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'bentwood_pavilion_verge_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_florist_main_entrance',
      portId: 'main_pavilion_entrance',
      role: 'south_pavilion_arched_storefront_portal',
      at: Object.freeze([toNomX(WING_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.625,
      thresholdY: 0.625,
    }),
    Object.freeze({
      socketId: 'sock_florist_rear_door',
      portId: 'rear_garden_service_door',
      role: 'north_garden_service_arch',
      at: Object.freeze([toNomX(131.5), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.c)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.5,
      clearHeightM: 2.5,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_emeraldbough_florist_t_wing',
      minX: -5.8438,
      maxX: 5.8438,
      minZ: -4.5938,
      maxZ: 4.5938,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_pale_travertine_garden_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'florist_ground_travertine_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_travertine_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'florist_upper_bentwood_atelier_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_bentwood_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.75, 6.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_florist_flower_branch_sign',
      kind: 'hanging_shop_sign',
      at: SIGN_PIVOT,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 3.625,
    }),
    Object.freeze({
      id: 'fix_florist_portal_lantern_w',
      kind: 'brass_botanical_lantern',
      at: Object.freeze([toNomX(72), toNomY(46), toNomZ(facadePlan.d + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_florist_portal_lantern_e',
      kind: 'brass_botanical_lantern',
      at: Object.freeze([toNomX(113), toNomY(46), toNomZ(facadePlan.d + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '翠环曲木花艺锦衣雅轩',
  nameZh: '翠环曲木花艺锦衣雅轩',
  nameEn: 'Emeraldbough Silk Florist Pavilion',
  lore: '翠环林地匠人以浅色石灰华与曲木白蜡木营造的T翼双层花艺锦衣雅轩，立面排布雕花檐托、曲木壁柱、内凹花格玻璃橱窗与盛放花箱，翠绿象牙双色精品雨棚下悬花枝锻铁招牌与分层鲜花木桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'street_general_shop',
  polityId: 'concord_emerald_bough',
  stories: 2,
  floors: 2,
  footprintW: 11.6875,
  footprintD: 9.1875,
  wallHeightM: 10.375,
  roofStyle: 'skylight_pavilion',
  massingTopology: 'T_junction',
  wingSide: 'both',
  signatureFeature: 'forged_iron_flower_branch_sign_and_emerald_ivory_awning',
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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.6876, 10.375, 9.1876], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_f1_to_f2_east', kind: 'stair', at: [3.5, 0.625, -0.75], yaw: 0, sizeM: [1.5, 3.5, 4], options: ['stair_oak'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_timber', 'trim_weathered'] },
    { id: 'stair_f1_to_f2_east_alt', kind: 'stair', at: [3.5, 0.625, 0.75], yaw: 0, sizeM: [1.5, 3.5, 4], options: ['stair_oak_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_floral_silk_showroom', floorId: 0, kind: 'hall', x: 0, z: -1, hx: 4.4375, hz: 1.875, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'ground_pavilion_display_bay', floorId: 0, kind: 'gallery', x: 0, z: 2.0313, hx: 1.9375, hz: 1.1563, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'second_silk_atelier_hall', floorId: 1, kind: 'gallery', x: 0, z: -1, hx: 4.4375, hz: 1.875, floorY: 3.75, ceiling: 2.75 },
        { roomId: 'second_botanical_conservatory_bay', floorId: 1, kind: 'gallery', x: 0, z: 2.0313, hx: 1.9375, hz: 1.1563, floorY: 3.75, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'f1_bay_arch', kind: 'archway', from: 'ground_floral_silk_showroom', to: 'ground_pavilion_display_bay', points: [[0, 0.625, 0.5], [0, 0.625, 1.25]] },
        { id: 'f2_bay_arch', kind: 'archway', from: 'second_silk_atelier_hall', to: 'second_botanical_conservatory_bay', points: [[0, 3.75, 0.5], [0, 3.75, 1.25]] },
        { id: 'stair_f1_to_f2_east', kind: 'stair', from: 'ground_floral_silk_showroom', to: 'second_silk_atelier_hall' },
      ],
      targets: [
        { id: 'f1_showroom_focus', kind: 'room', at: [0, 0.625, -1] },
        { id: 'f1_bay_focus', kind: 'room', at: [0, 0.625, 2.0313] },
        { id: 'f2_atelier_focus', kind: 'room', at: [0, 3.75, -1] },
        { id: 'f2_conservatory_focus', kind: 'room', at: [0, 3.75, 2.0313] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_floral_silk_showroom' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_floral_silk_showroom', floorId: 0, kind: 'hall', x: 0, z: 1, hx: 4.4375, hz: 1.875, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'ground_pavilion_display_bay', floorId: 0, kind: 'gallery', x: 0, z: -2.0313, hx: 1.9375, hz: 1.1563, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'second_silk_atelier_hall', floorId: 1, kind: 'gallery', x: 0, z: 1, hx: 4.4375, hz: 1.875, floorY: 3.75, ceiling: 2.75 },
        { roomId: 'second_botanical_conservatory_bay', floorId: 1, kind: 'gallery', x: 0, z: -2.0313, hx: 1.9375, hz: 1.1563, floorY: 3.75, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'f1_bay_arch_alt', kind: 'archway', from: 'ground_floral_silk_showroom', to: 'ground_pavilion_display_bay', points: [[0, 0.625, -0.5], [0, 0.625, -1.25]] },
        { id: 'f2_bay_arch_alt', kind: 'archway', from: 'second_silk_atelier_hall', to: 'second_botanical_conservatory_bay', points: [[0, 3.75, -0.5], [0, 3.75, -1.25]] },
        { id: 'stair_f1_to_f2_east_alt', kind: 'stair', from: 'ground_floral_silk_showroom', to: 'second_silk_atelier_hall' },
      ],
      targets: [
        { id: 'f1_showroom_focus', kind: 'room', at: [0, 0.625, 1] },
        { id: 'f1_bay_focus', kind: 'room', at: [0, 0.625, -2.0313] },
        { id: 'f2_atelier_focus', kind: 'room', at: [0, 3.75, 1] },
        { id: 'f2_conservatory_focus', kind: 'room', at: [0, 3.75, -2.0313] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_floral_silk_showroom' }],
    },
    { id: 'stair_oak', kind: 'stair', widthM: 0.75, points: [[0, 0, 1.25], [0, 3.125, -1.25]] },
    { id: 'trim_timber', kind: 'wall', material: 'timber' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'stair_oak_alt', kind: 'stair', widthM: 0.75, points: [[0, 0, -1.25], [0, 3.125, 1.25]] },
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
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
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

function addWallLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

// Recessed ornate floral lattice glass display window (1F travertine & bentwood, 0 occluded glass)
function addFloralLatticeWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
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

  // Recessed warm sunlit showroom glass backing at d = -5 (leaves d = -4..-2 pure air around glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Curved ash-wood outer frame & ornate floral lattice mullions flush at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, vBase, -3, u1, v1, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0, vBase, -3, u1, vBase + 1, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0, v1 - 1, -3, u1, v1, 0, P.ashDarkFlat, MAT_TIMBER);

  // Outer floral cross-mullions at d = -1..0
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.ashMidFlat, MAT_TIMBER);
  stamp(u0, vMid, -1, u1, vMid, 0, P.ashMidFlat, MAT_TIMBER);
  const q = Math.max(3, Math.round(halfW * 0.5));
  stamp(uCenter - q, vBase, -1, uCenter - q, v1, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(uCenter + q, vBase, -1, uCenter + q, v1, 0, P.ashDarkFlat, MAT_TIMBER);
  // Central brass floral boss at mullion intersection (d = 0..1)
  stamp(uCenter - 1, vMid - 1, 0, uCenter + 1, vMid + 1, 1, P.brass, MAT_BRASS);
  // Curved corner spandrel tracery in top corners of window
  stamp(u0 + 2, v1 - 4, -1, u0 + 3, v1 - 2, 0, P.ashLightFlat, MAT_TIMBER);
  stamp(u1 - 3, v1 - 4, -1, u1 - 2, v1 - 2, 0, P.ashLightFlat, MAT_TIMBER);

  // Carved travertine jambs & bentwood arched hood lintel
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.travertineLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.travertineLight, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.travertineLight, MAT_ASHLAR);
  // Carved corbels under window sill
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 3, P.ashDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.ashDarkFlat, MAT_TIMBER);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 3, P.ashDarkFlat, MAT_TIMBER);

  // Curved bentwood hood & travertine keystone
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 3, P.ashLightFlat, MAT_TIMBER);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.travertineAccent, MAT_ASHLAR);

  // Lush planter box strictly below window sill (foliage <= vBase - 1 so zero glazing occlusion!)
  stamp(u0 - 2, vBase - 7, 2, u1 + 2, vBase - 4, 5, P.planterWood, MAT_TIMBER);
  stamp(u0 - 1, vBase - 3, 2, u1 + 1, vBase - 2, 5, P.foliageA, MAT_FOLIAGE);
  stamp(u0 + 2, vBase - 2, 3, u0 + 5, vBase - 1, 5, bloomColor, MAT_FOLIAGE);
  stamp(uCenter - 2, vBase - 2, 3, uCenter + 2, vBase - 1, 5, P.bloomIvory, MAT_FOLIAGE);
  stamp(u1 - 5, vBase - 2, 3, u1 - 2, vBase - 1, 5, bloomColor, MAT_FOLIAGE);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.8,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xdff5e2,
  });
}

// 2F curved bentwood casement window with floral lattice, sage shutters & terracotta planter box
function addAtelierCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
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

  // Backlit atelier glass at d = -5
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Delicate ash-wood floral lattice mullions flush at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0, vMid, -1, u1, vMid, 0, P.ashDarkFlat, MAT_TIMBER);
  stamp(uCenter - 1, vMid - 1, 0, uCenter + 1, vMid + 1, 1, P.brass, MAT_BRASS);

  // Curved bentwood window surround, arched brow & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.ashDarkFlat, MAT_TIMBER);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0 - 1, v1 + 3, 1, u1 + 1, v1 + 4, 3, P.ashLightFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.ashLightFlat, MAT_TIMBER);

  // Terracotta planter box with greenery & flowers strictly <= vBase - 1
  stamp(u0 - 2, vBase - 7, 1, u1 + 2, vBase - 4, 4, P.terracottaFlat, MAT_TILE);
  stamp(u0 - 1, vBase - 3, 2, u1 + 1, vBase - 2, 4, P.foliageB, MAT_FOLIAGE);
  stamp(uCenter - 3, vBase - 2, 3, uCenter - 1, vBase - 1, 4, bloomColor, MAT_FOLIAGE);
  stamp(uCenter + 1, vBase - 2, 3, uCenter + 3, vBase - 1, 4, P.bloomGold, MAT_FOLIAGE);

  // Flanking louvered sage-emerald shutters with brass hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDeep, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSage, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSage, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSage, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSage, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSage, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.brass, MAT_BRASS);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.brass, MAT_BRASS);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.8,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xfff0c8,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.travertineLight : P.travertineMid, MAT_ASHLAR);
  }
}

function addBentwoodFraming(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.ashMidFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.ashDarkFlat, MAT_TIMBER);

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.ashDarkFlat, MAT_TIMBER);
    stamp(u, y0 + 2, 2, u, y1 - 2, 3, P.ashLightFlat, MAT_TIMBER);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.ashDarkFlat, MAT_TIMBER);
  }

  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const midU = Math.round((sa + sb) * 0.5);
    const halfSpan = Math.max(2, Math.floor((span - 2) * 0.5));
    for (let du = -halfSpan; du <= halfSpan; du += 1) {
      const t = du / halfSpan;
      const archY = Math.round(y1 - 3 - (1 - t * t) * 4);
      stamp(midU + du, archY, 1, midU + du, archY + 1, 2, P.ashLightFlat, MAT_TIMBER);
    }
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.ashMidFlat, MAT_TIMBER);
    }
  }
}

function addCarvedEavesCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.travertineLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.ashDarkFlat, MAT_TIMBER);
  stamp(u0, y + 5, 1, u1, y + 5, 3, P.ashLightFlat, MAT_TIMBER);
  for (let u = u0 + 3; u <= u1 - 3; u += 6) {
    stamp(u - 1, y - 4, 1, u + 1, y + 1, 3, P.ashDarkFlat, MAT_TIMBER);
    stamp(u, y - 5, 1, u, y - 2, 2, P.ashLightFlat, MAT_TIMBER);
    stamp(u, y, 3, u, y + 2, 4, P.ashLightFlat, MAT_TIMBER);
  }
}

function addBotanicalNiche(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.travertineLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.travertineLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.travertineLight, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.travertineShadow, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.shutterSage, MAT_FOLIAGE);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, MAT_BRASS);
  if (halfW >= 5) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.travertineLight,
      joint: P.travertineJoint,
      key: P.travertineAccent,
    });
  }
}

function addFloristFlowerBucket(g, cx, baseY, cz, r, h, bloomColor, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.planterWood, MAT_TIMBER);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 2, cz + r - 1, P.brass, MAT_BRASS);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 2, cz + r, P.brass, MAT_BRASS);
  clampBox(g, cx - r, baseY + h - 2, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.brass, MAT_BRASS);
  clampBox(g, cx - r, baseY + h + 1, cz - r, cx + r, baseY + h + 3, cz + r, P.foliageA, MAT_FOLIAGE);
  clampBox(g, cx - r + 1, baseY + h + 3, cz - r + 1, cx + r - 1, baseY + h + 5, cz + r - 1, bloomColor, MAT_FOLIAGE);
  clampBox(g, cx, baseY + h + 5, cz, cx, baseY + h + 6, cz, P.bloomIvory, MAT_FOLIAGE);
}

function addTerracePlanter(g, x0, baseY, z0, w, h, d, bloomA, bloomB, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.travertineLight, MAT_ASHLAR);
  clampBox(g, x0 + 1, baseY + 2, z0 + 1, x0 + w - 1, baseY + h - 1, z0 + d - 1, P.planterWood, MAT_TIMBER);
  clampBox(g, x0, baseY + h, z0, x0 + w, baseY + h, z0 + d, P.travertineAccent, MAT_ASHLAR);
  clampBox(g, x0 + 1, baseY + h + 1, z0 + 1, x0 + w - 1, baseY + h + 3, z0 + d - 1, P.foliageB, MAT_FOLIAGE);
  const mx = x0 + Math.floor(w * 0.5);
  const mz = z0 + Math.floor(d * 0.5);
  clampBox(g, x0 + 2, baseY + h + 3, z0 + 2, mx - 1, baseY + h + 5, z0 + d - 2, bloomA, MAT_FOLIAGE);
  clampBox(g, mx + 1, baseY + h + 3, z0 + 2, x0 + w - 2, baseY + h + 5, z0 + d - 2, bloomB, MAT_FOLIAGE);
  clampBox(g, mx, baseY + h + 4, mz, mx, baseY + h + 6, mz, P.bloomIvory, MAT_FOLIAGE);
}

// Sloped emerald-and-ivory striped boutique canopy (solid tile courses over rafters + clean valance eave beam)
function addStripedBoutiqueAwning(g, x0, x1, topY, wallZ, projZ, P, clothSpecs, valanceHeightM) {
  // Wall ledger beam & curved iron rafter brackets
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, P.ashDarkFlat, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, P.ashDarkFlat, MAT_TIMBER);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, P.iron, MAT_FORGED);
  }
  // Sloped striped canopy courses (emerald & ivory semantic tile, never intersecting cloth)
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 5) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? P.awningEmerald : P.awningIvory, MAT_TILE);
    }
  }
  // Front eave timber crossbar for vertical cloth valance (`maxClothPinGapVoxels === 0.00`)
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, P.ashDarkFlat, MAT_TIMBER);
  for (const bx of [x0 + 3, midX, x1 - 3]) {
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.brass, MAT_BRASS);
  }
  const widthM = r3((x1 - x0 - 2) * VOXEL_SIZE);
  const halfH = valanceHeightM * 0.5;
  clothSpecs.push({
    pos: [(x0 + x1) * 0.5, eaveY - halfH / VOXEL_SIZE + 0.5, eaveZ + 0.4],
    size: [widthM, valanceHeightM],
    rotation: [0, 0, 0],
    tint: P.awningEmerald,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.032,
  });
}

// Separable compact kinetic flower-branch guild signboard (`florist_flower_branch_sign`)
function buildKineticSignChild(worldPos, lodLevel, P) {
  const gSign = new VoxelCraftGrid(22, 24, 6, { voxelSizeMeters: VOXEL_SIZE });
  // Twin iron suspension chains anchored at top pivot (y = 18..23)
  clampBox(gSign, 4, 17, 2, 4, 23, 3, P.iron, MAT_FORGED);
  clampBox(gSign, 17, 17, 2, 17, 23, 3, P.iron, MAT_FORGED);
  // Ornate forged-iron & emerald silk signboard frame (x = 1..20, y = 1..16, z = 2..3)
  clampBox(gSign, 1, 1, 2, 20, 16, 3, P.iron, MAT_FORGED);
  clampBox(gSign, 3, 3, 2, 18, 14, 3, P.awningEmerald, MAT_SILK);
  // Sculpted 3D Flowering Branch Emblem proud on both faces (z = 1..4)
  const scx = 10;
  for (let s = -5; s <= 5; s += 1) {
    clampBox(gSign, scx + s, 8 + Math.round(s * 0.5), 1, scx + s, 9 + Math.round(s * 0.5), 4, P.brass, MAT_BRASS);
  }
  clampBox(gSign, scx - 4, 8, 1, scx - 2, 10, 4, P.copperLeaf, MAT_FOLIAGE);
  clampBox(gSign, scx + 2, 7, 1, scx + 4, 9, 4, P.copperLeaf, MAT_FOLIAGE);
  clampBox(gSign, scx - 5, 5, 1, scx - 3, 7, 4, P.bloomRose, MAT_FOLIAGE);
  clampBox(gSign, scx - 1, 10, 1, scx + 1, 12, 4, P.bloomGold, MAT_FOLIAGE);
  clampBox(gSign, scx + 4, 11, 1, scx + 6, 13, 4, P.bloomRose, MAT_FOLIAGE);

  const subRes = buildCraftAssetHandle(`${entryId}_${SIGN_NODE}`, gSign, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const offY = 23 * VOXEL_SIZE;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i];
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2];
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name: SIGN_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: orthoPaint('ashlar', 0x9b9282, 'xz', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    plinthStone: orthoPaint('ashlar', 0xc2b7a3, 'xy', { courseH: 8, blockW: 18, mortar: false, variance: 0.055 }),
    courtyardPaver: orthoPaint('ashlar', 0xd8ceb8, 'xz', { courseH: 10, blockW: 16, blockD: 12, mortar: false, variance: 0.06 }),
    travertineXY: orthoPaint('ashlar', 0xe6dcc8, 'xy', { courseH: 10, blockW: 22, mortar: false, variance: 0.055 }),
    travertineZY: orthoPaint('ashlar', 0xe6dcc8, 'zy', { courseH: 10, blockW: 22, mortar: false, variance: 0.055 }),
    travertineShadow: 0xbcb19b,
    travertineMid: 0xd4c8b2,
    travertineLight: 0xf1eadb,
    travertineAccent: 0xf8f3e8,
    travertineJoint: 0x9c917e,
    plasterXY: orthoPaint('plaster', 0xf3ede0, 'xy', { variance: 0.045 }),
    plasterZY: orthoPaint('plaster', 0xf3ede0, 'zy', { variance: 0.045 }),
    ashDark: orthoPaint('timber', 0x73593e, 'xy', { plankW: 6, plankLen: 26, variance: 0.05 }),
    ashDarkFlat: 0x73593e,
    ashMidFlat: 0x9b7e5c,
    ashLightFlat: 0xc8ae89,
    ashPlank: orthoPaint('timber', 0xb89a72, 'xz', { plankW: 6, plankLen: 28, variance: 0.055 }),
    planterWood: orthoPaint('timber', 0x85603e, 'xy', { plankW: 5, plankLen: 18, variance: 0.05 }),
    terracottaFlat: 0xc26a4a,
    emeraldRoof: orthoPaint('tile', 0x22664e, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.06 }),
    emeraldRoofAlt: orthoPaint('tile', 0x2e7d61, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.06 }),
    emeraldRidge: 0x164736,
    shutterSage: 0x458066,
    shutterDeep: 0x26523f,
    awningEmerald: 0x1f6e52,
    awningIvory: 0xf6f0e1,
    iron: 0x2a3136,
    ironHighlight: 0x4b575e,
    brass: 0xd4a64a,
    brassBright: 0xebca6e,
    copperLeaf: 0x5c9e78,
    windowGlow: 0xffe4a0,
    skylightGlow: 0xdcf4e8,
    lanternGlow: 0xffe9ad,
    hearthGlow: 0xff7a36,
    foliageA: 0x2e6b3c,
    foliageB: 0x4d9455,
    bloomRose: 0xd6516b,
    bloomGold: 0xeab63e,
    bloomLavender: 0x986ec4,
    bloomIvory: 0xfaf5e8,
    silkEmerald: 0x278763,
    silkCrimson: 0xb8354c,
    silkGold: 0xdca43a,
    silkAzure: 0x3b76a8,
    parchment: 0xefe3c8,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED TRAVERTINE PLINTH & BOTANICAL FORECOURT TERRACES (y = 0..10)
  // =========================================================================
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.plinthDark, MAT_STONE);
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.courtyardPaver, MAT_STONE);
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStone, MAT_STONE);
  clampBox(g, WING_X0 - 4, 0, MAIN_Z1, WING_X1 + 4, grade, d + 4, P.plinthStone, MAT_STONE);

  clampBox(g, a - 2, 0, MAIN_Z1 + 1, WING_X0 - 1, grade - 1, d + 2, P.courtyardPaver, MAT_STONE);
  clampBox(g, WING_X1 + 1, 0, MAIN_Z1 + 1, b + 2, grade - 1, d + 2, P.courtyardPaver, MAT_STONE);

  // Curved-step travertine grand entry stairs at south pavilion portal
  clampBox(g, 70, 0, 127, 116, 8, 133, P.plinthStone, MAT_STONE);
  clampBox(g, 73, 0, 134, 113, 6, 138, P.courtyardPaver, MAT_STONE);
  clampBox(g, 76, 0, 139, 110, 4, 143, P.travertineLight, MAT_ASHLAR);

  // Flanking terrace garden steps down to street apron
  clampBox(g, 24, 0, d + 3, 48, 6, d + 9, P.plinthStone, MAT_STONE);
  clampBox(g, 26, 0, d + 10, 46, 4, d + 14, P.courtyardPaver, MAT_STONE);
  clampBox(g, 138, 0, d + 3, 162, 6, d + 9, P.plinthStone, MAT_STONE);
  clampBox(g, 140, 0, d + 10, 160, 4, d + 14, P.courtyardPaver, MAT_STONE);

  // Rear service stone landing stoop
  clampBox(g, 118, 0, c - 8, 145, 7, c - 1, P.plinthStone, MAT_STONE);
  clampBox(g, 120, 0, c - 12, 143, 4, c - 9, P.courtyardPaver, MAT_STONE);

  // Carved travertine garden bollards with brass finial caps around forecourt corners
  for (const [bx, bz] of [[12, 138], [66, 141], [120, 141], [174, 138], [12, 12], [174, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 11, bz + 2, P.travertineLight, MAT_ASHLAR);
    clampBox(g, bx - 1, 12, bz - 1, bx + 1, 13, bz + 1, P.brass, MAT_BRASS);
  }

  // Carved arched plinth cellar grilles along rear and side skirts
  for (const ax of [36, 74, 108, 154]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.travertineLight, MAT_ASHLAR);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, MAT_FORGED);
  }
  for (const az of [36, 66]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.travertineLight, MAT_ASHLAR);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, MAT_FORGED);
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.travertineLight, MAT_ASHLAR);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, MAT_FORGED);
  }

  // =========================================================================
  // 2. T-WING TWO-STORY SHELL: 1F PALE TRAVERTINE + 2F BENTWOOD PAVILION
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.travertineXY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, MAIN_Z1, WING_X1, FLOOR2_Y - 1, d, P.travertineXY, MAT_ASHLAR);
  // Orthogonal side-wall travertine faces (`plane: 'zy'`)
  clampBox(g, a, grade, c, a + 2, FLOOR2_Y - 1, MAIN_Z1, P.travertineZY, MAT_ASHLAR);
  clampBox(g, b - 2, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.travertineZY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, MAIN_Z1, WING_X0 + 2, FLOOR2_Y - 1, d, P.travertineZY, MAT_ASHLAR);
  clampBox(g, WING_X1 - 2, grade, MAIN_Z1, WING_X1, FLOOR2_Y - 1, d, P.travertineZY, MAT_ASHLAR);

  // 2F Ivory plaster & bentwood atelier shell (y = 60..106)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterXY, MAT_PLASTER);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, WING_X1, plate, d, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 2, plate, MAIN_Z1, P.plasterZY, MAT_PLASTER);
  clampBox(g, b - 2, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterZY, MAT_PLASTER);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, WING_X0 + 2, plate, d, P.plasterZY, MAT_PLASTER);
  clampBox(g, WING_X1 - 2, FLOOR2_Y, MAIN_Z1, WING_X1, plate, d, P.plasterZY, MAT_PLASTER);

  // Carve walkable 1F & 2F interiors (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F Floor finish: pale travertine and ash-wood inlay parquet
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      if (z > MAIN_Z1 - 6 && (x < WING_X0 + 6 || x > WING_X1 - 6)) continue;
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      const xMax = z > MAIN_Z1 - 6 ? WING_X1 - 6 : b - 6;
      const zMax = (x < WING_X0 + 6 || x > WING_X1 - 6) ? MAIN_Z1 - 6 : d - 6;
      clampBox(g, x, grade, z, Math.min(xMax, x + 7), grade, Math.min(zMax, z + 7), alt ? P.travertineLight : P.ashPlank, alt ? MAT_ASHLAR : MAT_TIMBER);
    }
  }

  // 2F Structural ash-wood floor slab & curved ceiling tie beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.ashPlank, MAT_TIMBER);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.ashPlank, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = (bx >= WING_X0 + 6 && bx <= WING_X1 - 6) ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.ashDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.ashDarkFlat, MAT_TIMBER);
  }

  // Interior 1F travertine-based ash-wood columns framing the T-wing junction
  for (const [px, pz] of [[68, 80], [118, 80], [68, 48], [118, 48]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.travertineLight, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.ashMidFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON T-WING FACADES
  // =========================================================================
  const fFrontPavilion = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fFrontMain = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeftMain = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fLeftWing = semanticWallFrame(g, 'left', WING_X0, MAT_ASHLAR);
  const fRightMain = semanticWallFrame(g, 'right', b, MAT_ASHLAR);
  const fRightWing = semanticWallFrame(g, 'right', WING_X1, MAT_ASHLAR);

  const segments = [
    [fFrontPavilion, WING_X0, WING_X1],
    [fFrontMain, a, WING_X0],
    [fFrontMain, WING_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftWing, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightWing, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone, MAT_STONE);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.travertineLight, MAT_ASHLAR);
    stamp(u0, 32, 1, u1, 33, 2, P.travertineLight, MAT_ASHLAR);
    addCarvedEavesCornice(stamp, u0, u1, 56, P);
    addBentwoodFraming(stamp, u0, u1, 62, 100, 11, P);
    addCarvedEavesCornice(stamp, u0, u1, 101, P);
    addCornerQuoins(stamp, u0, 1, grade + 6, 54, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 54, P);
  }

  // --- FRONT (SOUTH) CENTRAL T-WING PAVILION (z = 126, x = 56..130) ---
  for (const px of [64, 122]) {
    steppedPier(fFrontPavilion, { center: px, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  g.clearBox(77, grade + 1, d - 6, 108, 52, d + 5);
  archRing(fFrontPavilion, {
    center: WING_CX,
    spring: 38,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: P.travertineLight,
    joint: P.travertineJoint,
    key: P.travertineAccent,
  });
  fFrontPavilion(74, grade + 1, -2, 76, 52, 3, P.ashDarkFlat, MAT_TIMBER);
  fFrontPavilion(109, grade + 1, -2, 111, 52, 3, P.ashDarkFlat, MAT_TIMBER);
  clampBox(g, 77, grade + 1, d - 5, 78, 44, d - 1, P.ashMidFlat, MAT_TIMBER);
  clampBox(g, 107, grade + 1, d - 5, 108, 44, d - 1, P.ashMidFlat, MAT_TIMBER);
  addWallLantern(g, 72, 50, d + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 113, 50, d + 5, P.brass, P.iron, P.lanternGlow);
  addAtelierCasementWindow(g, fFrontPavilion, 'front', d, 75, 70, 7, 21, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fFrontPavilion, 'front', d, 111, 70, 7, 21, P, glassSpecs, P.bloomLavender);

  // --- FRONT (SOUTH) FLANKING WEST & EAST MAIN HALL BAYS (z = 88) ---
  steppedPier(fFrontMain, { center: 22, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  steppedPier(fFrontMain, { center: 164, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  addFloralLatticeWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 20, 10, 27, P, glassSpecs, P.bloomRose);
  addFloralLatticeWindow(g, fFrontMain, 'front', MAIN_Z1, 148, 20, 10, 27, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 38, 70, 7, 21, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 148, 70, 7, 21, P, glassSpecs, P.bloomRose);

  // --- LEFT (WEST) PAVILION WING & MAIN WALL ---
  addFloralLatticeWindow(g, fLeftWing, 'left', WING_X0, 107, 20, 9, 27, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fLeftWing, 'left', WING_X0, 107, 70, 6, 21, P, glassSpecs, P.bloomRose);
  for (const pz of [24, 52, 80]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  addFloralLatticeWindow(g, fLeftMain, 'left', a, 38, 20, 8, 26, P, glassSpecs, P.bloomGold);
  addFloralLatticeWindow(g, fLeftMain, 'left', a, 66, 20, 8, 26, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fLeftMain, 'left', a, 38, 70, 6, 21, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fLeftMain, 'left', a, 66, 70, 6, 21, P, glassSpecs, P.bloomGold);

  // --- RIGHT (EAST) PAVILION WING & MAIN WALL ---
  addFloralLatticeWindow(g, fRightWing, 'right', WING_X1, 107, 20, 9, 27, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fRightWing, 'right', WING_X1, 107, 70, 6, 21, P, glassSpecs, P.bloomGold);
  for (const pz of [24, 52, 80]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  addFloralLatticeWindow(g, fRightMain, 'right', b, 38, 20, 8, 26, P, glassSpecs, P.bloomLavender);
  addBotanicalNiche(fRightMain, 66, 20, 7, 26, P);
  addAtelierCasementWindow(g, fRightMain, 'right', b, 38, 70, 6, 21, P, glassSpecs, P.bloomRose);
  addAtelierCasementWindow(g, fRightMain, 'right', b, 66, 70, 6, 21, P, glassSpecs, P.bloomLavender);

  // --- REAR (NORTH) GARDEN WALL (z = 16) ---
  for (const px of [24, 62, 108, 160]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.travertineLight, trim: P.ashDarkFlat });
  }
  g.clearBox(120, grade + 1, c - 4, 143, 50, c + 6);
  archRing(fRear, {
    center: 132,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.travertineLight,
    joint: P.travertineJoint,
    key: P.travertineAccent,
  });
  addWallLantern(g, 116, 48, c - 4, P.brass, P.iron, P.lanternGlow);
  addFloralLatticeWindow(g, fRear, 'rear', c, 85, 20, 11, 26, P, glassSpecs, P.bloomRose);
  addBotanicalNiche(fRear, 42, 20, 6, 24, P);
  addAtelierCasementWindow(g, fRear, 'rear', c, 42, 70, 6, 21, P, glassSpecs, P.bloomGold);
  addAtelierCasementWindow(g, fRear, 'rear', c, 85, 70, 8, 21, P, glassSpecs, P.bloomLavender);
  addAtelierCasementWindow(g, fRear, 'rear', c, 132, 70, 7, 21, P, glassSpecs, P.bloomRose);

  // =========================================================================
  // 4. CANTILEVERED FORGED-IRON BRACKET FOR SEPARABLE KINETIC SIGNBOARD
  // =========================================================================
  clampBox(g, WING_X1 + 1, 58, d - 2, WING_X1 + 2, 82, d + 2, P.iron, MAT_FORGED);
  clampBox(g, WING_X1 + 2, 80, d - 1, WING_X1 + 29, 82, d + 1, P.iron, MAT_FORGED);
  for (let s = 0; s <= 17; s += 1) {
    const sx = WING_X1 + 2 + s;
    const sy = 62 + s;
    clampBox(g, sx, sy, d, sx + 1, sy + 1, d, P.iron, MAT_FORGED);
  }
  clampBox(g, WING_X1 + 30, 80, d, WING_X1 + 33, 81, d, P.brassBright, MAT_BRASS);
  clampBox(g, WING_X1 + 27, 83, d, WING_X1 + 29, 85, d, P.copperLeaf, MAT_FOLIAGE);
  addWallLantern(g, WING_X1 + 4, 60, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. SLOPED STRIPED BOUTIQUE AWNINGS, VALANCES & TIERED FLORIST BUCKETS
  // =========================================================================
  addStripedBoutiqueAwning(g, 22, 54, 53, MAIN_Z1, 11, P, clothSpecs, 0.32);
  addStripedBoutiqueAwning(g, 132, 164, 53, MAIN_Z1, 11, P, clothSpecs, 0.32);
  addStripedBoutiqueAwning(g, 68, 118, 55, d, 11, P, clothSpecs, 0.34);

  // Two vertical boutique silk banners on solid outer 2F front piers of main hall (clear of all shutters!)
  for (const [bx, tint] of [[22, P.awningEmerald], [164, P.silkCrimson]]) {
    clampBox(g, bx - 3, 94, MAIN_Z1 + 1, bx + 3, 95, MAIN_Z1 + 4, P.iron, MAT_FORGED);
    for (const dx of [-2, 0, 2]) {
      clampBox(g, bx + dx, 94, MAIN_Z1 + 4, bx + dx, 95, MAIN_Z1 + 4, P.brass, MAT_BRASS);
    }
    const banH = 1.0;
    clothSpecs.push({
      pos: [bx + 0.5, 94.5 - (banH * 0.5) / VOXEL_SIZE, MAIN_Z1 + 4.5],
      size: [0.42, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.045,
    });
  }

  // Terrace planter boxes & tiered florist flower buckets grounded on forecourt terraces
  addTerracePlanter(g, 18, grade, 114, 16, 6, 8, P.bloomRose, P.bloomGold, P);
  addTerracePlanter(g, 152, grade, 114, 16, 6, 8, P.bloomLavender, P.bloomRose, P);
  clampBox(g, 22, grade, 94, 48, grade + 4, 102, P.ashMidFlat, MAT_TIMBER);
  clampBox(g, 24, grade + 5, 94, 46, grade + 8, 98, P.ashLightFlat, MAT_TIMBER);
  addFloristFlowerBucket(g, 28, grade + 5, 100, 3, 6, P.bloomRose, P);
  addFloristFlowerBucket(g, 38, grade + 5, 100, 3, 6, P.bloomGold, P);
  addFloristFlowerBucket(g, 33, grade + 9, 96, 3, 6, P.bloomLavender, P);

  clampBox(g, 138, grade, 94, 164, grade + 4, 102, P.ashMidFlat, MAT_TIMBER);
  clampBox(g, 140, grade + 5, 94, 162, grade + 8, 98, P.ashLightFlat, MAT_TIMBER);
  addFloristFlowerBucket(g, 144, grade + 5, 100, 3, 6, P.bloomGold, P);
  addFloristFlowerBucket(g, 154, grade + 5, 100, 3, 6, P.bloomRose, P);
  addFloristFlowerBucket(g, 149, grade + 9, 96, 3, 6, P.bloomIvory, P);

  addFloristFlowerBucket(g, 64, grade + 1, d + 4, 3, 7, P.bloomRose, P);
  addFloristFlowerBucket(g, 122, grade + 1, d + 4, 3, 7, P.bloomLavender, P);

  // =========================================================================
  // 6. WALKABLE INTERIOR: FLORAL & SILK SHOWROOM, ATELIER, HEARTH & STAIRS
  // =========================================================================
  clampBox(g, 34, grade + 1, 44, 84, grade + 12, 51, P.ashDarkFlat, MAT_TIMBER);
  clampBox(g, 33, grade + 13, 43, 85, grade + 14, 52, P.travertineLight, MAT_ASHLAR);
  clampBox(g, 42, grade + 15, 45, 50, grade + 18, 49, P.silkEmerald, MAT_SILK);
  clampBox(g, 54, grade + 15, 45, 62, grade + 18, 49, P.silkCrimson, MAT_SILK);
  clampBox(g, 68, grade + 15, 46, 72, grade + 20, 49, P.terracottaFlat, MAT_TILE);
  clampBox(g, 67, grade + 21, 45, 73, grade + 24, 50, P.bloomRose, MAT_FOLIAGE);

  clampBox(g, 64, grade + 1, 22, 114, grade + 34, 28, P.ashDarkFlat, MAT_TIMBER);
  for (const sy of [grade + 9, grade + 18, grade + 27]) {
    g.clearBox(66, sy - 6, 24, 112, sy - 1, 29);
    clampBox(g, 68, sy - 6, 24, 77, sy - 3, 27, P.silkEmerald, MAT_SILK);
    clampBox(g, 80, sy - 6, 24, 89, sy - 2, 27, P.silkGold, MAT_SILK);
    clampBox(g, 92, sy - 6, 24, 100, sy - 3, 27, P.silkCrimson, MAT_SILK);
    clampBox(g, 103, sy - 6, 24, 111, sy - 2, 27, P.silkAzure, MAT_SILK);
  }

  clampBox(g, 78, grade + 1, 94, 108, grade + 9, 108, P.ashMidFlat, MAT_TIMBER);
  g.clearBox(81, grade + 1, 97, 105, grade + 7, 105);
  clampBox(g, 82, grade + 10, 96, 88, grade + 14, 102, P.foliageB, MAT_FOLIAGE);
  clampBox(g, 83, grade + 14, 97, 87, grade + 16, 101, P.bloomRose, MAT_FOLIAGE);
  clampBox(g, 94, grade + 10, 97, 104, grade + 12, 105, P.silkGold, MAT_SILK);

  // Interior ash-wood staircase along east wall
  g.clearBox(142, FLOOR2_Y - 2, 26, 163, FLOOR2_Y + 1, 78);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 76 - s * 2;
    clampBox(g, 144, FLOOR1_Y + 1, sz - 1, 162, sy, sz, P.ashPlank, MAT_TIMBER);
    clampBox(g, 143, sy + 1, sz, 144, sy + 10, sz, P.ashDarkFlat, MAT_TIMBER);
    clampBox(g, 143, sy + 10, sz - 1, 144, sy + 11, sz + 1, P.ashLightFlat, MAT_TIMBER);
  }
  clampBox(g, 141, FLOOR2_Y + 1, 26, 142, FLOOR2_Y + 12, 78, P.ashDarkFlat, MAT_TIMBER);
  for (let z = 30; z <= 74; z += 6) {
    g.clearBox(141, FLOOR2_Y + 3, z, 142, FLOOR2_Y + 10, z + 3);
  }

  // West-north travertine hearth & chimney breast with TRUE HOLLOW FLUE
  clampBox(g, 34, grade + 1, 12, 52, 36, 28, P.plinthStone, MAT_STONE);
  g.clearBox(38, grade + 2, 20, 48, 28, 30);
  clampBox(g, 39, grade + 2, 21, 47, grade + 4, 25, P.hearthGlow, MAT_LAMP);
  clampBox(g, 32, 31, 19, 54, 34, 30, P.travertineLight, MAT_ASHLAR);
  clampBox(g, 36, 36, 11, 50, 154, 23, P.plinthStone, MAT_STONE);
  clampBox(g, 34, 153, 9, 52, 156, 25, P.travertineLight, MAT_ASHLAR);
  clampBox(g, 35, 157, 10, 51, 158, 24, P.emeraldRidge, MAT_TILE);
  g.clearBox(40, 16, 14, 46, 160, 20);

  // 2F Silk tailoring atelier cutting table & botanical worktable
  clampBox(g, 74, FLOOR2_Y + 1, 40, 112, FLOOR2_Y + 9, 58, P.ashMidFlat, MAT_TIMBER);
  g.clearBox(77, FLOOR2_Y + 1, 43, 109, FLOOR2_Y + 7, 55);
  clampBox(g, 78, FLOOR2_Y + 10, 44, 96, FLOOR2_Y + 11, 54, P.silkEmerald, MAT_SILK);
  clampBox(g, 99, FLOOR2_Y + 10, 44, 108, FLOOR2_Y + 11, 54, P.parchment, MAT_SILK);
  clampBox(g, 78, FLOOR2_Y + 1, 96, 108, FLOOR2_Y + 8, 108, P.ashLightFlat, MAT_TIMBER);
  clampBox(g, 82, FLOOR2_Y + 9, 98, 90, FLOOR2_Y + 13, 104, P.foliageB, MAT_FOLIAGE);
  clampBox(g, 96, FLOOR2_Y + 9, 99, 104, FLOOR2_Y + 12, 105, P.bloomGold, MAT_FOLIAGE);

  // =========================================================================
  // 7. INTERSECTING EMERALD-TILED T-WING PAVILION ROOFS & SKYLIGHT LANTERN
  // =========================================================================
  const over = 7;
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.ashDarkFlat, MAT_TIMBER);
    const zSouth = (x >= WING_X0 && x <= WING_X1) ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.ashDarkFlat, MAT_TIMBER);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : WING_X0;
    const xEast = z <= MAIN_Z1 ? b : WING_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.ashDarkFlat, MAT_TIMBER);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.ashDarkFlat, MAT_TIMBER);
  }

  const mainCz = (c + MAIN_Z1) * 0.5; // 52
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 43
  const mainRise = 40; // peaks at y = 146
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const kick = Math.round(3 * Math.pow(Math.min(1, v), 4));
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v)) + kick;
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.emeraldRoof : P.emeraldRoofAlt;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterZY, MAT_PLASTER);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterZY, MAT_PLASTER);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.ashDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.ashDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col, MAT_TILE);
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.ashLightFlat, MAT_TIMBER);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.ashLightFlat, MAT_TIMBER);
  }
  clampBox(g, a - over, 146, mainCz - 2, b + over, 148, mainCz + 2, P.emeraldRidge, MAT_TILE);
  clampBox(g, a - over + 1, 149, mainCz, b + over - 1, 149, mainCz, P.brass, MAT_BRASS);

  const wingCx = WING_CX;
  const wingHalfX = (WING_X1 - WING_X0) * 0.5 + over; // 44
  const wingRise = 38; // peaks at y = 144
  for (let x = WING_X0 - over; x <= WING_X1 + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const kick = Math.round(3 * Math.pow(Math.min(1, u), 4));
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u)) + kick;
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.emeraldRoof : P.emeraldRoofAlt;
    if (x >= WING_X0 && x <= WING_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterXY, MAT_PLASTER);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 15) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.ashDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col, MAT_TILE);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.ashLightFlat, MAT_TIMBER);
  }
  clampBox(g, wingCx - 2, 144, mainCz, wingCx + 2, 146, d + over, P.emeraldRidge, MAT_TILE);
  clampBox(g, wingCx - 5, 118, d - 2, wingCx + 5, 128, d + 2, P.ashDarkFlat, MAT_TIMBER);
  clampBox(g, wingCx - 3, 120, d - 1, wingCx + 3, 126, d + 1, P.skylightGlow, MAT_LAMP);
  clampBox(g, wingCx, 120, d, wingCx, 126, d + 2, P.brass, MAT_BRASS);
  clampBox(g, wingCx - 3, 123, d, wingCx + 3, 123, d + 2, P.brass, MAT_BRASS);

  // Glazed botanical skylight lantern cupola crowning the T-wing roof intersection
  clampBox(g, 78, 140, 42, 108, 154, 62, P.ashDarkFlat, MAT_TIMBER);
  clampBox(g, 81, 144, 41, 105, 152, 63, P.skylightGlow, MAT_LAMP);
  clampBox(g, 77, 144, 45, 109, 152, 59, P.skylightGlow, MAT_LAMP);
  for (const mx of [85, 93, 101]) {
    clampBox(g, mx, 143, 41, mx, 153, 63, P.ashLightFlat, MAT_TIMBER);
  }
  for (let dz = 0; dz <= 12; dz += 1) {
    const sh = 154 + Math.round(7 * (1 - dz / 12));
    clampBox(g, 76, sh - 1, mainCz - dz, 110, sh, mainCz + dz, P.emeraldRoof, MAT_TILE);
  }
  clampBox(g, 76, 161, mainCz - 1, 110, 162, mainCz + 1, P.emeraldRidge, MAT_TILE);
  clampBox(g, wingCx, 161, mainCz, wingCx, 165, mainCz, P.brassBright, MAT_BRASS);
  clampBox(g, wingCx - 2, 163, mainCz, wingCx + 2, 163, mainCz, P.brass, MAT_BRASS);

  // Re-assert clear portals and hollow chimney flue after roof construction
  g.clearBox(77, grade + 1, d - 6, 108, 52, d + 5);
  g.clearBox(120, grade + 1, c - 4, 143, 50, c + 6);
  g.clearBox(40, 16, 14, 46, 160, 20);

  // =========================================================================
  // 8. POST-SCULPT `measureOccupiedBounds` & RUNTIME HANDLE ASSEMBLY
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.04,
        phase: r3(idx * 0.73),
      };
      return Object.freeze(part);
    })
  );

  const signWorldPos = [r4((WING_X1 + 17 - cx) * VOXEL_SIZE), r4((80 - minVY) * VOXEL_SIZE), r4((d - cz) * VOXEL_SIZE)];
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze(signWorldPos),
    }),
  ]);

  const h = finish(idArg || entryId, g, ctx, {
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

  const signNode = buildKineticSignChild(signWorldPos, lodLevel, P);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(signNode);
    h.object3D.getObjectByName = (targetName) =>
      h.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.paletteAccentHex = shadeColorHex(P.awningEmerald, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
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
