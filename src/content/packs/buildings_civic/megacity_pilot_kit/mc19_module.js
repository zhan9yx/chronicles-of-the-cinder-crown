/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc19_module.js
 * MC-19: High Acropolis Reservoir and Master Sluice Gate (Pilot Port Hydro Megacity Stage-5 Kit).
 *
 * Multi-part 0.0625m micro-voxel assembly (20m x 20m x 8m):
 *  - 4 seamless structural quadrants (10m x 8m x 10m = 160x128x160 vox each):
 *      reservoir_quad_nw (-5, 0, -5), reservoir_quad_ne (+5, 0, -5),
 *      reservoir_quad_sw (-5, 0, +5), reservoir_quad_se (+5, 0, +5)
 *    forming a closed-shell dry stone reservoir (16m x 5.25m x 16m inner dry basin,
 *    buttressed limestone walls with blind relieving arches, perimeter inspection parapet walk,
 *    and South Master Sluice Gatehouse Pavilion peaking at 8.0m).
 *  - kp_master_reservoir_sluice_gate: vertical iron-and-brass master sluice gate actuator.
 *  - kp_reservoir_sluice_governor: 3.0m diameter brass-and-timber horizontal outflow governor wheel.
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - Closed-shell dry reservoir (closedShell: true, initialMass: 0, zero static water voxels).
 *  - Canonical semantic material keys only (stone, ashlar, timber, tile, iron, brass, emissive_rune).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-19';
export const entryId = 'mc19_high_acropolis_reservoir_sluice';

const VS = 0.0625; // 1 / 16 m
const QUAD_W = 160; // 10.0 m
const QUAD_H = 128; // 8.0 m
const QUAD_D = 160; // 10.0 m

const FLOOR_TOP_VOX = 15;   // y = 0..15 => 1.0 m solid basin floor
const SPILL_RIM_VOX = 100;  // 6.25 m spillRimY
const WALK_DECK_VOX = 103;  // y = 0..103 => 6.5 m perimeter parapet walk

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

const SLUICE_GATE_PIVOT = Object.freeze({ x: 0.0, y: 3.0, z: 8.5 });
const GOVERNOR_PIVOT = Object.freeze({ x: 0.0, y: 2.0, z: 6.5 });

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_acropolis_high_reservoir',
      closedShell: true,
      initialMass: 0,
      capacityL: 1620000,
      spillRimY: 6.25,
      innerBasinSizeM: Object.freeze([16.0, 5.25, 16.0]),
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        'mountain_spring_in',
        'rim',
        'se_aqueduct_sluice_out',
        'plaza_branch_valve',
        'emergency_spillway',
      ]),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_acropolis_mountain_spring_intake',
      upstream: 'north_alpine_spring_head',
      gate: 'master_intake_sluice',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([
    Object.freeze({
      id: 'hr_reservoir_sluice_governor',
      diameterM: 3.0,
      bladeRadiusM: 1.5,
      bucketCount: 8,
      pivot: GOVERNOR_PIVOT,
      axis: Object.freeze([0, 1, 0]),
      load: 'outflow_meter_escapement',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_master_reservoir_sluice_gate',
    node: 'kp_master_reservoir_sluice_gate',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 3.0,
    pivot: SLUICE_GATE_PIVOT,
    description: 'Vertical forged-iron and brass master reservoir outflow sluice gate.',
  }),
  Object.freeze({
    id: 'kp_reservoir_sluice_governor',
    node: 'kp_reservoir_sluice_governor',
    mode: 'rotate',
    driveMode: 'hydro_torque',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.8,
    diameterM: 3.0,
    bucketCount: 8,
    pivot: GOVERNOR_PIVOT,
    description: '3.0m diameter brass-and-timber horizontal outflow governor turbine wheel.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Zone F',
  landmarkSlot: 'L19',
  tier: 'Tier 5',
  nominalFootprintM: Object.freeze({ width: 20, depth: 20, height: 8 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryReservoir: true,
  hasStaticWaterVoxels: false,
  hydraulicRefs: Object.freeze({
    port_master_sluice_winch: Object.freeze({ containerId: 'fc_acropolis_high_reservoir' }),
    port_sluice_governor_rotor: Object.freeze({ rotorId: 'hr_reservoir_sluice_governor' }),
    port_mountain_spring_intake: Object.freeze({
      containerId: 'fc_acropolis_high_reservoir',
      sourceId: 'fs_acropolis_mountain_spring_intake',
    }),
    port_se_aqueduct_outflow: Object.freeze({ containerId: 'fc_acropolis_high_reservoir' }),
  }),
  hydraulicSlots,
  kineticParts,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_master_sluice_winch',
    part: 'kp_master_reservoir_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 9.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 8.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 10.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_governor_rotor',
    part: 'kp_reservoir_sluice_governor',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: GOVERNOR_PIVOT.x, y: GOVERNOR_PIVOT.y, z: GOVERNOR_PIVOT.z }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_mountain_spring_intake',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -9.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -8.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -10.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_se_aqueduct_outflow',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 11.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 10.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 12.2 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_master_sluice_winch',
      kind: 'control',
      socket: 'sock_master_sluice_winch',
      node: 'kp_master_reservoir_sluice_gate',
      at: Object.freeze([0.0, 6.5, 8.5]),
    }),
    Object.freeze({
      id: 'port_sluice_governor_rotor',
      kind: 'control',
      socket: 'sock_sluice_governor_rotor',
      node: 'kp_reservoir_sluice_governor',
      at: Object.freeze([GOVERNOR_PIVOT.x, GOVERNOR_PIVOT.y, GOVERNOR_PIVOT.z]),
    }),
    Object.freeze({
      id: 'port_mountain_spring_intake',
      kind: 'control',
      socket: 'sock_mountain_spring_intake',
      at: Object.freeze([0.0, 6.5, -8.5]),
    }),
    Object.freeze({
      id: 'port_se_aqueduct_outflow',
      kind: 'water',
      socket: 'sock_se_aqueduct_outflow',
      at: Object.freeze([0.0, 1.0, 10.0]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 20.0,
  depthM: 20.0,
  storeyHeightsM: Object.freeze([1.0, 5.5, 1.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'acropolis_sluice_outflow_facade',
      planeCoordM: 10.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 20.0,
      flushFace: false,
      cornerType: 'acropolis_beacon_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alpine_spring_intake_wall',
      planeCoordM: -10.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 20.0,
      flushFace: false,
      cornerType: 'acropolis_beacon_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'acropolis_cistern_buttress_wall',
      planeCoordM: -10.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 20.0,
      flushFace: false,
      cornerType: 'acropolis_beacon_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'acropolis_cistern_buttress_wall',
      planeCoordM: 10.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 20.0,
      flushFace: false,
      cornerType: 'acropolis_beacon_bastion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_master_sluice_winch',
      portId: 'port_master_sluice_winch',
      role: 'master_sluice_pavilion_winch',
      at: Object.freeze([0.0, 6.5, 8.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.5,
      thresholdY: 6.5,
    }),
    Object.freeze({
      socketId: 'sock_sluice_governor_rotor',
      portId: 'port_sluice_governor_rotor',
      role: 'reservoir_governor_sump',
      at: Object.freeze([GOVERNOR_PIVOT.x, GOVERNOR_PIVOT.y, GOVERNOR_PIVOT.z]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 3.0,
      clearHeightM: 1.5,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_mountain_spring_intake',
      portId: 'port_mountain_spring_intake',
      role: 'mountain_spring_intake_valve',
      at: Object.freeze([0.0, 6.5, -8.5]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 3.0,
      clearHeightM: 1.875,
      thresholdY: 3.0,
    }),
    Object.freeze({
      socketId: 'sock_se_aqueduct_outflow',
      portId: 'port_se_aqueduct_outflow',
      role: 'aqueduct_outflow_spillway_arch',
      at: Object.freeze([0.0, 1.0, 10.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.5,
      thresholdY: 1.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc19_reservoir_monolith',
      minX: -10.0,
      maxX: 10.0,
      minZ: -10.0,
      maxZ: 10.0,
      baseY: 0.0,
      topY: 1.125,
      profile: 'closed_shell_acropolis_cistern_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'acropolis_battered_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'acropolis_buttressed_limestone_walls',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.125, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'acropolis_cornice_and_balustrade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([6.0, 7.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'sluice_pavilion_sea_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([7.4375, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc19_beacon_nw', kind: 'corner_beacon', at: Object.freeze([-9.375, 7.75, -9.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 1.25 }),
    Object.freeze({ id: 'fix_mc19_beacon_ne', kind: 'corner_beacon', at: Object.freeze([9.375, 7.75, -9.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 1.25 }),
    Object.freeze({ id: 'fix_mc19_beacon_sw', kind: 'corner_beacon', at: Object.freeze([-9.375, 7.75, 9.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 1.25 }),
    Object.freeze({ id: 'fix_mc19_beacon_se', kind: 'corner_beacon', at: Object.freeze([9.375, 7.75, 9.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 1.25 }),
    Object.freeze({ id: 'fix_mc19_pavilion_lamp_w', kind: 'pavilion_lantern', at: Object.freeze([-2.75, 7.0, 9.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.5 }),
    Object.freeze({ id: 'fix_mc19_pavilion_lamp_e', kind: 'pavilion_lantern', at: Object.freeze([2.75, 7.0, 9.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '上城高位蓄水池与放水总闸',
  nameEn: 'High Acropolis Reservoir and Master Sluice Gate',
  tierRange: Object.freeze(['Tier 5']),
  zoneId: 'Zone F',
  landmarkRef: 'L19',
  nominalSizeM: Object.freeze([20, 20, 8]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryReservoir: true,
  hasBakedWaterVoxels: false,
  reservoirMetricsM: Object.freeze({
    outerSizeX: 20.0,
    outerSizeZ: 20.0,
    peakHeightY: 8.0,
    innerBasinSizeM: Object.freeze([16.0, 5.25, 16.0]),
    basinFloorY: 1.0,
    spillRimY: 6.25,
    parapetWalkY: 6.5,
    wallThicknessM: 2.0,
  }),
  subParts: Object.freeze([
    Object.freeze({ name: 'reservoir_quad_nw', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: -5, y: 0, z: -5 }) }),
    Object.freeze({ name: 'reservoir_quad_ne', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: 5, y: 0, z: -5 }) }),
    Object.freeze({ name: 'reservoir_quad_sw', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: -5, y: 0, z: 5 }) }),
    Object.freeze({ name: 'reservoir_quad_se', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: 5, y: 0, z: 5 }) }),
  ]),
  semanticMaterials: Object.freeze({
    stone: 'Wet-resistant basin lining (0x6c7278), watertight reservoir floor slab, mineral tide line, and battered plinth masonry',
    ashlar: 'Dressed Tier 5 limestone (0xc4bca9..0xdcd5c5) buttresses, relieving arches, parapet walk, balustrades, and gatehouse piers',
    timber: 'Heavy oak governor turbine blades and coffered sluice pavilion ceiling beams',
    tile: 'Deep sea-slate roof tiles (0x36475c) on Master Sluice Gatehouse Pavilion',
    iron: 'Forged iron master sluice gate plate, vertical gate guides, intake trash racks, ladders, and winch gantry',
    brass: 'Master winch wheel, threaded sluice lift screws, governor shroud ring, pavilion frieze, and ridge finial',
    emissive_rune: 'Warm amber perimeter corner beacon lanterns and mullioned sluice gatehouse signal lamps',
  }),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'high_acropolis_reservoir_sluice',
  name: '上城高位蓄水池与放水总闸',
  nameEn: 'High Acropolis Reservoir and Master Sluice Gate',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone F',
  landmarkRef: 'L19',
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -10.0, y: 0.0, z: -10.0 }),
    max: Object.freeze({ x: 10.0, y: 8.0, z: 10.0 }),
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
    basinStone: paint('ashlar', 0x6c7278, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.078 }),
    basinStoneZY: paint('ashlar', 0x6c7278, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.078 }),
    basinBedXZ: paint('ashlar', 0x5c6268, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.075 }),
    darkBasinStone: paint('ashlar', 0x4d535a, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 }),
    darkBasinStoneZY: paint('ashlar', 0x4d535a, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.08 }),
    mineralLine: paint('ashlar', 0xa4aba5, { plane: 'xy', courseH: 4, blockW: 14, variance: 0.06 }),
    mineralLineZY: paint('ashlar', 0xa4aba5, { plane: 'zy', courseH: 4, blockW: 14, variance: 0.06 }),
    plinthStone: paint('ashlar', 0x60666c, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.08 }),
    plinthStoneZY: paint('ashlar', 0x60666c, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.08 }),
    mossPlinth: paint('ashlar', 0x526155, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.085 }),
    mossPlinthZY: paint('ashlar', 0x526155, { plane: 'zy', courseH: 5, blockW: 14, variance: 0.085 }),
    limestone: paint('ashlar', 0xc9c0ae, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.075 }),
    limestoneZY: paint('ashlar', 0xc9c0ae, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.075 }),
    limestoneXZ: paint('ashlar', 0xccc4b3, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.07 }),
    brightLimestone: paint('ashlar', 0xdfd8c7, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.065 }),
    brightLimestoneZY: paint('ashlar', 0xdfd8c7, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.065 }),
    brightLimestoneXZ: paint('ashlar', 0xe0d9c8, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.06 }),
    jointLimestone: paint('ashlar', 0x8f8778, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.06 }),
    timber: paint('timber', 0x69462a, { plane: 'xy', variance: 0.065 }),
    darkTimber: paint('timber', 0x4c321e, { plane: 'xy', variance: 0.065 }),
    slateRoof: paint('tile', 0x35465b, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 }),
    ridgeSlate: paint('tile', 0x283648, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.06 }),
    iron: paint('metal', 0x2f343a, { variance: 0.055 }),
    ironMid: paint('metal', 0x495059, { variance: 0.055 }),
    brass: paint('metal', 0xc79e49, { variance: 0.06 }),
    emissive: 0xffcf78,
    emissiveCore: 0xffe6a4,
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

function stampCornerLantern(g, cx, cz, baseY, pal) {
  // Classical chamfered stone pedestal + forged-iron lantern cage + brass cupola finial to y = 127 (8.0m)
  g.box(cx - 5, baseY, cz - 5, cx + 5, baseY + 11, cz + 5, pal.limestone, 'ashlar');
  g.box(cx - 6, baseY, cz - 6, cx + 6, baseY + 2, cz + 6, pal.brightLimestone, 'ashlar');
  g.box(cx - 6, baseY + 10, cz - 6, cx + 6, baseY + 12, cz + 6, pal.brightLimestoneXZ, 'ashlar');
  // Forged-iron lantern base & corner stanchions framing warm emissive core
  g.box(cx - 4, baseY + 13, cz - 4, cx + 4, baseY + 14, cz + 4, pal.iron, 'iron');
  g.box(cx - 3, baseY + 15, cz - 3, cx + 3, baseY + 20, cz + 3, pal.emissive, 'emissive_rune');
  g.box(cx - 2, baseY + 16, cz - 2, cx + 2, baseY + 19, cz + 2, pal.emissiveCore, 'emissive_rune');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      g.box(cx + dx, baseY + 15, cz + dz, cx + dx, baseY + 20, cz + dz, pal.iron, 'iron');
    }
  }
  g.box(cx - 4, baseY + 20, cz - 4, cx + 4, baseY + 21, cz + 4, pal.brass, 'brass');
  g.box(cx - 2, baseY + 22, cz - 2, cx + 2, baseY + 22, cz + 2, pal.brass, 'brass');
  g.box(cx - 1, baseY + 23, cz - 1, cx + 1, baseY + 23, cz + 1, pal.brass, 'brass');
}

function stampOuterWallRelief(g, face, plane, pal, skipArchU = -1) {
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  const side = face === 'left' || face === 'right';
  const wallStone = side ? pal.limestoneZY : pal.limestone;
  const wallTrim = side ? pal.brightLimestoneZY : pal.brightLimestone;
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 3 proud stepped limestone buttress piers protruding out to the outer 20m envelope!
  for (const u of [16, 80, 144]) {
    if (skipArchU > 0 && Math.abs(u - skipArchU) < 28) continue;
    steppedPier(stamp, {
      center: u,
      base: 14,
      spring: 94,
      half: 5,
      stone: wallStone,
      trim: wallTrim,
    });
  }

  // 2 deep blind relieving arches per 10m quadrant wall (keeping >= 22 vox solid watertight wall!)
  for (const u of [48, 112]) {
    if (u === skipArchU) continue;
    const dIn0 = plane - sign * 1;
    const dIn1 = plane - sign * 5;
    const lo = Math.min(dIn0, dIn1);
    const hi = Math.max(dIn0, dIn1);
    if (side) {
      g.clearBox(lo, 22, u - 14, hi, 68, u + 14);
      // Recessed stone plinth bench + decorative bronze wall boss inside arch bay
      g.box(lo, 19, u - 14, hi, 22, u + 14, wallTrim, 'ashlar');
      g.box(sign < 0 ? hi + 1 : lo - 1, 52, u - 2, sign < 0 ? hi + 1 : lo - 1, 56, u + 2, pal.brass, 'brass');
    } else {
      g.clearBox(u - 14, 22, lo, u + 14, 68, hi);
      g.box(u - 14, 19, lo, u + 14, 22, hi, wallTrim, 'ashlar');
      g.box(u - 2, 52, sign < 0 ? hi + 1 : lo - 1, u + 2, 56, sign < 0 ? hi + 1 : lo - 1, pal.brass, 'brass');
    }
    archRing(stamp, {
      center: u,
      spring: 64,
      radius: 15,
      thickness: 4,
      depth: 5,
      stone: wallStone,
      joint: pal.jointLimestone,
      key: wallTrim,
    });
  }
}

function stampBalustradeSegment(g, x0, z0, x1, z1, pal) {
  // Base plinth rail + balusters + dressed coping cap (y = 104..115)
  g.box(x0, WALK_DECK_VOX + 1, z0, x1, WALK_DECK_VOX + 3, z1, pal.limestone, 'ashlar');
  g.box(x0, WALK_DECK_VOX + 10, z0, x1, WALK_DECK_VOX + 12, z1, pal.brightLimestoneXZ, 'ashlar');
  const alongX = (x1 - x0) >= (z1 - z0);
  if (alongX) {
    for (let x = x0 + 4; x <= x1 - 4; x += 8) {
      g.box(x - 1, WALK_DECK_VOX + 4, z0 + 1, x + 1, WALK_DECK_VOX + 9, z1 - 1, pal.limestone, 'ashlar');
    }
    // Mid-span decorative stone newel post
    const xm = Math.round((x0 + x1) * 0.5);
    if (x1 - x0 >= 40) {
      g.box(xm - 2, WALK_DECK_VOX + 1, z0, xm + 2, WALK_DECK_VOX + 13, z1, pal.brightLimestone, 'ashlar');
      g.box(xm - 1, WALK_DECK_VOX + 14, z0 + 1, xm + 1, WALK_DECK_VOX + 14, z1 - 1, pal.brass, 'brass');
    }
  } else {
    for (let z = z0 + 4; z <= z1 - 4; z += 8) {
      g.box(x0 + 1, WALK_DECK_VOX + 4, z - 1, x1 - 1, WALK_DECK_VOX + 9, z + 1, pal.limestoneZY, 'ashlar');
    }
    const zm = Math.round((z0 + z1) * 0.5);
    if (z1 - z0 >= 40) {
      g.box(x0, WALK_DECK_VOX + 1, zm - 2, x1, WALK_DECK_VOX + 13, zm + 2, pal.brightLimestoneZY, 'ashlar');
      g.box(x0 + 1, WALK_DECK_VOX + 14, zm - 1, x1 - 1, WALK_DECK_VOX + 14, zm + 1, pal.brass, 'brass');
    }
  }
}

function buildReservoirQuadrantGrid(pal, isWest, isNorth) {
  const g = createSemanticGrid(QUAD_W, QUAD_H, QUAD_D);
  const xOffW = isWest ? 0 : QUAD_W;
  const zOffW = isNorth ? 0 : QUAD_D;

  // 1. Solid watertight reservoir floor slab (y = 0..15 => 1.0m) with orthogonal XZ paving
  g.box(0, 0, 0, QUAD_W - 1, FLOOR_TOP_VOX - 1, QUAD_D - 1, 0x4b5158, 'stone');
  g.box(0, FLOOR_TOP_VOX, 0, QUAD_W - 1, FLOOR_TOP_VOX, QUAD_D - 1, pal.basinBedXZ, 'stone');
  // Dressed ashlar drainage channels & transverse paving ribs on dry basin floor (zero water!)
  for (let u = 32; u < QUAD_W; u += 32) {
    g.box(u, FLOOR_TOP_VOX, 0, u + 2, FLOOR_TOP_VOX, QUAD_D - 1, pal.limestoneXZ, 'ashlar');
    g.box(0, FLOOR_TOP_VOX, u, QUAD_W - 1, FLOOR_TOP_VOX, u + 2, pal.limestoneXZ, 'ashlar');
  }

  // 2. Outer reservoir retaining walls (inset outer cladding 7 vox above plinth so half=5 piers project 5..7 vox!)
  const wx0 = isWest ? 7 : 128;
  const wx1 = isWest ? 31 : 152;
  const wz0 = isNorth ? 7 : 128;
  const wz1 = isNorth ? 31 : 152;
  const spanX0 = isWest ? 7 : 0;
  const spanX1 = isWest ? QUAD_W - 1 : 152;
  const spanZ0 = isNorth ? 7 : 0;
  const spanZ1 = isNorth ? QUAD_D - 1 : 152;

  // Full-footprint battered basalt/limestone plinth reaching exact outer 20m envelope (y = 0..17)
  const px0 = isWest ? 0 : 128;
  const px1 = isWest ? 31 : 159;
  const pz0 = isNorth ? 0 : 128;
  const pz1 = isNorth ? 31 : 159;
  g.box(px0, FLOOR_TOP_VOX + 1, 0, px1, 17, QUAD_D - 1, pal.plinthStoneZY, 'stone');
  g.box(0, FLOOR_TOP_VOX + 1, pz0, QUAD_W - 1, 17, pz1, pal.plinthStone, 'stone');
  // Plinth water-table bevel cap (y = 18..20)
  g.box(isWest ? 4 : 128, 18, isNorth ? 4 : 0, isWest ? 31 : 155, 20, isNorth ? QUAD_D - 1 : 155, pal.brightLimestoneZY, 'ashlar');
  g.box(isWest ? 4 : 0, 18, isNorth ? 4 : 128, isWest ? QUAD_W - 1 : 155, 20, isNorth ? 31 : 155, pal.brightLimestone, 'ashlar');

  // Wet-resistant stone basin core + inner lining strictly within inset shaft envelope (25 vox = 1.5625m watertight!)
  g.box(wx0, 21, spanZ0, wx1, SPILL_RIM_VOX - 1, spanZ1, pal.basinStoneZY, 'stone');
  g.box(spanX0, 21, wz0, spanX1, SPILL_RIM_VOX - 1, wz1, pal.basinStone, 'stone');

  // Dressed limestone exterior cladding (9 vox thick) on outer shaft faces (y = 21..99)
  if (isWest) {
    g.box(7, 21, spanZ0, 15, SPILL_RIM_VOX - 1, spanZ1, pal.limestoneZY, 'ashlar');
  } else {
    g.box(144, 21, spanZ0, 152, SPILL_RIM_VOX - 1, spanZ1, pal.limestoneZY, 'ashlar');
  }
  if (isNorth) {
    g.box(spanX0, 21, 7, spanX1, SPILL_RIM_VOX - 1, 15, pal.limestone, 'ashlar');
  } else {
    g.box(spanX0, 21, 144, spanX1, SPILL_RIM_VOX - 1, 152, pal.limestone, 'ashlar');
  }

  // Proud alternating dressed limestone corner quoins wrapping each exterior Acropolis bastion corner
  const qxBase = isWest ? 6 : 143;
  const qzBase = isNorth ? 6 : 143;
  for (let qy = 21; qy <= 93; qy += 10) {
    const longX = ((qy - 21) % 20) === 0;
    const xA = isWest ? 5 : (longX ? 142 : 146);
    const xB = isWest ? (longX ? 17 : 13) : 154;
    const zA = isNorth ? 5 : (longX ? 146 : 142);
    const zB = isNorth ? (longX ? 13 : 17) : 154;
    g.box(xA, qy, zA, xB, qy + 7, zB, pal.brightLimestone, 'ashlar');
  }
  if (qxBase < 0 || qzBase < 0) g.clear(0, 0, 0);

  // Mid-height dressed stringcourse & corbelled upper cornice supporting full-width parapet walk!
  const exMin = isWest ? 6 : 0;
  const exMax = isWest ? QUAD_W - 1 : 153;
  const ezMin = isNorth ? 6 : 0;
  const ezMax = isNorth ? QUAD_D - 1 : 153;
  g.box(isWest ? 6 : 152, 58, ezMin, isWest ? 7 : 153, 60, ezMax, pal.brightLimestoneZY, 'ashlar');
  g.box(exMin, 58, isNorth ? 6 : 152, exMax, 60, isNorth ? 7 : 153, pal.brightLimestone, 'ashlar');

  // Corbel brackets along outer top cornice (y = 95..99)
  for (let u = 8; u < QUAD_W - 6; u += 12) {
    if (isWest) g.box(3, 95, Math.max(spanZ0, u), 6, 99, Math.min(spanZ1, u + 3), pal.brightLimestoneZY, 'ashlar');
    else g.box(153, 95, Math.max(spanZ0, u), 156, 99, Math.min(spanZ1, u + 3), pal.brightLimestoneZY, 'ashlar');
    if (isNorth) g.box(Math.max(spanX0, u), 95, 3, Math.min(spanX1, u + 3), 99, 6, pal.brightLimestone, 'ashlar');
    else g.box(Math.max(spanX0, u), 95, 153, Math.min(spanX1, u + 3), 99, 156, pal.brightLimestone, 'ashlar');
  }

  // Top inspection parapet walk paving returning to full 20m x 20m envelope (y = 100..103)
  g.box(px0, SPILL_RIM_VOX, 0, px1, WALK_DECK_VOX, QUAD_D - 1, pal.limestoneXZ, 'ashlar');
  g.box(0, SPILL_RIM_VOX, pz0, QUAD_W - 1, WALK_DECK_VOX, pz1, pal.limestoneXZ, 'ashlar');
  // Bright limestone spill-rim inner & outer coping edges
  const innerX = isWest ? 30 : 128;
  const innerZ = isNorth ? 30 : 128;
  g.box(innerX, SPILL_RIM_VOX, 0, innerX + 1, WALK_DECK_VOX, QUAD_D - 1, pal.brightLimestoneXZ, 'ashlar');
  g.box(0, SPILL_RIM_VOX, innerZ, QUAD_W - 1, WALK_DECK_VOX, innerZ + 1, pal.brightLimestoneXZ, 'ashlar');
  g.box(isWest ? 0 : 158, SPILL_RIM_VOX + 1, 0, isWest ? 1 : 159, WALK_DECK_VOX, QUAD_D - 1, pal.brightLimestoneXZ, 'ashlar');
  g.box(0, SPILL_RIM_VOX + 1, isNorth ? 0 : 158, QUAD_W - 1, WALK_DECK_VOX, isNorth ? 1 : 159, pal.brightLimestoneXZ, 'ashlar');

  // Undulating exterior base moss/damp + interior dry basin mineral high-water line (ZERO static water!)
  const innerWallX = isWest ? 31 : 128;
  const innerWallZ = isNorth ? 31 : 128;
  for (let u = 0; u < QUAD_W; u += 2) {
    const wu = u + xOffW;
    const wz = u + zOffW;
    const waveX = Math.round(Math.sin(wu * 0.14) * 2.0 + Math.cos(wu * 0.29) * 1.0);
    const waveZ = Math.round(Math.sin(wz * 0.14) * 2.0 + Math.cos(wz * 0.29) * 1.0);
    const uEnd = Math.min(QUAD_W - 1, u + 1);
    // Exterior plinth moss weathering
    const mossZTop = Math.max(4, Math.min(14, 9 + waveX));
    const mossXTop = Math.max(4, Math.min(14, 9 + waveZ));
    g.box(u, 0, isNorth ? 0 : 158, uEnd, mossZTop, isNorth ? 1 : 159, pal.mossPlinth, 'stone');
    g.box(isWest ? 0 : 158, 0, u, isWest ? 1 : 159, mossXTop, uEnd, pal.mossPlinthZY, 'stone');
    // Interior dry basin lower damp stone & pale lime-mineral high-water mark (y ~ 87..91)
    if (u >= 31 && u <= 128 || (!isWest && u < 128) || (isWest && u > 31)) {
      const dampY = 27 + waveX;
      const minY = 88 + Math.round(Math.sin(wu * 0.19) * 1.3);
      g.box(u, FLOOR_TOP_VOX + 1, innerWallZ, uEnd, dampY, innerWallZ, pal.darkBasinStone, 'stone');
      g.box(u, minY, innerWallZ, uEnd, minY + 2, innerWallZ, pal.mineralLine, 'stone');
    }
    if ((isNorth && u > 31) || (!isNorth && u < 128)) {
      const dampY = 27 + waveZ;
      const minY = 88 + Math.round(Math.cos(wz * 0.19) * 1.3);
      g.box(innerWallX, FLOOR_TOP_VOX + 1, u, innerWallX, dampY, uEnd, pal.darkBasinStoneZY, 'stone');
      g.box(innerWallX, minY, u, innerWallX, minY + 2, uEnd, pal.mineralLineZY, 'stone');
    }
  }

  // Internal dry-basin masonry counterfort pilasters along inner reservoir walls
  const inX0 = isWest ? 31 : 125;
  const inX1 = isWest ? 34 : 128;
  const inZ0 = isNorth ? 31 : 125;
  const inZ1 = isNorth ? 34 : 128;
  for (const cu of [64, 112]) {
    if ((isNorth && cu > 36) || (!isNorth && cu < 122)) {
      g.box(inX0, FLOOR_TOP_VOX + 1, cu - 3, inX1, SPILL_RIM_VOX - 1, cu + 3, pal.limestoneZY, 'ashlar');
    }
    if ((isWest && cu > 36) || (!isWest && cu < 122)) {
      g.box(cu - 3, FLOOR_TOP_VOX + 1, inZ0, cu + 3, SPILL_RIM_VOX - 1, inZ1, pal.limestone, 'ashlar');
    }
  }

  // 3. Outer facade architectural relief (PROUD steppedPier buttresses & deep blind archRing arches!)
  // steppedPier(half=5) projects d_max = half + 2 = 7 vox -> plane 7 reaches 0, plane 152 reaches 159!
  const xFace = isWest ? 'left' : 'right';
  const xPlane = isWest ? 7 : 152;
  const zFace = isNorth ? 'rear' : 'front';
  const zPlane = isNorth ? 7 : 152;

  stampOuterWallRelief(g, xFace, xPlane, pal, -1);
  // On South wall keep center spillway clear of blind arches
  const skipSouthArch = !isNorth ? (isWest ? 112 : 48) : -1;
  stampOuterWallRelief(g, zFace, zPlane, pal, skipSouthArch);

  // 4. Perimeter Stone Balustrades & Outer Corner Beacon Lanterns
  const bxOuter = isWest ? 2 : 153;
  const bzOuter = isNorth ? 2 : 153;
  stampBalustradeSegment(g, bxOuter, 14, bxOuter + 4, 145, pal);
  if (isNorth) {
    stampBalustradeSegment(g, 14, bzOuter, 145, bzOuter + 4, pal);
  } else if (isWest) {
    stampBalustradeSegment(g, 14, bzOuter, 100, bzOuter + 4, pal);
  } else {
    stampBalustradeSegment(g, 59, bzOuter, 145, bzOuter + 4, pal);
  }

  // Outer corner lantern pedestal reaching y = 127 (8.0m)
  const cornerX = isWest ? 10 : 149;
  const cornerZ = isNorth ? 10 : 149;
  stampCornerLantern(g, cornerX, cornerZ, WALK_DECK_VOX + 1, pal);

  // Inner basin vertical tide-gauge board & iron maintenance ladder on West/East inner walls
  const gaugeX = isWest ? 31 : 128;
  g.box(gaugeX, FLOOR_TOP_VOX + 4, 80, gaugeX, SPILL_RIM_VOX - 4, 83, pal.darkTimber, 'timber');
  for (let m = 1; m <= 5; m += 1) {
    g.box(gaugeX, FLOOR_TOP_VOX + m * 16, 80, gaugeX, FLOOR_TOP_VOX + m * 16 + 1, 83, pal.brass, 'brass');
  }
  // Iron maintenance ladder beside tide gauge (z = 92..98)
  const ladX = isWest ? 32 : 127;
  g.box(ladX, FLOOR_TOP_VOX + 2, 92, ladX, WALK_DECK_VOX + 2, 92, pal.iron, 'iron');
  g.box(ladX, FLOOR_TOP_VOX + 2, 98, ladX, WALK_DECK_VOX + 2, 98, pal.iron, 'iron');
  for (let ly = FLOOR_TOP_VOX + 6; ly <= WALK_DECK_VOX; ly += 6) {
    g.box(ladX, ly, 92, ladX, ly, 98, pal.ironMid, 'iron');
  }

  // 5. North Mountain Spring Intake Arch Niche (centered on x_world = 0, inner north wall)
  if (isNorth) {
    const inX0 = isWest ? 136 : 0;
    const inX1 = isWest ? 159 : 23;
    // Recessed arched mountain spring intake opening (solid outer backing kept at z = 0..15)
    g.clearBox(inX0, 48, 16, inX1, 78, 31);
    g.box(inX0, 78, 27, inX1, 82, 32, pal.brightLimestone, 'ashlar');
    // Flanking limestone intake piers
    const ipX0 = isWest ? 131 : 24;
    const ipX1 = isWest ? 135 : 28;
    g.box(ipX0, 44, 27, ipX1, 82, 32, pal.brightLimestone, 'ashlar');
    // Iron intake trash-rack bars + horizontal tie bars
    for (let ix = inX0 + 3; ix <= inX1 - 3; ix += 5) {
      g.box(ix, 48, 27, ix, 77, 27, pal.iron, 'iron');
    }
    g.box(inX0, 58, 27, inX1, 59, 27, pal.ironMid, 'iron');
    g.box(inX0, 68, 27, inX1, 69, 27, pal.ironMid, 'iron');
    // Intake valve pedestal with brass handwheel on north parapet deck
    const vx = isWest ? 148 : 11;
    g.box(vx - 3, WALK_DECK_VOX + 1, 14, vx + 3, WALK_DECK_VOX + 8, 20, pal.limestone, 'ashlar');
    g.box(vx - 1, WALK_DECK_VOX + 9, 16, vx + 1, WALK_DECK_VOX + 14, 18, pal.iron, 'iron');
    g.box(vx - 4, WALK_DECK_VOX + 14, 13, vx + 4, WALK_DECK_VOX + 15, 21, pal.brass, 'brass');
    g.clearBox(vx - 2, WALK_DECK_VOX + 14, 15, vx + 2, WALK_DECK_VOX + 15, 19);
  }

  // 6. South Master Sluice Gatehouse Pavilion & Grand Arched Dry Outflow Spillway (sw + se center seam)
  if (!isNorth) {
    const spX0 = isWest ? 136 : 0;   // 3.0m wide dry outflow spillway (x_world in [-1.5, +1.5])
    const spX1 = isWest ? 159 : 23;
    // Carve dry outflow spillway channel through lower south wall (y = 16..56, z = 128..159)
    g.clearBox(spX0, FLOOR_TOP_VOX + 1, 128, spX1, 56, 159);
    // Semicircular arched spillway vault crown (y = 56..74)
    for (let x = spX0; x <= spX1; x += 1) {
      const dx = isWest ? (x - 159.5) : (x + 0.5);
      const r2 = 24 * 24 - dx * dx;
      if (r2 > 0) {
        const h = Math.floor(Math.sqrt(r2));
        if (h > 0) g.clearBox(x, 56, 128, x, Math.min(76, 54 + h), 159);
      }
      // Dressed voussoir arch ring framing the outer South spillway mouth (z = 152..158)
      const rOut2 = 29 * 29 - dx * dx;
      if (rOut2 > 0) {
        const hOut = Math.floor(Math.sqrt(rOut2));
        const hIn = r2 > 0 ? Math.floor(Math.sqrt(r2)) : 0;
        if (hOut > hIn) {
          const isKey = Math.abs(dx) <= 4;
          g.box(x, 54 + hIn, 152, x, 54 + hOut + (isKey ? 2 : 0), isKey ? 159 : 157, isKey ? pal.brightLimestone : pal.limestone, 'ashlar');
        }
      }
    }
    // Dressed limestone spillway sill, stepped flanking hydraulic piers & iron gate-guide slot
    g.box(spX0, FLOOR_TOP_VOX, 128, spX1, FLOOR_TOP_VOX, 159, pal.brightLimestoneXZ, 'ashlar');
    const jambX0 = isWest ? 128 : 24;
    const jambX1 = isWest ? 135 : 31;
    g.box(jambX0, FLOOR_TOP_VOX + 1, 128, jambX1, 78, 158, pal.brightLimestone, 'ashlar');
    g.box(isWest ? 135 : 24, FLOOR_TOP_VOX + 1, 134, isWest ? 135 : 24, WALK_DECK_VOX, 138, pal.iron, 'iron');

    // Dry circular governor turbine sump curb at (x_world = 0, z_world = 6.5m => z_local = 104)
    for (let x = 0; x < QUAD_W; x += 1) {
      for (let z = 76; z <= 127; z += 1) {
        const dx = isWest ? (x - 159.5) : (x + 0.5);
        const dz = z - 103.5;
        const r = Math.hypot(dx, dz);
        if (r <= 28 && r >= 24) {
          g.box(x, FLOOR_TOP_VOX + 1, z, x, FLOOR_TOP_VOX + 3, z, pal.brightLimestoneXZ, 'ashlar');
          if (r <= 25.4) {
            g.box(x, FLOOR_TOP_VOX + 4, z, x, FLOOR_TOP_VOX + 4, z, pal.brass, 'brass');
          }
        }
      }
    }
    // Iron central governor footstep bearing block on dry floor
    g.box(isWest ? 156 : 0, FLOOR_TOP_VOX + 1, 100, isWest ? 159 : 3, FLOOR_TOP_VOX + 5, 107, pal.iron, 'iron');

    // Grand Tier 5 Master Sluice Gatehouse Pavilion on South parapet walk (y = 104..127 => 8.0m)
    const px0 = isWest ? 104 : 0;
    const px1 = isWest ? 159 : 55;
    const pz0 = 122;
    const pz1 = 158;
    const outerPierX0 = isWest ? 104 : 48;
    const outerPierX1 = isWest ? 111 : 55;
    const midPierX0 = isWest ? 130 : 24;
    const midPierX1 = isWest ? 135 : 29;

    // Classical limestone colonnade piers (outer corner piers + flanking inner winch piers)
    for (const [cx0, cx1] of [[outerPierX0, outerPierX1], [midPierX0, midPierX1]]) {
      g.box(cx0, WALK_DECK_VOX + 1, pz0, cx1, 115, pz0 + 6, pal.limestone, 'ashlar');
      g.box(cx0, WALK_DECK_VOX + 1, pz1 - 6, cx1, 115, pz1, pal.limestone, 'ashlar');
      // Molded pier bases & capitals
      g.box(cx0 - 1, WALK_DECK_VOX + 1, pz0 - 1, cx1 + 1, WALK_DECK_VOX + 2, pz0 + 7, pal.brightLimestone, 'ashlar');
      g.box(cx0 - 1, WALK_DECK_VOX + 1, pz1 - 7, cx1 + 1, WALK_DECK_VOX + 2, pz1 + 1, pal.brightLimestone, 'ashlar');
      g.box(cx0 - 1, 114, pz0 - 1, cx1 + 1, 115, pz0 + 7, pal.brightLimestone, 'ashlar');
      g.box(cx0 - 1, 114, pz1 - 7, cx1 + 1, 115, pz1 + 1, pal.brightLimestone, 'ashlar');
    }

    // Sculpted entablature, timber ceiling coffers & bronze frieze ring (y = 116..118)
    g.box(px0, 116, pz0, px1, 118, pz1, pal.brightLimestone, 'ashlar');
    g.clearBox(px0 + (isWest ? 6 : 0), 116, pz0 + 6, px1 - (isWest ? 0 : 6), 117, pz1 - 6);
    g.box(px0 + (isWest ? 6 : 0), 117, pz0 + 6, px1 - (isWest ? 0 : 6), 118, pz1 - 6, pal.darkTimber, 'timber');
    g.box(px0, 117, pz1, px1, 117, pz1, pal.brass, 'brass');
    g.box(px0, 117, pz0, px1, 117, pz0, pal.brass, 'brass');

    // Heavy iron winch gantry beam, brass master winch drum & twin spoked handwheels inside pavilion
    g.box(px0 + (isWest ? 6 : 0), 115, 134, px1 - (isWest ? 0 : 6), 116, 138, pal.iron, 'iron');
    const wxA = isWest ? 148 : 0;
    const wxB = isWest ? 159 : 11;
    g.box(wxA, WALK_DECK_VOX + 1, 133, wxB, WALK_DECK_VOX + 9, 139, pal.iron, 'iron');
    g.box(isWest ? 152 : 0, WALK_DECK_VOX + 4, 134, isWest ? 159 : 7, WALK_DECK_VOX + 11, 138, pal.brass, 'brass');
    g.box(isWest ? 156 : 0, WALK_DECK_VOX - 2, 135, isWest ? 159 : 3, WALK_DECK_VOX + 13, 137, pal.brass, 'brass');
    // Spoked brass master handwheel mounted on side of winch gantry
    const wheelX = isWest ? 146 : 13;
    g.box(wheelX, WALK_DECK_VOX + 4, 132, wheelX + 1, WALK_DECK_VOX + 11, 140, pal.brass, 'brass');
    g.clearBox(wheelX, WALK_DECK_VOX + 6, 134, wheelX + 1, WALK_DECK_VOX + 9, 138);

    // Deep sea-slate pitched pavilion roof (y = 119..126) + bronze acroteria & brass ridge crest to y = 127 (8.0000m)
    const cz = (pz0 + pz1) / 2; // 140
    for (let z = pz0 - 2; z <= pz1 + 2; z += 1) {
      const dist = Math.abs(z - cz);
      const ry = 126 - Math.round(dist * 0.40);
      const rBot = Math.max(119, ry - 2);
      g.box(px0 - (isWest ? 2 : 0), rBot, z, px1 + (isWest ? 0 : 2), ry, z, pal.slateRoof, 'tile');
    }
    // Brass ridge cap & corner acroteria reaching exact y = 127 (8.0000m)
    g.box(px0, 126, 139, px1, 127, 141, pal.brass, 'brass');
    const acroX = isWest ? px0 : px1;
    g.box(acroX - 1, 120, pz0 - 1, acroX + 1, 122, pz0 + 1, pal.brass, 'brass');
    g.box(acroX - 1, 120, pz1 - 1, acroX + 1, 122, pz1 + 1, pal.brass, 'brass');

    // Flanking hydraulic pier sconces beside grand South outflow spillway arch
    const sconceX = isWest ? 131 : 28;
    g.box(sconceX - 1, 46, 156, sconceX + 1, 48, 159, pal.iron, 'iron');
    g.box(sconceX - 1, 49, 157, sconceX + 1, 54, 159, pal.emissive, 'emissive_rune');
    g.box(sconceX - 2, 55, 156, sconceX + 2, 56, 159, pal.brass, 'brass');

    // Mullioned bronze-and-iron pavilion signal lanterns (replaces old flat yellow rectangles!)
    const lx = isWest ? 120 : 39;
    g.box(lx - 5, 106, pz1 - 3, lx + 5, 114, pz1 - 1, pal.iron, 'iron');
    g.box(lx - 4, 107, pz1 - 3, lx + 4, 113, pz1 - 1, pal.emissive, 'emissive_rune');
    g.box(lx - 1, 107, pz1 - 1, lx, 113, pz1 - 1, pal.iron, 'iron');
    g.box(lx - 4, 110, pz1 - 1, lx + 4, 110, pz1 - 1, pal.iron, 'iron');
    g.box(lx - 5, 114, pz1 - 4, lx + 5, 115, pz1, pal.brass, 'brass');
  }

  return g;
}

function buildMasterSluiceGateGrid(pal) {
  // 3.0m wide (48 vox X) x 3.5m tall (56 vox Y) x 0.5m thick (8 vox Z)
  const g = createSemanticGrid(48, 56, 8);
  // Heavy forged-iron sluice plate
  g.box(2, 0, 2, 45, 48, 5, pal.iron, 'iron');
  // Perimeter & vertical stiffening ribs with ironMid rivets
  g.box(0, 0, 1, 47, 3, 6, pal.iron, 'iron');
  g.box(0, 45, 1, 47, 48, 6, pal.iron, 'iron');
  for (const rx of [0, 15, 31, 46]) {
    g.box(rx, 0, 1, rx + 1, 48, 6, pal.iron, 'iron');
  }
  for (const ry of [16, 32]) {
    g.box(1, ry, 1, 46, ry + 2, 6, pal.ironMid, 'iron');
  }
  // Sculpted brass Acropolis crest plate & twin vertical threaded lift screws rising to y = 55
  g.box(18, 19, 1, 29, 29, 6, pal.brass, 'brass');
  g.box(21, 22, 0, 26, 26, 7, pal.iron, 'iron');
  g.box(22, 23, 0, 25, 25, 7, pal.brass, 'brass');
  for (let sy = 48; sy <= 55; sy += 1) {
    const w = sy % 2 === 0 ? 1 : 0;
    g.box(11 - w, sy, 3, 13 + w, sy, 4, pal.brass, 'brass');
    g.box(34 - w, sy, 3, 36 + w, sy, 4, pal.brass, 'brass');
  }
  return g;
}

function buildGovernorWheelGrid(pal) {
  // 3.0m diameter (48 x 48 XZ) x 1.5m tall (24 vox Y) horizontal brass-and-timber governor wheel
  const d = 48;
  const h = 24;
  const g = createSemanticGrid(d, h, d);
  const c = 23.5;

  for (let x = 0; x < d; x += 1) {
    for (let z = 0; z < d; z += 1) {
      const r = Math.hypot(x - c, z - c);
      // Outer brass shroud rings (top & bottom of turbine blades)
      if (r <= 23.5 && r >= 20.2) {
        g.box(x, 3, z, x, 5, z, pal.brass, 'brass');
        g.box(x, 14, z, x, 16, z, pal.brass, 'brass');
      }
      // Mid-radius forged-iron structural spider ring
      if (r <= 13.0 && r >= 11.4) {
        g.box(x, 8, z, x, 10, z, pal.ironMid, 'iron');
      }
      // Central forged-iron hub & vertical governor spindle
      if (r <= 5.2) {
        g.box(x, 0, z, x, h - 1, z, r <= 2.5 ? pal.iron : pal.brass, r <= 2.5 ? 'iron' : 'brass');
      }
    }
  }

  // 8 curved/angled oak turbine blades/buckets between r = 5..22, y = 4..15
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI * 2) / 8;
    for (let r = 5; r <= 22; r += 0.65) {
      const sweep = theta + ((r - 5) / 17) * 0.22;
      const bx = Math.round(c + r * Math.cos(sweep));
      const bz = Math.round(c + r * Math.sin(sweep));
      g.box(bx, 4, bz, bx, 15, bz, pal.timber, 'timber');
      if (r >= 18) {
        const lx = Math.round(c + r * Math.cos(sweep + 0.08));
        const lz = Math.round(c + r * Math.sin(sweep + 0.08));
        g.box(lx, 4, lz, lx, 15, lz, pal.brass, 'brass');
      }
    }
  }

  return g;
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

function mergeBuffersFast(partsList) {
  const totals = new Map();
  for (const part of partsList) {
    for (const buf of part.buffers) {
      let t = totals.get(buf.materialKey);
      if (!t) {
        t = { vertexCount: 0, indexCount: 0, quadCount: 0, triangleCount: 0 };
        totals.set(buf.materialKey, t);
      }
      t.vertexCount += buf.vertexCount;
      t.indexCount += buf.indices.length;
      t.quadCount += buf.quadCount;
      t.triangleCount += buf.triangleCount;
    }
  }

  const accMap = new Map();
  for (const [matKey, t] of totals.entries()) {
    accMap.set(matKey, {
      materialKey: matKey,
      positions: new Float32Array(t.vertexCount * 3),
      normals: new Float32Array(t.vertexCount * 3),
      colors: new Float32Array(t.vertexCount * 3),
      indices: t.vertexCount > 65535 ? new Uint32Array(t.indexCount) : new Uint16Array(t.indexCount),
      vCursor: 0,
      iCursor: 0,
      vertexCount: t.vertexCount,
      quadCount: t.quadCount,
      triangleCount: t.triangleCount,
    });
  }

  for (const part of partsList) {
    const { x: ox, y: oy, z: oz } = part.localOffset;
    for (const buf of part.buffers) {
      const acc = accMap.get(buf.materialKey);
      const baseV = acc.vCursor;
      const vOff = baseV * 3;
      const pos = buf.positions;
      const dstPos = acc.positions;
      for (let i = 0; i < pos.length; i += 3) {
        dstPos[vOff + i] = pos[i] + ox;
        dstPos[vOff + i + 1] = pos[i + 1] + oy;
        dstPos[vOff + i + 2] = pos[i + 2] + oz;
      }
      acc.normals.set(buf.normals, vOff);
      acc.colors.set(buf.colors, vOff);

      const srcIdx = buf.indices;
      const dstIdx = acc.indices;
      const iOff = acc.iCursor;
      for (let i = 0; i < srcIdx.length; i += 1) {
        dstIdx[iOff + i] = srcIdx[i] + baseV;
      }
      acc.vCursor += buf.vertexCount;
      acc.iCursor += srcIdx.length;
    }
  }

  const merged = [];
  for (const acc of accMap.values()) {
    merged.push({
      materialKey: acc.materialKey,
      positions: acc.positions,
      normals: acc.normals,
      colors: acc.colors,
      indices: acc.indices,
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

  // 4 Seamless Reservoir Quadrants (10m x 8m x 10m each)
  const quadSpecs = [
    { name: 'reservoir_quad_nw', isWest: true, isNorth: true, offset: { x: -5, y: 0, z: -5 } },
    { name: 'reservoir_quad_ne', isWest: false, isNorth: true, offset: { x: 5, y: 0, z: -5 } },
    { name: 'reservoir_quad_sw', isWest: true, isNorth: false, offset: { x: -5, y: 0, z: 5 } },
    { name: 'reservoir_quad_se', isWest: false, isNorth: false, offset: { x: 5, y: 0, z: 5 } },
  ];

  const allPartNodes = [];
  for (const q of quadSpecs) {
    const gQuad = buildReservoirQuadrantGrid(pal, q.isWest, q.isNorth);
    ctx.inspectGrid?.(gQuad, q.name);
    const hQuad = buildCraftAssetHandle(`${id}_${q.name}`, gQuad, {
      lodLevel,
      pivotOrigin: 'feet_bottom_center',
    });
    allPartNodes.push(buildPartGroupNode(q.name, hQuad, q.offset, {
      role: 'structural_quadrant',
    }));
  }

  // Kinetic Part 1: Vertical Iron-and-Brass Master Sluice Gate
  const gGate = buildMasterSluiceGateGrid(pal);
  ctx.inspectGrid?.(gGate, 'kp_master_reservoir_sluice_gate');
  const hGate = buildCraftAssetHandle('kp_master_reservoir_sluice_gate', gGate, {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_master_reservoir_sluice_gate', hGate, SLUICE_GATE_PIVOT, {
    role: 'kinetic_sluice_gate',
    kineticPart: kineticParts[0],
  }));

  // Kinetic Part 2: 3.0m Brass-and-Timber Outflow Governor Wheel
  const gGov = buildGovernorWheelGrid(pal);
  ctx.inspectGrid?.(gGov, 'kp_reservoir_sluice_governor');
  const hGov = buildCraftAssetHandle('kp_reservoir_sluice_governor', gGov, {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_reservoir_sluice_governor', hGov, GOVERNOR_PIVOT, {
    role: 'kinetic_hydro_rotor',
    kineticPart: kineticParts[1],
  }));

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[20,8,20],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":8,"hz":8,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  return handle;
}
