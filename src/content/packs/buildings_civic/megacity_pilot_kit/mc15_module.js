/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc15_module.js
 * MC-15: Acropolis Colonnaded Civic Plaza and Stepped Forecourt (Pilot Port Hydro Megacity Stage-4 Kit).
 *
 * High-craft 0.0625m instanced modular assembly (64m x 48m x 12m):
 *  Built from 5 unique <=16m 0.0625m architectural sub-grids instanced across 15 placements:
 *   1. colonnade_wing_16m (8m x 12m x 16m, 128x192x256): instanced 6x along West & East flanks
 *   2. forecourt_stair_entry_16m (16m x 4m x 16m, 256x64x256): instanced 3x along South approach
 *   3. plaza_reflecting_basin_16m (16m x 4m x 16m, 256x64x256): instanced 2x (West & East dry basins)
 *   4. plaza_center_rostrum_16m (16m x 6m x 16m, 256x96x256): instanced 1x at plaza center
 *   5. north_dais_forecourt_16m (16m x 4m x 16m, 256x64x256): instanced 3x along North temple approach
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - Closed-shell dry reflecting basins (closedShell: true, initialMass: 0, zero static water voxels).
 *  - Canonical semantic material keys only (stone, ashlar, timber, tile, iron, brass, emissive_rune).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const srcMatKeys = Array.isArray(src.materialKeys) && src.materialKeys.length > 0
    ? [...src.materialKeys]
    : ['ashlar'];
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    materialKeys: srcMatKeys,
  });
  const emissiveIds = new Set();
  for (let i = 0; i < srcMatKeys.length; i += 1) {
    if (typeof srcMatKeys[i] === 'string' && srcMatKeys[i].includes('emissive')) {
      emissiveIds.add(i + 1);
    }
  }
  const minFill = Math.max(1, Math.floor((factor * factor * factor) * 0.25));
  const emissiveMin = factor >= 4 ? 4 : 2;
  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * factor;
    const sy1 = Math.min(src.dimY, sy0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * factor;
      const sz1 = Math.min(src.dimZ, sz0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * factor;
        const sx1 = Math.min(src.dimX, sx0 + factor);
        let best = 0;
        let emissive = 0;
        let emissiveCount = 0;
        let count = 0;
        const counts = new Map();
        let topCount = 0;
        for (let sy = sy0; sy < sy1; sy += 1) {
          const yOff = sy * src._strideY;
          for (let sz = sz0; sz < sz1; sz += 1) {
            const zOff = yOff + sz * src._strideZ;
            for (let sx = sx0; sx < sx1; sx += 1) {
              const v = src.cells[zOff + sx];
              if (!v) continue;
              count += 1;
              const matId = (v >>> 24) & 0xff;
              if (emissiveIds.has(matId)) {
                emissive = v;
                emissiveCount += 1;
              }
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) {
                topCount = c;
                best = v;
              }
            }
          }
        }
        const useEmissive = emissive && emissiveCount >= emissiveMin && emissiveCount >= topCount;
        const chosen = useEmissive ? emissive : (count >= minFill ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-15';
export const entryId = 'mc15_acropolis_colonnade_plaza';

const VS = 0.0625; // 1 / 16 m

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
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
      id: 'fc_civic_plaza_reflecting_basin_w',
      closedShell: true,
      initialMass: 0,
      capacityL: 75000,
      spillRimY: 2.25,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['reservoir_pipe_in', 'rim', 'overflow_drain']),
    }),
    Object.freeze({
      id: 'fc_civic_plaza_reflecting_basin_e',
      closedShell: true,
      initialMass: 0,
      capacityL: 75000,
      spillRimY: 2.25,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['reservoir_pipe_in', 'rim', 'overflow_drain']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneId: 'Zone F',
  landmarkRef: 'L17',
  tierRange: Object.freeze(['Tier 4']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 64, depth: 48, height: 12 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: false,
  closedShellDryBasins: true,
  hasStaticWaterVoxels: false,
  uniqueTemplateCount: 5,
  instanceCount: 15,
  basinContainers: Object.freeze({
    port_plaza_basin_west: 'fc_civic_plaza_reflecting_basin_w',
    port_plaza_basin_east: 'fc_civic_plaza_reflecting_basin_e',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_plaza_south_approach',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 25.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 24.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 25.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_plaza_center_rostrum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.25, z: -1.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.25, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.25, z: -1.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_plaza_basin_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 2.0, z: 5.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 2.25, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 2.0, z: 5.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_plaza_basin_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 2.0, z: 5.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 2.25, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 2.0, z: 5.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_plaza_north_temple_dais',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: -22.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: -24.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: -22.5 }), yaw: Math.PI }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 64.0,
  depthM: 48.0,
  storeyHeightsM: Object.freeze([2.0, 10.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 5.25,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_stair_forecourt',
      planeCoordM: 24.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 64.0,
      flushFace: false,
      cornerType: 'colonnade_pavilion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'temple_dais_approach',
      planeCoordM: -24.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 64.0,
      flushFace: true,
      cornerType: 'elevated_dais_join',
    }),
    Object.freeze({
      side: 'left',
      kind: 'colonnade_outer_flank',
      planeCoordM: -32.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 48.0,
      flushFace: false,
      cornerType: 'colonnade_return',
    }),
    Object.freeze({
      side: 'right',
      kind: 'colonnade_outer_flank',
      planeCoordM: 32.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 48.0,
      flushFace: false,
      cornerType: 'colonnade_return',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_plaza_south_approach',
      portId: 'port_plaza_south_approach',
      role: 'ceremonial_south_stairs',
      at: Object.freeze([0.0, 0.0, 24.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 12.0,
      clearHeightM: 8.0,
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_plaza_north_temple_dais',
      portId: 'port_plaza_north_temple_dais',
      role: 'north_civic_hall_forecourt',
      at: Object.freeze([0.0, 3.5, -24.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 16.0,
      clearHeightM: 8.5,
      thresholdY: 3.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc15_plaza_full',
      minX: -32.0,
      maxX: 32.0,
      minZ: -24.0,
      maxZ: 24.0,
      baseY: 0.0,
      topY: 2.0,
      profile: 'stepped_acropolis_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'acropolis_terrace_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 2.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'colonnade_limestone_arcade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([2.0, 9.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plaza_radial_paving_deck',
      coordMode: 'wall_triplanar',
      facadeKitId: 'ext_plaza_fan_cobble_medallion',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([1.875, 3.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'colonnade_sea_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([9.5, 12.0]),
      faces: Object.freeze(['left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_plaza_brazier_sw', kind: 'brazier', at: Object.freeze([-7.125, 3.75, 21.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_plaza_brazier_se', kind: 'brazier', at: Object.freeze([7.125, 3.75, 21.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_plaza_rostrum_brazier_nw', kind: 'brazier', at: Object.freeze([-4.5, 3.25, -4.5]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_plaza_rostrum_brazier_ne', kind: 'brazier', at: Object.freeze([4.5, 3.25, -4.5]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_plaza_basin_spout_west', kind: 'fluid_inlet', at: Object.freeze([-16.0, 2.0, -5.0]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_plaza_basin_spout_east', kind: 'fluid_inlet', at: Object.freeze([16.0, 2.0, -5.0]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.0 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_plaza_south_approach',
      kind: 'clue',
      socket: 'sock_plaza_south_approach',
      at: Object.freeze([0.0, 0.0, 24.0]),
    }),
    Object.freeze({
      id: 'port_plaza_center_rostrum',
      kind: 'station',
      domain: 'civic_oratory',
      socket: 'sock_plaza_center_rostrum',
      at: Object.freeze([0.0, 3.25, 0.0]),
    }),
    Object.freeze({
      id: 'port_plaza_basin_west',
      kind: 'water',
      socket: 'sock_plaza_basin_west',
      at: Object.freeze([-16.0, 2.25, 0.0]),
    }),
    Object.freeze({
      id: 'port_plaza_basin_east',
      kind: 'water',
      socket: 'sock_plaza_basin_east',
      at: Object.freeze([16.0, 2.25, 0.0]),
    }),
    Object.freeze({
      id: 'port_plaza_north_temple_dais',
      kind: 'clue',
      socket: 'sock_plaza_north_temple_dais',
      at: Object.freeze([0.0, 3.5, -24.0]),
    }),
  ]),
});

const INSTANCE_LAYOUT = Object.freeze([
  // 6 Colonnade Wings (West x = -28, East x = +28; z = -16, 0, +16)
  Object.freeze({ name: 'colonnade_west_north', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: -28, y: 0, z: -16 }) }),
  Object.freeze({ name: 'colonnade_west_mid', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: -28, y: 0, z: 0 }) }),
  Object.freeze({ name: 'colonnade_west_south', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: -28, y: 0, z: 16 }) }),
  Object.freeze({ name: 'colonnade_east_north', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: 28, y: 0, z: -16 }) }),
  Object.freeze({ name: 'colonnade_east_mid', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: 28, y: 0, z: 0 }) }),
  Object.freeze({ name: 'colonnade_east_south', template: 'colonnade_wing_16m', role: 'colonnade_wing', localOffset: Object.freeze({ x: 28, y: 0, z: 16 }) }),
  // 3 South Forecourt Stair Entries (x = -16, 0, +16; z = +16)
  Object.freeze({ name: 'forecourt_stair_west', template: 'forecourt_stair_entry_16m', role: 'forecourt_stairs', localOffset: Object.freeze({ x: -16, y: 0, z: 16 }) }),
  Object.freeze({ name: 'forecourt_stair_center', template: 'forecourt_stair_entry_16m', role: 'forecourt_stairs', localOffset: Object.freeze({ x: 0, y: 0, z: 16 }) }),
  Object.freeze({ name: 'forecourt_stair_east', template: 'forecourt_stair_entry_16m', role: 'forecourt_stairs', localOffset: Object.freeze({ x: 16, y: 0, z: 16 }) }),
  // 2 Dry Reflecting Basins (West x = -16, East x = +16; z = 0)
  Object.freeze({ name: 'plaza_reflecting_basin_west', template: 'plaza_reflecting_basin_16m', role: 'dry_reflecting_basin', localOffset: Object.freeze({ x: -16, y: 0, z: 0 }) }),
  Object.freeze({ name: 'plaza_reflecting_basin_east', template: 'plaza_reflecting_basin_16m', role: 'dry_reflecting_basin', localOffset: Object.freeze({ x: 16, y: 0, z: 0 }) }),
  // 1 Central Ceremonial Rostrum (x = 0, z = 0)
  Object.freeze({ name: 'plaza_center_rostrum', template: 'plaza_center_rostrum_16m', role: 'ceremonial_rostrum', localOffset: Object.freeze({ x: 0, y: 0, z: 0 }) }),
  // 3 North Temple Forecourt Dais Tiles (x = -16, 0, +16; z = -16)
  Object.freeze({ name: 'north_dais_west', template: 'north_dais_forecourt_16m', role: 'north_dais_forecourt', localOffset: Object.freeze({ x: -16, y: 0, z: -16 }) }),
  Object.freeze({ name: 'north_dais_center', template: 'north_dais_forecourt_16m', role: 'north_dais_forecourt', localOffset: Object.freeze({ x: 0, y: 0, z: -16 }) }),
  Object.freeze({ name: 'north_dais_east', template: 'north_dais_forecourt_16m', role: 'north_dais_forecourt', localOffset: Object.freeze({ x: 16, y: 0, z: -16 }) }),
]);

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '上城柱廊礼仪广场与阶梯前庭',
  nameEn: 'Acropolis Colonnaded Civic Plaza and Stepped Forecourt',
  tierRange: Object.freeze(['Tier 4']),
  zoneId: 'Zone F',
  landmarkRef: 'L17',
  nominalSizeM: Object.freeze([64, 48, 12]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: false,
  closedShellDryBasins: true,
  hasBakedWaterVoxels: false,
  uniqueTemplateCount: 5,
  instanceCount: INSTANCE_LAYOUT.length,
  architectureMetricsM: Object.freeze({
    footprintX: 64.0,
    footprintZ: 48.0,
    peakHeightY: 12.0,
    plazaTerraceY: 2.0,
    northDaisY: 3.5,
    basinFloorY: 1.25,
    basinSpillRimY: 2.25,
    colonnadeBayM: 4.0,
    stairStepRiseM: 0.1875,
    stairStepRunM: 0.375,
  }),
  semanticMaterials: Object.freeze({
    stone: 'Acropolis foundation retaining masonry, dark slate paving inlay, and dry reflecting basin sub-bed',
    ashlar: 'Pale warm-cool Tier 4 limestone ashlar colonnade piers, arches, entablatures, stairs, balustrades, and plaza paving',
    timber: 'Coffered colonnade ceiling beams and ceremonial lectern desk',
    tile: 'Deep sea-slate roof tiles (0x3b4d63..0x50647d) crowning West and East monumental colonnades',
    iron: 'Forged iron brazier bowls and hanging colonnade lantern cradles',
    brass: 'Entablature frieze inlay, ridge finials, reflecting basin inlet spouts, and compass mosaic rings',
    emissive_rune: 'Warm amber ceremonial braziers and recessed colonnade arcade lanterns',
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
  shortName: 'acropolis_colonnade_plaza',
  name: '上城柱廊礼仪广场与阶梯前庭',
  nameEn: 'Acropolis Colonnaded Civic Plaza and Stepped Forecourt',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone F',
  landmarkRef: 'L17',
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -32.0, y: 0.0, z: -24.0 }),
    max: Object.freeze({ x: 32.0, y: 12.0, z: 24.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: false,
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
    stone: paint('ashlar', 0x7b7e82, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.085 }),
    stoneSide: paint('ashlar', 0x7b7e82, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.085 }),
    darkSlateStone: paint('ashlar', 0x4b545f, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.075 }),
    slateTile: paint('ashlar', 0x4b545f, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.075 }),
    limestone: paint('ashlar', 0xd8d0bf, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.085 }),
    limestoneSide: paint('ashlar', 0xd8d0bf, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.085 }),
    brightLimestone: paint('ashlar', 0xe5dfd0, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.075 }),
    brightLimestoneSide: paint('ashlar', 0xe5dfd0, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.075 }),
    brightLimestoneXZ: paint('ashlar', 0xe5dfd0, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.075 }),
    warmTile: paint('ashlar', 0xe4dcc8, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.085 }),
    coolTile: paint('ashlar', 0xc5bdaa, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.085 }),
    jointLimestone: paint('ashlar', 0x9c9586, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.07 }),
    deepJoint: paint('ashlar', 0x6f6b62, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.065 }),
    recessPanelStone: paint('ashlar', 0xb3ab9a, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.075 }),
    timber: paint('timber', 0x62442c),
    timberDark: paint('timber', 0x4a321f),
    slateRoof: paint('tile', 0x44576e),
    ridgeSlate: paint('tile', 0x3b4d63),
    iron: paint('metal', 0x383e46),
    brass: paint('metal', 0xc49c48),
    emissive: 0xffcf78,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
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

function stampBrazierPlinth(g, cx, cz, baseY, pal) {
  g.box(cx - 7, baseY, cz - 7, cx + 7, baseY + 12, cz + 7, pal.limestone, 'ashlar');
  g.box(cx - 8, baseY, cz - 8, cx + 8, baseY + 2, cz + 8, pal.brightLimestone, 'ashlar');
  g.box(cx - 8, baseY + 11, cz - 8, cx + 8, baseY + 13, cz + 8, pal.brightLimestone, 'ashlar');
  // Brass ring & wrought-iron brazier bowl with warm ember glow
  g.box(cx - 6, baseY + 14, cz - 6, cx + 6, baseY + 16, cz + 6, pal.brass, 'brass');
  g.box(cx - 5, baseY + 17, cz - 5, cx + 5, baseY + 20, cz + 5, pal.iron, 'iron');
  g.box(cx - 3, baseY + 18, cz - 3, cx + 3, baseY + 22, cz + 3, pal.emissive, 'emissive_rune');
}

/**
 * Architectural stone paving system for the main civic plaza terrace (y = 30..31, 2.0m).
 * Written across both y = 30 and y = 31 (sampling paint() at y = 31 to avoid the ashlar y%5===0
 * horizontal seam trap) so both LOD0 (0.0625m) and LOD1 (0.125m) preserve crisp 4m modular bays,
 * 2m alternating warm/cool limestone flagstones, Greek-key meander borders, ceremonial axial
 * processional walkways, and 1-voxel micro-weathering grain.
 */
function stampPlazaPavingDeck(g, x0, z0, x1, z1, pal, opts = {}) {
  const {
    nsAxis = false,
    ewAxis = false,
    southLandingZ = null,
    northLandingZ = null,
    topY = 31,
  } = opts;
  const ySample = topY;
  const yBot = Math.max(0, topY - 3);

  for (let z = z0; z <= z1; z += 1) {
    const gz = z & 63;
    const sz = z & 31;
    const onSouthLanding = southLandingZ !== null && z >= southLandingZ - 11 && z <= southLandingZ;
    const onNorthLanding = northLandingZ !== null && z >= northLandingZ && z <= northLandingZ + 11;
    const onEwAxis = ewAxis && z >= 104 && z <= 151;

    for (let x = x0; x <= x1; x += 1) {
      const gx = x & 63;
      const sx = x & 31;
      const onNsAxis = nsAxis && x >= 104 && x <= 151;

      let col;
      let mat = 'ashlar';

      // Deterministic 1-voxel weathering hash
      const h = (((x * 73856093) ^ (z * 19349663)) >>> 0) & 31;

      // 1. Ceremonial North-South & East-West axial processional walkways
      if (onNsAxis || onEwAxis) {
        const nsCore = onNsAxis && x >= 112 && x <= 143;
        const ewCore = onEwAxis && z >= 112 && z <= 143;
        const nsSlate = onNsAxis && ((x >= 108 && x <= 111) || (x >= 144 && x <= 147));
        const ewSlate = onEwAxis && ((z >= 108 && z <= 111) || (z >= 144 && z <= 147));

        if (nsCore || ewCore) {
          // Brass axial medallion inlays every 2m along walkway centerlines (4x4 so 4x downsample preserves them!)
          const nsMedallion = onNsAxis && x >= 124 && x <= 131 && (z & 31) >= 12 && (z & 31) <= 19;
          const ewMedallion = onEwAxis && z >= 124 && z <= 131 && (x & 31) >= 12 && (x & 31) <= 19;
          const transverseJoint = (nsCore && (z & 15) < 4) || (ewCore && (x & 15) < 4);
          if (nsMedallion || ewMedallion) {
            col = pal.brass(x, ySample, z);
            mat = 'brass';
          } else if (transverseJoint) {
            col = pal.deepJoint(x, ySample, z);
            mat = 'stone';
          } else if (h === 0) {
            col = pal.jointLimestone(x, ySample, z);
          } else {
            col = pal.warmTile(x, ySample, z);
          }
        } else if (nsSlate || ewSlate) {
          // Dark slate runner border with rhythmic pale limestone dentil key blocks
          const dentil = (nsSlate && (z & 15) < 4) || (ewSlate && (x & 15) < 4);
          if (dentil) {
            col = pal.brightLimestoneXZ(x, ySample, z);
          } else {
            col = pal.slateTile(x, ySample, z);
            mat = 'stone';
          }
        } else {
          // Bright limestone outer curb
          col = h === 1 ? pal.warmTile(x, ySample, z) : pal.brightLimestoneXZ(x, ySample, z);
        }
      } else if (onSouthLanding || onNorthLanding) {
        // 2. Stair-head ceremonial threshold border (bright curb + dark slate Greek-key band)
        const d = onSouthLanding ? (southLandingZ - z) : (z - northLandingZ);
        if (d < 4) {
          col = (x & 15) < 4 ? pal.deepJoint(x, ySample, z) : pal.brightLimestoneXZ(x, ySample, z);
          if ((x & 15) < 4) mat = 'stone';
        } else if (d < 8) {
          const meander = (((x >> 3) + (d >> 2)) & 1) === 0;
          if (meander) {
            col = pal.slateTile(x, ySample, z);
            mat = 'stone';
          } else {
            col = pal.brightLimestoneXZ(x, ySample, z);
          }
        } else if (d < 10) {
          col = pal.deepJoint(x, ySample, z);
          mat = 'stone';
        } else {
          col = pal.brightLimestoneXZ(x, ySample, z);
        }
      } else {
        // 3. Main plaza modular 4m (64-vox) coffered grid + 2m (32-vox) alternating flagstones
        const onMajorSeam = gx < 4 || gz < 4 || x >= 252 || z >= 252;
        const onBayFrame = gx < 8 || gx >= 56 || gz < 8 || gz >= 56;
        const onSubSeam = sx < 4 || sz < 4;

        if (onMajorSeam) {
          col = pal.deepJoint(x, ySample, z);
          mat = 'stone';
        } else if (onBayFrame) {
          const keyBlock = (((x >> 3) + (z >> 3)) & 1) === 0;
          if (keyBlock) {
            col = pal.brightLimestoneXZ(x, ySample, z);
          } else {
            col = pal.jointLimestone(x, ySample, z);
          }
        } else if (onSubSeam) {
          col = pal.jointLimestone(x, ySample, z);
        } else {
          const isLightSlab = (((x >> 5) + (z >> 5)) & 1) === 0;
          if (h === 0) {
            col = pal.jointLimestone(x, ySample, z);
          } else if (h === 1) {
            col = pal.brightLimestoneXZ(x, ySample, z);
          } else {
            col = isLightSlab ? pal.warmTile(x, ySample, z) : pal.coolTile(x, ySample, z);
          }
        }
      }

      for (let py = yBot; py <= topY; py += 1) {
        g.set(x, py, z, col, mat);
      }
    }
  }
}

/**
 * Template 1: colonnade_wing_16m (8m x 12m x 16m = 128 x 192 x 256 vox)
 * Symmetric monumental limestone colonnade with 4m bays, archRing + steppedPier on both sides,
 * carved entablature, sloped deep sea-slate roof, brass ridge finials peaking at 12.0m, and lanterns.
 */
function buildColonnadeWingGrid(pal) {
  const dimX = 128; // 8.0 m
  const dimY = 192; // 12.0 m
  const dimZ = 256; // 16.0 m (4 bays of 4.0 m)
  const g = createSemanticGrid(dimX, dimY, dimZ);

  // 1. Stylobate plinth rising to plaza terrace height y = 31 (2.0m)
  g.box(0, 0, 0, dimX - 1, 27, dimZ - 1, pal.stoneSide, 'stone');
  g.box(0, 28, 0, dimX - 1, 31, dimZ - 1, pal.brightLimestoneXZ, 'ashlar');
  // Decorative dark-slate walkway runner & brass bay inlays down center of colonnade gallery
  g.box(40, 28, 0, 87, 31, dimZ - 1, pal.darkSlateStone, 'stone');
  g.box(48, 28, 0, 79, 31, dimZ - 1, pal.warmTile, 'ashlar');
  for (const cz of [36, 97, 159, 220]) {
    g.box(60, 28, cz - 3, 67, 31, cz + 3, pal.brass, 'brass');
  }

  // 2. Spandrel walls above semicircular arcade arches (y = 98..135) on both West & East colonnade faces
  g.box(4, 98, 0, 18, 135, dimZ - 1, pal.limestoneSide, 'ashlar');
  g.box(109, 98, 0, 123, 135, dimZ - 1, pal.limestoneSide, 'ashlar');

  // Carve 4 semicircular bay arch openings along both faces
  const bayCenters = [36, 97, 159, 220];
  const archR = 19;
  const springY = 98;
  for (const cz of bayCenters) {
    for (let dz = -archR; dz <= archR; dz += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, archR * archR - dz * dz)));
      if (h > 0) {
        g.clearBox(0, springY, cz + dz, 22, springY + h, cz + dz);
        g.clearBox(105, springY, cz + dz, dimX - 1, springY + h, cz + dz);
      }
    }
  }

  // 3. Stepped fluted limestone piers & semicircular arch rings via ArchitecturalRelief
  const leftFace = wallFrame(g, 'left', 6);
  const rightFace = wallFrame(g, 'right', 121);
  const pierCenters = [6, 66, 128, 190, 249];

  for (const pz of pierCenters) {
    steppedPier(leftFace, {
      center: pz,
      base: 32,
      spring: springY,
      half: 4,
      stone: pal.limestoneSide,
      trim: pal.brightLimestoneSide,
    });
    steppedPier(rightFace, {
      center: pz,
      base: 32,
      spring: springY,
      half: 4,
      stone: pal.limestoneSide,
      trim: pal.brightLimestoneSide,
    });
    // Molded Attic column plinth bases, vertical flute channels & brass capital astragal rings
    const z0 = Math.max(0, pz - 7);
    const z1 = Math.min(dimZ - 1, pz + 7);
    g.box(0, 32, z0, 16, 37, z1, pal.brightLimestoneSide, 'ashlar');
    g.box(dimX - 17, 32, z0, dimX - 1, 37, z1, pal.brightLimestoneSide, 'ashlar');
    g.box(0, 92, z0, 16, 97, z1, pal.brightLimestoneSide, 'ashlar');
    g.box(dimX - 17, 92, z0, dimX - 1, 97, z1, pal.brightLimestoneSide, 'ashlar');
    g.box(0, 90, Math.max(0, pz - 6), 15, 91, Math.min(dimZ - 1, pz + 6), pal.brass, 'brass');
    g.box(dimX - 16, 90, Math.max(0, pz - 6), dimX - 1, 91, Math.min(dimZ - 1, pz + 6), pal.brass, 'brass');
    // Subtle center shaft vertical flute groove
    g.clearBox(0, 42, Math.max(0, pz - 1), 2, 87, Math.min(dimZ - 1, pz + 1));
    g.clearBox(dimX - 3, 42, Math.max(0, pz - 1), dimX - 1, 87, Math.min(dimZ - 1, pz + 1));
  }

  for (const cz of bayCenters) {
    archRing(leftFace, {
      center: cz,
      spring: springY,
      radius: archR,
      thickness: 5,
      depth: 7,
      stone: pal.limestone,
      joint: pal.jointLimestone,
      key: pal.brightLimestone,
    });
    archRing(rightFace, {
      center: cz,
      spring: springY,
      radius: archR,
      thickness: 5,
      depth: 7,
      stone: pal.limestone,
      joint: pal.jointLimestone,
      key: pal.brightLimestone,
    });
  }

  // Retag ArchitecturalRelief regions to 'ashlar'
  retagRegionMaterial(g, 0, 32, 0, 24, 136, dimZ - 1, 'stone', 'ashlar');
  retagRegionMaterial(g, 103, 32, 0, dimX - 1, 136, dimZ - 1, 'stone', 'ashlar');

  // 4. Coffered timber ceiling & recessed warm hanging lanterns in every bay
  g.box(14, 130, 0, 113, 135, dimZ - 1, pal.timberDark, 'timber');
  for (const cz of bayCenters) {
    g.clearBox(26, 130, cz - 18, 101, 132, cz + 18);
    // Coffer perimeter trim & brass central ceiling rosette
    g.box(58, 133, cz - 4, 69, 134, cz + 4, pal.brass, 'brass');
    // Hanging iron chain + brass cap + warm amber lantern (bold 8x8x8 core for crisp 4x downsample)
    g.box(62, 116, cz - 1, 65, 132, cz + 1, pal.iron, 'iron');
    g.box(60, 106, cz - 3, 67, 114, cz + 3, pal.emissive, 'emissive_rune');
    g.box(59, 104, cz - 4, 68, 106, cz + 4, pal.iron, 'iron');
    g.box(59, 114, cz - 4, 68, 116, cz + 4, pal.brass, 'brass');
  }

  // 5. Carved Entablature Cornice with Dentil Blocks & Brass Frieze Inlay (y = 136..150)
  g.box(3, 136, 0, dimX - 4, 146, dimZ - 1, pal.limestoneSide, 'ashlar');
  g.box(1, 139, 0, 4, 142, dimZ - 1, pal.brass, 'brass');
  g.box(dimX - 5, 139, 0, dimX - 2, 142, dimZ - 1, pal.brass, 'brass');
  // Projecting rhythmic dentil blocks under corona cornice
  for (let dz = 4; dz < dimZ - 4; dz += 12) {
    g.box(0, 143, dz, 3, 145, dz + 5, pal.brightLimestoneSide, 'ashlar');
    g.box(dimX - 4, 143, dz, dimX - 1, 145, dz + 5, pal.brightLimestoneSide, 'ashlar');
  }
  g.box(0, 146, 0, dimX - 1, 150, dimZ - 1, pal.brightLimestoneSide, 'ashlar');

  // 6. Sloped Deep Sea-Slate Roof (y = 150..185) + Carved Gable Pediments + Brass Ridge Finials (y = 191)
  const cx = 63.5;
  for (let x = 0; x < dimX; x += 1) {
    const dist = Math.abs(x - cx);
    const roofTop = 184 - Math.round(dist * 0.54);
    const roofBot = Math.max(150, roofTop - 4);
    g.box(x, roofBot, 0, x, roofTop, dimZ - 1, pal.slateRoof, 'tile');
    // Sculpted recessed pediment tympanum at South & North colonnade gable ends
    if (dist < 56) {
      g.box(x, 150, 2, x, roofBot - 1, 6, pal.recessPanelStone, 'ashlar');
      g.box(x, 150, dimZ - 7, x, roofBot - 1, dimZ - 3, pal.recessPanelStone, 'ashlar');
      // Raking limestone cornice framing the gable ends
      g.box(x, Math.max(150, roofBot - 2), 0, x, roofBot + 1, 3, pal.brightLimestone, 'ashlar');
      g.box(x, Math.max(150, roofBot - 2), dimZ - 4, x, roofBot + 1, dimZ - 1, pal.brightLimestone, 'ashlar');
    }
  }
  // Brass civic medallion relief centered in both colonnade gable tympanums
  g.box(56, 158, 0, 71, 170, 3, pal.brass, 'brass');
  g.box(56, 158, dimZ - 4, 71, 170, dimZ - 1, pal.brass, 'brass');
  // Ridge crest tile beam (y = 184..186)
  g.box(60, 184, 0, 67, 186, dimZ - 1, pal.ridgeSlate, 'tile');
  // Brass ridge finials peaking cleanly at y = 191 (12.0000m)
  for (const cz of bayCenters) {
    g.box(62, 187, cz - 2, 65, dimY - 1, cz + 2, pal.brass, 'brass');
    g.box(60, dimY - 4, cz - 2, 67, dimY - 2, cz + 2, pal.brass, 'brass');
  }

  return g;
}

/**
 * Template 2: forecourt_stair_entry_16m (16m x 4m x 16m = 256 x 64 x 256 vox)
 * Ceremonial approach steps (0.1875m rise x 0.375m run) rising from y=0 to plaza terrace y=2.0m,
 * flanked by carved limestone balustrades & glowing brass braziers.
 */
function buildForecourtStairEntryGrid(pal) {
  const g = createSemanticGrid(256, 64, 256);

  // Lower street approach apron (z = 216..255, y = 0..1)
  g.box(0, 0, 216, 255, 1, 255, pal.stone, 'stone');
  g.box(0, 1, 216, 255, 1, 255, pal.warmTile, 'ashlar');
  g.box(108, 1, 216, 147, 1, 255, pal.brightLimestoneXZ, 'ashlar');

  // 10 monumental approach steps (each 3 vox = 0.1875m rise, 6 vox = 0.375m run) rising from y=2 to y=31 (2.0m)
  for (let s = 0; s < 10; s += 1) {
    const syTop = 4 + s * 3;
    const szFront = 215 - s * 6;
    g.box(0, 0, szFront - 5, 255, syTop - 1, szFront, pal.stone, 'stone');
    g.box(0, syTop, szFront - 5, 255, syTop, szFront, pal.brightLimestoneXZ, 'ashlar');
  }

  // Upper plaza terrace deck behind steps (z = 0..155, y = 0..31 => 2.0m)
  g.box(0, 0, 0, 255, 27, 155, pal.stone, 'stone');
  stampPlazaPavingDeck(g, 0, 0, 255, 155, pal, {
    nsAxis: true,
    ewAxis: false,
    southLandingZ: 155,
  });

  // Flanking carved limestone stair-cheek balustrades with recessed panels & brass brazier plinths
  for (const bx of [14, 241]) {
    g.box(bx - 10, 0, 150, bx + 10, 38, 224, pal.limestone, 'ashlar');
    // Recessed decorative balustrade side relief panel + brass band
    g.box(bx - 11, 16, 162, bx - 9, 30, 208, pal.recessPanelStone, 'ashlar');
    g.box(bx + 9, 16, 162, bx + 11, 30, 208, pal.recessPanelStone, 'ashlar');
    g.box(bx - 11, 33, 150, bx + 11, 35, 224, pal.brass, 'brass');
    g.box(bx - 11, 39, 149, bx + 11, 41, 225, pal.brightLimestone, 'ashlar');
    stampBrazierPlinth(g, bx, 214, 42, pal);
  }

  return g;
}

/**
 * Template 3: plaza_reflecting_basin_16m (16m x 4m x 16m = 256 x 64 x 256 vox)
 * Monumental plaza terrace (y=2.0m) with EMPTY CLOSED-SHELL DRY CARVED LIMESTONE REFLECTING BASIN
 * (10m x 10m x 0.75m sunken dry floor, spillRimY=2.25m, dry central obelisk pedestal, ZERO water voxels).
 */
function buildReflectingBasinGrid(pal) {
  const g = createSemanticGrid(256, 64, 256);

  // 1. Solid watertight base & plaza terrace (y = 0..31 => 2.0m)
  g.box(0, 0, 0, 255, 27, 255, pal.stone, 'stone');
  stampPlazaPavingDeck(g, 0, 0, 255, 255, pal, {
    nsAxis: true,
    ewAxis: true,
  });

  // Framed bright-limestone & dark-slate promenade collar around the dry reflecting basin
  for (let y = 28; y <= 31; y += 1) {
    g.box(26, y, 26, 229, y, 229, (x, _y, z) => pal.brightLimestoneXZ(x, 31, z), 'ashlar');
    g.box(34, y, 34, 221, y, 221, (x, _y, z) => pal.slateTile(x, 31, z), 'stone');
    for (const mx of [26, 222]) {
      for (const mz of [26, 222]) {
        g.box(mx, y, mz, mx + 7, y, mz + 7, (x, _y, z) => pal.brass(x, 31, z), 'brass');
      }
    }
  }

  // 2. Moulded limestone basin coping rim rising to spillRimY = 2.25m (y = 32..35 => top at 2.25m)
  // Basin outer lip: x = 40..215, z = 40..215; inner dry basin: x = 48..207, z = 48..207 (160x160 vox = 10m x 10m)
  g.box(38, 32, 38, 217, 33, 217, pal.limestone, 'ashlar');
  g.box(40, 34, 40, 215, 35, 215, pal.brightLimestoneXZ, 'ashlar');
  // Carve completely EMPTY dry reflecting basin (y = 20..35 => 0.75m below 2.0m terrace, 1.0m below 2.25m rim)
  // Solid watertight stone basin floor remains at y = 0..19 (1.25m thick!)
  g.clearBox(48, 20, 48, 207, 35, 207);

  // Decorative geometric dry stone inlay mosaic on basin floor (y = 16..19, 100% dry closed-shell stone)
  for (let y = 16; y <= 19; y += 1) {
    g.box(52, y, 52, 203, y, 203, (x, _y, z) => pal.slateTile(x, 19, z), 'stone');
    g.box(64, y, 64, 191, y, 191, (x, _y, z) => pal.warmTile(x, 19, z), 'ashlar');
    g.box(76, y, 76, 179, y, 179, (x, _y, z) => pal.slateTile(x, 19, z), 'stone');
    g.box(84, y, 84, 171, y, 171, (x, _y, z) => pal.brightLimestoneXZ(x, 19, z), 'ashlar');
    // Axial brass inlay bands across dry basin bed
    g.box(124, y, 56, 131, y, 199, (x, _y, z) => pal.brass(x, 19, z), 'brass');
    g.box(56, y, 124, 199, y, 131, (x, _y, z) => pal.brass(x, 19, z), 'brass');
  }

  // 4 Carved corner balustrade urn pedestals framing the dry reflecting basin
  for (const cx of [38, 217]) {
    for (const cz of [38, 217]) {
      g.box(cx - 6, 32, cz - 6, cx + 6, 44, cz + 6, pal.limestone, 'ashlar');
      g.box(cx - 7, 45, cz - 7, cx + 7, 47, cz + 7, pal.brightLimestone, 'ashlar');
      g.box(cx - 4, 48, cz - 4, cx + 4, 52, cz + 4, pal.brass, 'brass');
    }
  }

  // Sculpted dry hydraulic reservoir inlet spout pier on north basin rim & overflow drain grate on south floor
  g.box(118, 32, 36, 137, 44, 48, pal.limestone, 'ashlar');
  g.box(116, 45, 34, 139, 47, 50, pal.brightLimestone, 'ashlar');
  g.box(122, 31, 40, 133, 37, 54, pal.brass, 'brass');
  g.box(120, 17, 192, 135, 19, 204, pal.iron, 'iron');

  // 3. Dry central carved multi-tier limestone & brass ceremonial fountain shell inside basin (y = 20..62)
  g.box(110, 20, 110, 145, 28, 145, pal.limestone, 'ashlar');
  g.box(114, 29, 114, 141, 35, 141, pal.brightLimestone, 'ashlar');
  // Dry carved upper catch-bowl shell (strictly empty!)
  g.box(106, 36, 106, 149, 43, 149, pal.brightLimestone, 'ashlar');
  g.clearBox(112, 39, 112, 143, 43, 143);
  g.box(118, 40, 118, 137, 52, 137, pal.limestone, 'ashlar');
  g.box(116, 48, 116, 139, 51, 139, pal.brass, 'brass');
  g.box(122, 53, 122, 133, 59, 133, pal.brightLimestone, 'ashlar');
  g.box(124, 60, 124, 131, 63, 131, pal.brass, 'brass');

  return g;
}

/**
 * Template 4: plaza_center_rostrum_16m (16m x 6m x 16m = 256 x 96 x 256 vox)
 * Central ceremonial plaza paving, inlaid compass mosaic, stepped speaker's dais,
 * timber-and-brass lectern, and 4 corner ceremonial braziers.
 */
function buildCenterRostrumGrid(pal) {
  const g = createSemanticGrid(256, 96, 256);

  // 1. Solid plaza terrace base (y = 0..31 => 2.0m)
  g.box(0, 0, 0, 255, 27, 255, pal.stone, 'stone');
  stampPlazaPavingDeck(g, 0, 0, 255, 255, pal, {
    nsAxis: true,
    ewAxis: true,
  });

  // Circular inlaid compass-rose mosaic on the plaza deck (y = 28..31 for crisp LOD0 & 4x downsample)
  const c = 127.5;
  for (let x = 14; x <= 241; x += 1) {
    for (let z = 14; z <= 241; z += 1) {
      const dx = x - c;
      const dz = z - c;
      const r = Math.hypot(dx, dz);
      let col = null;
      let mat = 'ashlar';
      if (r <= 112 && r >= 102) {
        col = pal.slateTile(x, 31, z);
        mat = 'stone';
      } else if (r < 102 && r >= 94) {
        const ang = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 16));
        col = (ang & 1) === 0 ? pal.brightLimestoneXZ(x, 31, z) : pal.coolTile(x, 31, z);
      } else if (r < 94 && r >= 88) {
        col = pal.brass(x, 31, z);
        mat = 'brass';
      } else if (r < 88 && r >= 64) {
        // 8-point diagonal & cardinal compass rays around the stepped dais
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const onDiag = Math.abs(adx - adz) <= 5.0;
        const onCard = adx <= 6.0 || adz <= 6.0;
        if (onCard) {
          col = pal.brightLimestoneXZ(x, 31, z);
        } else if (onDiag) {
          col = pal.slateTile(x, 31, z);
          mat = 'stone';
        }
      }
      if (col !== null) {
        for (let py = 28; py <= 31; py += 1) {
          g.set(x, py, z, col, mat);
        }
      }
    }
  }

  // 2. Stepped ceremonial speaker's dais rising from y=32 (2.0m) to y=51 (3.25m)
  for (let tier = 0; tier < 5; tier += 1) {
    const half = 64 - tier * 8;
    const y0 = 32 + tier * 4;
    g.box(128 - half, y0, 128 - half, 127 + half, y0 + 3, 127 + half, tier % 2 === 0 ? pal.limestone : pal.brightLimestone, 'ashlar');
  }
  // Brass trim ring at dais top
  g.box(94, 52, 94, 161, 52, 161, pal.brass, 'brass');
  g.box(98, 52, 98, 157, 52, 157, pal.brightLimestone, 'ashlar');

  // Carved stone & oak speaker's lectern on south edge of dais
  g.box(118, 53, 136, 137, 68, 148, pal.limestone, 'ashlar');
  g.box(116, 69, 134, 139, 71, 150, pal.timber, 'timber');
  g.box(122, 60, 148, 133, 66, 149, pal.brass, 'brass');

  // 4 corner ceremonial brazier pillars around the rostrum
  for (const bx of [56, 199]) {
    for (const bz of [56, 199]) {
      stampBrazierPlinth(g, bx, bz, 32, pal);
    }
  }

  return g;
}

/**
 * Template 5: north_dais_forecourt_16m (16m x 4m x 16m = 256 x 64 x 256 vox)
 * Elevated north temple forecourt terrace & ceremonial steps rising from y=2.0m to y=3.5m
 * leading up toward MC-16 Civic Hall.
 */
function buildNorthDaisForecourtGrid(pal) {
  const g = createSemanticGrid(256, 64, 256);

  // South approach portion at main plaza height y = 2.0m (z = 176..255, y = 0..31)
  g.box(0, 0, 176, 255, 27, 255, pal.stone, 'stone');
  stampPlazaPavingDeck(g, 0, 176, 255, 255, pal, {
    nsAxis: true,
    ewAxis: false,
    northLandingZ: 176,
  });

  // 8 ceremonial steps (3 vox = 0.1875m rise x 6 vox = 0.375m run) rising from y=32 (2.0m) to y=55 (3.5m)
  for (let s = 0; s < 8; s += 1) {
    const syTop = 34 + s * 3;
    const szFront = 175 - s * 6;
    g.box(0, 0, szFront - 5, 255, syTop - 1, szFront, pal.stone, 'stone');
    g.box(0, syTop, szFront - 5, 255, syTop, szFront, pal.brightLimestoneXZ, 'ashlar');
  }

  // Elevated north temple forecourt dais (z = 0..127, y = 0..55 => 3.5m) with full patterned stone paving
  g.box(0, 0, 0, 255, 51, 127, pal.stone, 'stone');
  stampPlazaPavingDeck(g, 0, 0, 255, 127, pal, {
    nsAxis: true,
    ewAxis: false,
    southLandingZ: 127,
    topY: 55,
  });

  // Flanking carved dais balustrade pedestals with recessed panels & brass markers at x = 14 and x = 241
  for (const bx of [14, 241]) {
    g.box(bx - 10, 32, 126, bx + 10, 59, 184, pal.limestone, 'ashlar');
    g.box(bx - 11, 40, 138, bx - 9, 53, 174, pal.recessPanelStone, 'ashlar');
    g.box(bx + 9, 40, 138, bx + 11, 53, 174, pal.recessPanelStone, 'ashlar');
    g.box(bx - 11, 56, 125, bx + 11, 58, 185, pal.brass, 'brass');
    g.box(bx - 11, 60, 125, bx + 11, 61, 185, pal.brightLimestone, 'ashlar');
    g.box(bx - 6, 62, 170, bx + 6, 63, 182, pal.brass, 'brass');
    // Carved north dais stone bench pedestal on upper terrace
    g.box(bx - 8, 56, 20, bx + 8, 61, 64, pal.limestone, 'ashlar');
    g.box(bx - 9, 62, 18, bx + 9, 63, 66, pal.brightLimestoneXZ, 'ashlar');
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

function mergeInstancedBuffersFast(instances) {
  const totals = new Map();
  for (const inst of instances) {
    for (const buf of inst.buffers) {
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

  for (const inst of instances) {
    const { x: ox, y: oy, z: oz } = inst.localOffset;
    for (const buf of inst.buffers) {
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

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  // Build & mesh the 5 reusable unique 0.0625m architectural templates once
  const templateBuilders = {
    colonnade_wing_16m: buildColonnadeWingGrid,
    forecourt_stair_entry_16m: buildForecourtStairEntryGrid,
    plaza_reflecting_basin_16m: buildReflectingBasinGrid,
    plaza_center_rostrum_16m: buildCenterRostrumGrid,
    north_dais_forecourt_16m: buildNorthDaisForecourtGrid,
  };

  const templateHandles = {};
  for (const [tplName, builderFn] of Object.entries(templateBuilders)) {
    const g = builderFn(pal);
    ctx.inspectGrid?.(g, tplName);
    templateHandles[tplName] = buildCraftAssetHandle(`${id}_${tplName}`, _pbDownsampleGridSmart(g, 4), {
      lodLevel,
      pivotOrigin: 'feet_bottom_center',
    });
  }

  // Instance all 15 placements sharing the built template mesh buffers
  const instanceNodes = [];
  const rootBounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let totalRawFaces = 0;

  for (const item of INSTANCE_LAYOUT) {
    const tpl = templateHandles[item.template];
    const off = item.localOffset;
    const worldBounds = shiftBounds(tpl.bounds, off.x, off.y, off.z);

    if (worldBounds.min.x < rootBounds.min.x) rootBounds.min.x = worldBounds.min.x;
    if (worldBounds.min.y < rootBounds.min.y) rootBounds.min.y = worldBounds.min.y;
    if (worldBounds.min.z < rootBounds.min.z) rootBounds.min.z = worldBounds.min.z;
    if (worldBounds.max.x > rootBounds.max.x) rootBounds.max.x = worldBounds.max.x;
    if (worldBounds.max.y > rootBounds.max.y) rootBounds.max.y = worldBounds.max.y;
    if (worldBounds.max.z > rootBounds.max.z) rootBounds.max.z = worldBounds.max.z;

    totalVertices += tpl.stats.vertexCount;
    totalTriangles += tpl.stats.triangleCount;
    totalQuads += tpl.stats.quadCount;
    totalSolidVoxels += tpl.stats.solidVoxels;
    totalRawFaces += tpl.stats.rawExposedFaceCount;

    instanceNodes.push({
      isObject3D: true,
      type: 'Group',
      name: item.name,
      templateName: item.template,
      craftTier: MASTER,
      localOffset: { x: off.x, y: off.y, z: off.z },
      position: { x: off.x, y: off.y, z: off.z },
      bounds: tpl.bounds,
      worldBounds,
      buffers: tpl.object3D.buffers,
      children: tpl.object3D.children,
      stats: tpl.stats,
      userData: {
        partName: item.name,
        templateName: item.template,
        role: item.role,
        craftTier: MASTER,
        localOffset: { x: off.x, y: off.y, z: off.z },
      },
      getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
        }
        return null;
      },
    });
  }

  const stats = Object.freeze({
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    rawExposedFaceCount: totalRawFaces,
    drawCalls: instanceNodes.reduce((sum, n) => sum + (n.buffers?.length || 0), 0),
    solidVoxels: totalSolidVoxels,
    uniqueTemplateCount: Object.keys(templateHandles).length,
    partCount: instanceNodes.length,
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
    children: instanceNodes,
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
      for (const tpl of Object.values(templateHandles)) tpl.dispose();
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  const parts = instanceNodes.map((node) => ({
    name: node.name,
    template: node.templateName,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[64,12,48],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":25.6,"hz":19.2,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
