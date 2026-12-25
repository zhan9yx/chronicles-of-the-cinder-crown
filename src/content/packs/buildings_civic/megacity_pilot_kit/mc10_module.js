/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc10_module.js
 * MC-10: Ceremonial Switchback Overlook Platform and Vaulted Underpass (Tier 1-3, Zone D/E).
 *
 * Nominal envelope: 16m (W) x 16m (D) x 8m (H) -> exact 256 x 128 x 256 voxels at 0.0625m.
 * Bottom-center origin: x in [-8, +8], y in [0, 8], z in [-8, +8].
 * Strictly dry hydraulic shell: empty carved stone overlook drinking basin and perimeter
 * rainwater gutter channels with zero static water voxels.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc10_switchback_overlook_platform';
export const kitId = 'MC-10';

const VS = 0.0625;
const DIM_X = 256; // 16.0m
const DIM_Y = 128; // 8.0m
const DIM_Z = 256; // 16.0m

const NAME_ZH = '仪仗折返观景平台与拱底通道';
const NAME_EN = 'Ceremonial Switchback Overlook Platform and Vaulted Underpass';

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'iron',
  'brass',
  'emissive_rune',
  'soil',
  'foliage',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_overlook_drinking_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 1600,
      spillRimY: 7.1,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['rim', 'spout_in', 'overflow_out']),
    }),
    Object.freeze({
      id: 'fc_overlook_perimeter_gutter',
      closedShell: true,
      initialMass: 0,
      capacityL: 2400,
      spillRimY: 6.4,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['terrace_runoff_in', 'downspout_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 8 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_overlook_drinking_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 2.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_perimeter_gutter_drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -5.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -6.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -5.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_nw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 6.25, z: -6.0 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.625, y: 6.25, z: -6.625 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 6.25, z: -5.75 }), yaw: Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_ne',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 6.25, z: -6.0 }), yaw: Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.625, y: 6.25, z: -6.625 }), yaw: Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.75, y: 6.25, z: -5.75 }), yaw: -Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_sw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 6.25, z: 6.0 }), yaw: -Math.PI * 0.25 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.625, y: 6.25, z: 6.625 }), yaw: -Math.PI * 0.25 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 6.25, z: 5.75 }), yaw: Math.PI * 0.75 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_se',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 6.25, z: 6.0 }), yaw: Math.PI * 0.25 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.625, y: 6.25, z: 6.625 }), yaw: Math.PI * 0.25 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.75, y: 6.25, z: 5.75 }), yaw: -Math.PI * 0.75 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([6.25, 1.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 4.3125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'scenic_harbor_overlook_balcony',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'vaulted_overlook_retaining',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ceremonial_terrace_entry_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'switchback_stair_abutment',
    }),
    Object.freeze({
      side: 'left',
      kind: 'switchback_west_stair_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'switchback_stair_abutment',
    }),
    Object.freeze({
      side: 'right',
      kind: 'switchback_east_stair_seam',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'switchback_stair_abutment',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_overlook_drinking_basin',
      portId: 'mc10_overlook_drinking_basin',
      role: 'dry_overlook_basin',
      at: Object.freeze([0.0, 7.1, 4.75]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 2.5,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
    Object.freeze({
      socketId: 'sock_perimeter_gutter_drain',
      portId: 'mc10_perimeter_gutter_drain',
      role: 'terrace_perimeter_gutter',
      at: Object.freeze([0.0, 6.25, -6.875]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 5.0,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
    Object.freeze({
      socketId: 'sock_corner_lantern_nw',
      portId: 'mc10_corner_lantern_nw',
      role: 'corner_obelisk_lantern',
      at: Object.freeze([-7.375, 7.75, -7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
    Object.freeze({
      socketId: 'sock_corner_lantern_ne',
      portId: 'mc10_corner_lantern_ne',
      role: 'corner_obelisk_lantern',
      at: Object.freeze([7.375, 7.75, -7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
    Object.freeze({
      socketId: 'sock_corner_lantern_sw',
      portId: 'mc10_corner_lantern_sw',
      role: 'corner_obelisk_lantern',
      at: Object.freeze([-7.375, 7.75, 7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
    Object.freeze({
      socketId: 'sock_corner_lantern_se',
      portId: 'mc10_corner_lantern_se',
      role: 'corner_obelisk_lantern',
      at: Object.freeze([7.375, 7.75, 7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 6.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc10_nw_vault_pier',
      minX: -8.0,
      maxX: -2.25,
      minZ: -8.0,
      maxZ: -2.25,
      baseY: 0.0,
      topY: 1.0,
      profile: 'buttressed_retaining_corner_pier',
    }),
    Object.freeze({
      id: 'plinth_mc10_ne_vault_pier',
      minX: 2.25,
      maxX: 8.0,
      minZ: -8.0,
      maxZ: -2.25,
      baseY: 0.0,
      topY: 1.0,
      profile: 'buttressed_retaining_corner_pier',
    }),
    Object.freeze({
      id: 'plinth_mc10_sw_vault_pier',
      minX: -8.0,
      maxX: -2.25,
      minZ: 2.25,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 1.0,
      profile: 'buttressed_retaining_corner_pier',
    }),
    Object.freeze({
      id: 'plinth_mc10_se_vault_pier',
      minX: 2.25,
      maxX: 8.0,
      minZ: 2.25,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 1.0,
      profile: 'buttressed_retaining_corner_pier',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'overlook_retaining_damp_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'overlook_vaulted_retaining_wall',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.125, 6.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'overlook_radial_compass_plaza',
      coordMode: 'polar_plaza',
      facadeKitId: 'ext_plaza_fan_cobble_medallion',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([6.25, 6.3125]),
      faces: Object.freeze(['top']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'viewing_parapet_balustrade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([6.25, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc10_spyglass_south', kind: 'harbor_spyglass', at: Object.freeze([0.0, 7.625, 7.375]), normal: Object.freeze([0, 0, 1]), clearanceM: 6.25 }),
    Object.freeze({ id: 'fix_mc10_lantern_nw', kind: 'obelisk_lantern', at: Object.freeze([-7.375, 7.75, -7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 7.75 }),
    Object.freeze({ id: 'fix_mc10_lantern_ne', kind: 'obelisk_lantern', at: Object.freeze([7.375, 7.75, -7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 7.75 }),
    Object.freeze({ id: 'fix_mc10_lantern_sw', kind: 'obelisk_lantern', at: Object.freeze([-7.375, 7.75, 7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 7.75 }),
    Object.freeze({ id: 'fix_mc10_lantern_se', kind: 'obelisk_lantern', at: Object.freeze([7.375, 7.75, 7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 7.75 }),
    Object.freeze({ id: 'fix_mc10_planter_sw', kind: 'terrace_planter', at: Object.freeze([-5.875, 6.625, 6.0]), normal: Object.freeze([0, 1, 0]), clearanceM: 6.25 }),
    Object.freeze({ id: 'fix_mc10_planter_se', kind: 'terrace_planter', at: Object.freeze([5.875, 6.625, 6.0]), normal: Object.freeze([0, 1, 0]), clearanceM: 6.25 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc10_overlook_drinking_basin',
      kind: 'water',
      socket: 'sock_overlook_drinking_basin',
      at: Object.freeze([0.0, 7.1, 4.75]),
    }),
    Object.freeze({
      id: 'mc10_perimeter_gutter_drain',
      kind: 'water',
      socket: 'sock_perimeter_gutter_drain',
      at: Object.freeze([0.0, 6.25, -6.875]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_nw',
      kind: 'light',
      socket: 'sock_corner_lantern_nw',
      at: Object.freeze([-7.375, 7.75, -7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_ne',
      kind: 'light',
      socket: 'sock_corner_lantern_ne',
      at: Object.freeze([7.375, 7.75, -7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_sw',
      kind: 'light',
      socket: 'sock_corner_lantern_sw',
      at: Object.freeze([-7.375, 7.75, 7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_se',
      kind: 'light',
      socket: 'sock_corner_lantern_se',
      at: Object.freeze([7.375, 7.75, 7.375]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  nominalSizeM: Object.freeze([16, 16, 8]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'warm_sandstone_terrace_vaults_balustrades_planters_and_mosaic',
      paletteHex: Object.freeze([0x9c8e78, 0xac9d85, 0xc0b197, 0xd0c3aa]),
    }),
    stone: Object.freeze({
      key: 'stone',
      role: 'weathered_damp_plinth_carriageway_alcove_backing_and_gutter_liner',
      paletteHex: Object.freeze([0x5a564f, 0x5c6854, 0x6f695f]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_terrace_viewing_benches_and_shrub_stems',
      paletteHex: Object.freeze([0x634832]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_lantern_cages_scupper_bars_spyglass_mount_and_grates',
      paletteHex: Object.freeze([0x2c3138]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'bronze_harbor_spyglass_obelisk_finials_spouts_and_compass_medallion',
      paletteHex: Object.freeze([0xc49a4c]),
    }),
    emissive_rune: Object.freeze({
      key: 'emissive_rune',
      role: 'corner_obelisk_lantern_cores',
      paletteHex: Object.freeze([0xffa83c, 0xffdf82]),
    }),
    soil: Object.freeze({
      key: 'soil',
      role: 'terrace_planter_loam_bed',
      paletteHex: Object.freeze([0x4a3b2c, 0x594837]),
    }),
    foliage: Object.freeze({
      key: 'foliage',
      role: 'sculpted_mediterranean_terrace_greenery_and_planter_shrubs',
      paletteHex: Object.freeze([0x365432, 0x486b3e, 0x5d824b]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_underpass_west',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_east',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_north',
      axis: '-z',
      at: Object.freeze([0.0, 0.0, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_south',
      axis: '+z',
      at: Object.freeze([0.0, 0.0, 8.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_terrace_north_entry',
      axis: '-z',
      at: Object.freeze([0.0, 6.25, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      widthM: 5.0,
    }),
    Object.freeze({
      id: 'mate_terrace_west_entry',
      axis: '-x',
      at: Object.freeze([-8.0, 6.25, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 4.0,
    }),
    Object.freeze({
      id: 'mate_terrace_east_entry',
      axis: '+x',
      at: Object.freeze([8.0, 6.25, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 4.0,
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
  const xyOpts = { plane: 'xy', courseH: 7, blockW: 16, variance: 0.08 };
  const zyOpts = { plane: 'zy', courseH: 7, blockD: 16, variance: 0.08 };
  const xzOpts = { plane: 'xz', blockW: 12, blockD: 10, variance: 0.08 };

  const plinthXY = paint('ashlar', 0x5d5850, xyOpts);
  const plinthZY = paint('ashlar', 0x5d5850, zyOpts);
  const mossXY = paint('ashlar', 0x52644e, xyOpts);
  const mossZY = paint('ashlar', 0x52644e, zyOpts);
  const darkSlateXZ = paint('ashlar', 0x545049, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.075 });
  const darkSlateXY = paint('ashlar', 0x545049, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.07 });

  const sandstoneBaseXY = paint('ashlar', 0x9c8e78, xyOpts);
  const sandstoneBaseZY = paint('ashlar', 0x9c8e78, zyOpts);
  const sandstoneMidXY = paint('ashlar', 0xac9d85, xyOpts);
  const sandstoneMidZY = paint('ashlar', 0xac9d85, zyOpts);
  const sandstoneLightXY = paint('ashlar', 0xc0b197, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.07 });
  const sandstoneLightZY = paint('ashlar', 0xc0b197, { plane: 'zy', courseH: 7, blockD: 14, variance: 0.07 });
  const sandstoneCream = paint('ashlar', 0xd1c4ab, { plane: 'xy', courseH: 7, blockW: 14, mortar: false, variance: 0.05 });
  const sandstoneOchre = paint('ashlar', 0xb69974, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.06 });
  const mortarJoint = paint('ashlar', 0x534c43, { plane: 'xy', courseH: 7, blockW: 14, mortar: false, variance: 0.05 });
  const weepStain = paint('ashlar', 0x4b5a47, { plane: 'xy', courseH: 7, blockW: 14, mortar: false, variance: 0.06 });

  const pavingXZ = paint('ashlar', 0xb8aa92, xzOpts);
  const oakTimber = paint('timber', 0x634832, { plane: 'xz', plankW: 3, plankLen: 24, variance: 0.075 });
  const wroughtIron = paint('metal', 0x2c3138, { variance: 0.07 });
  const castBrass = paint('metal', 0xc49a4c, { variance: 0.07 });
  const brightBrass = paint('metal', 0xd9b25e, { variance: 0.06 });
  const loamSoil = paint('plaster', 0x4d3d2e, { plane: 'xz', variance: 0.09 });

  const makeWall = (pFn, mFn, bFn, midFn) => (x, y, z) => {
    const wave = Math.round(Math.sin((x + z) * 0.08) * 2.5 + Math.cos((x - z) * 0.14) * 1.4);
    const wy = y + wave;
    if (wy < 13) {
      const moss = Math.sin(x * 0.17 + z * 0.19) > 0.05 ? 0.52 : 0.18;
      return lerpColorHex(pFn(x, y, z), mFn(x, y, z), moss);
    }
    if (wy < 24) {
      const t = (wy - 13) / 11;
      return lerpColorHex(pFn(x, y, z), bFn(x, y, z), t * 0.78);
    }
    const t = Math.max(0, Math.min(1, (y - 24) / 72));
    return lerpColorHex(bFn(x, y, z), midFn(x, y, z), t);
  };

  const wallXY = makeWall(plinthXY, mossXY, sandstoneBaseXY, sandstoneMidXY);
  const wallZY = makeWall(plinthZY, mossZY, sandstoneBaseZY, sandstoneMidZY);

  const foliageFn = (x, y, z) => {
    const h = Math.sin(x * 0.53 + y * 0.41 + z * 0.61) * 0.5 + 0.5;
    if (y > 113 || h > 0.68) return 0x5d824b;
    if (h > 0.32) return 0x486b3e;
    return 0x365432;
  };

  return {
    plinthXY,
    plinthZY,
    darkSlateXZ,
    darkSlateXY,
    sandstoneBaseXY,
    sandstoneMidXY,
    sandstoneMidZY,
    sandstoneLightXY,
    sandstoneLightZY,
    sandstoneCream,
    sandstoneOchre,
    mortarJoint,
    weepStain,
    wallXY,
    wallZY,
    pavingXZ,
    oakTimber,
    wroughtIron,
    castBrass,
    brightBrass,
    loamSoil,
    foliageFn,
  };
}

function stampCompassRoseMosaic(g, cx, cz, deckY, P) {
  const outerR = 68;
  for (let z = cz - outerR; z <= cz + outerR; z += 1) {
    const dz = z - cz;
    for (let x = cx - outerR; x <= cx + outerR; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dz);
      if (r > outerR) continue;

      let col = null;
      let mat = 'ashlar';
      const ang = Math.atan2(dz, dx);

      if (r <= 6.5) {
        col = r <= 2.8 ? P.brightBrass : P.castBrass;
        mat = 'brass';
      } else if (r <= 9.5) {
        col = P.darkSlateXZ;
        mat = 'stone';
      } else if (r >= outerR - 3.5) {
        // Outer dark stone ring with 8 inlaid brass degree markers
        const degTick = Math.abs(Math.sin(4 * ang)) < 0.06;
        col = degTick ? P.castBrass : P.darkSlateXZ;
        mat = degTick ? 'brass' : 'stone';
      } else if (r >= outerR - 8.5 && r <= outerR - 5.5) {
        col = P.sandstoneCream;
      } else if (r >= 37.0 && r <= 40.5) {
        const cardTick = Math.abs(Math.sin(2 * ang)) < 0.08;
        col = cardTick ? P.castBrass : P.darkSlateXZ;
        mat = cardTick ? 'brass' : 'stone';
      } else {
        const cardinalDist = Math.abs(Math.sin(2 * ang));
        const interDist = Math.abs(Math.cos(2 * ang));
        const cardinalWidth = Math.max(0.035, (1 - r / 62) * 0.30);
        const interWidth = Math.max(0.025, (1 - r / 48) * 0.24);

        if (r <= 61 && cardinalDist < cardinalWidth) {
          const halfSide = Math.sin(4 * ang) >= 0;
          col = halfSide ? P.sandstoneCream : P.sandstoneOchre;
        } else if (r <= 47 && interDist < interWidth) {
          const halfSide = Math.sin(4 * ang + Math.PI * 0.5) >= 0;
          col = halfSide ? P.sandstoneCream : P.darkSlateXZ;
          if (!halfSide) mat = 'stone';
        } else if (r <= 37) {
          // Subtle radial sector paving inside inner astrolabe ring
          const sector = (Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16) & 1) === 0;
          col = sector ? P.sandstoneLightXY : P.pavingXZ;
        }
      }

      if (col) {
        g.set(x, deckY, z, col, mat);
      }
    }
  }
}

function stampBalustradeRun(g, x0, z0, x1, z1, baseY, P) {
  const horizontalX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  const midFn = horizontalX ? P.sandstoneMidXY : P.sandstoneMidZY;
  const lightFn = horizontalX ? P.sandstoneLightXY : P.sandstoneLightZY;
  // Lower plinth curb (baseY+1..baseY+3)
  g.box(x0, baseY + 1, z0, x1, baseY + 3, z1, midFn, 'ashlar');
  // Upper moulded handrail coping (baseY+14..baseY+16)
  g.box(
    horizontalX ? x0 : x0 - 1,
    baseY + 14,
    horizontalX ? z0 - 1 : z0,
    horizontalX ? x1 : x1 + 1,
    baseY + 15,
    horizontalX ? z1 + 1 : z1,
    lightFn,
    'ashlar'
  );
  g.box(
    horizontalX ? x0 : x0 - 1,
    baseY + 16,
    horizontalX ? z0 - 1 : z0,
    horizontalX ? x1 : x1 + 1,
    baseY + 16,
    horizontalX ? z1 + 1 : z1,
    P.sandstoneCream,
    'ashlar'
  );

  // Turned vase-profile stone balusters spaced every 8 voxels (0.5m)
  if (horizontalX) {
    const midZ = Math.floor((z0 + z1) * 0.5);
    for (let x = x0 + 4; x <= x1 - 4; x += 8) {
      g.box(x - 1, baseY + 4, midZ - 1, x + 1, baseY + 13, midZ + 1, lightFn, 'ashlar');
      g.box(x - 2, baseY + 7, midZ - 2, x + 2, baseY + 10, midZ + 2, P.sandstoneCream, 'ashlar');
    }
  } else {
    const midX = Math.floor((x0 + x1) * 0.5);
    for (let z = z0 + 4; z <= z1 - 4; z += 8) {
      g.box(midX - 1, baseY + 4, z - 1, midX + 1, baseY + 13, z + 1, lightFn, 'ashlar');
      g.box(midX - 2, baseY + 7, z - 2, midX + 2, baseY + 10, z + 2, P.sandstoneCream, 'ashlar');
    }
  }
}

function stampHarborSpyglass(g, cx, cz, deckY, P) {
  // Sculpted viewing balcony pedestal + bronze harbor spyglass on iron gimbal (aimed south +Z)
  // Raised carved stone pedestal integrated into center of south viewing balustrade
  g.box(cx - 5, deckY + 1, cz - 4, cx + 5, deckY + 15, cz + 4, P.sandstoneMidXY, 'ashlar');
  g.box(cx - 6, deckY + 16, cz - 5, cx + 6, deckY + 17, cz + 5, P.sandstoneCream, 'ashlar');
  // Wrought-iron rotating gimbal collar & stanchion fork (y = 118..122)
  g.box(cx - 2, deckY + 18, cz - 2, cx + 2, deckY + 19, cz + 2, P.wroughtIron, 'iron');
  g.box(cx - 1, deckY + 20, cz - 1, cx + 1, deckY + 22, cz + 1, P.wroughtIron, 'iron');
  g.box(cx - 2, deckY + 21, cz - 1, cx + 2, deckY + 22, cz + 1, P.castBrass, 'brass');
  // Tapered cast-bronze spyglass barrel (eyepiece toward terrace -Z, wide lens hood toward +Z harbor)
  g.box(cx - 1, deckY + 22, cz - 5, cx + 1, deckY + 23, cz - 2, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 22, cz - 1, cx + 1, deckY + 24, cz + 3, P.brightBrass, 'brass');
  g.box(cx - 2, deckY + 22, cz + 4, cx + 2, deckY + 25, cz + 7, P.castBrass, 'brass');
  // Darkened iron objective ring & sight vane
  g.box(cx - 2, deckY + 22, cz + 7, cx + 2, deckY + 25, cz + 7, P.wroughtIron, 'iron');
  g.clearBox(cx - 1, deckY + 23, cz + 7, cx + 1, deckY + 24, cz + 7);
}

function stampCornerObeliskLantern(g, cx, cz, deckY, P) {
  // Heavy ashlar corner pedestal (y = 101..116)
  g.box(cx - 6, deckY + 1, cz - 6, cx + 6, deckY + 14, cz + 6, P.sandstoneMidXY, 'ashlar');
  g.box(cx - 7, deckY + 15, cz - 7, cx + 7, deckY + 16, cz + 7, P.sandstoneCream, 'ashlar');

  // Tapered obelisk collar (y = 117..119)
  g.box(cx - 5, deckY + 17, cz - 5, cx + 5, deckY + 19, cz + 5, P.sandstoneCream, 'ashlar');

  // Wrought-iron lantern cage corners & frame (y = 120..124)
  g.box(cx - 4, deckY + 20, cz - 4, cx + 4, deckY + 20, cz + 4, P.wroughtIron, 'iron');
  g.box(cx - 4, deckY + 24, cz - 4, cx + 4, deckY + 24, cz + 4, P.wroughtIron, 'iron');
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      g.box(cx + sx, deckY + 20, cz + sz, cx + sx, deckY + 24, cz + sz, P.wroughtIron, 'iron');
    }
  }

  // Warm beacon glow core inside lantern (emissive_rune, y = 121..123)
  g.box(cx - 2, deckY + 21, cz - 2, cx + 2, deckY + 23, cz + 2, 0xffa83c, 'emissive_rune');
  g.box(cx - 1, deckY + 21, cz - 1, cx + 1, deckY + 23, cz + 1, 0xffdf82, 'emissive_rune');

  // Cast-brass pyramidal obelisk cap peaking at exact y = 127 (8.0m)
  g.box(cx - 3, deckY + 25, cz - 3, cx + 3, deckY + 25, cz + 3, P.castBrass, 'brass');
  g.box(cx - 2, deckY + 26, cz - 2, cx + 2, deckY + 26, cz + 2, P.brightBrass, 'brass');
  g.box(cx - 1, deckY + 27, cz - 1, cx + 1, deckY + 27, cz + 1, P.brightBrass, 'brass');
}

function stampDryDrinkingBasin(g, cx, cz, deckY, P) {
  // Stepped circular ashlar dais (y = 101..103)
  const daisR = 20;
  const outerR = 16;
  const innerR = 12;

  for (let z = cz - daisR; z <= cz + daisR; z += 1) {
    const dz = z - cz;
    for (let x = cx - daisR; x <= cx + daisR; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dz);
      if (r <= daisR) {
        g.box(x, deckY + 1, z, x, deckY + 2, z, P.sandstoneMidXY, 'ashlar');
      }
      if (r <= outerR + 1.5) {
        g.set(x, deckY + 3, z, P.sandstoneLightXY, 'ashlar');
      }
      // Thick closed-shell stone basin walls (y = 104..114 -> spillRimY = 7.125m ~ 7.1m)
      if (r <= outerR) {
        // Waterproof basin bottom floor (y = 104..106)
        g.box(x, deckY + 4, z, x, deckY + 6, z, P.darkSlateXZ, 'stone');
        // Outer basin wall ring (r > innerR) rising to y = 112
        if (r > innerR) {
          g.box(x, deckY + 7, z, x, deckY + 12, z, P.sandstoneLightXY, 'ashlar');
        }
      }
      // Molded overhanging basin rim at y = 113..114
      if (r <= outerR + 1.2 && r >= innerR - 0.5) {
        g.box(x, deckY + 13, z, x, deckY + 14, z, P.sandstoneCream, 'ashlar');
      }
    }
  }

  // Strictly guarantee interior basin cavity (y = 107..114, r < innerR - 0.5) is 100% empty dry air
  for (let z = cz - innerR; z <= cz + innerR; z += 1) {
    const dz = z - cz;
    for (let x = cx - innerR; x <= cx + innerR; x += 1) {
      const dx = x - cx;
      if (Math.hypot(dx, dz) < innerR - 0.5) {
        g.clearBox(x, deckY + 7, z, x, deckY + 16, z);
      }
    }
  }

  // Central carved fluted stone drinking-spout column & 4 cast-brass spouts
  g.box(cx - 3, deckY + 7, cz - 3, cx + 3, deckY + 18, cz + 3, P.sandstoneLightXY, 'ashlar');
  g.box(cx - 4, deckY + 15, cz - 4, cx + 4, deckY + 17, cz + 4, P.sandstoneCream, 'ashlar');
  g.box(cx - 2, deckY + 19, cz - 2, cx + 2, deckY + 20, cz + 2, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 21, cz - 1, cx + 1, deckY + 22, cz + 1, P.brightBrass, 'brass');
  // Four projecting bronze water spouts pointing into the strictly dry basin
  g.box(cx - 6, deckY + 15, cz - 1, cx - 4, deckY + 16, cz + 1, P.castBrass, 'brass');
  g.box(cx + 4, deckY + 15, cz - 1, cx + 6, deckY + 16, cz + 1, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 15, cz - 6, cx + 1, deckY + 16, cz - 4, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 15, cz + 4, cx + 1, deckY + 16, cz + 6, P.castBrass, 'brass');
}

function stampIntegratedTerraceBench(g, x0, z0, x1, z1, deckY, P) {
  // Carved stone bench plinth & scrolled armrest supports
  g.box(x0, deckY + 1, z0, x0 + 4, deckY + 9, z1, P.sandstoneMidXY, 'ashlar');
  g.box(x1 - 4, deckY + 1, z0, x1, deckY + 9, z1, P.sandstoneMidXY, 'ashlar');
  g.box(x0, deckY + 10, z0, x0 + 4, deckY + 10, z1, P.sandstoneCream, 'ashlar');
  g.box(x1 - 4, deckY + 10, z0, x1, deckY + 10, z1, P.sandstoneCream, 'ashlar');
  // Center stone leg support
  const midX = Math.floor((x0 + x1) * 0.5);
  g.box(midX - 2, deckY + 1, z0 + 1, midX + 2, deckY + 6, z1 - 1, P.sandstoneMidXY, 'ashlar');
  // Slatted oak timber seat planks & low backrest rail (facing inward toward plaza -Z)
  g.box(x0 + 4, deckY + 7, z0, x1 - 4, deckY + 8, z1, P.oakTimber, 'timber');
  g.box(x0 + 4, deckY + 9, z1 - 2, x1 - 4, deckY + 12, z1 - 1, P.oakTimber, 'timber');
  // Wrought-iron backrest brackets
  g.box(x0 + 8, deckY + 8, z1 - 1, x0 + 9, deckY + 12, z1, P.wroughtIron, 'iron');
  g.box(x1 - 9, deckY + 8, z1 - 1, x1 - 8, deckY + 12, z1, P.wroughtIron, 'iron');
}

function stampPlanterNiche(g, cx, cz, halfW, halfD, deckY, P) {
  // Carved dressed-stone planter box with bevelled rim
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const z0 = cz - halfD;
  const z1 = cz + halfD;
  g.box(x0, deckY + 1, z0, x1, deckY + 7, z1, P.sandstoneMidXY, 'ashlar');
  g.box(x0 - 1, deckY + 8, z0 - 1, x1 + 1, deckY + 9, z1 + 1, P.sandstoneCream, 'ashlar');
  // Recessed interior loam soil bed (y = 104..107)
  g.clearBox(x0 + 2, deckY + 7, z0 + 2, x1 - 2, deckY + 10, z1 - 2);
  g.box(x0 + 2, deckY + 5, z0 + 2, x1 - 2, deckY + 7, z1 - 2, P.loamSoil, 'soil');

  // Woody ornamental shrub trunk + layered multi-lobe sculpted Mediterranean greenery (foliage)
  g.box(cx - 1, deckY + 7, cz - 1, cx + 1, deckY + 11, cz + 1, P.oakTimber, 'timber');
  const lobes = [
    [0, 12, 0, halfW - 1.5, 4.2, halfD - 1.5],
    [-3, 14, -1, 3.6, 3.4, 3.4],
    [3, 14, 1, 3.6, 3.4, 3.4],
    [0, 17, 0, 3.4, 4.2, 3.2],
    [0, 20, 0, 2.0, 2.5, 2.0],
  ];
  for (const [ox, oy, oz, rx, ry, rz] of lobes) {
    const ix0 = Math.floor(cx + ox - rx);
    const ix1 = Math.ceil(cx + ox + rx);
    const iy0 = Math.floor(deckY + oy - ry);
    const iy1 = Math.min(DIM_Y - 2, Math.ceil(deckY + oy + ry));
    const iz0 = Math.floor(cz + oz - rz);
    const iz1 = Math.ceil(cz + oz + rz);
    for (let y = iy0; y <= iy1; y += 1) {
      const ny = (y - (deckY + oy)) / ry;
      for (let z = iz0; z <= iz1; z += 1) {
        const nz = (z - (cz + oz)) / rz;
        for (let x = ix0; x <= ix1; x += 1) {
          const nx = (x - (cx + ox)) / rx;
          const d = nx * nx + ny * ny + nz * nz;
          const ripple = Math.sin(x * 0.7 + y * 0.5) * Math.cos(z * 0.65) * 0.16;
          if (d + ripple <= 1.0) {
            g.set(x, y, z, P.foliageFn, 'foliage');
          }
        }
      }
    }
  }
}

function stampRetainingAlcoveAndScupper(g, faceName, plane, uCenter, P) {
  // Carve recessed arched alcove (4 vox deep) + dressed archivolt + keystone + base weep scupper
  const springY = 42;
  const r = 13;
  const r2 = r * r;
  const isXY = faceName === 'front' || faceName === 'rear';
  const outDir = (faceName === 'front' || faceName === 'right') ? 1 : -1;
  const trimFn = isXY ? P.sandstoneLightXY : P.sandstoneLightZY;
  const frame = bindFrameMaterial(wallFrame(g, faceName, plane), 'ashlar');

  for (let du = -r; du <= r; du += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, r2 - du * du)));
    const topY = springY + h;
    const u = uCenter + du;
    if (isXY) {
      const z0 = Math.max(0, Math.min(plane - outDir * 3, plane + outDir * 3));
      const z1 = Math.min(DIM_Z - 1, Math.max(plane - outDir * 3, plane + outDir * 3));
      const sillZ0 = Math.min(plane, plane - outDir * 3);
      const sillZ1 = Math.max(plane, plane - outDir * 3);
      g.clearBox(u, 18, z0, u, topY, z1);
      g.box(u, 18, plane - outDir * 4, u, topY, plane - outDir * 4, P.plinthXY, 'stone');
      g.box(u, 17, sillZ0, u, 18, sillZ1, P.sandstoneCream, 'ashlar');
    } else {
      const x0 = Math.max(0, Math.min(plane - outDir * 3, plane + outDir * 3));
      const x1 = Math.min(DIM_X - 1, Math.max(plane - outDir * 3, plane + outDir * 3));
      const sillX0 = Math.min(plane, plane - outDir * 3);
      const sillX1 = Math.max(plane, plane - outDir * 3);
      g.clearBox(x0, 18, u, x1, topY, u);
      g.box(plane - outDir * 4, 18, u, plane - outDir * 4, topY, u, P.plinthZY, 'stone');
      g.box(sillX0, 17, u, sillX1, 18, u, P.sandstoneCream, 'ashlar');
    }
  }

  archRing(frame, {
    center: uCenter,
    spring: springY,
    radius: r,
    thickness: 4,
    depth: 5,
    stone: trimFn,
    joint: P.mortarJoint,
    key: P.sandstoneCream,
  });

  // Proud keystone + recessed weep-hole drainage scupper at alcove sill (y = 18..20)
  if (isXY) {
    const zOut = plane + outDir * 2;
    g.box(uCenter - 2, springY + r, Math.min(plane, zOut), uCenter + 2, springY + r + 5, Math.max(plane, zOut), P.sandstoneCream, 'ashlar');
    g.box(uCenter - 2, 18, Math.min(plane - outDir, zOut), uCenter + 2, 21, Math.max(plane - outDir, zOut), P.sandstoneCream, 'ashlar');
    g.clearBox(uCenter - 1, 19, Math.min(plane - outDir * 2, plane + outDir), uCenter + 1, 20, Math.max(plane - outDir * 2, plane + outDir));
    g.box(uCenter, 19, plane, uCenter, 20, plane, P.wroughtIron, 'iron');
    for (let y = 3; y <= 17; y += 1) {
      if (g.get(uCenter, y, plane) !== 0) g.set(uCenter, y, plane, P.weepStain, 'stone');
    }
  } else {
    const xOut = plane + outDir * 2;
    g.box(Math.min(plane, xOut), springY + r, uCenter - 2, Math.max(plane, xOut), springY + r + 5, uCenter + 2, P.sandstoneCream, 'ashlar');
    g.box(Math.min(plane - outDir, xOut), 18, uCenter - 2, Math.max(plane - outDir, xOut), 21, uCenter + 2, P.sandstoneCream, 'ashlar');
    g.clearBox(Math.min(plane - outDir * 2, plane + outDir), 19, uCenter - 1, Math.max(plane - outDir * 2, plane + outDir), 20, uCenter + 1);
    g.box(plane, 19, uCenter, plane, 20, uCenter, P.wroughtIron, 'iron');
    for (let y = 3; y <= 17; y += 1) {
      if (g.get(plane, y, uCenter) !== 0) g.set(plane, y, uCenter, P.weepStain, 'stone');
    }
  }
}

function buildPlatformGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = makePainters();
  const DECK_Y = 100; // 6.25m

  // -------------------------------------------------------------------------
  // 1. MONUMENTAL PLATFORM BASE & STEPPED PLINTH (y = 0..100, 16m x 16m)
  // -------------------------------------------------------------------------
  // Full 256 x 256 weathered stone plinth base at y = 0..11 with orthogonal faces
  g.box(0, 0, 0, 255, 11, 255, P.wallXY, 'stone');
  g.box(0, 0, 0, 2, 11, 255, P.wallZY, 'stone');
  g.box(253, 0, 0, 255, 11, 255, P.wallZY, 'stone');
  g.box(3, 12, 3, 252, 15, 252, P.sandstoneCream, 'ashlar');

  // Main dressed sandstone terrace core (y = 16..95, x = 6..249, z = 6..249)
  g.box(6, 16, 6, 249, 95, 249, P.wallXY, 'ashlar');
  // Orthogonal ZY skins on west and east retaining faces
  g.box(6, 16, 6, 8, 95, 249, P.wallZY, 'ashlar');
  g.box(247, 16, 6, 249, 95, 249, P.wallZY, 'ashlar');

  // -------------------------------------------------------------------------
  // 2. LOWER VAULTED CROSS-STREET UNDERPASS (y = 0..72, 4.5m wide x 4.3m clear)
  // Intersecting East-West and North-South barrel vaults forming a groin vault.
  // -------------------------------------------------------------------------
  const ARCH_C = 128;
  const ARCH_R = 36;     // 4.5m clear width (>= 4.0m)
  const SPRING_Y = 36;   // 2.25m springline -> crown at y=72 (4.5m)
  const ROAD_Y = 2;      // Carriageway floor at y=0..2 (clear height 4.3125m >= 3.75m)

  // Carve North-South vaulted passage (along Z, centered on x = 128)
  g.clearBox(ARCH_C - ARCH_R, ROAD_Y + 1, 0, ARCH_C + ARCH_R, SPRING_Y, 255);
  for (let dx = -ARCH_R; dx <= ARCH_R; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    g.clearBox(ARCH_C + dx, SPRING_Y, 0, ARCH_C + dx, SPRING_Y + h, 255);
  }

  // Carve East-West vaulted passage (along X, centered on z = 128)
  g.clearBox(0, ROAD_Y + 1, ARCH_C - ARCH_R, 255, SPRING_Y, ARCH_C + ARCH_R);
  for (let dz = -ARCH_R; dz <= ARCH_R; dz += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dz * dz)));
    g.clearBox(0, SPRING_Y, ARCH_C + dz, 255, SPRING_Y + h, ARCH_C + dz);
  }

  // Coffered stone transverse vault ribs inside the underpass soffits
  for (const ribPos of [26, 60, 196, 230]) {
    for (let d = -ARCH_R; d <= ARCH_R; d += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - d * d)));
      g.box(ARCH_C + d, SPRING_Y + h, ribPos, ARCH_C + d, SPRING_Y + h + 2, ribPos + 2, P.sandstoneCream, 'ashlar');
      g.box(ribPos, SPRING_Y + h, ARCH_C + d, ribPos + 2, SPRING_Y + h + 2, ARCH_C + d, P.sandstoneCream, 'ashlar');
    }
  }

  // Carriageway orthogonal XZ cobblestone/flagstone paving across both underpass floors
  g.box(ARCH_C - ARCH_R, 0, 0, ARCH_C + ARCH_R, ROAD_Y, 255, P.darkSlateXZ, 'stone');
  g.box(0, 0, ARCH_C - ARCH_R, 255, ROAD_Y, ARCH_C + ARCH_R, P.darkSlateXZ, 'stone');

  // Raised stone pedestrian curbs along underpass pier flanks
  for (const s of [-1, 1]) {
    const edge = ARCH_C + s * (ARCH_R - 4);
    const e0 = Math.min(edge, ARCH_C + s * ARCH_R);
    const e1 = Math.max(edge, ARCH_C + s * ARCH_R);
    g.box(e0, ROAD_Y + 1, 0, e1, ROAD_Y + 3, ARCH_C - ARCH_R, P.sandstoneLightXY, 'ashlar');
    g.box(e0, ROAD_Y + 1, ARCH_C + ARCH_R, e1, ROAD_Y + 3, 255, P.sandstoneLightXY, 'ashlar');
    g.box(0, ROAD_Y + 1, e0, ARCH_C - ARCH_R, ROAD_Y + 3, e1, P.sandstoneLightZY, 'ashlar');
    g.box(ARCH_C + ARCH_R, ROAD_Y + 1, e0, 255, ROAD_Y + 3, e1, P.sandstoneLightZY, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 3. FOUR-FACE ARCHITECTURAL RELIEF: Archivolts, Buttresses, Recessed Alcoves & Scuppers
  // -------------------------------------------------------------------------
  const faces = [
    ['front', 249],
    ['rear', 6],
    ['right', 249],
    ['left', 6],
  ];

  // Horizontal springline impost bands on all four faces (y = 33..36), stamped BEFORE alcove carving
  for (const [a, b] of [[6, 91], [165, 249]]) {
    g.box(a, 33, 3, b, 36, 7, P.sandstoneCream, 'ashlar');
    g.box(a, 33, 248, b, 36, 252, P.sandstoneCream, 'ashlar');
    g.box(3, 33, a, 7, 36, b, P.sandstoneCream, 'ashlar');
    g.box(248, 33, a, 252, 36, b, P.sandstoneCream, 'ashlar');
  }

  for (const [faceName, plane] of faces) {
    const isXY = faceName === 'front' || faceName === 'rear';
    const ashlarFrame = bindFrameMaterial(wallFrame(g, faceName, plane), 'ashlar');
    const lightFn = isXY ? P.sandstoneLightXY : P.sandstoneLightZY;
    const midFn = isXY ? P.sandstoneMidXY : P.sandstoneMidZY;

    // Deep stepped semicircular arch ring framing the vaulted underpass opening
    archRing(ashlarFrame, {
      center: ARCH_C,
      spring: SPRING_Y,
      radius: ARCH_R,
      thickness: 6,
      depth: 8,
      stone: lightFn,
      joint: P.mortarJoint,
      key: P.sandstoneCream,
    });
    // Outer hood moulding ring on grand underpass arch
    archRing(ashlarFrame, {
      center: ARCH_C,
      spring: SPRING_Y,
      radius: ARCH_R + 6,
      thickness: 2,
      depth: 10,
      stone: P.sandstoneCream,
      joint: P.mortarJoint,
      key: P.sandstoneCream,
    });

    // Proud carved keystone crowning the underpass arch on each face
    const outDir = (faceName === 'front' || faceName === 'right') ? 1 : -1;
    if (isXY) {
      g.box(ARCH_C - 3, SPRING_Y + ARCH_R, Math.min(plane, plane + outDir * 3), ARCH_C + 3, SPRING_Y + ARCH_R + 9, Math.max(plane, plane + outDir * 3), P.sandstoneCream, 'ashlar');
    } else {
      g.box(Math.min(plane, plane + outDir * 3), SPRING_Y + ARCH_R, ARCH_C - 3, Math.max(plane, plane + outDir * 3), SPRING_Y + ARCH_R + 9, ARCH_C + 3, P.sandstoneCream, 'ashlar');
    }

    // Stepped buttress pilasters flanking the arch and at corners (<= 4.5m rhythm)
    for (const pu of [16, 76, 180, 239]) {
      steppedPier(ashlarFrame, {
        center: pu,
        base: 14,
        spring: 90,
        half: 4,
        stone: midFn,
        trim: P.sandstoneCream,
      });
    }

    // Recessed arched alcoves & weep-hole drainage scuppers in flanking retaining bays
    stampRetainingAlcoveAndScupper(g, faceName, plane, 46, P);
    stampRetainingAlcoveAndScupper(g, faceName, plane, 210, P);
  }

  // -------------------------------------------------------------------------
  // 4. TERRACE CORNICE, DECK PAVING (y = 100 = 6.25m) & COMPASS ROSE MOSAIC
  // -------------------------------------------------------------------------
  // Projecting dentil corbels around all four sides (y = 90..95)
  for (let u = 8; u <= 248; u += 8) {
    g.box(u - 2, 90, 2, u + 2, 95, 6, P.sandstoneCream, 'ashlar');
    g.box(u - 2, 90, 249, u + 2, 95, 253, P.sandstoneCream, 'ashlar');
    g.box(2, 90, u - 2, 6, 95, u + 2, P.sandstoneCream, 'ashlar');
    g.box(249, 90, u - 2, 253, 95, u + 2, P.sandstoneCream, 'ashlar');
  }

  // Full 256 x 256 overhanging terrace cornice slab & orthogonal XZ ashlar paving at y = 96..100
  g.box(0, 96, 0, 255, 99, 255, P.sandstoneLightXY, 'ashlar');
  g.box(0, DECK_Y, 0, 255, DECK_Y, 255, P.pavingXZ, 'ashlar');

  // Recessed radial compass rose & astrolabe mosaic centered on the overlook plaza
  stampCompassRoseMosaic(g, 128, 128, DECK_Y, P);

  // -------------------------------------------------------------------------
  // 5. PERIMETER DRY RAINWATER GUTTER CHANNEL (fc_overlook_perimeter_gutter)
  // Recessed closed-shell stone gutter inside balustrade (zero water voxels).
  // -------------------------------------------------------------------------
  g.clearBox(16, 98, 16, 239, DECK_Y, 19);
  g.clearBox(16, 98, 236, 239, DECK_Y, 239);
  g.clearBox(16, 98, 16, 19, DECK_Y, 239);
  g.clearBox(236, 98, 16, 239, DECK_Y, 239);

  // Waterproof stone liner bed under gutter trough (y = 97)
  g.box(16, 97, 16, 239, 97, 19, P.darkSlateXZ, 'stone');
  g.box(16, 97, 236, 239, 97, 239, P.darkSlateXZ, 'stone');
  g.box(16, 97, 16, 19, 97, 239, P.darkSlateXZ, 'stone');
  g.box(236, 97, 16, 239, 97, 239, P.darkSlateXZ, 'stone');

  // Raised stone gutter curb lip (y = 101..102 -> spillRimY = 6.375m ~ 6.4m) along balustrade side
  g.box(13, 101, 13, 242, 102, 15, P.sandstoneMidXY, 'ashlar');
  g.box(13, 101, 240, 242, 102, 242, P.sandstoneMidXY, 'ashlar');
  g.box(13, 101, 13, 15, 102, 242, P.sandstoneMidZY, 'ashlar');
  g.box(240, 101, 13, 242, 102, 242, P.sandstoneMidZY, 'ashlar');

  // Slotted wrought-iron drainage grates bridging the perimeter gutter at terrace entries
  for (let gx = 92; gx <= 164; gx += 4) {
    g.box(gx, DECK_Y, 16, gx + 1, DECK_Y, 19, P.wroughtIron, 'iron');
  }
  for (let gz = 100; gz <= 156; gz += 4) {
    g.box(16, DECK_Y, gz, 19, DECK_Y, gz + 1, P.wroughtIron, 'iron');
    g.box(236, DECK_Y, gz, 239, DECK_Y, gz + 1, P.wroughtIron, 'iron');
  }
  // Catch-basin iron grates on south overlook gutter
  for (const gx of [48, 128, 208]) {
    for (let dx = -4; dx <= 4; dx += 2) {
      g.box(gx + dx, DECK_Y, 236, gx + dx, DECK_Y, 239, P.wroughtIron, 'iron');
    }
  }

  // -------------------------------------------------------------------------
  // 6. STONE BALUSTRADES, SPYGLASS VIEWING BALCONY, OBELISK LANTERNS, BENCHES & PLANTERS
  // -------------------------------------------------------------------------
  // South panoramic overlook balustrade (continuous from west to east corner piers)
  stampBalustradeRun(g, 18, 244, 237, 250, DECK_Y, P);
  // Central bronze harbor spyglass pedestal on south viewing parapet
  stampHarborSpyglass(g, 128, 246, DECK_Y, P);

  // North balustrade flanking 5.0m ceremonial approach opening (x = 88..167 open)
  stampBalustradeRun(g, 18, 5, 87, 11, DECK_Y, P);
  stampBalustradeRun(g, 168, 5, 237, 11, DECK_Y, P);
  // West balustrade flanking 4.0m switchback stair opening (z = 96..159 open)
  stampBalustradeRun(g, 5, 18, 11, 95, DECK_Y, P);
  stampBalustradeRun(g, 5, 160, 11, 237, DECK_Y, P);
  // East balustrade flanking 4.0m switchback stair opening (z = 96..159 open)
  stampBalustradeRun(g, 244, 18, 250, 95, DECK_Y, P);
  stampBalustradeRun(g, 244, 160, 250, 237, DECK_Y, P);

  // Intermediate balustrade newel piers flanking entry openings
  for (const [nx, nz] of [
    [87, 8], [168, 8],
    [8, 95], [8, 160],
    [247, 95], [247, 160],
  ]) {
    g.box(nx - 4, DECK_Y + 1, nz - 4, nx + 4, DECK_Y + 16, nz + 4, P.sandstoneMidXY, 'ashlar');
    g.box(nx - 5, DECK_Y + 17, nz - 5, nx + 5, DECK_Y + 18, nz + 5, P.sandstoneCream, 'ashlar');
  }

  // Four corner obelisk lantern piers peaking at exact y = 127 (8.0m)
  stampCornerObeliskLantern(g, 10, 10, DECK_Y, P);
  stampCornerObeliskLantern(g, 245, 10, DECK_Y, P);
  stampCornerObeliskLantern(g, 10, 245, DECK_Y, P);
  stampCornerObeliskLantern(g, 245, 245, DECK_Y, P);

  // Integrated carved stone-and-oak viewing benches flanking the overlook focal basin
  stampIntegratedTerraceBench(g, 50, 223, 86, 233, DECK_Y, P);
  stampIntegratedTerraceBench(g, 170, 223, 206, 233, DECK_Y, P);

  // Carved stone planter niches with loam soil & sculpted Mediterranean greenery (foliage)
  stampPlanterNiche(g, 33, 226, 8, 7, DECK_Y, P);
  stampPlanterNiche(g, 222, 226, 8, 7, DECK_Y, P);
  stampPlanterNiche(g, 38, 30, 8, 7, DECK_Y, P);
  stampPlanterNiche(g, 217, 30, 8, 7, DECK_Y, P);

  // -------------------------------------------------------------------------
  // 7. DRY CARVED STONE OVERLOOK DRINKING BASIN (fc_overlook_drinking_basin)
  // Focal overlook feature at (128, 204), spillRimY = 7.1m, zero water voxels.
  // -------------------------------------------------------------------------
  stampDryDrinkingBasin(g, 128, 204, DECK_Y, P);

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = buildPlatformGrid();
  const handle = finish(entryId, g, options, {
    kitId,
    voxelSizeMeters: VS,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: [],
    clothParts: [],
  });

  const object3D = handle.object3D;
  if (object3D) {
    object3D.userData = { ...(object3D.userData || {}), frontageSpec };
  }
  const parts = Object.freeze([
    Object.freeze({
      name: 'switchback_overlook_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
    }),
  ]);

  return {
    assetId: entryId,
    kitId,
    craftTier: handle.craftTier,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: handle.bounds,
    stats: handle.stats,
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
      return handle.disposed;
    },
    isDisposed() {
      return handle.isDisposed();
    },
    dispose() {
      handle.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,8,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
