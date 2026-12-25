/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_deep_forge_rail_outpost.js
 * Unified Single Gold Version (Batch L2-Arch #32) — Capital & Labyrinth Structure:
 * `c1_lab_enclave_deep_forge_rail_outpost` (Deep Forge Rail Outpost / 深层锻炉矿轨哨站).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`ashlar`, `stone`, `tile`,
 *   `timber`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   basalt plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift), riveted iron I-beam pilasters,
 *   through-going minecart rail tunnels, static ore minecart & unloading hopper, soot-stained
 *   firebrick deep forge hearth with continuous hollow iron-banded chimney, semantic corrugated
 *   iron pitched roof with ventilated ridge monitor, and dry basalt quenching trough.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`rail_turntable_deck`,
 *   `hopper_chute_gate`, `forge_chimney_damper_cap`) with canonical materials, valid `SurfaceSpec`
 *   modes (omitting `amplitude` on `'rotate'`), and exact integer voxel offsets to `ctx.inspectGrid`.
 * - Watertight dry closed-shell quenching trough (`forge_quenching_trough`, `initialMass: 0`,
 *   zero static water voxels) + spout `fluidSources`.
 * - Zero occluded glazing (`0/18` occluded glass panes) and zero floating/dropped/shifted cloth
 *   (`0.00` vox pin gap on forged-iron crossbars with brass suspension collars).
 * - Reconciled 10-socket union (`la35 + p4s2`), `storageProfile.slots === 36`, `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c1_lab_enclave_deep_forge_rail_outpost';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 200;
const D = 180;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const A = 28;
const B = 196;
const C = 32;
const D_WALL = 132;
const MID = 112;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 88; // 4.625m vaulted rail & forge bay
const RIDGE_RISE = 40; // Roof ridge at y = 128
const RIDGE_Y = PLATE + RIDGE_RISE; // 128
const STACK_TOP = RIDGE_Y + 38; // 166

const RAIL_X = A + 36; // 64
const FORGE_DOOR_X = B - 50; // 146

// Recessed dry-laid basalt quenching trough bounds (ZERO static water voxels)
const BASIN_X0 = B - 44; // 152
const BASIN_X1 = B - 24; // 172
const BASIN_Z0 = D_WALL - 24; // 108
const BASIN_Z1 = D_WALL - 12; // 120
const BASIN_FLOOR_Y = 7;
const BASIN_WATER_Y = 12;
const BASIN_RIM_Y = GRADE + 3; // 17

// Reference occupied center (X=20..208 -> cx=114.5; Z=14..154 -> cz=84.5)
const REF_CX = 114.5;
const REF_CZ = 84.5;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MIDZ,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'deep_forge_main_hearth',
      kind: 'industrial_forge_hearth',
      position: Object.freeze({
        x: refX(B - 8),
        y: refY(GRADE + 4),
        z: refZ(MIDZ),
      }),
      flueExit: Object.freeze({
        x: refX(B + 1),
        y: refY(STACK_TOP),
        z: refZ(MIDZ),
      }),
      hollowFlue: true,
    }),
  ]),
});

// Dry closed-shell forge quenching trough (`closedShell: true, initialMass: 0`, 0 static water)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forge_quenching_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 620,
    spillRimY: refY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'forge_quenching_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
          y: refY(BASIN_RIM_Y),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.44,
      }),
      Object.freeze({
        id: 'forge_quenching_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX(BASIN_X1 - 2),
          y: refY(BASIN_RIM_Y + 3),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'forge_quenching_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: refX(BASIN_X1 - 1),
      y: refY(BASIN_RIM_Y + 4),
      z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'rail_turntable_deck',
    kind: 'mine_rail_turntable',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(RAIL_X), refY(GRADE + 1), refZ(D_WALL + 13)]),
    speed: 0.28,
  }),
  Object.freeze({
    node: 'hopper_chute_gate',
    kind: 'ore_hopper_chute_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([refX(RAIL_X), refY(GRADE + 30), refZ(MIDZ + 4)]),
    amplitude: 0.52,
    speed: 1.0,
  }),
  Object.freeze({
    node: 'forge_chimney_damper_cap',
    kind: 'forge_chimney_damper',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(B + 1), refY(STACK_TOP + 2), refZ(MIDZ)]),
    amplitude: 0.38,
    speed: 0.9,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'forge_rail_outpost_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL + 16) }) }),
  }),
  Object.freeze({
    id: 'socket_forge_main_portal',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(FORGE_DOOR_X), y: 0, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'socket_barter_counter',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0, z: refZ(C + 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0.9375, z: refZ(C + 10) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0, z: refZ(C + 24) }) }),
  }),
  Object.freeze({
    id: 'socket_deep_forge_anvil',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 46), y: 0, z: refZ(MIDZ) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 33), y: 0.9375, z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 48), y: 0, z: refZ(MIDZ) }) }),
  }),
  Object.freeze({
    id: 'socket_geothermal_rest_hearth',
    role: 'rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 8), y: 0, z: refZ(MIDZ + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 4), y: 0.625, z: refZ(MIDZ + 22) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 12), y: 0, z: refZ(MIDZ + 10) }) }),
  }),
  Object.freeze({
    id: 'socket_quenching_trough_water',
    role: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 - 10), y: 0, z: refZ(114) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 + 2), y: refY(BASIN_RIM_Y), z: refZ(114) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(BASIN_X0 - 12), y: 0, z: refZ(114) }) }),
  }),
  Object.freeze({
    id: 'socket_dispatch_loft_vault',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 26), y: 0, z: refZ(C + 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 14), y: 0.9375, z: refZ(C + 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 28), y: 0, z: refZ(C + 24) }) }),
  }),
  Object.freeze({
    id: 'socket_rail_turntable_control',
    role: 'control',
    part: 'rail_turntable_deck',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X + 14), y: 0, z: refZ(D_WALL + 13) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X), y: 0.1875, z: refZ(D_WALL + 13) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X + 18), y: 0, z: refZ(D_WALL + 13) }) }),
  }),
  Object.freeze({
    id: 'socket_hopper_gate_control',
    role: 'control',
    part: 'hopper_chute_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X + 18), y: 0, z: refZ(MIDZ) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X), y: refY(GRADE + 30), z: refZ(MIDZ + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(RAIL_X + 22), y: 0, z: refZ(MIDZ) }) }),
  }),
  Object.freeze({
    id: 'socket_chimney_damper_control',
    role: 'control',
    part: 'forge_chimney_damper_cap',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 22), y: 0, z: refZ(MIDZ + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B + 1), y: refY(STACK_TOP + 2), z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 24), y: 0, z: refZ(MIDZ + 18) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  stories: 1,
  floors: 1,
  storageProfile: Object.freeze({
    kind: 'dwarven_ore_and_ingot_vault',
    slots: 36,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deep_forge_outpost_work',
      kind: 'station',
      domain: 'smithing',
      socket: 'forge_rail_outpost_station',
      at: Object.freeze([refX(FORGE_DOOR_X), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'door_forge_main_south',
      kind: 'door',
      socket: 'socket_forge_main_portal',
      at: Object.freeze([refX(FORGE_DOOR_X), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'counter_dwarven_barter',
      kind: 'counter',
      socket: 'socket_barter_counter',
      at: Object.freeze([refX(MID + 14), 0.9375, refZ(C + 10)]),
    }),
    Object.freeze({
      id: 'station_deep_forge_smithing',
      kind: 'station',
      domain: 'smithing',
      socket: 'socket_deep_forge_anvil',
      at: Object.freeze([refX(B - 33), 0.9375, refZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'rest_geothermal_bunk_hearth',
      kind: 'rest',
      socket: 'socket_geothermal_rest_hearth',
      at: Object.freeze([refX(MID + 4), 0.625, refZ(MIDZ + 22)]),
    }),
    Object.freeze({
      id: 'water_forge_quenching_trough',
      kind: 'water',
      socket: 'socket_quenching_trough_water',
      at: Object.freeze([refX((BASIN_X0 + BASIN_X1 + 1) * 0.5), refY(BASIN_RIM_Y), refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5)]),
    }),
    Object.freeze({
      id: 'storage_dispatch_ore_vault',
      kind: 'storage',
      slots: 36,
      accepts: Object.freeze(['ore', 'ingot', 'coal', 'tool', 'coin']),
      socket: 'socket_dispatch_loft_vault',
      at: Object.freeze([refX(B - 14), 0.9375, refZ(C + 12)]),
    }),
    Object.freeze({
      id: 'control_rail_turntable',
      kind: 'control',
      node: 'rail_turntable_deck',
      socket: 'socket_rail_turntable_control',
      at: Object.freeze([refX(RAIL_X), 0.1875, refZ(D_WALL + 13)]),
    }),
    Object.freeze({
      id: 'control_hopper_chute_gate',
      kind: 'control',
      node: 'hopper_chute_gate',
      socket: 'socket_hopper_gate_control',
      at: Object.freeze([refX(RAIL_X), refY(GRADE + 30), refZ(MIDZ + 4)]),
    }),
    Object.freeze({
      id: 'control_chimney_damper',
      kind: 'control',
      node: 'forge_chimney_damper_cap',
      socket: 'socket_chimney_damper_control',
      at: Object.freeze([refX(B + 1), refY(STACK_TOP + 2), refZ(MIDZ)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.8125,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([r4((PLATE - GRADE) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'rail_tunnel_portal_and_forge_awning_facade',
      planeCoordM: 4.4063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'riveted_iron_and_basalt_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'through_rail_tunnel_rear_facade',
      planeCoordM: -4.4063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'riveted_iron_and_basalt_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'industrial_clerestory_gable_elevation',
      planeCoordM: -5.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'riveted_iron_and_basalt_pilaster',
    }),
    Object.freeze({
      side: 'right',
      kind: 'iron_banded_deep_forge_chimney_elevation',
      planeCoordM: 5.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'riveted_iron_and_basalt_pilaster',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_forge_main_portal',
      portId: 'door_forge_main_south',
      role: 'front_forge_personnel_door',
      at: Object.freeze([refX(FORGE_DOOR_X), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(34 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_deep_forge_rail_outpost',
      minX: -5.9063,
      maxX: 5.9063,
      minZ: -4.4063,
      maxZ: 4.4063,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_basalt_railbed_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'basalt_industrial_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dwarven_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([-0.875, 1.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'basalt_ashlar_and_riveted_iron_bay',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_forge_basalt_riveted_iron',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([1.25, r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_rail_lamp_west',
      kind: 'explosion_proof_mining_lamp',
      at: Object.freeze([refX(RAIL_X - 18), refY(GRADE + 42), refZ(D_WALL + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_rail_lamp_east',
      kind: 'explosion_proof_mining_lamp',
      at: Object.freeze([refX(RAIL_X + 18), refY(GRADE + 42), refZ(D_WALL + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_forge_porch_lamp_west',
      kind: 'explosion_proof_mining_lamp',
      at: Object.freeze([refX(FORGE_DOOR_X - 14), refY(GRADE + 34), refZ(D_WALL + 14)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_forge_porch_lamp_east',
      kind: 'explosion_proof_mining_lamp',
      at: Object.freeze([refX(FORGE_DOOR_X + 14), refY(GRADE + 34), refZ(D_WALL + 14)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_deep_forge_rail_outpost',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
  frontageSpec,
  waterBasin: Object.freeze({
    kind: 'dry_stone_forge_quenching_trough',
    floorY: refY(BASIN_FLOOR_Y),
    rimY: refY(BASIN_RIM_Y),
    surfaceY: refY(BASIN_WATER_Y),
    min: Object.freeze({ x: refX(BASIN_X0), y: refY(BASIN_FLOOR_Y), z: refZ(BASIN_Z0) }),
    max: Object.freeze({ x: refX(BASIN_X1), y: refY(BASIN_RIM_Y), z: refZ(BASIN_Z1) }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'iron_quench_drain_pipe',
        x: refX(BASIN_X1),
        y: refY(BASIN_FLOOR_Y),
        z: refZ((BASIN_Z0 + BASIN_Z1) * 0.5),
      }),
    ]),
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 1,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.8125, 10.625, 8.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_iron_stone', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'minecart_rail_and_hopper_bay', floorId: 0, kind: 'hall', x: -3, z: -0.1563, hx: 2.0938, hz: 2.8125, floorY: 0, ceiling: 4.5 },
        { roomId: 'deep_forge_workshop_bay', floorId: 0, kind: 'gallery', x: 1.9375, z: -0.1563, hx: 2.8438, hz: 2.8125, floorY: 0, ceiling: 4.5 },
      ],
      connectors: [{ id: 'rail_forge_door', kind: 'doorway', from: 'minecart_rail_and_hopper_bay', to: 'deep_forge_workshop_bay', points: [[-1.15, 0, -0.1563], [-0.65, 0, -0.1563]] }],
      targets: [
        { id: 'rail_bay_focus', kind: 'room', at: [-3, 0, -0.1563] },
        { id: 'forge_bay_focus', kind: 'room', at: [1.9375, 0, -0.1563] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'deep_forge_workshop_bay' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'minecart_rail_and_hopper_bay', floorId: 0, kind: 'hall', x: 3, z: -0.1563, hx: 2.0938, hz: 2.8125, floorY: 0, ceiling: 4.5 },
        { roomId: 'deep_forge_workshop_bay', floorId: 0, kind: 'gallery', x: -1.9375, z: -0.1563, hx: 2.8438, hz: 2.8125, floorY: 0, ceiling: 4.5 },
      ],
      connectors: [{ id: 'rail_forge_door_alt', kind: 'doorway', from: 'minecart_rail_and_hopper_bay', to: 'deep_forge_workshop_bay', points: [[1.15, 0, -0.1563], [0.65, 0, -0.1563]] }],
      targets: [
        { id: 'rail_bay_focus', kind: 'room', at: [3, 0, -0.1563] },
        { id: 'forge_bay_focus', kind: 'room', at: [-1.9375, 0, -0.1563] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'deep_forge_workshop_bay' }],
    },
    { id: 'trim_iron_stone', kind: 'wall', material: 'ashlar' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Painters (100% Canonical Materials)
// ============================================================================

function makeBasaltAshlar(baseHex, plane, opts = {}) {
  const courseH = opts.courseH ?? 8;
  const blockW = opts.blockW ?? 18;
  const base = paint('ashlar', baseHex, { plane, courseH, blockW, variance: opts.variance ?? 0.085 });
  const mortar = shadeColorHex(baseHex, 0.78);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const colMod = ((u + (row & 1) * (blockW >> 1)) % blockW + blockW) % blockW;
    if (y % courseH === 0 || colMod === 0) return mortar;
    const damp = y < GRADE + 6 ? 0.9 : 1.0;
    const c = base(x, y, z);
    return damp < 1.0 ? shadeColorHex(c, damp) : c;
  };
}

function makeFireBrick(baseHex, plane) {
  const base = paint('ashlar', baseHex, { plane, courseH: 5, blockW: 12, variance: 0.095 });
  const soot = shadeColorHex(baseHex, 0.72);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / 5);
    const colMod = ((u + (row & 1) * 6) % 12 + 12) % 12;
    if (y % 5 === 0 || colMod === 0) return soot;
    const c = base(x, y, z);
    return y > PLATE ? shadeColorHex(c, 0.9) : c;
  };
}

function makeIronSheetRoof(baseHex) {
  const hi = paint('metal', baseHex, { plane: 'xz', variance: 0.07 });
  const lo = shadeColorHex(baseHex, 0.85);
  return (x, y, z) => (((x >> 2) & 1) ? hi(x, y, z) : lo);
}

function makeMetalTone(baseHex, plane = 'xy') {
  const fn = paint('metal', baseHex, { plane, variance: 0.07 });
  return (x, y, z) => fn(x, y, z);
}

function makeOakSleeper(baseHex) {
  const fn = paint('timber', baseHex, { plane: 'xz', courseH: 4, blockW: 16, variance: 0.08 });
  return (x, y, z) => fn(x, y, z);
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
  const yShift = -(GRADE * VS);
  return {
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (x) => +((x - occ.cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - occ.cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMid = mapper.toX(MID - 12);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'minecart_rail_and_hopper_bay',
        name: '矿轨卸料通道区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMid, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'through_minecart_iron_track',
          'static_ore_minecart',
          'overhead_ore_unloading_hopper',
          'explosion_proof_mining_lamps',
        ]),
      }),
      Object.freeze({
        id: 'deep_forge_workshop_bay',
        name: '深层锻炉冶铸工坊区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMid, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'hollow_deep_forge_hearth',
          'open_iron_banded_chimney_flue',
          'forging_anvil_on_oak_stump',
          'dry_stone_forge_quenching_trough',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_rail_tunnel_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(RAIL_X), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'front_forge_personnel_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(FORGE_DOOR_X), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(22 * VS).toFixed(4),
        heightM: +(34 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_rail_tunnel_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(RAIL_X), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: refX,
  toY: refY,
  toZ: refZ,
});

// Recessed industrial iron-framed window with mullions at d = +1 and glass cleanly at plane + 0.5 - dir * 2.5
function addIndustrialIronWindow(g, face, plane, uCenter, vBase, halfW, winH, rivetedIron, rustTrim, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const isSide = face === 'left' || face === 'right';
  const dir = (face === 'front' || face === 'right') ? 1 : -1;

  if (!isSide) {
    const zIn = Math.min(plane - dir * 6, plane + dir * 2);
    const zOut = Math.max(plane - dir * 6, plane + dir * 2);
    g.box(u0 - 2, vBase - 1, Math.min(plane + dir * 1, plane + dir * 4), u1 + 2, vBase + 1, Math.max(plane + dir * 1, plane + dir * 4), rivetedIron, MAT_IRON);
    g.box(u0 - 2, vTop - 1, Math.min(plane + dir * 1, plane + dir * 4), u1 + 2, vTop + 2, Math.max(plane + dir * 1, plane + dir * 4), rivetedIron, MAT_IRON);
    g.box(u0 - 1, vBase, Math.min(plane + dir * 1, plane + dir * 3), u0 + 1, vTop, Math.max(plane + dir * 1, plane + dir * 3), rivetedIron, MAT_IRON);
    g.box(u1 - 1, vBase, Math.min(plane + dir * 1, plane + dir * 3), u1 + 1, vTop, Math.max(plane + dir * 1, plane + dir * 3), rivetedIron, MAT_IRON);
    g.box(u0 - 1, vTop + 2, Math.min(plane + dir * 3, plane + dir * 4), u1 + 1, vTop + 3, Math.max(plane + dir * 3, plane + dir * 4), rustTrim, MAT_BRASS);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Exterior steel mullions strictly at plane + dir * 1
    const mPlane = plane + dir * 1;
    g.box(uCenter, vBase + 2, mPlane, uCenter, vTop - 2, mPlane, rivetedIron, MAT_IRON);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(u0 + 2, v1, mPlane, u1 - 2, v1, mPlane, rivetedIron, MAT_IRON);
    g.box(u0 + 2, v2, mPlane, u1 - 2, v2, mPlane, rivetedIron, MAT_IRON);
    glassRecords.push({
      x: uCenter + 0.5,
      y: (vBase + vTop + 1) * 0.5,
      z: plane + 0.5 - dir * 2.5,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
      rotY: dir > 0 ? 0 : Math.PI,
    });
  } else {
    const xIn = Math.min(plane - dir * 6, plane + dir * 2);
    const xOut = Math.max(plane - dir * 6, plane + dir * 2);
    g.box(Math.min(plane + dir * 1, plane + dir * 4), vBase - 1, u0 - 2, Math.max(plane + dir * 1, plane + dir * 4), vBase + 1, u1 + 2, rivetedIron, MAT_IRON);
    g.box(Math.min(plane + dir * 1, plane + dir * 4), vTop - 1, u0 - 2, Math.max(plane + dir * 1, plane + dir * 4), vTop + 2, u1 + 2, rivetedIron, MAT_IRON);
    g.box(Math.min(plane + dir * 1, plane + dir * 3), vBase, u0 - 1, Math.max(plane + dir * 1, plane + dir * 3), vTop, u0 + 1, rivetedIron, MAT_IRON);
    g.box(Math.min(plane + dir * 1, plane + dir * 3), vBase, u1 - 1, Math.max(plane + dir * 1, plane + dir * 3), vTop, u1 + 1, rivetedIron, MAT_IRON);
    g.box(Math.min(plane + dir * 3, plane + dir * 4), vTop + 2, u0 - 1, Math.max(plane + dir * 3, plane + dir * 4), vTop + 3, u1 + 1, rustTrim, MAT_BRASS);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    const mPlane = plane + dir * 1;
    g.box(mPlane, vBase + 2, uCenter, mPlane, vTop - 2, uCenter, rivetedIron, MAT_IRON);
    const v1 = vBase + Math.floor(winH * 0.35);
    const v2 = vBase + Math.floor(winH * 0.68);
    g.box(mPlane, v1, u0 + 2, mPlane, v1, u1 - 2, rivetedIron, MAT_IRON);
    g.box(mPlane, v2, u0 + 2, mPlane, v2, u1 - 2, rivetedIron, MAT_IRON);
    glassRecords.push({
      x: plane + 0.5 - dir * 2.5,
      y: (vBase + vTop + 1) * 0.5,
      z: uCenter + 0.5,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
      rotY: dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
    });
  }
}

function addMiningLamp(g, x, yTop, z, dropCells, cageIron, brassGuard) {
  g.box(x, yTop - dropCells, z, x, yTop, z, cageIron, MAT_IRON);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, brassGuard, MAT_BRASS);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, cageIron, MAT_IRON);
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf2ae46, MAT_LAMP);
}

// Forged-iron mounting bar with contrasting brass suspension collars at t = -0.4, 0, +0.4 (`pinGap = 0.00`)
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

function buildTurntableSubGrid(ironHex, steelHex, brassHex) {
  const sg = new VoxelCraftGrid(19, 2, 19, { voxelSizeMeters: VS });
  for (let z = 0; z < 19; z += 1) {
    for (let x = 0; x < 19; x += 1) {
      const r = Math.hypot(x - 9, z - 9);
      if (r <= 9.1) {
        const isRim = r >= 7.6;
        const isHub = r <= 1.8;
        sg.set(x, 0, z, isHub ? brassHex : isRim ? steelHex : ironHex, isHub ? MAT_BRASS : isRim ? MAT_METAL : MAT_IRON);
      }
    }
  }
  // Twin iron rails spanning turntable deck
  sg.box(2, 1, 0, 3, 1, 18, steelHex, MAT_METAL);
  sg.box(15, 1, 0, 16, 1, 18, steelHex, MAT_METAL);
  sg.box(8, 1, 8, 10, 1, 10, brassHex, MAT_BRASS);
  return sg;
}

function buildHopperGateSubGrid(ironHex, rustHex, brassHex) {
  const sg = new VoxelCraftGrid(11, 6, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 5, 2, ironHex, MAT_IRON);
  sg.box(0, 4, 0, 10, 5, 2, brassHex, MAT_BRASS);
  sg.box(1, 1, 0, 9, 3, 2, rustHex, MAT_BRASS);
  return sg;
}

function buildChimneyDamperSubGrid(ironHex, rustHex, brassHex) {
  const sg = new VoxelCraftGrid(11, 5, 11, { voxelSizeMeters: VS });
  sg.box(4, 0, 4, 6, 2, 6, ironHex, MAT_IRON);
  sg.box(0, 2, 1, 10, 3, 9, ironHex, MAT_IRON);
  sg.box(2, 4, 3, 8, 4, 7, rustHex, MAT_BRASS);
  sg.box(5, 0, 0, 5, 2, 10, brassHex, MAT_BRASS);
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
  const childBounds = subHandle.bounds ? {
    min: {
      x: +(subHandle.bounds.min.x + dx).toFixed(5),
      y: +(subHandle.bounds.min.y + dy).toFixed(5),
      z: +(subHandle.bounds.min.z + dz).toFixed(5),
    },
    max: {
      x: +(subHandle.bounds.max.x + dx).toFixed(5),
      y: +(subHandle.bounds.max.y + dy).toFixed(5),
      z: +(subHandle.bounds.max.z + dz).toFixed(5),
    },
  } : null;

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

// ============================================================================
// Core Sculptor
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const plinthXY = makeBasaltAshlar(0x41454a, 'xy', { courseH: 6, blockW: 16 });
  const plinthZY = makeBasaltAshlar(0x41454a, 'zy', { courseH: 6, blockW: 16 });
  const wallXY = makeBasaltAshlar(0x52575f, 'xy', { courseH: 8, blockW: 18 });
  const wallZY = makeBasaltAshlar(0x52575f, 'zy', { courseH: 8, blockW: 18 });
  const trimBasalt = 0x767c84;
  const jointStone = 0x292c30;
  const fireBrickXY = makeFireBrick(0x704238, 'xy');
  const fireBrickZY = makeFireBrick(0x704238, 'zy');

  const IRON_HEX = 0x2d3136;
  const STEEL_HEX = 0x454c54;
  const RUST_BRONZE = 0x8e5b35;
  const BRASS_GUARD = 0xb58d45;
  const rivetedIron = makeMetalTone(IRON_HEX, 'xy');
  const steelBeam = makeMetalTone(STEEL_HEX, 'xy');
  const rustBronze = makeMetalTone(RUST_BRONZE, 'xy');
  const brassGuard = makeMetalTone(BRASS_GUARD, 'xy');
  const sleeperOak = makeOakSleeper(0x563d2b);
  const roofIron = makeIronSheetRoof(0x3a4046);
  const oreDark = 0x25282e;

  // 1. Grounded Cast-Iron Rail Sleeper Plinth, Forge Footing & Column Bases (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, plinthXY, MAT_STONE);
  g.box(RAIL_X - 16, 0, D_WALL + 4, RAIL_X + 16, GRADE, D_WALL + 22, plinthXY, MAT_STONE);
  g.box(RAIL_X - 16, 0, C - 18, RAIL_X + 16, GRADE, C - 4, plinthXY, MAT_STONE);
  g.box(FORGE_DOOR_X - 20, 0, D_WALL + 4, FORGE_DOOR_X + 20, GRADE, D_WALL + 16, plinthXY, MAT_STONE);
  g.box(FORGE_DOOR_X - 14, 0, D_WALL + 16, FORGE_DOOR_X + 14, GRADE - 5, D_WALL + 21, plinthXY, MAT_STONE);
  g.box(B - 14, 0, MIDZ - 14, B + 12, GRADE, MIDZ + 14, plinthZY, MAT_STONE);

  // 2. Main 1-Story Basalt & Riveted Iron Outpost Shell (5-cell orthogonal walls)
  const WT = 5;
  // Front & Rear walls ('xy')
  g.box(A, GRADE, C, B, GRADE + 20, C + WT - 1, plinthXY, MAT_STONE);
  g.box(A, GRADE + 21, C, B, PLATE, C + WT - 1, wallXY, MAT_ASHLAR);
  g.box(A, GRADE, D_WALL - WT + 1, B, GRADE + 20, D_WALL, plinthXY, MAT_STONE);
  g.box(A, GRADE + 21, D_WALL - WT + 1, B, PLATE, D_WALL, wallXY, MAT_ASHLAR);
  // West & East walls ('zy')
  g.box(A, GRADE, C, A + WT - 1, GRADE + 20, D_WALL, plinthZY, MAT_STONE);
  g.box(A, GRADE + 21, C, A + WT - 1, PLATE, D_WALL, wallZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE, C, B, GRADE + 20, D_WALL, plinthZY, MAT_STONE);
  g.box(B - WT + 1, GRADE + 21, C, B, PLATE, D_WALL, wallZY, MAT_ASHLAR);
  // Walkable stone floor deck
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D_WALL - WT, plinthXY, MAT_STONE);

  // 3. Four-Sided Wall Frames, Riveted Iron I-Beam Pilasters & Basalt Buttresses
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const frontPiers = [A + 6, RAIL_X + 22, FORGE_DOOR_X - 25, B - 6];
  const rearPiers = [A + 6, RAIL_X + 22, MID + 6, FORGE_DOOR_X + 6, B - 6];
  const sidePiers = [C + 4, MIDZ - 17, MIDZ + 17, D_WALL - 4];

  for (const [stamp, piers] of [[frontStamp, frontPiers], [rearStamp, rearPiers]]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimBasalt, MAT_ASHLAR);
    stamp(A, GRADE + 19, 0, B, GRADE + 21, 4, rivetedIron, MAT_IRON);
    stamp(A, PLATE - 4, 0, B, PLATE, 4, rivetedIron, MAT_IRON);
    stamp(A, PLATE - 2, 0, B, PLATE - 1, 5, rustBronze, MAT_BRASS);
    for (const u of piers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 20, half: 3, stone: plinthXY, trim: trimBasalt });
      steppedPier(stamp, { center: u, base: GRADE + 21, spring: PLATE - 4, half: 3, stone: rivetedIron, trim: steelBeam });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimBasalt, MAT_ASHLAR);
    stamp(C, GRADE + 19, 0, D_WALL, GRADE + 21, 4, rivetedIron, MAT_IRON);
    stamp(C, PLATE - 4, 0, D_WALL, PLATE, 4, rivetedIron, MAT_IRON);
    stamp(C, PLATE - 2, 0, D_WALL, PLATE - 1, 5, rustBronze, MAT_BRASS);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 20, half: 3, stone: plinthZY, trim: trimBasalt });
      steppedPier(stamp, { center: u, base: GRADE + 21, spring: PLATE - 4, half: 3, stone: rivetedIron, trim: steelBeam });
    }
  }

  // 4. Through-Going Minecart Iron Track, Static Ore Minecart & Overhead Ore Unloading Hopper
  g.clearBox(RAIL_X - 16, GRADE + 1, D_WALL - 6, RAIL_X + 16, GRADE + 44, D_WALL + 6);
  archRing(semanticWallFrame(g, 'front', D_WALL, MAT_IRON), {
    center: RAIL_X,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: rivetedIron,
    joint: rustBronze,
    key: trimBasalt,
  });
  g.clearBox(RAIL_X - 16, GRADE + 1, C - 6, RAIL_X + 16, GRADE + 44, C + 6);
  archRing(semanticWallFrame(g, 'rear', C, MAT_IRON), {
    center: RAIL_X,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: rivetedIron,
    joint: rustBronze,
    key: trimBasalt,
  });

  // Oak rail sleepers & twin cast-iron rails (stop before front kinetic turntable zone z = D_WALL + 4..22)
  for (let rz = C - 16; rz <= D_WALL + 3; rz += 6) {
    g.box(RAIL_X - 10, GRADE, rz, RAIL_X + 10, GRADE + 1, rz + 2, sleeperOak, MAT_TIMBER);
  }
  g.box(RAIL_X - 7, GRADE + 1, C - 16, RAIL_X - 6, GRADE + 2, D_WALL + 4, steelBeam, MAT_METAL);
  g.box(RAIL_X + 6, GRADE + 1, C - 16, RAIL_X + 7, GRADE + 2, D_WALL + 4, steelBeam, MAT_METAL);

  // Static riveted-iron ore minecart parked on the track under the hopper
  g.box(RAIL_X - 8, GRADE + 3, MIDZ - 8, RAIL_X - 6, GRADE + 6, MIDZ - 5, rivetedIron, MAT_IRON);
  g.box(RAIL_X + 6, GRADE + 3, MIDZ - 8, RAIL_X + 8, GRADE + 6, MIDZ - 5, rivetedIron, MAT_IRON);
  g.box(RAIL_X - 8, GRADE + 3, MIDZ + 5, RAIL_X - 6, GRADE + 6, MIDZ + 8, rivetedIron, MAT_IRON);
  g.box(RAIL_X + 6, GRADE + 3, MIDZ + 5, RAIL_X + 8, GRADE + 6, MIDZ + 8, rivetedIron, MAT_IRON);
  g.box(RAIL_X - 9, GRADE + 6, MIDZ - 10, RAIL_X + 9, GRADE + 17, MIDZ + 10, steelBeam, MAT_METAL);
  g.clearBox(RAIL_X - 7, GRADE + 10, MIDZ - 8, RAIL_X + 7, GRADE + 18, MIDZ + 8);
  g.box(RAIL_X - 6, GRADE + 10, MIDZ - 6, RAIL_X + 6, GRADE + 16, MIDZ + 6, oreDark, MAT_STONE);

  // Overhead riveted-iron ore unloading hopper & gantry frame (grounded to gy = 0)
  for (const [gx, gz] of [
    [RAIL_X - 13, MIDZ - 11],
    [RAIL_X + 13, MIDZ - 11],
    [RAIL_X - 13, MIDZ + 11],
    [RAIL_X + 13, MIDZ + 11],
  ]) {
    g.box(gx - 2, 0, gz - 2, gx + 2, PLATE - 4, gz + 2, rivetedIron, MAT_IRON);
  }
  g.box(RAIL_X - 14, GRADE + 44, MIDZ - 12, RAIL_X + 14, GRADE + 58, MIDZ + 12, steelBeam, MAT_METAL);
  g.box(RAIL_X - 10, GRADE + 36, MIDZ - 8, RAIL_X + 10, GRADE + 44, MIDZ + 8, rivetedIron, MAT_IRON);
  g.box(RAIL_X - 5, GRADE + 32, MIDZ - 4, RAIL_X + 5, GRADE + 36, MIDZ + 4, rustBronze, MAT_BRASS);

  // Front forge personnel arched doorway & steel awning
  g.clearBox(FORGE_DOOR_X - 11, GRADE + 1, D_WALL - 6, FORGE_DOOR_X + 11, GRADE + 34, D_WALL + 6);
  archRing(frontStamp, {
    center: FORGE_DOOR_X,
    spring: GRADE + 23,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: trimBasalt,
    joint: jointStone,
    key: rustBronze,
  });
  for (const px of [FORGE_DOOR_X - 18, FORGE_DOOR_X + 18]) {
    g.box(px - 2, 0, D_WALL + 12, px + 2, GRADE + 6, D_WALL + 16, plinthXY, MAT_STONE);
    g.box(px - 1, GRADE + 6, D_WALL + 13, px + 1, GRADE + 42, D_WALL + 15, rivetedIron, MAT_IRON);
  }
  for (let i = 0; i < 6; i += 1) {
    g.box(FORGE_DOOR_X - 20, GRADE + 42 + i, D_WALL + 1, FORGE_DOOR_X + 20, GRADE + 43 + i, D_WALL + 17 - i * 2, roofIron, MAT_IRON);
  }

  // 5. SEMANTIC CORRUGATED IRON PITCHED ROOF + VENTILATED RIDGE MONITOR (BEFORE GABLE WINDOWS!)
  const over = 8;
  const halfSpanZ = (D_WALL - C) * 0.5 + over;
  for (let z = C - over; z <= D_WALL + over; z += 1) {
    const dz = Math.abs(z - MIDZ);
    const t = Math.max(0, 1 - dz / halfSpanZ);
    const ry = PLATE + Math.round(RIDGE_RISE * t) + (dz > halfSpanZ - 6 ? 1 : 0);
    for (let x = A - over; x <= B + over; x += 1) {
      g.set(x, ry, z, roofIron(x, ry, z), MAT_IRON);
      g.set(x, ry - 1, z, STEEL_HEX, MAT_METAL);
      g.set(x, ry - 2, z, IRON_HEX, MAT_IRON);
    }
    if (z >= C && z <= D_WALL && ry > PLATE + 1) {
      for (let y = PLATE + 1; y < ry - 1; y += 1) {
        for (let k = 0; k < WT; k += 1) {
          g.set(A + k, y, z, wallZY(A + k, y, z), MAT_ASHLAR);
          g.set(B - k, y, z, wallZY(B - k, y, z), MAT_ASHLAR);
        }
      }
    }
  }
  // Riveted iron ridge ventilation monitor
  g.box(A + 22, RIDGE_Y - 4, MIDZ - 12, B - 28, RIDGE_Y + 8, MIDZ + 12, rivetedIron, MAT_IRON);
  g.clearBox(A + 26, RIDGE_Y - 1, MIDZ - 13, B - 32, RIDGE_Y + 6, MIDZ + 13);
  for (let lx = A + 32; lx <= B - 36; lx += 10) {
    g.box(lx, RIDGE_Y - 2, MIDZ - 12, lx + 1, RIDGE_Y + 7, MIDZ + 12, steelBeam, MAT_METAL);
  }
  g.box(A + 18, RIDGE_Y + 8, MIDZ - 15, B - 24, RIDGE_Y + 10, MIDZ + 15, roofIron, MAT_IRON);
  g.box(A + 20, RIDGE_Y + 11, MIDZ - 10, B - 26, RIDGE_Y + 12, MIDZ + 10, rustBronze, MAT_BRASS);

  // 6. EAST GABLE HEAVY DEEP FORGE HEARTH & CONTINUOUS HOLLOW IRON-BANDED CHIMNEY (ZERO FIRE/SMOKE)
  g.box(B - 16, 0, MIDZ - 14, B + 10, GRADE + 32, MIDZ + 14, fireBrickZY, MAT_TILE);
  g.box(B - 17, GRADE + 30, MIDZ - 15, B + 11, GRADE + 33, MIDZ + 15, trimBasalt, MAT_ASHLAR);
  g.box(B - 8, GRADE + 33, MIDZ - 10, B + 10, STACK_TOP - 8, MIDZ + 10, fireBrickXY, MAT_TILE);
  for (const cy of [GRADE + 44, PLATE + 4, RIDGE_Y + 6, RIDGE_Y + 22]) {
    g.box(B - 9, cy, MIDZ - 11, B + 11, cy + 2, MIDZ + 11, rivetedIron, MAT_IRON);
  }
  for (const [px, pz] of [
    [B - 7, MIDZ - 9],
    [B + 7, MIDZ - 9],
    [B - 7, MIDZ + 7],
    [B + 7, MIDZ + 7],
  ]) {
    g.box(px, STACK_TOP - 8, pz, px + 2, STACK_TOP - 1, pz + 2, rivetedIron, MAT_IRON);
  }
  g.box(B - 10, STACK_TOP - 1, MIDZ - 12, B + 12, STACK_TOP + 1, MIDZ + 12, roofIron, MAT_IRON);
  // Carve empty forge firebox + continuous hollow flue to top cowl vents
  g.clearBox(B - 18, GRADE + 4, MIDZ - 8, B + 2, GRADE + 26, MIDZ + 8);
  g.clearBox(B - 2, GRADE + 4, MIDZ - 5, B + 5, STACK_TOP - 2, MIDZ + 5);
  g.clearBox(B - 9, STACK_TOP - 7, MIDZ - 6, B + 12, STACK_TOP - 2, MIDZ + 6);
  g.clearBox(B - 3, STACK_TOP - 7, MIDZ - 11, B + 6, STACK_TOP - 2, MIDZ + 11);

  // 7. INDUSTRIAL IRON-FRAMED TRANSPARENT GLASS WINDOWS (18 PANES, CARVED STRICTLY AFTER ROOF & CHIMNEY!)
  const glassRecords = [];
  // Front facade: 4 windows (2 high clerestory over rail bay + 2 forge bay windows strictly between piers)
  addIndustrialIronWindow(g, 'front', D_WALL, RAIL_X - 8, GRADE + 50, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'front', D_WALL, RAIL_X + 8, GRADE + 50, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'front', D_WALL, 104, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'front', D_WALL, 174, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  // Rear facade: 5 windows strictly between rear piers
  addIndustrialIronWindow(g, 'rear', C, RAIL_X - 8, GRADE + 50, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'rear', C, RAIL_X + 8, GRADE + 50, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'rear', C, 102, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'rear', C, 134, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialIronWindow(g, 'rear', C, 170, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  // Left gable: 3 lower + 2 upper gable = 5
  for (const wz of [C + 18, MIDZ, D_WALL - 18]) {
    addIndustrialIronWindow(g, 'left', A, wz, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wz of [MIDZ - 16, MIDZ + 16]) {
    addIndustrialIronWindow(g, 'left', A, wz, PLATE + 5, 6, 18, rivetedIron, rustBronze, glassRecords);
  }
  // Right gable: 2 lower + 2 upper gable = 4 -> total 18 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addIndustrialIronWindow(g, 'right', B, wz, GRADE + 28, 6, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wz of [MIDZ - 18, MIDZ + 18]) {
    addIndustrialIronWindow(g, 'right', B, wz, PLATE + 5, 5, 16, rivetedIron, rustBronze, glassRecords);
  }

  // 8. Forge Bay Furnishings: Steel Trusses, Forging Anvil, Barter Counter, Ore Vault & Dry Quenching Trough
  for (const bx of [RAIL_X + 24, MID + 16, FORGE_DOOR_X + 18]) {
    g.box(bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, rivetedIron, MAT_IRON);
  }
  // Heavy forged-iron anvil on iron-hooped oak stump
  g.box(B - 36, GRADE + 1, MIDZ - 5, B - 28, GRADE + 10, MIDZ + 5, sleeperOak, MAT_TIMBER);
  g.box(B - 37, GRADE + 6, MIDZ - 6, B - 27, GRADE + 8, MIDZ + 6, rivetedIron, MAT_IRON);
  g.box(B - 38, GRADE + 10, MIDZ - 4, B - 26, GRADE + 15, MIDZ + 4, steelBeam, MAT_METAL);
  g.box(B - 41, GRADE + 12, MIDZ - 2, B - 38, GRADE + 15, MIDZ + 2, steelBeam, MAT_METAL);

  // Barter counter & iron-bound ore dispatch vault crates along North interior wall
  g.box(MID + 6, GRADE + 1, C + 7, MID + 24, GRADE + 14, C + 14, sleeperOak, MAT_TIMBER);
  g.box(MID + 5, GRADE + 14, C + 6, MID + 25, GRADE + 15, C + 15, brassGuard, MAT_BRASS);
  g.box(B - 24, GRADE + 1, C + 7, B - 8, GRADE + 16, C + 18, rivetedIron, MAT_IRON);
  g.box(B - 23, GRADE + 16, C + 8, B - 9, GRADE + 17, C + 17, brassGuard, MAT_BRASS);

  // Recessed dry-laid basalt quenching trough (ZERO static water voxels!)
  g.box(BASIN_X0 - 3, 0, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, plinthXY, MAT_STONE);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 2, BASIN_Z1);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z0, trimBasalt, MAT_ASHLAR);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, trimBasalt, MAT_ASHLAR);
  // Iron wall spout feeding the dry quenching trough
  g.box(BASIN_X1 - 2, BASIN_RIM_Y + 3, 113, B - 5, BASIN_RIM_Y + 5, 115, rivetedIron, MAT_IRON);

  // 9. Explosion-Proof Caged Mining Lamps (emissive_lamp)
  addMiningLamp(g, RAIL_X - 18, GRADE + 48, D_WALL + 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, RAIL_X + 18, GRADE + 48, D_WALL + 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, FORGE_DOOR_X - 14, GRADE + 42, D_WALL + 14, 8, rivetedIron, brassGuard);
  addMiningLamp(g, FORGE_DOOR_X + 14, GRADE + 42, D_WALL + 14, 8, rivetedIron, brassGuard);
  addMiningLamp(g, RAIL_X, GRADE + 48, C - 4, 6, rivetedIron, brassGuard);
  addMiningLamp(g, MID + 16, PLATE - 7, MIDZ, 16, rivetedIron, brassGuard);
  addMiningLamp(g, B - 32, PLATE - 7, MIDZ, 16, rivetedIron, brassGuard);

  // 10. 12 Miner Canvas Wind Curtains & Rail Safety Signal Flags strictly on solid stepped piers (`0.00` pin gap)
  const bannerSpecs = [
    // Front solid stepped piers (4)
    { axis: 'z', u: A + 6, yTop: PLATE - 10, coord: D_WALL + 3, outDir: 1, w: 6, h: 20, tint: 0xc29832, phase: 0.2 },
    { axis: 'z', u: RAIL_X + 22, yTop: PLATE - 10, coord: D_WALL + 3, outDir: 1, w: 6, h: 20, tint: 0xa63326, phase: 0.8 },
    { axis: 'z', u: FORGE_DOOR_X - 25, yTop: PLATE - 10, coord: D_WALL + 3, outDir: 1, w: 6, h: 18, tint: 0x7a7162, phase: 1.4 },
    { axis: 'z', u: B - 6, yTop: PLATE - 10, coord: D_WALL + 3, outDir: 1, w: 6, h: 20, tint: 0xc29832, phase: 2.0 },
    // Rear solid stepped piers (4)
    { axis: 'z', u: A + 6, yTop: PLATE - 10, coord: C - 3, outDir: -1, w: 6, h: 20, tint: 0xa63326, phase: 2.6 },
    { axis: 'z', u: RAIL_X + 22, yTop: PLATE - 10, coord: C - 3, outDir: -1, w: 6, h: 20, tint: 0xc29832, phase: 3.2 },
    { axis: 'z', u: MID + 6, yTop: PLATE - 10, coord: C - 3, outDir: -1, w: 6, h: 20, tint: 0x7a7162, phase: 3.8 },
    { axis: 'z', u: B - 6, yTop: PLATE - 10, coord: C - 3, outDir: -1, w: 6, h: 20, tint: 0x7a7162, phase: 4.4 },
    // Left solid stepped piers (2)
    { axis: 'x', u: MIDZ - 17, yTop: PLATE - 10, coord: A - 3, outDir: -1, w: 6, h: 20, tint: 0x7a7162, phase: 0.5 },
    { axis: 'x', u: MIDZ + 17, yTop: PLATE - 10, coord: A - 3, outDir: -1, w: 6, h: 20, tint: 0xc29832, phase: 1.9 },
    // Right solid corner stepped piers (2)
    { axis: 'x', u: C + 4, yTop: PLATE - 10, coord: B + 3, outDir: 1, w: 6, h: 20, tint: 0xc29832, phase: 3.1 },
    { axis: 'x', u: D_WALL - 4, yTop: PLATE - 10, coord: B + 3, outDir: 1, w: 6, h: 20, tint: 0x7a7162, phase: 4.5 },
  ];

  for (const b of bannerSpecs) {
    placeBannerMount(g, b, IRON_HEX, BRASS_GUARD);
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze([0, +w.rotY.toFixed(6), 0]),
        tint: 0xc5d2d8,
      }),
    ),
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((b) => {
      const barCoord = b.coord + b.outDir * 2;
      const rotY = b.axis === 'z'
        ? (b.outDir > 0 ? 0 : Math.PI)
        : (b.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      return Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? barCoord + 0.5 : b.u + 0.5),
          mapper.toY(b.yTop + 0.5 - b.h * 0.5),
          mapper.toZ(b.axis === 'z' ? barCoord + 0.5 : b.u + 0.5),
        ]),
        size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
        rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      });
    }),
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'labyrinth_enclave',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const effectiveCtx = { ...ctx, lodLevel };
  const yShift = -(GRADE * VS);
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    facilities,
    waterBasin: spec.waterBasin,
    groundOffsetY: 0,
  });

  // Strict single Ground Offset Y shift (guarded against bounds alias)
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  if (h.object3D && h.object3D.bounds !== shiftedBounds) {
    h.object3D.bounds = shiftedBounds;
  }

  // Attach 3 separable canonical-material kinetic submeshes with exact voxel offsets
  attachKineticChild(
    h,
    'rail_turntable_deck',
    buildTurntableSubGrid(IRON_HEX, STEEL_HEX, BRASS_GUARD),
    [RAIL_X - 9, GRADE + 1, D_WALL + 4],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    h,
    'hopper_chute_gate',
    buildHopperGateSubGrid(IRON_HEX, RUST_BRONZE, BRASS_GUARD),
    [RAIL_X - 5, GRADE + 26, MIDZ + 3],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    h,
    'forge_chimney_damper_cap',
    buildChimneyDamperSubGrid(IRON_HEX, RUST_BRONZE, BRASS_GUARD),
    [B - 4, STACK_TOP + 2, MIDZ - 5],
    occ,
    yShift,
    effectiveCtx,
  );

  h.entryId = entryId;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = kineticParts;
  h.facilities = facilities;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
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
