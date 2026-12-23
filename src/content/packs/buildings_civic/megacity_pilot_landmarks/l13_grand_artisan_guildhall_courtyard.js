/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l13_grand_artisan_guildhall_courtyard.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L13
 * Grand Artisan Guildhall and Courtyard Assay House.
 *
 * Zone D / Tier 2, center (-48, 42, 640), envelope 40m x 32m x 18m, peak 60m.
 * FULL_INTERIOR 3-story courtyard guildhall with MC-12 / MC-08 arcaded colonnade,
 * timber-framed plaster galleries, terracotta tile roofs, bell lantern cupola,
 * and dry octagonal courtyard assay cistern (zero static water voxels).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbShadeHex(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function _pbPaint(kind, base, step = 10) {
  const k = String(kind || 'ashlar');
  return (x, y, z) => {
    const bx = Math.floor(x / step);
    const by = Math.floor(y / step);
    const bz = Math.floor(z / step);
    const h = (((bx * 73 + by * 151 + bz * 283) ^ (bx * 19 + bz * 37)) & 7);
    if (k === 'timber') {
      const f = h === 0 ? 0.93 : h === 7 ? 1.06 : 1.0;
      return _pbShadeHex(base, f);
    }
    if (k === 'tile') {
      const f = (by & 1) === 0 ? 1.0 : 0.94;
      return _pbShadeHex(base, f);
    }
    if (k === 'metal') {
      const f = h === 0 ? 0.92 : h === 7 ? 1.08 : 1.0;
      return _pbShadeHex(base, f);
    }
    const f = h === 0 ? 0.94 : h === 7 ? 1.05 : 1.0;
    return _pbShadeHex(base, f);
  };
}

function _pbDownsampleGridSmart(g, factor = 2) {
  if (!g || factor <= 1) return g;
  const nx = Math.max(2, Math.ceil(g.dimX / factor));
  const ny = Math.max(2, Math.ceil(g.dimY / factor));
  const nz = Math.max(2, Math.ceil(g.dimZ / factor));
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: g.voxelSizeMeters * factor,
    materialKeys: [...g.materialKeys],
  });
  const emIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (String(g.materialKeys[i]).startsWith('emissive_')) emIds.add(i + 1);
  }
  const src = g.cells;
  const dst = out.cells;
  const sY = g._strideY;
  const sZ = g._strideZ;
  const dY = out._strideY;
  const dZ = out._strideZ;
  for (let y = 0; y < ny; y += 1) {
    const y0 = y * factor;
    const y1 = Math.min(g.dimY, y0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const z0 = z * factor;
      const z1 = Math.min(g.dimZ, z0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const x0 = x * factor;
        const x1 = Math.min(g.dimX, x0 + factor);
        let chosen = 0;
        let emChosen = 0;
        for (let yy = y0; yy < y1; yy += 1) {
          const yOff = yy * sY;
          for (let zz = z0; zz < z1; zz += 1) {
            const zOff = yOff + zz * sZ;
            for (let xx = x0; xx < x1; xx += 1) {
              const v = src[zOff + xx];
              if (v !== 0) {
                if (chosen === 0) chosen = v;
                if (emChosen === 0 && emIds.has(v >>> 24)) emChosen = v;
              }
            }
          }
        }
        const pick = emChosen || chosen;
        if (pick !== 0) dst[y * dY + z * dZ + x] = pick;
      }
    }
  }
  return out;
}

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l13_grand_artisan_guildhall_courtyard';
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
  'glass',
]);

// Tier 2 Terraced Guild Town Palette
const PAL = Object.freeze({
  ashlarBase: 0x9c8e78,
  ashlarMain: 0xab9c85,
  ashlarLight: 0xb5a68e,
  mortarJoint: 0x7c715e,
  plasterMain: 0xd8ccb8,
  plasterBright: 0xe6dcc9,
  timberDark: 0x5c422d,
  timberMid: 0x72543b,
  tileTerra: 0xa84f38,
  tileRidge: 0xc26346,
  ironForged: 0x31363d,
  brassAssay: 0xc29b4d,
  glassTint: 0x8ea4b2,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -20.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 20.0, y: 18.0, z: 16.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L13',
  zoneId: 'Zone D',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: -48.0, y: 42.0, z: 640.0 }),
  envelopeM: Object.freeze({ w: 40.0, d: 32.0, h: 18.0 }),
  peakElevationYM: 60.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-12', 'MC-08']),
  complexPrototypeRefs: Object.freeze([
    'cx_courtyard_hotel_lobby',
    'cx_courtyard_hotel_gallery',
    'cx_courtyard_hotel_turn',
  ]),
  viewpointAnchors: Object.freeze(['V3', 'V4']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  nameEn: 'Grand Artisan Guildhall and Courtyard Assay House',
  nameZh: '中城工匠总行会与度量合院',
  category,
  zoneId: megacity.zoneId,
  tierId: megacity.tierId,
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 2, floorY: 8.00, ceilingHeightM: 3.75 })]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 40.0, d: 32.0 }),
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
    id: 'fc_guildhall_assay_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 6400,
    spillRimY: 1.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.25, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.2,
      }),
      Object.freeze({
        id: 'drain_valve',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 0.25, z: -1.35 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guildhall_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 16.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 15.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 16.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_assay_cistern_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.25, z: 1.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_assay_cistern_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -2.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: -1.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -2.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_west_assay_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -12.6, y: 0.0, z: -6.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 0.0, z: -6.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -12.2, y: 0.0, z: -6.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_east_weights_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 12.6, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 12.2, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_archive_ledger_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 8.0, z: -9.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 8.0, z: -11.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 8.0, z: -9.4 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'guildhall_south_door', kind: 'door', socket: 'sock_guildhall_south_door', at: Object.freeze([0.0, 0.0, 15.0]) }),
    Object.freeze({ id: 'assay_cistern_rim', kind: 'water', socket: 'sock_assay_cistern_rim', at: Object.freeze([0.0, 1.25, 0.0]) }),
    Object.freeze({ id: 'assay_cistern_valve', kind: 'control', socket: 'sock_assay_cistern_valve', at: Object.freeze([0.0, 0.25, -1.35]) }),
    Object.freeze({ id: 'west_assay_station', kind: 'station', socket: 'sock_west_assay_station', at: Object.freeze([-14.0, 0.0, -6.0]), domain: 'artisan_assay' }),
    Object.freeze({ id: 'east_weights_counter', kind: 'counter', socket: 'sock_east_weights_counter', at: Object.freeze([14.0, 0.0, 0.0]) }),
    Object.freeze({ id: 'archive_ledger_text', kind: 'text', socket: 'sock_archive_ledger_text', at: Object.freeze([-2.0, 8.0, -11.0]) }),
  ]),
});

export const roomKit = {
  slots: [
    {
      id: 'plan',
      kind: 'plan',
      at: [0, 0, 0],
      yaw: 0,
      sizeM: [40, 18, 32],
      options: ['l13_guildhall_plan'],
    },
    {
      id: 'stair_f1_f2',
      kind: 'stair',
      at: [-14, 0, 4],
      yaw: 0,
      sizeM: [4, 5, 12],
      options: ['stair_guild_main'],
    },
    {
      id: 'stair_f2_f3',
      kind: 'stair',
      at: [0, 4.5, -11],
      yaw: 0,
      sizeM: [12, 4, 4],
      options: ['stair_guild_upper'],
    },
    {
      id: 'door_main_south',
      kind: 'door',
      at: [0, 0, 15],
      yaw: 0,
      sizeM: [3.2, 3.5, 0.8],
      options: ['door_civic_portal'],
    },
    {
      id: 'win_north_council',
      kind: 'window',
      at: [0, 5.5, -15],
      yaw: 0,
      sizeM: [2.4, 2.0, 0.8],
      options: ['win_guild_casement'],
    },
    {
      id: 'win_archive_dormer',
      kind: 'window',
      at: [0, 9.0, -15],
      yaw: 0,
      sizeM: [2.0, 1.8, 0.8],
      options: ['win_guild_casement_sm'],
    },
  ],
  variants: [
    {
      id: 'l13_guildhall_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'entry_lobby',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'lobby',
          x: 0,
          z: 11,
          hx: 8,
          hz: 4,
        },
        {
          roomId: 'west_assay_hall',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'workshop',
          x: -14,
          z: 0,
          hx: 5,
          hz: 14,
        },
        {
          roomId: 'east_weights_hall',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'hall',
          x: 14,
          z: 0,
          hx: 5,
          hz: 14,
        },
        {
          roomId: 'north_guild_nave',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'hall',
          x: 0,
          z: -11,
          hx: 8,
          hz: 4,
        },
        {
          roomId: 'f2_west_gallery',
          floorId: 1,
          floorY: 4.5,
          ceiling: 3.25,
          kind: 'gallery',
          x: -14,
          z: 0,
          hx: 5,
          hz: 14,
        },
        {
          roomId: 'f2_north_council',
          floorId: 1,
          floorY: 4.5,
          ceiling: 3.25,
          kind: 'council',
          x: 0,
          z: -11,
          hx: 8,
          hz: 4,
        },
        {
          roomId: 'f3_archive_loft',
          floorId: 2,
          floorY: 8.0,
          ceiling: 3.25,
          kind: 'archive',
          x: 0,
          z: -11,
          hx: 8,
          hz: 4,
        },
      ],
      connectors: [
        {
          id: 'conn_lobby_west',
          kind: 'archway',
          from: 'entry_lobby',
          to: 'west_assay_hall',
          points: [
            [-7, 0, 11],
            [-10, 0, 11],
          ],
        },
        {
          id: 'conn_lobby_east',
          kind: 'archway',
          from: 'entry_lobby',
          to: 'east_weights_hall',
          points: [
            [7, 0, 11],
            [10, 0, 11],
          ],
        },
        {
          id: 'conn_west_north',
          kind: 'archway',
          from: 'west_assay_hall',
          to: 'north_guild_nave',
          points: [
            [-10, 0, -11],
            [-7, 0, -11],
          ],
        },
        {
          id: 'stair_f1_f2',
          kind: 'stair',
          from: 'west_assay_hall',
          to: 'f2_west_gallery',
        },
        {
          id: 'conn_f2_west_north',
          kind: 'archway',
          from: 'f2_west_gallery',
          to: 'f2_north_council',
          points: [
            [-10, 4.5, -11],
            [-7, 4.5, -11],
          ],
        },
        {
          id: 'stair_f2_f3',
          kind: 'stair',
          from: 'f2_north_council',
          to: 'f3_archive_loft',
        },
      ],
      targets: [
        { id: 't_lobby', kind: 'greet', at: [0, 0, 11] },
        { id: 't_assay', kind: 'work', at: [-14, 0, -6] },
        { id: 't_weights', kind: 'work', at: [14, 0, 0] },
        { id: 't_nave', kind: 'gather', at: [0, 0, -11] },
        { id: 't_f2_gallery', kind: 'stroll', at: [-14, 4.5, -6] },
        { id: 't_f2_council', kind: 'meet', at: [0, 4.5, -11] },
        { id: 't_f3_archive', kind: 'study', at: [-2, 8.0, -11] },
      ],
      parts: [
        { id: 'door_main_south', roomId: 'entry_lobby' },
        { id: 'win_north_council', roomId: 'f2_north_council' },
        { id: 'win_archive_dormer', roomId: 'f3_archive_loft' },
      ],
    },
    {
      id: 'stair_guild_main',
      kind: 'stair',
      widthM: 2.0,
      points: [
        [0, 0, -4],
        [0, 4.5, 4],
      ],
    },
    {
      id: 'stair_guild_upper',
      kind: 'stair',
      widthM: 1.8,
      points: [
        [-4, 0, 0],
        [4, 3.5, 0],
      ],
    },
    {
      id: 'door_civic_portal',
      kind: 'door',
      frame: 'ashlar_arch',
      sizeM: [3.0, 3.3, 0.6],
    },
    {
      id: 'win_guild_casement',
      kind: 'window',
      frame: 'timber_mullion',
      sizeM: [2.2, 1.8, 0.6],
      infill: 'glass',
    },
    {
      id: 'win_guild_casement_sm',
      kind: 'window',
      frame: 'timber_mullion',
      sizeM: [1.8, 1.6, 0.6],
      infill: 'glass',
    },
  ],
};

function makePainters() {
  return {
    ashlarBase: _pbPaint('ashlar', PAL.ashlarBase),
    ashlarMain: _pbPaint('ashlar', PAL.ashlarMain),
    ashlarLight: _pbPaint('ashlar', PAL.ashlarLight),
    plasterMain: _pbPaint('plaster', PAL.plasterMain),
    plasterBright: _pbPaint('plaster', PAL.plasterBright),
    timberDark: _pbPaint('timber', PAL.timberDark),
    timberMid: _pbPaint('timber', PAL.timberMid),
    tileTerra: _pbPaint('tile', PAL.tileTerra),
    tileRidge: _pbPaint('tile', PAL.tileRidge),
    ironForged: _pbPaint('metal', PAL.ironForged),
    brassAssay: _pbPaint('metal', PAL.brassAssay),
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
 * Compact Ground Floor Arcaded Colonnade Bay (8m W x 4.5m H x 8m D = 128 x 72 x 128).
 */
function buildGroundArcadeBay(P, options, capWest = false, capEast = false) {
  const g = new VoxelCraftGrid(128, 72, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Floor slab & outer wall (z = 114..127)
  g.box(0, 0, 0, 127, 5, 127, P.ashlarBase, 'ashlar');
  g.box(0, 6, 114, 127, 71, 127, P.ashlarMain, 'ashlar');
  // Grand arched civic portal carved in outer wall
  g.clearBox(40, 6, 114, 88, 52, 127);

  // ArchitecturalRelief on outer (+Z) facade (plane = 118 leaves 9 vox margin < 128)
  const frontStamp = wallFrame(g, 'front', 118);
  steppedPier(frontStamp, { center: 32, base: 6, spring: 38, half: 6, stone: PAL.ashlarMain, trim: PAL.ashlarLight });
  steppedPier(frontStamp, { center: 96, base: 6, spring: 38, half: 6, stone: PAL.ashlarMain, trim: PAL.ashlarLight });
  archRing(frontStamp, {
    center: 64,
    spring: 38,
    radius: 24,
    thickness: 5,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });
  // Brass guild crest above portal
  g.box(56, 60, 124, 72, 69, 127, P.brassAssay, 'brass');

  // Courtyard-facing piers (z = 0..14)
  g.box(0, 6, 0, 18, 71, 14, P.ashlarLight, 'ashlar');
  g.box(109, 6, 0, 127, 71, 14, P.ashlarLight, 'ashlar');
  g.box(0, 56, 0, 127, 71, 14, P.ashlarMain, 'ashlar');

  // Optional outer short-end stone wall (x = 0..11) with recessed glazed arched window
  if (capWest) {
    g.box(0, 6, 0, 11, 71, 127, P.ashlarMain, 'ashlar');
    g.box(0, 6, 0, 3, 71, 12, P.ashlarLight, 'ashlar');
    g.box(0, 6, 115, 3, 71, 127, P.ashlarLight, 'ashlar');
    g.box(0, 64, 0, 11, 71, 127, P.ashlarLight, 'ashlar');
    g.clearBox(0, 22, 42, 11, 54, 86);
    g.box(0, 19, 40, 3, 22, 88, P.ashlarLight, 'ashlar');
    g.box(5, 22, 42, 7, 54, 86, 0xffcc70, 'emissive_rune');
    g.box(4, 22, 62, 8, 54, 66, P.timberDark, 'timber');
    g.box(4, 38, 42, 8, 41, 86, P.timberDark, 'timber');
  }
  // Optional courtyard-facing stone wall (x = 116..127) for West/East wing bays
  if (capEast) {
    g.box(116, 6, 0, 127, 71, 127, P.ashlarMain, 'ashlar');
    g.clearBox(116, 10, 44, 127, 52, 84);
    g.box(121, 10, 44, 123, 52, 84, 0xffcc70, 'emissive_rune');
    g.box(120, 10, 62, 124, 52, 66, P.timberDark, 'timber');
  }

  const tag = capEast ? 'ground_arcade_wing' : (capWest ? 'ground_arcade_end' : 'ground_arcade_bay');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_${tag}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Upper F2 & F3 Half-Timbered Plaster Gallery Bay (8m W x 7.5m H x 8m D = 128 x 120 x 128).
 */
function buildUpperTimberBay(P, options, capWest = false, capEast = false) {
  const g = new VoxelCraftGrid(128, 120, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // F2 floor slab (y = 0..5) and F3 floor slab (y = 56..61)
  g.box(0, 0, 0, 127, 5, 127, P.timberDark, 'timber');
  g.box(0, 56, 0, 127, 61, 127, P.timberDark, 'timber');

  // Outer (+Z) and courtyard (-Z) plaster gallery walls
  g.box(0, 6, 116, 127, 114, 127, P.plasterMain, 'plaster');
  g.box(0, 6, 0, 127, 114, 11, P.plasterBright, 'plaster');

  // Half-timber vertical posts & horizontal belt rails
  for (const px of [0, 61, 122]) {
    g.box(px, 6, 114, px + 5, 114, 127, P.timberDark, 'timber');
    g.box(px, 6, 0, px + 5, 114, 13, P.timberDark, 'timber');
  }
  g.box(0, 54, 114, 127, 60, 127, P.timberMid, 'timber');
  g.box(0, 112, 0, 127, 119, 127, P.timberDark, 'timber');

  // Recessed mullioned windows on F2 and F3
  for (const cx of [32, 96]) {
    for (const wy of [16, 72]) {
      g.clearBox(cx - 10, wy, 115, cx + 10, wy + 26, 127);
      g.clearBox(cx - 10, wy, 0, cx + 10, wy + 26, 12);
      g.box(cx - 1, wy, 119, cx + 1, wy + 26, 122, P.timberDark, 'timber');
      g.box(cx - 1, wy, 4, cx + 1, wy + 26, 7, P.timberDark, 'timber');
    }
  }

  const addSideTimberWall = (xW0, xW1, xT0, xT1, xG0, xG1) => {
    g.box(xW0, 6, 0, xW1, 114, 127, P.plasterMain, 'plaster');
    for (const pz of [0, 61, 122]) {
      g.box(xT0, 6, pz, xT1, 114, pz + 5, P.timberDark, 'timber');
    }
    g.box(xT0, 54, 0, xT1, 60, 127, P.timberMid, 'timber');
    g.box(xT0, 112, 0, xT1, 119, 127, P.timberDark, 'timber');
    for (const cz of [32, 96]) {
      for (const wy of [16, 72]) {
        g.clearBox(xW0, wy, cz - 10, xW1, wy + 26, cz + 10);
        g.box(xT0, wy - 2, cz - 11, xT1, wy, cz + 11, P.timberMid, 'timber');
        g.box(xG0, wy, cz - 10, xG1, wy + 26, cz + 10, PAL.glassTint, 'glass');
        g.box(xG0 - 1, wy, cz - 1, xG1 + 1, wy + 26, cz + 1, P.timberDark, 'timber');
      }
    }
  };
  if (capWest) addSideTimberWall(0, 11, 0, 3, 5, 7);
  if (capEast) addSideTimberWall(116, 127, 124, 127, 120, 122);

  const tag = capEast ? 'upper_timber_wing' : (capWest ? 'upper_timber_end' : 'upper_timber_bay');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_${tag}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Terracotta Pitched Roof + Brass Bell Lantern Cupola (8m W x 6m H x 8m D = 128 x 96 x 128).
 */
function buildRoofCupolaBay(P, options, capWest = false, capEast = false) {
  const g = new VoxelCraftGrid(128, 96, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const addGableClosure = (xW0, xW1, xT0, xT1, xG0, xG1) => {
    g.box(xW0, 0, 0, xW1, 2, 127, P.timberDark, 'timber');
    for (let s = 0; s < 56; s += 1) {
      const z0 = Math.min(60, s + 2);
      const z1 = Math.max(67, 125 - s);
      if (z0 <= z1) {
        g.box(xW0, s, z0, xW1, s, z1, P.plasterBright, 'plaster');
        g.box(xT0, s, z0, xT1, s, Math.min(z1, z0 + 4), P.timberDark, 'timber');
        g.box(xT0, s, Math.max(z0, z1 - 4), xT1, s, z1, P.timberDark, 'timber');
      }
    }
    // King-post, collar beam, and glazed attic gable window
    g.box(xT0, 0, 62, xT1, 56, 65, P.timberDark, 'timber');
    g.box(xT0, 26, 28, xT1, 29, 99, P.timberDark, 'timber');
    g.clearBox(xW0, 8, 50, xW1, 25, 77);
    g.box(xT0, 6, 48, xT1, 8, 79, P.timberMid, 'timber');
    g.box(xG0, 8, 50, xG1, 25, 77, PAL.glassTint, 'glass');
    g.box(xG0 - 1, 8, 63, xG1 + 1, 25, 64, P.timberDark, 'timber');
  };
  if (capWest) addGableClosure(0, 9, 0, 2, 4, 6);
  if (capEast) addGableClosure(118, 127, 125, 127, 121, 123);

  // Pitched terracotta gable roof rising to y = 56
  for (let s = 0; s < 56; s += 1) {
    const z0 = Math.min(60, s + 2);
    const z1 = Math.max(67, 125 - s);
    if (z0 <= z1) {
      g.box(0, s, z0, 127, s, z0 + 5, P.tileTerra, 'tile');
      g.box(0, s, z1 - 5, 127, s, z1, P.tileTerra, 'tile');
    }
  }
  g.box(0, 56, 58, 127, 61, 69, P.tileRidge, 'tile');

  // Assay bell cupola lantern peaking at y = 95 (world 18.0m)
  g.box(46, 52, 46, 82, 80, 82, P.timberDark, 'timber');
  g.clearBox(52, 60, 46, 76, 74, 82);
  g.clearBox(46, 60, 52, 82, 74, 76);
  g.box(60, 62, 60, 68, 72, 68, P.brassAssay, 'brass');
  for (let s = 0; s < 14; s += 1) {
    g.box(46 + s, 81 + s, 46 + s, 82 - s, 81 + s, 82 - s, P.tileRidge, 'tile');
  }

  const tag = capEast ? 'roof_cupola_wing' : (capWest ? 'roof_cupola_end' : 'roof_cupola_bay');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_${tag}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Open-Sky Courtyard Deck + Dry Octagonal Assay Cistern (8m W x 3m H x 8m D = 128 x 48 x 128).
 */
function buildCourtyardCistern(P, options) {
  const g = new VoxelCraftGrid(128, 48, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 5, 127, P.ashlarBase, 'ashlar');
  // Dry octagonal ashlar assay cistern rim at y = 20 (1.25m spillRimY), zero static water voxels
  g.box(44, 6, 44, 84, 20, 84, P.ashlarLight, 'ashlar');
  g.clearBox(50, 8, 50, 78, 20, 78);
  // Forged iron assay davit & brass drain valve
  g.box(62, 21, 46, 66, 44, 50, P.ironForged, 'iron');
  g.box(62, 40, 46, 66, 44, 66, P.ironForged, 'iron');
  g.box(61, 8, 41, 67, 12, 44, P.brassAssay, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_courtyard_cistern`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Courtyard Ashlar/Cobble Paving Tile (8m W x 0.75m H x 4m D = 128 x 12 x 64)
 * Seals the North (Z: -8..-4) and South (Z: +4..+8) courtyard strips flanking the central cistern walkway.
 */
function buildCourtyardPavingTile(P, options) {
  const g = new VoxelCraftGrid(128, 12, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid ashlar sub-slab flush with cistern deck (y = 0..5)
  g.box(0, 0, 0, 127, 4, 63, P.ashlarBase, 'ashlar');
  g.box(0, 5, 0, 127, 5, 63, P.ashlarMain, 'ashlar');
  // Dressed limestone border curb & flagstone paving grid
  g.box(0, 5, 0, 127, 5, 5, P.ashlarLight, 'ashlar');
  g.box(0, 5, 58, 127, 5, 63, P.ashlarLight, 'ashlar');
  for (let x = 0; x < 128; x += 16) {
    g.box(x, 5, 6, x + 1, 5, 57, P.ashlarBase, 'stone');
  }
  for (let z = 14; z < 56; z += 14) {
    g.box(0, 5, z, 127, 5, z + 1, P.ashlarBase, 'stone');
  }
  // Low stone garden/drainage curb accents at corners
  g.box(6, 6, 6, 18, 8, 18, P.ashlarLight, 'ashlar');
  g.box(109, 6, 45, 121, 8, 57, P.ashlarLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_courtyard_paving`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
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

  // Build compact templates once and tile cleanly around the 40m x 32m x 18m perimeter courtyard
  const f1Bay = buildGroundArcadeBay(P, options, false, false);
  const f1EndBay = buildGroundArcadeBay(P, options, true, false);
  const f1WingBay = buildGroundArcadeBay(P, options, true, true);
  const f23Bay = buildUpperTimberBay(P, options, false, false);
  const f23EndBay = buildUpperTimberBay(P, options, true, false);
  const f23WingBay = buildUpperTimberBay(P, options, true, true);
  const roofBay = buildRoofCupolaBay(P, options, false, false);
  const roofEndBay = buildRoofCupolaBay(P, options, true, false);
  const roofWingBay = buildRoofCupolaBay(P, options, true, true);
  const cisternDeck = buildCourtyardCistern(P, options);
  const pavingTile = buildCourtyardPavingTile(P, options);

  const specs = [
    // Central courtyard with dry assay cistern (x = 0, z = 0), side flagstones, and sealed North/South courtyard strips
    { name: 'courtyard_center_cistern', localOffset: [0, 0, 0], handle: cisternDeck },
    { name: 'courtyard_west_court', localOffset: [-8, 0, 0], handle: cloneHandle(cisternDeck, `${id}_court_w`, false, false) },
    { name: 'courtyard_east_court', localOffset: [8, 0, 0], handle: cloneHandle(cisternDeck, `${id}_court_e`, true, false) },
    { name: 'courtyard_paving_nw', localOffset: [-8, 0, -6], handle: pavingTile },
    { name: 'courtyard_paving_nc', localOffset: [0, 0, -6], handle: cloneHandle(pavingTile, `${id}_pave_nc`, false, false) },
    { name: 'courtyard_paving_ne', localOffset: [8, 0, -6], handle: cloneHandle(pavingTile, `${id}_pave_ne`, true, false) },
    { name: 'courtyard_paving_sw', localOffset: [-8, 0, 6], handle: cloneHandle(pavingTile, `${id}_pave_sw`, false, true) },
    { name: 'courtyard_paving_sc', localOffset: [0, 0, 6], handle: cloneHandle(pavingTile, `${id}_pave_sc`, false, true) },
    { name: 'courtyard_paving_se', localOffset: [8, 0, 6], handle: cloneHandle(pavingTile, `${id}_pave_se`, true, true) },
  ];

  // Perimeter 8m bays covering X = -20..+20 (5 bays: -16, -8, 0, +8, +16) on South (z = +12) and North (z = -12)
  // plus West (x = -16, z = -4, +4) and East (x = +16, z = -4, +4)
  const perimeterSlots = [
    { name: 's0', x: -16, z: 12, mx: false, mz: false, kind: 'end' },
    { name: 's1', x: -8, z: 12, mx: false, mz: false, kind: 'mid' },
    { name: 's2', x: 0, z: 12, mx: false, mz: false, kind: 'mid' },
    { name: 's3', x: 8, z: 12, mx: false, mz: false, kind: 'mid' },
    { name: 's4', x: 16, z: 12, mx: true, mz: false, kind: 'end' },
    { name: 'n0', x: -16, z: -12, mx: false, mz: true, kind: 'end' },
    { name: 'n1', x: -8, z: -12, mx: false, mz: true, kind: 'mid' },
    { name: 'n2', x: 0, z: -12, mx: false, mz: true, kind: 'mid' },
    { name: 'n3', x: 8, z: -12, mx: false, mz: true, kind: 'mid' },
    { name: 'n4', x: 16, z: -12, mx: true, mz: true, kind: 'end' },
    { name: 'w0', x: -16, z: 4, mx: false, mz: false, kind: 'wing' },
    { name: 'w1', x: -16, z: -4, mx: false, mz: true, kind: 'wing' },
    { name: 'e0', x: 16, z: 4, mx: true, mz: false, kind: 'wing' },
    { name: 'e1', x: 16, z: -4, mx: true, mz: true, kind: 'wing' },
  ];

  let usedMid = false;
  let usedEnd = false;
  let usedWing = false;
  for (let i = 0; i < perimeterSlots.length; i += 1) {
    const slot = perimeterSlots[i];
    const isDirect = !slot.mx && !slot.mz && (
      (slot.kind === 'mid' && !usedMid) ||
      (slot.kind === 'end' && !usedEnd) ||
      (slot.kind === 'wing' && !usedWing)
    );
    if (isDirect) {
      if (slot.kind === 'mid') usedMid = true;
      else if (slot.kind === 'end') usedEnd = true;
      else usedWing = true;
    }
    const f1Src = slot.kind === 'wing' ? f1WingBay : (slot.kind === 'end' ? f1EndBay : f1Bay);
    const f23Src = slot.kind === 'wing' ? f23WingBay : (slot.kind === 'end' ? f23EndBay : f23Bay);
    const roofSrc = slot.kind === 'wing' ? roofWingBay : (slot.kind === 'end' ? roofEndBay : roofBay);
    specs.push({
      name: `f1_${slot.name}`,
      localOffset: [slot.x, 0, slot.z],
      handle: isDirect ? f1Src : cloneHandle(f1Src, `${id}_f1_${slot.name}`, slot.mx, slot.mz),
    });
    specs.push({
      name: `f23_${slot.name}`,
      localOffset: [slot.x, 4.5, slot.z],
      handle: isDirect ? f23Src : cloneHandle(f23Src, `${id}_f23_${slot.name}`, slot.mx, slot.mz),
    });
    specs.push({
      name: `roof_${slot.name}`,
      localOffset: [slot.x, 12, slot.z],
      handle: isDirect ? roofSrc : cloneHandle(roofSrc, `${id}_roof_${slot.name}`, slot.mx, slot.mz),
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
