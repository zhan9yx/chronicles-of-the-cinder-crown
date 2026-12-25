/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc03_module.js
 * MC-03: Single-Stage Ship Lock Chamber and Gatehouse (Pilot Port Hydro Megacity Stage-1 Kit).
 *
 * Multi-part 0.0625m micro-voxel assembly (24m x 12m x 10m):
 *  - lock_chamber_west: 12m x 10m x 12m (192x160x192) at localOffset { x: -6, y: 0, z: 0 }
 *  - lock_chamber_east_gatehouse: 12m x 10m x 12m (192x160x192) at localOffset { x: +6, y: 0, z: 0 }
 *  - 4 kinetic timber-and-iron miter gate leaves (kp_lock_miter_gate_w_n/s, kp_lock_miter_gate_e_n/s)
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - Closed-shell dry lock chamber (closedShell: true, initialMass: 0, zero static water voxels).
 *  - Canonical semantic material keys only (stone, ashlar, timber, tile, iron, brass, emissive_rune).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, lockRoof, paint, strand, windowBay } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-03';
export const entryId = 'mc03_single_stage_ship_lock';

const VS = 0.0625; // 1 / 16 m
const HALF_W = 192; // 12.0 m
const FULL_H = 160; // 10.0 m
const FULL_D = 192; // 12.0 m

const CHAMBER_FLOOR_TOP_VOX = 7; // y = 0..7 => 0.5 m solid dry bed
const QUAY_DECK_TOP_VOX = 71;    // y = 0..71 => 4.5 m quay rim / spillRimY
const NORTH_QUAY_MAX_Z = 47;     // z = 0..47 => z_world in [-6.0, -3.0]
const SOUTH_QUAY_MIN_Z = 144;    // z = 144..191 => z_world in [+3.0, +6.0]

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_ship_lock_chamber',
      closedShell: true,
      initialMass: 0,
      capacityL: 576000,
      spillRimY: 4.5,
      chamberWidthM: 6.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        'west_miter_gate',
        'east_miter_gate',
        'side_culvert_in',
        'drain_valve',
      ]),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_lock_head_culvert',
      upstream: 'west_gorge_lower_basin',
      gate: 'sluice_valve',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_lock_miter_gate_w_n',
    node: 'kp_lock_miter_gate_w_n',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    rangeRad: 1.2566,
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: -10.5, y: 0.5, z: -2.875 }),
    description: 'West north timber-and-iron miter gate leaf swinging into north quay pocket.',
  }),
  Object.freeze({
    id: 'kp_lock_miter_gate_w_s',
    node: 'kp_lock_miter_gate_w_s',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    rangeRad: 1.2566,
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: -10.5, y: 0.5, z: 2.875 }),
    description: 'West south timber-and-iron miter gate leaf swinging into south quay pocket.',
  }),
  Object.freeze({
    id: 'kp_lock_miter_gate_e_n',
    node: 'kp_lock_miter_gate_e_n',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    rangeRad: 1.2566,
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: 10.5, y: 0.5, z: -2.875 }),
    description: 'East north timber-and-iron miter gate leaf swinging into north quay pocket.',
  }),
  Object.freeze({
    id: 'kp_lock_miter_gate_e_s',
    node: 'kp_lock_miter_gate_e_s',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    rangeRad: 1.2566,
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: 10.5, y: 0.5, z: 2.875 }),
    description: 'East south timber-and-iron miter gate leaf swinging into south quay pocket.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneId: 'Zone A',
  landmarkRef: 'L02',
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryChamber: true,
  hasStaticWaterVoxels: false,
  hydraulicPortBindings: Object.freeze({
    port_side_culvert_sluice: Object.freeze({
      containerId: 'fc_ship_lock_chamber',
      sourceId: 'fs_lock_head_culvert',
    }),
    port_drain_valve: Object.freeze({
      containerId: 'fc_ship_lock_chamber',
    }),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_miter_gate',
    part: 'kp_lock_miter_gate_w_n',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 4.5, z: -4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 4.5, z: -3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 4.5, z: -4.75 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_east_miter_gate',
    part: 'kp_lock_miter_gate_e_n',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 10.5, y: 4.5, z: -4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 10.5, y: 4.5, z: -3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 10.5, y: 4.5, z: -4.75 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_gatehouse_winch_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 4.5, z: -2.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 4.5, z: -3.3125 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 4.5, z: -2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_side_culvert_sluice',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 4.5, z: -4.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 4.5, z: -3.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 4.5, z: -5.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_drain_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 4.5, z: 4.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 4.5, z: 3.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 4.5, z: 5.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_west_miter_gate',
      kind: 'control',
      socket: 'sock_west_miter_gate',
      node: 'kp_lock_miter_gate_w_n',
      at: Object.freeze([-10.5, 4.5, -3.5]),
    }),
    Object.freeze({
      id: 'port_east_miter_gate',
      kind: 'control',
      socket: 'sock_east_miter_gate',
      node: 'kp_lock_miter_gate_e_n',
      at: Object.freeze([10.5, 4.5, -3.5]),
    }),
    Object.freeze({
      id: 'port_gatehouse_winch_door',
      kind: 'door',
      socket: 'sock_gatehouse_winch_door',
      at: Object.freeze([5.25, 4.5, -3.3125]),
    }),
    Object.freeze({
      id: 'port_side_culvert_sluice',
      kind: 'control',
      socket: 'sock_side_culvert_sluice',
      at: Object.freeze([-4.0, 4.5, -3.75]),
    }),
    Object.freeze({
      id: 'port_drain_valve',
      kind: 'control',
      socket: 'sock_drain_valve',
      at: Object.freeze([4.0, 4.5, 3.75]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 24.0,
  depthM: 12.0,
  storeyHeightsM: Object.freeze([4.5, 2.3125, 3.1875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harbor_quay_apron',
      planeCoordM: 6.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'quay_bastion_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'harbor_quay_apron',
      planeCoordM: -6.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'quay_bastion_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'canal_lock_channel',
      planeCoordM: -12.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 12.0,
      flushFace: true,
      cornerType: 'canal_miter_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'canal_lock_channel',
      planeCoordM: 12.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 12.0,
      flushFace: true,
      cornerType: 'canal_miter_join',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_west_miter_gate',
      portId: 'port_west_miter_gate',
      role: 'west_lock_miter_control',
      at: Object.freeze([-10.5, 4.5, -3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 6.0,
      clearHeightM: 4.0,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_east_miter_gate',
      portId: 'port_east_miter_gate',
      role: 'east_lock_miter_control',
      at: Object.freeze([10.5, 4.5, -3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 6.0,
      clearHeightM: 4.0,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_gatehouse_winch_door',
      portId: 'port_gatehouse_winch_door',
      role: 'gatehouse_winch_hall_arch',
      at: Object.freeze([5.25, 4.5, -3.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: 4.5,
    }),
    Object.freeze({
      socketId: 'sock_side_culvert_sluice',
      portId: 'port_side_culvert_sluice',
      role: 'north_culvert_sluice_valve',
      at: Object.freeze([-4.0, 4.5, -3.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.25,
      clearHeightM: 2.2,
      thresholdY: 4.5,
    }),
    Object.freeze({
      socketId: 'sock_drain_valve',
      portId: 'port_drain_valve',
      role: 'south_culvert_drain_valve',
      at: Object.freeze([4.0, 4.5, 3.75]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.25,
      clearHeightM: 2.2,
      thresholdY: 4.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc03_dry_lock_bed',
      minX: -12.0,
      maxX: 12.0,
      minZ: -6.0,
      maxZ: 6.0,
      baseY: 0.0,
      topY: 0.5,
      profile: 'closed_shell_hydraulic_lock_bed',
    }),
    Object.freeze({
      id: 'plinth_mc03_north_quay_wall',
      minX: -12.0,
      maxX: 12.0,
      minZ: -6.0,
      maxZ: -3.0,
      baseY: 0.0,
      topY: 4.5,
      profile: 'buttressed_harbor_quay_wall',
    }),
    Object.freeze({
      id: 'plinth_mc03_south_quay_wall',
      minX: -12.0,
      maxX: 12.0,
      minZ: 3.0,
      maxZ: 6.0,
      baseY: 0.0,
      topY: 4.5,
      profile: 'buttressed_harbor_quay_wall',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tidal_harbor_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'quay_retaining_masonry',
      coordMode: 'wall_uv',
      facadeKitId: 'ext_retaining_cyclopean_buttress_stone',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([1.5, 4.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'gatehouse_ashlar_ground',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([4.5, 6.8125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'gatehouse_half_timber_upper',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([6.8125, 8.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'gatehouse_coastal_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([8.875, 10.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc03_lantern_sw', kind: 'harbor_lantern', at: Object.freeze([-11.125, 6.625, 4.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_mc03_lantern_nw', kind: 'harbor_lantern', at: Object.freeze([-11.125, 6.625, -4.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_mc03_lantern_se', kind: 'harbor_lantern', at: Object.freeze([11.125, 6.625, 4.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_mc03_gatehouse_signal', kind: 'wall_lantern', at: Object.freeze([1.5, 7.375, -3.5]), normal: Object.freeze([-1, 0, 0]), clearanceM: 2.875 }),
    Object.freeze({ id: 'fix_mc03_winch_hoist_beam', kind: 'hoist_beam', at: Object.freeze([5.25, 7.0, -3.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '单级船闸室与闸门房',
  nameEn: 'Single-Stage Ship Lock Chamber and Gatehouse',
  tierRange: Object.freeze(['Tier 0']),
  zoneId: 'Zone A',
  landmarkRef: 'L02',
  nominalSizeM: Object.freeze([24, 12, 10]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryChamber: true,
  hasBakedWaterVoxels: false,
  chamberMetricsM: Object.freeze({
    lengthX: 24.0,
    totalWidthZ: 12.0,
    clearChamberWidthZ: 6.0,
    quayWallWidthZ: 3.0,
    chamberFloorY: 0.5,
    quayDeckY: 4.5,
    gatehousePeakY: 10.0,
  }),
  subParts: Object.freeze([
    Object.freeze({
      name: 'lock_chamber_west',
      gridDims: Object.freeze([HALF_W, FULL_H, FULL_D]),
      localOffset: Object.freeze({ x: -6, y: 0, z: 0 }),
    }),
    Object.freeze({
      name: 'lock_chamber_east_gatehouse',
      gridDims: Object.freeze([HALF_W, FULL_H, FULL_D]),
      localOffset: Object.freeze({ x: 6, y: 0, z: 0 }),
    }),
  ]),
  semanticMaterials: Object.freeze({
    stone: 'Harbor granite lock-chamber bed, quay wall core, tidal algae plinth, and hydraulic backing masonry',
    ashlar: 'Dressed limestone coping, culvert arch rings, stepped piers, stairs, quoins, and gatehouse ground story',
    plaster: 'Warm lime plaster infill panels on the half-timbered upper lockmaster watch-room story',
    timber: 'Heavy oak miter gate planking, rubbing fenders, gatehouse half-timber frame, window mullions, and balcony',
    tile: 'Weathered coastal slate roof tiles on 32-degree pitched gatehouse roof',
    iron: 'Forged iron miter gate straps, pintles, mooring bollards, culvert trash racks, ladders, and winch drums',
    brass: 'Lockmaster reduction gears, sluice valve wheels, tide-gauge markers, and ridge finial',
    emissive_rune: 'Warm amber lockmaster beacon lanterns and recessed gatehouse watch-room windows',
  }),
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'single_stage_ship_lock',
  name: '单级船闸室与闸门房',
  nameEn: 'Single-Stage Ship Lock Chamber and Gatehouse',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone A',
  landmarkRef: 'L02',
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -12.0, y: 0.0, z: -6.0 }),
    max: Object.freeze({ x: 12.0, y: 10.0, z: 6.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: true,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
  moduleMeta,
});

function createPalette() {
  return {
    stone: paint('ashlar', 0x6b727a, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.08 }),
    stoneZY: paint('ashlar', 0x6b727a, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.08 }),
    stoneBedXZ: paint('ashlar', 0x555c64, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.075 }),
    darkStone: paint('ashlar', 0x4b525a, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 }),
    darkStoneZY: paint('ashlar', 0x4b525a, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.08 }),
    algaeTide: paint('ashlar', 0x42524a, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.09 }),
    algaeTideZY: paint('ashlar', 0x42524a, { plane: 'zy', courseH: 5, blockW: 14, variance: 0.09 }),
    mineralLine: paint('ashlar', 0x9aa09a, { plane: 'xy', courseH: 4, blockW: 14, variance: 0.065 }),
    ashlar: paint('ashlar', 0x9c9589, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.075 }),
    ashlarZY: paint('ashlar', 0x9c9589, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.075 }),
    ashlarDeckXZ: paint('ashlar', 0x9e978b, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.07 }),
    trimAshlar: paint('ashlar', 0xb8b0a1, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.065 }),
    trimAshlarZY: paint('ashlar', 0xb8b0a1, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.065 }),
    trimDeckXZ: paint('ashlar', 0xbab2a3, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.06 }),
    jointAshlar: paint('ashlar', 0x615d56, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.06 }),
    plasterWarm: paint('plaster', 0xd6cbb6, { plane: 'xy', variance: 0.065 }),
    plasterWarmZY: paint('plaster', 0xd6cbb6, { plane: 'zy', variance: 0.065 }),
    timber: paint('timber', 0x6c482c, { plane: 'xy', variance: 0.065 }),
    timberZY: paint('timber', 0x6c482c, { plane: 'zy', variance: 0.065 }),
    darkTimber: paint('timber', 0x4a301d, { plane: 'xy', variance: 0.065 }),
    darkTimberZY: paint('timber', 0x4a301d, { plane: 'zy', variance: 0.065 }),
    shutterTimber: paint('timber', 0x374840, { plane: 'xy', variance: 0.06 }),
    ropeHemp: paint('timber', 0x9d8358, { plane: 'xz', variance: 0.075 }),
    tile: paint('tile', 0x415061, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 }),
    ridgeTile: paint('tile', 0x313e4c, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.06 }),
    iron: paint('metal', 0x343a41, { variance: 0.055 }),
    ironMid: paint('metal', 0x4b535d, { variance: 0.055 }),
    brass: paint('metal', 0xc69c47, { variance: 0.06 }),
    emissive: 0xffcf78,
    emissiveCore: 0xffe5a0,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
}

function semanticWallFrame(g, face, plane, defaultMatKey = 'ashlar') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) =>
    raw(u0, v0, d0, u1, v1, d1, color, key ?? defaultMatKey);
}

function createWindowProxy(grid) {
  return {
    clearBox(x0, y0, z0, x1, y1, z1) {
      grid.clearBox(x0, y0, z0, x1, y1, z1);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey) {
      const canonical = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(x0, y0, z0, x1, y1, z1, color, canonical);
    },
  };
}

function createRoofProxy(grid, coverColor, wallMatKey) {
  const roofSeams = [];
  return {
    box(x0, y0, z0, x1, y1, z1, color) {
      const matKey = color === coverColor ? 'tile' : wallMatKey;
      grid.box(x0, y0, z0, x1, y1, z1, color, matKey);
    },
    get roofSeams() {
      return roofSeams;
    },
    set roofSeams(v) {
      roofSeams.length = 0;
      if (Array.isArray(v)) roofSeams.push(...v);
    },
  };
}

function paintCoiledRope(g, cx, yBase, cz, pal) {
  for (let dy = 0; dy < 3; dy += 1) {
    const r = 4.2 - dy * 0.45;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= r - 1.5 && d <= r + 0.5) {
          g.set(cx + dx, yBase + dy, cz + dz, pal.ropeHemp, 'timber');
        }
      }
    }
  }
}

function stampMooringRing(g, cx, cy, zFace, outwardSign, pal) {
  g.box(cx - 2, cy - 2, zFace, cx + 2, cy + 2, zFace, pal.iron, 'iron');
  g.box(cx - 1, cy - 1, zFace + outwardSign, cx + 1, cy + 1, zFace + outwardSign, pal.brass, 'brass');
  g.box(cx - 2, cy - 4, zFace + outwardSign, cx + 2, cy - 3, zFace + outwardSign, pal.ironMid, 'iron');
  g.box(cx - 2, cy - 3, zFace + outwardSign, cx - 2, cy - 1, zFace + outwardSign, pal.ironMid, 'iron');
  g.box(cx + 2, cy - 3, zFace + outwardSign, cx + 2, cy - 1, zFace + outwardSign, pal.ironMid, 'iron');
}

function remapMaterialKey(g, fromKey, toKey) {
  const fromId = g._matIndexByKey.get(fromKey);
  if (!fromId) return;
  const toId = g._resolveMatId(toKey);
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v !== 0 && ((v >>> 24) & 0xff) === fromId) {
      cells[i] = (((toId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  if (fromKey !== toKey && !SEMANTIC_MATERIAL_KEYS.includes(fromKey)) {
    g._matIndexByKey.delete(fromKey);
    const idx = g.materialKeys.indexOf(fromKey);
    if (idx >= 0) g.materialKeys.splice(idx, 1);
  }
}

function retagRegionMaterial(g, x0, y0, z0, x1, y1, z1, fromKey, toKey) {
  const fromId = g._resolveMatId(fromKey);
  const toId = g._resolveMatId(toKey);
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = ax; x <= bx; x += 1) {
        const v = g.cells[row + x];
        if (v !== 0 && ((v >>> 24) & 0xff) === fromId) {
          g.cells[row + x] = (((toId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
        }
      }
    }
  }
}

function stampBollard(g, cx, cz, pal) {
  // Dressed stone plinth + cast-iron mushroom mooring bollard
  g.box(cx - 4, QUAY_DECK_TOP_VOX + 1, cz - 4, cx + 4, QUAY_DECK_TOP_VOX + 2, cz + 4, pal.trimAshlar, 'ashlar');
  g.box(cx - 2, QUAY_DECK_TOP_VOX + 3, cz - 2, cx + 2, QUAY_DECK_TOP_VOX + 9, cz + 2, pal.iron, 'iron');
  g.box(cx - 3, QUAY_DECK_TOP_VOX + 8, cz - 3, cx + 3, QUAY_DECK_TOP_VOX + 10, cz + 3, pal.iron, 'iron');
  g.box(cx - 1, QUAY_DECK_TOP_VOX + 11, cz - 1, cx + 1, QUAY_DECK_TOP_VOX + 11, cz + 1, pal.brass, 'brass');
}

function stampSluiceWheelPedestal(g, cx, cz, pal) {
  // Quay-side hydraulic culvert valve stem & brass handwheel
  g.box(cx - 3, QUAY_DECK_TOP_VOX + 1, cz - 3, cx + 3, QUAY_DECK_TOP_VOX + 8, cz + 3, pal.ashlar, 'ashlar');
  g.box(cx - 1, QUAY_DECK_TOP_VOX + 9, cz - 1, cx + 1, QUAY_DECK_TOP_VOX + 15, cz + 1, pal.iron, 'iron');
  // Brass handwheel ring at top
  g.box(cx - 4, QUAY_DECK_TOP_VOX + 15, cz - 4, cx + 4, QUAY_DECK_TOP_VOX + 16, cz + 4, pal.brass, 'brass');
  g.clearBox(cx - 2, QUAY_DECK_TOP_VOX + 15, cz - 2, cx + 2, QUAY_DECK_TOP_VOX + 16, cz + 2);
  g.box(cx - 3, QUAY_DECK_TOP_VOX + 15, cz, cx + 3, QUAY_DECK_TOP_VOX + 16, cz, pal.brass, 'brass');
  g.box(cx, QUAY_DECK_TOP_VOX + 15, cz - 3, cx, QUAY_DECK_TOP_VOX + 16, cz + 3, pal.brass, 'brass');
}

function stampLanternPost(g, cx, cz, baseY, heightVox, pal) {
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 5, cz + 3, pal.trimAshlar, 'ashlar');
  g.box(cx - 1, baseY + 6, cz - 1, cx + 1, baseY + heightVox, cz + 1, pal.iron, 'iron');
  const topY = baseY + heightVox;
  g.box(cx - 3, topY + 1, cz - 3, cx + 3, topY + 2, cz + 3, pal.iron, 'iron');
  g.box(cx - 2, topY + 3, cz - 2, cx + 2, topY + 8, cz + 2, pal.emissive, 'emissive_rune');
  // Corner iron mullions around lantern
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, topY + 3, cz + dz, cx + dx, topY + 8, cz + dz, pal.iron, 'iron');
    }
  }
  g.box(cx - 3, topY + 9, cz - 3, cx + 3, topY + 10, cz + 3, pal.iron, 'iron');
  g.box(cx - 1, topY + 11, cz - 1, cx + 1, topY + 12, cz + 1, pal.brass, 'brass');
}

function stampChamberLadder(g, cx, zWall, inwardSign, pal) {
  // Shallow recessed wall chase with iron rungs from chamber floor to quay rim
  const zBack = zWall - inwardSign * 2;
  g.clearBox(cx - 4, CHAMBER_FLOOR_TOP_VOX + 2, Math.min(zWall, zBack), cx + 4, QUAY_DECK_TOP_VOX, Math.max(zWall, zBack));
  const zRail = zWall - inwardSign;
  g.box(cx - 3, CHAMBER_FLOOR_TOP_VOX + 3, zRail, cx - 3, QUAY_DECK_TOP_VOX + 2, zRail, pal.iron, 'iron');
  g.box(cx + 3, CHAMBER_FLOOR_TOP_VOX + 3, zRail, cx + 3, QUAY_DECK_TOP_VOX + 2, zRail, pal.iron, 'iron');
  for (let y = CHAMBER_FLOOR_TOP_VOX + 5; y <= QUAY_DECK_TOP_VOX - 1; y += 5) {
    g.box(cx - 3, y, zRail, cx + 3, y, zRail, pal.iron, 'iron');
  }
}

function stampTideGauge(g, cx, zWall, inwardSign, pal) {
  const zFace = zWall + inwardSign;
  g.box(cx - 2, CHAMBER_FLOOR_TOP_VOX + 2, zWall, cx + 2, QUAY_DECK_TOP_VOX - 2, zWall, pal.darkTimber, 'timber');
  for (let m = 1; m <= 3; m += 1) {
    const yTick = CHAMBER_FLOOR_TOP_VOX + m * 16;
    g.box(cx - 2, yTick, zWall, cx + 2, yTick + 1, zFace, pal.brass, 'brass');
  }
}

function stampCulvertNiche(g, face, planeZ, centerX, pal) {
  // Carve recessed culvert sluice opening strictly within the 48-voxel quay wall (leaving >30 voxels solid backing)
  const inward = face === 'front' ? 1 : -1;
  const recessDepth = 12;
  const radius = 10;
  const springY = 28;
  const z0 = inward > 0 ? planeZ - recessDepth : planeZ - 5;
  const z1 = inward > 0 ? planeZ + 5 : planeZ + recessDepth;

  // Clear lower rectangular culvert opening
  g.clearBox(centerX - radius, CHAMBER_FLOOR_TOP_VOX + 2, z0, centerX + radius, springY, z1);
  // Clear semicircular arch opening
  for (let dx = -radius; dx <= radius; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, radius * radius - dx * dx)));
    if (h > 0) {
      g.clearBox(centerX + dx, springY, z0, centerX + dx, springY + h, z1);
    }
  }

  // Dressed ashlar stepped piers flanking the culvert opening
  const stamp = semanticWallFrame(g, face, planeZ, 'ashlar');
  steppedPier(stamp, {
    center: centerX - radius - 3,
    base: CHAMBER_FLOOR_TOP_VOX + 1,
    spring: springY,
    half: 3,
    stone: pal.ashlar,
    trim: pal.trimAshlar,
  });
  steppedPier(stamp, {
    center: centerX + radius + 3,
    base: CHAMBER_FLOOR_TOP_VOX + 1,
    spring: springY,
    half: 3,
    stone: pal.ashlar,
    trim: pal.trimAshlar,
  });

  // Arched voussoir ring with proud keystone
  archRing(stamp, {
    center: centerX,
    spring: springY,
    radius,
    thickness: 4,
    depth: 6,
    stone: pal.ashlar,
    joint: pal.jointAshlar,
    key: pal.trimAshlar,
  });

  // Forged-iron trash rack vertical bars recessed inside the culvert niche
  const zBar = planeZ - inward * 5;
  for (let bx = centerX - radius + 3; bx <= centerX + radius - 3; bx += 4) {
    const hMax = springY + Math.floor(Math.sqrt(Math.max(0, radius * radius - (bx - centerX) ** 2))) - 1;
    g.box(bx, CHAMBER_FLOOR_TOP_VOX + 2, zBar, bx, hMax, zBar, pal.iron, 'iron');
  }
  // Horizontal iron tie-bars and brass sluice gate lift rod
  g.box(centerX - radius + 1, 16, zBar, centerX + radius - 1, 17, zBar, pal.iron, 'iron');
  g.box(centerX - radius + 1, 26, zBar, centerX + radius - 1, 27, zBar, pal.ironMid, 'iron');
  g.box(centerX, 16, zBar - inward * 2, centerX, springY + radius - 2, zBar - inward * 2, pal.brass, 'brass');
}

function buildBaseLockHalf(g, pal, isWest) {
  const xOffWorld = isWest ? 0 : HALF_W;

  // 1. Solid continuous dry lock chamber floor (y = 0..7 => 0.5 m) with orthogonal XZ paving
  g.box(0, 0, 0, HALF_W - 1, CHAMBER_FLOOR_TOP_VOX - 1, FULL_D - 1, 0x525860, 'stone');
  g.box(0, CHAMBER_FLOOR_TOP_VOX, 0, HALF_W - 1, CHAMBER_FLOOR_TOP_VOX, FULL_D - 1, pal.stoneBedXZ, 'stone');

  // Dressed ashlar center drainage gutter curb, recessed iron floor grates & transverse ribs
  g.box(0, CHAMBER_FLOOR_TOP_VOX, 92, HALF_W - 1, CHAMBER_FLOOR_TOP_VOX, 99, pal.ashlarDeckXZ, 'ashlar');
  g.clearBox(0, CHAMBER_FLOOR_TOP_VOX, 95, HALF_W - 1, CHAMBER_FLOOR_TOP_VOX, 96);
  for (let gx = 4; gx < HALF_W - 2; gx += 6) {
    g.box(gx, CHAMBER_FLOOR_TOP_VOX, 95, gx + 1, CHAMBER_FLOOR_TOP_VOX, 96, pal.iron, 'iron');
  }
  for (let x = 16; x < HALF_W; x += 32) {
    g.box(x, CHAMBER_FLOOR_TOP_VOX, NORTH_QUAY_MAX_Z + 1, x + 2, CHAMBER_FLOOR_TOP_VOX, SOUTH_QUAY_MIN_Z - 1, pal.trimDeckXZ, 'ashlar');
  }

  // 2. Solid north & south masonry quay walls (inset 6 vox on outer faces so half=4 piers project 4..6 vox!)
  // Full-width battered granite base plinth reaching exact z = 0 and z = 191 (y = 0..15)
  g.box(0, CHAMBER_FLOOR_TOP_VOX + 1, 0, HALF_W - 1, 15, NORTH_QUAY_MAX_Z, pal.darkStone, 'stone');
  g.box(0, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z, HALF_W - 1, 15, FULL_D - 1, pal.darkStone, 'stone');
  // Stepped mid-plinth batter (y = 16..22)
  g.box(0, 16, 3, HALF_W - 1, 22, NORTH_QUAY_MAX_Z, pal.darkStone, 'stone');
  g.box(0, 16, SOUTH_QUAY_MIN_Z, HALF_W - 1, 22, FULL_D - 4, pal.darkStone, 'stone');
  // Main quay wall masonry shaft (z = 6..47 and z = 144..185, 42 vox = 2.625m watertight closed shell!)
  g.box(0, 23, 6, HALF_W - 1, 66, NORTH_QUAY_MAX_Z, pal.stone, 'stone');
  g.box(0, 23, SOUTH_QUAY_MIN_Z, HALF_W - 1, 66, FULL_D - 7, pal.stone, 'stone');

  // Orthogonal ZY end faces at west/east lock entrances (x = 0..2 and x = HALF_W - 3..HALF_W - 1)
  const endX0 = isWest ? 0 : HALF_W - 3;
  const endX1 = isWest ? 2 : HALF_W - 1;
  g.box(endX0, CHAMBER_FLOOR_TOP_VOX + 1, 0, endX1, 15, NORTH_QUAY_MAX_Z, pal.darkStoneZY, 'stone');
  g.box(endX0, 16, 3, endX1, 22, NORTH_QUAY_MAX_Z, pal.darkStoneZY, 'stone');
  g.box(endX0, 23, 6, endX1, 66, NORTH_QUAY_MAX_Z, pal.stoneZY, 'stone');
  g.box(endX0, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z, endX1, 15, FULL_D - 1, pal.darkStoneZY, 'stone');
  g.box(endX0, 16, SOUTH_QUAY_MIN_Z, endX1, 22, FULL_D - 4, pal.darkStoneZY, 'stone');
  g.box(endX0, 23, SOUTH_QUAY_MIN_Z, endX1, 66, FULL_D - 7, pal.stoneZY, 'stone');

  // Molded dressed ashlar stringcourses & cantilevered quay cornice returning to full z = 0 / 191
  g.box(0, 38, 5, HALF_W - 1, 40, 6, pal.trimAshlar, 'ashlar');
  g.box(0, 38, FULL_D - 7, HALF_W - 1, 40, FULL_D - 6, pal.trimAshlar, 'ashlar');
  g.box(0, 67, 3, HALF_W - 1, 68, NORTH_QUAY_MAX_Z, pal.ashlar, 'ashlar');
  g.box(0, 67, SOUTH_QUAY_MIN_Z, HALF_W - 1, 68, FULL_D - 4, pal.ashlar, 'ashlar');
  // Corbel brackets along outer harbor eaves (y = 63..66)
  for (let cx = 6; cx < HALF_W - 4; cx += 12) {
    g.box(cx, 63, 3, cx + 3, 66, 5, pal.trimAshlar, 'ashlar');
    g.box(cx, 63, FULL_D - 6, cx + 3, 66, FULL_D - 4, pal.trimAshlar, 'ashlar');
  }
  // Orthogonal XZ quay deck flagstones + proud beveled coping along chamber rim & harbor edge
  g.box(0, 69, 0, HALF_W - 1, QUAY_DECK_TOP_VOX, NORTH_QUAY_MAX_Z, pal.ashlarDeckXZ, 'ashlar');
  g.box(0, 70, NORTH_QUAY_MAX_Z - 3, HALF_W - 1, QUAY_DECK_TOP_VOX, NORTH_QUAY_MAX_Z, pal.trimDeckXZ, 'ashlar');
  g.box(0, 70, 0, HALF_W - 1, QUAY_DECK_TOP_VOX, 2, pal.trimDeckXZ, 'ashlar');

  g.box(0, 69, SOUTH_QUAY_MIN_Z, HALF_W - 1, QUAY_DECK_TOP_VOX, FULL_D - 1, pal.ashlarDeckXZ, 'ashlar');
  g.box(0, 70, SOUTH_QUAY_MIN_Z, HALF_W - 1, QUAY_DECK_TOP_VOX, SOUTH_QUAY_MIN_Z + 3, pal.trimDeckXZ, 'ashlar');
  g.box(0, 70, FULL_D - 3, HALF_W - 1, QUAY_DECK_TOP_VOX, FULL_D - 1, pal.trimDeckXZ, 'ashlar');

  // Undulating tidal algae/damp weathering along outer harbor faces & dry interior lock chamber
  // (Strictly dry stone coloration — zero static water voxels!)
  for (let x = 0; x < HALF_W; x += 2) {
    const wx = x + xOffWorld;
    const wave = Math.round(Math.sin(wx * 0.14) * 2.2 + Math.cos(wx * 0.31) * 1.1);
    const tideTop = 18 + wave;
    const dampTop = 26 + wave;
    const mineralY = 56 + Math.round(Math.sin(wx * 0.19) * 1.4);
    const xEnd = Math.min(HALF_W - 1, x + 1);
    // Exterior tidal algae splash band
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, 0, xEnd, Math.min(15, tideTop), 1, pal.algaeTide, 'stone');
    g.box(x, 16, 3, xEnd, Math.min(22, dampTop - 4), 3, pal.algaeTide, 'stone');
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, FULL_D - 2, xEnd, Math.min(15, tideTop), FULL_D - 1, pal.algaeTide, 'stone');
    g.box(x, 16, FULL_D - 4, xEnd, Math.min(22, dampTop - 4), FULL_D - 4, pal.algaeTide, 'stone');
    // Interior lock chamber lower damp band + pale mineral high-water mark
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, NORTH_QUAY_MAX_Z - 1, xEnd, dampTop, NORTH_QUAY_MAX_Z, pal.darkStone, 'stone');
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z, xEnd, dampTop, SOUTH_QUAY_MIN_Z + 1, pal.darkStone, 'stone');
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, NORTH_QUAY_MAX_Z, xEnd, Math.min(18, tideTop), NORTH_QUAY_MAX_Z, pal.algaeTide, 'stone');
    g.box(x, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z, xEnd, Math.min(18, tideTop), SOUTH_QUAY_MIN_Z, pal.algaeTide, 'stone');
    g.box(x, mineralY, NORTH_QUAY_MAX_Z, xEnd, mineralY + 2, NORTH_QUAY_MAX_Z, pal.mineralLine, 'stone');
    g.box(x, mineralY, SOUTH_QUAY_MIN_Z, xEnd, mineralY + 2, SOUTH_QUAY_MIN_Z, pal.mineralLine, 'stone');
  }

  // Horizontal timber rubbing strakes bolted along upper lock chamber interior walls
  for (const ry of [44, 61]) {
    g.box(0, ry, NORTH_QUAY_MAX_Z - 1, HALF_W - 1, ry + 2, NORTH_QUAY_MAX_Z, pal.darkTimber, 'timber');
    g.box(0, ry, SOUTH_QUAY_MIN_Z, HALF_W - 1, ry + 2, SOUTH_QUAY_MIN_Z + 1, pal.darkTimber, 'timber');
    for (let bx = 12; bx < HALF_W; bx += 24) {
      g.box(bx, ry, NORTH_QUAY_MAX_Z, bx + 1, ry + 2, NORTH_QUAY_MAX_Z, pal.iron, 'iron');
      g.box(bx, ry, SOUTH_QUAY_MIN_Z, bx + 1, ry + 2, SOUTH_QUAY_MIN_Z, pal.iron, 'iron');
    }
  }

  // Outer harbor-side proud stepped buttress piers & recessed blind relieving arches!
  // steppedPier(half=4) projects d_max = half + 2 = 6 vox -> plane 6 reaches z = 0, plane 185 reaches z = 191!
  const outerNorth = semanticWallFrame(g, 'rear', 6, 'ashlar');
  const outerSouth = semanticWallFrame(g, 'front', FULL_D - 7, 'ashlar');
  for (const px of [16, 68, 124, 176]) {
    steppedPier(outerNorth, {
      center: px,
      base: 8,
      spring: 66,
      half: 4,
      stone: pal.ashlar,
      trim: pal.trimAshlar,
    });
    steppedPier(outerSouth, {
      center: px,
      base: 8,
      spring: 66,
      half: 4,
      stone: pal.ashlar,
      trim: pal.trimAshlar,
    });
    // Heavy oak harbor rubbing fender bolted next to each outer pier
    if (px === 68 || px === 124) {
      g.box(px - 8, 8, 3, px - 6, 65, 5, pal.darkTimber, 'timber');
      g.box(px - 8, 8, FULL_D - 6, px - 6, 65, FULL_D - 4, pal.darkTimber, 'timber');
      for (const iy of [24, 48]) {
        g.box(px - 8, iy, 3, px - 6, iy + 1, 5, pal.iron, 'iron');
        g.box(px - 8, iy, FULL_D - 6, px - 6, iy + 1, FULL_D - 4, pal.iron, 'iron');
      }
    }
  }
  for (const ax of [42, 96, 150]) {
    // 3-voxel-deep blind relieving arch recess (leaving >38 vox solid wall!)
    g.clearBox(ax - 12, 24, 6, ax + 12, 48, 8);
    g.clearBox(ax - 12, 24, FULL_D - 9, ax + 12, 48, FULL_D - 7);
    archRing(outerNorth, {
      center: ax,
      spring: 44,
      radius: 12,
      thickness: 3,
      depth: 4,
      stone: pal.ashlar,
      joint: pal.jointAshlar,
      key: pal.trimAshlar,
    });
    archRing(outerSouth, {
      center: ax,
      spring: 44,
      radius: 12,
      thickness: 3,
      depth: 4,
      stone: pal.ashlar,
      joint: pal.jointAshlar,
      key: pal.trimAshlar,
    });
    // Recessed iron scupper grate + forged harbor mooring ring
    g.box(ax - 2, 25, 8, ax + 2, 29, 9, pal.iron, 'iron');
    g.box(ax - 2, 25, FULL_D - 10, ax + 2, 29, FULL_D - 9, pal.iron, 'iron');
    stampMooringRing(g, ax, 36, 9, -1, pal);
    stampMooringRing(g, ax, 36, FULL_D - 10, 1, pal);
  }

  // 3. Miter gate pockets & raised ashlar miter floor sill
  const gateX = isWest ? 24 : 168;
  const pocketX0 = isWest ? gateX : gateX - 50;
  const pocketX1 = isWest ? gateX + 50 : gateX;
  // Carve 6-voxel-deep gate leaf pockets into chamber walls (leaving >36 voxels solid backing)
  g.clearBox(pocketX0, CHAMBER_FLOOR_TOP_VOX + 1, NORTH_QUAY_MAX_Z - 5, pocketX1, QUAY_DECK_TOP_VOX, NORTH_QUAY_MAX_Z);
  g.clearBox(pocketX0, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z, pocketX1, QUAY_DECK_TOP_VOX, SOUTH_QUAY_MIN_Z + 5);

  // Dressed ashlar quoin stones framing the miter gate hinge posts
  g.box(gateX - 4, CHAMBER_FLOOR_TOP_VOX + 1, NORTH_QUAY_MAX_Z - 7, gateX + 4, QUAY_DECK_TOP_VOX, NORTH_QUAY_MAX_Z - 6, pal.trimAshlar, 'ashlar');
  g.box(gateX - 4, CHAMBER_FLOOR_TOP_VOX + 1, SOUTH_QUAY_MIN_Z + 6, gateX + 4, QUAY_DECK_TOP_VOX, SOUTH_QUAY_MIN_Z + 7, pal.trimAshlar, 'ashlar');

  // Iron top hinge anchor straps embedded into quay deck at gate pivot
  g.box(gateX - 3, QUAY_DECK_TOP_VOX, NORTH_QUAY_MAX_Z - 10, gateX + 3, QUAY_DECK_TOP_VOX + 1, NORTH_QUAY_MAX_Z - 3, pal.iron, 'iron');
  g.box(gateX - 3, QUAY_DECK_TOP_VOX, SOUTH_QUAY_MIN_Z + 3, gateX + 3, QUAY_DECK_TOP_VOX + 1, SOUTH_QUAY_MIN_Z + 10, pal.iron, 'iron');

  // Raised ashlar miter sill on chamber floor
  g.box(gateX - 3, CHAMBER_FLOOR_TOP_VOX + 1, NORTH_QUAY_MAX_Z + 1, gateX + 3, CHAMBER_FLOOR_TOP_VOX + 2, SOUTH_QUAY_MIN_Z - 1, pal.trimDeckXZ, 'ashlar');

  // 4. Recessed arched culvert sluice niches with stepped piers & iron trash racks
  const culvertX = isWest ? 128 : 64;
  stampCulvertNiche(g, 'front', NORTH_QUAY_MAX_Z - 5, culvertX, pal);
  stampCulvertNiche(g, 'rear', SOUTH_QUAY_MIN_Z + 5, culvertX, pal);

  // Quay-side sluice valve wheels directly above culvert niches
  stampSluiceWheelPedestal(g, culvertX, NORTH_QUAY_MAX_Z - 12, pal);
  stampSluiceWheelPedestal(g, culvertX, SOUTH_QUAY_MIN_Z + 12, pal);

  // 5. Safety iron ladders & tide gauge boards inside dry chamber
  const ladderX = isWest ? 168 : 24;
  stampChamberLadder(g, ladderX, NORTH_QUAY_MAX_Z, 1, pal);
  stampChamberLadder(g, ladderX, SOUTH_QUAY_MIN_Z, -1, pal);
  stampTideGauge(g, isWest ? 92 : 100, NORTH_QUAY_MAX_Z, 1, pal);
  stampTideGauge(g, isWest ? 92 : 100, SOUTH_QUAY_MIN_Z, -1, pal);

  // 6. Cast-iron mooring bollards & coiled hemp ropes along both quays
  const bollardXs = isWest ? [16, 84, 152] : [40, 108, 176];
  for (const bx of bollardXs) {
    if (isWest || bx < 26 || bx > 144) {
      stampBollard(g, bx, NORTH_QUAY_MAX_Z - 8, pal);
    }
    stampBollard(g, bx, SOUTH_QUAY_MIN_Z + 8, pal);
  }
  if (isWest) {
    paintCoiledRope(g, 96, QUAY_DECK_TOP_VOX + 1, SOUTH_QUAY_MIN_Z + 12, pal);
    paintCoiledRope(g, 96, QUAY_DECK_TOP_VOX + 1, NORTH_QUAY_MAX_Z - 12, pal);
  } else {
    paintCoiledRope(g, 120, QUAY_DECK_TOP_VOX + 1, SOUTH_QUAY_MIN_Z + 12, pal);
  }
}

function stampPierParapetRun(g, x0, x1, zWall, pal) {
  // Low dressed stone parapet with drainage weep-slots, proud stone piers & brass finials
  g.box(x0, QUAY_DECK_TOP_VOX + 1, zWall, x1, QUAY_DECK_TOP_VOX + 9, zWall + 4, pal.ashlar, 'ashlar');
  g.box(x0, QUAY_DECK_TOP_VOX + 10, zWall - 1, x1, QUAY_DECK_TOP_VOX + 11, zWall + 5, pal.trimDeckXZ, 'ashlar');
  for (let px = x0 + 12; px <= x1 - 12; px += 32) {
    g.box(px - 3, QUAY_DECK_TOP_VOX + 1, zWall - 1, px + 3, QUAY_DECK_TOP_VOX + 13, zWall + 5, pal.trimAshlar, 'ashlar');
    g.box(px - 2, QUAY_DECK_TOP_VOX + 14, zWall, px + 2, QUAY_DECK_TOP_VOX + 14, zWall + 4, pal.brass, 'brass');
    // Drainage weep-slot at deck level between piers
    if (px + 16 < x1 - 4) {
      g.clearBox(px + 14, QUAY_DECK_TOP_VOX + 1, zWall, px + 18, QUAY_DECK_TOP_VOX + 3, zWall + 4);
    }
  }
}

function addWestQuayDetails(g, pal) {
  // Stone service stairs carved into the west outer quay shoulder (north and south)
  for (let step = 0; step < 8; step += 1) {
    const sx0 = 2 + step * 3;
    const syTop = QUAY_DECK_TOP_VOX - 24 + step * 3;
    g.clearBox(sx0, syTop + 1, 2, sx0 + 2, QUAY_DECK_TOP_VOX, 16);
    g.box(sx0, syTop - 1, 2, sx0 + 2, syTop, 16, pal.trimDeckXZ, 'ashlar');
    g.clearBox(sx0, syTop + 1, FULL_D - 17, sx0 + 2, QUAY_DECK_TOP_VOX, FULL_D - 3);
    g.box(sx0, syTop - 1, FULL_D - 17, sx0 + 2, syTop, FULL_D - 3, pal.trimDeckXZ, 'ashlar');
  }

  // West quay harbor beacon lanterns
  stampLanternPost(g, 14, SOUTH_QUAY_MIN_Z + 22, QUAY_DECK_TOP_VOX + 1, 34, pal);
  stampLanternPost(g, 14, NORTH_QUAY_MAX_Z - 22, QUAY_DECK_TOP_VOX + 1, 34, pal);

  // Articulated ashlar parapet walls along outer west-south and west-north quay edges
  stampPierParapetRun(g, 32, HALF_W - 1, FULL_D - 6, pal);
  stampPierParapetRun(g, 32, HALF_W - 1, 1, pal);

  // Manual iron-and-timber capstan on west north quay deck (x = 58, z = 22)
  g.box(52, QUAY_DECK_TOP_VOX + 1, 16, 64, QUAY_DECK_TOP_VOX + 3, 28, pal.trimDeckXZ, 'ashlar');
  g.box(55, QUAY_DECK_TOP_VOX + 4, 19, 61, QUAY_DECK_TOP_VOX + 13, 25, pal.darkTimber, 'timber');
  g.box(54, QUAY_DECK_TOP_VOX + 4, 18, 62, QUAY_DECK_TOP_VOX + 5, 26, pal.iron, 'iron');
  g.box(54, QUAY_DECK_TOP_VOX + 13, 18, 62, QUAY_DECK_TOP_VOX + 15, 26, pal.brass, 'brass');
  g.box(48, QUAY_DECK_TOP_VOX + 14, 21, 68, QUAY_DECK_TOP_VOX + 15, 23, pal.timber, 'timber');
}

function addEastGatehouseAndDetails(g, pal) {
  // Continuation of articulated ashlar parapet along south quay edge
  stampPierParapetRun(g, 0, 152, FULL_D - 6, pal);

  // South quay east winch gearbox pedestal & brass capstan
  g.box(144, QUAY_DECK_TOP_VOX + 1, SOUTH_QUAY_MIN_Z + 14, 168, QUAY_DECK_TOP_VOX + 14, SOUTH_QUAY_MIN_Z + 32, pal.ashlar, 'ashlar');
  g.box(143, QUAY_DECK_TOP_VOX + 13, SOUTH_QUAY_MIN_Z + 13, 169, QUAY_DECK_TOP_VOX + 14, SOUTH_QUAY_MIN_Z + 33, pal.trimDeckXZ, 'ashlar');
  g.box(148, QUAY_DECK_TOP_VOX + 15, SOUTH_QUAY_MIN_Z + 18, 164, QUAY_DECK_TOP_VOX + 20, SOUTH_QUAY_MIN_Z + 28, pal.iron, 'iron');
  // Brass winch drum & crank handle
  g.box(152, QUAY_DECK_TOP_VOX + 17, SOUTH_QUAY_MIN_Z + 20, 160, QUAY_DECK_TOP_VOX + 24, SOUTH_QUAY_MIN_Z + 26, pal.brass, 'brass');
  g.box(165, QUAY_DECK_TOP_VOX + 19, SOUTH_QUAY_MIN_Z + 22, 171, QUAY_DECK_TOP_VOX + 21, SOUTH_QUAY_MIN_Z + 24, pal.iron, 'iron');
  stampLanternPost(g, 178, SOUTH_QUAY_MIN_Z + 22, QUAY_DECK_TOP_VOX + 1, 34, pal);

  // =========================================================================
  // 2-STORY LOCKMASTER GATEHOUSE on North Quay (y = 72..159 => 4.5m..10.0m)
  // =========================================================================
  const gx0 = 28;
  const gx1 = 140;
  const gz0 = 6;
  const gz1 = 42;
  const yFloor1 = QUAY_DECK_TOP_VOX + 1; // 72 (4.5 m)
  const yFloor2 = 109;                   // 6.8125 m
  const yPlate = 142;                    // 8.875 m

  // Story 1: Dressed ashlar winch & sluice gear hall (y = 72..108) with orthogonal ZY ends
  g.box(gx0, yFloor1, gz0, gx1, yFloor2 - 1, gz1, pal.ashlar, 'ashlar');
  g.box(gx0, yFloor1, gz0, gx0 + 2, yFloor2 - 1, gz1, pal.ashlarZY, 'ashlar');
  g.box(gx1 - 2, yFloor1, gz0, gx1, yFloor2 - 1, gz1, pal.ashlarZY, 'ashlar');
  // Hollow interior of Story 1 winch room
  g.clearBox(gx0 + 5, yFloor1 + 1, gz0 + 5, gx1 - 5, yFloor2 - 2, gz1 - 5);

  // Story 1 dark stone plinth & alternating corner quoins
  g.box(gx0 - 1, yFloor1, gz0 - 1, gx1 + 1, yFloor1 + 5, gz1 + 1, pal.darkStone, 'stone');
  g.clearBox(gx0 + 5, yFloor1 + 1, gz0 + 5, gx1 - 5, yFloor1 + 5, gz1 - 5);
  for (let qy = yFloor1 + 6; qy <= yFloor2 - 6; qy += 8) {
    const qLen = ((qy - yFloor1) % 16 === 6) ? 7 : 4;
    g.box(gx0 - 1, qy, gz0 - 1, gx0 + qLen, qy + 5, gz0 + 3, pal.trimAshlar, 'ashlar');
    g.box(gx1 - qLen, qy, gz0 - 1, gx1 + 1, qy + 5, gz0 + 3, pal.trimAshlar, 'ashlar');
    g.box(gx0 - 1, qy, gz1 - 3, gx0 + qLen, qy + 5, gz1 + 1, pal.trimAshlar, 'ashlar');
    g.box(gx1 - qLen, qy, gz1 - 3, gx1 + 1, qy + 5, gz1 + 1, pal.trimAshlar, 'ashlar');
  }
  // Corbelled stringcourse & timber jetty brackets at y = 105..108
  g.box(gx0 - 1, yFloor2 - 2, gz0 - 1, gx1 + 1, yFloor2, gz1 + 1, pal.trimAshlar, 'ashlar');
  for (let cx = gx0 + 6; cx <= gx1 - 6; cx += 14) {
    g.box(cx - 1, yFloor2 - 4, gz0 - 2, cx + 1, yFloor2 - 1, gz0, pal.darkTimber, 'timber');
    g.box(cx - 1, yFloor2 - 4, gz1, cx + 1, yFloor2 - 1, gz1 + 2, pal.darkTimber, 'timber');
  }

  // Story 1 arched chamber-side winch gear bay (front face at z = gz1)
  const winchArchX = 84;
  g.clearBox(winchArchX - 11, yFloor1 + 1, gz1 - 6, winchArchX + 11, yFloor1 + 21, gz1 + 2);
  for (let dx = -11; dx <= 11; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    if (h > 0) g.clearBox(winchArchX + dx, yFloor1 + 21, gz1 - 6, winchArchX + dx, yFloor1 + 21 + h, gz1 + 2);
  }
  const ghFront = semanticWallFrame(g, 'front', gz1, 'ashlar');
  steppedPier(ghFront, {
    center: winchArchX - 14,
    base: yFloor1,
    spring: yFloor1 + 21,
    half: 3,
    stone: pal.ashlar,
    trim: pal.trimAshlar,
  });
  steppedPier(ghFront, {
    center: winchArchX + 14,
    base: yFloor1,
    spring: yFloor1 + 21,
    half: 3,
    stone: pal.ashlar,
    trim: pal.trimAshlar,
  });
  archRing(ghFront, {
    center: winchArchX,
    spring: yFloor1 + 21,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: pal.ashlar,
    joint: pal.jointAshlar,
    key: pal.trimAshlar,
  });

  // Interior heavy winch gear housing + spoked brass flywheel visible inside arched gear bay
  g.box(winchArchX - 8, yFloor1 + 1, gz0 + 10, winchArchX + 8, yFloor1 + 14, gz1 - 8, pal.iron, 'iron');
  g.box(winchArchX - 5, yFloor1 + 6, gz0 + 14, winchArchX + 5, yFloor1 + 18, gz1 - 10, pal.brass, 'brass');
  g.box(winchArchX - 16, yFloor1 + 11, gz0 + 18, gx1 - 4, yFloor1 + 13, gz0 + 20, pal.iron, 'iron');
  // Projecting overhead timber hoist beam & iron pulley hook at y = 112 (2.5m clear above quay!)
  g.box(winchArchX - 2, yFloor2 + 3, gz1 - 4, winchArchX + 2, yFloor2 + 6, gz1 + 6, pal.darkTimber, 'timber');
  g.box(winchArchX - 1, yFloor2, gz1 + 4, winchArchX + 1, yFloor2 + 3, gz1 + 6, pal.iron, 'iron');
  g.box(winchArchX, yFloor2 - 3, gz1 + 5, winchArchX, yFloor2, gz1 + 5, pal.brass, 'brass');

  // Story 1 north service doorway with recessed studded oak double doors & timber hood
  g.clearBox(winchArchX - 9, yFloor1 + 1, gz0 - 2, winchArchX + 9, yFloor1 + 25, gz0 + 6);
  g.box(winchArchX - 10, yFloor1 + 1, gz0 - 1, winchArchX + 10, yFloor1 + 26, gz0 + 1, pal.trimAshlar, 'ashlar');
  g.clearBox(winchArchX - 8, yFloor1 + 1, gz0 - 1, winchArchX + 8, yFloor1 + 24, gz0 + 2);
  g.box(winchArchX - 8, yFloor1 + 1, gz0 + 2, winchArchX + 8, yFloor1 + 24, gz0 + 4, pal.darkTimber, 'timber');
  for (const hy of [yFloor1 + 6, yFloor1 + 18]) {
    g.box(winchArchX - 8, hy, gz0 + 1, winchArchX + 8, hy + 1, gz0 + 2, pal.iron, 'iron');
  }
  g.box(winchArchX - 12, yFloor1 + 27, gz0 - 4, winchArchX + 12, yFloor1 + 29, gz0 + 1, pal.timber, 'timber');

  // Story 1 deeply recessed side windows on west and east walls (frames -> clear -> panes -> mullions)
  for (const [wx, inSign] of [[gx0, 1], [gx1, -1]]) {
    const xOut = wx - inSign;
    const xPane = wx + inSign * 2;
    const xFrame = wx + inSign;
    // Dressed stone sill & lintel
    g.box(Math.min(xOut, xPane), yFloor1 + 10, 16, Math.max(xOut, xPane), yFloor1 + 11, 32, pal.trimAshlar, 'ashlar');
    g.box(Math.min(xOut, xPane), yFloor1 + 27, 16, Math.max(xOut, xPane), yFloor1 + 28, 32, pal.trimAshlar, 'ashlar');
    g.clearBox(Math.min(xOut, xPane + inSign), yFloor1 + 12, 18, Math.max(xOut, xPane + inSign), yFloor1 + 26, 30);
    g.box(xPane, yFloor1 + 12, 18, xPane + inSign, yFloor1 + 26, 30, pal.emissive, 'emissive_rune');
    // 2-vox timber mullions
    g.box(wx, yFloor1 + 12, 23, xFrame, yFloor1 + 26, 25, pal.darkTimberZY, 'timber');
    g.box(wx, yFloor1 + 18, 18, xFrame, yFloor1 + 20, 30, pal.darkTimberZY, 'timber');
  }

  // Story 2: Warm Plaster & Half-Timbered Lockmaster Watch & Control Room (y = 109..141)
  g.box(gx0, yFloor2, gz0, gx1, yPlate - 1, gz1, pal.plasterWarm, 'plaster');
  g.box(gx0, yFloor2, gz0, gx0 + 2, yPlate - 1, gz1, pal.plasterWarmZY, 'plaster');
  g.box(gx1 - 2, yFloor2, gz0, gx1, yPlate - 1, gz1, pal.plasterWarmZY, 'plaster');
  g.clearBox(gx0 + 5, yFloor2 + 1, gz0 + 5, gx1 - 5, yPlate - 2, gz1 - 5);

  // Half-timber horizontal sill, mid-rail, wall-plate beams & vertical posts
  g.box(gx0 - 1, yFloor2, gz0 - 1, gx1 + 1, yFloor2 + 2, gz1 + 1, pal.timber, 'timber');
  g.clearBox(gx0 + 5, yFloor2 + 1, gz0 + 5, gx1 - 5, yFloor2 + 2, gz1 - 5);
  g.box(gx0 - 1, yPlate - 3, gz0 - 1, gx1 + 1, yPlate - 1, gz1 + 1, pal.timber, 'timber');
  g.clearBox(gx0 + 5, yPlate - 3, gz0 + 5, gx1 - 5, yPlate - 1, gz1 - 5);

  for (const tx of [gx0, 48, 84, 120, gx1]) {
    g.box(tx - 1, yFloor2, gz0 - 1, tx + 1, yPlate - 1, gz0 + 1, pal.darkTimber, 'timber');
    g.box(tx - 1, yFloor2, gz1 - 1, tx + 1, yPlate - 1, gz1 + 1, pal.darkTimber, 'timber');
  }
  for (const tz of [gz0, 24, gz1]) {
    g.box(gx0 - 1, yFloor2, tz - 1, gx0 + 1, yPlate - 1, tz + 1, pal.darkTimberZY, 'timber');
    g.box(gx1 - 1, yFloor2, tz - 1, gx1 + 1, yPlate - 1, tz + 1, pal.darkTimberZY, 'timber');
  }
  // Diagonal oak knee braces on Story 2 outer bays & east/west gables
  for (const zBrace of [gz0, gz1]) {
    strand(g, [[gx0 + 1, yFloor2 + 3, zBrace], [gx0 + 18, yPlate - 4, zBrace]], pal.darkTimber, 0, 'timber');
    strand(g, [[gx1 - 1, yFloor2 + 3, zBrace], [gx1 - 18, yPlate - 4, zBrace]], pal.darkTimber, 0, 'timber');
  }
  for (const xBrace of [gx0, gx1]) {
    strand(g, [[xBrace, yFloor2 + 3, gz0 + 2], [xBrace, yPlate - 4, 22]], pal.darkTimberZY, 0, 'timber');
    strand(g, [[xBrace, yFloor2 + 3, gz1 - 2], [xBrace, yPlate - 4, 26]], pal.darkTimberZY, 0, 'timber');
  }

  // Story 2 recessed mullioned windows via clean semantic proxy
  const winProxy = createWindowProxy(g);
  windowBay(winProxy, 66, yFloor2 + 7, gz1, pal.darkTimber, pal.shutterTimber, 1);
  windowBay(winProxy, 102, yFloor2 + 7, gz1, pal.darkTimber, pal.shutterTimber, 1);
  windowBay(winProxy, 66, yFloor2 + 7, gz0, pal.darkTimber, pal.shutterTimber, -1);
  windowBay(winProxy, 102, yFloor2 + 7, gz0, pal.darkTimber, pal.shutterTimber, -1);

  // Cantilevered lockmaster timber inspection balcony overlooking lock chamber (y = 110..119)
  // Leaves >= 2.375m clear height above quay deck; timber brackets + iron balustrade
  g.box(gx0 + 14, yFloor2 + 2, gz1 + 1, gx1 - 14, yFloor2 + 3, gz1 + 4, pal.timber, 'timber');
  for (let bx = gx0 + 18; bx <= gx1 - 18; bx += 16) {
    g.box(bx - 1, yFloor2 - 1, gz1 + 1, bx + 1, yFloor2 + 1, gz1 + 3, pal.darkTimber, 'timber');
    g.box(bx, yFloor2 + 4, gz1 + 4, bx, yFloor2 + 10, gz1 + 4, pal.iron, 'iron');
  }
  g.box(gx0 + 14, yFloor2 + 10, gz1 + 4, gx1 - 14, yFloor2 + 11, gz1 + 4, pal.darkTimber, 'timber');
  g.box(gx0 + 14, yFloor2 + 4, gz1 + 1, gx0 + 14, yFloor2 + 10, gz1 + 4, pal.iron, 'iron');
  g.box(gx1 - 14, yFloor2 + 4, gz1 + 1, gx1 - 14, yFloor2 + 10, gz1 + 4, pal.iron, 'iron');

  // Hanging brass-and-iron harbor signal lantern on the gatehouse west corner bracket
  g.box(gx0 - 8, yFloor2 + 12, gz1 - 4, gx0 - 1, yFloor2 + 13, gz1 - 2, pal.iron, 'iron');
  g.box(gx0 - 7, yFloor2 + 5, gz1 - 5, gx0 - 3, yFloor2 + 11, gz1 - 1, pal.emissive, 'emissive_rune');
  g.box(gx0 - 8, yFloor2 + 4, gz1 - 6, gx0 - 2, yFloor2 + 4, gz1, pal.iron, 'iron');
  g.box(gx0 - 8, yFloor2 + 11, gz1 - 6, gx0 - 2, yFloor2 + 12, gz1, pal.brass, 'brass');

  // Exposed timber rafter tails under overhanging slate eaves
  for (let rx = gx0 + 2; rx <= gx1 - 2; rx += 10) {
    g.box(rx, yPlate - 2, gz0 - 4, rx + 1, yPlate, gz0 - 1, pal.darkTimber, 'timber');
    g.box(rx, yPlate - 2, gz1 + 1, rx + 1, yPlate, gz1 + 4, pal.darkTimber, 'timber');
  }

  // 32-degree pitched coastal slate roof via clean semantic roof proxy
  const roofProxy = createRoofProxy(g, pal.tile, 'plaster');
  lockRoof(roofProxy, {
    x0: gx0,
    x1: gx1,
    z0: gz0,
    z1: gz1,
    plate: yPlate,
    rise: 12,
    hip: false,
    kick: 1,
    sag: 0,
    cover: pal.tile,
    wall: pal.plasterWarmZY,
    over: 4,
  });

  // Gable timber bargeboards & king-post framing on west and east gables
  for (const xGable of [gx0, gx1]) {
    g.box(xGable - 1, yPlate, 23, xGable + 1, yPlate + 12, 25, pal.darkTimberZY, 'timber');
    strand(g, [[xGable, yPlate + 1, gz0 + 1], [xGable, yPlate + 12, 24]], pal.darkTimberZY, 0, 'timber');
    strand(g, [[xGable, yPlate + 1, gz1 - 1], [xGable, yPlate + 12, 24]], pal.darkTimberZY, 0, 'timber');
  }

  // Ridge crest cap beam along roof peak (z = 23..25)
  g.box(gx0 - 4, yPlate + 14, 23, gx1 + 4, yPlate + 15, 25, pal.ridgeTile, 'tile');

  // Masonry chimney stack with corbelled crown & iron flue cap reaching y = 159 (10.0m)
  g.box(122, yPlate + 2, 10, 132, FULL_H - 4, 20, pal.ashlar, 'ashlar');
  g.box(121, FULL_H - 4, 9, 133, FULL_H - 2, 21, pal.trimAshlar, 'ashlar');
  g.clearBox(125, FULL_H - 6, 13, 129, FULL_H - 2, 17);
  g.box(123, FULL_H - 1, 11, 131, FULL_H - 1, 19, pal.iron, 'iron');

  // Brass weathervane / lock-signal finial at west ridge crest reaching y = 159 (10.0m)
  g.box(gx0 + 6, yPlate + 15, 24, gx0 + 6, FULL_H - 1, 24, pal.brass, 'brass');
  g.box(gx0 + 3, FULL_H - 2, 24, gx0 + 9, FULL_H - 2, 24, pal.brass, 'brass');
}

function buildMiterGateLeafGrid(pal, isNorthLeaf) {
  // 0.5m thick (8 vox X) x 4.0m tall (64 vox Y) x 3.0m wide (48 vox Z)
  const g = createSemanticGrid(8, 64, 48);

  // Heavy recessed oak timber planking core (ZY orthogonal grain on Z-facing leaves)
  g.box(2, 0, 5, 5, 61, 42, pal.timberZY, 'timber');

  // Vertical heel post (hinge side) and miter post (centerline meeting edge)
  const hingeZ0 = isNorthLeaf ? 0 : 42;
  const hingeZ1 = isNorthLeaf ? 5 : 47;
  const miterZ0 = isNorthLeaf ? 43 : 0;
  const miterZ1 = isNorthLeaf ? 47 : 4;
  g.box(1, 0, hingeZ0, 6, 63, hingeZ1, pal.darkTimberZY, 'timber');
  g.box(1, 0, miterZ0, 6, 63, miterZ1, pal.darkTimberZY, 'timber');

  // Horizontal heavy oak girts across both faces
  for (const gy of [1, 16, 32, 48, 59]) {
    g.box(1, gy, 4, 6, gy + 3, 43, pal.darkTimberZY, 'timber');
  }

  // Diagonal oak compression brace from bottom heel post to upper miter post
  for (let t = 0; t <= 40; t += 1) {
    const z = isNorthLeaf ? 5 + t : 42 - t;
    const y = 4 + Math.round(t * 1.25);
    g.box(1, y, z, 6, Math.min(59, y + 3), Math.min(43, z + 1), pal.darkTimberZY, 'timber');
  }

  // Forged-iron hinge pintle collars, strapping bands & brass rivet bosses
  for (const sy of [3, 20, 40, 56]) {
    const zStrap0 = isNorthLeaf ? hingeZ0 : 30;
    const zStrap1 = isNorthLeaf ? 17 : hingeZ1;
    g.box(0, sy, zStrap0, 7, sy + 2, zStrap1, pal.iron, 'iron');
    g.box(0, sy + 1, isNorthLeaf ? 11 : 36, 7, sy + 1, isNorthLeaf ? 12 : 37, pal.brass, 'brass');
  }

  // Forged-iron miter-edge armor strip
  g.box(2, 0, isNorthLeaf ? 47 : 0, 5, 63, isNorthLeaf ? 47 : 0, pal.iron, 'iron');

  // Recessed lower sluice paddle frame & brass vertical lift rod + top wheel
  const paddleZ = 24;
  g.box(0, 8, paddleZ - 5, 7, 18, paddleZ + 5, pal.iron, 'iron');
  g.box(1, 10, paddleZ - 3, 6, 16, paddleZ + 3, pal.darkTimberZY, 'timber');
  g.box(3, 18, paddleZ, 4, 63, paddleZ, pal.brass, 'brass');
  g.box(2, 62, paddleZ - 2, 5, 63, paddleZ + 2, pal.brass, 'brass');

  // Top timber inspection footwalk plank & forged-iron stanchions
  g.box(0, 61, 0, 7, 62, 47, pal.timberZY, 'timber');
  for (const rz of [8, 24, 40]) {
    g.box(1, 63, rz, 2, 63, rz, pal.ironMid, 'iron');
  }

  return g;
}

function shiftBuffersInPlace(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
}

function shiftBounds(bounds, dx, dy, dz) {
  return {
    min: {
      x: +(bounds.min.x + dx).toFixed(4),
      y: +(bounds.min.y + dy).toFixed(4),
      z: +(bounds.min.z + dz).toFixed(4),
    },
    max: {
      x: +(bounds.max.x + dx).toFixed(4),
      y: +(bounds.max.y + dy).toFixed(4),
      z: +(bounds.max.z + dz).toFixed(4),
    },
  };
}

function mergeRootBuffers(partEntries) {
  const byMat = new Map();
  for (const part of partEntries) {
    const { x: ox, y: oy, z: oz } = part.localOffset;
    for (const buf of part.buffers) {
      let acc = byMat.get(buf.materialKey);
      if (!acc) {
        acc = {
          materialKey: buf.materialKey,
          positions: [],
          normals: [],
          colors: [],
          indices: [],
          vertexCount: 0,
          quadCount: 0,
          triangleCount: 0,
        };
        byMat.set(buf.materialKey, acc);
      }
      const baseV = acc.vertexCount;
      const pos = buf.positions;
      const nrm = buf.normals;
      const col = buf.colors;
      const idx = buf.indices;
      for (let i = 0; i < pos.length; i += 3) {
        acc.positions.push(pos[i] + ox, pos[i + 1] + oy, pos[i + 2] + oz);
        acc.normals.push(nrm[i], nrm[i + 1], nrm[i + 2]);
        acc.colors.push(col[i], col[i + 1], col[i + 2]);
      }
      for (let i = 0; i < idx.length; i += 1) {
        acc.indices.push(idx[i] + baseV);
      }
      acc.vertexCount += buf.vertexCount;
      acc.quadCount += buf.quadCount;
      acc.triangleCount += buf.triangleCount;
    }
  }

  const merged = [];
  for (const acc of byMat.values()) {
    const positions = new Float32Array(acc.positions);
    const normals = new Float32Array(acc.normals);
    const colors = new Float32Array(acc.colors);
    const indices = acc.vertexCount > 65535
      ? new Uint32Array(acc.indices)
      : new Uint16Array(acc.indices);
    merged.push({
      materialKey: acc.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: acc.vertexCount,
      quadCount: acc.quadCount,
      triangleCount: acc.triangleCount,
    });
  }
  return merged;
}

function buildPartGroupNode(name, handle, localOffset, extra = {}) {
  const worldBounds = shiftBounds(handle.bounds, localOffset.x, localOffset.y, localOffset.z);
  return {
    isObject3D: true,
    type: 'Group',
    name,
    craftTier: MASTER,
    localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    position: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    bounds: handle.bounds,
    worldBounds,
    buffers: handle.object3D.buffers,
    children: handle.object3D.children,
    stats: handle.stats,
    userData: {
      partName: name,
      craftTier: MASTER,
      localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
      ...extra,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of (this.children || [])) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    dispose() {
      handle.dispose();
    },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  // Part 1: West Lock Chamber (12m x 10m x 12m at x = -6)
  const gWest = createSemanticGrid(HALF_W, FULL_H, FULL_D);
  buildBaseLockHalf(gWest, pal, true);
  addWestQuayDetails(gWest, pal);
  ctx.inspectGrid?.(gWest, 'lock_chamber_west');
  const hWest = buildCraftAssetHandle(`${id}_west`, gWest, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const westNode = buildPartGroupNode('lock_chamber_west', hWest, { x: -6, y: 0, z: 0 }, {
    role: 'structural_subpart',
  });

  // Part 2: East Lock Chamber and 2-Story Gatehouse (12m x 10m x 12m at x = +6)
  const gEast = createSemanticGrid(HALF_W, FULL_H, FULL_D);
  buildBaseLockHalf(gEast, pal, false);
  addEastGatehouseAndDetails(gEast, pal);
  ctx.inspectGrid?.(gEast, 'lock_chamber_east_gatehouse');
  const hEast = buildCraftAssetHandle(`${id}_east_gatehouse`, gEast, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const eastNode = buildPartGroupNode('lock_chamber_east_gatehouse', hEast, { x: 6, y: 0, z: 0 }, {
    role: 'structural_subpart',
  });

  // Parts 3-6: Kinetic Miter Gate Leaves (pivoted around hinge post at local origin)
  const gateSpecs = [
    { kp: kineticParts[0], isNorth: true },
    { kp: kineticParts[1], isNorth: false },
    { kp: kineticParts[2], isNorth: true },
    { kp: kineticParts[3], isNorth: false },
  ];

  const gateNodes = [];
  for (const { kp, isNorth } of gateSpecs) {
    const gLeaf = buildMiterGateLeafGrid(pal, isNorth);
    ctx.inspectGrid?.(gLeaf, kp.node);
    const hLeaf = buildCraftAssetHandle(kp.node, gLeaf, {
      lodLevel,
      pivotOrigin: 'feet_bottom_center',
    });
    // Shift local Z so hinge quoin post sits at local origin (0, 0, 0)
    // Leaf width = 3.0 m (centered [-1.5, +1.5]); hinge sits 0.125 m from outer edge
    const zShift = isNorth ? 1.375 : -1.375;
    shiftBuffersInPlace(hLeaf.object3D.buffers, 0, 0, zShift);
    hLeaf.bounds = shiftBounds(hLeaf.bounds, 0, 0, zShift);
    hLeaf.object3D.bounds = hLeaf.bounds;

    gateNodes.push(buildPartGroupNode(kp.node, hLeaf, kp.pivot, {
      role: 'kinetic_miter_gate',
      kineticPart: kp,
    }));
  }

  const allPartNodes = [westNode, eastNode, ...gateNodes];

  // Compute unified root bounds
  const rootBounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let totalRawFaces = 0;

  for (const node of allPartNodes) {
    const b = node.worldBounds;
    if (b.min.x < rootBounds.min.x) rootBounds.min.x = b.min.x;
    if (b.min.y < rootBounds.min.y) rootBounds.min.y = b.min.y;
    if (b.min.z < rootBounds.min.z) rootBounds.min.z = b.min.z;
    if (b.max.x > rootBounds.max.x) rootBounds.max.x = b.max.x;
    if (b.max.y > rootBounds.max.y) rootBounds.max.y = b.max.y;
    if (b.max.z > rootBounds.max.z) rootBounds.max.z = b.max.z;

    totalVertices += node.stats.vertexCount;
    totalTriangles += node.stats.triangleCount;
    totalQuads += node.stats.quadCount;
    totalSolidVoxels += node.stats.solidVoxels;
    totalRawFaces += node.stats.rawExposedFaceCount;
  }

  const stats = Object.freeze({
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    rawExposedFaceCount: totalRawFaces,
    drawCalls: allPartNodes.reduce((sum, n) => sum + (n.buffers?.length || 0), 0),
    solidVoxels: totalSolidVoxels,
    partCount: allPartNodes.length,
    hasBakedAO: true,
    greedyCompressionRatio: totalRawFaces > 0 ? +(totalQuads / totalRawFaces).toFixed(4) : 1,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: MASTER,
    pivotOrigin: 'feet_bottom_center',
    bounds: rootBounds,
    buffers: [],
    children: allPartNodes,
    stats,
    userData: {
      assetId: id,
      kitId,
      entryId,
      craftTier: MASTER,
      hasBakedAO: true,
      dryHydraulic: true,
      hydraulicSlots,
      kineticParts,
      interactionSockets,
      megacitySpec,
      atomicSpec,
      frontageSpec,
      moduleMeta,
      stats,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (const ch of this.children) ch.dispose?.();
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  const parts = allPartNodes.map((node) => ({
    name: node.name,
    role: node.userData.role,
    localOffset: node.localOffset,
    bounds: node.bounds,
    worldBounds: node.worldBounds,
    stats: node.stats,
  }));

  return {
    assetId: id,
    entryId,
    kitId,
    voxelSizeMeters: VS,
    craftTier: MASTER,
    object3D,
    parts,
    bounds: rootBounds,
    stats,
    spec,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    glassPanes: [],
    clothParts: [],
    groundOffsetY: 0,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export function buildVisual(ctx = {}) {
  const handle = build(entryId, ctx);
  if (ctx.scope?.onDispose) {
    const baseDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(baseDispose);
    handle.dispose = () => {
      cancel?.();
      baseDispose();
    };
  }
  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[24,10,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":9.6,"hz":4.8,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  // Consolidate duplicate materialKey buffers to minimize draw calls
  const consolidateBuffers = (node) => {
    if (!node || !Array.isArray(node.buffers) || node.buffers.length <= 1) return;
    const byMat = new Map();
    for (const b of node.buffers) {
      const k = b?.materialKey || b?.matKey || 'stone';
      if (!byMat.has(k)) byMat.set(k, []);
      byMat.get(k).push(b);
    }
    if (byMat.size === node.buffers.length) return;
    const merged = [];
    for (const [k, list] of byMat) {
      if (list.length === 1) { merged.push(list[0]); continue; }
      let tp = 0, ti = 0, tc = 0, tn = 0;
      for (const b of list) {
        tp += b.positions?.length || 0;
        ti += b.indices?.length || 0;
        tc += b.colors?.length || 0;
        tn += b.normals?.length || 0;
      }
      const pos = new Float32Array(tp);
      const idxArr = new Uint32Array(ti);
      const col = tc ? new Float32Array(tc) : undefined;
      const nrm = tn ? new Float32Array(tn) : undefined;
      let po = 0, io = 0, co = 0, no = 0, vBase = 0;
      for (const b of list) {
        const bp = b.positions || [];
        pos.set(bp, po);
        if (col && b.colors) { col.set(b.colors, co); co += b.colors.length; }
        if (nrm && b.normals) { nrm.set(b.normals, no); no += b.normals.length; }
        if (b.indices) {
          for (let j = 0; j < b.indices.length; j++) idxArr[io + j] = b.indices[j] + vBase;
          io += b.indices.length;
        }
        vBase += Math.floor(bp.length / 3);
        po += bp.length;
      }
      merged.push({ ...list[0], materialKey: k, positions: pos, indices: idxArr, ...(col ? { colors: col } : {}), ...(nrm ? { normals: nrm } : {}) });
    }
    node.buffers = merged;
  };
  if (handle && typeof handle === 'object') consolidateBuffers(handle.object3D);
  return handle;
}
