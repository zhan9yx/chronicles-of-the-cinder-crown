/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_sporelight_myconid_wharf.js
 * Unified Single Gold Version (Batch L2-CatClear #2) — Labyrinth Enclave Complex:
 * `c1_lab_enclave_sporelight_myconid_wharf` (Sporelight Myconid Wharf / 微光蕈人暗河以物易物渡口).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) across root and separable kinetic submeshes (`stone`, `ashlar`,
 *   `plaster`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   mossy-stone plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift, `groundOffsetY === 0`),
 *   smooth radial-ribbed giant mushroom-cap shingle dome roof with pale gill underside, mossy-stone
 *   stepped colonnade piers, twin bioluminescent cyan spore-lamp posts, and dry closed-shell
 *   subterranean boat-slip lock basin & mushroom-washing trough (`initialMass: 0`, zero static water).
 * - Two separable canonical-material kinetic submeshes (`myconid_wharf_spore_crane`,
 *   `myconid_wharf_mooring_winch`) with exact integer voxel offsets to `ctx.inspectGrid`.
 * - Zero occluded glazing (`0/18`) and zero floating/declipped cloth (`0.00` vox pin gap on
 *   forged-iron crossbars with brass collars).
 * - Full reconciled `interactionSockets`, `furnishingMeta`, strict 3-key `atomicSpec`, `roomKit`,
 *   dry closed-shell `fluidContainers` / `fluidSources`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_lab_enclave_sporelight_myconid_wharf';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 78; // Main fungal-cap eaves plate (64 cells = 4.0m)

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Main 1-story myconid wharf warehouse envelope
const A = 24;
const B = 136;
const C = 24;
const D = 114;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 69

const GRID_W = 160;
const GRID_H = 136;
const GRID_D = 160;

// Front dry-masonry subterranean river boat-slip lock basin (closed-shell dry cavity, ZERO static water)
const SLIP_X0 = MID - 22; // 58
const SLIP_X1 = MID + 22; // 102
const SLIP_Z0 = D + 8; // 122
const SLIP_Z1 = D + 26; // 140
const SLIP_FLOOR_GY = 4; // -0.625m dry stone bed
const SLIP_RIM_GY = GRADE; // 0.0m quay coping

// Left flank dry-masonry mushroom-washing stone trough (closed-shell dry cavity, ZERO static water)
const WASH_X0 = A - 12; // 12
const WASH_X1 = A - 3; // 21
const WASH_Z0 = MID_Z - 12; // 57
const WASH_Z1 = MID_Z + 12; // 81
const WASH_FLOOR_GY = GRADE + 5; // +0.3125m
const WASH_RIM_GY = GRADE + 14; // +0.875m

// Reference occupied center (X: 8..152 -> cx=80.5; Z: 9..142 -> cz=76.0)
const REF_CX = 80.5;
const REF_CZ = 76.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((PLATE - GRADE) * VS); // 4.0m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  midZ: MID_Z,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'myconid_subterranean_boat_slip',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 3813,
    centerMeters: Object.freeze([
      refX((SLIP_X0 + SLIP_X1 + 1) * 0.5),
      refY((SLIP_FLOOR_GY + SLIP_RIM_GY) * 0.5),
      refZ((SLIP_Z0 + SLIP_Z1 + 1) * 0.5),
    ]),
    floorY: refY(SLIP_FLOOR_GY),
    rimY: refY(SLIP_RIM_GY),
    spillRimY: refY(SLIP_RIM_GY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'myconid_subterranean_boat_slip_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((SLIP_X0 + SLIP_X1 + 1) * 0.5),
          y: refY(SLIP_RIM_GY),
          z: refZ((SLIP_Z0 + SLIP_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.72,
      }),
    ]),
  }),
  Object.freeze({
    id: 'myconid_washing_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 420,
    centerMeters: Object.freeze([
      refX((WASH_X0 + WASH_X1 + 1) * 0.5),
      refY((WASH_FLOOR_GY + WASH_RIM_GY) * 0.5),
      refZ((WASH_Z0 + WASH_Z1 + 1) * 0.5),
    ]),
    floorY: refY(WASH_FLOOR_GY),
    rimY: refY(WASH_RIM_GY),
    spillRimY: refY(WASH_RIM_GY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'myconid_washing_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((WASH_X0 + WASH_X1 + 1) * 0.5),
          y: refY(WASH_RIM_GY),
          z: refZ((WASH_Z0 + WASH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'myconid_washing_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX(WASH_X1 - 2),
          y: refY(WASH_RIM_GY + 2),
          z: refZ(MID_Z),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'myconid_washing_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.1,
    localPos: Object.freeze({
      x: refX(WASH_X1 - 2),
      y: refY(WASH_RIM_GY + 3),
      z: refZ(MID_Z),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'myconid_wharf_spore_crane',
    kind: 'wharf_cargo_swivel_crane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(SLIP_X0 - 11), refY(GRADE + 1), refZ(D + 14)]),
    amplitude: 0.65,
    speed: 0.4,
    phase: 0.2,
  }),
  Object.freeze({
    node: 'myconid_wharf_mooring_winch',
    kind: 'wharf_mooring_capstan_winch',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(SLIP_X1 + 11), refY(GRADE + 1), refZ(D + 14)]),
    speed: 0.45,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_entrance',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_wharf_tally_counter',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 26), y: 0, z: refZ(D - 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 26), y: 1.0, z: refZ(D - 24) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 26), y: 0, z: refZ(D - 12) }) }),
  }),
  Object.freeze({
    id: 'sock_drying_rack_storage',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 28), y: 0, z: refZ(C + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 28), y: 0.9375, z: refZ(C + 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 28), y: 0, z: refZ(C + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_boat_slip_water',
    role: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 - 8), y: 0, z: refZ(SLIP_Z0 + 8) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 + 2), y: 0, z: refZ(SLIP_Z0 + 8) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 - 10), y: 0, z: refZ(SLIP_Z0 + 8) }) }),
  }),
  Object.freeze({
    id: 'sock_washing_trough_water',
    role: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(WASH_X0 - 8), y: 0, z: refZ(MID_Z) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(WASH_X0 + 2), y: refY(WASH_RIM_GY), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(WASH_X0 - 10), y: 0, z: refZ(MID_Z) }) }),
  }),
  Object.freeze({
    id: 'sock_spore_crane',
    role: 'control',
    part: 'myconid_wharf_spore_crane',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 - 16), y: 0, z: refZ(D + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 - 11), y: 0.875, z: refZ(D + 14) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X0 - 18), y: 0, z: refZ(D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_mooring_winch',
    role: 'control',
    part: 'myconid_wharf_mooring_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X1 + 16), y: 0, z: refZ(D + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X1 + 11), y: 0.6875, z: refZ(D + 14) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(SLIP_X1 + 18), y: 0, z: refZ(D + 14) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'complex',
  stories: 1,
  floors: 1,
  storageProfile: Object.freeze({
    kind: 'myconid_spore_cargo_rack',
    slots: 20,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_wharf_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([refX(MID), 0, refZ(D)]),
    }),
    Object.freeze({
      id: 'counter_wharf_tally',
      kind: 'counter',
      socket: 'sock_wharf_tally_counter',
      at: Object.freeze([refX(A + 26), 1.0, refZ(D - 24)]),
    }),
    Object.freeze({
      id: 'storage_spore_drying_rack',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['mushroom', 'herb', 'spore_powder', 'potion', 'ration', 'coin']),
      socket: 'sock_drying_rack_storage',
      at: Object.freeze([refX(A + 28), 0.9375, refZ(C + 12)]),
    }),
    Object.freeze({
      id: 'water_boat_slip',
      kind: 'water',
      socket: 'sock_boat_slip_water',
      at: Object.freeze([refX(SLIP_X0 + 2), 0, refZ(SLIP_Z0 + 8)]),
    }),
    Object.freeze({
      id: 'water_washing_trough',
      kind: 'water',
      socket: 'sock_washing_trough_water',
      at: Object.freeze([refX(WASH_X0 + 2), refY(WASH_RIM_GY), refZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_spore_crane',
      kind: 'control',
      node: 'myconid_wharf_spore_crane',
      socket: 'sock_spore_crane',
      at: Object.freeze([refX(SLIP_X0 - 11), 0.875, refZ(D + 14)]),
    }),
    Object.freeze({
      id: 'control_mooring_winch',
      kind: 'control',
      node: 'myconid_wharf_mooring_winch',
      socket: 'sock_mooring_winch',
      at: Object.freeze([refX(SLIP_X1 + 11), 0.6875, refZ(D + 14)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.0625,
  depthM: 8.375,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'subterranean_river_boat_slip_and_portal_facade',
      planeCoordM: 4.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'mossy_stone_stepped_wharf_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fungal_wood_cargo_porch_facade',
      planeCoordM: -4.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'mossy_stone_stepped_wharf_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'mushroom_washing_trough_elevation',
      planeCoordM: -4.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.375,
      flushFace: false,
      cornerType: 'mossy_stone_stepped_wharf_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cargo_barrel_trestle_elevation',
      planeCoordM: 4.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.375,
      flushFace: false,
      cornerType: 'mossy_stone_stepped_wharf_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_wharf_main',
      role: 'front_wharf_arched_portal',
      at: Object.freeze([refX(MID), 0, refZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sporelight_myconid_wharf',
      minX: -4.5313,
      maxX: 4.5313,
      minZ: -4.1875,
      maxZ: 4.1875,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'submerged_mossy_stone_quay_and_lock_basin',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'mossy_stone_wharf_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_myconid_mossy_stone',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'mycelium_plaster_upper_wall',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_myconid_mycelium_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.0, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_quay_spore_lamp_west',
      kind: 'bioluminescent_spore_lamp_post',
      at: Object.freeze([refX(A + 5), refY(GRADE + 40), refZ(SLIP_Z1 - 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_quay_spore_lamp_east',
      kind: 'bioluminescent_spore_lamp_post',
      at: Object.freeze([refX(B - 5), refY(GRADE + 40), refZ(SLIP_Z1 - 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'myconid_subterranean_boat_slip',
  dryMasonryCavity: true,
  floorY: refY(SLIP_FLOOR_GY),
  rimY: refY(SLIP_RIM_GY),
  bounds: Object.freeze({
    minX: refX(SLIP_X0),
    maxX: refX(SLIP_X1),
    minZ: refZ(SLIP_Z0),
    maxZ: refZ(SLIP_Z1),
  }),
  inlet: Object.freeze([refX(MID - 12), refY(SLIP_FLOOR_GY + 3), refZ(SLIP_Z1)]),
  outlet: Object.freeze([refX(MID + 12), refY(SLIP_FLOOR_GY + 3), refZ(SLIP_Z1)]),
  washingTrough: Object.freeze({
    dryMasonryCavity: true,
    floorY: refY(WASH_FLOOR_GY),
    rimY: refY(WASH_RIM_GY),
    inlet: Object.freeze([refX(WASH_X1), refY(WASH_RIM_GY + 1), refZ(MID_Z)]),
    outlet: Object.freeze([refX(WASH_X0), refY(WASH_FLOOR_GY + 1), refZ(MID_Z)]),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_sporelight_myconid_wharf',
  category: 'complex',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: ORIGIN_Y,
  waterBasin: waterBasinMeta,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 1,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(24 * VS),
    height: r4(38 * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    r4((B - A - 6) * VS),
    r4((D - C - 6) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wharf_tally_weighing_hall',
      name: '码头称量交割前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'myconid_wharf_tally_hall',
    }),
    Object.freeze({
      id: 'dried_mushroom_barrel_warehouse',
      name: '干蕈晾架与木桶货垛库',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'spore_cargo_warehouse',
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.0625, 7.75, 8.375], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_mossy'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'wharf_tally_weighing_hall', floorId: 0, kind: 'hall', x: 0, z: 0.75, hx: 3.1, hz: 1.4, floorY: 0, ceiling: STORY1_M },
        { roomId: 'dried_mushroom_barrel_warehouse', floorId: 0, kind: 'gallery', x: 0, z: -1.6, hx: 3.1, hz: 1.25, floorY: 0, ceiling: STORY1_M },
      ],
      connectors: [{ id: 'wharf_tally_to_warehouse', kind: 'doorway', from: 'wharf_tally_weighing_hall', to: 'dried_mushroom_barrel_warehouse', points: [[0, 0, -0.5], [0, 0, -0.9]] }],
      targets: [
        { id: 'tally_focus', kind: 'room', at: [0, 0, 0.75] },
        { id: 'warehouse_focus', kind: 'room', at: [0, 0, -1.6] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'wharf_tally_weighing_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'wharf_tally_weighing_hall', floorId: 0, kind: 'hall', x: -1.5, z: -0.4, hx: 1.6, hz: 2.5, floorY: 0, ceiling: STORY1_M },
        { roomId: 'dried_mushroom_barrel_warehouse', floorId: 0, kind: 'gallery', x: 1.6, z: -0.4, hx: 1.5, hz: 2.5, floorY: 0, ceiling: STORY1_M },
      ],
      connectors: [{ id: 'wharf_tally_to_warehouse_alt', kind: 'doorway', from: 'wharf_tally_weighing_hall', to: 'dried_mushroom_barrel_warehouse', points: [[-0.1, 0, -0.4], [0.3, 0, -0.4]] }],
      targets: [
        { id: 'tally_focus', kind: 'room', at: [-1.5, 0, -0.4] },
        { id: 'warehouse_focus', kind: 'room', at: [1.6, 0, -0.4] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'wharf_tally_weighing_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'plaster' },
    { id: 'trim_mossy', kind: 'wall', material: 'stone' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Painters (100% Canonical Materials)
// ============================================================================

function makeMossyStone(loHex, hiHex, plane = 'xy') {
  const base = paint('ashlar', hiHex, { plane, courseH: 6, blockW: 14, variance: 0.085 });
  const mortar = shadeColorHex(loHex, 0.8);
  const moss = 0x3b6856;
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / 6);
    const colMod = ((u + (row & 1) * 7) % 14 + 14) % 14;
    if (y % 6 === 0 || colMod === 0) return mortar;
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    if (y <= GRADE + 6 && (((qx * 3 + qz * 5 + qy * 7) % 23) === 0)) return moss;
    return base(qx, qy, qz);
  };
}

function makeFungalWood(hex, plane = 'xy') {
  const base = paint('timber', hex, { plane, courseH: 4, blockW: 14, variance: 0.08 });
  const seam = shadeColorHex(hex, 0.84);
  return (x, y, z) => {
    const v = plane === 'xz' ? z : y;
    if (v % 4 === 0) return seam;
    return base(x & ~1, y & ~1, z & ~1);
  };
}

function makePlasterWall(hex, plane = 'xy') {
  const base = paint('plaster', hex, { plane, variance: 0.065 });
  return (x, y, z) => {
    const c = base(x & ~1, y & ~1, z & ~1);
    return y < GRADE + 22 ? shadeColorHex(c, 0.93) : c;
  };
}

// Smooth organic concentric-shingle mushroom-cap painter (zero blocky square artifacts, 3-LOD GLB friendly)
function makeMushroomCapRoof(baseHex, ribHex, fleckHex) {
  const main = paint('tile', baseHex, { plane: 'xz', courseH: 6, blockW: 10, variance: 0.07 });
  const rib = shadeColorHex(ribHex, 0.9);
  return (x, y, z) => {
    const qx = x & ~3;
    const qy = y & ~3;
    const qz = z & ~3;
    const dx = x - MID;
    const dz = z - MID_Z;
    const dist = Math.hypot(dx, dz);
    const ring = Math.floor(dist / 8);
    if (Math.floor(dist) % 8 === 0) return rib;
    const angle = Math.atan2(dz, dx);
    const spoke = Math.abs(Math.sin(angle * 10));
    const h = (((x >> 1) * 374761393) ^ ((y >> 1) * 668265263) ^ ((z >> 1) * 2147483647)) >>> 0;
    if (ring >= 3 && ring <= 7 && spoke > 0.95 && (h % 23) === 0) return fleckHex;
    return main(qx, qy, qz);
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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

function createGridMapper(occ) {
  return {
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (gx) => r4((gx - occ.cx) * VS),
    toY: (gy) => r4((gy - occ.minY) * VS + ORIGIN_Y),
    toZ: (gz) => r4((gz - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function drawSporeLampPost(g, cx, cz, height, stoneFn, stemFn, capFn, lampHex) {
  g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 4, cz + 3, stoneFn, MAT_STONE);
  g.box(cx - 1, GRADE + 5, cz - 1, cx + 1, GRADE + height, cz + 1, stemFn, MAT_TIMBER);
  g.box(cx - 5, GRADE + height + 1, cz - 5, cx + 5, GRADE + height + 3, cz + 5, capFn, MAT_TILE);
  g.box(cx - 3, GRADE + height + 4, cz - 3, cx + 3, GRADE + height + 5, cz + 3, capFn, MAT_TILE);
  g.box(cx - 2, GRADE + height - 3, cz - 2, cx + 2, GRADE + height, cz + 2, lampHex, MAT_LAMP);
}

function drawHangingSporeOrb(g, cx, topY, cz, stemFn, lampHex) {
  g.box(cx, topY - 4, cz, cx, topY, cz, stemFn, MAT_TIMBER);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, stemFn, MAT_TIMBER);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, lampHex, MAT_LAMP);
}

// Frame-first, clearBox-second, outer-mullion at plane + outSign*1, recessed glass at plane + 0.5 - outSign*2.5
function carveArchedFungalWindow(g, face, plane, uCenter, yBot, wHalf, hCells, frameFn, latticeFn, glassSpecs, clearInDepth = 6) {
  const yTop = yBot + hCells;
  const yMid = yBot + Math.floor(hCells / 2);
  const isZFace = face === 'front' || face === 'rear';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  const spanBox = (u0, y0, u1, y1, dIn, dOut, col, mat) => {
    const pA = plane - outSign * dIn;
    const pB = plane + outSign * dOut;
    const p0 = Math.min(pA, pB);
    const p1 = Math.max(pA, pB);
    if (isZFace) {
      g.box(u0, y0, p0, u1, y1, p1, col, mat);
    } else {
      g.box(p0, y0, u0, p1, y1, u1, col, mat);
    }
  };

  // Outer stepped arched fungal-wood frame & projecting sill
  spanBox(uCenter - wHalf - 3, yBot - 3, uCenter + wHalf + 3, yBot - 1, 1, 4, frameFn, MAT_TIMBER);
  spanBox(uCenter - wHalf - 2, yBot, uCenter - wHalf, yTop, 1, 3, frameFn, MAT_TIMBER);
  spanBox(uCenter + wHalf, yBot, uCenter + wHalf + 2, yTop, 1, 3, frameFn, MAT_TIMBER);
  spanBox(uCenter - wHalf - 3, yTop + 1, uCenter + wHalf + 3, yTop + 2, 1, 4, frameFn, MAT_TIMBER);
  spanBox(uCenter - wHalf + 1, yTop + 3, uCenter + wHalf - 1, yTop + 4, 0, 4, frameFn, MAT_TIMBER);

  // Carve penetrating opening strictly after frame
  const cA = plane - outSign * clearInDepth;
  const cB = plane + outSign * 3;
  const c0 = Math.min(cA, cB);
  const c1 = Math.max(cA, cB);
  if (isZFace) {
    g.clearBox(uCenter - wHalf + 1, yBot, c0, uCenter + wHalf - 1, yTop, c1);
  } else {
    g.clearBox(c0, yBot, uCenter - wHalf + 1, c1, yTop, uCenter + wHalf - 1);
  }

  // Outer fungal-wood lattice mullions strictly at plane + outSign * 1
  const mCoord = plane + outSign * 1;
  if (isZFace) {
    g.box(uCenter, yBot, mCoord, uCenter, yTop, mCoord, latticeFn, MAT_TIMBER);
    g.box(uCenter - wHalf + 1, yMid, mCoord, uCenter + wHalf - 1, yMid, mCoord, latticeFn, MAT_TIMBER);
  } else {
    g.box(mCoord, yBot, uCenter, mCoord, yTop, uCenter, latticeFn, MAT_TIMBER);
    g.box(mCoord, yMid, uCenter - wHalf + 1, mCoord, yMid, uCenter + wHalf - 1, latticeFn, MAT_TIMBER);
  }

  glassSpecs.push({
    face,
    x: isZFace ? uCenter + 0.5 : plane + 0.5 - outSign * 2.5,
    y: (yBot + yTop + 1) * 0.5,
    z: isZFace ? plane + 0.5 - outSign * 2.5 : uCenter + 0.5,
    wCells: Math.max(2, wHalf * 2 - 2),
    hCells: Math.max(2, hCells - 2),
    rotY: isZFace ? (outSign > 0 ? 0 : Math.PI) : (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5),
  });
}

function placeBannerMount(g, b, ironHex, brassHex) {
  const halfSpan = Math.ceil(b.w * 0.5) + 1;
  const barCoord = b.coord + b.outDir * 2;
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * b.w)));
  for (let d = -halfSpan; d <= halfSpan; d += 1) {
    const isCollar = collarOffsets.has(d);
    const hex = isCollar ? brassHex : ironHex;
    const mat = isCollar ? MAT_BRASS : MAT_IRON;
    if (b.axis === 'z') {
      g.set(b.u + d, b.yTop, barCoord, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.u + d, b.yTop, b.coord + b.outDir, ironHex, MAT_IRON);
        g.set(b.u + d, b.yTop, b.coord, ironHex, MAT_IRON);
      }
    } else {
      g.set(barCoord, b.yTop, b.u + d, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.coord + b.outDir, b.yTop, b.u + d, ironHex, MAT_IRON);
        g.set(b.coord, b.yTop, b.u + d, ironHex, MAT_IRON);
      }
    }
  }
}

// ============================================================================
// Separable Canonical Kinetic Submesh Builders
// ============================================================================

function buildSporeCraneSubGrid(woodHex, ironHex, brassHex, lampHex) {
  const sg = new VoxelCraftGrid(15, 24, 9, { voxelSizeMeters: VS });
  // Swivel iron collar & vertical fungal-wood mast at x = 3, z = 4
  sg.box(1, 0, 2, 5, 2, 6, ironHex, MAT_IRON);
  sg.box(2, 3, 3, 4, 21, 5, woodHex, MAT_TIMBER);
  sg.box(2, 10, 3, 4, 11, 5, brassHex, MAT_BRASS);
  // Projecting boom arm toward +X (over boat slip)
  sg.box(2, 19, 3, 13, 21, 5, woodHex, MAT_TIMBER);
  for (let d = 0; d < 6; d += 1) {
    sg.box(4 + d, 13 + d, 4, 5 + d, 14 + d, 4, woodHex, MAT_TIMBER);
  }
  // Iron sheave, taut rope & spore-glow guide lantern at jib tip
  sg.box(12, 16, 3, 14, 19, 5, ironHex, MAT_METAL);
  sg.box(13, 9, 4, 13, 15, 4, brassHex, MAT_BRASS);
  sg.box(12, 6, 3, 14, 8, 5, lampHex, MAT_LAMP);
  return sg;
}

function buildMooringWinchSubGrid(woodHex, ironHex, brassHex) {
  const sg = new VoxelCraftGrid(11, 12, 11, { voxelSizeMeters: VS });
  // Iron base flange
  sg.box(2, 0, 2, 8, 1, 8, ironHex, MAT_IRON);
  // Central wooden capstan drum
  sg.box(3, 2, 3, 7, 9, 7, woodHex, MAT_TIMBER);
  sg.box(3, 4, 3, 7, 5, 7, brassHex, MAT_BRASS);
  // Crossed iron capstan handspikes
  sg.box(0, 8, 5, 10, 9, 5, ironHex, MAT_METAL);
  sg.box(5, 8, 0, 5, 9, 10, ironHex, MAT_METAL);
  sg.box(4, 10, 4, 6, 11, 6, brassHex, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS + yShift;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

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
        min: {
          x: +(buf.bounds.min.x + dx).toFixed(5),
          y: +(buf.bounds.min.y + dy).toFixed(5),
          z: +(buf.bounds.min.z + dz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x + dx).toFixed(5),
          y: +(buf.bounds.max.y + dy).toFixed(5),
          z: +(buf.bounds.max.z + dz).toFixed(5),
        },
      };
    }
  }
  const childNode = {
    name: nodeName,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: subHandle.object3D?.buffers ?? [],
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childNode);
}

function buildShellSpec(mapper, glassSpecs) {
  const openings = glassSpecs.map((w) =>
    Object.freeze({
      kind: 'window',
      face: w.face,
      center: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
      sizeMeters: Object.freeze([r4(w.wCells * VS), r4(w.hCells * VS)]),
    }),
  );
  openings.push(
    Object.freeze({
      kind: 'portal',
      face: 'front',
      center: Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 19), mapper.toZ(D)]),
      sizeMeters: Object.freeze([r4(24 * VS), r4(38 * VS)]),
    }),
  );
  return Object.freeze({ openings: Object.freeze(openings) });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Subterranean Sporelight Myconid Wharf Orthogonal Painters
  const mossyStoneXY = makeMossyStone(0x42504c, 0x5c6d68, 'xy');
  const mossyStoneZY = makeMossyStone(0x42504c, 0x5c6d68, 'zy');
  const mossyStoneXZ = makeMossyStone(0x42504c, 0x5c6d68, 'xz');
  const mossyDarkXY = makeMossyStone(0x2e3936, 0x414f4b, 'xy');
  const mossyDarkZY = makeMossyStone(0x2e3936, 0x414f4b, 'zy');
  const mossyDarkXZ = makeMossyStone(0x2e3936, 0x414f4b, 'xz');
  const fungalWoodXY = makeFungalWood(0x634b3e, 'xy');
  const fungalWoodZY = makeFungalWood(0x634b3e, 'zy');
  const fungalWoodXZ = makeFungalWood(0x634b3e, 'xz');
  const fungalLightXY = makeFungalWood(0x8a705c, 'xy');
  const fungalLightXZ = makeFungalWood(0x8a705c, 'xz');
  const gillRib = makePlasterWall(0xc7bea6, 'xz');
  const wallPlasterXY = makePlasterWall(0xb8b29e, 'xy');
  const wallPlasterZY = makePlasterWall(0xb8b29e, 'zy');
  const capRoof = makeMushroomCapRoof(0x2c5664, 0x1e3c47, 0x56c8d8);
  const capAccent = makeMushroomCapRoof(0x4c3f68, 0x352b4a, 0x82d8e8);
  const driedCapPaint = paint('plaster', 0x9c8260, { plane: 'xz', variance: 0.08 });
  const mossTuftPaint = paint('plaster', 0x447a62, { plane: 'xz', variance: 0.09 });
  const ironHex = 0x363c42;
  const brassHex = 0xb88e44;
  const lampHex = 0x62f0ff; // Bioluminescent cyan-blue sporelight

  const glassSpecs = [];

  // ---------------------------------------------------------------------------
  // 1. SOLID GROUNDED MOSSY-STONE PLINTH & FRONT DRY-MASONRY BOAT-SLIP LOCK BASIN (gy = 0)
  // ---------------------------------------------------------------------------
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D + 4, mossyStoneXZ, MAT_STONE);
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 3, D + 6, mossyDarkXZ, MAT_STONE);
  // Interior fungal-wood plank deck
  g.box(A + 3, GRADE - 1, C + 3, B - 3, GRADE, D - 3, fungalLightXZ, MAT_TIMBER);

  // Full stone bed & watertight closed-shell lock perimeter under slip & quays down to gy = 0
  g.box(A - 4, 0, D + 5, B + 4, SLIP_FLOOR_GY, SLIP_Z1 + 2, mossyDarkXZ, MAT_STONE);
  g.box(A - 4, 0, D + 5, SLIP_X0 - 1, SLIP_RIM_GY, SLIP_Z1 + 1, mossyStoneXZ, MAT_STONE);
  g.box(SLIP_X1 + 1, 0, D + 5, B + 4, SLIP_RIM_GY, SLIP_Z1 + 1, mossyStoneXZ, MAT_STONE);
  // Closed-shell southern stone canal lock sill closing the dry boat-slip cavity up to SLIP_RIM_GY
  g.box(SLIP_X0 - 1, 0, SLIP_Z1, SLIP_X1 + 1, SLIP_RIM_GY, SLIP_Z1 + 2, mossyDarkXY, MAT_ASHLAR);
  // Quay rim stone coping
  g.box(A - 4, SLIP_RIM_GY - 1, D + 5, SLIP_X0, SLIP_RIM_GY, SLIP_Z1 + 1, mossyDarkXZ, MAT_ASHLAR);
  g.box(SLIP_X1, SLIP_RIM_GY - 1, D + 5, B + 4, SLIP_RIM_GY, SLIP_Z1 + 1, mossyDarkXZ, MAT_ASHLAR);
  // Front threshold wooden gangway bridge right outside doorway (z = D+1..D+7)
  g.box(SLIP_X0 - 2, 0, D + 1, SLIP_X1 + 2, GRADE - 2, SLIP_Z0 - 1, mossyDarkXY, MAT_STONE);
  g.box(SLIP_X0 - 2, GRADE - 1, D + 1, SLIP_X1 + 2, GRADE, SLIP_Z0 - 1, fungalWoodXZ, MAT_TIMBER);
  // Carve DRY-MASONRY BOAT SLIP CAVITY cleanly inside closed lock walls (ZERO static water!)
  g.clearBox(SLIP_X0, SLIP_FLOOR_GY + 1, SLIP_Z0, SLIP_X1, SLIP_RIM_GY + 4, SLIP_Z1 - 1);
  // Subterranean moss tufts along quay edges
  for (const [mx, mz] of [
    [A - 2, D + 10],
    [A + 8, SLIP_Z1 - 2],
    [B - 8, SLIP_Z1 - 2],
    [B + 2, D + 10],
  ]) {
    g.box(mx - 2, GRADE + 1, mz - 2, mx + 2, GRADE + 2, mz + 2, mossTuftPaint, MAT_FOLIAGE);
  }

  // Mooring timber bollards with iron rings on left & right quays (grounded down to gy = 0)
  for (const bz of [D + 12, D + 22]) {
    g.box(SLIP_X0 - 5, 0, bz - 2, SLIP_X0 - 2, GRADE + 9, bz + 2, fungalWoodXY, MAT_TIMBER);
    g.box(SLIP_X0 - 5, GRADE + 6, bz - 2, SLIP_X0 - 2, GRADE + 7, bz + 2, ironHex, MAT_IRON);
    g.box(SLIP_X1 + 2, 0, bz - 2, SLIP_X1 + 5, GRADE + 9, bz + 2, fungalWoodXY, MAT_TIMBER);
    g.box(SLIP_X1 + 2, GRADE + 6, bz - 2, SLIP_X1 + 5, GRADE + 7, bz + 2, ironHex, MAT_IRON);
  }

  // Twin bioluminescent spore-lamp posts on front quay heads (grounded down to gy = 0)
  drawSporeLampPost(g, A + 5, SLIP_Z1 - 5, 42, mossyDarkXY, fungalLightXY, capAccent, lampHex);
  drawSporeLampPost(g, B - 5, SLIP_Z1 - 5, 42, mossyDarkXY, fungalLightXY, capAccent, lampHex);

  // ---------------------------------------------------------------------------
  // 2. MAIN WAREHOUSE WALLS (Mossy Stone Dado + Mycelium Plaster + Fungal Ribs)
  // ---------------------------------------------------------------------------
  g.box(A, GRADE + 1, D - 4, B, GRADE + 16, D, mossyStoneXY, MAT_STONE);
  g.box(A, GRADE + 17, D - 4, B, PLATE, D, wallPlasterXY, MAT_PLASTER);
  g.box(A, GRADE + 1, C, B, GRADE + 16, C + 4, mossyStoneXY, MAT_STONE);
  g.box(A, GRADE + 17, C, B, PLATE, C + 4, wallPlasterXY, MAT_PLASTER);
  g.box(A, GRADE + 1, C, A + 4, GRADE + 16, D, mossyStoneZY, MAT_STONE);
  g.box(A, GRADE + 17, C, A + 4, PLATE, D, wallPlasterZY, MAT_PLASTER);
  g.box(B - 4, GRADE + 1, C, B, GRADE + 16, D, mossyStoneZY, MAT_STONE);
  g.box(B - 4, GRADE + 17, C, B, PLATE, D, wallPlasterZY, MAT_PLASTER);

  // Horizontal fungal-wood belt courses
  for (const by of [GRADE + 16, GRADE + 44, PLATE - 3]) {
    g.box(A - 2, by, D - 5, B + 2, by + 2, D + 2, fungalWoodXY, MAT_TIMBER);
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 5, fungalWoodXY, MAT_TIMBER);
    g.box(A - 2, by, C - 2, A + 5, by + 2, D + 2, fungalWoodZY, MAT_TIMBER);
    g.box(B - 5, by, C - 2, B + 2, by + 2, D + 2, fungalWoodZY, MAT_TIMBER);
  }

  // ---------------------------------------------------------------------------
  // 3. FOUR-FACADE STEPPED MOSSY-STONE PIERS, ARCHED PORTAL & SIDE STRUCTURES
  // ---------------------------------------------------------------------------
  const frontWF = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearWF = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftWF = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightWF = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  const frontArchWF = semanticWallFrame(g, 'front', D, MAT_TIMBER);

  for (const px of [A, A + 34, B - 34, B]) {
    steppedPier(frontWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDarkXY, trim: fungalWoodXY });
  }
  for (const px of [A, A + 28, MID, B - 28, B]) {
    steppedPier(rearWF, { center: px, base: 0, spring: PLATE, half: 4, stone: mossyDarkXY, trim: fungalWoodXY });
  }
  for (const pz of [C, C + 30, D - 30, D]) {
    steppedPier(leftWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDarkZY, trim: fungalWoodZY });
    steppedPier(rightWF, { center: pz, base: 0, spring: PLATE, half: 4, stone: mossyDarkZY, trim: fungalWoodZY });
  }

  // Front arched wharf warehouse portal (width 24, height 38)
  g.clearBox(MID - 12, GRADE + 1, D - 6, MID + 12, GRADE + 38, D + 4);
  archRing(frontArchWF, {
    center: MID,
    spring: GRADE + 30,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: fungalWoodXY,
    joint: mossyDarkXY,
    key: gillRib,
  });
  // Projecting fungal-wood cargo hoist beam above front portal
  g.box(MID - 2, PLATE - 7, D, MID + 2, PLATE - 3, D + 18, fungalWoodXY, MAT_TIMBER);
  g.box(MID - 1, PLATE - 16, D + 14, MID + 1, PLATE - 7, D + 16, ironHex, MAT_METAL);

  // Left flank dry-masonry mushroom-washing stone trough (closed-shell watertight, ZERO static water!)
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, WASH_RIM_GY, WASH_Z1, mossyDarkZY, MAT_STONE);
  g.box(WASH_X0 - 1, WASH_RIM_GY - 1, WASH_Z0 - 1, WASH_X1 + 1, WASH_RIM_GY, WASH_Z1 + 1, mossyStoneXZ, MAT_ASHLAR);
  g.clearBox(WASH_X0 + 2, WASH_FLOOR_GY + 1, WASH_Z0 + 2, WASH_X1 - 2, WASH_RIM_GY + 2, WASH_Z1 - 2);
  g.box(WASH_X0 + 2, WASH_FLOOR_GY, WASH_Z0 + 2, WASH_X1 - 2, WASH_FLOOR_GY, WASH_Z1 - 2, mossyDarkXZ, MAT_STONE);
  // Stone water spout above washing trough
  g.box(WASH_X1 - 2, WASH_RIM_GY + 2, MID_Z - 1, A + 1, WASH_RIM_GY + 4, MID_Z + 1, mossyStoneXY, MAT_ASHLAR);

  // Right flank fungal-wood cargo trestle deck & stacked barrels (grounded down to gy = 0)
  g.box(B + 2, 0, C + 18, B + 12, GRADE + 6, D - 18, mossyDarkZY, MAT_STONE);
  g.box(B + 1, GRADE + 7, C + 17, B + 13, GRADE + 9, D - 17, fungalWoodXZ, MAT_TIMBER);
  for (const bz of [C + 24, C + 36, D - 32]) {
    g.box(B + 4, GRADE + 10, bz, B + 10, GRADE + 20, bz + 6, fungalLightXY, MAT_TIMBER);
    g.box(B + 4, GRADE + 13, bz, B + 10, GRADE + 14, bz + 6, ironHex, MAT_IRON);
    g.box(B + 4, GRADE + 18, bz, B + 10, GRADE + 19, bz + 6, ironHex, MAT_IRON);
  }

  // Rear exterior fungal-wood cargo porch & barrel shelf (grounded down to gy = 0)
  g.box(MID - 18, 0, C - 11, MID + 18, GRADE + 4, C - 3, mossyDarkXZ, MAT_STONE);
  g.box(MID - 16, GRADE + 5, C - 10, MID - 14, GRADE + 28, C - 8, fungalWoodXY, MAT_TIMBER);
  g.box(MID + 14, GRADE + 5, C - 10, MID + 16, GRADE + 28, C - 8, fungalWoodXY, MAT_TIMBER);
  g.box(MID - 20, GRADE + 28, C - 12, MID + 20, GRADE + 32, C - 1, capAccent, MAT_TILE);

  // ---------------------------------------------------------------------------
  // 4. 16 MAIN-WALL ARCHED FUNGAL-WOOD LATTICE PENETRATING WINDOWS
  // ---------------------------------------------------------------------------
  carveArchedFungalWindow(g, 'front', D, A + 18, GRADE + 18, 6, 18, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, B - 18, GRADE + 18, 6, 18, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, A + 18, GRADE + 48, 6, 10, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'front', D, B - 18, GRADE + 48, 6, 10, fungalWoodXY, fungalLightXY, glassSpecs);

  carveArchedFungalWindow(g, 'rear', C, A + 14, GRADE + 18, 5, 18, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, B - 14, GRADE + 18, 5, 18, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, A + 42, GRADE + 48, 6, 10, fungalWoodXY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'rear', C, B - 42, GRADE + 48, 6, 10, fungalWoodXY, fungalLightXY, glassSpecs);

  carveArchedFungalWindow(g, 'left', A, C + 15, GRADE + 18, 5, 18, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, D - 15, GRADE + 18, 5, 18, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, C + 15, GRADE + 48, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'left', A, D - 15, GRADE + 48, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs);

  carveArchedFungalWindow(g, 'right', B, C + 15, GRADE + 18, 5, 18, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, D - 15, GRADE + 18, 5, 18, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, C + 15, GRADE + 48, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs);
  carveArchedFungalWindow(g, 'right', B, D - 15, GRADE + 48, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs);

  // ---------------------------------------------------------------------------
  // 5. GIANT TIERED MUSHROOM-CAP CURVED SHINGLE ROOF + GILL RIBS + 2 CAP DORMERS
  // ---------------------------------------------------------------------------
  const capRx = 72;
  const capRz = 60;
  const capPeakH = 42;

  for (let gx = MID - capRx; gx <= MID + capRx; gx += 1) {
    const nx = (gx - MID) / capRx;
    const nx2 = nx * nx;
    for (let gz = MID_Z - capRz; gz <= MID_Z + capRz; gz += 1) {
      const nz = (gz - MID_Z) / capRz;
      const r2 = nx2 + nz * nz;
      if (r2 > 1.0) continue;
      const r = Math.sqrt(r2);
      const dome = Math.cos(r * Math.PI * 0.5);
      const ySurf = Math.round(PLATE + Math.pow(dome, 0.72) * capPeakH);
      const isCrown = r < 0.34;
      const matFn = isCrown ? capAccent : capRoof;
      g.box(gx, ySurf, gz, gx, ySurf + 3, gz, matFn, MAT_TILE);
      // Pale radial gill-rib underside on outer overhang
      if (r > 0.66 && (((gx + gz) % 6) === 0)) {
        g.set(gx, ySurf - 1, gz, gillRib(gx, ySurf - 1, gz), MAT_PLASTER);
      }
    }
  }

  // Solid cornice ceiling cap sealing rectangular eaves cleanly under elliptical dome
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, capRoof, MAT_TILE);
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 3, D - 4);

  // Secondary overlapping shelf-mushroom canopy cleanly above front wharf portal
  for (let gx = MID - 24; gx <= MID + 24; gx += 1) {
    const nx = (gx - MID) / 24;
    for (let gz = D + 1; gz <= D + 14; gz += 1) {
      const nz = (gz - D) / 14;
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;
      const yShelf = Math.round(PLATE - 5 + (1 - Math.sqrt(r2)) * 7);
      g.box(gx, yShelf, gz, gx, yShelf + 2, gz, capAccent, MAT_TILE);
    }
  }

  // Twin mushroom-cap dormer lanterns on left & right cap flanks (+2 panes -> 18 total, 0 occluded!)
  g.box(A - 4, PLATE + 4, MID_Z - 10, A + 10, PLATE + 20, MID_Z + 10, wallPlasterZY, MAT_PLASTER);
  g.box(A - 5, PLATE + 18, MID_Z - 11, A + 10, PLATE + 21, MID_Z + 11, capRoof, MAT_TILE);
  carveArchedFungalWindow(g, 'left', A - 4, MID_Z, PLATE + 6, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs, 10);

  g.box(B - 10, PLATE + 4, MID_Z - 10, B + 4, PLATE + 20, MID_Z + 10, wallPlasterZY, MAT_PLASTER);
  g.box(B - 10, PLATE + 18, MID_Z - 11, B + 5, PLATE + 21, MID_Z + 11, capRoof, MAT_TILE);
  carveArchedFungalWindow(g, 'right', B + 4, MID_Z, PLATE + 6, 5, 10, fungalWoodZY, fungalLightXY, glassSpecs, 10);

  // ---------------------------------------------------------------------------
  // 6. WALKABLE INTERIOR (Wharf Tally Counter, Dried-Mushroom Racks & Barrels)
  // ---------------------------------------------------------------------------
  g.box(A + 10, GRADE + 1, D - 30, A + 42, GRADE + 14, D - 20, fungalWoodXY, MAT_TIMBER);
  g.box(A + 9, GRADE + 15, D - 31, A + 43, GRADE + 16, D - 19, fungalLightXZ, MAT_TIMBER);
  // Brass weighing scale on counter
  g.box(A + 22, GRADE + 17, D - 26, A + 23, GRADE + 25, D - 25, brassHex, MAT_BRASS);
  g.box(A + 18, GRADE + 24, D - 26, A + 27, GRADE + 25, D - 25, brassHex, MAT_BRASS);

  // Dried-mushroom multi-tier drying racks along rear-left wall
  g.box(A + 10, GRADE + 1, C + 7, MID - 8, GRADE + 38, C + 16, fungalWoodXY, MAT_TIMBER);
  g.clearBox(A + 12, GRADE + 4, C + 8, MID - 10, GRADE + 16, C + 17);
  g.clearBox(A + 12, GRADE + 20, C + 8, MID - 10, GRADE + 34, C + 17);
  g.box(A + 14, GRADE + 5, C + 10, MID - 12, GRADE + 8, C + 14, driedCapPaint, MAT_FOLIAGE);
  g.box(A + 14, GRADE + 21, C + 10, MID - 12, GRADE + 24, C + 14, driedCapPaint, MAT_FOLIAGE);

  // Stacked spore-brine barrels & timber cargo crates in rear-right warehouse zone
  for (const bx of [MID + 12, MID + 24, MID + 36]) {
    g.box(bx, GRADE + 1, C + 8, bx + 8, GRADE + 14, C + 16, fungalLightXY, MAT_TIMBER);
    g.box(bx, GRADE + 5, C + 8, bx + 8, GRADE + 6, C + 16, ironHex, MAT_IRON);
    g.box(bx, GRADE + 11, C + 8, bx + 8, GRADE + 12, C + 16, ironHex, MAT_IRON);
  }
  g.box(MID + 18, GRADE + 15, C + 9, MID + 30, GRADE + 26, C + 15, fungalWoodXY, MAT_TIMBER);

  // ---------------------------------------------------------------------------
  // 7. CYAN-BLUE BIOLUMINESCENT SPORELIGHT LANTERNS (emissive_lamp)
  // ---------------------------------------------------------------------------
  drawHangingSporeOrb(g, MID - 20, PLATE - 6, D + 10, fungalWoodXY, lampHex);
  drawHangingSporeOrb(g, MID + 20, PLATE - 6, D + 10, fungalWoodXY, lampHex);
  drawHangingSporeOrb(g, A - 8, PLATE - 4, MID_Z, fungalWoodZY, lampHex);
  drawHangingSporeOrb(g, B + 8, PLATE - 4, MID_Z, fungalWoodZY, lampHex);
  drawHangingSporeOrb(g, A + 28, PLATE - 4, C - 6, fungalWoodXY, lampHex);
  drawHangingSporeOrb(g, B - 28, PLATE - 4, C - 6, fungalWoodXY, lampHex);
  drawHangingSporeOrb(g, MID, PLATE - 4, D - 24, fungalWoodXY, lampHex);
  drawHangingSporeOrb(g, MID, PLATE - 4, C + 24, fungalWoodXY, lampHex);

  // ---------------------------------------------------------------------------
  // 8. 10 MYCELIUM-WOVEN WHARF BANNERS STRICTLY ON STEPPED PIERS (`0.00 vox` pin gap)
  // ---------------------------------------------------------------------------
  const bannerSpecs = [
    // Front solid stepped piers (clear of portal, windows & overhanging cap eaves)
    { axis: 'z', u: A, yTop: PLATE - 16, coord: D + 4, outDir: 1, w: 6, h: 16, tint: 0x388c8c, phase: 0.2 },
    { axis: 'z', u: A + 34, yTop: PLATE - 16, coord: D + 4, outDir: 1, w: 6, h: 16, tint: 0xd0ccb6, phase: 0.7 },
    { axis: 'z', u: B - 34, yTop: PLATE - 16, coord: D + 4, outDir: 1, w: 6, h: 16, tint: 0xd0ccb6, phase: 1.3 },
    { axis: 'z', u: B, yTop: PLATE - 16, coord: D + 4, outDir: 1, w: 6, h: 16, tint: 0x388c8c, phase: 1.9 },
    // Rear solid stepped piers
    { axis: 'z', u: A + 28, yTop: PLATE - 12, coord: C - 4, outDir: -1, w: 6, h: 18, tint: 0x388c8c, phase: 0.9 },
    { axis: 'z', u: B - 28, yTop: PLATE - 12, coord: C - 4, outDir: -1, w: 6, h: 18, tint: 0x5c4a78, phase: 2.1 },
    // Left solid stepped piers
    { axis: 'x', u: C + 30, yTop: PLATE - 12, coord: A - 4, outDir: -1, w: 6, h: 18, tint: 0xd0ccb6, phase: 0.8 },
    { axis: 'x', u: D - 30, yTop: PLATE - 12, coord: A - 4, outDir: -1, w: 6, h: 18, tint: 0x486e54, phase: 2.3 },
    // Right solid stepped piers
    { axis: 'x', u: C + 30, yTop: PLATE - 12, coord: B + 4, outDir: 1, w: 6, h: 18, tint: 0x5c4a78, phase: 0.5 },
    { axis: 'x', u: D - 30, yTop: PLATE - 12, coord: B + 4, outDir: 1, w: 6, h: 18, tint: 0x388c8c, phase: 2.2 },
  ];
  for (const b of bannerSpecs) {
    placeBannerMount(g, b, ironHex, brassHex);
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((w) =>
          Object.freeze({
            position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
            size: Object.freeze([r4(w.wCells * VS), r4(w.hCells * VS)]),
            rotation: Object.freeze([0, +w.rotY.toFixed(6), 0]),
            tint: 0x98dce4,
            opacity: 0.44,
          }),
        ),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerSpecs.map((b) => {
          const barCoord = b.coord + b.outDir * 2;
          const rotY = b.axis === 'z'
            ? (b.outDir > 0 ? 0 : Math.PI)
            : (b.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          return Object.freeze({
            position: Object.freeze([
              mapper.toX(b.axis === 'x' ? barCoord + 0.5 : b.u + 0.5),
              mapper.toY(b.yTop - b.h * 0.5),
              mapper.toZ(b.axis === 'z' ? barCoord + 0.5 : b.u + 0.5),
            ]),
            size: Object.freeze([r4(b.w * VS), r4(b.h * VS)]),
            rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.12,
            phase: b.phase,
          });
        }),
      );

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const fullInteriorMeta = Object.freeze({ ...interiorMeta, shellSpec });
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: ORIGIN_Y,
    solidToGy0: true,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: fullInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Strict single Y-offset shift directly on root buffers + guarded bounds
  const yShift = ORIGIN_Y;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + yShift).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + yShift).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y + yShift).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +(handle.bounds.max.y + yShift).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    handle,
    'myconid_wharf_spore_crane',
    buildSporeCraneSubGrid(0x634b3e, ironHex, brassHex, lampHex),
    [SLIP_X0 - 14, GRADE + 1, D + 10],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'myconid_wharf_mooring_winch',
    buildMooringWinchSubGrid(0x8a705c, ironHex, brassHex),
    [SLIP_X1 + 6, GRADE + 1, D + 9],
    occ,
    yShift,
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = fullInteriorMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_mossy');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 0.97 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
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
