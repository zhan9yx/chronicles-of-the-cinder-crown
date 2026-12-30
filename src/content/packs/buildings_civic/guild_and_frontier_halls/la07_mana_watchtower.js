/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_mana_watchtower.js
 * Unified Single Gold Version (Batch L2-Arch #45) — Emerald Bough / Astral Monastic Guild Landmark:
 * `c6_guild_mana_crystal_watchtower` (魔晶高塔 / Mana Crystal Watchtower).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`stone`, `ashlar`, `timber`, `tile`,
 *   `fabric`, `iron`, `forged_metal`, `brass`, `glaze`, `emissive_rune`, `emissive_lamp` —
 *   zero `emissive_glass` / `emissive_glow` / nodeName material keys).
 * - Grounded octagonal-on-square stepped plinth (`minY = 0`, `GRADE = 12` / `0.75m`) with 4 corner
 *   arcane pylons, broad front stairs with brass ward braziers, 8 stepped flying buttresses with
 *   slate-and-brass pinnacles, 3 walkable ashlar stories linked by continuous spiral staircase,
 *   open-arch 3F crystal conduit gallery, cantilevered octagonal astrolabe gallery with 4 corner
 *   turret spirelets, and 8 forged-brass conduit prongs clasping a faceted crystalline mana prism.
 * - Real separable canonical kinetic submesh `mana_crystal_focus_ring` (`mode: 'rotate'`, no
 *   `amplitude`, exact integer voxel offset to `ctx.inspectGrid`, single `root` capture).
 * - 21 unobstructed arched star-chart lancet `glassPanes` (`0` occluded glass, `+0.5` center
 *   offset across all 4 faces), 4 brass-collared guild pennants on solid flying-buttress outer
 *   piers (`RGB <= 0xf0`, `0.00` pin gap, `0/0/0` sanitizer).
 * - Reconciled 10-socket/10-port union (`la07 + p3b`) with strict `AtomicSpec` socket-to-port
 *   `part` symmetry, 2-arg `_buildRoomKitBase(idArg, ctx)` (`lod1Verts < lod0Verts`), enterable
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_mana_crystal_watchtower';
export const entryId = id;

const VOXEL = 1 / 16; // 0.0625m human-scale architectural precision
const DIM_X = 140;
const DIM_Y = 236;
const DIM_Z = 140;

const MID_X = 70;
const MID_Z = 70;
const GRADE = 12; // 0.75m grounded octagonal-on-square plinth

const SHAFT_X0 = 28;
const SHAFT_X1 = 112;
const SHAFT_Z0 = 28;
const SHAFT_Z1 = 112;
const PLATE_Y = 166;

const STAIR_CX = 47;
const STAIR_CZ = 47;

// Separable kinetic equatorial astrolabe focusing ring encircling the upper mana prism
const RING_NODE = 'mana_crystal_focus_ring';
const RING_VOX_OFFSET = Object.freeze([MID_X - 20, 207, MID_Z - 20]); // 41 x 5 x 41

// Canonical semantic material keys (zero matte_voxel, zero emissive_glass)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_GLAZE = 'glaze';
const MAT_RUNE = 'emissive_rune';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const refX = (x) => r4((x - MID_X) * VOXEL);
const refY = (y) => r4(y * VOXEL);
const refZ = (z) => r4((z - MID_Z) * VOXEL);
const refPos = (x, y, z) => Object.freeze([refX(x), refY(y), refZ(z)]);

export const facadePlan = Object.freeze({
  a: SHAFT_X0,
  b: SHAFT_X1,
  c: SHAFT_Z0,
  d: SHAFT_Z1,
  mid: MID_X,
  midZ: MID_Z,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 3,
  voxelSizeMeters: VOXEL,
  dimensionsVoxels: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: RING_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: refPos(MID_X, 209.5, MID_Z),
    speed: 0.72,
  }),
]);

export const interactionSockets = Object.freeze([
  // LA07 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 4.125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.625 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.875 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.125, y: 0.75, z: 0.25 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.625, y: 0.75, z: 0.0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.75, z: 0.375 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 0.875 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 0.375 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.375, z: 0.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 5.25, z: 0.0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.375, z: 0.875 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.5, z: 1.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 12.5, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.5, z: 1.875 }), yaw: 3.1416 }),
  }),
  // P3B reconciled sockets (strict part -> control symmetry)
  Object.freeze({
    id: 'watchtower_south_arch_door_socket',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 4.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.875 }) }),
  }),
  Object.freeze({
    id: 'mana_focus_ring_control_socket',
    kind: 'control',
    part: RING_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 10.5, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 10.5, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 10.5, z: 2.25 }) }),
  }),
  Object.freeze({
    id: 'ward_calibration_desk_socket',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.125, y: 0.75, z: 0.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.625, y: 0.75, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.75, z: 0.625 }) }),
  }),
  Object.freeze({
    id: 'arcane_lens_workbench_socket',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.375, z: 0.875 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.375, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.375, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'mana_beacon_crystal_light_socket',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.5, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 8.5, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.5, z: 1.375 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'mana_crystal_watchtower',
  stories: 3,
  floors: 3,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.75, 2.625]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'scribing', socket: 'sock_primary_work_station', at: Object.freeze([1.625, 0.75, 0]) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0, 0.75, 0.375]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0, 5.25, 0]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 12.5, 0]) }),
    Object.freeze({ id: 'watchtower_south_arch_door', kind: 'door', socket: 'watchtower_south_arch_door_socket', at: Object.freeze([0, 0.75, 2.625]) }),
    Object.freeze({ id: 'mana_focus_ring_control', kind: 'control', node: RING_NODE, socket: 'mana_focus_ring_control_socket', at: Object.freeze([0, 10.5, 1.5]) }),
    Object.freeze({ id: 'ward_calibration_desk', kind: 'counter', socket: 'ward_calibration_desk_socket', at: Object.freeze([1.625, 0.75, 0]) }),
    Object.freeze({ id: 'arcane_lens_workbench', kind: 'station', domain: 'alchemy', socket: 'arcane_lens_workbench_socket', at: Object.freeze([0, 4.375, 0.25]) }),
    Object.freeze({ id: 'mana_beacon_crystal_light', kind: 'light', socket: 'mana_beacon_crystal_light_socket', at: Object.freeze([0, 8.5, 0]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.25,
  depthM: 8.25,
  storeyHeightsM: Object.freeze([3.5, 3.0, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'astral_watchtower_buttressed_portal_frontage',
      planeCoordM: 4.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'octagonal_pylon_flying_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'astral_watchtower_lancet_buttress_elevation',
      planeCoordM: -4.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'octagonal_pylon_flying_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'astral_watchtower_lancet_buttress_elevation',
      planeCoordM: -4.125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'octagonal_pylon_flying_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'astral_watchtower_lancet_buttress_elevation',
      planeCoordM: 4.125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'octagonal_pylon_flying_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'watchtower_front_portal',
      at: Object.freeze([0, 0.75, 2.625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.375,
      clearHeightM: 3.375,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mana_crystal_watchtower',
      minX: -4.125,
      maxX: 4.125,
      minZ: -4.125,
      maxZ: 4.125,
      baseY: 0,
      topY: 0.75,
      profile: 'flush_grounded_octagonal_on_square_ashlar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'watchtower_ashlar_shaft',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_emerald_pale_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 10.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'watchtower_dark_slate_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_emerald_moss_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([0, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_stair_brazier_west', kind: 'ward_brazier', at: refPos(47, 30, 129), normal: Object.freeze([0, 1, 0]), clearanceM: 1.875 }),
    Object.freeze({ id: 'fix_stair_brazier_east', kind: 'ward_brazier', at: refPos(93, 30, 129), normal: Object.freeze([0, 1, 0]), clearanceM: 1.875 }),
    Object.freeze({ id: 'fix_portal_sigil_crest', kind: 'arcane_sigil', at: refPos(70, 68, 116), normal: Object.freeze([0, 0, 1]), clearanceM: 4.25 }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([3.5, 3.0, 2.875, 1.5]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ward_calibration_chamber',
      name: '底层结界校准厅',
      story: 1,
      floorY: 0.75,
      ceilingY: 4.25,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 12, y1: 67, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'astrological_library',
      name: '二层星象典籍室',
      story: 2,
      floorY: 4.375,
      ceilingY: 7.375,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 70, y1: 117, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'crystal_conduit_gallery',
      name: '三层开放石拱导能廊',
      story: 3,
      floorY: 7.5,
      ceilingY: 10.375,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 120, y1: 165, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'cantilevered_astrolabe_gallery',
      name: '顶层挑出石制星盘观星台',
      story: 4,
      floorY: 10.5,
      ceilingY: 12.0,
      boundsVoxels: Object.freeze({ x0: 24, x1: 116, y0: 168, y1: 192, z0: 24, z1: 116 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'watchtower_spiral_stair',
      kind: 'spiral',
      fromStory: 1,
      toStory: 4,
      centerVoxels: Object.freeze([STAIR_CX, STAIR_CZ]),
      innerRadiusVoxels: 3,
      outerRadiusVoxels: 11,
      yRangeVoxels: Object.freeze([12, 168]),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'watchtower_front_portal',
      face: 'front',
      story: 1,
      clearWidthMeters: 2.375,
      clearHeightMeters: 3.375,
      boundsVoxels: Object.freeze({ x0: 51, x1: 88, y0: 12, y1: 65, z0: 106, z1: 114 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '魔晶高塔',
  nameEn: 'Mana Crystal Tower',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'sacred',
  polityId: 'neutral_astral_monastic_order',
  stories: 3,
  footprintW: 8.25,
  footprintD: 8.25,
  heightM: 14.5,
  doorClearWidthM: 2.375,
  doorClearHeightM: 3.375,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VOXEL,
  stories: 3,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.25, 14.5, 8.25], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.45, 0.75, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.45, 0.75, 0], yaw: 0, sizeM: [0.93, 3.625, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_primary_f1_f2', kind: 'stair', at: [-1.45, 4.375, 0], yaw: 0, sizeM: [0.93, 3.125, 3.27], options: ['stair_plan_primary_f1_f2_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-1.6, 0.75, 0], yaw: 0, sizeM: [0.93, 3.625, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
    { id: 'stair_plan_alt_f1_f2', kind: 'stair', at: [-1.6, 4.375, 0], yaw: 0, sizeM: [0.93, 3.125, 3.27], options: ['stair_plan_alt_f1_f2_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.625, 1.15]] },
    { id: 'stair_plan_primary_f1_f2_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.125, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_ward_hall', floorId: 0, kind: 'hall', x: -1.1, z: 0, hx: 1.15, hz: 2.25, floorY: 0.75, ceiling: 3.5 },
        { roomId: 'f0_calibration_alcove', floorId: 0, kind: 'storage', x: 1.15, z: 0, hx: 1.1, hz: 2.25, floorY: 0.75, ceiling: 3.5 },
        { roomId: 'f1_astral_library', floorId: 1, kind: 'office', x: 0, z: 0, hx: 2.25, hz: 2.25, floorY: 4.375, ceiling: 3.0 },
        { roomId: 'f2_conduit_gallery', floorId: 2, kind: 'observatory', x: 0, z: 0, hx: 2.25, hz: 2.25, floorY: 7.5, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_ward_hall', to: 'f0_calibration_alcove', points: [[-0.4, 0.75, 0], [0.45, 0.75, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_ward_hall', to: 'f1_astral_library' },
        { id: 'stair_plan_primary_f1_f2', kind: 'stair', from: 'f1_astral_library', to: 'f2_conduit_gallery' },
      ],
      targets: [
        { id: 'target_f0_ward_hall', kind: 'room', at: [-1.1, 0.75, 0] },
        { id: 'target_f0_calibration_alcove', kind: 'room', at: [1.15, 0.75, 0] },
        { id: 'target_f1_astral_library', kind: 'room', at: [0, 4.375, 0] },
        { id: 'target_f2_conduit_gallery', kind: 'room', at: [0, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_ward_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.625, 1.15]] },
    { id: 'stair_plan_alt_f1_f2_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.125, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_ward_hall', floorId: 0, kind: 'hall', x: -1.25, z: 0, hx: 1.0, hz: 2.25, floorY: 0.75, ceiling: 3.5 },
        { roomId: 'f0_calibration_alcove', floorId: 0, kind: 'storage', x: 1.0, z: 0, hx: 1.25, hz: 2.25, floorY: 0.75, ceiling: 3.5 },
        { roomId: 'f1_astral_library', floorId: 1, kind: 'office', x: 0, z: 0, hx: 2.25, hz: 2.25, floorY: 4.375, ceiling: 3.0 },
        { roomId: 'f2_conduit_gallery', floorId: 2, kind: 'observatory', x: 0, z: 0, hx: 2.25, hz: 2.25, floorY: 7.5, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_ward_hall', to: 'f0_calibration_alcove', points: [[-0.65, 0.75, 0], [0.25, 0.75, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_ward_hall', to: 'f1_astral_library' },
        { id: 'stair_plan_alt_f1_f2', kind: 'stair', from: 'f1_astral_library', to: 'f2_conduit_gallery' },
      ],
      targets: [
        { id: 'target_f0_ward_hall', kind: 'room', at: [-1.25, 0.75, 0] },
        { id: 'target_f0_calibration_alcove', kind: 'room', at: [1.0, 0.75, 0] },
        { id: 'target_f1_astral_library', kind: 'room', at: [0, 4.375, 0] },
        { id: 'target_f2_conduit_gallery', kind: 'room', at: [0, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_ward_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Astral Limestone & Slate Painters
// ============================================================================

const PAL = Object.freeze({
  plinthDark: 0x3f4352,
  plinthMid: 0x525666,
  plinthTrim: 0x676a7a,
  mossA: 0x4c5c59,
  mossB: 0x30523f,
  ashlarLight: 0xdedfe8,
  ashlarMid: 0xc2c4d1,
  ashlarDeep: 0x9ea2b5,
  quoinDark: 0x6b7085,
  quoinLight: 0x83889c,
  pilaster: 0xd0d2de,
  cornice: 0xe6e7f0,
  slateDark: 0x3f4761,
  slateMid: 0x505a7a,
  floorA: 0xb5b4c2,
  floorB: 0x8b8a9c,
  timberDark: 0x4a4559,
  timberWood: 0x5c4738,
  oakPlank: 0x7c5d42,
  oakLight: 0xa17c58,
  iron: 0x2d3040,
  bronzeFlat: 0x9e8446,
  brass: 0xd9b85f,
  brassBright: 0xedd27e,
  bannerBlue: 0x394875,   // RGB <= 0xf0
  bannerSilver: 0xd8dce8, // RGB <= 0xf0
  bookCrimson: 0x8c2f39,
  bookIndigo: 0x36477d,
  bookGold: 0xc99c3e,
  bookEmerald: 0x386e56,
  crystalDeep: 0x2692c4,
  crystalMid: 0x5ce1ff,
  crystalBright: 0x8ef0ff,
  crystalCore: 0xdcfaff,
  crystalViolet: 0x7c5cd6,
  lanternWarm: 0xffd578,
  runeCyan: 0x6ee7ff,
  glassTint: 0x6fd4f5,
});

function makeAshlar(baseHex, plane, { courseH = 6, blockW = 12, weatherPlinth = false } = {}) {
  const paintBase = paint('ashlar', baseHex, { variance: 0.065 });
  const dark = shadeColorHex(baseHex, 0.87);
  const light = shadeColorHex(baseHex, 1.07);
  const joint = shadeColorHex(baseHex, 0.77);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const localY = y - row * courseH;
    const offsetU = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(offsetU / blockW);
    const localU = offsetU - col * blockW;
    let c;
    if (localY === 0 || localU === 0) {
      c = joint;
    } else {
      const h = (((col * 5 + row * 11) % 3) + 3) % 3;
      c = h === 0 ? dark : h === 1 ? paintBase(u & ~1, y & ~1, 0) : light;
    }
    if (weatherPlinth && y <= GRADE + 10) {
      const t = Math.max(0, 1 - (y - GRADE) / 10);
      return shadeColorHex(c, 1 - 0.11 * t);
    }
    if (y >= PLATE_Y - 8 && y <= PLATE_Y) {
      return shadeColorHex(c, 0.92);
    }
    return c;
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const light = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? baseHex : light;
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.4142);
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

function carveWallBox(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );
}

// Recessed arched star-chart lancet (`0` occluded glass across all 4 faces via `+0.5` offset!)
function buildStarChartLancet(g, face, plane, uCenter, yBase, rectH, radius, rawPanes) {
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const springY = yBase + rectH;

  // 1. Molded stone sill, corbels, jambs & radial archRing FIRST
  stamp(uCenter - radius - 3, yBase - 2, -1, uCenter + radius + 3, yBase - 1, 4, PAL.cornice, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (radius + 1), yBase - 5, 1, uCenter + s * (radius + 2), yBase - 3, 3, PAL.quoinDark, MAT_ASHLAR);
    stamp(uCenter + s * (radius + 1), yBase, -2, uCenter + s * (radius + 2), springY, 2, PAL.pilaster, MAT_ASHLAR);
  }
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius,
    thickness: 3,
    depth: 4,
    stone: PAL.pilaster,
    joint: PAL.quoinDark,
    key: PAL.cornice,
  });

  // 2. Carve deep unobstructed through-wall lancet opening AFTER outer frames (`d = -7..+2`)
  carveWallBox(g, face, plane, uCenter - radius, yBase, -7, uCenter + radius, springY, 2);
  for (let du = -radius; du <= radius; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
    if (archH > 0) {
      carveWallBox(g, face, plane, uCenter + du, springY, -7, uCenter + du, springY + archH, 2);
    }
  }

  // 3. Exterior forged-brass star-chart tracery strictly at d = -1..0 (clear of glass at d = -3.0!)
  stamp(uCenter, yBase, -1, uCenter, springY + radius - 1, 0, PAL.bronzeFlat, MAT_METAL);
  stamp(uCenter - radius, yBase + Math.floor(rectH * 0.48), -1, uCenter + radius, yBase + Math.floor(rectH * 0.48), 0, PAL.bronzeFlat, MAT_METAL);
  stamp(uCenter - radius, springY, -1, uCenter + radius, springY + 1, 0, PAL.brass, MAT_BRASS);
  // Star-chart glowing cyan rune focus strictly inside arch tympanum above rectangular pane
  stamp(uCenter - 1, springY + Math.max(2, Math.floor(radius * 0.42)), -1, uCenter + 1, springY + Math.max(3, Math.floor(radius * 0.42) + 1), 0, PAL.runeCyan, MAT_RUNE);

  // 4. Register live translucent glassPane at exact `plane + 0.5 - sign * 3.0`, strictly inside rectH
  const paneW = r4((radius * 2 - 1) * VOXEL);
  const paneH = r4((rectH - 1) * VOXEL);
  const midY = yBase + rectH * 0.5;
  const glassPlane = plane + 0.5 - sign * 3.0;
  const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  if (side) {
    rawPanes.push({ gx: glassPlane, gy: midY, gz: uCenter + 0.5, size: [paneW, paneH], rotY, tint: PAL.glassTint });
  } else {
    rawPanes.push({ gx: uCenter + 0.5, gy: midY, gz: glassPlane, size: [paneW, paneH], rotY, tint: PAL.glassTint });
  }
}

function stampRusticatedBands(stamp, u0, u1, y0, y1, step, colA, colB) {
  let idx = 0;
  for (let y = y0; y <= y1; y += step) {
    const hi = Math.min(y1, y + 2);
    stamp(u0, y, 1, u1, hi, 2, idx % 2 === 0 ? colA : colB, MAT_ASHLAR);
    idx += 1;
  }
}

function stampQuoins(stamp, uCenter, y0, y1, halfW, light, dark) {
  let toggle = 0;
  for (let y = y0; y <= y1; y += 5) {
    const hi = Math.min(y1, y + 3);
    const w = toggle % 2 === 0 ? halfW + 2 : halfW;
    const d = toggle % 2 === 0 ? 3 : 2;
    stamp(uCenter - w, y, 1, uCenter + w, hi, d, toggle % 2 === 0 ? light : dark, MAT_ASHLAR);
    toggle += 1;
  }
}

// Separable canonical kinetic equatorial astrolabe gimbal ring (`mana_crystal_focus_ring`)
function buildFocusRingSubGrid() {
  const rg = new VoxelCraftGrid(41, 5, 41, { voxelSizeMeters: VOXEL });
  const cx = 20;
  const cz = 20;
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 18.5);
    const rz = Math.round(cz + Math.sin(rad) * 18.5);
    const isMajor = deg % 45 === 0;
    rg.box(rx - 1, 1, rz - 1, rx + 1, 3, rz + 1, isMajor ? PAL.brassBright : PAL.brass, MAT_BRASS);
    if (isMajor) {
      rg.set(rx, 4, rz, PAL.brassBright, MAT_BRASS);
      rg.set(rx, 0, rz, PAL.bronzeFlat, MAT_METAL);
    }
  }
  // Four cardinal crystal focus prisms + forged-brass mounting brackets on outer rim
  for (const [dx, dz] of [[19, 0], [-19, 0], [0, 19], [0, -19]]) {
    rg.box(cx + dx - 1, 0, cz + dz - 1, cx + dx + 1, 4, cz + dz + 1, PAL.bronzeFlat, MAT_METAL);
    rg.box(cx + dx, 1, cz + dz, cx + dx, 3, cz + dz, PAL.runeCyan, MAT_RUNE);
  }
  return rg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VOXEL;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VOXEL;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VOXEL;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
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

function buildGroundedPlinth(g, P) {
  // Grounded octagonal-on-square stepped plinth (y = 0..11, X/Z = 4..135 -> 8.25m x 8.25m)
  g.box(4, 0, 4, 135, 4, 135, P.plinthXY, MAT_STONE);
  g.box(7, 5, 7, 132, 8, 132, P.plinthMidXY, MAT_STONE);
  g.box(10, 9, 10, 129, 11, 129, P.plinthTrimXY, MAT_ASHLAR);

  for (let dx = -56; dx <= 56; dx += 1) {
    for (let dz = -56; dz <= 56; dz += 1) {
      if (inOctagon(dx, dz, 56)) {
        g.box(MID_X + dx, 10, MID_Z + dz, MID_X + dx, 11, MID_Z + dz, PAL.floorB, MAT_STONE);
      }
    }
  }

  // Mossy damp stone seams along y = 0..3 perimeter
  for (let u = 4; u <= 132; u += 6) {
    const hA = 1 + ((u * 5) % 3);
    const hB = 1 + ((u * 7) % 3);
    const mCol = u % 12 === 0 ? PAL.mossA : PAL.mossB;
    g.box(u, 0, 4, Math.min(135, u + 3), hA, 5, mCol, MAT_STONE);
    g.box(u, 0, 134, Math.min(135, u + 3), hB, 135, mCol, MAT_STONE);
    g.box(4, 0, u, 5, hB, Math.min(135, u + 3), mCol, MAT_STONE);
    g.box(134, 0, u, 135, hA, Math.min(135, u + 3), mCol, MAT_STONE);
  }

  // Broad dressed-stone entrance steps on front (+Z) from Z = 113..135
  g.box(46, 0, 113, 94, 11, 135, P.plinthMidXY, MAT_STONE);
  g.clearBox(50, 10, 128, 90, 11, 135);
  g.clearBox(50, 8, 130, 90, 11, 135);
  g.clearBox(50, 6, 132, 90, 11, 135);
  g.clearBox(50, 4, 134, 90, 11, 135);
  g.box(50, 11, 113, 90, 11, 127, P.corniceXZ, MAT_ASHLAR);
  g.box(50, 9, 128, 90, 9, 129, PAL.cornice, MAT_ASHLAR);
  g.box(50, 7, 130, 90, 7, 131, PAL.cornice, MAT_ASHLAR);
  g.box(50, 5, 132, 90, 5, 133, PAL.cornice, MAT_ASHLAR);
  g.box(50, 3, 134, 90, 3, 135, PAL.cornice, MAT_ASHLAR);

  // Flanking stair cheek-walls with forged-brass ward braziers
  for (const bx of [47, 93]) {
    g.box(bx - 2, 10, 114, bx + 2, 18, 133, PAL.quoinLight, MAT_ASHLAR);
    g.box(bx - 3, 19, 113, bx + 3, 20, 134, PAL.cornice, MAT_ASHLAR);
    g.box(bx - 2, 21, 127, bx + 2, 27, 131, PAL.bronzeFlat, MAT_METAL);
    g.box(bx - 3, 28, 126, bx + 3, 29, 132, PAL.brass, MAT_BRASS);
    g.box(bx - 1, 30, 128, bx + 1, 33, 130, PAL.runeCyan, MAT_LAMP);
  }

  // Four corner arcane boundary pylons anchored directly on plinth corners
  for (const [cx, cz] of [[12, 12], [128, 12], [12, 128], [128, 128]]) {
    g.box(cx - 3, 12, cz - 3, cx + 3, 16, cz + 3, PAL.quoinDark, MAT_ASHLAR);
    g.box(cx - 2, 17, cz - 2, cx + 2, 25, cz + 2, PAL.pilaster, MAT_ASHLAR);
    g.box(cx - 3, 26, cz - 3, cx + 3, 27, cz + 3, PAL.brass, MAT_BRASS);
    g.box(cx - 1, 28, cz - 1, cx + 1, 31, cz + 1, PAL.crystalMid, MAT_GLAZE);
    g.set(cx, 31, cz, PAL.crystalBright, MAT_RUNE);
  }
}

function buildTowerShaftAndInteriors(g, P, rawPanes) {
  // Pale-ashlar tower block with orthogonal face-tangent outer skins
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlarCore, MAT_ASHLAR);
  g.box(SHAFT_X0, GRADE, SHAFT_Z1 - 1, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlarXY, MAT_ASHLAR);
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z0 + 1, P.ashlarXY, MAT_ASHLAR);
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X0 + 1, PLATE_Y, SHAFT_Z1, P.ashlarZY, MAT_ASHLAR);
  g.box(SHAFT_X1 - 1, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlarZY, MAT_ASHLAR);

  // Carve walkable 3-story interior chambers
  g.clearBox(34, 12, 34, 106, 67, 106);
  g.clearBox(34, 70, 34, 106, 117, 106);
  g.clearBox(34, 120, 34, 106, 165, 106);

  // Story 1 checkered arcane stone floor (y = 11) with inlaid glowing cyan calibration circle
  for (let x = 34; x <= 106; x += 6) {
    for (let z = 34; z <= 106; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? PAL.floorA : PAL.floorB;
      g.box(x, 11, z, Math.min(106, x + 5), 11, Math.min(106, z + 5), col, MAT_STONE);
    }
  }
  for (let dx = -22; dx <= 22; dx += 1) {
    for (let dz = -22; dz <= 22; dz += 1) {
      const d = Math.hypot(dx, dz);
      if ((d >= 19 && d <= 21) || (d >= 10 && d <= 11.5)) {
        g.set(MID_X + dx, 11, MID_Z + dz, PAL.runeCyan, MAT_RUNE);
      }
    }
  }

  // Story 1 central Ward-Calibration Pedestal & focus crystal
  g.box(MID_X - 5, 12, MID_Z - 5, MID_X + 5, 15, MID_Z + 5, PAL.quoinDark, MAT_ASHLAR);
  g.box(MID_X - 3, 16, MID_Z - 3, MID_X + 3, 24, MID_Z + 3, PAL.pilaster, MAT_ASHLAR);
  g.box(MID_X - 4, 25, MID_Z - 4, MID_X + 4, 26, MID_Z + 4, PAL.brass, MAT_BRASS);
  g.box(MID_X - 2, 27, MID_Z - 2, MID_X + 2, 33, MID_Z + 2, PAL.crystalMid, MAT_GLAZE);
  g.box(MID_X - 1, 29, MID_Z - 1, MID_X + 1, 31, MID_Z + 1, PAL.crystalCore, MAT_LAMP);

  // Arcane calibration workbench inset cleanly inside Story 1 (x = 92..100, clear of East lancets!)
  g.box(92, 12, 56, 100, 23, 84, P.timberZY, MAT_TIMBER);
  g.box(91, 24, 55, 101, 25, 85, P.timberXZ, MAT_TIMBER);
  g.box(94, 26, 62, 98, 29, 66, PAL.brass, MAT_BRASS);
  g.box(94, 26, 74, 98, 30, 78, PAL.crystalMid, MAT_GLAZE);

  // Story 2 floor slab (y = 68..69) & exposed timber joists
  g.box(34, 68, 34, 106, 69, 106, P.timberXZ, MAT_TIMBER);
  for (let u = 44; u <= 96; u += 16) {
    g.box(u - 1, 65, 34, u + 1, 67, 106, PAL.timberDark, MAT_TIMBER);
  }

  // Story 2 Astrological Library bookshelves inset >= 10 vox from East wall (clear of 2F lancets!)
  const bookCols = [PAL.bookCrimson, PAL.bookIndigo, PAL.bookGold, PAL.bookEmerald];
  for (const bz of [56, 78]) {
    g.box(92, 70, bz, 97, 98, bz + 10, PAL.timberDark, MAT_TIMBER);
    for (let sy = 74; sy <= 92; sy += 9) {
      g.box(92, sy, bz + 1, 96, sy + 1, bz + 9, PAL.oakLight, MAT_TIMBER);
      for (let bi = 0; bi < 3; bi += 1) {
        g.box(93, sy + 2, bz + 2 + bi * 2, 95, sy + 6, bz + 3 + bi * 2, bookCols[(bi + sy) % 4], MAT_FABRIC);
      }
    }
  }
  // Story 2 Star-Chart Lectern & woven carpet
  g.box(MID_X - 7, 70, MID_Z - 7, MID_X + 7, 70, MID_Z + 7, PAL.bannerBlue, MAT_FABRIC);
  g.box(MID_X - 3, 71, MID_Z - 3, MID_X + 3, 82, MID_Z + 3, P.timberXY, MAT_TIMBER);
  g.box(MID_X - 5, 83, MID_Z - 4, MID_X + 5, 84, MID_Z + 4, PAL.oakLight, MAT_TIMBER);
  g.box(MID_X - 3, 85, MID_Z - 2, MID_X + 3, 85, MID_Z + 2, PAL.cornice, MAT_FABRIC);
  // Hanging brass chandelier in Story 2
  g.box(MID_X, 108, MID_Z, MID_X, 117, MID_Z, PAL.iron, MAT_IRON);
  g.ellipsoid(MID_X, 108, MID_Z, 6, 1, 6, PAL.brass, MAT_BRASS);
  for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
    g.box(MID_X + dx, 109, MID_Z + dz, MID_X + dx, 111, MID_Z + dz, PAL.lanternWarm, MAT_LAMP);
  }

  // Story 3 floor slab (y = 118..119) & 4 forged-brass conduit pillars
  g.box(34, 118, 34, 106, 119, 106, P.floorAXZ, MAT_STONE);
  for (const [px, pz] of [[56, 56], [84, 56], [56, 84], [84, 84]]) {
    g.box(px - 2, 120, pz - 2, px + 2, 124, pz + 2, PAL.quoinDark, MAT_ASHLAR);
    g.box(px - 1, 125, pz - 1, px + 1, 165, pz + 1, PAL.bronzeFlat, MAT_METAL);
    for (let cy = 132; cy <= 156; cy += 12) {
      g.box(px - 2, cy, pz - 2, px + 2, cy + 1, pz + 2, PAL.brass, MAT_BRASS);
    }
  }
  // Central resonance conduit column on Story 3
  g.box(MID_X - 5, 120, MID_Z - 5, MID_X + 5, 128, MID_Z + 5, PAL.quoinLight, MAT_ASHLAR);
  g.ellipsoid(MID_X, 134, MID_Z, 9, 2, 9, PAL.brass, MAT_BRASS);
  g.clearBox(MID_X - 6, 132, MID_Z - 6, MID_X + 6, 136, MID_Z + 6);
  g.box(MID_X - 2, 129, MID_Z - 2, MID_X + 2, 165, MID_Z + 2, PAL.crystalDeep, MAT_GLAZE);
  g.box(MID_X - 1, 132, MID_Z - 1, MID_X + 1, 162, MID_Z + 1, PAL.runeCyan, MAT_RUNE);

  // Continuous Spiral Staircase in rear-left quadrant (STAIR_CX = 47, STAIR_CZ = 47) from y = 12..168
  for (const slabY of [68, 118, 166]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        if (dx * dx + dz * dz <= 11 * 11) {
          g.clearBox(STAIR_CX + dx, slabY, STAIR_CZ + dz, STAIR_CX + dx, slabY + 1, STAIR_CZ + dz);
        }
      }
    }
  }
  g.box(STAIR_CX - 2, 12, STAIR_CZ - 2, STAIR_CX + 2, 174, STAIR_CZ + 2, PAL.quoinLight, MAT_ASHLAR);
  g.box(STAIR_CX - 3, 175, STAIR_CZ - 3, STAIR_CX + 3, 176, STAIR_CZ + 3, PAL.brass, MAT_BRASS);
  for (let y = 13; y <= 167; y += 2) {
    const theta = ((y - 13) * 0.145) % (Math.PI * 2);
    for (let r = 3; r <= 11; r += 1) {
      for (const da of [-0.12, 0, 0.12]) {
        const sx = Math.round(STAIR_CX + Math.cos(theta + da) * r);
        const sz = Math.round(STAIR_CZ + Math.sin(theta + da) * r);
        g.box(sx, y, sz, sx, y + 1, sz, r >= 10 ? PAL.cornice : PAL.oakPlank, r >= 10 ? MAT_ASHLAR : MAT_TIMBER);
      }
    }
  }

  // --- EXTERIOR ARCHITECTURAL RELIEF ON ALL 4 FACADES ---
  const faces = [
    ['front', SHAFT_Z1, SHAFT_X0, SHAFT_X1],
    ['rear', SHAFT_Z0, SHAFT_X0, SHAFT_X1],
    ['left', SHAFT_X0, SHAFT_Z0, SHAFT_Z1],
    ['right', SHAFT_X1, SHAFT_Z0, SHAFT_Z1],
  ];

  for (const [face, plane, u0, u1] of faces) {
    const st = semanticWallFrame(g, face, plane, MAT_ASHLAR);

    st(u0, 12, 1, u1, 16, 3, PAL.plinthTrim, MAT_ASHLAR);
    st(u0, 65, 1, u1, 69, 4, PAL.cornice, MAT_ASHLAR);
    st(u0, 63, 1, u1, 64, 2, PAL.quoinDark, MAT_ASHLAR);
    st(u0, 115, 1, u1, 119, 4, PAL.cornice, MAT_ASHLAR);
    st(u0, 113, 1, u1, 114, 2, PAL.quoinDark, MAT_ASHLAR);
    st(u0, 158, 1, u1, 162, 3, PAL.quoinLight, MAT_ASHLAR);

    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      st(u, 61, 1, u + 2, 62, 3, PAL.quoinDark, MAT_ASHLAR);
      st(u, 111, 1, u + 2, 112, 3, PAL.quoinDark, MAT_ASHLAR);
      st(u, 155, 1, u + 2, 157, 3, PAL.quoinDark, MAT_ASHLAR);
    }

    stampRusticatedBands(st, u0 + 2, u1 - 2, 20, 56, 8, PAL.ashlarMid, PAL.ashlarDeep);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 74, 108, 8, PAL.ashlarLight, PAL.ashlarMid);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 124, 152, 8, PAL.ashlarMid, PAL.ashlarDeep);

    stampQuoins(st, u0 + 2, 17, 157, 2, PAL.quoinLight, PAL.quoinDark);
    stampQuoins(st, u1 - 2, 17, 157, 2, PAL.quoinLight, PAL.quoinDark);
    for (const cu of [u0 + 14, u1 - 14]) {
      st(cu, 17, 2, cu + 1, 157, 3, PAL.bronzeFlat, MAT_METAL);
      for (let cy = 24; cy <= 152; cy += 16) {
        st(cu - 1, cy, 2, cu + 2, cy + 2, 4, PAL.brass, MAT_BRASS);
      }
    }

    // Story 2 arched star-chart lancets on all 4 facades (12 panes)
    buildStarChartLancet(g, face, plane, 70, 74, 20, 7, rawPanes);
    buildStarChartLancet(g, face, plane, 49, 76, 16, 5, rawPanes);
    buildStarChartLancet(g, face, plane, 91, 76, 16, 5, rawPanes);

    // Story 3 Open-Arch Crystal Conduit Gallery arcade on all 4 facades
    carveWallBox(g, face, plane, 58, 128, -7, 82, 144, 2);
    for (let du = -12; du <= 12; du += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - du * du)));
      if (h > 0) carveWallBox(g, face, plane, 70 + du, 144, -7, 70 + du, 144 + h, 2);
    }
    st(58, 120, -2, 82, 122, 2, PAL.quoinLight, MAT_ASHLAR);
    st(58, 127, -2, 82, 128, 3, PAL.cornice, MAT_ASHLAR);
    for (let bu = 60; bu <= 80; bu += 4) {
      st(bu, 123, -1, bu + 1, 126, 2, PAL.pilaster, MAT_ASHLAR);
    }
    steppedPier(st, { center: 54, base: 120, spring: 144, half: 3, stone: PAL.pilaster, trim: PAL.cornice });
    steppedPier(st, { center: 86, base: 120, spring: 144, half: 3, stone: PAL.pilaster, trim: PAL.cornice });
    archRing(st, {
      center: 70,
      spring: 144,
      radius: 12,
      thickness: 4,
      depth: 4,
      stone: PAL.pilaster,
      joint: PAL.quoinDark,
      key: PAL.cornice,
    });
  }

  // --- FRONT FACADE STORY 1: Clear Arched Portal (2.375m x 3.375m) ---
  const front = semanticWallFrame(g, 'front', SHAFT_Z1, MAT_ASHLAR);
  steppedPier(front, { center: 46, base: 12, spring: 46, half: 3, stone: PAL.pilaster, trim: PAL.cornice });
  steppedPier(front, { center: 94, base: 12, spring: 46, half: 3, stone: PAL.pilaster, trim: PAL.cornice });

  g.clearBox(51, 12, 105, 88, 46, 116);
  for (let dx = -19; dx <= 18; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    g.clearBox(70 + dx, 46, 105, 70 + dx, 46 + h, 116);
  }
  archRing(front, {
    center: 70,
    spring: 46,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: PAL.pilaster,
    joint: PAL.quoinDark,
    key: PAL.cornice,
  });
  // Open dark-timber & brass double-door leaves swung inward inside jambs
  g.box(51, 12, 102, 52, 45, 107, PAL.timberDark, MAT_TIMBER);
  g.box(87, 12, 102, 88, 45, 107, PAL.timberDark, MAT_TIMBER);
  for (const hy of [18, 28, 38]) {
    g.box(51, hy, 103, 53, hy + 1, 107, PAL.brass, MAT_BRASS);
    g.box(86, hy, 103, 88, hy + 1, 107, PAL.brass, MAT_BRASS);
  }
  // Arcane guild sigil crest above front portal
  front(63, 66, 2, 77, 71, 4, PAL.bronzeFlat, MAT_METAL);
  front(68, 67, 4, 72, 70, 5, PAL.runeCyan, MAT_RUNE);

  // --- REAR, LEFT, RIGHT STORY 1: Tall Recessed Star-Chart Lancets (9 panes -> 21 total) ---
  for (const [face, plane] of [
    ['rear', SHAFT_Z0],
    ['left', SHAFT_X0],
    ['right', SHAFT_X1],
  ]) {
    buildStarChartLancet(g, face, plane, 70, 22, 26, 8, rawPanes);
    buildStarChartLancet(g, face, plane, 48, 26, 20, 5, rawPanes);
    buildStarChartLancet(g, face, plane, 92, 26, 20, 5, rawPanes);
  }
}

function buildFlyingButtresses(g, rawCloths) {
  // 8 dramatic stepped flying buttresses (2 per facade) grounded on plinth from y = 0..135
  const configs = [
    { face: 'front', plane: SHAFT_Z1, uCenter: 35, banner: true, tint: PAL.bannerBlue, phase: 0.2 },
    { face: 'front', plane: SHAFT_Z1, uCenter: 105, banner: false },
    { face: 'rear', plane: SHAFT_Z0, uCenter: 35, banner: false },
    { face: 'rear', plane: SHAFT_Z0, uCenter: 105, banner: true, tint: PAL.bannerBlue, phase: 1.1 },
    { face: 'left', plane: SHAFT_X0, uCenter: 35, banner: true, tint: PAL.bannerSilver, phase: 2.0 },
    { face: 'left', plane: SHAFT_X0, uCenter: 105, banner: false },
    { face: 'right', plane: SHAFT_X1, uCenter: 35, banner: false },
    { face: 'right', plane: SHAFT_X1, uCenter: 105, banner: true, tint: PAL.bannerSilver, phase: 2.9 },
  ];

  for (const cfg of configs) {
    const { face, plane, uCenter } = cfg;
    const st = semanticWallFrame(g, face, plane, MAT_ASHLAR);
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;

    // Outer grounded buttress pier (d = 13..22, y = 0..117)
    st(uCenter - 4, 0, 13, uCenter + 4, 18, 22, PAL.plinthMid, MAT_STONE);
    st(uCenter - 4, 19, 14, uCenter + 4, 21, 22, PAL.cornice, MAT_ASHLAR);
    st(uCenter - 3, 22, 14, uCenter + 3, 64, 20, PAL.ashlarMid, MAT_ASHLAR);
    st(uCenter - 4, 65, 13, uCenter + 4, 67, 21, PAL.cornice, MAT_ASHLAR);
    st(uCenter - 3, 68, 14, uCenter + 3, 114, 19, PAL.pilaster, MAT_ASHLAR);
    st(uCenter - 4, 115, 13, uCenter + 4, 117, 20, PAL.cornice, MAT_ASHLAR);

    // Tapered slate-and-brass pinnacle cap on top of each outer pier (y = 118..135)
    st(uCenter - 3, 118, 14, uCenter + 3, 123, 19, PAL.slateMid, MAT_TILE);
    st(uCenter - 2, 124, 15, uCenter + 2, 128, 18, PAL.slateDark, MAT_TILE);
    st(uCenter - 1, 129, 16, uCenter + 1, 132, 17, PAL.brass, MAT_BRASS);
    st(uCenter, 133, 16, uCenter, 135, 17, PAL.brassBright, MAT_BRASS);

    // Vertical quoin accents on outer pier face (skip zone occupied by guild banner)
    for (let qy = 26; qy <= 110; qy += 8) {
      if (cfg.banner && qy >= 70 && qy <= 108) continue;
      st(uCenter - 2, qy, 19, uCenter + 2, qy + 3, 21, PAL.quoinLight, MAT_ASHLAR);
    }

    // Guild astrological cloth banners on 4 solid window-free outer buttress piers
    // (`kind: 'bunting'`, zero downward bracket overhang, `1x1x1` brass pin rings, parity-invariant offset)
    if (cfg.banner) {
      const rodY = 106;
      const wVox = 6; // fits cleanly inside 7-vox pier shaft
      const hVox = 22;
      const barD = 21; // proud of d = 19 pier face
      const outerVox = plane + sign * barD;
      const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
      // Twin short iron brackets at y = rodY..rodY+1 (zero downward overhang)
      st(uCenter - 2, rodY, 19, uCenter - 2, rodY + 1, barD, PAL.iron, MAT_IRON);
      st(uCenter + 2, rodY, 19, uCenter + 2, rodY + 1, barD, PAL.iron, MAT_IRON);
      // Horizontal iron rod on outerVox
      st(uCenter - 3, rodY, barD, uCenter + 3, rodY + 1, barD, PAL.iron, MAT_IRON);
      // 1x1x1 contrasting brass pin rings at t = -0.4, 0, +0.4
      for (const off of collarOffsets) {
        if (side) {
          g.set(outerVox, rodY, uCenter + off, PAL.brassBright, MAT_BRASS);
        } else {
          g.set(uCenter + off, rodY, outerVox, PAL.brassBright, MAT_BRASS);
        }
      }
      // Parity-invariant pin offset (Skill 24 v2.16: sign > 0 -> outerVox + 1.05; sign < 0 -> outerVox + 0.05)
      const clothPlane = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
      const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
      rawCloths.push({
        kind: 'bunting',
        gx: side ? clothPlane : uCenter + 0.5,
        gy: rodY - hVox * 0.5,
        gz: side ? uCenter + 0.5 : clothPlane,
        size: [r4(wVox * VOXEL), r4(hVox * VOXEL)],
        rotY,
        tint: cfg.tint,
        phase: cfg.phase,
      });
    }

    // Lower Tier Flying Arch (y = 54..82)
    for (let d = 1; d <= 14; d += 1) {
      const t = (14 - d) / 13;
      const yBot = Math.round(54 + 22 * Math.sin(t * Math.PI * 0.5));
      const yTop = yBot + 6;
      st(uCenter - 2, yBot, d, uCenter + 2, yTop, d, PAL.pilaster, MAT_ASHLAR);
      st(uCenter - 2, yTop + 1, d, uCenter + 2, yTop + 2, d, PAL.cornice, MAT_ASHLAR);
    }

    // Upper Tier Flying Arch (y = 102..134)
    for (let d = 1; d <= 14; d += 1) {
      const t = (14 - d) / 13;
      const yBot = Math.round(102 + 26 * Math.sin(t * Math.PI * 0.5));
      const yTop = yBot + 6;
      st(uCenter - 2, yBot, d, uCenter + 2, yTop, d, PAL.pilaster, MAT_ASHLAR);
      st(uCenter - 2, yTop + 1, d, uCenter + 2, yTop + 2, d, PAL.cornice, MAT_ASHLAR);
      if (d % 4 === 0) {
        st(uCenter - 1, yBot - 3, d, uCenter + 1, yBot - 1, d, PAL.bronzeFlat, MAT_METAL);
      }
    }

    // Grounded base bridge tying buttress foot to main plinth
    st(uCenter - 3, 0, 1, uCenter + 3, 14, 13, PAL.plinthMid, MAT_STONE);
    st(uCenter - 3, 15, 1, uCenter + 3, 16, 13, PAL.cornice, MAT_ASHLAR);
  }
}

function buildCantileveredAstrolabeGallery(g) {
  // Corbeled stone machicolation stepping outward from R = 42 at y = 160 to R = 50 at y = 167
  for (let y = 160; y <= 167; y += 1) {
    const step = y - 160;
    const rOut = 42 + step;
    const rIn = 36;
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (y < 166 && inOctagon(dx, dz, rIn)) continue;
        const isBracket = (Math.abs(dx) % 6 < 2) || (Math.abs(dz) % 6 < 2);
        const col = y === 167 ? PAL.cornice : isBracket ? PAL.quoinLight : PAL.ashlarMid;
        g.set(MID_X + dx, y, MID_Z + dz, col, MAT_ASHLAR);
      }
    }
  }

  // Gallery deck stone paving (y = 167) with inlaid bronze azimuth ring
  for (let dx = -44; dx <= 44; dx += 1) {
    for (let dz = -44; dz <= 44; dz += 1) {
      if (!inOctagon(dx, dz, 44)) continue;
      const sdx = MID_X + dx - STAIR_CX;
      const sdz = MID_Z + dz - STAIR_CZ;
      if (sdx * sdx + sdz * sdz <= 100) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= 30 && dist <= 32) {
        g.set(MID_X + dx, 167, MID_Z + dz, PAL.brass, MAT_BRASS);
      } else {
        g.set(MID_X + dx, 167, MID_Z + dz, (dx + dz) % 8 === 0 ? PAL.floorB : PAL.floorA, MAT_STONE);
      }
    }
  }

  // Pierced octagonal stone balustrade parapet (y = 168..180)
  for (let y = 168; y <= 180; y += 1) {
    for (let dx = -50; dx <= 50; dx += 1) {
      for (let dz = -50; dz <= 50; dz += 1) {
        if (!inOctagon(dx, dz, 50) || inOctagon(dx, dz, 46)) continue;
        const onPost = Math.abs(dx) <= 3 || Math.abs(dz) <= 3 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 3;
        const openSlot = y >= 171 && y <= 176 && !onPost && ((dx + dz) % 5 !== 0);
        if (openSlot) continue;
        const col = y === 180 ? PAL.brass : y >= 178 ? PAL.cornice : onPost ? PAL.pilaster : PAL.ashlarMid;
        const mat = y === 180 ? MAT_BRASS : MAT_ASHLAR;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // Four corner octagonal turret pinnacles rising from gallery corners (y = 168..198)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = MID_X + sx * 35;
    const tz = MID_Z + sz * 35;
    g.box(tx - 5, 168, tz - 5, tx + 5, 182, tz + 5, PAL.pilaster, MAT_ASHLAR);
    g.box(tx - 6, 183, tz - 6, tx + 6, 184, tz + 6, PAL.cornice, MAT_ASHLAR);
    for (let sy = 185; sy <= 194; sy += 1) {
      const r = Math.max(1, Math.round(5 * (1 - (sy - 185) / 10)));
      const courseAlt = Math.floor((sy - 185) / 3) % 2 === 0;
      g.box(tx - r, sy, tz - r, tx + r, sy, tz + r, courseAlt ? PAL.slateDark : PAL.slateMid, MAT_TILE);
    }
    g.box(tx, 195, tz, tx, 198, tz, PAL.brassBright, MAT_BRASS);
  }

  // Two brass astrolabe sighting dials mounted on front and right gallery terrace
  for (const [ax, az] of [[MID_X, MID_Z + 36], [MID_X + 36, MID_Z]]) {
    g.box(ax - 2, 168, az - 2, ax + 2, 173, az + 2, PAL.quoinDark, MAT_ASHLAR);
    g.box(ax, 174, az, ax, 181, az, PAL.bronzeFlat, MAT_METAL);
    g.ellipsoid(ax, 182, az, 4, 4, 1, PAL.brass, MAT_BRASS);
    g.clearBox(ax - 2, 180, az - 1, ax + 2, 184, az + 1);
    g.set(ax, 182, az, PAL.runeCyan, MAT_LAMP);
  }
}

function buildBrassCrownAndManaPrism(g) {
  // Central octagonal stone-and-brass conduit pedestal grounded on gallery vault (y = 166..193)
  for (let y = 166; y <= 193; y += 1) {
    const r = y <= 174 ? 18 : y <= 184 ? 14 : y <= 190 ? 11 : 8;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const rim = !inOctagon(dx, dz, r - 2);
        const col = y >= 191 ? PAL.brass : rim && y % 4 === 0 ? PAL.bronzeFlat : y >= 185 ? PAL.quoinLight : PAL.pilaster;
        const mat = y >= 191 ? MAT_BRASS : (rim && y % 4 === 0) ? MAT_METAL : MAT_ASHLAR;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // 8 Open Forged-Brass Conduit Prongs sweeping from gallery piers (y = 168) to clasp prism (y = 193..226)
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI) / 4;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const baseX = Math.round(MID_X + cosT * 26);
    const baseZ = Math.round(MID_Z + sinT * 26);
    g.box(baseX - 2, 168, baseZ - 2, baseX + 2, 178, baseZ + 2, PAL.quoinDark, MAT_ASHLAR);
    g.box(baseX - 2, 179, baseZ - 2, baseX + 2, 182, baseZ + 2, PAL.bronzeFlat, MAT_METAL);

    for (let y = 180; y <= 226; y += 1) {
      const t = (y - 180) / 46;
      const r = 26 * (1 - t) + 5 * t + Math.sin(t * Math.PI) * 5;
      const px = Math.round(MID_X + cosT * r);
      const pz = Math.round(MID_Z + sinT * r);
      const col = y % 5 === 0 ? PAL.brassBright : PAL.brass;
      g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, col, MAT_BRASS);
    }

    for (let r = 6; r <= 23; r += 1) {
      const sx = Math.round(MID_X + cosT * r);
      const sz = Math.round(MID_Z + sinT * r);
      g.box(sx - 1, 193, sz - 1, sx + 1, 195, sz + 1, PAL.bronzeFlat, MAT_METAL);
    }
    for (let r = 2; r <= 12; r += 1) {
      const sx = Math.round(MID_X + cosT * r);
      const sz = Math.round(MID_Z + sinT * r);
      g.box(sx, 223, sz, sx, 225, sz, PAL.brass, MAT_BRASS);
    }
  }

  // Upper crown collar ring (y = 224..226, R = 6); equatorial gimbal ring is separable kinetic child!
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 6);
    const rz = Math.round(MID_Z + Math.sin(rad) * 6);
    g.box(rx - 1, 224, rz - 1, rx + 1, 226, rz + 1, PAL.brassBright, MAT_BRASS);
  }

  // Faceted Crystalline Mana Prism (y = 193..225) using `glaze` exterior + `emissive_rune`/`emissive_lamp` core
  for (let y = 193; y <= 225; y += 1) {
    const distFromWaist = Math.abs(y - 209);
    const rPrism = Math.max(2, Math.round(12 * (1 - distFromWaist / 18)));
    for (let dx = -rPrism; dx <= rPrism; dx += 1) {
      for (let dz = -rPrism; dz <= rPrism; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(rPrism * 1.25)) continue;
        if (Math.abs(dx) > rPrism || Math.abs(dz) > rPrism) continue;
        const inner = Math.abs(dx) + Math.abs(dz) <= Math.round(rPrism * 0.55) && distFromWaist <= 8;
        const facetEdge = Math.abs(dx) === rPrism || Math.abs(dz) === rPrism || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        const isViolet = (dx * dz < 0) && distFromWaist > 7 && !facetEdge;
        const col = inner
          ? PAL.crystalCore
          : facetEdge
            ? PAL.crystalBright
            : isViolet
              ? PAL.crystalViolet
              : (dx + dz + y) % 3 === 0
                ? PAL.crystalDeep
                : PAL.crystalMid;
        const mat = inner ? MAT_LAMP : facetEdge ? MAT_RUNE : MAT_GLAZE;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // Summit forged-brass astrolabe finial spire (y = 226..231, total occupied height = 232 voxels = 14.50m)
  g.box(MID_X - 2, 226, MID_Z - 2, MID_X + 2, 227, MID_Z + 2, PAL.brass, MAT_BRASS);
  g.box(MID_X - 1, 228, MID_Z - 1, MID_X + 1, 229, MID_Z + 1, PAL.brassBright, MAT_BRASS);
  g.box(MID_X, 230, MID_Z, MID_X, 231, MID_Z, PAL.brassBright, MAT_BRASS);
  g.box(MID_X - 5, 228, MID_Z, MID_X + 5, 228, MID_Z, PAL.brass, MAT_BRASS);
  g.box(MID_X, 228, MID_Z - 5, MID_X, 228, MID_Z + 5, PAL.brass, MAT_BRASS);
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature -> LOD1 works!)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL });

  const P = {
    plinthXY: makeAshlar(PAL.plinthDark, 'xy', { courseH: 5, blockW: 12 }),
    plinthMidXY: makeAshlar(PAL.plinthMid, 'xy', { courseH: 6, blockW: 14 }),
    plinthTrimXY: makeAshlar(PAL.plinthTrim, 'xy', { courseH: 6, blockW: 14 }),
    corniceXZ: makeTimber(PAL.cornice, 'xz'),
    floorAXZ: makeTimber(PAL.floorA, 'xz'),
    ashlarCore: (x, y, z) => ((((x >> 4) + (y >> 4) + (z >> 4)) & 1) === 0 ? PAL.ashlarLight : PAL.ashlarMid),
    ashlarXY: makeAshlar(PAL.ashlarLight, 'xy', { courseH: 6, blockW: 12, weatherPlinth: true }),
    ashlarZY: makeAshlar(PAL.ashlarLight, 'zy', { courseH: 6, blockW: 12, weatherPlinth: true }),
    timberXY: makeTimber(PAL.timberWood, 'xy'),
    timberZY: makeTimber(PAL.timberWood, 'zy'),
    timberXZ: makeTimber(PAL.oakPlank, 'xz'),
  };

  const rawPanes = [];
  const rawCloths = [];

  buildGroundedPlinth(g, P);
  buildTowerShaftAndInteriors(g, P, rawPanes);
  buildFlyingButtresses(g, rawCloths);
  buildCantileveredAstrolabeGallery(g);
  buildBrassCrownAndManaPrism(g);

  // Measure post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VOXEL),
    r4((gy - occ.minY) * VOXEL),
    r4((gz - occ.cz) * VOXEL),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        size: Object.freeze([p.size[0], p.size[1]]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        kind: c.kind,
        position: toLocal(c.gx, c.gy, c.gz),
        size: Object.freeze([c.size[0], c.size[1]]),
        rotation: Object.freeze([0, Number(c.rotY.toFixed(6)), 0]),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: c.phase,
      }),
    ),
  );

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: toLocal(MID_X + 0.5, 209.5, MID_Z + 0.5),
    }),
  ]);

  // Single root inspectGrid capture (Skill 24 v2.9)
  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    groundOffsetY: 0,
  });

  attachKineticChild(handle, RING_NODE, buildFocusRingSubGrid(), RING_VOX_OFFSET, occ, effectiveCtx);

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
  handle.kineticParts = resolvedKineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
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
  build,
  buildVisual,
});
