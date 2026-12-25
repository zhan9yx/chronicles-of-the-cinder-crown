/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc07_module.js
 * MC-07: Terraced Waterwheel Millhouse (Pilot Port Hydro Megacity Stage-2 Kit).
 *
 * High-craft 0.0625m micro-voxel assembly (16m x 16m x 14m):
 *  - millhouse_structure: 16m x 14m x 16m (256x224x256) terraced 2-story millhouse,
 *    dry elevated headrace flume chute, and dry closed-shell masonry wheel pit.
 *  - kp_mill_waterwheel: 6.0m diameter timber-and-iron overshot waterwheel (16 buckets)
 *    seated cleanly inside the dry wheel pit on X-axis drive shaft.
 *  - kp_mill_crown_gear: Interior timber-and-brass millstone crown gear assembly.
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - Closed-shell dry headrace chute and wheel pit (closedShell: true, initialMass: 0, zero water voxels).
 *  - Canonical semantic material keys only (stone, ashlar, plaster, timber, tile, iron, brass, emissive_rune).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, lockRoof, paint, windowBay } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-07';
export const entryId = 'mc07_terraced_waterwheel_millhouse';

const VS = 0.0625; // 1 / 16 m
const DIM_X = 256; // 16.0 m
const DIM_Y = 224; // 14.0 m
const DIM_Z = 256; // 16.0 m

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

// Waterwheel pivot: x_vox = 27 (-6.3125 m), y_vox = 60 (3.75 m), z_vox = 128 (0.0 m)
const WHEEL_PIVOT = Object.freeze({ x: -6.3125, y: 3.75, z: 0.0 });
const CROWN_GEAR_PIVOT = Object.freeze({ x: -2.0, y: 2.25, z: 0.0 });

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_mill_headrace_chute',
      closedShell: true,
      initialMass: 0,
      capacityL: 4200,
      spillRimY: 7.75,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['sluice_inlet', 'overshot_lip', 'bypass_spillway']),
    }),
    Object.freeze({
      id: 'fc_mill_wheel_pit',
      closedShell: true,
      initialMass: 0,
      capacityL: 38000,
      spillRimY: 2.5,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['chute_drop_in', 'tailrace_out', 'pit_drain']),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_mill_sluice_gate',
      upstream: 'west_gorge_river',
      gate: 'timber_sluice',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([
    Object.freeze({
      id: 'hr_mill_overshot_wheel',
      diameterM: 6.0,
      bladeRadiusM: 3.0,
      bucketCount: 16,
      pivot: WHEEL_PIVOT,
      axis: Object.freeze([1, 0, 0]),
      load: 'main_millstone_pair',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_mill_waterwheel',
    node: 'kp_mill_waterwheel',
    mode: 'rotate',
    driveMode: 'hydro_torque',
    axis: Object.freeze([1, 0, 0]),
    speedRadPerSec: 0.65,
    pivot: WHEEL_PIVOT,
    diameterM: 6.0,
    bucketCount: 16,
    description: '6.0m diameter timber-and-iron overshot waterwheel with 16 buckets seated in dry wheel pit.',
  }),
  Object.freeze({
    id: 'kp_mill_crown_gear',
    node: 'kp_mill_crown_gear',
    mode: 'rotate',
    driveMode: 'hydro_torque',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 1.3,
    pivot: CROWN_GEAR_PIVOT,
    description: 'Interior spoked timber-and-brass millstone crown gear driven by main waterwheel axle.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneId: 'Zone C',
  landmarkRefs: Object.freeze(['L08', 'L10']),
  tierRange: Object.freeze(['Tier 2']),
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 14 }),
  origin: 'bottom_center',
  subParts: Object.freeze(['millhouse_structure', 'kp_mill_waterwheel', 'kp_mill_crown_gear']),
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryPit: true,
  hasStaticWaterVoxels: false,
  hasBakedWaterVoxels: false,
  interiorDepth: 'FULL_INTERIOR',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mill_south_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.0, z: 7.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.0, z: 5.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.0, z: 7.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_mill_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.3125, y: 7.75, z: -2.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.3125, y: 7.75, z: -1.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.3125, y: 7.75, z: -2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_mill_waterwheel_rotor',
    part: 'kp_mill_waterwheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.3125, y: 2.5, z: 3.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: WHEEL_PIVOT.x, y: WHEEL_PIVOT.y, z: WHEEL_PIVOT.z }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.3125, y: 2.5, z: 3.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_mill_grind_station',
    part: 'kp_mill_crown_gear',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 1.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 1.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 1.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([4.5, 3.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'courtyard_primary',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'terraced_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_alley_and_headrace',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'headrace_viaduct_join',
    }),
    Object.freeze({
      side: 'left',
      kind: 'millrace_flume_edge',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'retaining_wheel_pit',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_chimney_flank',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'terraced_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_mill_south_entry',
      portId: 'port_mill_south_entry',
      role: 'primary_mill_courtyard_door',
      at: Object.freeze([1.25, 1.0, 5.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.625,
      clearHeightM: 2.5625,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_mill_north_grain_service',
      portId: null,
      role: 'rear_grain_delivery_door',
      at: Object.freeze([1.125, 1.0, -6.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: 1.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc07_mill_terrace_full',
      minX: -8.0,
      maxX: 8.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 1.0,
      profile: 'terraced_gorge_mill_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'gorge_plinth_and_wheel_pit_damp',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 2.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ground_sandstone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.0, 5.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_half_timber_loft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([5.5, 9.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'terracotta_gable_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_terracotta_barrel_roof_tiles',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([9.0, 14.0]),
      faces: Object.freeze(['front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mill_entry_lantern', kind: 'lantern', at: Object.freeze([2.875, 2.875, 6.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.875 }),
    Object.freeze({ id: 'fix_mill_sack_hoist_boom', kind: 'hoist_pulley', at: Object.freeze([1.25, 10.625, 7.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 9.625 }),
    Object.freeze({ id: 'fix_mill_sluice_wheel', kind: 'sluice_control', at: Object.freeze([-6.3125, 9.0, -1.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.25 }),
    Object.freeze({ id: 'fix_mill_rear_canopy_lantern', kind: 'lantern', at: Object.freeze([2.5, 3.125, -6.5]), normal: Object.freeze([0, 0, -1]), clearanceM: 2.125 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_mill_south_entry',
      kind: 'door',
      socket: 'sock_mill_south_entry',
      at: Object.freeze([1.25, 1.0, 5.75]),
    }),
    Object.freeze({
      id: 'port_mill_sluice_gate',
      kind: 'control',
      socket: 'sock_mill_sluice_gate',
      at: Object.freeze([-6.3125, 7.75, -1.5]),
    }),
    Object.freeze({
      id: 'port_mill_waterwheel_rotor',
      kind: 'clue',
      socket: 'sock_mill_waterwheel_rotor',
      node: 'kp_mill_waterwheel',
      at: Object.freeze([WHEEL_PIVOT.x, WHEEL_PIVOT.y, WHEEL_PIVOT.z]),
    }),
    Object.freeze({
      id: 'port_mill_grind_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_mill_grind_station',
      node: 'kp_mill_crown_gear',
      at: Object.freeze([-1.2, 1.0, 0.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '阶梯水车磨坊主体',
  nameEn: 'Terraced Waterwheel Millhouse',
  tierRange: Object.freeze(['Tier 2']),
  zoneId: 'Zone C',
  landmarkRefs: Object.freeze(['L08', 'L10']),
  nominalSizeM: Object.freeze([16, 16, 14]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryPit: true,
  hasBakedWaterVoxels: false,
  interiorDepth: 'FULL_INTERIOR',
  architectureMetricsM: Object.freeze({
    footprintX: 16.0,
    footprintZ: 16.0,
    peakHeightY: 14.0,
    groundStoryHeightM: 4.5,
    upperLoftHeightM: 3.5,
    roofPitchDeg: 36.1,
    doorWidthM: 2.0,
    doorHeightM: 2.75,
    wheelDiameterM: 6.0,
    headraceSpillRimY: 7.75,
    wheelPitSpillRimY: 2.5,
  }),
  semanticMaterials: Object.freeze({
    stone: 'Gorge basalt foundation terrace, wheel pit bed, retaining walls, and headrace piers',
    ashlar: 'Warm sandstone ashlar ground-story walls, millrace arches, stepped buttresses, and chimney stack',
    plaster: 'Warm lime-plaster upper milling loft infill walls',
    timber: 'Heavy oak half-timber framing, overshot waterwheel buckets/spokes, loft joists, stairs, and hoist beam',
    tile: 'Terracotta clay roof tiles on steep 36-degree gable roof and hoist dormer',
    iron: 'Forged iron waterwheel tire rims, axle bearings, hoist pulley, sluice hardware, and chimney cap',
    brass: 'Sluice lift screw, crown gear teeth, axle collars, and ridge weathervane finial',
    emissive_rune: 'Warm amber lit milling-loft windows and courtyard entry lantern',
  }),
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'terraced_waterwheel_millhouse',
  name: '阶梯水车磨坊主体',
  nameEn: 'Terraced Waterwheel Millhouse',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone C',
  landmarkRefs: moduleMeta.landmarkRefs,
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -8.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 8.0, y: 14.0, z: 8.0 }),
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
    stone: paint('ashlar', 0x676b70, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.085 }),
    stoneSide: paint('ashlar', 0x676b70, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.085 }),
    darkStone: paint('ashlar', 0x4c5157, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.085 }),
    darkStoneSide: paint('ashlar', 0x4c5157, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.085 }),
    mossStone: paint('ashlar', 0x4b5748, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.095 }),
    mossStoneSide: paint('ashlar', 0x4b5748, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.095 }),
    courtyardFlag: paint('ashlar', 0xa69479, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.085 }),
    courtyardBorder: paint('ashlar', 0x767067, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.075 }),
    sandstone: paint('ashlar', 0xb69c78, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.09 }),
    sandstoneSide: paint('ashlar', 0xb69c78, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.09 }),
    trimSandstone: paint('ashlar', 0xccb594, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.075 }),
    trimSandstoneSide: paint('ashlar', 0xccb594, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.075 }),
    jointSandstone: paint('ashlar', 0x77654d, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.07 }),
    plaster: paint('plaster', 0xdcd2be, { plane: 'xy', variance: 0.055 }),
    plasterSide: paint('plaster', 0xdcd2be, { plane: 'zy', variance: 0.055 }),
    sackLinen: paint('plaster', 0xc9b796, { plane: 'xy', variance: 0.065 }),
    timber: paint('timber', 0x6d472a),
    darkTimber: paint('timber', 0x4a2f1c),
    shutterTimber: paint('timber', 0x3f5646),
    tile: paint('tile', 0xa64e36),
    ridgeTile: paint('tile', 0x853b28),
    iron: paint('metal', 0x343a41),
    brass: paint('metal', 0xc59b46),
    emissive: 0xffcf78,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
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

function buildMillhouseStructureGrid(pal) {
  const g = createSemanticGrid(DIM_X, DIM_Y, DIM_Z);

  // =========================================================================
  // 1. TERRACED FOUNDATION PLINTH & COURTYARD APRON (full 16m x 16m base)
  // =========================================================================
  // Solid watertight base slab (y = 0..7 => 0.5m) across full 256 x 256 footprint with mossy damp base band
  g.box(0, 0, 0, DIM_X - 1, 7, DIM_Z - 1, pal.mossStone, 'stone');
  g.box(0, 0, 0, 3, 7, DIM_Z - 1, pal.mossStoneSide, 'stone');
  g.box(DIM_X - 4, 0, 0, DIM_X - 1, 7, DIM_Z - 1, pal.mossStoneSide, 'stone');
  // Raised courtyard & mill-terrace deck on east/south/north (y = 8..15 => 1.0m) with orthogonal XZ flagstone paving
  g.box(48, 8, 0, DIM_X - 1, 13, DIM_Z - 1, pal.stone, 'stone');
  g.box(52, 14, 4, DIM_X - 5, 15, DIM_Z - 5, pal.courtyardFlag, 'ashlar');
  // Dark stone perimeter walkway border inset around courtyard flags
  g.box(52, 15, 224, DIM_X - 5, 15, 229, pal.courtyardBorder, 'stone');
  g.box(52, 15, 24, DIM_X - 5, 15, 29, pal.courtyardBorder, 'stone');
  g.box(240, 15, 24, 245, 15, 229, pal.courtyardBorder, 'stone');
  // Courtyard outer low stone curb so bounds hit exact 16m x 16m cleanly
  g.box(0, 8, 0, DIM_X - 1, 10, 3, pal.trimSandstone, 'ashlar');
  g.box(0, 8, DIM_Z - 4, DIM_X - 1, 10, DIM_Z - 1, pal.trimSandstone, 'ashlar');
  g.box(DIM_X - 4, 8, 0, DIM_X - 1, 10, DIM_Z - 1, pal.trimSandstoneSide, 'ashlar');

  // =========================================================================
  // 2. DRY CLOSED-SHELL WHEEL PIT (x = 8..46, z = 64..192, y = 8..40 => 2.5m rim)
  // =========================================================================
  // Outer west retaining wall (x = 0..7) with mossy damp band along lower courses (y = 8..22)
  g.box(0, 8, 0, 7, 21, DIM_Z - 1, pal.mossStoneSide, 'stone');
  g.box(0, 22, 0, 7, 37, DIM_Z - 1, pal.stoneSide, 'stone');
  g.box(0, 38, 0, 7, 40, DIM_Z - 1, pal.trimSandstoneSide, 'ashlar');
  // North pit headwall (z = 0..63) & South pit tailrace headwall (z = 193..255)
  g.box(0, 8, 0, 55, 20, 63, pal.mossStone, 'stone');
  g.box(0, 21, 0, 55, 37, 63, pal.stone, 'stone');
  g.box(0, 8, 193, 55, 20, DIM_Z - 1, pal.mossStone, 'stone');
  g.box(0, 21, 193, 55, 37, DIM_Z - 1, pal.stone, 'stone');
  g.box(0, 38, 0, 55, 40, 63, pal.trimSandstone, 'ashlar');
  g.box(0, 38, 193, 55, 40, DIM_Z - 1, pal.trimSandstone, 'ashlar');
  // East pit retaining wall abutting millhouse (x = 47..55)
  g.box(47, 8, 64, 55, 22, 192, pal.mossStoneSide, 'stone');
  g.box(47, 23, 64, 55, 40, 192, pal.darkStoneSide, 'stone');

  // Carve completely EMPTY dry wheel pit chamber (x = 8..46, z = 64..192, y = 8..40)
  g.clearBox(8, 8, 64, 46, 40, 192);
  // Subtle mossy damp dry masonry floor inlay inside empty wheel pit (y = 7) + brass water-level gauge on pit wall
  g.box(10, 7, 66, 44, 7, 190, pal.mossStone, 'stone');
  g.box(46, 12, 186, 46, 36, 187, pal.brass, 'brass');

  // Protective timber-and-iron overlook safety railing along south wheel-pit edge (z = 195..197, y = 41..55)
  for (const rx of [10, 27, 46]) {
    g.box(rx - 1, 41, 195, rx + 1, 55, 197, pal.darkTimber, 'timber');
    g.box(rx - 1, 55, 195, rx + 1, 56, 197, pal.iron, 'iron');
  }
  g.box(10, 52, 195, 46, 54, 197, pal.timber, 'timber');
  g.box(10, 46, 196, 46, 47, 196, pal.iron, 'iron');

  // Recessed dry tailrace discharge arch in south pit headwall (solid backing kept at z = 240..255)
  g.clearBox(18, 9, 193, 36, 26, 232);
  for (let dx = -9; dx <= 9; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    if (h > 0) g.clearBox(27 + dx, 26, 193, 27 + dx, 26 + h, 232);
  }
  // Iron tailrace debris grate
  for (let gx = 20; gx <= 34; gx += 4) {
    g.box(gx, 9, 200, gx, 30, 200, pal.iron, 'iron');
  }

  // =========================================================================
  // 3. ELEVATED DRY STONE HEADRACE FLUME CHUTE (z = 0..112, y = 112..124)
  // =========================================================================
  // Two tall arched masonry aqueduct piers carrying the elevated headrace from north to overshot wheel crown
  // Pier bases at z = 8..24, z = 54..70, z = 96..108
  g.box(14, 40, 6, 40, 111, 24, pal.stone, 'stone');
  g.box(14, 40, 52, 40, 111, 70, pal.stone, 'stone');
  // Corbelled timber-and-stone trestle support near the wheel top (z = 92..106) clear of wheel rim
  g.box(16, 98, 90, 38, 111, 108, pal.sandstone, 'ashlar');
  // Spanning stone arch ribs between piers (z = 24..52 and z = 70..92)
  g.box(16, 92, 24, 38, 111, 92, pal.sandstone, 'ashlar');
  // Carve arched viaduct openings under the headrace chute
  const archSpan1 = { c: 38, r: 12, spring: 84 };
  g.clearBox(14, 41, archSpan1.c - archSpan1.r, 42, archSpan1.spring, archSpan1.c + archSpan1.r);
  for (let dz = -archSpan1.r; dz <= archSpan1.r; dz += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, archSpan1.r * archSpan1.r - dz * dz)));
    if (h > 0) g.clearBox(14, archSpan1.spring, archSpan1.c + dz, 42, archSpan1.spring + h, archSpan1.c + dz);
  }

  // Stepped piers & archRing relief on the west face of the headrace viaduct (x = 16)
  const headraceWest = wallFrame(g, 'left', 16);
  steppedPier(headraceWest, {
    center: 18,
    base: 42,
    spring: 88,
    half: 3,
    stone: pal.sandstone,
    trim: pal.trimSandstone,
  });
  steppedPier(headraceWest, {
    center: 60,
    base: 42,
    spring: 88,
    half: 3,
    stone: pal.sandstone,
    trim: pal.trimSandstone,
  });
  archRing(headraceWest, {
    center: 38,
    spring: 84,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: pal.sandstone,
    joint: pal.jointSandstone,
    key: pal.trimSandstone,
  });
  retagRegionMaterial(g, 10, 42, 10, 20, 106, 68, 'stone', 'ashlar');

  // Dry closed-shell U-trough headrace chute (y = 112..124 => 7.0m..7.75m spillRimY)
  // Solid bottom bed (y = 112..114), solid side walls (x = 16..19 and x = 35..38), solid north inlet cap (z = 0..3)
  g.box(16, 112, 0, 38, 124, 114, pal.sandstone, 'ashlar');
  // Carve completely EMPTY dry flume channel (x = 20..34, y = 115..124, z = 4..114)
  g.clearBox(20, 115, 4, 34, 124, 114);
  // Timber-lined chute spout lip extending toward overshot wheel top (z = 104..118, y = 112..120)
  g.box(19, 112, 104, 35, 113, 118, pal.darkTimber, 'timber');
  g.box(19, 114, 104, 20, 121, 118, pal.darkTimber, 'timber');
  g.box(34, 114, 104, 35, 121, 118, pal.darkTimber, 'timber');
  g.clearBox(21, 114, 104, 33, 122, 118);

  // Timber sluice gate frame & brass lift screw at z = 98
  g.box(17, 114, 96, 19, 138, 100, pal.darkTimber, 'timber');
  g.box(35, 114, 96, 37, 138, 100, pal.darkTimber, 'timber');
  g.box(17, 136, 96, 37, 139, 100, pal.darkTimber, 'timber');
  // Partially raised timber sluice board + brass screw rod & handwheel
  g.box(21, 119, 98, 33, 128, 98, pal.timber, 'timber');
  g.box(27, 128, 98, 27, 144, 98, pal.brass, 'brass');
  g.box(23, 144, 96, 31, 145, 100, pal.brass, 'brass');

  // =========================================================================
  // 4. MILLHOUSE GROUND FLOOR — HEAVY SANDSTONE ASHLAR (y = 16..88 => 4.5m story)
  // =========================================================================
  const mx0 = 60;
  const mx1 = 236;
  const mz0 = 32;
  const mz1 = 220;
  const yFloor1 = 16; // 1.0 m
  const yFloor2 = 88; // 5.5 m (4.5 m story height)
  const yPlate = 144; // 9.0 m (3.5 m upper loft height)

  // Outer sandstone ashlar shell with orthogonal side skins
  g.box(mx0, yFloor1, mz0, mx1, yFloor2, mz1, pal.sandstone, 'ashlar');
  g.box(mx0, yFloor1, mz0, mx0 + 3, yFloor2, mz1, pal.sandstoneSide, 'ashlar');
  g.box(mx1 - 3, yFloor1, mz0, mx1, yFloor2, mz1, pal.sandstoneSide, 'ashlar');
  // Hollow enterable ground floor interior (wall thickness = 8 voxels)
  g.clearBox(mx0 + 8, yFloor1 + 1, mz0 + 8, mx1 - 8, yFloor2 - 2, mz1 - 8);
  // Interior paved stone floor slab
  g.box(mx0 + 8, yFloor1, mz0 + 8, mx1 - 8, yFloor1, mz1 - 8, pal.courtyardBorder, 'stone');

  // Ground floor mossy-damp plinth sockle & top ashlar cornice belt
  g.box(mx0 - 2, yFloor1, mz0 - 2, mx1 + 2, yFloor1 + 4, mz1 + 2, pal.mossStone, 'stone');
  g.box(mx0 - 2, yFloor1 + 5, mz0 - 2, mx1 + 2, yFloor1 + 8, mz1 + 2, pal.stone, 'stone');
  g.clearBox(mx0 + 8, yFloor1 + 1, mz0 + 8, mx1 - 8, yFloor1 + 8, mz1 - 8);
  g.box(mx0 - 2, yFloor2 - 2, mz0 - 2, mx1 + 2, yFloor2, mz1 + 2, pal.trimSandstone, 'ashlar');
  g.clearBox(mx0 + 8, yFloor2 - 2, mz0 + 8, mx1 - 8, yFloor2 - 2, mz1 - 8);

  // Alternating dressed sandstone corner quoins on all 4 ground-story corners
  for (let qy = yFloor1 + 10; qy < yFloor2 - 4; qy += 10) {
    const longQ = ((qy - (yFloor1 + 10)) / 10) % 2 === 0;
    const wX = longQ ? 11 : 7;
    const wZ = longQ ? 7 : 11;
    g.box(mx0 - 1, qy, mz1 - wZ, mx0 + wX, qy + 6, mz1 + 1, pal.trimSandstone, 'ashlar');
    g.box(mx1 - wX, qy, mz1 - wZ, mx1 + 1, qy + 6, mz1 + 1, pal.trimSandstone, 'ashlar');
    g.box(mx0 - 1, qy, mz0 - 1, mx0 + wX, qy + 6, mz0 + wZ, pal.trimSandstone, 'ashlar');
    g.box(mx1 - wX, qy, mz0 - 1, mx1 + 1, qy + 6, mz0 + wZ, pal.trimSandstone, 'ashlar');
  }

  // Stepped corner & mid-wall buttress piers on South, North, East, and West facades
  const southWall = wallFrame(g, 'front', mz1);
  const northWall = wallFrame(g, 'rear', mz0);
  const eastWall = wallFrame(g, 'right', mx1);
  const westWall = wallFrame(g, 'left', mx0);

  for (const px of [mx0 + 8, mx1 - 8]) {
    steppedPier(southWall, { center: px, base: yFloor1, spring: yFloor2 - 2, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
    steppedPier(northWall, { center: px, base: yFloor1, spring: yFloor2 - 2, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
  }
  for (const pz of [mz0 + 8, 126, mz1 - 8]) {
    steppedPier(eastWall, { center: pz, base: yFloor1, spring: yFloor2 - 2, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
  }
  for (const pz of [mz0 + 8, mz1 - 8]) {
    steppedPier(westWall, { center: pz, base: yFloor1, spring: yFloor2 - 2, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
  }

  // West millrace arch framing the waterwheel drive shaft at z = 128, y = 60 (3.75 m)
  archRing(westWall, {
    center: 128,
    spring: 56,
    radius: 16,
    thickness: 5,
    depth: 6,
    stone: pal.sandstone,
    joint: pal.jointSandstone,
    key: pal.trimSandstone,
  });
  steppedPier(westWall, { center: 108, base: yFloor1, spring: 56, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
  steppedPier(westWall, { center: 148, base: yFloor1, spring: 56, half: 4, stone: pal.sandstone, trim: pal.trimSandstone });
  // Circular iron axle bearing sleeve through west wall at (x = 54..72, y = 60, z = 128)
  g.clearBox(mx0 - 2, 56, 124, mx0 + 10, 64, 132);
  g.box(mx0 - 2, 55, 123, mx0 + 9, 65, 133, pal.iron, 'iron');
  g.clearBox(mx0 - 2, 57, 125, mx0 + 9, 63, 131);
  // Heavy iron main drive shaft extending into interior millstone housing
  g.box(46, 58, 126, 98, 62, 130, pal.iron, 'iron');
  g.box(88, 57, 125, 94, 63, 131, pal.brass, 'brass');

  // South Recessed Timber-Framed Entry Doorway (2.0m wide x 2.75m tall = 32 x 44 voxels)
  const doorX = 148;
  const doorHalfW = 16; // 32 vox = 2.0 m (>= 1.5 m)
  const doorH = 44;     // 44 vox = 2.75 m (>= 2.5 m)
  g.clearBox(doorX - doorHalfW, yFloor1 + 1, mz1 - 9, doorX + doorHalfW, yFloor1 + doorH, mz1 + 6);
  // Semicircular sandstone relieving arch above doorway
  steppedPier(southWall, { center: doorX - doorHalfW - 4, base: yFloor1, spring: yFloor1 + doorH - 2, half: 3, stone: pal.sandstone, trim: pal.trimSandstone });
  steppedPier(southWall, { center: doorX + doorHalfW + 4, base: yFloor1, spring: yFloor1 + doorH - 2, half: 3, stone: pal.sandstone, trim: pal.trimSandstone });
  archRing(southWall, {
    center: doorX,
    spring: yFloor1 + doorH - 2,
    radius: doorHalfW,
    thickness: 4,
    depth: 6,
    stone: pal.sandstone,
    joint: pal.jointSandstone,
    key: pal.trimSandstone,
  });
  // Timber doorframe posts & lintel inside the recessed doorway
  g.box(doorX - doorHalfW, yFloor1 + 1, mz1 - 7, doorX - doorHalfW + 2, yFloor1 + doorH, mz1 - 3, pal.darkTimber, 'timber');
  g.box(doorX + doorHalfW - 2, yFloor1 + 1, mz1 - 7, doorX + doorHalfW, yFloor1 + doorH, mz1 - 3, pal.darkTimber, 'timber');
  g.box(doorX - doorHalfW, yFloor1 + doorH - 2, mz1 - 7, doorX + doorHalfW, yFloor1 + doorH, mz1 - 3, pal.darkTimber, 'timber');
  // Re-clear clear doorway passage (1.625m x 2.56m clear inside timber jambs)
  g.clearBox(doorX - doorHalfW + 3, yFloor1 + 1, mz1 - 9, doorX + doorHalfW - 3, yFloor1 + doorH - 3, mz1 + 6);

  // Stone entry steps & hanging courtyard lantern beside doorway
  g.box(doorX - 20, 12, mz1 + 1, doorX + 20, 15, mz1 + 10, pal.trimSandstone, 'ashlar');
  g.box(doorX - 22, 8, mz1 + 11, doorX + 22, 11, mz1 + 18, pal.sandstone, 'ashlar');
  g.box(doorX + 24, yFloor1 + 36, mz1 + 1, doorX + 26, yFloor1 + 38, mz1 + 9, pal.iron, 'iron');
  g.box(doorX + 23, yFloor1 + 29, mz1 + 6, doorX + 27, yFloor1 + 35, mz1 + 10, pal.emissive, 'emissive_rune');
  g.box(doorX + 22, yFloor1 + 28, mz1 + 5, doorX + 28, yFloor1 + 28, mz1 + 11, pal.iron, 'iron');

  // Ground floor shuttered recessed windows on South facade (x = 98, 198)
  for (const wx of [98, 198]) {
    // Dressed stone lintel & projecting sill
    g.box(wx - 11, yFloor1 + 41, mz1 - 2, wx + 11, yFloor1 + 45, mz1 + 2, pal.trimSandstone, 'ashlar');
    g.box(wx - 11, yFloor1 + 15, mz1 - 2, wx + 11, yFloor1 + 17, mz1 + 3, pal.trimSandstone, 'ashlar');
    // Outer oak frame & open painted timber shutters
    g.box(wx - 9, yFloor1 + 18, mz1 - 2, wx + 9, yFloor1 + 40, mz1 + 1, pal.darkTimber, 'timber');
    g.box(wx - 16, yFloor1 + 19, mz1 + 1, wx - 10, yFloor1 + 39, mz1 + 2, pal.shutterTimber, 'timber');
    g.box(wx + 10, yFloor1 + 19, mz1 + 1, wx + 16, yFloor1 + 39, mz1 + 2, pal.shutterTimber, 'timber');
    // Carve recessed aperture AFTER outer frame, place 2-vox luminous backing behind dark mullions
    g.clearBox(wx - 7, yFloor1 + 19, mz1 - 7, wx + 7, yFloor1 + 39, mz1 + 2);
    g.box(wx - 7, yFloor1 + 19, mz1 - 5, wx + 7, yFloor1 + 39, mz1 - 4, pal.emissive, 'emissive_rune');
    g.box(wx - 1, yFloor1 + 19, mz1 - 3, wx + 1, yFloor1 + 39, mz1 - 2, pal.darkTimber, 'timber');
    g.box(wx - 7, yFloor1 + 28, mz1 - 3, wx + 7, yFloor1 + 30, mz1 - 2, pal.darkTimber, 'timber');
  }

  // Ground floor shuttered glowing windows on East facade (flanking chimney at z = 74, 178)
  for (const wz of [74, 178]) {
    g.box(mx1 - 2, yFloor1 + 41, wz - 11, mx1 + 2, yFloor1 + 45, wz + 11, pal.trimSandstoneSide, 'ashlar');
    g.box(mx1 - 2, yFloor1 + 15, wz - 11, mx1 + 3, yFloor1 + 17, wz + 11, pal.trimSandstoneSide, 'ashlar');
    g.box(mx1 - 2, yFloor1 + 18, wz - 9, mx1 + 1, yFloor1 + 40, wz + 9, pal.darkTimber, 'timber');
    g.box(mx1 + 1, yFloor1 + 19, wz - 16, mx1 + 2, yFloor1 + 39, wz - 10, pal.shutterTimber, 'timber');
    g.box(mx1 + 1, yFloor1 + 19, wz + 10, mx1 + 2, yFloor1 + 39, wz + 16, pal.shutterTimber, 'timber');
    g.clearBox(mx1 - 7, yFloor1 + 19, wz - 7, mx1 + 2, yFloor1 + 39, wz + 7);
    g.box(mx1 - 5, yFloor1 + 19, wz - 7, mx1 - 4, yFloor1 + 39, wz + 7, pal.emissive, 'emissive_rune');
    g.box(mx1 - 3, yFloor1 + 19, wz - 1, mx1 - 2, yFloor1 + 39, wz + 1, pal.darkTimber, 'timber');
    g.box(mx1 - 3, yFloor1 + 28, wz - 7, mx1 - 2, yFloor1 + 30, wz + 7, pal.darkTimber, 'timber');
  }

  // Articulated North (Rear) Ground-Floor Elevation: grain-delivery service door, lean-to canopy & shuttered windows
  const rearDoorX = 146;
  g.clearBox(rearDoorX - 13, yFloor1 + 1, mz0 - 2, rearDoorX + 13, yFloor1 + 39, mz0 + 8);
  archRing(northWall, {
    center: rearDoorX,
    spring: yFloor1 + 36,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: pal.sandstone,
    joint: pal.jointSandstone,
    key: pal.trimSandstone,
  });
  // Recessed plank oak service door with iron strap hinges & brass ring handle
  g.box(rearDoorX - 12, yFloor1 + 1, mz0 + 2, rearDoorX + 12, yFloor1 + 38, mz0 + 5, pal.timber, 'timber');
  g.box(rearDoorX - 12, yFloor1 + 10, mz0 + 1, rearDoorX + 4, yFloor1 + 12, mz0 + 2, pal.iron, 'iron');
  g.box(rearDoorX - 12, yFloor1 + 28, mz0 + 1, rearDoorX + 4, yFloor1 + 30, mz0 + 2, pal.iron, 'iron');
  g.box(rearDoorX + 6, yFloor1 + 19, mz0 + 1, rearDoorX + 8, yFloor1 + 22, mz0 + 2, pal.brass, 'brass');
  // Rear stone threshold step & cantilevered timber/terracotta rain canopy (clear height > 2.6m)
  g.box(rearDoorX - 16, 12, mz0 - 8, rearDoorX + 16, 15, mz0 - 1, pal.trimSandstone, 'ashlar');
  for (const px of [rearDoorX - 16, rearDoorX + 16]) {
    g.box(px - 1, yFloor1 + 42, mz0 - 12, px + 1, yFloor1 + 52, mz0 - 1, pal.darkTimber, 'timber');
  }
  for (let dz = 0; dz <= 14; dz += 1) {
    const cy = yFloor1 + 56 - Math.round(dz * 0.45);
    g.box(rearDoorX - 20, cy, mz0 - 1 - dz, rearDoorX + 20, cy + 2, mz0 - 1 - dz, pal.tile, 'tile');
  }
  // Rear courtyard glowing lantern & iron rainwater downspout
  g.box(rearDoorX + 22, yFloor1 + 34, mz0 - 7, rearDoorX + 24, yFloor1 + 36, mz0 - 1, pal.iron, 'iron');
  g.box(rearDoorX + 21, yFloor1 + 28, mz0 - 7, rearDoorX + 25, yFloor1 + 33, mz0 - 3, pal.emissive, 'emissive_rune');
  g.box(mx0 + 14, yFloor1, mz0 - 3, mx0 + 16, yPlate + 2, mz0 - 1, pal.iron, 'iron');
  // Two shuttered glowing windows flanking rear service door
  for (const wx of [96, 198]) {
    g.box(wx - 10, yFloor1 + 41, mz0 - 2, wx + 10, yFloor1 + 44, mz0 + 2, pal.trimSandstone, 'ashlar');
    g.box(wx - 10, yFloor1 + 16, mz0 - 3, wx + 10, yFloor1 + 18, mz0 + 2, pal.trimSandstone, 'ashlar');
    g.box(wx - 8, yFloor1 + 19, mz0 - 1, wx + 8, yFloor1 + 40, mz0 + 2, pal.darkTimber, 'timber');
    g.box(wx - 14, yFloor1 + 20, mz0 - 2, wx - 9, yFloor1 + 39, mz0 - 1, pal.shutterTimber, 'timber');
    g.box(wx + 9, yFloor1 + 20, mz0 - 2, wx + 14, yFloor1 + 39, mz0 - 1, pal.shutterTimber, 'timber');
    g.clearBox(wx - 6, yFloor1 + 20, mz0 - 2, wx + 6, yFloor1 + 39, mz0 + 7);
    g.box(wx - 6, yFloor1 + 20, mz0 + 4, wx + 6, yFloor1 + 39, mz0 + 5, pal.emissive, 'emissive_rune');
    g.box(wx - 1, yFloor1 + 20, mz0 + 2, wx + 1, yFloor1 + 39, mz0 + 3, pal.darkTimber, 'timber');
    g.box(wx - 6, yFloor1 + 29, mz0 + 2, wx + 6, yFloor1 + 30, mz0 + 3, pal.darkTimber, 'timber');
  }

  // Courtyard craft props (strictly outside doorway clearance): leaning spare millstone & grain barrels/sacks
  for (let dy = 0; dy <= 16; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy - 8);
      if (r <= 8.5 && r >= 2.2) {
        g.box(214 + dx, yFloor1 + dy, mz1 + 4, 214 + dx, yFloor1 + dy, mz1 + 7, pal.trimSandstone, 'ashlar');
      }
    }
  }
  for (const [bx, bz] of [[78, mz1 + 8], [88, mz1 + 10], [186, mz0 - 10], [198, mz0 - 10]]) {
    g.box(bx - 4, yFloor1, bz - 4, bx + 4, yFloor1 + 11, bz + 4, pal.timber, 'timber');
    g.box(bx - 4, yFloor1 + 3, bz - 4, bx + 4, yFloor1 + 4, bz + 4, pal.iron, 'iron');
    g.box(bx - 4, yFloor1 + 8, bz - 4, bx + 4, yFloor1 + 9, bz + 4, pal.iron, 'iron');
  }
  // Stacked linen grain sacks beside rear delivery door
  g.box(112, yFloor1, mz0 - 11, 124, yFloor1 + 7, mz0 - 3, pal.sackLinen, 'plaster');
  g.box(114, yFloor1 + 8, mz0 - 9, 122, yFloor1 + 13, mz0 - 4, pal.sackLinen, 'plaster');

  // Retag architectural relief sandstone regions from default 'stone' to 'ashlar'
  retagRegionMaterial(g, mx0 - 8, yFloor1, mz0 - 8, mx1 + 8, yFloor2 + 2, mz1 + 8, 'stone', 'ashlar');
  // Restore floor slab and plinth stone
  g.box(mx0 + 8, yFloor1, mz0 + 8, mx1 - 8, yFloor1, mz1 - 8, pal.stone, 'stone');

  // Interior Millstone Drum Housing (around crown gear pivot x_vox = 96, z_vox = 128)
  g.box(80, yFloor1 + 1, 112, 112, yFloor1 + 18, 144, pal.sandstone, 'ashlar');
  g.box(82, yFloor1 + 19, 114, 110, yFloor1 + 20, 142, pal.darkTimber, 'timber');
  // Interior timber staircase along east wall ascending to Story 2 milling loft
  for (let s = 0; s < 18; s += 1) {
    const sy = yFloor1 + 2 + s * 4;
    const sz = 186 - s * 6;
    g.box(mx1 - 26, sy, sz - 5, mx1 - 9, sy + 2, sz, pal.timber, 'timber');
  }
  // Overhead oak ceiling joists & loft floorboards (leaving stairwell opening at east)
  g.box(mx0 + 8, yFloor2 - 1, mz0 + 8, mx1 - 8, yFloor2, mz1 - 8, pal.timber, 'timber');
  g.clearBox(mx1 - 28, yFloor2 - 2, 74, mx1 - 9, yFloor2 + 2, 140);

  // =========================================================================
  // 5. UPPER MILLING LOFT — PLASTER & HALF-TIMBER (y = 89..144 => 3.5m height)
  // =========================================================================
  const ux0 = mx0 - 2; // 58
  const ux1 = mx1 + 2; // 238
  const uz0 = mz0 - 2; // 30
  const uz1 = mz1 + 2; // 222

  // Timber corbel joists supporting slight upper-story overhang
  for (let cx = ux0; cx <= ux1; cx += 12) {
    g.box(cx - 1, yFloor2 - 4, uz0, cx + 1, yFloor2 - 1, uz0 + 3, pal.darkTimber, 'timber');
    g.box(cx - 1, yFloor2 - 4, uz1 - 3, cx + 1, yFloor2 - 1, uz1, pal.darkTimber, 'timber');
  }

  // Lime plaster walls with orthogonal side skins
  g.box(ux0, yFloor2 + 1, uz0, ux1, yPlate, uz1, pal.plaster, 'plaster');
  g.box(ux0, yFloor2 + 1, uz0, ux0 + 2, yPlate, uz1, pal.plasterSide, 'plaster');
  g.box(ux1 - 2, yFloor2 + 1, uz0, ux1, yPlate, uz1, pal.plasterSide, 'plaster');
  g.clearBox(ux0 + 6, yFloor2 + 1, uz0 + 6, ux1 - 6, yPlate - 1, uz1 - 6);

  // Exposed dark oak half-timber framing (sill, mid-rail, top plate, vertical posts & diagonal knee braces)
  for (const ty of [yFloor2 + 1, yFloor2 + 28, yPlate - 2]) {
    g.box(ux0 - 1, ty, uz0 - 1, ux1 + 1, ty + 2, uz0 + 1, pal.darkTimber, 'timber');
    g.box(ux0 - 1, ty, uz1 - 1, ux1 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux0 - 1, ty, uz0 - 1, ux0 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, ty, uz0 - 1, ux1 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
  }
  for (const tx of [ux0, 88, 118, 148, 178, 208, ux1]) {
    g.box(tx - 1, yFloor2 + 1, uz0 - 1, tx + 1, yPlate, uz0 + 1, pal.darkTimber, 'timber');
    g.box(tx - 1, yFloor2 + 1, uz1 - 1, tx + 1, yPlate, uz1 + 1, pal.darkTimber, 'timber');
  }
  for (const tz of [uz0, 68, 106, 146, 184, uz1]) {
    g.box(ux0 - 1, yFloor2 + 1, tz - 1, ux0 + 1, yPlate, tz + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, yFloor2 + 1, tz - 1, ux1 + 1, yPlate, tz + 1, pal.darkTimber, 'timber');
  }
  // Connected diagonal half-timber knee braces in outer bays on South, North, East & West facades
  for (let d = 0; d <= 18; d += 1) {
    const by = yFloor2 + 29 + Math.round(d * 1.25);
    // South & North corner bays
    g.box(ux0 + d, by, uz1 - 1, ux0 + d + 2, by + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux1 - d - 2, by, uz1 - 1, ux1 - d, by + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux0 + d, by, uz0 - 1, ux0 + d + 2, by + 2, uz0 + 1, pal.darkTimber, 'timber');
    g.box(ux1 - d - 2, by, uz0 - 1, ux1 - d, by + 2, uz0 + 1, pal.darkTimber, 'timber');
    // East & West corner bays
    g.box(ux0 - 1, by, uz0 + d, ux0 + 1, by + 2, uz0 + d + 2, pal.darkTimber, 'timber');
    g.box(ux0 - 1, by, uz1 - d - 2, ux0 + 1, by + 2, uz1 - d, pal.darkTimber, 'timber');
    g.box(ux1 - 1, by, uz0 + d, ux1 + 1, by + 2, uz0 + d + 2, pal.darkTimber, 'timber');
    g.box(ux1 - 1, by, uz1 - d - 2, ux1 + 1, by + 2, uz1 - d, pal.darkTimber, 'timber');
  }

  // Upper milling-loft recessed shuttered glowing windows on East facade (flanking chimney at z = 74, 178)
  for (const wz of [74, 178]) {
    g.box(ux1 - 1, yFloor2 + 14, wz - 10, ux1 + 2, yFloor2 + 40, wz + 10, pal.darkTimber, 'timber');
    g.box(ux1 + 1, yFloor2 + 15, wz - 17, ux1 + 2, yFloor2 + 39, wz - 11, pal.shutterTimber, 'timber');
    g.box(ux1 + 1, yFloor2 + 15, wz + 11, ux1 + 2, yFloor2 + 39, wz + 17, pal.shutterTimber, 'timber');
    g.clearBox(ux1 - 5, yFloor2 + 16, wz - 8, ux1 + 2, yFloor2 + 38, wz + 8);
    g.box(ux1 - 4, yFloor2 + 16, wz - 8, ux1 - 3, yFloor2 + 38, wz + 8, pal.emissive, 'emissive_rune');
    g.box(ux1 - 2, yFloor2 + 16, wz - 1, ux1 - 1, yFloor2 + 38, wz + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 2, yFloor2 + 26, wz - 8, ux1 - 1, yFloor2 + 28, wz + 8, pal.darkTimber, 'timber');
  }

  // Lit recessed mullioned windows via VoxelV3SurfaceCraft.windowBay
  windowBay(g, 103, yFloor2 + 16, uz1, pal.darkTimber, pal.shutterTimber, 1);
  windowBay(g, 193, yFloor2 + 16, uz1, pal.darkTimber, pal.shutterTimber, 1);
  windowBay(g, 103, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  windowBay(g, 193, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  remapMaterialKey(g, 'emissive_glass', 'emissive_rune');
  retagRegionMaterial(g, ux0, yFloor2 + 10, uz1 - 3, ux1, yPlate - 2, uz1 + 5, 'stone', 'timber');
  retagRegionMaterial(g, ux0, yFloor2 + 10, uz0 - 5, ux1, yPlate - 2, uz0 + 3, 'stone', 'timber');

  // =========================================================================
  // 6. STEEP 36-DEGREE TERRACOTTA TILE GABLE ROOF (y = 144..223 => 14.0m peak)
  // =========================================================================
  // Half-span in Z = (222 - 30) / 2 = 96 vox; rise = 70 => atan(70/96) = 36.1 deg!
  lockRoof(g, {
    x0: ux0,
    x1: ux1,
    z0: uz0,
    z1: uz1,
    plate: yPlate,
    rise: 70,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tile,
    wall: pal.plaster,
    over: 6,
  });

  // Retag lockRoof cover voxels as 'tile' and gable walls as 'plaster'
  retagRegionMaterial(g, ux0 - 7, yPlate - 2, uz0 - 7, ux1 + 7, DIM_Y - 1, uz1 + 7, 'stone', 'tile');
  retagRegionMaterial(g, ux0, yPlate, uz0 + 4, ux0 + 5, yPlate + 66, uz1 - 4, 'tile', 'plaster');
  retagRegionMaterial(g, ux1 - 5, yPlate, uz0 + 4, ux1, yPlate + 66, uz1 - 4, 'tile', 'plaster');

  // Exposed oak rafter tails beneath South & North overhanging eaves
  for (let rx = ux0 + 4; rx <= ux1 - 4; rx += 12) {
    g.box(rx - 1, yPlate - 3, uz1 + 1, rx + 1, yPlate, uz1 + 7, pal.darkTimber, 'timber');
    g.box(rx - 1, yPlate - 3, uz0 - 7, rx + 1, yPlate, uz0 - 1, pal.darkTimber, 'timber');
  }

  // Half-timber gable framing beams, diagonal struts & carved roof bargeboards on West & East gables
  for (const gx of [ux0, ux1]) {
    g.box(gx - 1, yPlate + 24, uz0 + 32, gx + 1, yPlate + 26, uz1 - 32, pal.darkTimber, 'timber');
    g.box(gx - 1, yPlate + 46, uz0 + 62, gx + 1, yPlate + 48, uz1 - 62, pal.darkTimber, 'timber');
    g.box(gx - 1, yPlate, 125, gx + 1, yPlate + 68, 127, pal.darkTimber, 'timber');
    // Diagonal king-post gable struts
    for (let s = 0; s <= 22; s += 1) {
      const sy = yPlate + 26 + s;
      g.box(gx - 1, sy, 125 - s, gx + 1, sy + 1, 126 - s, pal.darkTimber, 'timber');
      g.box(gx - 1, sy, 126 + s, gx + 1, sy + 1, 127 + s, pal.darkTimber, 'timber');
    }
  }
  // Small glowing attic vent window in West gable
  g.box(ux0 - 2, yPlate + 28, 118, ux0 + 1, yPlate + 44, 134, pal.darkTimber, 'timber');
  g.clearBox(ux0 - 2, yPlate + 30, 120, ux0 + 4, yPlate + 42, 132);
  g.box(ux0 + 1, yPlate + 30, 120, ux0 + 2, yPlate + 42, 132, pal.emissive, 'emissive_rune');
  g.box(ux0 - 1, yPlate + 30, 125, ux0, yPlate + 42, 127, pal.darkTimber, 'timber');

  // Terracotta ridge crest beam at y = 216..219
  g.box(ux0 - 6, yPlate + 72, 124, ux1 + 6, yPlate + 75, 128, pal.ridgeTile, 'tile');

  // Loading Hoist Dormer & Cantilevered Sack-Hoist Beam centered on South roof slope (x = 130..166)
  const dx0 = 130;
  const dx1 = 166;
  g.box(dx0, yFloor2 + 12, uz1 - 6, dx1, yPlate + 26, uz1 + 11, pal.plaster, 'plaster');
  g.clearBox(dx0 + 5, yFloor2 + 14, uz1 - 5, dx1 - 5, yPlate + 14, uz1 + 12);
  // Dormer half-timber posts, header lintel & framed sack-loft double doors with iron strap hinges
  g.box(dx0 - 1, yFloor2 + 11, uz1 + 8, dx1 + 1, yFloor2 + 14, uz1 + 13, pal.darkTimber, 'timber');
  g.box(dx0, yFloor2 + 12, uz1 + 8, dx0 + 3, yPlate + 26, uz1 + 12, pal.darkTimber, 'timber');
  g.box(dx1 - 3, yFloor2 + 12, uz1 + 8, dx1, yPlate + 26, uz1 + 12, pal.darkTimber, 'timber');
  g.box(dx0, yPlate + 13, uz1 + 8, dx1, yPlate + 16, uz1 + 12, pal.darkTimber, 'timber');
  // Visible warm loft glow & stacked grain sacks inside ajar hoist doors
  g.box(dx0 + 8, yFloor2 + 14, uz1 - 2, dx1 - 8, yFloor2 + 24, uz1 + 4, pal.sackLinen, 'plaster');
  g.box(dx0 + 13, yFloor2 + 25, uz1 - 3, dx1 - 13, yPlate + 11, uz1 - 2, pal.emissive, 'emissive_rune');
  // Slightly ajar timber double doors with diagonal bracing & wrought-iron strap hinges
  g.box(dx0 + 4, yFloor2 + 15, uz1 + 8, dx0 + 14, yPlate + 12, uz1 + 10, pal.timber, 'timber');
  g.box(dx1 - 14, yFloor2 + 15, uz1 + 8, dx1 - 4, yPlate + 12, uz1 + 10, pal.timber, 'timber');
  for (const hy of [yFloor2 + 22, yFloor2 + 44]) {
    g.box(dx0 + 3, hy, uz1 + 10, dx0 + 12, hy + 2, uz1 + 11, pal.iron, 'iron');
    g.box(dx1 - 12, hy, uz1 + 10, dx1 - 3, hy + 2, uz1 + 11, pal.iron, 'iron');
  }
  // Dormer pitched terracotta gable roof with overhanging oak bargeboards
  for (let i = 0; i <= 20; i += 1) {
    const ry = yPlate + 25 + Math.round(i * 0.72);
    g.box(dx0 - 4 + i, ry, uz1 - 24, dx1 + 4 - i, ry + 2, uz1 + 15, pal.tile, 'tile');
    g.box(dx0 - 4 + i, ry - 1, uz1 + 14, dx0 - 2 + i, ry + 1, uz1 + 16, pal.darkTimber, 'timber');
    g.box(dx1 + 2 - i, ry - 1, uz1 + 14, dx1 + 4 - i, ry + 1, uz1 + 16, pal.darkTimber, 'timber');
  }
  // Cantilevered oak hoist boom, knee-brace, forged-iron sack pulley wheel, taut hoist chain & iron hook
  g.box(146, yPlate + 29, uz1 - 6, 150, yPlate + 33, uz1 + 28, pal.darkTimber, 'timber');
  g.box(147, yPlate + 23, uz1 + 12, 149, yPlate + 29, uz1 + 16, pal.darkTimber, 'timber');
  g.box(146, yPlate + 21, uz1 + 21, 150, yPlate + 29, uz1 + 27, pal.iron, 'iron');
  g.box(147, yPlate + 23, uz1 + 23, 149, yPlate + 27, uz1 + 25, pal.brass, 'brass');
  g.box(148, yPlate + 4, uz1 + 24, 148, yPlate + 21, uz1 + 24, pal.iron, 'iron');
  g.box(147, yPlate + 1, uz1 + 23, 149, yPlate + 4, uz1 + 25, pal.brass, 'brass');

  // =========================================================================
  // 7. STONE CHIMNEY STACK WITH STEPPED SHOULDERS, IRON TIE-RODS & FINIAL (y = 223 = 14.0m)
  // =========================================================================
  g.box(224, yFloor1, 112, 246, yFloor2 + 12, 138, pal.sandstoneSide, 'ashlar');
  g.box(224, yFloor2 + 13, 114, 244, DIM_Y - 4, 136, pal.sandstoneSide, 'ashlar');
  // Stepped chimney weathering shoulders & wrought-iron anchor S-brackets
  g.box(224, yFloor2 + 11, 111, 247, yFloor2 + 13, 139, pal.trimSandstoneSide, 'ashlar');
  g.box(245, yFloor2 - 14, 122, 247, yFloor2 - 6, 128, pal.iron, 'iron');
  g.box(244, yPlate + 6, 122, 246, yPlate + 14, 128, pal.iron, 'iron');
  g.box(222, DIM_Y - 4, 112, 246, DIM_Y - 2, 138, pal.trimSandstoneSide, 'ashlar');
  g.clearBox(229, DIM_Y - 12, 119, 239, DIM_Y - 2, 131);
  // Iron chimney rain cap reaching y = 223 (14.0000m)
  g.box(227, DIM_Y - 1, 117, 241, DIM_Y - 1, 133, pal.iron, 'iron');
  for (const cx of [228, 240]) {
    for (const cz of [118, 132]) {
      g.box(cx, DIM_Y - 2, cz, cx, DIM_Y - 1, cz, pal.iron, 'iron');
    }
  }

  // Brass weathervane finial on west gable ridge peak reaching y = 223 (14.0000m)
  g.box(ux0 + 4, yPlate + 75, 126, ux0 + 4, DIM_Y - 1, 126, pal.brass, 'brass');
  g.box(ux0 + 1, DIM_Y - 3, 126, ux0 + 7, DIM_Y - 3, 126, pal.brass, 'brass');

  return g;
}

function buildOvershotWaterwheelGrid(pal) {
  // 1.75m wide along X (28 vox) x 6.0m diameter in YZ (96 x 96 vox)
  const wX = 28;
  const dYZ = 96;
  const g = createSemanticGrid(wX, dYZ, dYZ);
  const c = 47.5;
  const rOuter = 47.5;
  const rInner = 37.5;
  const rIronTire = 45.8;

  // 1. Twin circular oak shrouds (x = 4..7 and x = 20..23) + forged-iron tire bands
  for (let y = 0; y < dYZ; y += 1) {
    for (let z = 0; z < dYZ; z += 1) {
      const r = Math.hypot(y - c, z - c);
      if (r <= rOuter && r >= rInner) {
        const isIron = r >= rIronTire;
        const col = isIron ? pal.iron : pal.darkTimber;
        const mat = isIron ? 'iron' : 'timber';
        g.box(4, y, z, 7, y, z, col, mat);
        g.box(20, y, z, 23, y, z, col, mat);
      }
      // Inner drum floor ring backing the overshot buckets (x = 8..19)
      if (r <= rInner + 1.5 && r >= rInner - 1.0) {
        g.box(8, y, z, 19, y, z, pal.timber, 'timber');
      }
      // Central heavy cast-iron hub & brass flange
      if (r <= 8.5) {
        g.box(2, y, z, 25, y, z, r <= 5.0 ? pal.brass : pal.iron, r <= 5.0 ? 'brass' : 'iron');
      }
    }
  }

  // 2. 16 wooden overshot paddles / buckets spanning x = 8..19 between shrouds
  const bucketCount = 16;
  for (let i = 0; i < bucketCount; i += 1) {
    const theta = (i * Math.PI * 2) / bucketCount;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    // Radial paddle + angled overshot bucket lip
    for (let s = 0; s <= 11; s += 1) {
      const r = rInner + s * 0.9;
      const py = Math.round(c + r * sinT);
      const pz = Math.round(c + r * cosT);
      const isTip = s >= 10;
      g.box(8, py, pz, 19, py, pz, isTip ? pal.iron : pal.timber, isTip ? 'iron' : 'timber');
      // Forward angled bucket lip
      if (s >= 6) {
        const lipAngle = theta + 0.08;
        const ly = Math.round(c + r * Math.sin(lipAngle));
        const lz = Math.round(c + r * Math.cos(lipAngle));
        g.box(8, ly, lz, 19, ly, lz, pal.timber, 'timber');
      }
    }
  }

  // 3. 8 heavy radial oak spokes (front & back sets) connecting hub to shrouds
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI * 2) / 8;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let r = 7; r <= rInner + 2; r += 0.8) {
      const sy = Math.round(c + r * sinT);
      const sz = Math.round(c + r * cosT);
      g.box(5, sy - 1, sz - 1, 7, sy + 1, sz + 1, pal.darkTimber, 'timber');
      g.box(20, sy - 1, sz - 1, 22, sy + 1, sz + 1, pal.darkTimber, 'timber');
    }
  }

  // 4. Forged-iron horizontal drive axle protruding through hub
  g.box(0, 46, 46, wX - 1, 49, 49, pal.iron, 'iron');

  return g;
}

function buildCrownGearGrid(pal) {
  // Interior 1.75m diameter horizontal crown gear + runner millstone (28 x 16 x 28 vox)
  const d = 28;
  const h = 16;
  const g = createSemanticGrid(d, h, d);
  const c = 13.5;

  for (let x = 0; x < d; x += 1) {
    for (let z = 0; z < d; z += 1) {
      const r = Math.hypot(x - c, z - c);
      // Lower stone runner millstone disc
      if (r <= 12.5) {
        g.box(x, 0, z, x, 5, z, pal.sandstone, 'ashlar');
      }
      // Upper timber crown gear rim
      if (r <= 11.5 && r >= 8.0) {
        g.box(x, 8, z, x, 11, z, pal.darkTimber, 'timber');
      }
      // Central iron spindle hub
      if (r <= 3.0) {
        g.box(x, 0, z, x, 15, z, pal.iron, 'iron');
      }
    }
  }
  // 12 brass gear teeth around upper rim + 4 oak spokes
  for (let i = 0; i < 12; i += 1) {
    const theta = (i * Math.PI * 2) / 12;
    const gx = Math.round(c + 10.0 * Math.cos(theta));
    const gz = Math.round(c + 10.0 * Math.sin(theta));
    g.box(gx, 12, gz, gx, 14, gz, pal.brass, 'brass');
  }
  g.box(4, 9, 13, 23, 10, 14, pal.timber, 'timber');
  g.box(13, 9, 4, 14, 10, 23, pal.timber, 'timber');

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

  // Part 1: Main 16m x 14m x 16m Terraced Millhouse, Dry Headrace Chute & Dry Wheel Pit
  const gMain = buildMillhouseStructureGrid(pal);
  ctx.inspectGrid?.(gMain, 'millhouse_structure');
  const hMain = buildCraftAssetHandle(`${id}_structure`, gMain, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const mainNode = buildPartGroupNode('millhouse_structure', hMain, { x: 0, y: 0, z: 0 }, {
    role: 'structural_body',
  });

  // Part 2: Kinetic 6.0m Overshot Waterwheel (centered around axle hub at local origin)
  const gWheel = buildOvershotWaterwheelGrid(pal);
  ctx.inspectGrid?.(gWheel, 'kp_mill_waterwheel');
  const hWheel = buildCraftAssetHandle('kp_mill_waterwheel', gWheel, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const wheelNode = buildPartGroupNode('kp_mill_waterwheel', hWheel, WHEEL_PIVOT, {
    role: 'kinetic_hydro_rotor',
    kineticPart: kineticParts[0],
  });

  // Part 3: Kinetic Interior Millstone Crown Gear
  const gGear = buildCrownGearGrid(pal);
  ctx.inspectGrid?.(gGear, 'kp_mill_crown_gear');
  const hGear = buildCraftAssetHandle('kp_mill_crown_gear', gGear, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const gearNode = buildPartGroupNode('kp_mill_crown_gear', hGear, CROWN_GEAR_PIVOT, {
    role: 'kinetic_geartrain',
    kineticPart: kineticParts[1],
  });

  const allPartNodes = [mainNode, wheelNode, gearNode];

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,14,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":11.9}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
