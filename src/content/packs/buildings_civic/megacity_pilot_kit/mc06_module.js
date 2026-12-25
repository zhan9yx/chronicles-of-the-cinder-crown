/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc06_module.js
 * MC-06: Double-Tier Semicircular Arch Aqueduct Standard Span (Tier 2, Zone C/D).
 *
 * Nominal envelope: 16m (W) x 6m (D) x 24m (H) at 0.0625m voxel pitch.
 * Bottom-center origin: x in [-8, +8], y in [0, 24], z in [-3, +3].
 * Multi-part 0.0625m assembly:
 *   1. aqueduct_lower_tier   (16m x 12m x 6m, localOffset y=0)
 *   2. aqueduct_upper_flume  (16m x 12m x 6m, localOffset y=12, empty 3m x 2m dry flume)
 *   3. kp_aqueduct_sluice_gate (kinetic vertical drop sluice gate, localOffset y=22, z=1.8)
 *
 * Strictly dry hydraulic shell: zero static water voxels.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc06_double_tier_aqueduct_span';
export const kitId = 'MC-06';

const VS = 0.0625;
const TIER_DIM_X = 256; // 16.0m (4 structural bays of 4.0m = 64 voxels)
const TIER_DIM_Y = 192; // 12.0m per vertical tier
const TIER_DIM_Z = 96;  // 6.0m

const NAME_ZH = '双层半圆拱引水渠标准跨';
const NAME_EN = 'Double-Tier Semicircular Arch Aqueduct Standard Span';

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'iron',
  'brass',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_aqueduct_top_flume',
      closedShell: true,
      initialMass: 0,
      capacityL: 96000,
      spillRimY: 24.0,
      channelWidthM: 3.0,
      channelDepthM: 2.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['west_inlet', 'east_outlet', 'side_drop_sluice']),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_aqueduct_drop_sluice',
      upstream: 'fc_aqueduct_top_flume',
      gate: 'kp_aqueduct_sluice_gate',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_aqueduct_sluice_gate',
    node: 'kp_aqueduct_sluice_gate',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 2.0,
    pivot: Object.freeze({ x: 0, y: 22.0, z: 1.8 }),
    driveMode: 'winch_actuator',
  }),
]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 2']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 6, height: 24 }),
  origin: 'bottom_center',
  subParts: Object.freeze(['aqueduct_lower_tier', 'aqueduct_upper_flume', 'kp_aqueduct_sluice_gate']),
  dryHydraulic: true,
  hasKineticParts: true,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_flume_west_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_flume_east_outlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_side_drop_sluice',
    part: 'kp_aqueduct_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 22.0, z: 1.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_winch_control',
    part: 'kp_aqueduct_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.75 }), yaw: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 6.0,
  storeyHeightsM: Object.freeze([12.0, 9.125, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 9.25,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'left',
      kind: 'aqueduct_flume_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'aqueduct_pier_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'aqueduct_flume_seam',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'aqueduct_pier_join',
    }),
    Object.freeze({
      side: 'front',
      kind: 'aqueduct_arcade_elevation',
      planeCoordM: 3.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'sluice_catwalk_facade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'aqueduct_arcade_elevation',
      planeCoordM: -3.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'cutwater_arcade_facade',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_flume_west_inlet',
      portId: 'mc06_flume_west_inlet',
      role: 'dry_flume_inlet',
      at: Object.freeze([-8.0, 22.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 3.0,
      clearHeightM: 2.0,
      thresholdY: 22.0,
    }),
    Object.freeze({
      socketId: 'sock_flume_east_outlet',
      portId: 'mc06_flume_east_outlet',
      role: 'dry_flume_outlet',
      at: Object.freeze([8.0, 22.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 3.0,
      clearHeightM: 2.0,
      thresholdY: 22.0,
    }),
    Object.freeze({
      socketId: 'sock_side_drop_sluice',
      portId: 'mc06_side_drop_sluice',
      role: 'side_drop_sluice_gate',
      at: Object.freeze([0.0, 22.0, 1.8]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.0,
      thresholdY: 22.0,
    }),
    Object.freeze({
      socketId: 'sock_sluice_winch_control',
      portId: 'mc06_sluice_winch_control',
      role: 'sluice_winch_gantry',
      at: Object.freeze([0.0, 21.125, 2.375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 21.125,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc06_west_half_pier',
      minX: -8.0,
      maxX: -6.0,
      minZ: -3.0,
      maxZ: 3.0,
      baseY: 0.0,
      topY: 1.75,
      profile: 'chamfered_aqueduct_pier_plinth',
    }),
    Object.freeze({
      id: 'plinth_mc06_center_pier',
      minX: -2.0,
      maxX: 2.0,
      minZ: -3.0,
      maxZ: 3.0,
      baseY: 0.0,
      topY: 1.75,
      profile: 'chamfered_cutwater_pier_plinth',
    }),
    Object.freeze({
      id: 'plinth_mc06_east_half_pier',
      minX: 6.0,
      maxX: 8.0,
      minZ: -3.0,
      maxZ: 3.0,
      baseY: 0.0,
      topY: 1.75,
      profile: 'chamfered_aqueduct_pier_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'aqueduct_pier_damp_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'romanesque_double_arcade_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.75, 21.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'inspection_catwalk_and_flume_deck',
      coordMode: 'road_sd',
      facadeKitId: 'road_bridge_deck_masonry',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([21.125, 24.0]),
      faces: Object.freeze(['top']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'flume_parapet_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([22.0, 24.0]),
      faces: Object.freeze(['front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc06_sluice_winch', kind: 'sluice_winch', at: Object.freeze([0.0, 23.75, 2.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 21.125 }),
    Object.freeze({ id: 'fix_mc06_lower_medallion_south', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.25, 2.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 9.25 }),
    Object.freeze({ id: 'fix_mc06_lower_medallion_north', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.25, -2.625]), normal: Object.freeze([0, 0, -1]), clearanceM: 9.25 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc06_flume_west_inlet',
      kind: 'water',
      socket: 'sock_flume_west_inlet',
      at: Object.freeze([-8.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'mc06_flume_east_outlet',
      kind: 'water',
      socket: 'sock_flume_east_outlet',
      at: Object.freeze([8.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'mc06_side_drop_sluice',
      kind: 'water',
      socket: 'sock_side_drop_sluice',
      node: 'kp_aqueduct_sluice_gate',
      at: Object.freeze([0.0, 22.0, 1.8]),
    }),
    Object.freeze({
      id: 'mc06_sluice_winch_control',
      kind: 'control',
      socket: 'sock_sluice_winch_control',
      node: 'kp_aqueduct_sluice_gate',
      at: Object.freeze([0.0, 21.125, 2.375]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 2']),
  nominalSizeM: Object.freeze([16, 6, 24]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: true,
  semanticMaterials: Object.freeze({
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'warm_sandstone_ashlar_arcade_archivolts_cornice_and_flume',
      paletteHex: Object.freeze([0x9c8e78, 0xad9e86, 0xc2b398, 0xd0c2a7]),
    }),
    stone: Object.freeze({
      key: 'stone',
      role: 'weathered_damp_pier_plinths_and_waterproof_dry_flume_bed',
      paletteHex: Object.freeze([0x5a574f, 0x676d5d, 0x7a7368]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_sluice_gantry_frame_and_gate_planks',
      paletteHex: Object.freeze([0x624833]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_catwalk_handrails_weep_pins_and_sluice_gate_frame',
      paletteHex: Object.freeze([0x2c3138]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'sluice_winch_drum_gears_finials_and_lifting_shackles',
      paletteHex: Object.freeze([0xc49a4c]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_west_aqueduct_seam',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      spanM: Object.freeze([6.0, 24.0]),
    }),
    Object.freeze({
      id: 'mate_east_aqueduct_seam',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      spanM: Object.freeze([6.0, 24.0]),
    }),
    Object.freeze({
      id: 'mate_flume_west',
      axis: '-x',
      at: Object.freeze([-8.0, 22.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      channelWidthM: 3.0,
      channelDepthM: 2.0,
    }),
    Object.freeze({
      id: 'mate_flume_east',
      axis: '+x',
      at: Object.freeze([8.0, 22.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      channelWidthM: 3.0,
      channelDepthM: 2.0,
    }),
    Object.freeze({
      id: 'mate_catwalk_west',
      axis: '-x',
      at: Object.freeze([-8.0, 21.125, 2.375]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 0.9375,
    }),
    Object.freeze({
      id: 'mate_catwalk_east',
      axis: '+x',
      at: Object.freeze([8.0, 21.125, 2.375]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 0.9375,
    }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = moduleMeta;

function bindFrameMaterial(frameStamp, defaultMatKey) {
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMatKey) => {
    frameStamp(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function makePainters() {
  // Disciplined orthogonal masonry pitch (courseH: 8, blockW: 18) keeps LOD0 cleanly under 335k cap
  const xyOpts = { plane: 'xy', courseH: 8, blockW: 18, variance: 0.08 };
  const zyOpts = { plane: 'zy', courseH: 8, blockD: 16, variance: 0.08 };
  const xzOpts = { plane: 'xz', blockW: 14, blockD: 10, variance: 0.08 };

  const baseWeatheredXY = paint('ashlar', 0x5c5850, xyOpts);
  const baseWeatheredZY = paint('ashlar', 0x5c5850, zyOpts);
  const mossDampXY = paint('ashlar', 0x536350, xyOpts);
  const mossDampZY = paint('ashlar', 0x536350, zyOpts);
  const midWeatheredXY = paint('ashlar', 0x777064, xyOpts);

  const sandstoneLowXY = paint('ashlar', 0x998a73, xyOpts);
  const sandstoneLowZY = paint('ashlar', 0x998a73, zyOpts);
  const sandstoneMidXY = paint('ashlar', 0xab9c84, xyOpts);
  const sandstoneMidZY = paint('ashlar', 0xab9c84, zyOpts);
  const sandstoneLightXY = paint('ashlar', 0xc0b197, { plane: 'xy', courseH: 7, blockW: 16, variance: 0.07 });
  const sandstoneLightZY = paint('ashlar', 0xc0b197, { plane: 'zy', courseH: 7, blockD: 16, variance: 0.07 });
  const keystoneCream = paint('ashlar', 0xd1c3a8, { plane: 'xy', courseH: 8, blockW: 16, mortar: false, variance: 0.05 });
  const mortarJoint = paint('ashlar', 0x534c43, { plane: 'xy', courseH: 8, blockW: 16, mortar: false, variance: 0.05 });

  const catwalkXZ = paint('ashlar', 0x9c907c, xzOpts);
  const flumeFloorXZ = paint('ashlar', 0x625e57, { plane: 'xz', blockW: 16, blockD: 12, variance: 0.075 });
  const limeCalcXY = paint('ashlar', 0xbab3a3, { plane: 'xy', courseH: 6, blockW: 16, mortar: false, variance: 0.06 });
  const weepStainXY = paint('ashlar', 0x5e675a, { plane: 'xy', courseH: 8, blockW: 16, mortar: false, variance: 0.06 });

  const oakTimber = paint('timber', 0x624833, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.075 });
  const wroughtIron = paint('metal', 0x2c3138, { variance: 0.07 });
  const castBrass = paint('metal', 0xc49a4c, { variance: 0.07 });

  const makeLowerWall = (baseFn, mossFn, lowFn, midFn) => (x, y, z) => {
    const dampWave = Math.round(Math.sin(x * 0.09 + z * 0.06) * 3.0 + Math.cos((x - z) * 0.14) * 1.5);
    const wy = y + dampWave;
    if (wy < 18) {
      const m = Math.sin(x * 0.19 + z * 0.17) > 0.1 ? 0.55 : 0.22;
      return lerpColorHex(baseFn(x, y, z), mossFn(x, y, z), m);
    }
    if (wy < 34) {
      const t = (wy - 18) / 16;
      return lerpColorHex(baseFn(x, y, z), lowFn(x, y, z), t * 0.7);
    }
    if (y < 76) {
      const t = (y - 34) / 42;
      return lerpColorHex(lowFn(x, y, z), midFn(x, y, z), t * 0.85);
    }
    return midFn(x, y, z);
  };

  const lowerWallXY = makeLowerWall(baseWeatheredXY, mossDampXY, sandstoneLowXY, sandstoneMidXY);
  const lowerWallZY = makeLowerWall(baseWeatheredZY, mossDampZY, sandstoneLowZY, sandstoneMidZY);

  const upperWallXY = (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / 192));
    return lerpColorHex(sandstoneLowXY(x, y, z), sandstoneLightXY(x, y, z), 0.35 + t * 0.6);
  };
  const upperWallZY = (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / 192));
    return lerpColorHex(sandstoneLowZY(x, y, z), sandstoneLightZY(x, y, z), 0.35 + t * 0.6);
  };

  // Dry inner flume lining with authentic pale dry calcium waterline mineral band (strictly dry stone!)
  const flumeInnerWallXY = (x, y, z) => {
    const base = lerpColorHex(baseWeatheredXY(x, y, z), midWeatheredXY(x, y, z), 0.45);
    const wave = Math.sin(x * 0.12) * 1.5;
    if (y >= 162 + wave && y <= 178 + wave) {
      const band = 1 - Math.abs(y - (170 + wave)) / 9;
      return lerpColorHex(base, limeCalcXY(x, y, z), Math.max(0, band) * 0.45);
    }
    return base;
  };

  return {
    baseWeatheredXY,
    baseWeatheredZY,
    mossDampXY,
    sandstoneLowXY,
    sandstoneMidXY,
    sandstoneMidZY,
    sandstoneLightXY,
    sandstoneLightZY,
    keystoneCream,
    mortarJoint,
    lowerWallXY,
    lowerWallZY,
    upperWallXY,
    upperWallZY,
    catwalkXZ,
    flumeFloorXZ,
    flumeInnerWallXY,
    weepStainXY,
    oakTimber,
    wroughtIron,
    castBrass,
  };
}

function stampPierCutwater(g, cx, baseY, topY, startZ, endZ, dirSign, stoneXY, stoneZY, trimFn) {
  const height = Math.max(1, topY - baseY);
  const depth = Math.abs(endZ - startZ);
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / height;
    const reach = Math.max(1, Math.round(depth * (1 - t * 0.72)));
    const isCap = y >= topY - 3;
    for (let step = 0; step <= reach; step += 1) {
      const z = startZ + dirSign * step;
      if (z < 0 || z >= TIER_DIM_Z) continue;
      const halfW = Math.max(1, Math.round((reach - step) * 0.85 + 2));
      const x0 = Math.max(0, cx - halfW);
      const x1 = Math.min(TIER_DIM_X - 1, cx + halfW);
      const fn = isCap ? trimFn : (step >= reach - 1 ? stoneXY : stoneZY);
      g.box(x0, y, z, x1, y, z, fn, isCap ? 'ashlar' : 'stone');
    }
  }
}

function stampProudKeystone(g, cx, crownY, zFace, outDir, halfW, height, keyFn) {
  // Tapered wedge-shaped Romanesque keystone projecting +2 vox beyond archivolt face
  for (let dy = 0; dy < height; dy += 1) {
    const w = halfW + (dy >= Math.floor(height * 0.55) ? 1 : 0);
    const z0 = Math.min(zFace, zFace + outDir * 3);
    const z1 = Math.max(zFace, zFace + outDir * 3);
    g.box(cx - w, crownY + dy, z0, cx + w, crownY + dy, z1, keyFn, 'ashlar');
  }
}

function stampWeepDripSpout(g, cx, cy, zWall, outDir, trimFn, ironFn, stainFn, dropLen = 22) {
  // Projecting stone rainwater weep spout under upper flume cornice
  const zTip = Math.max(0, Math.min(TIER_DIM_Z - 1, zWall + outDir * 5));
  const zMin = Math.min(zWall, zTip);
  const zMax = Math.max(zWall, zTip);
  g.box(cx - 2, cy, zMin, cx + 2, cy + 2, zMax, trimFn, 'ashlar');
  // Hollow top channel of projecting weep spout
  g.clearBox(cx - 1, cy + 2, Math.min(zWall + outDir, zTip), cx + 1, cy + 2, Math.max(zWall + outDir, zTip));
  // Subtle iron drip pin beneath spout tip
  g.box(cx, cy - 2, zTip, cx, cy - 1, zTip, ironFn, 'iron');
  // Faint mossy/mineral damp drip streak descending spandrel face beneath spout
  for (let dy = 3; dy <= dropLen; dy += 1) {
    const wy = cy - dy;
    if (wy < 10) break;
    const spread = dy < 10 ? 1 : 0;
    for (let dx = -spread; dx <= spread; dx += 1) {
      if (g.get(cx + dx, wy, zWall) !== 0) {
        g.set(cx + dx, wy, zWall, stainFn, 'stone');
      }
    }
  }
}

function buildLowerTierPart(P, options) {
  const g = new VoxelCraftGrid(TIER_DIM_X, TIER_DIM_Y, TIER_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // -------------------------------------------------------------------------
  // 1. MONUMENTAL LOWER ARCADE BODY (2 grand semicircular arches, y = 0..176)
  // Pier centers: west half-pier [0..27], center pier [100..155], east half-pier [228..255]
  // Grand arch centers: x = 64 (-4.0m) and x = 192 (+4.0m), radius = 36 (4.5m clear span)
  // -------------------------------------------------------------------------
  g.box(0, 0, 8, 255, 176, 87, P.lowerWallXY, 'ashlar');
  // Orthogonal ZY end-seam masonry skins at west/east mate planes
  g.box(0, 0, 8, 1, 176, 87, P.lowerWallZY, 'ashlar');
  g.box(254, 0, 8, 255, 176, 87, P.lowerWallZY, 'ashlar');

  // Chamfered weathered stone stepped pier plinths spanning exact z = 0..95 at y = 0..27
  const pierFootings = [
    [0, 31, false, true],
    [96, 159, true, true],
    [224, 255, true, false],
  ];
  for (const [px0, px1, chamferLeft, chamferRight] of pierFootings) {
    g.box(px0, 0, 0, px1, 13, 95, P.lowerWallXY, 'stone');
    g.box(px0, 14, 3, px1, 23, 92, P.lowerWallXY, 'stone');
    // Dressed stone bevel water-table cap (y = 24..27)
    g.box(px0, 24, 5, px1, 25, 90, P.sandstoneLightXY, 'ashlar');
    g.box(px0, 26, 6, px1, 27, 89, P.keystoneCream, 'ashlar');
    // Chamfer exposed plinth corners for true Romanesque octagonal-footing feel
    if (chamferLeft) {
      g.clearBox(px0, 14, 3, px0 + 2, 27, 5);
      g.clearBox(px0, 14, 90, px0 + 2, 27, 92);
    }
    if (chamferRight) {
      g.clearBox(px1 - 2, 14, 3, px1, 27, 5);
      g.clearBox(px1 - 2, 14, 90, px1, 27, 92);
    }
  }

  // Cutwater triangular buttress spurs on center pier (both faces)
  stampPierCutwater(g, 128, 0, 76, 8, 1, -1, P.lowerWallXY, P.lowerWallZY, P.keystoneCream);
  stampPierCutwater(g, 128, 0, 76, 87, 94, 1, P.lowerWallXY, P.lowerWallZY, P.keystoneCream);

  // Carve the 2 grand semicircular arch barrels completely through Z
  const archCenters = [64, 192];
  const archSpringY = 112;
  const archRadius = 36;
  for (const cx of archCenters) {
    // Rectangular passage below springline (y = 0..112)
    g.clearBox(cx - archRadius, 0, 0, cx + archRadius, archSpringY, TIER_DIM_Z - 1);
    // Semicircular vaulted soffit above springline
    for (let dx = -archRadius; dx <= archRadius; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, archRadius * archRadius - dx * dx)));
      g.clearBox(cx + dx, archSpringY, 0, cx + dx, archSpringY + h, TIER_DIM_Z - 1);
    }
    // Paint orthogonal ZY intrados pier flanks inside each arch passage
    g.box(cx - archRadius - 1, 28, 8, cx - archRadius - 1, archSpringY, 87, P.lowerWallZY, 'ashlar');
    g.box(cx + archRadius + 1, 28, 8, cx + archRadius + 1, archSpringY, 87, P.lowerWallZY, 'ashlar');

    // Recessed coffered vault ribs along intrados
    for (const ribZ of [18, 38, 57, 77]) {
      for (let dx = -archRadius; dx <= archRadius; dx += 1) {
        const h = Math.floor(Math.sqrt(Math.max(0, archRadius * archRadius - dx * dx)));
        g.box(cx + dx, archSpringY + h, ribZ, cx + dx, archSpringY + h + 2, ribZ + 2, P.keystoneCream, 'ashlar');
      }
    }
  }

  // Stamp stepped double-tier Romanesque archivolts & proud keystones on BOTH faces
  const frontAshlar = bindFrameMaterial(wallFrame(g, 'front', 87), 'ashlar');
  const rearAshlar = bindFrameMaterial(wallFrame(g, 'rear', 8), 'ashlar');

  for (const cx of archCenters) {
    // Inner archivolt voussoirs
    archRing(frontAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius,
      thickness: 7,
      depth: 10,
      stone: P.sandstoneLightXY,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius,
      thickness: 7,
      depth: 10,
      stone: P.sandstoneLightXY,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    // Outer stepped hood moulding ring (crisp Romanesque double-order arch)
    archRing(frontAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius + 7,
      thickness: 3,
      depth: 12,
      stone: P.keystoneCream,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius + 7,
      thickness: 3,
      depth: 12,
      stone: P.keystoneCream,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    // Tall proud carved wedge keystones on both faces
    stampProudKeystone(g, cx, archSpringY + archRadius, 87, 1, 3, 12, P.keystoneCream);
    stampProudKeystone(g, cx, archSpringY + archRadius, 8, -1, 3, 12, P.keystoneCream);
  }

  // Moulded stepped impost cornice bands at arch springline (y = 106..113) on piers
  for (const [px0, px1] of [[0, 29], [98, 157], [226, 255]]) {
    g.box(px0, 106, 5, px1, 108, 90, P.sandstoneMidXY, 'ashlar');
    g.box(px0, 109, 3, px1, 113, 92, P.keystoneCream, 'ashlar');
  }

  // Monumental stepped pilasters at center pier (128) and end piers (11, 244)
  for (const px of [11, 128, 244]) {
    steppedPier(frontAshlar, {
      center: px,
      base: 26,
      spring: 174,
      half: 6,
      stone: P.sandstoneMidXY,
      trim: P.keystoneCream,
    });
    steppedPier(rearAshlar, {
      center: px,
      base: 26,
      spring: 174,
      half: 6,
      stone: P.sandstoneMidXY,
      trim: P.keystoneCream,
    });
  }

  // Carved spandrel relief medallions on center pier spandrel (x = 128, y = 148)
  for (const zFace of [8, 87]) {
    const out = zFace === 87 ? 1 : -1;
    g.box(121, 141, zFace + out, 135, 155, zFace + out * 2, P.keystoneCream, 'ashlar');
    g.clearBox(123, 143, zFace + out, 133, 153, zFace + out * 2);
    g.box(125, 145, zFace + out, 131, 151, zFace + out * 2, P.sandstoneLowXY, 'ashlar');
    g.box(127, 147, zFace + out * 2, 129, 149, zFace + out * 2, P.keystoneCream, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 2. MONUMENTAL SPRINGLINE STRINGCOURSE & CORNICE AT y = 12.0m (y = 175..191)
  // Full 256 x 96 deck ensuring seamless mate to aqueduct_upper_flume at y = 12.0m.
  // -------------------------------------------------------------------------
  g.box(0, 175, 6, 255, 178, 89, P.sandstoneLowXY, 'ashlar');
  // Modillion bracket row along both faces
  for (let dx = 4; dx <= 252; dx += 8) {
    g.box(dx - 2, 178, 2, dx + 2, 183, 8, P.sandstoneLightXY, 'ashlar');
    g.box(dx - 2, 178, 87, dx + 2, 183, 93, P.sandstoneLightXY, 'ashlar');
  }
  // Overhanging upper cornice slab peaking at exact y = 191 (12.0m)
  g.box(0, 184, 0, 255, 189, 95, P.sandstoneLightXY, 'ashlar');
  g.box(0, 190, 0, 255, 191, 95, P.catwalkXZ, 'ashlar');
  // Recessed shadow drip groove under cornice edge
  g.clearBox(0, 184, 1, 255, 185, 2);
  g.clearBox(0, 184, 93, 255, 185, 94);

  return finish(`${entryId}_lower_tier`, g, options);
}

function buildUpperFlumePart(P, options) {
  const g = new VoxelCraftGrid(TIER_DIM_X, TIER_DIM_Y, TIER_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // -------------------------------------------------------------------------
  // 1. UPPER ARCADE (4 semicircular arches on exact 4.0m bays, local y = 0..126)
  // Bay centers: 32, 96, 160, 224. Pier centers: 0/255, 64, 128, 192.
  // -------------------------------------------------------------------------
  // Continuous plinth curb resting on the y = 12.0m cornice
  g.box(0, 0, 6, 255, 7, 89, P.sandstoneLowXY, 'ashlar');
  g.box(0, 6, 5, 255, 7, 90, P.keystoneCream, 'ashlar');
  // Main upper arcade masonry wall
  g.box(0, 8, 12, 255, 126, 83, P.upperWallXY, 'ashlar');
  // Orthogonal ZY end-seam skins
  g.box(0, 8, 12, 1, 126, 83, P.upperWallZY, 'ashlar');
  g.box(254, 8, 12, 255, 126, 83, P.upperWallZY, 'ashlar');

  const upperArchCenters = [32, 96, 160, 224];
  const upperSpringY = 66;
  const upperRadius = 19;

  for (const cx of upperArchCenters) {
    // Carve open upper arcade bay completely through Z
    g.clearBox(cx - upperRadius, 8, 0, cx + upperRadius, upperSpringY, TIER_DIM_Z - 1);
    for (let dx = -upperRadius; dx <= upperRadius; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, upperRadius * upperRadius - dx * dx)));
      g.clearBox(cx + dx, upperSpringY, 0, cx + dx, upperSpringY + h, TIER_DIM_Z - 1);
    }
    // Orthogonal ZY pier flanks inside upper arch bays
    g.box(cx - upperRadius - 1, 8, 12, cx - upperRadius - 1, upperSpringY, 83, P.upperWallZY, 'ashlar');
    g.box(cx + upperRadius + 1, 8, 12, cx + upperRadius + 1, upperSpringY, 83, P.upperWallZY, 'ashlar');
  }

  // Stamp stepped arch rings, proud keystones & stepped pilasters on BOTH faces
  const frontAshlar = bindFrameMaterial(wallFrame(g, 'front', 83), 'ashlar');
  const rearAshlar = bindFrameMaterial(wallFrame(g, 'rear', 12), 'ashlar');

  for (const cx of upperArchCenters) {
    archRing(frontAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius,
      thickness: 5,
      depth: 8,
      stone: P.sandstoneLightXY,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius,
      thickness: 5,
      depth: 8,
      stone: P.sandstoneLightXY,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    // Outer hood moulding bevel on upper arches
    archRing(frontAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius + 5,
      thickness: 2,
      depth: 10,
      stone: P.keystoneCream,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius + 5,
      thickness: 2,
      depth: 10,
      stone: P.keystoneCream,
      joint: P.mortarJoint,
      key: P.keystoneCream,
    });
    // Proud carved wedge keystones on upper tier arches
    stampProudKeystone(g, cx, upperSpringY + upperRadius, 83, 1, 2, 8, P.keystoneCream);
    stampProudKeystone(g, cx, upperSpringY + upperRadius, 12, -1, 2, 8, P.keystoneCream);
  }

  // Stepped pilasters at 4.0m structural bays (64, 128, 192) and end piers (8, 247)
  for (const px of [8, 64, 128, 192, 247]) {
    steppedPier(frontAshlar, {
      center: px,
      base: 8,
      spring: 122,
      half: 5,
      stone: P.sandstoneMidXY,
      trim: P.keystoneCream,
    });
    steppedPier(rearAshlar, {
      center: px,
      base: 8,
      spring: 122,
      half: 5,
      stone: P.sandstoneMidXY,
      trim: P.keystoneCream,
    });
  }

  // Upper impost bands at springline (y = 63..66) on upper piers
  for (const [px0, px1] of [[0, 14], [50, 78], [114, 142], [178, 206], [241, 255]]) {
    g.box(px0, 63, 9, px1, 66, 86, P.keystoneCream, 'ashlar');
  }

  // Upper frieze stringcourse band at y = 114..118
  g.box(0, 114, 10, 255, 117, 85, P.sandstoneLightXY, 'ashlar');
  g.box(0, 117, 9, 255, 118, 86, P.keystoneCream, 'ashlar');

  // -------------------------------------------------------------------------
  // 2. CROWNING CORNICE, WEEP DRIPS & DUAL INSPECTION CATWALKS (local y = 127..159)
  // -------------------------------------------------------------------------
  // Stepped sandstone corbels supporting cantilevered inspection catwalks
  for (let cx = 8; cx <= 248; cx += 16) {
    g.box(cx - 2, 127, 6, cx + 2, 133, 12, P.sandstoneLightXY, 'ashlar');
    g.box(cx - 2, 134, 2, cx + 2, 140, 12, P.keystoneCream, 'ashlar');
    g.box(cx - 2, 127, 83, cx + 2, 133, 89, P.sandstoneLightXY, 'ashlar');
    g.box(cx - 2, 134, 83, cx + 2, 140, 93, P.keystoneCream, 'ashlar');
  }

  // Full-width crowning cornice & flume sub-bed slab (local y = 141..146, z = 0..95)
  g.box(0, 141, 0, 255, 145, 95, P.sandstoneLightXY, 'ashlar');
  g.box(0, 146, 0, 255, 146, 95, P.catwalkXZ, 'ashlar');

  // Carved projecting weep-drip drainage spouts with subtle damp/mineral streaks below
  for (const wx of [32, 96, 160, 224]) {
    stampWeepDripSpout(g, wx, 138, 12, -1, P.keystoneCream, P.wroughtIron, P.weepStainXY, 24);
    stampWeepDripSpout(g, wx, 138, 83, 1, P.keystoneCream, P.wroughtIron, P.weepStainXY, 24);
  }

  // Iron safety handrail with brass finial caps along both inspection catwalks (local y = 147..164)
  g.box(0, 162, 2, 255, 163, 2, P.wroughtIron, 'iron');
  g.box(0, 154, 2, 255, 154, 2, P.wroughtIron, 'iron');
  for (let rx = 8; rx <= 248; rx += 16) {
    g.box(rx, 147, 2, rx + 1, 163, 3, P.wroughtIron, 'iron');
    g.box(rx, 164, 2, rx + 1, 164, 3, P.castBrass, 'brass');
  }

  // Front/south catwalk railing at z = 93 (interrupted cleanly at center drop-sluice chute x=114..142)
  g.box(0, 162, 93, 113, 163, 93, P.wroughtIron, 'iron');
  g.box(0, 154, 93, 113, 154, 93, P.wroughtIron, 'iron');
  g.box(143, 162, 93, 255, 163, 93, P.wroughtIron, 'iron');
  g.box(143, 154, 93, 255, 154, 93, P.wroughtIron, 'iron');
  for (let rx = 8; rx <= 248; rx += 16) {
    if (rx >= 112 && rx <= 144) continue;
    g.box(rx, 147, 92, rx + 1, 163, 93, P.wroughtIron, 'iron');
    g.box(rx, 164, 92, rx + 1, 164, 93, P.castBrass, 'brass');
  }

  // -------------------------------------------------------------------------
  // 3. TOP 3.0m x 2.0m COMPLETELY EMPTY DRY CLOSED-SHELL STONE FLUME CHANNEL
  // Local y = 160..191 (world y = 22.0m..24.0m), interior z = 24..71 (48 vox = 3.0m).
  // ZERO STATIC WATER VOXELS.
  // -------------------------------------------------------------------------
  // Waterproof stone channel floor bed (local y = 147..159, orthogonal XZ flagstones)
  g.box(0, 147, 14, 255, 158, 81, P.baseWeatheredXY, 'stone');
  g.box(0, 159, 14, 255, 159, 81, P.flumeFloorXZ, 'stone');

  // North/rear channel wall (z = 14..23, y = 160..191 -> world 22.0..24.0m)
  g.box(0, 160, 14, 255, 187, 23, P.upperWallXY, 'ashlar');
  g.box(0, 160, 22, 255, 187, 23, P.flumeInnerWallXY, 'stone');
  g.box(0, 188, 13, 255, 190, 24, P.sandstoneLightXY, 'ashlar');
  g.box(0, 191, 14, 255, 191, 23, P.keystoneCream, 'ashlar');

  // South/front channel wall (z = 72..81, y = 160..191 -> world 22.0..24.0m)
  g.box(0, 160, 72, 255, 187, 81, P.upperWallXY, 'ashlar');
  g.box(0, 160, 72, 255, 187, 73, P.flumeInnerWallXY, 'stone');
  g.box(0, 188, 71, 255, 190, 82, P.sandstoneLightXY, 'ashlar');
  g.box(0, 191, 72, 255, 191, 81, P.keystoneCream, 'ashlar');

  // External structural buttress ribs stiffening the flume walls at 4.0m intervals
  for (const bx of [8, 64, 128, 192, 247]) {
    g.box(bx - 4, 147, 10, bx + 4, 187, 14, P.sandstoneMidXY, 'ashlar');
    g.box(bx - 5, 188, 9, bx + 5, 191, 14, P.keystoneCream, 'ashlar');
    if (bx !== 128) {
      g.box(bx - 4, 147, 81, bx + 4, 187, 85, P.sandstoneMidXY, 'ashlar');
      g.box(bx - 5, 188, 81, bx + 5, 191, 86, P.keystoneCream, 'ashlar');
    }
  }

  // Strictly guarantee the 3.0m x 2.0m interior channel is 100% empty dry air (ZERO water voxels)
  g.clearBox(0, 160, 24, 255, 191, 71);

  // -------------------------------------------------------------------------
  // 4. SIDE DROP-SLUICE CHUTE, STONE GUIDE GROOVES & WINCH GANTRY (x = 112..144)
  // Houses kinetic child node `kp_aqueduct_sluice_gate` at pivot (0, 22.0, 1.8).
  // -------------------------------------------------------------------------
  // Carve side drop-sluice opening in front/south channel wall (x = 117..139, y = 160..191)
  g.clearBox(117, 160, 72, 139, 191, 86);

  // Carved stone guide groove jambs at x = 113..116 and x = 140..143 with vertical slot at z = 75..79
  for (const gx0 of [113, 140]) {
    g.box(gx0, 160, 72, gx0 + 3, 191, 83, P.keystoneCream, 'ashlar');
  }
  g.clearBox(114, 160, 75, 116, 191, 79);
  g.clearBox(140, 160, 75, 142, 191, 79);

  // Projecting stone drop-sluice spillway chute extending to z = 95 (empty dry chute)
  g.box(114, 147, 82, 142, 158, 95, P.baseWeatheredXY, 'stone');
  g.box(114, 159, 82, 142, 159, 95, P.flumeFloorXZ, 'stone');
  g.box(114, 160, 82, 117, 174, 95, P.sandstoneLightXY, 'ashlar');
  g.box(139, 160, 82, 142, 174, 95, P.sandstoneLightXY, 'ashlar');
  g.clearBox(118, 160, 82, 138, 191, 95);

  // Heavy oak timber sluice winch gantry posts & cross-beam (staying <= y = 191)
  g.box(111, 147, 74, 114, 189, 80, P.oakTimber, 'timber');
  g.box(142, 147, 74, 145, 189, 80, P.oakTimber, 'timber');
  g.box(110, 186, 74, 146, 191, 80, P.oakTimber, 'timber');
  // Iron tie-straps around oak gantry posts
  for (const strapY of [162, 176, 188]) {
    g.box(111, strapY, 73, 114, strapY + 1, 81, P.wroughtIron, 'iron');
    g.box(142, strapY, 73, 145, strapY + 1, 81, P.wroughtIron, 'iron');
  }

  // Brass winch drum, toothed wheel & iron crank mounted on front face of gantry beam
  g.box(117, 187, 81, 139, 190, 83, P.castBrass, 'brass');
  g.box(140, 185, 81, 143, 191, 84, P.castBrass, 'brass');
  g.box(113, 185, 81, 116, 191, 84, P.castBrass, 'brass');
  // Iron crank arm & ratchet pawl
  strand(
    g,
    [
      [144, 188, 82],
      [147, 188, 82],
      [147, 181, 82],
      [150, 181, 82],
    ],
    P.wroughtIron,
    0,
    'iron'
  );

  return finish(`${entryId}_upper_flume`, g, options);
}

function buildSluiceGatePart(P, options) {
  // Exact 1.75m (28 vox) wide x 2.0m (32 vox) tall x 0.375m (6 vox) thick sluice gate leaf
  // Slides cleanly inside stone guide grooves at localOffset { x: 0, y: 22.0, z: 1.8 }.
  const gw = 28;
  const gh = 32;
  const gd = 6;
  const g = new VoxelCraftGrid(gw, gh, gd, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // Heavy oak plank core
  g.box(2, 2, 1, gw - 3, gh - 4, gd - 2, P.oakTimber, 'timber');

  // Wrought-iron perimeter frame & horizontal reinforcing ribs
  g.box(0, 0, 0, gw - 1, 2, gd - 1, P.wroughtIron, 'iron');
  g.box(0, gh - 5, 0, gw - 1, gh - 3, gd - 1, P.wroughtIron, 'iron');
  g.box(0, 0, 0, 2, gh - 3, gd - 1, P.wroughtIron, 'iron');
  g.box(gw - 3, 0, 0, gw - 1, gh - 3, gd - 1, P.wroughtIron, 'iron');

  // Horizontal iron stiffener bars & vertical center bar
  for (const ry of [10, 19]) {
    g.box(2, ry, 0, gw - 3, ry + 1, gd - 1, P.wroughtIron, 'iron');
  }
  g.box(13, 2, 0, 14, gh - 4, gd - 1, P.wroughtIron, 'iron');

  // Brass bolt bosses along frame ribs
  for (const bx of [5, 13, 22]) {
    for (const by of [10, 19]) {
      g.set(bx, by, 0, P.castBrass, 'brass');
      g.set(bx, by, gd - 1, P.castBrass, 'brass');
    }
  }

  // Dual brass lifting shackle lugs at top of gate (y = gh - 2 .. gh - 1)
  for (const lx of [7, 20]) {
    g.box(lx - 1, gh - 3, 1, lx + 1, gh - 1, gd - 2, P.castBrass, 'brass');
    g.clearBox(lx, gh - 2, 2, lx, gh - 2, gd - 3);
  }

  return finish(`${entryId}_kp_aqueduct_sluice_gate`, g, options);
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const ox = part.localOffset.x;
    const oy = part.localOffset.y;
    const oz = part.localOffset.z;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }

  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();

  const lowerTierHandle = buildLowerTierPart(P, options);
  const upperFlumeHandle = buildUpperFlumePart(P, options);
  const sluiceGateHandle = buildSluiceGatePart(P, options);

  const specs = [
    {
      name: 'aqueduct_lower_tier',
      localOffset: { x: 0, y: 0, z: 0 },
      handle: lowerTierHandle,
      isKinetic: false,
    },
    {
      name: 'aqueduct_upper_flume',
      localOffset: { x: 0, y: 12, z: 0 },
      handle: upperFlumeHandle,
      isKinetic: false,
    },
    {
      name: 'kp_aqueduct_sluice_gate',
      localOffset: { x: 0, y: 22.0, z: 1.8 },
      handle: sluiceGateHandle,
      isKinetic: true,
    },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: s.isKinetic,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    isObject3D: true,
    type: 'Group',
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
      frontageSpec,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: [],
    clothParts: [],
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

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,24,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":2.4,"floorY":0,"ceiling":20.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
