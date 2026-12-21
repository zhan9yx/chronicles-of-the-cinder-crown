/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l14_southeast_hillside_aqueduct_east.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L14
 * Southeast Hillside Aqueduct and East Cove Arch Bridge.
 *
 * Zone D / Tier 2, center (624, 40, 624), envelope 160m x 32m x 22m, peak 62m.
 * 20 modular 8m bays along X combining MC-06 double-tier hillside aqueduct flume (north track)
 * and MC-05 East Cove arched carriageway bridge + dry plunge catch basin (south track).
 * Zero static water voxels anywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l14_southeast_hillside_aqueduct_east';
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

// Tier 2 Southeast Hillside Aqueduct and Cove Bridge Palette
const PAL = Object.freeze({
  ashlarBase: 0x9c8e78,
  ashlarMain: 0xa99a83,
  ashlarLight: 0xb5a68e,
  mortarJoint: 0x7b705e,
  stoneCove: 0x857a69,
  plasterWall: 0xd8ccb8,
  timberBeam: 0x674c35,
  tileTerra: 0xa84f38,
  tileRidge: 0xc26346,
  ironForged: 0x31363d,
  brassValve: 0xbc954c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -80.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 80.0, y: 22.0, z: 16.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L14',
  zoneId: 'Zone D',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: 624.0, y: 40.0, z: 624.0 }),
  envelopeM: Object.freeze({ w: 160.0, d: 32.0, h: 22.0 }),
  peakElevationYM: 62.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-06', 'MC-05']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1', 'V4']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  nameEn: 'Southeast Hillside Aqueduct and East Cove Arch Bridge',
  nameZh: '东南山崖引水渠与东湾石拱桥',
  category,
  zoneId: megacity.zoneId,
  tierId: megacity.tierId,
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 })]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 160.0, d: 32.0 }),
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
    id: 'fc_se_aqueduct_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 960000,
    spillRimY: 20.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'acropolis_spillway_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -79.5, y: 19.2, z: 12.0 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 1.1,
      }),
      Object.freeze({
        id: 'flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 20.0, z: 12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
      Object.freeze({
        id: 'customs_branch_valve',
        kind: 'outlet',
        localPos: Object.freeze({ x: -40.0, y: 18.4, z: 7.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.6,
      }),
      Object.freeze({
        id: 'cove_waterfall_lip',
        kind: 'outlet',
        localPos: Object.freeze({ x: 74.0, y: 18.2, z: 6.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 1.1,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_se_cove_catch_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 160000,
    spillRimY: 2.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'falls_plunge_in',
        kind: 'open_top',
        localPos: Object.freeze({ x: 72.0, y: 2.5, z: -10.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 3.0,
      }),
      Object.freeze({
        id: 'east_sea_outflow',
        kind: 'outlet',
        localPos: Object.freeze({ x: 79.5, y: 1.2, z: -10.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 1.2,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_se_aqueduct_acropolis_drop',
    upstream: 'fc_acropolis_high_reservoir',
    gate: 'east_cliff_sluice',
    allowedKinds: Object.freeze(['water']),
    targetContainerId: 'fc_se_aqueduct_flume',
    localPos: Object.freeze({ x: -79.5, y: 19.2, z: 12.0 }),
    flowRateLps: 2800,
  }),
]);

export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_valve_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -72.0, y: 12.0, z: 14.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -72.0, y: 12.0, z: 13.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -72.0, y: 12.0, z: 14.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_acropolis_sluice_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -70.6, y: 12.0, z: 8.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -72.0, y: 12.0, z: 8.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -70.2, y: 12.0, z: 8.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_customs_branch_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -40.0, y: 18.0, z: 5.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -40.0, y: 18.4, z: 7.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -40.0, y: 18.0, z: 5.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_aqueduct_flume_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 18.0, z: 10.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.0, z: 12.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 18.0, z: 9.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_cove_catch_basin_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 69.0, y: 0.0, z: -10.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 72.0, y: 2.5, z: -10.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 68.5, y: 0.0, z: -10.0 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_valve_door', kind: 'door', socket: 'sock_west_valve_door', at: Object.freeze([-72.0, 12.0, 13.0]) }),
    Object.freeze({ id: 'acropolis_sluice_control', kind: 'control', socket: 'sock_acropolis_sluice_control', at: Object.freeze([-72.0, 12.0, 8.0]) }),
    Object.freeze({ id: 'customs_branch_valve', kind: 'control', socket: 'sock_customs_branch_valve', at: Object.freeze([-40.0, 18.4, 7.0]) }),
    Object.freeze({ id: 'aqueduct_flume_water', kind: 'water', socket: 'sock_aqueduct_flume_water', at: Object.freeze([0.0, 20.0, 12.0]) }),
    Object.freeze({ id: 'cove_catch_basin_water', kind: 'water', socket: 'sock_cove_catch_basin_water', at: Object.freeze([72.0, 2.5, -10.0]) }),
  ]),
});

export const roomKit = {
  slots: [
    {
      id: 'plan',
      kind: 'plan',
      at: [0, 0, 0],
      yaw: 0,
      sizeM: [160, 22, 32],
      options: ['l14_se_aqueduct_plan'],
    },
    {
      id: 'door_west_valve',
      kind: 'door',
      at: [-72, 12, 13],
      yaw: 0,
      sizeM: [2.0, 2.8, 0.8],
      options: ['door_sluice_house'],
    },
    {
      id: 'win_west_valve',
      kind: 'window',
      at: [-72, 13.5, 3],
      yaw: 0,
      sizeM: [1.6, 1.6, 0.8],
      options: ['win_sluice_grille'],
    },
  ],
  variants: [
    {
      id: 'l14_se_aqueduct_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'west_acropolis_valve_room',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'utility',
          x: -72,
          z: 8,
          hx: 6,
          hz: 5,
        },
        {
          roomId: 'aqueduct_service_walk',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'corridor',
          x: 0,
          z: 8,
          hx: 66,
          hz: 3.5,
        },
        {
          roomId: 'east_cove_spillway_deck',
          floorId: 1,
          floorY: 12,
          ceiling: 4.5,
          kind: 'overlook',
          x: 72,
          z: 8,
          hx: 6,
          hz: 5,
        },
      ],
      connectors: [
        {
          id: 'conn_valve_walk',
          kind: 'archway',
          from: 'west_acropolis_valve_room',
          to: 'aqueduct_service_walk',
          points: [
            [-68, 12, 8],
            [-64, 12, 8],
          ],
        },
        {
          id: 'conn_walk_spillway',
          kind: 'archway',
          from: 'aqueduct_service_walk',
          to: 'east_cove_spillway_deck',
          points: [
            [64, 12, 8],
            [68, 12, 8],
          ],
        },
      ],
      targets: [
        { id: 't_valve_room', kind: 'inspect', at: [-72, 12, 8] },
        { id: 't_service_walk', kind: 'patrol', at: [0, 12, 8] },
        { id: 't_cove_spillway', kind: 'overlook', at: [72, 12, 8] },
      ],
      parts: [
        { id: 'door_west_valve', roomId: 'west_acropolis_valve_room' },
        { id: 'win_west_valve', roomId: 'west_acropolis_valve_room' },
      ],
    },
    {
      id: 'door_sluice_house',
      kind: 'door',
      frame: 'ashlar_arch',
      sizeM: [1.8, 2.6, 0.6],
    },
    {
      id: 'win_sluice_grille',
      kind: 'window',
      frame: 'ashlar_lancet',
      sizeM: [1.4, 1.4, 0.6],
      infill: 'bars',
      material: 'iron',
    },
  ],
};

function makePainters() {
  return {
    ashlarBase: paint('ashlar', PAL.ashlarBase),
    ashlarMain: paint('ashlar', PAL.ashlarMain),
    ashlarLight: paint('ashlar', PAL.ashlarLight),
    stoneCove: paint('ashlar', PAL.stoneCove),
    plasterWall: paint('plaster', PAL.plasterWall),
    timberBeam: paint('timber', PAL.timberBeam),
    tileTerra: paint('tile', PAL.tileTerra),
    tileRidge: paint('tile', PAL.tileRidge),
    ironForged: paint('metal', PAL.ironForged),
    brassValve: paint('metal', PAL.brassValve),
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
 * Compact 8m Lower Hillside Aqueduct Half-Depth Bay (8m W x 12m H x 4m D = 128 x 192 x 64).
 */
function buildAqueductLowerHalf(P, options) {
  const g = new VoxelCraftGrid(128, 192, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 17, 24, 63, P.stoneCove, 'stone');
  g.box(110, 0, 0, 127, 24, 63, P.stoneCove, 'stone');
  g.box(0, 25, 0, 17, 185, 52, P.ashlarBase, 'ashlar');
  g.box(110, 25, 0, 127, 185, 52, P.ashlarBase, 'ashlar');

  const cx = 64;
  const springY = 104;
  const r = 46;
  const r2 = r * r;
  for (let x = 18; x <= 109; x += 1) {
    const dx = x - cx;
    const ay = springY + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= 185) g.box(x, ay, 0, x, 185, 52, P.ashlarMain, 'ashlar');
  }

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

  // Service walkway deck slab reaching full Z edge (z = 63)
  g.box(0, 186, 0, 127, 191, 63, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_aqueduct_lower_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact 8m Upper Aqueduct & Dry 3.0m x 2.0m Flume Half-Depth Bay (8m W x 10m H x 4m D = 128 x 160 x 64).
 */
function buildAqueductUpperHalf(P, options) {
  const g = new VoxelCraftGrid(128, 160, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 56, 127, 16, 63, P.ashlarLight, 'ashlar');
  g.box(0, 0, 0, 14, 95, 48, P.ashlarMain, 'ashlar');
  g.box(113, 0, 0, 127, 95, 48, P.ashlarMain, 'ashlar');
  const cx = 64;
  const r = 48;
  const r2 = r * r;
  for (let x = 15; x <= 112; x += 1) {
    const dx = x - cx;
    const ay = 44 + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= 95) g.box(x, ay, 0, x, 95, 48, P.ashlarMain, 'ashlar');
  }

  const frontStamp = wallFrame(g, 'front', 48);
  archRing(frontStamp, {
    center: 64,
    spring: 44,
    radius: 44,
    thickness: 5,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });

  // Dry 3.0m x 2.0m masonry flume (z = 0..23 open dry channel, wall z = 24..39, y = 96..134 => world 18..20m)
  g.box(0, 96, 0, 127, 102, 52, P.ashlarBase, 'ashlar');
  g.box(0, 103, 24, 127, 134, 39, P.ashlarMain, 'ashlar');
  g.box(0, 135, 22, 127, 139, 44, P.ashlarLight, 'ashlar');
  for (let x = 16; x < 128; x += 32) {
    g.box(x, 140, 41, x + 2, 158, 43, P.ironForged, 'iron');
  }
  g.box(0, 156, 41, 127, 159, 43, P.ironForged, 'iron');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_aqueduct_upper_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact 8m South Track MC-05 East Cove Arch Bridge Half-Depth Bay (8m W x 12m H x 6m D = 128 x 192 x 96).
 */
function buildCoveBridgeHalf(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 16, 26, 95, P.stoneCove, 'stone');
  g.box(111, 0, 0, 127, 26, 95, P.stoneCove, 'stone');
  g.box(0, 27, 0, 16, 152, 95, P.ashlarBase, 'ashlar');
  g.box(111, 27, 0, 127, 152, 95, P.ashlarBase, 'ashlar');

  const cx = 64;
  const springY = 82;
  const r = 46;
  const r2 = r * r;
  for (let x = 17; x <= 110; x += 1) {
    const dx = x - cx;
    const ay = springY + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= 152) g.box(x, ay, 0, x, 152, 95, P.ashlarMain, 'ashlar');
  }

  // Carriageway deck & outer stone parapet with brass bridge lantern
  g.box(0, 153, 0, 127, 158, 95, P.ashlarLight, 'ashlar');
  g.box(0, 159, 84, 127, 176, 95, P.ashlarMain, 'ashlar');
  g.box(62, 177, 88, 66, 187, 92, P.ironForged, 'iron');
  g.box(61, 187, 87, 67, 191, 93, P.brassValve, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_cove_bridge_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact East Cove Dry Plunge Catch Basin Quadrant (8m W x 4m H x 6m D = 128 x 64 x 96).
 */
function buildCatchBasinHalf(P, options) {
  const g = new VoxelCraftGrid(128, 64, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dry plunge basin apron (rim y = 40 => spillRimY = 2.5m, zero static water voxels)
  g.box(0, 0, 0, 127, 8, 95, P.stoneCove, 'stone');
  g.box(0, 9, 76, 127, 40, 95, P.ashlarBase, 'ashlar');
  g.box(108, 9, 0, 127, 40, 75, P.ashlarBase, 'ashlar');
  // East sea outflow culvert notch
  g.clearBox(108, 12, 0, 127, 34, 28);
  g.box(108, 41, 78, 124, 56, 92, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_catch_basin_half`, g, {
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

  // Build 4 compact templates once (<1s total) and tile across exact 160m x 32m x 22m envelope
  const aqLowPos = buildAqueductLowerHalf(P, options);
  const aqLowNeg = cloneHandle(aqLowPos, `${id}_aq_low_neg`, false, true);
  const aqUpPos = buildAqueductUpperHalf(P, options);
  const aqUpNeg = cloneHandle(aqUpPos, `${id}_aq_up_neg`, false, true);
  const brPos = buildCoveBridgeHalf(P, options);
  const brNeg = cloneHandle(brPos, `${id}_br_neg`, false, true);
  const basinPos = buildCatchBasinHalf(P, options);
  const basinNeg = cloneHandle(basinPos, `${id}_basin_neg`, false, true);

  const specs = [];
  // 20 x 8m bays along X: centers at -76, -68, ..., +76 (covers exact X: -80..+80)
  for (let i = 0; i < 20; i += 1) {
    const cx = -76 + i * 8;
    // North Track (centered at z = +12, mirrored z = +14 and z = +10 -> covers Z: +8..+16)
    specs.push({
      name: `aq_low_p_${i}`,
      localOffset: [cx, 0, 14],
      handle: i === 0 ? aqLowPos : cloneHandle(aqLowPos, `${id}_aqlp_${i}`, false, false),
    });
    specs.push({
      name: `aq_low_n_${i}`,
      localOffset: [cx, 0, 10],
      handle: i === 0 ? aqLowNeg : cloneHandle(aqLowNeg, `${id}_aqln_${i}`, false, false),
    });
    specs.push({
      name: `aq_up_p_${i}`,
      localOffset: [cx, 12, 14],
      handle: i === 0 ? aqUpPos : cloneHandle(aqUpPos, `${id}_aqup_${i}`, false, false),
    });
    specs.push({
      name: `aq_up_n_${i}`,
      localOffset: [cx, 12, 10],
      handle: i === 0 ? aqUpNeg : cloneHandle(aqUpNeg, `${id}_aqun_${i}`, false, false),
    });

    // South Track (centered at z = -10, mirrored z = -7 and z = -13 -> covers Z: -16..-4)
    if (i < 18) {
      specs.push({
        name: `bridge_p_${i}`,
        localOffset: [cx, 0, -7],
        handle: i === 0 ? brPos : cloneHandle(brPos, `${id}_brp_${i}`, false, false),
      });
      specs.push({
        name: `bridge_n_${i}`,
        localOffset: [cx, 0, -13],
        handle: i === 0 ? brNeg : cloneHandle(brNeg, `${id}_brn_${i}`, false, false),
      });
    } else {
      specs.push({
        name: `catch_basin_p_${i}`,
        localOffset: [cx, 0, -7],
        handle: i === 18 ? cloneHandle(basinPos, `${id}_cbp_${i}`, true, false) : basinPos,
      });
      specs.push({
        name: `catch_basin_n_${i}`,
        localOffset: [cx, 0, -13],
        handle: i === 18 ? cloneHandle(basinNeg, `${id}_cbn_${i}`, true, false) : basinNeg,
      });
    }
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
