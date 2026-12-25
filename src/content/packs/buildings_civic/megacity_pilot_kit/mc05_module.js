/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc05_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-05
 * Three-Arch Main Stone River/Harbor Bridge Module (跨河三拱主石桥模块).
 *
 * Nominal size: 16m (W) x 12m (D) x 12m (H), Tier 1/2 Masonry Arch Bridge.
 * Single 0.0625m grid (256 x 192 x 192), bottom-center origin x in [-8, +8],
 * y in [0, 12], z in [-6, +6]. Grand central navigational arch (>= 8.5m clear
 * height) flanked by twin relieving flood arches and starling cutwater piers.
 * Dry rainwater scupper gutters with side stone waterspout outlets (zero static water).
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc05_three_arch_stone_bridge';
export const kitId = 'MC-05';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 1/2 Masonry Arch Bridge Palette (rich tidal damp, river moss, limestone, orthogonal cobble)
const PAL = Object.freeze({
  wetBase: 0x454f59,
  mossTide: 0x4e5f49,
  stoneMain: 0x8a8070,
  ashlarWarm: 0xa3937b,
  ashlarTrim: 0xc2b298,
  ashlarKey: 0xd0c1a8,
  mortarDark: 0x433f39,
  cobbleDeck: 0x767067,
  wheelTrack: 0x948c7e,
  curbFlagstone: 0xb6a78e,
  ironDark: 0x2b3036,
  brassGold: 0xc19648,
  brassBright: 0xd8b15e,
  lanternGlow: 0xffce6b,
  lanternCore: 0xffeaa6,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_bridge_deck_scuppers',
      closedShell: true,
      initialMass: 0,
      capacityL: 2400,
      spillRimY: 10.6,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['deck_gutter_inlet', 'side_spout_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zones: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkSlots: Object.freeze(['L05', 'L11', 'L14']),
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 12, height: 12 }),
  origin: 'bottom_center',
  arches: Object.freeze([
    Object.freeze({ id: 'west_flood_arch', centerX: -6.0625, clearWidthM: 2.875, springHeightM: 5.75, crownHeightM: 7.1875 }),
    Object.freeze({ id: 'center_nav_arch', centerX: 0.0, clearWidthM: 7.0, springHeightM: 5.25, crownHeightM: 8.75 }),
    Object.freeze({ id: 'east_flood_arch', centerX: 6.0625, clearWidthM: 2.875, springHeightM: 5.75, crownHeightM: 7.1875 }),
  ]),
  roadwayDeckY: 10.25,
  balustradeTopY: 11.5,
  lanternTopY: 12.0,
  subParts: Object.freeze(['bridge_main_structure']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deck_gutter_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -3.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -4.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: -3.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_side_spout_out',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 3.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 3.25 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_lantern_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 10.25, z: -4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 11.5, z: -5.125 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0625, y: 10.25, z: -4.0 }), yaw: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 12.0,
  storeyHeightsM: Object.freeze([10.25, 1.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 8.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'left',
      kind: 'bridge_roadway_abutment',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 12.0,
      flushFace: true,
      cornerType: 'bridge_abutment_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'bridge_roadway_abutment',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 12.0,
      flushFace: true,
      cornerType: 'bridge_abutment_join',
    }),
    Object.freeze({
      side: 'front',
      kind: 'river_channel_elevation',
      planeCoordM: 6.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'cutwater_starling',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'river_channel_elevation',
      planeCoordM: -6.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'cutwater_starling',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_deck_gutter_inlet',
      portId: 'deck_gutter_inlet',
      role: 'deck_stormwater_inlet',
      at: Object.freeze([0.0, 10.25, -4.25]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 0.5,
      clearHeightM: 2.5,
      thresholdY: 10.25,
    }),
    Object.freeze({
      socketId: 'sock_side_spout_out',
      portId: 'side_spout_out',
      role: 'side_waterspout_outlet',
      at: Object.freeze([0.0, 10.25, 4.25]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 0.5,
      clearHeightM: 2.5,
      thresholdY: 10.25,
    }),
    Object.freeze({
      socketId: 'sock_bridge_lantern_control',
      portId: 'bridge_lantern_control',
      role: 'pier_lantern_pedestal',
      at: Object.freeze([-4.0625, 11.5, -5.125]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 10.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc05_west_abutment',
      minX: -8.0,
      maxX: -7.5,
      minZ: -5.25,
      maxZ: 5.25,
      baseY: 0.0,
      topY: 1.875,
      profile: 'river_abutment_sockle',
    }),
    Object.freeze({
      id: 'plinth_mc05_west_cutwater_pier',
      minX: -4.625,
      maxX: -3.5,
      minZ: -6.0,
      maxZ: 6.0,
      baseY: 0.0,
      topY: 2.125,
      profile: 'triangular_cutwater_starling',
    }),
    Object.freeze({
      id: 'plinth_mc05_east_cutwater_pier',
      minX: 3.5,
      maxX: 4.625,
      minZ: -6.0,
      maxZ: 6.0,
      baseY: 0.0,
      topY: 2.125,
      profile: 'triangular_cutwater_starling',
    }),
    Object.freeze({
      id: 'plinth_mc05_east_abutment',
      minX: 7.5,
      maxX: 8.0,
      minZ: -5.25,
      maxZ: 5.25,
      baseY: 0.0,
      topY: 1.875,
      profile: 'river_abutment_sockle',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tidal_river_pier_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 2.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'spandrel_ashlar_viaduct',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([2.125, 10.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cobble_flagstone_roadway_deck',
      coordMode: 'road_sd',
      facadeKitId: 'road_bridge_deck_masonry',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([10.25, 10.4375]),
      faces: Object.freeze(['top']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'carved_parapet_balustrade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([10.4375, 11.5]),
      faces: Object.freeze(['front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_bridge_lantern_nw', kind: 'lantern', at: Object.freeze([-4.0625, 11.5, -5.125]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.5 }),
    Object.freeze({ id: 'fix_bridge_lantern_ne', kind: 'lantern', at: Object.freeze([4.0, 11.5, -5.125]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.5 }),
    Object.freeze({ id: 'fix_bridge_lantern_sw', kind: 'lantern', at: Object.freeze([-4.0625, 11.5, 5.0625]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.5 }),
    Object.freeze({ id: 'fix_bridge_lantern_se', kind: 'lantern', at: Object.freeze([4.0, 11.5, 5.0625]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.5 }),
    Object.freeze({ id: 'fix_bridge_keystone_south', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.1875, 5.375]), normal: Object.freeze([0, 0, 1]), clearanceM: 9.1875 }),
    Object.freeze({ id: 'fix_bridge_keystone_north', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.1875, -5.375]), normal: Object.freeze([0, 0, -1]), clearanceM: 9.1875 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deck_gutter_inlet',
      kind: 'water',
      socket: 'sock_deck_gutter_inlet',
      at: Object.freeze([0.0, 10.25, -4.25]),
    }),
    Object.freeze({
      id: 'side_spout_out',
      kind: 'water',
      socket: 'sock_side_spout_out',
      at: Object.freeze([0.0, 10.25, 4.25]),
    }),
    Object.freeze({
      id: 'bridge_lantern_control',
      kind: 'light',
      socket: 'sock_bridge_lantern_control',
      at: Object.freeze([-4.0625, 11.5, -5.125]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '跨河三拱主石桥模块',
  nameEn: 'Three-Arch Main Stone River and Harbor Bridge Module',
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  nominalSizeM: Object.freeze([16, 12, 12]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'river_pier_basalt_and_spandrel_masonry', baseHex: '#877e6f', wetHex: '#545c66' }),
    ashlar: Object.freeze({ role: 'dressed_limestone_voussoirs_balustrades_and_gutters', baseHex: '#9c8e78', trimHex: '#b5a68e' }),
    iron: Object.freeze({ role: 'wrought_iron_lantern_stanchions_and_scupper_grates', baseHex: '#2f343a' }),
    brass: Object.freeze({ role: 'lantern_collars_and_finials', baseHex: '#b58d46' }),
    emissive_rune: Object.freeze({ role: 'warm_bridge_lantern_cores', baseHex: '#ffd27a' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_west_roadway', side: 'west', position: Object.freeze({ x: -8, y: 10.25, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 12 }),
    Object.freeze({ id: 'mate_east_roadway', side: 'east', position: Object.freeze({ x: 8, y: 10.25, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 12 }),
    Object.freeze({ id: 'mate_north_channel', side: 'north', position: Object.freeze({ x: 0, y: 0, z: -6 }), normal: Object.freeze([0, 0, -1]), spanM: 16 }),
    Object.freeze({ id: 'mate_south_channel', side: 'south', position: Object.freeze({ x: 0, y: 0, z: 6 }), normal: Object.freeze([0, 0, 1]), spanM: 16 }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = moduleMeta;

function makePainters() {
  return {
    wetBase: paint('ashlar', PAL.wetBase, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.08 }),
    wetBaseZY: paint('ashlar', PAL.wetBase, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.08 }),
    mossTide: paint('ashlar', PAL.mossTide, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.092 }),
    mossTideZY: paint('ashlar', PAL.mossTide, { plane: 'zy', courseH: 5, blockW: 14, variance: 0.092 }),
    stoneMain: paint('ashlar', PAL.stoneMain, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.075 }),
    stoneMainZY: paint('ashlar', PAL.stoneMain, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.075 }),
    ashlarWarm: paint('ashlar', PAL.ashlarWarm, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.07 }),
    ashlarWarmZY: paint('ashlar', PAL.ashlarWarm, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.07 }),
    ashlarTrim: paint('ashlar', PAL.ashlarTrim, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.065 }),
    ashlarTrimZY: paint('ashlar', PAL.ashlarTrim, { plane: 'zy', courseH: 5, blockW: 12, variance: 0.065 }),
    ashlarKey: paint('ashlar', PAL.ashlarKey, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.06 }),
    cobbleDeckXZ: paint('ashlar', PAL.cobbleDeck, { plane: 'xz', blockW: 10, blockD: 7, variance: 0.088 }),
    wheelTrackXZ: paint('ashlar', PAL.wheelTrack, { plane: 'xz', blockW: 16, blockD: 8, variance: 0.068 }),
    curbFlagstoneXZ: paint('ashlar', PAL.curbFlagstone, { plane: 'xz', blockW: 14, blockD: 8, variance: 0.065 }),
    ironDark: paint('metal', PAL.ironDark, { variance: 0.055 }),
    brassGold: paint('metal', PAL.brassGold, { variance: 0.065 }),
    brassBright: paint('metal', PAL.brassBright, { variance: 0.06 }),
  };
}

/**
 * Paint a solid masonry block with a fast flat-filled occluded interior core
 * and orthogonal 1-voxel paint() on front/rear (XY) and side (ZY) exterior shells.
 */
function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painterXY, flatCoreHex, matKey, shell = 5, painterZY = painterXY) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);

  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painterZY, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painterZY, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painterXY, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painterXY, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painterXY, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painterXY, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painterXY, matKey);
  }
}

/**
 * Build the complete 16m x 12m x 12m three-arch stone bridge in a single 256 x 192 x 192 grid.
 */
function buildBridgeGrid(P) {
  const g = new VoxelCraftGrid(256, 192, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const zN = 16;   // North main spandrel face
  const zS = 175;  // South main spandrel face

  // 1. Modular End Abutment Half-Piers (x: 0..7 and x: 248..255) touching X boundaries
  for (const [ax0, ax1] of [[0, 7], [248, 255]]) {
    paintMasonryBlock(g, ax0, 0, zN - 4, ax1, 24, zS + 4, P.wetBase, PAL.wetBase, 'stone', 3, P.wetBaseZY);
    paintMasonryBlock(g, ax0, 25, zN, ax1, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 3, P.stoneMainZY);
    // Organic undulating river-moss waterline band on abutment faces (no flat horizontal line)
    for (let z = zN; z <= zS; z += 2) {
      const wave = Math.round(3 * Math.sin(z * 0.12 + ax0 * 0.05) + 1.5 * Math.cos(z * 0.27));
      const wetTop = Math.max(18, Math.min(30, 24 + wave));
      const mossTop = wetTop + 6 + (z % 4 === 0 ? 2 : 0);
      g.box(ax0, 16, z, ax1, wetTop, Math.min(zS, z + 1), P.wetBaseZY, 'stone');
      g.box(ax0, wetTop + 1, z, ax1, mossTop, Math.min(zS, z + 1), P.mossTideZY, 'stone');
    }
    // Projecting tidal stone plinth ledge on end abutment faces
    g.box(ax0, 28, zN - 4, ax1, 30, zN, P.ashlarWarm, 'ashlar');
    g.box(ax0, 28, zS, ax1, 30, zS + 4, P.ashlarWarm, 'ashlar');
  }

  // 2. Twin Inner Starling Cutwater Piers (west: x 54..71, center 63; east: x 184..201, center 192)
  const pierCenters = [63, 192];
  for (const pc of pierCenters) {
    paintMasonryBlock(g, pc - 9, 0, zN - 2, pc + 8, 24, zS + 2, P.wetBase, PAL.wetBase, 'stone', 4, P.wetBaseZY);
    paintMasonryBlock(g, pc - 9, 25, zN, pc + 8, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 4, P.stoneMainZY);

    // Undulating wet/mossy waterline along pier channel flanks (inner arch piers)
    for (let z = zN; z <= zS; z += 2) {
      const wave = Math.round(3 * Math.sin(z * 0.11 + pc * 0.04) + 1.5 * Math.cos(z * 0.23));
      const wetTop = Math.max(18, Math.min(31, 24 + wave));
      const mossTop = wetTop + 7 + (z % 6 === 0 ? 3 : 0);
      g.box(pc - 9, 16, z, pc - 8, wetTop, Math.min(zS, z + 1), P.wetBaseZY, 'stone');
      g.box(pc + 7, 16, z, pc + 8, wetTop, Math.min(zS, z + 1), P.wetBaseZY, 'stone');
      g.box(pc - 9, wetTop + 1, z, pc - 8, mossTop, Math.min(zS, z + 1), P.mossTideZY, 'stone');
      g.box(pc + 7, wetTop + 1, z, pc + 8, mossTop, Math.min(zS, z + 1), P.mossTideZY, 'stone');
    }

    // Pointed triangular cutwater starling prows projecting to z=0 (north) and z=191 (south)
    for (let step = 0; step < 16; step += 1) {
      const halfW = Math.max(0, 8 - Math.floor(step * 0.55));
      const zNorth = 15 - step;
      const zSouth = 176 + step;
      const hoodTop = 86 + Math.floor((15 - step) * 0.85);
      const wave = Math.round(2.5 * Math.sin(step * 0.45));
      const wetTop = 22 + wave;
      const mossTop = wetTop + 7;

      g.box(pc - halfW, 0, zNorth, pc + halfW, wetTop, zNorth, P.wetBase, 'stone');
      g.box(pc - halfW, wetTop + 1, zNorth, pc + halfW, mossTop, zNorth, P.mossTide, 'stone');
      g.box(pc - halfW, mossTop + 1, zNorth, pc + halfW, 81, zNorth, P.stoneMain, 'stone');
      // Moulded cutwater drip collar + stepped pyramidal limestone cap hood
      g.box(pc - Math.min(9, halfW + 1), 82, zNorth, pc + Math.min(9, halfW + 1), 84, zNorth, P.ashlarKey, 'ashlar');
      g.box(pc - halfW, 85, zNorth, pc + halfW, hoodTop, zNorth, P.ashlarTrim, 'ashlar');

      g.box(pc - halfW, 0, zSouth, pc + halfW, wetTop, zSouth, P.wetBase, 'stone');
      g.box(pc - halfW, wetTop + 1, zSouth, pc + halfW, mossTop, zSouth, P.mossTide, 'stone');
      g.box(pc - halfW, mossTop + 1, zSouth, pc + halfW, 81, zSouth, P.stoneMain, 'stone');
      g.box(pc - Math.min(9, halfW + 1), 82, zSouth, pc + Math.min(9, halfW + 1), 84, zSouth, P.ashlarKey, 'ashlar');
      g.box(pc - halfW, 85, zSouth, pc + halfW, hoodTop, zSouth, P.ashlarTrim, 'ashlar');
    }

    // Pier refuge buttress pilasters with recessed blind-niche panel rising to roadway cornice
    g.box(pc - 7, 94, zN - 6, pc + 7, 164, zN - 1, P.ashlarWarm, 'ashlar');
    g.box(pc - 7, 94, zS + 1, pc + 7, 164, zS + 6, P.ashlarWarm, 'ashlar');
    g.box(pc - 8, 148, zN - 7, pc + 8, 152, zN - 1, P.ashlarKey, 'ashlar');
    g.box(pc - 8, 148, zS + 1, pc + 8, 152, zS + 7, P.ashlarKey, 'ashlar');
    // Recessed carved blind niches on north & south pier pilasters
    g.clearBox(pc - 3, 108, zN - 6, pc + 3, 140, zN - 4);
    g.clearBox(pc - 3, 108, zS + 4, pc + 3, 140, zS + 6);
    g.box(pc - 1, 120, zN - 4, pc + 1, 126, zN - 3, P.brassGold, 'brass');
    g.box(pc - 1, 120, zS + 3, pc + 1, 126, zS + 4, P.brassGold, 'brass');
  }

  // 3. Solid Deck Slab above Arch Crowns (y: 144..163)
  paintMasonryBlock(g, 0, 144, zN, 255, 163, zS, P.stoneMain, PAL.stoneMain, 'stone', 5);

  // 4. Spandrel Masonry & Barrel Vault Soffits for all 3 arches
  const archDefs = [
    { x0: 8, x1: 53, cx: 31, spring: 92, radius: 23, ribZs: [40, 96, 152] },
    { x0: 72, x1: 183, cx: 128, spring: 84, radius: 56, ribZs: [36, 72, 120, 156] },
    { x0: 202, x1: 247, cx: 224, spring: 92, radius: 23, ribZs: [40, 96, 152] },
  ];

  for (const a of archDefs) {
    const r2 = a.radius * a.radius;
    for (let x = a.x0; x <= a.x1; x += 1) {
      const dx = x - a.cx;
      const archY = a.spring + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
      if (archY <= 143) {
        // Front & rear spandrel faces
        g.box(x, archY, zS - 4, x, 143, zS, P.stoneMain, 'stone');
        g.box(x, archY, zN, x, 143, zN + 4, P.stoneMain, 'stone');
        // Barrel vault soffit shell
        const soffitTop = Math.min(143, archY + 3);
        g.box(x, archY, zN + 5, x, soffitTop, zS - 5, P.ashlarWarm, 'ashlar');
        if (soffitTop + 1 <= 143) {
          g.box(x, soffitTop + 1, zN + 5, x, 143, zS - 5, PAL.stoneMain, 'stone');
        }
      }
    }

    // Transverse dressed-ashlar vault ribs inside the barrel vault
    for (const rz of a.ribZs) {
      for (let x = a.x0; x <= a.x1; x += 1) {
        const dx = x - a.cx;
        const archY = a.spring + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
        if (archY - 2 >= a.spring && archY <= 143) {
          g.box(x, archY - 2, rz - 2, x, archY + 1, rz + 2, P.ashlarTrim, 'ashlar');
        }
      }
    }
  }

  // 5. ArchitecturalRelief Facades: wallFrame + archRing + steppedPier on North & South faces
  const frontRaw = wallFrame(g, 'front', zS);
  const rearRaw = wallFrame(g, 'rear', zN);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Central main navigational archRing + stepped outer hood-moulding + carved keystone & brass crest
  archRing(stampFront, {
    center: 128,
    spring: 84,
    radius: 56,
    thickness: 10,
    depth: 6,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampRear, {
    center: 128,
    spring: 84,
    radius: 56,
    thickness: 10,
    depth: 6,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampFront, {
    center: 128,
    spring: 84,
    radius: 65,
    thickness: 3,
    depth: 7,
    stone: P.ashlarKey,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampRear, {
    center: 128,
    spring: 84,
    radius: 65,
    thickness: 3,
    depth: 7,
    stone: P.ashlarKey,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  // Prominent triple-stepped central keystone with gilded brass river-guild medallion
  for (const [zK0, zK1, zBoss] of [[zS + 1, zS + 7, zS + 8], [zN - 7, zN - 1, zN - 8]]) {
    g.box(123, 138, zK0, 133, 154, zK1, P.ashlarKey, 'ashlar');
    g.box(121, 148, zK0, 135, 155, zK1, P.ashlarKey, 'ashlar');
    g.box(126, 143, zBoss, 130, 147, zBoss, P.brassBright, 'brass');
  }

  // Twin flanking flood archRings + sculpted keystones
  for (const fx of [31, 224]) {
    archRing(stampFront, {
      center: fx,
      spring: 92,
      radius: 23,
      thickness: 7,
      depth: 6,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
    archRing(stampRear, {
      center: fx,
      spring: 92,
      radius: 23,
      thickness: 7,
      depth: 6,
      stone: P.ashlarWarm,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
    for (const [zK0, zK1] of [[zS + 1, zS + 6], [zN - 6, zN - 1]]) {
      g.box(fx - 3, 114, zK0, fx + 3, 126, zK1, P.ashlarKey, 'ashlar');
    }
  }

  // Carved spandrel rosette medallions above arch haunches (x = 80, 176, y = 136)
  for (const rx of [80, 176]) {
    for (const [zFace, dirOut] of [[zS, 1], [zN, -1]]) {
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const r = Math.hypot(dx, dy);
          if (r <= 7.2 && r >= 4.6) {
            g.box(rx + dx, 138 + dy, zFace + dirOut, rx + dx, 138 + dy, zFace + dirOut * 3, P.ashlarKey, 'ashlar');
          } else if (r < 4.6) {
            g.set(rx + dx, 138 + dy, zFace + dirOut, PAL.mortarDark, 'stone');
          }
          if (r <= 2.4) {
            g.set(rx + dx, 138 + dy, zFace + dirOut * 2, P.brassGold, 'brass');
          }
        }
      }
    }
  }

  // Stepped piers flanking the main navigational arch
  for (const pc of pierCenters) {
    steppedPier(stampFront, {
      center: pc,
      base: 0,
      spring: 84,
      half: 8,
      stone: P.stoneMain,
      trim: P.ashlarTrim,
    });
    steppedPier(stampRear, {
      center: pc,
      base: 0,
      spring: 84,
      half: 8,
      stone: P.stoneMain,
      trim: P.ashlarTrim,
    });
  }

  // 6. Projecting 3-Tier Stringcourse & Modillion Corbel Cornice along Roadway Level (y: 151..165)
  g.box(0, 162, zN - 7, 255, 165, zN - 1, P.ashlarKey, 'ashlar');
  g.box(0, 162, zS + 1, 255, 165, zS + 7, P.ashlarKey, 'ashlar');
  g.box(0, 159, zN - 5, 255, 161, zN - 1, P.ashlarTrim, 'ashlar');
  g.box(0, 159, zS + 1, 255, 161, zS + 5, P.ashlarTrim, 'ashlar');
  for (let x = 4; x <= 252; x += 8) {
    g.box(x - 1, 156, zN - 5, x + 1, 158, zN - 1, P.ashlarTrim, 'ashlar');
    g.box(x - 1, 152, zN - 3, x + 1, 155, zN - 1, P.ashlarWarm, 'ashlar');
    g.box(x - 1, 156, zS + 1, x + 1, 158, zS + 5, P.ashlarTrim, 'ashlar');
    g.box(x - 1, 152, zS + 1, x + 1, 155, zS + 3, P.ashlarWarm, 'ashlar');
  }

  // 7. Orthogonal XZ Cobble/Flagstone Roadway Deck at y = 164 (10.25m) + Wheel-Wear Relief + Raised Curb Walks
  // Main carriageway (z: 32..159 => 8.0m wide) using orthogonal plane: 'xz' cobble painter
  g.box(0, 163, 32, 255, 164, 159, P.cobbleDeckXZ, 'stone');
  // Dressed central crown spine row (rainwater runoff crown)
  g.box(0, 164, 93, 255, 164, 98, P.curbFlagstoneXZ, 'ashlar');
  // Worn polished wagon wheel-track flagstone bands (subtle 1-vox recessed groove at center of track)
  g.box(0, 163, 60, 255, 164, 69, P.wheelTrackXZ, 'ashlar');
  g.box(0, 163, 122, 255, 164, 131, P.wheelTrackXZ, 'ashlar');
  g.clearBox(0, 164, 64, 255, 164, 65);
  g.clearBox(0, 164, 126, 255, 164, 127);
  // Dressed granite gutter curb stones edging carriageway
  g.box(0, 164, 32, 255, 164, 35, P.curbFlagstoneXZ, 'ashlar');
  g.box(0, 164, 156, 255, 164, 159, P.curbFlagstoneXZ, 'ashlar');
  // Raised stone pedestrian curb walks flanking the gutters (z: 16..23 & z: 168..175)
  g.box(0, 164, 16, 255, 166, 23, P.curbFlagstoneXZ, 'ashlar');
  g.box(0, 164, 168, 255, 166, 175, P.curbFlagstoneXZ, 'ashlar');

  // 8. Dry Rainwater Scupper Gutters (0.5m = 8 vox wide recessed channels along both curbs)
  // North gutter: z 24..31, South gutter: z 160..167, dry air down to y=160 (zero water voxels!)
  g.clearBox(0, 160, 24, 255, 166, 31);
  g.clearBox(0, 160, 160, 255, 166, 167);
  // Dressed stone gutter bed & inner curb lip
  g.box(0, 159, 24, 255, 159, 31, P.wheelTrackXZ, 'ashlar');
  g.box(0, 159, 160, 255, 159, 167, P.wheelTrackXZ, 'ashlar');
  // Periodic wrought-iron gutter drain grates
  for (const gx of [31, 63, 96, 128, 160, 192, 224]) {
    for (let dx = -3; dx <= 3; dx += 2) {
      g.box(gx + dx, 163, 25, gx + dx, 163, 30, P.ironDark, 'iron');
      g.box(gx + dx, 163, 161, gx + dx, 163, 166, P.ironDark, 'iron');
    }
    g.box(gx - 3, 163, 25, gx + 3, 163, 25, P.ironDark, 'iron');
    g.box(gx - 3, 163, 30, gx + 3, 163, 30, P.ironDark, 'iron');
    g.box(gx - 3, 163, 161, gx + 3, 163, 161, P.ironDark, 'iron');
    g.box(gx - 3, 163, 166, gx + 3, 163, 166, P.ironDark, 'iron');
  }

  // Sculpted Side Stone Waterspout Outlets (dry tapered drainage troughs projecting from cornices)
  for (const sx of [31, 128, 224]) {
    // North waterspout (z: 2..23)
    g.box(sx - 3, 156, 3, sx + 3, 161, 23, P.ashlarKey, 'ashlar');
    g.box(sx - 4, 155, 8, sx + 4, 157, 15, P.ashlarWarm, 'ashlar');
    g.clearBox(sx - 1, 159, 3, sx + 1, 161, 24);
    // South waterspout (z: 168..188)
    g.box(sx - 3, 156, 168, sx + 3, 161, 188, P.ashlarKey, 'ashlar');
    g.box(sx - 4, 155, 176, sx + 4, 157, 183, P.ashlarWarm, 'ashlar');
    g.clearBox(sx - 1, 159, 167, sx + 1, 161, 188);
  }

  // 9. Carved Stone Balustrades along North (z: 11..17) and South (z: 174..180) peaking at y = 184 (11.5m)
  for (const [bz0, bz1] of [[11, 17], [174, 180]]) {
    // Lower moulded balustrade plinth rail (y: 166..170)
    g.box(0, 166, bz0, 255, 169, bz1, P.ashlarWarm, 'ashlar');
    g.box(0, 170, bz0 + 1, 255, 170, bz1 - 1, P.ashlarTrim, 'ashlar');
    // Upper bevelled coping handrail (y: 181..184 => 11.5m)
    g.box(0, 181, bz0, 255, 182, bz1, P.ashlarTrim, 'ashlar');
    g.box(0, 183, bz0 - 1, 255, 184, bz1 + 1, P.ashlarKey, 'ashlar');
    // Carved turned hourglass stone balusters spaced every 8 voxels
    for (let x = 4; x < 252; x += 8) {
      const bzMid = Math.floor((bz0 + bz1) * 0.5);
      g.box(x - 2, 171, bzMid - 2, x + 2, 171, bzMid + 2, P.ashlarTrim, 'ashlar');
      g.box(x - 1, 172, bzMid - 1, x + 1, 180, bzMid + 1, P.ashlarTrim, 'ashlar');
      g.box(x - 2, 174, bzMid - 2, x + 2, 177, bzMid + 2, P.ashlarKey, 'ashlar');
      g.box(x - 2, 180, bzMid - 2, x + 2, 180, bzMid + 2, P.ashlarTrim, 'ashlar');
    }
    // End & center stone newel posts with bevelled plinth caps
    for (const nx of [4, 128, 251]) {
      const nx0 = Math.max(0, nx - 4);
      const nx1 = Math.min(255, nx + 4);
      g.box(nx0, 166, bz0 - 1, nx1, 184, bz1 + 1, P.ashlarWarm, 'ashlar');
      g.box(nx0, 185, bz0 - 1, nx1, 186, bz1 + 1, P.ashlarKey, 'ashlar');
    }
  }

  // 10. Four Wrought-Iron & Brass Bridge Lantern Piers peaking at exact y = 191 (12.0m)
  for (const lx of pierCenters) {
    for (const lz of [14, 177]) {
      // Heavy panelled ashlar pedestal rising above balustrade coping (y: 166..183)
      g.box(lx - 6, 166, lz - 5, lx + 6, 181, lz + 5, P.ashlarWarm, 'ashlar');
      g.clearBox(lx - 3, 170, lz - 5, lx + 3, 178, lz - 5);
      g.clearBox(lx - 3, 170, lz + 5, lx + 3, 178, lz + 5);
      g.box(lx - 7, 182, lz - 6, lx + 7, 183, lz + 6, P.ashlarKey, 'ashlar');
      // Brass base collar (y: 184)
      g.box(lx - 5, 184, lz - 5, lx + 5, 184, lz + 5, P.brassGold, 'brass');
      // Wrought-iron corner lantern cage posts (y: 185..189)
      for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
          g.box(lx + dx, 185, lz + dz, lx + dx, 189, lz + dz, P.ironDark, 'iron');
        }
      }
      // Warm multi-tone emissive_rune lantern core (y: 185..188)
      g.box(lx - 2, 185, lz - 2, lx + 2, 188, lz + 2, PAL.lanternGlow, 'emissive_rune');
      g.box(lx - 1, 186, lz - 1, lx + 1, 187, lz + 1, PAL.lanternCore, 'emissive_rune');
      // Wrought-iron lantern roof hood & gilded brass finial reaching exact y = 191 (12.0m)
      g.box(lx - 5, 189, lz - 5, lx + 5, 189, lz + 5, P.ironDark, 'iron');
      g.box(lx - 3, 190, lz - 3, lx + 3, 190, lz + 3, P.ironDark, 'iron');
      g.box(lx - 1, 191, lz - 1, lx + 1, 191, lz + 1, P.brassBright, 'brass');
    }
  }

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const grid = buildBridgeGrid(P);
  options.inspectGrid?.(grid, 'bridge_main_structure');
  const mainHandle = buildCraftAssetHandle(`${entryId}_main`, grid, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const localOffset = { x: 0, y: 0, z: 0 };
  const parts = [
    {
      name: 'bridge_main_structure',
      localOffset,
      isKinetic: false,
      bounds: mainHandle.bounds,
      stats: mainHandle.stats,
      handle: mainHandle,
    },
  ];

  const children = [
    {
      name: 'bridge_main_structure',
      position: localOffset,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      buffers: mainHandle.object3D.buffers || mainHandle.buffers,
      children: mainHandle.object3D.children || [],
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds: mainHandle.bounds,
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
      mainHandle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: mainHandle.bounds,
    stats: mainHandle.stats,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,12,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":4.8,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
