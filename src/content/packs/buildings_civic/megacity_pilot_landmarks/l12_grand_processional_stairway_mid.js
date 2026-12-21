/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l12_grand_processional_stairway_mid.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L12
 * Grand Processional Stairway and Mid-Tier Switchback Plaza.
 *
 * Zone D / Tier 2, center (144, 44, 656), envelope 48m x 64m x 14m, peak 58m.
 * Strict stair standard: riser 0.1875m (3 vox), tread 0.375m (6 vox), 14m ceremonial spine,
 * flanked by dry drainage gutters and MC-10 vaulted overlook plaza with dry drinking basin.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l12_grand_processional_stairway_mid';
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

// Tier 2 Terraced Guild Town Ceremonial Spine Palette
const PAL = Object.freeze({
  ashlarBase: 0x9c8e78,
  ashlarMain: 0xab9d86,
  ashlarLight: 0xb5a68e,
  mortarJoint: 0x7d715f,
  treadStone: 0xa49680,
  plasterWall: 0xd8ccb8,
  timberTrim: 0x6b4f37,
  tileTerra: 0xa84f38,
  ironRail: 0x333840,
  brassLantern: 0xbf984c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24.0, y: 0.0, z: -32.0 }),
  max: Object.freeze({ x: 24.0, y: 14.0, z: 32.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L12',
  zoneId: 'Zone D',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: 144.0, y: 44.0, z: 656.0 }),
  envelopeM: Object.freeze({ w: 48.0, d: 64.0, h: 14.0 }),
  peakElevationYM: 58.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-09', 'MC-10']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V2', 'V4', 'V5']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  nameEn: 'Grand Processional Stairway and Mid-Tier Switchback Plaza',
  nameZh: '中央十四米仪仗阶梯与中层折返观景台',
  category,
  zoneId: megacity.zoneId,
  tierId: megacity.tierId,
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 })]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 48.0, d: 64.0 }),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  stairStandardM: Object.freeze({ riserM: 0.1875, treadM: 0.375, spineClearWidthM: 14.0 }),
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
    id: 'fc_spine_rain_gutters_tier2',
    closedShell: true,
    initialMass: 0,
    capacityL: 24000,
    spillRimY: 12.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'step_runoff_in',
        kind: 'open_top',
        localPos: Object.freeze({ x: -7.25, y: 11.8, z: 24.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'east_gutter_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 7.25, y: 11.8, z: 24.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'lower_culvert_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: -7.25, y: 0.25, z: -31.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.25,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_overlook_drinking_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1800,
    spillRimY: 5.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 5.125, z: -8.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.9,
      }),
      Object.freeze({
        id: 'spout_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0.0, y: 5.375, z: -7.2 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'overflow_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 4.375, z: -8.9 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.1,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const roomKit = {
  slots: [
    {
      id: 'plan',
      kind: 'plan',
      at: [0, 0, 0],
      yaw: 0,
      sizeM: [48, 14, 64],
      options: ['l12_spine_plan'],
    },
    {
      id: 'door_underpass_west',
      kind: 'door',
      at: [-20, 0, -8],
      yaw: Math.PI / 2,
      sizeM: [3.2, 3.2, 0.8],
      options: ['door_vault_arch'],
    },
    {
      id: 'door_underpass_east',
      kind: 'door',
      at: [20, 0, -8],
      yaw: Math.PI / 2,
      sizeM: [3.2, 3.2, 0.8],
      options: ['door_vault_arch'],
    },
  ],
  variants: [
    {
      id: 'l12_spine_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'underpass_central_vault',
          floorId: 0,
          floorY: 0,
          ceiling: 3.5,
          kind: 'corridor',
          x: 0,
          z: -8,
          hx: 8,
          hz: 4,
        },
        {
          roomId: 'west_overlook_alcove',
          floorId: 0,
          floorY: 0,
          ceiling: 3.5,
          kind: 'alcove',
          x: -14,
          z: -8,
          hx: 6,
          hz: 4,
        },
        {
          roomId: 'east_overlook_alcove',
          floorId: 0,
          floorY: 0,
          ceiling: 3.5,
          kind: 'alcove',
          x: 14,
          z: -8,
          hx: 6,
          hz: 4,
        },
      ],
      connectors: [
        {
          id: 'conn_west_underpass',
          kind: 'archway',
          from: 'west_overlook_alcove',
          to: 'underpass_central_vault',
          points: [
            [-10, 0, -8],
            [-6, 0, -8],
          ],
        },
        {
          id: 'conn_east_underpass',
          kind: 'archway',
          from: 'underpass_central_vault',
          to: 'east_overlook_alcove',
          points: [
            [6, 0, -8],
            [10, 0, -8],
          ],
        },
      ],
      targets: [
        { id: 't_underpass_mid', kind: 'passage', at: [0, 0, -8] },
        { id: 't_west_alcove', kind: 'shelter', at: [-14, 0, -8] },
        { id: 't_east_alcove', kind: 'shelter', at: [14, 0, -8] },
      ],
      parts: [
        { id: 'door_underpass_west', roomId: 'west_overlook_alcove' },
        { id: 'door_underpass_east', roomId: 'east_overlook_alcove' },
      ],
    },
    {
      id: 'door_vault_arch',
      kind: 'door',
      frame: 'ashlar_arch',
      sizeM: [3.0, 3.0, 0.6],
    },
  ],
};

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'underpass_west_door_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -22.0, y: 0.0, z: -8.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -20.0, y: 0.0, z: -8.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -18.0, y: 0.0, z: -8.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'underpass_east_door_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: -8.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 20.0, y: 0.0, z: -8.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 18.0, y: 0.0, z: -8.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'overlook_drinking_basin_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.0, z: -6.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 5.125, z: -7.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.0, z: -6.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'west_alcove_rest_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 0.0, z: -6.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 0.0, z: -8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 0.0, z: -6.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'east_alcove_clue_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 0.0, z: -6.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 1.0, z: -8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 0.0, z: -6.5 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'underpass_west_door',
      kind: 'door',
      socket: 'underpass_west_door_sock',
      at: Object.freeze([-20.0, 0.0, -8.0]),
    }),
    Object.freeze({
      id: 'underpass_east_door',
      kind: 'door',
      socket: 'underpass_east_door_sock',
      at: Object.freeze([20.0, 0.0, -8.0]),
    }),
    Object.freeze({
      id: 'overlook_drinking_basin',
      kind: 'water',
      socket: 'overlook_drinking_basin_sock',
      at: Object.freeze([0.0, 5.125, -8.0]),
    }),
    Object.freeze({
      id: 'west_alcove_rest',
      kind: 'rest',
      socket: 'west_alcove_rest_sock',
      at: Object.freeze([-14.0, 0.0, -8.0]),
    }),
    Object.freeze({
      id: 'east_alcove_clue',
      kind: 'clue',
      socket: 'east_alcove_clue_sock',
      at: Object.freeze([14.0, 0.0, -8.0]),
    }),
  ]),
});

function makePainters() {
  return {
    ashlarBase: paint('ashlar', PAL.ashlarBase),
    ashlarMain: paint('ashlar', PAL.ashlarMain),
    ashlarLight: paint('ashlar', PAL.ashlarLight),
    treadStone: paint('ashlar', PAL.treadStone),
    plasterWall: paint('plaster', PAL.plasterWall),
    timberTrim: paint('timber', PAL.timberTrim),
    tileTerra: paint('tile', PAL.tileTerra),
    ironRail: paint('metal', PAL.ironRail),
    brassLantern: paint('metal', PAL.brassLantern),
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
 * Compact MC-09 half-width stair sub-flight (8m W x 4m H x 8m D = 128 x 64 x 128).
 * Exact 0.1875m (3 vox) riser x 0.375m (6 vox) tread: 10 steps = 1.875m + 0.125m landing curb = 2.0m rise,
 * flanked by 1.0m curb and 0.5m x 0.375m dry rain gutter + brass lantern bollard.
 */
function buildMc09SubFlightHalf(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 10 steps across z = 0..59 (60 vox = 3.75m), landing across z = 60..127 (4.25m)
  for (let s = 0; s < 10; s += 1) {
    const z0 = s * 6;
    const z1 = z0 + 5;
    const topY = 2 + s * 3;
    g.box(16, 0, z0, 127, topY, z1, P.treadStone, 'ashlar');
  }
  g.box(16, 0, 60, 127, 32, 127, P.treadStone, 'ashlar');

  // Outer 1.0m curb (x = 0..7) and 0.5m x 0.375m dry rain gutter (x = 8..15)
  for (let z = 0; z < 128; z += 16) {
    const z1 = Math.min(127, z + 15);
    const localTop = z < 60 ? 2 + Math.floor(z / 6) * 3 : 32;
    g.box(0, 0, z, 7, Math.min(52, localTop + 18), z1, P.ashlarLight, 'ashlar');
    const gutY = Math.max(1, localTop - 6);
    g.box(8, 0, z, 15, gutY, z1, P.ashlarBase, 'ashlar');
  }

  // Brass-capped iron lantern bollard on landing curb (y up to 63 = 4.0m above base)
  g.box(1, 50, 92, 6, 58, 97, P.ironRail, 'iron');
  g.box(1, 59, 92, 6, 63, 97, P.brassLantern, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_mc09_subflight_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact MC-10 Overlook Plaza Quadrant (8m W x 6m H x 8m D = 128 x 96 x 128).
 * Features vaulted cross-street underpass (archRing + steppedPier), deck at 4.0m,
 * and dry drinking basin quadrant at inner corner (zero static water voxels).
 */
function buildOverlookPlazaQuad(P, options) {
  const g = new VoxelCraftGrid(128, 96, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid deck plinth up to y = 64 (4.0m)
  g.box(0, 0, 0, 127, 64, 127, P.ashlarMain, 'ashlar');

  // Carve cross-street underpass vault along X (z = 64..127 -> half of 8m wide underpass)
  g.clearBox(0, 0, 64, 127, 36, 127);
  for (let z = 64; z <= 127; z += 1) {
    const dz = 127 - z;
    const ay = 36 + Math.floor(Math.sqrt(Math.max(0, 64 * 64 - dz * dz)) * 0.32);
    if (ay > 36) g.clearBox(0, 36, z, 127, Math.min(56, ay), z);
  }

  // ArchitecturalRelief stepped pier on outer west face (plane = 10 leaves 10 vox margin >= 0)
  const leftStamp = wallFrame(g, 'left', 10);
  steppedPier(leftStamp, { center: 44, base: 0, spring: 36, half: 6, stone: PAL.ashlarBase, trim: PAL.ashlarLight });

  // Dry stone drinking basin quadrant at plaza center corner (x = 108..127, z = 108..127, rim y = 82 = 5.125m)
  g.box(108, 65, 108, 127, 82, 127, P.ashlarLight, 'ashlar');
  g.clearBox(114, 70, 114, 127, 82, 127);
  g.box(123, 68, 123, 127, 88, 127, P.brassLantern, 'brass');

  // Outer balustrade curb
  g.box(0, 65, 0, 10, 82, 127, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_overlook_plaza_quad`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Flank Blind-Arcade Retaining Module (8m W x 6m H x 8m D = 128 x 96 x 128).
 */
function buildFlankArcadeModule(P, options) {
  const g = new VoxelCraftGrid(128, 96, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 74, 127, P.ashlarBase, 'ashlar');

  // Blind arcade relief on outer west face (plane = 8 leaves safe margin >= 0)
  const leftStamp = wallFrame(g, 'left', 8);
  archRing(leftStamp, {
    center: 64,
    spring: 26,
    radius: 24,
    thickness: 5,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });

  // Balustrade wall & iron rail on top (y = 75..95)
  g.box(0, 75, 0, 12, 94, 127, P.ashlarLight, 'ashlar');
  g.clearBox(0, 78, 28, 12, 90, 100);
  g.box(4, 78, 60, 8, 90, 68, P.ironRail, 'iron');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_flank_arcade_module`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Supporting Plinth Block (8m W x 4m H x 8m D = 128 x 64 x 128).
 */
function buildSupportPlinth(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(0, 0, 0, 127, 63, 127, P.ashlarBase, 'ashlar');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_support_plinth`, g, {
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

  // Build 4 compact modular templates once (<1s total) and mirror/step across 48m x 64m x 14m
  const flightW = buildMc09SubFlightHalf(P, options);
  const flightE = cloneHandle(flightW, `${id}_flight_e`, true, false);
  const plazaSW = buildOverlookPlazaQuad(P, options);
  const plazaSE = cloneHandle(plazaSW, `${id}_plaza_se`, true, false);
  const plazaNW = cloneHandle(plazaSW, `${id}_plaza_nw`, false, true);
  const plazaNE = cloneHandle(plazaSW, `${id}_plaza_ne`, true, true);
  const flankW = buildFlankArcadeModule(P, options);
  const flankE = cloneHandle(flankW, `${id}_flank_e`, true, false);
  const plinth = buildSupportPlinth(P, options);

  const specs = [
    // Overlook Plaza (z = -16..0, x = -8..+8)
    { name: 'overlook_plaza_sw', localOffset: [-4, 0, -12], handle: plazaSW },
    { name: 'overlook_plaza_se', localOffset: [4, 0, -12], handle: plazaSE },
    { name: 'overlook_plaza_nw', localOffset: [-4, 0, -4], handle: plazaNW },
    { name: 'overlook_plaza_ne', localOffset: [4, 0, -4], handle: plazaNE },
  ];

  // 6 stepped MC-09 8m sub-flights along Z:
  // South approach: z = -28 (y=0), z = -20 (y=2); North ascent: z = 4 (y=4), z = 12 (y=6), z = 20 (y=8), z = 28 (y=10 -> peaks at 14m!)
  const flightRows = [
    { z: -28, y: 0 },
    { z: -20, y: 2 },
    { z: 4, y: 4 },
    { z: 12, y: 6 },
    { z: 20, y: 8 },
    { z: 28, y: 10 },
  ];
  for (let i = 0; i < flightRows.length; i += 1) {
    const { z, y } = flightRows[i];
    specs.push({
      name: `spine_w_${i}`,
      localOffset: [-4, y, z],
      handle: i === 0 ? flightW : cloneHandle(flightW, `${id}_fw_${i}`, false, false),
    });
    specs.push({
      name: `spine_e_${i}`,
      localOffset: [4, y, z],
      handle: i === 0 ? flightE : cloneHandle(flightE, `${id}_fe_${i}`, false, false),
    });
    // Support plinths underneath raised flights
    for (let py = 0; py < y; py += 4) {
      specs.push({
        name: `plinth_w_${i}_${py}`,
        localOffset: [-4, py, z],
        handle: cloneHandle(plinth, `${id}_pw_${i}_${py}`, false, false),
      });
      specs.push({
        name: `plinth_e_${i}_${py}`,
        localOffset: [4, py, z],
        handle: cloneHandle(plinth, `${id}_pe_${i}_${py}`, false, false),
      });
    }
  }

  // West (x = -20, -12) and East (x = +12, +20) terraced blind-arcade flank wings covering x = -24..+24, z = -32..+32
  const flankZs = [-28, -20, -12, -4, 4, 12, 20, 28];
  const flankYs = [0, 0, 0, 0, 2, 4, 6, 8];
  for (let i = 0; i < flankZs.length; i += 1) {
    const z = flankZs[i];
    const y = flankYs[i];
    specs.push({
      name: `flank_outer_w_${i}`,
      localOffset: [-20, y, z],
      handle: i === 0 ? flankW : cloneHandle(flankW, `${id}_flw_${i}`, false, false),
    });
    specs.push({
      name: `flank_outer_e_${i}`,
      localOffset: [20, y, z],
      handle: i === 0 ? flankE : cloneHandle(flankE, `${id}_fle_${i}`, false, false),
    });
    specs.push({
      name: `flank_inner_w_${i}`,
      localOffset: [-12, y, z],
      handle: cloneHandle(plinth, `${id}_fliw_${i}`, false, false),
    });
    specs.push({
      name: `flank_inner_e_${i}`,
      localOffset: [12, y, z],
      handle: cloneHandle(plinth, `${id}_flie_${i}`, false, false),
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
