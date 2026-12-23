/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l12_grand_processional_stairway_mid.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L12
 * Grand Processional Stairway and Mid-Tier Switchback Plaza.
 *
 * Wave-25D MegaFacadeCraftV2 rebuild:
 * - Solid masonry foundations, vaulted under-arches, and stepped retaining piers
 *   under ALL 48m-wide terraced wings grounded flush at minY === 0 (zero cantilevers).
 * - Warm neutral travertine/limestone, contrasting weathered basalt risers,
 *   terracotta stringcourses, aged bronze balustrades/brazier pedestals, and
 *   subtle mossy crevices (zero saturated blue accents, 100% dry masonry).
 * - Strict orthogonal masonry (plane: 'xy' / 'zy' / 'xz') with clean step lips.
 *
 * Zone D / Tier 2, center (144, 44, 656), envelope 48m x 64m x 14m, peak 58m.
 * Strict stair standard: riser 0.1875m (3 vox), tread 0.375m (6 vox), 14m ceremonial spine.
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
  'basalt',
  'stone',
  'plaster',
  'terracotta',
  'bronze',
  'iron',
  'moss',
]);

// Wave-25D Warm Travertine / Basalt / Bronze / Terracotta / Moss Palette (>= 5 hue buckets, zero blue)
const PAL = Object.freeze({
  travertineLight: 0xd6c7ab,
  travertineMain: 0xc4b393,
  ashlarMid: 0xb2a182,
  ashlarDark: 0x96876d,
  basaltBase: 0x3f4145,
  basaltRiser: 0x4f5256,
  mortarDark: 0x2f3134,
  terracottaBand: 0x9b5239,
  plasterWarm: 0xd9cdb6,
  bronzeAged: 0x8a6b38,
  bronzeBright: 0xb89248,
  ironDark: 0x3a3734,
  mossCrevice: 0x5c6b48,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24.0, y: 0.0, z: -32.0 }),
  max: Object.freeze({ x: 24.0, y: 14.0, z: 32.0 }),
});

export const plinth = Object.freeze({
  groundedAtY: 0.0,
  skirtDepthM: 0.0,
  foundationKind: 'vaulted_masonry_substructure',
  coversFullFootprint: true,
});

export const slopeBearing = Object.freeze({
  mode: 'stepped_retaining_piers',
  minSupportCoverage: 1.0,
  maxCantileverM: 0.0,
  tierStepYM: 2.0,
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
  floors: Object.freeze([
    Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }),
    Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 }),
  ]),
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
    base: 'basalt',
    baseHexRange: Object.freeze(['0x3f4145', '0x4f5256']),
    walls: 'ashlar',
    wallsHexRange: Object.freeze(['0xb2a182', '0xd6c7ab']),
    trim: 'terracotta',
    roof: 'ashlar',
    roofHexRange: Object.freeze(['0xc4b393', '0xd6c7ab']),
    hardware: Object.freeze(['bronze', 'iron']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_spine_rain_gutters_tier2',
    closedShell: true,
    initialVolumeLiters: 0,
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
    initialVolumeLiters: 0,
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
    travXZ: paint('ashlar', PAL.travertineMain, { plane: 'xz', blockW: 16, blockD: 16, mortar: true, variance: 0.02 }),
    travLightXZ: paint('ashlar', PAL.travertineLight, { plane: 'xz', blockW: 16, blockD: 16, mortar: true, variance: 0.018 }),
    wallXY: paint('ashlar', PAL.travertineMain, { plane: 'xy', courseH: 8, blockW: 16, mortar: true, variance: 0.02 }),
    wallZY: paint('ashlar', PAL.ashlarMid, { plane: 'zy', courseH: 8, blockD: 16, mortar: true, variance: 0.02 }),
    baseXY: paint('ashlar', PAL.basaltBase, { plane: 'xy', courseH: 8, blockW: 16, mortar: true, variance: 0.018 }),
    baseZY: paint('ashlar', PAL.basaltBase, { plane: 'zy', courseH: 8, blockD: 16, mortar: true, variance: 0.018 }),
    basaltXZ: paint('ashlar', PAL.basaltRiser, { plane: 'xz', blockW: 16, blockD: 16, mortar: true, variance: 0.018 }),
    terraXY: paint('ashlar', PAL.terracottaBand, { plane: 'xy', courseH: 6, blockW: 14, mortar: false, variance: 0.018 }),
    terraZY: paint('ashlar', PAL.terracottaBand, { plane: 'zy', courseH: 6, blockD: 14, mortar: false, variance: 0.018 }),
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
      if (flipWinding && indices && indices.length) {
        for (let i = 0; i < indices.length; i += 3) {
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
 * MC-09 half-width stair sub-flight (8m W x 4m H x 8m D = 128 x 64 x 128).
 * Strict 0.1875m (3 vox) riser in contrasting weathered basalt x 0.375m (6 vox) warm travertine tread.
 * Clean balustrade curb + dry stone gutter + aged bronze brazier pedestal.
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
    // Solid basalt riser core
    g.box(16, 0, z0, 127, Math.max(0, topY - 1), z1, PAL.basaltRiser, 'basalt');
    // Warm travertine tread cap flush on riser (zero overhanging moire lip)
    g.box(16, topY, z0, 127, topY, z1, PAL.travertineLight, 'ashlar');
  }
  // Landing deck with dark basalt sub-course and clean travertine top paving
  g.box(16, 0, 60, 127, 29, 127, PAL.ashlarMid, 'ashlar');
  g.box(16, 30, 60, 127, 30, 127, PAL.basaltRiser, 'basalt');
  g.box(16, 31, 60, 127, 32, 127, P.travXZ, 'ashlar');

  // Outer 0.5m curb (x = 0..7) and 0.5m dry stone rain gutter (x = 8..15)
  for (let seg = 0; seg < 4; seg += 1) {
    const z0 = seg * 32;
    const z1 = z0 + 31;
    const localTop = z0 < 60 ? 2 + Math.floor((z0 + 16) / 6) * 3 : 32;
    const curbTop = Math.min(48, localTop + 14);
    g.box(0, 0, z0, 7, curbTop, z1, PAL.travertineMain, 'ashlar');
    // Basalt plinth course + terracotta accent band + bronze rail cap
    g.box(0, 0, z0, 7, 3, z1, PAL.basaltBase, 'basalt');
    g.box(0, curbTop - 2, z0, 7, curbTop - 1, z1, PAL.travertineLight, 'ashlar');
    g.box(2, curbTop + 1, z0, 5, curbTop + 2, z1, PAL.bronzeAged, 'bronze');
    // Recessed dry rain gutter (zero static water)
    const gutTop = Math.max(2, localTop - 5);
    g.box(8, 0, z0, 15, gutTop, z1, PAL.basaltBase, 'basalt');
  }

  // Aged bronze balustrade piers & brazier pedestal at landing (x = 0..7, z = 88..99)
  g.box(0, 32, 86, 8, 52, 100, PAL.travertineLight, 'ashlar');
  g.box(1, 53, 88, 7, 56, 98, PAL.ironDark, 'iron');
  g.box(0, 57, 87, 8, 60, 99, PAL.bronzeBright, 'bronze');
  g.box(2, 61, 89, 6, 63, 97, PAL.terracottaBand, 'terracotta');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_mc09_subflight_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * MC-10 Overlook Plaza Quadrant (8m W x 6m H x 8m D = 128 x 96 x 128).
 * Vaulted cross-street underpass with dark basalt plinth, travertine deck at 4.0m,
 * dry drinking basin quadrant at inner corner (zero static water voxels).
 */
function buildOverlookPlazaQuad(P, options) {
  const g = new VoxelCraftGrid(128, 96, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid masonry deck plinth up to y = 64 (4.0m)
  g.box(0, 0, 0, 127, 8, 127, PAL.basaltBase, 'basalt');
  g.box(0, 9, 0, 127, 56, 127, PAL.travertineMain, 'ashlar');
  g.box(0, 57, 0, 127, 60, 127, PAL.terracottaBand, 'terracotta');
  g.box(0, 61, 0, 127, 64, 127, P.travLightXZ, 'ashlar');

  // Carve cross-street underpass vault along X (z = 64..127 -> half of 8m wide underpass)
  g.clearBox(0, 0, 64, 127, 36, 127);
  for (let z = 64; z <= 127; z += 1) {
    const dz = 127 - z;
    const ay = 36 + Math.floor(Math.sqrt(Math.max(0, 64 * 64 - dz * dz)) * 0.30);
    if (ay > 36) g.clearBox(0, 36, z, 127, Math.min(54, ay), z);
  }

  // Stepped pier on outer west face (plane = 10 safe margin)
  const leftStamp = wallFrame(g, 'left', 12);
  steppedPier(leftStamp, { center: 44, base: 0, spring: 36, half: 6, stone: PAL.ashlarMid, trim: PAL.travertineLight });
  // Mossy crevice strip at ground contact
  g.box(0, 0, 0, 2, 3, 62, PAL.mossCrevice, 'moss');

  // Dry stone drinking basin quadrant at plaza center corner (rim y = 82 = 5.125m)
  g.box(106, 65, 106, 127, 72, 127, PAL.basaltRiser, 'basalt');
  g.box(108, 73, 108, 127, 82, 127, PAL.travertineLight, 'ashlar');
  g.clearBox(114, 70, 114, 127, 82, 127);
  g.box(122, 68, 122, 127, 90, 127, PAL.bronzeAged, 'bronze');
  g.box(123, 91, 123, 127, 94, 127, PAL.bronzeBright, 'bronze');

  // Outer balustrade with open bays & bronze top rail
  g.box(0, 65, 0, 10, 70, 127, PAL.basaltRiser, 'basalt');
  g.box(0, 71, 0, 10, 80, 127, PAL.travertineMain, 'ashlar');
  g.clearBox(0, 71, 20, 10, 79, 52);
  g.clearBox(0, 71, 74, 10, 79, 108);
  g.box(2, 81, 0, 8, 83, 127, PAL.bronzeAged, 'bronze');
  g.box(0, 65, 54, 10, 86, 72, PAL.travertineLight, 'ashlar');
  g.box(1, 87, 56, 9, 90, 70, PAL.bronzeBright, 'bronze');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_overlook_plaza_quad`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Articulated Flank Blind-Arcade Terrace Module (8m W x 6m H x 8m D = 128 x 96 x 128).
 * Features deep blind arch on outer side (+X/-X), terracotta frieze band,
 * basalt base footing, mossy crevices, and open bronze-capped balustrade.
 */
function buildFlankArcadeModule(P, options) {
  const g = new VoxelCraftGrid(128, 96, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Grounded basalt footing + warm travertine body + terracotta stringcourse + clean top deck
  g.box(0, 0, 0, 127, 10, 127, PAL.basaltBase, 'basalt');
  g.box(0, 11, 0, 127, 64, 127, PAL.travertineMain, 'ashlar');
  g.box(0, 65, 0, 127, 69, 127, PAL.terracottaBand, 'terracotta');
  g.box(0, 70, 0, 127, 74, 127, P.travXZ, 'ashlar');

  // Subtle moss along lower outer footing
  g.box(0, 0, 0, 2, 4, 24, PAL.mossCrevice, 'moss');
  g.box(0, 0, 104, 2, 4, 127, PAL.mossCrevice, 'moss');

  // Recessed paving coffer borders & stone curb accents on terrace deck (y = 73..74)
  g.box(22, 74, 12, 118, 74, 20, PAL.ashlarDark, 'ashlar');
  g.box(22, 74, 108, 118, 74, 116, PAL.ashlarDark, 'ashlar');
  g.box(22, 74, 12, 30, 74, 116, PAL.ashlarDark, 'ashlar');
  g.box(110, 74, 12, 118, 74, 116, PAL.ashlarDark, 'ashlar');
  g.box(42, 74, 34, 98, 74, 94, PAL.travertineLight, 'ashlar');
  g.box(64, 74, 58, 76, 75, 70, PAL.bronzeAged, 'bronze');

  // Deep vaulted blind arch relief on outer west face (plane = 10 safe margin)
  const leftStamp = wallFrame(g, 'left', 12);
  g.clearBox(0, 10, 38, 10, 32, 90);
  for (let z = 38; z <= 90; z += 1) {
    const dz = z - 64;
    const ay = 32 + Math.floor(Math.sqrt(Math.max(0, 26 * 26 - dz * dz)) * 0.92);
    if (ay > 32) g.clearBox(0, 32, z, 10, Math.min(58, ay), z);
  }
  g.box(9, 10, 38, 11, 58, 90, PAL.ashlarDark, 'ashlar');
  archRing(leftStamp, {
    center: 64,
    spring: 30,
    radius: 26,
    thickness: 6,
    depth: 7,
    stone: PAL.travertineLight,
    joint: PAL.mortarDark,
    key: PAL.bronzeAged,
  });

  // Full-height projecting stepped buttress piers breaking up horizontal bands
  steppedPier(leftStamp, { center: 14, base: 0, spring: 72, half: 9, stone: PAL.travertineLight, trim: PAL.ashlarMid });
  steppedPier(leftStamp, { center: 114, base: 0, spring: 72, half: 9, stone: PAL.travertineLight, trim: PAL.ashlarMid });
  g.box(0, 0, 4, 8, 74, 24, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 104, 8, 74, 124, PAL.travertineLight, 'ashlar');

  // Open balustrade parapet + aged bronze rail on top (y = 75..95)
  g.box(0, 75, 0, 12, 80, 127, PAL.basaltRiser, 'basalt');
  g.box(0, 81, 0, 12, 91, 127, PAL.travertineLight, 'ashlar');
  g.clearBox(0, 81, 22, 12, 89, 54);
  g.clearBox(0, 81, 74, 12, 89, 106);
  g.box(3, 92, 0, 9, 94, 127, PAL.bronzeAged, 'bronze');
  // Articulated bronze-capped balustrade piers
  g.box(1, 80, 56, 11, 95, 72, PAL.travertineLight, 'ashlar');
  g.box(2, 92, 58, 10, 95, 70, PAL.bronzeBright, 'bronze');
  g.box(0, 75, 0, 12, 93, 14, PAL.travertineLight, 'ashlar');
  g.box(0, 75, 114, 12, 93, 127, PAL.travertineLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_flank_arcade_module`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Vaulted Masonry Substructure Block (8m W x 4m H x 8m D = 128 x 64 x 128).
 * Replaces plain flat plinth boxes under EVERY raised spine flight AND flank wing.
 * Provides solid bearing to y=0 with dark basalt base, recessed front/rear/side
 * blind arches, stepped corner piers, and subtle mossy crevices.
 */
function buildVaultedSubstructure(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid load-bearing core
  g.box(0, 0, 0, 127, 9, 127, PAL.basaltBase, 'basalt');
  g.box(0, 10, 0, 127, 56, 127, PAL.travertineMain, 'ashlar');
  g.box(0, 57, 0, 127, 60, 127, PAL.terracottaBand, 'terracotta');
  g.box(0, 61, 0, 127, 63, 127, PAL.travertineLight, 'ashlar');

  // Deep curved vaulted under-arch on FRONT (+Z) face (no flat rectangle cutout!)
  g.clearBox(36, 4, 112, 92, 26, 127);
  for (let x = 36; x <= 92; x += 1) {
    const dx = x - 64;
    const ay = 26 + Math.floor(Math.sqrt(Math.max(0, 28 * 28 - dx * dx)) * 0.90);
    if (ay > 26) g.clearBox(x, 26, 112, x, Math.min(54, ay), 127);
  }
  g.box(36, 4, 110, 92, 54, 112, PAL.ashlarDark, 'ashlar');
  const frontStamp = wallFrame(g, 'front', 115);
  archRing(frontStamp, {
    center: 64,
    spring: 26,
    radius: 28,
    thickness: 6,
    depth: 6,
    stone: PAL.travertineLight,
    joint: PAL.mortarDark,
    key: PAL.bronzeAged,
  });

  // Full-height stepped buttress piers on +Z face breaking up horizontal bands
  g.box(0, 0, 119, 20, 63, 127, PAL.travertineLight, 'ashlar');
  g.box(107, 0, 119, 127, 63, 127, PAL.travertineLight, 'ashlar');
  g.box(4, 0, 123, 16, 42, 127, PAL.ashlarMid, 'ashlar');
  g.box(111, 0, 123, 123, 42, 127, PAL.ashlarMid, 'ashlar');
  g.box(2, 0, 124, 18, 12, 127, PAL.basaltRiser, 'basalt');
  g.box(109, 0, 124, 125, 12, 127, PAL.basaltRiser, 'basalt');

  // Matching curved vaulted under-arch on outer west (-X) face for side elevation
  g.clearBox(0, 4, 36, 14, 26, 92);
  for (let z = 36; z <= 92; z += 1) {
    const dz = z - 64;
    const ay = 26 + Math.floor(Math.sqrt(Math.max(0, 28 * 28 - dz * dz)) * 0.90);
    if (ay > 26) g.clearBox(0, 26, z, 14, Math.min(54, ay), z);
  }
  g.box(14, 4, 36, 16, 54, 92, PAL.ashlarDark, 'ashlar');
  const westStamp = wallFrame(g, 'left', 12);
  archRing(westStamp, {
    center: 64,
    spring: 26,
    radius: 28,
    thickness: 6,
    depth: 6,
    stone: PAL.travertineLight,
    joint: PAL.mortarDark,
    key: PAL.bronzeAged,
  });
  // Full-height projecting side buttresses on -X face
  g.box(0, 0, 0, 8, 63, 20, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 107, 8, 63, 127, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 2, 4, 12, 18, PAL.basaltRiser, 'basalt');
  g.box(0, 0, 109, 4, 12, 125, PAL.basaltRiser, 'basalt');

  // Subtle mossy crevice accents at footing
  g.box(0, 0, 125, 18, 3, 127, PAL.mossCrevice, 'moss');
  g.box(110, 0, 125, 127, 3, 127, PAL.mossCrevice, 'moss');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_vaulted_substructure`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Half-Height Vaulted Substructure Block (8m W x 2m H x 8m D = 128 x 32 x 128).
 * Fills exact 2m terrace steps so ZERO wings ever cantilever unsupported.
 */
function buildHalfSubstructure(P, options) {
  const g = new VoxelCraftGrid(128, 32, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(0, 0, 0, 127, 7, 127, PAL.basaltBase, 'basalt');
  g.box(0, 8, 0, 127, 26, 127, PAL.travertineMain, 'ashlar');
  g.box(0, 27, 0, 127, 29, 127, PAL.terracottaBand, 'terracotta');
  g.box(0, 30, 0, 127, 31, 127, PAL.travertineLight, 'ashlar');
  // Projecting vertical buttress pilasters breaking up horizontal bands on front & side
  g.box(0, 0, 121, 20, 31, 127, PAL.travertineLight, 'ashlar');
  g.box(107, 0, 121, 127, 31, 127, PAL.travertineLight, 'ashlar');
  g.box(56, 0, 122, 71, 31, 127, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 0, 6, 31, 20, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 107, 6, 31, 127, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 56, 5, 31, 71, PAL.travertineLight, 'ashlar');
  // Twin recessed arch niches on front (+Z)
  for (const cx of [38, 90]) {
    g.clearBox(cx - 12, 6, 120, cx + 12, 16, 127);
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      const dx = x - cx;
      const ay = 16 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.7);
      if (ay > 16) g.clearBox(x, 16, 120, x, Math.min(25, ay), 127);
    }
    g.box(cx - 12, 6, 118, cx + 12, 25, 120, PAL.ashlarDark, 'ashlar');
  }
  // Twin recessed arch niches on west (-X)
  for (const cz of [38, 90]) {
    g.clearBox(0, 6, cz - 12, 7, 16, cz + 12);
    for (let z = cz - 12; z <= cz + 12; z += 1) {
      const dz = z - cz;
      const ay = 16 + Math.floor(Math.sqrt(Math.max(0, 144 - dz * dz)) * 0.7);
      if (ay > 16) g.clearBox(0, 16, z, 7, Math.min(25, ay), z);
    }
    g.box(7, 6, cz - 12, 9, 25, cz + 12, PAL.ashlarDark, 'ashlar');
  }
  g.box(0, 0, 125, 16, 2, 127, PAL.mossCrevice, 'moss');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_half_substructure`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Inner Wing Terrace Cap (8m W x 4m H x 8m D = 128 x 64 x 128).
 * Clean orthogonal travertine top deck with terracotta frieze and basalt footing.
 */
function buildInnerTerraceCap(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(0, 0, 0, 127, 8, 127, PAL.basaltBase, 'basalt');
  g.box(0, 9, 0, 127, 56, 127, PAL.travertineMain, 'ashlar');
  g.box(0, 57, 0, 127, 60, 127, PAL.terracottaBand, 'terracotta');
  g.box(0, 61, 0, 127, 63, 127, P.travXZ, 'ashlar');
  // Recessed coffered paving border & curb relief on upper terrace deck (y = 63)
  g.box(10, 63, 10, 117, 63, 18, PAL.ashlarDark, 'ashlar');
  g.box(10, 63, 109, 117, 63, 117, PAL.ashlarDark, 'ashlar');
  g.box(10, 63, 10, 18, 63, 117, PAL.ashlarDark, 'ashlar');
  g.box(109, 63, 10, 117, 63, 117, PAL.ashlarDark, 'ashlar');
  g.box(44, 63, 44, 83, 63, 83, PAL.travertineLight, 'ashlar');

  // Deep vaulted blind arch + stepped pilasters on FRONT (+Z) face (no flat dark slab!)
  g.clearBox(34, 8, 116, 94, 28, 127);
  for (let x = 34; x <= 94; x += 1) {
    const dx = x - 64;
    const ay = 28 + Math.floor(Math.sqrt(Math.max(0, 30 * 30 - dx * dx)) * 0.85);
    if (ay > 28) g.clearBox(x, 28, 116, x, Math.min(54, ay), 127);
  }
  g.box(34, 8, 114, 94, 54, 116, PAL.ashlarDark, 'ashlar');
  const capFront = wallFrame(g, 'front', 117);
  archRing(capFront, {
    center: 64,
    spring: 28,
    radius: 30,
    thickness: 5,
    depth: 6,
    stone: PAL.travertineLight,
    joint: PAL.mortarDark,
    key: PAL.bronzeAged,
  });
  g.box(0, 0, 121, 18, 63, 127, PAL.travertineLight, 'ashlar');
  g.box(109, 0, 121, 127, 63, 127, PAL.travertineLight, 'ashlar');
  g.box(0, 0, 125, 18, 3, 127, PAL.mossCrevice, 'moss');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_inner_terrace_cap`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, namePrefix, x, z, targetY) {
  const isEast = x > 0;
  const s4 = isEast ? sub4E : sub4W;
  const s2 = isEast ? sub2E : sub2W;
  let py = 0;
  while (py + 4 <= targetY) {
    specs.push({
      name: `${namePrefix}_s4_${py}`,
      localOffset: [x, py, z],
      handle: cloneHandle(s4, `${id}_${namePrefix}_s4_${py}`, false, false),
    });
    py += 4;
  }
  if (py + 2 <= targetY) {
    specs.push({
      name: `${namePrefix}_s2_${py}`,
      localOffset: [x, py, z],
      handle: cloneHandle(s2, `${id}_${namePrefix}_s2_${py}`, false, false),
    });
  }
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

  // Modular templates built once and mirrored/stacked cleanly to y=0
  const flightW = buildMc09SubFlightHalf(P, options);
  const flightE = cloneHandle(flightW, `${id}_flight_e`, true, false);
  const plazaSW = buildOverlookPlazaQuad(P, options);
  const plazaSE = cloneHandle(plazaSW, `${id}_plaza_se`, true, false);
  const plazaNW = cloneHandle(plazaSW, `${id}_plaza_nw`, false, true);
  const plazaNE = cloneHandle(plazaSW, `${id}_plaza_ne`, true, true);
  const flankW = buildFlankArcadeModule(P, options);
  const flankE = cloneHandle(flankW, `${id}_flank_e`, true, false);
  const innerCap = buildInnerTerraceCap(P, options);
  const sub4W = buildVaultedSubstructure(P, options);
  const sub4E = cloneHandle(sub4W, `${id}_sub4_e`, true, false);
  const sub2W = buildHalfSubstructure(P, options);
  const sub2E = cloneHandle(sub2W, `${id}_sub2_e`, true, false);

  const specs = [
    // Overlook Plaza (z = -16..0, x = -8..+8, grounded at y = 0)
    { name: 'overlook_plaza_sw', localOffset: [-4, 0, -12], handle: plazaSW },
    { name: 'overlook_plaza_se', localOffset: [4, 0, -12], handle: plazaSE },
    { name: 'overlook_plaza_nw', localOffset: [-4, 0, -4], handle: plazaNW },
    { name: 'overlook_plaza_ne', localOffset: [4, 0, -4], handle: plazaNE },
  ];

  // 6 stepped MC-09 8m sub-flights along Z with FULL vaulted substructure to y=0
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
    if (y > 0) {
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `spine_sup_w_${i}`, -4, z, y);
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `spine_sup_e_${i}`, 4, z, y);
    }
  }

  // West (x = -20, -12) and East (x = +12, +20) terraced blind-arcade flank wings
  // EVERY raised wing now has FULL vaulted substructure extending flush to y=0!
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
      handle: cloneHandle(innerCap, `${id}_fliw_${i}`, false, false),
    });
    specs.push({
      name: `flank_inner_e_${i}`,
      localOffset: [12, y, z],
      handle: cloneHandle(innerCap, `${id}_flie_${i}`, true, false),
    });
    if (y > 0) {
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `flank_ow_sup_${i}`, -20, z, y);
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `flank_oe_sup_${i}`, 20, z, y);
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `flank_iw_sup_${i}`, -12, z, y);
      addVerticalSupportColumn(specs, sub4W, sub4E, sub2W, sub2E, `flank_ie_sup_${i}`, 12, z, y);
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

  // Batch all modular part geometry by materialKey -> ~8 draw calls (was 392!)
  const buckets = new Map();
  for (const s of specs) {
    const [ox, oy, oz] = s.localOffset;
    for (const buf of (s.handle.object3D.buffers || [])) {
      const mk = buf.materialKey || 'ashlar';
      let b = buckets.get(mk);
      if (!b) {
        b = { materialKey: mk, parts: [], totalVerts: 0, totalIdx: 0, totalQuads: 0, totalTris: 0 };
        buckets.set(mk, b);
      }
      b.parts.push({ buf, ox, oy, oz });
      b.totalVerts += buf.vertexCount;
      b.totalIdx += buf.indices ? buf.indices.length : 0;
      b.totalQuads += buf.quadCount || 0;
      b.totalTris += buf.triangleCount || 0;
    }
  }
  const mergedBuffers = [];
  const children = [];
  for (const b of buckets.values()) {
    const positions = new Float32Array(b.totalVerts * 3);
    const normals = new Float32Array(b.totalVerts * 3);
    const colors = new Float32Array(b.totalVerts * 3);
    const indices = new Uint32Array(b.totalIdx);
    let vOff = 0;
    let iOff = 0;
    for (const { buf, ox, oy, oz } of b.parts) {
      const srcP = buf.positions;
      const pBase = vOff * 3;
      for (let i = 0; i < srcP.length; i += 3) {
        positions[pBase + i] = srcP[i] + ox;
        positions[pBase + i + 1] = srcP[i + 1] + oy;
        positions[pBase + i + 2] = srcP[i + 2] + oz;
      }
      normals.set(buf.normals, pBase);
      colors.set(buf.colors, pBase);
      if (buf.indices && buf.indices.length) {
        const srcI = buf.indices;
        for (let i = 0; i < srcI.length; i += 1) {
          indices[iOff + i] = srcI[i] + vOff;
        }
        iOff += srcI.length;
      }
      vOff += buf.vertexCount;
    }
    const mergedBuf = {
      materialKey: b.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: b.totalVerts,
      quadCount: b.totalQuads,
      triangleCount: b.totalTris,
    };
    mergedBuffers.push(mergedBuf);
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `l12_merged_${b.materialKey}`,
      materialKey: b.materialKey,
      sharedMaterialKey: b.materialKey,
      userData: { materialKey: b.materialKey },
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: b.totalVerts },
          normal: { array: normals, itemSize: 3, count: b.totalVerts },
          color: { array: colors, itemSize: 3, count: b.totalVerts },
        },
        index: { array: indices, count: indices.length },
        vertexCount: b.totalVerts,
        quadCount: b.totalQuads,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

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
    buffers: mergedBuffers,
    children,
    userData: {
      assetId: id,
      landmarkId: megacity.landmarkId,
      voxelSizeMeters: VS,
      buildingMeta,
      megacity,
      plinth,
      slopeBearing,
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
    plinth,
    slopeBearing,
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
  plinth,
  slopeBearing,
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
