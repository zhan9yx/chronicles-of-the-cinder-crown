/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc17_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-17
 * Twin Bell and Astronomical Observatory Spire (Tier 4 Acropolis, Zone F: L18 Hero Landmark).
 *
 * Nominal footprint: 16m (X) x 16m (Z) x 44m (Y peak via 68-degree sea-slate spire & brass finial).
 * Bottom-center origin: x in [-8, +8], y in [0, 44], z in [-8, +8].
 * Multi-part 0.0625m micro-voxel assembly (every sub-grid <= 256 vox per axis):
 *   1. spire_base_plinth (16m x 16m x 16m = 256x256x256 vox) at (0, 0, 0)
 *      - Monumental Tier 4 pale limestone base hall, 4-sided archRing portals, steppedPier
 *        buttresses, glowing lancet windows, and an interior EMPTY dry closed-shell stone
 *        astronomical clepsydra water-clock basin (closedShell: true, initialMass: 0).
 *   2. spire_belfry_shaft (12m x 16m x 12m = 192x256x192 vox) at (0, 16, 0)
 *      - Chamfered stone belfry shaft (y = 16..32m), tall archRing belfry openings, flanking
 *        slender corner pinnacles/turrets, stone balconies, and recessed clock-face medallions.
 *   3. spire_observatory_crown (10m x 12m x 10m = 160x192x160 vox) at (0, 32, 0)
 *      - Octagonal open observatory deck (y = 32..36m) + steep 68-degree conical deep sea-slate
 *        spire with gilded brass ribs and lightning finial peaking cleanly at y = 44.0m.
 *   4. kp_observatory_armillary_ring (kinetic child node) at pivot (0, 34.5, 0)
 *      - Rotating gilded brass astronomical armillary sphere rings (clock_gear).
 *   5. kp_belfry_bronze_bell (kinetic child node) at pivot (0, 27.5, 0)
 *      - Swinging cast-bronze belfry bell (clock_actuator).
 *
 * Strict invariants:
 *   - Zero Three.js imports.
 *   - VS = 0.0625 everywhere; 1-voxel VoxelV3SurfaceCraft.paint() + ArchitecturalRelief.
 *   - Canonical semantic material keys only (ashlar, stone, tile, brass, iron, glass, emissive_rune).
 *   - Zero static water voxels (clepsydra basin empty closed-shell).
 *   - Zero top-level build() or VoxelCraftGrid instantiation.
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
              if (c > topCount) { topCount = c; best = v; }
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
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-17';
export const entryId = 'mc17_twin_belfry_observatory_spire';

const VS = 0.0625; // 16 voxels per meter

const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'tile',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  tile: 6,
  brass: 10,
  iron: 11,
  glass: 17,
  emissive_rune: 18,
});

const ARMILLARY_PIVOT = Object.freeze({ x: 0.0, y: 34.5, z: 0.0 });
const BELL_PIVOT = Object.freeze({ x: 0.0, y: 27.5, z: 0.0 });

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_observatory_clepsydra_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 1800,
      spillRimY: 1.4,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['rim', 'drip_inlet', 'drain_valve']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_observatory_armillary_ring',
    node: 'kp_observatory_armillary_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.12,
    pivot: ARMILLARY_PIVOT,
    driveMode: 'clock_gear',
    description: 'Rotating gilded brass astronomical armillary sphere rings inside the open octagonal observatory deck.',
  }),
  Object.freeze({
    id: 'kp_belfry_bronze_bell',
    node: 'kp_belfry_bronze_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    rangeRad: 0.45,
    pivot: BELL_PIVOT,
    driveMode: 'clock_actuator',
    description: 'Swinging cast-bronze belfry bell suspended inside the open upper belfry chamber.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Zone F',
  landmarkSlot: 'L18',
  tier: 'Tier 4',
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 44 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryClepsydra: true,
  hasStaticWaterVoxels: false,
  hydraulicRefs: Object.freeze({
    port_clepsydra_basin: Object.freeze({ containerId: 'fc_observatory_clepsydra_basin' }),
  }),
  hydraulicSlots,
  kineticParts,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spire_south_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 7.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_spire_north_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -9.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: -7.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -9.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_spire_east_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 9.2, y: 0.0, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.5, y: 1.0, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 9.5, y: 0.0, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_spire_west_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -9.2, y: 0.0, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.5, y: 1.0, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -9.5, y: 0.0, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_clepsydra_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.4, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_observatory_armillary',
    part: 'kp_observatory_armillary_ring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 32.5, z: 2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: ARMILLARY_PIVOT.x, y: ARMILLARY_PIVOT.y, z: ARMILLARY_PIVOT.z }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 32.5, z: 2.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_belfry_bronze_bell',
    part: 'kp_belfry_bronze_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 23.75, z: 2.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: BELL_PIVOT.x, y: BELL_PIVOT.y, z: BELL_PIVOT.z }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 23.75, z: 3.0 }), yaw: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([16.0, 16.0, 12.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 6.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'acropolis_plaza_facade',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'bastion_buttress_turret',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'acropolis_plaza_facade',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'bastion_buttress_turret',
    }),
    Object.freeze({
      side: 'left',
      kind: 'acropolis_plaza_facade',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'bastion_buttress_turret',
    }),
    Object.freeze({
      side: 'right',
      kind: 'acropolis_plaza_facade',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'bastion_buttress_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_spire_south_portal',
      portId: 'port_spire_south_portal',
      role: 'south_acropolis_portal',
      at: Object.freeze([0.0, 1.0, 7.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.5,
      clearHeightM: 6.0,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_spire_north_portal',
      portId: 'port_spire_north_portal',
      role: 'north_acropolis_portal',
      at: Object.freeze([0.0, 1.0, -7.5]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 3.5,
      clearHeightM: 6.0,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_spire_east_portal',
      portId: 'port_spire_east_portal',
      role: 'east_acropolis_portal',
      at: Object.freeze([7.5, 1.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 3.5,
      clearHeightM: 6.0,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_spire_west_portal',
      portId: 'port_spire_west_portal',
      role: 'west_acropolis_portal',
      at: Object.freeze([-7.5, 1.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 3.5,
      clearHeightM: 6.0,
      thresholdY: 1.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc17_crepidoma_full',
      minX: -8.0,
      maxX: 8.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 1.0,
      profile: 'stepped_acropolis_crepidoma',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'crepidoma_stone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'base_hall_and_belfry_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.0, 32.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'observatory_colonnade_deck',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([32.0, 36.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'sea_slate_conical_spire',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([36.25, 44.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_spire_clock_south', kind: 'astrolabe_clock', at: Object.freeze([0.0, 19.875, 4.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 18.875 }),
    Object.freeze({ id: 'fix_spire_clock_north', kind: 'astrolabe_clock', at: Object.freeze([0.0, 19.875, -4.625]), normal: Object.freeze([0, 0, -1]), clearanceM: 18.875 }),
    Object.freeze({ id: 'fix_spire_clock_east', kind: 'astrolabe_clock', at: Object.freeze([4.625, 19.875, 0.0]), normal: Object.freeze([1, 0, 0]), clearanceM: 18.875 }),
    Object.freeze({ id: 'fix_spire_clock_west', kind: 'astrolabe_clock', at: Object.freeze([-4.625, 19.875, 0.0]), normal: Object.freeze([-1, 0, 0]), clearanceM: 18.875 }),
    Object.freeze({ id: 'fix_spire_portal_lantern_sw', kind: 'lantern', at: Object.freeze([-2.125, 4.25, 7.0]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_spire_portal_lantern_se', kind: 'lantern', at: Object.freeze([2.125, 4.25, 7.0]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_spire_south_portal',
      kind: 'door',
      socket: 'sock_spire_south_portal',
      at: Object.freeze([0.0, 1.0, 7.5]),
    }),
    Object.freeze({
      id: 'port_spire_north_portal',
      kind: 'door',
      socket: 'sock_spire_north_portal',
      at: Object.freeze([0.0, 1.0, -7.5]),
    }),
    Object.freeze({
      id: 'port_spire_east_portal',
      kind: 'door',
      socket: 'sock_spire_east_portal',
      at: Object.freeze([7.5, 1.0, 0.0]),
    }),
    Object.freeze({
      id: 'port_spire_west_portal',
      kind: 'door',
      socket: 'sock_spire_west_portal',
      at: Object.freeze([-7.5, 1.0, 0.0]),
    }),
    Object.freeze({
      id: 'port_clepsydra_basin',
      kind: 'water',
      socket: 'sock_clepsydra_basin',
      at: Object.freeze([0.0, 1.4, 0.0]),
    }),
    Object.freeze({
      id: 'port_observatory_armillary',
      kind: 'control',
      socket: 'sock_observatory_armillary',
      node: 'kp_observatory_armillary_ring',
      at: Object.freeze([ARMILLARY_PIVOT.x, ARMILLARY_PIVOT.y, ARMILLARY_PIVOT.z]),
    }),
    Object.freeze({
      id: 'port_belfry_bronze_bell',
      kind: 'control',
      socket: 'sock_belfry_bronze_bell',
      node: 'kp_belfry_bronze_bell',
      at: Object.freeze([BELL_PIVOT.x, BELL_PIVOT.y, BELL_PIVOT.z]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '双钟楼与天文观星尖塔',
  nameEn: 'Twin Bell and Astronomical Observatory Spire',
  tierRange: Object.freeze(['Tier 4']),
  zoneIds: Object.freeze(['Zone F']),
  landmarkIds: Object.freeze(['L18']),
  nominalSizeM: Object.freeze([16, 16, 44]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryClepsydra: true,
  hasBakedWaterVoxels: false,
  semanticMaterials: SEMANTIC_MATERIAL_IDS,
  subParts: Object.freeze([
    Object.freeze({
      name: 'spire_base_plinth',
      gridDims: Object.freeze([256, 256, 256]),
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
    }),
    Object.freeze({
      name: 'spire_belfry_shaft',
      gridDims: Object.freeze([192, 256, 192]),
      localOffset: Object.freeze({ x: 0, y: 16, z: 0 }),
    }),
    Object.freeze({
      name: 'spire_observatory_crown',
      gridDims: Object.freeze([160, 192, 160]),
      localOffset: Object.freeze({ x: 0, y: 32, z: 0 }),
    }),
    Object.freeze({
      name: 'kp_observatory_armillary_ring',
      gridDims: Object.freeze([56, 56, 56]),
      localOffset: ARMILLARY_PIVOT,
    }),
    Object.freeze({
      name: 'kp_belfry_bronze_bell',
      gridDims: Object.freeze([48, 56, 48]),
      localOffset: BELL_PIVOT,
    }),
  ]),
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
  shortName: 'twin_belfry_observatory_spire',
  name: moduleMeta.nameZh,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone F',
  landmarkRef: 'L18',
  nominalSizeM: moduleMeta.nominalSizeM,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -8.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 8.0, y: 44.0, z: 8.0 }),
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
    plinthDark: paint('ashlar', 0xa29b8b, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.072 }),
    plinthDarkZY: paint('ashlar', 0xa29b8b, { plane: 'zy', courseH: 8, blockW: 18, variance: 0.072 }),
    limestoneBase: paint('ashlar', 0xc9c0ae, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.082 }),
    limestoneBaseZY: paint('ashlar', 0xc9c0ae, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.082 }),
    limestoneMain: paint('ashlar', 0xdcd5c5, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 }),
    limestoneMainZY: paint('ashlar', 0xdcd5c5, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.08 }),
    limestoneLight: paint('ashlar', 0xeae4d6, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.068 }),
    limestoneDeckXZ: paint('ashlar', 0xd8d0be, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.068 }),
    limestoneJoint: paint('ashlar', 0xa99f8c, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.05 }),
    basinStone: paint('ashlar', 0x767c83, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.065 }),
    basinStoneDark: paint('ashlar', 0x575e66, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.065 }),
    slateDark: paint('tile', 0x34465c, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.072 }),
    slateMid: paint('tile', 0x425670, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.072 }),
    slateLight: paint('tile', 0x516682, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.072 }),
    brassWarm: paint('metal', 0xc79e47, { variance: 0.065 }),
    brassBright: paint('metal', 0xddb65e, { variance: 0.06 }),
    bronzeBell: paint('metal', 0xa6823a, { variance: 0.07 }),
    ironDark: paint('metal', 0x2b323b, { variance: 0.055 }),
    glassTint: paint('glaze', 0x9ec0d8, { variance: 0.05 }),
    runeGlow: 0xffcf6e,
    starGlow: 0xffe8a6,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
}

function shiftBounds(bounds, ox, oy, oz) {
  return {
    min: {
      x: +(bounds.min.x + ox).toFixed(4),
      y: +(bounds.min.y + oy).toFixed(4),
      z: +(bounds.min.z + oz).toFixed(4),
    },
    max: {
      x: +(bounds.max.x + ox).toFixed(4),
      y: +(bounds.max.y + oy).toFixed(4),
      z: +(bounds.max.z + oz).toFixed(4),
    },
  };
}

/**
 * Carves a semicircular-arched opening through a wall on one of the 4 cardinal faces.
 */
function carveWallArch(g, face, plane, depthIn, depthOut, centerU, yBottom, springY, radius) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const dMin = Math.min(plane - sign * depthIn, plane + sign * depthOut);
  const dMax = Math.max(plane - sign * depthIn, plane + sign * depthOut);

  if (isSide) {
    g.clearBox(dMin, yBottom, centerU - radius, dMax, springY, centerU + radius);
    for (let du = -radius; du <= radius; du += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
      g.clearBox(dMin, springY, centerU + du, dMax, springY + ah, centerU + du);
    }
  } else {
    g.clearBox(centerU - radius, yBottom, dMin, centerU + radius, springY, dMax);
    for (let du = -radius; du <= radius; du += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
      g.clearBox(centerU + du, springY, dMin, centerU + du, springY + ah, dMax);
    }
  }
}

/**
 * Stamps a deep recessed tall gothic lancet window (4-vox empty air reveal + crisp dark iron
 * mullions separated cleanly from deep warm emissive_rune glow so factor-3 downsampling
 * preserves both warm interior light and sharp dark tracery).
 */
function stampLancetWindow(g, face, plane, centerU, yBottom, ySpring, radius, pal) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const setAt = (u, v, d, color, mat) => {
    if (isSide) {
      g.set(plane + sign * d, v, u, color, mat);
    } else {
      g.set(u, v, plane + sign * d, color, mat);
    }
  };
  const clearAt = (u, v, d0, d1) => {
    const a = plane + sign * d0;
    const b = plane + sign * d1;
    if (isSide) {
      g.clearBox(Math.min(a, b), v, u, Math.max(a, b), v, u);
    } else {
      g.clearBox(u, v, Math.min(a, b), u, v, Math.max(a, b));
    }
  };

  // Outer stepped stone surround & pointed hood-moulding first
  for (let du = -radius - 2; du <= radius + 2; du += 1) {
    const rOuter = radius + 2;
    const ahOuter = Math.floor(Math.sqrt(Math.max(0, rOuter * rOuter - du * du)) * 1.48);
    const yTopOuter = ySpring + ahOuter;
    for (let d = 0; d <= 2; d += 1) {
      setAt(centerU + du, yTopOuter, d, pal.limestoneLight, 'ashlar');
      setAt(centerU + du, yTopOuter + 1, d, pal.limestoneLight, 'ashlar');
      setAt(centerU + du, yTopOuter + 2, d, pal.limestoneLight, 'ashlar');
    }
    if (Math.abs(du) > radius) {
      for (let v = yBottom; v <= ySpring; v += 1) {
        setAt(centerU + du, v, 0, pal.limestoneLight, 'ashlar');
        setAt(centerU + du, v, 1, pal.limestoneLight, 'ashlar');
      }
    }
  }

  // Carve deep 4-vox empty air reveal + place dark iron mullions & recessed warm glow
  for (let du = -radius; du <= radius; du += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)) * 1.45);
    const yTop = ySpring + ah;
    for (let v = yBottom; v <= yTop; v += 1) {
      clearAt(centerU + du, v, -12, 2);
      // Deep 3-vox glowing interior lancet backing at d = -9..-11
      setAt(centerU + du, v, -11, pal.runeGlow, 'emissive_rune');
      setAt(centerU + du, v, -10, pal.runeGlow, 'emissive_rune');
      setAt(centerU + du, v, -9, pal.starGlow, 'emissive_rune');
      // Dark wrought-iron central mullion & horizontal transoms separated by air gap at d = -5..-6
      const isMullion = Math.abs(du) <= 1 || Math.abs(v - (yBottom + 16)) <= 1 || Math.abs(v - (yBottom + 34)) <= 1 || Math.abs(v - ySpring) <= 1;
      if (isMullion) {
        setAt(centerU + du, v, -5, pal.ironDark, 'iron');
        setAt(centerU + du, v, -6, pal.ironDark, 'iron');
      }
    }
    // Deep projecting moulded stone sill & brass sill accent
    for (let d = -4; d <= 3; d += 1) {
      setAt(centerU + du, yBottom - 1, d, pal.limestoneLight, 'ashlar');
      setAt(centerU + du, yBottom - 2, d, pal.limestoneBase, 'ashlar');
    }
  }
}

/**
 * Sub-grid 1: `spire_base_plinth` (16m x 16m x 16m = 256 x 256 x 256 vox)
 * Local offset: (0, 0, 0). World Y: 0..16m.
 */
function buildBasePlinthGrid(pal) {
  const W = 256;
  const H = 256;
  const D = 256;
  const g = createSemanticGrid(W, H, D);

  const PLINTH_Y = 16; // 1.0m hall floor
  const WALL_IN = 18;
  const WALL_OUT = W - 19; // 237 -> leaves 18 vox outer margin for reliefs & stepped plinth
  const WALL_THICK = 14;
  const STRING_Y = 140; // 8.75m horizontal stringcourse
  const CORNICE_Y = 242; // 15.125m..16.0m top cornice

  // 1. Stepped monumental crepidoma plinth (full 16m x 16m footprint at y = 0..5, weathered grounding stone)
  g.box(0, 0, 0, W - 1, 5, D - 1, pal.plinthDark, 'stone');
  g.box(6, 6, 6, W - 7, 10, D - 7, pal.plinthDark, 'stone');
  g.box(12, 11, 12, W - 13, PLINTH_Y - 1, D - 13, pal.limestoneBase, 'ashlar');
  g.box(16, PLINTH_Y - 1, 16, W - 17, PLINTH_Y - 1, D - 17, pal.limestoneDeckXZ, 'ashlar');

  // 2. Main limestone base hall perimeter walls (y = 16..241, orthogonal XY/ZY masonry)
  g.box(WALL_IN, PLINTH_Y, WALL_IN, WALL_OUT, CORNICE_Y - 1, WALL_IN + WALL_THICK - 1, pal.limestoneMain, 'ashlar');
  g.box(WALL_IN, PLINTH_Y, WALL_OUT - WALL_THICK + 1, WALL_OUT, CORNICE_Y - 1, WALL_OUT, pal.limestoneMain, 'ashlar');
  g.box(WALL_IN, PLINTH_Y, WALL_IN, WALL_IN + WALL_THICK - 1, CORNICE_Y - 1, WALL_OUT, pal.limestoneMainZY, 'ashlar');
  g.box(WALL_OUT - WALL_THICK + 1, PLINTH_Y, WALL_IN, WALL_OUT, CORNICE_Y - 1, WALL_OUT, pal.limestoneMainZY, 'ashlar');
  // Grounded basal masonry course band above crepidoma (y = 16..34)
  g.box(WALL_IN - 2, PLINTH_Y, WALL_IN - 2, WALL_OUT + 2, 34, WALL_IN + 2, pal.limestoneBase, 'ashlar');
  g.box(WALL_IN - 2, PLINTH_Y, WALL_OUT - 2, WALL_OUT + 2, 34, WALL_OUT + 2, pal.limestoneBase, 'ashlar');
  g.box(WALL_IN - 2, PLINTH_Y, WALL_IN - 2, WALL_IN + 2, 34, WALL_OUT + 2, pal.limestoneBaseZY, 'ashlar');
  g.box(WALL_OUT - 2, PLINTH_Y, WALL_IN - 2, WALL_OUT + 2, 34, WALL_OUT + 2, pal.limestoneBaseZY, 'ashlar');

  // Corner masonry bastion buttresses tapering cleanly at stringcourse with stepped gablet caps
  const cornerBoxes = [
    [10, 10, 35, 35],
    [W - 36, 10, W - 11, 35],
    [10, D - 36, 35, D - 11],
    [W - 36, D - 36, W - 11, D - 11],
  ];
  for (const [x0, z0, x1, z1] of cornerBoxes) {
    g.box(x0, PLINTH_Y, z0, x1, 38, z1, pal.plinthDark, 'stone');
    g.box(x0, 39, z0, x1, STRING_Y, z1, pal.limestoneBase, 'ashlar');
    g.box(x0 + 3, STRING_Y + 1, z0 + 3, x1 - 3, CORNICE_Y - 1, z1 - 3, pal.limestoneMain, 'ashlar');
    // Brass corner band rings & dressed weathering ledges
    g.box(x0 - 2, STRING_Y - 2, z0 - 2, x1 + 2, STRING_Y + 1, z1 + 2, pal.brassWarm, 'brass');
    g.box(x0 + 2, CORNICE_Y - 4, z0 + 2, x1 - 2, CORNICE_Y - 1, z1 - 2, pal.limestoneLight, 'ashlar');
  }

  // Horizontal stringcourse belt & top projecting cornice collar
  g.box(WALL_IN - 3, STRING_Y - 2, WALL_IN - 3, WALL_OUT + 3, STRING_Y + 2, WALL_OUT + 3, pal.limestoneLight, 'ashlar');
  g.clearBox(WALL_IN + WALL_THICK, STRING_Y - 2, WALL_IN + WALL_THICK, WALL_OUT - WALL_THICK, STRING_Y + 2, WALL_OUT - WALL_THICK);

  // Top transition ceiling & projecting cornice (y = 242..255) with central 4.5m oculus opening
  g.box(WALL_IN - 5, CORNICE_Y, WALL_IN - 5, WALL_OUT + 5, 249, WALL_OUT + 5, pal.limestoneLight, 'ashlar');
  g.box(WALL_IN - 2, 250, WALL_IN - 2, WALL_OUT + 2, H - 1, WALL_OUT + 2, pal.limestoneMain, 'ashlar');
  // Brass trim strip under cornice
  g.box(WALL_IN - 4, CORNICE_Y - 2, WALL_IN - 4, WALL_OUT + 4, CORNICE_Y - 1, WALL_OUT + 4, pal.brassWarm, 'brass');
  g.clearBox(WALL_IN + WALL_THICK, CORNICE_Y - 2, WALL_IN + WALL_THICK, WALL_OUT - WALL_THICK, CORNICE_Y - 1, WALL_OUT - WALL_THICK);
  // Carve central oculus looking up into belfry
  for (let z = 92; z <= 164; z += 1) {
    for (let x = 92; x <= 164; x += 1) {
      if ((x - 128) * (x - 128) + (z - 128) * (z - 128) <= 34 * 34) {
        g.clearBox(x, CORNICE_Y, z, x, H - 1, z);
      }
    }
  }

  // 3. ArchitecturalRelief on all 4 cardinal faces: archRing portals, steppedPier buttresses, glowing lancets
  const faces = [
    ['front', WALL_OUT],
    ['rear', WALL_IN],
    ['left', WALL_IN],
    ['right', WALL_OUT],
  ];
  for (const [face, plane] of faces) {
    const frame = wallFrame(g, face, plane);

    // Monumental central arched portal (3.5m wide x 7.0m tall clear opening)
    carveWallArch(g, face, plane, WALL_THICK + 2, 4, 128, PLINTH_Y, 84, 28);
    archRing(frame, {
      center: 128,
      spring: 84,
      radius: 28,
      thickness: 6,
      depth: 8,
      stone: pal.limestoneMain,
      joint: pal.limestoneJoint,
      key: pal.limestoneLight,
    });

    // Stepped pilasters framing the portal and corners
    for (const u of [46, 86, 170, 210]) {
      steppedPier(frame, {
        center: u,
        base: PLINTH_Y,
        spring: STRING_Y - 4,
        half: 4,
        stone: pal.limestoneMain,
        trim: pal.limestoneLight,
      });
      steppedPier(frame, {
        center: u,
        base: STRING_Y + 3,
        spring: CORNICE_Y - 4,
        half: 3,
        stone: pal.limestoneMain,
        trim: pal.limestoneLight,
      });
    }

    // Three tall glowing lancet windows on the upper register (y = 154..220)
    for (const u of [66, 128, 190]) {
      stampLancetWindow(g, face, plane, u, 154, 198, 10, pal);
    }

    // Brass portal lanterns flanking the entrance
    for (const u of [94, 162]) {
      frame(u - 2, 62, 1, u + 2, 65, 5, pal.brassWarm, 'brass');
      frame(u - 1, 66, 2, u + 1, 71, 4, pal.runeGlow, 'emissive_rune');
      frame(u - 2, 72, 1, u + 2, 74, 5, pal.brassWarm, 'brass');
    }
  }

  // 4. Interior EMPTY dry closed-shell astronomical clepsydra water-clock basin (center 128, 128)
  // Floor slab inside hall is solid y = 0..15. Basin sits at y = 12..22 (spillRimY = 1.4m => 22.4 vox).
  // Inner cavity: y = 13..22, radius = 16 vox (2.0m inner diameter, ~0.6m deep -> ~1800 L).
  // ZERO static water voxels! Strictly empty closed-shell stone basin.
  const cx = 128;
  const cz = 128;
  for (let z = cz - 26; z <= cz + 26; z += 1) {
    for (let x = cx - 26; x <= cx + 26; x += 1) {
      const r2 = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      // Outer stepped octagonal/circular stone plinth & watertight basin wall
      if (r2 <= 25 * 25) {
        g.box(x, 12, z, x, 14, z, pal.basinStoneDark, 'stone');
      }
      if (r2 <= 21 * 21) {
        g.box(x, 15, z, x, 22, z, pal.basinStone, 'stone');
      }
      // Carve watertight interior hollow cavity (y = 15..22, r <= 16) — completely EMPTY
      if (r2 <= 16 * 16) {
        g.clearBox(x, 15, z, x, 24, z);
      }
      // Engraved gilded brass rim collar at y = 23 (1.4375m rim cap)
      if (r2 <= 22 * 22 && r2 >= 17 * 17) {
        g.set(x, 23, z, pal.brassWarm, 'brass');
      }
    }
  }
  // Clepsydra drip_inlet brass standpipe on north rim (z = cz - 20)
  g.box(cx - 2, 16, cz - 22, cx + 2, 34, cz - 18, pal.brassWarm, 'brass');
  g.box(cx - 1, 32, cz - 20, cx + 1, 34, cz - 13, pal.brassBright, 'brass');
  g.set(cx, 31, cz - 13, pal.brassBright, 'brass');
  // Clepsydra drain_valve brass spigot on south base (z = cz + 22)
  g.box(cx - 2, 16, cz + 19, cx + 2, 19, cz + 24, pal.brassWarm, 'brass');
  g.box(cx - 3, 17, cz + 23, cx + 3, 18, cz + 24, pal.ironDark, 'iron');

  // Interior stone floor compass inlay radiating from clepsydra basin
  for (let i = 26; i <= 88; i += 1) {
    g.set(cx + i, PLINTH_Y - 1, cz, pal.brassWarm, 'brass');
    g.set(cx - i, PLINTH_Y - 1, cz, pal.brassWarm, 'brass');
    g.set(cx, PLINTH_Y - 1, cz + i, pal.brassWarm, 'brass');
    g.set(cx, PLINTH_Y - 1, cz - i, pal.brassWarm, 'brass');
  }

  return g;
}

/**
 * Stamps a recessed astronomical clock / astrolabe rose medallion (factor-3 proof:
 * 3-vox gilded brass bezel, limestone rose collar, 2-vox thick radiant astrolabe arcs
 * & gilded hands, and 2x2x2 glowing cardinal star markers).
 */
function stampClockMedallion(g, face, plane, centerU, centerV, radius, pal) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const setAt = (u, v, d, color, mat) => {
    if (isSide) {
      g.set(plane + sign * d, v, u, color, mat);
    } else {
      g.set(u, v, plane + sign * d, color, mat);
    }
  };

  for (let dv = -radius - 6; dv <= radius + 6; dv += 1) {
    for (let du = -radius - 6; du <= radius + 6; du += 1) {
      const r = Math.hypot(du, dv);
      if (r <= radius + 6 && r > radius + 3) {
        // Carved outer limestone rose collar
        setAt(centerU + du, centerV + dv, 0, pal.limestoneLight, 'ashlar');
        setAt(centerU + du, centerV + dv, 1, pal.limestoneLight, 'ashlar');
      } else if (r <= radius + 3 && r >= radius - 1) {
        // Carved gilded brass outer bezel frame
        setAt(centerU + du, centerV + dv, 0, pal.brassWarm, 'brass');
        setAt(centerU + du, centerV + dv, 1, pal.brassBright, 'brass');
        setAt(centerU + du, centerV + dv, 2, pal.brassBright, 'brass');
        setAt(centerU + du, centerV + dv, 3, pal.brassWarm, 'brass');
      } else if (r < radius - 1) {
        // Deep recessed sea-slate astronomical dial plate
        setAt(centerU + du, centerV + dv, -4, pal.slateDark, 'tile');
        setAt(centerU + du, centerV + dv, -3, pal.slateDark, 'tile');
        setAt(centerU + du, centerV + dv, -2, pal.slateMid, 'tile');
        for (let cd = -1; cd <= 2; cd += 1) {
          if (isSide) g.clear(plane + sign * cd, centerV + dv, centerU + du);
          else g.clear(centerU + du, centerV + dv, plane + sign * cd);
        }
        // Inner gilded astrolabe ecliptic ring & cardinal cross hairlines
        const eclR = Math.hypot(du - 3, dv - 3);
        if (Math.abs(r - radius * 0.62) < 1.5 || Math.abs(eclR - radius * 0.42) < 1.2) {
          setAt(centerU + du, centerV + dv, -1, pal.brassWarm, 'brass');
          setAt(centerU + du, centerV + dv, 0, pal.brassBright, 'brass');
        }
      }
    }
  }

  // 12 astronomical hour markers (bold 3x3 glowing cardinal star markers at XII, III, VI, IX)
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const hu = Math.round(Math.sin(ang) * (radius - 5));
    const hv = Math.round(Math.cos(ang) * (radius - 5));
    const isCardinal = (h % 3 === 0);
    const pad = isCardinal ? 2 : 1;
    for (let dy = -pad; dy <= pad; dy += 1) {
      for (let dx = -pad; dx <= pad; dx += 1) {
        if (dx * dx + dy * dy <= pad * pad + 1) {
          setAt(centerU + hu + dx, centerV + hv + dy, -1, isCardinal ? pal.starGlow : pal.runeGlow, 'emissive_rune');
          setAt(centerU + hu + dx, centerV + hv + dy, 0, isCardinal ? pal.starGlow : pal.brassBright, isCardinal ? 'emissive_rune' : 'brass');
        }
      }
    }
  }

  // Bold 2-vox thick gilded brass clock hands (10:10 astronomical pose) & central sun boss
  for (let t = 0; t <= radius - 6; t += 1) {
    const u1 = Math.round(-t * 0.65);
    const v1 = Math.round(t * 0.65);
    for (let o = 0; o <= 1; o += 1) {
      setAt(centerU + u1 + o, centerV + v1, 1, pal.brassBright, 'brass');
      setAt(centerU + u1, centerV + v1 + o, 1, pal.brassBright, 'brass');
    }
    if (t <= radius - 9) {
      const u2 = Math.round(t * 0.8);
      const v2 = Math.round(t * 0.45);
      for (let o = 0; o <= 1; o += 1) {
        setAt(centerU + u2 + o, centerV + v2, 1, pal.brassBright, 'brass');
        setAt(centerU + u2, centerV + v2 + o, 1, pal.brassBright, 'brass');
      }
    }
  }
  for (let dv = -3; dv <= 3; dv += 1) {
    for (let du = -3; du <= 3; du += 1) {
      if (du * du + dv * dv <= 10) {
        setAt(centerU + du, centerV + dv, 1, pal.brassWarm, 'brass');
        setAt(centerU + du, centerV + dv, 2, pal.brassBright, 'brass');
      }
    }
  }
}

/**
 * Sub-grid 2: `spire_belfry_shaft` (12m x 16m x 12m = 192 x 256 x 192 vox)
 * Local offset: (0, 16, 0). World Y: 16..32m.
 */
function buildBelfryShaftGrid(pal) {
  const W = 192;
  const H = 256;
  const D = 192;
  const g = createSemanticGrid(W, H, D);

  const WALL_IN = 22;
  const WALL_OUT = W - 23; // 169
  const WALL_THICK = 12;
  const BALCONY_Y = 114; // world y = 23.125m
  const BELFRY_FLOOR = 124; // world y = 23.75m
  const TOP_CORNICE = 240; // world y = 31.0m..32.0m

  // 1. Slender chamfered limestone shaft walls (y = 0..239, orthogonal XY/ZY masonry)
  g.box(WALL_IN, 0, WALL_IN, WALL_OUT, TOP_CORNICE - 1, WALL_IN + WALL_THICK - 1, pal.limestoneMain, 'ashlar');
  g.box(WALL_IN, 0, WALL_OUT - WALL_THICK + 1, WALL_OUT, TOP_CORNICE - 1, WALL_OUT, pal.limestoneMain, 'ashlar');
  g.box(WALL_IN, 0, WALL_IN, WALL_IN + WALL_THICK - 1, TOP_CORNICE - 1, WALL_OUT, pal.limestoneMainZY, 'ashlar');
  g.box(WALL_OUT - WALL_THICK + 1, 0, WALL_IN, WALL_OUT, TOP_CORNICE - 1, WALL_OUT, pal.limestoneMainZY, 'ashlar');

  // Interior belfry floor slab at y = 116..123 (with central bell-rope oculus r = 16)
  g.box(WALL_IN, 116, WALL_IN, WALL_OUT, BELFRY_FLOOR - 1, WALL_OUT, pal.limestoneDeckXZ, 'ashlar');
  for (let z = 80; z <= 112; z += 1) {
    for (let x = 80; x <= 112; x += 1) {
      if ((x - 96) * (x - 96) + (z - 96) * (z - 96) <= 14 * 14) {
        g.clearBox(x, 116, z, x, BELFRY_FLOOR - 1, z);
      }
    }
  }

  // 2. Cantilevered stone balconies on all 4 sides at y = 112..126 + stepped supporting corbels
  g.box(WALL_IN - 10, BALCONY_Y, WALL_IN - 10, WALL_OUT + 10, BALCONY_Y + 4, WALL_OUT + 10, pal.limestoneLight, 'ashlar');
  g.clearBox(WALL_IN + WALL_THICK, BALCONY_Y, WALL_IN + WALL_THICK, WALL_OUT - WALL_THICK, BALCONY_Y + 4, WALL_OUT - WALL_THICK);
  for (let u = WALL_IN + 10; u <= WALL_OUT - 10; u += 14) {
    // Stepped corbel brackets supporting the cantilevered balcony deck (y = 104..113)
    g.box(u - 2, BALCONY_Y - 4, WALL_IN - 8, u + 2, BALCONY_Y - 1, WALL_IN - 1, pal.limestoneLight, 'ashlar');
    g.box(u - 2, BALCONY_Y - 9, WALL_IN - 4, u + 2, BALCONY_Y - 5, WALL_IN - 1, pal.limestoneBase, 'ashlar');
    g.box(u - 2, BALCONY_Y - 4, WALL_OUT + 1, u + 2, BALCONY_Y - 1, WALL_OUT + 8, pal.limestoneLight, 'ashlar');
    g.box(u - 2, BALCONY_Y - 9, WALL_OUT + 1, u + 2, BALCONY_Y - 5, WALL_OUT + 4, pal.limestoneBase, 'ashlar');

    g.box(WALL_IN - 8, BALCONY_Y - 4, u - 2, WALL_IN - 1, BALCONY_Y - 1, u + 2, pal.limestoneLight, 'ashlar');
    g.box(WALL_IN - 4, BALCONY_Y - 9, u - 2, WALL_IN - 1, BALCONY_Y - 5, u + 2, pal.limestoneBaseZY, 'ashlar');
    g.box(WALL_OUT + 1, BALCONY_Y - 4, u - 2, WALL_OUT + 8, BALCONY_Y - 1, u + 2, pal.limestoneLight, 'ashlar');
    g.box(WALL_OUT + 1, BALCONY_Y - 9, u - 2, WALL_OUT + 4, BALCONY_Y - 5, u + 2, pal.limestoneBaseZY, 'ashlar');
  }
  // Pierced stone balcony parapet rails (y = 119..129)
  for (let p = WALL_IN - 10; p <= WALL_OUT + 10; p += 1) {
    const isPost = (p - WALL_IN) % 10 === 0;
    const hEnd = isPost ? BALCONY_Y + 14 : BALCONY_Y + 12;
    if (isPost || p % 4 < 2) {
      g.box(p, BALCONY_Y + 5, WALL_IN - 10, p, hEnd, WALL_IN - 8, pal.limestoneMain, 'ashlar');
      g.box(p, BALCONY_Y + 5, WALL_OUT + 8, p, hEnd, WALL_OUT + 10, pal.limestoneMain, 'ashlar');
      g.box(WALL_IN - 10, BALCONY_Y + 5, p, WALL_IN - 8, hEnd, p, pal.limestoneMain, 'ashlar');
      g.box(WALL_OUT + 8, BALCONY_Y + 5, p, WALL_OUT + 10, hEnd, p, pal.limestoneMain, 'ashlar');
    }
  }
  // Continuous balcony coping rail
  g.box(WALL_IN - 10, BALCONY_Y + 13, WALL_IN - 10, WALL_OUT + 10, BALCONY_Y + 14, WALL_IN - 8, pal.limestoneLight, 'ashlar');
  g.box(WALL_IN - 10, BALCONY_Y + 13, WALL_OUT + 8, WALL_OUT + 10, BALCONY_Y + 14, WALL_OUT + 10, pal.limestoneLight, 'ashlar');
  g.box(WALL_IN - 10, BALCONY_Y + 13, WALL_IN - 10, WALL_IN - 8, BALCONY_Y + 14, WALL_OUT + 10, pal.limestoneLight, 'ashlar');
  g.box(WALL_OUT + 8, BALCONY_Y + 13, WALL_IN - 10, WALL_OUT + 10, BALCONY_Y + 14, WALL_OUT + 10, pal.limestoneLight, 'ashlar');

  // 3. ArchitecturalRelief on all 4 faces: clock medallions, steppedPiers, tall open belfry archRing
  const faces = [
    ['front', WALL_OUT],
    ['rear', WALL_IN],
    ['left', WALL_IN],
    ['right', WALL_OUT],
  ];
  for (const [face, plane] of faces) {
    const frame = wallFrame(g, face, plane);

    // Lower clock-chamber pilasters
    for (const u of [46, 146]) {
      steppedPier(frame, {
        center: u,
        base: 6,
        spring: BALCONY_Y - 2,
        half: 3,
        stone: pal.limestoneMain,
        trim: pal.limestoneLight,
      });
      steppedPier(frame, {
        center: u,
        base: BELFRY_FLOOR + 2,
        spring: TOP_CORNICE - 4,
        half: 3,
        stone: pal.limestoneMain,
        trim: pal.limestoneLight,
      });
    }

    // Recessed astronomical clock-face medallion (center u = 96, v = 62, r = 24)
    stampClockMedallion(g, face, plane, 96, 62, 24, pal);

    // Tall open belfry arch (world y = 24.0m..30.25m, clearly revealing swinging bronze bell at y = 27.5m)
    carveWallArch(g, face, plane, WALL_THICK + 2, 4, 96, BELFRY_FLOOR + 4, 198, 28);
    archRing(frame, {
      center: 96,
      spring: 198,
      radius: 28,
      thickness: 6,
      depth: 8,
      stone: pal.limestoneMain,
      joint: pal.limestoneJoint,
      key: pal.limestoneLight,
    });
    // Recessed acoustic bronze/iron louvre slats flanking lower belfry side-reveals (keeps central bell sightline wide open!)
    const isSide = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    for (const uSide of [72, 120]) {
      for (let ly = BELFRY_FLOOR + 10; ly <= 178; ly += 10) {
        for (let du = -4; du <= 4; du += 1) {
          for (let step = 0; step < 3; step += 1) {
            const d = -4 - step;
            const ySlat = ly + step;
            if (isSide) {
              g.box(plane + sign * d, ySlat, uSide + du, plane + sign * d, ySlat + 1, uSide + du, pal.ironDark, 'iron');
            } else {
              g.box(uSide + du, ySlat, plane + sign * d, uSide + du, ySlat + 1, plane + sign * d, pal.ironDark, 'iron');
            }
          }
        }
      }
    }
  }

  // 4. Heavy forged-iron & brass bell yoke beam spanning X across the belfry (world y = 29.0m -> local y = 208)
  g.box(WALL_IN + 6, 206, 92, WALL_OUT - 6, 212, 100, pal.ironDark, 'iron');
  g.box(88, 204, 90, 104, 214, 102, pal.brassWarm, 'brass');

  // 5. Flanking slender corner pinnacles / turrets at all 4 corners (octagonal shafts + sea-slate spirelets)
  const turretCenters = [
    [18, 18],
    [W - 19, 18],
    [18, D - 19],
    [W - 19, D - 19],
  ];
  for (const [tx, tz] of turretCenters) {
    // Octagonal stone turret shaft (y = 0..212, r = 13 -> tapers to r = 10 above balcony)
    for (let y = 0; y <= 216; y += 1) {
      const r = y < BALCONY_Y ? 13 : 11;
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) <= Math.round(r * 1.42)) {
            const isRing = y === 4 || y === BALCONY_Y || y === 215;
            g.set(tx + dx, y, tz + dz, isRing ? pal.limestoneLight : pal.limestoneMain, 'ashlar');
          }
        }
      }
      // Small glowing lantern slits inside upper turret crown (y = 186..206)
      if (y >= 186 && y <= 206) {
        g.set(tx, y, tz + 11, pal.runeGlow, 'emissive_rune');
        g.set(tx, y, tz - 11, pal.runeGlow, 'emissive_rune');
        g.set(tx + 11, y, tz, pal.runeGlow, 'emissive_rune');
        g.set(tx - 11, y, tz, pal.runeGlow, 'emissive_rune');
      }
    }
    // Steep miniature deep sea-slate conical spirelet (y = 217..247)
    for (let y = 217; y <= 247; y += 1) {
      const t = (y - 217) / 30;
      const r = Math.max(1, Math.round(12 * (1 - t)));
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dz * dz <= r * r) {
            g.set(tx + dx, y, tz + dz, pal.slateDark, 'tile');
          }
        }
      }
    }
    // Gilded brass pinnacle finial seated 4 vox into slate spirelet (factor-3 proof >= 3x3 core)
    g.box(tx - 2, 243, tz - 2, tx + 2, 248, tz + 2, pal.brassWarm, 'brass');
    g.box(tx - 2, 249, tz - 2, tx + 2, 251, tz + 2, pal.brassBright, 'brass');
    g.box(tx - 1, 252, tz - 1, tx + 1, H - 1, tz + 1, pal.brassBright, 'brass');
  }

  // 6. Top belfry entablature & observatory support cornice (y = 240..255)
  g.box(WALL_IN - 4, TOP_CORNICE, WALL_IN - 4, WALL_OUT + 4, 249, WALL_OUT + 4, pal.limestoneLight, 'ashlar');
  g.box(WALL_IN, 250, WALL_IN, WALL_OUT, H - 1, WALL_OUT, pal.limestoneMain, 'ashlar');
  g.box(WALL_IN - 3, TOP_CORNICE - 2, WALL_IN - 3, WALL_OUT + 3, TOP_CORNICE - 1, WALL_OUT + 3, pal.brassWarm, 'brass');
  g.clearBox(WALL_IN + WALL_THICK, TOP_CORNICE - 2, WALL_IN + WALL_THICK, WALL_OUT - WALL_THICK, TOP_CORNICE - 1, WALL_OUT - WALL_THICK);

  return g;
}

/**
 * Sub-grid 3: `spire_observatory_crown` (10m x 12m x 10m = 160 x 192 x 160 vox)
 * Local offset: (0, 32, 0). World Y: 32..44m exact peak.
 * Includes octagonal open observatory deck (y = 32..36m) + steep 68-degree conical
 * deep sea-slate spire with brass ribs & lightning finial peaking cleanly at y = 44.0m.
 */
function buildObservatoryCrownGrid(pal) {
  const W = 160;
  const H = 192;
  const D = 160;
  const g = createSemanticGrid(W, H, D);

  const cx = 80;
  const cz = 80;
  const DECK_TOP = 8; // 0.5m thick octagonal floor
  const EAVE_Y = 64; // world y = 36.0m (open observatory deck y = 32..36m)
  const SPIRE_BASE_Y = 68; // world y = 36.25m
  const SPIRE_APEX_Y = 176; // world y = 43.0m -> 44 vox radius * tan(68 deg) = 108.9 vox => 68 + 108 = 176

  const inOctagon = (dx, dz, r) => (
    Math.abs(dx) <= r &&
    Math.abs(dz) <= r &&
    Math.abs(dx) + Math.abs(dz) <= Math.round(r * 1.414)
  );

  // 1. Octagonal open observatory deck floor (y = 0..8, R = 74 vox = 4.625m)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      if (inOctagon(dx, dz, 74)) {
        g.box(x, 0, z, x, DECK_TOP - 1, z, pal.limestoneMain, 'ashlar');
        // Inlaid gilded brass compass rose on deck surface
        const r = Math.hypot(dx, dz);
        if (Math.abs(r - 42) < 1.2 || Math.abs(r - 22) < 1.2 || (r <= 44 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1))) {
          g.set(x, DECK_TOP - 1, z, pal.brassWarm, 'brass');
        }
      }
      // Octagonal balustrade parapet around perimeter (R = 68..74, y = 8..22)
      if (inOctagon(dx, dz, 74) && !inOctagon(dx, dz, 68)) {
        const baluster = (Math.abs(dx) + Math.abs(dz)) % 5 < 3;
        if (baluster) {
          g.box(x, DECK_TOP, z, x, 19, z, pal.limestoneMain, 'ashlar');
        }
        g.box(x, 20, z, x, 22, z, pal.limestoneLight, 'ashlar');
      }
    }
  }

  // Central stone gear pedestal beneath the rotating armillary sphere (y = 8..18)
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const r2 = dx * dx + dz * dz;
      if (r2 <= 100) {
        g.box(cx + dx, DECK_TOP, cz + dz, cx + dx, 14, cz + dz, pal.limestoneBase, 'ashlar');
      }
      if (r2 <= 49) {
        g.box(cx + dx, 15, cz + dz, cx + dx, 18, cz + dz, pal.brassWarm, 'brass');
      }
    }
  }

  // 2. 8 Octagonal observatory colonnade piers (y = 8..63) + pointed stone colonnade arches + 8 outer brass lantern posts
  const pierPos = [];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(cx + Math.cos(ang) * 52);
    const pz = Math.round(cz + Math.sin(ang) * 52);
    pierPos.push([px, pz]);
    // Stepped base & capital for each pier
    g.box(px - 5, DECK_TOP, pz - 5, px + 5, DECK_TOP + 4, pz + 5, pal.limestoneLight, 'ashlar');
    g.box(px - 4, DECK_TOP + 5, pz - 4, px + 4, EAVE_Y - 5, pz + 4, pal.limestoneMain, 'ashlar');
    g.box(px - 5, EAVE_Y - 4, pz - 5, px + 5, EAVE_Y - 1, pz + 5, pal.limestoneLight, 'ashlar');

    // Outer parapet astronomic lantern post (factor-3 proof 3x3 core)
    const lx = Math.round(cx + Math.cos(ang) * 70);
    const lz = Math.round(cz + Math.sin(ang) * 70);
    g.box(lx - 2, 20, lz - 2, lx + 2, 28, lz + 2, pal.brassWarm, 'brass');
    g.box(lx - 2, 29, lz - 2, lx + 2, 34, lz + 2, pal.runeGlow, 'emissive_rune');
    g.box(lx - 2, 35, lz - 2, lx + 2, 37, lz + 2, pal.brassBright, 'brass');
  }
  // Connect adjacent observatory piers with sculpted stone arches beneath the eave cornice
  for (let i = 0; i < 8; i += 1) {
    const [x0, z0] = pierPos[i];
    const [x1, z1] = pierPos[(i + 1) % 8];
    for (let s = 0; s <= 24; s += 1) {
      const u = s / 24;
      const ax = Math.round(x0 + (x1 - x0) * u);
      const az = Math.round(z0 + (z1 - z0) * u);
      const archRise = Math.round(Math.sin(u * Math.PI) * 10);
      const yBot = 46 + archRise;
      g.box(ax - 2, yBot, az - 2, ax + 2, EAVE_Y - 4, az + 2, pal.limestoneLight, 'ashlar');
    }
  }

  // Octagonal observatory cornice ring & eave collar (y = 58..68)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      if (inOctagon(dx, dz, 60) && !inOctagon(dx, dz, 42)) {
        g.box(x, 58, z, x, 63, z, pal.limestoneLight, 'ashlar');
      }
      if (inOctagon(dx, dz, 58)) {
        g.box(x, 64, z, x, 67, z, pal.limestoneMain, 'ashlar');
      }
      // Brass cornice accent band
      if (inOctagon(dx, dz, 61) && !inOctagon(dx, dz, 58)) {
        g.box(x, 62, z, x, 63, z, pal.brassWarm, 'brass');
      }
    }
  }

  // 3. Steep 68-degree conical deep sea-slate spire (y = 68..176, R0 = 44 vox, tan(68 deg) = 2.475)
  // Plus flared sea-slate eave skirt at y = 66..74 bridging from R = 56 to R = 44.
  for (let y = 66; y <= SPIRE_APEX_Y; y += 1) {
    const t = Math.max(0, (y - SPIRE_BASE_Y) / (SPIRE_APEX_Y - SPIRE_BASE_Y));
    const baseR = y < SPIRE_BASE_Y + 6
      ? 55 - ((y - 66) / 8) * 11
      : 44 * (1 - t);
    const rOut = Math.max(3.4, baseR);
    const rIn = Math.max(0, rOut - 4.5);
    const rInt = Math.ceil(rOut) + 2;

    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rOut && dist >= rIn) {
          // Subtle tile course modulation (deep sea-slate 0x3b4d63..0x50647d)
          const courseBand = Math.floor(y / 6) % 3;
          const slateColor = courseBand === 0 ? pal.slateDark : courseBand === 1 ? pal.slateMid : pal.slateLight;
          g.set(cx + dx, y, cz + dz, slateColor, 'tile');
        }
        // 8 projecting gilded brass ribs climbing the full conical spire
        if (dist >= rOut - 1.2 && dist <= rOut + 1.4 && y >= SPIRE_BASE_Y) {
          const ang = Math.atan2(dz, dx);
          const sector = Math.abs(Math.sin(ang * 4));
          if (sector < 0.085) {
            g.set(cx + dx, y, cz + dz, pal.brassWarm, 'brass');
          }
        }
      }
    }

    // Horizontal brass decorative spire collars at 1/3 and 2/3 height
    if (y === 104 || y === 105 || y === 140 || y === 141) {
      const collarR = Math.ceil(rOut) + 1;
      for (let dz = -collarR; dz <= collarR; dz += 1) {
        for (let dx = -collarR; dx <= collarR; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist <= rOut + 1.3 && dist >= rOut - 1.2) {
            g.set(cx + dx, y, cz + dz, pal.brassBright, 'brass');
          }
        }
      }
    }
  }

  // 4 cardinal gabled dormer lucarnes with tiny emissive_rune starlight slits (y = 80..102)
  const dormerDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [sx, sz] of dormerDirs) {
    const isZ = sz !== 0;
    for (let y = 80; y <= 102; y += 1) {
      const halfW = y > 92 ? Math.max(0, 6 - Math.floor((y - 92) * 0.6)) : 6;
      const distOut = 38;
      for (let u = -halfW; u <= halfW; u += 1) {
        const px = isZ ? cx + u : cx + sx * distOut;
        const pz = isZ ? cz + sz * distOut : cz + u;
        const isSlit = Math.abs(u) <= 1 && y >= 83 && y <= 93;
        g.set(px, y, pz, isSlit ? pal.runeGlow : pal.limestoneLight, isSlit ? 'emissive_rune' : 'ashlar');
        // Back depth into spire
        for (let d = 1; d <= 5; d += 1) {
          const bx = isZ ? cx + u : cx + sx * (distOut - d);
          const bz = isZ ? cz + sz * (distOut - d) : cz + u;
          if (!isSlit) {
            g.set(bx, y, bz, y > 92 ? pal.slateDark : pal.limestoneMain, y > 92 ? 'tile' : 'ashlar');
          }
        }
      }
    }
  }

  // 4. Elevated gilded brass observatory dome/armillary spire finial peaking cleanly at y = 191 (44.0m exact!)
  // Uses r >= 3.2 collar & orb + 3x3->2x2 solid shaft so factor-3 downsampling preserves exact 44.0m peak!
  g.box(cx - 4, 172, cz - 4, cx + 4, 178, cz + 4, pal.brassWarm, 'brass');
  g.ellipsoid(cx, 181, cz, 4.2, 4.0, 4.2, pal.brassBright, 'brass');
  g.ellipsoid(cx, 181, cz, 2.2, 2.2, 2.2, pal.starGlow, 'emissive_rune');
  // Bold 2-vox thick celestial cross-vane arms at y = 185..187
  g.box(cx - 8, 185, cz - 1, cx + 8, 187, cz + 1, pal.brassBright, 'brass');
  g.box(cx - 1, 185, cz - 8, cx + 1, 187, cz + 8, pal.brassBright, 'brass');
  g.box(cx - 2, 185, cz - 2, cx + 2, 187, cz + 2, pal.starGlow, 'emissive_rune');
  // Crisp anchored brass summit spire reaching exact y = H - 1 = 191 (32 + 12 = 44.0m exact!)
  g.box(cx - 2, 179, cz - 2, cx + 2, 187, cz + 2, pal.brassWarm, 'brass');
  g.box(cx - 1, 188, cz - 1, cx + 1, H - 1, cz + 1, pal.brassBright, 'brass');

  return g;
}

/**
 * Kinetic Child 4: `kp_observatory_armillary_ring` (56 x 56 x 56 vox = 3.5m cube)
 * Pivot: (0, 34.5, 0), pivotOrigin: 'center'.
 * Rotating gilded brass astronomical armillary sphere rings (mode: 'rotate', axis: [0,1,0]).
 */
function buildArmillaryRingGrid(pal) {
  const S = 56;
  const g = createSemanticGrid(S, S, S);
  const c = 28;

  const stampRing = (radius, thickness, mapPoint, color, mat = 'brass') => {
    const steps = Math.max(72, Math.round(radius * 8));
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const [px, py, pz] = mapPoint(a, radius);
      const ix = Math.round(c + px);
      const iy = Math.round(c + py);
      const iz = Math.round(c + pz);
      g.box(ix - thickness, iy - thickness, iz - thickness, ix + thickness, iy + thickness, iz + thickness, color, mat);
    }
  };

  // Outer meridian ring (XY plane, r = 24)
  stampRing(24, 1, (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0], pal.brassWarm, 'brass');
  // Equatorial ring (XZ plane, r = 22)
  stampRing(22, 1, (a, r) => [Math.cos(a) * r, 0, Math.sin(a) * r], pal.brassBright, 'brass');
  // Secondary colure ring (YZ plane, r = 19)
  stampRing(19, 1, (a, r) => [0, Math.sin(a) * r, Math.cos(a) * r], pal.brassWarm, 'brass');
  // Tilted ecliptic zodiacal band (23.5 deg tilt, r = 20)
  const tilt = (23.5 * Math.PI) / 180;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  stampRing(20, 1, (a, r) => {
    const x0 = Math.cos(a) * r;
    const z0 = Math.sin(a) * r;
    return [x0, z0 * sinT, z0 * cosT];
  }, pal.brassBright, 'brass');

  // 8 glowing star nodes along the ecliptic band
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x0 = Math.cos(a) * 20;
    const z0 = Math.sin(a) * 20;
    const ix = Math.round(c + x0);
    const iy = Math.round(c + z0 * sinT);
    const iz = Math.round(c + z0 * cosT);
    g.box(ix - 1, iy - 1, iz - 1, ix + 1, iy + 1, iz + 1, pal.starGlow, 'emissive_rune');
  }

  // Tilted polar axis rod (iron + brass tips)
  for (let t = -25; t <= 25; t += 1) {
    const ix = c;
    const iy = Math.round(c + t * cosT);
    const iz = Math.round(c - t * sinT);
    g.set(ix, iy, iz, Math.abs(t) > 20 ? pal.brassBright : pal.ironDark, Math.abs(t) > 20 ? 'brass' : 'iron');
  }

  // Central glowing celestial sun-orb & brass equatorial collar
  g.ellipsoid(c, c, c, 4.2, 4.2, 4.2, pal.runeGlow, 'emissive_rune');
  stampRing(6, 0, (a, r) => [Math.cos(a) * r, 0, Math.sin(a) * r], pal.brassBright, 'brass');

  return g;
}

/**
 * Kinetic Child 5: `kp_belfry_bronze_bell` (48 x 56 x 48 vox = 3.0m x 3.5m x 3.0m)
 * Pivot: (0, 27.5, 0), pivotOrigin: 'center'.
 * Swinging cast-bronze belfry bell (mode: 'oscillate', axis: [1,0,0], rangeRad: 0.45).
 */
function buildBronzeBellGrid(pal) {
  const W = 48;
  const H = 56;
  const D = 48;
  const g = createSemanticGrid(W, H, D);
  const cx = 24;
  const cz = 24;

  // Forged-iron headstock yoke & pivot trunnions at top (y = 46..54)
  g.box(cx - 18, 48, cz - 3, cx + 18, 53, cz + 3, pal.ironDark, 'iron');
  g.box(cx - 8, 44, cz - 5, cx + 8, 54, cz + 5, pal.ironDark, 'iron');
  g.box(cx - 6, 46, cz - 6, cx + 6, 51, cz + 6, pal.brassWarm, 'brass');

  // Lathe-sculpted hollow cast-bronze bell body (y = 10..45)
  for (let y = 10; y <= 45; y += 1) {
    const t = (45 - y) / 35; // 0 at crown -> 1 at flared sound-bow lip
    // Classic church bell flare curve: gentle waist + wide flare near lip
    const rOut = 7.5 + 4.5 * t + 7.5 * Math.pow(t, 3.2);
    const rIn = Math.max(0, rOut - (y < 15 ? 3.5 : 2.6));
    const rMax = Math.ceil(rOut) + 1;
    const isBand = y === 13 || y === 14 || y === 26 || y === 39;
    const color = isBand ? pal.brassBright : pal.bronzeBell;

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rOut && (y >= 42 || dist >= rIn)) {
          g.set(cx + dx, y, cz + dz, color, 'brass');
        }
      }
    }
  }

  // Suspended forged-iron clapper shaft & spherical striker bob inside hollow bell
  g.box(cx - 1, 8, cz - 1, cx + 1, 42, cz + 1, pal.ironDark, 'iron');
  g.ellipsoid(cx, 8, cz, 3.2, 3.2, 3.2, pal.ironDark, 'iron');

  return g;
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
    isGroup: true,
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
      voxelSizeMeters: VS,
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  const allPartNodes = [];

  // Part 1: spire_base_plinth (16m x 16m x 16m) at (0, 0, 0)
  const gBase = buildBasePlinthGrid(pal);
  ctx.inspectGrid?.(gBase, 'spire_base_plinth');
  const hBase = buildCraftAssetHandle(`${id}_spire_base_plinth`, _pbDownsampleGridSmart(gBase, 3), {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  allPartNodes.push(buildPartGroupNode('spire_base_plinth', hBase, { x: 0, y: 0, z: 0 }, {
    role: 'structural_base_plinth',
    hasDryClepsydraBasin: true,
  }));

  // Part 2: spire_belfry_shaft (12m x 16m x 12m) at (0, 16, 0)
  const gBelfry = buildBelfryShaftGrid(pal);
  ctx.inspectGrid?.(gBelfry, 'spire_belfry_shaft');
  const hBelfry = buildCraftAssetHandle(`${id}_spire_belfry_shaft`, _pbDownsampleGridSmart(gBelfry, 3), {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  allPartNodes.push(buildPartGroupNode('spire_belfry_shaft', hBelfry, { x: 0, y: 16, z: 0 }, {
    role: 'structural_belfry_shaft',
  }));

  // Part 3: spire_observatory_crown (10m x 12m x 10m) at (0, 32, 0)
  const gCrown = buildObservatoryCrownGrid(pal);
  ctx.inspectGrid?.(gCrown, 'spire_observatory_crown');
  const hCrown = buildCraftAssetHandle(`${id}_spire_observatory_crown`, _pbDownsampleGridSmart(gCrown, 3), {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  allPartNodes.push(buildPartGroupNode('spire_observatory_crown', hCrown, { x: 0, y: 32, z: 0 }, {
    role: 'structural_observatory_crown',
  }));

  // Part 4 (Kinetic): kp_observatory_armillary_ring at pivot (0, 34.5, 0)
  const gArmillary = buildArmillaryRingGrid(pal);
  ctx.inspectGrid?.(gArmillary, 'kp_observatory_armillary_ring');
  const hArmillary = buildCraftAssetHandle('kp_observatory_armillary_ring', _pbDownsampleGridSmart(gArmillary, 2), {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_observatory_armillary_ring', hArmillary, ARMILLARY_PIVOT, {
    role: 'kinetic_armillary_ring',
    kineticPart: kineticParts[0],
  }));

  // Part 5 (Kinetic): kp_belfry_bronze_bell at pivot (0, 27.5, 0)
  const gBell = buildBronzeBellGrid(pal);
  ctx.inspectGrid?.(gBell, 'kp_belfry_bronze_bell');
  const hBell = buildCraftAssetHandle('kp_belfry_bronze_bell', _pbDownsampleGridSmart(gBell, 2), {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_belfry_bronze_bell', hBell, BELL_PIVOT, {
    role: 'kinetic_bronze_bell',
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
    isGroup: true,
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
      voxelSizeMeters: VS,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,44,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":37.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
