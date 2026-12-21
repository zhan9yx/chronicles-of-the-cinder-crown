/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l11_upper_valley_multi_arch.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L11
 * Upper Valley Multi-Arch Aqueduct and Cascade Bridge.
 *
 * Zone C / Tier 2, center (-432, 50, 880), envelope 288m x 16m x 24m, peak 74m.
 * Decomposed on the 4.0m structural bay grid into compact <=8m modular sub-parts at VS = 0.0625m
 * for fast (<1.5s) meshing while spanning the full 288m x 16m x 24m envelope.
 * Zero static water voxels; dry 3.0m x 2.0m masonry flume and gorge stilling basin.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l11_upper_valley_multi_arch';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
]);

// Tier 2 River Gorge Aqueduct and Guild Town Palette
const PAL = Object.freeze({
  ashlarBase: 0x9c8e78,
  ashlarMain: 0xa89a83,
  ashlarLight: 0xb5a68e,
  mortarJoint: 0x7c715e,
  stoneWet: 0x867a67,
  plasterMain: 0xd8ccb8,
  timberDark: 0x5c432e,
  tileTerra: 0xa84f38,
  tileRidge: 0xc26346,
  ironForged: 0x32373e,
  brassGauge: 0xb8924a,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -144.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 144.0, y: 24.0, z: 8.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L11',
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: -432.0, y: 50.0, z: 880.0 }),
  envelopeM: Object.freeze({ w: 288.0, d: 16.0, h: 24.0 }),
  peakElevationYM: 74.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-06', 'MC-05']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1', 'V4']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  nameEn: 'Upper Valley Multi-Arch Aqueduct and Cascade Bridge',
  nameZh: '上谷高跨引水渠与瀑布闸桥',
  category,
  zoneId: megacity.zoneId,
  tierId: megacity.tierId,
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 })]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 288.0, d: 16.0 }),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  materialProfile: Object.freeze({
    base: 'ashlar',
    baseHexRange: Object.freeze(['0x9c8e78', '0xb5a68e']),
    walls: 'plaster',
    wallsHexRange: Object.freeze(['0xd8ccb8', '0xe6dcc9']),
    trim: 'timber',
    roof: 'tile',
    roofHexRange: Object.freeze(['0xa84f38', '0xc26346']),
    hardware: Object.freeze(['forged_metal', 'iron', 'brass']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_upper_aqueduct_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 1728000,
    spillRimY: 22.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'nw_mountain_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -143.5, y: 21.0, z: 0.0 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 1.2,
      }),
      Object.freeze({
        id: 'flume_open_channel',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 22.0, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
      Object.freeze({
        id: 'west_foundry_branch',
        kind: 'outlet',
        localPos: Object.freeze({ x: -88.0, y: 20.2, z: -4.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.75,
      }),
      Object.freeze({
        id: 'east_terrace_conduit',
        kind: 'outlet',
        localPos: Object.freeze({ x: 143.5, y: 20.5, z: 0.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 1.1,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_upper_gorge_still_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 192000,
    spillRimY: 2.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'river_weir_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -136.0, y: 2.0, z: 7.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 1.2,
      }),
      Object.freeze({
        id: 'still_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -136.0, y: 2.5, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 3.0,
      }),
      Object.freeze({
        id: 'falls_spillway_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: -136.0, y: 1.5, z: -7.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 1.2,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_nw_valley_river_headworks',
    upstream: 'nw_mountain_watershed',
    gate: 'headworks_weir',
    allowedKinds: Object.freeze(['water']),
    targetContainerId: 'fc_upper_aqueduct_flume',
    localPos: Object.freeze({ x: -143.5, y: 21.0, z: 0.0 }),
    flowRateLps: 4200,
  }),
]);

export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const roomKit = {
  slots: [
    {
      id: 'plan',
      kind: 'plan',
      at: [0, 0, 0],
      yaw: 0,
      sizeM: [288, 24, 16],
      options: ['l11_aqueduct_plan'],
    },
    {
      id: 'door_west_headworks',
      kind: 'door',
      at: [-136, 12, 5],
      yaw: 0,
      sizeM: [2.0, 3.0, 0.8],
      options: ['door_ashlar_portal'],
    },
    {
      id: 'door_east_abutment',
      kind: 'door',
      at: [136, 12, 5],
      yaw: 0,
      sizeM: [2.0, 3.0, 0.8],
      options: ['door_ashlar_portal'],
    },
    {
      id: 'win_west_gauge',
      kind: 'window',
      at: [-136, 13.5, -5],
      yaw: 0,
      sizeM: [1.6, 1.8, 0.8],
      options: ['win_iron_grille'],
    },
    {
      id: 'win_east_gauge',
      kind: 'window',
      at: [136, 13.5, -5],
      yaw: 0,
      sizeM: [1.6, 1.8, 0.8],
      options: ['win_iron_grille'],
    },
  ],
  variants: [
    {
      id: 'l11_aqueduct_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'west_sluice_chamber',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'utility',
          x: -136,
          z: 0,
          hx: 6,
          hz: 5,
        },
        {
          roomId: 'cascade_inspection_gallery',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'corridor',
          x: 0,
          z: 0,
          hx: 130,
          hz: 3.5,
        },
        {
          roomId: 'east_conduit_vault',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'utility',
          x: 136,
          z: 0,
          hx: 6,
          hz: 5,
        },
      ],
      connectors: [
        {
          id: 'conn_west_gallery',
          kind: 'archway',
          from: 'west_sluice_chamber',
          to: 'cascade_inspection_gallery',
          points: [
            [-132, 12, 0],
            [-128, 12, 0],
          ],
        },
        {
          id: 'conn_east_gallery',
          kind: 'archway',
          from: 'cascade_inspection_gallery',
          to: 'east_conduit_vault',
          points: [
            [128, 12, 0],
            [132, 12, 0],
          ],
        },
      ],
      targets: [
        { id: 't_west_sluice', kind: 'inspect', at: [-136, 12, 0] },
        { id: 't_mid_gallery', kind: 'patrol', at: [0, 12, 0] },
        { id: 't_east_conduit', kind: 'inspect', at: [136, 12, 0] },
      ],
      parts: [
        { id: 'door_west_headworks', roomId: 'west_sluice_chamber' },
        { id: 'door_east_abutment', roomId: 'east_conduit_vault' },
        { id: 'win_west_gauge', roomId: 'west_sluice_chamber' },
        { id: 'win_east_gauge', roomId: 'east_conduit_vault' },
      ],
    },
    {
      id: 'door_ashlar_portal',
      kind: 'door',
      frame: 'ashlar_arch',
      sizeM: [1.8, 2.8, 0.6],
    },
    {
      id: 'win_iron_grille',
      kind: 'window',
      frame: 'ashlar_lancet',
      sizeM: [1.4, 1.6, 0.6],
      infill: 'bars',
      material: 'iron',
    },
  ],
};

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'west_headworks_door_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 12.0, z: 7.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 12.0, z: 5.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 12.0, z: 3.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'east_abutment_door_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 136.0, y: 12.0, z: 7.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 136.0, y: 12.0, z: 5.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 136.0, y: 12.0, z: 3.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'west_sluice_control_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -134.5, y: 12.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 13.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -134.5, y: 12.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'flume_open_channel_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.0, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 22.0, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.0, z: 2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'still_basin_water_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 0.0, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 2.5, z: 2.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -136.0, y: 0.0, z: 4.5 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_headworks_door',
      kind: 'door',
      socket: 'west_headworks_door_sock',
      at: Object.freeze([-136.0, 12.0, 5.0]),
    }),
    Object.freeze({
      id: 'east_abutment_door',
      kind: 'door',
      socket: 'east_abutment_door_sock',
      at: Object.freeze([136.0, 12.0, 5.0]),
    }),
    Object.freeze({
      id: 'headworks_weir_control',
      kind: 'control',
      socket: 'west_sluice_control_sock',
      at: Object.freeze([-136.0, 12.0, 0.0]),
    }),
    Object.freeze({
      id: 'flume_water_access',
      kind: 'water',
      socket: 'flume_open_channel_sock',
      at: Object.freeze([0.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'still_basin_water',
      kind: 'water',
      socket: 'still_basin_water_sock',
      at: Object.freeze([-136.0, 2.5, 0.0]),
    }),
  ]),
});

function makePainters() {
  return {
    ashlarBase: paint('ashlar', PAL.ashlarBase),
    ashlarMain: paint('ashlar', PAL.ashlarMain),
    ashlarLight: paint('ashlar', PAL.ashlarLight),
    stoneWet: paint('ashlar', PAL.stoneWet),
    plasterMain: paint('plaster', PAL.plasterMain),
    timberDark: paint('timber', PAL.timberDark),
    tileTerra: paint('tile', PAL.tileTerra),
    tileRidge: paint('tile', PAL.tileRidge),
    ironForged: paint('metal', PAL.ironForged),
    brassGauge: paint('metal', PAL.brassGauge),
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];
  for (const buf of srcBuffers) {
    const mutate = mirrorX || mirrorZ;
    const positions = mutate ? new Float32Array(buf.positions) : buf.positions;
    const normals = mutate ? new Float32Array(buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;
    if (mutate) {
      for (let i = 0; i < positions.length; i += 3) {
        if (mirrorX) {
          positions[i] = -positions[i];
          normals[i] = -normals[i];
        }
        if (mirrorZ) {
          positions[i + 2] = -positions[i + 2];
          normals[i + 2] = -normals[i + 2];
        }
      }
      if (flipWinding) {
        if (indices && indices.length) for (let i = 0; i < indices.length; i += 3) {
          const tmp = indices[i + 1];
          indices[i + 1] = indices[i + 2];
          indices[i + 2] = tmp;
        }
      }
    }
    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: colors, itemSize: 3, count: buf.vertexCount },
        },
        index: indices ? { array: indices, count: indices.length } : null,
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }
  const sb = srcHandle.bounds;
  const partBounds = {
    min: {
      x: mirrorX ? -sb.max.x : sb.min.x,
      y: sb.min.y,
      z: mirrorZ ? -sb.max.z : sb.min.z,
    },
    max: {
      x: mirrorX ? -sb.min.x : sb.max.x,
      y: sb.max.y,
      z: mirrorZ ? -sb.min.z : sb.max.z,
    },
  };
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: partBounds,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };
  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: partBounds,
    stats: srcHandle.stats,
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

/**
 * Compact 8m lower arch half-depth bay (8m W x 12m H x 4m D = 128 x 192 x 64).
 * Mirrored in Z to form full 8m depth across the 288m viaduct.
 */
function buildLowerArchBay(P, options) {
  const g = new VoxelCraftGrid(128, 192, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Flanking piers at x = 0..17 and x = 110..127, z = 0..54
  g.box(0, 0, 0, 17, 24, 56, P.stoneWet, 'stone');
  g.box(110, 0, 0, 127, 24, 56, P.stoneWet, 'stone');
  g.box(0, 25, 0, 17, 185, 52, P.ashlarBase, 'ashlar');
  g.box(110, 25, 0, 127, 185, 52, P.ashlarBase, 'ashlar');

  // Semicircular gorge arch: span x = 18..109, springY = 104, radius = 46
  const cx = 64;
  const springY = 104;
  const r = 46;
  const r2 = r * r;
  for (let x = 18; x <= 109; x += 1) {
    const dx = x - cx;
    const ay = springY + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= 185) g.box(x, ay, 0, x, 185, 52, P.ashlarMain, 'ashlar');
  }

  // ArchitecturalRelief on outer (+Z) facade (plane = 52 leaves 11 vox margin < 64)
  const frontStamp = wallFrame(g, 'front', 52);
  steppedPier(frontStamp, { center: 10, base: 18, spring: 104, half: 6, stone: PAL.ashlarBase, trim: PAL.ashlarLight });
  steppedPier(frontStamp, { center: 118, base: 18, spring: 104, half: 6, stone: PAL.ashlarBase, trim: PAL.ashlarLight });
  archRing(frontStamp, {
    center: 64,
    spring: 104,
    radius: 44,
    thickness: 6,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });

  // Cascade bridge cornice slab y = 186..191
  g.box(0, 186, 0, 127, 191, 61, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_lower_arch_bay`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact 8m upper relieving-arch & dry masonry flume half-depth bay (8m W x 12m H x 4m D = 128 x 192 x 64).
 * When mirrored in Z around z = 0, inner channel z = 0..23 forms a 3.0m clear dry flume (48 vox), depth 2.0m (32 vox).
 */
function buildUpperFlumeBay(P, options) {
  const g = new VoxelCraftGrid(128, 192, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Walkway parapet at y = 0..16, z = 54..61
  g.box(0, 0, 54, 127, 16, 61, P.ashlarLight, 'ashlar');

  // Upper arcade piers & semicircular relieving arch (y = 0..127)
  g.box(0, 0, 0, 14, 127, 48, P.ashlarMain, 'ashlar');
  g.box(113, 0, 0, 127, 127, 48, P.ashlarMain, 'ashlar');
  const cx = 64;
  const r = 48;
  const r2 = r * r;
  for (let x = 15; x <= 112; x += 1) {
    const dx = x - cx;
    const ay = 64 + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= 127) g.box(x, ay, 0, x, 127, 48, P.ashlarMain, 'ashlar');
  }

  const frontStamp = wallFrame(g, 'front', 48);
  archRing(frontStamp, {
    center: 64,
    spring: 64,
    radius: 44,
    thickness: 5,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });

  // Dry flume bed (y = 128..134, world 20.0m) + outer flume wall (z = 24..39, y = 135..166 => 2.0m deep)
  // Clear dry interior at z = 0..23 (1.5m half-width -> 3.0m full clear channel). Zero water voxels.
  g.box(0, 128, 0, 127, 134, 52, P.ashlarBase, 'ashlar');
  g.box(0, 135, 24, 127, 166, 39, P.ashlarMain, 'ashlar');
  g.box(0, 167, 22, 127, 171, 44, P.ashlarLight, 'ashlar');

  // Forged iron railings & brass water-level gauge post up to y = 191 (world 24.0m)
  for (let x = 16; x < 128; x += 32) {
    g.box(x, 172, 41, x + 2, 190, 43, P.ironForged, 'iron');
  }
  g.box(0, 188, 41, 127, 191, 43, P.ironForged, 'iron');
  g.box(62, 138, 22, 65, 164, 23, P.brassGauge, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_upper_flume_bay`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Headworks Stilling Basin & Abutment Wing (8m W x 4m H x 8m D = 128 x 64 x 128).
 * Mirrored in Z to cover full 16m depth (-8..+8m) at west headworks (-140..-132) and east abutment.
 */
function buildHeadworksBasinHalf(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dry gorge stilling basin apron (y = 0..40 => spillRimY 2.5m), zero static water voxels
  g.box(0, 0, 0, 127, 8, 127, P.stoneWet, 'stone');
  g.box(0, 9, 108, 127, 40, 127, P.ashlarBase, 'ashlar');
  g.box(0, 9, 0, 20, 40, 107, P.ashlarBase, 'ashlar');
  // River weir intake notch on +Z wall
  g.clearBox(48, 22, 108, 96, 40, 127);
  // Corner ashlar cap bollards
  g.box(4, 41, 110, 18, 56, 124, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_headworks_basin_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Abutment Valve Pavilion Roof Cap (8m W x 4m H x 6m D = 128 x 64 x 96), placed at y = 20m.
 */
function buildValvePavilionCap(P, options) {
  const g = new VoxelCraftGrid(128, 64, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(8, 0, 40, 120, 32, 88, P.plasterMain, 'plaster');
  g.clearBox(20, 0, 50, 108, 26, 78);
  g.box(4, 30, 36, 124, 34, 92, P.timberDark, 'timber');
  for (let s = 0; s < 14; s += 1) {
    const y = 35 + s * 2;
    g.box(8 + s * 2, y, 40 + s, 120 - s * 2, Math.min(63, y + 1), 88 - s, P.tileTerra, 'tile');
  }
  g.box(36, 60, 58, 92, 63, 66, P.tileRidge, 'tile');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_valve_pavilion_cap`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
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
    const [ox, oy, oz] = part.localOffset;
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

export function buildVisual(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  // Build 4 compact modular templates once, then instance across the full 288m x 16m x 24m envelope
  const lowerHalf = buildLowerArchBay(P, options);
  const lowerHalfNegZ = cloneHandle(lowerHalf, `${id}_lower_arch_negz`, false, true);
  const upperHalf = buildUpperFlumeBay(P, options);
  const upperHalfNegZ = cloneHandle(upperHalf, `${id}_upper_flume_negz`, false, true);
  const basinHalf = buildHeadworksBasinHalf(P, options);
  const valveCap = buildValvePavilionCap(P, options);

  const specs = [
    // West headworks dry stilling basin spanning x = -144..-136, z = -8..+8
    { name: 'west_still_basin_posz', localOffset: [-140, 0, 4], handle: basinHalf },
    { name: 'west_still_basin_negz', localOffset: [-140, 0, -4], handle: cloneHandle(basinHalf, `${id}_west_basin_negz`, false, true) },
    // East abutment apron spanning x = +136..+144, z = -8..+8
    { name: 'east_abutment_posz', localOffset: [140, 0, 4], handle: cloneHandle(basinHalf, `${id}_east_basin_posz`, true, false) },
    { name: 'east_abutment_negz', localOffset: [140, 0, -4], handle: cloneHandle(basinHalf, `${id}_east_basin_negz`, true, true) },
    // West and East valve pavilion terracotta roof caps at y = 20m
    { name: 'west_valve_cap_posz', localOffset: [-140, 20, 3], handle: valveCap },
    { name: 'east_valve_cap_posz', localOffset: [140, 20, 3], handle: cloneHandle(valveCap, `${id}_east_valve_cap`, true, false) },
  ];

  // 36 x 8m bays spanning x = -144 to +144 (centers at -140, -132, ..., +140)
  for (let i = 0; i < 36; i += 1) {
    const cx = -140 + i * 8;
    specs.push({
      name: `lower_bay_${i}_posz`,
      localOffset: [cx, 0, 2],
      handle: i === 0 ? lowerHalf : cloneHandle(lowerHalf, `${id}_low_p_${i}`, false, false),
    });
    specs.push({
      name: `lower_bay_${i}_negz`,
      localOffset: [cx, 0, -2],
      handle: i === 0 ? lowerHalfNegZ : cloneHandle(lowerHalfNegZ, `${id}_low_n_${i}`, false, false),
    });
    specs.push({
      name: `upper_bay_${i}_posz`,
      localOffset: [cx, 12, 2],
      handle: i === 0 ? upperHalf : cloneHandle(upperHalf, `${id}_up_p_${i}`, false, false),
    });
    specs.push({
      name: `upper_bay_${i}_negz`,
      localOffset: [cx, 12, -2],
      handle: i === 0 ? upperHalfNegZ : cloneHandle(upperHalfNegZ, `${id}_up_n_${i}`, false, false),
    });
  }

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: { x: s.localOffset[0], y: s.localOffset[1], z: s.localOffset[2] },
    localOffset: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  const interiorMeta = {
    variantKey: layout?.variantKey ?? null,
    floors: buildingMeta.floors,
    interiorDepth: megacity.interiorDepth,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: id,
      landmarkId: megacity.landmarkId,
      voxelSizeMeters: VS,
      buildingMeta,
      megacity,
      interiorMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: id,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    megacity,
    roomKit,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    interiorMeta,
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

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  hydroRotors,
  kineticParts,
  interactionSockets,
  atomicSpec,
  megacity,
  buildVisual,
  build,
});
